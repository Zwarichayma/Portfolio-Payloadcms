'use client'

import React, { useState } from 'react'
import { Media } from '@/components/Media'
import { onBrokenImage } from '@/utilities/onBrokenImage'
import type { Media as MediaType } from '@/payload-types'

export interface RibbonItem {
  image?: MediaType | string | null
  title?: string | null
}

const PANEL_COUNT = 20
const STEP = 360 / PANEL_COUNT

const PANEL_BACKGROUNDS = [
  'linear-gradient(135deg, #f4f1ea, #d9d2c3)',
  'linear-gradient(135deg, #0f5c4a, #7fc8a9)',
  'linear-gradient(135deg, #c8202b, #f0887c)',
  'linear-gradient(135deg, #1b1d2a, #4a4f6b)',
  'linear-gradient(135deg, #f2c14e, #f7e3a1)',
]
/** Text colour matching each background above. */
const PANEL_TEXT = ['#1c1a17', '#ffffff', '#ffffff', '#ffffff', '#1c1a17']

/**
 * Projects on the inside wall of a slowly turning cylinder, seen from its centre: panels grow
 * towards the edges of the screen. Geometry lives in globals.css (`.project-ribbon`).
 */
export const ProjectRibbon: React.FC<{ items: RibbonItem[] }> = ({ items }) => {
  // An image that fails to load is replaced by its project's title.
  const [failed, setFailed] = useState<number[]>([])

  const markFailed = (index: number) =>
    setFailed((list) => (list.includes(index) ? list : [...list, index]))

  // Without any project yet, plain coloured panels keep the composition.
  const source: RibbonItem[] = items.length > 0 ? items : PANEL_BACKGROUNDS.map(() => ({}))

  return (
    <div aria-hidden="true" className="project-ribbon" dir="ltr">
      <div className="project-ribbon__ring">
        {Array.from({ length: PANEL_COUNT }, (_, i) => {
          const index = i % source.length
          const { image, title } = source[index]
          const colour = index % PANEL_BACKGROUNDS.length

          return (
            <div
              key={i}
              className="project-ribbon__panel"
              ref={onBrokenImage(() => markFailed(index))}
              onErrorCapture={() => markFailed(index)}
              style={{ '--angle': `${i * STEP}deg` } as React.CSSProperties}
            >
              {image && typeof image === 'object' && !failed.includes(index) ? (
                <Media
                  resource={image}
                  htmlElement={null}
                  fill
                  imgClassName="object-cover object-top"
                  size="400px"
                />
              ) : (
                <div
                  className="flex h-full flex-col justify-between p-[7%]"
                  style={{ background: PANEL_BACKGROUNDS[colour], color: PANEL_TEXT[colour] }}
                >
                  <span className="flex gap-1">
                    {[0, 1, 2].map((dot) => (
                      <span key={dot} className="h-1 w-1 rounded-full bg-current opacity-50" />
                    ))}
                  </span>
                  <span className="truncate text-xl font-semibold tracking-tight">{title}</span>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
