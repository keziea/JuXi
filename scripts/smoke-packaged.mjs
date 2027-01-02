/**
 * 打包产物冒烟（v3）：直接启动 release/win-unpacked/鹿鸣.exe，验证
 * 新首页、框架库（SQLite 读库）、情景对话、间隔复习、错题本、学习统计，
 * 以及「更多」里的旧版课程与书库仍然能用。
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
const profileDir = path.join(outDir, 'electron-packaged-profile-v3');
fs.rmSync(profileDir, { recursive: true, force: true });
const app = await electron.launch({ executablePath: exe, args: [`--user-data-dir=${profileDir}`] });
const page = await app.firstWindow();
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
await page.waitForTimeout(2600);
const title = await page.title();
const heroText = await page.locator('.hero h1').innerText().catch(() => '');
const theme = await page.evaluate(() => document.documentElement.dataset.theme);
await page.screenshot({ path: path.join(outDir, '60-packaged-dashboard.png') });
console.log('title:', title, '| hero:', heroText, '| theme:', theme);
if (!title.startsWith('鹿鸣')) errors.push('打包版窗口标题不是鹿鸣：' + title);

// 1) 框架库
await page.locator('.nav-item:has-text("框架库")').first().click();
await page.waitForTimeout(1200);
const fwTxt = await page.locator('.page').innerText();
const fwCards = await page.locator('.fw-card').count();
console.log('框架库：卡片', fwCards, '| 文本开头', fwTxt.replace(/\n+/g, ' ').slice(0, 90));
if (!/194/.test(fwTxt)) errors.push('框架库总数不是 194：' + fwTxt.slice(0, 80));
await page.screenshot({ path: path.join(outDir, '61-packaged-frameworks.png') });

// 2) 情景对话
await page.locator('.nav-item:has-text("情景对话")').first().click();
await page.waitForTimeout(1000);
const dlgCards = await page.locator('.dlg-card').count();
console.log('情景对话：卡片', dlgCards);
if (dlgCards !== 14) errors.push('情景对话应为 14 段，实际 ' + dlgCards);
await page.screenshot({ path: path.join(outDir, '62-packaged-dialogues.png') });

// 3) 间隔复习 / 错题本 / 学习统计
for (const [label, shotName, expect] of [['间隔复习', '63-packaged-review', '间隔复习'], ['错题本', '64-packaged-mistakes', '错题本'], ['学习统计', '65-packaged-stats', '学习统计']]) {
  await page.locator(`.nav-item:has-text("${label}")`).first().click();
  await page.waitForTimeout(1000);
  const t = await page.locator('.page').innerText();
  if (!t.includes(expect)) errors.push(`打开「${label}」没看到标题：` + t.slice(0, 60));
  await page.screenshot({ path: path.join(outDir, shotName + '.png') });
}
const stTxt = await page.locator('.page').innerText();
if (!stTxt.includes('成就')) errors.push('学习统计页缺成就区');
if (!stTxt.includes('近 12 周学习热力')) errors.push('学习统计页缺热力图');

// 4) 更多 → 旧版课程
await page.locator('.nav-more-toggle').click();
await page.waitForTimeout(500);
await page.locator('.sidebar >> text=旧版课程').first().click();
await page.waitForTimeout(900);
const stages = await page.locator('.stage-card').count();
const foldedRows = await page.locator('.lesson-row').count();
console.log('旧版课程：阶段', stages, '| 默认展开课数', foldedRows);
if (stages !== 8) errors.push(`旧版课程应为 8 阶，实际 ${stages}`);
await page.screenshot({ path: path.join(outDir, '66-packaged-courses.png') });

// 5) 旧版书库
await page.locator('.sidebar >> text=书库').first().click();
await page.waitForTimeout(700);
const guide = await page.locator('.sci-guide').innerText().catch(() => '');
if (!guide.includes('TXT') || !guide.includes('EPUB')) errors.push('打包版书库缺少科学书库导入指引');
await page.screenshot({ path: path.join(outDir, '67-packaged-library.png') });

console.log('page errors:', errors.length); errors.forEach((e) => console.log(' ', e));
await app.close();
process.exit(errors.length || !heroText ? 1 : 0);
