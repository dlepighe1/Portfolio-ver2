/*
 * Liquid glass quality selector.
 *
 *   'b' — refraction: Chromium only (SVG filters inside backdrop-filter), on a device that keeps up.
 *   'a' — blur glass from the CSS classes: every other browser, and any device the governor demotes.
 *
 * The choice is written to <html data-glass="a|b">. In 'b', the glass surfaces that are on screen (up to BUDGET)
 * get a lens filter sized to their own box and corner radius: samples are pulled inward near the edges only, so the
 * rim bends what is behind it and nothing is ever sampled from outside the glass. Surfaces that scroll away, or
 * exceed the budget, keep the plain blur.
 *
 * Governor: a 1 s frame probe once the page is idle, then long-animation-frame (or long-task) reports. Too many slow
 * frames demote to 'a' for the rest of the session; it never promotes back mid-session (no flicker).
 */

export type GlassQuality = 'a' | 'b'

const SURFACES = '.glass-panel, .glass-pill, .glass-card'
const BUDGET = 8 // refracting surfaces at once
const MIN_W = 96, MIN_H = 40 // icon tiles and inputs stay blur-only
const SESSION_KEY = 'glass-quality'
const SVG_NS = 'http://www.w3.org/2000/svg'

const isChromium = () => {
    const ua = navigator.userAgent
    const brands = (navigator as Navigator & { userAgentData?: { brands: { brand: string }[] } }).userAgentData?.brands
    // userAgentData is missing on insecure origins; iOS browsers are all WebKit
    return brands ? brands.some(b => /Chromium/.test(b.brand)) : /Chrome\/\d/.test(ua) && !/CriOS|EdgiOS|FxiOS|Firefox/.test(ua)
}

export const canRefract = (): boolean => {
    if (typeof CSS === 'undefined' || !CSS.supports('backdrop-filter', 'url(#x)') || !isChromium()) return false
    if (matchMedia('(prefers-reduced-transparency: reduce)').matches) return false
    const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number }
    if (nav.connection?.saveData) return false
    if ((navigator.hardwareConcurrency ?? 4) < 4 || (nav.deviceMemory ?? 4) < 4) return false
    return true
}

export const glassQuality = (): GlassQuality => (document.documentElement.dataset.glass === 'b' ? 'b' : 'a')

const setQuality = (q: GlassQuality) => {
    document.documentElement.dataset.glass = q
    window.dispatchEvent(new CustomEvent('glassquality', { detail: q }))
}

// ---- lens map: one per (width, height, radius), cached ----
const lensCache = new Map<string, string>()
const lensMap = (w: number, h: number, r: number): string => {
    const key = `${w}x${h}r${r}`
    const hit = lensCache.get(key)
    if (hit) return hit
    const s = Math.min(1, 160 / Math.max(w, h)), W = Math.max(8, Math.round(w * s)), H = Math.max(8, Math.round(h * s))
    const band = Math.min(18, Math.min(w, h) * 0.22) // px of the rim that bends
    const c = document.createElement('canvas'); c.width = W; c.height = H
    const x = c.getContext('2d')!, im = x.createImageData(W, H), d = im.data
    const rr = Math.min(r, w / 2, h / 2)
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
        // signed distance to the rounded rectangle, in element px (negative inside)
        const px = (i + 0.5) / s, py = (j + 0.5) / s
        const qx = Math.abs(px - w / 2) - (w / 2 - rr), qy = Math.abs(py - h / 2) - (h / 2 - rr)
        const sd = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - rr
        // outward normal of that outline
        let nx: number, ny: number
        if (qx > 0 && qy > 0) { const l = Math.hypot(qx, qy) || 1; nx = qx / l; ny = qy / l } else if (qx > qy) { nx = 1; ny = 0 } else { nx = 0; ny = 1 }
        nx *= px < w / 2 ? -1 : 1; ny *= py < h / 2 ? -1 : 1
        const depth = -sd, k = depth < band ? (1 - Math.max(0, depth) / band) ** 2 : 0
        const o = (j * W + i) * 4
        d[o] = 128 - nx * k * 127      // pull inward
        d[o + 1] = 128 - ny * k * 127
        d[o + 2] = 128; d[o + 3] = 255
    }
    x.putImageData(im, 0, 0)
    const url = c.toDataURL()
    if (lensCache.size > 64) lensCache.clear()
    lensCache.set(key, url)
    return url
}

/** Starts the selector and the refraction layer. Returns a cleanup function. */
export function initLiquidGlass(): () => void {
    const root = document.documentElement
    const remembered = sessionStorage.getItem(SESSION_KEY) as GlassQuality | null
    setQuality(remembered === 'a' || !canRefract() ? 'a' : 'b')
    if (glassQuality() === 'a') return () => {}

    // ---- the shared SVG that holds one filter per refracting surface ----
    const svg = document.createElementNS(SVG_NS, 'svg')
    svg.setAttribute('aria-hidden', 'true')
    svg.setAttribute('width', '0'); svg.setAttribute('height', '0')
    svg.style.position = 'absolute'
    document.body.appendChild(svg)

    type Lens = { id: string; filter: SVGFilterElement; img: SVGFEImageElement; disp: SVGFEDisplacementMapElement; key: string }
    const lenses = new Map<HTMLElement, Lens>()
    const visible = new Set<HTMLElement>()
    let seq = 0

    const isDark = () => root.classList.contains('dark')
    const scaleFor = () => (isDark() ? 1.1 : 0.9) // the light theme's white glass shows bending more
    const makeLens = (el: HTMLElement): Lens => {
        const id = `lg-${++seq}`
        const filter = document.createElementNS(SVG_NS, 'filter')
        filter.id = id
        for (const [k, v] of [['x', '0'], ['y', '0'], ['width', '100%'], ['height', '100%'], ['color-interpolation-filters', 'sRGB']]) filter.setAttribute(k, v)
        const img = document.createElementNS(SVG_NS, 'feImage')
        for (const [k, v] of [['result', 'm'], ['preserveAspectRatio', 'none'], ['x', '0'], ['y', '0'], ['width', '100%'], ['height', '100%']]) img.setAttribute(k, v)
        const disp = document.createElementNS(SVG_NS, 'feDisplacementMap')
        for (const [k, v] of [['in', 'SourceGraphic'], ['in2', 'm'], ['xChannelSelector', 'R'], ['yChannelSelector', 'G']]) disp.setAttribute(k, v)
        filter.append(img, disp); svg.appendChild(filter)
        const lens = { id, filter, img, disp, key: '' }
        lenses.set(el, lens)
        return lens
    }
    const shape = (el: HTMLElement) => {
        const w = Math.round(el.offsetWidth / 4) * 4, h = Math.round(el.offsetHeight / 4) * 4
        const r = Math.round(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0)
        return { w, h, r }
    }
    const refresh = (el: HTMLElement, lens: Lens) => {
        const { w, h, r } = shape(el)
        const key = `${w}x${h}r${r}`
        if (key !== lens.key) {
            const url = lensMap(w, h, r)
            lens.img.setAttribute('href', url)
            lens.img.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', url)
            lens.key = key
            lens.disp.setAttribute('scale', String(Math.round(Math.min(36, Math.min(w, h) * 0.3) * scaleFor())))
        }
    }
    const enable = (el: HTMLElement) => {
        const lens = lenses.get(el) ?? makeLens(el)
        refresh(el, lens)
        const value = `url(#${lens.id}) blur(calc(var(--gb) * .45)) saturate(var(--glass-saturate))`
        el.style.setProperty('backdrop-filter', value)
        el.style.setProperty('-webkit-backdrop-filter', value)
    }
    const disable = (el: HTMLElement) => {
        el.style.removeProperty('backdrop-filter')
        el.style.removeProperty('-webkit-backdrop-filter')
        const lens = lenses.get(el)
        if (lens) { lens.filter.remove(); lenses.delete(el) }
    }
    const eligible = (el: HTMLElement) =>
        el.offsetWidth >= MIN_W && el.offsetHeight >= MIN_H && !el.matches('input, textarea, select, [data-no-refract]')

    // Spend the budget on the largest visible surfaces.
    let pending = 0
    const rebalance = () => {
        pending = 0
        const ranked = [...visible].filter(el => el.isConnected && eligible(el))
            .sort((a, b) => b.offsetWidth * b.offsetHeight - a.offsetWidth * a.offsetHeight)
        const keep = new Set(ranked.slice(0, BUDGET))
        for (const el of [...lenses.keys()]) if (!keep.has(el)) disable(el)
        for (const el of keep) enable(el)
    }
    const schedule = () => { if (!pending) pending = requestAnimationFrame(rebalance) }

    const io = new IntersectionObserver(entries => {
        for (const e of entries) {
            const el = e.target as HTMLElement
            if (e.isIntersecting) visible.add(el); else visible.delete(el)
        }
        schedule()
    }, { rootMargin: '120px' })
    const ro = new ResizeObserver(entries => {
        for (const e of entries) { const lens = lenses.get(e.target as HTMLElement); if (lens) refresh(e.target as HTMLElement, lens) }
        schedule() // a surface that was too small when it came into view (still laying out) gets its turn once it has a size
    })
    const observed = new Set<HTMLElement>()
    const scan = () => {
        for (const el of document.querySelectorAll<HTMLElement>(SURFACES)) {
            if (!observed.has(el)) { observed.add(el); io.observe(el); ro.observe(el) }
        }
        for (const el of [...observed]) if (!el.isConnected) { observed.delete(el); visible.delete(el); io.unobserve(el); ro.unobserve(el); disable(el) }
        schedule()
    }
    let scanTimer = 0
    const mo = new MutationObserver(() => { window.clearTimeout(scanTimer); scanTimer = window.setTimeout(scan, 120) })
    mo.observe(document.body, { childList: true, subtree: true })
    scan()

    // Theme switch: the light glass gets a slightly softer bend.
    // The theme is the `dark` class on <html>; other classes come and go there too, so act only on a real change.
    let wasDark = isDark()
    const themeMo = new MutationObserver(() => {
        if (isDark() === wasDark) return
        wasDark = isDark()
        for (const [el, lens] of lenses) { lens.key = ''; refresh(el, lens) }
    })
    themeMo.observe(root, { attributes: true, attributeFilter: ['class'] })

    // ---- governor ----
    let stopped = false
    const demote = () => {
        if (stopped) return
        stopped = true
        sessionStorage.setItem(SESSION_KEY, 'a')
        teardown()
        setQuality('a')
    }
    // 1. a short frame probe once the page has settled
    let probeRaf = 0
    const probe = () => {
        const gaps: number[] = []
        let last = 0
        const end = performance.now() + 1000
        const tick = (t: number) => {
            if (last) gaps.push(t - last)
            last = t
            if (t < end && !document.hidden) probeRaf = requestAnimationFrame(tick)
            else if (gaps.length > 20) {
                gaps.sort((a, b) => a - b)
                if (gaps[Math.floor(gaps.length * 0.9)] > 24) demote() // 90th-percentile frame slower than ~40 fps
            }
        }
        probeRaf = requestAnimationFrame(tick)
    }
    const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback
    const probeTimer = window.setTimeout(() => (idle ? idle(probe, { timeout: 2000 }) : probe()), 1500)
    // 2. ongoing: slow frames reported by the browser
    let slow: number[] = []
    let po: PerformanceObserver | null = null
    try {
        po = new PerformanceObserver(list => {
            const now = performance.now()
            for (const e of list.getEntries()) if (e.duration > 80) slow.push(now)
            slow = slow.filter(t => now - t < 5000)
            if (slow.length >= 6) demote() // six janky frames within 5 s
        })
        const types = PerformanceObserver.supportedEntryTypes
        po.observe({ type: types.includes('long-animation-frame') ? 'long-animation-frame' : 'longtask', buffered: false })
    } catch { po = null }

    function teardown() {
        cancelAnimationFrame(probeRaf); cancelAnimationFrame(pending)
        window.clearTimeout(probeTimer); window.clearTimeout(scanTimer)
        po?.disconnect(); mo.disconnect(); themeMo.disconnect(); io.disconnect(); ro.disconnect()
        for (const el of [...lenses.keys()]) disable(el)
        svg.remove()
    }
    return () => { stopped = true; teardown() }
}
