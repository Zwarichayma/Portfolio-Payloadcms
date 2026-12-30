'use client'

import React from 'react'
import { MapPin } from 'lucide-react'
import { useLocale } from '@/providers/Locale'
import { usePalette } from '@/components/custom/usePalette'

/** Name shown in place of the logo; goes back to the top of the page. */
export const HeaderName: React.FC<{ name: string }> = ({ name }) => {
  const { accent, ink } = usePalette()

  return (
    <a
      dir="auto"
      href="#"
      className="font-display truncate text-[26px] leading-none tracking-[-0.03em] lg:text-[32px]"
      style={{ color: ink }}
    >
      {name}
      <span style={{ color: accent }}>.</span>
    </a>
  )
}

interface HeaderIntroProps {
  location?: string | null
  status?: string | null
}

/** Status and location, separated by a thin line. Always takes the middle column. */
export const HeaderIntro: React.FC<HeaderIntroProps> = ({ location, status }) => {
  const { accent, ink, line, soft } = usePalette()
  const { t } = useLocale()

  return (
    <div
      className="font-display hidden items-stretch text-[17px] leading-[1.35] lg:flex lg:group-data-[scrolled=true]/header:hidden 2xl:group-data-[scrolled=true]/header:flex"
      style={{ color: ink }}
    >
      {status && (
        <p className="flex gap-[12px]">
          <span
            className="mt-[8px] h-[8px] w-[8px] shrink-0 rounded-full"
            style={{ background: accent, boxShadow: `0 0 0 4px ${accent}33` }}
          />
          <span>
            <span className="block" style={{ color: soft }}>
              {t.currently}
            </span>
            {status}
          </span>
        </p>
      )}
      {status && location && <span className="mx-[28px] w-px" style={{ background: line }} />}
      {location && (
        <p className="flex gap-[10px]">
          <MapPin className="mt-[4px] shrink-0" size={16} style={{ color: accent }} />
          <span>
            <span className="block" style={{ color: soft }}>
              {t.livesIn}
            </span>
            {location}
          </span>
        </p>
      )}
    </div>
  )
}
