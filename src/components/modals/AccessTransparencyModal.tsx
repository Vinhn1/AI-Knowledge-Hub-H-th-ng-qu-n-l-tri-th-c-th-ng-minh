import { AnimatePresence, motion } from 'motion/react';
import { Check, EyeOff, Lock, X } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useWorkspaceScope } from '../../hooks/useWorkspaceScope';
import { explainDocumentAccess } from '../../utils/knowledgeEngine';

export function AccessTransparencyModal() {
  const docId = useAppStore((s) => s.accessModalDocId);
  const close = () => useAppStore.getState().openAccessTransparencyModal(null);
  const documents = useAppStore((s) => s.documents);
  const repositories = useAppStore((s) => s.repositories);
  const permissions = useAppStore((s) => s.permissions);
  const currentUser = useAppStore((s) => s.currentUser);
  const { activeWorkspace, roleMeta } = useWorkspaceScope();

  const doc = documents.find((d) => d.id === docId);
  const repo = repositories.find((r) => r.id === doc?.repositoryId);
  const explanation = doc ? explainDocumentAccess(doc, repo, currentUser, permissions) : null;

  return (
    <AnimatePresence>
      {doc && explanation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
            className="fixed inset-0 bg-ink-950/50"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Minh bạch quyền truy cập"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.14 }}
            className="relative z-10 w-full max-w-lg rounded-md bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-700 shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-3.5 border-b border-paper-300 dark:border-night-800 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="font-display text-base font-semibold text-ink-900 dark:text-paper-100">
                  Tại sao tôi {explanation.canView ? 'thấy' : 'không thấy'} hồ sơ này?
                </h2>
                <p className="text-xs text-ink-500 dark:text-night-400 truncate mt-0.5">
                  {doc.metadata.documentNumber ? `${doc.metadata.documentNumber} · ` : ''}
                  {doc.title}
                </p>
              </div>
              <button
                type="button"
                onClick={close}
                aria-label="Đóng"
                className="p-1 text-ink-400 hover:text-ink-900 dark:hover:text-paper-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div className="space-y-1.5">
                <p
                  className={`font-medium flex items-center gap-1.5 ${
                    explanation.canView
                      ? 'text-slateink-700 dark:text-slateink-300'
                      : 'text-seal-600 dark:text-seal-400'
                  }`}
                >
                  {explanation.canView ? <Check className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  <span>{explanation.headline}</span>
                </p>
                <ul className="space-y-1 text-ink-600 dark:text-night-300 pl-5 list-disc">
                  {explanation.reasons.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>

              <dl className="grid grid-cols-2 gap-3 pt-3 border-t border-paper-200 dark:border-night-800">
                <div>
                  <dt className="text-ink-500 dark:text-night-400">Không gian làm việc</dt>
                  <dd className="mt-0.5 font-medium text-ink-900 dark:text-paper-100 truncate">
                    {activeWorkspace?.name ?? 'Không xác định'}
                  </dd>
                </div>
                <div>
                  <dt className="text-ink-500 dark:text-night-400">Vai trò trong không gian</dt>
                  <dd className="mt-0.5 font-medium text-ink-900 dark:text-paper-100 truncate">
                    {currentUser.fullName} · {roleMeta.label}
                  </dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-ink-500 dark:text-night-400">Mức bảo mật tài liệu</dt>
                  <dd className="mt-0.5 font-medium text-ink-900 dark:text-paper-100 flex items-center gap-1">
                    <Lock className="w-3 h-3 text-umber-600" />
                    {explanation.accessBadgeLabel}
                  </dd>
                </div>
              </dl>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
