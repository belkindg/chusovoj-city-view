"""Улицы, дома и дворы Верхнечусовских Городков.

Повторное создание слоя из зафиксированных обмеров
    python -X utf8 tools/west_gorodki.py
Исходную сетку дорог читает из src/west_southroads.json.
Фото и растры в сцену не попадают.
"""
from __future__ import annotations

from collections import Counter, defaultdict
from dataclasses import dataclass
import json
from math import cos, sin, radians, degrees, atan2, hypot, dist, sqrt, floor, pi
from pathlib import Path

from shapely import STRtree
from shapely.geometry import Point, Polygon, LineString, box
from shapely.geometry.polygon import orient
from shapely.affinity import translate, rotate, scale
from shapely.ops import nearest_points, unary_union

from west_gorodki_lanes import LANES
from west_gorodki_survey import MEASUREMENTS, STREETS, OSM

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / 'src'
WORK = ROOT / '.build/dec24-west/review/south/gorodki'
VILLAGE = 'Верхнечусовские Городки'
CS, SN = cos(radians(37.75)), sin(radians(37.75))


def xz(u, v):
    """Улица Мира идёт вдоль u. Кирова — вдоль v."""
    return [round(-41089 + (u-1000)*CS + (v-1150)*SN, 2),
            round(13941.5 - (u-1000)*SN + (v-1150)*CS, 2)]


def uv(x, z):
    return 1000+(x+41089)*CS-(z-13941.5)*SN, 1150+(x+41089)*SN+(z-13941.5)*CS


def coord(ps):
    return [xz(*q) for q in ps]


def ring(q):
    return list(q.exterior.coords)[:-1]


def rect(x, y, w, h, a=0):
    c, s = cos(radians(a)), sin(radians(a))
    return Polygon([(x+dx*c-dy*s, y+dx*s+dy*c) for dx,dy in
                    [(-w/2,-h/2), (w/2,-h/2), (w/2,h/2), (-w/2,h/2)]])


def outline(points):
    return orient(Polygon(points), 1)


def unique(p):
    return [(a,b) for i,(a,b) in enumerate(p) if not i or dist(p[i-1],(a,b))>.1]


def local(base, tangent, normal, x, y):
    return base[0]+tangent[0]*x+normal[0]*y, base[1]+tangent[1]*x+normal[1]*y


def unit(q, p):
    d=max(.0001,dist(q,p))
    return (p[0]-q[0])/d,(p[1]-q[1])/d


def dot(a,b):
    return a[0]*b[0]+a[1]*b[1]


def delta(a,b):
    return a[0]-b[0],a[1]-b[1]


def point(p):
    return p.coords[0]


def side(p, i):
    a,b=p[i],p[(i+1)%len(p)]
    t=unit(a,b)
    return ((a[0]+b[0])/2,(a[1]+b[1])/2), t, (t[1],-t[0]), dist(a,b)


def color(c, d=0):
    return '#' + ''.join('%02x'%max(0,min(255,int(c[i:i+2],16)+d)) for i in (0,2,4))


KIND = dict(h='house',c='cottage',m='block',i='industrial',p='public',
            o='shop',f='farm',e='greenhouse',t='bath',b='barn',d='shed',
            g='garage',r='ruin')
HOME = {'house','cottage','block'}
SMALL = {'shed','bath','garage','greenhouse','barn','ruin'}
# Сравнение сторон скатов даёт цвет класса, а шум экспозиции не переносится.
COVER = {
    's':('858680','898984','908d84','858b8b','969994','898278'),
    'd':('686359','5c5650','686361','655b58','635d5a','746962'),
    'h':('8ca1a9','829ba6','708ca0','84959f'),
    'w':('adbbb9','b3bdb9','b3b7ae','b2bdc4'),
    'z':('717580','66707c','6c7884','595f68'),
    'l':('836458','785c51','856954','735852'),
    'o':('75413b','743c36','6e3734','693537'),
    'r':('a43b32','9d3931','a94b37','9d4034','b54637'),
    'u':('244f8b','204d94','31568d','315c9c'),
    'g':('396e5f','356f5c','305e51','438277'),
    'b':('304560','2f4571','294976','284d65'),
}
TIMBER = ('9e7453','997352','a57857','916b4b','a67a50','966e4f','8d6b4a',
          '987456','ad8052','b7946f','9d7b5f','817260','866752')
BOARDS = ('9eaf9c','d9ccb0','cab788','b59470','e1dfc7','86aaa4','91a5a5',
          'b4bda7','d0b790','a7bdb5','c49a69','b39b74','d6d4c8','c5c4ab')
TRIM = ('e9e1ca','e3ddbc','e2ebe8','82b7b7','b3cfbd','e9e9db','b7cba7',
        'ebe1b8','89b3b9','639c99','a9c7d1','ece1d1')
PAINT = ('877361','817260','846855','79614b','8c7b65','949390','806957')
GATES = ('637271','40696c','744b3d','636659','51686a','537467','695a50','436055')
STONE = ('c1aa88','cbbba5','b58e70','c6b394','dbd8c4','bda992')
# Этажность и тип многоквартирных домов по реестру жилого фонда.
# https://dom.mingkh.ru/permskiy-kray/verhnechusovskie-gorodki/
TWO = {(7,'62'),(7,'64'),(14,'14'),(8,'9'),(8,'11'),(29,'9'),
       (17,'10'),(17,'25'),(17,'28'),(17,'36'),(17,'38'),(17,'40'),(17,'48'),
       (9,'1'),(9,'17'),(9,'19'),(9,'27'),(10,'6'),(10,'7'),(10,'11')}
LOG_FLATS = {(7,'62'),(7,'64'),(14,'14'),(8,'9'),(29,'9'),(17,'10'),(17,'25'),
             (17,'28'),(17,'36'),(10,'6'),(10,'7')}


@dataclass
class Road:
    name: str
    w: float
    surface: str
    line: LineString


class RoadMap:
    def __init__(self, plan):
        roads=[]
        region=box(-360,-520,2780,2180)
        base=json.loads((SRC/'west_southroads.json').read_text('utf-8-sig'))
        for item in base['roads']:
            name,w,t,p = item[:4]
            line=LineString([uv(*q) for q in p])
            if region.intersects(line):
                roads.append(Road(name,w,t,line))

        def attach(p, limit):
            l=min(roads, key=lambda r:r.line.distance(Point(p)))
            d=l.line.project(Point(p))
            target=point(l.line.interpolate(d))
            return target if dist(p,target)<=min(limit,l.w/2+3.4) else p

        for surface,w,t,*n in LANES:
            p=list(t)
            p[0]=attach(p[0],5.7)
            p[-1]=attach(p[-1],4.6)
            p=unique(p)
            name=n[0] if n else ''
            roads.append(Road(name,w,surface,LineString(p)))
            plan['roads'].append([name,w,surface,coord(p)])
        self.roads=roads
        self.lines=[r.line for r in roads]
        self.index=STRtree(self.lines)
        self.mask=[r.line.buffer(r.w*.5+.26,quad_segs=3)for r in roads]
        self.mask_index=STRtree(self.mask)

    def street(self, site):
        p=site.geom.centroid
        def cost(i):
            rd=self.roads[i]
            d=p.distance(rd.line)
            if rd.name==site.street and site.street:
                d-=min(12.,d*.48)
            elif rd.surface=='p':
                d+=6.
            elif not rd.name:
                d+=4.
            return d,i
        choices=self.index.query(p,'dwithin',66)
        return self.roads[min(map(cost,choices))[1] if len(choices) else self.index.nearest(p)]


class Site:
    def __init__(self, xy, geom, kind, oid='', street='', number='', cover='s',
                 detected=0, archive=0, **params):
        self.xy=xy
        self.geom=geom
        self.kind=kind
        self.oid=str(oid) if oid else ''
        self.street=street
        self.number=number
        self.ridge=detected
        self.archive=archive
        self.roof=cover
        self.seed=abs(int(1000003*xy[0]+15485863*xy[1]+37))%2147483647
        self.params=params
        self.custom=params.get('custom')
        self.special=bool(params.get('custom') or params.get('name'))
        self.small=kind in SMALL
        self.home=kind in HOME
        self.id=self.oid or f'vg{xy[0]}v{xy[1]}'

    def as_plan(self):
        b={'id':self.id, 'p':coord(ring(self.geom)), 'kind':self.kind}
        if self.archive:
            b['archive']=self.archive
        b['village']=VILLAGE
        if self.number:
            b['address']=self.street+', '+self.number
        b.update(self.params)
        return b


def special_sites():
    out=[]
    def osm(oid,kind,s,i,**params):
        p=OSM[oid]
        if oid=='682250396':
            # Свободная полоса у внешней стены и закругление объезда.
            p=[(min(a,939.2),min(b,1277.2))for a,b in p]
        g=outline(p)
        if oid=='1442013031':g=translate(g,0,.32)
        out.append(Site(tuple(round(v)for v in point(g.centroid)),g,kind,oid,STREETS[s],i,**params))
    def add(x,y,p,kind,st=None,num='',**params):
        g=p if isinstance(p,Polygon) else outline(p)
        out.append(Site((x,y),g,kind,'',STREETS[st]if st is not None else '',num,**params))
    osm('1576499673','school',17,'13',name='Верхнегородковская школа',custom='school',
        height=10.6,levels=3,wall='#d5c3a2',roof='#a24a40',shape='hipped')
    osm('682250396','public',5,'58',name='Детский сад',custom='garden',
        height=4.21,levels=1,wall='#e5cc8c',roof='#2e7065',shape='hipped')
    osm('682250395','block',17,'39А',custom='flats',
        height=3.53,levels=1,wall='#d4c9b7',roof='#aeb9b9',shape='hipped')
    osm('1442013031','public',16,'5',name='Детский центр народных ремёсел',custom='craft',
        height=7.05,levels=2,wall='#cbc6b7',roof='#929b9b',shape='gable')
    osm('1028671687','church',25,'1Б',name='Церковь Богоявления Господня',custom='church',
        height=11.64,levels=1,wall='#e7e8df',roof='#1f554e',shape='hipped')
    # Открытые навесы Советской, 58 видны на снимке и в карточке сада.
    # Белые постройки на южной кромке учтены в общем обмере отдельно.
    for i,(u,v,w,h) in enumerate(((868,1185,5.4,8),(868,1208,5.7,7.6),
                                  (870,1254,6.1,7.8),(887,1254,4.9,6.6))):
        add(u,v,rect(u,v,w,h),'shed',custom='gazebo',shape='gable',height=2.18,
            wall='#e7ca71',roof=('#3377b0','#b63e3d')[i%2])
    add(1001,216,[(969,206),(989,206),(989,213),(1013,213),(1013,206),(1032,206),
                 (1032,222),(1016,222),(1016,231),(983,231),(983,222),(969,222)],
        'public',11,'8',custom='clinic',name='Верхнегородковская больница',
        height=7.04,levels=2,wall='#d5c8a4',roof='#a84a40',shape='hipped')
    add(994,166,[(971,152),(980,152),(980,168),(1006,168),(1006,152),(1016,152),
                 (1016,177),(971,177)],'public',
        custom='oldclinic',height=3.7,levels=1,wall='#e3d6c6',roof='#787770',shape='hipped')
    add(1029,186,rect(1029,186,10,18),'garage',wall='#ddd6c4',roof='#5f5d5f',height=3.5,
        shape='gable',ridge=1,finish='brick',front=3)
    add(1217,1600,rect(1217.4,1600,4.45,4.45),'tower',name='Водонапорная башня',
        custom='tower',height=15.2,wall='#8c6956',roof='#684d40')
    # Воинский обелиск на аллее. Боковые ограждения и клумбы задаются в плане.
    add(1464,806,rect(1464,806,2.36,2.88),'public',name='Памятник воинам-землякам',
        custom='memorial',height=5.8,wall='#e7e7df',roof='#dcdacf')
    add(1310,1180,rect(1310,1180,1.7,1.65),'public',name='Ермаковы лебеди',
        custom='swans',height=3.25,wall='#e4e3da',roof='#e4e3da')
    add(1551,730,rect(1551,730,3.35,8.1,5),'shed',height=2.42,wall='#c4c4b6',
        roof='#c8c8bd',shape='gable',front=1)
    add(1598,726,rect(1598,726,5.2,5.4,-12),'shed',height=2.55,wall='#9a8873',
        roof='#837462',shape='gable',front=3)
    add(1437,123,rect(1437,123,11.6,8.7,-25),'garage',height=3.18,wall='#baa787',
        roof='#544f55',shape='gable',front=1,finish='brick')

    # Светлые постройки на огороженной площадке в начале просеки на юг.
    # Их назначение по одному виду сверху не определялось.
    for x,z,w,h,y,angle in ((-41483.65,15042.4,3.95,4.1,3.22,-6),
                           (-41481.69,15047.76,7.54,2.49,2.37,-6),
                           (-41472.28,15199.31,2.68,2.36,1.67,11)):
        u,v=uv(x,z)
        add(round(u),round(v),rect(u,v,w,h,angle+37.75),'shed',
            height=y,roof='#9b9b93',wall='#a39b88',finish='plaster',shape='flat')

    # Лесная поляна и огороды южнее Куйбышева. На съёмке 22.08.2016
    # видны низкие прямоугольные основания, зачастую с травой внутри.
    # В позднем снимке те же участки заросли. Крыши здесь не домысливаем.
    remnants=[
        (-40913.8,14839.8,5.87,6.05,15),(-40901.0,14844.7,5.91,5.93,21),
        (-40921.2,14849.8,5.96,5.98,29),(-40926.5,14867.1,5.15,5.74,15),
        (-40927.8,14877.3,5.42,4.78,23),(-40921.5,14880.1,5.77,5.87,24),
        (-40932.8,14887.8,5.77,3.73,19),(-40920.85,14890.4,5.8,5.63,24),
        (-40878.4,14856.1,5.87,3.6,22),(-40871.7,14858.6,5.82,3.4,22),
        (-40885.3,14880.7,2.72,2.92,33),(-40881.2,14882.4,2.91,2.81,29),
        (-40847.4,14868.2,3.18,3.16,29),(-40801.8,14858.4,3.94,3.89,32)]
    for i,(x,z,w,h,angle) in enumerate(remnants):
        u,v=uv(x,z)
        add(round(u),round(v),rect(u,v,w,h,angle+37.75),'ruin',
            height=[.64,.58,.49,.52,.72][i%5],wall='#8f7955',archive=2016,
            custom='footings',grade=False)
    return out


def measured_sites():
    out=special_sites()
    for line in MEASUREMENTS.splitlines():
        if not line:
            continue
        typ,u,v,w,h,a,ridge,tint,year,oid,street,num=line.split()
        u,v,w,h,a,ridge,year,street=map(int,(u,v,w,h,a,ridge,year,street))
        if num=='-':
            num=''
        xy=u,v
        kind=KIND[typ]
        oid='' if oid=='0' else oid
        st=STREETS[street] if street>=0 else ''
        properties={}
        if (street,num) in TWO:
            # Двухэтажный сруб отличался от кирпичного дома без балконов.
            if (street,num) in LOG_FLATS:
                kind='house'
                properties.update(levels=2,finish='log',height=6.1,shape='hipped',
                                  wall='#aa8563',trim='#d5d7bb')
            else:
                kind='block'
                properties.update(levels=2,height=6.27,shape='hipped')
        elif kind=='block':
            properties['levels']=1
            if xy in ((1412,480),(777,1170)):
                properties.update(levels=2,height=6.52)
        if kind=='ruin':
            # У Кирова видны открытые основания. Крыша не сохранилась.
            properties.update(custom='footings',grade=False,height=.47,wall='#88786d')
        elif xy in ((548,964),(1159,546),(1550,1126),(1534,1296),(1090,466)):
            properties.update(shape='hipped')
        elif xy==(1460,940):
            properties.update(height=2.73,finish='boards',wall='#abcdcd',shape='gable')
        elif xy==(691,835):
            properties.update(height=3.5,shape='gable',wall='#b2a28a')
        if xy==(602,1128):
            # На снимке 29.05.2009 тень у северного ската по длине
            # близка к тени соседнего двухэтажного корпуса на Мира, 38.
            properties.update(height=6.06,levels=2,shape='hipped',finish='boards',
                              wall='#b4946f',trim='#c8d1bd',entries=2)
        if xy==(592,1171):
            properties.update(height=3.42,shape='hipped',wall='#806650',trim='#d9d6bc')
        if kind=='public' and u<130:
            properties.update(height=3.85,levels=1,finish='brick',shape='gable')
            if xy==(107,1252):
                properties.update(name='Теремок',wall='#d2ba95',roof='#844445')
        if xy in ((889,1279),(903,1274)):
            properties.update(shape='gable',wall='#d8b574',roof='#dad7c9',height=2.26)
        elif xy==(1300,1225):
            properties.update(name='Дом культуры и библиотека',custom='culture',height=5.67,
                              levels=1,shape='gable',wall='#af3037',roof='#8e4037')
        elif xy==(1366,1209):
            properties.update(wall='#c2b596',finish='brick',
                              height=3.7,shape='gable',roof='#833e35')
        elif xy==(1227,1259):
            properties.update(levels=1,height=3.92,wall='#c7bdab',roof='#815044',shape='hipped')
        elif xy==(1346,1178):
            properties.update(custom='post',name='Почта России',levels=2,height=6.75,
                              wall='#cfbea5',roof='#898584',shape='hipped')
        elif xy==(1413,1067):
            properties.update(name='Полиция',front=2,height=4.04,wall='#cdc4ad',roof='#9ba8af',
                              shape='gable',finish='brick')
        elif xy==(1405,856):
            properties.update(name='Пятёрочка',custom='market',height=5.75,
                              wall='#dedede',roof='#acb6b8',shape='gable')
        elif xy==(1409,946):
            properties.update(name='ТЦ «Ермак»',custom='ermak',levels=2,height=7.14,
                              wall='#cca177',roof='#634e4b',shape='hipped')
        elif xy==(1386,905):
            properties.update(name='Сбербанк',front=7,finish='brick',height=3.85,wall='#d0c7b5',
                              roof='#b3b5b1',shape='hipped')
        elif xy==(1414,993):
            properties.update(finish='brick',entries=2,wall='#d7c6a4',roof='#9d4539')
        elif xy==(1365,191):
            properties.update(front=3,height=5.45,wall='#c4bdac',roof='#bd5738',shape='gable')
        elif xy==(1407,625):
            kind='public'
            properties.update(name='МФЦ',front=0,height=4.9,wall='#d2c6b0',roof='#bf5132',shape='gable')
        elif xy==(1583,868):
            properties.update(custom='works',height=6.1,wall='#c1b9a9',roof='#b9543e')
        elif xy==(1576,894):
            properties.update(height=4.288,shape='gable',wall='#b9ab8e',roof='#ae4e3e')
        elif xy==(1260,-164):
            properties.update(height=6.9,wall='#b0ada0',roof='#a8b7bf',shape='gable')
        elif xy in ((2030,749),(2040,745),(2053,741)):
            # Слипы поперёк берега. На плане остаются непроходимые основания.
            properties.update(custom='slip',grade=False,height=1.44,wall='#806c55',roof='#635947')
        elif xy==(1989,746):
            properties.update(height=5.27,wall='#9b8165',roof='#876b58',shape='gable')
        if xy==(1268,209):
            properties['front']=2
        if xy in ((1161,1030),(1163,1079)):
            properties.update(height=6.14,levels=2,shape='hipped',finish='log')

        # Обмеры кровли включают свес, который в модели рисуется отдельно.
        trim=.8 if kind not in SMALL else .5
        if kind in ('greenhouse','ruin'):
            trim=.13
        g=rect(u,v,w-trim,h-trim,a)
        if oid:
            exact=outline(OSM[oid])
            # Проверенные по форме контуры OSM сохраняют крылья и пристройки.
            # У смещённых и сросшихся контуров приоритет у обмера кровли.
            if (dist(xy,point(exact.centroid))<3.35 and
                .61<exact.area/g.area<1.53 and
                min(dist(x,y) for x,y in zip(ring(exact),ring(exact)[1:]+ring(exact)[:1]))>1.15):
                if len(ring(exact))==4:
                    orig=ring(g)
                    ex=ring(exact)
                    k=min(range(4),key=lambda i:dist(orig[0],ex[i]))
                    ex=ex[k:]+ex[:k]
                    g=Polygon(ex)
                elif len(ring(exact))>4:
                    g=exact
        if xy==(1300,1225):
            g=outline([(1289,1207.6),(1295.5,1207.6),(1295.5,1210),
                       (1308.3,1210),(1308.3,1207.6),(1309,1207.6),
                       (1309,1240.4),(1289,1240.4)])
        elif xy==(1405,856):
            g=translate(g,.2,0)
        elif xy==(1583,868):
            g=rect(1583,867,18.3,61.2,-13)
        elif xy==(1366,1209):
            g=rect(1365,1209,47,13.6)
        elif xy==(1413,1067):
            g=outline(OSM[oid])
        elif xy==(1161,1030):
            g=rect(1161,1030,15.1,12.6)
        elif xy==(1411,775):
            g=outline(OSM[oid])
        elif xy==(1265,362):
            g=rect(1265,363.3,14.8,22.4)
        elif xy==(1717,782):
            g=rect(1713,784,8.4,7.8,-19)
        elif xy==(2173,613):
            g=rect(2170.4,612,7.4,15.6,-14)
        out.append(Site(xy,g,kind,oid,st,num,tint,ridge,year,**properties))
    return out


def position(sites, network):
    """Разрешаем наложения свесов и осей проездов на границах смежных участков."""
    rank=lambda s:(s.special, bool(s.oid),not s.small,s.kind!='greenhouse',s.geom.area)
    placed=[]
    by_square=defaultdict(list)
    report=[]
    def squares(q):
        a,b,c,d=q.bounds
        for i in range(floor(a/24),floor(c/24)+1):
            for j in range(floor(b/24),floor(d/24)+1):
                yield i,j
    for site in sorted(sites,key=rank,reverse=True):
        g=site.geom
        vicinity=box(*(a+b for a,b in zip(g.bounds,(-7,-7,7,7))))
        around=list(set(i for sq in squares(vicinity)for i in by_square[sq]))
        buildings=[placed[i] for i in around]
        roads=[network.mask[i] for i in network.mask_index.query(vicinity)]
        def free(p):
            return not any(p.intersects(l) for l in roads) and not any(
                p.distance(s.geom)<.44 for s in buildings)
        if not free(g):
            valid=None
            if not site.special:
                # Небольшой сдвиг либо сужение односкатной пристройки.
                for factor,steps in ((1,(.55,1.1,1.65)),(.9,(0,.75,1.5,2.25)),
                                     (.82,(1.,2.,2.85)),(.95,(2.95,3.75))):
                    test=g if factor==1 else scale(g,xfact=factor,yfact=factor,origin='centroid')
                    for length in steps:
                        for i in (0,2,4,6,1,3,5,7) if length else (0,):
                            q=translate(test,length*cos(i*pi/4),length*sin(i*pi/4))
                            if free(q):
                                valid=q
                                break
                        if valid is not None:break
                    if valid is not None:break
            if valid is None:
                if site.small and not site.oid and not site.special:
                    report.append(('attached',site.xy))
                    continue
                report.append(('conflict',site.xy,
                    [s.xy for s in buildings if g.distance(s.geom)<.44],
                    [network.roads[i].name for i in network.mask_index.query(g,'intersects')]))
            else:
                report.append(('matched',site.xy))
                site.geom=valid
        for sq in squares(site.geom):
            by_square[sq].append(len(placed))
        placed.append(site)
    return placed,report


def street_face(s, rd):
    p=ring(s.geom)
    c=point(s.geom.centroid)
    q=point(rd.line.interpolate(rd.line.project(Point(c))))
    aim=unit(c,q)
    def score(i):
        mid,t,n,w=side(p,i)
        return dot(n,aim)+min(w,10)*.041-.025*dist(mid,q)
    return max(range(len(p)),key=score)


def finish(sites, network):
    trees=STRtree([s.geom for s in sites])
    for s in sites:
        s.road=network.street(s)
        p=ring(s.geom)
        s.street_side=street_face(s,s.road)
        s.front=s.street_side
        seed=s.seed
        b=s.params
        def select(palette, div):
            return color(palette[(seed//div)%len(palette)])
        if s.custom:
            s.front={'culture':2,'school':6,'garden':5,'flats':6,'clinic':4,
                     'oldclinic':6,'post':0,'craft':1,'church':10,'works':1,
                     'market':1,'ermak':1,'memorial':3,'swans':0}.get(s.custom,0)
            b['front']=s.front
            continue
        if s.kind=='greenhouse':
            b.update(height=round(1.72+.08*(seed%6),2))
            continue
        # Вход у домов с узким торцом обычно обращён в сторону двора.
        # Из доступных стен выбираем ту, перед которой свободен подход.
        center=s.geom.centroid
        obstacles=[sites[j].geom for j in trees.query(s.geom,'dwithin',4.5) if sites[j]!=s]
        def preference(i):
            m,t,n,w=side(p,i)
            q=local(m,t,n,0,2.3)
            space=LineString([m,q]).buffer(.98)
            if any(space.intersects(other)for other in obstacles) or w<2.6:
                return -25
            if len(network.mask_index.query(space,'intersects')):
                return -8
            bonus=4 if i==s.street_side else -3 if (i-s.street_side)%4==2 else 0
            if s.home and s.kind!='block' and len(p)==4 and s.ridge!=s.street_side%2:
                bonus+=4.7 if (i-s.street_side)%2 and seed%4!=0 else 0
            return bonus+min(w,14)*.051+(seed//(3+i))%7*.08
        if not s.small or s.kind=='garage':
            s.front=max(range(len(p)),key=preference)
        s.front=b.setdefault('front',s.front)
        if s.front!=s.street_side:
            b['streetSide']=s.street_side
        if len(p)==4:
            b.setdefault('ridge',s.ridge)
        b.setdefault('roof',color(COVER[s.roof][(seed//11)%len(COVER[s.roof])],(seed//79)%9-4))
        lengths=[dist(q,p[(i+1)%len(p)]) for i,q in enumerate(p)]
        span=lengths[1-s.ridge] if len(p)==4 else min(11,max(lengths)*.66)
        if s.kind in ('house','cottage'):
            old=s.kind=='house'
            material='log' if old else ('boards' if seed%8 else 'brick' if seed%16==0 else 'plaster')
            b.setdefault('finish',material)
            b.setdefault('wall',select(TIMBER if old else BOARDS,19))
            b.setdefault('trim',select(TRIM,31))
            b.setdefault('height',round((2.99 if old else 3.13)+.06*((seed//4)%8),2))
            b['gable']=select(BOARDS if not old or seed%4==0 else TIMBER,47)
            b['doorColor']=select(GATES,53)
            shape='hipped' if max(lengths)/max(1,span)<1.36 and seed%4==0 else 'gable'
            if not old and seed%9==3 and 6.6<span<11.5:
                shape='mansard'
            b.setdefault('shape',shape)
            pitch=.415 if b['shape']=='mansard' else .245 if b['shape']=='hipped' else .298+.019*((seed//7)%6)
            b['rise']=round(max(1.25,min(4.05 if not old else 3.52,span*pitch)),2)
            b['porchType']='veranda' if seed%6<2 else 'open' if seed%3==1 else 'plain'
            if b['shape']!='hipped':
                b['attic']=('window','vent','window','twin','blind','window')[(seed//9)%6]
        elif s.kind=='block':
            b.setdefault('wall',select(STONE if b.get('levels',1)>1 else BOARDS,5))
            b.setdefault('finish','brick' if b.get('levels',1)>1 else 'boards')
            b.setdefault('shape','hipped' if b.get('levels',1)>1 else 'gable')
            b.setdefault('entries',min(3,max(1,int(lengths[s.front]/10))))
            b.setdefault('trim',select(TRIM,13))
        elif s.kind in ('shop','public'):
            b.setdefault('finish','brick' if seed%2 else 'plaster')
            b.setdefault('wall',select(STONE,17))
            b.setdefault('shape','hipped' if max(lengths)<17 else 'gable')
        elif s.kind=='industrial':
            b.setdefault('wall',select(('a19b8b','bebab0','998f81','978878','8d8171'),11))
            b.setdefault('height',round(4.48+min(2.7,span*.09)+seed%5*.21,2))
            b.setdefault('shape','gable' if seed%5 or max(lengths)>16 else 'flat')
        else:
            b.setdefault('wall',select(PAINT if s.kind!='garage' else GATES,13))
            b.setdefault('shape','shed' if s.kind=='garage' or s.kind=='shed' and seed%3!=0 else 'gable')


def make_base():
    plan={k:[]for k in ['buildings','roads','fences','wickets','paths','plots','trees','lamps','clear']}
    network=RoadMap(plan)
    sites,notes=position(measured_sites(),network)
    conflicts=[q for q in notes if q[0]=='conflict']
    if conflicts:
        raise ValueError(f'Наложение проездов и зданий {conflicts}')
    assert set(OSM)=={s.oid for s in sites if s.oid},'Потерян адрес OSM'
    assert len({s.id for s in sites})==len(sites),'Повтор строения'
    finish(sites,network)
    plan['buildings']=[s.as_plan() for s in sites]
    return plan,network,sites


def write(data, output):
    target=Path(output)
    stage=target.with_suffix('.json.tmp')
    stage.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'),allow_nan=False),'utf-8')
    stage.replace(target)


def describe(plan):
    houses=plan['buildings']
    print('Верхнечусовские Городки', {k:len(l)for k,l in plan.items()})
    print('Из них жилых',sum(b['kind']in HOME for b in houses),'адресовано',
          sum(bool(b.get('address'))for b in houses),'по архивам',
          dict(Counter(b['archive'] for b in houses if b.get('archive'))))


def apply_detail(plan):
    from west_gorodki_roads import apply_local
    from west_gorodki_shops import apply as apply_shops
    from west_gorodki_streets import apply_streets
    apply_local(plan)
    from west_gorodki_homes import apply as apply_homes
    apply_homes(plan)
    apply_shops(plan)
    apply_streets(plan)
    return plan


def main():
    from west_gorodki_yards import add_yards
    plan,network,sites=make_base()
    add_yards(plan,network,sites)
    apply_detail(plan)
    describe(plan)
    write(plan,SRC/'west_gorodki_plan.json')


if __name__=='__main__':
    main()
