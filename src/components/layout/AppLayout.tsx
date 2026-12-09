import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bell,
  BookOpen,
  Check,
  Compass,
  FileSearch,
  FlaskConical,
  FolderArchive,
  Keyboard,
  LogOut,
  Menu,
  MessageSquareText,
  Moon,
  Search,
  ShieldCheck,
  Sun,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { getRoleCapabilities } from '../../utils/knowledgeEngine';
import type { UserRole } from '../../types/entities';
import { BrandLogo } from '../brand/BrandLogo';
import { CommandPalette } from '../modals/CommandPalette';
import { DocumentPreviewModal } from '../modals/DocumentPreviewModal';
import { OnboardingModal } from '../modals/OnboardingModal';
import { AccessTransparencyModal } from '../modals/AccessTransparencyModal';
import { ShortcutsModal } from '../modals/ShortcutsModal';
import { ToastContainer } from '../ui/ToastContainer';

const ROLE_OPTIONS: { value: UserRole; label: string }[] = [
  { value: 'system_admin', label: 'Quản trị hệ thống' },
  { value: 'org_admin', label: 'Quản trị tổ chức' },
  { value: 'editor', label: 'Biên tập viên' },
  { value: 'viewer', label: 'Người xem' },
];

export function AppLayout() {
  const location = useLocation();
  const navigate = useNavigate();

  const theme = useAppStore((s) => s.theme);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const setCommandPaletteOpen = useAppStore((s) => s.setCommandPaletteOpen);
  const setOnboardingOpen = useAppStore((s) => s.setOnboardingOpen);
  const setShortcutsOpen = useAppStore((s) => s.setShortcutsOpen);

  const currentUser = useAppStore((s) => s.currentUser);
  const switchRole = useAppStore((s) => s.switchRole);
  const logout = useAppStore((s) => s.logout);
  const advancePipelineStep = useAppStore((s) => s.advancePipelineStep);
  const notifications = useAppStore((s) => s.notifications);
  const markAllNotificationsRead = useAppStore((s) => s.markAllNotificationsRead);
  const markNotificationRead = useAppStore((s) => s.markNotificationRead);
  const pushToast = useAppStore((s) => s.pushToast);

  const [sidebarHovered, setSidebarHovered] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [avatarOpen, setAvatarOpen] = useState(false);
  const [showNotifsInMenu, setShowNotifsInMenu] = useState(false);

  const avatarMenuRef = useRef<HTMLDivElement>(null);
  const gChordTimerRef = useRef<number | null>(null);
  const waitingForGTarget = useRef(false);

  const caps = getRoleCapabilities(currentUser.role);
  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('onboarding') === '1') {
      setOnboardingOpen(true);
    }
  }, [location.search, setOnboardingOpen]);

  // Tiến trình pipeline giả lập realtime
  useEffect(() => {
    const timer = window.setInterval(() => {
      const state = useAppStore.getState();
      const activeDocs = state.documents.filter((d) => d.status === 'processing');
      activeDocs.forEach((doc) => advancePipelineStep(doc.id));
    }, 2600);
    return () => window.clearInterval(timer);
  }, [advancePipelineStep]);

  // Phím tắt toàn cục G + H/C/N/R/G/S/A/P/E/M và ?
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (isTyping || e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === '?') {
        e.preventDefault();
        setShortcutsOpen(true);
        return;
      }

      const key = e.key.toLowerCase();
      if (waitingForGTarget.current) {
        waitingForGTarget.current = false;
        if (gChordTimerRef.current) window.clearTimeout(gChordTimerRef.current);
        const routeMap: Record<string, string> = {
          h: '/',
          c: '/chat',
          n: '/notebooks',
          r: '/repositories',
          g: '/graph',
          s: '/search',
          a: '/analysis',
          p: '/processing',
          e: '/eval-lab',
          m: '/admin',
        };
        if (routeMap[key]) {
          e.preventDefault();
          if (key === 'm' && !getRoleCapabilities(useAppStore.getState().currentUser.role).canAccessAdmin) {
            return;
          }
          navigate(routeMap[key]);
        }
        return;
      }

      if (key === 'g') {
        waitingForGTarget.current = true;
        gChordTimerRef.current = window.setTimeout(() => {
          waitingForGTarget.current = false;
        }, 900);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (gChordTimerRef.current) window.clearTimeout(gChordTimerRef.current);
    };
  }, [navigate, setShortcutsOpen]);

  // Đóng menu avatar khi bấm ra ngoài
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (avatarMenuRef.current && !avatarMenuRef.current.contains(e.target as Node)) {
        setAvatarOpen(false);
        setShowNotifsInMenu(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // 5 mục chính duy nhất trong sidebar (nhãn <= 2 từ, không tiêu đề nhóm)
  const navItems = [
    {
      to: '/chat',
      label: 'Hỏi đáp',
      icon: MessageSquareText,
      match: (p: string) => p.startsWith('/chat'),
    },
    {
      to: '/repositories',
      label: 'Kho',
      icon: FolderArchive,
      match: (p: string) =>
        p.startsWith('/repositories') ||
        p.startsWith('/graph') ||
        p.startsWith('/analysis') ||
        p.startsWith('/processing'),
    },
    {
      to: '/notebooks',
      label: 'Sổ tay',
      icon: BookOpen,
      match: (p: string) => p.startsWith('/notebooks'),
    },
    {
      to: '/search',
      label: 'Tìm kiếm',
      icon: FileSearch,
      match: (p: string) => p.startsWith('/search'),
    },
    caps.canAccessAdmin
      ? {
          to: '/admin',
          label: 'Quản trị',
          icon: ShieldCheck,
          match: (p: string) => p.startsWith('/admin') || p.startsWith('/eval-lab'),
        }
      : {
          to: '/eval-lab',
          label: 'Kiểm thử',
          icon: FlaskConical,
          match: (p: string) => p.startsWith('/eval-lab'),
        },
  ];

  // Tiêu đề trang ngắn gọn (<= 4 từ)
  const getPageTitle = () => {
    const p = location.pathname;
    if (p === '/') return 'Trang chủ';
    if (p.startsWith('/chat')) return 'Hỏi đáp';
    if (p.startsWith('/notebooks')) return 'Sổ tay';
    if (p.startsWith('/repositories')) return 'Kho hồ sơ';
    if (p.startsWith('/graph')) return 'Đồ thị tri thức';
    if (p.startsWith('/processing')) return 'Xử lý OCR';
    if (p.startsWith('/search')) return 'Tìm kiếm';
    if (p.startsWith('/analysis')) return 'So sánh điều khoản';
    if (p.startsWith('/eval-lab')) return 'Kiểm thử AI';
    if (p.startsWith('/admin')) return 'Quản trị';
    if (p.startsWith('/profile')) return 'Hồ sơ cá nhân';
    return 'Ấn Thư';
  };

  const handleRoleChange = (role: UserRole) => {
    switchRole(role);
    const nextCaps = getRoleCapabilities(role);
    pushToast({
      variant: 'info',
      title: `Vai trò: ${nextCaps.label}`,
    });
    if (!nextCaps.canAccessAdmin && location.pathname.startsWith('/admin')) {
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen flex bg-paper-100 dark:bg-night-950 text-ink-900 dark:text-paper-100">
      {/* Desktop Icon Rail — mặc định thu gọn, rê chuột bung nhẹ dạng overlay không đẩy nội dung */}
      <div className="hidden lg:block w-16 shrink-0 relative z-50">
        <aside
          aria-label="Điều hướng chính"
          onMouseEnter={() => setSidebarHovered(true)}
          onMouseLeave={() => setSidebarHovered(false)}
          className={`fixed top-0 left-0 bottom-0 flex flex-col border-r border-paper-300 dark:border-night-800 bg-paper-50 dark:bg-night-900 transition-[width,box-shadow] duration-200 overflow-hidden ${
            sidebarHovered ? 'w-52 shadow-xl' : 'w-16'
          }`}
        >
          <div className="h-14 px-4 flex items-center border-b border-paper-300/70 dark:border-night-800 shrink-0">
            <Link
              to="/"
              aria-label="Trang chủ Ấn Thư"
              className="min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal-600 rounded"
            >
              <BrandLogo compact={!sidebarHovered} />
            </Link>
          </div>

          <nav className="flex-1 py-4 px-2.5 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = item.match(location.pathname);
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  title={!sidebarHovered ? item.label : undefined}
                  className={`relative flex items-center gap-3 px-2.5 py-2.5 rounded-md text-sm transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-paper-200 dark:bg-night-850 text-ink-900 dark:text-paper-100 font-semibold'
                      : 'text-ink-600 dark:text-night-400 hover:bg-paper-200/60 dark:hover:bg-night-850/60 hover:text-ink-900 dark:hover:text-paper-100'
                  }`}
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      className="w-1 h-4 rounded-full bg-seal-600 dark:bg-seal-400 shrink-0 -ml-1"
                    />
                  )}
                  <Icon
                    className={`w-[18px] h-[18px] shrink-0 ${
                      active ? 'text-seal-600 dark:text-seal-400' : ''
                    }`}
                  />
                  <span
                    className={`transition-opacity duration-150 ${
                      sidebarHovered ? 'opacity-100' : 'opacity-0 pointer-events-none'
                    }`}
                  >
                    {item.label}
                  </span>
                </NavLink>
              );
            })}
          </nav>
        </aside>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-ink-900/50 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: -240 }}
              animate={{ x: 0 }}
              exit={{ x: -240 }}
              transition={{ duration: 0.18 }}
              className="relative z-10 w-60 max-w-[80vw] bg-paper-50 dark:bg-night-900 h-full flex flex-col border-r border-paper-300 dark:border-night-800"
            >
              <div className="h-14 px-4 flex items-center justify-between border-b border-paper-300 dark:border-night-800">
                <Link to="/" onClick={() => setMobileMenuOpen(false)}>
                  <BrandLogo />
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Đóng menu"
                  className="p-2 text-ink-500 hover:text-ink-900 dark:hover:text-paper-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="flex-1 p-3 space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = item.match(location.pathname);
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors ${
                        active
                          ? 'bg-paper-200 dark:bg-night-850 text-ink-900 dark:text-paper-100 font-semibold'
                          : 'text-ink-600 dark:text-night-400 hover:bg-paper-200/60 dark:hover:bg-night-850/60'
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          active ? 'text-seal-600 dark:text-seal-400' : ''
                        }`}
                      />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </nav>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        {/* Header tối giản tuyệt đối: [Tên trang] ... [Ctrl+K] [Avatar] */}
        <header className="sticky top-0 z-40 h-14 px-4 sm:px-6 flex items-center justify-between gap-4 bg-paper-100/90 dark:bg-night-950/90 backdrop-blur-md border-b border-paper-300/80 dark:border-night-800">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Mở menu"
              className="lg:hidden p-2 -ml-2 text-ink-600 dark:text-night-400 hover:text-ink-900 dark:hover:text-paper-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="font-display text-base font-semibold text-ink-900 dark:text-paper-100 truncate">
              {getPageTitle()}
            </h1>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setCommandPaletteOpen(true)}
              aria-label="Mở tìm nhanh (Ctrl+K)"
              className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-md bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-700 text-xs text-ink-500 dark:text-night-400 hover:border-ink-500 dark:hover:border-night-500 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Search className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Tìm nhanh...</span>
              <kbd className="font-mono text-[10px] text-ink-400 dark:text-night-400">Ctrl K</kbd>
            </button>

            {/* Menu Avatar hợp nhất: Hồ sơ, Thông báo, Giao diện, Hướng dẫn, Chế độ demo, Đăng xuất */}
            <div ref={avatarMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setAvatarOpen((v) => !v)}
                aria-label="Tài khoản và tùy chọn"
                aria-expanded={avatarOpen}
                className={`relative w-8 h-8 rounded-full ${currentUser.avatarColor || 'bg-ink-800'} text-paper-50 text-xs font-semibold flex items-center justify-center hover:opacity-90 transition-opacity cursor-pointer`}
              >
                {currentUser.avatarUrl ? (
                  <img
                    src={currentUser.avatarUrl}
                    alt={currentUser.fullName}
                    className="w-full h-full object-cover rounded-full"
                  />
                ) : (
                  currentUser.avatarInitials
                )}
                {unreadCount > 0 && (
                  <span
                    aria-label={`${unreadCount} thông báo chưa đọc`}
                    className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-seal-600 dark:bg-seal-400 ring-2 ring-paper-100 dark:ring-night-950"
                  />
                )}
              </button>

              {avatarOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-lg bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-700 shadow-xl py-1.5 z-50 text-xs">
                  {/* Account header */}
                  <div className="px-3.5 py-2.5 border-b border-paper-200 dark:border-night-800">
                    <p className="text-sm font-semibold text-ink-900 dark:text-paper-100 truncate">
                      {currentUser.fullName}
                    </p>
                    <p className="text-ink-500 dark:text-night-400 truncate mt-0.5">
                      {caps.shortLabel} · {currentUser.email}
                    </p>
                  </div>

                  {/* Primary menu items */}
                  <div className="py-1 border-b border-paper-200 dark:border-night-800">
                    <button
                      type="button"
                      onClick={() => {
                        setAvatarOpen(false);
                        navigate('/profile');
                      }}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-ink-700 dark:text-paper-200 hover:bg-paper-200/60 dark:hover:bg-night-850 cursor-pointer"
                    >
                      <UserIcon className="w-3.5 h-3.5 text-ink-500 dark:text-night-400" />
                      Hồ sơ cá nhân
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowNotifsInMenu((v) => !v)}
                      className="w-full flex items-center justify-between px-3.5 py-2 text-ink-700 dark:text-paper-200 hover:bg-paper-200/60 dark:hover:bg-night-850 cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5">
                        <Bell className="w-3.5 h-3.5 text-ink-500 dark:text-night-400" />
                        Thông báo
                      </span>
                      {unreadCount > 0 && (
                        <span className="font-mono text-[11px] font-semibold text-seal-600 dark:text-seal-400">
                          {unreadCount} mới
                        </span>
                      )}
                    </button>

                    {showNotifsInMenu && (
                      <div className="mx-2 my-1 rounded-md bg-paper-100 dark:bg-night-950 border border-paper-200 dark:border-night-800 overflow-hidden">
                        <div className="px-2.5 py-1.5 flex items-center justify-between border-b border-paper-200 dark:border-night-800 text-[11px] text-ink-500 dark:text-night-400">
                          <span>Gần đây</span>
                          {unreadCount > 0 && (
                            <button
                              type="button"
                              onClick={markAllNotificationsRead}
                              className="text-seal-600 dark:text-seal-400 hover:underline cursor-pointer"
                            >
                              Đọc hết
                            </button>
                          )}
                        </div>
                        <div className="max-h-44 overflow-y-auto divide-y divide-paper-200 dark:divide-night-800">
                          {notifications.slice(0, 4).map((n) => (
                            <button
                              key={n.id}
                              type="button"
                              onClick={() => {
                                markNotificationRead(n.id);
                                setAvatarOpen(false);
                                if (n.link) navigate(n.link);
                              }}
                              className="w-full text-left px-2.5 py-2 hover:bg-paper-200/70 dark:hover:bg-night-850 cursor-pointer"
                            >
                              <p
                                className={`text-[11px] truncate ${
                                  !n.read
                                    ? 'font-semibold text-ink-900 dark:text-paper-100'
                                    : 'text-ink-600 dark:text-night-400'
                                }`}
                              >
                                {n.title}
                              </p>
                              <p className="text-[11px] text-ink-500 dark:text-night-400 truncate mt-0.5">
                                {n.message}
                              </p>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={toggleTheme}
                      className="w-full flex items-center justify-between px-3.5 py-2 text-ink-700 dark:text-paper-200 hover:bg-paper-200/60 dark:hover:bg-night-850 cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5">
                        {theme === 'dark' ? (
                          <Sun className="w-3.5 h-3.5 text-umber-400" />
                        ) : (
                          <Moon className="w-3.5 h-3.5 text-ink-500" />
                        )}
                        Giao diện
                      </span>
                      <span className="text-ink-500 dark:text-night-400">
                        {theme === 'dark' ? 'Giấy đêm' : 'Giấy sáng'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setAvatarOpen(false);
                        setOnboardingOpen(true);
                      }}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-ink-700 dark:text-paper-200 hover:bg-paper-200/60 dark:hover:bg-night-850 cursor-pointer"
                    >
                      <Compass className="w-3.5 h-3.5 text-ink-500 dark:text-night-400" />
                      Hướng dẫn
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setAvatarOpen(false);
                        setShortcutsOpen(true);
                      }}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-ink-700 dark:text-paper-200 hover:bg-paper-200/60 dark:hover:bg-night-850 cursor-pointer"
                    >
                      <Keyboard className="w-3.5 h-3.5 text-ink-500 dark:text-night-400" />
                      Phím tắt
                    </button>
                  </div>

                  {/* Chế độ demo: chuyển 4 vai trò RBAC */}
                  <div className="py-1.5 border-b border-paper-200 dark:border-night-800">
                    <p className="px-3.5 py-1 text-[11px] text-ink-500 dark:text-night-400 font-medium">
                      Chế độ demo (Vai trò)
                    </p>
                    {ROLE_OPTIONS.map((opt) => {
                      const active = currentUser.role === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => handleRoleChange(opt.value)}
                          className={`w-full flex items-center justify-between px-3.5 py-1.5 text-left hover:bg-paper-200/60 dark:hover:bg-night-850 cursor-pointer ${
                            active
                              ? 'text-seal-600 dark:text-seal-400 font-semibold'
                              : 'text-ink-700 dark:text-paper-200'
                          }`}
                        >
                          <span>{opt.label}</span>
                          {active && <Check className="w-3.5 h-3.5" />}
                        </button>
                      );
                    })}
                  </div>

                  {/* Sign out */}
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setAvatarOpen(false);
                        logout();
                        navigate('/login');
                      }}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-seal-600 dark:text-seal-400 hover:bg-seal-50 dark:hover:bg-seal-950/40 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Đăng xuất
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Viewport */}
        <main className="flex-1 min-w-0">
          <Outlet />
        </main>
      </div>

      {/* Global Overlays */}
      <CommandPalette />
      <DocumentPreviewModal />
      <OnboardingModal />
      <AccessTransparencyModal />
      <ShortcutsModal />
      <ToastContainer />
    </div>
  );
}
