// v1.7.0 端到端：品牌改名「词句」→ 背单词首页 → 词表 → 新词自评 → 今日完成 → 复习错题 → 拼写/看义选词 → 刷新持久化 → ZIP 备份含单词进度 → 生词本词库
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
const profileDir = path.join(outDir, 'electron-e2e-vocab-profile');
const backupFile = path.join(outDir, 'vocab-export-test.zip');
fs.mkdirSync(outDir, { recursive: true });
fs.rmSync(profileDir, { recursive: true, force: true });
try { fs.unlinkSync(backupFile); } catch {}

const errors = [];
const logs = [];
let app;
let page;
async function launch() {
  app = await electron.launch({ executablePath: electronPath, args: [root, `--user-data-dir=${profileDir}`], cwd: root });
  page = await app.firstWindow();
  page.on('console', (m) => { if (m.type() === 'error') logs.push(m.text()); });
  page.on('pageerror', (e) => errors.push(e.message));
  // v1.7.1：中途退出会弹确认框，测试统一按「确定」
  page.on('dialog', async (d) => { console.log('dialog:', d.message()); await d.accept(); });
  await page.waitForTimeout(1600);
}
async function restartAfterInject(state) {
  await page.evaluate(async (s) => { await window.juxi.store.save(JSON.stringify(s)); }, state);
  await page.waitForTimeout(250);
  await app.evaluate(({ app: ea }) => ea.exit(0)).catch(() => {});
  await new Promise((r) => setTimeout(r, 900));
  await launch();
}
await launch();
const shot = (name) => page.screenshot({ path: path.join(outDir, name), fullPage: true });
const readState = () => page.evaluate(async () => JSON.parse((await window.juxi.store.load()) || '{}'));
const norm = (s) => (s || '').replace(/\s+/g, ' ').trim();

// 1) 品牌改名
const tbName = norm(await page.locator('.tb-name').innerText());
const sideName = norm(await page.locator('.side-name').innerText());
console.log('brand:', tbName, '/', sideName, '/ title:', await page.title());
if (tbName !== '词句' || sideName !== '词句') throw new Error('品牌 UI 未改成「词句」');
if (!(await page.title()).startsWith('词句')) throw new Error('窗口标题未改成「词句」');

// 2) 背单词首页
await page.locator('.sidebar .nav-item:has-text("背单词")').first().click();
await page.waitForTimeout(700);
if (!(await page.locator('.vocab-hero').count())) throw new Error('没有进入背单词首页');
let hero = norm(await page.locator('.vocab-hero').innerText());
console.log('vocab hero:', hero.slice(0, 160));
if (!hero.includes('今天还有 10 个词要背')) throw new Error('默认今日计划不是 10 个新词：' + hero);
let startText = norm(await page.locator('[data-testid=vocab-start]').innerText());
if (!startText.includes('开始今日背词') || !startText.includes('10 词')) throw new Error('开始今日背词按钮文案不对：' + startText);
if ((await page.locator('.vdeck').count()) !== 4) throw new Error('词库卡片不是 4 个（3 内置 + 生词本）');
await shot('50-vocab-home.png');

// 3) 看词表 + 搜索
await page.locator('.vocab-head-actions button:has-text("看词表")').click();
await page.waitForTimeout(500);
const rowsAll = await page.locator('.vword-row').count();
console.log('deck a1 rows:', rowsAll);
if (rowsAll !== 56) throw new Error('入门必会 A1 词表数量不对：' + rowsAll);
if (!(await page.locator('.vword-row').first().innerText()).includes('afternoon')) throw new Error('词表第一个词不是 afternoon');
await shot('51-vocab-browse.png');
await page.locator('[data-testid=vocab-search]').fill('apple');
await page.waitForTimeout(250);
if ((await page.locator('.vword-row').count()) !== 1) throw new Error('词表搜索 apple 结果不是 1 条');
const appleRow = norm(await page.locator('.vword-row').first().innerText());
if (!appleRow.includes('苹果') || !appleRow.includes('An apple a day keeps the doctor away')) throw new Error('apple 词条缺少中文或例句：' + appleRow);
await page.locator('.vocab-head-actions button:has-text("返回背单词")').click();
await page.waitForTimeout(400);

// 4) 切到「日常交流 A2」并开始今日背词：新词卡 → 翻释义 → 认识
await page.locator('[data-testid=vocab-deck-core-a2]').click();
await page.waitForTimeout(300);
hero = norm(await page.locator('.vocab-hero').innerText());
if (!hero.includes('日常交流 · A2')) throw new Error('切换词库后 hero 未更新');
await page.locator('[data-testid=vocab-start]').click();
await page.waitForTimeout(700);
if (!(await page.locator('[data-testid=vocab-new-card]').count())) throw new Error('没有显示新词卡片');
let word = norm(await page.locator('.vcard-word').innerText());
if (word !== 'pen') throw new Error('A2 第一个新词不是 pen：' + word);
if (await page.locator('[data-testid=vocab-rate-2]').count()) throw new Error('未翻释义就显示了自评按钮');
await shot('52-vocab-new-card.png');
await page.locator('[data-testid=vocab-reveal]').click();
await page.waitForTimeout(350);
const revealedText = norm(await page.locator('[data-testid=vocab-new-card]').innerText());
if (!revealedText.includes('钢笔；笔')) throw new Error('翻释义后没有中文释义');
if (!revealedText.includes('Can I borrow your pen?')) throw new Error('翻释义后没有自动配例句');
await shot('53-vocab-revealed.png');
await page.locator('[data-testid=vocab-rate-2]').click();
await page.waitForTimeout(450);
let st = await readState();
const penP = st.wordProgress?.pen;
console.log('after pen rate:', JSON.stringify(penP), 'day:', JSON.stringify(st.stats?.daily?.[Object.keys(st.stats.daily)[0]]));
if (!penP || penP.stage !== 1 || penP.reps !== 1 || !(penP.due > Date.now() + 7 * 3600 * 1000)) throw new Error('pen 的记忆进度/下次复习时间不对');
if (st.settings.wordDailyNew !== 10) throw new Error('每日新词设置未保存');
word = norm(await page.locator('.vcard-word').innerText());
if (word !== 'people') throw new Error('评分后没有切到下一个新词 people：' + word);

// 5) 用键盘「空格翻释义 + 3 认识」推进剩余 9 个新词，直到完成卡片
for (let i = 0; i < 20; i++) {
  if (await page.locator('[data-testid=vocab-done]').count()) break;
  if (!(await page.locator('[data-testid=vocab-new-card]').count())) break;
  await page.keyboard.press('Space');
  await page.waitForTimeout(160);
  await page.keyboard.press('3');
  await page.waitForTimeout(260);
}
await page.waitForTimeout(500);
if (!(await page.locator('[data-testid=vocab-done]').count())) throw new Error('做完 10 个新词后没有显示完成卡片');
const doneText = norm(await page.locator('[data-testid=vocab-done]').innerText());
console.log('done card:', doneText.slice(0, 220));
if (!doneText.includes('10') || !doneText.includes('100%')) throw new Error('完成卡片统计不对：' + doneText);
await shot('54-vocab-done.png');
st = await readState();
const today = st.stats.daily[Object.keys(st.stats.daily).sort().pop()];
console.log('day word stats:', JSON.stringify(today));
if ((today.newWords || 0) !== 10 || (today.wordTotal || 0) !== 10 || (today.wordCorrect || 0) !== 10) throw new Error('当日背单词统计不对');
await page.locator('.vdone-actions button:has-text("返回背单词")').click();
await page.waitForTimeout(500);
hero = norm(await page.locator('.vocab-hero').innerText());
if (!hero.includes('今日新词额度已用完')) throw new Error('完成后 hero 未提示今日新词额度已用完：' + hero);
if (!(await page.locator('[data-testid=vocab-more-new]').count())) throw new Error('额度用完时应提供「再加 5 个新词」按钮');

// 6) 自由复习：第一题是看英文选中文（pen 阶段 1）→ 故意答错 → 反馈 + 进度重置
await page.locator('.vocab-hero-actions button:has-text("自由复习")').click();
await page.waitForTimeout(600);
if (!(await page.locator('[data-testid=vocab-quiz-card]').count())) throw new Error('自由复习没有显示复习题卡');
let quizText = norm(await page.locator('[data-testid=vocab-quiz-card]').innerText());
if (!quizText.includes('看英文，选中文意思') || !quizText.includes('pen')) throw new Error('复习第一题应为 pen 看英文选中文：' + quizText.slice(0, 80));
const opts = page.locator('[data-testid=vocab-options] .voption');
if ((await opts.count()) !== 4) throw new Error('四选一选项不是 4 个');
await shot('55-vocab-quiz.png');
// 选一个不是「钢笔；笔」的选项
let clickedWrong = false;
for (let i = 0; i < 4; i++) {
  const t = norm(await opts.nth(i).innerText());
  if (!t.includes('钢笔；笔')) { await opts.nth(i).click(); clickedWrong = true; break; }
}
if (!clickedWrong) throw new Error('找不到错误选项');
await page.waitForTimeout(500);
const fbBad = norm(await page.locator('[data-testid=vocab-feedback]').innerText());
if (!fbBad.includes('这次没答对') || !fbBad.includes('pen')) throw new Error('答错反馈不对：' + fbBad);
await shot('56-vocab-quiz-wrong.png');
st = await readState();
const penAfterWrong = st.wordProgress.pen;
if (penAfterWrong.stage !== 0 || penAfterWrong.lapses < 1 || penAfterWrong.wrong < 1) throw new Error('答错后 pen 未重置阶段/记录遗忘');
if (!(penAfterWrong.due > Date.now() + 8 * 60 * 1000 && penAfterWrong.due < Date.now() + 12 * 60 * 1000)) throw new Error('答错后 pen 下次复习不是约 10 分钟后');
await page.locator('[data-testid=vocab-next]').click();
await page.waitForTimeout(500);
quizText = norm(await page.locator('[data-testid=vocab-quiz-card]').innerText());
if (!quizText.includes('people') || !quizText.includes('看英文，选中文意思')) throw new Error('下一题不是 people 看英文选中文：' + quizText.slice(0, 80));
// 答对 people
const opts2 = page.locator('[data-testid=vocab-options] .voption');
for (let i = 0; i < 4; i++) {
  const t = norm(await opts2.nth(i).innerText());
  if (t.includes('人们；人')) { await opts2.nth(i).click(); break; }
}
await page.waitForTimeout(400);
if (!norm(await page.locator('[data-testid=vocab-feedback]').innerText()).includes('答对了')) throw new Error('people 答对反馈不对');
st = await readState();
if (st.wordProgress.people.stage !== 2) throw new Error('答对后 people 阶段未升到 2');
await page.keyboard.press('Escape');
await page.waitForTimeout(400);
if (!(await page.locator('.vocab-hero').count())) throw new Error('Esc 没有退出复习回到背单词首页');

// 6b) 今日新词额度已满时，点「再加 5 个新词」能把新词上限加 5 并立刻排出 5 个新词
await page.locator('[data-testid=vocab-more-new]').click();
await page.waitForTimeout(450);
st = await readState();
if (st.settings.wordDailyNew !== 15) throw new Error('再加 5 个新词后设置不是 15：' + st.settings.wordDailyNew);
hero = norm(await page.locator('.vocab-hero').innerText());
if (!hero.includes('今天还有 5 个词要背')) throw new Error('加额度后没有排出 5 个新词：' + hero.slice(0, 120));

// 7) 注入到期复习：bird 阶段4（拼写）、apple 阶段4（看义选词），重启验证持久化
let state = await readState();
const now = Date.now();
state.wordProgress = state.wordProgress || {};
state.wordProgress.bird = { stage: 4, due: now - 5000, reps: 4, lapses: 0, correct: 4, wrong: 0, lastAt: now - 86400000, firstAt: now - 4 * 86400000 };
state.wordProgress.apple = { stage: 4, due: now - 3000, reps: 4, lapses: 0, correct: 4, wrong: 0, lastAt: now - 86400000, firstAt: now - 4 * 86400000 };
await restartAfterInject(state);
await page.locator('.sidebar .nav-item:has-text("背单词")').first().click();
await page.waitForTimeout(700);
// 词库选择持久化在 localStorage，刷新后可能还在 A2；切回 A1
await page.locator('[data-testid=vocab-deck-core-a1]').click();
await page.waitForTimeout(300);
hero = norm(await page.locator('.vocab-hero').innerText());
if (!hero.includes('2 个到期复习')) throw new Error('刷新后到期复习未持久化：' + hero.slice(0, 120));
// 只做「只复习到期」的两词小组，这样回炉词正好排在整组末尾
await page.locator('.vocab-hero-actions button:has-text("只复习到期")').click();
await page.waitForTimeout(700);
// 第一题：bird 阶段 4 → 拼写
quizText = norm(await page.locator('[data-testid=vocab-quiz-card]').innerText());
console.log('injected review 1:', quizText.slice(0, 80));
if (!quizText.includes('鸟') || !(await page.locator('[data-testid=vocab-spell-input]').count())) throw new Error('bird 阶段 4 应出拼写题');
await shot('57-vocab-spell.png');
await page.locator('[data-testid=vocab-spell-input]').fill('brid');
await page.locator('[data-testid=vocab-spell-check]').click();
await page.waitForTimeout(500);
const fbSpell = norm(await page.locator('[data-testid=vocab-feedback]').innerText());
if (!fbSpell.includes('这次没答对') || !fbSpell.includes('bird')) throw new Error('拼写答错反馈不对：' + fbSpell);
// v1.7.1：拼写答错要给逐字比对
if (!(await page.locator('[data-testid=vocab-spell-diff]').count())) {
  console.log('DBG card html >>>', (await page.locator('[data-testid=vocab-quiz-card]').innerHTML()).slice(-800));
  throw new Error('拼写答错没有逐字比对块');
}
const diffText = norm(await page.locator('[data-testid=vocab-spell-diff]').innerText());
if (!diffText.includes('brid') || !diffText.includes('正确拼写')) throw new Error('逐字比对内容不对：' + diffText);
await shot('58-vocab-spell-wrong.png');
await page.locator('[data-testid=vocab-next]').click();
await page.waitForTimeout(500);
// 第二题：apple 阶段 4 → 看义选词
quizText = norm(await page.locator('[data-testid=vocab-quiz-card]').innerText());
console.log('injected review 2:', quizText.slice(0, 80));
if (!quizText.includes('看中文，选英文单词') || !quizText.includes('苹果')) throw new Error('apple 阶段 4 应出看义选词：' + quizText.slice(0, 80));
const opts3 = page.locator('[data-testid=vocab-options] .voption');
for (let i = 0; i < 4; i++) {
  const t = norm(await opts3.nth(i).innerText());
  if (t.includes('apple')) { await opts3.nth(i).click(); break; }
}
await page.waitForTimeout(450);
if (!norm(await page.locator('[data-testid=vocab-feedback]').innerText()).includes('答对了')) throw new Error('apple 看义选词答对反馈不对');
await page.locator('[data-testid=vocab-next]').click();
await page.waitForTimeout(500);

// 7b) v1.7.1：答错的 bird 应排到本组末尾回炉再考一遍
if (!(await page.locator('[data-testid=vocab-quiz-card]').count())) {
  console.log('DBG errors:', errors.join(' | '));
  console.log('DBG page:', norm(await page.locator('.page').innerText()).slice(0, 300));
  throw new Error('点下一词后既没有回炉卡也没有题目');
}
quizText = norm(await page.locator('[data-testid=vocab-quiz-card]').innerText());
console.log('retry card:', quizText.slice(0, 90));
if (!quizText.includes('回炉第 2 遍')) throw new Error('答错的词没有排到末尾回炉：' + quizText.slice(0, 90));
const opts4 = page.locator('[data-testid=vocab-options] .voption');
let pickedRetry = false;
for (let i = 0; i < 4; i++) {
  const t = norm(await opts4.nth(i).innerText());
  if (t.includes('鸟')) { await opts4.nth(i).click(); pickedRetry = true; break; }
}
if (!pickedRetry) throw new Error('回炉题找不到「鸟」选项');
await page.waitForTimeout(400);
await shot('58b-vocab-retry.png');
await page.locator('[data-testid=vocab-next]').click();
await page.waitForTimeout(500);
// 回炉也答完后应出完成卡，且统计不重复计词
const retryDone = norm(await page.locator('[data-testid=vocab-done]').innerText());
console.log('done after retry:', retryDone.slice(0, 160));
if (!retryDone.includes('2') || !retryDone.includes('回炉')) throw new Error('回炉完成卡没有统计说明：' + retryDone.slice(0, 160));
await page.locator('.vdone-actions button:has-text("返回背单词")').click();
await page.waitForTimeout(400);

// 7c) v1.7.1：词表里对已经进入复习的词提供「重新熟悉」，点了退回 10 分钟后复习
await page.locator('.vocab-head-actions button:has-text("看词表")').click();
await page.waitForTimeout(400);
await page.locator('[data-testid=vocab-search]').fill('apple');
await page.waitForTimeout(250);
if (!(await page.locator('[data-testid=vocab-refresh-apple]').count())) throw new Error('词表缺少「重新熟悉」按钮');
await page.locator('[data-testid=vocab-refresh-apple]').click();
await page.waitForTimeout(300);
st = await readState();
const appleReset = st.wordProgress.apple;
console.log('apple after refresh:', JSON.stringify(appleReset));
if (appleReset.stage !== 0 || !(appleReset.due > Date.now() + 8 * 60 * 1000)) throw new Error('点「重新熟悉」没有把词退回 10 分钟后复习');
await page.locator('[data-testid=vocab-search]').fill('');
await page.locator('.vocab-head-actions button:has-text("返回背单词")').click();
await page.waitForTimeout(400);

// 8) 生词本词库：手动往 state.words 加词，刷新后应出现在「我的生词本」并可学习
state = await readState();
state.words = state.words || {};
state.words.apple = { word: 'apple', phonetic: '/ˈæpl/', def: 'n. 苹果', at: now };
// v1.7.1：没补查释义的生词（def 为空）也要能背，且不能拿占位文案去当选项
state.words.harbour = { word: 'harbour', phonetic: '', def: '', at: now + 1 };
await restartAfterInject(state);
await page.locator('.sidebar .nav-item:has-text("背单词")').first().click();
await page.waitForTimeout(600);
await page.locator('[data-testid=vocab-deck-saved]').click();
await page.waitForTimeout(300);
const savedCardText = norm(await page.locator('[data-testid=vocab-deck-saved]').innerText());
if (!savedCardText.includes('2 词')) throw new Error('生词本词库没有显示 2 词：' + savedCardText);
// 无释义词的新词卡：翻面后给提示与跳转按钮，不给空释义
await page.locator('[data-testid=vocab-start]').click();
await page.waitForTimeout(700);
if (!(await page.locator('[data-testid=vocab-new-card]').count())) throw new Error('生词本无释义词没有出卡');
if (!norm(await page.locator('.vcard-word').innerText()).includes('harbour')) throw new Error('生词本第一个词不是最新的 harbour');
await page.keyboard.press('Space');
await page.waitForTimeout(300);
if (!(await page.locator('.vcard-nozh').count())) throw new Error('无释义词翻面后没有给补查提示');
await shot('61-vocab-nozh.png');
await page.keyboard.press('3');
await page.waitForTimeout(400);
await page.keyboard.press('Escape');
await page.waitForTimeout(400);

// 8b) 记录页、统计页、设置页的背单词集成
await page.locator('.sidebar >> text=学习记录').click();
await page.waitForTimeout(500);
const recordsText = norm(await page.locator('.page').innerText());
if (!recordsText.includes('背单词进度')) throw new Error('学习记录页缺少背单词进度分区');
await page.screenshot({ path: path.join(outDir, '59-records-vocab.png') });
await page.locator('.sidebar >> text=学习统计').click();
await page.waitForTimeout(500);
const statsText = norm(await page.locator('.page').innerText());
if (!statsText.includes('背单词累计') || !statsText.includes('学过单词')) throw new Error('学习统计页缺少背单词累计');
await page.screenshot({ path: path.join(outDir, '60-stats-vocab.png') });

// 9) ZIP 导出：包含 wordProgress、words.csv 记忆阶段、学习报告背单词章节
await page.locator('.sidebar >> text=设置').first().click();
await page.waitForTimeout(700);
// v1.7.1：设置页补上「每日复习上限」
const setText = norm(await page.locator('.page').innerText());
if (!setText.includes('每日复习上限')) throw new Error('设置页缺少「每日复习上限」');
await page.locator('.set-row:has(.set-label:text-is("每日复习上限")) button:text-is("20 词")').click();
await page.waitForTimeout(300);
st = await readState();
if (st.settings.wordDailyReview !== 20) throw new Error('每日复习上限没有保存：' + st.settings.wordDailyReview);
await app.evaluate(({ dialog }, file) => {
  dialog.showSaveDialog = async () => ({ canceled: false, filePath: file });
}, backupFile);
await page.locator('button:has-text("导出全部数据")').click();
let waited = 0;
while (!fs.existsSync(backupFile) && waited < 10000) { await page.waitForTimeout(250); waited += 250; }
await page.waitForTimeout(400);
if (!fs.existsSync(backupFile)) throw new Error('导出未生成 ZIP');
const zip = await JSZip.loadAsync(fs.readFileSync(backupFile));
const manifest = JSON.parse(await zip.file('manifest.json').async('string'));
const stateWrap = JSON.parse(await zip.file('state.json').async('string'));
const wordsCsv = await zip.file('data/words.csv').async('string');
const studyMd = await zip.file('report/学习报告.md').async('string');
console.log('manifest:', JSON.stringify({ appVersion: manifest.appVersion, version: manifest.version, wordProgress: manifest.summary.wordProgress, wordMastered: manifest.summary.wordMastered }));
if (manifest.appVersion !== '1.7.1' || manifest.version !== 5) throw new Error('备份版本号未升到 1.7.0 / v5');
if (manifest.summary.wordProgress < 12) throw new Error('备份 summary 未包含单词进度统计');
if (!stateWrap.state.wordProgress || !stateWrap.state.wordProgress.pen || !stateWrap.state.wordProgress.bird) throw new Error('ZIP state.json 未包含 wordProgress');
if (!wordsCsv.includes('记忆阶段') || !wordsCsv.includes('apple') || !wordsCsv.includes('bird')) throw new Error('words.csv 未包含单词记忆阶段或 learned 单词');
if (!studyMd.includes('# 词句 · 学习报告') || !studyMd.includes('## 背单词进度')) throw new Error('学习报告缺少品牌或背单词章节');

// 10) 运行期无报错（忽略离线 TTS/网络类失败日志）
if (errors.length) throw new Error('运行期 JS 报错：' + errors.join(' | '));
const realErrors = logs.filter((x) => !/tts|audio|Failed to fetch|net::ERR|dictionaryapi|youdao/i.test(x));
if (realErrors.length) throw new Error('控制台报错：' + realErrors.join(' | '));

console.log('VOCAB E2E ALL PASS');
await app.close();
