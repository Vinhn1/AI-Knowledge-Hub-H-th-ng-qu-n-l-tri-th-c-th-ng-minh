import { useEffect, useState } from 'react';
import { Clock, FileText, FileWarning, Search, ShieldCheck } from 'lucide-react';
import { useInView } from '../../hooks/useInView';
import { useReducedMotion } from '../../hooks/useReducedMotion';

const MANUAL_FILES = [
  { name: 'Quy_che_DT_2022_cu.pdf', note: 'Ctrl+F “bảo lưu”: không thấy (bản scan)' },
  { name: 'Sua_doi_2024_final_v3.docx', note: 'Chuyển hướng sang phụ lục công văn 418' },
  { name: 'Thong_bao_418_scan.pdf', note: 'Đang lật tìm thủ công từng trang ảnh…' },
];

export function CompareSlider() {
  const reducedMotion = useReducedMotion();
  const [sectionRef, inView] = useInView<HTMLElement>({ once: false, threshold: 0.2 });
  const [focusMode, setFocusMode] = useState<'manual' | 'ai'>('ai');
  const [activeFileIdx, setActiveFileIdx] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(142);

  useEffect(() => {
    if (reducedMotion || !inView) return;
    const t = window.setInterval(() => {
      setActiveFileIdx((prev) => (prev + 1) % MANUAL_FILES.length);
      setElapsedSec((prev) => (prev >= 180 ? 120 : prev + 1));
    }, 1500);
    return () => window.clearInterval(t);
  }, [reducedMotion, inView]);

  const mins = String(Math.floor(elapsedSec / 60)).padStart(2, '0');
  const secs = String(elapsedSec % 60).padStart(2, '0');

  return (
    <section
      ref={sectionRef}
      className="py-16 sm:py-22 bg-[#FBF8F1] dark:bg-[#2A2420] border-b border-[#E4D9C3] dark:border-[#3D352E]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-9">
          <div className="flex items-baseline gap-3 flex-wrap">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1F1D1A] dark:text-[#F3EBDD] leading-tight">
              Tìm thủ công vs. Hỏi AI
            </h2>
            <span className="text-[12.5px] text-[#7A7164] dark:text-[#A49989]">Minh họa</span>
          </div>

          {/* Công tắc 2 trạng thái */}
          <div
            role="tablist"
            aria-label="Chọn cách tra cứu để đối chiếu"
            className="inline-flex items-center p-1 rounded-xl border border-[#E4D9C3] dark:border-[#483E36] bg-[#F3ECDD] dark:bg-[#352E28] self-start"
          >
            <button
              type="button"
              role="tab"
              aria-selected={focusMode === 'manual'}
              data-testid="compare-toggle-manual"
              onClick={() => setFocusMode('manual')}
              className={`px-4 py-2 rounded-lg text-[13px] font-medium transition-all duration-200 cursor-pointer ${
                focusMode === 'manual'
                  ? 'bg-[#FFFDF8] dark:bg-[#2A2420] text-[#1F1D1A] dark:text-[#F3EBDD] shadow-sm'
                  : 'text-[#5B564C] dark:text-[#B5AA9A] hover:text-[#1F1D1A] dark:hover:text-[#F3EBDD]'
              }`}
            >
              Thủ công
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={focusMode === 'ai'}
              data-testid="compare-toggle-ai"
              onClick={() => setFocusMode('ai')}
              className={`px-4 py-2 rounded-lg text-[13px] font-medium transition-all duration-200 cursor-pointer ${
                focusMode === 'ai'
                  ? 'bg-[#A62A1E] dark:bg-[#D4493A] text-[#FFFDF8] shadow-sm'
                  : 'text-[#5B564C] dark:text-[#B5AA9A] hover:text-[#1F1D1A] dark:hover:text-[#F3EBDD]'
              }`}
            >
              Hỏi AI
            </button>
          </div>
        </div>

        {/* Hai thẻ ngang hàng bằng kích thước, không chồng chéo */}
        <div
          data-testid="compare-slider"
          className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch"
        >
          {/* Thẻ trái: Tìm thủ công */}
          <div
            onClick={() => setFocusMode('manual')}
            className={`rounded-2xl border p-6 flex flex-col justify-between gap-5 transition-all duration-200 cursor-pointer ${
              focusMode === 'manual'
                ? 'bg-[#FFFDF8] dark:bg-[#352E28] border-[#A62A1E] dark:border-[#D4493A] shadow-[0_12px_30px_rgba(60,40,20,0.10)] opacity-100'
                : 'bg-[#F3ECDD]/70 dark:bg-[#2F2923] border-[#E4D9C3] dark:border-[#443B33] opacity-65 hover:opacity-90'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[16px] font-semibold text-[#1F1D1A] dark:text-[#F3EBDD]">
                Tìm thủ công
              </h3>
              <span className="inline-flex items-center gap-1.5 text-[12.5px] font-mono tabular-nums text-[#7A6345] dark:text-[#D5BA95]">
                <Clock className="w-3.5 h-3.5" />
                <span>
                  {mins}:{secs}
                </span>
              </span>
            </div>

            {/* 3 cửa sổ tệp xếp so le đều, không đè chữ */}
            <div className="space-y-3">
              {MANUAL_FILES.map((file, idx) => {
                const isScanning = activeFileIdx === idx;
                const indentClass = idx === 1 ? 'sm:ml-4' : idx === 2 ? 'sm:ml-8' : '';
                return (
                  <div
                    key={file.name}
                    className={`p-3.5 rounded-xl border transition-all duration-200 ${indentClass} ${
                      isScanning
                        ? 'border-[#A62A1E]/65 dark:border-[#D4493A]/65 bg-[#F8E9E4]/55 dark:bg-[#432722]/55'
                        : 'border-[#E6DCC8] dark:border-[#463D35] bg-[#FAF6EC] dark:bg-[#2B2520]'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-[12.5px] font-medium text-[#1F1D1A] dark:text-[#F3EBDD]">
                      <FileText className="w-3.5 h-3.5 text-[#7A7164] shrink-0" />
                      <span className="truncate">{file.name}</span>
                    </div>
                    <p className="mt-1 flex items-center gap-1.5 text-[12px] text-[#6B6256] dark:text-[#B5AA9A]">
                      <FileWarning className="w-3.5 h-3.5 text-[#A62A1E] dark:text-[#D4493A] shrink-0" />
                      <span>{file.note}</span>
                    </p>
                  </div>
                );
              })}
            </div>

            <p className="text-[13px] text-[#5B564C] dark:text-[#B5AA9A]">
              Phải mở từng tệp và khó dò nội dung trong bản scan.
            </p>
          </div>

          {/* Thẻ phải: Hỏi AI */}
          <div
            onClick={() => setFocusMode('ai')}
            className={`rounded-2xl border p-6 flex flex-col justify-between gap-5 transition-all duration-200 cursor-pointer ${
              focusMode === 'ai'
                ? 'bg-[#FFFDF8] dark:bg-[#352E28] border-[#A62A1E] dark:border-[#D4493A] shadow-[0_12px_30px_rgba(60,40,20,0.10)] opacity-100'
                : 'bg-[#F3ECDD]/70 dark:bg-[#2F2923] border-[#E4D9C3] dark:border-[#443B33] opacity-65 hover:opacity-90'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[16px] font-semibold text-[#1F1D1A] dark:text-[#F3EBDD]">
                Hỏi AI Knowledge Hub
              </h3>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[4px] border border-[#A62A1E]/80 dark:border-[#D4493A]/85 bg-[#F8E9E4] dark:bg-[#462420] text-[#A62A1E] dark:text-[#E0685A] text-[10.5px] font-bold">
                <ShieldCheck className="w-3 h-3" />
                <span>ĐÃ XÁC THỰC</span>
              </span>
            </div>

            <div className="space-y-3.5">
              <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl border border-[#E6DCC8] dark:border-[#463D35] bg-[#F5EFE1] dark:bg-[#2A2420]">
                <Search className="w-4 h-4 text-[#A62A1E] dark:text-[#D4493A] shrink-0" />
                <span className="text-[13.5px] font-medium text-[#1F1D1A] dark:text-[#F3EBDD]">
                  “Điều kiện bảo lưu kết quả học tập là gì?”
                </span>
              </div>

              <div className="p-4 rounded-xl border border-[#E6DCC8] dark:border-[#463D35] bg-[#FAF6EC] dark:bg-[#2E2822] space-y-2.5">
                <p className="text-[13.5px] leading-relaxed text-[#1F1D1A] dark:text-[#EDE4D5]">
                  Sinh viên được nghỉ học tạm thời và{' '}
                  <mark className="paper-highlight px-0.5 text-inherit font-medium">
                    bảo lưu kết quả đã tích lũy tối đa 2 học kỳ
                  </mark>{' '}
                  khi đã hoàn thành ít nhất 1 học kỳ và không bị kỷ luật.
                </p>
                <div className="flex items-center gap-2 pt-1 text-[11.5px] font-mono">
                  <span className="px-2 py-0.5 rounded-md border border-[#DFD3BD] dark:border-[#4E443B] bg-[#FFFDF8] dark:bg-[#352E28] text-[#A62A1E] dark:text-[#E0685A]">
                    1240/QĐ-ĐHCNTT · Tr. 18
                  </span>
                </div>
              </div>
            </div>

            <p className="text-[13px] text-[#5B564C] dark:text-[#B5AA9A]">
              Một câu hỏi duy nhất, mở thẳng đoạn gốc để kiểm chứng.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
