import { backdrop } from './backdrop.js'

// Los módulos de dibujo son funciones puras respecto a la interfaz.
// Un solo reloj comparte la línea de tiempo de las miniaturas visibles.
const sources = import.meta.glob('../scenes/*.js', { eager: true })

function surface(canvas, ambient, frame) {
  const glow = ambient?.getContext('2d', { alpha: false })
  let needsGlow = true
  const ctx = canvas.getContext('2d', { alpha: false })
  ctx.imageSmoothingEnabled = false
  let scene
  return {
    set(next) {
      needsGlow = true
      scene = next
      canvas.style.objectPosition = next.focus + '% 50%'
    },
    draw(t) {
      ctx.save()
      sources['../scenes/' + scene.id + '.js'][scene.id](ctx, t)
      ctx.restore()
      // Una copia diminuta proporciona los colores del fondo sin redibujar la escena.
      if (needsGlow) {
        glow?.drawImage(canvas, 0, 0, ambient.width, ambient.height)
        frame?.prepare(canvas)
        needsGlow = false
      }
      frame?.draw(t)
    },
  }
}

export function createRenderer(options) {
  const items = new Map()
  const player = surface(
    document.querySelector('#player canvas'),
    null,
    backdrop(document.querySelector('#glow')),
  )
  let elapsed = 0
  let last = performance.now()
  let request = 0
  let playing = false
  let paused = false
  let visibleSeconds = 0
  let onAdvance

  function schedule() {
    if (!document.hidden && !request) request = requestAnimationFrame(frame)
  }

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const item = items.get(entry.target)
      item.visible = entry.isIntersecting
      if (item.visible) item.due = 0
    }
    schedule()
  })

  function frame(now) {
    request = 0
    if (document.hidden) return
    const delta = (now - last) / 1000
    if (playing) {
      if (paused) return
      if (delta >= 1 / 25) {
        last = now
        elapsed += delta * options.speed
        visibleSeconds += delta
        if (options.interval && visibleSeconds >= options.interval) onAdvance()
        else player.draw(elapsed)
      }
      schedule()
      return
    }
    last = now
    elapsed += delta * options.speed
    let pending = false
    // Una portada costosa no debe dejar miniaturas visibles sin su primer dibujo.
    const ready = [...items.values()]
      .filter((item) => item.visible && (item.due === 0 || (options.previews && now >= item.due)))
      .sort((a, b) => a.due - b.due)
    const start = performance.now()
    for (const item of ready) {
      item.surface.draw(elapsed)
      item.due = now + (item.hero ? 50 : 165)
      if (performance.now() - start > 15) {
        pending = true
        break
      }
    }
    if (pending || options.previews) schedule()
  }

  document.addEventListener('visibilitychange', () => {
    cancelAnimationFrame(request)
    request = 0
    last = performance.now()
    schedule()
  })

  return {
    preview(canvas, scene, hero = false) {
      if (!items.has(canvas)) {
        items.set(canvas, {
          surface: surface(canvas, hero ? document.querySelector('#skyline') : null),
          hero,
          due: 0,
          visible: false,
        })
        observer.observe(canvas)
      }
      const item = items.get(canvas)
      item.surface.set(scene)
      item.due = 0
      schedule()
    },
    refresh() {
      last = performance.now()
      schedule()
    },
    play(scene, advance) {
      playing = true
      onAdvance = advance
      player.set(scene)
      player.draw(elapsed)
      last = performance.now()
      visibleSeconds = 0
      schedule()
    },
    pause(value) {
      paused = value
      last = performance.now()
      schedule()
    },
    stop() {
      playing = paused = false
      last = performance.now()
      schedule()
    },
  }
}
