interface BrandLogoProps {
  compact?: boolean;
  inverted?: boolean;
  showSubtitle?: boolean;
  size?: 'sidebar' | 'default' | 'lg';
}

/**
 * Biểu trưng chính thức AI Knowledge Hub – nhúng trực tiếp logo-full.svg / logo-mark.svg.
 */
export function BrandLogo({
  compact = false,
  inverted = false,
  size = 'default',
}: BrandLogoProps) {
  if (compact) {
    return (
      <img
        src="/logo-mark.svg"
        alt="AI Knowledge Hub"
        className="w-8 h-8 rounded-[7px] shrink-0 object-contain select-none"
      />
    );
  }

  const heightClass =
    size === 'sidebar'
      ? 'h-9 max-w-[186px]'
      : size === 'lg'
        ? 'h-11'
        : 'h-9 sm:h-10';

  if (inverted) {
    return (
      <img
        src="/logo-full-dark.svg"
        alt="AI Knowledge Hub – Hệ thống quản lý tri thức thông minh"
        className={`${heightClass} w-auto object-contain select-none`}
      />
    );
  }

  return (
    <span className="inline-flex items-center min-w-0 select-none">
      <img
        src="/logo-full.svg"
        alt="AI Knowledge Hub – Hệ thống quản lý tri thức thông minh"
        className={`${heightClass} w-auto object-contain dark:hidden`}
      />
      <img
        src="/logo-full-dark.svg"
        alt="AI Knowledge Hub – Hệ thống quản lý tri thức thông minh"
        className={`${heightClass} w-auto object-contain hidden dark:block`}
      />
    </span>
  );
}
