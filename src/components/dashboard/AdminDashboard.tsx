import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  FlaskConical,
  HardDrive,
  RotateCcw,
  Settings,
  ShieldCheck,
  UserCheck,
  UserX,
  Users,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useWorkspaceScope } from '../../hooks/useWorkspaceScope';
import { getLatestEvalRun } from '../../utils/knowledgeEngine';
import { ArchivalHeading, StackedFilesStats } from '../ui/ArchivalPrimitives';
import { EmptyState } from '../ui/EmptyState';

export function AdminDashboard() {
  const navigate = useNavigate();
  const {
    currentUser,
    users,
    workspaceMembers,
    workspaceJoinRequests,
    evalRuns,
    systemSettings,
    retryDocumentPipeline,
    resolveJoinRequest,
    openDocumentPreview,
  } = useAppStore();

  const {
    activeWorkspace,
    repositories,
    documents,
    activityLogs,
    storageUsage,
    roleMeta,
    wsPath,
  } = useWorkspaceScope();

  const latestEval = useMemo(() => getLatestEvalRun(evalRuns), [evalRuns]);

  const orgMembers = useMemo(
    () =>
      workspaceMembers.filter(
        (m) => m.workspaceId === activeWorkspace?.id && m.status === 'active'
      ),
    [workspaceMembers, activeWorkspace?.id]
  );

  const pendingJoinRequests = useMemo(
    () =>
      workspaceJoinRequests.filter(
        (r) => r.workspaceId === activeWorkspace?.id && r.status === 'pending'
      ),
    [workspaceJoinRequests, activeWorkspace?.id]
  );

  const queueDocs = useMemo(
    () => documents.filter((d) => d.status === 'processing' || d.status === 'pending'),
    [documents]
  );
  const errorDocs = useMemo(
    () => documents.filter((d) => d.status === 'error'),
    [documents]
  );

  const storagePct = Math.min(100, storageUsage.pct);
  const storageWarning = storageUsage.isNearLimit || storagePct >= 75;
  const userMap = useMemo(() => new Map(users.map((u) => [u.id, u])), [users]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-6">
      {/* Tiêu đề công văn & lối tắt quản trị tổ chức */}
      <ArchivalHeading
        eyebrow={`${roleMeta.label} · Tổ chức ${activeWorkspace?.name ?? ''}`}
        eyebrowClassName="text-seal-700 dark:text-seal-300"
        title="Bảng điều khiển tổ chức"
        rightSlot={
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to={wsPath('cai-dat?tab=members')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-900 text-xs font-medium text-ink-800 dark:text-paper-100 hover:border-seal-600/60 transition-colors whitespace-nowrap"
            >
              <Users className="w-3.5 h-3.5 text-seal-600 dark:text-seal-400" />
              Thành viên ({orgMembers.length})
            </Link>
            <Link
              to={wsPath('kiem-tra-ai')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-900 text-xs font-medium text-ink-800 dark:text-paper-100 hover:border-seal-600/60 transition-colors whitespace-nowrap"
            >
              <FlaskConical className="w-3.5 h-3.5 text-seal-600 dark:text-seal-400" />
              Kiểm tra AI ({latestEval?.accuracyPct ?? 92}%)
            </Link>
            <Link
              to={wsPath('cai-dat')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-ink-900 hover:bg-ink-800 dark:bg-paper-100 dark:hover:bg-paper-200 text-paper-50 dark:text-night-950 text-xs font-medium transition-colors whitespace-nowrap"
            >
              <Settings className="w-3.5 h-3.5" />
              Cài đặt tổ chức
            </Link>
          </div>
        }
      />

      {/* 3 chồng hồ sơ vận hành trực quan + số đếm chạy */}
      <StackedFilesStats
        items={[
          {
            label: 'Hàng đợi & Lỗi OCR',
            value: queueDocs.length + errorDocs.length,
            hint: `${errorDocs.length} lỗi cần chạy lại · ${documents.filter((d) => d.status === 'completed').length}/${documents.length} hoàn tất`,
            tone: 'seal',
            onClick: () => navigate(wsPath('xu-ly')),
          },
          {
            label: 'Thành viên tổ chức',
            value: orgMembers.length,
            hint:
              pendingJoinRequests.length > 0
                ? `${pendingJoinRequests.length} yêu cầu xin tham gia`
                : `Trong ${repositories.length} kho tài liệu`,
            tone: 'slateink',
            onClick: () => navigate(wsPath('cai-dat?tab=members')),
          },
          {
            label: 'Độ chuẩn dẫn nguồn AI',
            value: latestEval?.accuracyPct ?? 95,
            suffix: '%',
            hint: `${systemSettings.embeddingModel} · ${systemSettings.ocrEngine}`,
            tone: 'umber',
            onClick: () => navigate(wsPath('kiem-tra-ai')),
          },
        ]}
      />

      {/* Hạn mức dung lượng & số tài liệu của tổ chức */}
      <section
        className={`p-4 rounded-md border flex flex-col sm:flex-row sm:items-center justify-between gap-4 paper-sheet-shadow ${
          storageWarning
            ? 'bg-seal-50/65 dark:bg-seal-950/35 border-seal-600/40 dark:border-seal-400/40'
            : 'bg-paper-50 dark:bg-night-900 border-paper-300 dark:border-night-800'
        }`}
      >
        <div className="flex items-start gap-3 min-w-0">
          <HardDrive
            className={`w-5 h-5 mt-0.5 shrink-0 ${
              storageWarning ? 'text-seal-600 dark:text-seal-400' : 'text-ink-600 dark:text-night-300'
            }`}
          />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-semibold text-ink-900 dark:text-paper-100">
                Dung lượng lưu trữ & hạn mức tổ chức
              </h3>
              <span className="font-mono text-xs font-semibold tabular-nums text-seal-700 dark:text-seal-300">
                {storageUsage.usedMb.toFixed(1)} MB / {(storageUsage.quotaMb / 1024).toFixed(0)} GB ({storagePct}%)
              </span>
            </div>
            <p className="text-xs text-ink-600 dark:text-night-300 mt-0.5">
              {repositories.length} kho tài liệu · {storageUsage.docCount}/{storageUsage.maxDocuments} tài liệu trong không gian làm việc này.
            </p>
          </div>
        </div>

        <div className="w-full sm:w-52 shrink-0">
          <div className="h-2 rounded-full bg-paper-200 dark:bg-night-800 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                storageWarning ? 'bg-seal-600 dark:bg-seal-400' : 'bg-slateink-600 dark:bg-slateink-400'
              }`}
              style={{ width: `${Math.max(storagePct, 3)}%` }}
            />
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[11px] font-mono text-ink-500 dark:text-night-400">
            <span>Cảnh báo từ 80%</span>
            <Link to={wsPath('cai-dat')} className="text-seal-700 dark:text-seal-300 hover:underline">
              Chi tiết
            </Link>
          </div>
        </div>
      </section>

      {/* Hai cột vận hành chính: Tài liệu lỗi & hàng đợi | Yêu cầu tham gia & Thành viên */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-800 rounded-md overflow-hidden">
          <div className="px-5 py-3.5 border-b border-paper-200 dark:border-night-800 flex items-center justify-between gap-2">
            <h3 className="font-display text-base font-semibold text-ink-900 dark:text-paper-100">
              Tài liệu lỗi & Hàng đợi xử lý
            </h3>
            <Link
              to={wsPath('xu-ly')}
              className="inline-flex items-center gap-1 text-xs font-mono text-seal-700 dark:text-seal-300 hover:underline whitespace-nowrap"
            >
              Toàn bộ hàng đợi <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-paper-200 dark:divide-night-800">
            {errorDocs.length === 0 && queueDocs.length === 0 ? (
              <EmptyState compact title="Hàng đợi sạch lỗi" description="Mọi tài liệu trong tổ chức đã hoàn tất lập chỉ mục." />
            ) : (
              [...errorDocs, ...queueDocs].slice(0, 6).map((doc) => {
                const isErr = doc.status === 'error';
                return (
                  <div
                    key={doc.id}
                    className="px-5 py-3.5 flex items-start sm:items-center justify-between gap-3 hover:bg-paper-100/70 dark:hover:bg-night-850/50 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className={`font-mono text-[10px] font-semibold uppercase tracking-wider ${
                            isErr
                              ? 'text-seal-700 dark:text-seal-300'
                              : 'text-umber-700 dark:text-umber-300'
                          }`}
                        >
                          {isErr ? 'LỖI OCR' : `ĐANG XỬ LÝ ${doc.processingProgress}%`}
                        </span>
                        <span className="text-xs text-ink-400 dark:text-night-500">·</span>
                        <span className="font-mono text-[11px] text-ink-500 dark:text-night-400 uppercase">
                          {doc.format}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => openDocumentPreview(doc.id, 1)}
                        className="mt-0.5 text-sm font-medium text-ink-900 dark:text-paper-100 hover:text-seal-700 dark:hover:text-seal-300 truncate block max-w-full text-left cursor-pointer"
                      >
                        {doc.title}
                      </button>
                      {doc.processingError && (
                        <p className="text-xs text-seal-700/90 dark:text-seal-300/90 mt-0.5 truncate">
                          {doc.processingError}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {isErr ? (
                        <button
                          type="button"
                          onClick={() => retryDocumentPipeline(doc.id)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-seal-600/60 text-seal-700 dark:border-seal-400/60 dark:text-seal-300 hover:bg-seal-50 dark:hover:bg-seal-950/40 text-xs font-medium cursor-pointer whitespace-nowrap"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          Thử lại
                        </button>
                      ) : (
                        <span className="font-mono text-xs tabular-nums text-ink-500 dark:text-night-400">
                          {doc.processingProgress}%
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        <section className="lg:col-span-5 bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-800 rounded-md overflow-hidden flex flex-col">
          <div className="px-5 py-3.5 border-b border-paper-200 dark:border-night-800 flex items-center justify-between gap-2">
            <h3 className="font-display text-base font-semibold text-ink-900 dark:text-paper-100">
              Yêu cầu tham gia & Thành viên
            </h3>
            <Link
              to={wsPath('cai-dat?tab=members')}
              className="text-xs font-mono text-seal-700 dark:text-seal-300 hover:underline whitespace-nowrap"
            >
              Quản lý ({orgMembers.length})
            </Link>
          </div>

          <div className="divide-y divide-paper-200 dark:divide-night-800 flex-1">
            {pendingJoinRequests.length > 0 ? (
              pendingJoinRequests.map((req) => (
                <div key={req.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ink-900 dark:text-paper-100 truncate">
                      {req.userName}
                    </p>
                    <p className="font-mono text-[11px] text-ink-400 dark:text-night-400 truncate mt-0.5">
                      {req.userEmail}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => resolveJoinRequest(req.id, true)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-ink-900 hover:bg-ink-800 dark:bg-paper-100 dark:hover:bg-paper-200 text-paper-50 dark:text-night-950 text-xs font-medium cursor-pointer whitespace-nowrap"
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                      Duyệt
                    </button>
                    <button
                      type="button"
                      onClick={() => resolveJoinRequest(req.id, false)}
                      title="Từ chối"
                      aria-label={`Từ chối ${req.userName}`}
                      className="p-1.5 rounded-md border border-paper-300 dark:border-night-700 text-ink-500 hover:text-seal-600 hover:border-seal-500 cursor-pointer"
                    >
                      <UserX className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              orgMembers.slice(0, 5).map((member) => {
                const u = userMap.get(member.userId);
                return (
                  <div key={member.id} className="px-5 py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-ink-900 dark:text-paper-100 truncate">
                        {u?.fullName ?? member.userId}
                      </p>
                      <p className="text-xs text-ink-500 dark:text-night-400 truncate">
                        {u?.email ?? ''}
                      </p>
                    </div>
                    <span className="font-mono text-[10.5px] uppercase text-ink-500 dark:text-night-400 shrink-0">
                      {member.role}
                    </span>
                  </div>
                );
              })
            )}
          </div>

          <div className="px-5 py-3 bg-paper-100/70 dark:bg-night-950/60 border-t border-paper-200 dark:border-night-800 flex items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 text-ink-600 dark:text-night-300">
              <Activity className="w-3.5 h-3.5" />
              {activityLogs.length} nhật ký tổ chức
            </span>
            <div className="flex items-center gap-3">
              <Link to={wsPath('cai-dat?tab=invitations')} className="text-ink-700 dark:text-paper-200 hover:text-seal-600">
                Lời mời
              </Link>
              {currentUser.isPlatformAdmin && (
                <Link to="/admin" className="inline-flex items-center gap-1 text-seal-700 dark:text-seal-300 hover:underline">
                  <ShieldCheck className="w-3 h-3" /> Hệ thống
                </Link>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
