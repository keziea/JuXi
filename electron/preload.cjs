const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('juxi', {
  min: () => ipcRenderer.send('win:min'),
  max: () => ipcRenderer.send('win:max'),
  close: () => ipcRenderer.send('win:close'),
  isMax: () => ipcRenderer.invoke('win:isMax'),
  version: () => ipcRenderer.invoke('app:version'),
  openExternal: (url) => ipcRenderer.invoke('open:external', url),
  tts: {
    get: (text, accent) => ipcRenderer.invoke('tts:get', text, accent),
    stats: () => ipcRenderer.invoke('tts:stats'),
    clear: () => ipcRenderer.invoke('tts:clear')
  },
  onWinState: (cb) => {
    const handler = (_e, s) => cb(s);
    ipcRenderer.on('win:state', handler);
    return () => ipcRenderer.removeListener('win:state', handler);
  }
});