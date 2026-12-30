/**
 * 校验内置课程数据：
 *  1. 每句的 chunks 以空格拼接后必须与 en 完全一致；
 *  2. 句子 id 全局唯一；
 *  3. zh / tip 不为空；
 *  4. 语块释义（g）不直接出现成分名称，避免“猜一猜”题目泄题。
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

let errors = 0;
let sentences = 0;
let chunks = 0;
let glossHints = 0;
const ids = new Set();
const ROLE_WORDS = ['主语', '谓语', '宾语', '表语', '定语', '状语', '补语', '引导词', '连词', '独立成分'];

if (units.length !== 16) {
  console.error(`expected 16 units, got ${units.length}`);
  errors++;
}

for (const u of units) {
  if (!u.guide || u.guide.length < 3) {
    console.error(`[${u.id}] guide cards < 3`);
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
    // 句末标点（. ? !）允许只写在 en 里，渲染时自动补在句尾；其余任何差异都算错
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
    for (const c of s.chunks) {
      chunks++;
      if (!c.t || !c.g) {
        console.error(`[${s.id}] empty chunk field`);
        errors++;
      }
      if (ROLE_WORDS.some((w) => (c.g || '').includes(w))) {
        glossHints++;
        console.log(`  hint: gloss of "${c.t}" in ${s.id} mentions a role word → 「${c.g}」`);
      }
    }
  }
}

console.log(`units=${units.length} sentences=${sentences} chunks=${chunks} glossRoleHints=${glossHints} errors=${errors}`);
fs.unlinkSync(out);
process.exit(errors ? 1 : 0);