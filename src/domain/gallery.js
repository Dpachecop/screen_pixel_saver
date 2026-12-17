// Foco horizontal de cada composición para el recorte en pantallas verticales.
export const scenes = [
  { id: 'cocora', name: 'Valle de Cocora', focus: 51, tags: ['colombia', 'nature', 'calm'] },
  { id: 'camp', name: 'Noche de fogata', focus: 62, tags: ['nature', 'calm'] },
  { id: 'cartagena', name: 'Atardecer en Cartagena', focus: 51, tags: ['colombia', 'calm'] },
  { id: 'space', name: 'Gato espacial', focus: 57, tags: ['fun'] },
  { id: 'rain', name: 'Lluvia de neón', focus: 52, tags: ['calm'] },
  { id: 'island', name: 'Mar de siete colores', focus: 50, tags: ['colombia', 'nature', 'calm'] },
  { id: 'pond', name: 'El rey del estanque', focus: 51, tags: ['fun', 'nature'] },
  { id: 'train', name: 'Tren de otoño', focus: 50, tags: ['nature', 'calm'] },
  { id: 'aurora', name: 'Aurora boreal', focus: 66, tags: ['nature', 'calm'] },
  { id: 'bus', name: 'Chiva de paseo', focus: 55, tags: ['colombia', 'fun'] },
  { id: 'whale', name: 'Gigante azul', focus: 30, tags: ['nature', 'fun'] },
  { id: 'sakura', name: 'Lago Sakura', focus: 70, tags: ['nature', 'calm'] },
]

export function selectScenes(filter, favorites) {
  if (filter === 'all') return scenes
  return scenes.filter((scene) =>
    filter === 'favorites' ? favorites.includes(scene.id) : scene.tags.includes(filter),
  )
}

export function adjacent(list, current, direction) {
  const index = list.indexOf(current)
  return list[(index + direction + list.length) % list.length]
}

export function randomScene(list, current, random = Math.random) {
  const rest = list.filter((item) => item !== current)
  return rest[Math.floor(random() * rest.length)] ?? current
}

export function toggleFavorite(favorites, id) {
  if (favorites.includes(id)) return favorites.filter((item) => item !== id)
  return [...favorites, id]
}

export function preferences(raw) {
  const valid = new Set(scenes.map((scene) => scene.id))
  const ids = Array.isArray(raw?.favorites) ? raw.favorites.filter((id) => valid.has(id)) : []
  return {
    favorites: [...new Set(ids)],
    interval: [30, 60, 300, 600].includes(raw?.interval) ? raw.interval : 0,
    speed: [0.5, 1, 1.5].includes(raw?.speed) ? raw.speed : 1,
    clock: raw?.clock === true,
    wake: raw?.wake !== false,
    previews: raw?.previews !== false,
  }
}
