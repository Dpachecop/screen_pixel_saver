import { brush, layer, seed } from './pixel.js'

const { round, floor, cos, sin, abs, PI } = Math
const ink = '#281632'
const bark = '#43223d'
const cream = '#fffbea'
const fur = '#efdec2'
const gold = '#ffb748'
const shade = '#aa91a3'
const umber = '#883935'
let scenery

// Perfil a mano alzada sobre la rejilla del lienzo, sin alisado.
function pen(ctx) {
  const tools = brush(ctx)
  function shape(color, points) {
    const yy = points.map(([x, y]) => y)
    for (let y = Math.min(...yy); y < Math.max(...yy); y++) {
      const xs = []
      for (let j = 0; j < points.length; j++) {
        const [x0, y0] = points[j],
          [x1, y1] = points[(j + 1) % points.length]
        if (y0 > y !== y1 > y) xs.push(round(x0 + ((x1 - x0) * (y - y0)) / (y1 - y0)))
      }
      xs.sort((a, b) => a - b)
      for (let i = 0; i < xs.length; i += 2) tools.rect(xs[i], y, 1 + xs[i + 1] - xs[i], 1, color)
    }
  }
  return { ...tools, shape }
}

function grove({ rect, line, oval }, random, level, colors) {
  for (let x = 0; x < 490; x += 4) {
    const y = level + 22 * cos(x * 0.023 + level) + 14 * sin(x * 0.041) + random(-8, 5)
    rect(x, y, 5, 270 - y, colors[0])
    oval(x, y, 6, 6, colors[1])
    for (let i = 0; i < 15; i++) {
      rect(x + random(-6, 5), y + random(-9, 8), random(1, 4), random(1, 3), colors[floor(random(0, 3))])
    }
  }
  for (let x = -5; x < 480; x += random(14, 43)) {
    const lean = random(-32, 32)
    const y = random(-10, 80),
      w = round(random(1, 4))
    line(x, 245, x + lean, y, colors[0], w)
    line(x + lean * 0.8, 245 + (y - 245) * 0.8, x + lean + 19, y, colors[0], w - 1)
    line(x + lean, y, x + lean * 1.35, -3, colors[0], Math.max(1, w - 1))
    line(x + lean + 19, y, x + lean + 23, -4, colors[0])
  }
}

function branchY(x) {
  return round(195 - (x - 242) ** 2 * 0.00062 + sin(x * 0.041) * 2)
}

function forest(ctx) {
  const p = pen(ctx),
    { rect, oval, gradient, shape, line } = p
  const random = seed(300)
  gradient(0, 270, ['#de5777', '#ff9e68', '#ffe48d', '#fff397', '#fa9668', '#935470'])
  oval(151, 89, 32, 32, '#ffdf8e')
  oval(151, 89, 28, 28, '#fff9c1')
  for (let i = 0; i < 34; i++) rect(random(45, 290), random(61, 128), random(5, 43), 1, '#fff1aeaa')
  grove(p, random, 130, ['#ea8461', '#fa9263', '#ffb36a'])
  grove(p, random, 160, ['#ba5f61', '#d37356', '#ff9959'])
  grove(p, random, 193, ['#7f5056', '#a3564c', '#c07453'])
  grove(p, random, 236, ['#474053', '#724456', '#925352'])
  const sun = ctx.createRadialGradient(154, 92, 24, 154, 92, 158)
  sun.addColorStop(0, '#fff7a68c')
  sun.addColorStop(0.5, '#ffd36b39')
  sun.addColorStop(1, '#ffc36600')
  rect(0, 0, 480, 270, sun)

  function canopy(x, y, rx, ry, colors) {
    for (let i = 0; i < 78; i++) {
      const a = random(0, 6.29),
        r = Math.sqrt(random()),
        w = random(4, 11)
      const u = x + cos(a) * r * rx,
        v = y + sin(a) * r * ry
      const n = Math.min(2, Math.max(0, floor(1.3 + ((v - y) / ry) * 1.6 + random(-0.65, 0.53))))
      oval(u, v, w, w * 0.72, colors[n])
      for (let k = 0; k < 9; k++) {
        const off = random(-w * 1.17, w * 1.17)
        rect(
          u + off,
          v + random(-0.5 * w, 1.15 * w),
          random(1, 5),
          random(1, 3),
          random() < 0.45 ? colors[n + 1] : colors[n],
        )
      }
    }
  }
  const orange = ['#a93942', '#d85237', '#f98235', '#ffce53']
  const spring = ['#3e5844', '#738040', '#bdac3b', '#f2ea5a']
  const jade = ['#11343c', '#164b40', '#28864e', '#90be3e']
  for (const [x, y, rx, ry] of [
    [69, 30, 71, 30],
    [229, 16, 105, 24],
    [326, 61, 58, 36],
    [481, 99, 90, 59],
  ])
    canopy(x, y, rx, ry, orange)
  canopy(27, 99, 54, 22, spring)
  canopy(394, 83, 65, 29, spring)
  for (const [x, y, rx, ry] of [
    [66, 2, 90, 40],
    [318, 15, 91, 42],
    [461, 76, 60, 76],
    [428, 1, 76, 32],
    [12, 102, 42, 58],
  ])
    canopy(x, y, rx, ry, jade)
  shape('#482441', [
    [325, -2],
    [345, 9],
    [380, 55],
    [397, 62],
    [389, 33],
    [390, -2],
    [411, -2],
    [433, 62],
    [428, 99],
    [452, 158],
    [406, 178],
    [388, 85],
    [368, 64],
    [313, 8],
  ])
  shape('#271935', [
    [392, -2],
    [408, -2],
    [420, 60],
    [413, 104],
    [439, 169],
    [410, 173],
    [404, 129],
    [391, 80],
    [365, 54],
    [396, 69],
  ])
  shape('#301834', [
    [8, -1],
    [42, -1],
    [26, 27],
    [33, 89],
    [63, 65],
    [39, 98],
    [44, 169],
    [11, 177],
    [12, 69],
    [0, 39],
  ])
  const dark = ['#162337', '#183739', '#166054', '#50a340']
  canopy(461, 26, 49, 66, dark)
  canopy(2, 11, 61, 62, dark)
  canopy(267, -7, 104, 32, dark)
  for (let i = 0; i < 20; i++) {
    const x = random(0, 480)
    if (x > 94 && x < 188) continue
    const l = random(35, 120)
    for (let y = 1; y < l; y++) {
      const u = x + sin(y / 18 + x) * 5
      rect(u, y, 1, 1, dark[1])
      if (y % 7 === 0) {
        const d = y % 2 ? 4 : -4
        line(u, y, u + d, y + 2, dark[2], 2)
        line(u + d, y + 2, u + d, y + 6, dark[1])
      }
    }
  }
  for (const [x, w] of [
    [161, 14],
    [155, 4],
    [140, 6],
    [184, 2],
    [211, 10],
    [194, 3],
    [192, 1],
    [220, 1],
    [248, 19],
  ]) {
    shape('#fff89029', [
      [x, 0],
      [x + w, 0],
      [x - 119 + w * 2, 270],
      [x - 127, 270],
    ])
  }

  // Tronco cubierto de líquenes.
  for (let x = 0; x < 480; x++) {
    const y = branchY(x),
      h = round(24 + abs(x - 239) * 0.14)
    rect(x, y, 1, h, ink)
    rect(x, y, 1, 0.74 * h + random(-2, 3), bark)
    rect(x, y, 1, 0.38 * h + sin(x * 0.14) * 4, '#803540')
    rect(x, y - 1, 1, 4 + sin(x * 0.2) * 2, '#d8683e')
    if (x < 195 || x > 284) {
      rect(x, y - 2, 1, 5 + sin(x * 0.37) * 4 + random(0, 2), '#558432')
      rect(x, y - random(2, 6), 1, 4, '#c1d643')
    }
    for (let i = 0; i < 2; i++) {
      rect(x, y + random(5, h - 4), random(2, 8), 1, random() < 0.5 ? '#d85b434d' : '#28163275')
    }
  }
  oval(248, 196, 50, 5, '#30132a')
}

function foreground(ctx) {
  const p = pen(ctx),
    { shape, line, oval } = p
  const random = seed(108)
  const teal = ['#151837', '#123543', '#186350', '#26a56b']
  const green = ['#1d2c3b', '#14533c', '#4a9e39', '#bacc3d']
  function sprig(x, y, dx, dy, L, palette) {
    const theta = Math.atan2(dy, dx)
    const at = (u, v) => [
      round(x + u * cos(theta) - v * sin(theta)),
      round(y + u * sin(theta) + v * cos(theta)),
    ]
    const back = at(L * 0.26, -0.22 * L),
      belly = at(L * 0.55, 0.15 * L),
      end = at(L, 0),
      mid = at(L * 0.44, -L * 0.08)
    shape(palette[1], [[x, y], back, mid, end, belly])
    shape(palette[2], [[x, y], back, at(L * 0.56, -L * 0.2), end, mid])
    line(x, y, ...mid, palette[0])
    line(...mid, ...end, palette[0])
    line(...back, ...at(0.56 * L, -0.2 * L), palette[3])
    for (let i = 1; i < 5; i++)
      line(...at(L * i * 0.11, -0.037 * L), ...at((i * 0.11 + 0.18) * L, -L * 0.17), palette[1])
  }
  function flower(x, y) {
    for (let k = 0; k < 5; k++) {
      const a = k * PI * 0.4
      const u = x + round(cos(a) * 5),
        v = y + round(sin(a) * 5)
      oval(u, v, 4, 4, '#be2054')
      oval(u, v - 1, 3, 3, '#ff5144')
      line(u + 1, v - 3, u - 1, v - 3, '#ffab5d')
    }
    oval(x, y, 3, 3, '#fd9b25')
    oval(x, y - 1, 2, 1, '#fff789')
    line(x, y, x + 4, y - 7, '#fff789')
    oval(x + 4, y - 8, 2, 1, '#ffce25')
  }
  for (const d of [0, 480]) {
    for (let i = 0; i < 43; i++) {
      const x = round(random(1, 132)),
        y = round(random(183, 282))
      sprig(
        abs(d - x),
        y,
        random(-32, 30),
        random(-56, -1),
        random(18, 70),
        random() < 0.6 ? teal : green,
      )
    }
    for (let i = 0; i < 8; i++) flower(abs(d - round(random(0, 93))), round(random(162, 261)))
  }
  for (let x = 0; x < 480; x += 10) sprig(x, 277, random(-40, 35), -20, random(15, 41), teal)
}

function body(ctx) {
  const { oval, shape, rect, line } = pen(ctx)
  oval(254, 161, 42, 35, ink)
  oval(256, 159, 38, 34, '#5d2933')
  oval(268, 158, 23, 29, '#9c4234')
  shape('#d7672f', [
    [249, 123],
    [275, 129],
    [289, 147],
    [292, 156],
    [286, 148],
    [286, 156],
    [277, 145],
    [277, 152],
    [263, 136],
  ])
  oval(243, 157, 31, 36, ink)
  oval(242, 155, 29, 34, shade)
  oval(238, 160, 23, 30, fur)
  oval(234, 163, 20, 25, cream)
  for (const d of [-1, 1]) {
    ctx.save()
    ctx.translate(244, 0)
    ctx.scale(d, 1)
    oval(30, 172, 18, 20, ink)
    oval(30, 171, 16, 18, umber)
    oval(29, 170, 14, 15, '#e7612b')
    oval(26, 168, 12, 14, '#ff9739')
    shape(gold, [
      [16, 166],
      [20, 159],
      [29, 156],
      [35, 160],
      [30, 161],
      [37, 165],
      [30, 164],
      [33, 167],
      [27, 167],
      [23, 172],
    ])
    oval(24, 188, 15, 7, ink)
    oval(24, 187, 14, 5, '#84433a')
    for (let x = 15; x < 34; x += 5) {
      rect(x - 2, 187, 6, 11, ink)
      rect(x - 1, 186, 4, 9, '#5a3041')
      rect(x - 1, 187, 3, 4, '#ce7850')
      rect(x - 1, 196, 3, 1, '#9b6b68')
    }
    ctx.restore()
  }
  line(241, 188, 238, 188, '#ddae8a')
}

function hands(ctx) {
  const { rect, oval, line, shape } = pen(ctx)
  const x = 234,
    y = 163
  oval(x, y, 17, 15, ink)
  oval(x, y, 15, 14, '#bf2942')
  oval(x - 2, y - 2, 14, 11, '#ff612f')
  oval(x - 3, y - 4, 12, 8, '#ffa632')
  oval(x - 8, y - 5, 5, 3, '#fff3a2')
  rect(x - 9, y - 5, 4, 1, cream)
  line(233, 152, 240, 142, '#573137', 2)
  shape('#1f433f', [
    [237, 147],
    [245, 142],
    [257, 143],
    [251, 150],
    [245, 151],
  ])
  shape('#8fc92d', [
    [237, 147],
    [245, 142],
    [255, 143],
    [245, 146],
  ])
  for (const d of [-1, 1]) {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(d, 1)
    oval(25, 1, 11, 13, ink)
    oval(25, 0, 9, 11, shade)
    oval(24, -2, 8, 9, fur)
    oval(24, -3, 7, 7, cream)
    oval(16, 3, 9, 8, ink)
    for (let i = 0; i < 3; i++) {
      const u = 10 + abs(1 - i) * 2,
        v = 4 * i - 1
      rect(u - 1, v - 1, 11, 5, ink)
      rect(u, v, 10, 3, '#6f3f4b')
      rect(u, v, 6, 1, '#d58668')
    }
    ctx.restore()
  }
}

function head(ctx) {
  const { shape, oval, line, rect } = pen(ctx)
  // La cresta del tití se abre en mechones blancos sobre la cara oscura.
  const r = seed(8442)
  const crown = [
    [198, 124],
    [189, 122],
    [195, 112],
    [181, 118],
    [187, 103],
    [174, 109],
    [180, 89],
    [191, 73],
    [179, 78],
    [193, 61],
    [205, 55],
    [195, 55],
    [209, 46],
    [221, 44],
    [216, 39],
    [233, 42],
    [243, 39],
    [238, 34],
    [259, 40],
    [269, 48],
    [267, 43],
    [280, 52],
    [288, 68],
    [295, 67],
    [293, 74],
    [307, 92],
    [301, 91],
    [307, 111],
    [298, 106],
    [302, 121],
    [294, 119],
    [296, 130],
    [280, 128],
    [249, 142],
  ]
  shape(ink, crown)
  shape(
    shade,
    crown.map(([x, y]) => [round(240 + (x - 240) * 0.96), round(89 + (y - 89) * 0.967)]),
  )
  for (let i = 0; i < 96; i++) {
    const a = PI * (0.89 + i * 0.0128)
    const x = round(241 + cos(a) * r(46, 56)),
      y = round(102 + sin(a) * r(49, 58))
    const dir = x < 241 ? -1 : 1
    const tip = a < PI * 1.32 ? -3 : 2
    shape(y < 93 || i % 4 ? fur : shade, [
      [241, 104],
      [x + tip - 4 * dir, y - 5],
      [x + tip, y + 4],
      [x + tip + 5 * dir, y + 9],
    ])
  }
  oval(238, 93, 46, 41, cream)
  for (const side of [-1, 1]) {
    ctx.save()
    ctx.translate(240, 0)
    ctx.scale(side, 1)
    for (let i = 0; i < 16; i++) {
      const u = round(r(6, 46)),
        v = round(45 + u * 0.45 + r(0, 18))
      shape(i % 3 ? cream : '#fff0d1', [
        [u - 7, 97],
        [u - 12, v + 3],
        [u, v],
        [u + 8, v + 9],
        [u + 14, v + 24],
      ])
    }
    shape(fur, [
      [35, 77],
      [46, 86],
      [54, 109],
      [43, 101],
      [49, 121],
      [35, 111],
    ])
    oval(41, 108, 13, 16, ink)
    oval(42, 108, 9, 13, '#834039')
    oval(42, 105, 8, 10, '#e88255')
    oval(40, 109, 6, 9, '#713443')
    oval(42, 112, 3, 4, '#aa4d48')
    ctx.restore()
  }
  oval(237, 108, 41, 35, ink)
  oval(237, 106, 39, 34, '#4e2d40')
  oval(234, 106, 36, 31, '#653a44')
  oval(233, 102, 34, 28, '#48263a')
  // Pelo corto en las mejillas, mechones claros alrededor de las orejas.
  for (const d of [-1, 1]) {
    ctx.save()
    ctx.translate(237, 0)
    ctx.scale(d, 1)
    shape(shade, [
      [32, 118],
      [39, 102],
      [44, 120],
      [51, 130],
      [40, 127],
      [44, 134],
      [31, 132],
      [33, 136],
      [21, 135],
    ])
    shape(cream, [
      [35, 119],
      [38, 112],
      [47, 127],
      [37, 124],
      [39, 130],
      [31, 128],
      [32, 132],
      [24, 131],
    ])
    oval(16, 107, 16, 16, '#271631')
    oval(16, 106, 15, 15, '#8d554c')
    oval(16, 109, 15, 14, '#311b2e')
    oval(25, 121, 5, 2, '#b95d57')
    for (let j = 0; j < 5; j++) {
      const x = 14 + j * 4
      line(x, 86 + j, x + 2, 89 + j, '#684152')
    }
    shape('#ecc29c', [
      [8, 91],
      [13, 87],
      [21, 86],
      [25, 90],
      [17, 88],
      [13, 90],
    ])
    shape(cream, [
      [9, 90],
      [14, 86],
      [20, 86],
      [18, 88],
      [13, 89],
    ])
    ctx.restore()
  }
  shape('#4a2937', [
    [231, 104],
    [237, 102],
    [242, 105],
    [245, 125],
    [228, 128],
  ])
  oval(235, 127, 17, 11, ink)
  oval(235, 127, 16, 10, '#92524a')
  oval(235, 125, 15, 9, '#de8964')
  oval(234, 125, 11, 7, '#fda674')
  rect(232, 119, 7, 3, ink)
  rect(233, 121, 5, 2, ink)
  rect(233, 119, 2, 1, '#9c6553')
  line(230, 127, 232, 129, ink)
  rect(232, 129, 7, 1, ink)
  line(238, 129, 241, 127, ink)
  rect(233, 131, 5, 1, '#fff0a4')
  for (let i = 0; i < 17; i++) {
    const x = round(r(0, 25)),
      y = round(r(0, 4))
    rect(221 + x, 134 + y - (x % 3), 1, 1, '#dea777')
  }
}

function eyes(ctx, t) {
  const { rect, oval, line } = brush(ctx)
  const blink = Math.min(1, abs(((t + 3.1) % 4.4) - 2.2) * 10)
  for (const d of [-1, 1]) {
    const x = 237 + d * 16
    if (blink < 0.35) {
      line(x - 10, 108, x - 6, 110, ink, 2)
      rect(x - 6, 110, 12, 2, ink)
      line(x + 5, 110, x + 9, 108, ink, 2)
      continue
    }
    const y = 107
    const looking = sin(0.7 * t + 1)
    const u = x + round(2 * looking) - 1
    oval(x, y, 12, 12 * blink, '#170f25')
    oval(x, y + 1, 10, 10 * blink, '#ae4e27')
    oval(x, y + 4, 9, 7 * blink, '#ee9136')
    oval(u, y - 1, 8, 9 * blink, '#170f25')
    if (blink > 0.75) {
      oval(u - 4, y - 5, 3, 3, cream)
      rect(u - 5, y - 6, 3, 3, 'white')
      rect(u + 3, y, 2, 2, cream)
      rect(x + 3, y + 8, 3, 1, '#fff79d')
      rect(x - 5, y + 9, 5, 1, '#ffa441')
    }
  }
}

// La punta se balancea más que la base, apoyada sobre la rama.
function tail(ctx, t) {
  const { rect } = brush(ctx)
  const points = []
  for (let i = 0; i <= 100; i++) {
    const u = i / 100
    const x = 273 + 135 * u - 105 * u ** 3 + sin(t * 1.5 + (0.3 * i) / 20) * 20 * u ** 2
    const y = 177 + 67 * u ** 2 + sin(t * 0.78 + u) * 9 * u
    points.push([round(x), round(y), round(10 - 5 * u)])
  }
  for (let j = 0; j < 3; j++) {
    points.forEach(([x, y, r], i) => {
      const a = r - j
      const c = i < 48 ? ['#281632', '#8f3b39', '#ed6d26'] : ['#281632', '#4b263a', '#653445']
      rect(x - a, y - a, a * 2 + 1, j === 2 ? a : 2 * a + 1, c[j])
    })
  }
}

function butterfly(p, x, y, t) {
  const { rect, oval } = p
  for (const d of [-1, 1]) {
    const w = 1.8 + abs(sin(t * 9)) * 4
    oval(x + d * w, y - 3, w, 4, ink)
    oval(x + d * w, y - 3, Math.max(0, w - 1), 3, '#167beb')
    oval(x + d * w, y - 3, Math.max(0, w - 2), 2, '#5ffffc')
    oval(x + d * (w - 1), y + 2, w * 0.7, 2, '#1253bc')
  }
  rect(x - 1, y - 3, 2, 7, ink)
}

export function titi(ctx, t) {
  scenery ??= {
    forest: layer(forest),
    plants: layer(foreground),
    body: layer(body),
    head: layer(head),
    hands: layer(hands),
  }
  const p = brush(ctx)
  ctx.drawImage(scenery.forest, 0, 0)
  for (let i = 0; i < 61; i++) {
    const x = (i * 107 + t * 4 + 7 * sin(i + t)) % 480
    const y = (i * 143 + t * 2 + 270 + 4 * cos(i + t * 0.89)) % 270
    p.rect(x, y, sin(t * 1.5 + i) > 0.8 ? 2 : 1, 1, '#fffcab')
  }
  tail(ctx, t)
  ctx.drawImage(scenery.body, 0, 0)
  const breath = round(sin(t * 2.5))
  const headX = round(3 * sin(0.7 * t + 1))
  const headY = round(2 * sin(t * 0.62)) + breath
  ctx.drawImage(scenery.head, headX, headY)
  ctx.save()
  ctx.translate(headX, headY)
  eyes(ctx, t)
  ctx.restore()
  const nibble = Math.max(0, cos(t * 1.25)) ** 4
  ctx.drawImage(scenery.hands, round(headX * nibble), breath - round(12 * nibble))
  ctx.drawImage(scenery.plants, 0, 0)
  const a = t * 0.7 + 1
  butterfly(p, 238 + sin(a) * 99, 62 - cos(a * 2) * 36 + sin(t * 4) * 6, t)
}
