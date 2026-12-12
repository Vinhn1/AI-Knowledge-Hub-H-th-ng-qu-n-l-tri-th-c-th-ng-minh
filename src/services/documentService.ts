import type { Chunk, Document, DocumentContent, FileFormat } from '../types/entities';
import { buildPipelineSteps } from '../data/mockCoreData';
import { validateUploadFile } from '../utils/knowledgeEngine';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Service giả lập API tài liệu: tiếp nhận tệp, trích xuất nội dung thật cho tệp văn bản (.txt)
 * và lập chỉ mục vector ngay lập tức trong không gian làm việc hiện tại.
 */
export const documentService = {
  async uploadDocument(params: {
    workspaceId: string;
    fileName: string;
    sizeBytes: number;
    repositoryId: string;
    folderId: string;
    topics: string[];
    isScanned: boolean;
    uploadedBy: string;
    uploadedByName: string;
    rawText?: string;
    issuingAuthority?: string;
  }): Promise<{ document: Document; content: DocumentContent; chunks: Chunk[] }> {
    const check = validateUploadFile(params.fileName, params.sizeBytes);
    if (!check.valid || !check.format) {
      throw new Error(check.error ?? 'Tệp tải lên không hợp lệ.');
    }
    await delay(220);

    const id = `doc-up-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    const cleanTitle = params.fileName.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
    const today = new Date().toISOString().slice(0, 10);
    const sizeKb = Math.max(4, Math.round(params.sizeBytes / 1024));

    const trimmedRawText = params.rawText?.trim() ?? '';
    const pages: Array<{ pageNumber: number; heading?: string; text: string }> = [];

    if (trimmedRawText.length > 0) {
      // Chia nội dung thật thành từng trang (~900 ký tự/trang) hoặc theo đoạn trống
      const paragraphs = trimmedRawText
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean);
      if (paragraphs.length <= 1) {
        pages.push({
          pageNumber: 1,
          heading: cleanTitle,
          text: trimmedRawText,
        });
      } else {
        let currentBuf = '';
        let pageNum = 1;
        for (const para of paragraphs) {
          if (currentBuf.length > 0 && currentBuf.length + para.length > 900) {
            pages.push({
              pageNumber: pageNum,
              heading: pageNum === 1 ? cleanTitle : `Phần ${pageNum} — ${cleanTitle}`,
              text: currentBuf.trim(),
            });
            pageNum += 1;
            currentBuf = para;
          } else {
            currentBuf = currentBuf ? `${currentBuf}\n\n${para}` : para;
          }
        }
        if (currentBuf.trim()) {
          pages.push({
            pageNumber: pageNum,
            heading: pageNum === 1 ? cleanTitle : `Phần ${pageNum} — ${cleanTitle}`,
            text: currentBuf.trim(),
          });
        }
      }
    } else {
      pages.push(
        {
          pageNumber: 1,
          heading: `Phần I. Thông tin chung — ${cleanTitle}`,
          text: `Văn bản ${cleanTitle} (${params.fileName}) được tiếp nhận ngày ${today} bởi ${params.uploadedByName}. Nội dung tập trung vào các chủ đề: ${
            params.topics.length > 0 ? params.topics.join(', ') : 'Tài liệu lưu trữ'
          }, quy định phạm vi áp dụng và hướng dẫn triển khai cụ thể.`,
        },
        {
          pageNumber: 2,
          heading: 'Phần II. Điều khoản thi hành và hiệu lực',
          text: `Tài liệu ${cleanTitle} đã được hệ thống đọc tự động, chia đoạn theo số trang và lập chỉ mục vector để trợ lý AI trích dẫn chính xác từng đoạn nguồn khi tra cứu.`,
        }
      );
    }

    const pageCount = Math.max(pages.length, 1);
    const summaryExcerpt = pages[0]?.text.slice(0, 220) ?? `Văn bản "${cleanTitle}" vừa được tải lên hệ thống.`;

    const newDoc: Document = {
      id,
      workspaceId: params.workspaceId,
      repositoryId: params.repositoryId,
      folderId: params.folderId,
      title: cleanTitle,
      fileName: params.fileName,
      format: check.format as FileFormat,
      sizeKb,
      pageCount,
      topics: params.topics.length > 0 ? params.topics : ['Tài liệu mới'],
      suggestedTopics: [
        { topic: 'Tài liệu nội bộ', confidence: 91, accepted: false },
      ],
      isScanned: params.isScanned,
      ocrConfidence: params.isScanned ? 95 : undefined,
      status: 'completed',
      processingProgress: 100,
      pipelineSteps: buildPipelineSteps('completed', params.isScanned, 8),
      legalStatus: 'effective',
      version: 'v1.0',
      versions: [
        {
          version: 'v1.0',
          updatedAt: today,
          updatedBy: params.uploadedByName,
          summaryOfChanges: 'Tải lên lần đầu và hoàn tất lập chỉ mục AI.',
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
        documentNumber: `TL-${String(Date.now()).slice(-4)}/2026`,
        issuingAuthority: params.issuingAuthority ?? params.uploadedByName,
        effectiveDate: today.split('-').reverse().join('/'),
        signedBy: params.uploadedByName,
        targetAudience: 'Phạm vi không gian làm việc hiện tại',
        summaryShort: summaryExcerpt,
        summaryDetailed: pages.map((p) => p.text).join('\n\n').slice(0, 600),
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
            : check.format === 'txt'
              ? 'PlainText'
              : 'PyMuPDF',
      totalChars: pages.reduce((sum, p) => sum + p.text.length, 0),
      headings: pages.map((p) => p.heading ?? `Trang ${p.pageNumber}`),
      pages,
    };

    const chunks: Chunk[] = content.pages.map((p, idx) => ({
      id: `chunk-${id}-${idx + 1}`,
      workspaceId: params.workspaceId,
      documentId: id,
      chunkIndex: idx + 1,
      pageNumber: p.pageNumber,
      sectionTitle: p.heading ?? `Trang ${p.pageNumber}`,
      content: p.text,
      tokenCount: Math.max(12, Math.round(p.text.split(/\s+/).length * 1.3)),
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
    await delay(260);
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
      : 'Cập nhật nội dung và tái lập chỉ mục tìm kiếm.';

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
