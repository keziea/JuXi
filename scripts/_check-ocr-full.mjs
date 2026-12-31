// 用落盘的整书 OCR（test-out/ocr-b1-full）统计拆课 / 拆句结果
// 用法：node scripts/_check-ocr-full.mjs [dir] [--show=N] [--lesson=N]
import fs from 'node:fs';
import path from 'node:path';
import { parseOcrPages, findLessonHeading, pageNeedsChinese } from '../src/lib/bookOcr.ts';

const dir = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 'test-out/ocr-b1-full';
const showN = Number((process.argv.find((a) => a.startsWith('--show=')) || '--show=60').split('=')[1]);
const onlyLesson = Number((process.argv.find((a) => a.startsWith('--lesson=')) || '--lesson=0').split('=')[1]);
const pages = new Map();
for (const f of fs.readdirSync(dir)) {
  const m = f.match(/^p(\d+)-(eng|chi)\.json$/);
  if (!m) continue;
  const no = Number(m[1]);
  const d = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  const cur = pages.get(no) || { page: no, w: d.w, h: d.h };
  cur.w = d.w; cur.h = d.h;
  if (m[2] === 'chi') cur.chi = d.lines; else cur.eng = d.lines;
  pages.set(no, cur);
}
const list = [...pages.values()].sort((a, b) => a.page - b.page);
console.log('pages loaded:', list.length, 'eng pages:', list.filter((p) => p.eng).length, 'chi pages:', list.filter((p) => p.chi).length);

// 1) 每页标题检测
const heads = [];
for (const p of list) {
  if (!p.eng) continue;
  const h = findLessonHeading(p.eng, p.w, p.h);
  if (h) heads.push({ page: p.page, no: h.no, title: h.title, raw: h.raw.slice(0, 60) });
}
console.log('headings found:', heads.length);
const nos = heads.map((h) => h.no);
const dup = nos.filter((n, i) => nos.indexOf(n) !== i);
console.log('lesson numbers:', nos.join(','));
if (dup.length) console.log('DUPLICATE lesson numbers:', [...new Set(dup)].join(','));
const maxNo = Math.max(...nos);
const missing = [];
for (let n = 1; n <= maxNo; n++) if (!nos.includes(n)) missing.push(n);
console.log('missing in 1..' + maxNo + ':', missing.join(',') || '(none)');

const res = parseOcrPages(list);
console.log('\n=== parsed lessons:', res.chapters.length, 'sentences:', res.sentenceCount, 'withZh:', res.zhCount);
let emptyLessons = [];
for (const ch of res.chapters) if (!ch.sentences.length) emptyLessons.push(ch.title);
for (const ch of res.chapters) {
  const zhN = ch.sentences.filter((s) => s.zh).length;
  console.log(`  ${ch.title.padEnd(40)} 句=${String(ch.sentences.length).padStart(3)} 中=${String(zhN).padStart(3)}`);
}
if (onlyLesson) {
  const ch = res.chapters.find((c) => c.title.startsWith('Lesson ' + onlyLesson));
  if (ch) {
    console.log(`\n--- Lesson ${onlyLesson} ---`);
    ch.sentences.forEach((s, i) => console.log(`${String(i + 1).padStart(2)}. ${s.en}\n     ${s.zh || '（无中文）'}`));
  } else console.log('lesson', onlyLesson, 'not found');
} else if (showN > 0) {
  console.log(`\n--- first lessons detail (up to ${showN} sentences) ---`);
  let c = 0;
  for (const ch of res.chapters) {
    console.log(`## ${ch.title}`);
    for (const s of ch.sentences) {
      console.log(`  ${s.en}  ||  ${s.zh || '（无中文）'}`);
      if (++c >= showN) break;
    }
    if (c >= showN) break;
  }
}
