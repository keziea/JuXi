// 在线发音人探针：逐个点「有道真人 / 百度整句」的试听，看本次音源是哪一层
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
const profileDir = path.join(outDir, 'electron-e2e-online-profile');
fs.rmSync(profileDir, { recursive: true, force: true });
const EXE = process.env.JUXI_EXE || '';
const app = EXE
  ? await electron.launch({ executablePath: EXE, args: [`--user-data-dir=${profileDir}`] })
  : await electron.launch({ executablePath: electronPath, args: [root, `--user-data-dir=${profileDir}`], cwd: root });
const page = await app.firstWindow();
const errors = [];
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
await page.waitForTimeout(1800);
await page.locator('.sidebar >> text=设置').first().click();
await page.waitForTimeout(1800);
const tiles = page.locator('.voice-pick .voice-tile');
const n = await tiles.count();
console.log('tiles:', n);
for (let i = 0; i < n; i++) {
  const top = (await tiles.nth(i).locator('.vt-top').innerText()).replace(/\s+/g, ' ');
  if (!/在线|有道|百度/.test(top)) continue;
  await tiles.nth(i).locator('button:has-text("试听")').click();
  let src = '';
  for (let k = 0; k < 14; k++) {
    await page.waitForTimeout(500);
    src = await page.locator('.src-now').innerText().catch(() => '');
    if (src) break;
  }
  console.log(`[${i}] ${top} -> ${src || '(no source shown in 7s)'}`);
}
console.log('errors:', errors.length);
errors.slice(0, 10).forEach((e) => console.log('  ', e));
await app.close();
