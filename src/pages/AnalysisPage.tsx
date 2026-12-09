import { useMemo, useState } from 'react';
import { Check, MoreHorizontal } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { computeDocumentDiff, filterAccessibleDocuments } from '../utils/knowledgeEngine';
import { InfoHint, KhoSubNav } from '../components/ui/ArchivalPrimitives';
import type { DiffImpactLevel } from '../types/entities';

type AnalysisTab = 'compare' | 'summarize' | 'classify' | 'versions';

export function AnalysisPage() {
  const documents = useAppStore((s) => s.documents);
  const repositories = useAppStore((s) => s.repositories);
  const currentUser = useAppStore((s) => s.currentUser);
  const permissions = useAppStore((s) => s.permissions);
  const documentContents = useAppStore((s) => s.documentContents);
  const acceptSuggestedTopic = useAppStore((s) => s.acceptSuggestedTopic);
  const openDocumentPreview = useAppStore((s) => s.openDocumentPreview);
  const pushToast = useAppStore((s) => s.pushToast);

  const [activeTab, setActiveTab] = useState<AnalysisTab>('compare');
  const [impactFilter, setImpactFilter] = useState<'all' | DiffImpactLevel>('all');
  const [presetMenuOpen, setPresetMenuOpen] = useState(false);

  const [leftDocId, setLeftDocId] = useState('doc-dt-07');
  const [rightDocId, setRightDocId] = useState('doc-dt-01');
  const [selectedDocId, setSelectedDocId] = useState('doc-dt-01');
  const [summaryMode, setSummaryMode] = useState<'short' | 'detailed'>('detailed');
  const [versionDocId, setVersionDocId] = useState('doc-dt-01');

  const accessibleDocs = useMemo(
    () => filterAccessibleDocuments(documents, repositories, currentUser, permissions),
    [documents, repositories, currentUser, permissions]
  );

  const completedDocs = useMemo(
    () => accessibleDocs.filter((d) => d.status === 'completed'),
    [accessibleDocs]
  );
  const leftDoc = accessibleDocs.find((d) => d.id === leftDocId) ?? completedDocs[0];
  const rightDoc = accessibleDocs.find((d) => d.id === rightDocId) ?? completedDocs[1] ?? completedDocs[0];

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

      {/* Compact mode switch + info */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4">
          <div role="tablist" className="flex items-center gap-5 text-xs">
            {[
              { id: 'compare', label: 'Điều khoản' },
              { id: 'summarize', label: 'Tóm tắt' },
              { id: 'classify', label: 'Phân loại' },
              { id: 'versions', label: 'Phiên bản' },
            ].map((t) => (
              <button
                key={t.id}
                role="tab"
                type="button"
                aria-selected={activeTab === t.id}
                onClick={() => setActiveTab(t.id as AnalysisTab)}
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

        {activeTab === 'compare' && (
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

      {/* ==================== TAB 1: CLAUSE-BY-CLAUSE COMPARE ==================== */}
      {activeTab === 'compare' && (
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

          {/* Unboxed Impact Summary + Filter */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-5 text-xs">
              <span className="font-mono tabular-nums text-seal-600 dark:text-seal-400 font-semibold">
                {diffResult.stats.highImpact} tác động cao
              </span>
              <span className="font-mono tabular-nums text-umber-600 dark:text-umber-400">
                {diffResult.stats.modified} sửa đổi
              </span>
              <span className="font-mono tabular-nums text-slateink-700 dark:text-slateink-300">
                {diffResult.stats.added} bổ sung
              </span>
              <span className="font-mono tabular-nums text-ink-500 dark:text-night-400">
                {diffResult.stats.removed} bãi bỏ
              </span>
            </div>

            <div className="flex items-center gap-2 text-xs">
              {[
                { id: 'all', label: 'Tất cả' },
                { id: 'high', label: 'Cao' },
                { id: 'medium', label: 'Trung bình' },
                { id: 'low', label: 'Thấp' },
              ].map((btn) => (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => setImpactFilter(btn.id as 'all' | DiffImpactLevel)}
                  className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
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

          {/* 2-Column Archival Ledger */}
          <div className="space-y-4">
            {visibleSegments.map((seg) => {
              const statusLabel =
                seg.status === 'same'
                  ? 'Giữ nguyên'
                  : seg.status === 'modified'
                    ? 'Sửa đổi'
                    : seg.status === 'added'
                      ? 'Bổ sung'
                      : 'Bãi bỏ';
              const isHigh = seg.impactLevel === 'high';
              return (
                <div
                  key={seg.id}
                  className="rounded-md bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-800 overflow-hidden"
                >
                  <div className="px-4 py-2.5 bg-paper-100 dark:bg-night-850 border-b border-paper-300/80 dark:border-night-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="font-mono font-semibold text-ink-900 dark:text-paper-100 shrink-0">
                        {seg.clauseCode}
                      </span>
                      <span className="text-ink-700 dark:text-paper-200 truncate">{seg.section}</span>
                    </div>
                    <div className="flex items-center gap-2.5 shrink-0">
                      <span className="text-ink-500 dark:text-night-400">{statusLabel}</span>
                      {isHigh && (
                        <span className="font-mono text-[11px] font-semibold text-seal-600 dark:text-seal-400 border border-seal-600/60 dark:border-seal-400/60 px-1.5 py-0.5 rounded-[3px]">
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
                    <div className="p-4">
                      <p className="text-[11px] font-mono text-ink-400 dark:text-night-400 mb-1.5">
                        {leftDoc?.metadata.documentNumber}
                      </p>
                      <p className="text-ink-700 dark:text-paper-200">
                        {seg.leftText ? (
                          <span className={seg.status === 'removed' ? 'line-through opacity-75' : ''}>
                            {seg.leftText}
                          </span>
                        ) : (
                          <span className="italic text-ink-400 dark:text-night-400">Không có điều khoản tương ứng</span>
                        )}
                      </p>
                    </div>
                    <div className="p-4">
                      <p className="text-[11px] font-mono text-ink-400 dark:text-night-400 mb-1.5">
                        {rightDoc?.metadata.documentNumber}
                      </p>
                      <p className="text-ink-900 dark:text-paper-100">
                        {seg.rightText ? (
                          <span
                            className={
                              seg.status === 'added' || seg.status === 'modified' ? 'paper-highlight' : ''
                            }
                          >
                            {seg.rightText}
                          </span>
                        ) : (
                          <span className="italic text-ink-400 dark:text-night-400">Đã bãi bỏ</span>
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
            <p className="text-sm text-ink-800 dark:text-paper-200 leading-relaxed">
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
