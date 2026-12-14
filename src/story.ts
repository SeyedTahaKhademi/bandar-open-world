import * as T from 'three'
import {
  V,
  PI,
  mix,
  clamp,
  group,
  box,
  plane,
  oval,
  cyl,
  mesh,
  rod,
  bake,
  warm,
  steel,
  white,
  dark,
  lit,
  sign,
  texture,
} from './art'
import { person, stride } from './models'
export function kandura() {
  const actor = person(0),
    hip = actor.children[0],
    torso = hip.children[0],
    robe = group(torso)
  const ivory = 0xfff9e6,
    cloth = 0xe5e5dd
  for (const s of [-1, 1]) {
    const arm = torso.children[s < 0 ? 1 : 2],
      fore = arm.children[0]
    cyl(arm, ivory, 0, -0.158, 0, 0.112, 0.431, 14, 0.91)
    oval(arm, ivory, 0, -0.017, 0, 0.115, 0.122, 0.119)
    cyl(fore, ivory, 0, -0.116, -0.024, 0.09, 0.282, 14, 1.08).rotation.x = 0.18
    cyl(fore, cloth, 0, -0.24, -0.05, 0.094, 0.035, 12)
  }
  const top = cyl(robe, ivory, 0, 0.29, 0, 0.264, 0.63, 22, 0.988)
  top.scale.z *= 0.737
  oval(robe, ivory, 0, 0.555, 0, 0.295, 0.116, 0.19)
  cyl(robe, cloth, 0, 0.647, 0, 0.147, 0.072)
  box(robe, 0xc0ad81, 0, 0.48, -0.197, 0.02, 0.28, 0.009)
  for (let i = 0; i < 4; i++) oval(robe, 0x927c47, 0, 0.59 - i * 0.069, -0.204, 0.013, 0.013, 0.011)
  const skirt = group(hip)
  cyl(skirt, ivory, 0, -0.313, 0, 0.361, 0.934, 24, 0.698).scale.z *= 0.839
  for (let j = 0; j < 20; j++) {
    const a = (j * PI) / 10
    rod(
      skirt,
      cloth,
      new V(Math.sin(a) * 0.343, -0.762, Math.cos(a) * 0.285),
      new V(Math.sin(a) * 0.237, 0.103, Math.cos(a) * 0.209),
      0.016,
      6,
      0.45,
    )
  }
  oval(robe, ivory, 0, 0.967, -0.033, 0.196, 0.137, 0.203)
  const drape = cyl(robe, ivory, 0, 0.744, 0.142, 0.248, 0.42, 18, 0.59)
  drape.scale.z *= 0.379
  for (const s of [-1, 1])
    rod(robe, cloth, new V(s * 0.065, 0.942, 0.184), new V(s * 0.104, 0.542, 0.232), 0.017, 8, 1.31)
  for (const s of [-1, 1])
    oval(robe, ivory, 0.144 * s, 0.737, 0.025, 0.077, 0.3, 0.139).rotation.z = s * 0.21
  for (let j = 0; j < 2; j++) cyl(robe, 0x151925, 0, 0.973 + j * 0.046, -0.036, 0.203, 0.038, 24)
  bake(robe)
  bake(skirt)
  return actor
}
const ease = (v: number) => {
  const a = clamp(v, 0, 1)
  return a * a * (3 - 2 * a)
}
export function taxi(scene: T.Scene) {
  const guest = person(2)
  scene.add(guest)
  const door = group(scene),
    panel = group(door),
    opening = group(scene)
  box(panel, 0xf2eee3, 0, 0.67, 0.514, 0.09, 0.55, 1.032)
  box(panel, dark, 0, 0.56, 0.52, 0.109, 0.054, 1.026)
  box(panel, 0x394550, 0, 1.175, 0.51, 0.04, 0.392, 0.988)
  box(panel, 0xededde, 0, 1.391, 0.52, 0.065, 0.06, 1.06)
  for (const z of [0.026, 1]) box(panel, 0xedece4, 0, 1.18, z, 0.079, 0.423, 0.064)
  bake(panel)
  box(opening, 0x151b20, 0, 0.739, 0, 0.045, 0.477, 1.005)
  box(opening, 0x1d2630, 0, 1.12, 0, 0.039, 0.41, 0.958)
  bake(opening)
  opening.visible = false
  let mode = '',
    t = 0,
    side = 1,
    heading = 0
  const pavement = new V(),
    seat = new V(),
    outside = new V()
  function start(gettingIn: boolean, p: T.Vector3, yaw: number, sidewalk: T.Vector3) {
    t = 0
    mode = gettingIn ? 'in' : 'out'
    heading = yaw
    pavement.copy(sidewalk)
    const right = new V(Math.cos(yaw), 0, -Math.sin(yaw))
    side = right.dot(pavement.clone().sub(p)) > 0 ? 1 : -1
    const local = (x: number, y: number, z: number) =>
      new V(side * x, y, z).applyAxisAngle(new V(0, 1, 0), yaw).add(p)
    door.position.copy(local(0.91, 0, 0.015))
    opening.position.copy(local(0.93, 0, 0.53))
    opening.rotation.y = yaw
    seat.copy(local(0.401, -0.26, 0.527))
    outside.copy(local(1.47, 0.05, 0.79))
  }
  function draw(dt: number, p: T.Vector3, yaw: number, waiting: T.Vector3 | undefined, riding: boolean) {
    if (!mode) {
      door.visible = false
      opening.visible = false
      guest.visible = !!waiting || riding
      if (waiting) {
        guest.position.copy(waiting)
        guest.rotation.y = waiting.x < 0 ? -1.35 : 1.35
        stride(guest, dt, 0)
      }
      if (riding) {
        guest.position
          .set(side * 0.379, -0.245, 0.534)
          .applyAxisAngle(new V(0, 1, 0), yaw)
          .add(p)
        guest.rotation.y = yaw
        stride(guest, 0, 0, false, true)
      }
      return false
    }
    t += dt
    const f = clamp(t / 3.3, 0, 1),
      k = mode === 'in' ? f : 1 - f
    const walk = ease(k / 0.57),
      sit = ease((k - 0.57) / 0.27)
    guest.visible = true
    door.visible = f < 0.94 && f > 0.04
    door.rotation.y = heading + side * 1.1 * (ease((k - 0.11) / 0.29) - ease((k - 0.8) / 0.182))
    guest.position.lerpVectors(pavement, outside, walk).lerp(seat, sit)
    opening.visible = Math.abs(door.rotation.y - heading) > 0.18
    const direction = outside
      .clone()
      .sub(pavement)
      .multiplyScalar(mode === 'in' ? 1 : -1)
    const a = Math.atan2(-direction.x, -direction.z)
    guest.rotation.y = a + Math.atan2(Math.sin(heading - a), Math.cos(heading - a)) * sit
    stride(guest, t * 10, walk > 0.02 && walk < 0.995 ? 1.58 : 0, false, sit > 0.33)
    guest.children[0].children[0].rotation.x -= Math.sin(sit * PI) * 0.58
    if (f >= 1) {
      mode = ''
      opening.visible = door.visible = false
      return true
    }
    return false
  }
  function camera(cam: T.PerspectiveCamera, p: T.Vector3) {
    const f = t / 3.3
    const rel = new V(side * 5.4, 2.13, 3.98 - f * 1.86).applyAxisAngle(new V(0, 1, 0), heading)
    cam.position.copy(p).add(rel)
    const target = p.clone().lerp(guest.position, 0.53)
    target.y += 0.88
    cam.lookAt(target)
  }
  return {
    get mode() {
      return mode
    },
    start,
    draw,
    camera,
    clear() {
      mode = ''
      opening.visible = guest.visible = door.visible = false
    },
  }
}
const rug = new T.MeshStandardMaterial({
  map: texture(512, 512, (c) => {
    c.fillStyle = '#17554f'
    c.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 4; i++) {
      c.strokeStyle = i % 2 ? '#e4bc69' : '#851c16'
      c.lineWidth = 4
      c.strokeRect(9 + i * 6, 9 + i * 6, 494 - i * 12, 494 - i * 12)
    }
    c.translate(256, 256)
    for (let j = 0; j < 16; j++) {
      c.rotate(PI / 8)
      c.fillStyle = j % 2 ? '#e4b66e' : '#ac4e36'
      c.beginPath()
      c.moveTo(0, -173)
      c.lineTo(-27, -65)
      c.lineTo(0, 0)
      c.lineTo(27, -65)
      c.fill()
    }
  }),
})
export function interiors() {
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(54, 1, 0.05, 30)
  scene.background = new T.Color(0x282e36)
  const sun = new T.PointLight(0xffcd86, 24, 16)
  sun.position.set(1, 3.6, 0.9)
  scene.add(sun, new T.HemisphereLight(0xfff1de, 0xa4a8b8, 1.88))
  const rooms = ['prayer', 'jail', 'house', 'meal'].map((type) => {
    const g = group(scene),
      mosque = type === 'prayer',
      cell = type === 'jail'
    box(g, cell ? 0x686b72 : 0xd9ae79, 0, -0.12, 0, 14, 0.2, 13)
    for (const s of [-1, 1]) box(g, cell ? 0x7d858b : 0xd4b484, s * 6, 2.62, 0, 0.28, 5.4, 11)
    box(g, cell ? 0x747c82 : 0xeacba1, 0, 2.5, -4.5, 12, 5, 0.31)
    box(g, 0x534135, 0, 4.92, 0, 12, 0.23, 11)
    if (cell) {
      for (let j = -12; j <= 12; j++) cyl(g, steel, j * 0.47, 2.12, 1.93, 0.035, 4.51)
      for (let h of [0.3, 1.8, 3.5]) box(g, dark, 0, h, 1.93, 11.8, 0.07, 0.07)
      box(g, steel, 0, 3, -4.26, 2.43, 1.21, 0.19)
      for (let i = -3; i <= 3; i++) box(g, 0xabbccb, i * 0.3, 3, -4.15, 0.18, 1, 0.11)
      box(g, dark, -2, 0.33, -2, 2, 0.61, 3.7)
      box(g, 0xaea798, -2, 0.71, -2, 2, 0.16, 3.7)
    } else {
      for (let j = -2; j <= 2; j++) {
        const x = j * 2.35
        box(g, 0x126566, x, 1.3, -4.28, 1.96, 2.65, 0.21)
        oval(g, 0x126566, x, 2.61, -4.28, 0.98, 1.13, 0.14)
        box(g, 0x233d48, x, 1.42, -4.14, 1.59, 2.48, 0.21)
        oval(g, 0x233d48, x, 2.61, -4.14, 0.795, 0.931, 0.13)
        cyl(g, 0xcb9e51, x, 3.65, -3.62, 0.023, 2)
        cyl(g, warm, x, 2.71, -3.62, 0.14, 0.42, 8)
        if (mosque) {
          for (let k = -1; k <= 1; k++)
            plane(g, rug, j * 1.5, 0.018, k * 2.36, 1.43, 2.31).rotation.x = -PI / 2
        }
      }
      if (!mosque) {
        plane(g, rug, 0, 0.012, 0, 4.72, 4.41).rotation.x = -PI / 2
        box(g, 0x9d4731, -0.38, 0.36, -2.61, 4.52, 0.68, 1.15)
        box(g, 0x953c2d, -0.38, 1, -3, 4.5, 0.9, 0.42)
        for (let j = 0; j < 5; j++)
          box(g, j % 2 ? 0xebc178 : 0x168083, -2 + j * 0.82, 0.97, -2.6, 0.69, 0.66, 0.23).rotation.z =
            0.15
        if (type === 'meal') {
          cyl(g, 0x713b29, -0.9, 0.45, 0.21, 0.56, 0.87, 18)
          cyl(g, 0xefddb0, -0.9, 0.91, 0.21, 0.45, 0.046, 20)
          for (let k = 0; k < 8; k++)
            oval(
              g,
              k % 2 ? 0x993c21 : 0xf8bd41,
              -0.92 + 0.19 * Math.cos(k),
              0.99,
              0.23 + 0.18 * Math.sin(k),
              0.1,
              0.08,
              0.105,
            )
        } else {
          box(g, 0x89533b, 3.5, 0.46, -2.1, 2.25, 0.84, 3.84)
          box(g, 0xf1dfbc, 3.5, 0.92, -2.1, 2.24, 0.22, 3.82)
          box(g, 0x308580, 3.5, 1.035, -1.69, 2.23, 0.09, 2.87)
        }
      }
    }
    return bake(g, false)
  })
  const figures = [person(0), kandura()]
  scene.add(...figures)
  const snack = group(scene)
  oval(snack, 0xd18d35, 0, 0, 0, 0.105, 0.093, 0.092)
  oval(snack, 0xc3491a, 0, 0, 0, 0.108, 0.023, 0.099)
  function render(renderer: T.WebGLRenderer, aspect: number, type: string, t: number, arab: boolean) {
    const idx = ['prayer', 'jail', 'house', 'meal'].indexOf(type)
    rooms.forEach((g, i) => (g.visible = i === idx))
    const m = figures[Number(arab)]
    figures.forEach((a) => (a.visible = m === a))
    m.rotation.y = idx === 0 ? 0 : PI - 0.27
    m.position.set(0, 0.026, 0)
    stride(m, t * 2, 0)
    const hips = m.children[0],
      body = hips.children[0],
      arm = body.children[2]
    snack.visible = idx === 3
    if (idx === 0) {
      const bow = ease((t - 1.3) / 0.72) - ease((t - 2.9) / 0.71)
      const knee = ease((t - 3.95) / 0.74) - ease((t - 8.74) / 0.83)
      const prostrate =
        ease((t - 4.65) / 0.64) -
        ease((t - 5.8) / 0.61) +
        ease((t - 6.75) / 0.66) -
        ease((t - 7.95) / 0.63)
      body.rotation.x = -bow * 1.24 - prostrate * 1.82
      hips.position.y -= knee * 0.576
      for (const i of [1, 2]) {
        hips.children[i].rotation.x = knee * 0.7
        hips.children[i].children[0].rotation.x = -2.21 * knee
        const a = body.children[i]
        a.rotation.x = bow * 1.31 + prostrate * 2.15 + 0.09
        a.children[0].rotation.x = 0.29 + 0.58 * knee
      }
      cam.position.set(2.9, 1.54, 2.91)
    } else if (idx === 3) {
      const lift = (1 - Math.cos(t * PI * 1.51)) * 0.5
      arm.rotation.x = 0.43 + lift * 0.51
      arm.children[0].rotation.x = 0.84 + lift * 1.57
      snack.position.set(0, -0.31, -0.098)
      arm.children[0].localToWorld(snack.position)
      cam.position.set(0.44, 1.69, 2.84)
    } else cam.position.set(idx === 1 ? 0.13 : 1.43, 1.7, idx === 1 ? 4.15 : 4.29)
    cam.aspect = aspect
    cam.updateProjectionMatrix()
    cam.lookAt(0, idx === 0 ? 0.73 : 1, 0)
    renderer.render(scene, cam)
  }
  return { render }
}
