import { brush, layer, seed } from './pixel.js'

const WIDTH = 480
const HORIZON = 176
const { floor, round, sin, cos } = Math

function night(ctx) {
  const { rect, gradient } = brush(ctx)
  const rand = seed(5981)
  gradient(0, HORIZON, ['#080d2f', '#092541', '#164565', '#4c6e95', '#f8abb0'])
  for (let i = 0; i < 780; i++) {
    const color = ['#34baca', '#9bd3e8', '#d8ffed', '#b2adc9'][i % 4]
    ctx.globalAlpha = rand(0.4, 1)
    rect(rand(0, WIDTH), rand(0, 147), 1, 1, color)
  }
  ctx.globalAlpha = 1
  for (let i = 0; i < 68; i++) {
    rect(rand(0, WIDTH), rand(108, 156), rand(10, 41), rand(1, 2), '#afedff15')
  }
}

// Bake a luminous, vertically striped curtain. A pair of columns moves as a unit.
function veil(ctx) {
  const { rect } = brush(ctx)
  const rand = seed(1033)
  const colors = [
    '#7060ff00',
    '#7859ff34',
    '#149ec04c',
    '#00d49f73',
    '#00f28da0',
    '#18ee52bd',
    '#7afe70de',
    '#adff6ef7',
    '#41fc8c9e',
    '#1dea8319',
    '#00de7400',
  ]
  const fade = ctx.createLinearGradient(0, 0, 0, 128)
  const stops = [0, 0.22, 0.42, 0.55, 0.67, 0.72, 0.76, 0.78, 0.8, 0.87, 1]
  colors.forEach((color, i) => fade.addColorStop(stops[i], color))
  rect(0, 0, WIDTH, 128, fade)
  const beam = layer(
    (column) => {
      brush(column).gradient(0, 48, ['#66ff8c00', '#66ff8c', '#66ff8c00'])
    },
    1,
    48,
  )
  for (let x = 0; x < WIDTH; x++) {
    ctx.globalAlpha = rand(0, 0.26)
    ctx.drawImage(beam, x, round(rand(9, 57)), 1, round(rand(26, 48)))
  }
}

function lights(ctx, texture, t) {
  ctx.globalCompositeOperation = 'lighter'
  const drift = t * 0.21
  const strip = 2
  for (let x = 0; x < WIDTH; x += strip) {
    const ripple = sin(x / 17 + drift) * 2 + sin(x / 7 - drift) * 1.1
    const shimmer = sin(x / 3 + t * 0.5) * 0.04 + sin(x * 1.1 + drift) * 0.06
    const back = 112 + 18 * cos(x / 54 + drift) + 4 * sin(x / 20 + drift) + ripple
    ctx.globalAlpha = 0.34 + 0.09 * sin(x / 45 + drift) + shimmer
    ctx.drawImage(texture, x, 0, strip, 128, x, round(back - 73), strip, 94)

    const curve = x / 46 + sin(x / 41 - drift) * 0.7 + drift
    const edge = 70 + 30 * sin(curve - 2.8) + 8 * cos(x / 23 - drift) + 6 * sin(x / 89 - drift) + ripple
    const height = 102 + 22 * sin(x / 28 + drift) + 5 * sin(x / 5 + drift)
    ctx.globalAlpha = 0.74 + 0.15 * cos(x / 32 + drift) + shimmer
    ctx.drawImage(texture, x, 0, strip, 128, x, round(edge - height * 0.78), strip, round(height))
  }
  ctx.globalCompositeOperation = 'source-over'
  ctx.globalAlpha = 1
}

function ridge(ctx, rand, points, palette) {
  const { rect, line } = brush(ctx)
  let noise = 0
  const outline = []
  for (let i = 1; i < points.length; i++) {
    const [from, y1] = points[i - 1]
    const [to, y2] = points[i]
    const lit = y1 > y2
    for (let x = from; x < to; x++) {
      noise = noise * 0.84 + rand(-1.45, 1.45)
      const y = round(y1 + ((y2 - y1) * (x - from)) / (to - from) + noise)
      rect(x, y, 1, HORIZON - y, palette[0])
      outline.push({ x, y, lit })
    }
  }
  for (const { x, y, lit } of outline) {
    const length =
      (HORIZON - y) *
      (lit ? 0.66 : 0.43) *
      (0.67 + 0.19 * sin(x / 2.6) + 0.15 * cos(x / 5) + rand(-0.21, 0.18))
    const slope = lit ? -0.39 : 0.14
    const shade = lit ? palette[2] : palette[1]
    line(x, y, x + length * slope, y + length, shade)
    if (lit || rand() < 0.24) {
      const cap = length * rand(0.14, 0.5)
      line(x, y, x + cap * slope, y + cap, lit ? palette[3] : palette[2])
    }
    for (let j = 0; j < 2; j++) {
      const drift = rand(1, 1.35) * length
      rect(x + drift * slope, y + drift, rand(1, 2), rand(1, 4), shade)
    }
  }
}

function fjord(ctx) {
  const { rect, oval } = brush(ctx)
  const rand = seed(371)
  ridge(
    ctx,
    rand,
    [
      [0, 104],
      [78, 130],
      [123, 110],
      [147, 128],
      [168, 119],
      [198, 139],
      [221, 129],
      [260, 157],
      [300, 121],
      [332, 142],
      [410, 92],
      [480, 120],
    ],
    ['#374579', '#526995', '#81b7d7', '#c6f4ef'],
  )
  ridge(
    ctx,
    rand,
    [
      [0, 81],
      [53, 113],
      [92, 79],
      [102, 95],
      [110, 89],
      [128, 117],
      [140, 109],
      [171, 144],
      [186, 140],
      [235, 168],
      [268, 157],
      [285, 145],
      [303, 150],
      [333, 123],
      [347, 130],
      [375, 87],
      [386, 104],
      [401, 90],
      [437, 130],
      [480, 70],
    ],
    ['#1d305a', '#314676', '#588dba', '#a1e2e8'],
  )
  ridge(
    ctx,
    rand,
    [
      [0, 68],
      [23, 104],
      [38, 95],
      [64, 128],
      [88, 124],
      [129, 156],
      [174, 170],
      [207, 176],
      [244, 176],
      [295, 164],
      [370, 130],
      [390, 136],
      [455, 66],
      [480, 83],
    ],
    ['#101c41', '#263862', '#305e89', '#71b3c9'],
  )
  // Lights along the distant shore.
  for (let i = 0; i < 50; i++) {
    const x = rand(48, 325)
    const y = rand(170, 174)
    if (x > 155 && x < 260) continue
    oval(x, y, 3, 2, '#ff7f2d38')
    rect(x, y, rand(1, 2), 1, '#ffcf61')
  }
}

function water(ctx, landscape, t) {
  const { rect } = brush(ctx)
  rect(0, HORIZON, WIDTH, 270 - HORIZON, '#111c45')
  for (let y = 0; y < 270 - HORIZON; y++) {
    const dx = round((sin(y * 21.3 + t) + sin(y * 0.8 - t * 1.4)) * (1 + y * 0.07))
    const dy = Math.max(0, round(y * 1.38 + 2 * sin(y + t)))
    ctx.drawImage(landscape, 0, HORIZON - 1 - dy, WIDTH, 1, dx, HORIZON + y, WIDTH, 1)
  }
  rect(0, HORIZON, WIDTH, 94, '#06133872')
  for (let i = 0; i < 520; i++) {
    const x = ((i * 61.7) % WIDTH) + sin(t + i * 3) * 3
    const y = (i * 33.2) % 94
    const width = 8 + sin(t * 1.5 + i) * 7
    rect(x, HORIZON + y, width, 1, i % 4 ? '#09123265' : '#64e8df77')
  }
}

function pine(ctx, rand, x, y, h) {
  const { rect } = brush(ctx)
  rect(x, y - h, 1, h, '#13213e')
  for (let j = 1; j < h - 2; j++) {
    const dx = j * 0.18 * (0.74 + (j % 6) / 12)
    const left = round(x - dx)
    const right = round(x + dx)
    const top = y - h + j
    rect(left, top, right - left + 1, 1, '#0c1835')
    if (j % 6 < 4) rect(left, top, rand(1, dx + 1), 1, '#719dc7')
  }
}

function cottage(ctx, x, y, size, paint, church = false) {
  const { rect, line, oval } = brush(ctx)
  const w = round(size * 1.13)
  const h = round(size * 1.18)
  const base = y - h
  rect(x - size, base, size * 2 + w, h, paint)
  rect(x + size, base, w, h, '#46203d')
  for (let j = 0; j <= h; j += 3) rect(x - size, base + j, size * 2 + w, 1, '#3417364c')
  for (let j = 0; j <= size; j++) {
    rect(x - j, base - size + j, j * 2 + 1, 1, paint)
    rect(x + j, base - size + j, w + 1, 1, '#516492')
    rect(x + j, base - size + j, w + 1, 2, '#85bada')
  }
  rect(x - size, y - 2, w + size * 2, 2, '#16172e')
  line(x - size - 2, base + 1, x, base - size - 1, '#382440', 3)
  line(x, base - size - 1, x + size + 2, base + 1, '#382440', 3)
  line(x - size - 2, base, x, base - size - 2, '#d7f5f6', 2)
  line(x, base - size - 2, x + size + 2, base, '#bce8f4', 2)
  rect(x, base - size - 2, w + 1, 2, '#b4eaf3')
  rect(x + size + 2, base, w, 2, '#4879aa')
  if (church) {
    const spire = base - size - 12
    rect(x - 5, spire, 11, h + 14, '#e39265')
    rect(x + 3, spire, 4, h + 14, '#85495a')
    for (let j = 0; j < 24; j++) {
      const dx = floor(j * 0.28)
      rect(x - dx, spire - 24 + j, dx * 2 + 1, 1, '#142344')
      rect(x - dx, spire - 24 + j, 1, 1, '#a9edee')
    }
    rect(x, spire - 30, 1, 8, '#ffc967')
    rect(x - 2, spire - 28, 5, 1, '#ffc967')
    rect(x - 2, spire + 3, 4, 7, '#452439')
    rect(x - 1, spire + 4, 2, 5, '#ffd868')
  } else {
    rect(x + w, base - size - 5, 4, 10, '#5d2d4b')
    rect(x + w - 1, base - size - 6, 6, 1, '#e3fffe')
  }
  rect(x - 2, y - h * 0.62, 5, h * 0.62, '#341936')
  for (const wx of [x - size * 0.64, x + size * 0.64, x + size + w / 2]) {
    const wy = base + h * 0.42
    const r = Math.max(1, round(size / 6))
    oval(wx, wy, r * 4, r * 4, '#ff671738')
    rect(wx - r - 1, wy - r - 2, r * 2 + 3, r * 2 + 4, '#5c1930')
    rect(wx - r, wy - r - 1, r * 2 + 1, r * 2 + 2, '#ff9f2f')
    rect(wx - r, wy - r, r * 2 + 1, r * 2, '#ffec84')
    rect(wx, wy - r - 1, 1, r * 2 + 2, '#da5920')
    oval(wx, y + 1, 6, 1, '#ffbf837f')
  }
}

function village(ctx) {
  const rand = seed(6159)
  const { rect, line, oval } = brush(ctx)
  // A long snowy spit and its dark waterline.
  for (let x = 231; x < WIDTH; x++) {
    const base = round(189 + (x - 231) * 0.082 + 3 * sin(x / 29))
    const y = round(189 - (x - 231) * 0.18 + 3 * sin(x / 17) + rand(-1, 1))
    rect(x, y, 1, base - y, '#719ac6')
    rect(x, y, 1, 2, '#acdeef')
    rect(x, base - 6, 1, 7 + rand(0, 2), '#121832')
    rect(x, base - 9, 1, 4 + rand(-1, 2), '#355280')
    rect(x, base - 10, 1, 2, '#a5dbec')
  }
  for (let i = 0; i < 38; i++) {
    const x = rand(265, 490)
    const y = 185 - (x - 231) * 0.15
    pine(ctx, rand, round(x), round(y), round(rand(16, 46)))
  }
  cottage(ctx, 399, 167, 9, '#b74237')
  cottage(ctx, 346, 175, 14, '#de8852', true)
  cottage(ctx, 293, 179, 8, '#a02b43')
  cottage(ctx, 377, 184, 12, '#b93836')
  cottage(ctx, 256, 186, 6, '#ac3337')
  cottage(ctx, 316, 187, 11, '#af3447')
  cottage(ctx, 435, 177, 17, '#ba3434')
  for (const [x, y, h] of [
    [275, 188, 27],
    [359, 184, 23],
    [292, 188, 14],
    [408, 189, 44],
    [418, 184, 31],
    [450, 199, 41],
    [467, 193, 67],
    [480, 191, 87],
  ]) {
    pine(ctx, rand, x, y, h)
  }
  for (let i = 0; i < 72; i++) {
    const x = rand(240, WIDTH)
    const y = round(187 + (x - 231) * 0.082 + 3 * sin(x / 29))
    rect(x, y, rand(1, 5), rand(1, 3), '#222a50')
  }
  // Snow on the pier, amber lamps at both ends.
  rect(289, 193, 84, 4, '#331c36')
  rect(289, 192, 84, 1, '#b2d6dc')
  for (let x = 290; x < 375; x += 10) rect(x, 188, 2, 13, '#241c38')
  line(290, 190, 372, 190, '#241c38')
  for (const x of [290, 331, 371]) {
    rect(x, 181, 1, 10, '#1b1837')
    oval(x, 182, 6, 6, '#ff751951')
    rect(x - 1, 180, 3, 4, '#fff99d')
    rect(x - 2, 179, 5, 1, '#452745')
  }
}

function ice(ctx) {
  const { rect } = brush(ctx)
  const rand = seed(105)
  const floes = [
    [0, 201, 51, 7],
    [85, 188, 16, 2],
    [135, 202, 9, 2],
    [61, 231, 45, 5],
    [144, 249, 22, 4],
    [263, 238, 24, 2],
    [378, 231, 37, 4],
    [463, 260, 108, 9],
    [0, 273, 127, 15],
    [189, 218, 18, 2],
    [437, 217, 18, 2],
  ]
  for (const [x, y, w, h] of floes) {
    rect(x - w / 2, y + h, w, h * 0.66, '#0c1535bd')
    for (let i = -w; i < w; i++) {
      const radius = 1 - Math.abs(i / w)
      const height = Math.max(1, round(h * radius + sin(i / 4) + rand(0, 1)))
      const depth = h * Math.min(1, radius * 3) * (1 + 0.2 * sin(i / 6))
      rect(x + i, y - height, 1, height + depth, '#214677')
      rect(x + i, y - height, 1, height + depth * 0.5, '#4383af')
      rect(x + i, y - height, 1, height, '#97dae2')
      rect(x + i, y - height, 1, 1, '#c4f6ef')
    }
  }
}

function glints(ctx, t) {
  const { rect, oval } = brush(ctx)
  for (const x of [290, 331, 371, 439]) {
    for (let i = 0; i < 12; i++) {
      const y = i * 2 + 200 + (x - 290) / 17
      ctx.globalAlpha = 0.82 - 0.058 * i
      rect(x + sin(t + i * 23) * 4, y, 5 + cos(i * 4 + t * 1.3) * 3, 1, '#ff9828')
    }
  }
  for (let i = 0; i < 115; i++) {
    const x = 249 + ((i * 71) % 157) + sin(i + t) * 2
    const y = 193 + ((i * 31) % 24) + (x - 245) * 0.05
    const size = 3 + 2 * cos(i * 9 - t * 2)
    ctx.globalAlpha = 0.45 + 0.35 * sin(i * 13 + t * 1.4)
    rect(x, y, size, 1, '#ff972f')
  }
  ctx.globalAlpha = 1
  for (let i = 0; i < 90; i++) {
    const x = (i * 317 + t * 3 + sin(i + t) * 2) % WIDTH
    const y = (i * 61 + t * (2 + (i % 6))) % 270
    if (i % 7 === 0) oval(x, y, 2, 2, '#defbff26')
    rect(x, y, 1, 1, '#faffffbe')
  }
}

let scene

function createScene() {
  return {
    sky: layer(night),
    texture: layer(veil, WIDTH, 128),
    mountains: layer(fjord),
    shore: layer(village),
    ice: layer(ice),
    reflection: layer(() => {}, WIDTH, HORIZON),
  }
}

export function aurora(ctx, t) {
  scene ??= createScene()
  const above = scene.reflection.getContext('2d')
  above.imageSmoothingEnabled = false
  above.drawImage(scene.sky, 0, 0)
  lights(above, scene.texture, t)
  above.drawImage(scene.mountains, 0, 0)
  ctx.drawImage(scene.reflection, 0, 0)
  water(ctx, scene.reflection, t)
  ctx.drawImage(scene.shore, 0, 0)
  glints(ctx, t)
  ctx.drawImage(scene.ice, 0, 0)
}
