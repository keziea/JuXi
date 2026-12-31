/**
 * 打包产物冒烟：直接启动 release/win-unpacked/拾语.exe，验证能进首页并进入第 1 讲作答一步。
 * 用法：node scripts/smoke-packaged.mjs
 */
import { _electron as electron } from 'playwright-core';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const exe = path.join(root, 'release', 'win-unpacked', '拾语.exe');
const outDir = path.join(root, 'test-out');
fs.mkdirSync(outDir, { recursive: true });

const errors = [];
const profileDir = path.join(outDir, 'electron-packaged-profile');
fs.rmSync(profileDir, { recursive: true, force: true });
const app = await electron.launch({ executablePath: exe, args: [`--user-data-dir=${profileDir}`] });
const page = await app.firstWindow();
page.on('pageerror', (e) => errors.push(e.message));
await page.waitForTimeout(2200);
const title = await page.title();
const heroText = await page.locator('.hero h1').innerText().catch(() => '');
await page.screenshot({ path: path.join(outDir, '20-packaged-dashboard.png') });
console.log('title:', title, '| hero:', heroText);

// v1.9.0：拾语课程 → 第一册 → 开始闯关 → 综合闯关 → 第 1 课，确认第一题出现
await page.locator('.sidebar >> text=拾语课程').first().click();
await page.waitForTimeout(700);
await page.locator('.book-card button:has-text("打开书")').first().click();
await page.waitForTimeout(700);
await page.locator('.bh-start').click();
await page.waitForTimeout(400);
await page.locator('.book-choose .mode-extra-card:has-text("综合闯关")').click();
await page.locator('.book-choose .mode-confirm button').click();
await page.waitForTimeout(600);
await page.locator('.book-unit').first().click();
await page.waitForSelector('.type-chip', { timeout: 8000 });
console.log('first step:', (await page.locator('.type-chip').innerText()).trim());
await page.screenshot({ path: path.join(outDir, '21-packaged-learn.png') });

// 退出时回首页，不写脏进度以外的数据（点了第一题才算进度，这里未作答）
console.log('page errors:', errors.length); errors.forEach((e) => console.log(' ', e));
await app.close();
process.exit(errors.length || !heroText ? 1 : 0);