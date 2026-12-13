import React from 'react';
import { Book } from '../types/book';
import { resolveBookCoverArt } from '../data/coverArtResolver';

interface BookCoverArtProps {
  book: Book;
  variant?: 'card' | 'mini' | 'hero';
  className?: string;
}

type CoverThemeKind =
  | 'romance'
  | 'crime'
  | 'scifi'
  | 'fantasy'
  | 'history'
  | 'poetry'
  | 'biography'
  | 'science'
  | 'travel'
  | 'theater'
  | 'comic'
  | 'cinema'
  | 'ai'
  | 'religion'
  | 'education'
  | 'games'
  | 'kids';

function hashBookSeed(book: Book): number {
  const s = `${book.id}-${book.title}-${book.subGenre}`;
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function detectCoverKind(book: Book): CoverThemeKind {
  if (
    book.mainCategory === 'dini-eserler' ||
    book.subGenre === 'Dini Kitaplar & Maneviyat'
  ) {
    return 'religion';
  }
  if (
    book.mainCategory === 'egitim' ||
    book.subGenre === 'İlköğretim Ders & Okuma' ||
    book.subGenre === 'Ortaöğretim Ders & Okuma' ||
    book.subGenre === 'Lise Ders & Okuma' ||
    book.subGenre === 'Üniversite Ders & Akademik'
  ) {
    return 'education';
  }
  if (
    book.mainCategory === 'oyun-eglence' ||
    book.subGenre === 'Oyun & Etkileşimli Kitaplar' ||
    book.subGenre === 'Fıkra & Mizah Kitapları' ||
    book.subGenre === 'Bilmece & Zekâ Kitapları'
  ) {
    return 'games';
  }
  if (
    book.ageGroups.includes('0-5') ||
    book.ageGroups.includes('5-10') ||
    book.mainCategory === 'hedef-kitle' ||
    book.subGenre === 'Çocuk Kitapları'
  ) {
    return 'kids';
  }
  if (book.mainCategory === 'turk-film' || book.subGenre === 'Türk Filmi Romanı' || book.tvSeriesInfo?.mediaType === 'film') {
    return 'cinema';
  }
  if (book.isAiGenerated || book.mainCategory === 'yapay-zeka' || book.subGenre === 'Yapay Zeka Eseri') {
    return 'ai';
  }
  switch (book.subGenre) {
    case 'Roman - Aşk':
      return 'romance';
    case 'Roman - Polisiye':
    case 'Roman - Gerilim':
      return 'crime';
    case 'Roman - Bilim Kurgu':
      return 'scifi';
    case 'Roman - Fantastik':
    case 'Masal ve Fabl':
      return 'fantasy';
    case 'Roman - Tarihi':
    case 'Tarih ve Araştırma-İnceleme':
      return 'history';
    case 'Şiir':
      return 'poetry';
    case 'Biyografi ve Otobiyografi':
    case 'Anı (Hatırat)':
      return 'biography';
    case 'Bilim ve Felsefe':
    case 'Deneme':
    case 'Kişisel Gelişim ve Psikoloji':
      return 'science';
    case 'Gezi Yazısı (Seyahatname)':
      return 'travel';
    case 'Tiyatro (Oyun)':
      return 'theater';
    case 'Çizgi Roman ve Manga':
      return 'comic';
    case 'Teknoloji ve Yazılım':
    case 'Ekonomi ve Girişimcilik':
      return 'education';
    case 'Mitoloji ve Efsane':
      return 'fantasy';
    case 'Sanat, Müzik ve Mimari':
      return 'poetry';
    case 'Gastronomi ve Mutfak Kültürü':
    case 'Doğa ve Hayvanlar Alemi':
    case 'Spor, Sağlık ve Yaşam':
      return 'travel';
    default: {
      const t = `${book.title} ${book.tags.join(' ')}`.toLowerCase();
      if (t.includes('uzay') || t.includes('yıldız')) return 'scifi';
      if (t.includes('aşk') || t.includes('kalp')) return 'romance';
      if (t.includes('tarih') || t.includes('osman')) return 'history';
      if (t.includes('şiir')) return 'poetry';
      return 'fantasy';
    }
  }
}

export const BookCoverArt: React.FC<BookCoverArtProps> = ({
  book,
  variant = 'card',
  className = ''
}) => {
  const [imgFailed, setImgFailed] = React.useState(false);
  const kind = detectCoverKind(book);
  const seed = hashBookSeed(book);
  const [c1, c2] = book.coverPalette || ['#1e3a8a', '#3b82f6'];
  const starOffset = seed % 29;
  const uid = `cov-${seed.toString(36)}`;
  const resolvedArt = resolveBookCoverArt(book);

  React.useEffect(() => {
    setImgFailed(false);
  }, [resolvedArt.imageUrl]);

  const renderArtworkSvg = () => {
    switch (kind) {
      case 'cinema':
        return (
          <svg viewBox="0 0 240 300" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id={uid} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={c1} />
                <stop offset="100%" stopColor={c2} />
              </linearGradient>
              <radialGradient id={`${uid}-beam`} cx="50%" cy="18%" r="75%">
                <stop offset="0%" stopColor="#fde68a" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#000000" stopOpacity="0.1" />
              </radialGradient>
            </defs>
            <rect width="240" height="300" fill={`url(#${uid})`} />
            <polygon points="120,18 18,295 222,295" fill={`url(#${uid}-beam)`} />
            {/* Left & Right Filmstrip Perforations */}
            <rect x="0" y="0" width="22" height="300" fill="#09090b" fillOpacity="0.55" />
            <rect x="218" y="0" width="22" height="300" fill="#09090b" fillOpacity="0.55" />
            {Array.from({ length: 12 }, (_, k) => (
              <React.Fragment key={k}>
                <rect x="5" y={10 + k * 25} width="11" height="14" rx="2.5" fill="#ffffff" fillOpacity="0.32" />
                <rect x="224" y={10 + k * 25} width="11" height="14" rx="2.5" fill="#ffffff" fillOpacity="0.32" />
              </React.Fragment>
            ))}
            <circle cx="120" cy="118" r="52" fill="#000000" fillOpacity="0.28" stroke="#fbbf24" strokeOpacity="0.45" strokeWidth="1.5" />
            <circle cx="120" cy="118" r="40" stroke="#ffffff" strokeOpacity="0.22" strokeDasharray="5 4" fill="none" />
          </svg>
        );

      case 'romance':
        return (
          <svg viewBox="0 0 240 300" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id={uid} x1="0" y1="0" x2="0.8" y2="1">
                <stop offset="0%" stopColor={c1} />
                <stop offset="100%" stopColor={c2} />
              </linearGradient>
            </defs>
            <rect width="240" height="300" fill={`url(#${uid})`} />
            <circle cx="120" cy="116" r="56" fill="#fff1f2" fillOpacity="0.22" />
            <circle cx="120" cy="116" r="38" fill="#ffe4e6" fillOpacity="0.28" />
            {/* Shimmering bridge & water ripples */}
            <path d="M0 198 Q120 156 240 198 L240 300 L0 300 Z" fill="#000000" fillOpacity="0.24" />
            <path d="M25 225 Q120 218 215 225" stroke="#fecdd3" strokeOpacity="0.4" strokeWidth="2" fill="none" />
            <path d="M48 242 Q120 236 192 242" stroke="#fecdd3" strokeOpacity="0.3" strokeWidth="1.5" fill="none" />
            <path d="M120 144 C102 128 96 112 108 104 C115 99 120 107 120 107 C120 107 125 99 132 104 C144 112 138 128 120 144 Z" fill="#ffffff" fillOpacity="0.32" />
          </svg>
        );

      case 'crime':
        return (
          <svg viewBox="0 0 240 300" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id={uid} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#0f172a" />
                <stop offset="55%" stopColor={c1} />
                <stop offset="100%" stopColor={c2} />
              </linearGradient>
            </defs>
            <rect width="240" height="300" fill={`url(#${uid})`} />
            {/* Noir skyline silhouettes */}
            <rect x="18" y="150" width="32" height="150" fill="#020617" fillOpacity="0.65" />
            <rect x="56" y="128" width="40" height="172" fill="#020617" fillOpacity="0.72" />
            <rect x="150" y="138" width="36" height="162" fill="#020617" fillOpacity="0.68" />
            <rect x="192" y="162" width="30" height="138" fill="#020617" fillOpacity="0.6" />
            {/* Streetlamp cone of light */}
            <polygon points="120,58 55,280 185,280" fill="#fef08a" fillOpacity="0.16" />
            <circle cx="120" cy="118" r="34" fill="none" stroke="#fde047" strokeOpacity="0.5" strokeWidth="2" />
            <line x1="144" y1="142" x2="174" y2="172" stroke="#fde047" strokeOpacity="0.5" strokeWidth="4" strokeLinecap="round" />
          </svg>
        );

      case 'scifi':
        return (
          <svg viewBox="0 0 240 300" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id={uid} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#020617" />
                <stop offset="55%" stopColor={c1} />
                <stop offset="100%" stopColor={c2} />
              </linearGradient>
            </defs>
            <rect width="240" height="300" fill={`url(#${uid})`} />
            {Array.from({ length: 18 }, (_, i) => (
              <circle
                key={i}
                cx={(23 + i * 37 + starOffset * 7) % 225}
                cy={(17 + i * 43 + starOffset * 5) % 210}
                r={(i % 3) * 0.7 + 0.8}
                fill="#ffffff"
                fillOpacity="0.7"
              />
            ))}
            <circle cx="122" cy="118" r="42" fill="#38bdf8" fillOpacity="0.28" stroke="#bae6fd" strokeOpacity="0.4" />
            <ellipse cx="122" cy="118" rx="78" ry="18" transform="rotate(-18 122 118)" fill="none" stroke="#e0f2fe" strokeOpacity="0.48" strokeWidth="2" />
            <path d="M0 245 Q120 205 240 245 L240 300 L0 300 Z" fill="#020617" fillOpacity="0.5" />
          </svg>
        );

      case 'history':
        return (
          <svg viewBox="0 0 240 300" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id={uid} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={c1} />
                <stop offset="100%" stopColor={c2} />
              </linearGradient>
            </defs>
            <rect width="240" height="300" fill={`url(#${uid})`} />
            {/* Classical arch + compass rose */}
            <path d="M36 290 L36 120 A84 84 0 0 1 204 120 L204 290 Z" fill="#000000" fillOpacity="0.22" stroke="#fde68a" strokeOpacity="0.35" strokeWidth="1.5" />
            <circle cx="120" cy="120" r="46" fill="none" stroke="#fef3c7" strokeOpacity="0.4" strokeWidth="1.5" />
            <polygon points="120,66 130,108 174,120 130,132 120,174 110,132 66,120 110,108" fill="#fef3c7" fillOpacity="0.22" />
          </svg>
        );

      case 'poetry':
        return (
          <svg viewBox="0 0 240 300" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id={uid} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={c1} />
                <stop offset="100%" stopColor={c2} />
              </linearGradient>
            </defs>
            <rect width="240" height="300" fill={`url(#${uid})`} />
            {/* Crescent moon & gentle sea */}
            <circle cx="145" cy="88" r="32" fill="#fef9c3" fillOpacity="0.32" />
            <circle cx="158" cy="82" r="28" fill={c1} fillOpacity="0.65" />
            <path d="M62 84 Q70 76 78 84 Q86 76 94 84" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="1.8" fill="none" />
            <path d="M88 106 Q94 100 100 106 Q106 100 112 106" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="1.5" fill="none" />
            <path d="M0 212 Q60 198 120 212 T240 212 L240 300 L0 300 Z" fill="#000000" fillOpacity="0.24" />
          </svg>
        );

      case 'biography':
        return (
          <svg viewBox="0 0 240 300" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id={uid} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={c1} />
                <stop offset="100%" stopColor={c2} />
              </linearGradient>
            </defs>
            <rect width="240" height="300" fill={`url(#${uid})`} />
            <rect x="20" y="20" width="200" height="260" rx="14" fill="none" stroke="#fef3c7" strokeOpacity="0.38" strokeWidth="1.5" />
            <circle cx="120" cy="115" r="46" fill="#000000" fillOpacity="0.25" stroke="#fde68a" strokeOpacity="0.55" strokeWidth="2" />
            <circle cx="120" cy="100" r="14" fill="#fef3c7" fillOpacity="0.35" />
            <path d="M92 146 C94 126 146 126 148 146" fill="#fef3c7" fillOpacity="0.35" />
          </svg>
        );

      case 'science':
        return (
          <svg viewBox="0 0 240 300" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id={uid} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={c1} />
                <stop offset="100%" stopColor={c2} />
              </linearGradient>
            </defs>
            <rect width="240" height="300" fill={`url(#${uid})`} />
            <ellipse cx="120" cy="118" rx="68" ry="22" transform="rotate(30 120 118)" fill="none" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="1.8" />
            <ellipse cx="120" cy="118" rx="68" ry="22" transform="rotate(-30 120 118)" fill="none" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="1.8" />
            <ellipse cx="120" cy="118" rx="68" ry="22" transform="rotate(90 120 118)" fill="none" stroke="#ffffff" strokeOpacity="0.28" strokeWidth="1.5" />
            <circle cx="120" cy="118" r="10" fill="#fde047" fillOpacity="0.7" />
          </svg>
        );

      case 'travel':
        return (
          <svg viewBox="0 0 240 300" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id={uid} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={c2} />
                <stop offset="100%" stopColor={c1} />
              </linearGradient>
            </defs>
            <rect width="240" height="300" fill={`url(#${uid})`} />
            <circle cx="168" cy="72" r="24" fill="#fef08a" fillOpacity="0.5" />
            <polygon points="0,215 70,138 145,215" fill="#000000" fillOpacity="0.28" />
            <polygon points="82,225 162,126 240,225" fill="#000000" fillOpacity="0.38" />
            <path d="M0 218 L240 218 L240 300 L0 300 Z" fill="#000000" fillOpacity="0.32" />
          </svg>
        );

      case 'theater':
        return (
          <svg viewBox="0 0 240 300" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id={uid} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={c1} />
                <stop offset="100%" stopColor={c2} />
              </linearGradient>
            </defs>
            <rect width="240" height="300" fill={`url(#${uid})`} />
            {/* Velvet stage curtains */}
            <path d="M0 0 L72 0 Q48 150 16 285 L0 285 Z" fill="#000000" fillOpacity="0.38" />
            <path d="M240 0 L168 0 Q192 150 224 285 L240 285 Z" fill="#000000" fillOpacity="0.38" />
            <ellipse cx="120" cy="218" rx="76" ry="20" fill="#fde68a" fillOpacity="0.22" />
          </svg>
        );

      case 'comic':
        return (
          <svg viewBox="0 0 240 300" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id={uid} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={c1} />
                <stop offset="100%" stopColor={c2} />
              </linearGradient>
            </defs>
            <rect width="240" height="300" fill={`url(#${uid})`} />
            {Array.from({ length: 12 }, (_, idx) => {
              const a = (idx * 30 * Math.PI) / 180;
              return (
                <line
                  key={idx}
                  x1="120"
                  y1="115"
                  x2={120 + Math.cos(a) * 180}
                  y2={115 + Math.sin(a) * 180}
                  stroke="#ffffff"
                  strokeOpacity="0.16"
                  strokeWidth="8"
                />
              );
            })}
            <polygon points="120,56 144,96 190,104 156,136 164,182 120,160 76,182 84,136 50,104 96,96" fill="#fde047" fillOpacity="0.3" stroke="#ffffff" strokeOpacity="0.5" strokeWidth="2" />
          </svg>
        );

      case 'ai':
        return (
          <svg viewBox="0 0 240 300" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id={uid} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#1e1b4b" />
                <stop offset="55%" stopColor={c1} />
                <stop offset="100%" stopColor={c2} />
              </linearGradient>
            </defs>
            <rect width="240" height="300" fill={`url(#${uid})`} />
            {/* Neural circuit web */}
            <path d="M38 78 L96 112 L152 72 L205 118 M48 158 L96 112 L144 162 L198 148 M96 112 L120 50" stroke="#67e8f9" strokeOpacity="0.45" strokeWidth="1.6" fill="none" />
            {[
              [38, 78],
              [96, 112],
              [152, 72],
              [205, 118],
              [48, 158],
              [144, 162],
              [198, 148],
              [120, 50]
            ].map(([cx, cy], i) => (
              <circle key={i} cx={cx} cy={cy} r="5" fill="#a5f3fc" fillOpacity="0.7" />
            ))}
          </svg>
        );

      case 'religion':
        return (
          <svg viewBox="0 0 240 300" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id={uid} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={c1} />
                <stop offset="100%" stopColor={c2} />
              </linearGradient>
            </defs>
            <rect width="240" height="300" fill={`url(#${uid})`} />
            <path d="M40 285 L40 120 Q120 42 200 120 L200 285 Z" fill="#000000" fillOpacity="0.22" stroke="#fde68a" strokeOpacity="0.4" strokeWidth="1.5" />
            <circle cx="120" cy="112" r="36" fill="none" stroke="#fef3c7" strokeOpacity="0.38" strokeWidth="1.5" />
            <circle cx="120" cy="112" r="24" fill="none" stroke="#fef3c7" strokeOpacity="0.3" strokeDasharray="4 4" />
          </svg>
        );

      case 'education':
        return (
          <svg viewBox="0 0 240 300" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id={uid} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={c1} />
                <stop offset="100%" stopColor={c2} />
              </linearGradient>
            </defs>
            <rect width="240" height="300" fill={`url(#${uid})`} />
            {/* Academic notebook grid & compass geometry */}
            <path d="M24 60 L216 60 M24 110 L216 110 M24 160 L216 160 M24 210 L216 210" stroke="#ffffff" strokeOpacity="0.12" strokeWidth="1" />
            <polygon points="120,62 182,92 120,122 58,92" fill="#ffffff" fillOpacity="0.22" stroke="#ffffff" strokeOpacity="0.4" />
            <circle cx="120" cy="145" r="38" fill="none" stroke="#fde047" strokeOpacity="0.35" strokeWidth="1.8" />
          </svg>
        );

      case 'games':
        return (
          <svg viewBox="0 0 240 300" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id={uid} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={c1} />
                <stop offset="100%" stopColor={c2} />
              </linearGradient>
            </defs>
            <rect width="240" height="300" fill={`url(#${uid})`} />
            <rect x="44" y="64" width="62" height="62" rx="14" transform="rotate(-10 75 95)" fill="#ffffff" fillOpacity="0.18" stroke="#ffffff" strokeOpacity="0.35" />
            <rect x="136" y="76" width="58" height="58" rx="14" transform="rotate(14 165 105)" fill="#fde047" fillOpacity="0.22" stroke="#ffffff" strokeOpacity="0.35" />
            <circle cx="120" cy="195" r="48" fill="#000000" fillOpacity="0.18" />
          </svg>
        );

      case 'kids':
        return (
          <svg viewBox="0 0 240 300" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id={uid} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={c1} />
                <stop offset="100%" stopColor={c2} />
              </linearGradient>
            </defs>
            <rect width="240" height="300" fill={`url(#${uid})`} />
            {/* Storybook Rainbow & Fluffy Clouds */}
            <path d="M30 165 A90 90 0 0 1 210 165" fill="none" stroke="#fde047" strokeOpacity="0.48" strokeWidth="10" />
            <path d="M44 165 A76 76 0 0 1 196 165" fill="none" stroke="#f472b6" strokeOpacity="0.45" strokeWidth="8" />
            <path d="M58 165 A62 62 0 0 1 182 165" fill="none" stroke="#38bdf8" strokeOpacity="0.45" strokeWidth="8" />
            <circle cx="52" cy="64" r="18" fill="#ffffff" fillOpacity="0.45" />
            <circle cx="70" cy="62" r="22" fill="#ffffff" fillOpacity="0.45" />
            <circle cx="188" cy="74" r="16" fill="#ffffff" fillOpacity="0.4" />
            <path d="M0 218 Q65 186 135 215 T240 205 L240 300 L0 300 Z" fill="#16a34a" fillOpacity="0.35" />
          </svg>
        );

      case 'fantasy':
      default:
        return (
          <svg viewBox="0 0 240 300" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id={uid} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={c1} />
                <stop offset="100%" stopColor={c2} />
              </linearGradient>
            </defs>
            <rect width="240" height="300" fill={`url(#${uid})`} />
            <circle cx="120" cy="112" r="52" fill="#ffffff" fillOpacity="0.14" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="1.5" />
            <circle cx="120" cy="112" r="68" fill="none" stroke="#fde68a" strokeOpacity="0.28" strokeDasharray="6 5" />
            <polygon points="0,235 64,162 128,235" fill="#000000" fillOpacity="0.26" />
            <polygon points="96,238 172,150 240,238" fill="#000000" fillOpacity="0.34" />
          </svg>
        );
    }
  };

  if (variant === 'mini') {
    return (
      <div
        className={`relative overflow-hidden select-none shadow-md ${className}`}
        style={{
          background: `linear-gradient(135deg, ${c1}, ${c2})`
        }}
      >
        {!imgFailed ? (
          <img
            src={resolvedArt.imageUrl}
            alt={book.title}
            onError={() => setImgFailed(true)}
            style={{ objectPosition: resolvedArt.objectPosition }}
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          renderArtworkSvg()
        )}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-1.5 bg-gradient-to-r from-black/45 via-white/25 to-transparent" />
        {imgFailed && (
          <div className="relative z-10 flex h-full w-full items-center justify-center">
            <span className="text-xl drop-shadow-[0_2px_6px_rgba(0,0,0,0.7)]">{book.coverEmoji}</span>
          </div>
        )}
      </div>
    );
  }

  const cleanTitle = book.title.replace(/\s*\(\d{4}\)\s*-\s*Film$/i, '');

  if (resolvedArt.isOriginalPhoto && !imgFailed) {
    return (
      <div
        className={`relative overflow-hidden select-none bg-slate-950 ${className}`}
        style={{
          background: `linear-gradient(135deg, ${c1}, ${c2})`
        }}
      >
        {/* Blurred edge fill so original cover typography is never cropped */}
        <img
          src={resolvedArt.imageUrl}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover blur-md scale-110 opacity-55"
        />
        <div className="pointer-events-none absolute inset-0 bg-black/25" />
        <img
          src={resolvedArt.imageUrl}
          alt={`${book.title} Orijinal Kitap Kapağı`}
          onError={() => setImgFailed(true)}
          className="relative z-10 h-full w-full object-contain drop-shadow-[0_10px_22px_rgba(0,0,0,0.75)] p-1.5"
        />
        <div className="pointer-events-none absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/50 via-white/15 to-transparent z-20" />
        <div className="pointer-events-none absolute top-2 right-2 z-20 flex items-center gap-1">
          <span className="rounded-md bg-emerald-400/95 px-1.5 py-0.5 text-[9px] font-extrabold text-slate-950 shadow">
            ✓ ORİJİNAL KAPAK
          </span>
          {book.tvSeriesInfo?.year && (
            <span className="rounded-md bg-amber-400/95 px-1.5 py-0.5 text-[9px] font-extrabold text-slate-950 shadow">
              {book.tvSeriesInfo.year}
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden select-none ${className}`}
      style={{
        background: `linear-gradient(135deg, ${c1}, ${c2})`
      }}
    >
      {!imgFailed ? (
        <img
          src={resolvedArt.imageUrl}
          alt={`${book.title} Kapak Görseli`}
          onError={() => setImgFailed(true)}
          style={{ objectPosition: resolvedArt.objectPosition }}
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        renderArtworkSvg()
      )}

      {/* Realistic Book Spine Highlight & Editorial Scrim */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-3.5 bg-gradient-to-r from-black/60 via-white/20 to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 left-3.5 w-px bg-black/45" />
      <div className="pointer-events-none absolute inset-2 rounded-lg border border-white/20" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-black/30" />

      {/* Editorial Typography Plate Framed Cleanly at Top & Bottom */}
      <div className="relative z-10 flex h-full flex-col justify-between p-3.5 pl-5 text-white">
        <div className="flex items-start justify-between gap-2">
          <span className="rounded-md bg-black/55 backdrop-blur-sm border border-white/20 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider truncate max-w-[65%]">
            {book.subGenre}
          </span>
          <div className="flex items-center gap-1 shrink-0">
            {book.isOriginalBook && (
              <span className="rounded-md bg-emerald-400/95 px-1.5 py-0.5 text-[9px] font-extrabold text-slate-950 shadow">
                ✓ ORİJİNAL
              </span>
            )}
            {book.tvSeriesInfo?.year && (
              <span className="rounded-md bg-amber-400/90 px-1.5 py-0.5 text-[9px] font-extrabold text-slate-950">
                {book.tvSeriesInfo.year}
              </span>
            )}
          </div>
        </div>

        <div className="mt-auto space-y-1.5">
          <h4 className="font-serif font-extrabold text-sm sm:text-base leading-tight line-clamp-2 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
            {cleanTitle}
          </h4>

          <div className="flex items-center justify-between gap-2 border-t border-white/25 pt-1.5 text-[10px]">
            <div className="min-w-0">
              <div className="font-semibold text-white/95 truncate">{book.author}</div>
              {book.publisher && (
                <div className="text-[9px] text-amber-200/95 truncate">{book.publisher}</div>
              )}
            </div>
            <span className="shrink-0 rounded bg-black/50 border border-white/15 px-1.5 py-0.5 font-mono text-[9px]">
              {book.pageCount} syf
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
