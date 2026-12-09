import type {
  ChatConversation,
  Chunk,
  Document,
  DocumentContent,
  FileFormat,
  QueryHistory,
} from '../types/entities';
import { buildPipelineSteps } from './mockCoreData';
import {
  createDefaultOcrReviewBlocks,
  DOCUMENT_LEGAL_ENRICHMENT,
} from './mockEnhancedData';

interface SeedDocSpec {
  id: string;
  repositoryId: string;
  folderId: string;
  title: string;
  fileName: string;
  format: FileFormat;
  sizeKb: number;
  pageCount: number;
  topics: string[];
  isScanned?: boolean;
  ocrConfidence?: number;
  status?: Document['status'];
  processingProgress?: number;
  processingError?: string;
  activeStepIndex?: number;
  version: string;
  uploadedBy: string;
  uploadedByName: string;
  uploadedAt: string;
  documentNumber: string;
  issuingAuthority: string;
  effectiveDate: string;
  signedBy: string;
  targetAudience: string;
  summaryShort: string;
  summaryDetailed: string;
  sections: Array<{
    pageNumber: number;
    sectionTitle: string;
    content: string;
  }>;
  suggestedTopics?: { topic: string; confidence: number; accepted?: boolean }[];
}

const SEED_SPECS: SeedDocSpec[] = [
  // ============ KHO ĐÀO TẠO (11 tài liệu) ============
  {
    id: 'doc-dt-01',
    repositoryId: 'repo-daotao',
    folderId: 'f-dt-quyche',
    title: 'Quy chế đào tạo trình độ đại học và điều kiện công nhận kết quả học tập',
    fileName: 'QC-1240-Dao-tao-dai-hoc-2026.pdf',
    format: 'pdf',
    sizeKb: 2840,
    pageCount: 32,
    topics: ['Đào tạo', 'Quy chế', 'Kết quả học tập', 'Tốt nghiệp'],
    version: 'v2.1',
    uploadedBy: 'u-2',
    uploadedByName: 'PGS.TS. Trần Minh Khoa',
    uploadedAt: '2026-11-28',
    documentNumber: '1240/QĐ-ĐHCNTT',
    issuingAuthority: 'Ban Giám hiệu Trường ĐH Công nghệ & Tri thức',
    effectiveDate: '01/09/2026',
    signedBy: 'GS.TS. Nguyễn Văn Thành (Hiệu trưởng)',
    targetAudience: 'Sinh viên đại học chính quy, giảng viên, cố vấn học tập',
    summaryShort:
      'Quy định toàn diện về tổ chức giảng dạy theo học chế tín chỉ, thang điểm đánh giá kết quả học tập, cảnh báo học vụ và điều kiện công nhận tốt nghiệp đại học.',
    summaryDetailed:
      'Văn bản gồm 6 Chương, 34 Điều thay thế Quy chế năm 2023. Điểm nhấn mới bao gồm: chuẩn hóa thang điểm chữ A–F và điểm hệ 4; nâng chuẩn điểm trung bình tích lũy tối thiểu xét tốt nghiệp là 2.00; cho phép chuyển đổi tối đa 50% tín chỉ học trực tuyến và chứng chỉ kỹ năng số quốc tế; quy định rõ quy trình phúc khảo trong 07 ngày làm việc.',
    suggestedTopics: [
      { topic: 'Học chế tín chỉ', confidence: 96, accepted: false },
      { topic: 'Cảnh báo học vụ', confidence: 89, accepted: false },
    ],
    sections: [
      {
        pageNumber: 9,
        sectionTitle: 'Điều 14. Đánh giá và công nhận kết quả học tập học phần',
        content:
          'Điểm học phần gồm điểm quá trình (trọng số 40% gồm chuyên cần, bài tập lớn và kiểm tra giữa kỳ) và điểm thi kết thúc học phần (trọng số 60%). Điểm tổng kết theo thang 10 được quy đổi sang thang điểm chữ: A (8.5–10.0 tương đương 4.0), B+ (8.0–8.4 tương đương 3.5), B (7.0–7.9 tương đương 3.0), C+ (6.5–6.9 tương đương 2.5), C (5.5–6.4 tương đương 2.0), D+ (5.0–5.4 tương đương 1.5), D (4.0–4.9 tương đương 1.0), F (dưới 4.0 – không đạt). Sinh viên đạt từ điểm D (4.0) trở lên được công nhận tích lũy tín chỉ học phần.',
      },
      {
        pageNumber: 14,
        sectionTitle: 'Điều 21. Xếp loại học lực và cảnh báo kết quả học tập',
        content:
          'Điểm trung bình tích lũy (GPA) cuối mỗi học kỳ dùng để xếp loại học lực: Xuất sắc (3.60–4.00), Giỏi (3.20–3.59), Khá (2.50–3.19), Trung bình (2.00–2.49). Sinh viên bị cảnh báo học tập khi điểm trung bình học kỳ dưới 0.80 đối với học kỳ đầu hoặc dưới 1.00 đối với các học kỳ tiếp theo, hoặc tổng số tín chỉ không đạt trong học kỳ vượt quá 50% khối lượng đăng ký.',
      },
      {
        pageNumber: 22,
        sectionTitle: 'Điều 28. Điều kiện xét và công nhận tốt nghiệp đại học',
        content:
          'Sinh viên được xét công nhận tốt nghiệp khi đáp ứng đồng thời 05 điều kiện: (1) Tích lũy đủ số học phần và khối lượng tín chỉ tối thiểu theo chương trình đào tạo (125–150 tín chỉ tùy ngành); (2) Điểm trung bình tích lũy toàn khóa đạt từ 2.00 trở lên theo thang điểm 4; (3) Đạt chuẩn đầu ra ngoại ngữ bậc 3/6 theo Khung năng lực ngoại ngữ 6 bậc dùng cho Việt Nam (hoặc IELTS từ 5.0 / TOEIC 4 kỹ năng đạt chuẩn tương đương); (4) Hoàn thành chứng chỉ Giáo dục Quốc phòng – An ninh và Giáo dục Thể chất; (5) Tại thời điểm xét không bị truy cứu trách nhiệm hình sự hoặc đang trong thời gian bị kỷ luật mức đình chỉ học tập.',
      },
    ],
  },
  {
    id: 'doc-dt-02',
    repositoryId: 'repo-daotao',
    folderId: 'f-dt-totnghiep',
    title: 'Hướng dẫn quy trình xét tốt nghiệp và cấp phát văn bằng điện tử năm 2026',
    fileName: 'HD-412-Xet-tot-nghiep-2026.pdf',
    format: 'pdf',
    sizeKb: 1420,
    pageCount: 14,
    topics: ['Đào tạo', 'Tốt nghiệp', 'Chuyển đổi số'],
    version: 'v1.4',
    uploadedBy: 'u-2',
    uploadedByName: 'PGS.TS. Trần Minh Khoa',
    uploadedAt: '2026-11-22',
    documentNumber: '412/HD-ĐT',
    issuingAuthority: 'Phòng Đào tạo Đại học',
    effectiveDate: '15/10/2026',
    signedBy: 'PGS.TS. Trần Minh Khoa',
    targetAudience: 'Sinh viên năm cuối, Khoa chuyên môn',
    summaryShort:
      'Chi tiết 4 đợt xét tốt nghiệp trong năm, hồ sơ kiểm tra chuẩn đầu ra ngoại ngữ/tin học và cấp bản sao văn bằng điện tử gắn mã QR xác thực.',
    summaryDetailed:
      'Nhà trường tổ chức 04 đợt xét tốt nghiệp định kỳ vào các tháng 3, 6, 9 và 12 hằng năm. Sinh viên nộp đơn đăng ký trực tuyến trên Cổng đào tạo trước ngày 05 của tháng xét, đính kèm chứng chỉ ngoại ngữ còn hiệu lực tối thiểu 06 tháng. Sau khi Hội đồng thông qua, hệ thống cấp giấy chứng nhận tốt nghiệp tạm thời ký số trong vòng 03 ngày làm việc.',
    sections: [
      {
        pageNumber: 3,
        sectionTitle: 'Mục 1. Lịch trình và hồ sơ xét tốt nghiệp trực tuyến',
        content:
          'Sinh viên nộp hồ sơ xét tốt nghiệp qua Cổng dịch vụ đào tạo gồm: kiểm tra bảng điểm tích lũy, xác nhận hoàn thành nghĩa vụ học phí và thư viện, chứng chỉ chuẩn đầu ra ngoại ngữ (B1/IELTS 5.0/TOEIC 550) và chứng chỉ Tin học ứng dụng cơ bản hoặc chứng chỉ IC3/MOS. Hồ sơ không yêu cầu nộp bản giấy nếu đã có xác thực điện tử.',
      },
      {
        pageNumber: 8,
        sectionTitle: 'Mục 3. Hạ bậc hạng tốt nghiệp và cấp văn bằng ký số',
        content:
          'Hạng tốt nghiệp Xuất sắc và Giỏi sẽ bị giảm đi một mức nếu khối lượng các học phần phải học lại vượt quá 5% tổng số tín chỉ quy định của chương trình đào tạo, hoặc sinh viên đã bị kỷ luật từ mức cảnh cáo trở lên trong thời gian học. Văn bằng tốt nghiệp được phát hành song song bản giấy và bản điện tử ký số tích hợp mã QR tra cứu công khai.',
      },
    ],
  },
  {
    id: 'doc-dt-03',
    repositoryId: 'repo-daotao',
    folderId: 'f-dt-tuyensinh',
    title: 'Đề án và Quy định tuyển sinh đại học chính quy năm 2026',
    fileName: 'QD-890-Tuyen-sinh-2026.pdf',
    format: 'pdf',
    sizeKb: 3650,
    pageCount: 44,
    topics: ['Tuyển sinh', 'Đào tạo', 'Quy định'],
    version: 'v2.0',
    uploadedBy: 'u-2',
    uploadedByName: 'PGS.TS. Trần Minh Khoa',
    uploadedAt: '2026-10-18',
    documentNumber: '890/QĐ-ĐHCNTT',
    issuingAuthority: 'Hội đồng Tuyển sinh Trường',
    effectiveDate: '01/03/2026',
    signedBy: 'GS.TS. Nguyễn Văn Thành',
    targetAudience: 'Thí sinh, phụ huynh, cán bộ tuyển sinh',
    summaryShort:
      'Tổng hợp 04 phương thức tuyển sinh đại học chính quy năm 2026, tổng chỉ tiêu 4.200 sinh viên, ngưỡng đảm bảo chất lượng đầu vào và chính sách học bổng tài năng.',
    summaryDetailed:
      'Trường tuyển sinh 4.200 chỉ tiêu cho 24 ngành đào tạo theo 4 phương thức: (1) Xét tuyển thẳng theo quy chế Bộ GD&ĐT (tối đa 5%); (2) Xét điểm thi tốt nghiệp THPT (50% chỉ tiêu); (3) Xét điểm kỳ thi Đánh giá năng lực ĐHQG TP.HCM (30% chỉ tiêu); (4) Xét kết hợp học bạ THPT 6 học kỳ cùng chứng chỉ IELTS từ 5.5 trở lên (15% chỉ tiêu).',
    sections: [
      {
        pageNumber: 5,
        sectionTitle: 'Điều 4. Các phương thức tuyển sinh và phân bổ chỉ tiêu',
        content:
          'Năm 2026, tổng chỉ tiêu tuyển sinh hệ đại học chính quy là 4.200 sinh viên, áp dụng 04 phương thức độc lập: Phương thức 1 – Tuyển thẳng và ưu tiên xét tuyển (5% chỉ tiêu); Phương thức 2 – Xét kết quả kỳ thi tốt nghiệp THPT năm 2026 (50% chỉ tiêu); Phương thức 3 – Xét kết quả kỳ thi Đánh giá năng lực ĐHQG TP.HCM đạt từ 700/1200 điểm trở lên (30% chỉ tiêu); Phương thức 4 – Xét học bạ THPT kết hợp chứng chỉ tiếng Anh quốc tế IELTS ≥ 5.5 hoặc giải học sinh giỏi cấp tỉnh (15% chỉ tiêu).',
      },
      {
        pageNumber: 16,
        sectionTitle: 'Điều 11. Ngưỡng đảm bảo chất lượng đầu vào và điểm ưu tiên',
        content:
          'Điểm sàn nhận hồ sơ theo kết quả thi tốt nghiệp THPT tối thiểu là 18.00 điểm đối với tổ hợp 3 môn (riêng nhóm ngành Trí tuệ nhân tạo, Thiết kế vi mạch và Khoa học dữ liệu tối thiểu 21.00 điểm và điểm môn Toán đạt từ 7.0 trở lên). Điểm ưu tiên khu vực và đối tượng giảm tuyến tính đối với thí sinh đạt tổng điểm từ 22.50 trở lên theo công thức của Bộ GD&ĐT.',
      },
      {
        pageNumber: 29,
        sectionTitle: 'Điều 19. Chính sách học bổng tuyển sinh và học phí dự kiến',
        content:
          'Thí sinh thủ khoa các tổ hợp xét tuyển hoặc đạt giải Quốc gia được cấp học bổng toàn phần 100% học phí năm thứ nhất (trị giá 34 triệu đồng) và duy trì các năm tiếp theo nếu GPA ≥ 3.20. Học phí năm học 2026–2027 cho chương trình chuẩn là 32–36 triệu đồng/năm, chương trình tăng cường tiếng Anh là 52 triệu đồng/năm.',
      },
    ],
  },
  {
    id: 'doc-dt-04',
    repositoryId: 'repo-daotao',
    folderId: 'f-dt-tuyensinh',
    title: 'Quy định xét tuyển trình độ Thạc sĩ và Tiến sĩ đợt 2 năm 2026',
    fileName: 'QD-945-Tuyen-sinh-sau-dai-hoc.docx',
    format: 'docx',
    sizeKb: 980,
    pageCount: 18,
    topics: ['Tuyển sinh', 'Đào tạo', 'Sau đại học'],
    version: 'v1.1',
    uploadedBy: 'u-2',
    uploadedByName: 'PGS.TS. Trần Minh Khoa',
    uploadedAt: '2026-10-05',
    documentNumber: '945/QĐ-SĐH',
    issuingAuthority: 'Viện Đào tạo Sau đại học',
    effectiveDate: '10/10/2026',
    signedBy: 'GS.TS. Nguyễn Văn Thành',
    targetAudience: 'Ứng viên cao học, nghiên cứu sinh',
    summaryShort: 'Điều kiện văn bằng, ngoại ngữ đầu vào bậc 3/6 và xét tuyển đề cương nghiên cứu cho hệ Thạc sĩ, Tiến sĩ.',
    summaryDetailed:
      'Ứng viên dự tuyển Thạc sĩ phải tốt nghiệp đại học đúng ngành hoặc ngành gần (học bổ sung kiến thức 9–12 tín chỉ), đạt năng lực ngoại ngữ tối thiểu bậc 3/6. Ứng viên Tiến sĩ cần có bài báo khoa học công bố trong vòng 3 năm gần nhất và đề cương nghiên cứu được Tiểu ban chuyên môn thông qua.',
    sections: [
      {
        pageNumber: 4,
        sectionTitle: 'Điều 3. Điều kiện dự tuyển trình độ Thạc sĩ',
        content:
          'Người dự tuyển trình độ Thạc sĩ phải tốt nghiệp đại học ngành phù hợp, có năng lực ngoại ngữ từ Bậc 3 trở lên theo Khung năng lực ngoại ngữ 6 bậc dùng cho Việt Nam (hoặc IELTS 4.5 trở lên còn hạn 02 năm). Tuyển sinh thực hiện theo hình thức xét hồ sơ năng lực kết hợp phỏng vấn chuyên môn.',
      },
    ],
  },
  {
    id: 'doc-dt-05',
    repositoryId: 'repo-daotao',
    folderId: 'f-dt-quyche',
    title: 'Quy định về học bổng khuyến khích học tập và miễn giảm học phí',
    fileName: 'QD-512-Hoc-bong-KKHT.pdf',
    format: 'pdf',
    sizeKb: 1120,
    pageCount: 12,
    topics: ['Đào tạo', 'Học bổng', 'Chính sách sinh viên'],
    version: 'v1.3',
    uploadedBy: 'u-2',
    uploadedByName: 'PGS.TS. Trần Minh Khoa',
    uploadedAt: '2026-09-20',
    documentNumber: '512/QĐ-CTSV',
    issuingAuthority: 'Ban Giám hiệu',
    effectiveDate: '01/09/2026',
    signedBy: 'GS.TS. Nguyễn Văn Thành',
    targetAudience: 'Sinh viên toàn trường',
    summaryShort: 'Mức cấp học bổng Xuất sắc (120% học phí), Giỏi (100%), Khá (70%) căn cứ điểm học tập và điểm rèn luyện.',
    summaryDetailed:
      'Quỹ học bổng KKHT được trích tối thiểu 8% nguồn thu học phí hệ chính quy. Sinh viên phải đăng ký tối thiểu 15 tín chỉ/học kỳ, không có học phần nào dưới điểm C và điểm rèn luyện từ Khá (70 điểm) trở lên.',
    sections: [
      {
        pageNumber: 3,
        sectionTitle: 'Điều 5. Tiêu chuẩn và mức cấp học bổng khuyến khích học tập',
        content:
          'Loại Xuất sắc: GPA học kỳ ≥ 3.60 và điểm rèn luyện ≥ 90, mức cấp bằng 120% mức học phí học kỳ. Loại Giỏi: GPA ≥ 3.20 và điểm rèn luyện ≥ 80, mức cấp bằng 100% học phí. Loại Khá: GPA ≥ 2.50 và điểm rèn luyện ≥ 70, mức cấp bằng 70% học phí.',
      },
    ],
  },
  {
    id: 'doc-dt-06',
    repositoryId: 'repo-daotao',
    folderId: 'f-dt-chuongtrinh',
    title: 'Khung chương trình đào tạo ngành Trí tuệ nhân tạo khóa 2026–2030',
    fileName: 'CTDT-Tri-tue-nhan-tao-K2026.pdf',
    format: 'pdf',
    sizeKb: 4120,
    pageCount: 56,
    topics: ['Đào tạo', 'Chương trình đào tạo', 'Chuyển đổi số'],
    version: 'v1.0',
    uploadedBy: 'u-2',
    uploadedByName: 'PGS.TS. Trần Minh Khoa',
    uploadedAt: '2026-09-14',
    documentNumber: '776/QĐ-ĐHCNTT',
    issuingAuthority: 'Khoa Công nghệ Thông tin',
    effectiveDate: '01/09/2026',
    signedBy: 'PGS.TS. Trần Minh Khoa',
    targetAudience: 'Sinh viên ngành Trí tuệ nhân tạo',
    summaryShort: 'Tổng khối lượng 132 tín chỉ trong 4 năm, tích hợp 18 tín chỉ thực tập doanh nghiệp và đồ án chuyên ngành LLM/Computer Vision.',
    summaryDetailed:
      'Chương trình đào tạo được thiết kế theo chuẩn kiểm định ABET và AUN-QA, nhấn mạnh thực hành hệ thống RAG, Học sâu, Thị giác máy tính và Đạo đức AI.',
    sections: [
      {
        pageNumber: 6,
        sectionTitle: 'Cấu trúc khối kiến thức ngành Trí tuệ nhân tạo',
        content:
          'Tổng khối lượng kiến thức toàn khóa: 132 tín chỉ (không tính GDTC và GDQP-AN), bao gồm 36 tín chỉ đại cương, 42 tín chỉ cơ sở ngành, 36 tín chỉ chuyên ngành sâu (Xử lý ngôn ngữ tự nhiên, Học sâu, Hệ thống đa tác tử) và 18 tín chỉ thực tập doanh nghiệp + khóa luận tốt nghiệp.',
      },
    ],
  },
  {
    id: 'doc-dt-07',
    repositoryId: 'repo-daotao',
    folderId: 'f-dt-quyche',
    title: 'Quy chế đào tạo trình độ đại học ban hành năm 2023 (Phiên bản đối chiếu)',
    fileName: 'QC-815-Dao-tao-dai-hoc-2023.pdf',
    format: 'pdf',
    sizeKb: 2310,
    pageCount: 28,
    topics: ['Đào tạo', 'Quy chế'],
    version: 'v1.0',
    uploadedBy: 'u-2',
    uploadedByName: 'PGS.TS. Trần Minh Khoa',
    uploadedAt: '2026-02-10',
    documentNumber: '815/QĐ-ĐHCNTT',
    issuingAuthority: 'Ban Giám hiệu Trường ĐH Công nghệ & Tri thức',
    effectiveDate: '01/09/2023',
    signedBy: 'GS.TS. Nguyễn Văn Thành',
    targetAudience: 'Sinh viên đại học chính quy các khóa 2023–2025',
    summaryShort: 'Phiên bản quy chế đào tạo đại học năm 2023 dùng để đối chiếu thay đổi với Quy chế 1240 năm 2026.',
    summaryDetailed:
      'Quy chế năm 2023 quy định tỷ lệ điểm quá trình 30% và thi cuối kỳ 70%, chuẩn ngoại ngữ B1 nội bộ và chưa tích hợp quy định cấp văn bằng điện tử ký số.',
    sections: [
      {
        pageNumber: 8,
        sectionTitle: 'Điều 14. Đánh giá và công nhận kết quả học tập học phần',
        content:
          'Điểm học phần gồm điểm quá trình (trọng số 30% gồm chuyên cần và kiểm tra giữa kỳ) và điểm thi kết thúc học phần (trọng số 70%). Thang điểm quy đổi gồm A, B, C, D, F (chưa tách bậc B+, C+, D+). Sinh viên đạt từ 4.0 điểm trở lên được công nhận hoàn thành học phần.',
      },
      {
        pageNumber: 13,
        sectionTitle: 'Điều 21. Xếp loại học lực và cảnh báo kết quả học tập',
        content:
          'Điểm trung bình tích lũy (GPA) cuối mỗi học kỳ dùng để xếp loại học lực: Xuất sắc (3.60–4.00), Giỏi (3.20–3.59), Khá (2.50–3.19), Trung bình (2.00–2.49). Sinh viên bị cảnh báo học tập khi điểm trung bình học kỳ dưới 0.80 đối với học kỳ đầu hoặc dưới 1.00 đối với các học kỳ tiếp theo.',
      },
      {
        pageNumber: 20,
        sectionTitle: 'Điều 28. Điều kiện xét và công nhận tốt nghiệp đại học',
        content:
          'Sinh viên được xét công nhận tốt nghiệp khi tích lũy đủ 125–150 tín chỉ, GPA toàn khóa ≥ 2.00, đạt chứng chỉ ngoại ngữ B1 nội bộ do Trường tổ chức thi, hoàn thành GDQP-AN và GDTC, và không đang bị kỷ luật đình chỉ học tập.',
      },
    ],
  },
  {
    id: 'doc-dt-08',
    repositoryId: 'repo-daotao',
    folderId: 'f-dt-totnghiep',
    title: 'Quy định chuẩn đầu ra ngoại ngữ và chuyển đổi chứng chỉ quốc tế',
    fileName: 'QD-603-Chuan-dau-ra-ngoai-ngu.pdf',
    format: 'pdf',
    sizeKb: 1080,
    pageCount: 10,
    topics: ['Đào tạo', 'Tốt nghiệp', 'Ngoại ngữ'],
    version: 'v2.0',
    uploadedBy: 'u-2',
    uploadedByName: 'PGS.TS. Trần Minh Khoa',
    uploadedAt: '2026-08-28',
    documentNumber: '603/QĐ-ĐHCNTT',
    issuingAuthority: 'Phòng Đào tạo Đại học',
    effectiveDate: '01/09/2026',
    signedBy: 'GS.TS. Nguyễn Văn Thành',
    targetAudience: 'Sinh viên đại học chính quy',
    summaryShort: 'Bảng quy đổi tương đương giữa VSTEP B1, IELTS 5.0, TOEFL iBT 45, TOEIC 4 kỹ năng và JLPT N3.',
    summaryDetailed:
      'Quy định thời hạn chứng chỉ là 24 tháng tính đến ngày nộp hồ sơ xét tốt nghiệp và quy trình hậu kiểm trực tuyến với đơn vị khảo thí.',
    sections: [
      {
        pageNumber: 4,
        sectionTitle: 'Điều 4. Bảng quy đổi chứng chỉ ngoại ngữ xét tốt nghiệp',
        content:
          'Chuẩn đầu ra tối thiểu bậc 3/6 (VSTEP B1) được quy đổi tương đương: IELTS Academic ≥ 5.0, TOEFL iBT ≥ 45, TOEIC Nghe-Đọc ≥ 550 kết hợp Nói-Viết ≥ 220, hoặc chứng chỉ tiếng Nhật JLPT N3 đối với sinh viên ngành Ngôn ngữ/Kỹ sư Nhật Bản.',
      },
    ],
  },
  {
    id: 'doc-dt-09',
    repositoryId: 'repo-daotao',
    folderId: 'f-dt-tuyensinh',
    title: 'Biên bản họp Hội đồng tuyển sinh đợt 2 năm 2026 (Bản scan)',
    fileName: 'BB-HDTS-Dot2-2026-Scan.pdf',
    format: 'pdf',
    sizeKb: 6420,
    pageCount: 11,
    topics: ['Tuyển sinh', 'Biên bản'],
    isScanned: true,
    ocrConfidence: 62,
    status: 'error',
    processingProgress: 44,
    processingError: 'Trang 7 bị mờ và xoay nghiêng 90°, PaddleOCR không đạt ngưỡng tin cậy tối thiểu (62% < 75%). Vui lòng thử lại với chế độ OCR tăng cường.',
    activeStepIndex: 3,
    version: 'v1.0',
    uploadedBy: 'u-2',
    uploadedByName: 'PGS.TS. Trần Minh Khoa',
    uploadedAt: '2026-11-28',
    documentNumber: 'BB-24/HĐTS',
    issuingAuthority: 'Hội đồng Tuyển sinh',
    effectiveDate: '25/11/2026',
    signedBy: 'PGS.TS. Trần Minh Khoa',
    targetAudience: 'Thành viên Hội đồng Tuyển sinh',
    summaryShort: 'Biên bản thống nhất điểm chuẩn trúng tuyển bổ sung đợt 2 (đang gặp lỗi OCR ở trang 7).',
    summaryDetailed: 'Tài liệu quét từ bản giấy đóng dấu đỏ, hiện đang chờ xử lý lại bước nhận diện chữ OCR.',
    sections: [
      {
        pageNumber: 1,
        sectionTitle: 'Phần I. Thống nhất chỉ tiêu tuyển bổ sung đợt 2',
        content: 'Hội đồng Tuyển sinh thống nhất xét tuyển bổ sung 120 chỉ tiêu cho 04 ngành kỹ thuật với điểm sàn từ 19.00 điểm trở lên.',
      },
    ],
  },
  {
    id: 'doc-dt-10',
    repositoryId: 'repo-daotao',
    folderId: 'f-dt-chuongtrinh',
    title: 'Danh mục học phần tích hợp kỹ năng AI và phân tích dữ liệu (2026)',
    fileName: 'Danh-muc-hoc-phan-AI-2026.xlsx',
    format: 'xlsx',
    sizeKb: 420,
    pageCount: 6,
    topics: ['Đào tạo', 'Chuyển đổi số', 'Chương trình đào tạo'],
    version: 'v1.2',
    uploadedBy: 'u-2',
    uploadedByName: 'PGS.TS. Trần Minh Khoa',
    uploadedAt: '2026-11-18',
    documentNumber: 'PL-108/ĐT',
    issuingAuthority: 'Phòng Đào tạo',
    effectiveDate: '01/09/2026',
    signedBy: 'PGS.TS. Trần Minh Khoa',
    targetAudience: 'Các Khoa, Bộ môn',
    summaryShort: 'Bảng tổng hợp 28 học phần bắt buộc và tự chọn tích hợp ứng dụng AI tạo sinh cho tất cả các khối ngành.',
    summaryDetailed: 'Từ khóa 2026, 100% sinh viên các khối ngành Kinh tế, Kỹ thuật và Xã hội học tối thiểu 03 tín chỉ Ứng dụng AI trong chuyên ngành.',
    sections: [
      {
        pageNumber: 1,
        sectionTitle: 'Sheet 1: Danh mục học phần nền tảng AI toàn trường',
        content:
          'Học phần "Nhập môn Trí tuệ nhân tạo & Khai thác tri thức số" (03 tín chỉ, mã AI101) bắt buộc đối với toàn bộ sinh viên năm nhất từ năm học 2026–2027 nhằm đáp ứng mục tiêu chuyển đổi số giáo dục đại học.',
      },
    ],
  },
  {
    id: 'doc-dt-11',
    repositoryId: 'repo-daotao',
    folderId: 'f-dt-quyche',
    title: 'Quy định tổ chức thi trực tuyến và chống gian lận học thuật',
    fileName: 'QD-1102-Thi-truc-tuyen.docx',
    format: 'docx',
    sizeKb: 760,
    pageCount: 15,
    topics: ['Đào tạo', 'Quy định', 'Chuyển đổi số'],
    status: 'processing',
    processingProgress: 68,
    activeStepIndex: 5,
    version: 'v1.0',
    uploadedBy: 'u-2',
    uploadedByName: 'PGS.TS. Trần Minh Khoa',
    uploadedAt: '2026-11-28',
    documentNumber: '1102/QĐ-ĐHCNTT',
    issuingAuthority: 'Phòng Khảo thí & Đảm bảo chất lượng',
    effectiveDate: '01/12/2026',
    signedBy: 'GS.TS. Nguyễn Văn Thành',
    targetAudience: 'Giảng viên, sinh viên',
    summaryShort: 'Quy định kiểm tra tỷ lệ trùng lặp khóa luận ≤ 20%, minh bạch sử dụng công cụ AI tạo sinh trong bài tập lớn.',
    summaryDetailed: 'Hệ thống đang tiến hành chia đoạn văn bản và chuẩn bị lập chỉ mục vector.',
    sections: [
      {
        pageNumber: 5,
        sectionTitle: 'Điều 7. Quy tắc sử dụng AI tạo sinh trong học tập',
        content:
          'Sinh viên được phép sử dụng công cụ AI để tra cứu tài liệu và kiểm tra ngữ pháp, nhưng bắt buộc khai báo phụ lục sử dụng AI và không được vượt quá 20% chỉ số trùng lặp toàn văn trong khóa luận tốt nghiệp.',
      },
    ],
  },

  // ============ KHO NHÂN SỰ (8 tài liệu) ============
  {
    id: 'doc-ns-01',
    repositoryId: 'repo-nhansu',
    folderId: 'f-ns-luong',
    title: 'Quy chế xét nâng bậc lương thường xuyên và nâng lương trước thời hạn năm 2026',
    fileName: 'QC-305-Nang-bac-luong-2026.pdf',
    format: 'pdf',
    sizeKb: 1940,
    pageCount: 19,
    topics: ['Nhân sự', 'Nâng lương', 'Quy chế'],
    version: 'v3.0',
    uploadedBy: 'u-3',
    uploadedByName: 'Lê Thị Thu Hà',
    uploadedAt: '2026-11-28',
    documentNumber: '305/QĐ-TCHC',
    issuingAuthority: 'Hội đồng Lương Trường ĐH Công nghệ & Tri thức',
    effectiveDate: '01/01/2026',
    signedBy: 'GS.TS. Nguyễn Văn Thành',
    targetAudience: 'Toàn thể cán bộ, giảng viên, viên chức và người lao động',
    summaryShort:
      'Quy định tiêu chuẩn thời gian giữ bậc (03 năm với ngạch đại học trở lên, 02 năm với ngạch cao đẳng/trung cấp), mức xếp loại hoàn thành nhiệm vụ và điều kiện lập thành tích xuất sắc để nâng lương trước thời hạn 6–12 tháng.',
    summaryDetailed:
      'Phiên bản v3.0 bổ sung tiêu chí công bố quốc tế Q1/Q2 và sáng kiến chuyển đổi số cấp Trường vào danh mục thành tích xét nâng bậc lương trước thời hạn. Tỷ lệ viên chức được nâng lương trước thời hạn không vượt quá 10% tổng số biên chế trả lương hằng năm của đơn vị.',
    suggestedTopics: [
      { topic: 'Chính sách đãi ngộ', confidence: 94, accepted: false },
      { topic: 'Thi đua khen thưởng', confidence: 86, accepted: false },
    ],
    sections: [
      {
        pageNumber: 4,
        sectionTitle: 'Điều 5. Điều kiện và thời gian xét nâng bậc lương thường xuyên',
        content:
          'Viên chức và người lao động được xét nâng một bậc lương thường xuyên khi đáp ứng đủ 02 điều kiện: (1) Đủ thời gian giữ bậc trong ngạch hoặc chức danh nghề nghiệp: đủ 03 năm (36 tháng) đối với các ngạch có yêu cầu trình độ đào tạo từ đại học trở lên (giảng viên, chuyên viên chính, chuyên viên); đủ 02 năm (24 tháng) đối với ngạch trình độ cao đẳng trở xuống; (2) Trong suốt thời gian giữ bậc được đánh giá xếp loại từ mức "Hoàn thành nhiệm vụ" trở lên và không vi phạm kỷ luật từ hình thức khiển trách trở lên.',
      },
      {
        pageNumber: 9,
        sectionTitle: 'Điều 11. Điều kiện xét nâng bậc lương trước thời hạn do lập thành tích xuất sắc',
        content:
          'Viên chức đạt đồng thời tiêu chuẩn đánh giá hoàn thành tốt nhiệm vụ trở lên, chưa xếp bậc lương cuối cùng trong ngạch và lập thành tích xuất sắc trong thực hiện nhiệm vụ được cấp có thẩm quyền công nhận bằng văn bản thì được xét nâng một bậc lương trước thời hạn tối đa 12 tháng: (a) Trước thời hạn 12 tháng: đạt Huân chương Lao động, Bằng khen Thủ tướng, Chiến sĩ thi đua cấp Bộ, hoặc chủ trì 02 bài báo quốc tế Q1; (b) Trước thời hạn 09 tháng: đạt Bằng khen cấp Bộ/UBND Thành phố hoặc chủ trì đề tài NCKH cấp Bộ nghiệm thu loại Tốt; (c) Trước thời hạn 06 tháng: đạt danh hiệu Chiến sĩ thi đua cơ sở 02 năm liên tiếp hoặc có sáng kiến chuyển đổi số được Hội đồng Trường công nhận áp dụng hiệu quả. Không thực hiện hai lần liên tiếp nâng bậc lương trước thời hạn trong cùng một ngạch.',
      },
      {
        pageNumber: 14,
        sectionTitle: 'Điều 16. Quy trình nộp hồ sơ và thời hạn xét duyệt',
        content:
          'Hội đồng Lương họp xét định kỳ 02 đợt mỗi năm (tháng 5 và tháng 11). Trưởng đơn vị tổng hợp biên bản bình xét kèm minh chứng thành tích gửi Phòng Tổ chức – Hành chính trước ngày 15 của tháng xét duyệt. Quyết định nâng bậc lương được công bố công khai trên Cổng nội bộ trong vòng 10 ngày làm việc.',
      },
    ],
  },
  {
    id: 'doc-ns-02',
    repositoryId: 'repo-nhansu',
    folderId: 'f-ns-quydinh',
    title: 'Quy định đánh giá, xếp loại chất lượng viên chức và giảng viên hằng năm',
    fileName: 'QD-218-Danh-gia-vien-chuc.pdf',
    format: 'pdf',
    sizeKb: 1580,
    pageCount: 16,
    topics: ['Nhân sự', 'Đánh giá', 'Quy định'],
    version: 'v2.2',
    uploadedBy: 'u-3',
    uploadedByName: 'Lê Thị Thu Hà',
    uploadedAt: '2026-10-14',
    documentNumber: '218/QĐ-TCHC',
    issuingAuthority: 'Phòng Tổ chức – Hành chính',
    effectiveDate: '01/06/2026',
    signedBy: 'GS.TS. Nguyễn Văn Thành',
    targetAudience: 'Giảng viên, viên chức hành chính',
    summaryShort: 'Khung 4 mức xếp loại chất lượng (Hoàn thành xuất sắc, tốt, hoàn thành, không hoàn thành) gắn với KPI giảng dạy và NCKH.',
    summaryDetailed: 'Để đạt mức Hoàn thành xuất sắc nhiệm vụ, giảng viên phải hoàn thành 100% định mức giờ giảng và vượt tối thiểu 20% định mức giờ nghiên cứu khoa học.',
    sections: [
      {
        pageNumber: 6,
        sectionTitle: 'Điều 8. Tiêu chí xếp loại Hoàn thành xuất sắc nhiệm vụ',
        content:
          'Viên chức được xếp loại Hoàn thành xuất sắc nhiệm vụ khi hoàn thành 100% kế hoạch công tác đúng tiến độ, có ít nhất 01 sản phẩm khoa học hoặc sáng kiến cải tiến quy trình được công nhận, và điểm khảo sát hài lòng của sinh viên đạt từ 4.3/5.0 trở lên. Tỷ lệ xếp loại Xuất sắc không quá 20% tổng số viên chức của đơn vị.',
      },
    ],
  },
  {
    id: 'doc-ns-03',
    repositoryId: 'repo-nhansu',
    folderId: 'f-ns-hopdong',
    title: 'Mẫu hợp đồng lao động giảng viên cơ hữu và quy định thử việc 2026',
    fileName: 'Mau-HDLD-Giang-vien-2026.docx',
    format: 'docx',
    sizeKb: 540,
    pageCount: 8,
    topics: ['Nhân sự', 'Hợp đồng'],
    version: 'v1.5',
    uploadedBy: 'u-3',
    uploadedByName: 'Lê Thị Thu Hà',
    uploadedAt: '2026-09-30',
    documentNumber: 'BM-04/TCHC',
    issuingAuthority: 'Phòng Tổ chức – Hành chính',
    effectiveDate: '01/09/2026',
    signedBy: 'Lê Thị Thu Hà',
    targetAudience: 'Ứng viên giảng viên, trưởng khoa',
    summaryShort: 'Thời gian thử việc tối đa 60 ngày hưởng 85% lương vị trí việc làm, quyền lợi bảo hiểm và định mức 270 giờ chuẩn/năm.',
    summaryDetailed: 'Quy định chi tiết điều khoản bảo mật tri thức nội bộ, cam kết sở hữu trí tuệ đối với giáo trình và học liệu số biên soạn trong thời gian công tác.',
    sections: [
      {
        pageNumber: 3,
        sectionTitle: 'Điều 4. Thời gian thử việc và chế độ đãi ngộ',
        content:
          'Thời gian thử việc đối với giảng viên trình độ Thạc sĩ là 60 ngày (miễn thử việc đối với Tiến sĩ đã có kinh nghiệm giảng dạy từ 02 năm). Mức lương thử việc bằng 85% mức lương chính thức của ngạch chức danh nghề nghiệp.',
      },
    ],
  },
  {
    id: 'doc-ns-04',
    repositoryId: 'repo-nhansu',
    folderId: 'f-ns-quydinh',
    title: 'Nội quy lao động và chế độ nghỉ phép, công tác phí năm 2026',
    fileName: 'NQ-102-Lao-dong-va-nghi-phep.pdf',
    format: 'pdf',
    sizeKb: 1320,
    pageCount: 22,
    topics: ['Nhân sự', 'Nội quy', 'Phúc lợi'],
    version: 'v2.0',
    uploadedBy: 'u-3',
    uploadedByName: 'Lê Thị Thu Hà',
    uploadedAt: '2026-08-19',
    documentNumber: '102/QĐ-TCHC',
    issuingAuthority: 'Ban Giám hiệu',
    effectiveDate: '01/07/2026',
    signedBy: 'GS.TS. Nguyễn Văn Thành',
    targetAudience: 'Toàn thể nhân sự',
    summaryShort: 'Chế độ 12 ngày phép năm (cộng thêm 1 ngày cho mỗi 5 năm thâm niên), quy định làm việc linh hoạt và định mức công tác phí trong/ngoài nước.',
    summaryDetailed: 'Quy định đăng ký nghỉ phép trực tuyến trên cổng nhân sự trước 02 ngày làm việc và mức phụ cấp lưu trú công tác phí từ 300.000đ đến 1.200.000đ/ngày.',
    sections: [
      {
        pageNumber: 11,
        sectionTitle: 'Điều 18. Chế độ nghỉ phép năm và thanh toán công tác phí',
        content:
          'Người lao động làm việc đủ 12 tháng được hưởng 12 ngày nghỉ phép nguyên lương mỗi năm; cứ đủ 05 năm làm việc liên tục tại Trường được cộng thêm 01 ngày phép. Công tác phí trong nước gồm phụ cấp lưu trú 300.000 đồng/ngày và thanh toán phòng nghỉ tối đa 1.200.000 đồng/đêm tại các đô thị đặc biệt.',
      },
    ],
  },
  {
    id: 'doc-ns-05',
    repositoryId: 'repo-nhansu',
    folderId: 'f-ns-luong',
    title: 'Bảng hệ số phụ cấp chức vụ và thu nhập tăng thêm năm 2026',
    fileName: 'Bang-he-so-thu-nhap-tang-them-2026.xlsx',
    format: 'xlsx',
    sizeKb: 380,
    pageCount: 5,
    topics: ['Nhân sự', 'Nâng lương', 'Tài chính'],
    version: 'v1.0',
    uploadedBy: 'u-3',
    uploadedByName: 'Lê Thị Thu Hà',
    uploadedAt: '2026-07-12',
    documentNumber: 'PL-19/KHTC',
    issuingAuthority: 'Phòng Kế hoạch – Tài chính & TCHC',
    effectiveDate: '01/07/2026',
    signedBy: 'GS.TS. Nguyễn Văn Thành',
    targetAudience: 'Cán bộ quản lý, kế toán',
    summaryShort: 'Chi tiết hệ số thu nhập tăng thêm theo xếp loại KPI quý (A: 1.5, B: 1.2, C: 0.9) và phụ cấp học vị Tiến sĩ, Phó Giáo sư.',
    summaryDetailed: 'Hỗ trợ thu hút nhân lực trình độ cao với phụ cấp học vị Tiến sĩ 6 triệu đồng/tháng và Phó Giáo sư 10 triệu đồng/tháng.',
    sections: [
      {
        pageNumber: 2,
        sectionTitle: 'Bảng 2. Phụ cấp thu hút trình độ cao',
        content:
          'Giảng viên cơ hữu có học vị Tiến sĩ được hưởng phụ cấp thu hút 6.000.000 đồng/tháng; chức danh Phó Giáo sư hưởng 10.000.000 đồng/tháng; Giáo sư hưởng 15.000.000 đồng/tháng.',
      },
    ],
  },
  {
    id: 'doc-ns-06',
    repositoryId: 'repo-nhansu',
    folderId: 'f-ns-quydinh',
    title: 'Quy chế đào tạo, bồi dưỡng nâng cao trình độ cho giảng viên',
    fileName: 'QC-441-Dao-tao-boi-duong-GV.pdf',
    format: 'pdf',
    sizeKb: 1180,
    pageCount: 14,
    topics: ['Nhân sự', 'Đào tạo', 'Phúc lợi'],
    version: 'v1.2',
    uploadedBy: 'u-3',
    uploadedByName: 'Lê Thị Thu Hà',
    uploadedAt: '2026-06-25',
    documentNumber: '441/QĐ-ĐHCNTT',
    issuingAuthority: 'Ban Giám hiệu',
    effectiveDate: '01/07/2026',
    signedBy: 'GS.TS. Nguyễn Văn Thành',
    targetAudience: 'Giảng viên trẻ, nghiên cứu sinh',
    summaryShort: 'Hỗ trợ 100% học phí học Tiến sĩ trong nước và thưởng 80 triệu đồng sau khi bảo vệ thành công luận án đúng hạn.',
    summaryDetailed: 'Giảng viên đi học Tiến sĩ được giảm 50% định mức giờ giảng trong 03 năm và cam kết phục vụ tại Trường tối thiểu 05 năm sau khi nhận bằng.',
    sections: [
      {
        pageNumber: 5,
        sectionTitle: 'Điều 6. Mức hỗ trợ kinh phí đào tạo Tiến sĩ',
        content:
          'Nhà trường hỗ trợ 100% học phí đào tạo Tiến sĩ trong nước (tối đa 45 triệu đồng/năm), giảm 50% định mức giảng dạy hằng năm và thưởng khuyến khích 80 triệu đồng khi bảo vệ thành công luận án đúng tiến độ.',
      },
    ],
  },
  {
    id: 'doc-ns-07',
    repositoryId: 'repo-nhansu',
    folderId: 'f-ns-hopdong',
    title: 'Quyết định bổ nhiệm nhân sự quản lý đợt 1 năm 2026 (Bản scan)',
    fileName: 'QD-Bo-nhiem-Dot1-2026-Scan.pdf',
    format: 'pdf',
    sizeKb: 3250,
    pageCount: 9,
    topics: ['Nhân sự', 'Quyết định'],
    isScanned: true,
    ocrConfidence: 96,
    version: 'v1.0',
    uploadedBy: 'u-3',
    uploadedByName: 'Lê Thị Thu Hà',
    uploadedAt: '2026-05-15',
    documentNumber: '190/QĐ-TCHC',
    issuingAuthority: 'Hội đồng Trường',
    effectiveDate: '15/05/2026',
    signedBy: 'Chủ tịch Hội đồng Trường',
    targetAudience: 'Cán bộ quản lý các Khoa/Phòng',
    summaryShort: 'Quyết định bổ nhiệm Trưởng/Phó các đơn vị nhiệm kỳ 2026–2031 (đã số hóa thành công qua PaddleOCR với độ tin cậy 96%).',
    summaryDetailed: 'Văn bản scan dấu đỏ đã được trích xuất toàn văn tiếng Việt chính xác và lập chỉ mục tìm kiếm.',
    sections: [
      {
        pageNumber: 2,
        sectionTitle: 'Điều 1. Danh sách nhân sự bổ nhiệm nhiệm kỳ 2026–2031',
        content:
          'Bổ nhiệm PGS.TS. Trần Minh Khoa giữ chức vụ Trưởng phòng Đào tạo Đại học và TS. Phạm Quang Huy giữ chức vụ Phó Trưởng phòng Khoa học Công nghệ nhiệm kỳ 05 năm kể từ ngày 15/05/2026.',
      },
    ],
  },
  {
    id: 'doc-ns-08',
    repositoryId: 'repo-nhansu',
    folderId: 'f-ns-luong',
    title: 'Quy chế nâng bậc lương năm 2023 (Bản cũ phục vụ đối chiếu)',
    fileName: 'QC-118-Nang-bac-luong-2023.pdf',
    format: 'pdf',
    sizeKb: 1620,
    pageCount: 15,
    topics: ['Nhân sự', 'Nâng lương', 'Quy chế'],
    version: 'v1.0',
    uploadedBy: 'u-3',
    uploadedByName: 'Lê Thị Thu Hà',
    uploadedAt: '2026-01-12',
    documentNumber: '118/QĐ-TCHC',
    issuingAuthority: 'Hội đồng Lương',
    effectiveDate: '01/01/2023',
    signedBy: 'GS.TS. Nguyễn Văn Thành',
    targetAudience: 'Viên chức, người lao động',
    summaryShort: 'Quy chế nâng bậc lương giai đoạn 2023–2025 trước khi bổ sung tiêu chí công bố Q1 và sáng kiến chuyển đổi số.',
    summaryDetailed: 'Dùng để đối chiếu các điều chỉnh trong phiên bản v3.0 năm 2026.',
    sections: [
      {
        pageNumber: 4,
        sectionTitle: 'Điều 5. Điều kiện và thời gian xét nâng bậc lương thường xuyên',
        content:
          'Viên chức được xét nâng một bậc lương thường xuyên khi đủ 03 năm (36 tháng) giữ bậc đối với ngạch đại học trở lên, đủ 02 năm (24 tháng) đối với ngạch cao đẳng trở xuống, được xếp loại Hoàn thành nhiệm vụ trở lên và không vi phạm kỷ luật.',
      },
      {
        pageNumber: 8,
        sectionTitle: 'Điều 11. Điều kiện xét nâng bậc lương trước thời hạn do lập thành tích xuất sắc',
        content:
          'Viên chức được xét nâng bậc lương trước thời hạn 12 tháng khi đạt Bằng khen Thủ tướng hoặc Chiến sĩ thi đua cấp Bộ; trước 06 tháng khi đạt Chiến sĩ thi đua cơ sở 02 năm liên tiếp. Chưa áp dụng quy đổi bài báo quốc tế Q1 hoặc sáng kiến chuyển đổi số.',
      },
    ],
  },

  // ============ KHO KHOA HỌC CÔNG NGHỆ (7 tài liệu) ============
  {
    id: 'doc-kh-01',
    repositoryId: 'repo-khcn',
    folderId: 'f-kh-detai',
    title: 'Quy định quản lý hoạt động nghiên cứu khoa học và chuyển giao công nghệ',
    fileName: 'QD-708-Quan-ly-NCKH-2026.pdf',
    format: 'pdf',
    sizeKb: 2560,
    pageCount: 26,
    topics: ['Nghiên cứu khoa học', 'Quy định', 'KHCN'],
    version: 'v2.4',
    uploadedBy: 'u-4',
    uploadedByName: 'TS. Phạm Quang Huy',
    uploadedAt: '2026-11-20',
    documentNumber: '708/QĐ-KHCN',
    issuingAuthority: 'Hội đồng Khoa học & Đào tạo',
    effectiveDate: '01/08/2026',
    signedBy: 'GS.TS. Nguyễn Văn Thành',
    targetAudience: 'Giảng viên, nghiên cứu viên, sinh viên NCKH',
    summaryShort:
      'Văn bản khung quy định về đề xuất, xét duyệt, cấp kinh phí, nghiệm thu đề tài NCKH cấp cơ sở, định mức giờ nghiên cứu chuẩn và quản lý nhóm nghiên cứu mạnh.',
    summaryDetailed:
      'Quy định định mức giờ NCKH theo chức danh: Giáo sư 900 giờ, Phó Giáo sư 750 giờ, Giảng viên chính 600 giờ, Giảng viên 500 giờ/năm. Kinh phí tài trợ đề tài cấp Trường lên đến 120 triệu đồng (nhóm trọng điểm) và 40 triệu đồng (đề tài thường xuyên).',
    suggestedTopics: [
      { topic: 'Định mức giờ NCKH', confidence: 95, accepted: false },
      { topic: 'Nhóm nghiên cứu mạnh', confidence: 91, accepted: false },
    ],
    sections: [
      {
        pageNumber: 3,
        sectionTitle: 'Điều 3. Quy định định mức giờ nghiên cứu khoa học hằng năm',
        content:
          'Mỗi giảng viên cơ hữu có nghĩa vụ hoàn thành định mức giờ chuẩn nghiên cứu khoa học hằng năm theo chức danh: Giáo sư 900 giờ chuẩn; Phó Giáo sư 750 giờ chuẩn; Giảng viên chính (hạng II) 600 giờ chuẩn; Giảng viên (hạng III) 500 giờ chuẩn. Giảng viên mới tuyển dụng trong năm đầu được giảm 50% định mức NCKH.',
      },
      {
        pageNumber: 11,
        sectionTitle: 'Điều 14. Phân loại đề tài NCKH cấp Trường và mức tài trợ kinh phí',
        content:
          'Đề tài NCKH cấp Trường được chia làm 03 loại: (1) Đề tài trọng điểm định hướng ứng dụng và chuyển đổi số: kinh phí tối đa 120 triệu đồng, yêu cầu sản phẩm tối thiểu 01 bài báo SCIE/Scopus Q2 trở lên hoặc 01 giải pháp phần mềm triển khai thực tế; (2) Đề tài cấp Trường thông thường: kinh phí tối đa 40 triệu đồng, yêu cầu 01 bài báo tạp chí uy tín trong nước (HĐGSNN ≥ 0.75 điểm); (3) Đề tài NCKH sinh viên: kinh phí hỗ trợ 8–15 triệu đồng/đề tài.',
      },
      {
        pageNumber: 19,
        sectionTitle: 'Điều 22. Đánh giá nghiệm thu và gia hạn thực hiện đề tài',
        content:
          'Chủ nhiệm đề tài nộp hồ sơ nghiệm thu trước ngày hết hạn hợp đồng 15 ngày. Trường hợp bất khả kháng được phép gia hạn tối đa 01 lần không quá 06 tháng (không phát sinh kinh phí). Đề tài không hoàn thành sản phẩm cam kết sau gia hạn phải hoàn trả phần kinh phí chưa sử dụng và tạm dừng quyền đăng ký chủ nhiệm đề tài mới trong 02 năm.',
      },
    ],
  },
  {
    id: 'doc-kh-02',
    repositoryId: 'repo-khcn',
    folderId: 'f-kh-baibao',
    title: 'Quy định thưởng công bố quốc tế ISI/Scopus và sở hữu trí tuệ năm 2026',
    fileName: 'QD-742-Thuong-cong-bo-quoc-te.pdf',
    format: 'pdf',
    sizeKb: 1480,
    pageCount: 14,
    topics: ['Nghiên cứu khoa học', 'Công bố quốc tế', 'KHCN'],
    version: 'v2.0',
    uploadedBy: 'u-4',
    uploadedByName: 'TS. Phạm Quang Huy',
    uploadedAt: '2026-11-12',
    documentNumber: '742/QĐ-KHCN',
    issuingAuthority: 'Ban Giám hiệu',
    effectiveDate: '01/09/2026',
    signedBy: 'GS.TS. Nguyễn Văn Thành',
    targetAudience: 'Giảng viên, nghiên cứu sinh, sinh viên',
    summaryShort:
      'Mức thưởng trực tiếp cho bài báo đăng trên tạp chí SCIE/SSCI Q1 (60 triệu đồng), Q2 (40 triệu), Q3 (25 triệu) và bằng độc quyền sáng chế (80 triệu đồng).',
    summaryDetailed:
      'Yêu cầu ghi rõ địa chỉ cơ quan công tác (Affiliation) là Trường ĐH Công nghệ & Tri thức TP.HCM và tác giả chính hoặc tác giả liên hệ thuộc biên chế Trường.',
    sections: [
      {
        pageNumber: 5,
        sectionTitle: 'Điều 6. Mức thưởng bài báo quốc tế và bằng sáng chế',
        content:
          'Bài báo công bố trên tạp chí thuộc danh mục Web of Science (SCIE/SSCI) và Scopus có ghi địa chỉ Trường: Hạng Q1 (Top 10% IF) thưởng 80 triệu đồng; Hạng Q1 tiêu chuẩn thưởng 60 triệu đồng; Hạng Q2 thưởng 40 triệu đồng; Hạng Q3 thưởng 25 triệu đồng; Bằng độc quyền sáng chế quốc gia thưởng 80 triệu đồng và bằng sáng chế quốc tế (USPTO/EPO) thưởng 150 triệu đồng.',
      },
    ],
  },
  {
    id: 'doc-kh-03',
    repositoryId: 'repo-khcn',
    folderId: 'f-kh-detai',
    title: 'Hướng dẫn tổ chức giải thưởng Sinh viên Nghiên cứu Khoa học Euréka 2026',
    fileName: 'HD-156-SV-NCKH-2026.docx',
    format: 'docx',
    sizeKb: 690,
    pageCount: 11,
    topics: ['Nghiên cứu khoa học', 'Sinh viên'],
    version: 'v1.1',
    uploadedBy: 'u-4',
    uploadedByName: 'TS. Phạm Quang Huy',
    uploadedAt: '2026-10-28',
    documentNumber: '156/HD-KHCN',
    issuingAuthority: 'Phòng Khoa học Công nghệ',
    effectiveDate: '01/10/2026',
    signedBy: 'TS. Phạm Quang Huy',
    targetAudience: 'Sinh viên và giảng viên hướng dẫn',
    summaryShort: 'Quy định cộng điểm học tập/rèn luyện và miễn làm khóa luận tốt nghiệp cho sinh viên đạt giải Nhất NCKH cấp Trường hoặc giải cấp Bộ.',
    summaryDetailed: 'Sinh viên là tác giả chính bài báo Scopus hoặc giải Nhì cấp Bộ trở lên được quy đổi thành điểm 10 khóa luận tốt nghiệp.',
    sections: [
      {
        pageNumber: 4,
        sectionTitle: 'Mục 3. Quyền lợi quy đổi điểm cho sinh viên NCKH',
        content:
          'Sinh viên đạt giải Nhất NCKH cấp Trường hoặc giải cấp Bộ/Euréka được cộng 15 điểm rèn luyện, thưởng tiền mặt từ 5–20 triệu đồng và được xem xét miễn bảo vệ khóa luận tốt nghiệp với điểm quy đổi 9.5–10.0.',
      },
    ],
  },
  {
    id: 'doc-kh-04',
    repositoryId: 'repo-khcn',
    folderId: 'f-kh-baocao',
    title: 'Báo cáo tổng kết hoạt động KHCN và chuyển đổi số nghiên cứu năm 2026',
    fileName: 'BC-Tong-ket-KHCN-2026.pdf',
    format: 'pdf',
    sizeKb: 3120,
    pageCount: 38,
    topics: ['Nghiên cứu khoa học', 'Chuyển đổi số', 'Báo cáo'],
    version: 'v1.0',
    uploadedBy: 'u-4',
    uploadedByName: 'TS. Phạm Quang Huy',
    uploadedAt: '2026-11-25',
    documentNumber: '88/BC-KHCN',
    issuingAuthority: 'Phòng Khoa học Công nghệ',
    effectiveDate: '25/11/2026',
    signedBy: 'TS. Phạm Quang Huy',
    targetAudience: 'Ban Giám hiệu, Hội đồng Khoa học',
    summaryShort: 'Tổng kết 214 bài báo quốc tế (tăng 28% so với 2025), 46 đề tài các cấp và triển khai kho dữ liệu tri thức nghiên cứu tích hợp AI.',
    summaryDetailed: 'Tỷ lệ số hóa hồ sơ đề tài đạt 100%, giúp rút ngắn 60% thời gian thẩm định trùng lặp ý tưởng nghiên cứu nhờ tìm kiếm ngữ nghĩa.',
    sections: [
      {
        pageNumber: 7,
        sectionTitle: 'Phần II. Kết quả công bố khoa học và ứng dụng AI quản lý tri thức',
        content:
          'Năm 2026, toàn Trường công bố 214 bài báo ISI/Scopus (trong đó 68% thuộc nhóm Q1–Q2), tăng 28% so với năm 2025. Phòng KHCN đã phối hợp Trung tâm Chuyển đổi số đưa toàn bộ 1.200 báo cáo nghiệm thu vào nền tảng AI Knowledge Hub phục vụ tra cứu ngữ nghĩa và kiểm tra trùng lặp đề tài.',
      },
    ],
  },
  {
    id: 'doc-kh-05',
    repositoryId: 'repo-khcn',
    folderId: 'f-kh-baocao',
    title: 'Báo cáo tổng hợp kinh phí đề tài NCKH cấp Trường năm 2026',
    fileName: 'Tong-hop-kinh-phi-NCKH-2026.xlsx',
    format: 'xlsx',
    sizeKb: 510,
    pageCount: 8,
    topics: ['Nghiên cứu khoa học', 'Tài chính', 'Báo cáo'],
    version: 'v1.3',
    uploadedBy: 'u-4',
    uploadedByName: 'TS. Phạm Quang Huy',
    uploadedAt: '2026-11-10',
    documentNumber: 'PL-44/KHCN',
    issuingAuthority: 'Phòng KHCN & Phòng KHTC',
    effectiveDate: '10/11/2026',
    signedBy: 'TS. Phạm Quang Huy',
    targetAudience: 'Phòng KHCN, Kế toán',
    summaryShort: 'Bảng giải ngân 4.85 tỷ đồng cho 46 đề tài cấp Trường và 18 nhóm nghiên cứu sinh viên trong năm tài chính 2026.',
    summaryDetailed: 'Chi tiết tạm ứng đợt 1 (50%), thanh toán sau nghiệm thu (50%) và tỷ lệ giải ngân đạt 94.2%.',
    sections: [
      {
        pageNumber: 1,
        sectionTitle: 'Tổng hợp giải ngân kinh phí NCKH 2026',
        content:
          'Tổng ngân sách tài trợ NCKH nội bộ năm 2026 đạt 4.850 triệu đồng, phân bổ cho 12 đề tài trọng điểm AI/Chuyển đổi số (1.440 triệu), 34 đề tài cấp Trường (1.360 triệu) và quỹ thưởng công bố quốc tế (2.050 triệu).',
      },
    ],
  },
  {
    id: 'doc-kh-06',
    repositoryId: 'repo-khcn',
    folderId: 'f-kh-baibao',
    title: 'Quy chuẩn liêm chính học thuật và đạo đức trong nghiên cứu khoa học',
    fileName: 'QC-Liêm-chinh-hoc-thuat.pdf',
    format: 'pdf',
    sizeKb: 1290,
    pageCount: 17,
    topics: ['Nghiên cứu khoa học', 'Quy chế'],
    version: 'v1.0',
    uploadedBy: 'u-4',
    uploadedByName: 'TS. Phạm Quang Huy',
    uploadedAt: '2026-08-05',
    documentNumber: '519/QĐ-KHCN',
    issuingAuthority: 'Hội đồng Đạo đức Nghiên cứu',
    effectiveDate: '01/09/2026',
    signedBy: 'GS.TS. Nguyễn Văn Thành',
    targetAudience: 'Toàn thể nhà khoa học, nghiên cứu sinh, sinh viên',
    summaryShort: 'Quy định chống đạo văn, minh bạch dữ liệu thực nghiệm, không chấp nhận mua bán bài báo và quy trình xử lý vi phạm.',
    summaryDetailed: 'Áp dụng nghiêm ngặt nguyên tắc trung thực dữ liệu và trích dẫn nguồn nguyên gốc.',
    sections: [
      {
        pageNumber: 6,
        sectionTitle: 'Điều 9. Các hành vi vi phạm liêm chính học thuật bị nghiêm cấm',
        content:
          'Nghiêm cấm ngụy tạo dữ liệu thực nghiệm, sao chép nội dung không trích dẫn nguồn (đạo văn), đứng tên tác giả danh nghĩa khi không có đóng góp thực chất, và gửi đăng trên các tạp chí săn mồi (predatory journals).',
      },
    ],
  },
  {
    id: 'doc-kh-07',
    repositoryId: 'repo-khcn',
    folderId: 'f-kh-detai',
    title: 'Kế hoạch hợp tác doanh nghiệp và đặt hàng nghiên cứu AI giai đoạn 2026–2028',
    fileName: 'KH-Hop-tac-doanh-nghiep-AI.txt',
    format: 'txt',
    sizeKb: 145,
    pageCount: 5,
    topics: ['Nghiên cứu khoa học', 'Chuyển đổi số'],
    version: 'v1.0',
    uploadedBy: 'u-4',
    uploadedByName: 'TS. Phạm Quang Huy',
    uploadedAt: '2026-11-04',
    documentNumber: '112/KH-KHCN',
    issuingAuthority: 'Trung tâm Chuyển giao Công nghệ',
    effectiveDate: '05/11/2026',
    signedBy: 'TS. Phạm Quang Huy',
    targetAudience: 'Các nhóm nghiên cứu, đối tác doanh nghiệp',
    summaryShort: 'Cơ chế đồng tài trợ 50-50 giữa Trường và doanh nghiệp công nghệ cho các dự án ứng dụng AI và dữ liệu lớn.',
    summaryDetailed: 'Ưu tiên bài toán quản lý tri thức doanh nghiệp, xử lý ngôn ngữ tự nhiên tiếng Việt và tự động hóa quy trình.',
    sections: [
      {
        pageNumber: 2,
        sectionTitle: 'Mục 2. Cơ chế chia sẻ quyền sở hữu trí tuệ với doanh nghiệp',
        content:
          'Các dự án đặt hàng có tỷ lệ đồng tài trợ từ 50% trở lên được đồng sở hữu sáng chế/giải pháp phần mềm; nhóm tác giả được hưởng 35% lợi nhuận thương mại hóa sau thuế.',
      },
    ],
  },

  // ============ KHO HÀNH CHÍNH (8 tài liệu) ============
  {
    id: 'doc-hc-01',
    repositoryId: 'repo-hanhchinh',
    folderId: 'f-hc-congvan',
    title: 'Kế hoạch chuyển đổi số toàn diện giai đoạn 2025–2030 tầm nhìn 2035',
    fileName: 'KH-180-Chuyen-doi-so-2025-2030.pdf',
    format: 'pdf',
    sizeKb: 3890,
    pageCount: 36,
    topics: ['Chuyển đổi số', 'Hành chính', 'Chiến lược'],
    version: 'v2.0',
    uploadedBy: 'u-1',
    uploadedByName: 'Nguyễn Chí Vinh',
    uploadedAt: '2026-11-28',
    documentNumber: '180/KH-ĐHCNTT',
    issuingAuthority: 'Ban Chỉ đạo Chuyển đổi số Trường',
    effectiveDate: '01/01/2026',
    signedBy: 'GS.TS. Nguyễn Văn Thành',
    targetAudience: 'Toàn thể đơn vị, khoa, phòng, trung tâm',
    summaryShort:
      'Đề ra 05 trụ cột chuyển đổi số đại học: Quản trị thông minh, Văn phòng không giấy, Học liệu số, Kho tri thức AI tập trung và An toàn thông tin.',
    summaryDetailed:
      'Mục tiêu đến cuối năm 2027: 100% văn bản hành chính được ký số và lưu trữ trên hệ thống AI Knowledge Hub; 95% thủ tục sinh viên thực hiện trực tuyến mức độ 4; ứng dụng trợ lý AI tra cứu quy chế giúp giảm 70% thời gian xử lý hành chính lặp lại.',
    suggestedTopics: [
      { topic: 'Đại học thông minh', confidence: 97, accepted: false },
      { topic: 'Văn phòng không giấy', confidence: 93, accepted: false },
    ],
    sections: [
      {
        pageNumber: 6,
        sectionTitle: 'Mục II. Các chỉ tiêu trọng tâm chuyển đổi số đến năm 2027',
        content:
          'Phấn đấu đạt 04 chỉ tiêu cốt lõi: (1) 100% văn bản quy định, quyết định, thông báo được số hóa, nhận diện OCR và đưa vào Hệ thống quản lý tri thức thông minh (AI Knowledge Hub); (2) 100% quy trình ký duyệt văn bản nội bộ thực hiện trên môi trường điện tử (văn phòng không giấy); (3) 95% yêu cầu tra cứu quy chế của sinh viên và giảng viên được giải đáp tức thời qua Trợ lý AI có dẫn nguồn; (4) Đạt chuẩn an toàn thông tin cấp độ 3 cho toàn bộ hạ tầng dữ liệu.',
      },
      {
        pageNumber: 18,
        sectionTitle: 'Mục IV. Lộ trình triển khai nền tảng AI Knowledge Hub',
        content:
          'Giai đoạn 1 (2025–2026): Xây dựng kho tài liệu tập trung trên PostgreSQL, MinIO, tích hợp PaddleOCR cho văn bản scan và công cụ tìm kiếm ngữ nghĩa Qdrant. Giai đoạn 2 (2026–2027): Triển khai Hỏi đáp AI có kiểm chứng nguồn, so sánh phiên bản văn bản tự động và phân quyền chặt chẽ theo đơn vị.',
      },
    ],
  },
  {
    id: 'doc-hc-02',
    repositoryId: 'repo-hanhchinh',
    folderId: 'f-hc-congvan',
    title: 'Công văn hướng dẫn số hóa hồ sơ lưu trữ và văn bản scan dấu đỏ',
    fileName: 'CV-912-So-hoa-ho-so-luu-tru-Scan.pdf',
    format: 'pdf',
    sizeKb: 2740,
    pageCount: 13,
    topics: ['Chuyển đổi số', 'Hành chính', 'Công văn'],
    isScanned: true,
    ocrConfidence: 94,
    version: 'v1.1',
    uploadedBy: 'u-6',
    uploadedByName: 'Đặng Hoàng Nam',
    uploadedAt: '2026-11-28',
    documentNumber: '912/CV-VPT',
    issuingAuthority: 'Văn phòng Trường',
    effectiveDate: '15/11/2026',
    signedBy: 'ThS. Đặng Hoàng Nam (Chánh Văn phòng)',
    targetAudience: 'Văn thư các Khoa, Phòng, Ban',
    summaryShort:
      'Tiêu chuẩn kỹ thuật quét tài liệu độ phân giải tối thiểu 300 DPI, đặt tên tệp thống nhất và kiểm tra chất lượng nhận diện chữ OCR trước khi lưu trữ.',
    summaryDetailed:
      'Áp dụng cho toàn bộ hồ sơ hành chính ban hành giai đoạn 2015–2025 chưa có bản điện tử gốc. Yêu cầu kiểm tra độ chính xác OCR tối thiểu 90% đối với bảng biểu số liệu.',
    sections: [
      {
        pageNumber: 3,
        sectionTitle: 'Mục 1. Tiêu chuẩn kỹ thuật số hóa tài liệu giấy',
        content:
          'Tài liệu giấy khi đưa vào số hóa phải được quét màu ở độ phân giải tối thiểu 300 DPI, định dạng PDF/A, căn thẳng trang trước khi tải lên hệ thống AI Knowledge Hub để bộ máy PaddleOCR đạt độ chính xác nhận diện chữ tiếng Việt trên 95%.',
      },
    ],
  },
  {
    id: 'doc-hc-03',
    repositoryId: 'repo-hanhchinh',
    folderId: 'f-hc-quyetdinh',
    title: 'Quyết định ban hành Quy chế văn thư, lưu trữ và bảo mật tài liệu điện tử',
    fileName: 'QD-665-Van-thu-luu-tru-2026.pdf',
    format: 'pdf',
    sizeKb: 2150,
    pageCount: 24,
    topics: ['Hành chính', 'Quyết định', 'Bảo mật', 'Chuyển đổi số'],
    version: 'v2.0',
    uploadedBy: 'u-6',
    uploadedByName: 'Đặng Hoàng Nam',
    uploadedAt: '2026-11-15',
    documentNumber: '665/QĐ-ĐHCNTT',
    issuingAuthority: 'Ban Giám hiệu',
    effectiveDate: '01/11/2026',
    signedBy: 'GS.TS. Nguyễn Văn Thành',
    targetAudience: 'Toàn thể cán bộ, văn thư đơn vị',
    summaryShort:
      'Phân loại 03 cấp độ bảo mật tài liệu (Công khai nội bộ, Hạn chế theo đơn vị, Mật) và quy tắc ghi nhận nhật ký truy cập toàn hệ thống.',
    summaryDetailed:
      'Nghiêm cấm tải lên tài liệu thuộc danh mục bí mật nhà nước lên các dịch vụ AI công cộng bên ngoài; tài liệu hạn chế chỉ được xử lý trên mô hình nội bộ có kiểm soát phân quyền RBAC.',
    sections: [
      {
        pageNumber: 12,
        sectionTitle: 'Điều 17. Phân quyền truy cập và bảo mật khai thác tri thức AI',
        content:
          'Mỗi người dùng chỉ được phép tra cứu và đặt câu hỏi AI trên các kho tài liệu mà tài khoản được cấp quyền xem. Mọi thao tác tải lên, cập nhật phiên bản, xóa văn bản và lịch sử câu hỏi đều phải lưu nhật ký tối thiểu 03 năm phục vụ kiểm toán bảo mật.',
      },
    ],
  },
  {
    id: 'doc-hc-04',
    repositoryId: 'repo-hanhchinh',
    folderId: 'f-hc-quyetdinh',
    title: 'Quyết định thành lập Ban Chỉ đạo ứng dụng Trí tuệ nhân tạo trong quản trị đại học',
    fileName: 'QD-501-Ban-chi-dao-AI.pdf',
    format: 'pdf',
    sizeKb: 820,
    pageCount: 6,
    topics: ['Chuyển đổi số', 'Quyết định', 'Hành chính'],
    version: 'v1.0',
    uploadedBy: 'u-6',
    uploadedByName: 'Đặng Hoàng Nam',
    uploadedAt: '2026-10-22',
    documentNumber: '501/QĐ-ĐHCNTT',
    issuingAuthority: 'Hiệu trưởng',
    effectiveDate: '22/10/2026',
    signedBy: 'GS.TS. Nguyễn Văn Thành',
    targetAudience: 'Thành viên Ban Chỉ đạo, lãnh đạo đơn vị',
    summaryShort: 'Thành lập Ban Chỉ đạo 11 thành viên phụ trách điều phối lộ trình ứng dụng AI trong đào tạo, nghiên cứu và quản trị hành chính.',
    summaryDetailed: 'Trung tâm Chuyển đổi số là đơn vị thường trực vận hành kỹ thuật và đánh giá hiệu quả mô hình AI.',
    sections: [
      {
        pageNumber: 2,
        sectionTitle: 'Điều 2. Nhiệm vụ của Ban Chỉ đạo ứng dụng AI',
        content:
          'Ban Chỉ đạo chịu trách nhiệm thẩm định chiến lược chuyển đổi số, ban hành quy tắc đạo đức sử dụng AI, phê duyệt kinh phí hạ tầng máy chủ GPU và đánh giá độ chính xác của hệ thống hỏi đáp văn bản hành chính.',
      },
    ],
  },
  {
    id: 'doc-hc-05',
    repositoryId: 'repo-hanhchinh',
    folderId: 'f-hc-thongbao',
    title: 'Thông báo lịch nghỉ lễ, trực bảo vệ và kế hoạch học kỳ II năm học 2026–2027',
    fileName: 'TB-334-Ke-hoach-HK2-2026.docx',
    format: 'docx',
    sizeKb: 430,
    pageCount: 5,
    topics: ['Hành chính', 'Thông báo'],
    version: 'v1.0',
    uploadedBy: 'u-6',
    uploadedByName: 'Đặng Hoàng Nam',
    uploadedAt: '2026-11-19',
    documentNumber: '334/TB-VPT',
    issuingAuthority: 'Văn phòng Trường',
    effectiveDate: '19/11/2026',
    signedBy: 'ThS. Đặng Hoàng Nam',
    targetAudience: 'Toàn thể cán bộ, giảng viên, sinh viên',
    summaryShort: 'Thông báo thời gian bắt đầu học kỳ II từ 11/01/2027, lịch nghỉ Tết Nguyên đán 14 ngày và lịch trực an ninh 24/7.',
    summaryDetailed: 'Các phòng chức năng hoàn tất bàn giao lịch thi học kỳ I trước ngày 28/12/2026.',
    sections: [
      {
        pageNumber: 2,
        sectionTitle: 'Mục 1. Tiến độ học kỳ II và lịch nghỉ Tết',
        content:
          'Học kỳ II năm học 2026–2027 chính thức bắt đầu từ ngày 11/01/2027. Cán bộ, giảng viên và sinh viên nghỉ Tết Nguyên đán từ ngày 03/02/2027 đến hết ngày 16/02/2027.',
      },
    ],
  },
  {
    id: 'doc-hc-06',
    repositoryId: 'repo-hanhchinh',
    folderId: 'f-hc-thongbao',
    title: 'Thông báo triển khai chữ ký số tập trung và quy trình một cửa điện tử',
    fileName: 'TB-289-Chu-ky-so-tap-trung.pdf',
    format: 'pdf',
    sizeKb: 960,
    pageCount: 9,
    topics: ['Chuyển đổi số', 'Thông báo', 'Hành chính'],
    version: 'v1.2',
    uploadedBy: 'u-1',
    uploadedByName: 'Nguyễn Chí Vinh',
    uploadedAt: '2026-11-02',
    documentNumber: '289/TB-CĐS',
    issuingAuthority: 'Trung tâm Chuyển đổi số',
    effectiveDate: '05/11/2026',
    signedBy: 'Nguyễn Chí Vinh',
    targetAudience: 'Lãnh đạo các đơn vị và chuyên viên',
    summaryShort: 'Hướng dẫn kích hoạt chữ ký số từ xa (Remote Signing) và ngừng tiếp nhận tờ trình bản giấy từ 01/01/2027.',
    summaryDetailed: 'Áp dụng cho 100% tờ trình mua sắm, đề nghị công tác và xác nhận bảng điểm sinh viên.',
    sections: [
      {
        pageNumber: 3,
        sectionTitle: 'Mục 2. Lộ trình ngừng sử dụng văn bản giấy nội bộ',
        content:
          'Kể từ ngày 01/01/2027, Văn phòng Trường chỉ tiếp nhận và phát hành văn bản điều hành nội bộ dưới dạng điện tử có chữ ký số hợp lệ, trừ các văn bản pháp lý bắt buộc đóng dấu ướt theo quy định pháp luật.',
      },
    ],
  },
  {
    id: 'doc-hc-07',
    repositoryId: 'repo-hanhchinh',
    folderId: 'f-hc-quyetdinh',
    title: 'Quyết định quy định mức chi tiêu nội bộ và mua sắm thiết bị CNTT 2026',
    fileName: 'QD-402-Chi-tieu-noi-bo-2026.pdf',
    format: 'pdf',
    sizeKb: 2890,
    pageCount: 34,
    topics: ['Hành chính', 'Tài chính', 'Quyết định'],
    version: 'v2.1',
    uploadedBy: 'u-6',
    uploadedByName: 'Đặng Hoàng Nam',
    uploadedAt: '2026-09-05',
    documentNumber: '402/QĐ-KHTC',
    issuingAuthority: 'Ban Giám hiệu',
    effectiveDate: '01/09/2026',
    signedBy: 'GS.TS. Nguyễn Văn Thành',
    targetAudience: 'Các đơn vị trực thuộc',
    summaryShort: 'Định mức chi hội thảo, mua sắm trang thiết bị phòng thí nghiệm, đầu tư hạ tầng máy chủ AI và thẩm quyền phê duyệt dự toán.',
    summaryDetailed: 'Gói mua sắm từ 100 triệu đồng trở lên phải lập hồ sơ chào hàng cạnh tranh qua mạng đấu thầu quốc gia.',
    sections: [
      {
        pageNumber: 15,
        sectionTitle: 'Điều 20. Định mức đầu tư phần mềm và dịch vụ điện toán đám mây',
        content:
          'Kinh phí thuê máy chủ GPU, bản quyền API mô hình AI và phần mềm chuyên dụng phục vụ giảng dạy/quản trị được bố trí trong nguồn quỹ phát triển hoạt động sự nghiệp hằng năm theo dự toán được Hiệu trưởng phê duyệt.',
      },
    ],
  },
  {
    id: 'doc-hc-08',
    repositoryId: 'repo-hanhchinh',
    folderId: 'f-hc-congvan',
    title: 'Công văn rà soát hệ thống văn bản hết hiệu lực quý IV năm 2026',
    fileName: 'CV-980-Ra-soat-van-ban-Q4.pdf',
    format: 'pdf',
    sizeKb: 640,
    pageCount: 7,
    topics: ['Hành chính', 'Công văn'],
    status: 'pending',
    processingProgress: 12,
    activeStepIndex: 1,
    version: 'v1.0',
    uploadedBy: 'u-6',
    uploadedByName: 'Đặng Hoàng Nam',
    uploadedAt: '2026-11-28',
    documentNumber: '980/CV-VPT',
    issuingAuthority: 'Văn phòng Trường',
    effectiveDate: '28/11/2026',
    signedBy: 'ThS. Đặng Hoàng Nam',
    targetAudience: 'Các Phòng, Ban chức năng',
    summaryShort: 'Đề nghị các đơn vị rà soát và đánh dấu văn bản hết hiệu lực trên kho tri thức trước ngày 15/12/2026.',
    summaryDetailed: 'Tài liệu đang chờ trong hàng đợi xử lý AI.',
    sections: [
      {
        pageNumber: 1,
        sectionTitle: 'Nội dung yêu cầu rà soát',
        content:
          'Các đơn vị kiểm tra danh mục văn bản trong kho tài liệu thuộc phạm vi phụ trách, cập nhật phiên bản mới hoặc đánh dấu lưu trữ đối với văn bản hết hiệu lực để đảm bảo AI trả lời chính xác theo quy định hiện hành.',
      },
    ],
  },

  // ============ BỔ SUNG THÊM TÀI LIỆU THỰC TẾ ĐỂ ĐẠT 34 TÀI LIỆU ============
  {
    id: 'doc-dt-12',
    repositoryId: 'repo-daotao',
    folderId: 'f-dt-quyche',
    title: 'Quy định về cố vấn học tập và hỗ trợ sinh viên cảnh báo học vụ',
    fileName: 'QD-670-Co-van-hoc-tap.pdf',
    format: 'pdf',
    sizeKb: 910,
    pageCount: 11,
    topics: ['Đào tạo', 'Chính sách sinh viên'],
    version: 'v1.1',
    uploadedBy: 'u-2',
    uploadedByName: 'PGS.TS. Trần Minh Khoa',
    uploadedAt: '2026-07-18',
    documentNumber: '670/QĐ-ĐT',
    issuingAuthority: 'Phòng Đào tạo',
    effectiveDate: '01/08/2026',
    signedBy: 'PGS.TS. Trần Minh Khoa',
    targetAudience: 'Cố vấn học tập, sinh viên',
    summaryShort: 'Nhiệm vụ cố vấn học tập hướng dẫn lập kế hoạch tín chỉ và cảnh báo sớm sinh viên có GPA dưới 1.50.',
    summaryDetailed: 'Mỗi cố vấn học tập phụ trách tối đa 02 lớp sinh viên và được quy đổi 30 giờ chuẩn giảng dạy/năm.',
    sections: [
      {
        pageNumber: 4,
        sectionTitle: 'Điều 6. Can thiệp hỗ trợ sinh viên có nguy cơ cảnh báo học tập',
        content:
          'Cố vấn học tập thực hiện trao đổi trực tiếp với sinh viên có điểm trung bình học kỳ dưới 1.50 để điều chỉnh lộ trình đăng ký tối đa 14 tín chỉ ở học kỳ kế tiếp và đăng ký học cải thiện các học phần điểm D/F.',
      },
    ],
  },
  {
    id: 'doc-dt-13',
    repositoryId: 'repo-daotao',
    folderId: 'f-dt-chuongtrinh',
    title: 'Hướng dẫn thực tập doanh nghiệp và đồ án tốt nghiệp khối Kỹ thuật',
    fileName: 'HD-302-Thuc-tap-doanh-nghiep.docx',
    format: 'docx',
    sizeKb: 820,
    pageCount: 14,
    topics: ['Đào tạo', 'Tốt nghiệp', 'Chương trình đào tạo'],
    version: 'v1.3',
    uploadedBy: 'u-2',
    uploadedByName: 'PGS.TS. Trần Minh Khoa',
    uploadedAt: '2026-06-30',
    documentNumber: '302/HD-ĐT',
    issuingAuthority: 'Phòng Đào tạo & Trung tâm Quan hệ Doanh nghiệp',
    effectiveDate: '01/08/2026',
    signedBy: 'PGS.TS. Trần Minh Khoa',
    targetAudience: 'Sinh viên năm 3, năm 4',
    summaryShort: 'Thời lượng thực tập tối thiểu 12 tuần (480 giờ) tại doanh nghiệp đối tác và tiêu chí chấm điểm báo cáo thực tập.',
    summaryDetailed: 'Điểm thực tập gồm 50% đánh giá của cán bộ hướng dẫn doanh nghiệp và 50% hội đồng khoa.',
    sections: [
      {
        pageNumber: 5,
        sectionTitle: 'Mục 2. Điều kiện đăng ký khóa luận tốt nghiệp',
        content:
          'Sinh viên được đăng ký làm khóa luận tốt nghiệp (10 tín chỉ) khi đã tích lũy tối thiểu 85% tổng khối lượng chương trình đào tạo và có điểm trung bình tích lũy GPA từ 2.20 trở lên.',
      },
    ],
  },
  {
    id: 'doc-ns-09',
    repositoryId: 'repo-nhansu',
    folderId: 'f-ns-quydinh',
    title: 'Quy định tuyển dụng giảng viên và chuyên gia quốc tế năm 2026',
    fileName: 'QD-290-Tuyen-dung-giang-vien.pdf',
    format: 'pdf',
    sizeKb: 1450,
    pageCount: 16,
    topics: ['Nhân sự', 'Quy định'],
    version: 'v1.0',
    uploadedBy: 'u-3',
    uploadedByName: 'Lê Thị Thu Hà',
    uploadedAt: '2026-06-11',
    documentNumber: '290/QĐ-TCHC',
    issuingAuthority: 'Hội đồng Tuyển dụng',
    effectiveDate: '15/06/2026',
    signedBy: 'GS.TS. Nguyễn Văn Thành',
    targetAudience: 'Các Khoa, Viện chuyên môn',
    summaryShort: 'Quy trình 03 vòng tuyển dụng giảng viên (xét hồ sơ, giảng thử trước hội đồng, phỏng vấn định hướng nghiên cứu).',
    summaryDetailed: 'Ưu tiên ứng viên tốt nghiệp Tiến sĩ ở nước ngoài và có công bố quốc tế trong 03 năm gần nhất.',
    sections: [
      {
        pageNumber: 6,
        sectionTitle: 'Điều 7. Tiêu chuẩn ngoại ngữ và giảng thử',
        content:
          'Ứng viên giảng dạy chương trình tăng cường tiếng Anh phải có chứng chỉ IELTS ≥ 6.5 (hoặc tốt nghiệp sau đại học bằng tiếng Anh) và đạt tối thiểu 80/100 điểm bài giảng thử trước Hội đồng chuyên môn.',
      },
    ],
  },
  {
    id: 'doc-kh-08',
    repositoryId: 'repo-khcn',
    folderId: 'f-kh-baibao',
    title: 'Danh mục tạp chí khoa học uy tín được tính điểm thưởng năm 2026',
    fileName: 'Danh-muc-tap-chi-uy-tin-2026.xlsx',
    format: 'xlsx',
    sizeKb: 680,
    pageCount: 12,
    topics: ['Nghiên cứu khoa học', 'Công bố quốc tế'],
    version: 'v2.0',
    uploadedBy: 'u-4',
    uploadedByName: 'TS. Phạm Quang Huy',
    uploadedAt: '2026-09-02',
    documentNumber: 'PL-742/KHCN',
    issuingAuthority: 'Phòng Khoa học Công nghệ',
    effectiveDate: '01/09/2026',
    signedBy: 'TS. Phạm Quang Huy',
    targetAudience: 'Giảng viên, nhà nghiên cứu',
    summaryShort: 'Danh sách đối chiếu cập nhật JCR/Scimago 2026 và danh sách cảnh báo tạp chí không được xét thưởng.',
    summaryDetailed: 'Cập nhật định kỳ vào tháng 7 hằng năm theo dữ liệu Clarivate và Elsevier.',
    sections: [
      {
        pageNumber: 1,
        sectionTitle: 'Hướng dẫn tra cứu xếp hạng Q1–Q4',
        content:
          'Thứ hạng tạp chí được xác định theo bảng xếp hạng Journal Citation Reports (Clarivate) hoặc Scimago SJR cao nhất tại năm bài báo được xuất bản chính thức có mã DOI.',
      },
    ],
  },
  {
    id: 'doc-hc-09',
    repositoryId: 'repo-hanhchinh',
    folderId: 'f-hc-thongbao',
    title: 'Thông báo quy định an toàn thông tin và phòng chống lộ lọt dữ liệu',
    fileName: 'TB-415-An-toan-thong-tin.pdf',
    format: 'pdf',
    sizeKb: 1040,
    pageCount: 10,
    topics: ['Hành chính', 'Bảo mật', 'Chuyển đổi số'],
    version: 'v1.1',
    uploadedBy: 'u-1',
    uploadedByName: 'Nguyễn Chí Vinh',
    uploadedAt: '2026-10-09',
    documentNumber: '415/TB-CĐS',
    issuingAuthority: 'Trung tâm Chuyển đổi số & CNTT',
    effectiveDate: '10/10/2026',
    signedBy: 'Nguyễn Chí Vinh',
    targetAudience: 'Toàn thể người dùng hệ thống CNTT',
    summaryShort: 'Bắt buộc xác thực hai yếu tố (2FA), đổi mật khẩu định kỳ 90 ngày và không chia sẻ tài khoản quản trị.',
    summaryDetailed: 'Đảm bảo an toàn cho kho dữ liệu tri thức và hệ thống thông tin sinh viên.',
    sections: [
      {
        pageNumber: 4,
        sectionTitle: 'Mục 3. Quy tắc bảo vệ tài khoản trên AI Knowledge Hub',
        content:
          'Người dùng có trách nhiệm kích hoạt xác thực hai lớp, không tải lên thông tin định danh nhạy cảm ngoài phạm vi công việc và đăng xuất khi sử dụng máy tính công cộng.',
      },
    ],
  },
  {
    id: 'doc-hc-10',
    repositoryId: 'repo-hanhchinh',
    folderId: 'f-hc-quyetdinh',
    title: 'Quyết định ban hành Quy chế phối hợp giữa các đơn vị chức năng',
    fileName: 'QD-210-Quy-che-phoi-hop.pdf',
    format: 'pdf',
    sizeKb: 1380,
    pageCount: 18,
    topics: ['Hành chính', 'Quy chế', 'Quyết định'],
    version: 'v1.0',
    uploadedBy: 'u-6',
    uploadedByName: 'Đặng Hoàng Nam',
    uploadedAt: '2026-04-20',
    documentNumber: '210/QĐ-ĐHCNTT',
    issuingAuthority: 'Ban Giám hiệu',
    effectiveDate: '01/05/2026',
    signedBy: 'GS.TS. Nguyễn Văn Thành',
    targetAudience: 'Trưởng các Khoa, Phòng, Trung tâm',
    summaryShort: 'Xác định thời hạn phản hồi văn bản phối hợp tối đa 03 ngày làm việc và quy chế chủ trì giải quyết thủ tục liên phòng.',
    summaryDetailed: 'Rút ngắn thời gian phê duyệt hồ sơ hành chính nhờ theo dõi tiến độ trực tuyến.',
    sections: [
      {
        pageNumber: 7,
        sectionTitle: 'Điều 10. Thời hạn xử lý văn bản phối hợp liên đơn vị',
        content:
          'Đơn vị phối hợp có trách nhiệm gửi ý kiến bằng văn bản điện tử trong vòng 03 ngày làm việc kể từ khi nhận được yêu cầu (01 ngày đối với văn bản Hỏa tốc).',
      },
    ],
  },
];

export const MOCK_DOCUMENTS: Document[] = SEED_SPECS.map((spec) => {
  const status = spec.status ?? 'completed';
  const progress = spec.processingProgress ?? (status === 'completed' ? 100 : status === 'pending' ? 12 : 65);
  const isScanned = Boolean(spec.isScanned);
  return {
    id: spec.id,
    repositoryId: spec.repositoryId,
    folderId: spec.folderId,
    title: spec.title,
    fileName: spec.fileName,
    format: spec.format,
    sizeKb: spec.sizeKb,
    pageCount: spec.pageCount,
    topics: spec.topics,
    suggestedTopics: spec.suggestedTopics,
    isScanned,
    ocrConfidence: spec.ocrConfidence,
    status,
    processingProgress: progress,
    processingError: spec.processingError,
    pipelineSteps: buildPipelineSteps(status, isScanned, spec.activeStepIndex ?? 4),
    version: spec.version,
    versions: [
      {
        version: spec.version,
        updatedAt: spec.uploadedAt,
        updatedBy: spec.uploadedByName,
        summaryOfChanges:
          spec.id === 'doc-dt-01'
            ? 'Điều chỉnh tỷ lệ điểm quá trình 40%/60%, bổ sung thang điểm B+, C+, D+ và chuẩn đầu ra IELTS 5.0.'
            : spec.id === 'doc-ns-01'
              ? 'Bổ sung tiêu chí bài báo quốc tế Q1 và sáng kiến chuyển đổi số vào điều kiện nâng lương trước thời hạn.'
              : 'Cập nhật nội dung chuẩn hóa theo quy định hiện hành năm 2026 và tái lập chỉ mục tìm kiếm.',
        sizeKb: spec.sizeKb,
        addedLines: [
          'Bổ sung quy định xác thực bản điện tử ký số tích hợp mã QR công khai.',
          'Tích hợp quy trình tra cứu tự động trên nền tảng AI Knowledge Hub.',
        ],
        modifiedLines: [
          {
            before: 'Thời hạn giải quyết hồ sơ tối đa 15 ngày làm việc theo quy trình bản giấy.',
            after: 'Thời hạn giải quyết hồ sơ trực tuyến tối đa 07 ngày làm việc qua Cổng dịch vụ.',
          },
        ],
        removedLines: ['Bãi bỏ yêu cầu nộp bản sao công chứng giấy đối với dữ liệu đã liên thông điện tử.'],
      },
      ...(spec.version !== 'v1.0'
        ? [
            {
              version: 'v1.0',
              updatedAt: '2025-09-01',
              updatedBy: spec.uploadedByName,
              summaryOfChanges: 'Phiên bản ban hành ban đầu và số hóa lần đầu lên hệ thống.',
              sizeKb: Math.max(120, Math.round(spec.sizeKb * 0.88)),
              addedLines: ['Ban hành toàn văn quy định áp dụng thống nhất trong toàn Trường.'],
              modifiedLines: [],
              removedLines: [],
            },
          ]
        : []),
    ],
    uploadedBy: spec.uploadedBy,
    uploadedByName: spec.uploadedByName,
    uploadedAt: spec.uploadedAt,
    updatedAt: spec.uploadedAt,
    lastViewedAt: spec.uploadedAt,
    metadata: {
      documentNumber: spec.documentNumber,
      issuingAuthority: spec.issuingAuthority,
      effectiveDate: spec.effectiveDate,
      signedBy: spec.signedBy,
      targetAudience: spec.targetAudience,
      summaryShort: spec.summaryShort,
      summaryDetailed: spec.summaryDetailed,
    },
  };
}).map((baseDoc) => {
  const enrich = DOCUMENT_LEGAL_ENRICHMENT[baseDoc.id];
  const enrichedDoc: Document = {
    ...baseDoc,
    legalStatus: enrich?.legalStatus ?? 'effective',
    expiryDate: enrich?.expiryDate,
    accessLevel: enrich?.accessLevel ?? 'public_org',
    allowedDepartments: enrich?.allowedDepartments,
    relations: enrich?.relations ?? [],
  };
  return {
    ...enrichedDoc,
    ocrReviewBlocks: enrich?.ocrReviewBlocks ?? createDefaultOcrReviewBlocks(enrichedDoc),
  };
});

export const MOCK_DOCUMENT_CONTENTS: Record<string, DocumentContent> = Object.fromEntries(
  SEED_SPECS.map((spec) => {
    const pages = spec.sections.map((s) => ({
      pageNumber: s.pageNumber,
      heading: s.sectionTitle,
      text: s.content,
    }));
    // Bổ sung trang bìa / tổng quan nếu chưa có trang 1
    if (!pages.some((p) => p.pageNumber === 1)) {
      pages.unshift({
        pageNumber: 1,
        heading: `${spec.documentNumber} — ${spec.title}`,
        text: `${spec.issuingAuthority}\nSố hiệu: ${spec.documentNumber} | Hiệu lực từ: ${spec.effectiveDate}\nNgười ký: ${spec.signedBy}\nĐối tượng áp dụng: ${spec.targetAudience}\n\nTóm tắt nội dung văn bản:\n${spec.summaryDetailed}`,
      });
    }
    return [
      spec.id,
      {
        id: `content-${spec.id}`,
        documentId: spec.id,
        extractedAt: `${spec.uploadedAt} 09:15`,
        extractorEngine: spec.isScanned
          ? 'PaddleOCR'
          : spec.format === 'docx'
            ? 'python-docx'
            : spec.format === 'xlsx'
              ? 'openpyxl'
              : 'PyMuPDF',
        totalChars: pages.reduce((acc, p) => acc + p.text.length, 0),
        headings: pages.map((p) => p.heading || `Trang ${p.pageNumber}`),
        pages,
      },
    ];
  })
);

export const MOCK_CHUNKS: Chunk[] = SEED_SPECS.flatMap((spec) =>
  spec.sections.map((sec, idx) => ({
    id: `chunk-${spec.id}-${idx + 1}`,
    documentId: spec.id,
    chunkIndex: idx + 1,
    pageNumber: sec.pageNumber,
    sectionTitle: sec.sectionTitle,
    content: sec.content,
    tokenCount: Math.round(sec.content.split(' ').length * 1.45),
    embeddingModel: 'bge-m3-vietnamese',
    vectorIndexed: (spec.status ?? 'completed') === 'completed',
  }))
);

export const SUGGESTED_AI_QUESTIONS: Array<{ label: string; prompt: string; category: string }> = [
  {
    label: 'Điều kiện xét tốt nghiệp đại học',
    prompt: 'Quy định về điều kiện xét tốt nghiệp như thế nào?',
    category: 'Đào tạo',
  },
  {
    label: 'Văn bản về nghiên cứu khoa học',
    prompt: 'Văn bản nào quy định về công tác nghiên cứu khoa học?',
    category: 'KHCN',
  },
  {
    label: 'Điều kiện xét nâng bậc lương',
    prompt: 'Điều kiện để được xét nâng lương là gì?',
    category: 'Nhân sự',
  },
  {
    label: 'Tổng hợp quy định tuyển sinh',
    prompt: 'Hãy tổng hợp các quy định về tuyển sinh.',
    category: 'Đào tạo',
  },
  {
    label: 'Văn bản đề cập chuyển đổi số',
    prompt: 'Những văn bản nào đề cập đến công tác chuyển đổi số?',
    category: 'Hành chính',
  },
  {
    label: 'Cảnh báo: Quy chế đào tạo năm 2023 (hết hiệu lực)',
    prompt: 'Quy chế đào tạo năm 2023 quy định tỷ lệ điểm quá trình như thế nào?',
    category: 'Pháp quy',
  },
  {
    label: 'Kiểm chứng: Câu hỏi ngoài kho tài liệu',
    prompt: 'Chính sách hỗ trợ vé gửi xe miễn phí cho giảng viên thỉnh giảng năm 2027 là gì?',
    category: 'Không đủ căn cứ',
  },
];

export const INITIAL_CONVERSATIONS: ChatConversation[] = [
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
        content: 'Quy định về điều kiện xét tốt nghiệp như thế nào?',
        createdAt: '2026-11-28 20:40',
      },
      {
        id: 'm-2',
        role: 'assistant',
        createdAt: '2026-11-28 20:41',
        feedback: 'helpful',
        content: `Dựa trên các văn bản quy chế hiện hành trong kho **Đào tạo**, sinh viên đại học chính quy được xét và công nhận tốt nghiệp khi đáp ứng đồng thời **05 điều kiện** sau [1]:

| STT | Tiêu chí xét tốt nghiệp | Yêu cầu cụ thể theo quy định |
| --- | --- | --- |
| 1 | Khối lượng tín chỉ | Tích lũy đủ số học phần và khối lượng tín chỉ tối thiểu theo CTĐT (**125–150 tín chỉ** tùy ngành) [1] |
| 2 | Điểm trung bình tích lũy | GPA toàn khóa đạt từ **2.00 / 4.00** trở lên [1] |
| 3 | Chuẩn đầu ra ngoại ngữ | Đạt bậc **3/6** (VSTEP B1) hoặc **IELTS ≥ 5.0** / TOEFL iBT ≥ 45 / TOEIC 4 kỹ năng đạt chuẩn tương đương [1][3] |
| 4 | Chứng chỉ bắt buộc | Hoàn thành **Giáo dục Quốc phòng – An ninh**, **Giáo dục Thể chất** và chứng chỉ Tin học ứng dụng/MOS [1][2] |
| 5 | Kỷ luật & nghĩa vụ | Không bị truy cứu trách nhiệm hình sự, không đang bị kỷ luật mức đình chỉ học tập; hoàn thành học phí & thư viện [1][2] |

**Lưu ý về thủ tục và hạng tốt nghiệp:**
- Nhà trường tổ chức **04 đợt xét tốt nghiệp** định kỳ vào tháng 3, 6, 9, 12; hồ sơ nộp trực tuyến trên Cổng đào tạo trước ngày 05 của tháng xét [2].
- Hạng tốt nghiệp Xuất sắc/Giỏi sẽ bị **hạ một bậc** nếu số tín chỉ học lại vượt quá **5%** tổng chương trình đào tạo hoặc từng bị kỷ luật từ mức cảnh cáo trở lên [2].`,
        sources: [
          {
            id: 'src-1',
            citationIndex: 1,
            documentId: 'doc-dt-01',
            documentTitle: 'Quy chế đào tạo trình độ đại học và điều kiện công nhận kết quả học tập',
            repositoryName: 'Đào tạo',
            pageNumber: 22,
            chunkId: 'chunk-doc-dt-01-3',
            sectionTitle: 'Điều 28. Điều kiện xét và công nhận tốt nghiệp đại học',
            excerpt:
              'Sinh viên được xét công nhận tốt nghiệp khi đáp ứng đồng thời 05 điều kiện: (1) Tích lũy đủ số học phần và khối lượng tín chỉ tối thiểu theo chương trình đào tạo (125–150 tín chỉ tùy ngành); (2) Điểm trung bình tích lũy toàn khóa đạt từ 2.00 trở lên theo thang điểm 4; (3) Đạt chuẩn đầu ra ngoại ngữ bậc 3/6 (hoặc IELTS từ 5.0); (4) Hoàn thành chứng chỉ GDQP-AN và GDTC; (5) Không bị kỷ luật mức đình chỉ học tập.',
            relevanceScore: 98,
          },
          {
            id: 'src-2',
            citationIndex: 2,
            documentId: 'doc-dt-02',
            documentTitle: 'Hướng dẫn quy trình xét tốt nghiệp và cấp phát văn bằng điện tử năm 2026',
            repositoryName: 'Đào tạo',
            pageNumber: 8,
            chunkId: 'chunk-doc-dt-02-2',
            sectionTitle: 'Mục 3. Hạ bậc hạng tốt nghiệp và cấp văn bằng ký số',
            excerpt:
              'Hạng tốt nghiệp Xuất sắc và Giỏi sẽ bị giảm đi một mức nếu khối lượng các học phần phải học lại vượt quá 5% tổng số tín chỉ quy định của chương trình đào tạo, hoặc sinh viên đã bị kỷ luật từ mức cảnh cáo trở lên.',
            relevanceScore: 93,
          },
          {
            id: 'src-3',
            citationIndex: 3,
            documentId: 'doc-dt-08',
            documentTitle: 'Quy định chuẩn đầu ra ngoại ngữ và chuyển đổi chứng chỉ quốc tế',
            repositoryName: 'Đào tạo',
            pageNumber: 4,
            chunkId: 'chunk-doc-dt-08-1',
            sectionTitle: 'Điều 4. Bảng quy đổi chứng chỉ ngoại ngữ xét tốt nghiệp',
            excerpt:
              'Chuẩn đầu ra tối thiểu bậc 3/6 (VSTEP B1) được quy đổi tương đương: IELTS Academic ≥ 5.0, TOEFL iBT ≥ 45, TOEIC Nghe-Đọc ≥ 550 kết hợp Nói-Viết ≥ 220, hoặc JLPT N3.',
            relevanceScore: 91,
          },
        ],
      },
    ],
  },
  {
    id: 'conv-2',
    title: 'Điều kiện xét nâng bậc lương viên chức',
    scopes: [{ id: 'repo-nhansu', type: 'repository', label: 'Kho: Nhân sự' }],
    createdAt: '2026-11-27 14:15',
    updatedAt: '2026-11-27 14:18',
    messages: [
      {
        id: 'm-3',
        role: 'user',
        content: 'Điều kiện để được xét nâng lương là gì?',
        createdAt: '2026-11-27 14:15',
      },
      {
        id: 'm-4',
        role: 'assistant',
        createdAt: '2026-11-27 14:16',
        content: `Theo **Quy chế xét nâng bậc lương năm 2026 (số 305/QĐ-TCHC)**, hệ thống quy định 02 hình thức nâng lương [1][2]:

### 1. Nâng bậc lương thường xuyên [1]
- **Thời gian giữ bậc:** Đủ **03 năm (36 tháng)** với ngạch trình độ đại học trở lên; đủ **02 năm (24 tháng)** với ngạch cao đẳng trở xuống.
- **Chất lượng công tác:** Xếp loại từ mức *"Hoàn thành nhiệm vụ"* trở lên và không vi phạm kỷ luật từ hình thức khiển trách trong suốt thời gian giữ bậc.

### 2. Nâng bậc lương trước thời hạn do lập thành tích xuất sắc [2]
- **Trước 12 tháng:** Đạt Huân chương Lao động, Bằng khen Thủ tướng, Chiến sĩ thi đua cấp Bộ, hoặc chủ trì **02 bài báo quốc tế Q1**.
- **Trước 09 tháng:** Đạt Bằng khen cấp Bộ/UBND Thành phố hoặc chủ trì đề tài NCKH cấp Bộ nghiệm thu loại Tốt.
- **Trước 06 tháng:** Đạt Chiến sĩ thi đua cơ sở 02 năm liên tiếp hoặc có **sáng kiến chuyển đổi số** được Hội đồng Trường công nhận áp dụng hiệu quả.
- *Lưu ý:* Không xét nâng lương trước thời hạn hai lần liên tiếp trong cùng một ngạch [2].`,
        sources: [
          {
            id: 'src-4',
            citationIndex: 1,
            documentId: 'doc-ns-01',
            documentTitle: 'Quy chế xét nâng bậc lương thường xuyên và nâng lương trước thời hạn năm 2026',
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
    id: 'conv-3',
    title: 'Kiểm chứng: Thông tin không có trong tài liệu',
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
        createdAt: '2026-11-26 10:06',
        content:
          '**Không tìm thấy thông tin trong các tài liệu đã tải lên.**\n\nHệ thống đã quét toàn bộ 34 tài liệu trong 04 kho (Đào tạo, Nhân sự, Khoa học công nghệ, Hành chính) nhưng không có văn bản nào đề cập đến *"chính sách hỗ trợ vé gửi xe miễn phí cho giảng viên thỉnh giảng năm 2027"*. Theo nguyên tắc kiểm chứng nguồn, AI không tự suy diễn hoặc tạo ra nội dung chưa có căn cứ.',
        suggestions: [
          'Kiểm tra lại phạm vi tìm kiếm hoặc tải lên văn bản quy định về gửi xe / giảng viên thỉnh giảng.',
          'Thử hỏi về: "Nội quy lao động và chế độ công tác phí năm 2026"',
          'Thử hỏi về: "Bảng hệ số phụ cấp chức vụ và thu nhập tăng thêm năm 2026"',
        ],
        sources: [],
      },
    ],
  },
];

export const INITIAL_QUERY_HISTORY: QueryHistory[] = [
  {
    id: 'qh-1',
    userId: 'u-5',
    userName: 'Võ Ngọc Bảo Trâm',
    conversationId: 'conv-1',
    question: 'Quy định về điều kiện xét tốt nghiệp như thế nào?',
    answer: 'Sinh viên cần đáp ứng 05 điều kiện về tín chỉ, GPA ≥ 2.00, ngoại ngữ bậc 3/6...',
    scopeLabel: 'Toàn bộ hệ thống',
    sources: INITIAL_CONVERSATIONS[0].messages[1].sources ?? [],
    notFound: false,
    feedback: 'helpful',
    responseTimeMs: 1420,
    createdAt: '2026-11-28 20:41',
  },
  {
    id: 'qh-2',
    userId: 'u-3',
    userName: 'Lê Thị Thu Hà',
    conversationId: 'conv-2',
    question: 'Điều kiện để được xét nâng lương là gì?',
    answer: 'Gồm nâng lương thường xuyên (24–36 tháng) và nâng lương trước thời hạn (6–12 tháng)...',
    scopeLabel: 'Kho: Nhân sự',
    sources: INITIAL_CONVERSATIONS[1].messages[1].sources ?? [],
    notFound: false,
    feedback: 'helpful',
    responseTimeMs: 1280,
    createdAt: '2026-11-27 14:16',
  },
  {
    id: 'qh-3',
    userId: 'u-4',
    userName: 'TS. Phạm Quang Huy',
    conversationId: 'conv-3',
    question: 'Chính sách hỗ trợ vé gửi xe miễn phí cho giảng viên thỉnh giảng năm 2027 là gì?',
    answer: 'Không tìm thấy thông tin trong các tài liệu đã tải lên.',
    scopeLabel: 'Toàn bộ hệ thống',
    sources: [],
    notFound: true,
    responseTimeMs: 940,
    createdAt: '2026-11-26 10:06',
  },
  {
    id: 'qh-4',
    userId: 'u-7',
    userName: 'Huỳnh Thanh Thảo',
    conversationId: 'conv-1',
    question: 'Hãy tổng hợp các quy định về tuyển sinh đại học chính quy năm 2026.',
    answer: 'Tổng chỉ tiêu 4.200 sinh viên theo 04 phương thức tuyển sinh độc lập...',
    scopeLabel: 'Kho: Đào tạo',
    sources: [
      {
        id: 'src-qh-4',
        citationIndex: 1,
        documentId: 'doc-dt-03',
        documentTitle: 'Đề án và Quy định tuyển sinh đại học chính quy năm 2026',
        repositoryName: 'Đào tạo',
        pageNumber: 5,
        chunkId: 'chunk-doc-dt-03-1',
        sectionTitle: 'Điều 4. Các phương thức tuyển sinh và phân bổ chỉ tiêu',
        excerpt: 'Năm 2026, tổng chỉ tiêu tuyển sinh hệ đại học chính quy là 4.200 sinh viên...',
        relevanceScore: 96,
      },
    ],
    notFound: false,
    feedback: 'helpful',
    responseTimeMs: 1510,
    createdAt: '2026-11-25 16:22',
  },
];
