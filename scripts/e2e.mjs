/**
 * 端到端演练：自动完成「拾语课程 → 第一册 → 开始闯关 → 综合闯关 → 第 1 课」全流程，覆盖 猜/拼/填/默写/听写 五类步骤与结算页。
 * 用法：node scripts/e2e.mjs
 */
import { _electron as electron } from 'playwright-core';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const require = createRequire(import.meta.url);
const electronPath = require('electron');
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const outDir = path.join(root, 'test-out');
fs.mkdirSync(outDir, { recursive: true });

const errors = [];
const logs = [];

const profileDir = path.join(outDir, 'electron-e2e-profile');
fs.rmSync(profileDir, { recursive: true, force: true });
const app = await electron.launch({ executablePath: electronPath, args: [root, `--user-data-dir=${profileDir}`], cwd: root });
const page = await app.firstWindow();
page.on('console', (m) => { if (m.type() === 'error') logs.push(m.text()); });
page.on('pageerror', (e) => errors.push(e.message));

await page.waitForTimeout(1500);
// v1.9.0：拾语课程 → 第一册（书页）→ 开始闯关 → 综合闯关 → 第 1 课
await page.locator('.sidebar >> text=拾语课程').first().click();
await page.waitForTimeout(900);
const courseCards = await page.locator('.book-card').count();
if (courseCards !== 4) throw new Error(`拾语课程应有 4 册，实际 ${courseCards}`);
await page.locator('.book-card button:has-text("打开书")').first().click();
await page.waitForTimeout(900);
await page.screenshot({ path: path.join(outDir, '10-book.png') });
await page.locator('.bh-start').click();
await page.waitForTimeout(400);
await page.locator('.book-choose .mode-extra-card:has-text("综合闯关")').click();
await page.locator('.book-choose .mode-confirm button').click();
await page.waitForTimeout(600);
const lessonCnt = await page.locator('.book-unit').count();
if (lessonCnt !== 8) throw new Error(`第一册应有 8 课，实际 ${lessonCnt}`);
await page.screenshot({ path: path.join(outDir, '10-unit.png') });
await page.locator('.book-unit').first().click();
await page.waitForTimeout(1000);

const shotOnce = new Set();
let lastEn = '';
let stepNo = 0;

for (let guard = 0; guard < 80; guard++) {
  if (await page.locator('.summary').count()) break;

  // 等待进入作答阶段
  await page.waitForSelector('.stage-card', { timeout: 5000 }).catch(() => {});
  const chip = page.locator('.type-chip');
  if (!(await chip.count())) { await page.waitForTimeout(200); continue; }

  const type = (await chip.innerText()).trim();
  const kind = type.includes('猜') ? 'guess' : type.includes('拼') ? 'chunk' : type.includes('挖空') ? 'cloze' : type.includes('默写') ? 'recall' : 'dictation';
  if (!shotOnce.has(kind)) {
    shotOnce.add(kind);
    await page.screenshot({ path: path.join(outDir, `11-${kind}.png`) });
  }
  console.log(`step ${++stepNo}: ${type}`);

  if (kind === 'guess') {
    await page.locator('.opt-btn').first().click();
  } else if (kind === 'chunk') {
    // 按剩余语块逐个试，直到拼完
    for (let k = 0; k < 20; k++) {
      const sub = await page.locator('.ex-chunk .ex-sub').innerText().catch(() => '');
      const m = sub.match(/已拼\s*(\d+)\s*\/\s*(\d+)/);
      if (!m) break;
      const placed = +m[1], total = +m[2];
      if (placed >= total) break;
      const chips = page.locator('.pool-chip');
      const cnt = await chips.count();
      let advanced = false;
      for (let i = 0; i < cnt && !advanced; i++) {
        await chips.nth(i).click();
        await page.waitForTimeout(90);
        const sub2 = await page.locator('.ex-chunk .ex-sub').innerText().catch(() => '');
        const m2 = sub2.match(/已拼\s*(\d+)/);
        if (m2 && +m2[1] > placed) advanced = true;
      }
      if (!advanced) break;
    }
  } else if (kind === 'cloze') {
    await page.locator('.ex-tools button:has-text("看答案")').click();
  } else {
    // recall / dictation
    if (kind === 'recall' && lastEn) {
      await page.locator('textarea.type-area').fill(lastEn);
      await page.locator('.ex-tools button:has-text("检查")').click();
      await page.waitForTimeout(700);
    }
    if (!(await page.locator('.reveal-card').count())) {
      if (await page.locator('.ex-tools button:has-text("看答案")').count()) {
        await page.locator('.ex-tools button:has-text("看答案")').click();
      }
    }
  }

  await page.waitForSelector('.reveal-card', { timeout: 6000 });
  await page.waitForTimeout(450);
  if (!shotOnce.has('reveal')) {
    shotOnce.add('reveal');
    await page.screenshot({ path: path.join(outDir, '12-reveal.png') });
  }
  const en = await page.evaluate(() => Array.from(document.querySelectorAll('.reveal-card .sent-line .chunk')).map((el) => (el.textContent || '').trim()).join(' '));
  if (en) lastEn = en.replace(/\s+([.,!?])/g, '$1');
  await page.locator('.next-row .btn.primary').click();
  await page.waitForTimeout(420);
}

await page.waitForTimeout(600);
await page.screenshot({ path: path.join(outDir, '13-summary.png') });
console.log('steps done:', stepNo, '| summary visible:', !!(await page.locator('.summary').count()));
console.log('page errors:', errors.length); errors.forEach((e) => console.log(' ', e));
console.log('console errors:', logs.length); logs.slice(0, 10).forEach((e) => console.log(' ', e));

await app.close();
process.exit(errors.length || !stepNo ? 1 : 0);