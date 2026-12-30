'use client'

import React, { useEffect, useRef, useState } from 'react'
import { SectionBackdrop } from '@/components/custom/SectionBackdrop'
import { useTheme } from '@/providers/Theme'
import { createGlassScene, type GlassSceneHandle } from './scene'

const MAX_PIXEL_RATIO = 1.5
const MIN_PIXEL_RATIO = 0.8
/** Frames averaged before deciding whether the machine keeps up. */
const SAMPLE_SIZE = 40
const SLOW_FRAME_MS = 24

const GlassCanvas: React.FC = () => {
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const isDarkRef = useRef(isDark)
  const hostRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<GlassSceneHandle | null>(null)
  const drawStillRef = useRef<(() => void) | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    isDarkRef.current = isDark
    sceneRef.current?.setTheme(isDark)
    drawStillRef.current?.()
  }, [isDark])

  useEffect(() => {
    const host = hostRef.current
    if (!host || failed) return

    // The canvas is created here, not in JSX: a disposed WebGL context cannot be reused,
    // and React Strict Mode mounts every effect twice in development.
    const canvas = document.createElement('canvas')
    canvas.style.cssText = 'display:block;width:100%;height:100%'
    host.appendChild(canvas)

    let scene: GlassSceneHandle
    try {
      scene = createGlassScene(canvas, {
        isDark: isDarkRef.current,
        lowPower: window.matchMedia('(max-width: 1023px), (pointer: coarse)').matches,
      })
    } catch {
      canvas.remove()
      setFailed(true)
      return
    }
    sceneRef.current = scene

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let visible = true
    let elapsed = 0
    let last = 0
    let pixelRatio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO)
    let sampleCount = 0
    let sampleTime = 0
    scene.setPixelRatio(pixelRatio)

    // Lower the resolution step by step until the animation is fluid.
    const adaptQuality = (frameTime: number) => {
      if (frameTime > 250) return // Tab switch or page load, not a slow scene.
      sampleTime += frameTime
      sampleCount += 1
      if (sampleCount < SAMPLE_SIZE) return
      if (sampleTime / sampleCount > SLOW_FRAME_MS && pixelRatio > MIN_PIXEL_RATIO) {
        pixelRatio = Math.max(MIN_PIXEL_RATIO, pixelRatio * 0.8)
        scene.setPixelRatio(pixelRatio)
      }
      sampleCount = 0
      sampleTime = 0
    }

    const tick = (now: number) => {
      const delta = last ? Math.min((now - last) / 1000, 0.05) : 0
      if (last) adaptQuality(now - last)
      last = now
      elapsed += delta
      scene.render(elapsed, delta)
      frame = requestAnimationFrame(tick)
    }

    const drawStill = () => {
      if (reducedMotion.matches) scene.render(0, 0)
    }
    drawStillRef.current = drawStill

    // Single place that decides whether the loop runs.
    const sync = () => {
      cancelAnimationFrame(frame)
      frame = 0
      last = 0
      if (reducedMotion.matches) drawStill()
      else if (visible && !document.hidden) frame = requestAnimationFrame(tick)
    }

    const resizeObserver = new ResizeObserver(([entry]) => {
      scene.resize(entry.contentRect.width, entry.contentRect.height)
      // Resizing clears the canvas, so redraw at once to avoid a blank frame.
      scene.render(elapsed, 0)
    })
    resizeObserver.observe(host)

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    intersectionObserver.observe(host)

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      scene.setPointer(
        (event.clientX / window.innerWidth) * 2 - 1,
        -((event.clientY / window.innerHeight) * 2 - 1),
      )
    }
    const onScroll = () => {
      if (!visible) return
      const { height, top } = host.getBoundingClientRect()
      scene.setScroll(-top / height)
    }
    const onContextLost = (event: Event) => {
      event.preventDefault()
      setFailed(true)
    }

    onScroll()
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    document.addEventListener('visibilitychange', sync)
    reducedMotion.addEventListener('change', sync)
    canvas.addEventListener('webglcontextlost', onContextLost)

    return () => {
      cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('visibilitychange', sync)
      reducedMotion.removeEventListener('change', sync)
      canvas.removeEventListener('webglcontextlost', onContextLost)
      sceneRef.current = null
      drawStillRef.current = null
      scene.dispose()
      canvas.remove()
    }
  }, [failed])

  if (failed) return <SectionBackdrop />

  return <div ref={hostRef} aria-hidden="true" className="pointer-events-none absolute inset-0" />
}

export default GlassCanvas
