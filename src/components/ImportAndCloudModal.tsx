import React, { useRef, useState } from 'react';
import { ALL_SUBGENRES, Book, SubGenre } from '../types/book';
import {
  OpdsEntry,
  createBookFromPastedText,
  fetchOpdsFeed,
  importBookFile,
  scanUrlToPreview,
  splitTextToBookPages
} from '../services/bookImportService';
import { saveLocalBook } from '../services/localBooksDb';
import {
  BookOpen,
  Cloud,
  FileText,
  FileUp,
  Globe,
  Link2,
  Plus,
  Search,
  X
} from 'lucide-react';

interface ImportAndCloudModalProps {
  isOpen: boolean;
  onImported: (book: Book, openNow?: boolean) => void;
  onClose: () => void;
}

type ImportTab = 'file' | 'paste' | 'url' | 'opds';

const SAMPLE_OPDS_CATALOGS = [
  { name: 'Standard Ebooks (İngilizce Klasikler)', url: 'https://standardebooks.org/feeds/opds' },
  { name: 'Project Gutenberg OPDS', url: 'https://m.gutenberg.org/ebooks.opds/' }
];

export const ImportAndCloudModal: React.FC<ImportAndCloudModalProps> = ({
  isOpen,
  onImported,
  onClose
}) => {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [activeTab, setActiveTab] = useState<ImportTab>('file');
  const [pdfReflow, setPdfReflow] = useState(true);
  const [pdfCrop, setPdfCrop] = useState(5);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');

  // Tab 1: Last imported file preview
  const [lastFileBook, setLastFileBook] = useState<Book | null>(null);

  // Tab 2: Pasted text importer
  const [pasteTitle, setPasteTitle] = useState('');
  const [pasteAuthor, setPasteAuthor] = useState('');
  const [pasteSubGenre, setPasteSubGenre] = useState<SubGenre>('Deneme');
  const [pasteText, setPasteText] = useState('');

  // Tab 3: Source URL Scanner
  const [sourceUrl, setSourceUrl] = useState('');
  const [scanTitle, setScanTitle] = useState('');
  const [scanAuthor, setScanAuthor] = useState('');
  const [scannedText, setScannedText] = useState('');
  const [scanFormat, setScanFormat] = useState<'txt' | 'pdf'>('txt');

  // Tab 4: OPDS
  const [opdsUrl, setOpdsUrl] = useState('');
  const [opdsEntries, setOpdsEntries] = useState<OpdsEntry[]>([]);

  if (!isOpen) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setStatus('Dosya ayrıştırılıyor ve çevrimdışı arşive ekleniyor...');
    try {
      const book = await importBookFile(file, { reflow: pdfReflow, cropPercent: pdfCrop });
      await saveLocalBook(book);
      onImported(book, false);
      setLastFileBook(book);
      setStatus(`✅ "${book.title}" (${book.pageCount} sayfa) başarıyla içe aktarıldı!`);
    } catch (err) {
      setStatus(`❌ Hata: ${err instanceof Error ? err.message : 'Dosya okunamadı'}`);
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  };

  const handleSavePastedText = async (openNow: boolean) => {
    if (pasteText.trim().length < 20) {
      setStatus('⚠️ Lütfen en az birkaç cümlelik metin yapıştırın.');
      return;
    }
    setBusy(true);
    try {
      const book = createBookFromPastedText({
        title: pasteTitle.trim() || 'Özel Metin',
        author: pasteAuthor.trim() || 'Kullanıcı Metni',
        subGenre: pasteSubGenre,
        text: pasteText
      });
      await saveLocalBook(book);
      onImported(book, openNow);
      setStatus(`✅ "${book.title}" (${book.pageCount} sayfa) kütüphaneye eklendi.`);
      if (openNow) onClose();
    } catch (err) {
      setStatus(`❌ Hata: ${err instanceof Error ? err.message : 'Metin kaydedilemedi'}`);
    } finally {
      setBusy(false);
    }
  };

  const handleScanUrl = async () => {
    const target = sourceUrl.trim();
    if (!target) {
      setStatus('⚠️ Lütfen taranacak bir web veya PDF bağlantısı girin.');
      return;
    }
    setBusy(true);
    setStatus('🔍 Kaynak linki taranıyor ve temiz metin çıkarılıyor...');
    try {
      const preview = await scanUrlToPreview(target, { reflow: pdfReflow, cropPercent: pdfCrop });
      setScanTitle(preview.title);
      setScanAuthor(preview.author);
      setScannedText(preview.text);
      setScanFormat(preview.format);
      setStatus(`✅ Bağlantı tarandı! (${preview.text.length.toLocaleString('tr-TR')} karakter çıkarıldı — aşağıda okuyabilir veya kütüphaneye kaydedebilirsiniz.)`);
    } catch (err) {
      setStatus(`⚠️ Bağlantı taranamadı: ${err instanceof Error ? err.message : 'Bilinmeyen hata'}`);
    } finally {
      setBusy(false);
    }
  };

  const handleSaveScannedUrlBook = async (openNow: boolean) => {
    if (!scannedText.trim()) return;
    setBusy(true);
    try {
      const book = createBookFromPastedText({
        title: scanTitle.trim() || sourceUrl.trim(),
        author: scanAuthor.trim() || 'Kaynak Linki',
        subGenre: 'Tarih ve Araştırma-İnceleme',
        text: scannedText,
        sourceUrl: sourceUrl.trim(),
        format: scanFormat
      });
      await saveLocalBook(book);
      onImported(book, openNow);
      setStatus(`✅ "${book.title}" (${book.pageCount} sayfa) kaydedildi!`);
      if (openNow) onClose();
    } catch (err) {
      setStatus(`❌ Hata: ${err instanceof Error ? err.message : 'Kaydedilemedi'}`);
    } finally {
      setBusy(false);
    }
  };

  const handleFetchOpds = async (urlToLoad?: string) => {
    const target = (urlToLoad || opdsUrl).trim();
    if (!target) return;
    setBusy(true);
    setStatus('Bulut / OPDS kataloğu yükleniyor...');
    try {
      const entries = await fetchOpdsFeed(target);
      setOpdsEntries(entries);
      setStatus(
        entries.length > 0
          ? `✅ ${entries.length} kitap bulundu.`
          : 'Katalogda eklenebilir kitap kaydı bulunamadı.'
      );
    } catch (err) {
      setStatus(
        `⚠️ Bulut/OPDS bağlantısı CORS veya ağ nedeniyle doğrudan tarayıcıdan engellendi (${
          err instanceof Error ? err.message : 'hata'
        }).`
      );
    } finally {
      setBusy(false);
    }
  };

  const handleAddOpdsEntry = async (entry: OpdsEntry) => {
    const pages = splitTextToBookPages(
      `${entry.title} — ${entry.author}\n\n${entry.summary}\n\nKaynak Bağlantı: ${entry.downloadUrl || 'OPDS'}`,
      entry.title
    );
    const book: Book = {
      id: `opds-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: entry.title,
      author: entry.author,
      mainCategory: 'yabanci-kaynak',
      subGenre: 'Yabancı Edebiyat',
      ageGroups: ['18+'],
      isAdult18Plus: false,
      hasTurkishSlang: false,
      isForeignOrigin: true,
      isAiGenerated: false,
      language: 'en',
      moods: ['dusundurucu'],
      duration: 'orta',
      pageCount: pages.length,
      estimatedMinutes: Math.max(10, pages.length * 2),
      coverPalette: ['#0284c7', '#4f46e5'],
      coverEmoji: '☁️',
      synopsis: entry.summary,
      tags: ['OPDS', 'Bulut Arşivi'],
      rating: 4.8,
      isLocalImport: true,
      sourceFormat: 'epub',
      importedPages: pages
    };
    await saveLocalBook(book);
    onImported(book, false);
    setStatus(`✅ "${entry.title}" kütüphanenize eklendi.`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-3 sm:p-5">
      <div
        className="kb-surface w-full max-w-4xl max-h-[90vh] flex flex-col border shadow-2xl overflow-hidden"
        style={{ borderColor: 'var(--kb-border)' }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-5 py-4 border-b"
          style={{ borderColor: 'var(--kb-border)' }}
        >
          <div>
            <h2 className="text-lg font-bold flex items-center gap-2" style={{ color: 'var(--kb-accent)' }}>
              <FileUp className="h-5 w-5" />
              PDF / EPUB, Metin Yapıştırma & Kaynak Linki Tarama
            </h2>
            <p className="text-xs kb-muted">
              Dosya yükleyin, herhangi bir yazıyı yapıştırın veya web/PDF kaynak linkini tarayıp doğrudan okuyup dinleyin.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="kb-surface-2 rounded-lg p-1.5 hover:opacity-80"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div
          className="px-5 py-2.5 border-b flex flex-wrap gap-1.5 text-xs"
          style={{ borderColor: 'var(--kb-border)', backgroundColor: 'var(--kb-surface-2)' }}
        >
          {[
            { id: 'file', label: '📥 Dosya (PDF / EPUB / MOBI / TXT)', icon: FileUp },
            { id: 'paste', label: '✍️ Metin / Yazı Ekle', icon: FileText },
            { id: 'url', label: '🔗 Kaynak Linki Tara (URL)', icon: Link2 },
            { id: 'opds', label: '☁️ Bulut / OPDS', icon: Cloud }
          ].map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id as ImportTab)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 font-semibold transition ${
                  active ? 'kb-accent-btn border-transparent shadow' : 'kb-surface hover:opacity-90'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
          {status && (
            <div
              className="rounded-xl border p-3"
              style={{
                backgroundColor: 'color-mix(in srgb, var(--kb-accent) 12%, var(--kb-surface-2))',
                borderColor: 'color-mix(in srgb, var(--kb-accent) 40%, transparent)',
                color: 'var(--kb-text)'
              }}
            >
              {status}
            </div>
          )}

          {/* TAB 1: FILE IMPORTER */}
          {activeTab === 'file' && (
            <div className="kb-surface-2 rounded-2xl border p-4 space-y-4">
              <h3 className="text-sm font-bold" style={{ color: 'var(--kb-text)' }}>
                Cihazdan Dosya Yükle (Gelişmiş FlateDecode PDF & EPUB Desteği)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="kb-surface flex items-center justify-between rounded-xl border px-3 py-2.5 cursor-pointer">
                  <span>PDF Metin Yeniden Akıtma (Reflow)</span>
                  <input
                    type="checkbox"
                    checked={pdfReflow}
                    onChange={(e) => setPdfReflow(e.target.checked)}
                  />
                </label>
                <div className="kb-surface rounded-xl border px-3 py-2">
                  <div className="flex justify-between mb-1">
                    <span>PDF Kenar Boşluğu Kırpma</span>
                    <strong style={{ color: 'var(--kb-accent)' }}>%{pdfCrop}</strong>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={20}
                    value={pdfCrop}
                    onChange={(e) => setPdfCrop(Number(e.target.value))}
                    className="w-full"
                  />
                </div>
              </div>

              <input
                ref={fileRef}
                type="file"
                accept=".epub,.pdf,.mobi,.azw,.azw3,.txt,.md"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                disabled={busy}
                onClick={() => fileRef.current?.click()}
                className="w-full rounded-2xl border-2 border-dashed py-8 font-bold transition hover:opacity-90"
                style={{
                  borderColor: 'var(--kb-accent)',
                  backgroundColor: 'color-mix(in srgb, var(--kb-accent) 10%, transparent)',
                  color: 'var(--kb-accent)'
                }}
              >
                {busy ? '⏳ İşleniyor...' : '📥 Bilgisayardan veya Telefondan EPUB / PDF / MOBI / TXT Seçin'}
              </button>

              {lastFileBook && (
                <div className="kb-surface rounded-2xl border p-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="font-bold text-sm">{lastFileBook.title}</div>
                      <div className="kb-muted">
                        {lastFileBook.pageCount} sayfa • {lastFileBook.sourceFormat?.toUpperCase()}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onImported(lastFileBook, true);
                        onClose();
                      }}
                      className="kb-accent-btn inline-flex items-center gap-1.5 rounded-xl px-4 py-2 font-bold"
                    >
                      <BookOpen className="h-4 w-4" /> Hemen Ekranda Oku
                    </button>
                  </div>
                  <div className="kb-surface-2 rounded-xl border p-3 max-h-40 overflow-y-auto whitespace-pre-line text-[11px] leading-relaxed">
                    {lastFileBook.importedPages?.[0]?.content.slice(0, 900) || ''}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: PASTE / ADD CUSTOM TEXT */}
          {activeTab === 'paste' && (
            <div className="kb-surface-2 rounded-2xl border p-4 space-y-3">
              <h3 className="text-sm font-bold" style={{ color: 'var(--kb-text)' }}>
                Herhangi Bir Yazıyı, Makaleyi veya PDF Metnini Doğrudan Ekle
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={pasteTitle}
                  onChange={(e) => setPasteTitle(e.target.value)}
                  placeholder="Başlık (Örn: Önemli Notlarım)"
                  className="kb-surface rounded-xl border px-3 py-2 outline-none"
                  style={{ color: 'var(--kb-text)' }}
                />
                <input
                  type="text"
                  value={pasteAuthor}
                  onChange={(e) => setPasteAuthor(e.target.value)}
                  placeholder="Yazar / Kaynak Adı"
                  className="kb-surface rounded-xl border px-3 py-2 outline-none"
                  style={{ color: 'var(--kb-text)' }}
                />
                <select
                  value={pasteSubGenre}
                  onChange={(e) => setPasteSubGenre(e.target.value as SubGenre)}
                  className="kb-surface rounded-xl border px-3 py-2 outline-none"
                  style={{ color: 'var(--kb-text)' }}
                >
                  {ALL_SUBGENRES.filter((g) => g !== 'Yetişkin (+18) Kurgu').map((sg) => (
                    <option key={sg} value={sg}>
                      {sg}
                    </option>
                  ))}
                </select>
              </div>
              <textarea
                rows={9}
                value={pasteText}
                onChange={(e) => setPasteText(e.target.value)}
                placeholder="Okumak veya sesli dinlemek istediğiniz uzun yazıyı, PDF metnini, şiiri veya makaleyi buraya yapıştırın..."
                className="kb-surface w-full rounded-xl border p-3 text-xs leading-relaxed outline-none"
                style={{ color: 'var(--kb-text)' }}
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="kb-muted">
                  Karakter: {pasteText.length.toLocaleString('tr-TR')} • Tahmini{' '}
                  {Math.max(1, Math.ceil(pasteText.length / 2250))} sayfa
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleSavePastedText(false)}
                    className="kb-surface rounded-xl border px-4 py-2 font-semibold"
                  >
                    Kütüphaneye Ekle
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleSavePastedText(true)}
                    className="kb-accent-btn inline-flex items-center gap-1.5 rounded-xl px-4 py-2 font-bold"
                  >
                    <BookOpen className="h-4 w-4" /> Kaydet & Ekranda Oku
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: SOURCE URL SCANNER */}
          {activeTab === 'url' && (
            <div className="kb-surface-2 rounded-2xl border p-4 space-y-3">
              <h3 className="text-sm font-bold flex items-center gap-1.5" style={{ color: 'var(--kb-text)' }}>
                <Link2 className="h-4 w-4" style={{ color: 'var(--kb-accent)' }} />
                Kaynak Linki Ekle & Tarayıp Bu Ekranda Oku
              </h3>
              <p className="kb-muted">
                Bir makale, Wikipedia, blog veya çevrimiçi PDF bağlantısı girin; uygulama bağlantıyı tarayıp temiz metni aşağıda gösterir ve tek tıkla okuma/dinleme ekranına aktarır.
              </p>

              <div className="flex flex-wrap gap-2">
                <input
                  type="url"
                  value={sourceUrl}
                  onChange={(e) => setSourceUrl(e.target.value)}
                  placeholder="https://tr.wikipedia.org/wiki/... veya https://ornek.com/makale.pdf"
                  className="kb-surface flex-1 min-w-[220px] rounded-xl border px-3 py-2 outline-none"
                  style={{ color: 'var(--kb-text)' }}
                />
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleScanUrl}
                  className="kb-accent-btn inline-flex items-center gap-1.5 rounded-xl px-4 py-2 font-bold"
                >
                  <Search className="h-4 w-4" />
                  {busy ? 'Taranıyor...' : 'Kaynağı Tara'}
                </button>
              </div>

              {scannedText && (
                <div className="kb-surface rounded-2xl border p-4 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={scanTitle}
                      onChange={(e) => setScanTitle(e.target.value)}
                      placeholder="Eser Başlığı"
                      className="kb-surface-2 rounded-xl border px-3 py-1.5 font-semibold outline-none"
                      style={{ color: 'var(--kb-text)' }}
                    />
                    <input
                      type="text"
                      value={scanAuthor}
                      onChange={(e) => setScanAuthor(e.target.value)}
                      placeholder="Kaynak / Yazar"
                      className="kb-surface-2 rounded-xl border px-3 py-1.5 outline-none"
                      style={{ color: 'var(--kb-text)' }}
                    />
                  </div>

                  <div>
                    <div className="text-[11px] font-semibold kb-muted mb-1">
                      Taranan Metin Önizlemesi (Doğrudan düzenleyebilir veya okuyabilirsiniz):
                    </div>
                    <textarea
                      rows={8}
                      value={scannedText}
                      onChange={(e) => setScannedText(e.target.value)}
                      className="kb-surface-2 w-full rounded-xl border p-3 text-xs leading-relaxed outline-none"
                      style={{ color: 'var(--kb-text)' }}
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="kb-muted">
                      Tahmini {Math.max(1, Math.ceil(scannedText.length / 2250))} sayfa • Sesli dinlemeye hazır
                    </span>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleSaveScannedUrlBook(false)}
                        className="kb-surface-2 rounded-xl border px-3.5 py-2 font-semibold"
                      >
                        Kütüphaneye Kaydet
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleSaveScannedUrlBook(true)}
                        className="kb-accent-btn inline-flex items-center gap-1.5 rounded-xl px-4 py-2 font-bold"
                      >
                        <BookOpen className="h-4 w-4" /> Taranan Metni Ekranda Oku
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: OPDS */}
          {activeTab === 'opds' && (
            <div className="kb-surface-2 rounded-2xl border p-4 space-y-3">
              <h3 className="text-sm font-bold flex items-center gap-1.5" style={{ color: 'var(--kb-text)' }}>
                <Cloud className="h-4 w-4 text-sky-400" />
                Bulut Arşivi / OPDS / WebDAV Katalog Bağlantısı
              </h3>
              <p className="kb-muted">
                Bulut arşivi, WebDAV veya OPDS katalog URL’nizi girerek doğrudan kitap çekin:
              </p>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={opdsUrl}
                  onChange={(e) => setOpdsUrl(e.target.value)}
                  placeholder="https://ornek-katalog.com/opds"
                  className="kb-surface flex-1 rounded-xl border px-3 py-2"
                  style={{ color: 'var(--kb-text)' }}
                />
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleFetchOpds()}
                  className="kb-accent-btn rounded-xl px-4 py-2 font-bold"
                >
                  Bağlan
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {SAMPLE_OPDS_CATALOGS.map((cat) => (
                  <button
                    key={cat.url}
                    type="button"
                    onClick={() => {
                      setOpdsUrl(cat.url);
                      handleFetchOpds(cat.url);
                    }}
                    className="kb-surface inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5"
                  >
                    <Globe className="h-3 w-3 text-sky-400" />
                    {cat.name}
                  </button>
                ))}
              </div>

              {opdsEntries.length > 0 && (
                <div className="space-y-2 max-h-56 overflow-y-auto pt-2">
                  {opdsEntries.map((entry, idx) => (
                    <div
                      key={idx}
                      className="kb-surface flex items-center justify-between gap-3 rounded-xl border p-3"
                    >
                      <div className="min-w-0">
                        <div className="font-bold truncate">{entry.title}</div>
                        <div className="kb-muted truncate">{entry.author}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleAddOpdsEntry(entry)}
                        className="kb-accent-btn inline-flex items-center gap-1 rounded-lg px-3 py-1.5 font-bold"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Ekle
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
