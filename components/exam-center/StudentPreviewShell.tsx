'use client'
import type {ReactNode} from 'react'
import './student-preview-shell.css'
import {useLanguage} from '@/contexts/LanguageContext'
import StudentSidebar from '@/components/student/StudentSidebar'
import StudentGlobalHeader from '@/components/student/StudentGlobalHeader'
import {RewardsProvider} from '@/components/student/rewards-v73/RewardsProvider'
import {ArenaProvider} from '@/components/student/arena-v74/Arena'

const examPath='/espace-etudiant/examens'
// Reuse the student shell without mounting the protected student route or changing its layout.
export function StudentPreviewShell({children}:{children:ReactNode}){
 const {isRTL}=useLanguage()
 return <div className="student-global-layout de-exam-preview-shell" dir={isRTL?'rtl':'ltr'}>
  <RewardsProvider><ArenaProvider>
   <StudentSidebar previewPath={examPath}/>
   <div className="student-global-content v44-hide-expiry">
    <StudentGlobalHeader previewPath={examPath}/>
    {children}
   </div>
  </ArenaProvider></RewardsProvider>
 </div>
}
