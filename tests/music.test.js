import test from 'node:test'
import assert from 'node:assert/strict'
import { scenes, selectScenes, preferences } from '../src/domain/gallery.js'
import { measure, scores } from '../src/domain/music.js'

test('el filtro Lo-fi solo incluye escenas con una partitura válida', () => {
  const musical = selectScenes('lofi', [])
  assert.equal(musical.length, 11)
  assert.ok(musical.length < scenes.length)
  assert.deepEqual(new Set(musical.map((scene) => scene.music)), new Set(Object.keys(scores)))
  assert.deepEqual(
    musical,
    scenes.filter((scene) => scene.music),
  )
})

test('las partituras generan compases variados con tiempos y notas reproducibles', () => {
  for (const score of Object.values(scores)) {
    assert.ok(score.bpm >= 60 && score.bpm <= 80)
    for (let bar = 0; bar < 16; bar++) {
      const events = measure(score, bar)
      assert.deepEqual(events, measure(score, bar + 16))
      assert.ok(events.some((note) => note.instrument === 'keys'))
      assert.ok(events.some((note) => note.instrument === 'bass'))
      for (const event of events) {
        assert.ok(event.offset >= 0 && event.offset < 240 / score.bpm)
        assert.ok(event.duration > 0 && event.strength > 0 && event.strength < 1)
        assert.ok(event.note >= 0 && event.note < 128)
      }
    }
    assert.notDeepEqual(measure(score, 0), measure(score, 4))
  }
})

test('las preferencias anteriores usan el encuadre completo y un volumen moderado', () => {
  const defaults = preferences({ favorites: ['space'] })
  assert.equal(defaults.fit, true)
  assert.equal(defaults.volume, 45)
  assert.equal(preferences({ volume: 500 }).volume, defaults.volume)
  assert.equal(preferences({ volume: 15 }).volume, 15)
  assert.equal(preferences({ fit: false }).fit, false)
  assert.equal(preferences({ music: false }).music, false)
})
