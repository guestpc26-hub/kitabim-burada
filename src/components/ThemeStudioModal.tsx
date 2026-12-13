import React, { useMemo, useState } from 'react';
import {
  APP_THEME_CATEGORY_LABELS,
  APP_THEME_PRESETS,
  AppTheme,
  AppThemeCategory,
  DEFAULT_APP_THEME
} from '../types/appTheme';
import { loadReaderSettings, saveReaderSettings } from '../types/readerSettings';
import { BookOpenCheck, Check, Palette, RotateCcw, Search, Sparkles, X } from 'lucide-react';

interface ThemeStudioModalProps {
  isOpen: boolean;
  currentTheme: AppTheme;
  onSelectTheme: (theme: AppTheme) => void;
  onClose: () => void;
}

const QUICK_SWATCHES = [
  '#38bdf8', '#818cf8', '#f59e0b', '#ef4444', '#facc15', '#22c55e',
  '#10b981', '#06b6d4', '#3b82f6', '#a855f7', '#ec4899', '#f43f5e',
  '#f97316', '#84cc16', '#ffffff', '#070b14', '#0f172a', '#160609',
  '#060e24', '#05141c', '#180405', '#05120b', '#f4ecd8', '#000000'
];

export const ThemeStudioModal: React.FC<ThemeStudioModalProps> = ({
  isOpen,
  currentTheme,
  onSelectTheme,
  onClose
}) => {
  const [activeCategory, setActiveCategory] = useState<AppThemeCategory | 'all'>('all');
  const [search, setSearch] = useState('');
  const [syncNotice, setSyncNotice] = useState('');

  const filteredPresets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return APP_THEME_PRESETS.filter((t) => {
      if (activeCategory !== 'all' && activeCategory !== 'ozel' && t.category !== activeCategory) {
        return false;
      }
      if (q) {
        const hay = `${t.name} ${t.subtitle} ${t.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [activeCategory, search]);

  if (!isOpen) return null;

  const updateCustomField = <K extends keyof AppTheme>(key: K, value: AppTheme[K]) => {
    setSyncNotice('');
    onSelectTheme({
      ...currentTheme,
      id: 'custom-user-theme',
      name: 'Özel Tasarımım',
      category: 'ozel',
      emoji: '🎨',
      subtitle: 'Kendi seçtiğiniz özel renkler',
      [key]: value
    });
  };

  const handleSyncToReader = () => {
    const rs = loadReaderSettings();
    saveReaderSettings({
      ...rs,
      themePreset: 'custom',
      textColor: currentTheme.text,
      pageBgColor: currentTheme.surface,
      outerBgColor: currentTheme.bg,
      accentColor: currentTheme.accent,
      borderColor: currentTheme.border
    });
    setSyncNotice('✅ Aktif tema renkleri kitap okuma sayfasına da uygulandı!');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-3 sm:p-5">
      <div
        className="w-full max-w-5xl max-h-[90vh] flex flex-col border shadow-2xl overflow-hidden"
        style={{
          backgroundColor: currentTheme.surface,
          borderColor: currentTheme.border,
          borderRadius: `${currentTheme.radiusPx}px`,
          color: currentTheme.text
        }}
      >
        {/* Header */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b"
          style={{ borderColor: currentTheme.border, backgroundColor: currentTheme.surface2 }}
        >
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-xl font-bold shadow"
              style={{
                background: `linear-gradient(135deg, ${currentTheme.accent}, ${currentTheme.accent2})`,
                color: currentTheme.accentText
              }}
            >
              <Palette className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Tema Stüdyosu ({APP_THEME_PRESETS.length}+ Tema)</h2>
              <p className="text-xs opacity-75">
                Modern temalar, futbol takımları, araba markaları veya her rengi kendiniz seçin
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSyncToReader}
              className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition hover:opacity-90"
              style={{
                borderColor: currentTheme.accent,
                color: currentTheme.accent
              }}
            >
              <BookOpenCheck className="h-4 w-4" />
              Okuma Sayfasına da Uygula
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl p-2 hover:opacity-80"
              style={{ backgroundColor: currentTheme.surface }}
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {syncNotice && (
          <div
            className="px-5 py-2 text-xs font-semibold"
            style={{ backgroundColor: `${currentTheme.accent}22`, color: currentTheme.accent }}
          >
            {syncNotice}
          </div>
        )}

        {/* Category Tabs + Search */}
        <div
          className="px-5 py-3 border-b space-y-3"
          style={{ borderColor: currentTheme.border }}
        >
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveCategory('all')}
              className="rounded-xl px-3 py-1.5 text-xs font-bold border transition"
              style={
                activeCategory === 'all'
                  ? {
                      background: `linear-gradient(135deg, ${currentTheme.accent}, ${currentTheme.accent2})`,
                      color: currentTheme.accentText,
                      borderColor: 'transparent'
                    }
                  : {
                      backgroundColor: currentTheme.surface2,
                      borderColor: currentTheme.border,
                      color: currentTheme.text
                    }
              }
            >
              🌟 Tümü ({APP_THEME_PRESETS.length})
            </button>
            {(Object.keys(APP_THEME_CATEGORY_LABELS) as AppThemeCategory[]).map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className="rounded-xl px-3 py-1.5 text-xs font-bold border transition"
                  style={
                    active
                      ? {
                          background: `linear-gradient(135deg, ${currentTheme.accent}, ${currentTheme.accent2})`,
                          color: currentTheme.accentText,
                          borderColor: 'transparent'
                        }
                      : {
                          backgroundColor: currentTheme.surface2,
                          borderColor: currentTheme.border,
                          color: currentTheme.text
                        }
                  }
                >
                  {APP_THEME_CATEGORY_LABELS[cat]}
                </button>
              );
            })}
          </div>

          {activeCategory !== 'ozel' && (
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 opacity-60" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tema ara (örn: Galatasaray, Fenerbahçe, Ferrari, BMW, TOGG, Eskişehirspor, Modern)..."
                className="w-full rounded-xl border pl-10 pr-4 py-2 text-xs focus:outline-none"
                style={{
                  backgroundColor: currentTheme.bg,
                  borderColor: currentTheme.border,
                  color: currentTheme.text
                }}
              />
            </div>
          )}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {activeCategory === 'ozel' ? (
            <div className="space-y-5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4" style={{ color: currentTheme.accent }} />
                    Her Rengi Kendiniz Özelleştirin
                  </h3>
                  <p className="opacity-75 mt-0.5">
                    Arka plan, kart yüzeyi, ana vurgu, ikinci gradyan, yazı ve kenarlık renklerini istediğiniz gibi seçin.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectTheme(DEFAULT_APP_THEME)}
                  className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 font-semibold"
                  style={{ borderColor: currentTheme.border, backgroundColor: currentTheme.surface2 }}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Modern Varsayılana Dön
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {[
                  { key: 'bg', label: 'Ana Arka Plan Rengi' },
                  { key: 'surface', label: 'Kart & Panel Rengi' },
                  { key: 'surface2', label: 'İkincil Kutu Rengi' },
                  { key: 'accent', label: 'Ana Vurgu & Buton Rengi' },
                  { key: 'accent2', label: 'İkinci Gradyan Rengi' },
                  { key: 'text', label: 'Ana Yazı Rengi' },
                  { key: 'border', label: 'Kenarlık Çizgi Rengi' }
                ].map((item) => {
                  const val = String(currentTheme[item.key as keyof AppTheme]);
                  return (
                    <div
                      key={item.key}
                      className="flex items-center justify-between rounded-2xl border p-3"
                      style={{ backgroundColor: currentTheme.bg, borderColor: currentTheme.border }}
                    >
                      <div>
                        <div className="font-semibold">{item.label}</div>
                        <div className="text-[11px] opacity-65 font-mono uppercase">{val}</div>
                      </div>
                      <input
                        type="color"
                        value={val}
                        onChange={(e) => updateCustomField(item.key as keyof AppTheme, e.target.value as never)}
                        className="h-9 w-12 cursor-pointer rounded-lg border-0 bg-transparent"
                      />
                    </div>
                  );
                })}
              </div>

              {/* Quick color palette for fast accent picking */}
              <div
                className="rounded-2xl border p-4 space-y-2.5"
                style={{ backgroundColor: currentTheme.bg, borderColor: currentTheme.border }}
              >
                <div className="font-semibold">Hızlı Vurgu Rengi Paleti (Tek Tıkla Seç):</div>
                <div className="flex flex-wrap gap-2">
                  {QUICK_SWATCHES.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => updateCustomField('accent', hex)}
                      className="h-7 w-7 rounded-full border-2 transition hover:scale-110"
                      style={{
                        backgroundColor: hex,
                        borderColor: currentTheme.accent === hex ? '#ffffff' : 'rgba(255,255,255,0.2)'
                      }}
                      title={hex}
                    />
                  ))}
                </div>
              </div>

              {/* Radius & Mesh Glow Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div
                  className="rounded-2xl border p-4 space-y-2"
                  style={{ backgroundColor: currentTheme.bg, borderColor: currentTheme.border }}
                >
                  <div className="flex justify-between">
                    <span className="font-semibold">Köşe Yuvarlaklığı</span>
                    <strong style={{ color: currentTheme.accent }}>{currentTheme.radiusPx} px</strong>
                  </div>
                  <input
                    type="range"
                    min={8}
                    max={28}
                    value={currentTheme.radiusPx}
                    onChange={(e) => updateCustomField('radiusPx', Number(e.target.value))}
                    className="w-full"
                  />
                </div>

                <label
                  className="flex items-center justify-between rounded-2xl border p-4 cursor-pointer"
                  style={{ backgroundColor: currentTheme.bg, borderColor: currentTheme.border }}
                >
                  <div>
                    <div className="font-semibold">Modern Arka Plan Parıltısı (Aura)</div>
                    <div className="text-[11px] opacity-70">Üst köşelerde yumuşak renk ışıması</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={currentTheme.meshGlow}
                    onChange={(e) => updateCustomField('meshGlow', e.target.checked)}
                    className="h-5 w-5"
                  />
                </label>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredPresets.map((preset) => {
                const active = currentTheme.id === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setSyncNotice('');
                      onSelectTheme(preset);
                    }}
                    className="group relative flex flex-col justify-between rounded-2xl border p-3.5 text-left transition hover:-translate-y-0.5"
                    style={{
                      backgroundColor: preset.surface,
                      borderColor: active ? preset.accent : preset.border,
                      color: preset.text,
                      boxShadow: active ? `0 0 0 2px ${preset.accent}` : undefined
                    }}
                  >
                    {/* Live Dual-Tone Theme Strip */}
                    <div
                      className="h-3 w-full rounded-full mb-3"
                      style={{
                        background: `linear-gradient(90deg, ${preset.accent}, ${preset.accent2})`
                      }}
                    />

                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-bold text-sm truncate">
                          {preset.emoji} {preset.name}
                        </div>
                        <div className="text-[11px] opacity-75 mt-0.5 line-clamp-1">
                          {preset.subtitle}
                        </div>
                      </div>

                      {active && (
                        <span
                          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
                          style={{ backgroundColor: preset.accent, color: preset.accentText }}
                        >
                          <Check className="h-3.5 w-3.5" />
                        </span>
                      )}
                    </div>

                    <div className="mt-3 flex items-center gap-1.5">
                      {[preset.bg, preset.surface2, preset.accent, preset.accent2].map((c, idx) => (
                        <span
                          key={idx}
                          className="h-4 w-4 rounded-full border border-white/20"
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
