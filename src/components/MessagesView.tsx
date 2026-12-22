import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Brush,
  CheckCheck,
  ExternalLink,
  Mail,
  Megaphone,
  MessageSquareText,
  Package,
  Send,
  Sparkles,
  Store,
  Zap,
} from 'lucide-react';
import type {
  ConversationThread,
  MessageCategory,
  Product,
  UserProfile,
} from '../types/marketplace';
import {
  filterConversations,
  formatTaka,
  getUnreadByCategory,
  toBengaliDigits,
} from '../utils/marketplace';

interface MessagesViewProps {
  conversations: ConversationThread[];
  activeThreadId: string | null;
  products: Product[];
  profile: UserProfile;
  onSelectThread: (threadId: string | null) => void;
  onSendMessage: (threadId: string, text: string) => void;
  onMarkAllRead: () => void;
  onUpdateEmail: (email: string) => void;
  onOpenProduct: (product: Product) => void;
  onBack?: () => void;
}

const CATEGORY_FILTER_ITEMS: Array<{
  id: Exclude<MessageCategory, 'all'>;
  label: string;
  bgClass: string;
  icon: typeof MessageSquareText;
}> = [
  { id: 'chat', label: 'চ্যাট', bgClass: 'bg-[#00b652]', icon: MessageSquareText },
  { id: 'orders', label: 'অর্ডার', bgClass: 'bg-[#0e6eff]', icon: Package },
  { id: 'offers', label: 'অফার', bgClass: 'bg-[#e6a400]', icon: Zap },
  { id: 'notice', label: 'নোটিশ', bgClass: 'bg-[#f43866]', icon: Megaphone },
];

const QUICK_REPLIES = [
  'এটা কি এখনো পাওয়া যাবে?',
  'দাম একটু কম হবে?',
  'ডেলিভারি চার্জ কত?',
  'পণ্যের অবস্থা কেমন?',
];

function ThreadAvatar({ thread, size = 'md' }: { thread: ConversationThread; size?: 'sm' | 'md' }) {
  const dim = size === 'sm' ? 'w-10 h-10 text-xs' : 'w-12 h-12 text-sm';
  const isDark = thread.avatarBg === '#1c1d18';
  return (
    <div
      className={`${dim} rounded-full flex items-center justify-center font-bold border border-gray-200/80 shrink-0 shadow-xs ${
        isDark ? 'text-[#facc15]' : 'text-[#0b8000]'
      }`}
      style={{ backgroundColor: thread.avatarBg }}
    >
      {thread.avatarVariant === 'support' ? (
        <Store className="w-5 h-5 text-[#ff6600]" />
      ) : thread.avatarVariant === 'cycle' ? (
        <Store className="w-5 h-5 text-[#ea580c]" />
      ) : (
        <span>{thread.avatarShort}</span>
      )}
    </div>
  );
}

export function MessagesView({
  conversations,
  activeThreadId,
  products,
  profile,
  onSelectThread,
  onSendMessage,
  onMarkAllRead,
  onUpdateEmail,
  onOpenProduct,
  onBack,
}: MessagesViewProps) {
  const [selectedFilter, setSelectedFilter] = useState<MessageCategory>('all');
  const [draft, setDraft] = useState('');
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [emailInput, setEmailInput] = useState(profile.email);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const unreadByCategory = useMemo(() => getUnreadByCategory(conversations), [conversations]);
  const totalUnread =
    unreadByCategory.chat +
    unreadByCategory.orders +
    unreadByCategory.offers +
    unreadByCategory.notice;

  const visibleThreads = useMemo(
    () => filterConversations(conversations, selectedFilter),
    [conversations, selectedFilter],
  );

  const activeThread = useMemo(
    () => conversations.find((t) => t.id === activeThreadId) ?? null,
    [conversations, activeThreadId],
  );

  const linkedProduct = useMemo(
    () =>
      activeThread?.linkedProductId
        ? products.find((p) => p.id === activeThread.linkedProductId) ?? null
        : null,
    [activeThread, products],
  );

  useEffect(() => {
    if (activeThread) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [activeThread?.id, activeThread?.messages.length]);

  const handleSendSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!activeThread || !draft.trim()) return;
    onSendMessage(activeThread.id, draft.trim());
    setDraft('');
  };

  const handleEmailSave = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = emailInput.trim();
    if (!trimmed || !trimmed.includes('@')) return;
    onUpdateEmail(trimmed);
    setShowEmailForm(false);
  };

  /* ---------------- Active Chat Thread View ---------------- */
  if (activeThread) {
    return (
      <div className="w-full max-w-[900px] mx-auto bg-white sm:rounded-2xl sm:my-3 sm:border sm:border-gray-200 shadow-xs flex flex-col h-[100dvh] sm:h-[calc(100dvh-24px)] overflow-hidden">
        {/* Chat Header */}
        <header className="px-3 sm:px-4 py-3 border-b border-gray-200 flex items-center justify-between gap-2 bg-white shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => onSelectThread(null)}
              aria-label="বার্তা তালিকায় ফিরুন"
              className="w-9 h-9 rounded-full hover:bg-gray-100 flex items-center justify-center text-gray-800 cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-5 h-5 stroke-[2.3]" />
            </button>

            <div className="relative shrink-0">
              <ThreadAvatar thread={activeThread} size="sm" />
              <span
                aria-hidden="true"
                className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#16a34a] border-2 border-white"
              />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-1">
                <h1 className="text-[15.5px] sm:text-[17px] font-bold text-[#142014] truncate">
                  {activeThread.senderName}
                </h1>
                {activeThread.verified && (
                  <BadgeCheck className="w-4 h-4 text-[#1877f2] fill-[#1877f2] stroke-white shrink-0" />
                )}
              </div>
              <p className="text-[11px] font-semibold text-[#0b8000]">এখন সক্রিয়</p>
            </div>
          </div>

          <span className="text-[11px] font-semibold text-gray-500 whitespace-nowrap shrink-0">
            {activeThread.dateLabel}
          </span>
        </header>

        {/* Pinned Linked Product Card */}
        {linkedProduct && (
          <div className="px-3 sm:px-4 py-2.5 bg-[#f7faf6] border-b border-gray-200/80 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              {linkedProduct.image ? (
                <img
                  src={linkedProduct.image}
                  alt={linkedProduct.title}
                  referrerPolicy="no-referrer"
                  className="w-11 h-11 rounded-lg object-cover border border-gray-200 shrink-0"
                />
              ) : (
                <div className="w-11 h-11 rounded-lg bg-[#e6f6e2] flex items-center justify-center text-[#0b8000] shrink-0">
                  <Package className="w-5 h-5" />
                </div>
              )}
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-bold text-[#142014] truncate">
                  {linkedProduct.title}
                </div>
                <div className="text-xs font-bold text-[#0b8000] tabular-nums">
                  {formatTaka(linkedProduct.price)}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onOpenProduct(linkedProduct)}
              className="px-3 py-1.5 rounded-lg border border-[#0b8000] bg-white text-[#0b8000] text-xs font-bold hover:bg-[#e6f6e2] flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>পণ্য দেখুন</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Chat Bubble Scroll Area */}
        <div className="flex-1 overflow-y-auto px-3 sm:px-4 py-4 space-y-2.5 bg-[#f8faf8]">
          {activeThread.messages.map((msg) => {
            const isMe = msg.sender === 'me';
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[82%] sm:max-w-[70%] px-3.5 py-2.5 rounded-2xl text-[13.5px] sm:text-sm leading-relaxed shadow-xs ${
                    isMe
                      ? 'bg-[#0b8000] text-white rounded-br-sm'
                      : 'bg-white text-[#172017] border border-gray-200 rounded-bl-sm'
                  }`}
                >
                  {msg.text}
                </div>
                <span className="text-[10.5px] text-gray-500 mt-1 px-1 flex items-center gap-1">
                  {msg.timeLabel}
                  {isMe && <CheckCheck className="w-3 h-3 text-[#0b8000]" />}
                </span>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Reply Chips + Compose Bar */}
        <div className="border-t border-gray-200 bg-white px-3 sm:px-4 pt-2 pb-2.5 space-y-2 shrink-0">
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {QUICK_REPLIES.map((reply) => (
              <button
                key={reply}
                type="button"
                onClick={() => onSendMessage(activeThread.id, reply)}
                className="px-3 py-1.5 rounded-full bg-[#f1faf0] hover:bg-[#dff4dc] border border-[#b9e6b1] text-[#096900] text-xs font-semibold whitespace-nowrap cursor-pointer transition shrink-0"
              >
                {reply}
              </button>
            ))}
          </div>

          <form onSubmit={handleSendSubmit} className="flex items-center gap-2">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="আপনার মেসেজ লিখুন..."
              className="flex-1 min-w-0 px-3.5 py-2.5 rounded-full border border-gray-300 bg-gray-50 focus:bg-white focus:border-[#0b8000] outline-none text-sm"
            />
            <button
              type="submit"
              disabled={!draft.trim()}
              aria-label="মেসেজ পাঠান"
              className="h-10 px-4 rounded-full bg-[#0b8000] hover:bg-[#096900] disabled:opacity-45 text-white font-bold text-sm flex items-center gap-1.5 cursor-pointer transition shrink-0"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">পাঠান</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  /* ---------------- Inbox List View (Matching Screenshot 2) ---------------- */
  return (
    <div className="w-full max-w-[900px] mx-auto pb-24">
      {/* Crisp Top Bar matching screenshot */}
      <header className="sticky top-0 z-20 bg-white border-b border-gray-100 px-4 py-3.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              aria-label="পিছনে ফিরে যান"
              className="w-9 h-9 -ml-1 rounded-full hover:bg-gray-100 flex items-center justify-center text-gray-800 cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          <h1 className="text-[24px] sm:text-[28px] font-bold text-[#142014] leading-none">
            বার্তাসমূহ
          </h1>
        </div>

        <button
          type="button"
          onClick={onMarkAllRead}
          className="inline-flex items-center gap-1.5 text-[13.5px] sm:text-sm font-semibold text-gray-700 hover:text-[#0b8000] transition cursor-pointer whitespace-nowrap"
        >
          <Brush className="w-4 h-4 stroke-[2.2]" />
          <span>সব পড়া হয়েছে</span>
          {totalUnread > 0 && (
            <span className="text-xs font-bold text-[#ec1c24] tabular-nums">
              ({toBengaliDigits(totalUnread)})
            </span>
          )}
        </button>
      </header>

      <div className="px-3 sm:px-4 pt-4 space-y-4">
        {/* 4 Colorful Circular Category Filter Buttons */}
        <div className="flex items-center gap-4 sm:gap-6 px-1">
          {CATEGORY_FILTER_ITEMS.map((item) => {
            const Icon = item.icon;
            const unread = unreadByCategory[item.id];
            const isSelected = selectedFilter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  setSelectedFilter((prev) => (prev === item.id ? 'all' : item.id))
                }
                aria-pressed={isSelected}
                aria-label={`${item.label} (${unread} টি অপঠিত)`}
                className="flex flex-col items-center gap-1.5 group cursor-pointer"
              >
                <div className="relative">
                  <span
                    className={`w-12 h-12 sm:w-13 sm:h-13 rounded-full ${item.bgClass} text-white flex items-center justify-center shadow-sm transition-transform group-hover:scale-105 ${
                      isSelected ? 'ring-3 ring-offset-2 ring-[#0b8000]' : ''
                    }`}
                  >
                    <Icon className="w-6 h-6 stroke-[2.2]" />
                  </span>
                  {unread > 0 && (
                    <span
                      data-testid={`msg-dot-${item.id}`}
                      className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-[#ec1c24] border-2 border-white"
                    />
                  )}
                </div>
                <span
                  className={`text-[11.5px] sm:text-xs font-semibold ${
                    isSelected ? 'text-[#0b8000] font-bold' : 'text-gray-600'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Daily Update Email Banner Card */}
        <div className="bg-white rounded-xl border border-gray-200 px-4 py-3 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          {!showEmailForm ? (
            <button
              type="button"
              onClick={() => setShowEmailForm(true)}
              className="w-full text-left flex items-center justify-between gap-2 cursor-pointer"
            >
              <span className="text-[13.5px] sm:text-[14.5px] text-gray-500 leading-snug">
                {profile.email
                  ? `ইমেইল আপডেট চালু আছে: ${profile.email}`
                  : 'প্রতিদিনের সব পুরাতন বাজার আপডেট পেতে এখনই আপনার ইমেইল আপডেট করুন'}
                <Sparkles className="inline-block w-4 h-4 text-[#f59e0b] ml-1 -mt-0.5" />
              </span>
              <Mail className="w-4 h-4 text-[#0b8000] shrink-0" />
            </button>
          ) : (
            <form onSubmit={handleEmailSave} className="flex items-center gap-2">
              <input
                type="email"
                required
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="আপনার ইমেইল লিখুন..."
                className="flex-1 min-w-0 px-3 py-2 rounded-lg border border-gray-300 focus:border-[#0b8000] outline-none text-sm"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#0b8000] text-white text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap"
              >
                সংরক্ষণ
              </button>
            </form>
          )}
        </div>

        {/* Section Heading */}
        <div className="flex items-center justify-between px-1 pt-1">
          <h2 className="text-[13.5px] sm:text-[15px] font-semibold text-gray-400">
            {selectedFilter === 'all'
              ? 'আগের বার্তাসমূহ'
              : `${CATEGORY_FILTER_ITEMS.find((c) => c.id === selectedFilter)?.label ?? ''} বার্তাসমূহ`}
          </h2>
          {selectedFilter !== 'all' && (
            <button
              type="button"
              onClick={() => setSelectedFilter('all')}
              className="text-xs font-bold text-[#0b8000] hover:underline cursor-pointer"
            >
              সব দেখুন
            </button>
          )}
        </div>

        {/* Conversation Cards */}
        {visibleThreads.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-gray-300 py-14 px-4 text-center space-y-2">
            <MessageSquareText className="w-10 h-10 text-gray-300 mx-auto" />
            <p className="text-sm font-bold text-gray-700">এই ক্যাটাগরিতে কোনো বার্তা নেই</p>
          </div>
        ) : (
          <div data-testid="messages-list" className="space-y-2.5">
            {visibleThreads.map((thread) => (
              <button
                key={thread.id}
                type="button"
                onClick={() => onSelectThread(thread.id)}
                className="w-full text-left bg-white hover:bg-[#f9fcf8] border border-gray-200 hover:border-[#0b8000]/50 rounded-xl px-3.5 sm:px-4 py-3.5 flex items-start gap-3 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition cursor-pointer"
              >
                <div className="relative shrink-0 mt-0.5">
                  <ThreadAvatar thread={thread} />
                  {thread.unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[20px] h-[20px] px-1 rounded-full bg-[#ec1c24] text-white text-[11px] font-bold flex items-center justify-center border-2 border-white leading-none tabular-nums">
                      {toBengaliDigits(thread.unreadCount)}
                    </span>
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[16px] sm:text-[17.5px] font-bold text-[#142014] truncate">
                      {thread.senderName}
                    </span>
                    {thread.verified && (
                      <BadgeCheck className="w-4 h-4 text-[#1877f2] fill-[#1877f2] stroke-white shrink-0" />
                    )}
                  </div>
                  <div className="text-[12px] sm:text-[12.5px] text-gray-400 font-medium tabular-nums">
                    {thread.dateLabel}
                  </div>
                  <p className="text-[13.5px] sm:text-[14.5px] text-gray-600 truncate pt-1">
                    {thread.preview}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
