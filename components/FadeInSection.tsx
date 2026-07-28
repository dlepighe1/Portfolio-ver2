import React from 'react'
import { useReveal } from '../hooks/useReveal'
import type { FadeInSectionProps } from '../types'

/**
 * Scroll reveal wrapper. Kept as a named export for the existing call sites,
 * but the implementation is now a CSS transition driven by a shared
 * IntersectionObserver rather than framer-motion — see hooks/useReveal.ts for
 * why (no per-frame main-thread work, and no leftover composited layers).
 */
export default function FadeInSection({ children, className = '', delay = 0 }: FadeInSectionProps) {
    const ref = useReveal<HTMLDivElement>({ delay: Math.round(delay * 1000) })

    // `.reveal-lift` (travel, no fade) rather than `.reveal`, because this is a
    // generic wrapper and most of what it wraps turns out to be a glass card.
    // Fading a wrapper makes it the backdrop root for every backdrop-filter
    // inside it, so the card samples the wrapper's transparent surface instead
    // of the page. A component that carries its own glass should apply
    // `.reveal` to that surface directly instead of wrapping it in this.
    return (
        <div ref={ref} className={`reveal-lift ${className}`.trim()}>
            {children}
        </div>
    )
}
