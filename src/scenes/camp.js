// A moonlit camp. Paint the landscape once, then animate the light sources.
const WIDTH = 480
const HEIGHT = 270
const MOON_X = 165
const MOON_Y = 73
const SHORE = 145
const FIRE_X = 233
const FIRE_Y = 208

function pixel(ctx, x, y, color, w = 1, h = 1) {
  ctx.fillStyle = color
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
}

function line(ctx, x1, y1, x2, y2, color, width = 1) {
  const steps = Math.max(1, Math.abs(x2 - x1), Math.abs(y2 - y1))
  for (let i = 0; i <= steps; i++) {
    const f = i / steps
    pixel(ctx, x1 + (x2 - x1) * f, y1 + (y2 - y1) * f, color, width, width)
  }
}

function oval(ctx, x, y, rx, ry, color) {
  for (let i = -ry; i <= ry; i++) {
    const dx = Math.round(rx * Math.sqrt(1 - (i / ry) ** 2))
    pixel(ctx, x - dx, y + i, color, 2 * dx + 1)
  }
}

// Scan-line fill keeps the diagonal edges on the same grid as the sprites.
function shape(ctx, color, points) {
  const rows = points.map(([, y]) => y)
  for (let y = Math.min(...rows); y < Math.max(...rows); y++) {
    const xs = []
    for (let i = 0; i < points.length; i++) {
      const [x1, y1] = points[i]
      const [x2, y2] = points[(i + 1) % points.length]
      if (y1 > y !== y2 > y) xs.push(Math.round(x1 + ((x2 - x1) * (y - y1)) / (y2 - y1)))
    }
    xs.sort((a, b) => a - b)
    for (let i = 0; i < xs.length; i += 2) pixel(ctx, xs[i], y, color, xs[i + 1] - xs[i])
  }
}

function sky(ctx, random) {
  const bands = [
    '#0e1242',
    '#14194c',
    '#181f59',
    '#1d2767',
    '#223077',
    '#263987',
    '#294499',
    '#2d52aa',
    '#3663b9',
    '#4379c8',
    '#5795d8',
    '#76b9ea',
  ]
  for (let y = 0; y < SHORE; y++) {
    const row = (y * bands.length) / SHORE
    const index = Math.floor(row)
    pixel(ctx, 0, y, bands[index], WIDTH)
    if (index && row % 1 < 0.18) {
      for (let x = y % 2; x < WIDTH; x += 2) pixel(ctx, x, y, bands[index - 1])
    }
  }

  // A diagonal dusting of stars and faint blue wisps.
  for (let i = 0; i < 1800; i++) {
    const y = random() * 110
    const x = 323 - y * 2.1 + (random() + random() - 1) * 82 + Math.sin(y / 8) * 14
    pixel(ctx, x, y, random() < 0.7 ? '#779ffd1c' : '#7d7ef72f', random() * 5 + 1)
  }
  for (let i = 0; i < 640; i++) {
    const x = random() * WIDTH
    const y = random() * 118
    pixel(ctx, x, y, ['#6386cc', '#bacde6', '#8499e4', '#f7edd2'][Math.floor(random() * 4)])
  }
  for (let i = 0; i < 22; i++) {
    const x = random() * WIDTH
    const y = 62 + random() * 56
    for (let j = 0; j < 14; j++) {
      pixel(ctx, x + random() * 36, y - random() * 6, '#7aaff527', 4 + random() * 25, 1 + random())
    }
  }
  for (const r of [55, 39, 29, 23, 20]) oval(ctx, MOON_X, MOON_Y, r, r, '#a0ecff10')
  for (let dy = -17; dy <= 17; dy++) {
    for (let dx = -17; dx <= 17; dx++) {
      if (dx ** 2 + dy ** 2 < 308 && (dx - 7) ** 2 + (dy + 6) ** 2 >= 271) {
        const rim = dx ** 2 + dy ** 2 > 271
        pixel(ctx, MOON_X + dx, MOON_Y + dy, rim ? '#aff9ff' : '#fffbe5')
      }
    }
  }
}

function mountains(ctx, random) {
  const peaks = [
    [0, 89],
    [56, 105],
    [84, 86],
    [132, 120],
    [178, 108],
    [192, 115],
    [219, 96],
    [230, 100],
    [262, 69],
    [280, 83],
    [295, 79],
    [344, 109],
    [378, 82],
    [418, 100],
    [480, 66],
  ]
  shape(ctx, '#284994', [...peaks, [480, SHORE], [0, SHORE]])
  shape(ctx, '#3768bd', [
    [262, 69],
    [248, 97],
    [216, 125],
    [174, 141],
    [230, 100],
  ])
  shape(ctx, '#3f78ca', [
    [262, 69],
    [245, 92],
    [235, 97],
    [213, 115],
    [231, 98],
  ])
  shape(ctx, '#4780d2', [
    [262, 69],
    [257, 83],
    [259, 88],
    [248, 104],
    [267, 91],
  ])
  shape(ctx, '#355cae', [
    [295, 79],
    [282, 105],
    [256, 125],
    [273, 89],
  ])
  shape(ctx, '#3367bb', [
    [219, 96],
    [211, 109],
    [186, 119],
  ])
  shape(ctx, '#5a98dc', [
    [262, 69],
    [282, 86],
    [267, 79],
    [268, 86],
    [261, 77],
    [258, 87],
    [257, 81],
    [244, 90],
  ])
  for (let i = 1; i < peaks.length; i++) {
    const [x, y] = peaks[i]
    const [x0, y0] = peaks[i - 1]
    for (let j = x0; j < x; j++) {
      const h = y0 + ((j - x0) * (y - y0)) / (x - x0)
      const bright = y < y0
      pixel(ctx, j, h - random() * 2, bright ? '#5895da' : '#274789', 1, 3)
      if (bright) {
        const length = 1 + Math.floor(random() * (h < 85 ? 10 : 4))
        line(
          ctx,
          j,
          Math.round(h) - 1,
          j - length / 2,
          Math.round(h) + length,
          h < 87 ? '#89cbfe' : '#4479cf',
        )
      }
    }
  }
  shape(ctx, '#1f3981', [
    [0, 68],
    [79, 99],
    [92, 96],
    [150, 126],
    [178, 121],
    [205, 130],
    [243, 116],
    [264, 114],
    [318, 90],
    [342, 95],
    [444, 58],
    [480, 64],
    [480, SHORE],
    [0, SHORE],
  ])
}

function pine(ctx, random, x, y, h, color, light) {
  const top = y - h
  const trunk = Math.max(1, Math.floor(h / 25))
  pixel(ctx, x, top, color, 1, h)
  if (trunk > 1) pixel(ctx, x - Math.floor(trunk / 2), top + Math.floor(h / 4), color, trunk, h * 0.75)
  if (h > 38) {
    line(ctx, x - 2, top + 10, x, top + 4, color)
    line(ctx, x + 2, top + 9, x, top + 6, color)
  }
  for (
    let l = 3;
    l < h * 0.88;
    l += Math.max(3, Math.floor(Math.min(l / 4, h * (0.04 + random() * 0.035))))
  ) {
    for (const side of [-1, 1]) {
      const length = Math.max(2, Math.floor(l * (0.15 + random() * 0.1)))
      const tilt = random() * 0.35 + 0.38
      for (let j = 0; j < length; j++) {
        const bx = x + j * side
        const by = top + l + Math.floor(j * tilt)
        const size = Math.ceil(1 + (length - j) * 0.5 + random() * (h * 0.035))
        pixel(ctx, bx, by, color, 1, size)
        if (j > length / 3 && random() < 0.35) {
          line(ctx, bx, by, bx + side * Math.ceil(size / 2), by + size, color, 2)
        }
        if (light && side === (x > MOON_X ? -1 : 1) && random() < 0.55) {
          pixel(ctx, bx, by, light, 1, 1 + Math.floor(random() * 2))
        }
      }
    }
  }
}

function forest(ctx, random) {
  for (let x = 36; x < WIDTH - 30; x += 2) {
    const h = 7 + Math.floor(Math.abs(MOON_X - x) * 0.13 + Math.sin(x / 19) * 3 + random() * 7)
    pixel(ctx, x, SHORE - h, '#142969', 1, h)
    pixel(ctx, x - 1, SHORE - h + 4, '#142969', 4, h - 4)
  }
  for (let x = 36; x < WIDTH - 30; x += 5) {
    const height = Math.max(0, Math.abs(MOON_X - x) - 61) * 0.39
    if (height > 0) {
      const h = Math.round(6 + height * (random() * 0.55 + 0.5))
      pixel(ctx, x - 4, SHORE - h / 2, '#101d50', 8, h / 2)
      pine(ctx, random, x, SHORE, h, '#101d50')
    }
  }
  pixel(ctx, 0, SHORE - 3, '#122251', WIDTH, 3)
}

function lake(ctx, random) {
  for (let i = 0; i < 61; i++) {
    const dx = Math.round((random() - 0.5) * (4 + i / 2))
    ctx.drawImage(ctx.canvas, 0, SHORE - 1 - i, WIDTH, 1, dx, SHORE + i, WIDTH, 1)
  }
  pixel(ctx, 0, SHORE, '#28469c5e', WIDTH, 61)
  for (let i = 0; i < 420; i++) {
    pixel(
      ctx,
      20 + random() * 270,
      SHORE + random() * 50,
      random() < 0.7 ? '#112a605c' : '#64b5fe67',
      random() * 15 + 1,
    )
  }
}

function ground(ctx, random) {
  const colors = ['#191936', '#2a2045', '#452341', '#692f3e', '#943f39', '#be5034', '#e97439', '#ffae4d']
  const upland = (x) => 195 - Math.max(0, x - 157) * 0.18 + 2 * Math.sin(x / 20)
  const light = (x, y) => {
    const fire = Math.hypot((x - FIRE_X) / 125, (y - FIRE_Y) / 43)
    const tent = Math.hypot((x - 331) / 90, (y - 186) / 24)
    return Math.min(fire, 0.45 + tent)
  }
  const pools = [
    [FIRE_X, FIRE_Y, 125, 43, 0],
    [331, 186, 90, 24, 0.45],
  ]
  // Shoreline and two overlapping pools of light.
  for (let x = 0; x < WIDTH; x++) {
    const y = Math.floor(upland(x) + random() * 3)
    pixel(ctx, x, y - 4, '#0b1535', 1, HEIGHT - y + 5)
    pixel(ctx, x, y, colors[0], 1, HEIGHT - y)
    for (let k = 1; k < colors.length; k++) {
      for (const [cx, cy, w, h, d] of pools) {
        const radius = (7.7 - k) / 7 - d
        if (radius <= 0 || Math.abs(x - cx) > radius * w) continue
        const dy = h * Math.sqrt(radius ** 2 - ((x - cx) / w) ** 2)
        const top = Math.max(y, cy - dy - random() * 2)
        pixel(ctx, x, top, colors[k], 1, cy + dy - top + random() * 2)
      }
    }
  }
  for (let i = 0; i < 1900; i++) {
    const x = Math.floor(random() * WIDTH)
    const y = Math.floor(upland(x) + 2 + random() * 90)
    const d = light(x, y)
    const c = Math.max(0, Math.min(7, Math.floor(7 - d * 7 + random() * 4 - 2)))
    const width = Math.floor(1 + random() ** 2 * 9)
    pixel(ctx, x, y, colors[c], width, 1 + random())
    if (random() < 0.2) {
      pixel(ctx, x, y, '#0d102dae', width, 2)
      pixel(ctx, x + 1, y - 1, d < 1 ? '#ffa256' : '#303364', width)
    }
  }
  // Shoreline grass and the pine boughs framing the water.
  for (let x = 0; x < 265; x++) {
    const y = Math.floor(upland(x))
    line(ctx, x, y, x + Math.floor(random() * 6 - 3), y - Math.floor(2 + random() * 10), '#0b1130')
  }
  const trees = [
    [247, 180, 65],
    [271, 178, 86],
    [302, 169, 102],
    [330, 170, 147],
    [365, 173, 117],
    [401, 179, 185],
    [421, 185, 112],
    [459, 195, 202],
    [99, 196, 80],
    [70, 197, 113],
    [39, 199, 139],
    [12, 204, 164],
  ]
  for (const [x, y, h] of trees) pine(ctx, random, x, y, h, '#090f2c', '#213672')
}

function tent(ctx) {
  // Rear wall, rain fly, then the open front flaps.
  oval(ctx, 341, 191, 82, 9, '#100e24')
  line(ctx, 362, 129, 432, 185, '#b67761')
  line(ctx, 429, 183, 433, 190, '#090c21', 2)
  shape(ctx, '#872331', [
    [313, 116],
    [372, 127],
    [411, 188],
    [356, 197],
  ])
  shape(ctx, '#e34725', [
    [315, 119],
    [371, 129],
    [403, 184],
    [359, 191],
  ])
  shape(ctx, '#fd722a', [
    [319, 120],
    [362, 129],
    [399, 181],
    [361, 189],
  ])
  shape(ctx, '#ffa631', [
    [322, 122],
    [354, 131],
    [388, 174],
    [363, 188],
  ])
  shape(ctx, '#ffcc50', [
    [331, 134],
    [367, 155],
    [375, 177],
    [362, 183],
  ])
  shape(ctx, '#f58832', [
    [331, 137],
    [361, 185],
    [389, 144],
    [362, 175],
  ])
  shape(ctx, '#a13620', [
    [372, 129],
    [392, 166],
    [408, 186],
  ])
  line(ctx, 347, 125, 381, 189, '#dd5722')
  line(ctx, 362, 191, 407, 185, '#ff8f2b', 2)
  line(ctx, 315, 117, 371, 127, '#ffb43c', 2)
  shape(ctx, '#e64b24', [
    [314, 114],
    [363, 196],
    [261, 188],
  ])
  shape(ctx, '#ff9b2d', [
    [314, 116],
    [355, 192],
    [267, 187],
  ])
  shape(ctx, '#ffd765', [
    [314, 117],
    [345, 186],
    [269, 187],
  ])
  shape(ctx, '#651d31', [
    [314, 124],
    [345, 192],
    [280, 187],
  ])
  shape(ctx, '#2a112a', [
    [314, 125],
    [338, 189],
    [291, 186],
  ])
  shape(ctx, '#9c2d26', [
    [324, 160],
    [345, 171],
    [347, 190],
    [339, 190],
  ])
  shape(ctx, '#da6423', [
    [315, 126],
    [329, 156],
    [341, 165],
    [351, 187],
    [343, 188],
  ])
  shape(ctx, '#ffd960', [
    [315, 124],
    [341, 165],
    [330, 160],
  ])
  shape(ctx, '#fc7822', [
    [313, 124],
    [296, 174],
    [277, 180],
  ])
  shape(ctx, '#f5471f', [
    [291, 169],
    [296, 174],
    [310, 139],
  ])
  line(ctx, 314, 114, 261, 188, '#ffdf72', 2)
  line(ctx, 314, 114, 362, 195, '#ffac30', 2)
  line(ctx, 314, 124, 314, 184, '#7f2632', 2)
  shape(ctx, '#982d29', [
    [296, 184],
    [306, 179],
    [330, 180],
    [338, 185],
    [339, 191],
    [292, 188],
  ])
  line(ctx, 296, 184, 327, 186, '#ef6632', 2)
  oval(ctx, 323, 180, 8, 3, '#f27c40')
  pixel(ctx, 318, 178, '#ffb949', 8, 2)
  line(ctx, 259, 187, 360, 195, '#802136', 2)
  line(ctx, 316, 114, 254, 194, '#ffbd69')
  line(ctx, 252, 192, 255, 198, '#2c1230', 2)
  line(ctx, 359, 192, 377, 201, '#ea7a45')
  line(ctx, 379, 198, 375, 205, '#0b1126', 3)
  line(ctx, 314, 112, 314, 118, '#35182e', 3)
  // Hanging lantern.
  pixel(ctx, 311, 127, '#95311b', 1, 12)
  pixel(ctx, 307, 139, '#692632', 9, 11)
  pixel(ctx, 309, 137, '#59253a', 5, 2)
  pixel(ctx, 308, 141, '#ffd031', 7, 7)
  pixel(ctx, 310, 141, '#fff1a2', 3, 6)
}

function firePit(ctx, random) {
  for (let i = 0; i < 14; i++) {
    const angle = (Math.PI / 7) * i
    const x = FIRE_X + Math.cos(angle) * 25
    const y = FIRE_Y + Math.sin(angle) * 6
    const w = Math.floor(4 + random() * 4)
    const h = Math.floor(2 + random() * 3)
    oval(ctx, x, y + 1, w + 1, h, '#4d1f2c')
    oval(ctx, x, y, w, h, '#922932')
    oval(ctx, x, y - 1, w - 1, h - 1, '#ef6530')
    pixel(ctx, x, y - h, '#ffd45e', w)
  }
  for (const side of [-1, 1]) {
    const x = FIRE_X + 13 * side
    const y = FIRE_Y + 4
    line(ctx, x - 3, y - 3, FIRE_X - side * 11 - 3, y - 12, '#47142a', 7)
    line(ctx, x, y - 3, FIRE_X - side * 11, y - 12, '#ff5523', 2)
    oval(ctx, x, y, 4, 4, '#391529')
    oval(ctx, x, y, 3, 3, '#b53329')
    pixel(ctx, x - 1, y, '#ef6530', 2, 2)
  }
  for (let i = 0; i < 18; i++) {
    const x = FIRE_X - 17 + random() * 34
    pixel(ctx, x, FIRE_Y + random() * 5, '#ff8129', 2)
  }
}

function undergrowth(ctx, random) {
  for (const [x, y, h] of [
    [-1, 246, 282],
    [58, 218, 203],
    [453, 234, 275],
    [485, 248, 244],
  ]) {
    pine(ctx, random, x, y, h, '#060921', '#121943')
  }
  for (let x = -5; x < WIDTH + 5; x++) {
    const y = Math.floor(266 - 0.0012 * (x - 228) ** 2 + Math.sin(x / 19) * 4 + random() * 9)
    pixel(ctx, x, y, '#050920', 1, HEIGHT - y)
    for (const side of [-1, 1]) {
      const h = Math.floor(random() * 18)
      const dx = Math.round(h * side * random() * 0.75)
      line(ctx, x, y + 4, x + dx, y - h, '#050920', 2)
      if (random() < 0.35) {
        const rim = x < 120 || x > 353 ? '#191f51' : '#923347'
        pixel(ctx, x + dx, y - h, rim, 2)
      }
    }
  }
}

function landscape() {
  let seed = 361
  const random = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const canvas = document.createElement('canvas')
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const ctx = canvas.getContext('2d', { alpha: false })
  sky(ctx, random)
  mountains(ctx, random)
  forest(ctx, random)
  lake(ctx, random)
  ground(ctx, random)
  tent(ctx)
  firePit(ctx, random)
  undergrowth(ctx, random)
  return canvas
}

const stars = [
  [113, 51],
  [127, 89],
  [92, 74],
  [161, 28],
  [208, 64],
  [243, 42],
  [190, 96],
  [286, 29],
  [314, 63],
  [376, 38],
  [30, 16],
  [342, 14],
  [211, 17],
]

function starlight(ctx, t) {
  stars.forEach(([x, y], index) => {
    const size = Math.round(Math.sin(t * 2 + index * 4) + 1)
    pixel(ctx, x - size, y, '#badbff', 2 * size + 1)
    pixel(ctx, x, y - size, '#badbff', 1, 2 * size + 1)
    pixel(ctx, x, y, '#fffad4')
  })
  const s = t % 19
  if (s < 1.5) {
    for (let i = 0; i < 16; i++) {
      const phase = s - i * 0.009
      if (phase > 0 && phase < 1.3) {
        pixel(ctx, 319 - phase * 94, 4 + phase * 41, i < 3 ? '#fffbe5' : '#97c9ff88', 2)
      }
    }
  }
  for (let i = 0; i < 35; i++) {
    const x = 115 + ((i * 13) % 106) + Math.sin(i * 5 + t * 1.3) * 6
    const y = SHORE + 2 + ((i * 17) % 19) + Math.sin(i * 13 + t)
    pixel(ctx, x, y, '#81adff63', 5 + Math.cos(i * 5 + t * 1.4) * 4)
  }
  for (let i = 0; i < 46; i++) {
    const y = (i * 7) % 34
    const x = MOON_X + Math.sin(i * 37) * (3 + y / 2) + Math.sin(i + t * 1.3) * 4
    const width = 6 + Math.cos(t * 2.4 + i) * 5
    pixel(ctx, x - width / 2, SHORE + y + Math.sin(t * 1.6 + i), i % 3 ? '#87ceff' : '#e1fbff', width)
  }
}

function fireflies(ctx, t) {
  for (let i = 0; i < 13; i++) {
    const brightness = Math.sin(i + t * 1.4)
    if (brightness <= 0) continue
    const x = 28 + ((i * 37) % 421) + Math.sin(i * 3 + t * 0.5) * 13
    const y = 170 + ((i * 29) % 60) + Math.sin(i * 7 + t * 0.8) * 7
    ctx.globalAlpha = brightness
    oval(ctx, x, y, 3, 3, '#ffcb4a26')
    pixel(ctx, x, y, '#fff888', 2)
  }
  ctx.globalAlpha = 1
}

function flames(ctx, t) {
  const flicker = 0.5 + 0.25 * Math.sin(11 * t) + 0.25 * Math.sin(23 * t)
  ctx.globalAlpha = 0.07 + flicker * 0.04
  for (const r of [43, 37, 32, 27, 23, 16]) oval(ctx, FIRE_X, FIRE_Y - 17, r, r, '#ff641a')
  oval(ctx, 311, 144, 12, 12, '#ffc923')
  ctx.globalAlpha = 1

  const layers = [
    [0, '#ff4e18'],
    [2, '#ff9b19'],
    [4, '#ffdf40'],
    [6, '#ffffb9'],
  ]
  for (const [x, height, width, phase] of [
    [-9, 26, 6, 3],
    [9, 30, 6, 4],
    [0, 44, 10, 0],
  ]) {
    const length = Math.round(height + Math.sin(t * 6 + phase) * 5 + Math.sin(t * 13 + phase) * 3)
    for (let i = 0; i < length; i++) {
      const f = i / length
      const y = FIRE_Y - 4 - i
      const wind = Math.sin(t * 4.3 - i / 5 + phase) * 4 + Math.sin(t * 7 - i / 3.2) * 2
      const cx = FIRE_X + x + f * wind
      const radius = Math.round(width * (1 - f) + Math.sin(t * 8 - i / 3 + phase))
      for (const [border, color] of layers) {
        const r = radius - border
        if (r >= 0) pixel(ctx, cx - r, y, color, 2 * r + 1)
      }
    }
  }
  for (let i = 0; i < 27; i++) {
    const age = (t * (0.34 + (i % 4) / 11) + i * 0.618) % 1
    const x = FIRE_X + Math.cos(i * 11) * 14 + Math.sin(i + t * 3) * 4 - age * age * 18
    pixel(ctx, x, FIRE_Y - 11 - age * 73, age < 0.45 ? '#ffe153' : '#ff6c31', 1, age < 0.68 ? 2 : 1)
  }
}

let backdrop

export function camp(ctx, t) {
  backdrop ??= landscape()
  ctx.drawImage(backdrop, 0, 0)
  starlight(ctx, t)
  flames(ctx, t)
  fireflies(ctx, t)
}
