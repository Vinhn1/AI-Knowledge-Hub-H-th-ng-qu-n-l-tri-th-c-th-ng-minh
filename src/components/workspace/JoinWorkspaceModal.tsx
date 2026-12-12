import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { KeyRound, X } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { buildWorkspacePath } from '../../utils/workspaceScope';

export function JoinWorkspaceModal() {
  const navigate = useNavigate();
  const isOpen = useAppStore((s) => s.joinWorkspaceModalOpen);
  const setOpen = useAppStore((s) => s.setJoinWorkspaceModalOpen);
  const acceptWorkspaceInvitation = useAppStore((s) => s.acceptWorkspaceInvitation);
  const switchWorkspace = useAppStore((s) => s.switchWorkspace);
  const pushToast = useAppStore((s) => s.pushToast);

  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleClose = () => {
    setOpen(false);
    setCode('');
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const trimmed = code.trim();
    if (!trimmed) {
      setError('Vui lòng nhập mã mời.');
      return;
    }
    // Hỗ trợ dán cả đường dẫn /moi/KGLV-XXXX hoặc chỉ mã KGLV-XXXX
    const extracted = trimmed.includes('/moi/')
      ? trimmed.split('/moi/').pop()?.split(/[?#]/)[0] ?? trimmed
      : trimmed;

    const res = acceptWorkspaceInvitation(extracted);
    if (!res.ok || !res.workspaceId) {
      setError(res.error ?? 'Mã mời không hợp lệ hoặc đã hết hạn.');
      return;
    }

    switchWorkspace(res.workspaceId, true);
    handleClose();
    pushToast({
      variant: 'success',
      title: `Đã tham gia "${res.workspaceName}"`,
      description: 'Bạn đã được chuyển sang không gian làm việc của tổ chức.',
    });
    navigate(buildWorkspacePath(res.workspaceId, ''));
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[65] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-ink-950/50 backdrop-blur-xs"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Tham gia tổ chức bằng mã mời"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.16 }}
            className="relative z-10 w-full max-w-md rounded-lg bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-700 shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-paper-300 dark:border-night-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-seal-600 dark:text-seal-400" />
                <h2 className="font-display text-lg font-semibold text-ink-900 dark:text-paper-100">
                  Tham gia bằng mã mời
                </h2>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Đóng"
                className="p-1 text-ink-400 hover:text-ink-900 dark:hover:text-paper-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <p className="text-xs text-ink-600 dark:text-night-300 leading-relaxed">
                Nhập mã mời (ví dụ <span className="font-mono font-semibold">KGLV-9X2K4P</span>) hoặc dán liên kết mời mà quản trị tổ chức gửi cho bạn.
              </p>

              {error && (
                <p role="alert" className="text-xs text-seal-600 dark:text-seal-400">
                  {error}
                </p>
              )}

              <div>
                <label htmlFor="join-invite-code" className="block text-xs font-medium text-ink-700 dark:text-paper-200 mb-1">
                  Mã mời hoặc liên kết
                </label>
                <input
                  id="join-invite-code"
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="KGLV-XXXXXX"
                  className="w-full px-3 py-2 text-sm font-mono rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-950 focus:outline-none focus:border-ink-900 dark:focus:border-paper-200"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-paper-200 dark:border-night-800">
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-3.5 py-2 rounded-md border border-paper-300 dark:border-night-700 text-xs font-medium text-ink-700 dark:text-paper-200 cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-md bg-seal-600 hover:bg-seal-700 text-paper-50 text-xs font-medium cursor-pointer"
                >
                  Tham gia tổ chức
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
