# Shared registration for original source packs.
PACKS=[]
def rows(s):
    result=[dict(zip(('de','fr','en','ar'),line.split('|'))) for line in s.strip().splitlines() if line.strip()]
    assert all(len(r)==4 for r in result)
    return result
def pack(topic,voices,sequence,findings,views,rules):
    result=dict(topic=rows(topic)[0],voices=rows(voices),sequence=rows(sequence),findings=rows(findings),views=rows(views),rules=rows(rules))
    assert [len(result[k]) for k in ('voices','sequence','findings','views','rules')]==[4,8,6,7,4]
    PACKS.append(result)
