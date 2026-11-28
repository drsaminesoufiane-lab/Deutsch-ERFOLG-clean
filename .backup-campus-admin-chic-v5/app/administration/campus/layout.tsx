'use client'
import Link from 'next/link'
import {usePathname} from 'next/navigation'
import type {ReactNode} from 'react'
import {School,LayoutDashboard,Mail,Wallet,ShieldCheck} from 'lucide-react'
import './campus-admin.css'
const links=[{href:'/administration/campus',label:'Vue d’ensemble',Icon:LayoutDashboard},{href:'/administration/campus/demandes',label:'Invitations & validations',Icon:Mail},{href:'/administration/campus/abonnements',label:'Abonnements & licences',Icon:Wallet}]
export default function CampusAdminLayout({children}:{children:ReactNode}){const path=usePathname();return <section className="cap-admin"><div className="cap-nav"><div className="cap-nav-brand"><School size={22}/><div><strong>Campus & Partenaires</strong><small><ShieldCheck size={12}/> Administration principale</small></div></div><nav aria-label="Gestion Campus">{links.map(({href,label,Icon})=><Link key={href} href={href} aria-current={path===href?'page':undefined}><Icon size={17}/>{label}</Link>)}</nav></div>{children}</section>}
