import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { BookMeta, DayStat, LastPos, LastSession, State, StudyRecord, Unit, WordProg } from '../types';
import { todayKey, dateKeyOffset } from '../lib/check';
import { schedule } from '../lib/srs';
import { scheduleWord } from '../lib/vocab';
import { setSfxMuted } from '../lib/sfx';
import { isBuiltinUnitId } from '../data/curriculum';

const KEY = 'juxi.state.v1';
const SNAP_PREFIX = 'juxi.snap.';
const SNAP_KEEP = 7;
/** 发音设置版本：1 = 内置离线发音包成为默认（v1.3.0 起） */
const AUDIO_VER = 1;
/** 界面版本：2 = 亚克力玻璃主题 frost 成为默认（v2.0.0 起） */
const UI_VER = 2;

export function defaultState(): State {
  return {
    settings: {
      theme: 'frost',
      keyFx: false,
      uiVer: UI_VER,
      fontSize: 17,
      rate: 1.0,
      engine: 'auto',
      accent: 'US',
      fx: 'full',
      dailyGoal: 6,
      autoSpeak: true,
      sfx: true,
      voice: 'auto',
      audioVer: AUDIO_VER,
      wordDailyNew: 10,
      wordDailyReview: 40
    },
    progress: {},
    lessons: {},
    stats: { daily: {}, xp: 0, streak: 0, lastDay: '' },
    imported: [],
    books: [],
    words: {},
    notes: {},
    records: [],
    modeProgress: {},
    wordProgress: {},
    course: {}
  };
}

function normalizeState(s: any): State {
  const d = defaultState();
  const settings = { ...d.settings, ...(s.settings || {}) };
  // 老版本默认是机械的系统语音，升级到 v1.3.0 时统一迁到「自动（内置离线包优先）」
  if (settings.audioVer !== AUDIO_VER) {
    settings.engine = 'auto';
    settings.audioVer = AUDIO_VER;
  }
  if (!['auto', 'pack', 'youdao', 'sys'].includes(settings.engine)) settings.engine = 'auto';
  if (!settings.voice || typeof settings.voice !== 'string') settings.voice = 'auto';
  settings.wordDailyNew = Math.min(100, Math.max(1, Math.round(Number(settings.wordDailyNew) || 10)));
  settings.wordDailyReview = Math.min(200, Math.max(5, Math.round(Number(settings.wordDailyReview) || 40)));
  // v2.0.0：亚克力玻璃主题 frost 成为默认；旧版本的默认 mist 自动迁到 frost，手选的 ink / parchment 保留
  if (settings.uiVer !== UI_VER) {
    if (!settings.theme || settings.theme === 'mist') settings.theme = 'frost';
    settings.uiVer = UI_VER;
  }
  if (!['frost', 'mist', 'ink', 'parchment'].includes(settings.theme)) settings.theme = 'frost';
  if (typeof settings.keyFx !== 'boolean') settings.keyFx = false;
  return {
    ...d,
    ...s,
    settings,
    stats: { ...d.stats, ...(s.stats || {}) },
    imported: Array.isArray(s.imported) ? s.imported : [],
    books: Array.isArray(s.books) ? s.books : [],
    words: s.words && typeof s.words === 'object' ? s.words : {},
    notes: s.notes && typeof s.notes === 'object' ? s.notes : {},
    records: Array.isArray(s.records) ? s.records : [],
    modeProgress: s.modeProgress && typeof s.modeProgress === 'object' ? s.modeProgress : {},
    wordProgress: s.wordProgress && typeof s.wordProgress === 'object' ? s.wordProgress : {},
    course: s.course && typeof s.course === 'object' ? s.course : {}
  };
}

/** 启动时优先从桌面端状态文件（userData/juxi-state.json）读；无桥或开发浏览器时退回 localStorage */
function loadState(): State {
  try {
    const bridge = typeof window !== 'undefined' ? window.juxi?.store : undefined;
    if (bridge?.load) {
      const rawFile = bridge.load();
      if (rawFile) return normalizeState(JSON.parse(rawFile));
      // 首次升级：把旧版 localStorage 里的数据迁过来（接下来保存会写入状态文件）
      const legacy = localStorage.getItem(KEY);
      if (legacy) return normalizeState(JSON.parse(legacy));
      return defaultState();
    }
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultState();
    return normalizeState(JSON.parse(raw));
  } catch {
    return defaultState();
  }
}

interface StoreCtxType {
  state: State;
  update: (fn: (d: State) => void) => void;
}

const Ctx = createContext<StoreCtxType>(null!);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>(loadState);
  const stateRef = useRef(state);
  stateRef.current = state;

  const update = useCallback((fn: (d: State) => void) => {
    setState((prev) => {
      const next: State = typeof structuredClone === 'function' ? structuredClone(prev) : JSON.parse(JSON.stringify(prev));
      fn(next);
      return next;
    });
  }, []);

  // 持久化：桌面端写 userData/juxi-state.json（不受 localStorage 5MB 配额限制，大书不会丢）；
  // 浏览器环境退回 localStorage。关闭窗口前再同步落盘一次，保证最后一步进度不丢。
  useEffect(() => {
    const t = setTimeout(() => {
      try {
        const json = JSON.stringify(state);
        const bridge = window.juxi?.store;
        if (bridge?.save) {
          bridge.save(json).catch(() => {
            try { localStorage.setItem(KEY, json); } catch {}
          });
        } else {
          localStorage.setItem(KEY, json);
        }
      } catch {}
    }, 120);
    return () => clearTimeout(t);
  }, [state]);

  useEffect(() => {
    const flush = () => {
      try {
        const bridge = window.juxi?.store;
        if (bridge?.saveSync) bridge.saveSync(JSON.stringify(stateRef.current));
      } catch {}
    };
    window.addEventListener('beforeunload', flush);
    return () => window.removeEventListener('beforeunload', flush);
  }, []);

  useEffect(() => {
    const el = document.documentElement;
    el.dataset.theme = state.settings.theme;
    el.dataset.fx = state.settings.fx;
    el.style.setProperty('--font-base', `${state.settings.fontSize}px`);
  }, [state.settings.theme, state.settings.fx, state.settings.fontSize]);

  useEffect(() => {
    setSfxMuted(state.settings.sfx === false);
  }, [state.settings.sfx]);

  // 每天第一次打开软件时自动留一份快照，误重置也能捞回来
  useEffect(() => {
    snapshotToday(state);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <Ctx.Provider value={{ state, update }}>{children}</Ctx.Provider>;
}

export function useStore() {
  return useContext(Ctx);
}

/** 取（或建立）今天的统计，并维护连续天数 */
export function touchDay(d: State): DayStat {
  const k = todayKey();
  if (!d.stats.daily[k]) d.stats.daily[k] = { xp: 0, sentences: 0, steps: 0, correct: 0, total: 0, ms: 0, newWords: 0, wordReviews: 0, wordCorrect: 0, wordTotal: 0 };
  if (d.stats.lastDay !== k) {
    const yest = dateKeyOffset(new Date(), -1);
    d.stats.streak = d.stats.lastDay === yest ? (d.stats.streak || 0) + 1 : 1;
    d.stats.lastDay = k;
  }
  return d.stats.daily[k];
}

export function recordStep(d: State, ok: boolean, ms: number, xp: number) {
  const day = touchDay(d);
  day.steps += 1;
  day.total += 1;
  if (ok) day.correct += 1;
  const gain = Math.max(0, Math.round(xp));
  day.xp += gain;
  d.stats.xp = (d.stats.xp || 0) + gain;
  day.ms += Math.max(0, ms);
}

/** 背单词作答：写入单词记忆进度、当日统计与经验值（v1.7.0） */
export function recordWordAnswer(
  d: State,
  word: string,
  rating: 0 | 1 | 2 | 3,
  meta: { isNew: boolean; ok: boolean; ms: number; xp?: number }
) {
  const key = word.toLowerCase();
  const now = Date.now();
  const old = d.wordProgress?.[key];
  const prog: WordProg = scheduleWord(old, rating, now);
  (d.wordProgress ||= {})[key] = prog;
  const day = touchDay(d);
  day.wordTotal = (day.wordTotal || 0) + 1;
  if (meta.ok) day.wordCorrect = (day.wordCorrect || 0) + 1;
  if (meta.isNew) day.newWords = (day.newWords || 0) + 1;
  else day.wordReviews = (day.wordReviews || 0) + 1;
  const gain = Math.max(0, Math.round(meta.xp ?? (rating === 0 ? 1 : rating === 1 ? 2 : rating === 2 ? 4 : 5)));
  day.xp += gain;
  d.stats.xp = (d.stats.xp || 0) + gain;
  day.ms += Math.max(0, meta.ms || 0);
}

export interface SentenceMeta {
  unitId: string;
  unitTitle: string;
  pack: string;
  bookId?: string;
  lessonOrd?: number;
  sentenceIndex: number;
  sentenceTotal: number;
  en: string;
  zh?: string;
  mode: string;
  offset?: number;
  idx?: number;
  steps?: number;
  /** 本模式在本课里应完成的所有句子 id（用于判断该模式这一课是否通关） */
  eligibleIds?: string[];
}

/** 完成/复习一句：更新间隔复习进度、当日统计，并追加一条学习记录 + 更新“上次学到哪一句” */
export function completeSentence(d: State, sentenceId: string, ok: boolean, rank: string, meta?: SentenceMeta) {
  const day = touchDay(d);
  day.sentences += 1;
  d.progress[sentenceId] = schedule(d.progress[sentenceId], ok, rank);
  if (meta) {
    const at = Date.now();
    const rec: StudyRecord = {
      id: `${at.toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      at,
      unitId: meta.unitId,
      unitTitle: meta.unitTitle,
      pack: meta.pack,
      bookId: meta.bookId,
      lessonOrd: meta.lessonOrd,
      sentenceId,
      sentenceIndex: meta.sentenceIndex,
      sentenceTotal: meta.sentenceTotal,
      en: meta.en,
      zh: meta.zh,
      mode: meta.mode,
      rank,
      ok
    };
    d.records = [rec, ...(d.records || [])].slice(0, 500);
    d.lastPos = {
      unitId: meta.unitId,
      unitTitle: meta.unitTitle,
      pack: meta.pack,
      bookId: meta.bookId,
      sentenceId,
      sentenceIndex: meta.sentenceIndex,
      sentenceTotal: meta.sentenceTotal,
      offset: meta.offset || 0,
      idx: meta.idx || 0,
      steps: meta.steps || 0,
      mode: meta.mode,
      at
    };
    // v1.6.0：按练习模式分开记录进度（默写到哪、听写·选英文到哪、看英写中到哪……各自独立）
    if (meta.mode && meta.mode !== 'review') {
      const all = (d.modeProgress ||= {});
      const byUnit = (all[meta.mode] ||= {});
      const cur = byUnit[meta.unitId] || { done: [], lastIndex: 0, lastAt: 0 };
      if (!cur.done.includes(sentenceId)) cur.done.push(sentenceId);
      cur.lastSentenceId = sentenceId;
      cur.lastIndex = meta.sentenceIndex;
      cur.best = betterRank(cur.best, rank);
      const need = meta.eligibleIds && meta.eligibleIds.length ? meta.eligibleIds : null;
      if (need) cur.passed = need.every((id) => cur.done.includes(id));
      else if (meta.sentenceTotal > 0) cur.passed = cur.done.length >= meta.sentenceTotal;
      cur.lastAt = at;
      byUnit[meta.unitId] = cur;
      // v2.0.0：课程课记下「最近在练哪种模式、练到第几句」，课程页与本课页据此显示进度
      if (isBuiltinUnitId(meta.unitId)) {
        const c = (d.course ||= {});
        const cc = c[meta.unitId] || { known: [], at: 0 };
        c[meta.unitId] = {
          ...cc,
          lastMode: meta.mode,
          lastIdx: Math.max(0, (meta.sentenceIndex || 1) - 1),
          grammarSkipped: false,
          at
        };
      }
    }
  }
}

const RANK_ORDER = ['C', 'B', 'A', 'S', 'SS', 'SSS'];
export function betterRank(a: string | undefined, b: string | undefined): string {
  const ia = RANK_ORDER.indexOf(a || '');
  const ib = RANK_ORDER.indexOf(b || '');
  return ib > ia ? b || 'C' : a || 'C';
}

export function markLesson(d: State, unitId: string, rank: string, done = true) {
  const cur = d.lessons[unitId];
  d.lessons[unitId] = {
    best: betterRank(cur?.best, rank),
    done: !!cur?.done || done,
    lastAt: Date.now(),
    sessions: (cur?.sessions || 0) + 1
  };
}

const oldBookId = (u: Unit) => `old:${u.pack || '我的导入'}`;
export const bookIdOf = (u: Unit) => u.bookId || oldBookId(u);

export function addImportedUnit(d: State, unit: Unit) {
  d.imported = [unit, ...(d.imported || [])];
}

export function removeImportedUnit(d: State, id: string) {
  const unit = (d.imported || []).find((u) => u.id === id);
  if (unit) {
    for (const s of unit.sentences) delete d.progress[s.id];
  }
  delete d.lessons[id];
  for (const byUnit of Object.values(d.modeProgress || {})) delete byUnit[id];
  d.imported = (d.imported || []).filter((u) => u.id !== id);
}

/** 导入一本书：写入书 meta 与该书的所有单元（每章一个 Unit） */
export function addBook(d: State, book: BookMeta, units: Unit[]) {
  d.books = [book, ...(d.books || []).filter((b) => b.id !== book.id)];
  d.imported = [...units, ...(d.imported || [])];
}

/** 删除一本书：连带清掉它的所有单元、句子进度与单元记录 */
export function removeBook(d: State, bookId: string) {
  const units = (d.imported || []).filter((u) => bookIdOf(u) === bookId);
  const ids = new Set<string>();
  for (const u of units) {
    ids.add(u.id);
    for (const s of u.sentences) delete d.progress[s.id];
    delete d.lessons[u.id];
    for (const byUnit of Object.values(d.modeProgress || {})) delete byUnit[u.id];
  }
  d.imported = (d.imported || []).filter((u) => !ids.has(u.id));
  d.books = (d.books || []).filter((b) => b.id !== bookId);
}

export interface BackupSummary {
  books: number;
  units: number;
  sentences: number;
  progress: number;
  lessons: number;
  words: number;
  xp: number;
  streak: number;
  records?: number;
  modeProgress?: number;
  /** 已学过的单词数（有背词进度） */
  wordProgress?: number;
  /** 已掌握单词数 */
  wordMastered?: number;
}

/** 统计一份学习数据里有多少内容（导出前 / 导入预览时展示） */
export function summaryOfState(s: Partial<State> | null | undefined): BackupSummary {
  const imported = Array.isArray(s?.imported) ? s!.imported : [];
  const builtinUnits = imported.filter((u) => !u.bookId).length;
  const sentences = imported.reduce((n, u) => n + (u.sentences ? u.sentences.length : 0), 0);
  const wp = Object.values(s?.wordProgress || {});
  return {
    books: Array.isArray(s?.books) ? s!.books.length : 0,
    units: builtinUnits + imported.filter((u) => !!u.bookId).length,
    sentences,
    progress: Object.keys(s?.progress || {}).length,
    lessons: Object.keys(s?.lessons || {}).length,
    words: Object.keys(s?.words || {}).length,
    xp: Number(s?.stats?.xp || 0),
    streak: Number(s?.stats?.streak || 0),
    records: Array.isArray(s?.records) ? s!.records!.length : 0,
    modeProgress: Object.keys(s?.modeProgress || {}).length,
    wordProgress: wp.length,
    wordMastered: wp.filter((p) => (p.stage || 0) >= 5).length
  };
}

export function exportState(state: State, appVersion = '2.0.0'): string {
  return JSON.stringify(
    {
      app: 'luming',
      version: 6,
      appVersion,
      exportedAt: new Date().toISOString(),
      summary: summaryOfState(state),
      state
    },
    null,
    2
  );
}

export function importState(raw: string): State | null {
  try {
    const json = JSON.parse(raw);
    const data = json && json.state ? json.state : json;
    if (!data || typeof data !== 'object' || !data.settings) return null;
    return normalizeState(data);
  } catch {
    return null;
  }
}

/**
 * 合并导入：保留当前设置、统计与复习记录；把备份里当前没有的书、单元、句子进度、
 * 单元记录、生词与笔记补进来（按 id 去重，不覆盖已有项）。
 */
export function mergeState(target: State, incoming: State): { addedBooks: number; addedUnits: number; addedProgress: number } {
  let addedBooks = 0;
  let addedUnits = 0;
  let addedProgress = 0;
  const bookIds = new Set((target.books || []).map((b) => b.id));
  for (const b of incoming.books || []) {
    if (!bookIds.has(b.id)) {
      target.books = [...(target.books || []), b];
      bookIds.add(b.id);
      addedBooks++;
    }
  }
  const unitIds = new Set((target.imported || []).map((u) => u.id));
  for (const u of incoming.imported || []) {
    if (!unitIds.has(u.id)) {
      target.imported = [...(target.imported || []), u];
      unitIds.add(u.id);
      addedUnits++;
    }
  }
  for (const [k, v] of Object.entries(incoming.progress || {})) {
    if (!target.progress[k]) {
      target.progress[k] = v;
      addedProgress++;
    }
  }
  for (const [k, v] of Object.entries(incoming.lessons || {})) {
    if (!target.lessons[k]) target.lessons[k] = v;
  }
  for (const [k, v] of Object.entries(incoming.words || {})) {
    if (!target.words[k]) target.words[k] = v;
  }
  for (const [k, v] of Object.entries(incoming.wordProgress || {})) {
    if (!v || typeof v !== 'object') continue;
    const dest = (target.wordProgress ||= {});
    const cur = dest[k];
    if (!cur) {
      dest[k] = { ...v };
      continue;
    }
    // 合并导入不降级已有记忆：阶段取更高、下次到期取更晚，次数取大
    dest[k] = {
      stage: Math.max(cur.stage || 0, v.stage || 0),
      due: Math.max(cur.due || 0, v.due || 0),
      reps: Math.max(cur.reps || 0, v.reps || 0),
      lapses: Math.max(cur.lapses || 0, v.lapses || 0),
      correct: Math.max(cur.correct || 0, v.correct || 0),
      wrong: Math.max(cur.wrong || 0, v.wrong || 0),
      lastAt: Math.max(cur.lastAt || 0, v.lastAt || 0),
      firstAt: Math.min(cur.firstAt || v.firstAt || Date.now(), v.firstAt || cur.firstAt || Date.now())
    };
  }
  for (const [k, v] of Object.entries(incoming.notes || {})) {
    if (!target.notes[k]) target.notes[k] = v;
  }
  if (Array.isArray(incoming.records) && incoming.records.length) {
    const seen = new Set((target.records || []).map((r) => r.id));
    const merged = [...(target.records || [])];
    for (const r of incoming.records) if (r && r.id && !seen.has(r.id)) { seen.add(r.id); merged.push(r); }
    merged.sort((a, b) => b.at - a.at);
    target.records = merged.slice(0, 500);
  }
  if (!target.lastPos && incoming.lastPos) target.lastPos = incoming.lastPos;
  if (!target.lastSession && incoming.lastSession) target.lastSession = incoming.lastSession;
  // v2.0.0：课程进度（单词过了几个、跳过没有、最近练到哪种模式）按「谁更新用谁」的原则合并
  if (incoming.course && typeof incoming.course === 'object') {
    const tCourse = (target.course ||= {});
    for (const [uid, p] of Object.entries(incoming.course)) {
      if (!p || typeof p !== 'object') continue;
      const cur = tCourse[uid];
      if (!cur) {
        tCourse[uid] = { ...p, known: Array.isArray(p.known) ? [...p.known] : [] };
        continue;
      }
      const latest = (p.at || 0) >= (cur.at || 0) ? p : cur;
      tCourse[uid] = {
        known: Array.from(new Set([...(cur.known || []), ...(p.known || [])])),
        vocabSkipped: !!(cur.vocabSkipped || p.vocabSkipped),
        grammarSkipped: !!(cur.grammarSkipped || p.grammarSkipped),
        lastMode: latest.lastMode || cur.lastMode,
        lastIdx: latest.lastIdx ?? cur.lastIdx,
        at: Math.max(cur.at || 0, p.at || 0)
      };
    }
  }
  if (incoming.modeProgress && typeof incoming.modeProgress === 'object') {
    const tAll = (target.modeProgress ||= {});
    for (const [mode, units] of Object.entries(incoming.modeProgress)) {
      if (!units || typeof units !== 'object') continue;
      const tUnits = (tAll[mode] ||= {});
      for (const [uid, p] of Object.entries(units as Record<string, any>)) {
        if (!p || typeof p !== 'object') continue;
        const cur = tUnits[uid];
        if (!cur) {
          tUnits[uid] = {
            ...p,
            done: Array.isArray(p.done) ? Array.from(new Set(p.done)) : []
          };
          continue;
        }
        const done = Array.from(new Set([...(cur.done || []), ...(Array.isArray(p.done) ? p.done : [])]));
        const latest = (p.lastAt || 0) >= (cur.lastAt || 0) ? p : cur;
        tUnits[uid] = {
          done,
          lastSentenceId: latest.lastSentenceId,
          lastIndex: latest.lastIndex || cur.lastIndex || 0,
          best: betterRank(cur.best, p.best),
          passed: !!cur.passed || !!p.passed,
          lastAt: Math.max(cur.lastAt || 0, p.lastAt || 0)
        };
      }
    }
  }
  return { addedBooks, addedUnits, addedProgress };
}

/* ------------------------------ 断点续学 ------------------------------ */

export function noteSession(d: State, s: Omit<LastSession, 'at'>) {
  d.lastSession = { ...s, at: Date.now() };
}

/** 记录当前练习到哪一句（每翻一步/切换模式都写，不必等做完） */
export function notePos(d: State, p: LastPos) {
  d.lastPos = p;
}

export function clearSession(d: State) {
  d.lastSession = undefined;
}

/* --------------------------- 每日自动快照（可回滚） --------------------------- */

export interface SnapInfo {
  key: string;
  date: string;
  at: number;
  bytes: number;
  slim: boolean;
  sentences: number;
}

interface SnapPayload {
  app: 'juxi';
  version: 1;
  at: number;
  slim?: boolean;
  state: State;
}

function snapKeys(): string[] {
  const out: string[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(SNAP_PREFIX)) out.push(k);
    }
  } catch {}
  return out.sort();
}

function pruneSnapshots() {
  const keys = snapKeys();
  const over = keys.length - SNAP_KEEP;
  for (let i = 0; i < over; i++) {
    try {
      localStorage.removeItem(keys[i]);
    } catch {}
  }
}

function writeSnap(key: string, payload: SnapPayload): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

/** 今天还没有快照就存一份；配额不够时退化成“不含导入书籍”的瘦快照 */
export function snapshotToday(state: State) {
  const key = SNAP_PREFIX + todayKey();
  try {
    if (localStorage.getItem(key)) return;
  } catch {
    return;
  }
  const full: SnapPayload = { app: 'juxi', version: 1, at: Date.now(), state };
  if (writeSnap(key, full)) {
    pruneSnapshots();
    return;
  }
  const slimState: State = { ...state, imported: [], books: [] };
  const slim: SnapPayload = { app: 'juxi', version: 1, at: Date.now(), slim: true, state: slimState };
  if (writeSnap(key, slim)) pruneSnapshots();
}

export function listSnapshots(): SnapInfo[] {
  const out: SnapInfo[] = [];
  for (const key of snapKeys()) {
    try {
      const raw = localStorage.getItem(key) || '';
      const p = JSON.parse(raw) as SnapPayload;
      out.push({
        key,
        date: key.slice(SNAP_PREFIX.length),
        at: p.at || 0,
        bytes: raw.length,
        slim: !!p.slim,
        sentences: p.state ? Object.keys(p.state.progress || {}).length : 0
      });
    } catch {}
  }
  return out.sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function readSnapshot(key: string): State | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const p = JSON.parse(raw) as SnapPayload;
    if (!p || !p.state) return null;
    return normalizeState(p.state);
  } catch {
    return null;
  }
}