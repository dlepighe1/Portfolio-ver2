/*
 * Liquid drop: triple-click (or triple-tap) a corner of a glass card and that corner swells into a round bud,
 * forms a short, wide waist and lets go, like a drop in a liquid-glass render. Drag the drop; on release it glides
 * home, the waist reopens as it touches the corner, and it flows back into the card.
 *
 * While joined, card and drop are ONE outline: a smooth union (smooth-min) of the card's rounded rectangle and the
 * drop, traced every frame on a small canvas. Only what is not already the card is painted, with the card's own
 * blur, tint and edge read from the theme tokens, so there is no seam, circle or extra line. Free, the drop is the
 * same glass on its own; with refraction ('b' quality) it also bends what is behind it.
 *
 * Everything lives in one fixed overlay; nothing is added to the cards, and nothing runs while idle.
 */
import { glassQuality } from './liquidGlass'

const CARDS = '.glass-card'
const SURFACES = '.glass-card, .glass-panel, .glass-pill'
const R0 = 24 // drop radius: 48 px across
const K = 16 // how far the waist reaches
const BV = 10 // glass bevel width
const IN = -20 // drop centre when hidden inside the corner
const REST = 66 // resting distance from the corner's arc centre
const SPLIT_GAP = K * 0.55 // the waist snaps while still wide, never thinning into a thread
const ZONE = 36 // corner hot zone, px
const MIN_W = 160, MIN_H = 110 // small tiles, inputs and buttons never bud
const SVG_NS = 'http://www.w3.org/2000/svg'

type Phase = 'idle' | 'bud' | 'offer' | 'drag' | 'return' | 'merge'
type Rect = [number, number, number, number] // left, top, width, height

const cl01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const ease = (t: number) => -(Math.cos(Math.PI * cl01(t)) - 1) / 2
const easeIn = (t: number) => cl01(t) ** 2
const oscC = (t: number, f: number, dec: number) => Math.exp(-t * dec) * Math.cos(t * f * 6.2832)
const smin = (a: number, b: number, k: number) => {
    if (k <= 0.01) return Math.min(a, b)
    const h = Math.max(k - Math.abs(a - b), 0) / k
    return Math.min(a, b) - h * h * k * 0.25
}
const sdRect = (x: number, y: number, [l, t, w, h]: Rect, r: number) => {
    const qx = Math.abs(x - l - w / 2) - (w / 2 - r), qy = Math.abs(y - t - h / 2) - (h / 2 - r)
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r
}
const rgba = (s: string, fallback: [number, number, number, number]): [number, number, number, number] => {
    const m = s.match(/rgba?\(([^)]+)\)/)
    if (!m) return fallback
    const p = m[1].split(/[\s,/]+/).filter(Boolean).map(Number)
    return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]
}
const easeOut = (t: number) => 1 - (1 - cl01(t)) ** 3
/*
 * Emergence, before the pinch (seconds -> distance from the arc centre, drop radius, stretch, tail).
 * Swell: the corner bulges and the bud grows as it draws liquid from the card, then hesitates.
 * Pull: it accelerates away, filling to full size and stretching into a teardrop whose tail trails into the neck.
 */
const SWELL = 0.8, PULL = 0.6, SWELL_D = 34, PULL_D = 26
const emerge = (t: number) => {
    if (t < SWELL) { const e = easeOut(t / SWELL); return { d: lerp(IN, SWELL_D, e), r: lerp(0.5, 0.86, e) * R0, ex: 1, tail: 0 } }
    const p = cl01((t - SWELL) / PULL), over = Math.max(0, t - SWELL - PULL)
    return { d: SWELL_D + PULL_D * p * p + (2 * PULL_D / PULL) * over, r: lerp(0.86, 1, ease(p)) * R0, ex: 1 + 0.18 * p, tail: 0.4 * p }
}
const emergeSpeed = (t: number) => (t < SWELL ? 0 : (2 * PULL_D / PULL) * cl01((t - SWELL) / PULL))
// after the pinch the drop is free: a soft spring to its resting place, with one gentle overshoot
const SPRING_W = 2 * Math.PI * 1.1, SPRING_Z = 0.45, KICK = 40 // px/s released by the pinch
const REM_T = 0.45 // the stub left on the card shrinks back in this long

/** Starts listening for corner triple-clicks. Returns a cleanup function. */
export function initLiquidDrop(): () => void {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    const root = document.documentElement

    // ---- overlay: shadow, masked glass, rim + tint ----
    const layer = document.createElement('div')
    layer.className = 'ldrop'
    layer.setAttribute('aria-hidden', 'true')
    const shC = document.createElement('canvas'); shC.className = 'ldrop-shadow'
    const glass = document.createElement('div'); glass.className = 'ldrop-glass'
    const rimC = document.createElement('canvas'); rimC.className = 'ldrop-rim'
    layer.append(shC, glass, rimC)
    document.body.appendChild(layer)
    const svg = document.createElementNS(SVG_NS, 'svg')
    svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('width', '0'); svg.setAttribute('height', '0'); svg.style.position = 'absolute'
    svg.innerHTML = '<filter id="ldrop-lens" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feImage id="ldrop-map" result="m" preserveAspectRatio="none" x="0" y="0" width="100%" height="100%"/><feDisplacementMap in="SourceGraphic" in2="m" scale="30" xChannelSelector="R" yChannelSelector="G"/></filter>'
    document.body.appendChild(svg)
    const feMap = svg.querySelector('#ldrop-map')!
    const mC = document.createElement('canvas'), dC = document.createElement('canvas')
    const mX = mC.getContext('2d')!, dX = dC.getContext('2d')!, rX = rimC.getContext('2d')!, sX = shC.getContext('2d')!

    const S = {
        phase: 'idle' as Phase, card: null as HTMLElement | null, sx: 1, sy: 1, cr: 22, ux: 0, uy: 0,
        join: true, k: K, cut: 0, dist: IN, dx: 0, dy: 0, vx: 0, vy: 0, px: 0, py: 0, gx: 0, gy: 0,
        ex: 1, ang: 0, wob: 0, wv: 0, t0: 0, tSnap: 0, last: 0, raf: 0, auto: 0, frame: 0,
        rd: R0, tail: 0, vd: 0, exSnap: 1, tailSnap: 0, // drop radius, teardrop tail, outward speed after the pinch
        remD: 0, remR: 0, remD0: 0, remR0: 0, // the stub the pinch leaves on the card's corner
        ret: null as null | { x0: number; y0: number; t0: number; dur: number; nx: number; ny: number; bend: number },
        others: [] as Rect[], othersR: [] as number[], suppressClick: 0,
        tap: { el: null as HTMLElement | null, corner: '', t: 0, n: 0 },
        look: { tint: [15, 27, 67, 0.5], border: 0.18, shine: 0.3, shade: 0.14, shadow: [0, 8, 40, 0.8] } as {
            tint: number[]; border: number; shine: number; shade: number; shadow: number[]
        },
    }

    const cardRect = (): Rect => { const r = S.card!.getBoundingClientRect(); return [r.left, r.top, r.width, r.height] }
    const arc = (r: Rect) => [S.sx > 0 ? r[0] + r[2] - S.cr : r[0] + S.cr, S.sy > 0 ? r[1] + r[3] - S.cr : r[1] + S.cr]
    const at = (s: number, r = cardRect()) => { const [cx, cy] = arc(r); return [cx + S.ux * s, cy + S.uy * s] }

    // the card's own look, from the theme tokens (dark and light are tuned by the tokens themselves)
    const readLook = () => {
        const cs = getComputedStyle(root)
        const hi = rgba(cs.getPropertyValue('--glass-bg-hi'), [24, 40, 90, 0.5]), lo = rgba(cs.getPropertyValue('--glass-bg'), [6, 14, 44, 0.5])
        S.look = {
            tint: [(hi[0] + lo[0]) / 2, (hi[1] + lo[1]) / 2, (hi[2] + lo[2]) / 2, (hi[3] + lo[3]) / 2],
            border: rgba(cs.getPropertyValue('--glass-border'), [255, 255, 255, 0.18])[3],
            shine: rgba(cs.getPropertyValue('--glass-shine'), [255, 255, 255, 0.22])[3],
            shade: Math.max(0.06, rgba(cs.getPropertyValue('--glass-inner-shade'), [0, 0, 0, 0.1])[3] * 1.4),
            shadow: (() => { const c = rgba(cs.getPropertyValue('--glass-shadow'), [0, 8, 40, 0.45]); return [c[0], c[1], c[2], Math.min(0.85, c[3] * 1.8)] })(),
        }
        glass.classList.toggle('is-refract', glassQuality() === 'b')
    }
    // other glass surfaces on screen: the drop adds no tint over them (they already tint what is behind)
    const readOthers = () => {
        const out: Rect[] = [], radii: number[] = []
        for (const el of document.querySelectorAll<HTMLElement>(SURFACES)) {
            if (el === S.card) continue
            const r = el.getBoundingClientRect()
            if (r.width < 8 || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) continue
            out.push([r.left, r.top, r.width, r.height])
            radii.push(Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, r.width / 2, r.height / 2))
        }
        S.others = out; S.othersR = radii
    }

    const hide = () => { for (const e of [shC, glass, rimC]) e.style.visibility = 'hidden' }
    const paint = () => {
        if (S.phase === 'idle' || !S.card) { hide(); return }
        const cr = cardRect(), [acx, acy] = arc(cr), r = R0 * 1.25 * (1 + S.tail * 0.6)
        const rem = S.remR > 0.5, nearCard = S.join || rem
        const x0 = Math.floor(Math.min(S.dx - r * 1.6, nearCard ? acx - S.cr - 6 : 1e9) - 8)
        const y0 = Math.floor(Math.min(S.dy - r * 1.6, nearCard ? acy - S.cr - 6 : 1e9) - 8)
        const x1 = Math.ceil(Math.max(S.dx + r * 1.6, nearCard ? acx + S.cr + 6 : -1e9) + 8)
        const y1 = Math.ceil(Math.max(S.dy + r * 1.6, nearCard ? acy + S.cr + 6 : -1e9) + 8)
        const W = x1 - x0, H = y1 - y0
        const c = Math.cos(S.ang), s = Math.sin(S.ang), ex = S.ex, ey = 1 / S.ex, emin = Math.min(ex, ey), tl = 1 + S.tail
        const [rx, ry] = at(S.remD, cr)
        const U = new Float32Array(W * H), DV = new Float32Array(W * H), SC = new Float32Array(W * H)
        for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
            const x = x0 + i + 0.5, y = y0 + j + 0.5, dx = x - S.dx, dy = y - S.dy, u = dx * c + dy * s, v = -dx * s + dy * c
            // a teardrop: the half that trails (toward the card, or behind the motion) is drawn out into a point
            const sdD = (Math.hypot((u < 0 ? u / tl : u) / ex, v / ey) - S.rd) * emin, sdC = sdRect(x, y, cr, S.cr), k = j * W + i
            let sdm = sdC
            for (let q = 0; q < S.others.length; q++) sdm = Math.min(sdm, sdRect(x, y, S.others[q], S.othersR[q]))
            const A = rem ? smin(sdC, Math.hypot(x - rx, y - ry) - S.remR, K) : sdC // the card, with the stub the pinch left
            const rim = cl01((sdC + 3) / 2.5) // paint only past the card's own border
            if (S.join) { const sdU = Math.min(A, smin(sdC, sdD, S.k)); U[k] = sdU; DV[k] = (sdC - sdU) * rim }
            else { U[k] = Math.min(A, sdD); DV[k] = sdD <= A ? 99 : (sdC - A) * rim }
            SC[k] = sdm
        }
        for (const cv of [mC, dC, rimC, shC]) if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H }
        const M = mX.createImageData(W, H), D = dX.createImageData(W, H), Rm = rX.createImageData(W, H), Sh = sX.createImageData(W, H)
        const md = M.data, dd = D.data, rd = Rm.data, sd = Sh.data, L = S.look
        const hgt = (k: number) => { const t = cl01(-U[k] / BV); return Math.sqrt(1 - (1 - t) * (1 - t)) }
        for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) {
            const k = j * W + i, o = k * 4, sdU = U[k], dv = DV[k], own = cl01(dv / 0.6)
            const aa = cl01(0.5 - sdU), al = aa * own
            md[o + 3] = al * 255
            // refraction from the bevel: samples pull toward the thicker middle, so the edge bends what is behind it
            const gx = (hgt(k + 1) - hgt(k - 1)) / 2, gy = (hgt(k + W) - hgt(k - W)) / 2, lens = cl01(dv / 6)
            dd[o] = 128 + Math.max(-1, Math.min(1, gx * 7 * lens)) * 127
            dd[o + 1] = 128 + Math.max(-1, Math.min(1, gy * 7 * lens)) * 127
            dd[o + 2] = 128; dd[o + 3] = 255
            const off = cl01(SC[k] / 2) // shadow and tint only off the glass surfaces
            sd[o] = L.shadow[0]; sd[o + 1] = L.shadow[1]; sd[o + 2] = L.shadow[2]; sd[o + 3] = al * (0.08 + 0.92 * off) * L.shadow[3] * 255
            if (al > 0) {
                let nx = U[k + 1] - U[k - 1], ny = U[k + W] - U[k - W]
                const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl
                const up = cl01(-ny * 0.85 - nx * 0.35), dn = cl01(ny * 0.8 + nx * 0.2), e = 1 - cl01(-sdU / BV), edge = cl01(1 - Math.abs(sdU + 0.9) / 1.1)
                const lite = Math.min(1, edge * (L.border + (L.shine - L.border) * up) + e * e * e * up * L.shine * 0.6) // the card's own edge, brighter on top
                const shade = e * e * dn * L.shade, ta = L.tint[3] * cl01((SC[k] + 1) / 3) * al
                const a2 = lite + (ta + shade) * (1 - lite)
                if (a2 > 0) {
                    const mix = (w: number, cc: number, dk: number) => (lite * w + (1 - lite) * (ta * cc + shade * dk)) / a2
                    rd[o] = mix(255, L.tint[0], 2); rd[o + 1] = mix(255, L.tint[1], 8); rd[o + 2] = mix(255, L.tint[2], 40); rd[o + 3] = a2 * 255
                }
            }
        }
        mX.putImageData(M, 0, 0); rX.putImageData(Rm, 0, 0); sX.putImageData(Sh, 0, 0)
        const pos = (el: HTMLElement, dy = 0) => {
            el.style.visibility = 'visible'; el.style.width = `${W}px`; el.style.height = `${H}px`; el.style.transform = `translate(${x0}px,${y0 + dy}px)`
        }
        pos(glass); pos(rimC); pos(shC, 7)
        const mask = `url(${mC.toDataURL()})`
        glass.style.maskImage = mask; glass.style.setProperty('-webkit-mask-image', mask)
        if (glass.classList.contains('is-refract')) {
            dX.putImageData(D, 0, 0)
            const u = dC.toDataURL()
            feMap.setAttribute('href', u); feMap.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', u)
        }
    }

    const loop = (t: number) => {
        if (!S.card || !S.card.isConnected) { finish(); return }
        const dt = Math.min(0.033, (t - (S.last || t)) / 1000) || 0.016
        S.last = t
        if (++S.frame % 12 === 0) readOthers()
        const px = S.dx, py = S.dy, el = (t - S.t0) / 1000, rm = reduce.matches
        if (S.phase === 'bud' || S.phase === 'offer') {
            if (rm) {
                Object.assign(S, { dist: REST, rd: R0, ex: 1, tail: 0, remR: 0, join: false, tSnap: el, phase: 'offer' })
            } else if (S.join) {
                // joined: the scripted swell and pull
                const m = emerge(el)
                S.dist = m.d; S.rd = m.r; S.ex = m.ex; S.tail = m.tail
                const gap = S.dist - S.cr - S.rd
                if (!S.cut) S.k = lerp(K * 1.6, K, ease(el / (SWELL + PULL * 0.6))) // a broad base while it swells, narrowing as it pulls
                if (!S.cut && gap > SPLIT_GAP) { // the pinch: the waist lets go while still wide
                    S.cut = el; S.remD0 = S.cr + gap * 0.35; S.remD = S.remD0
                    S.vd = emergeSpeed(el) + KICK; S.exSnap = S.ex; S.tailSnap = S.tail
                }
                if (S.cut) { const q = cl01((el - S.cut) / 0.09); S.k = K * (1 - q); S.remR = 0.38 * R0 * q } // the stub forms as the waist opens
                if (S.cut && S.k <= Math.max(gap, 0.01)) { S.join = false; S.tSnap = el; S.remR0 = S.remR; S.dist = m.d }
            } else {
                // free: a soft spring carries it on to rest; the tail is drawn in fast, the body sloshes long-short and settles
                const ts = el - S.tSnap
                S.vd += (-SPRING_W * SPRING_W * (S.dist - REST) - 2 * SPRING_Z * SPRING_W * S.vd) * dt
                S.dist += S.vd * dt
                S.ex = 1 + (S.exSnap - 1) * oscC(ts, 1.8, 2.8)
                S.tail = S.tailSnap * Math.exp(-ts * 9)
                // the stub on the card shrinks back in, sinking toward the corner as it goes
                const p = cl01(ts / REM_T)
                S.remR = S.remR0 * (1 - ease(p)); S.remD = lerp(S.remD0, S.cr - S.remR0, easeIn(p))
                if (S.phase === 'bud' && ts > 1.3) S.phase = 'offer'
            }
            ;[S.dx, S.dy] = at(S.dist)
            if (S.phase === 'offer' && !rm) S.dy += Math.sin((el - S.tSnap - 1.3) * 1.7) * 0.8
            S.ang = Math.atan2(S.uy, S.ux)
        }
        if (S.phase === 'drag') {
            const tx = S.px - S.gx, ty = S.py - S.gy
            if (rm) { S.dx = tx; S.dy = ty } else {
                S.vx += (160 * (tx - S.dx) - 24 * S.vx) * dt; S.vy += (160 * (ty - S.dy) - 24 * S.vy) * dt
                S.dx += S.vx * dt; S.dy += S.vy * dt
            }
        }
        if (S.phase === 'return' && S.ret) {
            const p = rm ? 1 : Math.min(1, (t - S.ret.t0) / S.ret.dur), e = ease(p), bend = Math.sin(Math.PI * p) * S.ret.bend, [hx, hy] = at(REST)
            S.dx = lerp(S.ret.x0, hx, e) + S.ret.nx * bend; S.dy = lerp(S.ret.y0, hy, e) + S.ret.ny * bend
            if (p >= 1) { S.join = true; S.k = 0; S.dist = REST; S.tail = 0; S.t0 = t; S.phase = 'merge' }
        }
        if (S.phase === 'merge') {
            const p = rm ? 1 : (t - S.t0) / 1200
            S.dist = lerp(REST, IN, ease(p))
            if (S.dist - S.cr - R0 < SPLIT_GAP) S.k = Math.min(K, S.k + (dt * K) / 0.09) // the waist bridges at once, like drops coalescing
            ;[S.dx, S.dy] = at(S.dist)
            S.ang = Math.atan2(S.uy, S.ux)
            S.ex = 1 + 0.12 * cl01((S.dist - 20) / (SPLIT_GAP + S.cr + R0 - 20)) * (p < 0.6 ? 1 : 1 - (p - 0.6) / 0.4)
            if (p >= 1) { finish(); return }
        }
        if (S.phase === 'drag' || S.phase === 'return') { // stretch with speed, easing back with one soft give
            const sp = Math.hypot(S.dx - px, S.dy - py) / dt
            if (sp > 20) S.ang = Math.atan2(S.dy - py, S.dx - px)
            const to = rm ? 0 : Math.min(0.16, sp / 1600)
            S.wv += (40 * (to - S.wob) - 5 * S.wv) * dt; S.wob += S.wv * dt; S.ex = 1 + Math.max(-0.06, S.wob)
            S.tail = Math.max(0, S.wob) * 1.6 // a moving drop trails a soft point
        }
        paint()
        S.raf = requestAnimationFrame(loop)
    }
    const start = () => { if (!S.raf) { S.last = 0; S.raf = requestAnimationFrame(loop) } }

    const scroller = () => document.querySelector<HTMLElement>('main')
    const lockTouch = (on: boolean) => { const m = scroller(); if (m) m.style.touchAction = on ? 'none' : '' }

    const sendHome = () => {
        const [hx, hy] = at(REST), dx = hx - S.dx, dy = hy - S.dy, d = Math.hypot(dx, dy) || 1
        S.ret = { x0: S.dx, y0: S.dy, t0: performance.now(), dur: Math.max(1100, Math.min(2000, 1100 + d * 2)), nx: -dy / d, ny: dx / d, bend: Math.min(24, d * 0.1) * (Math.random() < 0.5 ? -1 : 1) }
        S.phase = 'return'
        lockTouch(false)
    }
    function finish() {
        cancelAnimationFrame(S.raf); S.raf = 0
        window.clearTimeout(S.auto)
        Object.assign(S, { phase: 'idle', card: null, join: true, dist: IN, ex: 1, wob: 0, wv: 0, rd: R0, tail: 0, remR: 0 })
        root.classList.remove('ldrop-dragging')
        lockTouch(false)
        hide()
    }
    const activate = (card: HTMLElement, sx: number, sy: number) => {
        const r = card.getBoundingClientRect()
        S.card = card; S.sx = sx; S.sy = sy
        S.cr = Math.min(parseFloat(getComputedStyle(card).borderTopLeftRadius) || 16, r.width / 2, r.height / 2)
        S.ux = sx * 0.6; S.uy = sy * 0.8 // out of the corner, leaning toward the open space above or below
        Object.assign(S, {
            join: true, k: K, cut: 0, dist: IN, ex: 1, wob: 0, wv: 0, vx: 0, vy: 0, t0: performance.now(), frame: 0, phase: 'bud',
            rd: 0.5 * R0, tail: 0, vd: 0, remR: 0, remR0: 0,
        })
        ;[S.dx, S.dy] = at(IN)
        readLook(); readOthers()
        lockTouch(true)
        S.auto = window.setTimeout(() => { if (S.phase === 'offer') sendHome() }, 9000)
        start()
    }

    const eligible = (el: HTMLElement) =>
        el.offsetWidth >= MIN_W && el.offsetHeight >= MIN_H && !el.matches('input, textarea, select, button, [data-no-drop]')

    const onMove = (e: PointerEvent) => { if (S.phase === 'drag') { S.px = e.clientX; S.py = e.clientY } }
    const onUp = () => {
        window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp); window.removeEventListener('pointercancel', onUp)
        root.classList.remove('ldrop-dragging')
        S.suppressClick = performance.now() // the click that follows the drop must not reach what lies under it
        if (S.phase === 'drag') sendHome()
    }
    const onDown = (e: PointerEvent) => {
        if (e.button !== 0) return
        const x = e.clientX, y = e.clientY
        if (S.phase === 'offer' && Math.hypot(x - S.dx, y - S.dy) < R0 + 16) { // grab the drop
            e.preventDefault(); e.stopPropagation()
            window.clearTimeout(S.auto)
            S.px = x; S.py = y; S.gx = x - S.dx; S.gy = y - S.dy; S.vx = S.vy = 0; S.wob = S.ex - 1; S.wv = 0; S.phase = 'drag'
            root.classList.add('ldrop-dragging')
            window.addEventListener('pointermove', onMove); window.addEventListener('pointerup', onUp); window.addEventListener('pointercancel', onUp)
            return
        }
        if (S.phase !== 'idle') return
        const card = (e.target as Element | null)?.closest?.(CARDS) as HTMLElement | null
        if (!card || !eligible(card)) { S.tap.n = 0; return }
        const r = card.getBoundingClientRect(), lx = x - r.left, ly = y - r.top
        const h = lx < ZONE ? 'l' : lx > r.width - ZONE ? 'r' : '', v = ly < ZONE ? 't' : ly > r.height - ZONE ? 'b' : ''
        if (!h || !v) { S.tap.n = 0; return }
        const corner = v + h, now = performance.now(), tp = S.tap
        tp.n = tp.el === card && tp.corner === corner && now - tp.t < 500 ? tp.n + 1 : 1
        tp.el = card; tp.corner = corner; tp.t = now
        if (tp.n >= 2) e.preventDefault() // no word/paragraph selection on the second and third click
        if (tp.n === 3) { tp.n = 0; S.suppressClick = now; activate(card, h === 'l' ? -1 : 1, v === 't' ? -1 : 1) }
    }
    const onClick = (e: MouseEvent) => {
        if (performance.now() - S.suppressClick < 350) { e.preventDefault(); e.stopPropagation() }
    }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && (S.phase === 'offer' || S.phase === 'drag')) { root.classList.remove('ldrop-dragging'); sendHome() } }
    const onLeave = () => { if (S.phase !== 'idle') finish() }

    document.addEventListener('pointerdown', onDown, true)
    document.addEventListener('click', onClick, true)
    document.addEventListener('keydown', onKey)
    window.addEventListener('resize', onLeave)
    window.addEventListener('hashchange', onLeave)
    window.addEventListener('popstate', onLeave)
    const themeMo = new MutationObserver(() => { if (S.phase !== 'idle') readLook() })
    themeMo.observe(root, { attributes: true, attributeFilter: ['class', 'data-glass'] }) // the theme is the `dark` class

    return () => {
        finish()
        document.removeEventListener('pointerdown', onDown, true)
        document.removeEventListener('click', onClick, true)
        document.removeEventListener('keydown', onKey)
        window.removeEventListener('resize', onLeave)
        window.removeEventListener('hashchange', onLeave)
        window.removeEventListener('popstate', onLeave)
        window.removeEventListener('pointermove', onMove)
        window.removeEventListener('pointerup', onUp)
        themeMo.disconnect()
        layer.remove(); svg.remove()
    }
}
