import React, { useEffect, useRef, useState } from 'react';
import { Book, UserProfile } from '../types/book';
import { AiBookDraftRequest, generateAiBook } from '../services/aiAuthorService';
import { saveLocalBook } from '../services/localBooksDb';
import {
  AiChatMessage,
  answerGeneralOrBookQuestion,
  clearAiChatHistory,
  loadAiChatHistory,
  parseChatBookIntent,
  saveAiChatHistory
} from '../services/aiChatService';
import { canUseAiFeatures } from '../utils/ageAccess';
import {
  COLORBLIND_TYPE_LABELS,
  detectAccessibilityIntentFromChat
} from '../services/accessibilityService';
import {
  FOUNDER_EMAIL,
  FounderMessageRecord,
  InboxThread,
  listFounderMessages,
  listInboxThreads,
  markInboxThreadRead,
  replyToInboxThread,
  sendFounderMessageEmail,
  validateEmailAddress,
  validatePhoneNumber
} from '../services/emailService';
import { validateUserInput } from '../utils/inputGuard';
import { BookCoverArt } from './BookCoverArt';
import {
  BookOpen,
  Bot,
  CheckCircle2,
  ExternalLink,
  Inbox,
  KeyRound,
  Mail,
  Phone,
  Send,
  Sparkles,
  Trash2,
  X
} from 'lucide-react';

interface MessagesHubModalProps {
  isOpen: boolean;
  initialTab?: 'ai' | 'founder' | 'inbox';
  user: UserProfile;
  localBooks: Book[];
  onUnreadCountChange?: (count: number) => void;
  onBookCreated: (book: Book, openImmediately?: boolean) => void;
  onClose: () => void;
}

const STARTER_PROMPTS_05 = [
  'Çocuklar için hangi resimli ve sesli kitaplar var?',
  'Kurucuya nasıl mesaj gönderebilirim?'
];

const STARTER_PROMPTS_KIDS = [
  'İlköğretim ders kitapları ve oyun kitapları önerir misin?',
  'Konuşan bir kaplumbağa ve minik kedi hakkında 10 sayfalık masal yaz',
  'Uzayda gökkuşağı arayan sincaplar için 8 sayfalık şiir oluştur'
];

const STARTER_PROMPTS_ADULT = [
  'Eğitim, dini eserler ve orijinal kitaplardan neler önerirsin?',
  'Yağmurlu bir İstanbul akşamında eski bir sahaf hakkında 8 sayfalık aşk romanı yaz',
  'Mevlânâ ve hoşgörü üzerine 10 sayfalık maneviyat/felsefe eseri oluştur'
];

export const MessagesHubModal: React.FC<MessagesHubModalProps> = ({
  isOpen,
  initialTab = 'ai',
  user,
  localBooks,
  onUnreadCountChange,
  onBookCreated,
  onClose
}) => {
  const userName = user.username || user.fullName;
  const [activeTab, setActiveTab] = useState<'ai' | 'founder' | 'inbox'>(initialTab);
  const [messages, setMessages] = useState<AiChatMessage[]>(() => loadAiChatHistory(userName));
  const [inputText, setInputText] = useState('');
  const [busyStep, setBusyStep] = useState<string | null>(null);
  const [showApiDrawer, setShowApiDrawer] = useState(false);
  const [apiProvider, setApiProvider] = useState<'offline' | 'gemini' | 'openai'>('offline');
  const [apiKey, setApiKey] = useState('');
  const lastDraftRef = useRef<AiBookDraftRequest | undefined>(undefined);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  // Founder E-mail & Mandatory Phone / Email Confirmation state
  const [founderEmail, setFounderEmail] = useState(user.email || '');
  const [emailConfirmed, setEmailConfirmed] = useState(false);
  const [founderPhone, setFounderPhone] = useState(user.phone || '');
  const [founderCategory, setFounderCategory] = useState('Kitap / Yayıncı Önerisi');
  const [founderSubject, setFounderSubject] = useState('');
  const [founderBody, setFounderBody] = useState('');
  const [sendingEmail, setSendingEmail] = useState(false);
  const [emailStatusMsg, setEmailStatusMsg] = useState('');
  const [emailError, setEmailError] = useState('');
  const [sentHistory, setSentHistory] = useState<FounderMessageRecord[]>(() => listFounderMessages());

  // Inbox threads state
  const [inboxThreads, setInboxThreads] = useState<InboxThread[]>(() => listInboxThreads());
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(() => {
    const list = listInboxThreads();
    return list[0]?.id || null;
  });
  const [replyText, setReplyText] = useState('');
  const [replyBusy, setReplyBusy] = useState(false);

  const syncInboxState = (threads: InboxThread[]) => {
    setInboxThreads(threads);
    const unread = threads.reduce((s, t) => s + (t.unreadCount || 0), 0);
    onUnreadCountChange?.(unread);
  };

  useEffect(() => {
    setActiveTab(initialTab);
    if (isOpen) {
      const threads = listInboxThreads();
      syncInboxState(threads);
      if (!selectedThreadId && threads[0]) {
        setSelectedThreadId(threads[0].id);
      }
    }
  }, [initialTab, isOpen]);

  useEffect(() => {
    saveAiChatHistory(userName, messages);
  }, [messages, userName]);

  useEffect(() => {
    if (isOpen && activeTab === 'ai') {
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 60);
    }
  }, [isOpen, activeTab, messages.length, busyStep]);

  if (!isOpen) return null;

  const aiBookCreationAllowed = canUseAiFeatures(user.ageGroup);
  const starters =
    user.ageGroup === '0-5'
      ? STARTER_PROMPTS_05
      : user.ageGroup === '5-10'
      ? STARTER_PROMPTS_KIDS
      : STARTER_PROMPTS_ADULT;

  const handleSendAi = async (customText?: string) => {
    const text = (customText ?? inputText).trim();
    if (!text || busyStep) return;
    setInputText('');

    const userMsg: AiChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text,
      createdAt: new Date().toISOString()
    };
    setMessages((prev) => [...prev, userMsg]);

    // 0. Check accessibility intent ("renk körüyüm" / "engelliyim" / "kolay mod")
    const accessIntent = detectAccessibilityIntentFromChat(text);
    if (accessIntent.enableColorblind || accessIntent.enableEasyMode) {
      window.dispatchEvent(new CustomEvent('kitabim:accessibility', { detail: accessIntent }));
      const parts: string[] = [];
      if (accessIntent.enableColorblind) {
        const cbLabel =
          COLORBLIND_TYPE_LABELS[accessIntent.colorblindType || 'deuteranopia'].label;
        parts.push(
          `👁️ Renk Körüyüm Modu (${cbLabel}) otomatik olarak açıldı ve yüksek kontrastlı renk körü dostu tema uygulandı. Ayarlar > Erişilebilirlik bölümünden size özel önerilen 5 farklı renk körü dostu temadan dilediğinizi seçebilirsiniz.`
        );
      }
      if (accessIntent.enableEasyMode) {
        parts.push(
          '♿ Kolay Arayüz ve Büyük Yazı Modu otomatik olarak açıldı! Yazılar büyütüldü, düğmeler daha belirgin ve kolay dokunulur hâle getirildi. Ayrıca tüm kitaplarda Sesli Dinleme ve Canlı Söz Takibi her zaman yanınızda.'
        );
      }
      const replyMsg: AiChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: parts.join('\n\n'),
        createdAt: new Date().toISOString()
      };
      setMessages((prev) => [...prev, replyMsg]);
      return;
    }

    // 1. Check Q&A first
    const qa = answerGeneralOrBookQuestion(text, user.ageGroup);
    if (qa.isQuestion) {
      const replyMsg: AiChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: qa.answer,
        createdAt: new Date().toISOString()
      };
      setMessages((prev) => [...prev, replyMsg]);
      return;
    }

    // 2. Check book creation intent
    const intent = parseChatBookIntent(text, user.ageGroup, {
      ...(lastDraftRef.current || {
        subGenre: user.ageGroup === '5-10' ? 'Masal ve Fabl' : 'Roman - Fantastik',
        topic: text,
        moods: ['ilham-verici'],
        pageCount: 8,
        language: 'tr',
        styleTone: 'edebi'
      }),
      apiProvider,
      apiKey
    });

    if (!intent.shouldGenerate) {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: intent.assistantLead,
          createdAt: new Date().toISOString(),
          ageAdjustedNotice: intent.ageAdjustedNotice
        }
      ]);
      return;
    }

    if (!aiBookCreationAllowed) {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text:
            '🧸 0–5 yaş grubunda yapay zekâ kitap üretimi kapalıdır; ancak kütüphane akışındaki sesli hayvan, araç, doğa, alfabe ve sayı kitaplarını okuyabilirsin!',
          createdAt: new Date().toISOString()
        }
      ]);
      return;
    }

    lastDraftRef.current = intent.draft;
    setBusyStep('Sorunuz / konunuz işleniyor...');
    await new Promise((r) => setTimeout(r, 200));
    setBusyStep(`${intent.draft.subGenre} türünde ${intent.draft.pageCount} sayfa yazılıyor...`);

    try {
      const createdBook = await generateAiBook({
        ...intent.draft,
        targetAgeGroup: user.ageGroup,
        apiProvider,
        apiKey
      });
      await saveLocalBook(createdBook);
      onBookCreated(createdBook, false);

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: intent.assistantLead,
          createdAt: new Date().toISOString(),
          generatedBookId: createdBook.id,
          generatedBook: createdBook,
          suggestedDraft: intent.draft,
          ageAdjustedNotice: intent.ageAdjustedNotice
        }
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          text:
            err instanceof Error
              ? `Üzgünüm, yanıt/kitap hazırlanırken hata oluştu: ${err.message}`
              : 'Beklenmedik bir hata oluştu.',
          createdAt: new Date().toISOString()
        }
      ]);
    } finally {
      setBusyStep(null);
    }
  };

  const handleSendFounderMail = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailError('');
    setEmailStatusMsg('');

    if (!validateEmailAddress(founderEmail)) {
      setEmailError('Lütfen geçerli bir e-posta adresi girin.');
      return;
    }
    if (!emailConfirmed) {
      setEmailError('Mesajı göndermeden önce "E-posta adresim doğru" onay kutucuğunu işaretlemelisiniz.');
      return;
    }
    if (!validatePhoneNumber(founderPhone)) {
      setEmailError('Telefon numarası zorunludur. Lütfen geçerli bir telefon numarası girin (en az 10 rakam).');
      return;
    }

    const sCheck = validateUserInput(founderSubject, false);
    if (!sCheck.ok) {
      setEmailError(sCheck.message || 'Lütfen geçerli bir konu başlığı yazın.');
      return;
    }
    const bCheck = validateUserInput(founderBody, false);
    if (!bCheck.ok || founderBody.trim().length < 8) {
      setEmailError(
        bCheck.message || 'Lütfen kurucuya iletmek istediğiniz mesajı en az 8 karakter olarak yazın.'
      );
      return;
    }

    setSendingEmail(true);
    const res = await sendFounderMessageEmail({
      senderName: user.fullName,
      senderEmail: founderEmail.trim(),
      senderPhone: founderPhone.trim(),
      emailConfirmed,
      username: userName,
      category: founderCategory,
      subject: founderSubject.trim(),
      message: founderBody.trim()
    });
    setSendingEmail(false);
    setSentHistory(listFounderMessages());
    const updatedThreads = listInboxThreads();
    syncInboxState(updatedThreads);
    if (updatedThreads[0]) {
      setSelectedThreadId(updatedThreads[0].id);
    }
    setEmailStatusMsg(res.detail);
    setFounderSubject('');
    setFounderBody('');
  };

  const unreadCount = inboxThreads.reduce((s, t) => s + (t.unreadCount || 0), 0);
  const activeThread = inboxThreads.find((t) => t.id === selectedThreadId) || inboxThreads[0] || null;

  const mailtoHref = `mailto:${FOUNDER_EMAIL}?subject=${encodeURIComponent(
    `[Kitabım Burada - ${founderCategory}] ${founderSubject || 'Geri Bildirim'}`
  )}&body=${encodeURIComponent(founderBody || '')}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        className="border border-[#222e35] bg-[#0b141a] text-[#e9edef] rounded-2xl w-full max-w-3xl h-[90vh] max-h-[840px] flex flex-col shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Mesajlar Header */}
        <div className="bg-[#008069] text-white px-4 py-3 shrink-0 space-y-2.5 shadow">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="bg-white/20 h-9 w-9 shrink-0 rounded-full flex items-center justify-center">
                {activeTab === 'ai' ? <Bot className="h-5 w-5" /> : <Mail className="h-5 w-5" />}
              </div>
              <div className="min-w-0">
                <h2 className="text-sm sm:text-base font-bold truncate">
                  Mesajlar • Yapay Zeka & Kurucu İletişimi
                </h2>
                <p className="text-[11px] text-emerald-100/90 truncate">
                  {activeTab === 'ai'
                    ? 'çevrimiçi • soru sor, kitap yazdır veya öneri al'
                    : `Kurucu E-posta: ${FOUNDER_EMAIL}`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {activeTab === 'ai' && (
                <>
                  <button
                    type="button"
                    onClick={() => setShowApiDrawer((v) => !v)}
                    title="API Ayarı"
                    className="rounded-full p-2 text-emerald-100 hover:bg-white/15"
                  >
                    <KeyRound className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      clearAiChatHistory(userName);
                      setMessages([]);
                      lastDraftRef.current = undefined;
                    }}
                    title="Sohbeti Temizle"
                    className="rounded-full p-2 text-emerald-100 hover:bg-white/15"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={onClose}
                className="rounded-full p-2 text-white hover:bg-white/15"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* 3 Clean Hub Tabs: AI, Kurucuya Yaz, Gelen Kutusu */}
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('ai')}
              className={`rounded-xl py-2 px-2.5 text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                activeTab === 'ai'
                  ? 'bg-white text-[#075E54] shadow'
                  : 'bg-black/20 text-emerald-100 hover:bg-black/30'
              }`}
            >
              <Bot className="h-4 w-4 shrink-0" />
              <span className="truncate">🤖 Yapay Zekâ</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('founder')}
              className={`rounded-xl py-2 px-2.5 text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                activeTab === 'founder'
                  ? 'bg-white text-[#075E54] shadow'
                  : 'bg-black/20 text-emerald-100 hover:bg-black/30'
              }`}
            >
              <Mail className="h-4 w-4 shrink-0" />
              <span className="truncate">✉️ Kurucuya Yaz</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('inbox');
                const threads = listInboxThreads();
                syncInboxState(threads);
                if (threads[0]) {
                  setSelectedThreadId(threads[0].id);
                  syncInboxState(markInboxThreadRead(threads[0].id));
                }
              }}
              className={`rounded-xl py-2 px-2.5 text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                activeTab === 'inbox'
                  ? 'bg-white text-[#075E54] shadow'
                  : 'bg-black/20 text-emerald-100 hover:bg-black/30'
              }`}
            >
              <Inbox className="h-4 w-4 shrink-0" />
              <span className="truncate">📥 Gelen Kutusu</span>
              {unreadCount > 0 && (
                <span className="rounded-full bg-rose-600 px-1.5 py-0.5 text-[10px] font-black text-white leading-none">
                  {unreadCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* TAB 1: AI Q&A + BOOK CHAT */}
        {activeTab === 'ai' && (
          <>
            {showApiDrawer && (
              <div className="px-4 py-2.5 border-b border-[#222e35] bg-[#111b21] flex flex-wrap items-center gap-2 text-xs shrink-0">
                <span className="font-semibold text-[#aebac1]">Motor:</span>
                <select
                  value={apiProvider}
                  onChange={(e) => setApiProvider(e.target.value as 'offline' | 'gemini' | 'openai')}
                  className="rounded-lg border border-[#2a3942] bg-[#202c33] px-2 py-1 text-xs text-white outline-none"
                >
                  <option value="offline">Yerleşik Çevrimdışı YZ (Ücretsiz)</option>
                  <option value="gemini">Google Gemini API</option>
                  <option value="openai">OpenAI GPT API</option>
                </select>
                {apiProvider !== 'offline' && (
                  <input
                    type="password"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="API Anahtarını yapıştırın..."
                    className="flex-1 min-w-[180px] rounded-lg border border-[#2a3942] bg-[#202c33] px-2.5 py-1 text-xs text-white outline-none"
                  />
                )}
              </div>
            )}

            <div
              className="flex-1 overflow-y-auto p-3 sm:p-5 space-y-3"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.035) 1px, transparent 0)',
                backgroundSize: '20px 20px'
              }}
            >
              {messages.length === 0 && (
                <div className="rounded-2xl border border-[#00a884]/35 bg-[#182229] p-4 space-y-3">
                  <div className="flex items-start gap-2.5">
                    <Sparkles className="h-5 w-5 text-[#00a884] shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-white">
                        Merhaba {userName}! Soru sorabilir veya kitap yazdırabilirsin.
                      </p>
                      <p className="text-xs text-[#8696a0] leading-relaxed">
                        Merak ettiğin kitap türlerini, ders konularını ya da yayıncıları sor; istersen de konu ve sayfa sayısı belirterek hemen özgün bir kitap ürettir!
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {starters.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => handleSendAi(prompt)}
                        className="rounded-xl border border-[#2a3942] bg-[#202c33] px-3 py-2 text-left text-[11px] font-medium text-[#e9edef] hover:border-[#00a884] transition"
                      >
                        ✨ {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                const resolvedBook =
                  (msg.generatedBookId && localBooks.find((b) => b.id === msg.generatedBookId)) ||
                  msg.generatedBook;
                const firstPageSnippet = resolvedBook?.importedPages?.[0]?.content?.slice(0, 175);
                const timeLabel = new Date(msg.createdAt).toLocaleTimeString('tr-TR', {
                  hour: '2-digit',
                  minute: '2-digit'
                });

                return (
                  <div key={msg.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-[92%] sm:max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm space-y-2 shadow-md ${
                        isUser
                          ? 'bg-[#005c4b] text-[#e9edef] rounded-tr-sm'
                          : 'bg-[#202c33] text-[#e9edef] border border-[#2a3942] rounded-tl-sm'
                      }`}
                    >
                      {msg.ageAdjustedNotice && (
                        <div className="rounded-xl border border-sky-400/40 bg-sky-500/15 px-3 py-1.5 text-[11px] text-sky-200">
                          🛡️ {msg.ageAdjustedNotice}
                        </div>
                      )}

                      <p className="leading-relaxed whitespace-pre-line">{msg.text}</p>

                      {resolvedBook && (
                        <div className="rounded-xl border border-[#00a884]/50 bg-[#111b21] overflow-hidden shadow">
                          <div className="p-3 flex items-center gap-3">
                            <BookCoverArt
                              book={resolvedBook}
                              variant="mini"
                              className="h-16 w-12 rounded-lg shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-1">
                                <p className="text-xs sm:text-sm font-bold text-white truncate">
                                  {resolvedBook.title}
                                </p>
                                <span className="rounded-full bg-[#00a884]/20 px-2 py-0.5 text-[10px] font-bold text-[#00a884] shrink-0">
                                  ✓ Eklendi
                                </span>
                              </div>
                              <p className="text-[11px] text-[#8696a0] mt-0.5">
                                {resolvedBook.subGenre} • {resolvedBook.pageCount} sayfa
                              </p>
                              {firstPageSnippet && (
                                <p className="text-[11px] text-[#aebac1] leading-snug line-clamp-2 italic mt-1">
                                  “{firstPageSnippet}…”
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="px-3 pb-3 flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                onBookCreated(resolvedBook, true);
                                onClose();
                              }}
                              className="inline-flex items-center gap-1.5 rounded-full bg-[#00a884] px-3.5 py-1.5 text-xs font-extrabold text-[#111b21] hover:bg-[#06cf9c] shadow"
                            >
                              <BookOpen className="h-3.5 w-3.5" />
                              <span>📖 Hemen Oku / Dinle</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSendAi('Bu kitabı 6 sayfa daha uzun devam ettir')}
                              className="rounded-full border border-[#2a3942] bg-[#202c33] px-3 py-1.5 text-[11px] font-semibold text-[#e9edef] hover:border-[#00a884]"
                            >
                              ➕ Sayfa Uzat
                            </button>
                          </div>
                        </div>
                      )}

                      <div className="flex items-center justify-end gap-1 text-[10px] text-[#8696a0]">
                        <span>{timeLabel}</span>
                        {isUser && <span className="text-[#53bdeb] font-bold">✓✓</span>}
                      </div>
                    </div>
                  </div>
                );
              })}

              {busyStep && (
                <div className="flex justify-start">
                  <div className="bg-[#202c33] border border-[#2a3942] rounded-2xl rounded-tl-sm px-4 py-2.5 text-xs flex items-center gap-2 text-[#00a884]">
                    <Sparkles className="h-4 w-4 animate-spin" />
                    <span>{busyStep}</span>
                  </div>
                </div>
              )}

              <div ref={bottomRef} />
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendAi();
              }}
              className="px-3 py-2.5 bg-[#202c33] border-t border-[#222e35] flex items-center gap-2 shrink-0"
            >
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Soru sor veya kitap yazdır (örn: Hangi eğitim kitapları var? / Şiir yaz)..."
                disabled={Boolean(busyStep)}
                className="flex-1 rounded-full bg-[#2a3942] px-4 py-2.5 text-xs sm:text-sm text-white placeholder:text-[#8696a0] outline-none"
              />
              <button
                type="submit"
                disabled={!inputText.trim() || Boolean(busyStep)}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#00a884] text-[#111b21] shadow hover:bg-[#06cf9c] disabled:opacity-50 transition"
                title="Gönder"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </>
        )}

        {/* TAB 2: DIRECT EMAIL TO FOUNDER (emreyilmazes26@gmail.com) */}
        {activeTab === 'founder' && (
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 bg-[#0b141a]">
            <div className="rounded-2xl border border-[#00a884]/40 bg-[#182229] p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                  <Mail className="h-4 w-4 text-[#00a884]" />
                  Uygulama Kurucusuna Doğrudan Mesaj & E-posta
                </h3>
                <p className="text-xs text-[#8696a0] mt-0.5">
                  İstek, öneri, eklenmesini istediğiniz kitaplar ve geri bildirimler doğrudan{' '}
                  <strong className="text-[#00a884]">{FOUNDER_EMAIL}</strong> adresine gönderilir.
                </p>
              </div>
              <a
                href={mailtoHref}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#2a3942] bg-[#202c33] px-3 py-2 text-xs font-bold text-white hover:border-[#00a884]"
              >
                <ExternalLink className="h-3.5 w-3.5 text-[#00a884]" />
                <span>E-posta Uygulamasıyla Aç</span>
              </a>
            </div>

            <form onSubmit={handleSendFounderMail} className="space-y-3.5 rounded-2xl border border-[#222e35] bg-[#111b21] p-4 sm:p-5">
              {emailError && (
                <div className="rounded-xl border border-rose-500/50 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-300">
                  {emailError}
                </div>
              )}
              {emailStatusMsg && (
                <div className="rounded-xl border border-emerald-500/50 bg-emerald-500/10 px-3.5 py-2 text-xs text-emerald-300 flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{emailStatusMsg}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-[#8696a0] font-semibold mb-1">Gönderen</label>
                  <div className="rounded-xl border border-[#2a3942] bg-[#202c33] px-3 py-2 text-white">
                    {user.fullName} (@{userName})
                  </div>
                </div>
                <div>
                  <label className="block text-[#8696a0] font-semibold mb-1">Mesaj Türü</label>
                  <select
                    value={founderCategory}
                    onChange={(e) => setFounderCategory(e.target.value)}
                    className="w-full rounded-xl border border-[#2a3942] bg-[#202c33] px-3 py-2 text-white outline-none"
                  >
                    <option value="Kitap / Yayıncı Önerisi">📚 Kitap / Yayıncı Önerisi</option>
                    <option value="Soru & Destek">❓ Soru & Destek</option>
                    <option value="Hata Bildirimi">🛠️ Hata Bildirimi</option>
                    <option value="Genel Teşekkür & Yorum">⭐ Genel Teşekkür & Yorum</option>
                  </select>
                </div>
              </div>

              {/* Mandatory Phone + Email Accuracy Confirmation */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-[#8696a0] font-semibold mb-1">
                    E-posta Adresiniz * (Doğrulayın)
                  </label>
                  <input
                    type="email"
                    required
                    value={founderEmail}
                    onChange={(e) => {
                      setFounderEmail(e.target.value);
                      setEmailConfirmed(false);
                    }}
                    placeholder="ornek@mail.com"
                    className="w-full rounded-xl border border-[#2a3942] bg-[#202c33] px-3 py-2 text-sm text-white outline-none focus:border-[#00a884]"
                  />
                </div>
                <div>
                  <label className="flex items-center justify-between gap-1 text-[#8696a0] font-semibold mb-1">
                    <span className="flex items-center gap-1">
                      <Phone className="h-3.5 w-3.5 text-[#00a884]" />
                      Telefon Numaranız * (Başında 0 olmadan 10 hane)
                    </span>
                    <span className="text-[10px] font-mono text-[#00a884]">
                      {founderPhone.length}/10
                    </span>
                  </label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    required
                    value={founderPhone}
                    onChange={(e) => {
                      const clean = e.target.value.replace(/\D/g, '').replace(/^0+/, '').slice(0, 10);
                      setFounderPhone(clean);
                    }}
                    placeholder="5XX XXX XX XX (Başında 0 olmadan 10 sayı)"
                    className="w-full rounded-xl border border-[#2a3942] bg-[#202c33] px-3 py-2 text-sm text-white outline-none focus:border-[#00a884]"
                  />
                </div>
              </div>

              <label className="flex items-start gap-2.5 rounded-xl border border-amber-400/40 bg-amber-500/10 p-3 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={emailConfirmed}
                  onChange={(e) => setEmailConfirmed(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0"
                />
                <div>
                  <div className="font-bold text-amber-200">
                    E-posta adresiniz doğru mu?
                  </div>
                  <p className="text-[11px] text-[#cfd8dc] mt-0.5">
                    Geri dönüş yapılabilmesi için <strong>{founderEmail || '(e-posta girilmedi)'}</strong> e-posta adresimin ve telefon numaramın doğru olduğunu kabul ve onaylıyorum.
                  </p>
                </div>
              </label>

              <div className="text-xs">
                <label className="block text-[#8696a0] font-semibold mb-1">Konu Başlığı *</label>
                <input
                  type="text"
                  required
                  value={founderSubject}
                  onChange={(e) => setFounderSubject(e.target.value)}
                  placeholder="Örn: Şu yayınevi veya ders kitabı eklenebilir mi?"
                  className="w-full rounded-xl border border-[#2a3942] bg-[#202c33] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#00a884]"
                />
              </div>

              <div className="text-xs">
                <label className="block text-[#8696a0] font-semibold mb-1">Mesajınız *</label>
                <textarea
                  rows={4}
                  required
                  value={founderBody}
                  onChange={(e) => setFounderBody(e.target.value)}
                  placeholder="Kurucuya iletmek istediğiniz mesajınızı yazın..."
                  className="w-full rounded-xl border border-[#2a3942] bg-[#202c33] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#00a884]"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={sendingEmail}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#00a884] px-5 py-2.5 text-xs sm:text-sm font-extrabold text-[#111b21] hover:bg-[#06cf9c] shadow disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  <span>{sendingEmail ? 'Gönderiliyor...' : 'Kurucuya Gönder'}</span>
                </button>
              </div>
            </form>

            {sentHistory.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-[#8696a0] uppercase tracking-wider">
                  Gönderilen Mesajlarınız ({sentHistory.length})
                </h4>
                <div className="space-y-2">
                  {sentHistory.slice(0, 6).map((m) => (
                    <div
                      key={m.id}
                      className="rounded-xl border border-[#222e35] bg-[#111b21] p-3 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-white">
                          [{m.category}] {m.subject}
                        </span>
                        <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                          {m.status === 'sent' ? '✓ İletildi' : '⏳ Kuyrukta'}
                        </span>
                      </div>
                      <p className="text-[#aebac1] line-clamp-2">{m.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: GELEN KUTUSU & TEKRAR İLETİŞİM */}
        {activeTab === 'inbox' && (
          <div className="flex-1 flex flex-col sm:flex-row overflow-hidden bg-[#0b141a]">
            {/* Threads list */}
            <div className="sm:w-64 border-b sm:border-b-0 sm:border-r border-[#222e35] overflow-y-auto p-2.5 space-y-1.5 max-h-48 sm:max-h-none shrink-0 bg-[#111b21]">
              <div className="text-[11px] font-bold text-[#8696a0] uppercase px-2 py-1">
                Konuşmalar ({inboxThreads.length})
              </div>
              {inboxThreads.map((th) => {
                const selected = activeThread?.id === th.id;
                return (
                  <button
                    key={th.id}
                    type="button"
                    onClick={() => {
                      setSelectedThreadId(th.id);
                      syncInboxState(markInboxThreadRead(th.id));
                    }}
                    className={`w-full rounded-xl border p-2.5 text-left transition space-y-1 ${
                      selected
                        ? 'border-[#00a884] bg-[#00a884]/15'
                        : 'border-[#222e35] bg-[#182229] hover:border-[#374a56]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[10px] font-bold text-[#00a884] truncate">
                        {th.category}
                      </span>
                      {th.unreadCount > 0 && (
                        <span className="rounded-full bg-rose-600 px-1.5 py-0.5 text-[9px] font-black text-white leading-none">
                          Yeni ({th.unreadCount})
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-bold text-white line-clamp-1">{th.subject}</p>
                    <p className="text-[10px] text-[#8696a0] line-clamp-1">
                      {th.messages[th.messages.length - 1]?.text || ''}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Active thread detail & Re-reply form */}
            <div className="flex-1 flex flex-col overflow-hidden">
              {!activeThread ? (
                <div className="flex-1 flex items-center justify-center p-6 text-xs text-[#8696a0]">
                  Gelen kutunuzda henüz mesaj bulunmuyor.
                </div>
              ) : (
                <>
                  <div className="px-4 py-2.5 border-b border-[#222e35] bg-[#182229] shrink-0">
                    <div className="text-xs sm:text-sm font-bold text-white truncate">
                      {activeThread.subject}
                    </div>
                    <div className="text-[10px] text-[#8696a0]">
                      {activeThread.category}
                      {activeThread.userPhone ? ` • Tel: ${activeThread.userPhone}` : ''}
                      {activeThread.userEmail ? ` • ${activeThread.userEmail}` : ''}
                    </div>
                  </div>

                  <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
                    {activeThread.messages.map((m) => {
                      const isUser = m.sender === 'user';
                      return (
                        <div key={m.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
                          <div
                            className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs space-y-1 shadow ${
                              isUser
                                ? 'bg-[#005c4b] text-white rounded-tr-sm'
                                : 'bg-[#202c33] text-[#e9edef] border border-[#2a3942] rounded-tl-sm'
                            }`}
                          >
                            <div className="text-[10px] font-bold text-emerald-300">
                              {m.senderLabel}
                            </div>
                            <p className="leading-relaxed whitespace-pre-line">{m.text}</p>
                            <div className="text-[9px] text-[#8696a0] text-right">
                              {new Date(m.createdAt).toLocaleString('tr-TR', {
                                hour: '2-digit',
                                minute: '2-digit',
                                day: '2-digit',
                                month: '2-digit'
                              })}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (!replyText.trim() || replyBusy) return;
                      setReplyBusy(true);
                      const nextThreads = await replyToInboxThread(
                        activeThread.id,
                        `${user.fullName} (@${userName})`,
                        replyText
                      );
                      setReplyBusy(false);
                      setReplyText('');
                      syncInboxState(nextThreads);
                    }}
                    className="p-3 border-t border-[#222e35] bg-[#182229] flex items-center gap-2 shrink-0"
                  >
                    <input
                      type="text"
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Bu mesaj üzerinden tekrar iletişim kurun / yanıt yazın..."
                      disabled={replyBusy}
                      className="flex-1 rounded-full bg-[#2a3942] px-4 py-2 text-xs text-white placeholder:text-[#8696a0] outline-none"
                    />
                    <button
                      type="submit"
                      disabled={!replyText.trim() || replyBusy}
                      className="inline-flex items-center gap-1 rounded-full bg-[#00a884] px-4 py-2 text-xs font-extrabold text-[#111b21] hover:bg-[#06cf9c] disabled:opacity-50"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>Yanıtla</span>
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
