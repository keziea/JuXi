// v1.6.0 端到端：点书先选闯关类型 → 确定 → 单元列表按该类型显示独立进度 → 进课从该类型首句未完成开始
// v1.8.1 改造：进书先只有「开始闯关」按钮 → 点了才展开类型选择 → 每张类型卡显示书级进度（百分比 + 闯到第几单元第几句）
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
const exe = process.env.JUXI_EXE || process.env.SHIYU_EXE || '';
const app = await electron.launch(exe ? { executablePath: exe, args: [`--user-data-dir=${profileDir}`] } : { executablePath: electronPath, args: [root, `--user-data-dir=${profileDir}`], cwd: root });
const page = await app.firstWindow();
page.on('console', (m) => { if (m.type() === 'error') logs.push(m.text()); });
page.on('pageerror', (e) => errors.push(e.message));
await page.waitForTimeout(1500);

const readState = () => page.evaluate(() => JSON.parse(window.juxi.store.load() || '{}'));
const shot = (name) => page.screenshot({ path: path.join(outDir, name), fullPage: true });
const flat = (s) => (s || '').replace(/\s+/g, ' ').trim();
/** 从书库打开第一本书，并点「开始闯关」展开类型选择（v1.8.1 流程） */
async function openBookAndStart(shotName) {
  await page.locator('.sidebar >> text=书库').first().click();
  await page.waitForTimeout(650);
  // v2.0.0：书库只放用户导入的书，书卡上直接点「开始闯关」进书页
  await page.locator('.book-card .btn:has-text("开始闯关")').first().click();
  await page.waitForTimeout(550);
  if (!(await page.locator('.bh-start').count())) throw new Error('书页没有「开始闯关」按钮');
  if (await page.locator('.book-choose').count()) throw new Error('还没点「开始闯关」就展开了类型选择');
  if (await page.locator('.book-unit').count()) throw new Error('还没点「开始闯关」就显示了单元列表');
  if (shotName) await shot(shotName);
  await page.locator('.bh-start').click();
  await page.waitForTimeout(450);
  if (!(await page.locator('.book-choose .mode-chooser').count())) throw new Error('点「开始闯关」后没有展开「选择闯关类型」');
}
/** 读某张类型卡上的进度块文案（按 data-testid） */
async function progOf(mode) {
  return flat(await page.locator(`.book-choose [data-testid="mode-progress-${mode}"]`).first().innerText().catch(() => ''));
}

// 1) 导入三句小书
await page.locator('[data-testid="nav-more"]').click(); await page.waitForTimeout(300); await page.locator('.sidebar >> text=导入书籍').first().click();
await page.waitForTimeout(500);
await page.locator('.seg-btn:has-text("粘贴单讲课程")').click();
await page.waitForTimeout(300);
await page.locator('input.txt').first().fill('闯关类型演练课');
await page.locator('textarea').first().fill(
  'There is a book on the desk. ||| 桌子上有一本书。\nHow are you today? ||| 你今天好吗？\nI like English very much. ||| 我非常喜欢英语。'
);
await page.locator('button:has-text("导入并开始学习")').click();
await page.waitForTimeout(1200);

// 2) 书库 → 打开书 → 只看到「开始闯关」；点了才展开类型选择；未选时确定禁用；每张卡都有进度块
await openBookAndStart('40a-book-start-idle.png');
const confirmBtn = page.locator('.book-choose .mode-confirm button');
if (!(await confirmBtn.isDisabled())) throw new Error('没选类型时确定按钮应禁用');
if (await page.locator('.book-unit').count()) throw new Error('还没选类型就显示了单元列表');
const progLoc = page.locator('.book-choose [data-testid^="mode-progress-"]');
const initCount = await progLoc.count();
const initProg = (await progLoc.allInnerTexts()).map(flat);
console.log('initial mode progress:', initProg.join(' | '));
// listen-en / listen-zh / recall / en2zh / zh2en / dictation / mix / all = 8 个
if (initCount < 8) throw new Error('类型卡片上的进度块不足 8 个：' + initCount);
for (const t of initProg) {
  if (!/%/.test(t) || !t.includes('还没开始')) throw new Error('未开始的类型进度文案不对：' + t);
}
await shot('40-book-choose-mode.png');

// 3) 选 默写 → 确定 → 显示单元列表（该类型 0/3），模式条带百分比
await page.locator('.mode-card-main:has-text("默写")').click();
await page.waitForTimeout(200);
if (await confirmBtn.isDisabled()) throw new Error('选了默写后确定按钮仍禁用');
const hintText = flat(await page.locator('.book-choose .mode-confirm-hint').innerText());
console.log('recall hint:', hintText);
if (!hintText.includes('默写') || !hintText.includes('0%')) throw new Error('选默写后提示不对：' + hintText);
await confirmBtn.click();
await page.waitForTimeout(600);
if ((await page.locator('.book-unit').count()) !== 1) throw new Error('确定后没有显示单元列表');
const barText = flat(await page.locator('.book-mode-bar').innerText());
console.log('recall mode bar:', barText);
if (!barText.includes('默写') || !barText.includes('0%')) throw new Error('默写模式条缺百分比：' + barText);
let listText = flat(await page.locator('.book-unit').first().innerText());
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

// 6) 回书库 → 打开书 → 开始闯关 → v1.8.1：默写卡的进度显示 33% + 已闯到 第 1 单元 · 第 1 句；听写两卡仍 0%
await openBookAndStart();
const pRecall = await progOf('recall');
const pListenEn0 = await progOf('listen-en');
const pListenZh0 = await progOf('listen-zh');
console.log('after recall 1/3 → mode progress:', JSON.stringify({ pRecall, pListenEn0, pListenZh0 }));
if (!pRecall.includes('33%') || !pRecall.includes('已闯到 第 1 单元') || !pRecall.includes('第 1 句') || !pRecall.includes('已通过 0 / 1 单元'))
  throw new Error('默写卡的书级进度不对：' + pRecall);
if (!pListenEn0.includes('0%') || !pListenEn0.includes('还没开始')) throw new Error('听写·选英文不应显示默写进度：' + pListenEn0);
if (!pListenZh0.includes('0%') || !pListenZh0.includes('还没开始')) throw new Error('听写·选中文不应显示默写进度：' + pListenZh0);
await shot('40b-book-choose-progress.png');

// 7) 换 听写·选英文 → 确定 → 单元列表仍显示 0/3，且不带默写进度
await page.locator('.mode-card-main:has-text("听写")').click();
await page.waitForTimeout(150);
await page.locator('.mode-sub:has-text("选英文原句")').click();
await page.waitForTimeout(150);
const pSel = await progOf('listen-en');
console.log('picked listen-en progress:', pSel);
if (!pSel.includes('0%')) throw new Error('选听写·选英文后进度块不对：' + pSel);
await page.locator('.mode-confirm button').click();
await page.waitForTimeout(600);
listText = flat(await page.locator('.book-unit').first().innerText());
console.log('listen-en list:', listText);
if (!listText.includes('0/3') || !listText.includes('听写·选英文')) throw new Error('听写·选英文列表初始进度不对');
if (listText.includes('已通过')) throw new Error('听写·选英文不应继承默写进度');

// 8) 点单元 → 进入听写·选英文，四选一题；选对第 1 句
await page.locator('.book-unit').first().click();
await page.waitForTimeout(900);
if (!(await page.locator('.ex-listen.listen-opts.is-en, .ex-listen .listen-opts.is-en').count())) throw new Error('听写·选英文没有渲染英文四选一');
await shot('42-listen-en.png');
const opts = page.locator('.listen-opts .opt-btn');
const optCount = await opts.count();
if (optCount !== 4) throw new Error('听写·选英文选项数不是 4：' + optCount);
let clicked = false;
for (let i = 0; i < optCount; i++) {
  const t = flat(await opts.nth(i).innerText());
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

// 9) 切回 默写：两张卡各自 33%；单元列表显示 1/3 且提示 继续第 2 句；点进去直接从第 2 句开始
await openBookAndStart();
const pR2 = await progOf('recall');
const pL2 = await progOf('listen-en');
console.log('after both 1/3 → mode progress:', JSON.stringify({ pR2, pL2 }));
if (!pR2.includes('33%') || !pR2.includes('已闯到 第 1 单元 · 第 1 句')) throw new Error('默写卡进度不对：' + pR2);
if (!pL2.includes('33%') || !pL2.includes('第 1 单元 · 第 1 句')) throw new Error('听写·选英文卡进度不对：' + pL2);
await page.locator('.mode-card-main:has-text("默写")').click();
await page.waitForTimeout(150);
const hintText2 = flat(await page.locator('.book-choose .mode-confirm-hint').innerText());
console.log('recall hint (has progress):', hintText2);
if (!hintText2.includes('已闯到 第 1 单元 · 第 1 句') || !hintText2.includes('33%') || !hintText2.includes('接着闯'))
  throw new Error('选默写后的提示没带进度：' + hintText2);
await page.locator('.mode-confirm button').click();
await page.waitForTimeout(600);
listText = flat(await page.locator('.book-unit').first().innerText());
console.log('recall list after:', listText);
if (!listText.includes('1/3') || !listText.includes('继续第 2 句')) throw new Error('切回默写未显示 1/3 或继续第 2 句');
const bar2 = flat(await page.locator('.book-mode-bar').innerText());
if (!bar2.includes('33%') || !bar2.includes('闯到 第 1 单元')) throw new Error('默写模式条进度不对：' + bar2);
await shot('43-book-units-recall-progress.png');
await page.locator('.book-unit').first().click();
await page.waitForTimeout(900);
promptZh = (await page.locator('.prompt-zh').first().innerText()).trim();
console.log('recall resume prompt:', promptZh);
if (promptZh !== '你今天好吗？') throw new Error('切回默写没有从第 2 句（该类型首句未完成）继续：' + promptZh);

// 10) 听写·选中文：题面是中文四选一
await openBookAndStart();
await page.locator('.mode-card-main:has-text("听写")').click();
await page.waitForTimeout(150);
await page.locator('.mode-sub:has-text("选中文意思")').click();
await page.locator('.mode-confirm button').click();
await page.waitForTimeout(500);
await page.locator('.book-unit').first().click();
await page.waitForTimeout(900);
if (!(await page.locator('.listen-opts.is-zh').count())) throw new Error('听写·选中文没有渲染中文四选一');
const zhOpts = (await page.locator('.listen-opts .opt-btn').allInnerTexts()).map(flat);
console.log('listen-zh options:', zhOpts.join(' | '));
if (!zhOpts.some((t) => t.includes('桌子上有一本书'))) throw new Error('听写·选中文选项缺少正确中文');
await shot('44-listen-zh.png');

// 11) v2.2.0 鹿鸣课程：课程页（八阶 78 课）→ 第 1 课 → 本课页 → 跳过单词 → 语法训练选「看中文写英文」→ 开始练
await page.locator('.sidebar >> text=课程').first().click();
await page.waitForTimeout(700);
const stages2 = await page.locator('.stage-card').count();
if (stages2 !== 8) throw new Error(`鹿鸣课程应显示八阶，实际 ${stages2}`);
const rows2 = await page.locator('.lesson-row').count();
if (rows2 !== 78) throw new Error(`鹿鸣课程应显示 78 课，实际 ${rows2}`);
await shot('45-courses-200.png');
await page.locator('.lesson-row[data-lesson="sy1l1"]').click();
await page.waitForTimeout(800);
await shot('45-lesson-200.png');
if (!(await page.locator('[data-testid="lesson-vocab"]').count())) throw new Error('本课页缺少第 1 段「本课单词」');
if (!(await page.locator('[data-testid="lesson-grammar"]').count())) throw new Error('本课页缺少第 2 段「语法训练」');
await page.locator('[data-testid="lesson-skip-vocab"]').click();
await page.waitForTimeout(450);
if (!(await page.locator('[data-testid="lesson-grammar"] .mode-chooser').count())) throw new Error('本课页语法训练缺少类型选择器');
await shot('45-lesson-mode-choose.png');
await page.locator('[data-testid="lesson-grammar"] .mode-card-main:has-text("看中文写英文")').click();
await page.waitForTimeout(200);
await page.locator('[data-testid="lesson-grammar"] .mode-confirm button').click();
await page.waitForTimeout(900);
if (!(await page.locator('.stage textarea.type-area').count())) throw new Error('看中文写英文没有出现默写作答框');
const promptZh2 = (await page.locator('.prompt-zh').first().innerText().catch(() => '')).trim();
const chipText = (await page.locator('.type-chip').first().innerText().catch(() => '')).trim();
console.log('lesson -> learn:', JSON.stringify({ chipText, promptZh2 }));
if (!promptZh2) throw new Error('看中文写英文没有显示中文题面');
if (chipText && !chipText.includes('看中文写英文')) throw new Error('看中文写英文题型标签不对：' + chipText);

await page.locator('.sidebar >> text=学习记录').first().click();
await page.waitForTimeout(700);
const recText = flat(await page.locator('.records-page').innerText());
if (!recText.includes('按闯关类型进度') || !recText.includes('默写')) throw new Error('学习记录页缺少按闯关类型进度');
await shot('46-records-modes.png');

console.log('page errors:', errors.length); errors.forEach((e) => console.log(' ', e));
console.log('console errors:', logs.length); logs.slice(0, 8).forEach((e) => console.log(' ', e));
await app.close();
process.exit(errors.length ? 1 : 0);
