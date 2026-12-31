import { BUILTIN_UNITS } from '../data/curriculum';
import { VOCAB_DECKS, VOCAB_WORDS, VocabWord } from '../data/vocab';
import { State, WordProg } from '../types';

export const SAVED_DECK = 'saved';
/** 错题本：不是一本真词库，而是从所有词里筛出「答错过、还没背熟」的词，随时单独重练 */
export const WRONG_DECK = 'wrong';

export interface StudyWord {
  /** 小写主键，词库与生词本共用一份记忆进度 */
  word: string;
  /** 展示用大小写 */
  display: string;
  phonetic: string;
  pos: string;
  zh: string;
  source: 'builtin' | 'saved';
  deckId: string;
  level: number;
}

export interface WordExample {
  en: string;
  zh: string;
  unitId: string;
  unitTitle: string;
  sentenceId: string;
}

/** 阶段名称：0 刚刚见过 → 8 长期记住；5 起算已掌握 */
export const WORD_STAGE_NAMES = ['新学', '初识', '眼熟', '熟悉', '稳固', '掌握', '熟练', '长驻', '牢记'];
/** 各阶段下次复习间隔（小时）：10 分钟 → 8 小时 → 1 天 → … → 60 天 */
export const WORD_INTERVAL_H = [10 / 60, 8, 24, 48, 96, 168, 360, 720, 1440];
export const MASTER_STAGE = 5;
export const WORD_DAILY_NEW_DEFAULT = 10;
export const WORD_DAILY_REVIEW_DEFAULT = 40;

const IRREGULAR: Record<string, string[]> = {
  build: ['built'],
  take: ['taken'],
  leave: ['leaves', 'left'],
  read: ['reading'],
  speak: ['speaking'],
  tell: ['told'],
  think: ['thinking'],
  get: ['gets', 'got'],
  make: ['makes', 'making'],
  come: ['comes', 'coming'],
  eat: ['eats', 'eating']
};

function variantsOf(w: string): string[] {
  const out = new Set<string>([w]);
  if (IRREGULAR[w]) for (const x of IRREGULAR[w]) out.add(x);
  if (/[^aeiou]y$/.test(w)) out.add(w.slice(0, -1) + 'ies');
  out.add(w + 's');
  if (/(s|x|z|ch|sh|o)$/.test(w)) out.add(w + 'es');
  out.add(w + 'ed');
  if (w.endsWith('e')) out.add(w.slice(0, -1) + 'ing');
  else out.add(w + 'ing');
  if (w.endsWith('e')) out.add(w + 'd');
  return [...out];
}

const EXAMPLE_CACHE = new Map<string, WordExample | null>();
const sentenceTokens = (() => {
  const map: { tokens: Set<string>; ex: WordExample }[] = [];
  for (const u of BUILTIN_UNITS) {
    for (const s of u.sentences) {
      const tokens = new Set((s.en.toLowerCase().match(/[a-z']+/g) || []));
      map.push({
        tokens,
        ex: { en: s.en, zh: s.zh, unitId: u.id, unitTitle: u.title, sentenceId: s.id }
      });
    }
  }
  return map;
})();

/** 为单词在拾语自编课程 192 句里找一条课本原句（自动兼容 -s / -ed / -ing / 常见不规则变化） */
export function exampleOf(word: string): WordExample | null {
  const w = word.toLowerCase();
  if (EXAMPLE_CACHE.has(w)) return EXAMPLE_CACHE.get(w)!;
  const vs = variantsOf(w);
  let hit: WordExample | null = null;
  for (const row of sentenceTokens) {
    if (vs.some((v) => row.tokens.has(v))) {
      hit = row.ex;
      break;
    }
  }
  EXAMPLE_CACHE.set(w, hit);
  return hit;
}

export function displayForm(w: string): string {
  if (w === 'english') return 'English';
  return w;
}

export function savedWordsOf(state: State): StudyWord[] {
  return Object.values(state.words || {})
    .sort((a, b) => (b.at || 0) - (a.at || 0))
    .map((n) => ({
      word: n.word.toLowerCase(),
      display: displayForm(n.word.toLowerCase()),
      phonetic: n.phonetic || '',
      pos: '',
      zh: (n.def || '').trim(),
      source: 'saved' as const,
      deckId: SAVED_DECK,
      level: 0
    }));
}

/** 有中文释义的词才能出「选中文 / 选义项」题型；生词本里没补查释义的词只做听音与拼写 */
export function hasMeaning(w: StudyWord): boolean {
  return !!w.zh && !w.zh.startsWith('（');
}

export function builtinWordsOf(level: number): StudyWord[] {
  return VOCAB_WORDS.filter((w: VocabWord) => w.level === level).map((w) => ({
    word: w.word.toLowerCase(),
    display: displayForm(w.word),
    phonetic: w.phonetic,
    pos: w.pos,
    zh: w.zh,
    source: 'builtin' as const,
    deckId: VOCAB_DECKS.find((d) => d.level === w.level)?.id || 'core-a1',
    level: w.level
  }));
}

export function deckList(state: State): { id: string; name: string; desc: string; icon: 'spark' | 'word' | 'book' | 'star'; level: number }[] {
  return [
    ...VOCAB_DECKS.map((d) => ({ id: d.id, name: d.name, desc: d.desc, icon: d.icon, level: d.level })),
    { id: SAVED_DECK, name: '我的生词本', desc: '在句子练习和阅读时点词收藏进来的词，也能用同样方式背。', icon: 'star' as const, level: 0 }
  ];
}

export function deckWords(state: State, deckId: string): StudyWord[] {
  if (deckId === SAVED_DECK) return savedWordsOf(state);
  if (deckId === WRONG_DECK) return wrongWordsOf(state);
  const d = VOCAB_DECKS.find((x) => x.id === deckId);
  return d ? builtinWordsOf(d.level) : [];
}

/** 全书所有可背的词（内置三级 + 生词本），错题本与词表筛选共用这一份索引 */
export function allStudyWords(state: State): StudyWord[] {
  const out: StudyWord[] = [];
  for (const lv of [1, 2, 3]) out.push(...builtinWordsOf(lv));
  const seen = new Set(out.map((w) => w.word));
  for (const w of savedWordsOf(state)) if (!seen.has(w.word)) out.push(w);
  return out;
}

/** 错题本词表：答错过的、且还没背到掌握的，错得多的排前面 */
export function wrongWordsOf(state: State): StudyWord[] {
  return allStudyWords(state)
    .filter((w) => {
      const p = state.wordProgress?.[w.word];
      return !!p && (p.wrong || 0) > 0 && (p.stage || 0) < MASTER_STAGE;
    })
    .sort((a, b) => {
      const pa = state.wordProgress?.[a.word];
      const pb = state.wordProgress?.[b.word];
      const wa = pa?.wrong || 0;
      const wb = pb?.wrong || 0;
      if (wb !== wa) return wb - wa;
      return (pa?.stage || 0) - (pb?.stage || 0);
    });
}

export function deckName(state: State, deckId: string): string {
  if (deckId === WRONG_DECK) return '错题本';
  return deckList(state).find((d) => d.id === deckId)?.name || '核心词库';
}

export function wordProgOf(state: State, word: string): WordProg | undefined {
  return state.wordProgress?.[word.toLowerCase()];
}

/** 新词或复习后的下一次到期时间（简化版间隔重复：again / hard / good / easy） */
export function scheduleWord(old: WordProg | undefined, rating: 0 | 1 | 2 | 3, now = Date.now()): WordProg {
  const base: WordProg =
    old ||
    {
      stage: 0,
      due: now,
      reps: 0,
      lapses: 0,
      correct: 0,
      wrong: 0,
      lastAt: 0,
      firstAt: now
    };
  const cur = base.stage || 0;
  let stage = cur;
  let due = now;
  let lapses = base.lapses || 0;
  if (rating === 0) {
    stage = 0;
    lapses += 1;
    due = now + 10 * 60 * 1000; // 10 分钟后重来
  } else if (rating === 1) {
    stage = cur <= 1 ? 1 : cur;
    const h = cur <= 1 ? 4 : Math.max(4, WORD_INTERVAL_H[Math.min(8, stage)] * 0.5);
    due = now + h * 3600 * 1000;
  } else if (rating === 2) {
    stage = Math.min(8, cur + 1);
    due = now + WORD_INTERVAL_H[stage] * 3600 * 1000;
  } else {
    stage = Math.min(8, cur + 2);
    due = now + WORD_INTERVAL_H[stage] * 3600 * 1000;
  }
  return {
    stage,
    due,
    reps: (base.reps || 0) + 1,
    lapses,
    correct: (base.correct || 0) + (rating >= 1 ? 1 : 0),
    wrong: (base.wrong || 0) + (rating === 0 ? 1 : 0),
    lastAt: now,
    firstAt: base.firstAt || now
  };
}

export type WordStatus = 'new' | 'learning' | 'reviewing' | 'mastered';

export function wordStatus(p: WordProg | undefined): WordStatus {
  if (!p) return 'new';
  if ((p.stage || 0) >= MASTER_STAGE) return 'mastered';
  if ((p.stage || 0) <= 1) return 'learning';
  return 'reviewing';
}

export const WORD_STATUS_NAME: Record<WordStatus, string> = {
  new: '未学',
  learning: '初学',
  reviewing: '复习中',
  mastered: '已掌握'
};

export function isMastered(p: WordProg | undefined): boolean {
  return !!p && (p.stage || 0) >= MASTER_STAGE;
}

function startOfToday(now: number): number {
  const t = new Date(now);
  t.setHours(0, 0, 0, 0);
  return t.getTime();
}

export function newWordsLearnedToday(state: State, now = Date.now()): number {
  const start = startOfToday(now);
  return Object.values(state.wordProgress || {}).filter((p) => (p.firstAt || 0) >= start && (p.firstAt || 0) <= now).length;
}

export interface DeckStats {
  total: number;
  learned: number;
  mastered: number;
  due: number;
  unseen: number;
}

export function deckStats(state: State, deckId: string, now = Date.now()): DeckStats {
  const list = deckWords(state, deckId);
  let learned = 0;
  let mastered = 0;
  let due = 0;
  let unseen = 0;
  for (const w of list) {
    const p = state.wordProgress?.[w.word];
    if (!p) {
      unseen++;
      continue;
    }
    learned++;
    if ((p.stage || 0) >= MASTER_STAGE) mastered++;
    if ((p.due || 0) <= now) due++;
  }
  return { total: list.length, learned, mastered, due, unseen };
}

/** 所有词库里到期的复习总数 */
export function totalDueCount(state: State, now = Date.now()): number {
  let n = 0;
  for (const d of deckList(state)) n += deckStats(state, d.id, now).due;
  return n;
}

export type WordQuestionType = 'see-zh' | 'zh-see' | 'listen-word' | 'spell';

export interface StudyPlanItem {
  word: StudyWord;
  isNew: boolean;
  /** 出卡时就冻结的题型，避免答题后记忆阶段变化把卡换掉 */
  q?: WordQuestionType;
  /** 本次会话里答错后回炉重练的那一遍 */
  retry?: boolean;
}

export interface StudyPlan {
  items: StudyPlanItem[];
  reviewCount: number;
  newCount: number;
  newRemaining: number;
  dueTotal: number;
}

/** 今日计划：到期复习优先，再用「每日新词」的剩余名额补新词 */
export function buildDailyPlan(state: State, deckId: string, now = Date.now()): StudyPlan {
  const list = deckWords(state, deckId);
  const dailyNew = Math.max(1, Number(state.settings.wordDailyNew || WORD_DAILY_NEW_DEFAULT));
  const dailyReview = Math.max(1, Number(state.settings.wordDailyReview || WORD_DAILY_REVIEW_DEFAULT));
  const learnedToday = newWordsLearnedToday(state, now);
  const newRemaining = Math.max(0, dailyNew - learnedToday);
  const due = list
    .map((w) => ({ w, p: state.wordProgress?.[w.word] }))
    .filter((x): x is { w: StudyWord; p: WordProg } => !!x.p && (x.p.due || 0) <= now)
    .sort((a, b) => (a.p.due || 0) - (b.p.due || 0))
    .slice(0, dailyReview);
  const unseen = list.filter((w) => !state.wordProgress?.[w.word]).slice(0, newRemaining);
  const items: StudyPlanItem[] = [
    ...due.map((x) => ({ word: x.w, isNew: false })),
    ...unseen.map((w) => ({ word: w, isNew: true }))
  ];
  return {
    items,
    reviewCount: due.length,
    newCount: unseen.length,
    newRemaining,
    dueTotal: due.length
  };
}

/** 今日计划为空时的自由复习：只取已经学过的词，按最久没看的排，最多 20 个 */
export function buildFreePlan(state: State, deckId: string, limit = 20): StudyPlanItem[] {
  const list = deckWords(state, deckId);
  return list
    .map((w) => ({ w, p: state.wordProgress?.[w.word] }))
    .filter((x): x is { w: StudyWord; p: WordProg } => !!x.p)
    .sort((a, b) => {
      const pa = a.p?.lastAt || 0;
      const pb = b.p?.lastAt || 0;
      if (pa !== pb) return pa - pb;
      return a.w.word.localeCompare(b.w.word);
    })
    .slice(0, limit)
    .map((x) => ({ word: x.w, isNew: false }));
}

/** 复习测试题型：低阶段认词，高阶段拼写/听音；新词先自评 */
export function reviewQuestionType(p: WordProg | undefined, word: string, withMeaning = true): WordQuestionType {
  const stage = p?.stage || 0;
  // 生词本里还没补查释义的词，只能听音认形
  if (!withMeaning) return 'listen-word';
  // 用单词哈希稳定交替「看义选词」和「听音选词」
  let h = 0;
  for (let i = 0; i < word.length; i++) h = (h * 31 + word.charCodeAt(i)) >>> 0;
  if (stage <= 1) return 'see-zh';
  if (stage === 2) return h % 2 ? 'zh-see' : 'listen-word';
  if (stage === 3) return h % 2 ? 'listen-word' : 'zh-see';
  return h % 2 ? 'spell' : 'zh-see';
}

/** 拼写逐字比对：返回目标词的每个字母，以及它是否被用户写对（用于答错时高亮差别） */
export function spellDiff(input: string, target: string): { letters: { ch: string; ok: boolean }[]; extra: boolean } {
  const a = input.trim().toLowerCase().replace(/\s+/g, '');
  const b = target.toLowerCase();
  const letters = [...b].map((ch, i) => ({ ch, ok: a[i] === ch }));
  return { letters, extra: a.length > b.length };
}

/** 稳定的伪随机排序（同题不会每次渲染跳选项） */
export function seededShuffle<T>(arr: T[], seedText: string): T[] {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seedText.length; i++) h = Math.imul(h ^ seedText.charCodeAt(i), 16777619) >>> 0;
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 13), 16777619) >>> 0;
    const j = h % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** 为一道四选一题生成 4 个不重复选项（正确项恰好在其中） */
export function buildChoices(target: StudyWord, pool: StudyWord[], field: 'zh' | 'word'): string[] {
  const correct = field === 'zh' ? target.zh : target.display;
  const seen = new Set<string>([correct.toLowerCase()]);
  const distractorPool: string[] = [];
  for (const w of pool) {
    if (w.word === target.word) continue;
    if (field === 'zh' && !hasMeaning(w)) continue;
    const val = field === 'zh' ? w.zh : w.display;
    const k = val.toLowerCase();
    if (!seen.has(k)) {
      seen.add(k);
      distractorPool.push(val);
    }
  }
  // 不够 4 个就补几条通用干扰
  if (field === 'zh') {
    for (const extra of ['变得更容易', '突然离开', '仔细检查', '继续坚持']) {
      if (distractorPool.length >= 3) break;
      if (!seen.has(extra)) {
        seen.add(extra);
        distractorPool.push(extra);
      }
    }
  }
  const pick = seededShuffle(distractorPool, `${field}-${target.word}`).slice(0, 3);
  return seededShuffle([correct, ...pick], `opt-${field}-${target.word}`);
}

export function formatWordDue(due: number, now = Date.now()): string {
  const diff = Math.max(0, due - now);
  if (diff < 60 * 60 * 1000) {
    const m = Math.max(1, Math.round(diff / 60000));
    return `${m} 分钟后复习`;
  }
  if (diff < 24 * 3600 * 1000) return `${Math.round(diff / 3600000)} 小时后复习`;
  return `${Math.round(diff / 86400000)} 天后复习`;
}
