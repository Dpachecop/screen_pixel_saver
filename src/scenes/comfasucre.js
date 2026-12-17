// Comfasucre, Sincelejo. Fachada vista desde la calle, en contrapicado.
import { brush, layer, seed, shapes } from './pixel.js'

const { sin, cos, round, floor, abs } = Math
const sun = '#fffced'
const ice = '#e5f6fa'
const steel = '#92adbf'
const shade = '#465978'
let sky, clouds, building, garden, palms

// Rellena en franjas enteras para mantener nítidas las diagonales del edificio.
function polygon(ctx, color, ...points) {
  const ys = points.map(([, y]) => y)
  const end = Math.max(...ys)
  ctx.fillStyle = color
  for (let y = Math.ceil(Math.min(...ys)); y < end; y++) {
    const xs = []
    for (let i = 0; i < points.length; i++) {
      const [a, b] = points[i],
        [c, d] = points[(i + 1) % points.length]
      if ((b <= y && y < d) || (d <= y && y < b)) xs.push(round(a + ((c - a) * (y - b)) / (d - b)))
    }
    xs.sort((a, b) => a - b)
    for (let i = 0; i < xs.length; i += 2) ctx.fillRect(xs[i], y, xs[i + 1] - xs[i] + 1, 1)
  }
}

function skyColors(ctx) {
  const { gradient, rect } = brush(ctx)
  gradient(0, 270, ['#124d9a', '#1876c9', '#56c0f1', '#a4e8fa', '#fff6c6'])
  const ray = ctx.createRadialGradient(354, 4, 0, 354, 4, 228)
  ray.addColorStop(0, '#71cdff76')
  ray.addColorStop(1, '#238aea00')
  rect(0, 0, 480, 165, ray)
}

// Nubes a varias alturas sobre una banda que vuelve a empezar fuera de cámara.
function cloudBank(ctx) {
  const random = seed(1380)
  const { rect, oval } = brush(ctx)
  function cumulus(x, y, r) {
    const puffs = []
    for (let j = 0; j < 53; j++) {
      const f = random(-1, 1),
        height = (1 - f * f) * r
      const a = x + f * r * 2.7,
        b = y - height * random(0.18, 1)
      const s = random(0.12, 0.65) * height + 1
      puffs.push([a, b, s])
    }
    for (const [dy, scale, color] of [
      [0, 1, sun],
      [0.21, 0.95, '#d2f8ff'],
      [0.41, 0.87, '#a2ddff'],
      [0.66, 0.76, '#7ec4f4'],
    ]) {
      for (const [a, b, s] of puffs) oval(a - s * dy, b + dy * s, s * 1.55 * scale, s * scale, color)
    }
    for (let i = 0; i < 45; i++)
      rect(
        x + random(-3.3, 3.1) * r,
        y + random(-0.38, 0.2) * r,
        random(2, 18),
        1,
        i % 3 ? '#b3e9ff' : '#defcff',
      )
  }
  for (const args of [
    [89, 44, 25],
    [143, 48, 9],
    [362, 74, 25],
    [438, 87, 16],
    [605, 32, 14],
    [540, 49, 8],
    [747, 98, 28],
    [842, 75, 10],
  ])
    cumulus(...args)
  for (let i = 0; i < 87; i++) rect(random(0, 960), random(17, 108), random(2, 26), 1, '#c9f6ff50')
}

// Letras del rótulo trazadas a mano para que no dependan de fuentes del sistema.
const letters = [
  ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  ['01110', '10001', '10001', '10001', '01110'],
  ['110110', '101001', '101001', '101001', '101001'],
  ['011', '100', '110', '100', '100', '100', '100'],
  ['0110', '0001', '0111', '1001', '0111'],
  ['0111', '1000', '0110', '0001', '1110'],
  ['1001', '1001', '1001', '1001', '0111'],
  ['0111', '1000', '1000', '1000', '0111'],
  ['101', '110', '100', '100', '100'],
  ['0110', '1001', '1111', '1000', '0111'],
]

function sign(ctx) {
  const { rect, oval, line } = brush(ctx)
  for (const offset of [2, 0]) {
    let left = 218
    for (const glyph of letters) {
      for (let j = 0; j < glyph.length; j++)
        for (let k = 0; k < glyph[j].length; k++) {
          if (glyph[j][k] === '0') continue
          for (let dx = 0; dx < 2; dx++) {
            const x = left + k * 2 + dx
            const y = 110 + (7 - glyph.length + j) * 2 + (x - 218) * 0.103
            rect(x - offset / 2, y + offset, 1, 2, offset ? '#a1b8c2' : '#152751')
          }
        }
      left += 2 * glyph[0].length + 2
    }
  }
  // Las tres figuras del símbolo comparten las curvas de los brazos.
  for (const shift of [2, 0]) {
    const color = (value) => (shift ? '#a1b8c2' : value)
    const ribbons = [
      [
        '#2159ac',
        [
          [235, 98],
          [245, 102],
          [250, 102],
          [253, 94],
          [255, 93],
          [266, 103],
        ],
      ],
      [
        '#24a8eb',
        [
          [254, 93],
          [264, 101],
          [270, 103],
          [275, 100],
          [280, 94],
          [283, 96],
          [290, 105],
        ],
      ],
      [
        '#67ba71',
        [
          [283, 96],
          [290, 105],
          [294, 106],
          [301, 103],
          [305, 104],
          [309, 110],
        ],
      ],
    ]
    for (const [fill, pts] of ribbons) {
      for (let i = 1; i < pts.length; i++) {
        const [a, b] = pts[i - 1],
          [c, d] = pts[i]
        line(a - shift / 2, b + shift, c - shift / 2, d + shift, color(fill), 4)
      }
    }
    for (const [a, b, fill] of [
      [247, 96, '#1657a8'],
      [270, 94, '#12a4e1'],
      [296, 101, '#62b761'],
    ]) {
      oval(a - shift / 2, b + shift, 3, 3, color(fill))
    }
  }
}

function upperFloor(ctx) {
  const { line } = brush(ctx)
  const poly = (color, ...p) => polygon(ctx, color, ...p)
  // Ala acristalada a la izquierda y reflejos de los quiebrasoles.
  poly('#326988', [0, 53], [213, 93], [211, 163], [0, 140])
  poly('#4f9ca7', [0, 73], [209, 111], [206, 152], [0, 128])
  poly('#8cd0cd', [0, 98], [209, 127], [206, 154], [0, 133])
  for (let i = 0; i < 8; i++) {
    const x = 18 + i * 27
    line(x, 58 + x * 0.19, x - 10, 134 + x * 0.1, '#38667b', 2)
    line(x + 2, 58 + x * 0.19, x - 9, 134 + x * 0.1, '#94cdd1')
  }
  for (let i = 0; i < 6; i++) {
    const a = 52 + i * 14,
      b = 90 + i * 10
    poly('#24536a99', [0, a], [216, b], [216, b + 5], [0, a + 8])
    poly(steel, [0, a], [212, b], [211, b + 2], [0, a + 3])
    line(0, a, 211, b, ice)
  }
  // Ventanales del ala derecha bajo la cubierta que vuela sobre la entrada.
  poly('#173956', [310, 83], [440, 116], [471, 152], [344, 179])
  poly('#336e82', [355, 104], [425, 120], [448, 153], [373, 165])
  for (let i = 0; i < 4; i++) {
    const x = 361 + i * 19
    line(x, 104 + i * 4, x + 20, 167 - i * 4, '#172f49', 2)
  }
  for (let j = 0; j < 6; j++) {
    const x = 355 + j * 3,
      y = 106 + j * 10,
      v = 120 + j * 6
    line(x, y, 431 + j * 4, v, '#1f4661', 4)
    line(x, y, 431 + j * 4, v, '#7db5be', 2)
    line(x, y, 431 + j * 4, v, '#c1dfde')
  }
  poly('#b5bac3', [314, 83], [443, 108], [480, 143], [480, 159], [447, 150], [431, 122], [324, 102])
  poly('#eee9db', [314, 83], [443, 108], [480, 143], [466, 147], [437, 115], [317, 90])
  for (let i = 0; i < 26; i++)
    line(322 + i * 4.4, 90 + i * 0.95, 329 + i * 4.25, 102 + i * 0.76, '#8d98a9')
  line(313, 81, 444, 108, sun, 3)
  poly('#fffff0', [441, 108], [453, 111], [480, 141], [480, 152])
  poly('#8d9eaa', [311, 80], [327, 89], [357, 172], [339, 174])

  // Cuerpo central, cornisa y relieve del rótulo.
  poly('#9aafbf', [198, 75], [207, 62], [201, 154], [191, 160])
  poly('#fcf9ec', [207, 63], [314, 77], [349, 170], [200, 154])
  poly('#e8f4f2', [207, 63], [218, 66], [207, 149], [200, 154])
  poly('#f0f5f1', [207, 149], [345, 162], [349, 170], [200, 154])
  line(207, 63, 314, 77, '#ffffff', 2)
  line(314, 77, 348, 169, '#fffcd8')
  for (let i = 0; i < 5; i++) {
    const x = 203 - i * 0.6,
      y = 88 + i * 11
    poly('#829bb9', [x, y], [x + 14, y + 3], [x, y + 5])
    line(x, y, x + 13, y + 2, ice)
  }
  for (const x of [220, 305]) {
    line(x, 64 + (x - 208) * 0.12, x + 1, 61 + (x - 208) * 0.12, shade, 2)
  }
  line(259, 70, 261, 58, '#b9e6fb')
  sign(ctx)
}

function lowerFloor(ctx) {
  const random = seed(241)
  const { rect, line, oval } = brush(ctx)
  const poly = (color, ...p) => polygon(ctx, color, ...p)
  // Acera al sol y gradas, con juntas de baldosas que convergen a la derecha.
  rect(0, 181, 480, 89, '#edca99')
  for (let j = 0; j < 6; j++) {
    const y = 240 + j * 6
    poly('#ffe4b9', [223, y], [480, y - 27], [480, y - 24], [223, y + 3])
    line(221, y, 480, y - 27, '#fff3d6')
    line(220, y + 5, 480, y - 22, '#aa7e68')
    for (let i = 0; i < 6; i++) {
      const x = 245 + i * 48 - j * 6
      line(x, y - (x - 223) * 0.106, x - 3, y - (x - 223) * 0.106 + 3, '#dcae86')
    }
  }
  for (let i = 0; i < 210; i++) {
    const x = random(219, 480)
    rect(x, random(240, 292) - (x - 223) * 0.105, random(1, 4), 1, '#bd937742')
  }
  poly(shade, [0, 129], [480, 141], [480, 211], [219, 242], [0, 246])
  poly('#102843', [0, 143], [322, 165], [342, 228], [0, 246])
  for (let j = 0; j < 3; j++) {
    const x = 230 + j * 31,
      y = 239 - j * 2.5
    poly('#1d4961', [x, 178], [x + 24, 179], [x + 33, y - 2], [x + 9, y])
    poly('#17324e', [x, 178], [x + 24, 179], [x + 28, 192], [x + 13, y])
    line(x + 10, y, x + 2, 180, '#46778a')
  }
  rect(292, 204, 1, 11, '#a6c5c2')
  rect(296, 204, 1, 11, '#a6c5c2')
  poly('#d8e2df', [319, 172], [356, 167], [384, 222], [337, 228])
  poly('#286880', [322, 174], [352, 170], [380, 220], [339, 224])
  poly('#46a6a8', [332, 206], [358, 184], [375, 216], [340, 223])
  for (let j = 0; j < 6; j++) {
    line(323 + j * 3.2, 177 + j * 9, 353 + j * 4.3, 174 + j * 9, '#c0e7df', 2)
  }
  poly(steel, [353, 167], [370, 164], [401, 221], [380, 223])
  poly(sun, [361, 166], [374, 165], [404, 221], [389, 222])
  poly('#246480', [375, 166], [480, 153], [480, 210], [405, 219])
  poly('#438f9c', [412, 195], [451, 158], [480, 157], [480, 210], [421, 218])
  for (let j = 0; j < 76; j++) {
    const x = random(420, 481),
      y = random(191, 210)
    oval(x, y, random(2, 5), random(2, 5), j % 3 ? '#1d5b60' : '#26776b')
  }
  for (let j = 0; j < 3; j++) {
    line(389 + j * 34, 165 - j * 4, 416 + j * 34, 217 - j * 4, shade, 4)
    line(389 + j * 34, 165 - j * 4, 416 + j * 34, 217 - j * 4, '#aad3d3')
  }
  poly('#b95142', [445, 199], [465, 197], [466, 211], [451, 212])
  rect(445, 197, 21, 3, '#ffb460')
  for (let i = 0; i < 40; i++) {
    const x = random(442, 466),
      y = 192 - 10 * sin((x - 442) * 0.14) + random(-2, 4)
    oval(x, y, random(1, 4), random(2, 6), i % 3 ? '#246c5a' : '#65aa50')
  }
  // Voladizo y lamas con sombras proyectadas en el intradós.
  poly('#8d949e', [0, 130], [349, 170], [318, 184], [0, 155])
  poly('#c7c8bc', [198, 151], [349, 169], [321, 181], [180, 168])
  poly('#fff6d7', [0, 125], [205, 149], [201, 155], [0, 132])
  for (let i = 0; i < 29; i++) {
    const x = i * 7.1,
      y = 132 + x * 0.112
    const shift = (14 - i) * 0.9 - 2
    poly('#56677a', [x, y], [x + 4, y], [x + 5 + shift, y + 16], [x + shift, y + 16])
    line(x, y, x + shift, y + 15, '#ebe8d6', 2)
    line(x + 1, y, x + shift + 1, y + 14, '#fffecd')
  }
  poly('#b4bcc0', [349, 168], [480, 139], [480, 166], [359, 182])
  poly(sun, [349, 163], [480, 138], [480, 151], [351, 175])
  line(352, 174, 480, 150, '#e9e3d1')
  line(201, 155, 348, 171, '#eff5e9', 3)
}

const greens = ['#0b2439', '#103c43', '#145550', '#197659', '#4da04c', '#91c94d', '#d2e56a']
function trunk(ctx, x, y, dx, h, thickness) {
  const { rect } = brush(ctx)
  const rand = seed(80)
  for (let k = 0; k <= h; k++) {
    const pos = k / h,
      center = x + dx * pos ** 1.38
    const half = thickness * (1 + pos * 0.4)
    rect(center - half, y + k, half * 2, 1, '#262635')
    rect(center - half * 0.45, y + k, half * 1.2, 1, k % 6 < 2 ? '#594441' : '#765443')
    rect(center + half * 0.48, y + k, half * 0.45, 1, k % 6 === 0 ? '#825545' : '#cb9664')
    rect(center + rand(-half, half * 0.65), y + k, 1, 1, '#a97650')
  }
}

// Miles de trazos cortos por copa. Se vuelcan de una vez en la capa.
const foliage = [...greens, '#374930'].map((hex) => {
  const rgb = parseInt(hex.slice(1), 16)
  const color = new Uint8Array([rgb >> 16, rgb >> 8, rgb, 255])
  return new Uint32Array(color.buffer)[0]
})

// Cada hoja se construye siguiendo la nervadura curva. La brisa mueve más
// las puntas que la base. Se reutilizan las cinco posiciones de cada copa.
function canopy(ctx, size, phase, variation) {
  const rand = seed(125 + variation)
  const { width, height } = ctx.canvas
  const frame = ctx.createImageData(width, height)
  const pixels = new Uint32Array(frame.data.buffer)
  function rect(x, y, w, h, color) {
    x = round(x)
    y = round(y)
    for (let row = y; row < y + h; row++) {
      for (let col = x; col < x + w; col++) {
        if (col >= 0 && col < width && row >= 0 && row < height) pixels[row * width + col] = color
      }
    }
  }
  const { line, oval } = shapes(rect)
  const m = round(size * 1.38)
  const leaves = [
    [-0.8, -0.05, 0.57],
    [0.36, -0.25, 0.48],
    [-0.33, 0.1, 0.75],
    [0.94, 0.15, 0.55],
    [-1.05, 0.12, 0.49],
    [0.68, 0.23, 0.41],
    [-0.63, 0.66, 0.29],
    [0.78, 0.68, 0.34],
    [-0.26, -0.33, 0.24],
    [0.42, -0.21, 0.18],
    [-0.18, 0.89, 0.2],
    [0.28, 0.84, 0.24],
  ]
  for (const [j, [dx, dy, bend]] of leaves.entries()) {
    const scale = rand(0.87, 1.09)
    const length = size * scale
    const lit = j > 6 || j === 3
    const offset = phase * length * rand(0.013, 0.03)
    function point(f) {
      return [
        m + length * dx * f + offset * f * f,
        m + length * (dy * f - 4 * bend * f * (1 - f)) + offset * 0.6 * f,
      ]
    }
    const count = round(length * Math.hypot(dx, dy, bend) * 0.48)
    for (let i = count; i > 0; i--) {
      const pos = i / count
      const [x, y] = point(pos)
      const span = length * rand(0.13, 0.25) * (sin(pos * Math.PI) ** 0.5 + 0.11)
      const color = (lit ? 2 : 0) + floor(rand(0, 3))
      for (const side of [-1, 1]) {
        const endX = x + span * (Math.sign(dx) * 0.65 + side * (0.33 + dy * 0.45)) + offset * pos
        const endY = y + span * (0.76 + side * 0.27)
        const midX = (x + endX) * 0.5 - side * span * 0.16,
          midY = y + span * 0.26
        line(x, y, midX, midY, foliage[color], length > 48 ? 2 : 1)
        line(midX, midY, endX, endY, foliage[color])
        if (rand() < 0.76) line(x, y, midX, midY, foliage[color + 1])
        if (lit && rand() < 0.36) rect(endX, endY, 1, 1, foliage[5])
      }
    }
    for (let i = 0; i < 30; i++) {
      const [x, y] = point(i / 30),
        [u, v] = point((i + 1) / 30)
      line(x, y, u, v, foliage[lit ? 5 : 3])
    }
    for (let i = 0; i < 3; i++) oval(m + rand(-3, 3), m + rand(1, 6), 2, 3, foliage[7])
  }
  ctx.putImageData(frame, 0, 0)
}

function palm(x, y, size, variation) {
  const m = round(size * 1.38)
  const frames = []
  return (ctx, t) => {
    const phase = round(1.45 * sin(t * 1.4 + variation) + 0.55 * sin(t * 2.53 + variation))
    frames[phase + 2] ??= layer((c) => canopy(c, size, phase, variation), m * 2, m * 2)
    ctx.drawImage(frames[phase + 2], x - m, y - m)
  }
}

function landscaping(ctx) {
  const { oval, line, rect } = brush(ctx)
  const rand = seed(268)
  for (let i = 0; i < 540; i++) {
    const x = rand(-5, 249),
      y = 198 + abs(x - 69) * 0.32 + rand(-19, 38)
    oval(x, y, rand(4, 13), rand(4, 9), greens[floor(rand(0, 3.5))])
  }
  for (const [x, y, dx, h, r] of [
    [74, 77, -105, 178, 7],
    [106, 158, 12, 110, 4],
    [185, 178, -18, 92, 4],
    [230, 201, 8, 55, 2],
  ])
    trunk(ctx, x, y, dx, h, r)
  for (let i = 0; i < 132; i++) {
    const x = rand(4, 245),
      y = rand(192, 257)
    line(x, y, x + rand(-14, 12), y + rand(4, 19), greens[floor(rand(1, 4))])
  }
  // Jardineras y flores a ambos lados de la escalera.
  for (const [a, b, w] of [
    [0, 251, 113],
    [165, 267, 112],
    [460, 258, 84],
  ]) {
    for (let i = 0; i < 82; i++) {
      const x = a + rand(-w, w)
      const y = b + rand(-9, 12) + abs(a - x) * 0.21
      const k = floor(rand(1, 5))
      oval(x, y, rand(4, 12), rand(6, 13), greens[k])
      for (let p = 0; p < 9; p++)
        rect(x + rand(-7, 7), y + rand(-10, 3), rand(1, 4), rand(1, 3), greens[k + 1])
    }
    for (let i = 0; i < 73; i++) {
      const x = a + rand(-w, w),
        y = b + rand(-14, 4) + abs(a - x) * 0.21
      const yellow = i % 3 !== 0
      rect(x - 1, y, 4, 3, yellow ? '#ea821f' : '#b71e50')
      rect(x - 2, y - 2, 4, 3, yellow ? '#ffcb31' : '#ff5263')
      rect(x, y - 2, 2, 2, yellow ? '#fff7a1' : '#ffbd75')
    }
  }
}

function summer(ctx, t) {
  const { rect, line } = brush(ctx)
  // Una pequeña bandada cruza la parte alta del cielo.
  for (let j = 0; j < 6; j++) {
    const x = 550 - ((t * 10 + 227) % 610) + j * 9
    const y = 37 + abs(j - 2) * 4 + 3 * sin(t * 0.83 + j * 0.58)
    const flap = round(1.8 * sin(t * 4 + j))
    line(x - 3, y + flap, x, y, '#18446b')
    line(x, y, x + 3, y + flap, '#18446b')
  }
  for (const [i, [x, y]] of [
    [308, 78],
    [352, 164],
    [193, 100],
    [406, 121],
    [448, 157],
    [337, 212],
  ].entries()) {
    const glow = cos(t * 1.7 + i * 2.3)
    if (glow < 0.65) continue
    const r = round((glow - 0.65) * 11)
    rect(x - r, y, 2 * r + 1, 1, sun)
    rect(x, y - r, 1, 2 * r + 1, sun)
  }
  // Mariposas amarillas entre las palmas.
  for (let i = 0; i < 3; i++) {
    const x = 86 + 95 * i + 32 * sin(t * 0.63 + i * 2) + 9 * cos(t * 1.23)
    const y = 216 + sin(t * 0.81 + i) * 14 + sin(t * 3.37) * 3
    const spread = round(abs(sin(t * 7.5 + i)) * 3)
    rect(x, y, 1, 3, '#382335')
    rect(x - spread, y - 1, spread, 3, '#ffca31')
    rect(x + 1, y - 2, spread, 4, '#ffe660')
    rect(x + 1, y - 2, spread, 1, '#ffffb5')
  }
}

export function comfasucre(ctx, t) {
  sky ??= layer(skyColors)
  clouds ??= layer(cloudBank, 960, 140)
  building ??= layer((c) => {
    lowerFloor(c)
    upperFloor(c)
  })
  garden ??= layer(landscaping)
  palms ??= [
    palm(106, 158, 71, 1),
    palm(44, 184, 75, 2),
    palm(230, 201, 43, 3),
    palm(185, 178, 64, 4),
    palm(74, 77, 100, 5),
    palm(503, 9, 86, 6),
  ]
  ctx.drawImage(sky, 0, 0)
  const drift = floor((t * 2.4) % 960)
  ctx.drawImage(clouds, -drift, 0)
  if (drift > 480) ctx.drawImage(clouds, 960 - drift, 0)
  ctx.drawImage(building, 0, 0)
  ctx.drawImage(garden, 0, 0)
  for (const draw of palms) draw(ctx, t)
  summer(ctx, t)
}
