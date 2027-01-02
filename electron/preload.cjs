const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('juxi', {
  min: () => ipcRenderer.send('win:min'),
  max: () => ipcRenderer.send('win:max'),
  close: () => ipcRenderer.send('win:close'),
  isMax: () => ipcRenderer.invoke('win:isMax'),
  version: () => ipcRenderer.invoke('app:version'),
  openExternal: (url) => ipcRenderer.invoke('open:external', url),
  tts: {
    get: (text, accent, source) => ipcRenderer.invoke('tts:get', text, accent, source),
    stats: () => ipcRenderer.invoke('tts:stats'),
    clear: () => ipcRenderer.invoke('tts:clear')
  },
  ocr: {
    page: (payload) => ipcRenderer.invoke('ocr:page', payload),
    cache: (payload) => ipcRenderer.invoke('ocr:cache', payload),
    stats: () => ipcRenderer.invoke('ocr:stats'),
    clear: () => ipcRenderer.invoke('ocr:clear')
  },
  data: {
    export: (payload) => ipcRenderer.invoke('data:export', payload),
    import: () => ipcRenderer.invoke('data:import')
  },
  store: {
    load: () => ipcRenderer.sendSync('state:load'),
    save: (json) => ipcRenderer.invoke('state:save', json),
    saveSync: (json) => ipcRenderer.sendSync('state:saveSync', json)
  },
  // v3.0.0 框架化架构：SQLite
  db: {
    info: () => ipcRenderer.invoke('db:info'),
    all: (sql, params) => ipcRenderer.invoke('db:all', sql, params),
    one: (sql, params) => ipcRenderer.invoke('db:one', sql, params),
    run: (sql, params) => ipcRenderer.invoke('db:run', sql, params),
    tx: (ops) => ipcRenderer.invoke('db:tx', ops),
    save: () => ipcRenderer.invoke('db:save'),
    backup: (reason) => ipcRenderer.invoke('db:backup', reason),
    reseed: (force) => ipcRenderer.invoke('db:reseed', force),
    migrateLegacy: (force) => ipcRenderer.invoke('db:migrate-legacy', force),
    report: () => ipcRenderer.invoke('db:report')
  },
  onWinState: (cb) => {
    const handler = (_e, s) => cb(s);
    ipcRenderer.on('win:state', handler);
    return () => ipcRenderer.removeListener('win:state', handler);
  }
});
