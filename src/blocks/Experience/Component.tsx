'use client'

import React, { useId, useRef, useState } from 'react'
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion'
import { Building2, MapPin, Plus } from 'lucide-react'
import type { ExperienceBlock as ExperienceBlockType } from '@/payload-types'
import { Media } from '@/components/Media'
import { useLocale } from '@/providers/Locale'
import { dateLocales } from '@/i18n/config'
import { rowNumber, usePalette } from '@/components/custom/usePalette'
import { Particles } from '@/components/custom/Particles'
import { SectionBackdrop } from '@/components/custom/SectionBackdrop'
import { Reveal3D } from '@/components/custom/Reveal3D'
import { SectionHeading } from '@/components/custom/SectionHeading'

type Props = {
  disableInnerContainer?: boolean
} & ExperienceBlockType

type Experience = NonNullable<ExperienceBlockType['experiences']>[0]

const easePro = [0.19, 1, 0.22, 1] as const

const ExperienceBlockComponent: React.FC<Props> = ({
  title,
  subtitle,
  description,
  codeLabel,
  experiences,
  showParticles,
  backgroundImage,
}) => {
  const { page } = usePalette()
  const { locale } = useLocale()
  const sectionRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start end', 'end start'] })
  const sectionY = useTransform(scrollYProgress, [0, 1], ['6%', '-6%'])
  const [openIdx, setOpenIdx] = useState<number | null>(0)

  const sorted = [...(experiences || [])].sort((a, b) => {
    const aDate = a.startDate ? new Date(a.startDate).getTime() : 0
    const bDate = b.startDate ? new Date(b.startDate).getTime() : 0
    return bDate - aDate
  })

  const formatDate = (date: string) => {
    const d = new Date(date)
    return d.toLocaleDateString(dateLocales[locale], { year: 'numeric', month: 'short' })
  }

  return (
    <div
      ref={sectionRef}
      className="relative py-[80px] md:py-[136px] overflow-hidden will-change-transform"
      style={{ backgroundColor: page }}
    >
      <SectionBackdrop />

      {showParticles && <Particles count={20} />}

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

        {/* Collapsible rows */}
        <div>
          {sorted.map((exp, index) => (
            <ExperienceRow
              key={exp.id || index}
              exp={exp}
              formatDate={formatDate}
              index={index}
              isOpen={openIdx === index}
              onToggle={() => setOpenIdx(openIdx === index ? null : index)}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

const ExperienceRow: React.FC<{
  exp: Experience
  formatDate: (date: string) => string
  index: number
  isOpen: boolean
  onToggle: () => void
}> = ({ exp, formatDate, index, isOpen, onToggle }) => {
  const { accent, ink, line, soft } = usePalette()
  const panelId = useId()
  const { t } = useLocale()
  const period = `${formatDate(exp.startDate)} — ${
    exp.current || !exp.endDate ? t.present : formatDate(exp.endDate)
  }`
  const mono = { fontFamily: 'var(--font-jetbrains-mono), monospace' }

  return (
    <Reveal3D>
      <article style={{ borderTop: `1px solid ${line}` }}>
        <h3>
          <button
            type="button"
            aria-controls={panelId}
            aria-expanded={isOpen}
            onClick={onToggle}
            className="group grid w-full cursor-pointer grid-cols-[1fr_auto] items-start gap-x-[24px] gap-y-[12px] py-[32px] text-start lg:grid-cols-[180px_1fr_auto_auto] lg:gap-x-[32px] lg:py-[44px]"
          >
            <span
              className="font-display col-span-2 text-[56px] leading-[0.9] tracking-[-0.05em] lg:col-span-1 lg:text-[84px]"
              style={{ color: accent }}
            >
              {rowNumber(index)}
            </span>
            <span className="min-w-0 break-words">
              <span
                className="font-display block text-[30px] leading-[1.08] tracking-[-0.03em] transition-transform duration-300 group-hover:translate-x-[6px] rtl:group-hover:-translate-x-[6px] lg:text-[44px]"
                style={{ color: ink }}
              >
                {exp.title}
              </span>
              <span
                className="mt-[12px] flex flex-wrap items-center gap-x-[20px] gap-y-[6px] text-[15px]"
                style={{ color: soft }}
              >
                {exp.organization && (
                  <span className="flex items-center gap-[7px]">
                    <Building2 size={14} />
                    {exp.organization}
                  </span>
                )}
                {exp.location && (
                  <span className="flex items-center gap-[7px]">
                    <MapPin size={14} />
                    {exp.location}
                  </span>
                )}
                <span className="lg:hidden" style={mono}>
                  {period}
                </span>
              </span>
            </span>
            <span
              className="hidden pt-[10px] text-end text-sm lg:block"
              style={{ ...mono, color: soft }}
            >
              {period}
              <span
                className="mt-[8px] block text-xs uppercase tracking-[0.16em]"
                style={{ color: accent }}
              >
                {t.experienceTypes[exp.type || 'work'] || exp.type}
              </span>
            </span>
            <span
              className="mt-[4px] flex h-[40px] w-[40px] items-center justify-center rounded-full transition-transform duration-300"
              style={{
                border: `1px solid ${line}`,
                color: ink,
                transform: isOpen ? 'rotate(45deg)' : 'none',
              }}
            >
              <Plus size={18} />
            </span>
          </button>
        </h3>

        <AnimatePresence initial={false}>
          {isOpen && (
            <motion.div
              id={panelId}
              className="overflow-hidden"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.4, ease: easePro }}
            >
              <div
                className="max-w-[820px] pb-[40px] text-[17px] leading-[1.65] lg:ms-[212px] lg:pb-[56px]"
                style={{ color: soft }}
              >
                {exp.description && <p className="mb-[20px]">{exp.description}</p>}

                {exp.highlights && exp.highlights.length > 0 && (
                  <ul className="space-y-[10px]">
                    {exp.highlights.map((h, i) => (
                      <li key={i} className="flex gap-[14px]">
                        <span
                          className="mt-[0.8em] h-px w-[20px] shrink-0"
                          style={{ background: accent }}
                        />
                        <span className="min-w-0 break-words">{h.text}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {exp.technologies && exp.technologies.length > 0 && (
                  <ul className="mt-[24px] flex flex-wrap gap-[8px]">
                    {exp.technologies.map((tech, i) => (
                      <li
                        key={i}
                        className="px-[10px] py-[5px] text-xs"
                        style={{ border: `1px solid ${line}` }}
                      >
                        {tech.name}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </article>
    </Reveal3D>
  )
}

export { ExperienceBlockComponent as ExperienceBlock }
