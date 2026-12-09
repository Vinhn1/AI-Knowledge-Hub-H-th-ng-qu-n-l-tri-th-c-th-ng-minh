import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, X } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { BrandLogo } from '../brand/BrandLogo';

const STEPS = [
  {
    step: '01',
    title: 'Hỏi đáp có dấu mộc xác thực',
    summary:
      'Mọi câu trả lời đều đóng dấu trang gốc. Bấm vào con dấu đỏ để mở bản gốc được bôi vàng đúng đoạn trích dẫn.',
    ctaLabel: 'Mở Hỏi đáp',
    ctaPath: '/chat',
  },
  {
    step: '02',
    title: 'Tủ hồ sơ & hiệu lực pháp quy',
    summary:
      'Văn bản sắp theo tủ hồ sơ và bìa thư mục. Văn bản hết hiệu lực mang dấu đỏ HẾT HIỆU LỰC và liên kết tới bản thay thế.',
    ctaLabel: 'Mở Kho',
    ctaPath: '/repositories',
  },
  {
    step: '03',
    title: 'Sổ tay chuyên đề & kiểm thử AI',
    summary:
      'Ghim câu trả lời vào Sổ tay để tổng hợp báo cáo, FAQ hoặc chạy kiểm thử định lượng trong mục Quản trị.',
    ctaLabel: 'Mở Sổ tay',
    ctaPath: '/notebooks',
  },
];

export function OnboardingModal() {
  const navigate = useNavigate();
  const isOpen = useAppStore((s) => s.onboardingOpen);
  const setOpen = useAppStore((s) => s.setOnboardingOpen);
  const [stepIndex, setStepIndex] = useState(0);

  const active = STEPS[stepIndex];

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
            aria-label="Hướng dẫn Ấn Thư"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.14 }}
            className="relative z-10 w-full max-w-md rounded-md bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-700 shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-paper-300 dark:border-night-800 flex items-center justify-between">
              <BrandLogo />
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Đóng"
                className="p-1 text-ink-400 hover:text-ink-900 dark:hover:text-paper-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div>
                <p className="font-mono text-xs text-seal-600 dark:text-seal-400">
                  {active.step} / 03
                </p>
                <h2 className="font-display text-xl font-semibold text-ink-900 dark:text-paper-100 mt-1">
                  {active.title}
                </h2>
                <p className="text-sm text-ink-600 dark:text-night-300 mt-2 leading-relaxed">
                  {active.summary}
                </p>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-paper-200 dark:border-night-800">
                <div className="flex items-center gap-1.5">
                  {STEPS.map((s, idx) => (
                    <button
                      key={s.step}
                      type="button"
                      onClick={() => setStepIndex(idx)}
                      aria-label={`Bước ${idx + 1}`}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        idx === stepIndex
                          ? 'w-6 bg-seal-600 dark:bg-seal-400'
                          : 'w-1.5 bg-paper-300 dark:bg-night-700'
                      }`}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      navigate(active.ctaPath);
                    }}
                    className="px-3 py-1.5 rounded-md border border-paper-300 dark:border-night-700 text-ink-700 dark:text-paper-200 hover:bg-paper-200/70 dark:hover:bg-night-850 cursor-pointer"
                  >
                    {active.ctaLabel}
                  </button>
                  {stepIndex < STEPS.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => setStepIndex((i) => i + 1)}
                      className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-md bg-seal-600 hover:bg-seal-700 text-paper-50 font-medium cursor-pointer"
                    >
                      <span>Tiếp</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setOpen(false)}
                      className="px-3.5 py-1.5 rounded-md bg-seal-600 hover:bg-seal-700 text-paper-50 font-medium cursor-pointer"
                    >
                      Bắt đầu
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
