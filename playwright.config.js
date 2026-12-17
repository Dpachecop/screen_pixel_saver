import { defineConfig } from '@playwright/test'
import { existsSync } from 'node:fs'

const port = 4173
const executablePath =
  process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ||
  (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined)

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 45000,
  workers: 2,
  use: {
    browserName: 'chromium',
    launchOptions: { executablePath },
    baseURL: 'http://127.0.0.1:' + port,
  },
  projects: [
    { name: 'pc', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'telefono', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
  ],
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --strictPort --bypass-lock --port ' + port,
    url: 'http://127.0.0.1:' + port,
    reuseExistingServer: false,
    gracefulShutdown: { signal: 'SIGTERM', timeout: 5000 },
  },
})
