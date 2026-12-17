import { preferences } from '../domain/gallery.js'

const key = 'pixeluna:settings:v1'

export function readSettings() {
  try {
    return preferences(JSON.parse(localStorage.getItem(key)))
  } catch {
    return preferences()
  }
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(key, JSON.stringify(settings))
    return true
  } catch {
    return false
  }
}
