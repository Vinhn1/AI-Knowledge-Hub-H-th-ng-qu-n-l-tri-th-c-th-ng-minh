import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUp } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { buildWorkspacePath } from '../../utils/workspaceScope';

interface FinalCtaProps {
  onStartTrial: () => void;
}

export function FinalCta({ onStartTrial }: FinalCtaProps) {
  const isAuthenticated = useAppStore((s) => s.isAuthenticated);
  const activeWorkspaceId = useAppStore((s) => s.activeWorkspaceId);
  const workspaceHome = buildWorkspacePath(activeWorkspaceId, '');

  return (
    <>
      <section className="py-16 sm:py-22 bg-[#FBF8F1] dark:bg-[#2A2420]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-[24px] border border-[#E4D9C3] dark:border-[#483E36] bg-[#F3ECDD] dark:bg-[#352E28] px-6 py-12 sm:px-12 sm:py-16 text-center shadow-[0_14px_34px_rgba(60,40,20,0.07)]">
            {/* Con dấu trang trí nhẹ ở góc phải dưới */}
            <svg
              aria-hidden="true"
              viewBox="0 0 180 180"
              className="pointer-events-none absolute -right-10 -bottom-10 w-44 h-44 text-[#A62A1E] dark:text-[#D4493A] opacity-[0.14]"
            >
              <circle cx="90" cy="90" r="80" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 5" />
              <circle cx="90" cy="90" r="56" fill="none" stroke="currentColor" strokeWidth="1" />
              <rect x="66" y="66" width="48" height="48" rx="8" fill="none" stroke="currentColor" strokeWidth="1.4" />
            </svg>

            <div className="relative z-10 max-w-2xl mx-auto space-y-5">
              <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight leading-[1.15] text-[#1F1D1A] dark:text-[#F3EBDD]">
                Bắt đầu hỏi tài liệu của bạn
              </h2>

              <p className="text-[15px] text-[#5B564C] dark:text-[#C5BBA9] leading-relaxed">
                Dùng ngay không gian cá nhân hoặc tạo không gian chung cho đơn vị.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
                {isAuthenticated ? (
                  <Link
                    to={workspaceHome}
                    className="inline-flex items-center gap-2 h-12 px-7 rounded-xl bg-[#A62A1E] hover:bg-[#8E2117] dark:bg-[#D4493A] dark:hover:bg-[#BE3B2D] text-[#FFFDF8] text-[15px] font-medium transition-all duration-150 hover:-translate-y-[1px] hover:shadow-lg hover:shadow-[#A62A1E]/20"
                  >
                    <span>Vào không gian làm việc</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={onStartTrial}
                      className="inline-flex items-center gap-2 h-12 px-7 rounded-xl bg-[#A62A1E] hover:bg-[#8E2117] dark:bg-[#D4493A] dark:hover:bg-[#BE3B2D] text-[#FFFDF8] text-[15px] font-medium transition-all duration-150 hover:-translate-y-[1px] hover:shadow-lg hover:shadow-[#A62A1E]/20 cursor-pointer"
                    >
                      <span>Dùng thử miễn phí</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <Link
                      to="/dang-nhap"
                      className="inline-flex items-center gap-2 h-12 px-6 rounded-xl border border-[#D8CBB3] dark:border-[#574C42] bg-[#FFFDF8] dark:bg-[#2A2420] hover:border-[#A62A1E] dark:hover:border-[#D4493A] text-[#1F1D1A] dark:text-[#F3EBDD] text-[14.5px] font-medium transition-colors duration-150"
                    >
                      <span>Đăng nhập</span>
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer một hàng gọn: Logo | 3 liên kết | Lên đầu trang */}
      <footer className="bg-[#FBF8F1] dark:bg-[#2A2420] border-t border-[#E4D9C3] dark:border-[#3D352E] text-[#5B564C] dark:text-[#C5BBA9] py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-5">
          <Link to="/" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <img
              src="/logo-full.svg"
              alt="AI Knowledge Hub"
              className="h-9 w-auto dark:hidden"
            />
            <img
              src="/logo-full-dark.svg"
              alt="AI Knowledge Hub"
              className="h-9 w-auto hidden dark:block"
            />
          </Link>

          <nav aria-label="Liên kết chân trang" className="flex items-center gap-6 text-[13.5px]">
            <a
              href="#cach-hoat-dong"
              className="hover:text-[#A62A1E] dark:hover:text-[#D4493A] transition-colors duration-150"
            >
              Cách hoạt động
            </a>
            <a
              href="#tinh-nang"
              className="hover:text-[#A62A1E] dark:hover:text-[#D4493A] transition-colors duration-150"
            >
              Tính năng
            </a>
            <a
              href="#cau-hoi-thuong-gap"
              className="hover:text-[#A62A1E] dark:hover:text-[#D4493A] transition-colors duration-150"
            >
              Hỏi đáp
            </a>
          </nav>

          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E4D9C3] dark:border-[#483E36] bg-[#FFFDF8] dark:bg-[#352E28] text-[12.5px] font-medium text-[#1F1D1A] dark:text-[#F3EBDD] hover:border-[#A62A1E] dark:hover:border-[#D4493A] transition-colors duration-150 cursor-pointer"
          >
            <ArrowUp className="w-3.5 h-3.5" />
            <span>Lên đầu trang</span>
          </button>
        </div>
      </footer>
    </>
  );
}
