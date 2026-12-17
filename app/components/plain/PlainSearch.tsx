"use client"

import { useRef, useState } from "react"
import { ArrowUpRight, Search, X, type LucideIcon } from "lucide-react"
import styles from "./PlainPortfolio.module.css"

interface SearchGroup {
  title: string
  icon: LucideIcon
  links: { href: string; label: string; detail?: string }[]
}

export default function PlainSearch({ groups }: { groups: SearchGroup[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const resultsRef = useRef<HTMLDivElement>(null)
  const [query, setQuery] = useState("")
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean)
  const matches = groups.map(({ links, ...group }) => ({
    ...group,
    links: links.filter(({ label, detail }) =>
      terms.every((term) => (label + " " + (detail ?? "")).toLowerCase().includes(term))
    ),
  })).filter(({ links }) => links.length > 0)

  const closeSearch = () => dialogRef.current?.close()

  return (
    <>
      <button
        type="button"
        className={styles.iconButton}
        aria-label="Search portfolio"
        aria-haspopup="dialog"
        title="Search portfolio"
        onClick={() => dialogRef.current?.showModal()}
      >
        <Search size={17} aria-hidden="true" />
      </button>
      <dialog
        ref={dialogRef}
        className={styles.searchDialog}
        aria-label="Search portfolio"
        data-lenis-prevent
        onClose={() => {
          setQuery("")
          resultsRef.current?.scrollTo({ top: 0 })
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeSearch()
        }}
      >
        <div className={styles.searchField}>
          <Search size={18} aria-hidden="true" />
          <input
            aria-label="Search sections, projects, and socials"
            placeholder="Search sections, projects, socials…"
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              resultsRef.current?.scrollTo({ top: 0 })
            }}
          />
          <button type="button" className={styles.iconButton} aria-label="Close search" onClick={closeSearch}>
            <X size={16} aria-hidden="true" />
          </button>
        </div>
        <div className={styles.searchResults} ref={resultsRef}>
          {matches.length === 0 && <p role="status">No results found.</p>}
          {matches.map(({ title, icon: Icon, links }) => (
            <div key={title} className={styles.searchGroup}>
              <h2>{title}</h2>
              <ul>
                {links.map(({ href, label, detail }) => (
                  <li key={href}>
                    <a href={href} onClick={closeSearch} className={styles.searchResult}>
                      <Icon size={16} aria-hidden="true" />
                      <span>{label}</span>
                      {detail && <span className={styles.searchDetail}>{detail}</span>}
                      {!href.startsWith("#") && <ArrowUpRight size={14} className={styles.resultArrow} aria-hidden="true" />}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </dialog>
    </>
  )
}
