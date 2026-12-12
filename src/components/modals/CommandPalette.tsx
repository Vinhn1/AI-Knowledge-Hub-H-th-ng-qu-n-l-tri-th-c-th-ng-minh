import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  FileText,
  FolderKanban,
  FolderPlus,
  Home,
  LogOut,
  MessageSquareText,
  Moon,
  Search,
  Settings,
  ShieldCheck,
  Sun,
  X,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useWorkspaceScope } from '../../hooks/useWorkspaceScope';
import { normalizeVietnamese } from '../../utils/knowledgeEngine';
import { canAccessWorkspaceSubRoute } from '../../utils/workspaceScope';

export function CommandPalette() {
  const navigate = useNavigate();
  const isOpen = useAppStore((s) => s.commandPaletteOpen);
  const setOpen = useAppStore((s) => s.setCommandPaletteOpen);
  const theme = useAppStore((s) => s.theme);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const currentUser = useAppStore((s) => s.currentUser);
  const openDocumentPreview = useAppStore((s) => s.openDocumentPreview);
  const addFolder = useAppStore((s) => s.addFolder);
  const pushToast = useAppStore((s) => s.pushToast);
  const logout = useAppStore((s) => s.logout);

  const {
    activeWorkspace,
    activeWorkspaceId,
    effectiveRole,
    capabilities,
    documents: accessibleDocs,
    repositories: accessibleRepos,
    wsPath,
  } = useWorkspaceScope();

  const [query, setQuery] = useState('');
  const [creatingFolder, setCreatingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [targetRepoId, setTargetRepoId] = useState(accessibleRepos[0]?.id ?? '');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen(!useAppStore.getState().commandPaletteOpen);
      } else if (e.key === 'Escape' && useAppStore.getState().commandPaletteOpen) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setOpen]);

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      setCreatingFolder(false);
      setNewFolderName('');
    } else if (accessibleRepos[0]?.id && !accessibleRepos.some((r) => r.id === targetRepoId)) {
      setTargetRepoId(accessibleRepos[0].id);
    }
  }, [isOpen, accessibleRepos, targetRepoId]);

  const quickNav = useMemo(() => {
    const base = [
      { label: 'Trang chủ', slug: '', path: wsPath(), shortcut: 'G H', icon: Home },
      { label: 'Hỏi đáp AI', slug: 'hoi-dap', path: wsPath('hoi-dap'), shortcut: 'G C', icon: MessageSquareText },
      { label: 'Kho tài liệu', slug: 'kho', path: wsPath('kho'), shortcut: 'G R', icon: FolderKanban },
      { label: 'Sổ tay của tôi', slug: 'so-tay', path: wsPath('so-tay'), shortcut: 'G N', icon: BookOpen },
      { label: 'Tìm kiếm thông minh', slug: 'tim-kiem', path: wsPath('tim-kiem'), shortcut: 'G S', icon: Search },
      { label: 'Đồ thị tri thức', slug: 'do-thi', path: wsPath('do-thi'), shortcut: 'G G', icon: FolderKanban },
      { label: 'So sánh & Phân tích', slug: 'so-sanh', path: wsPath('so-sanh'), shortcut: 'G A', icon: FolderKanban },
      { label: 'Xử lý OCR', slug: 'xu-ly', path: wsPath('xu-ly'), shortcut: 'G P', icon: FolderKanban },
      { label: 'Kiểm tra độ chuẩn AI', slug: 'kiem-tra-ai', path: wsPath('kiem-tra-ai'), shortcut: 'G E', icon: ShieldCheck },
      { label: 'Cài đặt không gian', slug: 'cai-dat', path: wsPath('cai-dat'), shortcut: 'G W', icon: Settings },
    ].filter((item) => canAccessWorkspaceSubRoute(activeWorkspace, effectiveRole, item.slug));

    if (currentUser.isPlatformAdmin) {
      base.push({
        label: 'Quản trị hệ thống',
        slug: 'admin',
        path: '/admin',
        shortcut: 'G M',
        icon: ShieldCheck,
      });
    }
    return base;
  }, [activeWorkspace, effectiveRole, currentUser.isPlatformAdmin, wsPath]);

  const matchedDocs = useMemo(() => {
    const norm = normalizeVietnamese(query);
    if (!norm) return accessibleDocs.slice(0, 5);
    return accessibleDocs
      .filter((d) =>
        normalizeVietnamese(
          `${d.title} ${d.metadata.documentNumber ?? ''} ${d.fileName} ${d.topics.join(' ')}`
        ).includes(norm)
      )
      .slice(0, 6);
  }, [accessibleDocs, query]);

  const matchedNav = useMemo(() => {
    const norm = normalizeVietnamese(query);
    if (!norm) return quickNav;
    return quickNav.filter((item) => normalizeVietnamese(item.label).includes(norm));
  }, [quickNav, query]);

  const repoMap = useMemo(
    () => new Map(accessibleRepos.map((r) => [r.id, r.name])),
    [accessibleRepos]
  );

  const handleCreateInlineFolder = () => {
    const trimmed = newFolderName.trim();
    const repoId = targetRepoId || accessibleRepos[0]?.id;
    if (!trimmed || !repoId || !activeWorkspaceId) return;
    addFolder({
      id: `folder-${Date.now()}`,
      workspaceId: activeWorkspaceId,
      repositoryId: repoId,
      parentId: null,
      name: trimmed,
      createdBy: currentUser.id,
      createdAt: new Date().toISOString().slice(0, 10),
    });
    pushToast({ variant: 'success', title: `Đã tạo thư mục "${trimmed}"` });
    setOpen(false);
    navigate(wsPath(`kho/${repoId}`));
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 bg-ink-950/50"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Tìm nhanh AI Knowledge Hub"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.14 }}
            className="relative z-10 w-full max-w-xl rounded-md bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-700 shadow-2xl overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 py-3 border-b border-paper-300 dark:border-night-800">
              <Search className="w-4 h-4 text-ink-500 shrink-0" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && query.trim()) {
                    setOpen(false);
                    navigate(wsPath(`tim-kiem?q=${encodeURIComponent(query.trim())}`));
                  }
                }}
                placeholder={`Tìm nhanh trong ${activeWorkspace?.name ?? 'không gian hiện tại'}...`}
                className="flex-1 bg-transparent text-sm text-ink-900 dark:text-paper-100 placeholder:text-ink-400 dark:placeholder:text-night-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Đóng"
                className="p-1 text-ink-400 hover:text-ink-900 dark:hover:text-paper-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-[62vh] overflow-y-auto p-3 space-y-4">
              {query.trim() && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      navigate(wsPath(`hoi-dap?q=${encodeURIComponent(query.trim())}`));
                    }}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-md bg-seal-600 text-paper-50 hover:bg-seal-700 text-left text-xs font-medium cursor-pointer"
                  >
                    <span className="truncate">Hỏi AI: &ldquo;{query.trim()}&rdquo;</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      navigate(wsPath(`tim-kiem?q=${encodeURIComponent(query.trim())}`));
                    }}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-md border border-paper-300 dark:border-night-700 text-ink-800 dark:text-paper-100 hover:bg-paper-200/70 dark:hover:bg-night-850 text-left text-xs cursor-pointer"
                  >
                    <span className="truncate">Tìm: &ldquo;{query.trim()}&rdquo;</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </button>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 px-1">
                {capabilities.canCreateRepoOrFolder && accessibleRepos.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setCreatingFolder((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs border border-paper-300 dark:border-night-700 text-ink-700 dark:text-paper-200 hover:bg-paper-200/70 dark:hover:bg-night-850 cursor-pointer"
                  >
                    <FolderPlus className="w-3.5 h-3.5" />
                    <span>Tạo thư mục</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs border border-paper-300 dark:border-night-700 text-ink-700 dark:text-paper-200 hover:bg-paper-200/70 dark:hover:bg-night-850 cursor-pointer"
                >
                  {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                  <span>{theme === 'dark' ? 'Giấy sáng' : 'Giấy đêm'}</span>
                </button>
              </div>

              {creatingFolder && capabilities.canCreateRepoOrFolder && accessibleRepos.length > 0 && (
                <div className="p-3 rounded-md bg-paper-100 dark:bg-night-850 border border-paper-300 dark:border-night-700 space-y-2 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <select
                      value={targetRepoId}
                      onChange={(e) => setTargetRepoId(e.target.value)}
                      className="px-2.5 py-1.5 rounded-md bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-700"
                    >
                      {accessibleRepos.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={newFolderName}
                      onChange={(e) => setNewFolderName(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleCreateInlineFolder()}
                      placeholder="Tên thư mục..."
                      className="px-2.5 py-1.5 rounded-md bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-700"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setCreatingFolder(false)}
                      className="px-2.5 py-1 text-ink-500 cursor-pointer"
                    >
                      Hủy
                    </button>
                    <button
                      type="button"
                      disabled={!newFolderName.trim()}
                      onClick={handleCreateInlineFolder}
                      className="px-3 py-1 rounded-md bg-seal-600 text-paper-50 font-medium disabled:opacity-50 cursor-pointer"
                    >
                      Tạo
                    </button>
                  </div>
                </div>
              )}

              <div>
                <p className="px-2 pb-1 text-[11px] text-ink-500 dark:text-night-400">
                  Hồ sơ trong {activeWorkspace?.name ?? 'không gian'} ({matchedDocs.length})
                </p>
                {matchedDocs.length === 0 ? (
                  <p className="px-2.5 py-2 text-xs text-ink-400 dark:text-night-500">
                    Không có tài liệu khớp từ khóa trong không gian hiện tại.
                  </p>
                ) : (
                  <div className="space-y-0.5">
                    {matchedDocs.map((doc) => (
                      <button
                        key={doc.id}
                        type="button"
                        onClick={() => {
                          setOpen(false);
                          openDocumentPreview(doc.id, 1);
                        }}
                        className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md hover:bg-paper-200/70 dark:hover:bg-night-850 text-left cursor-pointer"
                      >
                        <FileText
                          className={`w-3.5 h-3.5 shrink-0 ${
                            doc.legalStatus === 'expired'
                              ? 'text-seal-600 dark:text-seal-400'
                              : 'text-ink-400 dark:text-night-400'
                          }`}
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-ink-900 dark:text-paper-100 truncate">
                            {doc.title}
                          </p>
                          <p className="text-[11px] text-ink-500 dark:text-night-400 truncate">
                            <span className="font-mono">{doc.metadata.documentNumber ?? '---'}</span> ·{' '}
                            {repoMap.get(doc.repositoryId) ?? 'Kho'}
                            {doc.legalStatus === 'expired' && ' · Hết hiệu lực'}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <p className="px-2 pb-1 text-[11px] text-ink-500 dark:text-night-400">Đi nhanh</p>
                <div className="grid grid-cols-2 gap-1">
                  {matchedNav.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.path}
                        type="button"
                        onClick={() => {
                          setOpen(false);
                          navigate(item.path);
                        }}
                        className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md hover:bg-paper-200/70 dark:hover:bg-night-850 text-left text-xs text-ink-700 dark:text-paper-200 cursor-pointer"
                      >
                        <span className="flex items-center gap-2 truncate">
                          <Icon className="w-3.5 h-3.5 text-ink-400 shrink-0" />
                          <span className="truncate">{item.label}</span>
                        </span>
                        <kbd className="font-mono text-[10px] text-ink-400 shrink-0">{item.shortcut}</kbd>
                      </button>
                    );
                  })}
                </div>
                <div className="mt-2 pt-2 border-t border-paper-200 dark:border-night-800">
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      logout();
                      navigate('/', { replace: true });
                    }}
                    className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md hover:bg-seal-50 dark:hover:bg-seal-950/40 text-left text-xs text-seal-600 dark:text-seal-400 cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <LogOut className="w-3.5 h-3.5 shrink-0" />
                      <span>{currentUser.role === 'guest' ? 'Rời chế độ Khách' : 'Đăng xuất'}</span>
                    </span>
                    <span className="text-[11px] text-ink-400 dark:text-night-400">Về trang chủ</span>
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
