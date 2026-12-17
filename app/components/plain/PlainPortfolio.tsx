"use client"

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react"
import Image from "next/image"
import {
  ArrowDownToLine, ArrowUp, ArrowUpRight, Check, Copy, Eye,
  FileText, Folder, Github, Link2, Linkedin, Lock, Mail, Monitor, Moon, Sun,
} from "lucide-react"
import { SiLeetcode, SiX } from "react-icons/si"
import { education, experience, type RedactedOfferMeta } from "@/config/experience"
import { projects } from "@/config/projects"
import { siteConfig } from "@/config/siteConfig"
import { skills } from "@/config/skills"
import { formatRevealingLabel, useRevealCountdown } from "@/lib/countdown"
import { useVisitorCount } from "@/lib/useVisitorCount"
import GitHubHeatmap from "../GitHubHeatmap"
import { books } from "../widgets/ReadingWidget"
import PlainSearch from "./PlainSearch"
import PlainViewEffects from "./PlainViewEffects"
import styles from "./PlainPortfolio.module.css"

const { personal, social, contact, resumeLink } = siteConfig

const profileRoles = ["AI Engineer", "AI Evaluator", "Full-Stack Engineer", "Computer Vision Engineer"]

const sections = [
  ["about", "About"],
  ["experience", "Experience"],
  ["projects", "Projects"],
  ["skills", "Skills"],
  ["github-activity", "GitHub Activity"],
  ["education", "Education"],
  ["reading-list", "Reading List"],
  ["resume", "Resume"],
  ["contact", "Contact"],
]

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

const searchGroups = [
  { title: "Sections", icon: FileText, links: sections.map(([id, label]) => ({ label, href: "#" + id })) },
  {
    title: "Projects",
    icon: Folder,
    links: projects.personal.map((project) => ({
      label: project.title,
      href: "#" + projectAnchor(project.title),
      detail: project.tech.join(" · "),
    })),
  },
  { title: "Socials", icon: Link2, links: profiles.map(({ name, href }) => ({ label: name, href })) },
]

function Section({ id, title, action, children }: {
  id: string
  title: string
  action?: ReactNode
  children: ReactNode
}) {
  return (
    <section id={id} className={styles.section} aria-labelledby={id + "-heading"}>
      <div className={styles.sectionHeader}>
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
    <p className={styles.offerStatus}>
      <Lock size={13} aria-hidden="true" />
      <span>Company confidential</span>
      {countdown && <span>· {formatRevealingLabel(countdown)}</span>}
    </p>
  )
}

export default function PlainPortfolio({ onSwitchMode }: {
  onSwitchMode: (mode: "desktop" | "plain") => void
}) {
  const [isDark, setIsDark] = useState(false)
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "failed">("idle")
  const pageRef = useRef<HTMLDivElement>(null)
  const visits = useVisitorCount()

  useEffect(() => {
    const anchor = document.getElementById(window.location.hash.slice(1))
    anchor?.scrollIntoView({ behavior: "instant" })
  }, [])

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(contact.email)
      setCopyStatus("copied")
    } catch {
      setCopyStatus("failed")
    }
  }

  return (
    <div ref={pageRef} className={styles.page} data-plain-theme={isDark ? "dark" : "light"}>
      <PlainViewEffects pageRef={pageRef} />
      <a className={styles.skipLink} href="#portfolio-content">Skip to content</a>
      <main id="portfolio-content" className={styles.content} tabIndex={-1}>
        <section id="about" className={styles.hero} aria-labelledby="plain-name">
          <div
            className={styles.heroBand}
            aria-hidden="true"
            onPointerEnter={moveBannerRipple}
            onPointerMove={moveBannerRipple}
          />
          <div className={styles.identity}>
            <div className={styles.avatarFrame}>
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
                <PlainSearch groups={searchGroups} />
                <button
                  type="button"
                  className={styles.iconButton}
                  aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
                  title={isDark ? "Switch to light mode" : "Switch to dark mode"}
                  onClick={() => setIsDark(!isDark)}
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
          <div className={styles.intro}>
            <div className={styles.bio}>
              <p>I build full-stack web apps and work on applied machine learning. My projects include real-time computer vision, and I’ve worked on evaluating and aligning language models with human feedback (RLHF).</p>
              <p>Outside of tech, I play football, read, solve puzzles, and explore visual effects.</p>
            </div>
            <ul className={styles.introLinks} aria-label="Contact, resume, and social links" data-lenis-prevent-horizontal>
              <li><a href={"mailto:" + contact.email} className={styles.primaryButton}><Mail size={15} aria-hidden="true" /> Send an email</a></li>
              <li><a href="#resume" className={styles.button}><FileText size={15} aria-hidden="true" /> Resume</a></li>
              {profiles.map(({ name, href, icon: Icon }) => (
                <li key={name}><a className={styles.button} href={href}><Icon size={14} aria-hidden="true" /> {name}</a></li>
              ))}
            </ul>
          </div>
        </section>

        <Section id="experience" title="Experience">
          <ul className={styles.rows}>
            {experience.map((item) => (
              <li key={item.redacted?.id ?? item.company} className={styles.experienceRow}>
                <p className={styles.date}>{item.period}</p>
                <div>
                  <h3>{item.role}</h3>
                  {item.redacted ? <OfferStatus offer={item.redacted} /> : <p className={styles.company}>{item.company}</p>}
                  <p className={styles.summary}>{item.description}</p>
                  <Tags items={item.tech} />
                  {item.links?.map((link) => (
                    <a key={link.url} className={styles.experienceLink} href={link.url}>
                      {link.label} <ArrowUpRight size={14} aria-hidden="true" />
                    </a>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </Section>

        <Section
          id="projects"
          title="Projects"
          action={<a className={styles.textLink} href={social.github}>GitHub <ArrowUpRight size={15} aria-hidden="true" /></a>}
        >
          <div className={styles.projectGrid}>
            {projects.personal.map((project) => (
              <article key={project.title} id={projectAnchor(project.title)} className={styles.projectCard}>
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

        <Section id="skills" title="Skills">
          <dl className={styles.skillRows}>
            {Object.entries(skills).map(([category, items]) => (
              <div key={category}>
                <dt>{category}</dt>
                <dd><Tags items={items} /></dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section
          id="github-activity"
          title="GitHub Activity"
          action={<a className={styles.textLink} href={social.github}>View profile <ArrowUpRight size={15} aria-hidden="true" /></a>}
        >
          <GitHubHeatmap inline />
        </Section>

        <Section id="education" title="Education">
          <div className={styles.educationRow}>
            <div>
              <h3>{education.school}</h3>
              <p>{education.degree}</p>
            </div>
            <p className={styles.date}>{education.period}</p>
          </div>
        </Section>

        <Section id="reading-list" title="Reading List">
          <ul className={styles.rows}>
            {books.map((book) => (
              <li key={book.title} className={styles.book}>
                <div>
                  <h3>{book.title}</h3>
                  <p>{book.author} · {book.genre}</p>
                </div>
                {book.status === "reading" && <span className={styles.readingStatus}>Currently reading</span>}
              </li>
            ))}
          </ul>
        </Section>

        <Section id="resume" title="Resume">
          <div className={styles.resume}>
            <span><FileText size={21} aria-hidden="true" /> {personal.fullName} <span className={styles.fileType}>PDF</span></span>
            <div className={styles.heroActions}>
              <a href={resumeLink} className={styles.button} target="_blank" rel="noreferrer">View PDF <ArrowUpRight size={15} aria-hidden="true" /></a>
              <a href={resumeLink} className={styles.primaryButton} download><ArrowDownToLine size={15} aria-hidden="true" /> Download</a>
            </div>
          </div>
        </Section>

        <Section id="contact" title="Contact">
          <p className={styles.contactIntro}>{contact.subheading}</p>
          <div className={styles.contactActions}>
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

        <footer className={styles.footer}>
          <span>© {new Date().getFullYear()} {personal.fullName}</span>
          <a className={styles.textLink} href="#about">Back to top <ArrowUp size={14} aria-hidden="true" /></a>
        </footer>
      </main>
    </div>
  )
}
