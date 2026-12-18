"use client"

import "@fontsource-variable/onest"
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from "react"
import Image from "next/image"
import {
  ArrowUp, ArrowUpRight, BrainCircuit, BriefcaseBusiness, Check, Clapperboard, Copy, Eye,
  Github, Linkedin, Lock, Mail, Monitor, Moon, Paperclip, ScanEye, Sun,
} from "lucide-react"
import { SiLeetcode, SiX } from "react-icons/si"
import { education, experience, type ExperienceItem, type RedactedOfferMeta } from "@/config/experience"
import { projects } from "@/config/projects"
import { siteConfig } from "@/config/siteConfig"
import { formatRevealingLabel, useRevealCountdown } from "@/lib/countdown"
import { useVisitorCount } from "@/lib/useVisitorCount"
import { ExperienceDetails } from "../modals/ExperienceModal"
import transitionStyles from "../DesktopModeTransition.module.css"
import PlainBooks from "./PlainBooks"
import PlainSearch from "./PlainSearch"
import PlainSkills from "./PlainSkills"
import ThemeRise, { THEME_RISE_DURATION, type PlainTheme } from "./ThemeRise"
import PlainViewEffects from "./PlainViewEffects"
import PlainViewTour from "./PlainViewTour"
import styles from "./PlainPortfolio.module.css"

const { personal, social, contact, resumeLink } = siteConfig

const profileRoles = ["AI Engineer", "AI Evaluator", "Full-Stack Engineer", "Computer Vision Engineer"]

const experienceGroups = [
  { label: "Upcoming roles", items: experience.filter((item) => item.redacted) },
  { label: "Past roles", items: experience.filter((item) => !item.redacted) },
]

const experienceIcons = new Map([
  ["SkipQ", ScanEye],
  ["Outlier.ai", BrainCircuit],
  ["Fiverr", Clapperboard],
])

const profiles = [
  { name: "GitHub", href: social.github, icon: Github },
  { name: "LinkedIn", href: social.linkedin, icon: Linkedin },
  { name: "X", href: social.twitter, icon: SiX },
  { name: "LeetCode", href: social.leetcode, icon: SiLeetcode },
]

function projectAnchor(title: string) {
  return "project-" + title.toLowerCase().replace(/[^a-z0-9]+/g, "-")
}

function moveBannerRipple(event: PointerEvent<HTMLDivElement>) {
  if (event.pointerType === "touch") return

  const banner = event.currentTarget
  const bounds = banner.getBoundingClientRect()
  banner.style.setProperty("--ripple-x", (event.clientX - bounds.left) + "px")
  banner.style.setProperty("--ripple-y", (event.clientY - bounds.top) + "px")
}

function Section({ id, title, action, children }: {
  id: string
  title: string
  action?: ReactNode
  children: ReactNode
}) {
  return (
    <section id={id} className={styles.section} aria-labelledby={id + "-heading"} data-tour-box>
      <div className={styles.sectionHeader} data-tour-box>
        <h2 id={id + "-heading"}>{title}</h2>
        {action}
      </div>
      {children}
    </section>
  )
}

function Tags({ items }: { items: string[] }) {
  return (
    <ul className={styles.tags} aria-label="Technologies">
      {items.map((item) => <li key={item}>{item}</li>)}
    </ul>
  )
}

function OfferStatus({ offer }: { offer: RedactedOfferMeta }) {
  const countdown = useRevealCountdown(offer.revealDate, offer.cycleStartDate)
  return (
    <div className={styles.offerStatus}>
      <span>{offer.id}</span>
      <progress aria-label="Reveal progress" value={countdown?.progress ?? 0} max={1} />
      <span>{formatRevealingLabel(countdown)}</span>
    </div>
  )
}

export default function PlainPortfolio({ onSwitchMode, entry, switchingMode }: {
  onSwitchMode: (mode: "desktop" | "plain") => void
  entry: "none" | "tour" | "startup"
  switchingMode: boolean
}) {
  const [tourPhase, setTourPhase] = useState<"drawing" | "reveal" | null>(entry === "tour" ? "drawing" : null)
  const [showStartupBlur, setShowStartupBlur] = useState(entry === "startup")
  const [isDark, setIsDark] = useState(false)
  const [risingTheme, setRisingTheme] = useState<PlainTheme | null>(null)
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "failed">("idle")
  const [selectedExperience, setSelectedExperience] = useState<ExperienceItem | null>(null)
  const [experienceClosing, setExperienceClosing] = useState(false)
  const experienceDialog = useRef<HTMLDialogElement>(null)
  const pageRef = useRef<HTMLDivElement>(null)
  const visits = useVisitorCount()

  useLayoutEffect(() => {
    if (entry === "tour") return
    const [navigation] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[]
    if (entry === "startup" && navigation?.type === "reload") {
      if (window.location.hash) {
        window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search)
      }
      window.scrollTo({ top: 0, behavior: "instant" })
      return
    }
    const anchor = document.getElementById(window.location.hash.slice(1))
    anchor?.scrollIntoView({ behavior: "instant" })
  }, [entry])

  useEffect(() => {
    if (selectedExperience && !experienceDialog.current?.open) {
      experienceDialog.current?.showModal()
    }
  }, [selectedExperience])

  useEffect(() => {
    const dialog = experienceDialog.current
    if (!experienceClosing || !dialog?.open) return

    let active = true
    const animations = dialog.getAnimations?.() ?? []
    void Promise.allSettled(animations.map((animation) => animation.finished)).then(() => {
      if (active && dialog.open) dialog.close()
    })
    return () => { active = false }
  }, [experienceClosing])

  useEffect(() => {
    if (!risingTheme) return

    const switchTheme = window.setTimeout(() => setIsDark(risingTheme === "dark"), THEME_RISE_DURATION / 2)
    const finish = window.setTimeout(() => setRisingTheme(null), THEME_RISE_DURATION)
    return () => {
      window.clearTimeout(switchTheme)
      window.clearTimeout(finish)
    }
  }, [risingTheme])

  function toggleTheme() {
    if (risingTheme) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setIsDark(!isDark)
      return
    }
    setRisingTheme(isDark ? "light" : "dark")
  }

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(contact.email)
      setCopyStatus("copied")
    } catch {
      setCopyStatus("failed")
    }
  }

  return (
    <div
      ref={pageRef}
      className={styles.page}
      inert={switchingMode}
      style={tourPhase ? { position: "relative" } : undefined}
      data-plain-theme={isDark ? "dark" : "light"}
      data-theme-rising={risingTheme ?? undefined}
    >
      {tourPhase ? <PlainViewTour phase={tourPhase} onPhaseChange={setTourPhase} /> :
        <PlainViewEffects pageRef={pageRef} />}
      {showStartupBlur && (
        <div
          className={transitionStyles.plainEntry}
          data-plain-startup-blur
          aria-hidden="true"
          onAnimationEnd={() => setShowStartupBlur(false)}
        />
      )}
      {risingTheme && <ThemeRise theme={risingTheme} />}
      <dialog
        ref={experienceDialog}
        className={styles.experienceDialog}
        aria-label={selectedExperience?.role}
        data-closing={experienceClosing ? "" : undefined}
        data-lenis-prevent
        onCancel={(event) => {
          event.preventDefault()
          setExperienceClosing(true)
        }}
        onClose={() => {
          setExperienceClosing(false)
          setSelectedExperience(null)
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) setExperienceClosing(true)
        }}
      >
        {selectedExperience && (
          <ExperienceDetails
            experience={selectedExperience}
            showSummary
            onClose={() => setExperienceClosing(true)}
          />
        )}
      </dialog>
      {!tourPhase && <a className={styles.skipLink} href="#portfolio-content">Skip to content</a>}
      <main
        id="portfolio-content"
        className={styles.content}
        tabIndex={-1}
        inert={!!tourPhase}
        style={tourPhase === "drawing" ? { visibility: "hidden" } : undefined}
      >
        <section id="about" className={styles.hero} aria-labelledby="plain-name">
          <div
            className={styles.heroBand}
            data-tour-box
            aria-hidden="true"
            onPointerEnter={moveBannerRipple}
            onPointerMove={moveBannerRipple}
          />
          <div className={styles.identity} data-tour-box>
            <div className={styles.avatarFrame} data-tour-box>
              <Image className={styles.avatar} src={personal.avatar} alt="" width={120} height={120} />
            </div>
            <div>
              <h1 id="plain-name">{personal.fullName}</h1>
              <p className={styles.roles}>
                {profileRoles.map((role, index) => (
                  <span
                    key={role}
                    className={styles.roleText}
                    style={{ animationDelay: (index * 2400 - 200) + "ms" }}
                    aria-hidden="true"
                  >
                    {role}
                  </span>
                ))}
                <span className="sr-only">{profileRoles.join(", ")}</span>
              </p>
            </div>
            <div className={styles.profileTools}>
              <div className={styles.controls}>
                <PlainSearch />
                <button
                  type="button"
                  className={styles.iconButton}
                  aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
                  title={isDark ? "Switch to light mode" : "Switch to dark mode"}
                  aria-disabled={risingTheme !== null}
                  onClick={toggleTheme}
                >
                  {isDark ? <Sun size={17} aria-hidden="true" /> : <Moon size={17} aria-hidden="true" />}
                </button>
                <button
                  type="button"
                  className={styles.iconButton}
                  aria-label="Return to desktop view"
                  title="Return to desktop view"
                  onClick={() => onSwitchMode("desktop")}
                >
                  <Monitor size={17} aria-hidden="true" />
                </button>
              </div>
              {visits !== null && (
                <span className={styles.visits}>
                  <Eye size={15} aria-hidden="true" /> {visits.toLocaleString()}
                  <span className="sr-only"> visitors</span>
                </span>
              )}
            </div>
          </div>
          <div className={styles.intro} data-tour-box>
            <div className={styles.bio}>
              <p>I build full-stack web apps and work on applied machine learning. My projects include real-time computer vision, and I’ve worked on evaluating and aligning language models with human feedback (RLHF).</p>
              <p>Outside of tech, I play football, read, solve puzzles, and explore visual effects.</p>
            </div>
            <ul className={styles.introLinks} aria-label="Contact, resume, and social links" data-lenis-prevent-horizontal>
              <li><a href={"mailto:" + contact.email} className={styles.primaryButton}><Mail size={15} aria-hidden="true" /> Send an email</a></li>
              {profiles.map(({ name, href, icon: Icon }) => (
                <li key={name}>
                  <a className={styles.button} href={href} target="_blank" rel="noreferrer">
                    <Icon size={14} aria-hidden="true" /> {name}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href={resumeLink}
                  className={styles.button + " " + styles.resumeLink}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Resume (PDF, opens in a new tab)"
                >
                  <span className={styles.resumeLinkIcon}><Paperclip size={15} aria-hidden="true" /></span>
                  Resume
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>
        </section>

        <Section id="experience" title="Experience">
          <div className={styles.experienceGroups}>
            {experienceGroups.filter(({ items }) => items.length > 0).map(({ label, items }) => (
              <div key={label}>
                <h3 className={styles.experienceGroupTitle}>{label}</h3>
                <ul className={styles.experienceList}>
                  {items.map((item) => {
                    const Icon = item.redacted ? Lock : experienceIcons.get(item.company) ?? BriefcaseBusiness
                    return (
                      <li
                        key={item.redacted?.id ?? item.company}
                        className={styles.experienceRow}
                        data-classified={item.redacted ? "" : undefined}
                        data-tour-box
                      >
                        <div className={styles.experienceIdentity}>
                          <span className={styles.experienceIcon}><Icon size={22} aria-hidden="true" /></span>
                          <div>
                            <h4>{item.redacted ? "Confidential company" : item.company}</h4>
                            <p className={styles.experienceRole}>{item.role}</p>
                          </div>
                        </div>
                        <div className={styles.experienceMeta}>
                          <p>{item.period}</p>
                          {item.redacted && <p className={styles.experienceLocation}>{item.redacted.location}</p>}
                        </div>
                        {item.redacted && <OfferStatus offer={item.redacted} />}
                        <button
                          type="button"
                          className={styles.experienceTrigger}
                          aria-haspopup="dialog"
                          aria-label={item.redacted
                            ? "Inspect classified offer for " + item.role
                            : "Read more about " + item.role + " at " + item.company}
                          onClick={() => setSelectedExperience(item)}
                        >
                          <ArrowUpRight className={styles.experienceArrow} size={15} aria-hidden="true" />
                          <span className={styles.experienceHint} aria-hidden="true">
                            {item.redacted ? "Inspect offer" : "Click to read more"}
                          </span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </div>
            ))}
          </div>
        </Section>

        <Section
          id="projects"
          title="Projects"
          action={<a className={styles.textLink} href={social.github}>GitHub <ArrowUpRight size={15} aria-hidden="true" /></a>}
        >
          <div className={styles.projectGrid}>
            {projects.personal.map((project) => (
              <article key={project.title} id={projectAnchor(project.title)} className={styles.projectCard} data-tour-box>
                <h3><a href={project.link}>{project.title} <ArrowUpRight size={17} aria-hidden="true" /></a></h3>
                <p>{project.description}</p>
                <Tags items={project.tech} />
                {project.videoUrl && (
                  <a className={styles.demoLink} href={project.videoUrl} target="_blank" rel="noreferrer">
                    Watch demo <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                )}
              </article>
            ))}
          </div>
        </Section>

        <Section id="skills" title="Skills & Technologies">
          <PlainSkills />
        </Section>

        <Section id="education" title="Education">
          <div className={styles.educationRow} data-tour-box>
            <div>
              <h3>{education.school}</h3>
              <p>{education.degree}</p>
            </div>
            <p className={styles.date}>{education.period}</p>
          </div>
        </Section>

        <Section id="reading-list" title="Reading List">
          <PlainBooks />
        </Section>

        <Section id="contact" title="Contact">
          <p className={styles.contactIntro}>{contact.subheading}</p>
          <div className={styles.contactActions} data-tour-box>
            <a className={styles.textLink} href={"mailto:" + contact.email}><Mail size={17} aria-hidden="true" /> {contact.email}</a>
            <button type="button" className={styles.button} onClick={copyEmail}>
              {copyStatus === "copied" ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
              {copyStatus === "copied" ? "Copied" : "Copy email"}
            </button>
          </div>
          <p className={copyStatus === "failed" ? styles.summary : "sr-only"} role="status">
            {copyStatus === "copied" ? "Email address copied." : copyStatus === "failed" ? "Could not copy. You can select the email address above." : ""}
          </p>
        </Section>

        <footer className={styles.footer} data-tour-box>
          <span>© {new Date().getFullYear()} {personal.fullName}</span>
          <a className={styles.textLink} href="#about">Back to top <ArrowUp size={14} aria-hidden="true" /></a>
        </footer>
      </main>
    </div>
  )
}
