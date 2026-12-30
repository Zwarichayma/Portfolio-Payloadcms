'use client'

import React, { useRef } from 'react'
import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { SkillsBlock as SkillsBlockType } from '@/payload-types'
import { Media } from '@/components/Media'
import { useLocale } from '@/providers/Locale'
import { useTheme } from '@/providers/Theme'
import { SkillCard } from './components/SkillCard'
import { SkillCategoryCard } from './components/SkillCategoryCard'
import { ProgressBar } from './components/ProgressBar'
import { CircularProgress } from './components/CircularProgress'
import { ParticleBackground } from './components/ParticleBackground'
import { SectionBackdrop } from '@/components/custom/SectionBackdrop'
import { SectionHeading } from '@/components/custom/SectionHeading'

type Props = {
  disableInnerContainer?: boolean
} & SkillsBlockType

const SkillsBlockComponent: React.FC<Props> = ({
  title,
  codeLabel,
  subtitle,
  description,
  skills,
  displayStyle,
  animationStyle,
  showParticles,
  backgroundImage,
  disableInnerContainer: _disableInnerContainer,
}) => {
  const { theme } = useTheme()
  const { t } = useLocale()
  const isDark = theme === 'dark'
  const carouselRef = useRef<HTMLDivElement>(null)

  const scrollCarousel = (dir: 'left' | 'right') => {
    const el = carouselRef.current
    if (!el) return
    el.scrollBy({ left: (dir === 'left' ? -1 : 1) * el.clientWidth * 0.8, behavior: 'smooth' })
  }

  // Group key: custom label when category is "other", otherwise the category value.
  const getSkillCategoryKey = (skill: NonNullable<SkillsBlockType['skills']>[0]) =>
    skill.category === 'other'
      ? (skill.categoryOther || '').trim() || 'other'
      : skill.category || 'other'

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: animationStyle === 'stagger' ? 0.1 : 0.2,
        delayChildren: 0.1,
      },
    },
  }

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.6 },
    },
  }

  const scaleVariants = {
    hidden: { scale: 0, opacity: 0 },
    visible: {
      scale: 1,
      opacity: 1,
      transition: { duration: 0.5, ease: 'backOut' as const },
    },
  }

  const getAnimationVariants = () => {
    switch (animationStyle) {
      case 'slideUp':
        return itemVariants
      case 'scale':
        return scaleVariants
      case 'stagger':
        return itemVariants
      default:
        return itemVariants
    }
  }

  const getGridColumns = () => {
    switch (displayStyle) {
      case 'progress':
        return 'grid-cols-1 md:grid-cols-2'
      case 'circular':
        return 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4'
      case 'chart':
        return 'grid-cols-1'
      default: // grid
        return 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4'
    }
  }

  const getCategoryColor = (category: string) => {
    const colors = {
      frontend: 'from-blue-500 to-cyan-500',
      backend: 'from-green-500 to-emerald-500',
      database: 'from-purple-500 to-violet-500',
      devops: 'from-orange-500 to-red-500',
      design: 'from-pink-500 to-rose-500',
      mobile: 'from-indigo-500 to-blue-500',
      other: 'from-gray-500 to-slate-500',
    }
    return colors[category as keyof typeof colors] || colors.other
  }

  return (
    <div
      className="relative py-[80px] md:py-[136px] overflow-hidden transition-colors duration-300"
      style={{
        backgroundColor: theme === 'dark' ? '#0b0b0f' : '#fff8f5',
      }}
    >
      {/* SectionBackdrop background (reference design) */}
      <SectionBackdrop />

      {showParticles && <ParticleBackground />}

      {backgroundImage && (
        <div className="absolute inset-0 opacity-10 dark:opacity-5">
          <Media resource={backgroundImage} className="w-full h-full object-cover" />
        </div>
      )}

      <motion.div
        className="relative z-10 mx-auto max-w-[1500px] px-[24px] lg:px-[48px]"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Header Section */}
        <SectionHeading
          code={codeLabel}
          title={title}
          subtitle={subtitle}
          description={description}
        />

        {/* Skills Display — category cards with skill bars (reference design) */}
        {skills &&
          skills.length > 0 &&
          (displayStyle === 'grid' || displayStyle === 'grid2' || displayStyle === 'grid4') && (
            <div
              className={`grid gap-x-[64px] gap-y-[56px] ${
                displayStyle === 'grid4'
                  ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4'
                  : displayStyle === 'grid2'
                    ? 'grid-cols-1 md:grid-cols-2'
                    : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
              }`}
            >
              {Array.from(new Set(skills.map((s) => getSkillCategoryKey(s)))).map(
                (category, ci) => (
                  <SkillCategoryCard
                    key={category}
                    category={category}
                    skills={skills.filter((s) => getSkillCategoryKey(s) === category)}
                    index={ci}
                  />
                ),
              )}
            </div>
          )}

        {/* Progress / Circular Display */}
        {skills &&
          skills.length > 0 &&
          (displayStyle === 'progress' || displayStyle === 'circular') && (
            <motion.div className={`grid ${getGridColumns()} gap-6`} variants={containerVariants}>
              {skills.map((skill, index) => (
                <motion.div
                  key={index}
                  variants={getAnimationVariants()}
                  whileHover={{ scale: 1.05 }}
                  className="transition-transform duration-300"
                >
                  {displayStyle === 'progress' && (
                    <ProgressBar
                      skill={skill}
                      gradientColor={getCategoryColor(skill.category || 'other')}
                    />
                  )}

                  {displayStyle === 'circular' && (
                    <CircularProgress
                      skill={skill}
                      gradientColor={getCategoryColor(skill.category || 'other')}
                    />
                  )}
                </motion.div>
              ))}
            </motion.div>
          )}

        {/* Scroll Carousel Display Style */}
        {skills && skills.length > 0 && displayStyle === 'cardSwap' && (
          <motion.div className="relative max-w-5xl mx-auto" variants={getAnimationVariants()}>
            {/*
              FIX: `overflow-x-auto` alone forces `overflow-y` to compute as `auto` too
              (per the CSS Overflow spec, an axis left at `visible` while the other isn't
              gets promoted to `auto`). That silently clips anything that moves or grows
              outside the container vertically — including SkillCard's `whileHover={{ y: -4 }}`
              lift and its wider hover box-shadow — which is what made cards look like they
              were being "hidden" on hover.
              `pt-3`/`pb-6` (instead of just `pb-4`) give that vertical movement room on
              both edges so it never gets clipped by the now-implicit `overflow-y: auto`.
            */}
            <div
              ref={carouselRef}
              className="mx-12 flex gap-6 overflow-x-auto pt-3 pb-6 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {skills.map((skill, index) => (
                <div key={index} className="snap-start">
                  <SkillCard skill={skill} variant="landscape" />
                </div>
              ))}
            </div>

            {/* Arrows on the sides (in the side margins) */}
            <button
              type="button"
              onClick={() => scrollCarousel('left')}
              aria-label={t.previous}
              className="absolute left-0 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border transition-colors duration-200 hover:border-[#c8202b]"
              style={{
                background: isDark ? 'rgba(22,22,28,0.85)' : 'rgba(255,255,255,0.9)',
                borderColor: 'rgba(229,72,77,0.3)',
                color: '#f0716f',
                backdropFilter: 'blur(10px)',
              }}
            >
              <ChevronLeft size={20} />
            </button>
            <button
              type="button"
              onClick={() => scrollCarousel('right')}
              aria-label={t.next}
              className="absolute right-0 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border transition-colors duration-200 hover:border-[#c8202b]"
              style={{
                background: isDark ? 'rgba(22,22,28,0.85)' : 'rgba(255,255,255,0.9)',
                borderColor: 'rgba(229,72,77,0.3)',
                color: '#f0716f',
                backdropFilter: 'blur(10px)',
              }}
            >
              <ChevronRight size={20} />
            </button>
          </motion.div>
        )}

        {/* Chart Display Style */}
        {displayStyle === 'chart' && skills && skills.length > 0 && (
          <motion.div
            className="bg-white/70 dark:bg-[#16161c] rounded-2xl p-8 shadow-2xl backdrop-blur-sm border border-[#f3d5cc] dark:border-purple-500/20"
            variants={getAnimationVariants()}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Skills by Category */}
              <div>
                <h4 className="text-xl font-semibold mb-6 text-[#2b0f0d] dark:text-white">
                  Skills by Category
                </h4>
                <div className="space-y-4">
                  {Array.from(new Set(skills.map((skill) => skill.category))).map(
                    (category, index) => {
                      const categorySkills = skills.filter((skill) => skill.category === category)
                      const avgPercentage =
                        categorySkills.reduce((sum, skill) => sum + (skill.percentage || 0), 0) /
                        categorySkills.length

                      return (
                        <div key={index} className="relative">
                          <div className="flex justify-between mb-2">
                            <span className="text-sm font-medium text-[#5c3a34] dark:text-[#f5b5ae] capitalize">
                              {category}
                            </span>
                            <span className="text-sm text-[#7a5850] dark:text-[rgba(245,239,233,0.5)]">
                              {Math.round(avgPercentage)}%
                            </span>
                          </div>
                          <div className="w-full bg-[#f3d5cc] dark:bg-[#2a2a30] rounded-full h-2">
                            <motion.div
                              className={`h-2 rounded-full bg-linear-to-r ${getCategoryColor(category || 'other')}`}
                              initial={{ width: 0 }}
                              animate={{ width: `${avgPercentage}%` }}
                              transition={{ duration: 1, delay: index * 0.1 }}
                            />
                          </div>
                        </div>
                      )
                    },
                  )}
                </div>
              </div>

              {/* Top Skills */}
              <div>
                <h4 className="text-xl font-semibold mb-6 text-[#2b0f0d] dark:text-white">
                  Top Skills
                </h4>
                <div className="space-y-3">
                  {[...skills]
                    .sort((a, b) => (b.percentage || 0) - (a.percentage || 0))
                    .slice(0, 5)
                    .map((skill, index) => (
                      <div key={index} className="flex items-center space-x-3">
                        {skill.icon && (
                          <div className="w-8 h-8 rounded-full overflow-hidden">
                            <Media resource={skill.icon} className="w-full h-full object-cover" />
                          </div>
                        )}
                        <div className="flex-1">
                          <div className="flex justify-between items-center">
                            <span className="text-sm font-medium text-[#2b0f0d] dark:text-white">
                              {skill.name}
                            </span>
                            <span className="text-sm text-[#7a5850] dark:text-[rgba(245,239,233,0.5)]">
                              {skill.percentage}%
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  )
}

export { SkillsBlockComponent as SkillsBlock }
