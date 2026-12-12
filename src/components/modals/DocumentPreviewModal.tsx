import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Download,
  Lock,
  MoreHorizontal,
  Plus,
  Share2,
  Trash2,
  Upload,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useWorkspaceScope } from '../../hooks/useWorkspaceScope';
import { documentService } from '../../services/documentService';
import { formatFileSize, validateUploadFile } from '../../utils/knowledgeEngine';
import { ExpiredWatermark } from '../ui/ArchivalPrimitives';
import type {
  AccessLevel,
  Chunk,
  DocumentContent,
  DocumentRelation,
  FileFormat,
  LegalStatus,
} from '../../types/entities';

type DrawerTab = 'info' | 'relations' | 'extracted' | 'chunks';

const LEGAL_STATUS_META: Record<LegalStatus, { label: string; colorClass: string }> = {
  effective: {
    label: 'Còn hiệu lực',
    colorClass: 'text-slateink-700 dark:text-slateink-300',
  },
  amended: {
    label: 'Đã sửa đổi',
    colorClass: 'text-umber-600 dark:text-umber-400',
  },
  expired: {
    label: 'Hết hiệu lực',
    colorClass: 'text-seal-600 dark:text-seal-400',
  },
  upcoming: {
    label: 'Sắp có hiệu lực',
    colorClass: 'text-slateink-600 dark:text-slateink-300',
  },
};

const ACCESS_LEVEL_LABEL: Record<AccessLevel, string> = {
  public_org: 'Toàn tổ chức',
  department_only: 'Nội bộ phòng ban',
  restricted: 'Hạn chế',
  confidential: 'Mật',
};

const RELATION_LABEL: Record<DocumentRelation['relationType'], { label: string; tone: string }> = {
  replaces: { label: 'Thay thế', tone: 'text-slateink-700 dark:text-slateink-300' },
  replaced_by: { label: 'Bị thay thế bởi', tone: 'text-seal-600 dark:text-seal-400' },
  amends: { label: 'Sửa đổi', tone: 'text-umber-600 dark:text-umber-400' },
  amended_by: { label: 'Được sửa bởi', tone: 'text-umber-600 dark:text-umber-400' },
  supplements: { label: 'Hướng dẫn', tone: 'text-slateink-700 dark:text-slateink-300' },
  legal_basis: { label: 'Căn cứ pháp lý', tone: 'text-ink-600 dark:text-night-300' },
};

export function DocumentPreviewModal() {
  const previewTarget = useAppStore((s) => s.previewTarget);
  const closeDocumentPreview = useAppStore((s) => s.closeDocumentPreview);
  const openDocumentPreview = useAppStore((s) => s.openDocumentPreview);
  const openAccessTransparencyModal = useAppStore((s) => s.openAccessTransparencyModal);
  const documents = useAppStore((s) => s.documents);
  const repositories = useAppStore((s) => s.repositories);
  const folders = useAppStore((s) => s.folders);
  const documentContents = useAppStore((s) => s.documentContents);
  const chunks = useAppStore((s) => s.chunks);
  const currentUser = useAppStore((s) => s.currentUser);
  const updateDocument = useAppStore((s) => s.updateDocument);
  const replaceDocumentVersion = useAppStore((s) => s.replaceDocumentVersion);
  const deleteDocuments = useAppStore((s) => s.deleteDocuments);
  const addPermissionRule = useAppStore((s) => s.addPermissionRule);
  const pushToast = useAppStore((s) => s.pushToast);

  const [activeTab, setActiveTab] = useState<DrawerTab>('info');
  const [currentPage, setCurrentPage] = useState(1);
  const [zoom, setZoom] = useState(100);
  const [newTopic, setNewTopic] = useState('');
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [showVersionForm, setShowVersionForm] = useState(false);
  const [versionNote, setVersionNote] = useState('');
  const [versionFile, setVersionFile] = useState<File | null>(null);
  const [versionFileError, setVersionFileError] = useState<string | null>(null);
  const [updatingVersion, setUpdatingVersion] = useState(false);
  const [showShareForm, setShowShareForm] = useState(false);
  const [shareTarget, setShareTarget] = useState('Nhóm Khoa Công nghệ Thông tin');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const { capabilities: wsCaps, activeWorkspaceId, sharedWithMeRepositories } = useWorkspaceScope();

  const doc = useMemo(
    () => documents.find((d) => d.id === previewTarget?.documentId),
    [documents, previewTarget]
  );
  const sharedGrant = useMemo(
    () => (doc ? sharedWithMeRepositories.find((item) => item.repository.id === doc.repositoryId) : undefined),
    [doc, sharedWithMeRepositories]
  );
  const isExternalShared = Boolean(doc && doc.workspaceId !== activeWorkspaceId && sharedGrant);
  const caps = {
    canEditDocument: isExternalShared ? Boolean(sharedGrant?.canEdit) : wsCaps.canEditDocument,
    canDeleteDocument: isExternalShared ? false : wsCaps.canDeleteDocument,
  };
  const content = doc ? documentContents[doc.id] : undefined;
  const docChunks = useMemo(
    () => (doc ? chunks.filter((c) => c.documentId === doc.id) : []),
    [chunks, doc]
  );

  const repoName = repositories.find((r) => r.id === doc?.repositoryId)?.name ?? '';
  const folderName = folders.find((f) => f.id === doc?.folderId)?.name ?? '';

  useEffect(() => {
    if (previewTarget && doc) {
      setCurrentPage(previewTarget.pageNumber ?? content?.pages[0]?.pageNumber ?? 1);
      setZoom(100);
      setActiveTab('info');
      setMoreMenuOpen(false);
      setShowVersionForm(false);
      setVersionFile(null);
      setVersionFileError(null);
      setShowShareForm(false);
      setConfirmDelete(false);
    }
  }, [previewTarget, doc, content]);

  const availablePages = content?.pages ?? [];
  const activePageData =
    availablePages.find((p) => p.pageNumber === currentPage) ?? availablePages[0];

  const legalStatus: LegalStatus = doc?.legalStatus ?? 'effective';
  const legalMeta = LEGAL_STATUS_META[legalStatus];
  const accessLevel: AccessLevel = doc?.accessLevel ?? 'public_org';
  const relations = doc?.relations ?? [];
  const replacedByRel = relations.find((r) => r.relationType === 'replaced_by');

  const handleAddTopic = () => {
    if (!doc || !newTopic.trim()) return;
    if (doc.topics.includes(newTopic.trim())) return;
    updateDocument(doc.id, { topics: [...doc.topics, newTopic.trim()] });
    setNewTopic('');
    pushToast({ variant: 'success', title: `Đã gắn nhãn "${newTopic.trim()}"` });
  };

  const handleRemoveTopic = (topic: string) => {
    if (!doc || !caps.canEditDocument) return;
    updateDocument(doc.id, { topics: doc.topics.filter((t) => t !== topic) });
  };

  const handleVersionFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setVersionFile(null);
      setVersionFileError(null);
      return;
    }
    const check = validateUploadFile(file.name, file.size);
    if (!check.valid) {
      setVersionFile(null);
      setVersionFileError(check.error ?? 'Tệp không hợp lệ.');
      return;
    }
    setVersionFile(file);
    setVersionFileError(null);
  };

  const handleReplaceVersion = async () => {
    if (!doc) return;
    let fileInfo: { fileName: string; sizeBytes: number; format: FileFormat } | undefined;
    if (versionFile) {
      const check = validateUploadFile(versionFile.name, versionFile.size);
      if (!check.valid || !check.format) {
        setVersionFileError(check.error ?? 'Tệp không hợp lệ.');
        return;
      }
      fileInfo = {
        fileName: versionFile.name,
        sizeBytes: versionFile.size,
        format: check.format,
      };
    }

    setUpdatingVersion(true);
    try {
      const updated = await documentService.createNewVersion(
        doc,
        versionNote,
        currentUser.fullName,
        fileInfo
      );
      let nextContent: DocumentContent | undefined;
      let nextChunks: Chunk[] | undefined;

      if (versionFile && fileInfo?.format === 'txt') {
        const rawText = (await versionFile.text()).trim();
        if (rawText) {
          const paragraphs = rawText
            .split(/\n{2,}/)
            .map((p) => p.trim())
            .filter(Boolean);
          const segments = paragraphs.length > 0 ? paragraphs : [rawText];
          const pages = segments.map((text, idx) => ({
            pageNumber: idx + 1,
            heading: `Phần ${idx + 1} (${updated.version})`,
            text,
          }));
          nextContent = {
            id: content?.id ?? `content-${doc.id}`,
            documentId: doc.id,
            extractedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
            extractorEngine: 'PyMuPDF',
            totalChars: rawText.length,
            headings: pages.map((p) => p.heading),
            pages,
          };
          nextChunks = pages.map((p, idx) => ({
            id: `chunk-${doc.id}-${Date.now()}-${idx + 1}`,
            workspaceId: doc.workspaceId,
            documentId: doc.id,
            chunkIndex: idx + 1,
            pageNumber: p.pageNumber,
            sectionTitle: p.heading,
            content: p.text,
            tokenCount: Math.max(8, Math.round(p.text.split(/\s+/).length * 1.3)),
            embeddingModel: 'bge-m3-vietnamese',
            vectorIndexed: true,
          }));
        }
      }

      replaceDocumentVersion(doc.id, updated, nextContent, nextChunks);
      setVersionNote('');
      setVersionFile(null);
      setVersionFileError(null);
      setShowVersionForm(false);
      pushToast({ variant: 'success', title: `Đã cập nhật ${updated.version}` });
    } finally {
      setUpdatingVersion(false);
    }
  };

  const handleShare = () => {
    if (!doc || !shareTarget.trim()) return;
    addPermissionRule({
      id: `perm-${Date.now()}`,
      targetType: 'document',
      targetId: doc.id,
      targetName: doc.title,
      subjectType: 'group',
      subjectId: `grp-${Date.now()}`,
      subjectName: shareTarget.trim(),
      canView: true,
      canEdit: false,
      canDelete: false,
      canShare: false,
      updatedAt: new Date().toISOString().slice(0, 10),
    });
    setShowShareForm(false);
    pushToast({ variant: 'success', title: `Đã cấp quyền cho ${shareTarget.trim()}` });
  };

  const handleDelete = () => {
    if (!doc) return;
    deleteDocuments([doc.id]);
    closeDocumentPreview();
    pushToast({ variant: 'success', title: 'Đã xóa văn bản' });
  };

  const handleDownloadMock = () => {
    if (!doc) return;
    const blob = new Blob(
      [
        `${doc.title}\nSố hiệu: ${doc.metadata.documentNumber ?? ''}\nTrạng thái: ${legalMeta.label}\n\n` +
          (content?.pages
            .map((p) => `--- Trang ${p.pageNumber} ---\n${p.heading ?? ''}\n${p.text}`)
            .join('\n\n') ?? ''),
      ],
      { type: 'text/plain;charset=utf-8' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${doc.fileName}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast({ variant: 'info', title: `Đang tải ${doc.fileName}` });
  };

  return (
    <AnimatePresence>
      {previewTarget && doc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeDocumentPreview}
            className="fixed inset-0 bg-ink-950/55"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`Xem hồ sơ ${doc.title}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.16 }}
            className="relative z-10 w-full max-w-6xl h-[92vh] rounded-md bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-700 shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-5 py-3.5 border-b border-paper-300 dark:border-night-800 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <h2 className="font-display text-base font-semibold text-ink-900 dark:text-paper-100 truncate">
                  {doc.title}
                </h2>
                <p className="text-xs text-ink-500 dark:text-night-400 truncate flex items-center gap-1.5 mt-0.5">
                  <span className="font-mono text-ink-800 dark:text-paper-200">
                    {doc.metadata.documentNumber ?? '---'}
                  </span>
                  <span>·</span>
                  <span className={`font-medium ${legalMeta.colorClass}`}>{legalMeta.label}</span>
                  <span>·</span>
                  <span>
                    {repoName} / {folderName}
                  </span>
                  {replacedByRel && (
                    <>
                      <span>·</span>
                      <button
                        type="button"
                        onClick={() => openDocumentPreview(replacedByRel.targetDocId, 1)}
                        className="text-seal-600 dark:text-seal-400 underline cursor-pointer"
                      >
                        Xem bản thay thế
                      </button>
                    </>
                  )}
                </p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handleDownloadMock}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs border border-paper-300 dark:border-night-700 text-ink-700 dark:text-paper-200 hover:bg-paper-200/70 dark:hover:bg-night-850 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Tải về</span>
                </button>

                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setMoreMenuOpen((v) => !v)}
                    aria-label="Tác vụ hồ sơ"
                    className="p-2 rounded-md text-ink-500 hover:text-ink-900 dark:hover:text-paper-100 hover:bg-paper-200/70 dark:hover:bg-night-850 cursor-pointer"
                  >
                    <MoreHorizontal className="w-4 h-4" />
                  </button>
                  {moreMenuOpen && (
                    <>
                      <div className="fixed inset-0 z-20" onClick={() => setMoreMenuOpen(false)} />
                      <div className="absolute right-0 mt-1 w-48 rounded-md bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-700 shadow-lg py-1 z-30 text-xs">
                        <button
                          type="button"
                          onClick={() => {
                            setMoreMenuOpen(false);
                            openAccessTransparencyModal(doc.id);
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 text-left text-ink-700 dark:text-paper-200 hover:bg-paper-200/70 dark:hover:bg-night-850 cursor-pointer"
                        >
                          <Lock className="w-3.5 h-3.5" />
                          <span>Tại sao tôi thấy?</span>
                        </button>
                        {caps.canEditDocument && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setMoreMenuOpen(false);
                                setActiveTab('info');
                                setShowVersionForm(true);
                              }}
                              className="w-full flex items-center gap-2 px-3 py-2 text-left text-ink-700 dark:text-paper-200 hover:bg-paper-200/70 dark:hover:bg-night-850 cursor-pointer"
                            >
                              <Upload className="w-3.5 h-3.5" />
                              <span>Cập nhật bản mới</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setMoreMenuOpen(false);
                                setActiveTab('info');
                                setShowShareForm(true);
                              }}
                              className="w-full flex items-center gap-2 px-3 py-2 text-left text-ink-700 dark:text-paper-200 hover:bg-paper-200/70 dark:hover:bg-night-850 cursor-pointer"
                            >
                              <Share2 className="w-3.5 h-3.5" />
                              <span>Chia sẻ quyền</span>
                            </button>
                          </>
                        )}
                        {caps.canDeleteDocument && (
                          <button
                            type="button"
                            onClick={() => {
                              setMoreMenuOpen(false);
                              setActiveTab('info');
                              setConfirmDelete(true);
                            }}
                            className="w-full flex items-center gap-2 px-3 py-2 text-left text-seal-600 dark:text-seal-400 hover:bg-paper-200/70 dark:hover:bg-night-850 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Xóa văn bản</span>
                          </button>
                        )}
                      </div>
                    </>
                  )}
                </div>

                <button
                  type="button"
                  onClick={closeDocumentPreview}
                  aria-label="Đóng"
                  className="p-2 rounded-md text-ink-500 hover:text-ink-900 dark:hover:text-paper-100 hover:bg-paper-200/70 dark:hover:bg-night-850 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* 2-Region Split Body: Paper Sheet (left) + Metadata Tabs (right) */}
            <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12">
              {/* Left: Archival Paper Sheet */}
              <div className="lg:col-span-7 flex flex-col min-h-0 bg-paper-200/70 dark:bg-night-950 border-b lg:border-b-0 lg:border-r border-paper-300 dark:border-night-800">
                <div className="px-4 py-2 bg-paper-50 dark:bg-night-900 border-b border-paper-300 dark:border-night-800 flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        const idx = availablePages.findIndex((p) => p.pageNumber === currentPage);
                        if (idx > 0) setCurrentPage(availablePages[idx - 1].pageNumber);
                      }}
                      disabled={availablePages.findIndex((p) => p.pageNumber === currentPage) <= 0}
                      aria-label="Trang trước"
                      className="p-1 rounded border border-paper-300 dark:border-night-700 disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <span className="font-mono tabular-nums px-1.5 text-ink-700 dark:text-paper-200">
                      Tr.{currentPage}/{doc.pageCount}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const idx = availablePages.findIndex((p) => p.pageNumber === currentPage);
                        if (idx >= 0 && idx < availablePages.length - 1) {
                          setCurrentPage(availablePages[idx + 1].pageNumber);
                        }
                      }}
                      disabled={
                        availablePages.findIndex((p) => p.pageNumber === currentPage) >=
                        availablePages.length - 1
                      }
                      aria-label="Trang tiếp"
                      className="p-1 rounded border border-paper-300 dark:border-night-700 disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setZoom((z) => Math.max(80, z - 10))}
                      aria-label="Thu nhỏ"
                      className="p-1 rounded border border-paper-300 dark:border-night-700 cursor-pointer"
                    >
                      <ZoomOut className="w-3.5 h-3.5" />
                    </button>
                    <span className="font-mono tabular-nums w-10 text-center text-ink-600 dark:text-night-300">
                      {zoom}%
                    </span>
                    <button
                      type="button"
                      onClick={() => setZoom((z) => Math.min(130, z + 10))}
                      aria-label="Phóng to"
                      className="p-1 rounded border border-paper-300 dark:border-night-700 cursor-pointer"
                    >
                      <ZoomIn className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex-1 overflow-auto p-5 sm:p-8 flex justify-center">
                  <div
                    style={{ width: `${Math.min(100, zoom)}%`, maxWidth: '640px' }}
                    className="relative bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-700 rounded-sm shadow-sm p-6 sm:p-10 h-fit"
                  >
                    {/* Faded red diagonal stamp for expired docs */}
                    {legalStatus === 'expired' && (
                      <div className="absolute top-12 right-8 z-10">
                        <ExpiredWatermark />
                      </div>
                    )}

                    <div className="flex items-start justify-between gap-4 pb-4 mb-5 border-b border-paper-200 dark:border-night-800 text-[11px]">
                      <div>
                        <p className="font-semibold text-ink-800 dark:text-paper-100">
                          {doc.metadata.issuingAuthority ?? 'TRƯỜNG ĐH CÔNG NGHỆ & TRI THỨC'}
                        </p>
                        <p className="text-ink-500 dark:text-night-400 font-mono mt-0.5">
                          Số: {doc.metadata.documentNumber ?? '---'}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-ink-800 dark:text-paper-100">
                          CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
                        </p>
                        <p className="text-ink-500 dark:text-night-400 mt-0.5">
                          Độc lập – Tự do – Hạnh phúc
                        </p>
                      </div>
                    </div>

                    <h3 className="font-display text-base font-semibold text-ink-900 dark:text-paper-100 mb-3">
                      {activePageData?.heading ?? doc.title}
                    </h3>

                    <p className="text-sm leading-relaxed text-ink-800 dark:text-paper-200 whitespace-pre-line">
                      <span className={previewTarget.highlightChunkId ? 'paper-highlight' : ''}>
                        {activePageData?.text ?? doc.metadata.summaryDetailed}
                      </span>
                    </p>

                    <div className="mt-8 pt-4 border-t border-paper-200 dark:border-night-800 flex items-center justify-between text-[11px] text-ink-400 dark:text-night-400 font-mono">
                      <span>{doc.fileName}</span>
                      <span>
                        Tr.{currentPage}/{doc.pageCount}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right: Clean Metadata Tabs */}
              <div className="lg:col-span-5 flex flex-col min-h-0 bg-paper-50 dark:bg-night-900">
                <div
                  role="tablist"
                  className="px-5 pt-2 border-b border-paper-300 dark:border-night-800 flex gap-5 overflow-x-auto"
                >
                  {[
                    { id: 'info', label: 'Thông tin' },
                    { id: 'relations', label: `Lược đồ (${relations.length})` },
                    { id: 'extracted', label: 'Trích xuất' },
                    { id: 'chunks', label: `Đoạn (${docChunks.length})` },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      role="tab"
                      type="button"
                      aria-selected={activeTab === tab.id}
                      onClick={() => setActiveTab(tab.id as DrawerTab)}
                      className={`pb-2.5 pt-1 text-xs border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                        activeTab === tab.id
                          ? 'border-seal-600 text-ink-900 dark:text-paper-100 dark:border-seal-400 font-semibold'
                          : 'border-transparent text-ink-500 dark:text-night-400 hover:text-ink-900 dark:hover:text-paper-100'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
                  {activeTab === 'info' && (
                    <>
                      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 pb-4 border-b border-paper-200 dark:border-night-800">
                        <div>
                          <dt className="text-ink-500 dark:text-night-400">Số hiệu</dt>
                          <dd className="font-mono font-medium text-ink-900 dark:text-paper-100 mt-0.5">
                            {doc.metadata.documentNumber ?? '---'}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-ink-500 dark:text-night-400">Hiệu lực</dt>
                          <dd className={`font-medium mt-0.5 ${legalMeta.colorClass}`}>
                            {legalMeta.label}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-ink-500 dark:text-night-400">Ngày áp dụng</dt>
                          <dd className="font-mono text-ink-900 dark:text-paper-100 mt-0.5">
                            {doc.metadata.effectiveDate ?? doc.uploadedAt}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-ink-500 dark:text-night-400">Dung lượng</dt>
                          <dd className="font-mono text-ink-900 dark:text-paper-100 mt-0.5">
                            {formatFileSize(doc.sizeKb)} · {doc.version}
                          </dd>
                        </div>
                        <div className="col-span-2 flex items-center justify-between pt-1">
                          <span className="text-ink-600 dark:text-night-300">
                            Quyền: <strong className="text-ink-900 dark:text-paper-100">{ACCESS_LEVEL_LABEL[accessLevel]}</strong>
                          </span>
                          <button
                            type="button"
                            onClick={() => openAccessTransparencyModal(doc.id)}
                            className="text-seal-600 dark:text-seal-400 hover:underline cursor-pointer"
                          >
                            Tại sao tôi thấy?
                          </button>
                        </div>
                      </dl>

                      {/* Inline Action Forms (triggered from ⋯ menu) */}
                      {showVersionForm && (
                        <div className="p-3.5 rounded-md bg-paper-100 dark:bg-night-850 border border-paper-300 dark:border-night-700 space-y-2.5">
                          <p className="font-medium text-ink-900 dark:text-paper-100">Cập nhật phiên bản mới</p>
                          <div>
                            <label className="block text-[11px] text-ink-500 dark:text-night-400 mb-1">
                              Tệp thay thế (PDF, DOCX, XLSX, TXT — tùy chọn)
                            </label>
                            <input
                              type="file"
                              accept=".pdf,.doc,.docx,.xls,.xlsx,.txt"
                              onChange={handleVersionFileChange}
                              className="w-full text-[11px] text-ink-700 dark:text-paper-200 file:mr-2.5 file:py-1 file:px-2.5 file:rounded file:border file:border-paper-300 dark:file:border-night-700 file:bg-paper-50 dark:file:bg-night-900 file:text-xs file:cursor-pointer"
                            />
                            {versionFile && (
                              <p className="text-[11px] font-mono text-ink-600 dark:text-night-300 mt-1">
                                Đã chọn: {versionFile.name} ({Math.max(1, Math.round(versionFile.size / 1024))} KB)
                              </p>
                            )}
                            {versionFileError && (
                              <p className="text-[11px] text-seal-600 dark:text-seal-400 mt-1">{versionFileError}</p>
                            )}
                          </div>
                          <textarea
                            rows={2}
                            value={versionNote}
                            onChange={(e) => setVersionNote(e.target.value)}
                            placeholder="Ghi chú thay đổi..."
                            className="w-full px-2.5 py-1.5 rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-900"
                          />
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setShowVersionForm(false);
                                setVersionFile(null);
                                setVersionFileError(null);
                              }}
                              className="px-2.5 py-1 text-ink-500 cursor-pointer"
                            >
                              Hủy
                            </button>
                            <button
                              type="button"
                              disabled={updatingVersion || Boolean(versionFileError)}
                              onClick={handleReplaceVersion}
                              className="px-3 py-1 rounded-md bg-seal-600 text-paper-50 font-medium disabled:opacity-50 cursor-pointer"
                            >
                              {updatingVersion ? 'Đang lưu...' : 'Lưu bản mới'}
                            </button>
                          </div>
                        </div>
                      )}

                      {showShareForm && (
                        <div className="p-3.5 rounded-md bg-paper-100 dark:bg-night-850 border border-paper-300 dark:border-night-700 space-y-2.5">
                          <p className="font-medium text-ink-900 dark:text-paper-100">Chia sẻ quyền xem</p>
                          <input
                            type="text"
                            value={shareTarget}
                            onChange={(e) => setShareTarget(e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-900"
                          />
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setShowShareForm(false)}
                              className="px-2.5 py-1 text-ink-500 cursor-pointer"
                            >
                              Hủy
                            </button>
                            <button
                              type="button"
                              onClick={handleShare}
                              className="px-3 py-1 rounded-md bg-seal-600 text-paper-50 font-medium cursor-pointer"
                            >
                              Cấp quyền
                            </button>
                          </div>
                        </div>
                      )}

                      {confirmDelete && (
                        <div className="p-3.5 rounded-md bg-seal-50 dark:bg-seal-950/60 border border-seal-600/40 space-y-2">
                          <p className="font-medium text-seal-700 dark:text-seal-300">
                            Xóa vĩnh viễn văn bản này?
                          </p>
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setConfirmDelete(false)}
                              className="px-2.5 py-1 text-ink-600 cursor-pointer"
                            >
                              Hủy
                            </button>
                            <button
                              type="button"
                              onClick={handleDelete}
                              className="px-3 py-1 rounded-md bg-seal-600 text-paper-50 font-medium cursor-pointer"
                            >
                              Xóa
                            </button>
                          </div>
                        </div>
                      )}

                      <div>
                        <p className="font-medium text-ink-900 dark:text-paper-100 mb-1">Tóm tắt</p>
                        <p className="text-ink-600 dark:text-night-300 leading-relaxed">
                          {doc.metadata.summaryShort}
                        </p>
                      </div>

                      <div>
                        <p className="font-medium text-ink-900 dark:text-paper-100 mb-2">Chủ đề</p>
                        <div className="flex flex-wrap gap-1.5">
                          {doc.topics.map((topic) => (
                            <span
                              key={topic}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[3px] bg-paper-200/80 dark:bg-night-850 text-ink-700 dark:text-paper-200"
                            >
                              {topic}
                              {caps.canEditDocument && (
                                <button
                                  type="button"
                                  onClick={() => handleRemoveTopic(topic)}
                                  aria-label={`Gỡ ${topic}`}
                                  className="text-ink-400 hover:text-seal-600 cursor-pointer"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              )}
                            </span>
                          ))}
                        </div>
                        {caps.canEditDocument && (
                          <div className="mt-2 flex gap-1.5">
                            <input
                              type="text"
                              value={newTopic}
                              onChange={(e) => setNewTopic(e.target.value)}
                              onKeyDown={(e) => e.key === 'Enter' && handleAddTopic()}
                              placeholder="Thêm nhãn..."
                              className="flex-1 px-2.5 py-1.5 rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-950"
                            />
                            <button
                              type="button"
                              onClick={handleAddTopic}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-paper-300 dark:border-night-700 text-ink-800 dark:text-paper-100 hover:bg-paper-200/70 dark:hover:bg-night-850 cursor-pointer"
                            >
                              <Plus className="w-3 h-3" /> Gán
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="pt-3 border-t border-paper-200 dark:border-night-800 space-y-2">
                        <p className="font-medium text-ink-900 dark:text-paper-100">
                          Phiên bản ({doc.versions.length})
                        </p>
                        {doc.versions.map((ver, idx) => (
                          <div key={`${ver.version}-${idx}`} className="py-1.5 border-b border-paper-200/70 dark:border-night-800 last:border-b-0">
                            <div className="flex justify-between font-mono text-[11px]">
                              <span className="font-medium text-ink-900 dark:text-paper-100">{ver.version}</span>
                              <span className="text-ink-400 dark:text-night-400">{ver.updatedAt}</span>
                            </div>
                            <p className="text-ink-600 dark:text-night-300 mt-0.5">{ver.summaryOfChanges}</p>
                          </div>
                        ))}
                      </div>
                    </>
                  )}

                  {activeTab === 'relations' && (
                    <div className="space-y-3">
                      {relations.length > 0 ? (
                        relations.map((rel) => {
                          const meta = RELATION_LABEL[rel.relationType];
                          const targetExists = documents.some((d) => d.id === rel.targetDocId);
                          return (
                            <div
                              key={rel.id}
                              className="pb-3 border-b border-paper-200 dark:border-night-800 space-y-1"
                            >
                              <div className="flex items-center justify-between text-[11px]">
                                <span className={`font-medium ${meta.tone}`}>{meta.label}</span>
                                {rel.effectiveDate && (
                                  <span className="font-mono text-ink-400">{rel.effectiveDate}</span>
                                )}
                              </div>
                              <p className="font-medium text-ink-900 dark:text-paper-100">
                                <span className="font-mono text-ink-600 dark:text-night-300 mr-1.5">
                                  {rel.targetDocNumber}
                                </span>
                                {rel.targetTitle}
                              </p>
                              {rel.note && (
                                <p className="text-ink-600 dark:text-night-300">{rel.note}</p>
                              )}
                              {targetExists && (
                                <button
                                  type="button"
                                  onClick={() => openDocumentPreview(rel.targetDocId, 1)}
                                  className="inline-flex items-center gap-1 text-seal-600 dark:text-seal-400 font-medium hover:underline pt-0.5 cursor-pointer"
                                >
                                  Mở văn bản <ArrowRight className="w-3 h-3" />
                                </button>
                              )}
                            </div>
                          );
                        })
                      ) : (
                        <p className="text-ink-500 dark:text-night-400">
                          Chưa có văn bản sửa đổi hoặc thay thế liên kết.
                        </p>
                      )}
                    </div>
                  )}

                  {activeTab === 'extracted' && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between text-[11px] font-mono text-ink-500 dark:text-night-400 pb-2 border-b border-paper-200 dark:border-night-800">
                        <span>{content?.extractorEngine ?? 'PyMuPDF'}</span>
                        <span>{content?.totalChars ?? 0} ký tự</span>
                      </div>
                      {availablePages.map((page) => (
                        <div key={page.pageNumber} className="space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="font-medium text-ink-900 dark:text-paper-100">
                              {page.heading ?? `Trang ${page.pageNumber}`}
                            </span>
                            <button
                              type="button"
                              onClick={() => setCurrentPage(page.pageNumber)}
                              className="font-mono text-[11px] text-seal-600 dark:text-seal-400 hover:underline cursor-pointer"
                            >
                              Tr.{page.pageNumber}
                            </button>
                          </div>
                          <p className="text-ink-600 dark:text-night-300 leading-relaxed whitespace-pre-line">
                            {page.text}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {activeTab === 'chunks' && (
                    <div className="divide-y divide-paper-200 dark:divide-night-800">
                      {docChunks.map((chunk) => {
                        const isHighlighted = previewTarget.highlightChunkId === chunk.id;
                        return (
                          <button
                            key={chunk.id}
                            type="button"
                            onClick={() => setCurrentPage(chunk.pageNumber)}
                            className={`w-full text-left py-3 space-y-1 transition-colors cursor-pointer ${
                              isHighlighted ? 'bg-paper-200/70 dark:bg-night-850 px-2 rounded-md' : ''
                            }`}
                          >
                            <div className="flex justify-between font-mono text-[11px] text-ink-500 dark:text-night-400">
                              <span className="text-seal-600 dark:text-seal-400">
                                #{chunk.chunkIndex} · Tr.{chunk.pageNumber}
                              </span>
                              <span>{chunk.tokenCount} tokens</span>
                            </div>
                            <p className="font-medium text-ink-900 dark:text-paper-100">
                              {chunk.sectionTitle}
                            </p>
                            <p className="text-ink-600 dark:text-night-300 line-clamp-3 leading-relaxed">
                              {chunk.content}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
