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
  onWinState: (cb) => {
    const handler = (_e, s) => cb(s);
    ipcRenderer.on('win:state', handler);
    return () => ipcRenderer.removeListener('win:state', handler);
  }
});
