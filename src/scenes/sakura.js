import { brush, layer, seed } from './pixel.js'

const sunX = 285
const horizon = 151
const water = 166
const { sin, cos, floor, abs } = Math
let backdrop, shore, reflections, stars, petals

function sky(ctx) {
  const { rect, oval, gradient } = brush(ctx)
  const random = seed(43)
  gradient(0, horizon, ['#231858', '#50318d', '#a855bd', '#ff81a3', '#ffbc84'])
  const light = ctx.createRadialGradient(sunX, 130, 17, sunX, 130, 129)
  light.addColorStop(0, '#ffb04ccc')
  light.addColorStop(0.35, '#ff845d73')
  light.addColorStop(1, '#ff777700')
  rect(0, 0, 480, 151, light)
  stars = Array.from({ length: 192 }, () => [random(0, 480), random(2, 103), random(0, 10)])
  // Nubes formadas por pequeños grupos de píxeles iluminados por abajo.
  function cloud(x, y, w, h, base, shade, edge) {
    const puffs = Array.from({ length: 34 }, () => {
      const dx = random(-1, 1)
      const radius = h * (1 - dx * dx)
      return [x + dx * w, y - radius * random(0.1, 0.58), random(0.12, 0.48) * radius + 1]
    })
    for (const [a, b, r] of puffs) oval(a, b + 1, r * 2, r, edge)
    for (const [a, b, r] of puffs) oval(a, b, r * 2, r, base)
    for (const [a, b, r] of puffs) oval(a, b - 1, r * 1.86, r * 0.82, shade)
    for (const [a, b, r] of puffs) {
      rect(a - r, b + r * 0.33, r * 1.4, 1, base)
      rect(a + 3, b + r * 0.6, r, 1, base)
    }
    for (let i = 0; i < 32; i++) {
      rect(x + random(-w * 1.2, w), y + random(-2, 5), random(2, 19), 1, i % 3 ? edge : base)
    }
  }
  for (const [x, y, w, h] of [
    [43, 57, 126, 52],
    [175, 35, 74, 25],
    [391, 46, 65, 31],
    [71, 106, 92, 34],
    [436, 100, 60, 24],
  ]) {
    cloud(x, y, w, h, '#7940a3', '#673b9b', '#e675b6')
  }
  for (const [x, y, w, h] of [
    [131, 112, 61, 19],
    [209, 95, 32, 7],
    [341, 85, 33, 5],
    [356, 115, 42, 12],
    [218, 128, 39, 9],
    [147, 77, 21, 5],
  ]) {
    cloud(x, y, w, h, '#ec74ac', '#d86ab2', '#ffacaa')
  }
  for (let i = 0; i < 110; i++) {
    const y = random(72, 145)
    rect(random(20, 460), y, random(1, 27), 1, y > 114 ? '#ffcc9666' : '#f4a5d955')
  }
  oval(sunX, 129, 24, 24, '#fff1ab')
  oval(sunX, 127, 23, 22, '#fffbcf')
  rect(sunX - 35, 131, 24, 1, '#ffc191')
  rect(sunX + 17, 121, 25, 1, '#fff1b2')
  rect(sunX + 9, 137, 23, 1, '#ffb877')
}

function mountains(ctx) {
  const { rect, line, oval } = brush(ctx)
  const random = seed(531)
  function ridge(points, color, texture, scale) {
    let j = 0,
      noise = 0
    for (let x = 0; x < 480; x++) {
      if (x > points[j + 1][0]) j++
      const [x0, y0] = points[j],
        [x1, y1] = points[j + 1]
      noise = noise * 0.84 + random(-1, 1) * scale
      const y = y0 + ((x - x0) / (x1 - x0)) * (y1 - y0) + noise + random(-1, 1)
      rect(x, y, 1, water - y + 1, color)
      for (let i = 0; i < 4; i++) rect(x, random(y, water), random(1, 3), 2, texture)
    }
  }
  ridge(
    [
      [0, 116],
      [107, 128],
      [172, 101],
      [204, 119],
      [222, 115],
      [270, 143],
      [289, 149],
      [334, 119],
      [372, 136],
      [420, 107],
      [480, 129],
    ],
    '#c565a8',
    '#ef809c55',
    0.9,
  )
  ridge(
    [
      [0, 116],
      [109, 93],
      [161, 129],
      [196, 118],
      [227, 141],
      [244, 134],
      [278, 151],
      [298, 154],
      [344, 133],
      [390, 107],
      [480, 93],
    ],
    '#8b4e9d',
    '#b164a633',
    1,
  )
  ridge(
    [
      [0, 70],
      [112, 121],
      [139, 112],
      [191, 144],
      [222, 139],
      [263, 156],
      [295, 160],
      [363, 136],
      [389, 140],
      [480, 85],
    ],
    '#593d87',
    '#72459155',
    0.75,
  )
  ridge(
    [
      [0, 109],
      [96, 119],
      [121, 111],
      [186, 148],
      [205, 147],
      [252, 160],
      [291, 165],
      [329, 155],
      [353, 136],
      [382, 146],
      [480, 119],
    ],
    '#382962',
    '#562f7855',
    1.1,
  )
  // Luces de las casas en la orilla lejana.
  for (let i = 0; i < 105; i++) {
    const x = random(156, 409)
    const y = Math.max(139, 164 - random(0.04, 0.22) * abs(x - sunX))
    rect(x, y, random(1, 2), 1, i % 2 ? '#ffaf7f' : '#f57d8c')
  }
  function pine(x, y, h, color) {
    rect(x, y - h, 1, h, color)
    for (let b = 1; b < h; b++) {
      const w = random(0.04, 0.22) * b
      line(x, y - h + b, x + w, y - h + b + w * 0.4, color)
      line(x, y - h + b, x - w, y - h + b + w * 0.5, color)
    }
  }
  const ink = '#211c49'
  for (let x = 0; x < 480; x++) {
    if (x > 199 && x < 316) continue
    const y = x < 200 ? 97 + x * 0.34 : 165 - Math.min(19, (x - 316) * 0.45)
    rect(x, y + random(-2, 2), 1, water - y + 3, ink)
    if (random() < 0.45 && (x < 345 || x > 372))
      pine(x, y + 2, random(2, Math.min(50, abs(x - 302) * 0.21)), ink)
  }
  for (const [x, y] of [
    [386, 149],
    [326, 160],
    [168, 153],
    [151, 151],
    [338, 155],
    [378, 153],
  ]) {
    rect(x, y, 9, 5, '#4d234d')
    for (let k = 0; k < 3; k++) rect(x + 2 * k + 1, y + 1, 1, 2, '#ffc37e')
    line(x - 2, y, x + 4, y - 3, ink, 2)
    line(x + 4, y - 3, x + 9, y, ink, 2)
  }
  // La pagoda de tres pisos se recorta contra las montañas.
  const x = 358
  rect(x, 91, 1, 54, ink)
  for (let y = 96; y < 104; y += 2) rect(x - 1, y, 3, 1, ink)
  for (let i = 2; i >= 0; i--) {
    const y = 115 + i * 14,
      w = 13 + i * 3,
      r = w - 6
    rect(x - r, y, 2 * r + 1, 13, ink)
    rect(x - r + 1, y + 4, 2 * r - 1, 6, '#9c395e')
    for (let a = 1 - r; a < r; a += 3) {
      rect(x + a, y + 4, 2, 4, a % 2 ? '#ffbe71' : '#fc8260')
      rect(x + a, y + 5, 1, 2, '#ffe692')
    }
    rect(x - r - 2, y + 10, 2 * r + 5, 1, ink)
    for (let a = -w; a <= w; a++) {
      const u = abs(a) / w
      const top = y - (1 - u) ** 2 * 11 - 2 - (u > 0.9 ? 2 : 0)
      const bottom = y + 2 - (u > 0.8 ? (u - 0.8) * 17 : 0)
      rect(x + a, top, 1, bottom - top + 1, ink)
      if (a < 0) rect(x + a, top, 1, 1, '#bc5078')
      if (a % 4 === 0) rect(x + a, bottom + 1, 1, 1, '#ff9060')
    }
  }
  for (let i = 0; i < 130; i++) {
    const x = random(332, 395)
    oval(x, random(154, 165), random(1, 4), 2, random() < 0.3 ? '#4f245a' : ink)
  }
  rect(0, water - 1, 480, 2, ink)
}

function lake(ctx) {
  const { rect, gradient } = brush(ctx)
  const random = seed(321)
  gradient(water, 270, ['#f68bb1', '#994aa0', '#4b3483', '#281850'])
  const g = ctx.createLinearGradient(195, 0, 375, 0)
  g.addColorStop(0, '#281c6600')
  g.addColorStop(0.5, '#ff857a')
  g.addColorStop(1, '#2f185d00')
  rect(195, water, 180, 81, g)
  for (let i = 0; i < 1700; i++) {
    const x = random(0, 480),
      y = random(water, 252)
    const shadow = abs(x - sunX) * 0.61 > y - water + random(-7, 16)
    rect(
      x,
      y,
      random(2, 15),
      random(0.5, 2.1),
      shadow ? (i % 2 ? '#351b5baa' : '#502773bb') : i % 2 ? '#f98c9966' : '#9c448877',
    )
  }
  reflections = Array.from({ length: 295 }, () => [random(-1, 1), random(0, 81), random(0, 7)])
}

function tree(ctx) {
  const { rect, line, oval } = brush(ctx)
  const random = seed(307)
  const ink = '#140f30'
  function branch(points) {
    for (let j = 1; j < points.length; j++) {
      const [x, y, w] = points[j - 1],
        [u, v] = points[j]
      line(x, y - 1, u, v - 1, '#732050', w)
      line(x, y, u, v, ink, w)
    }
  }
  branch([
    [467, 211, 18],
    [460, 156, 15],
    [446, 136, 11],
    [441, 105, 8],
    [423, 85, 7],
    [398, 80, 4],
    [371, 61],
  ])
  branch([
    [448, 139, 9],
    [432, 115, 6],
    [413, 110, 5],
    [401, 99, 2],
    [379, 95],
  ])
  branch([
    [444, 105, 8],
    [455, 74, 7],
    [472, 61, 5],
    [480, 44],
  ])
  branch([
    [461, 163, 11],
    [475, 125, 7],
    [468, 103, 4],
    [478, 90],
  ])
  branch([
    [431, 94, 4],
    [421, 64, 3],
    [396, 54],
  ])
  branch([
    [15, 242, 14],
    [14, 192, 11],
    [24, 166, 7],
    [16, 142, 4],
    [22, 115],
  ])
  branch([
    [17, 187, 6],
    [54, 157, 3],
    [78, 143],
  ])
  function blossoms(x, y, rx, ry, colors) {
    for (let i = 0; i < 55; i++) {
      const t = random(0, 6.29),
        radius = Math.sqrt(random())
      const u = x + cos(t) * radius * rx,
        v = y + sin(t) * radius * ry
      const r = random(2, 7)
      const k = Math.min(2, Math.max(0, floor(1.2 + ((y - v) * 1.55) / ry + random(-0.7, 0.55))))
      oval(u, v, r, r * 0.76, colors[k])
      for (let j = 0; j < 18; j++) {
        const a = random(-r, r)
        rect(
          u + a,
          v + random(-r * 1.26, r * 0.43),
          random(1, 3),
          random(1, 2),
          random() < 0.3 ? colors[k + 1] : colors[k],
        )
      }
    }
  }
  const pink = ['#6b184d', '#ba2866', '#ef447e', '#ff9daf']
  const plum = ['#261239', '#511744', '#91205b', '#ce3275']
  const shade = [ink, '#211238', '#461747', '#891c57']
  for (const [x, y, w, h] of [
    [395, 51, 59, 17],
    [435, 66, 47, 24],
    [462, 80, 42, 25],
    [398, 89, 23, 10],
    [447, 115, 37, 11],
    [5, 122, 50, 38],
    [47, 150, 22, 12],
  ])
    blossoms(x, y, w, h, plum)
  for (const [x, y, w, h] of [
    [397, 26, 84, 24],
    [352, 54, 34, 10],
    [390, 67, 41, 16],
    [410, 82, 22, 12],
    [379, 91, 17, 6],
    [463, 91, 30, 17],
    [454, 44, 56, 21],
    [479, 114, 18, 7],
    [10, 55, 69, 36],
    [5, 100, 41, 20],
    [43, 125, 18, 10],
    [71, 141, 20, 9],
  ])
    blossoms(x, y, w, h, pink)
  for (let x = 0; x < 480; x++) {
    const y = 243 - abs(x - 244) * 0.2 + sin(x * 0.05) * 4 + random(-3, 4)
    rect(x, y, 1, 270 - y, ink)
    for (let i = 0; i < 3; i++) {
      line(x, y + 1, x + random(-5, 4), y - random(2, 11), random() < 0.25 ? '#371845' : ink)
    }
  }
  for (let x = 0; x < 480; x += 24) {
    const y = 250 - abs(x - 245) * 0.25
    blossoms(x, y + random(-3, 10), 24, 13, shade)
    if (x > 365 || x < 86) blossoms(x, y - 9, 21, 8, plum)
    for (let i = 0; i < 18; i++) {
      const u = x + random(0, 27),
        v = y + random(-16, 18)
      rect(u, v, random(1, 3), 1, i % 2 ? '#d83a73' : '#931e5f')
      if (i % 6 === 0) rect(u + 1, v - 1, 1, 1, '#ff97a0')
    }
  }
  petals = Array.from({ length: 62 }, () => [random(0, 480), random(0, 270), random(0, 7)])
}

export function sakura(ctx, t) {
  if (!backdrop) {
    backdrop = layer((c) => {
      sky(c)
      mountains(c)
      lake(c)
    })
    shore = layer(tree)
  }
  ctx.drawImage(backdrop, 0, 0)
  const { rect, line } = brush(ctx)
  for (const [x, y, p] of stars) {
    if (sin(t * 1.6 + p) < -0.55) continue
    rect(x, y, 1, 1, '#fff3d8')
    if (p < 1.2 && sin(t * 1.6 + p + y) > 0.1) {
      rect(x - 1, y, 3, 1, '#ffefdf')
      rect(x, y - 1, 1, 3, '#ffefdf')
    }
  }
  for (const [offset, h, p] of reflections) {
    const v = sin(t * 1.8 + p)
    const x = sunX + offset * (14 + h * 0.55) + v * 4
    const bright = abs(offset) < 0.4 && h < 42
    rect(x, water + h + v, 2 + (1 + v) * 4, 1, bright ? '#ffea9e' : '#ffadb4a8')
  }
  for (let i = 0; i < 5; i++) {
    const x = 503 - ((t * 5 + 189 - i * 5) % 540)
    const y = 101 + sin(0.63 * t + i) * 2 - abs(i - 2) * 3
    const flap = Math.round(sin(t * 4 + i) * 1.2)
    line(x - 2, y + flap, x, y, '#512652')
    line(x, y, x + 2, y + flap, '#512652')
  }
  ctx.drawImage(shore, 0, 0)
  for (const [u, v, p] of petals) {
    const x = (u - t * (2 + p * 0.6) + sin(t + p) * 4) % 480
    const y = (v + t * (3 + p * 0.57) + cos(t + p) * 2) % 270
    rect(x < 0 ? x + 480 : x, y, 1 + abs(sin(p + t * 2)), 1, p > 3 ? '#ffbed5' : '#ff77a9')
  }
}
