import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ChevronLeft,
  Filter,
  FolderPlus,
  Lock,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { folderService } from '../services/folderService';
import {
  explainDocumentAccess,
  formatFileSize,
  getRoleCapabilities,
  normalizeVietnamese,
} from '../utils/knowledgeEngine';
import { EmptyState } from '../components/ui/EmptyState';
import { KhoSubNav } from '../components/ui/ArchivalPrimitives';
import { UploadDocumentModal } from '../components/modals/UploadDocumentModal';
import type { Document } from '../types/entities';

function docStatusDot(doc: Document) {
  if (doc.status === 'error') {
    return { dot: 'bg-seal-600 dark:bg-seal-400', label: 'Lỗi OCR', text: 'text-seal-600 dark:text-seal-400' };
  }
  if (doc.status === 'processing' || doc.status === 'pending') {
    return { dot: 'bg-umber-600 dark:bg-umber-400', label: 'Đang xử lý', text: 'text-umber-600 dark:text-umber-400' };
  }
  if (doc.legalStatus === 'expired') {
    return { dot: 'bg-seal-600 dark:bg-seal-400', label: 'Hết hạn', text: 'text-seal-600 dark:text-seal-400' };
  }
  if (doc.legalStatus === 'amended') {
    return { dot: 'bg-umber-600 dark:bg-umber-400', label: 'Sửa đổi', text: 'text-ink-600 dark:text-night-400' };
  }
  return { dot: 'bg-slateink-600 dark:bg-slateink-400', label: 'Hiệu lực', text: 'text-ink-600 dark:text-night-400' };
}

const SPINE_COLORS = [
  'bg-ink-800 dark:bg-paper-300',
  'bg-umber-600 dark:bg-umber-400',
  'bg-slateink-700 dark:bg-slateink-400',
  'bg-seal-600 dark:bg-seal-400',
];

export function RepositoriesPage() {
  const { repoId } = useParams<{ repoId?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const urlTopicFilter = searchParams.get('topic') ?? '';

  const repositories = useAppStore((s) => s.repositories);
  const folders = useAppStore((s) => s.folders);
  const documents = useAppStore((s) => s.documents);
  const permissions = useAppStore((s) => s.permissions);
  const currentUser = useAppStore((s) => s.currentUser);
  const addRepository = useAppStore((s) => s.addRepository);
  const renameRepository = useAppStore((s) => s.renameRepository);
  const deleteRepository = useAppStore((s) => s.deleteRepository);
  const addFolder = useAppStore((s) => s.addFolder);
  const renameFolder = useAppStore((s) => s.renameFolder);
  const deleteFolder = useAppStore((s) => s.deleteFolder);
  const moveDocumentToFolder = useAppStore((s) => s.moveDocumentToFolder);
  const deleteDocuments = useAppStore((s) => s.deleteDocuments);
  const openDocumentPreview = useAppStore((s) => s.openDocumentPreview);
  const openAccessTransparencyModal = useAppStore((s) => s.openAccessTransparencyModal);
  const pushToast = useAppStore((s) => s.pushToast);

  const caps = getRoleCapabilities(currentUser.role);

  const [selectedFolderId, setSelectedFolderId] = useState<string | 'all'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [formatFilter, setFormatFilter] = useState('all');
  const [legalFilter, setLegalFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [filterOpen, setFilterOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  const [showNewRepo, setShowNewRepo] = useState(false);
  const [newRepoName, setNewRepoName] = useState('');
  const [newRepoCode, setNewRepoCode] = useState('');

  const [renamingRepo, setRenamingRepo] = useState(false);
  const [renameRepoName, setRenameRepoName] = useState('');
  const [confirmDeleteRepo, setConfirmDeleteRepo] = useState(false);

  const [creatingFolder, setCreatingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [renamingFolderId, setRenamingFolderId] = useState<string | null>(null);
  const [renameFolderName, setRenameFolderName] = useState('');
  const [uploadOpen, setUploadOpen] = useState(false);
  const [selectedDocIds, setSelectedDocIds] = useState<string[]>([]);
  const [draggedDocId, setDraggedDocId] = useState<string | null>(null);
  const [dragOverFolderId, setDragOverFolderId] = useState<string | null>(null);

  const activeRepo = useMemo(
    () => repositories.find((r) => r.id === repoId),
    [repositories, repoId]
  );

  const repoFolders = useMemo(
    () => (activeRepo ? folders.filter((f) => f.repositoryId === activeRepo.id) : []),
    [folders, activeRepo]
  );

  const repoNameMap = useMemo(() => new Map(repositories.map((r) => [r.id, r.name])), [repositories]);

  const { visibleDocuments, hiddenDocuments } = useMemo(() => {
    const visible: Document[] = [];
    const hidden: Document[] = [];
    documents.forEach((doc) => {
      const repo = repositories.find((r) => r.id === doc.repositoryId);
      const check = explainDocumentAccess(doc, repo, currentUser, permissions);
      if (check.canView) visible.push(doc);
      else hidden.push(doc);
    });
    return { visibleDocuments: visible, hiddenDocuments: hidden };
  }, [documents, repositories, currentUser, permissions]);

  const topicFilteredDocs = useMemo(() => {
    if (!urlTopicFilter) return [];
    const norm = normalizeVietnamese(urlTopicFilter);
    return visibleDocuments.filter(
      (d) =>
        d.topics.some((t) => normalizeVietnamese(t) === norm) ||
        normalizeVietnamese(d.title).includes(norm)
    );
  }, [urlTopicFilter, visibleDocuments]);

  const filteredDocs = useMemo(() => {
    if (!activeRepo) return [];
    const norm = normalizeVietnamese(searchTerm);
    return visibleDocuments
      .filter((d) => {
        if (d.repositoryId !== activeRepo.id) return false;
        if (selectedFolderId !== 'all') {
          const childIds = new Set(
            repoFolders.filter((f) => f.parentId === selectedFolderId).map((f) => f.id)
          );
          if (d.folderId !== selectedFolderId && !childIds.has(d.folderId)) return false;
        }
        if (formatFilter !== 'all' && d.format !== formatFilter) return false;
        if (legalFilter !== 'all' && (d.legalStatus ?? 'effective') !== legalFilter) return false;
        const docDate = (d.updatedAt || d.uploadedAt).slice(0, 10);
        if (dateFrom && docDate < dateFrom) return false;
        if (dateTo && docDate > dateTo) return false;
        if (
          norm &&
          !normalizeVietnamese(
            `${d.title} ${d.metadata.documentNumber ?? ''} ${d.fileName}`
          ).includes(norm)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [
    activeRepo,
    visibleDocuments,
    selectedFolderId,
    repoFolders,
    formatFilter,
    legalFilter,
    dateFrom,
    dateTo,
    searchTerm,
  ]);

  const activeRepoHiddenDocs = useMemo(
    () => (activeRepo ? hiddenDocuments.filter((d) => d.repositoryId === activeRepo.id) : hiddenDocuments),
    [activeRepo, hiddenDocuments]
  );

  const activeFolder = useMemo(
    () => (selectedFolderId !== 'all' ? repoFolders.find((f) => f.id === selectedFolderId) : undefined),
    [selectedFolderId, repoFolders]
  );

  const activeFilterCount =
    (formatFilter !== 'all' ? 1 : 0) +
    (legalFilter !== 'all' ? 1 : 0) +
    (dateFrom ? 1 : 0) +
    (dateTo ? 1 : 0);

  const handleCreateRepo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRepoName.trim()) return;
    try {
      const repo = await folderService.createRepository({
        name: newRepoName.trim(),
        code: newRepoCode.trim() || 'KHO',
        description: '',
        ownerId: currentUser.id,
        ownerName: currentUser.fullName,
        visibility: 'organization',
        color: 'umber',
      });
      addRepository(repo);
      const defaultFolder = await folderService.createFolder({
        repositoryId: repo.id,
        parentId: null,
        name: 'Tài liệu chung',
        createdBy: currentUser.id,
      });
      addFolder(defaultFolder);
      setNewRepoName('');
      setNewRepoCode('');
      setShowNewRepo(false);
      pushToast({ variant: 'success', title: `Đã tạo ${repo.name}` });
    } catch (err) {
      pushToast({
        variant: 'error',
        title: err instanceof Error ? err.message : 'Không thể tạo kho',
      });
    }
  };

  const handleCreateFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRepo || !newFolderName.trim()) return;
    const folder = await folderService.createFolder({
      repositoryId: activeRepo.id,
      parentId: null,
      name: newFolderName.trim(),
      createdBy: currentUser.id,
    });
    addFolder(folder);
    setNewFolderName('');
    setCreatingFolder(false);
    pushToast({ variant: 'success', title: `Đã tạo thư mục ${folder.name}` });
  };

  const handleDeleteSelected = () => {
    if (selectedDocIds.length === 0) return;
    deleteDocuments(selectedDocIds);
    setSelectedDocIds([]);
    setMoreOpen(false);
    pushToast({ variant: 'success', title: `Đã xóa ${selectedDocIds.length} văn bản` });
  };

  const handleRenameRepoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRepo || !renameRepoName.trim()) return;
    renameRepository(activeRepo.id, renameRepoName.trim());
    setRenamingRepo(false);
    pushToast({ variant: 'success', title: `Đã đổi tên kho thành "${renameRepoName.trim()}"` });
  };

  const handleDeleteRepoConfirm = () => {
    if (!activeRepo) return;
    const removedName = activeRepo.name;
    deleteRepository(activeRepo.id);
    setConfirmDeleteRepo(false);
    setMoreOpen(false);
    setSelectedFolderId('all');
    setSelectedDocIds([]);
    navigate('/repositories');
    pushToast({ variant: 'success', title: `Đã xóa kho ${removedName}` });
  };

  const handleRenameFolderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!renamingFolderId || !renameFolderName.trim()) return;
    renameFolder(renamingFolderId, renameFolderName.trim());
    setRenamingFolderId(null);
    pushToast({ variant: 'success', title: `Đã đổi tên thư mục thành "${renameFolderName.trim()}"` });
  };

  const handleDeleteActiveFolder = () => {
    if (!activeFolder) return;
    const name = activeFolder.name;
    deleteFolder(activeFolder.id);
    setSelectedFolderId('all');
    setMoreOpen(false);
    pushToast({ variant: 'success', title: `Đã xóa thư mục ${name}` });
  };

  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 py-6 space-y-6">
      <KhoSubNav />

      {/* Header Row: Title (<= 4 words) + 1 primary CTA + max 2 secondary */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          {activeRepo && (
            <button
              type="button"
              onClick={() => {
                setSelectedFolderId('all');
                setSelectedDocIds([]);
                navigate('/repositories');
              }}
              aria-label="Quay lại tủ hồ sơ"
              className="p-1.5 -ml-1.5 text-ink-500 hover:text-ink-900 dark:hover:text-paper-100 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}
          <h2 className="font-display text-xl font-semibold text-ink-900 dark:text-paper-100 truncate">
            {activeRepo ? activeRepo.name : 'Tủ hồ sơ'}
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0 relative">
          {activeRepo && (
            <button
              type="button"
              onClick={() => {
                setFilterOpen((v) => !v);
                setMoreOpen(false);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                activeFilterCount > 0 || filterOpen
                  ? 'border-seal-600 text-seal-600 dark:border-seal-400 dark:text-seal-400 bg-seal-50/70 dark:bg-seal-950/30'
                  : 'border-paper-300 dark:border-night-700 text-ink-700 dark:text-paper-200 hover:border-ink-600'
              }`}
            >
              <Filter className="w-3.5 h-3.5" />
              Lọc{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
            </button>
          )}

          {caps.canUploadDocument && (
            <button
              type="button"
              onClick={() => setUploadOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-medium bg-seal-600 hover:bg-seal-700 dark:bg-seal-500 text-paper-50 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              Tải lên
            </button>
          )}

          {(caps.canCreateRepoOrFolder || selectedDocIds.length > 0) && (
            <button
              type="button"
              onClick={() => {
                setMoreOpen((v) => !v);
                setFilterOpen(false);
              }}
              aria-label="Thao tác khác"
              className="p-2 rounded-md border border-paper-300 dark:border-night-700 text-ink-600 dark:text-night-400 hover:text-ink-900 dark:hover:text-paper-100 cursor-pointer"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>
          )}

          {/* Filter Popover */}
          {filterOpen && activeRepo && (
            <div className="absolute right-0 top-full mt-2 w-72 p-3.5 rounded-lg bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-700 shadow-xl z-30 space-y-3 text-xs">
              <div>
                <label className="block text-ink-500 dark:text-night-400 mb-1">Định dạng</label>
                <select
                  aria-label="Lọc định dạng"
                  value={formatFilter}
                  onChange={(e) => setFormatFilter(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded bg-paper-100 dark:bg-night-950 border border-paper-300 dark:border-night-700 text-ink-900 dark:text-paper-100"
                >
                  <option value="all">Tất cả</option>
                  <option value="pdf">PDF</option>
                  <option value="docx">DOCX</option>
                  <option value="xlsx">XLSX</option>
                  <option value="txt">TXT</option>
                </select>
              </div>
              <div>
                <label className="block text-ink-500 dark:text-night-400 mb-1">Hiệu lực</label>
                <select
                  aria-label="Lọc hiệu lực"
                  value={legalFilter}
                  onChange={(e) => setLegalFilter(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded bg-paper-100 dark:bg-night-950 border border-paper-300 dark:border-night-700 text-ink-900 dark:text-paper-100"
                >
                  <option value="all">Tất cả</option>
                  <option value="effective">Còn hiệu lực</option>
                  <option value="amended">Được sửa đổi</option>
                  <option value="expired">Hết hiệu lực</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-ink-500 dark:text-night-400 mb-1">Từ ngày</label>
                  <input
                    type="date"
                    aria-label="Từ ngày"
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                    className="w-full px-2 py-1 rounded bg-paper-100 dark:bg-night-950 border border-paper-300 dark:border-night-700 text-ink-900 dark:text-paper-100"
                  />
                </div>
                <div>
                  <label className="block text-ink-500 dark:text-night-400 mb-1">Đến ngày</label>
                  <input
                    type="date"
                    aria-label="Đến ngày"
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                    className="w-full px-2 py-1 rounded bg-paper-100 dark:bg-night-950 border border-paper-300 dark:border-night-700 text-ink-900 dark:text-paper-100"
                  />
                </div>
              </div>
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setFormatFilter('all');
                    setLegalFilter('all');
                    setDateFrom('');
                    setDateTo('');
                  }}
                  className="text-seal-600 dark:text-seal-400 hover:underline cursor-pointer"
                >
                  Đặt lại bộ lọc
                </button>
              )}
            </div>
          )}

          {/* More Menu */}
          {moreOpen && (
            <div className="absolute right-0 top-full mt-2 w-48 rounded-md bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-700 shadow-lg py-1 z-30 text-xs">
              {!activeRepo && caps.canCreateRepoOrFolder && (
                <button
                  type="button"
                  onClick={() => {
                    setShowNewRepo(true);
                    setMoreOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-left text-ink-800 dark:text-paper-200 hover:bg-paper-200/60 dark:hover:bg-night-850 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Tạo kho
                </button>
              )}
              {activeRepo && caps.canCreateRepoOrFolder && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setCreatingFolder(true);
                      setMoreOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-left text-ink-800 dark:text-paper-200 hover:bg-paper-200/60 dark:hover:bg-night-850 cursor-pointer"
                  >
                    <FolderPlus className="w-3.5 h-3.5" />
                    Tạo thư mục
                  </button>
                  {activeFolder && (
                    <button
                      type="button"
                      onClick={() => {
                        setRenamingFolderId(activeFolder.id);
                        setRenameFolderName(activeFolder.name);
                        setMoreOpen(false);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-left text-ink-800 dark:text-paper-200 hover:bg-paper-200/60 dark:hover:bg-night-850 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Đổi tên thư mục
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setRenamingRepo(true);
                      setRenameRepoName(activeRepo.name);
                      setConfirmDeleteRepo(false);
                      setMoreOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-left text-ink-800 dark:text-paper-200 hover:bg-paper-200/60 dark:hover:bg-night-850 cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Đổi tên kho
                  </button>
                </>
              )}
              {activeRepo && activeFolder && caps.canDeleteDocument && (
                <button
                  type="button"
                  onClick={handleDeleteActiveFolder}
                  className="w-full flex items-center gap-2 px-3 py-2 text-left text-seal-600 dark:text-seal-400 hover:bg-seal-50 dark:hover:bg-seal-950/40 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Xóa thư mục
                </button>
              )}
              {activeRepo && caps.canDeleteDocument && (
                <button
                  type="button"
                  onClick={() => {
                    setConfirmDeleteRepo(true);
                    setRenamingRepo(false);
                    setMoreOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-left text-seal-600 dark:text-seal-400 hover:bg-seal-50 dark:hover:bg-seal-950/40 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Xóa kho
                </button>
              )}
              {selectedDocIds.length > 0 && caps.canDeleteDocument && (
                <button
                  type="button"
                  onClick={handleDeleteSelected}
                  className="w-full flex items-center gap-2 px-3 py-2 text-left text-seal-600 dark:text-seal-400 hover:bg-seal-50 dark:hover:bg-seal-950/40 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Xóa ({selectedDocIds.length})
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Topic filter banner when navigated from Knowledge Graph */}
      {urlTopicFilter && (
        <div className="py-3 border-y border-paper-300 dark:border-night-800 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-ink-700 dark:text-paper-200">
              Chủ đề: <strong>{urlTopicFilter}</strong> ({topicFilteredDocs.length} văn bản)
            </span>
            <button
              type="button"
              onClick={() => setSearchParams({})}
              className="inline-flex items-center gap-1 text-seal-600 dark:text-seal-400 hover:underline cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              Bỏ lọc
            </button>
          </div>
          <div className="divide-y divide-paper-300/70 dark:divide-night-800">
            {topicFilteredDocs.map((doc) => {
              const st = docStatusDot(doc);
              return (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => openDocumentPreview(doc.id, 1)}
                  className="w-full py-2.5 flex items-center justify-between gap-4 text-left hover:bg-paper-200/40 dark:hover:bg-night-900 px-2 -mx-2 rounded cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink-900 dark:text-paper-100 truncate">
                      {doc.title}
                    </p>
                    <p className="text-xs text-ink-500 dark:text-night-400 mt-0.5">
                      <span className="font-mono">{doc.metadata.documentNumber ?? '---'}</span> ·{' '}
                      {repoNameMap.get(doc.repositoryId)}
                    </p>
                  </div>
                  <span className={`inline-flex items-center gap-1.5 text-xs shrink-0 ${st.text}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                    {st.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Inline New Repository Form */}
      {showNewRepo && !activeRepo && (
        <form
          onSubmit={handleCreateRepo}
          className="p-4 rounded-lg bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-800 flex flex-wrap items-end gap-3"
        >
          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs text-ink-500 mb-1">Tên kho</label>
            <input
              type="text"
              required
              value={newRepoName}
              onChange={(e) => setNewRepoName(e.target.value)}
              placeholder="Ví dụ: Pháp chế"
              className="w-full px-3 py-1.5 rounded bg-paper-100 dark:bg-night-950 border border-paper-300 dark:border-night-700 text-sm"
            />
          </div>
          <div className="w-28">
            <label className="block text-xs text-ink-500 mb-1">Mã</label>
            <input
              type="text"
              value={newRepoCode}
              onChange={(e) => setNewRepoCode(e.target.value)}
              placeholder="PC"
              className="w-full px-3 py-1.5 rounded bg-paper-100 dark:bg-night-950 border border-paper-300 dark:border-night-700 text-sm font-mono uppercase"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-1.5 rounded bg-seal-600 text-paper-50 text-xs font-medium cursor-pointer"
          >
            Tạo
          </button>
          <button
            type="button"
            onClick={() => setShowNewRepo(false)}
            className="px-3 py-1.5 text-xs text-ink-500 cursor-pointer"
          >
            Hủy
          </button>
        </form>
      )}

      {/* VIEW 1: Tủ hồ sơ / Gáy hồ sơ (Repositories Overview) */}
      {!activeRepo ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {repositories.map((repo, idx) => {
            const repoDocs = visibleDocuments.filter((d) => d.repositoryId === repo.id);
            const sizeMb = repoDocs.reduce((sum, d) => sum + d.sizeKb / 1024, 0);
            const expiredCount = repoDocs.filter((d) => d.legalStatus === 'expired').length;
            const spineClass = SPINE_COLORS[idx % SPINE_COLORS.length];

            return (
              <Link
                key={repo.id}
                to={`/repositories/${repo.id}`}
                className="group flex rounded-md overflow-hidden bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-800 hover:border-ink-600 dark:hover:border-night-500 transition-colors"
              >
                {/* Gáy hồ sơ lưu trữ */}
                <div className={`w-2.5 shrink-0 ${spineClass}`} aria-hidden="true" />
                <div className="flex-1 p-5 flex flex-col justify-between min-w-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-display text-lg font-semibold text-ink-900 dark:text-paper-100 group-hover:text-seal-600 dark:group-hover:text-seal-400 transition-colors truncate">
                      {repo.name}
                    </h3>
                    <span className="font-mono text-xs text-ink-400 dark:text-night-400 shrink-0">
                      {repo.code}
                    </span>
                  </div>
                  <p className="text-xs text-ink-500 dark:text-night-400 mt-3 font-mono tabular-nums">
                    {repoDocs.length} văn bản · {sizeMb.toFixed(1)} MB
                    {expiredCount > 0 && (
                      <span className="text-seal-600 dark:text-seal-400"> · {expiredCount} hết hạn</span>
                    )}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        /* VIEW 2: Bên trong Kho — Bìa hồ sơ có tab + Danh sách sạch */
        <div className="space-y-4">
          {renamingRepo && (
            <form
              onSubmit={handleRenameRepoSubmit}
              className="p-3.5 rounded-lg bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-800 flex flex-wrap items-center gap-2 text-xs"
            >
              <input
                type="text"
                autoFocus
                required
                value={renameRepoName}
                onChange={(e) => setRenameRepoName(e.target.value)}
                aria-label="Tên kho mới"
                className="flex-1 min-w-[200px] px-3 py-1.5 rounded bg-paper-100 dark:bg-night-950 border border-paper-300 dark:border-night-700"
              />
              <button type="submit" className="px-3.5 py-1.5 rounded bg-seal-600 text-paper-50 font-medium cursor-pointer">
                Lưu tên
              </button>
              <button
                type="button"
                onClick={() => setRenamingRepo(false)}
                className="px-2.5 py-1.5 text-ink-500 cursor-pointer"
              >
                Hủy
              </button>
            </form>
          )}

          {confirmDeleteRepo && (
            <div className="p-3.5 rounded-lg bg-seal-50 dark:bg-seal-950/50 border border-seal-600/40 flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="text-seal-700 dark:text-seal-300 font-medium">
                Xóa kho &ldquo;{activeRepo.name}&rdquo; cùng toàn bộ thư mục và văn bản bên trong?
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmDeleteRepo(false)}
                  className="px-2.5 py-1 text-ink-600 cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  onClick={handleDeleteRepoConfirm}
                  className="px-3 py-1 rounded bg-seal-600 text-paper-50 font-medium cursor-pointer"
                >
                  Xóa kho
                </button>
              </div>
            </div>
          )}

          {renamingFolderId && (
            <form
              onSubmit={handleRenameFolderSubmit}
              className="p-3 rounded-lg bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-800 flex flex-wrap items-center gap-2 text-xs"
            >
              <input
                type="text"
                autoFocus
                required
                value={renameFolderName}
                onChange={(e) => setRenameFolderName(e.target.value)}
                aria-label="Tên thư mục mới"
                className="flex-1 min-w-[180px] px-3 py-1.5 rounded bg-paper-100 dark:bg-night-950 border border-paper-300 dark:border-night-700"
              />
              <button type="submit" className="px-3 py-1.5 rounded bg-seal-600 text-paper-50 font-medium cursor-pointer">
                Lưu
              </button>
              <button
                type="button"
                onClick={() => setRenamingFolderId(null)}
                className="px-2.5 py-1.5 text-ink-500 cursor-pointer"
              >
                Hủy
              </button>
            </form>
          )}

          {/* Folder Tabs (kiểu bìa hồ sơ có tab, hỗ trợ kéo thả tài liệu) */}
          <div className="flex items-end gap-1 border-b border-paper-300 dark:border-night-800 overflow-x-auto pt-1">
            <button
              type="button"
              onClick={() => setSelectedFolderId('all')}
              className={`px-3.5 py-2 text-xs font-medium rounded-t-md border-t border-x transition-colors whitespace-nowrap cursor-pointer ${
                selectedFolderId === 'all'
                  ? 'bg-paper-50 dark:bg-night-900 border-paper-300 dark:border-night-700 text-ink-900 dark:text-paper-100 -mb-px'
                  : 'bg-paper-200/60 dark:bg-night-950 border-transparent text-ink-500 dark:text-night-400 hover:text-ink-900 dark:hover:text-paper-100'
              }`}
            >
              Tất cả
            </button>
            {repoFolders
              .filter((f) => !f.parentId)
              .map((folder) => {
                const active = selectedFolderId === folder.id;
                const dragTarget = dragOverFolderId === folder.id;
                return (
                  <button
                    key={folder.id}
                    type="button"
                    onClick={() => setSelectedFolderId(folder.id)}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragOverFolderId(folder.id);
                    }}
                    onDragLeave={() => setDragOverFolderId(null)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragOverFolderId(null);
                      if (draggedDocId) {
                        moveDocumentToFolder(draggedDocId, folder.id);
                        setDraggedDocId(null);
                        pushToast({ variant: 'success', title: `Đã chuyển vào ${folder.name}` });
                      }
                    }}
                    className={`px-3.5 py-2 text-xs font-medium rounded-t-md border-t border-x transition-colors whitespace-nowrap cursor-pointer ${
                      dragTarget
                        ? 'bg-seal-50 border-seal-600 text-seal-700 dark:bg-seal-950/50 dark:text-seal-400'
                        : active
                          ? 'bg-paper-50 dark:bg-night-900 border-paper-300 dark:border-night-700 text-ink-900 dark:text-paper-100 -mb-px'
                          : 'bg-paper-200/60 dark:bg-night-950 border-transparent text-ink-500 dark:text-night-400 hover:text-ink-900 dark:hover:text-paper-100'
                    }`}
                  >
                    {folder.name}
                  </button>
                );
              })}

            {creatingFolder && (
              <form onSubmit={handleCreateFolder} className="inline-flex items-center gap-1 pb-1 ml-1">
                <input
                  type="text"
                  autoFocus
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  placeholder="Tên thư mục..."
                  className="px-2 py-1 text-xs rounded bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-700 w-32"
                />
                <button
                  type="submit"
                  className="px-2 py-1 rounded bg-seal-600 text-paper-50 text-[11px] cursor-pointer"
                >
                  Lưu
                </button>
              </form>
            )}
          </div>

          {/* Search inside repo */}
          <div className="relative max-w-sm">
            <Search className="w-3.5 h-3.5 text-ink-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Tìm tên hoặc số hiệu..."
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-md bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-700 text-ink-900 dark:text-paper-100 focus:outline-none focus:border-ink-600"
            />
          </div>

          {/* Clean Archival Table: Tên, Loại, Trạng thái (chấm màu), Ngày */}
          {filteredDocs.length === 0 ? (
            <EmptyState
              title="Chưa có văn bản khớp bộ lọc"
              action={
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm('');
                    setFormatFilter('all');
                    setLegalFilter('all');
                    setDateFrom('');
                    setDateTo('');
                    setSelectedFolderId('all');
                  }}
                  className="text-xs font-medium text-seal-600 dark:text-seal-400 hover:underline cursor-pointer"
                >
                  Hiện tất cả
                </button>
              }
            />
          ) : (
            <div className="overflow-x-auto bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-800 rounded-md">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-paper-300 dark:border-night-800 text-xs text-ink-500 dark:text-night-400">
                    <th className="py-2.5 pl-4 pr-2 w-8">
                      <input
                        type="checkbox"
                        aria-label="Chọn tất cả"
                        checked={
                          filteredDocs.length > 0 &&
                          selectedDocIds.length === filteredDocs.length
                        }
                        onChange={(e) =>
                          setSelectedDocIds(e.target.checked ? filteredDocs.map((d) => d.id) : [])
                        }
                        className="accent-seal-600"
                      />
                    </th>
                    <th className="py-2.5 pr-4 font-medium">Văn bản</th>
                    <th className="py-2.5 pr-4 font-medium w-20">Loại</th>
                    <th className="py-2.5 pr-4 font-medium w-28">Trạng thái</th>
                    <th className="py-2.5 pr-4 font-medium text-right w-28">Ngày</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-paper-200 dark:divide-night-800 text-sm">
                  {filteredDocs.map((doc) => {
                    const st = docStatusDot(doc);
                    const checked = selectedDocIds.includes(doc.id);
                    return (
                      <tr
                        key={doc.id}
                        draggable={caps.canEditDocument}
                        onDragStart={() => setDraggedDocId(doc.id)}
                        className="hover:bg-paper-200/45 dark:hover:bg-night-850/60 transition-colors"
                      >
                        <td className="py-3 pl-4 pr-2 align-middle">
                          <input
                            type="checkbox"
                            aria-label={`Chọn ${doc.title}`}
                            checked={checked}
                            onChange={(e) =>
                              setSelectedDocIds((prev) =>
                                e.target.checked
                                  ? [...prev, doc.id]
                                  : prev.filter((id) => id !== doc.id)
                              )
                            }
                            className="accent-seal-600"
                          />
                        </td>
                        <td className="py-3 pr-4">
                          <button
                            type="button"
                            onClick={() => openDocumentPreview(doc.id, 1)}
                            className="text-left group cursor-pointer max-w-xl block"
                          >
                            <p className="font-medium text-ink-900 dark:text-paper-100 group-hover:text-seal-600 dark:group-hover:text-seal-400 truncate">
                              {doc.title}
                            </p>
                            <p className="text-xs text-ink-500 dark:text-night-400 mt-0.5 font-mono tabular-nums">
                              {doc.metadata.documentNumber ?? '---'} · {formatFileSize(doc.sizeKb)}
                            </p>
                          </button>
                        </td>
                        <td className="py-3 pr-4 text-xs font-mono uppercase text-ink-500 dark:text-night-400">
                          {doc.format}
                        </td>
                        <td className="py-3 pr-4">
                          <span className={`inline-flex items-center gap-1.5 text-xs ${st.text}`}>
                            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${st.dot}`} />
                            {st.label}
                          </span>
                        </td>
                        <td className="py-3 pr-4 text-right text-xs font-mono tabular-nums text-ink-500 dark:text-night-400">
                          {doc.updatedAt}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Subtle RBAC Transparency line for restricted docs */}
          {activeRepoHiddenDocs.length > 0 && (
            <div className="flex items-center justify-between py-2 text-xs text-ink-500 dark:text-night-400">
              <span className="inline-flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" />
                {activeRepoHiddenDocs.length} văn bản hạn chế không hiển thị với vai trò hiện tại.
              </span>
              <button
                type="button"
                onClick={() => openAccessTransparencyModal(activeRepoHiddenDocs[0].id)}
                className="text-seal-600 dark:text-seal-400 hover:underline cursor-pointer"
              >
                Xem lý do
              </button>
            </div>
          )}
        </div>
      )}

      <UploadDocumentModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        defaultRepositoryId={activeRepo?.id}
      />
    </div>
  );
}
