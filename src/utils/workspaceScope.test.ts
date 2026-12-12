import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWorkspacePath,
  canAccessWorkspaceSubRoute,
  getAccessibleScope,
  getEffectiveWorkspaceRole,
  getUserWorkspaces,
  getWorkspaceNavItems,
  mapLegacyPathToWorkspacePath,
  parseWorkspaceRoute,
} from './workspaceScope';
import {
  DEMO_ORG_WORKSPACE_ID,
  getPersonalDefaultRepoId,
  getPersonalWorkspaceId,
  MOCK_FOLDERS,
  MOCK_PERMISSIONS,
  MOCK_REPOSITORIES,
  MOCK_USERS,
  MOCK_WORKSPACE_MEMBERS,
  MOCK_WORKSPACES,
} from '../data/mockCoreData';
import { SEED_CHUNKS, SEED_DOCUMENTS } from '../data/mockWorkspaceSeed';
import type { Permission } from '../types/entities';

const userA = MOCK_USERS[0]; // u-1 (owner in org, owner in ws-personal-u-1)
const userB = MOCK_USERS[4]; // u-5 (member in org, owner in ws-personal-u-5)
const orgWs = MOCK_WORKSPACES.find((w) => w.id === DEMO_ORG_WORKSPACE_ID)!;
const personalWsA = MOCK_WORKSPACES.find((w) => w.id === getPersonalWorkspaceId(userA.id))!;
const personalWsB = MOCK_WORKSPACES.find((w) => w.id === getPersonalWorkspaceId(userB.id))!;

test('personal workspaces are strictly isolated between users A and B', () => {
  // User B trying to access User A's personal workspace gets denied
  const roleBinA = getEffectiveWorkspaceRole(userB, personalWsA, MOCK_WORKSPACE_MEMBERS);
  assert.equal(roleBinA, null);

  const scopeBinA = getAccessibleScope({
    user: userB,
    workspace: personalWsA,
    memberships: MOCK_WORKSPACE_MEMBERS,
    repositories: MOCK_REPOSITORIES,
    folders: MOCK_FOLDERS,
    documents: SEED_DOCUMENTS,
    chunks: SEED_CHUNKS,
    permissions: MOCK_PERMISSIONS,
  });
  assert.equal(scopeBinA.isMember, false);
  assert.equal(scopeBinA.documents.length, 0);
  assert.equal(scopeBinA.chunks.length, 0);
  assert.equal(scopeBinA.repositories.length, 0);

  // User A in own personal workspace sees ONLY A's personal docs (never B's or org's)
  const scopeAinA = getAccessibleScope({
    user: userA,
    workspace: personalWsA,
    memberships: MOCK_WORKSPACE_MEMBERS,
    repositories: MOCK_REPOSITORIES,
    folders: MOCK_FOLDERS,
    documents: SEED_DOCUMENTS,
    chunks: SEED_CHUNKS,
    permissions: MOCK_PERMISSIONS,
  });
  assert.equal(scopeAinA.isMember, true);
  assert.equal(scopeAinA.effectiveRole, 'owner');
  assert.ok(scopeAinA.documents.length >= 2);
  assert.ok(scopeAinA.documents.every((d) => d.workspaceId === personalWsA.id));
  assert.ok(!scopeAinA.documents.some((d) => d.id === 'doc-personal-u5-01'));
  assert.ok(!scopeAinA.chunks.some((c) => c.documentId === 'doc-personal-u5-01'));

  // User B in own personal workspace sees ONLY B's personal doc
  const scopeBinB = getAccessibleScope({
    user: userB,
    workspace: personalWsB,
    memberships: MOCK_WORKSPACE_MEMBERS,
    repositories: MOCK_REPOSITORIES,
    folders: MOCK_FOLDERS,
    documents: SEED_DOCUMENTS,
    chunks: SEED_CHUNKS,
    permissions: MOCK_PERMISSIONS,
  });
  assert.equal(scopeBinB.isMember, true);
  assert.equal(scopeBinB.effectiveRole, 'owner');
  assert.equal(scopeBinB.documents.length, 1);
  assert.equal(scopeBinB.documents[0].id, 'doc-personal-u5-01');
  assert.ok(!scopeBinB.documents.some((d) => d.workspaceId === personalWsA.id));
});

test('same account B has read-only member rights in Organization but owner write rights in Personal Workspace', () => {
  const scopeOrgB = getAccessibleScope({
    user: userB,
    workspace: orgWs,
    memberships: MOCK_WORKSPACE_MEMBERS,
    repositories: MOCK_REPOSITORIES,
    folders: MOCK_FOLDERS,
    documents: SEED_DOCUMENTS,
    chunks: SEED_CHUNKS,
    permissions: MOCK_PERMISSIONS,
  });
  assert.equal(scopeOrgB.effectiveRole, 'member');
  assert.equal(scopeOrgB.capabilities.canUploadDocument, false);
  assert.equal(scopeOrgB.capabilities.canCreateRepoOrFolder, false);

  const scopePersonalB = getAccessibleScope({
    user: userB,
    workspace: personalWsB,
    memberships: MOCK_WORKSPACE_MEMBERS,
    repositories: MOCK_REPOSITORIES,
    folders: MOCK_FOLDERS,
    documents: SEED_DOCUMENTS,
    chunks: SEED_CHUNKS,
    permissions: MOCK_PERMISSIONS,
  });
  assert.equal(scopePersonalB.effectiveRole, 'owner');
  assert.equal(scopePersonalB.capabilities.canUploadDocument, true);
  assert.equal(scopePersonalB.capabilities.canCreateRepoOrFolder, true);
  assert.equal(scopePersonalB.capabilities.canSharePrivateRepo, true);
  assert.equal(scopePersonalB.capabilities.canManageWorkspaceMembers, false);
});

test('sharing a private personal repo exposes ONLY that repo under sharedWithMe without leaking workspace', () => {
  const sharePerm: Permission = {
    id: 'perm-share-test',
    workspaceId: personalWsA.id,
    targetType: 'repository',
    targetId: getPersonalDefaultRepoId(userA.id),
    targetName: 'Tài liệu của tôi',
    subjectType: 'user',
    subjectId: userB.id,
    subjectEmail: userB.email,
    subjectName: userB.fullName,
    canView: true,
    canEdit: false,
    canDelete: false,
    canShare: false,
    updatedAt: '2026-12-01',
  };

  const scopeBinB = getAccessibleScope({
    user: userB,
    workspace: personalWsB,
    memberships: MOCK_WORKSPACE_MEMBERS,
    repositories: MOCK_REPOSITORIES,
    folders: MOCK_FOLDERS,
    documents: SEED_DOCUMENTS,
    chunks: SEED_CHUNKS,
    permissions: [...MOCK_PERMISSIONS, sharePerm],
  });

  // B's own workspace docs stay isolated (does NOT mix A's docs into B's main search/chat scope)
  assert.equal(scopeBinB.documents.length, 1);
  // B sees ONLY the shared repo in sharedWithMeRepositories
  assert.equal(scopeBinB.sharedWithMeRepositories.length, 1);
  assert.equal(scopeBinB.sharedWithMeRepositories[0].repository.id, getPersonalDefaultRepoId(userA.id));
  assert.equal(scopeBinB.sharedWithMeRepositories[0].canEdit, false);
  assert.ok(scopeBinB.sharedWithMeDocuments.length >= 2);
  // B is still NOT a member of A's personal workspace
  assert.equal(getEffectiveWorkspaceRole(userB, personalWsA, MOCK_WORKSPACE_MEMBERS), null);
});

test('personal workspace sidebar omits User Management and Org workspace differentiates menus by role', () => {
  const personalNav = getWorkspaceNavItems(personalWsA, 'owner');
  assert.ok(!personalNav.some((item) => item.id === 'members' || item.id === 'users'));
  assert.ok(personalNav.some((item) => item.to === `/w/${personalWsA.id}/kho`));

  const orgOwnerNav = getWorkspaceNavItems(orgWs, 'owner');
  assert.ok(orgOwnerNav.some((item) => item.id === 'members'));
  assert.ok(orgOwnerNav.some((item) => item.id === 'eval'));

  const orgMemberNav = getWorkspaceNavItems(orgWs, 'member');
  assert.ok(!orgMemberNav.some((item) => item.id === 'members'));
  assert.equal(canAccessWorkspaceSubRoute(orgWs, 'member', 'cai-dat'), false);
  assert.equal(canAccessWorkspaceSubRoute(orgWs, 'owner', 'cai-dat'), true);
});

test('workspace URL helpers parse and map legacy routes cleanly', () => {
  assert.equal(buildWorkspacePath('ws-org-dcl', 'kho'), '/w/ws-org-dcl/kho');
  assert.deepEqual(parseWorkspaceRoute('/w/ws-org-dcl/kho/repo-daotao'), {
    workspaceId: 'ws-org-dcl',
    subPath: 'kho/repo-daotao',
  });
  assert.equal(
    mapLegacyPathToWorkspacePath('ws-personal-u-1', '/chat', '?q=test'),
    '/w/ws-personal-u-1/hoi-dap?q=test'
  );
  assert.equal(
    mapLegacyPathToWorkspacePath('ws-org-dcl', '/repositories/repo-daotao'),
    '/w/ws-org-dcl/kho/repo-daotao'
  );

  const workspacesOfB = getUserWorkspaces(userB, MOCK_WORKSPACES, MOCK_WORKSPACE_MEMBERS);
  assert.equal(workspacesOfB.length, 2);
  assert.equal(workspacesOfB[0].workspace.type, 'personal');
  assert.equal(workspacesOfB[1].workspace.type, 'organization');
});

test('runSmartSearch matches custom Vietnamese TXT upload in owner personal workspace and isolates it from other users', async () => {
  const { runSmartSearch } = await import('./knowledgeEngine');
  const customDocId = 'doc-custom-txt-1';
  const customRepoId = getPersonalDefaultRepoId(userA.id);
  const customDoc = {
    ...SEED_DOCUMENTS[0],
    id: customDocId,
    workspaceId: personalWsA.id,
    repositoryId: customRepoId,
    folderId: 'fld-personal-u-1',
    title: 'Quy định học bổng Khoa học dữ liệu 2026',
    fileName: 'hoc-bong-khdl-2026.txt',
    format: 'txt' as const,
    status: 'completed' as const,
    accessLevel: 'public_org' as const,
    topics: ['Học bổng', 'Khoa học dữ liệu'],
  };
  const customChunk = {
    id: 'chunk-custom-txt-1',
    workspaceId: personalWsA.id,
    documentId: customDocId,
    chunkIndex: 1,
    pageNumber: 1,
    sectionTitle: 'Điều 2. Mức học bổng khuyến khích',
    content:
      'Sinh viên đạt điểm trung bình học kỳ từ 3.60 trở lên được xét cấp học bổng loại Xuất sắc mức 12 triệu đồng mỗi học kỳ.',
    tokenCount: 34,
    embeddingModel: 'bge-m3-vietnamese',
    vectorIndexed: true,
  };

  const docsWithUpload = [customDoc, ...SEED_DOCUMENTS];
  const chunksWithUpload = [customChunk, ...SEED_CHUNKS];

  const scopeA = getAccessibleScope({
    user: userA,
    workspace: personalWsA,
    memberships: MOCK_WORKSPACE_MEMBERS,
    repositories: MOCK_REPOSITORIES,
    folders: MOCK_FOLDERS,
    documents: docsWithUpload,
    chunks: chunksWithUpload,
    permissions: MOCK_PERMISSIONS,
  });

  const hitsA = runSmartSearch(
    'Mức học bổng khuyến khích loại Xuất sắc là bao nhiêu?',
    'hybrid',
    scopeA.documents,
    scopeA.chunks,
    scopeA.repositories,
    scopeA.folders
  );
  assert.ok(hitsA.length > 0, 'Owner should find uploaded TXT chunk');
  assert.equal(hitsA[0].document.id, customDocId);
  assert.equal(hitsA[0].chunk.pageNumber, 1);

  const scopeB = getAccessibleScope({
    user: userB,
    workspace: personalWsB,
    memberships: MOCK_WORKSPACE_MEMBERS,
    repositories: MOCK_REPOSITORIES,
    folders: MOCK_FOLDERS,
    documents: docsWithUpload,
    chunks: chunksWithUpload,
    permissions: MOCK_PERMISSIONS,
  });

  const hitsB = runSmartSearch(
    'Mức học bổng khuyến khích loại Xuất sắc là bao nhiêu?',
    'hybrid',
    scopeB.documents,
    scopeB.chunks,
    scopeB.repositories,
    scopeB.folders
  );
  assert.equal(
    hitsB.some((h) => h.document.id === customDocId),
    false,
    'User B must never see User A personal TXT document'
  );
});
