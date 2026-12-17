// Every shape is scan-converted onto the same integer grid, including curved outlines.
const width = 480
const height = 270
const ink = '#211744'
const shadow = '#6258a6'
const blue = '#a4bff2'
const mist = '#ddf7ff'
const white = '#fffdf0'
const fur = '#ffac55'
const ginger = '#d8603d'
const { cos, sin, round, floor, abs, sqrt } = Math

function pixels(ctx) {
  function box(color, x, y, w = 1, h = 1) {
    ctx.fillStyle = color
    ctx.fillRect(round(x), round(y), w, h)
  }

  function oval(color, x, y, rx, ry = rx) {
    ctx.fillStyle = color
    for (let j = -ry; j <= ry; j++) {
      const i = round(rx * sqrt(1 - (j * j) / (ry + 0.3) ** 2))
      ctx.fillRect(round(x) - i, round(y) + j, 2 * i + 1, 1)
    }
  }

  function polygon(color, points) {
    const ys = points.map((point) => point[1])
    for (let y = Math.min(...ys); y <= Math.max(...ys); y++) {
      const hits = []
      points.forEach(([ax, ay], i) => {
        const [bx, by] = points[(i + 1) % points.length]
        if ((ay <= y && by > y) || (by <= y && ay > y)) {
          hits.push(round(ax + ((bx - ax) * (y - ay)) / (by - ay)))
        }
      })
      hits.sort((a, b) => a - b)
      for (let i = 0; i < hits.length; i += 2) {
        box(color, hits[i], y, hits[i + 1] - hits[i] + 1)
      }
    }
  }

  function line(color, points, size = 1) {
    for (let i = 1; i < points.length; i++) {
      const [ax, ay] = points[i - 1]
      const [bx, by] = points[i]
      const n = Math.max(1, abs(ax - bx), abs(ay - by))
      for (let p = 0; p <= n; p++) {
        box(color, ax + ((bx - ax) * p) / n, ay + ((by - ay) * p) / n, size, size)
      }
    }
  }

  return { box, oval, polygon, line }
}

function randomSource(seed) {
  return () => {
    seed = Math.imul(1664525, seed) + 1013904223
    return (seed >>> 0) / 4294967296
  }
}

function noiseField(random) {
  const values = Float32Array.from({ length: 65536 }, random)
  const at = (x, y) => values[(x & 255) + (y & 255) * 256]
  const fade = (v) => v * v * (3 - 2 * v)
  return (x, y) => {
    const i = floor(x)
    const j = floor(y)
    const u = fade(x - i)
    const v = fade(y - j)
    return (
      (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) +
      (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v
    )
  }
}

const galaxy = [
  0x100e32, 0x17103b, 0x1f144a, 0x2b195e, 0x36216c, 0x50287e, 0x6e368f, 0x94469d, 0xb55ca8, 0xd87cbb,
  0xffb3cd,
]
const blueDust = [
  0x100e32, 0x17103b, 0x1f144a, 0x251d61, 0x2f2c82, 0x4345a0, 0x585fc4, 0x7e78db, 0xa185ec, 0xcf9aee,
  0xf5c6ff,
]
const bands = [
  0x422576, 0x59318d, 0x8242ab, 0xa356ae, 0xd363a8, 0xeb7092, 0xff9275, 0xffac78, 0xffcd8a, 0xffebae,
]
const rings = [
  0xe785bf,
  0xffcc98,
  0xffe4ab,
  0xffdb9b,
  0xffb479,
  0xf47996,
  0xb14da1,
  null,
  null,
  0xf692b4,
  0xffbfac,
  0xffe8b5,
  0xffce89,
  0xf484a3,
  0xb05dba,
  0xa062d8,
  null,
  null,
  null,
  0xfaa2c3,
  0xffc4ab,
]
const moon = [0x372579, 0x5642a8, 0x8562ca, 0xb186ea, 0xebafe9, 0xffdbda]
const horizon = [
  0x191644, 0x21205a, 0x2a286d, 0x343a89, 0x3a54a9, 0x4c79ca, 0x56a5e3, 0x65d4ec, 0xaffffc,
]

function shade(colors, level) {
  return colors[Math.max(0, Math.min(floor(level), colors.length - 1))]
}

function background() {
  const layer = document.createElement('canvas')
  layer.width = width
  layer.height = height
  const ctx = layer.getContext('2d')
  const image = ctx.createImageData(width, height)
  const random = randomSource(7587)
  const noise = noiseField(random)

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const dither = (((x + y) % 2) - 0.5) * 0.25 + (random() - 0.5) * 0.32
      const cloud =
        noise(x / 73, y / 54) * 0.53 +
        noise(x / 30, y / 23) * 0.26 +
        noise(x / 13, y / 8) * 0.14 +
        noise(x / 4, y / 4) * 0.07
      const latitude = y - 201 + x * 0.32 + sin(x / 60) * 25 + cloud * 60
      const dust = Math.max(0, 1 - abs(latitude) / 110) ** 2
      const secondBand = y - x * 0.52 + 135 - cloud * 104
      const mist = Math.max(0, 1 - abs(secondBand) / 62) ** 2
      const base = 0.25 + cloud * 2.8 + dither
      let color =
        mist > dust ? shade(blueDust, base + mist * cloud * 8) : shade(galaxy, base + dust * cloud * 12)
      if (random() < 0.012 + dust * 0.025) {
        color = [0x6864a9, 0x454e99, 0xb18ad0, 0xffeacf][floor(random() ** 2 * 4)]
      }

      // Tilt the ring plane, then light the band's texture by its spherical normal.
      const dx = x - 109
      const dy = y - 102
      const u = dx * 0.95 - dy * 0.312
      const v = dx * 0.312 + dy * 0.95
      const r = sqrt(dx * dx + dy * dy)
      if (r < 61) {
        const z = sqrt(61 ** 2 - r ** 2)
        const light = (z * 0.6 - v * 0.77 + u * 0.09) / 61
        const lat = v - z * 0.29 + 4 * noise(u / 28, v / 3)
        const stripe = 1.3 * sin(lat / 6) + 0.52 * sin(lat / 2.6) + noise(u / 45, lat / 2)
        const rim = r > 59 ? (v < 0 ? 3 : 1) : 0
        color = shade(bands, 2 + light * 5.6 + stripe + rim + dither)
      }
      const ring = rings[floor((sqrt(u * u + 16 * v * v) - 71) * 0.59)]
      if (ring && (v > 0 || r >= 61)) color = ring

      const mx = x - 414
      const my = y - 50
      const z2 = 19 ** 2 - mx * mx - my * my
      if (z2 > 0) {
        const light = (sqrt(z2) - mx - my) * 0.16
        color = shade(moon, light + noise(mx / 6, my / 6) * 1.6 - 0.8 + dither)
      }

      const depth = y - 191 - (x - 525) ** 2 / 965
      if (depth > 0) {
        const terrain = noise(x / 26, depth / 3) + noise(x / 8, depth / 2)
        color = shade(horizon, 7.7 * Math.exp(-depth / 14) + terrain * 1.5 - 0.8 + dither)
      } else if (depth > -13) {
        color = shade(galaxy, 3 + (depth + 13) * 0.26 + dither)
      }

      const index = (x + y * width) * 4
      image.data[index] = color >> 16
      image.data[index + 1] = (color >> 8) & 255
      image.data[index + 2] = color & 255
      image.data[index + 3] = 255
    }
  }
  ctx.putImageData(image, 0, 0)
  return layer
}

function sparkle({ box }, x, y, size, color) {
  box(color, x - size, y, 2 * size + 1, 1)
  box(color, x, y - size, 1, 2 * size + 1)
  if (size > 2) {
    box('#fffbed', x - 1, y - 1, 3, 3)
    box(color, x, y - size - 1, 1, 2 * size + 3)
  }
}

function starlight(p, t) {
  const random = randomSource(56)
  for (let i = 0; i < 150; i++) {
    const x = floor(random() * width)
    const y = floor(random() * height)
    if (
      (x - 109) ** 2 + (y - 102) ** 2 < 65 ** 2 ||
      (x - 414) ** 2 + (y - 50) ** 2 < 21 ** 2 ||
      y > 190 + (x - 525) ** 2 / 965
    )
      continue
    const size = floor((1 + sin(t * 2 + i)) ** 3 * random() * 0.74)
    const color = ['#ffca97', '#f9a3ef', '#8bf5ff', '#fff6eb'][i % 4]
    sparkle(p, x, y, size, color)
  }

  for (let i = 0; i < 3; i++) {
    const progress = (t + i * 3.5 + 0.8) % 11
    if (progress > 2.1) continue
    const x = [500, 290, 173][i] - progress * 161
    const y = [21, -35, 145][i] + progress * 86
    for (let j = 0; j < 55; j++) {
      const color = ['#fffbcb', '#ffc8e2', '#df8ee6', '#9d6bd5', '#6a4fb7'][floor(j / 11)]
      p.box(color, x + j, y - j * 0.53, 1, j < 16 ? 2 : 1)
    }
    sparkle(p, x, y, 2, '#fffdec')
  }
}

function tail({ oval }, t) {
  // Concentric strokes follow the same swaying path so the stripes bend with the tail.
  const links = Array.from({ length: 38 }, (_, i) => {
    const u = i / 37
    const wave = 13 * sin(t * 2.4 - u * 2)
    return {
      x: 43 + 61 * sin(u * 1.83) + u * u * wave,
      y: 80 + 14 * sin(6 * u) - 65 * u ** 2 + wave * u * 0.35,
      radius: 7 + round(3 * u),
      stripe: (i >= 7 && i < 11) || (i >= 16 && i < 20) || (i >= 25 && i < 29),
      tip: i > 32,
    }
  })
  for (const { x, y, radius } of links) oval(ink, x, y, radius + 3)
  for (const { x, y, radius, stripe, tip } of links) {
    oval(tip ? blue : stripe ? '#8a3849' : ginger, x, y, radius)
  }
  for (const { x, y, radius, stripe, tip } of links) {
    oval(tip ? white : stripe ? ginger : fur, x - 2, y - 2, radius - 2)
  }
}

function boots({ oval, line }) {
  for (const [x, y] of [
    [4, 94],
    [60, 86],
  ]) {
    oval(ink, x - 4, y - 9, 20, 23)
    oval(blue, x - 4, y - 10, 17, 20)
    oval(mist, x - 8, y - 16, 12, 12)
    oval(ink, x, y, 19, 18)
    oval(shadow, x, y, 16, 15)
    oval(white, x - 2, y - 3, 14, 12)
    oval(ink, x + 4, y + 1, 14, 13)
    oval('#61559c', x + 4, y + 1, 11, 10)
    oval('#423975', x + 6, y + 2, 9, 8)
    for (let j = -1; j <= 1; j++) {
      line(
        '#9388cd',
        [
          [x + j * 2, y + j * 5 + 2],
          [x + j * 2 + 9, y + j * 5 - 1],
        ],
        2,
      )
    }
  }
}

function sleeve({ oval, line }, t) {
  const lift = round(6 * sin(t * 1.9 + 1))
  const x = -65 + round(3 * sin(t * 1.9))
  const y = 60 + lift
  for (const [color, dy, size] of [
    [ink, 0, 14],
    [blue, 0, 11],
    [mist, -3, 8],
  ]) {
    for (let j = 0; j <= 5; j++) oval(color, -19 - j * 6, 50 + dy + (j * (y - 53)) / 5, size)
  }
  line(
    ink,
    [
      [x + 9, y - 11],
      [x + 15, y + 7],
    ],
    6,
  )
  line(
    fur,
    [
      [x + 11, y - 10],
      [x + 17, y + 7],
    ],
    3,
  )
  oval(ink, x, y, 14, 13)
  oval(shadow, x, y, 11, 10)
  oval(white, x - 1, y - 3, 10, 7)
  oval(ink, x + 3, y - 9, 6, 7)
  oval(white, x + 3, y - 8, 3, 5)
  oval(white, x + 1, y - 4, 4, 3)
  line(
    blue,
    [
      [x - 9, y - 3],
      [x - 4, y - 4],
    ],
    2,
  )
}

function spacesuit({ oval, box, line }) {
  // Oxygen tank and straps.
  oval(ink, 47, 51, 21, 31)
  oval(shadow, 47, 51, 18, 28)
  oval(fur, 46, 50, 18, 24)
  box(ginger, 54, 43, 10, 20)
  box(ink, 58, 44, 8, 5)
  box(blue, 60, 45, 4, 2)
  oval(ink, 17, 64, 43, 33)
  oval(shadow, 17, 64, 40, 30)
  oval(blue, 13, 60, 37, 28)
  oval(mist, 5, 62, 27, 23)
  line(
    ink,
    [
      [-20, 82],
      [5, 85],
      [38, 76],
    ],
    5,
  )
  line(
    shadow,
    [
      [-19, 83],
      [5, 86],
      [38, 77],
    ],
    2,
  )
  boots({ oval, line })

  oval(ink, 43, 60, 17, 23)
  oval(blue, 43, 60, 14, 20)
  oval(mist, 39, 56, 10, 16)
  line(
    ink,
    [
      [30, 65],
      [52, 56],
    ],
    7,
  )
  line(
    fur,
    [
      [31, 66],
      [54, 57],
    ],
    4,
  )
  oval(ink, 49, 73, 15, 14)
  oval(shadow, 49, 73, 12, 11)
  oval(mist, 47, 70, 11, 9)
  oval(white, 45, 68, 8, 6)
  line(
    blue,
    [
      [45, 78],
      [43, 74],
    ],
    2,
  )
  line(
    blue,
    [
      [50, 77],
      [48, 73],
    ],
    2,
  )
}

function panel({ box }, t) {
  box(ink, -14, 57, 37, 23)
  box(shadow, -12, 59, 33, 19)
  box(ink, -10, 60, 20, 16)
  const heart = sin(4 * t) > 0.1 ? '#ff587b' : '#ff87b0'
  box(heart, -7, 63, 5, 3)
  box(heart, 2, 63, 5, 3)
  box(heart, -7, 65, 14, 4)
  box(heart, -5, 69, 10, 2)
  box(heart, -3, 71, 6, 2)
  box(white, -6, 64, 2, 2)
  for (let i = 0; i < 3; i++) {
    box(i === floor(t * 3) % 3 ? '#88ffff' : blue, 13, 62 + i * 5, 6, 3)
  }
}

function ear({ polygon, line }, side) {
  const mirror = (points) => points.map(([x, y]) => [x * side - 3, y])
  polygon(
    ink,
    mirror([
      [6, -20],
      [24, -37],
      [30, -39],
      [34, -37],
      [39, -7],
      [15, -3],
    ]),
  )
  polygon(
    fur,
    mirror([
      [9, -18],
      [26, -35],
      [31, -36],
      [36, -8],
      [15, -5],
    ]),
  )
  line(
    '#ffe2a6',
    mirror([
      [27, -35],
      [30, -35],
      [32, -28],
    ]),
    2,
  )
}

function face(p, blinking) {
  const { box, oval, line, polygon } = p
  ear(p, -1)
  ear(p, 1)
  oval(ink, -3, 6, 43, 34)
  oval('#edbed1', -3, 6, 40, 31)
  oval(white, -4, 3, 39, 30)
  oval(white, -25, 13, 17, 14)
  oval(white, 17, 13, 17, 14)

  // Ginger cap, white blaze and tabby stripes.
  oval(fur, -5, -11, 33, 16)
  polygon(fur, [
    [-41, 2],
    [-37, -17],
    [-31, -23],
    [19, -22],
    [32, -18],
    [35, 0],
    [-23, 0],
  ])
  polygon(white, [
    [-37, 7],
    [-19, -3],
    [-10, -18],
    [-7, -19],
    [3, -6],
    [24, 7],
  ])
  for (const side of [-1, 1]) {
    const mirror = (points) => points.map(([x, y]) => [x * side - 3, y])
    polygon(
      ginger,
      mirror([
        [18, -23],
        [28, -32],
        [32, -17],
      ]),
    )
    polygon(
      '#ffadb1',
      mirror([
        [19, -23],
        [27, -29],
        [30, -18],
      ]),
    )
  }
  line(
    ginger,
    [
      [-22, -22],
      [-20, -18],
      [-17, -15],
    ],
    3,
  )
  line(
    ginger,
    [
      [-16, -26],
      [-14, -22],
    ],
    3,
  )
  line(
    ginger,
    [
      [6, -25],
      [4, -19],
      [2, -16],
    ],
    3,
  )
  line(
    ginger,
    [
      [14, -23],
      [13, -18],
    ],
    3,
  )

  for (const side of [-1, 1]) {
    const x = -9 + side * 18
    if (blinking) {
      line(
        ink,
        [
          [x - 5, 7],
          [x - 1, 4],
          [x + 4, 7],
        ],
        3,
      )
    } else {
      oval(ink, x, 4, 6, 8)
      box('#71509b', x - 3, 8, 6, 2)
      box(white, x - 4, 0, 4, 4)
      box(white, x + 2, 6, 2, 2)
    }
    oval('#ffa0ac', x + side * 4, 15, 6, 3)
    box('#ffd2bf', x + side * 4 - 3, 14, 3, 1)
    const cheek = side === -1 ? -38 : 27
    line(
      ink,
      [
        [cheek, 12],
        [cheek + side * 10, 10],
      ],
      2,
    )
    line(
      ink,
      [
        [cheek, 16],
        [cheek + side * 9, 18],
      ],
      2,
    )
  }
  oval(ink, -9, 15, 5, 6)
  oval('#fe819d', -9, 17, 3, 2)
  line(
    ink,
    [
      [-18, 10],
      [-16, 12],
      [-13, 12],
      [-10, 9],
      [-6, 12],
      [-3, 12],
      [-1, 10],
    ],
    2,
  )
  box('#ca5c69', -12, 6, 6, 2)
  box('#ca5c69', -11, 8, 4, 1)
}

function helmet(p, blinking) {
  const { oval, line, box } = p
  oval(ink, 3, 40, 40, 20)
  oval(shadow, 3, 39, 37, 18)
  oval(ink, 0, 0, 59, 57)
  oval(blue, 0, 0, 56, 54)
  oval(mist, -1, -1, 55, 53)
  oval(white, -1, -2, 54, 52)
  oval(ink, -2, -1, 52, 50)
  oval('#494092', -2, -1, 50, 48)
  oval('#29316c', -1, 3, 48, 43)
  oval('#40397f', 2, 12, 42, 33)
  face(p, blinking)

  // Visor glare and the communications earpiece.
  line(
    '#b3fcff',
    [
      [-40, -25],
      [-35, -31],
      [-29, -36],
      [-20, -40],
    ],
    3,
  )
  line(
    '#faffff',
    [
      [-38, -27],
      [-31, -34],
      [-26, -36],
    ],
    2,
  )
  box(white, -17, -42, 5, 3)
  box('#98eaff', -10, -44, 4, 3)
  line(
    '#94cbee',
    [
      [17, 39],
      [26, 34],
      [31, 29],
    ],
    2,
  )
  line(
    '#fdfaff',
    [
      [34, 25],
      [38, 19],
    ],
    2,
  )
  oval(ink, 52, 5, 12, 21)
  oval(shadow, 52, 5, 9, 18)
  oval(white, 51, 2, 8, 15)
  oval(blue, 52, 5, 7, 14)
  oval(ink, 54, 4, 6, 11)
  oval(fur, 54, 4, 4, 9)
  box('#ffecb9', 52, -2, 3, 6)
}

function luckyStar(p, t) {
  const { polygon, box } = p
  const x = -100 + round(4 * sin(t * 1.7))
  const y = 72 + round(8 * cos(t * 1.9))
  const rotation = 0.24 * sin(t * 2)
  for (const [size, color] of [
    [21, ink],
    [17, '#f78838'],
    [14, '#ffe558'],
  ]) {
    const points = Array.from({ length: 10 }, (_, i) => {
      const angle = (i * Math.PI) / 5 + rotation
      const r = i % 2 ? 0.53 * size : size
      return [round(x + r * sin(angle)), round(y - r * cos(angle))]
    })
    polygon(color, points)
  }
  box(ink, x - 5, y - 2, 3, 5)
  box(ink, x + 2, y - 2, 3, 5)
  box(white, x - 8, y - 5, 4, 2)
  for (let i = 0; i < 3; i++) {
    const angle = 2 * i + t * 1.2
    sparkle(p, x + 23 * sin(angle), y + 23 * cos(angle), 2, '#ffed93')
  }
}

// The only two poses of the face are open eyes and closed eyes.
function sprite(draw) {
  const layer = document.createElement('canvas')
  layer.width = 160
  layer.height = 180
  const ctx = layer.getContext('2d')
  ctx.translate(72, 60)
  draw(pixels(ctx))
  return layer
}

let layers

export function space(ctx, t) {
  layers ??= {
    sky: background(),
    body: sprite(spacesuit),
    open: sprite((p) => helmet(p, false)),
    closed: sprite((p) => helmet(p, true)),
  }
  ctx.drawImage(layers.sky, 0, 0)
  const p = pixels(ctx)
  starlight(p, t)
  ctx.save()
  ctx.translate(265 + round(5 * sin(t * 0.71)), 105 + round(6 * sin(t * 1.26)))
  luckyStar(p, t)
  tail(p, t)
  sleeve(p, t)
  ctx.drawImage(layers.body, -72, -60)
  panel(p, t)
  ctx.translate(round(2 * sin(t * 1.26)), round(2 * sin(t * 2.52)))
  const blinking = (t + 1.1) % 5.3 < 0.19
  ctx.drawImage(blinking ? layers.closed : layers.open, -72, -60)
  ctx.restore()
}
