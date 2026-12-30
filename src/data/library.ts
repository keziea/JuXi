import { BUILTIN_UNITS } from './curriculum';

export interface TenseRow {
  name: string;
  form: string;
  use: string;
  sign: string;
  ex: string;
}

export const TENSES: TenseRow[] = [
  { name: '一般现在时', form: 'do / does（三单加 -s）', use: '习惯、事实、时刻表；主将从现里的从句', sign: 'always, usually, often, every day', ex: 'He plays basketball every weekend.' },
  { name: '一般过去时', form: 'did（过去式）', use: '过去某时发生并结束的动作或状态', sign: 'yesterday, last week, ...ago, in 2020', ex: 'I visited my grandparents last weekend.' },
  { name: '一般将来时', form: 'will do / be going to do', use: '将来的动作或计划', sign: 'tomorrow, next year, in the future', ex: 'I will call you tomorrow morning.' },
  { name: '现在进行时', form: 'am / is / are + doing', use: '此刻或现阶段正在进行的动作', sign: 'now, at the moment, Look! / Listen!', ex: 'She is reading a book in her room.' },
  { name: '过去进行时', form: 'was / were + doing', use: '过去某一刻正在进行的动作', sign: 'at that time, when / while 从句', ex: 'He was watching TV when I came in.' },
  { name: '现在完成时', form: 'have / has + done', use: '过去影响现在；从过去持续到现在', sign: 'already, yet, ever, never, for, since', ex: 'I have already finished my homework.' },
  { name: '过去完成时', form: 'had + done', use: '“过去的过去”：发生在另一个过去动作之前', sign: 'by the time, before, after, already', ex: 'She had left before I arrived.' },
  { name: '一般过去将来时', form: 'would do / was going to do', use: '从过去看将要发生的事', sign: 'said, thought, asked 后的从句', ex: 'He said that he would come back soon.' }
];

export interface PatternRow {
  name: string;
  form: string;
  ex: string;
}

export const PATTERNS: PatternRow[] = [
  { name: '主谓', form: '主语 + 不及物动词', ex: 'The sun rises in the east.' },
  { name: '主谓宾', form: '主语 + 及物动词 + 宾语', ex: 'Children like playing with toy cars.' },
  { name: '主系表', form: '主语 + 系动词 + 表语', ex: 'The weather was cold yesterday.' },
  { name: '主谓双宾', form: '主语 + 动词 + 间接宾语（人）+ 直接宾语（物）', ex: 'She gave me a book.' },
  { name: '主谓宾补', form: '主语 + 动词 + 宾语 + 宾语补足语', ex: 'An apple a day keeps the doctor away.' },
  { name: 'There be', form: 'There + be + 主语 + 地点 / 时间', ex: 'There is a small garden behind our house.' }
];

export interface ClausalRow {
  kind: string;
  words: string;
  point: string;
  ex: string;
}

export const CLAUSES: ClausalRow[] = [
  { kind: '宾语从句', words: 'that / if / whether / what / where / when ...', point: '从句必须用陈述语序；主句过去时，从句相应用过去时态', ex: 'Can you tell me where the station is?' },
  { kind: '定语从句', words: 'who / which / that / whose / where / when', point: '放在先行词后修饰它；作宾语的关系代词可省略', ex: 'The man who is standing there is my uncle.' },
  { kind: '时间状语从句', words: 'when / while / before / after / until / as soon as', point: '主将从现：主句将来时，从句一般现在时', ex: 'He was watching TV when I came in.' },
  { kind: '条件状语从句', words: 'if / unless', point: '主将从现；unless = if ... not', ex: 'If you work hard, you will make progress.' },
  { kind: '让步状语从句', words: 'although / though', point: 'although 与 but 不能同时用', ex: 'Although it was raining, they still went hiking.' },
  { kind: '原因 / 结果状语从句', words: 'because / since / as；so ... that ...', point: 'because 与 so 不能同时用', ex: 'She was so tired that she fell asleep at once.' }
];

/** 语法讲堂：直接复用 16 讲里的讲解卡片 */
export const GUIDE_UNITS = BUILTIN_UNITS.map((u) => ({
  id: u.id,
  title: u.title,
  pack: u.pack,
  level: u.level,
  pattern: u.pattern,
  subtitle: u.subtitle,
  guide: u.guide,
  examples: u.sentences.map((s) => ({ en: s.en, zh: s.zh }))
}));