import * as T from 'three'
import { game, jobs, isTaxi, marine } from './game'
import '@fontsource-variable/vazirmatn'
import '@fontsource/barlow-condensed/latin-700.css'
const el = document.querySelector('pre')!
async function check() {
  const renderer = new T.WebGLRenderer({ antialias: true })
  renderer.setSize(900, 510, false)
  document.body.appendChild(renderer.domElement)
  const g = await game(renderer, 'bandar-local-qa2')
  const { s, p, world, stats } = g
  s.quality = 0
  g.camera.aspect = 900 / 510
  el.textContent = ''
  const test = (label: string, ok: boolean) => {
    el.textContent += (ok ? 'PASS ' : 'FAIL ') + label + '\n'
    if (!ok) throw Error(label)
  }
  const run = async (n: number) => {
    for (let j = 0; j < n; j++) {
      g.tick(0.08, false)
      if (j % 25 === 0) await new Promise<void>((ok) => requestAnimationFrame(() => ok()))
    }
  }
  await run(2)
  for (const mode of ['ShiftLeft', 'DoubleTapRun', 'StickRun']) {
    g.keys.add('KeyW')
    await run(5)
    const normal = s.speed,
      from = p.clone()
    g.keys.add(mode)
    await run(6)
    test('Sprint ' + mode, normal > 3 && s.speed > normal * 2 && p.distanceTo(from) > 2.8)
    g.keys.delete(mode)
    await run(5)
    test('Resume jog', s.speed < 4 && s.speed > 3)
    g.keys.clear()
    await run(7)
    test('Stop', s.speed < 0.05)
    g.reset()
  }
  g.interact()
  test('Enter', !!g.active())
  g.keys.add('KeyW')
  const z = p.z
  await run(12)
  test('Acceleration', p.z < z - 2 && s.speed > 4)
  g.keys.clear()
  g.keys.add('Space')
  await run(16)
  g.keys.clear()
  g.interact()
  test('Brake & exit', !g.active())
  for (const [i, job] of jobs.entries()) {
    g.reset()
    g.choose(i)
    if (marine(i)) g.travel(1)
    if (i === 6) g.travel(3)
    g.interact()
    if (i === 6) {
      g.keys.add('KeyW')
      await run(19)
      g.keys.clear()
      test('Takeoff', g.boats.airborne)
    }
    const money = stats.money
    for (const [k, v] of job.route.entries()) {
      p.x = v.x
      p.z = v.z
      world.stream(p, 0, 4)
      if (isTaxi(i)) {
        await run(8)
        test(job.en + ' ' + (k ? 'exit' : 'boarding'), g.ride.mode === (k ? 'out' : 'in'))
        await run(41)
      } else await run(1)
      if (!k && i === 0) {
        g.save()
        g.reset()
        await g.load()
        test('IndexedDB guest', s.stage === 1 && s.guest && !!g.active())
      }
    }
    test(job.en + ' reward', stats.money >= money + job.reward && stats.won.includes(i))
  }
  g.reset()
  g.changeOutfit()
  g.travel(7)
  g.action('KeyE')
  test('House', s.room === 'house' && stats.homes.includes(0))
  g.action('KeyB')
  g.travel(4)
  g.action('KeyE')
  test('Mosque', s.room === 'prayer')
  await run(131)
  g.travel(6)
  stats.health = 51
  g.action('KeyE')
  await run(52)
  test('Food', stats.health === 100 && s.room === '')
  g.travel(5)
  g.interact()
  test('Police car', g.active()?.id === 6 && !!g.law.wanted)
  await run(151)
  test('Jail', s.room === 'jail')
  await run(125)
  test('Released', !s.room && !g.law.wanted)
  g.reset()
  const a = g.ai.walkers[0]
  a.m.position.set(p.x, 0.12, p.z - 1)
  await run(2)
  g.action('KeyJ')
  test('Punch', a.busy)
  await run(92)
  test('Retaliation', stats.health < 100)
  await run(18)
  test('Death', s.dead > 0)
  await run(62)
  test('Respawn', !s.dead && stats.health === 100)
  g.reset()
  g.interact()
  a.m.position.set(p.x, 0.1, p.z - 4)
  g.keys.add('KeyW')
  await run(13)
  g.keys.clear()
  test('Car impact', a.busy && g.law.wanted > 0)
  g.reset()
  g.action('KeyG')
  a.m.position.set(p.x, 0.1, p.z - 3)
  g.action('KeyK')
  await run(3)
  test('Pulse hit', a.busy)
  g.reset()
  g.travel(1)
  g.interact()
  g.keys.add('KeyW')
  await run(55)
  g.keys.clear()
  test('Boat', p.x < -37)
  g.travel(2)
  g.interact()
  test('Dhow', g.boats.id === 1)
  g.travel(3)
  g.interact()
  g.keys.add('KeyW')
  await run(42)
  g.keys.clear()
  g.interact()
  await run(150)
  test('Return flight', !g.boats.airborne && !g.boats.landing && p.distanceTo(g.boats.spawn[2]) < 2)
  g.interact()
  g.travel(8)
  g.action('KeyE')
  test('Villa', stats.homes.length === 2)
  g.action('KeyE')
  await g.load()
  test('Persisted homes and clothing', stats.homes.length === 2 && stats.outfit)
  g.tick(0.02)
  el.textContent += 'DONE'
}
check().catch((e) => {
  el.textContent += '\n' + e.stack
  console.error(e)
})
