"use client"

import { motion, useDragControls } from "framer-motion"
import { useVisitorCount } from "@/lib/useVisitorCount"

export default function VisitorWidget() {
  const count = useVisitorCount()
  const dragControls = useDragControls()

  return (
    <motion.div
      drag
      dragControls={dragControls}
      dragListener={false}
      dragMomentum={false}
      dragElastic={0}
      className="relative select-none"
      style={{ zIndex: 5, width: 200 }}
    >
      <div className="widget-handle" onPointerDown={(e) => dragControls.start(e)}>
        <div style={{ width: 24, height: 2, borderRadius: 1, background: "var(--text-faint)" }} />
      </div>

      <div className="widget-body px-4 py-3">
        <p className="font-mono text-[9px] uppercase tracking-[0.12em] mb-1.5" style={{ color: "var(--text-muted)" }}>
          Visitors
        </p>
        <p className="text-[28px] font-semibold leading-none" style={{ color: "var(--text-primary)" }}>
          {count !== null ? count.toLocaleString() : "—"}
        </p>
        <p className="font-mono text-[9px] mt-1.5" style={{ color: "var(--text-muted)" }}>
          total visits
        </p>
      </div>
    </motion.div>
  )
}
