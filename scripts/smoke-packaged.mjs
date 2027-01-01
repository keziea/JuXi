/**
 * 打包产物冒烟：直接启动 release/win-unpacked/鹿鸣.exe，验证标题、六阶课程、本课页与第一题作答界面。
 * 用法：node scripts/smoke-packaged.mjs
 */
import { _electron as electron } from 'playwright-core';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const exe = process.env.LUMING_EXE || path.join(root, 'release', 'win-unpacked', '鹿鸣.exe');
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
const theme = await page.evaluate(() => document.documentElement.dataset.theme);
await page.screenshot({ path: path.join(outDir, '20-packaged-dashboard.png') });
console.log('title:', title, '| hero:', heroText, '| theme:', theme);
if (!title.startsWith('鹿鸣')) errors.push('打包版窗口标题不是鹿鸣：' + title);

// v2.2.0：课程页（八阶 78 课）→ 第 1 课 → 本课页 → 跳过单词 → 语法训练选 综合闯关 → 第一题出现
await page.locator('.sidebar >> text=课程').first().click();
await page.waitForTimeout(800);
const stages = await page.locator('.stage-card').count();
const foldedRows = await page.locator('.lesson-row').count();
if (stages !== 8 || foldedRows !== 12) errors.push(`打包版课程页默认应 8 阶折叠为当前阶 12 课，实际 ${stages} 阶 ${foldedRows} 课`);
await page.screenshot({ path: path.join(outDir, '20-packaged-courses.png') });
await page.locator('[data-testid="stages-expand-all"]').click();
await page.waitForTimeout(350);
const rows = await page.locator('.lesson-row').count();
if (rows !== 78) errors.push(`打包版全部展开应为 78 课，实际 ${rows}`);
await page.locator('.lesson-row[data-lesson="sy1l1"]').click();
await page.waitForTimeout(800);
await page.locator('[data-testid="lesson-skip-vocab"]').click();
await page.waitForTimeout(450);
await page.locator('[data-testid="lesson-mode-mix"]').click();
await page.waitForSelector('.type-chip', { timeout: 8000 });
console.log('first step:', (await page.locator('.type-chip').innerText()).trim());
await page.screenshot({ path: path.join(outDir, '21-packaged-learn.png') });

// 书库空态（纯导入）核验
await page.locator('.sidebar >> text=书库').first().click();
await page.waitForTimeout(600);
const guide = await page.locator('.sci-guide').innerText().catch(() => '');
if (!guide.includes('TXT') || !guide.includes('EPUB')) errors.push('打包版书库缺少科学书库导入指引');
await page.screenshot({ path: path.join(outDir, '22-packaged-library.png') });

console.log('page errors:', errors.length); errors.forEach((e) => console.log(' ', e));
await app.close();
process.exit(errors.length || !heroText ? 1 : 0);
