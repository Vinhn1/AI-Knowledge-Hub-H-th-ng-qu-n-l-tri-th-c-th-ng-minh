import { useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, CheckCircle2, FileUp, Trash2, UploadCloud, X } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { documentService } from '../../services/documentService';
import { formatFileSize, validateUploadFile } from '../../utils/knowledgeEngine';

interface UploadDocumentModalProps {
  open: boolean;
  onClose: () => void;
  defaultRepositoryId?: string;
  defaultFolderId?: string;
}

interface QueuedFile {
  id: string;
  name: string;
  sizeBytes: number;
  progress: number;
  status: 'ready' | 'uploading' | 'done' | 'error';
  error?: string;
  isScanned: boolean;
}

export function UploadDocumentModal({
  open,
  onClose,
  defaultRepositoryId,
  defaultFolderId,
}: UploadDocumentModalProps) {
  const navigate = useNavigate();
  const repositories = useAppStore((s) => s.repositories);
  const folders = useAppStore((s) => s.folders);
  const currentUser = useAppStore((s) => s.currentUser);
  const addUploadedDocument = useAppStore((s) => s.addUploadedDocument);
  const pushToast = useAppStore((s) => s.pushToast);

  const [repoId, setRepoId] = useState(defaultRepositoryId ?? repositories[0]?.id ?? '');
  const repoFolders = useMemo(
    () => folders.filter((f) => f.repositoryId === (repoId || repositories[0]?.id)),
    [folders, repoId, repositories]
  );
  const [folderId, setFolderId] = useState(defaultFolderId ?? repoFolders[0]?.id ?? '');
  const [topicsInput, setTopicsInput] = useState('Quy định, 2026');
  const [queue, setQueue] = useState<QueuedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const effectiveRepoId = repoId || repositories[0]?.id || '';
  const effectiveFolderId = repoFolders.some((f) => f.id === folderId)
    ? folderId
    : repoFolders[0]?.id ?? '';

  const enqueueFiles = (files: Array<{ name: string; size: number; isScanned?: boolean }>) => {
    const mapped: QueuedFile[] = files.map((file) => {
      const check = validateUploadFile(file.name, file.size);
      return {
        id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: file.name,
        sizeBytes: file.size,
        progress: 0,
        status: check.valid ? 'ready' : 'error',
        error: check.error,
        isScanned: file.isScanned ?? file.name.toLowerCase().includes('scan'),
      };
    });
    setQueue((prev) => [...prev, ...mapped]);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const list = Array.from(e.dataTransfer.files).map((f) => ({ name: f.name, size: f.size }));
    if (list.length > 0) enqueueFiles(list);
  };

  const handleAddSampleFiles = () => {
    enqueueFiles([
      {
        name: 'Quyet-dinh-cap-hoc-bong-AI-2026-Scan.pdf',
        size: 2180 * 1024,
        isScanned: true,
      },
      {
        name: 'Huong-dan-trien-khai-hoc-lieu-so-2026.docx',
        size: 840 * 1024,
        isScanned: false,
      },
    ]);
  };

  const handleStartUpload = async () => {
    const readyFiles = queue.filter((f) => f.status === 'ready');
    if (readyFiles.length === 0) return;

    setSubmitting(true);
    const topics = topicsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    let successCount = 0;

    for (const item of readyFiles) {
      setQueue((prev) =>
        prev.map((q) => (q.id === item.id ? { ...q, status: 'uploading', progress: 40 } : q))
      );
      await new Promise((r) => setTimeout(r, 200));
      setQueue((prev) => prev.map((q) => (q.id === item.id ? { ...q, progress: 85 } : q)));

      try {
        const result = await documentService.uploadDocument({
          fileName: item.name,
          sizeBytes: item.sizeBytes,
          repositoryId: effectiveRepoId,
          folderId: effectiveFolderId,
          topics,
          isScanned: item.isScanned,
          uploadedBy: currentUser.id,
          uploadedByName: currentUser.fullName,
        });
        addUploadedDocument(result.document, result.content, result.chunks);
        setQueue((prev) =>
          prev.map((q) => (q.id === item.id ? { ...q, status: 'done', progress: 100 } : q))
        );
        successCount += 1;
      } catch (err) {
        setQueue((prev) =>
          prev.map((q) =>
            q.id === item.id
              ? { ...q, status: 'error', error: err instanceof Error ? err.message : 'Lỗi tải lên' }
              : q
          )
        );
      }
    }

    setSubmitting(false);
    if (successCount > 0) {
      pushToast({ variant: 'success', title: `Đã tải lên ${successCount} tệp` });
      setTimeout(() => {
        setQueue([]);
        onClose();
        navigate('/processing');
      }, 400);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-ink-950/50"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Tải văn bản lên"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="relative z-10 w-full max-w-xl rounded-md bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-700 shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-3.5 border-b border-paper-300 dark:border-night-800 flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-ink-900 dark:text-paper-100">
                Tải hồ sơ lên
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng"
                className="p-1.5 text-ink-400 hover:text-ink-900 dark:hover:text-paper-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 max-h-[72vh] overflow-y-auto text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-ink-600 dark:text-night-300 mb-1">Kho đích</label>
                  <select
                    value={effectiveRepoId}
                    onChange={(e) => {
                      setRepoId(e.target.value);
                      const first = folders.find((f) => f.repositoryId === e.target.value);
                      if (first) setFolderId(first.id);
                    }}
                    className="w-full px-3 py-2 rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-950"
                  >
                    {repositories.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-ink-600 dark:text-night-300 mb-1">Thư mục</label>
                  <select
                    value={effectiveFolderId}
                    onChange={(e) => setFolderId(e.target.value)}
                    className="w-full px-3 py-2 rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-950"
                  >
                    {repoFolders.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-ink-600 dark:text-night-300 mb-1">Nhãn chủ đề</label>
                <input
                  type="text"
                  value={topicsInput}
                  onChange={(e) => setTopicsInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-950"
                />
              </div>

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`rounded-md border border-dashed p-6 text-center transition-colors ${
                  isDragging
                    ? 'border-seal-600 bg-seal-50/40 dark:bg-seal-950/30'
                    : 'border-paper-400 dark:border-night-700 bg-paper-100/60 dark:bg-night-950/60'
                }`}
              >
                <UploadCloud className="w-7 h-7 text-ink-500 dark:text-night-400 mx-auto mb-2" />
                <p className="text-ink-800 dark:text-paper-100 font-medium">
                  Kéo thả PDF, DOCX, XLSX, TXT (tối đa 50 MB)
                </p>
                <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-900 text-ink-800 dark:text-paper-100 hover:bg-paper-200/70 dark:hover:bg-night-850 cursor-pointer"
                  >
                    <FileUp className="w-3.5 h-3.5" />
                    <span>Chọn tệp</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleAddSampleFiles}
                    className="px-3 py-1.5 rounded-md text-ink-600 dark:text-night-300 hover:text-ink-900 dark:hover:text-paper-100 underline cursor-pointer"
                  >
                    Dùng 2 tệp mẫu
                  </button>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.txt"
                  onChange={(e) => {
                    const list = Array.from(e.target.files ?? []).map((f) => ({
                      name: f.name,
                      size: f.size,
                    }));
                    if (list.length > 0) enqueueFiles(list);
                    e.target.value = '';
                  }}
                  className="hidden"
                />
              </div>

              {queue.length > 0 && (
                <div className="divide-y divide-paper-200 dark:divide-night-800 border-t border-paper-200 dark:border-night-800">
                  {queue.map((item) => (
                    <div key={item.id} className="py-2.5 space-y-1.5">
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <p className="font-medium text-ink-900 dark:text-paper-100 truncate">
                            {item.name}
                          </p>
                          <p className="text-[11px] font-mono text-ink-500">
                            {formatFileSize(item.sizeBytes / 1024)}
                          </p>
                        </div>

                        <label className="inline-flex items-center gap-1.5 text-[11px] text-ink-600 dark:text-night-300 cursor-pointer shrink-0">
                          <input
                            type="checkbox"
                            checked={item.isScanned}
                            onChange={(e) =>
                              setQueue((prev) =>
                                prev.map((q) =>
                                  q.id === item.id ? { ...q, isScanned: e.target.checked } : q
                                )
                              )
                            }
                            className="accent-seal-600"
                          />
                          <span>Scan OCR</span>
                        </label>

                        {item.status === 'done' ? (
                          <CheckCircle2 className="w-4 h-4 text-slateink-700 shrink-0" />
                        ) : item.status === 'error' ? (
                          <AlertCircle className="w-4 h-4 text-seal-600 shrink-0" />
                        ) : (
                          <button
                            type="button"
                            onClick={() => setQueue((prev) => prev.filter((q) => q.id !== item.id))}
                            aria-label={`Gỡ ${item.name}`}
                            className="p-1 text-ink-400 hover:text-seal-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                      {item.error && <p className="text-[11px] text-seal-600">{item.error}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="px-5 py-3.5 border-t border-paper-300 dark:border-night-800 flex items-center justify-between gap-3 text-xs">
              <span className="text-ink-500 dark:text-night-400">
                {queue.filter((q) => q.status === 'ready').length} tệp sẵn sàng
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-3 py-1.5 rounded-md text-ink-600 dark:text-night-300 hover:bg-paper-200/70 dark:hover:bg-night-850 cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  disabled={submitting || queue.filter((q) => q.status === 'ready').length === 0}
                  onClick={handleStartUpload}
                  className="px-4 py-1.5 rounded-md font-medium bg-seal-600 text-paper-50 hover:bg-seal-700 disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Đang tải...' : 'Tải lên'}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
