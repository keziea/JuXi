/**
 * 扫描版 PDF（图片型 PDF）文字识别结果的版面解析（纯函数，无任何依赖）
 * ------------------------------------------------------------------
 * 输入：逐页 OCR 结果（英文通道 eng 与中文通道 chi_sim 分开识别，各自带行/词坐标）。
 * 输出：按「课 / 篇」拆好的章节，每章是若干「英文句子 + 中文译文」配对。
 *
 * 设计要点（都是拿《新概念英语》1–4 册真实扫描页调出来的）：
 *  1. 英文通道（eng）读正文，中文通道（chi_sim）读「参考译文」——混着识别中文会崩，分开最准。
 *  2. 扫描页右侧常混进插画里的乱码词：按词级 x 坐标裁掉右栏（整页先判断有没有右栏噪声）。
 *  3. 正文行里出现不像英文词的碎片（单个字母、两位数全大写、带数字的）就当场截断该行。
 *  4. 「Lesson N 标题」起一课；读到 New words / Notes on / 参考译文 / Written exercises 就停正文。
 *  5. 先按「参考译文行」与英文句做动态规划对齐，再在行内按小句分配给同组的多个英文句。
 */

export interface OcrWord {
  t: string;
  x0: number;
  x1: number;
}

export interface OcrLine {
  t: string;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  c?: number;
  words?: OcrWord[];
}

export interface OcrPageData {
  page: number;
  w: number;
  h: number;
  eng?: OcrLine[];
  chi?: OcrLine[];
}

export interface OcrSentencePair {
  en: string;
  zh: string;
}

export interface OcrChapter {
  title: string;
  sentences: OcrSentencePair[];
}

export interface OcrBookResult {
  chapters: OcrChapter[];
  /** 识别出「Lesson N」标题的页码（1 起） */
  lessonPages: number[];
  sentenceCount: number;
  zhCount: number;
}

/* ------------------------------------------------------------------ */
/* 词法判断                                                            */
/* ------------------------------------------------------------------ */

/** 允许出现的 1–2 字母短词（小写比较） */
const SHORT_OK = new Set([
  'a', 'i', 'am', 'an', 'as', 'at', 'be', 'by', 'do', 'go', 'he', 'hi', 'if', 'in', 'is', 'it',
  'me', 'my', 'no', 'of', 'oh', 'ok', 'on', 'or', 'so', 'to', 'up', 'us', 'we',
  'mr', 'mrs', 'ms', 'dr', 'st', 'jr', 'sr'
]);
/** 全大写但确实正常的词（敬称 / 缩写） */
const CAPS_OK = new Set(['MR', 'MRS', 'MS', 'DR', 'ST', 'JR', 'SR', 'TV', 'OK', 'I', 'A', 'IF', 'IS', 'IT', 'HE', 'WE', 'NO', 'MY', 'YES', 'TO', 'IN', 'ON', 'AT', 'BY', 'DO', 'SO', 'UP', 'US', 'ME', 'OF', 'OR', 'AN', 'AS', 'BE', 'GO', 'HI']);
/** 可单独成句的单词 */
const ONE_WORD_OK = new Set(['yes', 'no', 'thanks', 'thank', 'hello', 'hi', 'sorry', 'please', 'goodbye', 'bye', 'ok', 'well', 'good', 'sure', 'right', 'fine', 'great', 'pardon', 'what', 'why', 'how', 'who']);
/** 撇号缩写里允许出现的单字母片段 */
const APOS_PARTS = new Set(['s', 't', 'd', 'm', 'll', 're', 've']);
/** 纯标点 token：直接忽略（不当乱码） */
const SOFT_PUNCT = /^['"‘’“”().,!?;:\-–—…]+$/;

function checkPart(p: string): boolean {
  if (p.length === 1) return p === 'I' || p === 'A' || p === 'a';
  if (p.length === 2) return SHORT_OK.has(p.toLowerCase());
  if (/^[A-Z]+$/.test(p)) return CAPS_OK.has(p); // 全大写多字母：基本是插画噪声（SAAS / PN）
  if (/^[a-z]+[A-Z]/.test(p) || /^[A-Z][a-z]*[A-Z]/.test(p)) return false; // 大小写乱跳（oP / cA）
  return true;
}

/** 这个词像不像正常英文单词；不像 → 说明遇到插画/表格乱码，该行到此截断 */
function isGoodToken(tok: string, asName = false): boolean {
  const raw = tok.trim();
  if (!raw) return true;
  if (SOFT_PUNCT.test(raw)) return true;
  // 括号、奇怪符号包着的碎片一律不要
  if (/[()[\]{}|/\\=<>+*~^_%$#@&¥£©«»]/.test(raw)) return false;
  let core = raw.replace(/^[("'“‘]+/, '').replace(/[)"'”’.,!?;:]+$/, '');
  if (!core) return true;
  if (/[0-9]/.test(core)) return false;
  if (/[^A-Za-z.'’-]/.test(core)) return false;
  if (asName) {
    // 说话人名牌：允许 MR.BLAKE / CHANG-WOO / MR. 这种
    return /^[A-Za-z][A-Za-z.'-]*$/.test(core);
  }
  if (core.includes('.')) {
    // 句中带点的只认常见缩写（Mr. / a.m.）
    return /^(Mr|Mrs|Ms|Dr|Prof|St|Jr|Sr|a\.m|p\.m)$/i.test(core);
  }
  // 撇号缩写：I'm / Here's / isn't / won't … 撇号后面的片段允许 s/t/d/m/re/ve/ll
  const aposParts = core.split(/['’]/).filter(Boolean);
  if (!aposParts.length) return false;
  // 连字符词：Chang-woo / well-known
  const hasHyphen = (seg: string) => seg.split('-').filter(Boolean).every(checkPart);
  if (!hasHyphen(aposParts[0])) return false;
  for (let i = 1; i < aposParts.length; i++) {
    const p = aposParts[i];
    if (APOS_PARTS.has(p.toLowerCase()) && p === p.toLowerCase()) continue;
    if (!hasHyphen(p)) return false;
  }
  return true;
}

/* ------------------------------------------------------------------ */
/* 行清洗                                                              */
/* ------------------------------------------------------------------ */

function lineTokens(l: OcrLine): { t: string; x0: number; x1: number }[] {
  if (Array.isArray(l.words) && l.words.length)
    return l.words.map((w) => ({ t: w.t.replace(/[‘’]/g, "'").replace(/[“”]/g, '"'), x0: w.x0, x1: w.x1 }));
  // 没有词级坐标：按宽度均分估算（兜底）
  const arr = l.t.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').split(/\s+/).filter(Boolean);
  const total = arr.reduce((n, s) => n + s.length + 1, 0) || 1;
  let x = l.x0;
  return arr.map((s) => {
    const w = ((s.length + 1) / total) * (l.x1 - l.x0);
    const item = { t: s, x0: x, x1: x + Math.max(1, w) };
    x += w;
    return item;
  });
}

/** 拼回可读文本：处理标点前的空格、引号、多余空白 */
function joinTokens(tokens: string[]): string {
  let s = '';
  for (const raw of tokens) {
    const t = raw.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, '-');
    if (!s) {
      s = t;
      continue;
    }
    const prev = s[s.length - 1];
    if (/^[.,!?;:%)]/.test(t) || prev === '(' || prev === '"' || prev === "'") s += t;
    else if (t === "'" || t === '"') s += t;
    else s += ' ' + t;
  }
  return s
    .replace(/\s+/g, ' ')
    .replace(/\s+([.,!?;:])/g, '$1')
    .replace(/\(\s+/g, '(')
    .replace(/\s+\)/g, ')')
    .replace(/' +(?=[A-Za-z])/g, "'")
    .replace(/([a-z])'\s*s\b/g, "$1's")
    .trim();
}

/** 修正 OCR 常见「粘连词」：Iam → I am、itisn't → it isn't、Thisis → This is */
const MERGE_PREFIX = new Set(['it', 'this', 'that', 'he', 'she', 'they', 'we', 'you', 'i', 'there', 'what', 'who', 'here', 'where', 'how']);
const MERGE_SUFFIX = ["isn't", "aren't", "is", 'are', 'am'];
const MERGE_SUFFIX_ANY = new Set(['isn’t', 'aren’t', 'wasn’t', 'don’t', 'doesn’t', 'didn’t', 'can’t', 'won’t']);
function demerge(text: string): string {
  return text
    .replace(/\bIam\b/g, 'I am')
    .replace(/\b(I|i)(am|'m)\b/g, '$1$2')
    .replace(/\b([A-Za-z]{2,10}?)(isn't|aren't|is|are|am)\b/g, (m, pre: string, suf: string) => {
      if (MERGE_PREFIX.has(pre.toLowerCase()) && MERGE_SUFFIX.includes(suf.toLowerCase())) return `${pre} ${suf}`;
      return m;
    })
    .replace(/\b([A-Za-z]{2,10}?)(isn’t|aren’t|wasn’t|don’t|doesn’t|didn’t|can’t|won’t)\b/gi, (m, pre: string, suf: string) => {
      if (MERGE_PREFIX.has(pre.toLowerCase()) && MERGE_SUFFIX_ANY.has(suf.toLowerCase())) return `${pre} ${suf}`;
      return m;
    });
}

interface CleanLine {
  text: string;
  y: number;
  x0: number;
  i: number;
}

const CJK = /[\u4e00-\u9fff]/;

function rightNoiseCount(lines: OcrLine[], w: number): number {
  let right = 0;
  for (const l of lines) if (l.x0 > w * 0.66) right++;
  return right;
}

/** 把一页的英文 OCR 行清洗成「像英文句子 / 句子片段」的行，按 y 从上到下排好 */
export function cleanEngLines(lines: OcrLine[] | undefined, w: number, h: number, minY = -1): CleanLine[] {
  if (!lines || !lines.length) return [];
  const noisy = rightNoiseCount(lines, w) >= 2;
  const cutoff = w * (noisy ? 0.66 : 0.97);
  const out: CleanLine[] = [];
  for (let li = 0; li < lines.length; li++) {
    const l = lines[li];
    if (l.y0 > h * 0.93) continue; // 页脚页码
    if (l.x0 > w * 0.6) continue; // 整行都在右栏
    if (minY >= 0 && l.y0 < minY) continue;
    if (CJK.test(l.t)) {
      // 含汉字的行（说明、中文标题）不走英文通道
      const cjkN = (l.t.match(/[\u4e00-\u9fff]/g) || []).length;
      if (cjkN >= 2) continue;
    }
    const toks = lineTokens(l).filter((t) => t.x0 < cutoff && t.x1 < cutoff + w * 0.04);
    const kept: string[] = [];
    for (let k = 0; k < toks.length; k++) {
      const t = toks[k].t.trim();
      if (!t) continue;
      const next = (toks[k + 1]?.t || '').trim();
      const asName = /^:$/.test(next) || /:$/.test(t);
      if (!isGoodToken(t, asName)) break;
      kept.push(t);
    }
    let text = joinTokens(kept);
    text = demerge(text);
    text = text.replace(/^[\s\-–—:;,.!*]+/, '').trim();
    if (!text) continue;
    // 句末标点后面只跟了一个 1–2 字符的碎尾（插画编号 I / A / x 之类）→ 截掉
    const tail = text.match(/^(.*[.!?]["')\]]*)\s+(\S+)$/);
    if (tail && tail[2].replace(/[^A-Za-z]/g, '').length <= 2) text = tail[1];
    if (!/[A-Za-z]{2,}/.test(text)) continue;
    if (text.split(/\s+/).length < 2) continue;
    out.push({ text, y: l.y0, x0: l.x0, i: li });
  }
  // 按 y 排序，但 y 几乎相同的行（OCR 行框错位 ±10px）保持 OCR 原始顺序
  const tol = h * 0.008;
  out.sort((a, b) => (Math.abs(a.y - b.y) <= tol ? a.i - b.i : a.y - b.y));
  return out;
}

/* ------------------------------------------------------------------ */
/* 标题与章节标记                                                      */
/* ------------------------------------------------------------------ */

export interface LessonHeading {
  no: number;
  title: string;
  y: number;
  raw: string;
}

// 「Lesson」偶尔会被 OCR 认成 Les.n / Leson / Less0n，统一放宽成 Les 开头 + 少量 OCR 杂字符
const LESSON_AT_RE = /^[\s"'‘’]*Les[a-zA-Z.]{0,4}\s*(\d{1,3})(?!\d)(.*)$/i;

/**
 * 目录页判定：目录（Contents）一页上会列出十几条「Lesson N 标题 …… 页码」，
 * 不排除的话每条都会被当成本书的一课，凭空多出一串垃圾单元。
 * 规则：页面上方出现 CONTENTS / 目录，或同页出现 ≥ 2 个不同的「Lesson N」行首 → 视为目录页。
 */
export function isTocPage(lines: OcrLine[] | undefined, w: number, h: number): boolean {
  if (!lines) return false;
  const seen = new Set<number>();
  for (const l of lines) {
    const t = l.t.trim();
    if (l.y0 < h * 0.3 && /^(table\s+of\s+)?contents\b/i.test(t)) return true;
    const m = t.match(LESSON_AT_RE);
    if (m) seen.add(Number(m[1]));
  }
  return seen.size >= 2;
}

/** 在英文 OCR 行里找「Lesson N 标题」标题行（位于页面左上角，排除右上角页眉、目录页、生词/注释页的页眉） */
export function findLessonHeading(lines: OcrLine[] | undefined, w: number, h: number): LessonHeading | null {
  if (!lines) return null;
  if (isTocPage(lines, w, h)) return null;
  // 生词 / 注释 / 译文页顶端也会印「Lesson N」页眉（偶数页在左、奇数页在右），那不是新一课的开始
  for (const l of lines) {
    const t = l.t.trim();
    if (l.y0 < h * 0.3 && /^(new\s+words\s+and\s+expressions|notes\s+on\s+the\s+text|written\s+exercises|summary\s+writing)\b/i.test(t)) return null;
  }
  const cands: { l: OcrLine; no: number; rest: string }[] = [];
  for (const l of lines) {
    if (l.y0 > h * 0.26 || l.y0 < h * 0.033 || l.x0 > w * 0.35) continue; // 顶部 3.3% 以内是页眉带
    const raw = l.t.trim();
    // 标题行必须以 Lesson 开头（前面最多带引号/空白），排除页眉或正文里提到 Lesson 的行
    const m = raw.match(LESSON_AT_RE);
    if (!m) continue;
    cands.push({ l, no: Number(m[1]), rest: (m[2] || '').trim() });
  }
  if (!cands.length) return null;
  cands.sort((a, b) => a.l.y0 - b.l.y0);
  const best = cands[0];
  const cjkAt = best.rest.search(CJK);
  const asciiPart = (cjkAt >= 0 ? best.rest.slice(0, cjkAt) : best.rest).trim();
  const title = cleanTitle(asciiPart);
  return { no: best.no, title: title || '', y: best.l.y0, raw: best.l.t };
}

/** 清洗标题文字："Are you a teacher? #REHIFL?" → "Are you a teacher?" */
function cleanTitle(asciiPart: string): string {
  const toks = asciiPart.split(/\s+/).filter(Boolean);
  const kept: string[] = [];
  for (const t of toks) {
    const bare = t.replace(/^[("'“‘]+/, '').replace(/[)"'”’.,!?;:]+$/, '');
    // 斜杠并列词（Give me/him/her/us/them a …）保留
    const slashOk = /^[A-Za-z]+(\/[A-Za-z]+)+$/.test(bare);
    if (!slashOk && !isGoodToken(t)) break;
    // 标题后面跟着的 2~4 位全大写字母多半是 OCR 误识的中文碎片（如 ZH / KNEE）
    if (kept.length >= 1 && /^[A-Z]{2,4}$/.test(bare)) break;
    kept.push(t);
  }
  let s = joinTokens(kept).replace(/^[\s.:;,]+/, '').trim();
  if (!s) return '';
  if (!/[.!?]$/.test(s)) {
    const m = s.match(/^(.*?[.!?])\s+(\S.*)$/);
    const lastTok = m ? m[1].split(/\s+/).pop() || '' : '';
    // Mr. / Mrs. 之类缩写里的点不算句子结束
    if (m && !/^(Mr|Mrs|Ms|Dr|Prof|St|Jr|Sr)\.$/i.test(lastTok)) s = m[1].trim();
  }
  if (!/\s/.test(s) && s.replace(/[^A-Za-z]/g, '').length > 6) return ''; // 连成一坨的（Isthisyour...?）
  if (s.length > 64) s = s.slice(0, 64);
  return s;
}

const LISTEN_RE = /listen\s+to\s+the\s+(tape|recording)|first\s+listen|listen\s+and\s+answer|listen\s+then\s+answer/i;
const STOP_RE =
  /^(new\s+words|words\s+and\s+expressions|notes\s+on\s+the|summary\s+writing|key\s+structures|special\s+difficulties|comprehension|written\s+exercises|oral\s+exercises|language\s+points|multiple\s+choice|sentence\s+structure|answer\s+these\s+questions|reference\s+translation|passage\s+\d|questions?\s+on\s+the\s+text|true\s+or\s+false|vocabulary|translation|topics?\s+for\s+discussion|writing|exercises)/i;
const HEADER_RE = /^(lesson\s*\d+|unit\s*\d+|part\s+\d+|page\s*\d+)$/i;

/* ------------------------------------------------------------------ */
/* 英文句切分 + 说话人前缀                                             */
/* ------------------------------------------------------------------ */

/** 英文分句（保护 Mr. / Dr. / a.m. 等缩写里的点） */
export function splitEnSentences(text: string): string[] {
  const t = text.replace(/\s+/g, ' ').trim();
  if (!t) return [];
  const prot = t.replace(/\b(Mr|Mrs|Ms|Dr|Prof|St|Jr|Sr|vs|etc|a\.m|p\.m)\./gi, (m) => m.replace('.', '§'));
  const parts = prot.match(/[^.!?]+(?:[.!?]+["')\]]*|$)/g) || [];
  const out: string[] = [];
  for (const raw of parts) {
    let p = raw
      .replace(/§/g, '.')
      .trim()
      .replace(/^["'\s(]+|["'\s)]+$/g, '')
      .replace(/[",\s]+$/, '')
      .replace(/[)\]}]+$/, '')
      .trim();
    if (!/[A-Za-z]{2,}/.test(p)) continue;
    const words = p.split(/\s+/).length;
    if (words < 2) {
      // 单词成句：Yes. / No. / Thanks. 之类；其余视为碎片
      const w = p.replace(/[^A-Za-z]/g, '').toLowerCase();
      if (!/[.!?]$/.test(p)) continue;
      if (!ONE_WORD_OK.has(w) && w.length < 4) continue;
    }
    // 句末补标点（OCR 常把句号丢掉）；重复句点（Chinese..）收成一个
    p = p.replace(/[.,;:]+$/, '').replace(/([.!?])\1+/g, '$1').trim();
    if (!/[.!?…]["')\]]*$/.test(p)) p = p + '.';
    out.push(p);
  }
  return out;
}

/** 去掉行首说话人："ROBERT : I am..." / "MR. BLAKE: This is..." */
function stripSpeaker(line: string): string {
  const t = line.replace(/^["'“‘(\s]+/, '').replace(/^[:\-–—]\s*/, '');
  const m = t.match(/^((?:MR|MRS|MS|DR)?\.?\s*[A-Z][A-Z.'\-]*(?:\s+[A-Z][A-Z.'\-]*){0,3})\s*:\s*(.+)$/);
  if (!m) return t;
  return m[2].trim();
}

/* ------------------------------------------------------------------ */
/* 中文清洗                                                            */
/* ------------------------------------------------------------------ */

function collapseCjkSpaces(s: string): string {
  let t = s.replace(/\s+/g, ' ');
  // OCR 把中文逐字拆开（「布 菜 克 先生」），反复合并直到不再变化（长行最多 12 轮）
  for (let i = 0; i < 12; i++) {
    const before = t;
    t = t.replace(/([\u4e00-\u9fff]) (?=[\u4e00-\u9fff])/g, '$1');
    t = t.replace(/([\u4e00-\u9fff])\s+([，。！？；：、])/g, '$1$2');
    t = t.replace(/([，。！？；：、])\s+(?=[\u4e00-\u9fff])/g, '$1');
    if (t === before) break;
  }
  return t;
}

/** 中文标点归一：半角 → 全角 */
function normZhPunct(s: string): string {
  return s
    .replace(/,/g, '，')
    .replace(/\?/g, '？')
    .replace(/!/g, '！')
    .replace(/;/g, '；')
    .replace(/:/g, '：')
    .replace(/\.(?!\d)/g, '。');
}

/** 清一条中文译文行；返回 null 表示不像译文 */
function cleanZhLine(raw: string): string | null {
  let s = collapseCjkSpaces(raw).trim();
  if (!s) return null;
  if (/lesson\s*\d+/i.test(s)) return null;
  // OCR 把人名 / 冒号认成乱码拼在行首（"HEL : 你好"、"FEE ; 你是做什么的"）→ 先切掉再统计汉字
  s = s.replace(/^[^\u4e00-\u9fff]{1,14}[：:;；,，]\s*/, '').trim();
  s = s.replace(/^[\u4e00-\u9fff]{1,8}\s*[：:;；]\s*(?=[\u4e00-\u9fff])/, '');
  // 汉字之间夹着的引号噪点（海 ” 伦 → 海伦）
  s = s.replace(/([\u4e00-\u9fff])\s*["'“”‘’]\s*(?=[\u4e00-\u9fff])/g, '$1');
  const cjkCount = (s.match(/[\u4e00-\u9fff]/g) || []).length;
  if (cjkCount < 2) return null;
  const visible = s.replace(/\s/g, '').length || 1;
  if (cjkCount / visible < 0.45) return null;
  s = normZhPunct(s);
  s = s.replace(/^[，。！？；：、\s"'“”‘’]+/, '');
  // 行首说话人"布莱克先生：/ 罗伯特:" → 去掉
  s = s.replace(/^([\u4e00-\u9fff·]{1,10})\s*[：；]\s*/, '');
  // 行中间混入的冒号（"谢谢你:你好吗"）→ 逗号
  s = s.replace(/([\u4e00-\u9fff])\s*：\s*(?=[\u4e00-\u9fff])/g, '$1，');
  // 去掉尾部乱码：保留到最后一个汉字 / 中文标点
  let last = -1;
  for (let i = s.length - 1; i >= 0; i--) {
    if (/[\u4e00-\u9fff。！？，；、）]/.test(s[i])) {
      last = i;
      break;
    }
  }
  if (last < 0) return null;
  s = s.slice(0, last + 1).replace(/^[，。、；：\s]+/, '');
  // 句末标点之后跟着的碎标点（"海伦。 ，" / "谢谢你。 ."）→ 截到最后一个句末标点
  const endM = s.match(/^.*[。！？!?]/);
  if (endM) s = endM[0];
  // 重复标点（OCR 把句号读成「。 。」）、括号内多余空格
  s = s
    .replace(/([。！？])\s*\1+/g, '$1')
    .replace(/。\s*[.．]/g, '。')
    .replace(/[(（]\s+/g, '(')
    .replace(/\s+[)）]/g, ')');
  if ((s.match(/[\u4e00-\u9fff]/g) || []).length < 2) return null;
  // 译文行得是完整句子：有句末标点，或够长（过滤「海伦」这种碎片）
  const hasEnd = /[。！？…]["'”’）]?$/.test(s);
  if (!hasEnd && (s.match(/[\u4e00-\u9fff]/g) || []).length < 8) return null;
  return s;
}

/** 中文切小句：按 ，。！？；、 切开，去掉尾部逗号顿号分号，保留句末标点 */
export function splitZhClauses(zh: string): string[] {
  const parts = zh.match(/[^，。！？；、]+[，。！？；、]?/g) || [];
  const out: string[] = [];
  for (const p of parts) {
    let c = p.trim().replace(/[，、；]+$/, '');
    c = c.replace(/^[，、；：。！？\s]+/, '');
    if ((c.match(/[\u4e00-\u9fff]/g) || []).length >= 1) out.push(c);
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* 按页整理                                                            */
/* ------------------------------------------------------------------ */

interface PreparedPage {
  page: OcrPageData;
  heading: LessonHeading | null;
  eng: CleanLine[];
  chi: OcrLine[];
}

function preparePage(p: OcrPageData): PreparedPage {
  const heading = findLessonHeading(p.eng, p.w, p.h);
  const eng = cleanEngLines(p.eng, p.w, p.h, heading ? heading.y + 8 : -1).filter((l) => {
    const t = l.text.trim();
    if (HEADER_RE.test(t)) return false;
    if (/^lesson\s*\d+/i.test(t)) return false;
    return true;
  });
  const chi: OcrLine[] = [];
  for (const l of p.chi || []) {
    if (l.y0 > p.h * 0.93) continue;
    if (l.x0 > p.w * 0.5) continue;
    chi.push(l);
  }
  chi.sort((a, b) => a.y0 - b.y0);
  return { page: p, heading, eng, chi };
}

/** 这一页英文识别完后，是否还需要再跑一遍中文通道（中文最费时间） */
export function pageNeedsChinese(p: OcrPageData): boolean {
  if (isTocPage(p.eng, p.w, p.h)) return false; // 目录页没有译文可读
  const heading = findLessonHeading(p.eng, p.w, p.h);
  if (!heading) return true;
  const all = (p.eng || []).map((l) => l.t).join(' ').toLowerCase();
  // 单页一课的书（如新概念二 / 三 / 四册）：同一页就有生词 / 注释 / 译文
  return /new words|notes on the text|summary writing|written exercises|reference translation|key structures/.test(all);
}

/* ------------------------------------------------------------------ */
/* 正文抽取                                                            */
/* ------------------------------------------------------------------ */

interface BodyGroup {
  /** 这一组（一个说话人回合 / 一个自然段块）里的英文行 */
  lines: string[];
  /** 是否是一段对话（组首是 "NAME:" 说话人行） */
  speaker: boolean;
}

const SPEAKER_LINE_RE = /^(?:(?:MR|MRS|MS|DR)\.?\s*)?[A-Z][A-Z.'\-]*(?:\s+[A-Z][A-Z.'\-]*){0,3}\s*:\s*\S/;

function extractEnglishBody(pages: PreparedPage[], startIdx: number, endIdx: number): BodyGroup[] {
  let state: 'pre' | 'body' | 'done' = 'pre';
  let listenY: number | null = null;
  const items: { text: string; speaker: boolean }[] = [];

  for (let i = startIdx; i <= endIdx && state !== 'done'; i++) {
    const pg = pages[i];
    if (i > startIdx && pg.heading) break; // 下一课开始了
    const startY = i === startIdx && pg.heading ? pg.heading.y + 8 : 0;
    for (const l of pg.eng) {
      if (l.y < startY) continue;
      let t = l.text.trim();
      if (!t || HEADER_RE.test(t)) continue;
      if (/^lesson\s*\d+/i.test(t)) continue;
      if (LISTEN_RE.test(t)) {
        listenY = l.y;
        continue;
      }
      if (STOP_RE.test(t)) {
        state = 'done';
        break;
      }
      if (state === 'pre') {
        const nearListen = listenY !== null && l.y - listenY <= 130;
        if (nearListen && /\?["')\]]?$/.test(t)) continue; // "听录音，然后回答问题。Why ...?" 的提问行
        state = 'body';
      }
      if (state === 'body') {
        // 练习题编号（"1 Is this your pen?"）去掉编号保留句子
        t = t.replace(/^\d{1,2}[.)]\s*/, '').replace(/^["'“‘(\s]+/, '');
        if (!t) continue;
        const isSpeaker = SPEAKER_LINE_RE.test(t);
        const body = stripSpeaker(t);
        if (body) items.push({ text: body, speaker: isSpeaker });
      }
    }
  }
  // 同一句被 OCR 读了两遍（"I'm an engi" + "I'm an engineer."）：去掉被下一段原样续写的半截，
  // 同时把「半截所在行的说话人标记」让给下一段（否则下一段会被并进上一回合）。
  const clean: { text: string; speaker: boolean }[] = [];
  for (let i = 0; i < items.length; i++) {
    const cur = items[i];
    const next = items[i + 1];
    const dup = next && cur.text.length >= 6 && next.text.length > cur.text.length && next.text.startsWith(cur.text);
    if (dup) {
      next.speaker = next.speaker || cur.speaker;
      continue;
    }
    clean.push({ text: cur.text, speaker: cur.speaker });
  }

  // 分组：对话按「说话人一行」分回合（缩进的续行并进同一回合）；
  //       叙述文按「上一行已经是完整句」断段（折行并进同一段）。
  const dialogue = clean.filter((x) => x.speaker).length >= 2;
  const groups: BodyGroup[] = [];
  for (const it of clean) {
    if (it.speaker) {
      groups.push({ lines: [it.text], speaker: true });
      continue;
    }
    const last = groups[groups.length - 1];
    if (dialogue) {
      if (!last) groups.push({ lines: [it.text], speaker: false });
      else last.lines.push(it.text);
    } else {
      const lastLine = last && last.lines[last.lines.length - 1];
      if (!last || /[.!?]["')\]]?$/.test(lastLine || '')) groups.push({ lines: [it.text], speaker: false });
      else last.lines.push(it.text);
    }
  }
  return groups;
}

export interface ZhLine {
  text: string;
  clauses: string[];
}

function extractChineseLines(pages: PreparedPage[], startIdx: number, endIdx: number): ZhLine[] {
  const out: ZhLine[] = [];
  for (let i = startIdx; i <= endIdx; i++) {
    const pg = pages[i];
    if (i > startIdx && pg.heading) break;
    let startY = -1;
    for (const l of pg.chi) {
      const s = collapseCjkSpaces(l.t);
      // 「参考译文」栏目标题：去掉空格与标点噪点（OCR 常读成「参考 译文 ，」或「参考 译文」）后就是这几个字
      const bare = s.replace(/[\s，,。.、；;:：!！?？"'“”‘’|_—\-]/g, '');
      if (bare.length <= 8 && (/^(参考译文|参考|译文)$/.test(bare) || (/参考/.test(bare) && /译文/.test(bare)))) {
        startY = l.y0;
        break;
      }
    }
    if (startY < 0) {
      // 有的页「参考译文」标题根本没被识别出来：靠版式兜底——注释区与译文区之间有一段明显的大空行
      const cand = pg.chi.filter((l) => !!cleanZhLine(l.t)).sort((a, b) => a.y0 - b.y0);
      for (let k = 2; k < cand.length; k++) {
        const firstLine = cleanZhLine(cand[k].t) || '';
        const cjk = (firstLine.match(/[\u4e00-\u9fff]/g) || []).length;
        // 译文首行必须是实打实的一整句中文，拦掉练习页里零星的乱码
        if (cjk < 6) continue;
        if (cand[k].y0 - cand[k - 1].y0 > pg.page.h * 0.055 && cand[k].y0 > pg.page.h * 0.2) {
          startY = cand[k].y0 - 1;
          break;
        }
      }
    }
    if (startY < 0) continue; // 这一页没有译文栏
    for (const l of pg.chi) {
      if (l.y0 <= startY + 4) continue;
      const c = cleanZhLine(l.t);
      if (!c) continue;
      const clauses = splitZhClauses(c);
      if (!clauses.length) continue;
      out.push({ text: c, clauses });
    }
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* 中英对齐（篇幅比例 + 动态规划）                                     */
/* ------------------------------------------------------------------ */

function enWeight(s: string): number {
  return s.split(/\s+/).length * 1.55;
}
function zhLen(s: string): number {
  return (s.match(/[\u4e00-\u9fff]/g) || []).length;
}

/** 字符串切分辅助：把一条中文行按小句切成 k 份（k 份对应同组的 k 个英文句） */
export function splitByClauses(line: ZhLine, k: number): string[] {
  if (k <= 1) return [line.text];
  const cl = line.clauses;
  // 先按句（。！？）分组：正好 k 句最理想（"是的，我是法国人。" 2 句 → 是的 / 我是法国人。）
  const sentences: string[] = [];
  let buf = '';
  for (const c of cl) {
    buf += c;
    if (/[。！？!?…]["'”’）]?$/.test(c)) {
      sentences.push(buf);
      buf = '';
    }
  }
  if (buf.trim()) sentences.push(buf);
  if (sentences.length === k) return sentences;
  if (cl.length === k) return cl.slice();
  if (sentences.length > k) {
    // 句子比英文句多：按篇幅把相邻句并成 k 份
    const total = sentences.reduce((n, c) => n + zhLen(c), 0);
    const res: string[] = [];
    let acc = 0;
    let idx = 0;
    for (let g = 0; g < k; g++) {
      const target = (total * (g + 1)) / k;
      let b = '';
      while (idx < sentences.length && (g === k - 1 || acc + zhLen(sentences[idx]) <= target + 0.5)) {
        b += sentences[idx];
        acc += zhLen(sentences[idx]);
        idx++;
      }
      res.push(b || sentences[Math.min(sentences.length - 1, idx)] || line.text);
    }
    return res;
  }
  if (cl.length < k) {
    // 小句比 k 还少（OCR 丢了标点）：尽量按句补齐
    const res: string[] = [];
    for (let i = 0; i < k; i++) res.push(sentences[Math.min(sentences.length - 1, i)] || cl[Math.min(cl.length - 1, i)] || line.text);
    return res;
  }
  // 句子数 < k < 小句数：按小句篇幅均分
  const total = cl.reduce((n, c) => n + zhLen(c), 0);
  const res: string[] = [];
  let acc = 0;
  let idx = 0;
  for (let g = 0; g < k; g++) {
    const target = (total * (g + 1)) / k;
    let b = '';
    while (idx < cl.length && (g === k - 1 || acc + zhLen(cl[idx]) <= target + 0.5)) {
      b += cl[idx];
      acc += zhLen(cl[idx]);
      idx++;
    }
    res.push(b || cl[Math.min(cl.length - 1, idx)] || line.text);
  }
  return res;
}

/** 把若干中文小句拼回一句话（前一小句没标点就补逗号） */
function joinClauses(parts: string[]): string {
  let s = '';
  for (const p of parts) {
    if (!s) {
      s = p;
      continue;
    }
    if (/[，。！？；：、]$/.test(s)) s += p;
    else s += '，' + p;
  }
  return s.replace(/[，、；]+$/, '').trim();
}

/**
 * 回合级对齐：把英文「回合组」与中文「译文行」做动态规划配对，返回与全部英文句一一对应的中文数组。
 *  1 回合 ↔ 1 行（组内多句按句号 / 逗号小句拆开分配）
 *  1 回合 ↔ 2 行（OCR 把一回合的译文拆成两行 → 先拼回一行再拆）
 *  2 回合 ↔ 1 行（OCR 把两回合译文并成一行）
 *  1 回合 ↔ 0 行（这一回合缺译文）/ 0 回合 ↔ 1 行（多出来的中文行丢掉）
 */
export function alignGroups(enGroups: string[][], zhLines: ZhLine[], pathOut?: string[]): string[] {
  const n = enGroups.length;
  const m = zhLines.length;
  const totalEn = enGroups.reduce((a, g) => a + g.length, 0);
  if (!totalEn) return [];
  if (!m) return new Array<string>(totalEn).fill('');

  const gW = enGroups.map((g) => g.reduce((a, s) => a + enWeight(s), 0));
  const zhW = zhLines.map((z) => Math.max(1, zhLen(z.text)));
  const flat = (from: number, lines: ZhLine[], k: number): string[] => {
    // 把 from 起的 k 句英文对应的中文行（可能多行）拆成 k 份
    const clauses: string[] = [];
    for (const l of lines) clauses.push(...l.clauses);
    const joined = joinClauses(lines.map((l) => l.text));
    const synthetic: ZhLine = { text: joined, clauses };
    if (k <= 1) return [joined];
    return splitByClauses(synthetic, k);
  };

  let pairs: { gis: number[]; j: number; lines: number }[] = [];
  if (n === m) {
    for (let i = 0; i < n; i++) pairs.push({ gis: [i], j: i, lines: 1 });
  } else {
    const INF = 1e9;
    const dp: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(INF));
    const op: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(-1));
    dp[0][0] = 0;
    const cost = (a: number, b: number) => Math.min(Math.abs(a - b) / Math.max(1, (a + b) / 2), 1.6);
    const relax = (i2: number, j2: number, v: number, code: number) => {
      if (v < dp[i2][j2]) {
        dp[i2][j2] = v;
        op[i2][j2] = code;
      }
    };
    for (let i = 0; i <= n; i++) {
      for (let j = 0; j <= m; j++) {
        const cur = dp[i][j];
        if (cur >= INF) continue;
        if (i < n && j < m) relax(i + 1, j + 1, cur + cost(gW[i], zhW[j]), 0); // 1:1
        if (i < n && j + 1 < m) relax(i + 1, j + 2, cur + cost(gW[i], zhW[j] + zhW[j + 1]) + 0.18, 1); // 1:2
        if (i + 1 < n && j < m) relax(i + 2, j + 1, cur + cost(gW[i] + gW[i + 1], zhW[j]) + 0.18, 2); // 2:1
        if (i < n) relax(i + 1, j, cur + 1.2, 3); // 1:0
        if (j < m) relax(i, j + 1, cur + 0.9, 4); // 0:1
      }
    }
    if (pathOut) pathOut.push(`TOTAL=${dp[n][m].toFixed(2)}`);
    let i = n;
    let j = m;
    while (i > 0 || j > 0) {
      const o = op[i][j];
      if (o === 0) {
        pairs.push({ gis: [i - 1], j: j - 1, lines: 1 });
        i--;
        j--;
      } else if (o === 1) {
        pairs.push({ gis: [i - 1], j: j - 2, lines: 2 });
        i--;
        j -= 2;
      } else if (o === 2) {
        pairs.push({ gis: [i - 2, i - 1], j: j - 1, lines: 1 });
        i -= 2;
        j--;
      } else if (o === 3) {
        pairs.push({ gis: [i - 1], j: -1, lines: 0 });
        i--;
      } else if (o === 4) {
        j--;
      } else break;
    }
    pairs.reverse();
  }

  const out: string[] = [];
  const clean = (z: string) => z.replace(/[，、；]+$/, '').trim();
  for (const p of pairs) {
    const k = p.gis.reduce((a, gi) => a + enGroups[gi].length, 0);
    if (p.lines === 0) {
      for (let t = 0; t < k; t++) out.push('');
      continue;
    }
    const lines = zhLines.slice(p.j, p.j + p.lines);
    const segs = flat(p.j, lines, k);
    for (const s of segs) out.push(clean(s));
  }
  return out.slice(0, totalEn);
}

/* ------------------------------------------------------------------ */
/* 主入口                                                              */
/* ------------------------------------------------------------------ */

/** 把译文行按句（。！？）拆成句子单元（叙述文按句对齐用） */
function toZhSentences(zhLines: ZhLine[]): ZhLine[] {
  const out: ZhLine[] = [];
  for (const l of zhLines) {
    let buf = '';
    let cl: string[] = [];
    for (const c of l.clauses) {
      buf += c;
      cl.push(c);
      if (/[。！？!?…]["'”’）]?$/.test(c)) {
        out.push({ text: buf, clauses: cl });
        buf = '';
        cl = [];
      }
    }
    if (buf.trim()) out.push({ text: buf, clauses: cl });
  }
  return out;
}

/** 测试用：看某一课的英文回合组、中文行原始抽取结果 */
export function debugExtract(pagesIn: OcrPageData[], lessonNo: number) {
  const ps = pagesIn.slice().sort((a, b) => a.page - b.page).map(preparePage);
  const idx = ps.findIndex((p) => p.heading && p.heading.no === lessonNo);
  if (idx < 0) return null;
  let end = ps.length - 1;
  for (let k = idx + 1; k < ps.length; k++) if (ps[k].heading) { end = k - 1; break; }
  const groups = extractEnglishBody(ps, idx, end);
  const enGroups = groups.map((g) => splitEnSentences(g.lines.join(' '))).filter((g) => g.length > 0);
  return { groups, enGroups, en: enGroups.flat(), zhLines: extractChineseLines(ps, idx, end) };
}

interface LessonSpan {
  start: number;
  end: number;
  heading: LessonHeading;
}

export function parseOcrPages(input: OcrPageData[]): OcrBookResult {
  const pages = input
    .slice()
    .sort((a, b) => a.page - b.page)
    .map(preparePage);

  const lessonPages: number[] = [];
  const spans: LessonSpan[] = [];
  pages.forEach((pg, idx) => {
    if (pg.heading) {
      lessonPages.push(pg.page.page);
      spans.push({ start: idx, end: pages.length - 1, heading: pg.heading });
    }
  });
  for (let k = 0; k + 1 < spans.length; k++) spans[k].end = spans[k + 1].start - 1;

  const chapters: OcrChapter[] = [];
  let sentenceCount = 0;
  let zhCount = 0;

  for (const sp of spans) {
    const groups = extractEnglishBody(pages, sp.start, sp.end);
    // 对话课：回合（说话人换人即一组）为对齐单位；叙述课：一句话为对齐单位
    const dialogue = groups.filter((g) => g.speaker).length >= 2;
    const enGroups = dialogue
      ? groups.map((g) => splitEnSentences(g.lines.join(' '))).filter((g) => g.length > 0)
      : groups.flatMap((g) => splitEnSentences(g.lines.join(' '))).map((s) => [s]);
    const enList = enGroups.flat();
    if (!enList.length) continue;
    const zhLines = extractChineseLines(pages, sp.start, sp.end);
    const zhUnits = dialogue ? zhLines : toZhSentences(zhLines);
    const zhList = alignGroups(enGroups, zhUnits);

    const sentences: OcrSentencePair[] = [];
    for (let i = 0; i < enList.length; i++) {
      const en = enList[i].replace(/\s+/g, ' ').trim();
      const zh = (zhList[i] || '').trim();
      if (!en) continue;
      sentences.push({ en, zh });
      sentenceCount++;
      if (zh) zhCount++;
    }
    if (!sentences.length) continue;
    const h = sp.heading;
    const title = h.title && !/^lesson\s*\d+/i.test(h.title) ? `Lesson ${h.no} ${h.title}` : `Lesson ${h.no}`;
    chapters.push({ title, sentences });
  }
  return { chapters, lessonPages, sentenceCount, zhCount };
}
