'use client'

import React, { useRef } from 'react'
import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion'
import { ArrowRight, MapPin } from 'lucide-react'
import { Mrs_Saint_Delafield } from 'next/font/google'
import Image from 'next/image'
import { Media } from '@/components/Media'
import { useLocale } from '@/providers/Locale'
import { useTheme } from '@/providers/Theme'
import type { DeveloperPortfolioBlock } from '@/payload-types'
import { SocialIcon } from './components'
import { ProjectRibbon, type RibbonItem } from './components/ProjectRibbon'

const signature = Mrs_Saint_Delafield({ display: 'swap', subsets: ['latin'], weight: '400' })

const DEFAULT_PORTRAIT = '/portrait-main.webp'
const PORTRAIT_SIZES = '(max-width: 1023px) 120vw, 900px'
const PORTRAIT_CLASS = 'object-contain object-bottom'
const SPRING = { damping: 30, stiffness: 90 }

type Props = {
  projects?: RibbonItem[]
  /** The header already shows status and location on large screens. */
  statusInHeader?: boolean
} & DeveloperPortfolioBlock

export const PortraitHero: React.FC<Props> = ({
  name,
  title,
  description,
  profileImage,
  showcaseImages,
  projects,
  statusBadge,
  statusInHeader,
  location,
  ctaLabel,
  ctaUrl,
  socialLinks,
}) => {
  const { theme } = useTheme()
  const { t } = useLocale()
  const isDark = theme === 'dark'
  const sectionRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  })
  const portraitY = useTransform(scrollYProgress, [0, 1], ['0%', '12%'])
  const ribbonY = useTransform(scrollYProgress, [0, 1], ['0%', '-60%'])

  // The portrait and the ribbon drift in opposite directions to add depth.
  const pointer = useMotionValue(0)
  const portraitX = useSpring(useTransform(pointer, [-1, 1], [-14, 14]), SPRING)
  const ribbonX = useSpring(useTransform(pointer, [-1, 1], [26, -26]), SPRING)

  const page = isDark ? '#0b0b0f' : '#fff8f5'
  const ink = isDark ? '#ffffff' : '#2b0f0d'
  const soft = isDark ? 'rgba(255,255,255,0.72)' : 'rgba(43,15,13,0.75)'
  const red = isDark ? '#e5484d' : '#b3261e'

  const uploaded = (showcaseImages || []).map((image) => ({ image }))
  const items = uploaded.length > 0 ? uploaded : projects || []

  return (
    <section
      ref={sectionRef}
      className="relative h-[100svh] max-h-[1100px] min-h-[680px] overflow-hidden"
      onPointerMove={(event) => {
        if (event.pointerType === 'mouse') pointer.set((event.clientX / window.innerWidth) * 2 - 1)
      }}
      style={{
        background: isDark
          ? `linear-gradient(180deg, #08080d 0%, #0b0b12 70%, ${page} 100%)`
          : `linear-gradient(180deg, #f5c3b4 0%, #fadcd2 55%, ${page} 100%)`,
        color: ink,
      }}
    >
      <motion.div
        className="absolute inset-x-0 top-[21%] h-[26%]"
        style={{ x: ribbonX, y: ribbonY }}
      >
        <ProjectRibbon items={items} />
      </motion.div>

      {(statusBadge || location) && (
        <div
          className={`font-display hero-rise absolute inset-x-0 top-[96px] z-20 flex flex-wrap items-center justify-center gap-x-6 gap-y-1 px-6 text-sm md:text-base ${statusInHeader ? 'lg:hidden' : ''}`}
          style={{ animationDelay: '0.3s', color: soft }}
        >
          {statusBadge && (
            <span className="flex items-center gap-2.5">
              <span className="h-2 w-2 rounded-full" style={{ background: red }} />
              {statusBadge}
            </span>
          )}
          {location && (
            <span className="flex items-center gap-2">
              <MapPin size={15} style={{ color: red }} />
              {location}
            </span>
          )}
        </div>
      )}

      {/* Portrait: outer layer follows scroll and mouse, inner layer plays the entrance */}
      <div className="absolute inset-x-0 bottom-[37%] z-10 flex h-[48%] justify-center lg:bottom-0 lg:h-[78%]">
        <motion.div
          className="h-full w-[130vw] max-w-[1000px] shrink-0"
          style={{ x: portraitX, y: portraitY }}
        >
          <div className="hero-rise relative h-full w-full">
            {profileImage && typeof profileImage === 'object' ? (
              <Media
                resource={profileImage}
                htmlElement={null}
                fill
                imgClassName={PORTRAIT_CLASS}
                priority
                size={PORTRAIT_SIZES}
              />
            ) : (
              <Image
                src={DEFAULT_PORTRAIT}
                alt={name}
                className={PORTRAIT_CLASS}
                fill
                priority
                sizes={PORTRAIT_SIZES}
              />
            )}
          </div>
        </motion.div>
      </div>

      {/* Fades the portrait into the next section */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 hidden h-[14%] lg:block"
        style={{ background: `linear-gradient(to top, ${page} 48%, transparent)` }}
      />

      {/* On small screens the text sits on the page color, whatever its height */}
      <div
        className="absolute inset-x-0 bottom-0 z-20 mx-auto flex max-w-[1500px] flex-col gap-5 px-[24px] pb-[84px] max-lg:max-w-none max-lg:bg-[linear-gradient(to_bottom,transparent,var(--hero-page)_84px)] max-lg:pt-[92px] lg:flex-row lg:items-end lg:justify-between lg:px-[48px]"
        style={{ '--hero-page': page } as React.CSSProperties}
      >
        <div className="hero-rise lg:max-w-[30%]" style={{ animationDelay: '0.45s' }}>
          <p
            className="mb-3 text-xs uppercase tracking-[0.2em]"
            style={{ color: soft, fontFamily: 'var(--font-jetbrains-mono), monospace' }}
          >
            {t.greeting} {name}
          </p>
          {title && (
            <h1
              className={`font-display mb-6 text-balance break-words text-4xl leading-[1.02] tracking-[-0.035em] md:text-5xl xl:text-6xl`}
            >
              {title}
            </h1>
          )}
          <a
            href={ctaUrl || '#contactForm'}
            className={`font-display group inline-flex items-center gap-4 rounded-full pe-6 text-lg transition-transform duration-300 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4`}
            style={{
              background: isDark ? '#ffffff' : red,
              color: isDark ? '#111111' : '#ffffff',
              outlineColor: red,
            }}
          >
            <span
              className="flex h-12 w-12 items-center justify-center rounded-full transition-transform duration-300 group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1"
              style={{
                background: isDark ? '#111111' : '#2b0f0d',
                border: `1px solid ${isDark ? '#ffffff' : 'transparent'}`,
                color: '#ffffff',
              }}
            >
              <ArrowRight size={18} />
            </span>
            {ctaLabel || t.beginProject}
          </a>
        </div>

        <div className="hero-rise lg:max-w-[22%]" style={{ animationDelay: '0.6s' }}>
          {description && (
            <p
              className={`font-display line-clamp-3 text-lg leading-snug tracking-tight lg:line-clamp-6 lg:text-xl`}
            >
              &ldquo;{description}&rdquo;
            </p>
          )}
          <div className="mt-2 flex items-center justify-between gap-6 lg:flex-col lg:items-start lg:gap-4">
            <p
              aria-hidden="true"
              className={`${signature.className} whitespace-nowrap px-1 text-4xl leading-none lg:text-5xl`}
            >
              {name}
            </p>
            {socialLinks && socialLinks.length > 0 && (
              <div className="flex gap-5">
                {socialLinks.map((link, index) => (
                  <SocialIcon key={index} platform={link.platform || ''} url={link.url || ''} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
