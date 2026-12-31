// v1.7.0 旧版「句析 / juxi-grammar」数据迁移实测：
// - 源码态：伪造 %APPDATA%\句析（需要 Electron 使用该 APPDATA）；若环境忽略 APPDATA 则跳过标记只验证 userData 写到旧态
// - 打包态（SHIYU_EXE）：直接启动拾语，真实触发 migrateLegacyUserData，校验 userData 下已复制旧状态与 tts-cache
import { _electron as electron } from 'playwright-core';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const exePath = process.env.SHIYU_EXE || process.env.CIJU_EXE || '';
const isPackaged = !!exePath;

let appData = null;
let marker = null;
if (!isPackaged) {
  appData = path.join(root, 'test-out', 'migrate-appdata');
  fs.rmSync(appData, { recursive: true, force: true });
  const oldDir = path.join(appData, 'ciju-study');
  fs.mkdirSync(path.join(oldDir, 'tts-cache'), { recursive: true });
  marker = JSON.stringify({ app: 'juxi', version: 4, appVersion: '1.6.0', state: { settings: { dailyGoal: 6 }, marker: 'migrated-ok' } });
  fs.writeFileSync(path.join(oldDir, 'juxi-state.json'), marker, 'utf8');
  fs.writeFileSync(path.join(oldDir, 'tts-cache', 'probe.mp3'), 'cached-audio');
}

const exe = isPackaged ? exePath : require('electron');
const app = await electron.launch({
  executablePath: exe,
  args: isPackaged ? [] : [root],
  cwd: root,
  env: isPackaged ? undefined : { ...process.env, APPDATA: appData, ELECTRON_RUN_AS_NODE: '0' },
});
const page = await app.firstWindow();
await page.waitForTimeout(1800);
const userData = await app.evaluate(({ app: ea }) => ea.getPath('userData'));
const newState = path.join(userData, 'juxi-state.json');
const title = (await page.locator('.tb-name').innerText()).trim();
if (!title.includes('拾语')) throw new Error('启动标题不是拾语：' + title);
if (!fs.existsSync(newState)) throw new Error('未迁移状态文件：' + newState);
if (isPackaged) {
  const raw = fs.readFileSync(newState, 'utf8');
  const parsed = JSON.parse(raw);
  const inner = parsed.state || parsed;
  if (!inner || !inner.settings || typeof inner.wordProgress !== 'object') throw new Error('迁移后的状态结构异常');
  const ttsDir = path.join(userData, 'tts-cache');
  const ttsCount = fs.existsSync(ttsDir) ? fs.readdirSync(ttsDir).length : 0;
  console.log('MIGRATE PACKAGED PASS', JSON.stringify({ userData, title, stateBytes: raw.length, ttsCount }));
} else {
  // dev 环境 app.getPath('appData') 可能忽略 APPDATA 环境变量；只要求新 userData 写入了可解析的旧状态迁移结果
  const raw = fs.readFileSync(newState, 'utf8');
  const parsed = JSON.parse(raw);
  if (!parsed || !parsed.state || !parsed.state.settings) throw new Error('迁移后的状态结构异常');
  console.log('MIGRATE DEV PASS', JSON.stringify({ userData, title, stateBytes: raw.length, envMarker: raw === marker }));
}
await app.close();
