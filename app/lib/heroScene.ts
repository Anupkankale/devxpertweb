import * as THREE from 'three'

export interface HeroSceneOptions {
  /** particle count for the globe (scaled down on small screens) */
  count?: number
  /** overall scale of the object in view */
  scale?: number
  /** horizontal offset of the object in world units (+ = right) */
  offsetX?: number
}

export interface HeroScene {
  /** 0 → 1 as the hero scrolls away: the globe breaks apart into dust */
  setProgress: (p: number) => void
  destroy: () => void
}

// Ashima / Stefan Gustavson 3D simplex noise (MIT).
const NOISE = /* glsl */`
vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}
vec4 mod289(vec4 x){return x-floor(x*(1./289.))*289.;}
vec4 permute(vec4 x){return mod289(((x*34.)+1.)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1./6.,1./3.);const vec4 D=vec4(0.,.5,1.,2.);
  vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
  float n_=.142857142857;vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.*x_);
  vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.+1.;vec4 s1=floor(b1)*2.+1.;vec4 sh=-step(h,vec4(0.));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);m=m*m;
  return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`

const VERTEX = /* glsl */`
uniform float uTime;
uniform float uProgress;
uniform float uPixelRatio;
uniform vec2 uMouse;
attribute float aRandom;
attribute vec3 aScatter;
varying float vNoise;
varying float vRandom;
varying float vFade;
${NOISE}
void main(){
  vec3 p = position;
  float n = snoise(p * 1.35 + vec3(uTime * .18, uTime * .12, 0.));
  vNoise = n;
  vRandom = aRandom;
  // breathe along the normal, with a ripple the pointer pushes around
  float pull = smoothstep(1.6, 0., distance(p.xy, uMouse * 1.2));
  p += normalize(p) * (n * .11 + pull * .16);
  // scroll: drift out into the scatter field
  float k = smoothstep(0., 1., uProgress);
  p = mix(p, p * 1.15 + aScatter * (1.4 + aRandom * 2.2), k);
  vec4 mv = modelViewMatrix * vec4(p, 1.);
  gl_Position = projectionMatrix * mv;
  float size = (aRandom > .99 ? 4.5 : 2. + aRandom * 1.8) * uPixelRatio;
  gl_PointSize = size * (5.2 / -mv.z);
  vFade = 1. - k * .65;
}`

const FRAGMENT = /* glsl */`
uniform vec3 uViolet;
uniform vec3 uSoft;
uniform vec3 uFilament;
varying float vNoise;
varying float vRandom;
varying float vFade;
void main(){
  float d = length(gl_PointCoord - .5);
  float a = smoothstep(.5, .05, d);
  vec3 col = mix(uViolet, uSoft, smoothstep(-.4, .6, vNoise));
  if (vRandom > .99) col = uFilament;
  gl_FragColor = vec4(col, a * vFade * (.35 + vRandom * .4));
}`

/** Even points on a unit sphere (Fibonacci lattice). */
function fibonacciSphere(count: number) {
  const pos = new Float32Array(count * 3)
  const golden = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2
    const r = Math.sqrt(1 - y * y)
    const t = golden * i
    pos[i * 3] = Math.cos(t) * r
    pos[i * 3 + 1] = y
    pos[i * 3 + 2] = Math.sin(t) * r
  }
  return pos
}

function ring(radius: number, color: number, opacity: number) {
  const curve = new THREE.EllipseCurve(0, 0, radius, radius, 0, Math.PI * 2)
  const geo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(160).map(p => new THREE.Vector3(p.x, p.y, 0)))
  const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false })
  return new THREE.Line(geo, mat)
}

/**
 * The hero's living particle globe: noise-displaced points in brand violet with
 * filament flecks, orbit rings with travelling satellites, pointer parallax,
 * and a scroll-driven break-apart. Pauses whenever it's off screen or the tab is hidden.
 */
export function createHeroScene(canvas: HTMLCanvasElement, opts: HeroSceneOptions = {}): HeroScene | null {
  let renderer: THREE.WebGLRenderer
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
  }
  catch {
    return null
  }
  const dpr = Math.min(window.devicePixelRatio || 1, 1.75)
  renderer.setPixelRatio(dpr)
  renderer.setClearColor(0x000000, 0)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100)
  camera.position.set(0, 0, 6)

  const group = new THREE.Group()
  scene.add(group)

  // ---- Globe ----
  const small = window.innerWidth < 860
  const count = Math.round((opts.count ?? 9000) * (small ? 0.55 : 1))
  const positions = fibonacciSphere(count)
  const randoms = new Float32Array(count)
  const scatter = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    randoms[i] = Math.random()
    const v = new THREE.Vector3().randomDirection()
    scatter[i * 3] = v.x
    scatter[i * 3 + 1] = v.y
    scatter[i * 3 + 2] = v.z
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geo.setAttribute('aRandom', new THREE.BufferAttribute(randoms, 1))
  geo.setAttribute('aScatter', new THREE.BufferAttribute(scatter, 3))

  const uniforms = {
    uTime: { value: 0 },
    uProgress: { value: 0 },
    uPixelRatio: { value: dpr },
    uMouse: { value: new THREE.Vector2(9, 9) },
    uViolet: { value: new THREE.Color('#6D21F0') },
    uSoft: { value: new THREE.Color('#C9B6FF') },
    uFilament: { value: new THREE.Color('#FABF28') },
  }
  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  const globe = new THREE.Points(geo, mat)
  group.add(globe)

  // Faint inner core so the globe reads as a solid object
  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.82, 2),
    new THREE.MeshBasicMaterial({ color: 0x5E17EB, wireframe: true, transparent: true, opacity: 0.09 }),
  )
  group.add(core)

  // ---- Orbits + satellites ----
  const orbits = new THREE.Group()
  group.add(orbits)
  const orbitDefs = [
    { r: 1.6, tilt: [1.2, 0.25, 0], color: 0xA98BFF, opacity: 0.16, speed: 0.35 },
    { r: 2.05, tilt: [1.35, -0.55, 0.3], color: 0x5E17EB, opacity: 0.22, speed: -0.22 },
  ]
  const satellites: { mesh: THREE.Mesh, r: number, speed: number, phase: number }[] = []
  for (const [i, d] of orbitDefs.entries()) {
    const holder = new THREE.Group()
    holder.rotation.set(d.tilt[0]!, d.tilt[1]!, d.tilt[2]!)
    holder.add(ring(d.r, d.color, d.opacity))
    const sat = new THREE.Mesh(
      new THREE.SphereGeometry(0.03, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xD9CCFF }),
    )
    holder.add(sat)
    satellites.push({ mesh: sat, r: d.r, speed: d.speed, phase: i * 2.1 })
    orbits.add(holder)
  }

  // ---- Sizing ----
  const baseScale = opts.scale ?? 1
  function resize() {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    // keep the object a similar size whatever the aspect
    const fit = Math.min(1, camera.aspect / 0.9)
    group.scale.setScalar(baseScale * (0.75 + 0.25 * fit))
    group.position.x = (opts.offsetX ?? 0) * Math.min(1.4, camera.aspect)
  }
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)
  resize()

  // ---- Interaction ----
  const pointer = new THREE.Vector2()
  const pointerTarget = new THREE.Vector2()
  let progress = 0
  const onMove = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect()
    pointerTarget.set(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1))
  }
  window.addEventListener('pointermove', onMove, { passive: true })

  // ---- Loop ----
  const t0 = performance.now()
  let raf = 0
  let visible = true
  function frame() {
    raf = requestAnimationFrame(frame)
    const t = (performance.now() - t0) / 1000
    pointer.lerp(pointerTarget, 0.06)
    uniforms.uTime.value = t
    uniforms.uProgress.value += (progress - uniforms.uProgress.value) * 0.08
    // pointer in the globe's local space for the ripple
    uniforms.uMouse.value.set(pointer.x * camera.aspect * 1.6 - group.position.x, pointer.y * 1.6)

    globe.rotation.y = t * 0.08
    core.rotation.y = -t * 0.12
    core.rotation.x = t * 0.05
    group.rotation.x = pointer.y * 0.18
    group.rotation.z = -pointer.x * 0.06
    orbits.rotation.y = pointer.x * 0.25
    for (const s of satellites) {
      const a = t * s.speed + s.phase
      s.mesh.position.set(Math.cos(a) * s.r, Math.sin(a) * s.r, 0)
    }
    orbits.scale.setScalar(1 + uniforms.uProgress.value * 0.6)
    renderer.render(scene, camera)
  }
  const start = () => { if (!raf && visible && !document.hidden) { raf = requestAnimationFrame(frame) } }
  const stop = () => { cancelAnimationFrame(raf); raf = 0 }

  const io = new IntersectionObserver(([entry]) => {
    visible = !!entry?.isIntersecting
    if (visible) start()
    else stop()
  })
  io.observe(canvas)
  const onVisibility = () => (document.hidden ? stop() : start())
  document.addEventListener('visibilitychange', onVisibility)
  start()

  return {
    setProgress(p) { progress = Math.min(1, Math.max(0, p)) },
    destroy() {
      stop()
      io.disconnect()
      ro.disconnect()
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('visibilitychange', onVisibility)
      scene.traverse((o) => {
        const m = o as THREE.Mesh
        m.geometry?.dispose()
        const material = m.material as THREE.Material | THREE.Material[] | undefined
        if (Array.isArray(material)) material.forEach(x => x.dispose())
        else material?.dispose()
      })
      renderer.dispose()
    },
  }
}
