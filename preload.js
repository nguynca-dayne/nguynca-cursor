const { contextBridge, ipcRenderer } = require('electron');
const NAMES = ['config', 'visible', 'shift', 'pointer', 'click', 'release', 'hand', 'wheel', 'voice'];
contextBridge.exposeInMainWorld('app', {
  on: (name, fn) => { if (NAMES.includes(name)) ipcRenderer.on(name, (_e, ...a) => fn(...a)); },
  ready: () => ipcRenderer.send('ready'),
});
