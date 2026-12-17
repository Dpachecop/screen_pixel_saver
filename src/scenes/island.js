// San Andrés, el mar de los siete colores.
import { brush, layer, seed } from './pixel.js'

const { sin, cos, PI, round, abs } = Math
const W = 480
const horizon = 108

function background(ctx) {
  const { gradient, rect, oval } = brush(ctx)
  const rand = seed(993)
  gradient(0, horizon, ['#1a78d6', '#2cacf3', '#73d7ff', '#ccfcff'])
  for (let i = 0; i < 60; i++) {
    const x = rand(0, W),
      y = rand(10, 96)
    rect(x, y, rand(2, 30), 1, '#c8ffff38')
  }
  for (const [x, y, size] of [
    [394, 102, 39],
    [160, 99, 26],
    [64, 89, 45],
    [324, 93, 58],
  ]) {
    // Torres de cúmulos con bordes iluminados.
    for (let i = 0; i < 5; i++) {
      const s = (i - 2) * 0.55
      const r = size * (1.1 - abs(s) * 0.7)
      const cx = x + size * s,
        cy = y - r * 0.48
      for (let j = 0; j < 10; j++) {
        const dx = rand(-0.35, 0.35) * r
        const dy = rand(-0.36, 0.25) * r
        const p = rand(0.16, 0.38) * r
        oval(cx + dx, cy + dy, p, p, '#fffef1')
        oval(cx + dx + 4, cy + dy + 4, p - 1, p - 1, '#d8f5fb')
        if (p > 3) oval(cx + dx + 6, cy + dy + 7, p - 3, p - 3, '#afdff5')
      }
      oval(cx, cy + r * 0.25, r * 0.56, r * 0.28, '#b0e2f8')
      for (let j = 0; j < 5; j++) {
        const dx = rand(-0.5, 0.5) * r
        const dy = rand(-0.18, 0.18) * r
        const p = rand(0.05, 0.22) * r
        oval(cx + dx, cy + r * 0.43 + dy, p + 2, p, '#fffef1')
        oval(cx + dx + 2, cy + r * 0.43 + dy + 2, p + 1, p, '#d9f8ff')
      }
    }
    for (let i = 0; i < 23; i++) {
      rect(x + rand(-1.65, 1.6) * size, y + rand(-8, 8), rand(3, 22), rand(1, 3), '#f8fff7d0')
    }
  }

  gradient(horizon, 220, ['#195ec3', '#0987c7', '#06bdd7', '#10d9d0', '#3ce7d5', '#a3f5d7', '#ceffe2'])
  for (let i = 0; i < 22; i++) {
    const x = rand(0, W),
      y = rand(113, 166)
    for (let j = 0; j < 40; j++) {
      const u = rand(-1, 1)
      rect(x + 46 * u, y + rand(-4, 4) * (1 - u * u), rand(4, 26), 1, '#00538418')
    }
  }
  for (let i = 0; i < 1300; i++) {
    const y = rand(horizon, 193)
    const c = ['#f4ffff83', '#2c7eae3b', '#d1f5ff60', '#55ffff77'][i % 4]
    rect(rand(0, W), y, rand(1, 13), 1, c)
  }
}

function cay(ctx) {
  const { oval, line, rect } = brush(ctx)
  const rand = seed(417)
  oval(123, 114, 86, 4, '#246690')
  oval(124, 113, 93, 2, '#fff4ce')
  oval(112, 111, 79, 3, '#b3cc6c')
  for (let i = 0; i < 45; i++) {
    const x = rand(41, 178)
    const r = rand(2, 8)
    oval(x, 109 - r * 0.32, r + 2, r, '#146178')
    oval(x - 2, 107 - r * 0.6, r, r * 0.6, '#188879')
    oval(x - 3, 106 - r * 0.8, r * 0.65, r * 0.33, '#6ebc4e')
  }
  for (const x of [66, 82, 88, 105, 118, 135, 143, 156, 167, 176]) {
    const y = rand(89, 101)
    const c = '#165871'
    line(x + rand(-4, 4), 109, x, y, c)
    for (let j = 0; j < 8; j++) {
      const dx = cos((j * PI) / 4) * 8
      const dy = sin((j * PI) / 4) * 4
      line(x, y, x + dx * 0.6, y + dy * 0.5 - 2, c)
      line(x + dx * 0.6, y + dy * 0.5 - 2, x + dx, y + dy, c)
    }
  }
  for (let i = 0; i < 53; i++) {
    rect(rand(27, 209), rand(116, 122), rand(3, 20), 1, i % 3 ? '#8fffc5' : '#14749f')
  }
}

function sloop(ctx) {
  const { rect, line } = brush(ctx)
  const rig = '#183858'
  rect(31, 4, 2, 68, rig)
  rect(31, 4, 1, 68, '#ffda93')
  line(31, 8, 3, 72, '#ffdaa0')
  line(33, 9, 68, 73, '#b83c29')
  for (let i = 0; i < 56; i++) {
    const u = i / 56
    const w = 1 + 31 * u + 6 * sin(PI * u)
    const col = ['#e63932', '#ff6936', '#ffaa20', '#fff0ad', '#ff612a', '#e13336'][Math.floor(u * 6)]
    rect(34, 9 + i, w, 1, col)
    rect(33 + w, 9 + i, 1, 1, '#ffda7e')
    rect(35 + w * 0.23, 9 + i, w * 0.32, 1, '#fffbb634')
    if (i < 9) continue
    const v = (i - 9) / 47
    const reach = 1 + 21 * v + 3 * sin(v * PI)
    const start = 28 - reach + (1 - v) * 2
    rect(start, 10 + i, reach, 1, '#fffde6')
    rect(start, 10 + i, reach * 0.3, 1, '#ffdd99')
    if (i >= 47 && i < 51) rect(start, 10 + i, reach, 1, '#f04a2e')
  }
  rect(30, 65, 38, 1, rig)
  rect(22, 68, 23, 5, '#fff6cb')
  rect(23, 67, 20, 1, '#d9792f')
  for (let i = 0; i < 3; i++) rect(24 + 7 * i, 69, 5, 3, rig)
  for (let i = 0; i < 8; i++) {
    const c = ['#643328', '#fff5c9', '#fffbe1', '#fffbe1', '#fba650', '#d14729', rig, rig][i]
    rect(4 + i * 1.6, 73 + i, 64 - 2.3 * i, 1, c)
  }
  for (let i = 0; i < 4; i++) rect(16 + i * 7, 75, 3, 2, rig)
  rect(15, 81, 45, 1, '#fffec7')
}

function beach(x) {
  return 211 - 0.00047 * (x - 227) ** 2 + 2 * sin(x / 16) + 3 * sin(x / 57)
}

function sand(ctx) {
  const { rect, oval, line } = brush(ctx)
  const rand = seed(712)
  for (let x = 0; x < W; x++) {
    const y = beach(x)
    rect(x, y - 17, 1, 100, '#fff5cd')
    rect(x, y - 17, 1, 21, '#efc380')
    rect(x, y + 2, 1, rand(4, 8), '#ffde9f')
    rect(x, y + 9, 1, 2, '#fffae4')
  }
  for (let i = 0; i < 980; i++) {
    const x = rand(0, W)
    const y = rand(beach(x) + 4, 270)
    rect(x, y, rand(1, 10), 1, i % 3 ? '#fffbd6' : '#f7d299')
  }
  for (const [x, y] of [
    [180, 236],
    [292, 226],
    [322, 244],
  ]) {
    oval(x + 1, y + 3, 6, 2, '#c47c56')
    for (let k = 0; k < 5; k++) {
      const a = k * PI * 0.4 + y
      line(x, y, x + 6 * sin(a), y + 4 * cos(a), '#f85c38', 2)
      line(x, y - 1, x + 4 * sin(a), y + 3 * cos(a), '#ffab52')
    }
    rect(x, y, 2, 1, '#fff2ad')
  }
}

function shore(ctx, t) {
  const { rect } = brush(ctx)
  const rand = seed(13)
  for (let x = 0; x < W; x += 2) {
    const surf = 4 * sin(t * 1.26 + x * 0.033) + 2 * sin(t * 2.2 + x * 0.06)
    const y = beach(x) - 6 + surf + rand(-1, 1)
    rect(x, y - 20, 2, 21, '#8ef2d6')
    rect(x, y - 21, 3, rand(2, 6), '#5fead7')
    rect(x, y - 10, 2, 10, '#b9f5d9')
    rect(x, y - 3, 2, 5, '#ffffec')
    rect(x, y - rand(2, 12), 3, 1, '#f7ffef')
    rect(x, y - rand(9, 20), 4, 1, '#dcffeb')
    const dy = 29 + sin(t * 1.7 - x * 0.072) * 4
    if (sin(x * 0.11 - t) > -0.61) rect(x, y - dy, 3, 1, '#e3ffff')
  }
}

function palm(ctx, x, y, base, h, radius) {
  const { rect, line, oval } = brush(ctx)
  const rand = seed(x)
  const dark = '#183448'
  for (let i = 0; i <= h; i++) {
    const u = i / h
    const dx = base + (x - base) * (1 - u) ** 1.62
    const w = round(9 + 12 * u)
    rect(dx - w / 2 - 1, y + i, w + 2, 1, dark)
    const shade = i % 9 <= 1
    rect(dx - 0.29 * w, y + i, w * 0.7, 1, shade ? '#44283d' : '#6b393b')
    const off = base < W / 2 ? 0.18 : -0.44
    rect(dx + w * off, y + i, w * 0.29, 1, shade ? '#9d4b37' : '#ce743e')
    if (i % 9 === 5) rect(dx + w * off - 2, y + i, 6, 1, '#ffbf68')
  }
  // Los foliolos siguen el arco de cada rama y se afinan hacia la punta.
  const greens = ['#0b3741', '#07564b', '#0b7961', '#39a847', '#80c932', '#c1e933']
  for (let k = 0; k < 17; k++) {
    const angle = (k * PI * 2) / 17 + rand(-0.16, 0.16)
    const dx = cos(angle) * radius * rand(0.75, 1.05)
    const dy = sin(angle) * radius * rand(0.52, 0.78) + 16
    const lean = Math.sign(dx)
    const bend = rand(17, 34)
    const c = (dy < -10 ? 2 : dy < 10 ? 1 : 0) + (k % 2)
    for (let n = 0; n < radius; n++) {
      const u = n / radius
      const px = x + u * dx + lean * sin(PI * u) * 7
      const py = y + u * dy - sin(u * PI) * bend
      const v = 1 + sin(PI * u) * rand(10, 24)
      const vx = (dy > 28 ? -lean * 0.53 : lean * 0.32) * v
      if (n % 2 && rand() > 0.09) {
        line(px, py, px + vx, py + v, greens[c], 2)
        if (rand() > 0.2) line(px, py, px + vx * 0.78, py + 0.79 * v, greens[c + 1])
      }
      rect(px, py, 2, 2, greens[c + 1])
      if (u < 0.9) rect(px, py - 1, 1, 1, greens[c + 2])
    }
  }
  for (const [a, b] of [
    [-7, 6],
    [6, 7],
    [0, 12],
  ]) {
    oval(x + a, y + b, 6, 6, '#2b3431')
    oval(x + a, y + b - 1, 5, 5, '#98742e')
    oval(x + a - 1, y + b - 3, 4, 3, '#d5ad34')
  }
}

function foreground(ctx) {
  const { rect, oval, line } = brush(ctx)
  const rand = seed(1046)
  for (const side of [-1, 1]) {
    const dx = side < 0 ? 0 : W
    for (let i = 0; i < 330; i++) {
      const u = rand(0, 170)
      rect(dx - side * u - 12, 209 + u * 0.34 + rand(-7, 24), rand(2, 25), rand(1, 4), '#b48f878c')
    }
  }
  palm(ctx, 85, 52, 14, 176, 83)
  palm(ctx, 414, 32, 468, 188, 93)
  for (const side of [-1, 1]) {
    const dx = side < 0 ? 0 : W
    for (let i = 0; i < 125; i++) {
      const u = rand(0, 160)
      const x = dx - side * u,
        y = 229 + 0.32 * u + rand(0, 20)
      const vx = rand(-22, 22),
        vy = rand(-36, -6)
      line(x, y, x + vx, y + vy, '#084848', 5)
      line(x + 2, y + 2, x + vx + 2, y + vy, i % 2 ? '#0b8065' : '#26964f', 3)
      line(x + 2, y, x + vx, y + vy, i % 3 ? '#7cbf36' : '#abc82c')
      oval(x, y + 11, 13, 14, '#0a4446')
    }
    for (let i = 0; i < 95; i++) {
      const u = rand(0, 117)
      const x = dx - side * u,
        y = 239 + u * 0.3 + rand(0, 26)
      const vx = rand(-18, 18),
        vy = rand(-12, 1)
      line(x, y, x + vx, y + vy, '#056355', 5)
      line(x, y, x + vx, y + vy, i % 2 ? '#178050' : '#329b43', 3)
      line(x, y, x + vx, y + vy, i % 3 ? '#5bb13d' : '#a1c428')
    }
    for (let i = 0; i < 25; i++) {
      const u = rand(0, 144)
      const x = dx - side * u,
        y = 204 + u * 0.39 + rand(0, 49)
      for (let j = 0; j < 5; j++) {
        const a = j * PI * 0.4
        oval(x + sin(a) * 3, y + cos(a) * 3, 3, 3, i % 2 ? '#ff4637' : '#ff8f20')
      }
      oval(x, y, 2, 2, '#ffe328')
      rect(x - 1, y - 1, 2, 1, '#fffaca')
    }
  }
}

function sail(ctx, t) {
  const { rect, line } = brush(ctx)
  const x = round(250 + 31 * sin(t * 0.137)),
    y = round(145 + sin(1.94 * t) * 1.4)
  // El reflejo se fragmenta a medida que se aleja del casco.
  for (let i = 0; i < 22; i++) {
    const dx = 6 * sin(i * 3 + t * 2) + 2 * cos(i - t * 4)
    const c = i < 4 ? '#0c537f' : i % 2 ? '#ffeebb93' : '#fb704a93'
    rect(x - 29 + i + dx, y + i + 1, 57 - i * 2.4, 1, c)
    rect(x - 30 + i + dx * 2, y + i + 1, 7 + i * 0.4, 1, '#44ded5')
  }
  ctx.drawImage(planes.sloop, x - 31, y - 81)
  for (let i = 0; i < 13; i++) {
    rect(x + i, y - 77 + (sin(t * 3 - i * 0.5) * i) / 10, 1, 5 - i * 0.33, '#f5352b')
  }
  for (let i = 0; i < 7; i++) {
    const dx = (t * 5 + i * 3) % 21
    rect(x + 29 + dx, y + 1 + sin(t * 3 + i) * 1.5, 4 - dx / 7, 1, '#faffee')
  }
  for (let i = 0; i < 4; i++) {
    const bx = round((t * 8 + 169 + i * 15) % 520) - 20
    const by = round(43 + 3 * sin(t + i) - 4 * i)
    const fly = round(2 * sin(t * 4 + i)) || 1
    line(bx, by, bx - 4, by - fly, '#185a86')
    line(bx, by, bx + 4, by - fly, '#185a86')
  }
}

let planes

export function island(ctx, t) {
  if (!planes) {
    planes = {
      backdrop: layer((c) => {
        background(c)
        cay(c)
        sand(c)
      }),
      sloop: layer(sloop, 74, 84),
      front: layer(foreground),
    }
  }
  ctx.drawImage(planes.backdrop, 0, 0)
  const { rect } = brush(ctx)
  const rand = seed(319)
  for (let i = 0; i < 250; i++) {
    const x = rand(0, W),
      y = rand(120, 175)
    const glow = sin(t * rand(1.6, 3) + i * 7)
    if (glow < -0.5) continue
    const px = x + 4 * sin(t + i)
    rect(px, y, 3 + glow * 4, 1, glow > 0.8 ? '#ffffe4' : '#a5fff9')
    if (glow > 0.95 && i % 2) rect(px + 3, y - 2, 1, 5, '#ffffe4')
  }
  sail(ctx, t)
  shore(ctx, t)
  ctx.drawImage(planes.front, 0, 0)
}
