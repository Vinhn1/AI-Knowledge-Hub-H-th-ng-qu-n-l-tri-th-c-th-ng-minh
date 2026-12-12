import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Lock, UserPlus } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { buildWorkspacePath } from '../utils/workspaceScope';

interface WorkspaceAccessDeniedPageProps {
  workspaceId: string;
}

/**
 * Trang từ chối truy cập khi người dùng đi thẳng vào /w/:workspaceId/...
 * mà chưa là thành viên. Tuyệt đối không hiển thị tên tài liệu hay thống kê của KGLV đó.
 */
export function WorkspaceAccessDeniedPage({ workspaceId }: WorkspaceAccessDeniedPageProps) {
  const navigate = useNavigate();
  const currentUser = useAppStore((s) => s.currentUser);
  const workspaces = useAppStore((s) => s.workspaces);
  const workspaceJoinRequests = useAppStore((s) => s.workspaceJoinRequests);
  const requestJoinWorkspace = useAppStore((s) => s.requestJoinWorkspace);
  const switchWorkspace = useAppStore((s) => s.switchWorkspace);
  const pushToast = useAppStore((s) => s.pushToast);

  const [requestedNow, setRequestedNow] = useState(false);

  const targetWorkspace = workspaces.find((w) => w.id === workspaceId);
  const canRequestJoin = Boolean(
    targetWorkspace && targetWorkspace.type === 'organization' && currentUser.role !== 'guest'
  );
  const alreadyRequested =
    requestedNow ||
    workspaceJoinRequests.some(
      (r) =>
        r.workspaceId === workspaceId && r.userId === currentUser.id && r.status === 'pending'
    );

  const fallbackWsId = currentUser.defaultWorkspaceId ?? workspaces[0]?.id ?? '';

  const handleRequestJoin = () => {
    const res = requestJoinWorkspace(workspaceId);
    if (!res.ok) {
      pushToast({ variant: 'warning', title: res.error ?? 'Không thể gửi yêu cầu' });
      return;
    }
    setRequestedNow(true);
    pushToast({
      variant: 'success',
      title: 'Đã gửi yêu cầu tham gia',
      description: 'Quản trị viên của không gian sẽ xem xét và phê duyệt yêu cầu của bạn.',
    });
  };

  const handleReturnHome = () => {
    if (fallbackWsId) {
      switchWorkspace(fallbackWsId, true);
      navigate(buildWorkspacePath(fallbackWsId, ''), { replace: true });
    } else {
      navigate('/', { replace: true });
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-16 sm:py-24">
      <div className="rounded-lg bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-800 p-8 text-center space-y-5">
        <div className="w-12 h-12 mx-auto rounded-full bg-seal-50 dark:bg-seal-950/50 border border-seal-300/70 dark:border-seal-700/50 flex items-center justify-center text-seal-600 dark:text-seal-400">
          <Lock className="w-5 h-5" />
        </div>

        <div className="space-y-2">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-seal-600 dark:text-seal-400">
            Quyền truy cập không gian
          </p>
          <h1 className="font-display text-2xl font-semibold text-ink-900 dark:text-paper-100">
            Bạn chưa là thành viên của không gian này
          </h1>
          <p className="text-sm text-ink-600 dark:text-night-300 leading-relaxed">
            Nội dung, danh sách tài liệu và dữ liệu tra cứu của không gian này được bảo vệ riêng tư.
            Bạn chỉ có thể truy cập sau khi được mời hoặc được quản trị viên phê duyệt.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          {canRequestJoin && !alreadyRequested && (
            <button
              type="button"
              onClick={handleRequestJoin}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-seal-600 hover:bg-seal-700 text-paper-50 text-sm font-medium transition-colors cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>Xin tham gia</span>
            </button>
          )}

          {canRequestJoin && alreadyRequested && (
            <span className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200 text-sm font-medium">
              <CheckCircle2 className="w-4 h-4" />
              Đã gửi yêu cầu tham gia (Chờ duyệt)
            </span>
          )}

          <button
            type="button"
            onClick={handleReturnHome}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md border border-paper-300 dark:border-night-700 text-sm font-medium text-ink-800 dark:text-paper-100 hover:bg-paper-200/70 dark:hover:bg-night-850 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Quay về không gian của tôi</span>
          </button>
        </div>
      </div>
    </div>
  );
}
