import { Unit } from '../types';
import { BuiltinBook } from './course-kit';
import { COURSE_1 } from './course-1';
import { COURSE_2 } from './course-2';
import { COURSE_3 } from './course-3';
import { COURSE_4 } from './course-4';

/**
 * 拾语自编课程（v1.9.0）——取代旧的内置 16 讲语法课。
 * 四册阶梯教材，每册 8 课、每课 6 句，一句一句教完整句子：
 *   第一册 A0 开口句 → 第二册 A1 日常句 → 第三册 A2 交流句 → 第四册 B1 表达句。
 * 这四册直接作为「内置书」出现在书库最前面，可点「开始闯关」按类型（听写 / 默写 / 看英写中 / 看中写英）练。
 */
export const BUILTIN_BOOKS: BuiltinBook[] = [COURSE_1, COURSE_2, COURSE_3, COURSE_4];

export const BUILTIN_UNITS: Unit[] = BUILTIN_BOOKS.flatMap((b) => b.units);

export const PACKS: { bookId: string; name: string; desc: string; ids: string[] }[] = BUILTIN_BOOKS.map((b) => ({
  bookId: b.id,
  name: b.title,
  desc: b.desc,
  ids: b.units.map((u) => u.id)
}));

export function findUnit(units: Unit[], id: string | undefined): Unit | undefined {
  if (!id) return undefined;
  return units.find((u) => u.id === id);
}

export function findBuiltinBook(id: string | undefined): BuiltinBook | undefined {
  if (!id) return undefined;
  return BUILTIN_BOOKS.find((b) => b.id === id);
}

export function isBuiltinUnitId(id: string | undefined): boolean {
  return !!id && BUILTIN_UNITS.some((u) => u.id === id);
}

export function allSentenceCount(units: Unit[]): number {
  return units.reduce((n, u) => n + u.sentences.length, 0);
}
