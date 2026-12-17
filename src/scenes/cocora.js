// Valle de Cocora, Quindío. Each plane is drawn at its native pixel resolution.
const W = 480,
  H = 270
const { sin, cos, round, floor, abs, PI } = Math

function random(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}

function surface(w, h, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (draw === sky) {
    sky(ctx)
  } else {
    // Bake each textured plane in one pass instead of submitting thousands
    // of individual grass and leaf pixels to the browser's compositor.
    const plane = ctx.createImageData(w, h)
    draw({ width: w, height: h, data: plane.data })
    ctx.putImageData(plane, 0, 0)
  }
  return canvas
}

const pigments = new Map()

function rgb(hex) {
  if (!pigments.has(hex)) {
    const color = parseInt(hex.slice(1, 7), 16)
    pigments.set(hex, [
      color >>> 16,
      (color >> 8) & 255,
      color & 255,
      hex.length === 9 ? parseInt(hex.slice(7), 16) : 255,
    ])
  }
  return pigments.get(hex)
}

function dot(plane, color, x, y, w = 1, h = 1) {
  const { data, width, height } = plane
  const rgba = rgb(color)
  x = round(x)
  y = round(y)
  const right = Math.min(width, x + w),
    bottom = Math.min(height, y + h)
  for (let j = Math.max(y, 0); j < bottom; j++) {
    for (let i = Math.max(x, 0); i < right; i++) {
      const p = (j * width + i) * 4
      data[p] = rgba[0]
      data[p + 1] = rgba[1]
      data[p + 2] = rgba[2]
      data[p + 3] = rgba[3]
    }
  }
}

function stroke(ctx, color, x1, y1, x2, y2, w = 1) {
  const steps = Math.max(abs(x2 - x1), abs(y2 - y1), 1)
  for (let i = 0; i <= steps; i++) {
    dot(ctx, color, x1 + ((x2 - x1) * i) / steps, y1 + ((y2 - y1) * i) / steps, w)
  }
}

function oval(ctx, color, x, y, rx, ry) {
  for (let i = -ry; i <= ry; i++) {
    const r = round(rx * Math.sqrt(1 - (i * i) / (ry * ry)))
    dot(ctx, color, x - r, y + i, 2 * r + 1)
  }
}

function sky(ctx) {
  const gradient = ctx.createLinearGradient(0, 0, 0, 140)
  gradient.addColorStop(0, '#248acb')
  gradient.addColorStop(0.55, '#61cfee')
  gradient.addColorStop(1, '#ecfff3')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, W, 150)
}

function clouds(ctx) {
  let rand = random(859)
  const colors = ['#b4e7f2', '#dcf6f6', '#fffde9']
  for (let i = 0; i < 60; i++) {
    const x = rand() * W * 2,
      y = rand() * 95
    dot(ctx, '#e2ffff55', x, y, 4 + round(rand() * 27))
    dot(ctx, '#e2ffff55', x + 5, y - 2, 1 + round(rand() * 7))
  }

  // Small scallops around a chain of large cumulus towers.
  for (const [cx, base, size] of [
    [0, 81, 48],
    [115, 77, 38],
    [187, 102, 19],
    [286, 85, 22],
    [369, 78, 56],
    [459, 89, 33],
    [519, 72, 26],
    [601, 101, 32],
    [688, 82, 51],
    [756, 72, 23],
    [830, 93, 38],
    [960, 81, 48],
  ]) {
    rand = random(size * 271 + base)
    const puffs = []
    for (let i = -5; i <= 5; i++) {
      const r = round(size * (0.08 + 0.16 * rand() + 0.25 * (1 - abs(i / 5))))
      const x = cx + i * size * 0.26
      const y = base - (1 - abs(i / 5)) * size * 0.66 + rand() * 8
      puffs.push([x, y, r])
      for (let j = -5; j < 6; j++) {
        puffs.push([x + sin(j / 3) * r, y - cos(j / 3) * r, round(r * (0.12 + rand() * 0.32)) + 1])
      }
    }
    colors.forEach((c, layer) => {
      for (const [x, y, r] of puffs) {
        const offset = (2 - layer) * r
        oval(ctx, c, x + offset * 0.25, y + offset * 0.57, r + 2, r)
      }
    })
    for (let i = 0; i < 25; i++) {
      const x = cx + (rand() - 0.35) * size * 1.7
      const r = round(rand() * size * 0.22) + 1
      const y = base + 1 - rand() * size * 0.34
      oval(ctx, i % 2 ? '#d4f4f5' : '#b7e7ee', x, y, r + 2, r)
      oval(ctx, '#fffde9', x - r * 0.8, y + 4, r + 2, r)
    }
    for (let i = 0; i < 28; i++) {
      const x = cx + (rand() - 0.5) * size * 3.5
      const y = base + rand() * 9
      dot(ctx, i % 3 ? '#dcf6f6' : '#fffce6', x, y, 3 + floor(rand() * 26), 1 + floor(rand() * 2))
    }
  }
}

// A jagged skyline with light catching the west slope of each spur.
function ridge(ctx, rand, knots, colors, haze, bottom) {
  const rim = []
  for (let x = -100, n = 0; x < W + 100; x++) {
    while (knots[n + 1][0] < x) n++
    const [x1, y1] = knots[n],
      [x2, y2] = knots[n + 1]
    rim[x] = round(
      y1 + ((y2 - y1) * (x - x1)) / (x2 - x1) + 1.6 * sin(x * 0.28) + 1.1 * sin(x * 0.47) + rand() * 2,
    )
  }
  for (let x = 0; x < W; x++) {
    const side = x < W / 2 ? 1 : -1
    let start = rim[x],
      previous
    for (let y = rim[x]; y <= bottom; y++) {
      const d = y - rim[x]
      const i = x - round(side * d * 0.42 + sin(y / 5) + 1.3 * rand())
      const slope = rim[i - 9] - rim[i + 8] + sin(i / 7) * 3 + 3 * rand()
      const color = colors[slope > 12 ? 3 : slope > 4 ? 2 : slope > -3 ? 1 : 0]
      if (color !== previous || y === bottom) {
        if (previous) dot(ctx, previous, x, start, 1, y - start)
        previous = color
        start = y
      }
    }
  }
  const mist = rgb(haze)
  for (let y = bottom - 54; y < bottom; y++) {
    const amount = (y - bottom + 54) / 58
    for (let p = y * W * 4; p < (y + 1) * W * 4; p += 4) {
      for (let j = 0; j < 3; j++) {
        ctx.data[p + j] += amount * (mist[j] - ctx.data[p + j])
      }
    }
  }
}

const woodland = ['#10475a', '#126465', '#1c8770', '#58ab52', '#9bce42']
const farWood = ['#267470', '#398d72', '#5ba460', '#95c74f', '#c9e250']

function tree(ctx, rand, x, y, r, palette) {
  oval(ctx, palette[0], x, y, r, r)
  for (let i = 0; i < 11; i++) {
    const a = rand() * 6.28
    const dx = cos(a) * r * 0.75,
      dy = sin(a) * r * 0.72
    const k = Math.max(0, Math.min(3, round(1.5 - ((dx + dy) / r) * 1.5)))
    const s = round(r * (0.22 + rand() * 0.32))
    oval(ctx, palette[k], x + dx, y + dy, s + 1, s || 1)
    dot(ctx, palette[k + 1], x + dx - s, y + dy - s, s || 1)
  }
}

function meadow(ctx, rand, edge, palette, n) {
  for (let x = 0; x < W; x++) {
    const y = round(edge(x) + rand() * 2)
    dot(ctx, palette[1], x, y, 1, H - y)
    dot(ctx, palette[2], x, y, 1, 2 + floor(rand() * 5))
  }
  for (let i = 0; i < n; i++) {
    const x = floor(rand() * W)
    const y = edge(x) + rand() * 54 + 2
    const width = floor(rand() * 16) + 2
    const c = palette[i % 3 ? 0 : 2]
    const dh = (edge(x + width) - edge(x)) * 0.6
    stroke(ctx, c, x, y, x + width, y + dh)
    if (i % 4) stroke(ctx, c, x + 4, y + 1, x + width, y + dh + 1)
  }
}

function palmsInDistance(ctx, rand) {
  for (const x of [23, 56, 87, 93, 121, 134, 149, 203, 211, 292, 305, 335, 377, 385, 448]) {
    const y = 155 - abs(x - 224) * 0.12 + rand() * 15
    const dx = rand() * 10 - 5
    const top = y - 24 - rand() * 26
    const color = x % 3 ? '#235c59' : '#2e7461'
    stroke(ctx, color, x + dx, y, x, top)
    for (let i = 0; i < 12; i++) {
      const ex = rand() * 16 - 8
      const ey = rand() * 10 - 5
      stroke(ctx, color, x, top, x + ex * 0.63, top + ey - 2)
      stroke(ctx, color, x + ex * 0.63, top + ey - 2, x + ex, top + ey)
    }
  }
}

function trail(ctx, rand) {
  const route = [
    [255, 179, 1],
    [253, 186, 5],
    [308, 194, 15],
    [304, 200, 20],
    [201, 214, 25],
    [187, 221, 32],
    [217, 235, 38],
    [295, 270, 50],
  ]
  for (let y = 179, i = 0; y < H; y++) {
    while (y > route[i + 1][1]) i++
    const [ax, ay, aw] = route[i],
      [bx, by, bw] = route[i + 1]
    const t = (y - ay) / (by - ay)
    const x = ax + (bx - ax) * (0.5 - cos(t * PI) * 0.5)
    const w = aw + (bw - aw) * t
    dot(ctx, '#ae812e', x - w - 3, y, round(2 * w + 5 + 4 * rand()))
    dot(ctx, '#e6a454', x - w - 1, y, round(w * 2 + 4 * rand()))
    dot(ctx, '#ffd581', x - w * 0.83 + rand() * 4, y, round(w * 1.55 + rand() * 4))
    for (let j = 0; j < 4; j++) {
      dot(ctx, j % 2 ? '#db9550' : '#ffed9c', x + (rand() - 0.5) * 2 * w, y, floor(rand() * 5) + 1)
    }
  }
}

function finca(ctx, rand) {
  // Whitewashed walls, painted timber and clay tiles.
  const box = (c, x, y, w, h) => dot(ctx, c, x, y, w, h)
  const beam = '#562f33',
    shutter = '#006775'
  box('#728532', 225, 178, 74, 5)
  box('#7b5433', 229, 177, 62, 5)
  box('#e6e4d1', 231, 158, 56, 21)
  box('#fffbe0', 231, 163, 46, 15)
  box('#13a2a0', 231, 175, 56, 4)
  box('#116278', 277, 158, 10, 21)
  box('#701f24', 266, 140, 6, 11)
  box('#ffc18a', 266, 140, 4, 11)
  box(beam, 265, 139, 8, 2)
  for (const x of [238, 250, 264]) {
    const door = x === 250
    box(beam, x, 165, 8, door ? 14 : 8)
    box(shutter, x + 1, 165, 7, door ? 14 : 8)
    box('#102f48', x + 2, 166, 4, door ? 13 : 5)
    box('#62dde3', x + 1, 166, 1, door ? 12 : 5)
    box('#ee994d', x - 1, 164, 10, 1)
    if (!door) {
      box('#f96137', x - 1, 172, 10, 2)
      box('#51a42e', x, 171, 9, 2)
      for (let i = 0; i < 6; i++)
        dot(ctx, i % 2 ? '#fe353f' : '#ffe732', x + rand() * 8, 169 + rand() * 2)
    }
  }
  for (let i = 0; i < 14; i++) {
    box('#922e27', 239 - i, 145 + i, 41 + 2 * i, 2)
    box(i % 3 ? '#ed5427' : '#ff8735', 239 - i, 145 + i, 38 + i, 1)
    for (let j = 0; j < 10; j++) dot(ctx, '#ffab48', 240 - i + rand() * (34 + i), 145 + i, 2)
    box('#ae3824', 277 + i * 0.24, 145 + i, 3 + floor(i * 0.68), 1)
  }
  box(beam, 225, 159, 69, 2)
  box('#fdb44d', 238, 144, 43, 1)
  for (const x of [231, 248, 260, 276, 286]) {
    box(beam, x, 160, 2, 20)
    box('#e46528', x, 162, 1, 17)
  }
  box('#ffbf59', 248, 179, 12, 1)
  box('#efac60', 247, 181, 14, 1)
  for (let i = 0; i < 6; i++) tree(ctx, rand, 280 + rand() * 17, 178, 3, woodland)
}

function willys(ctx) {
  const rows = [
    '         yyoo    ',
    '     qqyyeeeeqq  ',
    '    ddddddddddd  ',
    '    dssssdcsssd  ',
    '    dcsssdcassd  ',
    '    dacccdaaaad  ',
    ' qqqrrrrrrrrrrd  ',
    ' ertrrrrereerrd  ',
    ' orrddrrerrddrd  ',
    'aazdddddddddddza ',
    '  dbbd    dbbd   ',
    '   dd      dd    ',
  ]
  const colors = {
    d: '#162339',
    a: '#30505c',
    b: '#b8b6a0',
    c: '#78cae0',
    s: '#e6ffff',
    y: '#fbdb38',
    o: '#ffcb68',
    e: '#a1212a',
    q: '#ff9358',
    t: '#fffcc0',
    r: '#f43b2d',
    z: '#d6e5dd',
  }
  oval(ctx, '#7c742b', 217, 185, 16, 2)
  rows.forEach((row, y) => {
    for (let i = 0; i < row.length; i++) {
      if (colors[row[i]]) dot(ctx, colors[row[i]], 203 + i * 1.55, 168 + y * 1.5, 2, 2)
    }
  })
}

// Base, tip, radius of crown. The trunks are rarely straight in the wind.
const palms = [
  [25, 192, 48, 35, 38],
  [114, 170, 131, 78, 21],
  [185, 181, 173, 61, 28],
  [318, 179, 327, 88, 20],
  [415, 208, 381, 47, 41],
  [449, 185, 455, 83, 23],
]

function trunk(ctx, [x, y, topX, topY, size]) {
  const width = size / 9
  for (let j = 0; j <= y - topY; j++) {
    const s = j / (y - topY)
    const curve = x + (topX - x) * s ** 1.55
    const w = round(width * (1.5 - s * 0.73))
    dot(ctx, '#182e39', curve, y - j, w)
    dot(ctx, j % 6 ? '#a58660' : '#645441', curve, y - j, Math.ceil(w / 2))
    if (s > 0.36) dot(ctx, j % 5 ? '#ffe6af' : '#ab9c78', curve, y - j)
  }
}

function crown(ctx, size, phase) {
  const x = size + 3,
    y = size + 3
  const rand = random(size * 199)
  const colors = ['#163540', '#0f4645', '#12604b', '#419749', '#83b737']
  for (let i = 0; i < 26; i++) {
    const a = i * ((PI * 2) / 26) + rand() * 0.14
    const reach = size * (0.7 + rand() * 0.27)
    const dx = sin(a) * reach
    const dy = (cos(a) * 0.65 + 0.22) * reach
    const arch = (rand() * 0.2 + 0.18) * reach
    const c = (i % 2) + (dy < 0 ? 1 : 0)
    const wind = phase * (0.45 + rand() * 0.55) * size * 0.055
    for (let n = 1; n <= size; n++) {
      const u = n / size
      const px = x + dx * u + u * u * wind
      const py = y + dy * u - arch * u * (1 - u) * 4 + wind * u * sin(a)
      const length = (0.35 + rand() * 0.65) * sin(u * PI) * size * 0.18
      const col = colors[c + (n % 4 === 0 ? 1 : 0)]
      dot(ctx, col, px, py, 1, 1 + round(length))
      if (n % 4 !== 2) dot(ctx, colors[c + 2], px, py)
    }
  }
}

function hillside(ctx) {
  const rand = random(712)
  ridge(
    ctx,
    rand,
    [
      [-100, 65],
      [67, 82],
      [129, 64],
      [180, 94],
      [213, 81],
      [236, 91],
      [261, 75],
      [283, 80],
      [307, 66],
      [371, 89],
      [438, 76],
      [590, 83],
    ],
    ['#478eb8', '#62aac9', '#8dcbda', '#b8e5e2'],
    '#dafbec',
    137,
  )
  ridge(
    ctx,
    rand,
    [
      [-100, 127],
      [53, 80],
      [92, 87],
      [134, 113],
      [197, 91],
      [258, 123],
      [316, 94],
      [352, 98],
      [420, 62],
      [490, 96],
      [590, 88],
    ],
    ['#206999', '#2589ac', '#3da6b0', '#69c2b6'],
    '#a2eed1',
    155,
  )
  ridge(
    ctx,
    rand,
    [
      [-100, 80],
      [14, 82],
      [56, 102],
      [76, 97],
      [115, 116],
      [155, 110],
      [210, 132],
      [236, 140],
      [289, 114],
      [339, 119],
      [396, 95],
      [445, 92],
      [590, 72],
    ],
    ['#175d7d', '#157e81', '#2d9b7f', '#5bb965'],
    '#8ddf8d',
    171,
  )

  const slope = (x) => 150 - abs(x - 246) * 0.14 + sin(x / 30) * 6
  meadow(ctx, rand, slope, ['#519e39', '#65ad3a', '#8fca39'], 800)
  palmsInDistance(ctx, rand)
  for (let i = 0; i < 174; i++) {
    const x = rand() * W
    tree(ctx, rand, x, slope(x) + 9 + rand() * 18, 3 + floor(rand() * 8), farWood)
  }
  const lawn = (x) => 170 - abs(x - 220) * 0.065 + 4 * sin(x / 27)
  meadow(ctx, rand, lawn, ['#85b628', '#a3cd2b', '#d1e72f'], 920)
  for (let x = 0; x < W; x += 4) {
    if (x < 158 || x > 300)
      tree(ctx, rand, x, lawn(x) - 7 + rand() * 12, 5 + floor(rand() * 9), woodland)
  }
  for (const palm of palms) trunk(ctx, palm)
  meadow(
    ctx,
    rand,
    (x) => 189 + sin(x / 58) * 9 - cos(x / 36) * 2,
    ['#689f24', '#89bc24', '#badb2b'],
    1180,
  )
  meadow(ctx, rand, (x) => 211 + sin(x / 65) * 13, ['#41832d', '#559928', '#8fc024'], 1250)
  meadow(ctx, rand, (x) => 243 + sin(x / 44) * 8, ['#176536', '#307f36', '#73b32c'], 1290)
  for (const [x, y, , , r] of palms) {
    for (let j = 0; j < r; j++) {
      const height = round(j * 0.18 + 1)
      dot(ctx, j % 5 ? '#467d24' : '#69a22a', x + j, y - 1 + j * 0.15, 1, height)
    }
  }
  trail(ctx, rand)
  finca(ctx, rand)
  willys(ctx)
  for (let i = 0; i < 480; i++) {
    const x = rand() * W,
      y = 184 + rand() * 86
    if (x > 138 && x < 340) continue
    const h = round((y - 160) * (0.02 + rand() * 0.05))
    stroke(ctx, '#316f34', x, y, x + 2, y - h)
    const c = ['#f5f997', '#ffbd19', '#fffddd', '#ff6550'][i % 4]
    if (i % 5) dot(ctx, c, x + 1, y - h, h > 3 ? 3 : 1, h > 4 ? 2 : 1)
  }
  for (const edge of [0, W]) {
    for (let i = 0; i < 46; i++) {
      const x = abs(edge - rand() * 125)
      const y = 211 + abs(edge - x) * 0.46 + rand() * 33
      tree(ctx, rand, x, y, floor(rand() * 15) + 7, woodland)
    }
    for (let i = 0; i < 235; i++) {
      const x = abs(edge - rand() * 150)
      const y = 206 + abs(edge - x) * 0.33 + rand() * 56
      const h = round(4 + rand() * 12)
      const bend = x > W / 2 ? -3 : 3
      stroke(ctx, '#0e4341', x, y + h, x + bend, y, 2)
      stroke(ctx, '#55ab3a', x + 1, y + h, x + bend + 1, y)
      dot(ctx, '#add835', x + bend, y, 2)
      if (i % 4) continue
      const c = i % 8 ? '#ff6132' : '#ffb71f'
      dot(ctx, '#ab4328', x + bend - 1, y, 4, 3)
      dot(ctx, c, x + bend - 2, y, 6, 2)
      dot(ctx, c, x + bend - 1, y - 1, 4)
      dot(ctx, '#fff8a9', x + bend, y, 2)
    }
  }
}

function animate(ctx, color, x, y, w = 1, h = 1) {
  ctx.fillStyle = color
  ctx.fillRect(round(x), round(y), w, h)
}

function flag(ctx, t) {
  animate(ctx, '#613337', 298, 147, 1, 32)
  animate(ctx, '#ffe78e', 298, 146, 1, 32)
  for (let x = 0; x < 15; x++) {
    const y = 146 + sin(t * 3 - x * 0.5) * (x / 11) + x / 9
    animate(ctx, '#ffdb15', 299 + x, y, 1, 4)
    animate(ctx, '#124cb6', 299 + x, y + 4, 1, 2)
    animate(ctx, '#fe3430', 299 + x, y + 6, 1, 2)
  }
}

function birds(ctx, t) {
  for (let i = 0; i < 6; i++) {
    const x = ((((t * 12 + 218 - i * 11) % 545) + 545) % 545) - 10
    const y = 47 + sin(x / 38 + i) * 4 + i * 2 + cos(i * 5) * 6
    const flap = sin(t * 6 + i) > 0.4 ? 1 : -1
    animate(ctx, '#143751', x, y, 2)
    animate(ctx, '#143751', x - 2, y + flap, 2)
    animate(ctx, '#143751', x + 2, y + flap, 2)
  }
}

function butterflies(ctx, t) {
  for (let i = 0; i < 12; i++) {
    const x = 238 + sin(t * 0.29 + i * 69) * 190 + cos(t * 1.8 + i) * 6
    const y = 208 + 14 * cos(i * 4 + t * 0.7) + 6 * sin(t * 2 + i)
    const spread = round(sin(t * 12 + i * 0.5)) + 1
    const c = i % 3 === 0 ? '#52f9ff' : '#fffcb1'
    animate(ctx, '#284c41', x, y)
    animate(ctx, c, x - spread, y - 1, spread, 2)
    animate(ctx, c, x + 1, y - 1, spread, 2)
  }
}

let layers

export function cocora(ctx, t) {
  if (!layers) {
    layers = {
      sky: surface(W, H, sky),
      clouds: surface(2 * W, 142, clouds),
      land: surface(W, H, hillside),
      crowns: palms.map(([, , , , r]) =>
        [-1, -0.5, 0, 0.5, 1].map((phase) => surface(2 * r + 7, 2 * r + 7, (c) => crown(c, r, phase))),
      ),
    }
  }
  ctx.drawImage(layers.sky, 0, 0)
  const travel = round(t * 1.55) % (W * 2)
  ctx.drawImage(layers.clouds, travel, 0)
  ctx.drawImage(layers.clouds, travel - W * 2, 0)
  birds(ctx, t)
  ctx.drawImage(layers.land, 0, 0)
  palms.forEach(([, , x, y, r], i) => {
    const wind = round(2 + sin(t * 1.7 + i) * 1.3 + sin(t * 3.7 + i * 0.6) * 0.7)
    ctx.drawImage(layers.crowns[i][wind], x - r - 2, y - r - 3)
  })
  for (let i = 0; i < 12; i++) {
    const progress = (i / 12 + t / 6) % 1
    const y = 138 - progress * 23
    const x = 268 + progress * (17 + sin(t * 1.5 - progress * 8) * 6)
    animate(ctx, progress < 0.4 ? '#fffde578' : '#fffde536', x, y, 2 + round(progress * 6), 2)
  }
  flag(ctx, t)
  butterflies(ctx, t)
}
