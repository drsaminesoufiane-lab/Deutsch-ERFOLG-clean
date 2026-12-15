import { notFound, redirect } from 'next/navigation'
import TelcSkillEmpty from './TelcSkillEmpty'

const allowed = ['lesen', 'hoeren', 'schreiben', 'sprechen', 'sprachbausteine'] as const
type Skill = typeof allowed[number]

export default async function TelcSkillPage({params}:{params:Promise<{skill:string}>}) {
  const { skill:raw } = await params
  if (!allowed.includes(raw as Skill)) notFound()
  const skill = raw as Skill
  if (skill === 'lesen') redirect('/espace-etudiant/examens/b1/lesen')
  if (skill === 'sprachbausteine') redirect('/espace-etudiant/examens/b1/sprachbausteine')
  return <TelcSkillEmpty skill={skill} />
}
