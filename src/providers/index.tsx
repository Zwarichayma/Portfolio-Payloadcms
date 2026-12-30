'use client'

import { MotionConfig } from 'framer-motion'
import React from 'react'

import type { Theme } from './Theme/ThemeSelector/types'

import type { Locale } from '@/i18n/config'

import { LocaleProvider } from './Locale'
import { HeaderThemeProvider } from './HeaderTheme'
import { ThemeProvider } from './Theme'

export const Providers: React.FC<{
  children: React.ReactNode
  initialTheme?: Theme
  locale: Locale
}> = ({ children, initialTheme, locale }) => {
  return (
    <ThemeProvider initialTheme={initialTheme}>
      {/* Movement animations are skipped for visitors who ask their system for reduced motion */}
      <MotionConfig reducedMotion="user">
        <HeaderThemeProvider>
          <LocaleProvider locale={locale}>{children}</LocaleProvider>
        </HeaderThemeProvider>
      </MotionConfig>
    </ThemeProvider>
  )
}
