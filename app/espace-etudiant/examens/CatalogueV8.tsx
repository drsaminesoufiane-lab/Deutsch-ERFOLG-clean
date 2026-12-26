'use client'
import Link from 'next/link'
import {useEffect,useState,type CSSProperties} from 'react'
import {BookOpen,Headphones,PenLine,Mic,Lightbulb,BookText,ChartNoAxesColumnIncreasing,GraduationCap,ClipboardCheck,ArrowUpRight,ArrowRight,ChartNoAxesColumn,ShieldCheck} from 'lucide-react'
import {base,providers,sessionPath,exam,skillCatalog,useWords,type Model,type Provider,type Level,type Skill} from '@/components/exams/data'
import {skillsForCertification} from '@/lib/exams/certification'
import {compareModelltests,modelltestNumber} from '@/components/exams/display'
import LegacyTelcCatalogue from '@/components/exams/LegacyTelcCatalogue'
import s from '@/components/exams/exams.module.css'
import {useLanguage} from '@/contexts/LanguageContext'
import home from './CatalogueV8.module.css'

const skills=[['Lesen',BookOpen,'lesen'],['Hören',Headphones,'hoeren'],['Schreiben',PenLine,'schreiben'],['Sprechen',Mic,'sprechen'],['Sprachbausteine',BookText,'sprachbausteine']] as const
type SkillStatus={count:number;error:boolean}
const certifications=[{id:'goethe' as Provider,name:'Goethe',subtitle:'Goethe-Zertifikat',tone:'#52745c'},{id:'telc' as Provider,name:'telc',subtitle:'telc Deutsch',tone:'#a15458'},{id:'oesd' as Provider,name:'ÖSD',subtitle:'Österreichisches Sprachdiplom',tone:'#5b6687'}]
const homeWords={
 fr:{title:'Choisis ta certification',intro:'Prépare les épreuves avec des sujets et des stratégies réunis au même endroit.',b1:'Ouvrir le B1',b2:'Ouvrir le B2',performance:'Mes performances',performanceHint:'Consulter mes résultats et ma progression',independent:'Préparation indépendante · Deutsch Erfolg',note:'Préparation indépendante, sans affiliation officielle avec les organismes de certification.'},
 de:{title:'Wähle deine Prüfung',intro:'Bereite dich mit Tests und Strategien an einem Ort auf die Prüfung vor.',b1:'B1 öffnen',b2:'B2 öffnen',performance:'Meine Ergebnisse',performanceHint:'Ergebnisse und Lernfortschritt ansehen',independent:'Unabhängige Vorbereitung · Deutsch Erfolg',note:'Unabhängige Vorbereitung ohne offizielle Partnerschaft mit Prüfungsorganisationen.'},
 en:{title:'Choose your certification',intro:'Prepare with practice tests and strategies gathered in one place.',b1:'Open B1',b2:'Open B2',performance:'My performance',performanceHint:'Review my results and progress',independent:'Independent preparation · Deutsch Erfolg',note:'Independent preparation, with no official affiliation with the certification bodies.'},
 ar:{title:'اختر الشهادة',intro:'استعد للاختبارات والاستراتيجيات في مكان واحد.',b1:'افتح B1',b2:'افتح B2',performance:'أدائي',performanceHint:'راجع نتائجي وتقدمي',independent:'تحضير مستقل · Deutsch Erfolg',note:'تحضير مستقل، دون شراكة رسمية مع هيئات الشهادات.'}
} as const
export default function Catalogue({provider,level}:{provider?:Provider;level?:Level}){
 const t=useWords(),{language}=useLanguage(),lang=(String(language) in homeWords?String(language):'de') as keyof typeof homeWords,homeText=homeWords[lang]
 const [models,setModels]=useState<Model[]|null>(null),[failed,fail]=useState(false)
 const [skillStatus,setSkillStatus]=useState<Partial<Record<Skill,SkillStatus>>>({})
 useEffect(()=>{
  let live=true
  setSkillStatus({})
  if(provider&&level)for(const skill of skillsForCertification(provider)){
   skillCatalog({provider,level,skill}).then(rows=>{if(live)setSkillStatus(old=>({...old,[skill]:{count:rows.length,error:false}}))})
    .catch(()=>{if(live)setSkillStatus(old=>({...old,[skill]:{count:0,error:true}}))})
  }
  return()=>{live=false}
 },[provider,level])
 useEffect(()=>{let live=true;setModels(null);fail(false);if(provider&&level)exam<Model[]>('catalog',{provider,level}).then(rows=>{if(live)setModels([...rows].sort(compareModelltests))}).catch(()=>{if(live)fail(true)});return()=>{live=false}},[provider,level])
 const name=provider?providers[provider]:'', full=name+' '+(level||'').toUpperCase()
 const pending=t('Contenu en préparation','In Vorbereitung','In preparation','قيد الإعداد')
 const available=!!models?.length
 if(!provider)return <main className={`${s.shell} ${home.home}`} dir={lang==='ar'?'rtl':'ltr'}>
  <header className={home.homeHero}><div><span className={home.homeEyebrow}><GraduationCap size={15}/> DE Exam Center</span><h1>{homeText.title}</h1><p>{homeText.intro}</p></div><span className={home.independent}><ShieldCheck size={15}/>{homeText.independent}</span></header>
  <div className={home.certGrid} aria-label={t('Choisir une certification','Prüfung wählen','Choose a certification','اختر الشهادة')}>{certifications.map((cert,i)=><article key={cert.id} className={home.certCard} style={{'--cert-tone':cert.tone} as CSSProperties}><div className={home.certTop}><span className={home.certIndex}>0{i+1}</span><span className={home.certWordmark}>{cert.name}</span><ArrowUpRight size={18} aria-hidden="true"/></div><div><small className={home.certLabel}>{t('PRÉPARATION INDÉPENDANTE','UNABHÄNGIGE VORBEREITUNG','INDEPENDENT PREPARATION','تحضير مستقل')}</small><h2>{cert.subtitle}</h2></div><p className={home.certNote}>{homeText.note}</p><div className={home.levelButtons}><Link href={`${base}/${cert.id}/b1`}>{homeText.b1}<ArrowRight size={15}/></Link><Link href={`${base}/${cert.id}/b2`}>{homeText.b2}<ArrowRight size={15}/></Link></div></article>)}</div>
  <Link className={home.performanceCard} href="/espace-etudiant/resultats"><span><ChartNoAxesColumn size={20}/></span><span><strong>{homeText.performance}</strong><small>{homeText.performanceHint}</small></span><ArrowUpRight size={18}/></Link>
 </main>
 return <main className={s.shell} dir={lang==='ar'?'rtl':'ltr'}>
  <nav className={s.breadcrumb}><Link href={base}>{t('Examens','Prüfungen','Exams','الامتحانات')}</Link>{provider&&<> <span>/</span> <Link href={base+'/'+provider}>{name}</Link></>}{level&&<> <span>/</span> <span>{level.toUpperCase()}</span></>}</nav>
  <header className={s.hero}>
   <div className={s.heroCopy}><small className={s.eyebrow}><GraduationCap size={15}/>{provider?name:t('PRÉPARATION CERTIFIÉE','ZERTIFIZIERTE VORBEREITUNG','CERTIFICATION PREP','تحضير معتمد')}{level&&' · '+level.toUpperCase()}</small><h1>{full.trim()||t('Préparation aux examens','Prüfungsvorbereitung','Exam preparation','التحضير للامتحانات')}</h1><p>{level?t('Un espace de préparation clair, progressif et adapté à votre certification.','Dein klarer, schrittweiser Vorbereitungsbereich.','A clear, guided preparation space for your exam.','مساحة تحضير واضحة وتدريجية تناسب شهادتك.'):provider?t('Choisissez votre niveau pour découvrir les sujets disponibles.','Wähle dein Niveau und entdecke verfügbare Tests.','Choose your level to explore available tests.','اختر مستواك لاكتشاف الاختبارات المتاحة.'):t('Choisissez une certification pour commencer votre parcours.','Wähle eine Prüfung für deinen Lernweg.','Choose a certification to begin your preparation.','اختر شهادة لبدء مسارك.')}</p></div>
   <div className={s.heroStats}>{[[String(models?.length??'—'),t('Modelltests','Modelltests','Model tests','اختبارات')],[String(4),t('compétences','Fertigkeiten','skills','مهارات')],[models?.length?String(Math.max(...models.map(m=>m.minutes))):'—',t('minutes max.','Minuten max.','max minutes','دقيقة كحد أقصى')]].map(([n,label])=><div key={label}><strong>{n}</strong><span>{label}</span></div>)}</div>
  </header>
  {!provider?<><div className={s.sectionHeading}><div><small className={s.eyebrow}>{t('VOTRE PARCOURS','DEIN LERNWEG','YOUR PATH','مسارك')}</small><h2>{t('Choisir une certification','Prüfung wählen','Choose a certification','اختر الشهادة')}</h2></div></div><div className={s.grid}>{Object.entries(providers).map(([id,label],i)=><Link className={s.card} key={id} href={base+'/'+id}><span className={s.iconTile}><GraduationCap/></span><span className={s.cardBody}><small>{t('CERTIFICATION','PRÜFUNG','CERTIFICATION','شهادة')} 0{i+1}</small><h3>{label}</h3><span className={s.cardMeta}>B1 <i/> B2</span></span><ArrowUpRight className={s.cardArrow}/></Link>)}</div></>:!level?<><div className={s.sectionHeading}><div><small className={s.eyebrow}>{name.toUpperCase()}</small><h2>{t('Choisir un niveau','Niveau wählen','Choose a level','اختر المستوى')}</h2></div></div><div className={s.grid}>{['b1','b2'].map(l=><Link className={s.levelCard} key={l} href={base+'/'+provider+'/'+l}><span className={s.levelMark}>{l.toUpperCase()}</span><span><small>{name}</small><h3>{t('Voir la préparation','Vorbereitung ansehen','Explore preparation','استكشف التحضير')}</h3></span><ArrowUpRight/></Link>)}</div></>:<>
   <div className={s.sectionHeading}><div><small className={s.eyebrow}>{t('VOTRE ESPACE','DEIN BEREICH','YOUR STUDY SPACE','مساحة الدراسة')}</small><h2>{t('Préparez chaque étape','Bereite dich gezielt vor','Prepare for every step','استعد لكل مرحلة')}</h2></div></div>
   <div className={s.infoGrid}>
    <article className={s.infoCard}><span className={s.iconTile}><ClipboardCheck/></span><div><h3>{t('Structure de l’examen','Prüfungsaufbau','Exam format','بنية الامتحان')}</h3><p>{available?models!.map(m=>`${m.parts} ${t('parties','Teile','parts','أجزاء')} · ${m.count} ${t('questions','Fragen','questions','أسئلة')}`).join(' / '):pending}</p>{models?.some(m=>m.model==='lesen-original-01')&&<small>{t('1 point par bonne réponse · objectif dès 18/30','1 Punkt pro richtige Antwort · Ziel ab 18/30','1 point per correct answer · target at 18/30','نقطة لكل إجابة صحيحة · الهدف عند 18/30')}</small>}</div></article>
    <article className={s.infoCard}><span className={s.iconTile}><Lightbulb/></span><div><h3>{t('Stratégie de lecture','Lesestrategie','Reading strategy','استراتيجية القراءة')}</h3><p>{t('Repérez les négations, les dates et les reformulations avant de choisir.','Achte vor der Auswahl auf Verneinungen, Daten und Umschreibungen.','Look for negatives, dates and paraphrases before choosing.','انتبه إلى النفي والتواريخ وإعادة الصياغة قبل الاختيار.')}</p></div></article>
    <article className={s.infoCard}><span className={s.iconTile}><BookText/></span><div><h3>{t('Vocabulaire essentiel','Wichtiger Wortschatz','Essential vocabulary','المفردات الأساسية')}</h3>{models?.some(m=>m.model==='lesen-original-01')?<div className={s.wordChips}>{[['die Anmeldung',t('inscription','Registrierung','registration','التسجيل')],['ausleihen',t('emprunter','borgen','borrow','يستعير')],['ehrenamtlich',t('bénévole','freiwillig','voluntary','تطوعي')],['spätestens',t('au plus tard','nicht später als','at the latest','على أقصى تقدير')]].map(([word,translation])=><span key={word}><b lang="de">{word}</b><small>{translation}</small></span>)}</div>:<p>{pending}</p>}</div></article>
    <Link className={s.infoCard} href="/espace-etudiant/resultats"><span className={s.iconTile}><ChartNoAxesColumnIncreasing/></span><div><h3>{t('Vos performances','Deine Ergebnisse','Your performance','أداؤك')}</h3><p>{t('Retrouvez vos résultats et votre progression.','Sieh dir Ergebnisse und Fortschritt an.','Review your results and progress.','راجع نتائجك وتقدمك.')}</p></div><ArrowUpRight className={s.cardArrow}/></Link>
   </div>
   <div className={s.sectionHeading}><div><small className={s.eyebrow}>{t('COMPÉTENCES','FERTIGKEITEN','SKILLS','المهارات')}</small><h2>{t('Préparation par compétence','Vorbereitung nach Fertigkeit','Practice by skill','التدريب حسب المهارة')}</h2></div></div>
   <div className={s.skillGrid}>{skills.filter(([, ,slug])=>skillsForCertification(provider).includes(slug)).map(([label,Icon,slug])=>{
    const status=skillStatus[slug],ready=Boolean(status&&status.count>0),href=base+'/'+provider+'/'+level+'/'+slug
    const statusText=!status?t('Chargement…','Laden…','Loading…','جار التحميل…'):status.error?t('Catalogue indisponible','Katalog nicht verfügbar','Catalogue unavailable','الفهرس غير متاح'):ready?t('Disponible','Verfügbar','Available','متاح'):pending
    const body=<><span className={s.iconTile}><Icon/></span><span><small>{slug.toUpperCase()}</small><h3>{label}</h3><p>{ready?t('Sujets et entraînement disponibles','Tests und Training verfügbar','Tests and practice available','الاختبارات والتدريب متاحان'):statusText}</p></span><span className={ready?s.statusReady:s.statusSoon}>{statusText}</span></>
    return ready?<Link key={slug} className={s.skillCard} href={href}>{body}</Link>:<article key={slug} className={s.skillCard}>{body}</article>
   })}</div>
   {provider==='telc'&&level==='b1'&&<LegacyTelcCatalogue/>}
   <div className={s.sectionHeading}><div><small className={s.eyebrow}>{t('SUJETS D’ENTRAÎNEMENT','ÜBUNGSTESTS','PRACTICE SETS','اختبارات التدريب')}</small><h2>Modelltests</h2></div></div>
   {models?.length?<div className={s.modelGrid}>{models.map(m=><Link key={m.id} className={s.modelCard} href={m.resume?sessionPath(m.resume.id,m.resume.mode):base+'/'+provider+'/'+level+'/modelltests/'+m.id}>
    <div className={s.modelTop}><span className={s.modelNumber}>{modelltestNumber(m.title)===null?'—':String(modelltestNumber(m.title)).padStart(2,'0')}</span><span className={s.modelBadge}>{t('MODÈLE','MODELL','MODEL','نموذج')}</span></div><small className={s.modelCert}>{full}</small><h3>Modelltest {modelltestNumber(m.title)===null?'—':String(modelltestNumber(m.title)).padStart(2,'0')}</h3><div className={s.skillIcons} aria-label="Fertigkeiten">{skills.filter(([, ,slug])=>skillsForCertification(provider).includes(slug)).map(([label,Icon])=><span key={label} title={label}><Icon size={16}/></span>)}</div><div className={s.modelMeta}><span><BookOpen size={15}/>Lesen</span><span>{m.minutes} min</span><span>{m.count} {t('questions','Fragen','questions','أسئلة')}</span></div><div className={s.progressLabel}><span>{m.resume?t('En cours','In Bearbeitung','In progress','قيد الإنجاز'):t('Progression','Fortschritt','Progress','التقدم')}</span><b>{m.progress??0}/{m.count}</b></div><div className={s.progressTrack}><span style={{width:`${m.count?Math.min(100,100*(m.progress??0)/m.count):0}%`}}/></div><div className={s.modelFooter}><span>{t('Meilleur résultat','Bestwert','Best score','أفضل نتيجة')} <b>{m.best===null?'—':m.best+'%'}</b></span><strong>{m.resume?t('Continuer','Fortsetzen','Continue','متابعة'):t('Découvrir','Ansehen','Open model','عرض النموذج')} <ArrowUpRight size={16}/></strong></div>
   </Link>)}</div>:<div className={s.emptyState} role="status">{failed?t('Catalogue indisponible','Katalog nicht verfügbar','Catalogue unavailable','الفهرس غير متاح'):models?pending:'…'}</div>}
  </>}
 </main>
}
