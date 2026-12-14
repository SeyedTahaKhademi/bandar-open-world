import * as T from 'three'
import {
  V,
  PI,
  box,
  group,
  palm,
  random,
  plane,
  cyl,
  rod,
  oval,
  sign,
  warm,
  white,
  red,
  dark,
  steel,
  bake,
  sand,
  windows,
  uv,
  mesh,
} from './art'
export const at = (x: number, z: number) => new V(x, 0, z)
export const east = 752,
  west = -467,
  offshore = -440
export const islands = [
  { x: -212, z: -92, r: 29 },
  { x: -299, z: 277, r: 42 },
]
export function islandAt(p: T.Vector3, extra = 0) {
  return islands.find((i) => Math.hypot(i.x - p.x, i.z - p.z) < i.r + extra)
}
export const points = {
  pier: at(-17, 77),
  ferry: at(-17, 88),
  air: at(357, -341),
  police: at(87, 141),
  mosque: at(10, -62),
  food: at(9, 49),
  house: at(10, 545),
  villa: at(90, 635),
  beach: at(-8.27, 59),
  fuel: at(92, 30),
  dealer: at(7, 152),
  hospital: at(89, -58),
}
export const places = [
  [points.beach, 'ساحل', 'Beach', 'B'],
  [points.pier, 'قایق تندرو', 'Speedboat', '⚓'],
  [points.ferry, 'لنج', 'Dhow', '⚓'],
  [points.air, 'آشیانهٔ آفتاب', 'Aftab hangar', '✈'],
  [points.mosque, 'مسجد', 'Mosque', '☾'],
  [points.police, 'کلانتری', 'Police', 'P'],
  [points.food, 'کافه ساحل', 'Café', '+'],
  [points.house, 'خانهٔ ساحلی', 'Beach house', 'H'],
  [points.villa, 'ویلای نخل', 'Palm villa', 'V'],
  [points.hospital, 'درمانگاه', 'Clinic', '✚'],
  [points.fuel, 'سوخت', 'Fuel', 'F'],
  [points.dealer, 'خودرو', 'Cars', '$'],
] as const
const cream = 0xf2d5a5,
  blue = 0x146775
export function waterfront(scene: T.Scene) {
  const g = group(scene),
    rand = random(93)
  for (let j = 0; j < islands.length; j++) {
    const { x, z, r } = islands[j],
      a = group(g, x, 0, z)
    cyl(a, sand, 0, -1.34, 0, r + 2, 3, 44, 0.94)
    for (let i = 0; i < 11; i++) {
      const t = (2 * PI * i) / 11
      palm(a, Math.cos(t) * r * 0.72, Math.sin(t) * r * 0.72, 4 + rand() * 4, rand, true)
    }
    cyl(a, cream, 0, 8, 0, 3.8, 16, 24, 0.62)
    for (let k = 0; k < 3; k++) cyl(a, 0xac4135, 0, k * 5 + 2, 0, 3.83 - (k * 5 + 1) * 0.09, 2, 24, 0.94)
    cyl(a, dark, 0, 16, 0, 3.7, 0.45, 24)
    cyl(a, warm, 0, 17.4, 0, 1.98, 2.4, 16)
    cyl(a, 0xa2332a, 0, 19.5, 0, 2.81, 2, 16, 0.06)
    for (let k = 0; k < 10; k++) {
      const t = k * 0.628
      cyl(a, steel, 2.04 * Math.sin(t), 17.45, 2.04 * Math.cos(t), 0.086, 2.5)
    }
    for (let i = 0; i < 6; i++) {
      const x = ((i % 3) - 1) * 6.8,
        z = i < 3 ? -12 : 12
      cyl(a, 0x904421, x, 1.28, z, 0.07, 2.56)
      cyl(a, i % 2 ? blue : 0xd05631, x, 2.74, z, 2.14, 0.91, 12, 0.09)
      box(a, cream, x + 0.85, 0.44, z, 0.84, 0.18, 2.04)
    }
  }
  for (const z of [77, 88]) {
    for (let i = 0; i < 22; i++)
      box(g, i % 2 ? 0xa67042 : 0x986039, -15.8 - i * 0.33, 0.064, z, 0.318, 0.15, 2.61)
    for (const x of [-16, -19, -22.6])
      for (const side of [-1, 1]) {
        cyl(g, 0x663c25, x, -0.1, z + side * 1.14, 0.124, 1.92)
        cyl(g, warm, x, 0.94, z + side * 1.14, 0.132, 0.18)
      }
  }
  plane(g, sign('اسکلهٔ گشت خلیج', '#126476', 'GULF   •   MARINA'), -14.86, 2.33, 82.5, 4.7, 1, PI / 2)
  for (let z of [80.5, 84.5]) cyl(g, steel, -14.89, 1.18, z, 0.067, 2.36)
  for (const [x, z, title, sub, bg] of [
    [89, 141, 'پلیس بندر', 'POLICE', '#1a5d48'],
    [89, -58, 'درمانگاه', 'CLINIC', '#af3834'],
    [9, 49, 'کافه ساحل', 'SAHEL   CAFE', '#246058'],
  ] as const) {
    plane(g, sign(title, bg, sub), x + 0.9, 3.38, z, 6, 1.2, -PI / 2)
    for (const s of [-1, 1]) cyl(g, steel, x + 0.98, 1.54, z + 2.55 * s, 0.055, 3.08)
  }
  bake(g)
  return g
}
export function residence(g: T.Group, mid: number, luxury: boolean) {
  const b = group(g, 21, 0, mid),
    w = luxury ? 18 : 14,
    h = luxury ? 7.4 : 4.7
  box(b, cream, 0, h * 0.5, 0, 14, h, w)
  box(b, 0xf5dfbe, 0, h, 0, 15, 0.4, w + 1)
  for (const side of [-1, 1]) {
    for (const depth of [-7.8, -1, 6.4]) cyl(b, cream, depth, h / 2, side * (w * 0.5 - 0.4), 0.42, h)
    for (let k = 0; k < (luxury ? 2 : 1); k++) {
      const y = 2.28 + k * 3.2
      plane(b, windows, -7.04, y, side * 4, 3.3, 1.97, -PI / 2)
      box(b, blue, -7.19, y - 1.09, side * 4, 0.44, 0.17, 3.64)
      for (const t of [-1, 1]) box(b, blue, -7.15, y, side * 4 + t * 1.76, 0.25, 2.2, 0.37)
    }
  }
  box(b, 0x744126, -7.1, 1.48, 0, 0.24, 2.95, 2.1)
  box(b, blue, -8, 3.48, 0, 3, 0.18, 4.33)
  plane(
    b,
    sign(luxury ? 'ویلای نخل' : 'خانهٔ ساحلی', '#1d6463', luxury ? 'PALM   VILLA' : 'BEACH   HOUSE'),
    -8.98,
    3.95,
    0,
    4,
    0.94,
    -PI / 2,
  )
  box(b, cream, 1, h + 1.6, 3, 3, 3.4, 3)
  box(b, cream, 1, h + 3.46, 3, 3.44, 0.34, 3.44)
  for (let z of [-1, 0, 1]) box(b, dark, -0.51, h + 2.12, 3 + z, 0.05, 1.77, 0.6)
}
