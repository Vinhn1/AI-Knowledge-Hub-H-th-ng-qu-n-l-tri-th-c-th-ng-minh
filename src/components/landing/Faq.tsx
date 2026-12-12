import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Plus } from 'lucide-react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface FaqItem {
  q: string;
  a: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    q: 'AI có tự bịa câu trả lời khi không có tài liệu liên quan không?',
    a: 'Không. AI chỉ tổng hợp từ kho bạn được xem và từ chối trả lời khi không tìm thấy căn cứ.',
  },
  {
    q: 'Hệ thống hỗ trợ những định dạng tài liệu nào?',
    a: 'Hỗ trợ PDF, DOCX, XLSX, TXT và tài liệu scan hình ảnh nhờ bộ nhận diện chữ tiếng Việt OCR.',
  },
  {
    q: 'Cá nhân chưa thuộc tổ chức nào có dùng được hệ thống không?',
    a: 'Có. Khi đăng ký, bạn nhận sẵn Không gian cá nhân và kho “Tài liệu của tôi” để hỏi đáp AI ngay.',
  },
  {
    q: 'Dữ liệu giữa không gian cá nhân và các tổ chức có bị trộn lẫn không?',
    a: 'Không. Tài liệu, tìm kiếm và lịch sử hỏi đáp được tách biệt chặt theo từng không gian và vai trò.',
  },
  {
    q: 'Mỗi câu trả lời của AI có kiểm chứng được trên văn bản gốc không?',
    a: 'Có. Mỗi câu trả lời gắn tên văn bản và số trang; bấm vào để mở ngay đoạn gốc được tô sáng.',
  },
];

export function Faq() {
  const reducedMotion = useReducedMotion();
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section
      id="cau-hoi-thuong-gap"
      className="scroll-mt-20 py-16 sm:py-22 bg-[#F3ECDD] dark:bg-[#231E1A] border-b border-[#E4D9C3] dark:border-[#3D352E]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-4">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1F1D1A] dark:text-[#F3EBDD] leading-tight">
              Câu hỏi thường gặp
            </h2>
          </div>

          <div className="lg:col-span-8 divide-y divide-[#DFD4BE] dark:divide-[#3D352E] border-y border-[#DFD4BE] dark:border-[#3D352E]">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div key={item.q} className="py-1">
                  <button
                    type="button"
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    data-testid={`faq-trigger-${idx}`}
                    className="w-full py-4 flex items-center justify-between gap-4 text-left cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A62A1E] rounded"
                  >
                    <span className="font-display text-[17px] sm:text-[18px] font-semibold text-[#1F1D1A] dark:text-[#F3EBDD] group-hover:text-[#A62A1E] dark:group-hover:text-[#D4493A] transition-colors duration-150">
                      {item.q}
                    </span>
                    <span
                      className={`w-7 h-7 rounded-full border border-[#D8CBB3] dark:border-[#483E36] bg-[#FFFDF8] dark:bg-[#352E28] flex items-center justify-center shrink-0 text-[#5B564C] dark:text-[#C5BBA9] transition-transform duration-200 ${
                        isOpen
                          ? 'rotate-45 border-[#A62A1E] dark:border-[#D4493A] text-[#A62A1E] dark:text-[#D4493A]'
                          : ''
                      }`}
                    >
                      <Plus className="w-4 h-4" />
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: reducedMotion ? 0 : -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: reducedMotion ? 0 : -4 }}
                        transition={{
                          duration: reducedMotion ? 0.15 : 0.22,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                      >
                        <p className="pb-4 pr-10 text-[14px] text-[#5B564C] dark:text-[#C5BBA9] leading-relaxed">
                          {item.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
