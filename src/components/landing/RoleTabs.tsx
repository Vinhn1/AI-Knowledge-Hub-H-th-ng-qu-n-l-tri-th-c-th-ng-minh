import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Building2,
  Check,
  ChevronDown,
  FileEdit,
  FolderLock,
  Shield,
  User as UserIcon,
} from 'lucide-react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface RoleTabSpec {
  id: string;
  label: string;
  icon: typeof Shield;
  bullets: string[];
  sidebarItems: string[];
  homeTitle: string;
  homeSummary: string;
  recentItems: string[];
}

const ROLE_TABS: RoleTabSpec[] = [
  {
    id: 'sysadmin',
    label: 'Quản trị hệ thống',
    icon: Shield,
    bullets: ['Theo dõi hàng đợi OCR', 'Quản lý người dùng, nhật ký', 'Kiểm tra độ chuẩn AI'],
    sidebarItems: ['Tổng quan quản trị', 'Hàng đợi xử lý', 'Kiểm tra độ chuẩn AI', 'Người dùng & Nhật ký'],
    homeTitle: 'Bảng điều khiển vận hành',
    homeSummary: 'Giám sát toàn bộ kho tài liệu, tiến độ đọc OCR và quyền truy cập.',
    recentItems: ['Hàng đợi OCR: 0 tài liệu lỗi', 'Kiểm định trích dẫn: đạt chuẩn'],
  },
  {
    id: 'orgadmin',
    label: 'Quản trị tổ chức',
    icon: Building2,
    bullets: ['Tạo kho theo đơn vị', 'Mời thành viên qua liên kết', 'Phân quyền từng thư mục'],
    sidebarItems: ['Tổng quan tổ chức', 'Kho tài liệu chung', 'Hỏi đáp AI', 'Thành viên & Phân quyền'],
    homeTitle: 'Không gian tổ chức',
    homeSummary: 'Quản lý kho chung giữa các phòng ban và phân quyền thành viên.',
    recentItems: ['4 kho tài liệu đang hoạt động', 'Mời thành viên bằng liên kết hoặc email'],
  },
  {
    id: 'editor',
    label: 'Biên tập viên',
    icon: FileEdit,
    bullets: ['Tải và cập nhật văn bản', 'So sánh hai phiên bản', 'Theo dõi tiến độ OCR'],
    sidebarItems: ['Bàn biên tập', 'Kho tài liệu', 'So sánh văn bản', 'Hàng đợi OCR'],
    homeTitle: 'Kho biên tập tri thức',
    homeSummary: 'Cập nhật phiên bản quy chế mới và đối chiếu thay đổi giữa văn bản.',
    recentItems: ['Quy chế đào tạo 2025 · Đã lập chỉ mục', 'So sánh bản 2024 và bản 2025'],
  },
  {
    id: 'member',
    label: 'Thành viên',
    icon: UserIcon,
    bullets: ['Hỏi đáp trên kho được cấp', 'Lưu trích dẫn vào Sổ tay', 'Dùng thêm không gian riêng'],
    sidebarItems: ['Trang chủ tra cứu', 'Hỏi đáp AI', 'Tìm kiếm thông minh', 'Sổ tay tri thức'],
    homeTitle: 'Không gian tra cứu nhanh',
    homeSummary: 'Đặt câu hỏi bằng tiếng Việt và lưu lại các đoạn trích quan trọng.',
    recentItems: ['Điều kiện xét tốt nghiệp · Tr. 22', 'Sổ tay cá nhân · Đã lưu trích dẫn'],
  },
];

export function RoleTabs() {
  const reducedMotion = useReducedMotion();
  const [activeId, setActiveId] = useState<string>('orgadmin');
  const [switcherOpen, setSwitcherOpen] = useState<boolean>(false);
  const [demoWorkspace, setDemoWorkspace] = useState<'personal' | 'org'>('org');

  const active = ROLE_TABS.find((r) => r.id === activeId) ?? ROLE_TABS[0];

  return (
    <section
      id="danh-cho-ai"
      className="scroll-mt-20 py-16 sm:py-22 bg-[#FBF8F1] dark:bg-[#2A2420] border-b border-[#E4D9C3] dark:border-[#3D352E]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1F1D1A] dark:text-[#F3EBDD] leading-tight mb-8">
          Dành cho từng vai trò
        </h2>

        {/* 4 tab vai trò */}
        <div
          role="tablist"
          aria-label="Chọn vai trò người dùng"
          className="flex flex-wrap gap-2 border-b border-[#E4D9C3] dark:border-[#3D352E] pb-3 mb-8"
        >
          {ROLE_TABS.map((tab) => {
            const Icon = tab.icon;
            const selected = tab.id === activeId;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                data-testid={`role-tab-${tab.id}`}
                onClick={() => setActiveId(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-[13.5px] font-medium transition-colors duration-150 cursor-pointer ${
                  selected
                    ? 'bg-[#A62A1E] dark:bg-[#D4493A] text-[#FFFDF8]'
                    : 'bg-[#FFFDF8] dark:bg-[#352E28] text-[#5B564C] dark:text-[#C5BBA9] border border-[#E4D9C3] dark:border-[#483E36] hover:border-[#A62A1E]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Cột trái: 3 gạch đầu dòng gọn + Bộ chuyển không gian */}
          <div className="lg:col-span-4 flex flex-col justify-between gap-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: 10 }}
                transition={{ duration: reducedMotion ? 0.15 : 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-4"
              >
                <h3 className="font-display text-2xl font-semibold text-[#1F1D1A] dark:text-[#F3EBDD]">
                  {active.label}
                </h3>

                <ul className="space-y-2.5 text-[14px] text-[#4C443B] dark:text-[#DDD3C3]">
                  {active.bullets.map((b) => (
                    <li key={b} className="flex items-center gap-2.5">
                      <span className="w-5 h-5 rounded-full bg-[#F8E9E4] dark:bg-[#462420] text-[#A62A1E] dark:text-[#E0685A] flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3 stroke-[2.5]" />
                      </span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>

            {/* Bộ chuyển Không gian làm việc gọn */}
            <div className="relative">
              <p className="text-[12.5px] text-[#6B6256] dark:text-[#B5AA9A] mb-2">
                Một tài khoản: không gian cá nhân và tổ chức
              </p>
              <button
                type="button"
                onClick={() => setSwitcherOpen((v) => !v)}
                aria-expanded={switcherOpen}
                data-testid="landing-ws-switcher"
                className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border border-[#E4D9C3] dark:border-[#483E36] bg-[#FFFDF8] dark:bg-[#352E28] text-left cursor-pointer hover:border-[#A62A1E] transition-colors duration-150"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  {demoWorkspace === 'personal' ? (
                    <FolderLock className="w-4 h-4 text-[#A62A1E] dark:text-[#D4493A] shrink-0" />
                  ) : (
                    <Building2 className="w-4 h-4 text-[#A62A1E] dark:text-[#D4493A] shrink-0" />
                  )}
                  <span className="min-w-0">
                    <span className="block text-[13px] font-semibold text-[#1F1D1A] dark:text-[#F3EBDD] truncate">
                      {demoWorkspace === 'personal' ? 'Không gian cá nhân' : 'Không gian tổ chức'}
                    </span>
                    <span className="block text-[11.5px] text-[#6B6256] dark:text-[#B5AA9A]">
                      {demoWorkspace === 'personal' ? 'Chủ sở hữu' : active.label}
                    </span>
                  </span>
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-[#6B6256] transition-transform duration-200 ${switcherOpen ? 'rotate-180' : ''}`}
                />
              </button>

              <AnimatePresence>
                {switcherOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                    className="mt-2 p-1.5 rounded-xl border border-[#E4D9C3] dark:border-[#483E36] bg-[#FFFDF8] dark:bg-[#352E28] shadow-lg space-y-1 text-[12.5px]"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setDemoWorkspace('personal');
                        setSwitcherOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg cursor-pointer ${
                        demoWorkspace === 'personal'
                          ? 'bg-[#F8E9E4] dark:bg-[#462420] text-[#A62A1E] dark:text-[#E0685A] font-medium'
                          : 'hover:bg-[#F3ECDD] dark:hover:bg-[#2E2822] text-[#1F1D1A] dark:text-[#EDE4D5]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2">
                        <FolderLock className="w-3.5 h-3.5" />
                        Không gian cá nhân
                      </span>
                      {demoWorkspace === 'personal' && <Check className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDemoWorkspace('org');
                        setSwitcherOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg cursor-pointer ${
                        demoWorkspace === 'org'
                          ? 'bg-[#F8E9E4] dark:bg-[#462420] text-[#A62A1E] dark:text-[#E0685A] font-medium'
                          : 'hover:bg-[#F3ECDD] dark:hover:bg-[#2E2822] text-[#1F1D1A] dark:text-[#EDE4D5]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2">
                        <Building2 className="w-3.5 h-3.5" />
                        Không gian tổ chức
                      </span>
                      {demoWorkspace === 'org' && <Check className="w-3.5 h-3.5" />}
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Cột phải: Khung ứng dụng lấp đầy, ít khoảng trống thừa */}
          <div className="lg:col-span-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${active.id}-${demoWorkspace}`}
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: -10 }}
                transition={{ duration: reducedMotion ? 0.15 : 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="h-full rounded-2xl border border-[#E4D9C3] dark:border-[#483E36] bg-[#FFFDF8] dark:bg-[#352E28] shadow-[0_12px_30px_rgba(60,40,20,0.08)] overflow-hidden grid grid-cols-1 sm:grid-cols-12"
              >
                <div className="sm:col-span-4 border-b sm:border-b-0 sm:border-r border-[#EAE0CC] dark:border-[#443B33] p-4 bg-[#F7F1E4] dark:bg-[#2E2822] flex flex-col justify-between gap-4">
                  <div className="space-y-1">
                    {active.sidebarItems.map((item, idx) => (
                      <div
                        key={item}
                        className={`px-3 py-2 rounded-lg text-[13px] ${
                          idx === 0
                            ? 'bg-[#FFFDF8] dark:bg-[#352E28] text-[#A62A1E] dark:text-[#E0685A] font-semibold border border-[#E4D9C3] dark:border-[#483E36]'
                            : 'text-[#5B564C] dark:text-[#BFB4A3]'
                        }`}
                      >
                        {item}
                      </div>
                    ))}
                  </div>
                  <p className="px-3 text-[12px] text-[#7D7466] dark:text-[#A49989]">
                    {demoWorkspace === 'personal' ? 'Kho riêng tư' : active.label}
                  </p>
                </div>

                <div className="sm:col-span-8 p-6 flex flex-col justify-between gap-5">
                  <div className="space-y-2">
                    <h4 className="font-display text-2xl font-semibold text-[#1F1D1A] dark:text-[#F3EBDD]">
                      {demoWorkspace === 'personal' ? 'Kho “Tài liệu của tôi”' : active.homeTitle}
                    </h4>
                    <p className="text-[13.5px] text-[#5B564C] dark:text-[#C5BBA9] leading-relaxed">
                      {demoWorkspace === 'personal'
                        ? 'Tải lên tài liệu cá nhân, tạo thư mục và hỏi đáp AI tách biệt hoàn toàn.'
                        : active.homeSummary}
                    </p>
                  </div>

                  <div className="space-y-2">
                    {active.recentItems.map((line) => (
                      <div
                        key={line}
                        className="px-3.5 py-2.5 rounded-xl border border-[#E8DFCE] dark:border-[#443B33] bg-[#FAF6EC] dark:bg-[#2E2822] text-[13px] text-[#1F1D1A] dark:text-[#EDE4D5] flex items-center gap-2"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-[#A62A1E] dark:bg-[#D4493A] shrink-0" />
                        <span>{line}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
