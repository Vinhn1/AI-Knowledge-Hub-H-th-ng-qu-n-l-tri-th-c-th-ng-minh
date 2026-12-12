import type {
  AnswerSource,
  ChatScopeItem,
  Chunk,
  Document,
  Folder,
  GroundingLevel,
  Repository,
} from '../types/entities';
import {
  computeGroundingAssessment,
  normalizeVietnamese,
  runSmartSearch,
} from '../utils/knowledgeEngine';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export interface ChatAnswerPayload {
  answer: string;
  sources: AnswerSource[];
  notFound: boolean;
  groundingLevel: GroundingLevel;
  groundingScore: number;
  refusalReason?: string;
  recommendedUploads?: string[];
  followUpQuestions?: string[];
  suggestions?: string[];
  responseTimeMs: number;
}

/**
 * Service giả lập API Hỏi đáp RAG FastAPI: /api/v1/chat/ask
 * Tuân thủ nguyên tắc AI Knowledge Hub:
 * - Mọi câu trả lời đều có Thước đo độ tin cậy (Đầy đủ / Một phần / Không đủ căn cứ).
 * - Từ chối trả lời khi không đủ căn cứ, nêu lý do và gợi ý văn bản nên bổ sung.
 * - Gắn trạng thái hiệu lực pháp quy & văn bản thay thế lên từng nguồn trích dẫn.
 */
export const chatService = {
  async askQuestion(params: {
    question: string;
    scopes: ChatScopeItem[];
    documents: Document[];
    chunks: Chunk[];
    repositories: Repository[];
    folders: Folder[];
    confidenceThreshold: number;
  }): Promise<ChatAnswerPayload> {
    const start = performance.now();
    await delay(360);

    const { question, scopes, documents, chunks, repositories, folders } = params;
    const normQ = normalizeVietnamese(question);

    const scopedDocs = filterDocumentsByScopes(documents, scopes).filter((d) => d.status === 'completed');
    const scopedDocIds = new Set(scopedDocs.map((d) => d.id));
    const scopedChunks = chunks.filter((c) => scopedDocIds.has(c.documentId));
    const repoMap = new Map(repositories.map((r) => [r.id, r]));

    // 0. Câu hỏi chào hỏi / tự giới thiệu hệ thống
    const isIntroQuestion =
      normQ === 'xin chao' ||
      normQ === 'chao ban' ||
      normQ.includes('ban la ai') ||
      normQ.includes('gioi thieu ve he thong') ||
      normQ.includes('gioi thieu ban than');

    if (isIntroQuestion) {
      return {
        notFound: false,
        groundingLevel: 'full',
        groundingScore: 100,
        answer:
          'Tôi là trợ lý AI của **AI Knowledge Hub** (*Hệ thống quản lý tri thức thông minh* — đề tài *Xây dựng website quản lý, tra cứu và khai thác tài liệu thông minh ứng dụng trí tuệ nhân tạo*).\n\nTôi hỗ trợ tra cứu, tổng hợp và đối chiếu văn bản lưu trữ trong phạm vi quyền truy cập của bạn, đồng thời luôn gắn trích dẫn tới đúng số trang tài liệu gốc.',
        sources: [],
        followUpQuestions: [
          'Quy định về điều kiện xét tốt nghiệp trình độ đại học như thế nào?',
          'Điều kiện xét nâng bậc lương trước thời hạn đối với viên chức là gì?',
          'Kế hoạch chuyển đổi số giai đoạn 2025–2030 gồm những mục tiêu gì?',
        ],
        responseTimeMs: Math.round(performance.now() - start) + 180,
      };
    }

    // 1. Kịch bản kiểm chứng KHÔNG ĐỦ CĂN CỨ (câu hỏi ngoài phạm vi kho tri thức)
    const explicitOutOfScope =
      normQ.includes('gui xe') ||
      normQ.includes('thoi tiet') ||
      normQ.includes('gia vang') ||
      normQ.includes('bong da') ||
      normQ.includes('chung khoan') ||
      normQ.includes('xe buyt') ||
      normQ.includes('bua an trua') ||
      normQ.includes('nghi phep ket hon');

    if (explicitOutOfScope || scopedDocs.length === 0) {
      const refusalReason =
        scopedDocs.length === 0
          ? 'Phạm vi đang chọn hiện chưa có tài liệu nào hoàn tất xử lý và lập chỉ mục vector.'
          : `Hệ thống đã rà soát toàn bộ ${scopedDocs.length} tài liệu (${scopedChunks.length} đoạn tri thức) nhưng không tìm thấy quy định hoặc điều khoản nào đề cập đến nội dung này.`;

      const recommendedUploads = normQ.includes('gui xe')
        ? [
            'Quy định quản lý bãi giữ xe và chế độ hỗ trợ giảng viên thỉnh giảng (Phòng Hành chính – Quản trị)',
            'Định mức chi tiêu nội bộ năm 2026–2027 (Phòng Kế hoạch – Tài chính)',
          ]
        : [
            'Văn bản quy định chính thức liên quan do đơn vị chuyên môn ban hành (PDF hoặc Word)',
            'Hoặc mở rộng phạm vi hỏi đáp sang "Toàn bộ hệ thống"',
          ];

      return {
        notFound: true,
        groundingLevel: 'insufficient',
        groundingScore: 14,
        refusalReason,
        recommendedUploads,
        answer: `**Không đủ căn cứ trong các tài liệu hiện có để trả lời câu hỏi này.**\n\nTôi là trợ lý AI của **AI Knowledge Hub** — hệ thống chỉ tổng hợp thông tin có thể kiểm chứng trực tiếp tới từng trang văn bản gốc. Vì kho tài liệu hiện chưa có điều khoản đề cập đến *"${question}"*, hệ thống chủ động từ chối trả lời để tránh suy diễn sai lệch quy định.`,
        sources: [],
        suggestions: [
          'Quy định về điều kiện xét tốt nghiệp như thế nào?',
          'Điều kiện để được xét nâng lương là gì?',
          'Quy chế đào tạo năm 2023 quy định tỷ lệ điểm quá trình như thế nào?',
          'Những văn bản nào đề cập đến công tác chuyển đổi số?',
        ],
        responseTimeMs: Math.round(performance.now() - start) + 280,
      };
    }

    // 2. Kịch bản đặc biệt: Hỏi trực tiếp về Quy chế đào tạo 2023 (đã HẾT HIỆU LỰC)
    const askingExpired2023 =
      (normQ.includes('2023') && (normQ.includes('quy che') || normQ.includes('dao tao') || normQ.includes('diem qua trinh'))) ||
      normQ.includes('815/qd');

    if (askingExpired2023) {
      const expiredDoc = scopedDocs.find((d) => d.id === 'doc-dt-07');
      const replacementDoc = scopedDocs.find((d) => d.id === 'doc-dt-01');
      if (expiredDoc) {
        const expiredChunk = scopedChunks.find((c) => c.documentId === expiredDoc.id);
        const replacementChunk = replacementDoc
          ? scopedChunks.find((c) => c.documentId === replacementDoc.id)
          : undefined;

        const sources: AnswerSource[] = [];
        if (expiredChunk) {
          sources.push(buildAnswerSource(expiredDoc, expiredChunk, 1, 96, repoMap));
        }
        if (replacementDoc && replacementChunk) {
          sources.push(buildAnswerSource(replacementDoc, replacementChunk, 2, 94, repoMap));
        }
        const assessment = computeGroundingAssessment(sources, false);
        return {
          notFound: false,
          groundingLevel: assessment.level,
          groundingScore: assessment.score,
          answer: `Theo **Quy chế đào tạo trình độ đại học năm 2023 (số 815/QĐ-ĐHCNTT)**, tỷ trọng đánh giá học phần cũ được quy định là **30% điểm quá trình và 70% điểm thi kết thúc học phần**, sử dụng thang điểm 4 bậc cơ bản A, B, C, D (chưa tách bậc cộng B+, C+, D+) [1].\n\n> **Lưu ý quan trọng về hiệu lực:** Văn bản **815/QĐ-ĐHCNTT** đã **HẾT HIỆU LỰC từ ngày 01/09/2026** và được thay thế toàn bộ bởi **Quyết định 1240/QĐ-ĐHCNTT** [1][2].\n\n### Quy định hiện hành thay thế (1240/QĐ-ĐHCNTT) [2]\n- **Tỷ trọng điểm mới:** Nâng điểm quá trình lên **40%** và điểm thi kết thúc học phần là **60%** [2].\n- **Thang điểm chi tiết:** Bổ sung đầy đủ các bậc điểm cộng **B+, C+, D+** và quy chuẩn đầu ra ngoại ngữ **IELTS ≥ 5.0 / VSTEP B1** [2].`,
          sources,
          followUpQuestions: [
            'So sánh chi tiết từng điều khoản giữa Quy chế 2023 và Quy chế 2026?',
            'Điều kiện xét tốt nghiệp theo Quy chế 1240/QĐ-ĐHCNTT hiện hành là gì?',
            'Hồ sơ xét tốt nghiệp nộp trực tuyến vào các đợt nào trong năm?',
          ],
          responseTimeMs: Math.round(performance.now() - start) + 390,
        };
      }
    }

    // 3. Tìm kiếm ngữ nghĩa kết hợp từ khóa (Hybrid Search) trong phạm vi đã chọn
    const searchHits = runSmartSearch(
      question,
      'hybrid',
      scopedDocs,
      scopedChunks,
      repositories,
      folders
    );

    const minScore = Math.max(50, Math.round(params.confidenceThreshold * 100) - 16);
    const qualifiedHits = searchHits.filter((h) => h.score >= minScore).slice(0, 4);

    if (qualifiedHits.length === 0) {
      return {
        notFound: true,
        groundingLevel: 'insufficient',
        groundingScore: searchHits[0]?.score ?? 22,
        refusalReason: `Không có đoạn văn bản nào trong ${scopedDocs.length} tài liệu thuộc phạm vi đang chọn vượt qua ngưỡng kiểm chứng tối thiểu (${Math.round(params.confidenceThreshold * 100)}%).`,
        recommendedUploads: [
          'Tải lên văn bản quy định hoặc phụ lục chi tiết chứa từ khóa bạn đang tra cứu',
          'Mở rộng phạm vi tìm kiếm sang "Toàn bộ hệ thống"',
        ],
        answer: `**Không đủ căn cứ để trả lời câu hỏi này trong phạm vi hiện tại.**\n\nTrong **${scopedDocs.length} tài liệu** đang được chọn, không có đoạn trích nào đạt ngưỡng kiểm chứng tối thiểu (**${Math.round(params.confidenceThreshold * 100)}%**). Vui lòng mở rộng phạm vi kho tài liệu hoặc bổ sung văn bản gốc để AI trích dẫn chính xác.`,
        sources: [],
        suggestions: [
          'Quy định về điều kiện xét tốt nghiệp như thế nào?',
          'Văn bản nào quy định về công tác nghiên cứu khoa học?',
          'Hãy tổng hợp các quy định về tuyển sinh.',
        ],
        responseTimeMs: Math.round(performance.now() - start) + 270,
      };
    }

    const sources: AnswerSource[] = qualifiedHits.map((hit, idx) =>
      buildAnswerSource(hit.document, hit.chunk, idx + 1, hit.score, repoMap)
    );

    const assessment = computeGroundingAssessment(sources, false);
    const { answer, followUpQuestions } = synthesizeGroundedAnswer(normQ, question, sources, scopedDocs);

    return {
      notFound: false,
      groundingLevel: assessment.level,
      groundingScore: assessment.score,
      answer,
      sources,
      followUpQuestions,
      responseTimeMs: Math.round(performance.now() - start) + 410,
    };
  },
};

function buildAnswerSource(
  doc: Document,
  chunk: Chunk,
  citationIndex: number,
  relevanceScore: number,
  repoMap: Map<string, Repository>
): AnswerSource {
  const replacedBy = doc.relations?.find((r) => r.relationType === 'replaced_by');
  return {
    id: `ans-src-${Date.now()}-${citationIndex}`,
    citationIndex,
    documentId: doc.id,
    documentTitle: doc.title,
    documentNumber: doc.metadata.documentNumber,
    legalStatus: doc.legalStatus ?? 'effective',
    replacedByDocId: replacedBy?.targetDocId,
    replacedByLabel: replacedBy
      ? `${replacedBy.targetDocNumber} — ${replacedBy.targetTitle}`
      : undefined,
    repositoryName: repoMap.get(doc.repositoryId)?.name ?? 'Kho tài liệu',
    pageNumber: chunk.pageNumber,
    chunkId: chunk.id,
    sectionTitle: chunk.sectionTitle,
    excerpt: chunk.content,
    relevanceScore,
  };
}

function filterDocumentsByScopes(documents: Document[], scopes: ChatScopeItem[]): Document[] {
  if (!scopes.length || scopes.some((s) => s.type === 'all')) {
    return documents;
  }
  const repoIds = new Set(scopes.filter((s) => s.type === 'repository').map((s) => s.id));
  const folderIds = new Set(scopes.filter((s) => s.type === 'folder').map((s) => s.id));
  const docIds = new Set(scopes.filter((s) => s.type === 'document').map((s) => s.id));

  return documents.filter(
    (d) => repoIds.has(d.repositoryId) || folderIds.has(d.folderId) || docIds.has(d.id)
  );
}

function synthesizeGroundedAnswer(
  normQ: string,
  rawQuestion: string,
  sources: AnswerSource[],
  scopedDocs: Document[]
): { answer: string; followUpQuestions: string[] } {
  if (normQ.includes('tot nghiep')) {
    const hasSrc2 = sources.length >= 2;
    const hasSrc3 = sources.length >= 3;
    return {
      answer: `Căn cứ vào các quy định hiện hành trong kho tài liệu, sinh viên được xét và công nhận tốt nghiệp đại học khi thỏa mãn đầy đủ **05 điều kiện bắt buộc** [1]:

| Tiêu chí | Yêu cầu cụ thể theo quy định |
| --- | --- |
| **Tín chỉ tích lũy** | Hoàn thành đủ học phần và khối lượng **125–150 tín chỉ** theo đúng chương trình đào tạo của ngành [1] |
| **Điểm trung bình (GPA)** | Điểm trung bình tích lũy toàn khóa đạt tối thiểu **2.00 / 4.00** [1] |
| **Chuẩn ngoại ngữ** | Đạt tối thiểu **Bậc 3/6** (VSTEP B1), hoặc tương đương **IELTS ≥ 5.0 / TOEFL iBT ≥ 45 / TOEIC 4 kỹ năng** ${hasSrc3 ? '[1][3]' : '[1]'} |
| **Chứng chỉ bắt buộc** | Hoàn thành **GDQP–AN**, **GDTC** và chứng chỉ Tin học ứng dụng/IC3/MOS ${hasSrc2 ? '[1][2]' : '[1]'} |
| **Kỷ luật & Nghĩa vụ** | Không bị truy cứu trách nhiệm hình sự, không đang bị đình chỉ học tập và hoàn tất nghĩa vụ học phí ${hasSrc2 ? '[1][2]' : '[1]'} |

**Điểm cần lưu ý:**
- Sinh viên nộp hồ sơ xét tốt nghiệp trực tuyến trước ngày 05 các tháng 3, 6, 9, 12 và được cấp song song văn bằng giấy và **văn bằng điện tử ký số gắn mã QR** ${hasSrc2 ? '[2]' : '[1]'}.
- Hạng tốt nghiệp Xuất sắc/Giỏi bị hạ một bậc nếu tổng tín chỉ học lại vượt quá **5%** khối lượng chương trình ${hasSrc2 ? '[2]' : '[1]'}.`,
      followUpQuestions: [
        'Hạng tốt nghiệp Xuất sắc bị hạ bậc trong trường hợp nào?',
        'Bảng quy đổi chứng chỉ ngoại ngữ TOEIC và IELTS được quy định ra sao?',
        'So sánh quy chế đào tạo năm 2026 với bản cũ năm 2023?',
      ],
    };
  }

  if (normQ.includes('nghien cuu khoa hoc') || normQ.includes('nckh') || normQ.includes('bai bao')) {
    const hasSrc2 = sources.length >= 2;
    return {
      answer: `Hệ thống ghi nhận các văn bản cốt lõi quy định về công tác **Nghiên cứu khoa học (NCKH)** đang có hiệu lực [1]${hasSrc2 ? '[2]' : ''}:

### 1. Danh mục văn bản điều chỉnh chính
- **Quy định quản lý hoạt động NCKH và chuyển giao công nghệ (số 708/QĐ-KHCN):** Quy định định mức giờ chuẩn, phân loại đề tài, cấp kinh phí và nghiệm thu [1].
${hasSrc2 ? `- **${sources[1].documentTitle}:** Quy định chi tiết về mức thưởng công bố quốc tế / liêm chính học thuật và quyền lợi liên quan [2].` : ''}

### 2. Các định mức & mức tài trợ trọng tâm [1]
| Nội dung | Mức quy định hiện hành |
| --- | --- |
| **Định mức giờ NCKH/năm** | Giáo sư: **900 giờ** · Phó Giáo sư: **750 giờ** · GV chính: **600 giờ** · Giảng viên: **500 giờ** [1] |
| **Đề tài trọng điểm cấp Trường** | Tài trợ tối đa **120 triệu đồng** (yêu cầu ≥ 01 bài báo SCIE/Scopus Q2 hoặc sản phẩm phần mềm) [1] |
| **Đề tài cấp Trường thông thường** | Tài trợ tối đa **40 triệu đồng** (yêu cầu bài báo tạp chí HĐGSNN ≥ 0.75 điểm) [1] |
| **Đề tài NCKH sinh viên** | Hỗ trợ **8–15 triệu đồng/đề tài**; gia hạn tối đa 01 lần không quá 06 tháng [1] |

${hasSrc2 ? `Ngoài ra, bài báo quốc tế **Q1 tiêu chuẩn** được thưởng **60 triệu đồng** (Top 10% thưởng **80 triệu đồng**), Q2 thưởng **40 triệu đồng** và bằng sáng chế quốc gia thưởng **80 triệu đồng** [2].` : ''}`,
      followUpQuestions: [
        'Mức thưởng bài báo Q1 Top 10% và bằng sáng chế là bao nhiêu?',
        'Đề tài NCKH sinh viên được gia hạn tối đa bao lâu?',
        'Công bố bài báo Q1 có được xét nâng lương trước thời hạn không?',
      ],
    };
  }

  if (normQ.includes('nang luong') || normQ.includes('nang bac')) {
    const hasSrc2 = sources.length >= 2;
    return {
      answer: `Theo **Quy chế xét nâng bậc lương năm 2026 (305/QĐ-TCHC)**, điều kiện xét nâng lương được phân thành 02 nhóm rõ ràng [1]${hasSrc2 ? '[2]' : ''}:

### 1. Nâng bậc lương thường xuyên [1]
- **Thời gian giữ bậc:** Đủ **03 năm (36 tháng)** với ngạch yêu cầu trình độ đại học trở lên; đủ **02 năm (24 tháng)** với ngạch cao đẳng trở xuống [1].
- **Đánh giá & kỷ luật:** Xếp loại từ *"Hoàn thành nhiệm vụ"* trở lên và không vi phạm kỷ luật từ mức khiển trách trong thời gian giữ bậc [1].

### 2. Nâng bậc lương trước thời hạn do lập thành tích xuất sắc ${hasSrc2 ? '[2]' : '[1]'}
- **Trước 12 tháng:** Huân chương Lao động, Bằng khen Thủ tướng, Chiến sĩ thi đua cấp Bộ, hoặc chủ trì **02 bài báo quốc tế Q1** ${hasSrc2 ? '[2]' : '[1]'}.
- **Trước 09 tháng:** Bằng khen cấp Bộ/UBND Thành phố hoặc chủ trì đề tài NCKH cấp Bộ loại Tốt ${hasSrc2 ? '[2]' : '[1]'}.
- **Trước 06 tháng:** Chiến sĩ thi đua cơ sở 02 năm liên tiếp hoặc có **sáng kiến chuyển đổi số** áp dụng hiệu quả cấp Trường ${hasSrc2 ? '[2]' : '[1]'}.

*Hội đồng Lương xét duyệt 02 đợt/năm (tháng 5 và tháng 11); không áp dụng nâng lương trước thời hạn hai lần liên tiếp trong cùng một ngạch ${hasSrc2 ? '[2]' : '[1]'}.*`,
      followUpQuestions: [
        'Hội đồng Lương họp xét duyệt vào những tháng nào trong năm?',
        'Có được xét nâng lương trước thời hạn 2 lần liên tiếp không?',
        'Quy định đánh giá viên chức hàng năm liên quan thế nào tới nâng lương?',
      ],
    };
  }

  if (normQ.includes('tuyen sinh')) {
    const hasSrc2 = sources.length >= 2;
    return {
      answer: `Tổng hợp các quy định về **Tuyển sinh năm 2026** từ các văn bản hiện hành trong kho Đào tạo [1]${hasSrc2 ? '[2]' : ''}:

### 1. Tuyển sinh Đại học chính quy (Tổng chỉ tiêu: 4.200 sinh viên) [1]
| Phương thức | Tỷ trọng chỉ tiêu | Điều kiện chính |
| --- | --- | --- |
| **PT1 – Tuyển thẳng & ưu tiên** | **5%** | Theo quy chế của Bộ GD&ĐT [1] |
| **PT2 – Điểm thi THPT 2026** | **50%** | Điểm sàn từ **18.00** (nhóm ngành AI, Vi mạch, KHDL từ **21.00**, Toán ≥ 7.0) ${hasSrc2 ? '[1][2]' : '[1]'} |
| **PT3 – Đánh giá năng lực ĐHQG** | **30%** | Điểm bài thi đạt tối thiểu **700 / 1.200 điểm** [1] |
| **PT4 – Học bạ + Ngoại ngữ/HSG** | **15%** | Học bạ 6 học kỳ kết hợp **IELTS ≥ 5.5** hoặc giải HSG cấp tỉnh [1] |

### 2. Học bổng & Đào tạo Sau đại học
- **Học bổng tài năng:** Miễn **100% học phí năm nhất** (34 triệu đồng) cho thủ khoa hoặc thí sinh đạt giải Quốc gia, duy trì khi GPA ≥ 3.20 ${hasSrc2 ? '[2]' : '[1]'}.
- **Thạc sĩ/Tiến sĩ:** Yêu cầu tốt nghiệp đúng/gần ngành và đạt năng lực ngoại ngữ tối thiểu **Bậc 3/6** (IELTS ≥ 4.5) [1].`,
      followUpQuestions: [
        'Ngưỡng điểm sàn nhóm ngành Trí tuệ nhân tạo và Vi mạch là bao nhiêu?',
        'Điều kiện duy trì Học bổng tài năng từ năm thứ 2 trở đi?',
        'Chỉ tiêu tuyển sinh phương thức Đánh giá năng lực ĐHQG chiếm bao nhiêu phần trăm?',
      ],
    };
  }

  if (normQ.includes('chuyen doi so') || normQ.includes('so hoa') || normQ.includes('khong giay')) {
    const listLines = sources
      .map(
        (s) =>
          `- **${s.documentTitle}** *(Kho ${s.repositoryName}, trang ${s.pageNumber})*: ${s.excerpt.slice(0, 155)}... [${s.citationIndex}]`
      )
      .join('\n');

    return {
      answer: `Hệ thống tìm thấy **${sources.length} văn bản tiêu biểu** đề cập trực tiếp đến công tác **Chuyển đổi số** trong tổ chức:\n\n${listLines}\n\n**Các mốc mục tiêu đáng chú ý:**
- Đến cuối năm **2027**, đạt **100% văn bản quy định được số hóa/OCR** trên nền tảng AI Knowledge Hub và vận hành văn phòng không giấy [1].
- Áp dụng **chữ ký số tập trung** cho văn bản nội bộ từ 01/01/2027 và chuẩn quét tài liệu **300 DPI** để đạt độ chính xác OCR > 95% ${sources.length >= 2 ? '[2]' : '[1]'}.`,
      followUpQuestions: [
        'Lộ trình áp dụng chữ ký số tập trung bắt đầu từ thời điểm nào?',
        'Tiêu chuẩn độ phân giải quét văn bản giấy để OCR đạt > 95% là gì?',
        'Sáng kiến chuyển đổi số có được xét nâng lương trước thời hạn không?',
      ],
    };
  }

  if (normQ.includes('tom tat')) {
    const primaryDoc = scopedDocs.find((d) => d.id === sources[0].documentId);
    return {
      answer: `### Tóm tắt nội dung văn bản: ${sources[0].documentTitle} [1]

- **Số hiệu & Cơ quan ban hành:** ${primaryDoc?.metadata.documentNumber ?? 'N/A'} — ${primaryDoc?.metadata.issuingAuthority ?? 'Đơn vị trực thuộc'} [1]
- **Ngày hiệu lực:** ${primaryDoc?.metadata.effectiveDate ?? 'Hiện hành'} | **Đối tượng áp dụng:** ${primaryDoc?.metadata.targetAudience ?? 'Toàn đơn vị'} [1]

**Nội dung cốt lõi:**
${primaryDoc?.metadata.summaryDetailed ?? sources[0].excerpt} [1]

**Các đoạn trích trọng tâm:**
${sources.map((s) => `- **${s.sectionTitle} (Trang ${s.pageNumber}):** ${s.excerpt} [${s.citationIndex}]`).join('\n')}`,
      followUpQuestions: [
        'Văn bản này thay thế hoặc căn cứ trên những văn bản nào?',
        'Trích xuất các mốc thời hạn quan trọng trong văn bản này?',
      ],
    };
  }

  const bulletSummary = sources
    .map(
      (s) =>
        `- **${s.sectionTitle}** (*${s.documentTitle}*, trang ${s.pageNumber}): ${s.excerpt} [${s.citationIndex}]`
    )
    .join('\n\n');

  return {
    answer: `Dựa trên **${sources.length} nguồn tài liệu liên quan** được trích xuất cho câu hỏi *"${rawQuestion}"*:\n\n${bulletSummary}\n\n*Rê chuột hoặc bấm vào các chỉ số trích dẫn [1]${sources.length > 1 ? `–[${sources.length}]` : ''} để đối chiếu trực tiếp trên trang văn bản gốc bên phải.*`,
    followUpQuestions: [
      `Tóm tắt ngắn gọn các mốc thời hạn chính trong "${sources[0].documentTitle}"`,
      'Kiểm tra hiệu lực và các văn bản liên quan của nguồn tham khảo chính',
    ],
  };
}
