const notch       = document.getElementById('notch')
const closedTitle  = document.getElementById('closed-title')
const closedArt    = document.getElementById('closed-art')
const albumArt     = document.getElementById('album-art')
const titleEl      = document.getElementById('title')
const artistEl     = document.getElementById('artist')
const btnPlay      = document.getElementById('btn-play')
const btnPrev      = document.getElementById('btn-prev')
const btnNext      = document.getElementById('btn-next')

const ANIM_MS  = 50    // margem para o IPC de closeNotch completar
const CLOSE_MS = 150   // delay antes de fechar após mouse sair

let isOpen     = false
let isClosing  = false
let closeTimer = null
let currentStatus = null

window.eyebrow.onHoverChange((over) => {
  if (over) {
    if (isClosing) return   // ignora re-abertura enquanto animação de fechar roda
    clearTimeout(closeTimer)
    closeTimer = null
    if (!isOpen) open()
  } else {
    clearTimeout(closeTimer)
    closeTimer = setTimeout(() => { if (isOpen) close() }, CLOSE_MS)
  }
})

function open() {
  isOpen    = true
  isClosing = false
  window.eyebrow.openNotch()
  notch.classList.add('open')
}

function close() {
  isOpen    = false
  isClosing = true
  notch.classList.remove('open')
  setTimeout(() => {
    window.eyebrow.closeNotch()
    isClosing = false
  }, ANIM_MS)
}

// Controles
btnPlay.addEventListener('click', async (e) => {
  e.stopPropagation()
  await window.eyebrow.mediaControl('play-pause')
  const next = currentStatus === 'Playing' ? 'Paused' : 'Playing'
  currentStatus = next
  updatePlayButton(next)
})

btnPrev.addEventListener('click', (e) => { e.stopPropagation(); window.eyebrow.mediaControl('prev') })
btnNext.addEventListener('click', (e) => { e.stopPropagation(); window.eyebrow.mediaControl('next') })

function updatePlayButton(status) {
  btnPlay.textContent = status === 'Playing' ? '⏸' : '▶'
}

function setArt(url) {
  if (url) {
    albumArt.src  = url
    albumArt.classList.add('visible')
    closedArt.src = url
    closedArt.classList.add('visible')
  } else {
    albumArt.src  = ''
    albumArt.classList.remove('visible')
    closedArt.src = ''
    closedArt.classList.remove('visible')
  }
}

window.eyebrow.onMediaUpdate((info) => {
  if (!info) {
    closedTitle.textContent = 'Sem player ativo'
    titleEl.textContent     = '—'
    artistEl.textContent    = ''
    btnPlay.textContent     = '▶'
    setArt(null)
    return
  }
  currentStatus = info.status
  const title = info.title || '—'
  closedTitle.textContent = title
  titleEl.textContent     = title
  artistEl.textContent    = info.artist || ''
  updatePlayButton(info.status)
  setArt(info.artUrl)
})
