import type { Chunk, Document, DocumentContent, FileFormat } from '../types/entities';
import { buildPipelineSteps } from '../data/mockCoreData';
import { validateUploadFile } from '../utils/knowledgeEngine';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Service giả lập API tài liệu FastAPI: /api/v1/documents/*
 */
export const documentService = {
  async uploadDocument(params: {
    fileName: string;
    sizeBytes: number;
    repositoryId: string;
    folderId: string;
    topics: string[];
    isScanned: boolean;
    uploadedBy: string;
    uploadedByName: string;
  }): Promise<{ document: Document; content: DocumentContent; chunks: Chunk[] }> {
    const check = validateUploadFile(params.fileName, params.sizeBytes);
    if (!check.valid || !check.format) {
      throw new Error(check.error ?? 'Tệp tải lên không hợp lệ.');
    }
    await delay(350);

    const id = `doc-up-${Date.now()}`;
    const cleanTitle = params.fileName.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
    const today = new Date().toISOString().slice(0, 10);
    const sizeKb = Math.max(48, Math.round(params.sizeBytes / 1024));
    const pageCount = Math.max(3, Math.min(40, Math.round(sizeKb / 95) + 4));

    const newDoc: Document = {
      id,
      repositoryId: params.repositoryId,
      folderId: params.folderId,
      title: cleanTitle,
      fileName: params.fileName,
      format: check.format as FileFormat,
      sizeKb,
      pageCount,
      topics: params.topics.length > 0 ? params.topics : ['Văn bản mới'],
      suggestedTopics: [
        { topic: 'Quy định nội bộ', confidence: 91, accepted: false },
        { topic: 'Chuyển đổi số', confidence: 84, accepted: false },
      ],
      isScanned: params.isScanned,
      ocrConfidence: params.isScanned ? 95 : undefined,
      status: 'processing',
      processingProgress: 12,
      pipelineSteps: buildPipelineSteps('processing', params.isScanned, 1),
      version: 'v1.0',
      versions: [
        {
          version: 'v1.0',
          updatedAt: today,
          updatedBy: params.uploadedByName,
          summaryOfChanges: 'Tải lên lần đầu và đưa vào hàng đợi xử lý AI tự động.',
          sizeKb,
          addedLines: ['Tài liệu mới được đưa vào kho tri thức và lập chỉ mục tìm kiếm ngữ nghĩa.'],
          modifiedLines: [],
          removedLines: [],
        },
      ],
      uploadedBy: params.uploadedBy,
      uploadedByName: params.uploadedByName,
      uploadedAt: today,
      updatedAt: today,
      metadata: {
        documentNumber: `VB-${String(Date.now()).slice(-4)}/2026`,
        issuingAuthority: 'Trường ĐH Công nghệ & Tri thức',
        effectiveDate: today.split('-').reverse().join('/'),
        signedBy: params.uploadedByName,
        targetAudience: 'Cán bộ, giảng viên và đơn vị liên quan',
        summaryShort: `Văn bản "${cleanTitle}" vừa được tải lên hệ thống để trích xuất nội dung và phục vụ tra cứu thông minh.`,
        summaryDetailed: `Hệ thống AI tự động đọc nội dung tệp ${params.fileName}, phân tích cấu trúc chương mục, chia nhỏ thành các đoạn văn bản gắn số trang và lưu chỉ mục vector phục vụ hỏi đáp có dẫn nguồn.`,
      },
    };

    const content: DocumentContent = {
      id: `content-${id}`,
      documentId: id,
      extractedAt: `${today} ${new Date().toTimeString().slice(0, 5)}`,
      extractorEngine: params.isScanned
        ? 'PaddleOCR'
        : check.format === 'docx'
          ? 'python-docx'
          : check.format === 'xlsx'
            ? 'openpyxl'
            : 'PyMuPDF',
      totalChars: 860,
      headings: ['Phần I. Thông tin chung', 'Phần II. Nội dung quy định chính'],
      pages: [
        {
          pageNumber: 1,
          heading: `Phần I. Thông tin chung — ${cleanTitle}`,
          text: `Văn bản ${cleanTitle} (${params.fileName}) được tiếp nhận ngày ${today} bởi ${params.uploadedByName}. Quy định phạm vi áp dụng, trách nhiệm thực hiện của các phòng ban và quy trình phối hợp trên môi trường số.`,
        },
        {
          pageNumber: 2,
          heading: 'Phần II. Điều khoản thi hành và hiệu lực',
          text: `Các đơn vị trực thuộc có trách nhiệm phổ biến nội dung văn bản ${cleanTitle} đến toàn thể nhân sự. Tài liệu đã được chia đoạn và liên kết số trang để trợ lý AI trích dẫn chính xác khi tra cứu.`,
        },
      ],
    };

    const chunks: Chunk[] = content.pages.map((p, idx) => ({
      id: `chunk-${id}-${idx + 1}`,
      documentId: id,
      chunkIndex: idx + 1,
      pageNumber: p.pageNumber,
      sectionTitle: p.heading ?? `Trang ${p.pageNumber}`,
      content: p.text,
      tokenCount: Math.round(p.text.split(' ').length * 1.4),
      embeddingModel: 'bge-m3-vietnamese',
      vectorIndexed: true,
    }));

    return { document: newDoc, content, chunks };
  },

  async createNewVersion(
    doc: Document,
    summaryOfChanges: string,
    updatedBy: string,
    fileInfo?: { fileName: string; sizeBytes: number; format: FileFormat }
  ): Promise<Document> {
    await delay(300);
    const currentNum = parseFloat(doc.version.replace('v', '')) || 1.0;
    const nextVersion = `v${(currentNum + 0.1).toFixed(1)}`;
    const today = new Date().toISOString().slice(0, 10);
    const nextSizeKb = fileInfo
      ? Math.max(1, Math.round(fileInfo.sizeBytes / 1024))
      : doc.sizeKb + 45;
    const nextFileName = fileInfo ? fileInfo.fileName : doc.fileName;
    const nextFormat = fileInfo ? fileInfo.format : doc.format;
    const defaultNote = fileInfo
      ? `Thay thế tệp mới (${fileInfo.fileName}) và tái lập chỉ mục tìm kiếm.`
      : 'Cập nhật nội dung và tái lập chỉ mục tìm kiếm Qdrant.';

    return {
      ...doc,
      fileName: nextFileName,
      format: nextFormat,
      sizeKb: nextSizeKb,
      version: nextVersion,
      updatedAt: today,
      versions: [
        {
          version: nextVersion,
          updatedAt: today,
          updatedBy,
          summaryOfChanges: summaryOfChanges.trim() || defaultNote,
          sizeKb: nextSizeKb,
          addedLines: [summaryOfChanges.trim() || defaultNote],
          modifiedLines: [
            {
              before: `${doc.version} (${doc.fileName})`,
              after: `${nextVersion} (${nextFileName})`,
            },
          ],
          removedLines: [],
        },
        ...doc.versions,
      ],
    };
  },
};
