import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';

const SHORTCUT_GROUPS = [
  {
    group: 'Lệnh nhanh',
    items: [
      { keys: ['Ctrl', 'K'], label: 'Tìm nhanh & đi tới trang' },
      { keys: ['Shift', 'N'], label: 'Mở / đóng thông báo' },
      { keys: ['?'], label: 'Xem phím tắt' },
      { keys: ['Esc'], label: 'Đóng hộp thoại' },
    ],
  },
  {
    group: 'Điều hướng (G + phím)',
    items: [
      { keys: ['G', 'H'], label: 'Trang chủ' },
      { keys: ['G', 'C'], label: 'Hỏi đáp' },
      { keys: ['G', 'R'], label: 'Kho' },
      { keys: ['G', 'N'], label: 'Sổ tay' },
      { keys: ['G', 'S'], label: 'Tìm kiếm' },
      { keys: ['G', 'G'], label: 'Đồ thị (Kho)' },
      { keys: ['G', 'A'], label: 'So sánh (Kho)' },
      { keys: ['G', 'P'], label: 'Xử lý OCR (Kho)' },
      { keys: ['G', 'E'], label: 'Kiểm thử AI' },
    ],
  },
];

export function ShortcutsModal() {
  const isOpen = useAppStore((s) => s.shortcutsOpen);
  const setOpen = useAppStore((s) => s.setShortcutsOpen);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 bg-ink-950/50"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Phím tắt"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.14 }}
            className="relative z-10 w-full max-w-md rounded-md bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-700 shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-3.5 border-b border-paper-300 dark:border-night-800 flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-ink-900 dark:text-paper-100">
                Phím tắt
              </h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Đóng"
                className="p-1 text-ink-400 hover:text-ink-900 dark:hover:text-paper-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-5 max-h-[68vh] overflow-y-auto text-xs">
              {SHORTCUT_GROUPS.map((section) => (
                <div key={section.group}>
                  <p className="text-ink-500 dark:text-night-400 mb-2">{section.group}</p>
                  <div className="divide-y divide-paper-200 dark:divide-night-800">
                    {section.items.map((item) => (
                      <div key={item.label} className="flex items-center justify-between gap-4 py-2">
                        <span className="text-ink-800 dark:text-paper-200">{item.label}</span>
                        <span className="flex items-center gap-1 shrink-0">
                          {item.keys.map((k) => (
                            <kbd
                              key={k}
                              className="px-1.5 py-0.5 font-mono text-[10px] rounded-[3px] bg-paper-200/80 dark:bg-night-850 border border-paper-300 dark:border-night-700 text-ink-700 dark:text-paper-200"
                            >
                              {k}
                            </kbd>
                          ))}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
