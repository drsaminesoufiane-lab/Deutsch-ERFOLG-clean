import ExamRuntime from '../../../../_shared/ExamRuntime'
export default async function Page({params}:{params:Promise<{exercise:string}>}){const {exercise}=await params;const match=exercise.match(/^exercice-(\d+)$/);return <ExamRuntime group="sprachbausteine-2" number={match?Number(match[1]):0}/>}
