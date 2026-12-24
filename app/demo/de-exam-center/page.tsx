import {notFound} from 'next/navigation'
import ExamCenterPreview from '@/components/exam-center/ExamCenterPreview'
import {StudentPreviewShell} from '@/components/exam-center/StudentPreviewShell'
export const metadata={title:'DE Exam Center · Aperçu local'}
export default function Page(){
 if(process.env.NODE_ENV==='production')notFound()
 return <StudentPreviewShell><ExamCenterPreview/></StudentPreviewShell>
}
