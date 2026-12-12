import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Download, Lock, Plus, RefreshCw, Save, Trash2, Unlock, UserPlus } from 'lucide-react';
import {
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAppStore } from '../store/useAppStore';
import { useWorkspaceScope } from '../hooks/useWorkspaceScope';
import { adminService } from '../services/adminService';
import {
  buildDailyQueryChartData,
  formatRecordsToCsv,
} from '../utils/knowledgeEngine';
import { ArchivalHeading, SealStamp } from '../components/ui/ArchivalPrimitives';
import type { AdminTabId } from '../config/roleConfig';
import { AccessDeniedPage } from './AccessDeniedPage';
import type { SystemSettings, UserRole } from '../types/entities';

type AdminTab = AdminTabId;

const ARCHIVAL_CHART_COLORS = ['#B2241D', '#344E63', '#7C5C3E', '#534C43', '#A69D8E'];

export function AdminPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { wsPath } = useWorkspaceScope();
  const currentUser = useAppStore((s) => s.currentUser);
  const workspaces = useAppStore((s) => s.workspaces);
  const organizations = useAppStore((s) => s.organizations);
  const users = useAppStore((s) => s.users);
  const repositories = useAppStore((s) => s.repositories);
  const documents = useAppStore((s) => s.documents);
  const permissions = useAppStore((s) => s.permissions);
  const activityLogs = useAppStore((s) => s.activityLogs);
  const queryHistory = useAppStore((s) => s.queryHistory);
  const systemSettings = useAppStore((s) => s.systemSettings);

  const addUser = useAppStore((s) => s.addUser);
  const approveUser = useAppStore((s) => s.approveUser);
  const updateUserRole = useAppStore((s) => s.updateUserRole);
  const toggleUserStatus = useAppStore((s) => s.toggleUserStatus);
  const deleteUser = useAppStore((s) => s.deleteUser);
  const togglePermissionFlag = useAppStore((s) => s.togglePermissionFlag);
  const addPermissionRule = useAppStore((s) => s.addPermissionRule);
  const deletePermissionRule = useAppStore((s) => s.deletePermissionRule);
  const retryDocumentPipeline = useAppStore((s) => s.retryDocumentPipeline);
  const updateSystemSettings = useAppStore((s) => s.updateSystemSettings);
  const resetDemoData = useAppStore((s) => s.resetDemoData);
  const openDocumentPreview = useAppStore((s) => s.openDocumentPreview);
  const pushToast = useAppStore((s) => s.pushToast);

  const isPlatformAdmin = Boolean(currentUser.isPlatformAdmin);
  const allowedTabs: AdminTab[] = isPlatformAdmin
    ? ['overview', 'users', 'permissions', 'logs', 'settings']
    : [];

  const initialTab = (searchParams.get('tab') as AdminTab) || 'overview';
  const [activeTab, setActiveTab] = useState<AdminTab>(
    allowedTabs.includes(initialTab) ? initialTab : 'overview'
  );

  useEffect(() => {
    const param = searchParams.get('tab') as AdminTab | null;
    if (param && ['overview', 'users', 'permissions', 'logs', 'settings'].includes(param)) {
      setActiveTab(param);
    }
  }, [searchParams]);

  const selectTab = (tab: AdminTab) => {
    setActiveTab(tab);
    setSearchParams(tab === 'overview' ? {} : { tab });
  };

  // Invite user form
  const [showInvite, setShowInvite] = useState(false);
  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteDept, setInviteDept] = useState('Phòng Đào tạo Đại học');
  const [inviteRole, setInviteRole] = useState<UserRole>('editor');

  // Permission rule form
  const [showPermForm, setShowPermForm] = useState(false);
  const [newPermRepoId, setNewPermRepoId] = useState(repositories[0]?.id ?? '');
  const [newPermSubject, setNewPermSubject] = useState('');
  const [newPermSubjectType, setNewPermSubjectType] = useState<'user' | 'group' | 'organization'>('group');

  // Logs filter
  const [logFilter, setLogFilter] = useState<string>('all');

  // Settings
  const [settingsDraft, setSettingsDraft] = useState<SystemSettings>(systemSettings);
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    setSettingsDraft(systemSettings);
  }, [systemSettings]);

  const dailyQueryChartData = useMemo(
    () => buildDailyQueryChartData(queryHistory),
    [queryHistory]
  );

  const docsByRepoData = useMemo(
    () =>
      repositories.map((repo) => ({
        name: repo.name,
        value: documents.filter((d) => d.repositoryId === repo.id).length,
      })),
    [repositories, documents]
  );

  const docMap = useMemo(() => new Map(documents.map((d) => [d.id, d])), [documents]);
  const failedDocs = useMemo(() => documents.filter((d) => d.status === 'error'), [documents]);
  const totalStorageMb = useMemo(
    () => documents.reduce((sum, d) => sum + d.sizeKb / 1024, 0),
    [documents]
  );
  const quotaMb = organizations[0]?.storageQuotaMb ?? 20480;

  const filteredLogs = useMemo(() => {
    if (logFilter === 'all') return activityLogs;
    return activityLogs.filter((l) => l.action === logFilter);
  }, [activityLogs, logFilter]);

  if (!isPlatformAdmin) {
    return <AccessDeniedPage areaLabel="Quản trị hệ thống (Cấp nền tảng)" />;
  }

  const handleInviteUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const user = await adminService.inviteUser({
        fullName: inviteName,
        email: inviteEmail,
        department: inviteDept,
        position: 'Chuyên viên',
        role: inviteRole,
      });
      addUser(user);
      setInviteName('');
      setInviteEmail('');
      setShowInvite(false);
      pushToast({ variant: 'success', title: `Đã mời ${user.fullName}` });
    } catch (err) {
      pushToast({
        variant: 'error',
        title: err instanceof Error ? err.message : 'Không thể mời thành viên',
      });
    }
  };

  const handleAddPermission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPermSubject.trim()) return;
    const targetRepo = repositories.find((r) => r.id === newPermRepoId) ?? repositories[0];
    const perm = await adminService.createPermissionRule({
      targetType: 'repository',
      targetId: targetRepo.id,
      targetName: `Kho ${targetRepo.name}`,
      subjectType: newPermSubjectType,
      subjectId: `subj-${Date.now()}`,
      subjectName: newPermSubject.trim(),
      canView: true,
      canEdit: false,
      canDelete: false,
      canShare: false,
    });
    addPermissionRule(perm);
    setNewPermSubject('');
    setShowPermForm(false);
    pushToast({ variant: 'success', title: 'Đã thêm quyền truy cập' });
  };

  const handleExportCsv = () => {
    const headers = ['Thời gian', 'Người dùng', 'Hành động', 'Đối tượng', 'Chi tiết', 'IP'];
    const rows = filteredLogs.map((l) => [
      l.timestamp,
      l.userName,
      l.action,
      l.targetName,
      l.details,
      l.ipAddress,
    ]);
    const csv = formatRecordsToCsv(headers, rows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ai-knowledge-hub-nhat-ky-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast({ variant: 'success', title: 'Đã xuất tệp CSV' });
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const saved = await adminService.saveSettings(settingsDraft);
      updateSystemSettings(saved);
      pushToast({ variant: 'success', title: 'Đã lưu cấu hình' });
    } finally {
      setSavingSettings(false);
    }
  };

  const personalWsCount = workspaces.filter((w) => w.type === 'personal').length;
  const orgWsCount = workspaces.filter((w) => w.type === 'organization').length;

  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 py-6 space-y-8">
      <ArchivalHeading
        eyebrow="Quản trị cấp nền tảng · Toàn hệ thống"
        title="Quản trị hệ thống"
        subtitle={`${workspaces.length} không gian làm việc (${orgWsCount} tổ chức · ${personalWsCount} cá nhân) · ${users.length} tài khoản. Quản trị từng tổ chức nằm tại mục Cài đặt của từng không gian.`}
      />

      {/* Clean Underline Tab Bar */}
      <nav
        aria-label="Phân mục Quản trị hệ thống"
        className="flex items-center gap-6 border-b border-paper-300 dark:border-night-800 overflow-x-auto"
      >
        {(
          [
            { id: 'overview', label: 'Thống kê' },
            { id: 'users', label: 'Người dùng' },
            { id: 'permissions', label: 'Phân quyền' },
            { id: 'logs', label: 'Nhật ký' },
          ] as Array<{ id: AdminTab; label: string }>
        )
          .filter((t) => allowedTabs.includes(t.id))
          .map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => selectTab(t.id)}
              className={`pb-2.5 text-sm border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === t.id
                  ? 'border-seal-600 dark:border-seal-400 text-ink-900 dark:text-paper-100 font-semibold'
                  : 'border-transparent text-ink-500 dark:text-night-400 hover:text-ink-900 dark:hover:text-paper-100'
              }`}
            >
              {t.label}
            </button>
          ))}

        <Link
          to={wsPath('kiem-tra-ai')}
          className="pb-2.5 text-sm border-b-2 border-transparent text-ink-500 dark:text-night-400 hover:text-ink-900 dark:hover:text-paper-100 whitespace-nowrap"
        >
          Kiểm tra AI
        </Link>

        {allowedTabs.includes('settings') && (
          <button
            type="button"
            onClick={() => selectTab('settings')}
            className={`pb-2.5 text-sm border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'settings'
                ? 'border-seal-600 dark:border-seal-400 text-ink-900 dark:text-paper-100 font-semibold'
                : 'border-transparent text-ink-500 dark:text-night-400 hover:text-ink-900 dark:hover:text-paper-100'
            }`}
          >
            Cài đặt
          </button>
        )}
      </nav>

      {/* ==================== TAB 1: OVERVIEW (MAX 2 CHARTS) ==================== */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          {/* Unboxed KPI Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
            <div>
              <p className="text-xs text-ink-500 dark:text-night-400">Văn bản</p>
              <p className="font-display text-3xl font-semibold tabular-nums text-ink-900 dark:text-paper-100 mt-1">
                {documents.length}
              </p>
            </div>
            <div>
              <p className="text-xs text-ink-500 dark:text-night-400">Thành viên</p>
              <p className="font-display text-3xl font-semibold tabular-nums text-ink-900 dark:text-paper-100 mt-1">
                {users.filter((u) => u.status === 'active').length}
                <span className="text-base font-normal text-ink-400">/{users.length}</span>
              </p>
            </div>
            <div>
              <p className="text-xs text-ink-500 dark:text-night-400">Tổng lượt hỏi</p>
              <p className="font-display text-3xl font-semibold tabular-nums text-ink-900 dark:text-paper-100 mt-1">
                {queryHistory.length}
              </p>
            </div>
            <div>
              <p className="text-xs text-ink-500 dark:text-night-400">Dung lượng</p>
              <p className="font-display text-3xl font-semibold tabular-nums text-ink-900 dark:text-paper-100 mt-1">
                {totalStorageMb.toFixed(0)}
                <span className="text-sm font-mono font-normal text-ink-500 ml-1">
                  /{(quotaMb / 1024).toFixed(0)}GB
                </span>
              </p>
            </div>
          </div>

          {/* 2 Flat Archival Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 border-t border-paper-300 dark:border-night-800">
            <div className="lg:col-span-7">
              <h3 className="font-display text-base font-semibold text-ink-900 dark:text-paper-100 mb-4">
                Lượt hỏi theo ngày
              </h3>
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={dailyQueryChartData} margin={{ top: 6, right: 12, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="2 4" stroke="#DCD5C6" opacity={0.55} vertical={false} />
                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#6C6459' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: '#6C6459' }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '6px',
                        border: '1px solid #DCD5C6',
                        backgroundColor: '#FCFBF8',
                        fontSize: '12px',
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="queries"
                      name="Lượt hỏi"
                      stroke="#B2241D"
                      strokeWidth={2}
                      dot={{ r: 3, fill: '#B2241D' }}
                      isAnimationActive={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-5">
              <h3 className="font-display text-base font-semibold text-ink-900 dark:text-paper-100 mb-4">
                Phân bổ theo kho
              </h3>
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={docsByRepoData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={44}
                      outerRadius={72}
                      paddingAngle={2}
                      isAnimationActive={false}
                    >
                      {docsByRepoData.map((_, idx) => (
                        <Cell
                          key={idx}
                          fill={ARCHIVAL_CHART_COLORS[idx % ARCHIVAL_CHART_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 mt-3 text-xs">
                {docsByRepoData.map((d, idx) => (
                  <div key={d.name} className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 truncate text-ink-700 dark:text-paper-200">
                      <span
                        className="w-2 h-2 rounded-[1px] shrink-0"
                        style={{
                          backgroundColor: ARCHIVAL_CHART_COLORS[idx % ARCHIVAL_CHART_COLORS.length],
                        }}
                      />
                      <span className="truncate">{d.name}</span>
                    </span>
                    <span className="font-mono tabular-nums text-ink-500 dark:text-night-400">
                      {d.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {failedDocs.length > 0 && (
            <div className="pt-6 border-t border-paper-300 dark:border-night-800 space-y-2.5">
              <p className="text-xs font-medium text-seal-600 dark:text-seal-400">
                Hồ sơ lỗi OCR ({failedDocs.length})
              </p>
              {failedDocs.map((doc) => (
                <div
                  key={doc.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-2 text-xs"
                >
                  <span className="text-ink-900 dark:text-paper-100 font-medium">{doc.title}</span>
                  <button
                    type="button"
                    onClick={() => retryDocumentPipeline(doc.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-seal-600 hover:bg-seal-700 text-paper-50 font-medium cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Thử lại</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 2: USERS ==================== */}
      {activeTab === 'users' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-ink-500 dark:text-night-400">
              {organizations[0]?.name} · {users.length} thành viên
            </span>
            <button
              type="button"
              onClick={() => setShowInvite((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-medium bg-seal-600 text-paper-50 hover:bg-seal-700 cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Mời thêm</span>
            </button>
          </div>

          {showInvite && (
            <form
              onSubmit={handleInviteUser}
              className="p-4 rounded-md bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
            >
              <div>
                <label className="block text-[11px] text-ink-500 mb-1">Họ tên</label>
                <input
                  type="text"
                  required
                  value={inviteName}
                  onChange={(e) => setInviteName(e.target.value)}
                  placeholder="Trần Thị Mai"
                  className="w-full px-2.5 py-1.5 text-xs rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-950"
                />
              </div>
              <div>
                <label className="block text-[11px] text-ink-500 mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="mai.tt@utech.edu.vn"
                  className="w-full px-2.5 py-1.5 text-xs rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-950"
                />
              </div>
              <div>
                <label className="block text-[11px] text-ink-500 mb-1">Đơn vị</label>
                <input
                  type="text"
                  value={inviteDept}
                  onChange={(e) => setInviteDept(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-950"
                />
              </div>
              <div>
                <label className="block text-[11px] text-ink-500 mb-1">Vai trò</label>
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value as UserRole)}
                  className="w-full px-2.5 py-1.5 text-xs rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-950"
                >
                  <option value="viewer">Người xem</option>
                  <option value="editor">Biên tập viên</option>
                  <option value="org_admin">Quản trị tổ chức</option>
                  <option value="system_admin">Quản trị hệ thống</option>
                </select>
              </div>
              <button
                type="submit"
                className="py-1.5 px-3 rounded-md text-xs font-medium bg-ink-900 dark:bg-paper-100 text-paper-50 dark:text-ink-900 cursor-pointer"
              >
                Gửi lời mời
              </button>
            </form>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-paper-300 dark:border-night-800 text-ink-500 dark:text-night-400">
                  <th className="py-2.5 pr-4 font-medium">Thành viên</th>
                  <th className="py-2.5 pr-4 font-medium">Đơn vị</th>
                  <th className="py-2.5 pr-4 font-medium">Vai trò</th>
                  <th className="py-2.5 font-medium text-right">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-paper-200 dark:divide-night-800">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="py-3 pr-4">
                      <p className="font-medium text-ink-900 dark:text-paper-100">{u.fullName}</p>
                      <p className="text-[11px] text-ink-500 dark:text-night-400">{u.email}</p>
                    </td>
                    <td className="py-3 pr-4 text-ink-600 dark:text-night-300">{u.department}</td>
                    <td className="py-3 pr-4">
                      <select
                        aria-label={`Vai trò của ${u.fullName}`}
                        value={u.role}
                        onChange={(e) => {
                          updateUserRole(u.id, e.target.value as UserRole);
                          pushToast({ variant: 'success', title: `Đã đổi vai trò ${u.fullName}` });
                        }}
                        className="px-2 py-1 text-xs rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-900"
                      >
                        <option value="system_admin">Quản trị hệ thống</option>
                        <option value="org_admin">Quản trị tổ chức</option>
                        <option value="editor">Biên tập viên</option>
                        <option value="viewer">Người xem</option>
                      </select>
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex items-center justify-end gap-3">
                        {u.status === 'pending' && (
                          <button
                            type="button"
                            onClick={() => approveUser(u.id)}
                            className="px-2 py-1 rounded bg-ink-900 dark:bg-paper-100 text-paper-50 dark:text-night-950 text-[11px] font-medium cursor-pointer"
                          >
                            Duyệt
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={u.id === currentUser.id}
                          onClick={() => {
                            toggleUserStatus(u.id);
                            pushToast({
                              variant: 'info',
                              title: u.status === 'locked' ? `Đã mở khóa ${u.fullName}` : `Đã khóa ${u.fullName}`,
                            });
                          }}
                          className="inline-flex items-center gap-1 text-xs text-ink-600 dark:text-night-300 hover:text-seal-600 dark:hover:text-seal-400 disabled:opacity-40 cursor-pointer"
                        >
                          {u.status === 'locked' ? (
                            <>
                              <Unlock className="w-3.5 h-3.5" /> Mở khóa
                            </>
                          ) : (
                            <>
                              <Lock className="w-3.5 h-3.5" /> Khóa
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          disabled={u.id === currentUser.id}
                          aria-label={`Xóa ${u.fullName}`}
                          onClick={() => {
                            deleteUser(u.id);
                            pushToast({ variant: 'success', title: `Đã xóa ${u.fullName}` });
                          }}
                          className="p-1 text-ink-400 hover:text-seal-600 dark:hover:text-seal-400 disabled:opacity-30 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================== TAB 3: PERMISSIONS ==================== */}
      {activeTab === 'permissions' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-ink-500 dark:text-night-400">
              {permissions.length} quy tắc phân quyền
            </span>
            <button
              type="button"
              onClick={() => setShowPermForm((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-medium bg-seal-600 text-paper-50 hover:bg-seal-700 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Thêm quyền</span>
            </button>
          </div>

          {showPermForm && (
            <form
              onSubmit={handleAddPermission}
              className="p-4 rounded-md bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-800 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
            >
              <div>
                <label className="block text-[11px] text-ink-500 mb-1">Kho</label>
                <select
                  value={newPermRepoId}
                  onChange={(e) => setNewPermRepoId(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-950"
                >
                  {repositories.map((r) => (
                    <option key={r.id} value={r.id}>
                      Kho {r.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-ink-500 mb-1">Loại</label>
                <select
                  value={newPermSubjectType}
                  onChange={(e) =>
                    setNewPermSubjectType(e.target.value as 'user' | 'group' | 'organization')
                  }
                  className="w-full px-2.5 py-1.5 text-xs rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-950"
                >
                  <option value="group">Nhóm</option>
                  <option value="user">Cá nhân</option>
                  <option value="organization">Tổ chức</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-ink-500 mb-1">Đối tượng</label>
                <input
                  type="text"
                  required
                  value={newPermSubject}
                  onChange={(e) => setNewPermSubject(e.target.value)}
                  placeholder="Khoa CNTT"
                  className="w-full px-2.5 py-1.5 text-xs rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-950"
                />
              </div>
              <button
                type="submit"
                className="py-1.5 px-3 rounded-md text-xs font-medium bg-ink-900 dark:bg-paper-100 text-paper-50 dark:text-ink-900 cursor-pointer"
              >
                Lưu quyền
              </button>
            </form>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-paper-300 dark:border-night-800 text-ink-500 dark:text-night-400">
                  <th className="py-2.5 pr-4 font-medium">Kho</th>
                  <th className="py-2.5 pr-4 font-medium">Đối tượng</th>
                  <th className="py-2.5 px-3 font-medium text-center">Xem</th>
                  <th className="py-2.5 px-3 font-medium text-center">Sửa</th>
                  <th className="py-2.5 px-3 font-medium text-center">Xóa</th>
                  <th className="py-2.5 px-3 font-medium text-center">Chia sẻ</th>
                  <th className="py-2.5 font-medium text-right">Gỡ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-paper-200 dark:divide-night-800">
                {permissions.map((perm) => (
                  <tr key={perm.id}>
                    <td className="py-3 pr-4 font-medium text-ink-900 dark:text-paper-100">
                      {perm.targetName}
                    </td>
                    <td className="py-3 pr-4 text-ink-700 dark:text-paper-200">{perm.subjectName}</td>
                    {(['canView', 'canEdit', 'canDelete', 'canShare'] as const).map((field) => (
                      <td key={field} className="py-3 px-3 text-center">
                        <input
                          type="checkbox"
                          checked={perm[field]}
                          onChange={() => {
                            togglePermissionFlag(perm.id, field);
                            pushToast({ variant: 'success', title: 'Đã cập nhật quyền' });
                          }}
                          aria-label={`${field} cho ${perm.subjectName}`}
                          className="accent-seal-600 cursor-pointer"
                        />
                      </td>
                    ))}
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => deletePermissionRule(perm.id)}
                        aria-label={`Xóa ${perm.subjectName}`}
                        className="p-1 text-ink-400 hover:text-seal-600 dark:hover:text-seal-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================== TAB 4: AUDIT & LOGS ==================== */}
      {activeTab === 'logs' && (
        <div className="space-y-8">
          {/* Query-to-source audit */}
          <div className="space-y-3">
            <h3 className="font-display text-base font-semibold text-ink-900 dark:text-paper-100">
              Truy vết nguồn hỏi đáp ({queryHistory.length})
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-paper-300 dark:border-night-800 text-ink-500 dark:text-night-400">
                    <th className="py-2.5 pr-4 font-medium">Thời gian</th>
                    <th className="py-2.5 pr-4 font-medium">Người hỏi</th>
                    <th className="py-2.5 pr-4 font-medium">Câu hỏi</th>
                    <th className="py-2.5 font-medium">Nguồn đối chiếu</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-paper-200 dark:divide-night-800">
                  {queryHistory.map((item) => (
                    <tr key={item.id}>
                      <td className="py-3 pr-4 font-mono tabular-nums text-ink-500 dark:text-night-400 whitespace-nowrap">
                        {item.createdAt}
                      </td>
                      <td className="py-3 pr-4 font-medium text-ink-900 dark:text-paper-100 whitespace-nowrap">
                        {item.userName}
                      </td>
                      <td className="py-3 pr-4 text-ink-700 dark:text-paper-200 max-w-xs">
                        <p className="line-clamp-2">{item.question}</p>
                      </td>
                      <td className="py-3">
                        {item.sources.length === 0 ? (
                          <span className="text-ink-400 italic">Từ chối</span>
                        ) : (
                          <div className="flex flex-wrap items-center gap-1.5">
                            {item.sources.map((src, idx) => {
                              const linkedDoc = docMap.get(src.documentId);
                              return (
                                <SealStamp
                                  key={src.id}
                                  citationIndex={idx + 1}
                                  pageNumber={src.pageNumber}
                                  expired={linkedDoc?.legalStatus === 'expired'}
                                  ariaLabel={`${src.documentTitle} trang ${src.pageNumber}`}
                                  onClick={() => openDocumentPreview(src.documentId, src.pageNumber, src.chunkId)}
                                />
                              );
                            })}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Activity log */}
          <div className="space-y-3 pt-4 border-t border-paper-300 dark:border-night-800">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <h3 className="font-display text-base font-semibold text-ink-900 dark:text-paper-100">
                  Nhật ký thao tác
                </h3>
                <select
                  aria-label="Lọc loại hoạt động"
                  value={logFilter}
                  onChange={(e) => setLogFilter(e.target.value)}
                  className="px-2.5 py-1 text-xs rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-900"
                >
                  <option value="all">Tất cả ({activityLogs.length})</option>
                  <option value="query">Hỏi đáp</option>
                  <option value="upload">Tải lên</option>
                  <option value="update">Cập nhật</option>
                  <option value="delete">Xóa</option>
                  <option value="permission">Phân quyền</option>
                </select>
              </div>
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-paper-300 dark:border-night-700 text-xs text-ink-800 dark:text-paper-100 hover:bg-paper-200/70 dark:hover:bg-night-850 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Xuất CSV</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-paper-300 dark:border-night-800 text-ink-500 dark:text-night-400">
                    <th className="py-2.5 pr-4 font-medium">Thời gian</th>
                    <th className="py-2.5 pr-4 font-medium">Người thực hiện</th>
                    <th className="py-2.5 pr-4 font-medium">Chi tiết</th>
                    <th className="py-2.5 font-medium text-right">IP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-paper-200 dark:divide-night-800">
                  {filteredLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="py-2.5 pr-4 font-mono tabular-nums text-ink-500 dark:text-night-400 whitespace-nowrap">
                        {log.timestamp}
                      </td>
                      <td className="py-2.5 pr-4 font-medium text-ink-900 dark:text-paper-100 whitespace-nowrap">
                        {log.userName}
                      </td>
                      <td className="py-2.5 pr-4 text-ink-700 dark:text-paper-200">{log.details}</td>
                      <td className="py-2.5 font-mono text-right text-ink-400 dark:text-night-400 whitespace-nowrap">
                        {log.ipAddress}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 5: SETTINGS ==================== */}
      {activeTab === 'settings' && (
        <form onSubmit={handleSaveSettings} className="max-w-2xl space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-ink-600 dark:text-night-300 mb-1">Mô hình LLM</label>
              <select
                value={settingsDraft.aiModelProvider}
                onChange={(e) =>
                  setSettingsDraft({
                    ...settingsDraft,
                    aiModelProvider: e.target.value as SystemSettings['aiModelProvider'],
                  })
                }
                className="w-full px-3 py-2 rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-900"
              >
                <option value="openai_gpt4o">GPT-4o Enterprise</option>
                <option value="qwen_25_72b">Qwen 2.5 72B</option>
                <option value="llama_33_70b">Llama 3.3 70B Vi</option>
                <option value="phobert_rag">VinaLLaMA RAG</option>
              </select>
            </div>

            <div>
              <label className="block text-ink-600 dark:text-night-300 mb-1">Embedding</label>
              <select
                value={settingsDraft.embeddingModel}
                onChange={(e) =>
                  setSettingsDraft({
                    ...settingsDraft,
                    embeddingModel: e.target.value as SystemSettings['embeddingModel'],
                  })
                }
                className="w-full px-3 py-2 rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-900"
              >
                <option value="bge-m3-vietnamese">BGE-M3 Multilingual</option>
                <option value="text-embedding-3-large">text-embedding-3-large</option>
                <option value="vietnamese-bi-encoder">Vietnamese Bi-Encoder</option>
              </select>
            </div>

            <div>
              <label className="block text-ink-600 dark:text-night-300 mb-1">
                Ngưỡng tin cậy ({Math.round(settingsDraft.confidenceThreshold * 100)}%)
              </label>
              <input
                type="range"
                min={0.5}
                max={0.95}
                step={0.01}
                value={settingsDraft.confidenceThreshold}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, confidenceThreshold: Number(e.target.value) })
                }
                className="w-full accent-seal-600 mt-1"
              />
            </div>

            <div>
              <label className="block text-ink-600 dark:text-night-300 mb-1">Bộ máy OCR</label>
              <select
                value={settingsDraft.ocrEngine}
                onChange={(e) =>
                  setSettingsDraft({
                    ...settingsDraft,
                    ocrEngine: e.target.value as SystemSettings['ocrEngine'],
                  })
                }
                className="w-full px-3 py-2 rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-900"
              >
                <option value="PaddleOCR v4">PaddleOCR v4 Tiếng Việt</option>
                <option value="Tesseract Vi">Tesseract Vi</option>
              </select>
            </div>

            <div>
              <label className="block text-ink-600 dark:text-night-300 mb-1">Ngôn ngữ</label>
              <select
                value={settingsDraft.defaultLanguage}
                onChange={(e) =>
                  setSettingsDraft({
                    ...settingsDraft,
                    defaultLanguage: e.target.value as SystemSettings['defaultLanguage'],
                  })
                }
                className="w-full px-3 py-2 rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-900"
              >
                <option value="vi">Tiếng Việt</option>
                <option value="vi-en">Song ngữ Việt – Anh</option>
              </select>
            </div>

            <div>
              <label className="block text-ink-600 dark:text-night-300 mb-1">Độ dài đoạn (tokens)</label>
              <input
                type="number"
                min={128}
                max={2048}
                value={settingsDraft.chunkSizeTokens}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, chunkSizeTokens: Number(e.target.value) })
                }
                className="w-full px-3 py-2 rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-900"
              />
            </div>
          </div>

          <div className="space-y-2.5 pt-4 border-t border-paper-300 dark:border-night-800 text-xs">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={settingsDraft.strictGrounding}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, strictGrounding: e.target.checked })
                }
                className="accent-seal-600"
              />
              <span className="text-ink-800 dark:text-paper-200">
                Bắt buộc có trích dẫn tới từng trang và từ chối khi thiếu căn cứ.
              </span>
            </label>
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={settingsDraft.enableOcr}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, enableOcr: e.target.checked })
                }
                className="accent-seal-600"
              />
              <span className="text-ink-800 dark:text-paper-200">
                Tự động nhận diện OCR tiếng Việt cho tài liệu scan.
              </span>
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="submit"
              disabled={savingSettings}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-medium bg-seal-600 text-paper-50 hover:bg-seal-700 disabled:opacity-60 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{savingSettings ? 'Đang lưu...' : 'Lưu cài đặt'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                resetDemoData();
                pushToast({ variant: 'info', title: 'Đã khôi phục dữ liệu mẫu mặc định' });
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-medium border border-paper-300 dark:border-night-700 text-ink-700 dark:text-paper-200 hover:bg-paper-200/70 dark:hover:bg-night-850 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Khôi phục dữ liệu mẫu</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
