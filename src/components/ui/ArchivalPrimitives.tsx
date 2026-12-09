import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Info } from 'lucide-react';
import type { GroundingLevel } from '../../types/entities';

/**
 * Con dấu xác thực đỏ son nhỏ hiển thị số trang (vd: "Tr.22").
 */
export function SealStamp({
  pageNumber,
  citationIndex,
  expired = false,
  active = false,
  animate = false,
  onClick,
  onMouseEnter,
  onMouseLeave,
  ariaLabel,
}: {
  pageNumber?: number;
  citationIndex: number;
  expired?: boolean;
  active?: boolean;
  animate?: boolean;
  onClick?: () => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  ariaLabel?: string;
}) {
  const label = pageNumber ? `Tr.${pageNumber}` : `#${citationIndex}`;
  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      aria-label={ariaLabel ?? `Đối chiếu nguồn ${label}`}
      className={`inline-flex items-center justify-center font-mono text-[11px] font-medium leading-none px-1.5 py-[3px] rounded-[3px] border transition-colors cursor-pointer whitespace-nowrap select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal-600 ${
        animate ? 'animate-stamp' : ''
      } ${
        active
          ? 'bg-seal-600 text-paper-50 border-seal-700 dark:bg-seal-500 dark:border-seal-400'
          : expired
            ? 'bg-seal-50 text-seal-700 border-seal-600/80 border-dashed dark:bg-seal-950/60 dark:text-seal-400 dark:border-seal-400/70 hover:bg-seal-600 hover:text-paper-50'
            : 'bg-paper-50 text-seal-600 border-seal-600/75 dark:bg-night-900 dark:text-seal-400 dark:border-seal-400/70 hover:bg-seal-600 hover:text-paper-50 dark:hover:bg-seal-500 dark:hover:text-paper-50'
      }`}
    >
      {label}
    </button>
  );
}

/**
 * Độ tin cậy tối giản dạng 3 vạch nhỏ cạnh nguồn (không thanh tiến trình rườm rà).
 */
export function ConfidenceBars({
  level,
  score,
}: {
  level?: GroundingLevel;
  score?: number;
}) {
  const filled = level === 'full' ? 3 : level === 'partial' ? 2 : 1;
  const label =
    level === 'full'
      ? `Đủ căn cứ${score ? ` (${score}%)` : ''}`
      : level === 'partial'
        ? `Một phần căn cứ${score ? ` (${score}%)` : ''}`
        : 'Không đủ căn cứ';

  return (
    <span
      title={label}
      aria-label={label}
      className="inline-flex items-end gap-[2.5px] h-3.5 align-middle select-none"
    >
      {[1, 2, 3].map((step) => {
        const active = step <= filled;
        const heightClass = step === 1 ? 'h-1.5' : step === 2 ? 'h-2.5' : 'h-3.5';
        return (
          <span
            key={step}
            className={`w-[3px] rounded-[1px] ${heightClass} ${
              active
                ? level === 'insufficient'
                  ? 'bg-seal-600 dark:bg-seal-400'
                  : 'bg-ink-800 dark:bg-paper-200'
                : 'bg-paper-300 dark:bg-night-700'
            }`}
          />
        );
      })}
    </span>
  );
}

/**
 * Dấu mộc đỏ chéo mờ đóng trực tiếp lên tờ văn bản hết hiệu lực.
 */
export function ExpiredWatermark({ label = 'HẾT HIỆU LỰC' }: { label?: string }) {
  return (
    <div
      aria-label={label}
      className="pointer-events-none select-none inline-block px-3 py-1 border-2 border-seal-600/45 dark:border-seal-400/45 rounded-[3px] -rotate-12 font-mono text-xs font-semibold tracking-[0.18em] text-seal-600/50 dark:text-seal-400/55"
    >
      {label}
    </div>
  );
}

/**
 * Biểu tượng (i) tiết lộ dần giải thích ngắn khi rê chuột / bấm.
 */
export function InfoHint({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  return (
    <span
      className="relative inline-flex items-center"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={text}
        className="p-1 text-ink-400 hover:text-ink-800 dark:text-night-400 dark:hover:text-paper-100 transition-colors cursor-pointer"
      >
        <Info className="w-3.5 h-3.5" />
      </button>
      {open && (
        <span
          role="tooltip"
          className="absolute left-1/2 -translate-x-1/2 top-full mt-1.5 z-40 w-64 px-3 py-2 rounded-md bg-ink-900 dark:bg-paper-100 text-paper-50 dark:text-ink-900 text-xs leading-relaxed shadow-lg pointer-events-none"
        >
          {text}
        </span>
      )}
    </span>
  );
}

/**
 * Thanh tab phụ dùng chung cho nhóm Kho (Hồ sơ · Đồ thị · So sánh · Xử lý OCR).
 */
export function KhoSubNav() {
  const items = [
    { to: '/repositories', label: 'Hồ sơ' },
    { to: '/graph', label: 'Đồ thị' },
    { to: '/analysis', label: 'So sánh' },
    { to: '/processing', label: 'Xử lý OCR' },
  ];

  return (
    <nav aria-label="Phân mục Kho" className="flex items-center gap-6 border-b border-paper-300 dark:border-night-800 overflow-x-auto">
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) =>
            `pb-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 ${
              isActive
                ? 'border-seal-600 text-ink-900 dark:border-seal-400 dark:text-paper-100 font-semibold'
                : 'border-transparent text-ink-500 dark:text-night-400 hover:text-ink-900 dark:hover:text-paper-100'
            }`
          }
        >
          {item.label}
        </NavLink>
      ))}
    </nav>
  );
}
