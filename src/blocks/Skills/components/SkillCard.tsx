'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { Media } from '@/components/Media'
import { useTheme } from '@/providers/Theme'
import { TiltCard } from '@/components/custom/TiltCard'
import type { SkillsBlock } from '@/payload-types'

type Skill = NonNullable<SkillsBlock['skills']>[0]

interface SkillCardProps {
  skill: Skill
  gradientColor?: string
  variant?: 'default' | 'landscape'
}

type Level = 'beginner' | 'intermediate' | 'advanced' | 'expert'

const LEVEL_META: Record<Level, { color: string; value: number; label: string }> = {
  beginner: { color: '#f87171', value: 25, label: 'Beginner' },
  intermediate: { color: '#fbbf24', value: 50, label: 'Intermediate' },
  advanced: { color: '#34d399', value: 75, label: 'Advanced' },
  expert: { color: '#60a5fa', value: 100, label: 'Expert' },
}

const DEFAULT_ACCENT = '#f0716f'

const getLevelMeta = (level?: string | null) =>
  level && level in LEVEL_META ? LEVEL_META[level as Level] : null

const formatCategory = (category?: string | null) =>
  category ? category.replace(/-/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase()) : null

/** Small pill showing the skill category */
const CategoryBadge: React.FC<{ label: string; accent: string }> = ({ label, accent }) => (
  <span
    className="text-[10px] font-semibold px-2.5 py-1 rounded-full text-white"
    style={{ backgroundColor: accent }}
  >
    {label}
  </span>
)

/** Level indicator: colored dot + label + a thin progress bar for quick scanning */
const LevelIndicator: React.FC<{ level: string; isDark: boolean }> = ({ level, isDark }) => {
  const meta = getLevelMeta(level)
  if (!meta) return null

  return (
    <div
      className="flex flex-col items-end gap-1"
      role="meter"
      aria-label={`Skill level: ${meta.label}`}
      aria-valuenow={meta.value}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <span
        className="inline-flex items-center gap-1.5 text-[11px] font-medium capitalize"
        style={{ color: isDark ? '#f5efe9' : '#2b0f0d' }}
      >
        <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: meta.color }} />
        {level}
      </span>
      <span
        className="h-1 w-14  rounded-full"
        style={{ backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)' }}
      >
        <span
          className="block h-full rounded-full transition-[width] duration-500"
          style={{ width: `${meta.value}%`, backgroundColor: meta.color }}
        />
      </span>
    </div>
  )
}

/** Icon tile shared by both layout variants */
const SkillIcon: React.FC<{ skill: Skill; isDark: boolean; size: 'sm' | 'lg' }> = ({
  skill,
  isDark,
  size,
}) => {
  if (!skill.icon) return null
  const outer = size === 'lg' ? 'h-16 w-16' : 'h-14 w-14'
  const inner = size === 'lg' ? 'h-11 w-11' : 'h-10 w-10'

  return (
    <div
      className={`flex ${outer} flex-shrink-0 items-center justify-center overflow-hidden rounded-2xl`}
      style={{
        backgroundColor: isDark ? 'rgba(11,11,15,0.4)' : 'rgba(255,255,255,0.55)',
        border: '1px solid rgba(229,72,77,0.25)',
      }}
    >
      <Media
        resource={skill.icon}
        alt={typeof skill.name === 'string' ? skill.name : 'Skill icon'}
        className={`${inner} object-contain`}
      />
    </div>
  )
}

export const SkillCard: React.FC<SkillCardProps> = ({
  skill,
  gradientColor = DEFAULT_ACCENT,
  variant = 'default',
}) => {
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const isLandscape = variant === 'landscape'

  const categoryLabel = formatCategory(skill.category)
  const description =
    'description' in skill ? (skill as { description?: string }).description : undefined

  return (
    <motion.div
      className={`rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-[#f0716f] ${
        isLandscape ? 'w-[340px] sm:w-[360px] min-h-[140px] shrink-0' : 'h-full'
      }`}
      tabIndex={0}
      role="group"
      aria-label={typeof skill.name === 'string' ? skill.name : 'Skill'}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.5 }}
    >
      <TiltCard contentClassName="flex flex-col" glow={gradientColor}>
        {isLandscape ? (
          <div className="relative z-10 flex h-full w-full flex-col gap-4 p-6">
            <div className="flex items-center justify-between gap-3">
              {categoryLabel ? (
                <CategoryBadge label={categoryLabel} accent={`${gradientColor}b3`} />
              ) : (
                <span />
              )}
              {skill.level && <LevelIndicator level={skill.level} isDark={isDark} />}
            </div>

            <div className="flex items-center gap-4">
              <SkillIcon skill={skill} isDark={isDark} size="sm" />
              <div className="min-w-0">
                <h3
                  className="truncate text-xl font-bold tracking-tight"
                  style={{
                    color: isDark ? '#ffffff' : '#2b0f0d',
                    textShadow: isDark
                      ? '0 1px 8px rgba(0,0,0,0.5)'
                      : '0 1px 8px rgba(255,255,255,0.6)',
                  }}
                  title={typeof skill.name === 'string' ? skill.name : undefined}
                >
                  {skill.name}
                </h3>
                {description && (
                  <p
                    className="mt-1 line-clamp-2 text-xs"
                    style={{ color: isDark ? 'rgba(245,239,233,0.7)' : 'rgba(43,15,13,0.7)' }}
                  >
                    {description}
                  </p>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="relative z-10 flex flex-1 flex-col gap-4 p-5">
            <div className="flex items-center justify-between gap-2">
              {categoryLabel ? (
                <CategoryBadge label={categoryLabel} accent={`${gradientColor}b3`} />
              ) : (
                <span />
              )}
              {skill.level && <LevelIndicator level={skill.level} isDark={isDark} />}
            </div>

            {skill.icon && (
              <div className="flex items-center justify-center">
                <SkillIcon skill={skill} isDark={isDark} size="lg" />
              </div>
            )}

            <h3
              className={`truncate text-center text-[15px] font-semibold tracking-tight ${
                skill.icon ? '' : 'flex flex-1 items-center justify-center'
              }`}
              style={{
                color: isDark ? '#ffffff' : '#2b0f0d',
                textShadow: isDark
                  ? '0 1px 8px rgba(0,0,0,0.5)'
                  : '0 1px 8px rgba(255,255,255,0.6)',
              }}
              title={typeof skill.name === 'string' ? skill.name : undefined}
            >
              {skill.name}
            </h3>
          </div>
        )}
      </TiltCard>
    </motion.div>
  )
}
