'use client'

import React, { useState } from 'react'
import { useMotionValueEvent, useScroll } from 'framer-motion'
import { useTheme } from '@/providers/Theme'
import LiquidEther from '@/components/custom/LiquidEther'

const LIQUID_COLORS = ['#5c1a1e', '#8c3a34', '#b3574a']

interface HeaderWrapperProps {
  children: React.ReactNode
}

export const HeaderWrapper: React.FC<HeaderWrapperProps> = ({ children }) => {
  const { theme } = useTheme()
  const isDark = theme === 'dark'

  // Transparent over the hero, solid as soon as content scrolls underneath.
  const [scrolled, setScrolled] = useState(false)
  const { scrollY } = useScroll()
  useMotionValueEvent(scrollY, 'change', (y) => setScrolled(y > 40))

  return (
    <div
      data-scrolled={scrolled}
      className="group/header fixed top-0 left-0 z-50 w-full lg:data-[scrolled=true]:h-[83px] lg:w-[calc(100%-var(--sidebar-width,0px))] transition-colors duration-300"
      style={{
        backgroundColor: !scrolled ? 'transparent' : isDark ? '#0b0b0f' : '#fff8f5',
        boxShadow: !scrolled
          ? 'none'
          : isDark
            ? '0px 1px 0px 0px rgba(255,255,255,0.1)'
            : '0px 1px 0px 0px #BFC6CC80',
      }}
    >
      {/* Liquid Ether animation, clipped to the header */}
      <div
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden transition-opacity duration-300"
        style={{ opacity: scrolled ? 1 : 0 }}
      >
        <LiquidEther
          colors={LIQUID_COLORS}
          mouseForce={10}
          cursorSize={80}
          isViscous
          viscous={28}
          iterationsViscous={24}
          iterationsPoisson={24}
          resolution={0.4}
          isBounce={false}
          autoDemo
          autoSpeed={0.25}
          autoIntensity={0.9}
          takeoverDuration={0.25}
          autoResumeDelay={2500}
          autoRampDuration={0.6}
          lightMode={!isDark}
          backgroundColor={isDark ? '#0b0b0f' : '#fff8f5'}
          style={{ width: '100%', height: '100%' }}
        />
      </div>

      <div className="relative z-10 h-full">{children}</div>
    </div>
  )
}
