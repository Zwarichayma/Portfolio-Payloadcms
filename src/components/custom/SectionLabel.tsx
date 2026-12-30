'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { useTheme } from '@/providers/Theme'

interface SectionLabelProps {
  code?: string | null
  className?: string
}

export const SectionLabel: React.FC<SectionLabelProps> = ({ code, className }) => {
  const { theme } = useTheme()

  if (!code) return null

  return (
    <motion.span
      className={`mb-[16px] block text-xs uppercase tracking-[0.18em] ${className || ''}`}
      style={{
        color: theme === 'dark' ? '#f0716f' : '#b3261e',
        fontFamily: 'var(--font-jetbrains-mono), monospace',
      }}
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.5 }}
    >
      <bdi dir="ltr">{code}</bdi>
    </motion.span>
  )
}
