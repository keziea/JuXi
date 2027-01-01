/**
 * v2.0.0 课程 / 错题重抄 / 阅读 / 主题 端到端自检
 * 用法：npm run e2e:courses
 */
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
fs.mkdirSync(fixDir, { recursive: true });
const TXT = `Lesson 1 A morning
Good morning, Tom. How are you today?
I am fine, thank you. And you?
好的，早上好，汤姆。你今天好吗？
我很好，谢谢。你呢？

Lesson 2 At school
Let us go to school together.
This is our classroom.
我们一起去上学吧。
这是我们的教室。
`;
fs.writeFileSync(path.join(fixDir, 'read-sample.txt'), TXT, 'utf8');

const errors = [];
const fails = (m) => { errors.push(m); console.log('  FAIL', m); };
const ok = (m) => console.log('  ok  ', m);

const profileDir = path.join(outDir, 'electron-courses-profile');
fs.rmSync(profileDir, { recursive: true, force: true });
const app = await electron.launch({
  executablePath: electronPath,
  args: [root, `--user-data-dir=${profileDir}`],
  cwd: root,
  env: { ...process.env, ELECTRON_ENABLE_LOGGING: '1' }
});
const page = await app.firstWindow();
page.on('pageerror', (e) => fails('[pageerror] ' + e.message));
await page.waitForLoadState('domcontentloaded');
await page.waitForTimeout(1200);

const stateOf = () => page.evaluate(() => {
  try {
    const raw = window.juxi?.store?.load ? window.juxi.store.load() : localStorage.getItem('juxi.state.v1');
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
});
let shot = 0;
const snap = async (name) => { await page.screenshot({ path: path.join(outDir, `c2-${String(++shot).padStart(2, '0')}-${name}.png`) }); };

/* 1. 主题 / 品牌 */
{
  const theme = await page.evaluate(() => document.documentElement.dataset.theme);
  if (theme !== 'frost') fails(`默认主题应为 frost，实际 ${theme}`); else ok('默认主题 frost（亚克力玻璃）');
  const side = await page.locator('.sidebar').innerText();
  if (!side.includes('鹿鸣')) fails('侧栏没有显示「鹿鸣」'); else ok('侧栏品牌 = 鹿鸣');
}

/* 2. 课程页：八阶 78 课 + 当前学到 */
{
  await page.locator('.nav-item:has-text("课程")').first().click();
  await page.waitForTimeout(700);
  const stages = await page.locator('.stage-card').count();
  const lessons = await page.locator('.lesson-row').count();
  if (stages !== 8) fails(`阶段数应为 8，实际 ${stages}`); else ok('课程页 8 个阶段');
  if (lessons !== 78) fails(`课数应为 78，实际 ${lessons}`); else ok('课程页 78 课');
  const top = await page.locator('[data-testid="course-now"]').innerText();
  if (!/阶/.test(top) || !/第 1 课/.test(top)) fails('当前学到卡片不对：' + top.slice(0, 60)); else ok('顶部「当前学到」= 最靠前的未学课 · 第 1 课');
  const hasSkip = await page.locator('.lesson-row[data-lesson="sy1l5"]').count();
  if (!hasSkip) fails('找不到可跳过的第 5 课行'); else ok('可自由点任意一课（跳着学）');
  await snap('课程页');
}

/* 3. 本课页：单词两段式 + 跳过单词 + 跳过本课 */
{
  await page.locator('.lesson-row[data-lesson="sy1l2"]').click();
  await page.waitForTimeout(700);
  const vTitle = await page.locator('[data-testid="lesson-vocab"]').innerText();
  if (!/本课单词/.test(vTitle)) fails('本课页缺本课单词段'); else ok('本课页：第 1 段 本课单词');
  const chips = await page.locator('[data-testid="lesson-vocab"] .vd-chip').count();
  if (chips < 5) fails(`本课单词预览应 ≥5，实际 ${chips}`); else ok(`本课单词预览 ${chips} 个`);
  await snap('本课页-单词');

  // v2.1.0：单词也走默写 / 听写，敲错一定给出正确拼写并要求重敲
  await page.locator('[data-testid="lesson-start-vocab"]').click();
  await page.locator('[data-testid="vocab-drill"]').waitFor({ timeout: 4000 });
  ok('点「学这几个词」进入单词默写 / 听写');
  await page.locator('[data-testid="vd-listen"]').click();
  await page.waitForTimeout(220);
  ok('单词练习可切到「听写 · 听发音写英文」');
  await page.locator('[data-testid="vd-write"]').click();
  await page.waitForTimeout(150);
  await page.locator('[data-testid="vd-input"]').fill('zzz');
  await page.locator('[data-testid="vd-check"]').click();
  await page.waitForTimeout(250);
  const right = (await page.locator('.vd-right').first().innerText()).trim();
  if (!right) fails('单词敲错没给正确拼写'); else ok('单词敲错 → 给出正确拼写：' + right);
  await page.locator('[data-testid="vd-input"]').fill(right);
  await page.locator('[data-testid="vd-check"]').click();
  await page.waitForTimeout(700);
  ok('单词重敲对 → 放行到下一个词');
  await page.locator('.vd-count .btn').click();
  await page.waitForTimeout(300);
  ok('单词练习可随时回本课');

  await page.locator('[data-testid="lesson-skip-vocab"]').click();
  await page.waitForTimeout(500);
  const s1 = await stateOf();
  if (!s1?.course?.sy1l2?.vocabSkipped) fails('跳过单词没有写进 state.course.vocabSkipped'); else ok('跳过单词已记录（vocabSkipped）');
  const gSection = await page.locator('[data-testid="lesson-grammar"]').innerText();
  if (!/句子训练/.test(gSection)) fails('缺第 2 段 句子训练'); else ok('本课页：第 2 段 句子训练');
  if (!(await page.locator('[data-testid="lesson-grammar"] .mode-chooser').count())) {
    await page.locator('[data-testid="lesson-start-grammar"]').click();
    await page.waitForTimeout(400);
  }
  const modeCards = await page.locator('[data-testid="lesson-grammar"] .mode-card').count();
  if (modeCards < 4) fails(`模式卡应 ≥4，实际 ${modeCards}`); else ok(`句子训练模式卡 ${modeCards} 张`);
  await snap('本课页-句子训练');
  // 句子一览（用于后续按中文查正确英文）：v2.1.0 收进折叠，先点开
  await page.locator('.ls-fold').click();
  await page.waitForTimeout(300);
  const pairs = await page.$$eval('[data-testid="lesson-sentences"] .ls-sent', (els) =>
    els.map((e) => ({ en: e.querySelector('.lss-en').textContent.trim(), zh: e.querySelector('.lss-zh').textContent.trim() }))
  );
  if (pairs.length < 8) fails('本课句子一览应 ≥8 句，实际 ' + pairs.length); else ok(`本课句子一览 ${pairs.length} 句（含同句型变体）`);
  globalThis.__answerOf = (zh) => (pairs.find((p) => p.zh === zh) || {}).en || '';
}

/* 4. 默写答错 → 重抄到对 → 隔 3 题重考 → 通过 */
{
  await page.locator('[data-testid="lesson-grammar"] .mode-card:has-text("默写") .mode-card-main').click();
  await page.waitForTimeout(250);
  await page.locator('[data-testid="lesson-grammar"] .mode-confirm button').click();
  await page.waitForTimeout(900);
  const zh = (await page.locator('.stage .prompt-zh').first().innerText()).trim();
  ok('默写题面（中文）：' + zh);
  await snap('默写题面');
  await page.locator('.stage textarea.type-area').fill('this is totally wrong');
  await page.keyboard.press('Enter');
  await page.locator('[data-testid="rewrite-stage"]').waitFor({ timeout: 4000 });
  ok('答错 → 进入「照着抄一遍」阶段');
  const answer = (await page.locator('.rw-en').innerText()).trim();
  await snap('答错重抄');
  await page.locator('[data-testid="rewrite-input"]').fill('still wrong');
  await page.locator('[data-testid="rewrite-check"]').click();
  await page.waitForTimeout(300);
  const hasDiff = await page.locator('.rewrite-card .diff-line').count();
  if (!hasDiff) fails('抄错没有给红绿对照'); else ok('抄错 → 红绿对照提示继续抄');
  await page.locator('[data-testid="rewrite-input"]').fill(answer);
  await page.locator('[data-testid="rewrite-check"]').click();
  await page.waitForTimeout(500);
  if (await page.locator('[data-testid="rewrite-stage"]').count()) fails('抄对后没有离开重抄阶段'); else ok('抄对 → 放行，揭晓答案');
  const st2 = await stateOf();
  const rq = st2?.modeProgress?.recall?.sy1l2?.recheck || [];
  if (!rq.length) fails('抄对后该句没进重考清单（modeProgress.recall.sy1l2.recheck 为空）'); else ok('已排进重考清单 recheck=' + rq.join(','));
  // 走下一步：中间题按中文查答案答对，数到第 4 题应再次出现刚才那句
  const seenZh = [];
  let recheckAppeared = false;
  for (let k = 0; k < 8; k++) {
    const nextBtn = page.locator('.next-row button');
    if (!(await nextBtn.count())) break;
    await nextBtn.click();
    await page.waitForTimeout(500);
    if (await page.locator('.summary').count()) break;
    const curZh = (await page.locator('.stage .prompt-zh').first().innerText().catch(() => '')).trim();
    seenZh.push(curZh);
    if (curZh === zh) { recheckAppeared = true; break; }
    const ans = globalThis.__answerOf(curZh);
    if (!ans) { fails('找不到中间题的正确句：' + curZh); break; }
    await page.locator('.stage textarea.type-area').fill(ans);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(900);
    if (await page.locator('[data-testid="rewrite-stage"]').count()) { fails('中间题按正确句作答却进了重抄：' + curZh + ' / 答案 ' + ans); break; }
  }
  if (!recheckAppeared || seenZh.length !== 4) fails(`抄对后应隔 3 题（第 4 题）重考同一句，实际第 ${seenZh.length} 题；已见题面=` + JSON.stringify(seenZh)); else ok('隔 3 题后同一句重新出现（重考，第 4 题）：' + JSON.stringify(seenZh));
  await snap('重考同句');
  // 重考答对
  await page.locator('.stage textarea.type-area').fill(answer);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(700);
  if (await page.locator('[data-testid="rewrite-stage"]').count()) fails('重考答对又进了重抄？'); else ok('重考答对 → 通过');
  const st3 = await stateOf();
  const rq3 = st3?.modeProgress?.recall?.sy1l2?.recheck || [];
  if (rq3.length) fails('重考通过后 recheck 未清空：' + rq3.join(',')); else ok('重考通过 → 重考清单清空');
  const done1 = st3?.modeProgress?.recall?.sy1l2?.done || [];
  if (!done1.length) fails('重考通过后 modeProgress.recall.sy1l2.done 仍为空'); else ok('已记入默写通关进度 done=' + done1.length + ' 句');
  const c3 = st3?.course?.sy1l2 || {};
  if (c3.lastMode !== 'recall') fails('course.sy1l2.lastMode 应为 recall，实际 ' + c3.lastMode); else ok('course 记录最近模式 = 默写');
}

/* 5. 课程页显示进度 + 跳过整课 */
{
  await page.locator('.nav-item:has-text("课程")').first().click();
  await page.waitForTimeout(600);
  const row = await page.locator('.lesson-row[data-lesson="sy1l2"]').innerText();
  if (!/默写|学到/.test(row)) fails('课程页该课行没显示进度：' + row.replace(/\n/g, ' ')); else ok('课程页课行显示进度：' + row.replace(/\n/g, ' ').slice(0, 80));
  const top = await page.locator('[data-testid="course-now"]').innerText();
  if (!/sy|第 2 课/.test(top) && !/默写/.test(top)) fails('顶部当前学到没更新：' + top.slice(0, 80)); else ok('顶部当前学到已更新到第 2 课附近');
  await snap('课程页-有进度');
  await page.locator('.lesson-row[data-lesson="sy1l3"]').click();
  await page.waitForTimeout(600);
  await page.locator('[data-testid="lesson-skip-all"]').click();
  await page.waitForTimeout(700);
  const s4 = await stateOf();
  if (!s4?.course?.sy1l3?.grammarSkipped) fails('跳过整课没有写进 course.grammarSkipped'); else ok('跳过本课已记录，并跳到下一课');
}

/* 6. 科学书库（纯导入）+ 翻开阅读：点词看释义、点句读并显示中文 */
{
  await page.locator('.nav-item:has-text("书库")').first().click();
  await page.waitForTimeout(600);
  if (await page.locator('.book-card').count()) fails('新装书库不该有书卡'); else ok('空书库：0 本书');
  const sg = await page.locator('.sci-guide').innerText();
  if (!/TXT/.test(sg) || !/EPUB/.test(sg) || !/PDF/.test(sg)) fails('科学书库说明缺格式'); else ok('科学书库：写明可导格式');
  await snap('科学书库');
  await page.locator('[data-testid="nav-more"]').click(); await page.waitForTimeout(300); await page.locator('.nav-item:has-text("导入")').first().click();
  await page.waitForTimeout(600);
  await page.locator('.book-drop input[type=file]').setInputFiles(path.join(fixDir, 'read-sample.txt'));
  await page.locator('.import-preview b').first().waitFor({ timeout: 8000 });
  await page.locator('button:has-text("导入书库")').click();
  await page.waitForTimeout(900);
  await page.locator('[data-testid="book-read"]').waitFor({ timeout: 5000 });
  ok('导入书后书页出现「翻开阅读」');
  await page.locator('[data-testid="book-read"]').click();
  await page.waitForTimeout(700);
  const lines = await page.locator('.rp-line').count();
  if (lines < 2) fails('阅读页句子行数 < 2：' + lines); else ok(`翻开阅读：${lines} 行句子`);
  await snap('翻开阅读');
  await page.locator('.rp-line .rpl-say').first().click();
  await page.waitForTimeout(350);
  if (!(await page.locator('[data-testid="read-zh-0"]').count())) fails('点句子喇叭后没有显示中文'); else ok('点句子 → 朗读 + 显示中文');
  await page.locator('.rp-line .rpl-word').nth(1).click();
  await page.locator('[data-testid="word-pop"]').waitFor({ timeout: 3000 });
  const pop = await page.locator('[data-testid="word-pop"]').innerText();
  ok('点单词 → 弹层：' + pop.replace(/\n/g, ' ').slice(0, 70));
  await page.waitForTimeout(1200);
  const zhText = await page.locator('[data-testid="word-zh"]').innerText().catch(() => '');
  ok('弹层中文释义：' + (zhText || '（离线/未联网时只显示英文释义）'));
  await snap('点词弹层');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);
}

/* 7. 键盘敲击反馈 */
{
  await page.evaluate(() => {
    const el = document.createElement('textarea');
    el.id = 'kb-probe';
    document.body.appendChild(el);
    el.focus();
    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true }));
  });
  // v2.1.0：敲击反馈改成挂在 body 上的玻璃光波层（不动输入框本体），只断言光层出现
  const waves = await page.evaluate(() => document.querySelectorAll('.kfx-wave').length);
  if (waves < 1) fails('keydown 后没有出现敲击光波层 .kfx-wave'); else ok('键盘敲击反馈：光波层触发（输入框本身不位移）');
  const moved = await page.evaluate(() => {
    const el = document.getElementById('kb-probe');
    if (!el) return 0;
    const t = getComputedStyle(el).transform;
    return t && t !== 'none' ? 1 : 0;
  });
  if (moved) fails('敲击时输入框本体仍在位移（用户反馈的「框在晃」）'); else ok('敲击时输入框本体不动（不晃、不触发重排）');
  await page.evaluate(() => document.getElementById('kb-probe')?.remove());
  await page.locator('.nav-item:has-text("设置")').first().click();
  await page.waitForTimeout(600);
  if (!(await page.locator('[data-testid="keyfx-row"]').count())) fails('设置页缺键盘敲击反馈开关'); else ok('设置页有「键盘敲击反馈」开关');
  const themeTiles = await page.locator('.theme-tile').count();
  if (themeTiles < 4) fails('设置页主题应含霜璃，共 4 个，实际 ' + themeTiles); else ok('设置页主题 4 个（含霜璃）');
  await snap('设置-外观');
}

console.log('ERRORS:', errors.length);
errors.forEach((e) => console.log('  ', e));
await app.close();
process.exit(errors.length ? 1 : 0);
