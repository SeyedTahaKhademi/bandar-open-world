import * as T from 'three'
import {
  V,
  PI,
  group,
  box,
  plane,
  cyl,
  rod,
  oval,
  bake,
  mesh,
  shadow,
  texture,
  steel,
  dark,
  white,
  red,
  lit,
  warm,
} from './art'
const tyre = 0x141519,
  metal = 0xa9aeb3
const glass = new T.MeshStandardMaterial({
  color: 0x283941,
  roughness: 0.19,
  metalness: 0.21,
  transparent: true,
  opacity: 0.66,
  side: T.DoubleSide,
})
const plate = new T.MeshBasicMaterial({
  map: texture(256, 52, (c) => {
    c.fillStyle = '#efece3'
    c.fillRect(0, 0, 256, 52)
    c.fillStyle = '#1150a4'
    c.fillRect(0, 0, 24, 52)
    c.fillStyle = 'white'
    c.font = '11px Arial'
    c.fillText('I.R.', 2, 32)
    c.fillText('IRAN', 0, 45)
    c.fillStyle = '#15161c'
    c.font = 'bold 34px "Vazirmatn Variable"'
    c.fillText('۴۸  ب  ۳۲۷', 33, 38)
    c.fillRect(201, 0, 2, 52)
    c.font = 'bold 15px "Vazirmatn Variable"'
    c.fillText('ایران', 213, 16)
    c.font = 'bold 25px "Vazirmatn Variable"'
    c.fillText('۸۴', 211, 46)
  }),
})
// Cross sections run from the front bumper through the rear deck.
function body(g: T.Group, paint: THREEPaint, rows: number[][]) {
  const pos: number[] = [],
    idx: number[] = []
  rows.forEach(([z, w, b, t], j) => {
    const profile = [
      [-w * 0.91, b],
      [-w, b + 0.12],
      [-w, t - 0.086],
      [-w * 0.89, t],
      [0, t + 0.021],
      [w * 0.89, t],
      [w, t - 0.086],
      [w, b + 0.12],
      [w * 0.91, b],
    ]
    for (const [x, y] of profile) pos.push(x, y, z)
    for (let i = 0; j && i < 8; i++) {
      const k = j * 9 + i
      idx.push(k - 9, k, k - 8, k, k + 1, k - 8)
    }
  })
  for (let i = 1; i < 8; i++) {
    const e = (rows.length - 1) * 9
    idx.push(0, i, i + 1, e, e + i + 1, e + i)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2))
  geo.setIndex(idx)
  geo.computeVertexNormals()
  mesh(g, geo, paint)
}
type THREEPaint = number | T.Material
export const names = ['Peugeot 405', 'Peugeot 206', 'Zamyad 24', 'Samand Taxi', 'Bandar Bus', 'Pars']
export const paints = [0xefe9dc, 0xb62624, 0x1261bc, 0xf5b425, 0x458481, 0x333d47]
const cache = new Map<number, T.Group>()
const brake = lit('#ff2516', 3)
export function vehicle(id: number, simple = false) {
  const key = id + Number(simple) * 10
  if (cache.has(key)) return cache.get(key)!.clone()
  const car = new T.Group(),
    shell = group(car),
    g = group(shell),
    paint = new T.MeshStandardMaterial({
      color: paints[id],
      roughness: 0.3,
      metalness: 0.24,
      side: T.DoubleSide,
    })
  const short = id === 1,
    pickup = id === 2,
    bus = id === 4
  const end = short ? 1.82 : pickup ? 2.45 : 2.24
  if (bus) {
    box(g, paint, 0, 1.58, 0, 2.52, 2.69, 8.52)
    box(g, 0x213241, 0, 2.04, 0, 2.56, 1.21, 8.57)
    for (let i = -4; i <= 4; i++) box(g, dark, 0, 2.04, i, 2.61, 1.24, 0.084)
    box(g, 0xeccf91, 0, 1.29, 0, 2.59, 0.18, 8.6)
    box(g, white, 0, 0.68, -4.31, 2, 0.19, 0.06)
    box(g, red, 0, 0.64, 4.31, 2, 0.19, 0.05)
  } else {
    body(g, paint, [
      [-2.2, 0.78, 0.26, 0.745],
      [-2.09, 0.875, 0.22, 0.85],
      [-1.16, 0.906, 0.21, 0.98],
      [-0.65, 0.91, 0.2, 0.974],
      [0.96, 0.906, 0.2, 1.005],
      [end - 0.14, 0.874, 0.23, 1.036],
      [end, 0.815, 0.29, 0.975],
    ])
    const roof = pickup ? 1.78 : short ? 1.49 : 1.425,
      back = pickup ? 0.23 : short ? 1.18 : 0.82,
      tail = pickup ? 0.34 : short ? 1.68 : 1.55
    body(g, glass, [
      [-1.21, 0.833, 0.898, 0.987],
      [-0.45, 0.716, 0.974, roof - 0.045],
      [back, 0.709, 0.98, roof - 0.041],
      [tail, 0.806, 0.946, 1.026],
    ])
    for (const s of [-1, 1]) {
      const arch = group(g, s * 0.89, 0, 0)
      for (const z of [-1.379, short ? 1.127 : 1.365]) {
        const f = mesh(
          arch,
          new T.TorusGeometry(pickup ? 0.398 : 0.349, 0.033, 5, 16, PI),
          0x242429,
          0,
          pickup ? 0.363 : 0.317,
          z,
        )
        f.rotation.y = PI / 2
      }
    }
    body(g, paint, [
      [-0.48, 0.716, roof - 0.061, roof - 0.014],
      [-0.28, 0.73, roof - 0.071, roof + 0.01],
      [back - 0.05, 0.722, roof - 0.07, roof],
      [back + 0.064, 0.719, roof - 0.07, roof - 0.023],
    ])
    if (pickup) {
      box(g, dark, 0, 1.08, 1.31, 1.49, 0.045, 2.01)
      for (const s of [-1, 1]) box(g, paint, s * 0.826, 1.15, 1.38, 0.14, 0.4, 2.16)
      box(g, paint, 0, 1.14, end - 0.05, 1.78, 0.41, 0.13)
    }
    for (const s of [-1, 1]) {
      const r = (x: number, y: number, z: number) => new V(s * x, y, z)
      rod(g, paint, r(0.844, 0.937, -1.23), r(0.7, roof, -0.45), 0.049)
      rod(g, dark, r(0.852, 0.93, 0.091), r(0.7, roof, 0.15), 0.056)
      rod(g, paint, r(0.842, 0.949, tail), r(0.69, roof, back), 0.101)
      rod(g, dark, r(0.855, 0.953, -1.2), r(0.85, 0.992, tail), 0.026)
      box(g, dark, s * 0.908, 0.523, 0, 0.029, 0.064, end * 1.7)
      box(g, dark, s * 0.919, 0.299, 0.025, 0.042, 0.083, 2.06)
      box(g, dark, s * 0.937, 0.997, -0.81, 0.3, 0.135, 0.173)
      box(g, metal, s * 0.954, 1.012, -0.711, 0.22, 0.091, 0.012)
      box(g, dark, s * 0.901, 0.87, -0.026, 0.041, 0.045, 0.18)
      if (!pickup) box(g, dark, s * 0.901, 0.877, 0.914, 0.04, 0.044, 0.168)
      if (!simple) {
        for (let z of [-1.035, 0.13, 1.064]) box(g, 0x444648, s * 0.91, 0.72, z, 0.009, 0.46, 0.015)
        for (let z of [-0.26, 0.66]) {
          box(g, 0x363139, s * 0.415, 0.865, z, 0.59, 0.65, 0.26).rotation.x = 0.15
          oval(g, 0x332f36, s * 0.415, 1.21, z + 0.04, 0.185, 0.135, 0.102)
        }
      }
      box(g, white, s * 0.594, 0.732, -2.182, 0.43, 0.164, 0.069)
      box(g, 0xe98b27, s * 0.812, 0.734, -2.145, 0.07, 0.155, 0.091)
      box(g, 0x761b20, s * 0.596, 0.813, end - 0.008, 0.485, 0.225, 0.083)
      box(g, red, s * 0.6, 0.842, end + 0.036, 0.449, 0.076, 0.013)
      box(g, 0xf1ad64, s * 0.758, 0.767, end + 0.042, 0.122, 0.057, 0.022)
      box(g, metal, s * 0.45, 0.778, end + 0.045, 0.136, 0.045, 0.02)
    }
    for (let s of [-1, 1]) {
      const z = s === 1 ? end : -2.2
      box(g, dark, 0, 0.431, z, 1.696, 0.15, 0.13)
      box(g, paint, 0, 0.319, z, 1.62, 0.105, 0.1)
      box(g, dark, 0, 0.619, z, 0.586, 0.163, 0.028)
      plane(g, plate, 0, 0.62, z + s * 0.023, 0.527, 0.124, s === 1 ? 0 : PI)
    }
    box(g, dark, 0, 0.778, -2.21, 0.728, 0.17, 0.033)
    for (let j = 0; j < 3; j++) box(g, metal, 0, 0.737 + j * 0.041, -2.234, 0.678, 0.012, 0.02)
    box(g, metal, 0, 0.789, -2.25, 0.076, 0.095, 0.03)
    box(g, dark, 0, 0.941, end, 0.225, 0.035, 0.034)
    box(g, metal, -0.601, 0.657, end + 0.033, 0.24, 0.028, 0.018)
    box(g, dark, 0, 0.508, end + 0.025, 1.63, 0.022, 0.021)
    box(g, metal, 0, 0.87, end + 0.014, 0.078, 0.09, 0.024)
    cyl(g, steel, -0.613, 0.239, end, 0.049, 0.216).rotation.x = PI / 2
    if (id === 3) {
      box(g, 0xe2a51c, 0, roof + 0.102, 0, 0.59, 0.16, 0.29)
      box(g, white, 0, roof + 0.112, 0.157, 0.49, 0.089, 0.02)
    }
  }
  bake(g, !simple)
  const wheels = group(car),
    tire = group(wheels)
  const r = bus ? 0.49 : pickup ? 0.366 : 0.321
  cyl(tire, tyre, 0, 0, 0, r, 0.222, simple ? 10 : 20).rotation.z = PI / 2
  cyl(tire, metal, 0, 0, 0, r * 0.67, 0.232, 16).rotation.z = PI / 2
  cyl(tire, steel, 0, 0, 0, r * 0.55, 0.239, 14).rotation.z = PI / 2
  if (!simple)
    for (let i = 0; i < 6; i++)
      box(tire, 0xbbbdbe, 0, 0, 0, 0.247, 0.038, r * 1.18).rotation.x = (i * PI) / 6
  cyl(tire, metal, 0, 0, 0, r * 0.23, 0.259).rotation.z = PI / 2
  bake(tire, !simple)
  for (let i = 0; i < 4; i++) {
    const t = i ? tire.clone() : tire
    t.position.set(
      (i % 2 ? -1 : 1) * (bus ? 1.14 : 0.858),
      r,
      bus ? (i < 2 ? -2.76 : 2.73) : i < 2 ? -1.379 : short ? 1.127 : 1.365,
    )
    if (i) wheels.add(t)
  }
  const tail = group(shell)
  if (!bus) for (let s of [-1, 1]) box(tail, brake, s * 0.585, 0.814, end + 0.065, 0.45, 0.138, 0.02)
  tail.visible = false
  const reverse = group(shell)
  if (!bus) box(reverse, white, 0, 0.39, end + 0.08, 0.45, 0.072, 0.02)
  reverse.visible = false
  const amber = lit('#ff8c17', 2.5)
  const indicators = group(shell)
  for (const s of [-1, 1]) {
    const flank = group(indicators)
    box(flank, amber, s * 0.77, 0.765, end + 0.066, 0.165, 0.074, 0.048)
    box(flank, amber, s * 0.789, 0.729, -2.208, 0.091, 0.143, 0.03)
    flank.visible = false
  }
  shadow(car, 0, 0, bus ? 4.7 : 3.37, bus ? 12 : 6.25)
  cache.set(key, car)
  return car.clone()
}
export function animateCar(car: T.Group, travel: number, steer = 0, braking = false, reverse = false) {
  const [body, wheels] = car.children
  wheels.children.forEach((w, i) => {
    w.rotation.order = 'YXZ'
    w.rotation.x -= travel / 0.32
    if (i < 2) w.rotation.y = steer
  })
  body.rotation.z = steer * 0.09
  body.rotation.x = braking ? -0.023 : 0
  body.children[1].visible = braking
  body.children[2].visible = reverse
  body.children[3].children.forEach(
    (m, i) => (m.visible = (i === 0 ? steer > 0.14 : steer < -0.14) && performance.now() % 760 < 390),
  )
}
const logo = new T.MeshStandardMaterial({
  transparent: true,
  map: texture(256, 256, (c) => {
    c.beginPath()
    c.arc(128, 96, 72, 0, PI * 2)
    c.clip()
    c.fillStyle = '#ffae61'
    c.fillRect(0, 0, 256, 100)
    for (let i = 0; i < 6; i++) {
      c.fillStyle = i % 2 ? '#eca768' : '#fae3b4'
      c.fillRect(0, 103 + i * 11, 256, 7)
    }
    c.beginPath()
    c.moveTo(32, 115)
    c.lineTo(122, 57)
    c.lineTo(135, 91)
    c.lineTo(205, 73)
    c.lineTo(221, 119)
    c.fillStyle = '#252a31'
    c.fill()
  }),
})
const heroPrint = new T.MeshStandardMaterial({
  transparent: true,
  map: texture(256, 64, (c) => {
    c.font = 'bold 46px "Barlow Condensed"'
    c.fillStyle = '#f9e3be'
    c.textAlign = 'center'
    c.fillText('B A N D A R', 128, 45)
  }),
})
const npcCache = new Map<number, T.Group>()
export function person(id = 0) {
  if (npcCache.has(id)) return npcCache.get(id)!.clone()
  const root = new T.Group(),
    hips = group(root, 0, 0.915, 0),
    torso = group(hips),
    upper = group(torso)
  const skin = id % 2 ? 0xa66949 : 0xb97854,
    hair = 0x211c1c,
    cloth = [0x202633, 0xb9844c, 0x216464, 0x9a4534, 0xe2d3bb, 0x323d56, 0x87556a][id % 7],
    pants = id ? 0x343448 : 0xa58c68
  oval(upper, pants, 0, -0.045, 0, 0.205, 0.135, 0.142)
  const shirt = cyl(upper, cloth, 0, 0.28, 0, 0.229, 0.59, 16, 1.09)
  shirt.scale.z *= 0.66
  oval(upper, cloth, 0, 0.55, -0.01, 0.285, 0.106, 0.157)
  oval(upper, cloth, 0, 0.038, 0, 0.234, 0.054, 0.157)
  cyl(upper, skin, 0, 0.667, -0.01, 0.092, 0.183)
  cyl(upper, cloth, 0, 0.634, -0.01, 0.128, 0.051)
  oval(upper, skin, 0, 0.816, -0.032, 0.128, 0.177, 0.142)
  oval(upper, skin, 0, 0.752, -0.083, 0.105, 0.113, 0.103)
  oval(upper, skin, 0, 0.79, -0.172, 0.028, 0.034, 0.045)
  oval(upper, hair, 0, 0.881, -0.011, 0.141, 0.129, 0.15)
  oval(upper, hair, 0, 0.829, 0.041, 0.136, 0.123, 0.111)
  for (let s of [-1, 1]) {
    oval(upper, skin, s * 0.128, 0.792, -0.016, 0.027, 0.046, 0.026)
    oval(upper, hair, s * 0.057, 0.831, -0.158, 0.032, 0.011, 0.008)
    oval(upper, hair, s * 0.122, 0.848, -0.054, 0.017, 0.066, 0.055)
  }
  if (!id) {
    for (let i = 0; i < 4; i++) {
      const belt = cyl(upper, i % 2 ? 0x292c35 : 0x252731, 0, 0.06 + i * 0.022, 0, 0.233, 0.022, 18)
      belt.scale.z *= 0.667
    }
    oval(upper, hair, -0.026, 0.966, -0.052, 0.137, 0.071, 0.134)
    oval(upper, hair, 0.036, 0.954, -0.108, 0.104, 0.052, 0.086)
    oval(upper, 0x402a22, 0, 0.703, -0.112, 0.1, 0.049, 0.079)
    plane(upper, logo, 0, 0.357, 0.167, 0.323, 0.32)
    plane(upper, heroPrint, 0, 0.265, 0.17, 0.253, 0.061)
  }
  bake(upper)
  for (let s of [-1, 1]) {
    const thigh = group(hips, s * 0.119, -0.019, s * 0.029),
      leg = group(thigh, 0, -0.416, 0)
    const a = group(thigh),
      b = group(leg)
    rod(a, pants, new V(), new V(0, -0.43, 0), 0.119, 10, 0.77)
    oval(a, pants, 0, -0.411, 0, 0.093, 0.092, 0.094)
    rod(b, pants, new V(), new V(0, -0.37, 0.014), 0.096, 10, 0.71)
    cyl(b, pants, 0, -0.347, 0.013, 0.081, 0.072)
    oval(b, 0xebe4d6, 0, -0.403, -0.042, 0.086, 0.073, 0.154)
    box(b, 0xcac1b2, 0, -0.45, -0.04, 0.164, 0.04, 0.285)
    box(b, dark, 0, -0.4, 0.083, 0.158, 0.057, 0.044)
    bake(a)
    bake(b)
    const arm = group(torso, s * 0.259, 0.535, 0)
    arm.rotation.z = s * 0.102
    const fore = group(arm, 0, -0.344, 0),
      sleeve = group(arm)
    oval(sleeve, cloth, 0, -0.03, 0, 0.104, 0.116, 0.111)
    cyl(sleeve, cloth, 0, -0.116, 0, 0.1, 0.198, 10, 0.99)
    cyl(sleeve, skin, 0, -0.26, 0, 0.071, 0.182, 10, 1.2)
    rod(fore, skin, new V(), new V(0, -0.265, -0.054), 0.073, 10, 0.67)
    oval(fore, skin, 0, -0.317, -0.068, 0.053, 0.104, 0.063)
    if (s < 0) cyl(fore, dark, 0, -0.226, -0.05, 0.063, 0.045)
    bake(fore)
    bake(sleeve)
  }
  shadow(root, 0, 0, 1.22, 0.96)
  npcCache.set(id, root)
  return root.clone()
}
export function stride(
  o: T.Group,
  phase: number,
  speed: number,
  air = false,
  crouch = false,
  swim = false,
) {
  const hips = o.children[0],
    torso = hips.children[0],
    power = Math.min(1, speed * 0.62),
    run = Math.min(1, speed * 0.168)
  hips.position.y = 0.914 + Math.sin(phase * 2) * 0.036 * power - (crouch ? 0.31 : 0)
  torso.rotation.x = -0.044 - run * 0.22 - (crouch ? 0.28 : 0) + Math.cos(phase * 0.5) * 0.014
  torso.rotation.y = Math.sin(phase) * power * 0.16
  hips.rotation.x = swim ? -1.13 : 0
  for (let i = 1; i <= 2; i++) {
    const a = phase + PI * i,
      thigh = hips.children[i],
      arm = torso.children[i]
    thigh.rotation.x = air
      ? i === 1
        ? 0.79
        : -0.3
      : Math.sin(a) * (0.44 + 0.42 * run) * power + (crouch ? 0.85 : 0.06)
    thigh.children[0].rotation.x = air
      ? -0.89
      : -(crouch ? 1.55 : 0.13) - Math.max(0, Math.cos(a)) * (0.4 + run) * power
    arm.rotation.x = swim
      ? a
      : air
        ? -0.65
        : -Math.sin(a) * (0.4 + 0.56 * run) * power - 0.16 + 0.04 * Math.sin(phase * 0.5 + i)
    arm.children[0].rotation.x = 0.25 + run * 0.86
  }
}
