import { useState, type ReactNode } from 'react';
import type { AnswerSource } from '../../types/entities';
import { parseCitationTokens } from '../../utils/knowledgeEngine';
import { SealStamp } from './ArchivalPrimitives';

interface MarkdownRendererProps {
  content: string;
  sources?: AnswerSource[];
  activeCitationIndex?: number | null;
  onlySourcedMode?: boolean;
  animateStamps?: boolean;
  onCitationClick?: (citationIndex: number) => void;
  onCitationHover?: (citationIndex: number) => void;
}

/**
 * Tách phần kết luận đầu tiên (1–3 câu) và phần chi tiết (bảng/danh sách mở rộng)
 * để ưu tiên trình bày kết luận lên đầu.
 */
export function splitConclusionAndDetails(content: string): {
  conclusion: string;
  details: string;
} {
  const blocks = content
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean);

  if (blocks.length <= 1) {
    return { conclusion: content.trim(), details: '' };
  }

  // Giữ đoạn mở đầu (hoặc 2 đoạn ngắn nếu đoạn 1 là tiêu đề ngắn) làm kết luận
  const firstIsHeading = blocks[0].startsWith('###');
  if (firstIsHeading && blocks.length >= 2) {
    return {
      conclusion: blocks.slice(0, 2).join('\n\n'),
      details: blocks.slice(2).join('\n\n'),
    };
  }

  return {
    conclusion: blocks[0],
    details: blocks.slice(1).join('\n\n'),
  };
}

/**
 * Render Markdown theo phong cách giấy lưu trữ kèm con dấu trích dẫn "Tr.22" có hover preview.
 */
export function MarkdownRenderer({
  content,
  sources = [],
  activeCitationIndex,
  onlySourcedMode = false,
  animateStamps = false,
  onCitationClick,
  onCitationHover,
}: MarkdownRendererProps) {
  const lines = content.split('\n');
  const blocks: ReactNode[] = [];
  let hiddenCount = 0;

  const hasCitation = (txt: string) => /\[\d+\]/.test(txt);

  let i = 0;
  while (i < lines.length) {
    const line = lines[i].trim();
    if (!line) {
      i += 1;
      continue;
    }

    // Bảng Markdown tối giản bằng đường kẻ mảnh
    if (line.startsWith('|') && i + 1 < lines.length && lines[i + 1].trim().startsWith('|')) {
      const tableLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        tableLines.push(lines[i].trim());
        i += 1;
      }
      const parseRow = (row: string) =>
        row
          .split('|')
          .slice(1, -1)
          .map((c) => c.trim());

      const headers = parseRow(tableLines[0]);
      const dataRows = tableLines.slice(2).map(parseRow);

      blocks.push(
        <div key={`tbl-${i}`} className="my-4 overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-ink-800/25 dark:border-paper-200/20 text-ink-600 dark:text-night-400">
                {headers.map((h, hIdx) => (
                  <th key={hIdx} className="py-2 pr-4 font-semibold text-xs">
                    <InlineContent
                      text={h}
                      sources={sources}
                      activeCitationIndex={activeCitationIndex}
                      animateStamps={animateStamps}
                      onCitationClick={onCitationClick}
                      onCitationHover={onCitationHover}
                    />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-paper-300/70 dark:divide-night-800">
              {dataRows.map((cells, rIdx) => {
                const rowText = cells.join(' ');
                const rowMuted = onlySourcedMode && sources.length > 0 && !hasCitation(rowText);
                return (
                  <tr key={rIdx} className={rowMuted ? 'opacity-35' : ''}>
                    {cells.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className="py-2.5 pr-4 text-ink-800 dark:text-paper-200 align-top leading-relaxed"
                      >
                        <InlineContent
                          text={cell}
                          sources={sources}
                          activeCitationIndex={activeCitationIndex}
                          animateStamps={animateStamps}
                          onCitationClick={onCitationClick}
                          onCitationHover={onCitationHover}
                        />
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Ghi chú trích dẫn (không dùng khung dày hay border-l-4)
    if (line.startsWith('> ')) {
      const quoteText = line.slice(2);
      blocks.push(
        <blockquote
          key={`bq-${i}`}
          className="my-3 py-2.5 border-y border-paper-300 dark:border-night-800 text-sm italic text-ink-700 dark:text-paper-200 leading-relaxed"
        >
          <InlineContent
            text={quoteText}
            sources={sources}
            activeCitationIndex={activeCitationIndex}
            animateStamps={animateStamps}
            onCitationClick={onCitationClick}
            onCitationHover={onCitationHover}
          />
        </blockquote>
      );
      i += 1;
      continue;
    }

    // Tiêu đề H3
    if (line.startsWith('### ')) {
      blocks.push(
        <h4
          key={`h3-${i}`}
          className="font-display text-[15px] font-semibold text-ink-900 dark:text-paper-100 mt-4 mb-1.5"
        >
          <InlineContent
            text={line.slice(4)}
            sources={sources}
            activeCitationIndex={activeCitationIndex}
            animateStamps={animateStamps}
            onCitationClick={onCitationClick}
            onCitationHover={onCitationHover}
          />
        </h4>
      );
      i += 1;
      continue;
    }

    // Danh sách bullet
    if (line.startsWith('- ') || line.startsWith('* ')) {
      const listItems: string[] = [];
      while (i < lines.length && (lines[i].trim().startsWith('- ') || lines[i].trim().startsWith('* '))) {
        listItems.push(lines[i].trim().slice(2));
        i += 1;
      }
      const visibleItems =
        onlySourcedMode && sources.length > 0
          ? listItems.filter((item) => {
              if (hasCitation(item)) return true;
              hiddenCount += 1;
              return false;
            })
          : listItems;

      if (visibleItems.length > 0) {
        blocks.push(
          <ul
            key={`ul-${i}`}
            className="my-2.5 space-y-1.5 pl-4 list-disc text-sm text-ink-800 dark:text-paper-200"
          >
            {visibleItems.map((item, idx) => (
              <li key={idx} className="leading-relaxed">
                <InlineContent
                  text={item}
                  sources={sources}
                  activeCitationIndex={activeCitationIndex}
                  animateStamps={animateStamps}
                  onCitationClick={onCitationClick}
                  onCitationHover={onCitationHover}
                />
              </li>
            ))}
          </ul>
        );
      }
      continue;
    }

    // Đoạn văn bản thường
    if (onlySourcedMode && sources.length > 0 && !hasCitation(line)) {
      hiddenCount += 1;
      i += 1;
      continue;
    }

    blocks.push(
      <p key={`p-${i}`} className="text-[15px] text-ink-800 dark:text-paper-200 leading-[1.7] my-2">
        <InlineContent
          text={line}
          sources={sources}
          activeCitationIndex={activeCitationIndex}
          animateStamps={animateStamps}
          onCitationClick={onCitationClick}
          onCitationHover={onCitationHover}
        />
      </p>
    );
    i += 1;
  }

  return (
    <div>
      {blocks}
      {onlySourcedMode && hiddenCount > 0 && (
        <p className="mt-3 pt-2 border-t border-paper-300/70 dark:border-night-800 text-xs text-ink-500 dark:text-night-400">
          Đã ẩn {hiddenCount} đoạn không gắn dấu nguồn.
        </p>
      )}
    </div>
  );
}

function InlineContent({
  text,
  sources,
  activeCitationIndex,
  animateStamps,
  onCitationClick,
  onCitationHover,
}: {
  text: string;
  sources: AnswerSource[];
  activeCitationIndex?: number | null;
  animateStamps?: boolean;
  onCitationClick?: (citationIndex: number) => void;
  onCitationHover?: (citationIndex: number) => void;
}) {
  const tokens = parseCitationTokens(text);
  return (
    <>
      {tokens.map((token, idx) => {
        if (token.type === 'citation' && token.index !== undefined) {
          const source = sources.find((s) => s.citationIndex === token.index);
          return (
            <CitationStampPopover
              key={`cit-${idx}`}
              index={token.index}
              source={source}
              isActive={activeCitationIndex === token.index}
              animate={animateStamps}
              onClick={() => onCitationClick?.(token.index!)}
              onHover={() => onCitationHover?.(token.index!)}
            />
          );
        }

        const parts = token.value.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
        return (
          <span key={`txt-${idx}`}>
            {parts.map((part, pIdx) => {
              if (part.startsWith('**') && part.endsWith('**')) {
                return (
                  <strong key={pIdx} className="font-semibold text-ink-900 dark:text-paper-100">
                    {part.slice(2, -2)}
                  </strong>
                );
              }
              if (part.startsWith('*') && part.endsWith('*')) {
                return (
                  <em key={pIdx} className="italic text-ink-600 dark:text-night-400">
                    {part.slice(1, -1)}
                  </em>
                );
              }
              return part;
            })}
          </span>
        );
      })}
    </>
  );
}

function CitationStampPopover({
  index,
  source,
  isActive,
  animate,
  onClick,
  onHover,
}: {
  index: number;
  source?: AnswerSource;
  isActive: boolean;
  animate?: boolean;
  onClick: () => void;
  onHover: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const isExpired = source?.legalStatus === 'expired';

  return (
    <span
      className="relative inline-block align-baseline mx-1"
      onMouseEnter={() => {
        setHovered(true);
        onHover();
      }}
      onMouseLeave={() => setHovered(false)}
    >
      <SealStamp
        citationIndex={index}
        pageNumber={source?.pageNumber}
        expired={isExpired}
        active={isActive}
        animate={animate}
        animationDelayMs={Math.max(0, (index - 1) * 110)}
        onClick={() => {
          setHovered(false);
          onClick();
        }}
        ariaLabel={`Đối chiếu trang ${source?.pageNumber ?? index}: ${source?.documentTitle ?? ''}`}
      />

      {hovered && source && (
        <span
          role="tooltip"
          className="pointer-events-none absolute left-0 top-full mt-2 z-40 w-72 p-3 rounded-md bg-ink-900 dark:bg-night-850 text-paper-100 border border-night-700 shadow-xl text-left block"
        >
          <span className="flex items-center justify-between gap-2 text-[11px] font-mono text-paper-300">
            <span>
              {source.documentNumber ?? source.repositoryName} · Tr.{source.pageNumber}
            </span>
            {isExpired && <span className="text-seal-400 font-semibold">HẾT HIỆU LỰC</span>}
          </span>
          <span className="text-xs font-semibold text-paper-50 mt-1 line-clamp-1">
            {source.documentTitle}
          </span>
          <span className="text-xs text-paper-200/85 mt-1.5 line-clamp-2 leading-relaxed">
            &ldquo;
            {source.excerpt.length > 130 ? `${source.excerpt.slice(0, 128).trimEnd()}…` : source.excerpt}
            &rdquo;
          </span>
        </span>
      )}
    </span>
  );
}
