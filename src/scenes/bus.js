import { brush, layer, seed } from './pixel.js'

const { sin, cos, round, PI } = Math
const ink = '#261a38'
const black = '#392343'
const ivory = '#fff7cc'
const red = '#ee3638'
const scarlet = '#aa1838'
const orange = '#ff8536'
const gold = '#ffca27'
const leaf = '#24b79c'
const ocean = '#1767c3'
const navy = '#233c83'
const chrome = '#bbdcde'
const silver = '#617da3'
const loop = 960

function sunrise(ctx) {
  const { gradient, oval } = brush(ctx)
  gradient(0, 164, ['#366ed4', '#5abde6', '#ffcfaa', '#ff9b80'])
  oval(388, 74, 44, 44, '#ffda9d')
  oval(388, 74, 40, 40, '#fffabb')
}

function clouds(ctx) {
  const random = seed(2365)
  const { oval, rect } = brush(ctx)
  for (let i = 0; i < 12; i++) {
    const center = 48 + i * 80
    const y = round(random(28, 105))
    const radius = random(7, 25)
    for (let j = 0; j < 7; j++) {
      const x = center + (j - 3) * 11
      const r = (1 - Math.abs(j - 3) / 4) * radius * random(0.7, 1.2)
      oval(x, y - r * 0.6, r * 1.5, r, '#ffb995')
      oval(x, y - r * 0.87, r * 1.4, r * 0.96, '#ffe0ac')
      oval(x + 2, y - r * 1.2, r * 1.1, r * 0.73, '#fff7d2')
    }
    rect(center - 52, y, 102, 4, '#ffce9b')
    for (let j = 0; j < 14; j++) {
      rect(
        center + random(-54, 30),
        y + random(-4, 11),
        random(4, 26),
        random(1, 3),
        j % 2 ? '#ffdaaf' : '#fff0c5',
      )
    }
  }
}

function hills(ctx, index) {
  const { rect } = brush(ctx)
  const random = seed(957 + index)
  const [dark, light, bright] = [
    ['#7977ac', '#b08cb6', '#ecbbb9'],
    ['#326999', '#4789ae', '#6eb1bd'],
    ['#166b7a', '#369477', '#83b972'],
  ][index]
  const distance = (x, n) => (x / loop + index * 0.07) * PI * 2 * n
  for (let x = 0; x < loop; x++) {
    const ridge =
      102 +
      index * 27 +
      sin(distance(x, 4)) * (22 - 5 * index) +
      sin(distance(x, 13)) * 6 +
      sin(distance(x, 26)) * 3 +
      sin(distance(x, 51)) * 2 +
      random(-2, 2)
    const crest = Math.max(1, 10 + sin(distance(x, 4) + 2.1) * 12 + sin(distance(x, 17)) * 3)
    rect(x, ridge, 1, 120, dark)
    rect(x, ridge, 1, crest + random(0, 4), light)
    if (crest > 10) rect(x, ridge, 1, crest * 0.26 + random(0, 3), bright)
    for (let j = 0; j < 7; j++) {
      rect(x, ridge + crest + random(2, 30), 1, 1, j % 2 ? light : dark)
    }
  }
}

function meadow(ctx) {
  const { oval, rect, line } = brush(ctx)
  const random = seed(58)
  rect(0, 178, loop, 21, '#92c058')
  for (let i = 0; i < 118; i++) {
    const x = random(12, loop - 12)
    const r = random(3, 13)
    oval(x, 175, r, r * 0.82, '#155b59')
    oval(x + 1, 172, r * 0.84, r * 0.72, '#258862')
    oval(x + 3, 170, r * 0.5, r * 0.58, '#75b956')
  }
  for (let i = 0; i < 620; i++) {
    const x = random(0, loop)
    const y = random(175, 190)
    line(x, y, x + 3, y - random(1, 6), ['#70ab44', '#dbe950', '#568645'][i % 3], 2)
    if (i % 8 === 0) rect(x, y - 5, 3, 3, i % 16 ? ivory : gold)
  }
  rect(0, 186, loop, 2, '#fcca6a')
  rect(0, 188, loop, 3, '#ab664c')
  rect(0, 191, loop, 6, '#ffbc67')
}

function road(ctx) {
  const random = seed(945)
  const { rect } = brush(ctx)
  rect(0, 197, loop, 73, '#756078')
  rect(0, 197, loop, 3, '#523c5b')
  rect(0, 202, loop, 2, ivory)
  rect(0, 237, loop, 3, ivory)
  rect(0, 245, loop, 25, '#da8055')
  rect(0, 245, loop, 4, '#ffca70')
  for (let x = 0; x < loop; x += 120) rect(x, 223, 67, 4, '#ffde89')
  for (let i = 0; i < 340; i++) {
    rect(random(0, loop), random(205, 236), random(1, 15), 1, i % 2 ? '#846b80' : '#654e69')
  }
}

function flowers(ctx) {
  const { rect, line, oval } = brush(ctx)
  const random = seed(138)
  rect(0, 259, loop, 11, '#183e50')
  for (let i = 0; i < 510; i++) {
    const x = round(random(0, loop))
    const y = round(random(239, 267))
    const tip = round(x + random(-4, 14))
    line(x, 265, tip, y, ['#17465a', '#207459', '#59a645'][i % 3], 4)
    if (i % 7 === 0) {
      oval(tip, y, 5, 3, i % 3 ? orange : '#f15b68')
      rect(tip - 1, y - 2, 3, 3, gold)
    }
  }
}

function capybara({ rect, line, oval }, x, y, driver = false) {
  // Locally drawn in profile, so the ears, muzzle and nose stay distinct at thumbnail size.
  oval(x - 2, y + 19, 17, 18, ink)
  oval(x - 2, y + 19, 14, 16, driver ? orange : ocean)
  oval(x, y - 1, 18, 17, ink)
  oval(x, y - 1, 16, 15, '#c77b43')
  oval(x + 3, y - 5, 13, 10, '#eea659')
  rect(x - 6, y - 13, 14, 6, '#eea659')
  oval(x - 10, y - 14, 5, 6, ink)
  oval(x - 10, y - 14, 3, 4, '#c77b43')
  rect(x - 13, y - 10, 8, 3, '#c77b43')
  oval(x + 13, y + 3, 12, 12, ink)
  oval(x + 13, y + 2, 10, 10, '#a95635')
  rect(x + 2, y - 8, 13, 7, '#eea659')
  rect(x - 1, y - 3, 6, 9, '#eea659')
  rect(x + 5, y - 1, 3, 4, '#eea659')
  oval(x + 18, y - 2, 4, 3, ink)
  rect(x + 17, y - 4, 2, 1, silver)
  line(x + 12, y + 6, x + 19, y + 5, ink, 2)
  rect(x - 11, y + 2, 7, 3, '#f48b65')
  rect(x - 5, y - 6, 5, 6, ink)
  rect(x - 4, y - 5, 2, 2, ivory)
  if (driver) {
    rect(x - 15, y + 11, 24, 4, red)
    rect(x - 12, y + 15, 19, 2, scarlet)
    line(x + 26, y + 9, x + 16, y + 24, ink, 4)
    line(x + 4, y + 19, x + 19, y + 14, ink, 8)
    line(x + 6, y + 20, x + 19, y + 15, '#ce7840', 5)
  } else {
    oval(x - 3, y - 22, 13, 9, ink)
    oval(x - 3, y - 22, 11, 7, '#ecbc77')
    rect(x - 15, y - 23, 24, 3, ink)
    oval(x - 4, y - 17, 23, 5, ink)
    oval(x - 4, y - 18, 20, 3, '#ffdc86')
    rect(x - 14, y - 21, 20, 2, black)
  }
}

function toucan({ oval, line, rect }, x, y, plumage) {
  oval(x, y + 15, 11, 17, ink)
  oval(x + 4, y + 10, 7, 10, plumage)
  oval(x, y, 13, 13, ink)
  oval(x + 3, y, 8, 8, ivory)
  oval(x + 3, y, 4, 4, '#38b2d2')
  rect(x + 2, y - 2, 4, 4, ink)
  oval(x + 20, y + 1, 14, 8, ink)
  oval(x + 20, y + 1, 12, 6, orange)
  rect(x + 9, y - 3, 16, 4, gold)
  line(x + 10, y + 3, x + 30, y + 3, scarlet, 2)
  rect(x + 28, y - 2, 5, 7, black)
  line(x - 6, y + 11, x - 13, y + 25, navy, 5)
}

function cargo({ rect, line, oval }) {
  for (const [x, y, w, color] of [
    [138, 65, 37, ocean],
    [146, 48, 41, red],
    [223, 56, 36, leaf],
  ]) {
    rect(x + 10, y - 5, 15, 7, ink)
    rect(x + 12, y - 3, 11, 5, '#ffc76b')
    rect(x, y, w, 19, ink)
    rect(x + 2, y + 2, w - 4, 15, color)
    rect(x + 3, y + 3, w - 6, 2, '#ffce88')
    for (const offset of [6, w - 10]) rect(x + offset, y + 1, 4, 17, black)
  }
  for (const x of [197, 209, 266]) {
    for (let j = -2; j <= 2; j++) {
      line(x, 59, x + j * 5, 37 + Math.abs(j) * 5, '#156958', 4)
      line(x, 59, x + j * 4, 39 + Math.abs(j) * 4, '#7ac543', 2)
    }
    oval(x, 62, 10, 14, ink)
    oval(x, 62, 8, 12, orange)
    for (let j = 0; j < 4; j++) {
      line(x - 6, 54 + j * 4, x + 4, 59 + j * 4, gold, 2)
    }
  }
  rect(127, 61, 155, 4, ink)
  rect(128, 62, 154, 1, chrome)
  for (let x = 128; x <= 281; x += 19) rect(x, 62, 3, 13, ink)
  rect(127, 69, 159, 5, ink)
  rect(128, 70, 157, 2, orange)
}

function chiva(ctx) {
  const p = brush(ctx)
  const { rect, line, oval } = p
  cargo(p)
  rect(115, 84, 190, 98, ink)
  rect(119, 87, 168, 49, '#713145')
  // Open passenger bays and the driver.
  for (const x of [123, 172, 222]) {
    rect(x, 89, 42, 50, black)
    rect(x + 2, 94, 38, 40, '#354369')
    rect(x, 94, 42, 3, navy)
  }
  rect(274, 90, 26, 43, black)
  rect(274, 94, 24, 39, '#354369')
  line(300, 85, 319, 136, ink, 6)
  line(301, 87, 319, 136, red, 3)
  capybara(p, 287, 112, true)
  capybara(p, 192, 119)
  toucan(p, 137, 110, gold)
  toucan(p, 234, 116, red)
  for (const x of [116, 165, 215, 265]) {
    rect(x, 88, 9, 52, ink)
    rect(x + 2, 88, 5, 50, red)
    rect(x + 4, 90, 2, 47, gold)
    rect(x + 2, 106, 5, 9, leaf)
    rect(x + 2, 109, 5, 3, ivory)
  }
  // Double eaves and individual marker lights.
  rect(108, 75, 202, 15, ink)
  rect(111, 72, 193, 7, ink)
  rect(113, 75, 188, 8, scarlet)
  rect(111, 78, 196, 9, red)
  rect(111, 82, 196, 4, gold)
  rect(111, 84, 196, 2, orange)
  rect(112, 87, 196, 2, ocean)
  for (let x = 118; x < 306; x += 16) {
    rect(x, 76, 7, 6, scarlet)
    rect(x + 1, 77, 5, 3, ivory)
  }

  rect(113, 133, 251, 50, ink)
  rect(116, 136, 245, 42, red)
  rect(116, 136, 244, 4, '#ff9660')
  rect(117, 142, 240, 3, gold)
  rect(117, 147, 240, 18, navy)
  rect(117, 150, 240, 11, ocean)
  rect(117, 166, 240, 4, gold)
  rect(117, 173, 240, 2, scarlet)
  // Painted rhombuses on a blue stripe, typical of a chiva.
  for (let x = 129; x < 321; x += 23) {
    for (let j = -8; j <= 8; j++) {
      const half = 8 - Math.abs(j)
      rect(x + j, 155 - half, 1, 2 * half + 1, ivory)
      if (half >= 2) rect(x + j, 157 - half, 1, 2 * half - 3, red)
      if (half >= 5) rect(x + j, 160 - half, 1, 2 * half - 9, gold)
    }
    rect(x + 10, 154, 3, 3, '#77ffda')
  }
  for (const x of [116, 165, 215, 265, 309]) {
    rect(x, 134, 5, 42, scarlet)
    rect(x + 1, 135, 2, 40, orange)
  }
  rect(306, 139, 56, 32, scarlet)
  rect(307, 139, 53, 13, red)
  rect(307, 136, 53, 3, '#ffb468')
  rect(307, 143, 48, 2, gold)
  for (let x = 314; x < 347; x += 5) {
    rect(x, 149, 3, 10, ink)
    rect(x, 150, 1, 9, silver)
  }
  rect(355, 137, 10, 38, ink)
  rect(356, 139, 4, 34, chrome)
  rect(359, 141, 4, 32, silver)
  rect(348, 156, 16, 13, ink)
  rect(350, 158, 14, 9, orange)
  rect(355, 158, 9, 9, ivory)
  rect(352, 173, 21, 10, ink)
  rect(353, 175, 18, 6, silver)
  rect(353, 175, 18, 2, ivory)
  rect(108, 171, 25, 12, ink)
  rect(110, 173, 23, 6, silver)
  rect(110, 173, 23, 2, chrome)
  rect(111, 155, 7, 12, ink)
  rect(112, 157, 4, 7, red)
  for (const x of [158, 325]) {
    for (const [r, color] of [
      [30, ink],
      [27, gold],
      [25, red],
      [22, ink],
    ]) {
      for (let j = -r; j <= 0; j++) {
        const dx = round(Math.sqrt(r * r - j * j))
        rect(x - dx, 186 + j, 2 * dx + 1, 1, color)
      }
    }
  }
  rect(188, 178, 108, 9, ink)
  rect(190, 179, 103, 3, chrome)
  rect(190, 182, 103, 2, silver)
  line(313, 117, 323, 114, ink, 3)
  rect(322, 103, 9, 17, ink)
  rect(324, 105, 5, 12, chrome)
  rect(324, 109, 5, 8, silver)
  // Exterior ladder to reach the cargo rack.
  for (const x of [102, 110]) {
    rect(x, 86, 4, 80, ink)
    rect(x + 1, 87, 1, 76, chrome)
  }
  for (let y = 89; y < 164; y += 11) {
    rect(103, y, 10, 3, ink)
    rect(103, y, 10, 1, silver)
  }
}

function wheel({ oval, rect }, x, t) {
  for (const [r, color] of [
    [21, ink],
    [18, black],
    [15, ink],
    [12, chrome],
    [10, silver],
    [7, ink],
    [5, red],
  ]) {
    oval(x, 189, r, r, color)
  }
  for (let j = 0; j < 6; j++) {
    const angle = t * 5 + (j * PI) / 3
    rect(x + 9 * cos(angle) - 1, 188 + 9 * sin(angle), 3, 3, ivory)
    rect(x + 17 * cos(angle) - 1, 188 + 17 * sin(angle), 3, 3, '#55415c')
  }
  rect(x - 2, 187, 5, 5, gold)
}

function flag({ rect }, t) {
  rect(128, 31, 3, 44, ink)
  for (let x = 0; x < 46; x++) {
    const y = 32 + sin(x / 9 - t * 6) * (x / 7)
    rect(128 - x, y, 1, 11, gold)
    rect(128 - x, y + 11, 1, 6, ocean)
    rect(128 - x, y + 17, 1, 6, red)
  }
}

function panorama(draw) {
  return layer(draw, loop, 270)
}

function scroll(ctx, canvas, distance) {
  const offset = round(distance) % loop
  ctx.drawImage(canvas, -offset, 0)
  if (offset > loop - 480) ctx.drawImage(canvas, loop - offset, 0)
}

let art

export function bus(ctx, t) {
  art ??= {
    sky: layer(sunrise),
    clouds: panorama(clouds),
    mountains: [0, 1, 2].map((i) => panorama((c) => hills(c, i))),
    field: panorama(meadow),
    asphalt: panorama(road),
    bus: layer(chiva),
    verge: panorama(flowers),
  }
  const p = brush(ctx)
  ctx.drawImage(art.sky, 0, 0)
  scroll(ctx, art.clouds, t * 3)
  art.mountains.forEach((ridge, i) => scroll(ctx, ridge, t * [6, 17, 32][i]))
  scroll(ctx, art.field, t * 73)
  scroll(ctx, art.asphalt, t * 105)
  ctx.save()
  ctx.translate(round(9 * sin(t * 0.76)), 0)
  p.oval(235, 208, 138, 6, '#503955')
  for (let i = 0; i < 8; i++) {
    const progress = (t * 1.6 + i / 8) % 1
    p.rect(
      114 - 88 * progress,
      190 - sin(progress * PI) * (i % 3) * 5,
      12 - progress * 11,
      2,
      i % 2 ? ivory : '#e4a55e',
    )
  }
  ctx.save()
  ctx.translate(0, round(sin(t * 8) * 1.5 + sin(t * 17)))
  flag(p, t)
  ctx.drawImage(art.bus, 0, 0)
  if ((t + 0.5) % 4 < 0.18) {
    p.rect(282, 106, 5, 6, '#eea659')
    p.rect(281, 110, 7, 2, ink)
  }
  ctx.restore()
  wheel(p, 158, t)
  wheel(p, 325, t)
  ctx.restore()
  scroll(ctx, art.verge, t * 158)
}
