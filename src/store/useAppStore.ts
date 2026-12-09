import { create } from 'zustand';
import type {
  ActivityLog,
  ChatConversation,
  ChatMessage,
  ChatScopeItem,
  Chunk,
  Document,
  DocumentContent,
  EvalRunResult,
  Folder,
  Notebook,
  NotebookNote,
  NotificationItem,
  OcrReviewBlock,
  Organization,
  Permission,
  QueryHistory,
  Repository,
  SavedSearch,
  SearchMode,
  SystemSettings,
  ToastMessage,
  User,
  UserRole,
} from '../types/entities';
import {
  buildPipelineSteps,
  INITIAL_SYSTEM_SETTINGS,
  MOCK_ACTIVITY_LOGS,
  MOCK_FOLDERS,
  MOCK_NOTIFICATIONS,
  MOCK_ORGANIZATIONS,
  MOCK_PERMISSIONS,
  MOCK_REPOSITORIES,
  MOCK_SAVED_SEARCHES,
  MOCK_USERS,
} from '../data/mockCoreData';
import {
  INITIAL_QUERY_HISTORY,
  MOCK_CHUNKS,
  MOCK_DOCUMENT_CONTENTS,
  MOCK_DOCUMENTS,
} from '../data/mockDocumentsData';
import {
  ENHANCED_CONVERSATIONS,
  INITIAL_EVAL_RUNS,
  INITIAL_NOTEBOOKS,
} from '../data/mockEnhancedData';

interface PreviewTarget {
  documentId: string;
  pageNumber?: number;
  highlightChunkId?: string;
}

interface AppState {
  // Theme & Layout
  theme: 'light' | 'dark';
  sidebarCollapsed: boolean;
  commandPaletteOpen: boolean;
  onboardingOpen: boolean;
  shortcutsOpen: boolean;
  accessModalDocId: string | null;

  // Auth & Users
  isAuthenticated: boolean;
  currentUser: User;
  organizations: Organization[];
  users: User[];

  // Knowledge Entities
  repositories: Repository[];
  folders: Folder[];
  documents: Document[];
  documentContents: Record<string, DocumentContent>;
  chunks: Chunk[];

  // Chat, Notebooks & Eval Lab
  conversations: ChatConversation[];
  activeConversationId: string;
  notebooks: Notebook[];
  evalRuns: EvalRunResult[];
  queryHistory: QueryHistory[];
  searchHistory: string[];
  savedSearches: SavedSearch[];

  // Governance & System
  permissions: Permission[];
  activityLogs: ActivityLog[];
  notifications: NotificationItem[];
  systemSettings: SystemSettings;

  // Interactive Global Overlays
  previewTarget: PreviewTarget | null;
  toasts: ToastMessage[];

  // UI Actions
  toggleTheme: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setCommandPaletteOpen: (open: boolean) => void;
  setOnboardingOpen: (open: boolean) => void;
  setShortcutsOpen: (open: boolean) => void;
  openAccessTransparencyModal: (documentId: string | null) => void;

  // Auth actions
  setAuthenticatedUser: (user: User) => void;
  logout: () => void;
  switchRole: (role: UserRole) => void;
  updateCurrentUser: (patch: Partial<User>) => void;

  // Repo & Folder actions
  addRepository: (repo: Repository) => void;
  renameRepository: (repoId: string, name: string, description?: string) => void;
  deleteRepository: (repoId: string) => void;
  addFolder: (folder: Folder) => void;
  renameFolder: (folderId: string, name: string) => void;
  deleteFolder: (folderId: string) => void;

  // Document, OCR & Pipeline actions
  addUploadedDocument: (doc: Document, content: DocumentContent, chunks: Chunk[]) => void;
  moveDocumentToFolder: (documentId: string, folderId: string) => void;
  updateDocument: (documentId: string, patch: Partial<Document>) => void;
  replaceDocumentVersion: (
    documentId: string,
    updatedDoc: Document,
    nextContent?: DocumentContent,
    nextChunks?: Chunk[]
  ) => void;
  deleteDocuments: (documentIds: string[]) => void;
  acceptSuggestedTopic: (documentId: string, topic: string) => void;
  advancePipelineStep: (documentId: string) => void;
  retryDocumentPipeline: (documentId: string) => void;
  saveOcrCorrection: (documentId: string, blocks: OcrReviewBlock[]) => void;
  openDocumentPreview: (documentId: string, pageNumber?: number, highlightChunkId?: string) => void;
  closeDocumentPreview: () => void;

  // Chat actions
  createConversation: (initialScopes?: ChatScopeItem[]) => string;
  setActiveConversation: (conversationId: string) => void;
  deleteConversation: (conversationId: string) => void;
  setConversationScopes: (conversationId: string, scopes: ChatScopeItem[]) => void;
  appendMessage: (conversationId: string, message: ChatMessage) => void;
  updateMessage: (conversationId: string, messageId: string, patch: Partial<ChatMessage>) => void;
  addQueryHistory: (entry: QueryHistory) => void;

  // Notebook actions
  createNotebook: (title: string, description: string, documentIds: string[], color?: string) => string;
  deleteNotebook: (notebookId: string) => void;
  toggleDocInNotebook: (notebookId: string, documentId: string) => void;
  addNoteToNotebook: (notebookId: string, note: Omit<NotebookNote, 'id' | 'createdAt'>) => void;
  removeNoteFromNotebook: (notebookId: string, noteId: string) => void;
  pinMessageToNotebook: (notebookId: string, message: ChatMessage) => void;

  // Eval Lab actions
  addEvalRun: (run: EvalRunResult) => void;

  // Search actions
  addSearchHistory: (query: string) => void;
  saveSearch: (query: string, mode: SearchMode, resultCount: number) => void;
  removeSavedSearch: (id: string) => void;

  // Admin actions
  addUser: (user: User) => void;
  updateUserRole: (userId: string, role: UserRole) => void;
  toggleUserStatus: (userId: string) => void;
  deleteUser: (userId: string) => void;
  togglePermissionFlag: (permId: string, field: 'canView' | 'canEdit' | 'canDelete' | 'canShare') => void;
  addPermissionRule: (perm: Permission) => void;
  deletePermissionRule: (permId: string) => void;
  updateSystemSettings: (settings: SystemSettings) => void;
  logActivity: (action: ActivityLog['action'], targetName: string, details: string) => void;
  resetDemoData: () => void;

  // Notifications & Toasts
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
}

const STORAGE_KEY = 'ai-kh-state-v1';

interface PersistedSlice {
  isAuthenticated: boolean;
  currentUserId: string;
  users: User[];
  repositories: Repository[];
  folders: Folder[];
  documents: Document[];
  documentContents: Record<string, DocumentContent>;
  chunks: Chunk[];
  conversations: ChatConversation[];
  activeConversationId: string;
  notebooks: Notebook[];
  evalRuns: EvalRunResult[];
  queryHistory: QueryHistory[];
  searchHistory: string[];
  savedSearches: SavedSearch[];
  permissions: Permission[];
  activityLogs: ActivityLog[];
  notifications: NotificationItem[];
  systemSettings: SystemSettings;
}

function loadPersistedState(): Partial<PersistedSlice> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Partial<PersistedSlice>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function savePersistedState(state: AppState) {
  if (typeof window === 'undefined') return;
  const payload: PersistedSlice = {
    isAuthenticated: state.isAuthenticated,
    currentUserId: state.currentUser.id,
    users: state.users,
    repositories: state.repositories,
    folders: state.folders,
    documents: state.documents,
    documentContents: state.documentContents,
    chunks: state.chunks,
    conversations: state.conversations,
    activeConversationId: state.activeConversationId,
    notebooks: state.notebooks,
    evalRuns: state.evalRuns,
    queryHistory: state.queryHistory,
    searchHistory: state.searchHistory,
    savedSearches: state.savedSearches,
    permissions: state.permissions,
    activityLogs: state.activityLogs,
    notifications: state.notifications,
    systemSettings: state.systemSettings,
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Nếu vượt quota khi lưu documentContents lớn, giữ lại các tài liệu mới tải lên ngoài bộ mẫu
    try {
      const customContents: Record<string, DocumentContent> = {};
      Object.entries(state.documentContents).forEach(([id, val]) => {
        if (!MOCK_DOCUMENT_CONTENTS[id]) customContents[id] = val;
      });
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...payload, documentContents: customContents }));
    } catch {
      // ignore quota errors
    }
  }
}

const syncThemeDom = (theme: 'light' | 'dark') => {
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }
  try {
    localStorage.setItem('ai-kh-theme', theme);
  } catch {
    // ignore storage quota errors
  }
};

const getInitialTheme = (): 'light' | 'dark' => {
  try {
    const saved = localStorage.getItem('ai-kh-theme');
    if (saved === 'dark' || saved === 'light') {
      syncThemeDom(saved);
      return saved;
    }
  } catch {
    // ignore
  }
  syncThemeDom('light');
  return 'light';
};

const persisted = loadPersistedState();
const initialUsers = persisted.users?.length ? persisted.users : MOCK_USERS;
const initialCurrentUser =
  initialUsers.find((u) => u.id === persisted.currentUserId) ?? initialUsers[0];
const initialConversations = persisted.conversations?.length
  ? persisted.conversations
  : ENHANCED_CONVERSATIONS;

export const useAppStore = create<AppState>((set, get) => ({
  theme: getInitialTheme(),
  sidebarCollapsed: false,
  commandPaletteOpen: false,
  onboardingOpen: false,
  shortcutsOpen: false,
  accessModalDocId: null,

  isAuthenticated: persisted.isAuthenticated ?? true,
  currentUser: initialCurrentUser,
  organizations: MOCK_ORGANIZATIONS,
  users: initialUsers,

  repositories: persisted.repositories ?? MOCK_REPOSITORIES,
  folders: persisted.folders ?? MOCK_FOLDERS,
  documents: persisted.documents ?? MOCK_DOCUMENTS,
  documentContents: persisted.documentContents
    ? { ...MOCK_DOCUMENT_CONTENTS, ...persisted.documentContents }
    : MOCK_DOCUMENT_CONTENTS,
  chunks: persisted.chunks ?? MOCK_CHUNKS,

  conversations: initialConversations,
  activeConversationId: persisted.activeConversationId ?? initialConversations[0].id,
  notebooks: persisted.notebooks ?? INITIAL_NOTEBOOKS,
  evalRuns: persisted.evalRuns ?? INITIAL_EVAL_RUNS,
  queryHistory: persisted.queryHistory ?? INITIAL_QUERY_HISTORY,
  searchHistory: persisted.searchHistory ?? [
    'Quy định về việc đánh giá kết quả học tập của sinh viên',
    'Điều kiện nâng lương trước thời hạn',
    'Mức thưởng bài báo quốc tế Q1',
    'Kế hoạch chuyển đổi số 2025 2030',
  ],
  savedSearches: persisted.savedSearches ?? MOCK_SAVED_SEARCHES,

  permissions: persisted.permissions ?? MOCK_PERMISSIONS,
  activityLogs: persisted.activityLogs ?? MOCK_ACTIVITY_LOGS,
  notifications: persisted.notifications ?? MOCK_NOTIFICATIONS,
  systemSettings: persisted.systemSettings ?? INITIAL_SYSTEM_SETTINGS,

  previewTarget: null,
  toasts: [],

  toggleTheme: () => {
    const next = get().theme === 'light' ? 'dark' : 'light';
    syncThemeDom(next);
    set({ theme: next });
  },

  setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
  setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),
  setOnboardingOpen: (open) => set({ onboardingOpen: open }),
  setShortcutsOpen: (open) => set({ shortcutsOpen: open }),
  openAccessTransparencyModal: (documentId) => set({ accessModalDocId: documentId }),

  setAuthenticatedUser: (user) => {
    set({ isAuthenticated: true, currentUser: user });
    get().logActivity('login', 'Ấn Thư', `Đăng nhập thành công (${user.email})`);
  },

  logout: () => set({ isAuthenticated: false }),

  switchRole: (role) => {
    const current = get().currentUser;
    const updated = { ...current, role };
    set((state) => ({
      currentUser: updated,
      users: state.users.map((u) => (u.id === current.id ? updated : u)),
    }));
  },

  updateCurrentUser: (patch) => {
    const current = get().currentUser;
    const updated = { ...current, ...patch };
    set((state) => ({
      currentUser: updated,
      users: state.users.map((u) => (u.id === current.id ? updated : u)),
    }));
  },

  addRepository: (repo) => {
    set((state) => ({ repositories: [repo, ...state.repositories] }));
    get().logActivity('upload', repo.name, `Tạo kho tài liệu mới (${repo.code})`);
  },

  renameRepository: (repoId, name, description) => {
    set((state) => ({
      repositories: state.repositories.map((r) =>
        r.id === repoId
          ? { ...r, name: name.trim(), description: description ?? r.description, updatedAt: new Date().toISOString() }
          : r
      ),
    }));
  },

  deleteRepository: (repoId) => {
    const target = get().repositories.find((r) => r.id === repoId);
    const removedDocIds = new Set(
      get()
        .documents.filter((d) => d.repositoryId === repoId)
        .map((d) => d.id)
    );
    const removedFolderIds = new Set(
      get()
        .folders.filter((f) => f.repositoryId === repoId)
        .map((f) => f.id)
    );
    set((state) => {
      const nextContents = { ...state.documentContents };
      removedDocIds.forEach((docId) => {
        delete nextContents[docId];
      });
      return {
        repositories: state.repositories.filter((r) => r.id !== repoId),
        folders: state.folders.filter((f) => f.repositoryId !== repoId),
        documents: state.documents.filter((d) => d.repositoryId !== repoId),
        documentContents: nextContents,
        chunks: state.chunks.filter((c) => !removedDocIds.has(c.documentId)),
        permissions: state.permissions.filter(
          (p) =>
            p.targetId !== repoId &&
            !removedDocIds.has(p.targetId) &&
            !removedFolderIds.has(p.targetId)
        ),
        previewTarget:
          state.previewTarget && removedDocIds.has(state.previewTarget.documentId)
            ? null
            : state.previewTarget,
      };
    });
    if (target) {
      get().logActivity('delete', target.name, 'Xóa kho tài liệu, thư mục con và toàn bộ chỉ mục liên quan');
    }
  },

  addFolder: (folder) => {
    set((state) => ({ folders: [...state.folders, folder] }));
  },

  renameFolder: (folderId, name) => {
    set((state) => ({
      folders: state.folders.map((f) => (f.id === folderId ? { ...f, name: name.trim() } : f)),
    }));
  },

  deleteFolder: (folderId) => {
    set((state) => {
      const target = state.folders.find((f) => f.id === folderId);
      const fallbackFolder = state.folders.find(
        (f) => f.repositoryId === target?.repositoryId && f.id !== folderId
      );
      return {
        folders: state.folders.filter((f) => f.id !== folderId && f.parentId !== folderId),
        documents: state.documents.map((d) =>
          d.folderId === folderId && fallbackFolder ? { ...d, folderId: fallbackFolder.id } : d
        ),
      };
    });
  },

  addUploadedDocument: (doc, content, newChunks) => {
    const enriched: Document = {
      ...doc,
      legalStatus: doc.legalStatus ?? 'effective',
      accessLevel: doc.accessLevel ?? 'public_org',
      relations: doc.relations ?? [],
    };
    set((state) => ({
      documents: [enriched, ...state.documents],
      documentContents: { ...state.documentContents, [enriched.id]: content },
      chunks: [...newChunks, ...state.chunks],
      notifications: [
        {
          id: `notif-${Date.now()}`,
          title: 'Đã tiếp nhận tài liệu mới',
          message: `"${enriched.title}" đang chạy quy trình xử lý AI 8 bước.`,
          type: 'info',
          read: false,
          createdAt: 'Vừa xong',
          link: '/processing',
        },
        ...state.notifications,
      ],
    }));
    get().logActivity('upload', enriched.title, `Tải lên tệp ${enriched.fileName} (${Math.round(enriched.sizeKb)} KB)`);
  },

  moveDocumentToFolder: (documentId, folderId) => {
    const doc = get().documents.find((d) => d.id === documentId);
    const folder = get().folders.find((f) => f.id === folderId);
    if (!doc || !folder) return;
    set((state) => ({
      documents: state.documents.map((d) =>
        d.id === documentId ? { ...d, folderId, repositoryId: folder.repositoryId } : d
      ),
    }));
    get().pushToast({
      variant: 'success',
      title: 'Đã di chuyển tài liệu',
      description: `Chuyển "${doc.title}" vào thư mục "${folder.name}".`,
    });
  },

  updateDocument: (documentId, patch) => {
    set((state) => ({
      documents: state.documents.map((d) => (d.id === documentId ? { ...d, ...patch } : d)),
    }));
  },

  replaceDocumentVersion: (documentId, updatedDoc, nextContent, nextChunks) => {
    set((state) => ({
      documents: state.documents.map((d) => (d.id === documentId ? updatedDoc : d)),
      documentContents: nextContent
        ? { ...state.documentContents, [documentId]: nextContent }
        : state.documentContents,
      chunks: nextChunks
        ? [...nextChunks, ...state.chunks.filter((c) => c.documentId !== documentId)]
        : state.chunks,
    }));
    get().logActivity(
      'update',
      updatedDoc.title,
      `Cập nhật phiên bản ${updatedDoc.version} (${updatedDoc.fileName})`
    );
  },

  deleteDocuments: (documentIds) => {
    const idSet = new Set(documentIds);
    const names = get()
      .documents.filter((d) => idSet.has(d.id))
      .map((d) => d.title);
    set((state) => {
      const nextContents = { ...state.documentContents };
      idSet.forEach((id) => {
        delete nextContents[id];
      });
      return {
        documents: state.documents.filter((d) => !idSet.has(d.id)),
        documentContents: nextContents,
        chunks: state.chunks.filter((c) => !idSet.has(c.documentId)),
        previewTarget: state.previewTarget && idSet.has(state.previewTarget.documentId) ? null : state.previewTarget,
      };
    });
    if (names.length > 0) {
      get().logActivity(
        'delete',
        names.length === 1 ? names[0] : `${names.length} tài liệu`,
        'Xóa tài liệu và dọn dẹp chỉ mục vector tương ứng'
      );
    }
  },

  acceptSuggestedTopic: (documentId, topic) => {
    set((state) => ({
      documents: state.documents.map((d) => {
        if (d.id !== documentId) return d;
        const topics = d.topics.includes(topic) ? d.topics : [...d.topics, topic];
        const suggestedTopics = d.suggestedTopics?.map((s) =>
          s.topic === topic ? { ...s, accepted: true } : s
        );
        return { ...d, topics, suggestedTopics };
      }),
    }));
  },

  advancePipelineStep: (documentId) => {
    set((state) => {
      const docs = state.documents.map((doc) => {
        if (doc.id !== documentId || (doc.status !== 'processing' && doc.status !== 'pending')) {
          return doc;
        }
        const runningIdx = doc.pipelineSteps.findIndex((s) => s.status === 'running');
        const nextWaitIdx = doc.pipelineSteps.findIndex((s) => s.status === 'waiting');
        let targetIdx = runningIdx >= 0 ? runningIdx + 1 : nextWaitIdx;

        if (targetIdx >= 0 && targetIdx < doc.pipelineSteps.length && doc.pipelineSteps[targetIdx].status === 'skipped') {
          targetIdx += 1;
        }

        if (targetIdx === -1 || targetIdx >= doc.pipelineSteps.length) {
          return {
            ...doc,
            status: 'completed' as const,
            processingProgress: 100,
            pipelineSteps: buildPipelineSteps('completed', doc.isScanned),
          };
        }

        const updatedSteps = doc.pipelineSteps.map((step, i) => {
          if (step.key === 'ocr' && !doc.isScanned) {
            return { ...step, status: 'skipped' as const, durationMs: 0 };
          }
          if (i < targetIdx) return { ...step, status: 'done' as const, durationMs: step.durationMs ?? 420 };
          if (i === targetIdx) return { ...step, status: 'running' as const };
          return { ...step, status: 'waiting' as const };
        });

        const progress = Math.min(95, Math.round(((targetIdx + 0.5) / doc.pipelineSteps.length) * 100));
        return {
          ...doc,
          status: 'processing' as const,
          processingProgress: progress,
          pipelineSteps: updatedSteps,
        };
      });

      const completedNow = docs.find((d) => d.id === documentId && d.status === 'completed');
      const chunks = completedNow
        ? state.chunks.map((c) => (c.documentId === documentId ? { ...c, vectorIndexed: true } : c))
        : state.chunks;

      return { documents: docs, chunks };
    });
  },

  retryDocumentPipeline: (documentId) => {
    const target = get().documents.find((d) => d.id === documentId);
    if (!target) return;
    set((state) => ({
      documents: state.documents.map((d) =>
        d.id === documentId
          ? {
              ...d,
              status: 'processing',
              processingProgress: 25,
              processingError: undefined,
              ocrConfidence: d.isScanned ? 94 : d.ocrConfidence,
              pipelineSteps: buildPipelineSteps('processing', d.isScanned, 2),
            }
          : d
      ),
    }));
    get().logActivity('retry_pipeline', target.title, 'Khởi chạy lại pipeline xử lý AI (chế độ OCR tăng cường)');
    get().pushToast({
      variant: 'info',
      title: 'Đang xử lý lại tài liệu',
      description: `"${target.title}" đã được đưa lại vào hàng đợi AI.`,
    });
  },

  saveOcrCorrection: (documentId, blocks) => {
    const target = get().documents.find((d) => d.id === documentId);
    if (!target) return;
    const allVerified = blocks.every((b) => b.verified);
    const avgConfidence = Math.round(
      blocks.reduce((sum, b) => sum + (b.verified ? 98 : b.confidence), 0) / Math.max(1, blocks.length)
    );
    const mergedText = blocks.map((b) => b.correctedText).join('\n\n');

    set((state) => {
      const prevContent = state.documentContents[documentId];
      const nextContent: DocumentContent | undefined = prevContent
        ? {
            ...prevContent,
            pages: prevContent.pages.map((p, idx) => (idx === 0 ? { ...p, text: mergedText } : p)),
          }
        : undefined;

      return {
        documents: state.documents.map((d) =>
          d.id === documentId
            ? {
                ...d,
                ocrReviewBlocks: blocks,
                ocrConfidence: avgConfidence,
                status: allVerified ? 'completed' : d.status,
                processingProgress: allVerified ? 100 : d.processingProgress,
                processingError: allVerified ? undefined : d.processingError,
                pipelineSteps: allVerified ? buildPipelineSteps('completed', true) : d.pipelineSteps,
              }
            : d
        ),
        documentContents: nextContent
          ? { ...state.documentContents, [documentId]: nextContent }
          : state.documentContents,
        chunks: state.chunks.map((c) =>
          c.documentId === documentId && allVerified ? { ...c, vectorIndexed: true } : c
        ),
      };
    });

    get().logActivity(
      'update',
      target.title,
      allVerified
        ? `Hiệu đính OCR thủ công (${blocks.length} vùng) và tái lập chỉ mục vector thành công`
        : `Lưu bản nháp hiệu đính OCR (${blocks.filter((b) => b.verified).length}/${blocks.length} vùng)`
    );
    get().pushToast({
      variant: 'success',
      title: allVerified ? 'Đã hiệu đính OCR & tái lập chỉ mục' : 'Đã lưu chỉnh sửa OCR',
      description: allVerified
        ? `"${target.title}" đạt độ tin cậy ${avgConfidence}% và đã sẵn sàng cho hỏi đáp AI.`
        : 'Bạn có thể xác nhận toàn bộ các vùng để hoàn tất lập chỉ mục.',
    });
  },

  openDocumentPreview: (documentId, pageNumber = 1, highlightChunkId) => {
    const today = new Date().toISOString().slice(0, 10);
    set((state) => ({
      previewTarget: { documentId, pageNumber, highlightChunkId },
      documents: state.documents.map((d) =>
        d.id === documentId ? { ...d, lastViewedAt: today } : d
      ),
    }));
  },

  closeDocumentPreview: () => set({ previewTarget: null }),

  createConversation: (initialScopes) => {
    const id = `conv-${Date.now()}`;
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const newConv: ChatConversation = {
      id,
      title: 'Cuộc hội thoại mới',
      scopes: initialScopes ?? [{ id: 'all', type: 'all', label: 'Toàn bộ hệ thống' }],
      messages: [],
      createdAt: now,
      updatedAt: now,
    };
    set((state) => ({
      conversations: [newConv, ...state.conversations],
      activeConversationId: id,
    }));
    return id;
  },

  setActiveConversation: (conversationId) => set({ activeConversationId: conversationId }),

  deleteConversation: (conversationId) => {
    set((state) => {
      const remaining = state.conversations.filter((c) => c.id !== conversationId);
      if (remaining.length === 0) {
        const freshId = `conv-${Date.now()}`;
        const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
        return {
          conversations: [
            {
              id: freshId,
              title: 'Cuộc hội thoại mới',
              scopes: [{ id: 'all', type: 'all', label: 'Toàn bộ hệ thống' }],
              messages: [],
              createdAt: now,
              updatedAt: now,
            },
          ],
          activeConversationId: freshId,
        };
      }
      return {
        conversations: remaining,
        activeConversationId:
          state.activeConversationId === conversationId ? remaining[0].id : state.activeConversationId,
      };
    });
  },

  setConversationScopes: (conversationId, scopes) => {
    const normalized = scopes.length > 0 ? scopes : [{ id: 'all', type: 'all' as const, label: 'Toàn bộ hệ thống' }];
    set((state) => ({
      conversations: state.conversations.map((c) =>
        c.id === conversationId ? { ...c, scopes: normalized } : c
      ),
    }));
  },

  appendMessage: (conversationId, message) => {
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    set((state) => ({
      conversations: state.conversations.map((c) => {
        if (c.id !== conversationId) return c;
        const shouldRename = c.messages.length === 0 && message.role === 'user';
        return {
          ...c,
          title: shouldRename ? message.content.slice(0, 52) : c.title,
          messages: [...c.messages, message],
          updatedAt: now,
        };
      }),
    }));
  },

  updateMessage: (conversationId, messageId, patch) => {
    set((state) => ({
      conversations: state.conversations.map((c) => {
        if (c.id !== conversationId) return c;
        return {
          ...c,
          messages: c.messages.map((m) => (m.id === messageId ? { ...m, ...patch } : m)),
        };
      }),
    }));
  },

  addQueryHistory: (entry) => {
    set((state) => ({ queryHistory: [entry, ...state.queryHistory] }));
    get().logActivity(
      'query',
      `Hỏi đáp AI — ${entry.scopeLabel}`,
      `Câu hỏi: "${entry.question}" (${entry.notFound ? 'Không đủ căn cứ' : `${entry.sources.length} nguồn`})`
    );
  },

  createNotebook: (title, description, documentIds, color = '#0F5E4D') => {
    const id = `nb-${Date.now()}`;
    const today = new Date().toISOString().slice(0, 10);
    const nb: Notebook = {
      id,
      title: title.trim() || 'Sổ tay tri thức mới',
      description: description.trim() || 'Tổng hợp tài liệu và ghi chú chuyên đề.',
      topicTag: 'Chuyên đề',
      color,
      ownerName: get().currentUser.fullName,
      updatedAt: today,
      createdAt: today,
      documentIds,
      notes: [],
    };
    set((state) => ({ notebooks: [nb, ...state.notebooks] }));
    get().logActivity('upload', nb.title, `Tạo Sổ tay tri thức với ${documentIds.length} tài liệu`);
    return id;
  },

  deleteNotebook: (notebookId) => {
    set((state) => ({ notebooks: state.notebooks.filter((n) => n.id !== notebookId) }));
  },

  toggleDocInNotebook: (notebookId, documentId) => {
    const today = new Date().toISOString().slice(0, 10);
    set((state) => ({
      notebooks: state.notebooks.map((nb) => {
        if (nb.id !== notebookId) return nb;
        const exists = nb.documentIds.includes(documentId);
        return {
          ...nb,
          updatedAt: today,
          documentIds: exists
            ? nb.documentIds.filter((id) => id !== documentId)
            : [...nb.documentIds, documentId],
        };
      }),
    }));
  },

  addNoteToNotebook: (notebookId, note) => {
    const today = new Date().toISOString().slice(0, 10);
    const created: NotebookNote = {
      ...note,
      id: `note-${Date.now()}`,
      createdAt: today,
    };
    set((state) => ({
      notebooks: state.notebooks.map((nb) =>
        nb.id === notebookId ? { ...nb, updatedAt: today, notes: [created, ...nb.notes] } : nb
      ),
    }));
  },

  removeNoteFromNotebook: (notebookId, noteId) => {
    set((state) => ({
      notebooks: state.notebooks.map((nb) =>
        nb.id === notebookId ? { ...nb, notes: nb.notes.filter((n) => n.id !== noteId) } : nb
      ),
    }));
  },

  pinMessageToNotebook: (notebookId, message) => {
    const nb = get().notebooks.find((n) => n.id === notebookId);
    if (!nb) return;
    const citedDocIds = Array.from(new Set((message.sources ?? []).map((s) => s.documentId)));
    const today = new Date().toISOString().slice(0, 10);
    const note: NotebookNote = {
      id: `note-pin-${Date.now()}`,
      title: message.sources?.[0]
        ? `Ghim từ Hỏi đáp: ${message.sources[0].documentTitle.slice(0, 48)}`
        : 'Câu trả lời AI đã ghim',
      content: message.content.replace(/[#*`]/g, '').slice(0, 520),
      pinnedFromChat: true,
      sourceCitations: message.sources?.map(
        (s) => `[${s.citationIndex}] ${s.documentNumber ?? s.documentTitle} (Tr. ${s.pageNumber})`
      ),
      createdAt: today,
    };
    set((state) => ({
      notebooks: state.notebooks.map((item) =>
        item.id === notebookId
          ? {
              ...item,
              updatedAt: today,
              documentIds: Array.from(new Set([...item.documentIds, ...citedDocIds])),
              notes: [note, ...item.notes],
            }
          : item
      ),
    }));
    get().pushToast({
      variant: 'success',
      title: 'Đã ghim vào Sổ tay tri thức',
      description: `Đã lưu câu trả lời kèm ${citedDocIds.length} nguồn vào "${nb.title}".`,
    });
  },

  addEvalRun: (run) => {
    set((state) => ({ evalRuns: [run, ...state.evalRuns] }));
    get().logActivity(
      'query',
      `Kiểm thử AI (${run.modelName})`,
      `Độ chính xác ${run.accuracyPct}% · Trích dẫn ${run.citationPrecisionPct}% · Từ chối đúng ${run.refusalAccuracyPct}%`
    );
  },

  addSearchHistory: (query) => {
    const q = query.trim();
    if (!q) return;
    set((state) => ({
      searchHistory: [q, ...state.searchHistory.filter((item) => item !== q)].slice(0, 10),
    }));
  },

  saveSearch: (query, mode, resultCount) => {
    const q = query.trim();
    if (!q) return;
    set((state) => ({
      savedSearches: [
        {
          id: `ss-${Date.now()}`,
          query: q,
          mode,
          createdAt: new Date().toISOString().slice(0, 10),
          resultCount,
        },
        ...state.savedSearches.filter((s) => !(s.query === q && s.mode === mode)),
      ],
    }));
  },

  removeSavedSearch: (id) => {
    set((state) => ({ savedSearches: state.savedSearches.filter((s) => s.id !== id) }));
  },

  addUser: (user) => {
    set((state) => ({ users: [user, ...state.users] }));
    get().logActivity('permission', user.fullName, `Mời thành viên mới (${user.email})`);
  },

  updateUserRole: (userId, role) => {
    const target = get().users.find((u) => u.id === userId);
    set((state) => ({
      users: state.users.map((u) => (u.id === userId ? { ...u, role } : u)),
      currentUser: state.currentUser.id === userId ? { ...state.currentUser, role } : state.currentUser,
    }));
    if (target) {
      get().logActivity('permission', target.fullName, `Thay đổi vai trò thành ${role}`);
    }
  },

  toggleUserStatus: (userId) => {
    const target = get().users.find((u) => u.id === userId);
    if (!target) return;
    const nextStatus = target.status === 'locked' ? 'active' : 'locked';
    set((state) => ({
      users: state.users.map((u) => (u.id === userId ? { ...u, status: nextStatus } : u)),
    }));
    get().logActivity(
      'permission',
      target.fullName,
      nextStatus === 'locked' ? 'Khóa tài khoản người dùng' : 'Mở khóa tài khoản người dùng'
    );
  },

  deleteUser: (userId) => {
    const target = get().users.find((u) => u.id === userId);
    if (!target || target.id === get().currentUser.id) return;
    set((state) => ({
      users: state.users.filter((u) => u.id !== userId),
      permissions: state.permissions.filter((p) => p.subjectId !== userId),
    }));
    get().logActivity('delete', target.fullName, `Xóa tài khoản (${target.email})`);
  },

  togglePermissionFlag: (permId, field) => {
    set((state) => ({
      permissions: state.permissions.map((p) =>
        p.id === permId
          ? { ...p, [field]: !p[field], updatedAt: new Date().toISOString().slice(0, 10) }
          : p
      ),
    }));
  },

  addPermissionRule: (perm) => {
    set((state) => ({ permissions: [perm, ...state.permissions] }));
    get().logActivity('permission', perm.targetName, `Cấp quyền cho ${perm.subjectName}`);
  },

  deletePermissionRule: (permId) => {
    set((state) => ({ permissions: state.permissions.filter((p) => p.id !== permId) }));
  },

  updateSystemSettings: (settings) => {
    set({ systemSettings: settings });
    get().logActivity('update', 'Cài đặt hệ thống AI', `Cập nhật mô hình ${settings.aiModelProvider}, OCR: ${settings.enableOcr ? 'Bật' : 'Tắt'}`);
  },

  resetDemoData: () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    set({
      isAuthenticated: true,
      currentUser: MOCK_USERS[0],
      users: MOCK_USERS,
      repositories: MOCK_REPOSITORIES,
      folders: MOCK_FOLDERS,
      documents: MOCK_DOCUMENTS,
      documentContents: MOCK_DOCUMENT_CONTENTS,
      chunks: MOCK_CHUNKS,
      conversations: ENHANCED_CONVERSATIONS,
      activeConversationId: ENHANCED_CONVERSATIONS[0].id,
      notebooks: INITIAL_NOTEBOOKS,
      evalRuns: INITIAL_EVAL_RUNS,
      queryHistory: INITIAL_QUERY_HISTORY,
      searchHistory: [
        'Quy định về việc đánh giá kết quả học tập của sinh viên',
        'Điều kiện nâng lương trước thời hạn',
        'Mức thưởng bài báo quốc tế Q1',
        'Kế hoạch chuyển đổi số 2025 2030',
      ],
      savedSearches: MOCK_SAVED_SEARCHES,
      permissions: MOCK_PERMISSIONS,
      activityLogs: MOCK_ACTIVITY_LOGS,
      notifications: MOCK_NOTIFICATIONS,
      systemSettings: INITIAL_SYSTEM_SETTINGS,
      previewTarget: null,
    });
  },

  logActivity: (action, targetName, details) => {
    const user = get().currentUser;
    const timestamp = new Date().toISOString().slice(0, 16).replace('T', ' ');
    set((state) => ({
      activityLogs: [
        {
          id: `log-${Date.now()}`,
          userId: user.id,
          userName: user.fullName,
          action,
          targetName,
          details,
          timestamp,
          ipAddress: '10.14.10.28',
        },
        ...state.activityLogs,
      ],
    }));
  },

  markAllNotificationsRead: () => {
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
    }));
  },

  markNotificationRead: (id) => {
    set((state) => ({
      notifications: state.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  },

  pushToast: (toast) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    set((state) => ({ toasts: [...state.toasts, { ...toast, id }] }));
    setTimeout(() => {
      get().dismissToast(id);
    }, 4200);
  },

  dismissToast: (id) => {
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
  },
}));

if (typeof window !== 'undefined') {
  useAppStore.subscribe((state) => {
    savePersistedState(state);
  });
}
