import '@fontsource-variable/dm-sans'
import '@fontsource/jersey-10'
import './style.css'
import { scenes, selectScenes, toggleFavorite, adjacent, randomScene } from './domain/gallery.js'
import { readSettings, saveSettings } from './platform/storage.js'
import { createRenderer } from './platform/renderer.js'
import { createPlayer } from './ui/player.js'
import { icon } from './ui/icons.js'

const $ = (selector) => document.querySelector(selector)
const mark = $('.mascot').cloneNode(true)
mark.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
$('link[rel=icon]').href = 'data:image/svg+xml,' + encodeURIComponent(mark.outerHTML)
const settings = readSettings()
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
if (reduced.matches) settings.previews = false
const renderer = createRenderer(settings)
const player = createPlayer(renderer, settings, persist)
const cards = new Map()
const filters = [
  ['all', 'Todas', 'grid'],
  ['sucre', 'Sucre', 'pin'],
  ['lofi', 'Lo-fi', 'tune'],
  ['colombia', 'Colombia', 'colombia'],
  ['nature', 'Naturaleza', 'nature'],
  ['calm', 'Relajantes', 'calm'],
  ['fun', 'Divertidas', 'fun'],
  ['favorites', 'Favoritas', 'heart'],
]
let selected = 'all'
const cover = scenes.find((scene) => scene.id === 'sakura')
let featured = cover
let playlist = scenes

for (const node of document.querySelectorAll('[data-icon]')) node.innerHTML = icon(node.dataset.icon)

function persist() {
  $('#storage-warning').hidden = saveSettings(settings)
  $('#preferences [name=music]').checked = settings.music
}

function favoriteLabel(button, scene) {
  const saved = settings.favorites.includes(scene.id)
  button.setAttribute('aria-pressed', String(saved))
  button.setAttribute('aria-label', 'Favorita · ' + scene.name)
  button.title = saved ? 'Quitar de favoritas' : 'Añadir a favoritas'
}

function favorite(scene) {
  settings.favorites = toggleFavorite(settings.favorites, scene.id)
  persist()
  favoriteLabel(cards.get(scene).querySelector('.like'), scene)
  if (scene === featured) favoriteLabel($('#save'), scene)
  if (selected === 'favorites') filter(selected)
}

function showFeatured(direction) {
  const pool = playlist.length ? playlist : scenes
  featured = adjacent(pool, featured, direction)
  $('.arrows').hidden = pool.length === 1
  $('.hero').classList.toggle('framed', featured.tags.includes('sucre'))
  $('.eyebrow').innerHTML =
    icon('sparkle') +
    (selected === 'sucre' ? 'Sucre · Colombia' : 'Escena destacada') +
    (featured.music ? '<span class="music-mark">' + icon('tune') + 'Lo-fi</span>' : '')
  $('.hero h2').textContent = featured.name
  renderer.preview($('.hero canvas'), featured, true)
  favoriteLabel($('#save'), featured)
  if (selected === 'sucre') {
    const hash = featured === playlist[0] ? '#sucre' : '#sucre/' + featured.id
    if (location.hash !== hash) history.replaceState(null, '', hash)
  }
}

function filter(id, sceneId) {
  const changed = selected !== id
  selected = id
  playlist = selectScenes(id, settings.favorites)
  for (const [scene, card] of cards) card.hidden = !playlist.includes(scene)
  for (const button of $('#filters').children) {
    button.setAttribute('aria-pressed', String(id === button.dataset.filter))
  }
  $('#empty').hidden = !!playlist.length
  if (sceneId !== undefined) {
    featured = playlist.find((scene) => scene.id === sceneId) ?? playlist[0]
  } else if (changed || !playlist.includes(featured)) {
    featured = id === 'all' ? cover : (playlist[0] ?? cover)
  }
  showFeatured(0)
  if (id !== 'sucre' && location.hash.split('/')[0] === '#sucre') {
    history.replaceState(null, '', location.pathname + location.search)
  }
}

function addScene(scene) {
  const card = document.createElement('article')
  card.innerHTML = `
    <button class="tile" aria-label="Iniciar ${scene.name}">
      <span class="art">
        <canvas width="480" height="270" aria-hidden="true"></canvas>
        ${scene.music ? '<span class="badge" title="Música lo-fi">' + icon('tune') + '</span>' : ''}
        <span class="hover-play">${icon('play')}</span>
      </span>
      <span class="caption">${scene.name}</span>
    </button>
    <button class="like circle">${icon('heart')}</button>
  `
  const like = card.querySelector('.like')
  favoriteLabel(like, scene)
  like.onclick = () => favorite(scene)
  card.querySelector('.tile').onclick = () => player.open(playlist, scene)
  cards.set(scene, card)
  $('#grid').append(card)
  renderer.preview(card.querySelector('canvas'), scene)
}

for (const [id, name, symbol] of filters) {
  const button = document.createElement('button')
  button.dataset.filter = id
  button.innerHTML = icon(symbol) + name
  button.onclick = () => {
    filter(id)
    button.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: 'instant' })
  }
  $('#filters').append(button)
}

renderer.preview($('.hero canvas'), cover, true)
scenes.forEach(addScene)
function fromLocation() {
  const [collection, sceneId = ''] = location.hash.split('/')
  if (collection === '#sucre') filter('sucre', sceneId)
  else filter('all')
}
fromLocation()
window.addEventListener('hashchange', fromLocation)
$('.arrows [data-icon="left"]').onclick = () => showFeatured(-1)
$('.arrows [data-icon="right"]').onclick = () => showFeatured(1)
$('#save').onclick = () => favorite(featured)
$('#start').onclick = () => player.open(playlist.length ? playlist : scenes, featured)
$('#showAll').onclick = () => {
  filter('all')
  $('#filters').scrollLeft = 0
}
$('#shuffle').onclick = () => {
  const pool = playlist.length ? playlist : scenes
  player.open(pool, randomScene(pool, featured))
}

const dialog = $('#preferences')
$('#settings').onclick = () => dialog.showModal()
dialog.onclick = (e) => {
  if (e.target === dialog) dialog.close()
}
$('#wake-option').hidden = !navigator.wakeLock
for (const input of dialog.querySelectorAll('input,select')) {
  const key = input.name
  if (input.type === 'checkbox') input.checked = settings[key]
  else input.value = settings[key]
  input.onchange = () => {
    settings[key] = input.type === 'checkbox' ? input.checked : Number(input.value)
    persist()
    renderer.refresh()
  }
}

const volume = $('#preferences [name=volume]')
const showVolume = () => {
  $('#volume-value').textContent = volume.value + '%'
}
volume.oninput = showVolume
showVolume()
