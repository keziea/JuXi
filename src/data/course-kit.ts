import { GuideCard, Role, Sentence, Unit } from '../types';

/**
 * 拾语自编课程（v1.9.0）：
 * 一句一句教的阶梯课程，每课 6 句，全部是完整的可听说读写句子，对话按 A / B 一问一答排好。
 * 数据用紧凑的 DSL 书写，这里统一解析成 Unit / Sentence。
 *
 * 每句一行： 英文 ||| 中文 ||| 语法点 ||| 语块
 * 语块之间用 " · " 分隔，每块写成  "文本|成分=释义" ，
 * 成分取 subj / verb / obj / pred / attr / adv / comp / conn / excl 之一。
 */

export interface RawLesson {
  id: string;
  title: string;
  subtitle: string;
  pattern: string;
  guide: GuideCard[];
  sents: string[];
}

export interface BuiltinBook {
  id: string;
  /** 册名（书库书名） */
  title: string;
  /** 封面上用的短名（写进 pack） */
  short: string;
  level: string;
  /** 一句话简介 */
  subtitle: string;
  /** 首页 / 课程页的导语 */
  desc: string;
  units: Unit[];
}

const ROLE_SET: Role[] = ['subj', 'verb', 'obj', 'pred', 'attr', 'adv', 'comp', 'conn', 'excl'];

function parseSentence(raw: string, id: string): Sentence {
  const parts = raw.split('|||').map((x) => x.trim());
  if (parts.length < 4) throw new Error(`[${id}] sentence DSL 需要 4 段：${raw}`);
  const [en, zh, tip, chunkRaw] = parts;
  const chunks = chunkRaw.split('·').map((seg, i) => {
    const s = seg.trim();
    const m = s.match(/^(.+?)\|([a-z]+)=(.+)$/);
    if (!m) throw new Error(`[${id}] 第 ${i + 1} 个语块格式不对：${s}`);
    const [, t, r, g] = m;
    if (!ROLE_SET.includes(r as Role)) throw new Error(`[${id}] 未知成分 ${r}（${s}）`);
    return { t: t.trim(), r: r as Role, g: g.trim() };
  });
  const joined = chunks.map((c) => c.t).join(' ');
  const tail = (en.match(/[.?!]+$/) || [''])[0];
  const enBody = tail ? en.slice(0, -tail.length) : en;
  const okJoin =
    joined === en ||
    (!!tail && joined === enBody) ||
    (joined.endsWith(tail) && tail && joined.slice(0, -tail.length) === enBody);
  if (!okJoin) throw new Error(`[${id}] 语块拼不成原句\n  en: ${en}\n  jn: ${joined}`);
  return { id, en, zh, tip, chunks };
}

export function buildBook(
  book: Omit<BuiltinBook, 'units'>,
  lessons: RawLesson[]
): BuiltinBook {
  const units: Unit[] = lessons.map((l, i) => ({
    id: l.id,
    bookId: book.id,
    ord: i + 1,
    pack: book.short,
    level: book.level,
    title: l.title,
    subtitle: l.subtitle,
    pattern: l.pattern,
    guide: l.guide,
    sentences: l.sents.map((raw, j) => parseSentence(raw, `${l.id}s${j + 1}`))
  }));
  return { ...book, units };
}
