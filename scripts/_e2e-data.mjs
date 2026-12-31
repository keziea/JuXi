// v1.4.2 端到端：数据导出（系统另存为）→ 重置 → 导入（整份覆盖）→ 合并补入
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
const backupFile = path.join(outDir, 'data-export-test.json');
fs.mkdirSync(outDir, { recursive: true });
for (const f of [backupFile, path.join(outDir, 'data-export-merge.json')]) { try { fs.unlinkSync(f); } catch {} }

const errors = [];
const logs = [];
const profileDir = path.join(outDir, 'electron-e2e-data-profile');
fs.rmSync(profileDir, { recursive: true, force: true });

const app = await electron.launch({ executablePath: electronPath, args: [root, `--user-data-dir=${profileDir}`], cwd: root });
const page = await app.firstWindow();
page.on('console', (m) => { if (m.type() === 'error') logs.push(m.text()); });
page.on('pageerror', (e) => errors.push(e.message));
await page.waitForTimeout(1500);

const getImported = () => page.evaluate(() => JSON.parse(localStorage.getItem('juxi.state.v1') || '{}').imported?.length || 0);

// 1) 先导入一讲课程，形成可备份的数据
await page.locator('.sidebar >> text=导入书籍').first().click();
await page.waitForTimeout(500);
await page.locator('.seg-btn:has-text("粘贴单讲课程")').click();
await page.waitForTimeout(300);
await page.locator('input.txt').first().fill('数据备份演练课');
await page.locator('textarea').first().fill('There is a book on the desk. ||| 桌子上有一本书。\nHow are you today? ||| 你今天好吗？');
await page.locator('button:has-text("导入并开始学习")').click();
await page.waitForTimeout(1200);
const before = await getImported();
console.log('imported units before export:', before);
if (before < 1) throw new Error('前置导入失败，无法测试导出');

// 2) 设置页 → 导出（用桩替换系统“另存为”对话框）
await page.locator('.sidebar >> text=设置').first().click();
await page.waitForTimeout(900);
await app.evaluate(({ dialog }, file) => {
  dialog.showSaveDialog = async () => ({ canceled: false, filePath: file });
  dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [file] });
}, backupFile);
await page.locator('button:has-text("导出全部数据")').click();
await page.waitForTimeout(1500);
const toast1 = await page.locator('.toast-inline').innerText().catch(() => '');
console.log('export toast:', toast1);
if (!fs.existsSync(backupFile)) throw new Error('导出未生成备份文件');
const bk = JSON.parse(fs.readFileSync(backupFile, 'utf8'));
console.log('backup meta:', JSON.stringify({ app: bk.app, version: bk.version, appVersion: bk.appVersion, summary: bk.summary }));
if (bk.app !== 'juxi' || bk.appVersion !== '1.4.2') throw new Error('备份元信息缺少版本号');
if (bk.summary.units !== 1 || bk.summary.sentences !== 2) throw new Error('备份 summary 统计不对');

// 3) 重置全部数据（两次确认）
await page.locator('button:has-text("重置全部数据")').click();
await page.waitForTimeout(250);
await page.locator('button:has-text("再点一次确认清空")').click();
await page.waitForTimeout(900);
const afterReset = await getImported();
console.log('imported units after reset:', afterReset);
if (afterReset !== 0) throw new Error('重置后数据未清空');

// 4) 导入 → 整份覆盖
await page.locator('button:has-text("导入数据")').click();
await page.waitForSelector('.confirm-bar', { timeout: 5000 });
const bar1 = (await page.locator('.confirm-bar').innerText()).replace(/\s+/g, ' ');
console.log('confirm bar:', bar1.slice(0, 140));
if (!bar1.includes('1 个单元') || !bar1.includes('2 句')) throw new Error('导入确认条缺少数量摘要');
await page.locator('.confirm-bar button:has-text("整份覆盖")').click();
await page.waitForTimeout(900);
const afterReplace = await getImported();
const toast2 = await page.locator('.toast-inline').innerText().catch(() => '');
console.log('replace toast:', toast2, '| units:', afterReplace);
if (afterReplace !== 1) throw new Error('整份覆盖后数据未恢复');

// 5) 再导入一次 → 合并补入（应新增 0）
await page.locator('button:has-text("导入数据")').click();
await page.waitForSelector('.confirm-bar', { timeout: 5000 });
await page.locator('.confirm-bar button:has-text("合并补入")').click();
await page.waitForTimeout(900);
const toast3 = await page.locator('.toast-inline').innerText().catch(() => '');
const afterMerge = await getImported();
console.log('merge toast:', toast3, '| units:', afterMerge);
if (!toast3.includes('已合并') || afterMerge !== 1) throw new Error('合并补入结果不对');

await page.screenshot({ path: path.join(outDir, '35-data-backup.png'), fullPage: true });
console.log('page errors:', errors.length); errors.forEach((e) => console.log(' ', e));
console.log('console errors:', logs.length); logs.slice(0, 8).forEach((e) => console.log(' ', e));
await app.close();
process.exit(errors.length ? 1 : 0);
