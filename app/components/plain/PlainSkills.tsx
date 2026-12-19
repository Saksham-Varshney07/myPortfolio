import { BrainCircuit, Code2, Database, Network, ScanEye, type LucideIcon } from "lucide-react"
import type { IconType } from "react-icons"
import {
  SiC, SiCplusplus, SiCss, SiExpress, SiFirebase, SiFlask, SiGit, SiGooglechrome, SiHtml5,
  SiJavascript, SiMongodb, SiMysql, SiNodedotjs, SiNumpy, SiOpencv, SiPandas,
  SiPostgresql, SiPython, SiPytorch, SiReact, SiTypescript,
} from "react-icons/si"
import { skills } from "@/config/skills"
import styles from "./PlainPortfolio.module.css"

const skillIcons: Partial<Record<string, [IconType | LucideIcon, string]>> = {
  "C++": [SiCplusplus, "#00599c"],
  C: [SiC, "#5469a6"],
  Python: [SiPython, "#3776ab"],
  JavaScript: [SiJavascript, "#a27900"],
  HTML: [SiHtml5, "#e34f26"],
  CSS: [SiCss, "#663399"],
  NodeJS: [SiNodedotjs, "#43853d"],
  ExpressJS: [SiExpress, "#4b5563"],
  ReactJS: [SiReact, "#087ea4"],
  Git: [SiGit, "#f05032"],
  PostgreSQL: [SiPostgresql, "#336791"],
  MySQL: [SiMysql, "#00758f"],
  MongoDB: [SiMongodb, "#168348"],
  "Firebase (Firestore)": [SiFirebase, "#d95700"],
  SQL: [Database, "#287daf"],
  PyTorch: [SiPytorch, "#ee4c2c"],
  Pandas: [SiPandas, "#5c3095"],
  NumPy: [SiNumpy, "#427cab"],
  "Machine Learning": [BrainCircuit, "#7552b8"],
  "Deep Learning": [Network, "#ae397b"],
  TypeScript: [SiTypescript, "#3178c6"],
  Flask: [SiFlask, "#42556e"],
  OpenCV: [SiOpencv, "#148246"],
  YOLOv8: [ScanEye, "#635bdb"],
  "Chrome Extension API": [SiGooglechrome, "#1a73e8"],
}

const portfolioSkills = [...new Set([
  ...Object.entries(skills).filter(([category]) => category !== "Others").flatMap(([, items]) => items),
  "Deep Learning", "TypeScript", "Flask", "OpenCV", "YOLOv8", "Chrome Extension API",
])]

export default function PlainSkills() {
  return (
    <div className={styles.skillWindow} data-tour-box>
      <div className={styles.skillTrack}>
        {[false, true].map((duplicate) => (
          <ul
            key={String(duplicate)}
            className={styles.skillBadges}
            aria-label={duplicate ? undefined : "Skills and technologies"}
            aria-hidden={duplicate || undefined}
          >
            {portfolioSkills.map((skill) => {
              const [Icon, color] = skillIcons[skill] ?? [Code2, "#4b5563"]
              return (
                <li key={skill}>
                  <Icon size={18} color={color} aria-hidden="true" />
                  <span>{skill}</span>
                </li>
              )
            })}
          </ul>
        ))}
      </div>
    </div>
  )
}
