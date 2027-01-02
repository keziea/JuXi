/**
 * v3 学习统计与记忆调度的小工具（纯函数 + 待写入的 SQL 操作）
 * 所有页面把「要写的账」拼成 Op[]，最后一次 execTx 落库，保证要么全成要么全不成。
 */
export type Op = { sql: string; params: (string | number | null)[] };

/** 本地时间 'YYYY-MM-DD HH:MM:SS'（库里所有时间字段都用这个格式，和 sqlite 的 UTC now 无关） */
export function localNow(d: Date = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}
export const localToday = (d: Date = new Date()): string => localNow(d).slice(0, 10);

/** n 天之后（可为负）的同一时刻 */
export function shiftDays(n: number, from: Date = new Date()): string {
  const d = new Date(from.getTime() + n * 86400000);
  return localNow(d);
}

/** 两个日期串（YYYY-MM-DD）相差几天：a - b */
export function diffDays(a: string, b: string): number {
  const pa = a.split('-').map(Number);
  const pb = b.split('-').map(Number);
  const ta = Date.UTC(pa[0], pa[1] - 1, pa[2]);
  const tb = Date.UTC(pb[0], pb[1] - 1, pb[2]);
  return Math.round((ta - tb) / 86400000);
}

/* ── 日统计 ───────────────────────────────────────────── */
export interface DailyDelta {
  answers?: number;
  correct?: number;
  newPatterns?: number;
  newVariants?: number;
  reviews?: number;
  minutes?: number;
  kind?: Record<string, number>;
}

/** 累加到今天的 daily_stats（有就加、没有就建） */
export function dailyOps(d: DailyDelta, today: string = localToday()): Op[] {
  return [{
    sql: `INSERT INTO daily_stats(date, answers, correct, new_patterns, new_variants, reviews, minutes, kind_json)
          VALUES(?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(date) DO UPDATE SET
            answers      = answers + excluded.answers,
            correct      = correct + excluded.correct,
            new_patterns = new_patterns + excluded.new_patterns,
            new_variants = new_variants + excluded.new_variants,
            reviews      = reviews + excluded.reviews,
            minutes      = ROUND(minutes + excluded.minutes, 2)`,
    params: [
      today,
      d.answers || 0,
      d.correct || 0,
      d.newPatterns || 0,
      d.newVariants || 0,
      d.reviews || 0,
      Math.round((d.minutes || 0) * 100) / 100,
      JSON.stringify(d.kind || {})
    ]
  }];
}

/** 连续打卡：今天还没记过就续上（昨天记过 +1，断过就归 1），best 只涨不跌 */
export function streakOps(today: string = localToday()): Op[] {
  const y = localToday(new Date(new Date(today + 'T12:00:00').getTime() - 86400000));
  return [{
    sql: `INSERT INTO streak(id, current, best, last_date) VALUES(1, 1, 1, ?)
          ON CONFLICT(id) DO UPDATE SET
            current   = CASE WHEN last_date = ? THEN current WHEN last_date = ? THEN current + 1 ELSE 1 END,
            best      = MAX(best, CASE WHEN last_date = ? THEN current WHEN last_date = ? THEN current + 1 ELSE 1 END),
            last_date = ?`,
    params: [today, today, y, today, y, today]
  }];
}

/* ── SM-2 间隔复习 ─────────────────────────────────────── */
export interface SrsCard {
  item_type: string;
  item_id: string;
  ease: number;
  interval_days: number;
  reps: number;
  lapses: number;
  due_at: string | null;
  last_at: string | null;
  state: string;
}

export interface SrsNext {
  ease: number;
  interval_days: number;
  reps: number;
  lapses: number;
  due_at: string;
  state: 'new' | 'learning' | 'review' | 'relearning';
}

/**
 * 经典 SM-2：grade 0–5，>=3 算记住
 *   记住：ease 微调（0.1 − (5−q)(0.08 + (5−q)·0.02)，下限 1.3）；间隔 1 天 → 6 天 → ×ease；上限 180 天
 *   忘了：lapses +1，reps 归 0，间隔 1 天，状态 relearning
 */
export function sm2Next(card: SrsCard | null, grade: number, now: Date = new Date()): SrsNext {
  const q = Math.max(0, Math.min(5, grade));
  let ease = card?.ease ?? 2.5;
  let reps = card?.reps ?? 0;
  let interval = card?.interval_days ?? 0;
  let lapses = card?.lapses ?? 0;
  let state: SrsNext['state'] = (card?.state as SrsNext['state']) || 'new';

  if (q >= 3) {
    ease = Math.max(1.3, ease + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
    reps = reps + 1;
    if (reps === 1) interval = 1;
    else if (reps === 2) interval = 6;
    else interval = Math.min(180, Math.round(Math.max(1, interval) * ease));
    state = reps >= 2 ? 'review' : 'learning';
  } else {
    lapses = lapses + 1;
    reps = 0;
    interval = 1;
    state = 'relearning';
  }
  const r = (x: number) => Math.round(x * 1000) / 1000;
  return {
    ease: r(ease),
    interval_days: interval,
    reps,
    lapses,
    due_at: shiftDays(interval, now),
    state
  };
}

/** 把一次评分写进 srs_cards + review_log */
export function srsOps(card: SrsCard | null, grade: number, now: Date = new Date()): Op[] {
  if (!card) return [];
  const n = sm2Next(card, grade, now);
  const at = localNow(now);
  return [
    {
      sql: `INSERT INTO srs_cards(item_type, item_id, ease, interval_days, reps, lapses, due_at, last_at, state)
            VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(item_type, item_id) DO UPDATE SET
              ease = excluded.ease, interval_days = excluded.interval_days, reps = excluded.reps,
              lapses = excluded.lapses, due_at = excluded.due_at, last_at = excluded.last_at, state = excluded.state`,
      params: [card.item_type, card.item_id, n.ease, n.interval_days, n.reps, n.lapses, n.due_at, at, n.state]
    },
    {
      sql: 'INSERT INTO review_log(item_type, item_id, grade, at, due_at, interval_days, ease) VALUES(?,?,?,?,?,?,?)',
      params: [card.item_type, card.item_id, grade, at, n.due_at, n.interval_days, n.ease]
    }
  ];
}

/** 错题入库（kind: dialogue | transfer | reverse | review …） */
export function mistakeOp(m: {
  kind: string; patternId?: string | null; variantId?: string | null; slotKey?: string | null;
  myAnswer: string; expected: string; wrongType?: string; note?: string;
}): Op {
  const at = localNow();
  return {
    sql: `INSERT INTO mistakes(at, kind, pattern_id, variant_id, slot_key, my_answer, expected, wrong_type, note, resolved, resolve_count, last_at)
          VALUES(?,?,?,?,?,?,?,?,?,0,0,?)`,
    params: [at, m.kind, m.patternId ?? null, m.variantId ?? null, m.slotKey ?? null, m.myAnswer, m.expected, m.wrongType || '', m.note || '', at]
  };
}

/** 答题流水 */
export function answerOp(a: {
  kind: string; patternId?: string | null; variantId?: string | null; wordId?: string | null;
  answer: string; expected: string; correct: boolean; ms?: number; hintUsed?: boolean; wrongType?: string | null;
}): Op {
  return {
    sql: `INSERT INTO answer_log(at, kind, pattern_id, variant_id, word_id, answer, expected, correct, ms, hint_used, wrong_type)
          VALUES(?,?,?,?,?,?,?,?,?,?,?)`,
    params: [localNow(), a.kind, a.patternId ?? null, a.variantId ?? null, a.wordId ?? null, a.answer, a.expected, a.correct ? 1 : 0, a.ms || 0, a.hintUsed ? 1 : 0, a.wrongType ?? null]
  };
}

/** 英文句子比对：忽略大小写、弯引号、标点、多余空格 */
export function normEn(s: string): string {
  return (s || '')
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[.,!?;:"“”]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}
