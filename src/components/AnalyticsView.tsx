import React, { useRef, useState } from 'react';
import { AGE_GROUP_LABELS, AnalyticsStore, UserProfile } from '../types/book';
import { sendRegistrationEmail, validateEmailAddress } from '../services/emailService';
import {
  getMaxBirthDateIso,
  saveRememberedBirthDate,
  validateBirthDateMinOneYear
} from '../utils/storage';
import { validateUserInput } from '../utils/inputGuard';
import {
  applyCrossDeviceSyncCode,
  createFullBackupPayload,
  generateCrossDeviceSyncCode,
  restoreFullBackupPayload
} from '../services/syncAndBackupService';
import {
  AVATAR_CATEGORY_LABELS,
  AvatarCategory,
  clearCustomAvatar,
  getRecommendedPresetAvatars,
  saveCustomAvatarFile
} from '../services/profileAvatarService';
import { Camera, Check, Clock, Download, HardDrive, Heart, Mail, MoreHorizontal, RefreshCw, Shield, Sparkles, Upload, UserCheck, X } from 'lucide-react';

interface AnalyticsViewProps {
  user: UserProfile;
  analytics: AnalyticsStore;
  avatarSrc?: string | null;
  onCustomAvatarChanged?: (dataUrl: string | null) => void;
  onUpdateUser: (next: UserProfile) => void;
  onResetProfile: () => void;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  user,
  analytics,
  avatarSrc,
  onCustomAvatarChanged,
  onUpdateUser,
  onResetProfile
}) => {
  const [sendingEmail, setSendingEmail] = useState(false);
  const [emailInfo, setEmailInfo] = useState('');
  const [showMoreSettings, setShowMoreSettings] = useState(false);
  const [syncCode, setSyncCode] = useState('');
  const [backupStatus, setBackupStatus] = useState('');
  const [avatarPickerOpen, setAvatarPickerOpen] = useState(false);
  const [avatarCategory, setAvatarCategory] = useState<'all' | AvatarCategory>('all');
  const [avatarError, setAvatarError] = useState('');
  const [avatarSuccess, setAvatarSuccess] = useState('');
  const [editingProfile, setEditingProfile] = useState(false);
  const [editFullName, setEditFullName] = useState(user.fullName);
  const [editEmail, setEditEmail] = useState(user.email || '');
  const [editBirthDate, setEditBirthDate] = useState(user.birthDate || '2001-05-11');
  const [profileEditError, setProfileEditError] = useState('');
  const [profileEditSuccess, setProfileEditSuccess] = useState('');
  const maxBirthDateIso = getMaxBirthDateIso();
  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const backupInputRef = useRef<HTMLInputElement | null>(null);

  const totalDwellSec = analytics.pageDwell.reduce((s, d) => s + d.seconds, 0);
  const avgPageSec = analytics.pageDwell.length
    ? Math.round(totalDwellSec / analytics.pageDwell.length)
    : 0;

  // Top genres by dwell time
  const genreTotals: Record<string, number> = {};
  for (const d of analytics.pageDwell) {
    genreTotals[d.genre] = (genreTotals[d.genre] || 0) + d.seconds;
  }
  const topGenres = Object.entries(genreTotals)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  // Reaction breakdown
  const reactionCounts: Record<string, number> = {};
  for (const r of analytics.reactions) {
    reactionCounts[r.reaction] = (reactionCounts[r.reaction] || 0) + 1;
  }

  // 24-hour login activity
  const hourEntries = Array.from({ length: 24 }, (_, h) => ({
    hour: h,
    count: analytics.loginHours[h] || 0
  }));
  const maxHourCount = Math.max(1, ...hourEntries.map((x) => x.count));

  const handleResendEmail = async () => {
    setSendingEmail(true);
    const res = await sendRegistrationEmail(user);
    onUpdateUser({
      ...user,
      emailSentStatus: res.status,
      emailLastAttemptAt: new Date().toISOString()
    });
    setEmailInfo(res.detail);
    setSendingEmail(false);
  };

  const handleToggleAdult18 = () => {
    const nextUnlocked = !user.adult18Unlocked;
    onUpdateUser({
      ...user,
      adult18Unlocked: nextUnlocked,
      ageGroup: nextUnlocked ? 'adult-18-plus' : '18+'
    });
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setAvatarError('');
    setAvatarSuccess('');
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const res = await saveCustomAvatarFile(file);
    if (!res.ok || !res.dataUrl) {
      setAvatarError(res.error || 'Fotoğraf yüklenemedi.');
      return;
    }

    onCustomAvatarChanged?.(res.dataUrl);
    onUpdateUser({
      ...user,
      hasCustomAvatar: true,
      avatarPresetId: undefined
    });
    setAvatarSuccess(`✅ "${file.name}" profil fotoğrafı olarak kaydedildi!`);
  };

  const handleSelectPresetAvatar = async (presetId: string, name: string) => {
    setAvatarError('');
    await clearCustomAvatar();
    onCustomAvatarChanged?.(null);
    onUpdateUser({
      ...user,
      hasCustomAvatar: false,
      avatarPresetId: presetId
    });
    setAvatarSuccess(`✅ "${name}" hazır profil resmi seçildi!`);
  };

  const recommendedPresets = getRecommendedPresetAvatars(user.favoriteGenres);
  const visiblePresets =
    avatarCategory === 'all'
      ? recommendedPresets
      : recommendedPresets.filter((p) => p.category === avatarCategory);

  return (
    <div className="mx-auto max-w-6xl px-3 sm:px-6 py-6 space-y-6">
      {/* Analiz & Okur Profili Banner */}
      <div className="kb-surface border rounded-3xl overflow-hidden shadow-xl">
        <div
          className="h-24 sm:h-28 w-full relative"
          style={{
            background: 'linear-gradient(120deg, #0f172a, #1D9BF0 55%, #0284c7)'
          }}
        >
          <span className="absolute top-3 right-4 rounded-full bg-black/50 backdrop-blur px-3 py-1 text-[11px] font-extrabold text-white border border-white/15">
            📊 Analiz & Okur Profili
          </span>
        </div>

        <div className="px-5 pb-5">
          <div className="relative z-10 flex flex-wrap items-end justify-between gap-3 -mt-10 sm:-mt-12">
            <div className="flex items-end gap-3.5">
              <button
                type="button"
                onClick={() => setAvatarPickerOpen((v) => !v)}
                className="group relative h-20 w-20 sm:h-24 sm:w-24 shrink-0 rounded-full border-4 border-slate-950 bg-[#1D9BF0] text-white flex items-center justify-center text-2xl sm:text-3xl font-black shadow-xl overflow-hidden"
                title="Profil Resmi Seç veya Fotoğraf Yükle"
              >
                {avatarSrc ? (
                  <img
                    src={avatarSrc}
                    alt={user.fullName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span>{(user.fullName || 'U').charAt(0).toUpperCase()}</span>
                )}
                <span className="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                  <Camera className="h-6 w-6 text-white" />
                </span>
              </button>
              <div className="pb-1 pt-2">
                <h2 className="text-lg sm:text-2xl font-extrabold flex items-center gap-1.5">
                  <span>{user.fullName}</span>
                  <span
                    className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#1D9BF0] text-white text-[11px] font-black"
                    title="Doğrulanmış Okur"
                  >
                    ✓
                  </span>
                </h2>
                <p className="text-xs kb-muted">
                  @{user.username.toLowerCase().replace(/\s+/g, '_')} • {AGE_GROUP_LABELS[user.ageGroup].title}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs pt-2">
              <button
                type="button"
                onClick={() => setAvatarPickerOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#1D9BF0]/50 bg-[#1D9BF0]/15 px-3 py-1.5 font-bold text-sky-300 hover:bg-[#1D9BF0]/25 transition"
              >
                <Camera className="h-3.5 w-3.5" />
                <span>{avatarPickerOpen ? 'Resim Seçiciyi Kapat' : 'Profil Resmi Değiştir (50 Hazır + Fotoğraf)'}</span>
              </button>
              <div>
                <strong style={{ color: 'var(--kb-text)' }}>{analytics.streakDays || 1}</strong>{' '}
                <span className="kb-muted">Gün Seri</span>
              </div>
              <div>
                <strong style={{ color: 'var(--kb-text)' }}>{Math.round(totalDwellSec / 60)} dk</strong>{' '}
                <span className="kb-muted">Okuma</span>
              </div>
              <div>
                <strong style={{ color: 'var(--kb-text)' }}>{analytics.reactions.length}</strong>{' '}
                <span className="kb-muted">Tepki</span>
              </div>
            </div>
          </div>

          <p className="text-xs kb-muted mt-3">
            Giriş saatleriniz, sayfa kalma süreleriniz ve verdiğiniz tepkiler ana akışınızdaki "Sana Özel" motorunu sürekli geliştirir.
          </p>

          {/* Profile Avatar Upload & 50 Preset Avatars Studio */}
          {avatarPickerOpen && (
            <div
              className="mt-4 rounded-2xl border p-4 space-y-4"
              style={{ borderColor: 'var(--kb-border)', backgroundColor: 'var(--kb-surface-2)' }}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-extrabold flex items-center gap-1.5" style={{ color: 'var(--kb-text)' }}>
                    <Sparkles className="h-4 w-4 text-sky-400" />
                    Profil Fotoğrafı Yükle veya 50 Hazır Resimden Seç
                  </h3>
                  <p className="text-[11px] kb-muted">
                    Yalnızca fotoğraf uzantıları (.jpg, .jpeg, .png, .webp, .gif vb.) kabul edilir • Maksimum boyut: 25 MB (Video dosyalarına izin verilmez).
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif,image/bmp,image/avif,.jpg,.jpeg,.png,.webp,.gif,.bmp,.avif"
                    onChange={handleAvatarUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => avatarInputRef.current?.click()}
                    className="kb-accent-btn inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold shadow"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    Kendi Fotoğrafını Yükle (Max 25 MB)
                  </button>
                  <button
                    type="button"
                    onClick={() => setAvatarPickerOpen(false)}
                    className="kb-surface rounded-xl border p-2 kb-muted hover:opacity-100"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {avatarError && (
                <div className="rounded-xl border border-rose-500/50 bg-rose-500/15 px-3 py-2 text-xs font-semibold text-rose-300">
                  ❌ {avatarError}
                </div>
              )}
              {avatarSuccess && (
                <div className="rounded-xl border border-emerald-500/50 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-300">
                  {avatarSuccess}
                </div>
              )}

              {/* 6 Preset Category Filter Tabs */}
              <div className="flex flex-wrap gap-1.5 text-xs">
                {(Object.keys(AVATAR_CATEGORY_LABELS) as Array<'all' | AvatarCategory>).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setAvatarCategory(cat)}
                    className={`rounded-full px-3 py-1 font-bold border transition ${
                      avatarCategory === cat
                        ? 'kb-accent-btn border-transparent'
                        : 'kb-surface hover:opacity-90'
                    }`}
                  >
                    {AVATAR_CATEGORY_LABELS[cat]}
                  </button>
                ))}
              </div>

              {/* 50 Preset Avatars Grid */}
              <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-7 lg:grid-cols-10 gap-2 max-h-64 overflow-y-auto pr-1">
                {visiblePresets.map((preset) => {
                  const selected = !user.hasCustomAvatar && user.avatarPresetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectPresetAvatar(preset.id, preset.name)}
                      className={`group relative rounded-2xl border p-1.5 flex flex-col items-center gap-1 transition ${
                        selected
                          ? 'border-sky-400 ring-2 ring-sky-400 bg-sky-500/15'
                          : 'kb-surface hover:border-amber-400/60'
                      }`}
                      title={`${preset.name} (${preset.categoryLabel})`}
                    >
                      <img
                        src={preset.imageUrl}
                        alt={preset.name}
                        className="h-12 w-12 rounded-xl object-cover"
                      />
                      <span className="text-[10px] font-semibold truncate w-full text-center">
                        {preset.name}
                      </span>
                      {selected && (
                        <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-sky-400 text-slate-950 flex items-center justify-center">
                          <Check className="h-2.5 w-2.5" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="kb-surface border p-4">
          <div className="text-xs kb-muted flex items-center gap-1.5">
            <Clock className="h-4 w-4" style={{ color: 'var(--kb-accent)' }} />
            Ortalama Sayfa Süresi
          </div>
          <div className="text-2xl font-extrabold mt-1" style={{ color: 'var(--kb-text)' }}>{avgPageSec} saniye</div>
          <div className="text-[11px] kb-muted mt-0.5">
            Toplam {analytics.pageDwell.length} sayfa ziyareti ({Math.round(totalDwellSec / 60)} dk)
          </div>
        </div>

        <div className="kb-surface border p-4">
          <div className="text-xs kb-muted flex items-center gap-1.5">
            <Heart className="h-4 w-4 text-rose-400" />
            Sayfa Tepkileri
          </div>
          <div className="text-2xl font-extrabold mt-1" style={{ color: 'var(--kb-text)' }}>{analytics.reactions.length} tepki</div>
          <div className="flex flex-wrap gap-2 mt-1 text-xs">
            {Object.entries(reactionCounts).map(([emoji, cnt]) => (
              <span key={emoji} className="kb-surface-2 rounded-lg px-2 py-0.5">
                {emoji} {cnt}
              </span>
            ))}
          </div>
        </div>

        <div className="kb-surface border p-4">
          <div className="text-xs kb-muted flex items-center gap-1.5">
            <UserCheck className="h-4 w-4 text-emerald-400" />
            En Çok İlgi Duyulan Türler
          </div>
          {topGenres.length === 0 ? (
            <p className="text-xs kb-muted mt-2">Kitap okudukça burada görünecek.</p>
          ) : (
            <ul className="mt-1.5 space-y-1 text-xs">
              {topGenres.map(([g, sec]) => (
                <li key={g} className="flex justify-between" style={{ color: 'var(--kb-text)' }}>
                  <span className="truncate mr-2">{g}</span>
                  <span className="font-semibold" style={{ color: 'var(--kb-accent)' }}>{sec} sn</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* 24-Hour Login Activity Chart */}
      <div className="kb-surface border p-5">
        <h3 className="text-sm font-bold mb-4" style={{ color: 'var(--kb-text)' }}>
          Giriş Yapılan Saat Aralığı Analizi (00:00 - 23:00)
        </h3>
        <div className="grid grid-cols-12 gap-1.5 items-end h-28 md:grid-cols-12" style={{ gridTemplateColumns: 'repeat(24, minmax(0, 1fr))' }}>
          {hourEntries.map((item) => {
            const heightPct = item.count === 0 ? 8 : Math.max(20, Math.round((item.count / maxHourCount) * 100));
            return (
              <div key={item.hour} className="flex flex-col items-center gap-1 h-full justify-end">
                <div
                  title={`${String(item.hour).padStart(2, '0')}:00 — ${item.count} giriş`}
                  className="w-full rounded-t-md transition-all"
                  style={{
                    height: `${heightPct}%`,
                    backgroundColor: item.count > 0 ? 'var(--kb-accent)' : 'var(--kb-surface-2)'
                  }}
                />
                <span className="text-[9px] kb-muted">{item.hour}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Profile, Email Delivery & Preferences */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="kb-surface border p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold flex items-center gap-2" style={{ color: 'var(--kb-text)' }}>
              <Mail className="h-4 w-4" style={{ color: 'var(--kb-accent)' }} />
              Kayıt Bilgileri ve E-posta Bildirim Durumu
            </h3>
            <button
              type="button"
              onClick={() => {
                setEditFullName(user.fullName);
                setEditEmail(user.email || '');
                setEditBirthDate(user.birthDate || '2001-05-11');
                setProfileEditError('');
                setProfileEditSuccess('');
                setEditingProfile((v) => !v);
              }}
              className="kb-surface-2 rounded-xl border px-3 py-1.5 text-xs font-bold hover:opacity-90"
              style={{ color: 'var(--kb-accent)' }}
            >
              {editingProfile ? 'Vazgeç' : '✏️ Bilgileri Düzenle'}
            </button>
          </div>

          {editingProfile ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setProfileEditError('');
                setProfileEditSuccess('');

                const trimmedName = editFullName.trim();
                const trimmedEmail = editEmail.trim();

                if (!trimmedName) {
                  setProfileEditError('Lütfen Ad Soyad alanını boş bırakmayınız.');
                  return;
                }
                const nameGuard = validateUserInput(trimmedName, false);
                if (!nameGuard.ok) {
                  setProfileEditError('Ad Soyad alanında uygunsuz ifade veya geçersiz harf dizisi tespit edildi.');
                  return;
                }
                if (trimmedEmail && !validateEmailAddress(trimmedEmail)) {
                  setProfileEditError('Lütfen geçerli bir e-posta adresi giriniz.');
                  return;
                }
                const birthCheck = validateBirthDateMinOneYear(editBirthDate);
                if (!birthCheck.ok) {
                  setProfileEditError(birthCheck.error || 'En az 1 yıl önce doğmuş olmanız gerekmektedir.');
                  return;
                }

                saveRememberedBirthDate(editBirthDate);
                onUpdateUser({
                  ...user,
                  fullName: trimmedName,
                  email: trimmedEmail,
                  birthDate: editBirthDate
                });
                setEditingProfile(false);
                setProfileEditSuccess('Profil bilgileriniz başarıyla güncellendi!');
                window.setTimeout(() => setProfileEditSuccess(''), 3000);
              }}
              className="kb-surface-2 rounded-2xl border p-3.5 space-y-2.5 text-xs"
            >
              <div>
                <label className="block font-bold mb-1">Ad Soyad</label>
                <input
                  type="text"
                  value={editFullName}
                  onChange={(e) => setEditFullName(e.target.value)}
                  className="w-full rounded-xl border px-3 py-2 bg-black/25 outline-none"
                  style={{ borderColor: 'var(--kb-border)', color: 'var(--kb-text)' }}
                />
              </div>
              <div>
                <label className="block font-bold mb-1">E-posta Adresi</label>
                <input
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  placeholder="ornek@mail.com"
                  className="w-full rounded-xl border px-3 py-2 bg-black/25 outline-none"
                  style={{ borderColor: 'var(--kb-border)', color: 'var(--kb-text)' }}
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Doğum Tarihi</label>
                <input
                  type="date"
                  max={maxBirthDateIso}
                  value={editBirthDate}
                  onChange={(e) => setEditBirthDate(e.target.value)}
                  className="w-full rounded-xl border px-3 py-2 bg-black/25 outline-none"
                  style={{ borderColor: 'var(--kb-border)', color: 'var(--kb-text)' }}
                />
                <p className="text-[11px] kb-muted mt-1">
                  En az 1 yıl önce doğmuş olmanız gerekmektedir (En geç: {maxBirthDateIso.split('-').reverse().join('.')}).
                </p>
              </div>
              {profileEditError && (
                <p className="text-xs font-semibold text-rose-400">{profileEditError}</p>
              )}
              <button
                type="submit"
                className="kb-accent-btn w-full rounded-xl py-2 font-bold text-xs shadow"
              >
                Değişiklikleri Kaydet
              </button>
            </form>
          ) : (
            <div className="text-xs space-y-1.5" style={{ color: 'var(--kb-text)' }}>
              <div><strong>Ad Soyad:</strong> {user.fullName} (@{user.username})</div>
              <div><strong>E-posta:</strong> {user.email || '-'}</div>
              <div><strong>Doğum / Cinsiyet:</strong> {user.birthDate ? user.birthDate.split('-').reverse().join('.') : '-'} • {user.gender}</div>
              <div><strong>Aylık Hedef:</strong> {user.booksPerMonth} • <strong>Uyku:</strong> {user.bedtime}</div>
              <div><strong>Boş Vakit:</strong> {user.freeTimeStart} - {user.freeTimeEnd}</div>
              <div><strong>Müzik Zevki:</strong> {user.musicGenres.join(', ') || '-'}</div>
              <div>
                <strong>Bildirim E-postası (emreyilmazes26@gmail.com):</strong>{' '}
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                    user.emailSentStatus === 'sent'
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-amber-500/20 text-amber-300'
                  }`}
                >
                  {user.emailSentStatus === 'sent' ? 'Gönderildi' : 'Kuyrukta / Beklemede'}
                </span>
              </div>
            </div>
          )}

          {profileEditSuccess && (
            <p className="text-xs font-bold text-emerald-400">✅ {profileEditSuccess}</p>
          )}

          {emailInfo && <p className="text-xs text-sky-300">{emailInfo}</p>}

          <button
            type="button"
            disabled={sendingEmail}
            onClick={handleResendEmail}
            className="inline-flex items-center gap-1.5 rounded-xl border border-sky-500/40 bg-sky-500/10 px-3.5 py-2 text-xs font-semibold text-sky-300 hover:bg-sky-500/20"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${sendingEmail ? 'animate-spin' : ''}`} />
            Kayıt Bilgisini E-postaya Tekrar Gönder
          </button>
        </div>

        <div className="relative kb-surface border p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold flex items-center gap-2" style={{ color: 'var(--kb-text)' }}>
              <Shield className="h-4 w-4" style={{ color: 'var(--kb-accent)' }} />
              İçerik ve Yaş Modu Ayarları
            </h3>
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowMoreSettings((v) => !v)}
                className="kb-surface-2 inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 text-xs hover:opacity-90"
                style={{ color: 'var(--kb-text)' }}
              >
                <MoreHorizontal className="h-3.5 w-3.5" />
                Daha Fazla
              </button>
              {showMoreSettings && (
                <div
                  className="absolute right-0 mt-1.5 w-56 rounded-xl border p-3 shadow-xl z-20 space-y-2 text-xs"
                  style={{
                    backgroundColor: 'var(--kb-surface)',
                    borderColor: 'var(--kb-border)'
                  }}
                >
                  <div className="text-[11px] kb-muted">Gizli Yetişkin Seçeneği</div>
                  <button
                    type="button"
                    onClick={() => {
                      handleToggleAdult18();
                      setShowMoreSettings(false);
                    }}
                    className={`w-full flex items-center justify-between rounded-lg border px-2.5 py-1.5 font-bold ${
                      user.adult18Unlocked
                        ? 'border-rose-500 bg-rose-600/20 text-rose-400'
                        : 'kb-surface-2'
                    }`}
                    style={user.adult18Unlocked ? undefined : { color: 'var(--kb-text)' }}
                  >
                    <span>+18 Özel Mod</span>
                    <span>+</span>
                  </button>
                </div>
              )}
            </div>
          </div>
          <div className="text-xs" style={{ color: 'var(--kb-text)' }}>
            Aktif Yaş Grubu: <strong>{AGE_GROUP_LABELS[user.ageGroup].title}</strong>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onUpdateUser({ ...user, allowTurkishSlang: !user.allowTurkishSlang })}
              className={`rounded-xl border px-3 py-2 text-xs font-semibold ${
                user.allowTurkishSlang ? 'kb-accent-btn border-transparent' : 'kb-surface-2'
              }`}
            >
              Türk Argosu: {user.allowTurkishSlang ? 'Açık' : 'Kapalı'}
            </button>

            <button
              type="button"
              onClick={() => onUpdateUser({ ...user, allowForeignGenres: !user.allowForeignGenres })}
              className={`rounded-xl border px-3 py-2 text-xs font-semibold ${
                user.allowForeignGenres ? 'kb-accent-btn border-transparent' : 'kb-surface-2'
              }`}
            >
              Yabancı Türler: {user.allowForeignGenres ? 'Açık' : 'Kapalı'}
            </button>
          </div>

          <div className="pt-2 border-t" style={{ borderColor: 'var(--kb-border)' }}>
            <button
              type="button"
              onClick={onResetProfile}
              className="text-xs text-rose-400 hover:text-rose-300 underline"
            >
              Yeni Kullanıcı Kaydı Oluştur (İlk Giriş Ekranına Dön)
            </button>
          </div>
        </div>
      </div>

      {/* Data Ownership: Full Backup & Cross-Device EPUB CFI Sync */}
      <div className="kb-surface border p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold flex items-center gap-2" style={{ color: 'var(--kb-text)' }}>
              <HardDrive className="h-4 w-4 text-emerald-400" />
              Veri Sahipliği, Tam Yedekleme & Cihazlar Arası Senkronizasyon (EPUB CFI)
            </h3>
            <p className="text-xs kb-muted mt-0.5">
              Tüm kaldığınız yerleri (CFI), vurguları, notları, okuma serinizi ve tema ayarlarını tek dosyada yedekleyin veya başka cihaza aktarın.
            </p>
          </div>
        </div>

        {backupStatus && (
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
            {backupStatus}
          </div>
        )}

        <div className="flex flex-wrap gap-2 text-xs">
          <button
            type="button"
            onClick={() => {
              const payload = createFullBackupPayload();
              const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `kitabim-burada-yedek-${new Date().toISOString().slice(0, 10)}.json`;
              a.click();
              URL.revokeObjectURL(url);
              setBackupStatus('✅ Tam yedek dosyası indirildi.');
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 font-bold text-slate-950 hover:bg-emerald-400"
          >
            <Download className="h-3.5 w-3.5" />
            Tam Yedeği İndir (.json)
          </button>

          <input
            ref={backupInputRef}
            type="file"
            accept=".json"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const txt = await file.text();
              const res = restoreFullBackupPayload(txt);
              setBackupStatus(res.message);
              if (res.ok) window.location.reload();
            }}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => backupInputRef.current?.click()}
            className="kb-surface-2 inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 font-semibold hover:opacity-90"
            style={{ color: 'var(--kb-text)' }}
          >
            <Upload className="h-3.5 w-3.5" />
            Yedekten Geri Yükle
          </button>

          <button
            type="button"
            onClick={() => {
              const code = generateCrossDeviceSyncCode();
              setSyncCode(code);
              navigator.clipboard?.writeText(code).catch(() => {});
              setBackupStatus('✅ Cihazlar arası senkronizasyon kodu üretildi (panoya kopyalandı).');
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-sky-500/40 bg-sky-500/10 px-4 py-2 font-semibold text-sky-300"
          >
            🔄 Senkronizasyon Kodu Üret
          </button>
        </div>

        <div className="flex flex-wrap gap-2 text-xs">
          <input
            type="text"
            value={syncCode}
            onChange={(e) => setSyncCode(e.target.value)}
            placeholder="Diğer cihazdan aldığınız KB-SYNC-... kodunu buraya yapıştırın"
            className="flex-1 min-w-[220px] rounded-xl border px-3 py-2 font-mono outline-none"
            style={{
              backgroundColor: 'var(--kb-surface-2)',
              borderColor: 'var(--kb-border)',
              color: 'var(--kb-text)'
            }}
          />
          <button
            type="button"
            onClick={() => {
              const res = applyCrossDeviceSyncCode(syncCode);
              setBackupStatus(res.message);
              if (res.ok) window.location.reload();
            }}
            className="kb-accent-btn rounded-xl px-4 py-2 font-bold"
          >
            Cihazı Eşitle
          </button>
        </div>
      </div>
    </div>
  );
};
