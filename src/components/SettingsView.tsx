import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  Clock,
  Eye,
  Globe2,
  MoreHorizontal,
  Palette,
  RotateCcw,
  Save,
  Shield,
  Trash2
} from 'lucide-react';
import {
  APP_THEME_CATEGORY_LABELS,
  APP_THEME_PRESETS,
  AppTheme,
  AppThemeCategory,
  DEFAULT_APP_THEME
} from '../types/appTheme';
import {
  DEFAULT_READER_SETTINGS,
  FONT_FAMILY_CSS,
  PageTransitionMode,
  PageTurnEffect,
  READER_THEME_PRESETS,
  ReaderFontFamily,
  ReaderSettings,
  ReaderThemePreset
} from '../types/readerSettings';
import { playPageTurnSound } from '../services/pageTurnSoundService';
import { AGE_GROUP_LABELS, AgeGroup, UserProfile } from '../types/book';
import {
  AccessibilitySettings,
  COLORBLIND_TYPE_LABELS,
  ColorblindType
} from '../services/accessibilityService';
import { AutoSaveConfig, AutoSaveSnapshot } from '../services/autoSaveService';
import { getPublisherById } from '../data/publishers';
import {
  AlgorithmSignalsStore,
  addMutedKeyword,
  removeMutedKeyword,
  toggleBlockPublisher,
  toggleFavoritePublisher,
  toggleMutePublisher
} from '../services/algorithmSignalsService';

interface SettingsViewProps {
  appTheme: AppTheme;
  onChangeAppTheme: (theme: AppTheme) => void;
  accessibility: AccessibilitySettings;
  onChangeAccessibility: (next: AccessibilitySettings) => void;
  readerSettings: ReaderSettings;
  onChangeReaderSettings: (next: ReaderSettings) => void;
  onSyncThemeToReader: (theme: AppTheme) => void;
  autoSaveConfig: AutoSaveConfig;
  onChangeAutoSaveConfig: (next: AutoSaveConfig) => void;
  lastSnapshot: AutoSaveSnapshot | null;
  onManualSaveNow: () => void;
  onClearSnapshot: () => void;
  onResumeLastBook?: () => void;
  profile: UserProfile;
  onUpdateProfile: (next: UserProfile) => void;
  languageFilter: 'all' | 'tr' | 'en' | 'other';
  onChangeLanguageFilter: (lang: 'all' | 'tr' | 'en' | 'other') => void;
  algoSignals?: AlgorithmSignalsStore;
  onUpdateAlgoSignals?: (next: AlgorithmSignalsStore) => void;
  onResetRecommendations?: () => void;
  onOpenKnowYou?: () => void;
}

const QUICK_SWATCHES = [
  '#38bdf8', '#2563eb', '#6366f1', '#8b5cf6', '#ec4899', '#ef4444',
  '#f59e0b', '#fbbf24', '#10b981', '#14b8a6', '#84cc16', '#f97316',
  '#0f172a', '#070b14', '#111827', '#000000', '#f8fafc', '#fbf9f2',
  '#efe4c8', '#7f1d1d', '#064e3b', '#1e3a8a', '#312e81', '#27272a'
];

export const SettingsView: React.FC<SettingsViewProps> = ({
  appTheme,
  onChangeAppTheme,
  accessibility,
  onChangeAccessibility,
  readerSettings,
  onChangeReaderSettings,
  onSyncThemeToReader,
  autoSaveConfig,
  onChangeAutoSaveConfig,
  lastSnapshot,
  onManualSaveNow,
  onClearSnapshot,
  onResumeLastBook,
  profile,
  onUpdateProfile,
  languageFilter,
  onChangeLanguageFilter,
  algoSignals,
  onUpdateAlgoSignals,
  onResetRecommendations,
  onOpenKnowYou
}) => {
  const [activeCategory, setActiveCategory] = useState<'all' | AppThemeCategory>('all');
  const [themeQuery, setThemeQuery] = useState('');
  const [selectedPane, setSelectedPane] = useState<
    'all' | 'accessibility' | 'themes' | 'autosave' | 'reading' | 'content' | 'algorithm'
  >('themes');
  const [paneSearch, setPaneSearch] = useState('');
  const [showMoreAge, setShowMoreAge] = useState(false);
  const [showCustomPalette, setShowCustomPalette] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [newKeywordInput, setNewKeywordInput] = useState('');
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [resetSuccessMsg, setResetSuccessMsg] = useState<string | null>(null);

  const filteredThemes = useMemo(() => {
    const q = themeQuery.trim().toLowerCase();
    return APP_THEME_PRESETS.filter((t) => {
      if (activeCategory !== 'all' && t.category !== activeCategory) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.subtitle.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q)
      );
    });
  }, [activeCategory, themeQuery]);

  const handleApplyReaderPreset = (preset: Exclude<ReaderThemePreset, 'custom'>) => {
    const p = READER_THEME_PRESETS[preset];
    onChangeReaderSettings({
      ...readerSettings,
      themePreset: preset,
      textColor: p.textColor,
      pageBgColor: p.pageBgColor,
      outerBgColor: p.outerBgColor,
      accentColor: p.accentColor,
      borderColor: p.borderColor
    });
  };

  const handleColorField = (
    field: 'bg' | 'surface' | 'surface2' | 'text' | 'accent' | 'accent2' | 'border',
    val: string
  ) => {
    onChangeAppTheme({
      ...appTheme,
      id: 'custom-live',
      name: 'Özel Tasarımım',
      category: 'ozel',
      emoji: '🎨',
      subtitle: 'Kullanıcı tarafından özelleştirilmiş canlı tema',
      [field]: val
    });
  };

  const triggerManualSave = () => {
    onManualSaveNow();
    setSaveFeedback('Kaldığınız yer ve tüm ayarlar anında kaydedildi!');
    window.setTimeout(() => setSaveFeedback(null), 2600);
  };

  const formattedSavedTime = useMemo(() => {
    if (!lastSnapshot?.savedAt) return 'Henüz kayıt yok';
    try {
      return new Date(lastSnapshot.savedAt).toLocaleString('tr-TR', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        day: '2-digit',
        month: '2-digit'
      });
    } catch {
      return lastSnapshot.savedAt;
    }
  }, [lastSnapshot?.savedAt]);

  const settingsPanes = useMemo(
    () => [
      {
        id: 'themes' as const,
        title: 'Temalar & Futbol Takımları',
        subtitle: `${APP_THEME_PRESETS.filter((t) => t.category === 'futbol').length} takım, arabalar ve özel renkler`,
        badge: `${APP_THEME_PRESETS.length}`,
        emoji: '⚽',
        iconBg: '#00a884'
      },
      {
        id: 'accessibility' as const,
        title: 'Erişilebilirlik & Renk Körü',
        subtitle: 'Kolay arayüz, büyük yazı ve 5 renk körü dostu tema',
        badge: accessibility.easyMode || accessibility.colorblindMode ? 'Aktif' : 'Hazır',
        emoji: '👁️',
        iconBg: '#0284c7'
      },
      {
        id: 'reading' as const,
        title: 'Okuma & Sayfa Düzeni',
        subtitle: `Punto ${readerSettings.fontSize}px, kâğıt rengi, cetvel ve efektler`,
        badge: `${readerSettings.fontSize}px`,
        emoji: '📖',
        iconBg: '#7c3aed'
      },
      {
        id: 'autosave' as const,
        title: 'Otomatik Kayıt & Yedek',
        subtitle: `Her ${autoSaveConfig.intervalMinutes} dk otomatik kayıt ve kaldığın yer`,
        badge: autoSaveConfig.enabled ? `${autoSaveConfig.intervalMinutes} dk` : 'Kapalı',
        emoji: '💾',
        iconBg: '#059669'
      },
      {
        id: 'content' as const,
        title: 'Dil, Yaş Grubu & İçerik',
        subtitle: `${AGE_GROUP_LABELS[profile.ageGroup].title} • Dil ve +18 gizli ayar`,
        badge: profile.ageGroup,
        emoji: '🛡️',
        iconBg: '#d97706'
      },
      {
        id: 'algorithm' as const,
        title: 'Akış, Favoriler & Öneriler',
        subtitle: 'Öneri geçmişini sıfırla, Seni Tanıyalım ve kelime filtreleri',
        badge: 'Akış',
        emoji: '✨',
        iconBg: '#e11d48'
      }
    ],
    [accessibility.easyMode, accessibility.colorblindMode, readerSettings.fontSize, autoSaveConfig.enabled, autoSaveConfig.intervalMinutes, profile.ageGroup]
  );

  const visiblePanes = useMemo(() => {
    const q = paneSearch.trim().toLocaleLowerCase('tr-TR');
    if (!q) return settingsPanes;
    return settingsPanes.filter(
      (p) =>
        p.title.toLocaleLowerCase('tr-TR').includes(q) ||
        p.subtitle.toLocaleLowerCase('tr-TR').includes(q)
    );
  }, [paneSearch, settingsPanes]);

  const activePaneMeta =
    settingsPanes.find((p) => p.id === selectedPane) || settingsPanes[0];

  const showSection = (id: 'accessibility' | 'themes' | 'autosave' | 'reading' | 'content' | 'algorithm') =>
    selectedPane === 'all' || selectedPane === id;

  return (
    <div className="rounded-2xl border border-[#222e35] bg-[#111b21] text-[#e9edef] overflow-hidden shadow-2xl grid grid-cols-1 lg:grid-cols-[330px_minmax(0,1fr)] min-h-[78vh]">
      {/* LEFT MESSAGING-STYLE NAVIGATION LIST PANE */}
      <aside className="border-b lg:border-b-0 lg:border-r border-[#222e35] bg-[#111b21] flex flex-col">
        <div className="px-4 py-3.5 border-b border-[#222e35] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-full bg-[#00a884] text-[#0b141a] flex items-center justify-center font-black text-base shadow">
              ⚙️
            </div>
            <div>
              <h2 className="text-base font-extrabold text-[#e9edef] leading-tight">Ayarlar</h2>
              <p className="text-[11px] text-[#8696a0]">{profile.fullName} • {APP_THEME_PRESETS.length} Tema</p>
            </div>
          </div>
          <button
            type="button"
            onClick={triggerManualSave}
            className="rounded-full bg-[#00a884] text-[#0b141a] px-3 py-1.5 text-[11px] font-extrabold hover:bg-[#06cf9c] transition"
            title="Tüm ayarları şimdi kaydet"
          >
            Kaydet
          </button>
        </div>

        {/* Search Input */}
        <div className="p-3 space-y-2.5 border-b border-[#222e35]">
          <input
            type="text"
            value={paneSearch}
            onChange={(e) => {
              const val = e.target.value;
              setPaneSearch(val);
              if (val.trim()) {
                setThemeQuery(val);
                const matchesTheme = APP_THEME_PRESETS.some(
                  (t) =>
                    t.name.toLocaleLowerCase('tr-TR').includes(val.trim().toLocaleLowerCase('tr-TR')) ||
                    t.subtitle.toLocaleLowerCase('tr-TR').includes(val.trim().toLocaleLowerCase('tr-TR'))
                );
                if (matchesTheme) {
                  setSelectedPane('themes');
                  setActiveCategory('all');
                }
              } else {
                setThemeQuery('');
              }
            }}
            placeholder="Ayar veya futbol takımı ara..."
            className="w-full rounded-xl bg-[#202c33] border border-[#2a3942] px-3.5 py-2 text-xs text-[#e9edef] placeholder:text-[#8696a0] focus:border-[#00a884] focus:outline-none"
          />

          <div className="flex items-center gap-1.5 overflow-x-auto text-[11px]">
            {[
              { id: 'all' as const, label: 'Tümü' },
              { id: 'themes' as const, label: '⚽ Takımlar & Tema' },
              { id: 'accessibility' as const, label: '👁️ Erişilebilirlik' },
              { id: 'reading' as const, label: '📖 Okuma' }
            ].map((chip) => {
              const active = selectedPane === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setSelectedPane(chip.id)}
                  className={`shrink-0 rounded-full px-3 py-1 font-bold transition ${
                    active
                      ? 'bg-[#00a884]/20 text-[#00a884] border border-[#00a884]/50'
                      : 'bg-[#202c33] text-[#aebac1] hover:bg-[#2a3942]'
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Settings List Items */}
        <div className="flex-1 overflow-y-auto divide-y divide-[#222e35]/70">
          {visiblePanes.map((pane) => {
            const isSelected = selectedPane === pane.id;
            return (
              <button
                key={pane.id}
                type="button"
                onClick={() => setSelectedPane(pane.id)}
                className={`w-full flex items-center gap-3 px-4 py-3.5 text-left transition ${
                  isSelected ? 'bg-[#2a3942]' : 'hover:bg-[#202c33]'
                }`}
              >
                <div
                  className="h-11 w-11 rounded-full shrink-0 flex items-center justify-center text-lg shadow"
                  style={{ backgroundColor: pane.iconBg }}
                >
                  {pane.emoji}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs sm:text-sm font-bold text-[#e9edef] truncate">
                      {pane.title}
                    </span>
                    <span className="shrink-0 text-[10px] font-bold text-[#00a884]">
                      {pane.badge}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#8696a0] truncate mt-0.5">{pane.subtitle}</p>
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* RIGHT DETAIL PANE (Dark Textured Canvas) */}
      <div className="flex flex-col min-w-0 bg-[#0b141a]">
        {/* Right Top Bar */}
        <div className="px-4 sm:px-6 py-3 bg-[#202c33] border-b border-[#2a3942] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="h-10 w-10 rounded-full shrink-0 flex items-center justify-center text-lg"
              style={{ backgroundColor: selectedPane === 'all' ? '#00a884' : activePaneMeta.iconBg }}
            >
              {selectedPane === 'all' ? '⚙️' : activePaneMeta.emoji}
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-extrabold text-[#e9edef] truncate">
                {selectedPane === 'all' ? 'Tüm Ayarlar' : activePaneMeta.title}
              </h3>
              <p className="text-[11px] text-[#8696a0] truncate">
                {selectedPane === 'all' ? 'Tüm uygulama, tema ve okuma ayarları' : activePaneMeta.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={triggerManualSave}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#00a884] px-3.5 py-2 text-xs font-extrabold text-[#0b141a] hover:bg-[#06cf9c] transition shadow"
            >
              <Save className="w-3.5 h-3.5" /> Şimdi Kaydet
            </button>
            <button
              type="button"
              onClick={() => onChangeAppTheme(DEFAULT_APP_THEME)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#111b21] border border-[#2a3942] px-3 py-2 text-xs font-bold text-[#e9edef] hover:bg-[#2a3942] transition"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Varsayılan
            </button>
          </div>
        </div>

        {/* Scrollable Right Detail Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 max-h-[78vh]">

      {saveFeedback && (
        <div
          className="rounded-xl border px-4 py-3 text-sm font-semibold flex items-center gap-2"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--kb-accent) 18%, var(--kb-surface))',
            borderColor: 'var(--kb-accent)',
            color: 'var(--kb-text)'
          }}
        >
          <Check className="w-4 h-4" style={{ color: 'var(--kb-accent)' }} />
          {saveFeedback}
        </div>
      )}

      {/* Erişilebilirlik: Kolay Arayüz / Büyük Yazı Modu & Renk Körüyüm Modu */}
      {showSection('accessibility') && (
      <div className="kb-surface p-5 sm:p-6 border space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base sm:text-lg font-extrabold flex items-center gap-2">
              <Eye className="w-5 h-5 text-sky-400" />
              Erişilebilirlik: Kolay Arayüz &amp; Renk Körüyüm Modu
            </h3>
            <p className="text-xs kb-muted mt-0.5">
              0–10 yaş çocuk ve 50+ yaş kullanıcılar için Kolay Arayüz ve Büyük Yazı otomatik açılır; Renk Körüyüm modu size özel yüksek kontrastlı temalar önerir.
            </p>
          </div>
          {(accessibility.easyMode || accessibility.colorblindMode) && (
            <span className="rounded-full bg-emerald-500/20 border border-emerald-400/50 px-3 py-1 text-[11px] font-extrabold text-emerald-300">
              {[
                accessibility.easyMode ? '♿ Kolay Mod Açık' : '',
                accessibility.colorblindMode ? '👁️ Renk Körü Modu Açık' : ''
              ]
                .filter(Boolean)
                .join(' • ')}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {/* Kolay Mod & Büyük Yazı */}
          <div className="kb-surface-2 rounded-2xl border p-4 flex flex-col justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold">♿ Kolay Arayüz &amp; Büyük Yazı Modu</span>
                <button
                  type="button"
                  onClick={() =>
                    onChangeAccessibility({
                      ...accessibility,
                      easyMode: !accessibility.easyMode,
                      easyModeAutoReason: 'manual'
                    })
                  }
                  className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold transition ${
                    accessibility.easyMode
                      ? 'bg-emerald-500 text-slate-950'
                      : 'border border-white/20 bg-black/30 text-white'
                  }`}
                >
                  {accessibility.easyMode ? 'AÇIK' : 'KAPALI'}
                </button>
              </div>
              <p className="text-xs kb-muted leading-relaxed">
                Yazı boyutunu büyütür, düğmeleri kolay dokunulur hâle getirir ve kitap okuma puntosunu en az 22px yapar.
              </p>
            </div>
          </div>

          {/* Renk Körüyüm Modu */}
          <div className="kb-surface-2 rounded-2xl border p-4 flex flex-col justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold">👁️ Renk Körüyüm Modu</span>
                <button
                  type="button"
                  onClick={() => {
                    const nextEnabled = !accessibility.colorblindMode;
                    onChangeAccessibility({
                      ...accessibility,
                      colorblindMode: nextEnabled
                    });
                    if (nextEnabled) {
                      const recId = COLORBLIND_TYPE_LABELS[accessibility.colorblindType].recommendedThemeId;
                      const found = APP_THEME_PRESETS.find((t) => t.id === recId);
                      if (found) onChangeAppTheme(found);
                    }
                  }}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold transition ${
                    accessibility.colorblindMode
                      ? 'bg-amber-400 text-slate-950'
                      : 'border border-white/20 bg-black/30 text-white'
                  }`}
                >
                  {accessibility.colorblindMode ? 'AÇIK' : 'KAPALI'}
                </button>
              </div>
              <p className="text-xs kb-muted leading-relaxed">
                Renk ayrımını kolaylaştırır, odak çerçevelerini güçlendirir ve göz tipinize uygun temaları önerir.
              </p>
            </div>
          </div>
        </div>

        {/* Renk Körü Türü Seçimi & Önerilen Temalar */}
        {accessibility.colorblindMode && (
          <div className="space-y-3 pt-2 border-t" style={{ borderColor: 'var(--kb-border)' }}>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(COLORBLIND_TYPE_LABELS) as ColorblindType[]).map((cbKey) => {
                const active = accessibility.colorblindType === cbKey;
                const info = COLORBLIND_TYPE_LABELS[cbKey];
                return (
                  <button
                    key={cbKey}
                    type="button"
                    onClick={() => {
                      onChangeAccessibility({
                        ...accessibility,
                        colorblindMode: true,
                        colorblindType: cbKey
                      });
                      const found = APP_THEME_PRESETS.find((t) => t.id === info.recommendedThemeId);
                      if (found) onChangeAppTheme(found);
                    }}
                    className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                      active
                        ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                        : 'kb-surface-2 hover:opacity-90'
                    }`}
                  >
                    {info.label}
                  </button>
                );
              })}
            </div>

            <div>
              <p className="text-xs font-bold mb-2 text-amber-300">
                🎨 Renk Körü Kullanıcılar İçin Önerilen Temalar (Tek Tıkla Uygula):
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {APP_THEME_PRESETS.filter((t) => t.category === 'renk-koru').map((theme) => {
                  const isCurrent = appTheme.id === theme.id;
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => {
                        onChangeAppTheme(theme);
                        onSyncThemeToReader(theme);
                      }}
                      className={`rounded-2xl border p-3 text-left transition ${
                        isCurrent ? 'ring-2 ring-amber-400' : 'hover:opacity-95'
                      }`}
                      style={{
                        backgroundColor: theme.surface,
                        borderColor: theme.border,
                        color: theme.text
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold truncate">
                          {theme.emoji} {theme.name}
                        </span>
                        {isCurrent && (
                          <span className="shrink-0 rounded-full bg-amber-400 px-2 py-0.5 text-[9px] font-black text-slate-950">
                            AKTİF
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] mt-1 opacity-85 line-clamp-2">{theme.subtitle}</p>
                      <div className="mt-2 flex items-center gap-1.5">
                        <span className="h-3.5 w-3.5 rounded-full border border-white/40" style={{ backgroundColor: theme.bg }} />
                        <span className="h-3.5 w-3.5 rounded-full border border-white/40" style={{ backgroundColor: theme.accent }} />
                        <span className="h-3.5 w-3.5 rounded-full border border-white/40" style={{ backgroundColor: theme.accent2 }} />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
      )}

      {false && saveFeedback && (
        <div
          className="px-4 py-3 rounded-xl border text-sm font-medium flex items-center gap-2"
          style={{
            backgroundColor: 'rgba(16, 185, 129, 0.14)',
            borderColor: 'rgba(16, 185, 129, 0.4)',
            color: '#34d399'
          }}
        >
          <Check className="w-4 h-4" />
          {saveFeedback}
        </div>
      )}

      {/* 1. BÖLÜM: 3 DAKİKALIK OTOMATİK KAYIT & KALDIĞIN YERDEN DEVAM */}
      {showSection('autosave') && (
      <section className="kb-surface p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
              style={{
                background: 'linear-gradient(135deg, var(--kb-accent), var(--kb-accent-2))',
                color: 'var(--kb-accent-text)'
              }}
            >
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold" style={{ color: 'var(--kb-text)' }}>
                Otomatik Kayıt ve Kaldığın Yerden Devam
              </h3>
              <p className="text-xs sm:text-sm kb-muted">
                Her <strong>{autoSaveConfig.intervalMinutes} dakikada bir</strong> ve uygulamadan çıkarken açık kitap ile sayfa numaranız otomatik saklanır.
              </p>
            </div>
          </div>

          <span
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border self-start sm:self-auto"
            style={{
              backgroundColor: autoSaveConfig.enabled ? 'rgba(16,185,129,0.14)' : 'var(--kb-surface-2)',
              borderColor: autoSaveConfig.enabled ? 'rgba(16,185,129,0.4)' : 'var(--kb-border)',
              color: autoSaveConfig.enabled ? '#34d399' : 'var(--kb-text-muted)'
            }}
          >
            <span className="w-2 h-2 rounded-full bg-current" />
            {autoSaveConfig.enabled ? `Her ${autoSaveConfig.intervalMinutes} Dk Aktif` : 'Devre Dışı'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="kb-surface-2 p-4 flex items-center justify-between gap-3 cursor-pointer">
            <div>
              <p className="text-sm font-semibold" style={{ color: 'var(--kb-text)' }}>
                3 Dakikalık Otomatik Kayıt
              </p>
              <p className="text-xs kb-muted mt-0.5">
                Açık kitap, sayfa konumu (EPUB CFI) ve sekme durumu periyodik olarak kaydedilir.
              </p>
            </div>
            <input
              type="checkbox"
              checked={autoSaveConfig.enabled}
              onChange={(e) =>
                onChangeAutoSaveConfig({ ...autoSaveConfig, enabled: e.target.checked })
              }
              className="w-5 h-5 accent-sky-400"
            />
          </label>

          <label className="kb-surface-2 p-4 flex items-center justify-between gap-3 cursor-pointer">
            <div>
              <p className="text-sm font-semibold" style={{ color: 'var(--kb-text)' }}>
                Açılışta Kaldığım Yerden Devam Et
              </p>
              <p className="text-xs kb-muted mt-0.5">
                Uygulama kapatılıp tekrar açıldığında son okuduğunuz kitabı doğrudan kaldığınız sayfada açar.
              </p>
            </div>
            <input
              type="checkbox"
              checked={autoSaveConfig.autoResumeOnStart}
              onChange={(e) =>
                onChangeAutoSaveConfig({ ...autoSaveConfig, autoResumeOnStart: e.target.checked })
              }
              className="w-5 h-5 accent-sky-400"
            />
          </label>
        </div>

        <div className="kb-surface-2 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs sm:text-sm space-y-1">
            <div style={{ color: 'var(--kb-text)' }}>
              <strong>Son Kayıt Zamanı:</strong> {formattedSavedTime}
            </div>
            <div className="kb-muted">
              {lastSnapshot?.openBookId
                ? `Son Oturum: "${lastSnapshot.openBookTitle || lastSnapshot.openBookId}" • Sayfa ${lastSnapshot.openBookPageIndex + 1}`
                : 'Son Oturum: Kütüphane ekranı'}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {lastSnapshot?.openBookId && onResumeLastBook && (
              <button
                type="button"
                onClick={onResumeLastBook}
                className="kb-accent-btn inline-flex items-center gap-1.5 px-3.5 py-2 text-xs"
              >
                <BookOpen className="w-3.5 h-3.5" /> Son Kitaba Devam Et
              </button>
            )}
            <button
              type="button"
              onClick={triggerManualSave}
              className="px-3.5 py-2 rounded-xl border text-xs font-semibold hover:opacity-90"
              style={{
                backgroundColor: 'var(--kb-surface)',
                borderColor: 'var(--kb-border)',
                color: 'var(--kb-text)'
              }}
            >
              Şimdi Kaydet
            </button>
            <button
              type="button"
              onClick={onClearSnapshot}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border text-xs text-rose-400 hover:bg-rose-500/10"
              style={{ borderColor: 'var(--kb-border)' }}
            >
              <Trash2 className="w-3.5 h-3.5" /> Sıfırla
            </button>
          </div>
        </div>
      </section>
      )}

      {/* 2. BÖLÜM: UYGULAMA TEMALARI & KENDİN TASARLA */}
      {showSection('themes') && (
      <section className="kb-surface p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
              style={{
                background: 'linear-gradient(135deg, var(--kb-accent), var(--kb-accent-2))',
                color: 'var(--kb-accent-text)'
              }}
            >
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold" style={{ color: 'var(--kb-text)' }}>
                Modern Arayüz Temaları ({APP_THEME_PRESETS.length} Hazır Tema + Özel Renkler)
              </h3>
              <p className="text-xs sm:text-sm kb-muted">
                Aktif Tema: <strong>{appTheme.emoji} {appTheme.name}</strong> • Futbol takımları, araba markaları, modern ve özel renkler
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onSyncThemeToReader(appTheme)}
              className="kb-surface-2 px-3.5 py-2 text-xs font-semibold border hover:opacity-90"
              style={{ color: 'var(--kb-accent)' }}
            >
              Okuma Sayfasına da Uygula
            </button>
            <button
              type="button"
              onClick={() => setShowCustomPalette((v) => !v)}
              className="kb-accent-btn px-3.5 py-2 text-xs"
            >
              {showCustomPalette ? 'Özel Renkleri Gizle' : '🎨 Renkleri Özelleştir'}
            </button>
          </div>
        </div>

        {/* Arama ve Kategori Sekmeleri */}
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={themeQuery}
            onChange={(e) => setThemeQuery(e.target.value)}
            placeholder="Tema ara: Modern, Galatasaray, Fenerbahçe, Ferrari, Porsche, Doğa..."
            className="flex-1 px-4 py-2.5 rounded-xl border text-sm outline-none"
            style={{
              backgroundColor: 'var(--kb-surface-2)',
              borderColor: 'var(--kb-border)',
              color: 'var(--kb-text)'
            }}
          />
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setActiveCategory('all')}
              className="px-3 py-2 rounded-xl text-xs font-semibold border transition"
              style={{
                backgroundColor: activeCategory === 'all' ? 'var(--kb-accent)' : 'var(--kb-surface-2)',
                borderColor: activeCategory === 'all' ? 'var(--kb-accent)' : 'var(--kb-border)',
                color: activeCategory === 'all' ? 'var(--kb-accent-text)' : 'var(--kb-text)'
              }}
            >
              Tümü ({APP_THEME_PRESETS.length})
            </button>
            {(Object.keys(APP_THEME_CATEGORY_LABELS) as AppThemeCategory[])
              .filter((c) => c !== 'ozel')
              .map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className="px-3 py-2 rounded-xl text-xs font-semibold border transition"
                  style={{
                    backgroundColor: activeCategory === cat ? 'var(--kb-accent)' : 'var(--kb-surface-2)',
                    borderColor: activeCategory === cat ? 'var(--kb-accent)' : 'var(--kb-border)',
                    color: activeCategory === cat ? 'var(--kb-accent-text)' : 'var(--kb-text)'
                  }}
                >
                  {APP_THEME_CATEGORY_LABELS[cat]}
                </button>
              ))}
          </div>
        </div>

        {/* Özel Renk Tasarlayıcı (Açılır Panel) */}
        {showCustomPalette && (
          <div className="kb-surface-2 p-4 space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
              {[
                { key: 'bg', label: 'Ana Arka Plan' },
                { key: 'surface', label: 'Kart Yüzeyi' },
                { key: 'surface2', label: 'İkincil Yüzey' },
                { key: 'text', label: 'Metin Rengi' },
                { key: 'accent', label: 'Ana Vurgu' },
                { key: 'accent2', label: 'İkinci Vurgu' },
                { key: 'border', label: 'Kenarlık' }
              ].map((item) => (
                <label
                  key={item.key}
                  className="p-2.5 rounded-xl border flex flex-col gap-1.5 text-xs cursor-pointer"
                  style={{ backgroundColor: 'var(--kb-surface)', borderColor: 'var(--kb-border)' }}
                >
                  <span className="kb-muted font-medium">{item.label}</span>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={appTheme[item.key as keyof AppTheme] as string}
                      onChange={(e) =>
                        handleColorField(
                          item.key as 'bg' | 'surface' | 'surface2' | 'text' | 'accent' | 'accent2' | 'border',
                          e.target.value
                        )
                      }
                      className="w-8 h-7 rounded cursor-pointer border-0 bg-transparent"
                    />
                    <span className="font-mono text-[11px]" style={{ color: 'var(--kb-text)' }}>
                      {String(appTheme[item.key as keyof AppTheme])}
                    </span>
                  </div>
                </label>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs kb-muted mr-1">Hızlı Vurgu Renkleri:</span>
                {QUICK_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => handleColorField('accent', hex)}
                    className="w-6 h-6 rounded-full border border-white/25 hover:scale-110 transition"
                    style={{ backgroundColor: hex }}
                    title={hex}
                  />
                ))}
              </div>

              <div className="flex items-center gap-4 text-xs">
                <label className="flex items-center gap-2">
                  <span className="kb-muted">Köşe ({appTheme.radiusPx}px)</span>
                  <input
                    type="range"
                    min={8}
                    max={28}
                    value={appTheme.radiusPx}
                    onChange={(e) =>
                      onChangeAppTheme({ ...appTheme, radiusPx: Number(e.target.value) })
                    }
                  />
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={appTheme.meshGlow}
                    onChange={(e) =>
                      onChangeAppTheme({ ...appTheme, meshGlow: e.target.checked })
                    }
                  />
                  <span style={{ color: 'var(--kb-text)' }}>Modern Parıltı</span>
                </label>
              </div>
            </div>
          </div>
        )}

        {/* Hazır Tema Kartları */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 max-h-[420px] overflow-y-auto pr-1">
          {filteredThemes.map((t) => {
            const active = appTheme.id === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onChangeAppTheme(t)}
                className="p-3.5 rounded-2xl border text-left transition hover:-translate-y-0.5 flex flex-col justify-between gap-2"
                style={{
                  backgroundColor: t.surface,
                  borderColor: active ? t.accent : t.border,
                  boxShadow: active ? `0 0 0 2px ${t.accent}` : undefined
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold flex items-center gap-1.5" style={{ color: t.text }}>
                    <span>{t.emoji}</span>
                    <span className="truncate">{t.name}</span>
                  </span>
                  {active && (
                    <span
                      className="text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0"
                      style={{ backgroundColor: t.accent, color: t.accentText }}
                    >
                      Aktif
                    </span>
                  )}
                </div>
                <p className="text-[11px] line-clamp-1" style={{ color: t.textMuted }}>
                  {t.subtitle}
                </p>
                <div className="flex items-center gap-1.5 pt-1">
                  {[t.bg, t.surface2, t.accent, t.accent2, t.text].map((hex, i) => (
                    <span
                      key={i}
                      className="w-4 h-4 rounded-full border border-white/15"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </section>
      )}

      {/* 3. BÖLÜM: KALICI OKUMA & ERİŞİLEBİLİRLİK AYARLARI */}
      {showSection('reading') && (
      <section className="kb-surface p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
              style={{
                background: 'linear-gradient(135deg, var(--kb-accent), var(--kb-accent-2))',
                color: 'var(--kb-accent-text)'
              }}
            >
              <Eye className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold" style={{ color: 'var(--kb-text)' }}>
                Kalıcı Okuma Ekranı ve Erişilebilirlik
              </h3>
              <p className="text-xs sm:text-sm kb-muted">
                Kitap okuma sayfasını açmadan da yazı boyutu, kâğıt rengi, sayfa düzeni ve odak modlarını sabitleyin.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onChangeReaderSettings(DEFAULT_READER_SETTINGS)}
            className="text-xs kb-muted hover:underline"
          >
            Okuma Ayarlarını Sıfırla
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {(Object.keys(READER_THEME_PRESETS) as Exclude<ReaderThemePreset, 'custom'>[]).map((key) => {
            const p = READER_THEME_PRESETS[key];
            const selected = readerSettings.themePreset === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => handleApplyReaderPreset(key)}
                className="p-3 rounded-xl border text-left transition"
                style={{
                  backgroundColor: p.pageBgColor,
                  borderColor: selected ? p.accentColor : p.borderColor,
                  color: p.textColor,
                  boxShadow: selected ? `0 0 0 2px ${p.accentColor}` : undefined
                }}
              >
                <div className="text-xs font-bold">
                  {p.emoji} {p.label}
                </div>
                <div className="text-[10px] opacity-75 mt-0.5">
                  {selected ? 'Seçili kâğıt' : 'Uygula'}
                </div>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="kb-surface-2 p-4 space-y-2">
            <div className="flex justify-between text-xs font-semibold" style={{ color: 'var(--kb-text)' }}>
              <span>Yazı Boyutu</span>
              <span>{readerSettings.fontSize}px</span>
            </div>
            <input
              type="range"
              min={14}
              max={28}
              value={readerSettings.fontSize}
              onChange={(e) =>
                onChangeReaderSettings({ ...readerSettings, fontSize: Number(e.target.value) })
              }
              className="w-full"
            />
          </div>

          <div className="kb-surface-2 p-4 space-y-2">
            <label className="block text-xs font-semibold" style={{ color: 'var(--kb-text)' }}>
              Yazı Tipi
            </label>
            <select
              value={readerSettings.fontFamily}
              onChange={(e) =>
                onChangeReaderSettings({
                  ...readerSettings,
                  fontFamily: e.target.value as ReaderFontFamily
                })
              }
              className="w-full px-3 py-2 rounded-xl border text-xs outline-none"
              style={{
                backgroundColor: 'var(--kb-surface)',
                borderColor: 'var(--kb-border)',
                color: 'var(--kb-text)',
                fontFamily: FONT_FAMILY_CSS[readerSettings.fontFamily].css
              }}
            >
              <option value="serif">Klasik Serif (Kitap)</option>
              <option value="sans">Modern Sans-Serif</option>
              <option value="palatino">Palatino Edebiyat</option>
              <option value="cambria">Cambria Baskı</option>
              <option value="verdana">Verdana Okunaklı</option>
              <option value="mono">Monospace Teknik</option>
            </select>
          </div>

          <div className="kb-surface-2 p-4 space-y-2">
            <label className="block text-xs font-semibold" style={{ color: 'var(--kb-text)' }}>
              Sayfa Düzeni
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: 'flip', label: 'Tek Sayfa' },
                  { id: 'scroll', label: 'Kaydırma' },
                  { id: 'two-column', label: '2 Sütun' }
                ] as { id: PageTransitionMode; label: string }[]
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() =>
                    onChangeReaderSettings({ ...readerSettings, pageTransition: m.id })
                  }
                  className="py-2 px-2 rounded-lg border text-[11px] font-semibold"
                  style={{
                    backgroundColor:
                      readerSettings.pageTransition === m.id ? 'var(--kb-accent)' : 'var(--kb-surface)',
                    borderColor:
                      readerSettings.pageTransition === m.id ? 'var(--kb-accent)' : 'var(--kb-border)',
                    color:
                      readerSettings.pageTransition === m.id
                        ? 'var(--kb-accent-text)'
                        : 'var(--kb-text)'
                  }}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {[
            { key: 'autoThemeByTime', label: 'Gün Doğumu/Batımı Oto Tema' },
            { key: 'bionicReading', label: 'Bionic Reading (Kalın Kök)' },
            { key: 'focusMode', label: 'Odak Modu (Aktif Paragraf)' },
            { key: 'readingRuler', label: 'Okuma Cetveli' },
            { key: 'zenMode', label: 'Zen (Sıfır Dikkat)' }
          ].map((opt) => (
            <label
              key={opt.key}
              className="kb-surface-2 p-3 flex items-center justify-between gap-2 text-xs cursor-pointer"
              style={{ color: 'var(--kb-text)' }}
            >
              <span className="font-medium">{opt.label}</span>
              <input
                type="checkbox"
                checked={Boolean(readerSettings[opt.key as keyof ReaderSettings])}
                onChange={(e) =>
                  onChangeReaderSettings({
                    ...readerSettings,
                    [opt.key]: e.target.checked
                  })
                }
              />
            </label>
          ))}
        </div>

        {/* Sayfa Çevirme Efekti & Kâğıt Sesi */}
        <div className="kb-surface-2 p-4 grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold" style={{ color: 'var(--kb-text)' }}>
              Sayfa Çevirme Animasyonu
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {(
                [
                  { id: '3d-curl', label: '3D Çevir' },
                  { id: 'slide', label: 'Kaydır' },
                  { id: 'fade', label: 'Yumuşak' },
                  { id: 'none', label: 'Yok' }
                ] as { id: PageTurnEffect; label: string }[]
              ).map((fx) => (
                <button
                  key={fx.id}
                  type="button"
                  onClick={() =>
                    onChangeReaderSettings({ ...readerSettings, pageTurnEffect: fx.id })
                  }
                  className="py-2 px-2 rounded-lg border text-[11px] font-semibold"
                  style={{
                    backgroundColor:
                      readerSettings.pageTurnEffect === fx.id ? 'var(--kb-accent)' : 'var(--kb-surface)',
                    borderColor:
                      readerSettings.pageTurnEffect === fx.id ? 'var(--kb-accent)' : 'var(--kb-border)',
                    color:
                      readerSettings.pageTurnEffect === fx.id
                        ? 'var(--kb-accent-text)'
                        : 'var(--kb-text)'
                  }}
                >
                  {fx.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="flex items-center justify-between text-xs font-semibold cursor-pointer" style={{ color: 'var(--kb-text)' }}>
              <span>📄 Kâğıt Sayfa Çevirme Sesi</span>
              <input
                type="checkbox"
                checked={readerSettings.pageTurnSound}
                onChange={(e) =>
                  onChangeReaderSettings({ ...readerSettings, pageTurnSound: e.target.checked })
                }
              />
            </label>
            {readerSettings.pageTurnSound && (
              <div className="flex items-center gap-2 text-xs">
                <span className="kb-muted">
                  Ses: %{Math.round(readerSettings.pageTurnSoundVolume * 100)}
                </span>
                <input
                  type="range"
                  min={10}
                  max={100}
                  value={Math.round(readerSettings.pageTurnSoundVolume * 100)}
                  onChange={(e) =>
                    onChangeReaderSettings({
                      ...readerSettings,
                      pageTurnSoundVolume: Number(e.target.value) / 100
                    })
                  }
                  className="flex-1"
                />
                <button
                  type="button"
                  onClick={() => playPageTurnSound('next', readerSettings.pageTurnSoundVolume)}
                  className="px-2.5 py-1 rounded-lg border text-[11px] font-semibold"
                  style={{
                    backgroundColor: 'var(--kb-surface)',
                    borderColor: 'var(--kb-border)',
                    color: 'var(--kb-accent)'
                  }}
                >
                  🔊 Test Et
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Fiziksel Ses Tuşu (+/-) Davranışı */}
        <div className="kb-surface-2 p-4 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-bold" style={{ color: 'var(--kb-text)' }}>
                Telefon Fiziksel Ses Tuşu (+/-) Davranışı
              </div>
              <p className="text-[11px] kb-muted">
                Varsayılan olarak telefonun yan ses tuşları sesi artırıp azaltır; dilerseniz basınca sayfa kaydırmayı açabilirsiniz.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() =>
                onChangeReaderSettings({ ...readerSettings, volumeKeyPageTurn: false })
              }
              className="py-2.5 px-3 rounded-xl border text-xs font-semibold text-center"
              style={{
                backgroundColor: !readerSettings.volumeKeyPageTurn
                  ? 'var(--kb-accent)'
                  : 'var(--kb-surface)',
                borderColor: !readerSettings.volumeKeyPageTurn
                  ? 'var(--kb-accent)'
                  : 'var(--kb-border)',
                color: !readerSettings.volumeKeyPageTurn
                  ? 'var(--kb-accent-text)'
                  : 'var(--kb-text)'
              }}
            >
              🔊 Sesi Artır / Kıs (Varsayılan)
            </button>
            <button
              type="button"
              onClick={() =>
                onChangeReaderSettings({ ...readerSettings, volumeKeyPageTurn: true })
              }
              className="py-2.5 px-3 rounded-xl border text-xs font-semibold text-center"
              style={{
                backgroundColor: readerSettings.volumeKeyPageTurn
                  ? 'var(--kb-accent)'
                  : 'var(--kb-surface)',
                borderColor: readerSettings.volumeKeyPageTurn
                  ? 'var(--kb-accent)'
                  : 'var(--kb-border)',
                color: readerSettings.volumeKeyPageTurn
                  ? 'var(--kb-accent-text)'
                  : 'var(--kb-text)'
              }}
            >
              📖 Ses Tuşuna Basınca Sayfa Kaydır
            </button>
          </div>
        </div>
      </section>
      )}

      {/* 4. BÖLÜM: DİL, YAŞ GRUBU & GİZLİ +18 KONTROLÜ */}
      {showSection('content') && (
      <section className="kb-surface p-5 sm:p-6 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
              style={{
                background: 'linear-gradient(135deg, var(--kb-accent), var(--kb-accent-2))',
                color: 'var(--kb-accent-text)'
              }}
            >
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold" style={{ color: 'var(--kb-text)' }}>
                Dil, Yaş Grubu ve İçerik Filtreleri
              </h3>
              <p className="text-xs sm:text-sm kb-muted">
                Varsayılan katalog aile dostu ve güvenlidir. Türk argosu ve dil filtrelerini buradan kalıcı yönetebilirsiniz.
              </p>
            </div>
          </div>

          {/* Sağ Üst Gizli Daha Fazla Seçenek -> +18 */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowMoreAge((v) => !v)}
              className="kb-surface-2 inline-flex items-center gap-1.5 px-3 py-2 text-xs border"
              style={{ color: 'var(--kb-text)' }}
            >
              <MoreHorizontal className="w-4 h-4" /> Daha Fazla Seçenek
            </button>

            {showMoreAge && (
              <div
                className="absolute right-0 mt-2 w-72 p-4 rounded-2xl border shadow-2xl z-30 space-y-3"
                style={{
                  backgroundColor: 'var(--kb-surface)',
                  borderColor: 'var(--kb-border)'
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold kb-muted">Ek Yaş Doğrulama Seçeneği</span>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateProfile({
                        ...profile,
                        adult18Unlocked: !profile.adult18Unlocked,
                        ageGroup: !profile.adult18Unlocked ? 'adult-18-plus' : '18+'
                      })
                    }
                    title="+18 Küfürlü ve Yetişkin İçerikleri Aç/Kapat"
                    className={`w-10 h-10 rounded-xl border text-xl font-black flex items-center justify-center transition ${
                      profile.adult18Unlocked
                        ? 'bg-rose-500/20 border-rose-500 text-rose-400'
                        : 'hover:opacity-90'
                    }`}
                    style={
                      !profile.adult18Unlocked
                        ? {
                            backgroundColor: 'var(--kb-surface-2)',
                            borderColor: 'var(--kb-border)',
                            color: 'var(--kb-text)'
                          }
                        : undefined
                    }
                  >
                    +
                  </button>
                </div>
                <p className="text-[11px] kb-muted leading-relaxed">
                  {profile.adult18Unlocked
                    ? '🔓 +18 (Küfürlü & Yetişkin İçerikler) şu an açık. Kapatmak için "+" simgesine dokunun.'
                    : '🔒 Standart modda tüm 18+ kitaplar dahil her eser aile dostudur. +18 için "+"ya tıklayın.'}
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <label
            className="kb-surface-2 p-4 flex items-center justify-between gap-3 cursor-pointer border-2"
            style={{
              borderColor: (profile.enableForeignContent ?? profile.allowForeignGenres)
                ? 'var(--kb-accent)'
                : 'var(--kb-border)'
            }}
          >
            <div>
              <p className="text-xs font-bold flex items-center gap-1.5" style={{ color: 'var(--kb-text)' }}>
                🌍 Yabancı İçerikli ve Türkçe Olmayan Kitaplar
              </p>
              <p className="text-[11px] kb-muted mt-0.5">
                {profile.enableForeignContent ?? profile.allowForeignGenres
                  ? 'Etkin: Tüm kategorilerde yabancı yazarlar, yayıncılar ve diller gösteriliyor.'
                  : 'Varsayılan Kapalı: Sadece Türkçe içerikler gösterilir. Açarsanız tüm kategorilere eklenir.'}
              </p>
            </div>
            <input
              type="checkbox"
              checked={Boolean(profile.enableForeignContent ?? profile.allowForeignGenres)}
              onChange={(e) => {
                const enabled = e.target.checked;
                onUpdateProfile({
                  ...profile,
                  enableForeignContent: enabled,
                  allowForeignGenres: enabled
                });
                onChangeLanguageFilter(enabled ? 'all' : 'tr');
              }}
              className="w-5 h-5 shrink-0"
            />
          </label>

          <div className="kb-surface-2 p-4 space-y-2">
            <label className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--kb-text)' }}>
              <Globe2 className="w-4 h-4" style={{ color: 'var(--kb-accent)' }} /> Varsayılan Katalog Dili
            </label>
            <select
              value={profile.enableForeignContent ?? profile.allowForeignGenres ? languageFilter : 'tr'}
              disabled={!(profile.enableForeignContent ?? profile.allowForeignGenres)}
              onChange={(e) =>
                onChangeLanguageFilter(e.target.value as 'all' | 'tr' | 'en' | 'other')
              }
              className="w-full px-3 py-2 rounded-xl border text-xs outline-none disabled:opacity-60"
              style={{
                backgroundColor: 'var(--kb-surface)',
                borderColor: 'var(--kb-border)',
                color: 'var(--kb-text)'
              }}
            >
              <option value="tr">Türkçe (Varsayılan)</option>
              <option value="en">İngilizce</option>
              <option value="other">Diğer Yabancı Diller</option>
              <option value="all">Tüm Diller (Karma)</option>
            </select>
          </div>

          <div className="kb-surface-2 p-4 space-y-2">
            <label className="block text-xs font-semibold" style={{ color: 'var(--kb-text)' }}>
              Okuyucu Yaş Aralığı
            </label>
            <select
              value={profile.ageGroup}
              onChange={(e) =>
                onUpdateProfile({ ...profile, ageGroup: e.target.value as AgeGroup })
              }
              className="w-full px-3 py-2 rounded-xl border text-xs outline-none"
              style={{
                backgroundColor: 'var(--kb-surface)',
                borderColor: 'var(--kb-border)',
                color: 'var(--kb-text)'
              }}
            >
              {(Object.keys(AGE_GROUP_LABELS) as AgeGroup[])
                .filter((ag) => ag !== 'adult-18-plus' || profile.adult18Unlocked)
                .map((ag) => (
                  <option key={ag} value={ag}>
                    {AGE_GROUP_LABELS[ag].title}
                  </option>
                ))}
            </select>
          </div>

          <label className="kb-surface-2 p-4 flex items-center justify-between gap-3 cursor-pointer">
            <div>
              <p className="text-xs font-semibold" style={{ color: 'var(--kb-text)' }}>
                Türk Argosu İçeren Eserler
              </p>
              <p className="text-[11px] kb-muted mt-0.5">
                {profile.allowTurkishSlang ? 'Açık (Doğal sokak dili)' : 'Kapalı (Tamamen temiz dil)'}
              </p>
            </div>
            <input
              type="checkbox"
              checked={profile.allowTurkishSlang}
              onChange={(e) =>
                onUpdateProfile({ ...profile, allowTurkishSlang: e.target.checked })
              }
              className="w-5 h-5"
            />
          </label>
        </div>
      </section>
      )}

      {/* 5. BÖLÜM: ÖNERİ GEÇMİŞİNİ SIFIRLAMA, SENİ TANIYALIM & FİLTRE YÖNETİMİ */}
      {showSection('algorithm') && algoSignals && onUpdateAlgoSignals && (
        <section className="kb-surface p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                style={{
                  background: 'linear-gradient(135deg, #1DB954, #0ea5e9)',
                  color: '#000000'
                }}
              >
                <RotateCcw className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold" style={{ color: 'var(--kb-text)' }}>
                  Algoritma, Öneri Geçmişini Sıfırlama &amp; İçerik Kontrolü
                </h3>
                <p className="text-xs sm:text-sm kb-muted">
                  Geçmiş okuma ve etkileşim verilerinizi temizleyip algoritmayı fabrika ayarlarına döndürün veya sessize alma/kelime filtrelerini yönetin.
                </p>
              </div>
            </div>

            {onOpenKnowYou && (
              <button
                type="button"
                onClick={onOpenKnowYou}
                className="rounded-full bg-[#1DB954] px-4 py-2 text-xs font-extrabold text-black hover:bg-[#1ed760] transition shadow"
              >
                🎯 Seni Tanıyalım ({algoSignals.coldStart.completed ? 'Güncelle' : 'Başlat'})
              </button>
            )}
          </div>

          {/* Signal Summary Counters */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-center text-xs">
            {[
              { label: '👍 İlgileniyorum', val: algoSignals.interestedBookIds.length },
              { label: '👎 İlgilenmiyorum', val: algoSignals.notInterestedBookIds.length },
              { label: '⭐ Favori Hesap', val: algoSignals.favoritePublisherIds.length },
              { label: '🔇 Sessiz Hesap', val: algoSignals.mutedPublisherIds.length },
              { label: '🚫 Engelli Hesap', val: algoSignals.blockedPublisherIds.length },
              {
                label: '💬 Yorum / 🎬 Reel',
                val:
                  Object.values(algoSignals.commentsByBookId).reduce((s, a) => s + a.length, 0) +
                  Object.keys(algoSignals.reelWatchSignals).length
              }
            ].map((stat) => (
              <div key={stat.label} className="kb-surface-2 rounded-xl border p-2.5">
                <div className="text-base font-extrabold" style={{ color: 'var(--kb-accent)' }}>
                  {stat.val}
                </div>
                <div className="text-[11px] kb-muted mt-0.5">{stat.label}</div>
              </div>
            ))}
          </div>

          {/* Reset Recommendation History (Factory Reset) */}
          <div className="kb-surface-2 rounded-2xl border border-rose-500/35 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h4 className="text-sm font-bold flex items-center gap-1.5" style={{ color: 'var(--kb-text)' }}>
                🔄 Öneri Geçmişini Sıfırla (Sizin İçin Akışını Yenile)
              </h4>
              <p className="text-xs kb-muted mt-0.5 leading-relaxed">
                Tüm “İlgileniyorum / İlgilenmiyorum” sinyalleri, okuma süresi ve tepki geçmişi, sessize alma, engelleme, kelime filtreleri, Reels izleme sinyalleri ve Seni Tanıyalım verileri fabrika ayarlarına döndürülür.
              </p>
              {algoSignals.lastResetAt && (
                <p className="text-[11px] text-amber-300 mt-1">
                  Son sıfırlama: {new Date(algoSignals.lastResetAt).toLocaleString('tr-TR')}
                </p>
              )}
            </div>

            {onResetRecommendations && (
              <div className="shrink-0">
                {!resetConfirmOpen ? (
                  <button
                    type="button"
                    onClick={() => setResetConfirmOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/60 bg-rose-500/15 px-4 py-2.5 text-xs font-extrabold text-rose-300 hover:bg-rose-500/25 transition"
                  >
                    <Trash2 className="h-4 w-4" />
                    Öneri Geçmişini Sıfırla
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onResetRecommendations();
                        setResetConfirmOpen(false);
                        setResetSuccessMsg('Öneri geçmişi ve algoritma sinyalleri fabrika ayarlarına sıfırlandı!');
                        window.setTimeout(() => setResetSuccessMsg(null), 4000);
                      }}
                      className="rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-rose-500"
                    >
                      Evet, Sıfırla
                    </button>
                    <button
                      type="button"
                      onClick={() => setResetConfirmOpen(false)}
                      className="kb-surface rounded-xl border px-3 py-2 text-xs font-semibold"
                    >
                      İptal
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {resetSuccessMsg && (
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs font-semibold text-emerald-300">
              ✅ {resetSuccessMsg}
            </div>
          )}

          {/* Muted Keywords & Favorite / Muted / Blocked Publishers */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="kb-surface-2 rounded-2xl border p-4 space-y-3">
              <div className="text-xs font-bold" style={{ color: 'var(--kb-text)' }}>
                🏷️ Gizlenen Kelimeler / Etiketler ({algoSignals.mutedKeywords.length})
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newKeywordInput.trim()) return;
                  onUpdateAlgoSignals(addMutedKeyword(algoSignals, newKeywordInput));
                  setNewKeywordInput('');
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={newKeywordInput}
                  onChange={(e) => setNewKeywordInput(e.target.value)}
                  placeholder="Kelime veya tür ekle (örn: gerilim)..."
                  className="kb-surface flex-1 rounded-xl border px-3 py-1.5 text-xs outline-none"
                  style={{ color: 'var(--kb-text)' }}
                />
                <button type="submit" className="kb-accent-btn rounded-xl px-3 py-1.5 text-xs font-bold">
                  Filtrele
                </button>
              </form>
              <div className="flex flex-wrap gap-1.5">
                {algoSignals.mutedKeywords.length === 0 ? (
                  <span className="text-[11px] kb-muted">Henüz gizlenen kelime yok.</span>
                ) : (
                  algoSignals.mutedKeywords.map((kw) => (
                    <button
                      key={kw}
                      type="button"
                      onClick={() => onUpdateAlgoSignals(removeMutedKeyword(algoSignals, kw))}
                      className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 border border-amber-500/40 px-2.5 py-0.5 text-[11px] text-amber-200 hover:bg-rose-500/25"
                    >
                      <span>{kw}</span>
                      <span>✕</span>
                    </button>
                  ))
                )}
              </div>
            </div>

            <div className="kb-surface-2 rounded-2xl border p-4 space-y-2.5 text-xs">
              <div className="font-bold" style={{ color: 'var(--kb-text)' }}>
                ⭐ Favoriler, 🔇 Sessizde ve 🚫 Engelliler
              </div>
              {algoSignals.favoritePublisherIds.length === 0 &&
              algoSignals.mutedPublisherIds.length === 0 &&
              algoSignals.blockedPublisherIds.length === 0 ? (
                <p className="text-[11px] kb-muted">
                  Ana akıştaki üç nokta (⋯) menüsünden veya yayıncı profillerinden hesapları favorileyebilir, sessize alabilir veya engelleyebilirsiniz.
                </p>
              ) : (
                <div className="space-y-1.5 max-h-36 overflow-y-auto">
                  {algoSignals.favoritePublisherIds.map((pid) => {
                    const p = getPublisherById(pid);
                    return (
                      <div key={`fav_${pid}`} className="flex items-center justify-between rounded-lg bg-amber-500/10 px-2.5 py-1.5">
                        <span className="truncate">⭐ {p.name}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateAlgoSignals(toggleFavoritePublisher(algoSignals, pid))}
                          className="text-[11px] text-amber-300 underline shrink-0"
                        >
                          Çıkar
                        </button>
                      </div>
                    );
                  })}
                  {algoSignals.mutedPublisherIds.map((pid) => {
                    const p = getPublisherById(pid);
                    return (
                      <div key={`mut_${pid}`} className="flex items-center justify-between rounded-lg bg-sky-500/10 px-2.5 py-1.5">
                        <span className="truncate">🔇 {p.name}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateAlgoSignals(toggleMutePublisher(algoSignals, pid))}
                          className="text-[11px] text-sky-300 underline shrink-0"
                        >
                          Sesi Aç
                        </button>
                      </div>
                    );
                  })}
                  {algoSignals.blockedPublisherIds.map((pid) => {
                    const p = getPublisherById(pid);
                    return (
                      <div key={`blk_${pid}`} className="flex items-center justify-between rounded-lg bg-rose-500/15 px-2.5 py-1.5">
                        <span className="truncate">🚫 {p.name}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateAlgoSignals(toggleBlockPublisher(algoSignals, pid))}
                          className="text-[11px] text-rose-300 underline shrink-0"
                        >
                          Engeli Kaldır
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </section>
      )}
        </div>
      </div>
    </div>
  );
};
