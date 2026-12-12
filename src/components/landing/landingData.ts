export interface HeroDemoCase {
  id: string;
  question: string;
  answerLead: string;
  answerDetail: string;
  pageLabel: string;
  documentCode: string;
  documentTitle: string;
  sectionTitle: string;
  excerptBefore: string;
  excerptHighlight: string;
  excerptAfter: string;
  legalStatusLabel: string;
}

export const HERO_DEMO_CASES: HeroDemoCase[] = [
  {
    id: 'tot-nghiep',
    question: 'Điều kiện xét tốt nghiệp đại học là gì?',
    answerLead:
      'Sinh viên được công nhận tốt nghiệp khi tích lũy đủ khối lượng tín chỉ theo chương trình đào tạo, đạt GPA toàn khóa từ 2.00 trở lên và hoàn thành chuẩn ngoại ngữ bậc 3/6.',
    answerDetail:
      'Ngoài ra cần hoàn thành chứng chỉ Giáo dục Quốc phòng – An ninh, Giáo dục Thể chất và không đang trong thời gian bị đình chỉ học tập.',
    pageLabel: 'Tr.12',
    documentCode: '1240/QĐ-ĐHCNTT',
    documentTitle: 'Quy chế đào tạo trình độ đại học',
    sectionTitle: 'Điều 28. Điều kiện xét và công nhận tốt nghiệp',
    excerptBefore: 'Sinh viên được xét công nhận tốt nghiệp khi đáp ứng đồng thời các điều kiện: ',
    excerptHighlight:
      'tích lũy đủ học phần và tín chỉ chương trình đào tạo, điểm trung bình tích lũy toàn khóa đạt từ 2.00/4.00 và đạt chuẩn đầu ra ngoại ngữ bậc 3/6',
    excerptAfter: '; hoàn thành chứng chỉ GDQP–AN, GDTC và không đang trong thời gian kỷ luật mức đình chỉ.',
    legalStatusLabel: 'Còn hiệu lực',
  },
  {
    id: 'nang-luong',
    question: 'Điều kiện xét nâng bậc lương trước thời hạn gồm những gì?',
    answerLead:
      'Viên chức đạt thành tích xuất sắc trong thực hiện nhiệm vụ được xét nâng lương trước thời hạn từ 6 đến 12 tháng, không áp dụng hai lần liên tiếp trong cùng một ngạch.',
    answerDetail:
      'Hội đồng Lương tổ chức xét duyệt định kỳ hai đợt mỗi năm vào tháng 5 và tháng 11 trên cơ sở hồ sơ minh chứng hợp lệ.',
    pageLabel: 'Tr.06',
    documentCode: '305/QĐ-TCHC',
    documentTitle: 'Quy chế xét nâng bậc lương định kỳ và trước hạn',
    sectionTitle: 'Điều 9. Tiêu chuẩn nâng lương trước thời hạn',
    excerptBefore: 'Viên chức lập thành tích xuất sắc cấp Bộ, chủ trì công bố quốc tế hoặc sáng kiến chuyển đổi số ',
    excerptHighlight:
      'được xét nâng một bậc lương trước thời hạn 06, 09 hoặc 12 tháng; không thực hiện hai lần liên tiếp trong cùng ngạch',
    excerptAfter: '. Thời điểm xét duyệt định kỳ vào tháng 5 và tháng 11 hàng năm.',
    legalStatusLabel: 'Còn hiệu lực',
  },
  {
    id: 'chuyen-doi-so',
    question: 'Kế hoạch chuyển đổi số đặt mục tiêu số hóa nào tới năm 2027?',
    answerLead:
      'Đến cuối năm 2027, 100% văn bản quy định nội bộ được số hóa, nhận diện chữ OCR tiếng Việt và đưa vào kho tri thức phục vụ tra cứu tập trung.',
    answerDetail:
      'Tài liệu giấy yêu cầu quét màu tối thiểu 300 DPI định dạng PDF/A trước khi lập chỉ mục tìm kiếm ngữ nghĩa.',
    pageLabel: 'Tr.04',
    documentCode: '115/KH-ĐHCNTT',
    documentTitle: 'Kế hoạch chuyển đổi số giai đoạn 2025–2030',
    sectionTitle: 'Mục II. Chỉ tiêu số hóa và lưu trữ điện tử',
    excerptBefore: 'Đến hết năm 2027 phấn đấu hoàn thành: ',
    excerptHighlight:
      '100% văn bản quy định, quyết định và thông báo nội bộ được số hóa, nhận diện OCR và lưu trữ trên hệ thống quản lý tri thức thông minh',
    excerptAfter: ', phục vụ tra cứu văn phòng không giấy và ký số tập trung.',
    legalStatusLabel: 'Còn hiệu lực',
  },
];

export interface LandingFeatureItem {
  id: string;
  icon: 'chat' | 'search' | 'ocr' | 'compare' | 'folders' | 'analytics';
  title: string;
  description: string;
  featured?: boolean;
}

export const LANDING_FEATURES: LandingFeatureItem[] = [
  {
    id: 'grounded-qa',
    icon: 'chat',
    title: 'Hỏi đáp có dẫn nguồn',
    description: 'Trả lời bằng tiếng Việt kèm tên văn bản, số trang và đoạn trích gốc.',
    featured: true,
  },
  {
    id: 'semantic-search',
    icon: 'search',
    title: 'Tìm kiếm theo ý nghĩa',
    description: 'Hiểu ngữ cảnh câu hỏi, không chỉ khớp cứng từng từ khóa riêng lẻ.',
  },
  {
    id: 'ocr-formats',
    icon: 'ocr',
    title: 'Đọc PDF, Word, Excel và bản scan',
    description: 'Tự động trích xuất văn bản và nhận diện chữ tiếng Việt từ tài liệu scan.',
  },
  {
    id: 'compare-clauses',
    icon: 'compare',
    title: 'So sánh hai văn bản',
    description: 'Chỉ rõ từng điều khoản giữ nguyên, sửa đổi hoặc bổ sung giữa hai phiên bản.',
  },
  {
    id: 'structured-repos',
    icon: 'folders',
    title: 'Kho tài liệu phân quyền rõ ràng',
    description: 'Sắp xếp hồ sơ theo kho, thư mục, chủ đề và cấp độ truy cập từng đơn vị.',
  },
  {
    id: 'admin-audit',
    icon: 'analytics',
    title: 'Thống kê và nhật ký tra cứu',
    description: 'Theo dõi hoạt động tra cứu, hàng đợi xử lý và độ chuẩn câu trả lời cho quản trị viên.',
  },
];

export interface RoleShowcaseItem {
  id: 'admin' | 'editor' | 'member' | 'guest';
  label: string;
  sealLabel: string;
  summary: string;
  capabilities: string[];
  workspaceTitle: string;
  menuSample: string[];
}

export const ROLE_SHOWCASES: RoleShowcaseItem[] = [
  {
    id: 'admin',
    label: 'Quản trị viên',
    sealLabel: 'Quản trị',
    summary: 'Giám sát toàn bộ kho tri thức, người dùng, phân quyền và chất lượng trả lời AI.',
    capabilities: [
      'Theo dõi hàng đợi OCR, tài liệu lỗi và cảnh báo dung lượng hệ thống.',
      'Quản lý tài khoản, duyệt người dùng mới và cấu hình phân quyền theo kho.',
      'Xem nhật ký truy vết, thống kê sử dụng và chạy kiểm tra độ chuẩn AI.',
    ],
    workspaceTitle: 'Bảng điều khiển vận hành',
    menuSample: ['Bảng điều khiển', 'Kho hồ sơ', 'Người dùng', 'Phân quyền', 'Nhật ký', 'Kiểm tra AI', 'Cài đặt'],
  },
  {
    id: 'editor',
    label: 'Biên tập viên',
    sealLabel: 'Biên tập',
    summary: 'Quản lý vòng đời văn bản trong các kho được giao từ lúc tải lên đến khi hết hiệu lực.',
    capabilities: [
      'Tải tài liệu PDF, Word, Excel, bản scan lên kho và tổ chức theo thư mục.',
      'Cập nhật phiên bản mới, so sánh điều khoản thay đổi và gắn nhãn chủ đề.',
      'Hiệu đính kết quả nhận diện OCR và rà soát văn bản sắp hết hiệu lực.',
    ],
    workspaceTitle: 'Công việc của tôi',
    menuSample: ['Công việc', 'Kho phụ trách', 'Hàng đợi OCR', 'So sánh & Nhãn', 'Hỏi đáp', 'Sổ tay'],
  },
  {
    id: 'member',
    label: 'Thành viên',
    sealLabel: 'Thành viên',
    summary: 'Tra cứu nhanh quy định nội bộ và lưu giữ trích dẫn phục vụ công việc hàng ngày.',
    capabilities: [
      'Đặt câu hỏi trực tiếp bằng tiếng Việt và đối chiếu ngay tới từng trang văn bản.',
      'Tìm kiếm thông minh và duyệt kho tài liệu được cấp quyền theo đơn vị.',
      'Ghim các đoạn trả lời có dẫn nguồn vào Sổ tay cá nhân để tổng hợp báo cáo.',
    ],
    workspaceTitle: 'Thư viện thành viên',
    menuSample: ['Trang chủ', 'Hỏi đáp', 'Tìm kiếm', 'Kho tài liệu', 'Sổ tay của tôi'],
  },
  {
    id: 'guest',
    label: 'Khách',
    sealLabel: 'Khách',
    summary: 'Không gian chỉ đọc tối giản dành cho người xem văn bản công bố công khai.',
    capabilities: [
      'Tìm kiếm và đọc trực tiếp các văn bản công khai mà không cần tạo tài khoản.',
      'Trải nghiệm hỏi đáp AI có dẫn nguồn trong hạn mức 5 câu hỏi mỗi ngày.',
      'Dễ dàng chuyển sang đăng nhập tổ chức khi cần mở khóa Sổ tay và kho nội bộ.',
    ],
    workspaceTitle: 'Cổng tra cứu công khai',
    menuSample: ['Trang chủ', 'Hỏi đáp', 'Tìm kiếm'],
  },
];

export interface UseCaseScenario {
  id: string;
  sector: string;
  scope: string;
  question: string;
  answer: string;
  citation: string;
}

export const USE_CASE_SCENARIOS: UseCaseScenario[] = [
  {
    id: 'school',
    sector: 'Nhà trường',
    scope: 'Quy chế đào tạo, tuyển sinh, học bổng',
    question: 'Hạng tốt nghiệp Xuất sắc bị hạ bậc trong trường hợp nào?',
    answer:
      'Hạng Xuất sắc hoặc Giỏi bị hạ một bậc nếu tổng tín chỉ học lại vượt quá 5% khối lượng chương trình đào tạo hoặc bị kỷ luật từ mức cảnh cáo trở lên.',
    citation: '1240/QĐ-ĐHCNTT · Tr.14',
  },
  {
    id: 'agency',
    sector: 'Cơ quan hành chính',
    scope: 'Quyết định, công văn, hướng dẫn lưu trữ',
    question: 'Văn bản giấy cần chuẩn quét nào trước khi lưu trữ điện tử?',
    answer:
      'Tài liệu giấy phải được quét màu ở độ phân giải tối thiểu 300 DPI, định dạng PDF/A và căn thẳng trang để bộ máy OCR tiếng Việt nhận diện chính xác.',
    citation: '665/QĐ-HCQT · Tr.05',
  },
  {
    id: 'enterprise',
    sector: 'Doanh nghiệp',
    scope: 'Quy định nhân sự, hợp đồng, chế độ đãi ngộ',
    question: 'Hội đồng xét nâng bậc lương họp định kỳ vào thời điểm nào?',
    answer:
      'Hội đồng Lương xét duyệt hai đợt mỗi năm vào tháng 5 và tháng 11; đơn vị gửi danh sách và minh chứng thành tích trước ngày 15 của tháng trước đợt xét.',
    citation: '305/QĐ-TCHC · Tr.07',
  },
];

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const LANDING_FAQS: FaqItem[] = [
  {
    id: 'formats',
    question: 'Hệ thống hỗ trợ những định dạng tài liệu nào?',
    answer:
      'AI Knowledge Hub hỗ trợ 4 định dạng phổ biến trong văn phòng: PDF (cả PDF văn bản và PDF ảnh scan), Word (.docx), Excel (.xlsx) và văn bản thuần (.txt).',
  },
  {
    id: 'ocr-scan',
    question: 'Có đọc được tài liệu scan hoặc văn bản đóng dấu giấy không?',
    answer:
      'Có. Tài liệu scan đi qua bước nhận diện chữ tiếng Việt (OCR) tự động, sau đó biên tập viên có thể đối chiếu trực tiếp ảnh trang scan với văn bản tách được để hiệu đính trước khi lập chỉ mục.',
  },
  {
    id: 'security',
    question: 'Dữ liệu tài liệu tải lên có được bảo mật theo tổ chức không?',
    answer:
      'Mỗi kho tài liệu đều gắn cấp độ truy cập rõ ràng (công khai, nội bộ đơn vị, hạn chế hoặc mật) và mọi truy vấn đều được ghi nhật ký kiểm toán phục vụ quản trị viên.',
  },
  {
    id: 'no-hallucination',
    question: 'AI có tự bịa thông tin khi kho tài liệu không có nội dung đó không?',
    answer:
      'Không. Khi không tìm thấy đoạn văn bản đủ căn cứ trong phạm vi được cấp quyền, hệ thống chủ động từ chối trả lời, nêu rõ lý do và gợi ý tài liệu cần bổ sung.',
  },
  {
    id: 'who-sees',
    question: 'Ai được xem tài liệu của tôi sau khi tải lên?',
    answer:
      'Chỉ những tài khoản thuộc nhóm vai trò và đơn vị được phân quyền trên kho hoặc thư mục đó mới thấy tài liệu khi duyệt kho, tìm kiếm hay hỏi đáp AI.',
  },
];
