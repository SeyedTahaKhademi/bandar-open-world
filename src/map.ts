import { type Game, point, jobs, pearls, cafe, dealer, fuelStop } from './game'
import { places, islands, offshore, east, west } from './places'
import { PI, clamp } from './art'
import type { Vector3 } from 'three'
export function chart(g: Game, canvas: HTMLCanvasElement, big = false) {
  const c = canvas.getContext('2d')!,
    { p, s, tr } = g
  let zoom = 1,
    tx = 0,
    ty = 0,
    w = 0,
    h = 0
  function coords(v: Vector3) {
    const a = big ? -PI / 2 : s.yaw,
      dx = v.x - tx,
      dz = v.z - ty
    return [
      w / 2 + zoom * (dx * Math.cos(a) - dz * Math.sin(a)),
      h / 2 + zoom * (dx * Math.sin(a) + dz * Math.cos(a)),
    ]
  }
  function route(dest: Vector3) {
    if (s.craft >= 0 || dest.x < -19 || p.x < -20) return [p, dest]
    const sx = clamp(Math.round(p.x / 80), 0, 4) * 80,
      ex = clamp(Math.round(dest.x / 80), 0, 4) * 80
    const zz = clamp(Math.round(p.z / 96), -4, 4) * 96
    return [
      p,
      point(sx, p.z),
      ...(sx === ex ? [] : [point(sx, zz), point(ex, zz)]),
      point(ex, dest.z),
      dest,
    ]
  }
  function draw() {
    w = canvas.clientWidth
    h = canvas.clientHeight
    if (!w || !h) return
    if (canvas.width !== w * 2 || canvas.height !== h * 2) {
      canvas.width = w * 2
      canvas.height = h * 2
    }
    c.setTransform(2, 0, 0, 2, 0, 0)
    zoom = big ? Math.min(w / 1335, h / 905) : w / (s.craft === 2 ? 510 : g.aboard() ? 238 : 151)
    tx = big ? -10 : p.x
    ty = big ? 144 : p.z
    const gradient = c.createLinearGradient(0, 0, 0, h)
    gradient.addColorStop(0, '#1c4253')
    gradient.addColorStop(1, '#0d2b3c')
    c.fillStyle = gradient
    c.fillRect(0, 0, w, h)
    if (big) {
      c.lineWidth = 0.5
      c.strokeStyle = '#e7eac911'
      for (let i = 12; i < w; i += 40) {
        c.beginPath()
        c.moveTo(i, 0)
        c.lineTo(i, h)
        c.stroke()
      }
      for (let i = 12; i < h; i += 40) {
        c.beginPath()
        c.moveTo(0, i)
        c.lineTo(w, i)
        c.stroke()
      }
    }
    c.save()
    c.translate(w / 2, h / 2)
    c.rotate(big ? -PI / 2 : s.yaw)
    c.scale(zoom, zoom)
    c.translate(-tx, -ty)
    c.fillStyle = '#205065'
    c.fillRect(-52, -480, 460, 1248)
    for (const i of islands) {
      c.fillStyle = '#beab7a'
      c.beginPath()
      c.arc(i.x, i.z, i.r, 0, 2 * PI)
      c.fill()
      c.fillStyle = '#4c776b'
      c.beginPath()
      c.arc(i.x, i.z, i.r * 0.84, 0, 2 * PI)
      c.fill()
    }
    c.fillStyle = '#435457'
    c.fillRect(-19, -480, 420, 1248)
    c.fillRect(-48, -480, 36, 192)
    c.fillStyle = '#a5a58b'
    c.fillRect(-20, -288, 3, 1056)
    for (let i = 0; i < 5; i++)
      for (let j = -5; j < 8; j++) {
        const x = i * 80,
          z = j * 96
        if (i === 4) {
          c.fillStyle = '#849297'
          c.fillRect(316, z, 8, 96)
          c.fillStyle = '#222b39'
          c.fillRect(353, z, 30, 96)
          c.fillStyle = '#83919a'
          c.fillRect(367, z + 13, 2, 48)
          c.fillStyle = '#293e49'
          c.fillRect(331, z + 9, 16, 78)
          continue
        }
        c.fillStyle = i === 2 && j === -1 ? '#537364' : '#27333e'
        c.fillRect(x + 8, z + 8, 64, 80)
        c.fillStyle = '#3c4853'
        for (let k = 0; k < 4; k++) {
          c.fillRect(x + 12, z + 11 + k * 19, 19, 16)
          c.fillRect(x + 49, z + 11 + k * 19, 19, 16)
        }
        c.fillStyle = '#55616b'
        c.fillRect(x + 35, z + 11, 10, 75)
        c.fillStyle = i === 0 ? '#cbc3ac' : '#939c9e'
        c.fillRect(x - 4, z, 8, 96)
        c.fillRect(x - 4, z - 3, 80, 6)
      }
    c.strokeStyle = '#ffb43b'
    c.lineWidth = (big ? 3 : 3.2) / zoom
    c.lineCap = 'round'
    c.lineJoin = 'round'
    c.beginPath()
    route(g.dest()).forEach((v) => c.lineTo(v.x, v.z))
    c.stroke()
    c.restore()
    function dot(v: Vector3, color: string, r: number, symbol = '', sq = false) {
      const [x, y] = coords(v)
      c.save()
      c.translate(x, y)
      c.fillStyle = color
      c.strokeStyle = '#12212b'
      c.lineWidth = 1.6
      c.beginPath()
      if (sq) {
        c.rotate(PI / 4)
        c.rect(-r * 0.8, -r * 0.8, r * 1.6, r * 1.6)
        c.rotate(-PI / 4)
      } else c.arc(0, 0, r, 0, 2 * PI)
      c.fill()
      c.stroke()
      if (symbol) {
        c.fillStyle = '#102131'
        c.font = 'bold ' + r * 1.23 + 'px Arial'
        c.textAlign = 'center'
        c.textBaseline = 'middle'
        c.fillText(symbol, 0, 1)
      }
      c.restore()
    }
    for (let i = 0; i < pearls.length; i++)
      if (!g.stats.found.includes(i)) dot(pearls[i], '#4de9d7', big ? 4 : 3, '', true)
    if (big) {
      for (const [index, i] of islands.entries()) {
        const [u, v] = coords(point(i.x, i.z))
        c.fillStyle = '#b9e8e5'
        c.textAlign = 'center'
        c.font = '500 12px "Vazirmatn Variable"'
        c.fillText(
          index ? tr('جزیرهٔ مروارید', 'Pearl Island') : tr('جزیرهٔ فانوس', 'Beacon Island'),
          u,
          v + i.r * zoom + 16,
        )
      }
      for (const car of g.cars) dot(car.m.position, '#f8f6e8', 3)
      jobs.forEach((v, i) => dot(v.route[0], '#ecac50', 10, String(i + 1), true))
      c.fillStyle = '#b9dbe4'
      c.textAlign = 'center'
      c.font = '600 13px "Vazirmatn Variable"'
      c.fillText(tr('خلیج فارس', 'P E R S I A N   G U L F'), w / 2, h / 2 + 394 * zoom)
    } else for (const v of g.ai.cars) if (v.m.visible) dot(v.p, '#ecf0e2', 1.65)
    dot(fuelStop, '#addeb9', big ? 9 : 5, 'F')
    dot(cafe, '#ffb088', big ? 9 : 5, '+')
    dot(dealer, '#afccfc', big ? 9 : 5, '$')
    for (const [v, fa, en, label] of places.slice(1, 10)) {
      if (v === places[6][0]) continue
      dot(v, '#84dcd0', big ? 9 : 5, label)
    }
    for (const vessel of g.boats.craft) dot(vessel.position, '#dbedfb', 3)
    if (g.street.patrol.visible) dot(g.street.patrol.position, '#ff424d', 6, 'P')
    for (const a of g.street.people) if (a.angry > 0) dot(a.w.m.position, '#ff6a5a', 3)
    dot(g.dest(), '#ffbd50', big ? 9 : 6, '', true)
    const [x, y] = coords(p)
    c.save()
    c.translate(x, y)
    c.rotate(big ? -s.yaw - PI / 2 : 0)
    c.fillStyle = '#fff'
    c.strokeStyle = '#101822'
    c.lineWidth = 2
    c.beginPath()
    c.moveTo(0, -10)
    c.lineTo(7, 8)
    c.lineTo(0, 5)
    c.lineTo(-7, 8)
    c.closePath()
    c.stroke()
    c.fill()
    c.restore()
    c.fillStyle = 'white'
    c.font = 'bold 11px Arial'
    c.textAlign = 'center'
    if (!big) {
      const r = w / 2 - 13
      c.fillText('N', w / 2 + Math.cos(s.yaw) * r, h / 2 + Math.sin(s.yaw) * r + 4)
    } else c.fillText('N  ↑', w - 29, 23)
  }
  if (big)
    canvas.onclick = (e) => {
      const b = canvas.getBoundingClientRect()
      const x = clamp(tx + (h / 2 - (e.clientY - b.top)) / zoom, offshore, 385),
        z = clamp(ty + (e.clientX - b.left - w / 2) / zoom, west, east)
      let v = point(x, z)
      for (const loc of [...places.map((a) => a[0]), ...pearls])
        if (loc.distanceTo(v) * zoom < 14) v = loc
      if (v.x === x && v.z === z && x > 10) {
        const xx = clamp(Math.round(x / 80) * 80, 0, 320),
          zz = clamp(Math.round(z / 96) * 96, -384, 672)
        v = Math.abs(x - xx) < Math.abs(z - zz) ? point(xx, z) : point(x, zz)
      }
      s.gps = v
      draw()
    }
  return draw
}
