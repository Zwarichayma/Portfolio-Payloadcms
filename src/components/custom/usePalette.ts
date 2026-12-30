'use client'

import { useTheme } from '@/providers/Theme'

/** Editorial colours shared by the header and the sections. */
export const usePalette = () => {
  const { theme } = useTheme()
  const isDark = theme === 'dark'

  return {
    accent: isDark ? '#f0716f' : '#b3261e',
    ink: isDark ? '#ffffff' : '#2b0f0d',
    isDark,
    line: isDark ? 'rgba(255,255,255,0.14)' : 'rgba(43,15,13,0.16)',
    page: isDark ? '#0b0b0f' : '#fff8f5',
    soft: isDark ? 'rgba(245,239,233,0.7)' : '#7a5850',
  }
}

/** "01.", "02."… */
export const rowNumber = (index: number) => `${String(index + 1).padStart(2, '0')}.`
