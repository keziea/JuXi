export type Role = 'subj' | 'verb' | 'obj' | 'pred' | 'attr' | 'adv' | 'comp' | 'conn' | 'excl';

export interface Chunk {
  /** 原文片段（与英文原句按空格拼接后一致） */
  t: string;
  /** 句子成分 */
  r: Role;
  /** 中文释义 / 作用说明 */
  g: string;
}

export interface Sentence {
  id: string;
  en: string;
  zh: string;
  chunks: Chunk[];
  /** 本句语法点提示 */
  tip: string;
}

export interface GuideCard {
  h: string;
  b: string;
}

export interface Unit {
  id: string;
  pack: string;
  level: string;
  title: string;
  subtitle: string;
  pattern: string;
  guide: GuideCard[];
  sentences: Sentence[];
  /** 用户导入的课程会带 auto 标记 */
  auto?: boolean;
  /** 所属书籍 id（书籍导入时写入） */
  bookId?: string;
  /** 在书中的单元序号（从 1 开始） */
  ord?: number;
}

export interface BookMeta {
  id: string;
  title: string;
  createdAt: number;
}

/** 发音引擎：auto 全链路自动 / pack 只用内置离线包 / youdao 在线真人优先 / sys 只用系统语音 */
export type AudioEngine = 'auto' | 'pack' | 'youdao' | 'sys';

export interface Settings {
  theme: 'mist' | 'ink' | 'parchment';
  fontSize: number;
  rate: number;
  engine: AudioEngine;
  accent: 'US' | 'UK';
  fx: 'full' | 'lite' | 'off';
  dailyGoal: number;
  autoSpeak: boolean;
  /** 界面音效（答对 / 答错 / 完成），默认开 */
  sfx?: boolean;
  /** 发音人 id（v1.4.0）：'auto' 或 pack-us / youdao-us / baidu-us / sys:<系统语音名> 等 */
  voice?: string;
  /** 发音设置版本号，用于把老版本默认值迁移到离线发音包（见 store.normalizeState） */
  audioVer?: number;
}

export interface SenProg {
  lv: number;
  due: number;
  best: string;
  reps: number;
  wrong: number;
  lastAt: number;
}

export interface LessonProg {
  best: string;
  done: boolean;
  lastAt: number;
  sessions: number;
}

export interface DayStat {
  xp: number;
  sentences: number;
  steps: number;
  correct: number;
  total: number;
  ms: number;
}

export interface WordNote {
  word: string;
  phonetic: string;
  def: string;
  at: number;
}

/** 单句学习记录：学完一句（或复习一句）就记一条，能回看“学到哪本书哪一课哪一句” */
export interface StudyRecord {
  id: string;
  at: number;
  unitId: string;
  unitTitle: string;
  /** 所属书名 / 内置课程包名 */
  pack: string;
  bookId?: string;
  /** 在书中的第几课（1 起） */
  lessonOrd?: number;
  sentenceId: string;
  /** 在本课中的第几句（1 起） */
  sentenceIndex: number;
  sentenceTotal: number;
  en: string;
  zh?: string;
  mode: string;
  rank?: string;
  ok?: boolean;
}

/** 学习位置：上次学到哪一课、第几句、正在练哪个模式 */
export interface LastPos {
  unitId: string;
  unitTitle: string;
  pack: string;
  bookId?: string;
  sentenceId: string;
  sentenceIndex: number;
  sentenceTotal: number;
  offset: number;
  idx: number;
  steps: number;
  mode: string;
  at: number;
}

export interface State {
  settings: Settings;
  progress: Record<string, SenProg>;
  lessons: Record<string, LessonProg>;
  stats: {
    daily: Record<string, DayStat>;
    xp: number;
    streak: number;
    lastDay: string;
  };
  imported: Unit[];
  books: BookMeta[];
  words: Record<string, WordNote>;
  notes: Record<string, string>;
  /** 上次练习位置（用于首页“继续上次”） */
  lastSession?: LastSession;
  /** 上次学到哪一课哪一句（v1.5.0） */
  lastPos?: LastPos;
  /** 句子学习记录（v1.5.0，按时间倒序保留最近 500 条） */
  records?: StudyRecord[];
}

export type SessionMode = 'mix' | 'recall' | 'dictation' | 'en2zh' | 'all' | 'review';

/** 断点续学：上次练到哪一讲、哪种模式、第几步 */
export interface LastSession {
  unitId: string;
  mode: SessionMode;
  offset: number;
  idx: number;
  steps: number;
  at: number;
}

export interface Route {
  page: 'dashboard' | 'records' | 'courses' | 'books' | 'book' | 'unit' | 'learn' | 'review' | 'library' | 'phonetics' | 'resources' | 'import' | 'stats' | 'words' | 'settings';
  unitId?: string;
  /** book 详情页用：书 id 也放在 unitId 里 */
  mode?: SessionMode;
  nonce?: number;
  /** 长单元分段练习：从第几句开始（0 起） */
  offset?: number;
}

export interface Step {
  key: string;
  sentenceId: string;
  unitId: string;
  type: 'guess' | 'chunk' | 'cloze' | 'recall' | 'dictation' | 'en2zh';
  /** 题面与判定所需的附加数据 */
  data: any;
}

export const ROLE_ORDER: Role[] = ['subj', 'verb', 'obj', 'pred', 'attr', 'adv', 'comp', 'conn', 'excl'];

export const ROLE_META: Record<Role, { zh: string; en: string; hint: string }> = {
  subj: { zh: '主语', en: 'Subject', hint: '动作的发出者，或被陈述的对象' },
  verb: { zh: '谓语', en: 'Verb', hint: '说明主语的动作或状态；助动词也归在这里' },
  obj: { zh: '宾语', en: 'Object', hint: '动作的承受者，回答“做什么 / 谁”' },
  pred: { zh: '表语', en: 'Predicative', hint: '跟在系动词后，说明主语是谁、怎么样' },
  attr: { zh: '定语', en: 'Attributive', hint: '修饰名词，回答“哪一个 / 什么样的”' },
  adv: { zh: '状语', en: 'Adverbial', hint: '修饰动词或整句：时间、地点、方式、原因、目的等' },
  comp: { zh: '补语', en: 'Complement', hint: '补充说明宾语或主语的状态' },
  conn: { zh: '连词/引导词', en: 'Connective', hint: '连词、从句引导词、关系词' },
  excl: { zh: '独立成分', en: 'Exclamation', hint: '感叹词或独立于句子主干的插入语' }
};