import { Unit } from '../types';
import { BuiltinBook } from './course-kit';
import { COURSE_1 } from './course-1';
import { COURSE_2 } from './course-2';
import { COURSE_3 } from './course-3';
import { COURSE_4 } from './course-4';
import { COURSE_5 } from './course-5';
import { COURSE_6 } from './course-6';

/**
 * 鹿鸣自编课程（v2.0.0）——六阶阶梯课程，44 课，每课 6 句（共 264 句）：
 *   第一阶 A0 开口句 → 第二阶 A1 日常句 → 第三阶 A2 交流句 → 第四阶 B1 表达句
 *   → 第五阶 B2 复合句 → 第六阶 C1 长难句。
 * 课程只在「课程」页出现，是「教」的主线：每课先过本课单词（可跳过），再练本课句子的语法训练（可跳过）。
 * 书库只放用户自己导入的书（纯导入、不内置）。
 */
export const STAGES: { id: string; idx: number; cn: string; band: string; book: BuiltinBook }[] = [
  { id: COURSE_1.id, idx: 1, cn: '一阶', band: '启蒙 · A0', book: COURSE_1 },
  { id: COURSE_2.id, idx: 2, cn: '二阶', band: '日常 · A1', book: COURSE_2 },
  { id: COURSE_3.id, idx: 3, cn: '三阶', band: '交流 · A2', book: COURSE_3 },
  { id: COURSE_4.id, idx: 4, cn: '四阶', band: '表达 · B1', book: COURSE_4 },
  { id: COURSE_5.id, idx: 5, cn: '五阶', band: '进阶 · B2', book: COURSE_5 },
  { id: COURSE_6.id, idx: 6, cn: '六阶', band: '高阶 · C1', book: COURSE_6 }
];

export const BUILTIN_BOOKS: BuiltinBook[] = STAGES.map((s) => s.book);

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

export function findStage(bookId: string | undefined) {
  if (!bookId) return undefined;
  return STAGES.find((s) => s.id === bookId);
}

export function isBuiltinUnitId(id: string | undefined): boolean {
  return !!id && BUILTIN_UNITS.some((u) => u.id === id);
}

export function allSentenceCount(units: Unit[]): number {
  return units.reduce((n, u) => n + u.sentences.length, 0);
}
