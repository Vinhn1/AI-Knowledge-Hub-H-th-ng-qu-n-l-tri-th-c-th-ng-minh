import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Briefcase, GraduationCap, Landmark, ShieldCheck } from 'lucide-react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface UseCaseSpec {
  id: string;
  label: string;
  icon: typeof GraduationCap;
  question: string;
  answer: string;
  citation: string;
}

const USE_CASES: UseCaseSpec[] = [
  {
    id: 'school',
    label: 'Nhà trường',
    icon: GraduationCap,
    question: 'Sinh viên cần tích lũy bao nhiêu tín chỉ và chuẩn ngoại ngữ nào để tốt nghiệp?',
    answer: 'Hoàn thành 125–150 tín chỉ, GPA ≥ 2.00 và đạt chuẩn ngoại ngữ tối thiểu Bậc 3/6 theo khung năng lực Việt Nam.',
    citation: '1240/QĐ-ĐHCNTT · Tr. 22',
  },
  {
    id: 'agency',
    label: 'Cơ quan',
    icon: Landmark,
    question: 'Thời hạn lưu trữ hồ sơ công văn hành chính loại thường theo quy định là bao lâu?',
    answer: 'Hồ sơ hành chính thông thường được lưu trữ tối thiểu 10 năm tại bộ phận văn thư lưu trữ của đơn vị.',
    citation: '30/2020/NĐ-CP · Tr. 14',
  },
  {
    id: 'enterprise',
    label: 'Doanh nghiệp',
    icon: Briefcase,
    question: 'Quy trình đề xuất nghỉ phép năm trên 5 ngày cần những cấp nào phê duyệt?',
    answer: 'Cần Trưởng bộ phận xác nhận trước 7 ngày làm việc và Phòng Nhân sự phê duyệt trên hệ thống nội bộ.',
    citation: 'SOP-HR-04 · Tr. 06',
  },
];

export function UseCaseTabs() {
  const reducedMotion = useReducedMotion();
  const [activeId, setActiveId] = useState('school');
  const active = USE_CASES.find((u) => u.id === activeId) ?? USE_CASES[0];

  return (
    <section className="py-16 sm:py-22 bg-[#FBF8F1] dark:bg-[#2A2420] border-b border-[#E4D9C3] dark:border-[#3D352E]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 mb-8">
          <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1F1D1A] dark:text-[#F3EBDD] leading-tight">
            Tình huống sử dụng
          </h2>

          <div
            role="tablist"
            aria-label="Chọn lĩnh vực sử dụng"
            className="inline-flex items-center p-1 rounded-xl border border-[#E4D9C3] dark:border-[#483E36] bg-[#F3ECDD] dark:bg-[#352E28] self-start"
          >
            {USE_CASES.map((u) => {
              const Icon = u.icon;
              const selected = u.id === activeId;
              return (
                <button
                  key={u.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  data-testid={`usecase-tab-${u.id}`}
                  onClick={() => setActiveId(u.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[13px] font-medium transition-colors duration-150 cursor-pointer ${
                    selected
                      ? 'bg-[#A62A1E] dark:bg-[#D4493A] text-[#FFFDF8]'
                      : 'text-[#5B564C] dark:text-[#C5BBA9] hover:text-[#1F1D1A] dark:hover:text-[#F3EBDD]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{u.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={active.id}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: -10 }}
            transition={{ duration: reducedMotion ? 0.15 : 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-2xl border border-[#E4D9C3] dark:border-[#483E36] bg-[#FFFDF8] dark:bg-[#352E28] p-6 sm:p-8 space-y-5 shadow-[0_12px_30px_rgba(60,40,20,0.07)]"
          >
            {/* Câu hỏi */}
            <div className="px-4 py-3.5 rounded-xl bg-[#F5EFE1] dark:bg-[#2A2420] border border-[#E6DCC8] dark:border-[#443B33] text-[14.5px] font-medium text-[#1F1D1A] dark:text-[#F3EBDD]">
              “{active.question}”
            </div>

            {/* Trả lời + Chip nguồn */}
            <div className="space-y-3.5">
              <p className="text-[14.5px] leading-relaxed text-[#2C2420] dark:text-[#EDE4D5]">
                {active.answer}
              </p>

              <div className="pt-3 border-t border-[#ECE2CE] dark:border-[#443B33] flex items-center justify-between gap-3 flex-wrap">
                <span className="text-[12.5px] text-[#6B6256] dark:text-[#B5AA9A]">
                  Nguồn trích dẫn từ kho {active.label.toLowerCase()}
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[5px] border border-[#A62A1E]/65 dark:border-[#D4493A]/75 bg-[#F8E9E4] dark:bg-[#462420] text-[#A62A1E] dark:text-[#F09A8E] font-mono text-[11px] font-bold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{active.citation}</span>
                </span>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
