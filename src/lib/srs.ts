import { SenProg } from '../types';

/** 间隔（小时）按掌握等级 0..6 —— 参考艾宾浩斯遗忘曲线与 SM-2 的简化版 */
export const INTERVALS_H = [0, 8, 24, 72, 168, 336, 720];

export const LEVEL_NAME = ['新句', '初识', '眼熟', '熟悉', '稳固', '熟练', '长驻'];

export function schedule(prog: SenProg | undefined, success: boolean, rank: string): SenProg {
  const now = Date.now();
  const base: SenProg = prog || { lv: 0, due: now, best: 'C', reps: 0, wrong: 0, lastAt: 0 };
  let lv = base.lv;
  if (success) lv = Math.min(6, lv + 1);
  else lv = Math.max(0, lv - 1);
  const hours = success ? INTERVALS_H[lv] : 0.25;
  const rankOrder = ['C', 'B', 'A', 'S', 'SS', 'SSS'];
  const best = rankOrder.indexOf(rank) > rankOrder.indexOf(base.best) ? rank : base.best;
  return {
    lv,
    due: now + hours * 3600 * 1000,
    best,
    reps: base.reps + 1,
    wrong: base.wrong + (success ? 0 : 1),
    lastAt: now
  };
}

export function isDue(p: SenProg | undefined, now = Date.now()): boolean {
  if (!p) return false;
  return p.due <= now && p.lv > 0;
}

export function dueCount(progress: Record<string, SenProg>, now = Date.now()): number {
  return Object.values(progress).filter((p) => isDue(p, now)).length;
}