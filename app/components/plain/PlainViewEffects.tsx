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
    const measureZoom = () => cursor.getBoundingClientRect().width / parseFloat(getComputedStyle(cursor).width) || 1
    let zoom = measureZoom()

    function hide() {
      page?.removeAttribute("data-custom-cursor")
    }

    function updateZoom() {
      zoom = measureZoom()
      hide()
    }

    function move(event: PointerEvent) {
      if (!supportsCursor.matches || event.pointerType !== "mouse" ||
        (event.target instanceof Element && event.target.closest("dialog, input, textarea, select, [contenteditable]"))) {
        hide()
        return
      }

      // Pointer events report viewport pixels, while the cursor inherits the body's CSS zoom.
      cursor?.style.setProperty("transform", `translate3d(${event.clientX / zoom}px, ${event.clientY / zoom}px, 0)`)
      if (!page?.hasAttribute("data-custom-cursor")) {
        page?.setAttribute("data-custom-cursor", "")
      }
    }

    page.addEventListener("pointermove", move)
    page.addEventListener("pointerleave", hide)
    window.addEventListener("blur", hide)
    window.addEventListener("resize", updateZoom)
    supportsCursor.addEventListener("change", hide)
    return () => {
      hide()
      page.removeEventListener("pointermove", move)
      page.removeEventListener("pointerleave", hide)
      window.removeEventListener("blur", hide)
      window.removeEventListener("resize", updateZoom)
      supportsCursor.removeEventListener("change", hide)
    }
  }, [pageRef])

  return (
    <svg ref={cursorRef} aria-hidden="true" focusable="false" className={styles.cursor} viewBox="0 0 23 27">
      <path d="M0 0 19 14l-9 1.2L5.5 23Z" />
    </svg>
  )
}
