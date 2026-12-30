'use client'

import dynamic from 'next/dynamic'

/** Hero background. Three.js is only downloaded in the browser, after the page is readable. */
export const GlassScene = dynamic(() => import('./GlassCanvas'), { ssr: false })
