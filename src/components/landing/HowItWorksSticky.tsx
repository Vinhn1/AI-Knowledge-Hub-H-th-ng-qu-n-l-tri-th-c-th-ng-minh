import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  FileSpreadsheet,
  FileText,
  FolderUp,
  Layers,
  MessageSquareQuote,
  ScanLine,
  ShieldCheck,
} from 'lucide-react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface WorkflowStep {
  num: string;
  title: string;
  desc: string;
  caption: string;
  icon: typeof FolderUp;
}

const STEPS: WorkflowStep[] = [
  {
    num: '01',
    title: 'Tải tài liệu lên',
    desc: 'Thả PDF, Word, Excel hoặc bản scan.',
    caption: 'Tiếp nhận tệp vào kho lưu trữ',
    icon: FolderUp,
  },
  {
    num: '02',
    title: 'Đọc chữ tự động',
    desc: 'Quét OCR tiếng Việt, giữ số trang.',
    caption: 'Nhận diện chữ và bảo toàn trang gốc',
    icon: ScanLine,
  },
  {
    num: '03',
    title: 'Lập chỉ mục nghĩa',
    desc: 'Chia nhỏ điều khoản để tìm đúng ý.',
    caption: 'Phân đoạn tri thức theo chủ đề',
    icon: Layers,
  },
  {
    num: '04',
    title: 'Hỏi và kiểm chứng',
    desc: 'Nhận câu trả lời kèm trang gốc.',
    caption: 'Tổng hợp câu trả lời có dẫn nguồn',
    icon: MessageSquareQuote,
  },
];

function StepVisual({ activeIdx, reducedMotion }: { activeIdx: number; reducedMotion: boolean }) {
  return (
    <div className="rounded-2xl border border-[#E4D9C3] dark:border-[#4A4037] bg-[#FFFDF8] dark:bg-[#352E28] shadow-[0_12px_32px_rgba(60,40,20,0.08)] dark:shadow-[0_12px_30px_rgba(0,0,0,0.28)] overflow-hidden">
      <div className="px-5 py-3 border-b border-[#EDE4D2] dark:border-[#443B33] bg-[#F8F3E8] dark:bg-[#2E2822] flex items-center justify-between gap-2">
        <span className="text-[12.5px] font-medium text-[#4D463C] dark:text-[#DDD3C3]">
          {STEPS[activeIdx].caption}
        </span>
        <span className="text-[12px] text-[#7D7466] dark:text-[#A49989]">Minh họa</span>
      </div>

      <div className="p-6 sm:p-7 min-h-[296px] flex items-center justify-center">
        <AnimatePresence mode="wait">
          {activeIdx === 0 && (
            <motion.div
              key="step-0"
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: reducedMotion ? 0.15 : 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="w-full space-y-4"
            >
              <div className="rounded-xl border-2 border-dashed border-[#A62A1E]/35 dark:border-[#D4493A]/40 bg-[#F8E9E4]/45 dark:bg-[#422520]/40 p-5 text-center space-y-1.5">
                <FolderUp className="w-7 h-7 mx-auto text-[#A62A1E] dark:text-[#D4493A]" />
                <p className="text-[13.5px] font-semibold text-[#1F1D1A] dark:text-[#F3EBDD]">
                  Thả tệp vào kho “Đào tạo”
                </p>
                <p className="text-[12px] text-[#6B6256] dark:text-[#B5AA9A]">
                  Hỗ trợ tải nhiều tệp cùng lúc
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                {[
                  { name: 'Quy_che_DT.pdf', tag: 'PDF', icon: FileText },
                  { name: 'Dinh_muc_NCKH.docx', tag: 'DOCX', icon: FileText },
                  { name: 'Bang_chi_tieu.xlsx', tag: 'XLSX', icon: FileSpreadsheet },
                ].map((f) => {
                  const Icon = f.icon;
                  return (
                    <div
                      key={f.name}
                      className="p-3 rounded-xl border border-[#E6DCC8] dark:border-[#463D35] bg-[#FAF6EC] dark:bg-[#2E2822] space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <Icon className="w-4 h-4 text-[#A62A1E] dark:text-[#D4493A]" />
                        <span className="text-[11px] font-medium text-[#6B6256] dark:text-[#B5AA9A]">
                          {f.tag}
                        </span>
                      </div>
                      <p className="text-[12px] font-medium text-[#1F1D1A] dark:text-[#F3EBDD] truncate">
                        {f.name}
                      </p>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {activeIdx === 1 && (
            <motion.div
              key="step-1"
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: reducedMotion ? 0.15 : 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="w-full grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch"
            >
              <div className="relative rounded-xl border border-[#E6DCC8] dark:border-[#463D35] bg-[#FAF6EC] dark:bg-[#2E2822] p-4 overflow-hidden min-h-[200px]">
                <div className="flex items-center justify-between text-[11.5px] text-[#6B6256] dark:text-[#B5AA9A] pb-2 border-b border-[#EAE0CC] dark:border-[#423931]">
                  <span className="font-mono">Tr. 22</span>
                  <span className="font-medium text-[#A62A1E] dark:text-[#D4493A]">Đang quét OCR</span>
                </div>
                <div className="mt-3 space-y-2 text-[12px] text-[#3F3A33] dark:text-[#D9CEBC] leading-relaxed">
                  <p className="font-semibold text-[#1F1D1A] dark:text-[#F3EBDD]">
                    Điều 24. Công nhận tốt nghiệp
                  </p>
                  <p>1. Tích lũy đủ 125–150 tín chỉ theo chương trình đào tạo.</p>
                  <p>2. Điểm trung bình tích lũy toàn khóa đạt từ 2,00 trở lên.</p>
                </div>
                <div
                  aria-hidden="true"
                  className="animate-ocr-scan pointer-events-none absolute top-4 left-3 right-3 h-[2px] bg-[#A62A1E] shadow-[0_0_10px_2px_rgba(166,42,30,0.45)]"
                />
              </div>

              <div className="rounded-xl border border-[#E6DCC8] dark:border-[#463D35] bg-[#FFFDF8] dark:bg-[#2A2420] p-4 flex flex-col justify-between space-y-3">
                <span className="text-[12px] font-medium text-[#6B6256] dark:text-[#B5AA9A]">
                  Đoạn trích đã nhận diện
                </span>
                <div className="space-y-2 text-[12px]">
                  <div className="p-2.5 rounded-lg bg-[#FAF6EC] dark:bg-[#352E28] border border-[#EAE0CC] dark:border-[#443B33]">
                    <span className="font-mono text-[11px] text-[#A62A1E] dark:text-[#D4493A]">Tr. 22</span>
                    <p className="text-[#1F1D1A] dark:text-[#F3EBDD] mt-0.5">Điều kiện xét tốt nghiệp</p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#FAF6EC] dark:bg-[#352E28] border border-[#EAE0CC] dark:border-[#443B33]">
                    <span className="font-mono text-[11px] text-[#A62A1E] dark:text-[#D4493A]">Tr. 23</span>
                    <p className="text-[#1F1D1A] dark:text-[#F3EBDD] mt-0.5">Chuẩn ngoại ngữ Bậc 3/6</p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeIdx === 2 && (
            <motion.div
              key="step-2"
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: reducedMotion ? 0.15 : 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="w-full grid grid-cols-2 gap-3"
            >
              {[
                { group: 'Đào tạo', items: ['Xét tốt nghiệp', 'Bảo lưu kết quả'] },
                { group: 'Nhân sự', items: ['Nâng bậc lương', 'Đánh giá viên chức'] },
                { group: 'Khoa học', items: ['Định mức NCKH', 'Nghiệm thu đề tài'] },
                { group: 'Hành chính', items: ['Thể thức văn bản', 'Lưu trữ hồ sơ'] },
              ].map((cluster) => (
                <div
                  key={cluster.group}
                  className="p-3.5 rounded-xl border border-[#E6DCC8] dark:border-[#463D35] bg-[#FAF6EC] dark:bg-[#2E2822] space-y-2"
                >
                  <p className="text-[12.5px] font-semibold text-[#1F1D1A] dark:text-[#F3EBDD]">
                    {cluster.group}
                  </p>
                  <div className="space-y-1">
                    {cluster.items.map((item) => (
                      <div
                        key={item}
                        className="flex items-center gap-1.5 text-[12px] text-[#5B564C] dark:text-[#C5BBA9]"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-[#A62A1E] dark:bg-[#D4493A] shrink-0" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </motion.div>
          )}

          {activeIdx === 3 && (
            <motion.div
              key="step-3"
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: reducedMotion ? 0.15 : 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="w-full space-y-3.5"
            >
              <div className="p-3.5 rounded-xl bg-[#F5EFE1] dark:bg-[#2A2420] border border-[#E6DCC8] dark:border-[#443B33] text-[13.5px] font-medium text-[#1F1D1A] dark:text-[#F3EBDD]">
                “Điều kiện xét tốt nghiệp đại học gồm những gì?”
              </div>

              <div className="p-4 rounded-xl border border-[#E6DCC8] dark:border-[#463D35] bg-[#FAF6EC] dark:bg-[#2E2822] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12px] text-[#6B6256] dark:text-[#B5AA9A]">Câu trả lời</span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[4px] border border-[#A62A1E]/80 text-[#A62A1E] dark:text-[#E0685A] bg-[#F8E9E4] dark:bg-[#462420] text-[10.5px] font-bold">
                    <ShieldCheck className="w-3 h-3" />
                    <span>ĐÃ XÁC THỰC</span>
                  </span>
                </div>

                <p className="text-[13.5px] leading-relaxed text-[#1F1D1A] dark:text-[#EDE4D5]">
                  Cần tích lũy đủ{' '}
                  <mark className="paper-highlight px-0.5 text-inherit font-medium">
                    125–150 tín chỉ, GPA ≥ 2.00
                  </mark>{' '}
                  và chuẩn ngoại ngữ Bậc 3/6.
                </p>

                <div className="flex flex-wrap gap-2 text-[11.5px] font-mono">
                  <span className="px-2 py-0.5 rounded-md border border-[#DFD3BD] dark:border-[#4E443B] bg-[#FFFDF8] dark:bg-[#352E28] text-[#A62A1E] dark:text-[#E0685A]">
                    1240/QĐ-ĐHCNTT · Tr. 22
                  </span>
                  <span className="px-2 py-0.5 rounded-md border border-[#DFD3BD] dark:border-[#4E443B] bg-[#FFFDF8] dark:bg-[#352E28] text-[#A62A1E] dark:text-[#E0685A]">
                    418/TB-ĐT · Tr. 8
                  </span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export function HowItWorksSticky() {
  const reducedMotion = useReducedMotion();
  const [activeIdx, setActiveIdx] = useState(0);
  const stepRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    if (typeof window === 'undefined' || window.innerWidth < 1024 || window.innerHeight < 760) return;
    if (typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idxAttr = entry.target.getAttribute('data-step-idx');
            if (idxAttr !== null) setActiveIdx(Number(idxAttr));
          }
        });
      },
      { rootMargin: '-32% 0px -48% 0px', threshold: 0.15 }
    );

    stepRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const progressScale = (activeIdx + 1) / STEPS.length;

  return (
    <section
      id="cach-hoat-dong"
      className="scroll-mt-20 py-16 sm:py-22 bg-[#F3ECDD] dark:bg-[#231E1A] border-b border-[#E4D9C3] dark:border-[#3D352E]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1F1D1A] dark:text-[#F3EBDD] leading-tight mb-10">
          Cách hệ thống hoạt động
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Cột trái: 4 bước kèm thanh tiến trình dọc transform: scaleY */}
          <div className="lg:col-span-5 relative pl-6">
            <div
              aria-hidden="true"
              className="absolute left-1.5 top-2 bottom-2 w-[2px] bg-[#DFD4BE] dark:bg-[#3F3730] rounded-full overflow-hidden"
            >
              <div
                className="w-full h-full bg-[#A62A1E] dark:bg-[#D4493A] origin-top transition-transform duration-300 ease-out"
                style={{ transform: `scaleY(${progressScale})` }}
              />
            </div>

            <div className="space-y-3">
              {STEPS.map((step, idx) => {
                const Icon = step.icon;
                const isActive = activeIdx === idx;
                return (
                  <button
                    key={step.num}
                    ref={(el) => {
                      stepRefs.current[idx] = el;
                    }}
                    data-step-idx={idx}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    aria-current={isActive ? 'step' : undefined}
                    className={`w-full text-left p-4 rounded-xl border transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A62A1E] ${
                      isActive
                        ? 'bg-[#FFFDF8] dark:bg-[#352E28] border-[#A62A1E]/60 dark:border-[#D4493A]/60 shadow-[0_6px_18px_rgba(60,40,20,0.06)]'
                        : 'bg-[#FBF8F1]/60 dark:bg-[#2A2420]/60 border-[#E4D9C3] dark:border-[#3D352E] hover:border-[#CBBFA5] opacity-85 hover:opacity-100'
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <span
                        className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-colors duration-200 ${
                          isActive
                            ? 'bg-[#A62A1E] dark:bg-[#D4493A] text-[#FFFDF8]'
                            : 'bg-[#EDE4D2] dark:bg-[#3B332C] text-[#5B564C] dark:text-[#C5BBA9]'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </span>
                      <div className="min-w-0">
                        <h3 className="text-[15.5px] font-semibold text-[#1F1D1A] dark:text-[#F3EBDD] leading-snug">
                          {step.title}
                        </h3>
                        <p className="mt-0.5 text-[13px] text-[#5B564C] dark:text-[#B5AA9A] leading-snug">
                          {step.desc}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Cột phải: Sticky chỉ bật khi desktop cao >= 760px */}
          <div className="lg:col-span-7 lg:sticky lg:top-24 [@media(max-height:760px)]:static">
            <StepVisual activeIdx={activeIdx} reducedMotion={reducedMotion} />
          </div>
        </div>
      </div>
    </section>
  );
}
