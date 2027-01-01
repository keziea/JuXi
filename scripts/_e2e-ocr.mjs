// v1.4.0 端到端演练：导入扫描版 PDF → 离线 OCR → 按课拆单元 → 进书页；并顺带检查设置页发音人列表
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

const PDF = process.argv[2] || 'E:\\迅雷下载\\新概念英语1-4册（学生用书）\\新概念英语第一册学生用书.pdf';
const FROM = Number(process.argv[3] || 9);
const TO = Number(process.argv[4] || 14);
const errors = [];
const logs = [];

const profileDir = path.join(outDir, 'electron-e2e-ocr-profile');
if (!process.env.KEEP_PROFILE) fs.rmSync(profileDir, { recursive: true, force: true });
const EXE = process.env.JUXI_EXE || '';
const app = EXE
  ? await electron.launch({ executablePath: EXE, args: [`--user-data-dir=${profileDir}`] })
  : await electron.launch({ executablePath: electronPath, args: [root, `--user-data-dir=${profileDir}`], cwd: root });
const page = await app.firstWindow();
page.on('console', (m) => { if (m.type() === 'error') logs.push(m.text()); });
page.on('pageerror', (e) => errors.push(e.message));
await page.waitForTimeout(1500);

await page.locator('[data-testid="nav-more"]').click(); await page.waitForTimeout(300); await page.locator('.sidebar >> text=导入书籍').first().click();
await page.waitForTimeout(600);
await page.screenshot({ path: path.join(outDir, '30-import-page.png') });

const t0 = Date.now();
await page.locator('.book-drop input[type=file]').setInputFiles(PDF);
await page.waitForSelector('.ocr-card', { timeout: 30000 });
console.log('ocr card shown after', Date.now() - t0, 'ms');
await page.waitForTimeout(5000);
console.log('running meta:', (await page.locator('.ocr-meta').innerText().catch(() => '(none)')).replace(/\s+/g, ' '));
await page.screenshot({ path: path.join(outDir, '31-ocr-running.png') });

const doneBtn = page.locator('.ocr-actions button:has-text("导入书库")');
if (await doneBtn.count()) {
  console.log('ocr already done (cache hit) within 5s; meta:', (await page.locator('.ocr-meta').count()) ? 'still running' : 'stopped');
} else {
  await page.locator('button:has-text("取消识别")').click();
  await page.waitForSelector('button:has-text("重新识别")', { timeout: 90000 });
  console.log('cancelled ok; meta:', (await page.locator('.ocr-meta').count()) ? 'still running' : 'stopped');

  const nums = page.locator('.ocr-range input[type=number]');
  await nums.nth(0).fill(String(FROM));
  await nums.nth(1).fill(String(TO));
  const t1 = Date.now();
  await page.locator('button:has-text("重新识别")').click();
  await page.waitForSelector('.ocr-actions button:has-text("导入书库")', { timeout: Number(process.env.OCR_TIMEOUT || 300000) });
  console.log('ocr done in', Date.now() - t1, 'ms');
}
await page.screenshot({ path: path.join(outDir, '32-ocr-done.png') });
const pv = await page.locator('.ocr-card .import-preview').innerText();
console.log('--- preview ---\n' + pv.slice(0, 1200));

await page.locator('.ocr-actions button:has-text("导入书库")').click();
await page.waitForTimeout(1800);
await page.screenshot({ path: path.join(outDir, '33-book-page.png') });
console.log('book page text:', (await page.locator('.page').first().innerText()).slice(0, 300).replace(/\n+/g, ' | '));

// 设置页：发音人列表
await page.locator('.sidebar >> text=设置').first().click();
await page.waitForTimeout(1500);
await page.screenshot({ path: path.join(outDir, '34-settings-voices.png'), fullPage: true });
const vp = await page.locator('.voice-pick .voice-tile').count();
console.log('voice tiles:', vp);
const names = await page.locator('.voice-pick .vt-top').allInnerTexts();
console.log('voices:', names.map((s) => s.replace(/\n/g, ' ')).join(' / '));
await page.locator('.voice-pick .voice-tile').nth(1).locator('button:has-text("试听")').click();
await page.waitForTimeout(1600);
console.log('src now:', await page.locator('.src-now').innerText().catch(() => '(none)'));

console.log('page errors:', errors.length); errors.forEach((e) => console.log(' ', e));
console.log('console errors:', logs.length); logs.slice(0, 8).forEach((e) => console.log(' ', e));
await app.close();
process.exit(errors.length ? 1 : 0);
