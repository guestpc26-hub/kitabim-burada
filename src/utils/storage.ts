import { ALL_SUBGENRES, AnalyticsStore, UserProfile } from '../types/book';

const USER_KEY = 'kitabim_burada_user_v1';
const ACCOUNTS_KEY = 'kitabim_burada_accounts_v1';
const USER_DB_RESET_KEY = 'kitabim_burada_db_reset_admin_only_v1';
const ANALYTICS_KEY = 'kitabim_burada_analytics_v1';
const BIRTH_DATE_KEY = 'kitabim_burada_remembered_birthdate_v1';
export const DEFAULT_BIRTH_DATE = '2001-05-11';
export const DEFAULT_FOREIGN_ENABLED = false;

export interface StoredAccount {
  username: string;
  password: string;
  isAdmin: boolean;
  profile: UserProfile;
}

export function createDefaultAdminAccount(): StoredAccount {
  const now = new Date().toISOString();
  return {
    username: 'Yönetici',
    password: 'Emre1010',
    isAdmin: true,
    profile: {
      fullName: 'Emre Yılmaz',
      username: 'Yönetici',
      email: 'emreyilmazes26@gmail.com',
      birthDate: DEFAULT_BIRTH_DATE,
      gender: 'Erkek',
      ageGroup: '18+',
      adult18Unlocked: false,
      allowTurkishSlang: false,
      allowForeignGenres: false,
      enableForeignContent: false,
      favoriteGenres: ['Roman - Aşk', 'Roman - Fantastik', 'Teknoloji ve Yazılım'],
      booksPerMonth: '2-4 kitap',
      musicGenres: ['Türkçe Pop', 'Rap / Hip-Hop'],
      bedtime: '23:30',
      freeTimeStart: '19:00',
      freeTimeEnd: '22:30',
      preferredMode: 'ikisi',
      registeredAt: now,
      emailSentStatus: 'sent',
      emailLastAttemptAt: now
    }
  };
}

export function ensureAdminOnlyDatabaseReset(): void {
  try {
    if (localStorage.getItem(USER_DB_RESET_KEY) === 'done') return;
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem('kitabim_burada_session_snapshot_v1');
    const adminOnly: StoredAccount[] = [createDefaultAdminAccount()];
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(adminOnly));
    localStorage.setItem(USER_DB_RESET_KEY, 'done');
  } catch {
    // ignore storage errors
  }
}

export function listStoredAccounts(): StoredAccount[] {
  ensureAdminOnlyDatabaseReset();
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return [createDefaultAdminAccount()];
    const parsed = JSON.parse(raw) as StoredAccount[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return [createDefaultAdminAccount()];
    }
    return parsed;
  } catch {
    return [createDefaultAdminAccount()];
  }
}

export function authenticateAccount(
  usernameInput: string,
  passwordInput: string
): StoredAccount | null {
  const targetUser = usernameInput.trim().toLocaleLowerCase('tr-TR');
  const targetPass = passwordInput.trim();
  if (!targetUser || !targetPass) return null;
  const accounts = listStoredAccounts();
  return (
    accounts.find(
      (acc) =>
        acc.username.trim().toLocaleLowerCase('tr-TR') === targetUser &&
        acc.password === targetPass
    ) || null
  );
}

export function registerAccount(profile: UserProfile, password = ''): void {
  const accounts = listStoredAccounts();
  const key = profile.username.trim().toLocaleLowerCase('tr-TR');
  const filtered = accounts.filter(
    (a) => a.username.trim().toLocaleLowerCase('tr-TR') !== key
  );
  filtered.push({
    username: profile.username.trim(),
    password: password.trim() || '1234',
    isAdmin: false,
    profile
  });
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(filtered));
  } catch {
    // ignore
  }
}

export function loadRememberedBirthDate(): string {
  try {
    const raw = localStorage.getItem(BIRTH_DATE_KEY);
    return raw && /^\d{4}-\d{2}-\d{2}$/.test(raw) ? raw : DEFAULT_BIRTH_DATE;
  } catch {
    return DEFAULT_BIRTH_DATE;
  }
}

export function saveRememberedBirthDate(birthDate: string): void {
  if (/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) {
    localStorage.setItem(BIRTH_DATE_KEY, birthDate);
  }
}

export function getMaxBirthDateIso(now: Date = new Date()): string {
  const maxDate = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
  const y = maxDate.getFullYear();
  const m = String(maxDate.getMonth() + 1).padStart(2, '0');
  const d = String(maxDate.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function validateBirthDateMinOneYear(
  birthDate: string,
  now: Date = new Date()
): { ok: boolean; maxAllowedIso: string; error?: string } {
  const maxAllowedIso = getMaxBirthDateIso(now);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) {
    return {
      ok: false,
      maxAllowedIso,
      error: 'Lütfen geçerli bir doğum tarihi seçiniz.'
    };
  }
  if (birthDate > maxAllowedIso) {
    return {
      ok: false,
      maxAllowedIso,
      error: `En az 1 yıl önce doğmuş olmanız gerekmektedir (En geç seçilebilir tarih: ${maxAllowedIso
        .split('-')
        .reverse()
        .join('.')}).`
    };
  }
  return { ok: true, maxAllowedIso };
}

export function loadUserProfile(): UserProfile | null {
  ensureAdminOnlyDatabaseReset();
  try {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as UserProfile;
    const validSet = new Set<string>(ALL_SUBGENRES);
    const cleanedGenres = Array.isArray(parsed.favoriteGenres)
      ? parsed.favoriteGenres.filter((g) => validSet.has(g))
      : [];
    const enableForeignContent =
      parsed.enableForeignContent !== undefined
        ? Boolean(parsed.enableForeignContent)
        : DEFAULT_FOREIGN_ENABLED;
    return {
      ...parsed,
      enableForeignContent,
      allowForeignGenres: enableForeignContent,
      favoriteGenres: cleanedGenres.length > 0 ? cleanedGenres : ['Roman - Aşk']
    };
  } catch {
    return null;
  }
}

export function saveUserProfile(user: UserProfile): void {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearUserProfile(): void {
  localStorage.removeItem(USER_KEY);
}

export function createEmptyAnalytics(): AnalyticsStore {
  return {
    loginHours: {},
    pageDwell: [],
    reactions: [],
    readingProgress: {},
    shelves: {
      Favorilerim: [],
      'Sonra Okuyacaklarım': [],
      'Gece Okumaları': []
    },
    dailyMinutes: {},
    streakDays: 1,
    lastReadDate: new Date().toISOString().slice(0, 10)
  };
}

export function loadAnalytics(): AnalyticsStore {
  try {
    const raw = localStorage.getItem(ANALYTICS_KEY);
    if (!raw) return createEmptyAnalytics();
    return JSON.parse(raw) as AnalyticsStore;
  } catch {
    return createEmptyAnalytics();
  }
}

export function saveAnalytics(store: AnalyticsStore): void {
  // Keep recent 800 entries to prevent unbounded growth
  const trimmed: AnalyticsStore = {
    ...store,
    pageDwell: store.pageDwell.slice(-800),
    reactions: store.reactions.slice(-800)
  };
  localStorage.setItem(ANALYTICS_KEY, JSON.stringify(trimmed));
}

export function recordCurrentLoginHour(store: AnalyticsStore): AnalyticsStore {
  const hour = new Date().getHours();
  const next: AnalyticsStore = {
    ...store,
    loginHours: {
      ...store.loginHours,
      [hour]: (store.loginHours[hour] || 0) + 1
    }
  };
  saveAnalytics(next);
  return next;
}
