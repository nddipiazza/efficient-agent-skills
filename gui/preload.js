// preload.js: exposes a small, explicit API to the renderer over contextBridge -
// no direct Node/fs access from renderer code, keeping the usual Electron
// security boundary even though this is a local dev-tool GUI.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('efficientSkills', {
  getRoot: () => ipcRenderer.invoke('sessions:root'),
  listSessions: () => ipcRenderer.invoke('sessions:list'),
  readSession: (dir) => ipcRenderer.invoke('session:read', dir),
  watchSession: (dir) => ipcRenderer.invoke('session:watch', dir),
  onSessionUpdate: (callback) => {
    ipcRenderer.on('session:update', (_event, payload) => callback(payload));
  },
});
