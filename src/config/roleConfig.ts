import type { User, UserRole } from '../types/entities';

export type NavIconKey =
  | 'home'
  | 'chat'
  | 'search'
  | 'repositories'
  | 'notebooks'
  | 'processing'
  | 'analysis'
  | 'graph'
  | 'eval'
  | 'users'
  | 'permissions'
  | 'logs'
  | 'stats'
  | 'settings';

export type DashboardKind = 'admin' | 'manager' | 'member' | 'guest';

export type KhoTabId = 'repositories' | 'graph' | 'analysis' | 'processing';
export type AnalysisTabId = 'compare' | 'summarize' | 'classify' | 'versions';
export type AdminTabId = 'overview' | 'users' | 'permissions' | 'logs' | 'settings';

export interface RoleNavItem {
  id: string;
  to: string;
  label: string;
  icon: NavIconKey;
  /** Kiểm tra trạng thái active theo pathname + search */
  matchPath: string;
  matchQueryTab?: string;
  alsoMatchPaths?: string[];
}

export interface RoleAccentTheme {
  /** Nhãn con dấu ngắn cạnh avatar */
  sealText: string;
  /** Lớp màu con dấu cạnh avatar */
  sealClass: string;
  /** Thanh chỉ thị màu phụ cho mục active trên sidebar */
  railBarClass: string;
  /** Màu icon khi active */
  activeIconClass: string;
  /** Viền/nền nhấn nhẹ trên banner hoặc tiêu đề vai trò */
  subtleTintClass: string;
  /** Màu chữ nhấn phụ */
  accentTextClass: string;
}

export interface RoleCapabilitiesConfig {
  canAccessAdmin: boolean;
  canManageUsers: boolean;
  canManagePermissions: boolean;
  canViewSystemLogs: boolean;
  canManageSystemSettings: boolean;
  canRunEvalLab: boolean;
  canManageProcessing: boolean;
  canCreateRepoOrFolder: boolean;
  canUploadDocument: boolean;
  canEditDocument: boolean;
  canDeleteDocument: boolean;
  canRetryPipeline: boolean;
  canUseAiChat: boolean;
  canCompareAnalyze: boolean;
  canClassifyTopics: boolean;
  canUseNotebooks: boolean;
  canUsePersistentHistory: boolean;
  canUseKnowledgeGraph: boolean;
  canEditProfile: boolean;
  /** Giới hạn số câu hỏi AI mỗi ngày (null = không giới hạn) */
  dailyQuestionLimit: number | null;
}

export interface RoleDefinition {
  id: UserRole;
  label: string;
  shortLabel: string;
  groupName: string;
  description: string;
  dashboardKind: DashboardKind;
  accent: RoleAccentTheme;
  navItems: RoleNavItem[];
  allowedRoutes: string[];
  khoSubTabs: KhoTabId[];
  analysisTabs: AnalysisTabId[];
  adminTabs: AdminTabId[];
  capabilities: RoleCapabilitiesConfig;
  deniedContactHint: string;
}

export const ROLE_ORDER: UserRole[] = [
  'system_admin',
  'org_admin',
  'editor',
  'viewer',
  'guest',
];

export const ROLE_CONFIG: Record<UserRole, RoleDefinition> = {
  system_admin: {
    id: 'system_admin',
    label: 'Quản trị hệ thống',
    shortLabel: 'QT Hệ thống',
    groupName: 'Quản trị viên',
    description:
      'Toàn quyền quản trị hạ tầng, người dùng, phân quyền, nhật ký kiểm toán, kiểm tra độ chuẩn AI và cài đặt.',
    dashboardKind: 'admin',
    accent: {
      sealText: 'QUẢN TRỊ',
      sealClass:
        'border-seal-600/80 text-seal-700 bg-seal-50/90 dark:border-seal-400/75 dark:text-seal-300 dark:bg-seal-950/60',
      railBarClass: 'bg-seal-600 dark:bg-seal-400',
      activeIconClass: 'text-seal-600 dark:text-seal-400',
      subtleTintClass:
        'bg-seal-50/70 border-seal-600/30 dark:bg-seal-950/35 dark:border-seal-400/30',
      accentTextClass: 'text-seal-700 dark:text-seal-300',
    },
    navItems: [
      { id: 'home', to: '/app', label: 'Bảng điều khiển', icon: 'home', matchPath: '/app' },
      {
        id: 'repos',
        to: '/repositories',
        label: 'Kho hồ sơ',
        icon: 'repositories',
        matchPath: '/repositories',
        alsoMatchPaths: ['/graph', '/analysis', '/processing'],
      },
      { id: 'chat', to: '/chat', label: 'Hỏi đáp', icon: 'chat', matchPath: '/chat' },
      { id: 'search', to: '/search', label: 'Tìm kiếm', icon: 'search', matchPath: '/search' },
      { id: 'notebooks', to: '/notebooks', label: 'Sổ tay', icon: 'notebooks', matchPath: '/notebooks' },
      {
        id: 'users',
        to: '/admin?tab=users',
        label: 'Người dùng',
        icon: 'users',
        matchPath: '/admin',
        matchQueryTab: 'users',
      },
      {
        id: 'permissions',
        to: '/admin?tab=permissions',
        label: 'Phân quyền',
        icon: 'permissions',
        matchPath: '/admin',
        matchQueryTab: 'permissions',
      },
      {
        id: 'logs',
        to: '/admin?tab=logs',
        label: 'Nhật ký',
        icon: 'logs',
        matchPath: '/admin',
        matchQueryTab: 'logs',
      },
      {
        id: 'stats',
        to: '/admin?tab=overview',
        label: 'Thống kê',
        icon: 'stats',
        matchPath: '/admin',
        matchQueryTab: 'overview',
      },
      { id: 'eval', to: '/eval-lab', label: 'Kiểm tra AI', icon: 'eval', matchPath: '/eval-lab' },
      {
        id: 'settings',
        to: '/admin?tab=settings',
        label: 'Cài đặt',
        icon: 'settings',
        matchPath: '/admin',
        matchQueryTab: 'settings',
      },
    ],
    allowedRoutes: [
      '/app',
      '/repositories',
      '/processing',
      '/chat',
      '/notebooks',
      '/graph',
      '/search',
      '/analysis',
      '/eval-lab',
      '/admin',
      '/profile',
    ],
    khoSubTabs: ['repositories', 'graph', 'analysis', 'processing'],
    analysisTabs: ['compare', 'summarize', 'classify', 'versions'],
    adminTabs: ['overview', 'users', 'permissions', 'logs', 'settings'],
    capabilities: {
      canAccessAdmin: true,
      canManageUsers: true,
      canManagePermissions: true,
      canViewSystemLogs: true,
      canManageSystemSettings: true,
      canRunEvalLab: true,
      canManageProcessing: true,
      canCreateRepoOrFolder: true,
      canUploadDocument: true,
      canEditDocument: true,
      canDeleteDocument: true,
      canRetryPipeline: true,
      canUseAiChat: true,
      canCompareAnalyze: true,
      canClassifyTopics: true,
      canUseNotebooks: true,
      canUsePersistentHistory: true,
      canUseKnowledgeGraph: true,
      canEditProfile: true,
      dailyQuestionLimit: null,
    },
    deniedContactHint: 'Bạn đang ở quyền cao nhất của hệ thống.',
  },

  org_admin: {
    id: 'org_admin',
    label: 'Quản lý kho (Tổ chức)',
    shortLabel: 'Quản lý kho',
    groupName: 'Quản lý kho',
    description:
      'Quản lý tài liệu các kho trong tổ chức: tải lên, tạo thư mục, cập nhật phiên bản, duyệt OCR và kiểm tra chất lượng.',
    dashboardKind: 'manager',
    accent: {
      sealText: 'QL KHO',
      sealClass:
        'border-umber-600/80 text-umber-700 bg-umber-100/90 dark:border-umber-400/75 dark:text-umber-300 dark:bg-umber-900/50',
      railBarClass: 'bg-umber-600 dark:bg-umber-400',
      activeIconClass: 'text-umber-600 dark:text-umber-400',
      subtleTintClass:
        'bg-umber-100/60 border-umber-500/35 dark:bg-umber-900/30 dark:border-umber-400/30',
      accentTextClass: 'text-umber-700 dark:text-umber-300',
    },
    navItems: [
      { id: 'home', to: '/app', label: 'Công việc', icon: 'home', matchPath: '/app' },
      {
        id: 'repos',
        to: '/repositories',
        label: 'Kho hồ sơ',
        icon: 'repositories',
        matchPath: '/repositories',
        alsoMatchPaths: ['/graph'],
      },
      { id: 'processing', to: '/processing', label: 'Xử lý OCR', icon: 'processing', matchPath: '/processing' },
      { id: 'analysis', to: '/analysis', label: 'So sánh', icon: 'analysis', matchPath: '/analysis' },
      { id: 'chat', to: '/chat', label: 'Hỏi đáp', icon: 'chat', matchPath: '/chat' },
      { id: 'search', to: '/search', label: 'Tìm kiếm', icon: 'search', matchPath: '/search' },
      { id: 'notebooks', to: '/notebooks', label: 'Sổ tay', icon: 'notebooks', matchPath: '/notebooks' },
      { id: 'eval', to: '/eval-lab', label: 'Kiểm tra AI', icon: 'eval', matchPath: '/eval-lab' },
    ],
    allowedRoutes: [
      '/app',
      '/repositories',
      '/processing',
      '/chat',
      '/notebooks',
      '/graph',
      '/search',
      '/analysis',
      '/eval-lab',
      '/profile',
    ],
    khoSubTabs: ['repositories', 'graph', 'analysis', 'processing'],
    analysisTabs: ['compare', 'summarize', 'classify', 'versions'],
    adminTabs: [],
    capabilities: {
      canAccessAdmin: false,
      canManageUsers: false,
      canManagePermissions: false,
      canViewSystemLogs: false,
      canManageSystemSettings: false,
      canRunEvalLab: true,
      canManageProcessing: true,
      canCreateRepoOrFolder: true,
      canUploadDocument: true,
      canEditDocument: true,
      canDeleteDocument: true,
      canRetryPipeline: true,
      canUseAiChat: true,
      canCompareAnalyze: true,
      canClassifyTopics: true,
      canUseNotebooks: true,
      canUsePersistentHistory: true,
      canUseKnowledgeGraph: true,
      canEditProfile: true,
      dailyQuestionLimit: null,
    },
    deniedContactHint:
      'Khu vực quản trị người dùng, phân quyền và cài đặt chỉ dành cho Quản trị hệ thống. Liên hệ Trung tâm CNTT (vinh.nc@utech.edu.vn) để đề nghị cấp quyền.',
  },

  editor: {
    id: 'editor',
    label: 'Biên tập viên',
    shortLabel: 'Biên tập viên',
    groupName: 'Quản lý kho / Biên tập viên',
    description:
      'Quản lý tài liệu trong kho được giao: tải lên, tạo thư mục, cập nhật phiên bản, gán chủ đề và hiệu đính OCR.',
    dashboardKind: 'manager',
    accent: {
      sealText: 'BIÊN TẬP',
      sealClass:
        'border-slateink-600/80 text-slateink-700 bg-slateink-100/90 dark:border-slateink-400/75 dark:text-slateink-300 dark:bg-slateink-900/60',
      railBarClass: 'bg-slateink-600 dark:bg-slateink-400',
      activeIconClass: 'text-slateink-600 dark:text-slateink-300',
      subtleTintClass:
        'bg-slateink-100/65 border-slateink-500/35 dark:bg-slateink-900/35 dark:border-slateink-400/30',
      accentTextClass: 'text-slateink-700 dark:text-slateink-300',
    },
    navItems: [
      { id: 'home', to: '/app', label: 'Công việc', icon: 'home', matchPath: '/app' },
      {
        id: 'repos',
        to: '/repositories',
        label: 'Kho phụ trách',
        icon: 'repositories',
        matchPath: '/repositories',
        alsoMatchPaths: ['/graph'],
      },
      { id: 'processing', to: '/processing', label: 'Hàng đợi OCR', icon: 'processing', matchPath: '/processing' },
      { id: 'analysis', to: '/analysis', label: 'So sánh & Nhãn', icon: 'analysis', matchPath: '/analysis' },
      { id: 'chat', to: '/chat', label: 'Hỏi đáp', icon: 'chat', matchPath: '/chat' },
      { id: 'search', to: '/search', label: 'Tìm kiếm', icon: 'search', matchPath: '/search' },
      { id: 'notebooks', to: '/notebooks', label: 'Sổ tay', icon: 'notebooks', matchPath: '/notebooks' },
    ],
    allowedRoutes: [
      '/app',
      '/repositories',
      '/processing',
      '/chat',
      '/notebooks',
      '/graph',
      '/search',
      '/analysis',
      '/profile',
    ],
    khoSubTabs: ['repositories', 'graph', 'analysis', 'processing'],
    analysisTabs: ['compare', 'summarize', 'classify', 'versions'],
    adminTabs: [],
    capabilities: {
      canAccessAdmin: false,
      canManageUsers: false,
      canManagePermissions: false,
      canViewSystemLogs: false,
      canManageSystemSettings: false,
      canRunEvalLab: false,
      canManageProcessing: true,
      canCreateRepoOrFolder: true,
      canUploadDocument: true,
      canEditDocument: true,
      canDeleteDocument: false,
      canRetryPipeline: true,
      canUseAiChat: true,
      canCompareAnalyze: true,
      canClassifyTopics: true,
      canUseNotebooks: true,
      canUsePersistentHistory: true,
      canUseKnowledgeGraph: true,
      canEditProfile: true,
      dailyQuestionLimit: null,
    },
    deniedContactHint:
      'Vai trò Biên tập viên không có quyền truy cập trang Quản trị hệ thống hoặc Kiểm tra độ chuẩn AI. Vui lòng gửi yêu cầu tới Quản trị viên để được nâng quyền.',
  },

  viewer: {
    id: 'viewer',
    label: 'Thành viên',
    shortLabel: 'Thành viên',
    groupName: 'Thành viên',
    description:
      'Tra cứu thông minh, hỏi đáp có dẫn nguồn, xem tài liệu được cấp quyền và quản lý sổ tay cá nhân.',
    dashboardKind: 'member',
    accent: {
      sealText: 'THÀNH VIÊN',
      sealClass:
        'border-ink-600/70 text-ink-800 bg-paper-200/90 dark:border-paper-300/60 dark:text-paper-100 dark:bg-night-850',
      railBarClass: 'bg-ink-800 dark:bg-paper-200',
      activeIconClass: 'text-ink-900 dark:text-paper-100',
      subtleTintClass:
        'bg-paper-200/70 border-paper-400/70 dark:bg-night-850/70 dark:border-night-700',
      accentTextClass: 'text-ink-800 dark:text-paper-200',
    },
    navItems: [
      { id: 'home', to: '/app', label: 'Trang chủ', icon: 'home', matchPath: '/app' },
      { id: 'chat', to: '/chat', label: 'Hỏi đáp', icon: 'chat', matchPath: '/chat' },
      { id: 'search', to: '/search', label: 'Tìm kiếm', icon: 'search', matchPath: '/search' },
      {
        id: 'repos',
        to: '/repositories',
        label: 'Kho tài liệu',
        icon: 'repositories',
        matchPath: '/repositories',
        alsoMatchPaths: ['/graph', '/analysis'],
      },
      { id: 'notebooks', to: '/notebooks', label: 'Sổ tay của tôi', icon: 'notebooks', matchPath: '/notebooks' },
    ],
    allowedRoutes: [
      '/app',
      '/chat',
      '/search',
      '/repositories',
      '/graph',
      '/analysis',
      '/notebooks',
      '/profile',
    ],
    khoSubTabs: ['repositories', 'graph', 'analysis'],
    analysisTabs: ['compare', 'summarize', 'versions'],
    adminTabs: [],
    capabilities: {
      canAccessAdmin: false,
      canManageUsers: false,
      canManagePermissions: false,
      canViewSystemLogs: false,
      canManageSystemSettings: false,
      canRunEvalLab: false,
      canManageProcessing: false,
      canCreateRepoOrFolder: false,
      canUploadDocument: false,
      canEditDocument: false,
      canDeleteDocument: false,
      canRetryPipeline: false,
      canUseAiChat: true,
      canCompareAnalyze: true,
      canClassifyTopics: false,
      canUseNotebooks: true,
      canUsePersistentHistory: true,
      canUseKnowledgeGraph: true,
      canEditProfile: true,
      dailyQuestionLimit: null,
    },
    deniedContactHint:
      'Tài khoản Thành viên hoạt động ở chế độ đọc và tra cứu. Để tải tài liệu, xử lý OCR hoặc quản trị, hãy liên hệ Trưởng đơn vị hoặc Quản trị hệ thống.',
  },

  guest: {
    id: 'guest',
    label: 'Khách',
    shortLabel: 'Khách',
    groupName: 'Người xem / Khách',
    description:
      'Chế độ chỉ đọc tối giản trên các văn bản công khai, giới hạn 5 câu hỏi AI mỗi ngày, không lưu sổ tay hoặc lịch sử lâu dài.',
    dashboardKind: 'guest',
    accent: {
      sealText: 'KHÁCH',
      sealClass:
        'border-ink-400/80 border-dashed text-ink-600 bg-paper-50 dark:border-night-500 dark:text-night-300 dark:bg-night-900',
      railBarClass: 'bg-ink-500 dark:bg-night-400',
      activeIconClass: 'text-ink-700 dark:text-night-300',
      subtleTintClass:
        'bg-paper-50 border-dashed border-paper-400 dark:bg-night-900 dark:border-night-700',
      accentTextClass: 'text-ink-600 dark:text-night-300',
    },
    navItems: [
      { id: 'home', to: '/app', label: 'Trang chủ', icon: 'home', matchPath: '/app' },
      { id: 'chat', to: '/chat', label: 'Hỏi đáp', icon: 'chat', matchPath: '/chat' },
      { id: 'search', to: '/search', label: 'Tìm kiếm', icon: 'search', matchPath: '/search' },
    ],
    allowedRoutes: ['/app', '/chat', '/search', '/repositories'],
    khoSubTabs: ['repositories'],
    analysisTabs: [],
    adminTabs: [],
    capabilities: {
      canAccessAdmin: false,
      canManageUsers: false,
      canManagePermissions: false,
      canViewSystemLogs: false,
      canManageSystemSettings: false,
      canRunEvalLab: false,
      canManageProcessing: false,
      canCreateRepoOrFolder: false,
      canUploadDocument: false,
      canEditDocument: false,
      canDeleteDocument: false,
      canRetryPipeline: false,
      canUseAiChat: true,
      canCompareAnalyze: false,
      canClassifyTopics: false,
      canUseNotebooks: false,
      canUsePersistentHistory: false,
      canUseKnowledgeGraph: false,
      canEditProfile: false,
      dailyQuestionLimit: 5,
    },
    deniedContactHint:
      'Bạn đang xem với tư cách Khách. Đăng nhập bằng tài khoản tổ chức để mở Sổ tay tri thức, lịch sử hỏi đáp, đồ thị và không giới hạn câu hỏi.',
  },
};

export const GUEST_USER_TEMPLATE: User = {
  id: 'u-guest',
  fullName: 'Khách tham quan',
  email: 'khach@congkhai.utech.edu.vn',
  role: 'guest',
  organizationId: 'org-1',
  department: 'Truy cập công khai',
  position: 'Khách',
  phone: '---',
  avatarInitials: 'KH',
  avatarColor: 'bg-ink-500',
  status: 'active',
  createdAt: '2026-01-01T00:00:00Z',
  lastActiveAt: '2026-12-09T00:00:00Z',
};

export function getRoleConfig(role: UserRole): RoleDefinition {
  return ROLE_CONFIG[role] ?? ROLE_CONFIG.viewer;
}

/**
 * Kiểm tra đường dẫn hiện tại có được phép truy cập theo ROLE_CONFIG hay không.
 */
export function canAccessRoute(role: UserRole, pathname: string): boolean {
  const cfg = getRoleConfig(role);
  const normalized = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
  return cfg.allowedRoutes.some((allowed) => {
    if (allowed === '/app') return normalized === '/app';
    return normalized === allowed || normalized.startsWith(`${allowed}/`);
  });
}

/**
 * Chuẩn hóa đường dẫn chuyển hướng sau khi đăng nhập (ngăn open-redirect và vòng lặp auth).
 */
export function resolvePostLoginRedirect(rawRedirect?: string | null): string {
  if (!rawRedirect) return '/app';
  const trimmed = rawRedirect.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) return '/app';
  const blockedPrefixes = [
    '/dang-nhap',
    '/dang-ky',
    '/quen-mat-khau',
    '/login',
    '/register',
    '/forgot-password',
  ];
  if (trimmed === '/' || blockedPrefixes.some((p) => trimmed === p || trimmed.startsWith(`${p}?`) || trimmed.startsWith(`${p}/`))) {
    return '/app';
  }
  return trimmed;
}

/**
 * Kiểm tra navItem trong ROLE_CONFIG có đang active với location hiện tại không.
 */
export function isRoleNavItemActive(item: RoleNavItem, pathname: string, search: string): boolean {
  const params = new URLSearchParams(search);
  const currentTab = params.get('tab') ?? 'overview';

  if (item.matchPath === '/app') {
    return pathname === '/app' || pathname === '/app/';
  }

  if (item.matchQueryTab) {
    return pathname === item.matchPath && currentTab === item.matchQueryTab;
  }

  if (pathname === item.matchPath || pathname.startsWith(`${item.matchPath}/`)) {
    return true;
  }

  if (item.alsoMatchPaths) {
    return item.alsoMatchPaths.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  }

  return false;
}

/**
 * Tên hiển thị thân thiện cho đường dẫn bị chặn (hiển thị trên trang Không đủ quyền).
 */
export function getRouteDisplayName(pathname: string): string {
  if (pathname.startsWith('/admin')) return 'Quản trị hệ thống';
  if (pathname.startsWith('/eval-lab')) return 'Kiểm tra độ chuẩn AI';
  if (pathname.startsWith('/processing')) return 'Hàng đợi xử lý & OCR';
  if (pathname.startsWith('/notebooks')) return 'Sổ tay tri thức';
  if (pathname.startsWith('/graph')) return 'Đồ thị tri thức';
  if (pathname.startsWith('/analysis')) return 'So sánh & Phân loại văn bản';
  if (pathname.startsWith('/profile')) return 'Hồ sơ cá nhân';
  if (pathname.startsWith('/repositories')) return 'Kho tài liệu';
  return 'Khu vực này';
}

/* ==================== GIỚI HẠN CÂU HỎI KHÁCH THEO NGÀY ==================== */
const GUEST_QUOTA_KEY = 'ai-kh-guest-daily-quota-v1';

export interface GuestDailyQuota {
  date: string;
  used: number;
  limit: number;
}

export function getTodayDateKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function getGuestDailyQuota(limit = 5): GuestDailyQuota {
  const today = getTodayDateKey();
  if (typeof window === 'undefined') {
    return { date: today, used: 0, limit };
  }
  try {
    const raw = localStorage.getItem(GUEST_QUOTA_KEY);
    if (!raw) return { date: today, used: 0, limit };
    const parsed = JSON.parse(raw) as { date?: string; used?: number };
    if (parsed.date !== today) {
      return { date: today, used: 0, limit };
    }
    return { date: today, used: Math.max(0, Number(parsed.used) || 0), limit };
  } catch {
    return { date: today, used: 0, limit };
  }
}

export function incrementGuestDailyQuota(limit = 5): GuestDailyQuota {
  const current = getGuestDailyQuota(limit);
  const next: GuestDailyQuota = {
    date: current.date,
    used: current.used + 1,
    limit,
  };
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(GUEST_QUOTA_KEY, JSON.stringify({ date: next.date, used: next.used }));
    } catch {
      // ignore
    }
  }
  return next;
}
