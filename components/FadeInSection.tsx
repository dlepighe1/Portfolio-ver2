import React, { useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { useReducedMotionSafe } from '../hooks/useReducedMotionSafe'
import type { FadeInSectionProps } from '../types'

export default function FadeInSection({ children, className = '', delay = 0 }: FadeInSectionProps) {
    const ref = useRef<HTMLDivElement>(null)
    const isInView = useInView(ref, { once: true, margin: '-80px' })
    const reduce = useReducedMotionSafe()

    return (
        <motion.div
            ref={ref}
            className={className}
            initial={reduce ? { opacity: 1 } : { opacity: 0, y: 24 }}
            animate={isInView ? { opacity: 1, y: 0 } : reduce ? { opacity: 1 } : { opacity: 0, y: 24 }}
            transition={reduce ? { duration: 0 } : { duration: 0.5, ease: 'easeOut', delay }}
        >
            {children}
        </motion.div>
    )
}
