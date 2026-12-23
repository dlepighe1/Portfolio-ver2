import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'

export type Theme = 'dark' | 'light'

export interface BackgroundLayerHandle {
    /**
     * Reveal theme `to` with an expanding circle from `origin` (the toggle button).
     * `apply` must flip the page theme synchronously. Resolves when the reveal ends;
     * ignored while a previous switch is still running.
     */
    switchTheme: (to: Theme, origin: DOMRect, apply: () => void) => Promise<void>
}

const DURATION = 1300 // ms
const EASING = 'cubic-bezier(0.33, 0.5, 0.2, 1)' // moves on the first frame, long soft landing
// A soft edge instead of a hard circle: the new theme fades in over this band as it spreads.
const feather = () => Math.max(90, Math.min(innerWidth, innerHeight) * 0.18)
// The feathered edge needs an animatable radius (@property --vt-r, in index.css); without it, fall back to the clip-path circle.
const canFeather = typeof CSS !== 'undefined' && 'registerProperty' in CSS
const LOOP = 20 // seconds, length of the video loop
const PORTRAIT = '(orientation: portrait) and (max-width: 1100px)'
const HI_RES = '(min-width: 1600px), (min-width: 1100px) and (min-resolution: 1.5dppx)'
const MEDIA = '/wave'

/*
 * "Background settled": resolves once the visible wave video has shown SETTLE_FRAMES frames in a row
 * without running dry (about 0.75 s of smooth play), or after SETTLE_MAX_MS whatever happens.
 *
 * Why: in Chrome, video data reaches the player through the page's main thread. Measured on a cold
 * load, the orb's three.js start-up (≈700 ms of long frames) and the second theme video warming up both
 * landed in the video's first second, so it ran out of buffer 8 times and stuttered, and the 4 s
 * smoothness check then mistook that for a weak device and reloaded both videos at 30 fps (a 467 ms
 * freeze). Everything heavy at start-up now waits for this instead.
 */
const SETTLE_FRAMES = 45
// Low-bandwidth playback (see the buffer watch in BackgroundLayer).
const START_AHEAD = 2.5 // seconds buffered before the video starts or resumes
const FADE_MS = 1200 // poster to video dissolve
const SLOW_START_MS = 2500 // not started by then: switch to the lighter files
const SETTLE_MAX_MS = 3500
let settle: () => void = () => {}
export const waveSettled: Promise<void> = new Promise<void>(resolve => { settle = resolve })

const currentTheme = (): Theme => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')
const other = (t: Theme): Theme => (t === 'dark' ? 'light' : 'dark')

const WaveVideo = forwardRef<HTMLVideoElement, { theme: Theme }>(({ theme }, ref) => (
    // Sources are picked top-down: portrait, then 1440p, then the 1080p fallback; WebM before MP4.
    <video ref={ref} data-theme={theme} muted loop playsInline preload="none">
        <source src={`${MEDIA}/wave-${theme}-portrait.webm`} type="video/webm" media={PORTRAIT} />
        <source src={`${MEDIA}/wave-${theme}-portrait.mp4`} type="video/mp4" media={PORTRAIT} />
        <source src={`${MEDIA}/wave-${theme}-1440.webm`} type="video/webm" media={HI_RES} />
        <source src={`${MEDIA}/wave-${theme}-1440.mp4`} type="video/mp4" media={HI_RES} />
        <source src={`${MEDIA}/wave-${theme}-1080.webm`} type="video/webm" />
        <source src={`${MEDIA}/wave-${theme}-1080.mp4`} type="video/mp4" />
    </video>
))

/*
 * Full-viewport wave video behind the page, one <video> per theme.
 *
 * Why the theme switch doesn't lag:
 * 1. Both videos stay decoded and play in lock-step the whole time (the hidden one sits
 *    underneath at opacity 0). A click never waits for a seek or a play() promise.
 * 2. Drift between the two is corrected by nudging playbackRate, never by seeking
 *    (a seek stalls decoding).
 * The `is-active` / `is-entering` classes are toggled imperatively so React never
 * re-renders the videos mid-reveal.
 */
const BackgroundLayer = forwardRef<BackgroundLayerHandle>(function BackgroundLayer(_props, ref) {
    const darkRef = useRef<HTMLVideoElement>(null)
    const lightRef = useRef<HTMLVideoElement>(null)
    const switchRef = useRef<BackgroundLayerHandle['switchTheme']>(() => Promise.resolve())

    useImperativeHandle(ref, () => ({
        switchTheme: (to, origin, apply) => switchRef.current(to, origin, apply),
    }), [])

    useEffect(() => {
        const videos: Record<Theme, HTMLVideoElement> = { dark: darkRef.current!, light: lightRef.current! }
        const root = document.documentElement
        const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')
        const portraitQuery = matchMedia(PORTRAIT)
        const supportsVT = typeof document.startViewTransition === 'function'
        if (!supportsVT) root.classList.add('no-vt')
        let busy = false

        const active = () => videos[currentTheme()]
        const hidden = () => videos[other(currentTheme())]

        const layer = videos.dark.parentElement!
        // The still poster lives on the layer itself (CSS picks it by theme), so it shows from the first
        // paint and stays put while the videos are held invisible.
        let warm = false // the hidden theme's poster waits until the page has settled
        const setPosters = () => {
            const suffix = portraitQuery.matches ? '-portrait' : ''
            for (const t of ['dark', 'light'] as Theme[]) {
                if (warm || t === currentTheme()) videos[t].poster = `${MEDIA}/poster-${t}${suffix}.jpg`
                layer.style.setProperty(`--poster-${t}`, `url(${MEDIA}/poster-${t}${suffix}.jpg)`)
            }
        }
        const load = (v: HTMLVideoElement) => {
            if (v.preload !== 'auto') { v.preload = 'auto'; v.load() }
        }
        // While the visible video is held (not enough buffered), nothing may start it but the buffer watch.
        let holding = true
        const play = (v: HTMLVideoElement) => {
            if (reduceMotion.matches || document.hidden || holding) return
            v.play().catch(() => { /* autoplay blocked (e.g. Low Power Mode): poster stays */ })
        }

        // ---- connection: lighter files on slow links, poster only when the visitor asked to save data ----
        const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string; downlink?: number } }).connection
        const posterOnly = !!conn?.saveData || /(^|-)2g$/.test(conn?.effectiveType ?? '')
        const lean = posterOnly || conn?.effectiveType === '3g' || (conn?.downlink ?? 10) < 5
        const useLightFiles = () => {
            for (const s of layer.querySelectorAll<HTMLSourceElement>('source')) {
                s.src = s.getAttribute('src')!
                    .replace(/-1440\.(webm|mp4)$/, '-1080.$1')
                    .replace(/-(1080|portrait)\.(webm|mp4)$/, '-$1-30.$2')
            }
        }
        if (lean) useLightFiles()

        // ---- keep the hidden video locked to the visible one ----
        const drift = () => { // hidden minus active, wrapped into (-LOOP/2, LOOP/2]
            let d = hidden().currentTime - active().currentTime
            if (d > LOOP / 2) d -= LOOP
            else if (d <= -LOOP / 2) d += LOOP
            return d
        }
        const syncHidden = () => {
            const a = active(), h = hidden()
            if (busy || a.readyState < 2 || h.readyState < 2 || a.paused) return
            if (h.paused) { h.currentTime = a.currentTime; play(h); return }
            const d = drift()
            const r = a.playbackRate // follows the visible video, which may be easing slower (buffer watch)
            if (Math.abs(d) > 0.4) { h.currentTime = a.currentTime + 0.03; h.playbackRate = r } // rare: after tab sleep etc.
            else if (Math.abs(d) > 0.015) h.playbackRate = r * Math.max(0.9, Math.min(1.1, 1 - d * 0.6))
            else h.playbackRate = r
        }
        const syncTimer = window.setInterval(syncHidden, 400)

        // ---- initial state ----
        videos.dark.muted = videos.light.muted = true // React doesn't reliably reflect `muted`
        setPosters()
        active().classList.add('is-active')
        if (!posterOnly) load(active())

        let alive = true
        // ---- buffer watch: hold on the poster, crossfade in, ease, never stutter ----
        // Seconds playable from the current position without waiting on the network (Infinity once the
        // whole loop is downloaded; near the loop's end, what is buffered from 0 counts too).
        const ahead = (v: HTMLVideoElement) => {
            const d = v.duration, t = v.currentTime, b = v.buffered
            if (!d || !b.length) return 0
            if (b.length === 1 && b.start(0) <= 0.05 && b.end(0) >= d - 0.05) return Infinity
            const endFrom = (x: number) => {
                for (let i = 0; i < b.length; i++) if (b.start(i) <= x + 0.05 && b.end(i) > x) return b.end(i)
                return x
            }
            const e = endFrom(t)
            return e >= d - 0.05 ? e - t + endFrom(0) : e - t
        }
        let usingLight = lean
        let rest = false // the link can't keep up even with the light files: wait for the whole loop
        let reloading = false // fading out / swapping sources / seeking back: nothing may restart playback
        let revealed = false
        const fade = (v: HTMLVideoElement, from: number, to: number) =>
            v.animate([{ opacity: from }, { opacity: to }], { duration: FADE_MS, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }).finished.catch(() => {})
        // First frame is on screen: dissolve from the poster into the moving water. A one-off animation,
        // not a CSS transition, so theme switches (which toggle the same classes) stay instant.
        const reveal = (v: HTMLVideoElement) => {
            if (revealed || !alive) return
            revealed = true
            layer.classList.add('is-ready')
            fade(v, 0, 1)
        }
        // The reverse, before a reload: settle back onto the still poster instead of jumping to it.
        const conceal = () => {
            if (!revealed) return Promise.resolve()
            revealed = false
            const v = active()
            return fade(v, 1, 0).then(() => layer.classList.remove('is-ready'))
        }
        const start = (v: HTMLVideoElement) => {
            holding = false
            play(v)
            // Dissolve in on the first presented frame; the timer covers browsers that are slow to report it.
            if (typeof v.requestVideoFrameCallback === 'function') v.requestVideoFrameCallback(() => reveal(v))
            v.addEventListener('playing', () => window.setTimeout(() => reveal(v), 300), { once: true })
        }
        const hold = () => {
            holding = true
            videos.dark.pause(); videos.light.pause()
            videos.dark.playbackRate = videos.light.playbackRate = 1
        }
        // Swap every source for its lighter copy and resume at the same point, behind the poster.
        const swapLight = () => {
            usingLight = true
            reloading = true
            hold()
            conceal().then(() => { if (alive) { useLightFiles(); reloadBoth() } })
        }
        // Ran dry mid-play: first try the lighter files; if even those run dry, rest on the poster until
        // the whole loop is in (a 20 s loop, then it never touches the network again).
        const ranDry = () => {
            if (!usingLight) swapLight()
            else { rest = true; hold(); conceal() }
        }
        let warmPending = false
        const watch = () => {
            const v = active()
            if (!alive || posterOnly || reduceMotion.matches || document.hidden || v.readyState < 1) return
            const a = ahead(v)
            // On a lean link the second video waits until this one is fully in, so they never share the pipe.
            if (warmPending && (!lean || a === Infinity)) { warmPending = false; load(hidden()) }
            if (holding) {
                if (busy || reloading) return
                if (rest ? a === Infinity : a >= START_AHEAD && v.readyState >= 3) start(v)
                return
            }
            if (v.paused) return // autoplay refused, or paused for the tab: nothing to steer
            if (a < 0.25) { ranDry(); return }
            // Thin cushion: ease the waves slower (down to 0.7x, invisible on slow water) so the network catches up.
            const target = a >= 2 ? 1 : 0.7 + 0.3 * Math.max(0, a - 0.5) / 1.5
            const r = v.playbackRate + (target - v.playbackRate) * 0.35
            v.playbackRate = Math.abs(r - 1) < 0.01 ? 1 : r
        }
        const watchTimer = window.setInterval(watch, 250)
        // `waiting` also fires for decoder hiccups and at the loop seam; only an empty buffer means the network.
        const onWaiting = (e: Event) => {
            const v = active()
            if (e.target === v && !holding && !busy && ahead(v) < 0.5) ranDry()
        }
        videos.dark.addEventListener('waiting', onWaiting)
        videos.light.addEventListener('waiting', onWaiting)
        videos.dark.addEventListener('progress', watch)
        videos.light.addEventListener('progress', watch)
        // Slow first start (no Network Information API to warn us, e.g. Safari): take the light files early.
        const slowTimer = window.setTimeout(() => {
            if (alive && !revealed && !usingLight && !posterOnly && !reduceMotion.matches) {
                usingLight = true; useLightFiles(); active().load()
            }
        }, SLOW_START_MS)

        // ---- settle gate (see waveSettled) ----
        const first = active()
        const settleTimer = window.setTimeout(settle, SETTLE_MAX_MS) // autoplay blocked, slow network...
        const settleNow = () => { window.clearTimeout(settleTimer); settle() }
        let shown = 0
        const onDry = () => { shown = 0 } // a stall starts the count again
        if (reduceMotion.matches || document.hidden || posterOnly) settleNow() // the poster stays; nothing to protect
        else if (typeof first.requestVideoFrameCallback === 'function') {
            const onFrame = () => {
                if (!alive) return
                if (++shown >= SETTLE_FRAMES) { first.removeEventListener('waiting', onDry); settleNow() }
                else first.requestVideoFrameCallback(onFrame)
            }
            first.addEventListener('waiting', onDry)
            first.requestVideoFrameCallback(onFrame)
        } else {
            first.addEventListener('playing', () => window.setTimeout(settleNow, 750), { once: true })
        }

        // Warm up the second video once the first is playing smoothly; still well before any click.
        waveSettled.then(() => { if (alive && !posterOnly) { warm = true; setPosters(); warmPending = true; watch() } })
        videos.dark.addEventListener('canplay', syncHidden)
        videos.light.addEventListener('canplay', syncHidden)

        switchRef.current = (to, origin, apply) => {
            if (busy || to === currentTheme()) return Promise.resolve()
            busy = true
            const outgoing = videos[other(to)], incoming = videos[to]
            const x = origin.left + origin.width / 2, y = origin.top + origin.height / 2
            const R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
            // Start at the button's own size, so the button appears to swell into the new theme.
            const fromClip = `circle(${origin.width / 2}px at ${x}px ${y}px)`
            const toClip = `circle(${R}px at ${x}px ${y}px)`

            // If the incoming video somehow isn't running yet, start it now (no waiting).
            load(incoming)
            if (incoming.paused) play(incoming)
            incoming.playbackRate = 1
            // Not buffered yet (a slow link kept it from warming up): reveal the new theme's poster and let
            // the buffer watch dissolve the video in once it can play smoothly.
            const ready = incoming.readyState >= 3 && ahead(incoming) >= START_AHEAD

            const swapVideos = () => {
                outgoing.classList.remove('is-active')
                incoming.classList.add('is-active')
                if (!ready) { hold(); revealed = false; layer.classList.remove('is-ready') }
            }
            const done = () => { busy = false }

            if (reduceMotion.matches) {
                apply(); swapVideos(); done()
                return Promise.resolve()
            }

            if (supportsVT) {
                // Whole page (video + glass UI) revealed by one expanding, soft-edged circle.
                // While it runs, CSS transitions are switched off: otherwise the new page would also tween its
                // colours behind the reveal, which reads as a muddy double fade.
                const f = feather()
                root.style.setProperty('--vt-x', `${x}px`)
                root.style.setProperty('--vt-y', `${y}px`)
                root.style.setProperty('--vt-feather', `${f}px`)
                root.classList.add('theme-switching')
                if (canFeather) root.classList.add('vt-feather')
                const vt = document.startViewTransition(() => { apply(); swapVideos() })
                vt.ready.then(() => {
                    if (canFeather) {
                        root.animate({ '--vt-r': [`${origin.width / 2}px`, `${R + f}px`] } as unknown as PropertyIndexedKeyframes,
                            { duration: DURATION, easing: EASING, fill: 'both', pseudoElement: '::view-transition-new(root)' })
                    } else {
                        root.animate({ clipPath: [fromClip, toClip] },
                            { duration: DURATION, easing: EASING, pseudoElement: '::view-transition-new(root)' })
                    }
                }).catch(() => {})
                const cleanup = () => {
                    // one frame later, so nothing tweens from the old colours once the snapshot is gone
                    requestAnimationFrame(() => root.classList.remove('theme-switching', 'vt-feather'))
                    done()
                }
                return vt.finished.then(cleanup, cleanup)
            }

            // Fallback: circle-reveal the video only; UI colours crossfade via the .no-vt CSS.
            incoming.classList.add('is-entering')
            apply()
            return incoming.animate({ clipPath: [fromClip, toClip] }, { duration: DURATION, easing: EASING })
                .finished.then(() => {
                    swapVideos()
                    incoming.classList.remove('is-entering')
                    done()
                }, done)
        }

        // Reload both videos (new sources), resuming at the same point in the loop.
        // Held while it buffers: the watch restarts it (and dissolves it back in) once there's a cushion.
        const reloadBoth = () => {
            const t = active().currentTime
            hold()
            setPosters()
            reloading = true
            const a = active()
            for (const v of [videos.dark, videos.light]) {
                if (v.preload !== 'auto') continue // never warmed up: nothing to reload yet
                v.load()
                v.addEventListener('loadedmetadata', () => {
                    v.currentTime = t
                    if (v === a) v.addEventListener('seeked', () => { reloading = false; watch() }, { once: true })
                }, { once: true })
            }
            if (a.preload !== 'auto') reloading = false
        }
        // Phone rotated: switch between the portrait and landscape files, keeping position.
        const onOrientation = () => { reloading = true; hold(); conceal().then(() => { if (alive) reloadBoth() }) }

        // Safety net for weak devices: the videos are 60 fps. If this device drops more than
        // 12% of frames while playing both, switch to the 30 fps copies (cut from the same
        // master, so timing and sync are identical). Judged on a window that starts once the
        // background has settled: frames lost to the cold start (decoders spinning up, the orb
        // loading) say nothing about the device and used to trigger a needless reload.
        let downgraded = false
        let smoothTimer = 0
        let base = { total: 0, dropped: 0 }
        const checkSmoothness = () => {
            const v = active()
            if (!alive || downgraded || v.paused || !v.getVideoPlaybackQuality) return
            const q = v.getVideoPlaybackQuality()
            const total = q.totalVideoFrames - base.total, dropped = q.droppedVideoFrames - base.dropped
            if (total < 120) { smoothTimer = window.setTimeout(checkSmoothness, 2000); return }
            if (dropped / total > 0.12) { downgraded = true; if (!usingLight) swapLight() }
        }
        // Start the window 2.5 s after settling, so the orb's own start-up isn't counted either.
        waveSettled.then(() => {
            if (!alive) return
            smoothTimer = window.setTimeout(() => {
                const q = active().getVideoPlaybackQuality?.()
                if (q) base = { total: q.totalVideoFrames, dropped: q.droppedVideoFrames }
                smoothTimer = window.setTimeout(checkSmoothness, 3000)
            }, 2500)
        })
        // Save battery: pause both when the tab is hidden or motion is reduced; resume together.
        const onVisibility = () => {
            if (document.hidden) { videos.dark.pause(); videos.light.pause() }
            else { play(active()); syncHidden() }
        }
        const onReduceMotion = () => {
            if (reduceMotion.matches) { videos.dark.pause(); videos.light.pause() }
            else { play(active()); syncHidden() }
        }
        portraitQuery.addEventListener('change', onOrientation)
        document.addEventListener('visibilitychange', onVisibility)
        reduceMotion.addEventListener('change', onReduceMotion)

        return () => {
            window.clearInterval(syncTimer)
            alive = false
            window.clearInterval(watchTimer)
            window.clearTimeout(slowTimer)
            for (const v of [videos.dark, videos.light]) {
                v.removeEventListener('waiting', onWaiting)
                v.removeEventListener('progress', watch)
            }
            window.clearTimeout(smoothTimer)
            window.clearTimeout(settleTimer)
            first.removeEventListener('waiting', onDry)
            videos.dark.removeEventListener('canplay', syncHidden)
            videos.light.removeEventListener('canplay', syncHidden)
            portraitQuery.removeEventListener('change', onOrientation)
            document.removeEventListener('visibilitychange', onVisibility)
            reduceMotion.removeEventListener('change', onReduceMotion)
            switchRef.current = () => Promise.resolve()
        }
    }, [])

    return (
        <div className="wave-bg" aria-hidden="true">
            <WaveVideo ref={darkRef} theme="dark" />
            <WaveVideo ref={lightRef} theme="light" />
        </div>
    )
})

export default BackgroundLayer
