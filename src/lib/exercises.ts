import { Unit, Sentence, Step, SenProg, Role, ROLE_ORDER, ROLE_META } from '../types';
import { shuffle, hashStr } from './check';
import { isDue } from './srs';

const ROLE_WORDS = ['主语', '谓语', '宾语', '表语', '定语', '状语', '补语', '引导词', '连词', '独立成分'];

function glossRevealsRole(s: Sentence, idx: number): boolean {
  const g = s.chunks[idx].g || '';
  return ROLE_WORDS.some((w) => g.includes(w));
}

function guessStep(s: Sentence, unitId: string): Step | null {
  const candidates: number[] = [];
  s.chunks.forEach((c, i) => {
    if (c.r !== 'excl' && c.r !== 'conn' && !glossRevealsRole(s, i)) candidates.push(i);
  });
  if (!candidates.length) return null;
  const pick = candidates[hashStr(s.id + 'g') % candidates.length];
  const c = s.chunks[pick];
  const right = ROLE_META[c.r].zh;
  const others = ROLE_ORDER.filter((r) => r !== c.r && r !== 'excl' && !(c.r === 'conn' && r === 'conn')).map((r) => ROLE_META[r].zh);
  const pool = shuffle(others, hashStr(s.id + 'go')).slice(0, 3);
  const labels = shuffle([right, ...pool], hashStr(s.id + 'gs'));
  return {
    key: `${s.id}:guess`,
    sentenceId: s.id,
    unitId,
    type: 'guess',
    data: {
      chunkIdx: pick,
      question: `「${c.t}」在句中作什么成分？`,
      options: labels.map((l) => ({ label: l, ok: l === right })),
      answer: right,
      explain: `${ROLE_META[c.r].zh}（${ROLE_META[c.r].en}）：${ROLE_META[c.r].hint}。`
    }
  };
}

function chunkStep(s: Sentence, unitId: string): Step {
  const n = s.chunks.length;
  let order = shuffle(Array.from({ length: n }, (_, i) => i), hashStr(s.id + 'c'));
  if (n > 1 && order.every((v, i) => v === i)) order = order.slice(1).concat(order[0]);
  return { key: `${s.id}:chunk`, sentenceId: s.id, unitId, type: 'chunk', data: { order } };
}

/** 选挖空的语块：优先谓语动词，其次连词/表语，最多 2 个 */
export function pickBlanks(s: Sentence): number[] {
  const prio: Record<Role, number> = { verb: 5, conn: 4, pred: 3, adv: 2, obj: 2, attr: 1, subj: 1, comp: 1, excl: 0 };
  const scored = s.chunks
    .map((c, i) => ({ i, sc: prio[c.r] * 10 + c.t.replace(/\s/g, '').length }))
    .filter((x) => s.chunks[x.i].r !== 'excl')
    .sort((a, b) => b.sc - a.sc);
  if (!scored.length) return [0];
  const k = s.chunks.length <= 4 ? 1 : 2;
  return scored.slice(0, Math.min(k, scored.length)).map((x) => x.i).sort((a, b) => a - b);
}

function clozeStep(s: Sentence, unitId: string): Step {
  return { key: `${s.id}:cloze`, sentenceId: s.id, unitId, type: 'cloze', data: { blanks: pickBlanks(s) } };
}

function recallStep(s: Sentence, unitId: string): Step {
  return { key: `${s.id}:recall`, sentenceId: s.id, unitId, type: 'recall', data: {} };
}

function dictationStep(s: Sentence, unitId: string): Step {
  return { key: `${s.id}:dictation`, sentenceId: s.id, unitId, type: 'dictation', data: {} };
}

function en2zhStep(s: Sentence, unitId: string): Step {
  return { key: `${s.id}:en2zh`, sentenceId: s.id, unitId, type: 'en2zh', data: { zh: s.zh } };
}

export function hasZh(s: Sentence): boolean {
  return !!(s.zh && s.zh.trim());
}

export type PlayMode = 'mix' | 'recall' | 'dictation' | 'en2zh' | 'all';

/** 一讲课程的完整闯关步骤（auto 单元不生成猜一猜；无中文的句子把默写自动换成听写） */
export function buildSession(unit: Unit, mode: PlayMode): Step[] {
  const steps: Step[] = [];
  for (const s of unit.sentences) {
    const zh = hasZh(s);
    if (mode === 'mix') {
      if (!unit.auto) {
        const g = guessStep(s, unit.id);
        if (g) steps.push(g);
      }
      steps.push(chunkStep(s, unit.id));
      steps.push(clozeStep(s, unit.id));
      steps.push(zh ? recallStep(s, unit.id) : dictationStep(s, unit.id));
    } else if (mode === 'recall') {
      steps.push(zh ? recallStep(s, unit.id) : dictationStep(s, unit.id));
    } else if (mode === 'dictation') {
      steps.push(dictationStep(s, unit.id));
    } else if (mode === 'en2zh') {
      if (zh) steps.push(en2zhStep(s, unit.id));
      else steps.push(recallStep(s, unit.id));
    } else if (mode === 'all') {
      // 混合挑战：每句从可用玩法里按句子 id 确定性地抽 3 种，轮换着练
      const pool: Step[] = [chunkStep(s, unit.id), clozeStep(s, unit.id), zh ? recallStep(s, unit.id) : dictationStep(s, unit.id)];
      if (zh) pool.push(en2zhStep(s, unit.id));
      pool.push(dictationStep(s, unit.id));
      const picked = shuffle(pool, hashStr(s.id + 'all')).slice(0, 3);
      // 保持“先拼/填，后写/听”的大致节奏
      const order: Step['type'][] = ['chunk', 'cloze', 'recall', 'en2zh', 'dictation'];
      picked.sort((a, b) => order.indexOf(a.type) - order.indexOf(b.type));
      steps.push(...picked);
    }
  }
  return steps;
}

interface Found {
  unit: Unit;
  sentence: Sentence;
  prog?: SenProg;
}

export function indexSentences(units: Unit[]): Map<string, Found> {
  const map = new Map<string, Found>();
  for (const unit of units) for (const sentence of unit.sentences) map.set(sentence.id, { unit, sentence });
  return map;
}

export function buildReviewSteps(units: Unit[], progress: Record<string, SenProg>, limit = 8, unitId?: string): Step[] {
  const due: Found[] = [];
  for (const unit of units) {
    if (unitId && unit.id !== unitId) continue;
    for (const sentence of unit.sentences) {
      const prog = progress[sentence.id];
      if (isDue(prog)) due.push({ unit, sentence, prog });
    }
  }
  due.sort((a, b) => (a.prog!.due || 0) - (b.prog!.due || 0));
  const picked = due.slice(0, limit);
  const steps: Step[] = [];
  picked.forEach((f, i) => {
    const lv = f.prog?.lv || 0;
    const zh = hasZh(f.sentence);
    if (f.unit.auto) {
      if (zh) {
        const kinds = [clozeStep, recallStep, en2zhStep] as const;
        steps.push(kinds[i % 3](f.sentence, f.unit.id));
      } else {
        steps.push(i % 2 === 0 ? clozeStep(f.sentence, f.unit.id) : dictationStep(f.sentence, f.unit.id));
      }
      return;
    }
    if (lv <= 1) {
      steps.push(chunkStep(f.sentence, f.unit.id));
      steps.push(clozeStep(f.sentence, f.unit.id));
    } else if (lv === 2) {
      steps.push(clozeStep(f.sentence, f.unit.id));
    } else if (lv <= 4) {
      steps.push(zh ? recallStep(f.sentence, f.unit.id) : dictationStep(f.sentence, f.unit.id));
    } else {
      if (zh && i % 3 === 2) steps.push(en2zhStep(f.sentence, f.unit.id));
      else steps.push(i % 2 === 0 ? dictationStep(f.sentence, f.unit.id) : zh ? recallStep(f.sentence, f.unit.id) : dictationStep(f.sentence, f.unit.id));
    }
  });
  return steps;
}

export function countDue(units: Unit[], progress: Record<string, SenProg>, unitId?: string): number {
  let n = 0;
  for (const unit of units) {
    if (unitId && unit.id !== unitId) continue;
    for (const s of unit.sentences) if (isDue(progress[s.id])) n++;
  }
  return n;
}