import { useEffect, useState } from 'react';
import { FileText, Pause, Play, Search, ShieldCheck } from 'lucide-react';
import { useInView } from '../../hooks/useInView';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface DemoSource {
  id: number;
  code: string;
  title: string;
  page: number;
  excerpt: string;
}

interface DemoPhrase {
  text: string;
  sourceId?: number;
}

interface DemoScenario {
  id: string;
  question: string;
  phrases: DemoPhrase[];
  sources: DemoSource[];
}

const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: 'tot-nghiep',
    question: 'Điều kiện xét tốt nghiệp đại học gồm những gì?',
    phrases: [
      { text: 'Sinh viên được công nhận tốt nghiệp khi tích lũy đủ ' },
      { text: '125–150 tín chỉ, GPA ≥ 2.00', sourceId: 1 },
      { text: ', đạt ' },
      { text: 'chuẩn ngoại ngữ Bậc 3/6', sourceId: 2 },
      { text: ' và hoàn thành ' },
      { text: 'chứng chỉ GDQP–AN, GDTC.', sourceId: 3 },
    ],
    sources: [
      {
        id: 1,
        code: '1240/QĐ-ĐHCNTT',
        title: 'Quy chế đào tạo trình độ Đại học 2025',
        page: 22,
        excerpt: 'Điều 24: Tích lũy đủ 125–150 tín chỉ theo chương trình đào tạo, GPA toàn khóa đạt từ 2.00 trở lên.',
      },
      {
        id: 2,
        code: '418/TB-ĐT',
        title: 'Chuẩn đầu ra Ngoại ngữ & Tin học',
        page: 8,
        excerpt: 'Mục 2.1: Chứng chỉ tiếng Anh tương đương Bậc 3/6 theo Khung năng lực ngoại ngữ 6 bậc.',
      },
      {
        id: 3,
        code: '1240/QĐ-ĐHCNTT',
        title: 'Quy chế đào tạo trình độ Đại học 2025',
        page: 23,
        excerpt: 'Khoản 3: Hoàn thành chứng chỉ Giáo dục quốc phòng – an ninh và Giáo dục thể chất theo quy định.',
      },
    ],
  },
  {
    id: 'nckh',
    question: 'Định mức giờ nghiên cứu khoa học của giảng viên là bao nhiêu?',
    phrases: [
      { text: 'Giảng viên thực hiện tối thiểu ' },
      { text: '160–196 giờ chuẩn NCKH mỗi năm học', sourceId: 1 },
      { text: ', quy đổi từ ' },
      { text: 'bài báo khoa học hoặc đề tài', sourceId: 2 },
      { text: ' và nộp hồ sơ nghiệm thu ' },
      { text: 'trước ngày 15/05 hằng năm.', sourceId: 3 },
    ],
    sources: [
      {
        id: 1,
        code: '892/QĐ-KHCN',
        title: 'Quy định công tác Nghiên cứu khoa học 2026',
        page: 5,
        excerpt: 'Điều 6: Giảng viên đạt định mức 160 giờ chuẩn, Giảng viên chính đạt 196 giờ chuẩn mỗi năm học.',
      },
      {
        id: 2,
        code: 'PL02-KHCN',
        title: 'Phụ lục quy đổi sản phẩm khoa học',
        page: 11,
        excerpt: 'Bảng 1: Bài báo thuộc danh mục Scopus/WoS quy đổi 250–350 giờ chuẩn cho tác giả chính.',
      },
      {
        id: 3,
        code: '115/HD-KHCN',
        title: 'Hướng dẫn nghiệm thu đề tài cấp cơ sở',
        page: 14,
        excerpt: 'Mục 4: Hồ sơ nghiệm thu nộp trước ngày 15/05 hằng năm để tính giờ chuẩn năm học hiện hành.',
      },
    ],
  },
  {
    id: 'nang-luong',
    question: 'Điều kiện xét nâng bậc lương trước thời hạn đối với viên chức?',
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
        code: '512/QĐ-TCCB',
        title: 'Quy định chế độ nâng bậc lương viên chức',
        page: 9,
        excerpt: 'Điều 8: Lập thành tích xuất sắc được cấp có thẩm quyền công nhận bằng văn bản.',
      },
      {
        id: 2,
        code: '204/QC-TĐKT',
        title: 'Quy chế Thi đua – Khen thưởng 2025',
        page: 16,
        excerpt: 'Điều 14: Tỷ lệ viên chức được nâng bậc lương trước thời hạn không vượt quá 10% biên chế.',
      },
      {
        id: 3,
        code: '09/BB-HĐL',
        title: 'Hướng dẫn hồ sơ Hội đồng lương 2026',
        page: 3,
        excerpt: 'Mục II: Không thực hiện hai lần liên tiếp nâng bậc lương trước thời hạn do lập thành tích xuất sắc.',
      },
    ],
  },
];

type DemoPhase = 'typing' | 'scanning' | 'answering' | 'hold';

interface HeroDemoProps {
  className?: string;
}

export function HeroDemo({ className = '' }: HeroDemoProps) {
  const reducedMotion = useReducedMotion();
  const [containerRef, isInViewport] = useInView<HTMLDivElement>({
    once: false,
    threshold: 0.15,
    rootMargin: '0px',
  });

  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [phase, setPhase] = useState<DemoPhase>(() => (reducedMotion ? 'hold' : 'typing'));
  const [typedWords, setTypedWords] = useState(() =>
    reducedMotion ? DEMO_SCENARIOS[0].question.split(' ').length : 1
  );
  const [scanStep, setScanStep] = useState(() => (reducedMotion ? 3 : 0));
  const [visiblePhrases, setVisiblePhrases] = useState(() =>
    reducedMotion ? DEMO_SCENARIOS[0].phrases.length : 0
  );
  const [paused, setPaused] = useState(false);
  const [hoveredSourceId, setHoveredSourceId] = useState<number | null>(null);

  const scenario = DEMO_SCENARIOS[scenarioIdx];
  const questionWords = scenario.question.split(' ');

  // Trạng thái tĩnh hoàn chỉnh khi prefers-reduced-motion bật
  useEffect(() => {
    if (reducedMotion) {
      setPhase('hold');
      setTypedWords(questionWords.length);
      setScanStep(3);
      setVisiblePhrases(scenario.phrases.length);
    }
  }, [reducedMotion, questionWords.length, scenario.phrases.length]);

  // Chỉ chạy vòng lặp khi demo nằm trong khung nhìn và không bị tạm dừng (~10s/vòng)
  useEffect(() => {
    if (paused || reducedMotion || !isInViewport) return;

    if (phase === 'typing') {
      if (typedWords < questionWords.length) {
        const t = window.setTimeout(() => setTypedWords((v) => v + 1), 150);
        return () => window.clearTimeout(t);
      }
      const t = window.setTimeout(() => {
        setPhase('scanning');
        setScanStep(1);
      }, 260);
      return () => window.clearTimeout(t);
    }

    if (phase === 'scanning') {
      if (scanStep < 3) {
        const t = window.setTimeout(() => setScanStep((v) => v + 1), 320);
        return () => window.clearTimeout(t);
      }
      const t = window.setTimeout(() => {
        setPhase('answering');
        setVisiblePhrases(1);
      }, 260);
      return () => window.clearTimeout(t);
    }

    if (phase === 'answering') {
      if (visiblePhrases < scenario.phrases.length) {
        const t = window.setTimeout(() => setVisiblePhrases((v) => v + 1), 240);
        return () => window.clearTimeout(t);
      }
      const t = window.setTimeout(() => setPhase('hold'), 220);
      return () => window.clearTimeout(t);
    }

    // phase === 'hold'
    const t = window.setTimeout(() => {
      const next = (scenarioIdx + 1) % DEMO_SCENARIOS.length;
      setScenarioIdx(next);
      setPhase('typing');
      setTypedWords(1);
      setScanStep(0);
      setVisiblePhrases(0);
      setHoveredSourceId(null);
    }, 5200);

    return () => window.clearTimeout(t);
  }, [
    paused,
    reducedMotion,
    isInViewport,
    phase,
    typedWords,
    scanStep,
    visiblePhrases,
    scenarioIdx,
    questionWords.length,
    scenario.phrases.length,
  ]);

  const selectScenario = (idx: number) => {
    setScenarioIdx(idx);
    setHoveredSourceId(null);
    if (reducedMotion) {
      setPhase('hold');
      setTypedWords(DEMO_SCENARIOS[idx].question.split(' ').length);
      setScanStep(3);
      setVisiblePhrases(DEMO_SCENARIOS[idx].phrases.length);
    } else {
      setPhase('typing');
      setTypedWords(1);
      setScanStep(0);
      setVisiblePhrases(0);
    }
  };

  const showAnswer = phase === 'answering' || phase === 'hold';
  const showSeal = phase === 'hold' || visiblePhrases >= scenario.phrases.length;
  const activeExcerpt =
    scenario.sources.find((s) => s.id === hoveredSourceId) ?? scenario.sources[0];

  return (
    <div
      ref={containerRef}
      data-testid="hero-demo"
      className={`rounded-2xl border border-[#E4D9C3] dark:border-[#4A4037] bg-[#FFFDF8] dark:bg-[#352E28] text-[#1F1D1A] dark:text-[#F3EBDD] shadow-[0_12px_32px_rgba(60,40,20,0.09)] dark:shadow-[0_14px_34px_rgba(0,0,0,0.3)] overflow-hidden transition-colors ${className}`}
    >
      {/* Thanh đầu thẻ — sentence case, không chữ in hoa mã máy */}
      <div className="flex items-center justify-between gap-2 px-5 py-3 border-b border-[#EDE4D2] dark:border-[#443B33] bg-[#F8F3E8] dark:bg-[#2E2822]">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-2 h-2 rounded-full bg-[#A62A1E] dark:bg-[#D4493A] shrink-0" />
          <span className="text-[12.5px] font-medium text-[#5B564C] dark:text-[#C5BBA9] truncate">
            Hỏi đáp có dẫn chứng
          </span>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <span className="hidden sm:inline text-[12px] text-[#7D7466] dark:text-[#A49989]">Minh họa</span>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-pressed={paused}
            aria-label={paused ? 'Tiếp tục minh họa' : 'Tạm dừng minh họa'}
            data-testid="hero-demo-pause"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[#DFD3BD] dark:border-[#4E443B] text-[12px] font-medium text-[#4F473D] dark:text-[#DDD3C3] hover:border-[#A62A1E] dark:hover:border-[#D4493A] transition-colors duration-150 cursor-pointer"
          >
            {paused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
            <span>{paused ? 'Tiếp tục' : 'Tạm dừng'}</span>
          </button>
        </div>
      </div>

      <div className="p-5 space-y-4">
        {/* Ô câu hỏi — chiều cao cố định 1-2 dòng, gõ theo ranh giới từ */}
        <div className="rounded-xl border border-[#E6DCC8] dark:border-[#443B33] bg-[#F5EFE1] dark:bg-[#2A2420] px-4 py-3 flex items-center gap-2.5 min-h-[48px]">
          <Search className="w-4 h-4 text-[#A62A1E] dark:text-[#D4493A] shrink-0" />
          <p className="text-[14px] font-medium text-[#1F1D1A] dark:text-[#F3EBDD] leading-snug flex-1 truncate">
            {questionWords.slice(0, typedWords).join(' ')}
            {phase === 'typing' && !paused && !reducedMotion && (
              <span className="inline-block w-[2px] h-3.5 bg-[#A62A1E] dark:bg-[#D4493A] ml-1 align-middle animate-pulse" />
            )}
          </p>
        </div>

        {/* 3 chip nguồn sáng lần lượt khi đang tra cứu */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[12.5px] text-[#6B6256] dark:text-[#B5AA9A]">
              {phase === 'scanning' ? 'Đang tra cứu:' : 'Nguồn đối chiếu:'}
            </span>
            {scenario.sources.map((src, i) => {
              const isLit = scanStep > i || showAnswer;
              const isHovered = hoveredSourceId === src.id;
              return (
                <button
                  key={`${scenario.id}-${src.id}`}
                  type="button"
                  onMouseEnter={() => setHoveredSourceId(src.id)}
                  onMouseLeave={() => setHoveredSourceId(null)}
                  onFocus={() => setHoveredSourceId(src.id)}
                  onBlur={() => setHoveredSourceId(null)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[12px] transition-all duration-150 cursor-pointer ${
                    isHovered
                      ? 'bg-[#A62A1E] border-[#A62A1E] text-[#FFFDF8] dark:bg-[#D4493A] dark:border-[#D4493A]'
                      : isLit
                        ? 'bg-[#FFFDF8] dark:bg-[#352E28] border-[#DFD3BD] dark:border-[#52473D] text-[#1F1D1A] dark:text-[#F3EBDD] hover:border-[#A62A1E]'
                        : 'bg-[#F5EFE1]/60 dark:bg-[#2A2420]/60 border-[#EAE0CC] dark:border-[#3D352E] text-[#8E8476] opacity-55'
                  }`}
                >
                  <FileText className="w-3 h-3 shrink-0" />
                  <span className="font-mono text-[11px]">{src.code}</span>
                  <span className="font-mono text-[11px] opacity-80">Tr. {src.page}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5" role="tablist" aria-label="Chọn câu hỏi minh họa">
            {DEMO_SCENARIOS.map((sc, idx) => (
              <button
                key={sc.id}
                type="button"
                role="tab"
                aria-selected={idx === scenarioIdx}
                aria-label={`Ví dụ ${idx + 1}`}
                onClick={() => selectScenario(idx)}
                className={`h-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                  idx === scenarioIdx
                    ? 'w-5 bg-[#A62A1E] dark:bg-[#D4493A]'
                    : 'w-1.5 bg-[#D5C9B3] dark:bg-[#574C42] hover:bg-[#A62A1E]/60'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Khối câu trả lời + dấu mộc + đoạn gốc cố định chiều cao (CLS = 0) */}
        <div className="rounded-xl border border-[#E6DCC8] dark:border-[#463D35] bg-[#FAF6EC] dark:bg-[#2E2822] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 min-h-[24px]">
            <span className="text-[12.5px] font-medium text-[#5B564C] dark:text-[#C5BBA9]">
              Câu trả lời tổng hợp
            </span>

            {showSeal && (
              <span
                className={`${
                  reducedMotion ? '' : 'animate-seal-impact'
                } inline-flex items-center gap-1 px-2 py-0.5 rounded-[4px] border border-[#A62A1E]/80 dark:border-[#D4493A]/85 text-[#A62A1E] dark:text-[#E0685A] text-[10.5px] font-bold tracking-[0.04em] bg-[#F8E9E4] dark:bg-[#462420] shrink-0`}
              >
                <ShieldCheck className="w-3 h-3" />
                <span>ĐÃ XÁC THỰC</span>
              </span>
            )}
          </div>

          <div className="h-[68px] overflow-hidden">
            {showAnswer ? (
              <p className="text-[13.5px] leading-[1.6] text-[#1F1D1A] dark:text-[#EDE4D5] line-clamp-3">
                {scenario.phrases.slice(0, visiblePhrases).map((phrase, idx) => {
                  const isHighlighted =
                    phrase.sourceId !== undefined &&
                    (hoveredSourceId === phrase.sourceId ||
                      (hoveredSourceId === null && phrase.sourceId === 1 && showSeal));
                  return (
                    <span
                      key={`${scenario.id}-p-${idx}`}
                      className={
                        isHighlighted
                          ? 'paper-highlight animate-highlight-sweep px-0.5 text-inherit font-medium'
                          : ''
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
                <div className="h-2.5 w-9/12 rounded bg-[#E7DEC9] dark:bg-[#3F3730] animate-pulse" />
                <div className="h-2.5 w-6/12 rounded bg-[#E7DEC9] dark:bg-[#3F3730] animate-pulse" />
              </div>
            )}
          </div>

          {/* Đoạn trích gốc cố định chiều cao */}
          <div className="pt-2.5 border-t border-[#E8DFCE] dark:border-[#423931] min-h-[44px]">
            {showSeal ? (
              <p className="text-[12px] leading-relaxed text-[#5B564C] dark:text-[#BFB4A3] line-clamp-2">
                <span className="font-mono text-[11px] font-semibold text-[#A62A1E] dark:text-[#D4493A] mr-1.5">
                  {activeExcerpt.code} · Tr. {activeExcerpt.page}
                </span>
                <span className={hoveredSourceId ? 'paper-highlight px-0.5 text-[#1F1D1A] dark:text-[#F3EBDD]' : ''}>
                  “{activeExcerpt.excerpt}”
                </span>
              </p>
            ) : (
              <p className="text-[12px] text-[#8B8173] dark:text-[#988D7D]">
                Đoạn văn bản gốc sẽ hiện tại đây để đối chiếu.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
