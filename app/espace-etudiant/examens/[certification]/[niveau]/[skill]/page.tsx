import {notFound} from 'next/navigation'
import SkillCatalog from '@/components/exams/SkillCatalog'
const providers=['goethe','telc','oesd'],levels=['b1','b2'],skills=['lesen','hoeren','schreiben','sprechen','sprachbausteine']
export default async function Page({params}:{params:Promise<{certification:string;niveau:string;skill:string}>}){const {certification,niveau,skill}=await params;if(!providers.includes(certification)||!levels.includes(niveau)||!skills.includes(skill))notFound();return <SkillCatalog provider={certification as 'goethe'|'telc'|'oesd'} level={niveau as 'b1'|'b2'} skill={skill as any}/>}
