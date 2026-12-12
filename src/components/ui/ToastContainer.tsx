import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, CheckCircle2, Info, TriangleAlert, X } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';

export function ToastContainer() {
  const toasts = useAppStore((s) => s.toasts);
  const hasNotifToasts = useAppStore((s) => s.notificationToasts.length > 0);
  const dismissToast = useAppStore((s) => s.dismissToast);

  return (
    <div
      aria-live="polite"
      aria-label="Phản hồi thao tác"
      className={`fixed ${
        hasNotifToasts ? 'bottom-5 left-5 sm:left-auto sm:right-[372px]' : 'bottom-5 right-5'
      } z-50 flex flex-col gap-2 max-w-xs w-[calc(100vw-2.5rem)] pointer-events-none transition-all duration-200`}
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => {
          const iconMap = {
            success: <CheckCircle2 className="w-4 h-4 text-ink-800 dark:text-paper-100 shrink-0 mt-0.5" />,
            error: <AlertCircle className="w-4 h-4 text-seal-600 dark:text-seal-400 shrink-0 mt-0.5" />,
            warning: <TriangleAlert className="w-4 h-4 text-umber-600 dark:text-umber-400 shrink-0 mt-0.5" />,
            info: <Info className="w-4 h-4 text-slateink-600 dark:text-slateink-400 shrink-0 mt-0.5" />,
          };
          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.16 }}
              className="pointer-events-auto flex items-start gap-2.5 px-3.5 py-3 rounded-lg bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-700 shadow-lg"
            >
              {iconMap[toast.variant]}
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-ink-900 dark:text-paper-100">{toast.title}</p>
                {toast.description && (
                  <p className="text-xs text-ink-500 dark:text-night-400 mt-0.5 line-clamp-2">
                    {toast.description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Đóng"
                className="p-0.5 text-ink-400 hover:text-ink-900 dark:hover:text-paper-100 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
