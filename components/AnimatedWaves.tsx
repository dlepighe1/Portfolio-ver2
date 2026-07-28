import React, { useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { useReducedMotionSafe } from '../hooks/useReducedMotionSafe'
import { getTier, onTierChange, type Tier } from '../lib/deviceTier'

interface AnimatedWavesProps {
  isDark: boolean
}

// ── Cost model ────────────────────────────────────────────────────────────────
// This is the only thing on the page that runs every single frame, so it sets
// the floor for how smooth everything else can feel. Three things were making
// it expensive, in descending order:
//
//   1. ~10,900 Math.sin/cos calls per frame (threads × segments × 3 wave layers).
//      Removed by angle-addition: every wave argument is
//      `constant_per_point + constant_per_frame`, so sin/cos of the per-point
//      part is precomputed once into a table, and per frame we only need the
//      sin/cos of the per-frame part — 2 per thread per layer instead of 2 per
//      point. That is ~160 trig calls per frame instead of ~10,900.
//
//   2. ~7,280 Number.prototype.toFixed(1) calls per frame. toFixed allocates a
//      string and runs the full decimal formatter; it is one of the slowest
//      operations available. The viewBox is 1900×1000, so sub-pixel precision
//      in the path data is invisible — integer rounding via `(v + 0.5) | 0` is
//      exact enough and roughly an order of magnitude cheaper.
//
//   3. Rebuilding the whole `d` string including the X coordinates every frame,
//      when X never changes. The `"L<x> "` prefixes are now built once and only
//      the Y value is appended per frame.
//
// What is left per frame is arithmetic and string append — no allocation-heavy
// formatting, no trig in the inner loop. That is what lets it hold frame rate
// when the compositor is running in software.

const VIEW_W = 1900
const VIEW_H = 1000
const START_X = -100
const END_X = 2000

/** Geometry budget per tier. Thread count dominates cost: it multiplies everything. */
const TIER_CONFIG: Record<Tier, { threads: number; segments: number; frameStep: number }> = {
  // frameStep 1 = update every animation frame; 2 = every other frame (~30fps).
  high: { threads: 40, segments: 90, frameStep: 1 },
  low: { threads: 18, segments: 48, frameStep: 2 },
}

export default function AnimatedWaves({ isDark }: AnimatedWavesProps) {
  const reduce = useReducedMotionSafe()
  const [tier, setTier] = useState<Tier>(() => getTier())

  useEffect(() => onTierChange(setTier), [])

  const { threads: numLines, segments, frameStep } = TIER_CONFIG[tier]

  const pathRefs = useRef<(SVGPathElement | null)[]>([])
  const containerRef = useRef<HTMLDivElement>(null)

  // Advanced mathematical wave state
  const waveState = useRef({
    time: 0,
    speed: 1, // 1 normal, -1 backwards
    amplitudeMultiplier: 1,
    spacingMultiplier: 1,
    angleOffset: 0,
  })

  // ── Per-point constants ─────────────────────────────────────────────────────
  // Everything here depends only on X, which never changes, so it is computed
  // once per geometry change rather than 60 times a second.
  const geometry = useMemo(() => {
    const stepX = (END_X - START_X) / segments
    const count = segments + 1

    const spineSin = new Float32Array(count)
    const spineCos = new Float32Array(count)
    const weaveSin = new Float32Array(count)
    const weaveCos = new Float32Array(count)
    const detailSin = new Float32Array(count)
    const detailCos = new Float32Array(count)
    // "M-100 " / "L21 " … built once; only the Y digits change per frame.
    const prefix: string[] = new Array(count)

    const SPINE_FREQ = 0.0018
    const WEAVE_FREQ = 0.003
    const DETAIL_FREQ = 0.006

    for (let j = 0; j < count; j++) {
      const x = START_X + j * stepX
      spineSin[j] = Math.sin(x * SPINE_FREQ)
      spineCos[j] = Math.cos(x * SPINE_FREQ)
      weaveSin[j] = Math.sin(x * WEAVE_FREQ)
      weaveCos[j] = Math.cos(x * WEAVE_FREQ)
      detailSin[j] = Math.sin(x * DETAIL_FREQ)
      detailCos[j] = Math.cos(x * DETAIL_FREQ)
      prefix[j] = `${j === 0 ? 'M' : 'L'}${(x + 0.5) | 0} `
    }

    return { count, spineSin, spineCos, weaveSin, weaveCos, detailSin, detailCos, prefix }
  }, [segments])

  const interactWave = () => {
    if (reduce) return
    // Reverse time direction (gracefully shifts flow)
    waveState.current.speed = waveState.current.speed === 1 ? -1 : 1

    // Pick graceful, subtle random targets for the premium effect
    const randAmp = 1 + (Math.random() * 0.4 - 0.1) // 0.9x to 1.3x amplitude
    const randSpacing = 1 + (Math.random() * 0.4 - 0.1) // 0.9x to 1.3x spacing variance
    const randAngle = Math.random() * 2 - 1 // slight offset simulation for "angle" change

    // Smoothly transition to the random parameters and slowly ebb back to baseline
    gsap.killTweensOf(waveState.current, 'amplitudeMultiplier,spacingMultiplier,angleOffset')
    gsap.to(waveState.current, {
      amplitudeMultiplier: randAmp,
      spacingMultiplier: randSpacing,
      angleOffset: randAngle,
      duration: 2.5,
      ease: 'power2.inOut',
      yoyo: true,
      repeat: 1, // goes out to random state and then gracefully returns to 1/1/0
    })
  }

  useEffect(() => {
    const state = waveState.current
    const {
      count, spineSin, spineCos, weaveSin, weaveCos, detailSin, detailCos, prefix,
    } = geometry

    /**
     * Writes one full frame of geometry at time `t`.
     *
     * Each wave layer is `A*sin(kx + phase)`, expanded with the angle-addition
     * identity into `A*(sin(kx)cos(phase) + cos(kx)sin(phase))`. `sin(kx)` and
     * `cos(kx)` come from the tables above; `sin(phase)`/`cos(phase)` are
     * computed once per thread per frame. The inner loop is then pure
     * multiply-add.
     */
    const drawFrame = (t: number) => {
      const spineAmplitude = 240 * state.amplitudeMultiplier
      const baseWeaveAmp = 100 * state.spacingMultiplier
      const detailAmp = 40 * state.amplitudeMultiplier

      // Spine phase is shared by every thread.
      const spinePhase = -t * 0.8 + state.angleOffset
      const spinePhaseSin = Math.sin(spinePhase)
      const spinePhaseCos = Math.cos(spinePhase)

      for (let i = 0; i < numLines; i++) {
        const path = pathRefs.current[i]
        if (!path) continue

        const norm = i / (numLines - 1)
        const spread = (norm - 0.5) * 2 // -1 → 1 across the bundle

        const weavePhase = t * 1.5 + i * 0.05 + state.angleOffset
        const weavePhaseSin = Math.sin(weavePhase)
        const weavePhaseCos = Math.cos(weavePhase)

        const detailPhase = -t * 2.0 + i * 0.04 - state.angleOffset
        const detailPhaseSin = Math.sin(detailPhase)
        const detailPhaseCos = Math.cos(detailPhase)

        const weaveAmp = baseWeaveAmp * spread

        let d = ''
        for (let j = 0; j < count; j++) {
          // 1. Spine — the core undulating curve tracing left to right.
          let y = 500 + spineAmplitude * (spineSin[j] * spinePhaseCos + spineCos[j] * spinePhaseSin)
          // 2. Weave — envelope pushing threads apart and pinching them together.
          y += weaveAmp * (weaveSin[j] * weavePhaseCos + weaveCos[j] * weavePhaseSin)
          // 3. Detail — per-thread noise giving the bundle organic overlaps.
          y += detailAmp * (detailCos[j] * detailPhaseCos - detailSin[j] * detailPhaseSin)

          d += prefix[j] + ((y + 0.5) | 0)
        }

        path.setAttribute('d', d)
      }
    }

    // Reduced motion: draw one static frame so the field is still present as a
    // background texture, then never touch it again. Removing it entirely would
    // leave a flat void where the page's only depth cue used to be.
    if (reduce) {
      drawFrame(0)
      return
    }

    let isTabHidden = false
    let isOffScreen = false
    let frameCounter = 0

    const handleVisibility = () => { isTabHidden = document.hidden }
    document.addEventListener('visibilitychange', handleVisibility)

    const observer = new IntersectionObserver(
      ([entry]) => { isOffScreen = !entry.isIntersecting },
      { threshold: 0 }
    )
    if (containerRef.current) observer.observe(containerRef.current)

    // gsap's ticker is used rather than a bare rAF loop so this shares one clock
    // with the interaction tweens above — two independent loops would fight for
    // the same frames.
    const tickHandler = (_time: number, deltaTime: number) => {
      if (isTabHidden || isOffScreen) return

      // Time advances every frame regardless, so halving the draw rate slows the
      // paint but never the animation — the wave keeps its real-world speed.
      state.time += deltaTime * 0.0004 * state.speed

      if (frameStep > 1 && frameCounter++ % frameStep !== 0) return
      drawFrame(state.time)
    }

    gsap.ticker.add(tickHandler)
    return () => {
      gsap.ticker.remove(tickHandler)
      document.removeEventListener('visibilitychange', handleVisibility)
      observer.disconnect()
    }
  }, [reduce, geometry, numLines, frameStep])

  const threads = useMemo(() => Array.from({ length: numLines }), [numLines])

  return (
    // `mix-blend-screen` is what makes the threads read as light rather than paint
    // in dark mode. It is safe specifically because this layer is a *sibling* of
    // the glass panels, not an ancestor — a blend mode on an ancestor would make
    // it the backdrop root and break every backdrop-filter beneath it.
    <div
      ref={containerRef}
      className={`absolute inset-0 overflow-hidden z-0 pointer-events-auto ${isDark ? 'opacity-[0.95] mix-blend-screen' : ''}`}
      onPointerDown={interactWave}
    >
      {/* Subtle Dark Vignette */}
      <div
        className={`absolute inset-0 z-0 pointer-events-none ${isDark ? 'opacity-40 bg-[radial-gradient(circle_at_center,_transparent_0%,_#030612_100%)]' : 'opacity-20 bg-[radial-gradient(circle_at_center,_transparent_0%,_#e2e8f0_100%)]'}`}
      />
      <svg
        className="absolute w-full h-[120%] top-[-10%] left-0"
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="wave-grad-interactive" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={isDark ? '#3b82f6' : '#1d4ed8'} stopOpacity={isDark ? '0.7' : '0.65'} />
            <stop offset="50%" stopColor={isDark ? '#6366f1' : '#2563eb'} stopOpacity={isDark ? '0.6' : '0.55'} />
            <stop offset="100%" stopColor="#3b82f6" stopOpacity={isDark ? '0.5' : '0.45'} />
          </linearGradient>
        </defs>

        <g className="cohesive-woven-mesh">
          {threads.map((_, i) => {
            // Edges of the bundle fade out so it reads as a volume rather than
            // a flat stack of equally-weighted lines.
            const distFromCenter = Math.abs(0.5 - i / numLines)
            const baseOpacity = isDark
              ? 0.15 + (0.5 - distFromCenter) * 0.7
              : (0.25 + (0.5 - distFromCenter) * 0.6) * 0.6

            return (
              <path
                key={`thread-${i}`}
                ref={el => { pathRefs.current[i] = el }}
                stroke="url(#wave-grad-interactive)"
                strokeWidth={0.8}
                opacity={baseOpacity}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            )
          })}
        </g>
      </svg>
    </div>
  )
}
