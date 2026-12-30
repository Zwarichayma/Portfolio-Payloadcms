'use client'

import React, { useRef } from 'react'
import { motion, useScroll, useTransform, type Variants } from 'framer-motion'
import type { FormationBlock as FormationBlockType } from '@/payload-types'
import { Media } from '@/components/Media'
import { rowNumber, usePalette } from '@/components/custom/usePalette'
import { Particles } from '@/components/custom/Particles'
import { SectionBackdrop } from '@/components/custom/SectionBackdrop'
import { SectionHeading } from '@/components/custom/SectionHeading'
import { reveal3DVariants } from '@/components/custom/Reveal3D'

type Props = {
  disableInnerContainer?: boolean
} & FormationBlockType

/** Value stored by the admin for the default accent. */
const THEME_ACCENT = '#7c3aed'

const easeFluid = [0.16, 1, 0.3, 1] as const

const FormationBlockComponent: React.FC<Props> = ({
  title,
  codeLabel,
  subtitle,
  description,
  items,
  displayStyle,
  animationStyle = 'fadeIn',
  showParticles,
  backgroundImage,
  disableInnerContainer: _disableInnerContainer,
}) => {
  const { accent: themeAccent, ink, line, page, soft } = usePalette()
  const isList = displayStyle === 'list'
  const sectionRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start end', 'end start'] })
  const sectionY = useTransform(scrollYProgress, [0, 1], ['6%', '-6%'])

  const getCardVariants = (): Variants => {
    switch (animationStyle) {
      case 'slideUp':
        return {
          hidden: { y: 60, opacity: 0 },
          visible: { y: 0, opacity: 1, transition: { duration: 0.7, ease: easeFluid } },
        }
      case 'scale':
        return {
          hidden: { opacity: 0, scale: 0.85 },
          visible: { opacity: 1, scale: 1, transition: { duration: 0.6, ease: easeFluid } },
        }
      default:
        return reveal3DVariants
    }
  }

  const containerVariants: Variants = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.08, delayChildren: 0.15 } },
  }

  return (
    <div
      ref={sectionRef}
      className="relative py-[80px] md:py-[136px] overflow-hidden will-change-transform"
      style={{ backgroundColor: page }}
    >
      <SectionBackdrop />

      {showParticles && <Particles count={15} />}

      {backgroundImage && (
        <motion.div
          className="absolute inset-0 opacity-[0.04] dark:opacity-[0.03]"
          style={{ y: sectionY }}
        >
          <Media resource={backgroundImage} className="w-full h-full object-cover" />
        </motion.div>
      )}

      <div className="relative z-10 w-full mx-auto max-w-[1500px] px-[24px] lg:px-[48px]">
        <SectionHeading
          code={codeLabel}
          title={title}
          subtitle={subtitle}
          description={description}
        />

        <motion.div
          className={isList ? '' : 'grid gap-x-[40px] gap-y-[48px] md:grid-cols-2 lg:grid-cols-3'}
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-50px' }}
        >
          {(items || []).map((item, index) => {
            const accent = !item.accent || item.accent === THEME_ACCENT ? themeAccent : item.accent

            return (
              <motion.article
                key={item.id || index}
                variants={getCardVariants()}
                className={`grid min-w-0 gap-x-[32px] gap-y-[14px] break-words ${
                  isList
                    ? 'py-[32px] lg:grid-cols-[180px_1fr_auto] lg:items-baseline lg:py-[40px]'
                    : 'pt-[24px]'
                }`}
                style={{ borderTop: `1px solid ${line}` }}
              >
                <div className="flex items-center gap-[16px]">
                  <span
                    className={`font-display leading-[0.9] tracking-[-0.05em] ${
                      isList ? 'text-[56px] lg:text-[84px]' : 'text-[56px]'
                    }`}
                    style={{ color: accent }}
                  >
                    {rowNumber(index)}
                  </span>
                  {item.icon && (
                    <div className="h-[32px] w-[32px] overflow-hidden">
                      <Media resource={item.icon} className="h-full w-full object-contain" />
                    </div>
                  )}
                </div>
                <div className="min-w-0">
                  <h3
                    className={`font-display leading-[1.08] tracking-[-0.03em] ${
                      isList ? 'text-[30px] lg:text-[44px]' : 'text-[30px]'
                    }`}
                    style={{ color: ink }}
                  >
                    {item.title}
                  </h3>
                  {item.organization && (
                    <p className="mt-[8px] text-[16px]" style={{ color: soft }}>
                      {item.organization}
                    </p>
                  )}
                </div>
                {item.date && (
                  <p
                    className="text-sm"
                    style={{
                      color: soft,
                      fontFamily: 'var(--font-jetbrains-mono), monospace',
                    }}
                  >
                    {item.date}
                  </p>
                )}
              </motion.article>
            )
          })}
        </motion.div>
      </div>
    </div>
  )
}

export { FormationBlockComponent as FormationBlock }
