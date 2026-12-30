'use client'

import React from 'react'
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion'
import { useTheme } from '@/providers/Theme'
import { cn } from '@/utilities/ui'

interface TiltCardProps {
  children: React.ReactNode
  /** Classes for the outer box (size, grid placement). */
  className?: string
  /** Classes for the content layer (padding, flex...). */
  contentClassName?: string
  /** Colour of the light that follows the cursor. */
  glow?: string
  /** Maximum tilt, in degrees. */
  max?: number
  /** Overrides for the background layer (border, background...). */
  surfaceStyle?: React.CSSProperties
}

const SPRING = { damping: 22, mass: 0.6, stiffness: 180 }

/**
 * Card that leans towards the mouse.
 *
 * `overflow: hidden` and `backdrop-filter` flatten 3D children, so they must stay on the
 * background layer and never be added to the tilting element itself.
 */
export const TiltCard: React.FC<TiltCardProps> = ({
  children,
  className,
  contentClassName,
  glow = '#f0716f',
  max = 9,
  surfaceStyle,
}) => {
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const reducedMotion = useReducedMotion()

  // Cursor position inside the card, from 0 to 1.
  const x = useMotionValue(0.5)
  const y = useMotionValue(0.5)
  const hover = useMotionValue(0)

  const rotateX = useSpring(useTransform(y, [0, 1], [max, -max]), SPRING)
  const rotateY = useSpring(useTransform(x, [0, 1], [-max, max]), SPRING)
  const lift = useSpring(hover, SPRING)
  const z = useTransform(lift, [0, 1], [0, 28])

  const glowX = useTransform(x, (v) => `${v * 100}%`)
  const glowY = useTransform(y, (v) => `${v * 100}%`)
  const glare = useMotionTemplate`radial-gradient(420px circle at ${glowX} ${glowY}, ${glow}38, transparent 65%)`

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || event.pointerType !== 'mouse') return
    const rect = event.currentTarget.getBoundingClientRect()
    x.set((event.clientX - rect.left) / rect.width)
    y.set((event.clientY - rect.top) / rect.height)
    hover.set(1)
  }

  const onPointerLeave = () => {
    x.set(0.5)
    y.set(0.5)
    hover.set(0)
  }

  return (
    <div
      className={cn('h-full w-full', className)}
      onPointerLeave={onPointerLeave}
      onPointerMove={onPointerMove}
      style={{ perspective: 1000 }}
    >
      <motion.div
        className="relative h-full rounded-2xl"
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
          style={{
            background: isDark
              ? 'linear-gradient(145deg, rgba(34,32,38,0.82), rgba(14,14,18,0.88))'
              : 'linear-gradient(145deg, rgba(255,255,255,0.96), rgba(255,240,234,0.9))',
            border: `1px solid ${isDark ? 'rgba(240,113,111,0.2)' : 'rgba(229,72,77,0.2)'}`,
            boxShadow: isDark
              ? '0 24px 48px -24px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.08)'
              : '0 24px 48px -28px rgba(120,30,20,0.35), inset 0 1px 0 #ffffff',
            ...surfaceStyle,
          }}
        >
          <motion.div className="absolute inset-0" style={{ background: glare, opacity: lift }} />
        </div>
        <motion.div
          className={cn('relative h-full', contentClassName)}
          style={{ transformStyle: 'preserve-3d', z }}
        >
          {children}
        </motion.div>
      </motion.div>
    </div>
  )
}
