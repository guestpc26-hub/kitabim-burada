import React, { useState } from 'react';
import {
  DEFAULT_READER_SETTINGS,
  FONT_FAMILY_CSS,
  PageTransitionMode,
  PageTurnEffect,
  READER_THEME_PRESETS,
  ReaderFontFamily,
  ReaderSettings,
  ReaderTextAlign,
  ReaderThemePreset
} from '../types/readerSettings';
import { playPageTurnSound } from '../services/pageTurnSoundService';
import {
  AMBIENT_SOUNDS,
  AmbientSoundId,
  ambientAudioEngine
} from '../services/ambientAudioService';
import { Eye, Layout, Palette, RotateCcw, Sliders, Type, Volume2, X } from 'lucide-react';

interface ReaderSettingsPanelProps {
  isOpen: boolean;
  settings: ReaderSettings;
  onChange: (next: ReaderSettings) => void;
  onClose: () => void;
}

type SettingsTab = 'typography' | 'layout' | 'colors' | 'ambient' | 'extras';

export const ReaderSettingsPanel: React.FC<ReaderSettingsPanelProps> = ({
  isOpen,
  settings,
  onChange,
  onClose
}) => {
  const [tab, setTab] = useState<SettingsTab>('typography');
  const [, setAmbientTick] = useState(0);

  if (!isOpen) return null;

  const update = <K extends keyof ReaderSettings>(key: K, value: ReaderSettings[K]) => {
    onChange({ ...settings, [key]: value });
  };

  const applyThemePreset = (preset: Exclude<ReaderThemePreset, 'custom'>) => {
    const t = READER_THEME_PRESETS[preset];
    onChange({
      ...settings,
      themePreset: preset,
      autoThemeByTime: false,
      textColor: t.textColor,
      pageBgColor: t.pageBgColor,
      outerBgColor: t.outerBgColor,
      accentColor: t.accentColor,
      borderColor: t.borderColor
    });
  };

  const toggleAmbient = (id: AmbientSoundId) => {
    ambientAudioEngine.toggle(id);
    setAmbientTick((t) => t + 1);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/75 backdrop-blur-sm">
      <div className="h-full w-full max-w-md overflow-y-auto border-l border-slate-800 bg-slate-900 p-5 text-slate-100 shadow-2xl flex flex-col justify-between">
        <div className="space-y-5">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Sliders className="h-5 w-5 text-amber-400" />
              <h2 className="text-base font-bold text-white">İleri Düzey Okuma & Ambiyans</h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Section Tabs */}
          <div className="grid grid-cols-5 gap-1 rounded-2xl border border-slate-800 bg-slate-950 p-1 text-[10px] font-semibold">
            {[
              { id: 'typography', label: 'Yazı', icon: Type },
              { id: 'layout', label: 'Sayfa', icon: Layout },
              { id: 'colors', label: 'Tema', icon: Palette },
              { id: 'ambient', label: 'Ortam', icon: Volume2 },
              { id: 'extras', label: 'Odak', icon: Eye }
            ].map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id as SettingsTab)}
                  className={`flex flex-col items-center gap-1 rounded-xl py-2 transition ${
                    active ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:bg-slate-900'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* TAB 1: TYPOGRAPHY */}
          {tab === 'typography' && (
            <div className="space-y-4 text-xs">
              <div>
                <div className="flex justify-between mb-1">
                  <span>Yazı Boyutu</span>
                  <strong className="text-amber-300">{settings.fontSize} px</strong>
                </div>
                <input
                  type="range"
                  min={12}
                  max={36}
                  value={settings.fontSize}
                  onChange={(e) => update('fontSize', Number(e.target.value))}
                  className="w-full accent-amber-500"
                />
              </div>

              <div>
                <label className="block mb-1.5">Yazı Tipi (Font)</label>
                <select
                  value={settings.fontFamily}
                  onChange={(e) => update('fontFamily', e.target.value as ReaderFontFamily)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                >
                  {(Object.keys(FONT_FAMILY_CSS) as ReaderFontFamily[]).map((f) => (
                    <option key={f} value={f}>
                      {FONT_FAMILY_CSS[f].label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block mb-1.5">Yazı Kalınlığı</label>
                <div className="grid grid-cols-4 gap-1.5">
                  {[
                    { v: 300, l: 'İnce' },
                    { v: 400, l: 'Normal' },
                    { v: 500, l: 'Orta' },
                    { v: 600, l: 'Kalın' }
                  ].map((w) => (
                    <button
                      key={w.v}
                      type="button"
                      onClick={() => update('fontWeight', w.v)}
                      className={`rounded-xl border py-2 ${
                        settings.fontWeight === w.v
                          ? 'border-amber-400 bg-amber-500/20 text-amber-200 font-bold'
                          : 'border-slate-700 bg-slate-950 text-slate-300'
                      }`}
                    >
                      {w.l}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span>Satır Aralığı</span>
                  <strong className="text-amber-300">{settings.lineHeight.toFixed(2)}</strong>
                </div>
                <input
                  type="range"
                  min={1.3}
                  max={2.5}
                  step={0.05}
                  value={settings.lineHeight}
                  onChange={(e) => update('lineHeight', Number(e.target.value))}
                  className="w-full accent-amber-500"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span>Harf Aralığı</span>
                  <strong className="text-amber-300">{settings.letterSpacing.toFixed(1)} px</strong>
                </div>
                <input
                  type="range"
                  min={0}
                  max={3}
                  step={0.2}
                  value={settings.letterSpacing}
                  onChange={(e) => update('letterSpacing', Number(e.target.value))}
                  className="w-full accent-amber-500"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span>Paragraf Boşluğu</span>
                  <strong className="text-amber-300">{settings.paragraphSpacing} px</strong>
                </div>
                <input
                  type="range"
                  min={8}
                  max={34}
                  value={settings.paragraphSpacing}
                  onChange={(e) => update('paragraphSpacing', Number(e.target.value))}
                  className="w-full accent-amber-500"
                />
              </div>

              <div>
                <label className="block mb-1.5">Metin Hizalama</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'left', label: 'Sola Yaslı' },
                    { id: 'justify', label: 'İki Yana Yaslı' },
                    { id: 'center', label: 'Ortalı' }
                  ].map((al) => (
                    <button
                      key={al.id}
                      type="button"
                      onClick={() => update('textAlign', al.id as ReaderTextAlign)}
                      className={`rounded-xl border py-2 ${
                        settings.textAlign === al.id
                          ? 'border-amber-400 bg-amber-500/20 text-amber-200 font-bold'
                          : 'border-slate-700 bg-slate-950 text-slate-300'
                      }`}
                    >
                      {al.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PAGE TRANSITION & BORDER LAYOUT */}
          {tab === 'layout' && (
            <div className="space-y-4 text-xs">
              <div>
                <label className="block mb-1.5 font-semibold">Sayfa Geçiş ve Sütun Düzeni</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'flip', label: '📖 Sayfa Çevir' },
                    { id: 'scroll', label: '📜 Kaydırma' },
                    { id: 'two-column', label: '📚 Çift Sütun' }
                  ].map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => update('pageTransition', mode.id as PageTransitionMode)}
                      className={`rounded-xl border py-2.5 px-2 text-center font-semibold ${
                        settings.pageTransition === mode.id
                          ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                          : 'border-slate-700 bg-slate-950 text-slate-300'
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 3D Sayfa Çevirme Efekti ve Kâğıt Sesi */}
              <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-3 space-y-2.5">
                <label className="block font-semibold text-amber-300">Sayfa Çevirme Efekti & Sesi</label>
                <div className="grid grid-cols-4 gap-1.5">
                  {[
                    { id: '3d-curl', label: '3D Çevir' },
                    { id: 'slide', label: 'Kaydır' },
                    { id: 'fade', label: 'Yumuşak' },
                    { id: 'none', label: 'Yok' }
                  ].map((fx) => (
                    <button
                      key={fx.id}
                      type="button"
                      onClick={() => update('pageTurnEffect', fx.id as PageTurnEffect)}
                      className={`rounded-lg border py-1.5 text-[11px] font-semibold ${
                        settings.pageTurnEffect === fx.id
                          ? 'border-amber-400 bg-amber-500 text-slate-950'
                          : 'border-slate-700 bg-slate-900 text-slate-300'
                      }`}
                    >
                      {fx.label}
                    </button>
                  ))}
                </div>

                <label className="flex items-center justify-between cursor-pointer pt-1">
                  <span>📄 Kâğıt Sayfa Çevirme Sesi</span>
                  <input
                    type="checkbox"
                    checked={settings.pageTurnSound}
                    onChange={(e) => update('pageTurnSound', e.target.checked)}
                    className="accent-amber-500"
                  />
                </label>

                {settings.pageTurnSound && (
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-slate-400">
                      Ses: %{Math.round(settings.pageTurnSoundVolume * 100)}
                    </span>
                    <input
                      type="range"
                      min={10}
                      max={100}
                      value={Math.round(settings.pageTurnSoundVolume * 100)}
                      onChange={(e) => update('pageTurnSoundVolume', Number(e.target.value) / 100)}
                      className="flex-1 accent-amber-500"
                    />
                    <button
                      type="button"
                      onClick={() => playPageTurnSound('next', settings.pageTurnSoundVolume)}
                      className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-[10px] font-semibold text-amber-300 hover:bg-slate-800"
                    >
                      🔊 Test
                    </button>
                  </div>
                )}

                <div className="pt-2 border-t border-slate-800 space-y-1.5">
                  <div className="text-[11px] font-semibold text-slate-300">
                    Telefon Ses Tuşları (+/-)
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => update('volumeKeyPageTurn', false)}
                      className={`rounded-lg border py-1.5 px-2 text-[11px] font-semibold ${
                        !settings.volumeKeyPageTurn
                          ? 'border-amber-400 bg-amber-500 text-slate-950'
                          : 'border-slate-700 bg-slate-900 text-slate-300'
                      }`}
                    >
                      🔊 Ses Aç / Kıs
                    </button>
                    <button
                      type="button"
                      onClick={() => update('volumeKeyPageTurn', true)}
                      className={`rounded-lg border py-1.5 px-2 text-[11px] font-semibold ${
                        settings.volumeKeyPageTurn
                          ? 'border-amber-400 bg-amber-500 text-slate-950'
                          : 'border-slate-700 bg-slate-900 text-slate-300'
                      }`}
                    >
                      📖 Sayfa Kaydır
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span>Sayfa Genişliği</span>
                  <strong className="text-amber-300">{settings.pageMaxWidth} px</strong>
                </div>
                <input
                  type="range"
                  min={640}
                  max={1360}
                  step={20}
                  value={settings.pageMaxWidth}
                  onChange={(e) => update('pageMaxWidth', Number(e.target.value))}
                  className="w-full accent-amber-500"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span>Yatay Kenar Boşluğu</span>
                  <strong className="text-amber-300">{settings.pagePaddingX} px</strong>
                </div>
                <input
                  type="range"
                  min={16}
                  max={96}
                  step={4}
                  value={settings.pagePaddingX}
                  onChange={(e) => update('pagePaddingX', Number(e.target.value))}
                  className="w-full accent-amber-500"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span>Dikey Kenar Boşluğu</span>
                  <strong className="text-amber-300">{settings.pagePaddingY} px</strong>
                </div>
                <input
                  type="range"
                  min={16}
                  max={80}
                  step={4}
                  value={settings.pagePaddingY}
                  onChange={(e) => update('pagePaddingY', Number(e.target.value))}
                  className="w-full accent-amber-500"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span>Kenarlık Kalınlığı / Köşe Yuvarlaklığı</span>
                  <strong className="text-amber-300">
                    {settings.borderWidth}px / {settings.borderRadius}px
                  </strong>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="range"
                    min={0}
                    max={8}
                    value={settings.borderWidth}
                    onChange={(e) => update('borderWidth', Number(e.target.value))}
                    className="w-full accent-amber-500"
                  />
                  <input
                    type="range"
                    min={0}
                    max={40}
                    step={2}
                    value={settings.borderRadius}
                    onChange={(e) => update('borderRadius', Number(e.target.value))}
                    className="w-full accent-amber-500"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-slate-800 space-y-2">
                <div className="font-semibold text-slate-300">PDF Reflow & Kenar Kırpma</div>
                <label className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 cursor-pointer">
                  <span>PDF Metin Yeniden Akıtma (Reflow)</span>
                  <input
                    type="checkbox"
                    checked={settings.pdfReflow}
                    onChange={(e) => update('pdfReflow', e.target.checked)}
                    className="accent-amber-500"
                  />
                </label>
                <div>
                  <div className="flex justify-between mb-1">
                    <span>Kenar Boşluğu Kırpma (Crop)</span>
                    <strong className="text-amber-300">%{settings.pdfCropPercent}</strong>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={20}
                    value={settings.pdfCropPercent}
                    onChange={(e) => update('pdfCropPercent', Number(e.target.value))}
                    className="w-full accent-amber-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: PAPER, SEPIA, DARK, AMOLED & AUTO THEME */}
          {tab === 'colors' && (
            <div className="space-y-4 text-xs">
              <label className="flex items-center justify-between rounded-xl border border-sky-500/40 bg-sky-500/10 px-3 py-2.5 cursor-pointer">
                <div>
                  <div className="font-bold text-sky-200">Otomatik Gündüz / Gece Geçişi</div>
                  <div className="text-[11px] text-slate-300">
                    Gündüz Kırık Beyaz kâğıt tonu, gece Koyu/AMOLED mod
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.autoThemeByTime}
                  onChange={(e) => update('autoThemeByTime', e.target.checked)}
                  className="accent-sky-400 h-4 w-4"
                />
              </label>

              <div>
                <label className="block mb-2">Okuma Temaları (OLED / AMOLED & Kâğıt Dahil)</label>
                <div className="grid grid-cols-2 gap-2">
                  {(Object.keys(READER_THEME_PRESETS) as Array<Exclude<ReaderThemePreset, 'custom'>>).map(
                    (preset) => {
                      const info = READER_THEME_PRESETS[preset];
                      const active = settings.themePreset === preset;
                      return (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => applyThemePreset(preset)}
                          className={`flex items-center gap-2 rounded-xl border p-2.5 text-left transition ${
                            active
                              ? 'border-amber-400 ring-1 ring-amber-400'
                              : 'border-slate-700 hover:border-slate-600'
                          }`}
                          style={{
                            backgroundColor: info.pageBgColor,
                            color: info.textColor
                          }}
                        >
                          <span>{info.emoji}</span>
                          <span className="font-semibold text-[11px]">{info.label}</span>
                        </button>
                      );
                    }
                  )}
                </div>
              </div>

              <div className="pt-2 border-t border-slate-800 space-y-2">
                <div className="font-semibold text-slate-300">Özel Renk Seçimi</div>
                {[
                  { key: 'textColor', label: 'Yazı Rengi' },
                  { key: 'pageBgColor', label: 'Sayfa Arka Plan Rengi' },
                  { key: 'outerBgColor', label: 'Dış Arka Plan Rengi' },
                  { key: 'accentColor', label: 'Başlık / Vurgu Rengi' },
                  { key: 'borderColor', label: 'Sayfa Kenarlık Rengi' }
                ].map((c) => (
                  <label
                    key={c.key}
                    className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 px-3 py-2"
                  >
                    <span>{c.label}</span>
                    <input
                      type="color"
                      value={String(settings[c.key as keyof ReaderSettings])}
                      onChange={(e) =>
                        onChange({
                          ...settings,
                          themePreset: 'custom',
                          autoThemeByTime: false,
                          [c.key]: e.target.value
                        })
                      }
                      className="h-7 w-12 cursor-pointer rounded bg-transparent border-0"
                    />
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: AMBIENT SOUNDS */}
          {tab === 'ambient' && (
            <div className="space-y-3 text-xs">
              <p className="text-slate-400">
                Gerçekçi yağmur, rüzgâr sıklığı, fon müziği ve kapanma zamanlayıcısını aynı anda açıp karıştırabilirsiniz:
              </p>

              {/* İnce ayarlar: Rüzgar sıklığı, Yağmur yoğunluğu, Süre */}
              <div className="rounded-2xl border border-amber-500/30 bg-slate-950/90 p-3 space-y-2.5">
                <div>
                  <div className="flex justify-between mb-0.5">
                    <span>🌧️ Yağmur Yoğunluğu</span>
                    <strong className="text-amber-300">%{ambientAudioEngine.getParams().rainIntensity}</strong>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={100}
                    value={ambientAudioEngine.getParams().rainIntensity}
                    onChange={(e) => {
                      ambientAudioEngine.setParams({ rainIntensity: Number(e.target.value) });
                      setAmbientTick((t) => t + 1);
                    }}
                    className="w-full accent-amber-500"
                  />
                </div>
                <div>
                  <div className="flex justify-between mb-0.5">
                    <span>💧 Yağmur Damla Sıklığı</span>
                    <strong className="text-amber-300">{ambientAudioEngine.getParams().rainFrequency}/10</strong>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    value={ambientAudioEngine.getParams().rainFrequency}
                    onChange={(e) => {
                      ambientAudioEngine.setParams({ rainFrequency: Number(e.target.value) });
                      setAmbientTick((t) => t + 1);
                    }}
                    className="w-full accent-amber-500"
                  />
                </div>
                <div>
                  <div className="flex justify-between mb-0.5">
                    <span>🌬️ Rüzgâr Geliş Sıklığı</span>
                    <strong className="text-amber-300">Her {ambientAudioEngine.getParams().windIntervalSec} sn</strong>
                  </div>
                  <input
                    type="range"
                    min={3}
                    max={30}
                    value={ambientAudioEngine.getParams().windIntervalSec}
                    onChange={(e) => {
                      ambientAudioEngine.setParams({ windIntervalSec: Number(e.target.value) });
                      setAmbientTick((t) => t + 1);
                    }}
                    className="w-full accent-amber-500"
                  />
                </div>
                <div>
                  <div className="flex justify-between mb-0.5">
                    <span>⏱️ Kaç Dakika Sonra Sona Ersin?</span>
                    <strong className="text-emerald-300">
                      {ambientAudioEngine.getAutoStopMinutes() === 0
                        ? 'Süresiz'
                        : `${ambientAudioEngine.getAutoStopMinutes()} dk`}
                    </strong>
                  </div>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {[0, 5, 10, 15, 30, 60].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => {
                          ambientAudioEngine.setAutoStopTimer(m);
                          setAmbientTick((t) => t + 1);
                        }}
                        className={`rounded-lg px-2 py-1 text-[10px] font-bold border ${
                          ambientAudioEngine.getAutoStopMinutes() === m
                            ? 'border-amber-400 bg-amber-500 text-slate-950'
                            : 'border-slate-700 bg-slate-900 text-slate-300'
                        }`}
                      >
                        {m === 0 ? 'Süresiz' : `${m} dk`}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {AMBIENT_SOUNDS.map((snd) => {
                const active = ambientAudioEngine.isPlaying(snd.id);
                const vol = Math.round(ambientAudioEngine.getVolume(snd.id) * 100);
                return (
                  <div
                    key={snd.id}
                    className={`rounded-2xl border p-3.5 space-y-2 transition ${
                      active
                        ? 'border-amber-400 bg-amber-500/10'
                        : 'border-slate-800 bg-slate-950/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="font-bold text-sm text-white">
                          {snd.emoji} {snd.name}
                        </div>
                        <div className="text-[11px] text-slate-400">{snd.desc}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleAmbient(snd.id)}
                        className={`rounded-xl px-3.5 py-1.5 font-bold ${
                          active
                            ? 'bg-amber-500 text-slate-950'
                            : 'border border-slate-700 bg-slate-900 text-slate-200'
                        }`}
                      >
                        {active ? 'Açık (Durdur)' : 'Başlat'}
                      </button>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-slate-400">Ses: %{vol}</span>
                      <input
                        type="range"
                        min={5}
                        max={100}
                        value={vol}
                        onChange={(e) => {
                          ambientAudioEngine.setVolume(snd.id, Number(e.target.value) / 100);
                          setAmbientTick((t) => t + 1);
                        }}
                        className="flex-1 accent-amber-500"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 5: BIONIC, FOCUS, RULER, EYE PROTECTION */}
          {tab === 'extras' && (
            <div className="space-y-3 text-xs">
              <div className="space-y-2">
                {[
                  {
                    key: 'bionicReading',
                    label: '⚡ Bionic Reading (Odaklı Kalınlaştırma)',
                    desc: 'Kelimelerin ilk harflerini kalınlaştırarak hızlı okuma sağlar'
                  },
                  {
                    key: 'focusMode',
                    label: '🎯 Odak Modu (Paragraf Vurgulama)',
                    desc: 'Yalnızca okuduğunuz aktif paragrafı aydınlatır'
                  },
                  {
                    key: 'readingRuler',
                    label: '📏 Yatay Okuma Cetveli',
                    desc: 'Satır takibini kolaylaştıran yatay odak çizgisi'
                  },
                  {
                    key: 'zenMode',
                    label: '🧘 Sıfır Dikkat Dağıtıcı Arayüz (Zen Mod)',
                    desc: 'Üst/alt menüleri ve sayaçları tek dokunuşla gizler'
                  },
                  {
                    key: 'dropCap',
                    label: '✨ Bölüm İlk Harfini Büyüt',
                    desc: 'Klasik basılı kitap başlangıç süsü'
                  },
                  {
                    key: 'showProgressBar',
                    label: 'Üst Okuma İlerleme Çubuğu',
                    desc: 'Kitap ve bölüm yüzdesini gösterir'
                  },
                  {
                    key: 'showDwellTimer',
                    label: 'Sayfa Süresi Sayacı',
                    desc: 'Sayfa okuma süresini ölçer'
                  },
                  {
                    key: 'showReactionBar',
                    label: 'Sağ Üst Sayfa Tepki Barı',
                    desc: 'Emoji tepkileri ve not eklemeyi gösterir'
                  }
                ].map((tog) => (
                  <label
                    key={tog.key}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950 px-3 py-2.5 cursor-pointer"
                  >
                    <div>
                      <div className="font-semibold text-white">{tog.label}</div>
                      <div className="text-[10px] text-slate-400">{tog.desc}</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={Boolean(settings[tog.key as keyof ReaderSettings])}
                      onChange={(e) =>
                        update(tog.key as keyof ReaderSettings, e.target.checked as never)
                      }
                      className="accent-amber-500 h-4 w-4 shrink-0"
                    />
                  </label>
                ))}
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span>Mavi Işık / Göz Koruma Sıcaklığı</span>
                  <strong className="text-amber-300">%{settings.blueLightWarmth}</strong>
                </div>
                <input
                  type="range"
                  min={0}
                  max={50}
                  step={5}
                  value={settings.blueLightWarmth}
                  onChange={(e) => update('blueLightWarmth', Number(e.target.value))}
                  className="w-full accent-amber-500"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span>Okuma Parlaklığı</span>
                  <strong className="text-amber-300">%{settings.brightness}</strong>
                </div>
                <input
                  type="range"
                  min={55}
                  max={100}
                  step={5}
                  value={settings.brightness}
                  onChange={(e) => update('brightness', Number(e.target.value))}
                  className="w-full accent-amber-500"
                />
              </div>

              <div>
                <label className="block mb-1.5">Sesli Dinleme Uyku Zamanlayıcısı</label>
                <select
                  value={settings.sleepTimerMinutes}
                  onChange={(e) => update('sleepTimerMinutes', Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                >
                  <option value={0}>Kapalı</option>
                  <option value={5}>5 dakika sonra durdur</option>
                  <option value={15}>15 dakika sonra durdur</option>
                  <option value={30}>30 dakika sonra durdur</option>
                  <option value={60}>60 dakika sonra durdur</option>
                </select>
              </div>
            </div>
          )}
        </div>

        <div className="pt-4 mt-6 border-t border-slate-800 flex items-center justify-between">
          <button
            type="button"
            onClick={() => onChange(DEFAULT_READER_SETTINGS)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 px-3 py-2 text-xs text-slate-300 hover:bg-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Varsayılana Sıfırla
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-amber-500 px-5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400"
          >
            Kaydet ve Kapat
          </button>
        </div>
      </div>
    </div>
  );
};
