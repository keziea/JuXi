import { GuideCard, Role, Sentence, Unit, VocabItem } from '../types';

/**
 * 鹿鸣自编课程（v2.1.0）：
 * 一句一句教的阶梯课程，每课 10 句左右，全部是完整的可听说读写句子。
 *
 * 数据用紧凑的 DSL 书写，这里统一解析成 Unit / Sentence，并从语块里自动抽出本课单词 vocab。
 *
 * 每句一行： 英文 ||| 中文 ||| 语法点 ||| 语块
 * 语块之间用 " · " 分隔，每块写成  "文本|成分=释义" ，
 * 成分取 subj / verb / obj / pred / attr / adv / comp / conn / excl 之一。
 *
 * v2.1.0 新增「同句型变体」：句子第 5 段写  @值1~释义1, 值2~释义2
 * 模板里用 {1} 占位，一个句型会展开成多句（换名字、换名词、换数字），
 * 让人把同一个句型连着说 3~4 遍，真正把「Hello, my name is …」练成本能。
 *   例： "Hello! My name is {1}. ||| 你好！我叫{1}。 ||| …… ||| …… ||| @Li Ming~李明,Xiao Hong~小红,Wang Fang~王芳"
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

/** 变体值：英文~中文 */
interface Variant {
  en: string;
  zh: string;
}

function parseVariants(raw: string): Variant[] {
  if (!raw || !raw.startsWith('@')) return [];
  return raw
    .slice(1)
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean)
    .map((x) => {
      const at = x.indexOf('~');
      if (at < 0) return { en: x, zh: x };
      return { en: x.slice(0, at).trim(), zh: x.slice(at + 1).trim() };
    });
}

/** 把模板里的 {1} 换成变体值 */
function applyVariant(text: string, v: Variant | null): string {
  if (!v) return text.replace(/\{1\}/g, '');
  return text.replace(/\{1\}/g, v.en);
}

function applyVariantZh(text: string, v: Variant | null): string {
  if (!v) return text;
  return text.replace(/\{1\}/g, v.zh);
}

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

/** 把一行 DSL 展开成 1~N 句（带变体的句子会变成 N 句） */
function expandLine(raw: string): { body: string; variants: Variant[] } {
  const parts = raw.split('|||').map((x) => x.trim());
  const variants = parts.length > 4 ? parseVariants(parts[4]) : [];
  const body = parts.slice(0, 4).join(' ||| ');
  return { body, variants };
}

/** 从本课所有句子的语块里抽本课单词：去重、去掉括号注释、按出现频次排序、最多 12 个 */
function deriveVocab(sentences: Sentence[]): VocabItem[] {
  const seen = new Map<string, { item: VocabItem; count: number; at: number }>();
  let at = 0;
  for (const s of sentences) {
    for (const c of s.chunks) {
      const t = c.t.replace(/[.?!,;:]+$/g, '').trim();
      if (t.length < 2 || t.length > 24) continue;
      if (/^[（(]/.test(c.g)) continue; // （助动词）（引导词）这类不算单词
      const g = c.g.replace(/[。！？；，、]+$/g, '').trim();
      if (!g) continue;
      const key = t.toLowerCase();
      at += 1;
      const hit = seen.get(key);
      if (hit) hit.count += 1;
      else seen.set(key, { item: { t, g, r: c.r }, count: 1, at });
    }
  }
  // 频次高的先进（同句型变体里反复出现的骨架词），频次相同按首次出现顺序
  return [...seen.values()]
    .sort((a, b) => b.count - a.count || a.at - b.at)
    .slice(0, 12)
    .map((x) => x.item);
}

export function buildBook(
  book: Omit<BuiltinBook, 'units'>,
  lessons: RawLesson[]
): BuiltinBook {
  const units: Unit[] = lessons.map((l, i) => {
    const groups: Sentence[][] = [];
    let n = 0;
    for (const line of l.sents) {
      const { body, variants } = expandLine(line);
      const list = variants.length ? variants : [null];
      const g: Sentence[] = [];
      for (const v of list) {
        n += 1;
        const one = body
          .split('|||')
          .map((seg) => applyVariant(seg, v))
          .join(' ||| ');
        // 句 id 严格沿用旧的展开顺序，保证老用户已存的进度与重考清单不丢
        const id = `${l.id}s${n}`;
        const s = parseSentence(one, id);
        const base = line.split('|||').map((x) => x.trim());
        s.zh = applyVariantZh(base[1] || s.zh, v);
        s.variant = v ? body.split('|||')[0].trim() : undefined;
        g.push(s);
      }
      groups.push(g);
    }
    // v2.4.0：同一句型只换人名的变体不再连着刷（避免 Hello, my name is X 连敲 3 遍的机械重复），
    // 按句型组轮转交错，把变体隔开几道题再遇见，边学别的句子边自然复习。
    const sentences: Sentence[] = [];
    const cursors = groups.map(() => 0);
    let lastGi = -1;
    for (;;) {
      let bestGi = -1;
      let bestRem = -1;
      for (let gi = 0; gi < groups.length; gi++) {
        const rem = groups[gi].length - cursors[gi];
        if (rem <= 0 || gi === lastGi) continue;
        if (rem > bestRem) { bestRem = rem; bestGi = gi; }
      }
      if (bestGi < 0) bestGi = groups.findIndex((g, gi) => cursors[gi] < g.length);
      if (bestGi < 0) break;
      sentences.push(groups[bestGi][cursors[bestGi]++]);
      lastGi = bestGi;
    }
    return {
      id: l.id,
      bookId: book.id,
      ord: i + 1,
      pack: book.short,
      level: book.level,
      title: l.title,
      subtitle: l.subtitle,
      pattern: l.pattern,
      guide: l.guide,
      sentences,
      vocab: deriveVocab(sentences)
    };
  });
  return { ...book, units };
}
