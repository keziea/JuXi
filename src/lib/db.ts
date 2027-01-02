/**
 * v3.0.0 数据访问层
 * 渲染层所有读写都走这里：SQL 只在 lib/db.ts + 各页面的查询函数里出现一次，
 * 页面用 useDb / 领域函数取数据，不再直接摸 ipc。
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { DbInfoResult, DbParams } from '../vite-env';

export type Row = Record<string, any>;

export function hasDb(): boolean {
  return !!(window.juxi && window.juxi.db);
}

async function bridgeOrThrow() {
  const b = window.juxi?.db;
  if (!b) throw new Error('数据库桥未就绪（请从安装版或 electron . 启动）');
  return b;
}

export const dbInfo = async (): Promise<DbInfoResult> => {
  try {
    return await (await bridgeOrThrow()).info();
  } catch (e: any) {
    return { ok: false, error: String(e && e.message ? e.message : e) };
  }
};

export async function q<T = Row>(sql: string, params: DbParams = []): Promise<T[]> {
  const b = await bridgeOrThrow();
  return (await b.all(sql, params)) as T[];
}

export async function q1<T = Row>(sql: string, params: DbParams = []): Promise<T | null> {
  const b = await bridgeOrThrow();
  return (await b.one(sql, params)) as T | null;
}

export async function exec(sql: string, params: DbParams = []): Promise<{ changes: number }> {
  const b = await bridgeOrThrow();
  return b.run(sql, params);
}

export async function execTx(ops: { sql: string; params?: DbParams }[]): Promise<{ changes: number }[]> {
  const b = await bridgeOrThrow();
  return b.tx(ops);
}

export async function backupNow(reason = 'manual') {
  const b = await bridgeOrThrow();
  return b.backup(reason);
}

/* ── React 取值钩子 ─────────────────────────────────────── */
export function useDb<T = Row>(
  sql: string | null,
  params: DbParams = [],
  deps: any[] = []
): { data: T[]; loading: boolean; error: string | null; reload: () => void } {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(!!sql);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const alive = useRef(true);
  const key = JSON.stringify(params);

  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; };
  }, []);

  useEffect(() => {
    if (!sql) { setLoading(false); return; }
    let cancelled = false;
    setLoading(true);
    q<T>(sql, params)
      .then((rows) => { if (!cancelled) { setData(rows); setError(null); } })
      .catch((e) => { if (!cancelled) setError(String(e && e.message ? e.message : e)); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sql, key, tick, ...deps]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { data, loading, error, reload };
}

export function useDbOne<T = Row>(sql: string | null, params: DbParams = []): { data: T | null; loading: boolean; reload: () => void } {
  const { data, loading, reload } = useDb<T>(sql, params);
  return { data: data[0] || null, loading, reload };
}

/* ── 领域查询 ─────────────────────────────────────────── */
export const todayStr = () => {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

export interface StageRow {
  id: string;
  seq: number;
  code: string;
  name: string;
  title: string;
  goal: string;
  cefr: string;
  target_patterns: number;
  target_variants: number;
  patterns: number;
  variants: number;
  mastered: number;
  touched: number;
}

export const STAGE_SQL = `
SELECT s.id, s.seq, s.code, s.name, s.title, s.goal, s.cefr,
       s.target_patterns, s.target_variants,
       (SELECT COUNT(*) FROM patterns p WHERE p.stage_id = s.id) AS patterns,
       (SELECT COUNT(*) FROM variants v JOIN patterns p ON p.id = v.pattern_id WHERE p.stage_id = s.id) AS variants,
       (SELECT COUNT(*) FROM pattern_progress pp JOIN patterns p ON p.id = pp.pattern_id WHERE p.stage_id = s.id AND pp.mastered = 1) AS mastered,
       (SELECT COUNT(*) FROM pattern_progress pp JOIN patterns p ON p.id = pp.pattern_id WHERE p.stage_id = s.id AND pp.attempts > 0) AS touched
  FROM stages s ORDER BY s.seq`;

export interface PatternRow {
  id: string;
  stage_id: string;
  seq: number;
  en: string;
  zh: string;
  scene: string;
  tip: string;
  source: string;
  variant_count: number;
  mastered: number | null;
  attempts: number | null;
  mastery: number | null;
  stage_code: string;
  stage_name: string;
  stage_seq: number;
}

export const PATTERN_SQL = `
SELECT p.id, p.stage_id, p.seq, p.en, p.zh, p.scene, p.tip, p.source,
       (SELECT COUNT(*) FROM variants v WHERE v.pattern_id = p.id) AS variant_count,
       pp.mastered, pp.attempts, pp.mastery,
       s.code AS stage_code, s.name AS stage_name, s.seq AS stage_seq
  FROM patterns p
  JOIN stages s ON s.id = p.stage_id
  LEFT JOIN pattern_progress pp ON pp.pattern_id = p.id`;

export interface SummaryRow {
  patterns: number;
  variants: number;
  mastered: number;
  touched: number;
  answers: number;
  correct: number;
  words: number;
  sentences: number;
  due: number;
  mistakes_open: number;
  streak: number;
}

export const SUMMARY_SQL = `
SELECT
  (SELECT COUNT(*) FROM patterns) AS patterns,
  (SELECT COUNT(*) FROM variants) AS variants,
  (SELECT COUNT(*) FROM pattern_progress WHERE mastered = 1) AS mastered,
  (SELECT COUNT(*) FROM pattern_progress WHERE attempts > 0) AS touched,
  (SELECT COUNT(*) FROM answer_log) AS answers,
  (SELECT COUNT(*) FROM answer_log WHERE correct = 1) AS correct,
  (SELECT COUNT(*) FROM words) AS words,
  (SELECT COUNT(*) FROM standalone_sentences) AS sentences,
  (SELECT COUNT(*) FROM srs_cards WHERE due_at IS NOT NULL AND due_at <= datetime('now','localtime')) AS due,
  (SELECT COUNT(*) FROM mistakes WHERE resolved = 0) AS mistakes_open,
  (SELECT current FROM streak WHERE id = 1) AS streak`;
