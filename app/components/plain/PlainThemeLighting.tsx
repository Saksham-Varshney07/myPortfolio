"use client"

import { useLayoutEffect, useRef, type PointerEvent } from "react"
import { animate, motion, useMotionValue, usePresence, useReducedMotion, useSpring, useTransform, type MotionStyle, type MotionValue } from "framer-motion"
import { Moon, Sun } from "lucide-react"
import styles from "./PlainThemeLighting.module.css"

const lampSteps = new Map<string, [number, number]>([
  ["ArrowLeft", [-40, 0]],
  ["ArrowRight", [40, 0]],
  ["ArrowUp", [0, -40]],
  ["ArrowDown", [0, 40]],
])

function cordControl(x: number, y: number) {
  const height = Math.max(0, y)
  const length = Math.max(1, Math.hypot(x, height))
  // Project the sag downwards, perpendicular to the straight line between the anchors.
  const sag = Math.min(154, length * .3) * Math.abs(x) / length
  return {
    x: x / 2 - Math.sign(x) * height / length * sag,
    y: height / 2 + Math.abs(x) / length * sag,
  }
}

export function ThemeSlider({ isDark, progress, onChange }: {
  isDark: boolean
  progress: MotionValue<number>
  onChange: (isDark: boolean) => void
}) {
  const reduceMotion = useReducedMotion()
  const thumb = useTransform(progress, (value) => `${Math.max(0, Math.min(1, value)) * 100}%`)
  const drag = useRef<{ id: number; start: number; left: number; width: number; moved: boolean } | null>(null)

  function commit(dark: boolean) {
    onChange(dark)
    const destination = dark ? 1 : 0
    if (reduceMotion) progress.jump(destination)
    else animate(progress, destination, { type: "spring", stiffness: 350, damping: 32 })
  }

  function finish(event: PointerEvent<HTMLButtonElement>, cancelled = false) {
    const gesture = drag.current
    if (!gesture || gesture.id !== event.pointerId) return
    drag.current = null
    commit(cancelled ? isDark : gesture.moved ? progress.get() >= .5 : !isDark)
  }

  return (
    <button
      type="button"
      role="switch"
      aria-label="Dark mode"
      aria-checked={isDark}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={styles.slider}
      data-tour-box
      onPointerDown={(event) => {
        if (event.button !== 0 || drag.current) return
        const { left, width } = event.currentTarget.getBoundingClientRect()
        drag.current = { id: event.pointerId, start: event.clientX, left, width, moved: false }
        event.currentTarget.setPointerCapture(event.pointerId)
      }}
      onPointerMove={(event) => {
        const gesture = drag.current
        if (!gesture || gesture.id !== event.pointerId) return
        if (Math.abs(event.clientX - gesture.start) > 3) gesture.moved = true
        if (gesture.moved) {
          const offset = (event.clientX - gesture.left) / gesture.width
          progress.jump(Math.min(1, Math.max(0, (offset - .25) * 2)))
        }
      }}
      onPointerUp={(event) => finish(event)}
      onLostPointerCapture={(event) => finish(event, true)}
      onPointerCancel={(event) => finish(event, true)}
      onClick={(event) => { if (event.detail === 0) commit(!isDark) }}
      onKeyDown={(event) => {
        if (!lampSteps.has(event.key)) return
        event.preventDefault()
        commit(event.key === "ArrowRight" || event.key === "ArrowDown")
      }}
    >
      <motion.span className={styles.thumb} style={{ x: thumb }} aria-hidden="true" />
      <Sun className={styles.sun} size={16} aria-hidden="true" />
      <Moon className={styles.moon} size={15} aria-hidden="true" />
    </button>
  )
}

export function PendantLamp({ progress }: { progress: MotionValue<number> }) {
  const [isPresent, removeLamp] = usePresence()
  const x = useMotionValue(0)
  const y = useMotionValue(-80)
  const reduceMotion = useReducedMotion()
  const targetBendX = useTransform([x, y], ([dx, dy]: number[]) => cordControl(dx, dy).x)
  const targetBendY = useTransform([x, y], ([dx, dy]: number[]) => cordControl(dx, dy).y)
  // The cord's middle carries momentum while the bulb remains attached to its end.
  const bendX = useSpring(targetBendX, { stiffness: 180, damping: 23, mass: .9 })
  const bendY = useSpring(targetBendY, { stiffness: 165, damping: 21, mass: .9 })
  const cord = useTransform([x, y, reduceMotion ? targetBendX : bendX, reduceMotion ? targetBendY : bendY], ([dx, dy, cx, cy]: number[]) => {
    const height = Math.max(0, dy)
    const sway = Math.min(90, Math.hypot(dx, height) * .45)
    return {
      x: dx,
      y: height,
      cx: Math.max(Math.min(0, dx) - sway, Math.min(Math.max(0, dx) + sway, cx)),
      cy: Math.max(0, Math.min(height + sway, cy)),
    }
  })
  const cordPath = useTransform(cord, ({ x, y, cx, cy }) => y > 0 ? `M 0 0 Q ${cx} ${cy} ${x} ${y}` : "M 0 0")
  const bulbTilt = useTransform(cord, ({ x, y, cx, cy }) => {
    const tangent = Math.atan2(cx - x, Math.max(1, y - cy)) * 180 / Math.PI
    return Math.max(-24, Math.min(24, tangent * .38))
  })
  const lightX = useTransform(x, (offset) => `calc(50% + ${offset}px)`)
  const lightY = useTransform(y, (offset) => `${offset + 44}px`)
  const stage = useRef<HTMLDivElement>(null)
  const bounds = useRef({ width: 0, height: 0, scale: 1 })
  const restHeight = useRef(0)
  const position = useRef({ x: 0, y: 0 })
  const drag = useRef<{ id: number; pointerX: number; pointerY: number; x: number; y: number } | null>(null)
  const moved = useRef(false)
  const retracting = useRef(false)
  const kickTimer = useRef<number | undefined>(undefined)

  useLayoutEffect(() => {
    const element = stage.current
    if (!element) return
    const measure = () => {
      const width = element.offsetWidth
      const height = element.offsetHeight
      bounds.current = { width, height, scale: element.getBoundingClientRect().width / width || 1 }
      restHeight.current = Math.max(0, Math.min(width < 640 ? 92 : 124, height - 74))
      const offset = position.current
      position.current = {
        x: Math.max(32 - width / 2, Math.min(width / 2 - 32, offset.x)),
        y: Math.max(0, Math.min(height - 74, offset.y)),
      }
    }
    measure()
    position.current.y = restHeight.current
    if (reduceMotion) y.jump(position.current.y)
    else animate(y, position.current.y, { type: "spring", stiffness: 88, damping: 12 })

    const resize = () => {
      window.clearTimeout(kickTimer.current)
      measure()
      if (retracting.current) return
      if (!drag.current) position.current = { x: 0, y: restHeight.current }
      x.jump(position.current.x)
      y.jump(position.current.y)
    }
    window.addEventListener("resize", resize)
    return () => {
      window.clearTimeout(kickTimer.current)
      window.removeEventListener("resize", resize)
      x.stop()
      y.stop()
    }
  }, [reduceMotion, x, y])

  useLayoutEffect(() => {
    if (isPresent) {
      if (retracting.current) {
        retracting.current = false
        animate(x, 0, { type: "spring", stiffness: 94, damping: 9 })
        animate(y, restHeight.current, { type: "spring", stiffness: 88, damping: 12 })
      }
      return
    }

    retracting.current = true
    drag.current = null
    position.current = { x: 0, y: restHeight.current }
    window.clearTimeout(kickTimer.current)
    if (reduceMotion) {
      removeLamp?.()
      return
    }

    const center = animate(x, 0, { duration: .44, ease: "easeOut" })
    const lift = animate(y, -80, { duration: .62, ease: [.4, 0, .65, 1] })
    let cancelled = false
    void lift.then(() => { if (!cancelled) removeLamp?.() })
    return () => {
      cancelled = true
      center.stop()
      lift.stop()
    }
  }, [isPresent, reduceMotion, removeLamp, x, y])

  function place(nextX: number, nextY: number, immediate = false) {
    const { width, height } = bounds.current
    const targetX = Math.max(32 - width / 2, Math.min(width / 2 - 32, nextX))
    const targetY = Math.max(0, Math.min(height - 74, nextY))
    position.current = { x: targetX, y: targetY }
    if (immediate || reduceMotion) {
      x.jump(targetX)
      y.jump(targetY)
    } else {
      animate(x, targetX, { type: "spring", stiffness: 94, damping: 9 })
      animate(y, targetY, { type: "spring", stiffness: 88, damping: 12 })
    }
  }

  function returnToCenter() {
    place(0, restHeight.current)
  }

  function nudge() {
    if (reduceMotion) return
    window.clearTimeout(kickTimer.current)
    place(x.get() <= 0 ? 26 : -26, restHeight.current - 5)
    kickTimer.current = window.setTimeout(returnToCenter, 180)
  }

  function startDrag(event: PointerEvent<HTMLButtonElement>) {
    if (event.button !== 0 || drag.current) return
    window.clearTimeout(kickTimer.current)
    place(x.get(), y.get(), true)
    drag.current = {
      id: event.pointerId,
      pointerX: event.clientX,
      pointerY: event.clientY,
      ...position.current,
    }
    moved.current = false
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function moveDrag(event: PointerEvent<HTMLButtonElement>) {
    const activeDrag = drag.current
    if (!activeDrag || activeDrag.id !== event.pointerId) return
    const dx = (event.clientX - activeDrag.pointerX) / bounds.current.scale
    const dy = (event.clientY - activeDrag.pointerY) / bounds.current.scale
    if (Math.hypot(dx, dy) > 3) moved.current = true
    if (moved.current) place(activeDrag.x + dx, activeDrag.y + dy, true)
  }

  function endDrag(event: PointerEvent<HTMLButtonElement>) {
    if (drag.current?.id !== event.pointerId) return
    drag.current = null
    returnToCenter()
  }

  return (
    <motion.div ref={stage} className={styles.lighting} style={{ "--light-x": lightX, "--light-y": lightY } as MotionStyle}>
      <motion.div className={styles.shade} style={{ opacity: progress }} aria-hidden="true" />
      <svg className={styles.cord} aria-hidden="true">
        <motion.path d={cordPath} />
        <motion.path d={cordPath} />
      </svg>
      <motion.button
        type="button"
        className={styles.bulb}
        style={{ x, y, rotate: bulbTilt }}
        aria-label="Move hanging light bulb"
        disabled={!isPresent}
        title="Drag the bulb or use the arrow keys"
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onLostPointerCapture={endDrag}
        onPointerCancel={endDrag}
        onClick={(event) => {
          if (event.detail === 0 || !moved.current) nudge()
        }}
        onKeyDown={(event) => {
          const move = lampSteps.get(event.key)
          if (!move) return
          event.preventDefault()
          window.clearTimeout(kickTimer.current)
          place(position.current.x + move[0], position.current.y + move[1])
          kickTimer.current = window.setTimeout(returnToCenter, 400)
        }}
      >
        <span className={styles.socket} aria-hidden="true" />
        <span className={styles.glass} aria-hidden="true">
          <span className={styles.filament} />
        </span>
      </motion.button>
    </motion.div>
  )
}
