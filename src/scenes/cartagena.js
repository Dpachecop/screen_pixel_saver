// Cartagena de Indias, desde los tejados del centro histórico.
const WIDTH = 480
const HEIGHT = 270
const SUN = 198
const HORIZON = 146
const SKY_PERIOD = 900

function layer(width = WIDTH) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = HEIGHT
  return canvas
}

// Redondeamos también el contorno de las elipses para evitar bordes borrosos.
function brush(ctx, seed = 653) {
  function rand(n) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return Math.floor((seed / 4294967296) * n)
  }

  let current
  function box(x, y, w, h, color) {
    if (current !== color) {
      current = color
      ctx.fillStyle = color
    }
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
  }

  function oval(x, y, rx, ry, c) {
    for (let i = -ry; i <= ry; i++) {
      const span = Math.round(rx * Math.sqrt(1 - (i / ry) ** 2))
      box(x - span, y + i, span * 2 + 1, 1, c)
    }
  }

  function line(x, y, u, v, c, size = 1) {
    if (Math.round(y) === Math.round(v)) {
      box(Math.min(x, u), y, Math.abs(Math.round(u) - Math.round(x)) + size, size, c)
      return
    }
    const length = Math.ceil(Math.max(1, Math.abs(u - x), Math.abs(v - y)))
    for (let i = 0; i <= length; i++) {
      box(x + ((u - x) * i) / length, y + ((v - y) * i) / length, size, size, c)
    }
  }
  return { box, line, oval, rand }
}

function sunset(ctx) {
  const { box, rand, oval, line } = brush(ctx)
  const sky = ctx.createLinearGradient(0, 0, 0, HORIZON)
  sky.addColorStop(0, '#1577ac')
  sky.addColorStop(0.35, '#55c7d0')
  sky.addColorStop(0.64, '#ffb676')
  sky.addColorStop(0.76, '#ffdc76')
  sky.addColorStop(1, '#ff7865')
  box(0, 0, WIDTH, HORIZON, sky)
  for (let i = 0; i < 350; i++) {
    box(rand(WIDTH), rand(HORIZON), rand(34), 1, '#fff7be12')
  }
  const glow = ctx.createRadialGradient(SUN, 108, 23, SUN, 108, 88)
  glow.addColorStop(0, '#ffe76c')
  glow.addColorStop(1, '#ff945900')
  box(SUN - 90, 19, 180, HORIZON - 19, glow)
  oval(SUN, 108, 28, 28, '#fffab2')
  for (const y of [115, 120, 129, 132]) {
    box(SUN - 29 - rand(9), y, 49 + rand(29), 1, '#ffb866')
  }

  const sea = ctx.createLinearGradient(0, HORIZON, 0, 175)
  sea.addColorStop(0, '#c16b8c')
  sea.addColorStop(1, '#483f73')
  box(0, HORIZON, WIDTH, HEIGHT - HORIZON, sea)
  for (let i = 0; i < 120; i++) {
    box(rand(WIDTH), HORIZON + rand(22), 2 + rand(18), 1, '#feb79489')
  }
  for (let x = 0; x < WIDTH; x++) {
    const coast = 5 + Math.cos(x * 0.036) * 4 + Math.cos(x * 0.091) * 2 + rand(3)
    if (Math.abs(x - SUN) > 48) {
      box(x, HORIZON - coast, 1, coast + 2, '#ab5775')
    }
  }
  for (const [x, y, h] of [
    [117, 155, 17],
    [243, 152, 12],
    [163, 158, 9],
  ]) {
    box(x - 6, y, 13, 1, '#663b66')
    box(x - 4, y + 1, 9, 1, '#633d62')
    box(x, y - h, 1, h, '#633d62')
    line(x, y - h + 1, x + 5, y - 2, '#ad5770')
    line(x, y - h + 1, x - 5, y - 2, '#ffda94')
  }
}

// El sol ilumina las nubes desde abajo.
function clouds(ctx) {
  const { oval, box, rand } = brush(ctx, 724)
  const banks = [
    [78, 55, 29],
    [149, 72, 11],
    [288, 72, 15],
    [355, 46, 28],
    [421, 70, 28],
    [544, 61, 18],
    [642, 39, 24],
    [736, 67, 32],
    [824, 62, 16],
  ]
  for (const [x, y, r] of banks) {
    const puffs = []
    for (let i = 0; i < 30; i++) {
      const dx = rand(113) - 56
      const height = Math.floor(r * (1 - Math.abs(dx) / 60) * (0.48 + rand(52) * 0.01)) + 2
      const radius = Math.ceil(height * 0.8)
      puffs.push([x + dx, y - radius + rand(4), 5 + rand(18), radius])
    }
    const colors = ['#fff6af', '#ffbf68', '#ff8e5e', '#ea6472', '#ad678e']
    colors.forEach((color, pass) => {
      for (const [cx, cy, w, h] of puffs) {
        const radius = h - Math.round(pass ** 2 * 0.8)
        if (radius > 0) {
          const shift = (cx < SUN ? -1 : 1) * pass
          oval(cx + shift, cy - (h - radius) + rand(5) - 2, w - pass, radius, color)
        }
      }
    })
    for (let i = 0; i < 35; i++) {
      const dx = rand(131) - 65
      box(x + dx - 9, y + 8 - rand(15), rand(34), 1 + rand(2), colors[rand(4)])
    }
  }
  for (let i = 0; i < 140; i++) {
    const y = 76 + rand(63)
    const x = rand(SKY_PERIOD - 64)
    const w = 2 + rand(44)
    box(x, y, w, 1, y < 105 ? '#ffdd8e99' : '#fff69582')
    if (i % 6 === 0) box(x + 9, y - 2, w * 0.7, 2, '#f7736666')
  }
}

function cathedral({ box, oval, line, rand }) {
  const hub = 288
  const ivory = '#ffefaf'
  const ochre = '#f98834'
  const rose = '#f55143'
  const purple = '#7d3351'
  const maroon = '#592448'
  const pink = '#ffb68c'
  const brick = '#c64140'

  // La cornisa rodea ambas fachadas. Solo la izquierda recibe luz directa.
  function moulding(y, radius, h) {
    const left = hub - radius
    const corner = hub + Math.floor(radius * 0.13)
    const right = hub + radius
    for (let x = left; x <= right; x++) {
      const lit = x < corner
      const top = y + Math.floor(Math.abs(x - corner) / 9)
      box(x, top, 1, h + 2, lit ? brick : maroon)
      box(x, top, 1, h, lit ? ivory : pink)
      box(x, top + 1, 1, 1, lit ? '#f3aa51' : '#a04457')
    }
    box(left - 1, y + Math.floor((corner - left) / 9), 2, h, '#fffbd4')
  }

  function arch(x, y, radius, height, lit) {
    function opening(r, h, c) {
      oval(x, y, r, r, c)
      box(x - r, y, r * 2 + 1, h, c)
    }
    opening(radius + 3, height + 1, lit ? brick : purple)
    opening(radius + 2, height, lit ? ivory : pink)
    opening(radius, height, lit ? purple : '#632347')
    opening(radius - 1, height, '#3c2043')
    box(x - radius - 4, y, 4, 2, lit ? ivory : pink)
    box(x + radius + 1, y, 4, 2, lit ? ivory : pink)
    box(x - 1, y - radius - 3, 3, 4, lit ? '#fffbd9' : '#ffcc99')
    box(x + radius - 1, y + 2, 1, height - 2, lit ? ochre : brick)
    // Campana, yugo y badajo.
    box(x - radius, y, radius * 2, 1, '#873446')
    box(x, y, 1, 4, '#ad5651')
    oval(x, y + 5, 2, 3, '#b75341')
    box(x - 3, y + 7, 7, 1, lit ? ochre : '#8f404e')
    box(x, y + 8, 1, 1, ivory)
  }

  function pillar(x, y, h, lit) {
    box(x - 3, y, 7, h, lit ? brick : purple)
    box(x - 2, y, 4, h, lit ? ivory : '#ff9677')
    box(x - 1, y, 1, h, lit ? '#ffb762' : '#c25a58')
    for (const offset of [0, 3, h - 4, h - 2]) {
      box(x - 3, y + offset, 7, 2, lit ? ivory : pink)
    }
  }

  function tier(y, r, h, color) {
    box(hub - r, y, r * 2, h + 6, color)
    box(hub + 5, y, r - 5, h + 6, brick)
    for (let i = 0; i < 90; i++) {
      box(hub - r + rand(2 * r - 3), y + rand(h), rand(4), 1, '#992c433b')
    }
    pillar(hub - r + 3, y + 3, h + 1, true)
    pillar(hub + 3, y + 2, h, true)
    pillar(hub + 8, y + 2, h, false)
    pillar(hub + r - 3, y + 3, h + 1, false)
    moulding(y - 2, r + 3, 4)
    moulding(y + h, r + 2, 4)
  }

  tier(180, 39, 63, '#ffbe39')
  arch(hub - 16, 211, 11, 21, true)
  arch(hub + 22, 211, 8, 21, false)
  tier(121, 38, 52, '#ffae30')
  arch(hub - 16, 144, 10, 24, true)
  arch(hub + 21, 144, 7, 24, false)
  tier(77, 31, 39, rose)
  arch(hub - 12, 95, 7, 17, true)
  arch(hub + 18, 95, 5, 17, false)
  for (const [y, r] of [
    [68, 30],
    [112, 37],
    [171, 39],
  ]) {
    for (let dx = -r; dx <= r; dx += 4) {
      const y0 = y + Math.floor(Math.abs(dx - 4) / 9)
      const c = dx < 6 ? ivory : pink
      box(hub + dx, y0, 2, 7, c)
      box(hub + dx - 1, y0 + 3, 4, 2, c)
      box(hub + dx, y0, 4, 1, c)
    }
  }

  // Cúpula acanalada y linterna.
  for (let i = 0; i <= 27; i++) {
    const dx = Math.round(24 * Math.sqrt(1 - ((27 - i) / 28) ** 2))
    const y = 42 + i
    box(hub - dx, y, dx * 2, 1, brick)
    box(hub - dx, y, dx + 3, 1, rose)
    box(hub - dx + 2, y, 3, 1, ochre)
    for (const index of [-1, -0.6, 0.14, 0.78, 1]) {
      box(hub + index * dx - 1, y, 3, 1, index <= 0.2 ? ivory : pink)
    }
  }
  for (const x of [hub - 30, hub + 3, hub + 29]) {
    const y = x === hub + 3 ? 66 : 69
    box(x - 2, y - 3, 5, 9, x > hub ? pink : ivory)
    oval(x, y - 6, 2, 3, ivory)
    box(x, y - 12, 1, 5, brick)
  }
  moulding(68, 26, 2)
  box(hub - 6, 31, 13, 11, rose)
  box(hub - 6, 31, 3, 11, ivory)
  box(hub + 2, 31, 2, 11, ivory)
  box(hub - 2, 35, 3, 7, maroon)
  moulding(40, 8, 3)
  for (let i = 0; i < 7; i++) {
    box(hub - i, 23 + i, i * 2 + 1, 1, purple)
    box(hub - i, 23 + i, i, 1, rose)
    box(hub - i, 23 + i, 1, 1, ivory)
  }
  moulding(29, 7, 2)
  line(hub, 12, hub, 24, maroon, 2)
  line(hub - 4, 16, hub + 5, 16, maroon, 2)
  box(hub - 1, 22, 4, 2, ivory)
}

// Los tejados y balcones se pintan desde el fondo hacia el primer plano.
function skyline({ box, rand }) {
  for (let row = 0; row < 3; row++) {
    let x = -5
    while (x < WIDTH) {
      const w = 5 + rand(14) + row * 3
      const y = 168 + row * 8 - rand(10) - Math.round(Math.abs(SUN - x) / 16)
      box(x, y, w, 23, ['#a9516c', '#873960', '#702f55'][row])
      box(x, y, w * 0.37, 23, ['#f28c70', '#ea7162', '#ed7254'][row])
      box(x, y - 2, w, 2, '#b13f52')
      box(x, y - 2, w * 0.73, 1, '#ffbb7e')
      for (let i = 0; i < w; i += 4) {
        box(x + i, y + 3, 2, 3, '#692d54')
      }
      x += w
    }
  }
}

function rooftops({ box, line, rand }) {
  function house(x, y, w, h, light, shade, shutter, tiled = true) {
    const teal = '#16344d'
    const red = '#a42f45'
    const corner = x + Math.floor(w * 0.74)
    box(x, y, w, HEIGHT - y, shade)
    box(x, y, corner - x, HEIGHT - y, light)

    for (let i = 0; i < w; i++) {
      box(x + rand(w - 3), y + rand(56), 2, 1, '#65204738')
    }
    for (let u = x + 5; u < x + w - 10; u += 15) {
      const v = y + 6
      const ivory = u >= corner ? '#e07565' : '#ffeb99'
      box(u - 1, v - 2, 11, 18, ivory)
      box(u, v, 9, 14, teal)
      box(u + 1, v, 3, 14, shutter)
      box(u + 6, v, 2, 14, shutter)
      for (let i = 1; i < 14; i += 3) box(u, v + i, 9, 1, teal)
      box(u - 3, v + 14, 14, 3, '#602347')
      box(u - 2, v + 17, 12, 2, '#9a3045')
      box(u - 2, v + 8, 13, 1, '#391e3e')
      for (let i = -2; i <= 10; i += 3) box(u + i, v + 8, 1, 6, '#391e3e')
    }

    box(x - 2, y, w + 4, 3, '#78233c')
    box(x - 2, y + 2, w + 4, 1, '#ff994e')
    if (tiled) {
      for (let i = h; i >= 0; i--) {
        const indent = Math.floor(i * 0.73)
        box(x + indent - 3, y - i, w - 2 * indent + 7, 1, red)
        for (let j = -1; j < w - 2 * indent; j += 4) {
          const center = x + j + indent
          if (i % 4 !== 0) box(center, y - i, 3, 1, rand(2) ? '#e64d32' : '#ee6333')
          box(center, y - i, 1, 1, rand(3) ? '#ff8c40' : '#fdba6b')
        }
      }
      line(x - 3, y, x + h * 0.73 - 2, y - h, '#ffb866', 2)
      box(x + h * 0.73 - 3, y - h, w - h * 1.46 + 6, 2, '#ffb252')
    } else {
      box(x - 2, y - 4, w + 4, 4, '#ffe592')
      for (let i = x; i < x + w; i += 4) box(i, y - 10, 2, 6, '#ffdf82')
      box(x, y - 10, w, 2, '#ffde88')
    }
  }
  house(90, 187, 57, 11, '#ffc956', '#c85847', '#217870')
  house(158, 202, 91, 20, '#ffdf8e', '#c55e50', '#189085')
  house(301, 195, 116, 19, '#ffad3c', '#ad4345', '#197772')
  house(377, 189, 80, 19, '#ff8554', '#a84865', '#388c79')
  house(30, 195, 74, 12, '#ff7757', '#853d50', '#388c79', false)
  house(58, 218, 111, 18, '#40c5ac', '#117689', '#f4854a')
  house(220, 234, 98, 16, '#ff9870', '#974352', '#169281', false)
  house(302, 238, 87, 24, '#14a899', '#115877', '#f16e47')
  house(114, 253, 119, 23, '#ffd762', '#b95046', '#008584')
  house(3, 263, 115, 36, '#ff956e', '#823954', '#1a4c58')
  house(192, 277, 150, 23, '#ffc168', '#a74341', '#097765')
}

function palm({ box, line, rand }, x, y, scale, slant, dark, mid, lit) {
  for (let i = 0; i < HEIGHT - y; i++) {
    const u = x + scale * 8 * Math.sin(i / (scale * 50)) + slant * i
    const w = Math.round((10 + i * 0.02) * scale)
    box(u - w / 2, y + i, w, 1, dark)
    box(u + w / 2 - 3 * scale, y + i, 2 * scale, 1, i % 7 < 2 ? dark : mid)
    if (i % 7 < 2) box(u - w / 2 - 1, y + i, w + 1, 1, dark)
  }
  for (const [dx, dy, lift] of [
    [-86, -12, 32],
    [61, -49, 29],
    [114, -5, 23],
    [-46, -50, 40],
    [-109, 26, 31],
    [92, 46, 25],
    [-57, 70, 19],
    [48, 71, 11],
    [5, 60, 7],
  ]) {
    for (let i = 0; i < 66; i++) {
      const f = i / 65
      const u = x + dx * f * scale
      const v = y + scale * (dy * f - Math.sin(f * Math.PI) * lift)
      const length = (8 + Math.sin(Math.PI * f) * 20 + rand(8)) * (1 - f * 0.6)
      const bend = (f - 0.32) * 30 * Math.sign(dx)
      if (rand(8) !== 0) {
        const c = i % 5 === 0 ? mid : dark
        line(u, v, u + (bend + rand(10) - 5) * scale, v + length * scale, c, Math.ceil(1.3 * scale))
      }
      box(u, v, 3 * scale, 4 * scale, dark)
      if (i % 9 !== 1) box(u, v, 2 * scale, 1, i % 6 < 2 ? lit : mid)
    }
  }
}

function bougainvillea({ oval, rand, box }, x, y, r) {
  const leaves = ['#191d42', '#183152', '#145066', '#1c6c6e', '#3c977a']
  const blooms = ['#791c56', '#bf1a58', '#fb2867', '#ff4973', '#ff9673']
  for (let i = 0; i < r * 2; i++) {
    const dx = rand(r * 2) - r
    const dy = rand(r * 2) - r
    if (dx * dx + dy * dy > r * r) continue
    const u = x + dx
    const v = y + dy
    const palette = rand(5) < 3 ? leaves : blooms
    oval(u, v, 11, 10, palette[0])
    for (let j = 0; j < 70; j++) {
      const a = rand(21) - 10
      const b = rand(19) - 11
      if (a * a + b * b > 116) continue
      const color = palette[Math.min(4, rand(3) + (b < -3 ? 1 : 0) + (b < -7 ? 1 : 0))]
      box(u + a, v + b, 1 + rand(5), 1 + rand(3), color)
      if (palette === blooms && rand(23) === 0) box(u + a, v + b, 1, 1, '#ffcb6e')
    }
  }
}

function paintCity(ctx) {
  const art = brush(ctx)
  skyline(art)
  palm(art, 135, 149, 0.32, -0.22, '#67305a', '#964664', '#e9725a')
  palm(art, 396, 133, 0.41, 0.12, '#4f3459', '#943952', '#e9725a')
  cathedral(art)
  rooftops(art)
  palm(art, 34, 64, 1.02, -0.26, '#192345', '#155063', '#4a8080')
  palm(art, 462, 73, 0.85, 0.18, '#1b244a', '#205369', '#9d6465')
  for (const [x, y, radius] of [
    [481, 173, 36],
    [453, 212, 46],
    [411, 258, 49],
    [461, 264, 42],
    [330, 280, 30],
    [36, 246, 57],
    [92, 265, 29],
  ]) {
    bougainvillea(art, x, y, radius)
  }
}

// El viento inclina los banderines de uno en uno.
function pennants({ line, box }, t) {
  const colors = ['#ff5a45', '#ffd34d', '#1cbbc1', '#ff4084', '#ffdf78']
  function point(i) {
    const f = i / 19
    const sag = 50 + 1.5 * Math.sin(t * 1.8 + f * 5)
    return [i * 26, 171 + 9 * f + Math.sin(f * Math.PI) * sag]
  }
  for (let i = 0; i < 19; i++) {
    const [x, y] = point(i)
    const [u, v] = point(i + 1)
    line(x, y, u, v, '#332043')
    const shift = Math.sin(t * 3 - i * 0.84)
    const h = Math.round(17 + shift * 2)
    for (let j = h; j > 0; j--) {
      const a = j / h
      const center = x + 13 + a * (2 + shift * 3)
      const radius = Math.floor((1 - a) * 8)
      const slope = (v - y) / 26
      const top = (y + v) / 2 + j
      line(
        center - radius,
        top - radius * slope,
        center + radius,
        top + radius * slope,
        colors[i % 5],
        2,
      )
      box(center - radius, top - radius * slope, 2, 1, '#fffcaa88')
    }
  }
}

function birds({ line }, t) {
  for (let i = 0; i < 8; i++) {
    const f = (t * 11 + i * 19 + 114) % 560
    const x = f - 40
    const y = 57 + 11 * Math.sin(f / 59) + ((i * 13) % 27)
    const spread = 3 + (i % 3)
    const beat = Math.sin(t * 5 + i * 3) * 2.8
    for (const dir of [-1, 1]) {
      line(x, y, x + dir * spread * 0.6, y - 1 - beat, '#572443')
      line(x + dir * spread * 0.6, y - 1 - beat, x + dir * spread, y - beat, '#572443')
    }
  }
}

function petals({ box, rand }, t) {
  for (let i = 0; i < 17; i++) {
    const fall = (rand(195) + t * (10 + rand(8))) % 195
    const x = 490 - fall * (2 + rand(3)) + 9 * Math.cos(t + i)
    const y = 122 + rand(63) + fall + 6 * Math.sin(t * 2 + i)
    const w = Math.round(3 + 1.5 * Math.sin(i * 4 + t * 3))
    box(x, y, w, 2, '#fc3673')
    box(x + w - 1, y - 1, 2, 1, '#ff96a0')
  }
}

let layers
function paintLayers() {
  const sky = layer()
  const cloudBank = layer(SKY_PERIOD)
  const city = layer()
  sunset(sky.getContext('2d'))
  clouds(cloudBank.getContext('2d'))
  paintCity(city.getContext('2d'))
  return { sky, cloudBank, city }
}

export function cartagena(ctx, t) {
  layers ??= paintLayers()
  const art = brush(ctx)
  const offset = Math.floor(t * 2.5) % SKY_PERIOD
  ctx.drawImage(layers.sky, 0, 0)
  ctx.drawImage(layers.cloudBank, -offset, 0)
  if (offset > SKY_PERIOD - WIDTH) ctx.drawImage(layers.cloudBank, SKY_PERIOD - offset, 0)
  for (let i = 0; i < 42; i++) {
    const wave = Math.sin(t * 3 + i * 43)
    const x = SUN + art.rand(48) - 24 + wave * 3
    const y = HORIZON + art.rand(22)
    art.box(x, y, Math.floor(6 + wave * 5), 1, i % 2 ? '#ffcd78' : '#ffed99')
  }
  birds(art, t)
  ctx.drawImage(layers.city, 0, 0)
  pennants(art, t)
  petals(art, t)
}
