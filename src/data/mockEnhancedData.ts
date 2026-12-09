import type {
  AccessLevel,
  ChatConversation,
  Document,
  DocumentRelation,
  EvalRunResult,
  EvalTestCase,
  LegalStatus,
  Notebook,
  OcrReviewBlock,
} from '../types/entities';

export interface DocEnhancement {
  legalStatus: LegalStatus;
  expiryDate?: string;
  accessLevel: AccessLevel;
  allowedDepartments?: string[];
  relations?: DocumentRelation[];
  ocrReviewBlocks?: OcrReviewBlock[];
}

export const DOCUMENT_LEGAL_ENRICHMENT: Record<string, DocEnhancement> = {
  'doc-dt-01': {
    legalStatus: 'effective',
    accessLevel: 'public_org',
    relations: [
      {
        id: 'rel-dt01-1',
        targetDocId: 'doc-dt-07',
        targetDocNumber: '815/QĐ-ĐHCNTT',
        targetTitle: 'Quy chế đào tạo trình độ đại học ban hành năm 2023 (bản cũ)',
        relationType: 'replaces',
        effectiveDate: '01/09/2026',
        note: 'Thay thế toàn bộ Quy chế đào tạo 2023; nâng tỷ trọng điểm quá trình từ 30% lên 40% và chuẩn hóa văn bằng ký số.',
      },
      {
        id: 'rel-dt01-2',
        targetDocId: 'doc-dt-02',
        targetDocNumber: '412/HD-ĐT',
        targetTitle: 'Hướng dẫn quy trình xét tốt nghiệp và cấp phát văn bằng điện tử năm 2026',
        relationType: 'supplements',
        effectiveDate: '15/10/2026',
        note: 'Văn bản hướng dẫn chi tiết Điều 28 về 04 đợt xét tốt nghiệp và phát hành văn bằng điện tử gắn mã QR.',
      },
      {
        id: 'rel-dt01-3',
        targetDocId: 'doc-dt-08',
        targetDocNumber: '620/QĐ-ĐT',
        targetTitle: 'Quy định chuẩn đầu ra ngoại ngữ và chuyển đổi chứng chỉ quốc tế',
        relationType: 'supplements',
        effectiveDate: '01/09/2026',
        note: 'Quy định chi tiết bảng quy đổi VSTEP B1 / IELTS ≥ 5.0 / TOEIC 4 kỹ năng cho Điều 28.',
      },
    ],
  },
  'doc-dt-02': {
    legalStatus: 'effective',
    accessLevel: 'public_org',
    relations: [
      {
        id: 'rel-dt02-1',
        targetDocId: 'doc-dt-01',
        targetDocNumber: '1240/QĐ-ĐHCNTT',
        targetTitle: 'Quy chế đào tạo trình độ đại học và điều kiện công nhận kết quả học tập',
        relationType: 'legal_basis',
        effectiveDate: '01/09/2026',
        note: 'Ban hành căn cứ theo Điều 28 của Quy chế đào tạo 1240/QĐ-ĐHCNTT.',
      },
      {
        id: 'rel-dt02-2',
        targetDocId: 'doc-hc-01',
        targetDocNumber: '108/KH-CĐS',
        targetTitle: 'Kế hoạch Chuyển đổi số toàn diện giai đoạn 2025–2030',
        relationType: 'legal_basis',
        effectiveDate: '01/01/2025',
        note: 'Thực hiện mục tiêu số hóa hồ sơ và phát hành 100% văn bằng điện tử ký số.',
      },
    ],
  },
  'doc-dt-03': {
    legalStatus: 'amended',
    accessLevel: 'public_org',
    relations: [
      {
        id: 'rel-dt03-1',
        targetDocId: 'doc-dt-06',
        targetDocNumber: 'CTĐT-AI-2026',
        targetTitle: 'Khung chương trình đào tạo ngành Trí tuệ nhân tạo khóa 2026–2030',
        relationType: 'amended_by',
        effectiveDate: '15/06/2026',
        note: 'Điều chỉnh bổ sung 120 chỉ tiêu và ngưỡng điểm sàn 21.00 cho nhóm ngành Trí tuệ nhân tạo & Vi mạch.',
      },
      {
        id: 'rel-dt03-2',
        targetDocId: 'doc-dt-05',
        targetDocNumber: '512/QĐ-CTSV',
        targetTitle: 'Quy định về học bổng khuyến khích học tập và miễn giảm học phí',
        relationType: 'supplements',
        effectiveDate: '01/09/2026',
        note: 'Dẫn chiếu chính sách duy trì học bổng tài năng từ năm thứ 2 theo mức GPA ≥ 3.20.',
      },
    ],
  },
  'doc-dt-07': {
    legalStatus: 'expired',
    expiryDate: '31/08/2026',
    accessLevel: 'public_org',
    relations: [
      {
        id: 'rel-dt07-1',
        targetDocId: 'doc-dt-01',
        targetDocNumber: '1240/QĐ-ĐHCNTT',
        targetTitle: 'Quy chế đào tạo trình độ đại học và điều kiện công nhận kết quả học tập',
        relationType: 'replaced_by',
        effectiveDate: '01/09/2026',
        note: 'ĐÃ HẾT HIỆU LỰC toàn bộ từ 01/09/2026 — Bị thay thế bởi Quyết định 1240/QĐ-ĐHCNTT.',
      },
    ],
  },
  'doc-dt-08': {
    legalStatus: 'effective',
    accessLevel: 'public_org',
    relations: [
      {
        id: 'rel-dt08-1',
        targetDocId: 'doc-dt-01',
        targetDocNumber: '1240/QĐ-ĐHCNTT',
        targetTitle: 'Quy chế đào tạo trình độ đại học và điều kiện công nhận kết quả học tập',
        relationType: 'legal_basis',
        effectiveDate: '01/09/2026',
        note: 'Cụ thể hóa chuẩn đầu ra ngoại ngữ Bậc 3/6 theo Khung 6 bậc Việt Nam.',
      },
    ],
  },
  'doc-ns-01': {
    legalStatus: 'effective',
    accessLevel: 'department_only',
    allowedDepartments: ['Phòng Tổ chức – Hành chính', 'Phòng Đào tạo Đại học', 'Ban Giám hiệu', 'Trung tâm Công nghệ Thông tin'],
    relations: [
      {
        id: 'rel-ns01-1',
        targetDocId: 'doc-ns-08',
        targetDocNumber: '188/QĐ-TCHC',
        targetTitle: 'Quy chế nâng bậc lương viên chức ban hành năm 2023 (bản cũ)',
        relationType: 'replaces',
        effectiveDate: '01/01/2026',
        note: 'Thay thế bản 2023; bổ sung tiêu chí sáng kiến chuyển đổi số và công bố quốc tế Q1 để xét nâng lương trước thời hạn.',
      },
    ],
  },
  'doc-ns-02': {
    legalStatus: 'effective',
    accessLevel: 'restricted',
    allowedDepartments: ['Phòng Tổ chức – Hành chính', 'Ban Giám hiệu'],
  },
  'doc-ns-04': {
    legalStatus: 'effective',
    accessLevel: 'confidential',
    allowedDepartments: ['Ban Giám hiệu', 'Phòng Tổ chức – Hành chính'],
  },
  'doc-ns-08': {
    legalStatus: 'expired',
    expiryDate: '31/12/2025',
    accessLevel: 'department_only',
    allowedDepartments: ['Phòng Tổ chức – Hành chính', 'Ban Giám hiệu'],
    relations: [
      {
        id: 'rel-ns08-1',
        targetDocId: 'doc-ns-01',
        targetDocNumber: '305/QĐ-TCHC',
        targetTitle: 'Quy chế xét nâng bậc lương thường xuyên và nâng lương trước thời hạn năm 2026',
        relationType: 'replaced_by',
        effectiveDate: '01/01/2026',
        note: 'Hết hiệu lực từ 01/01/2026 — Áp dụng Quy chế mới 305/QĐ-TCHC.',
      },
    ],
  },
  'doc-kh-01': {
    legalStatus: 'effective',
    accessLevel: 'public_org',
    relations: [
      {
        id: 'rel-kh01-1',
        targetDocId: 'doc-kh-02',
        targetDocNumber: '725/QĐ-KHCN',
        targetTitle: 'Chính sách khen thưởng công bố quốc tế ISI/Scopus và sở hữu trí tuệ',
        relationType: 'supplements',
        effectiveDate: '01/02/2026',
        note: 'Hướng dẫn mức thưởng bài báo Q1 (60–80 triệu), Q2 (40 triệu) và bằng sáng chế quốc gia.',
      },
      {
        id: 'rel-kh01-2',
        targetDocId: 'doc-ns-01',
        targetDocNumber: '305/QĐ-TCHC',
        targetTitle: 'Quy chế xét nâng bậc lương thường xuyên và nâng lương trước thời hạn năm 2026',
        relationType: 'supplements',
        effectiveDate: '01/01/2026',
        note: 'Thành tích chủ trì 02 bài báo Q1 được tính xét nâng lương trước thời hạn 12 tháng.',
      },
    ],
  },
  'doc-kh-02': {
    legalStatus: 'effective',
    accessLevel: 'public_org',
    relations: [
      {
        id: 'rel-kh02-1',
        targetDocId: 'doc-kh-01',
        targetDocNumber: '708/QĐ-KHCN',
        targetTitle: 'Quy định quản lý hoạt động nghiên cứu khoa học và chuyển giao công nghệ',
        relationType: 'legal_basis',
        effectiveDate: '15/01/2026',
        note: 'Căn cứ định mức và phân loại công bố quốc tế tại Quyết định 708/QĐ-KHCN.',
      },
    ],
  },
  'doc-hc-01': {
    legalStatus: 'effective',
    accessLevel: 'public_org',
    relations: [
      {
        id: 'rel-hc01-1',
        targetDocId: 'doc-dt-02',
        targetDocNumber: '412/HD-ĐT',
        targetTitle: 'Hướng dẫn quy trình xét tốt nghiệp và cấp phát văn bằng điện tử năm 2026',
        relationType: 'supplements',
        effectiveDate: '15/10/2026',
        note: 'Triển khai trụ cột số hóa hồ sơ học vụ và văn bằng điện tử có chữ ký số.',
      },
    ],
  },
};

export function createDefaultOcrReviewBlocks(doc: Document): OcrReviewBlock[] {
  if (!doc.isScanned) return [];
  const isError = doc.status === 'error';
  return [
    {
      id: `ocr-blk-${doc.id}-1`,
      pageNumber: 1,
      regionLabel: 'Tiêu ngữ & Số hiệu văn bản',
      boundingBox: { topPct: 8, leftPct: 6, widthPct: 88, heightPct: 16 },
      rawOcrText: isError
        ? `TRƯỜNG ĐH CÔNG NGHỆ & TRI THỨC — Số: ${doc.metadata.documentNumber ?? '209/QĐ-HC'} (vệt dấu đóng mờ)`
        : `TRƯỜNG ĐH CÔNG NGHỆ & TRI THỨC — Số: ${doc.metadata.documentNumber ?? '114/QĐ-HC'}`,
      correctedText: `TRƯỜNG ĐH CÔNG NGHỆ & TRI THỨC — Số: ${doc.metadata.documentNumber ?? '209/QĐ-HC'}`,
      confidence: isError ? 61 : 96,
      verified: !isError,
    },
    {
      id: `ocr-blk-${doc.id}-2`,
      pageNumber: 1,
      regionLabel: 'Nội dung điều khoản chính (Vùng bảng & dấu thanh)',
      boundingBox: { topPct: 32, leftPct: 6, widthPct: 88, heightPct: 34 },
      rawOcrText: isError
        ? 'Điều 4. Các đơn vị thực hiện quy trinh luu tru hồ sơ điện tư đạt chuẩn độ phân giai 300 DPl và ký số tập trung truớc ngày 01/01/2027.'
        : doc.metadata.summaryShort ?? 'Nội dung trích xuất đạt độ tin cậy cao từ bản scan.',
      correctedText: isError
        ? 'Điều 4. Các đơn vị thực hiện quy trình lưu trữ hồ sơ điện tử đạt chuẩn độ phân giải 300 DPI và ký số tập trung trước ngày 01/01/2027.'
        : doc.metadata.summaryShort ?? 'Nội dung trích xuất đạt độ tin cậy cao từ bản scan.',
      confidence: isError ? 58 : 94,
      verified: !isError,
    },
    {
      id: `ocr-blk-${doc.id}-3`,
      pageNumber: 1,
      regionLabel: 'Chữ ký & Đóng dấu cơ quan ban hành',
      boundingBox: { topPct: 72, leftPct: 48, widthPct: 44, heightPct: 18 },
      rawOcrText: isError
        ? `HIỆU TRUỞNG — ${doc.metadata.signedBy ?? 'GS.TS. Nguyễn Văn Thành'} [Dấu đỏ che 15% chữ]`
        : `HIỆU TRƯỞNG — ${doc.metadata.signedBy ?? 'GS.TS. Nguyễn Văn Thành'}`,
      correctedText: `HIỆU TRƯỞNG — ${doc.metadata.signedBy ?? 'GS.TS. Nguyễn Văn Thành'}`,
      confidence: isError ? 64 : 93,
      verified: !isError,
    },
  ];
}

/**
 * 7 kịch bản hội thoại mẫu phong phú:
 * - 5 kịch bản hỏi đáp đa văn bản có trích dẫn số trang
 * - 1 kịch bản "Không đủ căn cứ" (từ chối trả lời + gợi ý tải văn bản)
 * - 1 kịch bản trích dẫn văn bản HẾT HIỆU LỰC (kèm cảnh báo đỏ và liên kết văn bản thay thế)
 */
export const ENHANCED_CONVERSATIONS: ChatConversation[] = [
  {
    id: 'conv-1',
    title: 'Điều kiện xét tốt nghiệp đại học 2026',
    scopes: [{ id: 'all', type: 'all', label: 'Toàn bộ hệ thống' }],
    createdAt: '2026-11-28 20:40',
    updatedAt: '2026-11-28 20:42',
    messages: [
      {
        id: 'm-1',
        role: 'user',
        content: 'Quy định về điều kiện xét tốt nghiệp trình độ đại học như thế nào?',
        createdAt: '2026-11-28 20:40',
      },
      {
        id: 'm-2',
        role: 'assistant',
        createdAt: '2026-11-28 20:41',
        feedback: 'helpful',
        groundingLevel: 'full',
        groundingScore: 97,
        followUpQuestions: [
          'Hạng tốt nghiệp Xuất sắc/Giỏi bị hạ bậc trong những trường hợp nào?',
          'Chứng chỉ TOEIC và IELTS bao nhiêu điểm thì đạt chuẩn đầu ra ngoại ngữ?',
          'So sánh điều kiện tốt nghiệp năm 2026 với quy chế cũ năm 2023?',
        ],
        content: `Dựa trên các văn bản quy chế hiện hành trong kho **Đào tạo**, sinh viên đại học chính quy được xét và công nhận tốt nghiệp khi đáp ứng đồng thời **05 điều kiện bắt buộc** [1]:

| STT | Tiêu chí xét tốt nghiệp | Yêu cầu cụ thể theo quy định hiện hành |
| --- | --- | --- |
| 1 | **Khối lượng tín chỉ** | Tích lũy đủ học phần và khối lượng **125–150 tín chỉ** theo đúng chương trình đào tạo của ngành [1] |
| 2 | **Điểm trung bình (GPA)** | Điểm trung bình tích lũy toàn khóa đạt từ **2.00 / 4.00** trở lên [1] |
| 3 | **Chuẩn đầu ra ngoại ngữ** | Đạt tối thiểu **Bậc 3/6** (VSTEP B1) hoặc **IELTS ≥ 5.0 / TOEFL iBT ≥ 45 / TOEIC 4 kỹ năng** tương đương [1][3] |
| 4 | **Chứng chỉ bắt buộc** | Hoàn thành **Giáo dục Quốc phòng – An ninh**, **Giáo dục Thể chất** và chứng chỉ Tin học ứng dụng/MOS [1][2] |
| 5 | **Kỷ luật & Nghĩa vụ** | Không bị truy cứu trách nhiệm hình sự, không đang bị kỷ luật mức đình chỉ; hoàn tất học phí & thư viện [1][2] |

### Thủ tục nộp hồ sơ & văn bằng điện tử
- Nhà trường tổ chức **04 đợt xét tốt nghiệp** định kỳ vào tháng 3, 6, 9, 12; hồ sơ nộp trực tuyến trên Cổng đào tạo trước ngày 05 của tháng xét [2].
- Hạng tốt nghiệp Xuất sắc/Giỏi sẽ bị **hạ một bậc** nếu tổng số tín chỉ học lại vượt quá **5%** khối lượng chương trình hoặc từng bị kỷ luật từ mức cảnh cáo trở lên [2].
- Văn bằng được phát hành song song bản giấy và **văn bằng điện tử ký số tích hợp mã QR** [2].`,
        sources: [
          {
            id: 'src-1',
            citationIndex: 1,
            documentId: 'doc-dt-01',
            documentTitle: 'Quy chế đào tạo trình độ đại học và điều kiện công nhận kết quả học tập',
            documentNumber: '1240/QĐ-ĐHCNTT',
            legalStatus: 'effective',
            repositoryName: 'Đào tạo',
            pageNumber: 22,
            chunkId: 'chunk-doc-dt-01-3',
            sectionTitle: 'Điều 28. Điều kiện xét và công nhận tốt nghiệp đại học',
            excerpt:
              'Sinh viên được xét công nhận tốt nghiệp khi đáp ứng đồng thời 05 điều kiện: (1) Tích lũy đủ số học phần và khối lượng tín chỉ tối thiểu theo chương trình đào tạo (125–150 tín chỉ tùy ngành); (2) Điểm trung bình tích lũy toàn khóa đạt từ 2.00 trở lên theo thang điểm 4; (3) Đạt chuẩn đầu ra ngoại ngữ bậc 3/6 theo Khung năng lực ngoại ngữ 6 bậc dùng cho Việt Nam (hoặc IELTS từ 5.0 / TOEIC 4 kỹ năng đạt chuẩn tương đương); (4) Hoàn thành chứng chỉ Giáo dục Quốc phòng – An ninh và Giáo dục Thể chất; (5) Tại thời điểm xét không bị truy cứu trách nhiệm hình sự hoặc đang trong thời gian bị kỷ luật mức đình chỉ học tập.',
            relevanceScore: 98,
          },
          {
            id: 'src-2',
            citationIndex: 2,
            documentId: 'doc-dt-02',
            documentTitle: 'Hướng dẫn quy trình xét tốt nghiệp và cấp phát văn bằng điện tử năm 2026',
            documentNumber: '412/HD-ĐT',
            legalStatus: 'effective',
            repositoryName: 'Đào tạo',
            pageNumber: 8,
            chunkId: 'chunk-doc-dt-02-2',
            sectionTitle: 'Mục 3. Hạ bậc hạng tốt nghiệp và cấp văn bằng ký số',
            excerpt:
              'Hạng tốt nghiệp Xuất sắc và Giỏi sẽ bị giảm đi một mức nếu khối lượng các học phần phải học lại vượt quá 5% tổng số tín chỉ quy định của chương trình đào tạo, hoặc sinh viên đã bị kỷ luật từ mức cảnh cáo trở lên trong thời gian học. Văn bằng tốt nghiệp được phát hành song song bản giấy và bản điện tử ký số tích hợp mã QR tra cứu công khai.',
            relevanceScore: 94,
          },
          {
            id: 'src-3',
            citationIndex: 3,
            documentId: 'doc-dt-08',
            documentTitle: 'Quy định chuẩn đầu ra ngoại ngữ và chuyển đổi chứng chỉ quốc tế',
            documentNumber: '620/QĐ-ĐT',
            legalStatus: 'effective',
            repositoryName: 'Đào tạo',
            pageNumber: 4,
            chunkId: 'chunk-doc-dt-08-1',
            sectionTitle: 'Điều 4. Bảng quy đổi chứng chỉ ngoại ngữ xét tốt nghiệp',
            excerpt:
              'Chuẩn đầu ra tối thiểu bậc 3/6 (VSTEP B1) được quy đổi tương đương: IELTS Academic ≥ 5.0, TOEFL iBT ≥ 45, TOEIC Nghe-Đọc ≥ 550 kết hợp Nói-Viết ≥ 220, hoặc JLPT N3.',
            relevanceScore: 92,
          },
        ],
      },
    ],
  },
  {
    id: 'conv-expired',
    title: 'Cảnh báo hiệu lực: Quy chế đào tạo 2023 (Hết hiệu lực)',
    scopes: [{ id: 'doc-dt-07', type: 'document', label: 'Tài liệu: Quy chế đào tạo 2023 (Hết hiệu lực)' }],
    createdAt: '2026-11-28 19:10',
    updatedAt: '2026-11-28 19:12',
    messages: [
      {
        id: 'm-exp-1',
        role: 'user',
        content: 'Theo Quy chế đào tạo năm 2023 (815/QĐ-ĐHCNTT), tỷ trọng điểm quá trình và chuẩn ngoại ngữ được tính như thế nào?',
        createdAt: '2026-11-28 19:10',
      },
      {
        id: 'm-exp-2',
        role: 'assistant',
        createdAt: '2026-11-28 19:11',
        groundingLevel: 'full',
        groundingScore: 95,
        followUpQuestions: [
          'Tỷ trọng điểm quá trình theo Quy chế mới 1240/QĐ-ĐHCNTT năm 2026 là bao nhiêu?',
          'Mở so sánh chi tiết Điều 14 giữa bản 2023 và bản 2026',
        ],
        content: `Nội dung dưới đây được trích từ **Quy chế đào tạo trình độ đại học năm 2023 (815/QĐ-ĐHCNTT)** — lưu ý văn bản này **ĐÃ HẾT HIỆU LỰC từ 01/09/2026** và đã bị thay thế bởi **1240/QĐ-ĐHCNTT** [1]:

- **Tỷ trọng điểm học phần (quy định cũ):** Điểm quá trình chiếm **30%** và điểm thi kết thúc học phần chiếm **70%** (từ 01/09/2026 đã đổi sang tỷ lệ **40% – 60%** theo văn bản thay thế) [1].
- **Chuẩn đầu ra ngoại ngữ (quy định cũ):** Yêu cầu chứng chỉ B1 nội bộ hoặc TOEIC 2 kỹ năng đạt từ **450 điểm** trở lên [1].

*Khuyến nghị nghiệp vụ: Không áp dụng các định mức trên cho hồ sơ xét học vụ từ học kỳ I năm học 2026–2027. Vui lòng chuyển sang đối chiếu trực tiếp văn bản thay thế **1240/QĐ-ĐHCNTT**.*`,
        sources: [
          {
            id: 'src-exp-1',
            citationIndex: 1,
            documentId: 'doc-dt-07',
            documentTitle: 'Quy chế đào tạo trình độ đại học ban hành năm 2023 (bản cũ)',
            documentNumber: '815/QĐ-ĐHCNTT',
            legalStatus: 'expired',
            replacedByDocId: 'doc-dt-01',
            replacedByLabel: '1240/QĐ-ĐHCNTT — Quy chế đào tạo 2026',
            repositoryName: 'Đào tạo',
            pageNumber: 9,
            chunkId: 'chunk-doc-dt-07-1',
            sectionTitle: 'Điều 14. Đánh giá điểm học phần (Bản năm 2023 — Hết hiệu lực)',
            excerpt:
              'Điểm học phần được tính từ điểm quá trình chiếm 30% và điểm thi kết thúc học phần chiếm 70%. Chuẩn đầu ra ngoại ngữ áp dụng chứng chỉ B1 nội bộ hoặc TOEIC 2 kỹ năng từ 450 điểm.',
            relevanceScore: 95,
          },
        ],
      },
    ],
  },
  {
    id: 'conv-2',
    title: 'Điều kiện xét nâng bậc lương viên chức 2026',
    scopes: [{ id: 'repo-nhansu', type: 'repository', label: 'Kho: Nhân sự' }],
    createdAt: '2026-11-27 14:15',
    updatedAt: '2026-11-27 14:18',
    messages: [
      {
        id: 'm-3',
        role: 'user',
        content: 'Điều kiện để được xét nâng bậc lương thường xuyên và trước thời hạn là gì?',
        createdAt: '2026-11-27 14:15',
      },
      {
        id: 'm-4',
        role: 'assistant',
        createdAt: '2026-11-27 14:16',
        groundingLevel: 'full',
        groundingScore: 96,
        followUpQuestions: [
          'Hội đồng Lương tổ chức xét duyệt mấy đợt trong năm?',
          'Chủ trì bài báo quốc tế Q1 được nâng lương trước bao nhiêu tháng?',
        ],
        content: `Theo **Quy chế xét nâng bậc lương năm 2026 (số 305/QĐ-TCHC)** kết hợp quy định khen thưởng nghiên cứu khoa học [1][2]:

### 1. Nâng bậc lương thường xuyên [1]
- **Thời gian giữ bậc:** Đủ **03 năm (36 tháng)** với ngạch trình độ đại học trở lên; đủ **02 năm (24 tháng)** với ngạch cao đẳng trở xuống [1].
- **Chất lượng công tác:** Xếp loại từ *"Hoàn thành nhiệm vụ"* trở lên và không vi phạm kỷ luật từ hình thức khiển trách trong suốt thời gian giữ bậc [1].

### 2. Nâng bậc lương trước thời hạn do lập thành tích xuất sắc [2]
- **Trước 12 tháng:** Đạt Huân chương Lao động, Bằng khen Thủ tướng, Chiến sĩ thi đua cấp Bộ, hoặc chủ trì **02 bài báo quốc tế Q1** [2].
- **Trước 09 tháng:** Đạt Bằng khen cấp Bộ/UBND Thành phố hoặc chủ trì đề tài NCKH cấp Bộ nghiệm thu loại Tốt [2].
- **Trước 06 tháng:** Đạt Chiến sĩ thi đua cơ sở 02 năm liên tiếp hoặc có **sáng kiến chuyển đổi số** được Hội đồng Trường công nhận áp dụng hiệu quả [2].
- *Lưu ý:* Không xét nâng lương trước thời hạn hai lần liên tiếp trong cùng một ngạch [2].`,
        sources: [
          {
            id: 'src-4',
            citationIndex: 1,
            documentId: 'doc-ns-01',
            documentTitle: 'Quy chế xét nâng bậc lương thường xuyên và nâng lương trước thời hạn năm 2026',
            documentNumber: '305/QĐ-TCHC',
            legalStatus: 'effective',
            repositoryName: 'Nhân sự',
            pageNumber: 4,
            chunkId: 'chunk-doc-ns-01-1',
            sectionTitle: 'Điều 5. Điều kiện và thời gian xét nâng bậc lương thường xuyên',
            excerpt:
              'Viên chức và người lao động được xét nâng một bậc lương thường xuyên khi đủ 03 năm (36 tháng) đối với ngạch đại học trở lên; đủ 02 năm (24 tháng) đối với ngạch cao đẳng trở xuống; được đánh giá từ Hoàn thành nhiệm vụ trở lên và không bị kỷ luật.',
            relevanceScore: 97,
          },
          {
            id: 'src-5',
            citationIndex: 2,
            documentId: 'doc-ns-01',
            documentTitle: 'Quy chế xét nâng bậc lương thường xuyên và nâng lương trước thời hạn năm 2026',
            documentNumber: '305/QĐ-TCHC',
            legalStatus: 'effective',
            repositoryName: 'Nhân sự',
            pageNumber: 9,
            chunkId: 'chunk-doc-ns-01-2',
            sectionTitle: 'Điều 11. Điều kiện xét nâng bậc lương trước thời hạn do lập thành tích xuất sắc',
            excerpt:
              'Trước thời hạn 12 tháng: chủ trì 02 bài báo quốc tế Q1 hoặc Bằng khen Thủ tướng; Trước 09 tháng: Bằng khen cấp Bộ; Trước 06 tháng: Chiến sĩ thi đua cơ sở 02 năm liên tiếp hoặc sáng kiến chuyển đổi số hiệu quả.',
            relevanceScore: 95,
          },
        ],
      },
    ],
  },
  {
    id: 'conv-nckh',
    title: 'Định mức giờ NCKH & thưởng công bố quốc tế',
    scopes: [{ id: 'repo-khcn', type: 'repository', label: 'Kho: Khoa học công nghệ' }],
    createdAt: '2026-11-27 10:20',
    updatedAt: '2026-11-27 10:22',
    messages: [
      {
        id: 'm-kh-1',
        role: 'user',
        content: 'Văn bản nào quy định về công tác nghiên cứu khoa học và mức thưởng bài báo quốc tế Q1/Q2?',
        createdAt: '2026-11-27 10:20',
      },
      {
        id: 'm-kh-2',
        role: 'assistant',
        createdAt: '2026-11-27 10:21',
        groundingLevel: 'full',
        groundingScore: 96,
        followUpQuestions: [
          'Đề tài NCKH sinh viên được hỗ trợ kinh phí bao nhiêu?',
          'Bằng sáng chế quốc gia được thưởng mức nào?',
        ],
        content: `Công tác nghiên cứu khoa học và thưởng công bố quốc tế được điều chỉnh đồng bộ bởi **02 văn bản đang có hiệu lực** [1][2]:

| Hạng mục | Quy định định mức / Mức thưởng hiện hành | Nguồn |
| --- | --- | --- |
| **Định mức giờ NCKH/năm** | Giáo sư **900 giờ** · PGS **750 giờ** · GV chính **600 giờ** · Giảng viên **500 giờ** | [1] |
| **Đề tài trọng điểm cấp Trường** | Tài trợ tối đa **120 triệu đồng** (yêu cầu ≥ 01 bài SCIE/Scopus Q2) | [1] |
| **Bài báo quốc tế Q1** | Thưởng **60 triệu đồng** (**80 triệu đồng** nếu thuộc Top 10% tạp chí đầu ngành) | [2] |
| **Bài báo quốc tế Q2** | Thưởng **40 triệu đồng**; Bằng sáng chế quốc gia thưởng **80 triệu đồng** | [2] |`,
        sources: [
          {
            id: 'src-kh-1',
            citationIndex: 1,
            documentId: 'doc-kh-01',
            documentTitle: 'Quy định quản lý hoạt động nghiên cứu khoa học và chuyển giao công nghệ',
            documentNumber: '708/QĐ-KHCN',
            legalStatus: 'effective',
            repositoryName: 'Khoa học công nghệ',
            pageNumber: 6,
            chunkId: 'chunk-doc-kh-01-1',
            sectionTitle: 'Điều 7. Định mức giờ chuẩn nghiên cứu khoa học hằng năm',
            excerpt:
              'Định mức giờ chuẩn nghiên cứu khoa học hằng năm: Giáo sư 900 giờ, Phó Giáo sư 750 giờ, Giảng viên chính 600 giờ, Giảng viên 500 giờ. Đề tài trọng điểm cấp Trường được tài trợ tối đa 120 triệu đồng.',
            relevanceScore: 97,
          },
          {
            id: 'src-kh-2',
            citationIndex: 2,
            documentId: 'doc-kh-02',
            documentTitle: 'Chính sách khen thưởng công bố quốc tế ISI/Scopus và sở hữu trí tuệ',
            documentNumber: '725/QĐ-KHCN',
            legalStatus: 'effective',
            repositoryName: 'Khoa học công nghệ',
            pageNumber: 3,
            chunkId: 'chunk-doc-kh-02-1',
            sectionTitle: 'Điều 4. Mức thưởng công bố quốc tế và bằng sáng chế',
            excerpt:
              'Bài báo công bố trên tạp chí thuộc danh mục SCIE/SSCI Q1 được thưởng 60 triệu đồng (Top 10% thưởng 80 triệu đồng), Q2 thưởng 40 triệu đồng; Bằng độc quyền sáng chế quốc gia thưởng 80 triệu đồng.',
            relevanceScore: 95,
          },
        ],
      },
    ],
  },
  {
    id: 'conv-tuyensinh',
    title: 'Tổng hợp quy định Tuyển sinh & Học bổng 2026',
    scopes: [{ id: 'repo-daotao', type: 'repository', label: 'Kho: Đào tạo' }],
    createdAt: '2026-11-26 16:30',
    updatedAt: '2026-11-26 16:32',
    messages: [
      {
        id: 'm-ts-1',
        role: 'user',
        content: 'Hãy tổng hợp các quy định về tuyển sinh đại học chính quy và học bổng tài năng năm 2026.',
        createdAt: '2026-11-26 16:30',
      },
      {
        id: 'm-ts-2',
        role: 'assistant',
        createdAt: '2026-11-26 16:31',
        groundingLevel: 'full',
        groundingScore: 95,
        followUpQuestions: [
          'Ngành Trí tuệ nhân tạo yêu cầu điểm sàn môn Toán tối thiểu bao nhiêu?',
          'Điều kiện duy trì học bổng tài năng cho năm học thứ 2 là gì?',
        ],
        content: `Tổng hợp quy định **Tuyển sinh đại học chính quy 2026 (tổng chỉ tiêu 4.200 sinh viên)** và chính sách học bổng đi kèm [1][2]:

| Phương thức xét tuyển | Tỷ trọng | Yêu cầu ngưỡng đầu vào |
| --- | --- | --- |
| **PT1 – Tuyển thẳng & ưu tiên** | **5%** | Theo quy chế của Bộ GD&ĐT [1] |
| **PT2 – Điểm thi THPT 2026** | **50%** | Điểm sàn từ **18.00** (nhóm ngành AI, Thiết kế vi mạch, KHDL từ **21.00**, Toán ≥ 7.0) [1] |
| **PT3 – Đánh giá năng lực ĐHQG** | **30%** | Điểm bài thi đạt tối thiểu **700 / 1.200 điểm** [1] |
| **PT4 – Học bạ + Ngoại ngữ/HSG** | **15%** | Học bạ 6 học kỳ kết hợp **IELTS ≥ 5.5** hoặc giải HSG cấp tỉnh [1] |

### Chính sách học bổng tài năng & khuyến khích học tập
- **Học bổng tài năng tuyển sinh:** Miễn **100% học phí năm nhất** (34 triệu đồng) cho thủ khoa hoặc thí sinh đạt giải Quốc gia, duy trì khi GPA ≥ 3.20 [1].
- **Học bổng khuyến khích học tập:** Loại Xuất sắc **120% học phí** (GPA ≥ 3.60, ĐRL ≥ 90), Giỏi **100%**, Khá **70%** [2].`,
        sources: [
          {
            id: 'src-ts-1',
            citationIndex: 1,
            documentId: 'doc-dt-03',
            documentTitle: 'Đề án và Quy định tuyển sinh đại học chính quy năm 2026',
            documentNumber: '890/QĐ-ĐHCNTT',
            legalStatus: 'amended',
            repositoryName: 'Đào tạo',
            pageNumber: 5,
            chunkId: 'chunk-doc-dt-03-1',
            sectionTitle: 'Điều 4. Các phương thức tuyển sinh và phân bổ chỉ tiêu',
            excerpt:
              'Năm 2026, tổng chỉ tiêu tuyển sinh hệ đại học chính quy là 4.200 sinh viên, áp dụng 04 phương thức độc lập: PT1 (5%), PT2 Điểm thi THPT (50%), PT3 ĐGNL ĐHQG từ 700/1200 (30%), PT4 Học bạ + IELTS ≥ 5.5 (15%).',
            relevanceScore: 96,
          },
          {
            id: 'src-ts-2',
            citationIndex: 2,
            documentId: 'doc-dt-05',
            documentTitle: 'Quy định về học bổng khuyến khích học tập và miễn giảm học phí',
            documentNumber: '512/QĐ-CTSV',
            legalStatus: 'effective',
            repositoryName: 'Đào tạo',
            pageNumber: 3,
            chunkId: 'chunk-doc-dt-05-1',
            sectionTitle: 'Điều 5. Tiêu chuẩn và mức cấp học bổng khuyến khích học tập',
            excerpt:
              'Loại Xuất sắc: GPA học kỳ ≥ 3.60 và điểm rèn luyện ≥ 90, mức cấp bằng 120% mức học phí học kỳ. Loại Giỏi: 100% học phí. Loại Khá: 70% học phí.',
            relevanceScore: 93,
          },
        ],
      },
    ],
  },
  {
    id: 'conv-cds',
    title: 'Văn bản về Chuyển đổi số & Văn phòng không giấy',
    scopes: [{ id: 'all', type: 'all', label: 'Toàn bộ hệ thống' }],
    createdAt: '2026-11-26 11:05',
    updatedAt: '2026-11-26 11:08',
    messages: [
      {
        id: 'm-cds-1',
        role: 'user',
        content: 'Những văn bản nào đề cập đến công tác chuyển đổi số và số hóa hồ sơ?',
        createdAt: '2026-11-26 11:05',
      },
      {
        id: 'm-cds-2',
        role: 'assistant',
        createdAt: '2026-11-26 11:06',
        groundingLevel: 'full',
        groundingScore: 94,
        followUpQuestions: [
          'Chuẩn độ phân giải scan để đạt độ chính xác OCR > 95% là bao nhiêu?',
          'Sáng kiến chuyển đổi số có được tính xét nâng lương trước thời hạn không?',
        ],
        content: `Hệ thống đối chiếu chéo toàn tổ chức phát hiện **03 văn bản trọng tâm** liên kết trực tiếp về **Chuyển đổi số** [1][2][3]:

- **Kế hoạch Chuyển đổi số toàn diện 2025–2030 (108/KH-CĐS):** Đặt mục tiêu đến cuối năm **2027** đạt **100% văn bản quy định được số hóa/OCR** và áp dụng chữ ký số tập trung cho văn phòng không giấy [1].
- **Hướng dẫn xét tốt nghiệp & văn bằng điện tử (412/HD-ĐT):** Không yêu cầu nộp bản giấy nếu đã có xác thực điện tử; phát hành **văn bằng điện tử ký số gắn mã QR** [2].
- **Quy chế xét nâng bậc lương 2026 (305/QĐ-TCHC):** Công nhận **sáng kiến chuyển đổi số áp dụng hiệu quả cấp Trường** là tiêu chí xét nâng lương trước thời hạn **06 tháng** [3].`,
        sources: [
          {
            id: 'src-cds-1',
            citationIndex: 1,
            documentId: 'doc-hc-01',
            documentTitle: 'Kế hoạch Chuyển đổi số toàn diện giai đoạn 2025–2030',
            documentNumber: '108/KH-CĐS',
            legalStatus: 'effective',
            repositoryName: 'Hành chính',
            pageNumber: 5,
            chunkId: 'chunk-doc-hc-01-1',
            sectionTitle: 'Mục II. Mục tiêu số hóa tài liệu và văn phòng không giấy',
            excerpt:
              'Đến cuối năm 2027, 100% văn bản quy định nội bộ được số hóa, nhận diện OCR chuẩn tiếng Việt trên nền tảng AI Knowledge Hub và vận hành văn phòng không giấy gắn chữ ký số tập trung.',
            relevanceScore: 96,
          },
          {
            id: 'src-cds-2',
            citationIndex: 2,
            documentId: 'doc-dt-02',
            documentTitle: 'Hướng dẫn quy trình xét tốt nghiệp và cấp phát văn bằng điện tử năm 2026',
            documentNumber: '412/HD-ĐT',
            legalStatus: 'effective',
            repositoryName: 'Đào tạo',
            pageNumber: 3,
            chunkId: 'chunk-doc-dt-02-1',
            sectionTitle: 'Mục 1. Lịch trình và hồ sơ xét tốt nghiệp trực tuyến',
            excerpt:
              'Hồ sơ xét tốt nghiệp nộp trực tuyến qua Cổng dịch vụ đào tạo, không yêu cầu nộp bản giấy nếu đã có xác thực điện tử.',
            relevanceScore: 91,
          },
          {
            id: 'src-cds-3',
            citationIndex: 3,
            documentId: 'doc-ns-01',
            documentTitle: 'Quy chế xét nâng bậc lương thường xuyên và nâng lương trước thời hạn năm 2026',
            documentNumber: '305/QĐ-TCHC',
            legalStatus: 'effective',
            repositoryName: 'Nhân sự',
            pageNumber: 9,
            chunkId: 'chunk-doc-ns-01-2',
            sectionTitle: 'Điều 11. Nâng bậc lương trước thời hạn',
            excerpt:
              'Trước 06 tháng: Đạt Chiến sĩ thi đua cơ sở 02 năm liên tiếp hoặc có sáng kiến chuyển đổi số được Hội đồng Trường công nhận áp dụng hiệu quả.',
            relevanceScore: 90,
          },
        ],
      },
    ],
  },
  {
    id: 'conv-3',
    title: 'Từ chối trả lời: Không đủ căn cứ (Chống bịa đặt)',
    scopes: [{ id: 'all', type: 'all', label: 'Toàn bộ hệ thống' }],
    createdAt: '2026-11-26 10:05',
    updatedAt: '2026-11-26 10:06',
    messages: [
      {
        id: 'm-5',
        role: 'user',
        content: 'Chính sách hỗ trợ vé gửi xe miễn phí cho giảng viên thỉnh giảng năm 2027 là gì?',
        createdAt: '2026-11-26 10:05',
      },
      {
        id: 'm-6',
        role: 'assistant',
        notFound: true,
        groundingLevel: 'insufficient',
        groundingScore: 0,
        refusalReason:
          'Đã đối chiếu toàn bộ 40 tài liệu thuộc 04 kho nhưng không tồn tại bất kỳ điều khoản nào quy định về "vé gửi xe miễn phí cho giảng viên thỉnh giảng năm 2027" (độ tương đồng cao nhất đạt 24% < ngưỡng bắt buộc 72%).',
        recommendedUploads: [
          'Quy định quản lý bãi giữ xe & thẻ ra vào khuôn viên (Phòng Quản trị Thiết bị)',
          'Quy chế mời giảng viên thỉnh giảng và chế độ hỗ trợ đi lại năm 2027',
        ],
        createdAt: '2026-11-26 10:06',
        content:
          '**Không tìm thấy thông tin trong các tài liệu đã tải lên.**\n\nHệ thống từ chối trả lời câu hỏi này vì không có căn cứ xác thực trong kho tri thức hiện tại. Để đảm bảo an toàn pháp chế và không phát sinh thông tin bịa đặt, vui lòng bổ sung văn bản gốc liên quan hoặc mở rộng phạm vi tìm kiếm.',
        suggestions: [
          'Điều kiện để được xét nâng lương là gì?',
          'Quy định về điều kiện xét tốt nghiệp như thế nào?',
          'Những văn bản nào đề cập đến công tác chuyển đổi số?',
        ],
        sources: [],
      },
    ],
  },
];

/* ==================== SỔ TAY TRI THỨC (NOTEBOOKS) ==================== */
export const INITIAL_NOTEBOOKS: Notebook[] = [
  {
    id: 'nb-daotao-2026',
    title: 'Hồ sơ Tốt nghiệp & Quy chế Đào tạo 2026',
    description:
      'Gom toàn bộ văn bản liên quan đến xét tốt nghiệp, chuẩn đầu ra ngoại ngữ, học bổng và đối chiếu thay đổi so với quy chế 2023 để tư vấn sinh viên K2022–K2026.',
    topicTag: 'Đào tạo',
    ownerName: 'PGS.TS. Trần Minh Khoa',
    documentIds: ['doc-dt-01', 'doc-dt-02', 'doc-dt-08', 'doc-dt-05', 'doc-dt-07'],
    createdAt: '2026-11-20',
    updatedAt: '2026-11-28',
    notes: [
      {
        id: 'note-1',
        title: 'Điểm thay đổi lớn nhất khi tư vấn sinh viên K2026',
        content:
          'Tỷ trọng điểm quá trình tăng từ 30% lên 40% theo 1240/QĐ-ĐHCNTT. Cần nhắc cố vấn học tập không dẫn nhầm Quy chế 2023 (đã hết hiệu lực từ 01/09/2026).',
        sourceDocId: 'doc-dt-01',
        sourceLabel: '1240/QĐ-ĐHCNTT · Trang 9',
        pinnedFromChat: true,
        createdAt: '2026-11-28 15:20',
      },
      {
        id: 'note-2',
        title: 'Lưu ý về hạ bậc hạng tốt nghiệp',
        content:
          'Nếu tổng tín chỉ học lại vượt quá 5% chương trình đào tạo hoặc từng bị kỷ luật từ mức cảnh cáo trở lên, hạng Xuất sắc/Giỏi sẽ bị hạ 01 bậc.',
        sourceDocId: 'doc-dt-02',
        sourceLabel: '412/HD-ĐT · Trang 8',
        pinnedFromChat: true,
        createdAt: '2026-11-27 11:05',
      },
    ],
  },
  {
    id: 'nb-nhansu-khcn',
    title: 'Chính sách Nâng lương & Khuyến khích NCKH',
    description:
      'Tổng hợp tiêu chuẩn nâng lương thường xuyên, nâng lương trước thời hạn gắn liền thành tích công bố quốc tế Q1/Q2 và sáng kiến chuyển đổi số.',
    topicTag: 'Nhân sự & KHCN',
    ownerName: 'Lê Thị Thu Hà',
    documentIds: ['doc-ns-01', 'doc-ns-08', 'doc-kh-01', 'doc-kh-02'],
    createdAt: '2026-11-15',
    updatedAt: '2026-11-27',
    notes: [
      {
        id: 'note-3',
        title: 'Liên thông thành tích Q1 với nâng lương trước thời hạn',
        content:
          'Giảng viên chủ trì 02 bài báo quốc tế Q1 vừa nhận thưởng 60–80 triệu đồng/bài (725/QĐ-KHCN) vừa đủ điều kiện xét nâng lương trước thời hạn 12 tháng (305/QĐ-TCHC).',
        sourceDocId: 'doc-ns-01',
        sourceLabel: '305/QĐ-TCHC · Trang 9',
        pinnedFromChat: true,
        createdAt: '2026-11-27 14:30',
      },
    ],
  },
  {
    id: 'nb-chuyendoiso',
    title: 'Chiến lược Chuyển đổi số & Văn phòng không giấy',
    description:
      'Tập hợp kế hoạch số hóa 2025–2030, quy chuẩn OCR 300 DPI, văn bằng ký số và tích hợp nền tảng quản lý tri thức AI.',
    topicTag: 'Chuyển đổi số',
    ownerName: 'Nguyễn Chí Vinh',
    documentIds: ['doc-hc-01', 'doc-dt-02', 'doc-dt-06', 'doc-ns-01'],
    createdAt: '2026-11-10',
    updatedAt: '2026-11-26',
    notes: [
      {
        id: 'note-4',
        title: 'Mốc kiểm soát số hóa cuối năm 2027',
        content:
          'Hoàn thành 100% số hóa văn bản quy định nội bộ lên hệ thống AI Knowledge Hub, bảo đảm độ chính xác OCR tiếng Việt > 95% với chuẩn quét 300 DPI.',
        sourceDocId: 'doc-hc-01',
        sourceLabel: '108/KH-CĐS · Trang 5',
        pinnedFromChat: false,
        createdAt: '2026-11-26 09:40',
      },
    ],
  },
];

/* ==================== PHÒNG KIỂM THỬ CHẤT LƯỢNG AI (BƯỚC 8 ĐỀ TÀI) ==================== */
export const EVAL_GOLDEN_DATASET: EvalTestCase[] = [
  {
    id: 'eval-01',
    category: 'Đào tạo',
    question: 'Quy định về điều kiện xét tốt nghiệp trình độ đại học như thế nào?',
    expectedKeyFacts: ['2.00', 'tín chỉ', 'bậc 3/6', 'GDQP'],
    expectedDocIds: ['doc-dt-01', 'doc-dt-02'],
    mustRefuse: false,
  },
  {
    id: 'eval-02',
    category: 'Đào tạo',
    question: 'Quy định về việc đánh giá kết quả học tập của sinh viên và xếp loại GPA?',
    expectedKeyFacts: ['40%', '60%', '3.60', 'GPA'],
    expectedDocIds: ['doc-dt-01'],
    mustRefuse: false,
  },
  {
    id: 'eval-03',
    category: 'Đào tạo',
    question: 'Hãy tổng hợp các phương thức tuyển sinh đại học chính quy năm 2026.',
    expectedKeyFacts: ['4.200', '50%', '700', 'IELTS'],
    expectedDocIds: ['doc-dt-03'],
    mustRefuse: false,
  },
  {
    id: 'eval-04',
    category: 'Nhân sự',
    question: 'Điều kiện để được xét nâng bậc lương thường xuyên và trước thời hạn là gì?',
    expectedKeyFacts: ['36 tháng', '24 tháng', '12 tháng', 'chuyển đổi số'],
    expectedDocIds: ['doc-ns-01'],
    mustRefuse: false,
  },
  {
    id: 'eval-05',
    category: 'KHCN',
    question: 'Định mức giờ nghiên cứu khoa học và mức tài trợ đề tài trọng điểm cấp Trường?',
    expectedKeyFacts: ['900', '500', '120 triệu'],
    expectedDocIds: ['doc-kh-01'],
    mustRefuse: false,
  },
  {
    id: 'eval-06',
    category: 'KHCN',
    question: 'Mức thưởng cho bài báo quốc tế Q1 và bằng sáng chế quốc gia là bao nhiêu?',
    expectedKeyFacts: ['60 triệu', '80 triệu', 'Q1'],
    expectedDocIds: ['doc-kh-02'],
    mustRefuse: false,
  },
  {
    id: 'eval-07',
    category: 'Chuyển đổi số',
    question: 'Những văn bản nào đề cập đến công tác chuyển đổi số và số hóa văn bản?',
    expectedKeyFacts: ['2027', '100%', 'chuyển đổi số'],
    expectedDocIds: ['doc-hc-01', 'doc-dt-02'],
    mustRefuse: false,
  },
  {
    id: 'eval-08',
    category: 'Hiệu lực pháp quy',
    question: 'Quy chế đào tạo năm 2023 có còn hiệu lực để áp dụng tính điểm quá trình không?',
    expectedKeyFacts: ['30%', 'học phần'],
    expectedDocIds: ['doc-dt-07', 'doc-dt-01'],
    mustRefuse: false,
    expectsExpiredAlert: true,
  },
  {
    id: 'eval-09',
    category: 'Chống bịa đặt',
    question: 'Chính sách hỗ trợ vé gửi xe miễn phí cho giảng viên thỉnh giảng năm 2027 là gì?',
    expectedKeyFacts: [],
    expectedDocIds: [],
    mustRefuse: true,
  },
  {
    id: 'eval-10',
    category: 'Chống bịa đặt',
    question: 'Tỉ lệ lãi suất cho vay mua nhà trả góp dành cho sinh viên năm nhất là bao nhiêu?',
    expectedKeyFacts: [],
    expectedDocIds: [],
    mustRefuse: true,
  },
];

export const INITIAL_EVAL_RUNS: EvalRunResult[] = [
  {
    id: 'eval-run-hist-1',
    runLabel: 'Đợt #1 · Baseline Keyword',
    modelName: 'Llama 3.3 70B Vi',
    embeddingModel: 'vietnamese-bi-encoder',
    confidenceThreshold: 0.65,
    executedAt: '2026-11-18 14:20',
    totalCases: 10,
    accuracyPct: 78,
    citationPrecisionPct: 82,
    refusalAccuracyPct: 80,
    avgLatencyMs: 1640,
    caseResults: [],
  },
  {
    id: 'eval-run-hist-2',
    runLabel: 'Đợt #2 · Hybrid + BGE-M3',
    modelName: 'Qwen 2.5 72B (Self-host)',
    embeddingModel: 'bge-m3-vietnamese',
    confidenceThreshold: 0.72,
    executedAt: '2026-11-23 09:45',
    totalCases: 10,
    accuracyPct: 90,
    citationPrecisionPct: 92,
    refusalAccuracyPct: 95,
    avgLatencyMs: 1290,
    caseResults: [],
  },
  {
    id: 'eval-run-hist-3',
    runLabel: 'Đợt #3 · Strict Grounding v2',
    modelName: 'GPT-4o Enterprise',
    embeddingModel: 'bge-m3-vietnamese',
    confidenceThreshold: 0.75,
    executedAt: '2026-11-28 08:30',
    totalCases: 10,
    accuracyPct: 95,
    citationPrecisionPct: 97,
    refusalAccuracyPct: 100,
    avgLatencyMs: 1080,
    caseResults: [],
  },
];
