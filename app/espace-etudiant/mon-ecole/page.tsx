'use client'
import SchoolOverview from '@/components/student/SchoolOverviewV18'
import CampusPaymentNotices from '@/components/student/CampusPaymentNotices'
import CampusBrand from '@/components/student/CampusBrand'
import CampusStudentInvitations from '@/components/student/CampusStudentInvitations'
export default function Page(){return <SchoolOverview brand={<CampusBrand/>} payments={<CampusPaymentNotices/>} invitations={<CampusStudentInvitations full/>}/>}
