// Catedral de San Francisco de Asís, vista desde el costado del parque Santander.
import { brush, layer, seed } from './pixel.js'

const { round, sin, cos, PI } = Math
const ink = '#292240'
const stone = ['#fff8d5', '#f7c278', '#dfa46a', '#b76e59', '#774154']
const gold = ['#fffecf', '#ffe599', '#ffc265', '#d98943', '#a45345']
const trim = ['#fffcec', '#ffefcc', '#efc097', '#ae7371', '#73455b']

function sky(ctx) {
  const { rect, gradient } = brush(ctx)
  const rand = seed(274)
  rect(0, 200, 480, 70, '#fab667')
  gradient(0, 202, ['#1551a6', '#208be1', '#6bd7ff', '#ffebba'])
  for (let i = 0; i < 160; i++) {
    const x = rand(0, 480)
    const y = rand(20, 192)
    rect(x, y, rand(4, 28), 1, '#a2e6ff28')
  }
}

function clouds(ctx) {
  const { oval, rect } = brush(ctx)
  const rand = seed(557)
  for (const [x, y, size] of [
    [79, 93, 36],
    [144, 101, 12],
    [309, 91, 10],
    [392, 78, 18],
    [461, 139, 42],
    [262, 152, 28],
    [66, 153, 29],
    [573, 78, 30],
    [671, 115, 42],
    [820, 93, 31],
    [856, 46, 13],
  ]) {
    const tufts = []
    for (let i = 0; i < 38; i++) {
      const offset = rand(-1, 1)
      const r = rand(3, 5) + (1 - Math.abs(offset)) * size * rand(0.13, 0.56)
      tufts.push([x + offset * size * 1.9, y - r * 0.8 + rand(-0.18, 0.18) * size, r])
    }
    for (const [k, col] of ['#fff9d7', '#ecfaff', '#b7e8ff', '#87c4ff'].entries()) {
      for (const [u, v, r] of tufts) {
        const s = Math.max(1, r * (1 - 0.12 * k))
        oval(u + k * 2, v + r * k * 0.25, s * 1.2, s, col)
      }
    }
    for (let i = 0; i < 58; i++) {
      const dy = rand(-4, size * 0.4)
      rect(x + rand(-2.4, 2) * size, y + dy, rand(1, 17), rand(1, 2), dy < 0 ? '#e5faff' : '#a4ddff')
    }
  }
}

// Cada pared se dibuja en su propio plano. Se proyecta por filas, sin suavizar,
// para que las cornisas sigan la perspectiva de la torre y se lean las pilastras.
function wall(ctx, width, height, left, right, bottom, paint) {
  const texture = layer((c) => paint(brush(c), c), width, height)
  const src = new Uint32Array(texture.getContext('2d').getImageData(0, 0, width, height).data.buffer)
  const area = ctx.getImageData(0, 0, 480, 270)
  const dst = new Uint32Array(area.data.buffer)
  for (let y = Math.min(left[1], right[1]); y < bottom; y++) {
    const [a, b, c] = left
    const [d, e, f] = right
    const x0 = round(a + ((c - a) * (y - b)) / (bottom - b))
    const x1 = round(d + ((f - d) * (y - e)) / (bottom - e))
    for (let x = x0; x < x1; x++) {
      const ratio = (x - x0) / (x1 - x0)
      const top = b + (e - b) * ratio
      if (y + 0.5 < top) continue
      const row = round(((y - top) * (height - 1)) / (bottom - top - 1))
      const color = src[width * Math.max(0, row) + Math.floor(ratio * width)]
      if (color) dst[y * 480 + x] = color
    }
  }
  ctx.putImageData(area, 0, 0)
}

function plaster({ rect }, w, h, pal) {
  const rand = seed(792)
  rect(0, 0, w, h, pal[1])
  for (let i = 0; i < (w * h) / 20; i++) {
    rect(rand(0, w), rand(0, h), rand(1, 5), 1, i % 3 ? '#cb554321' : '#fffce868')
  }
}

function arch({ rect, oval, line }, x, y, r, h, bright, kind = 'window') {
  function curve(dx, dy, radius, color) {
    oval(x + dx, y + dy, radius, radius, color)
    rect(x + dx - radius, y + dy, radius * 2 + 1, h - dy, color)
  }
  curve(1, 1, r + 3, stone[2])
  curve(0, 0, r + 2, bright ? trim[0] : trim[1])
  curve(0, 0, r + 1, trim[3])
  curve(0, 0, r, ink)
  curve(1, 1, r - 1, '#3d304b')
  for (const s of [-1, 1]) {
    const a = x + s * (r + 2)
    rect(a - 1, y, 2, h, bright ? trim[0] : trim[1])
    rect(a + 1, y, 1, h, trim[2])
    rect(a - 2, y, 5, 2, trim[2])
    rect(a - 2, y, 5, 1, trim[0])
    rect(a - 2, y + h - 2, 5, 2, trim[0])
  }
  rect(x - 1, y - r - 3, 3, 3, trim[0])
  if (kind === 'bell') {
    rect(x - 1, y - r, 2, 6, stone[3])
    oval(x, y, 2, 3, '#c3764b')
    rect(x - 2, y, 5, 4, '#db7935')
    rect(x - 2, y, 1, 4, '#ffc662')
    rect(x - 4, y + 4, 9, 2, '#df8b3b')
    rect(x - 4, y + 4, 4, 1, '#ffe28a')
    rect(x, y + 6, 1, 1, '#ffad49')
  } else if (kind === 'door') {
    for (let i = -r + 2; i < r; i += 3) rect(x + i, y, 1, h, '#724048')
    line(x - r + 1, y + 2, x + r - 1, y + 2, ink)
    rect(x, y, 1, h, ink)
    rect(x - 2, y + h - 6, 1, 1, '#ffbb63')
    rect(x + 2, y + h - 6, 1, 1, '#ffbb63')
  } else {
    for (let i = -r + 1; i < r; i += 2) rect(x + i, y + 2, 1, h - 2, '#755059')
    rect(x - r, y + 3, r * 2, 1, ink)
  }
}

function clock({ oval, line, rect }, x, y) {
  oval(x + 1, y + 1, 8, 9, stone[3])
  oval(x, y, 8, 9, trim[0])
  oval(x, y, 6, 7, '#73465b')
  oval(x, y, 5, 6, '#fff1bc')
  for (let i = 0; i < 12; i++) {
    const a = (i * PI) / 6
    rect(x + cos(a) * 5, y + sin(a) * 6, 1, 1, ink)
  }
  line(x, y, x - 3, y - 2, ink)
  line(x, y, x + 3, y - 4, ink)
  rect(x, y, 1, 1, '#b33e2c')
}

function towerFace(p, bright) {
  const { rect } = p
  const pal = bright ? gold : stone
  plaster(p, 30, 165, pal)
  for (const x of [0, 25]) {
    rect(x, 0, 6, 165, pal[3])
    rect(x, 0, 4, 165, bright ? trim[0] : trim[1])
    rect(x + 3, 0, 1, 165, trim[2])
    rect(x + 1, 0, 1, 165, trim[0])
  }
  for (const y of [0, 25, 61, 93, 124, 161]) {
    rect(0, y, 30, 5, pal[3])
    rect(0, y, 30, 3, trim[2])
    rect(0, y, 30, 2, bright ? trim[0] : trim[1])
    for (const x of [0, 24]) {
      rect(x, y - 2, 6, 5, trim[2])
      rect(x, y, 6, 2, trim[0])
    }
  }
  arch(p, 15, 13, 6, 11, bright, 'bell')
  clock(p, 15, 45)
  arch(p, 15, 76, 6, 16, bright)
  arch(p, 15, 107, 6, 16, bright)
  arch(p, 15, 140, 7, 20, bright)
}

function dome(ctx, x, y, half) {
  const { line, rect, oval } = brush(ctx)
  const h = round(half * 0.68)
  rect(x - 1, y - h - 14, 3, 15, stone[3])
  rect(x - 5, y - h - 10, 11, 2, stone[3])
  rect(x - 1, y - h - 14, 1, 14, '#fff5b6')
  rect(x - 5, y - h - 10, 11, 1, '#fff5b6')
  oval(x, y - h, 2, 2, '#ffc964')
  for (let dx = -round(half * 0.84); dx <= half; dx++) {
    const k = Math.abs(dx / half)
    const top = y - h + round(h * k ** 1.48)
    const bottom = y + round(k * 8)
    rect(x + dx, top, 1, bottom - top + 3, dx < 0 ? gold[0] : stone[1])
    rect(x + dx, top, 1, 2, dx < 0 ? trim[0] : trim[1])
    rect(x + dx, top + 3, 1, 2, dx < 0 ? gold[1] : stone[2])
    rect(x + dx, bottom - 1, 1, 5, stone[3])
    rect(x + dx, bottom - 2, 1, 3, trim[1])
    rect(x + dx, bottom - 2, 1, 1, trim[0])
  }
  line(x - 1, y - h + 1, x - 1, y - 3, trim[0], 2)
  line(x + 2, y - h + 3, x + 2, y - 3, stone[2])
  line(x + 2, y - h + 2, x + half - 2, y + 4, trim[0])
}

function nave(p, ctx) {
  const { rect, line, oval } = p
  plaster(p, 60, 118, stone)
  for (let x = 0; x < 60; x++) {
    const y = round(Math.abs(30 - x) * 0.36)
    ctx.clearRect(x, 0, 1, y)
    rect(x, y, 1, 9, stone[3])
    rect(x, y, 1, 5, trim[2])
    rect(x, y, 1, 2, trim[0])
    if (x % 3 === 1) rect(x, y + 6, 1, 2, trim[1])
  }
  // Rosetón.
  oval(31, 34, 11, 12, stone[3])
  oval(30, 33, 11, 12, trim[0])
  oval(30, 33, 9, 10, trim[2])
  oval(30, 33, 8, 9, trim[0])
  oval(30, 33, 7, 8, ink)
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4
    line(30, 33, 30 + cos(a) * 7, 33 + sin(a) * 8, '#ab8982')
    oval(30 + cos(a + 0.4) * 4.5, 33 + sin(a + 0.4) * 5, 1, 1, '#6776a3')
  }
  oval(30, 33, 2, 2, '#ceb5a6')
  rect(0, 66, 60, 5, stone[3])
  rect(0, 66, 60, 3, trim[1])
  for (const x of [4, 50]) {
    rect(x, 9, 7, 109, stone[3])
    rect(x, 9, 5, 109, trim[1])
    rect(x, 9, 1, 109, trim[0])
  }
  for (let dx = -13; dx <= 13; dx++) {
    const y = round(49 + Math.abs(dx) * 0.68)
    rect(30 + dx, y, 1, 72 - y, stone[3])
    rect(30 + dx, y, 1, 68 - y, gold[2])
    rect(30 + dx, y, 1, 2, trim[0])
  }
  arch(p, 30, 59, 3, 9, false)
  rect(29, 59, 3, 8, trim[1])
  oval(30, 57, 1, 1, trim[0])
  rect(26, 65, 9, 2, trim[0])
  rect(11, 68, 38, 50, stone[3])
  rect(11, 68, 36, 50, gold[2])
  rect(9, 68, 42, 3, trim[0])
  arch(p, 30, 88, 12, 30, false, 'door')
  for (const x of [11, 44]) {
    rect(x, 71, 5, 47, trim[2])
    rect(x, 71, 3, 47, trim[0])
    rect(x - 1, 72, 7, 1, trim[3])
    rect(x - 1, 114, 7, 4, trim[0])
  }
}

function cathedral(ctx) {
  const { rect, line } = brush(ctx)
  const base = 218
  // Torre de la derecha.
  wall(ctx, 30, 165, [262, 78, 258], [278, 70, 280], base, (p) => towerFace(p, true))
  wall(ctx, 30, 165, [278, 70, 280], [304, 78, 315], base, (p) => towerFace(p, false))
  dome(ctx, 278, 70, 26)
  wall(ctx, 60, 118, [222, 87, 220], [280, 96, 282], base, nave)
  wall(ctx, 30, 165, [179, 56, 163], [204, 47, 192], base, (p) => towerFace(p, true))
  wall(ctx, 30, 165, [204, 47, 192], [233, 55, 230], base, (p) => towerFace(p, false))
  dome(ctx, 204, 47, 30)
  // La nave lateral se aleja hacia la plaza.
  wall(ctx, 91, 80, [71, 164, 69], [175, 120, 167], base, (p) => {
    plaster(p, 91, 80, gold)
    p.rect(0, 0, 91, 5, stone[2])
    p.rect(0, 0, 91, 2, trim[0])
    p.rect(0, 29, 91, 4, stone[2])
    p.rect(0, 29, 91, 2, trim[0])
    for (let x = 10; x < 91; x += 22) {
      p.rect(x - 10, 0, 3, 80, trim[0])
      arch(p, x, 14, 4, 12, true)
      arch(p, x, 54, 5, 20, true)
    }
  })
  for (const x of [91, 117, 142, 168]) {
    const y = round(155 - (x - 91) * 0.42)
    rect(x - 3, y - 6, 6, 8, gold[1])
    rect(x - 4, y - 6, 8, 2, trim[0])
    line(x - 2, y - 7, x, y - 12, gold[0], 2)
    line(x, y - 12, x + 2, y - 7, stone[2], 2)
  }
  const leaves = seed(429)
  for (let i = 0; i < 200; i++) {
    const x = leaves(100, 208)
    const y = leaves(185 + (x - 100) / 5, 218)
    rect(x, y, leaves(1, 7), leaves(1, 3), '#62315721')
  }
  for (let i = 0; i < 5; i++) {
    rect(69 - i * 4, base + 3 * i, 248 + i * 8, 3, '#85617a')
    rect(69 - i * 4, base + 3 * i, 248 + i * 8, 1, '#e9b28c')
    rect(69 - i * 4, base + 3 * i, 104, 1, '#fff1b1')
  }
}

function plaza(ctx) {
  const { rect, line, oval } = brush(ctx)
  const rand = seed(733)
  for (let x = 0; x < 480; x += 20) {
    const y = rand(188, 208)
    const facade = ['#e66e47', '#f1a457', '#fadb94', '#da7269'][round(rand(0, 3))]
    rect(x, y, 21, 235 - y, facade)
    rect(x - 2, y, 24, 4, '#a74444')
    rect(x - 1, y + 4, 22, 2, '#773954')
    for (let k = x + 3; k < x + 20; k += 7) rect(k, y + 9, 4, 9, '#5b3347')
  }
  rect(0, 231, 480, 12, '#edbf91')
  rect(0, 237, 480, 33, '#695473')
  for (let i = 0; i < 450; i++) {
    rect(rand(0, 480), rand(239, 269), rand(1, 12), 1, i % 2 ? '#856270' : '#5e526f')
  }
  for (let x = 8; x < 480; x += 87) rect(x, 256, 40, 2, '#ebbb76')
  function tree(x, y, r) {
    const green = ['#1b3454', '#105056', '#127062', '#42a75b', '#90ca57', '#d8e75e']
    for (let i = 0; i < 22; i++) {
      const dx = rand(-1, 1) * r
      const dy = rand(-0.6, 0.62) * r
      const size = rand(0.24, 0.56) * r
      const shade = Math.min(3, Math.max(0, round(1.5 - (dy * 1.8) / r)))
      for (let j = 0; j < 16; j++) {
        const a = rand(0, 2 * PI)
        const rx = x + dx + cos(a) * rand(0, size)
        const ry = y + dy + sin(a) * rand(0, size * 0.76)
        const k = shade + (ry < y + dy - 3 ? 1 : 0)
        oval(rx, ry, size * 0.32, size * 0.3, green[k])
        for (let f = 0; f < 8; f++) {
          rect(
            rx + rand(-1, 1) * size * 0.4,
            ry + rand(-1, 0.5) * size * 0.49,
            rand(1, 4),
            rand(1, 2),
            green[k + 1],
          )
        }
      }
    }
  }
  for (const [x, y, r] of [
    [43, 183, 31],
    [359, 180, 28],
    [428, 175, 32],
  ]) {
    rect(x - 3, y, 7, 233 - y, ink)
    line(x, y + 20, x + 10, y, ink, 3)
    tree(x, y, r)
  }
  for (const x of [25, 355, 410, 472]) {
    rect(x - 27, 221, 54, 9, '#ffe6b1')
    rect(x - 27, 225, 54, 5, '#d57556')
    tree(x, 212, 16)
  }
  cathedral(ctx)
  for (const [x, y, r] of [
    [12, 110, 53],
    [75, 187, 19],
    [479, 103, 68],
    [422, 157, 33],
  ]) {
    line(x, y, x - 6, 225, ink, 9)
    line(x, y + 15, x - 7, 228, '#663242', 3)
    line(x - 5, y + 35, x - 23, y, ink, 5)
    line(x - 2, y + 31, x + 19, y, ink, 5)
    line(x - 3, y + 36, x + 16, y + 9, '#743c47', 2)
    tree(x, y, r)
  }
  for (const x of [124, 325]) {
    rect(x, 171, 2, 64, ink)
    rect(x - 2, 226, 6, 9, ink)
    rect(x - 1, 222, 4, 5, ink)
    rect(x - 3, 167, 8, 9, ink)
    rect(x - 2, 167, 5, 6, '#ffaf52')
    rect(x - 1, 167, 2, 6, '#fff79a')
    rect(x - 4, 166, 10, 2, ink)
    rect(x - 2, 164, 6, 2, ink)
    rect(x, 162, 2, 2, ink)
    line(x + 3, 234, x + 18, 238, '#493c6277')
  }
  for (let i = 0; i < 75; i++) {
    const x = rand(0, 480)
    const y = rand(235, 270)
    rect(x, y, rand(1, 4), 1, rand() > 0.4 ? '#e39873' : '#eead65')
  }
  // Jardineras de cayenas en los extremos del parque.
  for (const s of [-1, 1]) {
    const origin = s > 0 ? 0 : 480
    for (let i = 0; i < 20; i++) {
      const x = origin + s * rand(0, 64)
      const y = 212 + rand(1, 11) + Math.abs(x - origin) * 0.09
      oval(x, y, 16, 7, '#164044')
      for (let k = 0; k < 62; k++) {
        const u = x + rand(-17, 17),
          v = y + rand(-10, 9)
        const colors = v > y ? ['#09504c', '#23685a', '#347451'] : ['#349040', '#8faf3d', '#cae349']
        rect(u, v, rand(2, 5), 2, colors[round(rand(0, 2))])
        if (v < y - 3 && rand() < 0.6) {
          rect(u, v, 3, 2, '#af1b54')
          rect(u - 1, v - 1, 3, 2, '#fb3b57')
          rect(u, v - 2, 2, 1, '#ff9358')
        }
      }
    }
    const left = s > 0 ? 0 : 399
    rect(left, 232, 81, 8, '#9f454b')
    rect(left + 2, 234, 76, 5, '#e97442')
    rect(left - 1, 231, 83, 2, '#ffcc7f')
    for (let i = 0; i < 20; i++) rect(left + i * 4, 234, 1, 5, '#bc5440')
  }
}

function taxi(ctx) {
  const { rect, oval, line } = brush(ctx)
  oval(34, 28, 34, 2, '#29224093')
  rect(4, 11, 58, 13, ink)
  rect(12, 2, 32, 12, ink)
  rect(10, 4, 37, 9, ink)
  line(44, 2, 54, 12, ink, 2)
  rect(6, 12, 56, 11, '#e88a20')
  rect(5, 12, 53, 8, '#ffd435')
  rect(3, 14, 61, 6, '#ffdd36')
  rect(10, 5, 35, 9, '#ffcb22')
  rect(12, 3, 33, 3, '#ffe94d')
  rect(14, 2, 27, 1, '#fff493')
  rect(13, 5, 31, 7, '#233050')
  rect(11, 7, 3, 5, '#233050')
  for (let n = 0; n < 7; n++) rect(42, n + 5, n + 2, 1, '#344671')
  line(43, 4, 51, 12, '#ffe239', 2)
  line(11, 10, 16, 5, '#6a85af')
  line(31, 11, 37, 5, '#6a85af', 2)
  rect(24, 5, 2, 7, '#eeb229')
  rect(40, 5, 2, 7, '#eeb229')
  rect(26, 0, 10, 3, ink)
  rect(27, 1, 8, 2, '#fff598')
  rect(5, 13, 55, 1, '#fff487')
  rect(2, 19, 63, 2, '#964829')
  rect(5, 13, 4, 4, '#df3c32')
  rect(58, 14, 6, 3, '#fffbe2')
  rect(19, 15, 25, 4, '#ffe762')
  for (let i = 0; i < 8; i++) rect(21 + i * 3, 15 + (i % 2) * 2, 3, 2, ink)
  for (const x of [14, 51]) {
    oval(x, 23, 7, 7, ink)
    oval(x, 23, 4, 4, '#837584')
    oval(x - 1, 22, 3, 3, '#eee0b7')
    oval(x, 23, 2, 2, '#45425d')
  }
}

let scene
export function catedral(ctx, t) {
  scene ??= {
    sky: layer(sky),
    clouds: layer(clouds, 960),
    facade: layer(plaza),
    cab: layer(taxi, 70, 31),
  }
  ctx.drawImage(scene.sky, 0, 0)
  const offset = round((t * 1.5) % 960)
  ctx.drawImage(scene.clouds, offset - 960, 0)
  ctx.drawImage(scene.clouds, offset, 0)
  const { line, rect } = brush(ctx)
  for (let i = 0; i < 7; i++) {
    const x = 550 - ((t * 8 + 175 - i * 11) % 610)
    const y = 52 + sin(i * 2 + t) * 3 + Math.abs(i - 3) * 4
    const flap = sin(i + t * 6) * 2
    line(x - 3, y + flap, x, y, '#243760')
    line(x, y, x + 3, y + flap, '#243760')
  }
  ctx.drawImage(scene.facade, 0, 0)
  // Las palomas de la plaza pasan por delante de los arcos.
  for (let i = 0; i < 4; i++) {
    const x = ((t * 14 + 143 + 23 * i) % 560) - 44
    const y = 135 - 7 * i + sin(t * 0.7 + i * 0.4) * 6 + sin(i * 4) * 7
    const wing = sin(7.8 * t + i * 2)
    const white = '#fffdda'
    rect(x - 1, y + 1, 5, 1, '#756588')
    rect(x - 2, y, 6, 1, white)
    rect(x + 2, y - 1, 2, 1, white)
    line(x + 1, y, x + 3, y + wing * 3, '#b9abcd')
    line(x, y, x - 2, y + wing * 4, white, 2)
    line(x - 2, y + wing * 4, x - 4, y + wing * 4 - 1, white)
  }
  // Pétalos de los árboles movidos por la brisa.
  for (let i = 0; i < 44; i++) {
    const delay = i * 74.2
    const fall = (delay + t * (5 + (i % 3))) % 120
    const x = (i % 2 ? 412 : 10) + cos(i * 36.1) * 35 + sin(t + i) * 6 + fall * 0.29
    const y = 90 + fall + sin(t * 1.4 + i) * 2
    rect(x, y, 1 + Math.abs(sin(t * 2 + i)), 1, i % 4 ? '#ffdc75' : '#ffa491')
  }
  ctx.drawImage(scene.cab, round((t * 29 + 271) % 580) - 80, 223)
  ctx.save()
  ctx.scale(-1, 1)
  ctx.drawImage(scene.cab, round((t * 37 + 124) % 590) - 554, 233)
  ctx.restore()
}
