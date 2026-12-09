import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Search, X } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import {
  buildKnowledgeGraph,
  filterAccessibleDocuments,
  normalizeVietnamese,
} from '../utils/knowledgeEngine';
import { KhoSubNav } from '../components/ui/ArchivalPrimitives';

export function KnowledgeGraphPage() {
  const navigate = useNavigate();
  const documents = useAppStore((s) => s.documents);
  const repositories = useAppStore((s) => s.repositories);
  const currentUser = useAppStore((s) => s.currentUser);
  const permissions = useAppStore((s) => s.permissions);
  const openDocumentPreview = useAppStore((s) => s.openDocumentPreview);

  const [repoFilter, setRepoFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [onlyLegalLinks, setOnlyLegalLinks] = useState(false);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const accessibleDocs = useMemo(
    () => filterAccessibleDocuments(documents, repositories, currentUser, permissions),
    [documents, repositories, currentUser, permissions]
  );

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
    () => buildKnowledgeGraph(filteredDocs, repositories),
    [filteredDocs, repositories]
  );

  const layout = useMemo(() => {
    const concepts = graph.nodes.filter((n) => n.type === 'concept');
    const docs = graph.nodes.filter((n) => n.type === 'document');
    const map = new Map<string, { x: number; y: number }>();

    const cx = 440;
    const cy = 265;

    concepts.forEach((node, idx) => {
      const angle = (idx / Math.max(1, concepts.length)) * Math.PI * 2 - Math.PI / 2;
      map.set(node.id, {
        x: cx + Math.cos(angle) * 125,
        y: cy + Math.sin(angle) * 105,
      });
    });

    docs.forEach((node, idx) => {
      const angle = (idx / Math.max(1, docs.length)) * Math.PI * 2 - Math.PI / 2;
      map.set(node.id, {
        x: cx + Math.cos(angle) * 335,
        y: cy + Math.sin(angle) * 215,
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

  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 py-6 space-y-5 relative">
      <KhoSubNav />

      {/* 1 thanh công cụ gọn */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-semibold text-ink-900 dark:text-paper-100">
          Đồ thị tri thức
        </h2>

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
            {repositories.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setOnlyLegalLinks((v) => !v)}
            aria-pressed={onlyLegalLinks}
            className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
              onlyLegalLinks
                ? 'border-seal-600 text-seal-600 bg-seal-50 dark:border-seal-400 dark:text-seal-400 dark:bg-seal-950/30'
                : 'border-paper-300 dark:border-night-700 text-ink-600 dark:text-night-400'
            }`}
          >
            Pháp quy
          </button>
        </div>
      </div>

      {/* 1 vùng kết quả chính: Bản đồ SVG lưu trữ */}
      <div className="rounded-md bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-800 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-paper-200 dark:border-night-800 text-xs text-ink-500 dark:text-night-400">
          <span className="font-mono tabular-nums">
            {graph.nodes.filter((n) => n.type === 'concept').length} chủ đề ·{' '}
            {graph.nodes.filter((n) => n.type === 'document').length} văn bản
          </span>
          <div className="flex items-center gap-4 text-[11px]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-ink-800 dark:bg-paper-200" /> Chủ đề
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-paper-200 border border-ink-500" /> Văn bản
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-seal-600" /> Hết hạn
            </span>
          </div>
        </div>

        <div className="w-full overflow-x-auto py-2">
          <svg
            viewBox="0 0 880 530"
            className="w-full h-auto min-w-[640px] select-none"
            role="img"
            aria-label="Đồ thị liên kết chủ đề và văn bản"
          >
            {visibleEdges.map((edge) => {
              const p1 = layout.get(edge.source);
              const p2 = layout.get(edge.target);
              if (!p1 || !p2) return null;
              const isHighlighted =
                activeNode && (edge.source === activeNode.id || edge.target === activeNode.id);
              const isLegal = edge.kind === 'legal_relation';
              return (
                <line
                  key={edge.id}
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke={isLegal ? '#B2241D' : isHighlighted ? '#282420' : '#CBC2B2'}
                  strokeWidth={isHighlighted ? 2 : isLegal ? 1.4 : 1}
                  strokeDasharray={isLegal ? '4 4' : undefined}
                  strokeOpacity={activeNode ? (isHighlighted ? 0.9 : 0.16) : 0.55}
                />
              );
            })}

            {graph.nodes.map((node) => {
              const p = layout.get(node.id);
              if (!p) return null;
              const isSelected = activeNode?.id === node.id;
              const isConnected = connectedIds.has(node.id);
              const opacity = activeNode ? (isConnected ? 1 : 0.25) : 1;

              if (node.type === 'concept') {
                const displayLabel = node.label.length > 20 ? `${node.label.slice(0, 19)}…` : node.label;
                const w = Math.max(108, Math.round(displayLabel.length * 6.8 + 26));
                return (
                  <g
                    key={node.id}
                    transform={`translate(${p.x}, ${p.y})`}
                    onClick={() => setSelectedNodeId(node.id)}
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
                      stroke={isSelected ? '#921B15' : '#534C43'}
                      strokeWidth={1.5}
                    />
                    <text textAnchor="middle" dy="0.35em" fill="#FCFBF8" fontSize="10.5" fontWeight="500">
                      {displayLabel}
                    </text>
                  </g>
                );
              }

              const isExpired = node.legalStatus === 'expired';
              return (
                <g
                  key={node.id}
                  transform={`translate(${p.x}, ${p.y})`}
                  onClick={() => setSelectedNodeId(node.id)}
                  className="cursor-pointer"
                  style={{ opacity }}
                >
                  <rect
                    x={-50}
                    y={-14}
                    width={100}
                    height={28}
                    rx={4}
                    fill={isExpired ? '#B2241D' : isSelected ? '#282420' : '#FCFBF8'}
                    stroke={isSelected ? '#B2241D' : isExpired ? '#921B15' : '#AFA596'}
                    strokeWidth={isSelected ? 2 : 1}
                  />
                  <text
                    textAnchor="middle"
                    dy="0.35em"
                    fill={isExpired || isSelected ? '#FCFBF8' : '#1C1A17'}
                    fontSize="9.5"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight="500"
                  >
                    {node.label.length > 14 ? `${node.label.slice(0, 13)}…` : node.label}
                  </text>
                </g>
              );
            })}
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
                    onClick={() => navigate(`/repositories?topic=${encodeURIComponent(activeNode.label)}`)}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-md bg-seal-600 hover:bg-seal-700 text-paper-50 text-xs font-medium cursor-pointer"
                  >
                    Lọc kho
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      navigate(`/chat?q=${encodeURIComponent(`Tổng hợp các quy định liên quan đến ${activeNode.label}`)}`)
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
