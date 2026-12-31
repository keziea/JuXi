/**
 * 冒烟自检脚本：启动已构建的 Electron 应用，遍历主要页面并截图，收集控制台报错。
 * 用法：node scripts/smoke.mjs
 */
import { _electron as electron } from 'playwright-core';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
import JSZip from 'jszip';

const require = createRequire(import.meta.url);
const electronPath = require('electron');
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const outDir = path.join(root, 'test-out');
const fixDir = path.join(outDir, 'fixtures');
fs.mkdirSync(fixDir, { recursive: true });

/* ------------------------- 生成多格式测试用电子书 ------------------------- */
const TXT = `Lesson 1 A morning
Good morning, Tom. How are you today?
I am fine, thank you. And you?
好的，早上好，汤姆。你今天好吗？
我很好，谢谢。你呢？

Lesson 2 At school
Let us go to school together.
This is our classroom.
我们一起去上学吧。
这是我们的教室。
`;

async function makeEpub() {
  const zip = new JSZip();
  zip.file('mimetype', 'application/epub+zip', { compression: 'STORE' });
  zip.file('META-INF/container.xml', `<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>`);
  zip.file('OEBPS/content.opf', `<?xml version="1.0" encoding="utf-8"?><package xmlns="http://www.idpf.org/2007/opf" unique-identifier="id" version="2.0"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>EPUB 小书</dc:title></metadata><manifest><item id="c1" href="chap1.xhtml" media-type="application/xhtml+xml"/><item id="c2" href="chap2.xhtml" media-type="application/xhtml+xml"/></manifest><spine><itemref idref="c1"/><itemref idref="c2"/></spine></package>`);
  zip.file('OEBPS/chap1.xhtml', `<html xmlns="http://www.w3.org/1999/xhtml"><head><title>Lesson 1</title></head><body><h1>Lesson 1 A morning</h1><p>Good morning, Tom. How are you today?</p><p>I am fine, thank you. And you?</p><p>好的，早上好，汤姆。你今天好吗？</p><p>我很好，谢谢。你呢？</p></body></html>`);
  zip.file('OEBPS/chap2.xhtml', `<html xmlns="http://www.w3.org/1999/xhtml"><head><title>Lesson 2</title></head><body><h1>Lesson 2 At school</h1><p>Let us go to school together.</p><p>This is our classroom.</p><p>我们一起去上学吧。</p><p>这是我们的教室。</p></body></html>`);
  const buf = await zip.generateAsync({ type: 'nodebuffer', mimeType: 'application/epub+zip' });
  fs.writeFileSync(path.join(fixDir, 'sample.epub'), buf);
}

async function makeDocx() {
  const zip = new JSZip();
  zip.file('[Content_Types].xml', `<?xml version="1.0" encoding="utf-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`);
  zip.file('_rels/.rels', `<?xml version="1.0" encoding="utf-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`);
  zip.file('word/document.xml', `<?xml version="1.0" encoding="utf-8"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Lesson 1 A morning</w:t></w:r></w:p><w:p><w:r><w:t>Good morning, Tom. How are you today?</w:t></w:r></w:p><w:p><w:r><w:t>I am fine, thank you. And you?</w:t></w:r></w:p><w:p><w:r><w:t>好的，早上好，汤姆。你今天好吗？</w:t></w:r></w:p><w:p><w:r><w:t>我很好，谢谢。你呢？</w:t></w:r></w:p><w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Lesson 2 At school</w:t></w:r></w:p><w:p><w:r><w:t>Let us go to school together.</w:t></w:r></w:p><w:p><w:r><w:t>This is our classroom.</w:t></w:r></w:p><w:p><w:r><w:t>我们一起去上学吧。</w:t></w:r></w:p><w:p><w:r><w:t>这是我们的教室。</w:t></w:r></w:p></w:body></w:document>`);
  const buf = await zip.generateAsync({ type: 'nodebuffer' });
  fs.writeFileSync(path.join(fixDir, 'sample.docx'), buf);
}

function makePdf() {
  const esc = (s) => s.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
  const lines = ['Lesson 1 A morning', 'Good morning, Tom. How are you today?', 'I am fine, thank you. And you?', 'Lesson 2 At school', 'Let us go to school together.', 'This is our classroom.'];
  const ops = lines.map((l, i) => `${i === 0 ? '' : '0 -20 Td\n'}(${esc(l)}) Tj`).join('\n');
  const content = `BT\n/F1 12 Tf\n72 720 Td\n${ops}\nET`;
  const objs = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>',
    `<< /Length ${Buffer.byteLength(content)} >>\nstream\n${content}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'
  ];
  let pdf = '%PDF-1.4\n';
  const offsets = [];
  objs.forEach((o, i) => {
    offsets.push(Buffer.byteLength(pdf));
    pdf += `${i + 1} 0 obj\n${o}\nendobj\n`;
  });
  const xrefPos = Buffer.byteLength(pdf);
  pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
  for (const o of offsets) pdf += `${String(o).padStart(10, '0')} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;
  fs.writeFileSync(path.join(fixDir, 'sample.pdf'), Buffer.from(pdf, 'latin1'));
}

fs.writeFileSync(path.join(fixDir, 'sample.txt'), TXT, 'utf8');
fs.writeFileSync(path.join(fixDir, 'sample.html'), `<html><head><title>HTML 小书</title></head><body><h1>Lesson 1 A morning</h1><p>Good morning, Tom. How are you today?</p><p>好的，早上好，汤姆。你今天好吗？</p><h1>Lesson 2 At school</h1><p>Let us go to school together.</p></body></html>`, 'utf8');
await makeEpub();
await makeDocx();
makePdf();

/* ------------------------------- 启动应用 ------------------------------- */
const errors = [];
const logs = [];

const profileDir = path.join(outDir, 'electron-smoke-profile');
fs.rmSync(profileDir, { recursive: true, force: true });
const app = await electron.launch({
  executablePath: electronPath,
  args: [root, `--user-data-dir=${profileDir}`],
  cwd: root,
  env: { ...process.env, ELECTRON_ENABLE_LOGGING: '1' }
});

app.on('window', (p) => {
  p.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') logs.push(`[console.${m.type()}] ${m.text()}`);
  });
  p.on('pageerror', (e) => errors.push(`[pageerror] ${e.message}`));
});

const page = await app.firstWindow();
await page.waitForLoadState('domcontentloaded');
await page.waitForTimeout(800);
// 从空书库开始测
await page.evaluate(() => localStorage.clear());
await page.reload();
await page.waitForTimeout(1600);
await page.screenshot({ path: path.join(outDir, '01-dashboard.png') });

const navTexts = await page.evaluate(() =>
  Array.from(document.querySelectorAll('.sidebar a, .sidebar button, nav a, nav button')).map((el) => (el.textContent || '').trim().replace(/\s+/g, ' ')).filter(Boolean)
);
console.log('NAV:', JSON.stringify(navTexts));

// 遍历侧栏导航
const items = ['课程', '书库', '复习', '语法库', '音标', '资源', '导入', '统计', '生词本', '设置'];
let idx = 2;
for (const label of items) {
  const loc = page.locator(`.sidebar >> text=${label}`).first();
  if (!(await loc.count())) { console.log('missing nav:', label); continue; }
  await loc.click();
  await page.waitForTimeout(900);
  const f = path.join(outDir, `${String(idx).padStart(2, '0')}-${label}.png`);
  await page.screenshot({ path: f });
  console.log('shot', label);
  idx++;
}

// v1.2.2：空书库 → 多格式选书导入（TXT / EPUB / DOCX / PDF / HTML）→ 书库 → 单元五玩法
try {
  await page.locator('.sidebar >> text=书库').first().click();
  await page.waitForTimeout(500);
  // v2.0.0：书库不再内置任何书，空库显示「科学书库」导入指引 + 「还没有导入自己的书」；自编课程搬到「课程」页
  const builtinCount = await page.locator('.book-card.builtin').count();
  if (builtinCount !== 0) throw new Error(`v2.0.0 书库不应再有内置书，实际 ${builtinCount} 本`);
  const sciText = await page.locator('.sci-guide').innerText();
  for (const need of ['TXT', 'MD', 'EPUB', 'DOCX', 'PDF', 'HTML']) if (!sciText.includes(need)) throw new Error('科学书库缺格式说明：' + need);
  const emptyText = await page.locator('.empty').innerText();
  if (!emptyText.includes('还没有导入自己的书')) throw new Error('新装书库空态提示不对：' + emptyText.slice(0, 40));
  console.log('fresh library ok: no builtin + sci guide formats shown');

  await page.locator('.sidebar >> text=导入').first().click();
  await page.waitForTimeout(600);
  if (await page.locator('button:has-text("填入示例书")').count()) throw new Error('仍存在填入示例书按钮');
  if (!(await page.locator('.book-drop').count())) throw new Error('缺少选书拖放区');
  await page.screenshot({ path: path.join(outDir, `${idx}-选书页.png`) });
  idx++;

  const input = page.locator('.book-drop input[type=file]');
  for (const [file, expect] of [['sample.txt', 'TXT 小书'], ['sample.epub', 'EPUB 小书'], ['sample.docx', 'DOCX 小书'], ['sample.pdf', 'PDF 小书'], ['sample.html', 'HTML 小书']]) {
    await input.setInputFiles(path.join(fixDir, file));
    const b = page.locator('.import-preview b').first();
    await b.waitFor({ timeout: 8000 });
    const text = await b.innerText();
    const errText = await page.locator('.import-errors').innerText().catch(() => '');
    if (errText.trim()) throw new Error(`${file} 解析报错：${errText}`);
    console.log(`format ok: ${file} -> ${text}`);
  }
  // 用 EPUB 正式导入
  await input.setInputFiles(path.join(fixDir, 'sample.epub'));
  await page.locator('.import-preview b').first().waitFor({ timeout: 8000 });
  await page.screenshot({ path: path.join(outDir, `${idx}-书籍导入预览.png`) });
  idx++;
  await page.locator('button:has-text("导入书库")').click();
  await page.waitForTimeout(900);
  // v1.8.1：进书先只有「开始闯关」按钮 → 点了才展开闯关类型（综合闯关）→ 确定 → 才显示单元列表
  await page.locator('.bh-start').waitFor({ timeout: 5000 });
  if (await page.locator('.book-choose').count()) throw new Error('导入后进书不应直接展开类型选择');
  await page.screenshot({ path: path.join(outDir, `${idx}-书页开始闯关.png`) });
  idx++;
  await page.locator('.bh-start').click();
  await page.locator('.book-choose .mode-chooser').waitFor({ timeout: 5000 });
  await page.screenshot({ path: path.join(outDir, `${idx}-选闯关类型.png`) });
  idx++;
  await page.locator('.mode-extra-card:has-text("综合闯关")').click();
  await page.locator('.mode-confirm button').click();
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(outDir, `${idx}-书目详情.png`) });
  idx++;
  const unitCount = await page.locator('.book-unit').count();
  if (unitCount !== 2) throw new Error(`EPUB 应拆成 2 个单元，实际 ${unitCount}`);
  await page.locator('.book-unit').first().click();
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(outDir, `${idx}-书单元学习.png`) });
  idx++;
  await page.locator('.sidebar >> text=书库').first().click();
  await page.waitForTimeout(500);
  await page.locator('.book-card button:has-text("开始闯关")').first().click();
  await page.waitForTimeout(500);
  await page.locator('.bh-start').click();
  await page.locator('.mode-extra-card:has-text("混合挑战")').click();
  await page.locator('.mode-confirm button').click();
  await page.waitForTimeout(500);
  await page.locator('.book-unit').first().click();
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(outDir, `${idx}-混合挑战.png`) });
  console.log('book flow ok');
} catch (e) {
  errors.push(`[book-flow] ${e.message}`);
  try { await page.screenshot({ path: path.join(outDir, 'fail-book-flow.png') }); } catch {}
  try { console.log('book-flow fail page text:', (await page.locator('.content').innerText()).slice(0, 300).replace(/\n/g, ' | ')); } catch {}
}

/* ------------------- v1.3.0：内置离线发音包 + 断点续学 + 快照 ------------------- */
try {
  // 1) 构建产物里音频包是否真被打进 dist
  const manifestPath = path.join(root, 'src', 'data', 'audio-manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const usKeys = Object.keys(manifest.us || {});
  const ukKeys = Object.keys(manifest.uk || {});
  const distAudio = path.join(root, 'dist', 'audio');
  if (!fs.existsSync(distAudio)) throw new Error('dist/audio 不存在：离线发音包没被打包');
  const distCount = fs.readdirSync(path.join(distAudio, 'us')).length + fs.readdirSync(path.join(distAudio, 'uk')).length;
  if (usKeys.length < 480) throw new Error(`美音条目偏少：${usKeys.length}`);
  if (ukKeys.length < 380) throw new Error(`英音条目偏少：${ukKeys.length}`);
  if (distCount < 800) throw new Error(`dist 音频文件偏少：${distCount}`);
  console.log(`pack ok: us=${usKeys.length} uk=${ukKeys.length} distFiles=${distCount}`);

  // 2) 渲染层能不能真的把内置音频解码出来（断网也能放）
  const decode = await page.evaluate(async () => {
    const test = (url) =>
      new Promise((resolve) => {
        const a = new Audio(url);
        const t = setTimeout(() => resolve({ url, ok: false, why: 'timeout' }), 8000);
        a.onloadedmetadata = () => {
          clearTimeout(t);
          resolve({ url, ok: a.duration > 0.2, dur: Math.round(a.duration * 100) / 100 });
        };
        a.onerror = () => {
          clearTimeout(t);
          resolve({ url, ok: false, why: 'error' });
        };
      });
    return Promise.all([test('./audio/us/us-0001.mp3'), test('./audio/uk/uk-0097.mp3')]);
  });
  for (const r of decode) {
    if (!r.ok) throw new Error(`内置音频无法播放 ${r.url} (${r.why || 'dur=0'})`);
    console.log(`pack playable: ${r.url} ${r.dur}s`);
  }

  // 3) 主进程发音缓存桥在不在
  const bridge = await page.evaluate(() => !!(window.juxi && window.juxi.tts && typeof window.juxi.tts.get === 'function'));
  if (!bridge) throw new Error('缺少 window.juxi.tts 发音缓存桥');

  // 4) 设置页：发音人列表（v1.4.1：10 个磁贴口径，至少含 7 个内置/在线发音人）+ 离线包状态 + 快照列表
  await page.locator('.sidebar >> text=设置').first().click();
  await page.waitForTimeout(900);
  const voiceCount = await page.locator('.voice-pick .voice-tile').count();
  if (voiceCount < 7) throw new Error(`发音人磁贴应不少于 7 个，实际 ${voiceCount}`);
  const voiceNames = (await page.locator('.voice-pick .vt-top').allInnerTexts()).join(' | ');
  if (!voiceNames.includes('智能推荐')) throw new Error(`发音人列表缺少智能推荐：${voiceNames}`);
  if (!voiceNames.includes('百度整句 · 英音')) throw new Error(`发音人列表缺少百度整句·英音：${voiceNames}`);
  const badge = await page.locator('.pack-badge').innerText();
  if (!badge.includes('内置离线发音包')) throw new Error('设置页缺少离线发音包状态');
  const snapCount = await page.locator('.snap-list li').count();
  if (snapCount < 1) throw new Error('没有生成每日快照');
  await page.screenshot({ path: path.join(outDir, `${idx}-发音设置.png`) });
  idx++;
  // 数据导出 / 导入按钮与主进程桥（v1.4.2）
  const dataBtns = await page.locator('.settings-page button:has-text("导出全部数据"), .settings-page button:has-text("导入数据")').count();
  if (dataBtns < 2) throw new Error(`设置页缺少导出/导入数据按钮，找到 ${dataBtns} 个`);
  const dataBridge = await page.evaluate(() => !!(window.juxi && window.juxi.data && window.juxi.ocr && typeof window.juxi.ocr.cache === 'function'));
  if (!dataBridge) throw new Error('缺少 window.juxi.data / window.juxi.ocr.cache 主进程桥');
  console.log(`settings audio ok: voices=${voiceCount} | data buttons=${dataBtns}`);

  // 5) 断点续学：练一步 → 退出 → 首页出现“继续上次”
  await page.locator('.sidebar >> text=今日学习').first().click();
  await page.waitForTimeout(700);
  await page.locator('.unit-card').first().click();
  await page.waitForTimeout(700);
  // v2.0.0：首页课程卡 → 本课页 → 语法训练里选「综合闯关」开练（旧版是单元页弹窗）
  if (await page.locator('[data-testid="lesson-grammar"]').count()) {
    await page.locator('[data-testid="lesson-grammar"] .mode-extra-card:has-text("综合闯关")').click();
    await page.waitForTimeout(250);
    await page.locator('[data-testid="lesson-grammar"] .mode-confirm button').click();
  } else {
    await page.locator('button:has-text("开始闯关")').click();
    await page.waitForTimeout(400);
    await page.locator('.mode-modal .mode-extra-card:has-text("综合闯关")').click();
    await page.locator('.mode-modal .mode-confirm button').click();
  }
  await page.waitForTimeout(900);
  const opt = page.locator('.stage .opt-btn').first();
  await page.screenshot({ path: path.join(outDir, `${idx}-练习页发音工具条.png`) });
  idx++;
  if (await opt.count()) {
    await opt.click();
    await page.waitForTimeout(1200);
  }
  await page.locator('.learn-top .icon-btn').first().click();
  await page.waitForTimeout(700);
  await page.locator('.sidebar >> text=今日学习').first().click();
  await page.waitForTimeout(900);
  const heroBtns = await page.locator('.hero-actions').innerText();
  if (!heroBtns.includes('继续上次')) throw new Error(`首页没有“继续上次”：${heroBtns}`);
  await page.screenshot({ path: path.join(outDir, `${idx}-断点续学.png`) });
  idx++;
  console.log('resume ok');
} catch (e) {
  errors.push(`[audio-flow] ${e.message}`);
}

console.log('ERRORS:', errors.length);
errors.forEach((e) => console.log(' ', e));
console.log('LOGS:', logs.length);
logs.slice(0, 30).forEach((e) => console.log(' ', e));

await app.close();
process.exit(errors.length ? 1 : 0);
