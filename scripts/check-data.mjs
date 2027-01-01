/**
 * 校验内置课程数据（v2.2.0 鹿鸣八阶阶梯课程）：
 *  1. 每句的 chunks 以空格拼接后必须与 en 完全一致（仅允许句末标点只写在 en 里）；
 *  2. 句子 id 全局唯一；单元 id 全局唯一；每课 8~20 句（含同句型变体）；
 *  3. zh / tip 不为空，每课讲解卡不少于 2 张；
 *  4. 八册书齐备（12 / 8 / 12 / 12 / 10 / 6 / 6 / 12 课，共 78 课），书内 ord 连续；
 *  5. 语块释义（g）不直接出现成分名称，避免“猜一猜”泄题；
 *  6. 同句型变体：每课至少有一组连续 3 句以上的同型句（v2.1.0 重复练）。
 * 用法：npm run check:data
 */
import { build } from 'esbuild';
import { pathToFileURL, fileURLToPath } from 'node:url';
import path from 'node:path';
import os from 'node:os';
import fs from 'node:fs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const out = path.join(os.tmpdir(), `juxi-curriculum-${Date.now()}.mjs`);

await build({
  entryPoints: [path.join(root, 'src', 'data', 'curriculum.ts')],
  bundle: true,
  format: 'esm',
  outfile: out,
  logLevel: 'silent'
});

const mod = await import(pathToFileURL(out).href);
const units = mod.BUILTIN_UNITS;
const books = mod.BUILTIN_BOOKS;

let errors = 0;
let sentences = 0;
let chunks = 0;
let variants = 0;
let glossHints = 0;
const ids = new Set();
const unitIds = new Set();
const ROLE_WORDS = ['主语', '谓语', '宾语', '表语', '定语', '状语', '补语', '引导词', '连词', '独立成分'];

/** v2.2.0 八阶课数：〇阶 12、一阶 8、二 / 三阶各 12、四阶 10、五 / 六阶各 6、七阶 12 */
const WANT_UNITS = { 'sy-b0': 12, 'sy-b1': 8, 'sy-b2': 12, 'sy-b3': 12, 'sy-b4': 10, 'sy-b5': 6, 'sy-b6': 6, 'sy-b7': 12 };
const WANT_TOTAL = Object.values(WANT_UNITS).reduce((a, b) => a + b, 0);

if (!Array.isArray(books) || books.length !== 8) {
  console.error(`expected 8 builtin stages, got ${books?.length}`);
  errors++;
}
if (units.length !== WANT_TOTAL) {
  console.error(`expected ${WANT_TOTAL} units, got ${units.length}`);
  errors++;
}

for (const b of books || []) {
  if (!b.title || !b.level || !b.subtitle || !b.desc) {
    console.error(`[book ${b.id}] 缺书名 / 等级 / 简介`);
    errors++;
  }
  const want = WANT_UNITS[b.id];
  if (want && b.units.length !== want) {
    console.error(`[book ${b.id}] 期望 ${want} 课，实际 ${b.units.length} 课`);
    errors++;
  }
  b.units.forEach((u, i) => {
    if (u.ord !== i + 1) {
      console.error(`[${b.id}] 第 ${i + 1} 课 ord=${u.ord}`);
      errors++;
    }
    if (u.bookId !== b.id) {
      console.error(`[${u.id}] bookId=${u.bookId} 应为 ${b.id}`);
      errors++;
    }
  });
}

for (const u of units) {
  if (unitIds.has(u.id)) {
    console.error(`duplicate unit id: ${u.id}`);
    errors++;
  }
  unitIds.add(u.id);
  if (!u.guide || u.guide.length < 2) {
    console.error(`[${u.id}] guide cards < 2`);
    errors++;
  }
  if (u.sentences.length < 8 || u.sentences.length > 20) {
    console.error(`[${u.id}] 期望 8~20 句（含变体），实际 ${u.sentences.length} 句`);
    errors++;
  }
  if (!u.vocab || u.vocab.length < 5) {
    console.error(`[${u.id}] 本课单词 vocab 应不少于 5 个，实际 ${u.vocab?.length ?? 0}`);
    errors++;
  } else {
    for (const v of u.vocab) {
      if (!v.t || !v.g || !v.r) {
        console.error(`[${u.id}] vocab 项缺字段：${JSON.stringify(v)}`);
        errors++;
      }
    }
  }
  // v2.4.0：同一句型组的变体总量仍保留（≥3 句供「换词试读」），但相邻句子不许连着刷同一句架
  // （避免 My name is Li Ming / Wang Fang / Tom 三连机械重敲）；变体在整课里交错出现，隔几题自然再遇。
  let run = 0;
  let maxRun = 0;
  let prev = null;
  const groupSizes = new Map();
  for (const s of u.sentences) {
    const key = s.variant ? s.variant.toLowerCase() : null;
    if (key) groupSizes.set(key, (groupSizes.get(key) || 0) + 1);
    if (key && key === prev) run += 1;
    else run = key ? 1 : 0;
    prev = key;
    if (run > maxRun) maxRun = run;
  }
  let maxGroupSize = 0;
  for (const n of groupSizes.values()) if (n > maxGroupSize) maxGroupSize = n;
  const variantCount = u.sentences.filter((s) => s.variant).length;
  variants += variantCount;
  if (variantCount > 0 && maxGroupSize < 3) {
    console.error(`[${u.id}] 同句型变体组保留不足：最大变体组 ${maxGroupSize} 句（应 ≥ 3）`);
    errors++;
  }
  if (maxRun > 1) {
    console.error(`[${u.id}] 同句型变体仍在连刷：最长连续同型 ${maxRun} 句（v2.4.0 要求交错，连续应 ≤ 1）`);
    errors++;
  }

  for (const s of u.sentences) {
    sentences++;
    if (ids.has(s.id)) {
      console.error(`duplicate sentence id: ${s.id}`);
      errors++;
    }
    ids.add(s.id);
    const joined = s.chunks.map((c) => c.t).join(' ');
    const tail = (s.en.match(/[.?!]+$/) || [''])[0];
    const enBody = tail ? s.en.slice(0, -tail.length) : s.en;
    const joinedBody = joined.endsWith(tail) && tail ? joined.slice(0, -tail.length) : joined;
    if (joined === s.en) {
      // 完全一致
    } else if (joinedBody === enBody) {
      // 仅句末标点未放进最后一个语块：允许
    } else {
      console.error(`[${s.id}] chunk join mismatch\n  en: ${s.en}\n  jn: ${joined}`);
      errors++;
    }
    if (!s.zh) {
      console.error(`[${s.id}] missing zh`);
      errors++;
    }
    if (!s.tip) {
      console.error(`[${s.id}] missing tip`);
      errors++;
    }
    if (/\{1\}|\{2\}/.test(s.en + s.zh + s.chunks.map((c) => c.t).join(''))) {
      console.error(`[${s.id}] 变体占位符没有替换掉：${s.en}`);
      errors++;
    }
    for (const c of s.chunks) {
      chunks++;
      if (!c.t || !c.g) {
        console.error(`[${s.id}] empty chunk field`);
        errors++;
      }
      const pureGloss = /^[（(].*[）)]$/.test(c.g || '');
      if (!pureGloss && ROLE_WORDS.some((w) => (c.g || '').includes(w))) {
        glossHints++;
        console.log(`  hint: gloss of "${c.t}" in ${s.id} mentions a role word → 「${c.g}」`);
      }
    }
  }
}

console.log(
  `books=${books.length} units=${units.length} sentences=${sentences} variants=${variants} chunks=${chunks} glossRoleHints=${glossHints} errors=${errors}`
);
fs.unlinkSync(out);
process.exit(errors ? 1 : 0);
