/*
 * Hero orb: a small blob creature (body + three red balls) that follows the cursor, reacts to
 * being dragged, gets curious and falls asleep when left alone, and can switch between a Satin
 * and a Liquid glass body (triple-click its forehead). Ported from docs/orb-lab.html, which is
 * the reference for every behaviour and look.
 *
 * Setup on the page:
 *  - one full-viewport canvas (pointer-events: none) between the wave video and the page content;
 *  - the camera is centred on `anchor` (the hero slot) and scaled to its height, so the balls and
 *    the entrances can move past the slot's edges without being clipped;
 *  - input is read from window listeners and hit-tested against the creature, so the page keeps
 *    scrolling and clicking normally everywhere else.
 */
import * as THREE from 'three'
import { fragmentShader, MAX_DROPS } from './shader'

export interface OrbOptions {
  canvas: HTMLCanvasElement
  anchor: HTMLElement
  /** called when WebGL is lost (true) or back (false), so the page can show its fallback */
  onFallback?: (on: boolean) => void
}
export interface OrbHandle {
  setVisible(v: boolean): void
  destroy(): void
}

type V3 = THREE.Vector3
const V3 = THREE.Vector3
type BallState = 'home' | 'drag' | 'attached' | 'rest' | 'hold' | 'tuck'
interface Ball { home: V3; pos: V3; vel: V3; rest: V3; target: V3; dir: V3; state: BallState; sink: number; idle: number; soft: number; slot: number }
type MomentKind = 'wander' | 'nuzzle' | 'turn' | 'moons'
type Style = 0 | 1                                   // 0 satin · 1 liquid glass
type IntroType = 'slide' | 'water'
type ExprName = 'neutral' | 'softHappy' | 'curious' | 'delighted' | 'wide' | 'stunned' | 'sleepy'

/* ---------------- safe storage (private mode, blocked cookies) ---------------- */
const store = {
  get(k: string) { try { return localStorage.getItem(k) } catch { return null } },
  set(k: string, v: string) { try { localStorage.setItem(k, v) } catch { /* ignore */ } },
}

const FOV = 35, TANH = Math.tan(THREE.MathUtils.degToRad(FOV / 2))
const ORB_HOME = new V3(0, 0.45, 0), R = 1.0, r = 0.31
const HOMES: [number, number][] = [[-1.2, -1.25], [1.2, -1.25], [0, -1.72]]
const IDLE_RETURN = 3.5
const FOLLOW_R = 2.5                                 // follow radius (world units; the orb's radius is 1)
const CURIOUS_AFTER = 14                             // no pointer activity → "Is everything okay?"
const SLEEP_AFTER = 45                               // …and later it dozes off, after its idle moments have played
const EASE_W = 4.2                                   // expression spring: critically damped, settles in ~1 s
const VIOLENT_DIST = 1.35, VIOLENT_SPEED = 7.5       // how far / how fast a drag must be to startle it
const STIR_SETTLE = 2.5, STIR_DUR = 1.9
const WIPE_DUR = 1.7, WIPE_REACH = 4.0
const COOLDOWN_MIN = 30                              // an entrance plays only after this long away from the hero
const SEEN_KEY = 'orb:lastSeen', STYLE_KEY = 'orb:style'
const PAIRS: { intro: IntroType; style: Style }[] = [{ intro: 'slide', style: 0 }, { intro: 'water', style: 1 }]
const RES_STEPS = [1, 0.75, 0.55]
const SIZE = 1.15 * 1.15 * 1.1                      // +15 %, +15 %, +10 % (≈ 45 %) larger than the lab's framing of the slot
// At rest the whole creature floats: the body rises and sinks slowly, and each ball trails it by a
// fraction of a second (its spring's lag: about 2/√k seconds), so the group moves like one thing.
const FLOAT_AMP = 0.12, FLOAT_PERIOD = 4.8           // world units (the body's radius is 1), seconds
const BALL_LAG = [0.15, 0.15, 0.2]                   // seconds behind the body: side balls, then the bottom one

/* ---------------- idle cycle ----------------
   While nobody is around the balls breathe with the body (out on the inhale, back on the exhale).
   A few seconds into a quiet stretch one occasional moment plays, picked at random (Wander, Nuzzle,
   Turn or Moons, never the same twice in a row), then a second and, if there is time, a third, with
   calm breathing between them; then it falls asleep. A moment only moves where a ball wants to be:
   the same spring carries it, and every path starts and ends at rest on a spot, so the balls land
   without a jolt. Grabbing the body or a ball cancels a moment: the balls glide back to their spots. */
const EV_DUR: Record<MomentKind, number> = { wander: 6, nuzzle: 5.5, turn: 5.5, moons: 8 }   // seconds each
const MOMENT_KINDS: MomentKind[] = ['wander', 'nuzzle', 'turn', 'moons']
const CYCLE_AT: [number, number][] = [[6, 8], [20, 22.5], [30.5, 32]]   // quiet-time windows for the 1st, 2nd, 3rd moment
const EV_GAP = 3                                     // calm breathing between two moments, at least
const REL = 1.3                                      // a cancelled moment: seconds to glide home
const BREATHE_OUT = 0.07                             // how far the balls ease outward on a full inhale
const HOMES_V = HOMES.map(h => new V3(h[0], h[1], 0))
const NEXT_SLOT = [2, 0, 1]                          // Turn, anticlockwise: left → bottom → right → (over the top) → left
// Moons: a ring tilted toward the viewer, so the balls pass in front of the body and behind it. Each ball
// joins it at the point nearest its spot (left, right, bottom), evenly spaced, travels 240° and leaves
// it at the point of the spot two places on, where it lands.
const RING_R = 1.75, RING_TILT = 0.32
const RING_PHASE = [5 * Math.PI / 6, Math.PI / 6, -Math.PI / 2]
const MOON_SWEEP = 4 * Math.PI / 3, MOON_SLOT = [1, 2, 0]
const ringAt = (th: number, v: V3) =>
  v.set(Math.cos(th) * RING_R, -0.15 + Math.sin(th) * RING_R * Math.sin(RING_TILT), Math.sin(th) * RING_R * Math.cos(RING_TILT))

/* ---------------- expressions ----------------
   Per eye: up = upper lid, lo = lower lid, bend = arches the eye into a closed smile,
   tilt = lifts the outer corner, dy = moves it up/down, w = width.  L = viewer's left eye. */
type Eye = Partial<Record<'up' | 'lo' | 'bend' | 'tilt' | 'dy' | 'w', number>>
interface Expr { eye?: Eye; L?: Eye; R?: Eye; glow?: number; roll?: number; lookY?: number; slow?: number; attack?: number }
const EXPR: Record<ExprName, Expr> = {
  neutral: {},
  softHappy: { eye: { up: 0.82, lo: 0.48, bend: 0.45, dy: 0.002 }, glow: 1.15 },
  curious: { L: { up: 1.12, lo: 1.05 }, R: { up: 0.88, lo: 0.95, dy: 0.003 }, roll: 0.27, glow: 1.08, lookY: 0.24 },   // ≈ 15° head tilt
  delighted: { eye: { up: 0.46, lo: 0.12, bend: 1.5, dy: -0.012 }, glow: 1.3 },
  wide: { eye: { up: 1.2, lo: 1.16, w: 1.04 }, glow: 1.22, attack: 16 },   // snaps open
  stunned: { L: { up: 1.3, lo: 1.3, w: 1.07 }, R: { up: 1.22, lo: 1.24, w: 1.06, dy: 0.003 }, roll: 0.13, glow: 1.25, lookY: 0.12, attack: 13 },
  sleepy: { eye: { up: 0.16, lo: 0.3, bend: 0.2, dy: -0.014, tilt: -0.06 }, glow: 0.6, lookY: -0.3, slow: 1 },
}
const NO_BLINK = new Set<ExprName>(['delighted', 'sleepy'])   // closed or nearly closed eyes don't blink
const EYE_KEYS = ['up', 'lo', 'bend', 'tilt', 'dy', 'w'] as const
const EYE0 = { up: 1, lo: 1, bend: 0, tilt: 0, dy: 0, w: 1 }
const SCALARS = ['glow', 'roll', 'lookY', 'slow'] as const
type Scalar = typeof SCALARS[number]
interface Face { L: number[]; R: number[]; glow: number; roll: number; lookY: number; slow: number }
function exprTarget(name: ExprName): Face {
  const e = EXPR[name], side = (s: 'L' | 'R') => EYE_KEYS.map(k => ({ ...EYE0, ...e.eye, ...e[s] })[k])
  return { L: side('L'), R: side('R'), glow: e.glow ?? 1, roll: e.roll ?? 0, lookY: e.lookY ?? 0, slow: e.slow ?? 0 }
}

const clamp01 = (x: number) => Math.min(Math.max(x, 0), 1)
const ss = (a: number, b: number, x: number) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u) }
const easeIO = (t: number) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
// gentle travel for the idle moments: a sine ease peaks at 1.6× the average speed (the cubic one above peaks at 3×)
const glide = (u: number) => 0.5 - 0.5 * Math.cos(Math.PI * u)
// smootherstep: zero speed and zero acceleration at both ends, so getting on or off the ring has no tug
const sss = (a: number, b: number, x: number) => { const v = clamp01((x - a) / (b - a)); return v * v * v * (v * (6 * v - 15) + 10) }
const nuzzleEnv = (u: number) => ss(0, 0.38, u) * (1 - ss(0.62, 1, u))   // rise · touch · ease back

export function createOrb({ canvas, anchor, onFallback }: OrbOptions): OrbHandle | null {
  /* ---------------- renderer (null if WebGL is unavailable: the page shows its fallback) ---------------- */
  let renderer: THREE.WebGLRenderer
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' })
  } catch { return null }
  renderer.setClearColor(0x000000, 0)
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')

  /* ---------------- the site's wave video (BackgroundLayer), one texture per theme ---------------- */
  const noTex = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); noTex.needsUpdate = true
  // A VideoTexture (three sizes and uploads it as a video), re-uploaded only when the video has
  // moved on. It is built on a dummy <video> that never plays: three's own per-frame callback
  // would otherwise keep running on the site's video forever, even after dispose.
  const vidTex = new Map<HTMLVideoElement, { tex: THREE.Texture; time: number }>()
  function activeVideo(): HTMLVideoElement | null {
    const theme = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'
    return document.querySelector<HTMLVideoElement>(`.wave-bg video[data-theme="${theme}"]`)
  }
  function texFor(v: HTMLVideoElement) {
    let e = vidTex.get(v)
    if (!e) {
      const tex = new THREE.VideoTexture(document.createElement('video'))   // raw sRGB in, raw out: matches the <video>
      tex.image = v
      e = { tex, time: -1 }; vidTex.set(v, e)
    }
    if (v.currentTime !== e.time) { e.time = v.currentTime; e.tex.needsUpdate = true }
    return e.tex
  }

  /* ---------------- view: where the hero slot is on screen ---------------- */
  let CAMZ = 8.4
  const view = { cx: 0, cy: 0, h: 0, W: innerWidth, H: innerHeight, pr: 1 }
  const basePR = Math.min(devicePixelRatio, 1.35)
  function measure() {
    const b = anchor.getBoundingClientRect()
    view.cx = b.left + b.width / 2; view.cy = b.top + b.height / 2; view.h = b.height * SIZE
    if (b.height > 0) CAMZ = Math.max(8.4, 3.3 / (TANH * (b.width / b.height)))
  }
  const ey = () => TANH * CAMZ                                      // half the slot's height, in world units

  /* ---------------- shared simulation ---------------- */
  const orb = { pos: ORB_HOME.clone(), vel: new V3() }
  const balls: Ball[] = HOMES.map(h => ({
    home: new V3(h[0], h[1], 0), pos: new V3(h[0], h[1], 0), vel: new V3(), rest: new V3(),
    state: 'home', sink: 0, dir: new V3(0, -1, 0), target: new V3(h[0], h[1], 0), idle: 0, soft: 0, slot: 0,
  }))
  balls.forEach((b, i) => { b.slot = i })
  const pointer = { world: new V3(), s: new THREE.Vector2(), has: false, touch: false, grabbed: null as Ball | null }
  const eyes = { look: new THREE.Vector2(), open: 1, nextBlink: 1.5, blinkT: -1, double: false, squint: 0 }
  const fx = { orbScale: 1, face: 1, eyeOpen: 1, wob: 1, drops: [] as THREE.Vector4[], ballScale: [1, 1, 1], scripted: false }
  let auto: { b: Ball; from: V3; to: () => V3; t: number; dur: number } | null = null
  let autoWait = 1.2
  // The balls stay home at rest (no wandering, merging or dropping onto the body on their own).
  // The lab's autonomous play is kept behind this switch in case it's wanted back.
  const autoOn = () => false

  interface Intro { type: IntroType; t: number; p0?: V3; c?: V3; delay?: number[]; off?: V3[]; sc?: number; scv?: number; absorbed?: number; total?: number;
    drops?: { p0: V3; perp: V3; t0: number; dur: number; w: number; done: boolean }[] }
  let intro: Intro | null = null

  function toWorld(clientX: number, clientY: number) {
    const half = view.h / 2 || 1
    pointer.s.set((clientX - view.cx) / half, -(clientY - view.cy) / half)
    pointer.world.set(pointer.s.x * ey(), pointer.s.y * ey(), 0)
  }
  function pickBall(p: V3) {
    let best: Ball | null = null, bd = 1e9
    balls.forEach((b, i) => {
      if (b.state === 'hold' || fx.ballScale[i] < 0.5) return
      const d = Math.hypot(b.pos.x - p.x, b.pos.y - p.y); if (d < r * 1.7 && d < bd) { bd = d; best = b }
    })
    return best as Ball | null
  }
  function release(b: Ball) {
    b.idle = 0
    if (b.pos.distanceTo(orb.pos) < R + r + 0.4) {
      b.state = 'attached'
      b.dir.subVectors(b.pos, orb.pos).normalize()
      b.sink = 0                                    // sinks in slowly; no impulses, no bounce
      eyes.squint = Math.max(eyes.squint, 0.6)      // a quiet, slight narrowing: "noted"
    } else { b.state = 'rest'; b.rest.copy(b.pos) } // stays where it was left…
  }
  // …and every moved ball heads home after 3.5 s without being touched
  function idleCheck(b: Ball, dt: number) {
    if (b.state !== 'rest' && b.state !== 'attached') return
    b.idle += dt
    if (b.idle > IDLE_RETURN) {
      if (b.state === 'attached') eyes.squint = Math.max(eyes.squint, 0.35)
      b.state = 'home'; b.soft = 1.3               // a slower, softer spring for the trip back
    }
  }
  function camRay() { return new V3(pointer.s.x * TANH, pointer.s.y * TANH, -1).normalize() }
  function foreheadHit(): V3 | null {
    const ro = new V3(0, 0, CAMZ), rd = camRay()
    const oc = ro.clone().sub(orb.pos), b = oc.dot(rd), c = oc.lengthSq() - R * R, h = b * b - c
    if (h < 0) return null
    const hit = ro.addScaledVector(rd, -b - Math.sqrt(h))
    const n = hit.clone().sub(orb.pos).divideScalar(R)
    return (n.y > 0.1 && n.z > 0.3 && Math.abs(n.x) < 0.55) ? hit : null   // above the eyes, facing us
  }
  function bodyHit() {
    if (fx.orbScale < 0.5) return false
    const ro = new V3(0, 0, CAMZ), rd = camRay()
    const oc = ro.clone().sub(orb.pos), b = oc.dot(rd), c = oc.lengthSq() - R * R * 1.1
    return b * b - c >= 0
  }

  function cancelAuto() { if (auto) { release(auto.b); auto = null } autoWait = 6 }
  function startBlink(double = false) { eyes.blinkT = 0; eyes.double = double || Math.random() < 0.07 }   // double blink ≈ 7 %

  function stepAuto(dt: number) {
    if (!autoOn() || pointer.grabbed || intro || brain.asleep || brain.waking) return
    if (auto) {
      auto.t += dt / auto.dur
      auto.b.target.lerpVectors(auto.from, auto.to(), easeIO(Math.min(auto.t, 1)))
      if (auto.t >= 1) { release(auto.b); auto = null; autoWait = 2 + Math.random() * 1.5 }
      return
    }
    if ((autoWait -= dt) > 0) return
    const b = balls[Math.floor(Math.random() * 3)]
    let to: () => V3
    if (b.state === 'attached' || b.state === 'rest') {
      to = () => b.home                                                     // pull back out
    } else if (Math.random() < 0.25) {
      const other = balls.find(o => o !== b)!                               // merge two balls
      to = () => other.pos.clone().add(new V3(0.18, 0.1, 0))
    } else {
      const a = (-0.5 + Math.random()) * 2.2 - Math.PI / 2                  // drop on the orb
      const dir = new V3(Math.cos(a), Math.sin(a), 0.25).normalize()
      to = () => orb.pos.clone().addScaledVector(dir, R + r * 0.2)
    }
    b.state = 'drag'; b.soft = 0
    auto = { b, from: b.pos.clone(), to, t: 0, dur: 1.5 + Math.random() * 0.6 }
  }

  /* ---------------- body style ---------------- */
  let style: Style = store.get(STYLE_KEY) === '1' ? 1 : 0
  let lastSolid: Style = 0
  let wipe: { from: Style; to: Style; t: number; rel: V3 } | null = null
  const targetStyle = () => wipe ? wipe.to : style
  const glassOn = () => wipe ? (wipe.from === 1 || wipe.to === 1) : style === 1
  function setStyle(to: Style, origin: V3 | null) {
    if (to === targetStyle()) return
    if (wipe) style = wipe.to                                          // finish the running one first
    if (to !== 1) lastSolid = to; else if (style !== 1) lastSolid = style
    const o = origin ? origin.clone() : orb.pos.clone().add(new V3(0, 0.55, 0.84))   // default: the forehead
    wipe = { from: style, to, t: 0, rel: o.sub(orb.pos) }
    store.set(STYLE_KEY, String(to))
  }

  /* ---------------- when an entrance plays ----------------
     Only after the visitor has been away from the hero for a while; otherwise the creature is
     simply already there. "Seen" is refreshed while the hero is on screen, so the cooldown counts
     from when they last looked at it. The entrance keeps the body it had last time. */
  const lastSeen = () => Number(store.get(SEEN_KEY)) || 0
  const markSeen = () => store.set(SEEN_KEY, String(Date.now()))
  function maybeEnter() {
    if (Date.now() - lastSeen() > COOLDOWN_MIN * 60e3 && !reduceMotion.matches && !intro) {
      const pair = PAIRS.find(q => q.style === targetStyle()) ?? PAIRS[0]
      wipe = null; startIntro(pair.intro)
    }
    markSeen()
  }

  /* ---------------- entrances ---------------- */
  function bezier(I: Intro, e: number) {
    const u = 1 - e
    return new V3().addScaledVector(I.p0!, u * u).addScaledVector(I.c!, 2 * u * e).addScaledVector(ORB_HOME, e * e)
  }
  function startIntro(type: IntroType) {
    auto = null; autoWait = 99; pointer.grabbed = null
    const I: Intro = intro = { type, t: 0 }
    // the edges of the viewport, in world units (the camera is centred on the slot)
    const half = view.h / 2 || 1, k = ey() / half
    const left = -view.cx * k, right = (view.W - view.cx) * k, top = view.cy * k, bottom = -(view.H - view.cy) * k
    Object.assign(fx, { orbScale: 1, face: 1, eyeOpen: 1, wob: 1, drops: [], scripted: false })
    orb.vel.set(0, 0, 0); orb.pos.copy(ORB_HOME)
    eyes.blinkT = -1; eyes.squint = 0
    balls.forEach((b, i) => { b.state = 'hold'; b.vel.set(0, 0, 0); b.pos.copy(ORB_HOME); b.idle = 0; b.soft = 0; fx.ballScale[i] = 0 })

    if (type === 'slide') {
      I.p0 = new V3(right + 1.7, top + 1.5, 0)
      I.c = new V3(ORB_HOME.x + 2.6, ORB_HOME.y, 0)     // arrives moving left, so it can glide to a stop
      orb.pos.copy(I.p0)
      I.delay = [0.13, 0.25, 0.37]
      I.off = [new V3(0, 0.13, 0.05), new V3(0, -0.11, -0.05), new V3(0, 0, 0)]
      balls.forEach((b, i) => { b.state = 'drag'; b.pos.copy(I.p0!); b.target.copy(I.p0!); fx.ballScale[i] = 1 })
      fx.eyeOpen = 0
    } else {
      fx.orbScale = 0; fx.face = 0; fx.eyeOpen = 0
      I.sc = 0; I.scv = 0; I.absorbed = 0
      I.drops = []
      // droplets start anywhere on screen, but not too far from the slot (keeps the trip under ~2 s)
      const sx0 = Math.max(left, -7), sx1 = Math.min(right, 7), sy0 = Math.max(bottom, -4.5), sy1 = Math.min(top, 4.5)
      let guard = 0
      while (I.drops.length < 22 && guard++ < 500) {
        const p0 = new V3(sx0 + Math.random() * (sx1 - sx0), sy0 + Math.random() * (sy1 - sy0), -0.6 + Math.random() * 0.9)
        if (p0.distanceTo(ORB_HOME) < 2.3) continue                     // start well away from the centre
        const to = ORB_HOME.clone().sub(p0)
        const perp = new V3(-to.y, to.x, 0).normalize().multiplyScalar(to.length() * 0.14 * (Math.random() < 0.5 ? -1 : 1))
        I.drops.push({ p0, perp, t0: Math.random() * 1.0, dur: 1.2 + Math.random() * 0.5, w: 0.07 + Math.random() * 0.09, done: false })
      }
      I.total = I.drops.reduce((s, d) => s + d.w ** 3, 0)
    }
  }
  function bud(t: number, times: number[]) {
    balls.forEach((b, i) => { if (b.state === 'hold' && t >= times[i]) { b.state = 'home'; b.soft = 1.5; fx.ballScale[i] = 1 } })
  }
  function endIntro() {
    intro = null; restartIdle(); brain.lastActivity = simT
    Object.assign(fx, { orbScale: 1, face: 1, eyeOpen: 1, wob: 1, drops: [], scripted: false })
    balls.forEach((b, i) => { fx.ballScale[i] = 1; if (b.state === 'hold' || b.state === 'drag') { b.state = 'home'; b.soft = 1.2 } })
    autoWait = 2.5; eyes.nextBlink = 1.4
  }
  function stepIntro(dt: number) {
    const I = intro!; I.t += dt; const t = I.t
    if (I.type === 'slide') {
      const D = 1.8
      const u = Math.min(t / D, 1)
      if (u < 1) {
        fx.scripted = true
        const np = bezier(I, 1 - Math.pow(1 - u, 3))
        orb.vel.subVectors(np, orb.pos).divideScalar(Math.max(dt, 1e-3))
        orb.pos.copy(np)
      } else if (fx.scripted) { fx.scripted = false; orb.vel.set(0, 0, 0) }
      balls.forEach((b, i) => {
        if (b.state !== 'drag') return
        const uu = clamp01((t - I.delay![i]) / D)
        b.target.copy(bezier(I, 1 - Math.pow(1 - uu, 3))).add(I.off![i])
        if (t >= D * 0.7 + i * 0.14) { b.state = 'home'; b.soft = 1.2 }         // peel off one by one while it glides in
      })
      fx.eyeOpen = ss(D + 0.15, D + 0.5, t)
      if (t > D + 1.5) endIntro()
    } else {
      fx.drops = []
      for (const d of I.drops!) {
        if (d.done) continue
        const k = (t - d.t0) / d.dur
        if (k >= 1) { d.done = true; I.absorbed! += d.w ** 3; continue }
        const e = k <= 0 ? 0 : k * k * (3 - 2 * k)
        const p = d.p0.clone().lerp(orb.pos, e).addScaledVector(d.perp, Math.sin(Math.PI * e))
        const bob = k <= 0 ? Math.sin(t * 3 + d.t0 * 9) * 0.03 : 0
        fx.drops.push(new THREE.Vector4(p.x, p.y + bob, p.z, d.w * ss(0, 0.35, t) * (1 - 0.35 * ss(0.8, 1, e))))
      }
      // the orb fills up with what has arrived, on a slightly wobbly spring
      const target = I.total! > 0 ? Math.cbrt(I.absorbed! / I.total!) : 1
      I.scv! += ((target - I.sc!) * 28 - I.scv! * 7.5) * dt; I.sc! += I.scv! * dt
      fx.orbScale = Math.max(0, I.sc!)
      fx.wob = 1 + 3 * (1 - ss(2.4, 3.6, t))
      bud(t, [2.9, 3.15, 3.4])
      fx.face = ss(3.3, 4.0, t)
      fx.eyeOpen = ss(3.85, 4.25, t)
      if (t > 4.7) endIntro()
    }
  }

  /* ---------------- brain: who decides the face ----------------
     Priority: entrance → forehead drag → asleep → waking → an emotion that is playing (it always
     finishes) → a ball being held → mouse follow → resting. Neutral is the normal state. */
  let simT = 0
  let fh: { x: number; y: number; dragging: boolean; anchor?: V3 } | null = null
  interface SeqStep { expr: ExprName; dur: number; rock: number; blinkAfter?: boolean; ease?: number }
  let seq: { phase: 'drag' | 'after'; t: number; violent: boolean; peak: number; speed: number; lastP: V3 | null; list: SeqStep[] | null; i: number } | null = null
  const brain = {
    now: 'neutral' as ExprName, emotion: null as { name: ExprName; until: number; t0: number; lookAround?: boolean } | null,
    lastActivity: 0, asked: false, inRange: false, asleep: false, waking: null as { t0: number; budAt: number[] } | null,
    breathPh: 0, breath: 1, stir: null as { t0: number; side: number; amp: number } | null,
    stirNext: 0, stirNear: 0, stirCount: 0, asleepAt: 0,
  }
  const face = exprTarget('neutral')
  const faceV: Face = { L: [0, 0, 0, 0, 0, 0], R: [0, 0, 0, 0, 0, 0], glow: 0, roll: 0, lookY: 0, slow: 0 }
  let roll = 0, rollV = 0

  function startSeq() {
    cancelAuto(); brain.emotion = null
    seq = { phase: 'drag', t: 0, violent: false, peak: 0, speed: 0, lastP: null, list: null, i: 0 }
  }
  function releaseSeq() {
    if (!seq || seq.phase !== 'drag') return
    seq.list = seq.violent
      ? [{ expr: 'stunned', dur: 1.9, rock: 0.2, blinkAfter: true },     // let go after a hard drag: "What was that?"
         { expr: 'neutral', dur: 1.6, rock: 0, ease: 2.6 }]              // relaxes slowly
      : [{ expr: 'softHappy', dur: 1.3, rock: 0.07 },
         { expr: 'neutral', dur: 0.9, rock: 0 }]
    seq.phase = 'after'; seq.i = 0; seq.t = 0
  }
  // an emotion plays to the end; mouse follow waits for it
  function emote(name: ExprName, dur: number, extra: { lookAround?: boolean } = {}) { brain.emotion = { name, until: simT + dur, t0: simT, ...extra } }
  function restartIdle() { brain.lastActivity = simT; brain.asked = false }
  function wake() {
    if (!brain.asleep) return
    brain.asleep = false; brain.asked = false
    brain.waking = { t0: simT, budAt: [0.4, 0.65, 0.9] }          // the balls come back out, one by one
    brain.lastActivity = simT
  }
  function fallAsleep() {
    brain.asleep = true; brain.emotion = null; brain.waking = null; brain.asleepAt = simT
    if (auto) { auto.b.state = 'home'; auto = null }
    pointer.grabbed = null
    balls.forEach(b => { b.state = 'tuck'; b.soft = 0 })          // slowly drawn back into the body
  }
  function stir(side?: number) {
    const amp = brain.stirCount === 0 ? 1 : 0.6                    // later peeks are smaller
    brain.stir = { t0: simT, side: side ?? (pointer.world.x < orb.pos.x ? 0 : 1), amp }
    brain.stirCount++; brain.stirNext = simT + 6 + Math.random() * 2
  }
  // 0 → 1 → 0 over the stir: lift (0.6 s), hold, sink back
  function stirEnv() {
    if (!brain.stir) return 0
    const a = simT - brain.stir.t0
    return brain.stir.amp * ss(0, 0.6, a) * (1 - ss(1.2, STIR_DUR, a))
  }
  // where the drag wants the body
  function dragWant() { return pointer.world.clone().sub(fh?.anchor ?? new V3()) }

  function brainStep(dt: number, t: number) {
    simT = t
    // ---- forehead drag: measure how hard it is being handled ----
    if (seq) {
      seq.t += dt
      if (seq.phase === 'drag') {
        const p = dragWant()
        if (seq.lastP) {
          const sp = p.distanceTo(seq.lastP) / Math.max(dt, 1e-3)
          seq.speed += (sp - seq.speed) * (1 - Math.exp(-dt / 0.12))   // smoothed, so one jittery frame doesn't count
        }
        seq.lastP = p
        seq.peak = Math.max(seq.peak, Math.hypot(p.x - ORB_HOME.x, p.y - ORB_HOME.y))
        if (seq.peak > VIOLENT_DIST || seq.speed > VIOLENT_SPEED) seq.violent = true
      } else if (seq.t > seq.list![seq.i].dur) {
        if (seq.list![seq.i].blinkAfter) startBlink(true)              // a double blink as it collects itself
        if (++seq.i < seq.list!.length) seq.t = 0; else { seq = null; brain.lastActivity = t; brain.asked = false }
      }
    }
    // ---- sleep / wake ----
    const quiet = t - brain.lastActivity
    const wantSleep = !intro && !seq && !ballEv && quiet > SLEEP_AFTER
    if (wantSleep && !brain.asleep) fallAsleep()
    if (!wantSleep && brain.asleep) wake()
    if (brain.waking) {
      const w = t - brain.waking.t0
      balls.forEach((b, i) => { if (b.state === 'tuck' && w >= brain.waking!.budAt[i]) { b.state = 'home'; b.soft = 1.6 } })
      if (w > 3.0) brain.waking = null
    }
    // ---- follow range, with a little hysteresis so it doesn't flicker at the edge ----
    const d = pointer.has ? Math.hypot(pointer.world.x - orb.pos.x, pointer.world.y - orb.pos.y) : 1e9
    const was = brain.inRange
    brain.inRange = !intro && d < (was ? FOLLOW_R + 0.3 : FOLLOW_R)
    if (brain.emotion && t > brain.emotion.until) brain.emotion = null
    const busy = !!(intro || seq || brain.asleep || brain.waking || brain.emotion)
    if (was && !brain.inRange && !busy) emote('softHappy', 1.8)       // mouse left the range
    // ---- nobody around for a while: "Is everything okay?" ----
    if (quiet < 1) brain.asked = false                                 // someone's back: it may wonder again later
    if (!busy && !ballEv && !brain.asked && quiet > CURIOUS_AFTER) {
      brain.asked = true
      emote('curious', 3.8, { lookAround: true })
    }
    // ---- pick the face ----
    let name: ExprName
    if (intro) name = 'neutral'
    else if (seq?.phase === 'drag') name = seq.violent ? 'wide' : 'softHappy'
    else if (seq) name = seq.list![seq.i].expr
    else if (brain.asleep) name = 'sleepy'
    else if (brain.waking) { const w = t - brain.waking.t0; name = w < 1.3 ? 'delighted' : w < 2.6 ? 'softHappy' : 'neutral' }
    else if (brain.emotion) name = brain.emotion.name
    else name = 'neutral'
    brain.now = name
    // ---- ease every parameter with a critically damped spring: no jolt at the start, no overshoot ----
    const easeW = EXPR[name].attack || (seq?.phase === 'after' && seq.list![seq.i].ease) || EASE_W
    const tg = exprTarget(name), k = easeW * easeW, c = 2 * easeW
    const spring = (x: number, v: number, g: number): [number, number] => { v += (k * (g - x) - c * v) * dt; return [x + v * dt, v] }
    for (let i = 0; i < 6; i++) {
      [face.L[i], faceV.L[i]] = spring(face.L[i], faceV.L[i], tg.L[i]);
      [face.R[i], faceV.R[i]] = spring(face.R[i], faceV.R[i], tg.R[i])
    }
    for (const key of SCALARS) [face[key as Scalar], faceV[key as Scalar]] = spring(face[key as Scalar], faceV[key as Scalar], tg[key as Scalar])
    // ---- stir: asleep, but notices a cursor nearby: one eye peeks, a glint, a sigh, back to sleep ----
    if (brain.asleep && pointer.has && !pointer.touch && d < FOLLOW_R) brain.stirNear += dt; else brain.stirNear = 0
    const settled = brain.asleep && t - brain.asleepAt > STIR_SETTLE
    if (settled && !brain.stir && brain.stirNear > 0.4 && t > brain.stirNext) stir()
    if (brain.stir && (t - brain.stir.t0 > STIR_DUR || !brain.asleep)) brain.stir = null
    if (!brain.asleep) brain.stirCount = 0
    const se = stirEnv()
    // breathing: the phase is integrated, so slowing down for sleep never jumps
    brain.breathPh += dt * 2 * Math.PI / (5.2 + face.slow * 1.8 + se * 2.2)        // the sigh is one slower breath…
    brain.breath = 1 + (0.015 + 0.004 * face.slow + 0.008 * se) * Math.sin(brain.breathPh)   // …and a deeper one
    // ---- head roll: expression + a small tilt toward the cursor + drag sway + settling rock ----
    let rt = face.roll
    if (brain.inRange && !busy && !pointer.grabbed) rt += -eyes.look.x * 0.07      // ≈ 4°
    if (seq?.phase === 'drag') rt += THREE.MathUtils.clamp(-orb.vel.x * 0.05, -0.2, 0.2)
    if (brain.now === 'curious' && brain.emotion?.lookAround) {
      // the tilt swings slowly as it looks from side to side: head follows the eyes, never snaps
      const a = t - brain.emotion.t0
      rt += 0.09 * Math.sin(a * 1.7 - 0.5) * Math.sin(Math.PI * Math.min(a / 3.8, 1))
    }
    if (seq?.phase === 'after') {
      const s = seq.list![seq.i], u = Math.min(seq.t / s.dur, 1)
      rt += s.rock * Math.sin(2 * Math.PI * seq.t / 1.1) * Math.pow(1 - u, 2)
    }
    rollV += ((rt - roll) * 26 - rollV * 10.2) * dt; roll += rollV * dt      // critically damped: glides into the tilt
  }

  /* ---------------- idle cycle (see the note at the top) ---------------- */
  interface Moment { type: MomentKind; t0: number; dur: number; i: number; focus: Ball; cancelT: number | null }
  let ballEv: Moment | null = null
  let plan: { from: number; i: number; kinds: MomentKind[]; at: number[] } | null = null
  let lastKind: MomentKind | null = null, lastEvEnd = -99
  const calm = () => !intro && !seq && !brain.asleep && !brain.waking && !pointer.grabbed
  const ballsHome = () => balls.every(b => b.state === 'home' && b.soft <= 0)
  const moveSlots = (map: number[]) => balls.forEach(b => { b.slot = map[b.slot]; b.home.copy(HOMES_V[b.slot]) })
  function startMoment(type: MomentKind, t: number) {
    const sides = balls.filter(b => b.slot !== 2)                  // a wander loops out from a side ball, away from the others
    const pick = type === 'wander' ? sides[Math.floor(Math.random() * sides.length)] : balls[Math.floor(Math.random() * 3)]
    const focus = type === 'turn' || type === 'moons' ? balls.find(b => b.slot === 1)! : pick   // what the eyes watch
    ballEv = { type, t0: t, dur: EV_DUR[type], i: balls.indexOf(pick), focus, cancelT: null }
    lastKind = type
  }
  // a new quiet stretch: three moments in a random order, none the same as the one that played last
  function newPlan() {
    const k = MOMENT_KINDS.slice().sort(() => Math.random() - 0.5)
    if (k[0] === lastKind) k.push(k.shift()!)
    plan = { from: brain.lastActivity, i: 0, kinds: k.slice(0, 3), at: CYCLE_AT.map(([a, b]) => a + Math.random() * (b - a)) }
  }
  function stepMoments(t: number) {
    if (ballEv) {
      if (ballEv.cancelT === null && (seq || pointer.grabbed)) ballEv.cancelT = t    // a grab: stop and glide home
      if (ballEv.cancelT !== null) {
        if (t - ballEv.cancelT >= REL) { ballEv = null; lastEvEnd = t }          // spots unchanged: they went back
        return
      }
      const u = (t - ballEv.t0) / ballEv.dur
      if (ballEv.type === 'nuzzle' && nuzzleEnv(u) > 0.85) eyes.squint = Math.max(eyes.squint, 0.55)   // eyes soften at the touch
      if (u >= 1) {
        if (ballEv.type === 'turn') moveSlots(NEXT_SLOT)
        if (ballEv.type === 'moons') moveSlots(MOON_SLOT)
        ballEv = null; lastEvEnd = t
      }
      return
    }
    if (reduceMotion.matches) return
    if (!plan || plan.from !== brain.lastActivity) newPlan()     // any activity restarts the quiet stretch
    if (plan!.i >= plan!.kinds.length) return
    const quiet = t - brain.lastActivity, kind = plan!.kinds[plan!.i]
    if (quiet < plan!.at[plan!.i] || t < lastEvEnd + EV_GAP) return
    if (quiet + EV_DUR[kind] > SLEEP_AFTER - 4) { plan!.i = plan!.kinds.length; return }   // too near sleep: let it settle
    if (!calm() || brain.emotion || brain.inRange || !ballsHome()) return                // wait out the look-around, a drag…
    plan!.i++
    startMoment(kind, t)
  }
  // where a ball wants to be during a moment, relative to the body's centre (before breathing).
  // `home` is its spot; every path starts and ends on a spot with zero speed.
  const tmpW = new V3()
  function momentOffset(m: Moment, b: Ball, i: number, te: number, home: V3) {
    const out = home.clone(), u = clamp01((te - m.t0) / m.dur), dir = home.clone().normalize()
    switch (m.type) {
      case 'turn': {
        const e = glide(u), to = HOMES_V[NEXT_SLOT[b.slot]].clone().sub(ORB_HOME)
        const a0 = Math.atan2(home.y, home.x); let a1 = Math.atan2(to.y, to.x); while (a1 <= a0) a1 += 2 * Math.PI
        const wraps = a1 - a0 > Math.PI, a = a0 + (a1 - a0) * e
        let rr = home.length() + (to.length() - home.length()) * e
        if (wraps) rr = Math.max(rr, 1.9 + 0.2 * Math.sin(Math.PI * e))   // clears the body on its way over
        return out.set(Math.cos(a) * rr, Math.sin(a) * rr, wraps ? -1.1 * Math.sin(Math.PI * e) : 0)
      }
      case 'moons': {
        // rise onto the ring (first 28 %), circle, settle onto the spot two places on (last 28 %)
        const th = RING_PHASE[b.slot] + MOON_SWEEP * glide(u)
        const on = sss(0, 0.28, u) * (1 - sss(0.72, 1, u))
        const land = u < 0.5 ? home : HOMES_V[MOON_SLOT[b.slot]].clone().sub(ORB_HOME)
        return out.copy(land).lerp(ringAt(th, tmpW), on)
      }
      case 'nuzzle':
        if (m.i === i) out.lerp(dir.multiplyScalar(R + r * 0.25), nuzzleEnv(u))   // up to the surface: the blobs merge
        return out
      case 'wander': {
        const th = 2 * Math.PI * glide(u), s = Math.sign(home.x) || 1
        if (m.i === i) return out.add(tmpW.set(s * 0.55 * (1 - Math.cos(th)), 0.42 * Math.sin(th), 0.35 * Math.sin(th)))   // a slow loop on its outer side
        const w = balls[m.i].pos.clone().sub(b.pos).setZ(0)              // the others lean a touch toward it
        if (w.lengthSq() > 1e-4) out.addScaledVector(w.normalize(), 0.07 * Math.sin(Math.PI * u))
        return out
      }
    }
  }
  // a ball at home: where it wants to be relative to the body's centre (spot · moment · breathing)
  const tmpB = new V3()
  function restOffset(b: Ball, t: number) {
    const i = balls.indexOf(b), home = b.home.clone().sub(ORB_HOME)
    let out = home.clone(), onRing = 0
    if (ballEv) {
      const m = ballEv, te = m.cancelT !== null ? Math.min(t, m.cancelT) : t   // a cancelled moment freezes where it was…
      out = momentOffset(m, b, i, te, home)
      if (m.type === 'moons') { const u = clamp01((te - m.t0) / m.dur); onRing = sss(0, 0.28, u) * (1 - sss(0.72, 1, u)) }
      if (m.cancelT !== null) {                                        // …and glides back to the spot it started from
        const k = easeIO(clamp01((t - m.cancelT) / REL))
        out.lerp(home, k); onRing *= 1 - k
      }
    }
    if (!reduceMotion.matches) {                                       // breathing (not while on the ring)
      const amp = 0.015 + 0.004 * face.slow + 0.008 * stirEnv()
      out.addScaledVector(tmpB.copy(out).normalize(), BREATHE_OUT * (1 - onRing) * (brain.breath - 1) / amp)
    }
    return out
  }

  function simulate(dt: number, t: number) {
    if (intro) stepIntro(dt)
    stepAuto(dt)
    const sub = 4, h = dt / sub
    brainStep(dt, t)
    stepMoments(t)
    // a slow, even float (a little shallower while asleep; none with reduced motion)
    const floatAmp = reduceMotion.matches ? 0 : FLOAT_AMP * (1 - 0.4 * face.slow)
    const orbTarget = ORB_HOME.clone().add(new V3(0, Math.sin(2 * Math.PI * t / FLOAT_PERIOD) * floatAmp, 0))
    let ok = 18, oc = 8.5
    if (seq?.phase === 'drag') {
      // follows the drag, held near home
      const want = dragWant()
      orbTarget.set(THREE.MathUtils.clamp(want.x, ORB_HOME.x - 1.8, ORB_HOME.x + 1.8),
                    THREE.MathUtils.clamp(want.y, ORB_HOME.y - 0.6, ORB_HOME.y + 0.6), 0)
      ok = 40; oc = 11.5
    } else if (brain.inRange && !brain.emotion && !brain.asleep) {
      orbTarget.x += eyes.look.x * 0.06; orbTarget.y += eyes.look.y * 0.04     // leans in a touch toward the cursor
    }
    for (const b of balls) if (b.state === 'attached') orbTarget.addScaledVector(b.dir, 0.035 * b.sink)
    const tmp = new V3()
    for (const b of balls) idleCheck(b, dt)
    for (let s = 0; s < sub; s++) {
      if (!fx.scripted) {
        tmp.subVectors(orbTarget, orb.pos).multiplyScalar(ok).addScaledVector(orb.vel, -oc)
        orb.vel.addScaledVector(tmp, h); orb.pos.addScaledVector(orb.vel, h)
      }
      for (const b of balls) {
        if (b.state === 'hold') { b.pos.copy(orb.pos); b.vel.copy(orb.vel); continue }
        if (b.state === 'tuck') {                                        // drawn into the body, unhurried
          b.target.copy(orb.pos)
          tmp.subVectors(b.target, b.pos).multiplyScalar(5).addScaledVector(b.vel, -4.5)
          b.vel.addScaledVector(tmp, h); b.pos.addScaledVector(b.vel, h)
          continue
        }
        let k: number, c: number
        // all springs at (or just under) critical damping: things arrive, they don't bounce
        if (b.state === 'drag') { k = 200; c = 27 }
        else if (b.state === 'attached') {
          b.sink = Math.min(1, b.sink + h / 1.6)
          const e = b.sink * b.sink * (3 - 2 * b.sink)
          b.target.copy(orb.pos).addScaledVector(b.dir, R + r * (0.12 - 0.42 * e))
          k = 22; c = 9.4
        } else if (b.state === 'rest') {
          b.target.copy(b.rest)                                          // left somewhere: it stays still
          k = 24; c = 9.6
        } else {
          b.target.copy(orb.pos).add(restOffset(b, t))                   // follows the body, through a critically damped spring: the lag is the trail
          const lag = BALL_LAG[balls.indexOf(b)]
          if (b.soft > 0) { k = 10; c = 6.3 } else { k = 4 / (lag * lag); c = 2 * Math.sqrt(k) }
        }
        tmp.subVectors(b.target, b.pos).multiplyScalar(k).addScaledVector(b.vel, -c)
        b.vel.addScaledVector(tmp, h); b.pos.addScaledVector(b.vel, h)
      }
    }
    for (const b of balls) if (b.soft > 0) b.soft -= dt
    // eyes: a grabbed ball, else the cursor while it is in range, else a passing auto ball, else ahead
    const busyFace = seq || brain.emotion || brain.asleep || brain.waking
    const focus = pointer.grabbed ? pointer.grabbed.pos : busyFace ? null : brain.inRange ? pointer.world : auto ? auto.b.pos
      : ballEv && ballEv.cancelT === null ? ballEv.focus.pos : null   // it watches its own idle moment
    let lx = focus ? THREE.MathUtils.clamp((focus.x - orb.pos.x) / 2.8, -1, 1) : 0
    if (brain.stir) { const se = stirEnv(); lx = (brain.stir.side ? 0.45 : -0.45) * se }   // the peeking eye glances your way
    if (brain.emotion?.lookAround) { const a = t - brain.emotion.t0; lx = 0.62 * Math.sin(a * 1.7) * Math.sin(Math.PI * Math.min(a / 3.8, 1)) }   // a slow look around
    const ly = THREE.MathUtils.clamp((focus ? (focus.y - orb.pos.y) / 2.8 : 0) + face.lookY, -1, 1)
    eyes.look.x += (lx - eyes.look.x) * Math.min(1, dt * 4.5)
    eyes.look.y += (ly - eyes.look.y) * Math.min(1, dt * 4.5)
    // blink
    eyes.nextBlink -= dt
    if (eyes.nextBlink <= 0 && eyes.blinkT < 0 && !intro && !brain.asleep && !NO_BLINK.has(brain.now)) { startBlink(); eyes.nextBlink = 4.5 + Math.random() * 4.5 }
    let open = 1
    if (eyes.blinkT >= 0) {
      eyes.blinkT += dt
      const D = 0.14, total = eyes.double ? D * 2.4 : D          // 140 ms: quick and natural
      const u = eyes.blinkT % (D * 1.3)
      if (u < D) open = 1 - Math.sin(Math.PI * u / D) * 0.93
      if (eyes.blinkT > total) { eyes.blinkT = -1; eyes.double = false }
    }
    eyes.squint = Math.max(0, eyes.squint - dt * 0.7)
    open = Math.min(open, 1 - eyes.squint * 0.3, fx.eyeOpen)
    eyes.open = open
    if (wipe && (wipe.t += dt / WIPE_DUR) >= 1.12) { style = wipe.to; wipe = null }
  }

  /* ---------------- zzz while asleep ---------------- */
  const zLayer = document.createElement('div')
  zLayer.setAttribute('aria-hidden', 'true')
  zLayer.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:0;overflow:hidden'
  document.body.appendChild(zLayer)
  const zs: { el: HTMLSpanElement; t0: number; size: number }[] = []
  let zNext = 0, zCount = 0
  function worldToScreen(x: number, y: number): [number, number] {
    const half = view.h / 2
    return [view.cx + x / ey() * half, view.cy - y / ey() * half]
  }
  function stepZ(t: number) {
    if (brain.asleep && face.slow > 0.6 && t > zNext && !brain.stir) {
      const el = document.createElement('span')
      el.textContent = 'z'
      el.style.cssText = 'position:absolute;left:0;top:0;font:italic 300 20px/1 ui-sans-serif,system-ui,"Segoe UI",sans-serif;color:#c4cfff;text-shadow:0 0 12px rgba(120,140,255,.75);will-change:transform,opacity'
      zLayer.appendChild(el)
      zs.push({ el, t0: t, size: 0.8 + 0.3 * (zCount++ % 3) })
      zNext = t + 1.5
    }
    const px = (view.h / 2) / ey()                                  // pixels per world unit
    for (let i = zs.length - 1; i >= 0; i--) {
      const z = zs[i], a = (t - z.t0) / 3.4
      if (a >= 1) { z.el.remove(); zs.splice(i, 1); continue }
      const wx = orb.pos.x + R * 0.62 + a * 0.75 + Math.sin(a * 5.5) * 0.07, wy = orb.pos.y + R * 0.78 + a * 1.0
      const [sx, sy] = worldToScreen(wx, wy)
      const fade = Math.min(a / 0.18, 1) * Math.min((1 - a) / 0.4, 1)
      z.el.style.opacity = String(fade * 0.9)
      z.el.style.transform = `translate(${sx}px, ${sy}px) translate(-50%,-50%) scale(${z.size * (0.7 + 0.6 * a) * px / 110}) rotate(${-8 + a * 10}deg)`
    }
  }

  /* ---------------- Auto quality ----------------
     Watch real frame times. If the average is slower than 40 fps for two 3 s windows in a row,
     step down once, then watch again: 1. stop bending the video (Tint only, while the glass shows)
     2. draw at 75 % resolution  3. draw at 55 % (stretched to fit). Only ever steps down during a
     visit, so it never flickers. Skips 1.5 s after each change, and long stalls (tab switches). */
  const autoQ = {
    fellBack: false, res: 0, warm: 0, sum: 0, n: 0, strikes: 0,
    get scale() { return RES_STEPS[this.res] },
    settle() { this.warm = 0; this.sum = 0; this.n = 0; this.strikes = 0 },
    sample(raw: number) {
      if (raw > 0.25) return
      if ((this.warm += raw) < 1.5) return
      this.sum += raw; this.n++
      if (this.sum < 3) return
      const ms = this.sum / this.n * 1000
      this.sum = 0; this.n = 0
      if (ms <= 25) { this.strikes = 0; return }
      if (++this.strikes < 2) return                                 // ignores a one-off stutter (video start, GC)
      this.strikes = 0
      if (!this.fellBack && glassOn()) this.fellBack = true
      else if (this.res < RES_STEPS.length - 1) { this.res++; resize() }
      else return                                                    // lowest level: stop stepping
      this.settle()
    },
  }

  /* ---------------- the ray-marched creature ---------------- */
  const scene = new THREE.Scene()
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const uni = {
    uRes: { value: new THREE.Vector2() }, uTime: { value: 0 }, uTanH: { value: TANH }, uCamZ: { value: CAMZ },
    uCenter: { value: new THREE.Vector2() }, uScale: { value: 1 },
    uOrb: { value: new V3() }, uOrbVel: { value: new V3() }, uOrbR: { value: R },
    uBall: { value: [0, 1, 2].map(() => new THREE.Vector4()) }, uVel: { value: [new V3(), new V3(), new V3()] }, uBallR: { value: r },
    uLook: { value: new THREE.Vector2() }, uOpen: { value: 1 },
    uStyle0: { value: 0 }, uStyle1: { value: 0 }, uWipeR: { value: -1 }, uWipeO: { value: new V3() },
    uFace: { value: 1 }, uWob: { value: 1 }, uGlow: { value: 1 }, uRoll: { value: 0 },
    uEyeA: { value: [new THREE.Vector4(), new THREE.Vector4()] }, uEyeB: { value: [new THREE.Vector4(), new THREE.Vector4()] },
    uDrop: { value: Array.from({ length: MAX_DROPS }, () => new THREE.Vector4()) }, uDropN: { value: 0 },
    uBg: { value: noTex as THREE.Texture }, uBgAsp: { value: 16 / 9 }, uBend: { value: 1 },
  }
  const geo = new THREE.PlaneGeometry(2, 2)
  const mat = new THREE.ShaderMaterial({
    uniforms: uni, depthTest: false, toneMapped: false,
    vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader,
  })
  scene.add(new THREE.Mesh(geo, mat))

  function resize() {
    view.W = innerWidth; view.H = innerHeight
    view.pr = basePR * autoQ.scale                                   // Auto may lower it on slow computers
    renderer.setPixelRatio(view.pr)
    renderer.setSize(view.W, view.H, false)
    const buf = renderer.getDrawingBufferSize(new THREE.Vector2())
    uni.uRes.value.copy(buf)
  }

  function render(t: number) {
    measure()
    if (view.h <= 0) { renderer.clear(); return }                   // slot not laid out (breakpoint change in flight)
    const buf = uni.uRes.value, kx = buf.x / view.W, ky = buf.y / view.H
    uni.uCenter.value.set(view.cx * kx, buf.y - view.cy * ky)
    uni.uScale.value = view.h * ky
    uni.uCamZ.value = CAMZ
    uni.uTime.value = t; uni.uOrb.value.copy(orb.pos); uni.uOrbVel.value.copy(orb.vel)
    uni.uOrbR.value = R * fx.orbScale * brain.breath                 // breathing
    uni.uGlow.value = face.glow; uni.uRoll.value = roll
    const se = stirEnv(), peek = (i: number) => brain.stir && brain.stir.side === i ? se : 0
    ;[face.L, face.R].forEach((e, i) => {
      const k = peek(i)                                            // the eye nearest the cursor opens to about a third
      uni.uEyeA.value[i].set(e[0] + 0.5 * k, e[1] + 0.26 * k, e[2] * (1 - k), e[3] + 0.06 * k)
      uni.uEyeB.value[i].set(e[4] + 0.01 * k, e[5], 0.6 * k, 0)    // z: extra glow for that eye
    })
    balls.forEach((b, i) => { uni.uBall.value[i].set(b.pos.x, b.pos.y, b.pos.z, fx.ballScale[i]); uni.uVel.value[i].copy(b.vel) })
    uni.uLook.value.copy(eyes.look); uni.uOpen.value = eyes.open
    uni.uFace.value = fx.face; uni.uWob.value = fx.wob
    const n = Math.min(fx.drops.length, MAX_DROPS)
    for (let i = 0; i < n; i++) uni.uDrop.value[i].copy(fx.drops[i])
    uni.uDropN.value = n
    // the glass bends the video only once a frame is there, and only until Auto steps down
    const vid = glassOn() ? activeVideo() : null
    const bend = !!vid && vid.readyState >= 2 && !autoQ.fellBack
    uni.uBend.value = bend ? 1 : 0
    uni.uBg.value = bend ? texFor(vid!) : noTex
    if (bend && vid!.videoWidth) uni.uBgAsp.value = vid!.videoWidth / vid!.videoHeight
    if (wipe) {
      uni.uStyle0.value = wipe.from; uni.uStyle1.value = wipe.to
      const k = Math.min(wipe.t, 1)
      uni.uWipeR.value = (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2) * WIPE_REACH
      uni.uWipeO.value.copy(orb.pos).add(wipe.rel)                  // the wave rides along with the body
    } else {
      uni.uStyle0.value = uni.uStyle1.value = style; uni.uWipeR.value = -1
    }
    renderer.render(scene, cam)
  }

  /* ---------------- input ---------------- */
  const root = document.documentElement
  let cursor = ''
  function setCursor(c: string) { if (c !== cursor) { cursor = c; root.style.cursor = c } }
  let clicks: { t: number; x: number; y: number }[] = []
  let eatClick = false                                              // a drag shouldn't also click what's under it
  const live = () => running && view.h > 0

  const onMove = (e: PointerEvent) => {
    if (!live()) return
    toWorld(e.clientX, e.clientY); pointer.has = true; pointer.touch = e.pointerType === 'touch'
    if (!brain.asleep) brain.lastActivity = simT                   // hovering never wakes it
    if (pointer.grabbed) pointer.grabbed.target.copy(pointer.world)
    if (fh && !fh.dragging && Math.hypot(e.clientX - fh.x, e.clientY - fh.y) > 8) {
      fh.dragging = true; clicks = []; eatClick = true
      fh.anchor = pointer.world.clone().sub(orb.pos)                // keep the grab point under the finger
      startSeq()
    }
    setCursor(pointer.grabbed || fh?.dragging ? 'grabbing' : !intro && !brain.asleep && (pickBall(pointer.world) || foreheadHit()) ? 'grab' : '')
  }
  const onDown = (e: PointerEvent) => {
    eatClick = false
    if (!live() || e.button > 0) return
    toWorld(e.clientX, e.clientY)
    if (intro) return
    const ball = pickBall(pointer.world), body = bodyHit()
    if (brain.asleep) {                                             // a click or a drag on its body (or a ball) wakes it
      if (body || ball) { brain.lastActivity = simT; e.preventDefault() }
      return
    }
    brain.lastActivity = simT
    if (ball) {
      cancelAuto()
      ball.state = 'drag'; ball.soft = 0; ball.target.copy(pointer.world); pointer.grabbed = ball
      eatClick = true; clicks = []; e.preventDefault(); setCursor('grabbing')
      try { (e.target as Element).setPointerCapture(e.pointerId) } catch { /* ignore */ }
      return
    }
    const fore = foreheadHit()
    if (body) e.preventDefault()                                    // no text selection from clicks on the creature
    if (!fore) return
    fh = { x: e.clientX, y: e.clientY, dragging: false }
    try { (e.target as Element).setPointerCapture(e.pointerId) } catch { /* ignore */ }
    // triple-click the forehead: switch Satin ⇄ Liquid glass
    const now = performance.now()
    clicks = clicks.filter(c => now - c.t < 650 && Math.hypot(c.x - e.clientX, c.y - e.clientY) < 40)
    clicks.push({ t: now, x: e.clientX, y: e.clientY })
    if (clicks.length >= 3) { clicks = []; setStyle(targetStyle() === 1 ? lastSolid : 1, fore) }
  }
  const onUp = (e: PointerEvent) => {
    if (e.pointerType === 'touch') pointer.has = false             // a finger that lifts has left
    if (pointer.grabbed) { release(pointer.grabbed); pointer.grabbed = null }
    if (fh?.dragging) releaseSeq()
    fh = null
    if (cursor === 'grabbing') setCursor('')
  }
  const onClick = (e: MouseEvent) => { if (eatClick) { eatClick = false; e.preventDefault(); e.stopPropagation() } }
  const onLeave = () => { pointer.has = false }
  const stillHere = () => { if (!brain.asleep) brain.lastActivity = simT }
  addEventListener('pointermove', onMove, { passive: true })
  addEventListener('pointerdown', onDown, { capture: true })
  addEventListener('pointerup', onUp)
  addEventListener('pointercancel', onUp)
  addEventListener('click', onClick, { capture: true })
  root.addEventListener('mouseleave', onLeave)
  const ACTIVITY = ['wheel', 'scroll', 'keydown', 'touchstart'] as const
  for (const ev of ACTIVITY) addEventListener(ev, stillHere, { passive: true, capture: true })

  /* ---------------- loop: runs only while the hero is on screen and the tab is visible ---------------- */
  let raf = 0, running = false, visible = false, lost = false, T = 0, last = 0
  const seenTimer = window.setInterval(() => { if (running) markSeen() }, 5000)
  function frame(now: number) {
    raf = requestAnimationFrame(frame)
    const raw = (now - last) / 1000; last = now
    autoQ.sample(raw)
    // fixed-size steps: a slow computer stays at real speed instead of drifting into slow motion
    let rem = Math.min(raw, 0.1)
    while (rem > 1e-4) { const dt = Math.min(rem, 1 / 30); T += dt; simulate(dt, T); rem -= dt }
    stepZ(T)
    render(T)
  }
  function update() {
    const should = visible && !document.hidden && !lost
    if (should === running) return
    running = should
    if (running) {
      resize(); measure()
      canvas.style.visibility = zLayer.style.visibility = ''
      maybeEnter()
      last = performance.now(); raf = requestAnimationFrame(frame)
    } else {
      cancelAnimationFrame(raf)
      canvas.style.visibility = zLayer.style.visibility = 'hidden'  // the canvas is fixed: hide it, or the last frame would stay put while the page scrolls
      pointer.has = false; setCursor('')
      markSeen()
    }
  }
  const onVisibility = () => update()
  const onResize = () => { if (running) resize() }
  const onLost = (e: Event) => { e.preventDefault(); lost = true; update(); onFallback?.(true) }
  const onRestored = () => { lost = false; onFallback?.(false); update() }
  document.addEventListener('visibilitychange', onVisibility)
  addEventListener('resize', onResize)
  addEventListener('pagehide', markSeen)
  canvas.addEventListener('webglcontextlost', onLost)
  canvas.addEventListener('webglcontextrestored', onRestored)

  resize()
  canvas.style.visibility = zLayer.style.visibility = 'hidden'

  return {
    setVisible(v: boolean) { visible = v; update() },
    destroy() {
      visible = false; update()
      window.clearInterval(seenTimer)
      removeEventListener('pointermove', onMove)
      removeEventListener('pointerdown', onDown, { capture: true })
      removeEventListener('pointerup', onUp)
      removeEventListener('pointercancel', onUp)
      removeEventListener('click', onClick, { capture: true })
      root.removeEventListener('mouseleave', onLeave)
      for (const ev of ACTIVITY) removeEventListener(ev, stillHere, { capture: true })
      document.removeEventListener('visibilitychange', onVisibility)
      removeEventListener('resize', onResize)
      removeEventListener('pagehide', markSeen)
      canvas.removeEventListener('webglcontextlost', onLost)
      canvas.removeEventListener('webglcontextrestored', onRestored)
      setCursor('')
      zLayer.remove()
      for (const e of vidTex.values()) e.tex.dispose()
      noTex.dispose(); mat.dispose(); geo.dispose()
      renderer.dispose()
    },
  }
}
