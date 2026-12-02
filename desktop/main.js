// A window around the web client. The game server stays where it is, this only needs its address:
// XMAGE_URL=http://host:8080 npm start, or the first command line argument.
const { app, BrowserWindow, shell } = require('electron')

const url = process.argv.find((a) => /^https?:\/\//.test(a)) || process.env.XMAGE_URL || 'http://localhost:8080'

app.whenReady().then(() => {
  const win = new BrowserWindow({ width: 1440, height: 900, backgroundColor: '#0b0d12', autoHideMenuBar: true })
  win.loadURL(url)
  win.webContents.on('did-fail-load', () => setTimeout(() => win.loadURL(url), 3000))
  // links to the docs or card pages open in the real browser, not inside the game window
  win.webContents.setWindowOpenHandler(({ url: u }) => {
    if (/^https?:\/\//.test(u)) shell.openExternal(u)
    return { action: 'deny' }
  })
})

app.on('window-all-closed', () => app.quit())
