'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { rowNumber, usePalette } from '@/components/custom/usePalette'
import type { SkillsBlock } from '@/payload-types'

type Skill = NonNullable<SkillsBlock['skills']>[0]

const CATEGORY_LABELS: Record<string, string> = {
  languages: 'Languages',
  frameworks: 'Frameworks',
  databases: 'Databases',
  devops: 'DevOps / Tools',
  other: 'Other',
}

const getCategoryLabel = (category: string) => CATEGORY_LABELS[category] || category

export const SkillCategoryCard: React.FC<{
  category: string
  skills: Skill[]
  index: number
}> = ({ category, skills, index }) => {
  const { accent, ink, line, soft } = usePalette()
  const label = getCategoryLabel(category)

  return (
    <motion.div
      className="h-full"
      initial={{ opacity: 0, y: 48, rotateX: 22, transformPerspective: 1000 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0, transformPerspective: 1000 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.6, ease: [0.19, 1, 0.22, 1], delay: index * 0.08 }}
    >
      <div className="pt-[24px]" style={{ borderTop: `1px solid ${line}` }}>
        <div className="mb-[28px] flex items-baseline gap-[18px]">
          <span
            className="font-display text-[56px] leading-[0.9] tracking-[-0.05em]"
            style={{ color: accent }}
          >
            {rowNumber(index)}
          </span>
          <h3
            className="font-display text-[32px] capitalize leading-none tracking-[-0.03em]"
            style={{ color: ink }}
          >
            {label}
          </h3>
        </div>

        <ul>
          {skills.map((skill, i) => {
            const pct = Math.min(100, Math.max(0, skill.percentage || 0))
            return (
              <li key={skill.id || i} className="pt-[14px]">
                <div className="flex items-baseline justify-between gap-[16px] pb-[12px]">
                  <span className="min-w-0 truncate text-[17px]" style={{ color: ink }}>
                    {skill.name}
                  </span>
                  <span
                    className="shrink-0 text-sm"
                    style={{ color: soft, fontFamily: 'var(--font-jetbrains-mono), monospace' }}
                  >
                    {pct}%
                  </span>
                </div>
                <div className="relative h-px w-full" style={{ background: line }}>
                  <motion.div
                    className="absolute left-0 top-[-1px] h-[3px]"
                    style={{ background: accent }}
                    initial={{ width: 0 }}
                    whileInView={{ width: `${pct}%` }}
                    viewport={{ once: true, margin: '-40px' }}
                    transition={{ duration: 1, ease: 'easeOut', delay: index * 0.08 + i * 0.06 }}
                  />
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </motion.div>
  )
}
