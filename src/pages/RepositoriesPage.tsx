import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowRightLeft,
  BookOpen,
  ChevronLeft,
  Filter,
  FolderPlus,
  Library,
  Lock,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Share2,
  Table2,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { useWorkspaceScope } from '../hooks/useWorkspaceScope';
import { folderService } from '../services/folderService';
import { formatFileSize, normalizeVietnamese } from '../utils/knowledgeEngine';
import { EmptyState } from '../components/ui/EmptyState';
import { KhoSubNav } from '../components/ui/ArchivalPrimitives';
import { UploadDocumentModal } from '../components/modals/UploadDocumentModal';
import { ShareRepositoryModal } from '../components/workspace/ShareRepositoryModal';
import { TransferRepositoryModal } from '../components/workspace/TransferRepositoryModal';
import type { Document, Repository } from '../types/entities';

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

function getFormatSpineStyle(format: Document['format']) {
  switch (format) {
    case 'pdf':
      return {
        label: 'PDF',
        spineBg: 'bg-seal-600 dark:bg-seal-700',
        textOnSpine: 'text-paper-50',
        dotBg: 'bg-seal-600 dark:bg-seal-400',
      };
    case 'docx':
      return {
        label: 'Word',
        spineBg: 'bg-slateink-600 dark:bg-slateink-700',
        textOnSpine: 'text-paper-50',
        dotBg: 'bg-slateink-600 dark:bg-slateink-400',
      };
    case 'xlsx':
      return {
        label: 'Excel',
        spineBg: 'bg-umber-600 dark:bg-umber-700',
        textOnSpine: 'text-paper-50',
        dotBg: 'bg-umber-600 dark:bg-umber-400',
      };
    default:
      return {
        label: 'TXT',
        spineBg: 'bg-ink-700 dark:bg-night-700',
        textOnSpine: 'text-paper-50',
        dotBg: 'bg-ink-700 dark:bg-night-500',
      };
  }
}

export function RepositoriesPage() {
  const { repoId } = useParams<{ repoId?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const urlTopicFilter = searchParams.get('topic') ?? '';
  const urlUploadTrigger = searchParams.get('upload') === '1';

  const currentUser = useAppStore((s) => s.currentUser);
  const allDocuments = useAppStore((s) => s.documents);
  const permissions = useAppStore((s) => s.permissions);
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

  const {
    activeWorkspace,
    activeWorkspaceId,
    capabilities,
    repositories: accessibleRepos,
    folders: workspaceFolders,
    documents: visibleDocuments,
    sharedWithMeRepositories,
    sharedWithMeFolders,
    sharedWithMeDocuments,
    wsPath,
  } = useWorkspaceScope();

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
  const [shareRepo, setShareRepo] = useState<Repository | null>(null);
  const [transferRepo, setTransferRepo] = useState<Repository | null>(null);

  const [selectedDocIds, setSelectedDocIds] = useState<string[]>([]);
  const [draggedDocId, setDraggedDocId] = useState<string | null>(null);
  const [dragOverFolderId, setDragOverFolderId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'shelf' | 'table'>('shelf');
  const [hoveredShelfDocId, setHoveredShelfDocId] = useState<string | null>(null);

  useEffect(() => {
    if (urlUploadTrigger && capabilities.canUploadDocument) {
      setUploadOpen(true);
      const next = new URLSearchParams(searchParams);
      next.delete('upload');
      setSearchParams(next, { replace: true });
    }
  }, [urlUploadTrigger, capabilities.canUploadDocument, searchParams, setSearchParams]);

  useEffect(() => {
    setSelectedFolderId('all');
    setSelectedDocIds([]);
    setMoreOpen(false);
    setFilterOpen(false);
  }, [activeWorkspaceId, repoId]);

  const activeOwnedRepo = useMemo(
    () => accessibleRepos.find((r) => r.id === repoId),
    [accessibleRepos, repoId]
  );

  const activeSharedEntry = useMemo(
    () =>
      !activeOwnedRepo
        ? sharedWithMeRepositories.find((entry) => entry.repository.id === repoId)
        : undefined,
    [activeOwnedRepo, sharedWithMeRepositories, repoId]
  );

  const activeSharedRepo = activeSharedEntry?.repository;
  const activeRepo = activeOwnedRepo ?? activeSharedRepo;
  const isViewingSharedRepo = Boolean(activeSharedEntry);

  const sharedRepoPerm = activeSharedEntry?.permission ?? null;

  const effectiveCanUpload = isViewingSharedRepo
    ? Boolean(activeSharedEntry?.canEdit)
    : capabilities.canUploadDocument;
  const effectiveCanCreateFolder = isViewingSharedRepo
    ? Boolean(activeSharedEntry?.canEdit)
    : capabilities.canCreateRepoOrFolder;
  const effectiveCanEdit = isViewingSharedRepo
    ? Boolean(activeSharedEntry?.canEdit)
    : capabilities.canEditDocument;
  const effectiveCanDelete = isViewingSharedRepo ? false : capabilities.canDeleteDocument;
  const effectiveCanShareRepo =
    !isViewingSharedRepo &&
    activeWorkspace?.type === 'personal' &&
    capabilities.canSharePrivateRepo;
  const effectiveCanTransferRepo =
    !isViewingSharedRepo && capabilities.canCreateRepoOrFolder;

  const repoFolders = useMemo(() => {
    if (!activeRepo) return [];
    const pool = isViewingSharedRepo ? sharedWithMeFolders : workspaceFolders;
    return pool.filter((f) => f.repositoryId === activeRepo.id);
  }, [activeRepo, isViewingSharedRepo, sharedWithMeFolders, workspaceFolders]);

  const activeDocumentsPool = isViewingSharedRepo ? sharedWithMeDocuments : visibleDocuments;

  const repoNameMap = useMemo(
    () =>
      new Map([
        ...accessibleRepos.map((r) => [r.id, r.name] as const),
        ...sharedWithMeRepositories.map((entry) => [entry.repository.id, entry.repository.name] as const),
      ]),
    [accessibleRepos, sharedWithMeRepositories]
  );

  const hiddenWorkspaceDocs = useMemo(() => {
    if (isViewingSharedRepo) return [];
    const visibleIds = new Set(visibleDocuments.map((d) => d.id));
    return allDocuments.filter(
      (d) =>
        d.workspaceId === activeWorkspaceId &&
        !visibleIds.has(d.id) &&
        (!activeRepo || d.repositoryId === activeRepo.id)
    );
  }, [allDocuments, activeWorkspaceId, visibleDocuments, activeRepo, isViewingSharedRepo]);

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
    return activeDocumentsPool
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
    activeDocumentsPool,
    selectedFolderId,
    repoFolders,
    formatFilter,
    legalFilter,
    dateFrom,
    dateTo,
    searchTerm,
  ]);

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
    if (!newRepoName.trim() || !activeWorkspaceId) return;
    try {
      const isPersonal = activeWorkspace?.type === 'personal';
      const repo = await folderService.createRepository({
        workspaceId: activeWorkspaceId,
        name: newRepoName.trim(),
        code: newRepoCode.trim() || 'KHO',
        description: '',
        ownerId: currentUser.id,
        ownerName: currentUser.fullName,
        visibility: isPersonal ? 'restricted' : 'organization',
        visibilityMode: isPersonal ? 'rieng_tu' : 'ca_kgl',
        color: 'umber',
      });
      addRepository(repo);
      const defaultFolder = await folderService.createFolder({
        workspaceId: activeWorkspaceId,
        repositoryId: repo.id,
        parentId: null,
        name: 'Tài liệu chung',
        createdBy: currentUser.id,
      });
      addFolder(defaultFolder);
      setNewRepoName('');
      setNewRepoCode('');
      setShowNewRepo(false);
      pushToast({ variant: 'success', title: `Đã tạo kho "${repo.name}"` });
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
      workspaceId: activeRepo.workspaceId,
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
    navigate(wsPath('kho'));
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

      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          {activeRepo && (
            <button
              type="button"
              onClick={() => {
                setSelectedFolderId('all');
                setSelectedDocIds([]);
                navigate(wsPath('kho'));
              }}
              aria-label="Quay lại tủ hồ sơ"
              className="p-1.5 -ml-1.5 text-ink-500 hover:text-ink-900 dark:hover:text-paper-100 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="font-display text-xl font-semibold text-ink-900 dark:text-paper-100 truncate">
                {activeRepo ? activeRepo.name : 'Kho tài liệu'}
              </h2>
              {isViewingSharedRepo && (
                <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-[2px] border border-slateink-500/40 text-slateink-700 dark:text-slateink-300 shrink-0">
                  Được chia sẻ · {sharedRepoPerm?.canEdit ? 'Chỉnh sửa' : 'Chỉ xem'}
                </span>
              )}
            </div>
            {!activeRepo && (
              <p className="text-xs text-ink-500 dark:text-night-400">
                {activeWorkspace?.name} · {accessibleRepos.length} kho tài liệu
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0 relative">
          {!activeRepo && capabilities.canCreateRepoOrFolder && (
            <button
              type="button"
              onClick={() => setShowNewRepo((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-900 text-ink-800 dark:text-paper-100 hover:border-ink-600 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Tạo kho
            </button>
          )}

          {activeRepo && effectiveCanShareRepo && (
            <button
              type="button"
              onClick={() => setShareRepo(activeRepo)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-900 text-ink-800 dark:text-paper-100 hover:border-seal-600 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5 text-seal-600 dark:text-seal-400" />
              Chia sẻ kho
            </button>
          )}

          {activeRepo && effectiveCanTransferRepo && (
            <button
              type="button"
              onClick={() => setTransferRepo(activeRepo)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-900 text-ink-800 dark:text-paper-100 hover:border-slateink-600 transition-colors whitespace-nowrap cursor-pointer"
            >
              <ArrowRightLeft className="w-3.5 h-3.5" />
              Chuyển / Sao chép
            </button>
          )}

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

          {effectiveCanUpload && (
            <button
              type="button"
              onClick={() => setUploadOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-medium bg-seal-600 hover:bg-seal-700 dark:bg-seal-500 text-paper-50 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              Tải tài liệu lên
            </button>
          )}

          {activeRepo && (effectiveCanCreateFolder || effectiveCanDelete || selectedDocIds.length > 0) && (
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
          {moreOpen && activeRepo && (
            <div className="absolute right-0 top-full mt-2 w-48 rounded-md bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-700 shadow-lg py-1 z-30 text-xs">
              {effectiveCanCreateFolder && (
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
                  {!isViewingSharedRepo && (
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
                  )}
                </>
              )}
              {activeFolder && effectiveCanDelete && (
                <button
                  type="button"
                  onClick={handleDeleteActiveFolder}
                  className="w-full flex items-center gap-2 px-3 py-2 text-left text-seal-600 dark:text-seal-400 hover:bg-seal-50 dark:hover:bg-seal-950/40 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Xóa thư mục
                </button>
              )}
              {effectiveCanDelete && (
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
              {selectedDocIds.length > 0 && effectiveCanDelete && (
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

      {/* Topic filter banner */}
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
              placeholder="Ví dụ: Đề cương luận văn"
              className="w-full px-3 py-1.5 rounded bg-paper-100 dark:bg-night-950 border border-paper-300 dark:border-night-700 text-sm"
            />
          </div>
          <div className="w-28">
            <label className="block text-xs text-ink-500 mb-1">Mã</label>
            <input
              type="text"
              value={newRepoCode}
              onChange={(e) => setNewRepoCode(e.target.value)}
              placeholder="LV"
              className="w-full px-3 py-1.5 rounded bg-paper-100 dark:bg-night-950 border border-paper-300 dark:border-night-700 text-sm font-mono uppercase"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-1.5 rounded bg-seal-600 text-paper-50 text-xs font-medium cursor-pointer"
          >
            Tạo kho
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

      {/* VIEW 1: Danh sách kho trong Không gian hiện tại + Mục "Được chia sẻ với tôi" */}
      {!activeRepo ? (
        <div className="space-y-8">
          {accessibleRepos.length === 0 ? (
            <EmptyState
              title="Chưa có kho tài liệu trong không gian này"
              description={
                capabilities.canCreateRepoOrFolder
                  ? 'Hãy tạo kho đầu tiên để bắt đầu tải tài liệu lên.'
                  : 'Quản trị viên tổ chức chưa tạo kho tài liệu nào.'
              }
              action={
                capabilities.canCreateRepoOrFolder ? (
                  <button
                    type="button"
                    onClick={() => setShowNewRepo(true)}
                    className="px-3.5 py-2 rounded-md bg-seal-600 text-paper-50 text-xs font-medium cursor-pointer"
                  >
                    Tạo kho đầu tiên
                  </button>
                ) : undefined
              }
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {accessibleRepos.map((repo, idx) => {
                const repoDocs = visibleDocuments.filter((d) => d.repositoryId === repo.id);
                const sizeMb = repoDocs.reduce((sum, d) => sum + d.sizeKb / 1024, 0);
                const expiredCount = repoDocs.filter((d) => d.legalStatus === 'expired').length;
                const spineClass = SPINE_COLORS[idx % SPINE_COLORS.length];

                return (
                  <div
                    key={repo.id}
                    className="group flex rounded-md overflow-hidden bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-800 hover:border-ink-600 dark:hover:border-night-500 hover:-translate-y-0.5 hover:shadow-md transition-all"
                  >
                    <div className={`w-3 shrink-0 ${spineClass}`} aria-hidden="true" />
                    <div className="flex-1 p-5 flex flex-col justify-between min-w-0">
                      <Link to={wsPath(`kho/${repo.id}`)} className="block space-y-3">
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="font-display text-lg font-semibold text-ink-900 dark:text-paper-100 group-hover:text-seal-600 dark:group-hover:text-seal-400 transition-colors truncate">
                            {repo.name}
                          </h3>
                          <span className="font-mono text-xs text-ink-400 dark:text-night-400 shrink-0">
                            {repo.code}
                          </span>
                        </div>

                        <div
                          className="flex items-end gap-1 h-7 border-b-2 border-paper-300 dark:border-night-700 pb-0.5"
                          aria-hidden="true"
                        >
                          {repoDocs.length === 0 ? (
                            <span className="text-[11px] text-ink-400 dark:text-night-500">
                              Kệ đang trống
                            </span>
                          ) : (
                            repoDocs.slice(0, 12).map((d, dIdx) => {
                              const fmt = getFormatSpineStyle(d.format);
                              const heights = ['h-5', 'h-6', 'h-4', 'h-6', 'h-5'];
                              return (
                                <span
                                  key={d.id}
                                  className={`w-2 rounded-t-[1px] ${fmt.spineBg} ${heights[dIdx % heights.length]} opacity-85 group-hover:opacity-100 transition-transform group-hover:-translate-y-0.5`}
                                />
                              );
                            })
                          )}
                        </div>
                      </Link>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs text-ink-500 dark:text-night-400 font-mono tabular-nums">
                          {repoDocs.length} văn bản · {sizeMb.toFixed(1)} MB
                          {expiredCount > 0 && (
                            <span className="text-seal-600 dark:text-seal-400"> · {expiredCount} hết hạn</span>
                          )}
                        </p>

                        <div className="flex items-center gap-1.5">
                          {effectiveCanShareRepo && (
                            <button
                              type="button"
                              onClick={() => setShareRepo(repo)}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium border border-paper-300 dark:border-night-700 text-ink-700 dark:text-paper-200 hover:border-seal-600 hover:text-seal-700 dark:hover:text-seal-300 cursor-pointer"
                            >
                              <Share2 className="w-3 h-3" />
                              Chia sẻ
                            </button>
                          )}
                          {effectiveCanTransferRepo && (
                            <button
                              type="button"
                              onClick={() => setTransferRepo(repo)}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium border border-paper-300 dark:border-night-700 text-ink-700 dark:text-paper-200 hover:border-slateink-600 cursor-pointer"
                            >
                              <ArrowRightLeft className="w-3 h-3" />
                              Chuyển
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Mục "Được chia sẻ với tôi" — chỉ hiển thị đúng các kho riêng lẻ được chia sẻ trực tiếp */}
          {sharedWithMeRepositories.length > 0 && (
            <section className="space-y-3 pt-4 border-t border-paper-300 dark:border-night-800">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-semibold text-ink-900 dark:text-paper-100 flex items-center gap-2">
                  <Users className="w-4 h-4 text-slateink-700 dark:text-slateink-300" />
                  Được chia sẻ với tôi ({sharedWithMeRepositories.length})
                </h3>
                <span className="text-[11px] text-ink-500 dark:text-night-400">
                  Chỉ thấy riêng các kho được chia sẻ trực tiếp
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {sharedWithMeRepositories.map((entry) => {
                  const repo = entry.repository;
                  const repoDocs = sharedWithMeDocuments.filter((d) => d.repositoryId === repo.id);
                  return (
                    <Link
                      key={repo.id}
                      to={wsPath(`kho/${repo.id}`)}
                      className="group flex rounded-md overflow-hidden bg-paper-50 dark:bg-night-900 border border-dashed border-slateink-500/50 hover:border-slateink-700 transition-all"
                    >
                      <div className="w-2.5 shrink-0 bg-slateink-600 dark:bg-slateink-400" aria-hidden="true" />
                      <div className="flex-1 p-4 space-y-2 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="font-display text-base font-semibold text-ink-900 dark:text-paper-100 group-hover:text-seal-600 truncate">
                            {repo.name}
                          </h4>
                          <span className="font-mono text-[10px] uppercase px-1.5 py-0.5 rounded-[2px] border border-slateink-500/40 text-slateink-700 dark:text-slateink-300 shrink-0">
                            {entry.canEdit ? 'Chỉnh sửa' : 'Chỉ xem'}
                          </span>
                        </div>
                        <p className="text-xs text-ink-500 dark:text-night-400 truncate">
                          Chủ kho: {repo.ownerName} · {repoDocs.length} văn bản
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      ) : (
        /* VIEW 2: Bên trong Kho */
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

          {/* Folder Tabs */}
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
                      if (draggedDocId && effectiveCanEdit) {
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

          {/* Search + View mode */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="w-3.5 h-3.5 text-ink-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Tìm tên hoặc số hiệu..."
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-md bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-700 text-ink-900 dark:text-paper-100 focus:outline-none focus:border-ink-600"
              />
            </div>

            <div className="flex items-center gap-3">
              {viewMode === 'shelf' && (
                <div className="hidden md:flex items-center gap-3 text-[11px] font-mono text-ink-500 dark:text-night-400">
                  {(['pdf', 'docx', 'xlsx', 'txt'] as const).map((fmt) => {
                    const style = getFormatSpineStyle(fmt);
                    return (
                      <span key={fmt} className="inline-flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-[1px] ${style.dotBg}`} />
                        {style.label}
                      </span>
                    );
                  })}
                </div>
              )}

              <div
                role="group"
                aria-label="Chế độ hiển thị tài liệu"
                className="inline-flex rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-900 p-0.5 text-xs"
              >
                <button
                  type="button"
                  onClick={() => setViewMode('shelf')}
                  aria-pressed={viewMode === 'shelf'}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] transition-colors cursor-pointer whitespace-nowrap ${
                    viewMode === 'shelf'
                      ? 'bg-ink-900 text-paper-50 dark:bg-paper-100 dark:text-night-950 font-medium'
                      : 'text-ink-600 dark:text-night-400 hover:text-ink-900 dark:hover:text-paper-100'
                  }`}
                >
                  <Library className="w-3.5 h-3.5" />
                  Kệ hồ sơ
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('table')}
                  aria-pressed={viewMode === 'table'}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] transition-colors cursor-pointer whitespace-nowrap ${
                    viewMode === 'table'
                      ? 'bg-ink-900 text-paper-50 dark:bg-paper-100 dark:text-night-950 font-medium'
                      : 'text-ink-600 dark:text-night-400 hover:text-ink-900 dark:hover:text-paper-100'
                  }`}
                >
                  <Table2 className="w-3.5 h-3.5" />
                  Bảng
                </button>
              </div>
            </div>
          </div>

          {/* Empty State / Shelf / Table */}
          {filteredDocs.length === 0 ? (
            <EmptyState
              title="Kho hiện chưa có văn bản khớp"
              description={
                effectiveCanUpload
                  ? 'Hãy tải tệp PDF, Word, Excel hoặc TXT lên để AI lập chỉ mục ngay.'
                  : 'Thử đặt lại bộ lọc hoặc chọn thư mục khác.'
              }
              action={
                effectiveCanUpload ? (
                  <button
                    type="button"
                    onClick={() => setUploadOpen(true)}
                    className="px-3.5 py-2 rounded-md bg-seal-600 text-paper-50 text-xs font-medium cursor-pointer"
                  >
                    Tải tài liệu lên
                  </button>
                ) : (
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
                )
              }
            />
          ) : viewMode === 'shelf' ? (
            <div className="space-y-4">
              {(() => {
                const previewDoc =
                  filteredDocs.find((d) => d.id === hoveredShelfDocId) ?? filteredDocs[0];
                const st = previewDoc ? docStatusDot(previewDoc) : null;
                return previewDoc ? (
                  <div className="px-4 py-2.5 rounded-md bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-800 flex items-center justify-between gap-3 text-xs min-h-[44px]">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <BookOpen className="w-3.5 h-3.5 text-seal-600 dark:text-seal-400 shrink-0" />
                      <span className="font-mono text-[11px] font-semibold text-ink-800 dark:text-paper-200 shrink-0">
                        {previewDoc.metadata.documentNumber ?? previewDoc.format.toUpperCase()}
                      </span>
                      <span className="text-ink-400 shrink-0">·</span>
                      <p className="text-ink-600 dark:text-night-300 truncate">
                        {previewDoc.metadata.summaryShort || previewDoc.title}
                      </p>
                    </div>
                    {st && (
                      <span className={`hidden sm:inline-flex items-center gap-1.5 shrink-0 ${st.text}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                        {st.label}
                      </span>
                    )}
                  </div>
                ) : null;
              })()}

              <div className="space-y-6">
                {Array.from({ length: Math.ceil(filteredDocs.length / 5) }, (_, rowIdx) => {
                  const rowDocs = filteredDocs.slice(rowIdx * 5, rowIdx * 5 + 5);
                  return (
                    <div key={rowIdx} className="pt-3">
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 items-end px-2 sm:px-3">
                        {rowDocs.map((doc) => {
                          const fmt = getFormatSpineStyle(doc.format);
                          const st = docStatusDot(doc);
                          const isExpired = doc.legalStatus === 'expired';
                          const isHovered = hoveredShelfDocId === doc.id;
                          return (
                            <button
                              key={doc.id}
                              type="button"
                              draggable={effectiveCanEdit}
                              onDragStart={() => setDraggedDocId(doc.id)}
                              onMouseEnter={() => setHoveredShelfDocId(doc.id)}
                              onFocus={() => setHoveredShelfDocId(doc.id)}
                              onClick={() => openDocumentPreview(doc.id, 1)}
                              className={`group relative text-left flex rounded-t-md rounded-b-[2px] overflow-hidden border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-900 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal-600 ${
                                isHovered
                                  ? '-translate-y-2.5 shadow-lg border-ink-600/70 dark:border-night-500'
                                  : 'hover:-translate-y-2.5 hover:shadow-lg'
                              }`}
                              style={{ minHeight: `${Math.min(198, Math.max(158, 148 + (doc.pageCount % 4) * 12))}px` }}
                            >
                              <div
                                className={`w-6 shrink-0 flex flex-col items-center justify-between py-2.5 ${fmt.spineBg} ${fmt.textOnSpine}`}
                              >
                                <span className="font-mono text-[9px] font-bold tracking-wider uppercase [writing-mode:vertical-rl] rotate-180">
                                  {fmt.label}
                                </span>
                                <span className="w-1.5 h-1.5 rounded-full bg-paper-50/70" aria-hidden="true" />
                              </div>

                              <div className="flex-1 p-3 flex flex-col justify-between min-w-0">
                                <div className="space-y-1.5">
                                  <div className="flex items-center justify-between gap-1">
                                    <span className="font-mono text-[10px] text-ink-500 dark:text-night-400 truncate">
                                      {doc.metadata.documentNumber ?? doc.version}
                                    </span>
                                    {isExpired && (
                                      <span className="font-mono text-[8.5px] uppercase text-seal-600 dark:text-seal-400 border border-dashed border-seal-600/60 px-1 rounded-[2px] shrink-0">
                                        Hết
                                      </span>
                                    )}
                                  </div>
                                  <p className="font-display text-[13px] font-semibold text-ink-900 dark:text-paper-100 group-hover:text-seal-700 dark:group-hover:text-seal-300 line-clamp-3 leading-snug">
                                    {doc.title}
                                  </p>
                                </div>

                                <div className="pt-2 border-t border-paper-200 dark:border-night-800 space-y-1">
                                  <p className="text-[11px] text-ink-500 dark:text-night-400 line-clamp-1">
                                    {doc.metadata.summaryShort}
                                  </p>
                                  <div className="flex items-center justify-between text-[10px] font-mono text-ink-400 dark:text-night-500">
                                    <span className="inline-flex items-center gap-1">
                                      <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                                      {doc.pageCount} tr.
                                    </span>
                                    <span>{doc.updatedAt.slice(0, 7)}</span>
                                  </div>
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      <div
                        aria-hidden="true"
                        className="h-2.5 rounded-sm bg-gradient-to-b from-umber-200 via-umber-300/80 to-umber-400/70 dark:from-night-800 dark:via-night-850 dark:to-night-950 border-t border-umber-400/50 dark:border-night-700 shadow-sm"
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-800 rounded-md">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-paper-300 dark:border-night-800 text-xs text-ink-500 dark:text-night-400">
                    {effectiveCanDelete && (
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
                    )}
                    <th className={`py-2.5 pr-4 font-medium ${effectiveCanDelete ? '' : 'pl-4'}`}>Văn bản</th>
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
                        draggable={effectiveCanEdit}
                        onDragStart={() => setDraggedDocId(doc.id)}
                        className="hover:bg-paper-200/45 dark:hover:bg-night-850/60 transition-colors"
                      >
                        {effectiveCanDelete && (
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
                        )}
                        <td className={`py-3 pr-4 ${effectiveCanDelete ? '' : 'pl-4'}`}>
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

          {hiddenWorkspaceDocs.length > 0 && (
            <div className="flex items-center justify-between py-2 text-xs text-ink-500 dark:text-night-400">
              <span className="inline-flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" />
                {hiddenWorkspaceDocs.length} văn bản hạn chế không hiển thị với vai trò hiện tại.
              </span>
              <button
                type="button"
                onClick={() => openAccessTransparencyModal(hiddenWorkspaceDocs[0].id)}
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

      <ShareRepositoryModal
        repository={shareRepo}
        onClose={() => setShareRepo(null)}
      />

      <TransferRepositoryModal
        repository={transferRepo}
        onClose={() => setTransferRepo(null)}
      />
    </div>
  );
}
