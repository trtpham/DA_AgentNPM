const path = require('node:path');
const { app, BrowserWindow, ipcMain, net } = require('electron');
const { autoUpdater } = require('electron-updater');
const { openScanner } = require('./scanner.js');
const { openStore } = require('./store.js');

const API = process.env.BOOKHUB_API ?? 'http://localhost:8080/api';
let token = null;

async function call(method, route, body) {
  const reply = await net.fetch(`${API}${route}`, {
    method,
    headers: { ...(token && { authorization: `Bearer ${token}` }), ...(body && { 'content-type': 'application/json' }) },
    body: body && JSON.stringify(body),
  });
  const data = await reply.json().catch(() => null);
  if (!reply.ok) throw Object.assign(new Error(data?.error ?? `Máy chủ trả lỗi ${reply.status}`), { status: reply.status });
  return data;
}

/** Tải danh mục về máy để tra giá được cả khi mất mạng. */
async function syncBooks(store) {
  for (let page = 1, pages = 1; page <= pages; page += 1) {
    const result = await call('GET', `/admin/books?active=true&size=100&page=${page}`);
    store.saveBooks(result.items);
    pages = result.pages;
  }
}

app.whenReady().then(async () => {
  const store = openStore(path.join(app.getPath('userData'), 'pos.sqlite'));
  const window = new BrowserWindow({ width: 1280, height: 800, webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true } });
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  window.webContents.on('will-navigate', (event) => event.preventDefault());

  const report = (online) => window.webContents.send('status', { online, ...store.counts() });
  const sync = async () => {
    if (!token) return;
    try {
      await store.flush((order) => call('POST', '/admin/orders/counter', order));
      await syncBooks(store);
      report(true);
    } catch {
      report(false);
    }
  };

  ipcMain.handle('login', async (_event, { email, password }) => {
    const reply = await call('POST', '/auth/login', { email: String(email), password: String(password) });
    if (reply.user.role === 'CUSTOMER') throw new Error('Tài khoản này không phải của nhân viên');
    token = reply.token;
    await sync();
    return reply.user.name;
  });
  ipcMain.handle('book:find', (_event, query) => store.findBooks(String(query)));
  ipcMain.handle('order:save', (_event, order) => {
    const ref = store.save(order);
    void sync();
    return ref;
  });
  ipcMain.handle('order:rejected', () => store.rejected());

  await window.loadFile(path.join(__dirname, 'index.html'));
  await openScanner((code) => window.webContents.send('barcode', code));
  setInterval(sync, 30_000);
  if (app.isPackaged) autoUpdater.checkForUpdatesAndNotify();
});

app.on('window-all-closed', () => app.quit());
