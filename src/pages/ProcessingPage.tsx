import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Check, Layers, Play, RefreshCw, Save, ScanText, Upload, X } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { useWorkspaceScope } from '../hooks/useWorkspaceScope';
import { formatFileSize } from '../utils/knowledgeEngine';
import { UploadDocumentModal } from '../components/modals/UploadDocumentModal';
import { EmptyState } from '../components/ui/EmptyState';
import { InfoHint, KhoSubNav } from '../components/ui/ArchivalPrimitives';
import type { OcrReviewBlock, ProcessingStatus } from '../types/entities';

export function ProcessingPage() {
  const {
    documents: accessibleDocs,
    chunks,
    repositories,
    capabilities: caps,
  } = useWorkspaceScope();
  const retryDocumentPipeline = useAppStore((s) => s.retryDocumentPipeline);
  const advancePipelineStep = useAppStore((s) => s.advancePipelineStep);
  const saveOcrCorrection = useAppStore((s) => s.saveOcrCorrection);
  const openDocumentPreview = useAppStore((s) => s.openDocumentPreview);
  const pushToast = useAppStore((s) => s.pushToast);

  const [searchParams] = useSearchParams();
  const focusedDocId = searchParams.get('doc');
  const [filter, setFilter] = useState<'all' | ProcessingStatus>('all');
  const [uploadOpen, setUploadOpen] = useState(false);

  // Slide-over drawer state (OCR review or Chunks)
  const [inspectDocId, setInspectDocId] = useState<string | null>(null);
  const [inspectMode, setInspectMode] = useState<'ocr' | 'chunks'>('ocr');
  const [activeBoxId, setActiveBoxId] = useState<string | null>(null);
  const [draftBlocksMap, setDraftBlocksMap] = useState<Record<string, OcrReviewBlock[]>>({});

  const repoMap = useMemo(() => new Map(repositories.map((r) => [r.id, r.name])), [repositories]);

  const counts = useMemo(
    () => ({
      all: accessibleDocs.length,
      processing: accessibleDocs.filter((d) => d.status === 'processing').length,
      pending: accessibleDocs.filter((d) => d.status === 'pending').length,
      completed: accessibleDocs.filter((d) => d.status === 'completed').length,
      error: accessibleDocs.filter((d) => d.status === 'error').length,
    }),
    [accessibleDocs]
  );

  const visibleDocs = useMemo(() => {
    const order: Record<ProcessingStatus, number> = {
      error: 0,
      processing: 1,
      pending: 2,
      completed: 3,
    };
    const list = filter === 'all' ? accessibleDocs : accessibleDocs.filter((d) => d.status === filter);
    return [...list]
      .sort((a, b) => order[a.status] - order[b.status] || b.uploadedAt.localeCompare(a.uploadedAt))
      .slice(0, 14);
  }, [accessibleDocs, filter]);

  const inspectDoc = accessibleDocs.find((d) => d.id === inspectDocId) ?? null;

  const getDraftBlocks = (docId: string, fallback: OcrReviewBlock[] = []): OcrReviewBlock[] => {
    return draftBlocksMap[docId] ?? fallback;
  };

  const updateDraftBlock = (
    docId: string,
    blocks: OcrReviewBlock[],
    blockId: string,
    patch: Partial<OcrReviewBlock>
  ) => {
    const next = blocks.map((b) => (b.id === blockId ? { ...b, ...patch } : b));
    setDraftBlocksMap((prev) => ({ ...prev, [docId]: next }));
  };

  const handleSaveOcr = (docId: string, blocks: OcrReviewBlock[], markAllVerified = false) => {
    const finalBlocks = markAllVerified ? blocks.map((b) => ({ ...b, verified: true })) : blocks;
    saveOcrCorrection(docId, finalBlocks);
    setDraftBlocksMap((prev) => ({ ...prev, [docId]: finalBlocks }));
    setInspectDocId(null);
  };

  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 py-6 space-y-6">
      <KhoSubNav />

      {/* Compact Toolbar: Filter Tabs + Primary CTA */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4 text-xs">
          {[
            { id: 'all', label: `Tất cả (${counts.all})` },
            { id: 'error', label: `Lỗi OCR (${counts.error})` },
            { id: 'processing', label: `Đang chạy (${counts.processing})` },
            { id: 'pending', label: `Chờ (${counts.pending})` },
            { id: 'completed', label: `Xong (${counts.completed})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id as 'all' | ProcessingStatus)}
              className={`pb-1.5 border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                filter === tab.id
                  ? 'border-ink-900 dark:border-paper-100 text-ink-900 dark:text-paper-100 font-semibold'
                  : 'border-transparent text-ink-500 dark:text-night-400 hover:text-ink-900 dark:hover:text-paper-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
          <InfoHint text="Theo dõi 8 bước số hóa tài liệu và hiệu đính dấu tiếng Việt trực tiếp trên ảnh scan." />
        </div>

        {caps.canUploadDocument && (
          <button
            type="button"
            onClick={() => setUploadOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-medium bg-seal-600 text-paper-50 hover:bg-seal-700 transition-colors cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Tải lên</span>
          </button>
        )}
      </div>

      {/* Queue List */}
      {visibleDocs.length === 0 ? (
        <EmptyState title="Không có hồ sơ ở trạng thái này." />
      ) : (
        <div className="divide-y divide-paper-300 dark:divide-night-800 border-t border-b border-paper-300 dark:border-night-800">
          {visibleDocs.map((doc) => {
            const ocrBlocks = getDraftBlocks(doc.id, doc.ocrReviewBlocks ?? []);
            const docChunks = chunks.filter((c) => c.documentId === doc.id);

            const isFocused = Boolean(focusedDocId && doc.id === focusedDocId);

            return (
              <div
                key={doc.id}
                data-focused-doc={isFocused ? 'true' : undefined}
                className={`py-4 space-y-2.5 transition-colors ${
                  isFocused
                    ? 'bg-[#FBF1EC]/85 dark:bg-[#43312B]/60 px-3 -mx-3 rounded-lg ring-1 ring-[#A62A1E]/35 dark:ring-[#D4493A]/45'
                    : ''
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          doc.status === 'completed'
                            ? 'bg-slateink-700 dark:bg-slateink-300'
                            : doc.status === 'error'
                              ? 'bg-seal-600 dark:bg-seal-400'
                              : doc.status === 'processing'
                                ? 'bg-umber-500 animate-pulse'
                                : 'bg-paper-400 dark:bg-night-600'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => openDocumentPreview(doc.id, 1)}
                        className="text-sm font-medium text-ink-900 dark:text-paper-100 hover:text-seal-600 dark:hover:text-seal-400 text-left truncate cursor-pointer"
                      >
                        {doc.title}
                      </button>
                    </div>
                    <p className="text-xs text-ink-500 dark:text-night-400 mt-0.5 pl-4.5">
                      {repoMap.get(doc.repositoryId)} ·{' '}
                      <span className="font-mono">{formatFileSize(doc.sizeKb)}</span>
                      {doc.isScanned && (
                        <span className="font-mono"> · OCR {doc.ocrConfidence ?? 95}%</span>
                      )}
                    </p>
                  </div>

                  {/* Max 2 compact actions per row */}
                  <div className="flex items-center gap-2 pl-4.5 sm:pl-0 shrink-0">
                    {doc.isScanned && ocrBlocks.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setInspectDocId(doc.id);
                          setInspectMode('ocr');
                          setActiveBoxId(ocrBlocks[0]?.id ?? null);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium bg-seal-50 text-seal-700 border border-seal-600/40 dark:bg-seal-950/60 dark:text-seal-400 hover:bg-seal-600 hover:text-paper-50 transition-colors cursor-pointer"
                      >
                        <ScanText className="w-3.5 h-3.5" />
                        <span>Sửa OCR</span>
                      </button>
                    )}

                    {doc.status === 'pending' && caps.canRetryPipeline && (
                      <button
                        type="button"
                        onClick={() => {
                          advancePipelineStep(doc.id);
                          pushToast({ variant: 'info', title: 'Đang chạy xử lý' });
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium border border-paper-300 dark:border-night-700 text-ink-800 dark:text-paper-100 hover:bg-paper-200/70 dark:hover:bg-night-850 cursor-pointer"
                      >
                        <Play className="w-3 h-3" />
                        <span>Chạy ngay</span>
                      </button>
                    )}

                    {doc.status === 'error' && caps.canRetryPipeline && (
                      <button
                        type="button"
                        onClick={() => retryDocumentPipeline(doc.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium border border-paper-300 dark:border-night-700 text-ink-800 dark:text-paper-100 hover:bg-paper-200/70 dark:hover:bg-night-850 cursor-pointer"
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>Thử lại</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setInspectDocId(doc.id);
                        setInspectMode('chunks');
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs text-ink-600 dark:text-night-300 hover:bg-paper-200/70 dark:hover:bg-night-850 cursor-pointer"
                    >
                      <Layers className="w-3.5 h-3.5" />
                      <span className="font-mono">{docChunks.length}</span>
                    </button>
                  </div>
                </div>

                {/* Compact 8-step archival strip */}
                <div className="pl-4.5 flex flex-wrap items-center gap-1.5">
                  {doc.pipelineSteps.map((step, idx) => (
                    <span
                      key={step.key}
                      title={`Bước ${idx + 1}: ${step.label}`}
                      className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[3px] text-[10px] font-mono ${
                        step.status === 'done'
                          ? 'bg-paper-200/90 dark:bg-night-850 text-ink-700 dark:text-paper-200'
                          : step.status === 'running'
                            ? 'bg-umber-100 dark:bg-umber-900/40 text-umber-700 dark:text-umber-300 font-semibold'
                            : step.status === 'error'
                              ? 'bg-seal-50 dark:bg-seal-950/60 text-seal-700 dark:text-seal-400 font-semibold'
                              : 'text-ink-400 dark:text-night-500'
                      }`}
                    >
                      <span>B{idx + 1}</span>
                      <span className="hidden md:inline font-sans">{step.label}</span>
                    </span>
                  ))}
                </div>

                {doc.processingError && (
                  <p className="pl-4.5 text-xs text-seal-600 dark:text-seal-400">{doc.processingError}</p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ==================== SLIDE-OVER DRAWER: OCR REVIEW / CHUNKS ==================== */}
      {inspectDoc && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-ink-950/35"
            onClick={() => setInspectDocId(null)}
          />
          <aside className="relative z-10 w-full max-w-4xl h-full bg-paper-50 dark:bg-night-900 border-l border-paper-300 dark:border-night-800 flex flex-col shadow-2xl">
            <div className="px-6 py-4 border-b border-paper-300 dark:border-night-800 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <h3 className="font-display text-base font-semibold text-ink-900 dark:text-paper-100 truncate">
                  {inspectMode === 'ocr' ? 'Hiệu đính OCR' : 'Đoạn chỉ mục'} · {inspectDoc.title}
                </h3>
                <p className="text-xs font-mono text-ink-500 dark:text-night-400 mt-0.5 truncate">
                  {inspectDoc.fileName}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {inspectMode === 'ocr' && (
                  <button
                    type="button"
                    onClick={() =>
                      handleSaveOcr(
                        inspectDoc.id,
                        getDraftBlocks(inspectDoc.id, inspectDoc.ocrReviewBlocks ?? []),
                        true
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-seal-600 hover:bg-seal-700 text-paper-50 text-xs font-medium cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Lưu OCR</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setInspectDocId(null)}
                  aria-label="Đóng"
                  className="p-1.5 rounded-md text-ink-500 hover:bg-paper-200 dark:hover:bg-night-850 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {inspectMode === 'ocr' ? (
                (() => {
                  const ocrBlocks = getDraftBlocks(inspectDoc.id, inspectDoc.ocrReviewBlocks ?? []);
                  return (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                      {/* Left: Scanned sheet with bounding boxes */}
                      <div className="lg:col-span-5">
                        <p className="text-xs font-mono text-ink-500 dark:text-night-400 mb-2">
                          Bản quét · Tr.1 · 180 DPI
                        </p>
                        <div className="relative w-full aspect-[3/4] rounded-md bg-paper-50 dark:bg-night-950 border border-paper-300 dark:border-night-700 overflow-hidden p-5 select-none">
                          <div className="space-y-3 opacity-35 text-[10px] font-display text-ink-800 dark:text-paper-200 pointer-events-none">
                            <p className="text-center font-semibold">TRƯỜNG ĐH CÔNG NGHỆ & TRI THỨC</p>
                            <p className="text-center">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</p>
                            <p className="leading-relaxed pt-2">
                              Điều 4. Các đơn vị thực hiện quy trình lưu trữ hồ sơ điện tử đạt chuẩn độ phân giải 300 DPI và ký số tập trung trước ngày 01/01/2027...
                            </p>
                          </div>
                          <div className="pointer-events-none absolute bottom-10 right-8 w-18 h-18 rounded-full border-2 border-seal-600/35 flex items-center justify-center text-[9px] font-mono font-semibold text-seal-600/45 -rotate-12">
                            ĐÃ ĐÓNG DẤU
                          </div>
                          {ocrBlocks.map((blk, bIdx) => {
                            const selected = activeBoxId === blk.id;
                            return (
                              <button
                                key={blk.id}
                                type="button"
                                onClick={() => setActiveBoxId(blk.id)}
                                style={{
                                  top: `${blk.boundingBox.topPct}%`,
                                  left: `${blk.boundingBox.leftPct}%`,
                                  width: `${blk.boundingBox.widthPct}%`,
                                  height: `${blk.boundingBox.heightPct}%`,
                                }}
                                className={`absolute rounded-[3px] border-2 transition-all cursor-pointer flex items-start justify-start p-1 ${
                                  blk.verified
                                    ? 'border-slateink-700 bg-slateink-700/12'
                                    : selected
                                      ? 'border-seal-600 bg-seal-600/18'
                                      : 'border-seal-600/60 bg-seal-600/8 hover:bg-seal-600/15'
                                }`}
                              >
                                <span
                                  className={`px-1 py-0.5 rounded-[2px] text-[9px] font-mono text-paper-50 ${
                                    blk.verified ? 'bg-slateink-700' : 'bg-seal-600'
                                  }`}
                                >
                                  #{bIdx + 1}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Right: Editable Vietnamese text */}
                      <div className="lg:col-span-7 space-y-4">
                        {ocrBlocks.map((blk, bIdx) => {
                          const selected = activeBoxId === blk.id;
                          return (
                            <div
                              key={blk.id}
                              onClick={() => setActiveBoxId(blk.id)}
                              className={`p-4 rounded-md border transition-colors space-y-2 ${
                                selected
                                  ? 'border-ink-900 dark:border-paper-200 bg-paper-100/70 dark:bg-night-850'
                                  : 'border-paper-300 dark:border-night-800 bg-paper-50 dark:bg-night-900'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2 text-xs">
                                <span className="font-medium text-ink-900 dark:text-paper-100">
                                  Vùng #{bIdx + 1} · {blk.regionLabel}
                                </span>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    updateDraftBlock(inspectDoc.id, ocrBlocks, blk.id, {
                                      verified: !blk.verified,
                                    });
                                  }}
                                  className={`inline-flex items-center gap-1 text-xs cursor-pointer ${
                                    blk.verified
                                      ? 'text-slateink-700 dark:text-slateink-300 font-semibold'
                                      : 'text-ink-500 hover:text-ink-900 dark:hover:text-paper-100'
                                  }`}
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  <span>{blk.verified ? 'Đã duyệt' : 'Duyệt'}</span>
                                </button>
                              </div>

                              <p className="text-[11px] font-mono text-ink-500 dark:text-night-400">
                                Thô ({blk.confidence}%): {blk.rawOcrText}
                              </p>

                              <textarea
                                rows={2}
                                value={blk.correctedText}
                                onChange={(e) =>
                                  updateDraftBlock(inspectDoc.id, ocrBlocks, blk.id, {
                                    correctedText: e.target.value,
                                  })
                                }
                                aria-label={`Sửa văn bản vùng ${bIdx + 1}`}
                                className="w-full px-3 py-2 rounded-md text-xs text-ink-900 dark:text-paper-100 bg-paper-50 dark:bg-night-950 border border-paper-300 dark:border-night-700 focus:outline-none focus:border-ink-900 dark:focus:border-paper-200"
                              />
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()
              ) : (
                <div className="divide-y divide-paper-300 dark:divide-night-800">
                  {chunks
                    .filter((c) => c.documentId === inspectDoc.id)
                    .map((c) => (
                      <div key={c.id} className="py-3.5 space-y-1 text-xs">
                        <div className="flex items-center justify-between font-mono text-[11px] text-ink-500 dark:text-night-400">
                          <span className="text-seal-600 dark:text-seal-400 font-medium">
                            #{c.chunkIndex} · Tr.{c.pageNumber}
                          </span>
                          <span>
                            {c.tokenCount} tokens · {c.vectorIndexed ? 'Đã lập chỉ mục' : 'Chưa lập'}
                          </span>
                        </div>
                        <p className="font-medium text-ink-900 dark:text-paper-100">{c.sectionTitle}</p>
                        <p className="text-ink-700 dark:text-paper-200 leading-relaxed">{c.content}</p>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </aside>
        </div>
      )}

      <UploadDocumentModal open={uploadOpen} onClose={() => setUploadOpen(false)} />
    </div>
  );
}
