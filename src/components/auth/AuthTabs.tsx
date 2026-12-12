import { motion } from 'motion/react';

interface AuthTabsProps {
  active: 'login' | 'register';
  onChange: (next: 'login' | 'register') => void;
}

export function AuthTabs({ active, onChange }: AuthTabsProps) {
  const tabs: Array<{ id: 'login' | 'register'; label: string }> = [
    { id: 'login', label: 'Đăng nhập' },
    { id: 'register', label: 'Đăng ký' },
  ];

  return (
    <div
      role="tablist"
      aria-label="Chuyển đổi đăng nhập và đăng ký"
      className="relative grid grid-cols-2 border-b border-[#E3D8C3] dark:border-[#3D352E]"
    >
      {tabs.map((tab) => {
        const isSelected = active === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isSelected}
            data-testid={`auth-tab-${tab.id}`}
            onClick={() => onChange(tab.id)}
            className={`relative py-2.5 text-[14px] font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A62A1E] rounded-t-md ${
              isSelected
                ? 'text-[#1F1D1A] dark:text-[#F3EBDD]'
                : 'text-[#7C7265] dark:text-[#A49989] hover:text-[#1F1D1A] dark:hover:text-[#F3EBDD]'
            }`}
          >
            {tab.label}
            {isSelected && (
              <motion.span
                layoutId="auth-tab-underline"
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="absolute left-0 right-0 -bottom-[1px] h-[2px] bg-[#A62A1E] dark:bg-[#D4493A]"
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
