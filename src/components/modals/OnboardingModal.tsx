import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Building2,
  KeyRound,
  MessageSquareText,
  Upload,
  X,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { buildWorkspacePath } from '../../utils/workspaceScope';
import { BrandLogo } from '../brand/BrandLogo';

export function OnboardingModal() {
  const navigate = useNavigate();
  const isOpen = useAppStore((s) => s.onboardingOpen);
  const setOpen = useAppStore((s) => s.setOnboardingOpen);
  const activeWorkspaceId = useAppStore((s) => s.activeWorkspaceId);
  const setCreateOrgModalOpen = useAppStore((s) => s.setCreateOrgModalOpen);
  const setJoinWorkspaceModalOpen = useAppStore((s) => s.setJoinWorkspaceModalOpen);

  const handleClose = () => setOpen(false);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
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
            aria-label="Bắt đầu trong 3 bước"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.16 }}
            className="relative z-10 w-full max-w-lg rounded-lg bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-700 shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-paper-300 dark:border-night-800 flex items-center justify-between">
              <BrandLogo />
              <button
                type="button"
                onClick={handleClose}
                aria-label="Đóng"
                className="p-1 text-ink-400 hover:text-ink-900 dark:hover:text-paper-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-seal-600 dark:text-seal-400">
                  Không gian cá nhân đã sẵn sàng
                </p>
                <h2 className="font-display text-2xl font-semibold text-ink-900 dark:text-paper-100 mt-1">
                  Bắt đầu trong 3 bước
                </h2>
                <p className="text-sm text-ink-600 dark:text-night-300 mt-1.5 leading-relaxed">
                  Kho riêng <strong>"Tài liệu của tôi"</strong> đã được khởi tạo cho bạn. Mọi văn bản bạn tải lên chỉ thuộc quyền truy cập riêng của bạn.
                </p>
              </div>

              <div className="space-y-2.5">
                {/* Bước 1 */}
                <button
                  type="button"
                  onClick={() => {
                    handleClose();
                    navigate(`${buildWorkspacePath(activeWorkspaceId, 'kho')}?upload=1`);
                  }}
                  className="w-full p-3.5 rounded-md border border-paper-300 dark:border-night-700 bg-paper-100/70 dark:bg-night-950/60 hover:border-seal-500 dark:hover:border-seal-400 transition-colors text-left flex items-start gap-3 cursor-pointer"
                >
                  <span className="w-8 h-8 rounded-md bg-seal-50 dark:bg-seal-950/50 text-seal-600 dark:text-seal-400 flex items-center justify-center shrink-0">
                    <Upload className="w-4 h-4" />
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block text-sm font-semibold text-ink-900 dark:text-paper-100">
                      1. Tải tài liệu đầu tiên lên
                    </span>
                    <span className="block text-xs text-ink-500 dark:text-night-400 mt-0.5">
                      Hỗ trợ PDF, Word, Excel và tệp văn bản (.txt) — AI tự động trích xuất và lập chỉ mục.
                    </span>
                  </span>
                  <ArrowRight className="w-4 h-4 text-ink-400 mt-1 shrink-0" />
                </button>

                {/* Bước 2 */}
                <button
                  type="button"
                  onClick={() => {
                    handleClose();
                    navigate(buildWorkspacePath(activeWorkspaceId, 'hoi-dap'));
                  }}
                  className="w-full p-3.5 rounded-md border border-paper-300 dark:border-night-700 bg-paper-100/70 dark:bg-night-950/60 hover:border-ink-700 dark:hover:border-paper-300 transition-colors text-left flex items-start gap-3 cursor-pointer"
                >
                  <span className="w-8 h-8 rounded-md bg-paper-200 dark:bg-night-850 text-ink-800 dark:text-paper-100 flex items-center justify-center shrink-0">
                    <MessageSquareText className="w-4 h-4" />
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block text-sm font-semibold text-ink-900 dark:text-paper-100">
                      2. Đặt câu hỏi đầu tiên
                    </span>
                    <span className="block text-xs text-ink-500 dark:text-night-400 mt-0.5">
                      Hỏi bằng tiếng Việt tự nhiên, AI trả lời kèm tên văn bản và số trang gốc.
                    </span>
                  </span>
                  <ArrowRight className="w-4 h-4 text-ink-400 mt-1 shrink-0" />
                </button>

                {/* Bước 3 */}
                <div className="p-3.5 rounded-md border border-dashed border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-900/50 space-y-2.5">
                  <div className="flex items-start gap-3">
                    <span className="w-8 h-8 rounded-md bg-umber-100 dark:bg-umber-900/40 text-umber-800 dark:text-umber-200 flex items-center justify-center shrink-0">
                      <Building2 className="w-4 h-4" />
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-ink-900 dark:text-paper-100">
                        3. Tạo hoặc tham gia tổ chức (tùy chọn)
                      </p>
                      <p className="text-xs text-ink-500 dark:text-night-400 mt-0.5">
                        Cộng tác kho văn bản dùng chung cho khoa, phòng ban hoặc doanh nghiệp khi cần.
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pl-11">
                    <button
                      type="button"
                      onClick={() => {
                        handleClose();
                        setCreateOrgModalOpen(true);
                      }}
                      className="px-3 py-1.5 rounded-md border border-paper-300 dark:border-night-700 text-xs font-medium text-ink-800 dark:text-paper-100 hover:border-ink-900 dark:hover:border-paper-200 cursor-pointer"
                    >
                      + Tạo tổ chức
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleClose();
                        setJoinWorkspaceModalOpen(true);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-paper-300 dark:border-night-700 text-xs font-medium text-ink-700 dark:text-paper-200 hover:border-ink-900 dark:hover:border-paper-200 cursor-pointer"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      Nhập mã mời
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-paper-200 dark:border-night-800">
                <button
                  type="button"
                  onClick={handleClose}
                  className="text-xs font-medium text-ink-500 hover:text-ink-900 dark:text-night-400 dark:hover:text-paper-100 cursor-pointer"
                >
                  Bỏ qua
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-4 py-2 rounded-md bg-seal-600 hover:bg-seal-700 text-paper-50 text-xs font-medium cursor-pointer"
                >
                  Vào Không gian của tôi
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
