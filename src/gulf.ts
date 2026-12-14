import * as T from 'three'
import {
  V,
  mix,
  clamp,
  random,
  PI,
  windows,
  asphalt,
  glow,
  warm,
  group,
  box,
  cyl,
  rod,
  oval,
  bake,
  white,
  red,
  dark,
  steel,
} from './art'
const noise = `
float hash(vec2 p){
 vec3 p3=fract(p.xyx*.1031);p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p){
 vec2 f=fract(p),i=floor(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);
}
float fb(vec2 p){return noise(p)*.52+noise(p*2.15)*.27+noise(p*4.44)*.14+noise(p*9.5)*.07;}
`
const vert = `varying vec3 pos;
void main(){pos=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);}`
const sky =
  `
varying vec3 pos;uniform float tm,day,storm,dusk;uniform vec3 sun,fogC;
` +
  noise +
  `
void main(){
 vec3 d=normalize(pos-cameraPosition);float h=max(0.,d.y);
 float rad=length(d-sun),m=length(d+sun);
 vec3 horizon=mix(vec3(.032,.049,.097),vec3(.62,.85,1.),day);
 vec3 zenith=mix(vec3(.004,.008,.031),vec3(.066,.32,.71),day);
 horizon=mix(horizon,vec3(1.,.39,.16),dusk);
 zenith=mix(zenith,vec3(.058,.136,.33),dusk);
 vec3 col=mix(horizon,zenith,1.-exp(-h*3.2));
 col+=vec3(.23,.05,.025)*dusk*exp(-abs(h-.19)*7.);
 col+=vec3(.62,.27,.055)*exp(-rad*3.9)*dusk;
 vec2 p=d.xz/(h+.08)*vec2(1.,2.8)+tm*.003;
 float clouds=smoothstep(.48-.29*storm,.82,fb(p*.78)+.13*fb(p*2.2));
 vec3 litcloud=mix(vec3(.051,.053,.085),vec3(1.),day);
 litcloud=mix(litcloud,vec3(.49,.26,.31)+vec3(.73,.32,.13)*exp(-rad*1.6)+vec3(.36,.15,.04)*(1.-clouds),dusk);
 col=mix(col,litcloud,clouds*smoothstep(.0,.11,h)*.82);
 col+=vec3(1.,.45,.11)*(.038/(rad+.033)+.52*exp(-rad*15.))*(.2+.8*dusk)*day;
 col+=vec3(5.,3.8,2.4)*(1.-smoothstep(.031,.033,rad));
 col+=vec3(.86,.95,1.)*(1.-smoothstep(.019,.021,m)+.15*exp(-m*12.));
 vec2 cell=d.xz/(h+.09)*230.;
 col+=step(.997,hash(floor(cell)))*(1.-smoothstep(.05,.29,length(fract(cell)-.5)))*(1.-day)*smoothstep(.03,.24,h);
 col=mix(col,fogC,storm*.77);
 col=mix(fogC,col,smoothstep(-.018,.016,d.y));
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
}`
const ocean =
  `
varying vec3 pos;uniform float tm,day,dusk,storm;uniform vec3 sun,fogC;
` +
  noise +
  `
void main(){
 vec3 d=normalize(pos-cameraPosition);
 vec2 p=pos.xz;float dist=length(pos-cameraPosition);
 float waves=fb(p*vec2(.72,2.8)+vec2(tm*.53,0.))+.4*noise(p*vec2(2.,11.)-tm*.8);
 float h=waves-.66;
 vec3 n=normalize(vec3(h*.53,1.,.17*(noise(p*4.+tm)-.5)));
 vec3 r=reflect(d,n);
 float fres=pow(1.-abs(d.y),4.);
 vec3 col=mix(vec3(.005,.086,.117),vec3(.02,.42,.4),smoothstep(-52.,-19.,pos.x));
 col=mix(col,vec3(.14,.36,.48),fres*.74);
 col=mix(col,vec3(.68,.27,.15),dusk*(.48+h)*fres);
 col*=.064+.96*day;
 col+=vec3(.09,.15,.15)*h*day;
 float s=max(0.,dot(r,sun));
 col+=vec3(1.,.58,.22)*(pow(s,110.)*.8+pow(s,1300.)*4.)*(1.-storm)*day;
 col+=vec3(.6,.81,1.)*pow(max(0.,dot(r,-sun)),350.)*(1.-day);
 float foam=(sin(pos.x*3.+waves*6.+tm*1.8)+1.)*.5;
 col+=smoothstep(-24.,-19.,pos.x)*smoothstep(.5,.91,waves*foam)*day;
 gl_FragColor=vec4(mix(col,fogC,smoothstep(90.,650.,dist)),1.);
 #include <colorspace_fragment>
}`
export function gulf(scene: T.Scene) {
  const sun = new T.DirectionalLight(0xffc277, 3)
  sun.castShadow = true
  sun.shadow.normalBias = 0.027
  sun.shadow.bias = -0.00022
  Object.assign(sun.shadow.camera, { left: -36, right: 36, top: 36, bottom: -36, near: 1, far: 205 })
  const hemi = new T.HemisphereLight(0xffe6dc, 0xc9a5a1, 1.65)
  const fog = (scene.fog = new T.FogExp2(0xffb995, 0.0065))
  scene.add(sun, sun.target, hemi)
  const u = {
    tm: { value: 0 },
    day: { value: 1 },
    storm: { value: 0 },
    dusk: { value: 1 },
    sun: { value: new V() },
    fogC: { value: fog.color },
  }
  const dome = new T.Mesh(
    new T.SphereGeometry(1100, 36, 22),
    new T.ShaderMaterial({
      side: T.BackSide,
      uniforms: u,
      vertexShader: vert,
      fragmentShader: sky,
      depthWrite: false,
    }),
  )
  dome.renderOrder = -5
  const water = new T.Mesh(
    new T.PlaneGeometry(1250, 3200),
    new T.ShaderMaterial({ uniforms: u, vertexShader: vert, fragmentShader: ocean }),
  )
  water.rotation.x = -PI / 2
  water.position.set(-643, -0.58, 0)
  scene.add(dome, water)
  const rng = random(33),
    terrain = group(scene)
  for (let i = 0; i < 2; i++) {
    const geo = new T.PlaneGeometry(2200, 1, 190, 1),
      p = geo.attributes.position
    for (let j = 0; j <= 190; j++) {
      const v = (j / 190) * PI * 9
      p.setY(j, (i ? 58 : 14) + (i ? 36 : 8) * (Math.sin(v) + 0.42 * Math.sin(2.6 * v) + rng() * 0.52))
      p.setY(j + 191, -30)
    }
    const hills = new T.Mesh(
      geo,
      new T.MeshBasicMaterial({ color: i ? 0x98675d : 0x9d7380, side: T.DoubleSide, fog: false }),
    )
    hills.rotation.y = i ? -PI / 2 : 0.38
    hills.position.set(i ? 670 : -100, 0, i ? 0 : -740)
    terrain.add(hills)
  }
  const freighter = group(scene)
  box(freighter, 0x743835, 0, 1, 0, 11, 3, 54)
  box(freighter, dark, 0, 2.7, 0, 11.3, 0.55, 54)
  box(freighter, 0xeed7b8, 0, 5, 20, 10, 6, 6)
  box(freighter, dark, 0, 7, 20, 11, 1, 7)
  cyl(freighter, dark, 0, 10, 20, 0.17, 7)
  box(freighter, warm, 0, 13, 20, 0.4, 0.4, 0.4)
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 3; j++)
      box(
        freighter,
        [0xb35131, 0x4c686e, 0x903d2f, 0x4a505f][(i + j) % 4],
        j * 3.2 - 3.2,
        4.2,
        -22 + i * 6,
        3,
        2.6,
        5.9,
      )
  bake(freighter, false)
  const plane = group(scene)
  oval(plane, 0xe6e1d7, 0, 0, 0, 1.35, 1.35, 13)
  box(plane, 0xdddcdc, 0, 0, 1, 23, 0.32, 3)
  box(plane, 0x1183a0, 0, 1.65, 10, 0.4, 4, 2.7).rotation.x = 0.4
  for (const x of [-5, 5]) {
    cyl(plane, 0x477387, x, -1, 0, 0.8, 3).rotation.x = PI / 2
    box(plane, x < 0 ? red : white, x * 2.3, 0, 1, 0.32, 0.32, 0.4)
  }
  bake(plane, false)
  const rainPos = new Float32Array(3600)
  for (let i = 0; i < rainPos.length; i++) rainPos[i] = rng() * 36 - 18
  const rainGeo = new T.BufferGeometry()
  rainGeo.setAttribute('position', new T.BufferAttribute(rainPos, 3))
  const rain = new T.Points(
    rainGeo,
    new T.PointsMaterial({ color: 0xb4dbff, size: 0.052, transparent: true, opacity: 0.63 }),
  )
  scene.add(rain)
  function update(p: T.Vector3, tm: number, hour: number, weather: number, dt: number) {
    const a = ((hour - 6) * PI) / 12,
      alt = Math.sin(a),
      day = clamp((alt + 0.13) * 4.6, 0, 1),
      dusk = Math.max(0, 1 - Math.abs(alt - 0.065) * 2.65)
    const wet = weather === 1,
      dust = weather === 2
    u.tm.value = tm
    u.dusk.value = dusk
    u.day.value = day
    u.storm.value = mix(u.storm.value, weather ? 0.93 : 0, 1 - Math.exp(-dt * 2))
    u.sun.value.set(-0.38, alt, Math.cos(a)).normalize()
    const s = u.sun.value.clone().multiplyScalar(alt < -0.12 ? -1 : 1)
    s.y = Math.max(0.31, Math.abs(s.y))
    sun.position.copy(p).addScaledVector(s, 86)
    sun.target.position.copy(p)
    sun.intensity = (0.45 + day * 2.95) * (1 - u.storm.value * 0.88)
    sun.color.set(0xa6c8ff).lerp(new T.Color(0xfff1dc), day).lerp(new T.Color(0xffad6b), dusk)
    hemi.intensity = 0.43 + day * 1.34
    hemi.color.set(0x9cc3fd).lerp(new T.Color(0xffded8), dusk)
    hemi.groundColor.set(0xbc9b8c).multiplyScalar(day * 0.7 + 0.25)
    fog.color.set(0x192039).lerp(new T.Color(0xc8e4ed), day).lerp(new T.Color(0xffb386), dusk)
    if (weather)
      fog.color.lerp(
        new T.Color(wet ? 0x8394ae : 0xc9976b).multiplyScalar(0.16 + day * 0.84),
        u.storm.value,
      )
    fog.density = dust ? 0.026 : wet ? 0.012 : mix(0.006, 0.0044, clamp(p.y / 70, 0, 1))
    dome.position.copy(p)
    windows.emissiveIntensity = 0.1 + 0.78 * (1 - day) + 0.44 * dusk
    glow.opacity = Math.max(dusk, 1 - day) * 0.86
    warm.color.set(0xffc273).multiplyScalar(0.35 + glow.opacity * 2.5)
    asphalt.roughness = wet ? 0.31 : 0.94
    freighter.position.set(-115, Math.sin(tm) * 0.1, -201 + ((tm * 1.85) % 780))
    freighter.rotation.y = 0.04
    plane.position.set(
      45 + Math.sin(tm * 0.03) * 240,
      66 + Math.cos(tm * 0.06) * 28,
      ((tm * 22 + 590) % 1700) - 850,
    )
    plane.rotation.y = PI + 0.3 * Math.cos(tm * 0.03)
    terrain.visible = p.y < 13
    terrain.children.forEach((h, i) => {
      const material = (h as T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>).material
      material.color
        .set(0x161b2c)
        .lerp(new T.Color(i ? 0x98675d : 0x916782), day)
        .lerp(fog.color, weather ? 0.92 : 0.28)
    })
    rain.visible = wet
    if (wet) {
      rain.position.copy(p)
      for (let i = 1; i < rainPos.length; i += 3) {
        rainPos[i] -= dt * 18
        if (rainPos[i] < -4) rainPos[i] += 20
      }
      rainGeo.attributes.position.needsUpdate = true
    }
    return day
  }
  return { sun, update }
}
