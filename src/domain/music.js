// Partituras originales. Cada compás tiene una fundamental grave y cuatro
// voces de piano en números MIDI. Cada motivo usa corcheas con swing.
export const scores = {
  // Fa maj9 · mi m7 · re m9 · sol 13
  patio: {
    bpm: 74,
    swing: 0.09,
    harmony: [
      [41, 57, 60, 64, 67],
      [40, 55, 59, 62, 67],
      [38, 53, 57, 60, 64],
      [43, 53, 59, 64, 69],
    ],
    motifs: [
      [
        [1, 72],
        [3, 76],
        [6, 74],
      ],
      [
        [0, 71],
        [3, 67],
      ],
      [
        [2, 69],
        [4, 72],
        [5, 76],
        [7, 74],
      ],
      [
        [1, 69],
        [4, 67],
      ],
    ],
  },
  // Do m9 · la bemol maj7 · mi bemol maj9 · si bemol 6
  lluvia: {
    bpm: 66,
    swing: 0.12,
    harmony: [
      [36, 55, 58, 62, 63],
      [32, 55, 60, 63, 67],
      [39, 55, 58, 62, 65],
      [34, 53, 58, 62, 67],
    ],
    motifs: [
      [
        [2, 79],
        [3, 75],
        [7, 74],
      ],
      [
        [0, 72],
        [5, 70],
      ],
      [
        [3, 67],
        [4, 70],
        [6, 74],
      ],
      [
        [0, 72],
        [2, 70],
      ],
    ],
  },
  // Sol maj9 · mi m9 · la m9 · re 13
  brisa: {
    bpm: 70,
    swing: 0.07,
    harmony: [
      [43, 54, 59, 62, 69],
      [40, 55, 59, 62, 66],
      [45, 55, 60, 64, 71],
      [38, 54, 60, 64, 71],
    ],
    motifs: [
      [
        [0, 71],
        [3, 74],
        [4, 76],
      ],
      [
        [1, 78],
        [2, 76],
        [5, 71],
      ],
      [
        [2, 72],
        [4, 71],
        [7, 69],
      ],
      [
        [2, 66],
        [3, 69],
        [4, 71],
      ],
    ],
  },
}

export function measure(score, bar) {
  const i = bar % score.harmony.length
  const [root, ...chord] = score.harmony[i]
  const turn = Math.floor(bar / score.harmony.length) % 4
  const beat = 60 / score.bpm
  const events = []
  const add = (instrument, eighth, note, beats, strength) => {
    const swing = eighth % 2 ? score.swing : 0
    events.push({
      instrument,
      note,
      offset: (eighth / 2 + swing) * beat,
      duration: beats * beat,
      strength,
    })
  }

  // Cambios de inversión y compases de descanso para que la melodía respire.
  if (turn === 1 && i % 2 === 0) chord[0] += 12
  for (const note of chord) {
    add('keys', 0, note, 3.4, 0.063)
    if (i % 2 === 0 || turn === 2) add('keys', 5, note, 1.2, 0.032)
  }
  add('bass', 0, root, 1.8, 0.12)
  add('bass', i % 2 ? 5 : 4, root + (i % 2 ? 7 : 12), 1.25, 0.078)
  if (turn !== 2 && !(turn === 3 && i === 3)) {
    for (const [slot, note] of score.motifs[i]) {
      if (turn === 1 && slot % 2 === 1) continue
      add('lead', slot, note, 1.25, turn === 3 ? 0.042 : 0.057)
    }
  }
  add('kick', 0, 0, 0.32, 0.16)
  add('kick', i % 2 ? 5 : 4, 0, 0.28, 0.11)
  for (const slot of [2, 6]) add('brush', slot, 0, 0.18, 0.082)
  for (const slot of [1, 3, 5, 7]) {
    if (turn === 2 && slot === 7) continue
    add('hat', slot, 0, 0.08, slot === 3 ? 0.022 : 0.016)
  }
  return events
}
