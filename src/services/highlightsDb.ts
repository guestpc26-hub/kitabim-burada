export type HighlightColor = 'yellow' | 'green' | 'blue' | 'pink' | 'purple';

export interface HighlightEntry {
  id: string;
  bookId: string;
  bookTitle: string;
  bookAuthor: string;
  pageIndex: number;
  cfi: string;
  text: string;
  color: HighlightColor;
  note: string;
  tags: string[];
  createdAt: string;
}

export const HIGHLIGHT_COLOR_META: Record<
  HighlightColor,
  { label: string; bg: string; border: string; hex: string }
> = {
  yellow: { label: 'Sarı', bg: 'rgba(250, 204, 21, 0.24)', border: '#facc15', hex: '#facc15' },
  green: { label: 'Yeşil', bg: 'rgba(74, 222, 128, 0.22)', border: '#4ade80', hex: '#4ade80' },
  blue: { label: 'Mavi', bg: 'rgba(56, 189, 248, 0.22)', border: '#38bdf8', hex: '#38bdf8' },
  pink: { label: 'Pembe', bg: 'rgba(244, 114, 182, 0.22)', border: '#f472b6', hex: '#f472b6' },
  purple: { label: 'Mor', bg: 'rgba(167, 139, 250, 0.24)', border: '#a78bfa', hex: '#a78bfa' }
};

const HIGHLIGHTS_KEY = 'kitabim_burada_highlights_v1';

export function loadAllHighlights(): HighlightEntry[] {
  try {
    const raw = localStorage.getItem(HIGHLIGHTS_KEY);
    return raw ? (JSON.parse(raw) as HighlightEntry[]) : [];
  } catch {
    return [];
  }
}

export function saveAllHighlights(items: HighlightEntry[]): void {
  try {
    localStorage.setItem(HIGHLIGHTS_KEY, JSON.stringify(items));
  } catch {
    // Ignore
  }
}

export function addHighlight(entry: Omit<HighlightEntry, 'id' | 'createdAt'>): HighlightEntry {
  const list = loadAllHighlights();
  const created: HighlightEntry = {
    ...entry,
    id: `hl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString()
  };
  saveAllHighlights([created, ...list]);
  return created;
}

export function deleteHighlight(id: string): HighlightEntry[] {
  const next = loadAllHighlights().filter((x) => x.id !== id);
  saveAllHighlights(next);
  return next;
}

export function exportHighlightsAsMarkdown(items: HighlightEntry[]): string {
  const lines: string[] = [
    '---',
    'source: Kitabım Burada',
    `exported_at: ${new Date().toISOString()}`,
    `total_highlights: ${items.length}`,
    '---',
    '',
    '# 📚 Kitabım Burada — Altı Çizili Alıntılar ve Notlar',
    ''
  ];

  const byBook = new Map<string, HighlightEntry[]>();
  for (const h of items) {
    const key = `${h.bookTitle} — ${h.bookAuthor}`;
    const arr = byBook.get(key) || [];
    arr.push(h);
    byBook.set(key, arr);
  }

  for (const [title, list] of byBook.entries()) {
    lines.push(`## ${title}`);
    lines.push('');
    for (const h of list) {
      const tagsStr = h.tags.map((t) => (t.startsWith('#') ? t : `#${t}`)).join(' ');
      lines.push(`> ${h.text.replace(/\n/g, '\n> ')}`);
      lines.push('');
      lines.push(`- **Sayfa:** ${h.pageIndex + 1} • **Konum (CFI):** \`${h.cfi}\` • **Renk:** ${HIGHLIGHT_COLOR_META[h.color].label}`);
      if (h.note.trim()) lines.push(`- **Not:** ${h.note}`);
      if (tagsStr) lines.push(`- **Etiketler:** ${tagsStr}`);
      lines.push('');
    }
  }
  return lines.join('\n');
}

export function exportHighlightsAsText(items: HighlightEntry[]): string {
  return items
    .map(
      (h, i) =>
        `${i + 1}. [${h.bookTitle} - Sayfa ${h.pageIndex + 1}]\n"${h.text}"\n${
          h.note ? `Not: ${h.note}\n` : ''
        }${h.tags.length ? `Etiketler: ${h.tags.join(', ')}\n` : ''}`
    )
    .join('\n----------------------------------------\n\n');
}

export function exportHighlightsAsJson(items: HighlightEntry[]): string {
  return JSON.stringify(
    {
      app: 'Kitabım Burada',
      format: 'second-brain-highlights-v1',
      exportedAt: new Date().toISOString(),
      highlights: items
    },
    null,
    2
  );
}

export function printHighlightsAsPdf(items: HighlightEntry[]): void {
  const html = `<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8" />
<title>Kitabım Burada - Alıntılarım</title>
<style>
  body { font-family: Georgia, serif; max-width: 780px; margin: 32px auto; color: #1e293b; line-height: 1.7; }
  h1 { border-bottom: 2px solid #f59e0b; padding-bottom: 8px; }
  .card { border-left: 5px solid #f59e0b; background: #f8fafc; padding: 14px 18px; margin-bottom: 18px; border-radius: 8px; }
  .meta { font-size: 12px; color: #475569; margin-bottom: 6px; }
  .note { margin-top: 8px; font-style: italic; color: #0f172a; }
</style>
</head>
<body>
  <h1>📚 Kitabım Burada — Altı Çizili Alıntılar (${items.length})</h1>
  ${items
    .map(
      (h) => `<div class="card" style="border-left-color:${HIGHLIGHT_COLOR_META[h.color].hex}">
        <div class="meta"><strong>${h.bookTitle}</strong> • ${h.bookAuthor} • Sayfa ${h.pageIndex + 1}</div>
        <div>“${h.text.replace(/</g, '&lt;')}”</div>
        ${h.note ? `<div class="note">📝 Not: ${h.note.replace(/</g, '&lt;')}</div>` : ''}
        ${h.tags.length ? `<div class="meta">🏷️ ${h.tags.join(' ')}</div>` : ''}
      </div>`
    )
    .join('')}
  <script>window.onload = () => window.print();</script>
</body>
</html>`;

  const w = window.open('', '_blank', 'width=900,height=720');
  if (w) {
    w.document.write(html);
    w.document.close();
  }
}
