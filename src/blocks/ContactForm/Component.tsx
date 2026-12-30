'use client'

import { toContactHref } from '@/utilities/toContactHref'
import React, { useState, useRef } from 'react'
import Image from 'next/image'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { motion, useScroll, useTransform } from 'framer-motion'
import type { ContactFormBlock as ContactFormBlockType } from '@/payload-types'
import { Media } from '@/components/Media'
import { useLocale } from '@/providers/Locale'
import { usePalette } from '@/components/custom/usePalette'
import { Particles } from '@/components/custom/Particles'
import { SectionBackdrop } from '@/components/custom/SectionBackdrop'
import { Reveal3D } from '@/components/custom/Reveal3D'
import { SectionHeading } from '@/components/custom/SectionHeading'

type Props = {
  disableInnerContainer?: boolean
} & ContactFormBlockType

const DEFAULT_PORTRAIT = '/portrait-face.webp'
const PORTRAIT_SIZES = '(max-width: 1023px) 95vw, 720px'

const easeFluid = [0.16, 1, 0.3, 1] as const

const ContactFormBlockComponent: React.FC<Props> = ({
  title,
  codeLabel,
  subtitle,
  description,
  successMessage,
  buttonText,
  email,
  phone,
  socialLinks,
  portrait,
  showParticles,
  backgroundImage,
  disableInnerContainer: _disableInnerContainer,
}) => {
  const { accent, ink, isDark, line, page, soft } = usePalette()
  const { t } = useLocale()
  const sectionRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start end', 'end start'] })
  const sectionY = useTransform(scrollYProgress, [0, 1], ['6%', '-6%'])

  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' })
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle')

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatus('sending')
    try {
      const res = await fetch('/api/contacts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      if (!res.ok) throw new Error('Failed to send')
      setStatus('success')
      setFormData({ name: '', email: '', subject: '', message: '' })
    } catch {
      setStatus('error')
    }
  }

  const inputClass = `w-full border-0 border-b bg-transparent px-0 py-[12px] text-[18px] outline-none transition-colors duration-200 ${
    isDark
      ? 'border-white/20 text-white placeholder-white/35 focus:border-[#f0716f]'
      : 'border-[#2b0f0d]/25 text-[#2b0f0d] placeholder-[#7a5850]/60 focus:border-[#b3261e]'
  }`

  const contactLinks = [
    ...(email ? [{ href: `mailto:${email}`, label: email }] : []),
    ...(phone ? [{ href: `tel:${phone}`, label: phone }] : []),
    ...(socialLinks || []).map(({ label, url }) => {
      const href = toContactHref(url || '#')
      return { external: !href.startsWith('mailto:'), href, label }
    }),
  ]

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
          <Media resource={backgroundImage} className="w-full h-full object-cover" fill />
        </motion.div>
      )}

      <div className="relative z-10 w-full mx-auto max-w-[1500px] px-[24px] lg:px-[48px]">
        <SectionHeading
          code={codeLabel}
          title={title}
          subtitle={subtitle}
          description={description}
        />

        <div className="grid items-stretch gap-[48px] lg:grid-cols-2 lg:gap-[96px]">
          <Reveal3D>
            <div
              className="relative aspect-square h-full max-h-[720px] w-full overflow-hidden lg:aspect-auto lg:min-h-[600px]"
              style={{
                background: isDark
                  ? 'radial-gradient(ellipse 75% 65% at 50% 60%, #7d1a20 0%, #2a0f12 62%, #160a0c 100%)'
                  : 'radial-gradient(ellipse 75% 65% at 50% 60%, #ffe9e0 0%, #f7cbbd 60%, #f0b3a1 100%)',
              }}
            >
              {portrait && typeof portrait === 'object' ? (
                <Media
                  resource={portrait}
                  htmlElement={null}
                  fill
                  imgClassName="object-cover object-bottom"
                  size={PORTRAIT_SIZES}
                />
              ) : (
                <Image
                  src={DEFAULT_PORTRAIT}
                  alt=""
                  className="object-cover object-bottom"
                  fill
                  sizes={PORTRAIT_SIZES}
                />
              )}
            </div>
          </Reveal3D>

          <Reveal3D className="flex min-w-0 flex-col justify-center">
            {contactLinks.length > 0 && (
              <ul className="mb-[40px]" style={{ borderBottom: `1px solid ${line}` }}>
                {contactLinks.map((link, index) => (
                  <li key={index} style={{ borderTop: `1px solid ${line}` }}>
                    <a
                      href={link.href}
                      {...('external' in link && { rel: 'noreferrer', target: '_blank' })}
                      className="font-display flex items-center justify-between gap-[16px] py-[16px] text-[22px] tracking-[-0.02em] transition-opacity duration-200 hover:opacity-70 md:text-[28px]"
                      style={{ color: ink }}
                    >
                      <bdi className="min-w-0 break-words">{link.label}</bdi>
                      <ArrowUpRight
                        className="shrink-0 rtl:-scale-x-100"
                        size={20}
                        style={{ color: accent }}
                      />
                    </a>
                  </li>
                ))}
              </ul>
            )}

            {status === 'success' ? (
              <motion.div
                className="text-center p-8 rounded-2xl border"
                style={{
                  backgroundColor: isDark ? 'rgba(22,22,28,0.7)' : '#ffffff',
                  borderColor: isDark ? 'rgba(229,72,77,0.2)' : 'rgba(229,72,77,0.3)',
                }}
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.4, ease: easeFluid }}
              >
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4"
                  style={{ background: 'rgba(52,211,153,0.2)' }}
                >
                  <svg
                    className="w-6 h-6"
                    style={{ color: '#34d399' }}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </div>
                <p
                  className="text-sm font-medium"
                  style={{ color: isDark ? '#f5efe9' : '#2b0f0d' }}
                >
                  {successMessage}
                </p>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-[28px]">
                <label className="block text-sm" style={{ color: soft }}>
                  {t.yourName}
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className={inputClass}
                  />
                </label>
                <label className="block text-sm" style={{ color: soft }}>
                  {t.yourEmail}
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className={inputClass}
                  />
                </label>
                <label className="block text-sm" style={{ color: soft }}>
                  {t.yourSubject}
                  <input
                    type="text"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    required
                    className={inputClass}
                  />
                </label>
                <label className="block text-sm" style={{ color: soft }}>
                  {t.yourMessage}
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    required
                    rows={5}
                    className={`${inputClass} resize-none`}
                  />
                </label>
                <button
                  type="submit"
                  disabled={status === 'sending'}
                  className="font-display group inline-flex items-center gap-[16px] rounded-full pe-[26px] text-[19px] transition-transform duration-300 hover:-translate-y-[2px] disabled:opacity-50"
                  style={{
                    background: isDark ? '#ffffff' : '#b3261e',
                    color: isDark ? '#111111' : '#ffffff',
                  }}
                >
                  <span
                    className="flex h-[52px] w-[52px] items-center justify-center rounded-full transition-transform duration-300 group-hover:translate-x-[4px] rtl:-scale-x-100 rtl:group-hover:-translate-x-[4px]"
                    style={{
                      background: isDark ? '#c8202b' : '#2b0f0d',
                      color: '#ffffff',
                    }}
                  >
                    <ArrowRight size={18} />
                  </span>
                  {status === 'sending' ? (
                    <span className="inline-flex items-center gap-2">
                      <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                        />
                      </svg>
                      {t.sending}
                    </span>
                  ) : (
                    buttonText || t.sendMessage
                  )}
                </button>

                {status === 'error' && (
                  <motion.p
                    className="text-sm text-red-500"
                    role="alert"
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    {t.error}
                  </motion.p>
                )}
              </form>
            )}
          </Reveal3D>
        </div>
      </div>
    </div>
  )
}

export { ContactFormBlockComponent as ContactFormBlock }
