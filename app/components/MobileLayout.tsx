"use client"

import { useEffect, useState } from "react"
import { Sun, Moon, FileText, Eye } from "lucide-react"
import Hero from "./Hero"
import Experience from "./sections/Experience"
import Projects from "./sections/Projects"

import Contact from "./sections/Contact"
import Resume from "./sections/Resume"
import { siteConfig } from "@/config/siteConfig"
import { useVisitorCount } from "@/lib/useVisitorCount"


const NAV = [
  { id: "about",      label: "About" },
  { id: "experience", label: "Experience" },
  { id: "projects",   label: "Projects" },
  { id: "contact",    label: "Contact" },
  { id: "resume",     label: "Resume" },
]

export default function MobileLayout({
  onSwitchMode,
  switchingMode = false,
}: {
  onSwitchMode?: (mode: "desktop" | "plain") => void
  switchingMode?: boolean
}) {
  const [time, setTime] = useState("")
  const [activeId, setActiveId] = useState("about")
  const [isLightMode, setIsLightMode] = useState(false)
  const visits = useVisitorCount()

  const BORDER = isLightMode ? "1px solid rgba(0,0,0,0.1)" : "1px solid rgba(255,255,255,0.07)"

  useEffect(() => {
    const update = () => {
      const now = new Date()
      setTime(now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false }))
    }
    update()
    const id = setInterval(update, 30_000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id)
          }
        })
      },
      { 
        threshold: 0,
        rootMargin: "-100px 0px -60% 0px" // Triggers when the top of a section reaches the top third of the screen
      }
    )

    NAV.forEach(({ id }) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })

    return () => observer.disconnect()
  }, [])

  const scrollTo = (id: string) => {
    const el = document.getElementById(id)
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 90
      window.scrollTo({ top, behavior: "smooth" })
    }
  }

  return (
    <div 
      className="desktop-bg" 
      data-mobile-theme={isLightMode ? "light" : undefined}
      inert={switchingMode}
      style={{ 
        minHeight: "100dvh", 
        color: "var(--foreground)", 
        background: isLightMode ? "#f7f7f7" : undefined,
        backgroundImage: isLightMode ? "none" : undefined
      }}
    >

      <header
        className="sticky top-0 z-50 flex items-center justify-between px-5"
        style={{ height: 44, background: isLightMode ? "rgba(255,255,255,0.96)" : "rgba(11,11,11,0.96)", borderBottom: BORDER, backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)" }}
      >
        <span className="font-mono text-[11px] font-semibold uppercase tracking-widest" style={{ color: "var(--text-primary)" }}>
          {siteConfig.personal.initials}
        </span>
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Visitor Counter on Mobile Header */}
          <div
            className="flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono font-bold cursor-default"
            style={{
              background: isLightMode ? "rgba(0,0,0,0.04)" : "rgba(255,255,255,0.06)",
              border: isLightMode ? "1.5px solid #000000" : "1.5px solid rgba(255,255,255,0.4)",
              color: "var(--text-primary)",
            }}
            title="Total Visitors"
          >
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
            </span>
            <Eye size={11} strokeWidth={2.2} style={{ color: "var(--text-primary)" }} />
            <span className="font-bold" style={{ color: "var(--text-primary)" }}>
              {visits !== null ? visits.toLocaleString() : "..."}
            </span>
          </div>

          {onSwitchMode && (
            <button
              onClick={() => onSwitchMode("plain")}
              className="flex items-center justify-center w-7 h-7 rounded hover:bg-white/10 transition-colors cursor-pointer"
              style={{ color: "var(--text-primary)" }}
              aria-label="Switch to Plain View"
              title="Plain View"
            >
              <FileText size={15} />
            </button>
          )}
          <button onClick={() => setIsLightMode(!isLightMode)} className="focus:outline-none flex items-center justify-center cursor-pointer" style={{ color: "var(--text-primary)" }}>
            {isLightMode ? <Moon size={14} /> : <Sun size={14} />}
          </button>
          <span className="font-mono text-[11px] font-bold" style={{ color: "var(--text-primary)" }}>
            {time}
          </span>
        </div>
      </header>

      <nav
        className="sticky z-40 flex items-center gap-5 px-5 overflow-x-auto"
        style={{ top: 44, height: 36, background: isLightMode ? "rgba(255,255,255,0.96)" : "rgba(11,11,11,0.96)", borderBottom: BORDER, backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)", scrollbarWidth: "none", overscrollBehaviorX: "contain" }}
      >
        {NAV.map(({ id, label }) => (
          <button
            key={id}
            onClick={() => scrollTo(id)}
            className="font-mono text-[10px] uppercase tracking-widest whitespace-nowrap transition-colors pb-px"
            style={{
              color: activeId === id ? "var(--text-primary)" : "var(--text-muted)",
              borderBottom: activeId === id ? `1px solid var(--text-primary)` : "1px solid transparent",
            }}
          >
            {label}
          </button>
        ))}
      </nav>

      {/* Sections */}
      <section id="about" style={{ borderBottom: BORDER }}>
        <Hero />
      </section>

      <section id="experience" style={{ borderBottom: BORDER }}>
        <Experience compact />
      </section>

      <section id="projects" style={{ borderBottom: BORDER }}>
        <Projects compact />
      </section>

      <section id="contact" style={{ borderBottom: BORDER }}>
        <Contact compact />
      </section>

      <section id="resume" style={{ borderBottom: BORDER }}>
        <Resume compact />
      </section>

      <footer className="px-6 py-8 text-center">
        <p className="font-mono text-[10px] uppercase tracking-widest" style={{ color: "var(--text-faint)" }}>
          {siteConfig.personal.fullName} · {new Date().getFullYear()}
        </p>
      </footer>
    </div>
  )
}
