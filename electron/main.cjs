const { app, BrowserWindow, ipcMain, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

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
    title: '句析',
    icon: path.join(__dirname, '..', 'build', 'icon.ico'),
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

async function fetchAudio(text, accent) {
  const words = (text.match(/[A-Za-z][A-Za-z'’-]*/g) || []).length;
  const sources = [];
  if (words <= 2) {
    sources.push({
      url: `https://dict.youdao.com/dictvoice?le=eng&audio=${encodeURIComponent(text)}&type=${accent === 'UK' ? 1 : 2}`,
      referer: 'https://dict.youdao.com/'
    });
  }
  if (accent !== 'UK' || words <= 2) {
    // 英音长句没有免费整句源，交给系统英音；美音长句走百度
    if (words > 2) sources.push({ url: `https://fanyi.baidu.com/gettts?lan=en&text=${encodeURIComponent(text)}&spd=3&source=web` });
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

ipcMain.handle('tts:get', async (_e, text, accent) => {
  const t = String(text || '').replace(/\s+/g, ' ').trim();
  if (!t || t.length > 400) return { ok: false };
  const acc = accent === 'UK' ? 'UK' : 'US';
  const keyBase = audioKey(t, acc);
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

  const fresh = await fetchAudio(t, acc);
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

app.whenReady().then(() => {
  // 让 Chromium 跟随显示器刷新率（60/120/144/165Hz 均由 rAF 对齐），并启用 GPU 光栅化
  app.commandLine.appendSwitch('enable-gpu-rasterization');
  app.commandLine.appendSwitch('enable-zero-copy');
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});