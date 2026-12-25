"""Original scripts with evidence-linked questions. No TTS or network calls."""
def make(p,m,L,join,labels):
    result=[]
    prompts=labels['findings']
    # Five independent short notices, each with two detail questions.
    for j in range(5):
        inds=[j,(j+1)%6]
        script=join([p['findings'][i] for i in inds],' ')
        qs=[]
        for i in inds:
            other=[k for k in range(6) if k not in inds]
            qs.append((prompts[i],[p['findings'][i],p['findings'][other[0]],p['findings'][other[1]]],0,p['findings'][i]))
        result.append((script,qs,1,1,15))
    script=join(p['sequence']+p['findings'],'\n')
    qs=[(prompts[i],[p['findings'][i],p['findings'][(i+2)%6],p['findings'][(i+4)%6]],0,p['findings'][i]) for i in range(6)]
    result.append((script,qs,2,2,90))
    people=[L('Person '+c,'Personne '+c,'Person '+c,'الشخص '+c) for c in 'ABC']
    script=join([{l:'ABC'[i%3]+': '+p['views'][i][l] for l in ('de','fr','en','ar')} for i in range(6)],'\n')
    qs=[(labels['views'][i],people,i%3,p['views'][i]) for i in range(6)]
    result.append((script,qs,3,1,60))
    script=join([{l:('Abschnitt ' if l=='de' else 'Section ' if l in ('fr','en') else 'القسم ')+str(i+1)+': '+v[l] for l in ('de','fr','en','ar')} for i,v in enumerate(p['sequence'])],'\n')
    qs=[]
    for i,v in enumerate(p['sequence']):
        n=str(i+1)
        prompt=L('Was wird in Abschnitt '+n+' erklärt?','Que dit la section '+n+' ?','What does section '+n+' explain?','ماذا يشرح القسم '+n+'؟')
        qs.append((prompt,[v,p['sequence'][(i+2)%8],p['sequence'][(i+4)%8]],0,v))
    result.append((script,qs,4,2,90))
    return result
