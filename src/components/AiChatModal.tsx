import React, { useEffect, useRef, useState } from 'react';
import { AgeGroup, Book } from '../types/book';
import { AiBookDraftRequest, generateAiBook } from '../services/aiAuthorService';
import { saveLocalBook } from '../services/localBooksDb';
import {
  AiChatMessage,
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
import { BookCoverArt } from './BookCoverArt';
import {
  BookOpen,
  Bot,
  KeyRound,
  Send,
  Sparkles,
  Trash2,
  X
} from 'lucide-react';

interface AiChatModalProps {
  isOpen: boolean;
  userAgeGroup: AgeGroup;
  userName: string;
  localBooks: Book[];
  onBookCreated: (book: Book, openImmediately?: boolean) => void;
  onClose: () => void;
}

const STARTER_PROMPTS_KIDS = [
  'Konuşan bir kaplumbağa ve minik kedi hakkında 10 sayfalık komik masal yaz',
  'Uzayda gökkuşağı arayan sincaplar için 8 sayfalık şiir oluştur',
  'Okul bahçesinde deney yapan çocuklar üzerine 12 sayfalık bilim öyküsü yaz'
];

const STARTER_PROMPTS_ADULT = [
  'Yağmurlu bir İstanbul akşamında eski bir sahaf hakkında 8 sayfalık aşk romanı yaz',
  'Aziz Sancar ve bilim tutkusu üzerine 10 sayfalık ilham verici biyografi yaz',
  'Karadeniz yaylaları hakkında 6 sayfalık gezi yazısı ve şiirler oluştur'
];

export const AiChatModal: React.FC<AiChatModalProps> = ({
  isOpen,
  userAgeGroup,
  userName,
  localBooks,
  onBookCreated,
  onClose
}) => {
  const [messages, setMessages] = useState<AiChatMessage[]>(() => loadAiChatHistory(userName));
  const [inputText, setInputText] = useState('');
  const [busyStep, setBusyStep] = useState<string | null>(null);
  const [showApiDrawer, setShowApiDrawer] = useState(false);
  const [apiProvider, setApiProvider] = useState<'offline' | 'gemini' | 'openai'>('offline');
  const [apiKey, setApiKey] = useState('');
  const lastDraftRef = useRef<AiBookDraftRequest | undefined>(undefined);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    saveAiChatHistory(userName, messages);
  }, [messages, userName]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 60);
    }
  }, [isOpen, messages.length, busyStep]);

  if (!isOpen) return null;

  if (!canUseAiFeatures(userAgeGroup)) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4">
        <div className="kb-surface border max-w-md w-full p-6 text-center space-y-4">
          <p className="text-3xl">🧸</p>
          <h3 className="text-base font-bold">Yapay Zeka Sohbeti 5 Yaş ve Üzeri İçindir</h3>
          <p className="text-xs kb-muted">
            0–5 yaş profilinde yalnızca sesli ve resimli okul öncesi çocuk kitapları sunulmaktadır.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="kb-accent-btn px-5 py-2 text-xs font-bold"
          >
            Kapat
          </button>
        </div>
      </div>
    );
  }

  const starters = userAgeGroup === '5-10' ? STARTER_PROMPTS_KIDS : STARTER_PROMPTS_ADULT;

  const handleSend = async (customText?: string) => {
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

    const accessIntent = detectAccessibilityIntentFromChat(text);
    if (accessIntent.enableColorblind || accessIntent.enableEasyMode) {
      window.dispatchEvent(new CustomEvent('kitabim:accessibility', { detail: accessIntent }));
      const parts: string[] = [];
      if (accessIntent.enableColorblind) {
        const cbLabel =
          COLORBLIND_TYPE_LABELS[accessIntent.colorblindType || 'deuteranopia'].label;
        parts.push(
          `👁️ Renk Körüyüm Modu (${cbLabel}) otomatik olarak açıldı ve renk körü dostu yüksek kontrastlı tema uygulandı.`
        );
      }
      if (accessIntent.enableEasyMode) {
        parts.push(
          '♿ Kolay Arayüz ve Büyük Yazı Modu otomatik olarak açıldı! Yazılar büyütüldü ve düğmeler sadeleştirildi.'
        );
      }
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: parts.join('\n\n'),
          createdAt: new Date().toISOString()
        }
      ]);
      return;
    }

    const intent = parseChatBookIntent(text, userAgeGroup, {
      ...(lastDraftRef.current || {
        subGenre: userAgeGroup === '5-10' ? 'Masal ve Fabl' : 'Roman - Fantastik',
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
      const replyMsg: AiChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: intent.assistantLead,
        createdAt: new Date().toISOString(),
        ageAdjustedNotice: intent.ageAdjustedNotice
      };
      setMessages((prev) => [...prev, replyMsg]);
      return;
    }

    lastDraftRef.current = intent.draft;
    setBusyStep('Konu ve karakterler analiz ediliyor...');
    await new Promise((r) => setTimeout(r, 220));
    setBusyStep(`${intent.draft.subGenre} türünde ${intent.draft.pageCount} sayfa yazılıyor...`);

    try {
      const createdBook = await generateAiBook({
        ...intent.draft,
        targetAgeGroup: userAgeGroup,
        apiProvider,
        apiKey
      });
      await saveLocalBook(createdBook);
      onBookCreated(createdBook, false);

      const aiMsg: AiChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: intent.assistantLead,
        createdAt: new Date().toISOString(),
        generatedBookId: createdBook.id,
        generatedBook: createdBook,
        suggestedDraft: intent.draft,
        ageAdjustedNotice: intent.ageAdjustedNotice
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      const errMsg: AiChatMessage = {
        id: `e-${Date.now()}`,
        role: 'assistant',
        text:
          err instanceof Error
            ? `Üzgünüm, kitabı oluştururken bir sorun oluştu: ${err.message}`
            : 'Kitap oluşturulurken beklenmedik bir hata oluştu.',
        createdAt: new Date().toISOString()
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setBusyStep(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        className="border border-[#222e35] bg-[#0b141a] text-[#e9edef] rounded-2xl w-full max-w-3xl h-[90vh] max-h-[820px] flex flex-col shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* WhatsApp Emerald Header */}
        <div
          className="flex items-center justify-between gap-2 px-4 py-3 bg-[#008069] text-white shrink-0 shadow"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="bg-white/20 h-10 w-10 shrink-0 rounded-full flex items-center justify-center shadow">
              <Bot className="h-5 w-5 text-white" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-bold truncate">Yapay Zekâ Yazar Sohbeti</h2>
                <span className="rounded-full bg-black/25 px-2 py-0.5 text-[10px] font-bold text-emerald-100 shrink-0">
                  {userAgeGroup}
                </span>
              </div>
              <p className="text-[11px] text-emerald-100/90 truncate">
                çevrimiçi • sohbetle kitap yazdır ve kütüphanene ekle
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setShowApiDrawer((v) => !v)}
              title="İsteğe bağlı Gemini / OpenAI API ayarı"
              className={`rounded-full p-2 text-xs transition ${
                showApiDrawer ? 'bg-white/25 text-white' : 'text-emerald-100 hover:bg-white/15'
              }`}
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
              className="rounded-full p-2 text-xs text-emerald-100 hover:bg-white/15"
            >
              <Trash2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full p-2 text-xs text-white hover:bg-white/15"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Optional API Key Drawer */}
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

        {/* WhatsApp Dark Canvas Messages Area */}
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
                  <p className="text-sm font-bold text-white">Merhaba {userName}! Ne yazmamı istersin?</p>
                  <p className="text-xs text-[#8696a0] leading-relaxed">
                    Örneğin konusu, türü (şiir, masal, öykü, bilim, roman, biyografi) ve sayfa sayısını
                    yazabilirsin. Oluşturduğum her kitap özgün kapağıyla kütüphanene eklenir!
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {starters.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => handleSend(prompt)}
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
                        <BookCoverArt book={resolvedBook} variant="mini" className="h-16 w-12 rounded-lg shrink-0" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <p className="text-xs sm:text-sm font-bold text-white truncate">{resolvedBook.title}</p>
                            <span className="rounded-full bg-[#00a884]/20 px-2 py-0.5 text-[10px] font-bold text-[#00a884] shrink-0">
                              ✓ Eklendi
                            </span>
                          </div>
                          <p className="text-[11px] text-[#8696a0] mt-0.5">
                            {resolvedBook.subGenre} • {resolvedBook.pageCount} sayfa • ~{resolvedBook.estimatedMinutes} dk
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
                          onClick={() => handleSend('Bu kitabı 6 sayfa daha uzun devam ettir')}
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

        {/* WhatsApp Bottom Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="px-3 py-2.5 bg-[#202c33] border-t border-[#222e35] flex items-center gap-2 shrink-0"
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={
              userAgeGroup === '5-10'
                ? 'Hangi masal, şiir veya bilim öyküsünü yazayım?'
                : 'Mesaj yaz (örn: 10 sayfalık şiir kitabı oluştur)...'
            }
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
      </div>
    </div>
  );
};
