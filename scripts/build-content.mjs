/**
 * v3 内容构建：把「课程 DSL / 内置词库 / 手写框架」统一编译成 electron/seed/content.json
 * 输出结构（主进程 db.cjs 直接读）：
 *   { version, stages[], patterns[{id,stageId,seq,en,zh,scene,tip,slots[],variants[]}], standalone[], words[], dialogues[] }
 *
 * 用法（工程根）： node scripts/build-content.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import esbuild from 'esbuild';

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'electron', 'seed', 'content.json');
const VERSION = '3.0.0-s5';

/* ── 0. 阶段定义（10 阶） ─────────────────────────────── */
const stages = [
  { id: 'st0', seq: 0, code: 'S1', name: '开口', title: '能用一句话完成打招呼和自我介绍', goal: '见到人会说 Hello / My name is… / Nice to meet you，听懂对方问你叫什么', cefr: 'A0-A1', targetPatterns: 12, targetVariants: 120 },
  { id: 'st1', seq: 1, code: 'S2', name: '身边的人和物', title: '能指着东西说这是什么、是谁的', goal: 'This is a… / It is my… / I have a…，能问 Is this yours? 并回答', cefr: 'A1', targetPatterns: 14, targetVariants: 140 },
  { id: 'st2', seq: 2, code: 'S3', name: '我的一天', title: '能说清几点做什么', goal: 'What time is it? / I get up at… / I go to work by…，能描述一天的流程', cefr: 'A1-A2', targetPatterns: 14, targetVariants: 140 },
  { id: 'st3', seq: 3, code: 'S4', name: '吃住行', title: '能点餐、问价、问路', goal: 'I would like… / How much is… / Where is the…，出门办事不求人', cefr: 'A2', targetPatterns: 16, targetVariants: 160 },
  { id: 'st4', seq: 4, code: 'S5', name: '表达想法', title: '能说喜欢什么、会不会、能不能', goal: 'I like… / I can… / Can I…? / I want to…，能表达意愿和请求', cefr: 'A2', targetPatterns: 16, targetVariants: 160 },
  { id: 'st5', seq: 5, code: 'S6', name: '过去和将来', title: '能说昨天做了什么、明天要做什么', goal: 'I went… / I was… / I will… / I am going to…，时间线不再混乱', cefr: 'A2-B1', targetPatterns: 16, targetVariants: 160 },
  { id: 'st6', seq: 6, code: 'S7', name: '说明与解释', title: '能给原因、条件、比较', goal: 'because / if / than / so that，能把两句话说成一句', cefr: 'B1', targetPatterns: 14, targetVariants: 140 },
  { id: 'st7', seq: 7, code: 'S8', name: '连贯表达', title: '能用从句和连接词讲一段话', goal: '定语从句、宾语从句、however / although，能连续说 5 句不散', cefr: 'B1', targetPatterns: 14, targetVariants: 140 },
  { id: 'st8', seq: 8, code: 'S9', name: '场景自如', title: '能打电话、办手续、谈工作', goal: '预约、投诉、面试、邮件口述，能应付真实场景', cefr: 'B1-B2', targetPatterns: 12, targetVariants: 120 },
  { id: 'st9', seq: 9, code: 'S10', name: '综合运用', title: '能讲观点、谈抽象话题', goal: '表达看法、让步、推测，能撑住 2 分钟连续表达', cefr: 'B2', targetPatterns: 12, targetVariants: 120 }
];

/* ── 1. 解析课程 DSL ─────────────────────────────────── */
const BOOK_TO_STAGE = ['st0', 'st1', 'st2', 'st3', 'st4', 'st5', 'st6', 'st7'];

function unescapeTs(s) {
  return s.replace(/\\u0027/g, "'").replace(/\\"/g, '"').replace(/\\\\/g, '\\');
}

function parseCourseFile(file, bookIdx) {
  const text = fs.readFileSync(file, 'utf8');
  const lines = text.split(/\r?\n/);
  const out = [];
  const sents = []; // 旧版展开后的逐句清单（id 沿用 l.id + sN，老用户句级复习卡片靠它对得上）
  let curLesson = '';
  let seq = 0;
  let nInLesson = 0;
  for (const line of lines) {
    const t = line.trim();
    const mLesson = t.match(/^id:\s*'([^']+)'/);
    if (mLesson) { curLesson = mLesson[1]; nInLesson = 0; continue; }
    if (!t.startsWith('"') || !t.includes('|||')) continue;
    let body = t;
    if (body.endsWith(',')) body = body.slice(0, -1);
    body = body.replace(/^"|"$/g, '');
    const parts = body.split('|||').map((x) => x.trim());
    if (parts.length < 2) continue;
    const en = unescapeTs(parts[0]);
    const zh = unescapeTs(parts[1]);
    if (!en || !zh) continue;
    seq++;
    out.push({ en, zh, tip: unescapeTs(parts[2] || ''), chunks: unescapeTs(parts[3] || ''), vraw: unescapeTs(parts[4] || ''), lesson: curLesson, seq, bookIdx });
    // 展开成逐句（带 @变体 的一行展开成多条），编号与旧版 course-kit 的 expandLine 一致
    const vraw = unescapeTs(parts[4] || '');
    const variants = vraw.startsWith('@')
      ? vraw.slice(1).split(',').map((x) => x.trim()).filter(Boolean).map((x) => {
          const i = x.indexOf('~');
          return i < 0 ? { en: x, zh: x } : { en: x.slice(0, i).trim(), zh: x.slice(i + 1).trim() };
        })
      : [];
    const list = variants.length ? variants : [null];
    for (const v of list) {
      nInLesson++;
      sents.push({
        id: `${curLesson}s${nInLesson}`,
        en: applyV(en, v),
        zh: applyV(zh, v),
        note: unescapeTs(parts[2] || '').slice(0, 160),
        lesson: curLesson
      });
    }
  }
  return { rows: out, sents };
}

function applyV(text, v) {
  if (!v) return text.replace(/\{1\}/g, '');
  return text.replace(/\{1\}/g, v.en);
}

function guessSlotType(values) {
  const v = values.map((x) => x.trim()).filter(Boolean);
  if (!v.length) return 'custom';
  if (v.every((x) => /^[A-Z][a-z]+( [A-Z][a-z]+)?$/.test(x))) return 'person_name';
  if (v.every((x) => /^\d+([.,]\d+)?$/.test(x))) return 'number';
  if (v.some((x) => /o'?clock|:\d\d|^(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)( thirty| fifteen| forty-five| o'clock)?$/i.test(x))) return 'time';
  if (v.every((x) => /^(in|on|at|to|from)\b/i.test(x))) return 'place';
  return 'thing';
}

function buildAutoPatterns() {
  const map = new Map(); // key -> pattern
  const standalone = [];
  const courseSents = [];
  let autoSeq = 0;
  let standaloneN = 0;
  for (let b = 0; b < 8; b++) {
    const file = path.join(ROOT, 'src', 'data', `course-${b}.ts`);
    if (!fs.existsSync(file)) continue;
    const stageId = BOOK_TO_STAGE[b] || 'st0';
    const parsed = parseCourseFile(file, b);
    const rows = parsed.rows;
    for (const s of parsed.sents) {
      courseSents.push({
        id: s.id, en: s.en, zh: s.zh, note: s.note,
        stageId, source: 'auto', bookId: `sy-b${b}`, unitId: s.lesson, seq: courseSents.length + 1
      });
    }
    for (const r of rows) {
      const slots = [...r.en.matchAll(/\{(\d)\}/g)].map((m) => m[1]);
      const uniq = [...new Set(slots)];
      const hasVar = r.vraw.startsWith('@');
      if (!hasVar || uniq.length !== 1) {
        standaloneN++;
        standalone.push({
          id: `sa_${r.lesson}_${r.seq}`,
          en: r.en, zh: r.zh, note: r.tip.slice(0, 160),
          stageId, source: 'auto', bookId: `sy-b${b}`, unitId: r.lesson, seq: standaloneN
        });
        continue;
      }
      const values = r.vraw.slice(1).split(',').map((x) => {
        const i = x.indexOf('~');
        return i < 0 ? { en: x.trim(), zh: x.trim() } : { en: x.slice(0, i).trim(), zh: x.slice(i + 1).trim() };
      }).filter((x) => x.en);
      const type = guessSlotType(values.map((x) => x.en));
      const key = type === 'person_name' ? 'name' : type === 'place' ? 'place' : type === 'time' ? 'time' : type === 'number' ? 'num' : 'thing';
      const enTpl = r.en.replace(/\{1\}/g, `{${key}}`);
      const zhTpl = r.zh.replace(/\{1\}/g, `{${key}}`);
      const k = enTpl + '|||' + zhTpl;
      let p = map.get(k);
      if (!p) {
        autoSeq++;
        p = {
          id: `aw_${String(autoSeq).padStart(3, '0')}`,
          stageId, seq: autoSeq, en: enTpl, zh: zhTpl,
          scene: '', tip: r.tip, chunkNote: r.chunks,
          source: 'auto', legacyId: `${r.lesson}`,
          slots: [{ key, type, zh: { person_name: '人名', place: '地点', time: '时间', number: '数字', thing: '名词' }[type] || '词', example: values[0].en, alternatives: values.map((x) => x.en).join(',') }],
          variants: []
        };
        map.set(k, p);
      }
      for (const v of values) {
        const en = r.en.replace(/\{1\}/g, v.en);
        const zh = r.zh.replace(/\{1\}/g, v.zh);
        if (p.variants.some((x) => x.en === en)) continue;
        p.variants.push({ dimension: 'slot', en, zh, slotValues: { [key]: v.en }, tag: '换填词' });
      }
    }
  }
  return { patterns: [...map.values()], standalone, courseSents };
}

/* ── 2. 词库 ─────────────────────────────────────────── */
async function buildWords() {
  const tmp = path.join(ROOT, 'test-out', '_vocab_bundle.mjs');
  fs.writeFileSync(tmp, `export * from '../src/data/vocab';\n`, 'utf8');
  const r = await esbuild.build({
    entryPoints: [tmp], bundle: true, format: 'esm', write: false, platform: 'node',
    loader: { '.json': 'json' }, logLevel: 'silent'
  });
  const code = r.outputFiles[0].text;
  const tmpOut = path.join(ROOT, 'test-out', '_vocab_bundle.out.mjs');
  fs.writeFileSync(tmpOut, code, 'utf8');
  const mod = await import('file://' + tmpOut.replace(/\\/g, '/') + '?t=' + Date.now());
  const arr = mod.VOCAB_WORDS || mod.VOCAB || mod.vocab || mod.default || [];
  const words = [];
  let i = 0;
  for (const w of Array.isArray(arr) ? arr : []) {
    const en = w && (w.word || w.en);
    if (!en) continue;
    i++;
    words.push({
      id: 'w_' + String(i).padStart(4, '0'),
      en: String(en).trim(), zh: String(w.zh || '').trim(),
      pos: w.pos || '', phonetic: w.phonetic || '', example: w.ex || w.example || '',
      level: w.level ? 'L' + w.level : '', kind: 'general'
    });
  }
  return words;
}

/* ── 3. 主流程 ───────────────────────────────────────── */
/** 归一化模板：小写、去掉 {slot} 里的键名、去掉问答的后半、去掉 a/an/the 和标点。
    用来把「同一骨架的不同写法」并成一个框架（作者版优先，自动版只补变体）。 */
function normTpl(en) {
  return en
    .toLowerCase()
    .replace(/\{[^}]+\}/g, '{}')
    .split('—')[0]
    .replace(/[^a-z{}]+/g, ' ')
    .replace(/\b(a|an|the)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function main() {
  const auto = buildAutoPatterns();
  let words = [];
  try { words = await buildWords(); } catch (e) { console.warn('[warn] 词库未取到：', e.message); }

  const authoredFile = path.join(ROOT, 'electron', 'seed', 'authored-patterns.json');
  const authored = fs.existsSync(authoredFile) ? JSON.parse(fs.readFileSync(authoredFile, 'utf8')) : { patterns: [] };
  const authoredCount = (authored.patterns || []).length;

  // 作者版先进表；自动版同骨架的只把变体并进来
  const byKey = new Map();
  for (const p of authored.patterns || []) byKey.set(normTpl(p.en), { ...p, variants: [...(p.variants || [])] });
  let merged = 0;
  for (const p of auto.patterns) {
    const k = normTpl(p.en);
    const ex = byKey.get(k);
    if (ex) {
      merged++;
      for (const v of p.variants) if (!ex.variants.some((x) => x.en === v.en)) ex.variants.push(v);
      if (!ex.chunkNote && p.chunkNote) ex.chunkNote = p.chunkNote;
      if (!ex.tip && p.tip) ex.tip = p.tip;
      continue;
    }
    byKey.set(k, p);
  }
  console.log(`[content] 同骨架合并：${merged} 个自动框架并进了已有框架`);

  /* 情景对话：校验格式（每段对白必须有且只有一条 ok=true 的选项，其余必须写 why） */
  const dlgFile = path.join(ROOT, 'electron', 'seed', 'authored-dialogues.json');
  const dlgRaw = fs.existsSync(dlgFile) ? JSON.parse(fs.readFileSync(dlgFile, 'utf8')) : { dialogues: [] };
  const dialogues = [];
  let dlgTurns = 0, dlgBad = 0;
  for (const d of dlgRaw.dialogues || []) {
    let bad = '';
    const lines = (d.lines || []).map((ln, i) => {
      if (ln.you) {
        const opts = ln.options || [];
        const oks = opts.filter((o) => o.ok);
        if (oks.length !== 1) bad = `第 ${i + 1} 行你的回合必须恰好一条 ok=true（现在 ${oks.length} 条）`;
        for (const o of opts) if (!o.ok && !o.why) bad = `第 ${i + 1} 行错误选项缺 why：${o.en}`;
        dlgTurns++;
      }
      return ln;
    });
    if (bad) { dlgBad++; console.warn(`[content][对话格式错] ${d.id} ${bad}`); continue; }
    dialogues.push({ id: d.id, stageId: d.stageId, title: d.title, scene: d.scene || '', level: d.level || '', goal: d.goal || '', note: d.note || '', lines });
  }
  console.log(`[content] 情景对话 ${dialogues.length} 段 · 你的回合 ${dlgTurns} 个${dlgBad ? ` · 格式有问题 ${dlgBad} 段（已跳过）` : ''}`);

  const patterns = [...byKey.values()];
  // 重新编号：按 stage 分组，authored 优先
  const byStage = {};
  for (const p of patterns) (byStage[p.stageId] ||= []).push(p);
  const finalPatterns = [];
  for (const sid of stages.map((s) => s.id)) {
    const list = byStage[sid] || [];
    list.sort((a, b) => (a.source === 'authored' ? 0 : 1) - (b.source === 'authored' ? 0 : 1) || (a.seq || 0) - (b.seq || 0));
    list.forEach((p, i) => { p.seq = i + 1; finalPatterns.push(p); });
  }

  const payload = {
    version: VERSION,
    builtAt: new Date().toISOString(),
    stages,
    patterns: finalPatterns,
    standalone: auto.courseSents,
    words,
    dialogues
  };
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(payload), 'utf8');

  const vc = finalPatterns.reduce((n, p) => n + (p.variants || []).length, 0);
  console.log(`[content] 阶段 ${stages.length} · 框架 ${finalPatterns.length}（手写 ${authoredCount} / 自动 ${finalPatterns.length - authoredCount}）· 变体 ${vc} · 独立句 ${auto.courseSents.length}（旧课程逐句，id 沿用旧编号）· 词 ${words.length}`);
  const thin = finalPatterns.filter((p) => (p.variants || []).length < 5).length;
  console.log(`[content] 变体不足 5 条的框架：${thin} 个（M2 补变体）`);
  console.log(`[content] 输出 ${OUT}  ${(fs.statSync(OUT).size / 1024).toFixed(1)} KB`);
}
main().catch((e) => { console.error(e); process.exit(1); });
