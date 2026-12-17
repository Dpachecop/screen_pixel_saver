import test from 'node:test'
import assert from 'node:assert/strict'
import {
  scenes,
  selectScenes,
  toggleFavorite,
  adjacent,
  preferences,
  randomScene,
} from '../src/domain/gallery.js'

test('cada escena tiene una identidad única, un foco válido y su propio dibujo', async () => {
  assert.equal(new Set(scenes.map((scene) => scene.id)).size, scenes.length)
  for (const { id, focus } of scenes) {
    const module = await import('../src/scenes/' + id + '.js')
    assert.equal(typeof module[id], 'function', id)
    assert.ok(focus >= 0 && focus <= 100)
  }
})

test('los filtros son independientes y una escena puede pertenecer a varios', () => {
  const local = selectScenes('colombia', [])
  assert.deepEqual(
    local.map((scene) => scene.id),
    [
      'catedral',
      'fandango',
      'iguana',
      'comfasucre',
      'caimanera',
      'titi',
      'rincon',
      'sampues',
      'porro',
      'cocora',
      'cartagena',
      'island',
      'bus',
    ],
  )
  const sucre = selectScenes('sucre', [])
  assert.deepEqual(sucre, local.slice(0, 9))
  const sede = sucre.find((scene) => scene.id === 'comfasucre')
  assert.ok(selectScenes('calm', []).includes(sede))
  assert.equal(sede.music, 'brisa')
  assert.ok(selectScenes('fun', []).includes(local.at(-1)))
  assert.equal(selectScenes('favorites', []).length, 0)
  assert.equal(selectScenes('all', []).length, scenes.length)
})

test('las favoritas se guardan una sola vez y se pueden quitar sin modificar la entrada', () => {
  const saved = toggleFavorite([], 'camp')
  assert.deepEqual(toggleFavorite(saved, 'camp'), [])
  assert.deepEqual(saved, ['camp'])
  assert.deepEqual(selectScenes('favorites', saved), [scenes.find((scene) => scene.id === 'camp')])
})

test('la navegación se limita a la selección y vuelve a empezar en ambos extremos', () => {
  const local = selectScenes('colombia', [])
  assert.equal(adjacent(local, local.at(-1), 1), local[0])
  assert.equal(adjacent(local, local[0], -1), local.at(-1))
  assert.equal(adjacent([local[1]], local[1], 1), local[1])
})

test('el modo aleatorio evita repetir una escena si hay alternativas', () => {
  assert.equal(
    randomScene(scenes, scenes[0], () => 0),
    scenes[1],
  )
  assert.equal(
    randomScene(scenes, scenes.at(-1), () => 0.999),
    scenes.at(-2),
  )
  assert.equal(randomScene([scenes[0]], scenes[0]), scenes[0])
})

test('la carga ignora valores corruptos, identificadores viejos y duplicados', () => {
  const data = preferences({ favorites: ['camp', 'old', 'camp'], speed: -2, interval: 'a', clock: 1 })
  assert.deepEqual(data, { ...preferences(), favorites: ['camp'] })
  assert.equal(preferences({ previews: false }).previews, false)
  assert.equal(preferences({ speed: 1.5 }).speed, 1.5)
  assert.equal(preferences({ interval: 60 }).interval, 60)
})
