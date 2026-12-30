'use client'

import React from 'react'
import { usePalette } from '@/components/custom/usePalette'

/** Quiet section background: a hairline separator and a faint warm light in one corner. */
export const SectionBackdrop: React.FC = () => {
  const { isDark, line } = usePalette()

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        className="absolute inset-x-[24px] top-0 h-px lg:inset-x-[48px]"
        style={{ background: line }}
      />
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(ellipse 45% 50% at 100% 50%, ${
            isDark ? 'rgba(200,32,43,0.07)' : 'rgba(245,195,180,0.35)'
          }, transparent)`,
        }}
      />
    </div>
  )
}
