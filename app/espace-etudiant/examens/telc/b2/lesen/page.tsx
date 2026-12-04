import Modes from '@/components/exams/Modes'
export default async function Page({searchParams}:{searchParams:Promise<{model?:string}>}){return <Modes provider="telc" level="b2" model={(await searchParams).model}/> }
