// Las capas fijas se componen una sola vez, a la resolución lógica de la escena.
export function layer(draw, width = 480, height = 270) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  ctx.imageSmoothingEnabled = false
  draw(ctx)
  return canvas
}

export function seed(value) {
  return (min = 0, max = 1) => {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0
    return min + (max - min) * (value / 4294967296)
  }
}

export function brush(ctx) {
  const round = Math.round
  function rect(x, y, w, h, color) {
    ctx.fillStyle = color
    ctx.fillRect(round(x), round(y), round(w), round(h))
  }
  function gradient(y, end, colors) {
    const g = ctx.createLinearGradient(0, y, 0, end)
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
    rect(0, y, ctx.canvas.width, end - y, g)
  }
  return { ...shapes(rect), gradient }
}

// El mismo trazado sirve para Canvas y para capas escritas píxel a píxel.
export function shapes(rect) {
  const round = Math.round
  function line(x, y, x2, y2, color, size = 1) {
    const steps = Math.ceil(Math.max(Math.abs(x - x2), Math.abs(y - y2))) || 1
    for (let i = 0; i <= steps; i++) {
      rect(x + ((x2 - x) * i) / steps, y + ((y2 - y) * i) / steps, size, size, color)
    }
  }
  function oval(x, y, rx, ry, color) {
    ry = Math.max(round(ry), 1)
    for (let i = -ry; i <= ry; i++) {
      const dx = round(rx * Math.sqrt(1 - (i / ry) ** 2))
      rect(x - dx, y + i, dx * 2 + 1, 1, color)
    }
  }
  return { rect, line, oval }
}
