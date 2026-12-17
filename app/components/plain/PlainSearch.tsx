"use client"

import { useRef, useState } from "react"
import { BriefcaseBusiness, Folder, House, Mail, Search, X } from "lucide-react"
import styles from "./PlainPortfolio.module.css"

const destinations = [
  { label: "Home", href: "#about", icon: House },
  { label: "Experience", href: "#experience", icon: BriefcaseBusiness },
  { label: "Projects", href: "#projects", icon: Folder },
  { label: "Contact", href: "#contact", icon: Mail },
]

export default function PlainSearch() {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [query, setQuery] = useState("")
  const search = query.trim().toLowerCase()
  const matches = destinations.filter(({ label }) => label.toLowerCase().includes(search))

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
        onClose={() => setQuery("")}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeSearch()
        }}
      >
        <div className={styles.searchField}>
          <Search size={18} aria-hidden="true" />
          <input
            aria-label="Search sections"
            placeholder="Search sections…"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <button type="button" className={styles.iconButton} aria-label="Close search" onClick={closeSearch}>
            <X size={16} aria-hidden="true" />
          </button>
        </div>
        <div className={styles.searchResults}>
          <h2>Sections</h2>
          {matches.length === 0 ? (
            <p role="status">No matching sections.</p>
          ) : (
            <ul>
              {matches.map(({ href, label, icon: Icon }) => (
                <li key={href}>
                  <a href={href} onClick={closeSearch} className={styles.searchResult}>
                    <Icon size={17} aria-hidden="true" />
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </dialog>
    </>
  )
}
