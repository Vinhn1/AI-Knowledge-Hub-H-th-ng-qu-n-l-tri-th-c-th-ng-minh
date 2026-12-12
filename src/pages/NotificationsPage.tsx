import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence } from 'motion/react';
import { CheckCheck, Lock, Settings2, Trash2 } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import {
  DEFAULT_NOTIFICATION_PREFERENCES,
  type NotificationItem,
} from '../types/entities';
import {
  NOTIFICATION_PREF_OPTIONS,
  type NotificationCategoryFilter,
  type NotificationPopoverTab,
  filterVisibleNotifications,
  getNotificationCategory,
  groupNotificationsByTime,
  isNotificationActionNeeded,
  resolveNotificationNavigation,
} from '../services/notificationService';
import { getUserWorkspaces } from '../utils/workspaceScope';
import { NotificationItemRow } from '../components/notifications/NotificationItem';

const PAGE_SIZE = 10;

export function NotificationsPage() {
  const navigate = useNavigate();

  const currentUser = useAppStore((s) => s.currentUser);
  const workspaces = useAppStore((s) => s.workspaces);
  const workspaceMembers = useAppStore((s) => s.workspaceMembers);
  const activeWorkspaceId = useAppStore((s) => s.activeWorkspaceId);
  const repositories = useAppStore((s) => s.repositories);
  const folders = useAppStore((s) => s.folders);
  const documents = useAppStore((s) => s.documents);
  const chunks = useAppStore((s) => s.chunks);
  const permissions = useAppStore((s) => s.permissions);
  const notifications = useAppStore((s) => s.notifications);
  const preferencesByUser = useAppStore((s) => s.notificationPreferencesByUser);

  const markNotificationRead = useAppStore((s) => s.markNotificationRead);
  const markNotificationsRead = useAppStore((s) => s.markNotificationsRead);
  const markAllNotificationsRead = useAppStore((s) => s.markAllNotificationsRead);
  const deleteNotification = useAppStore((s) => s.deleteNotification);
  const deleteNotifications = useAppStore((s) => s.deleteNotifications);
  const setNotificationPreference = useAppStore((s) => s.setNotificationPreference);
  const respondToNotificationAction = useAppStore((s) => s.respondToNotificationAction);
  const retryDocumentPipeline = useAppStore((s) => s.retryDocumentPipeline);
  const switchWorkspace = useAppStore((s) => s.switchWorkspace);
  const openDocumentPreview = useAppStore((s) => s.openDocumentPreview);
  const pushToast = useAppStore((s) => s.pushToast);

  const [activeTab, setActiveTab] = useState<NotificationPopoverTab>('all');
  const [categoryFilter, setCategoryFilter] = useState<NotificationCategoryFilter>('all');
  const [workspaceFilter, setWorkspaceFilter] = useState<string>('all');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [visibleLimit, setVisibleLimit] = useState(PAGE_SIZE);
  const [prefsOpen, setPrefsOpen] = useState(false);

  const userPrefs =
    preferencesByUser[currentUser.id] ?? DEFAULT_NOTIFICATION_PREFERENCES;

  const myWorkspaces = useMemo(
    () => getUserWorkspaces(currentUser, workspaces, workspaceMembers),
    [currentUser, workspaces, workspaceMembers]
  );

  const workspaceNameMap = useMemo(
    () => new Map(workspaces.map((w) => [w.id, w.name])),
    [workspaces]
  );

  // Toàn bộ thông báo mà user có quyền xem trên các không gian
  const allVisible = useMemo(
    () =>
      filterVisibleNotifications({
        notifications,
        user: currentUser,
        workspaces,
        workspaceMembers,
        repositories,
        folders,
        documents,
        chunks,
        permissions,
        preferences: userPrefs,
        activeWorkspaceId,
        showAllWorkspaces: true,
      }),
    [
      notifications,
      currentUser,
      workspaces,
      workspaceMembers,
      repositories,
      folders,
      documents,
      chunks,
      permissions,
      userPrefs,
      activeWorkspaceId,
    ]
  );

  const workspaceFiltered = useMemo(() => {
    if (workspaceFilter === 'all') return allVisible;
    return allVisible.filter((n) => n.kgId === workspaceFilter);
  }, [allVisible, workspaceFilter]);

  const categoryFiltered = useMemo(() => {
    if (categoryFilter === 'all') return workspaceFiltered;
    return workspaceFiltered.filter((n) => getNotificationCategory(n.loai) === categoryFilter);
  }, [workspaceFiltered, categoryFilter]);

  const unreadCount = useMemo(
    () => categoryFiltered.filter((n) => !n.daDoc).length,
    [categoryFiltered]
  );
  const actionCount = useMemo(
    () => categoryFiltered.filter((n) => isNotificationActionNeeded(n)).length,
    [categoryFiltered]
  );

  const tabFiltered = useMemo(() => {
    if (activeTab === 'unread') return categoryFiltered.filter((n) => !n.daDoc);
    if (activeTab === 'action_needed') {
      return categoryFiltered.filter((n) => isNotificationActionNeeded(n));
    }
    return categoryFiltered;
  }, [categoryFiltered, activeTab]);

  const paginatedItems = useMemo(
    () => tabFiltered.slice(0, visibleLimit),
    [tabFiltered, visibleLimit]
  );

  const groupedItems = useMemo(
    () => groupNotificationsByTime(paginatedItems),
    [paginatedItems]
  );

  const hasMore = tabFiltered.length > paginatedItems.length;
  const allDisplayedSelected =
    paginatedItems.length > 0 && paginatedItems.every((item) => selectedIds.has(item.id));

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (allDisplayedSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(paginatedItems.map((i) => i.id)));
    }
  };

  const handleBulkMarkRead = () => {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;
    markNotificationsRead(ids);
    setSelectedIds(new Set());
  };

  const handleBulkDelete = () => {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;
    deleteNotifications(ids);
    setSelectedIds(new Set());
  };

  const handleOpenNotification = (item: NotificationItem) => {
    markNotificationRead(item.id);
    const nav = resolveNotificationNavigation(item, {
      activeWorkspaceId,
      documents,
      isPlatformAdmin: currentUser.isPlatformAdmin,
    });
    if (nav.targetWorkspaceId && nav.targetWorkspaceId !== activeWorkspaceId) {
      switchWorkspace(nav.targetWorkspaceId, true);
    }
    navigate(nav.path);
    if (nav.openPreviewDocId) {
      window.setTimeout(() => {
        openDocumentPreview(nav.openPreviewDocId!);
      }, 60);
    }
  };

  const handleRespondAction = (notifId: string, accept: boolean) => {
    const res = respondToNotificationAction(notifId, accept);
    if (res.message) {
      pushToast({
        variant: res.ok ? 'success' : 'error',
        title: accept ? 'Đã xác nhận' : 'Đã từ chối',
        description: res.message,
      });
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-8 py-6 space-y-5">
      {/* Đầu trang */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[#1E1A16] dark:text-[#F5EFE4]">
            Thông báo
          </h1>
          <p className="text-[13.5px] text-[#6F665B] dark:text-[#AEA496] mt-0.5">
            Theo dõi cập nhật tài liệu, gợi ý AI và lời mời tổ chức trong các không gian bạn tham gia.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={() => markAllNotificationsRead(categoryFiltered.map((n) => n.id))}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-[#DFC7BF] dark:border-[#6B3E38] bg-[#FFFDF8] dark:bg-[#352E28] hover:bg-[#F8E9E4] dark:hover:bg-[#49302B] text-[13px] font-medium text-[#A62A1E] dark:text-[#F09A8E] transition-colors cursor-pointer"
            >
              <CheckCheck className="w-4 h-4" />
              Đánh dấu đã đọc tất cả
            </button>
          )}
          <button
            type="button"
            onClick={() => setPrefsOpen((v) => !v)}
            className={`inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border text-[13px] font-medium transition-colors cursor-pointer ${
              prefsOpen
                ? 'border-[#A62A1E] dark:border-[#D4493A] bg-[#F8E9E4] dark:bg-[#49302B] text-[#A62A1E] dark:text-[#F09A8E]'
                : 'border-[#E4D9C3] dark:border-[#4A4038] bg-[#FFFDF8] dark:bg-[#352E28] text-[#4A433A] dark:text-[#DDD3C4] hover:bg-[#F5EFE3] dark:hover:bg-[#423932]'
            }`}
          >
            <Settings2 className="w-4 h-4" />
            Tùy chọn thông báo
          </button>
        </div>
      </div>

      {/* Bảng tùy chọn thông báo có thể mở gọn trên trang */}
      {prefsOpen && (
        <section
          aria-label="Tùy chọn thông báo"
          className="rounded-2xl bg-[#FFFDF8] dark:bg-[#352E28] border border-[#E4D9C3] dark:border-[#4A4038] p-4 sm:p-5 space-y-3 shadow-xs"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-semibold text-[#1E1A16] dark:text-[#F5EFE4]">
              Tùy chọn loại thông báo
            </h2>
            <span className="text-[12px] text-[#7A7064] dark:text-[#A99F91]">
              Tự động lưu cho tài khoản của bạn
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {NOTIFICATION_PREF_OPTIONS.map((opt) => {
              const checked = Boolean(userPrefs[opt.key]);
              return (
                <div
                  key={opt.key}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border border-[#EFE7D8] dark:border-[#433B34] bg-[#FAF5EB]/60 dark:bg-[#2D2722]"
                >
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium text-[#1E1A16] dark:text-[#F5EFE4]">
                      {opt.label}
                    </p>
                    <p className="text-[12px] text-[#72685C] dark:text-[#A99F91] truncate">
                      {opt.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={checked}
                    aria-label={opt.label}
                    onClick={() => setNotificationPreference(currentUser.id, opt.key, !checked)}
                    className={`relative w-10 h-5.5 rounded-full shrink-0 transition-colors cursor-pointer ${
                      checked
                        ? 'bg-[#A62A1E] dark:bg-[#D4493A]'
                        : 'bg-[#D6CCB9] dark:bg-[#574D44]'
                    }`}
                  >
                    <span
                      className={`block w-4 h-4 rounded-full bg-[#FFFDF8] shadow-xs transition-transform ${
                        checked ? 'translate-x-5' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              );
            })}
            <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border border-[#EFE7D8] dark:border-[#433B34] bg-[#FAF5EB]/40 dark:bg-[#2D2722]/60 opacity-65">
              <div className="min-w-0">
                <p className="text-[13px] font-medium text-[#463F37] dark:text-[#D5CBB9] flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5" />
                  Gửi qua email
                </p>
                <p className="text-[12px] text-[#7A7064] dark:text-[#A59B8D]">
                  Chưa khả dụng trong bản demo
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={false}
                disabled
                className="relative w-10 h-5.5 rounded-full shrink-0 bg-[#DFD6C5] dark:bg-[#4A4139] cursor-not-allowed"
              >
                <span className="block w-4 h-4 rounded-full bg-[#FFFDF8]/85 translate-x-1" />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Thanh bộ lọc: Tab trạng thái + Loại thông báo + Không gian làm việc */}
      <div className="rounded-2xl bg-[#FFFDF8] dark:bg-[#352E28] border border-[#E4D9C3] dark:border-[#4A4038] shadow-xs overflow-hidden">
        <div className="p-4 border-b border-[#EFE7D8] dark:border-[#433B34] flex flex-wrap items-center justify-between gap-3">
          {/* 3 tab phân đoạn */}
          <div
            role="tablist"
            aria-label="Trạng thái thông báo"
            className="inline-flex p-1 rounded-xl bg-[#F3ECE0] dark:bg-[#2B2520] border border-[#E7DCC7] dark:border-[#443B34]"
          >
            {(
              [
                { id: 'all', label: `Tất cả (${categoryFiltered.length})` },
                { id: 'unread', label: `Chưa đọc (${unreadCount})` },
                { id: 'action_needed', label: `Cần xử lý (${actionCount})` },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setSelectedIds(new Set());
                  }}
                  className={`px-3 py-1.5 rounded-lg text-[12.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#FFFDF8] dark:bg-[#433A32] text-[#1E1A16] dark:text-[#FFFDF8] shadow-xs'
                      : 'text-[#6B6257] dark:text-[#B3A89A] hover:text-[#1E1A16] dark:hover:text-[#F5EFE4]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Bộ lọc loại & không gian */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Lọc theo loại thông báo"
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value as NotificationCategoryFilter);
                setSelectedIds(new Set());
              }}
              className="h-9 px-3 rounded-lg border border-[#E4D9C3] dark:border-[#4A4038] bg-[#FAF5EB] dark:bg-[#2B2520] text-[12.5px] text-[#2F2A24] dark:text-[#EFE7DA] focus:outline-none focus:border-[#A62A1E]"
            >
              <option value="all">Tất cả loại</option>
              <option value="tai_lieu">Tài liệu</option>
              <option value="hoi_dap">Gợi ý AI & Hỏi đáp</option>
              <option value="thanh_vien">Thành viên & Lời mời</option>
              <option value="he_thong">Hệ thống</option>
            </select>

            <select
              aria-label="Lọc theo không gian làm việc"
              value={workspaceFilter}
              onChange={(e) => {
                setWorkspaceFilter(e.target.value);
                setSelectedIds(new Set());
              }}
              className="h-9 px-3 rounded-lg border border-[#E4D9C3] dark:border-[#4A4038] bg-[#FAF5EB] dark:bg-[#2B2520] text-[12.5px] text-[#2F2A24] dark:text-[#EFE7DA] focus:outline-none focus:border-[#A62A1E]"
            >
              <option value="all">Tất cả không gian</option>
              {myWorkspaces.map(({ workspace }) => (
                <option key={workspace.id} value={workspace.id}>
                  {workspace.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Thanh chọn nhiều (bulk actions) */}
        {paginatedItems.length > 0 && (
          <div className="px-4 py-2.5 bg-[#FAF5EB]/70 dark:bg-[#2E2823] border-b border-[#EFE7D8] dark:border-[#433B34] flex flex-wrap items-center justify-between gap-2 text-[12.5px]">
            <label className="inline-flex items-center gap-2 cursor-pointer text-[#524940] dark:text-[#CFC5B6]">
              <input
                type="checkbox"
                checked={allDisplayedSelected}
                onChange={toggleSelectAll}
                className="w-4 h-4 rounded border-[#C9BEA8] dark:border-[#5D534A] accent-[#A62A1E] cursor-pointer"
              />
              <span>
                {selectedIds.size > 0
                  ? `Đã chọn ${selectedIds.size} thông báo`
                  : 'Chọn tất cả trên trang này'}
              </span>
            </label>

            {selectedIds.size > 0 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleBulkMarkRead}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#EFE7D8] dark:bg-[#463E36] hover:bg-[#E5D9C3] dark:hover:bg-[#52483F] text-[#2F2A24] dark:text-[#F5EFE4] font-medium transition-colors cursor-pointer"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  Đánh dấu đã đọc
                </button>
                <button
                  type="button"
                  onClick={handleBulkDelete}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#F8E9E4] dark:bg-[#4C2924] hover:bg-[#F2DAD2] dark:hover:bg-[#5D332D] text-[#A62A1E] dark:text-[#F09A8E] font-medium transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Xóa đã chọn
                </button>
              </div>
            )}
          </div>
        )}

        {/* Danh sách thông báo theo nhóm thời gian */}
        {groupedItems.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="text-[15px] font-medium text-[#2F2A24] dark:text-[#F0E8DA]">
              {activeTab === 'unread'
                ? 'Không có thông báo chưa đọc.'
                : activeTab === 'action_needed'
                  ? 'Không có mục nào cần xử lý.'
                  : 'Bạn đã xem hết thông báo.'}
            </p>
            <p className="text-[13px] text-[#7A7064] dark:text-[#A99F91] mt-1">
              Thử đổi bộ lọc loại hoặc không gian làm việc để xem thêm thông báo cũ hơn.
            </p>
          </div>
        ) : (
          <div>
            {groupedItems.map((group) => (
              <div key={group.key}>
                <div className="px-4 py-1.5 bg-[#FAF4E8] dark:bg-[#2F2823] border-b border-[#EFE7D8] dark:border-[#433B34] text-[12px] font-medium text-[#72685C] dark:text-[#AEA496]">
                  {group.label}
                </div>
                <AnimatePresence initial={false}>
                  {group.items.map((item) => (
                    <NotificationItemRow
                      key={item.id}
                      item={item}
                      workspaceName={item.kgId ? workspaceNameMap.get(item.kgId) : undefined}
                      selectable
                      selected={selectedIds.has(item.id)}
                      onToggleSelect={toggleSelect}
                      onOpen={handleOpenNotification}
                      onMarkRead={markNotificationRead}
                      onDelete={deleteNotification}
                      onRespondAction={handleRespondAction}
                      onRetryDoc={(docId) => retryDocumentPipeline(docId)}
                    />
                  ))}
                </AnimatePresence>
              </div>
            ))}
          </div>
        )}

        {hasMore && (
          <div className="p-3.5 border-t border-[#EFE7D8] dark:border-[#433B34] text-center">
            <button
              type="button"
              onClick={() => setVisibleLimit((n) => n + PAGE_SIZE)}
              className="px-4 py-2 rounded-lg text-[13px] font-medium text-[#A62A1E] dark:text-[#E87A6D] hover:bg-[#F5E8E2] dark:hover:bg-[#46312D] transition-colors cursor-pointer"
            >
              Tải thêm thông báo ({tabFiltered.length - paginatedItems.length} còn lại)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
