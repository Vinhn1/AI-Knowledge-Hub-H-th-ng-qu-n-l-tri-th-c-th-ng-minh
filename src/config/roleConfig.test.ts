import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GUEST_USER_TEMPLATE,
  ROLE_CONFIG,
  ROLE_ORDER,
  canAccessRoute,
  getRoleConfig,
  getRouteDisplayName,
  resolvePostLoginRedirect,
} from './roleConfig';
import {
  explainDocumentAccess,
  filterAccessibleDocuments,
  filterAccessibleRepositories,
  getRoleCapabilities,
} from '../utils/knowledgeEngine';
import { MOCK_PERMISSIONS, MOCK_REPOSITORIES, MOCK_USERS } from '../data/mockCoreData';
import { MOCK_DOCUMENTS } from '../data/mockDocumentsData';

test('ROLE_CONFIG defines distinct workspaces across the 4 role groups', () => {
  assert.equal(ROLE_CONFIG.system_admin.dashboardKind, 'admin');
  assert.equal(ROLE_CONFIG.org_admin.dashboardKind, 'manager');
  assert.equal(ROLE_CONFIG.editor.dashboardKind, 'manager');
  assert.equal(ROLE_CONFIG.viewer.dashboardKind, 'member');
  assert.equal(ROLE_CONFIG.guest.dashboardKind, 'guest');

  // Menus must differ substantially across role groups
  const adminNav = ROLE_CONFIG.system_admin.navItems.map((n) => n.id);
  const editorNav = ROLE_CONFIG.editor.navItems.map((n) => n.id);
  const viewerNav = ROLE_CONFIG.viewer.navItems.map((n) => n.id);
  const guestNav = ROLE_CONFIG.guest.navItems.map((n) => n.id);

  assert.ok(adminNav.includes('users'));
  assert.ok(adminNav.includes('permissions'));
  assert.ok(adminNav.includes('logs'));
  assert.ok(adminNav.includes('settings'));
  assert.ok(adminNav.includes('eval'));

  assert.ok(!editorNav.includes('users'));
  assert.ok(!editorNav.includes('permissions'));
  assert.ok(!editorNav.includes('logs'));
  assert.ok(!editorNav.includes('settings'));
  assert.ok(editorNav.includes('processing'));

  assert.ok(!viewerNav.includes('processing'));
  assert.ok(!viewerNav.includes('users'));
  assert.ok(viewerNav.includes('notebooks'));

  assert.ok(!guestNav.includes('notebooks'));
  assert.ok(!guestNav.includes('processing'));
  assert.equal(guestNav.length, 3);
});

test('Only system_admin has system administration capabilities', () => {
  for (const role of ROLE_ORDER) {
    const caps = getRoleCapabilities(role);
    const isSysAdmin = role === 'system_admin';
    assert.equal(caps.canAccessAdmin, isSysAdmin, `canAccessAdmin mismatch for ${role}`);
    assert.equal(caps.canManageUsers, isSysAdmin, `canManageUsers mismatch for ${role}`);
    assert.equal(caps.canManagePermissions, isSysAdmin, `canManagePermissions mismatch for ${role}`);
    assert.equal(caps.canViewSystemLogs, isSysAdmin, `canViewSystemLogs mismatch for ${role}`);
    assert.equal(caps.canManageSystemSettings, isSysAdmin, `canManageSystemSettings mismatch for ${role}`);
  }
});

test('viewer and guest cannot upload, edit, or delete documents; guest has 5/day limit', () => {
  for (const role of ['viewer', 'guest'] as const) {
    const caps = getRoleCapabilities(role);
    assert.equal(caps.canUploadDocument, false);
    assert.equal(caps.canEditDocument, false);
    assert.equal(caps.canDeleteDocument, false);
    assert.equal(caps.canCreateRepoOrFolder, false);
    assert.equal(caps.canManageProcessing, false);
  }
  assert.equal(getRoleCapabilities('viewer').dailyQuestionLimit, null);
  assert.equal(getRoleCapabilities('guest').dailyQuestionLimit, 5);
  assert.equal(getRoleCapabilities('guest').canUseNotebooks, false);
  assert.equal(getRoleCapabilities('guest').canUsePersistentHistory, false);
});

test('canAccessRoute strictly enforces role route boundaries', () => {
  assert.equal(canAccessRoute('system_admin', '/admin'), true);
  assert.equal(canAccessRoute('org_admin', '/admin'), false);
  assert.equal(canAccessRoute('editor', '/admin'), false);
  assert.equal(canAccessRoute('viewer', '/admin'), false);
  assert.equal(canAccessRoute('guest', '/admin'), false);

  assert.equal(canAccessRoute('org_admin', '/eval-lab'), true);
  assert.equal(canAccessRoute('editor', '/eval-lab'), false);
  assert.equal(canAccessRoute('viewer', '/eval-lab'), false);
  assert.equal(canAccessRoute('guest', '/eval-lab'), false);

  assert.equal(canAccessRoute('editor', '/processing'), true);
  assert.equal(canAccessRoute('viewer', '/processing'), false);
  assert.equal(canAccessRoute('guest', '/processing'), false);

  assert.equal(canAccessRoute('viewer', '/notebooks'), true);
  assert.equal(canAccessRoute('guest', '/notebooks'), false);
  assert.equal(canAccessRoute('guest', '/graph'), false);
  assert.equal(canAccessRoute('guest', '/analysis'), false);
  assert.equal(canAccessRoute('guest', '/profile'), false);
  assert.equal(canAccessRoute('guest', '/app'), true);
  assert.equal(canAccessRoute('viewer', '/app'), true);
  assert.equal(canAccessRoute('guest', '/chat'), true);
  assert.equal(canAccessRoute('guest', '/search'), true);

  assert.equal(getRouteDisplayName('/admin'), 'Quản trị hệ thống');
  assert.equal(getRouteDisplayName('/notebooks'), 'Sổ tay tri thức');
  assert.equal(getRoleConfig('guest').accent.sealText, 'KHÁCH');
});

test('resolvePostLoginRedirect preserves intended internal paths and blocks unsafe targets', () => {
  assert.equal(resolvePostLoginRedirect(null), '/app');
  assert.equal(resolvePostLoginRedirect('/'), '/app');
  assert.equal(resolvePostLoginRedirect('/repositories/repo-daotao'), '/repositories/repo-daotao');
  assert.equal(resolvePostLoginRedirect('/admin?tab=users'), '/admin?tab=users');
  assert.equal(resolvePostLoginRedirect('/dang-nhap'), '/app');
  assert.equal(resolvePostLoginRedirect('/login'), '/app');
  assert.equal(resolvePostLoginRedirect('https://evil.example/phish'), '/app');
  assert.equal(resolvePostLoginRedirect('//evil.example'), '/app');
});

test('guest data lock only exposes public_org documents in organization repos', () => {
  const guestDocs = filterAccessibleDocuments(
    MOCK_DOCUMENTS,
    MOCK_REPOSITORIES,
    GUEST_USER_TEMPLATE,
    MOCK_PERMISSIONS
  );
  const adminUser = MOCK_USERS.find((u) => u.role === 'system_admin')!;
  const adminDocs = filterAccessibleDocuments(
    MOCK_DOCUMENTS,
    MOCK_REPOSITORIES,
    adminUser,
    MOCK_PERMISSIONS
  );

  assert.ok(guestDocs.length > 0, 'Guest should see at least one public document');
  assert.ok(guestDocs.length < adminDocs.length, 'Guest must see fewer documents than system_admin');

  for (const doc of guestDocs) {
    assert.equal(doc.accessLevel, 'public_org', `Doc ${doc.id} leaked to guest with accessLevel ${doc.accessLevel}`);
    const repo = MOCK_REPOSITORIES.find((r) => r.id === doc.repositoryId);
    assert.equal(repo?.visibility, 'organization', `Doc ${doc.id} in non-public repo leaked to guest`);
    const access = explainDocumentAccess(doc, repo, GUEST_USER_TEMPLATE, MOCK_PERMISSIONS);
    assert.equal(access.canView, true);
    assert.equal(access.canEdit, false);
    assert.equal(access.canDelete, false);
  }

  const guestRepos = filterAccessibleRepositories(
    MOCK_REPOSITORIES,
    MOCK_DOCUMENTS,
    GUEST_USER_TEMPLATE,
    MOCK_PERMISSIONS
  );
  assert.ok(guestRepos.every((r) => r.visibility === 'organization'));
});
