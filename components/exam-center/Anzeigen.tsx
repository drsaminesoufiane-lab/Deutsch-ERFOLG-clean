import type { ReactNode } from 'react'
import { Newspaper } from 'lucide-react'
import s from './anzeigen.module.css'
import reader from '../exams/exams.module.css'

type Notice = { title: string; body: string }

// Some editions store the whole notice board as one translated document.
function splitBoard(texts: Notice[]) {
  if (texts.length !== 1) return null
  const lines = texts[0].body.trim().split(/\r?\n/)
  if (lines.length < 2 || !lines.every((line, i) =>
    line[0] === String.fromCharCode(65 + i) && /^[A-Z]\s+\S/.test(line))) return null
  return lines.map(line => ({ title: line[0], body: line.slice(1).trimStart() }))
}

export function isAnzeigenPart(provider: string, level: string, skill: string,
  part: { title: string; instruction: string; texts: Notice[] }) {
  return (provider === 'goethe' || provider === 'oesd') && (level === 'b1' || level === 'b2') &&
    skill === 'lesen' && (part.texts.length > 1 || !!splitBoard(part.texts)) &&
    (/\b(?:[a-zäöüß]*anzeigen?|inserate?)\b/i.test(part.title + ' ' + part.instruction) ||
      part.texts.every(text => /^(?:Anzeige|Inserat)\s+[a-z0-9]\b/i.test(text.title)))
}

type Props = {
  texts: Notice[]
  simulation: boolean
  corrected: boolean
  evidence?: string
  translation: (index: number) => ReactNode
}

export default function Anzeigen({ texts, simulation, corrected, evidence, translation }: Props) {
  const board = splitBoard(texts)
  return <>
    {board && <h3>{texts[0].title}</h3>}
    <div className={simulation ? s.exam : s.practice}>
    {(board ?? texts).map(({ title, body }, index) => {
      const start = corrected && evidence ? body.indexOf(evidence) : -1
      return <article className={s.card} key={index}>
        <h3>{title}{!simulation && <Newspaper aria-hidden="true" size={17} />}</h3>
        <p>{start >= 0 && evidence
          ? <>{body.slice(0, start)}<mark className={reader.evidenceMark}>{evidence}</mark>{body.slice(start + evidence.length)}</>
          : body}</p>
        {!board && translation(index)}
      </article>
    })}
    </div>
    {board && translation(0)}
  </>
}
