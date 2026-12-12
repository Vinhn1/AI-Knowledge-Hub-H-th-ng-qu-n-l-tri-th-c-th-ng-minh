import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookMarked, Pin } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useWorkspaceScope } from '../../hooks/useWorkspaceScope';
import {
  ArchivalFolderCard,
  ArchivalHeroAskBox,
  StackedFilesStats,
} from '../ui/ArchivalPrimitives';
import { EmptyState } from '../ui/EmptyState';

const MEMBER_SUGGESTIONS = [
  'Quy định về việc đánh giá kết quả học tập của sinh viên?',
  'Điều kiện xét tốt nghiệp đại học gồm những tiêu chuẩn nào?',
  'Mức thưởng bài báo quốc tế Q1 và Q2 hiện hành?',
];

export function MemberDashboard() {
  const navigate = useNavigate();
  const [question, setQuestion] = useState('');

  const openDocumentPreview = useAppStore((s) => s.openDocumentPreview);
  const {
    activeWorkspace,
    documents: accessibleDocs,
    notebooks,
    wsPath,
  } = useWorkspaceScope();

  const totalPages = useMemo(
    () => accessibleDocs.reduce((sum, d) => sum + (d.pageCount || 0), 0),
    [accessibleDocs]
  );

  const recentDocs = useMemo(
    () =>
      [...accessibleDocs]
        .sort((a, b) => (b.lastViewedAt ?? b.uploadedAt).localeCompare(a.lastViewedAt ?? a.uploadedAt))
        .slice(0, 6),
    [accessibleDocs]
  );

  const pinnedItems = useMemo(
    () =>
      notebooks
        .flatMap((nb) =>
          nb.notes.map((note) => ({
            ...note,
            notebookId: nb.id,
            notebookTitle: nb.title,
          }))
        )
        .filter((n) => n.pinnedFromChat || (n.sourceCitations && n.sourceCitations.length > 0))
        .slice(0, 4),
    [notebooks]
  );

  const submitQuestion = (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return;
    navigate(wsPath(`hoi-dap?q=${encodeURIComponent(trimmed)}`));
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-8 py-7 sm:py-10 space-y-9">
      <section className="max-w-3xl mx-auto space-y-5">
        <div className="text-center space-y-1.5">
          <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-ink-500 dark:text-night-400">
            Thành viên tổ chức · {activeWorkspace?.name ?? ''}
          </p>
          <h2 className="font-display text-2xl sm:text-[34px] font-semibold tracking-tight text-ink-900 dark:text-paper-100 leading-tight">
            Hỏi đáp có dấu mộc từ hồ sơ tổ chức
          </h2>
        </div>

        <ArchivalHeroAskBox
          value={question}
          onChange={setQuestion}
          onSubmit={submitQuestion}
          placeholder="Nhập câu hỏi tra cứu quy chế, biểu mẫu trong tổ chức..."
          buttonLabel="Hỏi AI"
          ledgerCode="PHIẾU THÀNH VIÊN · CHỈ ĐỌC"
          suggestions={MEMBER_SUGGESTIONS}
          onSelectSuggestion={submitQuestion}
        />
      </section>

      <StackedFilesStats
        items={[
          {
            label: 'Hồ sơ được cấp đọc',
            value: accessibleDocs.length,
            hint: `Trong ${activeWorkspace?.name ?? 'tổ chức'}`,
            tone: 'slateink',
            onClick: () => navigate(wsPath('kho')),
          },
          {
            label: 'Trang đã lập chỉ mục',
            value: totalPages,
            hint: 'Dẫn nguồn tới đúng số trang',
            tone: 'seal',
            onClick: () => navigate(wsPath('tim-kiem')),
          },
          {
            label: 'Ghi chú đã ghim',
            value: pinnedItems.length,
            hint: `Trong ${notebooks.length} sổ tay`,
            tone: 'umber',
            onClick: () => navigate(wsPath('so-tay')),
          },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 pt-1">
        <section className="lg:col-span-8 space-y-3.5">
          <div className="archival-double-rule flex items-end justify-between gap-2">
            <h3 className="font-display text-lg font-semibold text-ink-900 dark:text-paper-100">
              Tủ hồ sơ xem gần đây
            </h3>
            <Link
              to={wsPath('kho')}
              className="text-xs font-mono text-ink-500 dark:text-night-400 hover:text-seal-600 dark:hover:text-seal-400 whitespace-nowrap"
            >
              Mở kệ hồ sơ ({accessibleDocs.length}) →
            </Link>
          </div>

          {recentDocs.length === 0 ? (
            <EmptyState
              compact
              title="Chưa có tài liệu trong tổ chức"
              description="Quản trị hoặc biên tập viên sẽ tải tài liệu lên kho tổ chức."
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
              {recentDocs.map((doc) => (
                <ArchivalFolderCard
                  key={doc.id}
                  doc={doc}
                  onClick={() => openDocumentPreview(doc.id, 1)}
                />
              ))}
            </div>
          )}
        </section>

        <section className="lg:col-span-4 space-y-3.5">
          <div className="archival-double-rule flex items-end justify-between gap-2">
            <h3 className="font-display text-lg font-semibold text-ink-900 dark:text-paper-100 flex items-center gap-1.5">
              <Pin className="w-4 h-4 text-seal-600 dark:text-seal-400" />
              Đã ghim
            </h3>
            <Link
              to={wsPath('so-tay')}
              className="text-xs font-mono text-ink-500 dark:text-night-400 hover:text-seal-600 dark:hover:text-seal-400 whitespace-nowrap"
            >
              Sổ tay ({notebooks.length}) →
            </Link>
          </div>

          <div className="bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-800 rounded-md divide-y divide-paper-200 dark:divide-night-800">
            {pinnedItems.length === 0 ? (
              <EmptyState
                compact
                title="Chưa có ghi chú ghim"
                description="Bấm Ghim vào sổ tay sau mỗi câu trả lời AI."
              />
            ) : (
              pinnedItems.map((item) => (
                <Link
                  key={item.id}
                  to={wsPath('so-tay')}
                  className="block px-4 py-3 hover:bg-paper-100/70 dark:hover:bg-night-850/50 transition-colors"
                >
                  <p className="text-xs font-semibold text-ink-900 dark:text-paper-100 line-clamp-2">
                    {item.title}
                  </p>
                  <p className="text-[11px] text-ink-500 dark:text-night-400 line-clamp-2 mt-1">
                    {item.content}
                  </p>
                  <div className="mt-1.5 flex items-center gap-1.5 text-[10.5px] font-mono text-slateink-700 dark:text-slateink-300">
                    <BookMarked className="w-3 h-3 shrink-0" />
                    <span className="truncate">{item.notebookTitle}</span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
