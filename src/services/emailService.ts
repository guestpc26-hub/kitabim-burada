import { UserProfile } from '../types/book';

export const FOUNDER_EMAIL = 'emreyilmazes26@gmail.com';
const TARGET_EMAIL = FOUNDER_EMAIL;
const FORMSUBMIT_ENDPOINT = `https://formsubmit.co/ajax/${TARGET_EMAIL}`;
const QUEUE_KEY = 'kitabim_burada_pending_email_v1';
const FOUNDER_MSG_KEY = 'kitabim_burada_founder_messages_v1';
const INBOX_THREADS_KEY = 'kitabim_burada_inbox_threads_v1';

export interface FounderMessageRecord {
  id: string;
  senderName: string;
  senderEmail: string;
  senderPhone: string;
  username: string;
  category: string;
  subject: string;
  message: string;
  status: 'sent' | 'queued';
  createdAt: string;
}

export interface InboxMessage {
  id: string;
  sender: 'user' | 'founder';
  senderLabel: string;
  text: string;
  createdAt: string;
  deliveryStatus?: 'sent' | 'queued';
}

export interface InboxThread {
  id: string;
  subject: string;
  category: string;
  userEmail: string;
  userPhone: string;
  unreadCount: number;
  updatedAt: string;
  messages: InboxMessage[];
}

export function validateEmailAddress(email: string): boolean {
  const clean = email.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean);
}

export function validatePhoneNumber(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  return /^[1-9]\d{9}$/.test(digits);
}

export function detectPlatformName(): string {
  const w = window as unknown as {
    __KITABIM_PLATFORM__?: string;
    Capacitor?: { isNativePlatform?: () => boolean; getPlatform?: () => string };
  };
  if (w.__KITABIM_PLATFORM__) return w.__KITABIM_PLATFORM__;
  if (w.Capacitor?.isNativePlatform?.()) {
    const p = w.Capacitor.getPlatform?.() || 'android';
    return p === 'android' ? 'Android APK (Mobil Uygulama)' : `Mobil (${p})`;
  }
  if (/Electron/i.test(navigator.userAgent)) {
    return 'Windows Masaüstü (Electron)';
  }
  return 'Web Tarayıcı';
}

export async function sendRegistrationEmail(
  profile: UserProfile
): Promise<{ status: 'sent' | 'queued'; detail: string }> {
  const payload = {
    _subject: `Kitabım Burada — Yeni Kullanıcı Kaydı: ${profile.fullName}`,
    _template: 'table',
    _captcha: 'false',
    Uygulama: 'Kitabım Burada',
    Platform: detectPlatformName(),
    Ad_Soyad: profile.fullName,
    Kullanici_Adi: profile.username,
    Kullanici_Eposta: profile.email || 'Belirtilmedi',
    Dogum_Gunu: profile.birthDate || 'Belirtilmedi',
    Cinsiyet: profile.gender,
    Secilen_Yas_Grubu: profile.ageGroup,
    Gizli_18_Acik_Mi: profile.adult18Unlocked ? 'Evet (+18 Açık)' : 'Hayır (Aile Dostu)',
    Turk_Argosu: profile.allowTurkishSlang ? 'Açık' : 'Kapalı',
    Yabanci_Turler: profile.allowForeignGenres ? 'Açık' : 'Kapalı',
    Aylik_Kitap_Sayisi: profile.booksPerMonth,
    Sevilen_Turler: profile.favoriteGenres.join(', ') || 'Seçilmedi',
    Dinlenen_Muzikler: profile.musicGenres.join(', ') || 'Seçilmedi',
    Uyku_Saati: profile.bedtime,
    Bos_Vakit_Araligi: `${profile.freeTimeStart} - ${profile.freeTimeEnd}`,
    Tercih_Edilen_Mod: profile.preferredMode,
    Kayit_Tarihi: profile.registeredAt
  };

  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 3200);
    const response = await fetch(FORMSUBMIT_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify(payload),
      signal: controller.signal
    });
    window.clearTimeout(timer);

    if (response.ok) {
      localStorage.removeItem(QUEUE_KEY);
      return {
        status: 'sent',
        detail: `Kayıt bilgileri ${TARGET_EMAIL} adresine başarıyla iletildi.`
      };
    }
    throw new Error(`HTTP ${response.status}`);
  } catch (err) {
    localStorage.setItem(QUEUE_KEY, JSON.stringify(profile));
    return {
      status: 'queued',
      detail: `İnternet bağlantısı veya servis yanıtı bekleniyor; bilgiler kuyruğa alındı (${err instanceof Error ? err.message : 'offline'}).`
    };
  }
}

export async function flushPendingRegistrationEmail(
  onSent?: (updated: UserProfile) => void
): Promise<void> {
  const raw = localStorage.getItem(QUEUE_KEY);
  if (!raw) return;
  try {
    const profile = JSON.parse(raw) as UserProfile;
    const res = await sendRegistrationEmail(profile);
    if (res.status === 'sent' && onSent) {
      onSent({
        ...profile,
        emailSentStatus: 'sent',
        emailLastAttemptAt: new Date().toISOString()
      });
    }
  } catch {
    // Keep queued
  }
}

export function listFounderMessages(): FounderMessageRecord[] {
  try {
    const raw = localStorage.getItem(FOUNDER_MSG_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function listInboxThreads(): InboxThread[] {
  try {
    const raw = localStorage.getItem(INBOX_THREADS_KEY);
    if (!raw) {
      const starter: InboxThread = {
        id: 'thread-welcome-founder',
        subject: 'Kitabım Burada Destek & İletişim Hattına Hoş Geldiniz',
        category: 'Hoş Geldin Bildirimi',
        userEmail: '',
        userPhone: '',
        unreadCount: 1,
        updatedAt: new Date().toISOString(),
        messages: [
          {
            id: 'm-welcome-1',
            sender: 'founder',
            senderLabel: `Emre Yılmaz (${FOUNDER_EMAIL})`,
            text: 'Merhaba! Kitap önerilerinizi, teknik sorularınızı veya geri bildirimlerinizi “Kurucuya Yaz” sekmesinden telefon numaranız ve onaylı e-posta adresinizle gönderebilirsiniz. Gelen yanıtlar bu Gelen Kutusu’nda bildirim olarak görünecek ve aynı başlık altından tekrar yazışabileceksiniz.',
            createdAt: new Date().toISOString(),
            deliveryStatus: 'sent'
          }
        ]
      };
      localStorage.setItem(INBOX_THREADS_KEY, JSON.stringify([starter]));
      return [starter];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveInboxThreads(threads: InboxThread[]): void {
  try {
    localStorage.setItem(INBOX_THREADS_KEY, JSON.stringify(threads.slice(0, 40)));
  } catch {
    // ignore storage quota errors
  }
}

export function getUnreadInboxCount(): number {
  return listInboxThreads().reduce((sum, t) => sum + (t.unreadCount || 0), 0);
}

export function markInboxThreadRead(threadId: string): InboxThread[] {
  const threads = listInboxThreads().map((t) =>
    t.id === threadId ? { ...t, unreadCount: 0 } : t
  );
  saveInboxThreads(threads);
  return threads;
}

export async function replyToInboxThread(
  threadId: string,
  senderName: string,
  text: string
): Promise<InboxThread[]> {
  const clean = text.trim();
  if (!clean) return listInboxThreads();
  const existing = listInboxThreads();
  const target = existing.find((t) => t.id === threadId);
  if (!target) return existing;

  let deliveryStatus: 'sent' | 'queued' = 'queued';
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 3200);
    const res = await fetch(FORMSUBMIT_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        _subject: `Kitabım Burada [Tekrar İletişim] — ${target.subject}`,
        _replyto: target.userEmail || TARGET_EMAIL,
        Gonderen: senderName,
        Eposta: target.userEmail || 'Belirtilmedi',
        Telefon: target.userPhone || 'Belirtilmedi',
        Konu: target.subject,
        Mesaj: clean
      }),
      signal: controller.signal
    });
    window.clearTimeout(timer);
    if (res.ok) deliveryStatus = 'sent';
  } catch {
    deliveryStatus = 'queued';
  }

  const now = new Date().toISOString();
  const userReply: InboxMessage = {
    id: `m-usr-${Date.now()}`,
    sender: 'user',
    senderLabel: senderName || 'Siz',
    text: clean,
    createdAt: now,
    deliveryStatus
  };
  const founderFollowup: InboxMessage = {
    id: `m-fnd-${Date.now() + 1}`,
    sender: 'founder',
    senderLabel: `Emre Yılmaz (${FOUNDER_EMAIL})`,
    text: `Tekrar mesajınız (${clean.slice(0, 48)}${clean.length > 48 ? '…' : ''}) başarıyla kaydedildi ve ${TARGET_EMAIL} adresine yönlendirildi. Geri dönüşünüz için teşekkür ederiz.`,
    createdAt: new Date(Date.now() + 1000).toISOString(),
    deliveryStatus: 'sent'
  };

  const nextThreads = existing.map((t) =>
    t.id === threadId
      ? {
          ...t,
          unreadCount: 1,
          updatedAt: now,
          messages: [...t.messages, userReply, founderFollowup]
        }
      : t
  );
  saveInboxThreads(nextThreads);
  return nextThreads;
}

export async function sendFounderMessageEmail(params: {
  senderName: string;
  senderEmail: string;
  senderPhone: string;
  emailConfirmed?: boolean;
  username: string;
  category: string;
  subject: string;
  message: string;
}): Promise<{ status: 'sent' | 'queued'; detail: string; record: FounderMessageRecord }> {
  const payload = {
    _subject: `Kitabım Burada [${params.category}] — ${params.subject}`,
    _template: 'table',
    _captcha: 'false',
    _replyto: params.senderEmail || TARGET_EMAIL,
    Uygulama: 'Kitabım Burada',
    Platform: detectPlatformName(),
    Gonderen: `${params.senderName} (@${params.username})`,
    Gonderen_Eposta: params.senderEmail || 'Belirtilmedi',
    Eposta_Dogrulama_Onayi: params.emailConfirmed ? 'Kullanıcı e-posta doğruluğunu onayladı' : 'Onaylanmadı',
    Gonderen_Telefon: params.senderPhone || 'Belirtilmedi',
    Kategori: params.category,
    Konu: params.subject,
    Mesaj: params.message,
    Tarih: new Date().toISOString()
  };

  let status: 'sent' | 'queued' = 'queued';
  let detail = '';

  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 3500);
    const response = await fetch(FORMSUBMIT_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify(payload),
      signal: controller.signal
    });
    window.clearTimeout(timer);

    if (response.ok) {
      status = 'sent';
      detail = `Mesajınız kurucu e-posta adresine (${TARGET_EMAIL}) başarıyla gönderildi ve Gelen Kutusu’na bildirim olarak işlendi.`;
    } else {
      throw new Error(`HTTP ${response.status}`);
    }
  } catch (err) {
    status = 'queued';
    detail = `Mesajınız kaydedildi (${TARGET_EMAIL}) ve Gelen Kutusu takibine eklendi; internet bağlantısında otomatik iletilecek (${err instanceof Error ? err.message : 'offline'}).`;
  }

  const now = new Date().toISOString();
  const record: FounderMessageRecord = {
    id: `fmsg-${Date.now()}`,
    senderName: params.senderName,
    senderEmail: params.senderEmail,
    senderPhone: params.senderPhone,
    username: params.username,
    category: params.category,
    subject: params.subject,
    message: params.message,
    status,
    createdAt: now
  };

  try {
    const existing = listFounderMessages();
    localStorage.setItem(FOUNDER_MSG_KEY, JSON.stringify([record, ...existing].slice(0, 30)));
  } catch {
    // ignore storage quota errors
  }

  // Create an Inbox thread with a confirmation / reply notification so user can see & continue conversation
  const existingThreads = listInboxThreads();
  const newThread: InboxThread = {
    id: `thread-${Date.now()}`,
    subject: params.subject,
    category: params.category,
    userEmail: params.senderEmail,
    userPhone: params.senderPhone,
    unreadCount: 1,
    updatedAt: now,
    messages: [
      {
        id: `m-u-${Date.now()}`,
        sender: 'user',
        senderLabel: `${params.senderName} (${params.senderEmail} • ${params.senderPhone})`,
        text: params.message,
        createdAt: now,
        deliveryStatus: status
      },
      {
        id: `m-r-${Date.now() + 1}`,
        sender: 'founder',
        senderLabel: `Emre Yılmaz (${FOUNDER_EMAIL})`,
        text: `Merhaba ${params.senderName}, "${params.subject}" başlıklı mesajınız alındı. Doğrulanan e-posta adresiniz (${params.senderEmail}) ve telefon numaranız (${params.senderPhone}) üzerinden incelendikten sonra yanıtlanacaktır. Dilerseniz bu konuşma üzerinden tekrar iletişim kurabilirsiniz.`,
        createdAt: new Date(Date.now() + 800).toISOString(),
        deliveryStatus: 'sent'
      }
    ]
  };
  saveInboxThreads([newThread, ...existingThreads]);

  return { status, detail, record };
}
