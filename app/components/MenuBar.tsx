"use client"

import { useState, useEffect } from "react"
import { Eye, CalendarDays, Clock, Monitor } from "lucide-react"
import { siteConfig } from "@/config/siteConfig"
import { useVisitorCount } from "@/lib/useVisitorCount"

interface MenuBarProps {
  focusedApp: string | null
  onModeChange?: (mode: "desktop" | "plain") => void
}

export default function MenuBar({
  focusedApp,
}: MenuBarProps) {
  const [timeStr, setTimeStr] = useState("")
  const [dateStr, setDateStr] = useState("")
  const visits = useVisitorCount()

  useEffect(() => {
    const update = () => {
      const now = new Date()
      setTimeStr(now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false }))
      setDateStr(now.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }))
    }
    update()
    const timer = setInterval(update, 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <div
      data-blueprint="menu"
      className="fixed top-0 left-0 right-0 h-7 z-[100] flex items-center justify-between px-3 sm:px-4 select-none"
      style={{
        background: "var(--menubar-bg)",
        borderBottom: "var(--menubar-border-bottom, 1px solid var(--window-border-unfocused))",
        color: "var(--text-primary)",
      }}
    >
      {/* Left: Brand & Focused App */}
      <div className="flex items-center gap-2 sm:gap-3">
        <span className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-widest cursor-pointer" style={{ color: "var(--text-primary)" }}>
          {siteConfig.personal.fullName}
        </span>
        <span className="font-bold text-[11px]" style={{ color: "var(--text-primary)" }}>|</span>
        <span className="hidden xs:flex items-center gap-1.5 font-mono text-[11px] font-bold tracking-wide" style={{ color: "var(--text-primary)" }}>
          {focusedApp ? null : <Monitor size={12} strokeWidth={2.2} />}
          {focusedApp ?? "Desktop"}
        </span>
      </div>

      {/* Right: System Status, Visitor Counter & Clock */}
      <div className="flex items-center gap-2 sm:gap-3 font-mono text-[11px] font-bold" style={{ color: "var(--text-primary)" }}>
        {/* Live Visitor Counter */}
        <div
          className="flex items-center gap-1.5 px-2 py-0.5 rounded cursor-default select-none transition-colors"
          style={{
            background: "var(--item-separator)",
            border: "1.5px solid var(--text-primary)",
            color: "var(--text-primary)",
          }}
          title="Total Visitors across the world"
        >
          <span className="relative flex h-1.5 w-1.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
          </span>
          <Eye size={12} strokeWidth={2.2} style={{ color: "var(--text-primary)" }} />
          <span className="font-bold tracking-tight" style={{ color: "var(--text-primary)" }}>
            {visits !== null ? visits.toLocaleString() : "..."}
          </span>
          <span className="hidden lg:inline text-[9px] font-bold uppercase tracking-wider" style={{ color: "var(--text-primary)" }}>
            visitors
          </span>
        </div>

        <span className="hidden sm:flex items-center gap-1.5 font-bold" style={{ color: "var(--text-primary)" }}>
          <CalendarDays size={12} strokeWidth={2.2} /> {dateStr}
        </span>
        <span className="flex items-center gap-1.5 font-bold" style={{ color: "var(--text-primary)" }}>
          <Clock size={12} strokeWidth={2.2} /> {timeStr}
        </span>
      </div>
    </div>
  )
}
