import { brush, layer, seed } from './pixel.js'

// The forest and the frog use separate pixel grids.
const W = 480
const H = 270
const SHORE = 116
const X = 246
const { sin, cos, round, sqrt, PI } = Math
const sides = [-1, 1]

// A small radius correction keeps a flat edge on the larger pixel grid.
function pixels(ctx) {
  const { rect, line } = brush(ctx)
  function oval(x, y, rx, ry, color) {
    ctx.fillStyle = color
    for (let i = -ry; i <= ry; i++) {
      const r = round(rx * sqrt(1 - (i / (ry + 0.28)) ** 2))
      ctx.fillRect(round(x) - r, round(y) + i, 2 * r + 1, 1)
    }
  }
  return { rect, oval, line }
}

function grove(ctx, random) {
  const { rect, oval, line } = pixels(ctx)
  const sky = ['#2cae89', '#40cb92', '#70df99', '#98eba2', '#cff7a5', '#fff7a1']
  for (let i = 0; i < sky.length; i++) oval(218, 80, 320 - 48 * i, 160 - 19 * i, sky[i])

  // Backlit trees and layers of leaf clusters, with a clearing over the crown.
  function foliage(x, y, size, palette) {
    oval(x, y, size, round(size * 0.55), palette[0])
    for (let j = 0; j < 22; j++) {
      const dx = (random() * 2 - 1) * size
      const dy = (random() - 0.72) * sqrt(size * size - dx * dx)
      const r = round(size * (0.12 + random() * 0.3))
      oval(x + dx, y + dy, r, round(r * 0.65), palette[j < 11 ? 0 : 1])
      if (j >= 12) {
        for (let i = 0; i < 5; i++) {
          const ax = x + dx + (random() - 0.5) * 2 * r
          const ay = y + dy - r * 0.6 + random() * 4
          line(ax, ay, ax + random() * 4, ay - random() * 3, palette[2], 1 + round(random()))
        }
      }
    }
  }

  for (const side of sides) {
    for (let i = 0; i < 7; i++) {
      const x = 208 + side * (42 + i * 28 + random() * 20)
      const color = i < 2 ? '#7adf9c' : '#3bbd92'
      const lean = round(random() * 27 - 14)
      line(x, 100, x + lean, -8, color, 5 + i * 2)
      line(x + lean * 0.45, 62, x + lean - side * 23, 31, color, 4)
      line(x + lean - side * 23, 31, x + lean - side * 66, 9, color, 3)
    }
    for (let i = 0; i < 12; i++) {
      const x = 210 + side * (i * 21 + random() * 12)
      foliage(x, 103 - i * 3, 18, ['#29a78b', '#52cc84', '#95ec93'])
      foliage(x, 8 + i * 5, 25, ['#39b083', '#63ce7d', '#b6ee87'])
    }
  }
  for (let x = 0; x < W; x += 20) {
    foliage(x, 112 - Math.abs(x - 232) * 0.08 - random() * 7, 24, ['#157478', '#168e76', '#5dd580'])
  }

  for (const side of sides) {
    const left = side === 1
    const edge = left ? 0 : W
    const x = left ? 62 : 401
    const shade = '#0b4756'
    line(x - 18, 72, x - 12 + 19 * side, 13, shade, 33)
    line(x - 12 + 19 * side, 24, x - 14 + 10 * side, -39, shade, 32)
    line(x - 4, 67, x + 51 * side, 20, shade, 15)
    line(x + 51 * side, 20, x + 97 * side, 12, shade, 9)
    line(x + side * 11, 60, x + 53 * side, 25, '#197769', 3)
    for (let j = 0; j < 8; j++) {
      foliage(edge + side * j * 26, (left ? 39 : 56) - j * 8, 31, ['#085360', '#0f7569', '#3ab877'])
    }
    for (let j = 0; j < 5; j++) {
      foliage(edge + side * j * 26, 103 - (5 - j) * 4, 28, ['#074355', '#095c59', '#209e65'])
    }

    for (let i = 0; i < 4; i++) {
      const x0 = edge + side * (38 + i * 37 + random() * 13)
      const len = 95 - i * 16 + random() * 21
      for (let y = 1; y < len; y++) {
        const u = x0 + sin(y / 7) * 2
        rect(u, y, 2, 1, shade)
        if (y % 7 === 0) {
          const dx = (y % 14 ? 1 : -1) * 4
          oval(u + dx, y, 3, 3, '#0a695c')
          line(u + dx, y, u + 1.5 * dx, y + 5, '#0a695c', 2)
          line(u + dx, y, u + 1.4 * dx, y - 2, '#63c57d')
        }
      }
    }
    for (let j = 0; j < 7; j++) {
      foliage(edge + side * j * 22, 16 - j * 5, 24, ['#073f50', '#09575a', '#0a8269'])
    }
  }
  for (let x = 0; x < W; x += 2) {
    const near = Math.abs(x - 246) > 126
    const h = random() * (near ? 17 : 9)
    line(x, SHORE, x + h * (random() - 0.5), SHORE - h, near ? '#0a5154' : '#14736b', 2)
  }
  // Slanting strips of sunshine.
  for (const [x, width, alpha] of [
    [173, 12, '38'],
    [192, 4, '5b'],
    [207, 39, '48'],
    [252, 7, '38'],
    [274, 23, '20'],
    [341, 3, '52'],
    [347, 19, '25'],
  ]) {
    for (let y = 0; y < SHORE; y++) rect(x - y * 0.61, y, width + y / 11, 1, '#fffcb4' + alpha)
  }
}

function lily(ctx, x, y, radius, cut, light) {
  const { rect, line, oval } = pixels(ctx)
  const h = round(radius * 0.25)
  const colors = light
    ? ['#0b554c', '#319450', '#79c432', '#9ad936', '#dafa75']
    : ['#073e51', '#15665c', '#2baa64', '#4fbf54', '#9ae76b']
  for (let i = -h; i <= h; i++) {
    const r = round(radius * sqrt(1 - (i / (h + 0.18)) ** 2))
    const gap = Math.max(0, 0.38 * i)
    const notch = i > 0 ? (radius * 0.3 + 2.42 * i) * cut : r
    for (const [a, b] of [
      [-r, Math.min(r, notch - gap)],
      [Math.max(-r, notch + gap), r],
    ]) {
      if (b <= a) continue
      const w = round(b) - round(a)
      const x0 = x + round(a)
      rect(x0, y + i, w, 3 + round(h * 0.19), colors[0])
      rect(x0, y + i, w, 2 + round(h * 0.13), colors[1])
      rect(x0, y + i, w, 2, colors[4])
      rect(x0 + 2, y + i, Math.max(0, w - 4), 1, colors[i < h / 2 ? 2 : 3])
    }
  }
  for (let i = 0; i < 8; i++) {
    const angle = (i * PI) / 4 - 0.1
    const px = x + radius * cos(angle) * 0.86 * cut
    const py = y + h * sin(angle) * 0.86
    line(x, y, px, py, '#08484039')
    line(x, y + 1, px, py + 1, '#e7ff8a42')
  }
  for (const [dx, dy, r] of [
    [-0.72, 0.21, 3],
    [-0.64, 0.32, 1],
    [0.49, -0.56, 2],
  ]) {
    const px = x + dx * radius
    const py = y + dy * h
    oval(px, py + 1, r, 1, '#0a735b')
    oval(px, py, r, 1, '#caff98')
    rect(px - 1, py - 1, 2, 1, '#fffddf')
  }
}

function lotus(ctx, x, y, size) {
  const { rect, oval } = pixels(ctx)
  oval(x, y + 1, size, 3, '#17495880')

  function petal(lean, height, width) {
    const h = round(height * size)
    for (let i = 0; i <= h; i++) {
      const u = i / h
      const r = round(size * width * sin(PI * u) ** 0.76)
      const ax = x + lean * size * (u + u * u) * 0.5
      rect(ax - r, y - i, r * 2 + 1, 1, u < 0.42 ? '#d53477' : '#ff749f')
      rect(ax - r * 0.6, y - i, r * 1.4 + 1, 1, u < 0.35 ? '#f24d88' : '#ffb0c3')
      if (u > 0.69) rect(ax - r * 0.5, y - i, r + 1, 1, '#fff0df')
    }
  }

  for (const d of sides) petal(d * 0.66, 0.86, 0.3)
  petal(0, 1.13, 0.3)
  for (const d of sides) {
    petal(d * 0.98, 0.54, 0.41)
    petal(d * 0.35, 0.7, 0.29)
  }
  oval(x, y - round(size * 0.32), round(size * 0.34), round(size * 0.19), '#ffad2c')
  oval(x, y - round(size * 0.39), round(size * 0.24), round(size * 0.12), '#fff79c')
  for (const d of sides) petal(d * 0.73, 0.33, 0.42)
  petal(0, 0.28, 0.36)
}

function pondBank(ctx) {
  const random = seed(13227)
  const { rect, line, oval } = pixels(ctx)
  const trees = layer((c) => grove(c, random), W, SHORE)
  ctx.drawImage(trees, 0, 0)
  for (let i = 0; i < H - SHORE; i++) {
    const y = SHORE + i
    const dx = (random() - 0.5) * (9 + i / 1.7)
    const src = SHORE - 1 - round(i * 0.72)
    rect(0, y, W, 1, '#0b4756')
    ctx.drawImage(trees, 0, src, W, 1, round(dx), y, W, 1)
    rect(0, y, W, 1, i < 12 ? '#0f778a55' : '#0764887d')
    if (i > 63) rect(0, y, W, 1, i > 115 ? '#0c265c7a' : '#09346055')
    for (let j = 0; j < 6; j++) {
      rect(random() * W, y, 3 + random() * 22, 1, j < 3 ? '#082e5938' : '#66ffe54c')
    }
  }
  for (const [x, y, r, side, flower] of [
    [112, 133, 28, 1, 10],
    [60, 139, 23, -1],
    [384, 137, 25, 1],
    [35, 172, 57, -1],
    [400, 166, 57, -1, 18],
    [340, 183, 26, 1],
    [441, 198, 47, 1],
    [79, 192, 23, 1],
    [115, 211, 54, -1, 25],
    [62, 229, 38, 1],
    [365, 241, 62, 1, 23],
    [446, 263, 80, -1],
    [168, 267, 67, 1],
  ]) {
    oval(x, y + 5, r + 3, round(r / 4), '#071f4970')
    if (flower) {
      for (let i = 0; i < flower; i++) {
        rect(x - random() * flower, y + flower + i, random() * flower * 1.4, 1, '#f7a9bf66')
      }
    }
    lily(ctx, x, y, r, side, false)
    if (flower) lotus(ctx, x, y - 1, flower)
  }
  // Arching reeds frame the lower corners.
  for (const side of sides) {
    const edge = side === 1 ? 0 : W
    for (let i = 0; i < 28; i++) {
      const x = edge + side * random() * 79
      const lean = (random() - 0.37) * 50 * side
      const h = round(30 + random() * (119 - Math.abs(edge - x)))
      for (let j = 0; j < h; j++) {
        const u = j / h
        const blade = x + lean * u * u
        const w = round(8 * (1 - u * u))
        rect(blade, H - j, w, 1, i < 14 ? '#064754' : '#072941')
        rect(blade, H - j, w / 4, 1, i < 14 ? '#14806e' : '#0a4754')
      }
    }
    for (const [px, h] of [
      [19, 127],
      [41, 99],
    ]) {
      const x = edge + side * px
      const y = H - h + side * 12
      line(x, y, x - side * 8, H, '#092d40', 3)
      rect(x, y - 28, 2, 10, '#0d3146')
      rect(x - 3, y - 21, 8, 27, '#472c46')
      rect(x - 2, y - 21, 5, 23, '#a35242')
      rect(x - 2, y - 21, 2, 11, '#de8251')
    }
  }
}

const ink = '#113137'
const shadow = '#148955'
const leaf = '#5cc838'
const lime = '#abe941'
const shine = '#e9ff7d'

function prince(ctx) {
  ctx.translate(42, 69)
  const { oval, rect, line } = pixels(ctx)
  // Feet and haunches.
  for (const d of sides) {
    oval(26 * d, -10, 11, 10, ink)
    oval(26 * d, -10, 9, 8, shadow)
    oval(28 * d, -12, 7, 6, leaf)
    oval(30 * d, -14, 4, 3, lime)
    oval(31 * d, -15, 2, 1, shine)
    oval(26 * d, -2, 9, 4, ink)
    oval(26 * d, -2, 7, 2, shadow)
    for (let i = 0; i < 3; i++) {
      oval((22 + 5 * i) * d, -2, 2, 1, leaf)
    }
  }
  oval(0, -14, 25, 17, ink)
  oval(0, -14, 23, 15, shadow)
  oval(0, -16, 22, 15, leaf)
  oval(0, -11, 17, 12, '#f4c86e')
  oval(0, -10, 16, 9, '#fff9b8')

  // Soft scalloped silhouette of the head and eyes.
  for (const [inset, dy, color] of [
    [0, 0, ink],
    [2, 0, shadow],
    [3, -1, leaf],
    [5, -3, lime],
  ]) {
    oval(0, -27 + dy, 31 - inset, 17 - inset, color)
    for (const d of sides) {
      oval(16 * d, -39 + dy / 2, 13 - inset, 13 - inset, color)
      oval(16 * d, -30 + dy, 14 - inset, 12 - inset, color)
    }
  }
  oval(0, -26, 25, 10, lime)
  for (const d of sides) {
    oval(16 * d, -40, 10, 10, shine)
    oval(16 * d, -39, 10, 9, lime)
    oval(22 * d, -26, 5, 3, '#ff8c72')
    oval(22 * d, -27, 4, 1, '#ffb992')
    rect(18 * d, -27, 2, 1, '#ffe4ad')
    rect(3 * d - 1, -31, 2, 2, '#3b8734')
    oval(27 * d, -33, 1, 1, shadow)
    rect(26 * d - 1, -30, 2, 1, shadow)
    // Elbows with splayed fingers.
    line(18 * d - 4, -12, 14 * d - 4, -5, ink, 9)
    line(18 * d - 3, -13, 14 * d - 3, -5, shadow, 7)
    line(17 * d - 2, -13, 14 * d - 2, -5, leaf, 5)
    line(17 * d - 1, -12, 14 * d - 1, -5, lime, 3)
    for (const pass of [0, 1]) {
      for (let i = 0; i < 3; i++) {
        const x = (10 + i * 4) * d
        const y = i === 1 ? 0 : -1
        oval(x, y, pass ? 2 : 3, pass ? 2 : 3, pass ? leaf : ink)
        if (pass) oval(x, y - 1, 2, 1, shine)
      }
    }
  }

  // A tiny jewelled crown.
  rect(-9, -49, 19, 8, '#733436')
  rect(-8, -48, 17, 6, '#ee802b')
  rect(-8, -48, 17, 3, '#ffdc37')
  for (const i of [-1, 0, 1]) {
    const x = i * 9
    const y = i ? -53 : -57
    for (let j = y; j < -47; j++) {
      const a = x - i * (j - y) * 0.27
      const r = round((j - y) * 0.44)
      rect(a - r - 1, j, r * 2 + 3, 1, '#733436')
      rect(a - r, j, r * 2 + 1, 1, '#ffdc37')
    }
    oval(x, y, 2, 2, '#733436')
    oval(x, y, 1, 1, '#fff498')
  }
  rect(-7, -44, 15, 1, '#ffdb34')
  rect(-6, -49, 2, 4, '#fff498')
  oval(0, -46, 2, 2, '#de5844')
  rect(-1, -47, 2, 2, '#ffa593')
}

function face(ctx, cycle) {
  const { oval, rect, line } = pixels(ctx)
  const gaze = cycle > 4 && cycle < 6.5 ? -1 : 0
  for (const d of sides) {
    const x = 16 * d
    const blink = Math.abs(cycle - 2.5 - d * 0.04) < 0.11 || (cycle > 6.64 && cycle < 7.03)
    if (blink) {
      line(x - 5, -38, x, -41, ink, 2)
      line(x, -41, x + 5, -38, ink, 2)
    } else {
      oval(x, -39, 8, 8, '#fffabd')
      oval(x + gaze, -39, 7, 7, ink)
      oval(x + gaze, -36, 5, 3, '#995035')
      oval(x + gaze, -38, 6, 5, '#252335')
      rect(x + gaze - 4, -44, 4, 4, '#fffffc')
      rect(x + gaze + 2, -40, 2, 2, '#fffdec')
      rect(x + gaze + 1, -35, 2, 1, '#ffc457')
    }
  }
  if (cycle > 5.57 && cycle < 6.68) {
    oval(0, -24, 5, 5, ink)
    oval(0, -22, 3, 2, '#ff7981')
  } else {
    rect(-6, -25, 13, 2, ink)
    for (const d of sides) {
      rect(d * 6 - 1, -26, 3, 2, ink)
      rect(d * 8 - 1, -28, 2, 3, ink)
    }
  }
}

function sparkle(rect, x, y, size) {
  if (size < 1) return
  rect(x, y - size, 1, 2 * size + 1, '#fffed5')
  rect(x - size + 1, y, size * 2 - 1, 1, '#fffed5')
}

function fireflies(ctx, t) {
  const { oval, rect } = pixels(ctx)
  for (let i = 0; i < 32; i++) {
    const x = ((i * 137 + 16) % W) + 5 * cos(t * 0.68 + i)
    const y = 13 + ((i * 31) % 131) + 6 * sin(t + i)
    const strength = sin(t * 1.4 + i * 19.3)
    if (strength < -0.25) continue
    oval(x, y, 6, 6, '#ebff5a1f')
    oval(x, y, 3, 3, '#f6ff6855')
    if (strength > 0.93) sparkle(rect, x, y, 3)
    else rect(x, y, 2, 2, '#ffff91')
  }
  for (let i = 0; i < 45; i++) {
    const x = ((i * 151) % W) + 6 * sin(t + i)
    const y = 121 + ((i * 37) % 143)
    const width = 4 + 5 * sin(2 * t + i * 0.92)
    if (width > 8.7) sparkle(rect, x, y, 3)
    if (width > 0) rect(x, y, width, 1, '#cffff2a6')
  }
}

function bug(ctx, x, y, t) {
  const { rect, oval, line } = pixels(ctx)
  const flap = 0.25 + 0.75 * Math.abs(cos(t * 26))
  oval(x, y, 16, 15, '#fff27719')
  oval(x, y, 11, 10, '#fff57526')
  for (const d of sides) {
    oval(x - 1 + d * 3, y - 5 * flap, 4, round(6 * flap), '#e6fffd')
    line(x + 1, y - 1, x + 3 + d * 3, y - 7, ink)
  }
  oval(x - 3, y, 6, 4, ink)
  oval(x - 4, y, 4, 3, '#ffa634')
  oval(x - 5, y - 1, 3, 2, '#fff573')
  oval(x + 3, y - 1, 4, 4, ink)
  rect(x + 4, y - 3, 2, 2, '#ffffff')
}

let art
export function pond(ctx, t) {
  if (!art) {
    art = {
      bank: layer(pondBank),
      frog: layer(prince, 85, 74),
      pad: layer((c) => lily(c, 113, 33, 108, 1, true), 226, 72),
    }
  }
  ctx.save()
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(art.bank, 0, 0)
  fireflies(ctx, t)
  const { oval, line, rect } = pixels(ctx)
  const phase = t % 10
  const landing = Math.max(0, phase - 6.65)
  const bob = 5 * sin(landing * 15) * Math.exp(-landing * 4)
  const y = 190 + round(2 * sin(1.7 * t) + bob)
  const jump = Math.max(0, 1 - ((phase - 6.21) / 0.44) ** 2)
  oval(X, y + 8, 112, 29, '#04174870')
  ctx.drawImage(art.pad, X - 113, y - 33)
  oval(X, y + 1, 80 - jump * 14, 12, '#24774699')

  // The firefly circles, then the frog springs up and flicks out its tongue.
  const base = y - 2 - round(21 * jump + 1.25 * cos(t * 3.2))
  ctx.drawImage(art.frog, X - 84, base - 138, 170, 148)
  ctx.save()
  ctx.translate(X, base)
  ctx.scale(2, 2)
  face(ctx, phase)
  ctx.restore()
  const reach = Math.max(0, 1 - Math.abs(phase - 6.21) / 0.19)
  if (reach > 0) {
    const x = X + reach * (150 - X)
    const tip = base - 48 + reach * (88 - base + 48)
    line(X - 3, base - 51, x - 3, tip - 3, '#a63659', 7)
    line(X - 2, base - 50, x - 2, tip - 2, '#ff8190', 5)
    oval(x, tip, 6, 5, '#ff8190')
    if (phase >= 6.21 && reach > 0.08) bug(ctx, x, tip, t)
  }
  if (phase < 6.21) bug(ctx, 118 + 32 * cos(phase * 2), 93 + 22 * sin(phase * 3), t)
  if (phase > 7.5) bug(ctx, -20 + (phase - 7.5) * 68, 93 + 22 * sin((phase - 10) * 3), t)

  if (landing > 0 && landing < 1) {
    for (const d of sides) {
      sparkle(rect, X + d * 27, base - 114 - landing * 18, round(6 * sin(landing * PI)))
      for (let i = 0; i < 3; i++) {
        const u = landing * (1.6 + i * 0.4)
        if (u >= 1) continue
        const x = X + (98 + u * (28 + 8 * i)) * d
        const dy = (42 - 9 * i) * 4 * u * (1 - u)
        oval(x, y - dy, 3 - i, 4 - i, '#49dcdc')
        rect(x - 1, y - dy - 2, 2, 2, '#eaffff')
      }
    }
  }
  ctx.restore()
}
