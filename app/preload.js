const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('electronAPI', {
  callProvider: (opts) => ipcRenderer.invoke('provider:call', opts),
  keytarSet: (opts) => ipcRenderer.invoke('keytar:set', opts),
  keytarGet: (opts) => ipcRenderer.invoke('keytar:get', opts)
});