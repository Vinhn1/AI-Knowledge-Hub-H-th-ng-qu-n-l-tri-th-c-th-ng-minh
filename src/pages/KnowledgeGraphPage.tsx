import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Maximize2, Search, X, ZoomIn, ZoomOut } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { useWorkspaceScope } from '../hooks/useWorkspaceScope';
import { buildKnowledgeGraph, normalizeVietnamese } from '../utils/knowledgeEngine';
import { ArchivalHeading, KhoSubNav } from '../components/ui/ArchivalPrimitives';

const CANVAS_W = 880;
const CANVAS_H = 530;

export function KnowledgeGraphPage() {
  const navigate = useNavigate();
  const {
    documents: accessibleDocs,
    repositories: accessibleRepos,
    activeWorkspaceId,
    workspaceCacheVersion,
    wsPath,
  } = useWorkspaceScope();
  const openDocumentPreview = useAppStore((s) => s.openDocumentPreview);

  const [repoFilter, setRepoFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [onlyLegalLinks, setOnlyLegalLinks] = useState(false);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [manualZoom, setManualZoom] = useState(1);

  useEffect(() => {
    setRepoFilter('all');
    setSearchTerm('');
    setSelectedNodeId(null);
    setManualZoom(1);
  }, [activeWorkspaceId, workspaceCacheVersion]);

  const filteredDocs = useMemo(() => {
    const norm = normalizeVietnamese(searchTerm);
    return accessibleDocs
      .filter((d) => {
        if (repoFilter !== 'all' && d.repositoryId !== repoFilter) return false;
        if (
          norm &&
          !normalizeVietnamese(`${d.title} ${d.metadata.documentNumber ?? ''} ${d.topics.join(' ')}`).includes(
            norm
          )
        ) {
          return false;
        }
        return true;
      })
      .slice(0, 16);
  }, [accessibleDocs, repoFilter, searchTerm]);

  const graph = useMemo(
    () => buildKnowledgeGraph(filteredDocs, accessibleRepos),
    [filteredDocs, accessibleRepos]
  );

  const layout = useMemo(() => {
    const concepts = graph.nodes.filter((n) => n.type === 'concept');
    const docs = graph.nodes.filter((n) => n.type === 'document');
    const map = new Map<string, { x: number; y: number }>();

    const cx = CANVAS_W / 2;
    const cy = CANVAS_H / 2;

    concepts.forEach((node, idx) => {
      const angle = (idx / Math.max(1, concepts.length)) * Math.PI * 2 - Math.PI / 2;
      map.set(node.id, {
        x: cx + Math.cos(angle) * 128,
        y: cy + Math.sin(angle) * 105,
      });
    });

    docs.forEach((node, idx) => {
      const angle = (idx / Math.max(1, docs.length)) * Math.PI * 2 - Math.PI / 2;
      map.set(node.id, {
        x: cx + Math.cos(angle) * 336,
        y: cy + Math.sin(angle) * 212,
      });
    });

    return map;
  }, [graph]);

  const activeNode = useMemo(
    () => (selectedNodeId ? graph.nodes.find((n) => n.id === selectedNodeId) ?? null : null),
    [graph.nodes, selectedNodeId]
  );

  const visibleEdges = useMemo(
    () => (onlyLegalLinks ? graph.edges.filter((e) => e.kind === 'legal_relation') : graph.edges),
    [graph.edges, onlyLegalLinks]
  );

  const connectedIds = useMemo(() => {
    if (!activeNode) return new Set<string>();
    const set = new Set<string>([activeNode.id]);
    visibleEdges.forEach((e) => {
      if (e.source === activeNode.id) set.add(e.target);
      if (e.target === activeNode.id) set.add(e.source);
    });
    return set;
  }, [activeNode, visibleEdges]);

  const activeDoc = useMemo(
    () => (activeNode?.type === 'document' ? accessibleDocs.find((d) => d.id === activeNode.id) : undefined),
    [activeNode, accessibleDocs]
  );

  const connectedDocsForConcept = useMemo(() => {
    if (!activeNode || activeNode.type !== 'concept') return [];
    return filteredDocs.filter((d) =>
      graph.edges.some(
        (e) =>
          (e.source === activeNode.id && e.target === d.id) ||
          (e.target === activeNode.id && e.source === d.id)
      )
    );
  }, [activeNode, filteredDocs, graph.edges]);

  // Tính toán camera zoom mượt khi chọn một nút
  const camera = useMemo(() => {
    const cx = CANVAS_W / 2;
    const cy = CANVAS_H / 2;
    if (activeNode) {
      const pos = layout.get(activeNode.id);
      if (pos) {
        const scale = Math.min(1.65, Math.max(1.28, manualZoom * 1.32));
        // Dịch nhẹ sang trái để chừa chỗ cho ngăn kéo chi tiết bên phải
        const targetX = cx - 80;
        const targetY = cy;
        return {
          scale,
          x: targetX - pos.x * scale,
          y: targetY - pos.y * scale,
        };
      }
    }
    return {
      scale: manualZoom,
      x: cx - cx * manualZoom,
      y: cy - cy * manualZoom,
    };
  }, [activeNode, layout, manualZoom]);

  const handleResetView = () => {
    setSelectedNodeId(null);
    setManualZoom(1);
  };

  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 py-6 space-y-5 relative">
      <KhoSubNav />

      <ArchivalHeading
        eyebrow="Bản đồ liên kết hồ sơ"
        title="Đồ thị tri thức"
        rightSlot={
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-ink-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Lọc nút..."
                className="pl-8 pr-2.5 py-1.5 text-xs rounded-md bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-700 w-40"
              />
            </div>
            <select
              aria-label="Lọc theo kho"
              value={repoFilter}
              onChange={(e) => setRepoFilter(e.target.value)}
              className="px-2.5 py-1.5 text-xs rounded-md bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-700"
            >
              <option value="all">Tất cả kho</option>
              {accessibleRepos.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setOnlyLegalLinks((v) => !v)}
              aria-pressed={onlyLegalLinks}
              className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                onlyLegalLinks
                  ? 'border-seal-600 text-seal-600 bg-seal-50 dark:border-seal-400 dark:text-seal-400 dark:bg-seal-950/30'
                  : 'border-paper-300 dark:border-night-700 text-ink-600 dark:text-night-400'
              }`}
            >
              Pháp quy
            </button>
          </div>
        }
      />

      {/* Bản đồ SVG lưu trữ: tờ giấy gấp góc + đường nối cong mảnh + zoom mượt */}
      <div className="rounded-md bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-800 paper-sheet-shadow p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-paper-200 dark:border-night-800 text-xs text-ink-500 dark:text-night-400">
          <div className="flex flex-wrap items-center gap-4 text-[11px]">
            <span className="font-mono tabular-nums text-ink-700 dark:text-paper-200">
              {graph.nodes.filter((n) => n.type === 'concept').length} chủ đề ·{' '}
              {graph.nodes.filter((n) => n.type === 'document').length} văn bản
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-ink-800 dark:bg-paper-200" /> Chủ đề
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-3 rounded-[1px] bg-paper-100 border border-ink-600" /> Văn bản
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-3 rounded-[1px] bg-seal-600" /> Hết hạn
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setManualZoom((z) => Math.max(0.85, Math.round((z - 0.15) * 100) / 100))}
              aria-label="Thu nhỏ đồ thị"
              className="p-1.5 rounded border border-paper-300 dark:border-night-700 hover:bg-paper-200/70 dark:hover:bg-night-850 cursor-pointer"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setManualZoom((z) => Math.min(1.6, Math.round((z + 0.15) * 100) / 100))}
              aria-label="Phóng to đồ thị"
              className="p-1.5 rounded border border-paper-300 dark:border-night-700 hover:bg-paper-200/70 dark:hover:bg-night-850 cursor-pointer"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleResetView}
              aria-label="Đặt lại góc nhìn"
              title="Đặt lại góc nhìn"
              className="inline-flex items-center gap-1 px-2 py-1 rounded border border-paper-300 dark:border-night-700 hover:bg-paper-200/70 dark:hover:bg-night-850 text-[11px] font-mono cursor-pointer"
            >
              <Maximize2 className="w-3 h-3" />
              Đặt lại
            </button>
          </div>
        </div>

        <div className="w-full overflow-hidden py-2">
          <svg
            viewBox={`0 0 ${CANVAS_W} ${CANVAS_H}`}
            className="w-full h-auto min-h-[340px] select-none"
            role="img"
            aria-label="Đồ thị liên kết chủ đề và văn bản"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setSelectedNodeId(null);
              }
            }}
          >
            <motion.g
              animate={{ x: camera.x, y: camera.y, scale: camera.scale }}
              transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: '0px 0px' }}
            >
              {/* Đường nối cong mảnh (Quadratic Bezier) */}
              {visibleEdges.map((edge, idx) => {
                const p1 = layout.get(edge.source);
                const p2 = layout.get(edge.target);
                if (!p1 || !p2) return null;
                const isHighlighted =
                  activeNode && (edge.source === activeNode.id || edge.target === activeNode.id);
                const isLegal = edge.kind === 'legal_relation';

                const mx = (p1.x + p2.x) / 2;
                const my = (p1.y + p2.y) / 2;
                const dx = p2.x - p1.x;
                const dy = p2.y - p1.y;
                const len = Math.hypot(dx, dy) || 1;
                const bend = (idx % 2 === 0 ? 1 : -1) * Math.min(34, len * 0.14);
                const cx = mx - (dy / len) * bend;
                const cy = my + (dx / len) * bend;

                return (
                  <path
                    key={edge.id}
                    d={`M ${p1.x} ${p1.y} Q ${cx} ${cy} ${p2.x} ${p2.y}`}
                    fill="none"
                    stroke={isLegal ? '#B2241D' : isHighlighted ? '#344E63' : '#BDB3A1'}
                    strokeWidth={isHighlighted ? 1.85 : isLegal ? 1.25 : 0.9}
                    strokeDasharray={isLegal ? '4 3' : undefined}
                    strokeOpacity={activeNode ? (isHighlighted ? 0.92 : 0.14) : 0.58}
                    strokeLinecap="round"
                  />
                );
              })}

              {/* Các nút Chủ đề (con dấu tròn đôi) & Văn bản (tờ giấy nhỏ gấp góc) */}
              {graph.nodes.map((node) => {
                const p = layout.get(node.id);
                if (!p) return null;
                const isSelected = activeNode?.id === node.id;
                const isConnected = connectedIds.has(node.id);
                const opacity = activeNode ? (isConnected ? 1 : 0.22) : 1;

                if (node.type === 'concept') {
                  const displayLabel = node.label.length > 18 ? `${node.label.slice(0, 17)}…` : node.label;
                  const w = Math.max(104, Math.round(displayLabel.length * 6.5 + 26));
                  return (
                    <g
                      key={node.id}
                      transform={`translate(${p.x}, ${p.y})`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedNodeId((cur) => (cur === node.id ? null : node.id));
                      }}
                      className="cursor-pointer"
                      style={{ opacity }}
                    >
                      <rect
                        x={-w / 2}
                        y={-17}
                        width={w}
                        height={34}
                        rx={17}
                        fill={isSelected ? '#B2241D' : '#282420'}
                        stroke={isSelected ? '#921B15' : '#6F675C'}
                        strokeWidth={isSelected ? 2 : 1.2}
                      />
                      <rect
                        x={-w / 2 + 3}
                        y={-14}
                        width={w - 6}
                        height={28}
                        rx={14}
                        fill="none"
                        stroke="#FCFBF8"
                        strokeOpacity={0.22}
                        strokeWidth={0.8}
                      />
                      <text textAnchor="middle" dy="0.35em" fill="#FCFBF8" fontSize="10.2" fontWeight="500">
                        {displayLabel}
                      </text>
                    </g>
                  );
                }

                // Nút văn bản: hình tờ giấy gấp góc thu nhỏ + dòng chữ mờ + dấu mộc đỏ nếu hết hạn
                const isExpired = node.legalStatus === 'expired';
                const shortCode = node.label.length > 13 ? `${node.label.slice(0, 12)}…` : node.label;
                const sheetW = 92;
                const sheetH = 38;
                const fold = 9;
                const left = -sheetW / 2;
                const top = -sheetH / 2;
                const right = sheetW / 2;
                const bottom = sheetH / 2;

                return (
                  <g
                    key={node.id}
                    transform={`translate(${p.x}, ${p.y})`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedNodeId((cur) => (cur === node.id ? null : node.id));
                    }}
                    className="cursor-pointer"
                    style={{ opacity }}
                  >
                    {/* Đổ bóng tờ giấy */}
                    <path
                      d={`M ${left + 2} ${top + 2} H ${right - fold + 2} L ${right + 2} ${top + fold + 2} V ${bottom + 2} H ${left + 2} Z`}
                      fill="#1C1A17"
                      fillOpacity={isSelected ? 0.16 : 0.08}
                    />
                    {/* Thân tờ giấy gấp góc phải trên */}
                    <path
                      d={`M ${left} ${top} H ${right - fold} L ${right} ${top + fold} V ${bottom} H ${left} Z`}
                      fill={isExpired ? '#FAECEA' : isSelected ? '#282420' : '#FCFBF8'}
                      stroke={isSelected ? '#B2241D' : isExpired ? '#B2241D' : '#9E9485'}
                      strokeWidth={isSelected ? 1.9 : 1.1}
                    />
                    {/* Nếp gấp góc */}
                    <path
                      d={`M ${right - fold} ${top} V ${top + fold} H ${right}`}
                      fill={isExpired ? '#F4D6D2' : isSelected ? '#3A352F' : '#EDE7DB'}
                      stroke={isSelected ? '#B2241D' : isExpired ? '#B2241D' : '#9E9485'}
                      strokeWidth={0.9}
                    />
                    {/* 2 dòng kẻ công văn thu nhỏ */}
                    <line
                      x1={left + 8}
                      y1={top + 9}
                      x2={left + 44}
                      y2={top + 9}
                      stroke={isSelected ? '#9C9487' : '#CBC2B1'}
                      strokeWidth={1.3}
                      strokeLinecap="round"
                    />
                    {/* Dấu mộc nhỏ nếu văn bản hết hạn */}
                    {isExpired && (
                      <rect
                        x={right - 22}
                        y={top + 5}
                        width={9}
                        height={6}
                        rx={1}
                        fill="none"
                        stroke="#B2241D"
                        strokeWidth={1}
                      />
                    )}
                    {/* Số hiệu văn bản */}
                    <text
                      x={0}
                      y={6}
                      textAnchor="middle"
                      fill={isSelected ? '#FCFBF8' : isExpired ? '#921B15' : '#1C1A17'}
                      fontSize="9"
                      fontFamily="JetBrains Mono, monospace"
                      fontWeight="600"
                    >
                      {shortCode}
                    </text>
                  </g>
                );
              })}
            </motion.g>
          </svg>
        </div>
      </div>

      {/* Chi tiết mở ở ngăn kéo trượt phải khi chọn nút */}
      <AnimatePresence>
        {activeNode && (
          <motion.aside
            initial={{ x: 340 }}
            animate={{ x: 0 }}
            exit={{ x: 340 }}
            transition={{ duration: 0.18 }}
            className="fixed top-14 right-0 bottom-0 w-80 max-w-[90vw] z-30 bg-paper-50 dark:bg-night-900 border-l border-paper-300 dark:border-night-800 shadow-xl p-5 flex flex-col gap-4 overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-paper-300 dark:border-night-800">
              <div className="min-w-0">
                <h3 className="font-display text-base font-semibold text-ink-900 dark:text-paper-100">
                  {activeDoc ? activeDoc.title : activeNode.label}
                </h3>
                {activeDoc?.metadata.documentNumber && (
                  <p className="font-mono text-xs text-ink-500 dark:text-night-400 mt-1">
                    {activeDoc.metadata.documentNumber}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelectedNodeId(null)}
                aria-label="Đóng chi tiết"
                className="p-1 text-ink-400 hover:text-ink-900 dark:hover:text-paper-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {activeNode.type === 'concept' ? (
              <div className="space-y-3 flex-1">
                <p className="text-xs text-ink-500 dark:text-night-400">
                  {connectedDocsForConcept.length} văn bản liên kết
                </p>
                <div className="divide-y divide-paper-200 dark:divide-night-800">
                  {connectedDocsForConcept.map((doc) => (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() => openDocumentPreview(doc.id, 1)}
                      className="w-full py-2.5 text-left hover:text-seal-600 dark:hover:text-seal-400 cursor-pointer"
                    >
                      <p className="font-mono text-[11px] text-ink-500">
                        {doc.metadata.documentNumber}
                        {doc.legalStatus === 'expired' && (
                          <span className="text-seal-600 dark:text-seal-400"> · Hết hạn</span>
                        )}
                      </p>
                      <p className="text-xs font-medium text-ink-900 dark:text-paper-100 mt-0.5 line-clamp-2">
                        {doc.title}
                      </p>
                    </button>
                  ))}
                </div>
                <div className="pt-2 space-y-2">
                  <button
                    type="button"
                    onClick={() => navigate(`${wsPath('kho')}?topic=${encodeURIComponent(activeNode.label)}`)}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-md bg-seal-600 hover:bg-seal-700 text-paper-50 text-xs font-medium cursor-pointer"
                  >
                    Lọc kho
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      navigate(`${wsPath('hoi-dap')}?q=${encodeURIComponent(`Tổng hợp các quy định liên quan đến ${activeNode.label}`)}`)
                    }
                    className="w-full px-4 py-2 rounded-md border border-paper-300 dark:border-night-700 text-xs font-medium text-ink-700 dark:text-paper-200 cursor-pointer"
                  >
                    Hỏi AI
                  </button>
                </div>
              </div>
            ) : (
              activeDoc && (
                <div className="space-y-4">
                  <p className="text-xs text-ink-600 dark:text-night-400 leading-relaxed">
                    {activeDoc.metadata.summaryShort}
                  </p>
                  <button
                    type="button"
                    onClick={() => openDocumentPreview(activeDoc.id, 1)}
                    className="w-full px-4 py-2 rounded-md bg-seal-600 hover:bg-seal-700 text-paper-50 text-xs font-medium cursor-pointer"
                  >
                    Mở văn bản
                  </button>
                </div>
              )
            )}
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  );
}
