import { motion } from 'motion/react';
import { BookOpenCheck, FolderLock, UsersRound } from 'lucide-react';
import { AuthPanelDemo } from './AuthPanelDemo';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface BrandPanelProps {
  mode: 'login' | 'register' | 'forgot';
}

const HEADINGS: Record<BrandPanelProps['mode'], string> = {
  login: 'Mọi câu trả lời đều có dấu trang đối chiếu.',
  register: 'Không gian tri thức riêng sẵn sàng ngay.',
  forgot: 'Khôi phục quyền truy cập an toàn.',
};

const REGISTER_BENEFITS = [
  {
    icon: FolderLock,
    text: 'Không gian cá nhân tự tạo',
  },
  {
    icon: BookOpenCheck,
    text: 'Kho “Tài liệu của tôi” sẵn sàng',
  },
  {
    icon: UsersRound,
    text: 'Mời cộng sự hoặc tạo tổ chức sau',
  },
];

export function BrandPanel({ mode }: BrandPanelProps) {
  const reducedMotion = useReducedMotion();
  const words = HEADINGS[mode].split(' ');

  return (
    <aside
      aria-label="Giới thiệu sản phẩm"
      className="relative hidden min-[1100px]:flex flex-col justify-between overflow-hidden bg-[#EFE6D3] dark:bg-[#2A2420] text-[#1F1D1A] dark:text-[#F3EBDD] px-11 xl:px-14 py-8 [@media(max-height:780px)]:py-6 select-none transition-colors"
    >
      {/* Vân giấy nhẹ (độ mờ <= 7%) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage: 'radial-gradient(#5A4B38 1px, transparent 1px)',
          backgroundSize: '22px 22px',
        }}
      />

      {/* Vài tờ tài liệu mờ trôi chậm ở góc + dấu mộc tròn xoay chậm (độ mờ <= 8%) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="animate-doc-drift absolute -top-10 -right-8 w-40 h-52 rounded-xl border border-[#5A4B38]/30 dark:border-[#F3EBDD]/20 bg-[#FCFAF4]/70 dark:bg-[#3A322B]/70 opacity-[0.07] p-4"
          style={{ ['--drift-rot' as string]: '7deg', ['--drift-dur' as string]: '16s' }}
        >
          <div className="h-1.5 w-14 bg-[#A62A1E] rounded mb-3" />
          <div className="space-y-2">
            <div className="h-1.5 w-full bg-current rounded" />
            <div className="h-1.5 w-4/5 bg-current rounded" />
            <div className="h-1.5 w-2/3 bg-current rounded" />
          </div>
        </div>

        <div
          className="animate-doc-drift absolute bottom-14 -left-10 w-36 h-48 rounded-xl border border-[#5A4B38]/30 dark:border-[#F3EBDD]/20 bg-[#FCFAF4]/70 dark:bg-[#3A322B]/70 opacity-[0.06] p-4"
          style={{ ['--drift-rot' as string]: '-8deg', ['--drift-dur' as string]: '19s' }}
        >
          <div className="h-1.5 w-12 bg-current rounded mb-3" />
          <div className="space-y-2">
            <div className="h-1.5 w-full bg-current rounded" />
            <div className="h-1.5 w-3/4 bg-current rounded" />
          </div>
        </div>

        <svg
          viewBox="0 0 180 180"
          className="animate-seal-spin absolute -bottom-16 -right-14 w-52 h-52 text-[#A62A1E] dark:text-[#D4493A] opacity-[0.07]"
        >
          <defs>
            <path
              id="auth-warm-seal-path"
              d="M 90, 90 m -66, 0 a 66,66 0 1,1 132,0 a 66,66 0 1,1 -132,0"
            />
          </defs>
          <circle cx="90" cy="90" r="82" fill="none" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 4" />
          <circle cx="90" cy="90" r="52" fill="none" stroke="currentColor" strokeWidth="1" />
          <text fill="currentColor" fontSize="9.5" fontFamily="monospace" letterSpacing="3">
            <textPath href="#auth-warm-seal-path">
              AI KNOWLEDGE HUB · DẪN CHỨNG TỪNG TRANG ·
            </textPath>
          </text>
        </svg>
      </div>

      {/* Đầu panel: Tiêu đề serif lớn (tối đa 2 dòng), hiện từng từ */}
      <div className="relative z-10 max-w-xl pt-1">
        <h2
          key={mode}
          className="font-display text-[clamp(30px,2.75vw,42px)] [@media(max-height:780px)]:text-[32px] font-semibold leading-[1.18] tracking-[-0.015em] text-[#1F1D1A] dark:text-[#F3EBDD]"
        >
          {words.map((word, idx) => (
            <motion.span
              key={`${mode}-${idx}`}
              initial={reducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.34,
                delay: reducedMotion ? 0 : idx * 0.04,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="inline-block mr-[0.25em]"
            >
              {word}
            </motion.span>
          ))}
        </h2>
      </div>

      {/* Phần giữa: AuthPanelDemo (login/forgot) hoặc 3 thẻ lợi ích giấy ngà (register) */}
      <div className="relative z-10 my-5 [@media(max-height:780px)]:my-3 w-full max-w-xl">
        {mode === 'register' ? (
          <div className="space-y-3.5 [@media(max-height:780px)]:space-y-2.5">
            {REGISTER_BENEFITS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.text}
                  initial={reducedMotion ? false : { opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    duration: 0.34,
                    delay: reducedMotion ? 0 : 0.08 + idx * 0.09,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="flex items-center gap-4 px-5 py-4 [@media(max-height:780px)]:py-3.5 rounded-2xl bg-[#FCFAF4] dark:bg-[#352E28] border border-[#E4D9C3] dark:border-[#4A4037] shadow-[0_10px_28px_rgba(60,40,20,0.08)] dark:shadow-[0_10px_28px_rgba(0,0,0,0.28)]"
                >
                  <span className="w-10 h-10 rounded-xl bg-[#F5EAE6] dark:bg-[#492A25] text-[#A62A1E] dark:text-[#D4493A] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </span>
                  <p className="text-[15px] font-medium text-[#1F1D1A] dark:text-[#F3EBDD]">
                    {item.text}
                  </p>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <AuthPanelDemo />
        )}
      </div>

      {/* Chân panel gọn gàng */}
      <div className="relative z-10 pt-3.5 border-t border-[#DFD4BE] dark:border-[#3D352E] text-[12px] text-[#665D51] dark:text-[#B5AA9A]">
        <p>Tài liệu được bảo mật và phân quyền theo từng không gian làm việc.</p>
      </div>
    </aside>
  );
}
