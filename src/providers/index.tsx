'use client'

import { MotionConfig } from 'framer-motion'
import React from 'react'

import type { Theme } from './Theme/ThemeSelector/types'

import { HeaderThemeProvider } from './HeaderTheme'
import { ThemeProvider } from './Theme'

export const Providers: React.FC<{
  children: React.ReactNode
  initialTheme?: Theme
}> = ({ children, initialTheme }) => {
  return (
    <ThemeProvider initialTheme={initialTheme}>
      {/* Movement animations are skipped for visitors who ask their system for reduced motion */}
      <MotionConfig reducedMotion="user">
        <HeaderThemeProvider>{children}</HeaderThemeProvider>
      </MotionConfig>
    </ThemeProvider>
  )
}
