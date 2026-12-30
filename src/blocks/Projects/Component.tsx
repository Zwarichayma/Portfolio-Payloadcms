'use client'

import React, { useMemo, useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { motion, useScroll, useTransform, type Variants } from 'framer-motion'
import type { ProjectsBlock as ProjectsBlockType } from '@/payload-types'
import { Media } from '@/components/Media'
import { Particles } from '@/components/custom/Particles'
import { SectionBackdrop } from '@/components/custom/SectionBackdrop'
import { SectionHeading } from '@/components/custom/SectionHeading'
import { TiltCard } from '@/components/custom/TiltCard'
import { rowNumber, usePalette } from '@/components/custom/usePalette'
import { reveal3DVariants } from '@/components/custom/Reveal3D'

type Project = NonNullable<ProjectsBlockType['projects']>[0]

const CATEGORY_LABELS: Record<string, string> = {
  website: 'Web Site',
  webapp: 'Web App',
  plugin: 'Plugin',
  production: 'Production',
  mobile: 'Mobile App',
  api: 'API',
  cli: 'CLI Tool',
  library: 'Library',
  'design-system': 'Design System',
  'open-source': 'Open Source',
  other: 'Other',
}

const formatCategory = (category?: string | null): string =>
  category
    ? CATEGORY_LABELS[category] ||
      category.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())
    : ''

const getDisplayUrl = (url?: string | null): string => {
  if (!url) return ''
  try {
    const { hostname, pathname } = new URL(url)
    const host = hostname.replace(/^www\./, '')
    const path = pathname === '/' ? '' : pathname
    return `${host}${path}`
  } catch {
    return url.replace(/^https?:\/\//, '').replace(/^www\./, '')
  }
}

interface ProjectProps {
  index: number
  project: Project
}

const easePro = [0.19, 1, 0.22, 1] as const

const TECH_COLORS: Record<string, string> = {
  blue: '#60a5fa',
  green: '#4ade80',
  indigo: '#818cf8',
  orange: '#fb923c',
  pink: '#f472b6',
  purple: '#c084fc',
  red: '#f87171',
  teal: '#2dd4bf',
  yellow: '#facc15',
}

const ProjectCover: React.FC<ProjectProps & { className: string; sizes: string }> = ({
  className,
  index,
  project,
  sizes,
}) => {
  const { isDark } = usePalette()
  // A missing file falls back to a typographic panel instead of a broken image.
  const [failed, setFailed] = useState(false)
  const cover = failed ? null : project.thumbnail || project.images?.[0]?.image

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      onErrorCapture={() => setFailed(true)}
      style={{
        background: isDark
          ? 'linear-gradient(135deg, #2a0f12 0%, #7d1a20 55%, #c8202b 100%)'
          : 'linear-gradient(135deg, #fadcd2 0%, #ee9f8c 55%, #c8202b 100%)',
      }}
    >
      {cover ? (
        <Media
          resource={cover}
          htmlElement={null}
          fill
          imgClassName="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          size={sizes}
        />
      ) : (
        <span
          aria-hidden="true"
          className="font-display absolute bottom-[-0.12em] right-[0.08em] select-none text-[clamp(140px,22vw,340px)] leading-[0.8] tracking-[-0.06em] text-white/20"
        >
          {String(index + 1).padStart(2, '0')}
        </span>
      )}
    </div>
  )
}

const ProjectMeta: React.FC<{ project: Project }> = ({ project }) => {
  const { accent, soft } = usePalette()
  const displayUrl = getDisplayUrl(project.links?.liveUrl)

  return (
    <p
      className="flex min-w-0 flex-wrap gap-x-[16px] gap-y-[4px] text-xs uppercase tracking-[0.14em]"
      style={{ color: soft, fontFamily: 'var(--font-jetbrains-mono), monospace' }}
    >
      <span>{formatCategory(project.category) || 'Project'}</span>
      {displayUrl && (
        <span className="max-w-full truncate normal-case tracking-normal" style={{ color: accent }}>
          {displayUrl}
        </span>
      )}
    </p>
  )
}

const ProjectTechs: React.FC<{ project: Project }> = ({ project }) => {
  const { line, soft } = usePalette()
  if (!project.technologies?.length) return null

  return (
    <ul className="flex flex-wrap gap-[8px]">
      {project.technologies.map((tech, i) => (
        <li
          key={i}
          className="inline-flex items-center gap-[8px] px-[10px] py-[5px] text-xs"
          style={{ border: `1px solid ${line}`, color: soft }}
        >
          <span
            className="h-[6px] w-[6px] rounded-full"
            style={{ background: TECH_COLORS[tech.color || 'blue'] || TECH_COLORS.purple }}
          />
          {tech.name}
        </li>
      ))}
    </ul>
  )
}

const ProjectLinks: React.FC<{ project: Project }> = ({ project }) => {
  const { accent, ink } = usePalette()
  const links = [
    { href: project.links?.liveUrl, label: 'View project' },
    { href: project.links?.githubUrl, label: 'Source code' },
  ].filter((link) => link.href)
  if (links.length === 0) return null

  return (
    <div className="flex flex-wrap gap-x-[28px] gap-y-[10px]">
      {links.map(({ href, label }) => (
        <a
          key={label}
          href={href || undefined}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${label}: ${project.title}`}
          className="font-display inline-flex items-center gap-[8px] pb-[3px] text-lg transition-opacity duration-200 hover:opacity-70"
          style={{ borderBottom: `1px solid ${accent}`, color: ink }}
        >
          {label}
          <ArrowUpRight size={16} style={{ color: accent }} />
        </a>
      ))}
    </div>
  )
}

/** Full-width row: image on one side, numbered text on the other, mirrored on every other row. */
const ProjectRow: React.FC<ProjectProps> = ({ index, project }) => {
  const { accent, ink, line, soft } = usePalette()
  const mirrored = index % 2 === 1

  return (
    <article
      className="group grid items-center gap-[32px] py-[48px] lg:grid-cols-2 lg:gap-[96px] lg:py-[88px]"
      style={{ borderTop: `1px solid ${line}` }}
    >
      <TiltCard
        className={`h-auto ${mirrored ? 'lg:order-2' : ''}`}
        max={4}
        surfaceStyle={{ display: 'none' }}
      >
        <ProjectCover
          className="aspect-[5/4]"
          index={index}
          project={project}
          sizes="(max-width: 1023px) 95vw, 700px"
        />
      </TiltCard>
      <div className="min-w-0 break-words">
        <p
          className="font-display text-[72px] leading-[0.9] tracking-[-0.05em] md:text-[104px]"
          style={{ color: accent }}
        >
          {rowNumber(index)}
        </p>
        <h3
          className="font-display mb-[20px] mt-[20px] text-balance text-[34px] leading-[1.05] tracking-[-0.03em] md:text-[52px]"
          style={{ color: ink }}
        >
          {project.title}
        </h3>
        <ProjectMeta project={project} />
        {project.description && (
          <p className="mt-[20px] max-w-[54ch] text-[17px] leading-[1.65]" style={{ color: soft }}>
            {project.description}
          </p>
        )}
        <div className="mt-[28px] flex flex-col gap-[28px]">
          <ProjectTechs project={project} />
          <ProjectLinks project={project} />
        </div>
      </div>
    </article>
  )
}

/** Compact version for the grid and the carousel. */
const ProjectCard: React.FC<ProjectProps> = ({ index, project }) => {
  const { accent, ink, line, soft } = usePalette()

  return (
    <article className="group flex h-full min-w-0 flex-col">
      <TiltCard className="h-auto" max={6} surfaceStyle={{ display: 'none' }}>
        <ProjectCover
          className="aspect-[4/3]"
          index={index}
          project={project}
          sizes="(max-width: 767px) 95vw, 700px"
        />
      </TiltCard>
      <div
        className="mt-[24px] flex min-w-0 flex-1 gap-[18px] break-words pt-[20px]"
        style={{ borderTop: `1px solid ${line}` }}
      >
        <span
          className="font-display text-[32px] leading-none tracking-[-0.04em]"
          style={{ color: accent }}
        >
          {rowNumber(index)}
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-[14px]">
          <h3
            className="font-display text-[28px] leading-[1.1] tracking-[-0.025em]"
            style={{ color: ink }}
          >
            {project.title}
          </h3>
          <ProjectMeta project={project} />
          {project.description && (
            <p className="text-[15px] leading-relaxed" style={{ color: soft }}>
              {project.description}
            </p>
          )}
          <ProjectTechs project={project} />
          <ProjectLinks project={project} />
        </div>
      </div>
    </article>
  )
}

type Props = {
  disableInnerContainer?: boolean
} & ProjectsBlockType

const ProjectsBlockComponent: React.FC<Props> = ({
  title,
  subtitle,
  description,
  codeLabel,
  projects,
  displayStyle,
  showFilters,
  itemsPerRow,
  animationStyle = 'fadeIn',
  showParticles,
  backgroundImage,
  disableInnerContainer: _disableInnerContainer,
}) => {
  const { accent, ink, page, soft } = usePalette()
  const sectionRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start end', 'end start'] })
  const sectionY = useTransform(scrollYProgress, [0, 1], ['6%', '-6%'])

  const [activeFilter, setActiveFilter] = React.useState('all')

  const getCategoryKey = (category?: string | null) => category || 'other'

  const categories = useMemo(() => {
    if (!projects) return ['all']
    const cats = new Set(projects.map((p) => getCategoryKey(p.category)))
    return ['all', ...Array.from(cats)]
  }, [projects])

  const filteredProjects = useMemo(() => {
    if (!projects) return []
    if (activeFilter === 'all') return projects
    return projects.filter((p) => getCategoryKey(p.category) === activeFilter)
  }, [projects, activeFilter])

  const getGridCols = () => {
    switch (itemsPerRow) {
      case '1':
        return 'grid-cols-1 md:grid-cols-1'
      case '2':
        return 'grid-cols-1 md:grid-cols-2'
      case '3':
        return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
      case '4':
        return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4'
      default:
        return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
    }
  }

  const getCardVariants = (): Variants => {
    switch (animationStyle) {
      case 'scale':
        return {
          hidden: { opacity: 0, scale: 0.85 },
          visible: { opacity: 1, scale: 1, transition: { duration: 0.6, ease: easePro } },
        }
      case 'slideUp':
        return {
          hidden: { y: 60, opacity: 0 },
          visible: { y: 0, opacity: 1, transition: { duration: 0.7, ease: easePro } },
        }
      default:
        return reveal3DVariants
    }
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

        {showFilters && categories.length > 1 && (
          <motion.div
            className="mb-[40px] flex flex-wrap gap-x-[28px] gap-y-[10px]"
            initial={{ y: 20, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: easePro }}
          >
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                aria-pressed={activeFilter === category}
                onClick={() => setActiveFilter(category)}
                className="font-display pb-[4px] text-xl transition-colors duration-200"
                style={{
                  borderBottom: `1px solid ${activeFilter === category ? accent : 'transparent'}`,
                  color: activeFilter === category ? ink : soft,
                }}
              >
                {category === 'all' ? 'All' : formatCategory(category)}
              </button>
            ))}
          </motion.div>
        )}

        {/* Keyed by filter: a new list must replay its reveal, or its cards would stay hidden */}
        {displayStyle === 'carousel' ? (
          <div className="overflow-hidden -mx-[24px] lg:-mx-[48px]">
            <motion.div
              key={activeFilter}
              className="flex gap-[32px] overflow-x-auto pb-[16px] snap-x snap-mandatory scrollbar-hide px-[24px] lg:px-[48px]"
              variants={{ visible: { transition: { staggerChildren: 0.06, delayChildren: 0.1 } } }}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-50px' }}
            >
              {filteredProjects.map((project, index) => (
                <motion.div
                  key={project.id || index}
                  variants={getCardVariants()}
                  className="w-[82vw] max-w-[440px] snap-start flex-shrink-0"
                >
                  <ProjectCard index={index} project={project} />
                </motion.div>
              ))}
            </motion.div>
          </div>
        ) : displayStyle === 'list' || displayStyle === 'masonry' ? (
          <motion.div
            key={activeFilter}
            variants={{ visible: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } } }}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-50px' }}
          >
            {filteredProjects.map((project, index) => (
              <motion.div key={project.id || index} variants={getCardVariants()}>
                <ProjectRow index={index} project={project} />
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <motion.div
            key={activeFilter}
            className={`grid ${getGridCols()} gap-x-[40px] gap-y-[72px]`}
            variants={{ visible: { transition: { staggerChildren: 0.06, delayChildren: 0.1 } } }}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-50px' }}
          >
            {filteredProjects.map((project, index) => (
              <motion.div key={project.id || index} variants={getCardVariants()} className="w-full">
                <ProjectCard index={index} project={project} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  )
}

export { ProjectsBlockComponent as ProjectsBlock }
