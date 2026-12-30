/**
 * 冒烟自检脚本：启动已构建的 Electron 应用，遍历主要页面并截图，收集控制台报错。
 * 用法：node scripts/smoke.mjs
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
fs.mkdirSync(outDir, { recursive: true });

const errors = [];
const logs = [];

const app = await electron.launch({
  executablePath: electronPath,
  args: [root],
  cwd: root,
  env: { ...process.env, ELECTRON_ENABLE_LOGGING: '1' }
});

app.on('window', (p) => {
  p.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') logs.push(`[console.${m.type()}] ${m.text()}`);
  });
  p.on('pageerror', (e) => errors.push(`[pageerror] ${e.message}`));
});

const page = await app.firstWindow();
await page.waitForLoadState('domcontentloaded');
await page.waitForTimeout(1800);
await page.screenshot({ path: path.join(outDir, '01-dashboard.png') });

const navTexts = await page.evaluate(() =>
  Array.from(document.querySelectorAll('.sidebar a, .sidebar button, nav a, nav button')).map((el) => (el.textContent || '').trim().replace(/\s+/g, ' ')).filter(Boolean)
);
console.log('NAV:', JSON.stringify(navTexts));

// 遍历侧栏导航
const items = ['课程', '书库', '复习', '语法库', '音标', '资源', '导入', '统计', '生词本', '设置'];
let idx = 2;
for (const label of items) {
  const loc = page.locator(`.sidebar >> text=${label}`).first();
  if (!(await loc.count())) { console.log('missing nav:', label); continue; }
  await loc.click();
  await page.waitForTimeout(900);
  const f = path.join(outDir, `${String(idx).padStart(2, '0')}-${label}.png`);
  await page.screenshot({ path: f });
  console.log('shot', label);
  idx++;
}

// v1.1.0：书籍导入 → 书库 → 书目 → 单元五玩法 → 英译中回译
try {
  await page.locator('.sidebar >> text=导入').first().click();
  await page.waitForTimeout(600);
  await page.locator('button:has-text("填入示例书")').click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(outDir, `${idx}-书籍导入预览.png`) });
  idx++;
  await page.locator('button:has-text("导入书库")').click();
  await page.waitForTimeout(900);
  await page.screenshot({ path: path.join(outDir, `${idx}-书目详情.png`) });
  idx++;
  await page.locator('.book-unit').first().click();
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(outDir, `${idx}-书单元页.png`) });
  idx++;
  await page.locator('button:has-text("英译中回译")').click();
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(outDir, `${idx}-英译中回译.png`) });
  idx++;
  await page.locator('.sidebar >> text=书库').first().click();
  await page.waitForTimeout(500);
  await page.locator('.book-card button:has-text("打开书")').first().click();
  await page.waitForTimeout(500);
  await page.locator('.book-unit').first().click();
  await page.waitForTimeout(500);
  await page.locator('button:has-text("混合挑战")').first().click();
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(outDir, `${idx}-混合挑战.png`) });
  console.log('book flow ok');
} catch (e) {
  errors.push(`[book-flow] ${e.message}`);
}

console.log('ERRORS:', errors.length);
errors.forEach((e) => console.log(' ', e));
console.log('LOGS:', logs.length);
logs.slice(0, 30).forEach((e) => console.log(' ', e));

await app.close();
process.exit(errors.length ? 1 : 0);