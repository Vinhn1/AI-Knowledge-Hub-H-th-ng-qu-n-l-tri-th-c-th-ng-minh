import { useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  Download,
  FileText,
  MoreHorizontal,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { notebookService, type NotebookArtifactResult } from '../services/notebookService';
import { filterAccessibleDocuments } from '../utils/knowledgeEngine';
import { EmptyState } from '../components/ui/EmptyState';
import type { NotebookArtifactType } from '../types/entities';

const ARTIFACT_OPTIONS: Array<{ id: NotebookArtifactType; label: string }> = [
  { id: 'summary', label: 'Tóm tắt' },
  { id: 'faq', label: 'FAQ' },
  { id: 'mindmap', label: 'Sơ đồ tư duy' },
  { id: 'comparison', label: 'Bảng so sánh' },
  { id: 'timeline', label: 'Dòng thời gian' },
];

const BOOK_SPINE_COLORS = [
  'bg-seal-600 dark:bg-seal-500',
  'bg-slateink-700 dark:bg-slateink-400',
  'bg-umber-600 dark:bg-umber-400',
];

interface GeneratedEntry {
  id: string;
  notebookId: string;
  artifact: NotebookArtifactResult;
}

export function NotebooksPage() {
  const notebooks = useAppStore((s) => s.notebooks);
  const documents = useAppStore((s) => s.documents);
  const repositories = useAppStore((s) => s.repositories);
  const currentUser = useAppStore((s) => s.currentUser);
  const permissions = useAppStore((s) => s.permissions);
  const documentContents = useAppStore((s) => s.documentContents);
  const createNotebook = useAppStore((s) => s.createNotebook);
  const deleteNotebook = useAppStore((s) => s.deleteNotebook);
  const toggleDocInNotebook = useAppStore((s) => s.toggleDocInNotebook);
  const addNoteToNotebook = useAppStore((s) => s.addNoteToNotebook);
  const removeNoteFromNotebook = useAppStore((s) => s.removeNoteFromNotebook);
  const openDocumentPreview = useAppStore((s) => s.openDocumentPreview);
  const pushToast = useAppStore((s) => s.pushToast);

  // Mặc định mở thẳng sổ tay đầu tiên hoặc về kệ sổ tay
  const [activeId, setActiveId] = useState<string | null>(notebooks[0]?.id ?? null);
  const [creatingNotebook, setCreatingNotebook] = useState(false);
  const [newTitle, setNewTitle] = useState('');

  // Inline states inside open notebook (1 trang cuộn duy nhất)
  const [synthMenuOpen, setSynthMenuOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [docPickerOpen, setDocPickerOpen] = useState(false);
  const [addingNote, setAddingNote] = useState(false);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [generating, setGenerating] = useState(false);
  const [entries, setEntries] = useState<GeneratedEntry[]>([]);

  const activeNotebook = useMemo(
    () => (activeId ? notebooks.find((n) => n.id === activeId) ?? null : null),
    [notebooks, activeId]
  );

  const accessibleDocs = useMemo(
    () => filterAccessibleDocuments(documents, repositories, currentUser, permissions),
    [documents, repositories, currentUser, permissions]
  );

  const attachedDocs = useMemo(
    () =>
      activeNotebook
        ? accessibleDocs.filter((d) => activeNotebook.documentIds.includes(d.id))
        : [],
    [accessibleDocs, activeNotebook]
  );

  const activeEntries = useMemo(
    () => (activeNotebook ? entries.filter((e) => e.notebookId === activeNotebook.id) : []),
    [entries, activeNotebook]
  );

  const handleCreateNotebook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const id = createNotebook(
      newTitle.trim(),
      '',
      accessibleDocs.slice(0, 3).map((d) => d.id)
    );
    setActiveId(id);
    setNewTitle('');
    setCreatingNotebook(false);
    pushToast({ variant: 'success', title: 'Đã tạo sổ tay' });
  };

  const handleGenerate = async (type: NotebookArtifactType) => {
    if (!activeNotebook || generating) return;
    setSynthMenuOpen(false);
    setGenerating(true);
    try {
      const result = await notebookService.generateArtifact(activeNotebook, attachedDocs, type);
      setEntries((prev) => [
        { id: `art-${Date.now()}`, notebookId: activeNotebook.id, artifact: result },
        ...prev,
      ]);
      pushToast({ variant: 'success', title: `Đã tổng hợp ${ARTIFACT_OPTIONS.find((o) => o.id === type)?.label}` });
    } finally {
      setGenerating(false);
    }
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeNotebook || !noteContent.trim()) return;
    addNoteToNotebook(activeNotebook.id, {
      title: noteTitle.trim() || 'Ghi chú',
      content: noteContent.trim(),
      pinnedFromChat: false,
    });
    setNoteTitle('');
    setNoteContent('');
    setAddingNote(false);
    pushToast({ variant: 'success', title: 'Đã thêm ghi chú' });
  };

  const handleExport = (format: 'word' | 'pdf') => {
    if (!activeNotebook) return;
    setMoreMenuOpen(false);
    const body = [
      `<h1>${activeNotebook.title}</h1>`,
      `<h2>Nguồn (${attachedDocs.length})</h2><ul>${attachedDocs
        .map((d) => `<li>${d.metadata.documentNumber ?? ''} ${d.title}</li>`)
        .join('')}</ul>`,
      ...activeEntries.map((e) => `<h2>${e.artifact.title}</h2><pre>${e.artifact.markdown}</pre>`),
      `<h2>Ghi chú</h2>${activeNotebook.notes
        .map((n) => `<h3>${n.title}</h3><p>${n.content}</p>`)
        .join('')}`,
    ].join('');

    const html = `<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>${activeNotebook.title}</title></head><body>${body}</body></html>`;
    const blob = new Blob([html], {
      type: format === 'word' ? 'application/msword;charset=utf-8' : 'text/html;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeNotebook.id}.${format === 'word' ? 'doc' : 'html'}`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast({ variant: 'success', title: format === 'word' ? 'Đã xuất Word' : 'Đã xuất báo cáo' });
  };

  /* ==================== VIEW 1: KỆ SỔ TAY (DẠNG GÁY SÁCH) ==================== */
  if (!activeNotebook) {
    return (
      <div className="max-w-4xl mx-auto px-5 sm:px-8 py-8 space-y-6">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-2xl font-semibold text-ink-900 dark:text-paper-100">
            Sổ tay
          </h2>
          <button
            type="button"
            onClick={() => setCreatingNotebook((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-medium bg-seal-600 hover:bg-seal-700 dark:bg-seal-500 text-paper-50 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Tạo mới
          </button>
        </div>

        {creatingNotebook && (
          <form
            onSubmit={handleCreateNotebook}
            className="p-4 rounded-md bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-800 flex items-center gap-2.5"
          >
            <input
              type="text"
              autoFocus
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Tên sổ tay mới..."
              className="flex-1 px-3 py-2 text-sm rounded bg-paper-100 dark:bg-night-950 border border-paper-300 dark:border-night-700"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded bg-seal-600 text-paper-50 text-xs font-medium cursor-pointer"
            >
              Tạo
            </button>
            <button
              type="button"
              onClick={() => setCreatingNotebook(false)}
              className="px-2.5 py-2 text-xs text-ink-500 cursor-pointer"
            >
              Hủy
            </button>
          </form>
        )}

        {notebooks.length === 0 ? (
          <EmptyState
            title="Chưa có sổ tay nào"
            action={
              <button
                type="button"
                onClick={() => setCreatingNotebook(true)}
                className="px-4 py-2 rounded-md bg-seal-600 text-paper-50 text-xs font-medium cursor-pointer"
              >
                Tạo sổ tay
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {notebooks.map((nb, idx) => (
              <button
                key={nb.id}
                type="button"
                onClick={() => setActiveId(nb.id)}
                className="group flex text-left rounded-md overflow-hidden bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-800 hover:border-ink-600 dark:hover:border-night-500 transition-colors cursor-pointer min-h-[140px]"
              >
                {/* Gáy sổ tay khâu chỉ */}
                <div
                  className={`w-3.5 shrink-0 ${BOOK_SPINE_COLORS[idx % BOOK_SPINE_COLORS.length]} relative`}
                  aria-hidden="true"
                >
                  <span className="absolute inset-y-3 right-0.5 w-px border-r border-dashed border-paper-50/40" />
                </div>
                <div className="flex-1 p-5 flex flex-col justify-between min-w-0">
                  <h3 className="font-display text-base font-semibold text-ink-900 dark:text-paper-100 group-hover:text-seal-600 dark:group-hover:text-seal-400 transition-colors line-clamp-2">
                    {nb.title}
                  </h3>
                  <p className="text-xs font-mono tabular-nums text-ink-500 dark:text-night-400 mt-4">
                    {nb.documentIds.length} tài liệu · {nb.notes.length} ghi chú
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  /* ==================== VIEW 2: MỘT TRANG CUỘN DUY NHẤT ==================== */
  return (
    <div className="max-w-3xl mx-auto px-5 sm:px-8 py-7 space-y-6">
      {/* Top Bar: Back + Notebook Switcher + 1 Primary (Tổng hợp) + 1 Secondary (+ Ghi chú) + "..." */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-paper-300 dark:border-night-800">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => setActiveId(null)}
            className="inline-flex items-center gap-1 text-xs font-medium text-ink-500 dark:text-night-400 hover:text-ink-900 dark:hover:text-paper-100 cursor-pointer shrink-0"
          >
            <ChevronLeft className="w-4 h-4" />
            Sổ tay
          </button>
          <span className="text-paper-300 dark:text-night-700">/</span>
          <select
            aria-label="Chọn sổ tay"
            value={activeNotebook.id}
            onChange={(e) => setActiveId(e.target.value)}
            className="font-display text-base font-semibold bg-transparent text-ink-900 dark:text-paper-100 focus:outline-none truncate max-w-[240px] sm:max-w-xs cursor-pointer"
          >
            {notebooks.map((nb) => (
              <option key={nb.id} value={nb.id} className="bg-paper-50 dark:bg-night-900 font-sans text-sm">
                {nb.title}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2 shrink-0 relative">
          <button
            type="button"
            onClick={() => {
              setAddingNote((v) => !v);
              setSynthMenuOpen(false);
              setMoreMenuOpen(false);
            }}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-medium border border-paper-300 dark:border-night-700 text-ink-700 dark:text-paper-200 hover:border-ink-600 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Ghi chú
          </button>

          {/* 1 hành động chính: Tổng hợp (mở menu 5 định dạng) */}
          <div className="relative">
            <button
              type="button"
              disabled={generating || attachedDocs.length === 0}
              onClick={() => {
                setSynthMenuOpen((v) => !v);
                setMoreMenuOpen(false);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-medium bg-seal-600 hover:bg-seal-700 dark:bg-seal-500 text-paper-50 disabled:opacity-45 cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {generating ? 'Đang tạo...' : 'Tổng hợp'}
              <ChevronDown className="w-3.5 h-3.5" />
            </button>

            {synthMenuOpen && (
              <div className="absolute right-0 mt-1.5 w-44 rounded-md bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-700 shadow-xl py-1 z-30 text-xs">
                {ARTIFACT_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => void handleGenerate(opt.id)}
                    className="w-full text-left px-3 py-2 text-ink-800 dark:text-paper-200 hover:bg-paper-200/60 dark:hover:bg-night-850 cursor-pointer"
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setMoreMenuOpen((v) => !v);
              setSynthMenuOpen(false);
            }}
            aria-label="Thao tác khác"
            className="p-1.5 rounded-md border border-paper-300 dark:border-night-700 text-ink-600 dark:text-night-400 hover:text-ink-900 dark:hover:text-paper-100 cursor-pointer"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>

          {moreMenuOpen && (
            <div className="absolute right-0 top-full mt-1.5 w-40 rounded-md bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-700 shadow-xl py-1 z-30 text-xs">
              <button
                type="button"
                onClick={() => handleExport('word')}
                className="w-full flex items-center gap-2 px-3 py-2 text-left text-ink-800 dark:text-paper-200 hover:bg-paper-200/60 dark:hover:bg-night-850 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Xuất Word
              </button>
              <button
                type="button"
                onClick={() => handleExport('pdf')}
                className="w-full flex items-center gap-2 px-3 py-2 text-left text-ink-800 dark:text-paper-200 hover:bg-paper-200/60 dark:hover:bg-night-850 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                Xuất báo cáo
              </button>
              {notebooks.length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    const id = activeNotebook.id;
                    deleteNotebook(id);
                    setActiveId(null);
                    setMoreMenuOpen(false);
                    pushToast({ variant: 'success', title: 'Đã xóa sổ tay' });
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-left text-seal-600 dark:text-seal-400 hover:bg-seal-50 dark:hover:bg-seal-950/40 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Xóa sổ
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Hàng nguồn tài liệu thu gọn thành chip phía trên trang */}
      <section className="space-y-2 relative">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-ink-500 dark:text-night-400">
            Nguồn ({attachedDocs.length}):
          </span>
          {attachedDocs.map((doc) => (
            <span
              key={doc.id}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-paper-200/75 dark:bg-night-900 border border-paper-300/80 dark:border-night-800 text-xs text-ink-800 dark:text-paper-200"
            >
              <button
                type="button"
                onClick={() => openDocumentPreview(doc.id, 1)}
                className="hover:text-seal-600 dark:hover:text-seal-400 cursor-pointer max-w-[200px] truncate"
              >
                <span className="font-mono text-[11px] mr-1">
                  {doc.metadata.documentNumber ?? ''}
                </span>
                {doc.title}
              </button>
              <button
                type="button"
                onClick={() => toggleDocInNotebook(activeNotebook.id, doc.id)}
                aria-label={`Gỡ ${doc.title}`}
                className="text-ink-400 hover:text-seal-600 cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
          <button
            type="button"
            onClick={() => setDocPickerOpen((v) => !v)}
            className="text-xs font-medium text-seal-600 dark:text-seal-400 hover:underline cursor-pointer"
          >
            + Chọn nguồn
          </button>
        </div>

        {docPickerOpen && (
          <div className="p-3 rounded-md bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-700 shadow-lg max-h-52 overflow-y-auto space-y-1">
            {accessibleDocs.slice(0, 16).map((doc) => {
              const checked = activeNotebook.documentIds.includes(doc.id);
              return (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => toggleDocInNotebook(activeNotebook.id, doc.id)}
                  className="w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded text-left text-xs hover:bg-paper-200/60 dark:hover:bg-night-850 cursor-pointer"
                >
                  <span className="truncate text-ink-800 dark:text-paper-200">
                    <span className="font-mono text-[11px] text-ink-500 mr-1.5">
                      {doc.metadata.documentNumber ?? '---'}
                    </span>
                    {doc.title}
                  </span>
                  {checked && <Check className="w-3.5 h-3.5 text-seal-600 dark:text-seal-400 shrink-0" />}
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Ô nhập "+ Ghi chú" tại chỗ (chỉ hiện khi bấm nút) */}
      {addingNote && (
        <form
          onSubmit={handleAddNote}
          className="p-4 rounded-md bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-700 space-y-2.5"
        >
          <input
            type="text"
            autoFocus
            value={noteTitle}
            onChange={(e) => setNoteTitle(e.target.value)}
            placeholder="Tiêu đề ghi chú..."
            className="w-full bg-transparent text-sm font-semibold text-ink-900 dark:text-paper-100 placeholder:text-ink-400 focus:outline-none"
          />
          <textarea
            rows={3}
            required
            value={noteContent}
            onChange={(e) => setNoteContent(e.target.value)}
            placeholder="Viết nhận xét hoặc điều khoản cần lưu ý..."
            className="w-full bg-transparent text-sm text-ink-800 dark:text-paper-200 placeholder:text-ink-400 focus:outline-none resize-none"
          />
          <div className="flex justify-end gap-2 pt-2 border-t border-paper-200 dark:border-night-800">
            <button
              type="button"
              onClick={() => setAddingNote(false)}
              className="px-3 py-1.5 text-xs text-ink-500 cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-3.5 py-1.5 rounded bg-seal-600 text-paper-50 text-xs font-medium cursor-pointer"
            >
              Lưu
            </button>
          </div>
        </form>
      )}

      {/* Kết quả Tổng hợp hiện ngay trong trang như một mục mới */}
      {activeEntries.map((entry) => (
        <article
          key={entry.id}
          className="p-6 rounded-md bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-800 space-y-4"
        >
          <div className="flex items-start justify-between gap-3 pb-3 border-b border-paper-200 dark:border-night-800">
            <h3 className="font-display text-lg font-semibold text-ink-900 dark:text-paper-100">
              {entry.artifact.title}
            </h3>
            <button
              type="button"
              onClick={() => setEntries((prev) => prev.filter((e) => e.id !== entry.id))}
              aria-label="Xóa mục tổng hợp"
              className="p-1 text-ink-400 hover:text-seal-600 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {entry.artifact.type === 'summary' && entry.artifact.summaryText && (
            <div className="text-sm text-ink-800 dark:text-paper-200 leading-relaxed whitespace-pre-line">
              {entry.artifact.summaryText.replace(/\*\*/g, '')}
            </div>
          )}

          {entry.artifact.type === 'faq' && entry.artifact.faqItems && (
            <div className="divide-y divide-paper-200 dark:divide-night-800">
              {entry.artifact.faqItems.map((item, i) => (
                <div key={i} className="py-3 first:pt-0 last:pb-0 space-y-1">
                  <p className="text-sm font-semibold text-ink-900 dark:text-paper-100">{item.q}</p>
                  <p className="text-sm text-ink-700 dark:text-paper-200 leading-relaxed">{item.a}</p>
                  <p className="font-mono text-[11px] text-seal-600 dark:text-seal-400">{item.source}</p>
                </div>
              ))}
            </div>
          )}

          {entry.artifact.type === 'mindmap' && entry.artifact.mindmapBranches && (
            <div className="space-y-3">
              {entry.artifact.mindmapBranches.map((br, i) => (
                <div key={i} className="space-y-1">
                  <p className="text-sm font-semibold text-ink-900 dark:text-paper-100">{br.branch}</p>
                  <p className="text-sm text-ink-600 dark:text-night-400 leading-relaxed">
                    {br.items.join(' · ')}
                  </p>
                </div>
              ))}
            </div>
          )}

          {entry.artifact.type === 'comparison' && entry.artifact.comparisonRows && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="border-b border-paper-300 dark:border-night-700 text-ink-500 dark:text-night-400">
                    {(entry.artifact.comparisonHeaders ?? ['Tiêu chí', 'Văn bản 1', 'Văn bản 2']).map((h, i) => (
                      <th key={i} className="py-2 pr-3 font-medium">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-paper-200 dark:divide-night-800">
                  {entry.artifact.comparisonRows.map((row, i) => (
                    <tr key={i}>
                      <td className="py-2.5 pr-3 font-medium text-ink-900 dark:text-paper-100">{row.criterion}</td>
                      {row.values.map((val, vi) => (
                        <td key={vi} className="py-2.5 pr-3 text-ink-700 dark:text-paper-200">
                          {val}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {entry.artifact.type === 'timeline' && entry.artifact.timelineEvents && (
            <div className="divide-y divide-paper-200 dark:divide-night-800">
              {entry.artifact.timelineEvents.map((ev, i) => (
                <div key={i} className="py-2.5 flex items-baseline gap-4 text-sm">
                  <span className="font-mono text-xs text-ink-500 dark:text-night-400 w-24 shrink-0">
                    {ev.date}
                  </span>
                  <div className="min-w-0">
                    <p className="font-medium text-ink-900 dark:text-paper-100">
                      <span className="font-mono text-xs text-seal-600 dark:text-seal-400 mr-1.5">
                        {ev.docNumber}
                      </span>
                      {ev.title}
                    </p>
                    <p className="text-xs text-ink-500 dark:text-night-400 mt-0.5">{ev.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </article>
      ))}

      {/* Ghi chú & Câu trả lời đã ghim trên cùng trang cuộn */}
      <section className="divide-y divide-paper-300/80 dark:divide-night-800 border-t border-paper-300/80 dark:border-night-800">
        {activeNotebook.notes.length === 0 && activeEntries.length === 0 ? (
          <div className="pt-6">
            <EmptyState
              compact
              title="Trang sổ đang trống"
              action={
                <button
                  type="button"
                  onClick={() => void handleGenerate('summary')}
                  className="px-4 py-2 rounded-md bg-seal-600 text-paper-50 text-xs font-medium cursor-pointer"
                >
                  Tổng hợp tóm tắt
                </button>
              }
            />
          </div>
        ) : (
          activeNotebook.notes.map((note) => (
            <article key={note.id} className="group py-5 space-y-1.5">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-display text-base font-semibold text-ink-900 dark:text-paper-100">
                  {note.title}
                </h3>
                <button
                  type="button"
                  onClick={() => removeNoteFromNotebook(activeNotebook.id, note.id)}
                  aria-label={`Xóa ${note.title}`}
                  className="opacity-0 group-hover:opacity-100 p-1 text-ink-400 hover:text-seal-600 cursor-pointer transition-opacity"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-sm text-ink-700 dark:text-paper-200 leading-relaxed whitespace-pre-line">
                {note.content}
              </p>
              {note.sourceCitations && note.sourceCitations.length > 0 && (
                <p className="text-xs font-mono text-seal-600 dark:text-seal-400 pt-1">
                  {note.sourceCitations.join(' · ')}
                </p>
              )}
            </article>
          ))
        )}
      </section>
    </div>
  );
}
