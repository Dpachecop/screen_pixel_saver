import { brush, layer, seed } from './pixel.js'

const { sin, cos, floor, round, abs, sqrt, max } = Math
const WIDTH = 480
const HEIGHT = 270
const RAIL = 161
const PERIOD = 686
const SPEED = 19
const ink = '#331f36'
const cream = '#fff1bc'

function sky(ctx, random) {
  const { rect, oval, gradient } = brush(ctx)
  gradient(0, 153, ['#318fbc', '#87d3db', '#fce1ad', '#ffeabc'])
  const sun = ctx.createRadialGradient(245, 54, 16, 245, 54, 91)
  sun.addColorStop(0, '#ffefafbc')
  sun.addColorStop(1, '#ffe4b000')
  rect(145, 0, 200, 150, sun)
  oval(245, 54, 16, 16, '#fffbdc')
  for (const [x, y, w, h] of [
    [53, 56, 104, 42],
    [166, 37, 53, 14],
    [392, 57, 97, 48],
    [221, 80, 95, 11],
  ]) {
    for (let i = 0; i < 36; i++) {
      const t = random(-1, 1)
      const r = h * random(0.1, 1) * (1 - t * t)
      const u = x + t * w
      oval(u, y - r / 2 - 2, r + 5, r / 2, '#fff7d6')
      oval(u + 2, y - r / 2, r + 5, r / 2, '#ffe3b1')
      oval(u + 3, y - r / 3, r + 3, r / 3, '#f8c4a0')
    }
    for (let i = 0; i < 32; i++) {
      rect(x + random(-w, w), y + random(-1, 6), random(4, 32), 1, i % 3 ? '#ffdfad' : '#fff2c8')
    }
  }
}

// Las cumbres usan una cresta irregular y vetas orientadas a favor de la pendiente.
function peak(ctx, random, cx, cy, width, height, colors) {
  const { rect } = brush(ctx)
  const [light, mid, shade, ice, snow] = colors
  const noise = (x) => sin(x * 0.36) + 0.6 * sin(x * 0.79) + 0.25 * cos(x * 2.7)
  for (let j = 0; j < height; j++) {
    const half = (j / height) * width
    const crest = 0.13 * j - 0.2 * half * sin(j / 13 + cx) + noise(j + cx) * 1.5
    const left = -half * (1 + 0.12 * sin(j / 7)) + noise(j) * 1.7
    const right = half * (1 + 0.09 * sin(j / 8)) + noise(j + 33) * 1.7
    let start = round(left)
    let color
    for (let dx = start; dx <= right; dx++) {
      const u = dx - crest + j * 0.16 - Math.sign(dx - crest) * j * 0.52 + cx
      const n = noise(u * 0.51) + random(-0.18, 0.18)
      const lit = dx + 3 * n < crest
      const rock = lit ? (n > 0.4 ? mid : light) : n > 0.32 ? mid : shade
      const cap = lit || n > 0.82 ? snow : ice
      const snowline = height * 0.22 + 6 * sin(u * 0.23) + 11 * n + (lit ? 2 : -3)
      const next = j < snowline || j < 9 ? cap : rock
      if (color !== next) {
        if (color) rect(cx + start, cy + j, dx - start, 1, color)
        color = next
        start = dx
      }
    }
    if (color) rect(cx + start, cy + j, floor(right) - start + 1, 1, color)
  }
}

function mountains(ctx, random) {
  const { rect, gradient } = brush(ctx)
  const back = ['#ffc598', '#9b93a4', '#837c99', '#d9b6be', '#fff1ca']
  const front = ['#e78f60', '#966276', '#534869', '#c88f93', '#ffe9bb']
  peak(ctx, random, 205, 80, 101, 72, back)
  peak(ctx, random, 261, 75, 113, 77, back)
  peak(ctx, random, 352, 65, 101, 96, back)
  peak(ctx, random, 113, 60, 130, 102, back)
  peak(ctx, random, 147, 71, 107, 88, back)
  peak(ctx, random, 321, 48, 99, 111, front)
  gradient(74, 148, ['#ffa97400', '#ffb875be'])
  for (let d = 0; d < 2; d++) {
    for (let x = 0; x < WIDTH; x++) {
      const y = 148 + d * 25 - abs(x - 233) * 0.33 + 8 * sin(x / 24 + d * 4) + sin(x / 4) * 2
      rect(x, y - random(0, 4), 1, 130, d ? '#835060' : '#a66b68')
      for (let j = 0; j < 7; j++) {
        rect(x, y + random(0, 28), random(1, 5), 2, d ? '#bd6a52a8' : '#f19c6a84')
      }
    }
  }
}

const birch = ['#973641', '#d75a29', '#ff9a2f', '#ffdb59']
const maple = ['#622743', '#b43133', '#ef5625', '#ff9437']
const copper = ['#572946', '#933841', '#c85a3b', '#f48545']
const shadow = ['#281d37', '#442039', '#7e2941', '#b63936']

function crown(ctx, random, x, y, r, colors) {
  const { rect, oval } = brush(ctx)
  oval(x, y + r / 3, r, r * 0.82, colors[0])
  for (let i = 0; i < 15; i++) {
    const u = random(-r, r)
    const v = random(-1, 0.92) * sqrt(r * r - u * u)
    const size = max(1, r * random(0.21, 0.46))
    const row = v + u * 0.32 < -r * 0.23 ? 2 : 1
    oval(x + u, y + v, size, size * 0.75, colors[row - 1])
    oval(x + u - 1, y + v - size * 0.38, size, size * 0.6, colors[row])
    for (let j = 0; j < 5; j++) {
      rect(
        x + u + random(-size, size),
        y + v - random(size * 0.55, size * 1.4),
        random(1, 3),
        1,
        colors[row + 1],
      )
    }
  }
}

function fir(ctx, random, x, y, height, tone) {
  const { rect } = brush(ctx)
  rect(x, y - height, 1, height, tone)
  for (let i = 1; i < height; i++) {
    const w = floor(i * random(0.09, 0.23))
    rect(x - w, y - height + i, w * 2 + 1, 1, tone)
  }
}

// Los árboles se reutilizan como pequeños mosaicos con formas y tonos alternados.
function nursery() {
  const random = seed(104)
  const sprites = new Map()
  return (ctx, x, y, radius, palette) => {
    const r = [4, 7, 10, 13, 17, 21, 26, 31].find((size) => size >= radius) ?? 31
    const key = [r, palette[0], floor(random(0, 3))].join('-')
    if (!sprites.has(key)) {
      sprites.set(
        key,
        layer((c) => crown(c, random, r * 2, r * 2, r, palette), r * 4, r * 4),
      )
    }
    ctx.drawImage(sprites.get(key), round(x) - 2 * r, round(y) - 2 * r)
  }
}

function valley(ctx, random, tree) {
  const { rect, gradient } = brush(ctx)
  gradient(142, 270, ['#ffc475', '#d1683a', '#622238'])
  for (let y = 155; y < HEIGHT; y++) {
    const w = 4 + (y - 145) * 0.38
    const x = 238 + sin(y * 0.074 + 0.7) * w * 0.54
    rect(x - w - 5, y, w * 2 + 10, 1, '#ffce74')
    rect(x - w - 1, y, w * 2 + 2, 1, '#46627a')
    rect(x - w * 0.78, y, w * 1.61, 1, '#589fb2')
    rect(x - w * 0.52, y, w * 1.03, 1, '#83ccca')
    rect(
      x + random(-w * 0.95, w * 0.6),
      y,
      random(2, w * 0.54),
      1,
      random() < 0.4 ? '#ffeaad' : '#337291',
    )
    rect(x + random(-w * 0.5, w * 0.5), y, random(1, w * 0.27), 1, '#a8e3d6')
  }
  for (let y = 100; y < HEIGHT; y += 5) {
    for (let x = 0; x < WIDTH; x += floor(random(6, 14))) {
      const w = 4 + (y - 145) * 0.38
      const bank = 238 + sin(y * 0.074 + 0.7) * w * 0.54
      if (y < 154 - abs(x - 237) * 0.25 || abs(x - bank) < w + 7) continue
      const r = random(3, 7) * (y / 120)
      if (random() < 0.18) fir(ctx, random, x, y, r * 2.6, '#6a3a4d')
      else tree(ctx, x, y, r, [copper, maple, birch, birch][floor(random(0, 4))])
    }
  }
}

function bridge(ctx, random) {
  const { rect } = brush(ctx)
  const y = RAIL + 3
  const block = ['#b05442', '#ba6045', '#af5447', '#c77449', '#a64d42']
  const edge = ['#d98850', '#ef9953', '#ce7344', '#e58c4c']
  for (let x = 0; x < WIDTH; x++) {
    const u = (x % 96) - 48
    const arch = (r) => (abs(u) > r ? HEIGHT : round(222 - sqrt(r * r - u * u)))
    const outer = arch(44)
    const inner = arch(37)
    const shadowEdge = arch(32)
    rect(x, y, 1, outer - y, '#9c4241')
    for (let j = 0; j < outer - y - 1; j += 4) {
      if ((x + floor(j / 4) * 5) % 11 === 0) continue
      const dx = floor((x + j * 1.25) / 11)
      rect(x, y + j, 1, Math.min(3, outer - y - j), block[(dx * 7 + j * 3) % 5])
    }
    rect(x, outer, 1, inner - outer, '#683040')
    for (let v = outer + 1; v < inner; v++) {
      const theta = Math.atan2(u, 222 - v)
      const stone = floor(20 + theta * 8)
      if (abs(theta * 8 - round(theta * 8)) > 0.1) rect(x, v, 1, 1, edge[stone % 4])
    }
    rect(x, inner, 1, shadowEdge - inner, '#4e233b')
    if (u > 0) rect(x, inner, 1, shadowEdge - inner, '#743140')
    if (abs(u) > 37) {
      rect(x, 221, 1, 4, '#852d33')
      rect(x, 220, 1, 2, '#f3813e')
      rect(x, 225, 1, HEIGHT - 225, u < 0 ? '#a74235' : '#bf613e')
    }
    if (random() < 0.35) rect(x, y + 5, 1, random(1, 9), '#7c363961')
  }
  rect(0, RAIL, WIDTH, 3, '#462537')
  for (let x = 0; x < WIDTH; x += 5) rect(x, RAIL + 2, 3, 2, '#7b3438')
  rect(0, RAIL + 4, WIDTH, 5, '#7e3438')
  rect(0, RAIL + 4, WIDTH, 2, '#ffaf56')
  rect(0, RAIL + 5, WIDTH, 1, '#c87049')
  rect(0, RAIL + 9, WIDTH, 1, '#e48549')
}

function carriage(ctx) {
  const { rect, oval } = brush(ctx)
  rect(0, 25, 76, 2, ink)
  for (const x of [10, 17, 59, 66]) {
    oval(x, 28, 3, 3, ink)
    rect(x - 1, 27, 2, 2, '#a66551')
  }
  rect(2, 5, 72, 22, ink)
  rect(4, 3, 68, 23, '#93313d')
  rect(5, 5, 65, 20, '#d23a34')
  rect(5, 8, 66, 11, '#ffbe5a')
  rect(5, 20, 66, 1, '#ffb442')
  for (let x = 8; x < 68; x += 8) {
    rect(x, 9, 6, 9, '#772740')
    rect(x + 1, 10, 5, 7, '#435374')
    rect(x + 1, 10, 5, 2, '#ffa45a')
    rect(x + 1, 12, 2, 4, '#9bb7b0')
    if (x % 24 === 8) {
      rect(x + 3, 12, 2, 3, '#302038')
      rect(x + 2, 15, 4, 2, '#302038')
    }
  }
  for (const x of [12, 32, 52]) rect(x, 0, 7, 2, ink)
  rect(3, 2, 70, 4, '#582c42')
  rect(5, 1, 66, 3, '#8c5155')
  rect(6, 1, 64, 1, '#eb8a57')
  rect(2, 5, 72, 2, ink)
  rect(3, 25, 70, 3, '#4c263c')
}

function engine(ctx) {
  const { rect, oval, line } = brush(ctx)
  // Ténder y carbón
  for (let x = 4; x < 36; x += 5) oval(x, 20 + sin(x) * 1.5, 4, 4, ink)
  rect(1, 20, 40, 16, ink)
  rect(3, 21, 36, 13, '#c73132')
  rect(5, 23, 31, 8, '#892239')
  rect(3, 21, 36, 2, '#ff9654')
  rect(4, 33, 35, 1, '#f88c4a')
  rect(15, 26, 10, 2, '#ffd166')
  rect(18, 24, 4, 6, '#ffd166')
  rect(0, 35, 121, 5, ink)
  for (const x of [8, 16, 29, 37, 102, 112]) {
    oval(x, 42, 4, 4, ink)
    oval(x, 42, 2, 2, '#bb4936')
  }
  // Caldera y chimenea
  rect(66, 15, 45, 21, ink)
  rect(69, 17, 44, 14, '#502940')
  rect(69, 17, 42, 4, '#96514a')
  rect(70, 18, 41, 2, '#f5904d')
  for (const x of [78, 95, 106]) {
    rect(x, 15, 3, 19, '#9d423e')
    rect(x + 1, 17, 2, 7, '#ffab49')
  }
  rect(99, 4, 8, 13, ink)
  rect(100, 6, 2, 8, '#c1714e')
  rect(96, 2, 14, 6, ink)
  rect(96, 4, 14, 2, '#ef9e46')
  oval(87, 13, 5, 5, ink)
  oval(86, 12, 3, 3, '#d2653c')
  rect(112, 20, 4, 13, ink)
  rect(114, 22, 5, 6, '#ff963c')
  rect(116, 22, 3, 5, '#fff69a')
  line(113, 33, 122, 42, '#8e2128', 4)
  // Cabina
  rect(45, 8, 27, 28, ink)
  rect(47, 9, 23, 25, '#c53332')
  rect(49, 10, 19, 14, '#ffb846')
  rect(50, 11, 7, 12, ink)
  rect(60, 11, 7, 12, ink)
  rect(61, 12, 5, 7, '#66a5aa')
  rect(51, 12, 5, 5, '#ff9a42')
  rect(62, 16, 4, 4, '#ff9961')
  rect(61, 15, 6, 2, ink)
  rect(61, 19, 5, 3, '#4b4261')
  rect(43, 5, 31, 4, ink)
  rect(45, 4, 27, 2, '#9b5551')
  rect(46, 4, 26, 1, '#ffae6f')
  rect(45, 32, 73, 4, '#cb3532')
  rect(47, 32, 70, 1, '#ffba51')
  for (const x of [54, 70, 86]) {
    oval(x, 38, 8, 8, ink)
    oval(x, 38, 6, 6, '#ff6b38')
    oval(x, 38, 5, 5, '#602736')
    line(x, 34, x, 42, '#bb3936')
    line(x - 4, 38, x + 4, 38, '#bb3936')
    oval(x, 38, 2, 2, '#ecad68')
  }
}

function foreground(ctx, random, tree) {
  const { line } = brush(ctx)
  for (const side of [0, WIDTH]) {
    const dir = side ? -1 : 1
    for (let i = 0; i < 65; i++) {
      const x = random(0, 183)
      const y = 109 + x * 0.98 + random(-15, 24)
      if (i % 3) tree(ctx, side + x * dir, y, random(12, 25), i % 4 ? maple : birch)
      else fir(ctx, random, side + x * dir, y + 30, random(40, 90), '#501f3d')
    }
    for (let i = 0; i < 7; i++) {
      fir(ctx, random, side + random(35, 81) * dir, 198, random(47, 97), '#55203c')
    }
    for (let i = 0; i < 44; i++) {
      const x = random(0, 166)
      tree(
        ctx,
        side + x * dir,
        183 + x * 0.67 + random(-20, 28),
        random(14, 31),
        i % 3 ? shadow : copper,
      )
    }
    for (let i = 0; i < 15; i++) {
      tree(ctx, side + random(0, 132) * dir, random(248, 288), random(20, 32), shadow)
    }
    for (let i = 0; i < 26; i++) {
      const x = random(0, 127)
      line(side, 0, side + x * dir, 28 - x * 0.16, ink, 4)
    }
    for (let i = 0; i < 30; i++) {
      const x = random(0, 141)
      const y = 38 - x * 0.35 + random(-12, 12)
      tree(ctx, side + x * dir, y, random(12, 27), i % 2 ? maple : birch)
      tree(ctx, side + x * dir, y + random(12, 24), random(3, 8), i % 2 ? maple : birch)
    }
  }
}

function steam(ctx, x, time) {
  const { oval } = brush(ctx)
  const alpha = ctx.globalAlpha
  for (let i = 21; i >= 0; i--) {
    const age = i + ((time * 3.5) % 1)
    const u = x - 4.2 * age + sin(time * 1.6 + age * 0.3) * age * 0.32
    const v = RAIL - 44 - 15 * Math.log(1 + age * 0.61) + 2 * sin(time * 2 + age)
    const r = 3 + age * 0.46 + 1.2 * sin(2 * age - time * 7)
    ctx.globalAlpha = alpha * (1 - (age / 22) ** 2)
    oval(u, v + 1, r + 1, r * 0.85, '#d59b92')
    oval(u - 1, v - 1, r, r * 0.85, '#ffddaf')
    oval(u + 1, v - r * 0.35, r * 0.8, r * 0.62, cream)
  }
  ctx.globalAlpha = alpha
}

function movingTrain(ctx, scene, time) {
  const { line, rect } = brush(ctx)
  const x = round((time * SPEED + 313) % PERIOD)
  for (const tip of [x - PERIOD, x, x + PERIOD]) {
    const u = tip - 126
    if (u < WIDTH && tip > -140) {
      steam(ctx, u + 103, time)
      ctx.drawImage(scene.engine, u, RAIL - 47)
      const dx = round(3 * cos((time * SPEED) / 5))
      const dy = round(3 * sin((time * SPEED) / 5))
      line(u + 54 + dx, RAIL - 9 + dy, u + 86 + dx, RAIL - 9 + dy, '#ffb468', 2)
      rect(u + 70 + dx, RAIL - 10 + dy, 3, 3, '#f8e0a8')
    }
    for (let i = 1; i <= 5; i++) {
      const left = u - i * 76
      if (left < WIDTH && left > -76) ctx.drawImage(scene.coach, left, RAIL - 32)
    }
  }
}

function createScene() {
  const random = seed(105)
  const tree = nursery()
  const landscape = layer((ctx) => {
    sky(ctx, random)
    mountains(ctx, random)
    valley(ctx, random, tree)
    bridge(ctx, random)
  })
  const leaves = Array.from({ length: 42 }, () => [random(0, WIDTH), random(0, HEIGHT), random(7, 18)])
  return {
    landscape,
    trees: layer((ctx) => foreground(ctx, random, tree)),
    engine: layer(engine, 126, 47),
    coach: layer(carriage, 76, 32),
    leaves,
  }
}

let scene

export function train(ctx, t) {
  scene ??= createScene()
  ctx.drawImage(scene.landscape, 0, 0)
  movingTrain(ctx, scene, t)
  ctx.drawImage(scene.trees, 0, 0)
  const { rect } = brush(ctx)
  for (const [u, v, speed] of scene.leaves) {
    const y = ((v + speed * t) % (HEIGHT + 10)) - 5
    const x = (u + speed * t * 0.5 + 10 * sin(t * 1.3 + v)) % WIDTH
    const d = sin(t * 3 + v)
    rect(x, y, 2 + abs(d) * 2, 2, speed > 14 ? '#f5601e' : '#ffbf25')
    rect(x + d * 3, y - 1, 2, 1, '#ffdf66')
  }
}
