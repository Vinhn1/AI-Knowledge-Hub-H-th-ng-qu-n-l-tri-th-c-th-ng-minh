import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertTriangle, ArrowRightLeft, Copy, X } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useWorkspaceScope } from '../../hooks/useWorkspaceScope';
import { getWorkspaceCapabilities } from '../../utils/workspaceScope';
import type { Repository } from '../../types/entities';

interface TransferRepositoryModalProps {
  repository: Repository | null;
  onClose: () => void;
}

export function TransferRepositoryModal({ repository, onClose }: TransferRepositoryModalProps) {
  const currentUser = useAppStore((s) => s.currentUser);
  const documents = useAppStore((s) => s.documents);
  const transferRepository = useAppStore((s) => s.transferRepository);
  const pushToast = useAppStore((s) => s.pushToast);

  const { userWorkspaces } = useWorkspaceScope();

  const eligibleTargets = useMemo(() => {
    if (!repository) return [];
    return userWorkspaces.filter(({ workspace, role }) => {
      if (workspace.id === repository.workspaceId) return false;
      const caps = getWorkspaceCapabilities(workspace, role, currentUser.isPlatformAdmin);
      return caps.canCreateRepoOrFolder;
    });
  }, [repository, userWorkspaces, currentUser.isPlatformAdmin]);

  const [targetWorkspaceId, setTargetWorkspaceId] = useState('');
  const [mode, setMode] = useState<'move' | 'copy'>('move');
  const [error, setError] = useState<string | null>(null);

  const effectiveTargetId = targetWorkspaceId || eligibleTargets[0]?.workspace.id || '';
  const targetWs = eligibleTargets.find((w) => w.workspace.id === effectiveTargetId)?.workspace;
  const docCount = repository
    ? documents.filter((d) => d.repositoryId === repository.id).length
    : 0;

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!repository || !effectiveTargetId) return;
    setError(null);
    const res = transferRepository({
      repoId: repository.id,
      targetWorkspaceId: effectiveTargetId,
      mode,
    });
    if (!res.ok) {
      setError(res.error ?? 'Không thể thực hiện thao tác.');
      return;
    }
    pushToast({
      variant: 'success',
      title:
        mode === 'move'
          ? `Đã chuyển kho "${repository.name}"`
          : `Đã sao chép kho "${repository.name}"`,
      description: `Toàn bộ ${docCount} tài liệu và chỉ mục tìm kiếm AI đã được cập nhật sang "${targetWs?.name ?? ''}".`,
    });
    onClose();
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
            aria-label={`Chuyển hoặc sao chép kho ${repository.name}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.16 }}
            className="relative z-10 w-full max-w-lg rounded-lg bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-700 shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-paper-300 dark:border-night-800 flex items-center justify-between">
              <div className="flex items-center gap-2 min-w-0">
                <ArrowRightLeft className="w-4 h-4 text-seal-600 dark:text-seal-400 shrink-0" />
                <h2 className="font-display text-lg font-semibold text-ink-900 dark:text-paper-100 truncate">
                  Chuyển / Sao chép kho "{repository.name}"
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

            {eligibleTargets.length === 0 ? (
              <div className="p-5 space-y-4">
                <p className="text-sm text-ink-600 dark:text-night-300 leading-relaxed">
                  Bạn chưa có Không gian làm việc đích nào khác mà bạn có quyền ghi (Chủ sở hữu, Quản trị hoặc Biên tập viên). Hãy tạo tổ chức mới hoặc được cấp quyền ghi trước khi chuyển kho.
                </p>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 rounded-md bg-ink-900 dark:bg-paper-100 text-paper-50 dark:text-ink-900 text-xs font-medium cursor-pointer"
                  >
                    Đã hiểu
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleConfirm} className="p-5 space-y-4">
                {error && (
                  <p role="alert" className="text-xs text-seal-600 dark:text-seal-400">
                    {error}
                  </p>
                )}

                <div>
                  <p className="text-xs font-medium text-ink-700 dark:text-paper-200 mb-1.5">
                    Chọn hình thức
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setMode('move')}
                      className={`p-3 rounded-md border text-left transition-colors cursor-pointer ${
                        mode === 'move'
                          ? 'border-seal-600 bg-seal-50/70 dark:bg-seal-950/40'
                          : 'border-paper-300 dark:border-night-700'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-ink-900 dark:text-paper-100">
                        <ArrowRightLeft className="w-3.5 h-3.5 text-seal-600" />
                        Chuyển hẳn sang
                      </div>
                      <p className="text-[11px] text-ink-500 dark:text-night-400 mt-1">
                        Di chuyển kho, tài liệu và chỉ mục sang không gian đích.
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setMode('copy')}
                      className={`p-3 rounded-md border text-left transition-colors cursor-pointer ${
                        mode === 'copy'
                          ? 'border-seal-600 bg-seal-50/70 dark:bg-seal-950/40'
                          : 'border-paper-300 dark:border-night-700'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-ink-900 dark:text-paper-100">
                        <Copy className="w-3.5 h-3.5 text-seal-600" />
                        Tạo bản sao
                      </div>
                      <p className="text-[11px] text-ink-500 dark:text-night-400 mt-1">
                        Giữ nguyên kho gốc, nhân bản sang không gian đích.
                      </p>
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="transfer-target-ws" className="block text-xs font-medium text-ink-700 dark:text-paper-200 mb-1">
                    Không gian đích
                  </label>
                  <select
                    id="transfer-target-ws"
                    value={effectiveTargetId}
                    onChange={(e) => setTargetWorkspaceId(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-950"
                  >
                    {eligibleTargets.map(({ workspace }) => (
                      <option key={workspace.id} value={workspace.id}>
                        {workspace.name} ({workspace.type === 'personal' ? 'Cá nhân' : 'Tổ chức'})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="p-3.5 rounded-md bg-paper-100 dark:bg-night-950 border border-paper-300 dark:border-night-800 space-y-1.5 text-xs text-ink-700 dark:text-paper-200">
                  <div className="flex items-center gap-1.5 font-semibold text-umber-800 dark:text-umber-300">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    Xác nhận xử lý tài liệu & phân quyền
                  </div>
                  <ul className="list-disc pl-4 space-y-1 text-ink-600 dark:text-night-300">
                    <li>
                      <strong>{docCount} tài liệu</strong> và toàn bộ đoạn văn bản chỉ mục tìm kiếm AI sẽ được{' '}
                      {mode === 'move' ? 'chuyển' : 'sao chép'} sang{' '}
                      <strong>{targetWs?.name}</strong>.
                    </li>
                    <li>
                      Quyền truy cập của kho sẽ tự động cập nhật theo chế độ mặc định của không gian đích (
                      {targetWs?.type === 'organization'
                        ? 'thành viên tổ chức có thể tra cứu và hỏi đáp AI'
                        : 'riêng tư cá nhân'}
                      ).
                    </li>
                    {mode === 'move' && (
                      <li>Các chia sẻ lẻ trước đây trên kho này sẽ được gỡ bỏ để tránh rò rỉ quyền.</li>
                    )}
                  </ul>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-paper-200 dark:border-night-800">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-3.5 py-2 rounded-md border border-paper-300 dark:border-night-700 text-xs font-medium text-ink-700 dark:text-paper-200 cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-md bg-seal-600 hover:bg-seal-700 text-paper-50 text-xs font-medium cursor-pointer"
                  >
                    {mode === 'move' ? 'Xác nhận chuyển kho' : 'Xác nhận sao chép kho'}
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
