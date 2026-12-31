// v1.6.0 端到端：点书先选闯关类型 → 确定 → 单元列表按该类型显示独立进度 → 进课从该类型首句未完成开始
// 覆盖 默写 / 听写·选英文 / 听写·选中文 / 单元页「开始闯关」弹窗选 看中文写英文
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
const profileDir = path.join(outDir, 'electron-e2e-modes-profile');
fs.mkdirSync(outDir, { recursive: true });
fs.rmSync(profileDir, { recursive: true, force: true });

const errors = [];
const logs = [];
const exe = process.env.JUXI_EXE || '';
const app = await electron.launch(exe ? { executablePath: exe, args: [`--user-data-dir=${profileDir}`] } : { executablePath: electronPath, args: [root, `--user-data-dir=${profileDir}`], cwd: root });
const page = await app.firstWindow();
page.on('console', (m) => { if (m.type() === 'error') logs.push(m.text()); });
page.on('pageerror', (e) => errors.push(e.message));
await page.waitForTimeout(1500);

const readState = () => page.evaluate(() => JSON.parse(window.juxi.store.load() || '{}'));
const shot = (name) => page.screenshot({ path: path.join(outDir, name), fullPage: true });

// 1) 导入三句小书
await page.locator('.sidebar >> text=导入书籍').first().click();
await page.waitForTimeout(500);
await page.locator('.seg-btn:has-text("粘贴单讲课程")').click();
await page.waitForTimeout(300);
await page.locator('input.txt').first().fill('闯关类型演练课');
await page.locator('textarea').first().fill(
  'There is a book on the desk. ||| 桌子上有一本书。\nHow are you today? ||| 你今天好吗？\nI like English very much. ||| 我非常喜欢英语。'
);
await page.locator('button:has-text("导入并开始学习")').click();
await page.waitForTimeout(1200);

// 2) 书库 → 打开书 → 默认停在「选择闯关类型」，未选时确定按钮禁用
await page.locator('.sidebar >> text=书库').first().click();
await page.waitForTimeout(700);
await page.locator('.book-card .btn:has-text("打开书")').first().click();
await page.waitForTimeout(600);
if (!(await page.locator('.book-choose .mode-chooser').count())) throw new Error('点书后没有先进入「选择闯关类型」页');
const confirmBtn = page.locator('.book-choose .mode-confirm button');
if (!(await confirmBtn.isDisabled())) throw new Error('没选类型时确定按钮应禁用');
if (await page.locator('.book-unit').count()) throw new Error('还没选类型就显示了单元列表');
await shot('40-book-choose-mode.png');

// 3) 选 默写 → 确定 → 显示单元列表（该类型 0/3）
await page.locator('.mode-card-main:has-text("默写")').click();
await page.waitForTimeout(200);
if (await confirmBtn.isDisabled()) throw new Error('选了默写后确定按钮仍禁用');
await confirmBtn.click();
await page.waitForTimeout(600);
if ((await page.locator('.book-unit').count()) !== 1) throw new Error('确定后没有显示单元列表');
let listText = (await page.locator('.book-unit').first().innerText()).replace(/\s+/g, ' ');
console.log('recall list before:', listText);
if (!listText.includes('0/3') || !listText.includes('默写')) throw new Error('默写单元列表初始进度不对');
await shot('41-book-units-recall.png');

// 4) 点单元 → 直接进默写，从第 1 句开始
await page.locator('.book-unit').first().click();
await page.waitForTimeout(900);
let promptZh = (await page.locator('.prompt-zh').first().innerText()).trim();
if (promptZh !== '桌子上有一本书。') throw new Error('默写第一句题面不对：' + promptZh);
await page.locator('.stage textarea').first().fill('There is a book on the desk.');
await page.locator('.stage button:has-text("检查")').click();
await page.waitForTimeout(1200);
let st = await readState();
const unitId = st.imported[0].id;
let recallDone = st.modeProgress?.recall?.[unitId]?.done || [];
console.log('after recall sentence 1:', JSON.stringify({ recallDone, listenEnDone: st.modeProgress?.['listen-en']?.[unitId]?.done, lastPosMode: st.lastPos?.mode }));
if (!recallDone.includes(st.imported[0].sentences[0].id)) throw new Error('默写完成第 1 句后 modeProgress.recall 未记录');
if ((st.modeProgress?.['listen-en']?.[unitId]?.done || []).length !== 0) throw new Error('默写不应写入听写·选英文的进度');

// 5) 下一句：题面变成第 2 句
const nextBtn = page.locator('.next-row .btn.primary');
if (await nextBtn.count()) { await nextBtn.first().click(); await page.waitForTimeout(800); }
promptZh = (await page.locator('.prompt-zh').first().innerText()).trim();
console.log('after next prompt:', promptZh);
if (promptZh !== '你今天好吗？') throw new Error('默写第 2 句题面不对：' + promptZh);

// 6) 回书库 → 打开书 → 换 听写·选英文 → 单元列表仍显示 0/3，且不带默写进度
await page.locator('.sidebar >> text=书库').first().click();
await page.waitForTimeout(600);
await page.locator('.book-card .btn:has-text("打开书")').first().click();
await page.waitForTimeout(500);
if (!(await page.locator('.book-choose .mode-chooser').count())) throw new Error('再次点书没有重新先选类型');
await page.locator('.mode-card-main:has-text("听写")').click();
await page.waitForTimeout(150);
await page.locator('.mode-sub:has-text("选英文原句")').click();
await page.locator('.mode-confirm button').click();
await page.waitForTimeout(600);
listText = (await page.locator('.book-unit').first().innerText()).replace(/\s+/g, ' ');
console.log('listen-en list:', listText);
if (!listText.includes('0/3') || !listText.includes('听写·选英文')) throw new Error('听写·选英文列表初始进度不对');
if (listText.includes('已通过')) throw new Error('听写·选英文不应继承默写进度');

// 7) 点单元 → 进入听写·选英文，四选一题；选对第 1 句
await page.locator('.book-unit').first().click();
await page.waitForTimeout(900);
if (!(await page.locator('.ex-listen.listen-opts.is-en, .ex-listen .listen-opts.is-en').count())) throw new Error('听写·选英文没有渲染英文四选一');
await shot('42-listen-en.png');
const opts = page.locator('.listen-opts .opt-btn');
const optCount = await opts.count();
if (optCount !== 4) throw new Error('听写·选英文选项数不是 4：' + optCount);
let clicked = false;
for (let i = 0; i < optCount; i++) {
  const t = (await opts.nth(i).innerText()).replace(/\s+/g, ' ').trim();
  if (/there is a book on the desk/i.test(t)) {
    await opts.nth(i).click();
    clicked = true;
    break;
  }
}
if (!clicked) throw new Error('听写·选英文选项里找不到正确原句');
await page.waitForTimeout(1300);
st = await readState();
const listenEnDone = st.modeProgress?.['listen-en']?.[unitId]?.done || [];
const recallDone2 = st.modeProgress?.recall?.[unitId]?.done || [];
console.log('after listen-en sentence 1:', JSON.stringify({ listenEnDone, recallDone2 }));
if (listenEnDone.length !== 1) throw new Error('听写·选英文完成 1 句后进度不对');
if (recallDone2.length !== 1) throw new Error('听写·选英文不应改动默写进度');

// 8) 切回 默写 → 单元列表显示 1/3 且提示 继续第 2 句；点进去直接从第 2 句开始
await page.locator('.sidebar >> text=书库').first().click();
await page.waitForTimeout(600);
await page.locator('.book-card .btn:has-text("打开书")').first().click();
await page.waitForTimeout(500);
await page.locator('.mode-card-main:has-text("默写")').click();
await page.waitForTimeout(150);
await page.locator('.mode-confirm button').click();
await page.waitForTimeout(600);
listText = (await page.locator('.book-unit').first().innerText()).replace(/\s+/g, ' ');
console.log('recall list after:', listText);
if (!listText.includes('1/3') || !listText.includes('继续第 2 句')) throw new Error('切回默写未显示 1/3 或继续第 2 句');
await shot('43-book-units-recall-progress.png');
await page.locator('.book-unit').first().click();
await page.waitForTimeout(900);
promptZh = (await page.locator('.prompt-zh').first().innerText()).trim();
console.log('recall resume prompt:', promptZh);
if (promptZh !== '你今天好吗？') throw new Error('切回默写没有从第 2 句（该类型首句未完成）继续：' + promptZh);

// 9) 听写·选中文：题面是中文四选一
await page.locator('.sidebar >> text=书库').first().click();
await page.waitForTimeout(600);
await page.locator('.book-card .btn:has-text("打开书")').first().click();
await page.waitForTimeout(500);
await page.locator('.mode-card-main:has-text("听写")').click();
await page.waitForTimeout(150);
await page.locator('.mode-sub:has-text("选中文意思")').click();
await page.locator('.mode-confirm button').click();
await page.waitForTimeout(500);
await page.locator('.book-unit').first().click();
await page.waitForTimeout(900);
if (!(await page.locator('.listen-opts.is-zh').count())) throw new Error('听写·选中文没有渲染中文四选一');
const zhOpts = (await page.locator('.listen-opts .opt-btn').allInnerTexts()).map((s) => s.replace(/\s+/g, ' ').trim());
console.log('listen-zh options:', zhOpts.join(' | '));
if (!zhOpts.some((t) => t.includes('桌子上有一本书'))) throw new Error('听写·选中文选项缺少正确中文');
await shot('44-listen-zh.png');

// 10) 内置课程单元页「开始闯关」弹窗：选 看中文写英文 → 开始
await page.locator('.sidebar >> text=语法课程').first().click();
await page.waitForTimeout(700);
await page.locator('.course-card').first().click();
await page.waitForTimeout(800);
await page.locator('button:has-text("开始闯关")').click();
await page.waitForTimeout(400);
if (!(await page.locator('.mode-modal .mode-chooser').count())) throw new Error('单元页「开始闯关」未弹出类型选择器');
await shot('45-unit-mode-modal.png');
await page.locator('.mode-modal .mode-card-main:has-text("看中文写英文")').click();
await page.waitForTimeout(150);
await page.locator('.mode-modal .mode-confirm button').click();
await page.waitForTimeout(900);
const chipText = (await page.locator('.type-chip').first().innerText().catch(() => '')).trim();
const promptZh2 = (await page.locator('.prompt-zh').first().innerText().catch(() => '')).trim();
console.log('unit modal -> learn:', JSON.stringify({ chipText, promptZh2 }));
if (!promptZh2) throw new Error('看中文写英文没有显示中文题面');
if (chipText && !chipText.includes('看中文写英文')) throw new Error('看中文写英文题型标签不对：' + chipText);

await page.locator('.sidebar >> text=学习记录').first().click();
await page.waitForTimeout(700);
const recText = (await page.locator('.records-page').innerText()).replace(/\s+/g, ' ');
if (!recText.includes('按闯关类型进度') || !recText.includes('默写')) throw new Error('学习记录页缺少按闯关类型进度');
await shot('46-records-modes.png');

console.log('page errors:', errors.length); errors.forEach((e) => console.log(' ', e));
console.log('console errors:', logs.length); logs.slice(0, 8).forEach((e) => console.log(' ', e));
await app.close();
process.exit(errors.length ? 1 : 0);
