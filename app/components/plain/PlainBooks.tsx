import Image from "next/image"
import { books } from "../widgets/ReadingWidget"
import styles from "./PlainBooks.module.css"

export default function PlainBooks() {
  return (
    <ul className={styles.shelf}>
      {books.map((book) => (
        <li key={book.title} className={styles.book}>
          <a href={book.href} target="_blank" rel="noreferrer" className={styles.link}>
            <div className={styles.volume} aria-hidden="true" data-tour-box>
              <div className={styles.pages} />
              <div className={styles.cover}>
                <Image
                  src={book.cover}
                  alt=""
                  fill
                  sizes="(max-width: 440px) 42vw, (max-width: 630px) 184px, (max-width: 760px) 29vw, 204px"
                />
              </div>
            </div>
            <h3 className={styles.title}>{book.title}</h3>
          </a>
          <p className={styles.byline}>{book.author} · {book.story ?? book.genre}</p>
          {book.status === "reading" && <span className={styles.status}>Currently reading</span>}
        </li>
      ))}
    </ul>
  )
}
