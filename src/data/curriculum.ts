import { Unit } from '../types';
import { UNITS_BASIC } from './units-basic';
import { UNITS_MID } from './units-mid';
import { UNITS_ADV } from './units-adv';

export const BUILTIN_UNITS: Unit[] = [...UNITS_BASIC, ...UNITS_MID, ...UNITS_ADV];

export const PACKS: { name: string; desc: string; ids: string[] }[] = [
  {
    name: '基础篇 · A1',
    desc: 'be 动词、There be、一般现在时 / 进行时 / 过去时：把句子的骨架立起来。',
    ids: ['u01', 'u02', 'u03', 'u04', 'u05', 'u06']
  },
  {
    name: '进阶篇 · A2',
    desc: '将来时、情态动词、现在完成时、比较级、被动语态：能说明白，也能写正确。',
    ids: ['u07', 'u08', 'u09', 'u10', 'u11']
  },
  {
    name: '提升篇 · B1',
    desc: '宾语从句、定语从句、状语从句、非谓语、虚拟与倒装：读懂长难句，写出好句子。',
    ids: ['u12', 'u13', 'u14', 'u15', 'u16']
  }
];

export function findUnit(units: Unit[], id: string | undefined): Unit | undefined {
  if (!id) return undefined;
  return units.find((u) => u.id === id);
}

export function allSentenceCount(units: Unit[]): number {
  return units.reduce((n, u) => n + u.sentences.length, 0);
}