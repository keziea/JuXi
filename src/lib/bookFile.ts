import JSZip from 'jszip';
import { headingOf } from './importer';

export interface ExtractedBook {
  /** 已转换为带章节标题的纯文本，可直接交给 parseBook */
  text: string;
  title: string;
  format: string;
  notes: string[];
}

export const BOOK_ACCEPT =
  '.txt,.text,.md,.markdown,.epub,.docx,.pdf,.html,.htm,.xhtml,.fb2,.odt,.rtf,.mobi,.azw,.azw3,' +
  'text/plain,text/markdown,text/html,application/xhtml+xml,application/pdf,application/epub+zip,' +
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/rtf';

export const BOOK_FORMAT_LABEL =
  'TXT · MD · EPUB · DOCX · PDF · HTML · FB2 · ODT · RTF（MOBI / AZW3 请先转成 EPUB）';

const SUPPORTED = new Set([
  'txt', 'text', 'md', 'markdown', 'epub', 'docx', 'pdf', 'html', 'htm', 'xhtml', 'fb2', 'odt', 'rtf'
]);

function extOf(name: string): string {
  const m = name.toLowerCase().match(/\.([a-z0-9]+)$/);
  return m ? m[1] : '';
}

function stripExt(name: string): string {
  return name.replace(/\.[^.]+$/, '').trim() || '我的书';
}

function normalizeText(s: string): string {
  return s
    .replace(/^\uFEFF/, '')
    .replace(/\r\n?/g, '\n')
    .replace(/\u00a0/g, ' ')
    .replace(/[\u200b-\u200d\u2060]/g, '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function decodeBytes(buf: ArrayBuffer): string {
  const u8 = new Uint8Array(buf);
  if (u8.length >= 3 && u8[0] === 0xef && u8[1] === 0xbb && u8[2] === 0xbf) {
    return new TextDecoder('utf-8').decode(u8.subarray(3));
  }
  if (u8.length >= 2 && u8[0] === 0xff && u8[1] === 0xfe) return new TextDecoder('utf-16le').decode(u8.subarray(2));
  if (u8.length >= 2 && u8[0] === 0xfe && u8[1] === 0xff) return new TextDecoder('utf-16be').decode(u8.subarray(2));
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(u8);
  } catch {
    // 中文 Windows 常见的 GBK / GB18030 文本
    try {
      return new TextDecoder('gb18030').decode(u8);
    } catch {
      return new TextDecoder('utf-8').decode(u8);
    }
  }
}

function parseXml(text: string): Document {
  const doc = new DOMParser().parseFromString(text, 'application/xml');
  if (doc.getElementsByTagName('parsererror').length) throw new Error('XML 解析失败');
  return doc;
}

function allByLocal(root: Document | Element, local: string): Element[] {
  return Array.from(root.getElementsByTagNameNS('*', local)) as Element[];
}

function firstByLocal(root: Document | Element, local: string): Element | undefined {
  return allByLocal(root, local)[0];
}

function clean(s: string): string {
  return s.replace(/\s+/g, ' ').trim();
}

/* ------------------------------ 纯文本 / Markdown ------------------------------ */
function extractPlain(buf: ArrayBuffer, name: string): ExtractedBook {
  const text = normalizeText(decodeBytes(buf));
  return { text, title: stripExt(name), format: extOf(name) === 'md' || extOf(name) === 'markdown' ? 'Markdown' : '纯文本', notes: [] };
}

/* ------------------------------ HTML（含 EPUB 单章 / FB2 兜底） ------------------------------ */
function htmlTextOf(el: Element): string {
  const tmp = el.cloneNode(true) as Element;
  tmp.querySelectorAll('script,style,noscript').forEach((n) => n.remove());
  tmp.querySelectorAll('br').forEach((br) => br.replaceWith(' '));
  return clean(tmp.textContent || '');
}

const BLOCK_TAGS = new Set(['H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'P', 'LI', 'BLOCKQUOTE', 'PRE', 'DT', 'DD', 'TD', 'TH', 'FIGCAPTION']);

function collectHtmlBlocks(root: Element, lines: string[]): void {
  for (const node of Array.from(root.childNodes)) {
    if (node.nodeType === Node.TEXT_NODE) {
      const t = clean(node.textContent || '');
      if (t) lines.push(t);
      continue;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) continue;
    const el = node as Element;
    const tag = el.tagName.toUpperCase();
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || tag === 'SVG' || tag === 'NAV') continue;
    if (/^H[1-6]$/.test(tag)) {
      const t = htmlTextOf(el);
      if (t) lines.push(`# ${t}`, '');
      continue;
    }
    if (BLOCK_TAGS.has(tag)) {
      const t = htmlTextOf(el);
      if (t) lines.push(t, '');
      continue;
    }
    collectHtmlBlocks(el, lines);
  }
}

function extractHtmlDocument(html: string, fallbackTitle: string, defaultChapterTitle?: string): { title: string; lines: string[]; hasHeading: boolean } {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  doc.querySelectorAll('script,style,noscript').forEach((n) => n.remove());
  const body = doc.body || doc.documentElement;
  const rawTitle = clean(doc.querySelector('title')?.textContent || '');
  const lines: string[] = [];
  collectHtmlBlocks(body, lines);
  const hasHeading = lines.some((l) => l.startsWith('# '));
  if (!hasHeading && defaultChapterTitle) lines.unshift(`# ${defaultChapterTitle}`, '');
  return { title: rawTitle || fallbackTitle, lines, hasHeading };
}

function extractHtml(buf: ArrayBuffer, name: string): ExtractedBook {
  const html = decodeBytes(buf);
  const r = extractHtmlDocument(html, stripExt(name));
  const title = r.title || stripExt(name);
  const body = normalizeText(r.lines.join('\n'));
  const text = normalizeText(`# ${title}\n\n${body}`);
  return { text, title, format: 'HTML', notes: [] };
}

/* ------------------------------ EPUB ------------------------------ */
function resolveZipPath(base: string, rel: string): string {
  const parts = (base ? base.replace(/\\/g, '/').split('/').slice(0, -1) : []).concat(rel.replace(/\\/g, '/').split('/'));
  const out: string[] = [];
  for (const p of parts) {
    if (!p || p === '.') continue;
    if (p === '..') out.pop();
    else out.push(p);
  }
  return out.join('/');
}

async function extractEpub(buf: ArrayBuffer, name: string): Promise<ExtractedBook> {
  const zip = await JSZip.loadAsync(buf);
  const containerFile = zip.file('META-INF/container.xml');
  let opfPath = '';
  if (containerFile) {
    try {
      const c = parseXml(await containerFile.async('string'));
      const rf = firstByLocal(c, 'rootfile');
      opfPath = rf?.getAttribute('full-path') || '';
    } catch {}
  }
  if (!opfPath) {
    const cand = Object.keys(zip.files).find((p) => p.toLowerCase().endsWith('.opf'));
    if (cand) opfPath = cand;
  }
  if (!opfPath) throw new Error('这个 EPUB 缺少内容清单（OPF），可能文件损坏');

  const opfFile = zip.file(opfPath);
  if (!opfFile) throw new Error('EPUB 内容清单（OPF）读取失败');
  const opf = parseXml(await opfFile.async('string'));

  let title = '';
  const metaTitle = firstByLocal(opf, 'title');
  if (metaTitle) title = clean(metaTitle.textContent || '');
  if (!title) title = stripExt(name);

  const manifest = new Map<string, { href: string; mediaType: string }>();
  for (const item of allByLocal(opf, 'item')) {
    const id = item.getAttribute('id');
    const href = item.getAttribute('href');
    if (id && href) manifest.set(id, { href: decodeURIComponent(href), mediaType: (item.getAttribute('media-type') || '').toLowerCase() });
  }
  const spine: string[] = [];
  for (const ref of allByLocal(opf, 'itemref')) {
    const idref = ref.getAttribute('idref');
    if (idref && manifest.has(idref)) spine.push(idref);
  }

  const out: string[] = [`# ${title}`, ''];
  let chapterNo = 0;
  let readable = 0;
  for (const idref of spine) {
    const item = manifest.get(idref)!;
    if (!/html|xml/.test(item.mediaType) && !/\.x?html?$/i.test(item.href)) continue;
    const full = resolveZipPath(opfPath, item.href);
    const file = zip.file(full) || zip.file(decodeURIComponent(full));
    if (!file) continue;
    let html = '';
    try {
      html = await file.async('string');
    } catch {
      continue;
    }
    const fallback = `第 ${chapterNo + 1} 单元`;
    const r = extractHtmlDocument(html, fallback, fallback);
    const bodyText = r.lines.join('\n').trim();
    if (!bodyText || !/[A-Za-z\u4e00-\u9fff]/.test(bodyText)) continue;
    if (!r.hasHeading) out.push(`# ${fallback}`, '');
    out.push(bodyText, '');
    chapterNo++;
    readable += bodyText.length;
  }
  if (!readable) throw new Error('EPUB 里没有提取到可读文字（可能是纯图片漫画或文件损坏）');
  return { text: normalizeText(out.join('\n')), title, format: 'EPUB', notes: [] };
}

/* ------------------------------ DOCX ------------------------------ */
function docxParagraphText(p: Element): string {
  let s = '';
  const walk = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      s += node.textContent || '';
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    const el = node as Element;
    const local = (el.localName || el.tagName).toLowerCase();
    if (local === 't') {
      s += el.textContent || '';
      return;
    }
    if (local === 'tab' || local === 'br' || local === 'cr') {
      s += ' ';
      return;
    }
    if (local === 'del' || local === 'instrtext') return;
    for (const c of Array.from(el.childNodes)) walk(c);
  };
  for (const c of Array.from(p.childNodes)) walk(c);
  return clean(s);
}

async function extractDocx(buf: ArrayBuffer, name: string): Promise<ExtractedBook> {
  const zip = await JSZip.loadAsync(buf);
  const file = zip.file('word/document.xml');
  if (!file) throw new Error('这个 DOCX 缺少正文（word/document.xml），可能不是有效的 Word 文档');
  const doc = parseXml(await file.async('string'));
  let title = '';
  const core = zip.file('docProps/core.xml');
  if (core) {
    try {
      const c = parseXml(await core.async('string'));
      const t = firstByLocal(c, 'title');
      if (t) title = clean(t.textContent || '');
    } catch {}
  }
  const lines: string[] = [];
  const paras = allByLocal(doc, 'p');
  for (const p of paras) {
    const text = docxParagraphText(p);
    if (!text) continue;
    const styleEl = allByLocal(p, 'pStyle')[0];
    const style = (styleEl?.getAttribute('w:val') || styleEl?.getAttribute('val') || '').toLowerCase();
    const isHeading = /heading\s*[1-6]|heading[1-6]|^title$|^subtitle$|标题|大纲/.test(style);
    if (isHeading) {
      lines.push(`# ${text}`, '');
    } else {
      lines.push(text, '');
    }
  }
  if (!title) title = stripExt(name);
  lines.unshift(`# ${title}`, '');
  const text = normalizeText(lines.join('\n'));
  if (!text.replace(/^#.*$/gm, '').trim()) throw new Error('DOCX 里没有提取到可读文字');
  return { text, title, format: 'DOCX', notes: [] };
}

/* ------------------------------ PDF ------------------------------ */
type PdfLine = { y: number; x: number; text: string };

function pdfLineFromItems(items: any[]): PdfLine | null {
  const parts = items
    .filter((it) => typeof it.str === 'string' && it.str.length)
    .map((it) => ({ x: Number(it.transform?.[4] || 0), str: it.str as string, w: Number(it.width || 0) }))
    .sort((a, b) => a.x - b.x);
  if (!parts.length) return null;
  let s = '';
  let prevEnd = 0;
  for (const p of parts) {
    const str = p.str.replace(/\u00a0/g, ' ');
    if (!str.trim()) {
      if (s && !s.endsWith(' ')) s += ' ';
      continue;
    }
    const gap = p.x - prevEnd;
    if (s && !s.endsWith(' ') && gap > Math.max(1.5, p.w * 0.14)) {
      const nextCh = str.trimStart()[0] || '';
      if (!/[.,;:!?)\]}%]/.test(nextCh)) s += ' ';
    }
    s += str;
    prevEnd = p.x + p.w;
  }
  const text = clean(s);
  if (!text) return null;
  const y = Number(items[0].transform?.[5] || 0);
  const x = Number(items[0].transform?.[4] || 0);
  return { y, x, text };
}

async function extractPdf(buf: ArrayBuffer, name: string): Promise<ExtractedBook> {
  const pdfjs = await import('pdfjs-dist');
  const workerUrl = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
  const loadingTask = pdfjs.getDocument({ data: new Uint8Array(buf), useSystemFonts: true, disableFontFace: true });
  const doc = await loadingTask.promise;
  let title = stripExt(name);
  try {
    const meta: any = await doc.getMetadata();
    if (meta?.info?.Title && clean(String(meta.info.Title))) title = clean(String(meta.info.Title));
  } catch {}

  const out: string[] = [`# ${title}`, ''];
  let paragraph = '';
  const flush = () => {
    if (paragraph.trim()) out.push(clean(paragraph), '');
    paragraph = '';
  };
  let textChars = 0;

  for (let pageNo = 1; pageNo <= doc.numPages; pageNo++) {
    const page = await doc.getPage(pageNo);
    const content = await page.getTextContent();
    const raw: any[] = (content as any).items || [];
    const lines: PdfLine[] = [];
    // 按 y 坐标（行）聚合
    for (const it of raw) {
      if (!it || typeof it.str !== 'string' || !it.str.trim()) continue;
      const y = Number(it.transform?.[5] || 0);
      let line = lines.find((l) => Math.abs(l.y - y) <= 2.6);
      if (!line) {
        line = { y, x: 0, text: '' };
        (line as any).items = [];
        lines.push(line);
      }
      (line as any).items.push(it);
    }
    const built = lines
      .map((l) => pdfLineFromItems((l as any).items))
      .filter((l): l is PdfLine => !!l)
      .sort((a, b) => b.y - a.y);
    for (const l of built) {
      let lineText = l.text;
      if (!lineText) continue;
      if (/^[-—_]?\s*\d{1,4}\s*[-—_]?$/.test(lineText)) continue; // 页码
      textChars += lineText.replace(/\s/g, '').length;
      const h = headingOf(lineText);
      if (h && lineText.length <= 64 && !/[.?!,;:。？！，；：]$/.test(lineText)) {
        flush();
        out.push(`# ${h}`, '');
        continue;
      }
      const endsSentence = /[.!?。！？…]["'”’)\]]*$/.test(lineText);
      paragraph += (paragraph ? ' ' : '') + lineText;
      if (endsSentence) flush();
    }
    flush();
  }
  const numPages = doc.numPages;
  await doc.destroy();
  if (!textChars) {
    // 扫描版（整页图片）PDF：没有文字层，交给「离线 OCR 识别」通道处理
    const err: any = new Error('这个 PDF 没有文字层（扫描版 / 图片版），将用离线文字识别逐页读出课文。');
    err.code = 'OCR_NEEDED';
    err.pages = numPages;
    throw err;
  }
  return { text: normalizeText(out.join('\n')), title, format: 'PDF', notes: [] };
}

/* ------------------------------ ODT ------------------------------ */
function textFromOdtNode(node: Node): string {
  let s = '';
  const walk = (n: Node) => {
    if (n.nodeType === Node.TEXT_NODE) {
      s += n.textContent || '';
      return;
    }
    if (n.nodeType !== Node.ELEMENT_NODE) return;
    const el = n as Element;
    const local = (el.localName || el.tagName).toLowerCase();
    if (local === 'tab') {
      s += ' ';
      return;
    }
    if (local === 'line-break') {
      s += ' ';
      return;
    }
    if (local === 's') {
      s += ' ';
      return;
    }
    for (const c of Array.from(el.childNodes)) walk(c);
  };
  walk(node);
  return clean(s);
}

async function extractOdt(buf: ArrayBuffer, name: string): Promise<ExtractedBook> {
  const zip = await JSZip.loadAsync(buf);
  const file = zip.file('content.xml');
  if (!file) throw new Error('这个 ODT 缺少正文（content.xml）');
  const doc = parseXml(await file.async('string'));
  const lines: string[] = [];
  let title = '';
  const blocks = Array.from(doc.getElementsByTagName('*')).filter((el) => {
    const local = (el.localName || el.tagName).toLowerCase();
    return local === 'h' || local === 'p';
  });
  for (const el of blocks) {
    const text = textFromOdtNode(el);
    if (!text) continue;
    const local = (el.localName || el.tagName).toLowerCase();
    if (local === 'h') {
      lines.push(`# ${text}`, '');
    } else {
      lines.push(text, '');
    }
  }
  if (!title) {
    const meta = zip.file('meta.xml');
    if (meta) {
      try {
        const m = parseXml(await meta.async('string'));
        const t = firstByLocal(m, 'title');
        if (t) title = clean(t.textContent || '');
      } catch {}
    }
  }
  if (!title) title = stripExt(name);
  lines.unshift(`# ${title}`, '');
  const text = normalizeText(lines.join('\n'));
  if (!text.replace(/^#.*$/gm, '').trim()) throw new Error('ODT 里没有提取到可读文字');
  return { text, title, format: 'ODT', notes: [] };
}

/* ------------------------------ FB2 ------------------------------ */
function extractFb2(buf: ArrayBuffer, name: string): ExtractedBook {
  const raw = decodeBytes(buf);
  const doc = parseXml(raw);
  let title = '';
  const bookTitle = firstByLocal(doc, 'book-title');
  if (bookTitle) title = clean(bookTitle.textContent || '');
  if (!title) title = stripExt(name);
  const lines: string[] = [`# ${title}`, ''];
  const sections = allByLocal(doc, 'section');
  const pushParagraphs = (sec: Element, skipTitle: boolean) => {
    for (const child of Array.from(sec.children)) {
      const local = (child.localName || child.tagName).toLowerCase();
      if (skipTitle && local === 'title') continue;
      if (local === 'p') {
        const t = clean(child.textContent || '');
        if (t) lines.push(t, '');
      } else if (local === 'subtitle') {
        const t = clean(child.textContent || '');
        if (t) lines.push(t, '');
      }
    }
  };
  let count = 0;
  for (const sec of sections) {
    const titleEl = Array.from(sec.children).find((c) => (c.localName || c.tagName).toLowerCase() === 'title');
    const secTitle = titleEl ? clean(Array.from(titleEl.children).map((p) => p.textContent || '').join(' ')) : '';
    if (secTitle) lines.push(`# ${secTitle}`, '');
    pushParagraphs(sec, true);
    count++;
  }
  if (!count) {
    for (const p of allByLocal(doc, 'p')) {
      const t = clean(p.textContent || '');
      if (t) lines.push(t, '');
    }
  }
  const text = normalizeText(lines.join('\n'));
  if (!text.replace(/^#.*$/gm, '').trim()) throw new Error('FB2 里没有提取到可读文字');
  return { text, title, format: 'FB2', notes: [] };
}

/* ------------------------------ RTF（基础） ------------------------------ */
function extractRtf(buf: ArrayBuffer, name: string): ExtractedBook {
  let s = '';
  const bytes = new Uint8Array(buf);
  for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  // \uN? Unicode；\'hh 按 Latin-1 / GBK 由浏览器再解码较复杂，这里先尽力还原常见字符
  let out = '';
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === '\\') {
      const next = s[i + 1] || '';
      if (next === '\\' || next === '{' || next === '}') {
        out += next;
        i++;
        continue;
      }
      if (next === "'") {
        const hex = s.slice(i + 2, i + 4);
        const code = parseInt(hex, 16);
        if (!Number.isNaN(code)) out += String.fromCharCode(code);
        i += 3;
        continue;
      }
      if (next === 'u') {
        const m = s.slice(i + 2).match(/^(-?\d+)\s?/);
        if (m) {
          const code = parseInt(m[1], 10);
          out += String.fromCharCode(code < 0 ? code + 65536 : code);
          i += 2 + m[0].length;
          if (s[i + 1] === '?') i++;
          continue;
        }
      }
      const m = s.slice(i + 1).match(/^([a-zA-Z]+)(-?\d+)?\s?/);
      if (m) {
        const word = m[1];
        if (word === 'par' || word === 'line') out += '\n';
        else if (word === 'tab') out += '\t';
        i += m[0].length;
        continue;
      }
      i++;
      continue;
    }
    if (ch === '{' || ch === '}') continue;
    out += ch;
  }
  // 尝试把 \'hh 拼出的字节按 UTF-8 还原（英文 RTF 无影响）
  const text = normalizeText(out);
  if (!text) throw new Error('RTF 里没有提取到可读文字');
  return { text, title: stripExt(name), format: 'RTF', notes: ['RTF 为兼容解析，复杂排版可能丢失；如效果不理想请另存为 DOCX / EPUB / TXT。'] };
}

async function sniffFormat(buf: ArrayBuffer, name: string): Promise<string> {
  const e = extOf(name);
  if (e) return e;
  const u8 = new Uint8Array(buf, 0, Math.min(buf.byteLength, 8));
  if (u8[0] === 0x25 && u8[1] === 0x50 && u8[2] === 0x44 && u8[3] === 0x46) return 'pdf';
  if (u8[0] === 0x50 && u8[1] === 0x4b) {
    try {
      const zip = await JSZip.loadAsync(buf);
      if (zip.file('mimetype')) {
        const m = await zip.file('mimetype')!.async('string');
        if (m.includes('epub')) return 'epub';
      }
      if (zip.file('word/document.xml')) return 'docx';
      if (zip.file('content.xml')) return 'odt';
    } catch {}
    return 'zip';
  }
  return 'txt';
}

/** 读取一本电子书文件并抽取为“带章节标题的纯文本” */
export async function extractBookFile(file: File): Promise<ExtractedBook> {
  if (!file) throw new Error('没有选择文件');
  if (file.size === 0) throw new Error('这个文件是空的');
  if (file.size > 300 * 1024 * 1024) throw new Error('文件超过 300MB，建议先拆分或转换后再导入');
  const buf = await file.arrayBuffer();
  const fmt = await sniffFormat(buf, file.name || 'book.txt');
  if (!SUPPORTED.has(fmt)) {
    if (fmt === 'mobi' || fmt === 'azw' || fmt === 'azw3' || fmt === 'zip') {
      throw new Error(`暂不支持直接解析 .${fmt} 文件，请先转换成 EPUB / TXT / PDF 后再导入（软件支持 TXT、MD、EPUB、DOCX、PDF、HTML、FB2、ODT、RTF）。`);
    }
    throw new Error(`不支持 .${fmt} 类型；请选择 TXT、MD、EPUB、DOCX、PDF、HTML、FB2、ODT 或 RTF 书籍文件。`);
  }
  switch (fmt) {
    case 'txt':
    case 'text':
    case 'md':
    case 'markdown':
      return extractPlain(buf, file.name || 'book.txt');
    case 'html':
    case 'htm':
    case 'xhtml':
      return extractHtml(buf, file.name || 'book.html');
    case 'epub':
      return extractEpub(buf, file.name || 'book.epub');
    case 'docx':
      return extractDocx(buf, file.name || 'book.docx');
    case 'pdf':
      return extractPdf(buf, file.name || 'book.pdf');
    case 'odt':
      return extractOdt(buf, file.name || 'book.odt');
    case 'fb2':
      return extractFb2(buf, file.name || 'book.fb2');
    case 'rtf':
      return extractRtf(buf, file.name || 'book.rtf');
    default:
      throw new Error(`暂不支持 .${fmt} 类型`);
  }
}
