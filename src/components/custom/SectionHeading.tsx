'use client'

import React from 'react'
import { motion, type Variants } from 'framer-motion'
import { SectionLabel } from '@/components/custom/SectionLabel'
import { usePalette } from '@/components/custom/usePalette'
import { cn } from '@/utilities/ui'

interface SectionHeadingProps {
  className?: string
  code?: string | null
  description?: string | null
  subtitle?: string | null
  title?: string | null
}

const item: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] }, y: 0 },
}

/** Large title on the left, supporting text on the right. */
export const SectionHeading: React.FC<SectionHeadingProps> = ({
  className,
  code,
  description,
  subtitle,
  title,
}) => {
  const { ink, soft } = usePalette()

  if (!title && !subtitle && !description && !code) return null

  return (
    <motion.div
      className={cn(
        'mb-[48px] grid items-end gap-[24px] lg:mb-[72px] lg:grid-cols-[1.5fr_1fr] lg:gap-[72px]',
        className,
      )}
      initial="hidden"
      variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
      viewport={{ margin: '-50px', once: true }}
      whileInView="visible"
    >
      <div className="min-w-0">
        <SectionLabel code={code} />
        {title && (
          <motion.h2
            className="font-display text-balance break-words text-[44px] leading-[1] tracking-[-0.04em] md:text-[72px] lg:text-[88px]"
            style={{ color: ink }}
            variants={item}
          >
            {title}
          </motion.h2>
        )}
      </div>
      {(subtitle || description) && (
        <div className="min-w-0 break-words lg:pb-[10px]">
          {subtitle && (
            <motion.p
              className="font-display text-[22px] leading-snug tracking-[-0.01em]"
              style={{ color: ink }}
              variants={item}
            >
              {subtitle}
            </motion.p>
          )}
          {description && (
            <motion.p
              className="mt-[10px] max-w-[46ch] text-base leading-relaxed"
              style={{ color: soft }}
              variants={item}
            >
              {description}
            </motion.p>
          )}
        </div>
      )}
    </motion.div>
  )
}
