import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Lock, Share2, Trash2, UserPlus, X } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import type { Repository } from '../../types/entities';

interface ShareRepositoryModalProps {
  repository: Repository | null;
  onClose: () => void;
}

export function ShareRepositoryModal({ repository, onClose }: ShareRepositoryModalProps) {
  const permissions = useAppStore((s) => s.permissions);
  const sharePrivateRepository = useAppStore((s) => s.sharePrivateRepository);
  const revokeRepositoryShare = useAppStore((s) => s.revokeRepositoryShare);
  const pushToast = useAppStore((s) => s.pushToast);

  const [email, setEmail] = useState('');
  const [accessLevel, setAccessLevel] = useState<'view' | 'edit'>('view');
  const [error, setError] = useState<string | null>(null);

  const sharedEntries = repository
    ? permissions.filter(
        (p) =>
          p.targetType === 'repository' && p.targetId === repository.id && p.subjectType === 'user'
      )
    : [];

  const handleShare = (e: React.FormEvent) => {
    e.preventDefault();
    if (!repository) return;
    setError(null);
    const res = sharePrivateRepository({
      repoId: repository.id,
      email,
      canEdit: accessLevel === 'edit',
    });
    if (!res.ok) {
      setError(res.error ?? 'Không thể chia sẻ kho.');
      return;
    }
    pushToast({
      variant: 'success',
      title: 'Đã chia sẻ kho tài liệu riêng',
      description: `${email.trim()} chỉ thấy kho "${repository.name}" trong mục Được chia sẻ với tôi.`,
    });
    setEmail('');
  };

  return (
    <AnimatePresence>
      {repository && (
        <div className="fixed inset-0 z-[65] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-ink-950/50 backdrop-blur-xs"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`Chia sẻ kho ${repository.name}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.16 }}
            className="relative z-10 w-full max-w-lg rounded-lg bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-700 shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-paper-300 dark:border-night-800 flex items-center justify-between">
              <div className="flex items-center gap-2 min-w-0">
                <Share2 className="w-4 h-4 text-seal-600 dark:text-seal-400 shrink-0" />
                <h2 className="font-display text-lg font-semibold text-ink-900 dark:text-paper-100 truncate">
                  Chia sẻ kho "{repository.name}"
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng"
                className="p-1 text-ink-400 hover:text-ink-900 dark:hover:text-paper-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="p-3 rounded-md bg-umber-100/60 dark:bg-umber-900/25 border border-umber-400/40 flex items-start gap-2.5 text-xs text-ink-700 dark:text-paper-200">
                <Lock className="w-4 h-4 text-umber-700 dark:text-umber-300 shrink-0 mt-0.5" />
                <span>
                  Người nhận <strong>chỉ thấy duy nhất kho này</strong> trong mục{' '}
                  <em>"Được chia sẻ với tôi"</em> — tuyệt đối không thấy phần còn lại của Không gian cá nhân bạn.
                </span>
              </div>

              {error && (
                <p role="alert" className="text-xs text-seal-600 dark:text-seal-400">
                  {error}
                </p>
              )}

              <form onSubmit={handleShare} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                  <div className="sm:col-span-7">
                    <label htmlFor="share-repo-email" className="block text-xs text-ink-600 dark:text-night-300 mb-1">
                      Email người nhận
                    </label>
                    <input
                      id="share-repo-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nguoinhan@email.com"
                      className="w-full px-3 py-2 text-xs rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-950"
                    />
                  </div>
                  <div className="sm:col-span-5">
                    <label htmlFor="share-repo-level" className="block text-xs text-ink-600 dark:text-night-300 mb-1">
                      Quyền truy cập
                    </label>
                    <select
                      id="share-repo-level"
                      value={accessLevel}
                      onChange={(e) => setAccessLevel(e.target.value as 'view' | 'edit')}
                      className="w-full px-2.5 py-2 text-xs rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-950"
                    >
                      <option value="view">Chỉ xem</option>
                      <option value="edit">Chỉnh sửa</option>
                    </select>
                  </div>
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-seal-600 hover:bg-seal-700 text-paper-50 text-xs font-medium cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Chia sẻ kho</span>
                </button>
              </form>

              <div className="pt-3 border-t border-paper-200 dark:border-night-800 space-y-2">
                <p className="text-[11px] font-mono uppercase tracking-wider text-ink-500 dark:text-night-400">
                  Đang được chia sẻ ({sharedEntries.length})
                </p>
                {sharedEntries.length === 0 ? (
                  <p className="text-xs text-ink-500 dark:text-night-400">
                    Kho này hiện đang ở chế độ riêng tư, chưa chia sẻ cho ai.
                  </p>
                ) : (
                  <div className="space-y-1.5 max-h-48 overflow-y-auto">
                    {sharedEntries.map((perm) => (
                      <div
                        key={perm.id}
                        className="flex items-center justify-between gap-2 p-2.5 rounded-md bg-paper-100 dark:bg-night-950 border border-paper-200 dark:border-night-800 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="font-medium text-ink-900 dark:text-paper-100 truncate">
                            {perm.subjectName}
                          </p>
                          <p className="text-[11px] text-ink-500 dark:text-night-400">
                            Quyền: <strong>{perm.canEdit ? 'Chỉnh sửa' : 'Chỉ xem'}</strong>
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            revokeRepositoryShare(perm.id);
                            pushToast({
                              variant: 'info',
                              title: 'Đã thu hồi quyền chia sẻ',
                            });
                          }}
                          aria-label={`Thu hồi quyền của ${perm.subjectName}`}
                          className="p-1.5 rounded text-seal-600 hover:bg-seal-50 dark:hover:bg-seal-950/40 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
