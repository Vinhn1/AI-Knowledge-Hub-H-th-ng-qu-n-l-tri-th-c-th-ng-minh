import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, LogIn } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { DEFAULT_NOTIFICATION_PREFERENCES } from '../../types/entities';
import { filterVisibleNotifications } from '../../services/notificationService';
import { NotificationPopover } from './NotificationPopover';

export function NotificationBell() {
  const navigate = useNavigate();
  const buttonRef = useRef<HTMLButtonElement>(null);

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
  const lastNotificationSignal = useAppStore((s) => s.lastNotificationSignal);
  const open = useAppStore((s) => s.notificationPopoverOpen);
  const setOpen = useAppStore((s) => s.setNotificationPopoverOpen);
  const logout = useAppStore((s) => s.logout);

  const [ringing, setRinging] = useState(false);
  const prevSignalRef = useRef(lastNotificationSignal);

  const userPrefs =
    preferencesByUser[currentUser.id] ?? DEFAULT_NOTIFICATION_PREFERENCES;

  // Đếm tổng số thông báo chưa đọc mà user hiện tại có quyền xem (trong không gian hiện tại + lời mời)
  const unreadCount = useMemo(() => {
    if (currentUser.role === 'guest') return 0;
    const visible = filterVisibleNotifications({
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
      showAllWorkspaces: false,
    });
    return visible.filter((n) => !n.daDoc).length;
  }, [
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
  ]);

  // Rung chuông ĐÚNG 1 LẦN khi có thông báo mới (không lặp liên tục)
  useEffect(() => {
    if (lastNotificationSignal > prevSignalRef.current) {
      prevSignalRef.current = lastNotificationSignal;
      setRinging(true);
      const timer = window.setTimeout(() => setRinging(false), 540);
      return () => window.clearTimeout(timer);
    }
    prevSignalRef.current = lastNotificationSignal;
  }, [lastNotificationSignal]);

  // Phím tắt Shift + N mở / đóng thẻ thông báo
  useEffect(() => {
    if (currentUser.role === 'guest') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const isEditing =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable;
      if (isEditing) return;

      if (e.shiftKey && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        setOpen(!useAppStore.getState().notificationPopoverOpen);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentUser.role, setOpen]);

  // Vai trò Khách: ẩn nút chuông, thay bằng nút đăng nhập gọn
  if (currentUser.role === 'guest') {
    return (
      <button
        type="button"
        onClick={() => {
          logout({ showToast: false, broadcast: false, redirectToLanding: false });
          navigate('/dang-nhap', { replace: true });
        }}
        className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-[#A62A1E] hover:bg-[#8E2218] dark:bg-[#D4493A] dark:hover:bg-[#BE3C2E] text-[#FFFDF8] text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
      >
        <LogIn className="w-3.5 h-3.5" />
        Đăng nhập
      </button>
    );
  }

  const badgeText = unreadCount > 9 ? '9+' : String(unreadCount);
  const ariaLabel =
    unreadCount > 0
      ? `Thông báo, ${unreadCount} chưa đọc`
      : 'Thông báo, không có thông báo chưa đọc';

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        data-testid="notification-bell-btn"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-haspopup="dialog"
        title="Thông báo (Shift+N)"
        onClick={() => setOpen(!open)}
        className={`relative w-10 h-10 rounded-full border flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
          open
            ? 'bg-[#F8ECE7] dark:bg-[#46332D] border-[#C9857B] dark:border-[#D4493A]/70 text-[#A62A1E] dark:text-[#F09A8E]'
            : 'bg-[#FFFDF8] dark:bg-[#2B2520] border-[#E4D9C3] dark:border-[#4A4038] text-[#4A433A] dark:text-[#DDD3C4] hover:border-[#CBBDA2] dark:hover:border-[#6A5D52] hover:bg-[#FAF4E8] dark:hover:bg-[#38302A]'
        }`}
      >
        <Bell
          className={`w-[18px] h-[18px] ${ringing ? 'animate-bell-ring' : ''}`}
          strokeWidth={1.85}
        />
        {unreadCount > 0 && (
          <span
            data-testid="notification-unread-badge"
            className={`absolute -top-1 -right-1 min-w-[20px] h-[20px] px-1 rounded-full bg-[#A62A1E] dark:bg-[#D4493A] text-[#FFFDF8] text-[11px] font-semibold leading-none flex items-center justify-center ring-2 ring-[#F6F2EA] dark:ring-[#161513] tabular-nums ${
              ringing ? 'animate-badge-pop' : ''
            }`}
          >
            {badgeText}
          </span>
        )}
      </button>

      <NotificationPopover
        open={open}
        onClose={() => setOpen(false)}
        anchorRef={buttonRef}
      />
    </>
  );
}
