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
  /** v2.1.0：这一句是哪个同句型变体（换的名字 / 名词），普通句没有这个字段 */
  variant?: string;
}

export interface GuideCard {
  h: string;
  b: string;
}

/** 本课单词卡（v2.0.0）：从语块里抽出的本课核心词块 */
export interface VocabItem {
  /** 词 / 词块 */
  t: string;
  /** 中文释义 */
  g: string;
  /** 在句中充当的成分 */
  r: Role;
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
  /** 本课单词（v2.0.0，课程自带；导入的书课时可为空） */
  vocab?: VocabItem[];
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
  /** 界面主题（v2.0.0 新增 frost 亚克力玻璃，默认） */
  theme: 'frost' | 'mist' | 'ink' | 'parchment';
  /** 键盘敲击反馈（v2.0.0）：敲字时的轻微机械键盘声与回弹动效，默认开 */
  keyFx?: boolean;
  /** 界面版本号，用于迁移旧默认值 */
  uiVer?: number;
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
  /** 背单词（v1.7.0）：每日新词上限，默认 10 */
  wordDailyNew?: number;
  /** 背单词（v1.7.0）：每日到期复习上限，默认 40 */
  wordDailyReview?: number;
  /** 背单词（v1.8.0）：拼写答错后必须照着正确拼写抄一遍才能进下一词，默认开 */
  wordSpellRewrite?: boolean;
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
  /** 背单词（v1.7.0）：当天新学词数、复习词数、正确数、作答总数 */
  newWords?: number;
  wordReviews?: number;
  wordCorrect?: number;
  wordTotal?: number;
}

export interface WordNote {
  word: string;
  phonetic: string;
  def: string;
  at: number;
}

/** 单个单词的背词记忆进度（v1.7.0）：stage 0–8 对应间隔 10 分钟 → 60 天 */
export interface WordProg {
  /** 记忆阶段 0..8，5 起算「已掌握」 */
  stage: number;
  /** 下次到期时间戳（毫秒） */
  due: number;
  /** 累计作答次数 */
  reps: number;
  /** 遗忘次数（点「不认识」或测错） */
  lapses: number;
  correct: number;
  wrong: number;
  lastAt: number;
  firstAt: number;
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

/** 某一练习模式在某一课里的独立进度（v1.6.0：默写 / 听写·选英文 / 听写·选中文 各自记到哪一句） */
export interface ModeUnitProg {
  /** 已在该模式下完成的句子 id */
  done: string[];
  /** 该模式下最近练到的句子 id 与原课第几句（1 起） */
  lastSentenceId?: string;
  lastIndex: number;
  /** 该模式下拿过的最好评级 */
  best?: string;
  /** 该模式下这一课是否全部学完（通关） */
  passed?: boolean;
  /** 答错后等待重考的句子 id（v2.0.0：重抄完隔 3 题再考一次，没考完就退出时留着下次补） */
  recheck?: string[];
  lastAt: number;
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
  /** 按练习模式分开记录的进度：mode -> unitId -> 进度（v1.6.0） */
  modeProgress?: Record<string, Record<string, ModeUnitProg>>;
  /** 单词记忆进度：小写单词 -> 进度（v1.7.0） */
  wordProgress?: Record<string, WordProg>;
  /** 课程进度（v2.0.0）：unitId -> 这一课学到哪 */
  course?: Record<string, CourseLessonProg>;
}

/** 一课课程的进度（v2.0.0）：单词过没过、语法开没开、最近在练哪种模式 */
export interface CourseLessonProg {
  /** 已看过 / 标记会的词（小写） */
  known?: string[];
  /** 单词环节跳过 */
  vocabSkipped?: boolean;
  /** 语法环节跳过 */
  grammarSkipped?: boolean;
  /** 最近练的模式 */
  lastMode?: string;
  /** 最近练到第几句（0 起） */
  lastIdx?: number;
  /** 最近一次进入的时间 */
  at: number;
}

export type SessionMode =
  | 'listen-en'
  | 'listen-zh'
  | 'recall'
  | 'zh2en'
  | 'en2zh'
  | 'dictation'
  | 'copy'
  | 'mix'
  | 'all'
  | 'review';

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
  page: 'dashboard' | 'path' | 'frameworks' | 'framework' | 'learn-fw' | 'dialogues' | 'dialogue' | 'review3' | 'mistakes' | 'stats3' | 'vocab' | 'records' | 'courses' | 'lesson' | 'books' | 'book' | 'read' | 'unit' | 'learn' | 'review' | 'library' | 'phonetics' | 'resources' | 'import' | 'stats' | 'words' | 'settings';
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
  type: 'guess' | 'chunk' | 'cloze' | 'recall' | 'zh2en' | 'dictation' | 'copy' | 'en2zh' | 'listen';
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