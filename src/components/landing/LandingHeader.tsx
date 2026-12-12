import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, ChevronDown, LayoutGrid, LogOut, Menu, Moon, Sun, X } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { buildWorkspacePath } from '../../utils/workspaceScope';

interface LandingHeaderProps {
  onStartTrial: () => void;
}

const NAV_LINKS = [
  { href: '#cach-hoat-dong', id: 'cach-hoat-dong', label: 'Cách hoạt động' },
  { href: '#tinh-nang', id: 'tinh-nang', label: 'Tính năng' },
  { href: '#danh-cho-ai', id: 'danh-cho-ai', label: 'Dành cho ai' },
  { href: '#cau-hoi-thuong-gap', id: 'cau-hoi-thuong-gap', label: 'Hỏi đáp' },
];

export function LandingHeader({ onStartTrial }: LandingHeaderProps) {
  const navigate = useNavigate();
  const isAuthenticated = useAppStore((s) => s.isAuthenticated);
  const currentUser = useAppStore((s) => s.currentUser);
  const activeWorkspaceId = useAppStore((s) => s.activeWorkspaceId);
  const logout = useAppStore((s) => s.logout);
  const theme = useAppStore((s) => s.theme);
  const toggleTheme = useAppStore((s) => s.toggleTheme);

  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [avatarOpen, setAvatarOpen] = useState(false);
  const avatarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 12);
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0);

      let current = '';
      for (const link of NAV_LINKS) {
        const el = document.getElementById(link.id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 140) current = link.id;
        }
      }
      setActiveSection(current);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!avatarOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (avatarRef.current && !avatarRef.current.contains(e.target as Node)) {
        setAvatarOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAvatarOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onEsc);
    };
  }, [avatarOpen]);

  const workspaceHome = buildWorkspacePath(activeWorkspaceId, '');

  const handleLogout = () => {
    setAvatarOpen(false);
    setMobileOpen(false);
    logout();
    navigate('/', { replace: true });
  };

  return (
    <header
      className={`sticky top-0 z-50 transition-colors duration-200 ${
        scrolled
          ? 'bg-[#FBF8F1]/94 dark:bg-[#2A2420]/94 backdrop-blur-md border-b border-[#E4D9C3] dark:border-[#3D352E]'
          : 'bg-[#FBF8F1]/88 dark:bg-[#2A2420]/88 border-b border-transparent'
      }`}
    >
      <div className="max-w-6xl mx-auto h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-6">
        <Link
          to="/"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="AI Knowledge Hub – Về trang chủ"
          className="flex items-center gap-2 shrink-0 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A62A1E]"
        >
          <span className="hidden sm:inline-flex items-center">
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
          </span>
          <span className="inline-flex sm:hidden items-center gap-2">
            <img
              src="/logo-mark.svg"
              alt="AI Knowledge Hub"
              className="h-8 w-8 rounded-[7px]"
            />
            <span className="font-display text-[15.5px] font-semibold tracking-tight text-[#1F1D1A] dark:text-[#F3EBDD] whitespace-nowrap">
              AI Knowledge Hub
            </span>
          </span>
        </Link>

        <nav
          aria-label="Điều hướng trang giới thiệu"
          className="hidden lg:flex items-center gap-7 text-[14px] text-[#5B564C] dark:text-[#C5BBA9]"
        >
          {NAV_LINKS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.href}
                href={item.href}
                className={`relative py-1 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A62A1E] rounded ${
                  isActive
                    ? 'text-[#1F1D1A] dark:text-[#F3EBDD] font-medium'
                    : 'hover:text-[#1F1D1A] dark:hover:text-[#F3EBDD]'
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="landing-nav-underline"
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute left-0 right-0 -bottom-0.5 h-[2px] bg-[#A62A1E] dark:bg-[#D4493A] rounded-full"
                  />
                )}
              </a>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
            className="p-2 rounded-lg text-[#5B564C] dark:text-[#C5BBA9] hover:text-[#1F1D1A] dark:hover:text-[#F3EBDD] hover:bg-[#EFE7D6] dark:hover:bg-[#352E28] transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A62A1E]"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              <Link
                to={workspaceHome}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#A62A1E] hover:bg-[#8E2117] dark:bg-[#D4493A] dark:hover:bg-[#BE3B2D] text-[#FFFDF8] text-[13.5px] font-medium transition-all duration-150 hover:-translate-y-[1px] hover:shadow-md hover:shadow-[#A62A1E]/20 whitespace-nowrap shrink-0"
              >
                <span>Vào không gian làm việc</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>

              <div ref={avatarRef} className="relative">
                <button
                  type="button"
                  onClick={() => setAvatarOpen((v) => !v)}
                  aria-label="Menu tài khoản"
                  aria-expanded={avatarOpen}
                  data-testid="landing-avatar-trigger"
                  className="inline-flex items-center gap-1.5 pl-1.5 pr-2 py-1 rounded-lg border border-[#E4D9C3] dark:border-[#483E36] bg-[#FFFDF8] dark:bg-[#352E28] hover:border-[#A62A1E] transition-colors duration-150 cursor-pointer"
                >
                  <span
                    className={`w-7 h-7 rounded-full ${currentUser.avatarColor || 'bg-[#352E28]'} text-[#FFFDF8] text-[11px] font-semibold flex items-center justify-center`}
                  >
                    {currentUser.avatarInitials}
                  </span>
                  <ChevronDown className={`w-3.5 h-3.5 text-[#5B564C] transition-transform duration-150 ${avatarOpen ? 'rotate-180' : ''}`} />
                </button>

                <AnimatePresence>
                  {avatarOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 4 }}
                      transition={{ duration: 0.14 }}
                      className="absolute right-0 top-full mt-2 w-56 rounded-xl bg-[#FFFDF8] dark:bg-[#352E28] border border-[#E4D9C3] dark:border-[#483E36] shadow-xl py-1.5 z-50 text-xs"
                    >
                      <div className="px-3.5 py-2 border-b border-[#ECE2CE] dark:border-[#443B33]">
                        <p className="font-semibold text-[#1F1D1A] dark:text-[#F3EBDD] truncate">
                          {currentUser.fullName}
                        </p>
                        <p className="text-[11px] text-[#6B6256] dark:text-[#B5AA9A] truncate mt-0.5">
                          {currentUser.email || 'Chế độ Khách'}
                        </p>
                      </div>
                      <Link
                        to={workspaceHome}
                        onClick={() => setAvatarOpen(false)}
                        className="w-full flex items-center gap-2 px-3.5 py-2 text-[#1F1D1A] dark:text-[#F3EBDD] hover:bg-[#F3ECDD] dark:hover:bg-[#2E2822]"
                      >
                        <LayoutGrid className="w-3.5 h-3.5 text-[#5B564C]" />
                        <span>Vào ứng dụng</span>
                      </Link>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-3.5 py-2 text-[#A62A1E] dark:text-[#E0685A] hover:bg-[#F8E9E4] dark:hover:bg-[#462420] cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>{currentUser.role === 'guest' ? 'Rời chế độ Khách' : 'Đăng xuất'}</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          ) : (
            <>
              <Link
                to="/dang-nhap"
                className="px-4 py-2 rounded-lg border border-[#D8CBB3] dark:border-[#483E36] bg-[#FFFDF8] dark:bg-[#352E28] text-[#1F1D1A] dark:text-[#F3EBDD] hover:border-[#A62A1E] dark:hover:border-[#D4493A] text-[13.5px] font-medium transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                Đăng nhập
              </Link>
              <button
                type="button"
                onClick={onStartTrial}
                className="px-4 py-2 rounded-lg bg-[#A62A1E] hover:bg-[#8E2117] dark:bg-[#D4493A] dark:hover:bg-[#BE3B2D] text-[#FFFDF8] text-[13.5px] font-medium transition-all duration-150 hover:-translate-y-[1px] hover:shadow-md hover:shadow-[#A62A1E]/20 cursor-pointer whitespace-nowrap shrink-0"
              >
                Dùng thử
              </button>
            </>
          )}
        </div>

        <div className="flex md:hidden items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
            className="p-2 rounded-lg text-[#5B564C] dark:text-[#C5BBA9] hover:bg-[#EFE7D6] dark:hover:bg-[#352E28] cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Đóng menu' : 'Mở menu'}
            aria-expanded={mobileOpen}
            className="p-2 rounded-lg text-[#1F1D1A] dark:text-[#F3EBDD] hover:bg-[#EFE7D6] dark:hover:bg-[#352E28] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Thanh tiến trình cuộn mảnh màu đỏ son (GPU scaleX) */}
      <div className="h-[2px] w-full bg-transparent overflow-hidden" aria-hidden="true">
        <div
          className="h-full bg-[#A62A1E] dark:bg-[#D4493A] origin-left transition-transform duration-75"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
            className="md:hidden border-t border-[#E4D9C3] dark:border-[#3D352E] bg-[#FBF8F1] dark:bg-[#2A2420] px-4 py-4 space-y-4 shadow-xl"
          >
            <nav aria-label="Điều hướng di động" className="flex flex-col space-y-1">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`px-2 py-2.5 text-sm font-medium rounded-lg ${
                    activeSection === item.id
                      ? 'text-[#A62A1E] dark:text-[#D4493A] bg-[#F8E9E4] dark:bg-[#462420]'
                      : 'text-[#1F1D1A] dark:text-[#F3EBDD] hover:text-[#A62A1E]'
                  }`}
                >
                  {item.label}
                </a>
              ))}
            </nav>

            <div className="pt-3 border-t border-[#E4D9C3] dark:border-[#3D352E] flex flex-col gap-2.5">
              {isAuthenticated ? (
                <>
                  <Link
                    to={workspaceHome}
                    onClick={() => setMobileOpen(false)}
                    className="w-full text-center px-4 py-2.5 rounded-lg bg-[#A62A1E] dark:bg-[#D4493A] text-[#FFFDF8] text-sm font-medium"
                  >
                    Vào không gian làm việc
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#E4D9C3] dark:border-[#483E36] text-[#A62A1E] dark:text-[#E0685A] text-sm font-medium cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>{currentUser.role === 'guest' ? 'Rời chế độ Khách' : 'Đăng xuất'}</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onStartTrial();
                    }}
                    className="w-full text-center px-4 py-2.5 rounded-lg bg-[#A62A1E] dark:bg-[#D4493A] text-[#FFFDF8] text-sm font-medium cursor-pointer"
                  >
                    Dùng thử miễn phí
                  </button>
                  <Link
                    to="/dang-nhap"
                    onClick={() => setMobileOpen(false)}
                    className="w-full text-center px-4 py-2.5 rounded-lg border border-[#D8CBB3] dark:border-[#483E36] bg-[#FFFDF8] dark:bg-[#352E28] text-[#1F1D1A] dark:text-[#F3EBDD] text-sm font-medium"
                  >
                    Đăng nhập
                  </Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
