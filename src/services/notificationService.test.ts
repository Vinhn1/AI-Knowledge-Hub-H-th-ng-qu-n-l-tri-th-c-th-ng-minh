import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterVisibleNotifications,
  formatNotificationTime,
  groupNotificationsByTime,
  isNotificationActionNeeded,
  isNotificationEnabledByPrefs,
  resolveNotificationNavigation,
} from './notificationService';
import {
  DEFAULT_NOTIFICATION_PREFERENCES,
  type NotificationItem,
  type User,
} from '../types/entities';
import {
  DEMO_ORG_WORKSPACE_ID,
  MOCK_FOLDERS,
  MOCK_PERMISSIONS,
  MOCK_REPOSITORIES,
  MOCK_USERS,
  MOCK_WORKSPACE_MEMBERS,
  MOCK_WORKSPACES,
  getPersonalWorkspaceId,
} from '../data/mockCoreData';
import { SEED_CHUNKS, SEED_DOCUMENTS } from '../data/mockWorkspaceSeed';

const ALL_DOCS = SEED_DOCUMENTS;
const ALL_CHUNKS = SEED_CHUNKS;

const ownerUser = MOCK_USERS[0]; // u-1 (owner in ws-org-dcl + platform admin)
const memberUser = MOCK_USERS[4]; // u-5 (member in ws-org-dcl)
const guestUser: User = {
  ...ownerUser,
  id: 'u-guest',
  role: 'guest',
  isPlatformAdmin: false,
};

const now = new Date('2026-11-28T15:00:00Z');

const sampleNotifications: NotificationItem[] = [
  {
    id: 'n-done',
    loai: 'xu_ly_xong',
    tieuDe: 'Xử lý AI hoàn tất',
    moTa: 'Quy chế đào tạo đã lập chỉ mục xong.',
    kgId: DEMO_ORG_WORKSPACE_ID,
    doiTuong: { type: 'document', id: 'doc-dt-01', secondaryId: 'repo-daotao' },
    nguoiNhanId: ownerUser.id,
    daDoc: false,
    thoiGian: '2026-11-28T14:50:00Z',
  },
  {
    id: 'n-err-owner',
    loai: 'xu_ly_loi',
    tieuDe: 'Lỗi OCR tài liệu',
    moTa: 'Biên bản tuyển sinh lỗi OCR trang 7.',
    kgId: DEMO_ORG_WORKSPACE_ID,
    doiTuong: { type: 'document', id: 'doc-dt-09', secondaryId: 'repo-daotao' },
    nguoiNhanId: ownerUser.id,
    daDoc: false,
    thoiGian: '2026-11-28T14:00:00Z',
  },
  {
    id: 'n-err-member',
    loai: 'xu_ly_loi',
    tieuDe: 'Lỗi OCR nội bộ',
    moTa: 'Không được hiển thị với thành viên thường.',
    kgId: DEMO_ORG_WORKSPACE_ID,
    doiTuong: { type: 'document', id: 'doc-dt-09', secondaryId: 'repo-daotao' },
    nguoiNhanId: memberUser.id,
    daDoc: false,
    thoiGian: '2026-11-28T14:00:00Z',
  },
  {
    id: 'n-admin-member',
    loai: 'he_thong',
    tieuDe: 'Yêu cầu duyệt tài khoản',
    moTa: 'Chỉ quản trị viên mới thấy.',
    kgId: DEMO_ORG_WORKSPACE_ID,
    doiTuong: { type: 'user', id: 'u-9' },
    nguoiNhanId: memberUser.id,
    daDoc: false,
    thoiGian: '2026-11-28T13:00:00Z',
    trangThaiHanhDong: 'cho',
    adminOnly: true,
  },
  {
    id: 'n-personal-u1',
    loai: 'xu_ly_xong',
    tieuDe: 'Tài liệu cá nhân đã xong',
    moTa: 'Đề cương khóa luận đã sẵn sàng.',
    kgId: getPersonalWorkspaceId(ownerUser.id),
    doiTuong: { type: 'document', id: 'doc-personal-u1-01' },
    nguoiNhanId: ownerUser.id,
    daDoc: false,
    thoiGian: '2026-11-27T14:20:00Z',
  },
  {
    id: 'n-invite-u1',
    loai: 'loi_moi',
    tieuDe: 'Lời mời tham gia tổ chức',
    moTa: 'TS. Phạm Quang Huy mời bạn vào Viện Nghiên cứu.',
    kgId: 'ws-org-research',
    doiTuong: { type: 'invitation', id: 'inv-seed-research-u1' },
    nguoiNhanId: ownerUser.id,
    daDoc: false,
    thoiGian: '2026-11-26T09:00:00Z',
    trangThaiHanhDong: 'cho',
  },
  {
    id: 'n-member-ok',
    loai: 'cap_nhat_phien_ban',
    tieuDe: 'Cập nhật phiên bản mới',
    moTa: 'Quy chế đào tạo cập nhật v2.1.',
    kgId: DEMO_ORG_WORKSPACE_ID,
    doiTuong: { type: 'document', id: 'doc-dt-01', secondaryId: 'repo-daotao' },
    nguoiNhanId: memberUser.id,
    daDoc: false,
    thoiGian: '2026-11-28T12:00:00Z',
  },
];

test('guest receives zero notifications', () => {
  const result = filterVisibleNotifications({
    notifications: sampleNotifications,
    user: guestUser,
    workspaces: MOCK_WORKSPACES,
    workspaceMembers: MOCK_WORKSPACE_MEMBERS,
    repositories: MOCK_REPOSITORIES,
    folders: MOCK_FOLDERS,
    documents: ALL_DOCS,
    chunks: ALL_CHUNKS,
    permissions: MOCK_PERMISSIONS,
    activeWorkspaceId: DEMO_ORG_WORKSPACE_ID,
    showAllWorkspaces: true,
  });
  assert.equal(result.length, 0);
});

test('member cannot see xu_ly_loi or adminOnly system notifications', () => {
  const result = filterVisibleNotifications({
    notifications: sampleNotifications,
    user: memberUser,
    workspaces: MOCK_WORKSPACES,
    workspaceMembers: MOCK_WORKSPACE_MEMBERS,
    repositories: MOCK_REPOSITORIES,
    folders: MOCK_FOLDERS,
    documents: ALL_DOCS,
    chunks: ALL_CHUNKS,
    permissions: MOCK_PERMISSIONS,
    activeWorkspaceId: DEMO_ORG_WORKSPACE_ID,
    showAllWorkspaces: true,
  });
  const ids = result.map((n) => n.id);
  assert.ok(ids.includes('n-member-ok'));
  assert.ok(!ids.includes('n-err-member'));
  assert.ok(!ids.includes('n-admin-member'));
});

test('workspace scope hides other-workspace docs unless showAllWorkspaces is enabled, while keeping pending invites visible', () => {
  const scopedOnly = filterVisibleNotifications({
    notifications: sampleNotifications,
    user: ownerUser,
    workspaces: MOCK_WORKSPACES,
    workspaceMembers: MOCK_WORKSPACE_MEMBERS,
    repositories: MOCK_REPOSITORIES,
    folders: MOCK_FOLDERS,
    documents: ALL_DOCS,
    chunks: ALL_CHUNKS,
    permissions: MOCK_PERMISSIONS,
    activeWorkspaceId: DEMO_ORG_WORKSPACE_ID,
    showAllWorkspaces: false,
  });
  const scopedIds = scopedOnly.map((n) => n.id);
  assert.ok(scopedIds.includes('n-done'));
  assert.ok(scopedIds.includes('n-invite-u1'));
  assert.ok(!scopedIds.includes('n-personal-u1'));

  const allWs = filterVisibleNotifications({
    notifications: sampleNotifications,
    user: ownerUser,
    workspaces: MOCK_WORKSPACES,
    workspaceMembers: MOCK_WORKSPACE_MEMBERS,
    repositories: MOCK_REPOSITORIES,
    folders: MOCK_FOLDERS,
    documents: ALL_DOCS,
    chunks: ALL_CHUNKS,
    permissions: MOCK_PERMISSIONS,
    activeWorkspaceId: DEMO_ORG_WORKSPACE_ID,
    showAllWorkspaces: true,
  });
  assert.ok(allWs.some((n) => n.id === 'n-personal-u1'));
});

test('revoked or deleted document hides its notification so document name never leaks', () => {
  const withoutDoc = ALL_DOCS.filter((d) => d.id !== 'doc-dt-01');
  const result = filterVisibleNotifications({
    notifications: sampleNotifications,
    user: ownerUser,
    workspaces: MOCK_WORKSPACES,
    workspaceMembers: MOCK_WORKSPACE_MEMBERS,
    repositories: MOCK_REPOSITORIES,
    folders: MOCK_FOLDERS,
    documents: withoutDoc,
    chunks: ALL_CHUNKS,
    permissions: MOCK_PERMISSIONS,
    activeWorkspaceId: DEMO_ORG_WORKSPACE_ID,
    showAllWorkspaces: true,
  });
  assert.ok(!result.some((n) => n.id === 'n-done'));
});

test('notification preferences filter out disabled categories', () => {
  const prefs = { ...DEFAULT_NOTIFICATION_PREFERENCES, xu_ly_loi: false };
  assert.equal(isNotificationEnabledByPrefs('xu_ly_loi', prefs), false);
  assert.equal(isNotificationEnabledByPrefs('xu_ly_xong', prefs), true);

  const result = filterVisibleNotifications({
    notifications: sampleNotifications,
    user: ownerUser,
    workspaces: MOCK_WORKSPACES,
    workspaceMembers: MOCK_WORKSPACE_MEMBERS,
    repositories: MOCK_REPOSITORIES,
    folders: MOCK_FOLDERS,
    documents: ALL_DOCS,
    chunks: ALL_CHUNKS,
    permissions: MOCK_PERMISSIONS,
    preferences: prefs,
    activeWorkspaceId: DEMO_ORG_WORKSPACE_ID,
    showAllWorkspaces: true,
  });
  assert.ok(!result.some((n) => n.id === 'n-err-owner'));
});

test('groupNotificationsByTime splits into Hôm nay, Hôm qua, Trước đó', () => {
  const groups = groupNotificationsByTime(
    [sampleNotifications[0], sampleNotifications[4], sampleNotifications[5]],
    now
  );
  assert.deepEqual(
    groups.map((g) => g.label),
    ['Hôm nay', 'Hôm qua', 'Trước đó']
  );
});

test('formatNotificationTime renders natural Vietnamese relative times', () => {
  assert.equal(formatNotificationTime('2026-11-28T14:59:45Z', now), 'Vừa xong');
  assert.equal(formatNotificationTime('2026-11-28T14:55:00Z', now), '5 phút trước');
  assert.equal(formatNotificationTime('2026-11-28T13:00:00Z', now), '2 giờ trước');
  assert.ok(formatNotificationTime('2026-11-27T10:15:00Z', now).startsWith('Hôm qua '));
});

test('isNotificationActionNeeded identifies pending invites and error docs', () => {
  assert.equal(isNotificationActionNeeded(sampleNotifications[1]), true); // xu_ly_loi
  assert.equal(isNotificationActionNeeded(sampleNotifications[5]), true); // loi_moi cho
  assert.equal(
    isNotificationActionNeeded({ ...sampleNotifications[5], trangThaiHanhDong: 'da_chap_nhan' }),
    false
  );
  assert.equal(isNotificationActionNeeded(sampleNotifications[0]), false);
});

test('resolveNotificationNavigation routes error docs, personal docs, and classification accurately', () => {
  const errNav = resolveNotificationNavigation(sampleNotifications[1], {
    activeWorkspaceId: DEMO_ORG_WORKSPACE_ID,
    documents: ALL_DOCS,
  });
  assert.equal(errNav.path, `/w/${DEMO_ORG_WORKSPACE_ID}/xu-ly?doc=doc-dt-09`);

  const personalNav = resolveNotificationNavigation(sampleNotifications[4], {
    activeWorkspaceId: DEMO_ORG_WORKSPACE_ID,
    documents: ALL_DOCS,
  });
  assert.equal(personalNav.targetWorkspaceId, getPersonalWorkspaceId(ownerUser.id));
  assert.equal(personalNav.openPreviewDocId, 'doc-personal-u1-01');
});
