export const locales = ['en', 'fr', 'ar'] as const

export type Locale = (typeof locales)[number]

export const defaultLocale: Locale = 'en'

export const localeCookieKey = 'portfolio-locale'

export const isLocale = (value: unknown): value is Locale => locales.includes(value as Locale)

export const getDirection = (locale: Locale): 'ltr' | 'rtl' => (locale === 'ar' ? 'rtl' : 'ltr')

/** Tags used to format dates. */
export const dateLocales: Record<Locale, string> = { ar: 'ar-TN', en: 'en-US', fr: 'fr-FR' }
