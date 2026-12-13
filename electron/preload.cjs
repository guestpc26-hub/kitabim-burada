const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('__KITABIM_PLATFORM__', 'Windows Masaüstü (Electron)');
contextBridge.exposeInMainWorld('kitabimElectron', {
  fetchTtsAudio: (text, lang) => ipcRenderer.invoke('tts:fetchAudio', { text, lang }),
  synthesizeEdge: (payload) => ipcRenderer.invoke('tts:synthesizeEdge', payload),
  fetchUrl: (url) => ipcRenderer.invoke('web:fetchUrl', { url })
});
