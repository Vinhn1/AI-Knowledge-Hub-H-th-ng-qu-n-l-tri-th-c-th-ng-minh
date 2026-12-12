import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Moon, Sun } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { BrandPanel } from './BrandPanel';

interface AuthShellProps {
  mode: 'login' | 'register' | 'forgot';
  children: ReactNode;
}

export function AuthShell({ mode, children }: AuthShellProps) {
  const theme = useAppStore((s) => s.theme);
  const toggleTheme = useAppStore((s) => s.toggleTheme);

  return (
    <div className="min-h-screen min-[1100px]:h-screen grid grid-cols-1 min-[1100px]:grid-cols-[46fr_54fr] bg-[#FAF6EE] dark:bg-[#1E1A17] text-[#1F1D1A] dark:text-[#F3EBDD] transition-colors">
      {/* Cột trái (46%): Nền giấy kem sáng tĩnh cho biểu mẫu */}
      <div className="flex flex-col justify-between min-h-screen min-[1100px]:min-h-0 min-[1100px]:h-screen bg-[#FAF6EE] dark:bg-[#1E1A17] min-[1100px]:border-r border-[#E4D9C3] dark:border-[#3D352E] min-[1100px]:overflow-y-auto">
        {/* Thanh đầu cột trái: đệm 28-32px trên/dưới, 40-48px hai bên, logo-full.svg 40-44px */}
        <header className="flex items-center justify-between gap-3 px-5 sm:px-10 xl:px-12 py-6 sm:py-7 [@media(max-height:780px)]:py-4 shrink-0">
          <Link
            to="/"
            aria-label="AI Knowledge Hub – Về trang chủ"
            className="inline-flex items-center shrink-0 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A62A1E]"
          >
            <img
              src="/logo-full.svg"
              alt="AI Knowledge Hub – Hệ thống quản lý tri thức thông minh"
              className="h-9 sm:h-[42px] [@media(max-height:780px)]:h-10 w-auto max-w-[205px] sm:max-w-none object-contain dark:hidden"
            />
            <img
              src="/logo-full-dark.svg"
              alt="AI Knowledge Hub – Hệ thống quản lý tri thức thông minh"
              className="h-9 sm:h-[42px] [@media(max-height:780px)]:h-10 w-auto max-w-[205px] sm:max-w-none object-contain hidden dark:block"
            />
          </Link>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[12.5px] font-medium text-[#5C5347] dark:text-[#C5BBA9] hover:text-[#1F1D1A] dark:hover:text-[#F3EBDD] hover:bg-[#EFE7D7] dark:hover:bg-[#2B2520] transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden xs:inline sm:inline">Về trang chủ</span>
            </Link>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
              data-testid="auth-theme-toggle"
              className="p-2 rounded-lg text-[#665D51] dark:text-[#C5BBA9] hover:text-[#1F1D1A] dark:hover:text-[#F3EBDD] hover:bg-[#EFE7D7] dark:hover:bg-[#2B2520] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A62A1E]"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* Dưới 1100px: panel phải thu gọn thành 1 dải thấp ấm áp (1 câu gọn) */}
        <div className="min-[1100px]:hidden px-5 sm:px-10 pb-2 shrink-0">
          <div className="px-3.5 py-2.5 rounded-xl bg-[#EFE6D3] dark:bg-[#2A2420] border border-[#E4D9C3] dark:border-[#3D352E] text-[12.5px] text-[#4C443B] dark:text-[#D9CEBC]">
            Hỏi tài liệu tiếng Việt — nhận câu trả lời có dấu trang đối chiếu.
          </div>
        </div>

        {/* Biểu mẫu rộng tối đa 400px, canh giữa dọc và ngang */}
        <main className="flex-1 flex items-center justify-center px-5 sm:px-10 xl:px-12 py-3 [@media(max-height:780px)]:py-1">
          <div className="w-full max-w-[400px]">{children}</div>
        </main>

        {/* Chân cột trái: duy nhất 1 dòng nhỏ */}
        <footer className="px-5 sm:px-10 xl:px-12 py-4 [@media(max-height:780px)]:py-2.5 text-[12px] text-[#847A6C] dark:text-[#968B7B] shrink-0">
          <p>© 2026 AI Knowledge Hub</p>
        </footer>
      </div>

      {/* Cột phải (54%): Panel thương hiệu tông ấm sáng/nâu than */}
      <BrandPanel mode={mode} />
    </div>
  );
}
