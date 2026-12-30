import type { Metadata } from 'next'

import { cn } from '@/utilities/ui'
import { GeistMono } from 'geist/font/mono'
import { GeistSans } from 'geist/font/sans'
import { JetBrains_Mono, Newsreader } from 'next/font/google'
import React from 'react'

import { Providers } from '@/providers'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { InitTheme } from '@/providers/Theme/InitTheme'
import { defaultTheme, themeCookieKey, themeIsValid } from '@/providers/Theme/ThemeSelector/types'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { cookies, draftMode } from 'next/headers'

import './globals.css'
import { getServerSideURL } from '@/utilities/getURL'

const jetBrainsMono = JetBrains_Mono({
  display: 'swap',
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
})

const newsreader = Newsreader({
  display: 'swap',
  subsets: ['latin'],
  variable: '--font-newsreader',
})

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  await draftMode()
  const cookieStore = await cookies()
  const cookieTheme = cookieStore.get(themeCookieKey)?.value
  const initialTheme = themeIsValid(cookieTheme) ? cookieTheme : defaultTheme

  return (
    <html
      className={cn(
        GeistSans.variable,
        GeistMono.variable,
        jetBrainsMono.variable,
        newsreader.variable,
      )}
      data-theme={initialTheme}
      lang="en"
      suppressHydrationWarning
    >
      <head>
        <InitTheme />
        <link href="/favicon.ico" rel="icon" sizes="32x32" />
        <link href="/favicon.svg" rel="icon" type="image/svg+xml" />
      </head>
      <body>
        <Providers initialTheme={initialTheme}>
          {children}

          {/* Floating dark mode toggle (sticky bottom) */}
          <div className="fixed bottom-6 right-6 z-[60]">
            <ThemeToggle />
          </div>
        </Providers>
      </body>
    </html>
  )
}

export const metadata: Metadata = {
  metadataBase: new URL(getServerSideURL()),
  openGraph: mergeOpenGraph(),
  twitter: {
    card: 'summary_large_image',
    creator: '@payloadcms',
  },
}
