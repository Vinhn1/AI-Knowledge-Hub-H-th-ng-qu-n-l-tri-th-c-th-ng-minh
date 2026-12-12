import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, CheckCheck, Lock, Settings2, X } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import {
  DEFAULT_NOTIFICATION_PREFERENCES,
  type NotificationItem,
} from '../../types/entities';
import {
  NOTIFICATION_PREF_OPTIONS,
  type NotificationPopoverTab,
  filterVisibleNotifications,
  groupNotificationsByTime,
  isNotificationActionNeeded,
  resolveNotificationNavigation,
} from '../../services/notificationService';
import { buildWorkspacePath } from '../../utils/workspaceScope';
import { NotificationItemRow } from './NotificationItem';

interface NotificationPopoverProps {
  open: boolean;
  onClose: () => void;
  anchorRef: React.RefObject<HTMLButtonElement | null>;
}

const CARD_WIDTH = 400;
const EDGE_GAP = 12;

function EmptyBellIllustration() {
  return (
    <svg
      width="68"
      height="68"
      viewBox="0 0 68 68"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="mx-auto mb-3"
    >
      <circle cx="34" cy="34" r="30" className="fill-[#F5EEE2] dark:fill-[#433A32]" />
      <path
        d="M34 19C27.925 19 23 23.925 23 30V37.5L20 41.5V43H48V41.5L45 37.5V30C45 23.925 40.075 19 34 19Z"
        className="fill-[#FFFDF8] dark:fill-[#352E28] stroke-[#A62A1E] dark:stroke-[#D4493A]"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M30.5 43C30.9 45.1 32.3 46.5 34 46.5C35.7 46.5 37.1 45.1 37.5 43"
        className="stroke-[#A62A1E] dark:stroke-[#D4493A]"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <circle
        cx="46"
        cy="23"
        r="9"
        className="fill-[#A62A1E] dark:fill-[#D4493A] stroke-[#FFFDF8] dark:stroke-[#352E28]"
        strokeWidth="2"
      />
      <path
        d="M42.6 23.2L44.9 25.5L49.5 20.8"
        stroke="#FFFDF8"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function NotificationSkeletonRows() {
  return (
    <div className="divide-y divide-[#EFE7D8] dark:divide-[#433B34]" aria-busy="true" aria-label="Đang tải thông báo">
      {[0, 1, 2].map((idx) => (
        <div key={idx} className="flex items-start gap-3 px-4 py-3.5 animate-pulse">
          <div className="w-9 h-9 rounded-full bg-[#EFE7D8] dark:bg-[#463E36] shrink-0" />
          <div className="flex-1 space-y-2 pt-0.5">
            <div className="h-3.5 w-3/5 rounded bg-[#EFE7D8] dark:bg-[#463E36]" />
            <div className="h-3 w-full rounded bg-[#F4EDE0] dark:bg-[#3F3730]" />
            <div className="h-2.5 w-2/5 rounded bg-[#F4EDE0] dark:bg-[#3F3730]" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function NotificationPopover({ open, onClose, anchorRef }: NotificationPopoverProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();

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
  const markAllNotificationsRead = useAppStore((s) => s.markAllNotificationsRead);
  const deleteNotification = useAppStore((s) => s.deleteNotification);
  const setNotificationPreference = useAppStore((s) => s.setNotificationPreference);
  const respondToNotificationAction = useAppStore((s) => s.respondToNotificationAction);
  const retryDocumentPipeline = useAppStore((s) => s.retryDocumentPipeline);
  const switchWorkspace = useAppStore((s) => s.switchWorkspace);
  const openDocumentPreview = useAppStore((s) => s.openDocumentPreview);
  const pushToast = useAppStore((s) => s.pushToast);

  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767px)').matches : false
  );
  const [activeTab, setActiveTab] = useState<NotificationPopoverTab>('all');
  const [showAllWorkspaces, setShowAllWorkspaces] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);
  const [isSwitchingScope, setIsSwitchingScope] = useState(false);
  const [position, setPosition] = useState<{ top: number; left: number; arrowRight: number; maxHeight: number }>({
    top: 64,
    left: 16,
    arrowRight: 20,
    maxHeight: 540,
  });

  // Mobile swipe-down state
  const [dragOffsetY, setDragOffsetY] = useState(0);
  const dragStartYRef = useRef<number | null>(null);

  const panelRef = useRef<HTMLDivElement>(null);
  const itemButtonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const prevPathRef = useRef(location.pathname);

  const userPrefs =
    preferencesByUser[currentUser.id] ?? DEFAULT_NOTIFICATION_PREFERENCES;

  // Theo dõi breakpoint desktop vs mobile
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 767px)');
    const onChange = () => setIsMobile(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Đóng thẻ khi chuyển trang
  useEffect(() => {
    if (prevPathRef.current !== location.pathname) {
      prevPathRef.current = location.pathname;
      if (open) onClose();
    }
  }, [location.pathname, open, onClose]);

  // Tính vị trí nổi desktop bám theo nút chuông, tự tránh tràn mép phải & dưới
  const updateDesktopPosition = useCallback(() => {
    if (typeof window === 'undefined' || !anchorRef.current) return;
    const rect = anchorRef.current.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const width = Math.min(CARD_WIDTH, vw - EDGE_GAP * 2);

    let left = rect.right - width;
    if (left < EDGE_GAP) left = EDGE_GAP;
    if (left + width > vw - EDGE_GAP) left = vw - EDGE_GAP - width;

    const top = Math.min(rect.bottom + 10, vh - 220);
    const availableBelow = vh - top - 16;
    const maxHeight = Math.max(300, Math.min(Math.round(vh * 0.7), availableBelow));

    const bellCenterX = rect.left + rect.width / 2;
    const arrowRight = Math.max(18, Math.min(width - 28, left + width - bellCenterX - 6));

    setPosition({ top, left, arrowRight, maxHeight });
  }, [anchorRef]);

  useEffect(() => {
    if (!open || isMobile) return;
    updateDesktopPosition();
    window.addEventListener('resize', updateDesktopPosition);
    window.addEventListener('scroll', updateDesktopPosition, true);
    return () => {
      window.removeEventListener('resize', updateDesktopPosition);
      window.removeEventListener('scroll', updateDesktopPosition, true);
    };
  }, [open, isMobile, updateDesktopPosition]);

  // Đặt lại view tùy chọn & trả focus về nút chuông khi đóng
  const wasOpenRef = useRef(false);
  useEffect(() => {
    if (open) {
      wasOpenRef.current = true;
      setDragOffsetY(0);
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false;
      setShowPreferences(false);
      // Trả focus về nút chuông
      requestAnimationFrame(() => {
        anchorRef.current?.focus();
      });
    }
  }, [open, anchorRef]);

  // Khóa cuộn nền khi mở bottom-sheet trên mobile
  useEffect(() => {
    if (!open || !isMobile) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open, isMobile]);

  // Lọc thông báo theo quyền & KGLV
  const scopedNotifications = useMemo(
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
        showAllWorkspaces,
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
      showAllWorkspaces,
    ]
  );

  const unreadList = useMemo(
    () => scopedNotifications.filter((n) => !n.daDoc),
    [scopedNotifications]
  );

  const actionNeededList = useMemo(
    () => scopedNotifications.filter((n) => isNotificationActionNeeded(n)),
    [scopedNotifications]
  );

  const displayedItems = useMemo(() => {
    if (activeTab === 'unread') return unreadList;
    if (activeTab === 'action_needed') return actionNeededList;
    return scopedNotifications;
  }, [activeTab, scopedNotifications, unreadList, actionNeededList]);

  const groupedItems = useMemo(
    () => groupNotificationsByTime(displayedItems),
    [displayedItems]
  );

  const workspaceNameMap = useMemo(
    () => new Map(workspaces.map((w) => [w.id, w.name])),
    [workspaces]
  );

  // Focus trap + Esc + ArrowUp/ArrowDown giữa các mục thông báo
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (showPreferences) {
          setShowPreferences(false);
        } else {
          onClose();
        }
        return;
      }

      if (e.key === 'Tab' && panelRef.current) {
        const focusables = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null);
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
        return;
      }

      if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !showPreferences) {
        const items = itemButtonRefs.current.filter(Boolean) as HTMLButtonElement[];
        if (items.length === 0) return;
        const currentIdx = items.findIndex((el) => el === document.activeElement);
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          const next = currentIdx < 0 ? 0 : (currentIdx + 1) % items.length;
          items[next]?.focus();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          const prev = currentIdx <= 0 ? items.length - 1 : currentIdx - 1;
          items[prev]?.focus();
        }
      }
    };

    const handlePointerDownOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (panelRef.current?.contains(target)) return;
      if (anchorRef.current?.contains(target)) return;
      onClose();
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handlePointerDownOutside);

    // Đưa focus vào khung hội thoại ngay khi mở
    requestAnimationFrame(() => {
      panelRef.current?.focus();
    });

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handlePointerDownOutside);
    };
  }, [open, onClose, anchorRef, showPreferences]);

  const handleToggleScope = () => {
    setIsSwitchingScope(true);
    setShowAllWorkspaces((v) => !v);
    window.setTimeout(() => setIsSwitchingScope(false), 110);
  };

  const handleOpenNotification = (item: NotificationItem) => {
    markNotificationRead(item.id);
    const nav = resolveNotificationNavigation(item, {
      activeWorkspaceId,
      documents,
      isPlatformAdmin: currentUser.isPlatformAdmin,
    });
    onClose();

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

  const handleRetryDoc = (docId: string) => {
    retryDocumentPipeline(docId);
  };

  const handleMarkAllRead = () => {
    const visibleIds = scopedNotifications.map((n) => n.id);
    markAllNotificationsRead(visibleIds);
  };

  const emptyMessage =
    activeTab === 'unread'
      ? 'Không có thông báo chưa đọc.'
      : activeTab === 'action_needed'
        ? 'Không có mục nào cần xử lý.'
        : 'Bạn đã xem hết thông báo.';

  // Reset ref array before render
  itemButtonRefs.current = [];
  let flatItemIndex = 0;

  const cardBody = (
    <div className="flex flex-col h-full min-h-0">
      {/* Mobile drag handle */}
      {isMobile && (
        <div
          onTouchStart={(e) => {
            dragStartYRef.current = e.touches[0].clientY;
          }}
          onTouchMove={(e) => {
            if (dragStartYRef.current === null) return;
            const delta = e.touches[0].clientY - dragStartYRef.current;
            if (delta > 0) setDragOffsetY(delta);
          }}
          onTouchEnd={() => {
            if (dragOffsetY > 72) {
              onClose();
            } else {
              setDragOffsetY(0);
            }
            dragStartYRef.current = null;
          }}
          className="pt-2.5 pb-1 flex justify-center cursor-grab touch-none shrink-0"
        >
          <span className="w-10 h-1 rounded-full bg-[#D7CCB8] dark:bg-[#5E5349]" />
        </div>
      )}

      {/* Phần đầu thẻ */}
      <div className="px-4 pt-3.5 pb-2.5 flex items-center justify-between gap-2 border-b border-[#EFE7D8] dark:border-[#433B34] shrink-0">
        {showPreferences ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowPreferences(false)}
              aria-label="Quay lại danh sách thông báo"
              className="w-8 h-8 -ml-1.5 rounded-full flex items-center justify-center text-[#524940] dark:text-[#CFC5B6] hover:bg-[#F1E8D8] dark:hover:bg-[#463E36] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <h2 className="font-display text-[19px] font-semibold text-[#1E1A16] dark:text-[#F5EFE4] leading-tight">
              Tùy chọn thông báo
            </h2>
          </div>
        ) : (
          <h2 className="font-display text-[20px] font-semibold text-[#1E1A16] dark:text-[#F5EFE4] leading-tight whitespace-nowrap shrink-0">
            Thông báo
          </h2>
        )}

        <div className="flex items-center gap-1 shrink-0">
          {!showPreferences && unreadList.length > 0 && (
            <button
              type="button"
              onClick={handleMarkAllRead}
              aria-label="Đánh dấu đã đọc tất cả"
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[12.5px] font-medium text-[#A62A1E] dark:text-[#E5695B] hover:bg-[#F8E9E4] dark:hover:bg-[#4B2F2B] transition-colors cursor-pointer whitespace-nowrap"
            >
              <CheckCheck className="w-3.5 h-3.5 shrink-0" />
              {isMobile ? 'Đọc tất cả' : 'Đánh dấu đã đọc tất cả'}
            </button>
          )}
          {!showPreferences && (
            <button
              type="button"
              onClick={() => setShowPreferences(true)}
              aria-label="Tùy chọn thông báo"
              title="Tùy chọn thông báo"
              className="w-8 h-8 rounded-full flex items-center justify-center text-[#645A4F] dark:text-[#C5BCAE] hover:bg-[#F1E8D8] dark:hover:bg-[#463E36] hover:text-[#1E1A16] dark:hover:text-[#F5EFE4] transition-colors cursor-pointer"
            >
              <Settings2 className="w-4 h-4" />
            </button>
          )}
          {isMobile && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng thông báo"
              className="w-9 h-9 rounded-full flex items-center justify-center text-[#645A4F] dark:text-[#C5BCAE] hover:bg-[#F1E8D8] dark:hover:bg-[#463E36] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Nội dung: Tùy chọn thông báo HOẶC Danh sách thông báo */}
      {showPreferences ? (
        <div className="flex-1 overflow-y-auto notif-scroll p-4 space-y-3">
          <p className="text-[12.5px] text-[#6B6257] dark:text-[#B8AEA0] leading-relaxed">
            Chọn các loại thông báo bạn muốn nhận trong ứng dụng. Cài đặt được lưu riêng cho tài khoản của bạn.
          </p>
          <div className="divide-y divide-[#EFE7D8] dark:divide-[#433B34] border border-[#E8DEC9] dark:border-[#4A4038] rounded-xl overflow-hidden bg-[#FAF5EB]/55 dark:bg-[#2E2823]/60">
            {NOTIFICATION_PREF_OPTIONS.map((opt) => {
              const checked = Boolean(userPrefs[opt.key]);
              return (
                <label
                  key={opt.key}
                  className="flex items-center justify-between gap-3 px-3.5 py-3 cursor-pointer hover:bg-[#F4ECDD]/70 dark:hover:bg-[#3E3630]/60 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-[13.5px] font-medium text-[#1E1A16] dark:text-[#F5EFE4]">
                      {opt.label}
                    </p>
                    <p className="text-[12px] text-[#6F665B] dark:text-[#A99F91] mt-0.5">
                      {opt.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={checked}
                    aria-label={opt.label}
                    onClick={() => setNotificationPreference(currentUser.id, opt.key, !checked)}
                    className={`relative w-10 h-5.5 rounded-full shrink-0 transition-colors duration-200 cursor-pointer ${
                      checked
                        ? 'bg-[#A62A1E] dark:bg-[#D4493A]'
                        : 'bg-[#D6CCB9] dark:bg-[#574D44]'
                    }`}
                  >
                    <span
                      className={`block w-4 h-4 rounded-full bg-[#FFFDF8] shadow-xs transition-transform duration-200 ${
                        checked ? 'translate-x-5' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </label>
              );
            })}

            {/* Tùy chọn Email bị khóa nhẹ trong bản demo */}
            <div className="flex items-center justify-between gap-3 px-3.5 py-3 opacity-65">
              <div className="min-w-0">
                <p className="text-[13.5px] font-medium text-[#463F37] dark:text-[#D5CBB9] flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-[#8A7F72]" />
                  Gửi qua email
                </p>
                <p className="text-[12px] text-[#7A7064] dark:text-[#A59B8D] mt-0.5">
                  Chưa khả dụng trong bản demo
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={false}
                disabled
                aria-label="Gửi qua email (chưa khả dụng trong bản demo)"
                className="relative w-10 h-5.5 rounded-full shrink-0 bg-[#DFD6C5] dark:bg-[#4A4139] cursor-not-allowed"
              >
                <span className="block w-4 h-4 rounded-full bg-[#FFFDF8]/85 translate-x-1" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Thanh lọc 3 tab dạng phân đoạn gọn */}
          <div className="px-4 py-2.5 border-b border-[#EFE7D8] dark:border-[#433B34] shrink-0">
            <div
              role="tablist"
              aria-label="Lọc danh sách thông báo"
              className="grid grid-cols-3 p-1 rounded-xl bg-[#F3ECE0] dark:bg-[#2B2520] border border-[#E7DCC7] dark:border-[#443B34]"
            >
              {(
                [
                  { id: 'all', label: 'Tất cả' },
                  {
                    id: 'unread',
                    label: unreadList.length > 0 ? `Chưa đọc (${unreadList.length})` : 'Chưa đọc',
                  },
                  {
                    id: 'action_needed',
                    label:
                      actionNeededList.length > 0
                        ? `Cần xử lý (${actionNeededList.length})`
                        : 'Cần xử lý',
                  },
                ] as const
              ).map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative z-10 py-1.5 px-2 text-[12.5px] font-medium rounded-lg transition-colors duration-200 cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'text-[#1E1A16] dark:text-[#FFFDF8]'
                        : 'text-[#6B6257] dark:text-[#B3A89A] hover:text-[#2E2822] dark:hover:text-[#EAE0D0]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="notif-popover-active-tab"
                        transition={{ duration: prefersReducedMotion ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] }}
                        className="absolute inset-0 -z-10 rounded-lg bg-[#FFFDF8] dark:bg-[#433A32] shadow-xs border border-[#E5D9C3]/80 dark:border-[#594E44]"
                      />
                    )}
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Danh sách cuộn bên trong */}
          <div className="flex-1 min-h-0 overflow-y-auto notif-scroll">
            {isSwitchingScope ? (
              <NotificationSkeletonRows />
            ) : groupedItems.length === 0 ? (
              <div className="px-6 py-10 text-center">
                <EmptyBellIllustration />
                <p className="text-[14px] font-medium text-[#2F2A24] dark:text-[#F0E8DA]">
                  {emptyMessage}
                </p>
                <p className="text-[12.5px] text-[#7A7064] dark:text-[#A99F91] mt-1">
                  {!showAllWorkspaces
                    ? 'Bật “Tất cả không gian” bên dưới nếu muốn xem thông báo ở các không gian khác.'
                    : 'Mọi cập nhật mới về tài liệu và tổ chức sẽ xuất hiện ngay tại đây.'}
                </p>
              </div>
            ) : (
              <div>
                {groupedItems.map((group) => (
                  <div key={group.key}>
                    <div className="sticky top-0 z-10 px-4 py-1.5 bg-[#FAF4E8]/95 dark:bg-[#2F2823]/95 backdrop-blur-xs border-b border-[#EFE7D8] dark:border-[#433B34] text-[12px] font-medium text-[#72685C] dark:text-[#AEA496]">
                      {group.label}
                    </div>
                    <AnimatePresence initial={false}>
                      {group.items.map((item) => {
                        const myIndex = flatItemIndex++;
                        return (
                          <NotificationItemRow
                            key={item.id}
                            item={item}
                            workspaceName={item.kgId ? workspaceNameMap.get(item.kgId) : undefined}
                            mobile={isMobile}
                            onOpen={handleOpenNotification}
                            onMarkRead={markNotificationRead}
                            onDelete={deleteNotification}
                            onRespondAction={handleRespondAction}
                            onRetryDoc={handleRetryDoc}
                            itemRef={(el) => {
                              itemButtonRefs.current[myIndex] = el;
                            }}
                          />
                        );
                      })}
                    </AnimatePresence>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Phần chân thẻ */}
          <div className="px-4 py-3 border-t border-[#EFE7D8] dark:border-[#433B34] bg-[#FAF5EB]/70 dark:bg-[#2E2823]/75 shrink-0 space-y-2">
            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <div className="min-w-0">
                <span className="block text-[12.5px] font-medium text-[#3D362F] dark:text-[#E2D8C8] leading-tight">
                  Tất cả không gian
                </span>
                <span className="block text-[11.5px] text-[#7A7064] dark:text-[#A59B8D] leading-snug mt-0.5 truncate">
                  {showAllWorkspaces
                    ? 'Đang gộp thông báo từ mọi không gian'
                    : 'Đang lọc theo không gian hiện tại'}
                </span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={showAllWorkspaces}
                aria-label="Hiển thị thông báo của tất cả không gian"
                onClick={handleToggleScope}
                className={`relative w-9 h-5 rounded-full shrink-0 transition-colors duration-200 cursor-pointer ${
                  showAllWorkspaces
                    ? 'bg-[#A62A1E] dark:bg-[#D4493A]'
                    : 'bg-[#D6CCB9] dark:bg-[#574D44]'
                }`}
              >
                <span
                  className={`block w-3.5 h-3.5 rounded-full bg-[#FFFDF8] shadow-xs transition-transform duration-200 ${
                    showAllWorkspaces ? 'translate-x-4.5' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </label>

            <button
              type="button"
              onClick={() => {
                onClose();
                navigate(buildWorkspacePath(activeWorkspaceId, 'thong-bao'));
              }}
              className="w-full py-2 rounded-lg text-[13px] font-medium text-[#A62A1E] dark:text-[#E87A6D] hover:bg-[#F5E8E2] dark:hover:bg-[#46312D] transition-colors cursor-pointer text-center"
            >
              Xem tất cả thông báo
            </button>
          </div>
        </>
      )}
    </div>
  );

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open &&
        (isMobile ? (
          <div className="fixed inset-0 z-[70] flex flex-col justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              onClick={onClose}
              className="fixed inset-0 bg-[#1C1A17]/45 backdrop-blur-[1px]"
            />
            <motion.div
              ref={panelRef}
              tabIndex={-1}
              role="dialog"
              aria-modal="true"
              aria-label="Thông báo"
              data-testid="notification-bottom-sheet"
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: '100%' }}
              animate={{ opacity: 1, y: dragOffsetY }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: '100%' }}
              transition={{ duration: prefersReducedMotion ? 0.15 : 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 w-full max-h-[85vh] flex flex-col rounded-t-[20px] bg-[#FFFDF8] dark:bg-[#352E28] border-t border-[#E4D9C3] dark:border-[#4A4038] shadow-[0_-8px_36px_rgba(30,22,14,0.22)] overflow-hidden focus:outline-none"
            >
              {cardBody}
            </motion.div>
          </div>
        ) : (
          <motion.div
            ref={panelRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="false"
            aria-label="Thông báo"
            data-testid="notification-floating-card"
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.96, y: -6 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.97, y: -4 }
            }
            transition={{
              duration: prefersReducedMotion ? 0.15 : open ? 0.2 : 0.15,
              ease: [0.22, 1, 0.36, 1],
            }}
            style={{
              position: 'fixed',
              top: position.top,
              left: position.left,
              width: Math.min(CARD_WIDTH, typeof window !== 'undefined' ? window.innerWidth - EDGE_GAP * 2 : CARD_WIDTH),
              maxHeight: position.maxHeight,
              transformOrigin: 'top right',
            }}
            className="z-[70] flex flex-col rounded-[16px] bg-[#FFFDF8] dark:bg-[#352E28] border border-[#E4D9C3] dark:border-[#4A4038] shadow-[0_2px_6px_rgba(60,40,20,0.06),0_16px_40px_rgba(60,40,20,0.14)] dark:shadow-[0_4px_12px_rgba(12,9,6,0.38),0_18px_44px_rgba(12,9,6,0.5)] focus:outline-none"
          >
            {/* Mũi nhọn chỉ về phía nút chuông */}
            <span
              aria-hidden="true"
              style={{ right: position.arrowRight }}
              className="pointer-events-none absolute -top-[7px] w-3 h-3 rotate-45 bg-[#FFFDF8] dark:bg-[#352E28] border-l border-t border-[#E4D9C3] dark:border-[#4A4038]"
            />
            <div className="flex flex-col flex-1 min-h-0 overflow-hidden rounded-[16px]">
              {cardBody}
            </div>
          </motion.div>
        ))}
    </AnimatePresence>,
    document.body
  );
}
