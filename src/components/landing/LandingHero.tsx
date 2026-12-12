import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowDown, ArrowRight, FileSpreadsheet, FileText, ScanText } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { buildWorkspacePath } from '../../utils/workspaceScope';
import { HeroDemo } from './HeroDemo';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface LandingHeroProps {
  onStartTrial: () => void;
}

const HEADLINE_PHRASES = [
  { text: 'Hỏi tài liệu.', accent: false },
  { text: 'Nhận câu trả lời', accent: false },
  { text: 'có dẫn chứng.', accent: true },
];

const MARQUEE_ITEMS = [
  { label: 'PDF', kind: 'format' as const },
  { label: 'DOCX', kind: 'format' as const },
  { label: 'XLSX', kind: 'format' as const },
  { label: 'TXT', kind: 'format' as const },
  { label: 'Bản scan', kind: 'scan' as const },
  { label: 'Quy chế đào tạo', kind: 'doc' as const },
  { label: 'Định mức nghiên cứu khoa học', kind: 'doc' as const },
  { label: 'Quy định nâng bậc lương', kind: 'doc' as const },
  { label: 'Công văn hành chính', kind: 'doc' as const },
  { label: 'Hồ sơ nhân sự', kind: 'doc' as const },
  { label: 'Sổ tay quy trình nội bộ', kind: 'doc' as const },
];

export function LandingHero({ onStartTrial }: LandingHeroProps) {
  const isAuthenticated = useAppStore((s) => s.isAuthenticated);
  const activeWorkspaceId = useAppStore((s) => s.activeWorkspaceId);
  const reducedMotion = useReducedMotion();

  const workspaceHome = buildWorkspacePath(activeWorkspaceId, '');

  return (
    <section className="relative overflow-hidden border-b border-[#E4D9C3] dark:border-[#3D352E] bg-[#FBF8F1] dark:bg-[#2A2420]">
      {/* Vân giấy và lưới mờ tĩnh rất nhẹ (độ mờ <= 6%) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.055] dark:opacity-[0.06]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #5B564C 1px, transparent 1px), linear-gradient(to bottom, #5B564C 1px, transparent 1px)',
          backgroundSize: '56px 56px',
        }}
      />

      {/* Nội dung chính Hero */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 lg:pt-16 pb-12 sm:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Cột trái: Tiêu đề + 1 dòng mô tả gọn + 2 nút */}
          <div className="lg:col-span-6 space-y-6">
            <h1 className="font-display text-[36px] sm:text-[46px] lg:text-[52px] font-semibold leading-[1.12] tracking-[-0.02em] text-[#1F1D1A] dark:text-[#F3EBDD]">
              {HEADLINE_PHRASES.map((phrase, idx) => (
                <motion.span
                  key={phrase.text}
                  initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: reducedMotion ? 0.15 : 0.44,
                    delay: reducedMotion ? 0 : idx * 0.08,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className={`inline-block mr-[0.22em] ${
                    phrase.accent ? 'text-[#A62A1E] dark:text-[#D4493A]' : ''
                  }`}
                >
                  {phrase.text}
                </motion.span>
              ))}
            </h1>

            <motion.p
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reducedMotion ? 0.15 : 0.42,
                delay: reducedMotion ? 0 : 0.24,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="text-[16.5px] sm:text-[17.5px] text-[#5B564C] dark:text-[#C5BBA9] leading-relaxed max-w-lg"
            >
              Tải tài liệu lên, hỏi bằng tiếng Việt, nhận nguồn từng trang.
            </motion.p>

            <motion.div
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reducedMotion ? 0.15 : 0.42,
                delay: reducedMotion ? 0 : 0.32,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="flex flex-wrap items-center gap-3 pt-1"
            >
              {isAuthenticated ? (
                <Link
                  to={workspaceHome}
                  data-testid="hero-primary-cta"
                  className="inline-flex items-center gap-2 h-12 px-6 rounded-[10px] bg-[#A62A1E] hover:bg-[#8E2218] dark:bg-[#C63D30] dark:hover:bg-[#B23327] text-[#FFFDF8] text-[14.5px] font-medium transition-all duration-150 hover:-translate-y-[1px] hover:shadow-lg hover:shadow-[#A62A1E]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#A62A1E]"
                >
                  <span>Vào không gian làm việc</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={onStartTrial}
                  data-testid="hero-primary-cta"
                  className="inline-flex items-center gap-2 h-12 px-6 rounded-[10px] bg-[#A62A1E] hover:bg-[#8E2218] dark:bg-[#C63D30] dark:hover:bg-[#B23327] text-[#FFFDF8] text-[14.5px] font-medium transition-all duration-150 hover:-translate-y-[1px] hover:shadow-lg hover:shadow-[#A62A1E]/20 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#A62A1E]"
                >
                  <span>Dùng thử miễn phí</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}

              <a
                href="#cach-hoat-dong"
                className="inline-flex items-center gap-2 h-12 px-5 rounded-[10px] border border-[#D8CCB4] dark:border-[#4A4037] hover:border-[#1F1D1A] dark:hover:border-[#F3EBDD] text-[#1F1D1A] dark:text-[#F3EBDD] text-[14px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A62A1E]"
              >
                <span>Xem cách hoạt động</span>
                <ArrowDown className="w-4 h-4 text-[#6B6256] dark:text-[#B5AA9A]" />
              </a>
            </motion.div>
          </div>

          {/* Cột phải: HeroDemo */}
          <motion.div
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reducedMotion ? 0.15 : 0.48,
              delay: reducedMotion ? 0 : 0.4,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="lg:col-span-6"
          >
            <HeroDemo />
          </motion.div>
        </div>
      </div>

      {/* Dải marquee định dạng + tên văn bản mẫu (chữ thường, tốc độ chậm >= 44s, dừng khi di chuột) */}
      <div
        aria-label="Định dạng và loại tài liệu hỗ trợ"
        className="marquee-wrapper relative z-10 border-t border-[#E4D9C3] dark:border-[#3D352E] bg-[#FFFDF8] dark:bg-[#312A24] py-3.5 overflow-hidden"
      >
        <div
          className={
            reducedMotion
              ? 'max-w-6xl mx-auto px-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[13px] text-[#5B564C] dark:text-[#C5BBA9]'
              : 'animate-marquee flex items-center gap-7 text-[13px] text-[#5B564C] dark:text-[#C5BBA9]'
          }
        >
          {(reducedMotion ? MARQUEE_ITEMS : [...MARQUEE_ITEMS, ...MARQUEE_ITEMS]).map((item, idx) => (
            <span key={`${item.label}-${idx}`} className="inline-flex items-center gap-2 whitespace-nowrap">
              {item.kind === 'format' ? (
                <FileText className="w-3.5 h-3.5 text-[#A62A1E] dark:text-[#D4493A]" />
              ) : item.kind === 'scan' ? (
                <ScanText className="w-3.5 h-3.5 text-[#A62A1E] dark:text-[#D4493A]" />
              ) : item.label.includes('Định mức') ? (
                <FileSpreadsheet className="w-3.5 h-3.5 text-[#A62A1E] dark:text-[#D4493A]" />
              ) : (
                <span className="w-1.5 h-1.5 rounded-full bg-[#A62A1E]/70 dark:bg-[#D4493A]/75" />
              )}
              <span className={item.kind === 'format' || item.kind === 'scan' ? 'font-medium text-[#1F1D1A] dark:text-[#F3EBDD]' : ''}>
                {item.label}
              </span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
