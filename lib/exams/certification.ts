import type {Provider,Skill} from '@/components/exams/data'

const skills:Record<Provider,readonly Skill[]>={
  goethe:['lesen','hoeren','schreiben','sprechen'],
  telc:['lesen','hoeren','sprachbausteine','schreiben','sprechen'],
  oesd:['lesen','hoeren','schreiben','sprechen'],
}

export function skillsForCertification(provider:Provider):readonly Skill[]{return skills[provider]}
export function supportsCertificationSkill(provider:Provider,skill:Skill):boolean{return skills[provider].includes(skill)}
