'use client'

import React from 'react'
import { useTheme } from '@/providers/Theme'
import { SocialIcon } from '@/blocks/DeveloperPortfolio/components'
import type { SimpleFooterBlock as SimpleFooterBlockType } from '@/payload-types'

type Props = {
  disableInnerContainer?: boolean
} & SimpleFooterBlockType

const SimpleFooterBlockComponent: React.FC<Props> = ({
  title,
  tagline,
  socialLinks,
  links,
  copyright,
}) => {
  const { theme } = useTheme()
  const isDark = theme === 'dark'

  const hasExtra = Boolean(
    title || tagline || (socialLinks && socialLinks.length > 0) || (links && links.length > 0),
  )

  return (
    <footer
      className="py-8"
      style={{
        borderTop: '1px solid rgba(229,72,77,0.1)',
        backgroundColor: isDark ? '#0b0b0f' : '#fff8f5',
      }}
    >
      <div className="mx-auto max-w-[1500px] px-[24px] text-center lg:px-[48px]">
        {hasExtra && (
          <div className="mb-6">
            {title && (
              <p
                className="font-display mb-[8px] text-[40px] leading-none tracking-[-0.03em]"
                style={{ color: isDark ? '#f5b5ae' : '#5c3a34' }}
              >
                {title}
              </p>
            )}

            {tagline && (
              <p
                className="mb-4 text-xs"
                style={{ color: isDark ? 'rgba(245,239,233,0.45)' : '#7a5850' }}
              >
                {tagline}
              </p>
            )}

            {socialLinks && socialLinks.length > 0 && (
              <div className="mb-4 flex items-center justify-center gap-5">
                {socialLinks.map((link, index) => (
                  <SocialIcon key={index} platform={link.platform || ''} url={link.url || ''} />
                ))}
              </div>
            )}

            {links && links.length > 0 && (
              <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2">
                {links.map((link, index) => (
                  <a
                    key={index}
                    href={link.url || '#'}
                    className="text-xs transition-colors duration-300 hover:text-[#f0716f]"
                    style={{ color: isDark ? '#f5b5ae' : '#5c3a34' }}
                  >
                    {link.label}
                  </a>
                ))}
              </nav>
            )}
          </div>
        )}

        {copyright && (
          <p
            className="text-xs"
            style={{
              color: isDark ? 'rgba(245,239,233,0.55)' : '#7a5850',
              fontFamily: 'var(--font-jetbrains-mono), monospace',
            }}
          >
            {copyright}
          </p>
        )}
      </div>
    </footer>
  )
}

export { SimpleFooterBlockComponent as SimpleFooterBlock }
