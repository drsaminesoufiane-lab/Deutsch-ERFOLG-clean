import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { GoogleAuth } from 'google-auth-library'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
const headers = { 'Cache-Control': 'private, no-store' }
const reply = (data: unknown, status = 200) => NextResponse.json(data, { status, headers })
type Row = { dimensionValues?: {value?: string}[]; metricValues?: {value?: string}[] }
type Report = { rows?: Row[] }
const metric = (row: Row | undefined, i = 0) => Number(row?.metricValues?.[i]?.value || 0)
const table = (report?: Report) => (report?.rows || []).map(r => ({ name: r.dimensionValues?.[0]?.value || '(not set)', value: metric(r) }))

export async function GET(req: NextRequest) {
  const bearer = req.headers.get('authorization')
  if (!bearer?.startsWith('Bearer ')) return reply({ error: 'Session requise.' }, 401)
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  if (!url || !key) return reply({ error: 'Configuration Supabase manquante.' }, 503)
  const supabase = createClient(url, key, { global: { headers: { Authorization: bearer } }, auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } })
  try {
    const {data: {user}, error: authError} = await supabase.auth.getUser(bearer.slice(7))
    if (authError || !user) return reply({error: 'Session invalide.'}, 401)
    const {data: access, error: accessError} = await supabase.rpc('admin_my_access')
    if (accessError || access?.owner !== true) return reply({error: 'Accès réservé au propriétaire.'}, 403)
    const period = req.nextUrl.searchParams.get('period') || '7'
    const ranges: Record<string,string> = { '1':'today', '7':'6daysAgo', '30':'29daysAgo', '90':'89daysAgo' }
    if (!Object.prototype.hasOwnProperty.call(ranges, period)) return reply({error:'Période invalide.'},400)
    const property = process.env.GA4_PROPERTY_ID || ''
    const raw = process.env.GOOGLE_ANALYTICS_CREDENTIALS
    if (!/^\d+$/.test(property) || !raw) return reply({error:'Variables GA4 manquantes ou invalides sur Vercel.'},503)
    let credentials: {type?:string;client_email?:string;private_key?:string}
    try { credentials = JSON.parse(raw) } catch { return reply({error:'Le secret Google doit contenir un JSON valide.'},503) }
    if (credentials.type !== 'service_account' || !credentials.client_email || !credentials.private_key) return reply({error:'Identifiants du compte de service incomplets.'},503)
    const auth = new GoogleAuth({credentials: {client_email: credentials.client_email, private_key: credentials.private_key}, scopes:['https://www.googleapis.com/auth/analytics.readonly']})
    const client = await auth.getClient()
    const dateRanges = [{ startDate: ranges[period], endDate: 'today' }]
    const base = { dateRanges }
    const by = (dimension: string, name: string, limit = 12) => ({...base, dimensions:[{name:dimension}],metrics:[{name}],limit,orderBys:[{metric:{metricName:name},desc:true}]})
    const requests = [
      {...base,metrics:['totalUsers','sessions','screenPageViews','newUsers'].map(name=>({name}))},
      {...base,dimensions:[{name:'date'}],metrics:[{name:'totalUsers'}],orderBys:[{dimension:{dimensionName:'date'}}],limit:90},
      by('sessionDefaultChannelGroup','sessions'), by('country','totalUsers'), by('pagePath','screenPageViews'),
    ]
    const result = await client.request<{reports?:Report[]}>({url:`https://analyticsdata.googleapis.com/v1beta/properties/${property}:batchRunReports`,method:'POST',data:{requests},timeout:15000})
    const reports = result.data.reports
    if (!reports || reports.length !== 5) return reply({error:'Réponse Google Analytics incomplète.'},502)
    const summary = reports[0].rows?.[0]
    return reply({ users:metric(summary,0), sessions:metric(summary,1), views:metric(summary,2), newUsers:metric(summary,3), daily:table(reports[1]), sources:table(reports[2]), countries:table(reports[3]), pages:table(reports[4]), updatedAt:new Date().toISOString() })
  } catch (e) {
    // Never log the OAuth response, request headers or credentials.
    const status = (e as {response?:{status?:number}})?.response?.status
    if (status === 403) return reply({error:'Google refuse l’accès : vérifier le rôle Lecteur et l’API Data.'},502)
    if (status === 429) return reply({error:'Quota Google Analytics atteint. Réessayer plus tard.'},429)
    return reply({error:'Connexion aux statistiques impossible. Vérifier la configuration Google et réessayer.'},502)
  }
}
