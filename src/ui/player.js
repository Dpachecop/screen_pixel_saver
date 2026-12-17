import { adjacent } from '../domain/gallery.js'
import { setButton } from './icons.js'
import { createSoundtrack } from '../platform/soundtrack.js'

export function createPlayer(renderer, options, persist) {
  const player = document.querySelector('#player')
  const library = document.querySelector('#library')
  const pause = player.querySelector('#pause')
  const fullscreen = player.querySelector('#screen')
  const clock = player.querySelector('time')
  const controls = player.querySelector('#player-tools')
  const title = player.querySelector('h2')
  const sound = player.querySelector('#sound')
  const fit = player.querySelector('#fit')
  const soundtrack = createSoundtrack()
  let list, scene, previousFocus, clockTimer, hideTimer, lock, touch
  let paused = false

  function reveal() {
    clearTimeout(hideTimer)
    player.classList.remove('idle')
    if (!paused) hideTimer = setTimeout(() => player.classList.add('idle'), 2400)
  }

  function updateFit() {
    player.classList.toggle('show-all', options.fit)
    setButton(fit, options.fit ? 'crop' : 'fit', options.fit ? 'Llenar pantalla' : 'Ver escena completa')
  }

  function updateSound() {
    if (player.hidden) return
    sound.hidden = !scene.music || !(window.AudioContext || window.webkitAudioContext)
    setButton(
      sound,
      options.music ? 'sound' : 'mute',
      options.music ? 'Silenciar música' : 'Activar música',
    )
    if (!options.music || sound.hidden) soundtrack.silence()
    else if (paused || document.hidden) soundtrack.pause()
    else soundtrack.play(scene.music, options.volume / 100)
  }

  function change(direction) {
    scene = adjacent(list, scene, direction)
    title.textContent = scene.name
    renderer.play(scene, () => change(1))
    updateSound()
  }

  function setPaused(value) {
    paused = value
    renderer.pause(paused)
    updateSound()
    setButton(pause, paused ? 'play' : 'pause', paused ? 'Reanudar' : 'Pausar')
    reveal()
  }

  async function keepAwake() {
    if (!options.wake || !navigator.wakeLock || player.hidden || document.hidden || lock) return
    try {
      const handle = await navigator.wakeLock.request('screen')
      if (player.hidden || lock) return void handle.release()
      lock = handle
      handle.addEventListener('release', () => {
        if (lock === handle) lock = undefined
      })
    } catch {
      // La batería baja o los permisos del sistema pueden impedir el bloqueo.
    }
  }

  function updateClock() {
    clock.textContent = new Date().toLocaleTimeString('es-CO', {
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
  }

  async function close() {
    if (player.hidden) return
    clearTimeout(hideTimer)
    clearInterval(clockTimer)
    soundtrack.close()
    lock?.release().catch(() => {})
    lock = undefined
    const exiting =
      document.fullscreenElement === player ? document.exitFullscreen().catch(() => {}) : null
    player.hidden = true
    library.inert = false
    document.body.classList.remove('playing')
    renderer.stop()
    await exiting
    if (player.hidden) previousFocus?.focus({ preventScroll: true })
  }

  function updateScreenButton() {
    const full = document.fullscreenElement === player
    setButton(
      fullscreen,
      full ? 'shrink' : 'expand',
      full ? 'Salir de pantalla completa' : 'Pantalla completa',
    )
  }

  function toggleScreen() {
    if (document.fullscreenElement === player) document.exitFullscreen().catch(() => {})
    else if (document.fullscreenEnabled) {
      // El modo de ventana completa sigue funcionando sin la API de pantalla completa.
      player.requestFullscreen().catch(() => {
        fullscreen.hidden = true
      })
    }
  }

  function open(playlist, start) {
    previousFocus = document.activeElement
    library.inert = true
    document.body.classList.add('playing')
    list = playlist
    scene = start
    player.hidden = false
    player.focus({ preventScroll: true })
    fullscreen.hidden = !document.fullscreenEnabled
    updateScreenButton()
    updateFit()
    if (options.music && !scene.music && options.interval && list.some((item) => item.music))
      soundtrack.prepare()
    paused = false
    change(0)
    setButton(pause, 'pause', 'Pausar')
    reveal()
    toggleScreen()
    keepAwake()
    clock.hidden = !options.clock
    if (options.clock) {
      updateClock()
      clockTimer = setInterval(updateClock, 1000)
    }
    for (const arrow of controls.querySelectorAll('.transport [data-icon]')) {
      arrow.hidden = list.length < 2
    }
  }

  fit.onclick = () => {
    options.fit = !options.fit
    persist()
    updateFit()
  }
  sound.onclick = () => {
    options.music = !options.music
    persist()
    updateSound()
  }
  document.addEventListener('visibilitychange', updateSound)
  document.addEventListener('visibilitychange', keepAwake)
  document.addEventListener('fullscreenchange', updateScreenButton)
  fullscreen.onclick = toggleScreen
  pause.onclick = () => setPaused(!paused)
  player.querySelector('#exit').onclick = close
  player.querySelector('[data-icon="left"]').onclick = () => change(-1)
  player.querySelector('[data-icon="right"]').onclick = () => change(1)
  player.addEventListener('pointermove', reveal)
  player.addEventListener('pointerdown', (e) => {
    reveal()
    if (e.pointerType === 'touch') touch = [e.clientX, e.clientY]
  })
  player.addEventListener('pointerup', (e) => {
    if (!touch || e.pointerType !== 'touch') return
    const dx = e.clientX - touch[0]
    const dy = e.clientY - touch[1]
    touch = undefined
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.6) change(dx < 0 ? 1 : -1)
  })
  document.addEventListener('keydown', (e) => {
    if (player.hidden || e.metaKey || e.altKey || e.ctrlKey) return
    reveal()
    if (e.key === 'Escape') close()
    else if (e.key === 'ArrowRight') change(1)
    else if (e.key === 'ArrowLeft') change(-1)
    else if (e.key === ' ' && !e.target.closest('button')) setPaused(!paused)
    else if (e.key.toLowerCase() === 'f') toggleScreen()
    else return
    e.preventDefault()
  })
  return { open }
}
