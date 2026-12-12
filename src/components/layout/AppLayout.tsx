import { useEffect, useRef, useState, type ComponentType } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Activity,
  BarChart3,
  BookOpen,
  Compass,
  Cpu,
  FileSearch,
  FlaskConical,
  FolderArchive,
  GitCompare,
  Home,
  Keyboard,
  Lock,
  LogIn,
  LogOut,
  Menu,
  MessageSquareText,
  Moon,
  Network,
  Search,
  Settings,
  Shield,
  Sun,
  User as UserIcon,
  Users,
  X,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useWorkspaceScope } from '../../hooks/useWorkspaceScope';
import {
  getWorkspaceNavItems,
  isWorkspaceNavItemActive,
  parseWorkspaceRoute,
} from '../../utils/workspaceScope';
import type { NavIconKey } from '../../config/roleConfig';
import { BrandLogo } from '../brand/BrandLogo';
import { WorkspaceSwitcher } from '../workspace/WorkspaceSwitcher';
import { CreateOrganizationModal } from '../workspace/CreateOrganizationModal';
import { JoinWorkspaceModal } from '../workspace/JoinWorkspaceModal';
import { CommandPalette } from '../modals/CommandPalette';
import { DocumentPreviewModal } from '../modals/DocumentPreviewModal';
import { OnboardingModal } from '../modals/OnboardingModal';
import { AccessTransparencyModal } from '../modals/AccessTransparencyModal';
import { ShortcutsModal } from '../modals/ShortcutsModal';
import { NotificationBell } from '../notifications/NotificationBell';

const NAV_ICON_MAP: Record<NavIconKey, ComponentType<{ className?: string }>> = {
  home: Home,
  chat: MessageSquareText,
  search: FileSearch,
  repositories: FolderArchive,
  notebooks: BookOpen,
  processing: Cpu,
  analysis: GitCompare,
  graph: Network,
  eval: FlaskConical,
  users: Users,
  permissions: Lock,
  logs: Activity,
  stats: BarChart3,
  settings: Settings,
};

export function AppLayout() {
  const location = useLocation();
  const navigate = useNavigate();

  const theme = useAppStore((s) => s.theme);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const setCommandPaletteOpen = useAppStore((s) => s.setCommandPaletteOpen);
  const setOnboardingOpen = useAppStore((s) => s.setOnboardingOpen);
  const setShortcutsOpen = useAppStore((s) => s.setShortcutsOpen);

  const currentUser = useAppStore((s) => s.currentUser);
  const logout = useAppStore((s) => s.logout);
  const advancePipelineStep = useAppStore((s) => s.advancePipelineStep);

  const {
    activeWorkspace,
    activeWorkspaceId,
    effectiveRole,
    capabilities,
    roleMeta,
    wsPath,
  } = useWorkspaceScope();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [avatarOpen, setAvatarOpen] = useState(false);

  const avatarMenuRef = useRef<HTMLDivElement>(null);
  const gChordTimerRef = useRef<number | null>(null);
  const waitingForGTarget = useRef(false);

  const navItems = getWorkspaceNavItems(activeWorkspace, effectiveRole);
  const isPlatformAdmin = Boolean(currentUser.isPlatformAdmin || currentUser.role === 'system_admin');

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
          h: wsPath(''),
          c: wsPath('hoi-dap'),
          n: wsPath('so-tay'),
          r: wsPath('kho'),
          g: wsPath('do-thi'),
          s: wsPath('tim-kiem'),
          a: wsPath('so-sanh'),
          p: wsPath('xu-ly'),
          e: wsPath('kiem-tra-ai'),
          m: isPlatformAdmin ? '/admin' : wsPath('cai-dat'),
        };
        if (routeMap[key]) {
          e.preventDefault();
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
  }, [navigate, setShortcutsOpen, wsPath, isPlatformAdmin]);

  // Đóng menu avatar khi bấm ra ngoài
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (avatarMenuRef.current && !avatarMenuRef.current.contains(e.target as Node)) {
        setAvatarOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname, location.search]);

  // Tiêu đề trang ngắn gọn theo tuyến & KGLV
  const getPageTitle = () => {
    const p = location.pathname;
    if (p.startsWith('/admin')) return 'Quản trị hệ thống (Nền tảng)';
    if (p.startsWith('/profile')) return 'Hồ sơ tài khoản';

    const parsed = parseWorkspaceRoute(p);
    const sub = parsed.subPath.split('/')[0] ?? '';
    if (sub === '') {
      if (activeWorkspace?.type === 'personal') return 'Không gian cá nhân';
      if (effectiveRole === 'owner' || effectiveRole === 'admin') return 'Bảng điều khiển tổ chức';
      if (effectiveRole === 'editor') return 'Công việc biên tập';
      if (effectiveRole === 'guest') return 'Tra cứu công khai';
      return 'Trang chủ';
    }
    if (sub === 'hoi-dap') return 'Hỏi đáp AI';
    if (sub === 'so-tay') return 'Sổ tay tri thức';
    if (sub === 'kho') return activeWorkspace?.type === 'personal' ? 'Kho của tôi' : 'Kho hồ sơ';
    if (sub === 'do-thi') return 'Đồ thị tri thức';
    if (sub === 'xu-ly') return 'Xử lý & OCR';
    if (sub === 'tim-kiem') return 'Tìm kiếm thông minh';
    if (sub === 'so-sanh') return 'So sánh & Phân tích';
    if (sub === 'kiem-tra-ai') return 'Kiểm tra độ chuẩn AI';
    if (sub === 'cai-dat') return 'Cài đặt không gian';
    if (sub === 'thong-bao') return 'Thông báo';
    return 'AI Knowledge Hub';
  };

  return (
    <div className="min-h-screen flex archival-paper-bg text-ink-900 dark:text-paper-100">
      {/* Desktop Sidebar — cố định 232px gọn gàng với Workspace Switcher trên đầu */}
      <div className="hidden lg:block w-[232px] shrink-0">
        <aside
          aria-label="Điều hướng chính"
          className="fixed top-0 left-0 bottom-0 w-[232px] flex flex-col border-r border-paper-300 dark:border-night-800 bg-paper-50/95 dark:bg-night-900/95 backdrop-blur-xs z-40"
        >
          {/* Vạch nhấn màu phụ theo vai trò trong KGLV */}
          <div className={`h-1 w-full shrink-0 ${roleMeta.railBarClass}`} />

          {/* Logo nhỏ + Bộ chuyển Không gian làm việc ở góc trên bên trái */}
          <div className="px-3 pt-2.5 pb-2 border-b border-paper-300/70 dark:border-night-800 shrink-0 space-y-2">
            <Link
              to={wsPath('')}
              aria-label="Trang chủ AI Knowledge Hub"
              className="block min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal-600 rounded"
            >
              <BrandLogo size="sidebar" />
            </Link>
            <WorkspaceSwitcher />
          </div>

          <nav className="flex-1 py-3 px-2.5 space-y-0.5 overflow-y-auto">
            {navItems.map((item) => {
              const Icon = NAV_ICON_MAP[item.icon];
              const active = isWorkspaceNavItemActive(item, location.pathname, location.search);
              return (
                <Link
                  key={item.id}
                  to={item.to}
                  className={`relative flex items-center gap-2.5 px-2.5 py-2 rounded-md text-[13.5px] transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-paper-200/90 dark:bg-night-850 text-ink-900 dark:text-paper-100 font-semibold'
                      : 'text-ink-600 dark:text-night-400 hover:bg-paper-200/55 dark:hover:bg-night-850/60 hover:text-ink-900 dark:hover:text-paper-100'
                  }`}
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      className={`w-1 h-4 rounded-full shrink-0 -ml-1 ${roleMeta.railBarClass}`}
                    />
                  )}
                  <Icon
                    className={`w-[17px] h-[17px] shrink-0 ${
                      active ? roleMeta.activeIconClass : ''
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}

            {/* Tách riêng khu vực Quản trị nền tảng (chỉ hiển thị cho Platform Admin) */}
            {isPlatformAdmin && (
              <div className="pt-3 mt-3 border-t border-paper-200 dark:border-night-800">
                <p className="px-2.5 pb-1 text-[10px] font-mono uppercase tracking-[0.12em] text-ink-400 dark:text-night-500">
                  Cấp nền tảng
                </p>
                <Link
                  to="/admin"
                  className={`relative flex items-center gap-2.5 px-2.5 py-2 rounded-md text-[13px] transition-colors whitespace-nowrap ${
                    location.pathname.startsWith('/admin')
                      ? 'bg-seal-50 dark:bg-seal-950/40 text-seal-700 dark:text-seal-300 font-semibold'
                      : 'text-ink-600 dark:text-night-400 hover:bg-paper-200/55 dark:hover:bg-night-850/60 hover:text-ink-900 dark:hover:text-paper-100'
                  }`}
                >
                  <Shield className="w-[16px] h-[16px] shrink-0 text-seal-600 dark:text-seal-400" />
                  <span className="truncate">Quản trị hệ thống</span>
                </Link>
              </div>
            )}
          </nav>

          {/* Chỉ thị KGLV, vai trò và nút đăng xuất dưới chân thanh điều hướng */}
          <div className="px-3.5 py-2.5 border-t border-paper-200 dark:border-night-800 shrink-0 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 min-w-0">
                <span
                  className={`w-2 h-2 rounded-full shrink-0 ${roleMeta.railBarClass}`}
                  aria-hidden="true"
                />
                <span
                  className={`text-[10.5px] font-mono uppercase tracking-wider truncate ${roleMeta.accentTextClass}`}
                >
                  {activeWorkspace?.type === 'personal' ? 'Cá nhân' : roleMeta.shortLabel}
                </span>
              </span>
              <span className="font-mono text-[10px] text-ink-400 dark:text-night-500">
                {activeWorkspace?.code ?? ''}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/', { replace: true });
              }}
              data-testid="sidebar-logout-button"
              className="w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-xs text-ink-600 dark:text-night-300 hover:text-seal-700 dark:hover:text-seal-300 hover:bg-seal-50/70 dark:hover:bg-seal-950/30 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" />
              <span>{currentUser.role === 'guest' ? 'Rời chế độ Khách' : 'Đăng xuất'}</span>
            </button>
          </div>
        </aside>
      </div>

      {/* Mobile Navigation Drawer */}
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
              initial={{ x: -260 }}
              animate={{ x: 0 }}
              exit={{ x: -260 }}
              transition={{ duration: 0.18 }}
              className="relative z-10 w-72 max-w-[85vw] bg-paper-50 dark:bg-night-900 h-full flex flex-col border-r border-paper-300 dark:border-night-800"
            >
              <div className={`h-1 w-full shrink-0 ${roleMeta.railBarClass}`} />
              <div className="min-h-14 py-2.5 px-3.5 flex items-center justify-between gap-2 border-b border-paper-300 dark:border-night-800">
                <Link to={wsPath('')} onClick={() => setMobileMenuOpen(false)} className="min-w-0 flex-1">
                  <BrandLogo size="sidebar" />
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
              <div className="p-3 border-b border-paper-200 dark:border-night-800">
                <WorkspaceSwitcher onAfterSwitch={() => setMobileMenuOpen(false)} />
              </div>
              <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
                {navItems.map((item) => {
                  const Icon = NAV_ICON_MAP[item.icon];
                  const active = isWorkspaceNavItemActive(item, location.pathname, location.search);
                  return (
                    <Link
                      key={item.id}
                      to={item.to}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors ${
                        active
                          ? 'bg-paper-200 dark:bg-night-850 text-ink-900 dark:text-paper-100 font-semibold'
                          : 'text-ink-600 dark:text-night-400 hover:bg-paper-200/60 dark:hover:bg-night-850/60'
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          active ? roleMeta.activeIconClass : ''
                        }`}
                      />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
                {isPlatformAdmin && (
                  <Link
                    to="/admin"
                    className={`mt-2 flex items-center gap-3 px-3 py-2.5 rounded-md text-sm border-t border-paper-200 dark:border-night-800 pt-3 ${
                      location.pathname.startsWith('/admin')
                        ? 'text-seal-700 dark:text-seal-300 font-semibold'
                        : 'text-ink-600 dark:text-night-400'
                    }`}
                  >
                    <Shield className="w-4 h-4 shrink-0 text-seal-600" />
                    <span>Quản trị hệ thống</span>
                  </Link>
                )}
              </nav>
              <div className="p-3 border-t border-paper-200 dark:border-night-800 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logout();
                    navigate('/', { replace: true });
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm text-seal-600 dark:text-seal-400 hover:bg-seal-50 dark:hover:bg-seal-950/40 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4 shrink-0" />
                  <span>{currentUser.role === 'guest' ? 'Rời chế độ Khách' : 'Đăng xuất'}</span>
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        {/* Header */}
        <header className="sticky top-0 z-40 h-14 px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-3 bg-paper-100/90 dark:bg-night-950/90 backdrop-blur-md border-b border-paper-300/80 dark:border-night-800">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Mở menu"
              className="lg:hidden p-2 -ml-1.5 text-ink-600 dark:text-night-400 hover:text-ink-900 dark:hover:text-paper-100 shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Mobile: bộ chuyển KGLV gọn trên thanh trên cùng để mở bottom-sheet ngay lập tức */}
            <div className="lg:hidden max-w-[195px] sm:max-w-[240px] min-w-0">
              <WorkspaceSwitcher compact />
            </div>

            <h1 className="hidden lg:block font-display text-base font-semibold text-ink-900 dark:text-paper-100 truncate">
              {getPageTitle()}
            </h1>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setCommandPaletteOpen(true)}
              aria-label="Mở tìm nhanh (Ctrl+K)"
              className="inline-flex items-center gap-2 px-2.5 sm:px-3 py-1.5 rounded-md bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-700 text-xs text-ink-500 dark:text-night-400 hover:border-ink-500 dark:hover:border-night-500 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Search className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Tìm nhanh...</span>
              <kbd className="font-mono text-[10px] text-ink-400 dark:text-night-400">Ctrl K</kbd>
            </button>

            {/* Nút chuông thông báo (hoặc nút Đăng nhập với Khách) */}
            <NotificationBell />

            {/* Menu Avatar gọn gàng (tối đa 280px, không cuộn, không lặp huy hiệu ở header) */}
            <div ref={avatarMenuRef} className="relative flex items-center">
              <button
                type="button"
                data-testid="avatar-menu-btn"
                onClick={() => setAvatarOpen((v) => !v)}
                aria-label="Tài khoản và tùy chọn"
                aria-expanded={avatarOpen}
                className={`relative w-9 h-9 rounded-full ${currentUser.avatarColor || 'bg-ink-800'} text-paper-50 text-xs font-semibold flex items-center justify-center hover:opacity-90 transition-opacity cursor-pointer shrink-0 ring-1 ring-paper-300 dark:ring-night-700`}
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
              </button>

              {avatarOpen && (
                <div
                  data-testid="avatar-menu-dropdown"
                  className="absolute right-0 top-full mt-2.5 w-[280px] max-w-[280px] rounded-2xl bg-[#FFFDF8] dark:bg-[#352E28] border border-[#E4D9C3] dark:border-[#4A4038] shadow-[0_2px_6px_rgba(60,40,20,0.06),0_16px_40px_rgba(60,40,20,0.14)] dark:shadow-[0_6px_24px_rgba(12,9,6,0.45)] py-1.5 z-50 text-[13px]"
                >
                  {/* Account header: Tên + Email + Huy hiệu vai trò (1 lần duy nhất) */}
                  <div className="px-4 py-3 border-b border-[#EFE7D8] dark:border-[#433B34]">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[14px] font-semibold text-[#1E1A16] dark:text-[#F5EFE4] truncate">
                        {currentUser.fullName}
                      </p>
                      <span
                        className={`inline-flex items-center px-1.5 py-0.5 rounded-[3px] border text-[10px] font-semibold shrink-0 ${roleMeta.sealClass}`}
                      >
                        {roleMeta.label}
                      </span>
                    </div>
                    <p className="text-[12px] text-[#6F665B] dark:text-[#AEA496] truncate mt-0.5">
                      {currentUser.email}
                    </p>
                  </div>

                  {/* Primary menu items */}
                  <div className="py-1.5 border-b border-[#EFE7D8] dark:border-[#433B34]">
                    {capabilities.canEditProfile ? (
                      <button
                        type="button"
                        onClick={() => {
                          setAvatarOpen(false);
                          navigate('/profile');
                        }}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-[#2F2A24] dark:text-[#EFE7DA] hover:bg-[#F4ECDD]/80 dark:hover:bg-[#433A32] transition-colors cursor-pointer"
                      >
                        <UserIcon className="w-4 h-4 text-[#6F665B] dark:text-[#AEA496] shrink-0" />
                        <span className="truncate">Hồ sơ & Không gian đã tham gia</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setAvatarOpen(false);
                          logout({ showToast: false, broadcast: false, redirectToLanding: false });
                          navigate('/dang-nhap', { replace: true });
                        }}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-[#A62A1E] dark:text-[#F09A8E] font-medium hover:bg-[#F8E9E4] dark:hover:bg-[#4B2F2B] transition-colors cursor-pointer"
                      >
                        <LogIn className="w-4 h-4 shrink-0" />
                        <span>Đăng nhập tài khoản</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={toggleTheme}
                      className="w-full flex items-center justify-between px-4 py-2 text-[#2F2A24] dark:text-[#EFE7DA] hover:bg-[#F4ECDD]/80 dark:hover:bg-[#433A32] transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5">
                        {theme === 'dark' ? (
                          <Sun className="w-4 h-4 text-[#DFC18D] shrink-0" />
                        ) : (
                          <Moon className="w-4 h-4 text-[#6F665B] shrink-0" />
                        )}
                        Giao diện
                      </span>
                      <span className="text-[12px] text-[#7A7064] dark:text-[#AEA496]">
                        {theme === 'dark' ? 'Giấy đêm' : 'Giấy sáng'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setAvatarOpen(false);
                        setOnboardingOpen(true);
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-[#2F2A24] dark:text-[#EFE7DA] hover:bg-[#F4ECDD]/80 dark:hover:bg-[#433A32] transition-colors cursor-pointer"
                    >
                      <Compass className="w-4 h-4 text-[#6F665B] dark:text-[#AEA496] shrink-0" />
                      <span>Hướng dẫn 3 bước</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setAvatarOpen(false);
                        setShortcutsOpen(true);
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-[#2F2A24] dark:text-[#EFE7DA] hover:bg-[#F4ECDD]/80 dark:hover:bg-[#433A32] transition-colors cursor-pointer"
                    >
                      <Keyboard className="w-4 h-4 text-[#6F665B] dark:text-[#AEA496] shrink-0" />
                      <span>Phím tắt</span>
                    </button>
                  </div>

                  {/* Sign out */}
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setAvatarOpen(false);
                        logout();
                        navigate('/', { replace: true });
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-[#A62A1E] dark:text-[#F09A8E] hover:bg-[#F8E9E4] dark:hover:bg-[#4B2F2B] transition-colors cursor-pointer font-medium"
                    >
                      <LogOut className="w-4 h-4 shrink-0" />
                      <span>{currentUser.role === 'guest' ? 'Rời chế độ Khách' : 'Đăng xuất'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Viewport với hiệu ứng chuyển cảnh ngắn khi đổi KGLV hoặc đổi trang */}
        <main className="flex-1 min-w-0">
          <motion.div
            key={`${activeWorkspaceId}:${effectiveRole}:${location.pathname}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>

      {/* Global Overlays */}
      <CommandPalette />
      <DocumentPreviewModal />
      <OnboardingModal />
      <AccessTransparencyModal />
      <ShortcutsModal />
      <CreateOrganizationModal />
      <JoinWorkspaceModal />
    </div>
  );
}
