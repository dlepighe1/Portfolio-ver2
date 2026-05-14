import React, { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { useReducedMotionSafe } from '../hooks/useReducedMotionSafe'

interface AnimatedWavesProps {
  isDark: boolean
}

export default function AnimatedWaves({ isDark }: AnimatedWavesProps) {
  const reduce = useReducedMotionSafe()
  const numLines = 40
  const segments = 90 // Resolution of the curve across the screen (optimized for 40 threads)

  const pathRefs = useRef<(SVGPathElement | null)[]>([])
  const containerRef = useRef<HTMLDivElement>(null)

  // Advanced mathematical wave state
  const waveState = useRef({
    time: 0,
    speed: 1, // 1 normal, -1 backwards
    amplitudeMultiplier: 1,
    spacingMultiplier: 1,
    angleOffset: 0
  })

  const interactWave = () => {
    // Reverse time direction (gracefully shifts flow)
    waveState.current.speed = waveState.current.speed === 1 ? -1 : 1
    
    // Pick graceful, subtle random targets for the premium effect
    const randAmp = 1 + (Math.random() * 0.4 - 0.1) // 0.9x to 1.3x amplitude
    const randSpacing = 1 + (Math.random() * 0.4 - 0.1) // 0.9x to 1.3x spacing variance
    const randAngle = (Math.random() * 2) - 1 // slight offset simulation for "angle" change
    
    // Smoothly transition to the random parameters and slowly ebb back to baseline
    gsap.killTweensOf(waveState.current, "amplitudeMultiplier,spacingMultiplier,angleOffset")
    gsap.to(waveState.current, {
      amplitudeMultiplier: randAmp,
      spacingMultiplier: randSpacing,
      angleOffset: randAngle,
      duration: 2.5,
      ease: "power2.inOut",
      yoyo: true,
      repeat: 1, // goes out to random state and then gracefully returns to 1/1/0
    })
  }

  useEffect(() => {
    if (reduce) return

    const state = waveState.current

    let isTabHidden = false
    let isOffScreen = false
    const handleVisibility = () => { isTabHidden = document.hidden }
    document.addEventListener('visibilitychange', handleVisibility)

    const observer = new IntersectionObserver(
      ([entry]) => { isOffScreen = !entry.isIntersecting },
      { threshold: 0 }
    )
    if (containerRef.current) observer.observe(containerRef.current)

    // Using gsap ticker to push manual SVG geometry bypasses React entirely at 60fps
    const tickHandler = (_time: number, deltaTime: number) => {
      if (isTabHidden || isOffScreen) return

      // Advance internal timeline
      state.time += (deltaTime * 0.0004) * state.speed
      const t = state.time

      // --- Wave Generation Math Constants ---
      // Spine: the core undulating wave that traces left to right
      const spineAmplitude = 240 * state.amplitudeMultiplier
      const spineFreq = 0.0018 

      // Weave: the envelope pushing the threads out and pinching them together
      const baseWeaveAmp = 100 * state.spacingMultiplier
      const weaveFreq = 0.003
      
      // Detail: subtle noise offsets unique to each thread
      const detailAmp = 40 * state.amplitudeMultiplier
      const detailFreq = 0.006

      // Pre-calculate phase shifts for each thread
      const threadsOffsets = []
      for (let i = 0; i < numLines; i++) {
        const norm = i / (numLines - 1)
        const spreadNorm = (norm - 0.5) * 2 // -1 to 1

        const weavePhase = t * 1.5 + i * 0.05 + state.angleOffset
        const detailPhase = -t * 2.0 + i * 0.04 - state.angleOffset
        
        threadsOffsets.push({
           spread: spreadNorm,
           weavePhase,
           detailPhase
        })
      }

      // Generate the polyline path entirely per frame using complex multi-frequency sin waves
      for (let i = 0; i < numLines; i++) {
        if (!threadsOffsets[i]) continue;
        const tr = threadsOffsets[i]
        
        let d = ""

        // Generate points across the X axis
        const startX = -100
        const endX = 2000
        const stepX = (endX - startX) / segments

        for (let j = 0; j <= segments; j++) {
          const x = startX + j * stepX
          
          // 1. Spine (center snake curve)
          let y = 500 + Math.sin(x * spineFreq - t * 0.8 + state.angleOffset) * spineAmplitude
          
          // 2. Weave Math Envelope (creates realistic multi-pinch undulating threads)
          // Multiplies the thread's "spread" index by a traveling sine wave
          y += Math.sin(x * weaveFreq + tr.weavePhase) * (baseWeaveAmp * tr.spread)

          // 3. Detail layer (gives natural organic overlaps between local threads)
          y += Math.cos(x * detailFreq + tr.detailPhase) * detailAmp

          // Build valid SVG Path D-string on the fly
          if (j === 0) {
            d += `M ${x.toFixed(1)} ${y.toFixed(1)}`
          } else {
            d += ` L ${x.toFixed(1)} ${y.toFixed(1)}`
          }
        }

        // Apply immediately bypassing VirtualDOM
        if (pathRefs.current[i]) {
          pathRefs.current[i]!.setAttribute('d', d)
        }
      }
    }

    gsap.ticker.add(tickHandler)
    return () => {
      gsap.ticker.remove(tickHandler)
      document.removeEventListener('visibilitychange', handleVisibility)
      observer.disconnect()
    }
  }, [reduce])

  const threads = Array.from({ length: numLines })

  return (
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
        viewBox="0 0 1900 1000"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="wave-grad-interactive" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={isDark ? "#3b82f6" : "#1d4ed8"} stopOpacity={isDark ? "0.7" : "0.65"} />
            <stop offset="50%" stopColor={isDark ? "#6366f1" : "#2563eb"} stopOpacity={isDark ? "0.6" : "0.55"} />
            <stop offset="100%" stopColor={isDark ? "#3b82f6" : "#3b82f6"} stopOpacity={isDark ? "0.5" : "0.45"} />
          </linearGradient>
        </defs>

        <g className="cohesive-woven-mesh">
          {threads.map((_, i) => {
            // Edges of the bundle are slightly more transparent based on math curve
            const distFromCenter = Math.abs(0.5 - (i / numLines))
            const baseOpacity = isDark
              ? 0.15 + (0.5 - distFromCenter) * 0.7
              : (0.25 + (0.5 - distFromCenter) * 0.6) * 0.6

            return (
              <path
                key={`thread-${i}`}
                ref={el => { pathRefs.current[i] = el }}
                stroke="url(#wave-grad-interactive)"
                strokeWidth={isDark ? 0.8 : 0.8}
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