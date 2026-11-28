import json, re, sys, urllib.parse
sys.path.insert(0,'.')
from facts import F, generic
d=json.load(open(sys.argv[1] if len(sys.argv) > 1 else 'sky.json'))  # saved answer of POST /webhook/aquaterra-orbit {"action":"sky"}
def roman(s):
    v={'I':1,'V':5,'X':10,'L':50,'C':100};t=0
    for i,c in enumerate(s):
        n=v[c]; t+= -n if i+1<len(s) and v[s[i+1]]>n else n
    return t
def ordn(n): return str(n)+('th' if 10<=n%100<=20 else {1:'st',2:'nd',3:'rd'}.get(n%10,'th'))
rows=[]; missing=[]
for b in d['bodies']:
    name,typ,parent,claims,owned,res,top,img=b
    disp=name.rstrip(',').strip()
    if name in F: disp,fact=F[name]
    else:
        m=re.match(r'^S/(\d{4}) ([JS]) (\d+)$',disp); m2=re.match(r'^(Jupiter|Saturn) ([IVXLC]+)$',disp)
        pl={'J':'Jupiter','S':'Saturn'}
        if m:
            fact=f"A small outer moon of {pl[m.group(2)]}, a few kilometres across. Its code {disp} reads as the {ordn(int(m.group(3)))} new {pl[m.group(2)]} moon reported from {m.group(1)} images; it still waits for a real name."
        elif m2:
            fact=f"A small outer moon of {m2.group(1)}, a few kilometres across. Its name {disp} means it was the {ordn(roman(m2.group(2)))} moon of {m2.group(1)} to get a permanent number; a proper name may come later."
        else:
            fact=generic(name,typ,parent); missing.append(name)
    emoji={'Star':'☀️','Planet':'🪐','Gas Giant':'🪐','Dwarf Planet':'🪐','Moon':'🌙','Satellite':'🌙','Asteroid':'☄️','Largest Asteroid':'☄️','Centaur':'☄️','Minor Planet':'☄️','Trans Neptunian Object':'🌌','Solar System Body':'🌌'}.get(typ,'✨')
    if disp in ('Earth',): emoji='🌍'
    if disp in ('Moon',): emoji='🌕'
    if disp in ('Mars',): emoji='🔴'
    img_url=''
    if img and img.startswith('ipfs://'):
        img_url='https://ipfs.filebase.io/ipfs/'+'/'.join(urllib.parse.quote(p) for p in img[7:].split('/'))
    text=f"{emoji} {disp}\n\n{fact}\n\n{{live}}\n\nExplore the sky of AquaTerra: aquaterra.aibyteconsult.com/orbit\n\n#Astronomy"
    rows.append(dict(body=name,topic=disp,text=text,image_url=img_url,claims=claims))
print('generic:',missing)
# order: notable first
first=['Sun','Earth','Moon','Mars','Jupiter','Pluto','Titan','Europa','Mercury','Ceres','Enceladus','Io','Neptune','Charon','Ganymede','Vesta','Triton','Psyche','Callisto','Eris','Phobos','Haumea','Mimas','Miranda','Iapetus','Makemake','Sedna 90377','Pallas','Deimos','Titania','Hyperion','Saturn Diamond','Quaoar','10199 Chariklo','Juno','Oberon','Pan','Farout','Rhea','Nereid','Hektor','Tethys','Dione','Gonggong','Sylvia','Ariel','Umbriel','Amalthea','2060 Chiron','Janus','Epimetheus','Proteus','Tyche','FarFarOut','Phoebe','Hidalgo','Nix','Hydra','Kerberos','Styx','Dysnomia','Hiiaka','Namaka','MK2','Weywot','Xiangliu','Valetudo','Himalia','Puck','Cordelia','Ophelia','Desdemona','Hippocamp','Psamathe','Neso','Themis','Eunomia','Elektra','Hebe','Iris','Atlas','Prometheus','Daphnis','Methone']
byname={r['body']:r for r in rows}
order=[byname[n] for n in first]
rest=[r for r in rows if r['body'] not in first]
# interleave rest by parent group so the same planet doesn't repeat many days in a row
from collections import defaultdict, deque
grp=defaultdict(deque)
pm={b[0]:b[2] for b in d['bodies']}
for r in rest: grp[pm[r['body']]].append(r)
keys=sorted(grp,key=lambda k:-len(grp[k]))
while any(grp.values()):
    for k in keys:
        if grp[k]: order.append(grp[k].popleft())
intro=dict(body='',topic='Intro: what is Milky Way Marvels',image_url='',claims=0,text="🌌 Welcome to Milky Way Marvels\n\n10,000 mining claims on real bodies of our Solar System: planets, moons, asteroids, centaurs and the far icy worlds beyond Neptune. 295 bodies in all.\n\nTwice a day we visit one of them: a true space fact, what it holds in the game, and how many claims already came home to AquaTerra.\n\nFirst stop: the Sun.\n\naquaterra.aibyteconsult.com/orbit\n\n#Astronomy")
out=[intro]+order
for i,r in enumerate(out): r['sort']=(i)*10
json.dump([dict(sort=r['sort'],status='draft',body=r['body'],topic=r['topic'],text=r['text'],image_url=r['image_url'],post_ids='',note='') for r in out],open('posts.json','w'),ensure_ascii=False)
print(len(out))
# length check with a worst-case live line
mx=0
for r in out:
    live="In Milky Way Marvels: 135 mining claims on X, resources Bronze, Gold, Iron and Zinc. 135 already brought home to AquaTerra."
    L=len(r['text'].replace('{live}',live)); mx=max(mx,L)
    if L>490: print('LONG',r['topic'],L)
print('max',mx)
