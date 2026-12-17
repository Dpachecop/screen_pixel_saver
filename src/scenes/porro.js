import { brush, layer, seed } from './pixel.js'

const { sin, cos, abs, round, PI } = Math
const ink = '#230e31'
const cream = '#ffefb0'
const gold = '#ffb535'
const red = '#eb304a'
const paper = ['#f82d83', '#ffd857', '#1cdbce', '#ff6144', '#a078ff']
let plaza, sombrero

function houses(ctx, rand) {
  const { rect, line, oval } = brush(ctx)
  for (let x = -10; x < 490;) {
    const w = round(rand(38, 74))
    const h = round(rand(89, 117) + 24 * sin(((x + 3) / 480) * PI))
    const paint = ['#b55274', '#714782', '#7745a5', '#b16b6f', '#4c6ca3'][Math.floor(rand(0, 5))]
    rect(x, h, w, 181 - h, paint)
    rect(x, h, w, 6, '#35184e')
    rect(x, h + 6, w, 2, '#ff8f5d')
    for (let n = 0; n < w; n += 4) {
      rect(x + n, h - 4, 4, 6, '#651a50')
      rect(x + n, h - 4, 2, 5, '#b14265')
      rect(x + n, h, 2, 2, '#fd7640')
    }
    for (let j = x + 5; j < x + w - 10; j += 17) {
      for (let y = 152; y > h + 14; y -= 26) {
        oval(j + 5, y, 6, 6, '#422052')
        rect(j - 1, y, 13, 20, '#351440')
        oval(j + 5, y, 4, 4, '#ffcd5e')
        rect(j + 1, y, 9, 13, '#ff9852')
        rect(j + 2, y - 2, 7, 11, '#ffd86b')
        rect(j + 3, y, 4, 6, '#fff8ad')
        rect(j + 5, y - 4, 1, 18, '#811c46')
        rect(j + 1, y + 4, 10, 1, '#811c46')
        rect(j - 2, y + 13, 15, 2, '#de6a6c')
      }
    }
    if (h < 114) {
      rect(x, 141, w, 4, '#371646')
      rect(x, 134, w, 1, '#371646')
      for (let n = 0; n < w; n += 3) rect(x + n, 135, 1, 7, '#371646')
      rect(x, 143, w, 1, '#ffb956')
    }
    rect(x, 169, w, 12, '#301344')
    x += w
  }
  for (const x of [16, 60, 176, 315, 421, 462]) {
    const y = rand(65, 108)
    const side = x < 240 ? 1 : -1
    for (let i = 0; i < 180 - y; i++) {
      const dx = side * sin(i / 36) * 12
      rect(x + dx, y + i, 5, 1, '#27103f')
      rect(x + dx, y + i, 1, 1, '#802258')
    }
    for (let i = 0; i < 11; i++) {
      const a = (i * PI * 2) / 11
      const length = rand(28, 51)
      for (let j = 0; j < length; j++) {
        const dx = x + cos(a) * j
        const dy = y + sin(a) * j * 0.6 + (j * j) / 61 - j * 0.56
        rect(dx, dy, 2, 2, '#27103f')
        if (j % 3) line(dx, dy, dx + cos(a) * 3, dy + rand(2, 11) * sin((PI * j) / length), '#27103f', 2)
      }
    }
  }
}

function lanterns(ctx) {
  const { rect, line, oval } = brush(ctx)
  for (let row = 0; row < 2; row++) {
    for (let x = 0; x < 480; x++) {
      const y = round((row ? 48 : 6) + sin((PI * x) / (row ? 156 : 480)) * (row ? 17 : 26))
      rect(x, y, 1, 2, ink)
      if (!row && x % 19 === 4) {
        const color = paper[round(x / 19) % 5]
        for (let i = 0; i < 14; i++) {
          rect(x + i, y + 1, 1, 15 - (i % 4), color)
          if (i % 4 === 1) rect(x + i, y + 4, 1, 2, '#530b68')
        }
        rect(x + 6, y + 7, 2, 6, '#530b68')
        rect(x + 4, y + 9, 6, 2, '#530b68')
      }
      if (x % (row ? 15 : 19) === 2) {
        const b = y + (row ? 6 : 4)
        rect(x, y, 1, b - y, ink)
        const glow = ctx.createRadialGradient(x, b, 0, x, b, 10)
        glow.addColorStop(0, '#ffe052bc')
        glow.addColorStop(1, '#fa4c2200')
        rect(x - 10, b - 10, 21, 21, glow)
        oval(x, b, 2, 3, '#ff9945')
        rect(x - 1, b - 2, 3, 4, '#fffbb2')
      }
    }
  }
  for (const x of [26, 179, 310, 449]) {
    const y = round(69 + sin(x / 27) * 15)
    line(x, y - 27, x, y, ink)
    oval(x, y, 8, 11, '#b72c42')
    oval(x, y, 6, 11, '#ff7342')
    oval(x, y, 3, 11, cream)
    for (let n = -2; n <= 2; n++) rect(x - 7, y + n * 4, 14, 1, '#dc3256')
    rect(x - 4, y - 12, 9, 2, ink)
    rect(x - 4, y + 10, 9, 2, ink)
    rect(x - 1, y + 12, 3, 5, gold)
  }
}

function square(ctx) {
  const { gradient, rect, line, oval } = brush(ctx)
  const rand = seed(746)
  gradient(0, 178, ['#150d58', '#3c27a5', '#9452c5', '#ff7495', '#ffb467'])
  for (let i = 0; i < 380; i++) {
    const x = rand(0, 480),
      y = rand(0, 117)
    if (i % 14 === 0) {
      rect(x - 1, y, 3, 1, '#e785d3')
      rect(x, y - 2, 1, 5, '#e785d3')
    }
    rect(x, y, 1, 1, cream)
  }
  houses(ctx, rand)
  gradient(176, 270, ['#5d2b63', '#b96571', '#ffb16e', '#68245e'])
  for (let n = 0; n < 8; n++) {
    const y = 176 + n * 7 + n * n * 0.83
    line(0, y, 480, y, '#5f1f585d')
    line(0, y + 1, 480, y + 1, '#ffb7556b')
    const step = 14 + n * 4
    for (let x = -step + (n % 2) * step * 0.5; x < 480; x += step) {
      line(x, y, x + (x - 240) * 0.04, y + 7 + n * 1.7, '#5f1f585d')
      rect(x + 2, y + 2, rand(2, step * 0.54), 1, '#ffd96b57')
    }
  }
  for (let i = 0; i < 230; i++) {
    const shade = paper[i % 5]
    rect(rand(0, 480), rand(189, 270), rand(1, 4), 1, shade)
  }
  lanterns(ctx)
  for (const x of [122, 240, 350]) {
    oval(x, 223, x === 240 ? 65 : 54, 8, '#74305e')
    oval(x, 222, 40, 5, '#361142')
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 250; i++) {
      const x = (side < 0 ? 0 : 480) + rand(-8, 152) * -side
      const y = round(213 + Math.sqrt(abs(x - (side < 0 ? 0 : 480))) * 4.8 + rand(-8, 23))
      const color = rand() < 0.5 ? '#181339' : '#213060'
      line(x, y + 12, x + rand(-14, 14), y - rand(4, 16), color, 3)
      oval(x, y, 5, 6, color)
      if (i % 5 === 0) {
        const petal = i % 2 ? '#ee2c76' : '#ec603b'
        for (let j = 0; j < 5; j++) oval(x + 4 * cos(j * 1.26), y + 4 * sin(j * 1.26), 3, 3, petal)
        oval(x, y, 2, 2, '#ffd547')
      }
    }
  }
}

function eye(ctx, x, y, blink) {
  const { oval, rect, line } = brush(ctx)
  if (blink) {
    line(x - 4, y, x, y - 3, ink, 2)
    line(x, y - 3, x + 4, y, ink, 2)
    return
  }
  oval(x, y, 5, 7, ink)
  rect(x - 3, y - 4, 3, 4, '#fff')
  rect(x + 1, y + 2, 2, 2, '#ffa472')
}

// Textura de caña flecha en las vueltas del sombrero.
function hat(ctx, x, y, w) {
  const { oval, rect } = brush(ctx)
  const dark = '#261629'
  oval(x, y, w, 10, dark)
  oval(x, y - 2, w - 2, 8, cream)
  for (let i = -w + 3; i < w - 3; i++) {
    const edge = round(7 * Math.sqrt(1 - (i / w) ** 2))
    rect(x + i, y + 1, 1, edge - 1, (i + 60) % 5 < 3 ? dark : cream)
  }
  oval(x, y - 12, round(w * 0.59), 17, dark)
  for (let i = -26; i <= -2; i++) {
    const n = round(w * (0.53 + i * 0.006))
    for (let j = -n; j <= n; j++) {
      const wave = round(3 * (j / n) ** 2)
      const bright = i >= -20 && i < -11 ? (abs(((j + 72) % 12) - 6) + i + 19) % 6 < 3 : (i + 30) % 5 < 2
      if (bright) rect(x + j, y + i - wave, 1, 1, cream)
    }
  }
  oval(x, y - 28, w * 0.37, 3, dark)
  oval(x, y - 29, w * 0.31, 2, cream)
}

function uniform(ctx, x, y) {
  const { oval, rect, line } = brush(ctx)
  for (let side of [-1, 1]) {
    const foot = x + side * 15
    rect(foot - 6, 191, 13, 30, ink)
    oval(foot + side * 4, 218, 11, 5, ink)
    rect(foot - 3, 211, 7, 5, '#f7953c')
    rect(foot - 4, 211, 9, 2, '#995432')
  }
  oval(x, y + 24, 32, 34, ink)
  oval(x, y + 24, 30, 32, '#ab96c5')
  oval(x - 3, y + 18, 26, 29, '#fff2d0')
  line(x - 20, y + 5, x + 3, y + 18, '#a4163d', 5)
  line(x + 19, y + 6, x - 2, y + 18, red, 5)
  rect(x - 4, y + 19, 8, 7, '#b71d3d')
  line(x - 3, y + 22, x - 7, y + 35, red, 5)
  line(x, y + 22, x + 7, y + 30, '#f34b38', 4)
}

function drum(ctx, y) {
  const { oval, rect } = brush(ctx)
  oval(240, y + 6, 43, 30, ink)
  oval(240, y + 6, 41, 28, '#892040')
  for (let x = -39; x <= 39; x++)
    if (x % 8 === 0) rect(240 + x, y + 26 - round((x * x) / 86), 3, 7, gold)
  oval(240, y, 42, 30, ink)
  oval(240, y, 40, 28, red)
  oval(240, y, 37, 25, ink)
  oval(240, y, 35, 23, '#f5ae58')
  oval(240, y + 3, 32, 20, '#ffedb3')
  oval(240, y + 4, 24, 15, '#fff9d7')
  for (let i = 0; i < 20; i++) {
    const angle = (PI * i) / 10
    rect(239 + 38 * cos(angle), y - 1 + 27 * sin(angle), 3, 3, cream)
  }
}

function capybara(ctx, t) {
  const { oval, rect, line } = brush(ctx)
  const bob = round(sin(5 * t) * 2)
  const y = 119 + bob
  uniform(ctx, 240, 146 + bob)
  for (const side of [-1, 1]) {
    const dx = 240 + side * 39,
      dy = 171 + bob - round(5 * sin(6 * t) * side)
    line(232 + side * 21, y + 24, dx - 8, dy - 7, ink, 16)
    line(234 + side * 21, y + 26, dx - 6, dy - 5, cream, 12)
    oval(dx, dy, 10, 10, ink)
    oval(dx, dy, 8, 8, '#ffede3')
    oval(dx, dy + 4, 7, 3, '#b592bb')
  }
  oval(240, y, 47, 40, ink)
  oval(240, y, 45, 38, '#ae5539')
  oval(238, y - 3, 43, 37, '#e98c46')
  oval(240, y - 3, 40, 34, '#ffae58')
  for (const side of [-1, 1]) {
    oval(240 + 38 * side, y - 18, 9, 12, ink)
    oval(240 + 38 * side, y - 18, 7, 10, '#e17b38')
    oval(240 + 38 * side, y - 18, 4, 6, '#743038')
    oval(240 + 30 * side, y + 6, 8, 4, '#ff735d')
    eye(ctx, 240 + 24 * side, y, (t + 0.3) % 4.5 < 0.19)
  }
  oval(240, y + 14, 22, 16, '#c96c40')
  oval(240, y + 12, 20, 13, '#f5c279')
  for (const side of [-1, 1]) {
    oval(240 + side * 6, y + 7, 3, 2, ink)
    line(240, y + 13, 240 + side * 5, y + 16, ink, 2)
    line(240 + side * 5, y + 16, 240 + side * 9, y + 13, ink, 2)
  }
  ctx.drawImage(sombrero, 185, y - 58)
  const d = 189 + bob
  drum(ctx, d)
  for (const side of [-1, 1]) {
    const strike = sin(6 * t) * side
    const x = 240 + side * 45,
      a = d - 12 - round(5 * strike),
      b = d - 14 - round(17 * strike)
    line(x, a, 240 + side * 18, b, ink, 5)
    line(x + 1, a + 1, 240 + side * 18, b + 1, '#d56e40', 3)
    oval(240 + 20 * side, b, 7, 7, ink)
    oval(240 + 20 * side, b, 5, 5, '#f44b48')
    oval(238 + 20 * side, b - 2, 2, 2, '#ffc66b')
    oval(x, a, 11, 9, ink)
    oval(x, a, 9, 7, '#dc7344')
    oval(x, a - 2, 8, 4, '#ffb765')
    if (strike < -0.77) {
      for (let i = 0; i < 3; i++)
        line(238 + side * 18 + i * 5, b + 9, 236 + side * 18 + i * 7, b + 13, gold, 2)
    }
  }
}

function brass(ctx, x, y, w) {
  const { oval, rect, line } = brush(ctx)
  line(x, y, x + w, y, ink, 7)
  line(x, y + 1, x + w, y + 1, gold, 4)
  line(x, y + 1, x + w, y + 1, cream)
  for (let i = 0; i <= 22; i++) {
    const h = 3 + round((i / 22) ** 2 * 14)
    rect(x + w + i, y + 1 - h, 1, 2 * h + 4, ink)
    rect(x + w + i, y + 3 - h, 1, 2 * h, '#df6333')
    rect(x + w + i, y + 3 - h, 1, h + 2, gold)
    rect(x + w + i, y + 4 - h, 1, round(h * 0.36), cream)
  }
  oval(x + w + 22, y + 3, 7, 19, ink)
  oval(x + w + 22, y + 3, 5, 17, '#ffcf4a')
  oval(x + w + 23, y + 3, 4, 14, '#a5442a')
  oval(x + w + 22, y + 3, 3, 12, '#68233a')
}

function toucan(ctx, t) {
  const { oval, rect, line } = brush(ctx)
  const y = 126 + round(4 * sin(t * 5 + 0.45))
  uniform(ctx, 120, y + 22)
  oval(121, y, 38, 35, ink)
  oval(121, y, 36, 33, '#272755')
  oval(125, y - 5, 30, 28, '#405193')
  oval(108, y + 6, 26, 27, '#ffb93a')
  oval(110, y + 4, 24, 24, '#ffefbf')
  oval(115, y - 4, 12, 14, '#4dd8bd')
  eye(ctx, 115, y - 5, t % 4.8 < 0.18)
  oval(128, y + 8, 6, 3, '#fc7658')
  oval(79, y + 4, 27, 15, ink)
  oval(79, y + 4, 25, 13, '#ef5130')
  oval(79, y, 24, 9, '#ff9a26')
  rect(70, y - 6, 29, 3, '#ffea75')
  oval(59, y + 4, 7, 9, ink)
  rect(61, y + 6, 42, 2, '#a73339')
  for (let i = 0; i < 3; i++) {
    line(115 + i * 6, y - 29, 106 + i * 11, y - 44 - i * 2, ink, 5)
    line(115 + i * 6, y - 29, 106 + i * 11, y - 44 - i * 2, ['#ef3158', gold, '#1dc5cf'][i], 3)
  }
  ctx.save()
  ctx.translate(139, y + 23)
  ctx.scale(-1, 1)
  brass(ctx, 39, -12, 40)
  ctx.restore()
  for (let i = 0; i < 3; i++) {
    const d = round(2 * sin(t * 8 + i * 3))
    rect(74 + i * 6, y + 4 + d, 4, 23, ink)
    rect(75 + i * 6, y + 4 + d, 2, 22, gold)
    rect(73 + i * 6, y + 4 + d, 6, 2, cream)
  }
  line(135, y + 37, 109, y + 52, ink, 12)
  line(109, y + 52, 91, y + 24, ink, 12)
  line(134, y + 39, 110, y + 54, '#2b316e', 8)
  line(110, y + 54, 93, y + 25, '#405193', 8)
  oval(89, y + 25, 13, 6, ink)
  oval(89, y + 25, 11, 4, '#475792')
}

function jaguar(ctx, t) {
  const { oval, rect, line } = brush(ctx)
  const y = 126 + round(4 * sin(t * 5 + 1.1))
  uniform(ctx, 351, y + 22)
  for (const side of [-1, 1]) {
    oval(351 + side * 26, y - 24, 14, 14, ink)
    oval(351 + side * 26, y - 24, 12, 12, gold)
    oval(351 + side * 26, y - 24, 8, 8, '#a83a32')
  }
  oval(351, y, 40, 34, ink)
  oval(351, y, 38, 32, '#eb6e28')
  oval(351, y - 3, 36, 29, '#ffc041')
  for (let j = 0; j < 8; j++) {
    const a = (j * PI) / 7
    oval(352 + 31 * cos(a), y - 22 * sin(a), 3, 4, '#883836')
  }
  for (const side of [-1, 1]) {
    eye(ctx, 358 + side * 15, y - 3, (t + 2.1) % 5 < 0.2)
    oval(359 + side * 18, y + 9, 6, 3, '#ff7956')
    oval(360 + side * 6, y + 13, 10, 10, '#fff1c3')
    line(359 + side * 16, y + 15, 359 + side * 25, y + 12, '#713330')
    line(359 + side * 16, y + 17, 359 + side * 24, y + 18, '#713330')
  }
  oval(360, y + 7, 5, 3, ink)
  const length = 62 + round(13 * sin(t * 5))
  const ty = y + 15
  for (let i = 0; i < 2; i++) {
    const k = i * 2,
      color = i ? gold : ink,
      w = i ? 2 : 6
    line(370 + k, ty + 9 + k, 370 + length + k, ty + 9 + k, color, w)
    line(370 + length + k, ty + 9 + k, 370 + length + k, ty + 21 + k, color, w)
    line(370 + k, ty + 21 + k, 370 + length + k, ty + 21 + k, color, w)
    line(370 + k, ty + 1 + k, 370 + k, ty + 21 + k, color, w)
  }
  brass(ctx, 357, ty, 34)
  const paw = 334 + length
  line(363, ty + 29, paw, ty + 21, ink, 11)
  line(364, ty + 30, paw, ty + 22, gold, 8)
  oval(paw + 5, ty + 19, 11, 8, ink)
  oval(paw + 5, ty + 19, 9, 6, '#ffaf36')
  line(320, ty + 19, 345, ty + 35, ink, 13)
  line(345, ty + 35, 359, ty + 4, ink, 13)
  line(322, ty + 21, 347, ty + 37, gold, 9)
  line(347, ty + 37, 361, ty + 6, gold, 9)
  oval(363, ty + 7, 11, 8, ink)
  oval(363, ty + 7, 9, 6, '#ffb33a')
  for (const x of [329, 337, 346]) oval(x, ty + 28 + (x - 329) * 0.6, 2, 2, ink)
}

export function porro(ctx, t) {
  plaza ??= layer(square)
  sombrero ??= layer((c) => hat(c, 55, 33, 54), 111, 44)
  ctx.drawImage(plaza, 0, 0)
  const { rect } = brush(ctx)
  const rand = seed(4832)
  for (let i = 0; i < 133; i++) {
    const x = rand(0, 480) + sin(t * 1.4 + i) * 7
    const y = (rand(0, 270) + t * rand(9, 23)) % 270
    rect(x, y, 1 + sin(t * 3 + i) ** 2 * 3, 3, paper[i % 5])
  }
  toucan(ctx, t)
  jaguar(ctx, t)
  capybara(ctx, t)
}
