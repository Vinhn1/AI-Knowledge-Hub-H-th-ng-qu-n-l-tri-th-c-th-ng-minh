import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, LogIn, Search } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useWorkspaceScope } from '../../hooks/useWorkspaceScope';
import {
  ArchivalFolderCard,
  ArchivalHeroAskBox,
  StackedFilesStats,
} from '../ui/ArchivalPrimitives';
import { EmptyState } from '../ui/EmptyState';

const PUBLIC_SUGGESTIONS = [
  'Quy định về việc đánh giá kết quả học tập của sinh viên?',
  'Hãy tổng hợp các quy định về tuyển sinh đại học chính quy.',
  'Kế hoạch chuyển đổi số giai đoạn 2025–2030 gồm mục tiêu gì?',
];

export function GuestDashboard() {
  const navigate = useNavigate();
  const [question, setQuestion] = useState('');

  const { currentUser, guestQuota, logout, openDocumentPreview } = useAppStore();
  const { activeWorkspace, documents, wsPath } = useWorkspaceScope();

  const publicDocs = useMemo(
    () => documents.filter((d) => d.status === 'completed'),
    [documents]
  );

  const totalPublicPages = useMemo(
    () => publicDocs.reduce((sum, d) => sum + (d.pageCount || 0), 0),
    [publicDocs]
  );

  const isAnonymousGuest = currentUser.role === 'guest';
  const remaining = Math.max(0, guestQuota.limit - guestQuota.used);
  const exhausted = isAnonymousGuest && remaining === 0;

  const submitQuestion = (q: string) => {
    const trimmed = q.trim();
    if (!trimmed || exhausted) return;
    navigate(wsPath(`hoi-dap?q=${encodeURIComponent(trimmed)}`));
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-8 py-7 sm:py-10 space-y-8">
      <div className="px-4 py-3 rounded-md bg-paper-50 dark:bg-night-900 border border-dashed border-paper-400 dark:border-night-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
          <span className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-ink-700 dark:text-paper-200">
            KHÁCH · CHỈ XEM
          </span>
          {isAnonymousGuest && (
            <>
              <span className="text-ink-400">·</span>
              <span className="font-mono tabular-nums text-seal-700 dark:text-seal-300 font-semibold">
                Còn {remaining}/{guestQuota.limit} câu hỏi hôm nay
              </span>
            </>
          )}
          <span className="text-ink-400 hidden sm:inline">·</span>
          <span className="text-ink-500 dark:text-night-400">
            Bạn đang xem các văn bản công khai trong {activeWorkspace?.name ?? 'tổ chức'}.
          </span>
        </div>

        {isAnonymousGuest && (
          <button
            type="button"
            onClick={() => {
              logout({ showToast: false, broadcast: false, redirectToLanding: false });
              navigate('/dang-nhap', { replace: true });
            }}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-md bg-ink-900 hover:bg-ink-800 dark:bg-paper-100 dark:hover:bg-paper-200 text-paper-50 dark:text-night-950 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <LogIn className="w-3.5 h-3.5" />
            Đăng nhập đầy đủ
          </button>
        )}
      </div>

      <section className="max-w-3xl mx-auto space-y-5">
        <div className="text-center space-y-1">
          <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-ink-500 dark:text-night-400">
            Cổng công bố văn bản · {activeWorkspace?.name ?? ''}
          </p>
          <h2 className="font-display text-2xl sm:text-[34px] font-semibold tracking-tight text-ink-900 dark:text-paper-100 leading-tight">
            Tra cứu văn bản công khai
          </h2>
        </div>

        {exhausted ? (
          <div className="p-6 rounded-md bg-seal-50/70 dark:bg-seal-950/35 border border-seal-600/40 paper-sheet-shadow text-center space-y-3">
            <Lock className="w-5 h-5 mx-auto text-seal-600 dark:text-seal-400" />
            <p className="font-display text-base font-semibold text-ink-900 dark:text-paper-100">
              Bạn đã dùng hết {guestQuota.limit} câu hỏi hôm nay ở chế độ Khách
            </p>
            <button
              type="button"
              onClick={() => {
                logout({ showToast: false, broadcast: false, redirectToLanding: false });
                navigate('/dang-nhap', { replace: true });
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-seal-600 hover:bg-seal-700 text-paper-50 text-xs font-medium cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              Đăng nhập tài khoản tổ chức
            </button>
          </div>
        ) : (
          <ArchivalHeroAskBox
            value={question}
            onChange={setQuestion}
            onSubmit={submitQuestion}
            placeholder="Đặt câu hỏi trên các văn bản công khai..."
            buttonLabel="Hỏi ngay"
            ledgerCode={isAnonymousGuest ? `PHIẾU CÔNG KHAI · ${remaining}/${guestQuota.limit} LƯỢT` : 'PHIẾU KHÁCH · CHỈ XEM'}
            suggestions={PUBLIC_SUGGESTIONS}
            onSelectSuggestion={submitQuestion}
          />
        )}
      </section>

      <StackedFilesStats
        items={[
          {
            label: 'Văn bản công khai',
            value: publicDocs.length,
            hint: 'Được phép đọc & hỏi đáp',
            tone: 'slateink',
            onClick: () => navigate(wsPath('tim-kiem')),
          },
          {
            label: 'Trang công bố',
            value: totalPublicPages,
            hint: 'Đối chiếu từng điều khoản',
            tone: 'umber',
          },
          {
            label: isAnonymousGuest ? 'Lượt hỏi hôm nay' : 'Quyền hiện tại',
            value: isAnonymousGuest ? remaining : publicDocs.length,
            suffix: isAnonymousGuest ? `/${guestQuota.limit}` : ' tài liệu',
            hint: isAnonymousGuest ? 'Làm mới mỗi ngày' : 'Chỉ xem tài liệu công khai',
            tone: 'seal',
            onClick: () => navigate(wsPath('hoi-dap')),
          },
        ]}
      />

      <section className="space-y-3.5 pt-1">
        <div className="archival-double-rule flex items-end justify-between gap-2">
          <h3 className="font-display text-lg font-semibold text-ink-900 dark:text-paper-100">
            Tủ văn bản công khai
          </h3>
          <Link
            to={wsPath('tim-kiem')}
            className="inline-flex items-center gap-1 text-xs font-mono text-ink-600 dark:text-night-300 hover:text-seal-600 whitespace-nowrap"
          >
            <Search className="w-3.5 h-3.5" />
            Tìm kiếm nâng cao
          </Link>
        </div>

        {publicDocs.length === 0 ? (
          <EmptyState compact title="Chưa có văn bản công khai" description="Tổ chức chưa công bố tài liệu công khai nào." />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 pt-1">
            {publicDocs.slice(0, 6).map((doc) => (
              <ArchivalFolderCard
                key={doc.id}
                doc={doc}
                onClick={() => openDocumentPreview(doc.id, 1)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
