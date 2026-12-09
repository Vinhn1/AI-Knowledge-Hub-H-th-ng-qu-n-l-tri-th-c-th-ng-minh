import type { Document, Notebook, NotebookArtifactType } from '../types/entities';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export interface GeneratedNotebookArtifact {
  type: NotebookArtifactType;
  title: string;
  generatedAt: string;
  markdown: string;
  summaryText?: string;
  faqItems?: Array<{ q: string; a: string; source: string }>;
  mindmapBranches?: Array<{ branch: string; items: string[] }>;
  comparisonRows?: Array<{ criterion: string; values: string[] }>;
  comparisonHeaders?: string[];
  timelineEvents?: Array<{ date: string; title: string; docNumber: string; detail: string; status: string }>;
}

export type NotebookArtifactResult = GeneratedNotebookArtifact;

/**
 * Service giả lập API Notebook Studio FastAPI: /api/v1/notebooks/{id}/synthesize
 * Sinh 5 định dạng đầu ra từ tập tài liệu trong sổ tay: Tóm tắt, FAQ, Sơ đồ tư duy, Bảng so sánh, Dòng thời gian.
 */
export const notebookService = {
  async generateArtifact(
    notebook: Notebook,
    docs: Document[],
    type: NotebookArtifactType
  ): Promise<GeneratedNotebookArtifact> {
    await delay(300);
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const validDocs = docs.length > 0 ? docs : [];

    if (type === 'summary') {
      const bullets = validDocs
        .map(
          (d, idx) =>
            `${idx + 1}. **${d.title}** (${d.metadata.documentNumber ?? d.version}, hiệu lực ${
              d.metadata.effectiveDate ?? 'hiện hành'
            }): ${d.metadata.summaryShort ?? ''}`
        )
        .join('\n\n');
      const summaryText = `Tổng hợp từ **${validDocs.length} văn bản nguồn** và **${notebook.notes.length} ghi chú đã ghim** trong sổ tay:\n\n${bullets}\n\n**Kết luận khuyến nghị:** Mọi quy trình triển khai cần ưu tiên các văn bản đang ở trạng thái *Còn hiệu lực*, đồng thời đối chiếu chéo các điều khoản mới điều chỉnh về định mức và xác thực điện tử.`;
      return {
        type,
        title: `Bản tóm tắt điều hành — ${notebook.title}`,
        generatedAt: now,
        markdown: summaryText,
        summaryText,
      };
    }

    if (type === 'faq') {
      const faqItems = validDocs.slice(0, 5).map((d) => ({
        q: `Văn bản "${d.title}" áp dụng cho đối tượng nào và điểm quy định chính là gì?`,
        a: `${d.metadata.summaryDetailed ?? d.metadata.summaryShort ?? ''} Đối tượng áp dụng: ${
          d.metadata.targetAudience ?? 'Toàn tổ chức'
        }.`,
        source: `${d.metadata.documentNumber ?? d.fileName} (${
          d.metadata.legalStatus === 'expired' ? 'Đã hết hiệu lực' : 'Còn hiệu lực'
        })`,
      }));
      const markdown = faqItems
        .map((item, idx) => `### Câu hỏi ${idx + 1}: ${item.q}\n${item.a}\n\n*Nguồn trích xuất: ${item.source}*`)
        .join('\n\n');
      return {
        type,
        title: `Câu hỏi thường gặp (FAQ) — ${notebook.title}`,
        generatedAt: now,
        markdown,
        faqItems,
      };
    }

    if (type === 'mindmap') {
      const mindmapBranches = validDocs.slice(0, 5).map((d) => ({
        branch: `${d.metadata.documentNumber ?? d.version} · ${d.title.slice(0, 38)}${d.title.length > 38 ? '…' : ''}`,
        items: [
          `Hiệu lực: ${d.metadata.effectiveDate ?? 'Hiện hành'} (${
            d.metadata.legalStatus === 'expired' ? 'Hết hiệu lực' : 'Còn hiệu lực'
          })`,
          `Chủ đề: ${d.topics.slice(0, 3).join(', ')}`,
          `Cơ quan: ${d.metadata.issuingAuthority ?? 'Ban Giám hiệu'}`,
        ],
      }));
      const markdown = mindmapBranches
        .map((b) => `- **${b.branch}**\n${b.items.map((i) => `  - ${i}`).join('\n')}`)
        .join('\n');
      return {
        type,
        title: `Sơ đồ tư duy cấu trúc tri thức — ${notebook.title}`,
        generatedAt: now,
        markdown,
        mindmapBranches,
      };
    }

    if (type === 'comparison') {
      const topDocs = validDocs.slice(0, 3);
      const comparisonHeaders = [
        'Tiêu chí đối chiếu',
        ...topDocs.map((d) => d.metadata.documentNumber ?? d.title.slice(0, 20)),
      ];
      const comparisonRows = [
        { criterion: 'Tên văn bản', values: topDocs.map((d) => d.title) },
        {
          criterion: 'Tình trạng hiệu lực',
          values: topDocs.map((d) =>
            d.metadata.legalStatus === 'expired'
              ? 'Hết hiệu lực'
              : d.metadata.legalStatus === 'amended'
                ? 'Được sửa đổi một phần'
                : 'Còn hiệu lực'
          ),
        },
        { criterion: 'Ngày hiệu lực', values: topDocs.map((d) => d.metadata.effectiveDate ?? '---') },
        { criterion: 'Cơ quan ban hành', values: topDocs.map((d) => d.metadata.issuingAuthority ?? '---') },
        { criterion: 'Đối tượng áp dụng', values: topDocs.map((d) => d.metadata.targetAudience ?? '---') },
        { criterion: 'Tóm lược trọng tâm', values: topDocs.map((d) => d.metadata.summaryShort ?? '---') },
      ];
      const markdown = [
        `| ${comparisonHeaders.join(' | ')} |`,
        `| ${comparisonHeaders.map(() => '---').join(' | ')} |`,
        ...comparisonRows.map((row) => `| **${row.criterion}** | ${row.values.join(' | ')} |`),
      ].join('\n');
      return {
        type,
        title: `Bảng so sánh đa văn bản — ${notebook.title}`,
        generatedAt: now,
        markdown,
        comparisonHeaders,
        comparisonRows,
      };
    }

    const timelineEvents = [...validDocs]
      .sort((a, b) =>
        (a.metadata.effectiveDate ?? a.uploadedAt).localeCompare(b.metadata.effectiveDate ?? b.uploadedAt)
      )
      .map((d) => ({
        date: d.metadata.effectiveDate ?? d.uploadedAt,
        title: d.title,
        docNumber: d.metadata.documentNumber ?? d.version,
        detail: d.metadata.summaryShort ?? '',
        status:
          d.metadata.legalStatus === 'expired'
            ? 'Hết hiệu lực'
            : d.metadata.legalStatus === 'amended'
              ? 'Được sửa đổi'
              : 'Còn hiệu lực',
      }));
    const markdown = timelineEvents
      .map((e) => `- **${e.date}** (${e.docNumber} · ${e.status}): **${e.title}** — ${e.detail}`)
      .join('\n');

    return {
      type: 'timeline',
      title: `Dòng thời gian hiệu lực văn bản — ${notebook.title}`,
      generatedAt: now,
      markdown,
      timelineEvents,
    };
  },
};
