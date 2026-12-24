"""Огороды, подходы к дверям и ограждения Верхнечусовских Городков.

На ортофото уверенно видны кроны, группы грядок и ориентация квартала.
Границы частных участков, выходы из домов и материалы изгородей —
приближённые, с разрывами у входов и по фактическим полосам проездов.
"""
from __future__ import annotations

from collections import defaultdict
from math import dist, sqrt, hypot, cos, sin, floor
import heapq
from dataclasses import dataclass

from shapely import STRtree
from shapely.geometry import Polygon, Point, LineString, box
from shapely.geometry.polygon import orient
from shapely.ops import nearest_points, unary_union
from west_gorodki import (coord, delta, dot, local, outline, point, rect,
                          ring, side, unique, unit, uv, xz)
from west_gorodki_grounds import grounds
from west_gorodki_plantings import CROWNS, PLANTED


def pieces(g, kind=LineString):
    if g.is_empty:
        return
    if isinstance(g,kind):
        yield g
    elif hasattr(g,'geoms'):
        for item in g.geoms:
            yield from pieces(item,kind)


def poly(p):
    if isinstance(p,Polygon):
        return p
    return box(*p) if isinstance(p,tuple) and len(p)==4 else outline(p)


def as_line(points):
    p=unique(points)
    return LineString(p) if len(p)>=2 else LineString()


def nearest(line, u):
    return point(line.interpolate(line.project(Point(u))))


def sign(i):
    return 1 if i>=0 else -1


def axis(line, q):
    d=line.project(Point(q))
    return unit(point(line.interpolate(max(d-4,0))),point(line.interpolate(d+4)))


class Mask:
    def __init__(self, items):
        self.p=list(items)
        self.index=STRtree(self.p)

    def inside(self, g, margin=0):
        if margin:
            return len(self.index.query(g,'dwithin',margin))>0
        return len(self.index.query(g,'intersects'))>0

    def near(self, g, margin):
        return self.index.query(g,'dwithin',margin)

    def cut(self, g, pad=0):
        for i in self.index.query(g,'dwithin',pad) if pad else self.index.query(g,'intersects'):
            q=self.p[i]
            g=g.difference(q.buffer(pad,quad_segs=2) if pad else q)
            if g.is_empty:
                break
        return g


class YardMap:
    def __init__(self, plan, network, sites):
        self.plan=plan
        self.sites=sites
        self.network=network
        self.blocks=Mask(s.geom for s in sites)
        self.roads=Mask(network.mask)
        self.boundaries=[]
        self.gaps=[]
        self.paths=[]
        self.ground=[]
        self.open=[]
        self.trees=[]
        self.lamps=[]
        self.visits=defaultdict(list)
        self.rejected=[]

    def reserve(self,p):
        self.open.append(poly(p))

    def solid(self,p):
        self.plan.setdefault('solids',[]).append(coord(p))

    def grade(self,p,y,fade):
        self.plan.setdefault('grades',[]).append(dict(p=coord(p),y=y,fade=fade))

    def plot(self,kind,p):
        self.ground.append((kind,poly(p)))

    def path(self,w,style,p):
        self.paths.append((w,style,as_line(p)))

    def wall(self,kind,p,h,c):
        self.boundaries.append((kind,as_line(p),h,c))

    def gate(self,kind,p,h,c):
        self.gaps.append((kind,as_line(p),h,c))

    def tree(self,x,y,h,k=0,tint=None):
        self.trees.append((x,y,h,k,tint))

    def row(self,p,q,count,h,k):
        for i in range(count):
            t=(i+.5)/count
            self.tree(p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,
                      h*(1+.095*sin(i*1.39+h)),k)

    def lamp(self,x,y,h):
        self.lamps.append((x,y,h))


def approach(site, start, normal, street, terrain, broad, stagger):
    """Короткий маршрут от крыльца. Обходим углы сруба и соседние бани."""
    outer=local(start,(0,0),normal,0,2.25 if not broad else 1.68)
    width=1.26 if broad else .65
    source=LineString([start,outer])
    if any(site!=terrain.sites[i]for i in terrain.blocks.near(source,width)):
        outer=local(start,(0,0),normal,0,1.22)
        source=LineString([start,outer])
        if any(site!=terrain.sites[i]for i in terrain.blocks.near(source,.46)):
            return
    road=street.line
    target=nearest(road,outer)
    if dist(target,outer)>43:
        return
    if road.distance(Point(start))<=street.w*.5+.12:
        return LineString([start,nearest(road,start)])
    center=road.project(Point(outer))
    def offset(u):
        return point(road.interpolate(max(0.,center+u)))
    for j in (stagger,0.,3.,-3.,-6.,6.):
        q=offset(j)
        tail=LineString([outer,q])
        if not terrain.blocks.inside(tail,width):
            return as_line([start,outer,q])
    if broad:
        return
    # Из тесного двора ищем кратчайший обход через доступные углы
    # соседних построек с запасом для пешехода.
    lane=LineString([outer,target])
    around=terrain.blocks.near(lane,4.7)
    near=[terrain.sites[i].geom for i in around]
    for gap in (.79,.49):
        obstacles=Mask(g.buffer(gap-.075,join_style=2)for g in near)
        if obstacles.inside(Point(outer)):
            continue
        pts=[outer,target,offset(-4.75),offset(4.75),offset(-9.2),offset(9.2)]
        for g in near:
            for corner in ring(g.buffer(gap,join_style=2)):
                if lane.distance(Point(corner))<8 and not obstacles.inside(Point(corner)):
                    pts.append(corner)
        heap=[(0.,0,[start,outer])]
        done=set()
        while heap:
            cost,i,p=heapq.heappop(heap)
            if i in done:
                continue
            done.add(i)
            if 1<=i<=5:
                return as_line(p)
            for j,end in enumerate(pts):
                if j in done:
                    continue
                nxt=cost+dist(pts[i],end)+.6
                if nxt>1.95*lane.length+12:
                    continue
                if not obstacles.inside(LineString([pts[i],end])):
                    heapq.heappush(heap,(nxt,j,p+[end]))


def doorways(area):
    for s in area.sites:
        garage=s.kind=='garage'
        public=s.kind in ('shop','public','farm','industrial')
        if s.custom or not (s.home or garage or public):
            continue
        if s.xy[0]<130 and s.kind=='public':
            continue
        if public and s.xy in {(1366,1209),(1365,191),(1407,625),(1227,1259),(1413,1067)}:
            continue
        if garage and (s.geom.distance(s.road.line)>14.8 or s.road.surface=='p'):
            continue
        if public and s.geom.distance(s.road.line)>18:
            continue
        m,t,n,w=side(ring(s.geom),s.front)
        if garage and dot(n,unit(m,nearest(s.road.line,m)))<.48:
            continue
        count=s.params.get('entries',1)
        for j in range(count):
            start=local(m,t,n,w*((j+.5)/count-.5),0)
            jitter=0 if garage or s.kind=='block' else .21*((s.seed//7)%11-5)
            road=s.road
            broad=garage or s.kind in ('industrial','farm')
            path=approach(s,start,n,road,area,broad,jitter)
            if path is None and s.home:
                # Ряд у перекрёстка иногда выходит к поперечной улице.
                for i in area.network.index.query(Point(m),'dwithin',19):
                    alt=area.network.roads[i]
                    if alt==road:
                        continue
                    path=approach(s,start,n,alt,area,False,0)
                    if path is not None:
                        break
            if path is None or path.length<.43:
                if s.home:
                    area.rejected.append((s.xy,j))
                continue
            wpath=2.64 if broad else 1.66 if public else 1.17 if s.kind=='block' else .92+.06*(s.seed%5)
            surface='g' if garage and s.seed%3 else 'd' if broad else 'c' if public or s.seed%6==1 else 'd' if s.seed%5==1 else 'p'
            path=path.simplify(.067)
            area.visits[s].append((wpath,path))
            area.paths.append((wpath,surface,path))


def street_lot(s,homes):
    g=s.geom
    c=point(g.centroid)
    r=s.road
    q=nearest(r.line,c)
    t=axis(r.line,q)
    n=(-t[1],t[0])
    if dot(delta(c,q),n)<0:
        t=(-t[0],-t[1])
        n=(-n[0],-n[1])
    if dot(unit(q,c),n)<.78:
        n=unit(q,c)
        t=(n[1],-n[0])
    def params(shape):
        dx=[dot(t,delta(x,q))for x in ring(shape)]
        dy=[dot(n,delta(x,q))for x in ring(shape)]
        return min(dx),min(dy),max(dx),max(dy)
    u,v,a,b=params(g)
    # Вынесенные назад дворы на Трактовой шире обычной сетки улиц.
    shift=(1 if s.street in ('Трактовая улица','Братская улица') else 0)
    setback=max(r.w*.5+1.56,min(v-2.26,7.3+((s.seed//5)%9)*.56))
    left=min(u-3.75,-(12.28+(s.seed//19)%6+shift*3.41))
    right=max(a+3.75,12.66+(s.seed//821)%7+shift*3.41)
    back=max(b+15.06,54+(s.seed//2357)%14+shift*7)
    for i in homes.near(g,61):
        other=homes.p[i]
        if other is g:
            continue
        x0,y0,x1,y1=params(other)
        if y0>back+20 or y1<setback-2:
            continue
        if y0<=b+4.3 and y1>v-5:
            if x0>a:
                right=min(right,(x0+a)/2)
            elif x1<u:
                left=max(left,(x1+u)/2)
        elif y0>b and x0<right-1.5 and x1>left+1.5:
            back=min(back,(y0+b)/2)
    def P(x,y):
        return local(q,t,n,x,y)
    p=[P(left,setback),P(right,setback),P(right,back),P(left,back)]
    return Lot(s,p,Polygon(p),t,n)


@dataclass
class Lot:
    house: object
    p: list
    occupied: Polygon
    t: tuple
    n: tuple


def split(left,right):
    a,b=left.house.geom,right.house.geom
    common=left.occupied.intersection(right.occupied)
    if common.is_empty or common.area<.75:
        return
    # Общее направление забора берём от улицы, на углах кварталов —
    # от пары ближайших стен. Полуплоскость сохраняет оба дома.
    c1,c2=point(a.centroid),point(b.centroid)
    d=delta(c2,c1)
    options=[]
    for t in (left.t,left.n,right.t,right.n):
        axis=(t[0]*sign(dot(t,d)),t[1]*sign(dot(t,d)))
        u=max(dot(delta(x,c1),axis)for x in ring(a))
        v=min(dot(delta(x,c1),axis)for x in ring(b))
        if v-u>.33:
            options.append((v-u,axis,(u+v)/2))
    if not options:
        p,q=nearest_points(a,b)
        axis=unit(point(p),point(q))
        offset=dot(delta(point(p),c1),axis)+p.distance(q)/2
    else:
        _,axis,offset=max(options)
    t=axis[1],-axis[0]
    def P(x,y):
        return local(c1,t,axis,x,y)
    clip=Polygon([P(-130,offset),P(130,offset),P(130,170),P(-130,170)])
    left.occupied=left.occupied.difference(clip)
    right.occupied=right.occupied.intersection(clip)


def allotments(area):
    houses=[s for s in area.sites if s.home and not s.custom]
    homes=Mask(s.geom for s in houses)
    parcels=[street_lot(s,homes)for s in houses]
    index=Mask(l.occupied for l in parcels)
    for i,parcel in enumerate(parcels):
        for j in sorted(index.near(parcel.occupied,0)):
            if j>i:
                split(parcel,parcels[j])
    # Резервы проездов отсекают задние части соседних участков за улицей.
    mask=Mask(area.open+[r.line.buffer(r.w*.5+.83,join_style=2,quad_segs=2)
                         for r in area.network.roads])
    for l in parcels:
        q=mask.cut(l.occupied)
        parts=list(pieces(q,Polygon))
        if not parts:
            continue
        l.occupied=max(parts,key=lambda o:o.intersection(l.house.geom).area)
        if l.occupied.area<48:
            continue
        yield l


PICKET=('ae976f','b2af98','6c846a','92a693','957756','658a7c','a9b5ad','847868')
BOARDS=('8e6747','8c6953','876748','a88b64','a39884','8c725e','967d62','7d6757')
METAL=('77413b','506759','465f58','8c5c4e','626770','56636b','2e5267',
       '355e5a','984942','608284','5b6865','71736d','a4a39a')
MESH=('7b836e','646c63','708379','8b8673','847567','857c73')


def yield_lots(area):
    visits=[]
    for s,walks in area.visits.items():
        for w,p in walks:
            visits.append((p,s,w))
    crossings=Mask(x[0] for x in visits)
    parcels=list(allotments(area))
    borders=[]
    for lot in parcels:
        s=lot.house
        seed=s.seed
        solid=seed%13>=7 if s.kind!='house' else seed%7==0
        front='metal' if solid else 'wood' if seed%5>=3 else 'picket'
        palette={'picket':PICKET,'wood':BOARDS,'metal':METAL}[front]
        color='#'+palette[(seed//77)%len(palette)]
        height=round(dict(picket=.92,metal=1.48,wood=1.29)[front]+.045*((seed//12)%9),2)
        frontage=LineString(lot.p[:2])
        line=frontage.intersection(lot.occupied.buffer(.035,join_style=2))
        for part in pieces(line):
            if part.length<2.4:
                continue
            for i in crossings.index.query(part,'intersects'):
                walk,owner,w=visits[i]
                if owner is not s and owner.kind!='garage':
                    continue
                anchor=walk.intersection(part)
                if not isinstance(anchor,Point):
                    continue
                p=point(anchor)
                garage=owner.kind=='garage'
                radius=w/2+(.53 if garage else .414)
                if min(part.project(anchor),part.length-part.project(anchor))<radius+.17:
                    continue
                def end(k,v=0):
                    return local(p,lot.t,lot.n,k*radius,v)
                reach=min(1.78,2*radius)+.1
                strip=Polygon([end(-1),end(1),end(1,reach),end(-1,reach)])
                if area.blocks.inside(strip,.16) or area.roads.inside(strip,.17):
                    continue
                area.gate(front,[end(-1),end(1)],height,color)
            area.wall(front,part.coords,height,color)
        lines=lot.occupied.exterior.difference(frontage.buffer(.24,cap_style=3))
        rear=('mesh','wire','mesh','wood','wood','mesh','wire')[(seed//7)%7]
        paint='#'+(BOARDS[(seed//43)%len(BOARDS)] if rear=='wood'
                   else MESH[(seed//19)%len(MESH)])
        high=round((1.26 if rear=='wood' else .98 if rear=='wire' else 1.15)+
                   .035*((seed//123)%9),2)
        for l in pieces(lines):
            if l.length>4:
                borders.append((rear,l.simplify(.35),high,paint))
    area.boundaries.extend(borders)
    return parcels


def footways(area):
    # Видимая часть до кромки дороги. Полная ось остаётся в памяти
    # для разрывов заборов и проверки подходов.
    roads=Mask(r.line.buffer(max(.21,r.w/2-.16),quad_segs=2)
               for r in area.network.roads)
    for w,t,line in area.paths:
        line=roads.cut(line)
        line=area.blocks.cut(line,.046)
        for part in pieces(line):
            if part.length<.41:
                continue
            p=unique(part.simplify(.085).coords)
            if len(p)>1:
                area.plan['paths'].append([round(w,2),coord(p),t])


def outlines(area, civic):
    # Ширины открытых проходов от центров дорожек и дверей.
    gaps=Mask(g.buffer(.1,cap_style=3)for _,g,_,_ in area.gaps)
    obstacles=Mask([g.buffer(.64 if s.small else .92,join_style=2)
                    for g,s in zip(area.blocks.p,area.sites)]+
                   [g.buffer(.12,join_style=2)for g in area.roads.p]+
                   [p.buffer(w/2+.25,quad_segs=2,join_style=2)
                    for w,_,p in area.paths]+gaps.p)
    # Открытая створка не должна упираться в стену или другую ограду.
    for k,g,h,c in area.gaps:
        if area.blocks.inside(g,.16) or area.roads.inside(g,.03):
            continue
        area.plan['wickets'].append([k,coord(g.coords),h,c])
    candidates=[]
    for i,(k,line,h,c) in enumerate(area.boundaries):
        l=obstacles.cut(line)
        for part in pieces(l):
            if part.length<(1.4 if i<civic else 2.12):
                continue
            candidates.append((k,part,h,c))
    # Для двух дворов с общей межой оставляем одну ограду.
    # Точно примыкающие углы и Т-образные стыки сохраняются.
    buffers=Mask(p.buffer(1.04,cap_style=2,join_style=2)for _,p,_,_ in candidates)
    placed={}
    for i,(k,p,h,c) in enumerate(candidates):
        q=p
        for j in sorted(buffers.index.query(p,'intersects')):
            if j>=i or j not in placed:
                continue
            other=placed[j]
            cover=q.intersection(buffers.p[j])
            if cover.length<2.45:
                continue
            q=q.difference(other.buffer(1.04,cap_style=2,join_style=2))
        if q.is_empty:
            continue
        placed[i]=q
        for part in pieces(q):
            if part.length<(1.32 if k in ('mesh','picket') else 2.04):
                continue
            p=unique(part.coords)
            if len(p)>1:
                area.plan['fences'].append([k,coord(p),h,c])


def write_polygon(target, p, kind=None, simplify=.19, limit=5):
    for part in pieces(p, Polygon):
        if part.area<limit or not part.is_valid:
            continue
        part=part.simplify(simplify)
        if not isinstance(part,Polygon) or len(part.interiors):
            continue
        row=unique(coord(ring(orient(part,1))))
        if len(row)>=3 and Polygon(row).is_valid and dist(row[0],row[-1])>.11:
            target.append([kind,row] if kind else row)


def yards(area, lots):
    for g in area.open:
        write_polygon(area.plan['clear'],g)
    for k,g in area.ground:
        write_polygon(area.plan['plots'],g,k)
    # Чёткие пятна распаханной земли. Смешанные участки у крыльца
    # и площадки при ангарах отличаются от узких рядов посадок.
    residential=Mask(s.geom for s in area.sites if s.home)
    greenhouses=Mask(s.geom for s in area.sites if s.kind=='greenhouse')
    farm=Mask(s.geom for s in area.sites if s.kind in ('garage','industrial'))
    excluded=Mask([b.buffer(.39,join_style=2)for b in area.blocks.p]
                  +area.roads.p+area.open)
    grown=[]
    for line in PLANTED.splitlines():
        if not line:
            continue
        it=iter(map(float,line.split()))
        shape=outline(list(zip(it,it)))
        g=excluded.cut(shape).buffer(-.22,join_style=2)
        for p in pieces(g, Polygon):
            if p.area<16.5:
                continue
            key=abs(int(p.centroid.x*11+p.centroid.y*7))
            neigh=greenhouses.inside(p,6)
            if farm.inside(p,3) and not neigh:
                k='yard' if key%2 else 'soil'
            elif residential.inside(p,1.8) and p.area<87 and not neigh:
                k='yard'
            elif not neigh and area.roads.inside(p,6):
                k='garden' if p.area>86 else 'yard'
            else:
                k='beds' if neigh or key%4<2 else 'garden' if key%4==2 else 'soil'
            write_polygon(area.plan['plots'],p,k,.52,16.5)
            grown.append(p)
    # Небольшая вытоптанная площадка у входа. Соседние дома и улица
    # не меняют покрытие из-за более широких сени или крыльца.
    mask=Mask(grown+area.open)
    private=[]
    for l in lots:
        s=l.house
        if s not in area.visits:
            continue
        for w,p in area.visits[s]:
            d=min(p.length*.71,3.5+(s.seed%7)*.7)
            q=LineString([p.coords[0],p.interpolate(min(2,d)).coords[0],
                          p.interpolate(d).coords[0]])
            y=q.buffer(1.52+((s.seed//7)%9)*.17,join_style=3,cap_style=2)
            if mask.inside(y):
                continue
            y=excluded.cut(y).intersection(l.occupied)
            for part in pieces(y,Polygon):
                if part.area<9 or len(ring(part))>16:
                    continue
                write_polygon(area.plan['plots'],part,
                              'gravel' if s.seed%9==1 else 'yard',.31,9)
                private.append(part)
    return grown+private


class Points:
    def __init__(self):
        self.cells=defaultdict(list)

    def near(self, q, r):
        x,y=q
        i,j=floor(x/12),floor(y/12)
        k=1+int(r/12)
        return any(dist(p,q)<r for a in range(i-k,i+k+1)for b in range(j-k,j+k+1)
                   for p in self.cells.get((a,b),()))

    def add(self, q):
        self.cells[(floor(q[0]/12),floor(q[1]/12))].append(q)


def landscape(area, plots):
    # Две линии старой станции. Существующие посадки полосы отвода
    # воспроизводит собственный модуль железной дороги.
    rail=LineString([(1475.2,320.9),(1494.9,385.5),(1501.6,448.0),
                     (1501.8,784.2),(1507.7,839.8),(1529.5,929.2),
                     (1613.2,1135.9),(1626.1,1202.3),(1624.4,1300)])
    fence=Mask([LineString([uv(*q)for q in p])for k,p,*_ in
                area.plan['fences']+area.plan['wickets']])
    paths=Mask([q.buffer(w*.5+.23,quad_segs=2)for w,style,q in area.paths])
    visible=Mask(plots)
    poles=Points()
    crowns=Points()

    def light(x,y,h,spacing):
        q=Point(x,y)
        if (area.blocks.inside(q,1.42) or fence.inside(q,.54) or
            area.roads.inside(q,.18) or paths.inside(q,.22) or
            poles.near((x,y),spacing) or rail.distance(q)<9):
            return False
        area.plan['lamps'].append(xz(x,y)+[round(h,2)])
        poles.add((x,y))
        return True

    for x,y,h in area.lamps:
        light(x,y,h,3.5)
    # Ряд столбов выдерживает одну сторону на вытянутых участках.
    # У дверей и поворотов столб смещён к ближайшему свободному месту.
    for i,r in enumerate(area.network.roads):
        if not r.name or r.line.length<60 or r.surface=='p':
            continue
        main=r.name in ('улица Мира','улица Победы','улица Пушкина',
                         'улица Жданова','улица Революции','Трактовая улица')
        gap=42.25 if main else 51.4
        d=10.+i*7%27
        while d<r.line.length-5:
            home=point(r.line.interpolate(d))
            step=gap+4.31*sin(d*.039+i)
            d+=step
            if not area.blocks.inside(Point(home),30):
                continue
            for shift in (0,4.7,-4.7,8.6,-8.6):
                c=point(r.line.interpolate(max(0,d-step+shift)))
                t=axis(r.line,c)
                n=(-t[1],t[0])
                off=r.w*.5+1.26
                point_l=local(c,t,n,0,off*(1 if i%3 else -1))
                if light(*point_l,6.86+.37*sin(d*.85),22):
                    break

    for line in CROWNS.splitlines():
        if not line:
            continue
        u,v,h,k,t=map(int,line.split())
        area.tree(u,v,h*.1,k,t)
    for x,y,h,k,t in area.trees:
        p=Point(x,y)
        manual=t is None
        if manual:
            t=abs(round(239*x-831*y))%6
        if (area.blocks.inside(p,.79+h*.081) or area.roads.inside(p,.23)
            or paths.inside(p,.14) or fence.inside(p,.38)
            or poles.near((x,y),.96) or rail.distance(p)<11
            or crowns.near((x,y),1.53 if manual else 3.27)):
            continue
        if not manual and visible.inside(p,.15):
            continue
        if manual and h<1.39:
            k=6
        crowns.add((x,y))
        area.plan['trees'].append(xz(x,y)+[round(h,2),k,t])


def add_yards(plan,network,sites):
    area=YardMap(plan,network,sites)
    grounds(area)
    if 'solids' in plan:
        area.blocks=Mask(area.blocks.p+[Polygon([uv(*q)for q in ring])for ring in plan['solids']])
    first=len(area.boundaries)
    doorways(area)
    lots=yield_lots(area)
    footways(area)
    outlines(area,first)
    tilled=yards(area,lots)
    landscape(area,tilled)
    if area.rejected:
        print('Не хватает места у входов',area.rejected)
    return area
