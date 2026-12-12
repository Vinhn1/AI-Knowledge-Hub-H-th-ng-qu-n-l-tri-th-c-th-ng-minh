import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Ban, CheckCircle2, Lock, ShieldCheck, ShieldOff } from 'lucide-react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export function TrustSection() {
  const reducedMotion = useReducedMotion();
  const [mode, setMode] = useState<'refuse' | 'grounded'>('refuse');

  return (
    <section className="relative overflow-hidden py-16 sm:py-24 bg-[#EFE4CF] dark:bg-[#25201C] text-[#1F1D1A] dark:text-[#F3EBDD] border-b border-[#E0D3BC] dark:border-[#3D352E]">
      {/* Con dấu tròn xoay chậm màu đỏ son 25% độ đục (40s/vòng, dừng khi reduced-motion) */}
      <div aria-hidden="true" className="pointer-events-none absolute -right-20 top-1/2 -translate-y-1/2">
        <svg
          viewBox="0 0 280 280"
          className={`${
            reducedMotion ? '' : 'animate-seal-spin-slow'
          } w-72 h-72 sm:w-[360px] sm:h-[360px] text-[#A62A1E] dark:text-[#D4493A] opacity-[0.22]`}
        >
          <defs>
            <path
              id="trust-warm-seal"
              d="M 140, 140 m -108, 0 a 108,108 0 1,1 216,0 a 108,108 0 1,1 -216,0"
            />
          </defs>
          <circle cx="140" cy="140" r="130" fill="none" stroke="currentColor" strokeWidth="1.2" strokeDasharray="4 6" />
          <circle cx="140" cy="140" r="88" fill="none" stroke="currentColor" strokeWidth="1" />
          <text fill="currentColor" fontSize="11" fontFamily="sans-serif" letterSpacing="2">
            <textPath href="#trust-warm-seal">
              Chỉ trả lời từ tài liệu · Dẫn chứng từng trang · AI Knowledge Hub ·
            </textPath>
          </text>
        </svg>
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1F1D1A] dark:text-[#F3EBDD] leading-tight max-w-2xl mb-8">
          Không có căn cứ, AI nói không biết
        </h2>

        {/* Demo trên thẻ giấy sáng #FFFDF8 */}
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center p-1 rounded-xl bg-[#E5D7BC] dark:bg-[#352E28] border border-[#D8C8AA] dark:border-[#483E36]">
            <button
              type="button"
              onClick={() => setMode('refuse')}
              data-testid="trust-mode-refuse"
              className={`px-4 py-2 rounded-lg text-[13px] font-medium transition-colors duration-150 cursor-pointer ${
                mode === 'refuse'
                  ? 'bg-[#A62A1E] dark:bg-[#D4493A] text-[#FFFDF8]'
                  : 'text-[#4C443B] dark:text-[#C5BBA9] hover:text-[#1F1D1A] dark:hover:text-[#F3EBDD]'
              }`}
            >
              Câu hỏi ngoài tài liệu
            </button>
            <button
              type="button"
              onClick={() => setMode('grounded')}
              data-testid="trust-mode-grounded"
              className={`px-4 py-2 rounded-lg text-[13px] font-medium transition-colors duration-150 cursor-pointer ${
                mode === 'grounded'
                  ? 'bg-[#FFFDF8] dark:bg-[#2A2420] text-[#1F1D1A] dark:text-[#F3EBDD] shadow-sm'
                  : 'text-[#4C443B] dark:text-[#C5BBA9] hover:text-[#1F1D1A] dark:hover:text-[#F3EBDD]'
              }`}
            >
              Câu hỏi có căn cứ
            </button>
          </div>

          <AnimatePresence mode="wait">
            {mode === 'refuse' ? (
              <motion.div
                key="refuse"
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: reducedMotion ? 0.15 : 0.26, ease: [0.22, 1, 0.36, 1] }}
                className="rounded-2xl border border-[#E4D9C3] dark:border-[#483E36] bg-[#FFFDF8] dark:bg-[#352E28] p-6 space-y-4 shadow-[0_12px_32px_rgba(60,40,20,0.09)]"
              >
                <div className="px-4 py-3 rounded-xl bg-[#F5EFE1] dark:bg-[#2A2420] border border-[#E6DCC8] dark:border-[#443B33] text-[14px] font-medium text-[#1F1D1A] dark:text-[#F3EBDD]">
                  “Giá vàng hôm nay là bao nhiêu?”
                </div>

                <div className="p-4 rounded-xl border border-[#A62A1E]/60 dark:border-[#D4493A]/65 bg-[#F8E9E4] dark:bg-[#462420] space-y-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#8E2117] dark:text-[#F2A096]">
                      <ShieldOff className="w-4 h-4" />
                      <span>Không tìm thấy căn cứ</span>
                    </span>
                    <span className="font-mono text-[11px] font-bold text-[#A62A1E] dark:text-[#E0685A]">
                      0 nguồn khớp
                    </span>
                  </div>
                  <p className="text-[14px] leading-relaxed text-[#2C2420] dark:text-[#F3EBDD]">
                    Không tìm thấy thông tin này trong tài liệu của bạn. Hệ thống từ chối trả lời ngoài kho đã tải lên.
                  </p>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="grounded"
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: reducedMotion ? 0.15 : 0.26, ease: [0.22, 1, 0.36, 1] }}
                className="rounded-2xl border border-[#E4D9C3] dark:border-[#483E36] bg-[#FFFDF8] dark:bg-[#352E28] p-6 space-y-4 shadow-[0_12px_32px_rgba(60,40,20,0.09)]"
              >
                <div className="px-4 py-3 rounded-xl bg-[#F5EFE1] dark:bg-[#2A2420] border border-[#E6DCC8] dark:border-[#443B33] text-[14px] font-medium text-[#1F1D1A] dark:text-[#F3EBDD]">
                  “Điều kiện xét học bổng khuyến khích học tập loại Giỏi?”
                </div>

                <div className="p-4 rounded-xl border border-[#DCE5DA] dark:border-[#3A4D3E] bg-[#F4F8F2] dark:bg-[#253227] space-y-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-emerald-800 dark:text-emerald-300">
                      <ShieldCheck className="w-4 h-4" />
                      <span>Trả lời có căn cứ</span>
                    </span>
                    <span className="font-mono text-[11px] font-bold text-[#A62A1E] dark:text-[#E0685A]">
                      Quy chế Học bổng 2025 · Tr. 15
                    </span>
                  </div>
                  <p className="text-[14px] leading-relaxed text-[#1F1D1A] dark:text-[#F3EBDD]">
                    Sinh viên đạt điểm trung bình học kỳ từ{' '}
                    <mark className="paper-highlight px-0.5 text-inherit font-medium">3.20 trở lên</mark>{' '}
                    và điểm rèn luyện loại Tốt trở lên.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* 3 cam kết gọn trên nền sáng #EFE4CF */}
        <div className="mt-10 pt-8 border-t border-[#DFD2B8] dark:border-[#3D352E] grid grid-cols-1 sm:grid-cols-3 gap-6">
          {[
            { icon: Ban, title: 'Không suy diễn ngoài kho', desc: 'Từ chối trả lời khi thiếu căn cứ.' },
            { icon: CheckCircle2, title: 'Gắn tên văn bản và số trang', desc: 'Mở thẳng đoạn gốc để đối chiếu.' },
            { icon: Lock, title: 'Tách biệt theo phạm vi quyền', desc: 'Không trộn dữ liệu giữa các kho.' },
          ].map((c) => {
            const Icon = c.icon;
            return (
              <div key={c.title} className="flex items-start gap-3">
                <span className="w-9 h-9 rounded-xl border border-[#DFC9B8] dark:border-[#5C3630] bg-[#FFFDF8] dark:bg-[#352E28] text-[#A62A1E] dark:text-[#D4493A] flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="text-[14.5px] font-semibold text-[#1F1D1A] dark:text-[#F3EBDD]">
                    {c.title}
                  </h3>
                  <p className="mt-0.5 text-[13px] text-[#5B564C] dark:text-[#B5AA9A]">{c.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
