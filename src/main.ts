import '@fontsource-variable/vazirmatn'
import '@fontsource/barlow-condensed/latin-700.css'
import './style.css'
import * as T from 'three'
import { game } from './game'
import { interfaceFor } from './ui'
async function main() {
  const canvas = document.querySelector<HTMLCanvasElement>('#scene')!
  await Promise.all([
    document.fonts.load('700 18px "Vazirmatn Variable"', 'بندر'),
    document.fonts.load('700 24px "Barlow Condensed"'),
  ])
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.shadowMap.type = T.PCFSoftShadowMap
  const g = await game(renderer),
    { s, camera } = g
  let scale = 1,
    lastQuality = -1,
    frames = 0
  function resize() {
    const q = s.quality
    if (q !== lastQuality) {
      scale = [0.7, 1, 1.3, 1.75][q]
      lastQuality = q
      renderer.shadowMap.enabled = q > 0
      const { shadow } = g.sky.sun
      shadow.mapSize.setScalar([512, 1536, 2048, 3072][q])
      shadow.map?.dispose()
      shadow.map = null
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, scale))
    renderer.setSize(innerWidth, innerHeight, false)
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
  }
  resize()
  const draw = interfaceFor(g, resize)
  addEventListener('resize', resize)
  let last = performance.now(),
    nextScale = 6
  function render(t: number) {
    const dt = Math.max(0.001, (t - last) * 0.001)
    last = t
    g.tick(dt)
    draw()
    if (++frames === 3) {
      document.querySelector('#load')?.remove()
      s.ready = true
    }
    if (s.time > nextScale && s.fps) {
      const before = scale
      if (s.fps < 29) scale = Math.max(0.55, scale - 0.1)
      else if (s.fps > 52) scale = Math.min([0.76, 1, 1.4, 1.9][s.quality], scale + 0.055)
      if (before !== scale) resize()
      nextScale = s.time + 4
    }
    requestAnimationFrame(render)
  }
  render(last)
}
main().catch((e) => {
  console.error(e)
  document.querySelector('#load p')!.textContent = 'خطای اجرا • ' + e.message
})
