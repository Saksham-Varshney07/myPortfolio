"use client"

import { useEffect, useId, useLayoutEffect, useState, type CSSProperties, type RefObject } from "react"
import styles from "./DesktopBlueprint.module.css"

const DURATION = 2680
const DESKTOP_TARGETS = ["menu", "dock", "reading", "status", "about", "themes", "calendar", "activity"] as const
const MOBILE_TARGETS = ["theme-toggle", "view-toggle", "about", "experience", "dock"] as const
type Target = (typeof DESKTOP_TARGETS)[number] | (typeof MOBILE_TARGETS)[number]

interface Box {
  target: Target
  x: number
  y: number
  width: number
  height: number
}

interface Scene {
  width: number
  height: number
  boxes: Box[]
}

export default function DesktopBlueprint({ desktopRef, onComplete, mobile }: {
  desktopRef: RefObject<HTMLDivElement | null>
  onComplete: () => void
  mobile: boolean
}) {
  const id = useId()
  const [scene, setScene] = useState<Scene | null>(null)
  const targetOrder: readonly Target[] = mobile ? MOBILE_TARGETS : DESKTOP_TARGETS
  const drawDelay = (target: Target) => 260 + targetOrder.indexOf(target) * 112
  const revealDelay = (target: Target) => 1550 + targetOrder.indexOf(target) * 64

  useLayoutEffect(() => {
    const desktop = desktopRef.current
    if (!desktop) return

    const targets = targetOrder.flatMap((target) => {
      const element = desktop.querySelector(`[data-blueprint="${target}"]`)
      return element ? [{ target, element }] : []
    })
    const workspace = mobile ? desktop.querySelector("main") : null
    function measure() {
      const workspaceBottom = workspace?.getBoundingClientRect().bottom ?? window.innerHeight
      const boxes = targets.map(({ target, element }) => {
        const { x, y, width, height } = element.getBoundingClientRect()
        const visibleHeight = mobile && target !== "dock" ? Math.min(height, workspaceBottom - y) : height
        return { target, x, y, width, height: visibleHeight }
      }).filter(({ y, height, width }) => width > 0 && height > 0 && y < window.innerHeight)
      setScene({ width: window.innerWidth, height: window.innerHeight, boxes })
    }

    measure()
    const observer = new ResizeObserver(measure)
    targets.forEach(({ element }) => observer.observe(element))
    if (workspace) observer.observe(workspace)
    window.addEventListener("resize", measure)
    return () => {
      observer.disconnect()
      window.removeEventListener("resize", measure)
    }
  }, [desktopRef, mobile, targetOrder])

  useEffect(() => {
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)")
    const handleMotionPreference = (event: MediaQueryListEvent) => {
      if (event.matches) onComplete()
    }
    const skipOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      event.preventDefault()
      event.stopImmediatePropagation()
      onComplete()
    }
    const timeout = window.setTimeout(onComplete, DURATION)
    window.addEventListener("keydown", skipOnEscape, true)
    motionPreference.addEventListener("change", handleMotionPreference)
    return () => {
      window.clearTimeout(timeout)
      window.removeEventListener("keydown", skipOnEscape, true)
      motionPreference.removeEventListener("change", handleMotionPreference)
    }
  }, [onComplete])

  const leftGuide = scene?.boxes.find((box) => box.target === (mobile ? "about" : "reading"))
  const rightGuide = mobile ? leftGuide : scene?.boxes.find((box) => box.target === "status")
  const topGuide = scene?.boxes.find((box) => box.target === (mobile ? "dock" : "menu"))

  return (
    <div className={styles.overlay} data-mobile-blueprint={mobile || undefined}>
      {scene ? (
        <svg className={styles.scene} viewBox={`0 0 ${scene.width} ${scene.height}`} aria-hidden="true">
          <defs>
            <linearGradient id={`${id}-reveal`}>
              <stop offset="74%" stopColor="black" />
              <stop offset="100%" stopColor="black" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={`${id}-glint`}>
              <stop stopColor="#a2c9ee" stopOpacity="0" />
              <stop offset="50%" stopColor="#a2c9ee" stopOpacity=".36" />
              <stop offset="100%" stopColor="#a2c9ee" stopOpacity="0" />
            </linearGradient>
            {scene.boxes.map(({ target, x, y, width, height }) => (
              <clipPath key={target} id={`${id}-${target}`}>
                <rect x={x} y={y} width={width} height={height} />
              </clipPath>
            ))}
            <mask id={`${id}-canvas`} maskUnits="userSpaceOnUse" x="0" y="0" width={scene.width} height={scene.height}>
              <rect width={scene.width} height={scene.height} fill="white" />
              {scene.boxes.map(({ target, x, y, width, height }) => (
                <g key={target} clipPath={`url(#${id}-${target})`}>
                  <rect
                    className={styles.sweep}
                    style={{ animationDelay: `${revealDelay(target)}ms` }}
                    x={x} y={y} width={width * 1.4} height={height}
                    fill={`url(#${id}-reveal)`}
                  />
                </g>
              ))}
            </mask>
          </defs>

          <rect className={styles.canvas} width={scene.width} height={scene.height} mask={`url(#${id}-canvas)`} />
          <g className={styles.guides}>
            {[leftGuide?.x, scene.width / 2, rightGuide && rightGuide.x + rightGuide.width].map((x, index) =>
              x === undefined ? null : (
                <line key={index} className={styles.verticalGuide} x1={x} x2={x} y2={scene.height} />
              ),
            )}
            {[mobile ? topGuide?.y : topGuide?.height, leftGuide?.y].map((y, index) =>
              y === undefined ? null : (
                <line key={index} className={styles.horizontalGuide} x2={scene.width} y1={y} y2={y} />
              ),
            )}
          </g>

          {scene.boxes.map(({ target, x, y, width, height }) => {
            const timing = {
              "--draw": `${drawDelay(target)}ms`,
              "--reveal": `${revealDelay(target)}ms`,
            } as CSSProperties
            const labelX = target === "menu" ? 78 : width / 2
            const labelY = y + height + 23 < scene.height ? height + 13 : height - 15

            return (
              <g key={target} style={timing} data-blueprint-outline={target}>
                <g clipPath={`url(#${id}-${target})`}>
                  <rect
                    className={styles.glint}
                    x={x - width * 0.2} y={y} width={width * 0.2} height={height}
                    style={{ "--travel": `${width * 1.4}px` } as CSSProperties}
                    fill={`url(#${id}-glint)`}
                  />
                </g>
                <g transform={`translate(${x} ${y})`}>
                  <g className={styles.selection}>
                    <g className={styles.grow}>
                      <rect className={styles.outline} width={width} height={height} pathLength="1" />
                      <g className={styles.anchors}>
                        <rect x="-2" y="-2" width="4" height="4" />
                        <rect x={width - 2} y="-2" width="4" height="4" />
                        <rect x="-2" y={height - 2} width="4" height="4" />
                        <rect x={width - 2} y={height - 2} width="4" height="4" />
                      </g>
                    </g>
                    {(!mobile || (width >= 84 && height >= 36)) && <g className={styles.measurement} transform={`translate(${labelX} ${labelY})`}>
                      <rect x="-34" y="-8" width="68" height="16" rx="3" />
                      <text textAnchor="middle" dominantBaseline="central">
                        {Math.round(width)} × {Math.round(height)}
                      </text>
                    </g>}
                  </g>
                </g>
              </g>
            )
          })}
        </svg>
      ) : <div className={styles.blank} />}
      <button type="button" className={styles.skip} onClick={onComplete}>Skip intro</button>
    </div>
  )
}
