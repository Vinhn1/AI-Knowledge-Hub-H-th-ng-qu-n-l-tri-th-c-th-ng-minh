import { Link, useNavigate, useParams } from 'react-router-dom';
import { Building2, CheckCircle2, Mail, ShieldAlert, UserPlus } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { BrandLogo } from '../components/brand/BrandLogo';
import { buildWorkspacePath, WORKSPACE_ROLE_META } from '../utils/workspaceScope';

export function InviteAcceptPage() {
  const { token = '' } = useParams<{ token: string }>();
  const navigate = useNavigate();

  const isAuthenticated = useAppStore((s) => s.isAuthenticated);
  const currentUser = useAppStore((s) => s.currentUser);
  const workspaceInvitations = useAppStore((s) => s.workspaceInvitations);
  const acceptWorkspaceInvitation = useAppStore((s) => s.acceptWorkspaceInvitation);
  const declineWorkspaceInvitation = useAppStore((s) => s.declineWorkspaceInvitation);
  const switchWorkspace = useAppStore((s) => s.switchWorkspace);
  const pushToast = useAppStore((s) => s.pushToast);

  const invite = workspaceInvitations.find(
    (inv) =>
      inv.token.toLowerCase() === token.trim().toLowerCase() || inv.id === token.trim()
  );

  const isExpired = invite ? new Date(invite.expiresAt).getTime() < Date.now() : false;
  const isUsable = invite && invite.status === 'pending' && !isExpired;
  const roleMeta = invite ? WORKSPACE_ROLE_META[invite.role] : null;

  const handleAccept = () => {
    if (!invite) return;
    const res = acceptWorkspaceInvitation(invite.token);
    if (!res.ok || !res.workspaceId) {
      pushToast({ variant: 'error', title: res.error ?? 'Không thể tham gia tổ chức' });
      return;
    }
    switchWorkspace(res.workspaceId, true);
    pushToast({
      variant: 'success',
      title: `Chào mừng tới ${res.workspaceName}`,
      description: `Bạn đã tham gia với vai trò ${roleMeta?.label ?? 'Thành viên'}.`,
    });
    navigate(buildWorkspacePath(res.workspaceId, ''), { replace: true });
  };

  const handleDecline = () => {
    if (!invite) return;
    declineWorkspaceInvitation(invite.id);
    pushToast({ variant: 'info', title: 'Đã từ chối lời mời' });
    navigate(
      isAuthenticated && currentUser.defaultWorkspaceId
        ? buildWorkspacePath(currentUser.defaultWorkspaceId, '')
        : '/',
      { replace: true }
    );
  };

  return (
    <div className="min-h-screen archival-paper-bg flex flex-col justify-between p-6">
      <div className="max-w-4xl w-full mx-auto flex items-center justify-between">
        <Link to="/">
          <BrandLogo />
        </Link>
        <Link
          to="/"
          className="text-xs text-ink-600 dark:text-night-300 hover:text-seal-600 dark:hover:text-seal-400"
        >
          Về trang giới thiệu
        </Link>
      </div>

      <div className="max-w-md w-full mx-auto my-12 rounded-lg bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-800 p-7 shadow-sm space-y-5">
        {!invite || !isUsable ? (
          <div className="text-center space-y-4">
            <div className="w-11 h-11 mx-auto rounded-full bg-seal-50 dark:bg-seal-950/40 text-seal-600 dark:text-seal-400 flex items-center justify-center">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <h1 className="font-display text-xl font-semibold text-ink-900 dark:text-paper-100">
              Liên kết mời không hợp lệ hoặc đã hết hạn
            </h1>
            <p className="text-sm text-ink-600 dark:text-night-300">
              Mã mời <span className="font-mono font-semibold">{token}</span> không tồn tại, đã được
              sử dụng hoặc đã quá hạn. Hãy liên hệ quản trị tổ chức để nhận mã mời mới.
            </p>
            <Link
              to="/"
              className="inline-flex items-center justify-center px-4 py-2 rounded-md bg-ink-900 dark:bg-paper-100 text-paper-50 dark:text-ink-900 text-sm font-medium"
            >
              Về trang chủ
            </Link>
          </div>
        ) : (
          <>
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-md bg-seal-50 dark:bg-seal-950/50 border border-seal-300/70 text-seal-700 dark:text-seal-300 flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-seal-600 dark:text-seal-400">
                  Lời mời tham gia tổ chức
                </p>
                <h1 className="font-display text-xl font-semibold text-ink-900 dark:text-paper-100 mt-0.5">
                  {invite.workspaceName}
                </h1>
              </div>
            </div>

            <div className="p-4 rounded-md bg-paper-100 dark:bg-night-950 border border-paper-200 dark:border-night-800 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-ink-500 dark:text-night-400">Người mời</span>
                <span className="font-medium text-ink-900 dark:text-paper-100">{invite.invitedByName}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-ink-500 dark:text-night-400">Email được mời</span>
                <span className="font-mono text-ink-800 dark:text-paper-200">{invite.email}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-ink-500 dark:text-night-400">Vai trò</span>
                <span
                  className={`inline-flex items-center px-1.5 py-0.5 rounded-[2px] border text-[10px] font-mono font-semibold uppercase ${roleMeta?.sealClass ?? ''}`}
                >
                  {roleMeta?.label}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-ink-500 dark:text-night-400">Mã mời</span>
                <span className="font-mono font-semibold text-ink-900 dark:text-paper-100">
                  {invite.token}
                </span>
              </div>
            </div>

            {isAuthenticated && currentUser.role !== 'guest' ? (
              <div className="space-y-2.5">
                <p className="text-xs text-ink-600 dark:text-night-300">
                  Bạn đang đăng nhập với tài khoản <strong>{currentUser.fullName}</strong> ({currentUser.email}).
                </p>
                <button
                  type="button"
                  onClick={handleAccept}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-md bg-seal-600 hover:bg-seal-700 text-paper-50 text-sm font-medium cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Chấp nhận và vào tổ chức</span>
                </button>
                <button
                  type="button"
                  onClick={handleDecline}
                  className="w-full py-2 px-4 rounded-md border border-paper-300 dark:border-night-700 text-xs font-medium text-ink-600 dark:text-night-300 hover:bg-paper-200/70 dark:hover:bg-night-850 cursor-pointer"
                >
                  Từ chối lời mời
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                <p className="text-xs text-ink-600 dark:text-night-300 leading-relaxed">
                  Đăng ký tài khoản mới để tự động có Không gian cá nhân và tham gia ngay vào{' '}
                  <strong>{invite.workspaceName}</strong>, hoặc đăng nhập nếu bạn đã có tài khoản.
                </p>
                <Link
                  to={`/dang-ky?invite=${encodeURIComponent(invite.token)}&email=${encodeURIComponent(invite.email)}`}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-md bg-seal-600 hover:bg-seal-700 text-paper-50 text-sm font-medium"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Đăng ký và tham gia ngay</span>
                </Link>
                <Link
                  to={`/dang-nhap?redirect=${encodeURIComponent(`/moi/${invite.token}`)}`}
                  className="w-full inline-flex items-center justify-center gap-2 py-2 px-4 rounded-md border border-paper-300 dark:border-night-700 text-xs font-medium text-ink-700 dark:text-paper-200 hover:bg-paper-200/70 dark:hover:bg-night-850"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Đã có tài khoản? Đăng nhập</span>
                </Link>
              </div>
            )}
          </>
        )}
      </div>

      <p className="text-center text-xs text-ink-400 dark:text-night-500">
        © 2026 AI Knowledge Hub · Hệ thống quản lý tri thức thông minh
      </p>
    </div>
  );
}
