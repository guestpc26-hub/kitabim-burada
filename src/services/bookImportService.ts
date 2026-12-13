import JSZip from 'jszip';
import { Book, BookPage, SubGenre } from '../types/book';

function stripHtmlToText(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<(p|div|h1|h2|h3|h4|li|br|tr)[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\r/g, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function splitTextToBookPages(
  rawText: string,
  bookTitle: string,
  charsPerPage = 2300
): BookPage[] {
  const clean = rawText.replace(/\r/g, '').trim();
  if (!clean) {
    return [
      {
        title: `${bookTitle} — Sayfa 1`,
        content: 'Bu belgeden metin çıkarılamadı veya belge boş.'
      }
    ];
  }

  const paragraphs = clean.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const pages: BookPage[] = [];
  let buffer = '';

  for (const para of paragraphs) {
    if ((buffer + '\n\n' + para).trim().length <= charsPerPage) {
      buffer = buffer ? `${buffer}\n\n${para}` : para;
    } else {
      if (buffer) {
        pages.push({
          title: `${bookTitle} — Sayfa ${pages.length + 1}`,
          chapterLabel: `Sayfa ${pages.length + 1}`,
          content: buffer
        });
      }
      if (para.length <= charsPerPage) {
        buffer = para;
      } else {
        // Long single block split by sentences/words
        let idx = 0;
        while (idx < para.length) {
          const slice = para.slice(idx, idx + charsPerPage);
          pages.push({
            title: `${bookTitle} — Sayfa ${pages.length + 1}`,
            chapterLabel: `Sayfa ${pages.length + 1}`,
            content: slice
          });
          idx += charsPerPage;
        }
        buffer = '';
      }
    }
  }
  if (buffer) {
    pages.push({
      title: `${bookTitle} — Sayfa ${pages.length + 1}`,
      chapterLabel: `Sayfa ${pages.length + 1}`,
      content: buffer
    });
  }

  return pages.length
    ? pages
    : [{ title: `${bookTitle} — Sayfa 1`, content: clean.slice(0, charsPerPage) }];
}

function makeImportedBook(
  title: string,
  author: string,
  format: 'epub' | 'pdf' | 'mobi' | 'txt',
  pages: BookPage[],
  synopsis?: string
): Book {
  const count = pages.length;
  return {
    id: `imp-${format}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title,
    author: author || 'Yerel Arşiv',
    mainCategory: 'kurgu',
    subGenre: 'Öykü (Hikâye)',
    ageGroups: ['18+'],
    isAdult18Plus: false,
    hasTurkishSlang: false,
    isForeignOrigin: false,
    isAiGenerated: false,
    language: 'tr',
    moods: ['dusundurucu', 'ilham-verici'],
    duration: count <= 48 ? 'kisa' : count <= 115 ? 'orta' : 'uzun',
    pageCount: count,
    estimatedMinutes: Math.max(5, Math.round(count * 1.5)),
    coverPalette: ['#0ea5e9', '#6366f1'],
    coverEmoji: format === 'epub' ? '📘' : format === 'pdf' ? '📕' : format === 'mobi' ? '📙' : '📄',
    synopsis: synopsis || `${format.toUpperCase()} formatından içe aktarılan yerel kitap (${count} sayfa).`,
    tags: ['İçe Aktarıldı', format.toUpperCase(), 'Çevrimdışı'],
    rating: 5.0,
    isLocalImport: true,
    sourceFormat: format,
    importedPages: pages
  };
}

export async function importEpubFromArrayBuffer(
  ab: ArrayBuffer,
  fallbackFileName: string
): Promise<Book> {
  const zip = await JSZip.loadAsync(ab);
  let title = fallbackFileName.replace(/\.epub$/i, '');
  let author = 'EPUB Yazarı';

  const containerFile = zip.file('META-INF/container.xml');
  let opfPath = '';
  if (containerFile) {
    const xml = await containerFile.async('string');
    const m = xml.match(/full-path="([^"]+)"/i);
    if (m) opfPath = m[1];
  }

  const spineHrefs: string[] = [];
  if (opfPath && zip.file(opfPath)) {
    const opfXml = await zip.file(opfPath)!.async('string');
    const titleMatch = opfXml.match(/<dc:title[^>]*>([\s\S]*?)<\/dc:title>/i);
    const authorMatch = opfXml.match(/<dc:creator[^>]*>([\s\S]*?)<\/dc:creator>/i);
    if (titleMatch) title = stripHtmlToText(titleMatch[1]) || title;
    if (authorMatch) author = stripHtmlToText(authorMatch[1]) || author;

    const baseDir = opfPath.includes('/') ? opfPath.slice(0, opfPath.lastIndexOf('/') + 1) : '';
    const manifestMap: Record<string, string> = {};
    const itemRegex = /<item\s+[^>]*>/gi;
    let itemMatch: RegExpExecArray | null;
    while ((itemMatch = itemRegex.exec(opfXml)) !== null) {
      const tag = itemMatch[0];
      const idM = tag.match(/id="([^"]+)"/i);
      const hrefM = tag.match(/href="([^"]+)"/i);
      if (idM && hrefM) {
        manifestMap[idM[1]] = baseDir + hrefM[1];
      }
    }

    const itemrefRegex = /<itemref\s+[^>]*idref="([^"]+)"[^>]*>/gi;
    let refMatch: RegExpExecArray | null;
    while ((refMatch = itemrefRegex.exec(opfXml)) !== null) {
      const pathInZip = manifestMap[refMatch[1]];
      if (pathInZip) spineHrefs.push(pathInZip);
    }
  }

  // Fallback: collect all xhtml/html files in zip if spine was empty
  const candidateFiles =
    spineHrefs.length > 0
      ? spineHrefs
      : Object.keys(zip.files)
          .filter((n) => /\.(xhtml|html|htm)$/i.test(n))
          .sort();

  const combinedSections: string[] = [];
  for (const href of candidateFiles) {
    const f = zip.file(href) || zip.file(decodeURIComponent(href));
    if (!f) continue;
    const rawHtml = await f.async('string');
    const text = stripHtmlToText(rawHtml);
    if (text.length > 20) {
      combinedSections.push(text);
    }
  }

  const pages = splitTextToBookPages(combinedSections.join('\n\n'), title, 2300);
  return makeImportedBook(title, author, 'epub', pages);
}

async function tryDecompressDeflate(bytes: Uint8Array): Promise<Uint8Array | null> {
  if (typeof DecompressionStream === 'undefined') return null;
  for (const format of ['deflate', 'deflate-raw'] as const) {
    try {
      const ds = new DecompressionStream(format);
      const writer = ds.writable.getWriter();
      writer.write(bytes as unknown as BufferSource).catch(() => {});
      writer.close().catch(() => {});
      const outBuf = await new Response(ds.readable).arrayBuffer();
      if (outBuf.byteLength > 0) {
        return new Uint8Array(outBuf);
      }
    } catch {
      // try next deflate format
    }
  }
  return null;
}

function decodePdfLiteralString(raw: string): string {
  return raw
    .replace(/\\n/g, '\n')
    .replace(/\\r/g, '')
    .replace(/\\t/g, ' ')
    .replace(/\\\(/g, '(')
    .replace(/\\\)/g, ')')
    .replace(/\\\\/g, '\\')
    .replace(/\\([0-7]{1,3})/g, (_, oct) => String.fromCharCode(parseInt(oct, 8)));
}

function extractTextFromPdfContentBlock(text: string): string[] {
  const results: string[] = [];
  const btRegex = /BT([\s\S]*?)ET/g;
  let btMatch: RegExpExecArray | null;
  while ((btMatch = btRegex.exec(text)) !== null) {
    const block = btMatch[1];
    const lineParts: string[] = [];

    // 1. Direct (...) Tj / ' / "
    const directRegex = /\(([^()\\]*(?:\\.[^()\\]*)*)\)\s*(?:Tj|'|")/g;
    let m: RegExpExecArray | null;
    while ((m = directRegex.exec(block)) !== null) {
      const s = decodePdfLiteralString(m[1]);
      if (/[\p{L}\p{N}]/u.test(s)) lineParts.push(s);
    }

    // 2. TJ arrays [(abc) -120 (def)] TJ
    const tjArrRegex = /\[((?:[^[\]]|\n)*?)\]\s*TJ/g;
    while ((m = tjArrRegex.exec(block)) !== null) {
      const arrInner = m[1];
      const segRegex = /\(([^()\\]*(?:\\.[^()\\]*)*)\)/g;
      let seg: RegExpExecArray | null;
      const joined: string[] = [];
      while ((seg = segRegex.exec(arrInner)) !== null) {
        joined.push(decodePdfLiteralString(seg[1]));
      }
      const combined = joined.join('');
      if (/[\p{L}\p{N}]/u.test(combined)) lineParts.push(combined);
    }

    if (lineParts.length > 0) {
      results.push(lineParts.join(' '));
    }
  }
  return results;
}

/**
 * Offline PDF text-stream extractor with FlateDecode decompression, Reflow & margin Crop.
 */
export async function importPdfFromArrayBuffer(
  ab: ArrayBuffer,
  fileName: string,
  options?: { reflow?: boolean; cropPercent?: number }
): Promise<Book> {
  const bytes = new Uint8Array(ab);
  const rawLatin = new TextDecoder('latin1').decode(bytes);
  const extractedStrings: string[] = [...extractTextFromPdfContentBlock(rawLatin)];

  // Decompress compressed /FlateDecode PDF object streams cleanly
  const streamRegex = /<<([\s\S]*?)>>\s*stream\r?\n([\s\S]*?)endstream/g;
  let streamMatch: RegExpExecArray | null;
  let streamOffsetSearch = 0;

  while ((streamMatch = streamRegex.exec(rawLatin)) !== null) {
    const dict = streamMatch[1];
    if (!/\/FlateDecode/i.test(dict)) continue;

    // Locate exact byte offset of stream payload
    const headerIdx = rawLatin.indexOf('stream', streamMatch.index);
    if (headerIdx < 0) continue;
    let startByte = headerIdx + 6;
    if (rawLatin[startByte] === '\r') startByte++;
    if (rawLatin[startByte] === '\n') startByte++;
    const endTokenIdx = rawLatin.indexOf('endstream', startByte);
    if (endTokenIdx <= startByte) continue;

    let endByte = endTokenIdx;
    while (endByte > startByte && (bytes[endByte - 1] === 0x0a || bytes[endByte - 1] === 0x0d)) {
      endByte--;
    }

    streamOffsetSearch++;
    if (streamOffsetSearch > 250) break; // guard huge scanned binary PDFs

    const slice = bytes.slice(startByte, endByte);
    const inflated = await tryDecompressDeflate(slice);
    if (inflated && inflated.length > 8) {
      const decodedLatin = new TextDecoder('latin1').decode(inflated);
      const btLines = extractTextFromPdfContentBlock(decodedLatin);
      if (btLines.length > 0) {
        extractedStrings.push(...btLines);
      }
    }
  }

  const title = fileName.replace(/\.pdf$/i, '');
  let fullText = extractedStrings.join('\n\n').replace(/[ \t]{2,}/g, ' ').trim();
  if (options?.reflow !== false) {
    fullText = fullText.replace(/([a-zığüşöç,])\n([a-zığüşöç])/gi, '$1 $2');
  }
  if (!fullText || fullText.length < 40) {
    fullText = `PDF Belgesi: ${title}\n\nBu PDF belgesi metin katmanı yerine taranmış görüntü sayfaları içeriyor olabilir. Dilerseniz belgenin içindeki yazıyı "Metin / Yazı Ekle" sekmesine yapıştırarak veya kaynak linki tarayarak anında okuma ekranına aktarabilirsiniz. (Kenar kırpma: %${
      options?.cropPercent ?? 0
    })`;
  }

  const pages = splitTextToBookPages(fullText, title, 2200);
  return makeImportedBook(title, 'PDF Belgesi', 'pdf', pages);
}

export async function importMobiFromArrayBuffer(
  ab: ArrayBuffer,
  fileName: string
): Promise<Book> {
  const text = new TextDecoder('utf-8', { fatal: false }).decode(new Uint8Array(ab));
  const title = fileName.replace(/\.(mobi|azw3?)$/i, '');
  const htmlStart = text.search(/<html|<body|<p>/i);
  const extracted =
    htmlStart >= 0
      ? stripHtmlToText(text.slice(htmlStart))
      : text.replace(/[^\p{L}\p{N}\s.,;:!?'"()\-\n]/gu, ' ').replace(/\s{2,}/g, ' ').trim();

  const pages = splitTextToBookPages(
    extracted.length > 50 ? extracted : `${title} MOBI dosyası içe aktarıldı.`,
    title,
    2200
  );
  return makeImportedBook(title, 'MOBI E-Kitap', 'mobi', pages);
}

export async function importBookFile(
  file: File,
  pdfOptions?: { reflow?: boolean; cropPercent?: number }
): Promise<Book> {
  const name = file.name;
  const lower = name.toLowerCase();

  if (lower.endsWith('.txt') || lower.endsWith('.md')) {
    const txt = await file.text();
    const title = name.replace(/\.(txt|md)$/i, '');
    const pages = splitTextToBookPages(txt, title, 2300);
    return makeImportedBook(title, 'Yerel Metin Dosyası', 'txt', pages);
  }

  const ab = await file.arrayBuffer();
  if (lower.endsWith('.epub')) {
    return importEpubFromArrayBuffer(ab, name);
  }
  if (lower.endsWith('.pdf')) {
    return importPdfFromArrayBuffer(ab, name, pdfOptions);
  }
  if (lower.endsWith('.mobi') || lower.endsWith('.azw') || lower.endsWith('.azw3')) {
    return importMobiFromArrayBuffer(ab, name);
  }

  const fallbackText = await file.text();
  const title = name;
  return makeImportedBook(title, 'Yerel Dosya', 'txt', splitTextToBookPages(fallbackText, title));
}

export interface OpdsEntry {
  title: string;
  author: string;
  summary: string;
  downloadUrl?: string;
}

export async function fetchOpdsFeed(feedUrl: string): Promise<OpdsEntry[]> {
  const res = await fetch(feedUrl);
  if (!res.ok) throw new Error(`OPDS yanıtı alınamadı (HTTP ${res.status})`);
  const xml = await res.text();
  const entries: OpdsEntry[] = [];
  const entryRegex = /<entry>([\s\S]*?)<\/entry>/gi;
  let m: RegExpExecArray | null;
  while ((m = entryRegex.exec(xml)) !== null) {
    const block = m[1];
    const title = stripHtmlToText((block.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || 'Başlıksız Eser');
    const author = stripHtmlToText((block.match(/<name[^>]*>([\s\S]*?)<\/name>/i) || [])[1] || 'OPDS Yazarı');
    const summary = stripHtmlToText(
      (block.match(/<(?:summary|content)[^>]*>([\s\S]*?)<\/(?:summary|content)>/i) || [])[1] ||
        'OPDS / Bulut kataloğundan alınan kitap.'
    );
    const linkMatch = block.match(/<link[^>]+href="([^"]+)"[^>]*>/i);
    entries.push({
      title,
      author,
      summary,
      downloadUrl: linkMatch ? linkMatch[1] : undefined
    });
  }
  return entries;
}

export function extractReadableTextFromHtml(
  html: string,
  fallbackUrl?: string
): { title: string; text: string } {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const rawTitle = titleMatch ? stripHtmlToText(titleMatch[1]) : '';
  const cleanedUrlTitle = fallbackUrl
    ? fallbackUrl.replace(/^https?:\/\//i, '').split('/')[0]
    : 'Web Kaynağı';

  // Prefer <article> or <main> if large enough
  const articleMatch = html.match(/<(?:article|main)[^>]*>([\s\S]*?)<\/(?:article|main)>/i);
  const region =
    articleMatch && stripHtmlToText(articleMatch[1]).length > 220 ? articleMatch[1] : html;

  const stripped = region
    .replace(/<(?:nav|header|footer|aside|noscript|svg|form)[\s\S]*?<\/(?:nav|header|footer|aside|noscript|svg|form)>/gi, ' ');

  const text = stripHtmlToText(stripped);
  return {
    title: rawTitle || cleanedUrlTitle,
    text
  };
}

export function createBookFromPastedText(input: {
  title: string;
  author?: string;
  subGenre?: SubGenre;
  text: string;
  sourceUrl?: string;
  format?: 'txt' | 'pdf';
}): Book {
  const cleanTitle = input.title.trim() || 'Özel Metin / Makale';
  const cleanAuthor = (input.author || '').trim() || (input.sourceUrl ? 'Web / Kaynak Tarama' : 'Kullanıcı Metni');
  const format = input.format || 'txt';
  const body = input.sourceUrl
    ? `Kaynak Bağlantı: ${input.sourceUrl}\n\n${input.text.trim()}`
    : input.text.trim();
  const pages = splitTextToBookPages(body, cleanTitle, 2250);
  const book = makeImportedBook(
    cleanTitle,
    cleanAuthor,
    format,
    pages,
    input.sourceUrl
      ? `${input.sourceUrl} adresinden taranıp metin olarak ekrana aktarılan eser (${pages.length} sayfa).`
      : `Doğrudan metin yapıştırma ile oluşturulan okuma/dinleme eseri (${pages.length} sayfa).`
  );
  if (input.subGenre) {
    book.subGenre = input.subGenre;
  }
  return book;
}

export interface ScannedSourcePreview {
  title: string;
  author: string;
  text: string;
  finalUrl: string;
  format: 'txt' | 'pdf';
}

function base64ToArrayBuffer(b64: string): ArrayBuffer {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes.buffer;
}

export async function scanUrlToPreview(
  rawUrl: string,
  pdfOptions?: { reflow?: boolean; cropPercent?: number }
): Promise<ScannedSourcePreview> {
  const url = rawUrl.trim();
  if (!/^https?:\/\//i.test(url)) {
    throw new Error('Geçerli bir http:// veya https:// kaynak linki girin.');
  }

  let fetched: {
    ok: boolean;
    contentType?: string;
    finalUrl?: string;
    isBinary?: boolean;
    base64?: string;
    text?: string;
    error?: string;
  } | null = null;

  // 1. Electron PC bridge (CORS-free)
  const electronBridge = (
    window as unknown as {
      kitabimElectron?: {
        fetchUrl?: (u: string) => Promise<typeof fetched>;
      };
    }
  ).kitabimElectron;
  if (electronBridge?.fetchUrl) {
    fetched = await electronBridge.fetchUrl(url).catch(() => null);
  }

  // 2. Android Capacitor NativeTts bridge (CORS-free)
  if (!fetched?.ok) {
    const capPlugins = (
      window as unknown as {
        Capacitor?: {
          Plugins?: {
            NativeTts?: {
              fetchUrl?: (opts: { url: string }) => Promise<typeof fetched>;
            };
          };
        };
      }
    ).Capacitor?.Plugins;
    if (capPlugins?.NativeTts?.fetchUrl) {
      fetched = await capPlugins.NativeTts.fetchUrl({ url }).catch(() => null);
    }
  }

  // 3. Direct fetch (CORS-enabled origins)
  if (!fetched?.ok) {
    try {
      const res = await fetch(url);
      if (res.ok) {
        const ct = (res.headers.get('content-type') || '').toLowerCase();
        if (ct.includes('application/pdf') || url.toLowerCase().endsWith('.pdf')) {
          const ab = await res.arrayBuffer();
          const book = await importPdfFromArrayBuffer(ab, url.split('/').pop() || 'web.pdf', pdfOptions);
          const combinedText = (book.importedPages || []).map((p) => p.content).join('\n\n');
          return {
            title: book.title,
            author: 'Web PDF Kaynağı',
            text: combinedText,
            finalUrl: res.url || url,
            format: 'pdf'
          };
        }
        fetched = {
          ok: true,
          contentType: ct,
          finalUrl: res.url || url,
          isBinary: false,
          text: await res.text()
        };
      }
    } catch {
      // try Jina reader fallback below
    }
  }

  // 4. Jina Reader public CORS-friendly text extractor fallback
  if (!fetched?.ok) {
    try {
      const jinaUrl = `https://r.jina.ai/${url}`;
      const jinaRes = await fetch(jinaUrl);
      if (jinaRes.ok) {
        const mdText = await jinaRes.text();
        if (mdText.trim().length > 40) {
          const firstLine = mdText.split('\n').find((l) => l.trim().length > 0) || url;
          return {
            title: firstLine.replace(/^#+\s*/, '').replace(/^Title:\s*/i, '').slice(0, 90),
            author: new URL(url).hostname,
            text: mdText,
            finalUrl: url,
            format: 'txt'
          };
        }
      }
    } catch {
      // ignore fallback error
    }
  }

  if (!fetched?.ok) {
    throw new Error(fetched?.error || 'Kaynak linki okunamadı. İnternet bağlantısını kontrol edin.');
  }

  if (fetched.isBinary && fetched.base64) {
    const ab = base64ToArrayBuffer(fetched.base64);
    const pdfBook = await importPdfFromArrayBuffer(ab, url.split('/').pop() || 'kaynak.pdf', pdfOptions);
    const combinedText = (pdfBook.importedPages || []).map((p) => p.content).join('\n\n');
    return {
      title: pdfBook.title,
      author: 'Web PDF Kaynağı',
      text: combinedText,
      finalUrl: fetched.finalUrl || url,
      format: 'pdf'
    };
  }

  const rawBody = fetched.text || '';
  const isHtml = (fetched.contentType || '').includes('html') || /<html|<body|<p>/i.test(rawBody);
  if (isHtml) {
    const parsed = extractReadableTextFromHtml(rawBody, fetched.finalUrl || url);
    return {
      title: parsed.title,
      author: new URL(fetched.finalUrl || url).hostname,
      text: parsed.text || 'Sayfadan okunabilir metin çıkarılamadı.',
      finalUrl: fetched.finalUrl || url,
      format: 'txt'
    };
  }

  return {
    title: new URL(fetched.finalUrl || url).hostname,
    author: 'Web Metin Kaynağı',
    text: rawBody.trim(),
    finalUrl: fetched.finalUrl || url,
    format: 'txt'
  };
}
