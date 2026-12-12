import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Building2, Check, Copy, Mail, UserPlus, X } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import type { OrganizationCategory, Workspace, WorkspaceInvitation, WorkspaceRole } from '../../types/entities';
import {
  buildWorkspacePath,
  ORG_CATEGORY_LABELS,
  WORKSPACE_ACCENT_STYLES,
} from '../../utils/workspaceScope';

const ACCENT_KEYS = ['seal', 'slateink', 'emerald', 'amber', 'ink'];
const CATEGORY_KEYS: OrganizationCategory[] = ['school', 'company', 'agency', 'research', 'other'];

export function CreateOrganizationModal() {
  const navigate = useNavigate();
  const isOpen = useAppStore((s) => s.createOrgModalOpen);
  const setOpen = useAppStore((s) => s.setCreateOrgModalOpen);
  const createOrganizationWorkspace = useAppStore((s) => s.createOrganizationWorkspace);
  const inviteMemberToWorkspace = useAppStore((s) => s.inviteMemberToWorkspace);
  const pushToast = useAppStore((s) => s.pushToast);

  const [step, setStep] = useState<1 | 2>(1);
  const [name, setName] = useState('');
  const [orgCategory, setOrgCategory] = useState<OrganizationCategory>('school');
  const [accentColor, setAccentColor] = useState('seal');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);

  const [createdWorkspace, setCreatedWorkspace] = useState<Workspace | null>(null);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<WorkspaceRole>('member');
  const [sentInvites, setSentInvites] = useState<WorkspaceInvitation[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const resetAndClose = () => {
    setOpen(false);
    setTimeout(() => {
      setStep(1);
      setName('');
      setOrgCategory('school');
      setAccentColor('seal');
      setDescription('');
      setError(null);
      setCreatedWorkspace(null);
      setInviteEmail('');
      setInviteRole('member');
      setSentInvites([]);
    }, 150);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim()) {
      setError('Vui lòng nhập tên tổ chức.');
      return;
    }
    const ws = createOrganizationWorkspace({
      name: name.trim(),
      orgCategory,
      accentColor,
      description,
    });
    setCreatedWorkspace(ws);
    setStep(2);
    pushToast({
      variant: 'success',
      title: `Đã tạo tổ chức "${ws.name}"`,
      description: 'Bạn là Chủ sở hữu của không gian tổ chức này.',
    });
    navigate(buildWorkspacePath(ws.id, ''));
  };

  const handleSendInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!createdWorkspace) return;
    setError(null);
    const res = inviteMemberToWorkspace({
      workspaceId: createdWorkspace.id,
      email: inviteEmail,
      role: inviteRole,
    });
    if (!res.ok || !res.invitation) {
      setError(res.error ?? 'Không thể gửi lời mời.');
      return;
    }
    setSentInvites((prev) => [res.invitation!, ...prev]);
    setInviteEmail('');
    pushToast({
      variant: 'success',
      title: 'Đã tạo lời mời thành viên',
      description: `Mã mời ${res.invitation.token} đã sẵn sàng gửi cho ${res.invitation.email}.`,
    });
  };

  const handleCopyToken = (inv: WorkspaceInvitation) => {
    try {
      navigator.clipboard?.writeText(inv.token);
    } catch {
      // ignore
    }
    setCopiedId(inv.id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[65] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={resetAndClose}
            className="fixed inset-0 bg-ink-950/50 backdrop-blur-xs"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={step === 1 ? 'Tạo tổ chức mới' : 'Mời thành viên đầu tiên'}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.16 }}
            className="relative z-10 w-full max-w-lg rounded-lg bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-700 shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-paper-300 dark:border-night-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Building2 className="w-4 h-4 text-seal-600 dark:text-seal-400" />
                <h2 className="font-display text-lg font-semibold text-ink-900 dark:text-paper-100">
                  {step === 1 ? 'Tạo tổ chức mới' : 'Mời thành viên đầu tiên'}
                </h2>
              </div>
              <button
                type="button"
                onClick={resetAndClose}
                aria-label="Đóng"
                className="p-1 text-ink-400 hover:text-ink-900 dark:hover:text-paper-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {step === 1 ? (
              <form onSubmit={handleCreate} className="p-5 space-y-4">
                {error && (
                  <p role="alert" className="text-xs text-seal-600 dark:text-seal-400">
                    {error}
                  </p>
                )}

                <div>
                  <label htmlFor="org-name" className="block text-xs font-medium text-ink-700 dark:text-paper-200 mb-1">
                    Tên tổ chức / đơn vị
                  </label>
                  <input
                    id="org-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ví dụ: Khoa Công nghệ Thông tin, Công ty ABC..."
                    className="w-full px-3 py-2 text-sm rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-950 focus:outline-none focus:border-ink-900 dark:focus:border-paper-200"
                  />
                </div>

                <div>
                  <label htmlFor="org-category" className="block text-xs font-medium text-ink-700 dark:text-paper-200 mb-1">
                    Loại hình tổ chức
                  </label>
                  <select
                    id="org-category"
                    value={orgCategory}
                    onChange={(e) => setOrgCategory(e.target.value as OrganizationCategory)}
                    className="w-full px-3 py-2 text-sm rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-950 focus:outline-none focus:border-ink-900 dark:focus:border-paper-200"
                  >
                    {CATEGORY_KEYS.map((cat) => (
                      <option key={cat} value={cat}>
                        {ORG_CATEGORY_LABELS[cat]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <p className="text-xs font-medium text-ink-700 dark:text-paper-200 mb-1.5">
                    Màu nhận diện
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {ACCENT_KEYS.map((key) => {
                      const style = WORKSPACE_ACCENT_STYLES[key];
                      const active = accentColor === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setAccentColor(key)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs cursor-pointer transition-colors ${
                            active
                              ? 'border-ink-900 dark:border-paper-100 bg-paper-200/80 dark:bg-night-850 font-semibold'
                              : 'border-paper-300 dark:border-night-700 text-ink-600 dark:text-night-300'
                          }`}
                        >
                          <span className={`w-2.5 h-2.5 rounded-full ${style.dot}`} />
                          <span>{style.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label htmlFor="org-desc" className="block text-xs font-medium text-ink-700 dark:text-paper-200 mb-1">
                    Mô tả ngắn (tùy chọn)
                  </label>
                  <textarea
                    id="org-desc"
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Mục đích sử dụng kho tài liệu chung của đơn vị..."
                    className="w-full px-3 py-2 text-sm rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-950 focus:outline-none focus:border-ink-900 dark:focus:border-paper-200"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-paper-200 dark:border-night-800">
                  <button
                    type="button"
                    onClick={resetAndClose}
                    className="px-3.5 py-2 rounded-md border border-paper-300 dark:border-night-700 text-xs font-medium text-ink-700 dark:text-paper-200 cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-md bg-seal-600 hover:bg-seal-700 text-paper-50 text-xs font-medium cursor-pointer"
                  >
                    Tạo tổ chức
                  </button>
                </div>
              </form>
            ) : (
              <div className="p-5 space-y-4">
                <p className="text-xs text-ink-600 dark:text-night-300 leading-relaxed">
                  Tổ chức <strong>{createdWorkspace?.name}</strong> đã được tạo (hạn mức 20 GB · 2.000 tài liệu). Mời đồng nghiệp ngay hoặc thực hiện sau trong mục Cài đặt không gian.
                </p>

                {error && (
                  <p role="alert" className="text-xs text-seal-600 dark:text-seal-400">
                    {error}
                  </p>
                )}

                <form onSubmit={handleSendInvite} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                    <div className="sm:col-span-7">
                      <label htmlFor="first-invite-email" className="sr-only">
                        Email thành viên
                      </label>
                      <div className="relative">
                        <Mail className="w-3.5 h-3.5 text-ink-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          id="first-invite-email"
                          type="email"
                          required
                          value={inviteEmail}
                          onChange={(e) => setInviteEmail(e.target.value)}
                          placeholder="email@donvi.edu.vn"
                          className="w-full pl-8 pr-3 py-2 text-xs rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-950"
                        />
                      </div>
                    </div>
                    <div className="sm:col-span-5">
                      <label htmlFor="first-invite-role" className="sr-only">
                        Vai trò
                      </label>
                      <select
                        id="first-invite-role"
                        value={inviteRole}
                        onChange={(e) => setInviteRole(e.target.value as WorkspaceRole)}
                        className="w-full px-2.5 py-2 text-xs rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-950"
                      >
                        <option value="admin">Quản trị</option>
                        <option value="editor">Biên tập viên</option>
                        <option value="member">Thành viên</option>
                        <option value="guest">Khách (chỉ xem)</option>
                      </select>
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-ink-900 dark:bg-paper-100 text-paper-50 dark:text-ink-900 text-xs font-medium cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Gửi lời mời</span>
                  </button>
                </form>

                {sentInvites.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-paper-200 dark:border-night-800">
                    <p className="text-[11px] font-mono uppercase tracking-wider text-ink-500 dark:text-night-400">
                      Lời mời đã tạo ({sentInvites.length})
                    </p>
                    {sentInvites.map((inv) => (
                      <div
                        key={inv.id}
                        className="flex items-center justify-between gap-2 p-2.5 rounded-md bg-paper-100 dark:bg-night-950 border border-paper-200 dark:border-night-800 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="font-medium text-ink-900 dark:text-paper-100 truncate">
                            {inv.email}
                          </p>
                          <p className="text-[11px] font-mono text-ink-500 dark:text-night-400">
                            Mã mời: <strong className="text-seal-600 dark:text-seal-400">{inv.token}</strong>
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopyToken(inv)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-paper-300 dark:border-night-700 text-[11px] text-ink-700 dark:text-paper-200 cursor-pointer shrink-0"
                        >
                          {copiedId === inv.id ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-600" />
                              Đã chép
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              Chép mã
                            </>
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-paper-200 dark:border-night-800">
                  <button
                    type="button"
                    onClick={resetAndClose}
                    className="px-4 py-2 rounded-md bg-seal-600 hover:bg-seal-700 text-paper-50 text-xs font-medium cursor-pointer"
                  >
                    {sentInvites.length > 0 ? 'Hoàn tất & vào tổ chức' : 'Bỏ qua, vào tổ chức ngay'}
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
