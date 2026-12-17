import { test, expect } from '@playwright/test'
import { scenes } from '../../src/domain/gallery.js'

const button = (page, name) => page.getByRole('button', { name, exact: true })
const frame = (page) => page.locator('#player canvas').evaluate((canvas) => canvas.toDataURL())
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
  await expect(page.locator('article:visible')).toHaveCount(4)
  await button(page, 'Favorita · Valle de Cocora').click()
  await page.reload()
  await button(page, 'Favoritas').click()
  await expect(page.locator('article:visible')).toHaveCount(1)
  await button(page, 'Favorita · Valle de Cocora').click()
  await expect(page.getByText('Todavía no tienes favoritas')).toBeVisible()
  await button(page, 'Ver todas las escenas').click()
  await expect(page.locator('article:visible')).toHaveCount(scenes.length)
  for (const width of [320, 768, 1024]) {
    await page.setViewportSize({ width, height: 800 })
    expect(await fits()).toBe(true)
    await expect(button(page, 'Destacada siguiente')).toBeInViewport()
  }
})

test('las doce escenas dibujan fotogramas distintos, se pausan y permiten volver', async ({ page }) => {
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
  const start = button(page, 'Iniciar Valle de Cocora')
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
  const portada = () => page.locator('.hero canvas').evaluate((canvas) => canvas.toDataURL())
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
