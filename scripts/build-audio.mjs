/**
 * 构建期离线发音包生成器（v1.3.0）
 * ------------------------------------------------------------------
 * 把软件内置课程里所有会被朗读的英文文本，在**打包前**抓成 mp3，放进
 * public/audio/{us,uk}/，并生成 src/data/audio-manifest.json。
 *
 * 两条音源（都免费、都不用密钥）：
 *   · 整句（≥3 个词）→ 百度翻译发音，清晰美音，支持任意长度；
 *   · 单词 / 两词短语 → 有道词典发音，真人语料，可分美音(US)/英音(UK)。
 *   （有道接口对 3 词以上的文本会返回 500，所以长句只走百度；英音长句
 *     运行时由系统英音朗读，见 docs/03 说明。）
 *
 * 覆盖范围：
 *   1. 16 讲全部例句（96 句）整句 —— 美音；
 *   2. 这些句子里出现过的每一个单词（去重）—— 美音 + 英音；
 *   3. 音标教室 44 个音的例词 —— 美音 + 英音。
 *
 * 结果：安装包自带离线音频，用户装完即可用清晰发音朗读，断网可用、零延迟。
 * 用法：npm run audio:build   （已存在的正常文件会跳过，可反复增量执行）
 */
import { build } from 'esbuild';
import { pathToFileURL, fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const PUBLIC_AUDIO = path.join(root, 'public', 'audio');
const MANIFEST = path.join(root, 'src', 'data', 'audio-manifest.json');

const CONCURRENCY = 6;
const RETRY = 3;
const MIN_BYTES = 1400;
const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

const norm = (t) => String(t || '').replace(/\s+/g, ' ').trim();
const wordCount = (t) => (norm(t).match(/[A-Za-z][A-Za-z'’-]*/g) || []).length;

/* ------------------------------ 1. 读取课程文本 ------------------------------ */
async function bundleAndImport(entry) {
  const out = path.join(os.tmpdir(), `juxi-audio-${path.basename(entry, '.ts')}-${Date.now()}.mjs`);
  await build({ entryPoints: [path.join(root, 'src', 'data', entry)], bundle: true, format: 'esm', outfile: out, logLevel: 'silent' });
  return import(pathToFileURL(out).href);
}

const cur = await bundleAndImport('curriculum.ts');
const pho = await bundleAndImport('phonetics.ts');

const sentenceTexts = [];
for (const u of cur.BUILTIN_UNITS) {
  for (const s of u.sentences) sentenceTexts.push(norm(s.en));
}

const wordSet = new Set();
for (const t of sentenceTexts) {
  const m = t.match(/[A-Za-z][A-Za-z'’-]*/g) || [];
  for (const w of m) {
    const clean = w.replace(/['’-]+$/, '');
    if (clean) wordSet.add(clean);
  }
}

const phoWords = [];
for (const g of pho.PHONEME_GROUPS) {
  for (const p of g.list) for (const w of p.words) phoWords.push(norm(w.w));
}

/** 统一收集：同一条文本只下载一次；顺序稳定，便于增量续跑 */
const ordered = [];
const seen = new Set();
const push = (t) => {
  const x = norm(t);
  if (!x || seen.has(x)) return;
  seen.add(x);
  ordered.push(x);
};
sentenceTexts.forEach(push);
[...wordSet].sort().forEach(push);
phoWords.forEach(push);

console.log(`[audio] 句子 ${sentenceTexts.length} 条 / 单词 ${wordSet.size} 个 / 音标例词 ${phoWords.length} 个 → 合计 ${ordered.length} 条文本`);

/* ------------------------------ 2. 音源 ------------------------------ */
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function looksLikeAudio(buf) {
  return audioExt(buf) !== null;
}

/** 有道的同一接口有时回 MP3、有时回 WAV（RIFF），按魔数识别并存成正确后缀 */
function audioExt(buf) {
  if (!buf || buf.length < MIN_BYTES) return null;
  if (buf[0] === 0x49 && buf[1] === 0x44 && buf[2] === 0x33) return 'mp3'; // ID3
  if (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0) return 'mp3'; // MPEG 帧
  if (buf[0] === 0x52 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x46) return 'wav'; // RIFF/WAVE
  return null;
}

const youdaoUrl = (text, accent) =>
  `https://dict.youdao.com/dictvoice?le=eng&audio=${encodeURIComponent(text)}&type=${accent === 'uk' ? 1 : 2}`;
const baiduUrl = (text) =>
  `https://fanyi.baidu.com/gettts?lan=en&text=${encodeURIComponent(text)}&spd=3&source=web`;

/** 返回该条文本在该口音下的音源 URL；拿不到就返回 null */
function sourceOf(text, accent) {
  const wc = wordCount(text);
  if (wc <= 2) return youdaoUrl(text, accent); // 单词 / 两词短语：有道真人
  if (accent === 'uk') return null; // 英音长句：本包不合成，运行时交给系统英音
  return baiduUrl(text); // 整句：百度清晰美音
}

async function fetchOnce(url, isBaidu) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 20000);
  const headers = { 'User-Agent': UA };
  // 百度接口不接受有道域名作为 Referer（会直接返回空体），这里按音源分开发送
  if (!isBaidu) headers.Referer = 'https://dict.youdao.com/';
  try {
    const res = await fetch(url, { signal: ctl.signal, headers });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    if (!looksLikeAudio(buf)) throw new Error(`bad payload ${buf.length}B`);
    return buf;
  } finally {
    clearTimeout(timer);
  }
}

async function downloadWithRetry(url, isBaidu) {
  let lastErr;
  for (let i = 0; i < RETRY; i++) {
    try {
      return await fetchOnce(url, isBaidu);
    } catch (e) {
      lastErr = e;
      await sleep(400 + i * 900);
    }
  }
  throw lastErr;
}

/* ------------------------------ 3. 下载 ------------------------------ */
const manifest = { version: 1, builtAt: new Date().toISOString(), total: 0, us: {}, uk: {} };
const failures = [];
let bytes = 0;
let downloaded = 0;

for (const accent of ['us', 'uk']) {
  const dir = path.join(PUBLIC_AUDIO, accent);
  fs.mkdirSync(dir, { recursive: true });

  const jobs = [];
  ordered.forEach((text, i) => {
    if (sourceOf(text, accent)) jobs.push({ text, i });
  });

  let cursor = 0;
  let done = 0;
  const worker = async () => {
    while (cursor < jobs.length) {
      const job = jobs[cursor++];
      const base = `${accent}-${String(job.i + 1).padStart(4, '0')}`;
      const existing = ['mp3', 'wav']
        .map((ext) => `${base}.${ext}`)
        .find((n) => fs.existsSync(path.join(dir, n)) && fs.statSync(path.join(dir, n)).size >= MIN_BYTES);
      if (existing) {
        manifest[accent][job.text] = existing;
        bytes += fs.statSync(path.join(dir, existing)).size;
      } else {
        try {
          const url = sourceOf(job.text, accent);
          const buf = await downloadWithRetry(url, !url.includes('dict.youdao.com'));
          const name = `${base}.${audioExt(buf)}`;
          fs.writeFileSync(path.join(dir, name), buf);
          manifest[accent][job.text] = name;
          bytes += buf.length;
          downloaded++;
        } catch (e) {
          failures.push(`${accent}: ${job.text} → ${e.message}`);
        }
      }
      done++;
      if (done % 100 === 0) console.log(`[audio] ${accent} ${done}/${jobs.length}`);
    }
  };
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  console.log(`[audio] ${accent} 收尾：${Object.keys(manifest[accent]).length}/${jobs.length}`);
}

manifest.total = Object.keys(manifest.us).length + Object.keys(manifest.uk).length;
fs.mkdirSync(path.dirname(MANIFEST), { recursive: true });
fs.writeFileSync(MANIFEST, JSON.stringify(manifest) + '\n', 'utf-8');

const mb = (n) => (n / 1024 / 1024).toFixed(2);
console.log(
  `[audio] 完成：美音 ${Object.keys(manifest.us).length} 条 / 英音 ${Object.keys(manifest.uk).length} 条 / 本次新下载 ${downloaded} 个 / 音频合计 ${mb(bytes)} MB`
);
if (failures.length) {
  console.warn(`[audio] 失败 ${failures.length} 条（运行时自动走本机缓存、在线发音或系统语音）：`);
  failures.slice(0, 15).forEach((f) => console.warn('  ' + f));
  if (failures.length > 15) console.warn(`  …… 其余 ${failures.length - 15} 条省略`);
}
