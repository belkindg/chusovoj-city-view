"""Survey of Zagorye, Novosyolovka, Komarishka and the gardens on Komarikha.
Run python -B -X utf8 tools/west_zagor.py with .build/dec24-west/data/sw.osm.

References: OpenStreetMap contributors (Overpass, 24 Dec 2026), Yandex Maps
addresses, Google and Esri orthophotos, World Imagery Wayback releases
28163, 25521, 56102 and 13192. Geometric observations are in west_zagor_trace.
Archive inputs in west_zagor_trace denote Wayback release years. For the output
we convert them to the source imagery acquisition year (the release year is
retained separately). See review/south/zagor/capture.json for Esri metadata.
The auxiliary roof uses, smaller boundaries, gates, planting, colours of
unseen walls, windows and eave heights are estimates for the walk.
"""
from pathlib import Path
from math import atan, atan2, cos, degrees, dist, pi, radians, sin, sinh
from random import Random
import json
import xml.etree.ElementTree as ET
import shapely as sh
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import nearest_points, substring

ROOT = Path(__file__).resolve().parents[1]
WEST = ROOT / '.build' / 'dec24-west'
WORK = WEST / 'review' / 'south' / 'zagor'
SRC = ROOT / 'src'
ZAG, NOV, KOM = 'Загорье', 'Новосёловка', 'Комаришка'
# Left, top, zoom for local survey sheets. Pixels use spherical web Mercator.
PAGES = {
    'za': (44197612, 20144038, 18, ZAG),
    'no': (44194212, 20143117, 18, NOV),
    'ko': (22096089, 10077859, 17, KOM),
    'end': (22097868, 10077557, 17, KOM),
    'ka': (22095279, 10076780, 17, KOM),
    'fa': (22098567, 10071050, 17, ZAG),
    'fc': (44197946, 20142260, 18, ZAG),
    'qu': (22097789, 10074202, 17, ''),
    'ag': (44190780, 20153688, 18, KOM),
    'kw': (44192433, 20155909, 18, KOM),
    'kc': (44193640, 20155909, 18, KOM),
    'ke': (44194911, 20156258, 18, KOM),
    'kg': (44193926, 20157146, 18, KOM)
}
STREETS = {
    'o':'улица 25 лет Октября', 'v':'улица 30 лет ВЛКСМ', 's':'Садовая улица',
    'z':'Залесная улица', 'l':'Луговая улица', 'm':'Новосельская улица',
    't':'Трактовая улица', 'n':'Новая улица', 'p':'Первомайская улица',
    'e':'Весёлая улица'
}
# Inferred material families. Survey entries always supply a roof colour.
ROOF = dict(s='8e8981', d='5b5855', i='aaaeb1', t='6a6861', w='c8cacc', a='706056',
            h='726f69', y='88665a', c='8b4943', r='ae3d32', b='734039', p='563833',
            g='396b63', f='3d594e', u='365a76', k='313e4c', j='467e9c', x='30509b',
            l='879aa5', e='b1a79b', o='bf5741', n='7f8780', m='8e4a54', q='57474b')
HOMES = {'house','cottage','block'}
WALL = {
    'house':['95704e','8d704f','917255','806247','967757','866850','977956','a8825a'],
    'cottage':['d4ccac','b9b59b','adc4c0','dab893','d7c79d','b4c5b4','b0bfcb','d9d7c8'],
    'shed':['726655','837566','756955','806d58','928472','716150'],
    'garage':['838686','a59985','a38977','897f74','8c8c85','a5a6a0'],
    'barn':['87735b','7c694f','976c52','8d7866'],
    'bath':['755a42','816651','7f583d','986f50'],
    'farm':['a8a08c','b6aa94','a68e7f','b2aa9a'],
    'public':['dad5c8','dfddce','ceb499']
}
TRIM = ['e4e4d6','eee7cf','88afbc','d6dacf','89babb','efe8dd','c2d4bf','d8c392']
KIND = dict(h='house', c='cottage', b='bath', g='garage', s='shed', r='barn',
            i='industrial', f='farm', p='public', u='greenhouse', l='block')
HEIGHT = dict(h=3.11,c=3.41,b=2.44,g=2.56,s=2.16,r=2.68,i=4.14,f=3.73,p=3.44,u=1.85,l=6.4)
WALLTYPE = dict(h='log', c='boards', b='log', s='boards', r='boards', f='boards', p='plaster')
RNG = Random(5710)


def save(path, v):
    path.write_text(json.dumps(v, ensure_ascii=False, allow_nan=False, separators=(',',':'))+'\n',
                    encoding='utf8',newline='\n')


def rounded(p):
    return [round(x,2) for x in p]


def points(coords):
    return [rounded(v) for v in coords]


def way_data():
    osm = ET.parse(WEST / 'data' / 'sw.osm')
    nodes = {o.get('id'):rounded(((float(o.get('lon'))-57.808)*58666,
                                 (58.29225-float(o.get('lat')))*111387))
             for o in osm.findall('node')}
    scope = box(-44100,9650,-41300,15500)
    ways = {}
    for w in osm.findall('way'):
        tags = {o.get('k'):o.get('v') for o in w.findall('tag')}
        if 'building' not in tags and 'highway' not in tags:
            continue
        p = [nodes[n.get('ref')] for n in w.findall('nd') if n.get('ref') in nodes]
        if len(p)>=2 and LineString(p).intersects(scope):
            ways[w.get('id')] = p,tags
    return ways


def rectangle(x,z,w,d,angle):
    c,s = cos(radians(angle)),sin(radians(angle))
    return [[x+u*c-v*s,z+v*c+u*s] for u,v in
            ((-w/2,-d/2),(w/2,-d/2),(w/2,d/2),(-w/2,d/2))]


def key(id_):
    if isinstance(id_,int) and 465<=id_<=546:
        return '776901'+str(id_)
    return str(id_) if str(id_).isdecimal() else 'zg-'+str(id_)


def flatten(seq):
    if not seq:
        return []
    if isinstance(seq[0],(int,float)):
        assert len(seq)%2==0,seq
        return list(zip(seq[::2],seq[1::2]))
    return seq


def parts(g,kind):
    if g.is_empty:
        return
    if g.geom_type==kind:
        yield g
    elif hasattr(g,'geoms'):
        for h in g.geoms:
            yield from parts(h,kind)


class Scene:
    def __init__(self):
        self.plan = {k:[] for k in ('buildings','plots','paths','roads','fences','wickets',
                                    'lamps','trees','clear')}
        self.ways = way_data()
        self.walls, self.trees, self.lots = [],[],[]
        self.views,self.walks,self.by_id,self.edits = [],{},{},{}
        self.links = {}
        for i,(p,t) in self.ways.items():
            if 'highway' in t:
                w = dict(tertiary=6.5,track=2.8,residential=4.4,service=3.6,unclassified=4.85,
                         living_street=3.85,path=1.10).get(t['highway'],2.75)
                self.links[i]=[w,LineString(p)]

    def place(self,name):
        self.page = name
        self.left,self.top,self.zoom,self.village = PAGES[name]
        return self

    def pt(self,u,v):
        n=256*2**self.zoom
        x=((self.left+u)*360/n-180-57.808)*58666
        z=(58.29225-degrees(atan(sinh(pi*(1-2*(self.top+v)/n)))))*111387
        return rounded((x,z))

    def trace(self,seq):
        return [self.pt(*p) for p in flatten(seq)]

    def osm(self,id_,width,kind,poly=None,name=None):
        id_=str(id_)
        shape,tags=self.ways[id_]
        item=[tags.get('name','') if name is None else name,width,kind]
        if poly:
            survey=self.trace(poly)
            # Keep every interior OSM node used by another road numerically
            # identical when the traced centre differs only by pixel rounding.
            survey=[next((v for v in shape if dist(v,p)<.5),p) for p in survey]
            if dist(shape[0],survey[0])<1:
                survey[0]=shape[0]
            if dist(shape[-1],survey[-1])<1:
                survey[-1]=shape[-1]
            shape=survey
            item.append(shape)
        self.edits[id_]=item
        self.links[id_]=[width,LineString(shape)]

    def reference(self,id_,width,poly):
        # A neighbouring survey owns this axis. Keep the surveyed route
        # for fence setbacks and entrances without emitting a second road.
        self.links[str(id_)]=[width,LineString(self.trace(poly))]

    def road(self,id_,width,kind,poly,name=''):
        p=self.trace(poly)
        self.plan['roads'].append([name,width,kind,p])
        self.links[id_]=[width,LineString(p)]

    def building(self,id_,u,v,w,d,a,code,front=0,address=None,**extras):
        id_=key(id_)
        assert id_ not in self.by_id,id_
        p=self.trace(rectangle(u,v,w,d,a))
        t=code[0]
        kind=KIND[t]
        rec=dict(id=id_,kind=kind,p=p,front=front)
        if self.village:
            rec['village']=self.village
        if id_ in self.ways:
            src=self.ways[id_][1]
            if 'addr:housenumber' in src:
                rec['address']=src['addr:street']+', '+src['addr:housenumber']
        if address:
            rec['address']=STREETS[address[0]]+', '+address[1:] if address[0] in STREETS else address
        if kind!='greenhouse':
            rec['wall']='#'+RNG.choice(WALL.get(kind,['ab9a8b']))
            rec['roof']='#'+ROOF[code[1]]
            rec['shape']='shed' if t in 'sg' else 'gable'
            rec['height']=round(HEIGHT[t]+RNG.uniform(-.13,.19),2)
            if t in WALLTYPE:
                rec['finish']=WALLTYPE[t]
        if kind in HOMES:
            rec['trim']='#'+RNG.choice(TRIM)
            rec['gable']=rec['wall']
            rec['porchType']=RNG.choice(('plain','open','open','veranda'))
            rec['attic']=RNG.choice(('window','vent','window','twin','blind'))
        if 'archive' in extras:
            release=extras['archive']
            historic=self.page in {'ko','ka','end','qu','kw','kc','ke','kg','ag'}
            image_year={2015:2007 if historic else 2012,2017:2016,2023:2021 if historic else 2016,2025:2023}
            rec.update(archiveRelease=release)
            extras['archive']=image_year[release]
        rec.update(extras)
        self.by_id[id_]=rec
        self.plan['buildings'].append(rec)
        return rec

    def extras(self,rows):
        for row in rows:
            u,v,w,d,a,code,*args=row
            face=args[0] if args else 0
            kw=dict(archive=args[1]) if len(args)>1 else {}
            self.building(f'{self.page}-{u}-{v}',u,v,w,d,a,code,face,**kw)

    def patch(self,kind,poly):
        p=self.trace(poly)
        if kind=='clear':
            self.plan['clear'].append(p)
        else:
            self.plan['plots'].append([kind,p])

    def stacks(self,rows):
        self.plan.setdefault('solids',[]).extend(self.trace(rectangle(*r)) for r in rows)

    def fields(self,kind,rows):
        for r in rows:
            self.patch(kind,rectangle(*r))

    def path(self,width,poly,surface='d'):
        self.plan['paths'].append([width,self.trace(poly),surface])

    def fence(self,typ,poly,h=None,color=None):
        self.walls.append([typ,LineString(self.trace(poly)),h,color])

    def gate(self,typ,p,h=None,color=None):
        entry=[typ,points(p)]
        if h is not None:
            entry.append(h)
        if color is not None:
            entry.append(color)
        self.plan['wickets'].append(entry)

    def lot(self,id_,link,poly,gate,typ='wood',via=(),width=3.5,side='mesh',garden='garden',
            roadtype='d',entry=1.36,back=True):
        # First edge is the gate frontage. Reverse it if necessary to open the gate inwards.
        p=self.trace(poly)
        q=Polygon(p)
        assert q.is_valid,(id_,p)
        if garden:
            self.plan['plots'].append([garden,p])
        a,b=p[:2]
        if not q.exterior.is_ccw:
            a,b=b,a
        line=LineString((a,b))
        ctr=line.project(Point(self.pt(*gate)))
        length=line.length
        ctr=max(width*.5+.12,min(length-width*.5-.12,ctr))
        opening=[line.interpolate(ctr+sign*width*.5).coords[0] for sign in (-1,1)]
        self.gate(typ,opening)
        for s,e in [(a,opening[0]),(opening[1],b)]:
            if dist(s,e)>.2:
                self.walls.append([typ,LineString((s,e)),None,None])
        if side:
            lines=[p[1:]+[p[0]]] if back else [p[1:3],[p[-1],p[0]]]
            for ring in lines:
                self.walls.append([side,LineString(ring),None,None])
        g=line.interpolate(ctr)
        w,road=self.links[str(link)]
        start=road.interpolate(road.project(g))
        door=None
        path=[rounded(start.coords[0]),rounded(g.coords[0])]+self.trace(via)
        if id_ is not None:
            item=self.by_id[key(id_)]
            k=item['front'];ring=item['p']
            door=rounded([(v+t)/2 for v,t in zip(ring[k],ring[(k+1)%4])])
            path.append(door)
        self.lots.append(dict(page=self.page,building=key(id_) if id_ else '',p=p,gate=path[1],
                              start=path[0],door=door))
        self.plan['paths'].append([min(width-.4,2.94),path[:2],roadtype])
        if len(path)>2:
            self.plan['paths'].append([entry,path[1:],'p' if entry<1.8 else roadtype])

    def plants(self,specs):
        for u,v,h,*args in specs:
            kind=args[0] if args else RNG.choice((1,2,3))
            self.trees.append([*self.pt(u,v),h,kind,RNG.randrange(6)])

    def row(self,x,z,u,v,n,h,kind=1,jitter=.4):
        self.plants([(x+(u-x)*i/(n-1)+RNG.uniform(-jitter,jitter),
                      z+(v-z)*i/(n-1)+RNG.uniform(-jitter,jitter),
                      round(h*RNG.uniform(.84,1.14),1),kind) for i in range(n)])

    def lamps(self,pts,h=6.5):
        self.plan['lamps'].extend([*p,h] for p in self.trace(pts))

    def view(self,tag,title,subtitle,aliases,pose,caption,source=None):
        u,v,l,h,pitch,fov=pose
        x,z=self.pt(u,v)
        if not source:
            source=f'https://yandex.ru/maps/?ll={57.808+x/58666:.7f}%2C{58.29225-z/111387:.7f}&z=17&l=sat%2Cskl'
        self.views.append(dict(tag='zagor'+tag,title=title,subtitle=subtitle,aliases=aliases,
                               pose=[x,z,l,h,pitch,fov],caption=caption,source=source))

    def walk(self,tag,poly):
        self.walks['zagor'+tag]=self.trace(poly)

    def finish(self):
        # Keep gate openings and shared sides free. Neighbouring gardens share
        # the fence along the same measured edge, even with different styles.
        plan=self.plan
        roads=[g.buffer(w*.5+.31,quad_segs=2) for w,g in self.links.values()]
        shapes=[Polygon(b['p']) for b in plan['buildings']]+[Polygon(p) for p in plan.get('solids',[])]
        paths=[LineString(p).buffer(w*.5+.1,quad_segs=2) for w,p,*_ in plan['paths']]
        clear=[g.buffer(.28,quad_segs=1) for g in shapes]+roads+paths
        clear.extend(LineString(p).buffer(.06,cap_style='flat') for t,p,*_ in plan['wickets'])
        tree=sh.STRtree(clear)
        seen=[]
        for typ,g,h,col in self.walls:
            masks=[clear[i] for i in tree.query(g)]
            # Shared edges within survey uncertainty.
            masks.extend(s.buffer(.52,quad_segs=1) for s in seen if g.distance(s)<.5)
            if masks:
                g=g.difference(sh.union_all(masks))
            for piece in parts(g,'LineString'):
                if piece.length<.53:
                    continue
                p=points(piece.coords)
                item=[typ,p]
                if h is not None:
                    item.append(h)
                if col is not None:
                    item.append(col)
                plan['fences'].append(item)
                seen.append(piece)
        keep=[]
        for x,z,h,k,t in self.trees:
            p=Point(x,z)
            if len(tree.query(p.buffer(.7,quad_segs=1),predicate='intersects')):
                continue
            if not any(p.distance(q)<1.6 for q in keep):
                keep.append(p)
                plan['trees'].append([x,z,h,k,t])
        save(SRC/'west_zagor_plan.json',plan)
        save(SRC/'west_zagor_views.json',self.views)
        save(WORK/'walk.json',self.walks)
        save(WORK/'roads.json',self.edits)
        save(WORK/'lots.json',self.lots)
        print({k:len(v) for k,v in plan.items()})
        print('views',len(self.views),'walks',len(self.walks),'streets',len(self.edits))


if __name__=='__main__':
    from west_zagor_trace import draw
    WORK.mkdir(parents=True,exist_ok=True)
    scene=Scene()
    draw(scene)
    scene.finish()
