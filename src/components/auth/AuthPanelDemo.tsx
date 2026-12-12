import { useEffect, useState } from 'react';
import { FileText, Pause, Play, Search, ShieldCheck } from 'lucide-react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface AuthDemoSource {
  id: number;
  page: number;
  code: string;
  title: string;
  excerpt: string;
}

interface AuthDemoPhrase {
  text: string;
  sourceId?: number;
}

interface AuthDemoScenario {
  id: string;
  question: string;
  phrases: AuthDemoPhrase[];
  sources: AuthDemoSource[];
}

const AUTH_SCENARIOS: AuthDemoScenario[] = [
  {
    id: 'tot-nghiep',
    question: 'Điều kiện xét tốt nghiệp đại học gồm những gì?',
    phrases: [
      { text: 'Sinh viên cần tích lũy đủ ' },
      { text: '125–150 tín chỉ và GPA ≥ 2.00', sourceId: 1 },
      { text: ', đạt ' },
      { text: 'chuẩn ngoại ngữ Bậc 3/6', sourceId: 2 },
      { text: ' và hoàn thành ' },
      { text: 'chứng chỉ GDQP–AN, GDTC theo quy định.', sourceId: 3 },
    ],
    sources: [
      {
        id: 1,
        page: 22,
        code: '1240/QĐ-ĐHCNTT',
        title: 'Quy chế đào tạo trình độ Đại học 2025',
        excerpt: 'Điều 24: Tích lũy đủ 125–150 tín chỉ, điểm trung bình toàn khóa từ 2.00 trở lên.',
      },
      {
        id: 2,
        page: 8,
        code: '418/TB-ĐT',
        title: 'Chuẩn đầu ra Ngoại ngữ & Tin học',
        excerpt: 'Mục 2.1: Chứng chỉ tiếng Anh tương đương Bậc 3/6 theo Khung 6 bậc Việt Nam.',
      },
      {
        id: 3,
        page: 23,
        code: '1240/QĐ-ĐHCNTT',
        title: 'Quy chế đào tạo trình độ Đại học 2025',
        excerpt: 'Khoản 3: Hoàn thành chứng chỉ Giáo dục quốc phòng – an ninh và Giáo dục thể chất.',
      },
    ],
  },
  {
    id: 'nckh',
    question: 'Định mức giờ nghiên cứu khoa học của giảng viên là bao nhiêu?',
    phrases: [
      { text: 'Giảng viên thực hiện tối thiểu ' },
      { text: '160–196 giờ chuẩn mỗi năm học', sourceId: 1 },
      { text: ', quy đổi từ ' },
      { text: 'bài báo khoa học hoặc đề tài', sourceId: 2 },
      { text: ' và nộp hồ sơ nghiệm thu ' },
      { text: 'trước ngày 15/05 hằng năm.', sourceId: 3 },
    ],
    sources: [
      {
        id: 1,
        page: 5,
        code: '892/QĐ-KHCN',
        title: 'Quy định công tác Nghiên cứu khoa học 2026',
        excerpt: 'Điều 6: Định mức 160 giờ chuẩn cho Giảng viên và 196 giờ cho Giảng viên chính.',
      },
      {
        id: 2,
        page: 11,
        code: 'PL02-KHCN',
        title: 'Phụ lục quy đổi sản phẩm khoa học',
        excerpt: 'Bảng 1: Bài báo thuộc danh mục Scopus/WoS quy đổi 250–350 giờ chuẩn.',
      },
      {
        id: 3,
        page: 14,
        code: '115/HD-KHCN',
        title: 'Hướng dẫn nghiệm thu đề tài cấp cơ sở',
        excerpt: 'Mục 4: Hồ sơ nghiệm thu nộp trước ngày 15/05 để tính giờ chuẩn năm học.',
      },
    ],
  },
  {
    id: 'nang-luong',
    question: 'Điều kiện xét nâng bậc lương trước thời hạn là gì?',
    phrases: [
      { text: 'Viên chức lập ' },
      { text: 'thành tích xuất sắc được công nhận', sourceId: 1 },
      { text: ', nằm trong ' },
      { text: 'tỷ lệ tối đa 10% biên chế', sourceId: 2 },
      { text: ' và ' },
      { text: 'không nâng trước hạn hai lần liên tiếp.', sourceId: 3 },
    ],
    sources: [
      {
        id: 1,
        page: 9,
        code: '512/QĐ-TCCB',
        title: 'Quy định chế độ nâng bậc lương viên chức',
        excerpt: 'Điều 8: Lập thành tích xuất sắc được cấp có thẩm quyền công nhận bằng văn bản.',
      },
      {
        id: 2,
        page: 16,
        code: '204/QC-TĐKT',
        title: 'Quy chế Thi đua – Khen thưởng 2025',
        excerpt: 'Điều 14: Tỷ lệ nâng bậc lương trước thời hạn không vượt quá 10% biên chế.',
      },
      {
        id: 3,
        page: 3,
        code: '09/BB-HĐL',
        title: 'Hướng dẫn hồ sơ Hội đồng lương 2026',
        excerpt: 'Mục II: Không thực hiện hai lần liên tiếp nâng bậc lương trước thời hạn.',
      },
    ],
  },
];

type Phase = 'typing' | 'revealing' | 'hold';

export function AuthPanelDemo() {
  const reducedMotion = useReducedMotion();
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [phase, setPhase] = useState<Phase>(() => (reducedMotion ? 'hold' : 'hold'));
  const [typedWords, setTypedWords] = useState(() =>
    AUTH_SCENARIOS[0].question.split(' ').length
  );
  const [visiblePhrases, setVisiblePhrases] = useState(() => AUTH_SCENARIOS[0].phrases.length);
  const [paused, setPaused] = useState(false);
  const [hoveredSourceId, setHoveredSourceId] = useState<number | null>(null);

  const scenario = AUTH_SCENARIOS[scenarioIdx];
  const questionWords = scenario.question.split(' ');

  // Nếu bật prefers-reduced-motion, luôn giữ trạng thái đầy đủ tĩnh
  useEffect(() => {
    if (reducedMotion) {
      setPhase('hold');
      setTypedWords(questionWords.length);
      setVisiblePhrases(scenario.phrases.length);
    }
  }, [reducedMotion, questionWords.length, scenario.phrases.length]);

  // Chạy vòng lặp theo ranh giới từ (không bao giờ cắt chữ giữa từ!)
  useEffect(() => {
    if (paused || reducedMotion) return;

    if (phase === 'typing') {
      if (typedWords < questionWords.length) {
        const t = window.setTimeout(() => setTypedWords((v) => v + 1), 130);
        return () => window.clearTimeout(t);
      }
      const t = window.setTimeout(() => {
        setPhase('revealing');
        setVisiblePhrases(1);
      }, 280);
      return () => window.clearTimeout(t);
    }

    if (phase === 'revealing') {
      if (visiblePhrases < scenario.phrases.length) {
        const t = window.setTimeout(() => setVisiblePhrases((v) => v + 1), 240);
        return () => window.clearTimeout(t);
      }
      const t = window.setTimeout(() => setPhase('hold'), 220);
      return () => window.clearTimeout(t);
    }

    // phase === 'hold'
    const t = window.setTimeout(() => {
      const next = (scenarioIdx + 1) % AUTH_SCENARIOS.length;
      setScenarioIdx(next);
      setPhase('typing');
      setTypedWords(1);
      setVisiblePhrases(0);
      setHoveredSourceId(null);
    }, 4500);

    return () => window.clearTimeout(t);
  }, [paused, reducedMotion, phase, typedWords, visiblePhrases, scenarioIdx, questionWords.length, scenario.phrases.length]);

  const selectScenario = (idx: number) => {
    setScenarioIdx(idx);
    setHoveredSourceId(null);
    if (reducedMotion) {
      setPhase('hold');
      setTypedWords(AUTH_SCENARIOS[idx].question.split(' ').length);
      setVisiblePhrases(AUTH_SCENARIOS[idx].phrases.length);
    } else {
      setPhase('typing');
      setTypedWords(1);
      setVisiblePhrases(0);
    }
  };

  const displayedQuestion = questionWords.slice(0, typedWords).join(' ');
  const showSeal = phase === 'hold' || visiblePhrases >= scenario.phrases.length;
  const activeTooltipSource = scenario.sources.find((s) => s.id === hoveredSourceId) ?? null;

  return (
    <div
      data-testid="hero-demo"
      className="rounded-2xl bg-[#FCFAF4] dark:bg-[#352E28] border border-[#E4D9C3] dark:border-[#4A4037] shadow-[0_12px_32px_rgba(60,40,20,0.10)] dark:shadow-[0_14px_34px_rgba(0,0,0,0.32)] overflow-visible transition-colors"
    >
      {/* Thanh trên gọn: nhãn thường sentence case + Dữ liệu minh họa + Tạm dừng */}
      <div className="flex items-center justify-between gap-2 px-5 py-3 border-b border-[#EDE4D2] dark:border-[#443B33]">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#A62A1E] dark:bg-[#D4493A] shrink-0" />
          <span className="text-[12.5px] font-medium text-[#5E564B] dark:text-[#C5BBA9]">
            Trả lời từ tài liệu đã tải lên
          </span>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <span className="text-[11.5px] text-[#857A6B] dark:text-[#9E9383]">Dữ liệu minh họa</span>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-pressed={paused}
            aria-label={paused ? 'Tiếp tục minh họa' : 'Tạm dừng minh họa'}
            data-testid="hero-demo-pause"
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-[#E2D6C0] dark:border-[#4E443B] text-[11.5px] font-medium text-[#524A40] dark:text-[#DDD3C3] hover:border-[#A62A1E] dark:hover:border-[#D4493A] transition-colors cursor-pointer"
          >
            {paused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
            <span>{paused ? 'Chạy tiếp' : 'Tạm dừng'}</span>
          </button>
        </div>
      </div>

      <div className="p-5 [@media(max-height:780px)]:p-4 space-y-3.5 [@media(max-height:780px)]:space-y-3">
        {/* (1) Thẻ câu hỏi 1 dòng — gõ theo ranh giới từ */}
        <div className="rounded-xl bg-[#F5EFE1] dark:bg-[#2B2520] border border-[#E6DCC8] dark:border-[#443B33] px-3.5 py-2.5 flex items-center gap-2.5">
          <Search className="w-4 h-4 text-[#A62A1E] dark:text-[#D4493A] shrink-0" />
          <p className="text-[13.5px] font-medium text-[#1F1D1A] dark:text-[#F3EBDD] truncate flex-1">
            {displayedQuestion}
            {phase === 'typing' && !paused && !reducedMotion && (
              <span className="inline-block w-[2px] h-3.5 bg-[#A62A1E] dark:bg-[#D4493A] ml-1 align-middle animate-pulse" />
            )}
          </p>
        </div>

        {/* (2) Thẻ câu trả lời cố định chiều cao + (3) Con dấu góc không che chữ */}
        <div className="rounded-xl bg-[#FAF6EC] dark:bg-[#2E2822] border border-[#E8DFCE] dark:border-[#463D35] p-4 [@media(max-height:780px)]:p-3.5">
          <div className="flex items-center justify-between gap-2 mb-2.5 min-h-[24px]">
            <span className="text-[12px] font-medium text-[#6C6255] dark:text-[#B5AA9A]">
              Câu trả lời tổng hợp
            </span>

            {showSeal ? (
              <span className="animate-seal-impact inline-flex items-center gap-1 px-2 py-0.5 rounded-[4px] border border-[#A62A1E]/80 dark:border-[#D4493A]/85 text-[#A62A1E] dark:text-[#E0685A] font-mono text-[10px] font-bold tracking-[0.04em] bg-[#FDF1EE] dark:bg-[#462420] shrink-0">
                <ShieldCheck className="w-3 h-3" />
                <span>ĐÃ XÁC THỰC · 3 NGUỒN</span>
              </span>
            ) : (
              <span className="text-[11.5px] text-[#8A7F70] dark:text-[#9C9182]">
                Đang đối chiếu nguồn…
              </span>
            )}
          </div>

          {/* Chiều cao cố định 3 dòng để không bao giờ nhảy bố cục */}
          <div className="h-[66px] overflow-hidden">
            {visiblePhrases > 0 ? (
              <p className="text-[13.5px] leading-[1.6] text-[#282420] dark:text-[#EDE4D5] line-clamp-3">
                {scenario.phrases.slice(0, visiblePhrases).map((phrase, idx) => {
                  const highlighted =
                    phrase.sourceId !== undefined &&
                    (hoveredSourceId === phrase.sourceId ||
                      (hoveredSourceId === null && phrase.sourceId === 1 && showSeal));
                  return (
                    <span
                      key={`${scenario.id}-p-${idx}`}
                      className={
                        highlighted
                          ? 'rounded-[3px] px-0.5 bg-[#F5E096]/75 dark:bg-[#C69A32]/35 text-inherit transition-colors duration-200'
                          : 'transition-colors duration-200'
                      }
                    >
                      {phrase.text}
                    </span>
                  );
                })}
              </p>
            ) : (
              <div className="space-y-2 pt-1" aria-hidden="true">
                <div className="h-2.5 w-11/12 rounded bg-[#E7DEC9] dark:bg-[#3F3730] animate-pulse" />
                <div className="h-2.5 w-4/5 rounded bg-[#E7DEC9] dark:bg-[#3F3730] animate-pulse" />
                <div className="h-2.5 w-3/5 rounded bg-[#E7DEC9] dark:bg-[#3F3730] animate-pulse" />
              </div>
            )}
          </div>

          {/* (4) 3 chip nguồn gọn dạng "Tr. 22", "Tr. 8", "Tr. 23" + tooltip khi rê chuột */}
          <div className="relative mt-3 pt-2.5 border-t border-[#EAE1CF] dark:border-[#423931] flex items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[12px] text-[#7A7062] dark:text-[#A99E8E] mr-1">Nguồn:</span>
              {scenario.sources.map((src) => {
                const isHovered = hoveredSourceId === src.id;
                return (
                  <button
                    key={src.id}
                    type="button"
                    onMouseEnter={() => setHoveredSourceId(src.id)}
                    onMouseLeave={() => setHoveredSourceId(null)}
                    onFocus={() => setHoveredSourceId(src.id)}
                    onBlur={() => setHoveredSourceId(null)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-[12px] font-medium transition-colors cursor-pointer ${
                      isHovered
                        ? 'bg-[#A62A1E] border-[#A62A1E] text-[#FCFAF4] dark:bg-[#D4493A] dark:border-[#D4493A]'
                        : 'bg-[#FCFAF4] dark:bg-[#352E28] border-[#DFD3BD] dark:border-[#51463C] text-[#4C443B] dark:text-[#E5DAC8] hover:border-[#A62A1E] dark:hover:border-[#D4493A]'
                    }`}
                  >
                    <FileText className="w-3 h-3 opacity-80" />
                    <span>Tr. {src.page}</span>
                  </button>
                );
              })}
            </div>

            {/* Chấm chọn 3 ví dụ */}
            <div className="flex items-center gap-1.5" role="tablist" aria-label="Chọn ví dụ minh họa">
              {AUTH_SCENARIOS.map((sc, idx) => (
                <button
                  key={sc.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === scenarioIdx}
                  aria-label={`Ví dụ ${idx + 1}`}
                  onClick={() => selectScenario(idx)}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === scenarioIdx
                      ? 'w-5 bg-[#A62A1E] dark:bg-[#D4493A]'
                      : 'w-1.5 bg-[#D5C9B3] dark:bg-[#574C42] hover:bg-[#A62A1E]/60'
                  }`}
                />
              ))}
            </div>

            {/* Tooltip hiện đầy đủ tên văn bản và đoạn trích khi rê chuột vào chip */}
            {activeTooltipSource && (
              <div
                role="tooltip"
                className="absolute left-0 right-0 bottom-full mb-2 z-30 p-3 rounded-xl bg-[#1F1D1A] dark:bg-[#1B1714] text-[#F7F2E8] border border-[#3B342D] shadow-xl text-[12px] leading-relaxed"
              >
                <p className="font-semibold text-[#F7F2E8]">
                  {activeTooltipSource.title}{' '}
                  <span className="font-mono text-[11px] font-normal text-[#E07A6E]">
                    ({activeTooltipSource.code} · Tr. {activeTooltipSource.page})
                  </span>
                </p>
                <p className="mt-1 text-[#CFC6B8]">“{activeTooltipSource.excerpt}”</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
