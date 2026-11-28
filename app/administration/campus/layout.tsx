'use client'
import Link from 'next/link'
import {usePathname} from 'next/navigation'
import type {ReactNode} from 'react'
import {School,LayoutDashboard,Mail,Wallet,ChevronRight,ArrowUpRight} from 'lucide-react'
import './campus-admin.css'
import './v44.css'
const root='/administration/campus'
const links=[{href:root,label:'Vue d’ensemble',desc:'Indicateurs & actions',Icon:LayoutDashboard},{href:root+'/etablissements',label:'Établissements',desc:'Répertoire & gestion',Icon:School},{href:root+'/demandes',label:'Inscriptions',desc:'Invitations & validations',Icon:Mail},{href:root+'/abonnements',label:'Abonnements',desc:'Contrats et quotas PRO',Icon:Wallet},{href:root+'/finances',label:'Finances Campus',desc:'Encaissements & graphiques',Icon:Wallet},{href:root+'/statistiques',label:'Statistiques',desc:'Réseau & renouvellements',Icon:LayoutDashboard}]
export default function CampusAdminLayout({children}:{children:ReactNode}){const path=usePathname();return <section className="cap-admin cap-premium-v5"><header className="cap-module-header"><div className="cap-module-identity"><span className="cap-module-mark"><School size={25} strokeWidth={1.6}/></span><div><div className="cap-crumb"><Link href="/administration">Administration</Link><ChevronRight size={12}/> Partenaires</div><strong>Campus <i>&</i> Partenaires</strong><small>Gestion du réseau d’établissements</small></div></div><Link className="cap-invite-cta" href={root+'/demandes?tab=create'}>Inviter une école <ArrowUpRight size={16}/></Link></header><nav className="cap-module-nav" aria-label="Rubriques Campus">{links.map(({href,label,desc,Icon},i)=><Link key={href} href={href} aria-current={(path===href||(href!==root&&path.startsWith(href+'/')))?'page':undefined}><span className="cap-module-icon"><Icon size={20} strokeWidth={1.7}/></span><span><strong>{label}</strong><small>{desc}</small></span><span className="cap-nav-index">0{i+1}</span></Link>)}</nav>{children}</section>}
