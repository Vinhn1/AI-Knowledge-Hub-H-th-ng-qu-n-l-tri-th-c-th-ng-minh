import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, LogIn, Mail, ShieldAlert } from 'lucide-react';
import { getRoleConfig, getRouteDisplayName } from '../config/roleConfig';
import { useAppStore } from '../store/useAppStore';

interface AccessDeniedPageProps {
  /** Tên khu vực bị chặn (tùy chọn, mặc định suy ra từ pathname) */
  areaLabel?: string;
}

export function AccessDeniedPage({ areaLabel }: AccessDeniedPageProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser, logout, logActivity, pushToast } = useAppStore();
  const [requested, setRequested] = useState(false);

  const cfg = getRoleConfig(currentUser.role);
  const blockedName = areaLabel ?? getRouteDisplayName(location.pathname);

  const handleRequestUpgrade = () => {
    setRequested(true);
    logActivity(
      'permission',
      blockedName,
      `Đề nghị cấp quyền truy cập "${blockedName}" từ vai trò ${cfg.label}`
    );
    pushToast({
      variant: 'success',
      title: 'Đã gửi yêu cầu cấp quyền',
      description: `Yêu cầu mở quyền "${blockedName}" đã được chuyển tới Quản trị hệ thống.`,
    });
  };

  return (
    <div className="max-w-2xl mx-auto py-10 sm:py-16">
      <div className="relative bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-700 rounded-md p-7 sm:p-10 shadow-sm overflow-hidden">
        {/* Góc dấu mộc hạn chế */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-paper-300 dark:border-night-700">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] border-[1.5px] border-seal-600/80 text-seal-700 dark:border-seal-400/75 dark:text-seal-300 text-[11px] font-mono font-semibold uppercase tracking-[0.14em] -rotate-[1deg]">
            <ShieldAlert className="w-3.5 h-3.5" />
            GIỚI HẠN TRUY CẬP
          </span>

          <span
            className={`inline-flex items-center px-2 py-0.5 rounded-[2px] border text-[10.5px] font-mono font-semibold uppercase tracking-wider ${cfg.accent.sealClass}`}
          >
            {cfg.accent.sealText}
          </span>
        </div>

        <div className="mt-6">
          <h1 className="font-display text-2xl sm:text-[28px] font-semibold tracking-tight text-ink-900 dark:text-paper-100 leading-tight">
            Bạn chưa được cấp quyền truy cập
          </h1>
          <p className="mt-2.5 text-sm text-ink-600 dark:text-night-300 leading-relaxed">
            Khu vực <strong className="font-semibold text-ink-900 dark:text-paper-100">{blockedName}</strong> không
            nằm trong phạm vi làm việc của vai trò{' '}
            <strong className="font-semibold text-ink-900 dark:text-paper-100">{cfg.label}</strong>.
          </p>
        </div>

        {/* Hướng dẫn xin cấp quyền */}
        <div className="mt-6 p-4 rounded-md bg-paper-100 dark:bg-night-950/60 border border-paper-300 dark:border-night-800 space-y-2">
          <p className="text-[11px] font-mono uppercase tracking-[0.1em] text-ink-500 dark:text-night-400">
            Hướng dẫn xin cấp quyền
          </p>
          <p className="text-sm text-ink-700 dark:text-night-200 leading-relaxed">{cfg.deniedContactHint}</p>
          <div className="pt-1 text-xs text-ink-500 dark:text-night-400 flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>Tài khoản: {currentUser.fullName}</span>
            <span>·</span>
            <span>Đơn vị: {currentUser.department}</span>
            <span>·</span>
            <span className="font-mono">{location.pathname}</span>
          </div>
        </div>

        {/* Hành động */}
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/app')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-ink-900 hover:bg-ink-800 dark:bg-paper-100 dark:hover:bg-paper-200 text-paper-50 dark:text-night-950 text-sm font-medium transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            Về trang chủ
          </button>

          {currentUser.role === 'guest' ? (
            <button
              type="button"
              onClick={() => {
                logout({ showToast: false, broadcast: false, redirectToLanding: false });
                navigate('/dang-nhap', { replace: true });
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-seal-600/70 text-seal-700 hover:bg-seal-50 dark:border-seal-400/70 dark:text-seal-300 dark:hover:bg-seal-950/40 text-sm font-medium transition-colors whitespace-nowrap"
            >
              <LogIn className="w-4 h-4" />
              Đăng nhập tài khoản tổ chức
            </button>
          ) : requested ? (
            <span className="inline-flex items-center gap-1.5 text-sm text-slateink-700 dark:text-slateink-300 font-medium">
              <CheckCircle2 className="w-4 h-4" />
              Đã gửi yêu cầu tới Quản trị viên
            </span>
          ) : (
            <button
              type="button"
              onClick={handleRequestUpgrade}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-paper-300 dark:border-night-700 text-ink-800 dark:text-paper-100 hover:bg-paper-100 dark:hover:bg-night-850 text-sm font-medium transition-colors whitespace-nowrap"
            >
              <Mail className="w-4 h-4" />
              Gửi yêu cầu cấp quyền
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
