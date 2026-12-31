// v1.5.0 端到端：学习记录（第几课第几句）→ 全量 ZIP 导出（系统另存为）→ 重置 → ZIP 导入整份覆盖 → 刷新持久化验证 → 合并补入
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
const PKG_VERSION = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')).version;
const backupFile = path.join(outDir, 'data-export-test.zip');
fs.mkdirSync(outDir, { recursive: true });
for (const f of [backupFile]) { try { fs.unlinkSync(f); } catch {} }

const errors = [];
const logs = [];
const profileDir = path.join(outDir, 'electron-e2e-data-profile');
fs.rmSync(profileDir, { recursive: true, force: true });

const exe = process.env.JUXI_EXE || '';
const app = await electron.launch(exe ? { executablePath: exe, args: [`--user-data-dir=${profileDir}`] } : { executablePath: electronPath, args: [root, `--user-data-dir=${profileDir}`], cwd: root });
const page = await app.firstWindow();
page.on('console', (m) => { if (m.type() === 'error') logs.push(m.text()); });
page.on('pageerror', (e) => errors.push(e.message));
await page.waitForTimeout(1500);

const readState = () => page.evaluate(() => JSON.parse(window.juxi.store.load() || '{}'));
const importedCount = async () => (await readState()).imported?.length || 0;

// 1) 先导入一讲课程（两句带中文），形成可备份数据
await page.locator('.sidebar >> text=导入书籍').first().click();
await page.waitForTimeout(500);
await page.locator('.seg-btn:has-text("粘贴单讲课程")').click();
await page.waitForTimeout(300);
await page.locator('input.txt').first().fill('数据备份演练课');
await page.locator('textarea').first().fill('There is a book on the desk. ||| 桌子上有一本书。\nHow are you today? ||| 你今天好吗？');
await page.locator('button:has-text("导入并开始学习")').click();
await page.waitForTimeout(1200);
const before = await importedCount();
console.log('imported units before records:', before);
if (before < 1) throw new Error('前置导入失败，无法测试学习记录与导出');

// 2) 学习记录：进入这本书第一课 → 中译英默写 → 做对第 1 句
await page.locator('.sidebar >> text=书库').first().click();
await page.waitForTimeout(700);
await page.locator('.book-card:not(.builtin) .btn:has-text("打开书")').first().click();
await page.waitForTimeout(600);
// v1.6.0：先选闯关类型（默写）→ 确定 → 再选单元；v1.8.1：先进书点「开始闯关」才展开类型
await page.locator('.bh-start').click();
await page.waitForTimeout(400);
await page.locator('.mode-card-main:has-text("默写")').click();
await page.waitForTimeout(200);
await page.locator('.mode-confirm button').click();
await page.waitForTimeout(600);
await page.locator('.book-unit').first().click();
await page.waitForTimeout(700);
await page.locator('.stage textarea').first().fill('There is a book on the desk.');
await page.locator('.stage button:has-text("检查")').click();
await page.waitForTimeout(1000);
let st = await readState();
console.log('after sentence 1:', JSON.stringify({ records: st.records?.length, lastPos: st.lastPos && { unitTitle: st.lastPos.unitTitle, sentenceIndex: st.lastPos.sentenceIndex, sentenceTotal: st.lastPos.sentenceTotal, mode: st.lastPos.mode } }));
if ((st.records?.length || 0) < 1) throw new Error('完成一句后没有写入学习记录 records');
if (!st.lastPos || st.lastPos.sentenceIndex !== 1 || st.lastPos.sentenceTotal !== 2) throw new Error('lastPos 未记录第 1/2 句');
if (!String(st.lastPos.unitTitle).includes('数据备份演练课')) throw new Error('lastPos 未记录课名');
if (!fs.existsSync(path.join(profileDir, 'juxi-state.json'))) {
  // Electron 的 userData 可能不跟随 --user-data-dir，下面再从 store.load 的文件路径侧面确认
  console.log('note: juxi-state.json not under --user-data-dir, store.load works:', !!(await readState()).settings);
}

// 3) 学习记录页：上次学到 + 第几课第几句 + 时间线 + 书库进度
await page.locator('.sidebar >> text=学习记录').first().click();
await page.waitForTimeout(900);
const nowText = (await page.locator('.rec-now').innerText()).replace(/\s+/g, ' ');
console.log('records now card:', nowText.slice(0, 160));
if (!nowText.includes('上次学到') || !nowText.includes('数据备份演练课') || !nowText.includes('第 1') || !nowText.includes('/ 2 句')) throw new Error('学习记录页未显示上次学到第几课第几句');
const tlCount = await page.locator('.rec-item').count();
if (tlCount < 1) throw new Error('学习记录页时间线为空');
const recPageText = (await page.locator('.records-page').innerText()).replace(/\s+/g, ' ');
if (!recPageText.includes('书库进度') || !recPageText.includes('上次学到第 1 / 2 句')) throw new Error('学习记录页未显示书库进度/上次学到标注');
await page.screenshot({ path: path.join(outDir, '36-records-page.png'), fullPage: true });

// 4) 设置页 → 导出全量 ZIP（用桩替换系统“另存为”对话框）
await page.locator('.sidebar >> text=设置').first().click();
await page.waitForTimeout(900);
await app.evaluate(({ dialog }, file) => {
  dialog.showSaveDialog = async () => ({ canceled: false, filePath: file });
  dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [file] });
}, backupFile);
await page.locator('button:has-text("导出全部数据")').click();
let waited = 0;
while (!fs.existsSync(backupFile) && waited < 10000) { await page.waitForTimeout(250); waited += 250; }
await page.waitForTimeout(500);
const toast1 = await page.locator('.toast-inline').innerText().catch(() => '');
console.log('export toast:', toast1);
if (!fs.existsSync(backupFile)) throw new Error('导出未生成 ZIP 备份文件');
const zipBuf = fs.readFileSync(backupFile);
console.log('backup zip bytes:', zipBuf.length, 'signature:', zipBuf.subarray(0, 2).toString('latin1'));
if (zipBuf[0] !== 0x50 || zipBuf[1] !== 0x4b) throw new Error('导出的文件不是 ZIP（魔数不对）');
const zip = await JSZip.loadAsync(zipBuf);
const names = Object.keys(zip.files).filter((n) => !zip.files[n].dir);
console.log('zip entries:', names.join(', '));
for (const need of ['manifest.json', 'state.json', 'data/books.json', 'data/grammar-lessons.json', 'data/words.csv', 'data/records.csv', 'report/学习报告.md', 'report/书库进度.md', 'report/拾语课程进度.md']) {
  if (!zip.file(need)) throw new Error(`ZIP 缺少 ${need}`);
}
const manifest = JSON.parse(await zip.file('manifest.json').async('string'));
const stateWrap = JSON.parse(await zip.file('state.json').async('string'));
const booksJson = JSON.parse(await zip.file('data/books.json').async('string'));
const grammarJson = JSON.parse(await zip.file('data/grammar-lessons.json').async('string'));
const recordsCsv = await zip.file('data/records.csv').async('string');
const wordsCsv = await zip.file('data/words.csv').async('string');
const grammarMd = await zip.file('report/拾语课程进度.md').async('string');
const studyMd = await zip.file('report/学习报告.md').async('string');
console.log('zip meta:', JSON.stringify({ kind: manifest.kind, version: manifest.version, appVersion: manifest.appVersion, summary: manifest.summary, booksJson: booksJson.books?.length, grammarLessons: grammarJson.lessons?.length }));
if (manifest.app !== 'juxi' || manifest.kind !== 'juxi-full-backup' || manifest.appVersion !== PKG_VERSION || manifest.version !== 5) throw new Error('manifest 元信息不对或版本号未升到 ' + PKG_VERSION + ' / v5');
if (!manifest.summary || !('wordProgress' in manifest.summary) || !('wordMastered' in manifest.summary)) throw new Error('manifest.summary 缺少背单词统计字段');
if (manifest.summary.builtinBooks !== 4 || manifest.summary.grammarLessons !== 32) throw new Error('manifest.summary 未记录拾语自编四册 / 32 课：' + JSON.stringify(manifest.summary));
if (stateWrap.app !== 'juxi' || stateWrap.appVersion !== PKG_VERSION) throw new Error('state.json 缺少版本号 ' + PKG_VERSION);
if (!stateWrap.state || !stateWrap.state.wordProgress) throw new Error('state.json 缺少 wordProgress');
if (stateWrap.summary.units !== 1 || stateWrap.summary.sentences !== 2) throw new Error('ZIP 内 summary 统计不对');
if (!Array.isArray(stateWrap.state.records) || stateWrap.state.records.length < 1) throw new Error('ZIP state.json 未包含学习记录');
if (!stateWrap.state.lastPos || stateWrap.state.lastPos.sentenceIndex !== 1) throw new Error('ZIP state.json 未包含上次学到第几句');
if (!stateWrap.state.modeProgress || !stateWrap.state.modeProgress.recall) throw new Error('ZIP state.json 未包含按闯关类型分开的 modeProgress');
if (!studyMd.includes('按闯关类型进度')) throw new Error('ZIP report/学习报告.md 缺少按闯关类型进度章节');
if (!studyMd.includes('含拾语自编 4 册')) throw new Error('ZIP report/学习报告.md 未写拾语自编四册');
// 书库 JSON：拾语自编 4 册（每册 8 课 48 句）+ 「我的导入」书（本次粘贴的单讲才 1 课 2 句）
if (booksJson.books?.length !== 5) throw new Error(`ZIP data/books.json 应有 5 本（4 自编 + 我的导入），实际 ${booksJson.books?.length}`);
const builtinInZip = booksJson.books.slice(0, 4);
for (const b of builtinInZip) {
  if (b.unitCount !== 8) throw new Error(`ZIP 自编册《${b.title}》应有 8 课，实际 ${b.unitCount}`);
  const sent = b.units.reduce((n, u) => n + (u.sentences?.length || 0), 0);
  if (sent !== 48) throw new Error(`ZIP 自编册《${b.title}》应有 48 句，实际 ${sent}`);
}
const impBook = booksJson.books[4];
const impSent = impBook.units.reduce((n, u) => n + (u.sentences?.length || 0), 0);
if (impSent !== 2) throw new Error(`ZIP data/books.json 导入书句数不对：${impSent}`);
const impUnit = (stateWrap.state.imported || [])[0];
if (!impUnit || impUnit.sentences?.length !== 2) throw new Error('ZIP state.json 未包含导入课程的全部句子');
if (!grammarJson.lessons || grammarJson.lessons.length !== 32) throw new Error('ZIP data/grammar-lessons.json 未包含拾语自编 32 课');
if (grammarJson.lessons.reduce((n, u) => n + u.sentences.length, 0) !== 192) throw new Error('ZIP data/grammar-lessons.json 自编课程总句数不是 192');
if (!grammarJson.packs || grammarJson.packs.length !== 4) throw new Error('ZIP data/grammar-lessons.json 缺四册分组 packs');
if (!recordsCsv.includes('There is a book on the desk.')) throw new Error('ZIP data/records.csv 未包含学习记录内容');
if (!wordsCsv.includes('单词')) throw new Error('ZIP data/words.csv 缺少表头');
if (!grammarMd.includes('拾语 · 自编课程进度') || !grammarMd.includes('第一册') || !grammarMd.includes('第四册')) throw new Error('ZIP report/拾语课程进度.md 内容不对');

// 5) 重置全部数据（两次确认）
await page.locator('button:has-text("重置全部数据")').click();
await page.waitForTimeout(250);
await page.locator('button:has-text("再点一次确认清空")').click();
await page.waitForTimeout(1100);
const afterReset = await importedCount();
console.log('imported units after reset:', afterReset);
if (afterReset !== 0) throw new Error('重置后数据未清空（状态文件仍在）');

// 6) 导入 ZIP → 整份覆盖
await page.locator('button:has-text("导入数据")').click();
await page.waitForSelector('.confirm-bar', { timeout: 8000 });
const bar1 = (await page.locator('.confirm-bar').innerText()).replace(/\s+/g, ' ');
console.log('confirm bar:', bar1.slice(0, 180));
if (!bar1.includes('1 个单元') || !bar1.includes('2 句') || !bar1.includes('条学习记录')) throw new Error('导入确认条缺少数量摘要（单元/句子/学习记录）');
await page.locator('.confirm-bar button:has-text("整份覆盖")').click();
await page.waitForTimeout(1100);
st = await readState();
console.log('after zip replace:', JSON.stringify({ units: st.imported?.length, records: st.records?.length, lastPos: st.lastPos?.sentenceIndex }));
if (st.imported?.length !== 1) throw new Error('ZIP 整份覆盖后书库数据未恢复');
if ((st.records?.length || 0) < 1) throw new Error('ZIP 整份覆盖后学习记录未恢复');
if (st.lastPos?.sentenceIndex !== 1) throw new Error('ZIP 整份覆盖后上次学到第几句未恢复');

// 7) 刷新页面，验证状态从文件恢复（不再依赖 localStorage 配额）
await page.reload();
await page.waitForTimeout(1600);
st = await readState();
if (st.imported?.length !== 1 || (st.records?.length || 0) < 1) throw new Error('刷新后书库/学习记录丢失（状态文件持久化失败）');
const afterReload = await importedCount();
console.log('after reload persisted units:', afterReload);

// 8) 再导入一次 ZIP → 合并补入（应新增 0，记录不重复）
await page.locator('.sidebar >> text=设置').first().click();
await page.waitForTimeout(800);
await page.locator('button:has-text("导入数据")').click();
await page.waitForSelector('.confirm-bar', { timeout: 8000 });
await page.locator('.confirm-bar button:has-text("合并补入")').click();
await page.waitForTimeout(1100);
const toast3 = await page.locator('.toast-inline').innerText().catch(() => '');
st = await readState();
console.log('merge toast:', toast3, '| units:', st.imported?.length, '| records:', st.records?.length);
if (!toast3.includes('已合并') || st.imported?.length !== 1) throw new Error('合并补入结果不对');
if ((st.records?.length || 0) !== stateWrap.state.records.length) throw new Error('合并补入后学习记录重复或丢失');
await page.screenshot({ path: path.join(outDir, '37-data-backup-v150.png'), fullPage: true });

console.log('page errors:', errors.length); errors.forEach((e) => console.log(' ', e));
console.log('console errors:', logs.length); logs.slice(0, 8).forEach((e) => console.log(' ', e));
await app.close();
process.exit(errors.length ? 1 : 0);
