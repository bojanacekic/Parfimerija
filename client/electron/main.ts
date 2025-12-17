import { app, BrowserWindow, ipcMain, Menu } from 'electron'
import path from 'path'
import { fileURLToPath } from 'url'

const PROTOCOL = "perfumeapp";
const gotTheLock = app.requestSingleInstanceLock();

if (!gotTheLock) {
  app.quit();
} else {
  app.on("second-instance", (_event, argv) => {
    // Windows/Linux: deep link dolazi kroz argv
    const url = argv.find((a) => a.startsWith(`${PROTOCOL}://`));
    if (url) handleDeepLink(url);
    if (win) {
      if (win.isMinimized()) win.restore();
      win.focus();
    }
  });
}
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

let win: BrowserWindow | null = null

function handleDeepLink(url: string) {
  try {
    const parsed = new URL(url);
    const token = parsed.searchParams.get("token");

    if (token && win) {
      // šaljemo token rendereru (Reactu)
      win.webContents.send("auth:oauth-token", token);
    }
  } catch (e) {
    // ignore
  }
}
const preloadPath = import.meta.env.VITE_PRODUCTION
  ? path.join(__dirname, '../dist-electron/preload.mjs')
  : path.join(__dirname, '../src/preload.mjs')

function createWindow() {
  win = new BrowserWindow({
    width: 1000,
    height: 700,
    minWidth: 800,
    minHeight: 600,
    fullscreen: false,
    frame: false,
    backgroundColor: '#202020',
    titleBarStyle: 'hiddenInset',
    webPreferences: {
      preload: preloadPath,
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  Menu.setApplicationMenu(null)

  if (process.env.VITE_DEV_SERVER_URL) {
    win.loadURL(process.env.VITE_DEV_SERVER_URL)
  } else {
    win.loadFile(path.join(__dirname, '../dist/index.html'))
  }

  //win?.maximize()

  win?.webContents.openDevTools();
  
  // IPC handlers
  ipcMain.on('window:minimize', () => win?.minimize())
  ipcMain.on('window:maximize', () => {
    if (!win) return
    if (win.isMaximized()) win.unmaximize()
    else win.maximize()
    win.webContents.send('window:maximized', win.isMaximized())
  })
  ipcMain.on('window:close', () => win?.close())

  // Keep renderer in sync
  win.on('maximize', () => win?.webContents.send('window:maximized', true))
  win.on('unmaximize', () => win?.webContents.send('window:maximized', false))
}

app.whenReady().then(() => {
  if (process.defaultApp) {
  // DEV (Windows): mora se proslediti putanja do exe + entry fajl
  if (process.argv.length >= 2) {
    app.setAsDefaultProtocolClient(PROTOCOL, process.execPath, [
      path.resolve(process.argv[1]),
    ]);
  }
} else {
  // PROD
  app.setAsDefaultProtocolClient(PROTOCOL);
}
  createWindow();

  // Windows/Linux: ako je app startovana direktno preko deep linka
  const startUrl = process.argv.find((a) => a.startsWith(`${PROTOCOL}://`));
  if (startUrl) handleDeepLink(startUrl);
});

app.on("open-url", (event, url) => {
  event.preventDefault();
  handleDeepLink(url);
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
