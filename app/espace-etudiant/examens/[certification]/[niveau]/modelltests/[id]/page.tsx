import {notFound} from 'next/navigation'
import ModelSkills from '@/components/exams/ModelSkills'
export default async function Page({params}:{params:Promise<{certification:string;niveau:string;id:string}>}){
 const {certification,niveau,id}=await params
 if((certification!=='goethe'&&certification!=='telc'&&certification!=='oesd')||(niveau!=='b1'&&niveau!=='b2'))notFound()
 return <ModelSkills provider={certification} level={niveau} id={id}/>
}
