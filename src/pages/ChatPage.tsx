import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookmarkPlus,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  ExternalLink,
  History,
  Lock,
  LogIn,
  MoreHorizontal,
  Plus,
  RefreshCw,
  SlidersHorizontal,
  Trash2,
  Upload,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { useWorkspaceScope } from '../hooks/useWorkspaceScope';
import { chatService } from '../services/chatService';
import {
  detectLegalAlertsInSources,
  normalizeVietnamese,
} from '../utils/knowledgeEngine';
import { MarkdownRenderer, splitConclusionAndDetails } from '../components/ui/MarkdownRenderer';
import {
  ArchivalSearchingAnimation,
  ConfidenceBars,
  ExpiredWatermark,
  SealStamp,
  VerifiedAnswerSeal,
} from '../components/ui/ArchivalPrimitives';
import { UploadDocumentModal } from '../components/modals/UploadDocumentModal';
import type { AnswerSource, ChatMessage, ChatScopeItem } from '../types/entities';

export function ChatPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const documentContents = useAppStore((s) => s.documentContents);
  const activeConversationId = useAppStore((s) => s.activeConversationId);
  const currentUser = useAppStore((s) => s.currentUser);
  const guestQuota = useAppStore((s) => s.guestQuota);
  const systemSettings = useAppStore((s) => s.systemSettings);

  const createConversation = useAppStore((s) => s.createConversation);
  const setActiveConversation = useAppStore((s) => s.setActiveConversation);
  const deleteConversation = useAppStore((s) => s.deleteConversation);
  const setConversationScopes = useAppStore((s) => s.setConversationScopes);
  const appendMessage = useAppStore((s) => s.appendMessage);
  const updateMessage = useAppStore((s) => s.updateMessage);
  const addQueryHistory = useAppStore((s) => s.addQueryHistory);
  const openDocumentPreview = useAppStore((s) => s.openDocumentPreview);
  const pinMessageToNotebook = useAppStore((s) => s.pinMessageToNotebook);
  const consumeGuestQuestion = useAppStore((s) => s.consumeGuestQuestion);
  const logout = useAppStore((s) => s.logout);
  const pushToast = useAppStore((s) => s.pushToast);

  const {
    activeWorkspace,
    activeWorkspaceId,
    capabilities,
    repositories: accessibleRepos,
    folders: accessibleFolders,
    documents: accessibleDocs,
    chunks: accessibleChunks,
    conversations: workspaceConversations,
    notebooks,
  } = useWorkspaceScope();

  const isGuestLimited = currentUser.role === 'guest';
  const guestRemaining = isGuestLimited ? Math.max(0, guestQuota.limit - guestQuota.used) : null;
  const guestExhausted = isGuestLimited && guestRemaining === 0;

  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  const [historyOpen, setHistoryOpen] = useState(false);
  const [pdfDrawerOpen, setPdfDrawerOpen] = useState(
    () => typeof window !== 'undefined' && window.innerWidth >= 1280
  );
  const [scopeOpen, setScopeOpen] = useState(false);
  const [scopeTab, setScopeTab] = useState<'repository' | 'folder' | 'document'>('repository');
  const [scopeSearch, setScopeSearch] = useState('');
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [onlySourcedMode, setOnlySourcedMode] = useState(false);
  const [expandedMessages, setExpandedMessages] = useState<Record<string, boolean>>({});
  const [activeMessageId, setActiveMessageId] = useState<string | null>(null);
  const [activeCitationIdx, setActiveCitationIdx] = useState<number>(1);
  const [pdfZoom, setPdfZoom] = useState(100);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [pinMenuMsgId, setPinMenuMsgId] = useState<string | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [justFinishedMsgId, setJustFinishedMsgId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const shouldAutoScrollRef = useRef(false);
  const initialParamHandled = useRef<string | null>(null);
  const controlsRef = useRef<HTMLDivElement>(null);

  const repoNameMap = useMemo(
    () => new Map(accessibleRepos.map((r) => [r.id, r.name])),
    [accessibleRepos]
  );

  // Đảm bảo luôn có ít nhất 1 phiên hội thoại thuộc Không gian làm việc hiện tại
  useEffect(() => {
    setActiveMessageId(null);
    setActiveCitationIdx(1);
    setScopeOpen(false);
    const liveState = useAppStore.getState();
    const liveWsConvs = liveState.conversations.filter(
      (c) =>
        c.workspaceId === activeWorkspaceId &&
        (!c.ownerUserId || c.ownerUserId === liveState.currentUser.id)
    );
    if (liveWsConvs.length === 0) {
      createConversation(undefined, activeWorkspaceId);
    } else if (!liveWsConvs.some((c) => c.id === liveState.activeConversationId)) {
      setActiveConversation(liveWsConvs[0].id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeWorkspaceId, workspaceConversations.length]);

  const activeConv = useMemo(
    () =>
      workspaceConversations.find((c) => c.id === activeConversationId) ??
      workspaceConversations[0],
    [workspaceConversations, activeConversationId]
  );

  const activeAssistantMsg = useMemo(() => {
    if (!activeConv) return undefined;
    if (activeMessageId) {
      const found = activeConv.messages.find(
        (m) => m.id === activeMessageId && m.role === 'assistant'
      );
      if (found) return found;
    }
    return [...activeConv.messages].reverse().find((m) => m.role === 'assistant');
  }, [activeConv, activeMessageId]);

  const activeSources = activeAssistantMsg?.sources ?? [];
  const activeSource: AnswerSource | undefined =
    activeSources.find((s) => s.citationIndex === activeCitationIdx) ?? activeSources[0];

  const activeSourceDoc = useMemo(
    () => accessibleDocs.find((d) => d.id === activeSource?.documentId),
    [accessibleDocs, activeSource]
  );

  const activeSourcePage = useMemo(() => {
    if (!activeSource) return undefined;
    const content = documentContents[activeSource.documentId];
    return (
      content?.pages.find((p) => p.pageNumber === activeSource.pageNumber) ??
      content?.pages[0]
    );
  }, [activeSource, documentContents]);

  useEffect(() => {
    if (shouldAutoScrollRef.current) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      shouldAutoScrollRef.current = false;
    }
  }, [activeConv?.messages.length]);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (controlsRef.current && !controlsRef.current.contains(e.target as Node)) {
        setScopeOpen(false);
        setMoreMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const handleOpenCitation = (msgId: string, citationIndex: number) => {
    setActiveMessageId(msgId);
    setActiveCitationIdx(citationIndex);
    setPdfDrawerOpen(true);
  };

  const handleHoverCitation = (msgId: string, citationIndex: number) => {
    if (pdfDrawerOpen) {
      setActiveMessageId(msgId);
      setActiveCitationIdx(citationIndex);
    }
  };

  const handleSend = async (overrideQuestion?: string, overrideConvId?: string) => {
    const questionText = (overrideQuestion ?? input).trim();
    const targetConvId = overrideConvId ?? activeConv?.id;
    const targetConv =
      workspaceConversations.find((c) => c.id === targetConvId) ?? activeConv;
    if (!questionText || isStreaming) return;

    const convId = targetConv?.id ?? createConversation();
    const convScopes = targetConv?.scopes ?? [{ type: 'all', id: 'all', label: 'Toàn bộ' }];

    if (guestExhausted) {
      pushToast({
        variant: 'info',
        title: `Đã dùng hết ${guestQuota.limit} câu hỏi hôm nay`,
        description: 'Đăng nhập tài khoản tổ chức để hỏi đáp không giới hạn.',
      });
      return;
    }
    if (isGuestLimited) {
      consumeGuestQuestion();
    }

    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const userMsg: ChatMessage = {
      id: `msg-u-${Date.now()}`,
      role: 'user',
      content: questionText,
      createdAt: now,
    };

    shouldAutoScrollRef.current = true;
    appendMessage(convId, userMsg);
    setInput('');
    setIsStreaming(true);
    setIsSearching(true);

    try {
      const [payload] = await Promise.all([
        chatService.askQuestion({
          question: questionText,
          scopes: convScopes,
          documents: accessibleDocs,
          chunks: accessibleChunks,
          repositories: accessibleRepos,
          folders: accessibleFolders,
          confidenceThreshold: systemSettings.confidenceThreshold,
        }),
        new Promise<void>((resolve) => window.setTimeout(resolve, 320)),
      ]);
      setIsSearching(false);

      const assistantMsgId = `msg-a-${Date.now()}`;
      const assistantMsg: ChatMessage = {
        id: assistantMsgId,
        role: 'assistant',
        content: '',
        sources: payload.sources,
        notFound: payload.notFound,
        groundingLevel: payload.groundingLevel,
        groundingScore: payload.groundingScore,
        refusalReason: payload.refusalReason,
        recommendedUploads: payload.recommendedUploads,
        followUpQuestions: payload.followUpQuestions,
        suggestions: payload.suggestions,
        createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
        isStreaming: true,
      };
      appendMessage(convId, assistantMsg);
      setActiveMessageId(assistantMsgId);
      setActiveCitationIdx(1);

      const fullText = payload.answer;
      const step = Math.max(36, Math.ceil(fullText.length / 12));
      let cursor = 0;
      await new Promise<void>((resolve) => {
        const timer = window.setInterval(() => {
          cursor = Math.min(fullText.length, cursor + step);
          updateMessage(convId, assistantMsgId, {
            content: fullText.slice(0, cursor),
            isStreaming: cursor < fullText.length,
          });
          if (cursor >= fullText.length) {
            window.clearInterval(timer);
            resolve();
          }
        }, 20);
      });

      setJustFinishedMsgId(assistantMsgId);

      if (capabilities.canUsePersistentHistory) {
        addQueryHistory({
          id: `qh-${Date.now()}`,
          workspaceId: activeWorkspaceId,
          userId: currentUser.id,
          userName: currentUser.fullName,
          conversationId: convId,
          question: questionText,
          answer: fullText,
          scopeLabel: convScopes.map((s) => s.label).join(', '),
          sources: payload.sources,
          notFound: payload.notFound,
          groundingLevel: payload.groundingLevel,
          responseTimeMs: payload.responseTimeMs,
          createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
        });
      }
    } finally {
      setIsSearching(false);
      setIsStreaming(false);
    }
  };

  useEffect(() => {
    const qParam = searchParams.get('q');
    const key = `${activeWorkspaceId}:${qParam ?? ''}`;
    if (qParam && initialParamHandled.current !== key) {
      initialParamHandled.current = key;
      const newConvId = createConversation();
      setSearchParams({}, { replace: true });
      window.setTimeout(() => {
        void handleSend(qParam, newConvId);
      }, 60);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, activeWorkspaceId]);

  const handleToggleScope = (item: ChatScopeItem) => {
    if (!activeConv) return;
    if (item.type === 'all') {
      setConversationScopes(activeConv.id, [item]);
      return;
    }
    const withoutAll = activeConv.scopes.filter((s) => s.type !== 'all');
    const exists = withoutAll.some((s) => s.id === item.id && s.type === item.type);
    const next = exists
      ? withoutAll.filter((s) => !(s.id === item.id && s.type === item.type))
      : [...withoutAll, item];
    setConversationScopes(
      activeConv.id,
      next.length > 0 ? next : [{ type: 'all', id: 'all', label: 'Toàn bộ' }]
    );
  };

  const handleCopy = (msg: ChatMessage) => {
    navigator.clipboard?.writeText(msg.content).catch(() => {});
    setCopiedId(msg.id);
    window.setTimeout(() => setCopiedId(null), 1600);
    pushToast({ variant: 'success', title: 'Đã sao chép' });
  };

  const handleExportConversation = () => {
    if (!activeConv) return;
    const md = [
      `# ${activeConv.title}`,
      '',
      `_Xuất từ AI Knowledge Hub – Không gian: ${activeWorkspace?.name ?? ''}_`,
      '',
      ...activeConv.messages.map((m) => {
        const roleLabel = m.role === 'user' ? '## Câu hỏi' : '## Trả lời';
        const src = m.sources?.length
          ? `\nNguồn: ${m.sources.map((s) => `${s.documentNumber ?? s.documentTitle} (Tr.${s.pageNumber})`).join('; ')}`
          : '';
        return `${roleLabel}\n\n${m.content}${src}\n`;
      }),
    ].join('\n');

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ai-knowledge-hub-${activeConv.id}.md`;
    a.click();
    URL.revokeObjectURL(url);
    setMoreMenuOpen(false);
    pushToast({ variant: 'success', title: 'Đã xuất tệp Markdown' });
  };

  const handleRegenerate = (msgIndex: number) => {
    if (!activeConv) return;
    const prevUser = [...activeConv.messages.slice(0, msgIndex)]
      .reverse()
      .find((m) => m.role === 'user');
    if (prevUser) void handleSend(prevUser.content);
  };

  const scopeSummary = useMemo(() => {
    const scopes = activeConv?.scopes ?? [];
    if (scopes.length === 0 || scopes.some((s) => s.type === 'all')) {
      return `Toàn bộ ${activeWorkspace?.type === 'personal' ? 'không gian cá nhân' : 'tổ chức'}`;
    }
    if (scopes.length === 1) return scopes[0].label;
    return `${scopes[0].label} +${scopes.length - 1}`;
  }, [activeConv?.scopes, activeWorkspace?.type]);

  const emptySuggestions = useMemo(() => {
    if (activeWorkspaceId === 'ws-org-dcl') {
      return [
        'Quy định về điều kiện xét tốt nghiệp trình độ đại học như thế nào?',
        'Điều kiện xét nâng bậc lương trước thời hạn đối với viên chức là gì?',
        'Theo Quy chế đào tạo 2023 (815/QĐ-ĐHCNTT), tỷ trọng điểm quá trình là bao nhiêu?',
      ];
    }
    if (accessibleDocs.length > 0) {
      return accessibleDocs.slice(0, 3).map((d) => `Tóm tắt nội dung chính trong "${d.title}"?`);
    }
    return ['Hãy tải tài liệu đầu tiên để bắt đầu hỏi đáp AI có dẫn chứng.'];
  }, [activeWorkspaceId, accessibleDocs]);

  return (
    <div className="h-[calc(100vh-56px)] flex relative overflow-hidden bg-paper-100 dark:bg-night-950">
      {/* Slide-over Left Drawer: Lịch sử hội thoại trong không gian hiện tại */}
      <AnimatePresence>
        {historyOpen && (
          <div className="fixed inset-0 z-40 flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setHistoryOpen(false)}
              className="fixed inset-0 bg-ink-900/35"
            />
            <motion.aside
              initial={{ x: -288 }}
              animate={{ x: 0 }}
              exit={{ x: -288 }}
              transition={{ duration: 0.18 }}
              className="relative z-10 w-72 max-w-[85vw] h-full bg-paper-50 dark:bg-night-900 border-r border-paper-300 dark:border-night-800 flex flex-col shadow-xl"
            >
              <div className="px-4 py-3.5 border-b border-paper-300 dark:border-night-800 flex items-center justify-between gap-2">
                <span className="font-display text-sm font-semibold text-ink-900 dark:text-paper-100">
                  Lịch sử · {activeWorkspace?.name}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      createConversation();
                      setActiveMessageId(null);
                      setActiveCitationIdx(1);
                      setPdfDrawerOpen(false);
                      setHistoryOpen(false);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium bg-seal-600 hover:bg-seal-700 text-paper-50 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Tạo mới
                  </button>
                  <button
                    type="button"
                    onClick={() => setHistoryOpen(false)}
                    aria-label="Đóng lịch sử"
                    className="p-1.5 text-ink-400 hover:text-ink-900 dark:hover:text-paper-100 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto divide-y divide-paper-200 dark:divide-night-800">
                {workspaceConversations.map((conv) => {
                  const active = conv.id === activeConv?.id;
                  const lastA = [...conv.messages].reverse().find((m) => m.role === 'assistant');
                  const hasExpired = lastA?.sources?.some((s) => s.legalStatus === 'expired');
                  return (
                    <div
                      key={conv.id}
                      className={`group flex items-center gap-2 px-4 py-3 transition-colors ${
                        active
                          ? 'bg-paper-200/75 dark:bg-night-850'
                          : 'hover:bg-paper-200/40 dark:hover:bg-night-850/50'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setActiveConversation(conv.id);
                          setActiveMessageId(null);
                          setActiveCitationIdx(1);
                          setPdfDrawerOpen(false);
                          setHistoryOpen(false);
                        }}
                        className="flex-1 min-w-0 text-left cursor-pointer"
                      >
                        <p
                          className={`text-xs truncate ${
                            active
                              ? 'font-semibold text-ink-900 dark:text-paper-100'
                              : 'text-ink-700 dark:text-paper-200'
                          }`}
                        >
                          {conv.title}
                        </p>
                        <p className="text-[11px] text-ink-500 dark:text-night-400 mt-0.5 truncate">
                          {hasExpired && (
                            <span className="text-seal-600 dark:text-seal-400">Hết hiệu lực · </span>
                          )}
                          {conv.messages.length} mục
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteConversation(conv.id)}
                        aria-label={`Xóa ${conv.title}`}
                        className="opacity-0 group-hover:opacity-100 p-1 text-ink-400 hover:text-seal-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Column */}
      <section className="flex-1 min-w-0 flex flex-col">
        <div className="px-4 sm:px-8 py-2.5 border-b border-paper-300/80 dark:border-night-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {capabilities.canUsePersistentHistory ? (
              <button
                type="button"
                onClick={() => setHistoryOpen(true)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-600 dark:text-night-400 hover:text-ink-900 dark:hover:text-paper-100 cursor-pointer whitespace-nowrap"
              >
                <History className="w-3.5 h-3.5" />
                Lịch sử
              </button>
            ) : (
              <span className="font-mono text-[11px] uppercase tracking-wider text-ink-500 dark:text-night-400 whitespace-nowrap">
                Phiên tạm · Còn {guestRemaining}/{guestQuota.limit} câu
              </span>
            )}
            <span className="text-paper-300 dark:text-night-700">/</span>
            <p className="text-xs font-medium text-ink-800 dark:text-paper-200 truncate">
              {activeConv?.title ?? 'Phiên hỏi đáp AI Knowledge Hub'}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden sm:inline font-mono text-[10.5px] text-ink-500 dark:text-night-400">
              {accessibleDocs.length} tài liệu khả dụng
            </span>
            {isGuestLimited && (
              <button
                type="button"
                onClick={() => {
                  logout({ showToast: false, broadcast: false, redirectToLanding: false });
                  navigate('/dang-nhap', { replace: true });
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium bg-ink-900 dark:bg-paper-100 text-paper-50 dark:text-night-950 cursor-pointer whitespace-nowrap"
              >
                <LogIn className="w-3 h-3" />
                Đăng nhập
              </button>
            )}
            {activeSources.length > 0 && (
              <button
                type="button"
                onClick={() => setPdfDrawerOpen((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                  pdfDrawerOpen
                    ? 'border-seal-600 text-seal-600 bg-seal-50 dark:border-seal-400 dark:text-seal-400 dark:bg-seal-950/40'
                    : 'border-paper-300 dark:border-night-700 text-ink-700 dark:text-paper-200 hover:border-ink-600'
                }`}
              >
                Đối chiếu
              </button>
            )}
          </div>
        </div>

        {/* Reading Stream */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-8">
          <div className={`mx-auto space-y-10 ${pdfDrawerOpen ? 'max-w-2xl' : 'max-w-3xl'}`}>
            {!activeConv || activeConv.messages.length === 0 ? (
              <div className="py-16 text-center space-y-4">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-500 dark:text-night-400">
                  {activeWorkspace?.name} · {accessibleDocs.length} tài liệu
                </p>
                <p className="font-display text-xl font-semibold text-ink-900 dark:text-paper-100">
                  Bắt đầu tra cứu có dẫn chứng
                </p>
                {accessibleDocs.length === 0 ? (
                  <div className="space-y-3">
                    <p className="text-xs text-ink-500 dark:text-night-400 max-w-md mx-auto">
                      Không gian làm việc này hiện chưa có tài liệu nào. Hãy tải tệp lên để AI đọc và trả lời kèm số trang.
                    </p>
                    {capabilities.canUploadDocument && (
                      <button
                        type="button"
                        onClick={() => setUploadOpen(true)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-seal-600 hover:bg-seal-700 text-paper-50 text-xs font-medium cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        Tải tài liệu đầu tiên
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs text-ink-600 dark:text-night-400">
                    {emptySuggestions.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => void handleSend(q)}
                        className="hover:text-seal-600 dark:hover:text-seal-400 underline underline-offset-4 decoration-paper-300 dark:decoration-night-700 cursor-pointer"
                      >
                        {q.length > 52 ? `${q.slice(0, 52)}…` : q}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              activeConv.messages.map((msg, idx) => {
                if (msg.role === 'user') {
                  return (
                    <div key={msg.id} className="pt-2">
                      <p className="font-display text-lg sm:text-xl font-medium text-ink-900 dark:text-paper-100 leading-snug">
                        {msg.content}
                      </p>
                    </div>
                  );
                }

                const sources = msg.sources ?? [];
                const legalAlerts = detectLegalAlertsInSources(sources, accessibleDocs);
                const expiredAlert = legalAlerts[0];
                const isInsufficient = msg.groundingLevel === 'insufficient' || msg.notFound;
                const { conclusion, details } = splitConclusionAndDetails(msg.content);
                const hasDetails = Boolean(details && !msg.isStreaming);
                const isExpanded = Boolean(expandedMessages[msg.id]);
                const shouldAnimateStamp = justFinishedMsgId === msg.id;

                return (
                  <article
                    key={msg.id}
                    className="relative rounded-md bg-paper-50/95 dark:bg-night-900/95 border border-paper-300 dark:border-night-800 paper-sheet-shadow p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-6"
                  >
                    {!msg.isStreaming && (
                      <div className="md:col-span-12 flex items-center justify-between gap-3 pb-3 border-b border-paper-200 dark:border-night-800">
                        <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-ink-500 dark:text-night-400">
                          PHIẾU TRẢ LỜI TRA CỨU · {msg.createdAt}
                        </span>
                        <VerifiedAnswerSeal
                          sourceCount={sources.length}
                          refused={isInsufficient}
                        />
                      </div>
                    )}

                    <div className={sources.length > 0 ? 'md:col-span-8 space-y-3' : 'md:col-span-12 space-y-3'}>
                      {isInsufficient ? (
                        <div className="space-y-2.5">
                          <p className="text-[15px] text-ink-800 dark:text-paper-200 leading-relaxed">
                            {msg.refusalReason ??
                              'Kho lưu trữ trong không gian này hiện chưa có văn bản đủ căn cứ để trả lời câu hỏi này.'}
                          </p>
                          {capabilities.canUploadDocument && (
                            <div className="flex items-center gap-3 pt-1">
                              <button
                                type="button"
                                onClick={() => setUploadOpen(true)}
                                className="inline-flex items-center gap-1.5 text-xs font-medium text-seal-600 dark:text-seal-400 hover:underline cursor-pointer"
                              >
                                <Upload className="w-3.5 h-3.5" />
                                Tải văn bản bổ sung
                              </button>
                            </div>
                          )}
                        </div>
                      ) : (
                        <>
                          <MarkdownRenderer
                            content={hasDetails ? conclusion : msg.content}
                            sources={sources}
                            activeCitationIndex={activeMessageId === msg.id ? activeCitationIdx : null}
                            onlySourcedMode={onlySourcedMode}
                            animateStamps={shouldAnimateStamp}
                            onCitationClick={(cIdx) => handleOpenCitation(msg.id, cIdx)}
                            onCitationHover={(cIdx) => handleHoverCitation(msg.id, cIdx)}
                          />

                          {hasDetails && (
                            <div className="pt-1">
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedMessages((prev) => ({ ...prev, [msg.id]: !prev[msg.id] }))
                                }
                                aria-expanded={isExpanded}
                                className="inline-flex items-center gap-1 text-xs font-medium text-slateink-600 dark:text-slateink-400 hover:text-ink-900 dark:hover:text-paper-100 cursor-pointer"
                              >
                                {isExpanded ? (
                                  <>
                                    <ChevronUp className="w-3.5 h-3.5" />
                                    Thu gọn
                                  </>
                                ) : (
                                  <>
                                    <ChevronDown className="w-3.5 h-3.5" />
                                    Xem chi tiết
                                  </>
                                )}
                              </button>

                              {isExpanded && (
                                <div className="mt-3 pt-3 border-t border-paper-300/60 dark:border-night-800">
                                  <MarkdownRenderer
                                    content={details}
                                    sources={sources}
                                    activeCitationIndex={activeMessageId === msg.id ? activeCitationIdx : null}
                                    onlySourcedMode={onlySourcedMode}
                                    onCitationClick={(cIdx) => handleOpenCitation(msg.id, cIdx)}
                                    onCitationHover={(cIdx) => handleHoverCitation(msg.id, cIdx)}
                                  />
                                </div>
                              )}
                            </div>
                          )}
                        </>
                      )}

                      {expiredAlert && (
                        <div className="pt-1 flex flex-wrap items-center gap-2 text-xs text-seal-600 dark:text-seal-400">
                          <span className="font-medium">
                            {expiredAlert.source.documentNumber ?? expiredAlert.source.documentTitle} đã hết hiệu lực
                          </span>
                          {expiredAlert.replacementDoc && (
                            <>
                              <span aria-hidden="true">·</span>
                              <button
                                type="button"
                                onClick={() => openDocumentPreview(expiredAlert.replacementDoc!.id, 1)}
                                className="font-semibold underline underline-offset-2 hover:opacity-80 cursor-pointer"
                              >
                                Xem bản thay thế
                              </button>
                            </>
                          )}
                        </div>
                      )}

                      {!msg.isStreaming && (
                        <div className="pt-2 flex flex-wrap items-center gap-3 text-xs text-ink-500 dark:text-night-400">
                          <ConfidenceBars
                            level={msg.groundingLevel ?? (isInsufficient ? 'insufficient' : 'full')}
                            score={msg.groundingScore}
                          />

                          <button
                            type="button"
                            onClick={() => handleCopy(msg)}
                            className="inline-flex items-center gap-1 hover:text-ink-900 dark:hover:text-paper-100 cursor-pointer"
                          >
                            {copiedId === msg.id ? (
                              <Check className="w-3.5 h-3.5" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                            Sao chép
                          </button>

                          {capabilities.canUseNotebooks && notebooks.length > 0 && (
                            <div className="relative">
                              <button
                                type="button"
                                onClick={() =>
                                  setPinMenuMsgId((cur) => (cur === msg.id ? null : msg.id))
                                }
                                className="inline-flex items-center gap-1 hover:text-ink-900 dark:hover:text-paper-100 cursor-pointer"
                              >
                                <BookmarkPlus className="w-3.5 h-3.5" />
                                Ghim
                              </button>
                              {pinMenuMsgId === msg.id && (
                                <div className="absolute left-0 bottom-full mb-1.5 w-52 rounded-md bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-700 shadow-lg py-1 z-30">
                                  {notebooks.map((nb) => (
                                    <button
                                      key={nb.id}
                                      type="button"
                                      onClick={() => {
                                        pinMessageToNotebook(nb.id, msg);
                                        setPinMenuMsgId(null);
                                        pushToast({ variant: 'success', title: `Đã ghim vào ${nb.title}` });
                                      }}
                                      className="w-full text-left px-3 py-1.5 text-xs text-ink-700 dark:text-paper-200 hover:bg-paper-200/70 dark:hover:bg-night-850 truncate cursor-pointer"
                                    >
                                      {nb.title}
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}

                          <button
                            type="button"
                            onClick={() => handleRegenerate(idx)}
                            className="inline-flex items-center gap-1 hover:text-ink-900 dark:hover:text-paper-100 cursor-pointer"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                            Hỏi lại
                          </button>
                        </div>
                      )}

                      {!msg.isStreaming &&
                        idx === (activeConv?.messages.length ?? 0) - 1 &&
                        msg.followUpQuestions &&
                        msg.followUpQuestions.length > 0 && (
                          <div className="pt-2 flex flex-wrap gap-x-4 gap-y-1.5">
                            {msg.followUpQuestions.slice(0, 2).map((fq) => (
                              <button
                                key={fq}
                                type="button"
                                onClick={() => void handleSend(fq)}
                                className="text-xs text-slateink-600 dark:text-slateink-400 hover:text-seal-600 dark:hover:text-seal-400 underline underline-offset-4 decoration-paper-300 dark:decoration-night-700 text-left cursor-pointer"
                              >
                                {fq}
                              </button>
                            ))}
                          </div>
                        )}
                    </div>

                    {sources.length > 0 && (
                      <aside
                        aria-label="Nguồn xác thực"
                        className="md:col-span-4 md:border-l md:border-paper-300/80 md:dark:border-night-800 md:pl-4 space-y-3"
                      >
                        <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-500 dark:text-night-400">
                          Dẫn chiếu gốc ({sources.length})
                        </p>
                        {sources.map((src, srcIdx) => {
                          const isSelected =
                            pdfDrawerOpen &&
                            activeAssistantMsg?.id === msg.id &&
                            activeCitationIdx === src.citationIndex;
                          const isExpired = src.legalStatus === 'expired';
                          return (
                            <div
                              key={src.chunkId}
                              className={`space-y-1 p-2 rounded transition-colors ${
                                isSelected
                                  ? 'bg-paper-200/75 dark:bg-night-850'
                                  : 'hover:bg-paper-100/80 dark:hover:bg-night-850/40'
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <SealStamp
                                  citationIndex={src.citationIndex}
                                  pageNumber={src.pageNumber}
                                  expired={isExpired}
                                  active={isSelected}
                                  animate={shouldAnimateStamp}
                                  animationDelayMs={srcIdx * 120}
                                  onClick={() => handleOpenCitation(msg.id, src.citationIndex)}
                                  onMouseEnter={() => handleHoverCitation(msg.id, src.citationIndex)}
                                />
                                <span className="font-mono text-[11px] text-ink-500 dark:text-night-400 truncate">
                                  {src.documentNumber ?? src.repositoryName}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleOpenCitation(msg.id, src.citationIndex)}
                                className="block text-left text-xs text-ink-800 dark:text-paper-200 hover:text-seal-600 dark:hover:text-seal-400 line-clamp-2 leading-snug cursor-pointer"
                              >
                                {src.documentTitle}
                              </button>
                            </div>
                          );
                        })}
                      </aside>
                    )}
                  </article>
                );
              })
            )}
            {isSearching && (
              <ArchivalSearchingAnimation label="Đang lật tìm điều khoản & đóng dấu số trang..." />
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Bottom Composer */}
        <div
          ref={controlsRef}
          className="px-4 sm:px-8 py-3.5 border-t border-paper-300/80 dark:border-night-800 bg-paper-100 dark:bg-night-950"
        >
          <div className={`mx-auto space-y-2 ${pdfDrawerOpen ? 'max-w-2xl' : 'max-w-3xl'}`}>
            <div className="flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 relative">
                <button
                  type="button"
                  onClick={() => {
                    setScopeOpen((v) => !v);
                    setMoreMenuOpen(false);
                  }}
                  aria-expanded={scopeOpen}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-paper-200/80 dark:bg-night-850 text-ink-700 dark:text-paper-200 hover:bg-paper-200 dark:hover:bg-night-800 cursor-pointer"
                >
                  <SlidersHorizontal className="w-3 h-3" />
                  <span>Phạm vi: {scopeSummary}</span>
                </button>

                {scopeOpen && (
                  <div className="absolute left-0 bottom-full mb-2 w-80 max-w-[90vw] p-3 rounded-lg bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-700 shadow-xl z-30 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-ink-900 dark:text-paper-100">Phạm vi tra cứu</span>
                      <button
                        type="button"
                        onClick={() => handleToggleScope({ type: 'all', id: 'all', label: 'Toàn bộ' })}
                        className="text-[11px] text-seal-600 dark:text-seal-400 hover:underline cursor-pointer"
                      >
                        Toàn bộ
                      </button>
                    </div>

                    <div role="tablist" className="flex items-center gap-3 border-b border-paper-200 dark:border-night-800 text-[11px]">
                      {[
                        { id: 'repository', label: 'Kho' },
                        { id: 'folder', label: 'Thư mục' },
                        { id: 'document', label: 'Văn bản' },
                      ].map((t) => (
                        <button
                          key={t.id}
                          role="tab"
                          type="button"
                          aria-selected={scopeTab === t.id}
                          onClick={() => {
                            setScopeTab(t.id as 'repository' | 'folder' | 'document');
                            setScopeSearch('');
                          }}
                          className={`pb-1.5 border-b-2 cursor-pointer ${
                            scopeTab === t.id
                              ? 'border-seal-600 dark:border-seal-400 text-ink-900 dark:text-paper-100 font-semibold'
                              : 'border-transparent text-ink-500 dark:text-night-400'
                          }`}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>

                    {scopeTab !== 'repository' && (
                      <input
                        type="text"
                        value={scopeSearch}
                        onChange={(e) => setScopeSearch(e.target.value)}
                        placeholder={scopeTab === 'folder' ? 'Lọc thư mục...' : 'Lọc tên hoặc số hiệu...'}
                        className="w-full px-2.5 py-1.5 rounded bg-paper-100 dark:bg-night-950 border border-paper-300 dark:border-night-700 text-xs"
                      />
                    )}

                    <div className="max-h-52 overflow-y-auto space-y-1">
                      {scopeTab === 'repository' &&
                        accessibleRepos.map((repo) => {
                          const checked = activeConv?.scopes.some(
                            (s) => s.type === 'repository' && s.id === repo.id
                          );
                          return (
                            <button
                              key={repo.id}
                              type="button"
                              onClick={() =>
                                handleToggleScope({ type: 'repository', id: repo.id, label: repo.name })
                              }
                              className="w-full flex items-center justify-between px-2 py-1.5 rounded text-left text-xs hover:bg-paper-200/60 dark:hover:bg-night-850 cursor-pointer"
                            >
                              <span className="text-ink-800 dark:text-paper-200">{repo.name}</span>
                              {checked && <Check className="w-3.5 h-3.5 text-seal-600 dark:text-seal-400" />}
                            </button>
                          );
                        })}

                      {scopeTab === 'folder' &&
                        accessibleFolders
                          .filter(
                            (f) =>
                              !scopeSearch.trim() ||
                              normalizeVietnamese(f.name).includes(normalizeVietnamese(scopeSearch))
                          )
                          .map((folder) => {
                            const checked = activeConv?.scopes.some(
                              (s) => s.type === 'folder' && s.id === folder.id
                            );
                            return (
                              <button
                                key={folder.id}
                                type="button"
                                onClick={() =>
                                  handleToggleScope({ type: 'folder', id: folder.id, label: folder.name })
                                }
                                className="w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded text-left text-xs hover:bg-paper-200/60 dark:hover:bg-night-850 cursor-pointer"
                              >
                                <span className="min-w-0 truncate text-ink-800 dark:text-paper-200">
                                  {folder.name}{' '}
                                  <span className="text-[11px] text-ink-400">
                                    · {repoNameMap.get(folder.repositoryId)}
                                  </span>
                                </span>
                                {checked && (
                                  <Check className="w-3.5 h-3.5 text-seal-600 dark:text-seal-400 shrink-0" />
                                )}
                              </button>
                            );
                          })}

                      {scopeTab === 'document' &&
                        accessibleDocs
                          .filter(
                            (d) =>
                              !scopeSearch.trim() ||
                              normalizeVietnamese(`${d.title} ${d.metadata.documentNumber ?? ''}`).includes(
                                normalizeVietnamese(scopeSearch)
                              )
                          )
                          .slice(0, 24)
                          .map((doc) => {
                            const checked = activeConv?.scopes.some(
                              (s) => s.type === 'document' && s.id === doc.id
                            );
                            return (
                              <button
                                key={doc.id}
                                type="button"
                                onClick={() =>
                                  handleToggleScope({
                                    type: 'document',
                                    id: doc.id,
                                    label: doc.metadata.documentNumber ?? doc.title.slice(0, 28),
                                  })
                                }
                                className="w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded text-left text-xs hover:bg-paper-200/60 dark:hover:bg-night-850 cursor-pointer"
                              >
                                <span className="min-w-0 truncate text-ink-800 dark:text-paper-200">
                                  <span className="font-mono text-[11px] text-ink-500 mr-1.5">
                                    {doc.metadata.documentNumber ?? '---'}
                                  </span>
                                  {doc.title}
                                </span>
                                {checked && (
                                  <Check className="w-3.5 h-3.5 text-seal-600 dark:text-seal-400 shrink-0" />
                                )}
                              </button>
                            );
                          })}
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setOnlySourcedMode((v) => !v)}
                  aria-pressed={onlySourcedMode}
                  className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${
                    onlySourcedMode
                      ? 'bg-ink-900 text-paper-50 dark:bg-paper-100 dark:text-ink-900 font-medium'
                      : 'text-ink-600 dark:text-night-400 hover:bg-paper-200/70 dark:hover:bg-night-850'
                  }`}
                >
                  Chỉ nguồn
                </button>
              </div>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setMoreMenuOpen((v) => !v);
                    setScopeOpen(false);
                  }}
                  aria-label="Thêm thao tác"
                  className="p-1.5 rounded text-ink-500 hover:text-ink-900 dark:hover:text-paper-100 hover:bg-paper-200/70 dark:hover:bg-night-850 cursor-pointer"
                >
                  <MoreHorizontal className="w-4 h-4" />
                </button>
                {moreMenuOpen && (
                  <div className="absolute right-0 bottom-full mb-1.5 w-40 rounded-md bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-700 shadow-lg py-1 z-30">
                    <button
                      type="button"
                      onClick={() => {
                        createConversation();
                        setActiveMessageId(null);
                        setPdfDrawerOpen(false);
                        setMoreMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-1.5 text-left text-ink-700 dark:text-paper-200 hover:bg-paper-200/60 dark:hover:bg-night-850 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Tạo mới
                    </button>
                    <button
                      type="button"
                      onClick={handleExportConversation}
                      className="w-full flex items-center gap-2 px-3 py-1.5 text-left text-ink-700 dark:text-paper-200 hover:bg-paper-200/60 dark:hover:bg-night-850 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Xuất tệp
                    </button>
                  </div>
                )}
              </div>
            </div>

            {guestExhausted ? (
              <div className="p-3 rounded-lg bg-seal-50/70 dark:bg-seal-950/40 border border-seal-600/40 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 text-seal-700 dark:text-seal-300 font-medium">
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                  Đã hết {guestQuota.limit} câu hỏi AI hôm nay (chế độ Khách).
                </span>
                <button
                  type="button"
                  onClick={() => {
                    logout({ showToast: false, broadcast: false, redirectToLanding: false });
                    navigate('/dang-nhap', { replace: true });
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-seal-600 hover:bg-seal-700 text-paper-50 font-medium cursor-pointer whitespace-nowrap"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  Đăng nhập tài khoản tổ chức
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleSend();
                }}
                className="flex items-center gap-2 p-1.5 rounded-lg bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-700 focus-within:border-ink-700 dark:focus-within:border-paper-300"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  disabled={isStreaming}
                  placeholder={
                    isGuestLimited
                      ? `Hỏi trên văn bản công khai (còn ${guestRemaining}/${guestQuota.limit} câu hôm nay)...`
                      : `Đặt câu hỏi trên tài liệu trong ${activeWorkspace?.name ?? 'không gian này'}...`
                  }
                  className="flex-1 bg-transparent px-3 py-2 text-sm text-ink-900 dark:text-paper-100 placeholder:text-ink-400 dark:placeholder:text-night-400 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={isStreaming || !input.trim()}
                  className="px-4 py-2 rounded-md text-xs font-medium bg-seal-600 hover:bg-seal-700 dark:bg-seal-500 text-paper-50 disabled:opacity-40 transition-colors whitespace-nowrap cursor-pointer"
                >
                  {isStreaming ? 'Đang tra...' : 'Hỏi'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Right Slide-Over Verification PDF Drawer */}
      <AnimatePresence>
        {pdfDrawerOpen && activeSource && (
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            aria-label="Văn bản gốc đối chiếu"
            className="w-full lg:w-[46%] xl:w-[44%] shrink-0 fixed lg:static inset-y-0 right-0 z-30 flex flex-col border-l border-paper-300 dark:border-night-800 bg-paper-200/70 dark:bg-night-900 shadow-2xl lg:shadow-none"
          >
            <div className="px-4 py-2.5 bg-paper-50 dark:bg-night-900 border-b border-paper-300 dark:border-night-800 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 overflow-x-auto">
                {activeSources.map((src) => (
                  <SealStamp
                    key={src.chunkId}
                    citationIndex={src.citationIndex}
                    pageNumber={src.pageNumber}
                    expired={src.legalStatus === 'expired'}
                    active={activeCitationIdx === src.citationIndex}
                    onClick={() => setActiveCitationIdx(src.citationIndex)}
                  />
                ))}
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setPdfZoom((z) => Math.max(85, z - 10))}
                  aria-label="Thu nhỏ"
                  className="p-1.5 text-ink-500 hover:text-ink-900 dark:hover:text-paper-100 cursor-pointer"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <span className="font-mono text-[11px] tabular-nums text-ink-500 w-9 text-center">
                  {pdfZoom}%
                </span>
                <button
                  type="button"
                  onClick={() => setPdfZoom((z) => Math.min(125, z + 10))}
                  aria-label="Phóng to"
                  className="p-1.5 text-ink-500 hover:text-ink-900 dark:hover:text-paper-100 cursor-pointer"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    openDocumentPreview(activeSource.documentId, activeSource.pageNumber, activeSource.chunkId)
                  }
                  aria-label="Mở đầy đủ"
                  className="p-1.5 text-ink-500 hover:text-ink-900 dark:hover:text-paper-100 cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setPdfDrawerOpen(false)}
                  aria-label="Đóng bản gốc"
                  className="p-1.5 text-ink-500 hover:text-ink-900 dark:hover:text-paper-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5 sm:p-7">
              <div
                style={{ fontSize: `${(pdfZoom / 100) * 14}px` }}
                className="relative mx-auto max-w-xl bg-paper-50 dark:bg-night-950 border border-paper-300 dark:border-night-800 shadow-sm px-6 sm:px-9 py-8 space-y-5"
              >
                {activeSource.legalStatus === 'expired' && (
                  <div className="absolute top-6 right-6 z-10">
                    <ExpiredWatermark />
                  </div>
                )}

                <div className="pb-4 border-b border-paper-300/80 dark:border-night-800 space-y-1">
                  <p className="font-mono text-xs text-ink-500 dark:text-night-400">
                    {activeSource.documentNumber ?? '---'} · Trang {activeSource.pageNumber}
                    {activeSourceDoc?.pageCount ? `/${activeSourceDoc.pageCount}` : ''}
                  </p>
                  <h3 className="font-display text-base font-semibold text-ink-900 dark:text-paper-100 pr-24">
                    {activeSourcePage?.heading ?? activeSource.documentTitle}
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-start">
                  <div className="sm:col-span-9 leading-[1.8] text-ink-800 dark:text-paper-200 whitespace-pre-line">
                    <mark
                      key={`${activeSource.chunkId}-${activeCitationIdx}`}
                      className="paper-highlight animate-highlight-sweep px-1 py-0.5 text-ink-900 dark:text-paper-100"
                    >
                      {activeSourcePage?.text ?? activeSource.excerpt}
                    </mark>
                  </div>
                  <aside className="sm:col-span-3 sm:border-l sm:border-paper-300 sm:dark:border-night-800 sm:pl-3 text-[11px] text-ink-500 dark:text-night-400 space-y-1">
                    <p className="font-mono font-semibold text-seal-600 dark:text-seal-400">
                      Tr.{activeSource.pageNumber}
                    </p>
                    <p>{activeSource.sectionTitle || 'Đoạn đối chiếu'}</p>
                  </aside>
                </div>

                <div className="pt-4 border-t border-paper-300/70 dark:border-night-800 flex items-center justify-between text-xs">
                  <span className="font-mono text-ink-400 dark:text-night-400 truncate">
                    {activeSourceDoc?.fileName ?? activeSource.documentTitle}
                  </span>
                  <button
                    type="button"
                    onClick={() => openDocumentPreview(activeSource.documentId, activeSource.pageNumber)}
                    className="text-slateink-600 dark:text-slateink-400 hover:text-seal-600 dark:hover:text-seal-400 shrink-0 cursor-pointer"
                  >
                    Xem đầy đủ
                  </button>
                </div>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      <UploadDocumentModal open={uploadOpen} onClose={() => setUploadOpen(false)} />
    </div>
  );
}
