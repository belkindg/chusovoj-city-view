"""Сборка обмеров деревень к югу от Чусового, только участок west_plyos.

Запуск python -X utf8 tools/west_plyos.py
Для проверки без записи в src добавьте --draft. Нужен Shapely 2.
"""
from __future__ import annotations
import collections
import json
import math
import sys
from pathlib import Path
import xml.etree.ElementTree as ET

from shapely import LineString, Point, Polygon, STRtree, get_parts, unary_union
from shapely.ops import nearest_points

from west_plyos_survey import ORIGIN, PLACES, STREET, SECTORS
from west_plyos_views import viewpoints, walks

ROOT = Path(__file__).resolve().parents[1]
WORK = ROOT / '.build/dec24-west'
HERE = WORK / 'review/south/plyos'
SRC = ROOT / 'src'
DRAFT = '--draft' in sys.argv
PLAN_PATH = (HERE if DRAFT else SRC) / 'west_plyos_plan.json'
VIEWS_PATH = (HERE if DRAFT else SRC) / 'west_plyos_views.json'

def load(p):
    return json.loads(p.read_text('utf-8-sig'))

def save(p, obj):
    p.write_text(json.dumps(obj, ensure_ascii=False, separators=(',', ':'), allow_nan=False) + '\n', 'utf-8')

def pair(x, z):
    return [round(x, 2), round(z, 2)]

def snap(p):
    return [pair(x, z) for x, z in p]

def rectangle(x, z, w, d, angle):
    a = math.radians(angle)
    c, s = math.cos(a), math.sin(a)
    return [pair(x + u*c - v*s, z + u*s + v*c)
            for u, v in [(-w/2,-d/2), (w/2,-d/2), (w/2,d/2), (-w/2,d/2)]]

def measures():
    tree = ET.parse(WORK/'data/sw.osm')
    coords = {n.get('id'): pair((float(n.get('lon'))-57.808)*58666, (58.29225-float(n.get('lat')))*111387)
              for n in tree.iter('node')}
    streets = {}
    known = {}
    corrections = load(HERE/'roads.json') if (HERE/'roads.json').exists() else {}
    segments = load(HERE/'segments.json') if (HERE/'segments.json').exists() else {}
    for w in tree.iter('way'):
        key = w.get('id')
        tags = {t.get('k'):t.get('v') for t in w.iter('tag')}
        nodes = [coords[n.get('ref')] for n in w.iter('nd') if n.get('ref') in coords]
        if key in ('902220621','1160695342'):
            known[key] = nodes[:-1]
        h = tags.get('highway')
        if not h or len(nodes) < 2:
            continue
        if key in segments:
            for i, q in enumerate(segments[key]):
                streets[key + '-' + str(i)] = q
            continue
        if not any(-32000 <= x <= -27300 and 6480 < z < 17250 for x,z in nodes):
            continue
        width = {'tertiary':6.6, 'residential':4.2, 'unclassified':4.7,
                 'track':3.1, 'path':1.5, 'service':3.3}.get(h, 3.5)
        q = list(corrections.get(key,[tags.get('name',''),width,'d']))
        if len(q) == 3:
            q.append(nodes)
        streets[key] = q
    return streets, known

# Первая буква обозначает тип, вторая цвет кровли, третья форму.
# Стены, высоты и переплёты вдали от наземных фототочек оценочные.
KINDS = {'H':'house','L':'house','C':'cottage','M':'cottage','D':'cottage',
         'S':'shed','B':'bath','G':'garage','N':'barn','Q':'greenhouse',
         'F':'farm','V':'public','T':'shop','R':'ruin','P':'church','I':'industrial'}
ROOFS = {'w':'#c2c6bf','s':'#97958a','t':'#756965','v':'#857c8e','b':'#385f9d',
         'u':'#78a4b4','r':'#ab4939','a':'#87513e','o':'#c97042','g':'#376c5e',
         'd':'#504c4a','y':'#bba376','m':'#783935','j':'#628773','e':'#5b6e78',
         'i':'#7a8585','n':'#33495f','p':'#c79b9b','x':'#555d5a'}
SHAPE = {'h':'hipped','g':'gable','m':'mansard','s':'shed','f':'flat'}
RURAL = {'house','cottage'}
WALL = {
    'H':['#876444','#8e6b52','#946e48','#856950','#95734f','#795b43'],
    'L':['#635140','#73553e','#715540','#6e5a4a','#776350'],
    'C':['#d3c2a3','#b9c3ad','#c5ac8a','#b5c4c8','#a59b7f','#d8d5bb'],
    'M':['#b4895a','#a4724e','#c1a676','#dbcfb5','#967653'],
    'D':['#c0ad87','#dbcaae','#ba9668','#a2724e','#e0d3bb'],
    'S':['#7a6954','#776455','#6c5d4c','#756656','#8f795e'],
}
TRIM = ['#b3cfcd','#d5ddcb','#79a7a1','#e3dbc8','#9bc2d5','#69938c','#e2e0d4']
FHEIGHT = {'wire':1.04,'wood':1.48,'picket':1.14,'metal':1.76,'mesh':1.21,'hedge':1.2}
NEW = lambda: {k:[] for k in ('buildings','plots','paths','roads','fences','wickets','lamps','trees','clear')}

class Builder:
    def __init__(self):
        self.plan = NEW()
        self.network,self.known = measures()
        self.fences = []
        self.approach = {}
        self.hints = {}
        self.sectors = {}
        self.positions = {}
        self.notes = []

    def new_building(self, code, args):
        x,z,w,d,theta = map(float,args[:5])
        x += self.ox
        z += self.oz
        key = 'plyos-' + self.part + '-' + str(round(10*x)) + '-' + str(round(10*z))
        # Сохраняем устойчивый идентификатор при добавлении новых обмеров рядом.
        key = key.replace('--','-')
        kind = KINDS[code[0]]
        index = abs(round(x*27) + round(z*91))
        h = code[0]
        b = dict(id=key,village=PLACES[self.part],p=rectangle(x,z,w,d,theta),kind=kind)
        b['roof'] = ROOFS[code[1]]
        b['shape'] = SHAPE[code[2]] if len(code)>2 else ('mansard' if h=='M'
                     else 'shed' if h in ('G','S') and min(w,d)<4.5 else 'gable')
        if h in WALL:
            b['wall'] = WALL[h][index%len(WALL[h])]
        if kind in RURAL:
            b['levels'] = 2 if h=='D' else 1
            b['height'] = round({'H':3.10,'L':2.83,'C':3.34,'D':5.85,'M':3.24}[h]+.065*(index%5),2)
            b['finish'] = 'log' if kind=='house' else 'boards'
            b['trim'] = TRIM[index%len(TRIM)]
            b['gable'] = b['wall'] if kind=='cottage' else ['#8d714f','#96a694','#b89668','#997d58'][index%4]
            b['ridge'] = int(d>w)
            b['rise'] = round(min(3.65,max(1.36,min(w,d)*(.41 if h=='M' else .32+.012*(index%4)))),2)
            b['attic'] = ('vent' if h=='L' else ('window' if h=='H' else
                          'twin' if min(w,d)>8 else 'window'))
            b['porchType'] = ('plain' if h=='L' else ('veranda' if h in 'MCD' and
                              min(w,d)>7 and index%3 else 'open'))
        if h=='N':
            b.update(wall='#807058',height=3.3)
        if h=='F':
            b.update(wall='#b2a88c',height=4.5,finish='brick',rise=2.45)
        if h=='B':
            b.update(wall='#886343',height=2.57)
        if h=='G':
            b.update(wall='#8c8680',height=2.5)
        if h=='R':
            b.update(height=1.1,wall='#817668')
        hint = None
        for op in args[5:]:
            a, v = op[0],op[1:]
            if a=='@': b['archive'] = 2000 + int(v)
            elif a=='f': b['front'] = int(v)
            elif a=='a':
                street = STREET.get(v[0])
                b['address'] = (street + ', ' + v[1:]) if street else v
            elif a=='!':
                b['custom'] = v
                if v == 'courtyard':
                    # П-образный след на снимке 2007 года. Вырез открыт на северо-запад.
                    p0,p1,p2,p3 = b['p']
                    def corner(u,v):
                        return pair(*(p0[i]+u/w*(p1[i]-p0[i])+v/d*(p3[i]-p0[i]) for i in (0,1)))
                    b['p'] = [p0,corner(7.4,0),corner(7.4,9.6),corner(w-7.9,9.6),corner(w-7.9,0),p1,p2,p3]
            elif a=='=':
                b['id'] = v
                if v in self.known:
                    p = self.known[v]
                    if v=='1160695342':p = p[:4]
                    b['p'] = p if Polygon(p).exterior.is_ccw else p[::-1]
            elif a=='e': b['height'] = float(v)
            elif a=='h': b['rise'] = float(v)
            elif a=='r': b['ridge'] = int(v)
            elif a=='n': b['name'] = v.replace('_',' ')
            elif a=='u': b['streetSide'] = int(v)
            elif a=='w': b['windows'] = [None if n=='-' else int(n) for n in v]
            elif a=='c': b['wall'] = '#'+v
            elif a=='t': b['trim'] = '#'+v
            elif a=='g': b['gable'] = '#'+v
            elif a=='p': b['porchType'] = v
            elif a=='l': b['levels'] = int(v)
            elif a=='m': b['finish'] = v
            elif a=='q': b['attic'] = v
            elif a=='x': hint = v or 'manual'
            else: raise ValueError(('Обмер',op))
        assert b['id'] not in self.sectors, b['id']
        self.sectors[b['id']] = self.part
        self.positions[b['id']] = [round(x-self.ox,2),round(z-self.oz,2)]
        if hint:self.hints[b['id']] = hint
        self.plan['buildings'].append(b)

    def add_part(self, part, data):
        self.part = part
        self.ox,self.oz = ORIGIN[part]
        for line in data.splitlines():
            fields = line.strip().split()
            if not fields or fields[0].startswith('#'):
                continue
            op,*args = fields
            try:
                if op[0].isupper():
                    self.new_building(op,args)
                    continue
                if op.startswith('t'):
                    assert len(args)%3 == 0
                    for a,b,h in zip(args[::3],args[1::3],args[2::3]):
                        x,z = float(a)+self.ox,float(b)+self.oz
                        h = float(h)
                        kind = int(op[1:]) if len(op)>1 else (0 if h<0 else 3 if h<=5 else 1 if (int(x*13+z*9)%4) else 2)
                        self.plan['trees'].append([x,z,abs(h),kind,int(x*23+z*71)%6])
                    continue
                if op in ('l','clear'):
                    args.insert(0,'-')
                style = args.pop(0)
                title = ''
                if args and args[-1].startswith('='):
                    title = args.pop()[1:].replace('_',' ')
                p = self.line(args)
                if op=='g': self.plan['plots'].append([style,p])
                elif op=='f':
                    m,*extra = style.split(':')
                    q = [m,p,FHEIGHT[m]]
                    if extra:
                        q[2] = float(extra[0])
                        if len(extra)>1:q.append('#'+extra[1])
                    self.fences.append(q)
                elif op=='d': self.plan['paths'].append([float(style[:-1]),p,style[-1]])
                elif op=='r': self.plan['roads'].append([title,float(style[:-1]),style[-1],p])
                elif op=='l': self.plan['lamps'].extend(p)
                elif op=='clear': self.plan['clear'].append(p)
                else: raise ValueError(op)
            except Exception as exc:
                raise ValueError(f'{part} {line}') from exc

    def line(self, a):
        assert len(a)%2==0
        return [pair(float(x)+self.ox,float(z)+self.oz) for x,z in zip(a[::2],a[1::2])]


    def streets(self):
        self.homes = self.plan['buildings']
        self.pads = [Polygon(q['p']) for q in self.homes]
        self.walltree = STRtree(self.pads)
        self.lines = []
        self.widths = []
        for title,width,kind,p in list(self.network.values()) + self.plan['roads']:
            self.lines.append(LineString(p))
            self.widths.append(width)
        self.streetcount = len(self.lines)
        self.streettree = STRtree(self.lines)
        for width,p,kind in self.plan['paths']:
            self.lines.append(LineString(p))
            self.widths.append(width)
        self.ways = STRtree(self.lines)

    def connect(self, i, b):
        """Вход к ближайшему проезду или обмеренной дорожке через свой двор."""
        shape = self.pads[i]
        if b.get('custom') or b['kind'] in ('ruin','greenhouse'):
            return
        rural = b['kind'] in RURAL or b['kind'] in ('public','shop')
        def around(f):
            a = b['p'][f]
            c = b['p'][(f+1)%len(b['p'])]
            u, v = (c[0]-a[0]),(c[1]-a[1])
            d = math.hypot(u,v)
            return ((a[0]+c[0])/2,(a[1]+c[1])/2,v/d,-u/d)
        roads = self.ways.query(shape,predicate='dwithin',distance=120 if rural else 45)
        if not len(roads):
            if rural: self.notes.append(('Удалённый двор',b['id']))
            return
        choices = []
        for j in roads:
            road = self.lines[j]
            for k in range(len(b['p'])):
                x,z,nx,nz = around(k)
                p = Point(x,z)
                aim = road.interpolate(road.project(p))
                d = aim.distance(p)
                if d<.05: continue
                cosine = ((aim.x-x)*nx+(aim.y-z)*nz)/d
                score = d+(1-cosine)*3.75+(1.3 if j>=self.streetcount else 0)
                choices.append((score,k,j,d,cosine,aim.x,aim.y))
        if not choices:return
        choices.sort()
        if rural and 'streetSide' not in b:
            front = min((c for c in choices if c[2]<self.streetcount),default=choices[0])
            b['streetSide'] = front[1]
        explicit = b.get('front')
        for _,k,j,d,cosine,ax,az in choices:
            if explicit is not None and explicit!=k:continue
            if cosine<.12:continue
            x,z,nx,nz = around(k)
            nose = pair(x+.12*nx,z+.12*nz)
            target = pair(ax,az)
            path = [nose]
            if cosine<.9 and d>3.5:
                path.append(pair(x+1.85*nx,z+1.85*nz))
            path.append(target)
            link = LineString(path)
            ids = self.walltree.query(link,predicate='dwithin',distance=.74)
            if any(t!=i for t in ids):continue
            b['front'] = k
            if not rural or b['id'] in self.hints or d<=self.widths[j]*.5+.16:
                return
            width = 1.02 if b['kind']=='house' else 1.27
            self.plan['paths'].append([width,path,'p'])
            self.approach[b['id']] = path
            return
        if explicit is None:b['front']=choices[0][1]
        if rural and b['id'] not in self.hints:
            self.notes.append(('Проверить вход',b['id']))

    def ground(self):
        for i,b in enumerate(self.homes):
            self.connect(i,b)
        # Обрезаем реальные линии заборов у строений, краёв дороги и въездов.
        # Отдельно сохраняем проходимые створки с несовпадающими осями петель.
        forbidden = [shape.buffer(.36,join_style=2) for shape in self.pads]
        roadzones = [line.buffer(self.widths[i]*.5+.42,quad_segs=3)
                     for i,line in enumerate(self.lines[:self.streetcount])]
        forbidden.extend(roadzones)
        obstacle = STRtree(forbidden)
        doorzones = [LineString(p).buffer(max(.82,w*.5+.28),quad_segs=3)
                     for w,p,k in self.plan['paths']]
        doors = STRtree(doorzones)
        previous = []
        for item in self.fences:
            material,p,h,*color = item
            line = LineString(p)
            solids = [forbidden[j] for j in obstacle.query(line,predicate='intersects')]
            if solids: line = line.difference(unary_union(solids))
            if line.is_empty:continue
            openings = [doorzones[j] for j in doors.query(line,predicate='intersects')]
            if openings:
                union = unary_union(openings)
                for section in get_parts(line.intersection(union)):
                    if not .95 <= section.length <= 4.6 or section.geom_type!='LineString':
                        continue
                    a,b = snap([section.coords[0],section.coords[-1]])
                    if math.dist(a,b)<section.length*.96:continue
                    self.plan['wickets'].append([material,[a,b],h,*color])
                line = line.difference(union)
            for section in get_parts(line):
                if section.geom_type!='LineString' or section.length<.51:continue
                v = snap(section.simplify(.055).coords)
                if len(v)>1 and LineString(v).length>.48:
                    self.plan['fences'].append([material,v,h,*color])
                    previous.append(LineString(v))
        # Положение одиночных крон задано вручную. Освобождаем двери и проезды.
        foliage = []
        light = []
        avoid = STRtree(forbidden+doorzones)
        for t in self.plan['trees']:
            x,z,h,*_ = t
            if not len(avoid.query(Point(x,z),predicate='dwithin',distance=1.15 if h>6 else .52)):
                foliage.append(t)
        for l in self.plan['lamps']:
            if not len(avoid.query(Point(*l[:2]),predicate='dwithin',distance=.05)):
                light.append(l)
        self.plan['trees'] = foliage
        self.plan['lamps'] = light

    def check(self):
        issues = []
        def ident(i):
            b=self.homes[i]
            return (self.sectors[b['id']],self.positions[b['id']])
        for i,p in enumerate(self.pads):
            if not p.is_valid or not p.exterior.is_ccw or p.area<=1:
                issues.append(('Контур',ident(i)))
            for k in self.walltree.query(p,predicate='intersects'):
                if k<=i:continue
                inter=p.intersection(self.pads[k]).area
                if inter>.03:issues.append(('Пересечение',ident(i),ident(k),round(inter,2)))
            for k in self.streettree.query(p,predicate='dwithin',distance=5):
                dist=p.distance(self.lines[k])-.5*self.widths[k]
                if dist<.04:issues.append(('Улица',ident(i),round(dist,2),snap(self.lines[k].coords)[:1]))
        for k,(typ,p) in enumerate(self.plan['plots']):
            if not Polygon(p).is_valid:
                issues.append(('Участок',k,p))
        for k,(w,p,style) in enumerate(self.plan['paths']):
            line=LineString(p)
            for j in self.walltree.query(line,predicate='intersects'):
                if line.intersection(self.pads[j]).length>.05:
                    issues.append(('Дорожка',ident(j),p))
        for issue in issues:print(*issue)
        for msg,key in self.notes:print(msg,self.sectors[key],self.positions[key])
        for sect in SECTORS:
            items=[q for q in self.homes if self.sectors[q['id']]==sect]
            print(sect,len(items),dict(collections.Counter(q['kind'] for q in items)),
                  'архив',dict(collections.Counter(q['archive'] for q in items if q.get('archive'))))
        print({k:len(v) for k,v in self.plan.items()},'замечаний',len(issues))
        if issues and not DRAFT:raise ValueError('Проверьте обмеры')

def build():
    b = Builder()
    for k,data in SECTORS.items(): b.add_part(k,data)
    b.streets()
    b.ground()
    b.check()
    save(PLAN_PATH,b.plan)
    save(VIEWS_PATH,viewpoints())
    save(HERE/('walk-draft.json' if DRAFT else 'walk.json'),walks())
    return b

if __name__=='__main__':
    build()
