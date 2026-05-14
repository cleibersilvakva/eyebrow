const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('eyebrow', {
  onMediaUpdate:  (cb) => ipcRenderer.on('media-update',  (_, data) => cb(data)),
  onHoverChange:  (cb) => ipcRenderer.on('hover-change',  (_, over) => cb(over)),
  mediaControl:   (action) => ipcRenderer.invoke('media-control', action),
  openNotch:  () => ipcRenderer.send('open-notch'),
  closeNotch: () => ipcRenderer.send('close-notch'),
})
