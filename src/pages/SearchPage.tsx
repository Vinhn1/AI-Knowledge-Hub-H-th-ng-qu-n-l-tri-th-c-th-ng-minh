import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Bookmark, BookmarkCheck, Filter, MoreHorizontal, Search, Trash2 } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { useWorkspaceScope } from '../hooks/useWorkspaceScope';
import { searchService } from '../services/searchService';
import { normalizeVietnamese } from '../utils/knowledgeEngine';
import { EmptyState } from '../components/ui/EmptyState';
import { SealStamp } from '../components/ui/ArchivalPrimitives';
import type { LegalStatus, SearchMode, SearchResult } from '../types/entities';

const ORG_DEMO_QUERY = 'Quy định về việc đánh giá kết quả học tập của sinh viên';

export function SearchPage() {
  const [searchParams] = useSearchParams();

  const savedSearches = useAppStore((s) => s.savedSearches);
  const addSearchHistory = useAppStore((s) => s.addSearchHistory);
  const saveSearch = useAppStore((s) => s.saveSearch);
  const removeSavedSearch = useAppStore((s) => s.removeSavedSearch);
  const openDocumentPreview = useAppStore((s) => s.openDocumentPreview);
  const pushToast = useAppStore((s) => s.pushToast);

  const {
    activeWorkspace,
    activeWorkspaceId,
    workspaceCacheVersion,
    capabilities,
    documents: accessibleDocs,
    chunks: accessibleChunks,
    repositories: accessibleRepos,
    folders: accessibleFolders,
  } = useWorkspaceScope();

  const [query, setQuery] = useState(
    searchParams.get('q') ?? (activeWorkspaceId === 'ws-org-dcl' ? ORG_DEMO_QUERY : '')
  );
  const [mode, setMode] = useState<SearchMode>('hybrid');
  const [repoFilter, setRepoFilter] = useState('all');
  const [legalFilter, setLegalFilter] = useState<'all' | LegalStatus>('all');
  const [formatFilter, setFormatFilter] = useState('all');
  const [topicFilter, setTopicFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [filterOpen, setFilterOpen] = useState(false);
  const [savedOpen, setSavedOpen] = useState(false);

  const [results, setResults] = useState<SearchResult[]>([]);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [loading, setLoading] = useState(false);

  const availableTopics = useMemo(
    () =>
      Array.from(new Set(accessibleDocs.flatMap((d) => d.topics))).sort((a, b) =>
        a.localeCompare(b, 'vi')
      ),
    [accessibleDocs]
  );

  // Khi chuyển không gian làm việc, đặt lại bộ lọc kho & xóa kết quả cũ
  useEffect(() => {
    setRepoFilter('all');
    setTopicFilter('all');
    setResults([]);
  }, [activeWorkspaceId]);

  const executeSearch = async (targetQuery = query, targetMode = mode) => {
    const q = targetQuery.trim();
    if (!q) {
      setResults([]);
      return;
    }
    setLoading(true);
    try {
      const res = await searchService.search({
        query: q,
        mode: targetMode,
        documents: accessibleDocs,
        chunks: accessibleChunks,
        repositories: accessibleRepos,
        folders: accessibleFolders,
        filters: {
          repositoryId: repoFilter,
          legalStatus: legalFilter,
          format: formatFilter,
          topic: topicFilter,
          dateFrom: dateFrom || undefined,
          dateTo: dateTo || undefined,
        },
      });
      setResults(res.results);
      setElapsedMs(res.elapsedMs);
      addSearchHistory(q);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const qParam = searchParams.get('q');
    if (qParam) {
      setQuery(qParam);
      void executeSearch(qParam, mode);
    } else if (query.trim()) {
      void executeSearch(query, mode);
    } else {
      setResults([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    mode,
    repoFilter,
    legalFilter,
    formatFilter,
    topicFilter,
    dateFrom,
    dateTo,
    activeWorkspaceId,
    workspaceCacheVersion,
    accessibleDocs.length,
  ]);

  const isSaved = savedSearches.some((s) => s.query === query.trim() && s.mode === mode);
  const activeFilters =
    (repoFilter !== 'all' ? 1 : 0) +
    (legalFilter !== 'all' ? 1 : 0) +
    (formatFilter !== 'all' ? 1 : 0) +
    (topicFilter !== 'all' ? 1 : 0) +
    (dateFrom ? 1 : 0) +
    (dateTo ? 1 : 0);

  const highlightSnippet = (snippet: string, terms: string[]) => {
    const normalizedTargets = new Set(
      terms
        .flatMap((t) => normalizeVietnamese(t).split(' '))
        .filter(
          (w) =>
            w.length >= 3 &&
            !['cua', 'cho', 'voi', 'cac', 'nay', 'nhu', 'the', 'nao', 'viec'].includes(w)
        )
    );
    if (normalizedTargets.size === 0) return snippet;

    return snippet.split(/(\s+)/).map((part, i) => {
      const clean = normalizeVietnamese(part);
      if (clean.length >= 3 && normalizedTargets.has(clean)) {
        return (
          <mark key={i} className="paper-highlight px-0.5 text-ink-900 dark:text-paper-100">
            {part}
          </mark>
        );
      }
      return <span key={i}>{part}</span>;
    });
  };

  const docMap = useMemo(() => new Map(accessibleDocs.map((d) => [d.id, d])), [accessibleDocs]);

  return (
    <div className="max-w-4xl mx-auto px-5 sm:px-8 py-7 space-y-6">
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs text-ink-500 dark:text-night-400">
          <span className="font-mono uppercase tracking-wider">
            Tìm trong: {activeWorkspace?.name ?? ''}
          </span>
          <span className="font-mono">{accessibleDocs.length} tài liệu khả dụng</span>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void executeSearch(query, mode);
          }}
          className="flex items-center gap-2 p-1.5 rounded-lg bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-700 focus-within:border-ink-700"
        >
          <Search className="w-4 h-4 text-ink-400 ml-2.5 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Tìm kiếm văn bản"
            placeholder={`Nhập từ khóa, ý nghĩa hoặc số hiệu trong ${activeWorkspace?.name ?? 'không gian'}...`}
            className="flex-1 bg-transparent py-2 px-1 text-sm text-ink-900 dark:text-paper-100 placeholder:text-ink-400 focus:outline-none"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-md text-xs font-medium bg-seal-600 hover:bg-seal-700 dark:bg-seal-500 text-paper-50 cursor-pointer whitespace-nowrap"
          >
            Tìm
          </button>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-2 relative">
          <div role="tablist" className="inline-flex items-center gap-4 text-xs">
            {[
              { id: 'keyword', label: 'Từ khóa' },
              { id: 'semantic', label: 'Ngữ nghĩa' },
              { id: 'hybrid', label: 'Kết hợp' },
            ].map((m) => (
              <button
                key={m.id}
                role="tab"
                type="button"
                aria-selected={mode === m.id}
                onClick={() => setMode(m.id as SearchMode)}
                className={`pb-1 border-b-2 transition-colors cursor-pointer ${
                  mode === m.id
                    ? 'border-seal-600 text-ink-900 dark:border-seal-400 dark:text-paper-100 font-semibold'
                    : 'border-transparent text-ink-500 dark:text-night-400 hover:text-ink-900 dark:hover:text-paper-100'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setFilterOpen((v) => !v);
                setSavedOpen(false);
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium border transition-colors cursor-pointer ${
                activeFilters > 0 || filterOpen
                  ? 'border-seal-600 text-seal-600 dark:border-seal-400 dark:text-seal-400'
                  : 'border-paper-300 dark:border-night-700 text-ink-600 dark:text-night-400'
              }`}
            >
              <Filter className="w-3.5 h-3.5" />
              Lọc{activeFilters > 0 ? ` (${activeFilters})` : ''}
            </button>

            {capabilities.canUsePersistentHistory && (
              <button
                type="button"
                onClick={() => {
                  setSavedOpen((v) => !v);
                  setFilterOpen(false);
                }}
                aria-label="Truy vấn đã lưu"
                className="p-1.5 rounded border border-paper-300 dark:border-night-700 text-ink-600 dark:text-night-400 hover:text-ink-900 dark:hover:text-paper-100 cursor-pointer"
              >
                <MoreHorizontal className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {filterOpen && (
            <div className="absolute right-0 top-full mt-2 w-72 p-3.5 rounded-lg bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-700 shadow-xl z-30 space-y-3 text-xs">
              <div>
                <label className="block text-ink-500 mb-1">Kho</label>
                <select
                  aria-label="Lọc theo kho"
                  value={repoFilter}
                  onChange={(e) => setRepoFilter(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded bg-paper-100 dark:bg-night-950 border border-paper-300 dark:border-night-700"
                >
                  <option value="all">Tất cả kho</option>
                  {accessibleRepos.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-ink-500 mb-1">Định dạng</label>
                  <select
                    aria-label="Lọc định dạng"
                    value={formatFilter}
                    onChange={(e) => setFormatFilter(e.target.value)}
                    className="w-full px-2 py-1.5 rounded bg-paper-100 dark:bg-night-950 border border-paper-300 dark:border-night-700"
                  >
                    <option value="all">Tất cả</option>
                    <option value="pdf">PDF</option>
                    <option value="docx">DOCX</option>
                    <option value="xlsx">XLSX</option>
                    <option value="txt">TXT</option>
                  </select>
                </div>
                <div>
                  <label className="block text-ink-500 mb-1">Hiệu lực</label>
                  <select
                    aria-label="Lọc hiệu lực"
                    value={legalFilter}
                    onChange={(e) => setLegalFilter(e.target.value as 'all' | LegalStatus)}
                    className="w-full px-2 py-1.5 rounded bg-paper-100 dark:bg-night-950 border border-paper-300 dark:border-night-700"
                  >
                    <option value="all">Tất cả</option>
                    <option value="effective">Còn hiệu lực</option>
                    <option value="amended">Được sửa đổi</option>
                    <option value="expired">Hết hiệu lực</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-ink-500 mb-1">Chủ đề</label>
                <select
                  aria-label="Lọc chủ đề"
                  value={topicFilter}
                  onChange={(e) => setTopicFilter(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded bg-paper-100 dark:bg-night-950 border border-paper-300 dark:border-night-700"
                >
                  <option value="all">Tất cả chủ đề</option>
                  {availableTopics.map((topic) => (
                    <option key={topic} value={topic}>
                      {topic}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-ink-500 mb-1">Từ ngày</label>
                  <input
                    type="date"
                    aria-label="Từ ngày"
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                    className="w-full px-2 py-1 rounded bg-paper-100 dark:bg-night-950 border border-paper-300 dark:border-night-700"
                  />
                </div>
                <div>
                  <label className="block text-ink-500 mb-1">Đến ngày</label>
                  <input
                    type="date"
                    aria-label="Đến ngày"
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                    className="w-full px-2 py-1 rounded bg-paper-100 dark:bg-night-950 border border-paper-300 dark:border-night-700"
                  />
                </div>
              </div>
              {activeFilters > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setRepoFilter('all');
                    setLegalFilter('all');
                    setFormatFilter('all');
                    setTopicFilter('all');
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

          {savedOpen && (
            <div className="absolute right-0 top-full mt-2 w-72 p-3 rounded-lg bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-700 shadow-xl z-30 space-y-2.5 text-xs">
              <button
                type="button"
                disabled={!query.trim()}
                onClick={() => {
                  saveSearch(query, mode, results.length);
                  pushToast({ variant: 'success', title: 'Đã lưu truy vấn' });
                }}
                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded bg-paper-200/70 dark:bg-night-850 text-ink-800 dark:text-paper-100 font-medium cursor-pointer"
              >
                {isSaved ? (
                  <BookmarkCheck className="w-3.5 h-3.5 text-seal-600" />
                ) : (
                  <Bookmark className="w-3.5 h-3.5" />
                )}
                {isSaved ? 'Đã lưu truy vấn này' : 'Lưu truy vấn hiện tại'}
              </button>
              <div className="border-t border-paper-200 dark:border-night-800 pt-2 space-y-1">
                <p className="text-[11px] text-ink-500">Đã lưu ({savedSearches.length})</p>
                {savedSearches.map((s) => (
                  <div key={s.id} className="flex items-center justify-between gap-2 py-1">
                    <button
                      type="button"
                      onClick={() => {
                        setQuery(s.query);
                        setMode(s.mode);
                        setSavedOpen(false);
                        void executeSearch(s.query, s.mode);
                      }}
                      className="truncate text-left text-ink-700 dark:text-paper-200 hover:text-seal-600 cursor-pointer"
                    >
                      {s.query}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeSavedSearch(s.id)}
                      aria-label="Xóa truy vấn đã lưu"
                      className="text-ink-400 hover:text-seal-600 shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <p className="text-xs font-mono tabular-nums text-ink-500 dark:text-night-400">
        {loading ? 'Đang tìm...' : `${results.length} kết quả · ${elapsedMs} ms`}
      </p>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="py-4 border-b border-paper-300/70 dark:border-night-800 animate-pulse space-y-2"
            >
              <div className="h-4 w-2/3 bg-paper-200 dark:bg-night-850 rounded" />
              <div className="h-3 w-full bg-paper-200/70 dark:bg-night-850 rounded" />
            </div>
          ))}
        </div>
      ) : results.length === 0 ? (
        <EmptyState
          title="Không có kết quả trùng khớp"
          description={`Không tìm thấy tài liệu phù hợp trong ${activeWorkspace?.name ?? 'không gian làm việc hiện tại'}.`}
          action={
            accessibleDocs.length > 0 ? (
              <button
                type="button"
                onClick={() => {
                  const sample =
                    activeWorkspaceId === 'ws-org-dcl'
                      ? ORG_DEMO_QUERY
                      : accessibleDocs[0].title;
                  setQuery(sample);
                  setMode('hybrid');
                  void executeSearch(sample, 'hybrid');
                }}
                className="text-xs font-medium text-seal-600 dark:text-seal-400 hover:underline cursor-pointer"
              >
                Thử tìm văn bản mẫu
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="divide-y divide-paper-300/80 dark:divide-night-800 border-t border-paper-300/80 dark:border-night-800">
          {results.map((res, idx) => {
            const doc = docMap.get(res.document.id) ?? res.document;
            const isExpired = doc.legalStatus === 'expired';
            return (
              <article key={`${doc.id}-${res.chunk.id}-${idx}`} className="py-5 space-y-2">
                <div className="flex items-start justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => openDocumentPreview(doc.id, res.chunk.pageNumber, res.chunk.id)}
                    className="text-left group cursor-pointer"
                  >
                    <h3 className="font-display text-base font-semibold text-ink-900 dark:text-paper-100 group-hover:text-seal-600 dark:group-hover:text-seal-400 transition-colors">
                      {doc.title}
                    </h3>
                    <p className="text-xs text-ink-500 dark:text-night-400 mt-0.5">
                      <span className="font-mono">{doc.metadata.documentNumber ?? '---'}</span>
                      {' · '}
                      {res.repositoryName}
                      {isExpired && (
                        <span className="text-seal-600 dark:text-seal-400 font-medium">
                          {' '}
                          · Hết hiệu lực
                        </span>
                      )}
                    </p>
                  </button>
                  <SealStamp
                    citationIndex={idx + 1}
                    pageNumber={res.chunk.pageNumber}
                    expired={isExpired}
                    onClick={() => openDocumentPreview(doc.id, res.chunk.pageNumber, res.chunk.id)}
                  />
                </div>
                <p className="text-sm text-ink-700 dark:text-paper-200 leading-relaxed">
                  {highlightSnippet(
                    res.highlightedSnippet,
                    res.matchedTerms.length ? res.matchedTerms : [query]
                  )}
                </p>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
