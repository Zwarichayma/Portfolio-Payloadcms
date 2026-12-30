'use client'

import React, { useRef } from 'react'
import { motion, useScroll, useTransform, type Variants } from 'framer-motion'
import type { DeveloperPortfolioBlock as DeveloperPortfolioBlockType } from '@/payload-types'
import { Media } from '@/components/Media'
import { useTheme } from '@/providers/Theme'
import { GlassScene } from '@/components/custom/GlassScene'
import { TiltCard } from '@/components/custom/TiltCard'
import { TypewriterText, ParticleBackground, SocialIcon } from './components'
import type { RibbonItem } from './components/ProjectRibbon'
import { PortraitHero } from './PortraitHero'

type Props = {
  disableInnerContainer?: boolean
} & DeveloperPortfolioBlockType

const easeOut = [0.16, 1, 0.3, 1] as const
const easeSmooth = [0.25, 0.46, 0.45, 0.94] as const

const MONO = 'var(--font-jetbrains-mono), monospace'

const toIdentifier = (value?: string | null): string => {
  if (!value) return ''
  const identifier = value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9\s$_]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word, index) =>
      index === 0
        ? word.charAt(0).toLowerCase() + word.slice(1)
        : word.charAt(0).toUpperCase() + word.slice(1),
    )
    .join('')
  if (!identifier) return ''
  return /^[0-9]/.test(identifier) ? `_${identifier}` : identifier
}

const GlassHero: React.FC<Props> = ({
  name,
  title,
  description,
  profileImage,
  backgroundImage,
  socialLinks,
  statusBadge,
  location,
  codeCard,
  stats,
  showStats,
  animationStyle,
  showParticles,
  disableInnerContainer: _disableInnerContainer,
}) => {
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const accent = isDark ? '#f0716f' : '#b3261e'
  const sectionRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  })

  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '30%'])
  const imageScale = useTransform(scrollYProgress, [0, 1], [1, 0.95])
  const imageOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0.6])

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.12,
        delayChildren: 0.3,
      },
    },
  }

  const itemVariants: Variants = {
    hidden: { y: 30, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.7, ease: easeSmooth },
    },
  }

  const imageVariants: Variants = {
    hidden: { scale: 0.85, opacity: 0, y: 30 },
    visible: {
      scale: 1,
      opacity: 1,
      y: 0,
      transition: { duration: 0.9, ease: easeOut },
    },
  }

  const getAnimationVariants = (): Variants => {
    if (animationStyle === 'glitch') {
      return {
        hidden: { opacity: 0 },
        visible: {
          opacity: 1,
          transition: {
            duration: 0.08,
            repeat: 4,
            repeatType: 'mirror' as const,
          },
        },
      }
    }
    return itemVariants
  }

  // Translucent enough to let the 3D shape show through, opaque enough to read the text.
  const glassSurface: React.CSSProperties = {
    backdropFilter: 'blur(14px)',
    background: isDark ? 'rgba(14,14,18,0.62)' : 'rgba(255,255,255,0.68)',
    WebkitBackdropFilter: 'blur(14px)',
  }

  const codeLines = codeCard?.lines || []
  const storedVariable = codeCard?.variableName?.trim()
  const codeVariable =
    (storedVariable && storedVariable !== 'developer' ? storedVariable : '') ||
    toIdentifier(title) ||
    'developer'

  return (
    <div
      ref={sectionRef}
      className="relative min-h-screen overflow-hidden will-change-transform flex items-center justify-center pt-40 pb-24 lg:pt-28 lg:pb-16"
      style={{ backgroundColor: isDark ? '#0b0b0f' : '#fff8f5' }}
    >
      <GlassScene />

      {showParticles && <ParticleBackground />}

      {backgroundImage && (
        <motion.div
          className="absolute inset-0 opacity-[0.07] dark:opacity-[0.04]"
          style={{ y: bgY }}
        >
          <Media resource={backgroundImage} className="w-full h-full object-cover" />
        </motion.div>
      )}

      {/* Grid lines */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(rgba(229,72,77,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(229,72,77,0.04) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      />

      <motion.div className="relative z-10 w-full max-w-6xl mx-auto px-6">
        <motion.div
          className="w-full"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
            <div className="text-center lg:text-left order-1 mt-28 lg:mt-0">
              {statusBadge && (
                <motion.div
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs mb-8"
                  style={{
                    background: 'rgba(200,32,43,0.1)',
                    border: '1px solid rgba(200,32,43,0.25)',
                    color: accent,
                    fontWeight: 500,
                  }}
                  variants={itemVariants}
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full animate-pulse"
                    style={{ background: '#c8202b' }}
                  />
                  {statusBadge}
                </motion.div>
              )}

              <motion.h1
                className="text-6xl md:text-7xl xl:text-8xl font-bold leading-[0.95] tracking-tighter mb-5 will-change-transform"
                style={{ color: isDark ? '#f5efe9' : '#2b0f0d' }}
                variants={getAnimationVariants()}
              >
                {animationStyle === 'typewriter' ? <TypewriterText text={name || ''} /> : name}
              </motion.h1>

              <motion.div
                className="flex items-center justify-center lg:justify-start gap-3 mb-6"
                variants={getAnimationVariants()}
              >
                <span className="font-semibold text-xl" style={{ color: accent }}>
                  {title}
                </span>
                {location && (
                  <>
                    <span
                      className="w-1 h-1 rounded-full"
                      style={{ background: 'rgba(240,113,111,0.4)' }}
                    />
                    <span
                      className="text-sm flex items-center gap-1"
                      style={{ color: isDark ? 'rgba(245,239,233,0.45)' : 'rgba(43,15,13,0.5)' }}
                    >
                      <svg
                        width="13"
                        height="13"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.8}
                          d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.8}
                          d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                      </svg>
                      {location}
                    </span>
                  </>
                )}
              </motion.div>

              <motion.p
                className="text-lg leading-relaxed mb-8 max-w-md mx-auto lg:mx-0 will-change-transform"
                style={{ color: isDark ? 'rgba(245,239,233,0.75)' : 'rgba(43,15,13,0.75)' }}
                variants={getAnimationVariants()}
              >
                {description}
              </motion.p>

              {socialLinks && socialLinks.length > 0 && (
                <motion.div
                  className="flex justify-center lg:justify-start gap-5"
                  variants={getAnimationVariants()}
                >
                  {socialLinks.map((link, index) => (
                    <SocialIcon key={index} platform={link.platform || ''} url={link.url || ''} />
                  ))}
                </motion.div>
              )}
            </div>

            <div className="order-2 flex flex-col gap-4">
              {/* Code card */}
              <motion.div className="w-full" variants={imageVariants}>
                <TiltCard surfaceStyle={glassSurface}>
                  <div
                    className="flex items-center gap-2 rounded-t-2xl border-b px-4 py-3"
                    style={{
                      borderColor: 'rgba(229,72,77,0.12)',
                      background: 'rgba(200,32,43,0.06)',
                    }}
                  >
                    <span className="w-3 h-3 rounded-full" style={{ background: '#ff5f57' }} />
                    <span className="w-3 h-3 rounded-full" style={{ background: '#febc2e' }} />
                    <span className="w-3 h-3 rounded-full" style={{ background: '#28c840' }} />
                    <span className="ml-3 text-xs" style={{ color: accent, fontFamily: MONO }}>
                      {codeCard?.title || 'profile.ts'}
                    </span>
                  </div>
                  <div
                    className="p-6"
                    style={{ fontFamily: MONO, fontSize: '0.8rem', lineHeight: 1.8 }}
                  >
                    <div style={{ color: isDark ? '#e5484d' : '#b3261e' }}>
                      const <span style={{ color: accent }}>{codeVariable}</span> = {'{'}
                    </div>
                    {codeLines.map((line, index) => (
                      <div key={index} className="ml-4">
                        <span style={{ color: isDark ? '#f5b5ae' : '#8f1d18' }}>{line.key}</span>
                        <span
                          style={{ color: isDark ? 'rgba(245,239,233,0.4)' : 'rgba(43,15,13,0.4)' }}
                        >
                          :{' '}
                        </span>
                        <span style={{ color: line.color || '#34d399' }}>{line.value}</span>
                        <span
                          style={{ color: isDark ? 'rgba(245,239,233,0.3)' : 'rgba(43,15,13,0.3)' }}
                        >
                          ,
                        </span>
                      </div>
                    ))}
                    <div style={{ color: isDark ? '#e5484d' : '#b3261e' }}>{'}'}</div>
                    {codeCard?.footerText && (
                      <div className="mt-3 flex items-center gap-1" style={{ color: accent }}>
                        <span className="animate-pulse" style={{ color: '#c8202b' }}>
                          ▋
                        </span>
                        <span>{codeCard.footerText}</span>
                      </div>
                    )}
                  </div>
                </TiltCard>
              </motion.div>

              {/* Profile image (optional, replaces code card) */}
              {!codeCard?.title && profileImage && (
                <motion.div
                  className="flex justify-center will-change-transform"
                  variants={imageVariants}
                  style={{ scale: imageScale, opacity: imageOpacity }}
                >
                  <div className="relative">
                    <div
                      className="absolute -inset-4 rounded-[2rem] opacity-30 blur-xl"
                      style={{ background: 'linear-gradient(135deg, #c8202b, #f0716f)' }}
                    />
                    <div
                      className="relative w-64 h-64 md:w-72 md:h-72 rounded-2xl overflow-hidden"
                      style={{
                        boxShadow:
                          '0 0 0 1px rgba(229,72,77,0.25), 0 20px 60px -12px rgba(200,32,43,0.35)',
                      }}
                    >
                      <Media resource={profileImage} className="w-full h-full object-cover" />
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Stats row */}
              {showStats && stats && stats.length > 0 && (
                <motion.div
                  className="grid grid-cols-3 gap-3"
                  variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
                >
                  {stats.map((stat, index) => (
                    <motion.div key={index} variants={imageVariants}>
                      <TiltCard contentClassName="p-4 text-center" surfaceStyle={glassSurface}>
                        <div
                          className="text-2xl font-bold mb-0.5"
                          style={{ color: isDark ? '#f5b5ae' : '#b3261e' }}
                        >
                          {stat.value}
                        </div>
                        <div
                          className="text-xs"
                          style={{
                            color: isDark ? 'rgba(245,239,233,0.75)' : 'rgba(43,15,13,0.75)',
                            lineHeight: 1.3,
                          }}
                        >
                          {stat.label}
                        </div>
                      </TiltCard>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </div>
          </div>
        </motion.div>
      </motion.div>

      <motion.div
        className="absolute bottom-0 left-0 w-full h-32 pointer-events-none"
        style={{
          background: `linear-gradient(to top, ${isDark ? '#0b0b0f' : '#fff8f5'}, transparent)`,
        }}
      />

      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {['</>', '{}', '[]', '()', ';;', '&&'].map((symbol, index) => {
          const xStart = 10 + index * 15
          const yBase = 15 + (index % 3) * 30
          return (
            <motion.div
              key={index}
              className="absolute font-mono select-none will-change-transform"
              style={{
                color: isDark ? 'rgba(200,32,43,0.08)' : 'rgba(200,32,43,0.06)',
                fontSize: 20,
                left: `${xStart}%`,
                top: `${yBase}%`,
              }}
              animate={{
                y: [0, -16, 0, 12, 0],
                x: [0, 8, -4, 6, 0],
                opacity: [0.06, 0.18, 0.1, 0.15, 0.06],
                scale: [1, 1.05, 0.98, 1.02, 1],
              }}
              transition={{
                duration: 7 + index * 0.8,
                repeat: Infinity,
                delay: index * 0.6,
                ease: 'easeInOut',
              }}
            >
              {symbol}
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}

export const DeveloperPortfolioBlock: React.FC<{ projects?: RibbonItem[] } & Props> = ({
  projects,
  ...block
}) =>
  block.variant === 'glass' ? (
    <GlassHero {...block} />
  ) : (
    <PortraitHero {...block} projects={projects} />
  )
