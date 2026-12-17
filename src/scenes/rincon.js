// Rincón del Mar, San Onofre. Última hora de luz vista desde la bahía.
import { brush, layer, seed } from './pixel.js'

const { round, abs, sin, cos, PI } = Math
const horizon = 131
const sun = 197
const plum = '#302149'
const violet = '#54284b'

function heaven(ctx) {
  const { gradient, rect, oval } = brush(ctx)
  const rand = seed(3436)
  gradient(0, horizon, ['#483785', '#b1539c', '#fb7288', '#ffa264', '#ffed94'])
  const glow = ctx.createRadialGradient(sun, 110, 21, sun, 110, 110)
  glow.addColorStop(0, '#ffd849')
  glow.addColorStop(1, '#ff864200')
  rect(0, 0, 480, horizon, glow)
  for (let i = 0; i < 53; i++) rect(rand(0, 480), rand(0, 33), 1, 1, '#ffdfc58c')

  function cloud(x, y, w, h, colors) {
    const shapes = []
    for (let i = 0; i < 38; i++) {
      const k = rand(-1, 1),
        height = h * (1 - k * k)
      const r = height * rand(0.07, 0.38) + 1
      const cy = y - r - height * rand(0, 0.48)
      shapes.push([x + k * w, cy, r])
    }
    const side = Math.sign(x - sun)
    for (let i = 0; i < colors.length; i++) {
      for (const [a, b, r] of shapes) {
        oval(a + i * side * r * 0.18, b + 0.09 * i * r, r * 1.7, r, colors[i])
      }
    }
    for (const [a, b, r] of shapes) {
      if (r < 5) continue
      oval(a + r * side * 0.5, b + r * 0.75, r * 1.3, r * 0.4, colors[3])
      oval(a + r * side * 0.7, b + r * 0.7, r * 1.25, r * 0.42, colors[4])
    }
    for (let i = 0; i < 60; i++) {
      const k = rand(-1.15, 1.15)
      const c = colors[round(rand(0, colors.length - 1))]
      rect(x + k * w, y + rand(-h * 0.26, 3), rand(2, w * 0.32), 1, c)
    }
  }
  for (const [x, y, w, h] of [
    [18, 58, 108, 76],
    [72, 48, 105, 37],
    [338, 63, 107, 58],
    [466, 50, 95, 92],
  ]) {
    cloud(x, y, w, h, ['#ffab91', '#e46296', '#aa4788', '#7a3c83', '#613982'])
  }
  for (const [x, y, w, h] of [
    [18, 92, 95, 44],
    [89, 93, 58, 31],
    [352, 111, 113, 48],
    [415, 86, 119, 42],
  ]) {
    cloud(x, y, w, h, ['#ffdb79', '#ff985e', '#f96b75', '#dc507b', '#bd4681'])
  }
  for (let i = 0; i < 250; i++) {
    const y = rand(20, 121),
      x = rand(0, 480)
    const col = y < 56 ? '#ff8b9a7a' : y < 95 ? '#ffab708c' : '#ffed878c'
    rect(x, y, rand(1, 31), 1, col)
  }
  oval(sun, 108, 24, 24, '#fff3a4')
  oval(sun, 108, 23, 23, '#ffffd5')
  for (const [x, y, w] of [
    [151, 110, 38],
    [205, 118, 59],
    [163, 123, 49],
    [180, 126, 30],
  ])
    rect(x, y, w, 1, '#ffcb6d')
  // Manglares lejanos a la izquierda.
  for (let x = 0; x < 169; x++) {
    const k = 1 - x / 169
    const r = rand(0.6, 3.3) * k
    const y = 131 - k * (9 + 5 * sin(x / 20) + 3 * cos(x / 7)) + rand(-1, 1)
    rect(x, y, 1, horizon - y + 1, '#64406d')
    oval(x, y, r, r, '#80406c')
  }
  for (let i = 0; i < 100; i++) {
    const x = rand(0, 121)
    oval(x, 130 - rand(0, 5) * (1 - x / 122), rand(1, 7), rand(0.4, 3), '#472b5e')
  }
}

function palm(ctx, x0, y0, x, y, r) {
  const { rect, line, oval } = brush(ctx)
  const rand = seed(x)
  for (let i = 0; i < y0 - y; i++) {
    const k = i / (y0 - y),
      w = round(r * (0.09 + 0.08 * k))
    const a = x0 + (x - x0) * (1 - k) ** 1.6
    rect(a - w / 2, y + i, w + 1, 1, plum)
    rect(a - w / 2 + 1, y + i, w * 0.5, 1, i % 5 ? '#753447' : '#af4e45')
    if (i % 4) rect(a - w / 2, y + i, 1, 1, '#f77b4a')
  }
  const tones = ['#192548', '#20364c', '#16515a', '#32705c', '#c39652']
  for (let j = 0; j < 15; j++) {
    const angle = (j * 2 * PI) / 15
    const dx = cos(angle) * r * rand(0.83, 1.22)
    const dy = sin(angle) * r * 0.5 + r * 0.21
    const lean = Math.sign(dx),
      bend = rand(0.15, 0.39) * r
    const shade = dy < 0 ? 1 : 0
    for (let i = 0; i < r; i++) {
      const k = i / r,
        arc = sin(PI * k)
      const u = x + dx * k + lean * r * 0.18 * arc,
        v = y + dy * k - bend * arc
      const length = rand(0.16, 0.31) * r * arc + 1
      const tilt = length * lean * (dy > r * 0.22 ? -0.62 : 0.6)
      if (rand() > 0.3) {
        line(u, v, u + tilt, v + length, tones[shade])
        if (i % 2) line(u, v, u + 0.62 * tilt, v + length * 0.68, tones[shade + 1])
      }
      rect(u, v, 2, 1, tones[shade + 2])
      if (j % 2 && dy < 0) rect(u, v - 1, 1, 1, tones[shade + 3])
    }
  }
  for (let i = 0; i < 4; i++) oval(x + rand(-3, 3), y + rand(1, 5), r * 0.05, r * 0.062, violet)
}

function village(ctx) {
  const { rect, line, oval } = brush(ctx)
  const rand = seed(532)
  for (let x = 230; x < 480; x += 2) {
    const y = 129 - Math.min(44, (x - 230) * rand(0.22, 0.72))
    const r = rand(2, 8)
    rect(x, y, 4, 131 + (x - 226) * 0.13 - y, '#184961')
    oval(x, y, r, r, '#286365')
    oval(x - 2, y - 2, r * 0.72, r * 0.67, '#54805d')
    oval(x - 3, y - 4, r * 0.48, r * 0.35, '#c9ab54')
  }
  for (let i = 0; i < 16; i++) {
    const x = round(rand(248, 480))
    const r = rand(10, 24)
    palm(ctx, x, 130, round(x + rand(-20, 20)), 118 - r * rand(1, 2), r)
  }
  for (let x = 218; x < 480; x++) {
    const y = round(130 + (x - 218) * 0.14 + 2 * sin(x * 0.065))
    rect(x, y, 1, 5, '#ffce80')
    rect(x, y + 3, 1, 2, '#fffed6')
    for (let i = 0; i < 6; i++) {
      const v = rand(Math.max(133 - (x - 218) * 0.66, 122), y)
      rect(x, v, 2, y - v + 1, '#ffe394')
    }
    if (rand() < 0.6) rect(x, y - rand(0, 4), rand(1, 5), 1, '#fff1a7')
  }
  // Tejados de palma y tablillas de colores iluminadas desde el oeste.
  function hut(x, y, w, h, [sunny, bright, side], floors = 1) {
    const height = h * floors
    const top = y - height
    const panel = round(w * 0.62)
    const left = x - 4
    const ridge = x + panel * 0.51
    const slope = w * 0.42
    rect(x, top, w, height, side)
    rect(x, top, panel, height, sunny)
    for (let i = 0; i < height; i++) {
      if (i % 3 === 0) rect(x, top + i, w, 1, '#361b4a4d')
      if (i % 3 === 1) rect(x, top + i, panel, 1, bright)
    }
    function window(a, b, s, t) {
      rect(a - 1, b - 1, s + 2, t + 2, plum)
      rect(a, b, s, t, '#f67b37')
      rect(a, b + 2, s, t - 2, '#ffda61')
      rect(a, b + 3, s, 2, '#fff39b')
      rect(a + s * 0.5, b, 1, t, violet)
      rect(a - 2, b + t, s + 4, 1, '#ffcb77')
    }
    for (let f = 0; f < floors; f++) {
      const a = y - f * h
      rect(x, a - h, panel, 4, '#42214782')
      rect(x + panel, a - h, w - panel, 5, '#32214b83')
      if (w > 30) window(x + 4, a - h * 0.71, w * 0.15, h * 0.4)
      window(x + panel + 3, a - h * 0.71, w * 0.15, h * 0.4)
      rect(x + panel * 0.54, a - h * 0.78, w * 0.18, h * 0.78, plum)
      rect(x + panel * 0.54 + 1, a - h * 0.78 + 1, w * 0.08, h * 0.72, '#b44732')
      for (let j = 0; j <= 3; j++) {
        const a1 = round(x - 1 + (w * j) / 3)
        rect(a1, a - h, 2, h, violet)
        rect(a1, a - h, 1, h, '#ffd47e')
      }
      if (f > 0) {
        rect(x - 3, a - 1, w + 6, 3, plum)
        rect(x - 3, a - 2, w + 6, 1, '#ffdc85')
        rect(x - 2, a - h * 0.28, w + 4, 1, '#ffdc85')
        for (let i = 0; i < w + 2; i += 3) rect(x - 2 + i, a - h * 0.28, 1, h * 0.24, plum)
      }
    }
    for (let i = left; i <= x + w + 4; i++) {
      const v = (i - left) / (ridge - left)
      const k = (i - x - w * 0.73) / (w * 0.27 + 4)
      const sideShade = i > x + panel * 0.53
      const count = round(Math.min(1, v, k > 0 ? 1 - k : 1) * slope)
      rect(i, top - count, 1, count + rand(2, 5), plum)
      rect(i, top - count, 1, count + rand(0, 3), sideShade ? '#8e3442' : '#d25536')
      for (let j = 0; j < count; j += 3) {
        const c = sideShade ? ['#ef7336', '#bd4430', '#ff9a47'] : ['#ffd974', '#ff9a43', '#ffe992']
        line(i, top - count + j, i - 1, top - count + j + rand(0, 3), c[Math.floor(rand(0, 3))])
      }
      if (i % 2) rect(i, top - count, 1, 1, '#fff297')
    }
    rect(x - 2, y, w + 6, 2, plum)
  }
  const teal = ['#23afae', '#81d9bd', '#235675']
  const coral = ['#ee5162', '#ff9878', '#972952']
  const mango = ['#ff9a35', '#ffc547', '#af3c38']
  hut(240, 132, 24, 13, mango)
  hut(260, 136, 30, 17, coral)
  palm(ctx, 301, 141, 263, 80, 28)
  hut(290, 139, 48, 23, teal)
  hut(348, 142, 47, 20, coral, 2)
  hut(414, 151, 72, 27, mango, 2)
  palm(ctx, 352, 144, 333, 61, 40)
  palm(ctx, 410, 149, 428, 41, 51)
  palm(ctx, 401, 149, 387, 83, 26)
  for (let i = 0; i < 130; i++) {
    const x = rand(282, 480)
    const y = 129 + (x - 224) * 0.097 + rand(-2, 2)
    if ((x > 299 && x < 331) || (x > 367 && x < 383) || (x > 430 && x < 467)) continue
    oval(x, y, rand(1, 4), rand(1, 5), '#104162')
    oval(x - 1, y - 2, 2, 2, '#17766b')
    rect(x - 2, y - 4, 2, 1, rand() > 0.5 ? '#9cb546' : '#ff5c58')
  }
}

function bay(ctx) {
  const { rect, gradient } = brush(ctx)
  const rand = seed(6752)
  gradient(horizon, 270, ['#ce7296', '#7676ad', '#288eba', '#13b1b9', '#057d98', '#095885'])
  for (let y = 132; y < 270; y++) {
    const w = (y - 127) * 0.42
    for (let i = 0; i < 7; i++) {
      const x = sun + rand(-w, w)
      rect(x - 6, y, rand(2, 11), 1, y < 201 ? '#ffaf60' : '#f87a699f')
    }
  }
  const tones = ['#234b8c6b', '#60f3d671', '#ff9e9080', '#1f5b864c']
  for (let i = 0; i < 2700; i++) {
    const y = rand(132, 270),
      x = rand(0, 480)
    rect(x, y, rand(1, 1 + (y - 118) * 0.12), 1, tones[i % tones.length])
  }
}

function dock(ctx) {
  const { rect, line, oval } = brush(ctx)
  const rand = seed(144)
  // Pasarela en perspectiva hacia la orilla.
  for (let j = 0; j < 9; j++) {
    const x = 354 + 14 * j
    const y = 147 + j * 5
    rect(x, y, 5, 16 + j * 1.5, plum)
    rect(x + 1, y, 1, 15, '#965143')
    rect(x - 2, y + 15 + j * 1.5, 9, 1, '#ffe5a1')
  }
  for (let j = 0; j < 39; j++) {
    const k = j / 38
    const x = 350 + 126 * k ** 1.3
    const y = 143 + 38 * k ** 1.3
    const length = 16 + k * 55
    rect(x - 1, y, 10, 6, plum)
    line(x, y, x + length, y - length * 0.23, '#b9482a', 3)
    line(x, y - 1, x + length, y - length * 0.23 - 1, j % 3 ? '#ed8738' : '#ffb949')
    rect(x, y - 1, 4, 1, '#ffeb82')
  }
  for (let i = 0; i < 8; i++) {
    const x = 322 + 25 * i
    const w = i === 0 ? 7 : 5
    const y = 177
    rect(x, y - 8, w, 26 + rand(1, 4), plum)
    rect(x + 1, y - 8, 2, 24, '#753847')
    rect(x, y - 8, 1, 22, '#f88447')
    line(x + 3, y + 16, x + 19, y - 2, plum, 3)
    rect(x - 3, y + 18, 10, 1, '#33cbbd')
    if (i > 0) line(x, y + 17, x - 12, y - 1, plum, 2)
  }
  for (let i = 0; i < 40; i++) {
    const x = 314 + i * 5
    rect(x, 170, 5, 8, plum)
    rect(x, 171, 5, 4, '#9d4142')
    rect(x, 171, 5, 1, '#ffaf55')
    line(x, 169, x + 33, 158, plum, 4)
    line(x, 169, x + 33, 158, i % 3 ? '#ec7940' : '#fb9650', 3)
    line(x, 169, x + 33, 158, '#ffdd75')
  }
  for (const x of [322, 372, 422, 472]) {
    rect(x - 1, 151, 8, 24, plum)
    rect(x, 151, 4, 22, '#954344')
    rect(x, 151, 1, 19, '#ff9955')
    oval(x + 2, 151, 4, 1, '#ffbf6f')
    for (let i = 0; i < 3; i++) rect(x - 2, 162 + i * 2, 9, 1, '#e78f62')
    for (let i = 0; i < 51; i++) {
      const v = sin((PI * i) / 50)
      rect(x + 3 + i, 158 + v * 8, 1, 2, plum)
      rect(x + 3 + i, 158 + v * 8, 1, 1, '#f39251')
    }
  }
}

function boat(ctx) {
  const { rect, oval, line } = brush(ctx)
  // Motor, toldo de lona, regala, casco y defensas.
  rect(5, 50, 5, 14, plum)
  rect(1, 45, 11, 9, plum)
  rect(2, 44, 9, 2, '#8e555d')
  rect(2, 49, 8, 2, '#c44040')
  rect(14, 6, 2, 51, plum)
  rect(14, 6, 1, 50, '#f58749')
  line(14, 12, 51, 31, violet)
  for (const x of [31, 65]) {
    line(x, 53, x + 4, 31, plum, 2)
    line(x + 1, 53, x + 5, 31, '#ffd26b')
    line(x + 15, 53, x + 5, 31, plum)
  }
  rect(23, 30, 56, 4, plum)
  for (let i = 0; i < 5; i++) {
    rect(22 + 2 * i, 30 - i, 58 - 5 * i, 1, i < 3 ? '#b82b4a' : '#ee4941')
    rect(76 - i * 3, 30 - i, 4, 1, '#ffae48')
  }
  rect(29, 25, 41, 1, '#ffe89d')
  for (let i = 0; i < 57; i += 6) rect(23 + i, 30, 4, 2, '#ffbb53')
  rect(58, 46, 14, 7, '#fff7bd')
  rect(57, 45, 11, 2, plum)
  rect(64, 43, 2, 3, plum)
  rect(69, 47, 3, 8, '#e7944a')
  line(88, 49, 93, 44, plum, 2)
  line(93, 44, 117, 39, plum, 2)
  rect(99, 43, 2, 5, plum)
  for (let i = 0; i < 117; i++) {
    const k = i / 117
    const lift = round(13 * k ** 4)
    const h = round(Math.min(15, 41 * (1 - k) + 2))
    const y = 50 - lift
    const x = i + 9
    rect(x, y, 1, h, plum)
    for (let j = 0; j < h - 2; j++) {
      let col = [
        '#ffd067',
        '#fffbdb',
        '#ffffff',
        '#ffffff',
        '#ffe5a0',
        '#e49c65',
        '#ed4a25',
        '#e9392d',
        '#a61a42',
        '#28306e',
        '#23285e',
        '#0d2350',
        '#0e254b',
      ][j]
      if (i < 17 && j > 0 && j < 6) col = '#3985ab'
      rect(x, y + j, 1, 1, col)
    }
  }
  for (let j = 0; j < 3; j++) {
    const x = 26 + j * 27
    line(x - 3, 50, x, 54, plum)
    oval(x, 55, 4, 4, plum)
    oval(x, 55, 3, 3, '#363254')
    oval(x, 55, 2, 2, '#eb3f45')
    rect(x - 1, 52, 3, 1, '#9890a3')
  }
}

function fishing(ctx, t, craft) {
  const { rect, line } = brush(ctx)
  const x = round(151 + 7 * sin(0.31 * t))
  const y = round(139 + 1.6 * sin(t * 1.64))
  for (let i = 0; i < 26; i++) {
    const a = x + 2 * i + 10 + sin(i * 5.1 + t * 2.2) * 6
    const k = 1 - i / 26
    rect(a, y + 65 + i, 99 * k, 1, i % 3 ? '#1f2159bf' : '#ce3b4da3')
    rect(a + 17, y + 65 + i, round(64 * k), 1, i % 3 ? '#21366a9a' : '#ffe5809c')
    rect(a + 36 + sin(i - t) * 17, y + 65 + i, round(28 * k), 1, '#0faec2')
  }
  line(x + 116, y + 43, 324, 160, '#512651')
  ctx.drawImage(craft, x, y)
  // Bandera ondeante de Colombia.
  for (let i = 0; i < 21; i++) {
    const v = y + 9 + ((sin(0.3 * i - 3 * t) + 0.6) * i) / 9
    rect(x + 13 - i, v, 1, 6, '#ffdb17')
    rect(x + 13 - i, v + 6, 1, 3, '#174bc7')
    rect(x + 13 - i, v + 9, 1, 3, '#f53c2b')
  }
  for (let i = 0; i < 31; i++) {
    const k = sin(i * 8 + t * 2)
    const u = i * 3
    rect(x + 6 + u, y + 65 - 11 * (u / 117) ** 4 + k, 3 + 2 * k, 1, '#ffebaf')
  }
}

function pelicans(ctx, t) {
  const { line, rect } = brush(ctx)
  for (let i = 0; i < 5; i++) {
    const x = round((t * 11 + i * 20 + 170) % 680) - 58
    const y = round(67 - abs(2 - i) * 7 + sin(0.45 * t + i) * 3)
    const flap = round(4 * sin(t * 2.6 - i))
    rect(x - 4, y, 9, 2, plum)
    rect(x + 2, y - 1, 3, 1, plum)
    line(x + 4, y, x + 8, y + 1, plum)
    for (const s of [-1, 1]) {
      line(x, y, x + s * 5, y - 2 + flap, plum, 2)
      line(x + s * 5, y - 2 + flap, x + s * 10, y - 1 + flap, plum)
    }
  }
}

function canoes(ctx, t) {
  const { line, rect } = brush(ctx)
  for (const [u, v, r] of [
    [57, 148, 19],
    [91, 142, 12],
  ]) {
    const x = round(u + 1.6 * cos(0.53 * t + u))
    const y = round(v + sin(1.9 * t + r) * 0.62)
    rect(x - 1, y - 1, r + 2, 2, plum)
    rect(x, y, r, 1, '#b03d51')
    rect(x + 2, y + 1, r - 4, 1, plum)
    line(x - 1, y, x - 3, y - 3, plum)
    line(x + r, y, x + r + 3, y - 2, plum)
    rect(x + r * 0.5, y - 4, 2, 4, plum)
    rect(x + r * 0.5 - 1, y - 5, 4, 1, '#ffbd57')
    line(x + r * 0.5, y - 3, x + r * 0.5 + 5, y + 1, plum)
    for (let i = 0; i < 5; i++) {
      const k = round(i * 2 + sin(t * 2.5 + i) * 3)
      rect(x + k, y + i + 2, r - i * 2, 1, i % 2 ? '#55285470' : '#ffac68')
    }
  }
}

function surf(ctx, t) {
  const { rect } = brush(ctx)
  const rand = seed(8988)
  for (let i = 0; i < 900; i++) {
    const y = rand(133, 270)
    const k = (y - 130) / 140
    const pos = sin(t * rand(1, 2) + i)
    const x = rand(0, 480) + pos * 3
    if (y < 170 && x > 210 + (y - 135) * 5) continue
    const gold = abs(x - sun) < 13 + 52 * k
    if (pos < -0.44) continue
    rect(x, y, rand(1, 6 + k * 8) + pos * 2, 1, gold ? '#ffe078' : '#64e0d8aa')
  }
  for (let i = 0; i < 172; i++) {
    const y = rand(132, 270),
      x = sun + rand(-1, 1) * (y - 116) * 0.31
    const v = sin(t * 1.6 + i)
    if (v < -0.35) continue
    rect(x + 3 * v, y, 2 + 7 * v, 1, v > 0.78 ? '#ffffd5' : '#ffdc6b')
    if (v > 0.97) rect(x + 3 * v + 3, y - 1, 1, 3, '#ffffdc')
  }
}

let layers
export function rincon(ctx, t) {
  if (!layers) {
    const view = layer((c) => {
      heaven(c)
      bay(c)
      village(c)
    })
    const pier = layer(dock)
    const boatArt = layer(boat, 132, 68)
    const reflection = layer((c) => {
      for (let i = 0; i < 90; i++) {
        const x = round(243 + i * 0.65)
        const y = 150 + i
        c.globalAlpha = 0.5 * (1 - i / 90)
        c.drawImage(view, x, 135 - i, 480 - x, 1, x, y, 480 - x, 1)
        c.drawImage(pier, 315, 189 - i, 165, 1, 315, y + 46, 165, 1)
      }
    })
    layers = { view, boatArt, reflection, pier }
  }
  ctx.drawImage(layers.view, 0, 0)
  for (let i = 0; i < 120; i++) {
    const dx = round(6 * sin(i * 6.8 + t * 1.5) + 2 * sin(i * 3.2 + t))
    ctx.drawImage(layers.reflection, 239, 150 + i, 241, 1, 239 + dx, 150 + i, 241, 1)
  }
  surf(ctx, t)
  canoes(ctx, t)
  ctx.drawImage(layers.pier, 0, 0)
  fishing(ctx, t, layers.boatArt)
  pelicans(ctx, t)
}
