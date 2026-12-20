const mix = (from: number, to: number, progress: number) => from + (to - from) * progress
const ease = (progress: number) => progress * progress * (3 - 2 * progress)

export function animateWindowClose(source: HTMLElement, dockButton: HTMLElement | null, workspace?: HTMLElement) {
  const layer = workspace?.parentElement ?? source.parentElement?.parentElement
  if (!layer || !dockButton || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false

  const sourceRect = source.getBoundingClientRect()
  const workspaceRect = workspace?.getBoundingClientRect()
  const left = Math.max(sourceRect.left, workspaceRect?.left ?? 0)
  const top = Math.max(sourceRect.top, workspaceRect?.top ?? 0)
  const width = Math.min(sourceRect.right, workspaceRect?.right ?? window.innerWidth) - left
  const height = Math.min(sourceRect.bottom, workspaceRect?.bottom ?? window.innerHeight) - top
  if (width <= 0 || height <= 0) return false

  const icon = dockButton.querySelector("svg") ?? dockButton
  const target = icon.getBoundingClientRect()
  const centerX = target.left + target.width / 2
  const centerY = target.top + target.height / 2
  const towardBottom = centerY >= top + height / 2

  // Keep the visible part of the window in a fixed layer while the real window closes.
  const overlay = document.createElement("div")
  overlay.dataset.windowClosing = dockButton.id
  overlay.setAttribute("aria-hidden", "true")
  overlay.inert = true
  Object.assign(overlay.style, {
    position: "fixed",
    zIndex: "101",
    pointerEvents: "none",
    overflow: "hidden",
    transformOrigin: "top left",
    left: `${left}px`,
    top: `${top}px`,
    width: `${width}px`,
    height: `${height}px`,
  })

  const copy = source.cloneNode(true) as HTMLElement
  copy.removeAttribute("id")
  copy.querySelectorAll("[id]").forEach((element) => element.removeAttribute("id"))
  Object.assign(copy.style, {
    position: "absolute",
    margin: "0",
    left: `${sourceRect.left - left}px`,
    top: `${sourceRect.top - top}px`,
    width: `${sourceRect.width}px`,
    height: `${sourceRect.height}px`,
  })
  overlay.append(copy)
  layer.append(overlay)

  const originalElements = source.querySelectorAll("*")
  copy.querySelectorAll("*").forEach((element, index) => {
    const original = originalElements[index]
    if (original.scrollTop) element.scrollTop = original.scrollTop
    if (original.scrollLeft) element.scrollLeft = original.scrollLeft
  })

  // The dock-facing edge collapses first, pulling a curved outline behind it.
  const keyframes = Array.from({ length: 31 }, (_, frame) => {
    const progress = frame / 30
    const tail = ease(progress ** 1.5)
    const leading = ease(progress ** 0.65)
    const nextTop = mix(top, centerY - 3, towardBottom ? tail : leading)
    const nextBottom = mix(top + height, centerY + 3, towardBottom ? leading : tail)
    const rows = Array.from({ length: 11 }, (_, row) => {
      const fraction = row / 10
      const pull = mix(tail, leading, ease(towardBottom ? fraction : 1 - fraction))
      return {
        fraction,
        left: mix(left, centerX - 4, pull),
        right: mix(left + width, centerX + 4, pull),
      }
    })
    const nextLeft = Math.min(...rows.map((row) => row.left))
    const nextWidth = Math.max(...rows.map((row) => row.right)) - nextLeft
    const points = [
      ...rows.map(({ fraction, left }) => `${100 * (left - nextLeft) / nextWidth}% ${100 * fraction}%`),
      ...rows.reverse().map(({ fraction, right }) => `${100 * (right - nextLeft) / nextWidth}% ${100 * fraction}%`),
    ]
    return {
      transform: `translate(${nextLeft - left}px, ${nextTop - top}px) scale(${nextWidth / width}, ${(nextBottom - nextTop) / height})`,
      clipPath: `polygon(${points.join(",")})`,
      opacity: 1 - ease(Math.max(0, (progress - .82) / .18)),
    }
  })
  const animation = overlay.animate(keyframes, { duration: 530, fill: "both" })
  void animation.finished.then(() => {
    if (icon.isConnected) icon.animate([{ scale: 1 }, { scale: 1.17 }, { scale: 1 }], { duration: 180, easing: "ease-out" })
  }, () => {}).finally(() => overlay.remove())
  return true
}
