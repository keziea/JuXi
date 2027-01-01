// v1.5.0 端到端：导入电子书 → 书库出现 → 刷新 → 退出重启 → 书库与进度仍在（状态文件持久化）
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
const fixDir = path.join(outDir, 'fixtures');
const epub = path.join(fixDir, 'sample.epub');
const profileDir = path.join(outDir, 'electron-e2e-persist-profile');
fs.rmSync(profileDir, { recursive: true, force: true });
if (!fs.existsSync(epub)) throw new Error('缺少 test-out/fixtures/sample.epub，请先运行 smoke.mjs');

const errors = [];
const exe = process.env.JUXI_EXE || '';
async function launch() {
  const app = await electron.launch(exe ? { executablePath: exe, args: [`--user-data-dir=${profileDir}`] } : { executablePath: electronPath, args: [root, `--user-data-dir=${profileDir}`], cwd: root });
  const page = await app.firstWindow();
  page.on('pageerror', (e) => errors.push(e.message));
  await page.waitForTimeout(1400);
  return { app, page };
}
const readState = (page) => page.evaluate(() => JSON.parse(window.juxi.store.load() || '{}'));

let { app, page } = await launch();
await page.locator('[data-testid="nav-more"]').click(); await page.waitForTimeout(300); await page.locator('.sidebar >> text=导入书籍').first().click();
await page.waitForTimeout(600);
await page.locator('.book-drop input[type=file]').setInputFiles(epub);
await page.locator('.import-preview b').first().waitFor({ timeout: 8000 });
await page.locator('button:has-text("导入书库")').click();
await page.waitForTimeout(1200);
let st = await readState(page);
console.log('after book import:', JSON.stringify({ books: st.books?.length, imported: st.imported?.length }));
if (st.books?.length !== 1 || st.imported?.length !== 2) throw new Error('导入书后 state.books / imported 不对');
if (!fs.existsSync(path.join(profileDir, 'juxi-state.json'))) throw new Error('未写入 userData/juxi-state.json');

await page.locator('.sidebar >> text=书库').first().click();
await page.waitForTimeout(700);
let cards = await page.locator('.book-card').count();
if (cards !== 1) throw new Error(`书库页应出现 1 本书，实际 ${cards}`);
const title = await page.locator('.book-card .bk-title').first().innerText();
console.log('books page card:', title);
if (!title.includes('EPUB 小书')) throw new Error('书库页书名不对');

await page.reload();
await page.waitForTimeout(1600);
st = await readState(page);
if (st.books?.length !== 1 || st.imported?.length !== 2) throw new Error('刷新后书库丢失');
await page.locator('.sidebar >> text=书库').first().click();
await page.waitForTimeout(600);
cards = await page.locator('.book-card').count();
if (cards !== 1) throw new Error('刷新后书库页没有这本书');

await app.close();
({ app, page } = await launch());
st = await readState(page);
console.log('after app restart:', JSON.stringify({ books: st.books?.length, imported: st.imported?.length, settings: !!st.settings }));
if (st.books?.length !== 1 || st.imported?.length !== 2) throw new Error('重启软件后书库丢失（持久化失败）');
await page.locator('.sidebar >> text=书库').first().click();
await page.waitForTimeout(800);
cards = await page.locator('.book-card').count();
const title2 = await page.locator('.book-card .bk-title').first().innerText();
console.log('after restart books page:', cards, title2);
if (cards !== 1 || !title2.includes('EPUB 小书')) throw new Error('重启后书库页没有这本书');
await page.screenshot({ path: path.join(outDir, '38-library-after-restart.png'), fullPage: true });
console.log('page errors:', errors.length); errors.forEach((e) => console.log(' ', e));
await app.close();
process.exit(errors.length ? 1 : 0);
