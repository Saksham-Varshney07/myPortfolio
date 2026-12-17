"use client"

import { useEffect, useRef, type RefObject } from "react"
import Lenis from "lenis"
import "lenis/dist/lenis.css"
import styles from "./PlainPortfolio.module.css"

export default function PlainViewEffects({ pageRef }: { pageRef: RefObject<HTMLDivElement | null> }) {
  const cursorRef = useRef<SVGSVGElement>(null)

  useEffect(() => {
    const page = pageRef.current
    if (!page) return

    const scroll = new Lenis({ eventsTarget: page, autoRaf: true, lerp: 0.14 })
    return () => scroll.destroy()
  }, [pageRef])

  useEffect(() => {
    const page = pageRef.current
    const cursor = cursorRef.current
    if (!page || !cursor) return

    const supportsCursor = window.matchMedia(
      "(any-pointer: fine) and (any-hover: hover) and (prefers-reduced-motion: no-preference)"
    )
    let frame: number | null = null
    let previousTime = 0
    let position = { x: 0, y: 0 }
    let target = position

    function hide() {
      page?.removeAttribute("data-custom-cursor")
      if (frame !== null) cancelAnimationFrame(frame)
      frame = null
    }

    function paint() {
      cursor?.style.setProperty("transform", "translate3d(" + (position.x - 2) + "px, " + (position.y - 2) + "px, 0)")
    }

    function animate(time: number) {
      const weight = 1 - Math.exp(-Math.min(time - previousTime, 32) / 23)
      previousTime = time
      position = {
        x: position.x + (target.x - position.x) * weight,
        y: position.y + (target.y - position.y) * weight,
      }
      if (Math.hypot(target.x - position.x, target.y - position.y) < 0.4) {
        position = target
        paint()
        frame = null
        return
      }
      paint()
      frame = requestAnimationFrame(animate)
    }

    function move(event: PointerEvent) {
      if (!supportsCursor.matches || event.pointerType !== "mouse" ||
        (event.target instanceof Element && event.target.closest("dialog, input, textarea, select, [contenteditable]"))) {
        hide()
        return
      }

      target = { x: event.clientX, y: event.clientY }
      if (!page?.hasAttribute("data-custom-cursor")) {
        position = target
        paint()
        page?.setAttribute("data-custom-cursor", "")
      } else if (frame === null) {
        previousTime = performance.now()
        frame = requestAnimationFrame(animate)
      }
    }

    page.addEventListener("pointermove", move)
    page.addEventListener("pointerleave", hide)
    window.addEventListener("blur", hide)
    supportsCursor.addEventListener("change", hide)
    return () => {
      hide()
      page.removeEventListener("pointermove", move)
      page.removeEventListener("pointerleave", hide)
      window.removeEventListener("blur", hide)
      supportsCursor.removeEventListener("change", hide)
    }
  }, [pageRef])

  return (
    <svg ref={cursorRef} aria-hidden="true" focusable="false" className={styles.cursor} viewBox="0 0 23 27">
      <path d="M2 2 21 16l-9 1.2L7.5 25Z" />
    </svg>
  )
}
