import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Building2, ChevronDown, Eye, FileEdit, Shield, User as UserIcon } from 'lucide-react';

export interface DemoAccountOption {
  id: string;
  roleLabel: string;
  desc: string;
  email: string;
  icon: typeof Shield;
}

export const DEMO_ACCOUNT_OPTIONS: DemoAccountOption[] = [
  {
    id: 'sysadmin',
    roleLabel: 'Quản trị hệ thống',
    desc: 'Toàn quyền hạ tầng và nhật ký',
    email: 'vinh.nc@utech.edu.vn',
    icon: Shield,
  },
  {
    id: 'orgadmin',
    roleLabel: 'Quản trị tổ chức',
    desc: 'Quản lý thành viên và kho chung',
    email: 'khoa.tm@utech.edu.vn',
    icon: Building2,
  },
  {
    id: 'editor',
    roleLabel: 'Biên tập viên',
    desc: 'Tải lên, biên tập và kiểm chứng',
    email: 'ha.ltt@utech.edu.vn',
    icon: FileEdit,
  },
  {
    id: 'member',
    roleLabel: 'Thành viên',
    desc: 'Tra cứu tài liệu và hỏi đáp AI',
    email: 'tram.vnb@utech.edu.vn',
    icon: UserIcon,
  },
];

interface DemoAccountsProps {
  disabled?: boolean;
  onSelectDemo: (option: DemoAccountOption) => void;
  onGuestLogin: () => void;
}

export function DemoAccounts({ disabled, onSelectDemo, onGuestLogin }: DemoAccountsProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="space-y-2.5 pt-1">
      {/* Hộp Dùng thử nhanh: nền #F6F0E2, viền mảnh, không lặp viền đậm */}
      <div className="rounded-[10px] bg-[#F6F0E2] dark:bg-[#27221E] border border-[#E6DCC8] dark:border-[#3D352E] transition-colors">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          data-testid="demo-accounts-toggle"
          className="w-full flex items-center justify-between px-3.5 py-2.5 text-[13px] font-medium text-[#463F36] dark:text-[#E5DAC8] hover:text-[#1F1D1A] dark:hover:text-[#F3EBDD] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A62A1E] rounded-[10px]"
        >
          <span>Dùng thử nhanh</span>
          <span className="inline-flex items-center gap-1.5 text-[11.5px] font-normal text-[#7E7466] dark:text-[#A49989]">
            <span>4 vai trò mẫu</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
            />
          </span>
        </button>

        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="px-3 pb-3 pt-0.5 space-y-2 border-t border-[#EAE0CC] dark:border-[#383029]">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-2">
                  {DEMO_ACCOUNT_OPTIONS.map((opt) => {
                    const Icon = opt.icon;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={disabled}
                        data-testid={`demo-card-${opt.id}`}
                        onClick={() => onSelectDemo(opt)}
                        className="group flex items-start gap-2 p-2 rounded-lg bg-[#FFFDF8] dark:bg-[#312A24] border border-[#E5DAC5] dark:border-[#463D35] hover:border-[#A62A1E] dark:hover:border-[#D4493A] text-left transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <span className="w-6 h-6 rounded-md bg-[#F2E9D9] dark:bg-[#3E352E] text-[#5C5347] dark:text-[#E5DAC8] group-hover:bg-[#A62A1E] group-hover:text-[#FCFAF4] flex items-center justify-center shrink-0 transition-colors mt-0.5">
                          <Icon className="w-3.5 h-3.5" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[12px] font-semibold text-[#1F1D1A] dark:text-[#F3EBDD] leading-tight">
                            {opt.roleLabel}
                          </span>
                          <span className="block text-[11px] text-[#6E6457] dark:text-[#B0A595] mt-0.5 leading-snug">
                            {opt.desc}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px] text-[#83796B] dark:text-[#9D9282] text-center">
                  Chỉ dùng cho bản demo · Nhấp vào vai trò để đăng nhập ngay
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Nút Khách kiểu phụ nhẹ, không tranh với nút chính */}
      <button
        type="button"
        disabled={disabled}
        onClick={onGuestLogin}
        data-testid="guest-login-button"
        className="w-full h-10 px-3 rounded-[10px] border border-[#E6DCC8] dark:border-[#3A322B] hover:border-[#CFC2AA] dark:hover:border-[#52473D] hover:bg-[#F3ECDD]/70 dark:hover:bg-[#27221E] text-[13px] font-medium text-[#5E5549] dark:text-[#C5BBA9] hover:text-[#1F1D1A] dark:hover:text-[#F3EBDD] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A62A1E]"
      >
        <Eye className="w-4 h-4 opacity-80" />
        <span>Xem với tư cách Khách</span>
      </button>
    </div>
  );
}
