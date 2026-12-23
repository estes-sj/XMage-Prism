// A window around the web client. The game server stays where it is, this only needs its address:
// XMAGE_URL=http://host:8080 npm start, or the first command line argument.
const { app, BrowserWindow, dialog, shell } = require('electron')

const url = process.argv.find((a) => /^https?:\/\//.test(a)) || process.env.XMAGE_URL || 'http://localhost:8080'

app.whenReady().then(() => {
  const win = new BrowserWindow({ width: 1440, height: 900, backgroundColor: '#0b0d12', autoHideMenuBar: true })
  win.loadURL(url)
  // only the page itself: a frame inside it that fails, or a load given up for another (-3), is no reason to start over
  win.webContents.on('did-fail-load', (_e, code, _text, _url, mainFrame) => mainFrame && code !== -3 && setTimeout(() => win.loadURL(url), 3000))
  // a deck with unsaved changes: Electron asks nothing by itself, the window would just not close
  win.webContents.on('will-prevent-unload', (e) => {
    const leave = dialog.showMessageBoxSync(win, { type: 'question', message: 'Leave without saving?', detail: 'The deck you are editing has changes that are not saved.', buttons: ['Stay', 'Leave'], defaultId: 0, cancelId: 0 })
    if (leave === 1) e.preventDefault()
  })
  // links to the docs or card pages open in the real browser, not inside the game window
  win.webContents.setWindowOpenHandler(({ url: u }) => {
    if (/^https?:\/\//.test(u)) shell.openExternal(u)
    return { action: 'deny' }
  })
})

app.on('window-all-closed', () => app.quit())
