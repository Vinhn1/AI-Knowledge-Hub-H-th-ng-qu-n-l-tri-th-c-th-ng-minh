# AI Knowledge Hub – Hệ thống quản lý tri thức thông minh

**AI Knowledge Hub** (*Xây dựng website quản lý, tra cứu và khai thác tài liệu thông minh ứng dụng trí tuệ nhân tạo*) là ứng dụng web quản trị, tra cứu và khai thác tri thức thông minh cho tổ chức và doanh nghiệp Việt Nam:

> **"Trợ lý tri thức có chứng cứ cho tổ chức Việt Nam — mọi câu trả lời đều kiểm chứng được tới từng trang, từng đoạn và đúng tình trạng hiệu lực văn bản."**

Tài liệu nghiên cứu thị trường (16 sản phẩm đối chiếu) và định vị bản sắc thương hiệu được lưu tại:
- [`docs/RESEARCH.md`](./docs/RESEARCH.md) — Phân tích 16 nền tảng quốc tế & Việt Nam, 7 insight cốt lõi và khoảng trống thị trường.
- [`docs/PRODUCT_VISION.md`](./docs/PRODUCT_VISION.md) — Tuyên ngôn định vị, hệ màu **Giấy Dó – Ngọc Bích – Ấn Son**, cặp font `Lora` + `Be Vietnam Pro` + `JetBrains Mono` và nguyên tắc thiết kế.

---

## 10 Điểm Khác Biệt Cốt Lõi (Flagship Capabilities)

1. **Chế độ Đọc Song Song Có Kiểm Chứng (`/chat`)**: Chia đôi màn hình — bên trái là câu trả lời AI có trích dẫn đánh số `[1]`, `[2]`, bên phải là khung xem tài liệu gốc tự động cuộn tới đúng trang và bôi vàng (`amber highlighter`) đúng đoạn trích. Rê chuột vào trích dẫn hiện ngay **Thẻ xem trước nhanh (Hover Preview Card)**.
2. **Thước đo Độ tin cậy & Cơ chế Từ chối Minh bạch (`/chat`)**: Mỗi câu trả lời có chỉ báo mức độ căn cứ (`Đầy đủ` / `Một phần` / `Không đủ căn cứ`) kèm điểm số %. Khi thiếu dữ liệu, AI từ chối trả lời thay vì suy diễn, giải thích lý do và gợi ý tài liệu cần bổ sung. Hỗ trợ bật tắt chế độ **"Chỉ hiển thị nội dung có nguồn"**.
3. **Quan hệ Văn bản Pháp quy Việt Nam (`/repositories`, `/search`, `/chat`)**: Theo dõi đầy đủ `Số hiệu`, `Cơ quan ban hành`, `Ngày hiệu lực`, `Tình trạng` (`Còn hiệu lực` / `Được sửa đổi` / `Hết hiệu lực`) và tab **Lược đồ văn bản** (Thay thế, Bị thay thế, Sửa đổi, Căn cứ pháp lý). Khi câu trả lời trích văn bản đã hết hiệu lực, hệ thống bật **cảnh báo đỏ Ấn Son** và nút nhảy nhanh sang văn bản thay thế.
4. **Sổ tay Tri thức (`/notebooks`)**: Gom nhóm văn bản theo đề án/nhiệm vụ, ghim câu trả lời AI & ghi chú, tổng hợp nhanh thành 5 định dạng (**Tóm tắt điều hành**, **Bộ FAQ**, **Sơ đồ tư duy**, **Bảng so sánh**, **Dòng thời gian**) và xuất trực tiếp ra báo cáo **Word (`.doc`)** hoặc **PDF in ấn (`.html`)**.
5. **Đồ thị Tri thức Trực quan (`/graph`)**: Bản đồ SVG tương tác kết nối các Cụm chủ đề (Concept Hub), Văn bản và Quan hệ pháp quy; bấm nút để làm nổi bật liên kết và lọc chéo kho tài liệu theo chủ đề (`/repositories?topic=...`).
6. **So sánh Điều khoản Thông minh (`/analysis`)**: So sánh theo từng `Điều / Khoản` giữa hai phiên bản văn bản, tự động phân loại mức độ ảnh hưởng (`Tác động cao` / `Trung bình` / `Thấp`) và giải thích hệ quả vận hành từ AI.
7. **Phòng Kiểm thử Chất lượng AI (`/eval-lab` — Bước 8 Đề tài)**: Bộ 10 câu hỏi chuẩn (*Golden Q&A Benchmark*) cho phép chạy kiểm thử trực tiếp trên các mô hình LLM/Embedding, đo lường 4 chỉ số: Độ chính xác ngữ nghĩa, Độ chính xác trích dẫn, Tỉ lệ từ chối đúng khi thiếu dữ liệu và Độ trễ trung bình.
8. **Pipeline 8 Bước Trực quan & Hiệu đính OCR Song song (`/processing`)**: Quan sát tiến trình xử lý 8 bước theo thời gian thực và kiểm tra đối chiếu **Ảnh trang Scan có khung bounding-box** đặt cạnh **Văn bản OCR tiếng Việt cho phép chỉnh sửa trực tiếp** để tái lập chỉ mục ngay lập tức.
9. **Trải nghiệm Cao cấp (`Ctrl+K`, Phím tắt, Hướng dẫn)**: Bảng lệnh nhanh `Ctrl+K` (hỏi AI, tìm văn bản theo số hiệu, điều hướng 10 không gian, tạo thư mục trực tiếp, đổi giao diện Giấy Dó / Đá Phiến), phím tắt toàn cục (`G+H/C/N/R/G/S/A/P/E`, `?`), câu hỏi gợi ý tiếp nối theo ngữ cảnh và hộp Hướng dẫn nhanh 3 bước.
10. **Bảo mật & Quản trị Minh bạch (`/repositories`, `/admin`)**: Hiển thị rõ mức truy cập (`Toàn tổ chức`, `Nội bộ`, `Hạn chế`, `Mật`), giải thích **"Tại sao tôi thấy / không thấy tài liệu này?"**, kiểm toán **Truy vết Câu hỏi AI → Nguồn tài liệu đã sử dụng** và phân quyền 4 vai trò RBAC (`Quản trị hệ thống`, `Quản trị tổ chức`, `Biên tập viên`, `Người xem`).

---

## Kiến trúc Mã nguồn & Tách lớp Dịch vụ

```text
src/
├── components/
│   ├── brand/          # BrandLogo (Biểu trưng dấu mộc AI·KH — AI Knowledge Hub)
│   ├── layout/         # AppLayout (Sidebar phân nhóm, Header, Phím tắt G+key)
│   ├── modals/         # CommandPalette, DocumentPreviewModal (Lược đồ văn bản),
│   │                   # UploadDocumentModal, AccessTransparencyModal, OnboardingModal, ShortcutsModal
│   └── ui/             # MarkdownRenderer (Hover Citation Card), EmptyState, ToastContainer
├── data/               # mockCoreData, mockDocumentsData (40 văn bản mẫu), mockEnhancedData
├── pages/              # 11 màn hình (Auth, Dashboard, Chat, Notebooks, Repositories,
│                       # KnowledgeGraph, Search, Analysis, Processing, EvalLab, Admin, Profile)
├── services/           # Lớp dịch vụ bất đồng bộ giả lập FastAPI — sẵn sàng thay bằng HTTP thật
├── store/              # Zustand store tập trung (useAppStore)
├── types/              # 10 thực thể CSDL gốc + mở rộng Pháp quy, Notebook, Graph, Eval
└── utils/              # knowledgeEngine.ts (thuật toán thuần) + knowledgeEngine.test.ts (unit tests)
```

---

## Hướng dẫn Thay thế Mock Services bằng Backend Thật (FastAPI + Qdrant + PostgreSQL + PaddleOCR)

Toàn bộ lệnh gọi dữ liệu được cô lập trong thư mục `src/services/`. Để kết nối Backend thật, tạo một HTTP client dùng chung (`src/services/apiClient.ts` gắn `Authorization: Bearer <JWT>`) và thay thế từng module theo bảng ánh xạ sau:

| Frontend Service | Endpoint FastAPI Đề xuất | Hạ tầng Backend tương ứng |
| :--- | :--- | :--- |
| `services/authService.ts` | `POST /api/v1/auth/login`, `/register`, `/refresh`, `PATCH /api/v1/users/me` | PostgreSQL (`NGUOI_DUNG`, `TO_CHUC`), JWT + RBAC middleware |
| `services/folderService.ts` | `GET/POST/PATCH/DELETE /api/v1/repositories`, `/api/v1/folders` | PostgreSQL (`KHO_TAI_LIEU`, `THU_MUC`, `PHAN_QUYEN`) |
| `services/documentService.ts` | `POST /api/v1/documents/upload`, `GET /api/v1/documents/{id}/ocr-blocks`, `PATCH /api/v1/documents/{id}/ocr-correction` | MinIO (lưu file gốc + ảnh trang scan), Celery/Redis Worker, **PaddleOCR Tiếng Việt**, PyMuPDF/python-docx |
| `services/searchService.ts` | `POST /api/v1/search` (`mode: keyword \| semantic \| hybrid`, `legalStatus`, `repositoryId`) | **Qdrant** (Dense Vector BGE-M3 + Sparse BM25 Hybrid Search) kết hợp bộ lọc quyền RBAC theo `user_id` / `role` |
| `services/chatService.ts` | `POST /api/v1/chat/ask` (Streaming SSE), `GET /api/v1/chat/conversations` | RAG Pipeline: Qdrant Retrieval + Reranker + LLM (GPT-4o / Qwen 2.5 72B Self-hosted) + Kiểm chứng Grounding & Cảnh báo văn bản hết hiệu lực + Ghi bảng `LICH_SU_TRA_CUU`, `NGUON_TRA_LOI` |
| `services/notebookService.ts` | `GET/POST /api/v1/notebooks`, `POST /api/v1/notebooks/{id}/synthesize` | PostgreSQL (`NOTEBOOKS`, `NOTEBOOK_NOTES`) + Prompt tổng hợp có ràng buộc nguồn |
| `services/evalService.ts` | `POST /api/v1/eval/run`, `GET /api/v1/eval/runs` | RAGAS / TruLens đánh giá tự động Faithfulness, Citation Precision, Refusal Accuracy |
| `services/adminService.ts` | `GET/POST /api/v1/admin/users`, `/permissions`, `/audit-queries`, `/settings` | PostgreSQL Audit Trail & cấu hình động LLM/Embedding/OCR |

---

## Phím tắt Toàn cục

- `Ctrl + K` / `⌘ + K`: Mở Bảng lệnh nhanh (hỏi AI, tìm số hiệu, tạo thư mục, chuyển trang)
- `?`: Mở bảng tra cứu phím tắt
- `G` rồi `H`: Trang chủ · `G` rồi `C`: Hỏi đáp kiểm chứng · `G` rồi `N`: Sổ tay tri thức
- `G` rồi `R`: Kho tài liệu · `G` rồi `G`: Đồ thị tri thức · `G` rồi `S`: Tìm kiếm thông minh
- `G` rồi `A`: So sánh điều khoản · `G` rồi `P`: Pipeline & OCR · `G` rồi `E`: Phòng kiểm thử AI · `G` rồi `M`: Quản trị

## Chạy Kiểm thử & Build

```bash
npm install
npx tsx --test src/utils/knowledgeEngine.test.ts
npm run lint
npm run build
```
