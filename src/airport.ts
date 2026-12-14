import * as T from 'three'
import {
  PI,
  box,
  plane,
  cyl,
  group,
  steel,
  dark,
  white,
  warm,
  red,
  windows,
  uv,
  asphalt,
  sign,
  lit,
  bake,
  oval,
  rod,
  V,
} from './art'
const runwayBlue = lit('#72d3fe', 1.8)
export function airfield(
  g: T.Group,
  j: number,
  solid: (a: number, b: number, w: number, d: number, h?: number) => void,
) {
  box(g, 0xb49874, 42, -0.22, 48, 70, 0.39, 96)
  box(g, asphalt, 48, -0.101, 48, 30, 0.2, 96)
  for (let s of [-1, 1]) {
    box(g, 0xe6dbbf, 48 + s * 14, 0.021, 48, 0.26, 0.02, 96)
    for (let i = 0; i < 8; i++) cyl(g, runwayBlue, 48 + s * 14.75, 0.13, i * 12, 0.105, 0.23)
  }
  for (let i = 0; i < 4; i++) box(g, 0xffefd7, 48, 0.016, i * 24 + 5, 0.53, 0.025, 10)
  if (j === 0 || j === -1) {
    box(g, 0x948b82, 20, -0.041, 48, 26, 0.1, 96)
    const hall = group(g, 21, 0, 50)
    hall.rotation.y = -PI / 2
    box(hall, 0xbdbcbb, 0, 3.8, 0, 66, 7.6, 13)
    for (const s of [-1, 1]) {
      const face = group(hall)
      face.rotation.y = s > 0 ? 0 : PI
      uv(plane(face, windows, 0, 3.68, 6.53, 64, 6.68), 6, 1)
      for (let k = -8; k <= 8; k++) box(face, 0xd7d5cb, k * 4, 4, 6.72, 0.23, 8, 0.7)
      box(face, 0x226976, 0, 6.44, 7, 66, 0.8, 0.41)
    }
    box(hall, 0xe3dcc9, 0, 8, 1, 69, 0.65, 20)
    plane(
      hall,
      sign('فرودگاه خلیج فارس', '#19505f', 'PERSIAN   GULF   •   TERMINAL'),
      0,
      7,
      11.06,
      13,
      2.1,
    )
    for (const x of [-30, -21, -12, -3, 6, 15, 24]) {
      cyl(hall, steel, x, 3.88, 10, 0.18, 7.76)
      box(hall, warm, x, 7.56, 9, 6.8, 0.12, 0.17)
      solid(11, 50 + x, 0.39, 0.39)
    }
    solid(21, 50, 13, 66, 8)
    if (!j) {
      const tower = group(g, 22, 0, 92)
      cyl(tower, 0xc0ad9a, 0, 9, 0, 2.62, 18, 12, 0.76)
      cyl(tower, dark, 0, 18, 0, 3.4, 1.9, 12, 1.46)
      cyl(tower, 0x235264, 0, 20, 0, 4.14, 2.44, 12, 1.15)
      cyl(tower, white, 0, 21.28, 0, 4.81, 0.18, 12)
      cyl(tower, steel, 0, 24, 0, 0.097, 6)
      cyl(tower, red, 0, 27, 0, 0.18, 0.4)
      solid(22, 92, 6, 6, 21)
    }
  } else {
    for (let k = 0; k < 2; k++) {
      const h = group(g, 20, 0, 25 + k * 46)
      box(h, j < -2 ? 0x777a68 : 0xbcbfc3, 0, 3.43, 0, 19, 6.86, 31)
      for (let s of [-1, 1]) {
        box(h, 0x69757c, 0, 8, s * 8, 20, 0.36, 16.75).rotation.x = 0.15 * s
        box(h, 0x354756, s * 9.53, 3.1, 0, 0.08, 6.2, 25)
        for (let i = 0; i < 10; i++) box(h, steel, s * 9.62, 3.1, i * 2.7 - 12, 0.11, 6.2, 0.095)
      }
      plane(
        h,
        j < -2
          ? sign('پایگاه خیالی آفتاب', '#4a584b', 'AFTAB   •   FICTIONAL AIRFIELD')
          : sign('آشیانه پرواز', '#445c6a', 'MAINTENANCE'),
        -9.75,
        5.64,
        0,
        8,
        1.6,
        -PI / 2,
      )
      solid(20, 25 + k * 46, 19, 31, 9)
    }
  }
}
export function aircraft(scene: T.Scene) {
  const a = group(scene)
  oval(a, 0xf2eed9, 0, 0, 0, 1.52, 1.55, 13)
  oval(a, 0x244458, 0, 0.28, -11, 0.77, 0.55, 1.7)
  for (let s of [-1, 1]) {
    const f = group(a)
    f.scale.x = s
    box(f, 0xdedbc8, 6, 0, 1, 12, 0.32, 3.25).rotation.y = -0.31
    box(f, 0x226883, 11.58, 0.44, 2.77, 0.16, 1.19, 2.2).rotation.z = -0.42
    cyl(f, 0x286b78, 5, -0.88, -1, 0.88, 3.5, 16).rotation.x = PI / 2
    cyl(f, dark, 5, -0.88, -2.8, 0.7, 0.14, 16).rotation.x = PI / 2
    box(f, s > 0 ? red : white, 11.76, 0.86, 2.66, 0.25, 0.19, 0.25)
    for (let i = 0; i < 16; i++)
      oval(f, dark, 1.51 * Math.sqrt(1 - ((i - 8) / 13) ** 2), 0.39, i - 8, 0.07, 0.217, 0.153)
    rod(f, steel, new V(1, 0, 1), new V(2, -2.66, 1), 0.115)
    cyl(f, dark, 2, -2.64, 1, 0.41, 0.42).rotation.z = PI / 2
  }
  box(a, 0x197893, 0, 1.87, 10, 0.41, 4.48, 2.7).rotation.x = 0.4
  box(a, 0xf4eee4, 0, 0.55, 10, 8, 0.24, 1.81)
  cyl(a, dark, 0, -2.62, -7, 0.42, 0.3).rotation.z = PI / 2
  cyl(a, steel, 0, -1.47, -7, 0.11, 2.24)
  bake(a, false)
  return (tm: number) => {
    const z = 639 - ((tm * 21) % 1280)
    a.position.set(368, 3.06 + Math.max(0, Math.abs(z) - 120) * 0.29, z)
    a.rotation.x = z > 120 ? -0.081 : z < -120 ? 0.21 : 0
  }
}
