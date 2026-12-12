// 10 thực thể lõi khớp với thiết kế CSDL trong tài liệu đề tài AI Knowledge Hub,
// mở rộng TO_CHUC thành mô hình KHÔNG GIAN LÀM VIỆC (KHONG_GIAN_LAM_VIEC, THANH_VIEN_KGLV, LOI_MOI):
// NGUOI_DUNG, KHONG_GIAN_LAM_VIEC, THANH_VIEN_KGLV, LOI_MOI, KHO_TAI_LIEU, THU_MUC, TAI_LIEU,
// NOI_DUNG_TAI_LIEU, DOAN_VAN_BAN, LICH_SU_TRA_CUU, NGUON_TRA_LOI, PHAN_QUYEN

export type UserRole =
  | 'system_admin' // Quản trị hệ thống (cấp nền tảng)
  | 'org_admin'    // Quản trị tổ chức / Quản lý kho
  | 'editor'       // Biên tập viên
  | 'viewer'       // Thành viên (người dùng thường)
  | 'guest';       // Khách (chỉ xem công khai)

/** Vai trò gắn với từng Không gian làm việc (THANH_VIEN_KGLV.vaiTro) */
export type WorkspaceRole =
  | 'owner'   // Chủ sở hữu
  | 'admin'   // Quản trị
  | 'editor'  // Biên tập viên
  | 'member'  // Thành viên
  | 'guest';  // Khách (chỉ xem)

export type WorkspaceType = 'personal' | 'organization';

export type OrganizationCategory = 'school' | 'company' | 'agency' | 'research' | 'other';

export type WorkspaceMemberStatus = 'active' | 'pending' | 'locked';

export type InvitationStatus = 'pending' | 'accepted' | 'declined' | 'expired';

export type RepositoryVisibilityMode = 'rieng_tu' | 'ca_kgl' | 'chia_se_chon_loc';

export type AccountStatus = 'active' | 'locked' | 'pending';

export type FileFormat = 'pdf' | 'docx' | 'xlsx' | 'txt';

export type ProcessingStatus = 'pending' | 'processing' | 'completed' | 'error';

export type SearchMode = 'keyword' | 'semantic' | 'hybrid';

export type LegalStatus = 'effective' | 'amended' | 'expired' | 'upcoming';

export type DocumentRelationType =
  | 'replaces'     // Thay thế văn bản cũ
  | 'replaced_by'  // Bị thay thế bởi văn bản mới
  | 'amends'       // Sửa đổi, bổ sung cho
  | 'amended_by'   // Được sửa đổi, bổ sung bởi
  | 'supplements'  // Hướng dẫn / cụ thể hóa
  | 'legal_basis'; // Căn cứ pháp lý

export type AccessLevel = 'public_org' | 'department_only' | 'restricted' | 'confidential';

export type GroundingLevel = 'full' | 'partial' | 'insufficient';

export type DiffImpactLevel = 'high' | 'medium' | 'low';

export type PipelineStepKey =
  | 'receive'
  | 'validate'
  | 'extract'
  | 'ocr'
  | 'structure'
  | 'chunk'
  | 'store'
  | 'index';

export interface PipelineStepState {
  key: PipelineStepKey;
  label: string;
  description: string;
  status: 'waiting' | 'running' | 'done' | 'error' | 'skipped';
  durationMs?: number;
}

export interface DocumentRelation {
  id: string;
  targetDocId: string;
  targetDocNumber: string;
  targetTitle: string;
  relationType: DocumentRelationType;
  effectiveDate?: string;
  note: string;
}

/** Bảng 1: NGUOI_DUNG */
export interface User {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  /** Quản trị cấp nền tảng (duyệt tài khoản, khóa người dùng, thống kê chung) — tách riêng khỏi vai trò KGLV */
  isPlatformAdmin?: boolean;
  /** kgMacDinhId: Không gian cá nhân tự động tạo khi đăng ký */
  defaultWorkspaceId?: string;
  /** kgDangChonId: Không gian làm việc gần nhất */
  activeWorkspaceId?: string;
  organizationId: string;
  department: string;
  position: string;
  phone: string;
  avatarInitials: string;
  avatarColor: string;
  avatarUrl?: string;
  status: AccountStatus;
  createdAt: string;
  lastActiveAt: string;
}

/** Bảng 2 (mở rộng từ TO_CHUC): KHONG_GIAN_LAM_VIEC */
export interface Workspace {
  id: string;
  name: string;
  type: WorkspaceType;
  orgCategory?: OrganizationCategory;
  ownerId: string;
  code: string;
  /** Màu nhận diện (tailwind key hoặc hex): 'amber' | 'seal' | 'slateink' | 'umber' | 'emerald' | 'indigo' */
  accentColor: string;
  logoInitials?: string;
  createdAt: string;
  /** Hạn mức lưu trữ thực tế (MB) */
  storageQuotaMb: number;
  /** Hạn mức số lượng tài liệu */
  maxDocuments: number;
  plan: 'mien_phi' | 'to_chuc';
  /** Chế độ hiển thị mặc định cho kho tạo mới trong tổ chức */
  defaultRepoVisibility?: RepositoryVisibilityMode;
  description?: string;
}

/** Bảng 2b: THANH_VIEN_KGLV */
export interface WorkspaceMember {
  id: string;
  workspaceId: string;
  userId: string;
  role: WorkspaceRole;
  joinedAt: string;
  status: WorkspaceMemberStatus;
}

/** Bảng 2c: LOI_MOI */
export interface WorkspaceInvitation {
  id: string;
  workspaceId: string;
  workspaceName: string;
  email: string;
  role: WorkspaceRole;
  token: string;
  expiresAt: string;
  status: InvitationStatus;
  invitedById: string;
  invitedByName: string;
  createdAt: string;
}

/** Yêu cầu xin tham gia KGLV từ người chưa là thành viên */
export interface WorkspaceJoinRequest {
  id: string;
  workspaceId: string;
  userId: string;
  userName: string;
  userEmail: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

/** Bảng cũ tương thích: TO_CHUC */
export interface Organization {
  id: string;
  name: string;
  code: string;
  domain: string;
  plan: 'Enterprise' | 'Academic Pro';
  storageQuotaMb: number;
  memberCount: number;
  createdAt: string;
}

/** Bảng 3: KHO_TAI_LIEU */
export interface Repository {
  id: string;
  /** kgId bắt buộc — thuộc một Không gian làm việc */
  workspaceId: string;
  organizationId: string;
  name: string;
  code: string;
  description: string;
  /** nguoiTaoId */
  createdById?: string;
  ownerId: string;
  ownerName: string;
  color: string;
  documentCount: number;
  storageSizeMb: number;
  visibility: 'organization' | 'restricted' | 'private';
  /** cheDoHienThi theo đề cương: rieng_tu | ca_kgl | chia_se_chon_loc */
  visibilityMode?: RepositoryVisibilityMode;
  createdAt: string;
  updatedAt: string;
}

/** Bảng 4: THU_MUC */
export interface Folder {
  id: string;
  workspaceId?: string;
  repositoryId: string;
  parentId: string | null;
  name: string;
  description?: string;
  createdBy: string;
  createdAt: string;
}

export interface DocumentVersion {
  version: string;
  updatedAt: string;
  updatedBy: string;
  summaryOfChanges: string;
  sizeKb: number;
  addedLines: string[];
  modifiedLines: { before: string; after: string }[];
  removedLines: string[];
}

export interface DocumentMetadata {
  documentNumber?: string;
  issuingAuthority?: string;
  effectiveDate?: string;
  expiryDate?: string;
  legalStatus?: LegalStatus;
  signedBy?: string;
  targetAudience?: string;
  summaryShort?: string;
  summaryDetailed?: string;
}

export interface OcrReviewBlock {
  id: string;
  pageNumber: number;
  regionLabel: string;
  boundingBox: { topPct: number; leftPct: number; widthPct: number; heightPct: number };
  rawOcrText: string;
  correctedText: string;
  confidence: number;
  verified: boolean;
}

/** Bảng 5: TAI_LIEU */
export interface Document {
  id: string;
  workspaceId?: string;
  repositoryId: string;
  folderId: string;
  title: string;
  fileName: string;
  format: FileFormat;
  sizeKb: number;
  pageCount: number;
  topics: string[];
  suggestedTopics?: { topic: string; confidence: number; accepted?: boolean }[];
  isScanned: boolean;
  ocrConfidence?: number;
  ocrReviewBlocks?: OcrReviewBlock[];
  status: ProcessingStatus;
  processingProgress: number; // 0 - 100
  processingError?: string;
  pipelineSteps: PipelineStepState[];
  version: string;
  versions: DocumentVersion[];
  uploadedBy: string;
  uploadedByName: string;
  uploadedAt: string;
  updatedAt: string;
  lastViewedAt?: string;
  accessLevel?: AccessLevel;
  allowedDepartments?: string[];
  legalStatus?: LegalStatus;
  expiryDate?: string;
  relations?: DocumentRelation[];
  metadata: DocumentMetadata;
}

export interface PageContent {
  pageNumber: number;
  heading?: string;
  text: string;
}

/** Bảng 6: NOI_DUNG_TAI_LIEU */
export interface DocumentContent {
  id: string;
  documentId: string;
  extractedAt: string;
  extractorEngine: 'PyMuPDF' | 'python-docx' | 'openpyxl' | 'PaddleOCR' | 'PlainText';
  totalChars: number;
  headings: string[];
  pages: PageContent[];
}

/** Bảng 7: DOAN_VAN_BAN */
export interface Chunk {
  id: string;
  workspaceId?: string;
  documentId: string;
  chunkIndex: number;
  pageNumber: number;
  sectionTitle: string;
  content: string;
  tokenCount: number;
  embeddingModel: string;
  vectorIndexed: boolean;
}

/** Bảng 9: NGUON_TRA_LOI */
export interface AnswerSource {
  id: string;
  citationIndex: number;
  documentId: string;
  documentTitle: string;
  documentNumber?: string;
  legalStatus?: LegalStatus;
  replacedByDocId?: string;
  replacedByLabel?: string;
  repositoryName: string;
  pageNumber: number;
  chunkId: string;
  sectionTitle: string;
  excerpt: string;
  relevanceScore: number; // 0 - 100
}

/** Bảng 8: LICH_SU_TRA_CUU */
export interface QueryHistory {
  id: string;
  workspaceId?: string;
  userId: string;
  userName: string;
  conversationId: string;
  question: string;
  answer: string;
  scopeLabel: string;
  sources: AnswerSource[];
  notFound: boolean;
  groundingLevel?: GroundingLevel;
  hasExpiredWarning?: boolean;
  feedback?: 'helpful' | 'not_helpful';
  responseTimeMs: number;
  createdAt: string;
}

/** Bảng 10: PHAN_QUYEN */
export interface Permission {
  id: string;
  workspaceId?: string;
  targetType: 'repository' | 'folder' | 'document';
  targetId: string;
  targetName: string;
  subjectType: 'user' | 'group' | 'organization';
  subjectId: string;
  subjectEmail?: string;
  subjectName: string;
  canView: boolean;
  canEdit: boolean;
  canDelete: boolean;
  canShare: boolean;
  updatedAt: string;
}

export interface ChatScopeItem {
  id: string;
  type: 'all' | 'repository' | 'folder' | 'document';
  label: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: AnswerSource[];
  notFound?: boolean;
  groundingLevel?: GroundingLevel;
  groundingScore?: number; // 0 - 100
  refusalReason?: string;
  recommendedUploads?: string[];
  followUpQuestions?: string[];
  suggestions?: string[];
  feedback?: 'helpful' | 'not_helpful';
  createdAt: string;
  isStreaming?: boolean;
}

export interface ChatConversation {
  id: string;
  workspaceId?: string;
  ownerUserId?: string;
  title: string;
  scopes: ChatScopeItem[];
  messages: ChatMessage[];
  updatedAt: string;
  createdAt: string;
}

export interface SearchResult {
  document: Document;
  chunk: Chunk;
  repositoryName: string;
  folderName: string;
  score: number; // 0 - 100
  matchType: 'keyword' | 'semantic' | 'hybrid';
  matchedTerms: string[];
  highlightedSnippet: string;
}

export interface SavedSearch {
  id: string;
  query: string;
  mode: SearchMode;
  createdAt: string;
  resultCount: number;
}

export interface ActivityLog {
  id: string;
  workspaceId?: string;
  userId: string;
  userName: string;
  action:
    | 'upload'
    | 'update'
    | 'delete'
    | 'query'
    | 'permission'
    | 'login'
    | 'retry_pipeline'
    | 'workspace_invite'
    | 'workspace_member'
    | 'workspace_transfer';
  targetName: string;
  details: string;
  timestamp: string;
  ipAddress: string;
}

export interface SystemSettings {
  aiModelProvider: 'openai_gpt4o' | 'qwen_25_72b' | 'llama_33_70b' | 'phobert_rag';
  embeddingModel: 'bge-m3-vietnamese' | 'text-embedding-3-large' | 'vietnamese-bi-encoder';
  confidenceThreshold: number; // 0.5 - 0.95
  defaultLanguage: 'vi' | 'vi-en';
  enableOcr: boolean;
  ocrEngine: 'PaddleOCR v4' | 'Tesseract Vi';
  chunkSizeTokens: number;
  chunkOverlapTokens: number;
  strictGrounding: boolean;
}

export type NotificationType =
  | 'xu_ly_xong'
  | 'xu_ly_loi'
  | 'cap_nhat_phien_ban'
  | 'goi_y_phan_loai'
  | 'loi_moi'
  | 'chia_se_kho'
  | 'doi_vai_tro'
  | 'he_thong';

export type NotificationActionStatus = 'cho' | 'da_chap_nhan' | 'da_tu_choi';

export type NotificationTargetType =
  | 'document'
  | 'repository'
  | 'invitation'
  | 'join_request'
  | 'user'
  | 'workspace'
  | 'system';

export interface NotificationTarget {
  type: NotificationTargetType;
  id: string;
  secondaryId?: string;
  label?: string;
}

export interface NotificationItem {
  id: string;
  loai: NotificationType;
  tieuDe: string;
  moTa: string;
  /** ID Không gian làm việc chứa thông báo (rỗng nếu là thông báo toàn hệ thống) */
  kgId: string;
  doiTuong?: NotificationTarget;
  /** ID người nhận (NGUOI_DUNG.id) */
  nguoiNhanId: string;
  daDoc: boolean;
  /** ISO timestamp */
  thoiGian: string;
  /** Trạng thái xử lý với lời mời / yêu cầu duyệt */
  trangThaiHanhDong?: NotificationActionStatus;
  /** Đánh dấu dữ liệu mẫu ban đầu */
  isSample?: boolean;
  /** Chỉ dành cho quản trị / chủ sở hữu */
  adminOnly?: boolean;
}

export interface NotificationPreferences {
  xu_ly_xong: boolean;
  xu_ly_loi: boolean;
  cap_nhat_phien_ban: boolean;
  goi_y_phan_loai: boolean;
  loi_moi_thanh_vien: boolean;
  email_enabled: boolean;
}

export const DEFAULT_NOTIFICATION_PREFERENCES: NotificationPreferences = {
  xu_ly_xong: true,
  xu_ly_loi: true,
  cap_nhat_phien_ban: true,
  goi_y_phan_loai: true,
  loi_moi_thanh_vien: true,
  email_enabled: false,
};

export interface NotificationToastItem {
  id: string;
  notificationId: string;
  loai: NotificationType;
  tieuDe: string;
  moTa: string;
  kgId: string;
  createdAt: number;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'error' | 'info' | 'warning';
}

export interface DiffSegment {
  id: string;
  section: string;
  clauseCode?: string;
  status: 'same' | 'modified' | 'added' | 'removed';
  impactLevel: DiffImpactLevel;
  impactSummary: string;
  leftText: string;
  rightText: string;
  note?: string;
}

/* ==================== SỔ TAY TRI THỨC (NOTEBOOK) ==================== */
export type NotebookArtifactType = 'summary' | 'faq' | 'mindmap' | 'comparison' | 'timeline';

export interface NotebookNote {
  id: string;
  title: string;
  content: string;
  sourceDocId?: string;
  sourceLabel?: string;
  sourceCitations?: string[];
  pinnedFromChat?: boolean;
  createdAt: string;
}

export interface Notebook {
  id: string;
  workspaceId?: string;
  ownerUserId?: string;
  title: string;
  description: string;
  topicTag: string;
  color?: string;
  ownerName: string;
  documentIds: string[];
  notes: NotebookNote[];
  updatedAt: string;
  createdAt: string;
}

/* ==================== ĐỒ THỊ TRI THỨC (KNOWLEDGE GRAPH) ==================== */
export interface KnowledgeGraphNode {
  id: string;
  type: 'concept' | 'document';
  label: string;
  sublabel?: string;
  topic?: string;
  repositoryId?: string;
  legalStatus?: LegalStatus;
  x: number;
  y: number;
  degree: number;
}

export interface KnowledgeGraphEdge {
  id: string;
  source: string;
  target: string;
  relationLabel: string;
  kind: 'topic_link' | 'legal_relation';
}

/* ==================== PHÒNG KIỂM THỬ CHẤT LƯỢNG AI (STEP 8) ==================== */
export interface EvalTestCase {
  id: string;
  category: 'Đào tạo' | 'Nhân sự' | 'KHCN' | 'Chuyển đổi số' | 'Chống bịa đặt' | 'Hiệu lực pháp quy';
  question: string;
  expectedKeyFacts: string[];
  expectedDocIds: string[]; // Empty array means MUST refuse ("không đủ căn cứ")
  mustRefuse: boolean;
  expectsExpiredAlert?: boolean;
}

export interface EvalCaseResult {
  testCaseId: string;
  passedAccuracy: boolean;
  passedCitation: boolean;
  passedRefusal: boolean;
  latencyMs: number;
  matchedDocIds: string[];
  actualGrounding: GroundingLevel;
  notes: string;
}

export interface EvalRunResult {
  id: string;
  runLabel: string;
  modelName: string;
  embeddingModel: string;
  confidenceThreshold: number;
  executedAt: string;
  totalCases: number;
  accuracyPct: number;
  citationPrecisionPct: number;
  refusalAccuracyPct: number;
  avgLatencyMs: number;
  caseResults: EvalCaseResult[];
}
