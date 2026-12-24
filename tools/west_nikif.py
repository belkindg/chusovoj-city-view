"""Никифорово, Ведерниково, Красная Горка. Построение планов по ручной съёмке.

Из корня chusovoy-walk запустить python -X utf8 tools/west_nikif.py
План в метрах Чусового. Ни один растр не нужен в игре или для повторной
генерации. В archive указан год съёмки по SRC_DATE архива Esri Wayback.
Релизы 11952, 645 и 48925 соответствуют снимкам 2012, 2016 и 2023 годов. Измерены центры, длина и ориентация скатов, дворы и проезды.
Отделка без фотографий, размеры крылец и высота оценочные.
"""
from pathlib import Path
import json
from math import cos,sin,radians,dist,hypot,atan2,degrees
from random import Random
from xml.etree import ElementTree
from collections import Counter
from shapely.geometry import Polygon,Point,LineString,box
from shapely.ops import unary_union,substring
from shapely import STRtree

ROOT=Path(__file__).resolve().parents[1]
SRC=ROOT/'src'
WEST=ROOT/'.build/dec24-west'
WORK=WEST/'review/south/nikif'
VILLAGES={'v':('Ведерниково',-38000,10400),'n':('Никифорово',-37000,9000),'k':('Красная Горка',-39600,10000),'z':('Заболотье',-37000,13500)}
RESIDENTIAL={'cottage','house','block'}
KINDS={'h':'house','c':'cottage','a':'block','b':'bath','s':'shed','t':'greenhouse','g':'garage','f':'farm','w':'barn','i':'industrial','m':'shop','p':'public','k':'church','e':'school','r':'ruin','j':'tower'}
# Roof colours estimated from the illuminated slope. Dark slopes are lightened
# to avoid baking a second shadow into the finished scene.
COLOURS={'a':'887d72','b':'507da9','c':'784238','d':'575858','e':'bfc1bb','f':'9b8772',
         'g':'828581','h':'798e98','i':'45545f','j':'935043','k':'965858','l':'b2bcbe',
         'm':'564146','n':'446859','o':'ca5c39','p':'844b4a','q':'8096a3','r':'962e34',
         's':'959694','t':'958876','u':'bfa079','v':'887c79','w':'d3d5cd','x':'285899',
         'y':'946950','z':'696b69','B':'365abb','G':'2f8173','R':'b54139','A':'6d5745'}
STREETS={'p':'Партизанская','f':'Полевая','c':'Цветочная','s':'Школьная','t':'Трактовая','n':'Нагорная','o':'Осиновская','l':'Лесная','m':'Молодёжная','z':'Заречная','a':'Центральная','k':'Кольцевая','u':'Солнечная','b':'Набережная','g':'Зелёная'}
def dump(path,data,pretty=False):
    path.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'),allow_nan=False,
                               indent=1 if pretty else None)+'\n',encoding='utf-8',newline='\n')
def getways():
    root=ElementTree.parse(WEST/'data/sw.osm')
    nodes={a.get('id'):[round((float(a.get('lon'))-57.808)*58666,1),
                         round((58.29225-float(a.get('lat')))*111387,1)] for a in root.findall('node')}
    ways={}
    for w in root.findall('way'):
        p=[nodes[x.get('ref')]for x in w.findall('nd') if x.get('ref')in nodes]
        if len(p)<2 or not any((-40250<x<-34400 and 8700<z<11600) or (-37150<x<-37020 and 13800<z<13960) for x,z in p):continue
        ways[w.get('id')]=(p,{t.get('k'):t.get('v')for t in w.findall('tag')})
    return ways
def pts(p):
    return [[round(float(x),2),round(float(z),2)]for x,z in p]
def colour(s):
    return '#'+COLOURS.get(s,s.lstrip('#'))
def addr(s):
    if s[0]in STREETS and len(s)>1 and s[1].isdigit():
        return f'{STREETS[s[0]]} улица, {s[1:]}'
    return s
def lengths(p):
    return [dist(a,b)for a,b in zip(p,p[1:]+p[:1])]
def roadwidth(t):
    return {'tertiary':6.2,'unclassified':5.4,'residential':4.5,'living_street':4.1,
            'service':3.6,'track':3.1,'path':1.27,'footway':1.63}.get(t.get('highway'),4.3)
def rect(x,z,w,d,a):
    co,si=cos(radians(a)),sin(radians(a))
    return pts([(x+co*u-si*v,z+si*u+co*v)for u,v in ((-w/2,-d/2),(w/2,-d/2),(w/2,d/2),(-w/2,d/2))])
def lines(geom):
    if geom.is_empty:return
    if geom.geom_type=='LineString':yield geom
    elif hasattr(geom,'geoms'):
        for g in geom.geoms:yield from lines(g)
def segment(p,i):
    return LineString([p[i],p[(i+1)%len(p)]])
def facing(p,pt):
    best=-1e6; side=0
    for i,a in enumerate(p):
        b=p[(i+1)%len(p)]
        ux,uz=b[0]-a[0],b[1]-a[1]
        dx,dz=pt[0]-(a[0]+b[0])/2,pt[1]-(a[1]+b[1])/2
        strength=(uz*dx-ux*dz)/(max(.1,hypot(dx,dz))*max(.01,hypot(ux,uz)))
        if strength>best:side=i;best=strength
    return side
class World:
    def __init__(self):
        self.plan={k:[]for k in ('buildings','plots','fences','wickets','paths','roads','trees','lamps','clear')}
        self.views=[];self.walks={};self.byid={};self.revision={};self.segments={};self.ways=getways()
        self.rng=Random(241226)
        # The eastern road worker also owns the far end of Zelyonaya.
        # Its surveyed axis is only consumed for setting back fences.
        self.outside=[]
        work=WORK.parent/'trails_e'
        if (work/'updates.json').exists():
            updates=json.loads((work/'updates.json').read_text('utf8'))
            for k in ('309700137','711562775','711562776','316362712','93770233'):
                if k in updates:self.ways[k]=(updates[k],self.ways[k][1])
        if (work/'draft.json').exists():
            for r in json.loads((work/'draft.json').read_text('utf8')):
                if r['key'] in {'nik3','nik4','nik5','nik6','nik7','nik8','nik15','nik16','nik17'}:
                    self.outside.append((r['key'],LineString(r['p']),r['width']))
    def streets(self):
        yield from self.outside
        for k,(p,t)in self.ways.items():
            if 'highway'not in t:continue
            if k in self.segments:
                for _,width,_,cp in self.segments[k]:yield k,LineString(cp),width
                continue
            q=self.revision.get(k)
            line=q[3] if q and len(q)>3 else p
            yield k,LineString(line),q[1] if q else roadwidth(t)
        for n,w,_,v in self.plan['roads']:yield n,LineString(v),w
    def finish(self):
        # Leave the passages through surveyed gates open. At this scale a
        # fence end drawn one metre too long otherwise blocks the whole path.
        plan=self.plan
        hulls=[Polygon(b['p'])for b in plan['buildings']]
        mapped=[g.buffer(w/2+.22,quad_segs=2)for _,g,w in self.streets()]
        footprints=STRtree(hulls)
        def cut(line,index,minlen):
            ids=index.query(line,predicate='intersects')
            if not len(ids):return [list(line.coords)]
            parts=line.difference(unary_union([index.geometries[i]for i in ids]))
            return [pts(g.coords)for g in lines(parts)if g.length>=minlen]
        paths=[]
        for w,p,t in plan['paths']:
            for path in cut(LineString(p),footprints,.62):
                paths.append([w,pts(path),t])
        plan['paths']=paths
        passages=[LineString(q).buffer(w/2+.1,quad_segs=2)for w,q,_ in paths]
        openings=[LineString(q[1]).buffer(.05,quad_segs=2)for q in plan['wickets']]
        protected=STRtree(mapped+passages+[h.buffer(.23,quad_segs=2)for h in hulls]+openings)
        fences=[]
        for ty,q,*style in plan['fences']:
            for part in cut(LineString(q),protected,.64):
                fences.append([ty,pts(part),*style])
        plan['fences']=fences
        blocked=STRtree(mapped+passages+hulls+openings)
        trees=[]
        for x,z,h,kind,t in plan['trees']:
            if not len(blocked.query(Point(x,z),predicate='dwithin',distance=max(.75,.186*h))):
                trees.append([x,z,h,kind,t])
        plan['trees']=trees
        plan['lamps']=[p for p in plan['lamps']if not len(blocked.query(Point(p[:2]),predicate='dwithin',distance=.16))]
    def save(self):
        dump(SRC/'west_nikif_plan.json',self.plan)
        dump(SRC/'west_nikif_views.json',self.views)
        dump(WORK/'walk.json',self.walks,True)
        dump(WORK/'roads.json',self.revision,True)
        dump(WORK/'segments.json',self.segments,True)
        print({k:len(v)for k,v in self.plan.items()},'views',len(self.views),'walks',len(self.walks))
        for name,x,z in VILLAGES.values():
            bs=[b for b in self.plan['buildings']if b['village']==name]
            print(name,len(bs),Counter(b['kind']for b in bs),'archive',sum(bool(b.get('archive'))for b in bs))
class Survey:
    def __init__(self,world,k):
        self.world=world; self.plan=world.plan
        self.village,self.x,self.z=VILLAGES[k]
        self.k=k;self.no=0
    def pt(self,x,z):
        return [round(x+self.x,2),round(z+self.z,2)]
    def points(self,q):
        if isinstance(q,str):q=[float(v)for v in q.replace(',',' ').split()]
        if isinstance(q[0],(tuple,list)):return [self.pt(*v)for v in q]
        assert len(q)%2==0,q
        return [self.pt(x,z)for x,z in zip(q[::2],q[1::2])]
    def box(self,x,z,w,d,a=0):
        return rect(self.x+x,self.z+z,w,d,a)
    def b(self,kind,x,z,w,d,a,roof='g',front=None,address=None,id=None,**props):
        self.no+=1
        key=str(id or f'nikif-{self.k}-{self.no}')
        if key in self.world.byid:raise ValueError('repeated id '+key)
        p=self.box(x,z,w,d,a)
        t=KINDS.get(kind,kind)
        obj=dict(id=key,village=self.village,kind=t,p=p,roof=colour(roof))
        if front is not None:obj['front']=front
        if address:obj['address']=addr(address)
        if t in RESIDENTIAL:
            obj['shape']='gable'
            obj['ridge']=0 if w>=d else 1
            if t=='house':
                obj.update(finish='log',height=round(2.94+.037*(self.no%8),2),rise=round(min(3.3,min(w,d)*.392),2))
            if t=='cottage':obj['finish']='boards'
        elif t=='garage':obj['shape']='shed'
        elif t in {'farm','industrial','barn'}:obj['shape']='gable'
        obj.update(props)
        self.world.byid[key]=obj
        self.plan['buildings'].append(obj)
        return obj
    def row(self,text):
        # type, centre east/south, spans, angle, roof. Optional front, address and OSM id.
        for line in text.splitlines():
            data=line.split(';')[0].split()
            if not data:continue
            typ,x,z,w,d,a,r,*v=data
            kw={}
            for q in v:
                if q.startswith('@'):kw['id']=q[1:]
                elif q.startswith('!'):kw['archive']=int(q[1:])
                elif q.startswith('+'):kw['levels']=int(q[1:])
                elif q.startswith('%'):kw['shape']=q[1:]
                elif q.startswith('>'):kw['height']=float(q[1:])
                elif q.startswith('~'):kw['streetSide']=int(q[1:])
                elif q.startswith('#'):kw['wall']=q
                elif q.startswith('='):kw['porchType']=q[1:]
                elif q.startswith('/'):kw['finish']=q[1:]
                elif q.startswith('^'):kw['rise']=float(q[1:])
                elif q.isnumeric():kw['front']=int(q)
                else:kw['address']=q
            self.b(typ,*map(float,(x,z,w,d,a)),r,**kw)
    def plot(self,typ,q):
        self.plan['plots'].append([typ,self.points(q)])
    def rect(self,typ,x,z,w,d,a=0):
        self.plan['plots'].append([typ,self.box(x,z,w,d,a)])
    def patches(self,s):
        for q in s.strip().splitlines():
            if q.strip():
                typ,*v=q.split()
                self.rect(typ,*map(float,v))
    def fence(self,typ,q,h=None,c=None):
        # A vertical bar marks the opening between the adjacent line ends.
        sections=q.split('|') if isinstance(q,str)else [q]
        last=None
        style=[] if h is None else [h]
        if c:style.append(c)
        for seg in sections:
            p=self.points(seg)
            if last is not None:self.plan['wickets'].append([typ,[last,p[0]],*style])
            if len(p)>1:self.plan['fences'].append([typ,p,*style])
            last=p[-1]
    def path(self,width,q,ty='p'):
        self.plan['paths'].append([width,self.points(q),ty])
    def paths(self,s):
        for row in s.strip().splitlines():
            if not row.strip():continue
            w,t,q=row.strip().split(maxsplit=2)
            self.path(float(w),q,t)
    def road(self,w,q,t='d',name=''):
        self.plan['roads'].append([name,w,t,self.points(q)])
    def revise(self,key,n,w,t,p=None):
        key=str(key)
        assert key in self.world.ways,key
        self.world.revision[key]=[n,w,t]+([self.points(p)]if p else [])
    def trees(self,q,h=6,kind=0):
        for i,(x,z) in enumerate(self.points(q)):
            self.plan['trees'].append([x,z,round(h*(.84+.075*((i*3+1)%5)),2),kind,(i*5+1)%6])
    def grove(self,x,z,rows,cols,a,spacing=5,h=4.2,kind=0):
        co,si=cos(radians(a)),sin(radians(a))
        rng=self.world.rng
        for i in range(rows):
            for j in range(cols):
                u=j*spacing+rng.uniform(-.45,.45);v=i*spacing+rng.uniform(-.45,.45)
                self.plan['trees'].append([*self.pt(x+u*co-v*si,z+u*si+v*co),round(rng.uniform(.76,1.2)*h,2),kind,rng.randrange(6)])
    def lamps(self,q,h=6.5):
        for p in self.points(q):self.plan['lamps'].append(p+[h])
    def clear(self,q):self.plan['clear'].append(self.points(q))
    def view(self,tag,title,subtitle,aliases,pose,source,caption):
        self.world.views.append(dict(tag='nikif'+tag,title=title,subtitle=subtitle,aliases=aliases,
                                     pose=[*self.pt(*pose[:2]),*pose[2:]],source=source,caption=caption))
    def walk(self,tag,q):self.world.walks['nikif'+tag]=self.points(q)
def assemble():
    from west_nikif_veder import vedernikovo
    world=World()
    vedernikovo(Survey(world,'v'))
    from west_nikif_roads import road_survey
    road_survey(Survey(world,'n'),Survey(world,'k'))
    from west_nikif_gorka import gorka
    gorka(Survey(world,'k'))
    from west_nikif_centre import civic,ring,views
    n=Survey(world,'n')
    civic(n)
    ring(n)
    from west_nikif_middle import depot,middle
    depot(n)
    middle(n)
    from west_nikif_south import osina,woodlane
    osina(n)
    woodlane(n)
    from west_nikif_school import school
    school(n)
    from west_nikif_ridge import fieldside,ridge,tracts
    fieldside(n)
    ridge(n)
    tracts(n)
    from west_nikif_green import northyards,green,pasture
    northyards(n)
    green(n)
    pasture(n)
    from west_nikif_river import sunny,riverside
    sunny(n)
    riverside(n)
    from west_nikif_farm import station,farmyards
    station(n)
    farmyards(n)
    views(n)
    from west_nikif_zab import source
    source(Survey(world,'z'))
    world.finish()
    # These individual trees are identified on the south gate panorama.
    # Their crowns overhang the walk, so keep the measured trunk positions.
    from west_nikif_gorka import south_grove
    south_grove(Survey(world,'k'))
    return world
if __name__=='__main__':assemble().save()
