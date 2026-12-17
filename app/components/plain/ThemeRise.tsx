import type { CSSProperties } from "react"
import styles from "./ThemeRise.module.css"

export type PlainTheme = "light" | "dark"

export const THEME_RISE_DURATION = 920

export default function ThemeRise({ theme }: { theme: PlainTheme }) {
  return (
    <div
      className={styles.scene}
      data-celestial={theme === "light" ? "sun" : "moon"}
      style={{ "--rise-duration": THEME_RISE_DURATION + "ms" } as CSSProperties}
      aria-hidden="true"
    >
      <div className={styles.sky}>
        <div className={styles.orb}>
          <div className={styles.sphere} />
        </div>
      </div>
      <div className={styles.horizon} />
    </div>
  )
}
