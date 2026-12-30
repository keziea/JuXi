const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('juxi', {
  min: () => ipcRenderer.send('win:min'),
  max: () => ipcRenderer.send('win:max'),
  close: () => ipcRenderer.send('win:close'),
  isMax: () => ipcRenderer.invoke('win:isMax'),
  version: () => ipcRenderer.invoke('app:version'),
  openExternal: (url) => ipcRenderer.invoke('open:external', url),
  onWinState: (cb) => {
    const handler = (_e, s) => cb(s);
    ipcRenderer.on('win:state', handler);
    return () => ipcRenderer.removeListener('win:state', handler);
  }
});