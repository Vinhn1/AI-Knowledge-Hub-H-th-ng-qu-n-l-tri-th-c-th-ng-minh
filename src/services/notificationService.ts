import type {
  Chunk,
  Document,
  Folder,
  NotificationItem,
  NotificationPreferences,
  NotificationType,
  Permission,
  Repository,
  User,
  Workspace,
  WorkspaceMember,
  WorkspaceRole,
} from '../types/entities';
import { DEFAULT_NOTIFICATION_PREFERENCES } from '../types/entities';
import {
  buildWorkspacePath,
  getAccessibleScope,
  getEffectiveWorkspaceRole,
} from '../utils/workspaceScope';

export type NotificationCategoryFilter = 'all' | 'tai_lieu' | 'hoi_dap' | 'thanh_vien' | 'he_thong';
export type NotificationPopoverTab = 'all' | 'unread' | 'action_needed';
export type NotificationTimeGroupKey = 'today' | 'yesterday' | 'earlier';

export interface NotificationTimeGroup {
  key: NotificationTimeGroupKey;
  label: string;
  items: NotificationItem[];
}

export interface NotificationPrefKeyMeta {
  key: keyof Omit<NotificationPreferences, 'email_enabled'>;
  label: string;
  description: string;
}

export const NOTIFICATION_PREF_OPTIONS: NotificationPrefKeyMeta[] = [
  {
    key: 'xu_ly_xong',
    label: 'Xử lý tài liệu',
    description: 'Khi tài liệu đọc nội dung & lập chỉ mục AI hoàn tất',
  },
  {
    key: 'xu_ly_loi',
    label: 'Lỗi xử lý',
    description: 'Cảnh báo tài liệu lỗi OCR hoặc không thể trích xuất',
  },
  {
    key: 'cap_nhat_phien_ban',
    label: 'Cập nhật phiên bản',
    description: 'Khi thành viên tải lên phiên bản văn bản mới',
  },
  {
    key: 'goi_y_phan_loai',
    label: 'Gợi ý AI',
    description: 'Đề xuất nhãn chủ đề hoặc phân loại tự động từ AI',
  },
  {
    key: 'loi_moi_thanh_vien',
    label: 'Lời mời & thành viên',
    description: 'Lời mời tham gia tổ chức, chia sẻ kho và đổi vai trò',
  },
];

export function getPreferenceKeyForType(
  loai: NotificationType
): keyof Omit<NotificationPreferences, 'email_enabled'> | null {
  switch (loai) {
    case 'xu_ly_xong':
      return 'xu_ly_xong';
    case 'xu_ly_loi':
      return 'xu_ly_loi';
    case 'cap_nhat_phien_ban':
      return 'cap_nhat_phien_ban';
    case 'goi_y_phan_loai':
      return 'goi_y_phan_loai';
    case 'loi_moi':
    case 'chia_se_kho':
    case 'doi_vai_tro':
      return 'loi_moi_thanh_vien';
    case 'he_thong':
      return null;
  }
}

export function isNotificationEnabledByPrefs(
  loai: NotificationType,
  prefs?: NotificationPreferences | null
): boolean {
  const effective = prefs ?? DEFAULT_NOTIFICATION_PREFERENCES;
  const prefKey = getPreferenceKeyForType(loai);
  if (!prefKey) return true;
  return Boolean(effective[prefKey]);
}

export function getNotificationCategory(loai: NotificationType): Exclude<NotificationCategoryFilter, 'all'> {
  switch (loai) {
    case 'xu_ly_xong':
    case 'xu_ly_loi':
    case 'cap_nhat_phien_ban':
      return 'tai_lieu';
    case 'goi_y_phan_loai':
      return 'hoi_dap';
    case 'loi_moi':
    case 'chia_se_kho':
    case 'doi_vai_tro':
      return 'thanh_vien';
    case 'he_thong':
      return 'he_thong';
  }
}

/**
 * Xác định thông báo có thuộc nhóm "Cần xử lý" hay không:
 * - Lời mời đang chờ phản hồi (`loi_moi` với `trangThaiHanhDong === 'cho'`)
 * - Yêu cầu xin tham gia / duyệt tài khoản đang chờ (`he_thong` + `trangThaiHanhDong === 'cho'`)
 * - Tài liệu xử lý lỗi (`xu_ly_loi`) chưa được xử lý xong
 */
export function isNotificationActionNeeded(item: NotificationItem): boolean {
  if (item.loai === 'loi_moi') {
    return item.trangThaiHanhDong === 'cho' || !item.trangThaiHanhDong;
  }
  if (item.loai === 'he_thong' && (item.doiTuong?.type === 'join_request' || item.doiTuong?.type === 'user')) {
    return item.trangThaiHanhDong === 'cho' || !item.trangThaiHanhDong;
  }
  if (item.loai === 'xu_ly_loi') {
    return item.trangThaiHanhDong !== 'da_chap_nhan';
  }
  return false;
}

export interface FilterVisibleNotificationsInput {
  notifications: NotificationItem[];
  user: User | null;
  workspaces: Workspace[];
  workspaceMembers: WorkspaceMember[];
  repositories: Repository[];
  folders: Folder[];
  documents: Document[];
  chunks: Chunk[];
  permissions: Permission[];
  preferences?: NotificationPreferences | null;
  activeWorkspaceId?: string;
  showAllWorkspaces?: boolean;
}

/**
 * Kiểm tra quyền truy cập từng thông báo theo vai trò & phạm vi getAccessibleScope:
 * - Khách (guest) không nhận thông báo.
 * - Chỉ hiển thị thông báo gửi tới đúng người dùng hiện tại.
 * - Thành viên (member) KHÔNG thấy thông báo lỗi xử lý, hàng đợi xử lý hay duyệt thành viên/hệ thống.
 * - Nếu đối tượng tài liệu đã bị thu hồi quyền xem hoặc bị xóa khỏi phạm vi truy cập,
 *   thông báo cũng bị ẩn hoàn toàn để không rò rỉ tên tài liệu.
 */
export function filterVisibleNotifications(
  input: FilterVisibleNotificationsInput
): NotificationItem[] {
  const {
    notifications,
    user,
    workspaces,
    workspaceMembers,
    repositories,
    folders,
    documents,
    chunks,
    permissions,
    preferences,
    activeWorkspaceId,
    showAllWorkspaces = false,
  } = input;

  if (!user || user.role === 'guest') return [];

  // Cache scope theo từng workspace để kiểm tra nhanh và nhất quán tuyệt đối với getAccessibleScope
  const scopeCache = new Map<string, ReturnType<typeof getAccessibleScope>>();
  const getScopeForWorkspace = (wsId: string) => {
    const cached = scopeCache.get(wsId);
    if (cached) return cached;
    const ws = workspaces.find((w) => w.id === wsId) ?? null;
    const result = getAccessibleScope({
      user,
      workspace: ws,
      memberships: workspaceMembers,
      repositories,
      folders,
      documents,
      chunks,
      permissions,
    });
    scopeCache.set(wsId, result);
    return result;
  };

  // Kiểm tra các kho được chia sẻ trực tiếp (từ KGLV khác) cho user
  const activeScope = activeWorkspaceId ? getScopeForWorkspace(activeWorkspaceId) : null;
  const sharedRepoIds = new Set(
    (activeScope?.sharedWithMeRepositories ?? []).map((s) => s.repository.id)
  );
  const sharedDocIds = new Set((activeScope?.sharedWithMeDocuments ?? []).map((d) => d.id));

  const effectiveActiveRole: WorkspaceRole | null = activeScope?.effectiveRole ?? null;

  return notifications
    .filter((item) => {
      // 1. Đúng người nhận
      if (item.nguoiNhanId !== user.id) return false;

      // 2. Tôn trọng tùy chọn tắt/bật loại thông báo của người dùng
      if (!isNotificationEnabledByPrefs(item.loai, preferences)) return false;

      // 3. Lọc theo phạm vi không gian (trừ lời mời chưa tham gia & chia sẻ kho chéo không gian)
      if (!showAllWorkspaces && activeWorkspaceId) {
        const isAlwaysVisibleCrossWs =
          item.loai === 'loi_moi' ||
          item.loai === 'chia_se_kho' ||
          item.kgId === '' ||
          item.kgId === activeWorkspaceId;
        if (!isAlwaysVisibleCrossWs) return false;
      }

      // 4. Quyền xem lời mời tổ chức: luôn hiển thị cho người được mời
      if (item.loai === 'loi_moi') {
        return true;
      }

      // 5. Quyền xem chia sẻ kho riêng: kiểm tra vẫn còn quyền xem kho đó
      if (item.loai === 'chia_se_kho') {
        if (!item.doiTuong || item.doiTuong.type !== 'repository') return true;
        const repoId = item.doiTuong.id;
        if (sharedRepoIds.has(repoId)) return true;
        if (item.kgId) {
          const wsScope = getScopeForWorkspace(item.kgId);
          if (wsScope.repositories.some((r) => r.id === repoId)) return true;
        }
        return false;
      }

      // 6. Xác định vai trò hiệu lực trong KGLV của thông báo
      const ws = item.kgId ? workspaces.find((w) => w.id === item.kgId) ?? null : null;
      const roleInItemWs: WorkspaceRole | null = ws
        ? getEffectiveWorkspaceRole(user, ws, workspaceMembers)
        : effectiveActiveRole;

      // Nếu thông báo gắn KGLV cụ thể mà user không còn là thành viên → ẩn
      if (item.kgId && !roleInItemWs) {
        return false;
      }

      // 7. Phân quyền nội dung theo vai trò
      const isOwnerOrAdmin = roleInItemWs === 'owner' || roleInItemWs === 'admin';
      const isEditorPlus = isOwnerOrAdmin || roleInItemWs === 'editor';

      if (item.adminOnly && !isOwnerOrAdmin && !user.isPlatformAdmin) {
        return false;
      }

      if (item.loai === 'xu_ly_loi' && !isEditorPlus) {
        return false;
      }

      if (item.loai === 'goi_y_phan_loai' && !isEditorPlus) {
        return false;
      }

      if (item.loai === 'he_thong') {
        const isApproval =
          item.doiTuong?.type === 'join_request' || item.doiTuong?.type === 'user';
        if (isApproval && !isOwnerOrAdmin && !user.isPlatformAdmin) {
          return false;
        }
        if (item.doiTuong?.type === 'system' && !isOwnerOrAdmin && !user.isPlatformAdmin) {
          return false;
        }
      }

      // 8. Kiểm tra quyền truy cập đối tượng tài liệu/kho cụ thể (tránh rò rỉ tên tài liệu bị thu hồi quyền)
      if (item.doiTuong?.type === 'document' && item.kgId) {
        const docExists = documents.some((d) => d.id === item.doiTuong?.id);
        if (!docExists) return false;
        const wsScope = getScopeForWorkspace(item.kgId);
        const canAccessDoc =
          wsScope.documents.some((d) => d.id === item.doiTuong?.id) ||
          sharedDocIds.has(item.doiTuong.id);
        if (!canAccessDoc) return false;
      }

      if (item.doiTuong?.type === 'repository' && item.kgId) {
        const wsScope = getScopeForWorkspace(item.kgId);
        const canAccessRepo =
          wsScope.repositories.some((r) => r.id === item.doiTuong?.id) ||
          sharedRepoIds.has(item.doiTuong.id);
        if (!canAccessRepo) return false;
      }

      return true;
    })
    .sort((a, b) => new Date(b.thoiGian).getTime() - new Date(a.thoiGian).getTime());
}

/**
 * Nhóm thông báo theo 3 mốc thời gian: "Hôm nay", "Hôm qua", "Trước đó".
 */
export function groupNotificationsByTime(
  items: NotificationItem[],
  now: Date = new Date()
): NotificationTimeGroup[] {
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfYesterday = startOfToday - 24 * 60 * 60 * 1000;

  const today: NotificationItem[] = [];
  const yesterday: NotificationItem[] = [];
  const earlier: NotificationItem[] = [];

  for (const item of items) {
    const ts = new Date(item.thoiGian).getTime();
    if (Number.isNaN(ts) || ts >= startOfToday) {
      today.push(item);
    } else if (ts >= startOfYesterday) {
      yesterday.push(item);
    } else {
      earlier.push(item);
    }
  }

  const groups: NotificationTimeGroup[] = [];
  if (today.length > 0) groups.push({ key: 'today', label: 'Hôm nay', items: today });
  if (yesterday.length > 0) groups.push({ key: 'yesterday', label: 'Hôm qua', items: yesterday });
  if (earlier.length > 0) groups.push({ key: 'earlier', label: 'Trước đó', items: earlier });
  return groups;
}

/**
 * Định dạng thời gian tương đối tiếng Việt tự nhiên:
 * "Vừa xong", "5 phút trước", "2 giờ trước", "Hôm qua 14:20", "28/11 09:15".
 */
export function formatNotificationTime(iso: string, now: Date = new Date()): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;

  const diffMs = now.getTime() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);

  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');

  if (diffMs < 60 * 1000) return 'Vừa xong';
  if (diffMin < 60) return `${diffMin} phút trước`;

  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfYesterday = startOfToday - 24 * 60 * 60 * 1000;
  const ts = date.getTime();

  if (ts >= startOfToday) {
    return `${diffHour} giờ trước`;
  }
  if (ts >= startOfYesterday) {
    return `Hôm qua ${hh}:${mm}`;
  }

  const dd = String(date.getDate()).padStart(2, '0');
  const mo = String(date.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mo} ${hh}:${mm}`;
}

export interface NotificationNavResult {
  targetWorkspaceId: string | null;
  path: string;
  openPreviewDocId?: string;
}

/**
 * Điều hướng thông minh khi bấm vào một thông báo:
 * tự động xác định KGLV đích (nếu khác KGLV hiện tại sẽ chuyển sang) và đúng trang/tài liệu.
 */
export function resolveNotificationNavigation(
  item: NotificationItem,
  context: {
    activeWorkspaceId: string;
    documents: Document[];
    isPlatformAdmin?: boolean;
  }
): NotificationNavResult {
  const wsId = item.kgId || context.activeWorkspaceId;
  const docId = item.doiTuong?.type === 'document' ? item.doiTuong.id : undefined;
  const doc = docId ? context.documents.find((d) => d.id === docId) : undefined;
  const repoId =
    item.doiTuong?.type === 'repository'
      ? item.doiTuong.id
      : item.doiTuong?.secondaryId || doc?.repositoryId;

  switch (item.loai) {
    case 'xu_ly_loi':
      return {
        targetWorkspaceId: wsId,
        path: docId
          ? `${buildWorkspacePath(wsId, 'xu-ly')}?doc=${encodeURIComponent(docId)}`
          : buildWorkspacePath(wsId, 'xu-ly'),
      };

    case 'xu_ly_xong':
    case 'cap_nhat_phien_ban':
      return {
        targetWorkspaceId: wsId,
        path: repoId ? buildWorkspacePath(wsId, `kho/${repoId}`) : buildWorkspacePath(wsId, 'kho'),
        openPreviewDocId: docId,
      };

    case 'goi_y_phan_loai':
      return {
        targetWorkspaceId: wsId,
        path: docId
          ? `${buildWorkspacePath(wsId, 'so-sanh')}?tab=classify&doc=${encodeURIComponent(docId)}`
          : `${buildWorkspacePath(wsId, 'so-sanh')}?tab=classify`,
      };

    case 'chia_se_kho':
      return {
        targetWorkspaceId: context.activeWorkspaceId,
        path: repoId
          ? `${buildWorkspacePath(context.activeWorkspaceId, 'kho')}?shared=${encodeURIComponent(repoId)}`
          : buildWorkspacePath(context.activeWorkspaceId, 'kho'),
      };

    case 'loi_moi':
      if (item.trangThaiHanhDong === 'da_chap_nhan' && item.kgId) {
        return {
          targetWorkspaceId: item.kgId,
          path: buildWorkspacePath(item.kgId, ''),
        };
      }
      return {
        targetWorkspaceId: null,
        path: '/profile',
      };

    case 'doi_vai_tro':
      return {
        targetWorkspaceId: wsId,
        path: buildWorkspacePath(wsId, ''),
      };

    case 'he_thong':
      if (item.doiTuong?.type === 'user' && context.isPlatformAdmin) {
        return { targetWorkspaceId: null, path: '/admin' };
      }
      if (item.doiTuong?.type === 'join_request' && item.kgId) {
        return {
          targetWorkspaceId: item.kgId,
          path: `${buildWorkspacePath(item.kgId, 'cai-dat')}?tab=members`,
        };
      }
      return {
        targetWorkspaceId: context.isPlatformAdmin ? null : wsId,
        path: context.isPlatformAdmin ? '/admin' : buildWorkspacePath(wsId, 'cai-dat'),
      };
  }
}

export function getNotificationTypeLabel(loai: NotificationType): string {
  switch (loai) {
    case 'xu_ly_xong':
      return 'Xử lý tài liệu';
    case 'xu_ly_loi':
      return 'Lỗi xử lý';
    case 'cap_nhat_phien_ban':
      return 'Cập nhật phiên bản';
    case 'goi_y_phan_loai':
      return 'Gợi ý AI';
    case 'loi_moi':
      return 'Lời mời tổ chức';
    case 'chia_se_kho':
      return 'Chia sẻ kho';
    case 'doi_vai_tro':
      return 'Thay đổi vai trò';
    case 'he_thong':
      return 'Hệ thống';
  }
}
