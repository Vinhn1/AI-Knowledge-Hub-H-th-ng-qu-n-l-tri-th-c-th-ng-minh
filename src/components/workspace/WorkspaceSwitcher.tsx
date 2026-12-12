import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Building2,
  Check,
  ChevronDown,
  KeyRound,
  Mail,
  Plus,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useWorkspaceScope } from '../../hooks/useWorkspaceScope';
import {
  buildWorkspacePath,
  getWorkspaceAccent,
  WORKSPACE_ROLE_META,
} from '../../utils/workspaceScope';

interface WorkspaceSwitcherProps {
  /** Trên mobile header hoặc drawer, bấm sẽ mở bottom sheet */
  compact?: boolean;
  onAfterSwitch?: () => void;
}

export function WorkspaceSwitcher({ compact = false, onAfterSwitch }: WorkspaceSwitcherProps) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(
    typeof window !== 'undefined' ? window.innerWidth < 1024 : false
  );
  const containerRef = useRef<HTMLDivElement>(null);

  const currentUser = useAppStore((s) => s.currentUser);
  const switchWorkspace = useAppStore((s) => s.switchWorkspace);
  const acceptWorkspaceInvitation = useAppStore((s) => s.acceptWorkspaceInvitation);
  const declineWorkspaceInvitation = useAppStore((s) => s.declineWorkspaceInvitation);
  const setCreateOrgModalOpen = useAppStore((s) => s.setCreateOrgModalOpen);
  const setJoinWorkspaceModalOpen = useAppStore((s) => s.setJoinWorkspaceModalOpen);
  const pushToast = useAppStore((s) => s.pushToast);

  const { activeWorkspace, effectiveRole, userWorkspaces, pendingInvitationsForUser } =
    useWorkspaceScope();

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 1024);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (!open || isMobile) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [open, isMobile]);

  const personalItems = userWorkspaces.filter((item) => item.workspace.type === 'personal');
  const orgItems = userWorkspaces.filter((item) => item.workspace.type === 'organization');
  const activeAccent = getWorkspaceAccent(activeWorkspace?.accentColor);
  const activeRoleMeta = WORKSPACE_ROLE_META[effectiveRole ?? 'guest'];
  const isGuest = currentUser.role === 'guest';

  const handleSelectWorkspace = (workspaceId: string) => {
    setOpen(false);
    if (workspaceId === activeWorkspace?.id) {
      onAfterSwitch?.();
      return;
    }
    const ok = switchWorkspace(workspaceId);
    if (ok) {
      navigate(buildWorkspacePath(workspaceId, ''));
      onAfterSwitch?.();
    }
  };

  const handleAcceptInvite = (inviteId: string) => {
    const res = acceptWorkspaceInvitation(inviteId);
    if (!res.ok || !res.workspaceId) {
      pushToast({ variant: 'error', title: res.error ?? 'Không thể chấp nhận lời mời' });
      return;
    }
    switchWorkspace(res.workspaceId, true);
    setOpen(false);
    pushToast({
      variant: 'success',
      title: `Đã tham gia tổ chức "${res.workspaceName}"`,
      description: 'Bạn đã được chuyển sang không gian làm việc của tổ chức.',
    });
    navigate(buildWorkspacePath(res.workspaceId, ''));
    onAfterSwitch?.();
  };

  const handleDeclineInvite = (inviteId: string, orgName: string) => {
    declineWorkspaceInvitation(inviteId);
    pushToast({ variant: 'info', title: `Đã từ chối lời mời vào "${orgName}"` });
  };

  const renderPanelContent = () => (
    <div className="flex flex-col max-h-[75vh] overflow-y-auto">
      {/* Nhóm 1: Không gian cá nhân */}
      {personalItems.length > 0 && (
        <div className="p-2 border-b border-paper-200 dark:border-night-800">
          <p className="px-2 py-1 text-[10px] font-mono uppercase tracking-[0.12em] text-ink-400 dark:text-night-400">
            Không gian cá nhân
          </p>
          {personalItems.map(({ workspace, role }) => {
            const isSelected = workspace.id === activeWorkspace?.id;
            const meta = WORKSPACE_ROLE_META[role];
            return (
              <button
                key={workspace.id}
                type="button"
                onClick={() => handleSelectWorkspace(workspace.id)}
                className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-left transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-umber-100/80 dark:bg-umber-900/35 text-ink-900 dark:text-paper-100'
                    : 'text-ink-700 dark:text-paper-200 hover:bg-paper-200/60 dark:hover:bg-night-850'
                }`}
              >
                <span className="w-7 h-7 rounded-md bg-umber-100 dark:bg-umber-900/50 border border-umber-400/50 text-umber-800 dark:text-umber-200 flex items-center justify-center shrink-0">
                  <UserIcon className="w-3.5 h-3.5" />
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block text-xs font-semibold truncate">{workspace.name}</span>
                  <span className="block text-[10px] text-ink-500 dark:text-night-400">
                    Riêng tư · {meta.label}
                  </span>
                </span>
                {isSelected && <Check className="w-3.5 h-3.5 text-umber-700 dark:text-umber-300 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}

      {/* Nhóm 2: Tổ chức */}
      <div className="p-2 border-b border-paper-200 dark:border-night-800">
        <div className="px-2 py-1 flex items-center justify-between">
          <p className="text-[10px] font-mono uppercase tracking-[0.12em] text-ink-400 dark:text-night-400">
            Tổ chức ({orgItems.length})
          </p>
        </div>
        {orgItems.length === 0 ? (
          <p className="px-2.5 py-2 text-xs text-ink-500 dark:text-night-400 leading-relaxed">
            Bạn chưa tham gia tổ chức nào. Tạo tổ chức mới hoặc nhập mã mời để cộng tác nhóm.
          </p>
        ) : (
          <div className="space-y-0.5">
            {orgItems.map(({ workspace, role }) => {
              const isSelected = workspace.id === activeWorkspace?.id;
              const accent = getWorkspaceAccent(workspace.accentColor);
              const meta = WORKSPACE_ROLE_META[role];
              return (
                <button
                  key={workspace.id}
                  type="button"
                  onClick={() => handleSelectWorkspace(workspace.id)}
                  className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-paper-200/90 dark:bg-night-850 text-ink-900 dark:text-paper-100'
                      : 'text-ink-700 dark:text-paper-200 hover:bg-paper-200/60 dark:hover:bg-night-850'
                  }`}
                >
                  <span
                    className={`w-7 h-7 rounded-md border flex items-center justify-center shrink-0 ${accent.badgeBg}`}
                  >
                    <Building2 className="w-3.5 h-3.5" />
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block text-xs font-semibold truncate">{workspace.name}</span>
                    <span className="block text-[10px] text-ink-500 dark:text-night-400">
                      {meta.label}
                    </span>
                  </span>
                  {isSelected && <Check className="w-3.5 h-3.5 text-seal-600 dark:text-seal-400 shrink-0" />}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Lời mời đang chờ (n) */}
      {pendingInvitationsForUser.length > 0 && (
        <div className="p-2 border-b border-paper-200 dark:border-night-800 bg-seal-50/40 dark:bg-seal-950/20">
          <p className="px-2 py-1 text-[10px] font-mono uppercase tracking-[0.12em] text-seal-700 dark:text-seal-300 flex items-center gap-1.5">
            <Mail className="w-3 h-3" />
            Lời mời đang chờ ({pendingInvitationsForUser.length})
          </p>
          <div className="space-y-1.5 mt-1">
            {pendingInvitationsForUser.map((inv) => {
              const roleMeta = WORKSPACE_ROLE_META[inv.role];
              return (
                <div
                  key={inv.id}
                  className="p-2 rounded-md bg-paper-50 dark:bg-night-900 border border-seal-300/60 dark:border-seal-700/50"
                >
                  <p className="text-xs font-semibold text-ink-900 dark:text-paper-100 truncate">
                    {inv.workspaceName}
                  </p>
                  <p className="text-[11px] text-ink-500 dark:text-night-400 mt-0.5">
                    Vai trò: <span className="font-medium">{roleMeta.label}</span> · Bởi {inv.invitedByName}
                  </p>
                  <div className="mt-2 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleAcceptInvite(inv.id)}
                      className="flex-1 px-2 py-1 rounded bg-seal-600 hover:bg-seal-700 text-paper-50 text-[11px] font-medium cursor-pointer"
                    >
                      Chấp nhận
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeclineInvite(inv.id, inv.workspaceName)}
                      className="px-2 py-1 rounded border border-paper-300 dark:border-night-700 text-[11px] text-ink-600 dark:text-night-300 hover:bg-paper-200/70 dark:hover:bg-night-850 cursor-pointer"
                    >
                      Từ chối
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Hành động tạo / tham gia tổ chức */}
      {!isGuest && (
        <div className="p-2 space-y-1">
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              setCreateOrgModalOpen(true);
            }}
            className="w-full flex items-center gap-2 px-2.5 py-2 rounded-md text-xs font-medium text-seal-700 dark:text-seal-300 hover:bg-seal-50 dark:hover:bg-seal-950/40 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 shrink-0" />
            <span>Tạo tổ chức</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              setJoinWorkspaceModalOpen(true);
            }}
            className="w-full flex items-center gap-2 px-2.5 py-2 rounded-md text-xs font-medium text-ink-700 dark:text-paper-200 hover:bg-paper-200/60 dark:hover:bg-night-850 transition-colors cursor-pointer"
          >
            <KeyRound className="w-3.5 h-3.5 shrink-0 text-ink-500 dark:text-night-400" />
            <span>Tham gia bằng mã mời</span>
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div ref={containerRef} className="relative w-full">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Chuyển không gian làm việc"
        aria-expanded={open}
        data-testid="workspace-switcher-trigger"
        className={`w-full flex items-center gap-2 rounded-md border transition-colors cursor-pointer text-left ${
          compact
            ? 'px-2 py-1.5 border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-900'
            : 'px-2.5 py-2 border-paper-300/90 dark:border-night-700 bg-paper-100/70 dark:bg-night-850/70 hover:border-ink-500 dark:hover:border-night-500'
        }`}
      >
        <span
          className={`w-7 h-7 rounded-md border flex items-center justify-center shrink-0 ${
            activeWorkspace?.type === 'personal'
              ? 'bg-umber-100 text-umber-800 border-umber-400/60 dark:bg-umber-900/50 dark:text-umber-200 dark:border-umber-500/40'
              : activeAccent.badgeBg
          }`}
        >
          {activeWorkspace?.type === 'personal' ? (
            <UserIcon className="w-3.5 h-3.5" />
          ) : (
            <Building2 className="w-3.5 h-3.5" />
          )}
        </span>

        <span className="flex-1 min-w-0">
          <span className="flex items-center gap-1.5">
            <span className="text-xs font-semibold text-ink-900 dark:text-paper-100 truncate">
              {activeWorkspace?.name ?? 'Chọn không gian'}
            </span>
            {pendingInvitationsForUser.length > 0 && (
              <span
                title={`${pendingInvitationsForUser.length} lời mời đang chờ`}
                className="w-2 h-2 rounded-full bg-seal-600 shrink-0"
              />
            )}
          </span>
          <span className="flex items-center gap-1.5 mt-0.5">
            <span className="text-[10px] text-ink-500 dark:text-night-400 truncate">
              {activeWorkspace?.type === 'personal' ? 'Cá nhân' : 'Tổ chức'} · {activeRoleMeta.shortLabel}
            </span>
          </span>
        </span>

        <ChevronDown
          className={`w-3.5 h-3.5 text-ink-400 shrink-0 transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Desktop Popover */}
      <AnimatePresence>
        {open && !isMobile && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.14 }}
            role="dialog"
            aria-label="Danh sách Không gian làm việc"
            data-testid="workspace-switcher-panel"
            className="absolute left-0 top-full mt-1.5 w-[264px] rounded-lg bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-700 shadow-xl z-50 overflow-hidden"
          >
            {renderPanelContent()}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Bottom Sheet Drawer — portaled to document.body to escape header backdrop-filter containing block */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {open && isMobile && (
              <div className="fixed inset-0 z-[70] lg:hidden flex flex-col justify-end">
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setOpen(false)}
                  className="fixed inset-0 bg-ink-950/55 backdrop-blur-xs"
                />
                <motion.div
                  initial={{ y: '100%' }}
                  animate={{ y: 0 }}
                  exit={{ y: '100%' }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                  role="dialog"
                  aria-modal="true"
                  aria-label="Chuyển Không gian làm việc"
                  data-testid="workspace-switcher-bottom-sheet"
                  className="relative z-10 w-full max-h-[82vh] overflow-y-auto rounded-t-2xl bg-paper-50 dark:bg-night-900 border-t border-paper-300 dark:border-night-700 shadow-2xl pb-5"
                >
                  <div className="flex items-center justify-center pt-2.5 pb-1">
                    <span className="w-10 h-1 rounded-full bg-paper-300 dark:bg-night-700" />
                  </div>
                  <div className="px-4 py-2.5 flex items-center justify-between border-b border-paper-200 dark:border-night-800">
                    <h2 className="font-display text-base font-semibold text-ink-900 dark:text-paper-100">
                      Không gian làm việc
                    </h2>
                    <button
                      type="button"
                      onClick={() => setOpen(false)}
                      aria-label="Đóng"
                      className="p-1.5 text-ink-500 hover:text-ink-900 dark:hover:text-paper-100 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="px-2 pt-1">{renderPanelContent()}</div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
}
