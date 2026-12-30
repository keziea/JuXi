// 用已抓取的 OCR 样本（test-out/ocr-eng、ocr-chi、ocr-b2-eng）跑解析器
import fs from 'node:fs';
import path from 'node:path';
import { parseOcrPages, pageNeedsChinese, type OcrPageData } from '../src/lib/bookOcr.ts';

const root = path.resolve(import.meta.dirname, '..');
function loadDir(dir: string, pages: Map<number, OcrPageData>) {
  const abs = path.join(root, dir);
  if (!fs.existsSync(abs)) return;
  for (const f of fs.readdirSync(abs)) {
    const m = f.match(/^p(\d+)\.json$/);
    if (!m) continue;
    const no = Number(m[1]);
    const d = JSON.parse(fs.readFileSync(path.join(abs, f), 'utf8'));
    const cur = pages.get(no) || ({ page: no, w: d.w, h: d.h } as OcrPageData);
    cur.w = d.w;
    cur.h = d.h;
    if (dir.includes('chi')) cur.chi = d.lines;
    else cur.eng = d.lines;
    pages.set(no, cur);
  }
}

const pages = new Map<number, OcrPageData>();
const which = process.argv[2] || 'b1';
if (which === 'b1') {
  loadDir('test-out/ocr-eng', pages);
  loadDir('test-out/ocr-chi', pages);
} else {
  loadDir('test-out/ocr-b2-eng', pages);
  loadDir('test-out/ocr-b2-chi', pages);
}

const list = [...pages.values()].sort((a, b) => a.page - b.page);
for (const p of list) {
  console.log(`p${p.page} eng=${p.eng?.length ?? 0} chi=${p.chi?.length ?? 0} needChi=${pageNeedsChinese(p)}`);
}

const res = parseOcrPages(list);
console.log('\n=== lessons:', res.chapters.length, 'sentences:', res.sentenceCount, 'withZh:', res.zhCount, 'lessonPages:', res.lessonPages.join(','));
for (const ch of res.chapters) {
  console.log(`\n## ${ch.title}  (${ch.sentences.length})`);
  ch.sentences.forEach((s, i) => console.log(`${String(i + 1).padStart(2)}. ${s.en}\n     ${s.zh || '·（无中文）'}`));
}
