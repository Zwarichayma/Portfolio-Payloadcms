import { defaultLocale, type Locale } from '@/i18n/config'
import type { Header as HeaderType } from '@/payload-types'
import { getPayload } from 'payload'

// Server-side function to fetch global header data
export const getGlobalHeader = async (locale: Locale): Promise<HeaderType | null> => {
  try {
    const { default: config } = await import('@/payload.config')
    const payload = await getPayload({ config })

    const globalData = await payload.findGlobal({
      slug: 'header',
      fallbackLocale: defaultLocale,
      locale,
    })

    return globalData as HeaderType
  } catch (error) {
    console.error('Error fetching global header:', error)
    return null
  }
}
