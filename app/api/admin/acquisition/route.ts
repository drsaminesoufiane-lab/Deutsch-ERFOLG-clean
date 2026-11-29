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
    // Supabase presence is separate from GA4. Never correlate users with GA locations.
    if (req.nextUrl.searchParams.get('mode') === 'presence') {
      const now = new Date()
      const stamp = now.toISOString()
      const cutoff = new Date(now.getTime()-120000).toISOString()
      try {
        const campus = await supabase.rpc('campus_v4_professional_ids')
        if (campus.error || !Array.isArray(campus.data)) return reply({error:'Présence indisponible.'},502)
        const ids = campus.data.filter((v:unknown):v is string=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v))
        if(ids.length!==campus.data.length)return reply({error:'Présence indisponible.'},502)
        const zone='Africa/Casablanca'
        const dateParts=new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now)
        const value=(k:string)=>Number(dateParts.find(p=>p.type===k)?.value)
        const target=Date.UTC(value('year'),value('month')-1,value('day'))
        const formatter=new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'})
        let start=target
        for(let i=0;i<3;i++){const f=formatter.formatToParts(new Date(start));const n=(k:string)=>Number(f.find(p=>p.type===k)?.value);start+=target-Date.UTC(n('year'),n('month')-1,n('day'),n('hour'),n('minute'),n('second'))}
        // Presence is stored in student_presence, not profiles.
        async function loadActiveStudents() {
          type ActiveStudent = {id:string; full_name:string|null; last_seen_at:string}
          const unavailable = {error:true, count:null, data:null}
          try {
            const excluded = new Set<string>(ids)
            const presence = new Map<string,string>()
            const size = 200
            for (let offset=0;;) {
              const result = await supabase.from('student_presence')
                .select('user_id,last_seen_at',{count:'exact'})
                .gt('last_seen_at',cutoff).lte('last_seen_at',stamp)
                .order('user_id',{ascending:true}).range(offset,offset+size-1)
              if(result.error || result.count===null || !Array.isArray(result.data)) return unavailable
              for(const row of result.data) {
                if(typeof row.user_id==='string' && typeof row.last_seen_at==='string' && !excluded.has(row.user_id)) {
                  const previous=presence.get(row.user_id)
                  if(!previous || Date.parse(row.last_seen_at)>Date.parse(previous)) presence.set(row.user_id,row.last_seen_at)
                }
              }
              offset+=result.data.length
              if(offset>=result.count) break
              if(!result.data.length || offset>=100000) return unavailable
            }
            const keys=Array.from(presence.keys())
            const students:ActiveStudent[]=[]
            for(let i=0;i<keys.length;i+=100) {
              const result=await supabase.from('profiles').select('id,full_name')
                .eq('role','student').in('id',keys.slice(i,i+100))
              if(result.error || !Array.isArray(result.data)) return unavailable
              for(const row of result.data) {
                const last=presence.get(row.id)
                if(last) students.push({id:row.id,full_name:row.full_name,last_seen_at:last})
              }
            }
            students.sort((a,b)=>Date.parse(b.last_seen_at)-Date.parse(a.last_seen_at))
            return {error:false,count:students.length,data:students.slice(0,50)}
          } catch { return unavailable }
        }
        let today=supabase.from('profiles').select('id',{count:'exact',head:true}).eq('role','student').gte('created_at',new Date(start).toISOString()).lte('created_at',stamp)
        if(ids.length)today=today.not('id','in','('+ids.join(',')+')')
        const [a,b]=await Promise.all([loadActiveStudents(),today])
        return reply({studentsActive:a.error?null:a.count, students:a.error?null:(a.data||[]), registrationsToday:b.error?null:b.count,updatedAt:stamp})
      }catch{return reply({error:'Présence indisponible.'},502)}
    }
    const property = process.env.GA4_PROPERTY_ID || ''
    const raw = process.env.GOOGLE_ANALYTICS_CREDENTIALS
    if (!/^\d+$/.test(property) || !raw) return reply({error:'Variables GA4 manquantes ou invalides sur Vercel.'},503)
    let credentials: {type?:string;client_email?:string;private_key?:string}
    try { credentials = JSON.parse(raw) } catch { return reply({error:'Le secret Google doit contenir un JSON valide.'},503) }
    if (credentials.type !== 'service_account' || !credentials.client_email || !credentials.private_key) return reply({error:'Identifiants du compte de service incomplets.'},503)
    const auth = new GoogleAuth({credentials: {client_email: credentials.client_email, private_key: credentials.private_key}, scopes:['https://www.googleapis.com/auth/analytics.readonly']})
    const client = await auth.getClient()
    const endpoint = `https://analyticsdata.googleapis.com/v1beta/properties/${property}`
    if (req.nextUrl.searchParams.get('mode') === 'live') {
      const real = (dimensions: string[], name: string, limit=20) => client.request<Report>({url:endpoint+':runRealtimeReport',method:'POST',data:{dimensions:dimensions.map(name=>({name})),metrics:[{name}],limit,orderBys:[{metric:{metricName:name},desc:true}]},timeout:10000}).then(r=>r.data)
      const breakdown = (dimensions:string[], name:string, limit=20) => real(dimensions,name,limit).then(r=>dimensions.length===1?table(r):(r.rows||[]).map(row=>({name:(row.dimensionValues||[]).map(d=>d.value||'(not set)').reverse().join(' · '),value:metric(row)}))).catch(()=>null)
      const [live,countries,cities,devices,pages]=await Promise.all([
        client.request<Report>({url:endpoint+':runRealtimeReport',method:'POST',data:{metrics:[{name:'activeUsers'}]},timeout:15000}),
        breakdown(['countryId'],'activeUsers',250), breakdown(['country','city'],'activeUsers'), breakdown(['deviceCategory'],'activeUsers'), breakdown(['unifiedScreenName'],'screenPageViews')
      ])
      return reply({activeUsers:metric(live.data.rows?.[0]),countries,cities,devices,pages,updatedAt:new Date().toISOString()})
    }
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
    // Auxiliary reports are independent: a failure must never turn into a zero.
    const extra = client.request<{reports?:Report[]}>({url:endpoint+':batchRunReports',method:'POST',data:{requests:[by('deviceCategory','sessions'),by('browser','sessions'),by('sessionSourceMedium','sessions',20)]},timeout:15000})
      .then(x=>{const a=x.data.reports;if(!a||a.length!==3)return null;return {devices:table(a[0]),browsers:table(a[1]),details:table(a[2])}}).catch(()=>null)
    const business = (async()=>{
      try {
        // Morocco calendar, independent of the Analytics property's timezone.
        const zone='Africa/Casablanca'
        const parts=new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date())
        const val=(k:string)=>Number(parts.find(p=>p.type===k)?.value)
        const target=Date.UTC(val('year'),val('month')-1,val('day')-Number(period)+1)
        const formatter=new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'})
        let stamp=target
        for(let i=0;i<3;i++){const f=formatter.formatToParts(new Date(stamp));const n=(k:string)=>Number(f.find(p=>p.type===k)?.value);stamp+=target-Date.UTC(n('year'),n('month')-1,n('day'),n('hour'),n('minute'),n('second'))}
        const since=new Date(stamp).toISOString(), now=new Date().toISOString()
        const campus=await supabase.rpc('campus_v4_professional_ids')
        if(campus.error||!Array.isArray(campus.data))return null
        const ids=campus.data.filter((v:unknown):v is string=>typeof v==='string'&&/^[0-9a-f-]{36}$/i.test(v))
        if(ids.length!==campus.data.length)return null
        let registrations=supabase.from('profiles').select('id',{count:'exact',head:true}).eq('role','student').gte('created_at',since).lte('created_at',now)
        let paid=supabase.from('profiles').select('id',{count:'exact',head:true}).eq('role','student').eq('is_pro',true).eq('pro_type','paid').gt('pro_until',now)
        let payments=supabase.from('pro_payments').select('id',{count:'exact',head:true}).is('cancelled_at',null).gte('created_at',since).lte('created_at',now).gt('amount_dh',0)
        if(ids.length){const excluded='('+ids.join(',')+')';registrations=registrations.not('id','in',excluded);paid=paid.not('id','in',excluded);payments=payments.not('student_id','in',excluded)}
        const [a,b,c]=await Promise.all([registrations,paid,payments])
        return {registrations:a.error?null:a.count,activePaid:b.error?null:b.count,payments:c.error?null:c.count}
      }catch{return null}
    })()
    const reportGroup = async (specs:{key:string;request:ReturnType<typeof by>}[]) => {
      try {
        const result=await client.request<{reports?:Report[]}>({url:endpoint+':batchRunReports',method:'POST',data:{requests:specs.map(x=>x.request)},timeout:15000})
        if(result.data.reports?.length!==specs.length)return null
        return Object.fromEntries(specs.map((x,i)=>[x.key,table(result.data.reports?.[i])]))
      }catch{return null}
    }
    const mobileFilter={filter:{fieldName:'deviceCategory',inListFilter:{values:['mobile','tablet'],caseSensitive:false}}}
    const tech=reportGroup([
      {key:'systems',request:by('operatingSystem','sessions',20)},
      {key:'brands',request:{...by('mobileDeviceBranding','sessions',20),...{dimensionFilter:mobileFilter}} as ReturnType<typeof by>},
      {key:'models',request:{...by('mobileDeviceModel','sessions',20),...{dimensionFilter:mobileFilter}} as ReturnType<typeof by>},
      {key:'resolutions',request:by('screenResolution','sessions',20)},
      {key:'languages',request:by('language','sessions',20)},
    ])
    const geography=reportGroup([{key:'countries',request:by('countryId','totalUsers',250)},{key:'cities',request:by('city','totalUsers',20)}])
    const [additional,commerce,technology,geo]=await Promise.all([extra,business,tech,geography])
    return reply({ additional,commerce,technology,geo, users:metric(summary,0), sessions:metric(summary,1), views:metric(summary,2), newUsers:metric(summary,3), daily:table(reports[1]), sources:table(reports[2]), countries:table(reports[3]), pages:table(reports[4]), updatedAt:new Date().toISOString() })
  } catch (e) {
    // Never log the OAuth response, request headers or credentials.
    const status = (e as {response?:{status?:number}})?.response?.status
    if (status === 403) return reply({error:'Google refuse l’accès : vérifier le rôle Lecteur et l’API Data.'},502)
    if (status === 429) return reply({error:'Quota Google Analytics atteint. Réessayer plus tard.'},429)
    return reply({error:'Connexion aux statistiques impossible. Vérifier la configuration Google et réessayer.'},502)
  }
}
