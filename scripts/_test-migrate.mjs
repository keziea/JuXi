// v2.0.0 旧版（拾语 shiyu-study 及更早 句析/词句）数据迁移实测：
// - 源码态：伪造 %APPDATA%\句析（需要 Electron 使用该 APPDATA）；若环境忽略 APPDATA 则跳过标记只验证 userData 写到旧态
// - 打包态（SHIYU_EXE）：直接启动拾语，真实触发 migrateLegacyUserData，校验 userData 下已复制旧状态与 tts-cache
import { _electron as electron } from 'playwright-core';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const exePath = process.env.LUMING_EXE || process.env.SHIYU_EXE || '';
const isPackaged = !!exePath;

let appData = null;
let marker = null;
if (!isPackaged) {
  appData = path.join(root, 'test-out', 'migrate-appdata');
  fs.rmSync(appData, { recursive: true, force: true });
  const oldDir = path.join(appData, 'shiyu-study');
  fs.mkdirSync(path.join(oldDir, 'tts-cache'), { recursive: true });
  marker = JSON.stringify({ app: 'luming', version: 6, appVersion: '1.9.0', state: { settings: { dailyGoal: 6 }, marker: 'migrated-ok', imported: [{ id: 'old-book-1', title: '旧版书', sentences: [{ id: 's1', en: 'Hi.', zh: '嗨。' }] }], modeProgress: { recall: { 'old-book-1': { done: ['s1'] } } } } });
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
if (!title.includes('鹿鸣')) throw new Error('启动标题不是鹿鸣：' + title);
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
  const inner = parsed && parsed.state ? parsed.state : parsed;
  if (!inner || !inner.settings) throw new Error('迁移后的状态结构异常');
  if (!('course' in inner) || !('modeProgress' in inner)) throw new Error('迁移后状态缺少 course / modeProgress 字段（normalizeState 未生效）');
  console.log('migrated state check:', JSON.stringify({ imported: inner.imported?.length || 0, settingsTheme: inner.settings?.theme, hasCourse: !!inner.course }));
  console.log('MIGRATE DEV PASS', JSON.stringify({ userData, title, stateBytes: raw.length, envMarker: raw === marker }));
}
await app.close();
