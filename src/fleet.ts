import * as T from 'three'
import {
  V,
  PI,
  mix,
  clamp,
  group,
  box,
  cyl,
  mesh,
  oval,
  rod,
  plane,
  white,
  red,
  warm,
  dark,
  steel,
  bake,
  sign,
  lit,
} from './art'
import { points, at, east, west, offshore, islandAt } from './places'
import { kandura } from './story'
import { person, stride } from './models'
const pearl = 0xf5ebd6,
  navy = 0x143346,
  coral = 0xcf4935
function boat(wood: boolean) {
  const g = new T.Group(),
    hull = group(g)
  const shape = new T.Shape()
  shape.moveTo(-1.16, 2.52)
  shape.lineTo(-1.25, -0.36)
  shape.quadraticCurveTo(-1.23, -1.92, 0, -3.18)
  shape.quadraticCurveTo(1.23, -1.92, 1.25, -0.36)
  shape.lineTo(1.16, 2.52)
  shape.closePath()
  for (const [y, scale, c, depth] of [
    [-0.26, 0.89, navy, 0.4],
    [0.08, 0.94, wood ? 0x93492b : pearl, 0.47],
    [0.48, 1, wood ? 0x287a8a : coral, 0.17],
    [0.66, 0.958, wood ? 0xc58546 : pearl, 0.085],
  ]) {
    const part = mesh(
      hull,
      new T.ExtrudeGeometry(shape, {
        depth,
        bevelSegments: 2,
        steps: 1,
        bevelSize: 0.06,
        bevelThickness: 0.045,
      }),
      c,
      0,
      y,
      0,
    )
    part.rotation.x = -PI / 2
    part.scale.set(scale, -scale, 1)
  }
  for (const s of [-1, 1]) {
    for (let j = 0; j < 4; j++)
      cyl(hull, steel, s * (j === 3 ? 0.92 : 1.16), 0.979, 2.15 - j * 1.25, 0.027, 0.51)
    rod(hull, steel, new V(s * 1.16, 1.21, 2.15), new V(s * 1.16, 1.21, -0.35), 0.034)
    rod(hull, steel, new V(s * 1.16, 1.21, -0.35), new V(s * 0.92, 1.21, -1.6), 0.034)
    rod(hull, steel, new V(s * 0.92, 1.21, -1.6), new V(0, 1.21, -2.99), 0.034)
    box(hull, wood ? navy : 0xc43e2d, s * 0.55, 0.91, 0.41, 0.69, 0.32, 0.52)
    box(hull, wood ? navy : 0xb72d24, s * 0.55, 1.17, 0.69, 0.69, 0.63, 0.16)
    box(hull, s === 1 ? red : white, s * 1.05, 1.27, -0.55, 0.14, 0.08, 0.19)
  }
  box(hull, steel, 0, 0.62, 2.79, 0.65, 1.05, 0.51)
  oval(hull, navy, 0, 1.14, 2.76, 0.39, 0.245, 0.37)
  box(hull, wood ? navy : pearl, 0, 1.12, -0.45, 1.92, 0.8, 0.44)
  box(hull, 0x325263, 0, 1.73, -0.55, 2, 0.48, 0.083).rotation.x = 0.39
  if (wood) {
    for (const s of [-1, 1])
      for (const z of [-0.79, 1.92]) cyl(hull, 0x975227, 1.057 * s, 1.73, z, 0.072, 2.04)
    box(hull, pearl, 0, 2.75, 0.58, 2.36, 0.18, 3.12)
    cyl(hull, steel, 0, 3.38, -0.47, 0.05, 1.4)
    oval(hull, warm, 0, 4.12, -0.47, 0.12, 0.17, 0.12)
    plane(hull, sign('مروارید', '#156072'), 0, 0.55, 2.65, 1.9, 0.33)
    hull.scale.set(1.34, 1.04, 1.57)
  } else plane(hull, sign('موج', '#ac3724'), 0, 0.52, 2.65, 1.68, 0.37)
  bake(hull)
  return g
}
function jet() {
  const g = new T.Group(),
    h = group(g)
  const coat = 0x859eac,
    trim = 0x304e67
  oval(h, coat, 0, 1.48, -0.4, 1.13, 1.01, 6.65)
  oval(h, trim, 0, 2.19, -1.72, 0.761, 0.71, 2.34)
  oval(h, 0x1b3444, 0, 2.32, -1.65, 0.746, 0.62, 1.94)
  for (const s of [-1, 1]) {
    const wing = new T.Shape()
    wing.moveTo(0.54 * s, 2.8)
    wing.lineTo(6.32 * s, -2.21)
    wing.lineTo(6.5 * s, -3.3)
    wing.lineTo(0.54 * s, -3.63)
    wing.closePath()
    const w = mesh(
      h,
      new T.ExtrudeGeometry(wing, {
        depth: 0.168,
        bevelThickness: 0.073,
        bevelSize: 0.083,
        bevelSegments: 2,
      }),
      coat,
      0,
      1.34,
      0,
    )
    w.rotation.x = -PI / 2
    box(h, coral, s * 6.28, 1.65, 2.85, 0.19, 0.56, 1.26).rotation.z = -s * 0.32
    oval(h, s > 0 ? red : white, s * 6.39, 1.84, 2.84, 0.103, 0.08, 0.21)
    oval(h, trim, s * 0.873, 1.43, 1.7, 0.76, 0.799, 3.91)
    cyl(h, steel, s * 0.799, 1.43, 5.25, 0.65, 1.16, 18, 0.82).rotation.x = PI / 2
    cyl(h, dark, s * 0.799, 1.43, 5.86, 0.51, 0.1, 18).rotation.x = PI / 2
    box(h, coat, s * 1.32, 1.76, 5.3, 3.4, 0.15, 1.29).rotation.y = -s * 0.32
    rod(h, steel, new V(s * 0.91, 1.29, 1.14), new V(s * 1.49, 0.34, 1.14), 0.089)
    cyl(h, dark, s * 1.5, 0.32, 1.14, 0.32, 0.22, 14).rotation.z = PI / 2
  }
  box(h, trim, 0, 2.89, 4.7, 0.27, 3.3, 1.79).rotation.x = 0.47
  box(h, coral, 0, 4.32, 5.42, 0.308, 0.32, 1.98).rotation.x = 0.05
  cyl(h, steel, 0, 0.83, -3.36, 0.119, 1.14)
  cyl(h, dark, 0, 0.29, -3.36, 0.29, 0.26, 16).rotation.z = PI / 2
  bake(h)
  return g
}
export function fleet(scene: T.Scene) {
  const craft = [boat(false), boat(true), jet()]
  const spawn = [at(-26.1, 77), at(-27.3, 88), at(361, -341)]
  const wake = group(scene)
  const foam = new T.MeshBasicMaterial({
    color: 0xafebdf,
    transparent: true,
    opacity: 0.43,
    depthWrite: false,
  })
  for (let i = 0; i < 36; i++)
    for (const side of [-1, 1])
      oval(
        wake,
        foam,
        side * (0.57 + i * 0.1),
        0,
        2 + i * 0.34,
        0.082 + 0.012 * i,
        0.03,
        0.47 + 0.036 * i,
      )
  bake(wake, false)
  const pilots = [person(), kandura()]
  scene.add(...pilots)
  const exhaust = group(craft[2])
  for (const s of [-1, 1]) oval(exhaust, lit('#56deff', 2), s * 0.8, 1.43, 6, 0.45, 0.45, 1.04)
  let i = -1,
    speed = 0,
    yaw = 0,
    bank = 0,
    alt = 0,
    landing = false
  const reset = () => {
    craft.forEach((v, j) => {
      scene.add(v)
      v.position.copy(spawn[j])
      v.position.y = j === 2 ? 0 : -0.58
      v.rotation.set(0, j === 2 ? PI : 0.82, 0, 'YXZ')
    })
    i = -1
    speed = alt = bank = 0
    landing = false
  }
  reset()
  function mount(id: number, p: T.Vector3) {
    i = id
    speed = 0
    alt = 0
    landing = false
    bank = 0
    yaw = craft[i].rotation.y
    p.copy(craft[i].position)
    return yaw
  }
  function leave(p: T.Vector3) {
    if (i < 0) return
    if (i === 2) p.x -= 3
    else if (p.x > -31 && Math.abs(p.z - spawn[i].z) < 8) p.copy(i === 0 ? points.pier : points.ferry)
    else p.x -= 2.2
    p.y = 0
    i = -1
    speed = 0
  }
  function nearest(p: T.Vector3) {
    return craft.findIndex(
      (v, j) =>
        p.distanceTo(v.position) < (j === 2 ? 5 : 3.85) ||
        (j < 2 &&
          v.position.distanceTo(spawn[j]) < 4 &&
          p.distanceTo(j ? points.ferry : points.pier) < 3.1),
    )
  }
  function move(p: T.Vector3, dt: number, forward: number, turn: number, brake: boolean) {
    if (i === 2) {
      if (landing) {
        const target = spawn[2],
          d = Math.hypot(p.x - target.x, p.z - target.z)
        if (d > 1) {
          yaw = Math.atan2(p.x - target.x, p.z - target.z)
          speed = clamp(d * 0.66, 7, 92)
          alt = Math.min(96, d * 0.32)
          bank *= 0.89
        } else {
          speed = alt = 0
          landing = false
          p.copy(target)
          yaw = PI
        }
      } else {
        speed = clamp(speed + dt * (forward * 23 - (brake ? 27 : forward ? 0 : 1.2)), 0, 74)
        if (alt > 2) speed = Math.max(21, speed)
        const target = alt > 2 ? clamp(52 + speed * 0.63, 65, 112) : speed > 15 ? 80 : 0
        alt = mix(alt, target, dt * 1.15)
        if (alt > 12) {
          yaw += turn * dt * 1.31
          bank = mix(bank, turn * 0.62, dt * 4)
        }
        if (p.x < offshore + 14 || p.x > 396 || p.z < west + 10 || p.z > east - 12) {
          yaw = Math.atan2(p.x - 50, p.z - 100)
          bank = 0.56
        }
      }
      p.x = clamp(p.x - Math.sin(yaw) * speed * dt, offshore, 405)
      p.z = clamp(p.z - Math.cos(yaw) * speed * dt, west, east)
      p.y = alt
    } else {
      const top = i ? 12 : 26
      speed = clamp(
        speed + dt * (forward * (i ? 5.2 : 10) - speed * (brake ? 3.5 : forward ? 0.16 : 0.58)),
        -5,
        top,
      )
      yaw += turn * dt * (i ? 0.7 : 1.42)
      bank = mix(bank, -turn * speed * 0.006, dt * 4)
      const x = p.x,
        z = p.z
      p.x = clamp(x - Math.sin(yaw) * speed * dt, offshore, -22)
      p.z = clamp(z - Math.cos(yaw) * speed * dt, west, east)
      if ((p.z < -286 && p.x > -52) || islandAt(p, 2)) {
        p.x = x
        p.z = z
        speed *= -0.23
      }
      p.y = -0.58
    }
    const m = craft[i]
    m.position.copy(p)
    m.rotation.set(
      i === 2 ? (landing ? -0.11 : alt > 2 && alt < 58 ? 0.2 : 0) : 0.004 * speed,
      yaw,
      bank,
      'YXZ',
    )
    return yaw
  }
  function draw(p: T.Vector3, t: number, fp: boolean, arab: boolean) {
    const pilot = pilots[Number(arab)]
    pilots[Number(!arab)].visible = false
    craft.forEach((m, j) => {
      m.visible = p.distanceTo(m.position) < 305 && !(i === j && fp)
      if (j !== 2) {
        m.position.y = -0.56 + 0.07 * Math.sin(t * 1.89 + j)
        m.rotation.x = (i === j ? speed * 0.004 : 0) + 0.017 * Math.sin(t * 1.7)
      }
    })
    exhaust.visible = i === 2 && speed > 14
    exhaust.scale.z = 1
    pilot.visible = i >= 0 && i !== 2 && !fp
    wake.visible = pilot.visible && speed > 1
    if (pilot.visible) {
      const m = craft[i]
      pilot.position.set(-0.4, 0.48, 0.36).applyQuaternion(m.quaternion).add(m.position)
      pilot.rotation.y = yaw
      stride(pilot, 0, 0, false, true)
      wake.position.copy(m.position)
      wake.position.y = -0.526
      wake.rotation.y = yaw
      wake.scale.z = Math.min(1.45, speed * 0.08)
    }
  }
  return {
    get id() {
      return i
    },
    get angle() {
      return yaw
    },
    get speed() {
      return speed
    },
    get airborne() {
      return alt > 1
    },
    get landing() {
      return landing
    },
    land() {
      if (i === 2) landing = true
    },
    mount,
    leave,
    move,
    nearest,
    craft,
    spawn,
    draw,
    reset,
  }
}
