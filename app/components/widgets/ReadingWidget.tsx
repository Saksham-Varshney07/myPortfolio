"use client"

import { motion, useDragControls } from "framer-motion"
import { useWidgetResize } from "./useWidgetResize"
import WidgetResizeHandles from "./WidgetResizeHandles"

interface Book {
  title: string
  author: string
  genre: string
  story?: string
  cover: string
  href: string
  status?: "reading" | "completed"
}

export const books: Book[] = [
  {
    title: "Marvel Comics (1939) #1",
    author: "Carl Burgos",
    genre: "Comic",
    story: "The Human Torch",
    cover: "/books/marvel-comics-1939-1.jpg",
    href: "https://marvelreading.com/listing/marvel-comics-1939-1-a-story",
    status: "reading",
  },
  {
    title: "Dark Matter",
    author: "Blake Crouch",
    genre: "Sci-Fi",
    cover: "/books/dark-matter.jpg",
    href: "https://www.penguinrandomhouse.com/books/253400/dark-matter-by-blake-crouch/9781101904244/",
  },
  {
    title: "Ikigai",
    author: "Héctor García",
    genre: "Life",
    cover: "/books/ikigai.jpg",
    href: "https://www.penguinrandomhouse.com/books/549469/ikigai-by-hector-garcia-and-francesc-miralles/9780143130727/",
  },
  {
    title: "Buildit",
    author: "Albinder Dhindsa",
    genre: "Entrepreneurship",
    cover: "/books/buildit.jpg",
    href: "https://www.midlandbookshop.com/en/product/buildit-building-blinkit-in-an-evolving-india",
  },
  {
    title: "Subtle Art of Not Giving A F*ck",
    author: "Mark Manson",
    genre: "Self-help",
    cover: "/books/subtle-art.jpg",
    href: "https://markmanson.net/books/subtle-art",
  },
  {
    title: "Diary Of A Wimpy Kid : Old School",
    author: "Jeff Kinney",
    genre: "Comic",
    cover: "/books/old-school.jpg",
    href: "https://www.abramsbooks.com/product/old-school-diary-of-a-wimpy-kid-10_9781419741968/",
  },
]

// ─── UI Sizing Config ──────────────────────────────────────────────────────────
export const READING_CONFIG = {
  bookTitleSize: 12,     // Font size for book titles in pixels (e.g. 8, 9, 10, 11)
  authorSize: 8,         // Font size for author & genre in pixels (e.g. 7, 8, 9)
  headerSize: 9,         // Font size for "READING LIST .." header in pixels
  badgeSize: 7,          // Font size for "reading.." status badge in pixels
  widgetWidth: 288,      // Width of the reading widget card in pixels
  widgetHeight: 300,     // Height of the reading widget card in pixels
}

export default function ReadingWidget() {
  const dragControls = useDragControls()
  const { width, height, handleResizeStart } = useWidgetResize({
    initialWidth: READING_CONFIG.widgetWidth,
    initialHeight: READING_CONFIG.widgetHeight,
    minWidth: 220,
    minHeight: 160,
    maxWidth: 550,
    maxHeight: 650,
  })

  return (
    <motion.div
      drag
      dragControls={dragControls}
      dragListener={false}
      dragMomentum={false}
      dragElastic={0}
      className="relative select-none"
      style={{
        zIndex: 5,
        width,
        height,
      }}
    >
      <WidgetResizeHandles onResizeStart={handleResizeStart} />
      <div className="retroui-card overflow-hidden flex flex-col h-full w-full">
        <div
          className="flex-none flex items-center justify-center cursor-grab active:cursor-grabbing select-none"
          style={{ height: 22, background: "var(--drag-handle-bg)", borderBottom: "1px solid var(--separator)" }}
          onPointerDown={(e) => dragControls.start(e)}
        >
          <div style={{ width: 24, height: 2, borderRadius: 1, background: "var(--text-faint)" }} />
        </div>

        <div className="flex-1 flex flex-col px-3 pt-3 pb-2.5 min-h-0 overflow-hidden">
          <div
            className="flex-none pb-2 mb-2 flex items-center justify-between"
            style={{ borderBottom: "1px solid var(--separator)" }}
          >
            <h2
              className="font-mono font-bold uppercase tracking-wider whitespace-nowrap"
              style={{ color: "var(--text-secondary)", fontSize: `${READING_CONFIG.headerSize}px` }}
            >
              READING LIST ..
            </h2>
            <span
              className="font-mono"
              style={{ color: "var(--text-muted)", fontSize: `${READING_CONFIG.headerSize}px` }}
            >
              {books.length}
            </span>
          </div>

          <div
            className="flex-1 overflow-y-auto pr-1 mac-scrollbar"
            style={{ overscrollBehavior: "contain" }}
          >
            {books.map((book, i) => (
              <div
                key={i}
                className="py-1.5 first:pt-0 last:pb-0.5 group"
                style={{
                  borderBottom: i === books.length - 1 ? "none" : "1px solid var(--separator)"
                }}
              >
                <div className="flex items-center justify-between gap-1.5 mb-0.5 min-w-0">
                  <h3
                    className="font-minecraft leading-snug transition-colors duration-200 cursor-default truncate min-w-0 flex-1 text-[var(--text-primary)] group-hover:text-[var(--accent)]"
                    style={{ fontSize: `${READING_CONFIG.bookTitleSize}px` }}
                  >
                    {book.title}
                  </h3>
                  {book.status === "reading" && (
                    <span
                      className="flex-none shrink-0 inline-flex items-center gap-1 font-minecraft px-1.5 py-0.5 rounded-full font-medium"
                      style={{
                        background: "var(--accent-subtle)",
                        color: "var(--indicator-color)",
                        border: "1px solid var(--indicator-color)",
                        fontSize: `${READING_CONFIG.badgeSize}px`,
                      }}
                    >
                      <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: "var(--indicator-color)" }} />
                      reading..
                    </span>
                  )}
                </div>
                <p
                  className="font-minecraft truncate"
                  style={{
                    color: "var(--text-secondary)",
                    fontSize: `${READING_CONFIG.authorSize}px`
                  }}
                >
                  {book.author} <span style={{ opacity: 0.5 }}>·</span> {book.story ?? book.genre}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  )
}
