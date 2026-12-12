import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Check, MoreHorizontal } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { useWorkspaceScope } from '../hooks/useWorkspaceScope';
import { getWorkspaceAnalysisTabs } from '../utils/workspaceScope';
import { computeDocumentDiff } from '../utils/knowledgeEngine';
import type { AnalysisTabId } from '../config/roleConfig';
import { ArchivalHeading, InfoHint, KhoSubNav } from '../components/ui/ArchivalPrimitives';
import { EmptyState } from '../components/ui/EmptyState';
import type { DiffImpactLevel } from '../types/entities';

type AnalysisTab = AnalysisTabId;

export function AnalysisPage() {
  const {
    documents: accessibleDocs,
    effectiveRole,
    activeWorkspaceId,
    workspaceCacheVersion,
  } = useWorkspaceScope();
  const documentContents = useAppStore((s) => s.documentContents);
  const acceptSuggestedTopic = useAppStore((s) => s.acceptSuggestedTopic);
  const openDocumentPreview = useAppStore((s) => s.openDocumentPreview);
  const pushToast = useAppStore((s) => s.pushToast);

  const [searchParams, setSearchParams] = useSearchParams();
  const allowedTabs = useMemo(() => getWorkspaceAnalysisTabs(effectiveRole), [effectiveRole]);
  const paramTab = searchParams.get('tab') as AnalysisTab | null;

  const [activeTab, setActiveTab] = useState<AnalysisTab>(
    paramTab && allowedTabs.includes(paramTab) ? paramTab : (allowedTabs[0] ?? 'compare')
  );
  const [impactFilter, setImpactFilter] = useState<'all' | DiffImpactLevel>('all');
  const [presetMenuOpen, setPresetMenuOpen] = useState(false);

  useEffect(() => {
    const t = searchParams.get('tab') as AnalysisTab | null;
    if (t && allowedTabs.includes(t)) {
      setActiveTab(t);
    } else if (!allowedTabs.includes(activeTab)) {
      setActiveTab(allowedTabs[0] ?? 'compare');
    }
  }, [searchParams, allowedTabs, activeTab]);

  const completedDocs = useMemo(
    () => accessibleDocs.filter((d) => d.status === 'completed'),
    [accessibleDocs]
  );

  const [leftDocId, setLeftDocId] = useState('doc-dt-07');
  const [rightDocId, setRightDocId] = useState('doc-dt-01');
  const [selectedDocId, setSelectedDocId] = useState('doc-dt-01');
  const [summaryMode, setSummaryMode] = useState<'short' | 'detailed'>('detailed');
  const [versionDocId, setVersionDocId] = useState('doc-dt-01');

  useEffect(() => {
    setLeftDocId(completedDocs[0]?.id ?? '');
    setRightDocId(completedDocs[1]?.id ?? completedDocs[0]?.id ?? '');
    setSelectedDocId(completedDocs[0]?.id ?? '');
    setVersionDocId(completedDocs[0]?.id ?? '');
    setImpactFilter('all');
  }, [activeWorkspaceId, workspaceCacheVersion]);

  const leftDoc = accessibleDocs.find((d) => d.id === leftDocId) ?? completedDocs[0];
  const rightDoc = accessibleDocs.find((d) => d.id === rightDocId) ?? completedDocs[1] ?? completedDocs[0];
  const hasOrgPresets =
    accessibleDocs.some((d) => d.id === 'doc-dt-07') &&
    accessibleDocs.some((d) => d.id === 'doc-dt-01');

  const diffResult = useMemo(() => {
    const leftPages = (documentContents[leftDoc?.id]?.pages ?? [])
      .filter((p) => p.pageNumber > 1)
      .map((p) => ({ title: p.heading ?? `Trang ${p.pageNumber}`, content: p.text }));
    const rightPages = (documentContents[rightDoc?.id]?.pages ?? [])
      .filter((p) => p.pageNumber > 1)
      .map((p) => ({ title: p.heading ?? `Trang ${p.pageNumber}`, content: p.text }));

    const fallbackLeft =
      leftPages.length > 0
        ? leftPages
        : [{ title: 'Tổng quan', content: leftDoc?.metadata.summaryDetailed ?? '' }];
    const fallbackRight =
      rightPages.length > 0
        ? rightPages
        : [{ title: 'Tổng quan', content: rightDoc?.metadata.summaryDetailed ?? '' }];

    return computeDocumentDiff(fallbackLeft, fallbackRight);
  }, [leftDoc, rightDoc, documentContents]);

  const visibleSegments = useMemo(
    () =>
      impactFilter === 'all'
        ? diffResult.segments
        : diffResult.segments.filter((s) => s.impactLevel === impactFilter),
    [diffResult.segments, impactFilter]
  );

  const selectedDoc = accessibleDocs.find((d) => d.id === selectedDocId) ?? completedDocs[0];
  const versionDoc = accessibleDocs.find((d) => d.id === versionDocId) ?? completedDocs[0];

  const docsWithSuggestions = useMemo(
    () => accessibleDocs.filter((d) => d.suggestedTopics && d.suggestedTopics.length > 0),
    [accessibleDocs]
  );

  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 py-6 space-y-6">
      <KhoSubNav />

      <ArchivalHeading
        eyebrow="Đối chiếu & Khai thác văn bản"
        title="So sánh điều khoản"
      />

      {/* Compact mode switch + info */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4">
          <div role="tablist" className="flex items-center gap-5 text-xs">
            {(
              [
                { id: 'compare', label: 'Điều khoản' },
                { id: 'summarize', label: 'Tóm tắt' },
                { id: 'classify', label: 'Phân loại' },
                { id: 'versions', label: 'Phiên bản' },
              ] as Array<{ id: AnalysisTab; label: string }>
            )
              .filter((t) => allowedTabs.includes(t.id))
              .map((t) => (
                <button
                  key={t.id}
                  role="tab"
                  type="button"
                  aria-selected={activeTab === t.id}
                  onClick={() => {
                    setActiveTab(t.id);
                    setSearchParams(t.id === 'compare' ? {} : { tab: t.id });
                  }}
                  className={`pb-1.5 border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                    activeTab === t.id
                      ? 'border-ink-900 dark:border-paper-100 text-ink-900 dark:text-paper-100 font-semibold'
                      : 'border-transparent text-ink-500 dark:text-night-400 hover:text-ink-900 dark:hover:text-paper-100'
                  }`}
                >
                  {t.label}
                </button>
              ))}
          </div>
          <InfoHint text="Đối chiếu tự động từng Điều/Khoản kèm mức tác động, tóm tắt pháp quy và lịch sử phiên bản." />
        </div>

        {activeTab === 'compare' && hasOrgPresets && (
          <div className="relative">
            <button
              type="button"
              onClick={() => setPresetMenuOpen((v) => !v)}
              aria-label="Cặp đối chiếu mẫu"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-paper-300 dark:border-night-700 text-xs text-ink-700 dark:text-paper-200 hover:bg-paper-200/70 dark:hover:bg-night-850 cursor-pointer"
            >
              <MoreHorizontal className="w-3.5 h-3.5" />
              <span>Mẫu nhanh</span>
            </button>
            {presetMenuOpen && (
              <>
                <div className="fixed inset-0 z-20" onClick={() => setPresetMenuOpen(false)} />
                <div className="absolute right-0 mt-1.5 w-64 rounded-md bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-700 shadow-lg py-1 z-30 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setLeftDocId('doc-dt-07');
                      setRightDocId('doc-dt-01');
                      setPresetMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 text-ink-800 dark:text-paper-100 hover:bg-paper-200/70 dark:hover:bg-night-850 cursor-pointer"
                  >
                    Quy chế đào tạo 2023 → 2026
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setLeftDocId('doc-ns-08');
                      setRightDocId('doc-ns-01');
                      setPresetMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 text-ink-800 dark:text-paper-100 hover:bg-paper-200/70 dark:hover:bg-night-850 cursor-pointer"
                  >
                    Quy chế nâng lương 2023 → 2026
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {completedDocs.length === 0 && (
        <EmptyState
          title="Chưa có tài liệu để so sánh hoặc tóm tắt"
          description="Hãy tải lên ít nhất một tài liệu trong không gian làm việc này."
        />
      )}

      {/* ==================== TAB 1: CLAUSE-BY-CLAUSE COMPARE ==================== */}
      {activeTab === 'compare' && completedDocs.length > 0 && (
        <div className="space-y-5">
          {/* Document Selector Strip */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-5 border-b border-paper-300 dark:border-night-800">
            <div>
              <label className="block text-xs text-ink-500 dark:text-night-400 mb-1">Bản trước</label>
              <select
                value={leftDoc?.id ?? ''}
                onChange={(e) => setLeftDocId(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-900 text-ink-900 dark:text-paper-100"
              >
                {completedDocs.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.metadata.documentNumber} — {d.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-ink-500 dark:text-night-400 mb-1">Bản mới</label>
              <select
                value={rightDoc?.id ?? ''}
                onChange={(e) => setRightDocId(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-900 text-ink-900 dark:text-paper-100"
              >
                {completedDocs.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.metadata.documentNumber} — {d.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Chú thích 3 màu so sánh rõ ràng: xanh mực = giống, đỏ son = khác, vàng = bổ sung */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4 text-xs">
              <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-slateink-700 dark:text-slateink-300 font-medium">
                <span className="w-2.5 h-2.5 rounded-[2px] bg-slateink-600 dark:bg-slateink-400" />
                Giống ({diffResult.stats.same})
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-seal-700 dark:text-seal-300 font-semibold">
                <span className="w-2.5 h-2.5 rounded-[2px] bg-seal-600 dark:bg-seal-400" />
                Khác / Bãi bỏ ({diffResult.stats.modified + diffResult.stats.removed})
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-[#8A6112] dark:text-[#E5BE62] font-semibold">
                <span className="w-2.5 h-2.5 rounded-[2px] bg-[#E5B84B] dark:bg-[#D9A938]" />
                Bổ sung ({diffResult.stats.added})
              </span>
            </div>

            <div className="flex items-center gap-1.5 text-xs">
              {[
                { id: 'all', label: 'Tất cả' },
                { id: 'high', label: `Tác động cao (${diffResult.stats.highImpact})` },
                { id: 'medium', label: 'Trung bình' },
                { id: 'low', label: 'Thấp' },
              ].map((btn) => (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => setImpactFilter(btn.id as 'all' | DiffImpactLevel)}
                  className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    impactFilter === btn.id
                      ? 'bg-ink-900 text-paper-50 dark:bg-paper-100 dark:text-ink-900 font-medium'
                      : 'text-ink-600 dark:text-night-300 hover:bg-paper-200/70 dark:hover:bg-night-850'
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>
          </div>

          {/* 2-Column Archival Ledger với 3 màu phân biệt rõ */}
          <div className="space-y-4">
            {visibleSegments.map((seg) => {
              const isSame = seg.status === 'same';
              const isAdded = seg.status === 'added';
              const isDiff = seg.status === 'modified' || seg.status === 'removed';

              const statusMeta = isSame
                ? {
                    label: 'Giống nhau',
                    dot: 'bg-slateink-600 dark:bg-slateink-400',
                    text: 'text-slateink-700 dark:text-slateink-300',
                    headerBg: 'bg-slateink-100/65 dark:bg-slateink-900/40',
                    cardBorder: 'border-slateink-300/80 dark:border-slateink-700/60',
                    rightPaneTint: 'bg-slateink-100/30 dark:bg-slateink-900/20',
                  }
                : isAdded
                  ? {
                      label: 'Bổ sung mới',
                      dot: 'bg-[#E5B84B] dark:bg-[#D9A938]',
                      text: 'text-[#8A6112] dark:text-[#E5BE62]',
                      headerBg: 'bg-[#F3D57C]/25 dark:bg-[#D9A938]/15',
                      cardBorder: 'border-[#D9B65A]/70 dark:border-[#D9A938]/40',
                      rightPaneTint: 'bg-[#F3D57C]/18 dark:bg-[#D9A938]/12',
                    }
                  : {
                      label: seg.status === 'removed' ? 'Bãi bỏ' : 'Khác (Sửa đổi)',
                      dot: 'bg-seal-600 dark:bg-seal-400',
                      text: 'text-seal-700 dark:text-seal-300',
                      headerBg: 'bg-seal-50/85 dark:bg-seal-950/45',
                      cardBorder: 'border-seal-300/80 dark:border-seal-800/70',
                      rightPaneTint: 'bg-seal-50/45 dark:bg-seal-950/25',
                    };
              const isHigh = seg.impactLevel === 'high';
              return (
                <div
                  key={seg.id}
                  className={`rounded-md bg-paper-50 dark:bg-night-900 border ${statusMeta.cardBorder} overflow-hidden`}
                >
                  <div
                    className={`px-4 py-2.5 ${statusMeta.headerBg} border-b border-paper-300/70 dark:border-night-800 flex flex-wrap items-center justify-between gap-2 text-xs`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className={`w-2 h-2 rounded-[2px] shrink-0 ${statusMeta.dot}`} />
                      <span className="font-mono font-semibold text-ink-900 dark:text-paper-100 shrink-0">
                        {seg.clauseCode}
                      </span>
                      <span className="text-ink-700 dark:text-paper-200 truncate">{seg.section}</span>
                    </div>
                    <div className="flex items-center gap-2.5 shrink-0">
                      <span className={`font-mono text-[11px] font-semibold ${statusMeta.text}`}>
                        {statusMeta.label}
                      </span>
                      {isHigh && (
                        <span className="font-mono text-[10.5px] font-semibold text-seal-700 dark:text-seal-300 border border-seal-600/60 dark:border-seal-400/60 px-1.5 py-0.5 rounded-[2px]">
                          Tác động cao
                        </span>
                      )}
                    </div>
                  </div>

                  {seg.impactSummary && (
                    <div className="px-4 py-2 border-b border-paper-200 dark:border-night-800 text-xs text-ink-600 dark:text-night-300">
                      {seg.impactSummary}
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-paper-200 dark:divide-night-800 text-sm leading-relaxed">
                    <div className={`p-4 ${isDiff ? 'bg-seal-50/30 dark:bg-seal-950/15' : ''}`}>
                      <p className="text-[11px] font-mono text-ink-400 dark:text-night-400 mb-1.5">
                        {leftDoc?.metadata.documentNumber}
                      </p>
                      <p className="text-ink-700 dark:text-paper-200">
                        {seg.leftText ? (
                          <span
                            className={
                              seg.status === 'removed'
                                ? 'line-through text-seal-700 dark:text-seal-300'
                                : seg.status === 'modified'
                                  ? 'underline decoration-seal-500/60 underline-offset-4'
                                  : ''
                            }
                          >
                            {seg.leftText}
                          </span>
                        ) : (
                          <span className="italic text-ink-400 dark:text-night-400">
                            Không có điều khoản tương ứng
                          </span>
                        )}
                      </p>
                    </div>
                    <div className={`p-4 ${statusMeta.rightPaneTint}`}>
                      <p className="text-[11px] font-mono text-ink-400 dark:text-night-400 mb-1.5">
                        {rightDoc?.metadata.documentNumber}
                      </p>
                      <p className="text-ink-900 dark:text-paper-100">
                        {seg.rightText ? (
                          <span
                            className={
                              isAdded
                                ? 'paper-highlight px-0.5'
                                : seg.status === 'modified'
                                  ? 'bg-seal-100/80 dark:bg-seal-900/55 px-1 py-0.5 rounded-[2px] text-ink-900 dark:text-paper-100'
                                  : ''
                            }
                          >
                            {seg.rightText}
                          </span>
                        ) : (
                          <span className="italic text-seal-600 dark:text-seal-400">Đã bãi bỏ</span>
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================== TAB 2: SUMMARIZE & EXTRACT ==================== */}
      {activeTab === 'summarize' && selectedDoc && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-paper-300 dark:border-night-800">
            <select
              aria-label="Chọn văn bản"
              value={selectedDoc.id}
              onChange={(e) => setSelectedDocId(e.target.value)}
              className="flex-1 min-w-[240px] max-w-xl px-3 py-2 text-xs rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-900 text-ink-900 dark:text-paper-100"
            >
              {completedDocs.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.metadata.documentNumber} — {d.title}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSummaryMode(summaryMode === 'short' ? 'detailed' : 'short')}
                className="px-3 py-1.5 rounded-md border border-paper-300 dark:border-night-700 text-xs text-ink-700 dark:text-paper-200 hover:bg-paper-200/70 dark:hover:bg-night-850 cursor-pointer"
              >
                {summaryMode === 'short' ? 'Xem chi tiết' : 'Thu gọn'}
              </button>
              <button
                type="button"
                onClick={() => openDocumentPreview(selectedDoc.id, 1)}
                className="px-3 py-1.5 rounded-md bg-seal-600 hover:bg-seal-700 text-paper-50 text-xs font-medium cursor-pointer"
              >
                Mở bản gốc
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-4 pb-6 border-b border-paper-300 dark:border-night-800 text-xs">
            {[
              { label: 'Số hiệu', value: selectedDoc.metadata.documentNumber ?? '---', mono: true },
              { label: 'Hiệu lực', value: selectedDoc.metadata.effectiveDate ?? '---', mono: true },
              { label: 'Cơ quan', value: selectedDoc.metadata.issuingAuthority ?? '---' },
              { label: 'Người ký', value: selectedDoc.metadata.signedBy ?? '---' },
              { label: 'Đối tượng', value: selectedDoc.metadata.targetAudience ?? '---' },
              { label: 'Độ dài', value: `${selectedDoc.pageCount} trang · ${selectedDoc.version}`, mono: true },
            ].map((field) => (
              <div key={field.label}>
                <p className="text-ink-500 dark:text-night-400">{field.label}</p>
                <p
                  className={`mt-1 font-medium text-ink-900 dark:text-paper-100 ${
                    field.mono ? 'font-mono' : ''
                  }`}
                >
                  {field.value}
                </p>
              </div>
            ))}
          </div>

          <div className="max-w-3xl space-y-5">
            <h3 className="font-display text-xl font-semibold text-ink-900 dark:text-paper-100">
              {selectedDoc.title}
            </h3>
            <p className="text-sm text-ink-800 dark:text-paper-200 leading-relaxed editorial-dropcap">
              {summaryMode === 'short'
                ? selectedDoc.metadata.summaryShort
                : selectedDoc.metadata.summaryDetailed}
            </p>

            {summaryMode === 'detailed' && (
              <div className="space-y-4 pt-4 border-t border-paper-300 dark:border-night-800">
                {(documentContents[selectedDoc.id]?.pages ?? [])
                  .filter((p) => p.pageNumber > 1)
                  .map((p) => (
                    <div key={p.pageNumber} className="space-y-1">
                      <p className="text-xs font-semibold text-ink-900 dark:text-paper-100">
                        {p.heading}{' '}
                        <span className="font-mono font-normal text-ink-500 dark:text-night-400">
                          · Tr.{p.pageNumber}
                        </span>
                      </p>
                      <p className="text-sm text-ink-700 dark:text-paper-200 leading-relaxed">{p.text}</p>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== TAB 3: AUTO CLASSIFICATION ==================== */}
      {activeTab === 'classify' && (
        <div className="divide-y divide-paper-300 dark:divide-night-800 border-t border-b border-paper-300 dark:border-night-800">
          {docsWithSuggestions.map((doc) => (
            <div key={doc.id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-sm font-medium text-ink-900 dark:text-paper-100">{doc.title}</p>
                <p className="text-xs text-ink-500 dark:text-night-400 mt-0.5">
                  Hiện có: {doc.topics.join(' · ')}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {doc.suggestedTopics?.map((sug) => (
                  <div
                    key={sug.topic}
                    className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-md bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-800 text-xs"
                  >
                    <span className="text-ink-900 dark:text-paper-100 font-medium">{sug.topic}</span>
                    <span className="font-mono text-[11px] text-ink-500 dark:text-night-400">
                      {sug.confidence}%
                    </span>
                    {sug.accepted ? (
                      <span className="inline-flex items-center gap-0.5 text-slateink-700 dark:text-slateink-300 font-medium">
                        <Check className="w-3 h-3" /> Đã gán
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          acceptSuggestedTopic(doc.id, sug.topic);
                          pushToast({
                            variant: 'success',
                            title: `Đã gắn nhãn "${sug.topic}"`,
                          });
                        }}
                        className="text-seal-600 dark:text-seal-400 font-semibold hover:underline cursor-pointer"
                      >
                        Gán nhãn
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ==================== TAB 4: VERSION TIMELINE ==================== */}
      {activeTab === 'versions' && versionDoc && (
        <div className="space-y-6">
          <div className="pb-4 border-b border-paper-300 dark:border-night-800">
            <select
              aria-label="Chọn văn bản xem lịch sử"
              value={versionDoc.id}
              onChange={(e) => setVersionDocId(e.target.value)}
              className="w-full max-w-xl px-3 py-2 text-xs rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-900 text-ink-900 dark:text-paper-100"
            >
              {completedDocs.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.metadata.documentNumber} — {d.title} ({d.versions.length} bản)
                </option>
              ))}
            </select>
          </div>

          <div className="max-w-3xl space-y-6 relative before:absolute before:left-[9px] before:top-2 before:bottom-2 before:w-px before:bg-paper-300 dark:before:bg-night-800">
            {versionDoc.versions.map((ver, idx) => (
              <div key={ver.version} className="pl-7 relative space-y-2">
                <span
                  className={`w-5 h-5 rounded-full absolute left-0 top-0.5 flex items-center justify-center text-[10px] font-mono font-semibold ${
                    idx === 0
                      ? 'bg-seal-600 text-paper-50'
                      : 'bg-paper-200 dark:bg-night-800 text-ink-700 dark:text-paper-200'
                  }`}
                >
                  {versionDoc.versions.length - idx}
                </span>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-mono text-sm font-semibold text-ink-900 dark:text-paper-100">
                    {ver.version} {idx === 0 && '· Hiện hành'}
                  </span>
                  <span className="font-mono text-xs text-ink-500 dark:text-night-400">
                    {ver.updatedAt} · {ver.updatedBy}
                  </span>
                </div>
                <p className="text-sm text-ink-700 dark:text-paper-200">{ver.summaryOfChanges}</p>

                {ver.addedLines.length > 0 && (
                  <div className="text-xs space-y-1 text-slateink-700 dark:text-slateink-300 pt-1">
                    {ver.addedLines.map((line, i) => (
                      <p key={i}>+ {line}</p>
                    ))}
                  </div>
                )}

                {ver.modifiedLines.length > 0 && (
                  <div className="text-xs space-y-1 pt-1">
                    {ver.modifiedLines.map((m, i) => (
                      <div key={i}>
                        <p className="line-through text-ink-400 dark:text-night-400">{m.before}</p>
                        <p className="text-ink-900 dark:text-paper-100">
                          <span className="paper-highlight">{m.after}</span>
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {ver.removedLines.length > 0 && (
                  <div className="text-xs space-y-1 text-seal-600 dark:text-seal-400 pt-1">
                    {ver.removedLines.map((line, i) => (
                      <p key={i} className="line-through">
                        − {line}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
