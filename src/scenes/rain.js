// Lluvia de neón. La ciudad y el interior se pintan una vez, en planos distintos.
const W = 480
const H = 270
const ink = '#17112e'
const plum = '#41245c'
const light = '#ffdd94'

function layer() {
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  return canvas.getContext('2d')
}

function brushes(ctx) {
  const rect = (x, y, w, h, color) => {
    ctx.fillStyle = color
    ctx.fillRect(Math.round(x), Math.round(y), w, h)
  }
  const line = (x, y, u, v, color, d = 1) => {
    const n = Math.max(1, Math.abs(u - x), Math.abs(v - y))
    for (let i = 0; i <= n; i++) {
      rect(x + ((u - x) * i) / n, y + ((v - y) * i) / n, d, d, color)
    }
  }
  const oval = (x, y, a, b, color) => {
    for (let i = -b; i <= b; i++) {
      const r = Math.round(a * Math.sqrt(1 - (i * i) / (b * b)))
      rect(x - r, y + i, 2 * r + 1, 1, color)
    }
  }
  const polygon = (points, color) => {
    const ys = points.map(([, y]) => y)
    const bottom = Math.max(...ys)
    for (let row = Math.ceil(Math.min(...ys)); row < bottom; row++) {
      const xs = []
      points.forEach(([x, y], i) => {
        const [u, v] = points[(i + 1) % points.length]
        if (y <= row !== v <= row) xs.push(Math.round(x + ((u - x) * (row - y)) / (v - y)))
      })
      xs.sort((a, b) => a - b)
      for (let i = 0; i < xs.length; i += 2) rect(xs[i], row, xs[i + 1] - xs[i] + 1, 1, color)
    }
  }
  // Trapezoid defined by the left and right ends of two horizontal edges.
  const trap = (a, b, y, c, d, v, color) => {
    for (let i = 0; i <= v - y; i++) {
      const k = i / (v - y)
      const x = Math.round(a + (c - a) * k)
      rect(x, y + i, Math.round(b + (d - b) * k) - x, 1, color)
    }
  }
  const glow = (x, y, r, color) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, color)
    g.addColorStop(1, color.slice(0, 7) + '00')
    rect(x - r, y - r, r * 2, r * 2, g)
  }
  const gradient = (y, h, colors) => {
    const g = ctx.createLinearGradient(0, y, 0, y + h)
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
    return g
  }
  return { rect, line, oval, trap, glow, gradient, polygon }
}

function skyline(ctx, rand, lights) {
  const { rect, line, glow, gradient } = brushes(ctx)
  rect(0, 0, W, 184, gradient(0, 140, ['#182d71', '#1464ac', '#2ad4e2', '#98f9ed', '#ffb4c8']))
  for (let i = 0; i < 160; i++) {
    rect(rand(W), 28 + rand(100), 8 + rand(60), 1 + rand(3), '#2474bd1a')
  }
  for (let i = 0; i < 2; i++) {
    const color = ['#429fcb', '#366cb0'][i]
    for (let x = 0; x < W;) {
      const w = 6 + rand(18)
      const y = 66 + i * 24 + rand(45)
      rect(x, y, w, 100, color)
      rect(x + 2, y - rand(7), w - 6, 10, color)
      rect(x + 5, y - rand(19), 1, 19, color)
      for (let j = y + 3; j < 156; j += 4) {
        rect(x + rand(w - 3), j, 2 + rand(3), 1, '#93fafd88')
      }
      x += w + rand(4)
    }
    rect(0, 0, W, 180, gradient(60, 88, ['#83f6ed00', '#8bf1f77a']))
  }

  const tower = (x, y, w, side, accent) => {
    const edge = x + w - side
    rect(x + 3, y - 5, w - 8, 6, '#233575')
    rect(x + 6, y - 8, 7, 3, '#232b68')
    rect(x + 8, y - 25, 1, 21, '#272660')
    rect(x + 5, y - 17, 7, 1, '#404493')
    rect(x + 8, y - 25, 1, 2, '#ff788b')
    lights.push([x + 8, y - 25])
    rect(x, y, w, 178 - y, gradient(y, 124, ['#202663', '#364caa']))
    rect(edge, y, side, 178 - y, '#191a50')
    rect(x, y + 1, w, 1, '#557de2')
    rect(x + 1, y + 3, w - side - 2, 2, accent)
    rect(edge, y, 1, 178 - y, '#463578')
    for (let j = y + 8; j < 176; j += 6) {
      rect(x, j + 3, w - side, 1, '#141b4f75')
      for (let i = x + 2; i + 2 < x + w; i += 5) {
        const color = [accent, '#ff95bd', '#ffd595', '#61e9f9'][rand(4)]
        rect(i, j, 3, 3, i < edge ? '#344389' : '#31296b')
        if (rand(3) === 0) {
          rect(i, j, 3, 2, color)
          if (rand(3) === 0) lights.push([i, j])
          glow(i + 1, j, 7, color + '4f')
        }
      }
    }
    if (w > 28) {
      rect(edge - 6, y + 10, 9, 34, '#14143e')
      rect(edge - 5, y + 11, 7, 32, accent)
      rect(edge - 4, y + 12, 5, 30, '#33235a')
      for (let j = y + 14; j < y + 41; j += 6) {
        rect(edge - 3, j, 3, 4, accent)
        rect(edge - 3 + rand(2), j + 1, 2, 1, '#4e2663')
      }
      glow(edge - 2, y + 24, 32, accent + '59')
    }
  }
  const pink = '#ff579f'
  const aqua = '#41faff'
  tower(18, 52, 37, 10, pink)
  tower(64, 75, 43, 12, aqua)
  tower(155, 66, 28, 7, aqua)
  tower(175, 84, 33, 11, pink)
  tower(285, 93, 27, 7, pink)
  tower(319, 49, 38, 11, pink)
  tower(374, 76, 28, 8, aqua)
  tower(410, 42, 37, 12, aqua)
  for (let x = 0; x < W; x += 28 + rand(11)) {
    tower(x, 118 + rand(30), 23 + rand(15), 8, rand(2) ? pink : aqua)
  }
  rect(0, 70, W, 105, gradient(76, 98, ['#085ea300', '#5c86f42f', '#c558cd92']))
  for (const x of [40, 69, 195, 207, 369, 405]) {
    line(x, 0, x - 47, 170, '#e1ffff0e', 3 + rand(12))
  }
}

function rainfall(ctx, drops, lights, time) {
  const { rect } = brushes(ctx)
  for (const [x, y] of lights) {
    const blink = Math.sin(2 * time + x * y)
    if (blink > 0.82) rect(x, y, 3, 2, '#25205f')
    else if (blink < -0.98) rect(x, y, 3, 1, '#fff8df')
  }
  for (const [u, v, speed] of drops) {
    if (speed < 40) {
      const z = time * speed * 0.012 + u
      const y = (v + 12 * (z - Math.sin(z))) % 174
      rect(u, y - 3, 1, 4, '#eaffff2f')
      rect(u, y, 2, 2, '#0d275f67')
      rect(u, y, 1, 1, '#e5ffffdc')
    } else {
      const y = ((v + time * speed) % 201) - 17
      const x = (u + W - Math.floor(y * 0.28)) % W
      const color = speed > 130 ? '#c2ffff75' : '#adf9ff50'
      rect(x, y, 1, 2, color)
      rect(x - 1, y + 2, 1, 4, color)
      rect(x - 2, y + 6, 1, 2, color)
    }
  }
}

function frame(ctx, rand) {
  const { rect, line, oval, glow } = brushes(ctx)
  rect(0, 173, W, 8, '#472761')
  rect(0, 173, W, 2, '#ab6aba')
  rect(0, 30, W, 7, ink)
  rect(0, 36, W, 1, '#4b5595')
  for (const [x, w] of [
    [0, 21],
    [105, 11],
    [360, 11],
    [456, 24],
  ]) {
    rect(x, 0, w, 173, ink)
    rect(x + w - 3, 0, 3, 170, '#2a2e6b')
    rect(x + w - 1, 0, 1, 170, '#4a66ac')
    rect(x, 0, 1, 170, '#563c89')
    rect(x + 2, 50, w - 5, 120, '#342458')
  }
  for (const start of [-40, 110, 260, 410]) {
    const height = (n) => Math.round(6 + Math.sin((n * Math.PI) / 150) * 27)
    for (let n = 0; n < 150; n++) rect(start + n, height(n), 1, 2, ink)
    for (let n = 15; n < 150; n += 30) {
      const x = start + n
      const y = height(n) + 4 + rand(5)
      line(x, height(n), x, y, ink)
      rect(x - 2, y, 5, 3, plum)
      glow(x, y + 6, 17, '#ff9f5e91')
      oval(x, y + 5, 3, 3, '#ff9958')
      oval(x, y + 5, 2, 2, '#fff6b8')
    }
  }
}

function desk(ctx, rand) {
  const { rect, oval, gradient, glow } = brushes(ctx)
  rect(0, 180, W, 90, gradient(180, 90, ['#4a235c', '#985179', '#482458', '#251337']))
  glow(155, 169, 168, '#ff9156da')
  for (let y = 181; y < 260; y++) {
    for (let j = 0; j < 6; j++) {
      rect(rand(W), y, 7 + rand(75), 1, rand(2) ? '#ffa36926' : '#18092424')
    }
    rect(68 + rand(60), y, rand(81), 1, '#ffcd7926')
  }
  for (const y of [196, 231, 258]) {
    rect(0, y, W, 1, '#23143485')
    rect(0, y + 1, W, 1, '#ffb58c55')
  }
  oval(270, 192, 76, 9, '#2412359c')
  oval(421, 203, 78, 11, '#180d30ab')
  oval(72, 189, 44, 6, '#241235ca')
}

function keepsakes(ctx) {
  const { rect, line, polygon, oval } = brushes(ctx)
  polygon(
    [
      [95, 218],
      [150, 222],
      [141, 250],
      [82, 246],
    ],
    '#281237aa',
  )
  polygon(
    [
      [95, 216],
      [150, 220],
      [139, 248],
      [82, 244],
    ],
    '#ffa887',
  )
  polygon(
    [
      [95, 216],
      [150, 220],
      [139, 246],
      [82, 242],
    ],
    '#ffdb9c',
  )
  polygon(
    [
      [99, 218],
      [145, 221],
      [138, 239],
      [90, 236],
    ],
    '#ca657d',
  )
  polygon(
    [
      [96, 225],
      [143, 228],
      [138, 239],
      [90, 236],
    ],
    '#ff976b',
  )
  oval(117, 228, 6, 4, '#fff3a0')
  polygon(
    [
      [90, 236],
      [94, 232],
      [100, 227],
      [110, 232],
      [131, 226],
      [140, 233],
      [138, 239],
    ],
    '#583176',
  )
  polygon(
    [
      [90, 236],
      [102, 232],
      [121, 235],
      [133, 232],
      [138, 239],
    ],
    '#2e245c',
  )
  line(151, 245, 176, 214, ink, 4)
  line(154, 240, 176, 213, '#863357', 3)
  line(154, 239, 176, 212, '#ffad58', 2)
  rect(172, 216, 4, 3, '#ffdec1')
  line(150, 245, 154, 240, '#f8b589', 2)
}

function lamp(ctx) {
  const { rect, line, trap, glow, oval, polygon } = brushes(ctx)
  oval(79, 184, 29, 6, ink)
  oval(79, 181, 27, 5, '#693362')
  oval(79, 180, 23, 4, plum)
  rect(90, 179, 12, 2, '#fc9462')
  const arm = (a, b, c, d) => {
    line(a, b, c, d, ink, 8)
    line(a + 2, b, c + 2, d, '#6f3970', 4)
    line(a + 6, b, c + 6, d, '#ee785f', 1)
    oval(a + 4, b + 4, 7, 7, ink)
    oval(a + 4, b + 4, 4, 4, '#964b6d')
    rect(a + 3, b + 3, 3, 3, ink)
  }
  arm(74, 173, 47, 110)
  arm(47, 110, 117, 68)
  line(61, 117, 115, 83, ink, 3)
  line(83, 175, 61, 117, '#432056', 3)
  oval(120, 72, 8, 8, ink)
  trap(119, 156, 110, 87, 228, 187, '#ffae514b')
  glow(141, 128, 83, '#ff954679')
  polygon(
    [
      [109, 122],
      [113, 76],
      [127, 70],
      [166, 100],
      [162, 106],
      [115, 125],
    ],
    ink,
  )
  polygon(
    [
      [112, 120],
      [115, 78],
      [127, 73],
      [162, 100],
    ],
    '#56376a',
  )
  polygon(
    [
      [119, 117],
      [119, 76],
      [127, 73],
      [152, 104],
    ],
    '#984981',
  )
  polygon(
    [
      [128, 113],
      [121, 76],
      [125, 75],
      [141, 109],
    ],
    '#bb6485',
  )
  polygon(
    [
      [110, 120],
      [162, 98],
      [165, 102],
      [160, 109],
      [119, 125],
      [112, 124],
    ],
    '#ff9a4a',
  )
  polygon(
    [
      [114, 121],
      [158, 101],
      [162, 104],
      [155, 109],
      [121, 123],
    ],
    '#ffe391',
  )
  glow(140, 115, 46, '#ffab4eaa')
  oval(140, 115, 9, 6, '#fffac2')
  line(134, 75, 159, 98, '#ffa372', 2)
}

function computer(ctx) {
  const { rect, line, trap, glow, gradient, oval } = brushes(ctx)
  rect(218, 179, 73, 14, ink)
  rect(220, 183, 53, 7, '#a75268')
  rect(222, 187, 48, 3, '#ed8264')
  rect(273, 182, 16, 8, '#592853')
  // CRT cabinet, stepped corners and bevels.
  rect(205, 95, 91, 89, ink)
  rect(201, 100, 99, 80, ink)
  rect(203, 97, 95, 85, ink)
  rect(207, 97, 86, 84, '#b86684')
  rect(205, 99, 91, 79, '#9e5478')
  rect(204, 101, 83, 78, '#ffa56f')
  rect(207, 98, 76, 81, '#ffc185')
  rect(205, 102, 3, 72, '#ffedac')
  rect(209, 98, 74, 2, '#ffe394')
  rect(207, 176, 75, 5, '#ee8769')
  rect(285, 103, 2, 75, '#d67074')
  rect(287, 101, 8, 78, '#753c74')
  rect(296, 103, 2, 74, plum)
  for (let y = 111; y < 155; y += 4) rect(289, y, 6, 2, '#482253')
  rect(210, 104, 71, 57, '#a95c71')
  rect(212, 106, 67, 53, ink)
  rect(214, 108, 63, 49, '#342452')
  rect(216, 110, 59, 45, gradient(110, 45, ['#1b1747', '#46246a']))
  rect(215, 114, 61, 37, '#24174c')
  trap(220, 230, 111, 215, 216, 126, '#68438272')
  trap(233, 238, 111, 217, 220, 131, '#6843825c')
  rect(249, 167, 27, 4, '#bd6265')
  rect(250, 167, 25, 2, ink)
  rect(213, 166, 7, 6, '#e48266')
  rect(214, 166, 5, 4, '#f6f592')
  glow(216, 167, 9, '#ffff8377')
  for (let x = 223; x < 240; x += 3) rect(x, 166, 1, 6, '#b96263')
  // Peripherals
  line(295, 181, 330, 181, ink, 2)
  line(330, 181, 337, 187, ink, 2)
  line(337, 187, 322, 198, ink, 2)
  line(322, 198, 324, 204, ink, 2)
  line(235, 191, 239, 202, ink, 3)
  trap(195, 291, 199, 186, 294, 222, ink)
  rect(186, 222, 108, 4, ink)
  rect(189, 220, 103, 4, '#8d4564')
  trap(197, 289, 201, 189, 292, 221, '#ffa172')
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 15; x++) {
      if (y === 3 && x > 3 && x < 10) continue
      const u = 199 + x * 6 - y * 2
      const v = 203 + y * 4
      const w = y === 3 && x === 3 ? 41 : 5
      rect(u, v + 1, w, 4, '#8e476c')
      rect(u, v, w, 3, x < 13 ? '#ffdc97' : '#fd7969')
    }
  }
  oval(325, 212, 12, 10, ink)
  oval(325, 211, 10, 9, '#a85576')
  oval(323, 209, 8, 7, '#ffb786')
  rect(322, 202, 2, 6, '#753978')
  rect(316, 205, 5, 2, '#ffe99e')
}

function mug(ctx) {
  const { rect, oval, glow } = brushes(ctx)
  oval(171, 201, 26, 5, '#22123498')
  oval(163, 198, 24, 6, '#562247')
  oval(163, 196, 22, 5, '#e37a62')
  oval(163, 195, 18, 4, '#893858')
  rect(175, 170, 15, 19, ink)
  rect(185, 173, 7, 13, ink)
  rect(178, 173, 10, 13, '#a7485c')
  rect(178, 176, 7, 8, '#d47966')
  rect(177, 171, 10, 2, '#ffa565')
  rect(145, 166, 35, 28, ink)
  oval(162, 193, 16, 5, ink)
  rect(147, 167, 31, 26, '#623564')
  oval(162, 191, 15, 4, '#623564')
  rect(147, 167, 23, 25, '#b64a65')
  rect(147, 169, 8, 21, '#fc7454')
  rect(148, 171, 2, 14, '#ffac61')
  oval(162, 166, 17, 4, ink)
  oval(162, 166, 16, 3, light)
  oval(162, 166, 13, 2, '#521e38')
  rect(151, 166, 5, 1, '#fead60')
  rect(159, 177, 6, 6, '#ffdb8a')
  rect(161, 174, 2, 12, '#ffdb8a')
  rect(156, 179, 12, 2, '#ffdb8a')
  glow(154, 154, 27, '#ffbd6b40')
}

function book(ctx, x, y, w, color) {
  const { rect } = brushes(ctx)
  rect(x, y, w, 10, ink)
  rect(x + 1, y + 1, w - 2, 8, color)
  rect(x + 9, y + 3, w - 10, 4, '#e29a80')
  rect(x + 15, y + 5, w - 16, 1, '#ab6379')
  rect(x + 4, y + 2, 2, 6, light)
}

function foliage(ctx, rand) {
  const { line, rect, trap, polygon } = brushes(ctx)
  const leaf = (x, y, w, h, size, palette) => {
    const length = Math.hypot(w, h)
    const point = (k, s) => [
      Math.round(x + w * k + (h * s) / length),
      Math.round(y + h * k - (w * s) / length),
    ]
    const d = size * Math.sign(w)
    const mid = point(0.5, d * 0.45)
    const tip = [x + w, y + h]
    for (const [i, r] of [1.4, -0.5].entries()) {
      polygon(
        [[x, y], point(0.25, d * r * 0.8), point(0.5, d * r), point(0.8, d * r * 0.55), tip, mid],
        palette[i],
      )
    }
    line(x, y, ...mid, palette[2])
    line(...mid, ...point(0.78, d * 0.25), palette[2])
  }
  const dark = ['#265071', '#152044', '#29687b']
  const green = ['#42c9a2', '#12687d', '#a3ea9d']
  const mid = ['#198a8b', '#254574', '#43bab0']
  for (const [x, h] of [
    [12, 129],
    [31, 105],
    [57, 58],
    [83, 31],
    [399, 32],
    [430, 59],
    [454, 90],
    [474, 137],
  ]) {
    for (let y = 0; y < h; y += 8) {
      line(x, y, x, y + 10, ink, 2)
      leaf(x, y, (y % 16 ? 1 : -1) * (7 + rand(10)), 11 + rand(8), 6, rand(5) ? dark : mid)
    }
  }
  for (let i = 0; i < 23; i++) {
    const x = 357 + rand(105)
    const y = 84 + rand(65)
    line(409, 165, x, y, '#144454', 2)
    leaf(x, y, (x < 407 ? -1 : 1) * (12 + rand(22)), rand(39) - 30, 7 + rand(5), i < 10 ? dark : mid)
  }
  trap(382, 436, 155, 390, 427, 199, ink)
  trap(385, 433, 155, 392, 425, 196, '#682e63')
  trap(386, 412, 158, 393, 410, 195, '#a25371')
  trap(386, 392, 158, 393, 398, 195, '#eb8466')
  rect(379, 151, 59, 14, ink)
  rect(382, 153, 54, 9, '#974675')
  rect(382, 153, 31, 9, '#ca5b70')
  rect(382, 153, 26, 2, '#ffb66d')
  for (const [x, y, w, h] of [
    [403, 144, -28, -36],
    [406, 144, 20, -45],
    [422, 136, 28, -6],
    [407, 153, -30, -13],
    [390, 146, -38, 18],
    [408, 142, 37, 18],
    [391, 140, 3, 29],
  ]) {
    leaf(x, y, w, h, 11, x < 405 ? green : mid)
  }
  // Dark leaves near the viewer, framing the table.
  for (let i = 0; i < 16; i++) {
    const side = i % 2 ? 1 : -1
    const x = side === 1 ? 0 : W
    const y = rand(68) + 204
    leaf(x, y, side * (27 + rand(52)), rand(70) - 56, 15, [plum, ink, '#803f6a'])
  }
}

function createScene() {
  let seed = 143
  const rand = (n) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return Math.floor((seed * n) / 4294967296)
  }
  const city = layer()
  const room = layer()
  const lights = []
  skyline(city, rand, lights)
  const drops = Array.from({ length: 360 }, () => [rand(W), rand(201), rand(190)])
  frame(room, rand)
  desk(room, rand)
  lamp(room)
  book(room, 68, 199, 68, '#804a9f')
  book(room, 79, 190, 60, '#287285')
  book(room, 73, 181, 58, '#c34460')
  book(room, 360, 214, 73, '#983f78')
  book(room, 351, 205, 70, '#414084')
  keepsakes(room)
  computer(room)
  mug(room)
  foliage(room, rand)
  return { city: city.canvas, room: room.canvas, drops, lights }
}

const heart = [
  '0111100011110',
  '1111110111111',
  '1221111111111',
  '1211111111111',
  '1111111111111',
  '0111111111110',
  '0011111111100',
  '0001111111000',
  '0000111110000',
  '0000011100000',
  '0000001000000',
]

function animateRoom(ctx, time) {
  const { rect, glow } = brushes(ctx)
  const beat = Math.max(0, Math.sin(time * 3)) ** 6
  const size = 2 + beat * 0.4
  glow(245, 134, 24 + Math.floor(beat * 6), '#ff3199ad')
  heart.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (row[x] === '0') continue
      const color = row[x] === '2' ? '#ffe7cf' : y < 6 ? '#ff518f' : '#ef257e'
      rect(245 + (x - 6.5) * size, 133 + (y - 5.5) * size, Math.ceil(size), Math.ceil(size), color)
    }
  })
  for (let y = 113; y < 155; y += 3) rect(216, y, 59, 1, '#190e351c')
  rect(216, 110 + ((time * 8) % 43), 59, 2, '#e668ef1a')
  for (let i = 0; i < 3; i++) {
    for (let h = 0; h < 24; h++) {
      const y = Math.floor((time * 8 + i * 7 + h) % 25)
      const x = 155 + i * 7 + Math.sin(time * 2 - y / 4 + i * 2) * 2.4
      if (h < 16) rect(x, 163 - y, 2, 1, y < 15 ? '#fff6c098' : '#ffeacf4a')
    }
  }
}

let scene

export function rain(ctx, t) {
  scene ??= createScene()
  ctx.drawImage(scene.city, 0, 0)
  rainfall(ctx, scene.drops, scene.lights, t)
  ctx.drawImage(scene.room, 0, 0)
  animateRoom(ctx, t)
}
