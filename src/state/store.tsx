import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { BookMeta, DayStat, State, Unit } from '../types';
import { todayKey, dateKeyOffset } from '../lib/check';
import { schedule } from '../lib/srs';

const KEY = 'juxi.state.v1';

export function defaultState(): State {
  return {
    settings: {
      theme: 'mist',
      fontSize: 17,
      rate: 1.0,
      engine: 'sys',
      accent: 'US',
      fx: 'full',
      dailyGoal: 6,
      autoSpeak: true
    },
    progress: {},
    lessons: {},
    stats: { daily: {}, xp: 0, streak: 0, lastDay: '' },
    imported: [],
    books: [],
    words: {},
    notes: {}
  };
}

function normalizeState(s: any): State {
  const d = defaultState();
  return {
    ...d,
    ...s,
    settings: { ...d.settings, ...(s.settings || {}) },
    stats: { ...d.stats, ...(s.stats || {}) },
    imported: Array.isArray(s.imported) ? s.imported : [],
    books: Array.isArray(s.books) ? s.books : []
  };
}

function loadState(): State {
  try {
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

  const update = useCallback((fn: (d: State) => void) => {
    setState((prev) => {
      const next: State = typeof structuredClone === 'function' ? structuredClone(prev) : JSON.parse(JSON.stringify(prev));
      fn(next);
      return next;
    });
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      try {
        localStorage.setItem(KEY, JSON.stringify(state));
      } catch {}
    }, 180);
    return () => clearTimeout(t);
  }, [state]);

  useEffect(() => {
    const el = document.documentElement;
    el.dataset.theme = state.settings.theme;
    el.dataset.fx = state.settings.fx;
    el.style.setProperty('--font-base', `${state.settings.fontSize}px`);
  }, [state.settings.theme, state.settings.fx, state.settings.fontSize]);

  return <Ctx.Provider value={{ state, update }}>{children}</Ctx.Provider>;
}

export function useStore() {
  return useContext(Ctx);
}

/** 取（或建立）今天的统计，并维护连续天数 */
export function touchDay(d: State): DayStat {
  const k = todayKey();
  if (!d.stats.daily[k]) d.stats.daily[k] = { xp: 0, sentences: 0, steps: 0, correct: 0, total: 0, ms: 0 };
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

export function completeSentence(d: State, sentenceId: string, ok: boolean, rank: string) {
  const day = touchDay(d);
  day.sentences += 1;
  d.progress[sentenceId] = schedule(d.progress[sentenceId], ok, rank);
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
  }
  d.imported = (d.imported || []).filter((u) => !ids.has(u.id));
  d.books = (d.books || []).filter((b) => b.id !== bookId);
}

export function exportState(state: State): string {
  return JSON.stringify({ app: 'juxi', version: 1, exportedAt: new Date().toISOString(), state }, null, 2);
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