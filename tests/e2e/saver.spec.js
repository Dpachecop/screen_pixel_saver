import { test, expect } from '@playwright/test'
import { scenes } from '../../src/domain/gallery.js'

const button = (page, name) => page.getByRole('button', { name, exact: true })
const frame = (page) =>
  page.locator('#player canvas:first-child').evaluate((canvas) => canvas.toDataURL())
const errors = new WeakMap()

test.beforeEach(async ({ page }) => {
  errors.set(page, [])
  page.on('pageerror', (error) => errors.get(page).push(error.message))
  await page.goto('/')
  await expect(page.locator('#grid .tile')).toHaveCount(scenes.length)
})

test.afterEach(({ page }) => {
  expect(errors.get(page)).toEqual([])
})

test('la galería cabe en pantalla y recuerda los favoritos', async ({ page }) => {
  await page.evaluate(() => document.fonts.ready)
  const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)
  expect(await fits()).toBe(true)
  await button(page, 'Colombia').click()
  await expect(page.locator('article:visible')).toHaveCount(13)
  await button(page.locator('#grid'), 'Favorita · Valle de Cocora').click()
  await page.reload()
  await button(page, 'Favoritas').click()
  await expect(page.locator('article:visible')).toHaveCount(1)
  await button(page.locator('#grid'), 'Favorita · Valle de Cocora').click()
  await expect(page.getByText('Todavía no tienes favoritas')).toBeVisible()
  await button(page, 'Ver todas las escenas').click()
  await expect(page.locator('article:visible')).toHaveCount(scenes.length)
  for (const width of [320, 768, 1024]) {
    await page.setViewportSize({ width, height: 800 })
    expect(await fits()).toBe(true)
    await expect(button(page, 'Destacada siguiente')).toBeInViewport()
  }
})

test('todas las escenas dibujan fotogramas distintos, se pausan y permiten volver', async ({ page }) => {
  await button(page, 'Destacada siguiente').click()
  await button(page, 'Iniciar').click()
  const player = page.locator('#player')
  await expect(player).toBeVisible()
  for (const { name } of scenes) {
    await expect(player.locator('h2')).toHaveText(name)
    const a = await frame(page)
    expect(a.length).toBeGreaterThan(9000)
    await expect.poll(() => frame(page), { message: name }).not.toEqual(a)
    await page.keyboard.press('ArrowRight')
  }
  await page.keyboard.press('Space')
  await expect(button(page, 'Reanudar')).toBeVisible()
  const paused = await frame(page)
  await page.waitForTimeout(250)
  expect(await frame(page)).toEqual(paused)
  await button(page, 'Reanudar').click()
  await expect.poll(() => frame(page)).not.toEqual(paused)
  await page.keyboard.press('Escape')
  await expect(player).toBeHidden()
  await expect(page.locator('audio,video,img')).toHaveCount(0)
})

test('guarda ajustes, oculta controles y limita la navegación al filtro activo', async ({
  page,
  isMobile,
}) => {
  await button(page, 'Ajustes').click()
  await page.getByRole('switch', { name: 'Mostrar reloj' }).click()
  await page.getByLabel('Velocidad').selectOption('0.5')
  await button(page, 'Listo').click()
  await page.reload()
  await button(page, 'Colombia').click()
  const start = button(page, 'Iniciar Catedral de Sincelejo')
  if (isMobile) await start.tap()
  else await start.click()
  await expect(page.locator('#player time')).toHaveText(/^\d\d:\d\d$/)
  await expect(page.locator('#player-tools')).toHaveCSS('opacity', '0', { timeout: 7500 })
  if (isMobile) {
    await page.touchscreen.tap(100, 100)
    await button(page, 'Escena anterior').tap()
  } else {
    await page.keyboard.press('ArrowLeft')
  }
  await expect(page.locator('#player h2')).toHaveText('Chiva de paseo')
  await button(page, 'Volver a la galería').click()
  await button(page, 'Ajustes').click()
  await expect(page.getByLabel('Velocidad')).toHaveValue('0.5')
})

test('con movimiento reducido la portada se detiene, pero se puede iniciar manualmente', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.reload()
  const portada = () => page.locator('.hero canvas:first-child').evaluate((canvas) => canvas.toDataURL())
  await expect.poll(async () => (await portada()).length).toBeGreaterThan(9000)
  const frozen = await portada()
  await page.waitForTimeout(300)
  expect(await portada()).toEqual(frozen)
  await button(page, 'Aleatorio').click()
  await expect(page.locator('#player h2')).not.toHaveText('Lago Sakura')
  const first = await frame(page)
  await expect.poll(() => frame(page)).not.toEqual(first)
})

test('el teclado activa el botón enfocado y devuelve el foco al salir', async ({ page }) => {
  const tile = button(page, 'Iniciar Atardecer en Cartagena')
  await tile.focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('#player')).toBeVisible()
  await button(page, 'Escena siguiente').focus()
  await page.keyboard.press('Space')
  await expect(page.locator('#player h2')).toHaveText('Gato espacial')
  await page.keyboard.press('Escape')
  await expect(tile).toBeFocused()
})

test('Sucre conserva el encuadre completo y su selección al girar la pantalla', async ({ page }) => {
  await page.goto('/#sucre')
  await expect(page.locator('article:visible')).toHaveCount(9)
  await expect(page.locator('.hero h2')).toHaveText('Catedral de Sincelejo')
  await button(page, 'Destacada siguiente').click()
  await expect(page.locator('.hero h2')).toHaveText('Fandango en Majagual')
  await button(page, 'Iniciar').click()
  const canvas = page.locator('#player canvas:first-child')
  for (const [width, height] of [
    [390, 844],
    [844, 390],
    [320, 600],
  ]) {
    await page.setViewportSize({ width, height })
    await expect(canvas).toHaveCSS('object-fit', 'contain')
    await expect(canvas).toBeInViewport({ ratio: 0.99 })
  }
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('#player h2')).toHaveText('Iguana de Sincelejo')
  await expect(page.locator('#sound')).toBeHidden()
  await button(page, 'Llenar pantalla').click()
  await expect(canvas).toHaveCSS('object-fit', 'cover')
  await button(page, 'Ver escena completa').click()
  await expect(canvas).toHaveCSS('object-fit', 'contain')
  await page.keyboard.press('Escape')
  await button(page, 'Lo-fi').click()
  await expect(page.locator('article:visible')).toHaveCount(11)
  await expect(page.locator('article:visible .badge')).toHaveCount(11)
})

test('el enlace de Comfasucre abre su portada en Sucre y espera a que el usuario inicie', async ({
  page,
}) => {
  await page.goto('/#sucre/comfasucre')
  await expect(button(page, 'Sucre')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.hero h2')).toHaveText('Comfasucre')
  await expect(page.locator('#player')).toBeHidden()
  const thumbnail = button(page, 'Iniciar Comfasucre').locator('canvas')
  await expect.poll(() => thumbnail.evaluate((c) => c.toDataURL().length)).toBeGreaterThan(9000)
  await button(page, 'Iniciar').click()
  await expect(page.locator('#player h2')).toHaveText('Comfasucre')
  await expect(button(page, 'Silenciar música')).toBeVisible()
  await page.keyboard.press('Escape')
  await button(page, 'Destacada anterior').click()
  await expect(page).toHaveURL(/#sucre\/iguana$/)
  await button(page, 'Todas').click()
  await expect(page).toHaveURL('/')
})

test('el audio solo suena en las escenas musicales y respeta pausa, silencio y salida', async ({
  page,
}) => {
  // Observa la salida real de Web Audio sin sustituir sintetizadores ni temporizadores.
  await page.addInitScript(() => {
    const connect = AudioNode.prototype.connect
    AudioNode.prototype.connect = function (destination, ...args) {
      if (destination === this.context.destination) {
        const meter = this.context.createAnalyser()
        connect.call(this, meter)
        window.meter = meter
      }
      return connect.call(this, destination, ...args)
    }
  })
  await page.reload()
  const state = () => page.evaluate(() => window.meter?.context.state)
  const level = () =>
    page.evaluate(() => {
      if (!window.meter) return 0
      const data = new Float32Array(window.meter.fftSize)
      window.meter.getFloatTimeDomainData(data)
      return data.reduce((max, x) => Math.max(max, Math.abs(x)), 0)
    })
  expect(await state()).toBeUndefined()
  await button(page, 'Iniciar').click()
  await expect.poll(level).toBeGreaterThan(0.0005)
  await page.keyboard.press('Space')
  await expect.poll(state).toBe('suspended')
  await page.keyboard.press('Space')
  await expect.poll(state).toBe('running')
  // Simula las dos transiciones de visibilidad con la señal de audio activa.
  const visibility = (hidden) =>
    page.evaluate((value) => {
      Object.defineProperty(document, 'hidden', { configurable: true, value })
      document.dispatchEvent(new Event('visibilitychange'))
    }, hidden)
  await visibility(true)
  await expect.poll(state).toBe('suspended')
  await visibility(false)
  await expect.poll(state).toBe('running')
  await page.keyboard.press('ArrowLeft')
  await expect(page.locator('#player h2')).toHaveText('Gigante azul')
  await expect.poll(level).toBeLessThan(0.0001)
  await page.keyboard.press('ArrowRight')
  await expect.poll(level).toBeGreaterThan(0.0005)
  await button(page, 'Silenciar música').click()
  await expect.poll(level).toBeLessThan(0.0001)
  await page.keyboard.press('Escape')
  await expect.poll(state).toBe('closed')
  await page.reload()
  await button(page, 'Iniciar').click()
  expect(await state()).toBeUndefined()
  await button(page, 'Activar música').click()
  await expect.poll(level).toBeGreaterThan(0.0005)
  await button(page, 'Volver a la galería').click()
  await expect.poll(state).toBe('closed')
})
