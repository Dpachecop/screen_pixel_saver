import { seed } from '../scenes/pixel.js'

// El marco usa una muestra pequeña de la paleta. Se prepara una vez por escena
// y queda detrás del lienzo original, sin alterar su tamaño ni sus píxeles.
export function backdrop(target) {
  const ctx = target.getContext('2d', { alpha: false })
  const { width, height } = target
  const palette = document.createElement('canvas')
  palette.width = 8
  palette.height = 8
  const pixels = palette.getContext('2d')
  const base = document.createElement('canvas')
  base.width = width
  base.height = height
  const paint = base.getContext('2d')
  const random = seed(423)
  const dust = Array.from({ length: 90 }, () => [random(0, width), random(0, height), random(0, 6)])
  let nextFrame = 0

  function prepare(source) {
    pixels.imageSmoothingQuality = 'high'
    pixels.drawImage(source, 0, 0, 8, 8)
    paint.drawImage(palette, -width * 0.1, -height * 0.1, width * 1.2, height * 1.2)
    const shade = paint.createLinearGradient(0, 0, 0, height)
    shade.addColorStop(0, '#09091ade')
    shade.addColorStop(0.36, '#140c303d')
    shade.addColorStop(0.64, '#140c303d')
    shade.addColorStop(1, '#09091aea')
    paint.fillStyle = shade
    paint.fillRect(0, 0, width, height)
    nextFrame = -Infinity
  }

  function draw(t) {
    if (t < nextFrame) return
    nextFrame = t + 0.13
    ctx.drawImage(base, 0, 0)
    for (const [u, v, phase] of dust) {
      const x = Math.round(u + 3 * Math.sin(t * 0.2 + phase))
      const y = Math.round(v + height - ((t * (0.8 + phase * 0.28)) % height)) % height
      const light = 0.45 + 0.4 * Math.sin(t * 0.75 + v)
      ctx.fillStyle = phase > 3 ? '#ffeec2' : '#ebdbff'
      ctx.globalAlpha = light * 0.85
      ctx.fillRect(x, y, 1, 1)
      if (phase > 5 && light > 0.64) {
        ctx.globalAlpha = light * 0.38
        ctx.fillRect(x - 1, y, 3, 1)
        ctx.fillRect(x, y - 1, 1, 3)
      }
    }
    ctx.globalAlpha = 1
  }
  return { prepare, draw }
}
