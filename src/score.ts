// بادِ بندر • Harbour Breeze. Original 32-bar 6/8 theme.
// The same stereo PCM generator powers the browser loop and the WAV export.
export function harbourBreeze(rate = 24000) {
  const step = 60 / 104 / 3,
    length = Math.round(32 * 12 * step * rate)
  const l = new Float32Array(length),
    r = new Float32Array(length)
  const pi = Math.PI * 2
  let seed = 1057
  const noise = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2147483648 - 1
  function add(time: number, dur: number, pan: number, fn: (t: number) => number) {
    const n = Math.floor(dur * rate),
      start = Math.round(time * rate)
    const left = Math.sqrt(0.5 - 0.5 * pan),
      right = Math.sqrt(0.5 + 0.5 * pan)
    for (let i = 0; i < n; i++) {
      const j = (i + start) % length,
        val = fn(i / rate) * Math.min(1, (n - i) / 200)
      l[j] += left * val
      r[j] += right * val
    }
  }
  function tone(time: number, note: number, pan: number, level: number, type: number, dur: number) {
    const f = 440 * 2 ** ((note - 69) / 12)
    add(time, dur, pan, (t) => {
      const a = pi * f * t
      if (type === 0)
        return level * Math.min(1, t * 120) * Math.exp(-2.2 * t) * (Math.sin(a) + 0.21 * Math.sin(a * 2))
      if (type === 1)
        return (
          level * Math.min(1, t * 3.5) * Math.exp(-0.91 * t) * (Math.sin(a) + Math.sin(a * 1.003) * 0.6)
        )
      const x = a + 0.03 * Math.sin(32 * t) + 0.64 * (1 - Math.exp(-45 * t))
      return (
        level *
        Math.min(1, t * 240) *
        Math.exp(-3.9 * t) *
        (Math.sin(x) +
          0.42 * Math.sin(2.001 * x + 0.3) +
          0.29 * Math.sin(3.008 * x) * Math.exp(-7 * t) +
          0.15 * Math.sin(4 * x) * Math.exp(-10 * t))
      )
    })
  }
  const tune = [
    [74, 0, 77, 76, 0, 74, 73, 0, 69, 0, 70, 73],
    [74, 0, 0, 0, 0, 69, 65, 0, 67, 69, 0, 0],
    [70, 0, 74, 77, 0, 76, 74, 0, 72, 70, 69, 0],
    [67, 0, 0, 69, 70, 0, 69, 0, 0, 0, 0, 0],
    [74, 0, 76, 77, 79, 0, 81, 0, 0, 79, 77, 0],
    [76, 0, 74, 72, 0, 70, 69, 0, 0, 65, 0, 67],
    [69, 70, 0, 73, 0, 76, 79, 0, 77, 76, 74, 73],
    [74, 0, 0, 0, 0, 0, 0, 0, 69, 70, 73, 0],
  ]
  const chords = [
    [38, 53, 57, 62],
    [38, 53, 57, 60],
    [34, 53, 58, 62],
    [33, 52, 57, 61],
    [31, 50, 55, 58],
    [36, 52, 55, 60],
    [33, 52, 57, 61],
    [38, 53, 57, 62],
  ]
  for (let b = 0; b < 32; b++) {
    const notes = chords[b % 8],
      start = b * step * 12
    for (let k = 1; k < 4; k++) tone(start + 0.023 * k, notes[k], k === 1 ? -0.61 : 0.55, 0.051, 1, 3.8)
    for (let j = 0; j < 12; j++) {
      const t = start + step * j + (j % 3 === 2 ? 0.009 : 0)
      if (j === 0 || j === 6 || (j === 10 && b % 2))
        tone(t, notes[0] + (j === 6 ? 7 : 0), 0, 0.28, 0, 1.35)
      if (b > 1 && b < 31) {
        if (j === 0 || j === 6 || (j === 8 && b % 2))
          add(
            t,
            0.43,
            0,
            (u) => 0.57 * Math.exp(-12 * u) * Math.sin(pi * (58 * u + 2.7 * (1 - Math.exp(-38 * u)))),
          )
        if (j === 3 || j === 9 || (j === 11 && b % 4 === 3))
          add(
            t,
            0.2,
            -0.25,
            (u) =>
              Math.exp(-26 * u) * (0.16 * noise() + 0.25 * Math.sin(pi * 211 * u) * Math.exp(-7 * u)),
          )
        let last = 0
        add(t + 0.005, 0.095, 0.64, (u) => {
          const n = noise(),
            v = n - last
          last = n
          return v * (j % 3 ? 0.068 : 0.113) * Math.exp(-54 * u)
        })
      }
      const note = tune[b % 8][j]
      if (note && (b < 16 || b >= 20 || j % 3 === 0)) {
        const pitch = b >= 8 && b < 16 && j % 3 === 0 ? note - 12 : note
        tone(t, pitch, -0.21, 0.19, 2, 1.45)
        if (b >= 24) tone(t + 0.018, note - 12, 0.39, 0.096, 2, 1.25)
        if (b % 4 === 2 && j === 3) tone(t - 0.062, note - 2, 0.01, 0.11, 2, 0.19)
      }
      if (j === 2 || j === 5 || j === 9) tone(t, notes[1 + (j % 3)] + 12, 0.62, 0.086, 2, 0.71)
    }
  }
  for (const channel of [l, r]) {
    const dry = channel.slice()
    for (let i = 0; i < length; i++) {
      for (const [delay, gain] of [
        [0.073, 0.1],
        [0.346, 0.14],
        [0.69, 0.066],
      ])
        channel[i] += dry[(i + length - Math.round(delay * rate)) % length] * gain
      channel[i] = Math.tanh(channel[i] * 1.19)
    }
  }
  return { l, r, rate }
}
