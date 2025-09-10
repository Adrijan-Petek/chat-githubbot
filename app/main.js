const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const isDev = process.env.VITE_DEV_SERVER === 'true';

function createWindow() {
  const win = new BrowserWindow({
    width: 1000,
    height: 720,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  if (isDev) {
    win.loadURL('http://localhost:5173');
    win.webContents.openDevTools();
  } else {
    win.loadFile(path.join(__dirname, 'renderer', 'dist', 'index.html'));
  }
}

app.whenReady().then(() => {
  createWindow();
  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

ipcMain.handle('provider:call', async (event, { provider, input, opts }) => {
  try {
    const impl = require(path.join(__dirname, 'providers', provider));
    if (!impl || typeof impl.call !== 'function') throw new Error('Provider invalid');
    const res = await impl.call(input, opts);
    return { ok: true, result: res };
  } catch (err) {
    return { ok: false, error: err.message || String(err) };
  }
});

ipcMain.handle('keytar:set', async (event, { service, account, key }) => {
  const keytar = require('keytar');
  await keytar.setPassword(service, account, key);
  return { ok: true };
});

ipcMain.handle('keytar:get', async (event, { service, account }) => {
  const keytar = require('keytar');
  const v = await keytar.getPassword(service, account);
  return { ok: true, value: v };
});