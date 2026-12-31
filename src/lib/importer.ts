import { BookMeta, Chunk, Role, Sentence, Unit } from '../types';

const ROLE_BY_ZH: Record<string, Role> = {
  主语: 'subj', 谓语: 'verb', 宾语: 'obj', 表语: 'pred', 定语: 'attr',
  状语: 'adv', 补语: 'comp', 连词: 'conn', 引导词: 'conn', 独立: 'excl'
};

const CONNECTORS = new Set([
  'and', 'but', 'or', 'so', 'because', 'although', 'though', 'if', 'when', 'while', 'unless',
  'since', 'until', 'before', 'after', 'than', 'as', 'that', 'which', 'who', 'whom', 'whose', 'where'
]);
const PREPS = new Set([
  'in', 'on', 'at', 'for', 'to', 'with', 'from', 'by', 'of', 'about', 'behind', 'near', 'under',
  'over', 'into', 'during', 'between', 'among', 'without', 'through', 'toward', 'towards', 'across', 'around', 'against', 'off', 'up', 'down', 'out'
]);
const TIME_ADV = new Set(['yesterday', 'today', 'tomorrow', 'now', 'always', 'usually', 'often', 'sometimes', 'never', 'already', 'still', 'just', 'soon', 'here', 'there', 'very', 'too', 'also', 'only', 'both', 'all']);
const AUX = new Set([
  'am', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'do', 'does', 'did', "don't", "doesn't", "didn't",
  'have', 'has', 'had', "haven't", "hasn't", "hadn't", 'will', 'would', "won't", "wouldn't", 'shall', 'should', "shouldn't",
  'can', 'could', "can't", "couldn't", 'may', 'might', 'must', "mustn't", 'not'
]);
const SUBJ_PRON = new Set(['i', 'you', 'he', 'she', 'it', 'we', 'they', 'there', 'this', 'that', 'these', 'those', 'my', 'our', 'your', 'his', 'her', 'its', 'their']);

function coreTok(t: string): string {
  return t.toLowerCase().replace(/[^a-z']/g, '');
}

/** 自动拆解：按连词、介词、时间副词、助动词切成语块，并给一个保守的成分猜测（仅供参考） */
export function autoChunks(en: string): Chunk[] {
  const toks = en.trim().split(/\s+/).filter(Boolean);
  if (!toks.length) return [];
  const groups: string[][] = [];
  let cur: string[] = [];
  const flush = () => {
    if (cur.length) {
      groups.push(cur);
      cur = [];
    }
  };
  for (let i = 0; i < toks.length; i++) {
    const tk = toks[i];
    const c = coreTok(tk);
    const isConn = CONNECTORS.has(c);
    const isPrep = PREPS.has(c);
    const isAux = AUX.has(c);
    const isTime = TIME_ADV.has(c);
    if (cur.length && (isConn || isPrep || isTime || isAux) && !(isAux && cur.length === 1 && AUX.has(coreTok(cur[0])))) {
      flush();
    }
    cur.push(tk);
    // 连词/介词短语只吃下一个词（若是冠词则再吃一个名词）；让 "to the library" 留在同一块
    if (isPrep) {
      const next = toks[i + 1] ? coreTok(toks[i + 1]) : '';
      if (next === 'the' || next === 'a' || next === 'an' || next === 'his' || next === 'her' || next === 'my' || next === 'our' || next === 'their' || next === 'this' || next === 'that') {
        if (toks[i + 1]) {
          cur.push(toks[i + 1]);
          i++;
          if (toks[i + 1] && !/[.,!?;:]$/.test(toks[i + 1])) {
            cur.push(toks[i + 1]);
            i++;
          }
        }
      } else if (toks[i + 1] && !CONNECTORS.has(coreTok(toks[i + 1])) && !AUX.has(coreTok(toks[i + 1])) && !SUBJ_PRON.has(coreTok(toks[i + 1]))) {
        cur.push(toks[i + 1]);
        i++;
      }
      flush();
    }
  }
  flush();

  let seenVerb = false;
  return groups.map((g, gi) => {
    const text = g.join(' ');
    const c0 = coreTok(g[0]);
    let r: Role = 'adv';
    if (CONNECTORS.has(c0)) r = 'conn';
    else if (gi === 0 && (SUBJ_PRON.has(c0) || /^[A-Z]/.test(g[0]))) r = 'subj';
    else if (g.some((t) => AUX.has(coreTok(t)))) {
      r = AUX.has(c0) || g.some((t) => /ing$|ed$/.test(coreTok(t))) ? 'verb' : seenVerb ? 'adv' : 'verb';
      seenVerb = true;
    } else if (!seenVerb && gi === 1) {
      r = 'verb';
      seenVerb = true;
    } else if (seenVerb && r === 'adv' && gi === 2) r = 'obj';
    return { t: text, r, g: '自动拆解（可在导入时手动词性标注）' };
  });
}

function parseChunksField(field: string): Chunk[] | null {
  const parts = field.split(/\s*\/\s*/).filter(Boolean);
  if (!parts.length) return null;
  return parts.map((p) => {
    const m = p.match(/^\[(主语|谓语|宾语|表语|定语|状语|补语|连词|引导词|独立)\]\s*(.+)$/);
    if (m) return { t: m[2].trim(), r: ROLE_BY_ZH[m[1]], g: '导入时手动标注' };
    return { t: p.trim(), r: 'adv' as Role, g: '导入语块' };
  });
}

export interface ParseResult {
  title: string;
  sentences: Sentence[];
  errors: string[];
}

/** 导入格式：每行一句「英文 ||| 中文」（也接受制表符或中文竖线分隔）；可选第三栏「语块 / 语块」 */
export function parseCourse(text: string, fallbackTitle = '我的导入课程'): ParseResult {
  const lines = text.replace(/\r/g, '').split('\n');
  let title = '';
  const sentences: Sentence[] = [];
  const errors: string[] = [];
  let n = 0;
  let pendingEn = '';
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith('#')) {
      if (!title) title = line.replace(/^#+\s*/, '').trim();
      continue;
    }
    // 分隔：||| 或 制表符
    let parts = line.split(/\s*\|\|\|\s*|\t+/);
    if (parts.length === 1) {
      if (/[\u4e00-\u9fff]/.test(line) && pendingEn) {
        parts = [pendingEn, line];
        pendingEn = '';
      } else if (!/[\u4e00-\u9fff]/.test(line)) {
        pendingEn = line;
        continue;
      } else {
        errors.push(`第 ${n + 1} 条附近缺少英文：${line.slice(0, 24)}`);
        continue;
      }
    }
    const en = (parts[0] || '').replace(/^\d+[.、)]\s*/, '').trim();
    const zh = (parts[1] || '').trim();
    if (!en) continue;
    if (!/[a-zA-Z]/.test(en)) {
      errors.push(`不是英文句子：${en.slice(0, 24)}`);
      continue;
    }
    let chunks: Chunk[] | null = null;
    if (parts[2]) chunks = parseChunksField(parts[2]);
    if (!chunks || chunks.map((c) => c.t).join(' ') !== en) chunks = autoChunks(en);
    n++;
    sentences.push({
      id: `imp-${Date.now().toString(36)}-${n}`,
      en,
      zh,
      chunks,
      tip: '导入句子：语块由程序自动拆解，仅作断句参考。'
    });
  }
  return { title: title || fallbackTitle, sentences, errors };
}

export function buildImportedUnit(text: string, name: string): { unit: Unit | null; errors: string[]; count: number } {
  const res = parseCourse(text, name || '我的导入课程');
  if (!res.sentences.length) return { unit: null, errors: res.errors, count: 0 };
  const id = `imp-${Date.now().toString(36)}`;
  const unit: Unit = {
    id,
    pack: '我的导入',
    level: '自定',
    title: res.title || name || '我的导入课程',
    subtitle: `${res.sentences.length} 句 · 自动拆解`,
    pattern: '用户导入内容',
    guide: [{ h: '关于导入课程', b: '语块与成分由规则自动推断，仅作断句与拼块练习使用，不代表严格语法标注。' }],
    sentences: res.sentences,
    auto: true
  };
  return { unit, errors: res.errors, count: res.sentences.length };
}

/* =========================================================================
   书籍导入：把一整本书（txt / md / 粘贴文本）按「单元 / 课 / 章」自动分章，
   每章成为一个可独立选择玩法的单元（Unit），自动拆块；支持中英对照、
   仅英文、英文 ||| 中文 混排。
   ========================================================================= */

export interface BookChapter {
  title: string;
  sentences: Omit<Sentence, 'id'>[];
}

export interface ParsedBook {
  title: string;
  chapters: BookChapter[];
  errors: string[];
}

/** 英文分词成句（保护 Mr. / Dr. 等缩写里的点） */
export function splitEnSentences(text: string): string[] {
  const t = text.replace(/\s+/g, ' ').trim();
  if (!t) return [];
  const prot = t.replace(/\b(Mr|Mrs|Ms|Dr|Prof|St|Jr|Sr|vs|etc|a\.m|p\.m)\./gi, (m) => m.replace('.', '§'));
  const parts = prot.match(/[^.!?]+(?:[.!?]+["'”’)\]]*|$)/g) || [];
  return parts.map((p) => p.replace(/§/g, '.').trim()).filter((p) => /[A-Za-z]/.test(p));
}

/** 中文分句：按 。！？ 切句并保留句末标点 */
export function splitZhSentences(text: string): string[] {
  const t = text.replace(/\s+/g, ' ').trim();
  if (!t) return [];
  const parts = t.match(/[^。！？!?…]+[。！？!?…]*/g) || [];
  return parts.map((p) => p.trim()).filter((p) => /[\u4e00-\u9fff]/.test(p));
}

/** 判断一行是不是「章节标题」，并返回标题文本（不是则返回 null） */
export function headingOf(rawLine: string): string | null {
  const line = rawLine.trim();
  if (!line) return null;
  // markdown 标题
  const md = line.match(/^#{1,6}\s+(.+)$/);
  if (md) return md[1].trim();
  // Lesson 1 / Unit 2 / Chapter 3 / Module 1 / Part 2 ...
  if (/^(lesson|unit|chapter|part|module|section|text|passage|dialogue|reading)\b/i.test(line) && line.length <= 60 && !/[.?!。？]$/.test(line)) {
    return line;
  }
  // 第一课 / 第 2 单元 / 第三章 ...
  if (/^第\s*[0-9一二三四五六七八九十百零两]+\s*[课单元章节讲篇回]/.test(line) && line.length <= 40) return line;
  // 1. 标题 / 1、标题 / (1) 标题（短且不以句末标点结尾，才当标题）
  const num = line.match(/^\(?\d{1,3}\)?[、.．)）]\s*(.+)$/);
  if (num && num[1].length <= 28 && !/[.?!。？！]$/.test(num[1]) && /[\u4e00-\u9fffA-Za-z]/.test(num[1])) return num[1].trim();
  // 全大写英文短行（如 EXERCISES / LESSON ONE）
  if (line.length <= 40 && /[A-Z]{2,}/.test(line) && !/[a-z]/.test(line) && !/[.?!]$/.test(line)) return line;
  return null;
}

function stripLeadingNumber(s: string): string {
  return s.replace(/^\s*(?:\(?\d{1,3}\)?[、.．)）]|[·•\-–*])\s*/, '').trim();
}

/** 把一章的原始文本行解析成「英文 + 中文」句子对（无中文的句子 zh 为空） */
function parseChapterLines(lines: string[]): Omit<Sentence, 'id'>[] {
  const out: Omit<Sentence, 'id'>[] = [];
  const enBuf: string[] = [];
  const zhBuf: string[] = [];
  const seen = new Set<string>();

  const push = (en: string, zh: string) => {
    const e = en.trim();
    if (!e || !/[A-Za-z]/.test(e)) return;
    const key = e.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    out.push({ en: e, zh: zh.trim(), chunks: autoChunks(e), tip: '书籍导入句子：语块由程序按规则自动拆解，仅作断句、拼块与听写参考。' });
  };
  const pair = () => {
    while (enBuf.length && zhBuf.length) push(enBuf.shift()!, zhBuf.shift()!);
  };
  const en = (s: string) => {
    for (const x of splitEnSentences(s)) enBuf.push(x);
    pair();
  };
  const zh = (s: string) => {
    for (const x of splitZhSentences(s)) zhBuf.push(x);
    pair();
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    if (/^\d{1,4}$/.test(line)) continue; // 纯页码

    // 显式分隔：英文 ||| 中文
    if (/\|\|\|/.test(line)) {
      const parts = line.split(/\s*\|\|\|\s*/);
      en(stripLeadingNumber(parts[0] || ''));
      if (parts[1]) zh(parts[1]);
      continue;
    }
    const hasZh = /[\u4e00-\u9fff]/.test(line);
    const hasEn = /[A-Za-z]{2,}/.test(line);
    if (hasEn && !hasZh) {
      en(stripLeadingNumber(line));
    } else if (hasZh && !hasEn) {
      zh(line);
    } else if (hasZh && hasEn) {
      // 混排：把行里第一段连续中文起当作中文，之前的当作英文
      const m = line.match(/[\u4e00-\u9fff]/);
      const idx = m ? line.indexOf(m[0]) : -1;
      if (idx > 0) {
        const enPart = line.slice(0, idx).trim();
        const zhPart = line.slice(idx).trim();
        if (/[A-Za-z]{2,}/.test(enPart)) en(stripLeadingNumber(enPart));
        zh(zhPart);
      } else {
        zh(line);
      }
    }
    // 排空：英文多于中文时先不急，等后面中文来配对；中文多于英文时也可先存着
  }
  // 收尾：先按现有配对，剩余英文单独成句；剩余中文无法配对则丢弃（或给最后一句补中文）
  pair();
  while (enBuf.length) push(enBuf.shift()!, '');
  if (zhBuf.length && out.length && out[out.length - 1].zh === '' && zhBuf.length === 1) {
    out[out.length - 1].zh = zhBuf[0];
  }
  return out;
}

/** 解析整本书：按标题行分章，章内自动中英配对 */
export function parseBook(text: string, fallbackTitle = '我的书'): ParsedBook {
  const lines = text.replace(/\r/g, '').split('\n');
  const errors: string[] = [];
  let bookTitle = '';
  const rawChapters: { title: string; lines: string[] }[] = [];
  let cur: { title: string; lines: string[] } | null = null;

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    // 文件最顶部的 # 标题作为书名（还没开章时）；同时留作“书名同章”，若后面没有内容会自动跳过
    const md = line.match(/^#\s+(.+)$/);
    if (md && !cur && !bookTitle) {
      bookTitle = md[1].trim();
      cur = { title: bookTitle, lines: [] };
      rawChapters.push(cur);
      continue;
    }
    const h = headingOf(line);
    if (h) {
      cur = { title: h, lines: [] };
      rawChapters.push(cur);
      continue;
    }
    if (!cur) {
      cur = { title: '开篇', lines: [] };
      rawChapters.push(cur);
    }
    cur.lines.push(line);
  }

  const chapters: BookChapter[] = [];
  for (const rc of rawChapters) {
    const sentences = parseChapterLines(rc.lines);
    if (!sentences.length) continue;
    chapters.push({ title: rc.title, sentences });
  }
  if (!chapters.length) errors.push('没有解析到英文句子：请确认文本里包含英文句子（每行一句、成段课文或「英文 ||| 中文」都可以）。');
  return { title: bookTitle || fallbackTitle, chapters, errors };
}

export interface BuiltBook {
  book: BookMeta | null;
  units: Unit[];
  errors: string[];
  chapterCount: number;
  sentenceCount: number;
}

/** 由「标题 + 句子对」组装书与单元（普通解析与扫描版 PDF 的 OCR 解析共用） */
function assembleBook(title: string, chapters: BookChapter[]): BuiltBook {
  const bid = `bk-${Date.now().toString(36)}`;
  const book: BookMeta = { id: bid, title, createdAt: Date.now() };
  const units: Unit[] = [];
  chapters.forEach((ch, ci) => {
    const uid = `${bid}-u${String(ci + 1).padStart(2, '0')}`;
    const sentences: Sentence[] = ch.sentences.map((s, si) => ({ ...s, id: `${uid}-s${si + 1}` }));
    units.push({
      id: uid,
      bookId: bid,
      ord: ci + 1,
      pack: title,
      level: '书摘',
      title: ch.title || `第 ${ci + 1} 单元`,
      subtitle: `${sentences.length} 句 · 自动拆解`,
      pattern: '书籍导入内容',
      guide: [
        { h: '关于书籍导入', b: '语块与成分由规则自动推断，仅作断句、拼块与听写参考，不代表严格语法标注。' },
        { h: '这个单元怎么练', b: '点「开始闯关」先选类型：听写（选英文 / 选中文）、默写、看英文写中文、看中文写英文，另有听音写英文、综合闯关、混合挑战；每种类型各记各的进度，长单元按每段 10 句自动分开练。' }
      ],
      sentences,
      auto: true
    });
  });
  const sentenceCount = units.reduce((n, u) => n + u.sentences.length, 0);
  return { book, units, errors: [], chapterCount: units.length, sentenceCount };
}

/** 书籍导入：解析 → 生成一个书 meta + 若干 auto 单元（每章一个） */
export function buildBook(text: string, name: string): BuiltBook {
  const parsed = parseBook(text, name || '我的书');
  if (!parsed.chapters.length) {
    return { book: null, units: [], errors: parsed.errors, chapterCount: 0, sentenceCount: 0 };
  }
  return assembleBook(parsed.title, parsed.chapters);
}

/**
 * 扫描版 PDF（OCR）导入：OCR 已经按「课 / 篇」拆好章、按「句」拆好行并配好中文，
 * 这里直接组装成书与单元，不再走纯文本的按行猜测解析。
 */
export function buildBookFromChapters(
  name: string,
  chapters: { title: string; sentences: { en: string; zh: string }[] }[]
): BuiltBook {
  const errors: string[] = [];
  const built: BookChapter[] = [];
  for (const ch of chapters) {
    const sentences: Omit<Sentence, 'id'>[] = [];
    for (const pair of ch.sentences) {
      const en = (pair.en || '').replace(/\s+/g, ' ').trim();
      const zh = (pair.zh || '').trim();
      if (!en || !/[A-Za-z]/.test(en)) continue;
      // v1.4.1：不再按英文去重——对话课里「Yes, it is. / Thank you.」本来就会重复出现，
      // 去重会让导入后的句数比预览少（实测 1697 → 1653），也丢了原书里重复的对话句。
      sentences.push({ en, zh, chunks: autoChunks(en), tip: '扫描版 PDF 识别句子：语块由程序按规则自动拆解，仅作断句、拼块与听写参考，欢迎进入单元后手动校正。' });
    }
    if (sentences.length) built.push({ title: ch.title || `第 ${built.length + 1} 篇`, sentences });
  }
  if (!built.length) {
    errors.push('没有从这份 PDF 里认出课文：请确认它是一个英文教材或读物的扫描版 PDF（含“Lesson / Unit / Chapter / 第 N 课”等标题）。');
    return { book: null, units: [], errors, chapterCount: 0, sentenceCount: 0 };
  }
  return assembleBook(name || '我的书', built);
}