const { contextBridge, ipcRenderer } = require('electron');

const listen = (channel) => (listener) => ipcRenderer.on(channel, (_event, value) => listener(value));

contextBridge.exposeInMainWorld('pos', {
  login: (input) => ipcRenderer.invoke('login', input),
  findBooks: (query) => ipcRenderer.invoke('book:find', query),
  saveOrder: (order) => ipcRenderer.invoke('order:save', order),
  rejectedOrders: () => ipcRenderer.invoke('order:rejected'),
  onBarcode: listen('barcode'),
  onStatus: listen('status'),
});
