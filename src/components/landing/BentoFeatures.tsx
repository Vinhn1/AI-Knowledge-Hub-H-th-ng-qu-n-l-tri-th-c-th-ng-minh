import { useState } from 'react';
import {
  BarChart3,
  FileDiff,
  Lock,
  MessageSquareQuote,
  ScanText,
  Search,
  Shield,
  Unlock,
} from 'lucide-react';
import { useInView } from '../../hooks/useInView';

const CITATION_SNIPPETS = [
  {
    id: 1,
    code: '1240/QĐ-ĐHCNTT',
    page: 22,
    text: 'Hoàn thành đủ 125–150 tín chỉ, GPA toàn khóa đạt từ 2.00 trở lên.',
  },
  {
    id: 2,
    code: '418/TB-ĐT',
    page: 8,
    text: 'Chứng chỉ tiếng Anh tối thiểu Bậc 3/6 theo Khung năng lực 6 bậc.',
  },
];

const ROLE_LOCK_MATRIX: Record<string, { label: string; allowed: boolean[] }> = {
  admin: { label: 'Quản trị', allowed: [true, true, true] },
  editor: { label: 'Biên tập', allowed: [true, true, false] },
  member: { label: 'Thành viên', allowed: [true, true, false] },
  guest: { label: 'Khách', allowed: [true, false, false] },
};

const SAMPLE_PERM_DOCS = [
  'Quy chế đào tạo công khai',
  'Hướng dẫn quy trình nội bộ',
  'Biên bản Hội đồng lương',
];

export function BentoFeatures() {
  const [activeCit, setActiveCit] = useState<number>(1);
  const [selectedRoleKey, setSelectedRoleKey] = useState<string>('guest');
  const [statsRef, statsInView] = useInView<HTMLDivElement>({ once: true, threshold: 0.2 });

  const roleAccess = ROLE_LOCK_MATRIX[selectedRoleKey];

  return (
    <section
      id="tinh-nang"
      className="scroll-mt-20 py-16 sm:py-22 bg-[#F3ECDD] dark:bg-[#231E1A] border-b border-[#E4D9C3] dark:border-[#3D352E]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1F1D1A] dark:text-[#F3EBDD] leading-tight mb-10">
          Tính năng chính
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
          {/* Ô 1 LỚN (2x2): Hỏi đáp có dẫn nguồn */}
          <article className="md:col-span-7 md:row-span-2 rounded-2xl border border-[#E4D9C3] dark:border-[#483E36] bg-[#FFFDF8] dark:bg-[#352E28] p-6 flex flex-col justify-between gap-5 transition-all duration-200 hover:-translate-y-[2px] hover:shadow-[0_12px_28px_rgba(60,40,20,0.08)]">
            <div>
              <div className="flex items-center gap-2 text-[#A62A1E] dark:text-[#D4493A]">
                <MessageSquareQuote className="w-4 h-4" />
                <h3 className="font-display text-xl font-semibold text-[#1F1D1A] dark:text-[#F3EBDD]">
                  Hỏi đáp có dẫn nguồn
                </h3>
              </div>
              <p className="mt-1 text-[13.5px] text-[#5B564C] dark:text-[#B5AA9A]">
                Chạm vào trích dẫn để đối chiếu đúng đoạn văn gốc.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 flex-1">
              <div className="p-4 rounded-xl border border-[#E6DCC8] dark:border-[#463D35] bg-[#FAF6EC] dark:bg-[#2E2822] flex flex-col gap-3">
                <span className="text-[12px] font-medium text-[#6B6256] dark:text-[#B5AA9A]">
                  Câu trả lời
                </span>
                <p className="text-[13.5px] leading-relaxed text-[#1F1D1A] dark:text-[#EDE4D5] my-auto">
                  Sinh viên tốt nghiệp cần đủ{' '}
                  <span className={activeCit === 1 ? 'paper-highlight px-0.5 font-medium' : ''}>
                    125–150 tín chỉ, GPA ≥ 2.00
                  </span>{' '}
                  <button
                    type="button"
                    onMouseEnter={() => setActiveCit(1)}
                    onClick={() => setActiveCit(1)}
                    className={`inline-flex px-1.5 py-0.5 rounded border font-mono text-[10.5px] cursor-pointer transition-colors duration-150 ${
                      activeCit === 1
                        ? 'bg-[#A62A1E] border-[#A62A1E] text-[#FFFDF8]'
                        : 'border-[#A62A1E]/50 text-[#A62A1E] dark:text-[#E0685A]'
                    }`}
                  >
                    Tr. 22
                  </button>{' '}
                  và đạt{' '}
                  <span className={activeCit === 2 ? 'paper-highlight px-0.5 font-medium' : ''}>
                    chuẩn ngoại ngữ Bậc 3/6
                  </span>{' '}
                  <span className="whitespace-nowrap">
                    <button
                      type="button"
                      onMouseEnter={() => setActiveCit(2)}
                      onClick={() => setActiveCit(2)}
                      className={`inline-flex px-1.5 py-0.5 rounded border font-mono text-[10.5px] cursor-pointer transition-colors duration-150 ${
                        activeCit === 2
                          ? 'bg-[#A62A1E] border-[#A62A1E] text-[#FFFDF8]'
                          : 'border-[#A62A1E]/50 text-[#A62A1E] dark:text-[#E0685A]'
                      }`}
                    >
                      Tr. 8
                    </button>
                    .
                  </span>
                </p>
              </div>

              <div className="p-4 rounded-xl border border-[#E6DCC8] dark:border-[#463D35] bg-[#FAF6EC] dark:bg-[#2E2822] flex flex-col justify-between gap-2.5">
                <span className="text-[12px] font-medium text-[#6B6256] dark:text-[#B5AA9A]">
                  Đoạn gốc
                </span>
                <div className="space-y-2.5 flex-1 flex flex-col justify-center">
                  {CITATION_SNIPPETS.map((sn) => {
                    const isMatch = activeCit === sn.id;
                    return (
                      <div
                        key={sn.id}
                        onMouseEnter={() => setActiveCit(sn.id)}
                        onClick={() => setActiveCit(sn.id)}
                        className={`p-3 rounded-lg border text-[12.5px] transition-colors duration-150 cursor-pointer ${
                          isMatch
                            ? 'border-[#A62A1E]/65 bg-[#FFFDF8] dark:bg-[#352E28]'
                            : 'border-[#EAE0CC] dark:border-[#423931] bg-[#F5EFE1]/60 dark:bg-[#2A2420] opacity-70'
                        }`}
                      >
                        <span className="font-mono text-[11px] font-semibold text-[#A62A1E] dark:text-[#E0685A] block">
                          {sn.code} · Tr. {sn.page}
                        </span>
                        <p className="mt-1 text-[#1F1D1A] dark:text-[#EDE4D5] leading-snug">
                          <span className={isMatch ? 'paper-highlight px-0.5' : ''}>{sn.text}</span>
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </article>

          {/* Ô 2: Tìm theo ý nghĩa */}
          <article className="md:col-span-5 rounded-2xl border border-[#E4D9C3] dark:border-[#483E36] bg-[#FFFDF8] dark:bg-[#352E28] p-5 flex flex-col justify-between gap-4 transition-all duration-200 hover:-translate-y-[2px] hover:shadow-[0_12px_28px_rgba(60,40,20,0.08)]">
            <div>
              <div className="flex items-center gap-2 text-[#A62A1E] dark:text-[#D4493A]">
                <Search className="w-4 h-4" />
                <h3 className="font-display text-lg font-semibold text-[#1F1D1A] dark:text-[#F3EBDD]">
                  Tìm theo ý nghĩa
                </h3>
              </div>
              <p className="mt-1 text-[13px] text-[#5B564C] dark:text-[#B5AA9A]">
                Tìm đúng văn bản liên quan dù khác từ khóa.
              </p>
            </div>

            <div className="space-y-2 text-[12.5px]">
              <div className="px-3.5 py-2 rounded-lg bg-[#FAF6EC] dark:bg-[#2E2822] border border-[#E6DCC8] dark:border-[#443B33] text-[#5B564C] dark:text-[#C5BBA9]">
                Hỏi: <strong className="text-[#1F1D1A] dark:text-[#F3EBDD] font-medium">“nghỉ học tạm thời”</strong>
              </div>
              <div className="px-3.5 py-2 rounded-lg bg-[#F8E9E4] dark:bg-[#462420] border border-[#E6B8B0] dark:border-[#6B3730] text-[#1F1D1A] dark:text-[#F3EBDD] font-medium">
                → “Bảo lưu kết quả học tập”
              </div>
            </div>
          </article>

          {/* Ô 3: Đọc bản scan */}
          <article className="md:col-span-5 rounded-2xl border border-[#E4D9C3] dark:border-[#483E36] bg-[#FFFDF8] dark:bg-[#352E28] p-5 flex flex-col justify-between gap-4 transition-all duration-200 hover:-translate-y-[2px] hover:shadow-[0_12px_28px_rgba(60,40,20,0.08)]">
            <div>
              <div className="flex items-center gap-2 text-[#A62A1E] dark:text-[#D4493A]">
                <ScanText className="w-4 h-4" />
                <h3 className="font-display text-lg font-semibold text-[#1F1D1A] dark:text-[#F3EBDD]">
                  Đọc tài liệu scan
                </h3>
              </div>
              <p className="mt-1 text-[13px] text-[#5B564C] dark:text-[#B5AA9A]">
                Quét OCR tiếng Việt, giữ nguyên số trang.
              </p>
            </div>

            <div className="relative h-[78px] rounded-xl border border-[#E6DCC8] dark:border-[#463D35] bg-[#FAF6EC] dark:bg-[#2E2822] p-3.5 overflow-hidden">
              <p className="font-mono text-[11px] text-[#7A7164] dark:text-[#A49989]">512/QĐ-TCCB · Tr. 9</p>
              <p className="mt-1 text-[12.5px] text-[#1F1D1A] dark:text-[#EDE4D5] truncate">
                Điều 8. Xét nâng bậc lương trước thời hạn đối với viên chức…
              </p>
              <div
                aria-hidden="true"
                className="animate-ocr-scan-sm pointer-events-none absolute top-9 left-3 right-3 h-[2px] bg-[#A62A1E]/85 shadow-[0_0_8px_rgba(166,42,30,0.4)]"
              />
            </div>
          </article>

          {/* Ô 4: So sánh văn bản */}
          <article className="md:col-span-4 rounded-2xl border border-[#E4D9C3] dark:border-[#483E36] bg-[#FFFDF8] dark:bg-[#352E28] p-5 flex flex-col justify-between gap-4 transition-all duration-200 hover:-translate-y-[2px] hover:shadow-[0_12px_28px_rgba(60,40,20,0.08)]">
            <div>
              <div className="flex items-center gap-2 text-[#A62A1E] dark:text-[#D4493A]">
                <FileDiff className="w-4 h-4" />
                <h3 className="font-display text-lg font-semibold text-[#1F1D1A] dark:text-[#F3EBDD]">
                  So sánh văn bản
                </h3>
              </div>
              <p className="mt-1 text-[13px] text-[#5B564C] dark:text-[#B5AA9A]">
                Chỉ rõ phần thêm mới, lược bỏ và sửa đổi.
              </p>
            </div>

            <div className="space-y-1.5 text-[12px]">
              <div className="px-2.5 py-1.5 rounded-md bg-slateink-100/80 dark:bg-slateink-900/45 text-slateink-700 dark:text-slateink-300 border-l-2 border-slateink-600">
                + Bổ sung chứng chỉ tin học IC3
              </div>
              <div className="px-2.5 py-1.5 rounded-md bg-[#F8E9E4] dark:bg-[#462420] text-[#8E2117] dark:text-[#F09A90] border-l-2 border-[#A62A1E] line-through">
                − Yêu cầu GPA tối thiểu 1.80
              </div>
              <div className="px-2.5 py-1.5 rounded-md bg-umber-100/80 dark:bg-umber-900/40 text-umber-700 dark:text-umber-300 border-l-2 border-umber-600">
                ~ Cập nhật ngoại ngữ Bậc 3/6
              </div>
            </div>
          </article>

          {/* Ô 5: Phân quyền */}
          <article className="md:col-span-4 rounded-2xl border border-[#E4D9C3] dark:border-[#483E36] bg-[#FFFDF8] dark:bg-[#352E28] p-5 flex flex-col justify-between gap-4 transition-all duration-200 hover:-translate-y-[2px] hover:shadow-[0_12px_28px_rgba(60,40,20,0.08)]">
            <div>
              <div className="flex items-center gap-2 text-[#A62A1E] dark:text-[#D4493A]">
                <Shield className="w-4 h-4" />
                <h3 className="font-display text-lg font-semibold text-[#1F1D1A] dark:text-[#F3EBDD]">
                  Phân quyền theo kho
                </h3>
              </div>
              <p className="mt-1 text-[13px] text-[#5B564C] dark:text-[#B5AA9A]">
                AI chỉ tra cứu tài liệu trong phạm vi được cấp.
              </p>
            </div>

            <div className="space-y-2.5">
              <div className="flex flex-wrap gap-1.5">
                {Object.entries(ROLE_LOCK_MATRIX).map(([k, val]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setSelectedRoleKey(k)}
                    className={`px-2 py-0.5 rounded-md text-[11.5px] font-medium border transition-colors duration-150 cursor-pointer ${
                      selectedRoleKey === k
                        ? 'bg-[#A62A1E] text-[#FFFDF8] border-[#A62A1E]'
                        : 'border-[#DFD3BD] dark:border-[#4E443B] text-[#5B564C] dark:text-[#C5BBA9] hover:border-[#A62A1E]'
                    }`}
                  >
                    {val.label}
                  </button>
                ))}
              </div>

              <div className="space-y-1.5 text-[12px]">
                {SAMPLE_PERM_DOCS.map((name, idx) => {
                  const canSee = roleAccess.allowed[idx];
                  return (
                    <div
                      key={name}
                      className={`px-2.5 py-1.5 rounded-md border flex items-center justify-between gap-2 transition-colors duration-150 ${
                        canSee
                          ? 'bg-[#FAF6EC] dark:bg-[#2E2822] border-[#E6DCC8] dark:border-[#443B33] text-[#1F1D1A] dark:text-[#EDE4D5]'
                          : 'bg-[#F3ECDD]/60 dark:bg-[#2A2420] border-dashed border-[#D8CCB4] dark:border-[#3D352E] text-[#8E8476]'
                      }`}
                    >
                      <span className="truncate">{name}</span>
                      {canSee ? (
                        <Unlock className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                      ) : (
                        <Lock className="w-3.5 h-3.5 text-[#A62A1E] dark:text-[#D4493A] shrink-0" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </article>

          {/* Ô 6: Thống kê */}
          <article
            ref={statsRef}
            className="md:col-span-4 rounded-2xl border border-[#E4D9C3] dark:border-[#483E36] bg-[#FFFDF8] dark:bg-[#352E28] p-5 flex flex-col justify-between gap-4 transition-all duration-200 hover:-translate-y-[2px] hover:shadow-[0_12px_28px_rgba(60,40,20,0.08)]"
          >
            <div>
              <div className="flex items-center gap-2 text-[#A62A1E] dark:text-[#D4493A]">
                <BarChart3 className="w-4 h-4" />
                <h3 className="font-display text-lg font-semibold text-[#1F1D1A] dark:text-[#F3EBDD]">
                  Thống kê và xử lý
                </h3>
              </div>
              <p className="mt-1 text-[13px] text-[#5B564C] dark:text-[#B5AA9A]">
                Theo dõi số lượng tài liệu và trạng thái đọc.
              </p>
            </div>

            <div className="h-[112px] flex items-end gap-2.5 pt-3 border-t border-[#EAE0CC] dark:border-[#423931]">
              {[
                { label: 'Đào tạo', scale: 0.9 },
                { label: 'Nhân sự', scale: 0.65 },
                { label: 'KHCN', scale: 0.78 },
                { label: 'Hành chính', scale: 0.54 },
              ].map((bar) => (
                <div key={bar.label} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                  <div className="w-full flex-1 flex items-end">
                    <div
                      className="w-full h-full rounded-t-md bg-[#A62A1E]/85 dark:bg-[#D4493A]/85 origin-bottom transition-transform duration-500 ease-out"
                      style={{ transform: `scaleY(${statsInView ? bar.scale : 0.08})` }}
                    />
                  </div>
                  <span className="text-[11px] text-[#5B564C] dark:text-[#B5AA9A] truncate max-w-full">
                    {bar.label}
                  </span>
                </div>
              ))}
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
