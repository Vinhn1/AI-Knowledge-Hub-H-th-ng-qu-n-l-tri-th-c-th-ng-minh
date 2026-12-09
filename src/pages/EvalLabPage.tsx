import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Check, Play, Shield, X } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { EVAL_GOLDEN_DATASET } from '../data/mockEnhancedData';
import { evalService } from '../services/evalService';
import { filterAccessibleDocuments, getRoleCapabilities } from '../utils/knowledgeEngine';
import { InfoHint } from '../components/ui/ArchivalPrimitives';

const MODEL_CHOICES = [
  'Llama 3.3 70B + BGE-M3 (Hybrid)',
  'Qwen 2.5 32B Instruct + BGE-M3',
  'GPT-4o (Cloud RAG)',
  'PhoGPT-4B-Chat (Nội bộ)',
];

export function EvalLabPage() {
  const currentUser = useAppStore((s) => s.currentUser);
  const permissions = useAppStore((s) => s.permissions);
  const documents = useAppStore((s) => s.documents);
  const chunks = useAppStore((s) => s.chunks);
  const repositories = useAppStore((s) => s.repositories);
  const folders = useAppStore((s) => s.folders);
  const evalRuns = useAppStore((s) => s.evalRuns);
  const addEvalRun = useAppStore((s) => s.addEvalRun);
  const pushToast = useAppStore((s) => s.pushToast);

  const caps = getRoleCapabilities(currentUser.role);
  const accessibleDocs = useMemo(
    () => filterAccessibleDocuments(documents, repositories, currentUser, permissions),
    [documents, repositories, currentUser, permissions]
  );
  const accessibleChunks = useMemo(() => {
    const ids = new Set(accessibleDocs.map((d) => d.id));
    return chunks.filter((c) => ids.has(c.documentId));
  }, [chunks, accessibleDocs]);
  const [selectedRunId, setSelectedRunId] = useState(evalRuns[0]?.id ?? '');
  const [selectedModel, setSelectedModel] = useState(MODEL_CHOICES[0]);
  const [threshold, setThreshold] = useState(0.65);
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: EVAL_GOLDEN_DATASET.length, question: '' });

  const activeRun = useMemo(
    () => evalRuns.find((r) => r.id === selectedRunId) ?? evalRuns[0],
    [evalRuns, selectedRunId]
  );

  const chartData = useMemo(
    () =>
      [...evalRuns]
        .slice(0, 5)
        .reverse()
        .map((r) => ({
          name: r.modelName.split(' ')[0] + ' ' + (r.modelName.split(' ')[1] ?? ''),
          'Chính xác': r.accuracyPct,
          'Trích dẫn': r.citationPrecisionPct,
          'Từ chối': r.refusalAccuracyPct,
        })),
    [evalRuns]
  );

  const handleRunEval = async () => {
    if (running || !caps.canRunEvalLab) return;
    setRunning(true);
    setProgress({ current: 0, total: EVAL_GOLDEN_DATASET.length, question: 'Đang chuẩn bị...' });
    try {
      const result = await evalService.runEvaluationSuite({
        testCases: EVAL_GOLDEN_DATASET,
        documents: accessibleDocs,
        chunks: accessibleChunks,
        repositories,
        folders,
        modelName: selectedModel,
        confidenceThreshold: threshold,
        onProgress: (current, total, question) => setProgress({ current, total, question }),
      });
      addEvalRun(result);
      setSelectedRunId(result.id);
      pushToast({
        variant: 'success',
        title: `Hoàn tất kiểm thử (${result.accuracyPct}%)`,
      });
    } finally {
      setRunning(false);
    }
  };

  if (!caps.canRunEvalLab) {
    return (
      <div className="max-w-lg mx-auto px-6 py-16 text-center space-y-3">
        <Shield className="w-8 h-8 text-seal-600 dark:text-seal-400 mx-auto" />
        <h2 className="font-display text-lg font-semibold text-ink-900 dark:text-paper-100">
          Dành cho Biên tập viên &amp; Quản trị
        </h2>
        <p className="text-xs text-ink-500 dark:text-night-400 leading-relaxed">
          Vai trò hiện tại ({caps.label}) không có quyền chạy kiểm thử AI. Đổi vai trò trong menu ảnh đại diện để sử dụng.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 py-6 space-y-8">
      {/* Shared Quản trị navigation when user has admin access */}
      {caps.canAccessAdmin && (
        <nav
          aria-label="Phân mục Quản trị"
          className="flex items-center gap-6 border-b border-paper-300 dark:border-night-800 overflow-x-auto"
        >
          <Link
            to="/admin"
            className="pb-2.5 text-sm text-ink-500 dark:text-night-400 hover:text-ink-900 dark:hover:text-paper-100 border-b-2 border-transparent whitespace-nowrap"
          >
            Tổng quan
          </Link>
          <Link
            to="/admin?tab=users"
            className="pb-2.5 text-sm text-ink-500 dark:text-night-400 hover:text-ink-900 dark:hover:text-paper-100 border-b-2 border-transparent whitespace-nowrap"
          >
            Thành viên
          </Link>
          <Link
            to="/admin?tab=permissions"
            className="pb-2.5 text-sm text-ink-500 dark:text-night-400 hover:text-ink-900 dark:hover:text-paper-100 border-b-2 border-transparent whitespace-nowrap"
          >
            Phân quyền
          </Link>
          <Link
            to="/admin?tab=logs"
            className="pb-2.5 text-sm text-ink-500 dark:text-night-400 hover:text-ink-900 dark:hover:text-paper-100 border-b-2 border-transparent whitespace-nowrap"
          >
            Kiểm toán
          </Link>
          <span className="pb-2.5 text-sm font-semibold text-ink-900 dark:text-paper-100 border-b-2 border-seal-600 dark:border-seal-400 whitespace-nowrap">
            Kiểm thử AI
          </span>
          <Link
            to="/admin?tab=settings"
            className="pb-2.5 text-sm text-ink-500 dark:text-night-400 hover:text-ink-900 dark:hover:text-paper-100 border-b-2 border-transparent whitespace-nowrap"
          >
            Cài đặt
          </Link>
        </nav>
      )}

      {/* Slim Runner Bar */}
      <div className="space-y-3 pb-6 border-b border-paper-300 dark:border-night-800">
        <div className="flex flex-wrap items-end gap-4">
          <div className="flex-1 min-w-[220px]">
            <label className="flex items-center gap-1.5 text-xs text-ink-500 dark:text-night-400 mb-1">
              <span>Mô hình</span>
              <InfoHint text={`Chạy ${EVAL_GOLDEN_DATASET.length} câu hỏi chuẩn để đo độ chính xác, trích dẫn và từ chối đúng.`} />
            </label>
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="w-full px-3 py-2 rounded-md text-xs bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-700 text-ink-900 dark:text-paper-100"
            >
              {MODEL_CHOICES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div className="w-44">
            <div className="flex items-center justify-between text-xs mb-1">
              <label htmlFor="eval-threshold" className="text-ink-500 dark:text-night-400">
                Ngưỡng
              </label>
              <span className="font-mono font-medium text-ink-900 dark:text-paper-100">
                {Math.round(threshold * 100)}%
              </span>
            </div>
            <input
              id="eval-threshold"
              type="range"
              min={0.45}
              max={0.85}
              step={0.05}
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value))}
              className="w-full accent-seal-600"
            />
          </div>

          <button
            type="button"
            disabled={running}
            onClick={handleRunEval}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-seal-600 hover:bg-seal-700 disabled:opacity-50 text-paper-50 text-xs font-medium transition-colors cursor-pointer shrink-0"
          >
            <Play className="w-3.5 h-3.5" />
            <span>{running ? 'Đang chạy...' : 'Chạy thử'}</span>
          </button>
        </div>

        {running && (
          <div className="text-xs text-ink-600 dark:text-night-300 flex items-center justify-between gap-4">
            <span className="truncate">
              Câu {progress.current}/{progress.total}: {progress.question}
            </span>
            <span className="font-mono shrink-0">
              {Math.round((progress.current / Math.max(1, progress.total)) * 100)}%
            </span>
          </div>
        )}
      </div>

      {/* Unboxed KPI Row */}
      {activeRun && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
          <div>
            <p className="text-xs text-ink-500 dark:text-night-400">Chính xác</p>
            <p className="font-display text-3xl font-semibold tabular-nums text-ink-900 dark:text-paper-100 mt-1">
              {activeRun.accuracyPct}%
            </p>
          </div>
          <div>
            <p className="text-xs text-ink-500 dark:text-night-400">Trích dẫn đúng</p>
            <p className="font-display text-3xl font-semibold tabular-nums text-seal-600 dark:text-seal-400 mt-1">
              {activeRun.citationPrecisionPct}%
            </p>
          </div>
          <div>
            <p className="text-xs text-ink-500 dark:text-night-400">Từ chối đúng</p>
            <p className="font-display text-3xl font-semibold tabular-nums text-ink-900 dark:text-paper-100 mt-1">
              {activeRun.refusalAccuracyPct}%
            </p>
          </div>
          <div>
            <p className="text-xs text-ink-500 dark:text-night-400">Độ trễ TB</p>
            <p className="font-display text-3xl font-semibold tabular-nums text-ink-900 dark:text-paper-100 mt-1">
              {activeRun.avgLatencyMs}
              <span className="text-sm font-mono font-normal text-ink-500 ml-1">ms</span>
            </p>
          </div>
        </div>
      )}

      {/* Chart + Run Selector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-2 border-t border-paper-300 dark:border-night-800">
        <div className="lg:col-span-8 pt-4">
          <h3 className="font-display text-base font-semibold text-ink-900 dark:text-paper-100 mb-4">
            So sánh phiên chạy
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="2 4" stroke="#DCD5C6" opacity={0.55} vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#6C6459' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#6C6459' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '6px',
                    border: '1px solid #DCD5C6',
                    backgroundColor: '#FCFBF8',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="Chính xác" fill="#344E63" radius={[2, 2, 0, 0]} isAnimationActive={false} />
                <Bar dataKey="Trích dẫn" fill="#B2241D" radius={[2, 2, 0, 0]} isAnimationActive={false} />
                <Bar dataKey="Từ chối" fill="#7C5C3E" radius={[2, 2, 0, 0]} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 pt-4 space-y-3">
          <h3 className="font-display text-base font-semibold text-ink-900 dark:text-paper-100">
            Lịch sử ({evalRuns.length})
          </h3>
          <div className="divide-y divide-paper-200 dark:divide-night-800 max-h-64 overflow-y-auto">
            {evalRuns.map((run) => {
              const selected = run.id === activeRun?.id;
              return (
                <button
                  key={run.id}
                  type="button"
                  onClick={() => setSelectedRunId(run.id)}
                  className={`w-full text-left py-2.5 px-2 transition-colors cursor-pointer ${
                    selected
                      ? 'bg-paper-200/80 dark:bg-night-850 font-medium'
                      : 'hover:bg-paper-200/40 dark:hover:bg-night-850/50'
                  }`}
                >
                  <p className="text-xs text-ink-900 dark:text-paper-100 truncate">{run.modelName}</p>
                  <p className="text-[11px] font-mono tabular-nums text-ink-500 dark:text-night-400 mt-0.5">
                    {run.accuracyPct}% · {run.citationPrecisionPct}% · {run.executedAt}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Golden Q&A Table */}
      <div className="pt-2 border-t border-paper-300 dark:border-night-800">
        <h3 className="font-display text-base font-semibold text-ink-900 dark:text-paper-100 my-4">
          Bộ câu hỏi chuẩn ({EVAL_GOLDEN_DATASET.length})
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-paper-300 dark:border-night-800 text-ink-500 dark:text-night-400">
                <th className="py-2.5 pr-4 font-medium">Mã</th>
                <th className="py-2.5 pr-4 font-medium">Câu hỏi</th>
                <th className="py-2.5 pr-4 font-medium">Nhóm</th>
                <th className="py-2.5 pr-4 font-medium">Kết quả</th>
                <th className="py-2.5 font-medium text-right">Độ trễ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-paper-200 dark:divide-night-800">
              {EVAL_GOLDEN_DATASET.map((tc) => {
                const res = activeRun?.caseResults.find((c) => c.testCaseId === tc.id);
                const passed = res ? res.passedAccuracy && res.passedCitation && res.passedRefusal : true;
                return (
                  <tr key={tc.id}>
                    <td className="py-3 pr-4 font-mono text-ink-500 dark:text-night-400 whitespace-nowrap">
                      {tc.id}
                    </td>
                    <td className="py-3 pr-4">
                      <p className="font-medium text-ink-900 dark:text-paper-100">{tc.question}</p>
                      <p className="text-[11px] text-ink-500 dark:text-night-400 mt-0.5">
                        {tc.mustRefuse ? 'Kỳ vọng: Từ chối trả lời' : tc.expectedKeyFacts.join(' · ')}
                      </p>
                    </td>
                    <td className="py-3 pr-4 text-ink-600 dark:text-night-300 whitespace-nowrap">
                      {tc.category}
                    </td>
                    <td className="py-3 pr-4 whitespace-nowrap">
                      {passed ? (
                        <span className="inline-flex items-center gap-1 text-slateink-700 dark:text-slateink-300 font-medium">
                          <Check className="w-3.5 h-3.5" /> Đạt
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-seal-600 dark:text-seal-400 font-medium">
                          <X className="w-3.5 h-3.5" /> Chưa đạt
                        </span>
                      )}
                    </td>
                    <td className="py-3 text-right font-mono tabular-nums text-ink-500 dark:text-night-400 whitespace-nowrap">
                      {res?.latencyMs ?? activeRun?.avgLatencyMs ?? 720} ms
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
