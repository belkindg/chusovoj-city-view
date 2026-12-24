"""Compile the hand survey of Kryazh for the offline and desktop viewers.

    python -B tools/west_kryazh.py

Requires Shapely 2. An optional --before path to an earlier packaged
Чусовой.html refreshes the list of individual trees that need removing.
The normal build uses the committed coordinates, with no network requests.
"""
import argparse
import base64
import json
import math
import random
import struct
from pathlib import Path

from shapely.geometry import Polygon, LineString, Point
from shapely import STRtree, union_all
from west_kryazh_survey import (ROADS, HOMES, SOUTH, HIGHWAY, SECONDARY,
        SHOP, VESTIBULE, STOP, WORKS, BEDS, DRIVES, FENCES, POLES, LOGS, SLABS, PADS, FIELDS, HERBS, TREES, BELTS)

YARD_ACCESS = {k:pts for k,_,pts in DRIVES}

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / 'src'
def save(fn, data):
    text = json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n'
    fn.write_text(text, encoding='utf8', newline='\n')

def point(x, z):
    return [round(float(x), 2), round(float(z), 2)]

def ring(x, z, w, d, heading):
    a = math.radians(heading)
    u, v = math.cos(a), math.sin(a)
    return [point(x+i*u-j*v,z+i*v+j*u) for i,j in
            ((-w/2,-d/2),(w/2,-d/2),(w/2,d/2),(-w/2,d/2))]

def portions(geometry, minimum=.6):
    if geometry.is_empty:
        return
    if hasattr(geometry,'geoms'):
        for part in geometry.geoms:
            yield from portions(part,minimum)
    elif geometry.geom_type=='LineString' and geometry.length>minimum:
        yield [point(x,z) for x,z in geometry.coords]

def road_areas(allowance=0):
    return [LineString(p).buffer(w/2+allowance, join_style=2)
            for name,w,t,p in ROADS + [('',5,'',SOUTH),('',7,'',HIGHWAY)]]

def footprints():
    return [(tag,ring(x,z,w,d,heading)) for tag,_,x,z,w,d,heading,*_ in HOMES]

def check(obstacles, roads, check_spacing=True):
    walls=[Polygon(p) for tag,p in obstacles]
    ix=STRtree(walls)
    errors=[]
    for i,(tag,p) in enumerate(obstacles):
        g=walls[i]
        for k in ix.query(g.buffer(.38)):
            if k>=i: continue
            d=g.distance(walls[k])
            if tag=='тамбур' and obstacles[k][0]=='магазин':
                continue
            if d<.38 and (check_spacing or d<.01) and not (
                    tag.startswith('цех') and obstacles[k][0].startswith('цех') and d>0):
                errors.append(f'{tag} — {obstacles[k][0]}: {d:.2f} m, overlap {g.intersection(walls[k]).area:.2f} m²')
        for j,r in enumerate(roads):
            if g.distance(r)<.38:
                errors.append(f'{tag} — road {j}: {g.distance(r):.2f} m, overlap {g.intersection(r).area:.2f} m²')
    if errors:
        raise ValueError('\n'.join(errors))

def frame(a, b):
    length=math.dist(a,b)
    tx,tz=(b[0]-a[0])/length,(b[1]-a[1])/length
    return length,lambda u,d: point(a[0]+tx*u+tz*d,a[1]+tz*u-tx*d)

# Keep porches on the courtyard side. The path goes from the first tread
# around the front corner to the edge of the photographed street, through
# its own break in the fencing, instead of cutting straight through a shed.
def approach(i, p, road, preferred, walls, ix):
    _,width,_,line=road
    axis=LineString(line)
    sides=list(dict.fromkeys((preferred,1,3,0)))
    for side in sides:
        length,pos=frame(p[side],p[(side+1)%4])
        order={'Ц16':(.504,.459),'Ц22':(.876,.835),'Ц6':(.812,.77,.65),'Ц21':(.21,.46),'Ц23':(.115,.25),
               'Л2':(.875,.93)}.get(HOMES[i][0],(.26,.43,.67,.81))
        for fraction in order:
            center=round(min(length-1.43,max(1.43,fraction*length)),2)
            if side==3:
                center=round(length-center,2)
            for cap in (2.15,1.72):
                start=pos(center,cap+.2)
                corner=pos(.15 if side==1 else length-.15,cap+.2) if side else start
                gate=axis.interpolate(axis.project(Point(corner)))
                gap=gate.distance(Point(corner))
                if gap<width/2+.7:
                    continue
                end=point(*(v+(w-v)*(width/2-.12)/gap for v,w in zip(gate.coords[0],corner)))
                path=[start,corner,end] if side else [start,end]
                if HOMES[i][0]=='Ц22' and side==0:
                    # К калитке вдоль красного гаража, затем на колею у въезда.
                    path=[start,[-8245.8,1231.2],[-8241.73,1229.6],[-8235.74,1228.18],end]
                if HOMES[i][0]=='К10':
                    # The roof stands 60 m back. The footpath joins the curved
                    # wheel tracks instead of cutting diagonally across the field.
                    path=path[:-1]+[point(*a)for a in YARD_ACCESS['К10']]
                deck=Polygon([pos(center+u,d) for u,d in
                              ((-.94,-.04),(.94,-.04),(.94,cap),(-.94,cap))])
                walk=LineString([pos(center,.34),*path]).buffer(.74)
                area=deck.union(walk)
                if deck.distance(axis)<width/2+.53:
                    continue
                if any(k!=i and walls[k].intersects(area) for k in ix.query(area)):
                    continue
                if walk.distance(walls[i])<.01 and LineString(path).distance(walls[i])<.98:
                    continue
                # Земляная дорожка заходит под нижнюю ступеньку даже
                # там, где из-за малого перепада крыльцо очень короткое.
                return [side,center,cap],[pos(center,.614),*path],area
    raise ValueError(f'No street approach for {HOMES[i][0]}')

def village():
    main=footprints()
    other=[(kind,roof,ring(x,z,w,d,h)) for kind,x,z,w,d,h,roof in SECONDARY]
    shop,vest,stop=[ring(*r) for r in (SHOP,VESTIBULE,STOP)]
    works=[ring(*r)for r in WORKS]
    obstacles=main+[(f'двор {k}',p)for k,(_,_,p)in enumerate(other)]
    obstacles.extend([('магазин',shop),('тамбур',vest)])
    obstacles.extend((f'цех {i}',p)for i,p in enumerate(works))
    obstacles.append(('павильон',stop))
    carriageways=road_areas()
    check(obstacles,carriageways)
    walls=[Polygon(p) for tag,p in obstacles]
    ix=STRtree(walls)
    doors=[]
    homes=[]
    paths=[]
    for i,((tag,p),(_,street,_,_,_,_,_,finish,roof,ridge,windows,side)) in enumerate(zip(main,HOMES)):
        entry,path,area=approach(i,p,ROADS[street],side,walls,ix)
        doors.append(area)
        paths.append((1.14,path))
        homes.append([tag,finish,roof,ridge,windows,p,entry])
    # Houses and immediately adjoining sheds share one pad. Independent
    # terrain samples on the bank otherwise cut a step right across the wall.
    nearest=STRtree(walls[:len(main)])
    links=[]
    for n,p in enumerate(walls[len(main):len(main)+len(other)]):
        i=int(nearest.nearest(p))
        if p.distance(walls[i])<1.34:
            links.append([n,i])
    return {'homes':homes,'other':other,'links':links,'works':works,'shop':shop,'vest':vest,
            'stop':stop,'roads':ROADS,'south':SOUTH,'paths':paths},walls,doors,carriageways


# Fences are reduced to straight spans. Wooden stakes continue through
# the side yards but never cross a doorway, road edge or an access rut.
def outdoors():
    out,walls,doors,carriageways=village()
    _,to_shop=frame(*out['vest'][:2])
    shop_access=[to_shop(1.24,.05),to_shop(1.24,1.55),[-8312.15,930.86]]
    _,to_stop=frame(*out['stop'][:2])
    stop_access=[to_stop(2.18,-.12),to_stop(2.18,2.72)]
    drives=[(2.18,shop_access),(3.41,stop_access)]
    ix=STRtree(walls)
    for n,(kind,roof,p) in enumerate(out['other']):
        if kind not in ('G','barn3','round','rust','garage22'):
            continue
        L,xy=frame(*p[:2])
        a=xy(L*.5,.16)
        start=Point(a)
        name,w,t,road=min(ROADS[:7],key=lambda r:LineString(r[-1]).distance(start))
        axis=LineString(road)
        b=axis.interpolate(axis.project(start))
        length=b.distance(start)
        if length<3.1 or length>33 or b.distance(Point(xy(L*.5,2)))>=length-1.14:
            continue
        end=point(*(v+(u-v)*(w*.5-.15)/length for u,v in zip(a,b.coords[0])))
        width=min(3.3,L-.24)
        path=LineString([a,end])
        wide=path.buffer(width/2,cap_style=2)
        if any(i!=n+len(HOMES) and walls[i].intersects(wide)for i in ix.query(wide)):
            continue
        drives.append((width,[a,end]))
    # Entries traced in the aerial view, including barn gates with no
    # separate garage and the track to the pair of long back yards at №23.
    for tag,w,path in DRIVES:
        ribbon=LineString(path).buffer(w/2,cap_style=2)
        if any(ribbon.intersects(walls[i]) for i in ix.query(ribbon)):
            raise ValueError(f'Drive through building: {tag}')
        if min(Point(path[-1]).distance(r)for r in carriageways)>.12:
            raise ValueError(f'Disconnected drive: {tag}')
        drives.append((w,path))
    vehicle_entries=list(zip(drives,[None]*(len(drives)-len(DRIVES))+list(YARD_ACCESS)))
    drives.extend([
        (1.08,[[-7798.09,2133.22],[-7797.18,2137.23],[-7788,2144.2]]),
        (1.02,[[-7745.79,2124.91],[-7741.3,2127.2]]),
        (1.13,[[-7713.32,2122.32],[-7713.9,2124.77],[-7717.7,2125.4]])
    ])
    out['paths'].extend(drives)
    out['pads']=PADS
    out['fields']=FIELDS
    out['poles']=POLES
    out['logs']=LOGS
    # The forecourt has an open gateway. Fence panels follow the slope
    # rather than a single flat datum extending out over the lower edge.
    out['perimeter']=[[-8016.35,826.98],[-8039.7,826.61],[-8042.8,907.5],
                      [-7989.42,909.58],[-7986.55,827.8],[-8007.61,827.16]]
    out['compound']=[[-7991.2,834.9],[-7988.8,834.95],[-7989.05,841.83],[-7991.49,841.78]]
    access=[LineString(path).buffer(w/2+.29)for w,path in drives]
    out['slabs']=ring(*SLABS)
    woodpiles=[Polygon(ring(*r[:-1])) for r in LOGS]+[Polygon(out['slabs'])]
    fixed=walls+doors+access+woodpiles
    road_clear=road_areas(.7)
    for n,q in enumerate(woodpiles):
        if any(q.intersects(p)for p in walls+doors+carriageways):
            raise ValueError(f'Woodpile in entrance {n}')
    avoid=union_all([p.buffer(.18) for p in fixed]+road_clear)
    fence=[]
    for kind,line in FENCES:
        for a,b in zip(line,line[1:]):
            for path in portions(LineString([a,b]).difference(avoid),1.25):
                fence.append([kind,path[0],path[-1]])
    # Reserve hinged portals beside the footpaths using the unoccupied
    # part of the same street frontage (not across a porch approach).
    gates=[]
    gateEdges=STRtree([LineString(edge[1:]) for edge in fence])
    for tag,(_,path) in zip([r[0]for r in HOMES],out['paths']):
        a,b=path[-2:]
        L=math.dist(a,b)
        if L<4.2 or tag in ('Ц7','Ц9') or tag in YARD_ACCESS: continue
        v=LineString([a,b])
        nearby=sorted(i for i in gateEdges.query(v.buffer(2.75)) if fence[i][0] in ('P','D','M'))
        for i in nearby:
            kind,p,q=fence[i]
            if v.distance(Point(q))<v.distance(Point(p)):
                p,q=q,p
            width=math.dist(p,q)
            if width<6.4 or v.distance(Point(p))>1.71 or math.dist(p,b)>7.7:
                continue
            _,along=frame(p,q)
            ab=along(3.34,0)
            gates.append([tag,p,ab])
            fence[i]=[kind,ab,q]
            break
    # Fold each leaf back against its own fence. Keep the full opening
    # traversable. Only spans long enough to park a leaf carry one.
    open_gates=[]
    edges=STRtree([LineString(edge[1:])for edge in fence])
    for (w,path),tag in vehicle_entries:
        s=LineString(path)
        for i in sorted(edges.query(s.buffer(w/2+.57))):
            kind,a,b=fence[i]
            if kind not in ('P','D','M','C','S','H','T') or math.dist(a,b)<1.86:
                continue
            if s.distance(Point(b))<s.distance(Point(a)):
                a,b=b,a
            d=s.distance(Point(a))
            if abs(d-(w/2+.47))>.056 or s.distance(Point(b))-d<1.18:
                continue
            _,along=frame(a,b)
            open_gates.append([tag,a,along(min(1.71,w/2+.18),0)])
    out['open']=open_gates
    out['gates']=gates
    out['fences']=fence
    # Keep long and short garden strips separate from greenhouse shells.
    avoid=union_all([avoid]+[LineString([a,b]).buffer(.16)for _,a,b in fence+gates])
    beds=[]
    for x,z,w,d,theta in BEDS:
        for f in (1,.85,.68,.51,.39):
            p=ring(x,z,w*f,d*f,theta)
            if not avoid.intersects(Polygon(p)):
                beds.append(p)
                break
    out['beds']=beds
    rough=union_all([avoid]+[Polygon(p).buffer(.23)for _,p in PADS])
    out['grass']=[part for row in HERBS for part in portions(LineString(row).difference(rough),1.3)]
    return out,fixed,carriageways


def source_trees(path):
    # Do not unpack the rest of the city for a roughly 2 km local survey.
    html=path.read_bytes()
    a=html.index(b'"treeCells":')+len(b'"treeCells":')
    b=html.index(b']],"',a)+2
    for x,z,s in json.loads(html[a:b]):
        if not (-9600<x<-6620 and 270<z<2670):
            continue
        if s[0] not in ':^':
            for t in json.loads(s):
                yield t[:5]
            continue
        for i,j,h,k in struct.iter_unpack('<hhBB',base64.b64decode(s[1:])):
            dx,dz=(i/100,j/100) if s[0]==':' else ((i&255)-84,((i>>8)&255)-84)
            yield [*point(x+dx,z+dz),round(h*.1,1),k>>3,k&7]

def planting(path,out,fixed,roads):
    # Tree radii follow the native renderer. Preserve existing groups,
    # including low bushes and the riparian grove below the embankment.
    rng=random.Random(55085)
    occupied={}
    def radius(h,k):
        return h*(.30,.22,.205,.22,.135,.274,.446,.323)[k]
    def cell(x,z):
        return (int(x//7),int(z//7))
    def mark(x,z,r):
        occupied.setdefault(cell(x,z),[]).append((x,z,r))
    fences=[LineString(r[1:])for r in out['gates']+out['fences']]
    fixed=fixed+[Polygon(p)for p in out['beds']]+[Polygon(p)for _,p in PADS]
    fixed+=[Polygon(out['perimeter']),Polygon(out['compound'])]
    fixed+=[Point(p).buffer(.36) for line in POLES for p in line]
    fixed+=[LineString([(-7839.2,2226.1),(-7817.3,2201.7),(-7785.2,2178.8),(-7650.2,2181)]).buffer(2.55)]
    fixed+=[LineString([(-7620.5,1869.8),(-7760.9,1945.7),(-7846.4,2028.2),(-7923.2,2089.7)]).buffer(2.55)]
    fixed+=[LineString([(-8005.9,794.8),(-7875.6,792.6),(-7800,770.2)]).buffer(1.54)]
    fixed+=[Point(x,z).buffer(r)for x,z,r in
        [(-8306,916,3.3),(-8307,939,4.4),(-8294.56,941.67,.92),(-8329,808,4.8),(-8331.3,796.8,.75),(-8381.8,816.8,1.5),(-8032,2026,2.8)]]
    # The first two fields immediately after the last house are open
    # on both sides in May 2019 and on the overhead survey. Retain
    # the narrow belt along the field road and the lower wooded banks.
    fixed+=[Polygon([(-8294,1292),(-8235,1284),(-8223,1391),(-8289,1402)]),
            Polygon([(-8220,1284),(-8150,1277),(-8110,1396),(-8195,1421)])]
    walls=STRtree(fixed)
    streets=STRtree(roads)
    pickets=STRtree(fences)
    def hits(tree,p,r):
        return len(tree.query(p,predicate='dwithin',distance=r))>0
    def blocked(p,r):
        return hits(streets,p,r+.23) or hits(walls,p,r*.93+.15) or hits(pickets,p,.29)
    cut=[]
    for x,z,h,k,tint in source_trees(path):
        r=radius(h,k)
        if -9270<x<-6880 and 590<z<2399 and blocked(Point(x,z),r):
            cut.append(point(x,z))
        else:
            mark(x,z,r)
    put=[]
    def plant(x,z,h,k):
        r=radius(h,k)
        a,b=cell(x,z)
        for i in range(a-1,a+2):
            for j in range(b-1,b+2):
                for u,v,s in occupied.get((i,j),()):
                    if (u-x)**2+(v-z)**2 < ((s+r)*.78)**2:
                        return
        if blocked(Point(x,z),r):
            return
        mark(x,z,r)
        put.append([*point(x,z),round(h,1),k,rng.randrange(5)])
    for row in TREES:
        plant(*row)
    for width,spacing,kinds,height,line in BELTS:
        path=LineString(line)
        for i in range(round(path.length/spacing)):
            offset=width*rng.uniform(-.5,.5)
            dist=min(path.length,(i+.24+rng.random()*.52)*spacing)
            a=path.interpolate(max(0,dist-.31))
            b=path.interpolate(min(path.length,dist+.31))
            L,pos=frame(a.coords[0],b.coords[0])
            k=rng.choice(kinds)
            h=rng.uniform(1.16,2.89)if k==6 else rng.uniform(.61,1.17)*height
            plant(*pos(L*.5,offset),h,k)
    return {'cut':cut,'put':put}

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--before',type=Path,help='Чусовой.html до правок Кряжа')
    options=parser.parse_args()
    out,fixed,roads=outdoors()
    if options.before:
        grove=planting(options.before,out,fixed,roads)
        save(SRC/'west_kryazh_trees.json',grove)
        print('Trees:',len(grove['cut']),'removed,',len(grove['put']),'planted')
    save(SRC/'west_kryazh_plan.json',out)
    print(', '.join(f'{len(out[k])} {k}' for k in ('homes','other','roads','fences','beds','gates','paths')))

if __name__=='__main__':
    main()
