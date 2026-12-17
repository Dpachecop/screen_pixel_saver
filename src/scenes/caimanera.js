import { brush, layer, seed } from './pixel.js'

const { sin, cos, floor, round, abs, PI } = Math
const horizon = 151
const ink = '#090e29'
const moonX = 253
let scenery

function moonlight(ctx) {
  const rand = seed(120)
  const { gradient, rect, oval } = brush(ctx)
  gradient(0, horizon, ['#080d3e', '#242a74', '#416bd5', '#62bddf', '#ffcb9f'])
  const halo = ctx.createRadialGradient(moonX, 105, 17, moonX, 105, 77)
  halo.addColorStop(0, '#fff6cdad')
  halo.addColorStop(0.4, '#b6edfa4d')
  halo.addColorStop(1, '#69c6ec00')
  rect(180, 24, 175, horizon - 24, halo)
  for (let i = 0; i < 186; i++) {
    const x = rand(140, 340),
      y = rand(12, 121)
    if (i % 24 === 2) {
      rect(x - 1, y, 3, 1, '#96d9ff')
      rect(x, y - 1, 1, 3, '#96d9ff')
    }
    rect(x, y, 1, 1, i % 4 ? '#bcdfffbc' : '#fffcca')
  }
  oval(moonX, 105, 17, 17, '#fff8d4')
  oval(moonX + 4, 103, 4, 3, '#ffedba')
  oval(moonX + 8, 98, 2, 2, '#ffedba')
  oval(moonX - 10, 112, 3, 2, '#ffedba')
  for (let i = 0; i < 85; i++) {
    const x = rand(130, 319),
      y = rand(92, 142)
    if (y < 114 && abs(x - moonX) < 31) continue
    rect(x, y, rand(3, 21), 1, y > 117 ? '#fee0c9a8' : '#dbcdff67')
  }
  for (let band = 0; band <= 2; band++) {
    const color = ['#648ad0', '#376cae', '#164d8c'][band]
    let wobble = 0
    for (let x = 84; x < 394; x++) {
      wobble = wobble * 0.72 + rand(-1.1, 1.1)
      const y = round(130 + band * 7 + 4 * sin(x / 22 + band * 9) + 2 * sin(x / 7) + wobble)
      rect(x, y, 1, horizon - y, color)
    }
  }
  rect(90, 148, 300, 3, '#23478a')
  for (let i = 0; i < 48; i++) {
    const x = rand(170, 302)
    rect(x, rand(145, 149), rand(1, 2), 1, '#ffd39b')
  }
}

// El contorno de cada rama cambia de grosor a lo largo de la curva.
function limb(ctx, coords, width, end, color) {
  const { rect } = brush(ctx)
  const [x0, y0, x1, y1, x2, y2, x3, y3] = coords
  const steps = Math.ceil((abs(x3 - x0) + abs(y3 - y0) + abs(x2 - x1) + abs(y2 - y1)) * 1.35)
  for (let i = 0; i <= steps; i++) {
    const t = i / steps,
      a = 1 - t
    const p = a * a * a,
      q = 3 * a * a * t,
      r = 3 * a * t * t,
      s = t * t * t
    const size = Math.max(1, round(width * a + end * t))
    const x = p * x0 + q * x1 + r * x2 + s * x3
    const y = p * y0 + q * y1 + r * y2 + s * y3
    rect(x - size * 0.5, y - size * 0.5, size, size, color)
  }
}

function leaves(ctx, rand, x, y, rx, ry, palette) {
  const { oval, rect } = brush(ctx)
  oval(x, y, rx * 0.9, ry * 0.82, palette[0])
  for (let i = 0; i < rx * 1.35; i++) {
    const u = rand(0, PI * 2),
      v = Math.sqrt(rand())
    const a = x + rx * cos(u) * v,
      b = y + ry * sin(u) * v
    const k = Math.min(2, Math.max(0, floor(1.1 + sin(u) * v * 1.3 + rand(-0.6, 0.6))))
    const radius = rand(2.5, 6)
    oval(a, b, radius, radius * 0.73, palette[k])
    for (let j = 0; j < 5; j++) {
      const fx = a + rand(-1, 1) * radius,
        fy = b + rand(-0.55, 1.32) * radius
      const shade = palette[rand() < 0.3 ? k + 1 : k]
      rect(fx, fy, 2, 1, shade)
      rect(fx - 1, fy + 1, 2, 1, shade)
    }
  }
}

function mangroves(ctx, rand, side, depth) {
  ctx.save()
  if (side < 0) {
    ctx.translate(480, 0)
    ctx.scale(-1, 1)
  }
  const base = [155, 168, 184, 205][depth] + (side < 0 ? 3 : 0)
  const extent = [166, 139, 113, 82][depth] + (side < 0 ? -28 : 0)
  const shades = [
    ['#19558c', '#2677a8', '#32a6be'],
    ['#112c67', '#24568e', '#35a7b9'],
    ['#0d1e4b', '#19416d', '#219392'],
    [ink, '#112445', '#175766'],
  ][depth]
  const palette = [
    ['#174d8d', '#237bab', '#3da6c1', '#7be2d1'],
    ['#103963', '#116486', '#139ba5', '#54dace'],
    ['#091f43', '#0b4561', '#0d7374', '#33b5a1'],
    ['#090f29', '#102343', '#144455', '#1f856d'],
  ][depth]
  const lean = depth === 3 ? 28 : 10
  const thick = [3, 7, 12, 27][depth]
  const top = [80, 61, 42, 10][depth]
  if (depth === 0) {
    const { rect } = brush(ctx)
    rect(0, 12, 96, base - 12, shades[0])
  }
  const trees = []
  for (let i = 0; i < (depth === 3 ? 3 : 4); i++) {
    const x = extent - i * (depth === 3 ? 40 : 24) + rand(-8, 7)
    const y = base - (base - top) * rand(0.35, 0.49)
    const upper = x + rand(-38, 4)
    const lateral = extent + rand(5, 35)
    trees.push([x, y, upper, lateral])
    limb(ctx, [x, y + 13, x - 11, y - 19, x + 10, top + 28, upper, top], thick, thick * 0.54, shades[0])
    limb(
      ctx,
      [x - 4, y - 8, x + lean, y - 26, x + 14, top + 12, lateral, top],
      thick * 0.36,
      1,
      shades[0],
    )
    for (let n = 0; n < 4 + depth * 2; n++) {
      const dz = rand(0, 15)
      const end = x + rand(-21 - thick, 23 + thick)
      const finish = base + rand(-4, 4)
      const curve = [
        x + rand(-thick * 0.4, thick * 0.4),
        y + dz,
        x + (end - x) * 0.22,
        y + 31,
        end + rand(-11, 12),
        y + 22,
        end,
        finish,
      ]
      const width = rand(0.14, 0.4) * thick + 1
      limb(ctx, curve, width, width * 0.4, shades[0])
      if (n % 3 === 0)
        limb(
          ctx,
          curve.map((v, j) => v + (j % 2 ? 0 : width * 0.32)),
          width * 0.16,
          1,
          shades[1],
        )
      if (depth > 0) {
        const branchX = curve[4] * 0.4 + end * 0.3 + x * 0.3
        limb(
          ctx,
          [branchX, y + 24, branchX, y + 36, end + 12, finish - 24, end + 18, finish],
          width * 0.5,
          1,
          shades[0],
        )
      }
    }
    if (depth > 1) {
      limb(
        ctx,
        [x + thick * 0.31, y + 10, x - 7, y - 15, x + 19, top + 27, upper + 3, top],
        thick * 0.17,
        1,
        shades[1],
      )
      limb(
        ctx,
        [x + thick * 0.44, y + 6, x + 1, y - 11, x + 23, top + 24, upper + 4, top],
        thick * 0.06,
        1,
        shades[2],
      )
    }
  }
  for (let i = 0; i < 18; i++) {
    const x = rand(35, extent + 21)
    const length = rand(3, 44)
    limb(ctx, [x, top, x + 7, top + 21, x - 4, top + 13, x + 3, top + length + 8], 1, 1, palette[1])
  }
  if (depth === 3) {
    for (const [x, y] of trees) {
      for (let j = 0; j < 5; j++) {
        const end = x + 23 + j * 7
        const start = y + 5 + j * 3
        const curve = [x, start, x + 3, start + 23, end - 8, base - 44, end, base - 4]
        limb(ctx, curve, 6, 2, ink)
        limb(
          ctx,
          curve.map((v, i) => v + (i % 2 ? 0 : 2)),
          2,
          1,
          palette[2],
        )
      }
    }
  }
  for (const [x, , upper, lateral] of trees) {
    leaves(ctx, rand, x, top + 10, 22, 18, palette)
    leaves(ctx, rand, lateral, top + rand(-19, 7), 26, 15, palette)
    leaves(ctx, rand, upper, top - 21, 38, 22, palette)
  }
  if (depth === 3) {
    const bow = side < 0 ? 249 : 213
    limb(ctx, [31, 114, 73, -6, 140, 80, bow, -11], 21, 2, ink)
    limb(ctx, [29, 98, 73, 3, 140, 74, bow, -10], 4, 1, palette[1])
    for (let i = 0; i < 16; i++) {
      const x = rand(38, bow)
      const y = 33 - x * 0.124
      if (rand() < 0.55) {
        const dy = rand(20, 58)
        limb(ctx, [x, y - 11, x - 12, y + 14, x + 4, y + 26, x - 2, y + dy], 2, 1, palette[0])
        for (let k = 0; k < dy / 3; k++) {
          const j = rand(1, dy)
          brush(ctx).rect(x + rand(-7, 1), y + j, 2, 3, palette[k % 3])
        }
      }
      leaves(ctx, rand, x, y, 27, 17, palette)
      leaves(ctx, rand, x + 18, y - 26, 38, 17, palette)
    }
  }
  ctx.restore()
  return base
}

function background(ctx) {
  const rand = seed(9216)
  const { gradient, rect } = brush(ctx)
  gradient(horizon, 270, ['#075ea5', '#228eba', '#12679b', '#0b265d', '#080f30'])
  const planes = [[layer(moonlight), horizon]]
  for (let depth = 0; depth < 4; depth++) {
    let plane
    const branch = layer((c) => {
      plane = mangroves(c, rand, 1, depth)
      mangroves(c, rand, -1, depth)
    })
    planes.push([branch, plane])
  }
  for (const [image, y] of planes) {
    ctx.save()
    ctx.globalAlpha = y > horizon ? 0.84 : 0.55
    ctx.translate(0, y * 2)
    ctx.scale(1, -1)
    ctx.drawImage(image, 0, 0)
    ctx.restore()
    ctx.drawImage(image, 0, 0)
  }
  const water = ctx.createLinearGradient(0, 152, 0, 270)
  water.addColorStop(0, '#13519500')
  water.addColorStop(0.6, '#09256765')
  water.addColorStop(1, '#071135cc')
  rect(0, 152, 480, 118, water)
  for (let i = 0; i < 1450; i++) {
    const x = rand(0, 480),
      y = rand(horizon, 270)
    const lit = abs(x - 240) < 55 + (y - horizon) * 1.23
    if (y < 206 && !lit) continue
    rect(x, y, rand(1, 14), 1, lit ? (i % 2 ? '#8edbfc4f' : '#17459157') : '#09528277')
  }
}

function fisherman(ctx, t) {
  const { rect, oval, line } = brush(ctx)
  const tilt = round(3 * sin(t))
  line(45, 60, 45, 82, ink, 4)
  line(50, 60, 55, 82, ink, 4)
  line(45, 59, 46 + tilt, 42, ink, 9)
  line(46, 60, 46 + tilt, 47, '#cb503c', 6)
  line(50, 58, 51 + tilt, 45, '#ffbb73', 1)
  oval(49 + tilt, 40, 4, 6, '#361e36')
  rect(52 + tilt, 39, 2, 3, '#994b40')
  oval(48 + tilt, 36, 10, 2, '#48243e')
  rect(44 + tilt, 32, 9, 4, '#bd7540')
  rect(45 + tilt, 31, 7, 1, '#ffe291')
  rect(40 + tilt, 35, 17, 1, '#ffc462')
  rect(55 + tilt, 34, 3, 1, '#ffe28a')
  const grip = 67 + sin(t) * 8
  line(grip + 3, 29, grip - 7, 97, '#101337', 2)
  line(grip + 4, 29, grip + 1, 50, '#f5aa61')
  line(47 + tilt, 48, 58, 54, '#2a1635', 3)
  line(58, 54, grip, 43, '#2a1635', 3)
  line(46 + tilt, 46, 55, 51, '#f38a4d', 3)
  line(52 + tilt, 47, grip - 1, 56, '#60263b', 3)
  line(52 + tilt, 47, 58, 50, '#ffc572', 3)
  for (let x = 1; x <= 123; x++) {
    const k = abs((x - 62) / 61)
    const y = 82 - 11 * k ** 4
    const height = 13 * (1 - k ** 8)
    rect(x, y, 1, height, '#170f2f')
    rect(x, y + 2, 1, height * 0.57, '#853143')
    rect(x, y + 1, 1, 1, '#ffa457')
    if (k < 0.87) rect(x, y + 7, 1, 1, '#cb5436')
  }
  line(grip - 5, 79, grip - 7, 97, ink, 2)
  line(grip - 4, 79, grip - 6, 93, '#d77740')
  line(107, 76, 107, 57, ink, 2)
  line(108, 57, 99, 57, ink)
  line(99, 57, 99, 61, ink)
  rect(96, 61, 7, 9, ink)
  rect(97, 62, 5, 7, '#ffaa46')
  rect(98, 63, 3, 5, '#fffee3')
}

function garza(ctx, t) {
  const { rect, line, oval } = brush(ctx)
  const x = 343,
    y = 168
  line(x - 48, y + 27, x + 41, y + 12, ink, 6)
  line(x - 47, y + 26, x + 38, y + 11, '#136f87', 2)
  line(x - 2, y, x - 7, y + 19, '#d9a450')
  line(x + 3, y, x + 7, y + 18, '#c18a57')
  oval(x, y, 9, 5, '#cde7ff')
  line(x + 2, y - 3, x + 13, y + 3, '#acc6ed', 3)
  oval(x - 1, y - 2, 7, 3, '#fffcd4')
  const drift = round(2 * sin(t * 0.85))
  limb(ctx, [x - 6, y - 2, x - 16, y - 7, x - 2, y - 17, x - 9 + drift, y - 20], 5, 3, '#fffade')
  oval(x - 10 + drift, y - 20, 4, 3, '#fffde6')
  rect(x - 12 + drift, y - 21, 1, 1, ink)
  line(x - 14 + drift, y - 20, x - 21 + drift, y - 19, '#ffad3e')
}

function prepare() {
  const random = seed(448)
  const backdrop = layer(background)
  const foreground = layer((ctx) => {
    const { oval, line, rect } = brush(ctx)
    for (let i = 0; i < 42; i++) {
      const x = i % 2 ? random(-8, 152) : random(334, 486)
      const y = random(207 + sin(x * 0.08) * 5 + Math.min(x, 480 - x) * 0.17, 278)
      const w = random(4, 21)
      oval(x, y, w, w * 0.23, '#0b1430')
      oval(x, y - 2, w, w * 0.19, '#124159')
      line(x - w * 0.52, y - 2, x + w * 0.5, y - 2, '#1c7c70')
      for (let j = 0; j < 6; j++) rect(x + random(-w, w), y + random(-5, 2), random(1, 4), 1, '#036070')
      if (i % 4 === 2) {
        oval(x, y - 3, 6, 1, '#ed788f')
        for (let j = -2; j < 3; j++) line(x, y - 3, x + j * 2, y - 9 + abs(j) * 2, '#ffc181', 2)
        rect(x - 1, y - 6, 3, 2, '#fffa9c')
      }
    }
    for (let i = 0; i < 140; i++) {
      const x = i % 2 ? random(-8, 95) : random(378, 486)
      const y = 270 - random(3, 39) + Math.min(x, 480 - x) * 0.22
      const dx = random(-10, 10)
      limb(ctx, [x, 272, x + dx, 260, x - dx, y + 8, x + dx, y], 4, 1, i % 3 ? ink : '#082f44')
    }
  })
  const canoe = layer(() => {}, 132, 100)
  const spark = layer(
    (c) => {
      const { rect } = brush(c)
      const g = c.createRadialGradient(12, 12, 0, 12, 12, 12)
      g.addColorStop(0, '#ffeb60eb')
      g.addColorStop(0.24, '#ffb32557')
      g.addColorStop(1, '#ff7d0000')
      rect(0, 0, 24, 24, g)
    },
    24,
    24,
  )
  const flies = Array.from({ length: 65 }, () => [random(12, 467), random(56, 222), random(0, 7)])
  const shimmer = Array.from({ length: 214 }, () => [random(-1, 1), random(0, 118), random(0, 6)])
  return { backdrop, canoe, spark, flies, shimmer, foreground }
}

export function caimanera(ctx, t) {
  scenery ??= prepare()
  const { backdrop, canoe, spark, flies, shimmer, foreground } = scenery
  ctx.drawImage(backdrop, 0, 0)
  const { rect } = brush(ctx)
  for (let i = 0; i < 118; i++) {
    const y = horizon + i
    const offset = round((sin(i * 2.3 + t) + cos(i * 0.43 - t * 1.2)) * (1 + i * 0.045))
    if (offset) ctx.drawImage(backdrop, 0, y, 480, 1, offset, y, 480, 1)
  }
  for (const [dx, y, p] of shimmer) {
    const light = sin(p + t * 1.67)
    const x = moonX + dx * (22 + y * 0.45) + light * 2
    rect(x, horizon + y, 2 + light * 2, 1, abs(dx) < 0.4 && y < 66 ? '#fff1acc0' : '#8aecffa0')
  }
  garza(ctx, t)
  const c = canoe.getContext('2d')
  c.clearRect(0, 0, 132, 100)
  fisherman(c, t)
  const x = round(172 + sin(t * 0.18) * 10),
    y = round(101 + sin(t * 1.46))
  for (let i = 0; i < 71; i++) {
    const offset = round(2 * sin(i * 2 + t * 2) + cos(i * 0.7 - t) * 3)
    ctx.globalAlpha = 0.7 - i * 0.009
    ctx.drawImage(canoe, 0, 94 - i, 132, 1, x + offset, y + 95 + i, 132, 1)
  }
  ctx.globalAlpha = 1
  ctx.drawImage(canoe, x, y)
  ctx.drawImage(spark, x + 75, y + 41, 48, 48)
  for (let i = 0; i < 12; i++) {
    const k = (i + t * 0.9) % 12
    rect(x + sin(i * 7) * 54 + 57, y + 95 + k, 5 + sin(k) * 4, 1, '#77deff8a')
  }
  ctx.drawImage(foreground, 0, 0)
  for (const [u, v, p] of flies) {
    const light = sin(p * 13 + t * (1 + p * 0.16))
    if (light < 0 || abs(u - 240) < 58) continue
    const a = round(u + 7 * sin(t * 0.77 + p)),
      b = round(v + 4 * cos(t * 1.1 - p))
    ctx.globalAlpha = light
    const radius = round(p + 3)
    ctx.drawImage(spark, a - radius, b - radius, radius * 2, radius * 2)
    rect(a, b, 1, 1, '#fff8b5')
  }
  ctx.globalAlpha = 1
}
