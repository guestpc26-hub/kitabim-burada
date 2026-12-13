import React, { useEffect, useState } from 'react';
import {
  AgeGroup,
  Book,
  MOOD_LABELS,
  MoodTag,
  SubGenre
} from '../types/book';
import {
  canUseAiFeatures,
  getAllowedSubGenresForAge
} from '../utils/ageAccess';
import {
  AiStyleTone,
  generateAiBook
} from '../services/aiAuthorService';
import { saveLocalBook } from '../services/localBooksDb';
import { BookOpen, Sparkles, Wand2, X } from 'lucide-react';

interface AiAuthorModalProps {
  isOpen: boolean;
  userAgeGroup?: AgeGroup;
  onCreated: (book: Book, openImmediately?: boolean) => void;
  onClose: () => void;
}

const QUICK_TEMPLATES: Array<{
  label: string;
  subGenre: SubGenre;
  tone: AiStyleTone;
  topic: string;
  chars: string;
  moods: MoodTag[];
}> = [
  {
    label: '📜 Şiir Yaz',
    subGenre: 'Şiir',
    tone: 'siirsel',
    topic: 'Yağmurlu Akşamda İstanbul ve Umut',
    chars: 'Yolcu, Martı',
    moods: ['duygusal', 'huzurlu']
  },
  {
    label: '📖 Edebi Roman',
    subGenre: 'Roman - Aşk',
    tone: 'edebi',
    topic: 'Eski Sahaf Dükkânında Başlayan Hikâye',
    chars: 'Defne, Emre',
    moods: ['romantik', 'nostaljik']
  },
  {
    label: '👤 Biyografi Yaz',
    subGenre: 'Biyografi ve Otobiyografi',
    tone: 'biyografik',
    topic: 'Bilim ve Sanatla Dünyayı Değiştiren Öncü',
    chars: 'Prof. Dr. Aziz',
    moods: ['ilham-verici', 'dusundurucu']
  },
  {
    label: '🔬 Bilim & Deneme',
    subGenre: 'Deneme',
    tone: 'akademik',
    topic: 'Yavaş Okumanın ve Derin Düşünmenin Gücü',
    chars: '',
    moods: ['dusundurucu', 'huzurlu']
  },
  {
    label: '🎭 Tiyatro',
    subGenre: 'Tiyatro (Oyun)',
    tone: 'edebi',
    topic: 'Kış İstasyonunda Beklenen Tren',
    chars: 'Selin, Kaan, İstasyon Şefi',
    moods: ['dram', 'gizemli']
  },
  {
    label: '🧚 Masal',
    subGenre: 'Masal ve Fabl',
    tone: 'mizahi',
    topic: 'Bulutları Boyayan Minik Sincap',
    chars: 'Pofuduk, Bilge Baykuş',
    moods: ['masalsi', 'komik']
  }
];

export const AiAuthorModal: React.FC<AiAuthorModalProps> = ({
  isOpen,
  userAgeGroup = '18+',
  onCreated,
  onClose
}) => {
  const availableGenres = getAllowedSubGenresForAge(userAgeGroup, false);
  const [subGenre, setSubGenre] = useState<SubGenre>(() =>
    userAgeGroup === '5-10' ? 'Masal ve Fabl' : 'Şiir'
  );
  const [title, setTitle] = useState('');
  const [topic, setTopic] = useState('Yağmurlu Akşamda İstanbul ve Umut');
  const [characters, setCharacters] = useState('Defne, Emre');
  const [authorName, setAuthorName] = useState('Kitabım YZ Yazarı');
  const [styleTone, setStyleTone] = useState<AiStyleTone>('siirsel');
  const [moods, setMoods] = useState<MoodTag[]>(['duygusal', 'huzurlu']);
  const [pageCount, setPageCount] = useState(10);
  const [language, setLanguage] = useState<'tr' | 'en'>('tr');
  const [apiProvider, setApiProvider] = useState<'offline' | 'gemini' | 'openai'>('offline');
  const [apiKey, setApiKey] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!availableGenres.includes(subGenre)) {
      setSubGenre(availableGenres[0] || 'Masal ve Fabl');
    }
  }, [userAgeGroup]);

  if (!isOpen) return null;

  if (!canUseAiFeatures(userAgeGroup)) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4">
        <div className="kb-surface border max-w-md w-full p-6 text-center space-y-4">
          <p className="text-3xl">🧸</p>
          <h3 className="text-base font-bold">Yapay Zeka Stüdyosu 5 Yaş ve Üzeri İçindir</h3>
          <p className="text-xs kb-muted">
            0–5 yaş grubunda yalnızca okul öncesi resimli ve sesli çocuk kitapları gösterilmektedir.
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

  const visibleTemplates = QUICK_TEMPLATES.filter((t) => availableGenres.includes(t.subGenre));

  const applyTemplate = (tpl: (typeof QUICK_TEMPLATES)[number]) => {
    setSubGenre(tpl.subGenre);
    setStyleTone(tpl.tone);
    setTopic(tpl.topic);
    setCharacters(tpl.chars);
    setMoods(tpl.moods);
  };

  const toggleMood = (m: MoodTag) => {
    setMoods((prev) =>
      prev.includes(m) ? prev.filter((x) => x !== m) : prev.length < 4 ? [...prev, m] : prev
    );
  };

  const handleGenerate = async (openAfter: boolean) => {
    if (!topic.trim()) {
      setError('Lütfen yapay zekânın yazması için bir konu veya kişi adı girin.');
      return;
    }
    setError('');
    setBusy(true);
    try {
      const book = await generateAiBook({
        title: title.trim() || undefined,
        authorName: authorName.trim() || undefined,
        subGenre,
        topic: topic.trim(),
        characters: characters.trim() || undefined,
        moods,
        pageCount,
        language,
        styleTone,
        targetAgeGroup: userAgeGroup,
        apiProvider,
        apiKey
      });
      await saveLocalBook(book);
      onCreated(book, openAfter);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Eser oluşturulamadı.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-3 sm:p-5">
      <div
        className="kb-surface w-full max-w-3xl max-h-[90vh] flex flex-col border shadow-2xl overflow-hidden"
        style={{ borderColor: 'var(--kb-border)' }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-5 py-4 border-b"
          style={{ borderColor: 'var(--kb-border)' }}
        >
          <div className="flex items-center gap-2.5">
            <div className="kb-accent-btn w-9 h-9 rounded-xl flex items-center justify-center">
              <Wand2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold" style={{ color: 'var(--kb-text)' }}>
                Yapay Zeka Kitap, Şiir & Biyografi Stüdyosu
              </h2>
              <p className="text-xs kb-muted">
                Her kategoride sıfırdan benzersiz sayfalarla eser üretin — internet olmadan da çalışır!
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="kb-surface-2 rounded-xl p-1.5 hover:opacity-80"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
          {/* Quick Presets */}
          <div>
            <div className="font-semibold kb-muted mb-2">Hızlı Hazır Şablonlar:</div>
            <div className="flex flex-wrap gap-1.5">
              {visibleTemplates.map((tpl) => (
                <button
                  key={tpl.label}
                  type="button"
                  onClick={() => applyTemplate(tpl)}
                  className="kb-surface-2 rounded-xl border px-3 py-1.5 font-semibold hover:opacity-90"
                  style={{ color: 'var(--kb-text)' }}
                >
                  {tpl.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold mb-1" style={{ color: 'var(--kb-text)' }}>
                Kategori / Tür ({userAgeGroup === '5-10' ? '5–10 Yaşa Uygun Türler' : 'Tüm Kategoriler Açık'})
              </label>
              <select
                value={subGenre}
                onChange={(e) => setSubGenre(e.target.value as SubGenre)}
                className="kb-surface-2 w-full rounded-xl border px-3 py-2 outline-none"
                style={{ color: 'var(--kb-text)' }}
              >
                {availableGenres.map((sg) => (
                  <option key={sg} value={sg}>
                    {sg}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold mb-1" style={{ color: 'var(--kb-text)' }}>
                Anlatım Üslubu
              </label>
              <select
                value={styleTone}
                onChange={(e) => setStyleTone(e.target.value as AiStyleTone)}
                className="kb-surface-2 w-full rounded-xl border px-3 py-2 outline-none"
                style={{ color: 'var(--kb-text)' }}
              >
                <option value="edebi">Edebi & Akıcı</option>
                <option value="siirsel">Şiirsel & İmgeli</option>
                <option value="biyografik">Biyografik & Belgesel</option>
                <option value="akademik">Akademik & Araştırma</option>
                <option value="mizahi">Mizahi & Sıcak</option>
                <option value="epik">Epik & Macera</option>
                <option value="gerilim">Gizem & Gerilim</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-semibold mb-1" style={{ color: 'var(--kb-text)' }}>
              Kitap / Şiir Konusu veya Biyografi Kişisi *
            </label>
            <textarea
              rows={2}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Örn: Boğaz kenarında eski bir kitapçıda geçen aşk, veya Mustafa Kemal Atatürk'ün kitap tutkusu..."
              className="kb-surface-2 w-full rounded-xl border px-3 py-2 outline-none"
              style={{ color: 'var(--kb-text)' }}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold mb-1" style={{ color: 'var(--kb-text)' }}>
                Kitap Başlığı (İsteğe Bağlı)
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Boş bırakırsanız otomatik üretilir"
                className="kb-surface-2 w-full rounded-xl border px-3 py-2 outline-none"
                style={{ color: 'var(--kb-text)' }}
              />
            </div>

            <div>
              <label className="block font-semibold mb-1" style={{ color: 'var(--kb-text)' }}>
                Karakterler (Virgülle)
              </label>
              <input
                type="text"
                value={characters}
                onChange={(e) => setCharacters(e.target.value)}
                placeholder="Defne, Kerem, Prof. Altan"
                className="kb-surface-2 w-full rounded-xl border px-3 py-2 outline-none"
                style={{ color: 'var(--kb-text)' }}
              />
            </div>

            <div>
              <label className="block font-semibold mb-1" style={{ color: 'var(--kb-text)' }}>
                Yazar İmzası
              </label>
              <input
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                className="kb-surface-2 w-full rounded-xl border px-3 py-2 outline-none"
                style={{ color: 'var(--kb-text)' }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="kb-surface-2 rounded-xl border p-3">
              <div className="flex justify-between mb-1">
                <span className="font-semibold">Sayfa / Şiir Sayısı</span>
                <strong style={{ color: 'var(--kb-accent)' }}>{pageCount} sayfa</strong>
              </div>
              <input
                type="range"
                min={3}
                max={40}
                value={pageCount}
                onChange={(e) => setPageCount(Number(e.target.value))}
                className="w-full"
              />
            </div>

            <div className="kb-surface-2 rounded-xl border p-3">
              <div className="font-semibold mb-1.5">Dil</div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setLanguage('tr')}
                  className={`flex-1 rounded-lg py-1.5 font-semibold border ${
                    language === 'tr' ? 'kb-accent-btn border-transparent' : 'kb-surface'
                  }`}
                >
                  🇹🇷 Türkçe
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('en')}
                  className={`flex-1 rounded-lg py-1.5 font-semibold border ${
                    language === 'en' ? 'kb-accent-btn border-transparent' : 'kb-surface'
                  }`}
                >
                  🇬🇧 English
                </button>
              </div>
            </div>
          </div>

          {/* Moods */}
          <div>
            <div className="font-semibold mb-1.5" style={{ color: 'var(--kb-text)' }}>
              Duygu Tonu (En fazla 4):
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(MOOD_LABELS) as MoodTag[]).map((m) => {
                const selected = moods.includes(m);
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => toggleMood(m)}
                    className={`rounded-xl border px-2.5 py-1 text-[11px] font-semibold ${
                      selected ? 'kb-accent-btn border-transparent' : 'kb-surface-2'
                    }`}
                  >
                    {MOOD_LABELS[m].emoji} {MOOD_LABELS[m].label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional External API */}
          <div className="kb-surface-2 rounded-xl border p-3 space-y-2">
            <div className="font-semibold">
              Üretim Motoru (Varsayılan: Çevrimdışı Ücretsiz YZ — İnternet Gerektirmez)
            </div>
            <div className="flex flex-wrap gap-2">
              <select
                value={apiProvider}
                onChange={(e) => setApiProvider(e.target.value as 'offline' | 'gemini' | 'openai')}
                className="kb-surface rounded-xl border px-3 py-1.5 outline-none"
                style={{ color: 'var(--kb-text)' }}
              >
                <option value="offline">Yerleşik Çevrimdışı YZ Motoru (Önerilen)</option>
                <option value="gemini">Google Gemini API (Anahtar ile)</option>
                <option value="openai">OpenAI API (Anahtar ile)</option>
              </select>
              {apiProvider !== 'offline' && (
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="API Anahtarınızı girin (boşsa çevrimdışı motor çalışır)"
                  className="kb-surface flex-1 min-w-[200px] rounded-xl border px-3 py-1.5 outline-none"
                  style={{ color: 'var(--kb-text)' }}
                />
              )}
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-rose-300">
              {error}
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          className="flex flex-wrap items-center justify-end gap-2 px-5 py-3.5 border-t"
          style={{ borderColor: 'var(--kb-border)' }}
        >
          <button
            type="button"
            disabled={busy}
            onClick={() => handleGenerate(false)}
            className="kb-surface-2 inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-semibold hover:opacity-90"
            style={{ color: 'var(--kb-text)' }}
          >
            <Sparkles className="w-4 h-4" />
            {busy ? 'Yazılıyor...' : 'Kütüphaneye Ekle'}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => handleGenerate(true)}
            className="kb-accent-btn inline-flex items-center gap-1.5 rounded-xl px-5 py-2 text-xs font-bold shadow-lg"
          >
            <BookOpen className="w-4 h-4" />
            {busy ? 'Oluşturuluyor...' : 'Oluştur & Hemen Oku / Dinle'}
          </button>
        </div>
      </div>
    </div>
  );
};
