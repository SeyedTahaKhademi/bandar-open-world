import ScoreWorker from './score.worker?worker&inline'
import type { Vector3 } from 'three'
export function sound() {
  let ac: AudioContext | undefined,
    master: GainNode,
    music: GainNode,
    wind: GainNode,
    motor: GainNode,
    sea: GainNode,
    osc: OscillatorNode,
    traffic: GainNode,
    pan: StereoPannerNode
  function init() {
    if (ac) {
      void ac.resume()
      return
    }
    ac = new AudioContext()
    master = ac.createGain()
    master.gain.value = 0.45
    master.connect(ac.destination)
    music = ac.createGain()
    music.gain.value = 0
    music.connect(master)
    const ctx = ac,
      worker = new ScoreWorker()
    worker.onmessage = ({ data }) => {
      const buf = ctx.createBuffer(2, data.l.length, data.rate)
      buf.copyToChannel(data.l, 0)
      buf.copyToChannel(data.r, 1)
      const source = ctx.createBufferSource()
      source.buffer = buf
      source.loop = true
      source.connect(music)
      source.start()
      worker.terminate()
    }
    const buf = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate),
      a = buf.getChannelData(0)
    for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1
    function noise(hz: number) {
      const src = ac!.createBufferSource()
      src.buffer = buf
      src.loop = true
      const gain = ac!.createGain()
      gain.gain.value = 0
      const f = ac!.createBiquadFilter()
      f.type = 'lowpass'
      f.frequency.value = hz
      src.connect(f)
      f.connect(gain)
      gain.connect(master)
      src.start()
      return gain
    }
    wind = noise(550)
    sea = noise(1450)
    traffic = noise(239)
    pan = ac.createStereoPanner()
    traffic.disconnect()
    traffic.connect(pan)
    pan.connect(master)
    motor = ac.createGain()
    motor.gain.value = 0
    motor.connect(master)
    osc = ac.createOscillator()
    osc.type = 'triangle'
    osc.frequency.value = 65
    osc.connect(motor)
    osc.start()
  }
  function beep(freq: number, dur = 0.15, vol = 0.14, end = freq, type: OscillatorType = 'sine') {
    if (!ac) return
    const o = ac.createOscillator(),
      g = ac.createGain(),
      t = ac.currentTime
    o.type = type
    o.connect(g)
    g.connect(master)
    o.frequency.value = freq
    o.frequency.exponentialRampToValueAtTime(end, t + dur)
    g.gain.value = vol
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    o.start()
    o.stop(t + dur)
  }
  let step = 0,
    bird = 0
  function update(
    p: Vector3,
    t: number,
    drive: boolean,
    v: number,
    paused: boolean,
    weather: number,
    silent: boolean,
    near: Vector3,
    play = true,
  ) {
    if (!ac) return
    const now = ac.currentTime
    music.gain.setTargetAtTime(play ? 0.62 : 0, now, 0.14)
    master.gain.setTargetAtTime(paused || silent ? 0 : 0.46, now, 0.08)
    wind.gain.value = 0.043 + weather * 0.05 + v * 0.003
    sea.gain.value = (0.17 + 0.09 * Math.sin(t * 0.81)) / Math.max(1, (p.x + 19) * 0.105)
    traffic.gain.value = 0.63 / Math.max(1, p.distanceTo(near) * 0.28)
    pan.pan.value = Math.tanh((near.x - p.x) * 0.18)
    motor.gain.setTargetAtTime(drive ? 0.11 + v * 0.005 : 0, now, 0.07)
    osc.frequency.setTargetAtTime(41 + (v % 9) * 9 + v * 1.7, now, 0.067)
    if (!drive && v > 0.5 && t > step) {
      beep(113, 0.099, 0.12, 37, 'triangle')
      step = t + 0.49 / (1 + 0.24 * v)
    }
    if (t > bird && p.x < 28) {
      beep(1400, 0.42, 0.048, 2190)
      bird = t + 5 + Math.random() * 10
    }
  }
  return { init, beep, update }
}
