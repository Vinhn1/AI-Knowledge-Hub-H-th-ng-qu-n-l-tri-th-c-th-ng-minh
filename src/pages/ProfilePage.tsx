import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  Building2,
  Check,
  ImagePlus,
  KeyRound,
  LogOut,
  Plus,
  RotateCcw,
  Save,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { useWorkspaceScope } from '../hooks/useWorkspaceScope';
import { authService } from '../services/authService';
import { buildWorkspacePath, WORKSPACE_ROLE_META } from '../utils/workspaceScope';

const AVATAR_COLORS = [
  { id: 'bg-ink-800', label: 'Mực than' },
  { id: 'bg-seal-600', label: 'Đỏ son' },
  { id: 'bg-slateink-700', label: 'Xanh mực' },
  { id: 'bg-umber-600', label: 'Nâu đất' },
];

export function ProfilePage() {
  const navigate = useNavigate();
  const currentUser = useAppStore((s) => s.currentUser);
  const updateCurrentUser = useAppStore((s) => s.updateCurrentUser);
  const switchWorkspace = useAppStore((s) => s.switchWorkspace);
  const leaveOrganizationWorkspace = useAppStore((s) => s.leaveOrganizationWorkspace);
  const setCreateOrgModalOpen = useAppStore((s) => s.setCreateOrgModalOpen);
  const setJoinWorkspaceModalOpen = useAppStore((s) => s.setJoinWorkspaceModalOpen);
  const resetDemoData = useAppStore((s) => s.resetDemoData);
  const pushToast = useAppStore((s) => s.pushToast);

  const { userWorkspaces, activeWorkspaceId } = useWorkspaceScope();

  const [fullName, setFullName] = useState(currentUser.fullName);
  const [department, setDepartment] = useState(currentUser.department);
  const [position, setPosition] = useState(currentUser.position);
  const [phone, setPhone] = useState(currentUser.phone);
  const [avatarColor, setAvatarColor] = useState(currentUser.avatarColor);
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(currentUser.avatarUrl);
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [confirmLeaveWsId, setConfirmLeaveWsId] = useState<string | null>(null);
  const [leaveError, setLeaveError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      pushToast({ variant: 'error', title: 'Vui lòng chọn tệp hình ảnh (PNG, JPG, WebP)' });
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      pushToast({ variant: 'error', title: 'Ảnh đại diện vượt quá giới hạn 2 MB' });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatarUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      pushToast({ variant: 'error', title: 'Họ tên không được để trống' });
      return;
    }
    setSavingProfile(true);
    try {
      const initials = fullName
        .trim()
        .split(' ')
        .filter(Boolean)
        .slice(-2)
        .map((s) => s[0]?.toUpperCase() ?? '')
        .join('');
      const updated = await authService.updateProfile(currentUser, {
        fullName: fullName.trim(),
        department: department.trim(),
        position: position.trim(),
        phone: phone.trim(),
        avatarColor,
        avatarUrl,
        avatarInitials: initials || currentUser.avatarInitials,
      });
      updateCurrentUser(updated);
      pushToast({ variant: 'success', title: 'Đã lưu hồ sơ' });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    if (newPassword !== confirmPassword) {
      setPasswordError('Mật khẩu xác nhận không khớp.');
      return;
    }
    setSavingPassword(true);
    try {
      await authService.changePassword(currentUser.email, currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      pushToast({ variant: 'success', title: 'Đã đổi mật khẩu' });
    } catch (err) {
      setPasswordError(err instanceof Error ? err.message : 'Không thể đổi mật khẩu.');
    } finally {
      setSavingPassword(false);
    }
  };

  const handleOpenWorkspace = (wsId: string) => {
    switchWorkspace(wsId);
    navigate(buildWorkspacePath(wsId));
  };

  const handleConfirmLeave = (wsId: string) => {
    setLeaveError(null);
    const res = leaveOrganizationWorkspace(wsId);
    if (!res.ok) {
      setLeaveError(res.error ?? 'Không thể rời tổ chức.');
      return;
    }
    setConfirmLeaveWsId(null);
    const nextWsId = useAppStore.getState().activeWorkspaceId;
    if (activeWorkspaceId === wsId) {
      navigate(buildWorkspacePath(nextWsId));
    }
  };

  const handleResetDemo = () => {
    resetDemoData();
    const nextWsId = useAppStore.getState().activeWorkspaceId;
    navigate(buildWorkspacePath(nextWsId));
  };

  return (
    <div className="max-w-3xl mx-auto px-5 sm:px-8 py-6 space-y-8">
      {/* Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-paper-300 dark:border-night-800">
        <div className="flex items-center gap-4">
          <div
            className={`w-14 h-14 rounded-md overflow-hidden ${avatarColor} text-paper-50 text-lg font-display font-semibold flex items-center justify-center shrink-0`}
          >
            {avatarUrl ? (
              <img src={avatarUrl} alt={currentUser.fullName} className="w-full h-full object-cover" />
            ) : (
              currentUser.avatarInitials
            )}
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold text-ink-900 dark:text-paper-100">
              {currentUser.fullName}
            </h2>
            <p className="text-xs text-ink-500 dark:text-night-400">
              {currentUser.email}
              {currentUser.isPlatformAdmin ? ' · Quản trị hệ thống' : ''}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleAvatarFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-paper-300 dark:border-night-700 text-xs text-ink-700 dark:text-paper-200 hover:bg-paper-200/70 dark:hover:bg-night-850 cursor-pointer"
          >
            <ImagePlus className="w-3.5 h-3.5" />
            <span>Tải ảnh</span>
          </button>
          {avatarUrl && (
            <button
              type="button"
              onClick={() => setAvatarUrl(undefined)}
              aria-label="Xóa ảnh đại diện"
              className="inline-flex items-center gap-1 px-2 py-1.5 rounded-md text-xs text-seal-600 dark:text-seal-400 hover:bg-seal-50 dark:hover:bg-seal-950/40 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Gỡ ảnh</span>
            </button>
          )}
          <div className="flex items-center gap-2 pl-1">
            {AVATAR_COLORS.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-label={c.label}
                onClick={() => setAvatarColor(c.id)}
                className={`w-6 h-6 rounded-full ${c.id} text-paper-50 flex items-center justify-center cursor-pointer`}
              >
                {avatarColor === c.id && <Check className="w-3 h-3" />}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Không gian làm việc đã tham gia */}
      <section className="space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-semibold text-ink-900 dark:text-paper-100">
              Không gian làm việc đã tham gia ({userWorkspaces.length})
            </h3>
            <p className="text-xs text-ink-500 dark:text-night-400 mt-0.5">
              Vai trò được gán riêng trong từng tổ chức; không gian cá nhân luôn thuộc toàn quyền của bạn.
            </p>
          </div>
          {currentUser.role !== 'guest' && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setJoinWorkspaceModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-paper-300 dark:border-night-700 text-xs font-medium text-ink-700 dark:text-paper-200 hover:bg-paper-200/70 dark:hover:bg-night-850 cursor-pointer"
              >
                <KeyRound className="w-3.5 h-3.5" />
                Mã mời
              </button>
              <button
                type="button"
                onClick={() => setCreateOrgModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-ink-900 dark:bg-paper-100 text-paper-50 dark:text-night-950 text-xs font-medium hover:bg-ink-800 dark:hover:bg-paper-200 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Tạo tổ chức
              </button>
            </div>
          )}
        </div>

        {leaveError && (
          <div className="p-3 rounded-md bg-seal-50 dark:bg-seal-950/40 border border-seal-600/40 text-xs text-seal-700 dark:text-seal-300">
            {leaveError}
          </div>
        )}

        <div className="bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-800 rounded-md divide-y divide-paper-200 dark:divide-night-800">
          {userWorkspaces.map(({ workspace, role }) => {
            const isPersonal = workspace.type === 'personal';
            const isActive = workspace.id === activeWorkspaceId;
            const roleInfo = WORKSPACE_ROLE_META[role];
            const isConfirming = confirmLeaveWsId === workspace.id;

            return (
              <div
                key={workspace.id}
                className="px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-md flex items-center justify-center shrink-0 border ${
                      isPersonal
                        ? 'bg-umber-50 dark:bg-umber-950/30 border-umber-500/40 text-umber-700 dark:text-umber-300'
                        : 'bg-paper-100 dark:bg-night-850 border-paper-300 dark:border-night-700 text-seal-700 dark:text-seal-300'
                    }`}
                  >
                    {isPersonal ? <UserIcon className="w-4 h-4" /> : <Building2 className="w-4 h-4" />}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-ink-900 dark:text-paper-100 truncate">
                        {workspace.name}
                      </p>
                      <span className="font-mono text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded-[2px] border border-paper-300 dark:border-night-700 text-ink-600 dark:text-night-300">
                        {isPersonal ? 'Cá nhân' : 'Tổ chức'}
                      </span>
                      {isActive && (
                        <span className="font-mono text-[10px] uppercase tracking-wider text-seal-700 dark:text-seal-300 font-semibold">
                          Đang mở
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-ink-500 dark:text-night-400 mt-0.5">
                      Vai trò: <span className="font-medium text-ink-700 dark:text-paper-200">{roleInfo.label}</span>
                      {isPersonal ? ' · Không thể rời khỏi không gian cá nhân' : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleOpenWorkspace(workspace.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-paper-300 dark:border-night-700 text-xs font-medium text-ink-800 dark:text-paper-100 hover:bg-paper-200/70 dark:hover:bg-night-850 cursor-pointer"
                  >
                    Mở
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>

                  {!isPersonal && !isConfirming && (
                    <button
                      type="button"
                      onClick={() => {
                        setLeaveError(null);
                        setConfirmLeaveWsId(workspace.id);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-seal-600/40 text-xs font-medium text-seal-700 dark:text-seal-300 hover:bg-seal-50 dark:hover:bg-seal-950/40 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Rời tổ chức
                    </button>
                  )}

                  {!isPersonal && isConfirming && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleConfirmLeave(workspace.id)}
                        className="px-2.5 py-1.5 rounded-md bg-seal-600 hover:bg-seal-700 text-paper-50 text-xs font-medium cursor-pointer"
                      >
                        Xác nhận rời
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmLeaveWsId(null)}
                        className="px-2 py-1.5 rounded-md text-xs text-ink-500 hover:text-ink-900 dark:hover:text-paper-100 cursor-pointer"
                      >
                        Hủy
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Two stacked/side forms */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pt-2 border-t border-paper-300 dark:border-night-800">
        <form onSubmit={handleSaveProfile} className="md:col-span-7 space-y-4">
          <h3 className="font-display text-base font-semibold text-ink-900 dark:text-paper-100">
            Thông tin cá nhân
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
            <div className="sm:col-span-2">
              <label htmlFor="pf-name" className="block text-ink-600 dark:text-night-300 mb-1">
                Họ tên
              </label>
              <input
                id="pf-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-900 text-ink-900 dark:text-paper-100"
              />
            </div>

            <div>
              <label htmlFor="pf-dept" className="block text-ink-600 dark:text-night-300 mb-1">
                Đơn vị
              </label>
              <input
                id="pf-dept"
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-900 text-ink-900 dark:text-paper-100"
              />
            </div>

            <div>
              <label htmlFor="pf-pos" className="block text-ink-600 dark:text-night-300 mb-1">
                Chức vụ
              </label>
              <input
                id="pf-pos"
                type="text"
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-900 text-ink-900 dark:text-paper-100"
              />
            </div>

            <div>
              <label htmlFor="pf-phone" className="block text-ink-600 dark:text-night-300 mb-1">
                Điện thoại
              </label>
              <input
                id="pf-phone"
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-900 text-ink-900 dark:text-paper-100"
              />
            </div>

            <div>
              <label className="block text-ink-600 dark:text-night-300 mb-1">Email</label>
              <input
                type="email"
                disabled
                value={currentUser.email}
                className="w-full px-3 py-2 rounded-md border border-paper-200 dark:border-night-800 bg-paper-200/50 dark:bg-night-850 text-ink-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-medium bg-seal-600 text-paper-50 hover:bg-seal-700 disabled:opacity-60 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{savingProfile ? 'Đang lưu...' : 'Lưu thay đổi'}</span>
          </button>
        </form>

        <form onSubmit={handleChangePassword} className="md:col-span-5 space-y-3.5 text-xs">
          <h3 className="font-display text-base font-semibold text-ink-900 dark:text-paper-100">
            Đổi mật khẩu
          </h3>

          {passwordError && <p className="text-seal-600 dark:text-seal-400">{passwordError}</p>}

          <div>
            <label htmlFor="pw-curr" className="block text-ink-600 dark:text-night-300 mb-1">
              Mật khẩu hiện tại
            </label>
            <input
              id="pw-curr"
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-900"
            />
          </div>

          <div>
            <label htmlFor="pw-new" className="block text-ink-600 dark:text-night-300 mb-1">
              Mật khẩu mới
            </label>
            <input
              id="pw-new"
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-900"
            />
          </div>

          <div>
            <label htmlFor="pw-confirm" className="block text-ink-600 dark:text-night-300 mb-1">
              Xác nhận
            </label>
            <input
              id="pw-confirm"
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-900"
            />
          </div>

          <button
            type="submit"
            disabled={savingPassword}
            className="px-4 py-2 rounded-md text-xs font-medium border border-paper-300 dark:border-night-700 text-ink-900 dark:text-paper-100 hover:bg-paper-200/70 dark:hover:bg-night-850 disabled:opacity-60 cursor-pointer"
          >
            {savingPassword ? 'Đang đổi...' : 'Cập nhật'}
          </button>
        </form>
      </div>

      {/* Khôi phục dữ liệu mẫu & Giới thiệu hệ thống */}
      <section className="pt-6 border-t border-paper-300 dark:border-night-800 space-y-4">
        <div className="p-4 rounded-md bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-sm font-semibold text-ink-900 dark:text-paper-100">
              Dữ liệu trình diễn lưu cục bộ
            </h3>
            <p className="text-xs text-ink-500 dark:text-night-400 mt-0.5">
              Xóa mọi tài khoản, tổ chức và tài liệu đã thêm trên trình duyệt để trở về bộ dữ liệu mẫu ban đầu.
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetDemo}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-md border border-seal-600/50 text-xs font-medium text-seal-700 dark:text-seal-300 hover:bg-seal-50 dark:hover:bg-seal-950/40 cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Khôi phục dữ liệu mẫu
          </button>
        </div>

        <div className="p-5 rounded-md bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-paper-200 dark:border-night-800">
            <h3 className="font-display text-base font-semibold text-ink-900 dark:text-paper-100">
              Giới thiệu hệ thống
            </h3>
            <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] px-2 py-0.5 rounded-[2px] border border-seal-600/50 text-seal-700 dark:text-seal-300">
              AI·KH · 2026
            </span>
          </div>
          <dl className="grid grid-cols-1 sm:grid-cols-12 gap-y-2.5 gap-x-4 text-xs">
            <dt className="sm:col-span-3 font-medium text-ink-500 dark:text-night-400">
              Tên sản phẩm
            </dt>
            <dd className="sm:col-span-9 font-semibold text-ink-900 dark:text-paper-100">
              AI Knowledge Hub — Hệ thống quản lý tri thức thông minh
            </dd>
            <dt className="sm:col-span-3 font-medium text-ink-500 dark:text-night-400">
              Tên đề tài
            </dt>
            <dd className="sm:col-span-9 text-ink-800 dark:text-paper-200 leading-relaxed">
              Xây dựng website quản lý, tra cứu và khai thác tài liệu thông minh ứng dụng trí tuệ nhân tạo
            </dd>
          </dl>
        </div>
      </section>
    </div>
  );
}
