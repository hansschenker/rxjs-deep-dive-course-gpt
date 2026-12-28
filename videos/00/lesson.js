const video = document.querySelector('#lesson')
const captions = document.querySelector('#captions')
const state = document.querySelector('#caption-state')
const track = video.querySelector('track')
const statusLine = document.querySelector('#media-status')
const chapters = [...document.querySelectorAll('button[data-start]')]

function report(message) {
  statusLine.textContent = message
  statusLine.hidden = false
}

const startButton = document.querySelector('#start')
startButton.hidden = !video.paused
startButton.addEventListener('click', () => {
  video.play().catch(() => report('Select Play in the video controls.'))
})
video.addEventListener('play', () => { startButton.hidden = true })

function updateChapter() {
  const current = chapters.findLast(button => Number(button.dataset.start) <= video.currentTime)
  if (!current || current.hasAttribute('aria-current')) return
  chapters.forEach(button => button.removeAttribute('aria-current'))
  current.setAttribute('aria-current', 'true')
}

for (const button of chapters) {
  button.addEventListener('click', async () => {
    video.currentTime = Number(button.dataset.start)
    if (video.getBoundingClientRect().top < 0) video.scrollIntoView({ block: 'start' })
    try {
      await video.play()
    } catch (error) {
      if (error.name !== 'AbortError') report('Press Play in the video to start this chapter.')
    }
  })
}
video.addEventListener('timeupdate', updateChapter)
video.addEventListener('seeked', updateChapter)
video.addEventListener('playing', () => { if (track.readyState !== 3) statusLine.hidden = true })
video.addEventListener('error', () => report('Playback is unavailable. Download the MP4 and English subtitles above.'))

// Keep the button in sync with the native player, including any embedded tracks.
const subtitleTracks = () => Array.from(video.textTracks).filter(t => ['captions', 'subtitles'].includes(t.kind))
function updateCaptions() {
  const on = subtitleTracks().some(t => t.mode === 'showing')
  captions.setAttribute('aria-pressed', String(on))
  state.textContent = on ? 'On' : 'Off'
}
captions.addEventListener('click', () => {
  const enable = captions.getAttribute('aria-pressed') !== 'true'
  for (const item of subtitleTracks()) item.mode = enable && item === track.track ? 'showing' : 'disabled'
  updateCaptions()
})
video.textTracks.addEventListener('change', updateCaptions)
track.addEventListener('load', updateCaptions)
function captionError() {
  captions.hidden = true
  report('Browser captions could not load. The English SRT file is available above.')
}
track.addEventListener('error', captionError)
if (track.readyState === 3) captionError()
else {
  captions.hidden = false
  updateCaptions()
}
