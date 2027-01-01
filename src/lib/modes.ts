import type { IconName } from '../components/ui';
import { Sentence, SessionMode, State, Unit } from '../types';

export interface ModeMeta {
  label: string;
  /** 按钮、标签里用的短名 */
  short: string;
  desc: string;
  icon: IconName;
  /** 需要中文题面 / 中文选项；书上没有中文的句子会跳过这一模式 */
  needsZh?: boolean;
}

/** 所有练习模式的统一名称与说明（记录页、首页、导出报告、闯关选择都用这一份） */
export const MODE_META: Record<string, ModeMeta> = {
  'listen-en': {
    label: '听写 · 选英文',
    short: '听写·选英文',
    desc: '播放发音，从 4 个英文句子里选出你听到的那一句',
    icon: 'volume'
  },
  'listen-zh': {
    label: '听写 · 选中文',
    short: '听写·选中文',
    desc: '播放发音，从 4 个中文意思里选出对应的一项',
    icon: 'volume',
    needsZh: true
  },
  recall: {
    label: '默写',
    short: '默写',
    desc: '看中间的中文，敲出完整英文句子；写错抄对后隔 3 题重考',
    icon: 'pen',
    needsZh: true
  },
  en2zh: {
    label: '看英文写中文',
    short: '看英写中',
    desc: '看中间的英文，写出中文意思（大意对即可）',
    icon: 'translate',
    needsZh: true
  },
  zh2en: {
    label: '看中文写英文',
    short: '看中写英',
    desc: '显示中文，写出英文句子；按回车或点「检查」判断对错',
    icon: 'pen',
    needsZh: true
  },
  dictation: {
    label: '听音默写',
    short: '听音默写',
    desc: '只听发音（可反复听），把听到的完整英文句子敲出来',
    icon: 'headphone'
  },
  copy: {
    label: '居中抄写',
    short: '抄写',
    desc: '英文原句居中显示，照着敲一遍；写错原地改到对，抄对自动朗读',
    icon: 'pen'
  },
  mix: {
    label: '综合闯关',
    short: '综合闯关',
    desc: '猜成分 → 拼语块 → 挖空 → 默写 / 听写，一步步拆句子',
    icon: 'target'
  },
  all: {
    label: '混合挑战',
    short: '混合挑战',
    desc: '每一句随机抽 3 种玩法轮换着练',
    icon: 'refresh'
  },
  review: {
    label: '间隔复习',
    short: '间隔复习',
    desc: '按记忆曲线复习到期的句子',
    icon: 'review'
  }
};

export function modeName(m?: string): string {
  if (!m) return MODE_META.mix.label;
  return MODE_META[m]?.label || m;
}

export function modeIcon(m?: string): IconName {
  return MODE_META[m || 'mix']?.icon || 'book';
}

export const SESSION_MODES: SessionMode[] = ['listen-en', 'listen-zh', 'recall', 'zh2en', 'en2zh', 'dictation', 'copy', 'mix', 'all', 'review'];

export function isSessionMode(m: any): m is SessionMode {
  return typeof m === 'string' && (SESSION_MODES as string[]).includes(m);
}

/** 可以在书上按类型单独记进度的模式（不含间隔复习） */
export function isDrillMode(m?: string): boolean {
  return !!m && m !== 'review' && SESSION_MODES.includes(m as SessionMode);
}

export function needsZh(mode?: string): boolean {
  return !!mode && !!MODE_META[mode]?.needsZh;
}

/** 这一模式下这本书 / 这一课能出的句子（需要中文的模式会跳过没有中文的句子） */
export function eligibleSentences(unit: Unit, mode?: string): Sentence[] {
  if (!needsZh(mode)) return unit.sentences;
  return unit.sentences.filter((s) => !!(s.zh && s.zh.trim()));
}

export interface ModeCard {
  id: 'listen' | 'recall' | 'en2zh' | 'zh2en';
  label: string;
  desc: string;
  icon: IconName;
  /** 听写卡片带两个子选项 */
  subs?: SessionMode[];
}

/** 四种主闯关类型（听写卡片内分「选英文 / 选中文」） */
export const CORE_MODE_CARDS: ModeCard[] = [
  {
    id: 'listen',
    label: '听写',
    desc: '播放发音，选出你听到的英文句子，或选出对应的中文',
    icon: 'volume',
    subs: ['listen-en', 'listen-zh']
  },
  {
    id: 'recall',
    label: '默写',
    desc: '显示中文，敲出英文句子；按回车或点「检查」判断对错',
    icon: 'pen'
  },
  {
    id: 'en2zh',
    label: '看英文写中文',
    desc: '显示英文，敲出中文意思；按回车或点「检查」判断对错',
    icon: 'translate'
  },
  {
    id: 'zh2en',
    label: '看中文写英文',
    desc: '显示中文，敲出英文句子；按回车或点「检查」判断对错',
    icon: 'pen'
  }
];

/** 额外玩法：听音拼写、综合闯关、混合挑战 */
export const EXTRA_MODES: SessionMode[] = ['dictation', 'mix', 'all'];

export interface ModeUnitStats {
  total: number;
  done: number;
  pct: number;
  passed: boolean;
  best?: string;
  lastIndex?: number;
  lastAt?: number;
  /** 下一句该从第几句开始（原课 1 起；全学完回到第 1 句） */
  nextIndex: number;
}

/** 某一模式在某一课里的独立进度（没有完成记录的句子不算） */
export function modeUnitStats(state: State, mode: string, unit: Unit): ModeUnitStats {
  const eligible = eligibleSentences(unit, mode);
  const total = eligible.length;
  const ids = new Set(eligible.map((s) => s.id));
  const prog = state.modeProgress?.[mode]?.[unit.id];
  const doneIds = new Set((prog?.done || []).filter((id) => ids.has(id)));
  const done = doneIds.size;
  const passed = total > 0 && done >= total;
  let nextIndex = 0;
  if (total > 0) {
    const i = unit.sentences.findIndex((s) => ids.has(s.id) && !doneIds.has(s.id));
    nextIndex = i >= 0 ? i + 1 : 1;
  }
  return {
    total,
    done,
    pct: total ? Math.round((done / total) * 100) : 0,
    passed,
    best: prog?.best,
    lastIndex: prog?.lastIndex,
    lastAt: prog?.lastAt,
    nextIndex
  };
}

export interface ModeBookStats {
  total: number;
  done: number;
  pct: number;
  passedUnits: number;
  totalUnits: number;
  lastUnitId?: string;
  lastUnitTitle?: string;
  lastIndex?: number;
  lastAt?: number;
}

/** 某一模式在一本书 / 一组单元里的总进度，并找出这一模式下最近练到哪一课 */
export function modeBookStats(state: State, units: Unit[], mode: string): ModeBookStats {
  let total = 0;
  let done = 0;
  let passedUnits = 0;
  let lastUnitId: string | undefined;
  let lastUnitTitle: string | undefined;
  let lastIndex: number | undefined;
  let lastAt = 0;
  for (const u of units) {
    const st = modeUnitStats(state, mode, u);
    total += st.total;
    done += st.done;
    if (st.passed) passedUnits += 1;
    const at = st.lastAt || state.modeProgress?.[mode]?.[u.id]?.lastAt || 0;
    if (at > lastAt) {
      lastAt = at;
      lastUnitId = u.id;
      lastUnitTitle = u.title;
      lastIndex = st.lastIndex;
    }
  }
  return {
    total,
    done,
    pct: total ? Math.round((done / total) * 100) : 0,
    passedUnits,
    totalUnits: units.length,
    lastUnitId,
    lastUnitTitle,
    lastIndex,
    lastAt: lastAt || undefined
  };
}
