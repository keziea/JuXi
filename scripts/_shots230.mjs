/** v2.3.0 截图：首页八阶条 + 侧栏折叠「更多」 */
import { _electron as electron } from 'playwright-core';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const exe = process.env.LUMING_EXE || path.join(root, 'release', 'win-unpacked', '鹿鸣.exe');
const outDir = path.join(root, 'test-out');
const profileDir = path.join(outDir, 'shots-230-profile');
fs.rmSync(profileDir, { recursive: true, force: true });

const winApp = await electron.launch({ executablePath: exe, args: [`--user-data-dir=${profileDir}`] });
const page = await winApp.firstWindow();
await page.waitForTimeout(2400);
await page.screenshot({ path: path.join(outDir, '50-dash-strip.png') });
console.log('shot 1: 首页八阶条', await page.locator('.stage-line').count(), '行');

await page.locator('[data-testid="nav-more"]').click();
await page.waitForTimeout(450);
await page.screenshot({ path: path.join(outDir, '51-sidebar-more.png') });
console.log('shot 2: 侧栏更多展开', await page.locator('.nav-more-list .nav-item').count(), '项');

await page.locator('.stage-line').first().click();
await page.waitForTimeout(900);
await page.screenshot({ path: path.join(outDir, '52-stage-jump-lesson.png') });
console.log('shot 3: 点第一阶直达下一课');

await winApp.close();
