import { State, Unit } from '../types';
import { BUILTIN_BOOKS } from '../data/curriculum';
import { bookIdOf } from '../state/store';

export interface BookView {
  id: string;
  title: string;
  createdAt: number;
  units: Unit[];
  /** v1.9.0：拾语自编四册阶梯课程（内置书，只读不可删） */
  builtin?: boolean;
  subtitle?: string;
  level?: string;
}

/** 把 state 里的书 meta 与导入单元合成“书 → 单元列表”的视图（兼容旧版无 books 的记录）；内置四册排在最前面 */
export function listBooks(state: State): BookView[] {
  const imported = state.imported || [];
  const metas = state.books || [];
  const byId: Record<string, Unit[]> = {};
  for (const u of imported) {
    const bid = bookIdOf(u);
    (byId[bid] ||= []).push(u);
  }
  for (const bid of Object.keys(byId)) {
    byId[bid].sort((a, b) => (a.ord || 0) - (b.ord || 0));
  }
  const out: BookView[] = [];
  for (const b of BUILTIN_BOOKS) {
    out.push({ id: b.id, title: b.title, createdAt: 0, units: b.units, builtin: true, subtitle: b.subtitle, level: b.level });
  }
  const seen = new Set<string>();
  for (const m of metas) {
    seen.add(m.id);
    const units = byId[m.id] || [];
    if (units.length) out.push({ id: m.id, title: m.title, createdAt: m.createdAt, units });
  }
  for (const bid of Object.keys(byId)) {
    if (seen.has(bid)) continue;
    if (BUILTIN_BOOKS.some((b) => b.id === bid)) continue;
    const units = byId[bid];
    out.push({ id: bid, title: units[0]?.pack || '我的导入', createdAt: 0, units });
  }
  return out;
}

export function findBook(state: State, id: string | undefined): BookView | undefined {
  if (!id) return undefined;
  return listBooks(state).find((b) => b.id === id);
}
