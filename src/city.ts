import * as T from 'three'
import {
  V,
  PI,
  group,
  box,
  plane,
  oval,
  cyl,
  rod,
  palm,
  random,
  shadow,
  flare,
  windows,
  uv,
  steel,
  white,
  dark,
  warm,
  red,
  asphalt,
  paving,
  sand,
  sign,
  bake,
  release,
  lit,
} from './art'
import { airfield, aircraft } from './airport'
import type { Physics } from './physics'
import { residence, waterfront } from './places'
export const X = 80,
  Z = 96
const shops = [
  ['کافه ساحل', '#13676c', 'SAHEL  •  COFFEE'],
  ['ماهی هرمز', '#20527a', 'HORMUZ   FISH  MARKET'],
  ['بازار بندر', '#ad3926', 'BANDAR   BAZAAR'],
  ['خرمای جنوب', '#684036', 'DATE   HOUSE'],
  ['رستوران دریا', '#af4a27', 'DARYA   RESTAURANT'],
  ['صنایع دستی', '#15695d', 'HANDICRAFTS'],
  ['داروخانه', '#197261', 'PHARMACY'],
  ['فلافل آبادان', '#ab3828', 'ABADAN   FALAFEL'],
  ['لوازم یدکی', '#343d56', 'AUTO  PARTS'],
]
const stone = [0xe8c298, 0xd99065, 0xeccfad, 0xe9d9c4, 0xc99973, 0xdec4ae, 0xddd0b6]
const lampA = lit('#4b1512'),
  lampB = lit('#13f697'),
  lampC = lit('#e73613'),
  lampD = lit('#143327')
const mark = 0xeedec1,
  teal = 0x187883
export function green(tm: number) {
  return tm % 16 < 9
}
function light(g: T.Group, x: number, z: number, dir: number) {
  const p = group(g, x, 0, z)
  p.rotation.y = dir
  cyl(p, dark, 0, 2.4, 0, 0.089, 4.8)
  box(p, dark, 0, 4.7, 0, 0.53, 1.3, 0.32)
  for (let i = 0; i < 3; i++)
    cyl(
      p,
      i === 1 ? 0x59472e : dir ? (i ? lampD : lampC) : i ? lampB : lampA,
      0,
      5.08 - i * 0.39,
      0.18,
      0.145,
      0.05,
    ).rotation.x = PI / 2
}
function lamp(g: T.Group, x: number, z: number, flip = 1) {
  cyl(g, steel, x, 3.55, z, 0.102, 7, 9, 0.61)
  cyl(g, dark, x, 0.41, z, 0.18, 0.82)
  rod(g, steel, new V(x, 7, z), new V(x + flip * 1.1, 7.83, z), 0.075)
  rod(g, steel, new V(x + flip * 1.1, 7.83, z), new V(x + flip * 2.35, 7.95, z), 0.065)
  box(g, dark, x + flip * 2.38, 7.9, z, 1.16, 0.16, 0.47)
  box(g, warm, x + flip * 2.38, 7.8, z, 1.06, 0.08, 0.42)
}
function frontage(
  g: T.Group,
  w: number,
  h: number,
  n: number,
  id: number,
  rand: () => number,
  near: boolean,
) {
  const cream = stone[id % 7],
    levels = Math.round((h - 4) / 3.2),
    trim = id % 3 === 0 ? 0xc2875d : 0xf2dab3
  box(g, cream, 0, h * 0.5, -6, w, h, 12)
  box(g, trim, 0, h, -6, w + 0.24, 0.45, 12.3)
  if (!near) {
    uv(plane(g, windows, 0, h / 2 + 1.6, 0.02, w - 0.8, h - 4), w / 12, levels / 4)
    return
  }
  box(g, 0x805a46, 0, 0.32, 0.14, w, 0.64, 0.34)
  box(g, trim, 0, 3.9, 0.26, w + 0.12, 0.31, 0.72)
  box(g, cream, 0, h + 0.61, -0.12, w, 0.85, 0.23)
  for (const x of [-w / 2 + 0.24, w / 2 - 0.24]) box(g, trim, x, h * 0.5, 0.15, 0.46, h, 0.4)
  const cols = Math.floor(w / 3.65),
    span = (w - 1) / cols
  for (let l = 0; l < levels; l++) {
    const y = 5.56 + l * 3.2
    for (let j = 0; j < cols; j++) {
      const x = (j - (cols - 1) / 2) * span,
        k = Math.floor(rand() * 16)
      box(g, 0x986c51, x, y, 0.05, span * 0.71, 2.04, 0.18)
      uv(
        plane(g, windows, x, y, 0.151, span * 0.66, 1.86),
        0.25,
        0.25,
        (k % 4) / 4,
        Math.floor(k / 4) / 4,
      )
      box(g, trim, x, y + 1.05, 0.23, span * 0.79, 0.135, 0.55)
      box(g, trim, x, y - 1, 0.17, span * 0.75, 0.12, 0.43)
      if (rand() < 0.32 && l < 4) {
        box(g, 0xd3c4a8, x + 0.84, y - 0.76, 0.44, 0.84, 0.59, 0.48)
        cyl(g, steel, x + 0.92, y - 0.76, 0.692, 0.223, 0.03, 10).rotation.x = PI / 2
        for (let i = 0; i < 4; i++)
          box(g, 0xb7ad9c, x + 0.92, y - 0.91 + i * 0.1, 0.718, 0.43, 0.018, 0.02)
      }
    }
    if ((id + l) % 3 !== 1 && l < 5) {
      const x = id % 2 ? w * 0.16 : -w * 0.16,
        b = w * 0.54
      box(g, trim, x, y - 1.28, 0.6, b, 0.2, 1.35)
      box(g, steel, x, y - 0.41, 1.23, b, 0.075, 0.08)
      box(g, cream, x, y - 0.99, 1.22, b, 0.38, 0.12)
      for (let j = 0; j <= 13; j++)
        box(g, steel, x - b * 0.5 + (b * j) / 13, y - 0.76, 1.23, 0.045, 0.78, 0.045)
      for (let s of [-1, 1]) box(g, trim, x + s * b * 0.5, y - 0.83, 0.63, 0.17, 0.94, 1.3)
    }
  }
  const [name, color, sub] = shops[id % shops.length]
  const count = Math.max(2, Math.floor(w / 3))
  for (let i = 0; i < count; i++) {
    const x = ((i - (count - 1) / 2) * (w - 0.8)) / count
    uv(plane(g, windows, x, 1.48, 0.2, (w - 0.93) / count, 2.84), 0.25, 0.25, (i % 4) / 4, 0.75)
    box(g, steel, x - ((w - 0.8) / count) * 0.5, 1.45, 0.27, 0.11, 2.95, 0.28)
  }
  box(g, dark, 0, 3.44, 0.37, w - 0.62, 1.08, 0.46)
  plane(g, sign(name, color, sub), 0, 3.44, 0.615, Math.min(8, w - 0.72), 1.04)
  const fabric = [0xbe5534, teal, 0xcb8b2c, 0x904537][id % 4]
  for (let i = 0; i < 18; i++) {
    const x = ((i - 8.5) * (w - 0.8)) / 18,
      p = i % 2 ? fabric : 0xf6d8a1
    box(g, p, x, 2.79, 1, (w - 0.8) / 18, 0.11, 1.75).rotation.x = 0.26
    box(g, p, x, 2.45, 1.83, (w - 0.8) / 18, 0.27, 0.07)
  }
  box(g, warm, 0, 2.82, 0.81, w - 0.8, 0.072, 0.076)
  for (let s of [-1, 1]) {
    box(g, trim, s * w * 0.42, 1.2, 1.68, 0.21, 2.4, 0.21)
    box(g, trim, s * w * 0.42, 0.36, 1.68, 0.4, 0.72, 0.4)
  }
  if (id % 4 === 0) {
    const t = group(g, -w * 0.22, h, -2)
    box(t, cream, 0, 1.95, 0, 2.75, 4, 2.75)
    box(t, trim, 0, 4, 0, 3.12, 0.29, 3.12)
    for (let i = 0; i < 4; i++) {
      const f = group(t)
      f.rotation.y = (i * PI) / 2
      for (let j = -1; j < 2; j++) box(f, 0x604433, j * 0.69, 2.46, 1.389, 0.46, 2.2, 0.03)
    }
  } else {
    cyl(g, 0xeee4cc, 2, h + 1.14, -2, 1.02, 2, 12)
    cyl(g, 0x716054, 2, h + 2.17, -2, 0.67, 0.13)
    box(g, stone[id % 7], -2, h + 0.93, -5, 4, 2, 4)
  }
  cyl(g, steel, 1, h + 1.89, -4, 0.04, 4)
}
function mosque(g: T.Group) {
  box(g, 0xe3c991, 0, 4, 0, 23, 8, 28)
  for (let s of [-1, 1]) {
    for (let j = -2; j <= 2; j++) {
      const n = group(g, j * 3.86, 0, 14.04 * s)
      n.rotation.y = s > 0 ? 0 : PI
      box(n, 0xc68a54, 0, 3, 0, 3.56, 6, 0.1)
      oval(n, 0xc68a54, 0, 5.4, 0, 1.77, 1.77, 0.16)
      box(n, 0xe7d5a5, 0, 2.9, 0.12, 3.16, 5.9, 0.13)
      oval(n, 0xe7d5a5, 0, 5.36, 0.15, 1.58, 1.58, 0.15)
      box(n, teal, 0, 3.81, 0.26, 1.84, 2.63, 0.19)
      oval(n, teal, 0, 5.08, 0.27, 0.917, 0.91, 0.11)
      for (let k = -2; k <= 2; k++) box(n, 0x3e4444, k * 0.34, 4.01, 0.36, 0.15, 2.44, 0.023)
    }
    box(g, teal, 0, 7.89, 14 * s, 23, 0.39, 0.39)
  }
  cyl(g, 0xd7b576, 0, 8, 0, 8, 2, 24)
  oval(g, teal, 0, 9, 0, 7.5, 6.8, 7.5)
  cyl(g, 0xfcc770, 0, 16, 0, 0.13, 2)
  for (let z of [-11, 11]) {
    const t = group(g, -10, 0, z)
    cyl(t, 0xe9d6a5, 0, 10, 0, 1.38, 20, 16, 0.65)
    for (let y of [9, 16, 19]) {
      cyl(t, teal, 0, y, 0, 1.5, 0.7, 16)
      cyl(t, warm, 0, y + 0.34, 0, 1.51, 0.086, 16)
    }
    oval(t, 0x30838a, 0, 20, 0, 1.1, 1.9, 1.1)
    cyl(t, 0xfbc869, 0, 22, 0, 0.09, 2)
  }
  for (let z = -8; z <= 8; z += 4) {
    box(g, teal, -11.55, 3, z, 0.15, 6, 3)
    oval(g, teal, -11.56, 6, z, 0.11, 1.61, 1.5)
    box(g, dark, -11.67, 2.5, z, 0.1, 5, 2.4)
  }
}
function port(g: T.Group, rand: () => number) {
  for (let i = 0; i < 3; i++) {
    const p = group(g, -38, 0, 17 + i * 29)
    for (const s of [-1, 1]) {
      rod(p, 0xbd5031, new V(-5, 0, 4 * s), new V(-3, 19, 3 * s), 0.61)
      rod(p, 0xbd5031, new V(6, 0, 4 * s), new V(3, 19, 3 * s), 0.61)
      rod(p, steel, new V(0, 30, s * 2), new V(-29, 19, s * 2), 0.086)
      rod(p, steel, new V(0, 30, s * 2), new V(9, 19, s * 2), 0.086)
    }
    box(p, 0xd3692b, -10, 19, 0, 43, 1.5, 5)
    box(p, 0xc74628, 0, 24, 0, 1, 13, 4)
    box(p, red, 0, 30.52, 0, 0.42, 0.3, 0.38)
    box(p, 0xe9d5a5, 0, 17, 0, 6, 3, 7)
  }
  for (let i = 0; i < 15; i++)
    for (let j = 0; j < 3; j++) {
      const z = i * 5 + 12,
        x = -24 + j * 6.4
      for (let k = 0; k < 1 + rand() * 2; k++)
        box(
          g,
          [0xac4738, 0x3e6883, 0x4c8380, 0xb97635][Math.floor(rand() * 4)],
          x,
          1.28 + k * 2.58,
          z,
          6,
          2.53,
          2.55,
        )
    }
}
function quay(g: T.Group, rand: () => number, near: boolean, j: number) {
  box(g, paving, -11.5, 0.002, 48, 9, 0.22, 96)
  box(g, sand, -19, -0.38, 48, 6.1, 0.2, 96).rotation.z = 0.15
  if (j === -4 || j === -5) {
    box(g, 0x837872, -32, -0.33, 48, 32, 1, 96)
    port(g, rand)
  } else if (j % 2 === 0) {
    const b = group(g, -30, -0.46, 47)
    b.rotation.y = 0.6
    box(b, 0x9a4930, 0, 0.38, 0, 3.7, 1.15, 10)
    box(b, 0x328693, 0, 1, 0, 3.91, 0.22, 10.4)
    box(b, 0xf4dcc0, 0, 1.9, 1, 2.72, 1.85, 3.4)
    box(b, dark, 0, 2.23, 1, 2.85, 0.61, 3.52)
    box(b, 0xf6f1dd, 0, 2.98, 1, 3.48, 0.16, 4.73)
    cyl(b, steel, 0, 4, 1, 0.063, 5.7)
    rod(b, steel, new V(0, 6.8, 1), new V(0, 1, -5), 0.03)
  }
  for (let i = 0; i < 8; i++) {
    const z = i * 12 + 4
    palm(g, -13.7 + rand() * 0.65, z, 5.6 + rand() * 3.4, rand, !near)
    if (i % 2 === 0) lamp(g, -7.42, z === 28 && j === 0 ? 22 : z)
    if (!near) continue
    cyl(g, 0xccae87, -13.36, 0.21, z, 0.86, 0.27, 12)
    cyl(g, 0x624638, -13.36, 0.352, z, 0.74, 0.02, 12)
    if (i % 2 === 1) {
      const b = group(g, -14.5, 0.11, z + 5)
      for (let k = 0; k < 4; k++) {
        box(b, 0x894327, k * 0.125, 0.54, 0, 0.117, 0.072, 2.25)
        box(b, 0xa75534, 0.43, 0.67 + 0.115 * k, 0, 0.088, 0.09, 2.25)
      }
      for (let k of [-0.8, 0.8]) {
        box(b, dark, 0.21, 0.24, k, 0.4, 0.52, 0.083)
        box(b, dark, 0.44, 0.75, k, 0.07, 0.63, 0.079)
      }
      shadow(b, 0, 0, 1.6, 3)
    }
    const post = group(g, -15.73, 0.11, z)
    cyl(post, dark, 0, 1.97, 0, 0.044, 3.98)
    for (let k = 0; k < 12; k++) {
      const h = (t: number) => 3.94 - Math.sin((t * PI) / 12) * 0.73
      rod(post, dark, new V(0, h(k), k), new V(0, h(k + 1), k + 1), 0.015, 4)
      cyl(post, warm, 0, h(k) - 0.078, k, 0.062, 0.141, 6)
    }
  }
}
const fuel = 0x0f796d
function station(g: T.Group) {
  box(g, 0xeee9dc, 0, 5, 0, 22, 0.86, 25)
  box(g, fuel, 0, 5.21, 0, 22.12, 0.62, 25.12)
  plane(g, sign('جایگاه سوخت', '#166a58', 'BANDAR  OIL'), -11.1, 5, 0, 5, 1, -PI / 2)
  for (let x of [-5, 5])
    for (let z of [-7, 7]) {
      cyl(g, steel, x, 2.45, z, 0.34, 4.9)
      box(g, fuel, x, 1, z + 1, 1, 2, 1.1)
      box(g, white, x, 1.49, z + 1, 1.06, 0.51, 0.84)
    }
}
type Cell = { key: number; near: boolean; root: T.Group; colliders: ReturnType<Physics['block']>[] }
export function city(scene: T.Scene, phy: Physics) {
  waterfront(scene)
  const cells = new Map<number, Cell>(),
    fly = aircraft(scene)
  // Dynamic cable lengths stay separate from the baked dock geometry.
  const hooks = group(scene)
  for (const j of [-5, -4])
    for (let i = 0; i < 3; i++) {
      const h = group(hooks, -54, 18.3, j * 96 + 17 + 29 * i)
      for (const a of [-1, 1]) cyl(h, steel, 0, -0.5, a * 1.52, 0.045, 1)
      const crate = group(h)
      box(crate, 0xffac37, 0, 0.24, 0, 3.21, 0.42, 5.9)
      box(crate, 0x96432e, 0, -1.2, 0, 2.95, 2.4, 5.8)
      for (let z = 0; z < 15; z++)
        for (const a of [-1, 1]) box(crate, 0xb35030, 1.48 * a, -1.2, z * 0.38 - 2.65, 0.042, 2.33, 0.12)
      bake(crate)
    }
  function create(i: number, j: number, near: boolean, key: number) {
    const x = i * X,
      z = j * Z,
      g = group(scene, x, 0, z),
      rand = random(i * 417 + j * 9313 + 530),
      colliders: Cell['colliders'] = []
    function solid(a: number, b: number, w: number, d: number, h = 6) {
      colliders.push(phy.block(x + a, z + b, w, d, h))
    }
    box(g, asphalt, 0, -0.116, 48, 14, 0.22, 96)
    if (i === 4) {
      airfield(g, j, solid)
      for (let k = 0; k < 96; k += 6) box(g, mark, 0, 0.01, k, 0.16, 0.015, 3)
      bake(g, near)
      cells.set(key, { root: g, near, colliders, key })
      return
    }
    box(g, asphalt, 40, -0.118, 0, 66, 0.22, 14)
    box(g, paving, 40, -0.07, 48, 66, 0.34, 82)
    for (let a of [-0.13, 0.13]) box(g, 0xd8aa58, a, 0.009, 48, 0.09, 0.014, 80)
    for (let a of [-5.12, 5.12]) box(g, mark, a, 0.01, 48, 0.103, 0.015, 78)
    for (let a = 11; a < 88; a += 6)
      for (let s of [-1, 1]) box(g, mark, s * 2.12, 0.009, a, 0.11, 0.015, 2.65)
    for (let a = 10; a < 73; a += 5) box(g, mark, a, 0.01, 0, 2.4, 0.014, 0.12)
    for (let a = -6; a <= 6; a++)
      for (const b of [8.8, 87.2]) box(g, mark, a, 0.012, b, 0.49, 0.02, 2.46)
    for (const a of [-7, 7])
      for (let b = 0; b < (near ? 40 : 1); b++)
        box(g, b % 2 ? teal : 0xefe9d4, a, 0.085, near ? 9 + b * 2 : 48, 0.29, 0.17, near ? 2 : 80)
    if (i === 0) {
      quay(g, rand, near, j)
      if (j === -4 || j === -5) solid(-30, 47, 19, 78, 10)
      for (let k = 0; k < 4; k++) solid(-7.42, k === 1 && j === 0 ? 22 : k * 24 + 4, 0.3, 0.3, 7)
      for (let k = 0; k < 8; k++) solid(-13.36, k * 12 + 4, 1.05, 1.05, 6)
    }
    if (near) {
      light(g, 6.72, 7.2, 0)
      light(g, 7.2, -6.72, PI / 2)
      for (let a of [12, 36, 60, 84]) {
        lamp(g, 7.53, a, -1)
        solid(7.53, a, 0.32, 0.32)
      }
      for (let a of [18, 42, 66, 90]) {
        if (a === 90) continue
        palm(g, 8.35, a, 5 + rand() * 3, rand)
        solid(8.35, a, 0.57, 0.57)
      }
      const frame = group(g, 7.52, 0, 12.4)
      box(frame, steel, 0, 2.45, 0, 0.11, 4.9, 0.11)
      plane(frame, sign('بلوار ساحلی', '#18645a', 'SAHELI   BLVD    ↑'), -1, 4.35, 0.1, 3.77, 0.91)
    }
    if ((i === 0 && j === 5) || (i === 1 && j === 6)) {
      const mid = i ? 59 : 65
      residence(g, mid, i === 1)
      solid(21, mid, 14, i ? 18 : 14, 8)
    }
    if (i === 0 && j === -1) {
      mosque(group(g, 24, 0, 34))
      solid(24, 34, 24, 29, 13)
    }
    if (i === 1 && j === 0) {
      station(group(g, 24, 0, 28))
      for (let a of [19, 29]) for (let b of [21, 35]) solid(a, b, 1.1, 2.8)
    }
    if (i === 2 && j === -1) {
      for (let k = 0; k < 10; k++) {
        const a = 13 + rand() * 18,
          b = 12 + rand() * 70
        palm(g, a, b, 4 + rand() * 4, rand, !near)
        solid(a, b, 0.55, 0.55)
      }
    }
    for (let side of [0, 1]) {
      let a = 10
      for (let k = 0; k < 5; k++) {
        const w = [14, 16, 15, 14, 15][k],
          id = Math.abs((i + 5) * 97 + 17 * j + k * 11 + side * 7),
          h = 4 + (2 + ((id * 73) % 4) + (i > 0 && id % 4 === 0 ? 5 : 0)) * 3.2
        const b = a + w * 0.5
        a += w + 0.5
        if (
          !side &&
          ((((i === 0 && j === 5) || (i === 1 && j === 6)) && k >= 2) ||
            (j === -1 && i === 0 && k < 3) ||
            (j === 0 && i === 1 && k < 3) ||
            (i === 2 && j === -1))
        )
          continue
        const f = group(g, side ? 68 : 12, 0, b)
        f.rotation.y = side ? PI / 2 : -PI / 2
        frontage(f, w, h, 5, id, rand, near)
        solid(side ? 62 : 18, b, 12.3, w, h)
      }
    }
    for (const b of [17, 79]) {
      const h = 12 + Math.floor(rand() * 4) * 3
      const f = group(g, 40, 0, b === 17 ? 11 : 85)
      f.rotation.y = b === 17 ? PI : 0
      frontage(f, 24, h, 5, i + Math.abs(j) + 1, rand, near)
      solid(40, b, 24, 12, h)
    }
    if (near) {
      for (let a of [31, 48])
        for (let b of [33, 52, 68]) {
          palm(g, a, b, 4.6, rand, true)
          solid(a, b, 0.5, 0.5)
        }
    }
    bake(g, near)
    if (near)
      for (const a of [12, 36, 60, 84]) {
        flare(g, 5.21, 7.77, a, 3.3)
        if (i === 0) flare(g, -5.1, 7.77, a === 36 && j === 0 ? 22 : a - 8, 3.3)
      }
    cells.set(key, { root: g, near, colliders, key })
  }
  function remove(c: Cell) {
    release(c.root)
    for (const col of c.colliders) phy.world.removeCollider(col, false)
    cells.delete(c.key)
  }
  function stream(p: T.Vector3, quality: number, budget = 1) {
    const todo: { i: number; j: number; key: number; d: number; near: boolean }[] = [],
      needed = new Set<number>()
    for (let i = 0; i < 5; i++)
      for (let j = -5; j < 8; j++) {
        const key = i * 100 + j,
          d = Math.hypot(
            Math.max(0, Math.abs(p.x - i * X - 40) - 40),
            Math.max(0, Math.abs(p.z - j * Z - 48) - 48),
          )
        const old = cells.get(key)
        if (d > [112, 163, 205, 252][quality] + (old ? 18 : 0)) continue
        needed.add(key)
        const near = p.y < 24 && d < [34, 56, 74, 95][quality] + (old?.near ? 16 : 0)
        if (!old || near !== old.near) todo.push({ i, j, d, key, near })
      }
    for (const c of cells.values()) if (!needed.has(c.key)) remove(c)
    todo.sort((a, b) => a.d - b.d)
    for (const v of todo.slice(0, budget)) {
      const c = cells.get(v.key)
      if (c) remove(c)
      create(v.i, v.j, v.near, v.key)
    }
    return todo.length
  }
  const ground = box(scene, 0xbda381, 713, -0.56, 0, 1452, 0.62, 3200)
  ground.castShadow = false
  const far = group(scene)
  for (let i = 0; i < 26; i++) {
    const x = 12 + (i % 6) * 48,
      z = i < 13 ? -515 - i * 13 : 702 + i * 10,
      h = 27 + ((i * 19) % 54)
    box(far, stone[i % 7], x, h / 2, z, 19, h, 18)
    uv(plane(far, windows, x, h / 2, z + 9.04, 18, h - 2), 1.5, h / 12)
    box(far, 0xbfa689, x, h + 1, z, 10, 2, 9)
  }
  bake(far, false)
  function signals(tm: number) {
    fly(tm)
    hooks.children.forEach((g, i) => {
      const dy = 7 + 4 * Math.sin(tm * 0.28 + i)
      g.position.x = -51 + 8 * Math.cos(tm * 0.28 + i)
      g.children.forEach((c, j) => {
        if (j < 2) {
          c.scale.y = dy
          c.position.y = -dy * 0.5
        } else c.position.y = -dy
      })
    })
    const on = green(tm)
    lampA.color.set(on ? 0x401916 : 0xff2612)
    lampB.color.set(on ? 0x15ff92 : 0x0c4527)
    lampC.color.copy(lampA.color)
    lampD.color.copy(lampB.color)
    lampC.color.set(on ? 0xff2612 : 0x401916)
    lampD.color.set(on ? 0x0c4527 : 0x15ff92)
  }
  return { stream, signals, cells }
}
