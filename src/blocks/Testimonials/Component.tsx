'use client'

import React, { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence, useScroll, useTransform, type Variants } from 'framer-motion'
import type { TestimonialsBlock as TestimonialsBlockType } from '@/payload-types'
import { Media } from '@/components/Media'
import { useTheme } from '@/providers/Theme'
import { Particles } from '@/components/custom/Particles'
import { SectionBackdrop } from '@/components/custom/SectionBackdrop'
import { SectionHeading } from '@/components/custom/SectionHeading'
import { reveal3DVariants } from '@/components/custom/Reveal3D'

type Props = {
  disableInnerContainer?: boolean
} & TestimonialsBlockType

type Testimonial = NonNullable<TestimonialsBlockType['testimonials']>[0]

const easeFluid = [0.16, 1, 0.3, 1] as const

const TestimonialsBlockComponent: React.FC<Props> = ({
  title,
  codeLabel,
  subtitle,
  description,
  testimonials,
  displayStyle,
  autoplaySpeed,
  animationStyle = 'fadeIn',
  showParticles,
  backgroundImage,
  disableInnerContainer: _disableInnerContainer,
}) => {
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const sectionRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start end', 'end start'] })
  const sectionY = useTransform(scrollYProgress, [0, 1], ['6%', '-6%'])

  const [currentIndex, setCurrentIndex] = useState(0)
  const [direction, setDirection] = useState(0)

  const featured = testimonials?.filter((t) => t.featured) || []
  const displayTestimonials = featured.length > 0 ? featured : testimonials || []

  const nextSlide = useCallback(() => {
    setDirection(1)
    setCurrentIndex((prev) => (prev + 1) % displayTestimonials.length)
  }, [displayTestimonials.length])

  const prevSlide = useCallback(() => {
    setDirection(-1)
    setCurrentIndex((prev) => (prev - 1 + displayTestimonials.length) % displayTestimonials.length)
  }, [displayTestimonials.length])

  useEffect(() => {
    if (displayStyle !== 'carousel' || displayTestimonials.length <= 1) return
    const interval = setInterval(nextSlide, autoplaySpeed || 5000)
    return () => clearInterval(interval)
  }, [displayStyle, displayTestimonials.length, autoplaySpeed, nextSlide])

  const slideVariants = {
    enter: (d: number) => ({ x: d > 0 ? 200 : -200, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (d: number) => ({ x: d > 0 ? -200 : 200, opacity: 0 }),
  }

  const renderStars = (rating: number) =>
    Array.from({ length: 5 }, (_, i) => (
      <svg
        key={i}
        className="w-3.5 h-3.5"
        style={{ color: i < rating ? '#eab308' : isDark ? 'rgb(51 65 85)' : 'rgb(203 213 225)' }}
        fill="currentColor"
        viewBox="0 0 20 20"
      >
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
      </svg>
    ))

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

  return (
    <div
      ref={sectionRef}
      className="relative py-[80px] md:py-[136px] overflow-hidden will-change-transform"
      style={{ backgroundColor: isDark ? '#0b0b0f' : '#fff8f5' }}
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

        {displayStyle === 'carousel' && (
          <div className="relative max-w-[1000px]">
            <div>
              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={currentIndex}
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.4, ease: easeFluid }}
                >
                  {displayTestimonials[currentIndex] && (
                    <TestimonialCard
                      testimonial={displayTestimonials[currentIndex]}
                      large
                      renderStars={renderStars}
                      isDark={isDark}
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            {displayTestimonials.length > 1 && (
              <motion.div
                className="flex items-center gap-[16px] mt-[36px]"
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.3 }}
              >
                <button
                  onClick={prevSlide}
                  className="p-1.5 rounded-full transition-colors duration-200"
                  style={{
                    backgroundColor: isDark ? 'rgba(22,22,28,0.8)' : 'rgba(255,248,245,0.8)',
                    color: isDark ? '#f5b5ae' : '#c8202b',
                  }}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 19l-7-7 7-7"
                    />
                  </svg>
                </button>
                <div className="flex gap-1.5">
                  {displayTestimonials.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        setDirection(i > currentIndex ? 1 : -1)
                        setCurrentIndex(i)
                      }}
                      className="transition-all duration-500"
                      style={{
                        width: i === currentIndex ? 20 : 6,
                        height: 6,
                        borderRadius: 3,
                        backgroundColor:
                          i === currentIndex
                            ? '#c8202b'
                            : isDark
                              ? 'rgba(229,72,77,0.3)'
                              : 'rgba(229,72,77,0.2)',
                      }}
                    />
                  ))}
                </div>
                <button
                  onClick={nextSlide}
                  className="p-1.5 rounded-full transition-colors duration-200"
                  style={{
                    backgroundColor: isDark ? 'rgba(22,22,28,0.8)' : 'rgba(255,248,245,0.8)',
                    color: isDark ? '#f5b5ae' : '#c8202b',
                  }}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </button>
              </motion.div>
            )}
          </div>
        )}

        {(displayStyle === 'grid' || displayStyle === 'single') && (
          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-[40px] gap-y-[56px]"
            variants={{ visible: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } } }}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-50px' }}
          >
            {(displayStyle === 'single'
              ? featured.length > 0
                ? [featured[0]]
                : testimonials?.slice(0, 1)
              : testimonials
            )?.map((testimonial, index) => (
              <motion.div key={index} variants={getCardVariants()}>
                <TestimonialCard
                  testimonial={testimonial}
                  renderStars={renderStars}
                  isDark={isDark}
                />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  )
}

const TestimonialCard: React.FC<{
  testimonial: Testimonial
  renderStars: (rating: number) => React.ReactNode
  isDark: boolean
  /** Bigger quote, for one testimonial at a time. */
  large?: boolean
}> = ({ testimonial, renderStars, isDark, large }) => (
  <figure
    className="flex h-full flex-col pt-[28px]"
    style={{ borderTop: `1px solid ${isDark ? 'rgba(255,255,255,0.14)' : 'rgba(43,15,13,0.16)'}` }}
  >
    <div className="flex gap-0.5 mb-4">{renderStars(testimonial.rating || 5)}</div>

    <blockquote
      className={`font-display mb-[28px] text-balance break-words leading-[1.2] tracking-[-0.02em] ${
        large ? 'text-[30px] md:text-[48px]' : 'text-[26px]'
      }`}
      style={{ color: isDark ? '#ffffff' : '#2b0f0d' }}
    >
      &ldquo;{testimonial.quote}&rdquo;
    </blockquote>

    <figcaption className="mt-auto flex items-center gap-[14px]">
      {testimonial.authorAvatar ? (
        <div
          className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0"
          style={{
            boxShadow: `0 0 0 2px ${isDark ? 'rgba(229,72,77,0.3)' : 'rgba(229,72,77,0.2)'}`,
          }}
        >
          <Media resource={testimonial.authorAvatar} className="w-full h-full object-cover" />
        </div>
      ) : (
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
          style={{ background: 'linear-gradient(135deg, #c8202b, #f0716f)' }}
        >
          <span className="text-white text-sm font-semibold">
            {testimonial.authorName?.charAt(0) || '?'}
          </span>
        </div>
      )}
      <div>
        <p className="text-sm font-semibold" style={{ color: isDark ? '#f5efe9' : '#2b0f0d' }}>
          {testimonial.authorName}
        </p>
        <p className="text-xs" style={{ color: isDark ? 'rgba(245,239,233,0.65)' : '#7a5850' }}>
          {testimonial.authorTitle}
          {testimonial.authorOrganization && `, ${testimonial.authorOrganization}`}
        </p>
      </div>
    </figcaption>
  </figure>
)

export { TestimonialsBlockComponent as TestimonialsBlock }
