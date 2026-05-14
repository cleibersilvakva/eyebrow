# Eyebrow

A virtual notch for Linux desktops — a persistent overlay at the top of the screen that shows the current media track and player controls.

> **Eyebrow** is the design term for the status bar area above a physical notch. This app brings that concept to Linux via Electron.

![demo](https://img.shields.io/badge/platform-Linux-informational) ![electron](https://img.shields.io/badge/Electron-42-blue) ![license](https://img.shields.io/badge/license-MIT-green)

## Features

- Always-on-top overlay anchored at the top center of the screen
- Expands on hover, collapses when the mouse leaves
- Displays album art, track title and artist
- Play/Pause, Previous and Next controls via MPRIS (`playerctl`)
- Works on X11 (tested) and Wayland (untested)
- Click-through when collapsed — does not interfere with other windows

## Requirements

- Node.js ≥ 18
- [`playerctl`](https://github.com/altdesktop/playerctl) installed and in `$PATH`
- Any MPRIS-compatible player (Spotify, VLC, Rhythmbox, etc.)

```bash
# Ubuntu / Debian
sudo apt install playerctl
```

## Installation

```bash
git clone https://github.com/cleibersilvakva/eyebrow.git
cd eyebrow
npm install
```

## Usage

```bash
npm start
```

The notch appears at the top center of your primary display. Hover over it to expand.

## How it works

```
main.js          Electron main process
  ├─ Creates a frameless, transparent, always-on-top window
  ├─ Polls cursor position every 50 ms (screen.getCursorScreenPoint)
  │    to detect hover without relying on DOM events (unreliable on X11)
  ├─ Resizes window between NOTCH (220×36) and OPEN (400×240) via setBounds
  └─ Polls playerctl every second for media metadata

preload.js       Secure IPC bridge (contextBridge)

renderer/
  index.html     Markup
  style.css      Dark glass styling, border-radius transitions
  renderer.js    Hover state machine, media display, player controls
```

### Hover state machine

```
[closed] ──hover in──▶ [open] ──hover out──▶ [closing 150ms]──▶ [closed]
           ◀──────────────────────────────────────────────────────
                         (hover in during closing is ignored)
```

Hover is detected in the main process via `screen.getCursorScreenPoint()` polling — this is more reliable on Linux/X11 than DOM `mouseenter`/`mouseleave` events on non-focusable windows.

## Configuration

Edit the constants at the top of `main.js`:

| Constant | Default | Description |
|---|---|---|
| `NOTCH.w` / `NOTCH.h` | 220 / 36 | Collapsed size (px) |
| `OPEN.w` / `OPEN.h` | 400 / 240 | Expanded size (px) |
| `HOVER_TOLERANCE` | 6 | Extra px around the notch that trigger hover |

Edit `renderer/renderer.js`:

| Constant | Default | Description |
|---|---|---|
| `CLOSE_MS` | 150 | Delay before closing after mouse leaves (ms) |

## License

MIT
