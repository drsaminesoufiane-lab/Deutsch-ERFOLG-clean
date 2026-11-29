import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, BookOpen, CheckCircle2, GraduationCap } from 'lucide-react'
import HomePageClient from '../HomePageClient'
import { getPublicGrammarStats } from '@/lib/grammar/publicShowcase'
import { content, type Lang } from './_content'
const base = 'https://www.deutsch-erfolg.com'
const languages = {fr:base+'/apprendre-allemand/fr',de:base+'/apprendre-allemand/de',en:base+'/apprendre-allemand/en',ar:base+'/apprendre-allemand/ar','x-default':base+'/apprendre-allemand/de'}
export function learningMetadata(lang: Lang): Metadata {
  const c = content[lang]
  return {title:{absolute:c.title},description:c.desc,alternates:{canonical:languages[lang],languages},robots:{index:true,follow:true},openGraph:{title:c.title,description:c.desc,url:languages[lang],siteName:'Deutsch Erfolg',type:'website',locale:({fr:'fr_FR',de:'de_DE',en:'en_GB',ar:'ar_MA'})[lang]},twitter:{card:'summary',title:c.title,description:c.desc}}
}
export default function LearningPage({lang}:{lang:Lang}) {
  const c = content[lang]
  return <HomePageClient grammarStats={getPublicGrammarStats()} learningLanguage={lang}>
    <div className="de-public-learning" lang={lang} dir={lang==='ar'?'rtl':'ltr'}>
      <section className="hero-section">
        <div className="hero-container">
          <div className="hero-content">
            <div className="hero-label"><span className="label-dot" />{c.eyebrow} · A1 A2 B1 B2</div>
            <h1>{c.heading}</h1>
            <p className="hero-description">{c.intro}</p>
            <div className="hero-actions"><a className="primary-button" href="#mini-test">{c.quizHeading}<ArrowRight size={18}/></a></div>
          </div>
          <div className="hero-visual">
            <div className="visual-card main-visual-card">
              <div className="visual-card-top"><h2>{c.levelHeading}</h2><div className="visual-trophy"><GraduationCap size={25}/></div></div>
              <div className="visual-levels">{c.levels.map((level,i)=><div className="visual-level" key={level}><div className="level-circle" lang="de" dir="ltr">{['A1','A2','B1','B2'][i]}</div><div><p>{level}</p></div><CheckCircle2 size={18} aria-hidden="true"/></div>)}</div>
            </div>
          </div>
        </div>
      </section>
      <section className="levels-section" id="mini-test">
        <div className="section-container">
          <div className="section-heading"><span className="section-eyebrow">DEUTSCH ERFOLG</span><h2>{c.quizHeading}</h2></div>
          <div className="de-seo-questions">{c.quiz.map(([question,options,answer,explanation],i)=><article key={question} className="level-card de-seo-question"><div className="level-card-top"><span className="section-eyebrow">0{i+1}</span><BookOpen size={22} aria-hidden="true"/></div><h3 lang="de" dir="ltr">{question}</h3><ol type="A" lang="de" dir="ltr">{options.map(option=><li key={option}>{option}</li>)}</ol><details><summary>{c.reveal}</summary><p><strong lang="de" dir="ltr">{options[answer]}</strong> — {explanation}</p></details></article>)}</div>
        </div>
      </section>
      <section className="skills-section"><div className="section-container"><div className="section-heading"><h2>{c.tipsHeading}</h2><p>{c.tips}</p></div></div></section>
      <section className="final-cta"><h2>{c.continueTitle}</h2><p>{c.continueText}</p><div className="de-seo-actions"><Link className="final-cta-button" href="/inscription">{c.cta}<ArrowRight size={18}/></Link><Link className="de-seo-login" href="/connexion">{c.login}</Link></div></section>
    </div>
  </HomePageClient>
}
