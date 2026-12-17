// La bailarina del fandango, Sincelejo. El bronce permanece inmóvil.
// El viento agita las banderas y la llama de la vela mientras pasan las aves.
import { brush, layer, seed } from './pixel.js'

const { sin, cos, floor, round, abs } = Math
const sunX = 153
const cloudWidth = 840

function sunset(ctx) {
  const { gradient, rect, oval } = brush(ctx)
  const random = seed(5203)
  gradient(0, 270, [
    '#422469',
    '#aa418b',
    '#ff727c',
    '#ffae64',
    '#ffdd7d',
    '#fc7e57',
    '#6b386d',
    '#4c2452',
  ])
  const light = ctx.createRadialGradient(sunX, 115, 28, sunX, 115, 146)
  light.addColorStop(0, '#ffda58c0')
  light.addColorStop(0.55, '#ff9e5277')
  light.addColorStop(1, '#ff724700')
  rect(0, 0, 480, 170, light)
  for (let i = 0; i < 310; i++) {
    const y = random(1, 150)
    rect(random(0, 480), y, random(3, 37), 1, y > 93 ? '#ffde9329' : '#ffd8be20')
  }
  for (let i = 0; i < 104; i++) rect(random(0, 480), random(0, 48), 1, 1, '#ffd6cd8f')
  oval(sunX, 115, 30, 30, '#ffe98b')
  oval(sunX, 115, 29, 29, '#fff7ac')
  for (const y of [122, 129, 134, 139]) rect(sunX - 33, y, 69, 1, '#ffbf65')
}

function clouds(ctx) {
  const { oval, rect } = brush(ctx)
  const random = seed(220)
  for (const [x, y, size] of [
    [96, 38, 18],
    [220, 32, 5],
    [344, 47, 14],
    [474, 26, 27],
    [630, 54, 19],
    [730, 25, 10],
    [75, 83, 9],
    [154, 65, 6],
    [353, 73, 11],
    [541, 99, 8],
    [746, 84, 14],
  ]) {
    const puffs = Array.from({ length: 28 }, () => {
      const dx = random(-1, 1)
      const h = (1 - dx * dx) * size * random(0.28, 1.2)
      return [x + dx * (size + 45), y - h * 0.67, random(3, 14) + h * 0.52, 0.34 * h + 1]
    })
    const colors =
      y > 55
        ? ['#ffcb88', '#ff9b74', '#f97177', '#e06482']
        : ['#ff9980', '#ef687e', '#ba4585', '#7c357e', '#562975']
    colors.forEach((color, k) => {
      for (const [u, v, w, h] of puffs) {
        const a = h - k * 1.72
        if (a > 0) oval(u + k, v + h - a - k * 3, w - k * 2, a, color)
      }
    })
    for (let i = 0; i < 28; i++)
      rect(x + random(-50, 42), y + random(-3, 6), random(2, 31), 1, colors[floor(random(0, 3))])
  }
  for (let i = 0; i < 110; i++)
    rect(random(0, cloudWidth - 28), random(95, 142), random(4, 26), 1, '#fff1a581')
}

function palm(ctx, x, y, h, lean, random) {
  const { rect, line, oval } = brush(ctx)
  const ink = h < 61 ? '#8c3b5d' : '#312249'
  const light = h < 61 ? '#e6635a' : '#aa4b59'
  const mid = h < 61 ? '#b84c59' : '#53274b'
  const u = x + lean,
    v = y - h
  const w = Math.max(1, round(h / 23))
  for (let i = 0; i <= h; i++) {
    const dx = x + lean * (i / h) ** 2
    const width = w * (1.38 - (0.62 * i) / h)
    rect(dx - width * 0.5, y - i, width + 1, 1, ink)
    rect(dx + (x < sunX ? 1 : -1) * width * 0.5, y - i, 1, 1, i % 5 === 0 ? light : mid)
    if (i % 6 === 0) rect(dx - width * 0.5, y - i, width * 0.8, 1, mid)
  }
  for (const dir of [-1, 1]) {
    for (const [long, rise, end] of [
      [0.1, 0.3, 0.19],
      [0.27, 0.47, 0.09],
      [0.44, 0.52, 0.01],
      [0.37, 0.54, -0.11],
      [0.28, 0.44, -0.32],
      [0.15, 0.31, -0.35],
    ]) {
      const L = h * long * random(0.8, 1.2)
      const H = h * rise * random(0.72, 1.2)
      const E = h * end * random(0.86, 1.21)
      let px = u,
        py = v
      const bend = random(-0.2, 0.34)
      for (let i = 1; i < L + 1; i++) {
        const t = i / L
        const a = u + i * dir,
          b = v - (t * (1 - t) * H + t * E)
        const tip = sin(t * 3.14)
        const length = h * 0.125 * tip * random(0.48, 1.31)
        if (random() > 0.07 || t < 0.36) {
          const tx = a + dir * length * (0.33 + bend),
            ty = b + length
          line(a, b, tx, ty, random() < 0.25 ? mid : ink)
          if (tip > 0.59) line(a, b, tx, ty - 1, ink)
          if (random() > 0.65) rect(tx, ty, 1, 1, mid)
        }
        line(px, py, a, b, ink)
        if (random() < 0.57) rect(a, b - 1, 1, 1, random() < 0.27 ? light : mid)
        px = a
        py = b
      }
    }
  }
  oval(u, v + 1, w * 0.94, w * 0.7, ink)
}

function plaza(ctx) {
  const { rect, oval, line, gradient } = brush(ctx)
  const r = seed(574)
  // Sabanas a contraluz y siluetas de la ciudad.
  for (let x = 0; x < 480; x++) {
    const y = 143 + sin(x * 0.033) * 4 + sin(x * 0.085) * 3 + r(-1, 1)
    rect(x, y, 1, 163 - y, '#d85563')
    const z = 147 + sin(x * 0.021) * 5 + r(-3, 2)
    rect(x, z, 1, 166 - z, '#a1385b')
    if (x % 6 === 0) {
      const top = r(142, 155)
      rect(x, top, r(5, 12), 161 - top, '#844061')
      rect(x + 1, top, 3, 1, '#ffbc75')
      if (x % 18 === 0) rect(x + 1, top - 5, 1, 6, '#90304d')
    }
  }
  for (let i = 0; i < 125; i++) {
    const x = r(0, 480),
      y = r(146, 156)
    oval(x, y, r(4, 12), r(1, 8), '#723059')
    rect(x, y - 4, 3, 1, '#ba4f5d')
  }
  for (let i = 0; i < 110; i++) rect(r(0, 480), r(149, 157), r(1, 3), 1, i % 3 ? '#ff9769' : '#ffe5a6')
  // El gran arco azul, detrás del bronce.
  for (let x = 15; x <= 424; x++) {
    const a = (x - 220) / 205
    const y = 102 + 63 * a * a
    rect(x, y, 1, 6, '#28204d')
    rect(x, y, 1, 3, '#384783')
    rect(x, y, 1, 1, '#7493c9')
    if (x % 39 === 0) rect(x, y, 1, 6, '#20183c')
  }
  gradient(156, 270, ['#fc8768', '#904761', '#612e55', '#2d1e45'])
  // Proyección del pavimento en espiga, baldosa por baldosa.
  let y = 163,
    row = 0
  while (y < 270) {
    const size = 2 + (y - 161) * 0.081
    const h = round(size)
    const w = size * 2.2
    for (let col = -75; col <= 75; col++) {
      const x = 240 + (col + (row % 2) * 0.5) * w
      const bands = (abs(col) + row) % 8 < 3
      const glow = Math.max(0, 1 - abs(x - sunX) / 115)
      rect(x, y, w, h - 1, bands ? '#2a204979' : '#ffa36f66')
      if (r() < 0.5) rect(x, y, w * 0.72, 1, '#ffa47d4a')
      if (glow) {
        ctx.globalAlpha = glow * r(0.16, 0.81)
        rect(x, y, w, h - 1, bands ? '#d15a61' : '#ffbf76')
        ctx.globalAlpha = 1
      }
    }
    y += h
    row++
  }
  rect(0, 153, 480, 4, '#542449')
  rect(0, 154, 480, 1, '#fb8e63')
  rect(0, 157, 480, 4, '#6e3659')
  rect(0, 161, 480, 1, '#ffbc77')
  for (let i = 0; i < 480; i += 13) rect(i, 154, 2, 4, '#3d2146')
  for (const [x, h, lean] of [
    [100, 38, 4],
    [164, 27, -4],
    [307, 32, 2],
    [453, 49, -5],
    [25, 58, 4],
  ])
    palm(ctx, x, 157, h, lean, r)
  for (const [x, h, lean] of [
    [49, 75, 6],
    [109, 93, -11],
    [128, 59, -3],
    [337, 72, 4],
    [385, 103, -6],
    [443, 81, -9],
  ]) {
    palm(ctx, x, 165, h, lean, r)
    rect(x - 12, 163, 25, 4, '#431e42')
    rect(x - 12, 163, 25, 1, '#e66a5e')
    rect(x - 12, 167, 33, 1, '#733054')
  }
  for (const [x, y] of [
    [29, 115],
    [73, 131],
    [305, 136],
    [354, 124],
    [459, 116],
  ]) {
    rect(x, y, 2, 168 - y, '#2a1736')
    rect(x - 1, y + 4, 4, 1, '#361536')
    rect(x - 2, y - 3, 6, 7, '#451939')
    rect(x - 1, y - 3, 4, 5, '#ffae47')
    rect(x, y - 2, 2, 3, '#ffffbc')
    line(x - 3, y - 4, x, y - 7, '#2b1831', 2)
    line(x, y - 7, x + 3, y - 4, '#2b1831', 2)
    rect(x - 2, 162, 6, 6, '#2d1733')
    halo(ctx, x, y, 11, '#ffa23999')
  }
  for (const x of [15, 405, 458]) {
    rect(x - 17, 158, 33, 13, '#352045')
    rect(x - 16, 161, 31, 8, '#633255')
    rect(x - 18, 158, 35, 2, '#ffab72')
    rect(x - 16, 170, 31, 1, '#321934')
    line(x - 11, 161, x - 11, 168, '#915463')
    line(x + 10, 161, x + 10, 168, '#915463')
    line(x - 10, 161, x + 9, 168, '#ae625f')
    line(x - 10, 168, x + 9, 161, '#ae625f')
    rect(x, 57, 2, 101, '#432040')
    rect(x, 57, 1, 101, '#f8a07b')
    oval(x, 57, 2, 2, '#fdd573')
  }
  for (let i = 0; i < 29; i++) {
    const x = 247 + i * 1.55
    rect(x, 236 + i, 32 + i * 1.3, 1, '#241735b5')
  }
  oval(253, 237, 29, 3, '#2c1938')
}

function halo(ctx, x, y, size, color) {
  const g = ctx.createRadialGradient(x, y, 1, x, y, size)
  g.addColorStop(0, color)
  g.addColorStop(1, '#ff921e00')
  brush(ctx).rect(x - size, y - size, size * 2, size * 2, g)
}

// Relleno por líneas horizontales, sin antialiasing.
function polygon(ctx, c, points) {
  const { rect, line } = brush(ctx)
  let min = 270,
    max = 0
  for (let i = 0; i < points.length; i += 2) {
    min = Math.min(min, points[i + 1])
    max = Math.max(max, points[i + 1])
    const j = (i + 2) % points.length
    line(points[i], points[i + 1], points[j], points[j + 1], c)
  }
  for (let y = Math.ceil(min); y <= max; y++) {
    const xs = []
    for (let i = 0; i < points.length; i += 2) {
      const j = (i + 2) % points.length
      const y0 = points[i + 1],
        y1 = points[j + 1]
      if ((y0 <= y && y < y1) || (y1 <= y && y < y0))
        xs.push(points[i] + ((points[j] - points[i]) * (y - y0)) / (y1 - y0))
    }
    xs.sort((a, b) => a - b)
    for (let i = 0; i < xs.length - 1; i += 2) rect(xs[i], y, round(xs[i + 1]) - round(xs[i]) + 1, 1, c)
  }
}

function statue(ctx) {
  const { rect, line, oval } = brush(ctx)
  const ink = '#180f25',
    dark = '#362037',
    cool = '#524057',
    mid = '#834255',
    amber = '#ce6956',
    gold = '#ffad5b',
    gleam = '#ffe391'
  const shape = (c, ...points) => polygon(ctx, c, points)
  function edge(color, ...points) {
    for (let i = 0; i < points.length - 2; i += 2)
      line(points[i], points[i + 1], points[i + 2], points[i + 3], color)
  }
  // El pedestal lleva una placa con marco dorado y una estrella.
  rect(232, 202, 29, 19, ink)
  rect(232, 202, 23, 17, '#cc7858')
  rect(233, 203, 21, 15, '#e6a66f')
  rect(235, 204, 17, 13, dark)
  rect(236, 205, 15, 11, ink)
  rect(233, 218, 22, 1, amber)
  for (const i of [-3, 0, 3]) {
    line(244, 211, 244 + i, 208, gold)
    line(244, 211, 244 + i, 214, mid)
  }
  shape(ink, 229, 165, 261, 164, 266, 189, 264, 202, 227, 202, 227, 199, 235, 195, 236, 180)
  shape(dark, 235, 170, 246, 170, 254, 197, 233, 197, 238, 187)
  shape(mid, 233, 170, 241, 173, 240, 192, 236, 195, 236, 179)
  shape(cool, 251, 171, 260, 170, 264, 194, 258, 195)
  edge(gold, 231, 173, 236, 187, 235, 194, 228, 199, 261, 199)
  edge(amber, 237, 194, 253, 194)
  edge(ink, 234, 176, 247, 187, 258, 188)
  // Perfil de la falda. El brazo izquierdo levanta el borde exterior.
  shape(
    ink,
    180,
    52,
    184,
    52,
    191,
    71,
    202,
    84,
    219,
    92,
    233,
    95,
    257,
    94,
    265,
    105,
    273,
    130,
    288,
    158,
    291,
    170,
    281,
    172,
    278,
    171,
    267,
    174,
    258,
    173,
    242,
    175,
    230,
    173,
    220,
    175,
    205,
    170,
    192,
    159,
    182,
    144,
    176,
    126,
    174,
    106,
    175,
    84,
    177,
    66,
  )
  shape(ink, 180, 51, 179, 105, 192, 102, 182, 61)
  shape(
    dark,
    181,
    56,
    188,
    73,
    204,
    90,
    224,
    98,
    232,
    98,
    226,
    132,
    211,
    165,
    192,
    148,
    182,
    127,
    177,
    101,
  )
  // Pliegues curvos de la parte recogida, con brillo en la cresta.
  for (const [x, y, u, v, end, k] of [
    [181, 55, 190, 98, 97, 1],
    [180, 62, 188, 109, 100, 0],
    [179, 73, 188, 124, 103, 1],
    [178, 86, 186, 136, 109, 0],
    [178, 97, 183, 150, 115, 1],
    [178, 109, 184, 159, 124, 0],
    [182, 129, 197, 165, 133, 1],
    [188, 147, 202, 168, 146, 0],
  ]) {
    for (let i = 0; i <= 68; i++) {
      const a = i / 68,
        b = 1 - a
      const px = b * b * x + 2 * b * a * u + a * a * (233 - (end - 97) * 0.32)
      const py = b * b * y + 2 * a * b * v + a * a * end
      const h = 2 + 6 * a * b
      rect(px, py, 2, h + 2, ink)
      rect(px, py, 2, h, k ? mid : cool)
      rect(px, py, 2, 1.6, k ? amber : mid)
      if (a < 0.72) rect(px, py, 1, 1, k ? gold : amber)
    }
  }
  edge(gleam, 181, 54, 178, 68, 176, 93, 176, 115, 180, 132, 186, 145, 192, 154, 202, 163, 215, 169)
  edge(amber, 181, 61, 177, 89, 178, 112, 182, 130, 189, 144)
  // Tableado que se abre hacia la parte baja de la pollera.
  shape(ink, 234, 95, 257, 96, 274, 143, 287, 166, 257, 173, 225, 173, 208, 168, 223, 134)
  for (let i = 0; i < 9; i++) {
    const top = 233 + i * 2.8
    const x = 207 + i * 9.1
    const y = 168 + sin(i * 0.36) * 4
    const skew = i < 4 ? -3 : 0
    shape(
      i % 2 ? cool : dark,
      top,
      97,
      top + 2,
      97,
      x + 9,
      y - 2,
      x + 4,
      y,
      x,
      y - 1,
      (x + top) * 0.5 + skew,
      131,
    )
    shape(i % 2 ? mid : cool, top, 99, (x + top) * 0.48 + 10 + skew, 134, x + 5, y - 3, x + 1, y - 2)
    line(top, 98, x, y - 3, mid)
    line(top, 99, x + 2, y - 5, i < 5 ? amber : mid)
    if (i < 4) line((top + x) * 0.5 + 1, 134, x + 1, y - 8, gold)
    line(x + 1, y - 2, x + 6, y - 2, amber)
    line(x, y - 7, x + 7, y - 6, i < 5 ? amber : mid)
    rect(x + 2, y - 7, 2, 1, gold)
    rect(x + 2, y - 13, 2, 1, i < 4 ? gold : cool)
  }
  for (let i = 0; i < 8; i++) {
    const x = 210 + i * 9
    const y = 153 + sin(i * 0.37) * 3
    rect(x, y, 3, 1, ink)
    rect(x, y + 1, 1, 1, amber)
    rect(x + 2, y + 2, 1, 1, mid)
    rect(x + 3, y + 3, 1, 1, gold)
  }
  // Brazos abiertos y corpiño.
  shape(
    ink,
    180,
    52,
    181,
    48,
    185,
    49,
    188,
    53,
    206,
    66,
    221,
    71,
    233,
    71,
    236,
    67,
    246,
    66,
    247,
    71,
    259,
    71,
    269,
    71,
    288,
    56,
    290,
    52,
    295,
    52,
    295,
    58,
    275,
    78,
    260,
    79,
    257,
    86,
    259,
    97,
    230,
    98,
    232,
    91,
    225,
    81,
    207,
    73,
    186,
    57,
  )
  shape(mid, 185, 52, 207, 67, 224, 72, 225, 76, 205, 70)
  edge(gold, 182, 51, 188, 54, 204, 65, 222, 71)
  edge(amber, 187, 57, 205, 71, 215, 73)
  edge(mid, 268, 74, 289, 56, 293, 54, 286, 62, 273, 75)
  edge(gold, 255, 72, 270, 71, 289, 55)
  edge(cool, 282, 70, 274, 77, 260, 78)
  line(185, 55, 189, 56, gold)
  line(191, 58, 192, 56, gleam)
  line(283, 62, 285, 64, gold)
  rect(180, 49, 6, 4, mid)
  rect(179, 49, 2, 6, ink)
  rect(181, 49, 3, 2, mid)
  rect(180, 49, 5, 1, gleam)
  rect(182, 50, 1, 3, amber)
  shape(dark, 228, 75, 241, 79, 260, 73, 254, 84, 256, 95, 235, 96, 233, 87)
  shape(mid, 230, 77, 240, 81, 238, 94, 235, 95, 235, 88)
  shape(cool, 252, 81, 257, 78, 253, 88, 256, 95, 252, 94)
  edge(gold, 231, 81, 234, 88, 234, 94)
  line(234, 95, 254, 95, amber)
  line(235, 94, 247, 94, gold)
  edge(mid, 247, 81, 246, 85, 248, 91, 248, 94)
  rect(239, 82, 1, 4, amber)
  line(242, 92, 241, 87, dark)
  // Volantes de los hombros.
  for (let i = 0; i <= 11; i++) {
    const x = 219 + i * 4
    const y = 71 + sin(i * 0.28) * 4
    rect(x, y, 4, 6, dark)
    rect(x + 1, y + 2, 3, 2, mid)
    rect(x, y, 3, 1, amber)
    rect(x, y, 1, 1, gold)
    rect(x + 1, y + 5, 2, 1, cool)
  }
  // Peinado recogido y perfil girado a la izquierda.
  oval(248, 57, 4, 4, ink)
  oval(241, 62, 8, 9, ink)
  shape(ink, 235, 59, 231, 64, 233, 65, 234, 69, 238, 71, 243, 69)
  shape(mid, 235, 57, 243, 56, 241, 60, 240, 66, 237, 69, 234, 67, 234, 64, 232, 64)
  shape(dark, 239, 62, 244, 61, 242, 67, 236, 69, 239, 66)
  edge(gleam, 241, 53, 237, 54, 234, 57, 234, 61, 231, 64, 234, 64)
  edge(amber, 235, 60, 241, 59, 244, 57, 245, 55)
  edge(amber, 234, 66, 236, 65, 238, 65)
  edge(gold, 234, 67, 235, 69, 238, 69)
  rect(235, 61, 4, 1, ink)
  rect(236, 63, 2, 1, gold)
  rect(235, 66, 3, 1, ink)
  rect(243, 63, 2, 2, gold)
  rect(243, 66, 1, 2, amber)
  edge(mid, 238, 70, 237, 72, 242, 74, 246, 72)
  edge(gold, 225, 71, 235, 71, 239, 69)
  edge(cool, 246, 62, 248, 60, 251, 59)
  // Flores en el cabello.
  oval(246, 58, 2, 2, mid)
  rect(246, 57, 1, 2, gold)
  rect(243, 58, 2, 1, amber)
  rect(247, 55, 2, 1, amber)
  // Vela en alto.
  rect(289, 51, 6, 6, ink)
  rect(289, 51, 4, 2, amber)
  rect(290, 53, 2, 2, mid)
  rect(291, 44, 3, 7, mid)
  rect(291, 44, 1, 7, gold)
}

function flags(ctx, t) {
  const { rect } = brush(ctx)
  for (const [x, side] of [
    [405, -1],
    [458, -1],
    [15, 1],
  ]) {
    for (let i = 0; i <= 28; i++) {
      const phase = 3 * t - i * 0.38 + x
      const y = 63 + sin(phase) * i * 0.14 + i * 0.24
      const u = x + side * (i + 1)
      const col = x === 458
      rect(u, y, 1, col ? 10 : 9, col ? '#ffcd42' : '#37b983')
      rect(u, y + (col ? 10 : 9), 1, col ? 5 : 11, col ? '#314ba2' : '#ffe6ce')
      if (col) rect(u, y + 15, 1, 5, '#f03f54')
      if (cos(phase) < -0.2) rect(u, y, 1, 20, '#28154854')
    }
  }
}

function foreground(ctx) {
  const { rect, oval } = brush(ctx)
  const r = seed(999)
  const palette = ['#211436', '#3c214a', '#73345d', '#b83b62', '#ed5668', '#ffc577']
  for (const d of [-1, 1]) {
    for (let i = 0; i < 92; i++) {
      const x = r(0, 105)
      const y = 270 + x * 0.5 - r(0, 64)
      const u = d === 1 ? x : 479 - x
      const a = r(-1, 1)
      const h = r(9, 37)
      for (let k = 0; k < h; k++) {
        const v = u + a * k
        const w = sin((k / h) * 3.14) * h * 0.27
        rect(v - w * 0.63, y - k, w * 1.35, 1, palette[i % 2])
        rect(v, y - k, w * 0.67, 1, palette[0])
      }
      if (i % 3 === 0) {
        for (let j = 0; j < 17; j++) {
          const m = u + r(-7, 7),
            n = y + r(-7, 7)
          oval(m, n, r(1, 3), 2, palette[2 + floor(r(0, 3))])
          rect(m, n, 2, 1, j % 4 ? palette[3] : palette[5])
        }
      }
    }
  }
}

let layers
export function fandango(ctx, t) {
  if (!layers) {
    layers = {
      sky: layer(sunset),
      clouds: layer(clouds, cloudWidth),
      plaza: layer(plaza),
      statue: layer(statue),
      foliage: layer(foreground),
    }
  }
  ctx.drawImage(layers.sky, 0, 0)
  const x = round((t * 0.83) % cloudWidth)
  ctx.drawImage(layers.clouds, -x, 0)
  ctx.drawImage(layers.clouds, cloudWidth - x, 0)
  const { rect, line } = brush(ctx)
  for (let i = 0; i < 8; i++) {
    const x = ((80 + t * 9 + i * 8) % 550) - 35
    const y = 61 - abs(3 - i) * 3 + sin(t * 0.9 + i) * 3
    const flap = round(1.4 * sin(t * 4 + i * 3))
    line(x - 2, y + flap, x, y, '#452042')
    line(x, y, x + 2, y + flap, '#452042')
  }
  ctx.drawImage(layers.plaza, 0, 0)
  flags(ctx, t)
  ctx.drawImage(layers.statue, 0, 17)
  ctx.drawImage(layers.foliage, 0, 0)
  const h = 5 + round(1.2 * sin(t * 14) + sin(t * 7))
  ctx.save()
  ctx.translate(0, 17)
  halo(ctx, 292, 42, 12 + h, '#ffa435bc')
  rect(290, 40, 5, 4, '#ff872f')
  rect(291, 44 - h, 3, h, '#ffcc45')
  line(292, 42, 292 + sin(t * 9), 42 - h, '#fff898')
  rect(291, 41, 3, 3, '#fffdd9')
  ctx.restore()
  for (let i = 0; i < 52; i++) {
    const u = (i * 103 + t * 3 + sin(i + t) * 6) % 480
    const v = 254 - ((i * 41 + t * (2 + (i % 5))) % 131)
    const shine = sin(t * 1.6 + i)
    if (shine > 0) {
      if (shine > 0.7) halo(ctx, round(u), round(v), 5, '#ff9f2ea6')
      rect(u, v, shine > 0.95 ? 2 : 1, 1, shine > 0.7 ? '#ffffa0' : '#ff9259')
    }
  }
}
