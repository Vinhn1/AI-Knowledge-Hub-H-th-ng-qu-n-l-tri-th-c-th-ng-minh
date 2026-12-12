import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  FileText,
  FolderArchive,
  HardDrive,
  KeyRound,
  Lock,
  MessageSquareText,
  Send,
  Sparkles,
  Upload,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useWorkspaceScope } from '../../hooks/useWorkspaceScope';
import { WorkspaceHeader } from '../ui/ArchivalPrimitives';

export function PersonalDashboard() {
  const navigate = useNavigate();
  const currentUser = useAppStore((s) => s.currentUser);
  const openDocumentPreview = useAppStore((s) => s.openDocumentPreview);
  const setCreateOrgModalOpen = useAppStore((s) => s.setCreateOrgModalOpen);
  const setJoinWorkspaceModalOpen = useAppStore((s) => s.setJoinWorkspaceModalOpen);

  const {
    activeWorkspace,
    repositories,
    documents,
    sharedWithMeRepositories,
    storageUsage,
    wsPath,
  } = useWorkspaceScope();

  const [question, setQuestion] = useState('');

  const handleAsk = (e: React.FormEvent) => {
    e.preventDefault();
    const q = question.trim();
    if (!q) {
      navigate(wsPath('hoi-dap'));
      return;
    }
    navigate(`${wsPath('hoi-dap')}?q=${encodeURIComponent(q)}`);
  };

  const recentDocs = [...documents]
    .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''))
    .slice(0, 6);

  const isEmpty = documents.length === 0;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      <WorkspaceHeader
        eyebrow="Không gian cá nhân · Riêng tư"
        title={`Xin chào, ${currentUser.fullName}`}
        description={
          activeWorkspace?.description ??
          'Toàn bộ kho tài liệu, lịch sử hỏi đáp AI và sổ tay trong không gian này thuộc quyền sở hữu duy nhất của bạn.'
        }
        actions={
          <button
            type="button"
            onClick={() => navigate(`${wsPath('kho')}?upload=1`)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-seal-600 hover:bg-seal-700 text-paper-50 text-xs font-medium transition-colors cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Tải tài liệu lên</span>
          </button>
        }
      />

      {/* Ô đặt câu hỏi AI cỡ lớn */}
      <section className="rounded-lg bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-800 p-5 sm:p-6 shadow-xs space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-seal-600 dark:text-seal-400" />
            <h2 className="font-display text-lg font-semibold text-ink-900 dark:text-paper-100">
              Hỏi tài liệu cá nhân của bạn
            </h2>
          </div>
          <span className="font-mono text-[11px] text-ink-500 dark:text-night-400">
            Phạm vi: {documents.length} tài liệu riêng
          </span>
        </div>

        <form onSubmit={handleAsk} className="flex flex-col sm:flex-row gap-2.5">
          <label htmlFor="personal-ai-ask" className="sr-only">
            Nhập câu hỏi cho trợ lý AI
          </label>
          <input
            id="personal-ai-ask"
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ví dụ: Tóm tắt nội dung chính trong tài liệu tôi vừa tải lên..."
            className="flex-1 px-4 py-3 text-sm rounded-md border border-paper-300 dark:border-night-700 bg-paper-100/70 dark:bg-night-950 focus:outline-none focus:border-seal-600 dark:focus:border-seal-400"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-seal-600 hover:bg-seal-700 text-paper-50 text-sm font-medium transition-colors cursor-pointer shrink-0"
          >
            <Send className="w-4 h-4" />
            <span>Hỏi AI</span>
          </button>
        </form>
      </section>

      {/* Trạng thái rỗng rõ ràng khi mới đăng ký chưa có tài liệu */}
      {isEmpty ? (
        <section className="rounded-lg border border-dashed border-paper-400 dark:border-night-700 bg-paper-50/70 dark:bg-night-900/50 p-7 sm:p-9 text-center space-y-4">
          <div className="w-12 h-12 mx-auto rounded-full bg-umber-100 dark:bg-umber-900/40 text-umber-800 dark:text-umber-200 flex items-center justify-center">
            <FolderArchive className="w-5 h-5" />
          </div>
          <div className="max-w-md mx-auto space-y-1.5">
            <h3 className="font-display text-xl font-semibold text-ink-900 dark:text-paper-100">
              Kho "Tài liệu của tôi" chưa có tệp nào
            </h3>
            <p className="text-sm text-ink-600 dark:text-night-300 leading-relaxed">
              Tải lên văn bản PDF, Word, Excel hoặc tệp văn bản (.txt) để AI tự động trích xuất nội dung và trả lời câu hỏi có dẫn chứng số trang.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => navigate(`${wsPath('kho')}?upload=1`)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-seal-600 hover:bg-seal-700 text-paper-50 text-sm font-medium cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>Tải tài liệu đầu tiên lên</span>
            </button>
            <button
              type="button"
              onClick={() => navigate(wsPath('hoi-dap'))}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-900 text-sm font-medium text-ink-800 dark:text-paper-100 hover:border-ink-900 dark:hover:border-paper-200 cursor-pointer"
            >
              <MessageSquareText className="w-4 h-4" />
              <span>Hỏi thử một câu</span>
            </button>
          </div>
        </section>
      ) : (
        /* Tài liệu gần đây */
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-ink-900 dark:text-paper-100">
              Tài liệu gần đây của tôi
            </h2>
            <button
              type="button"
              onClick={() => navigate(wsPath('kho'))}
              className="inline-flex items-center gap-1 text-xs font-medium text-seal-600 dark:text-seal-400 hover:underline cursor-pointer"
            >
              <span>Xem toàn bộ kho</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {recentDocs.map((doc) => (
              <button
                key={doc.id}
                type="button"
                onClick={() => openDocumentPreview(doc.id, 1)}
                className="p-4 rounded-lg bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-800 hover:border-ink-700 dark:hover:border-paper-300 text-left transition-colors flex items-start gap-3 cursor-pointer"
              >
                <span className="w-9 h-9 rounded-md bg-umber-100/80 dark:bg-umber-900/40 text-umber-800 dark:text-umber-200 flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4" />
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-ink-900 dark:text-paper-100 line-clamp-1">
                    {doc.title}
                  </p>
                  <p className="text-xs text-ink-500 dark:text-night-400 mt-0.5 truncate">
                    {doc.fileName} · {doc.pageCount} trang · Cập nhật {doc.updatedAt}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Hàng dưới: Kho của tôi + Dung lượng + Mời cộng sự / Tạo tổ chức */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Kho của tôi */}
        <section className="lg:col-span-7 rounded-lg bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-800 p-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-ink-900 dark:text-paper-100">
              Kho của tôi ({repositories.length})
            </h2>
            <button
              type="button"
              onClick={() => navigate(wsPath('kho'))}
              className="text-xs font-medium text-seal-600 dark:text-seal-400 hover:underline cursor-pointer"
            >
              Quản lý kho
            </button>
          </div>

          <div className="space-y-2">
            {repositories.map((repo) => {
              const count = documents.filter((d) => d.repositoryId === repo.id).length;
              return (
                <button
                  key={repo.id}
                  type="button"
                  onClick={() => navigate(wsPath(`kho/${repo.id}`))}
                  className="w-full p-3.5 rounded-md bg-paper-100/80 dark:bg-night-950/60 border border-paper-200 dark:border-night-800 hover:border-ink-700 dark:hover:border-paper-300 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <FolderArchive className="w-4 h-4 text-umber-700 dark:text-umber-300 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink-900 dark:text-paper-100 truncate">
                        {repo.name}
                      </p>
                      <p className="text-xs text-ink-500 dark:text-night-400 truncate">
                        {repo.description}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono bg-paper-200 dark:bg-night-850 text-ink-600 dark:text-night-300">
                      <Lock className="w-2.5 h-2.5" />
                      {count} tệp
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-ink-400" />
                  </div>
                </button>
              );
            })}

            {sharedWithMeRepositories.length > 0 && (
              <button
                type="button"
                onClick={() => navigate(wsPath('kho'))}
                className="w-full p-3 rounded-md border border-dashed border-seal-400/60 bg-seal-50/40 dark:bg-seal-950/20 flex items-center justify-between text-xs text-seal-700 dark:text-seal-300 cursor-pointer"
              >
                <span>
                  Có <strong>{sharedWithMeRepositories.length} kho</strong> được người khác chia sẻ với bạn
                </span>
                <span className="font-medium underline">Xem ngay</span>
              </button>
            )}
          </div>
        </section>

        {/* Dung lượng thực tế & Thẻ gợi ý tạo tổ chức */}
        <div className="lg:col-span-5 space-y-4">
          <section className="rounded-lg bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-800 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <HardDrive className="w-4 h-4 text-ink-600 dark:text-night-300" />
                <h2 className="font-display text-base font-semibold text-ink-900 dark:text-paper-100">
                  Dung lượng cá nhân
                </h2>
              </div>
              <span className="font-mono text-xs text-ink-600 dark:text-night-300">
                {storageUsage.pct}%
              </span>
            </div>

            <div className="w-full h-2 rounded-full bg-paper-200 dark:bg-night-800 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  storageUsage.isAtLimit
                    ? 'bg-seal-600'
                    : storageUsage.isNearLimit
                      ? 'bg-umber-600'
                      : 'bg-ink-800 dark:bg-paper-200'
                }`}
                style={{ width: `${Math.max(storageUsage.pct, storageUsage.docCount > 0 ? 4 : 0)}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-xs text-ink-600 dark:text-night-300 font-mono">
              <span>
                {storageUsage.formattedUsed} / {storageUsage.formattedQuota}
              </span>
              <span>
                {storageUsage.docCount} / {storageUsage.maxDocuments} tài liệu
              </span>
            </div>

            {(storageUsage.isNearLimit || storageUsage.isAtLimit) && (
              <div className="p-2.5 rounded-md bg-seal-50 dark:bg-seal-950/40 border border-seal-300/70 text-xs text-seal-700 dark:text-seal-300 flex items-start gap-2">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>
                  {storageUsage.isAtLimit
                    ? 'Đã chạm hạn mức không gian cá nhân. Hãy xóa tài liệu không cần thiết hoặc chuyển kho sang Tổ chức.'
                    : 'Dung lượng hoặc số lượng tài liệu sắp đạt 80% hạn mức.'}
                </span>
              </div>
            )}
          </section>

          <section className="rounded-lg bg-umber-100/55 dark:bg-night-900 border border-umber-400/45 dark:border-night-700 p-5 space-y-3">
            <div className="flex items-start gap-3">
              <span className="w-9 h-9 rounded-md bg-paper-50 dark:bg-night-850 border border-umber-400/50 text-umber-800 dark:text-umber-200 flex items-center justify-center shrink-0">
                <Building2 className="w-4 h-4" />
              </span>
              <div>
                <h2 className="font-display text-base font-semibold text-ink-900 dark:text-paper-100">
                  Mời cộng sự hoặc tạo tổ chức để làm việc nhóm
                </h2>
                <p className="text-xs text-ink-600 dark:text-night-300 mt-1 leading-relaxed">
                  Tạo Không gian Tổ chức với hạn mức 20 GB để phân vai trò Quản trị, Biên tập viên, Thành viên và dùng chung kho văn bản.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setCreateOrgModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-ink-900 dark:bg-paper-100 text-paper-50 dark:text-ink-900 text-xs font-medium cursor-pointer"
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>Tạo tổ chức</span>
              </button>
              <button
                type="button"
                onClick={() => setJoinWorkspaceModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-paper-400 dark:border-night-700 bg-paper-50 dark:bg-night-950 text-xs font-medium text-ink-800 dark:text-paper-100 cursor-pointer"
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>Tham gia bằng mã mời</span>
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
