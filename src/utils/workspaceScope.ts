import type {
  ActivityLog,
  ChatConversation,
  Chunk,
  Document,
  Folder,
  Notebook,
  OrganizationCategory,
  Permission,
  QueryHistory,
  Repository,
  User,
  UserRole,
  Workspace,
  WorkspaceMember,
  WorkspaceRole,
} from '../types/entities';
import type { AnalysisTabId, KhoTabId, NavIconKey, RoleNavItem } from '../config/roleConfig';

export const PERSONAL_STORAGE_QUOTA_MB = 2048; // 2 GB
export const PERSONAL_MAX_DOCUMENTS = 100;
export const ORG_STORAGE_QUOTA_MB = 20480; // 20 GB
export const ORG_MAX_DOCUMENTS = 2000;

export interface WorkspaceRoleMeta {
  id: WorkspaceRole;
  label: string;
  shortLabel: string;
  sealText: string;
  sealClass: string;
  railBarClass: string;
  activeIconClass: string;
  subtleTintClass: string;
  accentTextClass: string;
  description: string;
}

export const WORKSPACE_ROLE_ORDER: WorkspaceRole[] = [
  'owner',
  'admin',
  'editor',
  'member',
  'guest',
];

export const WORKSPACE_ROLE_META: Record<WorkspaceRole, WorkspaceRoleMeta> = {
  owner: {
    id: 'owner',
    label: 'Chủ sở hữu',
    shortLabel: 'Chủ sở hữu',
    sealText: 'CHỦ SỞ HỮU',
    sealClass:
      'border-seal-600/80 text-seal-700 bg-seal-50/90 dark:border-seal-400/75 dark:text-seal-300 dark:bg-seal-950/60',
    railBarClass: 'bg-seal-600 dark:bg-seal-400',
    activeIconClass: 'text-seal-600 dark:text-seal-400',
    subtleTintClass:
      'bg-seal-50/70 border-seal-600/30 dark:bg-seal-950/35 dark:border-seal-400/30',
    accentTextClass: 'text-seal-700 dark:text-seal-300',
    description:
      'Toàn quyền trong không gian làm việc: quản lý kho, tài liệu, thành viên, cài đặt, chuyển giao quyền sở hữu và xóa tổ chức.',
  },
  admin: {
    id: 'admin',
    label: 'Quản trị',
    shortLabel: 'Quản trị',
    sealText: 'QUẢN TRỊ',
    sealClass:
      'border-umber-600/80 text-umber-700 bg-umber-100/90 dark:border-umber-400/75 dark:text-umber-300 dark:bg-umber-900/50',
    railBarClass: 'bg-umber-600 dark:bg-umber-400',
    activeIconClass: 'text-umber-600 dark:text-umber-400',
    subtleTintClass:
      'bg-umber-100/60 border-umber-500/35 dark:bg-umber-900/30 dark:border-umber-400/30',
    accentTextClass: 'text-umber-700 dark:text-umber-300',
    description:
      'Quản lý kho, tài liệu, thành viên, lời mời, kiểm tra độ chuẩn AI và cài đặt của không gian làm việc.',
  },
  editor: {
    id: 'editor',
    label: 'Biên tập viên',
    shortLabel: 'Biên tập',
    sealText: 'BIÊN TẬP',
    sealClass:
      'border-slateink-600/80 text-slateink-700 bg-slateink-100/90 dark:border-slateink-400/75 dark:text-slateink-300 dark:bg-slateink-900/60',
    railBarClass: 'bg-slateink-600 dark:bg-slateink-400',
    activeIconClass: 'text-slateink-600 dark:text-slateink-300',
    subtleTintClass:
      'bg-slateink-100/65 border-slateink-500/35 dark:bg-slateink-900/35 dark:border-slateink-400/30',
    accentTextClass: 'text-slateink-700 dark:text-slateink-300',
    description:
      'Tạo kho/thư mục, tải tài liệu lên, cập nhật phiên bản, gán chủ đề và hiệu đính OCR trong không gian.',
  },
  member: {
    id: 'member',
    label: 'Thành viên',
    shortLabel: 'Thành viên',
    sealText: 'THÀNH VIÊN',
    sealClass:
      'border-ink-600/70 text-ink-800 bg-paper-200/90 dark:border-paper-300/60 dark:text-paper-100 dark:bg-night-850',
    railBarClass: 'bg-ink-800 dark:bg-paper-200',
    activeIconClass: 'text-ink-900 dark:text-paper-100',
    subtleTintClass:
      'bg-paper-200/70 border-paper-400/70 dark:bg-night-850/70 dark:border-night-700',
    accentTextClass: 'text-ink-800 dark:text-paper-200',
    description:
      'Tra cứu thông minh, hỏi đáp AI có dẫn nguồn, xem tài liệu được cấp quyền và ghi chú sổ tay.',
  },
  guest: {
    id: 'guest',
    label: 'Khách',
    shortLabel: 'Khách',
    sealText: 'KHÁCH',
    sealClass:
      'border-ink-400/80 border-dashed text-ink-600 bg-paper-50 dark:border-night-500 dark:text-night-300 dark:bg-night-900',
    railBarClass: 'bg-ink-500 dark:bg-night-400',
    activeIconClass: 'text-ink-700 dark:text-night-300',
    subtleTintClass:
      'bg-paper-50 border-dashed border-paper-400 dark:bg-night-900 dark:border-night-700',
    accentTextClass: 'text-ink-600 dark:text-night-300',
    description: 'Chế độ chỉ xem văn bản công khai và hỏi đáp giới hạn trong không gian.',
  },
};

export const ORG_CATEGORY_LABELS: Record<OrganizationCategory, string> = {
  school: 'Trường học / Cơ sở đào tạo',
  company: 'Doanh nghiệp / Công ty',
  agency: 'Cơ quan / Đơn vị hành chính',
  research: 'Viện / Nhóm nghiên cứu',
  other: 'Tổ chức khác',
};

export const WORKSPACE_ACCENT_STYLES: Record<
  string,
  { badgeBg: string; dot: string; ring: string; label: string }
> = {
  amber: {
    badgeBg: 'bg-umber-100 text-umber-800 border-umber-400/60 dark:bg-umber-900/40 dark:text-umber-200 dark:border-umber-500/40',
    dot: 'bg-umber-600',
    ring: 'ring-umber-500/30',
    label: 'Hổ phách ấm',
  },
  seal: {
    badgeBg: 'bg-seal-50 text-seal-700 border-seal-400/60 dark:bg-seal-950/50 dark:text-seal-300 dark:border-seal-500/40',
    dot: 'bg-seal-600',
    ring: 'ring-seal-500/30',
    label: 'Đỏ son',
  },
  slateink: {
    badgeBg: 'bg-slateink-100 text-slateink-800 border-slateink-400/60 dark:bg-slateink-900/50 dark:text-slateink-200 dark:border-slateink-500/40',
    dot: 'bg-slateink-700',
    ring: 'ring-slateink-500/30',
    label: 'Chàm mực',
  },
  emerald: {
    badgeBg: 'bg-emerald-50 text-emerald-800 border-emerald-400/60 dark:bg-emerald-950/40 dark:text-emerald-200 dark:border-emerald-500/40',
    dot: 'bg-emerald-700',
    ring: 'ring-emerald-500/30',
    label: 'Xanh ngọc lục',
  },
  ink: {
    badgeBg: 'bg-paper-200 text-ink-800 border-ink-400/60 dark:bg-night-800 dark:text-paper-100 dark:border-night-600',
    dot: 'bg-ink-800',
    ring: 'ring-ink-500/30',
    label: 'Mực than',
  },
};

export function getWorkspaceAccent(accentColor?: string) {
  return WORKSPACE_ACCENT_STYLES[accentColor ?? 'seal'] ?? WORKSPACE_ACCENT_STYLES.seal;
}

/** Ánh xạ vai trò trong KGLV sang Legacy UserRole dùng cho các component dashboard có sẵn */
export function workspaceRoleToLegacyRole(role: WorkspaceRole): UserRole {
  switch (role) {
    case 'owner':
      return 'system_admin';
    case 'admin':
      return 'org_admin';
    case 'editor':
      return 'editor';
    case 'member':
      return 'viewer';
    case 'guest':
      return 'guest';
  }
}

export function legacyRoleToWorkspaceRole(role: UserRole): WorkspaceRole {
  switch (role) {
    case 'system_admin':
      return 'owner';
    case 'org_admin':
      return 'admin';
    case 'editor':
      return 'editor';
    case 'viewer':
      return 'member';
    case 'guest':
      return 'guest';
  }
}

export interface WorkspaceCapabilities {
  canUploadDocument: boolean;
  canCreateRepoOrFolder: boolean;
  canEditDocument: boolean;
  canDeleteDocument: boolean;
  canManageProcessing: boolean;
  canRetryPipeline: boolean;
  canUseAiChat: boolean;
  canCompareAnalyze: boolean;
  canClassifyTopics: boolean;
  canUseNotebooks: boolean;
  canUsePersistentHistory: boolean;
  canUseKnowledgeGraph: boolean;
  canRunEvalLab: boolean;
  canManageWorkspaceSettings: boolean;
  canManageWorkspaceMembers: boolean;
  canInviteMembers: boolean;
  canViewWorkspaceLogs: boolean;
  canTransferOwnership: boolean;
  canDeleteWorkspace: boolean;
  canSharePrivateRepo: boolean;
  canAccessPlatformAdmin: boolean;
  canEditProfile: boolean;
  dailyQuestionLimit: number | null;
}

export function getWorkspaceCapabilities(
  workspace: Workspace | null,
  role: WorkspaceRole | null,
  isPlatformAdmin = false
): WorkspaceCapabilities {
  if (!workspace || !role) {
    return {
      canUploadDocument: false,
      canCreateRepoOrFolder: false,
      canEditDocument: false,
      canDeleteDocument: false,
      canManageProcessing: false,
      canRetryPipeline: false,
      canUseAiChat: false,
      canCompareAnalyze: false,
      canClassifyTopics: false,
      canUseNotebooks: false,
      canUsePersistentHistory: false,
      canUseKnowledgeGraph: false,
      canRunEvalLab: false,
      canManageWorkspaceSettings: false,
      canManageWorkspaceMembers: false,
      canInviteMembers: false,
      canViewWorkspaceLogs: false,
      canTransferOwnership: false,
      canDeleteWorkspace: false,
      canSharePrivateRepo: false,
      canAccessPlatformAdmin: isPlatformAdmin,
      canEditProfile: false,
      dailyQuestionLimit: 5,
    };
  }

  const isPersonal = workspace.type === 'personal';
  const isOwner = role === 'owner';
  const isAdminOrOwner = role === 'owner' || role === 'admin';
  const isEditorPlus = role === 'owner' || role === 'admin' || role === 'editor';
  const isMemberPlus = role !== 'guest';

  return {
    canUploadDocument: isEditorPlus,
    canCreateRepoOrFolder: isEditorPlus,
    canEditDocument: isEditorPlus,
    canDeleteDocument: isAdminOrOwner || isPersonal,
    canManageProcessing: isEditorPlus,
    canRetryPipeline: isEditorPlus,
    canUseAiChat: true,
    canCompareAnalyze: isMemberPlus,
    canClassifyTopics: isEditorPlus,
    canUseNotebooks: isMemberPlus,
    canUsePersistentHistory: isMemberPlus,
    canUseKnowledgeGraph: isMemberPlus,
    canRunEvalLab: isAdminOrOwner && !isPersonal,
    canManageWorkspaceSettings: isAdminOrOwner,
    canManageWorkspaceMembers: !isPersonal && isAdminOrOwner,
    canInviteMembers: !isPersonal && isAdminOrOwner,
    canViewWorkspaceLogs: isAdminOrOwner,
    canTransferOwnership: !isPersonal && isOwner,
    canDeleteWorkspace: !isPersonal && isOwner,
    canSharePrivateRepo: isPersonal && isOwner,
    canAccessPlatformAdmin: isPlatformAdmin,
    canEditProfile: role !== 'guest',
    dailyQuestionLimit: role === 'guest' ? 5 : null,
  };
}

export function getEffectiveWorkspaceRole(
  user: User | null,
  workspace: Workspace | null,
  memberships: WorkspaceMember[]
): WorkspaceRole | null {
  if (!user || !workspace) return null;
  if (user.role === 'guest') {
    // Khách tham quan chỉ xem KGLV tổ chức demo dưới vai trò guest
    return workspace.type === 'organization' ? 'guest' : null;
  }
  const member = memberships.find(
    (m) => m.workspaceId === workspace.id && m.userId === user.id && m.status === 'active'
  );
  if (member) return member.role;
  // Fallback nếu user là ownerId của personal workspace
  if (workspace.type === 'personal' && workspace.ownerId === user.id) {
    return 'owner';
  }
  return null;
}

export function getUserWorkspaces(
  user: User | null,
  workspaces: Workspace[],
  memberships: WorkspaceMember[]
): Array<{ workspace: Workspace; role: WorkspaceRole; member: WorkspaceMember | null }> {
  if (!user) return [];
  if (user.role === 'guest') {
    const firstOrg = workspaces.find((w) => w.type === 'organization');
    return firstOrg ? [{ workspace: firstOrg, role: 'guest', member: null }] : [];
  }

  const results: Array<{ workspace: Workspace; role: WorkspaceRole; member: WorkspaceMember | null }> = [];
  for (const ws of workspaces) {
    const member =
      memberships.find(
        (m) => m.workspaceId === ws.id && m.userId === user.id && m.status === 'active'
      ) ?? null;
    if (member) {
      results.push({ workspace: ws, role: member.role, member });
    } else if (ws.type === 'personal' && ws.ownerId === user.id) {
      results.push({ workspace: ws, role: 'owner', member: null });
    }
  }
  // Personal first, then Organizations sorted by name
  return results.sort((a, b) => {
    if (a.workspace.type !== b.workspace.type) {
      return a.workspace.type === 'personal' ? -1 : 1;
    }
    return a.workspace.name.localeCompare(b.workspace.name, 'vi');
  });
}

export interface StorageUsageSummary {
  usedMb: number;
  quotaMb: number;
  pct: number;
  docCount: number;
  maxDocuments: number;
  docPct: number;
  isNearLimit: boolean;
  isAtLimit: boolean;
  limitReason: 'storage' | 'documents' | null;
  formattedUsed: string;
  formattedQuota: string;
}

export function formatStorageMb(mb: number): string {
  if (mb >= 1024) {
    const gb = mb / 1024;
    return `${gb % 1 === 0 ? gb.toFixed(0) : gb.toFixed(2)} GB`;
  }
  return `${mb.toFixed(1)} MB`;
}

export interface AccessibleScopeInput {
  user: User | null;
  workspace: Workspace | null;
  memberships: WorkspaceMember[];
  repositories: Repository[];
  folders: Folder[];
  documents: Document[];
  chunks: Chunk[];
  permissions: Permission[];
  conversations?: ChatConversation[];
  notebooks?: Notebook[];
  queryHistory?: QueryHistory[];
  activityLogs?: ActivityLog[];
}

export interface SharedRepositoryEntry {
  repository: Repository;
  permission: Permission;
  ownerWorkspaceName?: string;
  canEdit: boolean;
}

export interface AccessibleScopeResult {
  isMember: boolean;
  effectiveRole: WorkspaceRole | null;
  legacyRole: UserRole;
  capabilities: WorkspaceCapabilities;
  /** Kho thuộc KGLV hiện tại mà người dùng được phép thấy */
  repositories: Repository[];
  /** Thư mục thuộc các kho truy cập được trong KGLV hiện tại */
  folders: Folder[];
  /** Tài liệu thuộc KGLV hiện tại mà người dùng được phép xem */
  documents: Document[];
  /** Chunks thuộc các tài liệu truy cập được trong KGLV hiện tại */
  chunks: Chunk[];
  /** Kho riêng từ KGLV khác được chia sẻ trực tiếp cho user hiện tại ("Được chia sẻ với tôi") */
  sharedWithMeRepositories: SharedRepositoryEntry[];
  /** Tài liệu bên trong các kho được chia sẻ trực tiếp cho user */
  sharedWithMeDocuments: Document[];
  /** Thư mục bên trong các kho được chia sẻ trực tiếp cho user */
  sharedWithMeFolders: Folder[];
  conversations: ChatConversation[];
  notebooks: Notebook[];
  queryHistory: QueryHistory[];
  activityLogs: ActivityLog[];
  storageUsage: StorageUsageSummary;
}

function doesPermissionMatchUser(perm: Permission, user: User): boolean {
  if (perm.subjectType !== 'user') return false;
  if (perm.subjectId === user.id) return true;
  if (perm.subjectEmail && perm.subjectEmail.toLowerCase() === user.email.toLowerCase()) {
    return true;
  }
  return false;
}

/**
 * HÀM LỌC QUYỀN TRUY CẬP TẬP TRUNG DUY NHẤT (getAccessibleScope)
 * Mọi màn hình (Kho, Tìm kiếm, Hỏi đáp AI, Ctrl+K, Đồ thị, So sánh, Xử lý, Sổ tay, Nhật ký, Thống kê)
 * đều đọc tập dữ liệu qua hàm này để đảm bảo cô lập tuyệt đối giữa các Không gian làm việc.
 */
export function getAccessibleScope(input: AccessibleScopeInput): AccessibleScopeResult {
  const {
    user,
    workspace,
    memberships,
    repositories,
    folders,
    documents,
    chunks,
    permissions,
    conversations = [],
    notebooks = [],
    queryHistory = [],
    activityLogs = [],
  } = input;

  const effectiveRole = getEffectiveWorkspaceRole(user, workspace, memberships);
  const isMember = Boolean(user && workspace && effectiveRole);
  const capabilities = getWorkspaceCapabilities(
    workspace,
    effectiveRole,
    Boolean(user?.isPlatformAdmin)
  );
  const legacyRole: UserRole = effectiveRole ? workspaceRoleToLegacyRole(effectiveRole) : 'guest';

  // Tính danh sách "Được chia sẻ với tôi" (chỉ các kho từ KGLV khác được chia sẻ trực tiếp qua PHAN_QUYEN)
  const sharedWithMeRepositories: SharedRepositoryEntry[] = [];
  const sharedRepoIds = new Set<string>();

  if (user && user.role !== 'guest') {
    const memberWorkspaceIds = new Set(
      memberships
        .filter((m) => m.userId === user.id && m.status === 'active')
        .map((m) => m.workspaceId)
    );
    for (const perm of permissions) {
      if (perm.targetType !== 'repository' || !perm.canView) continue;
      if (!doesPermissionMatchUser(perm, user)) continue;
      const targetRepo = repositories.find((r) => r.id === perm.targetId);
      if (!targetRepo) continue;
      // Chỉ hiển thị ở mục "Được chia sẻ với tôi" nếu kho thuộc KGLV mà người dùng KHÔNG phải thành viên (vd: kho riêng cá nhân của người khác chia sẻ)
      if (workspace && targetRepo.workspaceId === workspace.id) continue;
      if (memberWorkspaceIds.has(targetRepo.workspaceId)) continue;
      if (targetRepo.ownerId === user.id) continue;
      if (sharedRepoIds.has(targetRepo.id)) continue;
      sharedRepoIds.add(targetRepo.id);
      sharedWithMeRepositories.push({
        repository: targetRepo,
        permission: perm,
        canEdit: Boolean(perm.canEdit),
      });
    }
  }

  const sharedWithMeDocuments = documents.filter((d) => sharedRepoIds.has(d.repositoryId));
  const sharedWithMeFolders = folders.filter((f) => sharedRepoIds.has(f.repositoryId));

  if (!isMember || !workspace || !user || !effectiveRole) {
    return {
      isMember: false,
      effectiveRole: null,
      legacyRole: 'guest',
      capabilities,
      repositories: [],
      folders: [],
      documents: [],
      chunks: [],
      sharedWithMeRepositories,
      sharedWithMeDocuments,
      sharedWithMeFolders,
      conversations: [],
      notebooks: [],
      queryHistory: [],
      activityLogs: [],
      storageUsage: {
        usedMb: 0,
        quotaMb: workspace?.storageQuotaMb ?? PERSONAL_STORAGE_QUOTA_MB,
        pct: 0,
        docCount: 0,
        maxDocuments: workspace?.maxDocuments ?? PERSONAL_MAX_DOCUMENTS,
        docPct: 0,
        isNearLimit: false,
        isAtLimit: false,
        limitReason: null,
        formattedUsed: '0.0 MB',
        formattedQuota: formatStorageMb(workspace?.storageQuotaMb ?? PERSONAL_STORAGE_QUOTA_MB),
      },
    };
  }

  // 1. Lọc kho thuộc đúng KGLV đang chọn
  const wsRepos = repositories.filter((r) => r.workspaceId === workspace.id);
  const accessibleRepos = wsRepos.filter((repo) => {
    if (workspace.type === 'personal') {
      // Không gian cá nhân: chỉ chủ sở hữu thấy kho của chính mình
      return workspace.ownerId === user.id;
    }
    // Không gian tổ chức:
    if (effectiveRole === 'owner' || effectiveRole === 'admin') return true;
    const mode =
      repo.visibilityMode ??
      (repo.visibility === 'private'
        ? 'rieng_tu'
        : repo.visibility === 'restricted'
          ? 'chia_se_chon_loc'
          : 'ca_kgl');

    if (effectiveRole === 'guest') {
      return mode === 'ca_kgl';
    }
    if (mode === 'ca_kgl') return true;
    if (repo.ownerId === user.id || repo.createdById === user.id) return true;
    if (effectiveRole === 'editor') return true;
    // Thành viên trong tổ chức: kiểm tra quyền trực tiếp hoặc quyền nhóm
    const hasDirectPerm = permissions.some(
      (p) =>
        p.targetType === 'repository' &&
        p.targetId === repo.id &&
        p.canView &&
        (doesPermissionMatchUser(p, user) || p.subjectType === 'organization')
    );
    // Trong demo tổ chức, cho phép thành viên xem kho restricted nếu phòng ban khớp hoặc có quyền
    if (hasDirectPerm) return true;
    if (mode === 'chia_se_chon_loc' && repo.visibility === 'restricted') {
      // Nếu không bị khóa tuyệt đối (rieng_tu), kiểm tra có tài liệu công khai trong kho không
      return documents.some(
        (d) =>
          d.repositoryId === repo.id &&
          (d.workspaceId === workspace.id || !d.workspaceId) &&
          (d.accessLevel === 'public_org' || !d.accessLevel)
      );
    }
    return false;
  });

  const accessibleRepoIds = new Set(accessibleRepos.map((r) => r.id));

  // 2. Lọc thư mục trong KGLV
  const accessibleFolders = folders.filter((f) => accessibleRepoIds.has(f.repositoryId));

  // 3. Lọc tài liệu trong KGLV
  const wsAllDocs = documents.filter((d) => {
    if (d.workspaceId) return d.workspaceId === workspace.id;
    const repo = repositories.find((r) => r.id === d.repositoryId);
    return repo?.workspaceId === workspace.id;
  });

  const accessibleDocs = wsAllDocs.filter((doc) => {
    if (!accessibleRepoIds.has(doc.repositoryId)) return false;
    if (workspace.type === 'personal') return true;
    if (effectiveRole === 'owner' || effectiveRole === 'admin' || effectiveRole === 'editor') {
      return true;
    }
    if (effectiveRole === 'guest') {
      return doc.accessLevel === 'public_org' || !doc.accessLevel;
    }
    // Thành viên tổ chức
    if (doc.accessLevel === 'confidential') return false;
    if (doc.accessLevel === 'restricted' || doc.accessLevel === 'department_only') {
      if (!doc.allowedDepartments || doc.allowedDepartments.length === 0) return true;
      const deptMatch = doc.allowedDepartments.some(
        (dep) => dep.toLowerCase() === user.department.toLowerCase()
      );
      if (deptMatch) return true;
      return permissions.some(
        (p) =>
          ((p.targetType === 'repository' && p.targetId === doc.repositoryId) ||
            (p.targetType === 'document' && p.targetId === doc.id)) &&
          p.canView &&
          doesPermissionMatchUser(p, user)
      );
    }
    return true;
  });

  const accessibleDocIds = new Set(accessibleDocs.map((d) => d.id));

  // 4. Lọc chunks chặt chẽ theo accessibleDocIds (không bao giờ lọt tài liệu KGLV khác!)
  const accessibleChunks = chunks.filter((c) => accessibleDocIds.has(c.documentId));

  // 5. Lọc hội thoại, sổ tay, lịch sử tra cứu, nhật ký thuộc KGLV hiện tại
  const scopedConversations = conversations.filter((c) => {
    if (c.workspaceId !== workspace.id) return false;
    if (c.ownerUserId && c.ownerUserId !== user.id) return false;
    return true;
  });

  const scopedNotebooks = notebooks.filter((n) => {
    if (n.workspaceId !== workspace.id) return false;
    if (workspace.type === 'personal' && n.ownerUserId && n.ownerUserId !== user.id) return false;
    return true;
  });

  const scopedQueryHistory = queryHistory.filter((q) => q.workspaceId === workspace.id);
  const scopedActivityLogs = activityLogs.filter((l) => l.workspaceId === workspace.id);

  // 6. Tính toán dung lượng và hạn mức thực tế của KGLV (dựa trên toàn bộ tài liệu thuộc KGLV)
  const totalKb = wsAllDocs.reduce((sum, d) => sum + (d.sizeKb || 0), 0);
  const usedMb = Number((totalKb / 1024).toFixed(2));
  const quotaMb = workspace.storageQuotaMb || (workspace.type === 'personal' ? PERSONAL_STORAGE_QUOTA_MB : ORG_STORAGE_QUOTA_MB);
  const maxDocuments = workspace.maxDocuments || (workspace.type === 'personal' ? PERSONAL_MAX_DOCUMENTS : ORG_MAX_DOCUMENTS);
  const docCount = wsAllDocs.length;
  const pct = Math.min(100, Math.round((usedMb / quotaMb) * 1000) / 10);
  const docPct = Math.min(100, Math.round((docCount / maxDocuments) * 1000) / 10);
  const isAtStorage = usedMb >= quotaMb;
  const isAtDocs = docCount >= maxDocuments;
  const isAtLimit = isAtStorage || isAtDocs;
  const isNearLimit = !isAtLimit && (pct >= 80 || docPct >= 80);

  return {
    isMember: true,
    effectiveRole,
    legacyRole,
    capabilities,
    repositories: accessibleRepos,
    folders: accessibleFolders,
    documents: accessibleDocs,
    chunks: accessibleChunks,
    sharedWithMeRepositories,
    sharedWithMeDocuments,
    sharedWithMeFolders,
    conversations: scopedConversations,
    notebooks: scopedNotebooks,
    queryHistory: scopedQueryHistory,
    activityLogs: scopedActivityLogs,
    storageUsage: {
      usedMb,
      quotaMb,
      pct,
      docCount,
      maxDocuments,
      docPct,
      isNearLimit,
      isAtLimit,
      limitReason: isAtStorage ? 'storage' : isAtDocs ? 'documents' : null,
      formattedUsed: formatStorageMb(usedMb),
      formattedQuota: formatStorageMb(quotaMb),
    },
  };
}

/* ==================== ĐIỀU HƯỚNG & ĐƯỜNG DẪN THEO KGLV ==================== */

export type WorkspaceSubSlug =
  | ''
  | 'kho'
  | 'hoi-dap'
  | 'tim-kiem'
  | 'so-tay'
  | 'do-thi'
  | 'so-sanh'
  | 'xu-ly'
  | 'kiem-tra-ai'
  | 'cai-dat'
  | 'thong-bao';

export function buildWorkspacePath(
  workspaceId: string,
  slug: WorkspaceSubSlug | string = ''
): string {
  const cleanSlug = slug.replace(/^\/+/, '');
  if (!cleanSlug) return `/w/${workspaceId}`;
  return `/w/${workspaceId}/${cleanSlug}`;
}

/** Chuyển đường dẫn legacy (/repositories, /chat, ...) sang đường dẫn /w/:workspaceId/... */
export function mapLegacyPathToWorkspacePath(
  workspaceId: string,
  pathname: string,
  search = ''
): string {
  const clean = pathname.replace(/\/+$/, '') || '/';
  let target = buildWorkspacePath(workspaceId, '');

  if (clean === '/app' || clean === '/dashboard') {
    target = buildWorkspacePath(workspaceId, '');
  } else if (clean === '/repositories') {
    target = buildWorkspacePath(workspaceId, 'kho');
  } else if (clean.startsWith('/repositories/')) {
    const repoId = clean.slice('/repositories/'.length);
    target = buildWorkspacePath(workspaceId, `kho/${repoId}`);
  } else if (clean === '/chat') {
    target = buildWorkspacePath(workspaceId, 'hoi-dap');
  } else if (clean === '/search') {
    target = buildWorkspacePath(workspaceId, 'tim-kiem');
  } else if (clean === '/notebooks') {
    target = buildWorkspacePath(workspaceId, 'so-tay');
  } else if (clean === '/graph') {
    target = buildWorkspacePath(workspaceId, 'do-thi');
  } else if (clean === '/analysis') {
    target = buildWorkspacePath(workspaceId, 'so-sanh');
  } else if (clean === '/processing') {
    target = buildWorkspacePath(workspaceId, 'xu-ly');
  } else if (clean === '/eval-lab') {
    target = buildWorkspacePath(workspaceId, 'kiem-tra-ai');
  }
  return `${target}${search}`;
}

export function parseWorkspaceRoute(pathname: string): {
  workspaceId: string | null;
  subPath: string;
} {
  const match = pathname.match(/^\/w\/([^/]+)(?:\/(.*))?$/);
  if (!match) return { workspaceId: null, subPath: '' };
  return {
    workspaceId: decodeURIComponent(match[1]),
    subPath: (match[2] ?? '').replace(/\/+$/, ''),
  };
}

export function getWorkspaceKhoSubTabs(
  workspace: Workspace | null,
  role: WorkspaceRole | null
): KhoTabId[] {
  if (!workspace || !role) return ['repositories'];
  if (role === 'guest') return ['repositories'];
  if (role === 'member') return ['repositories', 'graph', 'analysis'];
  return ['repositories', 'graph', 'analysis', 'processing'];
}

export function getWorkspaceAnalysisTabs(role: WorkspaceRole | null): AnalysisTabId[] {
  if (!role || role === 'guest') return [];
  if (role === 'member') return ['compare', 'summarize', 'versions'];
  return ['compare', 'summarize', 'classify', 'versions'];
}

/** Danh sách menu bên trái động theo loại KGLV (Cá nhân vs Tổ chức) và vai trò trong KGLV */
export function getWorkspaceNavItems(
  workspace: Workspace | null,
  role: WorkspaceRole | null
): RoleNavItem[] {
  if (!workspace || !role) return [];
  const wId = workspace.id;
  const p = (slug: WorkspaceSubSlug) => buildWorkspacePath(wId, slug);

  // 1. KHÔNG GIAN CÁ NHÂN: gọn gàng, tập trung tra cứu & kho riêng, KHÔNG có Quản lý người dùng
  if (workspace.type === 'personal') {
    return [
      { id: 'home', to: p(''), label: 'Trang chủ', icon: 'home', matchPath: p('') },
      {
        id: 'repos',
        to: p('kho'),
        label: 'Kho của tôi',
        icon: 'repositories',
        matchPath: p('kho'),
        alsoMatchPaths: [p('do-thi'), p('so-sanh'), p('xu-ly')],
      },
      { id: 'chat', to: p('hoi-dap'), label: 'Hỏi đáp AI', icon: 'chat', matchPath: p('hoi-dap') },
      { id: 'search', to: p('tim-kiem'), label: 'Tìm kiếm', icon: 'search', matchPath: p('tim-kiem') },
      { id: 'notebooks', to: p('so-tay'), label: 'Sổ tay', icon: 'notebooks', matchPath: p('so-tay') },
      { id: 'settings', to: p('cai-dat'), label: 'Cài đặt không gian', icon: 'settings', matchPath: p('cai-dat') },
    ];
  }

  // 2. KHÔNG GIAN TỔ CHỨC: khác biệt rõ rệt theo vai trò trong tổ chức
  if (role === 'owner' || role === 'admin') {
    return [
      { id: 'home', to: p(''), label: 'Bảng điều khiển', icon: 'home', matchPath: p('') },
      {
        id: 'repos',
        to: p('kho'),
        label: 'Kho hồ sơ',
        icon: 'repositories',
        matchPath: p('kho'),
        alsoMatchPaths: [p('do-thi'), p('so-sanh'), p('xu-ly')],
      },
      { id: 'chat', to: p('hoi-dap'), label: 'Hỏi đáp AI', icon: 'chat', matchPath: p('hoi-dap') },
      { id: 'search', to: p('tim-kiem'), label: 'Tìm kiếm', icon: 'search', matchPath: p('tim-kiem') },
      { id: 'notebooks', to: p('so-tay'), label: 'Sổ tay', icon: 'notebooks', matchPath: p('so-tay') },
      { id: 'eval', to: p('kiem-tra-ai'), label: 'Kiểm tra AI', icon: 'eval', matchPath: p('kiem-tra-ai') },
      {
        id: 'members',
        to: `${p('cai-dat')}?tab=members`,
        label: 'Thành viên',
        icon: 'users',
        matchPath: p('cai-dat'),
        matchQueryTab: 'members',
      },
      {
        id: 'logs',
        to: `${p('cai-dat')}?tab=logs`,
        label: 'Nhật ký',
        icon: 'logs',
        matchPath: p('cai-dat'),
        matchQueryTab: 'logs',
      },
      {
        id: 'settings',
        to: `${p('cai-dat')}?tab=general`,
        label: 'Cài đặt KGLV',
        icon: 'settings',
        matchPath: p('cai-dat'),
        matchQueryTab: 'general',
      },
    ];
  }

  if (role === 'editor') {
    return [
      { id: 'home', to: p(''), label: 'Công việc', icon: 'home', matchPath: p('') },
      {
        id: 'repos',
        to: p('kho'),
        label: 'Kho phụ trách',
        icon: 'repositories',
        matchPath: p('kho'),
        alsoMatchPaths: [p('do-thi')],
      },
      { id: 'processing', to: p('xu-ly'), label: 'Hàng đợi OCR', icon: 'processing', matchPath: p('xu-ly') },
      { id: 'analysis', to: p('so-sanh'), label: 'So sánh & Nhãn', icon: 'analysis', matchPath: p('so-sanh') },
      { id: 'chat', to: p('hoi-dap'), label: 'Hỏi đáp AI', icon: 'chat', matchPath: p('hoi-dap') },
      { id: 'search', to: p('tim-kiem'), label: 'Tìm kiếm', icon: 'search', matchPath: p('tim-kiem') },
      { id: 'notebooks', to: p('so-tay'), label: 'Sổ tay', icon: 'notebooks', matchPath: p('so-tay') },
    ];
  }

  if (role === 'member') {
    return [
      { id: 'home', to: p(''), label: 'Trang chủ', icon: 'home', matchPath: p('') },
      { id: 'chat', to: p('hoi-dap'), label: 'Hỏi đáp AI', icon: 'chat', matchPath: p('hoi-dap') },
      { id: 'search', to: p('tim-kiem'), label: 'Tìm kiếm', icon: 'search', matchPath: p('tim-kiem') },
      {
        id: 'repos',
        to: p('kho'),
        label: 'Kho tài liệu',
        icon: 'repositories',
        matchPath: p('kho'),
        alsoMatchPaths: [p('do-thi'), p('so-sanh')],
      },
      { id: 'notebooks', to: p('so-tay'), label: 'Sổ tay của tôi', icon: 'notebooks', matchPath: p('so-tay') },
    ];
  }

  // guest
  return [
    { id: 'home', to: p(''), label: 'Trang chủ', icon: 'home', matchPath: p('') },
    { id: 'chat', to: p('hoi-dap'), label: 'Hỏi đáp AI', icon: 'chat', matchPath: p('hoi-dap') },
    { id: 'search', to: p('tim-kiem'), label: 'Tìm kiếm', icon: 'search', matchPath: p('tim-kiem') },
  ];
}

export function isWorkspaceNavItemActive(
  item: RoleNavItem,
  pathname: string,
  search: string
): boolean {
  const cleanPath = pathname.replace(/\/+$/, '') || '/';
  const cleanMatch = item.matchPath.replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(search);
  const currentTab = params.get('tab') ?? 'general';

  if (item.id === 'home') {
    return cleanPath === cleanMatch;
  }

  if (item.matchQueryTab) {
    return cleanPath === cleanMatch && currentTab === item.matchQueryTab;
  }

  if (cleanPath === cleanMatch || cleanPath.startsWith(`${cleanMatch}/`)) {
    return true;
  }

  if (item.alsoMatchPaths) {
    return item.alsoMatchPaths.some((p) => {
      const cp = p.replace(/\/+$/, '');
      return cleanPath === cp || cleanPath.startsWith(`${cp}/`);
    });
  }

  return false;
}

export function canAccessWorkspaceSubRoute(
  workspace: Workspace | null,
  role: WorkspaceRole | null,
  subPath: string
): boolean {
  if (!workspace || !role) return false;
  const base = subPath.split('/')[0] ?? '';
  if (base === '' || base === 'kho' || base === 'hoi-dap' || base === 'tim-kiem') {
    return true;
  }
  const caps = getWorkspaceCapabilities(workspace, role);
  if (base === 'so-tay') return caps.canUseNotebooks;
  if (base === 'do-thi') return caps.canUseKnowledgeGraph;
  if (base === 'so-sanh') return caps.canCompareAnalyze;
  if (base === 'xu-ly') return caps.canManageProcessing;
  if (base === 'kiem-tra-ai') return caps.canRunEvalLab;
  if (base === 'cai-dat') return caps.canManageWorkspaceSettings;
  if (base === 'thong-bao') return role !== 'guest';
  return true;
}

export function getWorkspaceRouteDisplayName(subPath: string): string {
  const base = subPath.split('/')[0] ?? '';
  switch (base) {
    case 'kho':
      return 'Kho tài liệu';
    case 'hoi-dap':
      return 'Hỏi đáp AI';
    case 'tim-kiem':
      return 'Tìm kiếm thông minh';
    case 'so-tay':
      return 'Sổ tay tri thức';
    case 'do-thi':
      return 'Đồ thị tri thức';
    case 'so-sanh':
      return 'So sánh & Phân tích văn bản';
    case 'xu-ly':
      return 'Hàng đợi xử lý & OCR';
    case 'kiem-tra-ai':
      return 'Kiểm tra độ chuẩn AI';
    case 'cai-dat':
      return 'Cài đặt Không gian làm việc';
    case 'thong-bao':
      return 'Thông báo';
    default:
      return 'Không gian làm việc';
  }
}

export type WorkspaceNavIcon = NavIconKey;
