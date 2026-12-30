'use client'

import React, { createContext, use, useState } from 'react'

import { defaultLocale, localeCookieKey, type Locale } from '@/i18n/config'
import { dictionaries } from '@/i18n/dictionary'

const LocaleContext = createContext<Locale>(defaultLocale)

export const LocaleProvider: React.FC<{ children: React.ReactNode; locale: Locale }> = ({
  children,
  locale,
}) => <LocaleContext value={locale}>{children}</LocaleContext>

export const useLocale = () => {
  const locale = use(LocaleContext)
  return { locale, t: dictionaries[locale] }
}

/** Remembers the language for a year, then reloads: the whole page, direction included, changes. */
export const useSetLocale = () => {
  const [isPending, setIsPending] = useState(false)

  const setLocale = (locale: Locale) => {
    document.cookie = `${localeCookieKey}=${locale}; path=/; max-age=31536000; samesite=lax`
    setIsPending(true)
    window.location.reload()
  }

  return { isPending, setLocale }
}
