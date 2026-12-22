"""Source-preserving variants of supplied telc B1 reading exercises."""
import re

def variants(karla, rows):
    # The source changes the order of the same twelve adverts.
    order=(7,8,6,0,9,4,11,2,1,5,10,3)
    ads=rows(karla['ads'],5)
    mapping={chr(65+old):chr(65+new) for new,old in enumerate(order)}
    mapping['X']='X'
    reasons=rows(karla['reasons'])
    # Karla's situations use a different order from Andreas 2.
    indices=(0,1,2,3,4,5,6,7,8,9)
    remapped=[]
    for i in indices:
        row=reasons[i]
        remapped.append('|'.join(re.sub(r'\b[A-LX]\b',lambda m:mapping[m[0]],row[lang]) for lang in ('de','fr','en','ar')))
    return {'Andreas 2':{
        'ads':'\n'.join('|'.join(ads[i]) for i in order),
        'situations':karla['situations'],
        'answers':''.join(mapping[a] for a in karla['answers']),
        'reasons':'\n'.join(remapped)
    }}
