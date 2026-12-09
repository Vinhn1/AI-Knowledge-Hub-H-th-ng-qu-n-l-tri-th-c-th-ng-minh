import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { filterAccessibleDocuments, getLatestEvalRun } from '../utils/knowledgeEngine';

const HOME_SUGGESTIONS = [
  {
    label: 'Điều kiện xét tốt nghiệp đại học',
    prompt: 'Quy định về điều kiện xét tốt nghiệp trình độ đại học như thế nào?',
  },
  {
    label: 'Tiêu chuẩn nâng lương trước hạn',
    prompt: 'Điều kiện xét nâng bậc lương trước thời hạn đối với viên chức là gì?',
  },
  {
    label: 'Kiểm tra Quy chế đào tạo 2023',
    prompt: 'Theo Quy chế đào tạo 2023 (815/QĐ-ĐHCNTT), tỷ trọng điểm quá trình là bao nhiêu?',
  },
];

export function DashboardPage() {
  const navigate = useNavigate();
  const documents = useAppStore((s) => s.documents);
  const repositories = useAppStore((s) => s.repositories);
  const currentUser = useAppStore((s) => s.currentUser);
  const permissions = useAppStore((s) => s.permissions);
  const evalRuns = useAppStore((s) => s.evalRuns);
  const queryHistory = useAppStore((s) => s.queryHistory);
  const openDocumentPreview = useAppStore((s) => s.openDocumentPreview);

  const [question, setQuestion] = useState('');

  const accessibleDocs = useMemo(
    () => filterAccessibleDocuments(documents, repositories, currentUser, permissions),
    [documents, repositories, currentUser, permissions]
  );

  const stats = useMemo(() => {
    return {
      totalDocs: accessibleDocs.length,
      todayQueries: queryHistory.length,
      accuracyPct: getLatestEvalRun(evalRuns)?.accuracyPct ?? 0,
    };
  }, [accessibleDocs.length, queryHistory.length, evalRuns]);

  const recentDocs = useMemo(
    () =>
      [...accessibleDocs]
        .sort((a, b) => (b.lastViewedAt ?? b.updatedAt).localeCompare(a.lastViewedAt ?? a.updatedAt))
        .slice(0, 5),
    [accessibleDocs]
  );

  const repoMap = useMemo(() => new Map(repositories.map((r) => [r.id, r.name])), [repositories]);

  const handleAsk = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;
    navigate(`/chat?q=${encodeURIComponent(question.trim())}`);
  };

  return (
    <div className="max-w-3xl mx-auto px-5 sm:px-8 py-12 sm:py-16 space-y-14">
      {/* 1. Trọng tâm duy nhất: Ô hỏi lớn + 3 gợi ý */}
      <section className="space-y-5">
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink-900 dark:text-paper-100 text-center">
          Tra cứu có dấu xác thực
        </h2>

        <form onSubmit={handleAsk}>
          <div className="flex items-center gap-2 p-2 rounded-lg bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-700 focus-within:border-ink-700 dark:focus-within:border-paper-300 transition-colors">
            <Search className="w-4 h-4 text-ink-400 dark:text-night-400 ml-2.5 shrink-0" />
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              aria-label="Hỏi về văn bản"
              placeholder="Hỏi về quy chế, điều khoản hoặc số hiệu văn bản..."
              className="flex-1 bg-transparent py-2.5 px-1.5 text-[15px] text-ink-900 dark:text-paper-100 placeholder:text-ink-400 dark:placeholder:text-night-400 focus:outline-none"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-md text-sm font-medium bg-seal-600 hover:bg-seal-700 dark:bg-seal-500 dark:hover:bg-seal-600 text-paper-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Hỏi
            </button>
          </div>
        </form>

        {/* Đúng 3 câu gợi ý */}
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-ink-600 dark:text-night-400">
          {HOME_SUGGESTIONS.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => navigate(`/chat?q=${encodeURIComponent(item.prompt)}`)}
              className="inline-flex items-center gap-1 hover:text-seal-600 dark:hover:text-seal-400 underline underline-offset-4 decoration-paper-300 dark:decoration-night-700 transition-colors cursor-pointer"
            >
              {item.label}
            </button>
          ))}
        </div>
      </section>

      {/* 2. 3 chỉ số quan trọng dạng chữ lớn, không thẻ viền */}
      <section
        aria-label="Chỉ số lưu trữ"
        className="grid grid-cols-3 divide-x divide-paper-300 dark:divide-night-800 border-y border-paper-300 dark:border-night-800 py-6 text-center"
      >
        <Link to="/repositories" className="group px-2">
          <p className="font-display text-3xl sm:text-4xl font-semibold tabular-nums text-ink-900 dark:text-paper-100 group-hover:text-seal-600 dark:group-hover:text-seal-400 transition-colors">
            {stats.totalDocs}
          </p>
          <p className="text-xs text-ink-500 dark:text-night-400 mt-1">Văn bản</p>
        </Link>

        <Link to="/chat" className="group px-2">
          <p className="font-display text-3xl sm:text-4xl font-semibold tabular-nums text-ink-900 dark:text-paper-100 group-hover:text-seal-600 dark:group-hover:text-seal-400 transition-colors">
            {stats.todayQueries}
          </p>
          <p className="text-xs text-ink-500 dark:text-night-400 mt-1">Lượt hỏi</p>
        </Link>

        <Link to="/eval-lab" className="group px-2">
          <p className="font-display text-3xl sm:text-4xl font-semibold tabular-nums text-ink-900 dark:text-paper-100 group-hover:text-seal-600 dark:group-hover:text-seal-400 transition-colors">
            {stats.accuracyPct}%
          </p>
          <p className="text-xs text-ink-500 dark:text-night-400 mt-1">Độ chuẩn</p>
        </Link>
      </section>

      {/* 3. Gần đây — danh sách gọn gàng theo đường kẻ mảnh */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-semibold text-ink-900 dark:text-paper-100">
            Gần đây
          </h3>
          <Link
            to="/repositories"
            className="inline-flex items-center gap-1 text-xs text-ink-500 dark:text-night-400 hover:text-ink-900 dark:hover:text-paper-100"
          >
            Xem kho
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="divide-y divide-paper-300/80 dark:divide-night-800 border-t border-paper-300/80 dark:border-night-800">
          {recentDocs.map((doc) => {
            const isExpired = doc.legalStatus === 'expired';
            return (
              <button
                key={doc.id}
                type="button"
                onClick={() => openDocumentPreview(doc.id, 1)}
                className="w-full py-3.5 flex items-baseline justify-between gap-4 text-left hover:bg-paper-200/45 dark:hover:bg-night-900/70 -mx-2 px-2 rounded transition-colors cursor-pointer"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-ink-900 dark:text-paper-100 truncate">
                    {doc.title}
                  </p>
                  <p className="text-xs text-ink-500 dark:text-night-400 mt-0.5 truncate">
                    <span className="font-mono">{doc.metadata.documentNumber ?? '---'}</span>
                    {' · '}
                    {repoMap.get(doc.repositoryId)}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0 text-xs">
                  {isExpired && (
                    <span className="font-mono text-[11px] text-seal-600 dark:text-seal-400">
                      Hết hiệu lực
                    </span>
                  )}
                  <span className="font-mono tabular-nums text-ink-400 dark:text-night-400">
                    {doc.updatedAt}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
