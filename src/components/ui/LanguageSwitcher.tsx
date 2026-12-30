'use client'

import React from 'react'

import { usePalette } from '@/components/custom/usePalette'
import { locales, type Locale } from '@/i18n/config'
import { useLocale, useSetLocale } from '@/providers/Locale'

const LABELS: Record<Locale, { name: string; short: string }> = {
  ar: { name: 'العربية', short: 'ع' },
  en: { name: 'English', short: 'EN' },
  fr: { name: 'Français', short: 'FR' },
}

export const LanguageSwitcher: React.FC = () => {
  const { accent, ink, soft } = usePalette()
  const { locale, t } = useLocale()
  const { isPending, setLocale } = useSetLocale()

  return (
    <div
      aria-label={t.language}
      className="flex items-center gap-[4px] transition-opacity duration-200"
      dir="ltr"
      role="group"
      style={{ opacity: isPending ? 0.5 : 1 }}
    >
      {locales.map((code) => (
        <button
          key={code}
          type="button"
          aria-label={LABELS[code].name}
          aria-pressed={code === locale}
          disabled={isPending}
          lang={code}
          onClick={() => code !== locale && setLocale(code)}
          className="font-display min-h-[28px] min-w-[28px] cursor-pointer px-[4px] text-[16px] transition-colors duration-200"
          style={{
            borderBottom: `1px solid ${code === locale ? accent : 'transparent'}`,
            color: code === locale ? ink : soft,
          }}
        >
          {LABELS[code].short}
        </button>
      ))}
    </div>
  )
}
