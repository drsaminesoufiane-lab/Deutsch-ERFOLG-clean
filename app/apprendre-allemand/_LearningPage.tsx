import type { Metadata } from 'next'
import { content, type Lang } from './_content'
const base = 'https://www.deutsch-erfolg.com'
const names = {fr:'Français',de:'Deutsch',en:'English',ar:'العربية'} as const
const languages = {fr:base+'/apprendre-allemand/fr',de:base+'/apprendre-allemand/de',en:base+'/apprendre-allemand/en',ar:base+'/apprendre-allemand/ar','x-default':base+'/apprendre-allemand/de'}
export function learningMetadata(lang: Lang): Metadata {
  const c = content[lang]
  return {title:{absolute:c.title},description:c.desc,alternates:{canonical:languages[lang],languages},robots:{index:true,follow:true},openGraph:{title:c.title,description:c.desc,url:languages[lang],siteName:'Deutsch Erfolg',type:'website',locale:({fr:'fr_FR',de:'de_DE',en:'en_GB',ar:'ar_MA'})[lang]},twitter:{card:'summary',title:c.title,description:c.desc}}
}
export default function LearningPage({lang}:{lang:Lang}) {
  const c = content[lang]
  return <main className="de-public-learning" lang={lang} dir={lang==='ar'?'rtl':'ltr'}>
    <nav aria-label={c.langs}><a href="/">Deutsch Erfolg · {c.home}</a><div>{(Object.keys(names) as Lang[]).map(l=><a key={l} href={'/apprendre-allemand/'+l} hrefLang={l} lang={l} aria-current={l===lang?'page':undefined}>{names[l]}</a>)}</div></nav>
    <header><p className="de-seo-kicker">{c.eyebrow} · A1 A2 B1 B2</p><h1>{c.heading}</h1><p>{c.intro}</p><a className="de-seo-cta" href="#mini-test">{c.quizHeading}</a></header>
    <section><h2>{c.levelHeading}</h2><ul className="de-seo-levels">{c.levels.map(level=><li key={level}>{level}</li>)}</ul></section>
    <section id="mini-test"><h2>{c.quizHeading}</h2>{c.quiz.map(([question,options,answer,explanation],i)=><article key={question} className="de-seo-question"><h3 lang="de" dir="ltr">{i+1}. {question}</h3><ol type="A" lang="de" dir="ltr">{options.map(option=><li key={option}>{option}</li>)}</ol><details><summary>{c.reveal}</summary><p><strong lang="de" dir="ltr">{options[answer]}</strong> — {explanation}</p></details></article>)}</section>
    <section><h2>{c.tipsHeading}</h2><p>{c.tips}</p></section>
    <section><h2>{c.continueTitle}</h2><p>{c.continueText}</p><div className="de-seo-actions"><a className="de-seo-cta" href="/inscription">{c.cta}</a><a href="/connexion">{c.login}</a></div></section>
  </main>
}
