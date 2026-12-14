import * as T from 'three'
import {
  V,
  PI,
  mix,
  clamp,
  group,
  box,
  oval,
  cyl,
  mesh,
  bake,
  plane,
  sign,
  lit,
  red,
  white,
  dark,
  steel,
} from './art'
import { person, stride, vehicle, animateCar } from './models'
import type { traffic } from './traffic'
import type { Physics } from './physics'
import type { sound } from './audio'
const blue = lit('#288aff', 3.3),
  cyan = lit('#41f5fb', 2),
  orange = lit('#ff7449', 2.4)
export function patrolCar() {
  const car = vehicle(0),
    decor = group(car),
    bar = group(car, 0, 1.525, 0.08)
  box(decor, steel, 0, 1.46, 0, 1.23, 0.1, 0.26)
  for (const s of [-1, 1]) {
    box(bar, s === 1 ? red : blue, s * 0.392, 0, 0, 0.49, 0.147, 0.26)
    box(decor, 0x126450, s * 0.922, 0.678, 0, 0.022, 0.28, 2.52)
    plane(decor, sign('پلیس', '#0b573d'), s * 0.941, 0.694, -0.39, 0.89, 0.23, (s * PI) / 2)
  }
  plane(decor, sign('پلیس', '#0b6146'), 0, 1.052, 1.91, 0.73, 0.202).rotation.x = -PI / 2
  bake(decor)
  bar.name = 'beacon'
  return car
}
function pulseProp(root: T.Object3D) {
  const g = group(root)
  box(g, 0x213451, 0, 0, 0, 0.097, 0.113, 0.39)
  box(g, 0x197e93, 0, -0.078, 0.108, 0.088, 0.15, 0.084).rotation.x = 0.32
  oval(g, cyan, 0, 0.054, -0.057, 0.042, 0.032, 0.091)
  cyl(g, blue, 0, 0, -0.195, 0.059, 0.036, 10).rotation.x = PI / 2
  return bake(g)
}
function arm(m: T.Object3D) {
  return m.children[0].children[0].children[2]
}
function pose(m: T.Object3D, prop: T.Group, punch: number, armed: boolean) {
  const a = arm(m),
    f = a.children[0]
  if (armed || punch > 0) {
    a.rotation.x = armed ? 1.36 : 1.55 * punch
    f.rotation.x = armed ? 0.1 : 1.73 * (1 - punch)
    a.rotation.z = 0.03
  } else a.rotation.z = 0.102
  prop.visible = armed
  if (armed) {
    prop.position.set(0, -0.32, -0.06)
    f.localToWorld(prop.position)
    prop.rotation.y = m.rotation.y
  }
}
export function streets(
  scene: T.Scene,
  ai: ReturnType<typeof traffic>,
  phy: Physics,
  audio: ReturnType<typeof sound>,
) {
  const state = { wanted: 0, armed: false, hurt: 0, hit: 0, capture: 0, attack: 0, pulse: 0, calm: 0 }
  const prop = pulseProp(scene)
  const people = ai.walkers.map((w) => {
    const gun = prop.clone()
    scene.add(gun)
    gun.visible = false
    return { w, gun, down: 0, angry: 0, rest: 0, health: 3, toss: new V() }
  })
  const effects = Array.from({ length: 18 }, () => {
    const beam = oval(scene, cyan, 0, 0, 0, 0.059, 0.059, 0.31)
    beam.visible = false
    return { beam, v: new V(), time: 0, bad: false }
  })
  const patrol = patrolCar(),
    officer = person(7)
  const cap = group(officer.children[0].children[0])
  cyl(cap, 0x1d4842, 0, 0.99, -0.029, 0.162, 0.109)
  box(cap, 0x1d4842, 0, 0.97, -0.17, 0.23, 0.041, 0.19)
  box(cap, 0x24604c, 0, 0.36, 0, 0.489, 0.45, 0.34)
  box(cap, 0xecc06b, -0.132, 0.48, -0.177, 0.074, 0.085, 0.014)
  bake(cap)
  scene.add(patrol, officer)
  patrol.visible = officer.visible = prop.visible = false
  let siren = 0,
    arrive = 0,
    phase = 0,
    foot = false
  function report(n: number) {
    if (!state.wanted) {
      arrive = 1.6
      foot = false
    }
    state.wanted = clamp(state.wanted + n, 1, 3)
    state.calm = 24 + state.wanted * 6
  }
  function clear() {
    Object.assign(state, {
      wanted: 0,
      armed: false,
      capture: 0,
      hit: 0,
      hurt: 0,
      attack: 0,
      pulse: 0,
      calm: 0,
    })
    for (const a of people) {
      a.w.busy = false
      a.w.m.rotation.x = 0
      a.w.m.position.y = 0.113
      a.w.m.rotation.y = a.w.dir > 0 ? PI : 0
      a.down = a.angry = a.rest = 0
      a.health = 3
      a.gun.visible = false
    }
    for (const f of effects) {
      f.time = 0
      f.beam.visible = false
    }
    patrol.visible = officer.visible = prop.visible = false
    foot = false
  }
  function knock(a: (typeof people)[number], vec: T.Vector3, amount: number) {
    a.health -= amount
    a.down = a.health <= 0 ? 6 : 1.72
    a.angry = a.health > 0 ? 11 : 0
    a.rest = 0.6
    a.w.busy = true
    a.toss.copy(vec).setY(0).normalize().multiplyScalar(3.2)
    a.w.m.rotation.y = Math.atan2(a.toss.x, a.toss.z)
    state.hit = 0.23
    audio.beep(121, 0.17, 0.19, 43, 'triangle')
  }
  function bolt(from: T.Vector3, vec: T.Vector3, bad: boolean) {
    const f = effects.find((e) => e.time <= 0)
    if (!f) return
    f.bad = bad
    f.beam.material = bad ? orange : cyan
    f.beam.visible = true
    f.beam.position.copy(from)
    f.beam.lookAt(from.clone().add(vec))
    f.v
      .copy(vec)
      .normalize()
      .multiplyScalar(bad ? 13 : 32)
    const range = f.v.clone().multiplyScalar(1.35)
    phy.clip(from, range)
    f.time = range.length() / f.v.length()
    audio.beep(bad ? 490 : 810, 0.28, 0.16, 93, 'triangle')
  }
  function attack(p: T.Vector3, yaw: number, shot: boolean) {
    if (state.attack > 0 || state.pulse > 0) return
    const dir = new V(-Math.sin(yaw), 0, -Math.cos(yaw))
    if (shot) {
      state.armed = true
      state.pulse = 0.275
      report(1)
      bolt(
        p
          .clone()
          .add(new V(Math.cos(yaw) * 0.24, 1.35, -Math.sin(yaw) * 0.24))
          .addScaledVector(dir, 0.72),
        dir,
        false,
      )
    } else {
      state.armed = false
      state.attack = 0.43
      audio.beep(133, 0.15, 0.101, 50)
      const target = people.find(
        (a) =>
          !a.down &&
          a.w.m.visible &&
          a.w.m.position.distanceTo(p) < 2.06 &&
          a.w.m.position.clone().sub(p).normalize().dot(dir) > 0.22,
      )
      if (target) {
        knock(target, dir, 1)
        report(1)
      }
    }
  }
  function update(
    dt: number,
    t: number,
    p: T.Vector3,
    car: boolean,
    speed: number,
    heading: number,
    safe: boolean,
    damage: (v: number) => void,
    jail: () => void,
  ) {
    for (const k of ['attack', 'pulse', 'hurt', 'hit'] as const) state[k] = Math.max(0, state[k] - dt)
    for (const a of people) {
      const { m } = a.w,
        d = p.distanceTo(m.position)
      a.gun.visible = false
      if (m.visible && !a.down && car && Math.abs(speed) > 2 && d < 2.8) {
        const rel = m.position
          .clone()
          .sub(p)
          .applyAxisAngle(new V(0, 1, 0), -heading)
        if (Math.abs(rel.x) < 1.17 && Math.abs(rel.z) < 2.51) {
          knock(a, m.position.clone().sub(p), 1)
          report(1)
        }
      }
      if (!a.w.busy) continue
      if (a.down > 0) {
        a.down = Math.max(0, a.down - dt)
        const k = clamp(Math.min((a.health <= 0 ? 6 : 1.72) - a.down, a.down) * 3.2, 0, 1)
        m.rotation.x = 1.54 * k
        m.position.y = 0.113 + 0.09 * k
        m.position.addScaledVector(a.toss, dt)
        a.toss.multiplyScalar(Math.exp(-4 * dt))
        if (a.down === 0 && a.health <= 0) {
          a.health = 3
          a.angry = 0
        }
        continue
      }
      if (a.angry > 0 && d < 38 && !safe) {
        a.angry -= dt
        a.rest -= dt
        const vec = p.clone().sub(m.position)
        vec.y = 0
        vec.normalize()
        m.rotation.y = Math.atan2(-vec.x, -vec.z)
        stride(m, t * 7, d > 13 ? 1.5 : 0)
        if (d > 13) m.position.addScaledVector(vec, dt * 1.6)
        pose(m, a.gun, 0, m.visible)
        if (a.rest <= 0 && d < 17) {
          bolt(
            m.position
              .clone()
              .add(new V(0, 1.15, 0))
              .addScaledVector(vec, 0.57),
            vec,
            true,
          )
          a.rest = 1.04
        }
      } else {
        a.angry = 0
        a.health = 3
        a.w.busy = false
        m.rotation.y = a.w.dir > 0 ? PI : 0
      }
    }
    for (const f of effects)
      if (f.time > 0) {
        const pos = f.beam.position,
          prev = pos.clone()
        pos.addScaledVector(f.v, Math.min(f.time, dt))
        f.time -= dt
        const line = new T.Line3(prev, pos)
        const hits = (v: T.Vector3, r: number) => {
          const center = v.clone()
          center.y += 1.09
          return line.closestPointToPoint(center, true, new V()).distanceTo(center) < r
        }
        if (f.bad) {
          if (!safe && hits(p, car ? 1.42 : 0.63)) {
            damage(car ? 12 : 21)
            f.time = 0
          }
        } else {
          const a = people.find((a) => !a.down && a.w.m.visible && hits(a.w.m.position, 0.64))
          if (a) {
            knock(a, f.v, 2)
            f.time = 0
            report(1)
          }
        }
        f.beam.visible = f.time > 0
      }
    if (!state.wanted) return
    const roadX = clamp(Math.round(p.x / 80) * 80, 0, 320)
    if (arrive > 0) {
      arrive -= dt
      if (arrive <= 0) {
        patrol.position.set(roadX + 2, 0.018, p.z + (p.z > eastBound ? -1 : 1) * 34)
        patrol.visible = true
      }
      return
    }
    const carPos = patrol.position,
      d = carPos.distanceTo(p)
    if (!safe && d < 35) state.calm = Math.max(5, state.calm - dt)
    else state.calm -= dt * 2
    if (state.calm <= 0) {
      clear()
      return
    }
    if ((siren -= dt) <= 0 && d < 75) {
      audio.beep(440, 0.62, 0.074, 852, 'triangle')
      siren = 0.83
    }
    patrol.getObjectByName('beacon')!.rotation.y = (Math.floor(t * 5) % 2) * PI
    if (!foot) {
      const target = p.clone()
      target.x = roadX + clamp(p.x - roadX, -5, 5)
      target.y = 0
      const crossing = clamp(Math.round(carPos.z / 96) * 96, -384, 672)
      if (Math.abs(carPos.x - roadX) > 12) {
        target.z = crossing
        if (Math.abs(carPos.z - crossing) > 1.3) target.x = carPos.x
      }
      const delta = target.sub(carPos)
      delta.y = 0
      const step = Math.min(
        (12 + state.wanted * 4) * dt,
        Math.max(0, delta.length() - (car ? 9.8 : 4.7)),
      )
      if (step > 0.001) {
        carPos.addScaledVector(delta.normalize(), step)
        patrol.rotation.y = Math.atan2(-delta.x, -delta.z)
        animateCar(patrol, step)
      }
      if (!safe && d < 17 && Math.abs(speed) < 5) {
        foot = true
        officer.visible = true
        officer.position.copy(carPos)
        officer.position.x += 1.75
      }
    } else {
      const delta = p.clone().sub(officer.position)
      delta.y = 0
      const gap = delta.length()
      if (gap > 28 || safe) {
        foot = false
        officer.visible = false
        state.capture = 0
        return
      }
      const walk = Math.min((4.8 + state.wanted * 0.6) * dt, Math.max(0, gap - 1.09))
      officer.rotation.y = Math.atan2(-delta.x, -delta.z)
      officer.position.addScaledVector(delta.normalize(), walk)
      phase += walk * 3
      stride(officer, phase, walk / dt)
      if (gap < (car ? 3 : 2.1) && Math.abs(speed) < 2.4) state.capture += dt
      else state.capture = Math.max(0, state.capture - 2 * dt)
      if (state.capture > 2.65) {
        clear()
        jail()
      }
    }
  }
  function player(hero: T.Group) {
    prop.visible = false
    if (hero.visible) pose(hero, prop, Math.sin((state.attack / 0.43) * PI), state.armed)
  }
  const eastBound = 700
  return { state, clear, report, update, attack, player, patrol, officer, people }
}
