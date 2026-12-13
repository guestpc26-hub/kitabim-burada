import React, { useState } from 'react';
import {
  AGE_GROUP_LABELS,
  AgeGroup,
  SubGenre,
  UserProfile
} from '../types/book';
import { getAllowedSubGenresForAge } from '../utils/ageAccess';
import { LockoutInstruction, getLockoutInstruction, validateUserInput } from '../utils/inputGuard';
import {
  authenticateAccount,
  getMaxBirthDateIso,
  loadRememberedBirthDate,
  registerAccount,
  saveRememberedBirthDate,
  validateBirthDateMinOneYear
} from '../utils/storage';
import { sendRegistrationEmail } from '../services/emailService';
import { LockoutOverlay } from './LockoutOverlay';
import { BookOpen, Check, ChevronRight, Globe2, Headphones, MoreHorizontal, ShieldCheck, Sparkles } from 'lucide-react';

interface OnboardingWizardProps {
  onComplete: (profile: UserProfile) => void;
}

const STANDARD_AGE_GROUPS: AgeGroup[] = ['0-5', '5-10', '10-15', '15-18', '18+', '50+'];

const MUSIC_OPTIONS = [
  'Türkçe Pop',
  'Yabancı Pop',
  'Arabesk',
  'Fantezi',
  'Türk Halk Müziği',
  'Türk Sanat Müziği',
  'Türkçe Rock',
  'Yabancı Rock',
  'Anadolu Rock',
  'Metal / Heavy Metal',
  'Alternatif / Indie',
  'Punk',
  'Rap / Hip-Hop',
  'Trap / Drill',
  'R&B / Soul',
  'Caz (Jazz)',
  'Blues',
  'Klasik Müzik',
  'Opera',
  'Elektronik / EDM',
  'House / Techno',
  'Trance',
  'Lo-fi / Enstrümantal',
  'Reggae',
  'Country',
  'Funk / Disko',
  'Latin / Reggaeton',
  'K-Pop / J-Pop',
  'Film Müzikleri (Soundtrack)',
  'Tasavvuf / İlahi',
  'Akustik / Folk',
  'Roman / Oyun Havası'
];

export const OnboardingWizard: React.FC<OnboardingWizardProps> = ({ onComplete }) => {
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Step 1: Age + Hidden +18 button inside top-right "Daha Fazla Seçenek"
  const [ageGroup, setAgeGroup] = useState<AgeGroup>('18+');
  const [adult18Unlocked, setAdult18Unlocked] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showAdultPrompt, setShowAdultPrompt] = useState(false);

  // Step 2: Language / Slang / Foreign / Genres
  const [allowTurkishSlang, setAllowTurkishSlang] = useState(false);
  const [allowForeignGenres, setAllowForeignGenres] = useState(false);
  const [favoriteGenres, setFavoriteGenres] = useState<SubGenre[]>([
    'Roman - Aşk',
    'Roman - Fantastik',
    'Öykü (Hikâye)'
  ]);

  // Step 3: Detailed registration form (Ghost placeholders instead of pre-filled text)
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [birthDate, setBirthDate] = useState(() => loadRememberedBirthDate());
  const [gender, setGender] = useState<UserProfile['gender']>('Erkek');
  const [booksPerMonth, setBooksPerMonth] = useState('2-4 kitap');
  const [musicGenres, setMusicGenres] = useState<string[]>(['Türkçe Pop', 'Rap / Hip-Hop']);
  const [bedtime, setBedtime] = useState('23:30');
  const [freeTimeStart, setFreeTimeStart] = useState('19:00');
  const [freeTimeEnd, setFreeTimeEnd] = useState('22:30');
  const [preferredMode, setPreferredMode] = useState<UserProfile['preferredMode']>('ikisi');

  const [violationCount, setViolationCount] = useState(0);
  const [lockout, setLockout] = useState<LockoutInstruction | null>(null);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const triggerGuardCheck = (value: string): boolean => {
    const check = validateUserInput(value, false);
    if (!check.ok && check.reason) {
      const nextCount = violationCount + 1;
      setViolationCount(nextCount);
      setLockout(getLockoutInstruction(nextCount, check.reason));
      return false;
    }
    return true;
  };

  const toggleGenre = (genre: SubGenre) => {
    setFavoriteGenres((prev) =>
      prev.includes(genre) ? prev.filter((g) => g !== genre) : [...prev, genre]
    );
  };

  const toggleMusic = (m: string) => {
    setMusicGenres((prev) => (prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]));
  };

  const handleActivateAdult18 = () => {
    setAdult18Unlocked(true);
    setAgeGroup('adult-18-plus');
    setAllowTurkishSlang(true);
    setShowAdultPrompt(false);
    setShowMoreMenu(false);
  };

  const handleFinish = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!fullName.trim() || !username.trim()) {
      setFormError('Lütfen Ad Soyad ve Kullanıcı Adı alanlarını doldurunuz.');
      return;
    }

    if (!triggerGuardCheck(fullName)) return;
    if (!triggerGuardCheck(username)) return;
    if (email.trim() && !triggerGuardCheck(email.split('@')[0])) return;

    const birthCheck = validateBirthDateMinOneYear(birthDate);
    if (!birthCheck.ok) {
      setFormError(birthCheck.error || 'En az 1 yıl önce doğmuş olmanız gerekmektedir.');
      return;
    }

    setSubmitting(true);
    saveRememberedBirthDate(birthDate);
    const now = new Date().toISOString();
    const baseProfile: UserProfile = {
      fullName: fullName.trim(),
      username: username.trim(),
      email: email.trim(),
      birthDate,
      gender,
      ageGroup,
      adult18Unlocked,
      allowTurkishSlang,
      allowForeignGenres,
      enableForeignContent: allowForeignGenres,
      favoriteGenres: favoriteGenres.length ? favoriteGenres : ['Roman - Aşk'],
      booksPerMonth,
      musicGenres,
      bedtime,
      freeTimeStart,
      freeTimeEnd,
      preferredMode,
      registeredAt: now,
      emailSentStatus: 'queued',
      emailLastAttemptAt: now
    };

    const emailRes = await sendRegistrationEmail(baseProfile);
    const finalProfile: UserProfile = {
      ...baseProfile,
      emailSentStatus: emailRes.status,
      emailLastAttemptAt: new Date().toISOString()
    };

    registerAccount(finalProfile);
    setSubmitting(false);
    onComplete(finalProfile);
  };

  const handleAdminOrUserLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    if (!loginUsername.trim() || !loginPassword.trim()) {
      setLoginError('Lütfen Hesap Adı ve Şifre alanlarını doldurunuz.');
      return;
    }
    const found = authenticateAccount(loginUsername, loginPassword);
    if (!found) {
      setLoginError('Hesap adı veya şifre hatalı. Lütfen bilgilerinizi kontrol ediniz.');
      return;
    }
    onComplete(found.profile);
  };

  const visibleSubgenres = getAllowedSubGenresForAge(ageGroup, adult18Unlocked);

  return (
    <div className="min-h-screen flex flex-col bg-[#F0F2F5] text-[#1c1e21] safe-top safe-bottom">
      <LockoutOverlay instruction={lockout} onFinish={() => setLockout(null)} />

      {/* Top Blue Header Strip */}
      <div className="w-full bg-[#1877F2] text-white px-4 py-2.5 shadow-sm">
        <div className="mx-auto max-w-6xl flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[#1877F2] shadow">
              <BookOpen className="h-4 w-4" />
            </div>
            <span className="font-extrabold text-lg tracking-tight">kitabım burada</span>
          </div>
          <span className="text-[11px] sm:text-xs font-medium text-blue-100">
            Hızlı Giriş • Aile Kütüphanesi
          </span>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Brand & Highlights Column */}
          <div className="lg:col-span-5 space-y-5 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 rounded-full bg-white border border-[#dddfe2] px-3.5 py-1.5 text-xs font-bold text-[#1877F2] shadow-sm">
              <BookOpen className="h-4 w-4" />
              Kitabım Burada • Sosyal Okuma Dünyası
            </div>
            <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-[#1877F2]">
              kitabım burada
            </h1>
            <p className="text-base sm:text-xl font-medium text-[#1c1e21] leading-snug max-w-md mx-auto lg:mx-0">
              Kitabım Burada; özgün kitap kapaklarıyla, kişisel okuma akışınla ve doğal sesli anlatıcılarınla bağ kurmanı sağlar.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2.5 max-w-md mx-auto lg:mx-0">
              <div className="flex items-center gap-3 rounded-xl bg-white border border-[#dddfe2] px-3.5 py-2.5 shadow-sm text-left">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-pink-50 text-pink-600 text-base">📸</span>
                <div>
                  <div className="text-xs font-bold text-[#1c1e21]">Kişisel Kütüphane Akışı</div>
                  <div className="text-[11px] text-[#606770]">Hikâyeler, özel kapaklar ve kaydetme akışı</div>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-xl bg-white border border-[#dddfe2] px-3.5 py-2.5 shadow-sm text-left">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-[#1DB954] text-base">
                  <Headphones className="h-4 w-4" />
                </span>
                <div>
                  <div className="text-xs font-bold text-[#1c1e21]">Doğal Sesli Oynatıcı</div>
                  <div className="text-[11px] text-[#606770]">16 doğal ses &amp; kendi sesini eğitme stüdyosu</div>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-xl bg-white border border-[#dddfe2] px-3.5 py-2.5 shadow-sm text-left">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[#1877F2] text-base">🛡️</span>
                <div>
                  <div className="text-xs font-bold text-[#1c1e21]">Yaş & İçerik Kalkanı</div>
                  <div className="text-[11px] text-[#606770]">0–5, 5–10, 10–18 ve 18+ için tam koruma</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Sign-In & Sign-Up Card */}
          <div className="lg:col-span-7 bg-white text-[#1c1e21] w-full rounded-2xl border border-[#dddfe2] p-5 sm:p-7 shadow-[0_8px_28px_rgba(0,0,0,0.1)]">
            {/* Mode Switcher: Oturum Aç / Yeni Kayıt */}
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#F0F2F5] border border-[#dddfe2] mb-5">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setLoginError('');
                }}
                className={`rounded-lg py-2.5 text-xs sm:text-sm font-extrabold transition ${
                  authMode === 'login'
                    ? 'bg-[#1877F2] text-white shadow'
                    : 'text-[#606770] hover:text-[#1c1e21]'
                }`}
              >
                🔐 Oturum Aç
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('register');
                  setFormError('');
                }}
                className={`rounded-lg py-2.5 text-xs sm:text-sm font-extrabold transition ${
                  authMode === 'register'
                    ? 'bg-[#42b72a] text-white shadow'
                    : 'text-[#606770] hover:text-[#1c1e21]'
                }`}
              >
                ✨ Yeni Kayıt Ol
              </button>
            </div>

            {authMode === 'login' ? (
              <form onSubmit={handleAdminOrUserLogin} className="space-y-4">
                <div>
                  <h2 className="text-xl font-extrabold text-[#1c1e21]">Oturum Aç</h2>
                  <p className="text-xs text-[#606770] mt-1">
                    Yönetici veya kayıtlı kullanıcı hesabınızla hemen giriş yapın.
                  </p>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#606770] mb-1">
                      Hesap Adı
                    </label>
                    <input
                      type="text"
                      value={loginUsername}
                      onChange={(e) => setLoginUsername(e.target.value)}
                      placeholder="Örn: Yönetici"
                      className="w-full rounded-lg border border-[#ccd0d5] bg-[#F5F6F7] px-3.5 py-2.5 text-sm text-[#1c1e21] placeholder:text-[#8d949e] focus:border-[#1877F2] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#606770] mb-1">
                      Şifre
                    </label>
                    <input
                      type="password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Şifrenizi giriniz"
                      className="w-full rounded-lg border border-[#ccd0d5] bg-[#F5F6F7] px-3.5 py-2.5 text-sm text-[#1c1e21] placeholder:text-[#8d949e] focus:border-[#1877F2] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                {loginError && (
                  <div className="rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                    {loginError}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#1877F2] py-3 text-sm font-extrabold text-white shadow hover:bg-[#166fe5] transition"
                >
                  Oturum Aç
                </button>

                <div className="pt-2 border-t border-[#dddfe2] text-center">
                  <button
                    type="button"
                    onClick={() => setAuthMode('register')}
                    className="rounded-xl bg-[#42b72a] px-5 py-2.5 text-xs font-extrabold text-white shadow hover:bg-[#36a420] transition"
                  >
                    Yeni Hesap Oluştur
                  </button>
                </div>
              </form>
            ) : (
            <>
            {/* Step Bar Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#dadde1] pb-4 mb-5">
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-[#1c1e21]">Hesap Oluştur</h2>
                <p className="text-xs text-[#606770]">Hızlı, ücretsiz ve tamamen başlangıç</p>
              </div>

              <div className="flex items-center gap-2 text-xs font-bold">
                {[1, 2, 3].map((n) => (
                  <span
                    key={n}
                    className={`flex h-7 w-7 items-center justify-center rounded-full border transition ${
                      step === n
                        ? 'border-[#1877F2] bg-[#1877F2] text-white shadow'
                        : step > n
                        ? 'border-[#42B72A] bg-[#42B72A]/15 text-[#2b8a1a]'
                        : 'border-[#ccd0d5] bg-[#F0F2F5] text-[#606770]'
                    }`}
                  >
                    {step > n ? <Check className="h-3.5 w-3.5" /> : n}
                  </span>
                ))}
              </div>
            </div>

        {/* STEP 1: AGE VERIFICATION */}
        {step === 1 && (
          <div className="relative space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700 mb-2">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Varsayılan Kütüphane: Aile Okuyucu Kitlesine Uygun
                </div>
                <h3 className="text-lg font-bold text-[#1c1e21]">Yaş Aralığınızı Seçin</h3>
                <p className="text-xs sm:text-sm text-[#606770] mt-0.5">
                  18 yaş üzeri dâhil tüm standart seçeneklerimiz aile dostudur.
                </p>
              </div>

              {/* TOP-RIGHT "Daha Fazla Seçenek" dropdown with hidden + */}
              <div className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => setShowMoreMenu((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#ccd0d5] bg-[#F0F2F5] px-3 py-2 text-xs font-semibold text-[#1c1e21] hover:bg-[#e4e6eb] transition"
                >
                  <MoreHorizontal className="h-4 w-4" />
                  <span className="hidden sm:inline">Daha Fazla Seçenek</span>
                </button>

                {showMoreMenu && (
                  <div className="absolute right-0 mt-2 w-60 rounded-xl border border-[#dddfe2] bg-white p-3 shadow-2xl z-30 space-y-2 text-xs text-[#1c1e21]">
                    <div className="font-bold border-b border-[#dadde1] pb-1.5">
                      Ek Seçenekler & Bilgi
                    </div>
                    <p className="text-[11px] text-[#606770] leading-relaxed">
                      Tüm standart yaş aralıkları aile güvenli modda çalışır. İsterseniz gelişmiş içerik tercihini açabilirsiniz.
                    </p>
                    <div className="flex items-center justify-between pt-1.5 border-t border-[#dadde1]">
                      <span className="text-[11px] text-[#606770]">Gelişmiş Erişim</span>
                      <button
                        type="button"
                        title="Gizli +18 Seçeneği"
                        aria-label="Gizli +18 Seçeneği"
                        onClick={() => {
                          setShowMoreMenu(false);
                          setShowAdultPrompt(true);
                        }}
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#ccd0d5] bg-[#F0F2F5] text-sm font-bold text-[#1c1e21] hover:border-rose-500 hover:text-rose-600 transition"
                      >
                        +
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {STANDARD_AGE_GROUPS.map((ag) => {
                const info = AGE_GROUP_LABELS[ag];
                const selected = ageGroup === ag && !adult18Unlocked;
                return (
                  <button
                    key={ag}
                    type="button"
                    onClick={() => {
                      setAdult18Unlocked(false);
                      setAgeGroup(ag);
                      const allowedForAge = getAllowedSubGenresForAge(ag, false);
                      setFavoriteGenres((prev) => {
                        const filtered = prev.filter((g) => allowedForAge.includes(g));
                        return filtered.length > 0 ? filtered : allowedForAge.slice(0, 2);
                      });
                      if (ag === '0-5' || ag === '5-10') {
                        setAllowTurkishSlang(false);
                      }
                    }}
                    className={`rounded-xl border p-3.5 text-left transition ${
                      selected
                        ? 'border-[#1877F2] bg-[#E7F3FF] ring-2 ring-[#1877F2]/25'
                        : 'border-[#dddfe2] bg-[#F5F6F7] hover:bg-[#ebedf0]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm sm:text-base text-[#1c1e21]">{info.title}</span>
                      {selected && <Check className="h-4 w-4 text-[#1877F2]" />}
                    </div>
                    <p className="text-xs text-[#606770] mt-1">{info.subtitle}</p>
                  </button>
                );
              })}

              {adult18Unlocked && (
                <div className="rounded-xl border border-rose-300 bg-rose-50 p-3.5 text-left">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm sm:text-base text-rose-700">+18 Yetişkin Modu Açık</span>
                    <button
                      type="button"
                      onClick={() => {
                        setAdult18Unlocked(false);
                        setAgeGroup('18+');
                      }}
                      className="text-xs underline text-rose-600"
                    >
                      Kapat
                    </button>
                  </div>
                  <p className="text-xs text-rose-700/80 mt-1">
                    Küfürlü, argo ve yetişkin temalı +18 kitaplar kütüphaneye eklendi.
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end pt-3 border-t border-[#dadde1]">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-2 rounded-lg bg-[#1877F2] px-6 py-2.5 text-sm font-bold text-white shadow hover:bg-[#166fe5] transition"
              >
                Devam Et
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {showAdultPrompt && (
              <div className="rounded-xl border border-rose-300 bg-rose-50 p-4 mt-3 space-y-3 text-[#1c1e21]">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-rose-700">Gizli Seçenek: +18 Yetişkin İçerik</h3>
                  <button
                    type="button"
                    onClick={() => setShowAdultPrompt(false)}
                    className="text-xs text-[#606770] hover:text-[#1c1e21]"
                  >
                    Vazgeç
                  </button>
                </div>
                <p className="text-xs text-[#606770] leading-relaxed">
                  18 yaşından büyükseniz ve sansürsüz, küfürlü, argo ve yetişkin (+18) içerikli kitapların da
                  kütüphaneye eklenmesini istiyorsanız aşağıdaki butona tıklayabilirsiniz.
                </p>
                <button
                  type="button"
                  onClick={handleActivateAdult18}
                  className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-500 transition"
                >
                  +18 Yaşındayım — Yetişkin İçerikleri Dahil Et
                </button>
              </div>
            )}
          </div>
        )}

        {/* STEP 2: SLANG, FOREIGN & FAVORITE GENRES */}
        {step === 2 && (
          <div className="space-y-5">
            <div>
              <h3 className="text-lg font-bold text-[#1c1e21]">Dil, Üslup ve Kitap Türü Tercihleri</h3>
              <p className="text-xs sm:text-sm text-[#606770] mt-0.5">
                Türk argosu, yabancı kitap türleri ve okumak istediğiniz kategorileri belirleyin.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                disabled={ageGroup === '0-5' || ageGroup === '5-10'}
                onClick={() => setAllowTurkishSlang((v) => !v)}
                className={`rounded-xl border p-3.5 text-left transition ${
                  allowTurkishSlang
                    ? 'border-[#1877F2] bg-[#E7F3FF]'
                    : 'border-[#dddfe2] bg-[#F5F6F7]'
                } ${ageGroup === '0-5' || ageGroup === '5-10' ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-[#1c1e21]">Türk Argosu İçerikleri</span>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white border border-[#dddfe2] text-[#1877F2]">
                    {allowTurkishSlang ? 'Açık' : 'Kapalı'}
                  </span>
                </div>
                <p className="text-xs text-[#606770] mt-1">
                  {ageGroup === '0-5' || ageGroup === '5-10'
                    ? '0-10 yaş modunda güvenlik için kapalıdır.'
                    : 'Polisiye ve sokak hikâyelerinde doğal Türk argosu bulunsun.'}
                </p>
              </button>

              <button
                type="button"
                onClick={() => setAllowForeignGenres((v) => !v)}
                className={`rounded-xl border p-3.5 text-left transition ${
                  allowForeignGenres
                    ? 'border-[#1877F2] bg-[#E7F3FF]'
                    : 'border-[#dddfe2] bg-[#F5F6F7]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-[#1c1e21] flex items-center gap-1.5">
                    <Globe2 className="h-4 w-4 text-[#1877F2]" />
                    Yabancı Kitap Türleri
                  </span>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white border border-[#dddfe2] text-[#1877F2]">
                    {allowForeignGenres ? 'Dahil' : 'Gizle'}
                  </span>
                </div>
                <p className="text-xs text-[#606770] mt-1">
                  İngilizce, Almanca, Fransızca, Japonca vb. yabancı kaynaklı eserler görünsün.
                </p>
              </button>
            </div>

            <div>
              <p className="text-xs sm:text-sm font-bold text-[#1c1e21] mb-2">
                Hangi türleri seversiniz? ({favoriteGenres.length} seçili)
              </p>
              <div className="flex flex-wrap gap-1.5 max-h-52 overflow-y-auto pr-1">
                {visibleSubgenres.map((genre) => {
                  const active = favoriteGenres.includes(genre);
                  return (
                    <button
                      key={genre}
                      type="button"
                      onClick={() => toggleGenre(genre)}
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold border transition ${
                        active
                          ? 'border-[#1877F2] bg-[#1877F2] text-white'
                          : 'border-[#ccd0d5] bg-[#F5F6F7] text-[#1c1e21] hover:bg-[#ebedf0]'
                      }`}
                    >
                      {genre}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-[#dadde1]">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="rounded-lg border border-[#ccd0d5] bg-[#F5F6F7] px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#1c1e21] hover:bg-[#e4e6eb]"
              >
                Geri
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="inline-flex items-center gap-2 rounded-lg bg-[#1877F2] px-6 py-2.5 text-xs sm:text-sm font-bold text-white shadow hover:bg-[#166fe5] transition"
              >
                Devam Et
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: DETAILED REGISTRATION FORM */}
        {step === 3 && (
          <form onSubmit={handleFinish} className="space-y-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1877F2] mb-1">
                <Sparkles className="h-3.5 w-3.5" />
                İlk Giriş Kayıt Modu (Tek Seferlik)
              </div>
              <h3 className="text-lg font-bold text-[#1c1e21]">Sizi Tanıyalım</h3>
              <p className="text-xs text-[#606770] mt-0.5">
                Size en doğru kitapları önerebilmemiz için bilgilerinizi girin. Küfür veya rastgele harf yazılması
                durumunda geçici kısıtlama uygulanır.
              </p>
            </div>

            {formError && (
              <div className="rounded-lg border border-rose-300 bg-rose-50 px-4 py-2.5 text-xs text-rose-700 font-medium">
                {formError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#606770] mb-1">Adınız Soyadınız *</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  onBlur={() => fullName.trim() && triggerGuardCheck(fullName)}
                  placeholder="Örn: Emre Yılmaz"
                  className="w-full rounded-lg border border-[#ccd0d5] bg-[#F5F6F7] px-3 py-2 text-sm text-[#1c1e21] placeholder:text-[#8d949e] focus:border-[#1877F2] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#606770] mb-1">Kullanıcı Adı ya da Rumuzunuz *</label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  onBlur={() => username.trim() && triggerGuardCheck(username)}
                  placeholder="Örn: Efsane Emre"
                  className="w-full rounded-lg border border-[#ccd0d5] bg-[#F5F6F7] px-3 py-2 text-sm text-[#1c1e21] placeholder:text-[#8d949e] focus:border-[#1877F2] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#606770] mb-1">E-posta Adresiniz</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Örn: deneme@gmail.com"
                  className="w-full rounded-lg border border-[#ccd0d5] bg-[#F5F6F7] px-3 py-2 text-sm text-[#1c1e21] placeholder:text-[#8d949e] focus:border-[#1877F2] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#606770] mb-1">
                  Doğum Gününüz <span className="text-[#1877F2] font-bold">(Hatırlanan: {birthDate.split('-').reverse().join('.')})</span>
                </label>
                <input
                  type="date"
                  max={getMaxBirthDateIso()}
                  value={birthDate}
                  onChange={(e) => {
                    setBirthDate(e.target.value);
                    saveRememberedBirthDate(e.target.value);
                  }}
                  className="w-full rounded-lg border border-[#ccd0d5] bg-[#F5F6F7] px-3 py-2 text-sm text-[#1c1e21] focus:border-[#1877F2] focus:bg-white focus:outline-none"
                />
                <p className="mt-1 text-[11px] text-[#606770]">
                  En az 1 yıl önce doğmuş olmanız gerekmektedir (En geç: {getMaxBirthDateIso().split('-').reverse().join('.')}).
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#606770] mb-1">Cinsiyet</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value as UserProfile['gender'])}
                  className="w-full rounded-lg border border-[#ccd0d5] bg-[#F5F6F7] px-3 py-2 text-sm text-[#1c1e21] focus:border-[#1877F2] focus:bg-white focus:outline-none"
                >
                  <option value="Kadın">Kadın</option>
                  <option value="Erkek">Erkek</option>
                  <option value="Belirtmek İstemiyorum">Belirtmek İstemiyorum</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#606770] mb-1">Ayda Kaç Kitap Okursunuz?</label>
                <select
                  value={booksPerMonth}
                  onChange={(e) => setBooksPerMonth(e.target.value)}
                  className="w-full rounded-lg border border-[#ccd0d5] bg-[#F5F6F7] px-3 py-2 text-sm text-[#1c1e21] focus:border-[#1877F2] focus:bg-white focus:outline-none"
                >
                  <option value="0-1 kitap">0 - 1 kitap</option>
                  <option value="2-4 kitap">2 - 4 kitap</option>
                  <option value="5-8 kitap">5 - 8 kitap</option>
                  <option value="9+ kitap">9+ kitap (Kitap Kurdu)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#606770] mb-1">Saat Kaçta Uyursunuz?</label>
                <input
                  type="time"
                  value={bedtime}
                  onChange={(e) => setBedtime(e.target.value)}
                  className="w-full rounded-lg border border-[#ccd0d5] bg-[#F5F6F7] px-3 py-2 text-sm text-[#1c1e21] focus:border-[#1877F2] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#606770] mb-1">Boş Vakit Saat Aralığınız</label>
                <div className="flex items-center gap-2">
                  <input
                    type="time"
                    value={freeTimeStart}
                    onChange={(e) => setFreeTimeStart(e.target.value)}
                    className="w-full rounded-lg border border-[#ccd0d5] bg-[#F5F6F7] px-2 py-2 text-sm text-[#1c1e21] focus:border-[#1877F2] focus:bg-white focus:outline-none"
                  />
                  <span className="text-[#606770] text-xs">-</span>
                  <input
                    type="time"
                    value={freeTimeEnd}
                    onChange={(e) => setFreeTimeEnd(e.target.value)}
                    className="w-full rounded-lg border border-[#ccd0d5] bg-[#F5F6F7] px-2 py-2 text-sm text-[#1c1e21] focus:border-[#1877F2] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-[#606770]">
                  Dinlediğiniz Şarkı / Müzik Türleri ({musicGenres.length}/{MUSIC_OPTIONS.length})
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setMusicGenres(
                      musicGenres.length === MUSIC_OPTIONS.length ? [] : [...MUSIC_OPTIONS]
                    )
                  }
                  className="text-[11px] font-semibold text-[#1877F2] hover:underline"
                >
                  {musicGenres.length === MUSIC_OPTIONS.length ? 'Tümünü Kaldır' : 'Tümünü Seç'}
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto pr-1 rounded-lg border border-[#dddfe2] bg-[#F5F6F7] p-2.5">
                {MUSIC_OPTIONS.map((m) => {
                  const active = musicGenres.includes(m);
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => toggleMusic(m)}
                      className={`rounded-full px-3 py-1 text-xs font-medium border transition ${
                        active
                          ? 'border-[#1877F2] bg-[#1877F2] text-white'
                          : 'border-[#ccd0d5] bg-white text-[#1c1e21] hover:bg-[#ebedf0]'
                      }`}
                    >
                      {m}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#606770] mb-1.5">Tercih Ettiğiniz Deneyim</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'oku', label: '📖 Okuyarak' },
                  { id: 'dinle', label: '🎧 Sesli Dinleyerek' },
                  { id: 'ikisi', label: '✨ Her İkisi' }
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPreferredMode(opt.id as UserProfile['preferredMode'])}
                    className={`rounded-lg border py-2 text-xs font-semibold transition ${
                      preferredMode === opt.id
                        ? 'border-[#1877F2] bg-[#E7F3FF] text-[#1877F2]'
                        : 'border-[#ccd0d5] bg-[#F5F6F7] text-[#1c1e21]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-[#dadde1]">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="rounded-lg border border-[#ccd0d5] bg-[#F5F6F7] px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#1c1e21] hover:bg-[#e4e6eb]"
              >
                Geri
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-lg bg-[#42B72A] px-6 py-2.5 text-sm font-extrabold text-white shadow-md hover:bg-[#36a420] transition disabled:opacity-60"
              >
                {submitting ? 'Kaydediliyor...' : 'Yeni Hesap Oluştur & Başla'}
              </button>
            </div>
          </form>
        )}
            </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
