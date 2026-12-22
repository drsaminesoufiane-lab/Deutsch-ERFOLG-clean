import type { ReactNode } from 'react'
import { Newspaper } from 'lucide-react'
import s from './anzeigen.module.css'
import reader from './exams.module.css'

type Notice = { title: string; body: string }

export function isAnzeigenPart(provider: string, level: string, skill: string,
  part: { title: string; instruction: string; texts: Notice[] }) {
  return (provider === 'goethe' || provider === 'oesd') && level !== 'b1' &&
    skill === 'lesen' && part.texts.length > 1 &&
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
  return <div className={simulation ? s.exam : s.practice}>
    {texts.map(({ title, body }, index) => {
      const start = corrected && evidence ? body.indexOf(evidence) : -1
      return <article className={s.card} key={index}>
        <h3>{title}{!simulation && <Newspaper aria-hidden="true" size={17} />}</h3>
        <p>{start >= 0 && evidence
          ? <>{body.slice(0, start)}<mark className={reader.evidenceMark}>{evidence}</mark>{body.slice(start + evidence.length)}</>
          : body}</p>
        {translation(index)}
      </article>
    })}
  </div>
}
