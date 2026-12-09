import type { Permission, SystemSettings, User, UserRole } from '../types/entities';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Service giả lập API quản trị hệ thống FastAPI: /api/v1/admin/*
 */
export const adminService = {
  async inviteUser(payload: {
    fullName: string;
    email: string;
    department: string;
    position: string;
    role: UserRole;
  }): Promise<User> {
    await delay(300);
    if (!payload.fullName.trim() || !payload.email.includes('@')) {
      throw new Error('Vui lòng nhập họ tên và địa chỉ email hợp lệ.');
    }
    const initials = payload.fullName
      .trim()
      .split(' ')
      .filter(Boolean)
      .slice(-2)
      .map((s) => s[0]?.toUpperCase() ?? '')
      .join('');
    return {
      id: `u-${Date.now()}`,
      fullName: payload.fullName.trim(),
      email: payload.email.trim(),
      role: payload.role,
      organizationId: 'org-1',
      department: payload.department.trim() || 'Phòng Đào tạo Đại học',
      position: payload.position.trim() || 'Chuyên viên',
      phone: '0900 123 456',
      avatarInitials: initials || 'NV',
      avatarColor: 'bg-ink-800',
      status: 'active',
      createdAt: new Date().toISOString(),
      lastActiveAt: 'Vừa được mời',
    };
  },

  async saveSettings(settings: SystemSettings): Promise<SystemSettings> {
    await delay(280);
    return { ...settings };
  },

  async createPermissionRule(rule: Omit<Permission, 'id' | 'updatedAt'>): Promise<Permission> {
    await delay(200);
    return {
      ...rule,
      id: `perm-${Date.now()}`,
      updatedAt: new Date().toISOString().slice(0, 10),
    };
  },
};
