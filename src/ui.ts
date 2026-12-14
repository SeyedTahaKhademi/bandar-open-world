import { preference } from './preferences'
import { places } from './places'
import { type Game, jobs, isTaxi, marine } from './game'
import { chart } from './map'
import { names } from './models'
const icons = {
  sunset: '<path d="M2 17h20M6 21h12M6 15a6 6 0 1 1 12 0M12 2v3M2 12h2M20 12h2M4 5l2 2M20 5l-2 2"/>',
  pause: '<path d="M8 5v14M16 5v14" stroke-width="4"/>',
  money:
    '<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="12" cy="12" r="3.3"/><path d="M5 10v4m14-4v4"/>',
  pin: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/>',
  car: '<path d="M3 16v-4l2-2 2-5h10l2 5 2 2v4zm2-6h14M5 16v3m14-3v3M6 13h2m8 0h2"/>',
  cross: '<path d="M12 4v16M4 12h16" stroke-width="5"/>',
  gas: '<path d="M4 20V4h10v16M2 20h14M4 10h10m0 2h2q2 0 2 2v2a2 2 0 004 0V8l-4-4"/>',
  map: '<path d="M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zm6-2v16m6-14v16"/>',
  flag: '<path d="M5 22V3l14 1-3 5 3 5-14-1"/>',
}
const icon = (name: keyof typeof icons) =>
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">' +
  icons[name] +
  '</svg>'
const by = (id: string) => document.getElementById(id)!
const content = new Map<string, string>()
const put = (id: string, value: string) => {
  if (content.get(id) !== value) {
    by(id).innerHTML = value
    content.set(id, value)
  }
}
const key = (k: string) => '<kbd>' + k + '</kbd>'
const num = (n: number) => String(Math.floor(n)).padStart(2, '0')
export function interfaceFor(g: Game, resize: () => void) {
  const { s, stats, tr, keys, audio } = g
  by('overlay').innerHTML = `
 <main id="hud">
 <div id="brand"><svg viewBox="0 0 60 48"><path d="M6 28a23 23 0 0 1 46 0" fill="#ffb951"/><path d="M2 31q9-4 19 0t19 0 18 0M4 38q9-4 18 0t18 0 16 0M10 45q7-3 15 0t17 0" stroke="white" fill="none" stroke-width="3.2"/></svg><div>BANDAR<small>OPEN WORLD</small></div></div>
 <div id="top"><div id="values"><b id="money"></b><span id="clock"></span></div><button data-do="pause" id="pause" aria-label="Pause">${icon('pause')}</button></div>
 <div id="fps"></div><div id="vignette"></div><div id="aim"></div><div id="heat"></div>
 <button id="jafar" data-do="profile"></button>
 <div id="cinema" hidden></div>
 <button id="radar" data-do="map" aria-label="Map"><canvas id="mini"></canvas><div id="bars">${icon('cross')}<i><span id="hp"></span></i>${icon('gas')}<i><span id="fuel"></span></i></div></button>
 <div id="district"></div>
 <div id="message"></div><button id="prompt"></button>
 <div id="vehicle"></div><button id="mission" data-do="map"></button>
 <div id="tips"></div>
 <div id="touch"><button data-key="KeyJ" id="jab">J</button><button data-key="KeyK" id="pulse">K</button><div id="stick"><i></i></div><button data-key="KeyF">F</button><button data-key="Space" id="pedal">↑</button><button id="sprint" data-key="ShiftLeft">دویدن</button><button data-key="KeyC">C</button></div>
 </main>
 <section id="panel" hidden></section>`
  const mini = chart(g, by('mini') as HTMLCanvasElement)
  const panel = by('panel'),
    hud = by('hud')
  let list = 'jobs',
    lastForward = -Infinity
  let drawMap = () => {},
    lastMini = -1
  const btn = (id: string, title: string, on = false) =>
    '<button data-do="' + id + '" class="' + (on ? 'on' : '') + '">' + title + '</button>'
  function menu(page = '') {
    lastForward = -Infinity
    keys.clear()
    s.menu = page
    panel.hidden = !page
    hud.hidden = !!page
    document.documentElement.lang = s.lang
    document.documentElement.dir = s.lang === 'fa' ? 'rtl' : 'ltr'
    if (!page) return
    const row = (t: string, a: string) =>
      '<div class="row"><strong>' + t + '</strong><div>' + a + '</div></div>'
    const toggle = (id: string, v: boolean) => btn(id, v ? tr('روشن', 'On') : tr('خاموش', 'Off'), v)
    const head =
      '<header><b>' +
      tr('بندرعباس', 'Bandar Abbas') +
      '</b><nav>' +
      btn('pause', tr('بازی', 'Game'), page === 'pause') +
      btn('map', tr('نقشه', 'Map'), page === 'map') +
      btn('settings', tr('تنظیمات', 'Settings'), page === 'settings') +
      '</nav>' +
      btn('resume', '×') +
      '</header>'
    const selections = jobs
      .map((j, i) =>
        btn(
          'job' + i,
          '<b>' +
            (i + 1) +
            '</b> ' +
            j[s.lang === 'fa' ? 'fa' : 'en'] +
            ' <small>+' +
            j.reward +
            '</small>',
          i === s.job && !s.gps,
        ),
      )
      .join('')
    const travel = places
      .map(([, fa, en, sym], i) =>
        btn('go' + i, '<b>' + sym + '</b> ' + tr(fa, en) + '<small>↗</small>'),
      )
      .join('')
    if (page === 'profile') {
      panel.innerHTML =
        head +
        '<article><h2>' +
        tr('جعفر', 'Jafar') +
        '</h2><p>' +
        tr('دارایی و وضعیت', 'Property & health') +
        ' · ' +
        Math.ceil(stats.health) +
        ' HP</p>' +
        row(
          tr('لباس', 'Outfit'),
          btn(
            'outfit',
            stats.outfit ? tr('لباس ساحلی بپوش', 'Wear beachwear') : tr('دشداشه بپوش', 'Wear kandura'),
            true,
          ),
        ) +
        row(
          tr('خانه‌ها', 'Homes'),
          stats.homes.map((i) => tr(places[i + 7][1], places[i + 7][2])).join(' · ') ||
            tr('هنوز خانه‌ای نخریده‌ای', 'No property yet'),
        ) +
        row(tr('باد بندر', 'Harbour Breeze'), toggle('music', s.music)) +
        row(tr('سفر سریع', 'Travel'), btn('places', tr('انتخاب مقصد', 'Destinations'))) +
        '<p>' +
        tr(
          'مشت J • تفنگ پالس G • شلیک K • تغییر لباس T',
          'J Punch · G Pulse blaster · K Fire · T Outfit',
        ) +
        '</p>' +
        btn('resume', tr('ادامه', 'Resume'), true) +
        '</article>'
    } else if (page === 'map') {
      panel.innerHTML =
        head +
        `<div class="mapwrap"><div class="atlas"><canvas id="full"></canvas><div class="legend"><span>◆ ${tr('مقصد', 'Target')}</span> &nbsp; ⚓ ${tr('اسکله', 'Marina')} &nbsp; ✈ ${tr('جت', 'Jet')} &nbsp; H / V ${tr('خانه', 'Homes')} &nbsp; P ${tr('پلیس', 'Police')}</div></div><aside><div class="switch">${btn('jobs', tr('مأموریت‌ها', 'Jobs'), list === 'jobs') + btn('places', tr('سفر سریع', 'Fast travel'), list === 'places')}</div>
 <div class="choices">${list === 'jobs' ? selections : travel}</div>
 <p>${list === 'jobs' ? tr('مقصد را روی نقشه بزن یا مأموریت را انتخاب کن.', 'Select a waypoint or a job.') : tr('برای رفتن به مقصد روی نامش بزن.', 'Select a name to travel.')}</p>
 <div class="switch">${btn('clear', tr('حذف مسیر', 'Clear GPS')) + btn('resume', tr('ادامه', 'Resume'), true)}</div></aside></div>`
      drawMap = chart(g, by('full') as HTMLCanvasElement, true)
      drawMap()
    } else if (page === 'settings') {
      panel.innerHTML =
        head +
        '<article>' +
        row(
          tr('کیفیت تصویر', 'Graphics'),
          ['Potato', 'Balanced', 'High', 'Ultra']
            .map((q, i) => btn('q' + i, q, s.quality === i))
            .join(''),
        ) +
        row(
          tr('زمان', 'Time'),
          [6.4, 12, 17.5, 23]
            .map((h, i) =>
              btn(
                't' + h,
                tr(['طلوع', 'ظهر', 'غروب', 'شب'][i], ['Dawn', 'Noon', 'Sunset', 'Night'][i]),
                !s.clock && s.hour === h,
              ),
            )
            .join('') + btn('clock', tr('خودکار', 'Cycle'), s.clock),
        ) +
        row(
          tr('هوا', 'Weather'),
          ['Clear', 'Rain', 'Dust']
            .map((q, i) => btn('w' + i, tr(['صاف', 'باران', 'گرد و غبار'][i], q), s.weather === i))
            .join(''),
        ) +
        row(tr('زبان', 'Language'), btn('lang', 'فارسی / EN')) +
        row(tr('موسیقی • باد بندر', 'Music • Harbour Breeze'), toggle('music', s.music)) +
        row(tr('صدا', 'Audio'), toggle('audio', !s.mute)) +
        row(tr('لرزش دوربین', 'Camera shake'), toggle('shake', s.shake)) +
        row('FPS', toggle('fps', s.showFPS)) +
        row(tr('نمایش', 'Display'), btn('full', tr('تمام صفحه', 'Fullscreen'))) +
        '</article>'
    } else {
      panel.innerHTML =
        head +
        `<article><h2>${tr('توقف بازی', 'Paused')}</h2><p>${tr('سطح', 'Level')} ${stats.level + 1} &nbsp; · &nbsp; ${tr('مروارید', 'Pearls')} ${stats.found.length}/8 &nbsp; · &nbsp; ${tr('محله‌ها', 'Districts')} ${stats.seen.length}/8</p>
 <div class="actions">${btn('resume', tr('ادامه', 'Resume'), true) + btn('profile', tr('جعفر', 'Jafar')) + btn('save', tr('ذخیره', 'Save')) + btn('load', tr('بارگذاری', 'Load')) + btn('restore1', tr('ذخیرهٔ نسخهٔ اول', 'Load v1')) + btn('reset', tr('بازگشت به ساحل', 'Recover'))}</div>
 <div class="help">${[
   ['T / N', tr('لباس جعفر و موسیقی', 'Outfit and music')],
   ['J / G / K', tr('مشت، تفنگ پالس و شلیک', 'Punch, blaster, fire')],
   ['F', tr('قایق یا جت و بازگشت به باند', 'Board or return to runway')],
   ['B', tr('استراحت در خانه', 'Rest at home')],
   ['WASD', tr('حرکت و رانندگی', 'Move & drive')],
   ['F', tr('ورود و خروج خودرو', 'Enter / exit')],
   ['Space', tr('پرش و ترمز دستی', 'Jump / handbrake')],
   ['Shift + W', tr('دویدن · یا دو بار W بزن و نگه دار', 'Sprint · or double tap W and hold')],
   ['Q', tr('قدم زدن', 'Walk')],
   ['X / Ctrl', tr('نشستن', 'Crouch')],
   ['C', tr('تغییر دوربین', 'Camera')],
   ['E', tr('تعامل و خرید', 'Interact')],
   ['H / L', tr('بوق و چراغ', 'Horn / lights')],
   ['M', tr('نقشه و مأموریت‌ها', 'Map & jobs')],
   ['R', tr('بازگشت به ساحل', 'Recover')],
   [tr('کشیدن', 'Drag'), tr('چرخاندن دوربین', 'Look around')],
   ['Esc', tr('توقف و ادامه', 'Pause / resume')],
 ]
   .map(([k, v]) => '<div>' + key(k) + v + '</div>')
   .join('')}</div></article>`
    }
  }
  function dispatch(id: string) {
    if (g.locked() && !id.startsWith('act:')) return
    if (id === 'places' || id === 'jobs') {
      list = id
      return menu('map')
    }
    if (id === 'profile') return menu(id)
    if (id === 'outfit') {
      g.changeOutfit()
      return menu()
    }
    if (id === 'music') {
      g.toggleMusic()
      preference('music', s.music ? '1' : '0')
      return menu(s.menu)
    }
    if (id.startsWith('go')) {
      g.travel(Number(id.slice(2)))
      return menu()
    }
    if (id.startsWith('act:')) return g.action(id.slice(4))
    if (id === 'resume') return menu()
    if (['pause', 'map', 'settings'].includes(id)) return menu(id)
    if (id === 'save') {
      g.save(true)
      return menu()
    }
    if (id === 'load' || id === 'restore1') {
      void g.load(id === 'restore1')
      return menu()
    }
    if (id === 'reset') {
      g.reset()
      return menu()
    }
    if (id === 'clear') {
      s.gps = null
      return menu('map')
    }
    if (id.startsWith('job')) {
      g.choose(Number(id.slice(3)))
      return menu()
    }
    if (id.startsWith('q')) {
      s.quality = Number(id[1])
      preference('quality', '' + s.quality)
      resize()
    }
    if (id.startsWith('w')) s.weather = Number(id[1])
    if (id.startsWith('t')) g.time(Number(id.slice(1)))
    if (id === 'clock') s.clock = true
    if (id === 'lang') {
      s.lang = s.lang === 'fa' ? 'en' : 'fa'
      preference('language', s.lang)
    }
    if (id === 'fps') s.showFPS = !s.showFPS
    if (id === 'shake') s.shake = !s.shake
    if (id === 'audio') s.mute = !s.mute
    if (id === 'full') {
      if (document.fullscreenElement) void document.exitFullscreen()
      else if (document.documentElement.requestFullscreen)
        void document.documentElement
          .requestFullscreen()
          .catch(() => g.notify(tr('تمام صفحه در دسترس نیست', 'Fullscreen unavailable')))
      else g.notify(tr('تمام صفحه در دسترس نیست', 'Fullscreen unavailable'))
    }
    menu('settings')
  }
  by('overlay').onclick = (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>('[data-do]')
    if (el) dispatch(el.dataset.do!)
  }
  by('prompt').onclick = () => g.action(s.prompt.startsWith('Space') ? 'Space' : 'Key' + s.prompt[0])
  const alias: Record<string, string> = {
    ArrowUp: 'KeyW',
    ArrowLeft: 'KeyA',
    ArrowDown: 'KeyS',
    ArrowRight: 'KeyD',
    ShiftRight: 'ShiftLeft',
    KeyX: 'ControlLeft',
    ControlRight: 'ControlLeft',
  }
  addEventListener('keydown', (e) => {
    if (e.metaKey || e.altKey) return
    if (e.ctrlKey && ['KeyW', 'KeyS', 'KeyA', 'KeyD'].includes(e.code)) e.preventDefault()
    else if (e.ctrlKey && !e.code.startsWith('Control')) return
    const k = alias[e.code] || e.code
    if (['Space', 'KeyW', 'KeyS', 'KeyA', 'KeyD'].includes(k)) e.preventDefault()
    if (e.repeat) return
    s.started = true
    audio.init()
    if (g.locked()) {
      g.action(k)
      return
    }
    if (k === 'KeyN') preference('music', s.music ? '0' : '1')
    if (k === 'Escape' || k === 'KeyP') return menu(s.menu ? '' : 'pause')
    if (k === 'KeyM') return menu(s.menu === 'map' ? '' : 'map')
    if (s.menu) return
    if (k === 'KeyW' && !g.aboard()) {
      if (e.timeStamp - lastForward < 320) {
        keys.add('DoubleTapRun')
        lastForward = -Infinity
      } else lastForward = e.timeStamp
    }
    keys.add(k)
    g.action(k)
  })
  addEventListener('keyup', (e) => {
    const k = alias[e.code] || e.code
    keys.delete(k)
    if (k === 'KeyW') keys.delete('DoubleTapRun')
  })
  addEventListener('blur', () => {
    keys.clear()
    lastForward = -Infinity
  })
  addEventListener('resize', () => {
    if (s.menu === 'map') drawMap()
  })
  let drag = -1,
    stick = -1,
    x = 0,
    y = 0
  const joy = by('stick')
  function joystick(e: PointerEvent) {
    const b = joy.getBoundingClientRect(),
      dx = e.clientX - b.left - b.width / 2,
      dy = e.clientY - b.top - b.height / 2,
      k = Math.max(1, Math.hypot(dx, dy) / 31)
    if (Math.hypot(dx, dy) >= b.width * 0.36) keys.add('StickRun')
    else keys.delete('StickRun')
    joy.firstElementChild!.setAttribute(
      'style',
      'transform:translate(' + dx / k + 'px,' + dy / k + 'px)',
    )
    ;['KeyW', 'KeyS', 'KeyA', 'KeyD'].forEach((a, i) =>
      [-dy, dy, -dx, dx][i] > 10 ? keys.add(a) : keys.delete(a),
    )
  }
  addEventListener('pointerdown', (e) => {
    s.started = true
    audio.init()
    if (s.menu || g.locked()) return
    const el = e.target as HTMLElement
    if (el.closest('#stick')) {
      stick = e.pointerId
      joy.setPointerCapture(stick)
      joystick(e)
      return
    }
    if (el.dataset.key) {
      el.setPointerCapture(e.pointerId)
      keys.add(el.dataset.key)
      g.action(el.dataset.key)
      return
    }
    if (el.closest('button')) return
    if (e.button === 0 && g.law.armed && !g.aboard()) g.action('KeyK')
    x = e.clientX
    y = e.clientY
    drag = e.pointerId
  })
  addEventListener('pointermove', (e) => {
    if (e.pointerId === stick) joystick(e)
    if (e.pointerId === drag) {
      g.look(e.clientX - x, e.clientY - y)
      x = e.clientX
      y = e.clientY
    }
  })
  function release(e: PointerEvent) {
    const k = (e.target as HTMLElement).dataset.key
    if (k) keys.delete(k)
    if (e.pointerId === drag) drag = -1
    if (e.pointerId === stick) {
      stick = -1
      keys.delete('StickRun')
      joy.firstElementChild!.removeAttribute('style')
      ;['KeyW', 'KeyS', 'KeyA', 'KeyD'].forEach((k) => keys.delete(k))
    }
  }
  addEventListener('pointerup', release)
  addEventListener('pointercancel', release)
  menu()
  return () => {
    if (s.menu) return
    const law = g.law
    const cinema = by('cinema')
    cinema.hidden = !g.locked()
    hud.classList.toggle('cut', !cinema.hidden)
    if (!cinema.hidden) {
      const title = s.dead
        ? tr('جعفر جان باخت', 'Jafar has fallen')
        : s.room === 'house'
          ? tr('خانهٔ جعفر', 'Jafar’s home')
          : s.room === 'jail'
            ? tr('بازداشتگاه بندر', 'Bandar jail')
            : s.room === 'meal'
              ? tr('کافه ساحل • غذای بندری', 'Sahel Café • Dinner')
              : s.room === 'prayer'
                ? tr('مسجد • نماز', 'Mosque • Prayer')
                : s.interlude === 'in'
                  ? tr('مسافر سوار می‌شود', 'Boarding')
                  : tr('مسافر پیاده می‌شود', 'Dropping off')
      cinema.classList.toggle('fallen', !!s.dead)
      const footer = s.dead
        ? btn('act:Enter', tr('زنده شدن', 'Respawn') + ' · ' + Math.ceil(s.dead), true)
        : s.room === 'house'
          ? btn('act:KeyT', tr('لباس', 'Outfit')) +
            btn('act:KeyB', tr('استراحت', 'Rest')) +
            btn('act:KeyE', tr('خروج', 'Leave'), true)
          : s.room === 'jail'
            ? tr('تا آزادی', 'Release in') + ' · ' + Math.ceil(s.remain) + ' s'
            : ''
      put('cinema', '<div><b>' + title + '</b>' + footer + '</div>')
      return
    }
    put(
      'jafar',
      '<span>' +
        tr('جعفر', 'Jafar') +
        '</span><i>LV ' +
        (stats.level + 1) +
        '</i><em>♥ ' +
        Math.ceil(stats.health) +
        '</em>',
    )
    by('aim').hidden = !law.armed || g.aboard()
    by('aim').classList.toggle('contact', law.hit > 0)
    by('vignette').style.opacity = String(Math.min(1, law.hurt * 2))
    put(
      'heat',
      law.wanted
        ? '★'.repeat(law.wanted) +
            '☆'.repeat(3 - law.wanted) +
            '<small>' +
            (law.capture > 0
              ? tr('در حال بازداشت', 'Arrest') + ' ' + Math.round((law.capture / 2.65) * 100) + '%'
              : tr('تحت تعقیب', 'Wanted')) +
            '</small>'
        : '',
    )
    by('jab').hidden = by('pulse').hidden = g.aboard()
    const active = g.aboard(),
      d = Math.round(g.distance(g.dest())),
      job = jobs[s.job],
      fa = s.lang === 'fa'
    by('tips').classList.toggle('running', !active && s.speed > 5 && !g.locked())
    by('sprint').hidden = active
    put('sprint', tr('دویدن', 'Run'))
    put('pedal', active ? 'Ⅱ' : '↑')
    if (s.time - lastMini > 0.05) {
      mini()
      lastMini = s.time
    }
    put(
      'money',
      icon('money') +
        stats.money.toLocaleString('en-US') +
        ' <small>' +
        tr('تومان', 'TOMAN') +
        '</small>',
    )
    put('clock', icon('sunset') + ' ' + num(s.hour) + ':' + num((s.hour % 1) * 60))
    put('district', icon('pin') + g.zones()[s.zone])
    put('fps', s.showFPS ? s.fps + ' FPS' : '')
    by('hp').style.width = stats.health + '%'
    by('fuel').style.width = stats.fuel + '%'
    const text = s.gps ? tr('مقصد انتخابی', 'Waypoint') : job[fa ? 'fa' : 'en']
    const target = s.gps
      ? tr('مسیر را دنبال کن', 'Follow the route')
      : s.landing
        ? tr('بازگشت خودکار', 'Returning to runway')
        : marine(s.job)
          ? s.craft === 0 || s.craft === 1
            ? tr('از نشان دریایی عبور کن', 'Pass the buoy')
            : tr('سوار قایق شو', 'Board a boat')
          : s.job === 6
            ? s.craft !== 2
              ? tr('به آشیانه برو', 'Go to the hangar')
              : tr('از حلقه عبور کن', 'Fly through the ring')
            : !g.active()
              ? tr('سوار ماشین شو', 'Enter a car')
              : s.job === 3 || s.job === 9
                ? tr('از نشان عبور کن', 'Pass the marker')
                : isTaxi(s.job)
                  ? d < 9
                    ? tr('داخل حلقه بایست', 'Stop inside the ring')
                    : s.stage === 0
                      ? tr('مسافر را سوار کن', 'Pick up passenger')
                      : tr('مسافر را پیاده کن', 'Drop off passenger')
                  : s.stage === 0
                    ? tr('بار را بگیر', 'Collect cargo')
                    : tr('در مقصد توقف کن', 'Stop at destination')

    put(
      'mission',
      '<i>' +
        icon(s.gps ? 'pin' : s.job === 3 ? 'flag' : 'car') +
        '</i><div><b>' +
        text +
        '</b><span>' +
        target +
        '</span></div><em>' +
        (s.limit ? Math.ceil(s.limit - s.time) + 's' : d + ' m') +
        '</em>',
    )
    const parts = s.prompt.split('|')
    by('prompt').hidden = !s.prompt
    if (s.prompt) put('prompt', key(parts[0]) + '<span>' + parts[1] + '</span>')
    by('message').hidden = s.until < performance.now()
    if (!by('message').hidden) put('message', s.toast)
    put(
      'tips',
      (active ? '' : key('Shift') + tr('دویدن', 'Sprint')) +
        (innerWidth <= 965 || innerHeight <= 530
          ? ''
          : key('M') +
            tr('نقشه', 'Map') +
            key('C') +
            tr('دوربین', 'Camera') +
            key('Esc') +
            tr('منو', 'Menu')),
    )
    put(
      'vehicle',
      active
        ? '<small>' +
            g.status() +
            (s.craft === 2 ? ' · ' + Math.round(g.p.y) + ' m' : '') +
            '</small><b>' +
            Math.round(s.speed * 3.6)
              .toString()
              .padStart(3, '0') +
            '</b> KM/H'
        : '',
    )
  }
}
