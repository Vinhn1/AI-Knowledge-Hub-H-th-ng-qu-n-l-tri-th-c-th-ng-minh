import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  FileClock,
  FolderKey,
  Info,
  ShieldCheck,
  Sparkles,
  UserPlus,
  X,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import type { NotificationToastItem, NotificationType } from '../../types/entities';
import { resolveNotificationNavigation } from '../../services/notificationService';

const AUTO_DISMISS_MS = 5000;
const MAX_VISIBLE_TOASTS = 3;

function getToastIcon(loai: NotificationType) {
  switch (loai) {
    case 'xu_ly_xong':
      return { Icon: CheckCircle2, cls: 'bg-[#E6ECF0] text-[#283E50] dark:bg-[#293844] dark:text-[#AAC4D6]' };
    case 'xu_ly_loi':
      return { Icon: AlertTriangle, cls: 'bg-[#F8E9E4] text-[#A62A1E] dark:bg-[#4C2924] dark:text-[#F09A8E]' };
    case 'cap_nhat_phien_ban':
      return { Icon: FileClock, cls: 'bg-[#F5EBD4] text-[#8B5E1A] dark:bg-[#463823] dark:text-[#E2C28A]' };
    case 'goi_y_phan_loai':
      return { Icon: Sparkles, cls: 'bg-[#F7EFE1] text-[#A62A1E] dark:bg-[#453328] dark:text-[#E98A7B]' };
    case 'loi_moi':
      return { Icon: UserPlus, cls: 'bg-[#F8E9E4] text-[#A62A1E] dark:bg-[#4C2924] dark:text-[#F09A8E]' };
    case 'chia_se_kho':
      return { Icon: FolderKey, cls: 'bg-[#F8E9E4] text-[#A62A1E] dark:bg-[#4C2924] dark:text-[#F09A8E]' };
    case 'doi_vai_tro':
      return { Icon: ShieldCheck, cls: 'bg-[#F8E9E4] text-[#A62A1E] dark:bg-[#4C2924] dark:text-[#F09A8E]' };
    case 'he_thong':
      return { Icon: Info, cls: 'bg-[#EFE9DC] text-[#534C43] dark:bg-[#413A33] dark:text-[#D5CBB9]' };
  }
}

interface SingleToastCardProps {
  toast: NotificationToastItem;
  onDismiss: (id: string) => void;
  onOpen: (toast: NotificationToastItem) => void;
}

function SingleNotificationToast({ toast, onDismiss, onOpen }: SingleToastCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const [hovered, setHovered] = useState(false);
  const remainingRef = useRef(AUTO_DISMISS_MS);
  const startedAtRef = useRef<number>(Date.now());

  useEffect(() => {
    if (hovered) return;
    startedAtRef.current = Date.now();
    const timer = window.setTimeout(() => {
      onDismiss(toast.id);
    }, remainingRef.current);

    return () => {
      window.clearTimeout(timer);
      const elapsed = Date.now() - startedAtRef.current;
      remainingRef.current = Math.max(400, remainingRef.current - elapsed);
    };
  }, [hovered, toast.id, onDismiss]);

  const { Icon, cls } = getToastIcon(toast.loai);

  return (
    <motion.div
      layout
      role="status"
      data-testid={`notification-toast-${toast.notificationId}`}
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: 24, scale: 0.97 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: 20, scale: 0.97 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="pointer-events-auto w-[340px] max-w-[calc(100vw-2rem)] rounded-[14px] bg-[#FFFDF8] dark:bg-[#352E28] border border-[#E4D9C3] dark:border-[#4A4038] border-l-[3px] border-l-[#A62A1E] dark:border-l-[#D4493A] shadow-[0_4px_16px_rgba(60,40,20,0.12),0_14px_32px_rgba(60,40,20,0.14)] dark:shadow-[0_6px_22px_rgba(12,9,6,0.45)] overflow-hidden"
    >
      <div className="flex items-start gap-3 p-3.5">
        <div className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center mt-0.5 ${cls}`}>
          <Icon className="w-4 h-4" strokeWidth={1.9} />
        </div>
        <button
          type="button"
          onClick={() => onOpen(toast)}
          className="flex-1 min-w-0 text-left cursor-pointer focus:outline-none"
        >
          <p className="text-[13.5px] font-semibold text-[#1E1A16] dark:text-[#F5EFE4] truncate">
            {toast.tieuDe}
          </p>
          <p className="text-[12.5px] text-[#5A5147] dark:text-[#CFC5B6] line-clamp-2 leading-snug mt-0.5 break-words">
            {toast.moTa}
          </p>
        </button>
        <button
          type="button"
          onClick={() => onDismiss(toast.id)}
          aria-label={`Đóng thông báo nhanh ${toast.tieuDe}`}
          className="w-6 h-6 rounded-full shrink-0 flex items-center justify-center text-[#7A7064] dark:text-[#A99F91] hover:bg-[#F1E8D8] dark:hover:bg-[#463E36] hover:text-[#1E1A16] dark:hover:text-[#F5EFE4] transition-colors cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </motion.div>
  );
}

export function NotificationToastStack() {
  const navigate = useNavigate();
  const isAuthenticated = useAppStore((s) => s.isAuthenticated);
  const currentUser = useAppStore((s) => s.currentUser);
  const notificationToasts = useAppStore((s) => s.notificationToasts);
  const notifications = useAppStore((s) => s.notifications);
  const activeWorkspaceId = useAppStore((s) => s.activeWorkspaceId);
  const documents = useAppStore((s) => s.documents);
  const dismissNotificationToast = useAppStore((s) => s.dismissNotificationToast);
  const markNotificationRead = useAppStore((s) => s.markNotificationRead);
  const switchWorkspace = useAppStore((s) => s.switchWorkspace);
  const openDocumentPreview = useAppStore((s) => s.openDocumentPreview);
  const setNotificationPopoverOpen = useAppStore((s) => s.setNotificationPopoverOpen);

  if (!isAuthenticated || currentUser.role === 'guest' || notificationToasts.length === 0) {
    return null;
  }

  const visibleToasts = notificationToasts.slice(0, MAX_VISIBLE_TOASTS);
  const overflowCount = Math.max(0, notificationToasts.length - MAX_VISIBLE_TOASTS);

  const handleOpenToast = (toast: NotificationToastItem) => {
    dismissNotificationToast(toast.id);
    const full = notifications.find((n) => n.id === toast.notificationId);
    if (!full) return;
    markNotificationRead(full.id);
    const nav = resolveNotificationNavigation(full, {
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

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-[65] flex flex-col items-end gap-2.5 pointer-events-none"
    >
      <AnimatePresence initial={false}>
        {visibleToasts.map((toast) => (
          <SingleNotificationToast
            key={toast.id}
            toast={toast}
            onDismiss={dismissNotificationToast}
            onOpen={handleOpenToast}
          />
        ))}
        {overflowCount > 0 && (
          <motion.button
            key="notif-toast-overflow"
            type="button"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            onClick={() => {
              notificationToasts.forEach((t) => dismissNotificationToast(t.id));
              setNotificationPopoverOpen(true);
            }}
            className="pointer-events-auto inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#352E28] dark:bg-[#F5EFE4] text-[#FFFDF8] dark:text-[#1E1A16] text-xs font-medium shadow-lg cursor-pointer hover:opacity-95 transition-opacity"
          >
            <Bell className="w-3.5 h-3.5" />
            +{overflowCount} thông báo mới
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
