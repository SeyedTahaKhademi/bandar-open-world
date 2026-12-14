import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
export const V = T.Vector3,
  PI = Math.PI,
  clamp = T.MathUtils.clamp,
  mix = T.MathUtils.lerp
export function random(seed: number) {
  let a = seed | 0
  return () => {
    a = (Math.imul(1664525, a) + 1013904223) | 0
    return (a >>> 0) / 4294967296
  }
}
export function texture(w: number, h: number, paint: (c: CanvasRenderingContext2D) => void) {
  const el = document.createElement('canvas')
  el.width = w
  el.height = h
  paint(el.getContext('2d')!)
  const t = new T.CanvasTexture(el)
  t.colorSpace = T.SRGBColorSpace
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.anisotropy = 4
  return t
}
const mats = new Map<string, T.Material>()
export type Paint = string | number | T.Material
export function mat(p: Paint) {
  if (p instanceof T.Material) return p
  const k = String(p)
  if (!mats.has(k)) mats.set(k, new T.MeshStandardMaterial({ color: p, roughness: 0.82 }))
  return mats.get(k)!
}
export function lit(color: string, intensity = 1) {
  return new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(intensity) })
}
export const dark = 0x202530,
  steel = 0x47535d,
  warm = lit('#ffcd75', 2.4),
  red = lit('#ff3025', 2),
  white = lit('#fff1ce', 2.9)
const boxG = new T.BoxGeometry(),
  sphereG = new T.SphereGeometry(1, 12, 9),
  planeG = new T.PlaneGeometry()
const cyls = new Map<string, T.CylinderGeometry>()
export function group(root: T.Object3D, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  root.add(g)
  g.position.set(x, y, z)
  return g
}
export function mesh(root: T.Object3D, geom: T.BufferGeometry, p: Paint, x = 0, y = 0, z = 0) {
  const m = new T.Mesh(geom, mat(p))
  m.position.set(x, y, z)
  m.castShadow = m.receiveShadow = true
  root.add(m)
  return m
}
export function box(
  g: T.Object3D,
  p: Paint,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
) {
  const m = mesh(g, boxG, p, x, y, z)
  m.scale.set(w, h, d)
  return m
}
export function plane(
  g: T.Object3D,
  p: Paint,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  ry = 0,
) {
  const m = mesh(g, planeG, p, x, y, z)
  m.scale.set(w, h, 1)
  m.rotation.y = ry
  return m
}
export function oval(
  g: T.Object3D,
  p: Paint,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
) {
  const m = mesh(g, sphereG, p, x, y, z)
  m.scale.set(w, h, d)
  return m
}
export function cyl(
  g: T.Object3D,
  p: Paint,
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
  n = 10,
  t = 1,
) {
  const k = n + ':' + t
  if (!cyls.has(k)) cyls.set(k, new T.CylinderGeometry(t, 1, 1, n))
  const m = mesh(g, cyls.get(k)!, p, x, y, z)
  m.scale.set(r, h, r)
  return m
}
export function rod(g: T.Object3D, p: Paint, a: T.Vector3, b: T.Vector3, r: number, n = 7, t = 1) {
  const m = cyl(g, p, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, r, a.distanceTo(b), n, t)
  m.quaternion.setFromUnitVectors(new V(0, 1, 0), b.clone().sub(a).normalize())
  return m
}
const batchMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.83 })
// Flatten static components once. Colored stucco, wood, trims and masonry share a draw call.
export function bake(root: T.Group, shadows = true) {
  root.updateWorldMatrix(true, true)
  const inv = root.matrixWorld.clone().invert(),
    sets = new Map<T.Material, T.BufferGeometry[]>()
  root.traverse((o) => {
    if (!(o instanceof T.Mesh)) return
    const p = o.material,
      colored = p.isMeshStandardMaterial && !p.map && p.roughness === 0.82
    const key = colored ? batchMat : p
    const geom = o.geometry.clone()
    geom.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld))
    const count = geom.attributes.position.count
    if (!geom.index) geom.setIndex(Array.from({ length: count }, (_, i) => i))
    if (colored) {
      const rgb = new Float32Array(count * 3)
      for (let i = 0; i < count; i++) p.color.toArray(rgb, i * 3)
      geom.setAttribute('color', new T.BufferAttribute(rgb, 3))
    }
    if (!sets.has(key)) sets.set(key, [])
    sets.get(key)!.push(geom)
  })
  root.clear()
  sets.forEach((list, key) => {
    const geo = mergeGeometries(list)
    geo.userData.baked = true
    const m = mesh(root, geo, key)
    m.castShadow = shadows && !m.material.transparent && !(key instanceof T.MeshBasicMaterial)
    m.receiveShadow = shadows
  })
  return root
}
export function release(root: T.Group) {
  root.removeFromParent()
  root.traverse((o) => {
    if (o instanceof T.Mesh && o.geometry.userData.baked) o.geometry.dispose()
  })
}
const rand = random(730)
function grain(c: CanvasRenderingContext2D, n: number, strength: number) {
  const data = c.getImageData(0, 0, n, n),
    a = data.data
  for (let j = 0; j < a.length; j += 4) {
    const k = (rand() - 0.5) * strength
    for (let i = 0; i < 3; i++) a[j + i] += k
  }
  c.putImageData(data, 0, 0)
}
export const asphalt = new T.MeshStandardMaterial({
  map: texture(512, 512, (c) => {
    c.fillStyle = '#57565a'
    c.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 1400; i++) {
      c.fillStyle = rand() < 0.5 ? '#23150b0c' : '#d9b79509'
      c.fillRect(rand() * 512, rand() * 512, rand() * 32, rand() * 90)
    }
    for (let i = 0; i < 8; i++) {
      let x = rand() * 512,
        y = rand() * 512
      c.beginPath()
      c.moveTo(x, y)
      for (let j = 0; j < 20; j++) {
        x += rand() * 8 - 5
        y += rand() * 9
        c.lineTo(x, y)
      }
      c.strokeStyle = '#15141b60'
      c.stroke()
    }
    grain(c, 512, 54)
  }),
  roughness: 0.94,
})
asphalt.map!.repeat.set(2, 12)
export const paving = new T.MeshStandardMaterial({
  map: texture(512, 512, (c) => {
    c.fillStyle = '#7d7063'
    c.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 16; i++)
      for (let j = -1; j < 8; j++) {
        c.fillStyle = ['#cbbbab', '#ccb9a5', '#c1af9b', '#cebfae', '#c5b19e'][Math.floor(rand() * 5)]
        c.fillRect(j * 64 + (i % 2) * 32, 32 * i, 63, 31)
      }
    grain(c, 512, 24)
  }),
})
paving.map!.repeat.set(2, 16)
export const sand = new T.MeshStandardMaterial({
  map: texture(256, 256, (c) => {
    c.fillStyle = '#d5b285'
    c.fillRect(0, 0, 256, 256)
    grain(c, 256, 39)
  }),
})
sand.map!.repeat.set(4, 16)
export const shade = new T.MeshBasicMaterial({
  map: texture(64, 64, (c) => {
    const grad = c.createRadialGradient(32, 32, 1, 32, 32, 32)
    grad.addColorStop(0, '#1b1113c9')
    grad.addColorStop(0.55, '#1b111385')
    grad.addColorStop(1, '#1b111300')
    c.fillStyle = grad
    c.fillRect(0, 0, 64, 64)
  }),
  transparent: true,
  depthWrite: false,
})
export function shadow(g: T.Object3D, x: number, z: number, w: number, d: number, y = 0.015) {
  const m = plane(g, shade, x, y, z, w, d)
  m.rotation.x = -PI / 2
  m.castShadow = false
  return m
}
export const glow = new T.SpriteMaterial({
  map: texture(128, 128, (c) => {
    const gr = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    ;['#fff2bfed', '#ffa33475', '#ff9b3320', '#ff802e05', '#ff880000'].forEach((col, i) =>
      gr.addColorStop([0, 0.09, 0.26, 0.6, 1][i], col),
    )
    c.fillStyle = gr
    c.fillRect(0, 0, 128, 128)
  }),
  blending: T.AdditiveBlending,
  transparent: true,
  depthWrite: false,
})
export function flare(g: T.Object3D, x: number, y: number, z: number, s: number) {
  const m = new T.Sprite(glow)
  m.position.set(x, y, z)
  m.scale.setScalar(s)
  g.add(m)
  return m
}
const signCache = new Map<string, T.MeshStandardMaterial>()
export function sign(title: string, bg: string, subtitle = '', fg = '#fff4c8') {
  const key = title + bg
  if (!signCache.has(key)) {
    const map = texture(768, 160, (c) => {
      c.fillStyle = bg
      c.fillRect(0, 0, 768, 160)
      c.strokeStyle = fg
      c.lineWidth = 2
      c.strokeRect(7, 7, 754, 146)
      c.fillStyle = fg
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.direction = 'rtl'
      c.font = '850 79px "Vazirmatn Variable",Tahoma'
      c.fillText(title, 384, subtitle ? 62 : 84, 720)
      if (subtitle) {
        c.direction = 'ltr'
        c.font = '700 29px "Barlow Condensed",sans-serif'
        c.fillText(subtitle, 384, 124)
      }
    })
    signCache.set(
      key,
      new T.MeshStandardMaterial({ map, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: 0.75 }),
    )
  }
  return signCache.get(key)!
}
export const windows = new T.MeshStandardMaterial({
  map: texture(512, 512, (c) => {
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        const x = i * 128,
          y = j * 128
        c.fillStyle = '#302c2a'
        c.fillRect(x, y, 128, 128)
        const grad = c.createLinearGradient(0, y, 0, y + 128),
          on = rand() > 0.57
        grad.addColorStop(0, on ? '#ffc677' : '#3e5b6b')
        grad.addColorStop(1, on ? '#b56539' : '#172532')
        c.fillStyle = grad
        c.fillRect(x + 4, y + 4, 120, 120)
        c.fillStyle = '#fff0c72c'
        c.fillRect(x + 6, y + 4, rand() * 40, 120)
        c.fillRect(x + 91, y + 4, 30, 120)
        c.fillStyle = '#1f2629'
        c.fillRect(x + 61, y, 5, 128)
        c.fillRect(x, y + 30, 128, 4)
        for (let k = 0; k < 8; k++) {
          c.fillStyle = '#fff3be0e'
          c.fillRect(x, y + 10 * k, 128, 3)
        }
      }
  }),
})
windows.emissiveMap = windows.map
windows.emissive.set(0xffffff)
export function uv(m: T.Mesh, u: number, v: number, x = 0, y = 0) {
  const g = (m.geometry = m.geometry.clone()),
    a = g.attributes.uv
  for (let i = 0; i < a.count; i++) a.setXY(i, x + u * a.getX(i), y + v * a.getY(i))
  return m
}
const leafTex = texture(256, 512, (c) => {
  c.strokeStyle = '#87823b'
  c.lineWidth = 5
  c.beginPath()
  c.moveTo(128, 0)
  c.lineTo(128, 512)
  c.stroke()
  for (let i = 0; i < 95; i++)
    for (const dir of [-1, 1]) {
      const t = i / 95,
        y = t * 455,
        w = (20 + Math.sin(PI * t) * 90) * (0.75 + rand() * 0.28),
        h = 40 + rand() * 65
      c.fillStyle = ['#577333', '#45682a', '#84923f', '#3b5727', '#7f8535'][Math.floor(rand() * 5)]
      c.beginPath()
      c.moveTo(128, y)
      c.quadraticCurveTo(128 + dir * w * 0.52, y + 10, 128 + dir * w, y + h)
      c.quadraticCurveTo(128 + dir * w * 0.5, y + 22, 128, y + 10)
      c.fill()
    }
})
const leaf = new T.MeshStandardMaterial({
  map: leafTex,
  side: T.DoubleSide,
  alphaTest: 0.36,
  roughness: 0.93,
})
const palmGeo = new T.PlaneGeometry(1, 1, 1, 9)
for (let i = 0; i < palmGeo.attributes.position.count; i++) {
  const a = palmGeo.attributes.position,
    t = 0.5 - a.getY(i)
  a.setXYZ(i, a.getX(i) * 1.18, 3.8 * t - 4.1 * t * t, 3.65 * t)
}
palmGeo.computeVertexNormals()
const bark = new T.MeshStandardMaterial({
  map: texture(128, 256, (c) => {
    c.fillStyle = '#81583b'
    c.fillRect(0, 0, 128, 256)
    for (let i = 0; i < 25; i++)
      for (let j = 0; j < 8; j++) {
        let x = j * 16 + (i % 2) * 8,
          y = i * 11
        c.fillStyle = rand() < 0.5 ? '#61452f' : '#a3784f'
        c.beginPath()
        c.moveTo(x - 11, y)
        c.lineTo(x + 10, y)
        c.lineTo(x, y + 15)
        c.fill()
        c.strokeStyle = '#38251c'
        c.stroke()
      }
    grain(c, 128, 30)
  }),
})
export function palm(g: T.Group, x: number, z: number, h: number, r: () => number, low = false) {
  const t = group(g, x, 0.08, z),
    lean = r() * 0.9 - 0.45
  rod(t, bark, new V(), new V(lean, h, 0), 0.24, 9, 0.58)
  if (!low) {
    shadow(t, 0, 0, 2.4, 2.4, 0.05)
    for (let i = 0; i < 9; i++) cyl(t, 0x68422b, lean, h - 0.15 * i, 0, 0.19, 0.26, 7, 1.44)
  }
  for (let i = 0; i < (low ? 9 : 19); i++) {
    const f = mesh(t, palmGeo, leaf, lean, h - 0.15 * r(), 0)
    f.rotation.order = 'YXZ'
    f.rotation.y = i * 2.4
    f.rotation.x = -0.68 + 1.33 * r()
    f.scale.setScalar(0.68 + r() * 0.49)
  }
}
