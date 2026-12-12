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
  NotificationPreferences,
  NotificationToastItem,
  OcrReviewBlock,
  Organization,
  OrganizationCategory,
  Permission,
  QueryHistory,
  Repository,
  RepositoryVisibilityMode,
  SavedSearch,
  SearchMode,
  SystemSettings,
  ToastMessage,
  User,
  UserRole,
  Workspace,
  WorkspaceInvitation,
  WorkspaceJoinRequest,
  WorkspaceMember,
  WorkspaceRole,
} from '../types/entities';
import {
  buildPipelineSteps,
  buildSeedNotifications,
  DEMO_ORG_WORKSPACE_ID,
  getPersonalDefaultFolderId,
  getPersonalDefaultRepoId,
  getPersonalWorkspaceId,
  INITIAL_SYSTEM_SETTINGS,
  MOCK_ACTIVITY_LOGS,
  MOCK_FOLDERS,
  MOCK_ORGANIZATIONS,
  MOCK_PERMISSIONS,
  MOCK_REPOSITORIES,
  MOCK_SAVED_SEARCHES,
  MOCK_USERS,
  MOCK_WORKSPACE_INVITATIONS,
  MOCK_WORKSPACE_MEMBERS,
  MOCK_WORKSPACES,
} from '../data/mockCoreData';
import {
  SEED_CHUNKS,
  SEED_CONVERSATIONS,
  SEED_DOCUMENT_CONTENTS,
  SEED_DOCUMENTS,
  SEED_NOTEBOOKS,
  SEED_QUERY_HISTORY,
} from '../data/mockWorkspaceSeed';
import { INITIAL_EVAL_RUNS } from '../data/mockEnhancedData';
import { DEFAULT_NOTIFICATION_PREFERENCES } from '../types/entities';
import { isNotificationEnabledByPrefs } from '../services/notificationService';
import {
  getGuestDailyQuota,
  GUEST_USER_TEMPLATE,
  incrementGuestDailyQuota,
  type GuestDailyQuota,
} from '../config/roleConfig';
import {
  getEffectiveWorkspaceRole,
  getWorkspaceCapabilities,
  legacyRoleToWorkspaceRole,
  ORG_MAX_DOCUMENTS,
  ORG_STORAGE_QUOTA_MB,
  PERSONAL_MAX_DOCUMENTS,
  PERSONAL_STORAGE_QUOTA_MB,
} from '../utils/workspaceScope';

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
  createOrgModalOpen: boolean;
  joinWorkspaceModalOpen: boolean;
  workspaceTransitioning: boolean;
  /** Tăng mỗi khi đổi KGLV, đổi vai trò hoặc đổi quyền để làm mới cache tìm kiếm/hỏi đáp */
  workspaceCacheVersion: number;

  // Auth & Users
  isAuthenticated: boolean;
  currentUser: User;
  lastStaffUserId: string;
  guestQuota: GuestDailyQuota;
  organizations: Organization[];
  users: User[];

  // Workspaces (Không gian làm việc)
  workspaces: Workspace[];
  workspaceMembers: WorkspaceMember[];
  workspaceInvitations: WorkspaceInvitation[];
  workspaceJoinRequests: WorkspaceJoinRequest[];
  activeWorkspaceId: string;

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
  notificationPreferencesByUser: Record<string, NotificationPreferences>;
  notificationToasts: NotificationToastItem[];
  lastNotificationSignal: number;
  notificationPopoverOpen: boolean;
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
  setCreateOrgModalOpen: (open: boolean) => void;
  setJoinWorkspaceModalOpen: (open: boolean) => void;

  // Auth actions
  sessionExpiredBanner: string | null;
  logoutRedirectToLanding: boolean;
  setSessionExpiredBanner: (message: string | null) => void;
  clearLogoutRedirect: () => void;
  setAuthenticatedUser: (user: User, preferredWorkspaceId?: string) => void;
  registerUserWithPersonalWorkspace: (
    user: User,
    inviteToken?: string
  ) => { workspaceId: string; joinedOrgName?: string };
  loginAsGuest: () => void;
  consumeGuestQuestion: () => GuestDailyQuota;
  logout: (options?: {
    broadcast?: boolean;
    showToast?: boolean;
    reason?: 'manual' | 'expired';
    redirectToLanding?: boolean;
  }) => void;
  expireSession: () => void;
  switchRole: (role: UserRole) => void;
  updateCurrentUser: (patch: Partial<User>) => void;

  // Workspace actions
  switchWorkspace: (workspaceId: string, silent?: boolean) => boolean;
  createOrganizationWorkspace: (params: {
    name: string;
    orgCategory: OrganizationCategory;
    accentColor: string;
    description?: string;
  }) => Workspace;
  updateWorkspace: (
    workspaceId: string,
    patch: Partial<
      Pick<Workspace, 'name' | 'accentColor' | 'orgCategory' | 'description' | 'defaultRepoVisibility'>
    >
  ) => void;
  deleteOrganizationWorkspace: (workspaceId: string) => { ok: boolean; error?: string };
  transferWorkspaceOwnership: (
    workspaceId: string,
    newOwnerUserId: string
  ) => { ok: boolean; error?: string };
  inviteMemberToWorkspace: (params: {
    workspaceId: string;
    email: string;
    role: WorkspaceRole;
  }) => { ok: boolean; invitation?: WorkspaceInvitation; error?: string };
  acceptWorkspaceInvitation: (
    inviteIdOrToken: string
  ) => { ok: boolean; workspaceId?: string; workspaceName?: string; error?: string };
  declineWorkspaceInvitation: (inviteId: string) => void;
  revokeWorkspaceInvitation: (inviteId: string) => void;
  updateWorkspaceMemberRole: (
    workspaceId: string,
    userId: string,
    role: WorkspaceRole
  ) => void;
  removeWorkspaceMember: (workspaceId: string, userId: string) => void;
  leaveOrganizationWorkspace: (workspaceId: string) => { ok: boolean; error?: string };
  requestJoinWorkspace: (workspaceId: string) => { ok: boolean; error?: string };
  resolveJoinRequest: (requestId: string, approve: boolean) => void;
  sharePrivateRepository: (params: {
    repoId: string;
    email: string;
    canEdit: boolean;
  }) => { ok: boolean; error?: string };
  revokeRepositoryShare: (permId: string) => void;
  transferRepository: (params: {
    repoId: string;
    targetWorkspaceId: string;
    mode: 'move' | 'copy';
  }) => { ok: boolean; newRepoId?: string; error?: string };

  // Repo & Folder actions
  addRepository: (repo: Repository) => void;
  renameRepository: (repoId: string, name: string, description?: string) => void;
  updateRepositoryVisibility: (repoId: string, mode: RepositoryVisibilityMode) => void;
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
  createConversation: (initialScopes?: ChatScopeItem[], workspaceId?: string) => string;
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

  // Platform Admin actions
  addUser: (user: User) => void;
  approveUser: (userId: string) => void;
  updateUserRole: (userId: string, role: UserRole) => void;
  toggleUserStatus: (userId: string) => void;
  deleteUser: (userId: string) => void;
  togglePermissionFlag: (permId: string, field: 'canView' | 'canEdit' | 'canDelete' | 'canShare') => void;
  addPermissionRule: (perm: Permission) => void;
  deletePermissionRule: (permId: string) => void;
  updateSystemSettings: (settings: SystemSettings) => void;
  logActivity: (
    action: ActivityLog['action'],
    targetName: string,
    details: string,
    workspaceIdOverride?: string
  ) => void;
  resetDemoData: () => void;

  // Notifications & Toasts
  setNotificationPopoverOpen: (open: boolean) => void;
  pushNotification: (
    item: Omit<NotificationItem, 'id' | 'daDoc' | 'thoiGian'> & {
      id?: string;
      daDoc?: boolean;
      thoiGian?: string;
    },
    options?: { showToast?: boolean }
  ) => NotificationItem | null;
  markAllNotificationsRead: (ids?: string[]) => void;
  markNotificationRead: (id: string) => void;
  markNotificationsRead: (ids: string[]) => void;
  deleteNotification: (id: string) => void;
  deleteNotifications: (ids: string[]) => void;
  setNotificationPreference: (
    userId: string,
    key: keyof Omit<NotificationPreferences, 'email_enabled'>,
    enabled: boolean
  ) => void;
  respondToNotificationAction: (
    notificationId: string,
    accept: boolean
  ) => { ok: boolean; message?: string };
  dismissNotificationToast: (toastId: string) => void;
  pushToast: (toast: Omit<ToastMessage, 'id'>, durationMs?: number) => void;
  dismissToast: (id: string) => void;
}

export const AUTH_BROADCAST_CHANNEL = 'ai-knowledge-hub-auth';
export const LOGOUT_STORAGE_KEY = 'ai-kh-logout-sync';
const STORAGE_KEY = 'ai-kh-state-v2';

interface PersistedSlice {
  isAuthenticated: boolean;
  currentUserId: string;
  activeWorkspaceId: string;
  users: User[];
  workspaces: Workspace[];
  workspaceMembers: WorkspaceMember[];
  workspaceInvitations: WorkspaceInvitation[];
  workspaceJoinRequests: WorkspaceJoinRequest[];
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
  notificationPreferencesByUser?: Record<string, NotificationPreferences>;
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
  const customContents: Record<string, DocumentContent> = {};
  Object.entries(state.documentContents).forEach(([id, val]) => {
    if (!SEED_DOCUMENT_CONTENTS[id]) {
      customContents[id] = val;
    }
  });
  const payload: PersistedSlice = {
    isAuthenticated: state.isAuthenticated,
    currentUserId: state.currentUser.id,
    activeWorkspaceId: state.activeWorkspaceId,
    users: state.users,
    workspaces: state.workspaces,
    workspaceMembers: state.workspaceMembers,
    workspaceInvitations: state.workspaceInvitations,
    workspaceJoinRequests: state.workspaceJoinRequests,
    repositories: state.repositories,
    folders: state.folders,
    documents: state.documents,
    documentContents: customContents,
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
    notificationPreferencesByUser: state.notificationPreferencesByUser,
    systemSettings: state.systemSettings,
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...payload, documentContents: {} }));
    } catch {
      // ignore storage quota errors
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
    // ignore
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

function makeInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'KG';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function makeCode(name: string, prefix: string): string {
  const letters = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9\s]/g, '')
    .trim()
    .split(/\s+/)
    .map((w) => w[0] ?? '')
    .join('')
    .toUpperCase()
    .slice(0, 5);
  return `${prefix}-${letters || 'NEW'}`;
}

function makeInviteToken(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `KGLV-${suffix}`;
}

const persisted = loadPersistedState();
const initialUsers = persisted.users?.length ? persisted.users : MOCK_USERS;
const initialWorkspaces = persisted.workspaces?.length ? persisted.workspaces : MOCK_WORKSPACES;
const initialMembers = persisted.workspaceMembers?.length
  ? persisted.workspaceMembers
  : MOCK_WORKSPACE_MEMBERS;
const initialCurrentUser =
  persisted.currentUserId === GUEST_USER_TEMPLATE.id
    ? GUEST_USER_TEMPLATE
    : initialUsers.find((u) => u.id === persisted.currentUserId) ?? initialUsers[0];
const initialActiveWorkspaceId =
  persisted.activeWorkspaceId &&
  initialWorkspaces.some((w) => w.id === persisted.activeWorkspaceId)
    ? persisted.activeWorkspaceId
    : initialCurrentUser.activeWorkspaceId ??
      initialCurrentUser.defaultWorkspaceId ??
      DEMO_ORG_WORKSPACE_ID;

const initialConversations = persisted.conversations?.length
  ? persisted.conversations
  : SEED_CONVERSATIONS;

export const useAppStore = create<AppState>((set, get) => ({
  theme: getInitialTheme(),
  sidebarCollapsed: false,
  commandPaletteOpen: false,
  onboardingOpen: false,
  shortcutsOpen: false,
  accessModalDocId: null,
  createOrgModalOpen: false,
  joinWorkspaceModalOpen: false,
  workspaceTransitioning: false,
  workspaceCacheVersion: 1,

  isAuthenticated: persisted.isAuthenticated ?? false,
  currentUser: initialCurrentUser,
  lastStaffUserId:
    initialCurrentUser.id === GUEST_USER_TEMPLATE.id ? initialUsers[0].id : initialCurrentUser.id,
  guestQuota: getGuestDailyQuota(5),
  organizations: MOCK_ORGANIZATIONS,
  users: initialUsers,

  workspaces: initialWorkspaces,
  workspaceMembers: initialMembers,
  workspaceInvitations: persisted.workspaceInvitations ?? MOCK_WORKSPACE_INVITATIONS,
  workspaceJoinRequests: persisted.workspaceJoinRequests ?? [],
  activeWorkspaceId: initialActiveWorkspaceId,

  repositories: persisted.repositories ?? MOCK_REPOSITORIES,
  folders: persisted.folders ?? MOCK_FOLDERS,
  documents: persisted.documents ?? SEED_DOCUMENTS,
  documentContents: persisted.documentContents
    ? { ...SEED_DOCUMENT_CONTENTS, ...persisted.documentContents }
    : SEED_DOCUMENT_CONTENTS,
  chunks: persisted.chunks ?? SEED_CHUNKS,

  conversations: initialConversations,
  activeConversationId: persisted.activeConversationId ?? initialConversations[0]?.id ?? '',
  notebooks: persisted.notebooks ?? SEED_NOTEBOOKS,
  evalRuns: persisted.evalRuns ?? INITIAL_EVAL_RUNS,
  queryHistory: persisted.queryHistory ?? SEED_QUERY_HISTORY,
  searchHistory: persisted.searchHistory ?? [
    'Quy định về việc đánh giá kết quả học tập của sinh viên',
    'Điều kiện nâng lương trước thời hạn',
    'Mức thưởng bài báo quốc tế Q1',
    'Kế hoạch chuyển đổi số 2025 2030',
  ],
  savedSearches: persisted.savedSearches ?? MOCK_SAVED_SEARCHES,

  permissions: persisted.permissions ?? MOCK_PERMISSIONS,
  activityLogs: persisted.activityLogs ?? MOCK_ACTIVITY_LOGS,
  notifications:
    Array.isArray(persisted.notifications) &&
    persisted.notifications.every(
      (n) =>
        n &&
        typeof n === 'object' &&
        'loai' in n &&
        'tieuDe' in n &&
        'nguoiNhanId' in n &&
        typeof n.thoiGian === 'string'
    )
      ? persisted.notifications
      : buildSeedNotifications(),
  notificationPreferencesByUser: persisted.notificationPreferencesByUser ?? {},
  notificationToasts: [],
  lastNotificationSignal: 0,
  notificationPopoverOpen: false,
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
  setCreateOrgModalOpen: (open) => set({ createOrgModalOpen: open }),
  setJoinWorkspaceModalOpen: (open) => set({ joinWorkspaceModalOpen: open }),

  setAuthenticatedUser: (user, preferredWorkspaceId) => {
    const state = get();
    // Bảo đảm tài khoản luôn có không gian cá nhân mặc định
    let workspaces = state.workspaces;
    let workspaceMembers = state.workspaceMembers;
    let repositories = state.repositories;
    let folders = state.folders;

    const personalId = user.defaultWorkspaceId ?? getPersonalWorkspaceId(user.id);
    if (user.role !== 'guest' && !workspaces.some((w) => w.id === personalId)) {
      const now = new Date().toISOString();
      const personalWs: Workspace = {
        id: personalId,
        name: `Không gian của ${user.fullName}`,
        type: 'personal',
        ownerId: user.id,
        code: `CN-${user.avatarInitials}`,
        accentColor: 'amber',
        logoInitials: user.avatarInitials,
        createdAt: now,
        storageQuotaMb: PERSONAL_STORAGE_QUOTA_MB,
        maxDocuments: PERSONAL_MAX_DOCUMENTS,
        plan: 'mien_phi',
        defaultRepoVisibility: 'rieng_tu',
        description: 'Không gian làm việc cá nhân riêng tư, chỉ bạn có toàn quyền quản lý và hỏi đáp AI.',
      };
      const personalMember: WorkspaceMember = {
        id: `wm-personal-${user.id}`,
        workspaceId: personalId,
        userId: user.id,
        role: 'owner',
        joinedAt: now,
        status: 'active',
      };
      const personalRepo: Repository = {
        id: getPersonalDefaultRepoId(user.id),
        workspaceId: personalId,
        organizationId: personalId,
        name: 'Tài liệu của tôi',
        code: 'KHO-CN',
        description: 'Kho tài liệu riêng tư mặc định trong không gian cá nhân của bạn.',
        createdById: user.id,
        ownerId: user.id,
        ownerName: user.fullName,
        color: 'amber',
        documentCount: 0,
        storageSizeMb: 0,
        visibility: 'private',
        visibilityMode: 'rieng_tu',
        createdAt: now,
        updatedAt: now,
      };
      const personalFolder: Folder = {
        id: getPersonalDefaultFolderId(user.id),
        workspaceId: personalId,
        repositoryId: personalRepo.id,
        parentId: null,
        name: 'Tài liệu chung',
        createdBy: user.id,
        createdAt: now.slice(0, 10),
      };
      workspaces = [...workspaces, personalWs];
      workspaceMembers = [...workspaceMembers, personalMember];
      repositories = [...repositories, personalRepo];
      folders = [...folders, personalFolder];
    }

    const candidateWsId =
      preferredWorkspaceId ??
      user.activeWorkspaceId ??
      (user.role === 'guest' ? DEMO_ORG_WORKSPACE_ID : personalId);

    const candidateWs = workspaces.find((w) => w.id === candidateWsId) ?? null;
    const hasAccess =
      candidateWs && Boolean(getEffectiveWorkspaceRole(user, candidateWs, workspaceMembers));
    const targetWsId = hasAccess ? candidateWs!.id : personalId;

    const updatedUser: User = {
      ...user,
      defaultWorkspaceId: personalId,
      activeWorkspaceId: targetWsId,
    };

    const existingConv = state.conversations.find(
      (c) => c.workspaceId === targetWsId && (!c.ownerUserId || c.ownerUserId === user.id)
    );

    set((s) => ({
      isAuthenticated: true,
      currentUser: updatedUser,
      lastStaffUserId: updatedUser.role === 'guest' ? s.lastStaffUserId : updatedUser.id,
      users: s.users.some((u) => u.id === updatedUser.id)
        ? s.users.map((u) => (u.id === updatedUser.id ? updatedUser : u))
        : [updatedUser, ...s.users],
      workspaces,
      workspaceMembers,
      repositories,
      folders,
      activeWorkspaceId: targetWsId,
      activeConversationId: existingConv ? existingConv.id : s.activeConversationId,
      workspaceCacheVersion: s.workspaceCacheVersion + 1,
    }));

    get().logActivity('login', 'AI Knowledge Hub', `Đăng nhập thành công (${user.email})`, targetWsId);
  },

  registerUserWithPersonalWorkspace: (rawUser, inviteToken) => {
    const now = new Date().toISOString();
    const personalWsId = getPersonalWorkspaceId(rawUser.id);
    const personalRepoId = getPersonalDefaultRepoId(rawUser.id);
    const personalFolderId = getPersonalDefaultFolderId(rawUser.id);

    const personalWs: Workspace = {
      id: personalWsId,
      name: `Không gian của ${rawUser.fullName}`,
      type: 'personal',
      ownerId: rawUser.id,
      code: `CN-${rawUser.avatarInitials}`,
      accentColor: 'amber',
      logoInitials: rawUser.avatarInitials,
      createdAt: now,
      storageQuotaMb: PERSONAL_STORAGE_QUOTA_MB,
      maxDocuments: PERSONAL_MAX_DOCUMENTS,
      plan: 'mien_phi',
      defaultRepoVisibility: 'rieng_tu',
      description: 'Không gian làm việc cá nhân riêng tư, chỉ bạn có toàn quyền quản lý và hỏi đáp AI.',
    };

    const personalMember: WorkspaceMember = {
      id: `wm-personal-${rawUser.id}`,
      workspaceId: personalWsId,
      userId: rawUser.id,
      role: 'owner',
      joinedAt: now,
      status: 'active',
    };

    const personalRepo: Repository = {
      id: personalRepoId,
      workspaceId: personalWsId,
      organizationId: personalWsId,
      name: 'Tài liệu của tôi',
      code: 'KHO-CN',
      description: 'Kho tài liệu riêng tư mặc định trong không gian cá nhân của bạn.',
      createdById: rawUser.id,
      ownerId: rawUser.id,
      ownerName: rawUser.fullName,
      color: 'amber',
      documentCount: 0,
      storageSizeMb: 0,
      visibility: 'private',
      visibilityMode: 'rieng_tu',
      createdAt: now,
      updatedAt: now,
    };

    const personalFolder: Folder = {
      id: personalFolderId,
      workspaceId: personalWsId,
      repositoryId: personalRepoId,
      parentId: null,
      name: 'Tài liệu chung',
      description: 'Thư mục mặc định cho tài liệu cá nhân',
      createdBy: rawUser.id,
      createdAt: now.slice(0, 10),
    };

    // Kiểm tra lời mời đi kèm (nếu đăng ký từ link mời /moi/:token)
    const state = get();
    const matchedInvite = inviteToken
      ? state.workspaceInvitations.find(
          (inv) =>
            inv.status === 'pending' &&
            (inv.token.toLowerCase() === inviteToken.trim().toLowerCase() || inv.id === inviteToken)
        )
      : undefined;

    const targetWorkspaceId = matchedInvite ? matchedInvite.workspaceId : personalWsId;
    const joinedOrgName = matchedInvite?.workspaceName;

    const newUser: User = {
      ...rawUser,
      role: matchedInvite ? 'viewer' : 'viewer',
      isPlatformAdmin: false,
      defaultWorkspaceId: personalWsId,
      activeWorkspaceId: targetWorkspaceId,
      status: 'active',
    };

    const extraMembers: WorkspaceMember[] = matchedInvite
      ? [
          {
            id: `wm-${matchedInvite.workspaceId}-${newUser.id}`,
            workspaceId: matchedInvite.workspaceId,
            userId: newUser.id,
            role: matchedInvite.role,
            joinedAt: now,
            status: 'active',
          },
        ]
      : [];

    const freshConvId = `conv-${Date.now()}`;
    const freshConv: ChatConversation = {
      id: freshConvId,
      workspaceId: targetWorkspaceId,
      ownerUserId: newUser.id,
      title: 'Phiên hỏi đáp AI Knowledge Hub',
      scopes: [{ id: 'all', type: 'all', label: 'Toàn bộ không gian' }],
      messages: [],
      createdAt: now.slice(0, 16).replace('T', ' '),
      updatedAt: now.slice(0, 16).replace('T', ' '),
    };

    set((s) => ({
      isAuthenticated: true,
      currentUser: newUser,
      lastStaffUserId: newUser.id,
      users: [newUser, ...s.users],
      workspaces: [...s.workspaces, personalWs],
      workspaceMembers: [...s.workspaceMembers, personalMember, ...extraMembers],
      workspaceInvitations: matchedInvite
        ? s.workspaceInvitations.map((inv) =>
            inv.id === matchedInvite.id ? { ...inv, status: 'accepted' as const } : inv
          )
        : s.workspaceInvitations,
      repositories: [personalRepo, ...s.repositories],
      folders: [...s.folders, personalFolder],
      conversations: [freshConv, ...s.conversations],
      activeConversationId: freshConvId,
      activeWorkspaceId: targetWorkspaceId,
      onboardingOpen: !matchedInvite,
      workspaceCacheVersion: s.workspaceCacheVersion + 1,
    }));

    get().logActivity(
      'login',
      personalWs.name,
      `Đăng ký tài khoản mới (${newUser.email}) và khởi tạo Không gian cá nhân + kho "Tài liệu của tôi"`,
      personalWsId
    );
    if (matchedInvite) {
      get().logActivity(
        'workspace_member',
        matchedInvite.workspaceName,
        `${newUser.fullName} đã đăng ký qua liên kết mời và tham gia với vai trò ${matchedInvite.role}`,
        matchedInvite.workspaceId
      );
    }

    return { workspaceId: targetWorkspaceId, joinedOrgName };
  },

  sessionExpiredBanner: null,
  logoutRedirectToLanding: false,

  setSessionExpiredBanner: (message) => set({ sessionExpiredBanner: message }),
  clearLogoutRedirect: () => set({ logoutRedirectToLanding: false }),

  loginAsGuest: () => {
    set((s) => ({
      isAuthenticated: true,
      sessionExpiredBanner: null,
      logoutRedirectToLanding: false,
      currentUser: {
        ...GUEST_USER_TEMPLATE,
        activeWorkspaceId: DEMO_ORG_WORKSPACE_ID,
      },
      activeWorkspaceId: DEMO_ORG_WORKSPACE_ID,
      guestQuota: getGuestDailyQuota(5),
      workspaceCacheVersion: s.workspaceCacheVersion + 1,
    }));
  },

  consumeGuestQuestion: () => {
    const next = incrementGuestDailyQuota(5);
    set({ guestQuota: next });
    return next;
  },

  logout: (options) => {
    const shouldBroadcast = options?.broadcast !== false;
    const isExpired = options?.reason === 'expired';
    const shouldShowToast = options?.showToast !== false && !isExpired;
    const shouldRedirectToLanding = options?.redirectToLanding !== false && !isExpired;

    set((s) => ({
      isAuthenticated: false,
      sessionExpiredBanner: isExpired ? 'Phiên đăng nhập đã hết hạn.' : null,
      logoutRedirectToLanding: shouldRedirectToLanding,
      currentUser: { ...GUEST_USER_TEMPLATE },
      activeWorkspaceId: DEMO_ORG_WORKSPACE_ID,
      activeConversationId: '',
      commandPaletteOpen: false,
      onboardingOpen: false,
      shortcutsOpen: false,
      accessTransparencyDocId: null,
      createOrgModalOpen: false,
      joinWorkspaceModalOpen: false,
      previewTarget: null,
      workspaceCacheVersion: s.workspaceCacheVersion + 1,
    }));

    // Lưu trạng thái đăng xuất ngay lập tức và xóa dữ liệu phiên tạm (giữ lại theme)
    if (typeof window !== 'undefined') {
      try {
        sessionStorage.removeItem('ai-kh-cmdk-recent');
        sessionStorage.removeItem('ai-kh-chat-draft');
      } catch {
        // ignore
      }
      savePersistedState(get());

      if (shouldBroadcast) {
        const ts = Date.now();
        try {
          if (typeof BroadcastChannel !== 'undefined') {
            const ch = new BroadcastChannel(AUTH_BROADCAST_CHANNEL);
            ch.postMessage({ type: 'LOGOUT', ts, reason: options?.reason ?? 'manual' });
            setTimeout(() => {
              try {
                ch.close();
              } catch {
                // ignore
              }
            }, 150);
          }
        } catch {
          // ignore
        }
        try {
          localStorage.setItem(LOGOUT_STORAGE_KEY, JSON.stringify({ ts, reason: options?.reason ?? 'manual' }));
        } catch {
          // ignore
        }
      }
    }

    if (shouldShowToast) {
      get().pushToast({ variant: 'info', title: 'Bạn đã đăng xuất.' }, 3000);
    }
  },

  expireSession: () => {
    get().logout({ broadcast: true, showToast: false, reason: 'expired' });
  },

  switchRole: (role) => {
    const state = get();
    if (role === 'guest') {
      set((s) => ({
        currentUser: { ...GUEST_USER_TEMPLATE, activeWorkspaceId: DEMO_ORG_WORKSPACE_ID },
        activeWorkspaceId: DEMO_ORG_WORKSPACE_ID,
        lastStaffUserId:
          s.currentUser.id !== GUEST_USER_TEMPLATE.id ? s.currentUser.id : s.lastStaffUserId,
        guestQuota: getGuestDailyQuota(5),
        workspaceCacheVersion: s.workspaceCacheVersion + 1,
      }));
      return;
    }

    const baseUser =
      state.currentUser.id === GUEST_USER_TEMPLATE.id
        ? state.users.find((u) => u.id === state.lastStaffUserId) ?? state.users[0]
        : state.currentUser;
    const updated: User = { ...baseUser, role };
    const wsRole = legacyRoleToWorkspaceRole(role);
    const activeWs = state.workspaces.find((w) => w.id === state.activeWorkspaceId);

    set((s) => ({
      currentUser: updated,
      lastStaffUserId: updated.id,
      users: s.users.map((u) => (u.id === updated.id ? updated : u)),
      workspaceMembers:
        activeWs && activeWs.type === 'organization'
          ? s.workspaceMembers.map((m) =>
              m.workspaceId === activeWs.id && m.userId === updated.id ? { ...m, role: wsRole } : m
            )
          : s.workspaceMembers,
      workspaceCacheVersion: s.workspaceCacheVersion + 1,
    }));
  },

  updateCurrentUser: (patch) => {
    const current = get().currentUser;
    if (current.role === 'guest') return;
    const updated = { ...current, ...patch };
    set((state) => ({
      currentUser: updated,
      users: state.users.map((u) => (u.id === current.id ? updated : u)),
    }));
  },

  switchWorkspace: (workspaceId, silent = false) => {
    const state = get();
    const targetWs = state.workspaces.find((w) => w.id === workspaceId);
    if (!targetWs) return false;
    const role = getEffectiveWorkspaceRole(state.currentUser, targetWs, state.workspaceMembers);
    if (!role) return false;

    const existingConv = state.conversations.find(
      (c) =>
        c.workspaceId === workspaceId &&
        (!c.ownerUserId || c.ownerUserId === state.currentUser.id)
    );

    let nextConversations = state.conversations;
    let nextActiveConvId = existingConv?.id ?? '';

    if (!existingConv) {
      const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
      nextActiveConvId = `conv-${Date.now()}`;
      nextConversations = [
        {
          id: nextActiveConvId,
          workspaceId,
          ownerUserId: state.currentUser.id,
          title: 'Phiên hỏi đáp AI Knowledge Hub',
          scopes: [{ id: 'all', type: 'all', label: 'Toàn bộ không gian' }],
          messages: [],
          createdAt: now,
          updatedAt: now,
        },
        ...state.conversations,
      ];
    }

    const updatedUser: User = {
      ...state.currentUser,
      activeWorkspaceId: workspaceId,
    };

    set((s) => ({
      activeWorkspaceId: workspaceId,
      currentUser: updatedUser,
      users: s.users.map((u) => (u.id === updatedUser.id ? updatedUser : u)),
      conversations: nextConversations,
      activeConversationId: nextActiveConvId,
      previewTarget: null,
      workspaceTransitioning: !silent,
      workspaceCacheVersion: s.workspaceCacheVersion + 1,
    }));

    if (!silent) {
      setTimeout(() => {
        set({ workspaceTransitioning: false });
      }, 240);
      get().pushToast({
        variant: 'info',
        title: `Đang làm việc trong: ${targetWs.name}`,
        description:
          targetWs.type === 'personal'
            ? 'Không gian cá nhân riêng tư — toàn quyền quản lý tài liệu của bạn.'
            : 'Dữ liệu, tìm kiếm và trợ lý AI đã được chuyển sang không gian tổ chức này.',
      });
    }

    return true;
  },

  createOrganizationWorkspace: ({ name, orgCategory, accentColor, description }) => {
    const state = get();
    const user = state.currentUser;
    const now = new Date().toISOString();
    const id = `ws-org-${Date.now()}`;
    const cleanName = name.trim();

    const ws: Workspace = {
      id,
      name: cleanName,
      type: 'organization',
      orgCategory,
      ownerId: user.id,
      code: makeCode(cleanName, 'TC'),
      accentColor: accentColor || 'slateink',
      logoInitials: makeInitials(cleanName),
      createdAt: now,
      storageQuotaMb: ORG_STORAGE_QUOTA_MB,
      maxDocuments: ORG_MAX_DOCUMENTS,
      plan: 'to_chuc',
      defaultRepoVisibility: 'ca_kgl',
      description:
        description?.trim() ||
        `Không gian làm việc chung của tổ chức ${cleanName}.`,
    };

    const ownerMember: WorkspaceMember = {
      id: `wm-${id}-${user.id}`,
      workspaceId: id,
      userId: user.id,
      role: 'owner',
      joinedAt: now,
      status: 'active',
    };

    const defaultRepo: Repository = {
      id: `repo-${Date.now()}`,
      workspaceId: id,
      organizationId: id,
      name: 'Kho tài liệu chung',
      code: makeCode(cleanName, 'KHO'),
      description: `Kho văn bản dùng chung mặc định của ${cleanName}.`,
      createdById: user.id,
      ownerId: user.id,
      ownerName: user.fullName,
      color: 'slate',
      documentCount: 0,
      storageSizeMb: 0,
      visibility: 'organization',
      visibilityMode: 'ca_kgl',
      createdAt: now,
      updatedAt: now,
    };

    const defaultFolder: Folder = {
      id: `folder-${Date.now()}`,
      workspaceId: id,
      repositoryId: defaultRepo.id,
      parentId: null,
      name: 'Tài liệu chung',
      createdBy: user.id,
      createdAt: now.slice(0, 10),
    };

    const freshConvId = `conv-${Date.now() + 1}`;
    const freshConv: ChatConversation = {
      id: freshConvId,
      workspaceId: id,
      ownerUserId: user.id,
      title: 'Phiên hỏi đáp AI Knowledge Hub',
      scopes: [{ id: 'all', type: 'all', label: 'Toàn bộ không gian' }],
      messages: [],
      createdAt: now.slice(0, 16).replace('T', ' '),
      updatedAt: now.slice(0, 16).replace('T', ' '),
    };

    const updatedUser: User = { ...user, activeWorkspaceId: id };

    set((s) => ({
      workspaces: [...s.workspaces, ws],
      workspaceMembers: [...s.workspaceMembers, ownerMember],
      repositories: [defaultRepo, ...s.repositories],
      folders: [...s.folders, defaultFolder],
      conversations: [freshConv, ...s.conversations],
      activeConversationId: freshConvId,
      activeWorkspaceId: id,
      currentUser: updatedUser,
      users: s.users.map((u) => (u.id === updatedUser.id ? updatedUser : u)),
      workspaceCacheVersion: s.workspaceCacheVersion + 1,
    }));

    get().logActivity('workspace_member', ws.name, `Khởi tạo tổ chức "${ws.name}" với vai trò Chủ sở hữu`, id);
    return ws;
  },

  updateWorkspace: (workspaceId, patch) => {
    set((s) => ({
      workspaces: s.workspaces.map((w) =>
        w.id === workspaceId
          ? {
              ...w,
              ...patch,
              logoInitials: patch.name ? makeInitials(patch.name) : w.logoInitials,
            }
          : w
      ),
    }));
    const ws = get().workspaces.find((w) => w.id === workspaceId);
    if (ws) {
      get().logActivity('update', ws.name, 'Cập nhật thông tin cấu hình Không gian làm việc', workspaceId);
    }
  },

  deleteOrganizationWorkspace: (workspaceId) => {
    const state = get();
    const ws = state.workspaces.find((w) => w.id === workspaceId);
    if (!ws) return { ok: false, error: 'Không tìm thấy không gian làm việc.' };
    if (ws.type === 'personal') {
      return { ok: false, error: 'Không thể xóa không gian làm việc cá nhân của chính bạn.' };
    }
    const role = getEffectiveWorkspaceRole(state.currentUser, ws, state.workspaceMembers);
    if (role !== 'owner') {
      return { ok: false, error: 'Chỉ Chủ sở hữu mới có quyền xóa tổ chức.' };
    }

    const removedRepoIds = new Set(
      state.repositories.filter((r) => r.workspaceId === workspaceId).map((r) => r.id)
    );
    const removedDocIds = new Set(
      state.documents
        .filter((d) => d.workspaceId === workspaceId || removedRepoIds.has(d.repositoryId))
        .map((d) => d.id)
    );

    const fallbackPersonalId =
      state.currentUser.defaultWorkspaceId ?? getPersonalWorkspaceId(state.currentUser.id);

    set((s) => {
      const nextContents = { ...s.documentContents };
      removedDocIds.forEach((id) => delete nextContents[id]);
      const updatedUser: User = { ...s.currentUser, activeWorkspaceId: fallbackPersonalId };
      return {
        workspaces: s.workspaces.filter((w) => w.id !== workspaceId),
        workspaceMembers: s.workspaceMembers.filter((m) => m.workspaceId !== workspaceId),
        workspaceInvitations: s.workspaceInvitations.filter((inv) => inv.workspaceId !== workspaceId),
        workspaceJoinRequests: s.workspaceJoinRequests.filter((r) => r.workspaceId !== workspaceId),
        repositories: s.repositories.filter((r) => r.workspaceId !== workspaceId),
        folders: s.folders.filter((f) => f.workspaceId !== workspaceId && !removedRepoIds.has(f.repositoryId)),
        documents: s.documents.filter((d) => !removedDocIds.has(d.id)),
        documentContents: nextContents,
        chunks: s.chunks.filter((c) => !removedDocIds.has(c.documentId)),
        conversations: s.conversations.filter((c) => c.workspaceId !== workspaceId),
        notebooks: s.notebooks.filter((n) => n.workspaceId !== workspaceId),
        permissions: s.permissions.filter(
          (p) => p.workspaceId !== workspaceId && !removedRepoIds.has(p.targetId)
        ),
        activeWorkspaceId: fallbackPersonalId,
        currentUser: updatedUser,
        users: s.users.map((u) => (u.id === updatedUser.id ? updatedUser : u)),
        workspaceCacheVersion: s.workspaceCacheVersion + 1,
      };
    });

    get().pushToast({
      variant: 'warning',
      title: `Đã xóa tổ chức "${ws.name}"`,
      description: 'Bạn đã được đưa về Không gian cá nhân của mình.',
    });
    return { ok: true };
  },

  transferWorkspaceOwnership: (workspaceId, newOwnerUserId) => {
    const state = get();
    const ws = state.workspaces.find((w) => w.id === workspaceId);
    if (!ws || ws.type === 'personal') {
      return { ok: false, error: 'Không thể chuyển quyền sở hữu cho không gian cá nhân.' };
    }
    const role = getEffectiveWorkspaceRole(state.currentUser, ws, state.workspaceMembers);
    if (role !== 'owner') {
      return { ok: false, error: 'Chỉ Chủ sở hữu hiện tại mới có thể chuyển giao quyền sở hữu.' };
    }
    const targetMember = state.workspaceMembers.find(
      (m) => m.workspaceId === workspaceId && m.userId === newOwnerUserId && m.status === 'active'
    );
    if (!targetMember) {
      return { ok: false, error: 'Người nhận phải là thành viên đang hoạt động trong tổ chức.' };
    }
    const targetUser = state.users.find((u) => u.id === newOwnerUserId);

    set((s) => ({
      workspaces: s.workspaces.map((w) =>
        w.id === workspaceId ? { ...w, ownerId: newOwnerUserId } : w
      ),
      workspaceMembers: s.workspaceMembers.map((m) => {
        if (m.workspaceId !== workspaceId) return m;
        if (m.userId === state.currentUser.id) return { ...m, role: 'admin' as const };
        if (m.userId === newOwnerUserId) return { ...m, role: 'owner' as const };
        return m;
      }),
      workspaceCacheVersion: s.workspaceCacheVersion + 1,
    }));

    get().logActivity(
      'workspace_member',
      ws.name,
      `Chuyển giao quyền Chủ sở hữu cho ${targetUser?.fullName ?? newOwnerUserId}`,
      workspaceId
    );
    return { ok: true };
  },

  inviteMemberToWorkspace: ({ workspaceId, email, role }) => {
    const state = get();
    const ws = state.workspaces.find((w) => w.id === workspaceId);
    if (!ws || ws.type === 'personal') {
      return { ok: false, error: 'Không gian cá nhân không hỗ trợ mời thành viên tổ chức.' };
    }
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !normalizedEmail.includes('@')) {
      return { ok: false, error: 'Vui lòng nhập địa chỉ email hợp lệ.' };
    }

    const existingUser = state.users.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (existingUser) {
      const alreadyMember = state.workspaceMembers.some(
        (m) =>
          m.workspaceId === workspaceId && m.userId === existingUser.id && m.status === 'active'
      );
      if (alreadyMember) {
        return { ok: false, error: 'Người dùng này đã là thành viên của tổ chức.' };
      }
    }

    const alreadyInvited = state.workspaceInvitations.find(
      (inv) =>
        inv.workspaceId === workspaceId &&
        inv.email.toLowerCase() === normalizedEmail &&
        inv.status === 'pending'
    );
    if (alreadyInvited) {
      return { ok: false, error: 'Email này đã có lời mời đang chờ phản hồi.' };
    }

    const now = new Date();
    const expires = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const invitation: WorkspaceInvitation = {
      id: `inv-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      workspaceId,
      workspaceName: ws.name,
      email: normalizedEmail,
      role: role === 'owner' ? 'admin' : role,
      token: makeInviteToken(),
      expiresAt: expires.toISOString(),
      status: 'pending',
      invitedById: state.currentUser.id,
      invitedByName: state.currentUser.fullName,
      createdAt: now.toISOString(),
    };

    set((s) => ({
      workspaceInvitations: [invitation, ...s.workspaceInvitations],
    }));

    get().logActivity(
      'workspace_invite',
      ws.name,
      `Gửi lời mời tới ${normalizedEmail} với vai trò ${invitation.role} (Mã: ${invitation.token})`,
      workspaceId
    );

    if (existingUser) {
      const roleLabel =
        invitation.role === 'admin'
          ? 'Quản trị'
          : invitation.role === 'editor'
            ? 'Biên tập viên'
            : 'Thành viên';
      get().pushNotification(
        {
          loai: 'loi_moi',
          tieuDe: `Lời mời tham gia ${ws.name}`,
          moTa: `${state.currentUser.fullName} mời bạn tham gia tổ chức với vai trò ${roleLabel}.`,
          kgId: workspaceId,
          doiTuong: { type: 'invitation', id: invitation.id },
          nguoiNhanId: existingUser.id,
          trangThaiHanhDong: 'cho',
        },
        { showToast: existingUser.id === state.currentUser.id }
      );
    }
    return { ok: true, invitation };
  },

  acceptWorkspaceInvitation: (inviteIdOrToken) => {
    const state = get();
    const key = inviteIdOrToken.trim().toLowerCase();
    const invite = state.workspaceInvitations.find(
      (inv) =>
        inv.status === 'pending' &&
        (inv.id.toLowerCase() === key || inv.token.toLowerCase() === key)
    );
    if (!invite) {
      return { ok: false, error: 'Mã mời không hợp lệ hoặc đã được sử dụng / hết hạn.' };
    }
    if (new Date(invite.expiresAt).getTime() < Date.now()) {
      set((s) => ({
        workspaceInvitations: s.workspaceInvitations.map((i) =>
          i.id === invite.id ? { ...i, status: 'expired' as const } : i
        ),
      }));
      return { ok: false, error: 'Lời mời này đã hết hạn.' };
    }

    const user = state.currentUser;
    if (user.role === 'guest') {
      return { ok: false, error: 'Vui lòng đăng nhập tài khoản để tham gia tổ chức.' };
    }

    const existingMembership = state.workspaceMembers.find(
      (m) => m.workspaceId === invite.workspaceId && m.userId === user.id
    );
    const now = new Date().toISOString();

    set((s) => ({
      workspaceMembers: existingMembership
        ? s.workspaceMembers.map((m) =>
            m.id === existingMembership.id
              ? { ...m, role: invite.role, status: 'active' as const }
              : m
          )
        : [
            ...s.workspaceMembers,
            {
              id: `wm-${invite.workspaceId}-${user.id}`,
              workspaceId: invite.workspaceId,
              userId: user.id,
              role: invite.role,
              joinedAt: now,
              status: 'active',
            },
          ],
      workspaceInvitations: s.workspaceInvitations.map((i) =>
        i.id === invite.id ? { ...i, status: 'accepted' as const } : i
      ),
      workspaceCacheVersion: s.workspaceCacheVersion + 1,
    }));

    get().logActivity(
      'workspace_member',
      invite.workspaceName,
      `${user.fullName} chấp nhận lời mời và tham gia với vai trò ${invite.role}`,
      invite.workspaceId
    );
    return { ok: true, workspaceId: invite.workspaceId, workspaceName: invite.workspaceName };
  },

  declineWorkspaceInvitation: (inviteId) => {
    set((s) => ({
      workspaceInvitations: s.workspaceInvitations.map((inv) =>
        inv.id === inviteId ? { ...inv, status: 'declined' as const } : inv
      ),
    }));
  },

  revokeWorkspaceInvitation: (inviteId) => {
    set((s) => ({
      workspaceInvitations: s.workspaceInvitations.filter((inv) => inv.id !== inviteId),
    }));
  },

  updateWorkspaceMemberRole: (workspaceId, userId, role) => {
    const state = get();
    const ws = state.workspaces.find((w) => w.id === workspaceId);
    const targetUser = state.users.find((u) => u.id === userId);
    if (!ws || ws.type === 'personal') return;
    set((s) => ({
      workspaceMembers: s.workspaceMembers.map((m) =>
        m.workspaceId === workspaceId && m.userId === userId ? { ...m, role } : m
      ),
      workspaceCacheVersion: s.workspaceCacheVersion + 1,
    }));
    get().logActivity(
      'workspace_member',
      targetUser?.fullName ?? userId,
      `Đổi vai trò trong "${ws.name}" thành ${role}`,
      workspaceId
    );

    if (targetUser) {
      const roleLabel =
        role === 'owner'
          ? 'Chủ sở hữu'
          : role === 'admin'
            ? 'Quản trị'
            : role === 'editor'
              ? 'Biên tập viên'
              : 'Thành viên';
      get().pushNotification(
        {
          loai: 'doi_vai_tro',
          tieuDe: `Vai trò trong ${ws.name} đã thay đổi`,
          moTa: `${state.currentUser.fullName} vừa cập nhật vai trò của bạn thành ${roleLabel}.`,
          kgId: workspaceId,
          doiTuong: { type: 'workspace', id: workspaceId },
          nguoiNhanId: targetUser.id,
        },
        { showToast: targetUser.id === state.currentUser.id }
      );
    }
  },

  removeWorkspaceMember: (workspaceId, userId) => {
    const state = get();
    const ws = state.workspaces.find((w) => w.id === workspaceId);
    if (!ws || ws.type === 'personal' || ws.ownerId === userId) return;
    const targetUser = state.users.find((u) => u.id === userId);
    set((s) => ({
      workspaceMembers: s.workspaceMembers.filter(
        (m) => !(m.workspaceId === workspaceId && m.userId === userId)
      ),
      workspaceCacheVersion: s.workspaceCacheVersion + 1,
    }));
    get().logActivity(
      'workspace_member',
      targetUser?.fullName ?? userId,
      `Gỡ thành viên khỏi tổ chức "${ws.name}"`,
      workspaceId
    );
  },

  leaveOrganizationWorkspace: (workspaceId) => {
    const state = get();
    const ws = state.workspaces.find((w) => w.id === workspaceId);
    if (!ws) return { ok: false, error: 'Không tìm thấy không gian làm việc.' };
    if (ws.type === 'personal') {
      return { ok: false, error: 'Không thể rời khỏi Không gian cá nhân của chính mình.' };
    }
    const role = getEffectiveWorkspaceRole(state.currentUser, ws, state.workspaceMembers);
    if (role === 'owner') {
      return {
        ok: false,
        error:
          'Bạn đang là Chủ sở hữu của tổ chức này. Hãy chuyển giao quyền Chủ sở hữu cho thành viên khác trước khi rời tổ chức.',
      };
    }

    const fallbackId =
      state.currentUser.defaultWorkspaceId ?? getPersonalWorkspaceId(state.currentUser.id);

    set((s) => {
      const nextActive = s.activeWorkspaceId === workspaceId ? fallbackId : s.activeWorkspaceId;
      const updatedUser: User = { ...s.currentUser, activeWorkspaceId: nextActive };
      return {
        workspaceMembers: s.workspaceMembers.filter(
          (m) => !(m.workspaceId === workspaceId && m.userId === s.currentUser.id)
        ),
        activeWorkspaceId: nextActive,
        currentUser: updatedUser,
        users: s.users.map((u) => (u.id === updatedUser.id ? updatedUser : u)),
        workspaceCacheVersion: s.workspaceCacheVersion + 1,
      };
    });

    get().logActivity(
      'workspace_member',
      ws.name,
      `${state.currentUser.fullName} đã rời tổ chức (tài liệu đã tải lên vẫn thuộc quyền quản lý của tổ chức)`,
      workspaceId
    );
    return { ok: true };
  },

  requestJoinWorkspace: (workspaceId) => {
    const state = get();
    const ws = state.workspaces.find((w) => w.id === workspaceId);
    if (!ws || ws.type === 'personal') {
      return { ok: false, error: 'Không thể gửi yêu cầu tham gia không gian cá nhân riêng tư.' };
    }
    const user = state.currentUser;
    if (user.role === 'guest') {
      return { ok: false, error: 'Vui lòng đăng nhập để gửi yêu cầu tham gia.' };
    }
    const alreadyPending = state.workspaceJoinRequests.some(
      (r) => r.workspaceId === workspaceId && r.userId === user.id && r.status === 'pending'
    );
    if (alreadyPending) {
      return { ok: false, error: 'Bạn đã gửi yêu cầu tham gia tổ chức này và đang chờ duyệt.' };
    }
    const req: WorkspaceJoinRequest = {
      id: `jreq-${Date.now()}`,
      workspaceId,
      userId: user.id,
      userName: user.fullName,
      userEmail: user.email,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    set((s) => ({ workspaceJoinRequests: [req, ...s.workspaceJoinRequests] }));

    const wsAdmins = state.workspaceMembers.filter(
      (m) =>
        m.workspaceId === workspaceId &&
        m.status === 'active' &&
        (m.role === 'owner' || m.role === 'admin')
    );
    wsAdmins.forEach((admin) => {
      get().pushNotification(
        {
          loai: 'he_thong',
          tieuDe: `Yêu cầu tham gia ${ws.name}`,
          moTa: `${user.fullName} (${user.email}) xin tham gia không gian làm việc của bạn.`,
          kgId: workspaceId,
          doiTuong: { type: 'join_request', id: req.id },
          nguoiNhanId: admin.userId,
          trangThaiHanhDong: 'cho',
          adminOnly: true,
        },
        { showToast: admin.userId === state.currentUser.id }
      );
    });
    return { ok: true };
  },

  resolveJoinRequest: (requestId, approve) => {
    const state = get();
    const req = state.workspaceJoinRequests.find((r) => r.id === requestId);
    if (!req) return;
    const now = new Date().toISOString();
    set((s) => ({
      workspaceJoinRequests: s.workspaceJoinRequests.map((r) =>
        r.id === requestId ? { ...r, status: approve ? ('approved' as const) : ('rejected' as const) } : r
      ),
      workspaceMembers: approve
        ? [
            ...s.workspaceMembers,
            {
              id: `wm-${req.workspaceId}-${req.userId}`,
              workspaceId: req.workspaceId,
              userId: req.userId,
              role: 'member',
              joinedAt: now,
              status: 'active',
            },
          ]
        : s.workspaceMembers,
      workspaceCacheVersion: s.workspaceCacheVersion + 1,
    }));
  },

  sharePrivateRepository: ({ repoId, email, canEdit }) => {
    const state = get();
    const repo = state.repositories.find((r) => r.id === repoId);
    if (!repo) return { ok: false, error: 'Không tìm thấy kho tài liệu.' };
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !normalizedEmail.includes('@')) {
      return { ok: false, error: 'Vui lòng nhập email người nhận hợp lệ.' };
    }
    if (normalizedEmail === state.currentUser.email.toLowerCase()) {
      return { ok: false, error: 'Bạn đã là chủ sở hữu của kho tài liệu này.' };
    }

    const recipient = state.users.find((u) => u.email.toLowerCase() === normalizedEmail);
    const existingPerm = state.permissions.find(
      (p) =>
        p.targetType === 'repository' &&
        p.targetId === repoId &&
        p.subjectType === 'user' &&
        (p.subjectEmail?.toLowerCase() === normalizedEmail ||
          (recipient && p.subjectId === recipient.id))
    );

    const today = new Date().toISOString().slice(0, 10);

    set((s) => ({
      repositories: s.repositories.map((r) =>
        r.id === repoId
          ? { ...r, visibility: 'restricted', visibilityMode: 'chia_se_chon_loc', updatedAt: new Date().toISOString() }
          : r
      ),
      permissions: existingPerm
        ? s.permissions.map((p) =>
            p.id === existingPerm.id
              ? { ...p, canView: true, canEdit, updatedAt: today }
              : p
          )
        : [
            {
              id: `perm-share-${Date.now()}`,
              workspaceId: repo.workspaceId,
              targetType: 'repository',
              targetId: repo.id,
              targetName: repo.name,
              subjectType: 'user',
              subjectId: recipient?.id ?? `email:${normalizedEmail}`,
              subjectEmail: normalizedEmail,
              subjectName: recipient ? `${recipient.fullName} (${recipient.email})` : normalizedEmail,
              canView: true,
              canEdit,
              canDelete: false,
              canShare: false,
              updatedAt: today,
            },
            ...s.permissions,
          ],
      workspaceCacheVersion: s.workspaceCacheVersion + 1,
    }));

    get().logActivity(
      'permission',
      repo.name,
      `Chia sẻ kho riêng "${repo.name}" cho ${normalizedEmail} (${canEdit ? 'Chỉnh sửa' : 'Chỉ xem'})`,
      repo.workspaceId
    );

    if (recipient) {
      get().pushNotification(
        {
          loai: 'chia_se_kho',
          tieuDe: `Được chia sẻ kho "${repo.name}"`,
          moTa: `${state.currentUser.fullName} đã chia sẻ kho riêng "${repo.name}" cho bạn (${canEdit ? 'quyền chỉnh sửa' : 'quyền chỉ xem'}).`,
          kgId: repo.workspaceId,
          doiTuong: { type: 'repository', id: repo.id },
          nguoiNhanId: recipient.id,
        },
        { showToast: recipient.id === state.currentUser.id }
      );
    }
    return { ok: true };
  },

  revokeRepositoryShare: (permId) => {
    const perm = get().permissions.find((p) => p.id === permId);
    set((s) => ({
      permissions: s.permissions.filter((p) => p.id !== permId),
      workspaceCacheVersion: s.workspaceCacheVersion + 1,
    }));
    if (perm) {
      get().logActivity(
        'permission',
        perm.targetName,
        `Thu hồi quyền chia sẻ kho "${perm.targetName}" của ${perm.subjectName}`,
        perm.workspaceId
      );
    }
  },

  transferRepository: ({ repoId, targetWorkspaceId, mode }) => {
    const state = get();
    const repo = state.repositories.find((r) => r.id === repoId);
    if (!repo) return { ok: false, error: 'Không tìm thấy kho tài liệu.' };
    if (repo.workspaceId === targetWorkspaceId) {
      return { ok: false, error: 'Kho đã nằm trong không gian đích.' };
    }

    const sourceWs = state.workspaces.find((w) => w.id === repo.workspaceId);
    const targetWs = state.workspaces.find((w) => w.id === targetWorkspaceId);
    if (!sourceWs || !targetWs) {
      return { ok: false, error: 'Không gian nguồn hoặc đích không tồn tại.' };
    }

    const srcRole = getEffectiveWorkspaceRole(state.currentUser, sourceWs, state.workspaceMembers);
    const dstRole = getEffectiveWorkspaceRole(state.currentUser, targetWs, state.workspaceMembers);
    const srcCaps = getWorkspaceCapabilities(sourceWs, srcRole, state.currentUser.isPlatformAdmin);
    const dstCaps = getWorkspaceCapabilities(targetWs, dstRole, state.currentUser.isPlatformAdmin);

    if (!srcCaps.canCreateRepoOrFolder || !dstCaps.canCreateRepoOrFolder) {
      return {
        ok: false,
        error: 'Bạn cần có quyền ghi (Chủ sở hữu / Quản trị / Biên tập viên) ở cả hai không gian.',
      };
    }

    const now = new Date().toISOString();
    const targetVisibilityMode: RepositoryVisibilityMode =
      targetWs.type === 'personal' ? 'rieng_tu' : targetWs.defaultRepoVisibility ?? 'ca_kgl';
    const targetVisibility =
      targetVisibilityMode === 'rieng_tu'
        ? 'private'
        : targetVisibilityMode === 'chia_se_chon_loc'
          ? 'restricted'
          : 'organization';

    if (mode === 'move') {
      const repoDocIds = new Set(
        state.documents.filter((d) => d.repositoryId === repoId).map((d) => d.id)
      );
      set((s) => ({
        repositories: s.repositories.map((r) =>
          r.id === repoId
            ? {
                ...r,
                workspaceId: targetWorkspaceId,
                organizationId: targetWorkspaceId,
                visibility: targetVisibility,
                visibilityMode: targetVisibilityMode,
                updatedAt: now,
              }
            : r
        ),
        folders: s.folders.map((f) =>
          f.repositoryId === repoId ? { ...f, workspaceId: targetWorkspaceId } : f
        ),
        documents: s.documents.map((d) =>
          d.repositoryId === repoId
            ? {
                ...d,
                workspaceId: targetWorkspaceId,
                accessLevel: targetWs.type === 'organization' ? 'public_org' : 'confidential',
                updatedAt: now.slice(0, 10),
              }
            : d
        ),
        chunks: s.chunks.map((c) =>
          repoDocIds.has(c.documentId) ? { ...c, workspaceId: targetWorkspaceId } : c
        ),
        // Gỡ bỏ các quy tắc chia sẻ cũ không còn tương thích
        permissions: s.permissions.filter((p) => p.targetId !== repoId),
        workspaceCacheVersion: s.workspaceCacheVersion + 1,
      }));

      get().logActivity(
        'workspace_transfer',
        repo.name,
        `Chuyển kho "${repo.name}" (${repoDocIds.size} tài liệu) từ "${sourceWs.name}" sang "${targetWs.name}"`,
        targetWorkspaceId
      );
      return { ok: true, newRepoId: repoId };
    }

    // mode === 'copy'
    const stamp = Date.now();
    const newRepoId = `repo-copy-${stamp}`;
    const folderIdMap = new Map<string, string>();
    const sourceFolders = state.folders.filter((f) => f.repositoryId === repoId);
    sourceFolders.forEach((f, idx) => {
      folderIdMap.set(f.id, `folder-copy-${stamp}-${idx}`);
    });

    const clonedFolders: Folder[] = sourceFolders.map((f) => ({
      ...f,
      id: folderIdMap.get(f.id)!,
      workspaceId: targetWorkspaceId,
      repositoryId: newRepoId,
      parentId: f.parentId ? folderIdMap.get(f.parentId) ?? null : null,
    }));

    const sourceDocs = state.documents.filter((d) => d.repositoryId === repoId);
    const docIdMap = new Map<string, string>();
    sourceDocs.forEach((d, idx) => {
      docIdMap.set(d.id, `doc-copy-${stamp}-${idx}`);
    });

    const clonedDocs: Document[] = sourceDocs.map((d) => ({
      ...d,
      id: docIdMap.get(d.id)!,
      workspaceId: targetWorkspaceId,
      repositoryId: newRepoId,
      folderId: folderIdMap.get(d.folderId) ?? d.folderId,
      accessLevel: targetWs.type === 'organization' ? 'public_org' : 'confidential',
      updatedAt: now.slice(0, 10),
    }));

    const clonedContents: Record<string, DocumentContent> = {};
    sourceDocs.forEach((d) => {
      const orig = state.documentContents[d.id];
      const newId = docIdMap.get(d.id)!;
      if (orig) {
        clonedContents[newId] = { ...orig, id: `content-${newId}`, documentId: newId };
      }
    });

    const clonedChunks: Chunk[] = state.chunks
      .filter((c) => docIdMap.has(c.documentId))
      .map((c, idx) => ({
        ...c,
        id: `chunk-copy-${stamp}-${idx}`,
        workspaceId: targetWorkspaceId,
        documentId: docIdMap.get(c.documentId)!,
      }));

    const clonedRepo: Repository = {
      ...repo,
      id: newRepoId,
      workspaceId: targetWorkspaceId,
      organizationId: targetWorkspaceId,
      name: `${repo.name} (Bản sao)`,
      visibility: targetVisibility,
      visibilityMode: targetVisibilityMode,
      createdAt: now,
      updatedAt: now,
    };

    set((s) => ({
      repositories: [clonedRepo, ...s.repositories],
      folders: [...s.folders, ...clonedFolders],
      documents: [...clonedDocs, ...s.documents],
      documentContents: { ...s.documentContents, ...clonedContents },
      chunks: [...clonedChunks, ...s.chunks],
      workspaceCacheVersion: s.workspaceCacheVersion + 1,
    }));

    get().logActivity(
      'workspace_transfer',
      clonedRepo.name,
      `Sao chép kho "${repo.name}" (${clonedDocs.length} tài liệu) từ "${sourceWs.name}" sang "${targetWs.name}"`,
      targetWorkspaceId
    );
    return { ok: true, newRepoId };
  },

  addRepository: (repo) => {
    const wsId = repo.workspaceId || get().activeWorkspaceId;
    const ws = get().workspaces.find((w) => w.id === wsId);
    const defaultMode: RepositoryVisibilityMode =
      repo.visibilityMode ??
      (ws?.type === 'personal' ? 'rieng_tu' : ws?.defaultRepoVisibility ?? 'ca_kgl');
    const enriched: Repository = {
      ...repo,
      workspaceId: wsId,
      createdById: repo.createdById ?? get().currentUser.id,
      visibilityMode: defaultMode,
      visibility:
        defaultMode === 'rieng_tu'
          ? 'private'
          : defaultMode === 'chia_se_chon_loc'
            ? 'restricted'
            : 'organization',
    };
    set((state) => ({ repositories: [enriched, ...state.repositories] }));
    get().logActivity('upload', enriched.name, `Tạo kho tài liệu mới (${enriched.code})`, wsId);
  },

  renameRepository: (repoId, name, description) => {
    set((state) => ({
      repositories: state.repositories.map((r) =>
        r.id === repoId
          ? {
              ...r,
              name: name.trim(),
              description: description ?? r.description,
              updatedAt: new Date().toISOString(),
            }
          : r
      ),
    }));
  },

  updateRepositoryVisibility: (repoId, mode) => {
    set((state) => ({
      repositories: state.repositories.map((r) =>
        r.id === repoId
          ? {
              ...r,
              visibilityMode: mode,
              visibility:
                mode === 'rieng_tu'
                  ? 'private'
                  : mode === 'chia_se_chon_loc'
                    ? 'restricted'
                    : 'organization',
              updatedAt: new Date().toISOString(),
            }
          : r
      ),
      workspaceCacheVersion: state.workspaceCacheVersion + 1,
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
      get().logActivity(
        'delete',
        target.name,
        'Xóa kho tài liệu, thư mục con và toàn bộ chỉ mục liên quan',
        target.workspaceId
      );
    }
  },

  addFolder: (folder) => {
    const repo = get().repositories.find((r) => r.id === folder.repositoryId);
    const wsId = folder.workspaceId || repo?.workspaceId || get().activeWorkspaceId;
    set((state) => ({ folders: [...state.folders, { ...folder, workspaceId: wsId }] }));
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
    const repo = get().repositories.find((r) => r.id === doc.repositoryId);
    const wsId = doc.workspaceId || repo?.workspaceId || get().activeWorkspaceId;
    const enriched: Document = {
      ...doc,
      workspaceId: wsId,
      legalStatus: doc.legalStatus ?? 'effective',
      accessLevel: doc.accessLevel ?? 'public_org',
      relations: doc.relations ?? [],
    };
    const scopedChunks = newChunks.map((c) => ({ ...c, workspaceId: wsId }));

    set((state) => ({
      documents: [enriched, ...state.documents],
      documentContents: { ...state.documentContents, [enriched.id]: content },
      chunks: [...scopedChunks, ...state.chunks],
      workspaceCacheVersion: state.workspaceCacheVersion + 1,
    }));

    const uploader = get().currentUser;
    if (uploader.role !== 'guest') {
      get().pushNotification(
        {
          loai: enriched.status === 'error' ? 'xu_ly_loi' : 'xu_ly_xong',
          tieuDe:
            enriched.status === 'completed'
              ? 'Xử lý AI tài liệu hoàn tất'
              : enriched.status === 'error'
                ? 'Tài liệu xử lý lỗi cần kiểm tra'
                : 'Đã tiếp nhận và lập chỉ mục tài liệu',
          moTa:
            enriched.status === 'completed'
              ? `"${enriched.title}" đã trích xuất xong ${scopedChunks.length} đoạn và sẵn sàng hỏi đáp AI.`
              : enriched.status === 'error'
                ? `"${enriched.title}" gặp sự cố khi đọc nội dung, hãy kiểm tra trong hàng đợi.`
                : `"${enriched.title}" đã vào hàng đợi xử lý 8 bước của hệ thống.`,
          kgId: wsId,
          doiTuong: { type: 'document', id: enriched.id, secondaryId: enriched.repositoryId },
          nguoiNhanId: uploader.id,
          trangThaiHanhDong: enriched.status === 'error' ? 'cho' : undefined,
        },
        { showToast: true }
      );
    }

    get().logActivity(
      'upload',
      enriched.title,
      `Tải lên tệp ${enriched.fileName} (${Math.round(enriched.sizeKb)} KB)`,
      wsId
    );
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
    const wsId = updatedDoc.workspaceId ?? get().activeWorkspaceId;
    set((state) => ({
      documents: state.documents.map((d) =>
        d.id === documentId ? { ...updatedDoc, workspaceId: wsId } : d
      ),
      documentContents: nextContent
        ? { ...state.documentContents, [documentId]: nextContent }
        : state.documentContents,
      chunks: nextChunks
        ? [
            ...nextChunks.map((c) => ({ ...c, workspaceId: wsId })),
            ...state.chunks.filter((c) => c.documentId !== documentId),
          ]
        : state.chunks,
    }));
    get().logActivity(
      'update',
      updatedDoc.title,
      `Cập nhật phiên bản ${updatedDoc.version} (${updatedDoc.fileName})`,
      wsId
    );
    const actor = get().currentUser;
    if (actor.role !== 'guest') {
      get().pushNotification(
        {
          loai: 'cap_nhat_phien_ban',
          tieuDe: `Cập nhật phiên bản ${updatedDoc.version}`,
          moTa: `${actor.fullName} vừa cập nhật "${updatedDoc.title}" và tái lập chỉ mục tìm kiếm.`,
          kgId: wsId,
          doiTuong: { type: 'document', id: updatedDoc.id, secondaryId: updatedDoc.repositoryId },
          nguoiNhanId: actor.id,
        },
        { showToast: true }
      );
    }
  },

  deleteDocuments: (documentIds) => {
    const idSet = new Set(documentIds);
    const targets = get().documents.filter((d) => idSet.has(d.id));
    const names = targets.map((d) => d.title);
    const wsId = targets[0]?.workspaceId ?? get().activeWorkspaceId;
    set((state) => {
      const nextContents = { ...state.documentContents };
      idSet.forEach((id) => {
        delete nextContents[id];
      });
      return {
        documents: state.documents.filter((d) => !idSet.has(d.id)),
        documentContents: nextContents,
        chunks: state.chunks.filter((c) => !idSet.has(c.documentId)),
        previewTarget:
          state.previewTarget && idSet.has(state.previewTarget.documentId)
            ? null
            : state.previewTarget,
      };
    });
    if (names.length > 0) {
      get().logActivity(
        'delete',
        names.length === 1 ? names[0] : `${names.length} tài liệu`,
        'Xóa tài liệu và dọn dẹp chỉ mục vector tương ứng',
        wsId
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

        if (
          targetIdx >= 0 &&
          targetIdx < doc.pipelineSteps.length &&
          doc.pipelineSteps[targetIdx].status === 'skipped'
        ) {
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

        const progress = Math.min(
          95,
          Math.round(((targetIdx + 0.5) / doc.pipelineSteps.length) * 100)
        );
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

    const finishedDoc = get().documents.find((d) => d.id === documentId && d.status === 'completed');
    if (finishedDoc && finishedDoc.id !== 'doc-dt-11' && get().currentUser.role !== 'guest') {
      const wsId = finishedDoc.workspaceId ?? get().activeWorkspaceId;
      get().pushNotification(
        {
          loai: 'xu_ly_xong',
          tieuDe: 'Xử lý AI hoàn tất',
          moTa: `"${finishedDoc.title}" đã hoàn tất cả 8 bước xử lý và sẵn sàng tra cứu.`,
          kgId: wsId,
          doiTuong: { type: 'document', id: finishedDoc.id, secondaryId: finishedDoc.repositoryId },
          nguoiNhanId: get().currentUser.id,
        },
        { showToast: true }
      );
    }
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
      notifications: state.notifications.map((n) =>
        n.loai === 'xu_ly_loi' && n.doiTuong?.id === documentId
          ? { ...n, daDoc: true, trangThaiHanhDong: 'da_chap_nhan' as const }
          : n
      ),
    }));
    get().logActivity(
      'retry_pipeline',
      target.title,
      'Khởi chạy lại pipeline xử lý AI (chế độ OCR tăng cường)',
      target.workspaceId
    );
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
        : `Lưu bản nháp hiệu đính OCR (${blocks.filter((b) => b.verified).length}/${blocks.length} vùng)`,
      target.workspaceId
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

  createConversation: (initialScopes, workspaceIdOverride) => {
    const id = `conv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const wsId = workspaceIdOverride ?? get().activeWorkspaceId;
    const newConv: ChatConversation = {
      id,
      workspaceId: wsId,
      ownerUserId: get().currentUser.id,
      title: 'Phiên hỏi đáp AI Knowledge Hub',
      scopes: initialScopes ?? [{ id: 'all', type: 'all', label: 'Toàn bộ không gian' }],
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
      const wsId = state.activeWorkspaceId;
      const remaining = state.conversations.filter((c) => c.id !== conversationId);
      const remainingInWs = remaining.filter((c) => c.workspaceId === wsId);
      if (remainingInWs.length === 0) {
        const freshId = `conv-${Date.now()}`;
        const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
        return {
          conversations: [
            {
              id: freshId,
              workspaceId: wsId,
              ownerUserId: state.currentUser.id,
              title: 'Phiên hỏi đáp AI Knowledge Hub',
              scopes: [{ id: 'all', type: 'all', label: 'Toàn bộ không gian' }],
              messages: [],
              createdAt: now,
              updatedAt: now,
            },
            ...remaining,
          ],
          activeConversationId: freshId,
        };
      }
      return {
        conversations: remaining,
        activeConversationId:
          state.activeConversationId === conversationId
            ? remainingInWs[0].id
            : state.activeConversationId,
      };
    });
  },

  setConversationScopes: (conversationId, scopes) => {
    const normalized =
      scopes.length > 0 ? scopes : [{ id: 'all', type: 'all' as const, label: 'Toàn bộ không gian' }];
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
    const wsId = entry.workspaceId ?? get().activeWorkspaceId;
    const enriched: QueryHistory = { ...entry, workspaceId: wsId };
    set((state) => ({ queryHistory: [enriched, ...state.queryHistory] }));
    get().logActivity(
      'query',
      `Hỏi đáp AI — ${enriched.scopeLabel}`,
      `Câu hỏi: "${enriched.question}" (${enriched.notFound ? 'Không đủ căn cứ' : `${enriched.sources.length} nguồn`})`,
      wsId
    );
  },

  createNotebook: (title, description, documentIds, color = '#0F5E4D') => {
    const id = `nb-${Date.now()}`;
    const today = new Date().toISOString().slice(0, 10);
    const wsId = get().activeWorkspaceId;
    const nb: Notebook = {
      id,
      workspaceId: wsId,
      ownerUserId: get().currentUser.id,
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
    get().logActivity('upload', nb.title, `Tạo Sổ tay tri thức với ${documentIds.length} tài liệu`, wsId);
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
    get().logActivity('permission', user.fullName, `Thêm tài khoản người dùng (${user.email})`);
  },

  approveUser: (userId) => {
    const target = get().users.find((u) => u.id === userId);
    if (!target) return;
    set((state) => ({
      users: state.users.map((u) => (u.id === userId ? { ...u, status: 'active' } : u)),
      workspaceMembers: state.workspaceMembers.map((m) =>
        m.userId === userId && m.status === 'pending' ? { ...m, status: 'active' } : m
      ),
    }));
    get().logActivity('permission', target.fullName, `Phê duyệt kích hoạt tài khoản (${target.email})`);
    get().pushToast({
      variant: 'success',
      title: 'Đã duyệt tài khoản',
      description: `${target.fullName} đã được kích hoạt vào hệ thống.`,
    });
  },

  updateUserRole: (userId, role) => {
    const target = get().users.find((u) => u.id === userId);
    set((state) => ({
      users: state.users.map((u) =>
        u.id === userId ? { ...u, role, isPlatformAdmin: role === 'system_admin' } : u
      ),
      currentUser:
        state.currentUser.id === userId
          ? { ...state.currentUser, role, isPlatformAdmin: role === 'system_admin' }
          : state.currentUser,
    }));
    if (target) {
      get().logActivity('permission', target.fullName, `Thay đổi vai trò nền tảng thành ${role}`);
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
      workspaceMembers: state.workspaceMembers.filter((m) => m.userId !== userId),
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
      workspaceCacheVersion: state.workspaceCacheVersion + 1,
    }));
  },

  addPermissionRule: (perm) => {
    const wsId = perm.workspaceId ?? get().activeWorkspaceId;
    set((state) => ({
      permissions: [{ ...perm, workspaceId: wsId }, ...state.permissions],
      workspaceCacheVersion: state.workspaceCacheVersion + 1,
    }));
    get().logActivity('permission', perm.targetName, `Cấp quyền cho ${perm.subjectName}`, wsId);
  },

  deletePermissionRule: (permId) => {
    set((state) => ({
      permissions: state.permissions.filter((p) => p.id !== permId),
      workspaceCacheVersion: state.workspaceCacheVersion + 1,
    }));
  },

  updateSystemSettings: (settings) => {
    set({ systemSettings: settings });
    get().logActivity(
      'update',
      'Cài đặt hệ thống AI',
      `Cập nhật mô hình ${settings.aiModelProvider}, OCR: ${settings.enableOcr ? 'Bật' : 'Tắt'}`
    );
  },

  resetDemoData: () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem('ai-kh-state-v1');
    } catch {
      // ignore
    }
    set({
      isAuthenticated: true,
      currentUser: MOCK_USERS[0],
      lastStaffUserId: MOCK_USERS[0].id,
      activeWorkspaceId: DEMO_ORG_WORKSPACE_ID,
      users: MOCK_USERS,
      workspaces: MOCK_WORKSPACES,
      workspaceMembers: MOCK_WORKSPACE_MEMBERS,
      workspaceInvitations: MOCK_WORKSPACE_INVITATIONS,
      workspaceJoinRequests: [],
      repositories: MOCK_REPOSITORIES,
      folders: MOCK_FOLDERS,
      documents: SEED_DOCUMENTS,
      documentContents: SEED_DOCUMENT_CONTENTS,
      chunks: SEED_CHUNKS,
      conversations: SEED_CONVERSATIONS,
      activeConversationId: SEED_CONVERSATIONS[0].id,
      notebooks: SEED_NOTEBOOKS,
      evalRuns: INITIAL_EVAL_RUNS,
      queryHistory: SEED_QUERY_HISTORY,
      searchHistory: [
        'Quy định về việc đánh giá kết quả học tập của sinh viên',
        'Điều kiện nâng lương trước thời hạn',
        'Mức thưởng bài báo quốc tế Q1',
        'Kế hoạch chuyển đổi số 2025 2030',
      ],
      savedSearches: MOCK_SAVED_SEARCHES,
      permissions: MOCK_PERMISSIONS,
      activityLogs: MOCK_ACTIVITY_LOGS,
      notifications: buildSeedNotifications(),
      notificationPreferencesByUser: {},
      notificationToasts: [],
      notificationPopoverOpen: false,
      systemSettings: INITIAL_SYSTEM_SETTINGS,
      previewTarget: null,
      onboardingOpen: false,
      workspaceCacheVersion: Date.now(),
    });
  },

  logActivity: (action, targetName, details, workspaceIdOverride) => {
    const user = get().currentUser;
    const wsId = workspaceIdOverride ?? get().activeWorkspaceId;
    const timestamp = new Date().toISOString().slice(0, 16).replace('T', ' ');
    set((state) => ({
      activityLogs: [
        {
          id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          workspaceId: wsId,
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

  setNotificationPopoverOpen: (open) => set({ notificationPopoverOpen: open }),

  pushNotification: (input, options) => {
    const state = get();
    const prefs =
      state.notificationPreferencesByUser[input.nguoiNhanId] ?? DEFAULT_NOTIFICATION_PREFERENCES;
    if (!isNotificationEnabledByPrefs(input.loai, prefs)) {
      return null;
    }

    const item: NotificationItem = {
      id: input.id ?? `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      loai: input.loai,
      tieuDe: input.tieuDe,
      moTa: input.moTa,
      kgId: input.kgId,
      doiTuong: input.doiTuong,
      nguoiNhanId: input.nguoiNhanId,
      daDoc: input.daDoc ?? false,
      thoiGian: input.thoiGian ?? new Date().toISOString(),
      trangThaiHanhDong: input.trangThaiHanhDong,
      isSample: input.isSample,
      adminOnly: input.adminOnly,
    };

    const isForCurrentUser =
      state.currentUser.role !== 'guest' && item.nguoiNhanId === state.currentUser.id;

    set((s) => ({
      notifications: [item, ...s.notifications],
      lastNotificationSignal: isForCurrentUser ? s.lastNotificationSignal + 1 : s.lastNotificationSignal,
      notificationToasts:
        options?.showToast && isForCurrentUser
          ? [
              {
                id: `ntoast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                notificationId: item.id,
                loai: item.loai,
                tieuDe: item.tieuDe,
                moTa: item.moTa,
                kgId: item.kgId,
                createdAt: Date.now(),
              },
              ...s.notificationToasts,
            ].slice(0, 12)
          : s.notificationToasts,
    }));

    return item;
  },

  markAllNotificationsRead: (ids) => {
    const idSet = ids ? new Set(ids) : null;
    set((state) => ({
      notifications: state.notifications.map((n) => {
        if (idSet) {
          return idSet.has(n.id) ? { ...n, daDoc: true } : n;
        }
        return n.nguoiNhanId === state.currentUser.id ? { ...n, daDoc: true } : n;
      }),
    }));
  },

  markNotificationRead: (id) => {
    set((state) => ({
      notifications: state.notifications.map((n) => (n.id === id ? { ...n, daDoc: true } : n)),
    }));
  },

  markNotificationsRead: (ids) => {
    const idSet = new Set(ids);
    set((state) => ({
      notifications: state.notifications.map((n) => (idSet.has(n.id) ? { ...n, daDoc: true } : n)),
    }));
  },

  deleteNotification: (id) => {
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
      notificationToasts: state.notificationToasts.filter((t) => t.notificationId !== id),
    }));
  },

  deleteNotifications: (ids) => {
    const idSet = new Set(ids);
    set((state) => ({
      notifications: state.notifications.filter((n) => !idSet.has(n.id)),
      notificationToasts: state.notificationToasts.filter((t) => !idSet.has(t.notificationId)),
    }));
  },

  setNotificationPreference: (userId, key, enabled) => {
    set((state) => {
      const current =
        state.notificationPreferencesByUser[userId] ?? { ...DEFAULT_NOTIFICATION_PREFERENCES };
      return {
        notificationPreferencesByUser: {
          ...state.notificationPreferencesByUser,
          [userId]: {
            ...current,
            [key]: enabled,
          },
        },
      };
    });
  },

  respondToNotificationAction: (notificationId, accept) => {
    const state = get();
    const target = state.notifications.find((n) => n.id === notificationId);
    if (!target) return { ok: false, message: 'Không tìm thấy thông báo.' };

    const nextActionStatus = accept ? ('da_chap_nhan' as const) : ('da_tu_choi' as const);

    if (target.loai === 'loi_moi' && target.doiTuong?.type === 'invitation') {
      if (accept) {
        const res = get().acceptWorkspaceInvitation(target.doiTuong.id);
        if (!res.ok) {
          return { ok: false, message: res.error ?? 'Không thể chấp nhận lời mời.' };
        }
        set((s) => ({
          notifications: s.notifications.map((n) =>
            n.id === notificationId
              ? { ...n, daDoc: true, trangThaiHanhDong: nextActionStatus }
              : n
          ),
        }));
        return { ok: true, message: `Đã tham gia ${res.workspaceName ?? 'tổ chức'}.` };
      } else {
        get().declineWorkspaceInvitation(target.doiTuong.id);
        set((s) => ({
          notifications: s.notifications.map((n) =>
            n.id === notificationId
              ? { ...n, daDoc: true, trangThaiHanhDong: nextActionStatus }
              : n
          ),
        }));
        return { ok: true, message: 'Đã từ chối lời mời.' };
      }
    }

    if (target.loai === 'he_thong' && target.doiTuong?.type === 'join_request') {
      get().resolveJoinRequest(target.doiTuong.id, accept);
      set((s) => ({
        notifications: s.notifications.map((n) =>
          n.id === notificationId ? { ...n, daDoc: true, trangThaiHanhDong: nextActionStatus } : n
        ),
      }));
      return {
        ok: true,
        message: accept ? 'Đã duyệt yêu cầu tham gia.' : 'Đã từ chối yêu cầu tham gia.',
      };
    }

    if (target.loai === 'he_thong' && target.doiTuong?.type === 'user') {
      if (accept) {
        get().approveUser(target.doiTuong.id);
      } else {
        set((s) => ({
          users: s.users.map((u) =>
            u.id === target.doiTuong?.id ? { ...u, status: 'locked' as const } : u
          ),
        }));
      }
      set((s) => ({
        notifications: s.notifications.map((n) =>
          n.id === notificationId ? { ...n, daDoc: true, trangThaiHanhDong: nextActionStatus } : n
        ),
      }));
      return {
        ok: true,
        message: accept ? 'Đã kích hoạt tài khoản.' : 'Đã từ chối yêu cầu đăng ký.',
      };
    }

    set((s) => ({
      notifications: s.notifications.map((n) =>
        n.id === notificationId ? { ...n, daDoc: true, trangThaiHanhDong: nextActionStatus } : n
      ),
    }));
    return { ok: true };
  },

  dismissNotificationToast: (toastId) => {
    set((state) => ({
      notificationToasts: state.notificationToasts.filter((t) => t.id !== toastId),
    }));
  },

  pushToast: (toast, durationMs = 4200) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    set((state) => ({ toasts: [...state.toasts, { ...toast, id }] }));
    setTimeout(() => {
      get().dismissToast(id);
    }, durationMs);
  },

  dismissToast: (id) => {
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
  },
}));

if (typeof window !== 'undefined') {
  let persistTimer: number | null = null;
  let dirty = false;

  const flushPersist = () => {
    if (persistTimer !== null) {
      window.clearTimeout(persistTimer);
      persistTimer = null;
    }
    if (dirty) {
      dirty = false;
      savePersistedState(useAppStore.getState());
    }
  };

  useAppStore.subscribe(() => {
    dirty = true;
    if (persistTimer !== null) window.clearTimeout(persistTimer);
    persistTimer = window.setTimeout(flushPersist, 80);
  });

  window.addEventListener('beforeunload', flushPersist);
  window.addEventListener('pagehide', flushPersist);
}
