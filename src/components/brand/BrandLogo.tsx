interface BrandLogoProps {
  compact?: boolean;
  inverted?: boolean;
}

/**
 * Biểu trưng thương hiệu Ấn Thư — Con dấu vuông đỏ son khắc hình gáy hồ sơ tối giản.
 */
export function BrandLogo({ compact = false, inverted = false }: BrandLogoProps) {
  return (
    <div className="flex items-center gap-2.5 min-w-0 select-none">
      <div
        className={`w-8 h-8 rounded-[5px] flex items-center justify-center shrink-0 border-2 ${
          inverted
            ? 'border-seal-400 bg-seal-600/20 text-paper-50'
            : 'border-seal-600 dark:border-seal-400 bg-seal-600 dark:bg-seal-500/90 text-paper-50'
        }`}
      >
        <svg
          width="17"
          height="17"
          viewBox="0 0 20 20"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          {/* Khung viền trong con dấu */}
          <rect
            x="2"
            y="2"
            width="16"
            height="16"
            rx="1.5"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeOpacity="0.85"
          />
          {/* Gáy hồ sơ và hai nét chữ ấn triện */}
          <path d="M6.5 5.2V14.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M9.5 6.8H14" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M9.5 10H13.2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M9.5 13.2H14" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      </div>

      {!compact && (
        <span
          className={`font-display text-[17px] font-semibold tracking-tight whitespace-nowrap ${
            inverted ? 'text-paper-50' : 'text-ink-900 dark:text-paper-100'
          }`}
        >
          Ấn Thư
        </span>
      )}
    </div>
  );
}
