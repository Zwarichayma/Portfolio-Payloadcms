'use client'

import React from 'react'
import { motion, type Variants } from 'framer-motion'

const ease = [0.16, 1, 0.3, 1] as const

/** Card swinging up into place. Usable directly by blocks that stagger their children. */
export const reveal3DVariants: Variants = {
  hidden: { opacity: 0, rotateX: 22, scale: 0.96, transformPerspective: 1000, y: 48 },
  visible: {
    opacity: 1,
    rotateX: 0,
    scale: 1,
    transformPerspective: 1000,
    transition: { duration: 0.9, ease },
    y: 0,
  },
}

interface Reveal3DProps {
  children: React.ReactNode
  className?: string
}

export const Reveal3D: React.FC<Reveal3DProps> = ({ children, className }) => (
  <motion.div
    className={className}
    initial="hidden"
    variants={reveal3DVariants}
    viewport={{ margin: '-60px', once: true }}
    whileInView="visible"
  >
    {children}
  </motion.div>
)
