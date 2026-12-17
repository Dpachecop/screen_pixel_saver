// Iconos propios de 24 unidades. El dibujo hereda el color del control.
const paths = {
  pin: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  tune: 'M9 17.5a3.5 2.5 0 1 1-7 0 3.5 2.5 0 1 1 7 0ZM21 15a3.5 2.5 0 1 1-7 0 3.5 2.5 0 1 1 7 0ZM9 17.5V6l12-3v12M9 10l12-3',
  sound: 'M3 9h4l5-5v16l-5-5H3zM15.5 8.5a5 5 0 0 1 0 7M18.5 5a10 10 0 0 1 0 14',
  mute: 'M3 9h4l5-5v16l-5-5H3zM16 10l5 5m0-5-5 5',
  fit: 'M2 5h20v14H2zM6 12h12M9 9l-3 3 3 3m6-6 3 3-3 3',
  crop: 'M5 3v16h16M3 5h16v16',

  heart:
    'M20.6 4.9a5.5 5.5 0 0 0-7.8 0l-.8.9-.9-.9a5.5 5.5 0 0 0-7.8 7.8l8.7 8.5 8.6-8.5a5.5 5.5 0 0 0 0-7.8Z',
  shuffle:
    'M3 6h2c5.6 0 8.2 12 14 12h2m-3-3 3 3-3 3M3 18h2c2.1 0 3.8-1.7 5.2-3.6M14 9.5C15.5 7.6 16.8 6 19 6h2m-3-3 3 3-3 3',
  settings:
    'M9.6 3.6 10.2 2h3.6l.6 1.6 2.2 1.3 1.8-.3 1.9 3.2-1.2 1.5v2.5l1.2 1.5-1.9 3.2-1.8-.3-2.2 1.3-.6 1.7h-3.6l-.6-1.7-2.2-1.3-1.8.3-1.9-3.2 1.2-1.5V9.3L3.7 7.8l1.9-3.2 1.8.3ZM15 10.6a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  grid: 'M4 3h5q1 0 1 1v5q0 1-1 1H4q-1 0-1-1V4q0-1 1-1Zm11 0h5q1 0 1 1v5q0 1-1 1h-5q-1 0-1-1V4q0-1 1-1ZM4 14h5q1 0 1 1v5q0 1-1 1H4q-1 0-1-1v-5q0-1 1-1Zm11 0h5q1 0 1 1v5q0 1-1 1h-5q-1 0-1-1v-5q0-1 1-1Z',
  nature: 'M2 20 10 4l4.4 8.8L17 8l5 12ZM7 10l2 2 2-2 2 1M14.4 12.8 11 20',
  calm: 'M21 13.1A9 9 0 0 1 10.9 3a9.1 9.1 0 1 0 10.1 10.1ZM17.5 2.5v6m-3-3h6M21 9v2m-1-1h2',
  fun: 'M8 6h8c3 0 4 1.6 4.6 4.6l1.1 6.3c.5 3.4-2.1 4.2-4.2 2l-2.4-2.6H8.9l-2.4 2.6c-2.1 2.2-4.7 1.4-4.2-2l1.1-6.3C4 7.6 5 6 8 6Zm-.5 3v4m-2-2h4m5.5.9h.2m2.2-2.1h.2',
  play: 'M6 4.9c0-1.5 1.3-2.2 2.6-1.4l12 7.1c1.2.7 1.2 2.1 0 2.8l-12 7.1C7.3 21.3 6 20.6 6 19.1Z',
  pause: 'M5 4h5v16H5zM14 4h5v16h-5z',
  left: 'm15 6-6 6 6 6',
  right: 'm9 6 6 6-6 6',
  close: 'M6 6l12 12M18 6 6 18',
  expand: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
  shrink: 'M3 9h6V3m6 0v6h6m0 6h-6v6m-6 0v-6H3',
  back: 'M4 12h16M11 5l-7 7 7 7',
}

export function icon(name) {
  if (name === 'colombia') return '<span class="flag" aria-hidden="true"></span>'
  if (name === 'sparkle')
    return '<svg aria-hidden="true" viewBox="0 0 20 20"><path fill="currentColor" d="M8 2h2v4h2v2h2v2h3v2h-3v2h-2v2h-2v4H8v-4H6v-2H4v-2H1v-2h3V8h2V6h2zM16 0h2v2h2v2h-2v2h-2V4h-2V2h2z"/></svg>'
  const fill = ['play', 'pause'].includes(name)
  const box = name === 'settings' ? '1 0 22 21' : '0 0 24 24'
  return `<svg aria-hidden="true" viewBox="${box}" fill="${fill ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="${fill ? 0 : 1.85}" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`
}

export function setButton(element, symbol, label) {
  element.innerHTML = icon(symbol)
  element.setAttribute('aria-label', label)
  element.title = label
}
