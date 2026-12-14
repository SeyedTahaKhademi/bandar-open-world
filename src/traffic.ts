import * as T from 'three'
import { V, PI, random, clamp } from './art'
import { green } from './city'
import { vehicle, animateCar, person, stride } from './models'
import type { Physics } from './physics'
export function traffic(scene: T.Scene, phy: Physics) {
  const rng = random(12)
  const cars = Array.from({ length: 44 }, (_, i) => {
    const axis = i % 5 === 4,
      dir = i % 2 === 0 ? -1 : 1,
      id = [3, 1, 0, 2, 5, 0, 1, 4, 0, 3, 2][i % 11]
    const lane = axis ? (Math.floor(i / 5) - 4) * 96 : Math.floor(i / 12) * 80
    const m = vehicle(id, true)
    scene.add(m)
    m.rotation.y = axis ? (-dir * PI) / 2 : dir < 0 ? 0 : PI
    const p = m.position
    if (axis) p.set((i * 37) % 316, 0, lane + dir * 3.47)
    else p.set(lane - dir * 3.53, 0, i === 0 ? 36 : i === 1 ? 10 : ((i * 173 + 330) % 918) - 459)
    const col = phy.block(p.x, p.z, 1.8, id === 4 ? 8.6 : 4.4, 1.5, m.rotation.y)
    return { axis, dir, id, m, p, cruise: 7 + rng() * 6, speed: 5, col }
  })
  const walkers = Array.from({ length: 40 }, (_, i) => {
    const m = person(1 + (i % 6))
    scene.add(m)
    const dir = i % 3 === 0 ? 1 : -1
    m.position.set(
      i % 2 ? 9.12 + rng() * 1.1 : -11.9 + rng() * 2,
      0.113,
      i === 0 ? 38 : i === 1 ? 46 : i === 2 ? 16 : rng() * 860 - 430,
    )
    m.rotation.y = dir > 0 ? PI : 0
    return { m, dir, busy: false, v: 0.82 + rng() * 0.82, phase: rng() * 12 }
  })
  function update(p: T.Vector3, tm: number, dt: number, q: number, day: number) {
    for (let i = 0; i < cars.length; i++) {
      const c = cars[i],
        { axis, dir, m } = c,
        here = c.p
      const distance = p.distanceTo(here)
      m.visible = distance < 110 + q * 30 && i < (q === 0 ? 13 : q === 1 ? 29 : 44) * (0.62 + 0.38 * day)
      if (c.col.isEnabled() !== (m.visible && distance < 22))
        c.col.setEnabled(m.visible && distance < 22)
      const coord = axis ? 'x' : 'z',
        across = axis ? 'z' : 'x',
        span = axis ? 80 : 96
      let gap = Infinity
      if (green(tm) === axis) {
        const to = (((-here[coord] * dir) % span) + span) % span
        if (to > 9) gap = to - 10 - (c.id === 4 ? 2 : 0)
      }
      function obstacle(other: T.Vector3, len: number) {
        if (Math.abs(here[across] - other[across]) < 2.35) {
          const forward = (other[coord] - here[coord]) * dir
          if (forward > 0) gap = Math.min(gap, forward - len - (c.id === 4 ? 2 : 0))
        }
      }
      obstacle(p, 4.9)
      if (m.visible)
        for (const car of cars)
          if (car !== c && car.m.visible && axis === car.axis) obstacle(car.p, car.id === 4 ? 7.3 : 5.2)
      const target = clamp(gap * 1.52, 0, c.cruise)
      c.speed += clamp(target - c.speed, -dt * 12, dt * 3.65)
      here[coord] += dir * c.speed * dt
      const min = axis ? -4 : -467,
        max = axis ? 322 : 467
      if (here[coord] < min) here[coord] = max
      if (here[coord] > max) here[coord] = min
      if (m.visible) {
        if (distance < 22) c.col.setTranslation({ x: here.x, y: 0.6, z: here.z })
        animateCar(m, dt * c.speed, 0, target < c.speed || c.speed < 0.3)
      }
    }
    walkers.forEach(({ m, dir, v }, i) => {
      const d = p.distanceTo(m.position)
      m.visible = d < (q ? 82 : 42) && i < (q ? 40 : 18) * (0.6 + 0.4 * day)
      if (walkers[i].busy) return
      const speed = d < 1.6 ? 0 : v
      m.position.z += dir * dt * speed
      if (Math.abs(m.position.z) > 430) m.position.z *= -0.996
      if (m.visible) {
        walkers[i].phase += speed * dt * 4.4
        stride(m, walkers[i].phase, speed)
      }
    })
  }
  return { update, cars, walkers }
}
