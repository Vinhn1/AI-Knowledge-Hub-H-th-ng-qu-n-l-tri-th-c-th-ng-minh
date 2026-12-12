import type { User, UserRole } from '../types/entities';
import { MOCK_USERS } from '../data/mockCoreData';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Service giả lập API xác thực FastAPI: /api/v1/auth/*
 */
const CREDS_KEY = 'ai-kh-auth-creds-v1';

function loadCreds(): Record<string, string> {
  const defaults: Record<string, string> = {};
  MOCK_USERS.forEach((u) => {
    defaults[u.email.toLowerCase()] = '123456';
  });
  if (typeof window === 'undefined') return defaults;
  try {
    const raw = localStorage.getItem(CREDS_KEY);
    if (!raw) return defaults;
    return { ...defaults, ...(JSON.parse(raw) as Record<string, string>) };
  } catch {
    return defaults;
  }
}

function saveCreds(creds: Record<string, string>) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(CREDS_KEY, JSON.stringify(creds));
  } catch {
    // ignore
  }
}

export const authService = {
  async login(
    email: string,
    password: string,
    usersPool: User[] = MOCK_USERS
  ): Promise<{ user: User; token: string }> {
    await delay(280);
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password.trim()) {
      throw new Error('Vui lòng nhập đầy đủ email và mật khẩu.');
    }
    const found = usersPool.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (!found) {
      throw new Error('Email hoặc mật khẩu không đúng.');
    }
    if (found.status === 'locked') {
      throw new Error('Tài khoản của bạn hiện đang bị khóa. Vui lòng liên hệ Quản trị hệ thống.');
    }
    const creds = loadCreds();
    const expected = creds[normalizedEmail] ?? '123456';
    if (password !== expected) {
      throw new Error('Email hoặc mật khẩu không đúng.');
    }
    return { user: found, token: `session-${found.id}-${Date.now()}` };
  },

  async register(
    payload: {
      fullName: string;
      email: string;
      department?: string;
      password: string;
    },
    usersPool: User[] = MOCK_USERS
  ): Promise<{ user: User; token: string }> {
    await delay(260);
    const normalizedEmail = payload.email.trim().toLowerCase();
    if (!payload.fullName.trim() || !normalizedEmail || payload.password.length < 6) {
      throw new Error('Thông tin đăng ký chưa hợp lệ. Mật khẩu tối thiểu 6 ký tự.');
    }
    if (usersPool.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      throw new Error('Email này đã được đăng ký trong hệ thống.');
    }
    const initials = payload.fullName
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(-2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('');

    const newUser: User = {
      id: `u-${Date.now()}`,
      fullName: payload.fullName.trim(),
      email: payload.email.trim(),
      role: 'viewer',
      isPlatformAdmin: false,
      organizationId: '',
      department: payload.department?.trim() || 'Không gian cá nhân',
      position: 'Thành viên',
      phone: '',
      avatarInitials: initials || 'TV',
      avatarColor: 'bg-ink-800',
      status: 'active',
      createdAt: new Date().toISOString(),
      lastActiveAt: new Date().toISOString(),
    };
    const creds = loadCreds();
    creds[normalizedEmail] = payload.password;
    saveCreds(creds);
    return { user: newUser, token: `session-${newUser.id}` };
  },

  async requestPasswordReset(email: string): Promise<{ message: string }> {
    await delay(300);
    if (!email.includes('@')) {
      throw new Error('Địa chỉ email không hợp lệ.');
    }
    return {
      message: `Liên kết đặt lại mật khẩu đã được gửi tới ${email}. Vui lòng kiểm tra hộp thư trong vòng 15 phút.`,
    };
  },

  async updateProfile(user: User, patch: Partial<User>): Promise<User> {
    await delay(220);
    return { ...user, ...patch };
  },

  async changePassword(email: string, currentPassword: string, newPassword: string): Promise<void> {
    await delay(260);
    if (!currentPassword) {
      throw new Error('Vui lòng nhập mật khẩu hiện tại.');
    }
    const normalizedEmail = email.trim().toLowerCase();
    const creds = loadCreds();
    const expected = creds[normalizedEmail] ?? '123456';
    if (currentPassword !== expected) {
      throw new Error('Mật khẩu hiện tại không chính xác.');
    }
    if (newPassword.length < 6) {
      throw new Error('Mật khẩu mới phải có tối thiểu 6 ký tự.');
    }
    creds[normalizedEmail] = newPassword;
    saveCreds(creds);
  },

  async switchDemoRole(currentUser: User, role: UserRole): Promise<User> {
    await delay(100);
    return { ...currentUser, role };
  },
};
