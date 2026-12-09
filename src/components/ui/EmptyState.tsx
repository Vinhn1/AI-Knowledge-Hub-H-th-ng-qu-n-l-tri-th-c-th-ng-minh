import type { ReactNode } from 'react';

interface EmptyStateProps {
  title: string;
  description?: string;
  action?: ReactNode;
  compact?: boolean;
}

/**
 * Empty state tối giản: minh họa bìa hồ sơ mảnh + 1 dòng ngắn + 1 nút hành động.
 */
export function EmptyState({ title, description, action, compact = false }: EmptyStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center border-y border-dashed border-paper-300 dark:border-night-800 ${
        compact ? 'py-8 px-4' : 'py-12 px-6'
      }`}
    >
      <svg
        width={compact ? 56 : 72}
        height={compact ? 44 : 56}
        viewBox="0 0 72 56"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="mb-3 text-ink-400 dark:text-night-500"
      >
        <path
          d="M10 14C10 11.8 11.8 10 14 10H28L33 15H58C60.2 15 62 16.8 62 19V44C62 46.2 60.2 48 58 48H14C11.8 48 10 46.2 10 44V14Z"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <line x1="20" y1="27" x2="52" y2="27" stroke="currentColor" strokeWidth="1.3" strokeOpacity="0.6" />
        <line x1="20" y1="35" x2="42" y2="35" stroke="currentColor" strokeWidth="1.3" strokeOpacity="0.4" />
        <rect
          x="45"
          y="31"
          width="11"
          height="11"
          rx="1.5"
          className="stroke-seal-600/70 dark:stroke-seal-400/70"
          strokeWidth="1.3"
        />
      </svg>
      <p className="text-sm font-medium text-ink-800 dark:text-paper-100">{title}</p>
      {description && (
        <p className="text-xs text-ink-500 dark:text-night-400 mt-1 max-w-sm">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
