import {notFound} from 'next/navigation'
import GlobalB1 from '@/components/exams/GlobalB1'
export default async function Page({params,searchParams}:{params:Promise<{certification:string;niveau:string}>;searchParams:Promise<{session?:string}>}){
 const [{certification,niveau},{session}]=await Promise.all([params,searchParams])
 if((certification!=='goethe'&&certification!=='oesd')||niveau!=='b1')notFound()
 return <GlobalB1 provider={certification} sessionId={session}/>
}
