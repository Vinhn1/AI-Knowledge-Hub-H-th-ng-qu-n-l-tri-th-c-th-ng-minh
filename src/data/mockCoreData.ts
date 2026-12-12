import type {
  ActivityLog,
  Folder,
  NotificationItem,
  Organization,
  Permission,
  PipelineStepState,
  Repository,
  SavedSearch,
  SystemSettings,
  User,
  Workspace,
  WorkspaceInvitation,
  WorkspaceMember,
  WorkspaceRole,
} from '../types/entities';
import {
  ORG_MAX_DOCUMENTS,
  ORG_STORAGE_QUOTA_MB,
  PERSONAL_MAX_DOCUMENTS,
  PERSONAL_STORAGE_QUOTA_MB,
} from '../utils/workspaceScope';

export const DEMO_ORG_WORKSPACE_ID = 'ws-org-dcl';
export const RESEARCH_ORG_WORKSPACE_ID = 'ws-org-research';

export function getPersonalWorkspaceId(userId: string): string {
  return `ws-personal-${userId}`;
}

export function getPersonalDefaultRepoId(userId: string): string {
  return `repo-personal-${userId}`;
}

export function getPersonalDefaultFolderId(userId: string): string {
  return `folder-personal-${userId}`;
}

export const MOCK_ORGANIZATIONS: Organization[] = [
  {
    id: 'org-1',
    name: 'Trường Đại học Cửu Long',
    code: 'DHCL',
    domain: 'dcl.edu.vn',
    plan: 'Enterprise',
    storageQuotaMb: ORG_STORAGE_QUOTA_MB,
    memberCount: 148,
    createdAt: '2025-01-15T08:00:00Z',
  },
];

const RAW_MOCK_USERS: User[] = [
  {
    id: 'u-1',
    fullName: 'Nguyễn Chí Vinh',
    email: 'vinh.nc@utech.edu.vn',
    role: 'system_admin',
    isPlatformAdmin: true,
    defaultWorkspaceId: getPersonalWorkspaceId('u-1'),
    activeWorkspaceId: DEMO_ORG_WORKSPACE_ID,
    organizationId: 'org-1',
    department: 'Trung tâm Chuyển đổi số & CNTT',
    position: 'Giám đốc hệ thống tri thức',
    phone: '0908 421 890',
    avatarInitials: 'NV',
    avatarColor: 'bg-ink-800',
    status: 'active',
    createdAt: '2025-01-15T08:00:00Z',
    lastActiveAt: '2026-11-28T22:50:00Z',
  },
  {
    id: 'u-2',
    fullName: 'PGS.TS. Trần Minh Khoa',
    email: 'khoa.tm@utech.edu.vn',
    role: 'org_admin',
    organizationId: 'org-1',
    department: 'Phòng Đào tạo Đại học',
    position: 'Trưởng phòng Đào tạo',
    phone: '0912 334 512',
    avatarInitials: 'TK',
    avatarColor: 'bg-slateink-700',
    status: 'active',
    createdAt: '2025-01-20T09:15:00Z',
    lastActiveAt: '2026-11-28T21:30:00Z',
  },
  {
    id: 'u-3',
    fullName: 'Lê Thị Thu Hà',
    email: 'ha.ltt@utech.edu.vn',
    role: 'editor',
    organizationId: 'org-1',
    department: 'Phòng Tổ chức – Hành chính',
    position: 'Chuyên viên chính Nhân sự',
    phone: '0937 618 204',
    avatarInitials: 'LH',
    avatarColor: 'bg-umber-600',
    status: 'active',
    createdAt: '2025-02-05T10:00:00Z',
    lastActiveAt: '2026-11-28T20:10:00Z',
  },
  {
    id: 'u-4',
    fullName: 'TS. Phạm Quang Huy',
    email: 'huy.pq@utech.edu.vn',
    role: 'editor',
    organizationId: 'org-1',
    department: 'Phòng Khoa học Công nghệ',
    position: 'Phó trưởng phòng KHCN',
    phone: '0984 551 772',
    avatarInitials: 'PH',
    avatarColor: 'bg-seal-600',
    status: 'active',
    createdAt: '2025-02-12T08:30:00Z',
    lastActiveAt: '2026-11-28T19:45:00Z',
  },
  {
    id: 'u-5',
    fullName: 'Võ Ngọc Bảo Trâm',
    email: 'tram.vnb@utech.edu.vn',
    role: 'viewer',
    organizationId: 'org-1',
    department: 'Khoa Công nghệ Thông tin',
    position: 'Giảng viên',
    phone: '0903 778 145',
    avatarInitials: 'VT',
    avatarColor: 'bg-ink-700',
    status: 'active',
    createdAt: '2025-03-01T08:00:00Z',
    lastActiveAt: '2026-11-28T18:20:00Z',
  },
  {
    id: 'u-6',
    fullName: 'Đặng Hoàng Nam',
    email: 'nam.dh@utech.edu.vn',
    role: 'editor',
    organizationId: 'org-1',
    department: 'Văn phòng Trường',
    position: 'Chuyên viên Văn thư – Lưu trữ',
    phone: '0918 225 609',
    avatarInitials: 'ĐN',
    avatarColor: 'bg-slateink-700',
    status: 'active',
    createdAt: '2025-03-14T14:20:00Z',
    lastActiveAt: '2026-11-28T16:05:00Z',
  },
  {
    id: 'u-7',
    fullName: 'Huỳnh Thanh Thảo',
    email: 'thao.ht@utech.edu.vn',
    role: 'viewer',
    organizationId: 'org-1',
    department: 'Phòng Công tác Sinh viên',
    position: 'Chuyên viên Tư vấn học vụ',
    phone: '0976 112 889',
    avatarInitials: 'HT',
    avatarColor: 'bg-umber-600',
    status: 'active',
    createdAt: '2025-04-02T09:00:00Z',
    lastActiveAt: '2026-11-27T17:40:00Z',
  },
  {
    id: 'u-8',
    fullName: 'Bùi Đức Mạnh',
    email: 'manh.bd@utech.edu.vn',
    role: 'viewer',
    organizationId: 'org-1',
    department: 'Phòng Kế hoạch – Tài chính',
    position: 'Kế toán viên',
    phone: '0909 543 219',
    avatarInitials: 'BM',
    avatarColor: 'bg-ink-600',
    status: 'locked',
    createdAt: '2025-05-10T11:30:00Z',
    lastActiveAt: '2026-10-12T10:15:00Z',
  },
  {
    id: 'u-9',
    fullName: 'ThS. Ngô Minh Tuấn',
    email: 'tuan.nm@utech.edu.vn',
    role: 'viewer',
    organizationId: 'org-1',
    department: 'Khoa Kinh tế Số',
    position: 'Giảng viên mới',
    phone: '0932 419 605',
    avatarInitials: 'NT',
    avatarColor: 'bg-slateink-700',
    status: 'pending',
    createdAt: '2026-11-28T09:15:00Z',
    lastActiveAt: '2026-11-28T09:15:00Z',
  },
  {
    id: 'u-10',
    fullName: 'Trương Mỹ Linh',
    email: 'linh.tm@utech.edu.vn',
    role: 'editor',
    organizationId: 'org-1',
    department: 'Phòng Khảo thí & ĐBCL',
    position: 'Chuyên viên lưu trữ',
    phone: '0971 804 332',
    avatarInitials: 'TL',
    avatarColor: 'bg-umber-600',
    status: 'pending',
    createdAt: '2026-11-28T16:40:00Z',
    lastActiveAt: '2026-11-28T16:40:00Z',
  },
];

export const MOCK_USERS: User[] = RAW_MOCK_USERS.map((u) => ({
  ...u,
  defaultWorkspaceId: u.defaultWorkspaceId ?? getPersonalWorkspaceId(u.id),
  activeWorkspaceId: u.activeWorkspaceId ?? DEMO_ORG_WORKSPACE_ID,
}));

export const MOCK_WORKSPACES: Workspace[] = [
  {
    id: DEMO_ORG_WORKSPACE_ID,
    name: 'Trường Đại học Cửu Long',
    type: 'organization',
    orgCategory: 'school',
    ownerId: 'u-1',
    code: 'DHCL',
    accentColor: 'seal',
    logoInitials: 'CL',
    createdAt: '2025-01-15T08:00:00Z',
    storageQuotaMb: ORG_STORAGE_QUOTA_MB,
    maxDocuments: ORG_MAX_DOCUMENTS,
    plan: 'to_chuc',
    defaultRepoVisibility: 'ca_kgl',
    description:
      'Không gian tri thức dùng chung cho văn bản Đào tạo, Nhân sự, Khoa học công nghệ và Hành chính của Trường Đại học Cửu Long.',
  },
  {
    id: RESEARCH_ORG_WORKSPACE_ID,
    name: 'Viện Nghiên cứu Chuyển đổi số',
    type: 'organization',
    orgCategory: 'research',
    ownerId: 'u-4',
    code: 'VNCDS',
    accentColor: 'slateink',
    logoInitials: 'NC',
    createdAt: '2025-06-01T08:00:00Z',
    storageQuotaMb: ORG_STORAGE_QUOTA_MB,
    maxDocuments: ORG_MAX_DOCUMENTS,
    plan: 'to_chuc',
    defaultRepoVisibility: 'ca_kgl',
    description:
      'Không gian hợp tác nghiên cứu đề tài chuyển đổi số, trí tuệ nhân tạo ứng dụng và công bố khoa học.',
  },
  ...MOCK_USERS.map<Workspace>((u) => ({
    id: getPersonalWorkspaceId(u.id),
    name: `Không gian của ${u.fullName}`,
    type: 'personal',
    ownerId: u.id,
    code: `CN-${u.avatarInitials}`,
    accentColor: 'amber',
    logoInitials: u.avatarInitials,
    createdAt: u.createdAt,
    storageQuotaMb: PERSONAL_STORAGE_QUOTA_MB,
    maxDocuments: PERSONAL_MAX_DOCUMENTS,
    plan: 'mien_phi',
    defaultRepoVisibility: 'rieng_tu',
    description: 'Không gian làm việc cá nhân riêng tư, chỉ bạn có toàn quyền quản lý và hỏi đáp AI.',
  })),
];

function mapInitialOrgRole(user: User): WorkspaceRole {
  if (user.id === 'u-1') return 'owner';
  if (user.role === 'org_admin') return 'admin';
  if (user.role === 'editor') return 'editor';
  return 'member';
}

export const MOCK_WORKSPACE_MEMBERS: WorkspaceMember[] = [
  // Thành viên trong tổ chức demo Trường Đại học Cửu Long
  ...MOCK_USERS.map<WorkspaceMember>((u) => ({
    id: `wm-org-${u.id}`,
    workspaceId: DEMO_ORG_WORKSPACE_ID,
    userId: u.id,
    role: mapInitialOrgRole(u),
    joinedAt: u.createdAt,
    status: u.status === 'locked' ? 'locked' : u.status === 'pending' ? 'pending' : 'active',
  })),
  // Thành viên sáng lập Viện Nghiên cứu Chuyển đổi số
  {
    id: 'wm-research-u-4',
    workspaceId: RESEARCH_ORG_WORKSPACE_ID,
    userId: 'u-4',
    role: 'owner',
    joinedAt: '2025-06-01T08:00:00Z',
    status: 'active',
  },
  // Mỗi tài khoản là Chủ sở hữu duy nhất của Không gian cá nhân mình
  ...MOCK_USERS.map<WorkspaceMember>((u) => ({
    id: `wm-personal-${u.id}`,
    workspaceId: getPersonalWorkspaceId(u.id),
    userId: u.id,
    role: 'owner',
    joinedAt: u.createdAt,
    status: 'active',
  })),
];

export const MOCK_WORKSPACE_INVITATIONS: WorkspaceInvitation[] = [
  {
    id: 'inv-seed-research-u1',
    workspaceId: RESEARCH_ORG_WORKSPACE_ID,
    workspaceName: 'Viện Nghiên cứu Chuyển đổi số',
    email: 'vinh.nc@utech.edu.vn',
    role: 'admin',
    token: 'VNCDS-DEMO-2026',
    expiresAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'pending',
    invitedById: 'u-4',
    invitedByName: 'TS. Phạm Quang Huy',
    createdAt: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
  },
  {
    id: 'inv-seed-research-u5',
    workspaceId: RESEARCH_ORG_WORKSPACE_ID,
    workspaceName: 'Viện Nghiên cứu Chuyển đổi số',
    email: 'tram.vnb@utech.edu.vn',
    role: 'member',
    token: 'VNCDS-MEM-2026',
    expiresAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'pending',
    invitedById: 'u-4',
    invitedByName: 'TS. Phạm Quang Huy',
    createdAt: new Date(Date.now() - 40 * 60 * 1000).toISOString(),
  },
];

const PERSONAL_REPOSITORIES: Repository[] = MOCK_USERS.map((u) => ({
  id: getPersonalDefaultRepoId(u.id),
  workspaceId: getPersonalWorkspaceId(u.id),
  organizationId: getPersonalWorkspaceId(u.id),
  name: 'Tài liệu của tôi',
  code: 'KHO-CN',
  description: 'Kho tài liệu riêng tư mặc định trong không gian cá nhân của bạn.',
  createdById: u.id,
  ownerId: u.id,
  ownerName: u.fullName,
  color: 'amber',
  documentCount: u.id === 'u-1' ? 2 : u.id === 'u-5' ? 1 : 0,
  storageSizeMb: u.id === 'u-1' ? 1.4 : u.id === 'u-5' ? 0.6 : 0,
  visibility: 'private',
  visibilityMode: 'rieng_tu',
  createdAt: u.createdAt,
  updatedAt: u.lastActiveAt,
}));

export const MOCK_REPOSITORIES: Repository[] = [
  {
    id: 'repo-daotao',
    workspaceId: DEMO_ORG_WORKSPACE_ID,
    organizationId: 'org-1',
    name: 'Đào tạo',
    code: 'KHO-DT',
    description: 'Quy chế đào tạo trình độ đại học, chuẩn đầu ra, tuyển sinh, chương trình đào tạo và công nhận tốt nghiệp.',
    createdById: 'u-2',
    ownerId: 'u-2',
    ownerName: 'PGS.TS. Trần Minh Khoa',
    color: 'indigo',
    documentCount: 11,
    storageSizeMb: 42.6,
    visibility: 'organization',
    visibilityMode: 'ca_kgl',
    createdAt: '2025-01-16T08:00:00Z',
    updatedAt: '2026-11-28T14:20:00Z',
  },
  {
    id: 'repo-nhansu',
    workspaceId: DEMO_ORG_WORKSPACE_ID,
    organizationId: 'org-1',
    name: 'Nhân sự',
    code: 'KHO-NS',
    description: 'Quy định nhân sự, nâng bậc lương, đánh giá viên chức, chế độ nghỉ phép, thi đua khen thưởng và mẫu hợp đồng.',
    createdById: 'u-3',
    ownerId: 'u-3',
    ownerName: 'Lê Thị Thu Hà',
    color: 'emerald',
    documentCount: 8,
    storageSizeMb: 28.4,
    visibility: 'restricted',
    visibilityMode: 'chia_se_chon_loc',
    createdAt: '2025-01-18T09:00:00Z',
    updatedAt: '2026-11-27T16:45:00Z',
  },
  {
    id: 'repo-khcn',
    workspaceId: DEMO_ORG_WORKSPACE_ID,
    organizationId: 'org-1',
    name: 'Khoa học công nghệ',
    code: 'KHO-KHCN',
    description: 'Quy định quản lý đề tài NCKH, thưởng công bố quốc tế ISI/Scopus, sở hữu trí tuệ và báo cáo tổng kết khoa học.',
    createdById: 'u-4',
    ownerId: 'u-4',
    ownerName: 'TS. Phạm Quang Huy',
    color: 'sky',
    documentCount: 7,
    storageSizeMb: 35.9,
    visibility: 'organization',
    visibilityMode: 'ca_kgl',
    createdAt: '2025-01-20T10:00:00Z',
    updatedAt: '2026-11-26T11:10:00Z',
  },
  {
    id: 'repo-hanhchinh',
    workspaceId: DEMO_ORG_WORKSPACE_ID,
    organizationId: 'org-1',
    name: 'Hành chính',
    code: 'KHO-HC',
    description: 'Quyết định ban hành, thông báo điều hành, công văn chỉ đạo, kế hoạch chuyển đổi số và văn bản pháp quy chung.',
    createdById: 'u-6',
    ownerId: 'u-6',
    ownerName: 'Đặng Hoàng Nam',
    color: 'slate',
    documentCount: 8,
    storageSizeMb: 31.2,
    visibility: 'organization',
    visibilityMode: 'ca_kgl',
    createdAt: '2025-01-22T08:30:00Z',
    updatedAt: '2026-11-28T09:15:00Z',
  },
  {
    id: 'repo-research-chung',
    workspaceId: RESEARCH_ORG_WORKSPACE_ID,
    organizationId: RESEARCH_ORG_WORKSPACE_ID,
    name: 'Kho đề tài Chuyển đổi số',
    code: 'KHO-CDS',
    description: 'Tài liệu nghiên cứu, báo cáo chuyên đề và đề xuất đề tài của Viện Nghiên cứu Chuyển đổi số.',
    createdById: 'u-4',
    ownerId: 'u-4',
    ownerName: 'TS. Phạm Quang Huy',
    color: 'slate',
    documentCount: 0,
    storageSizeMb: 0,
    visibility: 'organization',
    visibilityMode: 'ca_kgl',
    createdAt: '2025-06-01T08:00:00Z',
    updatedAt: '2026-11-28T09:00:00Z',
  },
  ...PERSONAL_REPOSITORIES,
];

export const MOCK_FOLDERS: Folder[] = [
  // Đào tạo
  { id: 'f-dt-quyche', repositoryId: 'repo-daotao', parentId: null, name: 'Quy chế đào tạo', createdBy: 'u-2', createdAt: '2025-01-16' },
  { id: 'f-dt-tuyensinh', repositoryId: 'repo-daotao', parentId: null, name: 'Quy định tuyển sinh', createdBy: 'u-2', createdAt: '2025-01-16' },
  { id: 'f-dt-chuongtrinh', repositoryId: 'repo-daotao', parentId: null, name: 'Chương trình đào tạo', createdBy: 'u-2', createdAt: '2025-01-17' },
  { id: 'f-dt-totnghiep', repositoryId: 'repo-daotao', parentId: 'f-dt-quyche', name: 'Xét tốt nghiệp & Chuẩn đầu ra', createdBy: 'u-2', createdAt: '2025-02-01' },

  // Nhân sự
  { id: 'f-ns-quydinh', repositoryId: 'repo-nhansu', parentId: null, name: 'Quy định nhân sự', createdBy: 'u-3', createdAt: '2025-01-18' },
  { id: 'f-ns-hopdong', repositoryId: 'repo-nhansu', parentId: null, name: 'Hợp đồng & Biểu mẫu', createdBy: 'u-3', createdAt: '2025-01-18' },
  { id: 'f-ns-luong', repositoryId: 'repo-nhansu', parentId: 'f-ns-quydinh', name: 'Chế độ lương & Nâng bậc', createdBy: 'u-3', createdAt: '2025-01-19' },

  // Khoa học công nghệ
  { id: 'f-kh-detai', repositoryId: 'repo-khcn', parentId: null, name: 'Đề tài nghiên cứu', createdBy: 'u-4', createdAt: '2025-01-20' },
  { id: 'f-kh-baibao', repositoryId: 'repo-khcn', parentId: null, name: 'Bài báo & Công bố quốc tế', createdBy: 'u-4', createdAt: '2025-01-20' },
  { id: 'f-kh-baocao', repositoryId: 'repo-khcn', parentId: null, name: 'Báo cáo tổng kết', createdBy: 'u-4', createdAt: '2025-01-21' },

  // Hành chính
  { id: 'f-hc-quyetdinh', repositoryId: 'repo-hanhchinh', parentId: null, name: 'Quyết định', createdBy: 'u-6', createdAt: '2025-01-22' },
  { id: 'f-hc-thongbao', repositoryId: 'repo-hanhchinh', parentId: null, name: 'Thông báo', createdBy: 'u-6', createdAt: '2025-01-22' },
  { id: 'f-hc-congvan', repositoryId: 'repo-hanhchinh', parentId: null, name: 'Công văn & Chuyển đổi số', createdBy: 'u-6', createdAt: '2025-01-23' },
]
  .map<Folder>((f) => ({ ...f, workspaceId: DEMO_ORG_WORKSPACE_ID }))
  .concat([
    {
      id: 'f-research-chung',
      workspaceId: RESEARCH_ORG_WORKSPACE_ID,
      repositoryId: 'repo-research-chung',
      parentId: null,
      name: 'Báo cáo & Chuyên đề',
      description: 'Thư mục tài liệu chung của Viện Nghiên cứu Chuyển đổi số',
      createdBy: 'u-4',
      createdAt: '2025-06-01',
    },
  ])
  .concat(
    MOCK_USERS.map<Folder>((u) => ({
      id: getPersonalDefaultFolderId(u.id),
      workspaceId: getPersonalWorkspaceId(u.id),
      repositoryId: getPersonalDefaultRepoId(u.id),
      parentId: null,
      name: 'Tài liệu chung',
      description: 'Thư mục mặc định trong kho tài liệu riêng của bạn',
      createdBy: u.id,
      createdAt: u.createdAt.slice(0, 10),
    }))
  );

export const MOCK_PERMISSIONS: Permission[] = ([
  {
    id: 'perm-1',
    targetType: 'repository',
    targetId: 'repo-daotao',
    targetName: 'Kho Đào tạo',
    subjectType: 'organization',
    subjectId: 'org-1',
    subjectName: 'Toàn trường ĐH Công nghệ & Tri thức',
    canView: true,
    canEdit: false,
    canDelete: false,
    canShare: false,
    updatedAt: '2026-10-01',
  },
  {
    id: 'perm-2',
    targetType: 'repository',
    targetId: 'repo-daotao',
    targetName: 'Kho Đào tạo',
    subjectType: 'group',
    subjectId: 'grp-daotao',
    subjectName: 'Nhóm Phòng Đào tạo',
    canView: true,
    canEdit: true,
    canDelete: true,
    canShare: true,
    updatedAt: '2026-10-05',
  },
  {
    id: 'perm-3',
    targetType: 'repository',
    targetId: 'repo-nhansu',
    targetName: 'Kho Nhân sự',
    subjectType: 'group',
    subjectId: 'grp-tCHC',
    subjectName: 'Nhóm Tổ chức – Hành chính',
    canView: true,
    canEdit: true,
    canDelete: true,
    canShare: true,
    updatedAt: '2026-10-12',
  },
  {
    id: 'perm-4',
    targetType: 'repository',
    targetId: 'repo-nhansu',
    targetName: 'Kho Nhân sự',
    subjectType: 'user',
    subjectId: 'u-5',
    subjectName: 'Võ Ngọc Bảo Trâm (Giảng viên)',
    canView: true,
    canEdit: false,
    canDelete: false,
    canShare: false,
    updatedAt: '2026-10-18',
  },
  {
    id: 'perm-5',
    targetType: 'repository',
    targetId: 'repo-khcn',
    targetName: 'Kho Khoa học công nghệ',
    subjectType: 'group',
    subjectId: 'grp-khcn',
    subjectName: 'Nhóm Quản lý KHCN & Hội đồng khoa học',
    canView: true,
    canEdit: true,
    canDelete: false,
    canShare: true,
    updatedAt: '2026-11-02',
  },
  {
    id: 'perm-6',
    targetType: 'repository',
    targetId: 'repo-hanhchinh',
    targetName: 'Kho Hành chính',
    subjectType: 'organization',
    subjectId: 'org-1',
    subjectName: 'Toàn trường ĐH Công nghệ & Tri thức',
    canView: true,
    canEdit: false,
    canDelete: false,
    canShare: false,
    updatedAt: '2026-11-08',
  },
  {
    id: 'perm-7',
    targetType: 'folder',
    targetId: 'f-ns-hopdong',
    targetName: 'Thư mục Hợp đồng & Biểu mẫu',
    subjectType: 'user',
    subjectId: 'u-3',
    subjectName: 'Lê Thị Thu Hà',
    canView: true,
    canEdit: true,
    canDelete: true,
    canShare: true,
    updatedAt: '2026-11-15',
  },
] as Permission[]).map((p) => ({ ...p, workspaceId: DEMO_ORG_WORKSPACE_ID }));

export const MOCK_ACTIVITY_LOGS: ActivityLog[] = ([
  {
    id: 'log-1',
    userId: 'u-2',
    userName: 'PGS.TS. Trần Minh Khoa',
    action: 'upload',
    targetName: 'Quy chế đào tạo trình độ đại học và điều kiện công nhận kết quả học tập',
    details: 'Tải lên phiên bản v2.1 (2.4 MB) vào kho Đào tạo / Quy chế đào tạo',
    timestamp: '2026-11-28 21:14',
    ipAddress: '10.14.22.108',
  },
  {
    id: 'log-2',
    userId: 'u-5',
    userName: 'Võ Ngọc Bảo Trâm',
    action: 'query',
    targetName: 'Hỏi đáp AI — Toàn bộ hệ thống',
    details: 'Câu hỏi: "Quy định về điều kiện xét tốt nghiệp như thế nào?" (3 nguồn trích dẫn)',
    timestamp: '2026-11-28 20:42',
    ipAddress: '10.14.31.45',
  },
  {
    id: 'log-3',
    userId: 'u-3',
    userName: 'Lê Thị Thu Hà',
    action: 'update',
    targetName: 'Quy chế xét nâng bậc lương thường xuyên và trước thời hạn năm 2026',
    details: 'Cập nhật phiên bản v3.0 và tự động tái lập chỉ mục Qdrant',
    timestamp: '2026-11-28 19:20',
    ipAddress: '10.14.18.92',
  },
  {
    id: 'log-4',
    userId: 'u-4',
    userName: 'TS. Phạm Quang Huy',
    action: 'query',
    targetName: 'Hỏi đáp AI — Kho Khoa học công nghệ',
    details: 'Câu hỏi: "Văn bản nào quy định về công tác nghiên cứu khoa học?" (2 nguồn trích dẫn)',
    timestamp: '2026-11-28 17:55',
    ipAddress: '10.14.24.19',
  },
  {
    id: 'log-5',
    userId: 'u-1',
    userName: 'Nguyễn Chí Vinh',
    action: 'permission',
    targetName: 'Kho Nhân sự',
    details: 'Cấp quyền xem tài liệu kho Nhân sự cho Võ Ngọc Bảo Trâm',
    timestamp: '2026-11-28 15:30',
    ipAddress: '10.14.10.5',
  },
  {
    id: 'log-6',
    userId: 'u-6',
    userName: 'Đặng Hoàng Nam',
    action: 'upload',
    targetName: 'Công văn hướng dẫn số hóa hồ sơ lưu trữ (Bản scan dấu đỏ)',
    details: 'Tải lên tài liệu scan, kích hoạt nhận diện chữ PaddleOCR',
    timestamp: '2026-11-28 14:12',
    ipAddress: '10.14.12.74',
  },
  {
    id: 'log-7',
    userId: 'u-7',
    userName: 'Huỳnh Thanh Thảo',
    action: 'query',
    targetName: 'Hỏi đáp AI — Kho Đào tạo',
    details: 'Câu hỏi: "Hãy tổng hợp các quy định về tuyển sinh đại học chính quy." (3 nguồn trích dẫn)',
    timestamp: '2026-11-27 16:40',
    ipAddress: '10.14.29.81',
  },
  {
    id: 'log-8',
    userId: 'u-1',
    userName: 'Nguyễn Chí Vinh',
    action: 'retry_pipeline',
    targetName: 'Báo cáo tổng hợp kinh phí đề tài NCKH cấp Trường 2026.xlsx',
    details: 'Thử lại bước Đọc nội dung văn bản sau khi chuẩn hóa bảng tính',
    timestamp: '2026-11-27 11:05',
    ipAddress: '10.14.10.5',
  },
] as ActivityLog[]).map((l) => ({ ...l, workspaceId: DEMO_ORG_WORKSPACE_ID }));

function minutesAgoIso(minutes: number): string {
  return new Date(Date.now() - minutes * 60 * 1000).toISOString();
}

function yesterdayAtIso(hour: number, minute: number): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

function daysAgoAtIso(days: number, hour: number, minute: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

export function buildSeedNotifications(): NotificationItem[] {
  return [
    // === Chủ sở hữu / Quản trị hệ thống (u-1) ===
    {
      id: 'notif-u1-1',
      loai: 'xu_ly_xong',
      tieuDe: 'Xử lý AI hoàn tất',
      moTa: 'Kế hoạch chuyển đổi số giai đoạn 2025–2030 (QĐ-102/KH-CDS) đã lập chỉ mục xong 18 đoạn tra cứu.',
      kgId: DEMO_ORG_WORKSPACE_ID,
      doiTuong: { type: 'document', id: 'doc-hc-01', secondaryId: 'repo-hanhchinh' },
      nguoiNhanId: 'u-1',
      daDoc: false,
      thoiGian: minutesAgoIso(8),
      isSample: true,
    },
    {
      id: 'notif-u1-invite',
      loai: 'loi_moi',
      tieuDe: 'Lời mời tham gia Viện Nghiên cứu Chuyển đổi số',
      moTa: 'TS. Phạm Quang Huy mời bạn tham gia tổ chức với vai trò Quản trị.',
      kgId: RESEARCH_ORG_WORKSPACE_ID,
      doiTuong: { type: 'invitation', id: 'inv-seed-research-u1' },
      nguoiNhanId: 'u-1',
      daDoc: false,
      thoiGian: minutesAgoIso(25),
      trangThaiHanhDong: 'cho',
      isSample: true,
    },
    {
      id: 'notif-u1-err',
      loai: 'xu_ly_loi',
      tieuDe: 'Tài liệu xử lý lỗi cần kiểm tra',
      moTa: 'Biên bản họp Hội đồng tuyển sinh đợt 2 (Scan).pdf gặp lỗi nhận diện OCR ở trang 7.',
      kgId: DEMO_ORG_WORKSPACE_ID,
      doiTuong: { type: 'document', id: 'doc-dt-09', secondaryId: 'repo-daotao' },
      nguoiNhanId: 'u-1',
      daDoc: false,
      thoiGian: minutesAgoIso(48),
      trangThaiHanhDong: 'cho',
      isSample: true,
    },
    {
      id: 'notif-u1-ver',
      loai: 'cap_nhat_phien_ban',
      tieuDe: 'Cập nhật phiên bản mới v3.0',
      moTa: 'Lê Thị Thu Hà vừa cập nhật Quy chế nâng bậc lương thường xuyên và trước thời hạn.',
      kgId: DEMO_ORG_WORKSPACE_ID,
      doiTuong: { type: 'document', id: 'doc-ns-01', secondaryId: 'repo-nhansu' },
      nguoiNhanId: 'u-1',
      daDoc: false,
      thoiGian: minutesAgoIso(125),
      isSample: true,
    },
    {
      id: 'notif-u1-personal',
      loai: 'xu_ly_xong',
      tieuDe: 'Tài liệu kho riêng đã sẵn sàng',
      moTa: 'Đề cương khóa luận tốt nghiệp AI Knowledge Hub đã trích xuất xong và sẵn sàng hỏi đáp.',
      kgId: getPersonalWorkspaceId('u-1'),
      doiTuong: { type: 'document', id: 'doc-personal-u1-01', secondaryId: getPersonalDefaultRepoId('u-1') },
      nguoiNhanId: 'u-1',
      daDoc: false,
      thoiGian: yesterdayAtIso(16, 40),
      isSample: true,
    },
    {
      id: 'notif-u1-classify',
      loai: 'goi_y_phan_loai',
      tieuDe: 'Gợi ý phân loại chủ đề tự động',
      moTa: 'AI đề xuất gắn thêm 3 nhãn chủ đề cho Quy chế đào tạo trình độ đại học (độ tin cậy 94%).',
      kgId: DEMO_ORG_WORKSPACE_ID,
      doiTuong: { type: 'document', id: 'doc-dt-01', secondaryId: 'repo-daotao' },
      nguoiNhanId: 'u-1',
      daDoc: true,
      thoiGian: yesterdayAtIso(14, 20),
      isSample: true,
    },
    {
      id: 'notif-u1-pending-user',
      loai: 'he_thong',
      tieuDe: 'Tài khoản mới chờ phê duyệt',
      moTa: 'ThS. Ngô Minh Tuấn (Khoa Kinh tế Số) đăng ký tài khoản và đang chờ kích hoạt.',
      kgId: DEMO_ORG_WORKSPACE_ID,
      doiTuong: { type: 'user', id: 'u-9' },
      nguoiNhanId: 'u-1',
      daDoc: true,
      thoiGian: daysAgoAtIso(3, 9, 15),
      trangThaiHanhDong: 'cho',
      adminOnly: true,
      isSample: true,
    },

    // === Quản trị tổ chức (u-2) ===
    {
      id: 'notif-u2-1',
      loai: 'xu_ly_loi',
      tieuDe: 'Tài liệu kho Đào tạo lỗi OCR',
      moTa: 'Biên bản họp Hội đồng tuyển sinh đợt 2 (Scan).pdf cần thử lại bước nhận diện chữ.',
      kgId: DEMO_ORG_WORKSPACE_ID,
      doiTuong: { type: 'document', id: 'doc-dt-09', secondaryId: 'repo-daotao' },
      nguoiNhanId: 'u-2',
      daDoc: false,
      thoiGian: minutesAgoIso(35),
      trangThaiHanhDong: 'cho',
      isSample: true,
    },
    {
      id: 'notif-u2-2',
      loai: 'goi_y_phan_loai',
      tieuDe: 'AI gợi ý nhãn cho tài liệu Đào tạo',
      moTa: 'Quy chế đào tạo trình độ đại học có 2 nhãn chủ đề mới chờ xác nhận.',
      kgId: DEMO_ORG_WORKSPACE_ID,
      doiTuong: { type: 'document', id: 'doc-dt-01', secondaryId: 'repo-daotao' },
      nguoiNhanId: 'u-2',
      daDoc: false,
      thoiGian: yesterdayAtIso(11, 10),
      isSample: true,
    },

    // === Biên tập viên (u-3) ===
    {
      id: 'notif-u3-1',
      loai: 'xu_ly_xong',
      tieuDe: 'Cập nhật chỉ mục hoàn tất',
      moTa: 'Quy chế nâng bậc lương v3.0 đã tái lập chỉ mục xong và sẵn sàng tra cứu.',
      kgId: DEMO_ORG_WORKSPACE_ID,
      doiTuong: { type: 'document', id: 'doc-ns-01', secondaryId: 'repo-nhansu' },
      nguoiNhanId: 'u-3',
      daDoc: false,
      thoiGian: minutesAgoIso(18),
      isSample: true,
    },
    {
      id: 'notif-u3-2',
      loai: 'goi_y_phan_loai',
      tieuDe: 'Gợi ý phân loại chủ đề',
      moTa: 'AI đề xuất gán nhãn "Nhân sự – Lương thưởng" cho tài liệu mới tải lên.',
      kgId: DEMO_ORG_WORKSPACE_ID,
      doiTuong: { type: 'document', id: 'doc-ns-01', secondaryId: 'repo-nhansu' },
      nguoiNhanId: 'u-3',
      daDoc: true,
      thoiGian: yesterdayAtIso(15, 30),
      isSample: true,
    },

    // === Thành viên thường (u-5) — KHÔNG có thông báo lỗi xử lý hay quản trị ===
    {
      id: 'notif-u5-1',
      loai: 'cap_nhat_phien_ban',
      tieuDe: 'Văn bản Đào tạo vừa cập nhật',
      moTa: 'Quy chế đào tạo trình độ đại học và điều kiện công nhận kết quả học tập đã lên phiên bản v2.1.',
      kgId: DEMO_ORG_WORKSPACE_ID,
      doiTuong: { type: 'document', id: 'doc-dt-01', secondaryId: 'repo-daotao' },
      nguoiNhanId: 'u-5',
      daDoc: false,
      thoiGian: minutesAgoIso(22),
      isSample: true,
    },
    {
      id: 'notif-u5-invite',
      loai: 'loi_moi',
      tieuDe: 'Lời mời tham gia Viện Nghiên cứu Chuyển đổi số',
      moTa: 'TS. Phạm Quang Huy mời bạn tham gia tổ chức với vai trò Thành viên.',
      kgId: RESEARCH_ORG_WORKSPACE_ID,
      doiTuong: { type: 'invitation', id: 'inv-seed-research-u5' },
      nguoiNhanId: 'u-5',
      daDoc: false,
      thoiGian: minutesAgoIso(40),
      trangThaiHanhDong: 'cho',
      isSample: true,
    },
    {
      id: 'notif-u5-personal',
      loai: 'xu_ly_xong',
      tieuDe: 'Tài liệu giảng dạy cá nhân đã sẵn sàng',
      moTa: 'Đề cương bài giảng Học máy ứng dụng đã lập chỉ mục xong trong kho riêng của bạn.',
      kgId: getPersonalWorkspaceId('u-5'),
      doiTuong: { type: 'document', id: 'doc-personal-u5-01', secondaryId: getPersonalDefaultRepoId('u-5') },
      nguoiNhanId: 'u-5',
      daDoc: true,
      thoiGian: yesterdayAtIso(18, 5),
      isSample: true,
    },
  ];
}

export const MOCK_NOTIFICATIONS: NotificationItem[] = buildSeedNotifications();

export const MOCK_SAVED_SEARCHES: SavedSearch[] = [
  {
    id: 'ss-1',
    query: 'Quy định về việc đánh giá kết quả học tập của sinh viên',
    mode: 'semantic',
    createdAt: '2026-11-28',
    resultCount: 4,
  },
  {
    id: 'ss-2',
    query: 'Điều kiện xét nâng lương trước thời hạn',
    mode: 'hybrid',
    createdAt: '2026-11-26',
    resultCount: 3,
  },
  {
    id: 'ss-3',
    query: 'Chuyển đổi số và văn phòng không giấy',
    mode: 'hybrid',
    createdAt: '2026-11-24',
    resultCount: 5,
  },
];

export const INITIAL_SYSTEM_SETTINGS: SystemSettings = {
  aiModelProvider: 'openai_gpt4o',
  embeddingModel: 'bge-m3-vietnamese',
  confidenceThreshold: 0.72,
  defaultLanguage: 'vi',
  enableOcr: true,
  ocrEngine: 'PaddleOCR v4',
  chunkSizeTokens: 512,
  chunkOverlapTokens: 64,
  strictGrounding: true,
};

export const DAILY_QUERY_STATS = [
  { date: '19/11', queries: 64, groundedRate: 94 },
  { date: '20/11', queries: 78, groundedRate: 96 },
  { date: '21/11', queries: 92, groundedRate: 95 },
  { date: '22/11', queries: 54, groundedRate: 97 },
  { date: '23/11', queries: 49, groundedRate: 96 },
  { date: '24/11', queries: 112, groundedRate: 98 },
  { date: '25/11', queries: 128, groundedRate: 97 },
  { date: '26/11', queries: 136, groundedRate: 98 },
  { date: '27/11', queries: 119, groundedRate: 97 },
  { date: '28/11', queries: 147, groundedRate: 98 },
];

export function buildPipelineSteps(
  mode: 'completed' | 'processing' | 'pending' | 'error',
  isScanned: boolean,
  activeStepIndex = 4
): PipelineStepState[] {
  const definitions: Array<{ key: PipelineStepState['key']; label: string; description: string }> = [
    { key: 'receive', label: 'Tiếp nhận', description: 'Lưu tệp gốc vào kho đối tượng MinIO' },
    { key: 'validate', label: 'Kiểm tra định dạng', description: 'Xác thực MIME, mã hóa và tính toàn vẹn' },
    { key: 'extract', label: 'Đọc nội dung', description: 'Trích xuất văn bản & bảng biểu bằng PyMuPDF / docx' },
    { key: 'ocr', label: 'OCR tài liệu scan', description: 'Nhận diện ký tự tiếng Việt bằng PaddleOCR' },
    { key: 'structure', label: 'Nhận diện cấu trúc', description: 'Phân tích tiêu đề, chương, điều, khoản' },
    { key: 'chunk', label: 'Chia đoạn văn bản', description: 'Tách chunk 512 token kèm liên kết số trang' },
    { key: 'store', label: 'Lưu CSDL', description: 'Ghi metadata và nội dung vào PostgreSQL' },
    { key: 'index', label: 'Tạo chỉ mục tìm kiếm', description: 'Nhúng vector Embedding và lưu vào Qdrant' },
  ];

  return definitions.map((def, idx) => {
    if (def.key === 'ocr' && !isScanned) {
      return {
        ...def,
        status: mode === 'pending' ? 'waiting' : 'skipped',
        durationMs: 0,
      };
    }

    if (mode === 'completed') {
      return { ...def, status: 'done', durationMs: 320 + idx * 140 };
    }
    if (mode === 'pending') {
      return { ...def, status: idx === 0 ? 'done' : 'waiting' };
    }
    if (mode === 'error') {
      if (idx < activeStepIndex) return { ...def, status: 'done', durationMs: 410 + idx * 120 };
      if (idx === activeStepIndex) return { ...def, status: 'error', durationMs: 1850 };
      return { ...def, status: 'waiting' };
    }
    // processing
    if (idx < activeStepIndex) return { ...def, status: 'done', durationMs: 360 + idx * 130 };
    if (idx === activeStepIndex) return { ...def, status: 'running' };
    return { ...def, status: 'waiting' };
  });
}
