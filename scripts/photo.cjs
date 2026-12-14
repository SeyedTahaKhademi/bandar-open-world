const { chromium } = require('playwright-core')
;(async () => {
  const b = await chromium.launch({
    executablePath: '/usr/bin/google-chrome',
    args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
  })
  try {
    const p = await b.newPage({ viewport: { width: 1440, height: 810 } })
    p.on('pageerror', (e) => console.error(e.message))
    await p.goto('http://127.0.0.1:4196/')
    await p.waitForSelector('#hud', { timeout: 60000 })
    await p.waitForSelector('#load', { state: 'detached', timeout: 60000 })
    await p.waitForTimeout(3000)
    await p.screenshot({ path: 'screenshot.jpg', quality: 92 })
  } finally {
    await b.close()
  }
})()
