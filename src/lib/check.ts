const CONTRACTIONS: Record<string, string> = {
  "don't": 'do not', "doesn't": 'does not', "didn't": 'did not',
  "isn't": 'is not', "aren't": 'are not', "wasn't": 'was not', "weren't": 'were not',
  "can't": 'cannot', "couldn't": 'could not', "won't": 'will not', "wouldn't": 'would not',
  "shouldn't": 'should not', "mustn't": 'must not', "needn't": 'need not',
  "haven't": 'have not', "hasn't": 'has not', "hadn't": 'had not',
  "i'm": 'i am', "you're": 'you are', "we're": 'we are', "they're": 'they are',
  "he's": 'he is', "she's": 'she is', "it's": 'it is', "that's": 'that is', "there's": 'there is',
  "what's": 'what is', "where's": 'where is', "who's": 'who is', "how's": 'how is',
  "i've": 'i have', "we've": 'we have', "they've": 'they have', "you've": 'you have',
  "i'll": 'i will', "we'll": 'we will', "they'll": 'they will', "you'll": 'you will',
  "he'll": 'he will', "she'll": 'she will', "it'll": 'it will',
  "i'd": 'i would', "we'd": 'we would', "they'd": 'they would', "you'd": 'you would',
  "he'd": 'he would', "she'd": 'she would', "let's": 'let us'
};

/** 统一小写、展开缩写、去标点、压空格，用于判定 */
export function normalize(s: string): string {
  let t = (s || '').toLowerCase().replace(/[’‘`]/g, "'");
  t = t.replace(/[^a-z0-9'\s]/g, ' ');
  const parts = t.split(/\s+/).filter(Boolean).map((w) => CONTRACTIONS[w] || w);
  t = parts.join(' ');
  t = t.replace(/\bcannot\b/g, 'can not').replace(/\bcan not\b/g, 'can not');
  return t.replace(/\s+/g, ' ').trim();
}

export function tokens(s: string): string[] {
  const n = normalize(s);
  return n ? n.split(' ') : [];
}

export function judge(input: string, target: string): boolean {
  return tokens(input).join(' ') === tokens(target).join(' ');
}

export interface DiffTok {
  t: string;
  s: 'ok' | 'miss';
}

/** 基于 LCS 的逐词对照：目标词命中标 ok，未命中标 miss；extra 为多写的词 */
export function diffWords(input: string, target: string): { diffs: DiffTok[]; extra: string[] } {
  const a = tokens(input);
  const b = tokens(target);
  const n = a.length;
  const m = b.length;
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const diffs: DiffTok[] = [];
  const extra: string[] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      diffs.push({ t: b[j], s: 'ok' });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      extra.push(a[i]);
      i++;
    } else {
      diffs.push({ t: b[j], s: 'miss' });
      j++;
    }
  }
  while (j < m) {
    diffs.push({ t: b[j], s: 'miss' });
    j++;
  }
  while (i < n) {
    extra.push(a[i]);
    i++;
  }
  return { diffs, extra };
}

/** 准确率（0-100） */
export function accuracyOf(input: string, target: string): number {
  const { diffs, extra } = diffWords(input, target);
  const total = diffs.length + extra.length;
  if (!total) return 0;
  const ok = diffs.filter((d) => d.s === 'ok').length;
  return Math.round((ok / total) * 100);
}

export function shuffle<T>(arr: T[], seed = 1): T[] {
  const a = arr.slice();
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  const rnd = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function hashStr(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h) + 1;
}

export function todayKey(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function dateKeyOffset(base: Date, offsetDays: number): string {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + offsetDays);
  return todayKey(d);
}

export function fmtMin(sec: number): string {
  if (sec < 60) return `${sec} 秒`;
  const m = Math.floor(sec / 60);
  if (m < 60) return `${m} 分钟`;
  return `${Math.floor(m / 60)} 小时 ${m % 60} 分`;
}

export function rankOf(score: number): string {
  if (score >= 95) return 'SSS';
  if (score >= 88) return 'SS';
  if (score >= 80) return 'S';
  if (score >= 70) return 'A';
  if (score >= 60) return 'B';
  return 'C';
}

/** 中文归一化：去空白、中英文标点与符号，统一小写 */
export function normalizeZh(s: string): string {
  return (s || '')
    .toLowerCase()
    .replace(/[\s\u3000]/g, '')
    .replace(/[，。！？、；：""''“”‘’（）《》〈〉【】…—\-·,.!?;:"'()\[\]<>\/\\~`|]/g, '');
}

/** 两段中文的字符级相似度（0–1，基于 LCS 的 Dice 系数） */
export function zhSimilarity(a: string, b: string): number {
  if (!a || !b) return 0;
  if (a === b) return 1;
  const n = a.length;
  const m = b.length;
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  return (2 * dp[0][0]) / (n + m);
}

/**
 * 英译中判定：译文可用 / 或 ； 给出多种说法；去标点空白后完全一致即通过，
 * 否则按字符相似度 ≥ threshold（默认 0.8）视为「意思对」。
 */
export function judgeZh(input: string, target: string, threshold = 0.8): { ok: boolean; sim: number; hit: string; alts: string[] } {
  const a = normalizeZh(input);
  const alts = (target || '')
    .split(/\s*[\/／|｜;；]\s*/)
    .map((x) => normalizeZh(x))
    .filter(Boolean);
  if (!alts.length) return { ok: false, sim: 0, hit: '', alts: [] };
  if (!a) return { ok: false, sim: 0, hit: alts[0], alts };
  let best = 0;
  let hit = alts[0];
  for (const b of alts) {
    if (a === b) return { ok: true, sim: 1, hit: b, alts };
    const sim = zhSimilarity(a, b);
    if (sim > best) {
      best = sim;
      hit = b;
    }
  }
  return { ok: best >= threshold, sim: best, hit, alts };
}

export const RANK_DESC: Record<string, string> = {
  SSS: '零失误且果断，漂亮！',
  SS: '几乎完美，稳。',
  S: '掌握得很好。',
  A: '基本掌握，还能更顺。',
  B: '有点磕绊，值得再练一遍。',
  C: '别急，句子是练会的。'
};