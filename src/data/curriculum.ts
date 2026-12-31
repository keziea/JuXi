import { Unit } from '../types';
import { BuiltinBook } from './course-kit';
import { COURSE_0 } from './course-0';
import { COURSE_1 } from './course-1';
import { COURSE_2 } from './course-2';
import { COURSE_3 } from './course-3';
import { COURSE_4 } from './course-4';
import { COURSE_5 } from './course-5';
import { COURSE_6 } from './course-6';
import { COURSE_7 } from './course-7';

/**
 * 鹿鸣自编课程（v2.2.0）——八阶阶梯课程，78 课，每课 8~20 句：
 *   〇阶 开口 A0-  → 一阶 启蒙 A0  → 二阶 日常 A1  → 三阶 交流 A2
 *   → 四阶 表达 B1  → 五阶 进阶 B2  → 六阶 高阶 C1  → 七阶 实战 B1+
 * 〇阶是真正的零起点（从「你好」开始），七阶把前面学的骨架放进真场合（电话、点餐、问路、看病……）。
 * 课程只在「课程」页出现，是「教」的主线：每课先过本课单词（可跳过），再练本课句子的语法训练（可跳过）。
 * 书库只放用户自己导入的书（纯导入、不内置）。
 */
export const STAGES: { id: string; idx: number; cn: string; band: string; book: BuiltinBook }[] = [
  { id: COURSE_0.id, idx: 0, cn: '〇阶', band: '开口 · A0-', book: COURSE_0 },
  { id: COURSE_1.id, idx: 1, cn: '一阶', band: '启蒙 · A0', book: COURSE_1 },
  { id: COURSE_2.id, idx: 2, cn: '二阶', band: '日常 · A1', book: COURSE_2 },
  { id: COURSE_3.id, idx: 3, cn: '三阶', band: '交流 · A2', book: COURSE_3 },
  { id: COURSE_4.id, idx: 4, cn: '四阶', band: '表达 · B1', book: COURSE_4 },
  { id: COURSE_5.id, idx: 5, cn: '五阶', band: '进阶 · B2', book: COURSE_5 },
  { id: COURSE_6.id, idx: 6, cn: '六阶', band: '高阶 · C1', book: COURSE_6 },
  { id: COURSE_7.id, idx: 7, cn: '七阶', band: '实战 · B1+', book: COURSE_7 }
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
