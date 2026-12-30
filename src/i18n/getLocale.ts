import { cookies } from 'next/headers'

import { defaultLocale, isLocale, localeCookieKey, type Locale } from './config'

/** Language chosen by the visitor. Server only. */
export const getLocale = async (): Promise<Locale> => {
  const value = (await cookies()).get(localeCookieKey)?.value
  return isLocale(value) ? value : defaultLocale
}
