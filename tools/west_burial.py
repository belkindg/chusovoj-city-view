"""Cemeteries west of Chusovoy. Generate src/west_burial_{plan,views}.json.

Run after west_roads, west_nikif and the settlement plans, before west_surface.
Coordinates in the Chusovoy grid (east, south), in metres. No downloaded tiles
or photographs are included. Boundaries and clear strips are survey features;
individual family plots, secondary footpaths, gates and species are indicative.
Use --out DIR to preview the data independently of the main map.
"""
from pathlib import Path
from math import cos, sin, radians, ceil, hypot
import argparse
import json
import random

from shapely.geometry import Polygon, Point, LineString, box
from shapely.ops import unary_union
from shapely.prepared import prep

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / 'src'

# The municipal list differentiates the burial grounds by settlement.
# https://souztv.online/news/2024-04/vnimanie-obrabotka-ot-kleschey
# Field edges / small paths compared in Google, Yandex and Esri Wayback.
# Municipal records give neither coordinates of burials nor denominations
# of sections. In Komarikhinsky use plain markers on both woodland sites.
OSM = 'https://www.openstreetmap.org/way/'
GOR = 'https://yandex.ru/maps/?ll=57.098373%2C58.179975&z=17&l=map'
KOM = 'https://yandex.ru/maps/?ll=57.102856%2C58.096294&z=17&l=map'
WOOD = 'https://yandex.ru/maps/?ll=57.088606%2C58.100836&z=17&l=map'
BAY = 'https://yandex.ru/maps/?ll=57.290153%2C58.158994&z=17&l=map'
BOR = 'https://2gis.ru/perm?m=57.491190%2C58.285894%2F18'
# G0 is offset from the actual descent. Resolve the pose from the tower and gate.
RED = ('https://www.google.com/maps/@58.1985049,57.1368254,3a,75y,36h,93t/'
       'data=!3m7!1e1!3m5!1sCIHM0ogKEICAgID8iZ7RFQ!2e10!3e11!7i8000!8i4000')

# © OpenStreetMap contributors. Projected rings, no duplicate closing points.
# https://www.openstreetmap.org/way/679787657
TOWN = [
    (-41703.22,12491.25),(-41691.99,12551.57),(-41677.39,12574.80),
    (-41657.56,12573.68),(-41641.09,12567.31),(-41631.73,12556.07),
    (-41627.99,12544.45),(-41572.97,12537.33),(-41477.92,12514.85),
    (-41492.88,12480.01),(-41522.83,12431.30),(-41583.83,12435.42),
    (-41645.21,12454.54)]
# https://www.openstreetmap.org/way/346544656
KIROV = [
    (-41395.64,21707.11),(-41370.39,21718.15),(-41333.67,21734.19),
    (-41317.32,21748.97),(-41291.50,21787.36),(-41288.63,21817.95),
    (-41299.82,21888.51),(-41318.90,21924.38),(-41360.93,21943.83),
    (-41388.84,21945.98),(-41437.61,21939.88),(-41528.38,21905.02),
    (-41449.51,21689.01)]

def read(path):
    return json.loads(path.read_text(encoding='utf-8-sig'))

def pt(p):
    return [round(v,2) for v in p]

def points(p):
    return [pt(x) for x in p]

def ring(g):
    return points(list(g.exterior.coords)[:-1])

def shapes(g,kind):
    if g.is_empty: return
    if g.geom_type==kind:
        yield g
    else:
        for v in getattr(g,'geoms',()): yield from shapes(v,kind)

def pieces(p):
    return unary_union([Polygon(v) for v in p])

def scene_inputs():
    """Load only the relevant layers. Reuse paths in neighbouring plans."""
    for f in [SRC/'west_roads.json', *sorted(SRC.glob('west_*_plan.json'))]:
        if f.name not in ('west_burial_plan.json','west_ant_plan.json','west_kryazh_plan.json'):
            yield read(f)

def fixed_features():
    # Only a few thousandths of the map intersect the chosen sites.
    boxes=[(-41780,12225,-41410,12625),(-41565,21650,-41230,21975),
           (-39350,10345,-39115,10590),(-30480,14740,-30290,14910),
           (-18660,625,-18510,775),(-42230,21300,-42180,21355),
           (-34810,14965,-34610,15105),(-48440,13890,-48255,14085),
           (-38153,16566,-37922,16753)]
    def near(x,z):
        return any(a-20<x<c+20 and b-20<z<d+20 for a,b,c,d in boxes)
    out=[]
    for plan in scene_inputs():
        for r in plan.get('roads',[]):
            p=r[3]
            if len(p)<2: continue
            if any(near(*q) for q in p):
                out.append(('lane',LineString(p),r[1]/2))
            else:
                # A long segment can pass the site with both endpoints outside.
                for (x,z),(u,v) in zip(p,p[1:]):
                    if any(min(x,u)<=c and max(x,u)>=a and min(z,v)<=d and max(z,v)>=b
                           for a,b,c,d in boxes):
                        out.append(('lane',LineString(p),r[1]/2))
                        break
        for key,typ in [('paths','lane'),('fences','bar'),('wickets','gate')]:
            for r in plan.get(key,[]):
                if len(r[1])<2 or not any(near(*q) for q in r[1]):continue
                out.append((typ,LineString(r[1]),r[0]/2 if typ=='lane' else .11))
        for x,z,*rest in plan.get('trees',[])+plan.get('lamps',[]):
            if near(x,z):out.append(('tree',Point(x,z),.17 if len(rest)>1 and rest[1]==6 else .52))
        for p in [r['p'] for r in plan.get('buildings',[])]+plan.get('solids',[]):
            if any(near(*q) for q in p):out.append(('fixed',Polygon(p),.52))
    return out

def local(x,z,a):
    u,v=cos(radians(a)),sin(radians(a))
    return lambda i,j:(x+i*u+j*v,z+i*v-j*u)

def rect(f,left,right,back,front):
    return Polygon([f(left,back),f(right,back),f(right,front),f(left,front)])

def walkway(p,w=1.14,k='p'):
    plan['paths'].append([w,points(p),k])

def access(p,w):
    plan['roads'].append(['',w,'d',points(p)])

def gate(p,look,width,left,right,h=1.28):
    """Keep both folded leaves on the inside and both posts off the track."""
    x,z=p
    d=hypot(look[0]-x,look[1]-z)
    ux,uz=(look[1]-z)/d,(x-look[0])/d
    def at(k):return pt((x+ux*k,z+uz*k))
    a,b=at(-width/2),at(width/2)
    plan['wickets'].append(['mesh',[a,b],h,'#546e61'])
    return [left,a],[b,right]

def section(key,area):
    """Collect current objects before placing trees and individual markers."""
    extent=area.buffer(12)
    items=[a for a in fixed if extent.intersects(a[1])]
    items.extend(('lane',LineString(p),w/2) for _,w,_,p in plan['roads'] if extent.intersects(LineString(p)))
    items.extend(('lane',LineString(p),w/2) for w,p,_ in plan['paths'] if extent.intersects(LineString(p)))
    sections[key]=items
    return items

def boundary(key,lines,kind='wire',h=1.08,tone='#6c7869'):
    """Do not fence across a mapped path or a side entrance."""
    items=sections[key]
    skip=unary_union([g.buffer(r+(.85 if t=='lane' else .45),quad_segs=3) for t,g,r in items])
    for line in lines:
        for li in shapes(LineString(line).difference(skip),'LineString'):
            if li.length<2:continue
            p=points(li.coords)
            plan['fences'].append([kind,p,h,tone])
            items.append(('bar',LineString(p),.1))

def plot(area,key):
    traffic=unary_union([g.buffer(r+.08,quad_segs=2,join_style='mitre')
                         for t,g,r in sections[key] if t=='lane' and r>1.2])
    for g in shapes(area.difference(traffic),'Polygon'):
        if g.area<15: continue
        # A road ending within a polygon produces a concave notch, not a hole.
        assert not g.interiors and Polygon(ring(g)).is_valid
        plan['plots'].append(['cemetery',ring(g)])

def sample(key,area,seed,groves,bands,manual=()):
    """Groves are clipped patches of canopy. Bands correspond to clear strips.

    A family group is [x,z,rotation degrees,style,variant]. Style 0 is a slab,
    1 a low marker, 2 a cross, 3 a paired headstone, 4 the photographed corner.
    The variable spacing preserves aisles and larger gaps under trees. Each
    area is independent so edits do not respawn other cemeteries.
    """
    rng=random.Random(seed)
    items=sections[key]
    avoid=unary_union([g.buffer(r+.68,quad_segs=3) for t,g,r in items])
    vacant=prep(area.buffer(-.52).difference(avoid))
    trees=[]; groups=[]; accepted=[]; rows=[]; occupied={}
    def plants(p,dist):
        return all((p[0]-x)**2+(p[1]-z)**2>=dist*dist for x,z in trees)
    def family(x,z,angle,style,variant):
        f=local(x,z,angle)
        patch=rect(f,-1.33 if style==4 else -1.10,1.33 if style==4 else 1.10,-1.4,1.4)
        if not vacant.contains(patch):return None
        cell=(int(x//4),int(z//4))
        if any(g.intersects(patch) for i in (-1,0,1) for j in (-1,0,1)
               for g in occupied.get((cell[0]+i,cell[1]+j),())):return None
        for tx,tz in trees:
            if abs(tx-x)<2.3 and abs(tz-z)<2.3 and patch.distance(Point(tx,tz))<.48:return None
        groups.append([round(x,2),round(z,2),round(angle,1),style,variant])
        accepted.append(patch)
        occupied.setdefault(cell,[]).append(patch)
        if style==4:plan['solids'].append(ring(rect(f,-1.28,1.28,-1.29,1.29)))
        elif style>=0 and variant%23==8 and style!=2:
            plan['solids'].append(ring(rect(f,-.58,.58,-1.03,-.53)))
        return patch
    for g in manual:
        if family(*g) is None: raise ValueError(f'{key}: occupied {g}')
    shade=prep(area.buffer(-.9).difference(unary_union(
        [g.buffer(r+1.68,quad_segs=3) for _,g,r in items]+[g.buffer(.9) for g in accepted])))
    for patch,count,spacing,choices,lo,hi in groves:
        zone=area.intersection(patch)
        if zone.is_empty:continue
        inside=prep(zone)
        a,b,c,d=zone.bounds
        for _ in range(count*20):
            x,z=pt((rng.uniform(a,c),rng.uniform(b,d)))
            if not (inside.contains(Point(x,z)) and shade.contains(Point(x,z)) and plants((x,z),spacing)):continue
            trees.append((x,z))
            plan['trees'].append([x,z,round(rng.uniform(lo,hi),1),rng.choice(choices),rng.randrange(6)])
            count-=1
            if count==0:break
    for block,angle,along,across,prob,styles in bands:
        clip=area.intersection(block)
        if clip.area<9:continue
        inside=prep(clip)
        a,b,c,d=clip.bounds
        L=hypot(c-a,d-b)*.5
        axes=local((a+c)/2,(b+d)/2,angle)
        for j in range(-ceil(L/across),ceil(L/across)+1):
            phase=rng.uniform(-.4,.4)*along; aisle=j*across+rng.uniform(-.36,.36)
            drift=rng.uniform(-1,1)
            row=[]
            for i in range(-ceil(L/along),ceil(L/along)+1):
                u=i*along+phase+rng.uniform(-.21,.21)
                v=aisle+rng.uniform(-.17,.17)+drift*u/70
                x,z=pt(axes(u,v))
                if not inside.contains(Point(x,z)) or rng.random()>prob:continue
                style=rng.choice(styles)
                if family(x,z,angle+rng.uniform(-4,4),style,rng.randrange(65536)) is not None:
                    row.append((i,u,v))
            # Constrain movement only along blocks of contiguous headstones.
            # Leave the wide gap between adjacent rows and every path clear.
            if len(row)>=3 and j%3==1:
                for k in range(0,len(row)-2,3):
                    triple=row[k:k+3]
                    if triple[2][0]-triple[0][0]!=2 or along>4.4:continue
                    v=sum(q[2] for q in triple)/3
                    g=rect(axes,triple[0][1]-.45,triple[2][1]+.45,v-1.02,v-.56)
                    if vacant.contains(g):rows.append(ring(g))
    plan['solids'].extend(rows)
    plan['burials'][key]=groups
    print(key,'groups',len(groups),'trees',len(trees),'continuous rows',len(rows))


# Tops of new sections are paler in the leaf-off image. The western group
# has two tongues separated by a dark clump. The oldest, northern wood at
# Gorodki has a different axis, visible in Yandex's burial-ground boundary.
STONE=(0,0,0,0,1,1,2,2,3)
OLD=(0,1,1,1,2,2,2)
PLAIN=(0,0,0,1,1,3)
MIX=(0,0,2,2,2,3,5)
NEEDLE=(1,1,1,1,3,3,2)
BIRCH=(0,2,2,2,2,5)

def gorodki():
    key='gorodki'
    # Old wood upper corners georeferenced on the schematic, not a surveyed
    # property line. The two southern tongues are visible south of 679787438.
    wood=Polygon([(-41681,12292),(-41613,12254),(-41527,12416),(-41616,12458)])
    west=Polygon([(-41730,12466),(-41690,12458),(-41650,12457),(-41632,12505),
                  (-41662,12542),(-41706,12551),(-41717,12513)])
    south=Polygon([(-41618,12548),(-41532,12527),(-41539,12553),
                   (-41573,12564),(-41609,12582),(-41622,12562)])
    main=Polygon(TOWN)
    area=unary_union([wood,main,west,south])
    # Existing 679787438/439/440/513 and the trail up to Zagorye are retained.
    walkway([(-41707.68,12496.26),(-41692,12482),(-41675.39,12451.76)],1.35)
    walkway([(-41675.39,12451.76),(-41654,12448),(-41623,12442),
             (-41610,12430),(-41605,12412),(-41613,12386)],1.24)
    walkway([(-41649.99,12490.97),(-41615,12482),(-41569,12470),
             (-41531,12461),(-41504.96,12449.11)],1.43)
    walkway([(-41570,12540.13),(-41576,12513),(-41581,12495),
             (-41584,12474),(-41589,12452)],1.51)
    walkway([(-41576,12513),(-41539,12503),(-41489.3,12480.1)],1.07)
    walkway([(-41643.63,12518.52),(-41671,12529),(-41674,12548),(-41677,12564)],1.04)
    walkway([(-41605,12548.23),(-41599,12558),(-41591,12572)],1.14)
    section(key,area);plot(area,key)
    a,b=gate((-41631.44,12546.22),(-41643.63,12518.52),5.12,(-41623,12544),(-41641,12556))
    boundary(key,[a,b,[(-41623,12544),(-41573,12537),(-41478,12515),
                       (-41494,12479),(-41523,12431)],
                  [(-41641,12556),(-41650,12567),(-41658,12573),(-41677,12574),
                   (-41692,12551),(-41701,12511)],
                  [(-41726,12469),(-41718,12505),(-41707,12548)]],'mesh',1.19,'#607268')
    grove=Polygon([(-41691,12505),(-41679,12501),(-41662,12570),(-41680,12571)])
    sample(key,area,812,[
        (wood,235,5.6,NEEDLE,10.9,20.2),(grove,19,4.95,NEEDLE,9,14),
        (main,64,7.4,MIX,4.18,11.6),(west,12,5.7,BIRCH,4.8,10.6),
        (south,9,5.9,MIX,4.1,9.9),(area,41,3.72,(6,),.92,2.21)
    ],[
        (west.difference(grove),152,3.6,4.86,.75,STONE),
        (main.difference(west).difference(grove).difference(wood),166,3.96,5.45,.61,STONE),
        (south,164,3.78,5.1,.58,STONE),
        (wood,154,4.56,6.7,.18,OLD)
    ])

def komar():
    key='komar'
    area=Polygon(KIROV)
    # Kirova, OSM 311765581. The photographed strip is neither a full-width
    # clearing through the wood nor a through road to Pushkina.
    lane=[(-41455.5,21941.54),(-41458.2,21921.3),(-41459.9,21900),
          (-41458.3,21876),(-41454.2,21851),(-41447.7,21825),
          (-41443,21798),(-41437.5,21780.5),(-41434.2,21765.5)]
    access(lane,3.22)
    walkway([(-41434.2,21765.5),(-41429,21755),(-41419,21736),(-41415,21727)],1.58)
    walkway([(-41454.2,21851),(-41439,21854),(-41422,21856),(-41410,21850),(-41403,21844)],1.07)
    walkway([(-41447.7,21825),(-41467,21818),(-41483,21811),(-41490,21816)],1.18)
    walkway([(-41395.1,21950.32),(-41400.1,21938.2),(-41394,21919),(-41384,21900),
             (-41378,21885),(-41376,21861),(-41371,21837)],1.31)
    # The newer rows in the small east meadow have their own opening.
    walkway([(-41279.7,21911.31),(-41286,21895),(-41301,21880),
             (-41310,21865),(-41308,21849),(-41303,21827),(-41302,21812)],1.92,'d')
    walkway([(-41310,21865),(-41322,21861),(-41332,21855)],1.08)
    section(key,area);plot(area,key)
    a,b=gate((-41457.36,21927.6),(-41458.2,21921.3),5.18,(-41442,21933),(-41472,21924),1.31)
    c,d=gate((-41297,21884),(-41301,21880),3.37,(-41291,21877),(-41306,21897),1.08)
    boundary(key,[a,b,c,d,[(-41472,21924),(-41513,21908),(-41526,21905)],
                  [(-41442,21933),(-41422,21941),(-41389,21945),(-41361,21943),
                   (-41319,21923),(-41306,21897)],
                  [(-41291,21877),(-41292,21857),(-41289,21818),(-41292,21787)]])
    east=Polygon([(-41322,21787),(-41287,21802),(-41286,21889),(-41318,21898),(-41334,21844)])
    mid=Polygon([(-41418,21936),(-41385,21859),(-41380,21833),
                 (-41359,21828),(-41359,21906),(-41382,21940)])
    road=LineString(lane).buffer(11.4)
    side=LineString([(-41442,21725),(-41473,21814),(-41499,21898)]).buffer(8.7)
    timber=area.difference(unary_union([east,mid,road,side]))
    sample(key,area,2319,[
        (timber,563,5.45,NEEDLE,12.5,21.25),(timber,88,4.55,MIX,5.75,11.3),
        (side,24,6.2,MIX,5.14,10.1),(east,16,7.4,BIRCH,5.1,11.4),
        (mid,19,6.2,NEEDLE,7.1,15.6),(area,63,3.85,(6,),.95,2.14)
    ],[
        (road,193,3.52,5.31,.59,PLAIN),(east,187,3.56,4.98,.67,PLAIN),
        (side,201,4.1,5.6,.46,PLAIN),(mid,190,3.89,5.24,.46,PLAIN),
        (timber,194,4.64,6.92,.24,PLAIN)
    ])
    # Second, separate symbol on Yandex. Dense canopy obscures all edges.
    # Keep the forest, no speculative perimeter, access road or denomination.
    key='wood'
    area=Point(-42204,21321).buffer(11.2,quad_segs=5)
    section(key,area)
    # Do not put trunks through upright stones. Leave the rest of the canopy.
    plan['clear'].append(ring(area))
    sample(key,area,993,[(area,9,4.4,NEEDLE,11.3,18.6)],
           [(area,174,3.8,4.39,.74,(1,1,1,0))])


def red_hill():
    key='red'
    # The church-side garden and two older cemeteries already have surfaces,
    # paths, trees, walls and open gates in Nikiforovo. Do not duplicate them.
    # https://www.openstreetmap.org/way/93770295 and /way/93770226
    red=[Polygon(p) for k,p,*_ in read(SRC/'west_nikif_plan.json')['plots'] if k=='cemetery']
    large=max(red,key=lambda r:r.area)
    small=next(g for g in red if g.contains(Point(-39325,10495)))
    # One actual corner platform from G0. The western end extends past the
    # OSM boundary towards the foot of the white tower. Keep the camera side
    # clear and the next few markers under the birches behind the iron fences.
    corner=Polygon([(-39252.08,10551),(-39247.5,10543.8),(-39235.2,10540),
                    (-39223.1,10539.5),(-39214,10560),(-39237,10561.5),
                    (-39247.5,10559.5),(-39252.1,10558.5)])
    area=unary_union([large,small,corner])
    section(key,area)
    # Existing nikif plots provide all other soil and paths.
    for p in shapes(corner.difference(large),'Polygon'):
        plan['plots'].append(['cemetery',ring(p)])
    entry=[(-39249.54,10555.56,235,4,0),(-39246.08,10551.12,219,0,174),
           (-39243.47,10553.64,218,1,221),(-39242.17,10547.17,215,2,432),
           (-39324,10493.04,186,2,307),(-39321.1,10493.34,186,2,87),
           (-39326.6,10496.97,186,2,73),(-39323.72,10497.3,186,2,42)]
    # The polished corner platform is terraced into the hillside. Sample
    # its centre from the DEM, preserving the slope towards the public path.
    plan['grades'].append({'p':ring(box(-39251.32,10553.70,-39247.68,10557.42)),
                           'min':[-39249.54,10555.56],'dx':.01,'dz':-.017,'fade':2.02})
    sample(key,area,1289,[
        (box(-39242,10400,-39142,10580),44,5.1,BIRCH,4.15,8.96),
        (large,63,3.29,(6,),.83,2.05)
    ],[
        (corner,216,3.29,4.43,.83,STONE),
        (box(-39273,10355,-39143,10430),159,3.63,5.73,.43,OLD),
        (box(-39273,10430,-39135,10483),156,3.64,5.58,.39,OLD),
        (box(-39230,10483,-39141,10582),212,3.82,5.94,.42,STONE)
    ],entry)

def borisovo():
    key='boris'
    # The west edge is just east of the last house. Use the actual clearance
    # within the 2GIS ring. The Yandex pin alone is too far east in the wood.
    area=Polygon([(-18622.6,676.1),(-18555.6,669.4),(-18548.8,740.1),(-18615.7,746.8)])
    road=[(-18588,752.21),(-18588.9,742.8),(-18590.5,734.4),
          (-18593.6,720.7),(-18595,706.8),(-18599,694.2)]
    walkway(road,1.61)
    walkway([(-18590.5,734.4),(-18602.4,735.5),(-18611.2,736.4)],1.12)
    walkway([(-18593.6,720.7),(-18581,717.8),(-18571,716.9)],1.06)
    section(key,area);plot(area,key)
    a,b=gate((-18588.86,743.66),(-18590.5,734.4),3.44,(-18561,741.3),(-18615.5,746.47),1.17)
    boundary(key,[a,b,[(-18615.5,746.47),(-18621,689)],
                  [(-18561,741.3),(-18549,740),(-18553.8,697)]])
    shade=pieces([[(-18624,676),(-18551,668),(-18547,741),(-18567,740),
                   (-18574,709),(-18616,700)]])
    open_ground=area.difference(shade)
    sample(key,area,892,[
        (shade,47,5.63,MIX,6.35,13.4),(open_ground,7,6.42,BIRCH,5.4,9.82),
        (area,11,3.54,(6,),1.24,2.37)
    ],[
        (open_ground,174,3.65,5.1,.73,STONE),(shade,174,4.33,6.4,.31,OLD)
    ],[(-18579,725.4,174,0,232),(-18606.44,729.7,174,0,642)])

def baykalovo():
    key='bay'
    # The -25020150 field road reaches the clearing. The short bend in Yandex
    # and the two finger-like rows of pale objects in the imagery agree.
    area=Polygon([(-30442,14826),(-30386,14800),(-30374,14795),(-30351,14797),
                  (-30338,14828),(-30332,14847),(-30343,14861),(-30368,14877),
                  (-30386,14884),(-30408,14858),(-30430,14856)])
    lane=[(-30380,14807),(-30366,14813),(-30352,14823),(-30339,14836)]
    access(lane,2.84)
    walkway([(-30395.4,14811.02),(-30391,14823),(-30386,14841),(-30382,14853),
             (-30378.5,14867.3),(-30375,14876.2)],1.44)
    walkway([(-30352,14823),(-30344.8,14840),(-30342,14851)],1.11)
    walkway([(-30386,14841),(-30398,14845),(-30412,14849)],1.03)
    section(key,area);plot(area,key)
    a,b=gate((-30426,14823.51),(-30403,14813),5.25,(-30420,14840),(-30429,14818),1.22)
    boundary(key,[a,b,[(-30420,14840),(-30413,14851),(-30402,14855)]])
    mid=Polygon([(-30400,14819),(-30390,14813),(-30362,14879),(-30384,14884)])
    east=Polygon([(-30382,14793),(-30355,14794),(-30327,14855),
                  (-30345,14856),(-30378,14818)])
    forest=area.difference(unary_union([mid,east]))
    sample(key,area,381,[
        (forest,59,5.58,MIX,6.8,15.5),(east,6,7.2,BIRCH,5.4,9.5),
        (area,14,3.15,(6,),.88,2.22)
    ],[
        (mid,160,3.47,4.87,.67,STONE),(east,151,3.57,5.21,.75,STONE),
        (forest,155,4.3,5.83,.29,OLD)
    ])

def historic():
    # Soviet 1:100 000 sheets, O-40-066 and O-40-067.
    # https://mapo40.narod.ru/map1/index066.html
    # https://mapo40.narod.ru/map1/index067.html
    # A bounded cross on an old topographic sheet is positional evidence,
    # not a modern cadastral boundary. Approximate centres after matching
    # the corner graticule and shoreline are (-34764,15033), (-38053,16647)
    # and (-48329,13994). Map scale and changes in field edges do not allow
    # individual grave locations. Keep small groups beneath surviving trees.
    # Do not fence the fields, infer denominations or claim present use.
    data=[
        # Sela, by the Chusovaya bend on the west side of the village.
        ('sela',(-34731,15036),8,21,18,15,BIRCH),
        # Shalygi, the narrow retained stand above the stream and the fields.
        ('shalygi',(-38052,16664),-4,18,7,10,MIX),
        # Kulikovo. Grove just NW of the bend before the old 196.3 spot level.
        ('kulik',(-48337,13994),25,17,20,16,MIX)
    ]
    for idx,(key,(x,z),angle,dx,dz,count,stock) in enumerate(data):
        area=rect(local(x,z,angle),-dx,dx,-dz,dz)
        if key=='sela':walkway([(-34740.69,14998.54),(-34736.7,15013.9),(-34732,15025.5)],1.12)
        if key=='kulik':walkway([(-48315.13,14003.08),(-48326.5,13999.4),(-48334,13997)],1.03)
        section(key,area)
        # Reserve only the small patch being replanted locally to keep
        # distant forest generation from placing trunks through headstones.
        plan['clear'].append(ring(area))
        sample(key,area,615+idx,[(area,count,4.76,stock,7.3,14.9),
               (area,4,3.05,(6,),.81,1.87)],[(area,180+angle,4.12,5.13,.53,(0,1,1,1))])

def views():
    topo='https://mapo40.narod.ru/map1/index0'
    rows=[
        ('Gorodki','Кладбище Верхнечусовских Городков','Северная окраина, по дороге к Загорью',
         'Верхнечусовские Городки ВЧГ Загорье кладбище',
         [-41643,12520,7.25,48,-12,47],OSM+'679787657',
         'От грунтовой развилки видно, как расходятся ряды между деревьями. У старого участка за просветом начинается густой лес. Отдельные оградки и памятники показаны условно.'),
        ('Komar','Комарихинский · кладбище','Въезд с улицы Кирова',
         'Комарихинский улица Кирова кладбище',
         [-41456,21934,5,358,-6,59],OSM+'346544656',
         'От Кирова в лес уходит грунтовый проезд. Восточнее, за хвойной рощей, есть ещё одна поляна. Расположение отдельных надгробий приблизительное.'),
        ('Red','Красная Горка · у монастырской ограды','Спуск от ворот у белой башни',
         'Красная Горка монастырь кладбище церковь Всех Святых ограда',
         [-39254.08,10560.05,1.7,36,-2,48],RED,
         'На повороте тропы видна низкая ограда с завитками. Рядом со скамьёй стоит стела из тёмного камня. Дальние ряды на склоне показаны приблизительно.'),
        ('Boris','Борисово · кладбище у Чусовой','С Трактовой улицы в сторону Копально',
         'Борисово Копально кладбище Трактовая улица',
         [-18584,751,4,338,-11,52],BOR,
         'Между последним двором и опушкой с Трактовой можно свернуть на короткую дорожку. Участок у дороги светлее, дальше ряды уходят под деревья.'),
        ('Bay','Байкалово · кладбище','Поворот полевой дороги у опушки',
         'Байкалово кладбище Байкаловское',
         [-30396,14811,3.35,145,-9,52],BAY,
         'К кладбищу вдоль поля ведёт грунтовая дорога. У поворота от неё отходит тропа в узкий просвет между деревьями. Отдельные захоронения показаны условно.'),
        ('Sela','Сёла · старое кладбище','У излучины Чусовой, по старой карте',
         'Сёла Села старое кладбище берег Чусовой',
         [-34742,14999,12.4,162,-23,53],topo+'67.html',
         'Место у берега восстановлено по старой карте. На листе О-40-067 знак стоит к западу от села. Точные границы и расположение захоронений неизвестны.'),
        ('Shalygi','Шалыги · старое кладбище','У лесной полосы, по старой карте',
         'Шалыги деревня старое кладбище',
         [-38066,16641,10.8,148,-22,49],topo+'67.html',
         'Место на краю поля показано по старой карте. Знак на листе О-40-067 привязан к ручью. Границы и отдельные захоронения на нём не обозначены.'),
        ('Kulik','Куликово · старое кладбище','У лесной дороги, по старой карте',
         'Куликово старое кладбище',
         [-48315.13,14003.08,9.4,293,-19,58],topo+'66.html',
         'Место на пригорке к северо-востоку от Куликово восстановлено по старой карте. На листе О-40-066 есть знак кладбища. Точные границы неизвестны.')
    ]
    return [dict(tag='burial'+key,title=title,subtitle=subtitle,aliases=aliases,
                 pose=pose,source=source,caption=caption)
            for key,title,subtitle,aliases,pose,source,caption in rows]

def main():
    global fixed,plan,sections
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--out',type=Path,default=SRC)
    args=cli.parse_args()
    fixed=fixed_features()
    sections={}
    plan={k:[] for k in ('buildings','roads','paths','plots','fences','wickets','lamps','trees','solids','clear','grades')}
    plan['burials']={}
    gorodki()
    komar()
    red_hill()
    borisovo()
    baykalovo()
    historic()
    print('all',sum(map(len,plan['burials'].values())),{k:len(v) for k,v in plan.items() if v})
    (args.out/'west_burial_views.json').write_text(json.dumps(views(),ensure_ascii=False,indent=2)+'\n',encoding='utf8')
    (args.out/'west_burial_plan.json').write_text(json.dumps(plan,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf8')

if __name__=='__main__': main()
