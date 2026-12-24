import {notFound} from 'next/navigation'
import ExamCenterPreview from '@/components/exam-center/ExamCenterPreview'
export const metadata={title:'DE Exam Center · Aperçu local'}
export default function Page(){
 // Preview contains answer keys and local audio. Never expose it in a production build.
 if(process.env.NODE_ENV==='production')notFound()
 return <ExamCenterPreview/>
}
