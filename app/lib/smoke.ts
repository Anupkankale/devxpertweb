/**
 * Cursor smoke: a small real-time WebGL fluid simulation (velocity + dye grids,
 * pressure solve, vorticity). Drawn on `canvas`, driven by the pointer over `host`.
 * Only runs while `host` is on screen. Returns a cleanup function.
 */
const CFG = { SIM: 128, DYE: 720, DENS_DISS: 1.6, VEL_DISS: 0.35, PRESSURE: 0.8, ITER: 20, CURL: 16, RADIUS: 0.2, FORCE: 4200 }

const VERTEX = `precision highp float;attribute vec2 aPos;varying vec2 vUv,vL,vR,vT,vB;uniform vec2 texelSize;
void main(){vUv=aPos*.5+.5;vL=vUv-vec2(texelSize.x,0.);vR=vUv+vec2(texelSize.x,0.);vT=vUv+vec2(0.,texelSize.y);vB=vUv-vec2(0.,texelSize.y);gl_Position=vec4(aPos,0.,1.);}`

// Varyings/uniforms shared with the vertex shader need the same precision, hence highp throughout.
const HEAD = 'precision highp float;varying vec2 vUv,vL,vR,vT,vB;'
const FRAGMENTS = {
  clear: `${HEAD}uniform sampler2D uTexture;uniform float value;void main(){gl_FragColor=value*texture2D(uTexture,vUv);}`,
  splat: `${HEAD}uniform sampler2D uTarget;uniform float aspect;uniform vec3 color;uniform vec2 point;uniform float radius;
    void main(){vec2 p=vUv-point;p.x*=aspect;vec3 s=exp(-dot(p,p)/radius)*color;gl_FragColor=vec4(texture2D(uTarget,vUv).xyz+s,1.);}`,
  advect: `${HEAD}uniform sampler2D uVelocity,uSource;uniform vec2 texelSize;uniform float dt,dissipation;
    void main(){vec2 c=vUv-dt*texture2D(uVelocity,vUv).xy*texelSize;gl_FragColor=texture2D(uSource,c)/(1.+dissipation*dt);}`,
  divergence: `${HEAD}uniform sampler2D uVelocity;
    void main(){float L=texture2D(uVelocity,vL).x,R=texture2D(uVelocity,vR).x,T=texture2D(uVelocity,vT).y,B=texture2D(uVelocity,vB).y;vec2 C=texture2D(uVelocity,vUv).xy;
    if(vL.x<0.)L=-C.x;if(vR.x>1.)R=-C.x;if(vT.y>1.)T=-C.y;if(vB.y<0.)B=-C.y;gl_FragColor=vec4(.5*(R-L+T-B),0.,0.,1.);}`,
  curl: `${HEAD}uniform sampler2D uVelocity;
    void main(){float L=texture2D(uVelocity,vL).y,R=texture2D(uVelocity,vR).y,T=texture2D(uVelocity,vT).x,B=texture2D(uVelocity,vB).x;gl_FragColor=vec4(.5*(R-L-T+B),0.,0.,1.);}`,
  vorticity: `${HEAD}uniform sampler2D uVelocity,uCurl;uniform float curl,dt;
    void main(){float L=texture2D(uCurl,vL).x,R=texture2D(uCurl,vR).x,T=texture2D(uCurl,vT).x,B=texture2D(uCurl,vB).x,C=texture2D(uCurl,vUv).x;
    vec2 f=.5*vec2(abs(T)-abs(B),abs(R)-abs(L));f/=length(f)+.0001;f*=curl*C;f.y*=-1.;vec2 v=texture2D(uVelocity,vUv).xy+f*dt;gl_FragColor=vec4(clamp(v,-1000.,1000.),0.,1.);}`,
  pressure: `${HEAD}uniform sampler2D uPressure,uDivergence;
    void main(){float L=texture2D(uPressure,vL).x,R=texture2D(uPressure,vR).x,T=texture2D(uPressure,vT).x,B=texture2D(uPressure,vB).x,d=texture2D(uDivergence,vUv).x;gl_FragColor=vec4((L+R+B+T-d)*.25,0.,0.,1.);}`,
  gradient: `${HEAD}uniform sampler2D uPressure,uVelocity;
    void main(){float L=texture2D(uPressure,vL).x,R=texture2D(uPressure,vR).x,T=texture2D(uPressure,vT).x,B=texture2D(uPressure,vB).x;vec2 v=texture2D(uVelocity,vUv).xy-vec2(R-L,T-B);gl_FragColor=vec4(v,0.,1.);}`,
  display: `${HEAD}uniform sampler2D uTexture;uniform vec2 texelSize;
    void main(){vec3 c=texture2D(uTexture,vUv).rgb;
      float dx=length(texture2D(uTexture,vR).rgb)-length(texture2D(uTexture,vL).rgb),dy=length(texture2D(uTexture,vT).rgb)-length(texture2D(uTexture,vB).rgb);
      vec3 n=normalize(vec3(dx,dy,length(texelSize)));float shade=clamp(dot(n,normalize(vec3(.4,.6,1.)))+.75,.85,1.05);
      c*=shade;c=min(c,vec3(.42,.4,.5));float a=clamp(max(c.r,max(c.g,c.b))*1.1,0.,.6);gl_FragColor=vec4(c,a);}`,
}
type ProgramName = keyof typeof FRAGMENTS
type Uniforms = Record<string, WebGLUniformLocation | null>
type Format = [internal: number, format: number]

export function startSmoke(canvas: HTMLCanvasElement, host: HTMLElement): () => void {
  const attrs: WebGLContextAttributes = { alpha: true, depth: false, stencil: false, antialias: false }
  const gl2 = canvas.getContext('webgl2', attrs) as WebGL2RenderingContext | null
  const context = gl2 ?? (canvas.getContext('webgl', attrs) as WebGLRenderingContext | null)
  if (!context) return () => {}
  const gl: WebGLRenderingContext | WebGL2RenderingContext = context

  // Half-float render targets
  let halfFloat: number
  let RGBA: Format
  let RG: Format
  let R: Format
  if (gl2) {
    if (!gl2.getExtension('EXT_color_buffer_float')) return () => {}
    halfFloat = gl2.HALF_FLOAT
    RGBA = [gl2.RGBA16F, gl2.RGBA]
    RG = [gl2.RG16F, gl2.RG]
    R = [gl2.R16F, gl2.RED]
  }
  else {
    const ext = gl.getExtension('OES_texture_half_float')
    if (!ext) return () => {}
    gl.getExtension('OES_texture_half_float_linear')
    halfFloat = ext.HALF_FLOAT_OES
    RGBA = RG = R = [gl.RGBA, gl.RGBA]
  }

  // ---------- programs ----------
  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    return shader
  }
  const vertex = compile(gl.VERTEX_SHADER, VERTEX)
  const programs = {} as Record<ProgramName, { program: WebGLProgram, uniforms: Uniforms }>
  for (const name of Object.keys(FRAGMENTS) as ProgramName[]) {
    const program = gl.createProgram()!
    gl.attachShader(program, vertex)
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENTS[name]))
    gl.bindAttribLocation(program, 0, 'aPos')
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return () => {}
    const uniforms: Uniforms = {}
    const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) as number
    for (let i = 0; i < count; i++) {
      const info = gl.getActiveUniform(program, i)!
      uniforms[info.name] = gl.getUniformLocation(program, info.name)
    }
    programs[name] = { program, uniforms }
  }
  const use = (name: ProgramName) => {
    gl.useProgram(programs[name].program)
    return programs[name].uniforms
  }
  const loc = (u: Uniforms, name: string) => u[name] ?? null

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  gl.enableVertexAttribArray(0)

  // ---------- render targets ----------
  function target(w: number, h: number, [internal, format]: Format) {
    gl.activeTexture(gl.TEXTURE0)
    const texture = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, format, halfFloat, null)
    const buffer = gl.createFramebuffer()
    gl.bindFramebuffer(gl.FRAMEBUFFER, buffer)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0)
    gl.viewport(0, 0, w, h)
    gl.clearColor(0, 0, 0, 1)
    gl.clear(gl.COLOR_BUFFER_BIT)
    return {
      buffer, w, h, tx: 1 / w, ty: 1 / h,
      attach(unit: number) {
        gl.activeTexture(gl.TEXTURE0 + unit)
        gl.bindTexture(gl.TEXTURE_2D, texture)
        return unit
      },
      dispose() {
        gl.deleteTexture(texture)
        gl.deleteFramebuffer(buffer)
      },
    }
  }
  type Target = ReturnType<typeof target>
  function double(w: number, h: number, format: Format) {
    let a = target(w, h, format)
    let b = target(w, h, format)
    return {
      tx: 1 / w, ty: 1 / h,
      get read() { return a },
      get write() { return b },
      swap() { [a, b] = [b, a] },
      dispose() { a.dispose(); b.dispose() },
    }
  }
  function resolution(size: number): [number, number] {
    const w = gl.drawingBufferWidth
    const h = gl.drawingBufferHeight
    const long = Math.round(size * Math.max(w / h, h / w))
    return w > h ? [long, size] : [size, long]
  }
  function createGrids() {
    const [sw, sh] = resolution(CFG.SIM)
    const [dw, dh] = resolution(CFG.DYE)
    return {
      velocity: double(sw, sh, RG),
      dye: double(dw, dh, RGBA),
      divergence: target(sw, sh, R),
      curl: target(sw, sh, R),
      pressure: double(sw, sh, R),
    }
  }
  let grids: ReturnType<typeof createGrids> | undefined

  function blit(to: Target | null) {
    gl.viewport(0, 0, to ? to.w : gl.drawingBufferWidth, to ? to.h : gl.drawingBufferHeight)
    gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.buffer : null)
    gl.drawArrays(gl.TRIANGLES, 0, 6)
  }

  // ---------- simulation ----------
  type Color = [number, number, number]
  /** soft grey with a faint violet cast, varied a little per splat */
  const smokeColor = (k: number, boost = 1): Color => {
    const g = (0.022 + Math.random() * 0.016) * boost
    return [g * (0.95 + 0.1 * k), g * 0.93, g * (1.15 + 0.2 * k)]
  }

  function splat(x: number, y: number, dx: number, dy: number, color: Color) {
    const { velocity, dye } = grids!
    const aspect = canvas.width / canvas.height
    const u = use('splat')
    gl.uniform1i(loc(u, 'uTarget'), velocity.read.attach(0))
    gl.uniform1f(loc(u, 'aspect'), aspect)
    gl.uniform2f(loc(u, 'point'), x, y)
    gl.uniform3f(loc(u, 'color'), dx, dy, 0)
    gl.uniform1f(loc(u, 'radius'), CFG.RADIUS / 100 * Math.max(aspect, 1))
    blit(velocity.write)
    velocity.swap()
    gl.uniform1i(loc(u, 'uTarget'), dye.read.attach(0))
    gl.uniform3f(loc(u, 'color'), ...color)
    blit(dye.write)
    dye.swap()
  }

  function step(dt: number) {
    const { velocity, dye, divergence, curl, pressure } = grids!
    const texel = (u: Uniforms) => gl.uniform2f(loc(u, 'texelSize'), velocity.tx, velocity.ty)
    gl.disable(gl.BLEND)

    let u = use('curl')
    texel(u)
    gl.uniform1i(loc(u, 'uVelocity'), velocity.read.attach(0))
    blit(curl)

    u = use('vorticity')
    texel(u)
    gl.uniform1i(loc(u, 'uVelocity'), velocity.read.attach(0))
    gl.uniform1i(loc(u, 'uCurl'), curl.attach(1))
    gl.uniform1f(loc(u, 'curl'), CFG.CURL)
    gl.uniform1f(loc(u, 'dt'), dt)
    blit(velocity.write)
    velocity.swap()

    u = use('divergence')
    texel(u)
    gl.uniform1i(loc(u, 'uVelocity'), velocity.read.attach(0))
    blit(divergence)

    u = use('clear')
    gl.uniform1i(loc(u, 'uTexture'), pressure.read.attach(0))
    gl.uniform1f(loc(u, 'value'), CFG.PRESSURE)
    blit(pressure.write)
    pressure.swap()

    u = use('pressure')
    texel(u)
    gl.uniform1i(loc(u, 'uDivergence'), divergence.attach(0))
    for (let i = 0; i < CFG.ITER; i++) {
      gl.uniform1i(loc(u, 'uPressure'), pressure.read.attach(1))
      blit(pressure.write)
      pressure.swap()
    }

    u = use('gradient')
    texel(u)
    gl.uniform1i(loc(u, 'uPressure'), pressure.read.attach(0))
    gl.uniform1i(loc(u, 'uVelocity'), velocity.read.attach(1))
    blit(velocity.write)
    velocity.swap()

    u = use('advect')
    texel(u)
    gl.uniform1i(loc(u, 'uVelocity'), velocity.read.attach(0))
    gl.uniform1i(loc(u, 'uSource'), 0)
    gl.uniform1f(loc(u, 'dt'), dt)
    gl.uniform1f(loc(u, 'dissipation'), CFG.VEL_DISS)
    blit(velocity.write)
    velocity.swap()
    gl.uniform1i(loc(u, 'uVelocity'), velocity.read.attach(0))
    gl.uniform1i(loc(u, 'uSource'), dye.read.attach(1))
    gl.uniform1f(loc(u, 'dissipation'), CFG.DENS_DISS)
    blit(dye.write)
    dye.swap()
  }

  function render() {
    const { dye } = grids!
    const u = use('display')
    gl.uniform2f(loc(u, 'texelSize'), dye.tx, dye.ty)
    gl.uniform1i(loc(u, 'uTexture'), dye.read.attach(0))
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    blit(null)
  }

  // ---------- sizing, pointer, loop ----------
  function setup() {
    const dpr = Math.min(devicePixelRatio || 1, 1.5)
    const w = Math.max(2, Math.floor(canvas.clientWidth * dpr))
    const h = Math.max(2, Math.floor(canvas.clientHeight * dpr))
    if (grids && canvas.width === w && canvas.height === h) return
    canvas.width = w
    canvas.height = h
    if (grids) Object.values(grids).forEach(g => g.dispose())
    grids = createGrids()
    // a few soft puffs so the smoke is there on load
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * Math.PI * 2
      splat(0.5 + Math.cos(a) * 0.18, 0.45 + Math.sin(a) * 0.16, Math.cos(a + 1.6) * 900, Math.sin(a + 1.6) * 900, smokeColor(i / 5, 3.2))
    }
    step(1 / 60)
    render()
  }

  const pointer = { x: 0.5, y: 0.5, px: 0.5, py: 0.5, inside: false }
  const onPointer = (e: PointerEvent) => {
    const r = host.getBoundingClientRect()
    pointer.x = (e.clientX - r.left) / r.width
    pointer.y = 1 - (e.clientY - r.top) / r.height
    if (!pointer.inside) {
      pointer.px = pointer.x
      pointer.py = pointer.y
    }
    pointer.inside = true
  }
  const onLeave = () => { pointer.inside = false }

  let raf = 0
  let last = 0
  let sinceDrift = 0
  function frame(now: number) {
    const dt = Math.min((now - last) / 1000, 1 / 60)
    last = now
    if (pointer.inside) {
      const aspect = canvas.width / canvas.height
      const dx = (pointer.x - pointer.px) * Math.min(aspect, 1)
      const dy = (pointer.y - pointer.py) / Math.max(aspect, 1)
      pointer.px = pointer.x
      pointer.py = pointer.y
      if (dx || dy) splat(pointer.x, pointer.y, dx * CFG.FORCE, dy * CFG.FORCE, smokeColor(Math.random()))
    }
    // slow ambient drift so it never looks dead
    sinceDrift += dt
    if (sinceDrift > 2.6) {
      sinceDrift = 0
      const t = now / 1000
      splat(0.5 + 0.32 * Math.sin(t * 0.4), 0.2 + 0.1 * Math.cos(t * 0.3), 260 * Math.cos(t), 420, smokeColor(0.5, 1.4))
    }
    step(dt)
    render()
    raf = requestAnimationFrame(frame)
  }
  const stop = () => {
    cancelAnimationFrame(raf)
    raf = 0
  }
  const start = () => {
    if (raf) return
    last = performance.now()
    raf = requestAnimationFrame(frame)
  }

  setup()
  const resize = new ResizeObserver(setup)
  resize.observe(host)
  const visibility = new IntersectionObserver(([entry]) => entry?.isIntersecting ? start() : stop())
  visibility.observe(host)
  host.addEventListener('pointermove', onPointer)
  host.addEventListener('pointerdown', onPointer)
  host.addEventListener('pointerleave', onLeave)
  canvas.addEventListener('webglcontextlost', stop)

  return () => {
    stop()
    resize.disconnect()
    visibility.disconnect()
    host.removeEventListener('pointermove', onPointer)
    host.removeEventListener('pointerdown', onPointer)
    host.removeEventListener('pointerleave', onLeave)
    canvas.removeEventListener('webglcontextlost', stop)
    gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
}
