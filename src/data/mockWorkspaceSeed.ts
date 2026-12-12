import type {
  ChatConversation,
  Chunk,
  Document,
  DocumentContent,
  Notebook,
  QueryHistory,
} from '../types/entities';
import {
  buildPipelineSteps,
  DEMO_ORG_WORKSPACE_ID,
  getPersonalDefaultFolderId,
  getPersonalDefaultRepoId,
  getPersonalWorkspaceId,
} from './mockCoreData';
import {
  INITIAL_QUERY_HISTORY,
  MOCK_CHUNKS,
  MOCK_DOCUMENT_CONTENTS,
  MOCK_DOCUMENTS,
} from './mockDocumentsData';
import { ENHANCED_CONVERSATIONS, INITIAL_NOTEBOOKS } from './mockEnhancedData';

/**
 * Tài liệu mẫu cá nhân (riêng tư) cho tài khoản u-1 (Nguyễn Chí Vinh) và u-5 (Võ Ngọc Bảo Trâm)
 * Dùng để minh họa trực quan tính năng Không gian cá nhân và cô lập dữ liệu giữa các tài khoản.
 */
const PERSONAL_DOCS: Document[] = [
  {
    id: 'doc-personal-u1-01',
    workspaceId: getPersonalWorkspaceId('u-1'),
    repositoryId: getPersonalDefaultRepoId('u-1'),
    folderId: getPersonalDefaultFolderId('u-1'),
    title: 'Đề cương khóa luận Xây dựng hệ thống AI Knowledge Hub (Bản ghi chú cá nhân)',
    fileName: 'De-cuong-AI-Knowledge-Hub-ca-nhan.pdf',
    format: 'pdf',
    sizeKb: 820,
    pageCount: 8,
    topics: ['Đề tài nghiên cứu', 'Kiến trúc RAG', 'Ghi chú cá nhân'],
    isScanned: false,
    status: 'completed',
    processingProgress: 100,
    pipelineSteps: buildPipelineSteps('completed', false),
    version: 'v1.2',
    versions: [
      {
        version: 'v1.2',
        updatedAt: '2026-11-28',
        updatedBy: 'Nguyễn Chí Vinh',
        summaryOfChanges: 'Bổ sung mô hình Không gian làm việc (Cá nhân & Tổ chức) vào mục 3.2 và 7.',
        sizeKb: 820,
        addedLines: ['Bổ sung bảng KHONG_GIAN_LAM_VIEC, THANH_VIEN_KGLV và LOI_MOI.'],
        modifiedLines: [],
        removedLines: [],
      },
    ],
    uploadedBy: 'u-1',
    uploadedByName: 'Nguyễn Chí Vinh',
    uploadedAt: '2026-11-28',
    updatedAt: '2026-11-28',
    lastViewedAt: '2026-11-28',
    accessLevel: 'confidential',
    legalStatus: 'effective',
    relations: [],
    metadata: {
      documentNumber: 'CN-2026/01',
      issuingAuthority: 'Ghi chú cá nhân — Nguyễn Chí Vinh',
      effectiveDate: '28/11/2026',
      summaryShort:
        'Bản nháp kiến trúc RAG, phân tách Không gian làm việc Cá nhân và Tổ chức cùng tiêu chí kiểm thử độ chuẩn trích dẫn.',
      summaryDetailed:
        'Tài liệu riêng tư lưu trữ lộ trình bảo vệ khóa luận, danh mục 10 bảng CSDL và các yêu cầu chống bịa đặt câu trả lời AI.',
    },
  },
  {
    id: 'doc-personal-u1-02',
    workspaceId: getPersonalWorkspaceId('u-1'),
    repositoryId: getPersonalDefaultRepoId('u-1'),
    folderId: getPersonalDefaultFolderId('u-1'),
    title: 'Nhật ký đọc bài báo khoa học về Retrieval-Augmented Generation 2026',
    fileName: 'Doc-bai-bao-RAG-2026.docx',
    format: 'docx',
    sizeKb: 615,
    pageCount: 5,
    topics: ['AI', 'Tìm kiếm ngữ nghĩa', 'Ghi chú cá nhân'],
    isScanned: false,
    status: 'completed',
    processingProgress: 100,
    pipelineSteps: buildPipelineSteps('completed', false),
    version: 'v1.0',
    versions: [],
    uploadedBy: 'u-1',
    uploadedByName: 'Nguyễn Chí Vinh',
    uploadedAt: '2026-11-26',
    updatedAt: '2026-11-26',
    lastViewedAt: '2026-11-27',
    accessLevel: 'confidential',
    legalStatus: 'effective',
    relations: [],
    metadata: {
      documentNumber: 'CN-2026/02',
      issuingAuthority: 'Ghi chú cá nhân — Nguyễn Chí Vinh',
      effectiveDate: '26/11/2026',
      summaryShort:
        'Tổng hợp các kỹ thuật chunking theo cấu trúc điều khoản văn bản tiếng Việt và ngưỡng từ chối câu hỏi thiếu căn cứ.',
    },
  },
  {
    id: 'doc-personal-u5-01',
    workspaceId: getPersonalWorkspaceId('u-5'),
    repositoryId: getPersonalDefaultRepoId('u-5'),
    folderId: getPersonalDefaultFolderId('u-5'),
    title: 'Đề cương bài giảng Học máy ứng dụng — Học kỳ II (Bản nháp riêng)',
    fileName: 'De-cuong-Hoc-may-ung-dung-HK2.docx',
    format: 'docx',
    sizeKb: 590,
    pageCount: 6,
    topics: ['Giảng dạy', 'Học máy', 'Ghi chú cá nhân'],
    isScanned: false,
    status: 'completed',
    processingProgress: 100,
    pipelineSteps: buildPipelineSteps('completed', false),
    version: 'v1.0',
    versions: [],
    uploadedBy: 'u-5',
    uploadedByName: 'Võ Ngọc Bảo Trâm',
    uploadedAt: '2026-11-27',
    updatedAt: '2026-11-27',
    lastViewedAt: '2026-11-28',
    accessLevel: 'confidential',
    legalStatus: 'effective',
    relations: [],
    metadata: {
      documentNumber: 'BG-CN/05',
      issuingAuthority: 'Tài liệu riêng — Võ Ngọc Bảo Trâm',
      effectiveDate: '27/11/2026',
      summaryShort:
        'Kế hoạch 15 tuần giảng dạy học phần Học máy ứng dụng với 4 bài thực hành và đồ án cuối kỳ về tìm kiếm ngữ nghĩa.',
    },
  },
];

const PERSONAL_DOCUMENT_CONTENTS: Record<string, DocumentContent> = {
  'doc-personal-u1-01': {
    id: 'content-personal-u1-01',
    documentId: 'doc-personal-u1-01',
    extractedAt: '2026-11-28',
    extractorEngine: 'PyMuPDF',
    totalChars: 980,
    headings: ['1. Mục tiêu Không gian làm việc', '2. Nguyên tắc bảo vệ dữ liệu riêng tư'],
    pages: [
      {
        pageNumber: 1,
        heading: '1. Mục tiêu Không gian làm việc',
        text: 'Mỗi tài khoản đăng ký mới được cấp ngay một Không gian cá nhân với hạn mức 2 GB và 100 tài liệu để tự quản lý kho tài liệu riêng, hỏi đáp AI có dẫn nguồn trước khi tạo hoặc tham gia tổ chức.',
      },
      {
        pageNumber: 2,
        heading: '2. Nguyên tắc bảo vệ dữ liệu riêng tư',
        text: 'Dữ liệu giữa các Không gian làm việc được cô lập hoàn toàn theo trường workspaceId. Tìm kiếm thông minh, Hỏi đáp AI và bảng lệnh nhanh chỉ truy xuất các đoạn văn bản thuộc Không gian đang chọn.',
      },
    ],
  },
  'doc-personal-u1-02': {
    id: 'content-personal-u1-02',
    documentId: 'doc-personal-u1-02',
    extractedAt: '2026-11-26',
    extractorEngine: 'python-docx',
    totalChars: 740,
    headings: ['Kỹ thuật chia đoạn cho văn bản tiếng Việt'],
    pages: [
      {
        pageNumber: 1,
        heading: 'Kỹ thuật chia đoạn cho văn bản tiếng Việt',
        text: 'Chia đoạn văn bản theo mốc Chương, Điều, Khoản với kích thước 512 token và độ gối đầu 64 token giúp giữ nguyên ngữ cảnh pháp lý khi truy xuất bằng mô hình embedding tiếng Việt BGE-M3.',
      },
    ],
  },
  'doc-personal-u5-01': {
    id: 'content-personal-u5-01',
    documentId: 'doc-personal-u5-01',
    extractedAt: '2026-11-27',
    extractorEngine: 'python-docx',
    totalChars: 680,
    headings: ['Kế hoạch giảng dạy Học máy ứng dụng HK2'],
    pages: [
      {
        pageNumber: 1,
        heading: 'Kế hoạch giảng dạy Học máy ứng dụng HK2',
        text: 'Học phần gồm 45 tiết lý thuyết và 30 tiết thực hành. Sinh viên hoàn thành 04 bài lab (chiếm 40% điểm quá trình) và đồ án cuối kỳ xây dựng trợ lý tra cứu văn bản có trích dẫn nguồn (chiếm 60%).',
      },
    ],
  },
};

const PERSONAL_CHUNKS: Chunk[] = [
  {
    id: 'chunk-personal-u1-01-1',
    workspaceId: getPersonalWorkspaceId('u-1'),
    documentId: 'doc-personal-u1-01',
    chunkIndex: 0,
    pageNumber: 1,
    sectionTitle: '1. Mục tiêu Không gian làm việc',
    content:
      'Mỗi tài khoản đăng ký mới được cấp ngay một Không gian cá nhân với hạn mức 2 GB và 100 tài liệu để tự quản lý kho tài liệu riêng, hỏi đáp AI có dẫn nguồn trước khi tạo hoặc tham gia tổ chức.',
    tokenCount: 54,
    embeddingModel: 'bge-m3-vietnamese',
    vectorIndexed: true,
  },
  {
    id: 'chunk-personal-u1-01-2',
    workspaceId: getPersonalWorkspaceId('u-1'),
    documentId: 'doc-personal-u1-01',
    chunkIndex: 1,
    pageNumber: 2,
    sectionTitle: '2. Nguyên tắc bảo vệ dữ liệu riêng tư',
    content:
      'Dữ liệu giữa các Không gian làm việc được cô lập hoàn toàn theo trường workspaceId. Tìm kiếm thông minh, Hỏi đáp AI và bảng lệnh nhanh chỉ truy xuất các đoạn văn bản thuộc Không gian đang chọn.',
    tokenCount: 51,
    embeddingModel: 'bge-m3-vietnamese',
    vectorIndexed: true,
  },
  {
    id: 'chunk-personal-u1-02-1',
    workspaceId: getPersonalWorkspaceId('u-1'),
    documentId: 'doc-personal-u1-02',
    chunkIndex: 0,
    pageNumber: 1,
    sectionTitle: 'Kỹ thuật chia đoạn cho văn bản tiếng Việt',
    content:
      'Chia đoạn văn bản theo mốc Chương, Điều, Khoản với kích thước 512 token và độ gối đầu 64 token giúp giữ nguyên ngữ cảnh pháp lý khi truy xuất bằng mô hình embedding tiếng Việt BGE-M3.',
    tokenCount: 48,
    embeddingModel: 'bge-m3-vietnamese',
    vectorIndexed: true,
  },
  {
    id: 'chunk-personal-u5-01-1',
    workspaceId: getPersonalWorkspaceId('u-5'),
    documentId: 'doc-personal-u5-01',
    chunkIndex: 0,
    pageNumber: 1,
    sectionTitle: 'Kế hoạch giảng dạy Học máy ứng dụng HK2',
    content:
      'Học phần Học máy ứng dụng gồm 45 tiết lý thuyết và 30 tiết thực hành. Sinh viên hoàn thành 04 bài lab chiếm 40% điểm quá trình và đồ án cuối kỳ xây dựng trợ lý tra cứu văn bản có trích dẫn nguồn chiếm 60%.',
    tokenCount: 55,
    embeddingModel: 'bge-m3-vietnamese',
    vectorIndexed: true,
  },
];

export const SEED_DOCUMENTS: Document[] = [
  ...MOCK_DOCUMENTS.map((d) => ({ ...d, workspaceId: d.workspaceId ?? DEMO_ORG_WORKSPACE_ID })),
  ...PERSONAL_DOCS,
];

export const SEED_DOCUMENT_CONTENTS: Record<string, DocumentContent> = {
  ...MOCK_DOCUMENT_CONTENTS,
  ...PERSONAL_DOCUMENT_CONTENTS,
};

export const SEED_CHUNKS: Chunk[] = [
  ...MOCK_CHUNKS.map((c) => ({ ...c, workspaceId: c.workspaceId ?? DEMO_ORG_WORKSPACE_ID })),
  ...PERSONAL_CHUNKS,
];

export const SEED_CONVERSATIONS: ChatConversation[] = ENHANCED_CONVERSATIONS.map((c) => ({
  ...c,
  workspaceId: DEMO_ORG_WORKSPACE_ID,
}));

export const SEED_NOTEBOOKS: Notebook[] = INITIAL_NOTEBOOKS.map((n) => ({
  ...n,
  workspaceId: DEMO_ORG_WORKSPACE_ID,
}));

export const SEED_QUERY_HISTORY: QueryHistory[] = INITIAL_QUERY_HISTORY.map((q) => ({
  ...q,
  workspaceId: DEMO_ORG_WORKSPACE_ID,
}));
