// Foco horizontal de cada composición para el recorte en pantallas verticales.
export const scenes = [
  {
    id: 'catedral',
    name: 'Catedral de Sincelejo',
    focus: 51,
    tags: ['sucre', 'colombia', 'calm'],
    music: 'patio',
  },
  {
    id: 'fandango',
    name: 'Fandango en Majagual',
    focus: 49,
    tags: ['sucre', 'colombia', 'calm'],
    music: 'brisa',
  },
  { id: 'iguana', name: 'Iguana de Sincelejo', focus: 26, tags: ['sucre', 'colombia', 'fun'] },
  {
    id: 'comfasucre',
    name: 'Comfasucre',
    focus: 58,
    tags: ['sucre', 'colombia', 'calm'],
    music: 'brisa',
  },
  {
    id: 'caimanera',
    name: 'Ciénaga La Caimanera',
    focus: 50,
    tags: ['sucre', 'colombia', 'nature', 'calm'],
    music: 'lluvia',
  },
  {
    id: 'titi',
    name: 'Tití de los Montes de María',
    focus: 50,
    tags: ['sucre', 'colombia', 'nature', 'fun'],
  },
  {
    id: 'rincon',
    name: 'Rincón del Mar',
    focus: 43,
    tags: ['sucre', 'colombia', 'nature', 'calm'],
    music: 'brisa',
  },
  {
    id: 'sampues',
    name: 'Siesta en Sampués',
    focus: 48,
    tags: ['sucre', 'colombia', 'calm', 'fun'],
    music: 'patio',
  },
  { id: 'porro', name: 'Porro sabanero', focus: 50, tags: ['sucre', 'colombia', 'fun'], music: 'patio' },
  {
    id: 'cocora',
    music: 'brisa',
    name: 'Valle de Cocora',
    focus: 51,
    tags: ['colombia', 'nature', 'calm'],
  },
  { id: 'camp', music: 'lluvia', name: 'Noche de fogata', focus: 62, tags: ['nature', 'calm'] },
  { id: 'cartagena', name: 'Atardecer en Cartagena', focus: 51, tags: ['colombia', 'calm'] },
  { id: 'space', name: 'Gato espacial', focus: 57, tags: ['fun'] },
  { id: 'rain', music: 'lluvia', name: 'Lluvia de neón', focus: 52, tags: ['calm'] },
  { id: 'island', name: 'Mar de siete colores', focus: 50, tags: ['colombia', 'nature', 'calm'] },
  { id: 'pond', name: 'El rey del estanque', focus: 51, tags: ['fun', 'nature'] },
  { id: 'train', name: 'Tren de otoño', focus: 50, tags: ['nature', 'calm'] },
  { id: 'aurora', name: 'Aurora boreal', focus: 66, tags: ['nature', 'calm'] },
  { id: 'bus', name: 'Chiva de paseo', focus: 55, tags: ['colombia', 'fun'] },
  { id: 'whale', name: 'Gigante azul', focus: 30, tags: ['nature', 'fun'] },
  { id: 'sakura', music: 'brisa', name: 'Lago Sakura', focus: 70, tags: ['nature', 'calm'] },
]

export function selectScenes(filter, favorites) {
  if (filter === 'all') return scenes
  if (filter === 'lofi') return scenes.filter((scene) => scene.music)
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
    fit: raw?.fit !== false,
    music: raw?.music !== false,
    volume: Number.isInteger(raw?.volume) && raw.volume >= 1 && raw.volume <= 100 ? raw.volume : 45,
    wake: raw?.wake !== false,
    previews: raw?.previews !== false,
  }
}
