'use client'

import React, { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import type { StatsBlock as StatsBlockType } from '@/payload-types'
import { Media } from '@/components/Media'
import { usePalette } from '@/components/custom/usePalette'
import { Particles } from '@/components/custom/Particles'
import { SectionBackdrop } from '@/components/custom/SectionBackdrop'
import { SectionHeading } from '@/components/custom/SectionHeading'
import { reveal3DVariants } from '@/components/custom/Reveal3D'

type Props = {
  disableInnerContainer?: boolean
} & StatsBlockType

const StatsBlockComponent: React.FC<Props> = ({
  title,
  codeLabel,
  subtitle,
  stats,
  columns,
  showParticles,
  backgroundImage,
  disableInnerContainer: _disableInnerContainer,
}) => {
  const { accent, line, page, soft } = usePalette()
  const sectionRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start end', 'end start'] })
  const sectionY = useTransform(scrollYProgress, [0, 1], ['6%', '-6%'])

  const getColumns = () => {
    switch (columns) {
      case '4':
        return 'grid-cols-2 md:grid-cols-4'
      case '6':
        return 'grid-cols-2 md:grid-cols-3 lg:grid-cols-6'
      default:
        return 'grid-cols-1 sm:grid-cols-3'
    }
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
        <SectionHeading code={codeLabel} title={title} subtitle={subtitle} />

        <motion.div
          className={`grid ${getColumns()} gap-x-[40px] gap-y-[40px]`}
          variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-50px' }}
        >
          {(stats || []).map((stat, index) => (
            <motion.div
              key={stat.id || index}
              variants={reveal3DVariants}
              className="min-w-0 break-words pt-[20px]"
              style={{ borderTop: `1px solid ${line}` }}
            >
              <div
                className={`font-display leading-[0.95] tracking-[-0.055em] ${
                  columns === '6'
                    ? 'text-[52px] lg:text-[64px]'
                    : 'text-[64px] md:text-[80px] lg:text-[128px]'
                }`}
                style={{ color: accent }}
              >
                {stat.value}
              </div>
              <div className="mt-[14px] text-[16px]" style={{ color: soft }}>
                {stat.label}
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </div>
  )
}

export { StatsBlockComponent as StatsBlock }
