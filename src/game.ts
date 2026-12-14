import { fleet } from './fleet'
import { points, places, islandAt, offshore, east, west } from './places'
import { taxi, kandura, interiors } from './story'
import { streets, patrolCar } from './streets'
import { readPreference } from './preferences'
import * as T from 'three'
import { V, PI, clamp, mix, group, lit, mesh, shadow, flare, box, bake, steel, oval } from './art'
import { vehicle, person, stride, animateCar, names } from './models'
import { physics } from './physics'
import { traffic } from './traffic'
import { city } from './city'
import { gulf } from './gulf'
import { sound } from './audio'
export const point = (x: number, z: number) => new V(x, 0, z)
export const jobs = [
  { fa: 'تاکسی ساحلی', en: 'Coastal taxi', reward: 740, route: [point(-5.86, 28), point(-5.86, -135)] },
  { fa: 'بار بازار', en: 'Market delivery', reward: 1190, route: [point(79, -46), point(160, 115)] },
  {
    fa: 'حمل بار بندر',
    en: 'Port freight',
    reward: 1700,
    route: [point(-4, -324), point(80, -223), point(160, -142)],
  },
  {
    fa: 'مسابقهٔ بلوار',
    en: 'Boulevard sprint',
    reward: 2400,
    route: [point(2, 122), point(1, -91), point(153, -95), point(160, 89), point(6, 96)],
  },
  {
    fa: 'ترانسفر فرودگاه',
    en: 'Airport shuttle',
    reward: 1980,
    route: [point(5.85, 79), point(325.78, 50)],
  },
  {
    fa: 'پیک دریایی',
    en: 'Island courier',
    reward: 2750,
    route: [point(-46, 54), point(-162, -64), point(-176, -96)],
  },
  {
    fa: 'گشت آسمان',
    en: 'Sky circuit',
    reward: 3650,
    route: [point(361, -211), point(361, 41), point(361, 340)],
  },
  {
    fa: 'مسافر نخلستان',
    en: 'Palm district taxi',
    reward: 3200,
    route: [point(5.86, 235), point(85.85, 635)],
  },
  {
    fa: 'گشت فانوس‌ها',
    en: 'Lighthouse tour',
    reward: 4200,
    route: [point(-55, 110), point(-210, 246), point(-249, 277)],
  },
  {
    fa: 'بستهٔ شبانه',
    en: 'Overnight express',
    reward: 3300,
    route: [point(80, 145), point(160, 333), point(80, 540), point(3, 691)],
  },
]
export const isTaxi = (i: number) => [0, 4, 7].includes(i)
export const marine = (i: number) => i === 5 || i === 8
export const fuelStop = point(92, 30),
  dealer = point(7, 152),
  cafe = point(9, 49)
export const pearls = [
  point(-10, -50),
  point(-10, 176),
  point(73, 70),
  point(90, -161),
  point(151, -41),
  point(233, 158),
  point(-10, -299),
  point(168, 222),
]
export const start = point(-8.27, 59)
const storeName = 'bandar-save-v1'
type Save = {
  money: number
  found: number[]
  won: number[]
  homes: number[]
  outfit: boolean
  owned: boolean
  health: number
  fuel: number
  x: number
  z: number
  yaw: number
  car: number
  level: number
  seen: number[]
  job?: number
  stage?: number
  left?: number
  parking?: number[][]
  vessels?: number[][]
  riding?: number
}
async function database(dbName: string) {
  return new Promise<IDBDatabase>((ok, fail) => {
    const req = indexedDB.open(dbName, 1)
    req.onupgradeneeded = () => req.result.createObjectStore('progress')
    req.onerror = () => fail(req.error)
    req.onsuccess = () => ok(req.result)
  })
}
export async function game(renderer: T.WebGLRenderer, dbName = storeName) {
  const [phy, db] = await Promise.all([physics(), database(dbName).catch(() => null)])
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(60, 1, 0.05, 1600)
  const p = start.clone(),
    keys = new Set<string>(),
    audio = sound()
  const quality = Number(
    readPreference('quality') ?? (navigator.hardwareConcurrency <= 4 || innerWidth < 700 ? 0 : 1),
  )
  const s = {
    quality,
    lang: readPreference('language') || 'fa',
    weather: 0,
    hour: 17.55,
    clock: true,
    started: false,
    menu: '',
    fps: 0,
    showFPS: false,
    mute: false,
    cam: 0,
    yaw: 0,
    pitch: 0.122,
    speed: 0,
    time: 0,
    toast: '',
    until: 0,
    prompt: '',
    job: 0,
    stage: 0,
    limit: 0,
    gps: null as T.Vector3 | null,
    drive: -1,
    ready: false,
    room: '',
    remain: 0,
    dead: 0,
    music: readPreference('music') !== '0',
    interlude: '',
    guest: false,
    guestCar: -1,
    landing: false,
    craft: -1,
    waiting: 0,
    location: '',
    head: false,
    shake: true,
    zone: 0,
  }
  const tr = (fa: string, en: string) => (s.lang === 'fa' ? fa : en)
  const stats: Save = {
    money: 2500,
    found: [],
    won: [],
    homes: [],
    outfit: false,
    owned: false,
    health: 100,
    fuel: 100,
    x: p.x,
    z: p.z,
    yaw: 0,
    car: -1,
    level: 0,
    seen: [0],
  }
  function notify(str: string) {
    s.toast = str
    s.until = performance.now() + 3200
  }
  function save(manual = false) {
    if (s.dead || s.room === 'jail' || ride.mode) {
      if (manual) notify(tr('بعد از این صحنه ذخیره کن', 'Wait for the scene to finish'))
      return
    }

    if (!db) {
      if (manual) notify(tr('ذخیره در دسترس نیست', 'Storage unavailable'))
      return
    }
    Object.assign(stats, {
      x: p.x,
      z: p.z,
      yaw: heading,
      car: s.drive,
      riding: boats.id,
      vessels: boats.craft.map((m) => [m.position.x, m.position.z, m.rotation.y]),
      job: s.job,
      stage: s.stage,
      left: Math.max(0, s.limit - s.time),
      parking: cars.map(({ m }) => [m.position.x, m.position.z, m.rotation.y]),
    })
    const tx = db.transaction('progress', 'readwrite')
    tx.objectStore('progress').put(stats, 'slot2')
    if (manual) tx.oncomplete = () => notify(tr('بازی ذخیره شد', 'Game saved'))
    tx.onabort = () => notify(tr('ذخیره نشد', 'Save failed'))
  }
  const world = city(scene, phy),
    sky = gulf(scene),
    ai = traffic(scene, phy)
  const bodies = [person(), kandura()]
  let hero = bodies[0]
  scene.add(...bodies)
  bodies[1].visible = false
  const ride = taxi(scene),
    boats = fleet(scene),
    street = streets(scene, ai, phy, audio),
    inside = interiors()
  const law = street.state
  function outfit() {
    bodies.forEach((m) => (m.visible = false))
    hero = bodies[Number(stats.outfit)]
  }

  const cars = [
    [0, -5.97, 56.5],
    [1, 5.97, 12],
    [2, 5.94, -49],
    [3, 5.95, 69],
    [0, -5.96, -206],
    [2, -5.95, -318],
    [1, 74, 60],
    [0, 86, -124],
    [5, 5.95, 151],
    [3, 154, -65],
    [0, -5.95, 214],
    [2, 166, 132],
    [1, -5.96, 101],
    [6, 85.88, 141],
    [0, 5.86, 541],
    [2, 85.98, 595],
    [6, 5.91, -116],
    [3, 316, -336],
  ].map(([id, x, z]) => {
    const m = id === 6 ? patrolCar() : vehicle(id)
    scene.add(m)
    m.position.set(x, 0, z)
    const col = phy.block(x, z, 1.81, id === 1 ? 4 : 4.54, 1.52)
    return { m, id, col, home: m.position.clone() }
  })

  const boxes = group(scene)
  for (let i = 0; i < 3; i++) {
    const c = group(boxes, i === 2 ? 0 : i - 0.5, i === 2 ? 1.13 : 0.43, 0)
    box(c, 0xad6d32, 0, 0, 0, 0.91, 0.69, 0.66)
    for (const x of [-0.36, 0.36]) box(c, 0xecc17f, x, 0, 0, 0.077, 0.71, 0.68)
    box(c, steel, 0, 0, 0, 0.07, 0.72, 0.69)
  }
  bake(boxes)
  const driver = group(scene)
  oval(driver, 0x263244, -0.414, 1.039, -0.36, 0.245, 0.21, 0.139)
  oval(driver, 0xa96a47, -0.414, 1.187, -0.359, 0.117, 0.144, 0.123)
  oval(driver, 0x302429, -0.414, 1.267, -0.35, 0.124, 0.091, 0.121)
  bake(driver)
  const spot = new T.SpotLight(0xffedc4, 118, 36, 0.57, 0.53, 1.45)
  scene.add(spot, spot.target)
  const amber = lit('#ffb324', 1.9),
    aqua = lit('#30dec8', 1.5)
  const gems = pearls.map((v) => {
    const m = mesh(scene, new T.OctahedronGeometry(0.27), aqua)
    m.position.copy(v)
    m.castShadow = false
    return m
  })
  const marker = group(scene),
    ring = mesh(marker, new T.TorusGeometry(1.82, 0.043, 5, 45), amber)
  ring.rotation.x = PI / 2
  const spark = mesh(marker, new T.OctahedronGeometry(0.47), amber)
  spark.scale.y = 1.48
  flare(marker, 0, 2, 0, 2.4)
  let heading = 0,
    vertical = 0,
    pace = 0,
    stridePhase = 0,
    velocity = 0,
    steer = 0,
    slide = 0,
    turnDelay = 0,
    crash = 0,
    wet = false,
    autoWeather = 128,
    camReset = true
  const wanted = new V(),
    aim = new V(),
    offset = new V(),
    forward = new V(),
    last = new V()
  const down = (key: string) => Number(keys.has(key))
  const active = () => cars[s.drive]
  const dest = () =>
    s.gps ??
    (marine(s.job) && boats.id < 0
      ? points.pier
      : s.job === 6 && boats.id !== 2
        ? points.air
        : jobs[s.job].route[s.stage])
  const aboard = () => !!active() || boats.id >= 0
  const locked = () => !!(s.dead || ride.mode || s.room)
  const safe = () => !!(s.room || s.dead || boats.airborne || wet || (boats.id >= 0 && p.x < -40))
  function status() {
    const c = active()
    if (c) return c.id === 6 ? tr('پلیس بندر', 'Patrol car') : names[c.id]
    return [tr('موج', 'Speedboat'), tr('مروارید', 'Pearl dhow'), tr('فانتوم خلیج', 'Gulf Phantom')][
      boats.id
    ]
  }
  function passengerStop() {
    const pos = jobs[s.job].route[s.stage]
    return new V(pos.x < 0 ? -9 : pos.x + 3.1, 0.12, pos.z)
  }
  function disembark() {
    boats.leave(p)
    s.craft = -1
    s.landing = false
    wet = false
    velocity = s.speed = vertical = pace = 0
    camReset = true
    s.cam = 0
    s.pitch = 0.13
  }
  function travel(index: number) {
    if (law.wanted || locked() || s.guest) {
      notify(tr('سفر سریع اکنون ممکن نیست', 'Fast travel unavailable'))
      return
    }
    park()
    disembark()
    boats.reset()
    if (s.limit) choose(s.job)
    const pos = places[index][0]
    p.copy(pos)
    if (index === 5) p.x += 1.75
    s.yaw = heading = index === 3 ? -1.57 : index === 1 || index === 2 ? 1.57 : index === 0 ? 0 : -1.57
    s.gps = null
    keys.clear()
    world.stream(p, s.quality, 6)
  }
  function room(name: string, duration: number) {
    law.armed = false
    s.room = name
    s.remain = duration
    keys.clear()
    pace = 0
    camReset = true
  }
  function finishRoom() {
    const r = s.room
    s.room = ''
    s.remain = 0
    if (r === 'meal') {
      stats.health = 100
      notify(tr('غذای بندری • جان کامل شد', 'Meal finished • full health'))
    }
    if (r === 'prayer') notify(tr('قبول باشه جعفر', 'Prayer completed'))
    if (r === 'jail') {
      p.copy(points.police)
      p.x += 1.75
      notify(tr('آزاد شدی', 'Released'))
      world.stream(p, s.quality, 5)
    }
    if (r === 'house') notify(tr('از خانه بیرون آمدی', 'Left home'))
    save()
  }
  function arrest() {
    park()
    disembark()
    ride.clear()
    s.guest = false
    choose(s.job)
    stats.money = Math.max(0, stats.money - 350)
    s.gps = null
    room('jail', 9)
  }
  function damage(n: number) {
    if (s.dead || s.room || ride.mode) return
    stats.health = Math.max(0, stats.health - n)
    law.hurt = 0.48
    if (stats.health <= 0) {
      park()
      disembark()
      street.clear()
      ride.clear()
      s.dead = 4.5
      keys.clear()
      stats.money = Math.max(0, stats.money - 250)
      s.guest = false
      choose(s.job)
    }
  }
  function revive() {
    const pos = stats.homes.length ? places[stats.homes[0] === 0 ? 7 : 8][0] : points.hospital
    s.dead = 0
    s.cam = 0
    s.yaw = heading = 0
    s.pitch = 0.12
    hero.rotation.x = 0
    stats.health = 100
    p.copy(pos)
    world.stream(p, s.quality, 5)
    save()
    notify(tr('جعفر برگشت', 'Jafar is back'))
  }
  function changeOutfit() {
    stats.outfit = !stats.outfit
    outfit()
    save()
    notify(stats.outfit ? tr('دشداشه و غتره', 'Kandura and ghutra') : tr('لباس ساحلی', 'Beachwear'))
  }
  function toggleMusic() {
    s.music = !s.music
    notify(s.music ? tr('♪ باد بندر', '♪ Harbour Breeze') : tr('موسیقی خاموش', 'Music off'))
  }

  function distance(v: T.Vector3) {
    return Math.hypot(p.x - v.x, p.z - v.z)
  }
  function nearCar() {
    let best = 4.8,
      idx = -1
    cars.forEach((c, i) => {
      const d = distance(c.m.position)
      if (d < best) {
        best = d
        idx = i
      }
    })
    return idx
  }
  function park() {
    if (!active()) return
    const { col } = active()
    col.setTranslation({ x: p.x, y: 0.6, z: p.z })
    col.setRotation(phy.rot(heading))
    col.setEnabled(true)
    s.drive = -1
    velocity = s.speed = slide = steer = 0
    s.head = false
  }
  function reset() {
    park()
    disembark()
    ride.clear()
    street.clear()
    boats.reset()
    s.room = ''
    s.dead = s.remain = 0
    s.guest = false
    s.guestCar = -1
    s.waiting = 0
    s.interlude = ''
    hero.rotation.x = 0
    law.armed = false
    p.copy(start)
    heading = s.yaw = 0
    s.pitch = 0.122
    s.cam = 0
    camReset = true
    stats.health = 100
    stats.fuel = Math.max(32, stats.fuel)
    cars.forEach(({ m, col, home }) => {
      m.position.copy(home)
      m.rotation.set(0, 0, 0)
      col.setTranslation({ x: home.x, y: 0.6, z: home.z })
      col.setRotation(phy.rot(0))
      col.setEnabled(true)
    })
    s.job = 0
    s.stage = 0
    s.gps = null
    s.limit = 0
    vertical = pace = 0
    world.stream(p, s.quality, 5)
  }
  function enter(i: number) {
    const c = cars[i]
    law.armed = false
    if (c.id === 6) street.report(2)
    s.drive = i
    c.col.setEnabled(false)
    heading = s.yaw = c.m.rotation.y
    p.copy(c.m.position)
    pace = vertical = 0
    s.pitch = 0.176
    s.cam = 0
    camReset = true
    s.head = s.hour >= 17.5 || s.hour < 6
    audio.beep(115, 0.44, 0.17, 42, 'triangle')
  }
  async function load(previous = false) {
    if (!db) return notify(tr('ذخیره در دسترس نیست', 'Storage unavailable'))
    const data = await new Promise<Save | undefined>((ok) => {
      const store = db.transaction('progress').objectStore('progress')
      const r = store.get(previous ? 'slot' : 'slot2')
      r.onsuccess = () => {
        if (!previous && !r.result) {
          const old = store.get('slot')
          old.onsuccess = () => ok(old.result)
          old.onerror = () => ok(undefined)
        } else ok(r.result)
      }
      r.onerror = () => ok(undefined)
    })
    if (!data) {
      notify(tr('هنوز ذخیره‌ای نداری', 'No save yet'))
      return
    }
    reset()
    Object.assign(stats, data)
    stats.homes = data.homes ?? []
    stats.outfit = data.outfit ?? false
    outfit()
    p.set(data.x, 0, data.z)
    heading = s.yaw = data.yaw
    s.job = data.job ?? 0
    s.stage = data.stage ?? 0
    s.limit = data.left ? s.time + data.left : 0
    data.parking?.forEach(([x, z, a], i) => {
      const { m, col } = cars[i]
      m.position.set(x, 0, z)
      m.rotation.y = a
      col.setTranslation({ x, y: 0.59, z })
      col.setRotation(phy.rot(a))
    })
    if (data.car >= 0) {
      const c = cars[data.car]
      c.m.position.copy(p)
      c.m.rotation.y = heading
      enter(data.car)
    }
    if (data.vessels)
      data.vessels.forEach(([x, z, a], i) => {
        const v = boats.craft[i]
        if (i === 2 && data.riding === 2) return
        v.position.x = x
        v.position.z = z
        v.rotation.y = a
      })
    if (data.riding !== undefined && data.riding >= 0) {
      s.craft = data.riding
      s.yaw = heading = boats.mount(data.riding, p)
    }
    s.guest = isTaxi(s.job) && s.stage > 0 && !!active()
    if (isTaxi(s.job) && !s.guest) s.stage = 0
    s.guestCar = s.guest ? s.drive : -1
    world.stream(p, s.quality, 6)
    notify(tr('ذخیره بارگذاری شد', 'Save loaded'))
  }
  function interact() {
    if (locked()) return
    if (boats.id >= 0) {
      if (boats.id === 2 && (boats.airborne || s.speed > 1)) {
        boats.land()
        notify(tr('بازگشت خودکار به آشیانه', 'Returning to hangar'))
        return
      }
      if (s.speed > 2) {
        notify(tr('اول توقف کن', 'Stop first'))
        return
      }
      disembark()
      return
    }
    const id = boats.nearest(p)
    if (!active() && id >= 0) {
      s.craft = id
      heading = s.yaw = boats.mount(id, p)
      s.cam = 0
      s.pitch = 0.18
      camReset = true
      law.armed = false
      wet = false
      pace = 0
      vertical = 0
      return
    }
    if (s.guest) {
      notify(tr('اول مسافر را به مقصد برسان', 'Drop off the passenger first'))
      return
    }

    if (active()) {
      if (Math.abs(velocity) > 2) {
        notify(tr('اول توقف کن', 'Stop first'))
        return
      }
      const a = heading,
        old = active()
      park()
      old.col.setEnabled(false)
      for (const side of [-1, 1]) {
        const prev = p.clone()
        phy.move(p, side * 1.63 * Math.cos(a), -side * 1.63 * Math.sin(a), false, a)
        if (p.distanceTo(prev) > 1.21) break
        p.copy(prev)
        if (side === 1) {
          p.x -= 1.5 * Math.cos(a)
          p.z += 1.5 * Math.sin(a)
        }
      }
      old.col.setEnabled(true)
      s.cam = 0
      camReset = true
      return
    }
    const i = nearCar()
    if (i >= 0 && !wet) {
      if (i === 8 && !stats.owned) {
        notify(tr('برای خرید، E را بزن', 'Press E to buy'))
        return
      }
      enter(i)
    } else notify(tr('به یک خودروی پارک‌شده نزدیک شو', 'Move closer to a parked car'))
  }
  function homeIndex() {
    return [points.house, points.villa].findIndex((x) => distance(x) < 5.4)
  }
  function business() {
    if (boats.id >= 0) return
    const h = homeIndex()
    if (!active() && (h >= 0 || distance(points.mosque) < 5.4 || distance(cafe) < 6)) {
      if (law.wanted) return notify(tr('در حال تعقیب هستی', 'Wanted'))
      if (h >= 0) {
        const price = h ? 6800 : 3000
        if (!stats.homes.includes(h)) {
          if (stats.money < price) return notify(tr('پول کافی نداری', 'Not enough money'))
          stats.money -= price
          stats.homes.push(h)
          audio.beep(440, 0.43, 0.12, 880)
          save()
        }
        room('house', 0)
      } else if (distance(cafe) < 6) {
        if (stats.money < 60) return notify(tr('پول کافی نداری', 'Not enough money'))
        stats.money -= 60
        room('meal', 4.03)
      } else room('prayer', 10.2)
      return
    }
    if (distance(fuelStop) < 12) {
      const price = Math.ceil((100 - stats.fuel) * 3)
      if (stats.money < price) return notify(tr('موجودی کافی نیست', 'Insufficient funds'))
      stats.money -= price
      stats.fuel = 100
      notify(tr('باک پر شد', 'Tank filled'))
    } else if (distance(dealer) < 7 && !stats.owned) {
      if (stats.money < 2900) return notify(tr('موجودی کافی نیست', 'Insufficient funds'))
      stats.money -= 2900
      stats.owned = true
      notify(tr('پارس خریداری شد', 'Pars purchased'))
    } else if (ai.walkers.some((w) => w.m.visible && distance(w.m.position) < 4)) {
      notify(tr('سلام مسافر! بازار ماهی سمت اسکله‌ست.', 'Welcome! The fish market is by the docks.'))
      return
    } else return
    save()
    audio.beep(560)
  }
  function choose(i: number) {
    if (ride.mode) return
    if (s.guest && s.job === i) {
      s.gps = null
      return
    }
    s.guest = false
    s.guestCar = -1
    s.waiting = 0
    ride.clear()
    s.gps = null
    s.job = i
    s.stage = 0
    s.limit = 0
  }
  function action(k: string) {
    if (s.dead) {
      if (k === 'Enter') revive()
      return
    }
    if (s.room) {
      if (s.room === 'house') {
        if (k === 'KeyT') changeOutfit()
        if (k === 'KeyE') finishRoom()
        if (k === 'KeyB') {
          stats.health = 100
          s.hour = 7
          finishRoom()
          notify(tr('صبح بخیر جعفر', 'Good morning, Jafar'))
        }
      }
      return
    }
    if (ride.mode) return
    if (k === 'KeyN') toggleMusic()
    if (k === 'KeyT' && !aboard()) changeOutfit()
    if (k === 'KeyG' && !aboard() && !wet) law.armed = !law.armed
    if ((k === 'KeyJ' || k === 'KeyK') && !aboard() && !wet) {
      heading = s.yaw
      street.attack(p, heading, k === 'KeyK')
    }
    if (boats.id === 2 && k === 'Space') {
      boats.land()
      return
    }

    if (k === 'KeyF') interact()
    if (k === 'KeyE') business()
    if (k === 'KeyC') {
      s.cam = (s.cam + 1) % 3
      camReset = true
    }
    if (k === 'KeyL' && active()) s.head = !s.head
    if (k === 'KeyH' && active()) {
      audio.beep(330, 0.55, 0.21, 325, 'sawtooth')
      audio.beep(410, 0.56, 0.11, 406, 'triangle')
    }
    if (k === 'Space' && !aboard() && !wet && Math.abs(vertical) < 0.01) vertical = 5.35
    if (k === 'KeyR') {
      if (law.wanted) return notify(tr('در حال تعقیب هستی', 'Wanted'))
      reset()
      notify(tr('بازگشت به ساحل', 'Back at the waterfront'))
    }
  }
  function look(dx: number, dy: number) {
    s.yaw -= dx * 0.004
    s.pitch = clamp(s.pitch + dy * 0.003, -0.57, 1.15)
    turnDelay = 2.15
  }
  function ground() {
    const x = p.x,
      z = p.z
    wet = false
    if (islandAt(p)) return 0.17
    if (x > 327) return 0.02
    if (x > -23.15 && x < -15.7 && [77, 88].some((k) => Math.abs(k - z) < 1.32)) return 0.15
    wet = x < -19.58 && !(z < -288 && x > -48)
    if (wet) return -1.84 + Math.sin(s.time * 2.7) * 0.069
    if (x < -16) return z < -288 ? 0.16 : Math.max(-0.8, 0.1 + (x + 16) * 0.2)
    if (x < -7) return 0.115
    return Math.abs(x - Math.round(x / 80) * 80) > 7 && Math.abs(z - Math.round(z / 96) * 96) > 7
      ? 0.105
      : 0
  }
  function step(dt: number) {
    const axis = down('KeyW') - down('KeyS'),
      side = down('KeyA') - down('KeyD'),
      car = active()
    if (boats.id >= 0) {
      heading = boats.move(p, dt, axis, side, !!down('Space'))
      s.speed = Math.abs(boats.speed)
      s.landing = boats.landing
      if (turnDelay <= 0 || s.cam === 2)
        s.yaw += Math.atan2(Math.sin(heading - s.yaw), Math.cos(heading - s.yaw)) * dt * 6.3
      return
    }
    let dx = 0,
      dz = 0
    last.copy(p)
    if (car) {
      const prev = velocity,
        max = [42, 39, 33, 40, 28, 47, 49][car.id]
      const throttle = stats.fuel > 0 ? axis : 0
      const brake = throttle * velocity < 0,
        hand = down('Space'),
        gear = Math.floor(Math.abs(velocity) / 9)
      velocity +=
        dt *
        (throttle * (brake ? 14 : 7.9 - car.id * 0.38 - gear * 0.96) -
          velocity * (0.045 + Math.abs(velocity) * 0.0015))
      velocity =
        Math.sign(velocity) * Math.max(0, Math.abs(velocity) - dt * (hand ? 9 : axis ? 0.2 : 1.55))
      velocity = clamp(velocity, -11, max)
      if (!stats.fuel && Math.abs(velocity) < 0.5) velocity = 0
      steer = mix(steer, side * (0.56 / (1 + Math.abs(velocity) * 0.047)), dt * 6.8)
      heading += steer * clamp(velocity * 0.32, -3, 3) * dt * (hand ? 1.69 : 1)
      slide = mix(
        slide,
        steer * velocity * (hand ? 0.91 : 0.094),
        dt * (hand || s.weather === 1 ? 2.45 : 8),
      )
      dx = -Math.sin(heading) * velocity + Math.cos(heading) * slide
      dz = -Math.cos(heading) * velocity - Math.sin(heading) * slide
      stats.fuel = Math.max(0, stats.fuel - Math.abs(velocity) * dt * 0.019)
      if (turnDelay <= 0 || s.cam === 2)
        s.yaw +=
          Math.atan2(Math.sin(heading - s.yaw), Math.cos(heading - s.yaw)) *
          dt *
          (s.cam === 2 ? 18 : 4.3)
      animateCar(car.m, velocity * dt, steer, brake || !!hand, velocity < -0.25)
      car.m.children[0].position.y =
        Math.sin(s.time * 14) * 0.007 * Math.min(1, Math.abs(velocity) * 0.09)
      car.m.children[0].rotation.x += clamp((velocity - prev) * 0.13, -0.025, 0.025)
    } else {
      const moving = !!(axis || side),
        speed = wet
          ? 2.4
          : down('ControlLeft')
            ? 1.57
            : down('ShiftLeft') || (axis > 0 && down('DoubleTapRun')) || down('StickRun')
              ? 8.2
              : down('KeyQ')
                ? 1.74
                : 3.72
      pace = mix(pace, moving ? speed : 0, dt * 11)
      if (moving) {
        const target = s.yaw + Math.atan2(side, axis)
        heading += Math.atan2(Math.sin(target - heading), Math.cos(target - heading)) * dt * 16
      }
      if (law.armed || law.attack > 0) heading = s.yaw
      dx = -Math.sin(law.armed ? s.yaw + Math.atan2(side, axis) : heading) * pace
      dz = -Math.cos(law.armed ? s.yaw + Math.atan2(side, axis) : heading) * pace
    }
    const miss = phy.move(p, dx * dt, dz * dt, !!car, heading)
    if (!car && !wet && s.time > crash + 1.4) {
      const impact = ai.cars.find(
        (c) =>
          c.m.visible &&
          c.speed > 4 &&
          Math.abs(c.axis ? c.p.z - p.z : c.p.x - p.x) < 1.17 &&
          Math.abs(c.axis ? c.p.x - p.x : c.p.z - p.z) < (c.id === 4 ? 4.6 : 2.6),
      )
      if (impact) {
        crash = s.time
        damage(impact.speed * 2)
        impact.speed = 0
        audio.beep(97, 0.19, 0.26, 32, 'triangle')
      }
    }
    if (car && miss > Math.max(0.019, Math.abs(velocity) * dt * 0.26)) {
      if (Math.abs(velocity) > 5 && s.time > crash + 0.7) {
        damage(Math.abs(velocity) * 0.88)
        crash = s.time
        audio.beep(110, 0.29, 0.41, 22, 'sawtooth')
        if (s.dead) return
      }
      velocity *= -0.23
      slide = 0
    }
    if (car && p.x < -15.3 && p.z >= -288 && last.z < -288) {
      p.z = last.z
      velocity *= -0.23
    }
    p.x = clamp(p.x, car ? (p.z < -288 ? -46 : -15.3) : offshore, 389)
    p.z = clamp(p.z, west, east)
    if (
      car &&
      (p.x === 389 || p.z === west || p.z === east || (p.x <= -15.3 && p.z >= -288) || p.x <= -46)
    )
      velocity *= -0.38
    const floor = ground()
    if (car) {
      p.y = mix(p.y, floor, 0.26)
      car.m.position.copy(p)
      car.m.rotation.y = heading
    } else {
      vertical -= dt * 14
      p.y += vertical * dt
      if (p.y <= floor || wet) {
        p.y = floor
        vertical = 0
      }
      stridePhase += dt * Math.min(13, pace * 2.65)
    }
    s.speed = car ? Math.abs(velocity) : pace
  }
  function advance() {
    const goal = jobs[s.job]
    audio.beep(670, 0.31, 0.16, 980)
    s.stage++
    s.gps = null
    if (s.stage === goal.route.length) {
      stats.money += goal.reward
      stats.level++
      stats.won.push(s.job)
      s.guest = false
      s.guestCar = -1
      choose((s.job + 1) % jobs.length)
      save()
      notify(tr('مأموریت کامل شد', 'Job complete') + '   + ' + goal.reward.toLocaleString('en-US'))
    } else if (s.job === 3 || s.job === 9) {
      if (s.stage === 1) s.limit = s.time + (s.job === 3 ? 69 : 90)
      notify(tr('ایست بازرسی', 'Checkpoint') + ' ' + s.stage + '/' + goal.route.length)
    } else if (isTaxi(s.job)) {
      s.guest = true
      s.guestCar = s.drive
      save()
      notify(tr('مسافر سوار شد', 'Passenger aboard'))
    } else
      notify(
        marine(s.job) || s.job === 6
          ? tr('به نشان بعدی برو', 'Next checkpoint')
          : tr('بار تحویل گرفته شد', 'Cargo collected'),
      )
  }
  function progress(dt: number) {
    const goal = jobs[s.job]
    if (s.gps && distance(s.gps) < 5) {
      s.gps = null
      notify(tr('به مقصد رسیدی', 'Waypoint reached'))
    }
    if (s.limit && s.time > s.limit) {
      choose(s.job)
      notify(tr('زمان تمام شد', 'Time expired'))
    }
    const target = goal.route[s.stage],
      d = distance(target)
    if (!s.gps) {
      if (isTaxi(s.job) && active() && !ride.mode) {
        const exact = d < 2.1 && Math.abs(velocity) < 0.75
        s.waiting = exact ? s.waiting + dt : 0
        if (s.waiting > 0.33) {
          velocity = slide = s.speed = 0
          s.waiting = 0
          keys.clear()
          ride.start(s.stage === 0, p, heading, passengerStop())
          s.interlude = ride.mode
        }
      } else if (marine(s.job)) {
        if (boats.id >= 0 && boats.id !== 2 && d < 10) advance()
      } else if (s.job === 6) {
        if (boats.airborne && d < 35) advance()
      } else if (active() && d < 6.2 && (s.job === 3 || s.job === 9 || Math.abs(velocity) < 1.76))
        advance()
    }

    gems.forEach((g, i) => {
      g.visible = !stats.found.includes(i) && distance(pearls[i]) < 64
      g.rotation.y = s.time
      g.position.y = 1.1 + Math.sin(s.time * 3) * 0.125
      if (g.visible && !boats.airborne && distance(pearls[i]) < 1.6) {
        stats.found.push(i)
        stats.money += 150
        save()
        audio.beep(980, 0.37, 0.14, 1520)
        notify(tr('مروارید', 'Pearl') + ' ' + stats.found.length + '/8   +150')
      }
    })
    s.zone =
      p.x < -100
        ? 7
        : p.z > 475
          ? 6
          : p.x > 308
            ? 5
            : p.z < -285
              ? 1
              : p.x > 145
                ? 2
                : p.z > 105
                  ? 3
                  : p.x > 43
                    ? 4
                    : 0
    if (!stats.seen.includes(s.zone)) {
      stats.seen.push(s.zone)
      stats.money += 90
      notify(tr('محلهٔ جدید', 'District discovered') + '   +90')
      save()
    }
    let tip = ''
    if (!aboard() && nearCar() >= 0)
      tip =
        'F|' +
        tr('سوار شو', 'Enter') +
        ' · ' +
        (names[cars[nearCar()].id] ?? tr('خودروی پلیس', 'Police car'))
    if (distance(fuelStop) < 12)
      tip = 'E|' + tr('بنزین بزن', 'Refuel') + ' · ' + Math.ceil((100 - stats.fuel) * 3)
    else if (distance(dealer) < 7 && !stats.owned) tip = 'E|' + tr('خرید پارس', 'Buy Pars') + ' · 2,900'
    else if (distance(cafe) < 6) tip = 'E|' + tr('غذا بخور', 'Eat') + ' · 60'
    else if (!tip && !active() && ai.walkers.some((w) => w.m.visible && distance(w.m.position) < 4))
      tip = 'E|' + tr('گفت‌وگو', 'Talk')
    if (!stats.fuel && active()) tip = 'R|' + tr('باک خالی است · بازگشت', 'Empty tank · Recover')
    const h = homeIndex()
    if (!aboard()) {
      if (h >= 0)
        tip = stats.homes.includes(h)
          ? 'E|' + tr('ورود به خانه', 'Enter home')
          : 'E|' + tr('خرید خانه', 'Buy home') + ' · ' + (h ? '6,800' : '3,000')
      if (distance(points.mosque) < 5.4) tip = 'E|' + tr('ورود به مسجد و نماز', 'Enter and pray')
      const id = boats.nearest(p)
      if (id >= 0)
        tip =
          'F|' +
          [
            tr('قایق تندرو', 'Speedboat'),
            tr('لنج مروارید', 'Dhow'),
            tr('جت فانتوم خلیج', 'Gulf Phantom'),
          ][id]
    } else if (boats.id >= 0)
      tip =
        boats.id === 2 && boats.airborne
          ? 'F|' + tr('بازگشت به آشیانه', 'Return to hangar')
          : 'F|' + tr('پیاده شو', 'Get off')
    else if (distance(cafe) < 6) tip = 'F|' + tr('برای غذا پیاده شو', 'Exit to eat')
    if (active() && isTaxi(s.job) && d < 9 && !s.gps)
      tip =
        'Space|' + (d < 2.1 ? tr('ایست کامل', 'Full stop') : tr('در حلقه پارک کن', 'Park in the ring'))
    s.prompt = tip
  }
  function view(dt: number) {
    const car = active(),
      fps = s.cam === 2
    const air = boats.id === 2
    boats.draw(p, s.time, fps, stats.outfit)
    const done = ride.draw(
      dt,
      p,
      heading,
      isTaxi(s.job) && !s.stage && distance(passengerStop()) < 65 ? passengerStop() : undefined,
      s.guest && !fps,
    )
    if (done) {
      s.interlude = ''
      camReset = true
      advance()
    }
    boxes.visible = (s.job === 1 || s.job === 2) && !s.stage && distance(dest()) < 60
    if (boxes.visible) boxes.position.set(s.job === 1 ? 71 : -9, 0.11, dest().z)
    driver.visible = !!car && (!fps || !!ride.mode)
    driver.position.copy(p)
    driver.rotation.y = heading
    hero.visible = !aboard() && !fps
    hero.position.copy(p)
    hero.rotation.y = heading
    stride(hero, stridePhase, pace, vertical !== 0, keys.has('ControlLeft'), wet)
    hero.rotation.x = s.dead ? Math.min(1.54, (4.5 - s.dead) * 3) : 0
    street.player(hero)
    if (ride.mode) {
      if (car) car.m.visible = true
      ride.camera(camera, p)
      marker.visible = false
      return
    }
    for (const c of cars) c.m.visible = distance(c.m.position) < 139
    if (car) {
      car.m.visible = !fps
      if (car.id === 6) car.m.getObjectByName('beacon')!.rotation.y = (Math.floor(s.time * 5) % 2) * PI
    }
    spot.visible = !!car && s.head
    spot.position.set(p.x - Math.sin(heading) * 2.21, p.y + 0.83, p.z - Math.cos(heading) * 2.21)
    spot.target.position.set(p.x - Math.sin(heading) * 15, 0, p.z - Math.cos(heading) * 15)
    marker.position.copy(dest())
    marker.position.y = s.job === 6 && boats.airborne && !s.gps ? 84 : dest().x < -19 ? -0.38 : 0.14
    ring.scale.setScalar(
      s.job === 6 && boats.airborne ? 8 : dest().x < -20 ? 2.8 : isTaxi(s.job) ? 1.14 : 1,
    )
    ring.rotation.x = s.job === 6 && boats.airborne ? 0 : -PI / 2
    marker.visible = distance(dest()) < (boats.airborne ? 320 : 165)
    spark.position.y = 2.18 + Math.sin(s.time * 2) * 0.22
    spark.rotation.y = s.time * 1.6
    const height = fps ? (car ? 1.25 : 1.66) : car ? 1.24 : 1.32
    aim.copy(p)
    aim.y += air
      ? 2.88
      : boats.id >= 0
        ? 1.72
        : wet
          ? 1.79
          : height - (keys.has('ControlLeft') && !car ? 0.32 : 0)
    const radius =
      !fps && air
        ? 18
        : !fps && boats.id >= 0
          ? 10
          : fps
            ? 0
            : car
              ? s.cam === 1
                ? 10
                : 6.84
              : s.cam === 1
                ? 6.55
                : innerWidth < 950
                  ? 4.7
                  : 4.15
    forward.set(
      -Math.sin(s.yaw) * Math.cos(s.pitch),
      -Math.sin(s.pitch),
      -Math.cos(s.yaw) * Math.cos(s.pitch),
    )
    offset.copy(forward).multiplyScalar(-radius)
    if (aboard() && !fps) offset.y += air ? 6.68 : 1.02
    if (!fps && !air) phy.clip(aim, offset)
    wanted.copy(aim).add(offset)
    wanted.y = Math.max(wanted.y, p.x < -16 ? -0.23 : 0.29)
    camera.position.lerp(
      wanted,
      camReset || fps || wanted.distanceTo(camera.position) > 3 ? 1 : 1 - Math.exp(-dt * 19),
    )
    camReset = false
    if (s.shake && crash && s.time - crash < 0.29) camera.position.y += Math.sin(s.time * 120) * 0.064
    camera.lookAt(fps ? aim.add(forward) : aim)
    camera.fov = mix(
      camera.fov,
      Math.max(58, innerWidth < innerHeight ? 74 : 58) +
        (car ? 4 + s.speed * 0.33 : !aboard() && !locked() ? clamp((pace - 3.72) * 1.12, 0, 5) : 0),
      0.15,
    )
    camera.updateProjectionMatrix()
  }
  let acc = 0,
    count = 0,
    elapsed = 0,
    day = 1,
    streamAt = 0
  function tick(delta: number, render = true) {
    const dt = Math.min(0.09, delta)
    if (!s.menu) {
      s.time += dt
      turnDelay -= dt
      if (s.clock && s.started) s.hour = (s.hour + dt * 0.0045) % 24
      if (s.clock && s.started && s.time > autoWeather) {
        s.weather = s.weather ? 0 : Math.random() > 0.5 ? 1 : 2
        autoWeather = s.time + (s.weather ? 45 : 155)
      }
      day = sky.update(p, s.time, s.hour, s.weather, dt)
      world.signals(s.time)
      if (s.room) {
        if (s.remain > 0) {
          s.remain -= dt
          if (s.remain <= 0) finishRoom()
        }
      } else if (s.dead) {
        s.dead -= dt
        if (s.dead <= 0) revive()
      } else if (!ride.mode) {
        ai.update(p, s.time, dt, s.quality, day)
        acc += dt
        while (acc >= 1 / 60) {
          step(1 / 60)
          acc -= 1 / 60
          if (s.dead) break
        }
        if (!s.dead) street.update(dt, s.time, p, !!active(), velocity, heading, safe(), damage, arrest)
      }
      if (s.time >= streamAt) {
        const backlog = world.stream(p, s.quality)
        streamAt = s.time + (backlog ? 0.035 : 0.28)
      }
      if (!locked()) progress(dt)
      view(dt)
    }
    const nearest = ai.cars.reduce(
      (a, b) => (b.m.visible && distance(b.p) < distance(a) ? b.p : a),
      ai.cars[0].p,
    )
    audio.update(
      p,
      s.time,
      aboard(),
      s.speed,
      !!s.menu || s.room === 'prayer',
      s.weather,
      s.mute,
      nearest,
      s.music,
    )
    if (!render) return
    renderer.toneMappingExposure = 1.08 + (1 - day) * 0.46
    if (s.room)
      inside.render(
        renderer,
        camera.aspect,
        s.room,
        (s.room === 'prayer' ? 10.2 : s.room === 'meal' ? 4.03 : 9) - s.remain,
        stats.outfit,
      )
    else renderer.render(scene, camera)
    count++
    elapsed += delta
    if (elapsed > 1) {
      s.fps = Math.round(count / elapsed)
      count = elapsed = 0
    }
  }
  function time(h: number) {
    s.hour = h
    s.clock = false
    sky.update(p, s.time, h, s.weather, 2)
  }
  const zones = () =>
    [
      [
        'بلوار ساحلی',
        'اسکلهٔ تجاری',
        'نخلستان',
        'بازار ماهی',
        'محلهٔ سورو',
        'فرودگاه',
        'ساحل شرقی',
        'جزایر فانوس',
      ],
      [
        'Coastal Boulevard',
        'Cargo Port',
        'Palm Grove',
        'Fish Market',
        'Suru Quarter',
        'Airport',
        'East Beach',
        'Lighthouse Islands',
      ],
    ][s.lang === 'fa' ? 0 : 1]
  world.stream(p, s.quality, 3)
  return {
    s,
    law,
    street,
    boats,
    travel,
    status,
    aboard,
    changeOutfit,
    toggleMusic,
    locked,
    ride,
    stats,
    p,
    keys,
    cars,
    hero,
    camera,
    renderer,
    sky,
    scene,
    ai,
    world,
    zones,
    tr,
    audio,
    tick,
    action,
    look,
    time,
    notify,
    choose,
    reset,
    save,
    load,
    active,
    dest,
    distance,
    interact,
  }
}
export type Game = Awaited<ReturnType<typeof game>>
