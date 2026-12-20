"use client"

import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react"
import Image from "next/image"
import { ArrowUpRight, Braces, Download, Eye, FileText, Github, Linkedin, Lock, Mail, MapPin, Maximize2, Minus, Moon, Play, Sun, X } from "lucide-react"
import { SiLeetcode, SiX } from "react-icons/si"
import { experience, type ExperienceItem, type RedactedOfferMeta } from "@/config/experience"
import { projects } from "@/config/projects"
import { siteConfig } from "@/config/siteConfig"
import { windows, type WindowId } from "@/config/windows"
import { formatRevealingLabel, useRevealCountdown } from "@/lib/countdown"
import { animateWindowClose } from "@/lib/animateWindowClose"
import { useVisitorCount } from "@/lib/useVisitorCount"
import { ExperienceDetails } from "./modals/ExperienceModal"
import styles from "./MobileLayout.module.css"

const { personal, social, contact, resumeLink } = siteConfig
const profiles = [
  { label: "GitHub", url: social.github, Icon: Github },
  { label: "LinkedIn", url: social.linkedin, Icon: Linkedin },
  { label: "X", url: social.twitter, Icon: SiX },
  { label: "LeetCode", url: social.leetcode, Icon: SiLeetcode },
]
const roleGroups = [
  { title: "Upcoming roles", roles: experience.filter((item) => item.redacted) },
  { title: "Past roles", roles: experience.filter((item) => !item.redacted) },
]

function MobileSocialLinks() {
  return (
    <div className={`${styles.links} ${styles.socialLinks}`}>
      {profiles.map(({ label, url, Icon }) => (
        <a key={label} href={url} target="_blank" rel="noreferrer" aria-label={label}>
          <Icon size={21} aria-hidden="true" />
        </a>
      ))}
    </div>
  )
}

function MobileAbout() {
  const visits = useVisitorCount()

  return (
    <div className={styles.stack}>
      <div className={styles.identity}>
        <Image className={styles.avatar} src={personal.avatar} alt="" width={64} height={64} />
        <div>
          <h1>{personal.fullName}</h1>
          <p>{personal.shortRole}</p>
        </div>
      </div>
      <div className={styles.status}>
        <span><MapPin size={14} aria-hidden="true" />{personal.location}</span>
        {visits !== null && <span><Eye size={14} aria-hidden="true" />{visits.toLocaleString()} visitors</span>}
      </div>
      <div className={styles.bio}>
        <p>{personal.tagline}</p>
        {personal.hobbies && <p>{personal.hobbies}</p>}
      </div>
      <MobileSocialLinks />
    </div>
  )
}

function RevealStatus({ offer }: { offer: RedactedOfferMeta }) {
  const countdown = useRevealCountdown(offer.revealDate, offer.cycleStartDate)

  return <span className={styles.revealStatus}>{formatRevealingLabel(countdown)}</span>
}

function MobileExperience() {
  const [selected, setSelected] = useState<ExperienceItem | null>(null)
  const details = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (selected && !details.current?.open) details.current?.showModal()
  }, [selected])

  return (
    <div className={styles.stack}>
      {roleGroups.map(({ title, roles }) => (
        <section key={title} className={styles.group} aria-label={title}>
          <h3>{title}</h3>
          <ul className={styles.cards}>
            {roles.map((item) => (
              <li key={item.redacted?.id ?? item.company}>
                <button
                  type="button"
                  className={styles.roleCard}
                  aria-haspopup="dialog"
                  onClick={() => setSelected(item)}
                >
                  <span className={styles.cardHeading}>
                    <span className={styles.cardTitle}>
                      {item.redacted && <Lock size={14} aria-hidden="true" />}
                      {item.redacted ? item.role : item.company}
                    </span>
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </span>
                  <span className={styles.roleSubtitle}>{item.redacted ? "Company TBA" : item.role}</span>
                  <span className={styles.cardMeta}>{item.period}</span>
                  {item.redacted && <RevealStatus offer={item.redacted} />}
                  <span className={styles.cardCopy}>{item.description}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <dialog
        ref={details}
        className={styles.details}
        aria-label={selected?.role}
        onClose={() => setSelected(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) details.current?.close()
        }}
      >
        {selected && <ExperienceDetails experience={selected} showSummary onClose={() => details.current?.close()} />}
      </dialog>
    </div>
  )
}

function MobileProjects() {
  return (
    <ul className={styles.cards}>
      {projects.personal.map((project) => (
        <li key={project.title} className={styles.projectCard}>
          <h3 className={styles.cardTitle}><Braces size={16} aria-hidden="true" />{project.title}</h3>
          <p className={styles.cardCopy}>{project.description.trim()}</p>
          <ul className={styles.tags} aria-label="Technologies">
            {project.tech.map((technology) => <li key={technology}>{technology}</li>)}
          </ul>
          <div className={styles.links}>
            <a href={project.link} target="_blank" rel="noreferrer" aria-label={"Source code for " + project.title}>
              <Github size={14} aria-hidden="true" />Source code
            </a>
            {project.videoUrl && (
              <a href={project.videoUrl} target="_blank" rel="noreferrer" aria-label={"Watch demo for " + project.title}>
                <Play size={14} aria-hidden="true" />Watch demo
              </a>
            )}
          </div>
        </li>
      ))}
    </ul>
  )
}

function MobileContact() {
  return (
    <div className={styles.stack}>
      <div className={styles.bio}>
        <h3>{contact.heading}</h3>
        <p>{contact.subheading}</p>
      </div>
      <a className={styles.contactLink} href={"mailto:" + contact.email}>
        <Mail size={16} aria-hidden="true" /><span>{contact.email}</span><ArrowUpRight size={15} aria-hidden="true" />
      </a>
      <MobileSocialLinks />
    </div>
  )
}

function MobileResume() {
  return (
    <div className={styles.stack}>
      <div className={`${styles.links} ${styles.resumeActions}`}>
        <a href={resumeLink} target="_blank" rel="noreferrer"><FileText size={15} aria-hidden="true" />View PDF</a>
        <a href={resumeLink} download><Download size={15} aria-hidden="true" />Download</a>
      </div>
      <Image
        className={styles.resumePreview}
        src="/SakshamVarshney.png"
        alt={"Resume preview for " + personal.fullName}
        width={1700}
        height={2200}
        sizes="(max-width: 767px) 90vw, 560px"
      />
    </div>
  )
}

const mobileSections = {
  about: MobileAbout,
  experience: MobileExperience,
  projects: MobileProjects,
  contact: MobileContact,
  resume: MobileResume,
}

type WindowState = "open" | "minimized" | "closed"

export default function MobileLayout({
  desktopRef,
  onSwitchMode,
  switchingMode = false,
}: {
  desktopRef: RefObject<HTMLDivElement | null>
  onSwitchMode?: (mode: "desktop" | "plain") => void
  switchingMode?: boolean
}) {
  const [dark, setDark] = useState(false)
  const [active, setActive] = useState<WindowId | null>("about")
  const [windowStates, setWindowStates] = useState<Partial<Record<WindowId, WindowState>>>({})
  const workspace = useRef<HTMLElement>(null)
  const pendingWindow = useRef<WindowId | null>(null)

  function scrollToWindow(id: WindowId) {
    const target = workspace.current?.querySelector<HTMLElement>("#mobile-window-" + id)
    if (!target) return
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"
    target.scrollIntoView({ behavior, block: "start" })
  }

  useLayoutEffect(() => {
    if (!pendingWindow.current) return
    scrollToWindow(pendingWindow.current)
    pendingWindow.current = null
  }, [windowStates])

  function openWindow(id: WindowId) {
    setActive(id)
    if (windowStates[id] && windowStates[id] !== "open") {
      pendingWindow.current = id
      setWindowStates((current) => ({ ...current, [id]: "open" }))
    } else {
      scrollToWindow(id)
    }
  }

  function syncDock(scroller: HTMLElement) {
    const openWindows = Array.from(scroller.querySelectorAll<HTMLElement>("[data-mobile-window]"))
    const cutoff = scroller.getBoundingClientRect().top + 44
    const atBottom = scroller.scrollTop > 0 && scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight <= 2
    const current = atBottom ? openWindows.at(-1) : openWindows.find((item) => item.getBoundingClientRect().bottom > cutoff)
    setActive((current?.dataset.mobileWindow as WindowId | undefined) ?? null)
  }

  return (
    <div ref={desktopRef} className={styles.desktop} data-theme={dark ? "dark" : "light"} inert={switchingMode}>
      <main ref={workspace} className={styles.workspace} onScroll={(event) => syncDock(event.currentTarget)}>
        <div className={styles.tools}>
          <button type="button" data-blueprint="theme-toggle" aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} onClick={() => setDark(!dark)}>
            {dark ? <Sun size={17} aria-hidden="true" /> : <Moon size={17} aria-hidden="true" />}
          </button>
          {onSwitchMode && (
            <button type="button" data-blueprint="view-toggle" className={styles.plainButton} onClick={() => onSwitchMode("plain")}>
              <FileText size={15} aria-hidden="true" />Plain View
            </button>
          )}
        </div>
        {windows.map(({ id, title, icon: Icon }) => {
          const state = windowStates[id] ?? "open"
          if (state === "closed") return null
          const Section = mobileSections[id]
          const minimized = state === "minimized"

          return (
            <section key={id} id={"mobile-window-" + id} data-mobile-window={id} data-blueprint={id} aria-labelledby={"mobile-title-" + id} className={styles.window}>
              <header className={styles.titleBar}>
                <div className={styles.title}>
                  <Icon size={16} aria-hidden="true" />
                  <h2 id={"mobile-title-" + id}>{title}</h2>
                </div>
                <div className={styles.controls}>
                  <button
                    type="button"
                    aria-label={(minimized ? "Restore " : "Minimize ") + title}
                    aria-expanded={!minimized}
                    aria-controls={"mobile-body-" + id}
                    onClick={() => setWindowStates((current) => ({ ...current, [id]: minimized ? "open" : "minimized" }))}
                  >
                    {minimized ? <Maximize2 size={15} strokeWidth={2} aria-hidden="true" /> : <Minus size={17} strokeWidth={2} aria-hidden="true" />}
                  </button>
                  <button
                    type="button"
                    aria-label={"Close " + title}
                    onClick={(event) => {
                      const windowFace = event.currentTarget.closest("section")
                      const dockButton = document.getElementById("mobile-dock-" + id)
                      if (windowFace && workspace.current) animateWindowClose(windowFace, dockButton, workspace.current)
                      setWindowStates((current) => ({ ...current, [id]: "closed" }))
                      if (active === id) setActive(null)
                      dockButton?.focus({ preventScroll: true })
                    }}
                  >
                    <X size={18} strokeWidth={2} aria-hidden="true" />
                  </button>
                </div>
              </header>
              <div id={"mobile-body-" + id} hidden={minimized} className={styles.windowBody}>
                {!minimized && <Section />}
              </div>
            </section>
          )
        })}
      </main>

      <nav aria-label="Mobile Desktop navigation" className={styles.dock} data-blueprint="dock">
        {windows.map(({ id, title, icon: Icon }) => (
          <button
            key={id}
            id={"mobile-dock-" + id}
            type="button"
            aria-current={active === id ? "location" : undefined}
            aria-controls={windowStates[id] === "closed" ? undefined : "mobile-window-" + id}
            onClick={() => openWindow(id)}
          >
            <Icon size={20} strokeWidth={1.7} aria-hidden="true" />
            <span>{title}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}
