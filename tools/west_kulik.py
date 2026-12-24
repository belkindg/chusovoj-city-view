"""Generate the five western settlements from the field notes and sw.osm.

Run python -X utf8 tools/west_kulik.py with the Overpass extract in
.build/dec24-west/data/sw.osm. Only plan, views and local review files change.
All distances in metres in the city projection. No imagery needed at runtime.
"""
from collections import Counter
from math import radians, cos, sin, hypot, dist
from pathlib import Path
import json
import xml.etree.ElementTree as ET

from shapely.geometry import Polygon, LineString, Point
from shapely.ops import substring, unary_union
from shapely.strtree import STRtree

from west_kulik_trace import TRACE

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / 'src'
WORK = ROOT / '.build/dec24-west/review/south/kulik'
OSM = WORK.parents[2] / 'data/sw.osm'
SAFE = ('house', 'cottage')
FIELDS = 'buildings fences wickets plots paths roads trees lamps clear'.split()
# The roof is observed. Wood finish, trim and eaves away from photos are estimates.
ROOF = {'tin':'#a2a7a5', 'grey':'#858580', 'ash':'#77746d', 'old':'#756453',
        'rust':'#945d4c', 'red':'#b24634', 'wine':'#773b3d', 'brown':'#64463e',
        'dark':'#484c50', 'pine':'#3c6657', 'leaf':'#508470', 'blue':'#426c8f',
        'slate':'#697980', 'sky':'#87a6b1', 'white':'#d4d5cc', 'ochre':'#c07f50'}
PAINT = {
    'house':['#85644d','#926f53','#ae855e','#9e795a','#a8805f','#876e56','#89644f'],
    'cottage':['#c3b294','#dad0ad','#a4bcaa','#d6c49e','#b7c2c6','#c89d73','#d7bf95'],
    'garage':['#8b8c7c','#928572','#848887','#7d7970','#799194'],
    'other':['#8b7257','#816b50','#917660','#887966','#7e6650','#7d7161','#857060'],
}
TRIM = ['#d7d6c8','#e7e3d3','#87b7ba','#9fbdb4','#ddc69a','#d5e0e4','#b4cab3']
WIDTH = {'track':2.8, 'path':1.05, 'footway':1.3, 'service':3.6, 'residential':4.4, 'unclassified':4.8}


def write(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':'))+'\n', encoding='utf8')


def dataset():
    data = ET.parse(OSM).getroot()
    nodes = {n.get('id'): ((float(n.get('lon'))-57.808)*58666, (58.29225-float(n.get('lat')))*111387)
             for n in data.iterfind('node')}
    ways = {}
    for n in data.iterfind('way'):
        tags = {t.get('k'):t.get('v') for t in n.iterfind('tag')}
        if 'highway' not in tags and 'building' not in tags:
            continue
        p = [nodes[q.get('ref')] for q in n.iterfind('nd') if q.get('ref') in nodes]
        if len(p)>=2:
            ways[int(n.get('id'))] = (tags, p)
    return ways


def corners(x, z, w, d, angle):
    a = radians(angle)
    u, v = .5*cos(a), .5*sin(a)
    return [(x+i*w*u-j*d*v,z+i*w*v+j*d*u) for i,j in ((-1,-1),(1,-1),(1,1),(-1,1))]


def pieces(geom, kind):
    if geom.is_empty:
        return
    if geom.geom_type == kind:
        yield geom
    elif hasattr(geom,'geoms'):
        for part in geom.geoms:
            yield from pieces(part,kind)


def midpoint(a,b):
    return ((a[0]+b[0])*.5,(a[1]+b[1])*.5)


class Survey:
    def __init__(self,key,trace,ways):
        self.key,self.tr,self.ways = key,trace,ways
        self.ox,self.oz = trace['origin']
        self.plan = {k:[] for k in FIELDS}
        self.adjust = {}
        self.lanes = []
        self.shapes = []
        self.links = []
        self.paths = []
        self.issues = []
        self.views = []
        self.walk = {}

    def world(self, points):
        return [[round(float(x)+self.ox,2),round(float(z)+self.oz,2)] for x,z in points]

    def local(self, points):
        return [(round(x-self.ox,2),round(z-self.oz,2)) for x,z in points]

    def streets(self):
        for key,override in self.tr.get('existing',{}).items():
            tags,way = self.ways[key]
            width,surf,*edits = override
            line = self.local(way)
            row = [tags.get('name',''),width,surf]
            if edits:
                a,b,points = edits[0]
                line[a:b] = points
                row.append(self.world(line))
            self.adjust[str(key)] = row
            self.lanes.append((LineString(line),width))
        for w,surf,p in self.tr.get('roads',[]):
            self.lanes.append((LineString(p),w))
            self.plan['roads'].append(['',w,surf,self.world(p)])
        for w,surf,p in self.tr.get('paths',[]):
            self.paths.append((w,LineString(p),surf))
        self.links = [g for g,w in self.lanes]+[g for w,g,s in self.paths]
        self.road = unary_union([line.buffer(w*.5+.28) for line,w in self.lanes])

    def buildings(self):
        for form,rows in self.tr.get('houses',{}).items():
            for x,z,w,d,angle,hue,*data in rows:
                options = dict(data[0]) if data else {}
                k = int(abs(x*31+z*47+w*37+d*43))
                identifier = self.key+str(round(10*x))+'z'+str(round(10*z))
                kind = {'mansard':'cottage','hipped':'house'}.get(form,form)
                shape = form if form in ('mansard','hipped') else (
                    'shed' if form in ('garage','shed','ruin') else 'gable')
                item = dict(kind=kind,id='kulik'+identifier,shape=shape,roof=ROOF.get(hue,hue))
                if self.tr.get('name'):
                    item['village'] = self.tr['name']
                if kind!='greenhouse':
                    colors = PAINT.get(kind,PAINT['other'])
                    item['wall'] = colors[k%len(colors)]
                if kind in SAFE:
                    trim = TRIM[(k//3)%len(TRIM)]
                    rise = round(max(1.34,min(3.96,min(w,d)*(.39 if form=='mansard' else .30))),2)
                    item.update(trim=trim,finish='log' if kind=='house' else 'boards',
                                ridge=int(d>w),rise=rise)
                if 'id' in options:
                    options['id'] = str(options['id'])
                item.update(options)
                p=corners(x,z,w,d,angle)
                item['p']=self.world(p)
                self.plan['buildings'].append(item)
                self.shapes.append(Polygon(p))
        self.index = STRtree(self.shapes)
        for i,poly in enumerate(self.shapes):
            obj=self.plan['buildings'][i]
            if poly.intersects(self.road):
                self.issues.append(('road',obj['id'],round(poly.intersection(self.road).area,1)))
            for j in self.index.query(poly,predicate='intersects'):
                if i>j and self.shapes[j].intersection(poly).area>.02:
                    self.issues.append(('overlap',obj['id'],self.plan['buildings'][j]['id'],
                                        round(self.shapes[j].intersection(poly).area,1)))
        self.walls=unary_union([poly.buffer(.27,quad_segs=1) for poly in self.shapes])

    def entrances(self):
        # An entrance path ends at the nearest accessible side. Alternative
        # sides are considered if a shed, extension or neighbour blocks it.
        for owner,(item,poly) in enumerate(zip(self.plan['buildings'],self.shapes)):
            if item['kind'] not in SAFE and item['kind']!='garage' or not self.links:
                continue
            pts=list(poly.exterior.coords)
            targets=sorted(self.links,key=poly.distance)
            options=[]
            for side,(a,b) in enumerate(zip(pts,pts[1:])):
                x,z=midpoint(a,b)
                size=dist(a,b)
                u,v=(b[1]-a[1])/size,(a[0]-b[0])/size
                q=Point(x,z)
                for line in targets[:6]:
                    r = line.interpolate(line.project(q))
                    dx,dz=r.x-x,r.y-z
                    reach=hypot(dx,dz)
                    if reach<.02 or reach>67:
                        continue
                    alignment=(u*dx+v*dz)/reach
                    if alignment<.02 or (item.get('front',side)!=side):
                        continue
                    start=(x+u*.08,z+v*.08)
                    if alignment<.81 and reach>3.6:
                        path = LineString([start,(x+u*1.92,z+v*1.92),r.coords[0]])
                    else:
                        path = LineString([start,r.coords[0]])
                    ns=self.index.query(path.buffer(.62),predicate='intersects')
                    if any(n!=owner for n in ns):
                        continue
                    options.append((reach+5*(1-alignment),side,path))
            if not options:
                if item['kind'] in SAFE:
                    self.issues.append(('no access',item['id']))
                continue
            _,side,way = min(options,key=lambda a:a[0])
            item.setdefault('front',side)
            if item['kind'] in SAFE:
                item.setdefault('streetSide',side)
            if way.length>.78:
                drive=item['kind']=='garage'
                self.paths.append((2.48 if drive else 1.06,way,'d' if drive else 'p'))
        for w,line,s in self.paths:
            for g in pieces(line.difference(self.walls),'LineString'):
                if g.length>.68:
                    self.plan['paths'].append([w,self.world(g.coords),s])

    def fence_runs(self):
        # Old parcel outlines share posts. Stop short overshoots at the
        # adjoining fence, and give both sides a corner at a four-way join.
        rows=[(kind,LineString(p)) for kind,runs in self.tr.get('fences',{}).items()
              for p in runs]
        tree=STRtree([g for _,g in rows])
        for kind,line in rows:
            junctions=[]
            for j in tree.query(line,predicate='crosses'):
                hit=rows[j][1].intersection(line)
                junctions.extend(line.project(q) for q in pieces(hit,'Point'))
            points=[]
            markers=[0,*sorted(set(junctions)),line.length]
            for a,b in zip(markers,markers[1:]):
                if b-a<.025 or (a==0 or b==line.length) and b-a<2.4:
                    continue
                part=list(substring(line,a,b).coords)
                points.extend(part[1:] if points else part)
            if len(points)>1:
                yield kind,LineString(points)

    def grounds(self):
        for kind,rows in self.tr.get('plots',{}).items():
            for outline in rows:
                p = corners(*outline) if isinstance(outline[0],(int,float)) else outline
                poly=Polygon(p)
                assert poly.is_valid and poly.area>1,(self.key,'plot',p)
                self.plan['plots'].append([kind,self.world(p)])
        for p in self.tr.get('clear',[]):
            assert Polygon(p).is_valid,(self.key,'clear',p)
            self.plan['clear'].append(self.world(p))
        for x,z,*h in self.tr.get('lamps',[]):
            self.plan['lamps'].append(self.world([(x,z)])[0]+h)
        tubes = [line.buffer(.34+w*.52,quad_segs=2) for w,line,_ in self.paths]
        gates = unary_union(tubes)
        nofence = unary_union([self.walls,self.road])
        for family,line in self.fence_runs():
            for run in pieces(line.difference(nofence),'LineString'):
                for part in pieces(run.difference(gates),'LineString'):
                    if part.length>1.1:
                        self.plan['fences'].append([family,self.world(part.coords)])
                if family not in ('wire','hedge'):
                    for part in pieces(run.intersection(gates),'LineString'):
                        if 1.05<part.length<5.55:
                            self.plan['wickets'].append([family,self.world(part.coords)])
        exclude=unary_union([self.road.buffer(1),self.walls.buffer(1.43),gates.buffer(.68)])
        for row in self.tr.get('trees',[]):
            x,z,h,*extra=row
            kind=extra[0] if extra else (1 if h>=10 else 0)
            if exclude.covers(Point(x,z)):
                continue
            self.plan['trees'].append(self.world([(x,z)])[0]+[h,kind,abs(round(x*17+z*3))%6])
        for tag,title,subtitle,aliases,pose,source,caption in self.tr.get('views',[]):
            eye=self.world([pose[:2]])[0]+list(pose[2:])
            self.views.append(dict(tag='kulik'+tag,title=title,subtitle=subtitle,
                                   aliases=aliases,pose=eye,source=source,caption=caption))
        for tag,points in self.tr.get('walk',{}).items():
            self.walk['kulik'+tag]=self.world(points)

    def compile(self):
        self.streets()
        self.buildings()
        self.entrances()
        self.grounds()


def main():
    ways=dataset()
    plan={k:[] for k in FIELDS}
    views,walk,roads,segments,issues=[],{},{},{},{}
    for key,tr in TRACE.items():
        town=Survey(key,tr,ways)
        town.compile()
        for field in FIELDS:
            plan[field]+=town.plan[field]
        views.extend(town.views)
        walk.update(town.walk)
        roads.update(town.adjust)
        for identifier,splits in tr.get('segments',{}).items():
            # Vary the width where the old upper track and newer road fork.
            sid=str(identifier)
            name,width,surf,p=town.adjust[sid]
            k=0
            segments[sid]=[]
            for local,wide in splits:
                end=p.index(town.world([local])[0])
                assert end>k
                segments[sid].append([name,width,surf,p[k:end+1]])
                k,width=end,wide
            segments[sid].append([name,width,surf,p[k:]])
        issues[key]=town.issues
        print(key,Counter(b['kind'] for b in town.plan['buildings']),len(town.issues))
    assert len({b['id'] for b in plan['buildings']})==len(plan['buildings'])
    write(SRC/'west_kulik_plan.json',plan)
    write(SRC/'west_kulik_views.json',views)
    write(WORK/'walk.json',walk)
    write(WORK/'roads.json',roads)
    write(WORK/'segments.json',segments)
    write(WORK/'review.json',issues)
    print({k:len(v) for k,v in plan.items()})
    print('Archive',Counter(b['archive'] for b in plan['buildings'] if 'archive' in b))


if __name__=='__main__':
    main()
