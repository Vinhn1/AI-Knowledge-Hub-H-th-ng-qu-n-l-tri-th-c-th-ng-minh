import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Clock,
  FolderArchive,
  FolderPlus,
  History,
  Tag,
  Upload,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useWorkspaceScope } from '../../hooks/useWorkspaceScope';
import { UploadDocumentModal } from '../modals/UploadDocumentModal';
import { ArchivalHeading, StackedFilesStats } from '../ui/ArchivalPrimitives';
import { EmptyState } from '../ui/EmptyState';

export function ManagerDashboard() {
  const navigate = useNavigate();
  const {
    currentUser,
    users,
    addFolder,
    openDocumentPreview,
    pushToast,
  } = useAppStore();

  const {
    activeWorkspace,
    repositories,
    folders,
    documents: accessibleDocs,
    roleMeta,
    wsPath,
  } = useWorkspaceScope();

  const [uploadOpen, setUploadOpen] = useState(false);
  const [folderModalOpen, setFolderModalOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [targetRepoId, setTargetRepoId] = useState(repositories[0]?.id ?? '');

  const userNameMap = useMemo(
    () => new Map(users.map((u) => [u.id, u.fullName])),
    [users]
  );

  const pendingOrReviewDocs = useMemo(
    () =>
      accessibleDocs.filter(
        (d) =>
          d.status === 'pending' ||
          d.status === 'processing' ||
          d.status === 'error' ||
          (d.suggestedTopics && d.suggestedTopics.some((t) => !t.accepted))
      ),
    [accessibleDocs]
  );

  const expiringOrExpiredDocs = useMemo(
    () =>
      accessibleDocs.filter(
        (d) =>
          d.legalStatus === 'expired' ||
          d.legalStatus === 'amended' ||
          d.legalStatus === 'upcoming' ||
          Boolean(d.metadata.expiryDate)
      ),
    [accessibleDocs]
  );

  const recentUploads = useMemo(
    () =>
      [...accessibleDocs]
        .sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt))
        .slice(0, 5),
    [accessibleDocs]
  );

  const handleCreateFolder = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newFolderName.trim();
    const chosenRepoId = targetRepoId || repositories[0]?.id;
    if (!trimmed || !chosenRepoId || !activeWorkspace) return;
    addFolder({
      id: `f-${Date.now()}`,
      workspaceId: activeWorkspace.id,
      repositoryId: chosenRepoId,
      parentId: null,
      name: trimmed,
      createdBy: currentUser.id,
      createdAt: new Date().toISOString().slice(0, 10),
    });
    const repo = repositories.find((r) => r.id === chosenRepoId);
    pushToast({
      variant: 'success',
      title: 'Đã tạo thư mục mới',
      description: `Thư mục "${trimmed}" đã thêm vào kho ${repo?.name ?? ''}.`,
    });
    setNewFolderName('');
    setFolderModalOpen(false);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-6">
      <section className="space-y-5">
        <ArchivalHeading
          eyebrow={`${roleMeta.label} · ${activeWorkspace?.name ?? ''} · ${repositories.length} kho`}
          eyebrowClassName="text-slateink-700 dark:text-slateink-300"
          title="Công việc của tôi"
          rightSlot={
            <Link
              to={wsPath('hoi-dap')}
              className="text-xs font-medium text-ink-600 dark:text-night-300 hover:text-seal-600 dark:hover:text-seal-400 inline-flex items-center gap-1 whitespace-nowrap"
            >
              Hỏi đáp kiểm chứng <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          }
        />

        {/* 4 Hành động chính nổi bật */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => setUploadOpen(true)}
            className="flex items-center gap-3 p-3.5 rounded-md bg-seal-600 hover:bg-seal-700 text-paper-50 shadow-xs transition-all hover:-translate-y-0.5 cursor-pointer text-left"
          >
            <Upload className="w-4 h-4 shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-semibold leading-tight truncate">Tải tài liệu lên</p>
              <p className="text-[11px] text-paper-100/85 truncate mt-0.5">PDF, Word, Excel, TXT</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setTargetRepoId(repositories[0]?.id ?? '');
              setFolderModalOpen((v) => !v);
            }}
            className="flex items-center gap-3 p-3.5 rounded-md bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-700 hover:border-slateink-600 dark:hover:border-slateink-400 hover:-translate-y-0.5 transition-all cursor-pointer text-left"
          >
            <FolderPlus className="w-4 h-4 shrink-0 text-slateink-700 dark:text-slateink-300" />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-ink-900 dark:text-paper-100 leading-tight truncate">
                Tạo thư mục
              </p>
              <p className="text-[11px] text-ink-500 dark:text-night-400 truncate mt-0.5">
                Phân mục trong kho
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              const target = expiringOrExpiredDocs[0] ?? recentUploads[0];
              if (target) openDocumentPreview(target.id, 1);
            }}
            className="flex items-center gap-3 p-3.5 rounded-md bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-700 hover:border-slateink-600 dark:hover:border-slateink-400 hover:-translate-y-0.5 transition-all cursor-pointer text-left"
          >
            <History className="w-4 h-4 shrink-0 text-slateink-700 dark:text-slateink-300" />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-ink-900 dark:text-paper-100 leading-tight truncate">
                Cập nhật phiên bản
              </p>
              <p className="text-[11px] text-ink-500 dark:text-night-400 truncate mt-0.5">
                Thay bản mới & giữ lịch sử
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate(wsPath('phan-tich?tab=classify'))}
            className="flex items-center gap-3 p-3.5 rounded-md bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-700 hover:border-slateink-600 dark:hover:border-slateink-400 hover:-translate-y-0.5 transition-all cursor-pointer text-left"
          >
            <Tag className="w-4 h-4 shrink-0 text-slateink-700 dark:text-slateink-300" />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-ink-900 dark:text-paper-100 leading-tight truncate">
                Gán chủ đề
              </p>
              <p className="text-[11px] text-ink-500 dark:text-night-400 truncate mt-0.5">
                Duyệt nhãn AI đề xuất
              </p>
            </div>
          </button>
        </div>

        {/* Form tạo thư mục nhanh */}
        {folderModalOpen && repositories.length > 0 && (
          <form
            onSubmit={handleCreateFolder}
            className="p-4 rounded-md bg-paper-50 dark:bg-night-900 border border-slateink-500/40 paper-sheet-shadow flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
          >
            <select
              value={targetRepoId || repositories[0]?.id}
              onChange={(e) => setTargetRepoId(e.target.value)}
              aria-label="Chọn kho"
              className="px-3 py-2 rounded-md border border-paper-300 dark:border-night-700 bg-paper-100 dark:bg-night-950 text-sm text-ink-900 dark:text-paper-100"
            >
              {repositories.map((repo) => (
                <option key={repo.id} value={repo.id}>
                  Kho {repo.name}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder="Tên thư mục mới (vd: Quy chế học vụ 2026)..."
              className="flex-1 px-3 py-2 rounded-md border border-paper-300 dark:border-night-700 bg-paper-100 dark:bg-night-950 text-sm text-ink-900 dark:text-paper-100"
              autoFocus
            />
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="submit"
                className="px-4 py-2 rounded-md bg-ink-900 dark:bg-paper-100 text-paper-50 dark:text-night-950 text-sm font-medium cursor-pointer whitespace-nowrap"
              >
                Lưu thư mục
              </button>
              <button
                type="button"
                onClick={() => setFolderModalOpen(false)}
                className="px-3 py-2 rounded-md text-sm text-ink-500 hover:text-ink-900 dark:hover:text-paper-100 cursor-pointer"
              >
                Hủy
              </button>
            </div>
          </form>
        )}
      </section>

      <StackedFilesStats
        items={[
          {
            label: 'Chờ duyệt & OCR',
            value: pendingOrReviewDocs.length,
            hint: 'Cần xác nhận nhãn hoặc OCR',
            tone: 'seal',
            onClick: () => navigate(wsPath('xu-ly')),
          },
          {
            label: 'Cần rà hiệu lực',
            value: expiringOrExpiredDocs.length,
            hint: 'Hết hạn hoặc đã sửa đổi',
            tone: 'umber',
            onClick: () => navigate(wsPath('phan-tich')),
          },
          {
            label: 'Hồ sơ trong tổ chức',
            value: accessibleDocs.length,
            hint: `Thuộc ${repositories.length} kho tài liệu`,
            tone: 'slateink',
            onClick: () => navigate(wsPath('kho')),
          },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-800 rounded-md overflow-hidden">
          <div className="px-5 py-3.5 border-b border-paper-200 dark:border-night-800 flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-ink-900 dark:text-paper-100 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-seal-600 dark:text-seal-400" />
              Chờ duyệt & hiệu đính ({pendingOrReviewDocs.length})
            </h3>
            <Link to={wsPath('xu-ly')} className="text-xs font-mono text-slateink-700 dark:text-slateink-300 hover:underline">
              Xử lý OCR →
            </Link>
          </div>
          <div className="divide-y divide-paper-200 dark:divide-night-800">
            {pendingOrReviewDocs.length === 0 ? (
              <EmptyState compact title="Hàng đợi đã xử lý xong" description="Không còn hồ sơ chờ duyệt." />
            ) : (
              pendingOrReviewDocs.slice(0, 5).map((doc) => (
                <div key={doc.id} className="px-5 py-3 flex items-center justify-between gap-3 hover:bg-paper-100/70 dark:hover:bg-night-850/50 transition-colors">
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => openDocumentPreview(doc.id, 1)}
                      className="text-sm font-medium text-ink-900 dark:text-paper-100 hover:text-seal-600 truncate block max-w-full text-left cursor-pointer"
                    >
                      {doc.title}
                    </button>
                    <p className="text-xs text-ink-500 dark:text-night-400 mt-0.5">
                      {doc.status === 'error'
                        ? 'Lỗi nhận diện OCR — cần kiểm tra'
                        : doc.status === 'processing'
                          ? `Đang xử lý AI (${doc.processingProgress}%)`
                          : 'Có nhãn chủ đề AI đề xuất chờ duyệt'}
                    </p>
                  </div>
                  <span className="font-mono text-[10.5px] font-semibold uppercase shrink-0 text-seal-700 dark:text-seal-300">
                    {doc.status === 'error' ? 'LỖI OCR' : doc.status === 'processing' ? 'ĐANG CHẠY' : 'CHỜ NHÃN'}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-800 rounded-md overflow-hidden">
          <div className="px-5 py-3.5 border-b border-paper-200 dark:border-night-800 flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-ink-900 dark:text-paper-100 flex items-center gap-2">
              <Clock className="w-4 h-4 text-umber-600 dark:text-umber-400" />
              Sắp hết / Hết hiệu lực ({expiringOrExpiredDocs.length})
            </h3>
            <Link to={wsPath('phan-tich')} className="text-xs font-mono text-slateink-700 dark:text-slateink-300 hover:underline">
              So sánh bản mới →
            </Link>
          </div>
          <div className="divide-y divide-paper-200 dark:divide-night-800">
            {expiringOrExpiredDocs.length === 0 ? (
              <EmptyState compact title="Chưa có văn bản hết hiệu lực" description="Mọi hồ sơ trong kho đang còn hiệu lực." />
            ) : (
              expiringOrExpiredDocs.slice(0, 5).map((doc) => (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => openDocumentPreview(doc.id, 1)}
                  className="w-full px-5 py-3 flex items-center justify-between gap-3 hover:bg-paper-100/70 dark:hover:bg-night-850/50 text-left cursor-pointer transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink-900 dark:text-paper-100 truncate">
                      {doc.title}
                    </p>
                    <p className="text-xs text-ink-500 dark:text-night-400 mt-0.5 font-mono">
                      {doc.metadata.documentNumber ?? doc.version}
                      {doc.metadata.expiryDate ? ` · Hạn ${doc.metadata.expiryDate}` : ''}
                    </p>
                  </div>
                  <span
                    className={`font-mono text-[10.5px] font-semibold uppercase tracking-wider shrink-0 ${
                      doc.legalStatus === 'expired'
                        ? 'text-seal-700 dark:text-seal-300'
                        : 'text-umber-700 dark:text-umber-300'
                    }`}
                  >
                    {doc.legalStatus === 'expired'
                      ? 'HẾT HIỆU LỰC'
                      : doc.legalStatus === 'amended'
                        ? 'ĐÃ SỬA ĐỔI'
                        : 'SẮP ÁP DỤNG'}
                  </span>
                </button>
              ))
            )}
          </div>
        </section>

        <section className="bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-800 rounded-md overflow-hidden">
          <div className="px-5 py-3.5 border-b border-paper-200 dark:border-night-800 flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-ink-900 dark:text-paper-100">
              Vừa tải lên gần đây
            </h3>
            <Link to={wsPath('kho')} className="text-xs font-mono text-slateink-700 dark:text-slateink-300 hover:underline">
              Kệ hồ sơ →
            </Link>
          </div>
          <div className="divide-y divide-paper-200 dark:divide-night-800">
            {recentUploads.length === 0 ? (
              <EmptyState compact title="Chưa có tài liệu" description="Hãy tải tài liệu đầu tiên vào kho." />
            ) : (
              recentUploads.map((doc) => (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => openDocumentPreview(doc.id, 1)}
                  className="w-full px-5 py-3 flex items-center justify-between gap-3 hover:bg-paper-100/70 dark:hover:bg-night-850/50 text-left cursor-pointer transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink-900 dark:text-paper-100 truncate">
                      {doc.title}
                    </p>
                    <p className="text-xs text-ink-500 dark:text-night-400 mt-0.5">
                      {userNameMap.get(doc.uploadedBy) ?? doc.uploadedBy} · {doc.version}
                    </p>
                  </div>
                  <span className="font-mono text-[11px] tabular-nums text-ink-400 dark:text-night-400 shrink-0">
                    {doc.uploadedAt.slice(0, 10)}
                  </span>
                </button>
              ))
            )}
          </div>
        </section>

        <section className="bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-800 rounded-md overflow-hidden">
          <div className="px-5 py-3.5 border-b border-paper-200 dark:border-night-800 flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-ink-900 dark:text-paper-100 flex items-center gap-2">
              <FolderArchive className="w-4 h-4 text-slateink-700 dark:text-slateink-300" />
              Kho tài liệu ({repositories.length})
            </h3>
            <Link to={wsPath('kho')} className="text-xs font-mono text-slateink-700 dark:text-slateink-300 hover:underline">
              Mở kho →
            </Link>
          </div>
          <div className="divide-y divide-paper-200 dark:divide-night-800">
            {repositories.map((repo) => {
              const count = accessibleDocs.filter((d) => d.repositoryId === repo.id).length;
              const folderCount = folders.filter((f) => f.repositoryId === repo.id).length;
              return (
                <Link
                  key={repo.id}
                  to={wsPath(`kho/${repo.id}`)}
                  className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-paper-100/70 dark:hover:bg-night-850/50 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-ink-900 dark:text-paper-100 truncate">
                        {repo.name}
                      </span>
                      <span className="font-mono text-[10.5px] text-ink-400 dark:text-night-400">
                        {repo.code}
                      </span>
                    </div>
                    <p className="text-xs text-ink-500 dark:text-night-400 truncate mt-0.5">
                      {folderCount} thư mục · {repo.storageSizeMb} MB
                    </p>
                  </div>
                  <span className="font-mono text-xs font-semibold tabular-nums text-ink-700 dark:text-paper-200 shrink-0">
                    {count} văn bản
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      </div>

      <UploadDocumentModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        defaultRepositoryId={repositories[0]?.id}
      />
    </div>
  );
}
