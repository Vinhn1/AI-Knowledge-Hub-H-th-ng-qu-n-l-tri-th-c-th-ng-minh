import { useEffect, useState, type ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { ArrowRight, Info, Stamp } from 'lucide-react';
import type { Document, GroundingLevel } from '../../types/entities';
import { useWorkspaceScope } from '../../hooks/useWorkspaceScope';
import { getWorkspaceKhoSubTabs } from '../../utils/workspaceScope';
import type { KhoTabId } from '../../config/roleConfig';

/**
 * Hook đếm số chạy mượt khi vào trang (tôn trọng prefers-reduced-motion).
 */
export function useCountUp(target: number, durationMs = 620): number {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (target <= 0) {
      setValue(0);
      return;
    }
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setValue(target);
      return;
    }

    let rafId = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [target, durationMs]);

  return value;
}

/**
 * Tiêu đề kiểu công văn lưu trữ: serif display + kẻ đôi cổ điển.
 */
export function ArchivalHeading({
  eyebrow,
  title,
  subtitle,
  eyebrowClassName = 'text-ink-500 dark:text-night-400',
  rightSlot,
  doubleRule = true,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  eyebrowClassName?: string;
  rightSlot?: ReactNode;
  doubleRule?: boolean;
}) {
  return (
    <div
      className={`flex flex-col sm:flex-row sm:items-end justify-between gap-3 ${
        doubleRule ? 'archival-double-rule' : ''
      }`}
    >
      <div className="min-w-0">
        {eyebrow && (
          <p className={`text-[11px] font-mono uppercase tracking-[0.14em] ${eyebrowClassName}`}>
            {eyebrow}
          </p>
        )}
        <h2 className="font-display text-2xl sm:text-[28px] font-semibold tracking-tight text-ink-900 dark:text-paper-100 mt-0.5 leading-tight">
          {title}
        </h2>
        {subtitle && (
          <p className="text-xs sm:text-sm text-ink-600 dark:text-night-300 mt-1.5 leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
      {rightSlot && <div className="shrink-0">{rightSlot}</div>}
    </div>
  );
}

/**
 * Tiêu đề đầu trang cho Không gian làm việc (Cá nhân / Cài đặt Tổ chức).
 */
export function WorkspaceHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <ArchivalHeading
      eyebrow={eyebrow}
      title={title}
      subtitle={description}
      rightSlot={actions}
    />
  );
}

/**
 * Con dấu xác thực đỏ son nhỏ hiển thị số trang (vd: "Tr.22").
 */
export function SealStamp({
  pageNumber,
  citationIndex,
  expired = false,
  active = false,
  animate = false,
  animationDelayMs = 0,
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
  animationDelayMs?: number;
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
      style={animate && animationDelayMs > 0 ? { animationDelay: `${animationDelayMs}ms` } : undefined}
      className={`inline-flex items-center justify-center font-mono text-[11px] font-semibold leading-none px-1.5 py-[3px] rounded-[2px] border-[1.25px] -rotate-[1deg] hover:rotate-0 transition-all cursor-pointer whitespace-nowrap select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal-600 ${
        animate ? 'animate-stamp' : ''
      } ${
        active
          ? 'bg-seal-600 text-paper-50 border-seal-700 shadow-xs dark:bg-seal-500 dark:border-seal-400'
          : expired
            ? 'bg-seal-50 text-seal-700 border-seal-600/80 border-dashed dark:bg-seal-950/60 dark:text-seal-400 dark:border-seal-400/70 hover:bg-seal-600 hover:text-paper-50'
            : 'bg-paper-50 text-seal-600 border-seal-600/80 dark:bg-night-900 dark:text-seal-400 dark:border-seal-400/75 hover:bg-seal-600 hover:text-paper-50 dark:hover:bg-seal-500 dark:hover:text-paper-50'
      }`}
    >
      {label}
    </button>
  );
}

/**
 * Con dấu "ĐÃ XÁC THỰC – n nguồn" ở góc phải khung trả lời AI.
 */
export function VerifiedAnswerSeal({
  sourceCount,
  refused = false,
}: {
  sourceCount: number;
  refused?: boolean;
}) {
  if (refused || sourceCount === 0) {
    return (
      <div
        aria-label="Chưa đủ căn cứ"
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] border border-dashed border-umber-600/75 dark:border-umber-400/75 text-umber-700 dark:text-umber-300 bg-umber-100/50 dark:bg-umber-900/30 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] -rotate-[1.5deg] select-none shrink-0"
      >
        <span>CHƯA ĐỦ CĂN CỨ</span>
      </div>
    );
  }

  return (
    <div
      aria-label={`Đã xác thực từ ${sourceCount} nguồn`}
      className="animate-stamp inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] border-[1.5px] border-seal-600/85 dark:border-seal-400/85 bg-seal-50/85 dark:bg-seal-950/55 text-seal-700 dark:text-seal-300 shadow-[inset_0_0_0_1px_rgba(178,36,29,0.22)] font-mono text-[10px] font-semibold uppercase tracking-[0.11em] -rotate-[2deg] select-none shrink-0"
    >
      <span className="w-1.5 h-1.5 rounded-full bg-seal-600 dark:bg-seal-400" aria-hidden="true" />
      <span>ĐÃ XÁC THỰC – {sourceCount} NGUỒN</span>
    </div>
  );
}

/**
 * Hoạt cảnh "đang tra cứu" kiểu lật trang hồ sơ & đánh dấu bút dạ quang (không dùng spinner).
 */
export function ArchivalSearchingAnimation({
  label = 'Đang lật tìm điều khoản & đóng dấu số trang...',
}: {
  label?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-center gap-4 px-5 py-4 rounded-md bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-800 paper-sheet-shadow"
    >
      {/* Cuốn hồ sơ mini đang lật trang */}
      <div className="relative w-12 h-10 shrink-0" style={{ perspective: '160px' }} aria-hidden="true">
        {/* Trang nền bên trái */}
        <div className="absolute inset-y-0 left-0 w-6 rounded-l-[2px] bg-paper-200 dark:bg-night-850 border border-paper-400/80 dark:border-night-700" />
        {/* Trang nền bên phải với dòng được đánh dấu */}
        <div className="absolute inset-y-0 right-0 w-6 rounded-r-[2px] bg-paper-50 dark:bg-night-900 border border-paper-400/80 dark:border-night-700 p-1 flex flex-col justify-center gap-1 overflow-hidden">
          <span className="h-[2px] w-4 bg-ink-400/40 rounded-xs" />
          <span className="relative h-[4px] w-full rounded-[1px] overflow-hidden bg-paper-200 dark:bg-night-800">
            <span className="block h-full bg-[#F3D57C] dark:bg-[#D9A938]/75 animate-marker-glide" />
          </span>
          <span className="h-[2px] w-3 bg-ink-400/35 rounded-xs" />
        </div>
        {/* Trang đang lật */}
        <div className="absolute inset-y-0 right-0 w-6 rounded-r-[2px] bg-paper-50 dark:bg-night-850 border border-paper-400 dark:border-night-600 shadow-xs animate-page-flip p-1 flex flex-col justify-center gap-1">
          <span className="h-[2px] w-3.5 bg-ink-400/45 rounded-xs" />
          <span className="h-[2px] w-4 bg-seal-600/55 dark:bg-seal-400/60 rounded-xs" />
        </div>
        {/* Dây đánh dấu đỏ */}
        <span className="absolute left-1/2 -translate-x-1/2 -bottom-1 w-[2px] h-2.5 bg-seal-600 dark:bg-seal-400 rounded-b-xs" />
      </div>

      <div className="min-w-0 space-y-1.5 flex-1">
        <p className="text-sm font-medium text-ink-900 dark:text-paper-100">{label}</p>
        <div className="flex items-center gap-2 text-[11px] font-mono text-ink-500 dark:text-night-400">
          <span>Kiểm tra hiệu lực</span>
          <span>·</span>
          <span>Đối chiếu trang gốc</span>
        </div>
      </div>
    </div>
  );
}

/**
 * Ô hỏi AI trung tâm dạng tờ công văn có chiều sâu + hiệu ứng đóng dấu đỏ khi bấm Hỏi.
 */
export function ArchivalHeroAskBox({
  value,
  onChange,
  onSubmit,
  placeholder,
  buttonLabel = 'Hỏi AI',
  ledgerCode = 'PHIẾU TRA CỨU · XÁC THỰC THEO TRANG',
  suggestions,
  onSelectSuggestion,
}: {
  value: string;
  onChange: (val: string) => void;
  onSubmit: (query: string) => void;
  placeholder: string;
  buttonLabel?: string;
  ledgerCode?: string;
  suggestions: string[];
  onSelectSuggestion: (q: string) => void;
}) {
  const [stamping, setStamping] = useState(false);

  const triggerStampAndSubmit = (q: string) => {
    const trimmed = q.trim();
    if (!trimmed || stamping) return;
    setStamping(true);
    window.setTimeout(() => {
      onSubmit(trimmed);
      setStamping(false);
    }, 260);
  };

  return (
    <div className="space-y-4">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          triggerStampAndSubmit(value);
        }}
        className="relative rounded-md bg-paper-50 dark:bg-night-900 border border-paper-400/90 dark:border-night-700 paper-sheet-shadow transition-colors focus-within:border-seal-600 dark:focus-within:border-seal-400"
      >
        {/* Dải tiêu đề phiếu công văn */}
        <div className="px-4 sm:px-5 py-2 border-b border-paper-200 dark:border-night-800 flex items-center justify-between gap-2 text-[10.5px] font-mono uppercase tracking-[0.12em] text-ink-500 dark:text-night-400">
          <span className="truncate">{ledgerCode}</span>
          <span className="text-seal-600 dark:text-seal-400 shrink-0">DẪN NGUỒN TRANG GỐC</span>
        </div>

        {/* Thân tờ công văn */}
        <div className="p-3 sm:p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="flex-1 bg-transparent px-2 py-2.5 text-[15.5px] text-ink-900 dark:text-paper-100 placeholder:text-ink-400 dark:placeholder:text-night-500 focus:outline-none"
          />

          <button
            type="submit"
            disabled={!value.trim() || stamping}
            className="relative inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-seal-600 hover:bg-seal-700 active:scale-[0.98] disabled:opacity-45 text-paper-50 text-sm font-semibold transition-all cursor-pointer whitespace-nowrap shadow-xs"
          >
            <Stamp className="w-4 h-4 shrink-0" />
            <span>{buttonLabel}</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        </div>

        {/* Hiệu ứng con dấu đỏ son đóng xuống tờ phiếu khi gửi */}
        {stamping && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-6 -top-3 z-20 px-3 py-1 rounded-[2px] border-2 border-seal-600 dark:border-seal-400 bg-seal-50/95 dark:bg-seal-950/90 text-seal-700 dark:text-seal-300 font-mono text-[11px] font-bold uppercase tracking-[0.16em] animate-seal-impact shadow-sm"
          >
            ĐÃ TIẾP NHẬN
          </div>
        )}
      </form>

      {/* Câu hỏi gợi ý gọn gàng */}
      <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-ink-600 dark:text-night-300">
        {suggestions.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => triggerStampAndSubmit(prompt)}
            className="hover:text-seal-600 dark:hover:text-seal-400 underline-offset-4 hover:underline cursor-pointer text-left transition-colors"
          >
            “{prompt}”
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * 3 khối thống kê trực quan dạng chồng hồ sơ xếp lớp + số đếm chạy khi vào trang.
 */
export interface StackedStatItem {
  label: string;
  value: number;
  suffix?: string;
  hint: string;
  tone: 'seal' | 'slateink' | 'umber';
  onClick?: () => void;
}

function StackedFolderIllustration({ tone }: { tone: StackedStatItem['tone'] }) {
  const tabFill =
    tone === 'seal'
      ? 'fill-seal-600/85 dark:fill-seal-400/85'
      : tone === 'slateink'
        ? 'fill-slateink-600/85 dark:fill-slateink-400/85'
        : 'fill-umber-600/85 dark:fill-umber-400/85';
  const accentStroke =
    tone === 'seal'
      ? 'stroke-seal-600/75 dark:stroke-seal-400/75'
      : tone === 'slateink'
        ? 'stroke-slateink-600/75 dark:stroke-slateink-400/75'
        : 'stroke-umber-600/75 dark:stroke-umber-400/75';

  return (
    <svg
      width="56"
      height="46"
      viewBox="0 0 56 46"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      {/* Tờ hồ sơ tầng dưới */}
      <rect
        x="8"
        y="4"
        width="42"
        height="30"
        rx="2"
        className="fill-paper-200 dark:fill-night-800 stroke-paper-400 dark:stroke-night-700"
        strokeWidth="1.1"
      />
      {/* Tờ hồ sơ tầng giữa */}
      <rect
        x="5"
        y="8"
        width="42"
        height="30"
        rx="2"
        className="fill-paper-100 dark:fill-night-850 stroke-paper-400 dark:stroke-night-700"
        strokeWidth="1.1"
      />
      {/* Tai phân mục màu */}
      <path d="M4 12C4 10.9 4.9 10 6 10H18L21 14H4V12Z" className={tabFill} />
      {/* Bìa hồ sơ tầng trên */}
      <rect
        x="2"
        y="14"
        width="42"
        height="28"
        rx="2"
        className="fill-paper-50 dark:fill-night-900 stroke-ink-700/45 dark:stroke-night-600"
        strokeWidth="1.2"
      />
      <line x1="9" y1="22" x2="29" y2="22" className="stroke-ink-400/55" strokeWidth="1.3" strokeLinecap="round" />
      <line x1="9" y1="28" x2="23" y2="28" className="stroke-ink-400/40" strokeWidth="1.3" strokeLinecap="round" />
      {/* Dấu mộc góc bìa */}
      <rect
        x="31"
        y="25"
        width="8"
        height="8"
        rx="1"
        className={accentStroke}
        strokeWidth="1.3"
      />
    </svg>
  );
}

function StackedStatCard({ item }: { item: StackedStatItem }) {
  const animated = useCountUp(item.value);
  const Wrapper = item.onClick ? 'button' : 'div';
  return (
    <Wrapper
      type={item.onClick ? 'button' : undefined}
      onClick={item.onClick}
      className={`group flex items-center gap-3.5 p-4 rounded-md bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-800 text-left transition-all ${
        item.onClick
          ? 'hover:-translate-y-0.5 hover:border-ink-500/70 dark:hover:border-night-600 cursor-pointer'
          : ''
      }`}
    >
      <StackedFolderIllustration tone={item.tone} />
      <div className="min-w-0">
        <p className="text-[11px] font-mono uppercase tracking-[0.08em] text-ink-500 dark:text-night-400 truncate">
          {item.label}
        </p>
        <p className="font-display text-2xl font-semibold tabular-nums text-ink-900 dark:text-paper-100 leading-tight mt-0.5">
          {animated.toLocaleString('vi-VN')}
          {item.suffix ?? ''}
        </p>
        <p className="text-xs text-ink-500 dark:text-night-400 truncate mt-0.5">{item.hint}</p>
      </div>
    </Wrapper>
  );
}

export function StackedFilesStats({ items }: { items: StackedStatItem[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
      {items.map((item) => (
        <StackedStatCard key={item.label} item={item} />
      ))}
    </div>
  );
}

/**
 * Thẻ hồ sơ dạng tủ lưu trữ có gáy & tai tab màu theo chủ đề cho khối "Gần đây".
 */
function getTopicTabTheme(topic?: string): {
  tabClass: string;
  spineClass: string;
} {
  const t = (topic ?? '').toLowerCase();
  if (t.includes('đào tạo') || t.includes('học') || t.includes('tuyển sinh')) {
    return {
      tabClass: 'bg-slateink-600 text-paper-50 dark:bg-slateink-500',
      spineClass: 'bg-slateink-600/85 dark:bg-slateink-400/80',
    };
  }
  if (t.includes('nhân sự') || t.includes('lương') || t.includes('khen thưởng') || t.includes('tài chính')) {
    return {
      tabClass: 'bg-umber-600 text-paper-50 dark:bg-umber-500',
      spineClass: 'bg-umber-600/85 dark:bg-umber-400/80',
    };
  }
  if (t.includes('nghiên cứu') || t.includes('chuyển đổi') || t.includes('khoa học') || t.includes('công nghệ')) {
    return {
      tabClass: 'bg-seal-600 text-paper-50 dark:bg-seal-500',
      spineClass: 'bg-seal-600/85 dark:bg-seal-400/80',
    };
  }
  return {
    tabClass: 'bg-ink-700 text-paper-50 dark:bg-night-700 dark:text-paper-100',
    spineClass: 'bg-ink-600/80 dark:bg-night-500',
  };
}

export function ArchivalFolderCard({
  doc,
  onClick,
}: {
  doc: Document;
  onClick: () => void;
}) {
  const primaryTopic = doc.topics[0] ?? 'Lưu trữ';
  const theme = getTopicTabTheme(primaryTopic);
  const isExpired = doc.legalStatus === 'expired';

  return (
    <button
      type="button"
      onClick={onClick}
      className="group relative pt-4 text-left w-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal-600 rounded-md"
    >
      {/* Tai tab hồ sơ nhô lên theo chủ đề */}
      <div
        className={`absolute top-0 left-3 px-2.5 py-0.5 rounded-t-[4px] text-[10px] font-mono font-medium tracking-wider uppercase truncate max-w-[65%] ${theme.tabClass}`}
      >
        {primaryTopic}
      </div>

      {/* Thân bìa hồ sơ có gáy màu trái */}
      <div className="relative overflow-hidden rounded-md rounded-tl-none bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-800 group-hover:border-ink-500/70 dark:group-hover:border-night-600 group-hover:-translate-y-0.5 group-hover:shadow-md transition-all pl-4 pr-3.5 py-3">
        {/* Gáy hồ sơ mảnh bên trái */}
        <span
          aria-hidden="true"
          className={`absolute left-0 top-0 bottom-0 w-1.5 ${theme.spineClass}`}
        />

        <div className="flex items-start justify-between gap-2">
          <p className="font-display text-[14.5px] font-semibold text-ink-900 dark:text-paper-100 group-hover:text-seal-700 dark:group-hover:text-seal-300 line-clamp-2 leading-snug">
            {doc.title}
          </p>
          {isExpired && (
            <span className="shrink-0 font-mono text-[9.5px] uppercase tracking-wider text-seal-600 dark:text-seal-400 border border-dashed border-seal-600/60 px-1 py-0.5 rounded-[2px]">
              Hết hạn
            </span>
          )}
        </div>

        <div className="mt-2 flex items-center justify-between gap-2 text-[11px] font-mono text-ink-500 dark:text-night-400">
          <span className="truncate">{doc.metadata.documentNumber ?? doc.fileName}</span>
          <span className="shrink-0 tabular-nums uppercase">
            {doc.format} · {doc.pageCount} tr.
          </span>
        </div>
      </div>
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
 * Thanh tab phụ dùng chung cho nhóm Kho — sinh tự động từ ROLE_CONFIG theo vai trò.
 */
export function KhoSubNav() {
  const { activeWorkspace, effectiveRole, wsPath } = useWorkspaceScope();
  const allowedTabs = getWorkspaceKhoSubTabs(activeWorkspace, effectiveRole);

  const allItems: Array<{ id: KhoTabId; to: string; label: string }> = [
    { id: 'repositories', to: wsPath('kho'), label: 'Hồ sơ' },
    { id: 'graph', to: wsPath('do-thi'), label: 'Đồ thị' },
    { id: 'analysis', to: wsPath('so-sanh'), label: 'So sánh' },
    { id: 'processing', to: wsPath('xu-ly'), label: 'Xử lý OCR' },
  ];

  const items = allItems.filter((item) => allowedTabs.includes(item.id));
  if (items.length <= 1) return null;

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
