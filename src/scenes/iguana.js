import { brush, layer, seed } from './pixel.js'

// Los contornos siguen la silueta del monumento de la fotografía de Sincelejo.
const { round, sin, cos, abs, floor, max } = Math
const ink = '#211948'
const royal = ['#183680', '#1748aa', '#2259bf', '#2275d1', '#369fdc']
const amber = ['#fc9043', '#ffad45', '#ffc54d', '#ffdb76', '#ffe991']
const ochre = ['#a63636', '#c84a2c', '#e55f29', '#f47825', '#ff9630']
const ruby = ['#811943', '#b1234c', '#db2740', '#ef4431', '#fb6936']
const blue = ['#261849', '#212373', '#172f86', '#2847a0', '#325db5']
const mint = ['#087d90', '#039992', '#17b7ac', '#4bd2ae', '#92e68c']

const X = (x) => round(65 + x * 0.73)
const Y = (y) => round(-2 + y * 0.73)

function monument(ctx) {
  const random = seed(390)
  const { rect, line, oval } = brush(ctx)
  function edge(points, color = ink, s = 1) {
    for (let i = 1; i < points.length; i++) {
      const [x, y] = points[i - 1],
        [u, v] = points[i]
      line(X(x), Y(y), X(u), Y(v), color, s)
    }
  }
  function plate(x, y, rx, ry, color) {
    oval(X(x), Y(y), rx * 0.73, ry * 0.73, color)
  }

  // Recorta las hiladas de pequeñas teselas al polígono de cada zona de color.
  function glaze(points, palette, outline = false) {
    const path = points.map(([x, y]) => [X(x), Y(y)])
    const low = Math.min(...path.map((p) => p[1]))
    const high = Math.max(...path.map((p) => p[1]))
    const tiled = Array.isArray(palette)
    const salt = random() * 30
    for (let y = low; y <= high; y++) {
      const cuts = []
      for (let i = 0; i < path.length; i++) {
        const [x0, y0] = path[i],
          [x1, y1] = path[(i + 1) % path.length]
        if (y0 > y !== y1 > y) cuts.push(round(x0 + ((x1 - x0) * (y - y0)) / (y1 - y0)))
      }
      cuts.sort((a, b) => a - b)
      for (let i = 0; i < cuts.length; i += 2) {
        if (!tiled) {
          rect(cuts[i], y, cuts[i + 1] - cuts[i] + 1, 1, palette)
          continue
        }
        for (let x = cuts[i]; x <= cuts[i + 1]; x++) {
          const v = (y - 0.28 * x + sin(x * 0.05) * 3) / 3
          const u = (x + 0.35 * y) / 3.8 + (floor(v) % 2) * 0.5
          const grain = sin(floor(u) * 33 + floor(v) * 13 + salt)
          const shade = u - floor(u) < 0.18 || v - floor(v) < 0.19 ? -1 : 0
          const index = round(2 + grain * 1.08 + shade + random(-0.36, 0.62))
          rect(x, y, 1, 1, palette[max(0, index)] || palette[4])
        }
      }
    }
    if (outline) edge([...points, points[0]], ink)
  }

  // Cola enrollada y patas del otro lado.
  glaze(
    [
      [373, 273],
      [408, 260],
      [442, 267],
      [507, 271],
      [528, 279],
      [523, 296],
      [480, 305],
      [405, 310],
      [373, 308],
    ],
    amber,
    true,
  )
  glaze(
    [
      [410, 261],
      [436, 268],
      [431, 279],
      [433, 294],
      [452, 305],
      [428, 308],
      [417, 292],
      [423, 276],
    ],
    blue,
    true,
  )
  glaze(
    [
      [471, 270],
      [488, 270],
      [477, 279],
      [478, 291],
      [488, 303],
      [474, 303],
      [464, 289],
    ],
    royal,
    true,
  )
  glaze(
    [
      [68, 214],
      [86, 200],
      [107, 211],
      [117, 236],
      [105, 274],
      [86, 296],
      [78, 302],
      [53, 306],
      [26, 305],
      [8, 307],
      [1, 304],
      [19, 298],
      [49, 294],
      [56, 287],
      [62, 253],
    ],
    ochre,
    true,
  )
  glaze(
    [
      [67, 230],
      [84, 215],
      [88, 233],
      [77, 264],
      [68, 288],
      [82, 295],
      [64, 297],
      [54, 292],
      [61, 273],
    ],
    amber,
  )
  glaze(
    [
      [51, 292],
      [58, 299],
      [39, 299],
      [19, 304],
      [7, 303],
      [21, 298],
    ],
    amber,
  )
  edge(
    [
      [7, 304],
      [42, 299],
      [54, 300],
    ],
    '#821d38',
  )
  edge(
    [
      [0, 306],
      [7, 306],
      [12, 303],
    ],
    royal[1],
    2,
  )
  edge(
    [
      [25, 307],
      [32, 305],
    ],
    royal[2],
    2,
  )

  // Las púas rojas viajan desde la nuca hasta la cola.
  const spines = [
    [127, 147, 25, 31],
    [136, 156, 39, 40],
    [147, 170, 50, 49],
    [160, 179, 45, 36],
    [171, 184, 47, 36],
    [180, 190, 36, 24],
    [191, 194, 30, 17],
    [201, 199, 27, 11],
    [211, 202, 22, 11],
    [221, 206, 19, 7],
    [231, 209, 16, 9],
    [241, 212, 14, 6],
    [251, 215, 13, 4],
  ]
  for (let i = 0; i < 22; i++) {
    const x = 260 + i * 8
    spines.push([x, 216 + i * 2.5, max(6, 20 - i * 0.67), 2 + i * 0.13])
  }
  for (const [x, y, h, l] of spines) {
    const u = x + l,
      v = y - h
    glaze(
      [
        [x - 8, y + 10],
        [x - 3, y - h * 0.32],
        [u - 4, v + 4],
        [u, v],
        [u - 1, v + 6],
        [x + 8, y],
        [x + 7, y + 10],
      ],
      ruby,
      true,
    )
    edge(
      [
        [x - 4, y],
        [x + 1, y - h * 0.38],
        [u - 1, v + 1],
      ],
      '#ff9764',
    )
    edge(
      [
        [u - 1, v + 3],
        [x + 5, y],
        [x + 6, y + 8],
      ],
      '#611343',
      2,
    )
  }
  const torso = [
    [51, 88],
    [67, 83],
    [90, 85],
    [112, 94],
    [131, 109],
    [143, 129],
    [155, 147],
    [173, 173],
    [201, 189],
    [234, 201],
    [292, 218],
    [333, 229],
    [359, 236],
    [403, 252],
    [428, 264],
    [433, 278],
    [425, 289],
    [396, 297],
    [357, 296],
    [315, 293],
    [267, 297],
    [220, 295],
    [185, 288],
    [147, 277],
    [119, 263],
    [93, 226],
    [62, 150],
    [48, 116],
    [44, 99],
    [46, 93],
  ]
  glaze(torso, amber, true)
  glaze(
    [
      [112, 241],
      [207, 257],
      [258, 275],
      [336, 272],
      [426, 277],
      [419, 287],
      [382, 295],
      [342, 293],
      [280, 295],
      [240, 296],
      [195, 289],
      [132, 272],
    ],
    ochre,
  )
  glaze(
    [
      [110, 243],
      [185, 272],
      [249, 284],
      [283, 294],
      [243, 295],
      [198, 291],
      [148, 277],
      [124, 263],
    ],
    ruby,
  )
  glaze(
    [
      [114, 239],
      [153, 254],
      [194, 279],
      [206, 290],
      [177, 284],
      [133, 269],
    ],
    blue,
  )
  glaze(
    [
      [173, 175],
      [194, 189],
      [229, 201],
      [291, 218],
      [351, 235],
      [407, 255],
      [422, 262],
      [358, 244],
      [290, 226],
      [235, 210],
      [186, 198],
    ],
    ochre,
  )
  edge(
    [
      [164, 165],
      [184, 186],
      [223, 204],
      [283, 220],
      [348, 239],
      [403, 255],
    ],
    '#ff814f',
    2,
  )
  edge(
    [
      [180, 195],
      [215, 207],
      [285, 228],
      [353, 247],
      [402, 262],
    ],
    '#fff9b3',
    2,
  )
  edge(
    [
      [191, 201],
      [221, 211],
      [267, 226],
    ],
    '#fffed4',
  )
  // Bandas de cobalto a lo largo del lomo.
  for (const [x, y, width, bottom] of [
    [241, 213, 35, 295],
    [288, 226, 29, 293],
    [334, 239, 21, 294],
    [395, 255, 24, 295],
  ]) {
    glaze(
      [
        [x, y],
        [x + 21, y + 25],
        [x + width, y + 39],
        [x + width + 7, bottom - 1],
        [x + 15, bottom],
        [x + 13, y + 34],
      ],
      royal,
      true,
    )
    glaze(
      [
        [x + 1, y + 4],
        [x + 18, y + 23],
        [x + 22, y + 37],
        [x + 17, y + 35],
      ],
      mint,
    )
    if (bottom - y > 50)
      glaze(
        [
          [x + 15, 272],
          [x + width + 3, 275],
          [x + width + 7, bottom - 1],
          [x + 15, bottom],
        ],
        blue,
      )
  }
  for (let i = 0; i < 40; i++) {
    const x = random(209, 360),
      y = 220 + (x - 209) * 0.265 + random(0, 18)
    plate(x, y, random(0.7, 2.2), random(0.7, 2.4), i % 3 ? '#11818a' : '#fff4ac')
  }
  // Pata posterior.
  glaze(
    [
      [354, 271],
      [370, 259],
      [381, 260],
      [394, 269],
      [406, 285],
      [407, 293],
      [400, 299],
      [386, 301],
      [346, 304],
      [331, 310],
      [309, 313],
      [286, 313],
      [278, 309],
      [297, 302],
      [329, 290],
      [357, 286],
      [363, 284],
    ],
    amber,
    true,
  )
  glaze(
    [
      [365, 282],
      [352, 287],
      [329, 291],
      [305, 299],
      [282, 308],
      [308, 311],
      [332, 304],
      [339, 299],
      [394, 298],
      [403, 294],
      [393, 291],
    ],
    ochre,
  )
  glaze(
    [
      [357, 288],
      [366, 281],
      [374, 280],
      [364, 298],
      [350, 298],
    ],
    blue,
  )
  glaze(
    [
      [302, 301],
      [315, 296],
      [309, 307],
      [323, 310],
      [297, 314],
      [297, 309],
    ],
    royal,
  )
  edge(
    [
      [362, 267],
      [375, 261],
      [393, 270],
      [401, 284],
    ],
    '#fff5a8',
    2,
  )
  edge(
    [
      [283, 310],
      [309, 306],
      [322, 307],
    ],
    '#922744',
  )
  edge(
    [
      [281, 310],
      [292, 308],
    ],
    '#293980',
    2,
  )

  // Papada y mejilla de mosaico.
  glaze(
    [
      [54, 127],
      [69, 131],
      [93, 176],
      [122, 215],
      [131, 235],
      [123, 256],
      [100, 288],
      [93, 291],
      [77, 281],
      [63, 256],
      [68, 225],
      [65, 188],
      [63, 150],
    ],
    amber,
    true,
  )
  glaze(
    [
      [56, 130],
      [67, 131],
      [77, 152],
      [88, 174],
      [89, 199],
      [82, 223],
      [91, 243],
      [70, 252],
      [63, 249],
      [69, 221],
      [66, 184],
      [64, 154],
    ],
    blue,
  )
  glaze(
    [
      [65, 246],
      [74, 251],
      [95, 240],
      [123, 209],
      [127, 232],
      [104, 284],
      [95, 292],
      [82, 286],
      [70, 274],
    ],
    ruby,
  )
  glaze(
    [
      [88, 247],
      [107, 233],
      [123, 211],
      [119, 235],
      [96, 273],
      [79, 267],
    ],
    '#f43b31',
  )
  edge(
    [
      [63, 251],
      [74, 276],
      [95, 290],
    ],
    '#ff9551',
    2,
  )
  edge(
    [
      [100, 232],
      [110, 208],
      [117, 194],
    ],
    '#ff7123',
    2,
  )
  edge(
    [
      [102, 253],
      [118, 225],
      [119, 216],
    ],
    '#ff9a37',
  )
  glaze(
    [
      [48, 113],
      [82, 126],
      [118, 156],
      [145, 166],
      [137, 180],
      [122, 204],
      [94, 194],
      [75, 174],
      [60, 151],
    ],
    ochre,
  )
  glaze(
    [
      [49, 106],
      [74, 109],
      [100, 127],
      [129, 156],
      [149, 164],
      [141, 177],
      [127, 171],
      [112, 171],
      [98, 158],
      [80, 151],
      [70, 140],
      [57, 133],
    ],
    blue,
  )
  glaze(
    [
      [62, 119],
      [89, 134],
      [108, 147],
      [135, 160],
      [122, 164],
      [103, 154],
      [82, 144],
    ],
    ink,
  )
  glaze(
    [
      [45, 99],
      [51, 89],
      [64, 85],
      [81, 86],
      [103, 95],
      [111, 111],
      [128, 117],
      [145, 135],
      [157, 149],
      [163, 169],
      [149, 170],
      [139, 152],
      [110, 137],
      [82, 117],
      [55, 109],
      [45, 108],
    ],
    royal,
    true,
  )
  glaze(
    [
      [89, 108],
      [119, 123],
      [143, 134],
      [163, 156],
      [161, 171],
      [143, 155],
      [124, 145],
      [106, 130],
    ],
    mint,
  )
  glaze(
    [
      [61, 93],
      [91, 95],
      [111, 109],
      [134, 125],
      [143, 136],
      [118, 121],
      [98, 118],
      [85, 106],
    ],
    blue,
  )
  edge(
    [
      [49, 94],
      [62, 87],
      [82, 89],
      [99, 96],
    ],
    '#7ce8f2',
    2,
  )
  edge(
    [
      [53, 101],
      [83, 104],
      [114, 119],
      [140, 134],
    ],
    ink,
    2,
  )
  for (let i = 0; i < 11; i++) {
    const x = 64 + i * 7,
      y = 97 + Math.pow(i, 1.5) * 0.96
    plate(x, y, 2.4, 2.2, ink)
    plate(x, y, 1.5, 1.6, i % 4 ? '#ffdf6d' : '#ff9f54')
    plate(x, y + 13, 1.2, 1.2, '#fffcc4')
  }
  edge(
    [
      [52, 114],
      [72, 121],
      [91, 132],
      [118, 151],
      [138, 156],
      [147, 154],
    ],
    '#ffe662',
    2,
  )
  edge(
    [
      [55, 113],
      [80, 123],
      [106, 141],
    ],
    '#fff18a',
  )
  plate(65, 93, 5, 3, ink)
  plate(64, 92, 2, 1, '#4abed9')
  plate(146, 163, 17, 17, ink)
  plate(146, 163, 14, 15, royal[2])
  plate(144, 163, 12, 14, '#74d9cb')
  plate(143, 163, 10, 13, '#db6f33')
  plate(144, 159, 8, 8, '#ffbe50')
  plate(141, 156, 6, 5, '#ffdf83')
  plate(139, 155, 3, 3, '#fff0bc')
  plate(146, 186, 8, 8, ink)
  plate(146, 186, 6, 6, royal[3])
  plate(144, 185, 4, 4, '#ffdb73')
  for (let i = 0; i < 42; i++) {
    const x = random(73, 137),
      y = 142 + 0.78 * (x - 73) + random(1, 17)
    plate(x, y, random(0.4, 1.8), random(0.6, 2.3), i % 5 ? blue[0] : '#fcb839')
  }
  edge(
    [
      [157, 151],
      [167, 168],
      [158, 193],
      [160, 209],
      [166, 215],
    ],
    '#773139',
    2,
  )
  edge(
    [
      [160, 152],
      [170, 167],
      [160, 191],
      [164, 205],
    ],
    '#ffec8a',
    2,
  )
  for (let i = 0; i < 14; i++) {
    const x = random(171, 202),
      y = random(193, 212)
    plate(x, y, random(0.8, 2.3), 1.6, i % 4 ? '#194478' : '#138a83')
  }
  // Antebrazo de la escultura y dedos.
  glaze(
    [
      [168, 217],
      [183, 205],
      [201, 204],
      [218, 212],
      [231, 233],
      [241, 248],
      [232, 274],
      [214, 300],
      [185, 322],
      [165, 324],
      [153, 327],
      [142, 325],
      [134, 329],
      [113, 327],
      [118, 321],
      [138, 314],
      [162, 313],
      [184, 299],
      [202, 258],
      [177, 245],
      [166, 232],
    ],
    amber,
    true,
  )
  glaze(
    [
      [168, 223],
      [176, 232],
      [199, 238],
      [220, 249],
      [218, 269],
      [205, 295],
      [179, 312],
      [160, 319],
      [131, 322],
      [122, 327],
      [114, 327],
      [143, 315],
      [159, 314],
      [184, 298],
      [201, 260],
      [197, 255],
      [171, 244],
    ],
    ochre,
  )
  glaze(
    [
      [172, 234],
      [213, 252],
      [219, 258],
      [208, 263],
      [201, 259],
      [176, 245],
    ],
    ruby,
  )
  glaze(
    [
      [195, 310],
      [166, 320],
      [138, 321],
      [129, 325],
      [144, 324],
      [168, 324],
      [184, 321],
    ],
    ruby,
  )
  edge(
    [
      [172, 215],
      [191, 206],
      [204, 207],
      [216, 216],
      [231, 236],
      [236, 248],
      [231, 266],
      [211, 298],
    ],
    '#fff2ac',
    3,
  )
  edge(
    [
      [216, 243],
      [222, 246],
      [224, 255],
    ],
    '#fffac4',
    2,
  )
  for (const [x, y] of [
    [114, 326],
    [125, 323],
    [136, 328],
    [151, 326],
    [165, 324],
  ]) {
    edge(
      [
        [x, y],
        [x + 6, y - 4],
        [x + 21, y - 7],
      ],
      '#96302b',
    )
    edge(
      [
        [x + 4, y - 4],
        [x + 14, y - 6],
      ],
      '#ffb944',
      2,
    )
    plate(x + 1, y, 3.2, 2.4, blue[2])
    plate(x + 2, y - 1, 1.6, 1.2, '#619edf')
  }
  edge(
    [
      [176, 209],
      [183, 201],
      [190, 199],
      [198, 202],
    ],
    '#342552',
  )
  edge(
    [
      [199, 203],
      [209, 208],
      [218, 220],
    ],
    mint[2],
    2,
  )
  // Marco del ojo.
  plate(121, 106, 14, 12, ink)
  plate(121, 105, 12, 10, '#b15124')
  plate(119, 104, 11, 9, '#ffd767')
  plate(119, 103, 10, 7, '#fffaad')
  edge(
    [
      [105, 97],
      [112, 94],
      [126, 99],
      [132, 108],
    ],
    '#fff7bf',
    2,
  )
}

function clouds(ctx) {
  const random = seed(505)
  const { oval, rect } = brush(ctx)
  for (const [x, y, size] of [
    [92, 65, 32],
    [45, 75, 27],
    [292, 88, 32],
    [357, 81, 55],
    [425, 85, 30],
    [176, 34, 12],
    [494, 57, 18],
  ]) {
    const puffs = Array.from({ length: 29 }, () => {
      const dx = random(-1, 1)
      return [
        x + dx * size * 1.4,
        y - random(0.05, 0.75) * size * (1 - dx ** 2),
        random(0.06, 0.5) * size * (1 - dx ** 2) + 1,
      ]
    })
    for (const [a, b, r] of puffs) oval(a, b, r * 1.3, r, '#fefce5')
    for (const [a, b, r] of puffs) oval(a + 4, b + 4, r * 1.23, r * 0.96, '#ccf6f6')
    for (const [a, b, r] of puffs) oval(a + 4, b + 7, r * 1.12, r * 0.78, '#98e1ee')
    for (let j = 0; j < 18; j++)
      rect(x + random(-size, size), y + random(7, 13), random(2, 20), 1, j % 2 ? '#a8edf1' : '#f5fdeb')
  }
}

function surroundings(ctx) {
  const { rect, oval, line, gradient } = brush(ctx)
  const random = seed(502)
  function leaves(x, y, r, shade = false) {
    const colors = shade
      ? ['#102a4c', '#12445a', '#116568', '#0f9180', '#36b97b']
      : ['#0d5266', '#138375', '#34ac69', '#78d057', '#cce957']
    for (let j = 0; j < 35; j++) {
      const angle = random(0, 6.28),
        rad = Math.sqrt(random()) * r
      const a = x + cos(angle) * rad,
        b = y + sin(angle) * rad * 0.78
      const h = random(0.14, 0.35) * r
      oval(a, b, h, h * 0.8, colors[0])
      oval(a - 1, b - 2, h * 0.91, h * 0.7, colors[1])
      oval(a - 2, b - h * 0.4, h * 0.72, h * 0.41, colors[2])
      for (let i = 0; i < 6; i++) {
        const u = a + random(-h, h),
          v = b + random(-h, 0)
        line(u, v, u + 2, v - 1, colors[3 + (i % 2)], round(random(0.5, 2)))
      }
    }
  }
  for (let i = 0; i < 23; i++) leaves(i * 22, 138 + random(0, 17), 29)
  rect(0, 147, 480, 46, '#81cec6')
  function building(x, y, w, wall, roof, door) {
    rect(x, y, w, 191 - y, wall)
    rect(x, y + 6, w, 5, '#d486544d')
    rect(x - 2, y, w + 4, 7, roof)
    rect(x - 2, y + 3, w + 4, 1, '#ffbd7f')
    for (let k = x; k < x + w; k += 4) rect(k, y, 1, 5, '#9034507d')
    for (let i = x + 7; i < x + w - 15; i += 24) {
      rect(i, y + 17, 14, 20, '#fff7cb')
      rect(i + 1, y + 17, 12, 18, door)
      rect(i + 2, y + 20, 3, 14, '#4a9eaf')
      rect(i + 8, y + 20, 1, 13, '#74cdca')
      rect(i - 1, y + 34, 16, 2, '#db9872')
      rect(i - 2, y + 35, 18, 2, '#fffadc')
      if (y < 125) {
        rect(i - 1, y + 16, 16, 2, '#be8271')
        rect(i + 3, y + 37, 11, 3, '#da9479')
        for (let j = 0; j < 19; j++) {
          const u = i + random(1, 14),
            v = y + random(31, 37)
          rect(u, v, 2, 2, ['#439c67', '#45a451', '#e34a65', '#cc3353', '#58bd72'][j % 5])
        }
        rect(i, y + 51, 14, 34, door)
        rect(i + 2, y + 54, 4, 27, '#4f7892')
        rect(i + 8, y + 54, 4, 27, '#3f7494')
      }
    }
    if (y < 125) {
      rect(x - 1, y + 43, w + 2, 6, '#b68278')
      rect(x - 1, y + 42, w + 2, 4, '#e4fff0')
      rect(x - 1, y + 31, w + 2, 2, '#fffce9')
      for (let k = x; k < x + w; k += 5) rect(k, y + 34, 2, 10, '#fff5cc')
    }
  }
  building(2, 96, 113, '#ffe697', '#e26340', '#355285')
  building(115, 114, 100, '#ffa570', '#be4850', '#316b7d')
  building(211, 109, 102, '#fff9df', '#e57a56', '#2a4668')
  building(315, 133, 98, '#ffbb76', '#e85746', '#356379')
  building(413, 124, 74, '#fff1ba', '#ac4057', '#2f6471')
  rect(0, 177, 480, 17, '#8a7090')
  rect(0, 177, 480, 3, '#ffdaa1')
  rect(0, 181, 480, 1, '#d69a81')
  for (const [x, y] of [
    [378, 155],
    [37, 171],
    [435, 162],
    [6, 140],
  ])
    leaves(x, y, 22)
  for (let j = 0; j < 2; j++) {
    const s = j ? -1 : 1,
      x = j ? 473 : 8
    line(x, 194, x + 8 * s, 92, '#26314d', 10)
    line(x + 3, 186, x + 8 * s + 2, 91, '#905552', 3)
    line(x + 8 * s, 107, x + 44 * s, 69, '#322d50', 6)
    line(x + 5 * s, 107, x - 4 * s, 61, '#30264c', 7)
    for (let i = 0; i < 8; i++) leaves(x + s * random(-18, 37), random(32, 93), random(20, 35), true)
    leaves(x + s * 9, 16, 31)
  }
  gradient(191, 270, ['#c1ea56', '#8dcc39', '#4eab42', '#237658'])
  for (let i = 0; i < 1970; i++) {
    const x = random(0, 480),
      y = random(190, 270)
    line(x, y, x + random(0, 4), y - random(0, 2), ['#eff26e', '#b5d641', '#238651', '#8bc836'][i % 4])
  }
  oval(227, 211, 177, 19, '#378454')
  oval(245, 208, 151, 13, '#216258')
  oval(218, 214, 66, 10, '#1a4c54')
  oval(181, 232, 38, 5, '#286655')
  oval(108, 219, 46, 5, '#28735b')
  for (let i = 0; i < 290; i++) {
    const x = random(85, 365),
      y = random(210, 224)
    rect(x, y, random(1, 4), 1, i % 3 ? '#19585b' : '#4d9f45')
  }
  monument(ctx)
  for (let i = 0; i < 92; i++) {
    const x = random(0, 480),
      y = 266 - abs(x - 240) * 0.21 + random(-13, 29) + (x > 105 && x < 203 ? 29 : 0)
    if (y < 248 && x > 58 && x < 411) continue
    for (let j = 0; j < 12; j++) {
      const h = random(5, 27)
      const dx = random(-h, h)
      for (let a = 0; a < h; a++) {
        const w = sin((a / h) * Math.PI) * h * 0.21
        rect(
          x + (dx * a) / h - w * 0.5,
          y - a,
          w + 1,
          1,
          ['#0c3252', '#125655', '#208455', '#4ca532', '#9bcf32'][floor((a / h) * 3) + (j % 3)],
        )
      }
    }
    if (i % 2 === 0) continue
    const color = ['#ff426a', '#ffe971', '#ec4b80'][i % 3]
    for (let j = 0; j < 6; j++) {
      const u = x + random(-9, 9),
        v = y - random(13, 31)
      oval(u, v + 2, 4, 3, '#b22a59')
      oval(u, v, 4, 2, color)
      oval(u, v, 2, 4, color)
      rect(u - 1, v - 1, 3, 2, '#ffda52')
      rect(u - 2, v - 2, 2, 1, '#fff8a1')
    }
  }
}

function butterfly(ctx, t, x, y) {
  const { rect, oval, line } = brush(ctx)
  const span = 2 + abs(sin(t * 10 + 1.4)) * 6
  for (const s of [-1, 1]) {
    const u = x + s * span * 0.58
    oval(u, y - 3, span * 0.59, 5, ink)
    oval(u, y - 3, span * 0.32, 3, '#ff4b91')
    oval(x + s * span * 0.48, y + 2, span * 0.45, 3, ink)
    oval(x + s * span * 0.48, y + 2, span * 0.32, 2, '#ff9762')
    rect(u, y - 5, 2, 1, '#fffdec')
    line(x, y - 1, x + s * 2, y - 4, ink)
  }
  rect(x - 1, y - 2, 2, 7, ink)
  rect(x - 1, y - 3, 3, 2, ink)
}

let layers
export function iguana(ctx, t) {
  layers ??= {
    sky: layer((c) => brush(c).gradient(0, 270, ['#176acd', '#32baf4', '#9ef9fc', '#fff7cd'])),
    clouds: layer(clouds, 540),
    plaza: layer(surroundings),
  }
  ctx.drawImage(layers.sky, 0, 0)
  const shift = round(540 - ((t * 3) % 540))
  ctx.drawImage(layers.clouds, shift - 540, 0)
  ctx.drawImage(layers.clouds, shift, 0)
  ctx.drawImage(layers.plaza, 0, 0)
  const x = 128 + 57 * sin(t * 0.73) + 8 * sin(t * 1.83)
  const y = 62 + 6 * cos(t * 1.4) + 4 * sin(t * 3.6) - 24 * Math.exp(-(((x - 126) / 35) ** 2))
  const { rect, oval, line } = brush(ctx)
  const u = X(120),
    v = Y(105)
  if ((t + 1) % 5.5 < 0.17) {
    oval(u, v, 7, 5, '#f4a142')
    line(u - 6, v, u + 5, v + 2, ink, 2)
  } else {
    const px = u - 2 + round(2 * sin(t * 0.73))
    oval(px, v - 1, 4, 4, ink)
    rect(px - 2, v - 4, 3, 3, '#fffde3')
    rect(px + 1, v + 1, 1, 1, '#fffde3')
  }
  butterfly(ctx, t, x, y)
  for (let i = 0; i < 12; i++) {
    const a = 33 + ((t * 9 + i * 103) % 405),
      b = 165 + 38 * sin(i * 4 + t * 0.6) + 17 * cos(t * 0.55)
    rect(a, b, 2, 1, '#fff4a8')
    if (sin(t * 2 + i) > 0.8) rect(a, b - 1, 1, 3, '#fffca4')
  }
}
