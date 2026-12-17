import { brush, layer, seed } from './pixel.js'

const { abs, round, floor, sin, cos, sqrt } = Math
const ink = '#291831'
const brown = '#79322b'
const peach = '#ffb344'
const ginger = '#ef752d'
const ivory = '#fff0c0'
const white = '#ffffde'
let art

function veranda(ctx) {
  const { rect, line, oval, gradient } = brush(ctx)
  const random = seed(387)
  gradient(0, 191, ['#209aba', '#6ddace', '#fff4a3', '#ffd174'])
  oval(135, 56, 32, 32, '#ffe99d')
  oval(135, 55, 27, 27, white)
  for (let i = 0; i < 100; i++) {
    const x = random(46, 441),
      y = round(59 + sin(x * 0.049) * 21 + random(-7, 7))
    oval(x, y, random(4, 22), random(1, 9), '#ffebaa')
    rect(x, y + 7, random(2, 33), 1, '#fff0bc')
  }
  for (let x = 43; x < 430; x++) {
    const edge = round(100 + 19 * cos(x * 0.04) + 7 * sin(x * 0.13) + random(-2, 2))
    rect(x, edge, 1, 110, '#54afa1')
    rect(x, edge + 6, 1, 110, '#3d9783')
    rect(x, 124 + sin(x * 0.043) * 23, 1, 88, '#8abb42')
  }
  for (let i = 0; i < 100; i++) {
    const x = random(49, 423),
      y = round(132 + sin(x * 0.05) * 14 + random(-9, 15))
    oval(x, y, 7, 9, '#45843d')
    oval(x, y - 3, 8, 7, '#80ab39')
    for (let j = 0; j < 10; j++) rect(x + random(-6, 7), y - random(1, 10), 4, 2, '#cadc48')
  }

  // Persianas de madera pintada.
  for (const d of [0, 480]) {
    ctx.save()
    ctx.translate(d, 0)
    if (d) ctx.scale(-1, 1)
    rect(0, 0, 85, 182, ink)
    rect(0, 0, 82, 178, '#8c3d2b')
    rect(0, 0, 78, 179, '#a5582e')
    rect(0, 0, 70, 183, '#184452')
    rect(2, 0, 65, 179, '#16696a')
    rect(59, 0, 7, 178, '#299b88')
    rect(60, 0, 2, 178, '#58d4aa')
    for (let y = 6; y < 175; y += 16) {
      rect(4, y, 52, 14, '#083552')
      rect(4, y + 1, 51, 10, '#117575')
      rect(5, y + 2, 47, 5, '#109184')
      rect(4, y, 48, 2, '#52cbab')
      rect(44, y, 10, 1, '#fff890')
      rect(6, y + 7, 6, 1, '#0b4b5d')
    }
    for (let y = 0; y < 180; y += 5) rect(random(71, 80), y, 1, random(3, 13), '#d3753a')
    rect(76, 0, 2, 185, '#e5842e')
    rect(81, 0, 2, 180, '#ffce48')
    ctx.restore()
  }
  rect(0, 146, 480, 16, ink)
  rect(0, 146, 480, 5, '#f69646')
  rect(0, 151, 480, 7, '#a85029')
  for (let i = 0; i < 23; i++) {
    rect(i * 21, 162, 7, 22, brown)
    rect(i * 21, 165, 2, 22, '#ff9738')
  }

  // Buganvillas colgantes y hojas iluminadas por el sol.
  function vine(x, y, w, h) {
    const green = ['#184539', '#2b6a35', '#599f23', '#9cc52f']
    for (let i = 0; i < 94; i++) {
      const u = x + random(-w, w),
        v = y + random(-h, h)
      const r = random(3, 10)
      const k = floor(random(0, 3))
      oval(u, v, r * 0.86, r, green[k])
      oval(u - 1, v + 2, r * 0.72, r * 0.72, green[k + 1])
      for (let j = 0; j < 5; j++)
        rect(u + random(-r, r), v + random(-r, r), random(1, 5), 2, green[k + 1])
    }
    for (let i = 0; i < 39; i++) {
      const u = x + random(-w, w),
        v = y + random(-h, h)
      const pink = ['#a01946', '#dd1b4a', '#fa3863', '#ff6985']
      const k = floor(random(0, 3))
      for (let j = 0; j < 4; j++) {
        const a = u + random(-3, 3),
          b = v + random(-3, 3)
        oval(a, b, 3, 2, pink[k])
        rect(a - 1, b - 2, 4, 2, pink[k + 1])
      }
      rect(u, v, 2, 1, white)
    }
  }
  vine(65, 7, 52, 19)
  vine(103, 32, 12, 26)
  vine(380, 7, 78, 26)
  vine(398, 49, 17, 38)
  vine(415, 128, 36, 25)
  vine(8, 142, 32, 47)
  const glow = ctx.createRadialGradient(147, 53, 25, 149, 56, 146)
  glow.addColorStop(0, '#ffdc5159')
  glow.addColorStop(1, '#ffbe2900')
  rect(0, 0, 310, 179, glow)
  for (let j = 0; j < 3; j++) {
    const y = 179 + j * 31
    rect(0, y, 480, 31, '#a94829')
    rect(0, y, 480, 2, '#55222c')
    rect(0, y + 2, 480, 22, '#cc672f')
    rect(0, y + 2, 480, 5, '#f49337')
    for (let i = 0; i < 178; i++) {
      rect(random(0, 480), y + random(4, 29), random(2, 43), 1, i % 2 ? '#ffbc484d' : '#94302970')
    }
  }
  // Tejido en perspectiva con ribetes de rombos.
  const colors = ['#7f1734', '#fa463b', '#eb2034', '#752039', '#11a28c', '#fabd31']
  for (let y = 179; y < 270; y++) {
    const left = round(144 - (y - 179) * 0.39)
    rect(left, y, 480 - left * 2, 1, '#cd1b31')
    for (let x = 0; x < 480 - left * 2; x += 2) {
      const stripe = abs(x - 240 + left) % 33
      const color =
        stripe < 11 && abs(stripe - 5) + abs((y % 12) - 6) < 5 ? ivory : colors[floor(stripe / 5.5)]
      rect(x + left, y, 2, 1, color)
    }
    if (y % 3 === 0) rect(left, y, 480 - left * 2, 1, '#5b142d56')
    rect(left, y, 2, 1, '#391833')
    rect(480 - left, y, 2, 1, '#fb6c46')
  }
  oval(249, 207, 115, 15, '#33091782')
  oval(245, 207, 87, 9, '#33091794')
  line(0, 269, 479, 269, ink)
}

function coffee(ctx) {
  const { rect, line, oval } = brush(ctx)
  const x = 85
  oval(x + 7, 209, 48, 8, '#60203999')
  oval(x, 203, 45, 9, ink)
  oval(x, 201, 44, 9, '#74c9bf')
  oval(x, 199, 43, 8, white)
  oval(x, 199, 38, 5, '#2d918f')
  oval(x - 23, 174, 18, 17, ink)
  oval(x - 24, 173, 16, 16, '#f2dab0')
  oval(x - 23, 174, 12, 12, '#815348')
  oval(x - 24, 174, 11, 10, '#3d2733')
  oval(x, 195, 24, 8, ink)
  rect(x - 26, 152, 53, 42, ink)
  oval(x, 193, 23, 7, '#5daaa7')
  rect(x - 24, 152, 49, 40, '#91daca')
  rect(x - 20, 153, 38, 41, '#ffe8b1')
  rect(x - 12, 153, 25, 41, white)
  for (let y = 168; y < 182; y++) {
    const wid = round((1 - abs((y - 175) / 7)) * 4)
    rect(x - 22, y, 46, 1, '#075675')
    for (let j = -14; j <= 14; j += 14) rect(x + j - wid, y, wid * 2 + 1, 1, '#39dec6')
  }
  for (let w = 0; w < 3; w++) line(x - 21, 165 + w, x + 21, 165 + w, '#ed6e38')
  rect(x - 22, 182, 45, 2, '#ed6e38')
  oval(x, 152, 26, 8, ink)
  oval(x, 152, 24, 6, white)
  oval(x, 152, 21, 4, '#8e523d')
  oval(x, 153, 20, 3, '#3b1727')
  rect(x + 8, 152, 7, 1, '#f28533')
}

function sombrero(ctx) {
  const { rect, oval } = brush(ctx)
  const x = 243
  const fiber = ['#281e28', '#392834', '#53413a']
  const palm = ['#d79544', '#fed482', '#fff3c9']
  function braid(u, y, dark, v) {
    const bead = (u + y) % 3 === 0
    const n = Math.min(2, Math.max(0, (u < 2 ? 2 : 1) - (bead ? 1 : 0) + (v < 2 ? 1 : 0)))
    rect(x + u, y, 1, 1, (dark ? fiber : palm)[n])
  }
  // El ala voltea hacia arriba en las dos puntas. La posición de cada
  // trenza sigue la elipse para que las bandas rodeen la copa.
  for (let u = -120; u <= 120; u++) {
    const d = u / 120,
      q = sqrt(1 - d * d)
    const center = 109 - 26 * d * d * d * d
    const low = round(center + 32 * q),
      high = round(center - 23 * q)
    rect(x + u, high - 2, 1, low - high + 6, ink)
    for (let y = high; y <= low; y++) {
      const r = sqrt(d * d + ((y - center) / (y > center ? 32 : 23)) ** 2)
      const w = r * 120
      const dark =
        w > 117 ||
        (w > 110 && w < 115) ||
        (w > 103 && w < 107) ||
        (w > 98 && w < 101) ||
        (w > 82 && w < 95) ||
        (w > 71 && w < 78) ||
        (w > 62 && w < 68) ||
        (w > 53 && w < 58)
      braid(u, y, dark, w > 110 ? 0 : 2)
    }
    rect(x + u, low - 1, 1, 2, '#241523')
  }
  // Copa con bandas concéntricas, motivo de espiga y rombos.
  for (let u = -61; u <= 61; u++) {
    const q = sqrt(1 - (u / 61) ** 2)
    const delta = 1 - q
    const upper = 47 + round(delta * 17),
      lower = 115 - round(13 * delta)
    rect(x + u, upper - 2, 1, lower - upper + 5, ink)
    for (let y = upper; y <= lower; y++) {
      const j = round(((y - upper) * 68) / (lower - upper))
      const phase = Math.asin(u / 61) * 61 + 1024
      const wave = abs((phase % 16) - 8)
      const diamond = wave + abs(j - 27)
      const dark =
        j < 3 ||
        (j > 5 && j < 9) ||
        (j > 11 && j < 15) ||
        (j >= 17 && j <= 37 && (diamond > 7 || diamond < 3)) ||
        (j > 39 && j <= 42) ||
        (j > 44 && j < 58 && abs(j - wave - 47) < 2.8) ||
        (j > 58 && j < 62) ||
        j >= 65
      braid(u, y, dark, j)
    }
  }
  for (let i = 0; i < 6; i++) oval(x, 48, 56 - i * 8, 10 - i * 2, i % 2 ? '#ebc179' : '#2d1b27')
}

function kitten(ctx) {
  const { rect, line, oval } = brush(ctx)
  oval(281, 176, 58, 30, ink)
  oval(282, 175, 54, 29, brown)
  oval(284, 177, 51, 26, ginger)
  oval(287, 177, 46, 24, peach)
  for (let i = 0; i < 4; i++) {
    const x = 280 + i * 12
    line(x, 151 + i * 2, x - 6, 171 + i * 2, brown, 4)
    line(x + 3, 151 + i * 2, x - 4, 165 + i * 2, brown, 4)
  }
  oval(309, 186, 21, 16, ginger)
  oval(308, 186, 18, 15, peach)
  oval(296, 197, 21, 8, ink)
  oval(296, 196, 19, 7, '#f49d64')
  oval(295, 195, 18, 6, ivory)
  rect(286, 196, 2, 5, ginger)
  rect(292, 196, 2, 5, ginger)
  const x = 228
  for (const d of [-1, 1]) {
    for (let i = 0; i < 39; i++) {
      const left = x + (55 - i * 0.83) * d,
        w = i * 0.44
      rect(left - w, 126 + i, 2 * w + 3, 1, ink)
      if (i > 5) rect(left - w + 3, 126 + i, 2 * w - 3, 1, ginger)
      if (i > 18) rect(left - w + 6, 126 + i, 2 * w - 8, 1, '#ff8673')
    }
  }
  oval(x, 163, 44, 36, ink)
  oval(x, 162, 42, 34, ginger)
  oval(x - 2, 163, 39, 32, peach)
  for (let d = -1; d <= 1; d++) {
    for (let j = 0; j < 15; j++) {
      const w = round(5 - 0.33 * j)
      rect(x + 11 * d - w, 138 + j, w * 2 + 1, 1, '#bc452c')
    }
  }
  for (const d of [-1, 1]) {
    oval(x + d * 15, 182, 23, 13, ivory)
    oval(x + d * 26, 176, 9, 5, '#fa8c54')
    for (let i = 0; i < 3; i++) {
      rect(x + d * 30 + i * 2, 174, 1, 3, '#ef634c')
      line(x + d * 19, 180 + i * 2, x + d * (48 + i * 3), 172 + i * 8, brown)
    }
    line(x + d * 38, 159, x + d * 32, 159, brown, 3)
    line(x + d * 38, 165, x + d * 34, 164, brown, 3)
  }
  oval(x, 181, 21, 13, ivory)
  oval(x - 6, 178, 10, 7, white)
  oval(x + 5, 178, 10, 7, white)
  rect(x - 4, 173, 9, 3, ink)
  rect(x - 2, 175, 5, 3, ink)
  rect(x - 2, 173, 5, 2, '#fc8170')
  for (const d of [-1, 1]) {
    line(x, 177, x + d * 4, 181, brown, 2)
    line(x + d * 4, 181, x + d * 8, 179, brown, 2)
    const mid = x + d * 30
    oval(mid, 197, 18, 10, ink)
    oval(mid, 196, 16, 9, '#f49d64')
    oval(mid - 2, 194, 14, 7, ivory)
    oval(mid - 3, 192, 11, 5, white)
    rect(mid - 7, 197, 2, 6, ginger)
    rect(mid, 197, 2, 6, ginger)
  }
}

function animate(ctx, t) {
  const { line, oval, rect } = brush(ctx)
  const breath = round(1.25 * sin(t * 2.4))
  // La cola asoma bajo el ala del sombrero.
  for (const outline of [true, false])
    for (let i = 0; i < 48; i++) {
      const u = i / 47,
        x = 319 + u * 59,
        y = 185 - 30 * u ** 2 + sin(t * 2 - u * 4) * u ** 2 * 10
      const color = i > 38 ? ivory : i % 17 < 7 ? brown : ginger
      if (outline) oval(x, y, 10, 10, ink)
      else oval(x, y, 8, 8, color)
    }
  ctx.drawImage(art.cat, 0, breath)
  const eye = round(Math.max(0, cos(t * 0.84 - 2.9)) ** 18 * 6)
  for (const d of [-1, 1]) {
    const x = 228 + d * 18,
      y = 164 + breath
    if (eye === 0) {
      line(x - 8, y - 1, x - 4, y + 2, ink, 2)
      rect(x - 4, y + 2, 9, 2, ink)
      line(x + 4, y + 2, x + 8, y - 1, ink, 2)
    } else {
      oval(x, y, 7, eye + 1, ink)
      if (eye > 3) rect(x - 3, y - 3, 3, 3, white)
    }
  }
  ctx.drawImage(art.hat, 0, breath)
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 38; j++) {
      const a = (t * 6 + j + i * 18) * 0.27
      const x = 73 + i * 11 + sin(a) * 3 + cos(a * 0.65) * 2
      const color = j < 14 ? '#fffde9ca' : j < 26 ? '#fffde987' : '#fffde949'
      if (sin(a * 0.47) > 0.05) rect(x, 145 - j, 3, 1, color)
    }
  }
  for (let i = 0; i < 38; i++) {
    const x = (i * 73 + t * 6) % 480,
      y = 90 + sin(t * 0.73 + i * 3) * 76
    rect(x, y, sin(t + i) > 0 ? 2 : 1, 1, white)
  }
}

export function sampues(ctx, t) {
  art ??= {
    room: layer((c) => {
      veranda(c)
      coffee(c)
    }),
    cat: layer(kitten),
    hat: layer(sombrero),
  }
  ctx.drawImage(art.room, 0, 0)
  animate(ctx, t)
}
