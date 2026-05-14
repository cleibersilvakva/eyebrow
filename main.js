const { app, BrowserWindow, ipcMain, screen } = require('electron')
const { execFile } = require('child_process')
const path = require('path')

const NOTCH = { w: 220, h: 36 }
const OPEN  = { w: 400, h: 240 }
const HOVER_TOLERANCE = 6  // px extras nas bordas para facilitar o hit

let win
let wasOver = false

function getCenter(w) {
  const { bounds } = screen.getPrimaryDisplay()
  return {
    x: Math.round(bounds.x + (bounds.width - w) / 2),
    y: bounds.y,
  }
}

function createWindow() {
  const { x, y } = getCenter(NOTCH.w)

  win = new BrowserWindow({
    x,
    y,
    width: NOTCH.w,
    height: NOTCH.h,
    transparent: true,
    frame: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    hasShadow: false,
    focusable: false,
    type: 'panel',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
    },
  })

  win.setAlwaysOnTop(true, 'screen-saver')
  win.loadFile('renderer/index.html')

  win.webContents.on('did-finish-load', () => {
    startHoverPolling()
    startMediaPolling()
  })
}

// Polling de cursor no processo main — confiável no X11 independente de foco
function startHoverPolling() {
  setInterval(() => {
    if (!win || win.isDestroyed()) return

    const cursor = screen.getCursorScreenPoint()
    const b = win.getBounds()

    const over = cursor.x >= b.x - HOVER_TOLERANCE &&
                 cursor.x <= b.x + b.width + HOVER_TOLERANCE &&
                 cursor.y >= b.y &&
                 cursor.y <= b.y + b.height + HOVER_TOLERANCE

    if (over !== wasOver) {
      wasOver = over
      win.webContents.send('hover-change', over)
    }
  }, 50)
}

ipcMain.on('open-notch', () => {
  const { x, y } = getCenter(OPEN.w)
  win.setBounds({ x, y, width: OPEN.w, height: OPEN.h }, false)
})

ipcMain.on('close-notch', () => {
  const { x, y } = getCenter(NOTCH.w)
  win.setBounds({ x, y, width: NOTCH.w, height: NOTCH.h }, false)
})

function playerctl(...args) {
  return new Promise((resolve) => {
    execFile('playerctl', args, { timeout: 1500 }, (err, stdout) => {
      resolve(err ? null : stdout.trim())
    })
  })
}

async function getMediaInfo() {
  const [fmt, status] = await Promise.all([
    playerctl('metadata', '--format', '{{title}}||{{artist}}||{{mpris:artUrl}}'),
    playerctl('status'),
  ])
  if (!fmt) return null
  const [title, artist, artUrl] = fmt.split('||').map(s => s.trim())
  return { title: title || null, artist: artist || null, artUrl: artUrl || null, status: status || null }
}

function startMediaPolling() {
  setInterval(async () => {
    if (win && !win.isDestroyed()) {
      const info = await getMediaInfo()
      win.webContents.send('media-update', info)
    }
  }, 1000)
}

ipcMain.handle('media-control', async (_, action) => {
  const cmd = { 'play-pause': 'play-pause', next: 'next', prev: 'previous' }[action]
  if (cmd) await playerctl(cmd)
})

app.whenReady().then(createWindow)
app.on('window-all-closed', () => app.quit())
