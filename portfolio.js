const root = document.documentElement
const languageButtons = document.querySelectorAll('.langs button')
const localized = document.querySelectorAll('[data-pt]')
const video = document.querySelector('video')
const play = document.querySelector('#play')
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const isPT = () => root.lang === 'pt-PT'
const label = (en, pt) => isPT() ? pt : en
localized.forEach(el => { el.dataset.en = el.textContent })

function language(pt) {
  root.lang = pt ? 'pt-PT' : 'en'
  languageButtons.forEach(el => el.setAttribute('aria-pressed', el.lang === root.lang))
  localized.forEach(el => { el.textContent = pt ? el.dataset.pt : el.dataset.en })
  document.querySelectorAll('[data-cv]').forEach(a => {
    a.href = 'images/Cristiano-Monteiro-' + (pt ? 'PT' : 'EN') + '.pdf'
  })
  document.querySelector('#feedback').textContent = ''
  if (video) updatePlayer()
  document.dispatchEvent(new Event('languagechange'))
}
let portuguese = false
try { portuguese = localStorage.getItem('portfolio-language') === 'pt-PT' } catch {}
language(portuguese)
languageButtons.forEach(el => el.addEventListener('click', () => {
  language(el.lang === 'pt-PT')
  try { localStorage.setItem('portfolio-language', root.lang) } catch {}
}))

function updatePlayer() {
  play.classList.toggle('playing', !video.paused)
  play.textContent = video.paused ? label('Play animation', 'Reproduzir') : label('Pause animation', 'Pausar animação')
}
if (video) {
  const bar = document.querySelector('progress')
  const time = document.querySelector('.controls small')
  const start = () => {
    if (!video.src) video.src = video.dataset.src
    video.play().catch(updatePlayer)
  }
  play.parentElement.hidden = false
  play.addEventListener('click', () => video.paused ? start() : video.pause())
  video.addEventListener('play', updatePlayer)
  video.addEventListener('pause', updatePlayer)
  video.addEventListener('error', () => { play.parentElement.hidden = true })
  video.addEventListener('timeupdate', () => {
    bar.value = video.currentTime
    time.textContent = String(Math.floor(video.currentTime)).padStart(2, '0') + ' / 10 s'
  })
  motion.addEventListener('change', () => { if (motion.matches) video.pause() })
  if (!motion.matches && !navigator.connection?.saveData) start()
}

const copy = document.querySelector('#copy')
if (navigator.clipboard) {
  copy.hidden = false
  copy.addEventListener('click', async () => {
    const feedback = document.querySelector('#feedback')
    try {
      await navigator.clipboard.writeText(copy.previousElementSibling.textContent)
      feedback.textContent = label('Copied!', 'Copiado!')
    } catch {
      feedback.textContent = label('Select the address to copy it.', 'Selecione o endereço para o copiar.')
    }
  })
}