import CampusSessionGuard from './CampusSessionGuard'
import {CampusPreferences} from './CampusLanguage'
import './v46.css'
import './v47.css'
import './v48.css'
import type { ReactNode } from 'react'
import './campus.css'
export default function Layout({children}:{children:ReactNode}){return <CampusPreferences><CampusSessionGuard/>{children}</CampusPreferences>}
