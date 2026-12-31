/**
 * 把离线 OCR 语言包（eng + chi_sim 的 best_int 版本，共约 4.7 MB）复制到 public/ocr/lang/，
 * 供 vite 构建时随 dist 一起打包、Electron 主进程 OCR 时读取。
 * 用法：node scripts/ocr-assets.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const outDir = path.join(root, 'public', 'ocr', 'lang');
fs.mkdirSync(outDir, { recursive: true });

const items = [
  ['@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz', 'eng.traineddata.gz'],
  ['@tesseract.js-data/chi_sim/4.0.0_best_int/chi_sim.traineddata.gz', 'chi_sim.traineddata.gz']
];
for (const [src, dst] of items) {
  const from = path.join(root, 'node_modules', src);
  const to = path.join(outDir, dst);
  if (!fs.existsSync(from)) {
    console.error('缺少语言包：', from, '请先 npm install');
    process.exit(1);
  }
  if (!fs.existsSync(to) || fs.statSync(to).size !== fs.statSync(from).size) {
    fs.copyFileSync(from, to);
    console.log('copied', dst, fs.statSync(to).size, 'bytes');
  } else {
    console.log('ok', dst, fs.statSync(to).size, 'bytes');
  }
}
