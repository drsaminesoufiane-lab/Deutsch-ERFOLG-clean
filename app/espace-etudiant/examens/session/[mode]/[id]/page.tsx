import Reader from '@/components/exams/Reader'
export default async function Page({params,searchParams}:{params:Promise<{id:string;mode:string}>;searchParams:Promise<{skill?:string}>}){const [{id,mode},{skill}]=await Promise.all([params,searchParams]);return <Reader id={id} routeMode={mode} routeSkill={skill}/>}
