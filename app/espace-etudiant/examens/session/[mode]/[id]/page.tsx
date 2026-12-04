import Reader from '@/components/exams/Reader'
export default async function Page({params}:{params:Promise<{id:string;mode:string}>}){const {id,mode}=await params;return <Reader id={id} routeMode={mode}/>}
