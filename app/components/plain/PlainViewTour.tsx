"use client"

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react"
import blueprint from "../DesktopBlueprint.module.css"
import styles from "./PlainViewTour.module.css"

const LEAD_IN = 400
const BOTTOM_HOLD = 430
const SCROLL_KEYS = ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "]

interface Scene {
  width: number
  height: number
  distance: number
  scrollDuration: number
  revealDuration: number
  boxes: { x: number; y: number; width: number; height: number; delay: number }[]
}

const scrollTo = (top: number) => window.scrollTo({ top, behavior: "instant" })
const easeScroll = (progress: number) => (1 - Math.cos(Math.PI * progress)) / 2

export default function PlainViewTour({ phase, onPhaseChange }: {
  phase: "drawing" | "reveal"
  onPhaseChange: (phase: "drawing" | "reveal" | null) => void
}) {
  const [scene, setScene] = useState<Scene | null>(null)
  const sceneRef = useRef<Scene | null>(null)
  const overlay = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const page = overlay.current?.parentElement
    if (!page) return
    const targets = Array.from(page.querySelectorAll("[data-tour-box]"))
    const mobile = window.matchMedia("(max-width: 767px)")
    const measure = () => {
      const pageBounds = page.getBoundingClientRect()
      const distance = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
      const scrollDuration = mobile.matches ? 2450 : Math.min(5400, Math.max(3000, distance * 1.32))
      const revealDuration = mobile.matches ? 1850 : Math.min(3600, Math.max(2450, distance * .9))
      const boxes = targets.map((element, index) => {
        const { left, top, width, height } = element.getBoundingClientRect()
        const x = left - pageBounds.left
        const y = top - pageBounds.top
        // Invert the scroll easing to start drawing just before the box comes into view.
        const progress = distance ? Math.max(0, Math.min(1, (y - window.innerHeight * .84) / distance)) : 0
        const arrivesAt = Math.acos(1 - 2 * progress) / Math.PI
        const delay = progress ? LEAD_IN + arrivesAt * scrollDuration - 200 : 160 + index * 68
        return { x, y, width, height, delay }
      })
      const next = { width: pageBounds.width, height: pageBounds.height, distance, scrollDuration, revealDuration, boxes }
      sceneRef.current = next
      setScene(next)
    }

    scrollTo(0)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(page)
    targets.forEach((target) => observer.observe(target))
    window.addEventListener("resize", measure)
    return () => {
      observer.disconnect()
      window.removeEventListener("resize", measure)
    }
  }, [])

  useEffect(() => {
    let started: number | undefined
    let frame = requestAnimationFrame(function advance(now) {
      started ??= now
      const layout = sceneRef.current
      if (!layout) {
        onPhaseChange(null)
        return
      }
      const elapsed = now - started
      if (phase === "drawing") {
        const progress = Math.max(0, Math.min(1, (elapsed - LEAD_IN) / layout.scrollDuration))
        scrollTo(layout.distance * easeScroll(progress))

        if (elapsed >= LEAD_IN + layout.scrollDuration + BOTTOM_HOLD) {
          onPhaseChange("reveal")
          return
        }
      } else {
        const progress = Math.min(1, elapsed / layout.revealDuration)
        const remaining = 1 - easeScroll(progress)
        const feather = 12 * window.innerHeight / layout.height
        // The same easing drives both the scroll position and the reveal edge.
        const edge = (100 + feather) * remaining - feather
        overlay.current?.style.setProperty("--reveal-edge", `${edge}%`)
        overlay.current?.style.setProperty("--reveal-feather", `${feather}%`)
        scrollTo(layout.distance * remaining)
        if (progress === 1) {
          onPhaseChange(null)
          return
        }
      }
      frame = requestAnimationFrame(advance)
    })
    return () => cancelAnimationFrame(frame)
  }, [phase, onPhaseChange])

  const skip = useCallback(() => {
    scrollTo(0)
    onPhaseChange(null)
  }, [onPhaseChange])

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    const preventScroll = (event: Event) => event.preventDefault()
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault()
        skip()
      } else if (SCROLL_KEYS.includes(event.key) && !(event.target instanceof HTMLButtonElement)) {
        event.preventDefault()
      }
    }
    const handlePreference = () => { if (motion.matches) skip() }
    handlePreference()
    motion.addEventListener("change", handlePreference)
    window.addEventListener("keydown", handleKey)
    window.addEventListener("wheel", preventScroll, { passive: false })
    window.addEventListener("touchmove", preventScroll, { passive: false })
    return () => {
      motion.removeEventListener("change", handlePreference)
      window.removeEventListener("keydown", handleKey)
      window.removeEventListener("wheel", preventScroll)
      window.removeEventListener("touchmove", preventScroll)
    }
  }, [skip])

  const hero = scene?.boxes[0]
  return (
    <div ref={overlay} className={styles.tour} data-plain-tour={phase}>
      {scene && (
        <svg className={styles.wireframe} viewBox={`0 0 ${scene.width} ${scene.height}`} preserveAspectRatio="none" aria-hidden="true">
          {hero && (
            <g className={styles.guides}>
              {[hero.x, scene.width / 2, hero.x + hero.width].map((x) => (
                <line key={x} className={blueprint.verticalGuide} x1={x} x2={x} y2={scene.height} />
              ))}
              <line className={blueprint.horizontalGuide} x2={scene.width} y1={hero.y} y2={hero.y} />
            </g>
          )}
          {scene.boxes.map(({ x, y, width, height, delay }, index) => (
            <g key={index} transform={`translate(${x} ${y})`} style={{ "--draw": `${delay}ms` } as CSSProperties}>
              <g className={blueprint.grow}>
                <rect className={blueprint.outline} width={width} height={height} pathLength="1" />
                <g className={blueprint.anchors}>
                  <rect x="-2" y="-2" width="4" height="4" />
                  <rect x={width - 2} y="-2" width="4" height="4" />
                  <rect x="-2" y={height - 2} width="4" height="4" />
                  <rect x={width - 2} y={height - 2} width="4" height="4" />
                </g>
              </g>
              {height >= 110 && width >= 110 && (
                <g className={blueprint.measurement} transform={`translate(${width - 40} 12)`}>
                  <rect x="-34" y="-8" width="68" height="16" rx="3" />
                  <text textAnchor="middle" dominantBaseline="central">
                    {Math.round(width)} × {Math.round(height)}
                  </text>
                </g>
              )}
            </g>
          ))}
        </svg>
      )}
      <button type="button" className={styles.skip} onClick={skip}>Skip intro</button>
    </div>
  )
}
