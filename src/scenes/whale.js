import { brush, layer, seed } from './pixel.js'

// El arrecife. La luz de la superficie alcanza la zona azul del fondo.
const { sin, cos, sqrt, round, floor } = Math
const W = 480
const H = 270

function ocean(ctx) {
  const random = seed(601)
  const { rect, gradient, oval, line } = brush(ctx)
  gradient(0, H, ['#21dee5', '#008bcc', '#0847a1', '#131e58'])
  const glow = ctx.createRadialGradient(158, -30, 26, 158, -30, 259)
  glow.addColorStop(0, '#ecffda')
  glow.addColorStop(0.26, '#74ffea9e')
  glow.addColorStop(1, '#0be3ff00')
  rect(0, 0, W, H, glow)

  // Los rayos se abren al alejarse del agua iluminada.
  for (let i = 0; i < 36; i++) {
    const x = random(2, 470)
    const slope = (x - 163) / 138
    const width = random(1, 16)
    const light = ctx.createLinearGradient(0, 0, 0, random(110, 280))
    light.addColorStop(0, i % 3 ? '#a8fffd27' : '#9afff556')
    light.addColorStop(1, '#66ffef00')
    for (let y = 0; y < H; y++) rect(x + y * slope, y, width * (1 + y / 166), 1, light)
  }
  for (let i = 0; i < 320; i++) {
    const y = random() ** 2 * 34
    const x = random(-40, W)
    const width = random(5, 42)
    rect(x, y, width, 1, '#bbfff596')
    if (i % 4 === 0) rect(x - 9, y + 1, width + 13, 1, '#dbffff54')
  }

  // Perfiles de coral lejanos.
  for (const [y, color] of [
    [177, '#064da1'],
    [210, '#0a3581'],
    [232, '#10245e'],
  ]) {
    for (let x = 0; x < W; x++) {
      const v = y + 52 - (x - 240) ** 2 / 690 + 8 * sin(x * 0.048 + y) + random(-5, 5)
      if (v < H) rect(x, v, 1, H - v, color)
      if (random() > 0.85) {
        const h = random(6, 33)
        line(x, v, x + 2, v - h, color, 3)
        for (let n = 0; n < 5; n++) {
          const u = x + random(-10, 11)
          const b = v - random(0, h)
          line(x, b, u, b - 5, color, 2)
          oval(u, b - 5, 3, 2, color)
        }
      }
    }
  }
}

function reef(ctx) {
  const random = seed(802)
  const { oval, rect, line } = brush(ctx)
  const green = ['#0a2852', '#09566b', '#0c9184', '#4ed1ae']
  const rose = ['#49184a', '#992157', '#fb4163', '#ff9996']
  const gold = ['#83214b', '#d43845', '#ff7437', '#ffda5b']
  const lilac = ['#231545', '#54288c', '#b94ddd', '#ff99e3']

  function fan(x, y, h, angle, colors, depth) {
    const [shade, dark, mid, light] = colors
    const u = x + h * sin(angle)
    const v = y - h * cos(angle)
    const width = depth * 1.25
    line(x - 1, y - 1, u - 1, v - 1, shade, width + 2)
    line(x, y, u, v, dark, width)
    line(x, y, u, v, mid, width * 0.7)
    line(x, y, u, v, light, 1)
    if (depth > 1) {
      for (const dir of [-1, 1]) {
        fan(u, v, h * random(0.63, 0.86), 0.72 * angle + dir * random(0.34, 0.98), colors, depth - 1)
      }
    } else {
      oval(u, v, 2, 3, mid)
      rect(u - 1, v - 2, 3, 2, light)
    }
  }

  function grass(x, y, height, colors) {
    for (let n = 0; n < 9; n++) {
      const bend = random(-0.6, 0.6)
      const length = height * random(0.45, 1)
      for (let j = 0; j < length; j++) {
        const u = x + bend * j + 4 * sin(j * 0.11 + n)
        const w = 7 * sin((Math.PI * j) / length)
        rect(u - w, y - j, w * 2 + 1, 1, colors[0])
        rect(u - w + 1, y - j, w, 1, colors[1])
        rect(u - 2, y - j, w, 1, colors[2])
        rect(u + w - 2, y - j, 1, 1, colors[3])
      }
    }
  }

  function sponge(x, y, colors) {
    for (let i = 0; i < 9; i++) {
      const u = x + random(-25, 25)
      const v = y - random(12, 51)
      const r = round(random(4, 8))
      rect(u - r, v, r * 2 + 1, y - v, colors[0])
      rect(u - r + 1, v, r * 2 - 3, y - v, colors[1])
      rect(u - r + 2, v, r, y - v, colors[2])
      oval(u, v, r, 4, colors[3])
      oval(u, v, r - 2, 2, colors[0])
      for (let j = 0; j < 13; j++) rect(u + random(-r, r), random(v + 4, y), 2, 1, colors[1])
    }
  }

  grass(12, 220, 121, green)
  grass(472, 218, 127, green)
  fan(430, 228, 24, 0.4, lilac, 5)
  fan(10, 206, 25, -0.1, gold, 5)
  fan(43, 224, 33, -0.1, rose, 5)
  fan(442, 232, 37, 0.08, gold, 5)
  grass(88, 267, 79, green)
  grass(362, 264, 63, green)
  fan(115, 268, 19, 0.2, gold, 5)
  fan(395, 261, 21, -0.2, rose, 5)

  const rocks = ['#101333', '#142056', '#243880', '#347ba0']
  for (let i = 0; i < 150; i++) {
    const u = random(0, W)
    const v = 271 - (u - 240) ** 2 / 910 + random(-8, 26)
    const r = round(random(7, 25))
    for (let a = 3; a >= 0; a--) {
      oval(u - a, v - a * 2, r, round(r * 0.73), rocks[a])
    }
    for (let j = 0; j < 23; j++)
      rect(u + random(-r, r), v + random(-9, 7), random(1, 5), 2, rocks[floor(random(0, 3))])
  }
  sponge(44, 250, lilac)
  sponge(469, 246, rose)
  grass(13, 284, 66, green)
  grass(455, 285, 53, green)
  fan(343, 279, 14, -0.3, lilac, 4)
  fan(70, 281, 17, 0.25, rose, 4)
  fan(432, 277, 19, -0.15, lilac, 4)
}

const edge = '#0a1952'
const shade = '#123383'
const denim = '#185bad'
const blue = '#2886d7'
const sky = '#49d5f2'
const shine = '#adfff9'
const white = '#fffde6'

// Cada sección indica la posición horizontal, el lomo, la garganta y el vientre.
// El movimiento crece gradualmente hacia la cola.
const profile = [
  [105, 131, 132, 133],
  [108, 115, 139, 143],
  [115, 102, 145, 152],
  [125, 92, 150, 161],
  [144, 84, 154, 171],
  [168, 80, 155, 179],
  [194, 81, 155, 182],
  [224, 86, 158, 181],
  [253, 96, 157, 174],
  [280, 109, 153, 163],
  [300, 116, 148, 155],
  [316, 117, 142, 146],
  [334, 111, 131, 136],
  [345, 101, 122, 127],
  [354, 94, 111, 116],
  [358, 91, 101, 105],
]
const flukes = [
  [318, 64, 64, 65],
  [331, 66, 76, 80],
  [337, 68, 84, 94],
  [346, 74, 94, 104],
  [353, 83, 101, 112],
  [363, 78, 103, 110],
  [374, 75, 99, 106],
  [384, 74, 93, 97],
  [393, 75, 82, 85],
  [402, 78, 78, 79],
]

function section(points, paint) {
  for (let i = 1; i < points.length; i++) {
    const [x, a, b, c] = points[i - 1]
    const [u, d, e, f] = points[i]
    for (let j = x; j < u; j++) {
      const k = (j - x) / (u - x)
      paint(j, a + k * (d - a), b + k * (e - b), c + k * (f - c))
    }
  }
}

function animal(art, phase, blink) {
  const { rect, oval, line } = art
  const random = seed(928)
  const lift = (x) => round(19 * sin(phase) * Math.min(1, Math.max(0, (x - 241) / 111)) ** 2)
  const fins = 7 * cos(phase * 0.75)

  // Aleta del lado opuesto y aleta dorsal.
  section(
    [
      [145, 205, 0, 206],
      [150, 190, 0, 204],
      [172, 164, 0, 189],
      [189, 165, 0, 174],
    ],
    (x, a, _, c) => {
      const y = a + round(((x - 178) * fins) / 36)
      rect(x, y, 1, c - a, edge)
      if (c - a > 4) rect(x, y + 1, 1, c - a - 4, shade)
    },
  )
  section(
    [
      [232, 98, 0, 107],
      [264, 87, 0, 120],
      [274, 86, 0, 119],
      [275, 101, 0, 120],
      [283, 113, 0, 120],
    ],
    (x, a, _, c) => {
      const y = a + lift(x)
      rect(x, y, 1, c - a, shade)
      rect(x, y, 1, 3, sky)
    },
  )

  section(profile, (x, a, b, c) => {
    const v = lift(x)
    const y = round(a) + v
    const h = round(b) - round(a)
    const depth = round(c) - round(a)
    rect(x, y, 1, depth + 1, edge)
    rect(x, y + 1, 1, h, denim)
    rect(x, y + 1, 1, h * 0.57 + sin(x / 11) * h * 0.035, blue)
    rect(x, y, 1, h * 0.2 + sin(x / 7) * h * 0.05, sky)
    rect(x, y, 1, 2, shine)
    if (x < 325 && depth - h > 2) {
      rect(x, y + h, 1, depth - h - 1, '#75bcd7')
      rect(x, y + h, 1, (depth - h) * (x < 210 ? 0.73 : 0.43), '#dcfff2')
      if (x < 190) rect(x, y + h, 1, 3, white)
    } else {
      rect(x, y + h, 1, depth - h, shade)
    }
    if (random() < 0.15) rect(x, y + h * 0.15, 2, 2, shine)
  })

  section(flukes, (x, a, b, c) => {
    const y = round(a + lift(355) - (x - 355) * 0.19 * cos(phase))
    rect(x, y, 1, c - a + 1, edge)
    rect(x, y, 1, c - a - 1, shade)
    rect(x, y, 1, b - a, blue)
    rect(x, y, 1, (b - a) * 0.33, '#3bb3e8')
    rect(x, y, 1, 2, sky)
  })

  // Luz quebrada de la superficie y manchas de la piel.
  for (let i = 0; i < 56; i++) {
    const x = random(122, 260)
    const y = 88 + ((x - 179) / 17) ** 2 + random(4, 18) + lift(x)
    rect(x, y, random(2, 7), random(1, 4), i % 3 ? '#95f5fc9c' : '#ffffff97')
  }
  for (let i = 0; i < 36; i++) {
    rect(random(203, 271), random(128, 146), random(1, 4), 2, '#58b8d7')
  }

  // Pliegues de la garganta, mejilla, sonrisa y ojo.
  for (let i = 0; i < 9; i++) {
    const x = 118 + i * 10
    const y = 151 + Math.min(7, i * 2)
    line(x, y, x + 6, y + 4 + i, '#6fb6d5')
    line(x + 6, y + 4 + i, x + 16, y + Math.min(19, i * 2 + 6), '#6fb6d5')
  }
  oval(189, 146, 9, 4, '#ed7cac')
  rect(184, 144, 9, 2, '#ffc6bb')
  for (let x = 108; x < 162; x++) {
    rect(x, 150 - ((133 - x) / 8) ** 2, 1, 3, edge)
  }
  rect(157, 138, 7, 2, edge)
  if (blink) {
    line(167, 128, 175, 131, edge, 3)
    line(175, 131, 183, 127, edge, 3)
  } else {
    oval(175, 129, 9, 11, '#0d245f')
    oval(175, 128, 8, 9, '#090f39')
    oval(173, 124, 4, 3, white)
    rect(178, 130, 2, 2, '#d9ffff')
    rect(172, 135, 6, 2, '#805dc9')
  }

  section(
    [
      [205, 151, 155, 157],
      [218, 143, 162, 172],
      [236, 150, 179, 188],
      [261, 174, 191, 199],
      [279, 189, 196, 201],
      [287, 199, 200, 201],
    ],
    (x, a, b, c) => {
      const y = round(a + ((x - 205) * fins) / 76)
      rect(x, y, 1, c - a + 2, edge)
      rect(x, y, 1, c - a - 1, shade)
      rect(x, y, 1, b - a, denim)
      rect(x, y, 1, (b - a) * 0.27, blue)
      rect(x, y, 1, 2, sky)
    },
  )
}

function school({ rect, oval }, t, y, color, body, shadow, dir) {
  const random = seed(y)
  const x = ((t * 18 + y * 5) % 740) - 90
  for (let i = 0; i < 19; i++) {
    const u = (dir > 0 ? x : W - x) + random(-104, 104)
    if (u < -20 || u > W + 20) continue
    const v = y + random(-17, 17) + 4 * sin(i + t * 2)
    const r = round(random(2, 4))
    const wag = round(1.5 * sin(i + t * 8))
    for (let j = 0; j < 4; j++) {
      rect(u - dir * (r + j + wag + 2), v - j, 1, 1 + j * 2, body)
    }
    oval(u, v, r * 1.5, r, body)
    rect(u - r, v + r - 1, r * 2, 1, shadow)
    rect(u - r, v - r + 1, r * 2, 1, color)
    rect(u + dir * r, v - 1, 1, 1, shadow)
  }
}

function bubbles({ rect, oval }, t) {
  const random = seed(766)
  for (let i = 0; i < 159; i++) {
    const speed = random(7, 27)
    const x = random(2, W) + 8 * sin(t + i)
    const y = 277 - ((random(0, 287) + speed * t) % 287)
    if (i % 7 > 0) {
      rect(x, y, 1, 1, '#89ffffb5')
    } else {
      const r = round(random(2, 6))
      oval(x, y, r, r, '#c6ffff38')
      rect(x - r, y - 1, 1, 3, '#76f6ff')
      rect(x - r + 1, y - r + 1, r, 1, '#cfffff')
      rect(x, y + r - 1, r - 1, 1, '#8ce8ff')
    }
  }
}

let sea
let coral
export function whale(ctx, t) {
  sea ??= layer(ocean)
  coral ??= layer(reef)
  const art = brush(ctx)
  ctx.drawImage(sea, 0, 0)
  school(art, t, 69, '#1780bb', '#11589b', '#15488d', 1)
  school(art, t, 167, '#1278ab', '#09509a', '#103977', -1)
  ctx.save()
  ctx.translate(round(sin(t * 0.51) * 22), round(cos(t * 1.14) * 7))
  animal(art, t * 2.13, t % 6.8 > 6.51)
  ctx.restore()
  school(art, t, 219, '#fff3ac', '#ff982f', '#921d3c', -1)
  bubbles(art, t)
  ctx.drawImage(coral, 0, 0)
}
