from wd import q
import json
L='?i rdfs:label ?l FILTER(LANG(?l)="en")'
Q={'videogame':'?i wdt:P31 wd:Q7889 ; wikibase:sitelinks ?s FILTER(?s>=30)','manga':'?i wdt:P31 ?c VALUES ?c {wd:Q21198342 wd:Q63952888} ?i wikibase:sitelinks ?s FILTER(?s>=16)',
'beatles':'?i wdt:P31 ?c VALUES ?c {wd:Q134556 wd:Q105543609 wd:Q7366} ?i wdt:P175 wd:Q1299 ; wikibase:sitelinks ?s FILTER(?s>=3)','flower':'?i wdt:P31 wd:Q506 ; wikibase:sitelinks ?s'}
for k,p in Q.items():
    r=q('SELECT DISTINCT ?i ?s ?l WHERE { %s %s }'%(p,L)) or []
    json.dump(r,open('more-%s.json'%k,'w'));r.sort(key=lambda z:-int(z['s']));print(k,len(r),[z['l'] for z in r[:5]],[z['l'] for z in r[-3:]],flush=True)
