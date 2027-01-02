const { app, BrowserWindow, ipcMain, shell, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');
const crypto = require('crypto');
const dbm = require('./db.cjs');

const isDev = process.argv.includes('--dev');
let win = null;

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (win) {
      if (win.isMinimized()) win.restore();
      win.focus();
    }
  });
}

function sendWinState() {
  if (win && !win.isDestroyed()) {
    win.webContents.send('win:state', { maximized: win.isMaximized() });
  }
}

function createWindow() {
  win = new BrowserWindow({
    width: 1360,
    height: 880,
    minWidth: 1120,
    minHeight: 720,
    frame: false,
    show: false,
    backgroundColor: '#F6F4EF',
    title: '鹿鸣',
    icon: (() => {
      const cands = [
        path.join(__dirname, '..', 'dist', 'icon.png'),
        path.join(__dirname, '..', 'public', 'icon.png'),
        path.join(__dirname, '..', 'build', 'icon.png')
      ];
      return cands.find((p) => fs.existsSync(p)) || cands[0];
    })(),
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      spellcheck: false,
      backgroundThrottling: false
    }
  });

  win.once('ready-to-show', () => {
    win.show();
    sendWinState();
  });

  win.on('maximize', sendWinState);
  win.on('unmaximize', sendWinState);
  win.on('enter-full-screen', sendWinState);
  win.on('leave-full-screen', sendWinState);

  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });

  win.webContents.on('will-navigate', (e, url) => {
    const okPrefix = isDev ? 'http://127.0.0.1:5173' : 'file://';
    if (!url.startsWith(okPrefix)) {
      e.preventDefault();
      if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    }
  });

  if (isDev) {
    win.loadURL('http://127.0.0.1:5173');
  } else {
    win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }
}

/* ----------------------------- 发音：抓取 + 本机缓存 -----------------------------
 * 单词/两词短语 → 有道词典发音（真人语料，美音 type=2 / 英音 type=1）
 * 整句          → 百度翻译发音（清晰美音，支持长句）
 * 抓到的音频写进 userData/tts-cache，下次直接命中，第二次起零网络。
 */
const AUDIO_CACHE_MAX = 4000;
const AUDIO_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

const audioDir = () => path.join(app.getPath('userData'), 'tts-cache');
const audioKey = (text, accent) => crypto.createHash('sha1').update(`${accent}|${text}`).digest('hex');

function audioExt(buf) {
  if (!buf || buf.length < 1400) return null;
  if (buf[0] === 0x49 && buf[1] === 0x44 && buf[2] === 0x33) return 'mp3';
  if (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0) return 'mp3';
  if (buf[0] === 0x52 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x46) return 'wav';
  return null;
}

function findCached(keyBase) {
  const dir = audioDir();
  for (const ext of ['mp3', 'wav']) {
    const f = path.join(dir, `${keyBase}.${ext}`);
    if (fs.existsSync(f)) {
      const st = fs.statSync(f);
      if (st.size >= 1400) return { file: f, ext, size: st.size };
    }
  }
  return null;
}

function pruneCache() {
  try {
    const dir = audioDir();
    if (!fs.existsSync(dir)) return;
    const files = fs
      .readdirSync(dir)
      .map((n) => {
        const f = path.join(dir, n);
        try {
          const st = fs.statSync(f);
          return { f, at: st.mtimeMs, size: st.size };
        } catch {
          return null;
        }
      })
      .filter(Boolean)
      .sort((a, b) => a.at - b.at);
    const over = files.length - AUDIO_CACHE_MAX;
    for (let i = 0; i < over; i++) {
      try {
        fs.unlinkSync(files[i].f);
      } catch {}
    }
  } catch {}
}

async function fetchAudio(text, accent, source = 'auto') {
  const words = (text.match(/[A-Za-z][A-Za-z'’-]*/g) || []).length;
  // 有道 dictvoice：真人语料，单词与短句最自然；但整句超过约 30 字符会直接返回 500（实测）。
  // 百度 gettts：任意长度都能读，且 lan=en（美音）/ lan=uk（英音）都有（实测均可用）。
  const youdao = {
    url: `https://dict.youdao.com/dictvoice?le=eng&audio=${encodeURIComponent(text)}&type=${accent === 'UK' ? 1 : 2}`,
    referer: 'https://dict.youdao.com/'
  };
  const baidu = {
    url: `https://fanyi.baidu.com/gettts?lan=${accent === 'UK' ? 'uk' : 'en'}&text=${encodeURIComponent(text)}&spd=3&source=web`
  };
  let sources;
  if (source === 'youdao') {
    sources = [youdao, baidu]; // 有道读不了的整句 → 百度同口音兜底
  } else if (source === 'baidu') {
    sources = [baidu, youdao];
  } else if (words <= 2) {
    sources = [youdao, baidu]; // 单词 / 两词短语：先真人语料，再百度兜底（含英音）
  } else {
    sources = [baidu]; // 整句：直接百度（美音 / 英音均可），不再先撞有道必失败的 500
  }

  for (const s of sources) {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 12000);
    try {
      const headers = { 'User-Agent': AUDIO_UA };
      if (s.referer) headers.Referer = s.referer;
      const res = await fetch(s.url, { signal: ctl.signal, headers });
      if (!res.ok) continue;
      const buf = Buffer.from(await res.arrayBuffer());
      const ext = audioExt(buf);
      if (!ext) continue;
      return { buf, ext };
    } catch {
      // 换下一个音源
    } finally {
      clearTimeout(timer);
    }
  }
  return null;
}

ipcMain.handle('tts:get', async (_e, text, accent, source) => {
  const t = String(text || '').replace(/\s+/g, ' ').trim();
  if (!t || t.length > 400) return { ok: false };
  const acc = accent === 'UK' ? 'UK' : 'US';
  const src = source === 'youdao' || source === 'baidu' ? source : 'auto';
  const keyBase = audioKey(t, src === 'auto' ? acc : `${acc}|${src}`);
  const dir = audioDir();
  try {
    fs.mkdirSync(dir, { recursive: true });
  } catch {}

  const hit = findCached(keyBase);
  if (hit) {
    try {
      const buf = fs.readFileSync(hit.file);
      return { ok: true, source: 'cache', b64: buf.toString('base64'), mime: hit.ext === 'wav' ? 'audio/wav' : 'audio/mpeg' };
    } catch {}
  }

  const fresh = await fetchAudio(t, acc, src);
  if (!fresh) return { ok: false };
  const file = path.join(dir, `${keyBase}.${fresh.ext}`);
  try {
    fs.writeFileSync(file, fresh.buf);
    pruneCache();
  } catch {}
  return {
    ok: true,
    source: 'online',
    b64: fresh.buf.toString('base64'),
    mime: fresh.ext === 'wav' ? 'audio/wav' : 'audio/mpeg'
  };
});

ipcMain.handle('tts:stats', () => {
  const dir = audioDir();
  let count = 0;
  let bytes = 0;
  try {
    if (fs.existsSync(dir)) {
      for (const n of fs.readdirSync(dir)) {
        try {
          const st = fs.statSync(path.join(dir, n));
          if (st.isFile()) {
            count++;
            bytes += st.size;
          }
        } catch {}
      }
    }
  } catch {}
  return { count, bytes, dir };
});

ipcMain.handle('tts:clear', () => {
  const dir = audioDir();
  try {
    if (fs.existsSync(dir)) for (const n of fs.readdirSync(dir)) fs.unlinkSync(path.join(dir, n));
    return true;
  } catch {
    return false;
  }
});

/* ----------------------------- 扫描版 PDF：离线 OCR（tesseract.js，纯本机） -----------------------------
 * 渲染层把 PDF 每页画成 PNG（英文 2.4 倍、中文 3.0 倍），逐页发给主进程识别；
 * 英文通道 eng 读正文、中文通道 chi_sim 读参考译文（分开识别最准）。
 * 识别结果按「文件指纹 + 页码 + 语言」缓存在 userData/ocr-cache，同一本书第二次导瞬间完成。
 * v1.4.2：按 CPU 核数开多个 tesseract worker 组成并发池（最多 6 个），渲染层多页并行调度；
 *        另外提供 ocr:cache 预检，缓存命中页不再重复渲染 PNG，二次导入接近秒开。
 */
let tessModule = null;
const ocrCacheDir = () => path.join(app.getPath('userData'), 'ocr-cache');
const ocrCacheKey = (key, pageNo, lang) =>
  crypto.createHash('sha1').update(`${key}|${pageNo}|${lang}`).digest('hex');

function ocrCacheFile(key, pageNo, lang) {
  return path.join(ocrCacheDir(), `${ocrCacheKey(key, pageNo, lang)}.json`);
}

function readOcrCache(key, pageNo, lang) {
  try {
    const cfile = ocrCacheFile(key, pageNo, lang);
    if (!fs.existsSync(cfile)) return null;
    const hit = JSON.parse(fs.readFileSync(cfile, 'utf8'));
    if (hit && Array.isArray(hit.lines)) return hit;
  } catch {}
  return null;
}

/** 每门语言一个并发池：CPU 逻辑核数的一半，限制在 2–6 个（可用 JUXI_OCR_WORKERS 覆盖） */
const OCR_POOL_MAX = (() => {
  const env = Math.floor(Number(process.env.JUXI_OCR_WORKERS || 0));
  if (env >= 1) return Math.min(8, env);
  const n = (os.cpus() || []).length || 4;
  return Math.max(2, Math.min(6, Math.floor(n / 2)));
})();
const ocrPools = new Map(); // lang -> { idle: Worker[], total: number, waiters: {resolve,reject}[] }

function ocrPoolOf(lang) {
  let p = ocrPools.get(lang);
  if (!p) {
    p = { idle: [], total: 0, waiters: [] };
    ocrPools.set(lang, p);
  }
  return p;
}

function ocrLangDir() {
  return app.isPackaged
    ? path.join(process.resourcesPath, 'app', 'dist', 'ocr', 'lang')
    : path.join(app.getAppPath(), 'dist', 'ocr', 'lang');
}

function pngSize(buf) {
  try {
    if (buf.length > 24 && buf[0] === 0x89 && buf[1] === 0x50) {
      return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
    }
  } catch {}
  return { w: 0, h: 0 };
}

async function createOcrWorker(lang) {
  if (!tessModule) tessModule = require('tesseract.js');
  const langPath = ocrLangDir();
  const cachePath = path.join(app.getPath('userData'), 'ocr-lang-cache');
  try { fs.mkdirSync(cachePath, { recursive: true }); } catch {}
  return tessModule.createWorker(lang, 1, { langPath, cachePath, gzip: true });
}

function acquireOcrWorker(lang) {
  const pool = ocrPoolOf(lang);
  if (pool.idle.length) return Promise.resolve(pool.idle.pop());
  if (pool.total < OCR_POOL_MAX) {
    pool.total++;
    return createOcrWorker(lang).catch((err) => {
      pool.total--;
      throw err;
    });
  }
  // 池已满：排队等空闲 worker
  return new Promise((resolve, reject) => {
    pool.waiters.push({ resolve, reject });
  });
}

function releaseOcrWorker(lang, worker, broken = false) {
  const pool = ocrPoolOf(lang);
  const next = pool.waiters.shift();
  if (broken) {
    pool.total--;
    try { worker && worker.terminate && worker.terminate().catch(() => {}); } catch {}
    if (!next) return;
    pool.total++;
    createOcrWorker(lang).then(next.resolve, next.reject);
    return;
  }
  if (next) next.resolve(worker);
  else pool.idle.push(worker);
}

async function terminateOcrPools() {
  for (const pool of ocrPools.values()) {
    for (const w of pool.idle) { try { await w.terminate(); } catch {} }
    pool.idle = [];
    pool.waiters = [];
  }
}

/** 缓存预检：命中直接返回上次识别结果，没有命中返回 hit:false（渲染层据此跳过重复渲染） */
ipcMain.handle('ocr:cache', (_e, payload) => {
  const key = String(payload?.key || '');
  const pageNo = Number(payload?.page || 0);
  const lang = payload?.lang === 'chi_sim' ? 'chi_sim' : 'eng';
  if (!key || !pageNo) return { ok: false, hit: false };
  const hit = readOcrCache(key, pageNo, lang);
  return hit ? { ok: true, hit: true, ...hit, cached: true } : { ok: true, hit: false };
});

ipcMain.handle('ocr:page', async (_e, payload) => {
  const t0 = Date.now();
  let acquired = null;
  let lang = 'eng';
  try {
    const key = String(payload?.key || '');
    const pageNo = Number(payload?.page || 0);
    lang = payload?.lang === 'chi_sim' ? 'chi_sim' : 'eng';
    const png = String(payload?.png || '');
    if (!key || !pageNo || !png.startsWith('data:image/png;base64,')) return { ok: false, error: '参数不完整' };
    const dir = ocrCacheDir();
    try { fs.mkdirSync(dir, { recursive: true }); } catch {}
    const hit = readOcrCache(key, pageNo, lang);
    if (hit) return { ok: true, ...hit, cached: true, ms: Date.now() - t0 };
    const buf = Buffer.from(png.slice(png.indexOf(',') + 1), 'base64');
    const worker = await acquireOcrWorker(lang);
    acquired = worker;
    const { data } = await worker.recognize(buf, {}, { blocks: true, text: false });
    const lines = [];
    for (const b of data.blocks || []) {
      for (const pa of b.paragraphs || []) {
        for (const l of pa.lines || []) {
          const txt = (l.text || '').replace(/\n/g, ' ').trim();
          const words = (l.words || [])
            .map((w) => ({ t: w.text, x0: w.bbox.x0, x1: w.bbox.x1 }))
            .filter((w) => w.t && w.t.trim());
          if (txt) lines.push({ t: txt, x0: l.bbox.x0, y0: l.bbox.y0, x1: l.bbox.x1, y1: l.bbox.y1, c: Math.round(l.confidence), words });
        }
      }
    }
    const { w, h } = pngSize(buf);
    const out = { w, h, lines };
    try { fs.writeFileSync(ocrCacheFile(key, pageNo, lang), JSON.stringify(out)); } catch {}
    releaseOcrWorker(lang, worker, false);
    acquired = null;
    return { ok: true, ...out, cached: false, ms: Date.now() - t0 };
  } catch (err) {
    if (acquired) releaseOcrWorker(lang, acquired, true);
    return { ok: false, error: String(err && err.message ? err.message : err) };
  }
});

ipcMain.handle('ocr:stats', () => {
  const dir = ocrCacheDir();
  let count = 0;
  let bytes = 0;
  try {
    if (fs.existsSync(dir)) {
      for (const n of fs.readdirSync(dir)) {
        try {
          const st = fs.statSync(path.join(dir, n));
          if (st.isFile()) { count++; bytes += st.size; }
        } catch {}
      }
    }
  } catch {}
  return { count, bytes, dir };
});

ipcMain.handle('ocr:clear', () => {
  const dir = ocrCacheDir();
  try {
    if (fs.existsSync(dir)) for (const n of fs.readdirSync(dir)) fs.unlinkSync(path.join(dir, n));
    return true;
  } catch {
    return false;
  }
});

/* ----------------------------- 状态持久化：写入应用数据目录（v1.5.0） -----------------------------
 * 大书（如整本扫描版新概念 144 单元 1697 句）整份 JSON 可能超过 localStorage 的 5–10MB 配额，
 * 以前写 localStorage 静默失败会导致重启后书库为空、进度丢失。改由主进程写到 userData/juxi-state.json。
 */
const stateFile = () => path.join(app.getPath('userData'), 'juxi-state.json');

/**
 * v2.0.0 品牌升级为「鹿鸣 / Luming」后 userData 目录改为 %APPDATA%\luming-study。
 * 旧目录依次为 %APPDATA%\shiyu-study / 拾语（v1.8–1.9）、ciju-study / 词句（v1.7.x）、juxi-grammar / 句析 / JuXi（v1.0–1.6）。
 * 首次启动时把旧版状态、发音缓存与 OCR 缓存复制过来，避免老用户升级后丢书、丢进度。
 * 带 --user-data-dir 的测试/多开场景跳过，避免把真实旧数据混进干净配置目录。
 */
function migrateLegacyUserData() {
  try {
    if (process.argv.some((a) => a.startsWith('--user-data-dir'))) return;
    const targetDir = app.getPath('userData');
    const targetState = path.join(targetDir, 'juxi-state.json');
    if (fs.existsSync(targetState)) return;
    const appData = app.getPath('appData');
    const candidates = ['shiyu-study', '拾语', 'ciju-study', '词句', 'juxi-grammar', '句析', 'JuXi'];
    for (const name of candidates) {
      const oldDir = path.join(appData, name);
      const oldState = path.join(oldDir, 'juxi-state.json');
      if (!fs.existsSync(oldState)) continue;
      fs.mkdirSync(targetDir, { recursive: true });
      fs.copyFileSync(oldState, targetState);
      for (const sub of ['tts-cache', 'ocr-cache']) {
        const src = path.join(oldDir, sub);
        const dst = path.join(targetDir, sub);
        if (fs.existsSync(src) && !fs.existsSync(dst)) {
          try { fs.cpSync(src, dst, { recursive: true }); } catch {}
        }
      }
      break;
    }
  } catch {}
}
function writeStateFileSync(json) {
  const f = stateFile();
  fs.mkdirSync(path.dirname(f), { recursive: true });
  const tmp = `${f}.tmp`;
  fs.writeFileSync(tmp, json, 'utf8');
  try {
    fs.renameSync(tmp, f);
  } catch {
    fs.writeFileSync(f, json, 'utf8');
    try { fs.unlinkSync(tmp); } catch {}
  }
}
ipcMain.on('state:load', (e) => {
  try {
    const f = stateFile();
    e.returnValue = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null;
  } catch {
    e.returnValue = null;
  }
});
let stateSaveChain = Promise.resolve();
ipcMain.handle('state:save', (_e, json) => {
  const text = String(json || '');
  if (!text) return { ok: false, error: '空数据' };
  stateSaveChain = stateSaveChain.then(async () => {
    await fs.promises.mkdir(path.dirname(stateFile()), { recursive: true });
    const tmp = `${stateFile()}.tmp`;
    await fs.promises.writeFile(tmp, text, 'utf8');
    try {
      await fs.promises.rename(tmp, stateFile());
    } catch {
      await fs.promises.writeFile(stateFile(), text, 'utf8');
      try { await fs.promises.unlink(tmp); } catch {}
    }
  }).catch(() => {});
  return stateSaveChain.then(() => ({ ok: true, bytes: Buffer.byteLength(text, 'utf8'), path: stateFile() })).catch((err) => ({ ok: false, error: String(err && err.message ? err.message : err) }));
});
ipcMain.on('state:saveSync', (e, json) => {
  try {
    const text = String(json || '');
    if (text) writeStateFileSync(text);
    e.returnValue = true;
  } catch {
    e.returnValue = false;
  }
});

/* ----------------------------- 数据备份：导出 / 导入（系统文件对话框） -----------------------------
 * v1.5.0 起导出的是 .zip 全量压缩包（state.json + 学习报告 + 书库/语法/生词/学习记录），
 * 渲染层把 zip 字节以 base64 交过来；主进程弹系统「另存为」写文件。
 * 导入弹「打开文件」，zip 回传 base64，旧版 .json 仍回传文本，兼容老备份。
 * 不弹浏览器下载条，也不强制落到“下载”文件夹。
 */
ipcMain.handle('data:export', async (_e, payload) => {
  try {
    const base64 = typeof payload?.base64 === 'string' ? payload.base64 : '';
    const json = typeof payload?.json === 'string' ? payload.json : '';
    if (!base64 && !json) return { ok: false, error: '没有可导出的数据' };
    const isZip = !!base64;
    const safeName = String(payload?.defaultName || (isZip ? 'Luming-Backup.zip' : 'Luming-Backup.json')).replace(/[\\/:*?"<>|]/g, '_');
    const baseDir = app.getPath('documents') || app.getPath('userData');
    const { canceled, filePath } = await dialog.showSaveDialog(win, {
      title: isZip ? '导出鹿鸣全量备份（压缩包）' : '导出鹿鸣数据备份',
      defaultPath: path.join(baseDir, safeName),
      filters: isZip ? [{ name: '鹿鸣全量备份压缩包 (ZIP)', extensions: ['zip'] }] : [{ name: '鹿鸣备份文件 (JSON)', extensions: ['json'] }]
    });
    if (canceled || !filePath) return { ok: false, canceled: true };
    const ext = isZip ? 'zip' : 'json';
    const target = new RegExp(`\\.${ext}$`, 'i').test(filePath) ? filePath : `${filePath}.${ext}`;
    const buf = isZip ? Buffer.from(base64, 'base64') : Buffer.from(json, 'utf8');
    await fs.promises.writeFile(target, buf);
    return { ok: true, path: target, name: path.basename(target), bytes: buf.length };
  } catch (err) {
    return { ok: false, error: String(err && err.message ? err.message : err) };
  }
});

ipcMain.handle('data:import', async () => {
  try {
    const { canceled, filePaths } = await dialog.showOpenDialog(win, {
      title: '选择鹿鸣备份（.zip 压缩包，或旧版 .json）',
      properties: ['openFile'],
      filters: [
        { name: '鹿鸣备份（ZIP 压缩包 / 旧版 JSON）', extensions: ['zip', 'json'] },
        { name: 'ZIP 压缩包', extensions: ['zip'] },
        { name: '旧版 JSON 备份', extensions: ['json'] }
      ]
    });
    if (canceled || !filePaths || !filePaths.length) return { ok: false, canceled: true };
    const fp = filePaths[0];
    const st = await fs.promises.stat(fp);
    if (st.size > 200 * 1024 * 1024) return { ok: false, error: '备份文件超过 200MB，无法导入' };
    const buf = await fs.promises.readFile(fp);
    const isZip = buf.length >= 4 && buf[0] === 0x50 && buf[1] === 0x4b && (buf[2] === 0x03 || buf[2] === 0x05 || buf[2] === 0x07);
    if (isZip) return { ok: true, kind: 'zip', path: fp, name: path.basename(fp), bytes: st.size, base64: buf.toString('base64') };
    return { ok: true, kind: 'json', path: fp, name: path.basename(fp), bytes: st.size, content: buf.toString('utf8') };
  } catch (err) {
    return { ok: false, error: String(err && err.message ? err.message : err) };
  }
});

ipcMain.on('win:min', () => win && win.minimize());
ipcMain.on('win:max', () => {
  if (!win) return;
  if (win.isMaximized()) win.unmaximize();
  else win.maximize();
});
ipcMain.on('win:close', () => win && win.close());
ipcMain.handle('win:isMax', () => !!(win && win.isMaximized()));
ipcMain.handle('app:version', () => app.getVersion());
ipcMain.handle('open:external', (_e, url) => {
  if (typeof url === 'string' && /^https?:\/\//i.test(url)) shell.openExternal(url);
});

app.whenReady().then(async () => {
  // 让 Chromium 跟随显示器刷新率（60/120/144/165Hz 均由 rAF 对齐），并启用 GPU 光栅化
  app.commandLine.appendSwitch('enable-gpu-rasterization');
  app.commandLine.appendSwitch('enable-zero-copy');
  // v2.0.0：显式设置 AppUserModelId（与 NSIS 快捷方式一致），任务栏/开始菜单才能正确显示鹿鸣图标而不是系统默认缺省图标
  if (process.platform === 'win32') {
    try { app.setAppUserModelId('com.luming.study'); } catch {}
  }
  migrateLegacyUserData();
  // v3.0.0：先起数据库（建表 + 内容种子 + 旧数据迁移），失败也照常开窗，由页面提示
  try {
    dbm.registerIpc(ipcMain, app);
    const r = await dbm.init(app);
    if (!r || !r.ok) console.error('[db] init failed:', r && r.error);
    else console.log('[db] ready', r.path, JSON.stringify(r.counts));
  } catch (e) {
    console.error('[db] init error:', e && e.message);
  }
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  terminateOcrPools().catch(() => {});
  if (process.platform !== 'darwin') app.quit();
});