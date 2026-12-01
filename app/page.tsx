import CookiePreferencesButton from '@/components/analytics/CookiePreferencesButton'
import HomePageClient from './HomePageClient'
import { getPublicGrammarStats } from '@/lib/grammar/publicShowcase'

// Le corpus reste serveur. Next.js prérend la page lors du build standard.
export default function HomePage() {
  return <><HomePageClient grammarStats={getPublicGrammarStats()} />
<div className="de-cookie-preferences-inline" style={{padding:"8px 16px",textAlign:"center"}}><CookiePreferencesButton /></div></>
}
