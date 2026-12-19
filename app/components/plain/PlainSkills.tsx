import { BrainCircuit, Code2, Database, Network, ScanEye, type LucideIcon } from "lucide-react"
import type { IconType } from "react-icons"
import {
  SiC, SiCplusplus, SiCss, SiExpress, SiFirebase, SiFlask, SiGit, SiGooglechrome, SiHtml5,
  SiJavascript, SiMongodb, SiMysql, SiNodedotjs, SiNumpy, SiOpencv, SiPandas,
  SiPostgresql, SiPython, SiPytorch, SiReact, SiTypescript,
} from "react-icons/si"
import { skills } from "@/config/skills"
import styles from "./PlainPortfolio.module.css"

const skillIcons: Partial<Record<string, IconType | LucideIcon>> = {
  "C++": SiCplusplus,
  C: SiC,
  Python: SiPython,
  JavaScript: SiJavascript,
  HTML: SiHtml5,
  CSS: SiCss,
  NodeJS: SiNodedotjs,
  ExpressJS: SiExpress,
  ReactJS: SiReact,
  Git: SiGit,
  PostgreSQL: SiPostgresql,
  MySQL: SiMysql,
  MongoDB: SiMongodb,
  "Firebase (Firestore)": SiFirebase,
  SQL: Database,
  PyTorch: SiPytorch,
  Pandas: SiPandas,
  NumPy: SiNumpy,
  "Machine Learning": BrainCircuit,
  "Deep Learning": Network,
  TypeScript: SiTypescript,
  Flask: SiFlask,
  OpenCV: SiOpencv,
  YOLOv8: ScanEye,
  "Chrome Extension API": SiGooglechrome,
}

const portfolioSkills = [...new Set([
  ...Object.entries(skills).filter(([category]) => category !== "Others").flatMap(([, items]) => items),
  "Deep Learning", "TypeScript", "Flask", "OpenCV", "YOLOv8", "Chrome Extension API",
])]
export default function PlainSkills() {
  return (
    <ul className={styles.skillBadges} aria-label="Skills and technologies">
      {portfolioSkills.map((skill) => {
        const Icon = skillIcons[skill] ?? Code2
        return (
          <li key={skill} data-tour-box>
            <Icon size={18} aria-hidden="true" />
            <span>{skill}</span>
          </li>
        )
      })}
    </ul>
  )
}
