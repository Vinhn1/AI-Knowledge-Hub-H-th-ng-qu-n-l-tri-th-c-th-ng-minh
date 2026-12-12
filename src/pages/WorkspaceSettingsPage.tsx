import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  Building2,
  Check,
  Copy,
  HardDrive,
  Mail,
  Settings,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { useWorkspaceScope } from '../hooks/useWorkspaceScope';
import {
  buildWorkspacePath,
  ORG_CATEGORY_LABELS,
  WORKSPACE_ACCENT_STYLES,
  WORKSPACE_ROLE_META,
} from '../utils/workspaceScope';
import type {
  OrganizationCategory,
  RepositoryVisibilityMode,
  WorkspaceRole,
} from '../types/entities';
import { WorkspaceHeader } from '../components/ui/ArchivalPrimitives';

type SettingsTab = 'general' | 'members' | 'invites' | 'storage' | 'logs' | 'danger';

export function WorkspaceSettingsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const currentUser = useAppStore((s) => s.currentUser);
  const users = useAppStore((s) => s.users);
  const workspaceMembers = useAppStore((s) => s.workspaceMembers);
  const workspaceInvitations = useAppStore((s) => s.workspaceInvitations);
  const workspaceJoinRequests = useAppStore((s) => s.workspaceJoinRequests);
  const updateWorkspace = useAppStore((s) => s.updateWorkspace);
  const inviteMemberToWorkspace = useAppStore((s) => s.inviteMemberToWorkspace);
  const revokeWorkspaceInvitation = useAppStore((s) => s.revokeWorkspaceInvitation);
  const updateWorkspaceMemberRole = useAppStore((s) => s.updateWorkspaceMemberRole);
  const removeWorkspaceMember = useAppStore((s) => s.removeWorkspaceMember);
  const resolveJoinRequest = useAppStore((s) => s.resolveJoinRequest);
  const transferWorkspaceOwnership = useAppStore((s) => s.transferWorkspaceOwnership);
  const deleteOrganizationWorkspace = useAppStore((s) => s.deleteOrganizationWorkspace);
  const pushToast = useAppStore((s) => s.pushToast);

  const { activeWorkspace, effectiveRole, capabilities, activityLogs, storageUsage } =
    useWorkspaceScope();

  const isOrg = activeWorkspace?.type === 'organization';
  const rawTab = (searchParams.get('tab') as SettingsTab | null) ?? 'general';

  const tabs: Array<{ id: SettingsTab; label: string; icon: typeof Settings; visible: boolean }> = [
    { id: 'general', label: 'Thông tin chung', icon: Settings, visible: true },
    { id: 'members', label: 'Thành viên & Vai trò', icon: Users, visible: Boolean(isOrg && capabilities.canManageWorkspaceMembers) },
    { id: 'invites', label: 'Lời mời', icon: Mail, visible: Boolean(isOrg && capabilities.canInviteMembers) },
    { id: 'storage', label: 'Dung lượng', icon: HardDrive, visible: true },
    { id: 'logs', label: 'Nhật ký hoạt động', icon: Activity, visible: true },
    { id: 'danger', label: 'Vùng nguy hiểm', icon: AlertTriangle, visible: Boolean(isOrg && capabilities.canDeleteWorkspace) },
  ];

  const visibleTabs = tabs.filter((t) => t.visible);
  const activeTab: SettingsTab = visibleTabs.some((t) => t.id === rawTab) ? rawTab : 'general';

  // Form states
  const [wsName, setWsName] = useState(activeWorkspace?.name ?? '');
  const [wsDesc, setWsDesc] = useState(activeWorkspace?.description ?? '');
  const [wsAccent, setWsAccent] = useState(activeWorkspace?.accentColor ?? 'seal');
  const [wsCategory, setWsCategory] = useState<OrganizationCategory>(
    activeWorkspace?.orgCategory ?? 'school'
  );
  const [defaultVis, setDefaultVis] = useState<RepositoryVisibilityMode>(
    activeWorkspace?.defaultRepoVisibility ?? (isOrg ? 'ca_kgl' : 'rieng_tu')
  );

  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<WorkspaceRole>('member');
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [transferTargetId, setTransferTargetId] = useState('');
  const [deleteConfirmName, setDeleteConfirmName] = useState('');

  const membersInWs = useMemo(() => {
    if (!activeWorkspace) return [];
    return workspaceMembers
      .filter((m) => m.workspaceId === activeWorkspace.id)
      .map((m) => ({
        member: m,
        user: users.find((u) => u.id === m.userId),
      }))
      .filter((entry) => Boolean(entry.user));
  }, [activeWorkspace, workspaceMembers, users]);

  const invitesInWs = useMemo(() => {
    if (!activeWorkspace) return [];
    return workspaceInvitations.filter((inv) => inv.workspaceId === activeWorkspace.id);
  }, [activeWorkspace, workspaceInvitations]);

  const pendingJoinReqs = useMemo(() => {
    if (!activeWorkspace) return [];
    return workspaceJoinRequests.filter(
      (r) => r.workspaceId === activeWorkspace.id && r.status === 'pending'
    );
  }, [activeWorkspace, workspaceJoinRequests]);

  if (!activeWorkspace) return null;

  const handleSaveGeneral = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wsName.trim()) return;
    updateWorkspace(activeWorkspace.id, {
      name: wsName.trim(),
      description: wsDesc.trim(),
      accentColor: wsAccent,
      orgCategory: isOrg ? wsCategory : undefined,
      defaultRepoVisibility: defaultVis,
    });
    pushToast({ variant: 'success', title: 'Đã lưu cài đặt Không gian làm việc' });
  };

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    setInviteError(null);
    const res = inviteMemberToWorkspace({
      workspaceId: activeWorkspace.id,
      email: inviteEmail,
      role: inviteRole,
    });
    if (!res.ok || !res.invitation) {
      setInviteError(res.error ?? 'Không thể tạo lời mời.');
      return;
    }
    setInviteEmail('');
    pushToast({
      variant: 'success',
      title: 'Đã gửi lời mời thành viên',
      description: `Mã mời: ${res.invitation.token} · Liên kết: /moi/${res.invitation.token}`,
    });
  };

  const handleCopy = (id: string, text: string) => {
    try {
      navigator.clipboard?.writeText(text);
    } catch {
      // ignore
    }
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const otherActiveMembers = membersInWs.filter(
    (entry) => entry.member.userId !== currentUser.id && entry.member.status === 'active'
  );

  const handleTransfer = () => {
    const targetId = transferTargetId || otherActiveMembers[0]?.member.userId;
    if (!targetId) return;
    const res = transferWorkspaceOwnership(activeWorkspace.id, targetId);
    if (!res.ok) {
      pushToast({ variant: 'error', title: res.error ?? 'Không thể chuyển quyền sở hữu' });
      return;
    }
    pushToast({
      variant: 'success',
      title: 'Đã chuyển giao quyền Chủ sở hữu',
      description: 'Vai trò của bạn trong tổ chức nay đã chuyển sang Quản trị.',
    });
  };

  const handleDeleteOrg = () => {
    if (deleteConfirmName.trim() !== activeWorkspace.name.trim()) {
      pushToast({
        variant: 'error',
        title: 'Tên tổ chức không khớp',
        description: `Vui lòng nhập chính xác "${activeWorkspace.name}" để xác nhận xóa.`,
      });
      return;
    }
    const res = deleteOrganizationWorkspace(activeWorkspace.id);
    if (res.ok) {
      const personalId = useAppStore.getState().activeWorkspaceId;
      navigate(buildWorkspacePath(personalId, ''), { replace: true });
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      <WorkspaceHeader
        eyebrow={isOrg ? 'Cài đặt Tổ chức' : 'Cài đặt Không gian cá nhân'}
        title={activeWorkspace.name}
        description={
          isOrg
            ? `Quản lý thông tin tổ chức, thành viên, lời mời, dung lượng và nhật ký hoạt động (Vai trò của bạn: ${WORKSPACE_ROLE_META[effectiveRole ?? 'member'].label}).`
            : 'Cấu hình tên, màu nhận diện, theo dõi dung lượng lưu trữ và nhật ký hoạt động trong không gian cá nhân của bạn.'
        }
      />

      {/* Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto border-b border-paper-300 dark:border-night-800 pb-px">
        {visibleTabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSearchParams({ tab: tab.id })}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                active
                  ? 'border-seal-600 text-seal-700 dark:text-seal-300'
                  : 'border-transparent text-ink-600 dark:text-night-400 hover:text-ink-900 dark:hover:text-paper-100'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: THÔNG TIN CHUNG */}
      {activeTab === 'general' && (
        <form
          onSubmit={handleSaveGeneral}
          className="rounded-lg bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-800 p-6 space-y-4 max-w-2xl"
        >
          <div>
            <label htmlFor="ws-settings-name" className="block text-xs font-medium text-ink-700 dark:text-paper-200 mb-1">
              Tên Không gian làm việc
            </label>
            <input
              id="ws-settings-name"
              type="text"
              required
              value={wsName}
              onChange={(e) => setWsName(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-950"
            />
          </div>

          {isOrg && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="ws-settings-cat" className="block text-xs font-medium text-ink-700 dark:text-paper-200 mb-1">
                  Loại hình tổ chức
                </label>
                <select
                  id="ws-settings-cat"
                  value={wsCategory}
                  onChange={(e) => setWsCategory(e.target.value as OrganizationCategory)}
                  className="w-full px-3 py-2 text-sm rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-950"
                >
                  {(Object.keys(ORG_CATEGORY_LABELS) as OrganizationCategory[]).map((k) => (
                    <option key={k} value={k}>
                      {ORG_CATEGORY_LABELS[k]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="ws-settings-vis" className="block text-xs font-medium text-ink-700 dark:text-paper-200 mb-1">
                  Hiển thị mặc định cho kho mới
                </label>
                <select
                  id="ws-settings-vis"
                  value={defaultVis}
                  onChange={(e) => setDefaultVis(e.target.value as RepositoryVisibilityMode)}
                  className="w-full px-3 py-2 text-sm rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-950"
                >
                  <option value="ca_kgl">Cả không gian làm việc</option>
                  <option value="chia_se_chon_loc">Chia sẻ chọn lọc</option>
                  <option value="rieng_tu">Riêng tư</option>
                </select>
              </div>
            </div>
          )}

          <div>
            <p className="text-xs font-medium text-ink-700 dark:text-paper-200 mb-1.5">
              Màu nhận diện
            </p>
            <div className="flex flex-wrap gap-2">
              {Object.entries(WORKSPACE_ACCENT_STYLES).map(([key, style]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setWsAccent(key)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs cursor-pointer ${
                    wsAccent === key
                      ? 'border-ink-900 dark:border-paper-100 bg-paper-200/80 dark:bg-night-850 font-semibold'
                      : 'border-paper-300 dark:border-night-700 text-ink-600 dark:text-night-300'
                  }`}
                >
                  <span className={`w-2.5 h-2.5 rounded-full ${style.dot}`} />
                  <span>{style.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="ws-settings-desc" className="block text-xs font-medium text-ink-700 dark:text-paper-200 mb-1">
              Mô tả
            </label>
            <textarea
              id="ws-settings-desc"
              rows={3}
              value={wsDesc}
              onChange={(e) => setWsDesc(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-950"
            />
          </div>

          <button
            type="submit"
            className="px-4 py-2 rounded-md bg-seal-600 hover:bg-seal-700 text-paper-50 text-xs font-medium cursor-pointer"
          >
            Lưu thay đổi
          </button>
        </form>
      )}

      {/* TAB 2: THÀNH VIÊN & VAI TRÒ (CHỈ TỔ CHỨC) */}
      {activeTab === 'members' && isOrg && (
        <div className="space-y-5">
          {pendingJoinReqs.length > 0 && (
            <div className="rounded-lg bg-seal-50/50 dark:bg-seal-950/25 border border-seal-300/60 p-4 space-y-2.5">
              <p className="text-xs font-semibold text-seal-700 dark:text-seal-300">
                Yêu cầu xin tham gia chờ duyệt ({pendingJoinReqs.length})
              </p>
              {pendingJoinReqs.map((req) => (
                <div
                  key={req.id}
                  className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-md bg-paper-50 dark:bg-night-900 border border-paper-200 dark:border-night-800 text-xs"
                >
                  <div>
                    <p className="font-semibold text-ink-900 dark:text-paper-100">{req.userName}</p>
                    <p className="text-ink-500 dark:text-night-400">{req.userEmail}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        resolveJoinRequest(req.id, true);
                        pushToast({ variant: 'success', title: `Đã duyệt ${req.userName} vào tổ chức` });
                      }}
                      className="px-3 py-1.5 rounded bg-seal-600 text-paper-50 font-medium cursor-pointer"
                    >
                      Chấp nhận
                    </button>
                    <button
                      type="button"
                      onClick={() => resolveJoinRequest(req.id, false)}
                      className="px-3 py-1.5 rounded border border-paper-300 dark:border-night-700 text-ink-600 dark:text-night-300 cursor-pointer"
                    >
                      Từ chối
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="rounded-lg bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-800 overflow-hidden">
            <div className="px-5 py-3.5 border-b border-paper-200 dark:border-night-800 flex items-center justify-between">
              <h3 className="font-display text-base font-semibold text-ink-900 dark:text-paper-100">
                Thành viên tổ chức ({membersInWs.length})
              </h3>
              <button
                type="button"
                onClick={() => setSearchParams({ tab: 'invites' })}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-seal-600 hover:bg-seal-700 text-paper-50 text-xs font-medium cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Mời thành viên</span>
              </button>
            </div>
            <div className="divide-y divide-paper-200 dark:divide-night-800">
              {membersInWs.map(({ member, user }) => {
                if (!user) return null;
                const isOwnerRow = member.role === 'owner';
                const isSelf = user.id === currentUser.id;
                const roleMeta = WORKSPACE_ROLE_META[member.role];
                return (
                  <div
                    key={member.id}
                    className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-8 h-8 rounded-full ${user.avatarColor || 'bg-ink-800'} text-paper-50 font-semibold flex items-center justify-center shrink-0`}
                      >
                        {user.avatarInitials}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-ink-900 dark:text-paper-100 truncate">
                          {user.fullName} {isSelf && <span className="text-xs font-normal text-ink-500">(Bạn)</span>}
                        </p>
                        <p className="text-ink-500 dark:text-night-400 truncate">{user.email}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {isOwnerRow ? (
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-[2px] border text-[10px] font-mono font-semibold uppercase ${roleMeta.sealClass}`}
                        >
                          {roleMeta.label}
                        </span>
                      ) : (
                        <select
                          aria-label={`Vai trò của ${user.fullName}`}
                          value={member.role}
                          onChange={(e) => {
                            updateWorkspaceMemberRole(
                              activeWorkspace.id,
                              user.id,
                              e.target.value as WorkspaceRole
                            );
                            pushToast({
                              variant: 'success',
                              title: `Đã đổi vai trò của ${user.fullName}`,
                            });
                          }}
                          className="px-2.5 py-1.5 rounded border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-950 text-xs"
                        >
                          <option value="admin">Quản trị</option>
                          <option value="editor">Biên tập viên</option>
                          <option value="member">Thành viên</option>
                          <option value="guest">Khách</option>
                        </select>
                      )}

                      {!isOwnerRow && !isSelf && (
                        <button
                          type="button"
                          onClick={() => {
                            removeWorkspaceMember(activeWorkspace.id, user.id);
                            pushToast({
                              variant: 'info',
                              title: `Đã gỡ ${user.fullName} khỏi tổ chức`,
                            });
                          }}
                          aria-label={`Gỡ ${user.fullName}`}
                          className="p-1.5 rounded text-seal-600 hover:bg-seal-50 dark:hover:bg-seal-950/40 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: LỜI MỜI */}
      {activeTab === 'invites' && isOrg && (
        <div className="space-y-5">
          <form
            onSubmit={handleInvite}
            className="rounded-lg bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-800 p-5 space-y-3"
          >
            <h3 className="font-display text-base font-semibold text-ink-900 dark:text-paper-100">
              Mời thành viên mới qua Email hoặc Mã mời
            </h3>
            {inviteError && (
              <p role="alert" className="text-xs text-seal-600 dark:text-seal-400">
                {inviteError}
              </p>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <div className="sm:col-span-6">
                <label htmlFor="ws-invite-email" className="sr-only">
                  Email người được mời
                </label>
                <input
                  id="ws-invite-email"
                  type="email"
                  required
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="thanhvien@donvi.edu.vn"
                  className="w-full px-3 py-2 text-sm rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-950"
                />
              </div>
              <div className="sm:col-span-3">
                <label htmlFor="ws-invite-role" className="sr-only">
                  Vai trò mời
                </label>
                <select
                  id="ws-invite-role"
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value as WorkspaceRole)}
                  className="w-full px-3 py-2 text-sm rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-950"
                >
                  <option value="admin">Quản trị</option>
                  <option value="editor">Biên tập viên</option>
                  <option value="member">Thành viên</option>
                  <option value="guest">Khách</option>
                </select>
              </div>
              <div className="sm:col-span-3">
                <button
                  type="submit"
                  className="w-full h-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-md bg-seal-600 hover:bg-seal-700 text-paper-50 text-xs font-medium cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Gửi lời mời</span>
                </button>
              </div>
            </div>
          </form>

          <div className="rounded-lg bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-800 overflow-hidden">
            <div className="px-5 py-3.5 border-b border-paper-200 dark:border-night-800">
              <h3 className="font-display text-base font-semibold text-ink-900 dark:text-paper-100">
                Danh sách lời mời ({invitesInWs.length})
              </h3>
            </div>
            {invitesInWs.length === 0 ? (
              <p className="p-5 text-xs text-ink-500 dark:text-night-400">
                Chưa có lời mời nào được gửi trong tổ chức này.
              </p>
            ) : (
              <div className="divide-y divide-paper-200 dark:divide-night-800">
                {invitesInWs.map((inv) => {
                  const link = `${typeof window !== 'undefined' ? window.location.origin : ''}/moi/${inv.token}`;
                  return (
                    <div
                      key={inv.id}
                      className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs"
                    >
                      <div className="space-y-0.5 min-w-0">
                        <p className="text-sm font-semibold text-ink-900 dark:text-paper-100 truncate">
                          {inv.email}
                        </p>
                        <p className="text-ink-500 dark:text-night-400 font-mono text-[11px]">
                          Mã mời: <strong className="text-seal-600 dark:text-seal-400">{inv.token}</strong> · Vai trò:{' '}
                          {WORKSPACE_ROLE_META[inv.role].label} · Trạng thái:{' '}
                          {inv.status === 'pending'
                            ? 'Đang chờ'
                            : inv.status === 'accepted'
                              ? 'Đã tham gia'
                              : inv.status === 'declined'
                                ? 'Đã từ chối'
                                : 'Hết hạn'}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {inv.status === 'pending' && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleCopy(`${inv.id}-code`, inv.token)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-paper-300 dark:border-night-700 text-[11px] cursor-pointer"
                            >
                              {copiedId === `${inv.id}-code` ? (
                                <Check className="w-3 h-3 text-emerald-600" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                              Chép mã
                            </button>
                            <button
                              type="button"
                              onClick={() => handleCopy(`${inv.id}-link`, link)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-paper-300 dark:border-night-700 text-[11px] cursor-pointer"
                            >
                              {copiedId === `${inv.id}-link` ? (
                                <Check className="w-3 h-3 text-emerald-600" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                              Chép link
                            </button>
                            <button
                              type="button"
                              onClick={() => revokeWorkspaceInvitation(inv.id)}
                              aria-label={`Thu hồi lời mời ${inv.email}`}
                              className="p-1.5 rounded text-seal-600 hover:bg-seal-50 dark:hover:bg-seal-950/40 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: DUNG LƯỢNG */}
      {activeTab === 'storage' && (
        <div className="rounded-lg bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-800 p-6 space-y-5 max-w-2xl">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-ink-900 dark:text-paper-100">
                Dung lượng lưu trữ tệp
              </span>
              <span className="font-mono text-xs text-ink-600 dark:text-night-300">
                {storageUsage.formattedUsed} / {storageUsage.formattedQuota} ({storageUsage.pct}%)
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-paper-200 dark:bg-night-800 overflow-hidden">
              <div
                className={`h-full rounded-full ${
                  storageUsage.isAtLimit
                    ? 'bg-seal-600'
                    : storageUsage.isNearLimit
                      ? 'bg-umber-600'
                      : 'bg-ink-900 dark:bg-paper-200'
                }`}
                style={{ width: `${Math.max(storageUsage.pct, storageUsage.docCount > 0 ? 3 : 0)}%` }}
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-ink-900 dark:text-paper-100">
                Số lượng tài liệu đã lập chỉ mục
              </span>
              <span className="font-mono text-xs text-ink-600 dark:text-night-300">
                {storageUsage.docCount} / {storageUsage.maxDocuments} tài liệu ({storageUsage.docPct}%)
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-paper-200 dark:bg-night-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-slateink-700 dark:bg-slateink-400"
                style={{ width: `${Math.max(storageUsage.docPct, storageUsage.docCount > 0 ? 3 : 0)}%` }}
              />
            </div>
          </div>

          <p className="text-xs text-ink-600 dark:text-night-300 leading-relaxed pt-2 border-t border-paper-200 dark:border-night-800">
            {isOrg
              ? 'Không gian Tổ chức có hạn mức mặc định 20 GB và 2.000 tài liệu. Khi chạm 80% hệ thống sẽ hiển thị cảnh báo; khi đạt 100% sẽ tạm chặn tải lên thêm cho đến khi bạn dọn dẹp tài liệu cũ.'
              : 'Không gian Cá nhân có hạn mức 2 GB và 100 tài liệu. Khi cần không gian rộng hơn hoặc cộng tác nhóm, bạn có thể tạo Không gian Tổ chức (20 GB / 2.000 tài liệu) và chuyển kho sang.'}
          </p>
        </div>
      )}

      {/* TAB 5: NHẬT KÝ HOẠT ĐỘNG */}
      {activeTab === 'logs' && (
        <div className="rounded-lg bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-800 overflow-hidden">
          <div className="px-5 py-3.5 border-b border-paper-200 dark:border-night-800">
            <h3 className="font-display text-base font-semibold text-ink-900 dark:text-paper-100">
              Nhật ký hoạt động trong không gian ({activityLogs.length})
            </h3>
          </div>
          {activityLogs.length === 0 ? (
            <p className="p-5 text-xs text-ink-500 dark:text-night-400">
              Chưa có hoạt động nào được ghi nhận trong không gian này.
            </p>
          ) : (
            <div className="divide-y divide-paper-200 dark:divide-night-800 max-h-[480px] overflow-y-auto">
              {activityLogs.slice(0, 40).map((log) => (
                <div key={log.id} className="px-5 py-3 text-xs flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-0.5 min-w-0">
                    <p className="font-semibold text-ink-900 dark:text-paper-100">
                      {log.userName} · <span className="font-normal text-ink-600 dark:text-night-300">{log.targetName}</span>
                    </p>
                    <p className="text-ink-500 dark:text-night-400">{log.details}</p>
                  </div>
                  <span className="font-mono text-[11px] text-ink-400 shrink-0">{log.timestamp}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 6: VÙNG NGUY HIỂM (CHỈ CHỦ SỞ HỮU TỔ CHỨC) */}
      {activeTab === 'danger' && isOrg && capabilities.canDeleteWorkspace && (
        <div className="space-y-5 max-w-2xl">
          <div className="rounded-lg bg-paper-50 dark:bg-night-900 border border-umber-400/60 p-5 space-y-3">
            <div className="flex items-center gap-2 text-umber-800 dark:text-umber-300">
              <Building2 className="w-4 h-4" />
              <h3 className="font-display text-base font-semibold">
                Chuyển giao quyền Chủ sở hữu
              </h3>
            </div>
            <p className="text-xs text-ink-600 dark:text-night-300 leading-relaxed">
              Sau khi chuyển giao, thành viên được chọn sẽ trở thành Chủ sở hữu duy nhất và bạn sẽ chuyển sang vai trò Quản trị.
            </p>
            {otherActiveMembers.length === 0 ? (
              <p className="text-xs text-ink-500 dark:text-night-400 italic">
                Tổ chức hiện chưa có thành viên hoạt động nào khác để chuyển giao quyền.
              </p>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Chọn thành viên nhận quyền Chủ sở hữu"
                  value={transferTargetId || otherActiveMembers[0].member.userId}
                  onChange={(e) => setTransferTargetId(e.target.value)}
                  className="px-3 py-2 text-xs rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-950"
                >
                  {otherActiveMembers.map(({ user }) =>
                    user ? (
                      <option key={user.id} value={user.id}>
                        {user.fullName} ({user.email})
                      </option>
                    ) : null
                  )}
                </select>
                <button
                  type="button"
                  onClick={handleTransfer}
                  className="px-4 py-2 rounded-md border border-umber-600 text-umber-800 dark:text-umber-200 hover:bg-umber-100/70 dark:hover:bg-umber-900/40 text-xs font-medium cursor-pointer"
                >
                  Chuyển giao quyền sở hữu
                </button>
              </div>
            )}
          </div>

          <div className="rounded-lg bg-seal-50/50 dark:bg-seal-950/25 border border-seal-400/70 p-5 space-y-3">
            <div className="flex items-center gap-2 text-seal-700 dark:text-seal-300">
              <AlertTriangle className="w-4 h-4" />
              <h3 className="font-display text-base font-semibold">Xóa tổ chức</h3>
            </div>
            <p className="text-xs text-ink-700 dark:text-paper-200 leading-relaxed">
              Thao tác này sẽ xóa vĩnh viễn tổ chức <strong>{activeWorkspace.name}</strong> cùng toàn bộ kho tài liệu, chỉ mục tìm kiếm và danh sách thành viên. Nhập lại chính xác tên tổ chức để xác nhận:
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={deleteConfirmName}
                onChange={(e) => setDeleteConfirmName(e.target.value)}
                placeholder={activeWorkspace.name}
                aria-label="Nhập lại tên tổ chức để xác nhận xóa"
                className="flex-1 min-w-[220px] px-3 py-2 text-xs rounded-md border border-seal-400/70 bg-paper-50 dark:bg-night-950"
              />
              <button
                type="button"
                onClick={handleDeleteOrg}
                disabled={deleteConfirmName.trim() !== activeWorkspace.name.trim()}
                className="px-4 py-2 rounded-md bg-seal-600 hover:bg-seal-700 disabled:opacity-50 text-paper-50 text-xs font-medium cursor-pointer"
              >
                Xóa vĩnh viễn tổ chức
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
