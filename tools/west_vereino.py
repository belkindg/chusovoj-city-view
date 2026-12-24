"""Surveyed village plans on the Chusovaya, north-west of the Kalino road.

Run after west_roads.py. Distances are metres. Street axes are the local axes
of the orthophotos, rotated into the existing world coordinates on output.
OSM © OpenStreetMap contributors. Google, Esri and Yandex imagery used for
the independent reading of roofs, cultivated plots and paths. No imagery
is embedded. Sources for the three historic landmarks are in the views.
"""
from collections import Counter
import json
import math
from pathlib import Path

from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union
from shapely.strtree import STRtree

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "src"
WORK = ROOT / ".build/dec24-west/review/south/vereino"
PLAN = {k: [] for k in ("buildings", "fences", "wickets", "plots", "paths",
                        "roads", "trees", "lamps", "clear", "grades")}
VIEWS = []
WALKS = {}
# Vereino street grid, then the three groups of Malyshata homesteads.
FRAMES = {
    "v": (-22273.38, 7753.89, -39),
    "m": (-23400, 7990, -52),
    "w": (-23800, 8200, 4),
    "s": (-23570, 8410, 31),
    "q": (-22700, 6950, 0),
}
STREETS = dict(z="Зуевская улица", u="Успенская улица", e="улица Ермака",
               t="Тимофеевская улица", r="Уральская улица", g="Малогорская улица")
# Slate and sheet iron sampled as roof families rather than image textures.
ROOF = dict(s="858480", f="9a9a92", z="b8bbb6", w="d7d8cd", t="76695e", k="57565a",
            r="a3473e", p="835245", b="3f6b9a", n="3f5178", g="4b7361", o="8c806d")
# Walls and trim are estimated for houses hidden from street photography.
PAINT = {
    "oak": ("log", "997052", "eee4d3"),
    "honey": ("log", "bd915e", "e1e7d9"),
    "pine": ("log", "a77b4e", "93bbb5"),
    "aged": ("log", "796452", "dedbc7"),
    "russet": ("log", "8e6348", "bccfc0"),
    "gray": ("boards", "a4a49a", "e1e2d8"),
    "straw": ("boards", "cfb485", "f2e8d4"),
    "birch": ("boards", "e0d3b3", "8baaa9"),
    "jade": ("boards", "7c9e8e", "eee6d0"),
    "blue": ("boards", "859ba3", "e4e8d9"),
    "chalk": ("plaster", "d5cfb8", "f0efe6"),
    "red": ("brick", "b8795d", "ede5d6"),
}
PRIVATE = {"wood": (1.38, "#88705a"), "picket": (1.08, "#9c9072"),
           "wire": (.98, "#6d695b"), "mesh": (1.24, "#707865"),
           "metal": (1.62, "#687d75"), "custom": (1.07, "#e2e0d2")}
PENDING = []  # driveway mouths tied to the final, corrected road centrelines
SIDES = ((0,-1),(1,0),(0,1),(-1,0))


def frame(k):
    global village, origin, ca, sa
    village = "Малышата" if k in ("m", "w", "s") else "Вереино"
    x, z, angle = FRAMES[k]
    origin = (x, z)
    ca, sa = math.cos(math.radians(angle)), math.sin(math.radians(angle))


def xy(u, v):
    return [round(origin[0]+ca*u-sa*v, 2), round(origin[1]+sa*u+ca*v, 2)]


def line(p):
    return [xy(*q) for q in p]


def rect(l,t,r,b):
    return [(l,t),(r,t),(r,b),(l,b)]


def footprint(u,v,w,d,angle):
    a, b = math.cos(math.radians(angle)), math.sin(math.radians(angle))
    return [xy(u+x*a-z*b,v+x*b+z*a) for x,z in rect(-w/2,-d/2,w/2,d/2)]


def roof(k):
    return "#" + ROOF.get(k,k)


def build(k,key,u,v,w,d,front,top,angle=0,**other):
    if isinstance(key,int) and 413<=key<=447:
        key = str(776914000+key)
    elif isinstance(key,int):
        key = str(key)
    else:
        key = "ve-" + key
    b = dict(p=footprint(u,v,w,d,angle),kind=k,id=key,village=village,front=front,
             roof=roof(top),**other)
    PLAN["buildings"].append(b)
    return b


def home(key,addr,u,v,w,d,front,top,paint,*,street=None,shape="gable",h=3.29,
         porch="open",dormer="window",windows=None,angle=0,**more):
    finish,tint,trim = PAINT[paint]
    street = front if street is None else street
    if addr:
        more["address"] = STREETS[addr[0]]+", "+addr[1:]
    if windows is not None:
        # Four digits for an individual elevation schedule, '_' for an auto side.
        more["windows"] = [None if i=="_" else int(i) for i in windows]
    if "ridge" not in more:
        more["ridge"] = 1 if d>w else 0
    return build("house" if finish=="log" else "cottage",key,u,v,w,d,front,top,angle,
                 streetSide=street,finish=finish,wall="#"+tint,trim="#"+trim,height=h,
                 attic=dormer,porchType=porch,shape=shape,**more)


def aux(*rows):
    """Subordinate roofs, each measured independently of its plot."""
    kinds = dict(s="shed",g="garage",b="barn",a="bath",h="greenhouse",f="farm",r="ruin")
    paint = dict(s="#8c765d",g="#a49b88",b="#806851",a="#937252",f="#ab9982",r="#9a9081")
    for key,k,u,v,w,d,front,top,*opt in rows:
        angle,shape,h = (opt+[0,"",None][len(opt):])[:3]
        props={}
        if h is not None:
            props["height"]=h
        if k in paint:
            props["wall"]=paint[k]
        build(kinds[k],key,u,v,w,d,front,top,angle,shape=shape or (
            "flat" if k=="r" else "shed" if k in "sg" else "gable"),**props)


def plot(k,*boxes):
    for q in boxes:
        PLAN["plots"].append([k,line(rect(*q) if isinstance(q[0],(int,float)) else q)])


def clear(*p):
    PLAN["clear"].append(line(p))


def path(w,k,*p):
    PLAN["paths"].append([w,line(p),k])


def road(w,*p,k="d"):
    PLAN["roads"].append(["",w,k,line(p)])


def fence(k,*p,h=None,color=None,gate=False):
    H,C = PRIVATE[k]
    PLAN["wickets" if gate else "fences"].append([k,line(p),h or H,color or C])


def yard(b,bounds,side,gate,style="picket",*,rear="wire",width=3.46,skip=(),via=(),
         tint=None,connect=True,depth=2.25):
    """Open a gate in a surveyed plot, run the path to the correct door."""
    l,t,r,bot=bounds
    p=rect(l,t,r,bot)
    clear(*p)
    a=p[side]
    c=(gate,a[1]) if side%2==0 else (a[0],gate)
    dx,dz=SIDES[side]
    g=(c[0]+dz*width/2,c[1]-dx*width/2)
    e=(c[0]-dz*width/2,c[1]+dx*width/2)
    assert l<=g[0]<=r and t<=g[1]<=bot and l<=e[0]<=r and t<=e[1]<=bot, (b["id"],bounds,c)
    for i in range(4):
        j=(i+1)%4
        if i==side:
            fence(style,p[i],g,color=tint)
            fence(style,e,p[j],color=tint)
            fence(style,g,e,color=tint,gate=True)
        elif i not in skip:
            fence(rear,p[i],p[j])
    if connect:
        PENDING.append((b["id"],xy(*c),min(width-.36,2.85)))
    # Front is the actual entrance. The axis may differ from the public facade.
    a=b["p"][b["front"]]
    z=b["p"][(b["front"]+1)%4]
    L=math.dist(a,z)
    q=b.get("entries",[.5])[0]
    at=[a[i]+q*(z[i]-a[i]) for i in (0,1)]
    step=[at[0]+(z[1]-a[1])*depth/L,at[1]-(z[0]-a[0])*depth/L]
    route=line([c,*via])
    if math.dist(step,route[-1])>.75 and math.dist(route[-1],at)>depth:
        route.append(step)
    route.append(at)
    PLAN["paths"].append([1.05,[[round(x,2),round(z,2)]for x,z in route],"p"])


def plant(*rows):
    for u,v,h,*opts in rows:
        k,t=(opts+[1,int(abs(u+v))%6][len(opts):])[:2]
        PLAN["trees"].append([*xy(u,v),h,k,t])


def grove(u,v,n,du,dv,height=4.5,k=1):
    for i in range(n):
        plant((u+du*i+.31*math.sin(i*3.2),v+dv*i+.35*math.cos(i*2),
               round(height*(.87+.065*(i%5)),1),k))


def lamps(*rows):
    for u,v in rows:
        PLAN["lamps"].append([*xy(u,v),6.55])


def outline(p):
    return [[round(x,2),round(z,2)] for x,z in p]


def connect_and_trim():
    """Clip near clearances, retaining the open gates and visible rear fences."""
    network=json.loads((SRC/"west_roads.json").read_text("utf8"))["roads"]
    network=[(w,LineString(p)) for _,w,_,p,*_ in network+PLAN["roads"]
             if any(-24400<x<-21000 and 6740<z<8700 for x,z in p)]
    for key,p,width in PENDING:
        pt=Point(p)
        w,axis=min(network,key=lambda rec:rec[1].distance(pt))
        closest=axis.interpolate(axis.project(pt))
        d=pt.distance(closest)
        if d<w*.5+.12:
            continue
        if d>34:
            raise ValueError((key,"gate-to-road",d))
        edge=LineString([pt,closest]).interpolate(max(0,d-w*.5+.08))
        PLAN["paths"].append([width,outline([p,edge.coords[0]]),"d"])
    buildings=[Polygon(b["p"]) for b in PLAN["buildings"]]
    for i,poly in enumerate(buildings):
        for j in range(i):
            if poly.intersects(buildings[j]) and poly.intersection(buildings[j]).area>.06:
                raise ValueError(("overlap",*[PLAN["buildings"][k]["id"]for k in (i,j)]))
    hard=[p.buffer(.33,join_style=2)for p in buildings]+[
        axis.buffer(w*.5+.4,quad_segs=1) for w,axis in network]
    paths=[LineString(p).buffer(w*.47,quad_segs=1)for w,p,_ in PLAN["paths"]]
    opening=[LineString(f[1]).buffer(.03)for f in PLAN["wickets"]]
    mask=hard+paths+opening
    index=STRtree(mask)
    fences=[]
    for k,p,h,c in PLAN["fences"]:
        border=LineString(p)
        hits=index.query(border,predicate="intersects")
        if len(hits):
            border=border.difference(unary_union([mask[j]for j in hits]))
        if border.is_empty:
            continue
        for q in getattr(border,"geoms",[border]):
            if q.length>.42:
                fences.append([k,outline(q.coords),h,c])
    PLAN["fences"]=fences
    offlimits=hard+paths+[LineString(q[1])for q in fences]
    idx=STRtree(offlimits)
    for key,radius in [("lamps",.36),("trees",1.23)]:
        keep=[]
        for r in PLAN[key]:
            p=Point(r[:2])
            if p.distance(offlimits[idx.nearest(p)])>=radius:
                keep.append(r)
        PLAN[key]=keep



def centre():
    # The corner seen in the 2018 photographs. The two large buildings
    # stand on opposite sides of a narrow downhill lane, well back from it.
    build("public",437,-22.95,-33.56,18.2,12.44,2,"f",1.1,levels=2,height=7.78,
          custom="clergy",address="Успенская улица, 8",name="Дом культуры и ФАП",
          wall="#a16b52",shape="hipped")
    build("public","memorial",-16.53,-21.08,1.58,.48,2,"s",height=2.45,
          custom="memorial",name="Мемориал землякам",wall="#d2ccbc",shape="flat")
    clear((-42,-48),(-7,-48),(-7,-1),(-42,-1))
    path(3.52,"a",(-27.35,.2),(-28.08,-7.6),(-29.17,-20.4),(-29.49,-27.33))
    path(.83,"p",(-29.17,-20.4),(-34.75,-21.9),(-39.1,-21.3),(-44.8,-21))
    path(.88,"p",(-29.17,-20.4),(-34.95,-23.35),(-34.6,-36.9),(-34.1,-40),(-31,-40.45))
    plot("yard",(-32,-27.6,-26.58,-24.7))
    plot("garden",(-26.1,-27.11,-13.57,-18.03))
    plot("concrete",(-17.63,-21.68,-15.3,-19.85))
    path(1.07,"p",(-16.6,-20.58),(-16.6,-17.7),(-13.6,-15.7),(-9.8,-15),(-5.9,-14.4))
    fence("picket",(-26.41,-26.82),(-26.55,-17.7),(-17.34,-17.7),h=1.06,color="#8a806b")
    fence("picket",(-15.84,-17.7),(-12.78,-17.7),(-12.82,-26.9),h=.99,color="#827665")
    # Holy Trinity, dated to the 20 February 2005 Wayback observation. The
    # pre-fire roof extends east of the surviving masonry. Both tower shadows
    # can be distinguished. The stepped sides follow the historic photograph.
    b=build("public","apse",-74.2,-96.5,27.56,8.18,2,"p",31.2,custom="apse",
            wall="#a29883",name="Троицкая церковь",height=6.15,shape="gable",archive=2005)
    ca,sa=math.cos(math.radians(31.2)),math.sin(math.radians(31.2))
    def nave(x,z):
        return (-74.2+ca*(x-13.78)-sa*z,-96.5+sa*(x-13.78)+ca*z)
    edge=[(0,-2.28),(1.29,-2.28),(1.29,-3.48),(6.47,-3.48),
          (6.47,-3.09),(13.61,-3.09),(13.61,-4.09),(14.24,-4.09),
          (14.24,-5.14),(20.67,-5.14),(20.67,-4.09),(21.33,-4.09),
          (21.33,-3.48),(27.56,-3.48)]
    b["p"]=line([nave(x,z)for x,z in edge+[(x,-z)for x,z in reversed(edge)]])
    b["axis"]=line([nave(0,0),nave(27.56,0)])
    path(.94,"p",(-74,-80.1),(-74.8,-86.3),nave(12.65,6.2),nave(10.11,4.97),nave(9.52,3.15))
    path(.88,"p",nave(10.11,4.97),nave(4.57,5.47),nave(-1.79,4.97),nave(-2.69,1.01),nave(-.09,.12))
    clear((-92,-111),(-46,-107),(-54,-79),(-89,-81))
    plant((-11.28,-19.31,13.6,1),(-60.3,-34.5,14.2,0),(-54.5,-35.4,11.2,1),
          (-66.7,-74.5,16.3,1),(-60.7,-77,11.7,0),(-96.5,-57.3,7.3,1))
    # The small fenced court and wooden slide can be seen west of the FAP.
    plot("court",(-91.45,-60.75,-69.9,-49.79))
    fence("mesh",(-85,-49.65),(-91.65,-49.65),(-91.65,-61),(-69.68,-61),(-69.68,-49.65),(-83,-49.65),h=1.18)
    path(.75,"p",(-39.1,-21.3),(-47,-26),(-62,-32.5),(-75.7,-41.6),(-84,-49.62))
    # The photo shows the front gate and corner on a single gentle terrace.
    # Follow the measured crossfall along Uspenskaya. Raw DEM instead drops
    # 1.3 m in three metres immediately outside the front steps.
    PLAN["grades"].append(dict(p=line(rect(4.68,-19.01,39.35,-3.44)),
                               min=xy(12.19,-12.29),y=85.17,dx=-.021,dz=.017,fade=10.2))
    # Chudinov house. The street number could not be verified.
    build("house","blue",12.19,-12.29,10.79,11.54,2,"s",levels=2,height=6.08,
          custom="blue",wall="#7892b1",shape="hipped",address="Успенская улица",
          name="Дом Чудиновых (Тимофеевых)")
    aux(("blue-b","b",23.25,-10.57,10.58,7.42,2,"f",0,"gable",3.54),
        ("blue-g","g",33.7,-6.62,8.64,3.52,2,"n",0,"shed",2.43))
    path(1.05,"p",(16.75,.51),(16.93,-4.1),(16.65,-6.51))
    path(2.75,"d",(22.8,.65),(23.29,-6.8))
    plot("garden",(5.8,-6.5,15.4,-4.57),(5.41,-17.68,6.71,-6.5))
    plot("beds",(15.7,-41.9,31.15,-19.5),(31.7,-30.57,39.4,-16.7))
    plot("orchard",(6.4,-41,14.9,-20.61))
    plant((7.7,-39.3,4.7),(11.6,-29.52,5.25),(10.45,-24.3,4.8),
          (45.3,-14.3,10.3),(42.5,-15,7.7,1),(50.4,8.51,8.8,1))
    fence("custom",(15.41,-4.52),(5.32,-4.52),(5.32,-17.85),(6.71,-17.85),h=.99)
    fence("wood",(3.25,-19.22),(3.36,-42.7),(48.8,-41.6),(48.5,-3.18),(38.55,-3.25),(38.38,-6.6),h=1.36)
    fence("wood",(3.25,-19.22),(8.61,-19.26),h=1.36)
    clear((3.12,-42.8),(49,-42.8),(49,-2),(3,-1))
    # No. 10A, the short red metal roof and gravel entry next door.
    b=home(439,"u10А",77.21,-10.28,13.6,6.96,2,"r","birch",windows="3111",
           porch="plain",dormer="vent",h=3.08)
    path(1.47,"g",(77.3,.25),(77.2,-6.74))
    plot("gravel",(67,-6.86,84.9,-.53))
    aux(("ua-g","g",64.85,-12.72,4.67,3.89,2,"g"))
    path(3.44,"g",(68.36,.64),(66.11,-5.17),(65.1,-10.55))
    fence("wire",(54.24,-40.45),(62.6,-41.8),(79,-43.8),(92,-42.46),(92.51,-13.1))
    plant((53,-38.95,6.5),(90,-41.6,6.3),(84.78,-39.3,4.8),(71.7,-42.11,4.3))
    # Southwest-facing house across the corner and its orchard.
    b=home("us-corner","",14.2,17.46,11.26,10.78,0,"s","aged",
           windows="2133",dormer="blind",porch="open",shape="hipped",h=3.47)
    yard(b,(7.45,9.6,48.81,49.88),0,14.2,"picket",width=2.42)
    aux(("us-v","s",22.51,15.64,4.42,7.47,2,"s"))
    plot("beds",(27.82,23.15,47.72,45.75))
    plot("orchard",(9.71,27,26.21,46.92))
    grove(11.45,30.57,4,4.23,.12,4.55)
    grove(11.84,40.78,4,4.23,.23,4.83)
    plant((9.55,24.58,6.21),(21.1,48.25,5.74),(35.1,8.75,5.5))
    # In 2023 only the little rusty roof on the west side remains. Restore
    # the longer snow-covered roof east of it on the original foundation.
    b=home("us-ruin","",-29.88,19.33,8.28,7.82,0,"s","aged",angle=-5,
           h=2.95,windows="3221",porch="plain",entries=[.36],dormer="vent",archive=2005)
    aux(("us-west","s",-36.54,20.24,4.02,7.59,0,"p",-5,"shed",2.56),
        ("us03-base","r",-76.7,21.25,8.28,5.24,0,"s",-3,"flat",.54))
    plot("yard",(-41,13,-23,25.47))
    plot("soil",(-84,16,-69.83,25.5))
    yard(b,(-41.41,10.71,-21.43,35.33),0,-32.24,"picket",width=2.62,skip=(2,))
    plant((-39.36,28.17,4.61),(-23.25,27.51,5.84))
    plant((-88.7,12.65,5.8),(-69,16.47,5.5),(-52.47,11.53,6.87),(-60.97,23.58,6.14),
          (-17.5,13.37,5.7),(-9.57,10.84,6.3),(-10.24,16.78,5.6),(-22.4,46.8,5.26))
    grove(-26.45,49.55,5,4.48,.29,5.1)


def zuevskaya():
    # Northern row. Roof interruptions separate the cottage, covered workyard
    # and bathhouse. Fragments on either side of the street are not mirrored.
    b=home(1549734430,"z2",15.11,-110.8,9.57,8.13,2,"f","pine",
           dormer="twin",windows="2212",porch="open",ridge=0)
    aux(("z02b","b",26.35,-110.41,11.69,7.21,2,"f"),
        ("z02a","a",8.12,-123.85,5.14,5.24,1,"p"),
        ("z02s","s",6.86,-115.47,4.64,3.49,1,"s"))
    yard(b,(3.35,-157.47,47.81,-101.75),2,17.8,"wood",width=3.76)
    plot("beds",(13.7,-130,42.16,-120.26),(13.95,-143.56,41.92,-131.52))
    plot("soil",(6,-153.32,41.9,-145.61))
    plant((6.2,-109.21,6.26),(5.7,-129.9,8.62),(6.45,-145.72,10.22),(43,-110.92,4.8))
    b=home(436,"z2А",76.75,-109.2,13.68,7.9,2,"r","straw",
           windows="3121",h=3.38,porch="open",dormer="twin")
    yard(b,(47.81,-149.4,89.9,-102.08),2,78.6,"metal",skip=(3,),tint="#7d463d")
    aux(("z2ag","g",86,-111.26,4.13,5.72,2,"z"),
        ("z2as","s",81.66,-118.42,5.06,3.57,1,"o"),("z2ah","h",64,-113,4.47,2.74,1,"w"))
    plot("beds",(52.5,-141.82,86.39,-123.34))
    grove(53,-120.17,5,6.1,.12,3.9)
    b=home("z04","z4",117.78,-110.92,13.12,8.26,2,"z","chalk",shape="gable",
           h=3.55,windows="4122",porch="veranda",dormer="vent",entries=[.29])
    aux(("z04e","g",126.77,-108.4,3.71,6.38,2,"f"),
        ("z04n","s",121.3,-117.7,4.51,4.73,2,"w"),("z04a","a",111.5,-102.52,5.07,3.36,2,"f"))
    yard(b,(105.7,-138.17,143.71,-96.66),2,119.71,"mesh")
    plot("beds",(109.53,-136.4,137.4,-121.15),(132.43,-117.34,139.07,-103.28))
    b=home("z06","z6",177.54,-108.37,7.27,6.24,2,"s","oak",porch="plain",dormer="window",h=2.95)
    yard(b,(149.52,-148.08,189.17,-98.12),2,173.54,"wire",width=2.62)
    aux(("z06s","s",173.91,-102.67,3.42,2.29,3,"z"))
    plot("soil",(150.93,-146.02,183.42,-113.51))
    plot("gravel",(169.29,-101.45,177.2,-95.91))
    plant((148.05,-116,6.14),(185.05,-131.22,4.88))
    b=home(435,"z8",213.94,-111.68,14.82,8.73,2,"s","aged",porch="veranda",windows="3121",
           dormer="window",h=3.16)
    aux((434,"b",202.11,-110.64,6.58,13.05,3,"b"),
        ("z08a","a",208.9,-124.39,7.38,6.27,2,"p"),
        ("z08h","h",249.11,-109.52,3.06,6.3,2,"w"),("z08g","g",244.42,-103.15,6.38,4.59,2,"z"))
    yard(b,(197.28,-143.1,254.23,-99),2,216.73,"wood")
    plot("beds",(221.82,-132,246.09,-112.57),(211.26,-140,244.57,-134.32))
    grove(204.49,-140.43,6,8.95,.51,6.1)
    # South side. A long extension west of no. 1 and an enclosed orchard.
    b=home(438,"z1",16.61,-77.02,11.58,10.07,0,"f","oak",shape="hipped",
           h=3.54,windows="2233",dormer="blind",porch="plain")
    aux(("z01b","b",26.69,-76.15,7.72,10.32,0,"f"),
        ("z01s","s",7.66,-71.5,4.6,6.63,3,"o"),
        ("z01a","a",7.43,-60.47,5.14,5.13,3,"p"),("z01h","h",27.56,-58.15,2.56,8.18,0,"z"))
    yard(b,(4.14,-85.71,50.61,-42.7),0,14.88,"picket",skip=(2,))
    plot("orchard",(9.92,-68.55,26.59,-46.34))
    plot("beds",(31.67,-83.32,48.1,-45.64),(28.9,-52.18,31.07,-48.32))
    for v in (-66,-60.6,-55.23,-49.66):
        grove(11.64,v,4,4.29,.13,4.38)
    plant((53.46,-83.56,13.6,1),(47.68,-85.52,11.1,1),(49.08,-76.7,8.29,0))
    b=home("z03","z3",81.91,-81.14,10.47,7.24,3,"k","gray",
           street=0,porch="open",windows="3021",ridge=1)
    aux(("z03g","g",83.8,-74.12,6.39,5.83,3,"k"))
    yard(b,(51,-86.97,91.73,-44.53),0,72.93,"wire",width=3.27,skip=(3,))
    # Rectangular patch west of no. 3 still visible in July 2023.
    build("barn","z03-old",67.96,-78.61,5.62,7.26,1,"s",-5.61,
          height=2.41,shape="gable",archive=2005,wall="#846a51")
    plot("soil",(59.14,-82.69,68.44,-74.26))
    path(.83,"p",(73.62,-83.54),(72.24,-80.99),(70.93,-79.08))
    grove(82.06,-68.2,4,.75,4.1,3.05)
    b=home("z05","",110.28,-79.09,10.45,12.64,2,"s","honey",shape="hipped",
           street=0,windows="3322",porch="plain",dormer="blind",h=3.62)
    aux(("z05g","g",122.76,-80.55,13.26,7.37,0,"p"),
        ("z05b","b",121.89,-67.01,12.84,6.79,1,"f"),("z05a","a",109.26,-61.44,6.84,8.13,1,"p"),
        ("z05s","s",121.64,-57.79,11.82,8.56,1,"s"))
    yard(b,(103.38,-87.07,148.11,-44.66),3,-70.47,"wood",width=3.23,via=((106.58,-70.29),))
    plot("beds",(131.81,-84.76,145.34,-56.35),(110.28,-52.13,143.18,-46.68))
    b=home("z05e","",170.9,-80.35,13,8.25,0,"f","aged",porch="plain",windows="2121",
           h=3.07,dormer="window")
    aux(("z05eg","g",159.36,-80.52,8.79,7.35,0,"f"),
        ("z05es","s",165.87,-86.23,4.97,2.13,1,"z"),("z05eb","s",181.11,-84.45,4.51,4.12,0,"s"))
    yard(b,(148.11,-88,188.57,-44.66),0,172.44,"mesh",width=2.73,skip=(3,))
    plot("beds",(153.28,-56.49,186.23,-47.64))
    plant((149,-62.05,9.11),(184.78,-62.38,6.4),(179.88,-62.71,5.34),(163.2,-47.4,7.21))


def ermak():
    # Across the northern cul-de-sac, the last house is hidden behind a small
    # stand of birches. Preserve the narrow spur into the trees.
    b=home(433,"z7",211.63,-79.73,10.47,10.62,3,"f","straw",
           windows="3031",street=0,porch="veranda",shape="gable",ridge=1)
    aux(("z07b","b",212.7,-69.82,9.3,8.22,3,"p"),("z07a","a",202.54,-48.67,5.14,4.67,3,"f"))
    yard(b,(197.56,-88.38,246.79,-44.7),3,-77.45,"picket")
    plot("beds",(220,-70.38,240.75,-50.26),(218.61,-48.87,239.25,-46.53))
    grove(221.4,-83.23,4,5.97,1.85,6.78)
    grove(232.45,-84.11,3,4.9,1.22,8.12)
    road(2.8,(247,-95),(251,-93.5),(255.2,-91.4),(263.2,-91.7),(268.61,-92.64),(272.25,-93.05))
    b=home("z-fringe","",265.61,-81.46,9.41,10.07,0,"s","aged",
           windows="2122",porch="plain",dormer="vent",shape="hipped",angle=4.6)
    aux(("z-fringeb","b",275.74,-84.63,9.36,9.84,2,"k",3.1),
        ("z-fringes","s",259.25,-86.15,3.16,2.24,1,"t"))
    yard(b,(258.23,-89.34,283.74,-69.3),0,265.79,"wire",width=2.85,skip=(1,))
    grove(257.25,-77.3,4,5.48,2.15,7.25)
    # Uspenskaya east side. The orchard on no. 12 had no intact main roof
    # in either recent orthophoto. The remaining downslope block is distinct.
    b=home("ue-n","",113.39,-12.56,14.37,8.54,3,"p","oak",windows="1023",
           street=2,h=3.34,dormer="twin",porch="plain")
    aux(("ue-nb","b",111.12,-22.79,6.42,10.41,3,"k"),("ue-ns","s",120.37,-19.29,4.61,4.19,3,"s"))
    yard(b,(104.81,-42.25,146.5,-3.21),3,-12.72,"picket",width=2.53,depth=1)
    plot("soil",(124.13,-34,140.35,-12.34))
    plant((119.71,-19.67,5.38),(125.04,-21.52,5.99),(139.72,-34.02,6.55),
          (173.2,-17.67,6.51),(170.44,-19.23,7.8),(182.32,-27.99,7.23),
          (177.78,-25.35,9.57),(159,-9.15,6.46))
    fence("wire",(149,-40.1),(191.4,-39.36),(191.3,-28.64),(186.81,-11.56),h=.79)
    b=home("ue-ne","",208.68,-13.23,10.73,9.41,3,"f","oak",street=2,
           shape="hipped",porch="open",dormer="blind",windows="2222",h=3.43)
    aux(("ue-nw","s",216.1,-12.41,3.12,7.42,2,"f"),("ue-gg","g",217.66,-2.26,6.57,6.68,3,"s"))
    yard(b,(201.49,-43.48,242.15,1.68),3,-11.52,"picket")
    plot("beds",(222.64,-34.41,240.65,.87),(204.81,-27.21,218.83,-21.54))
    grove(203.21,-40.15,4,3.1,.1,3.66)
    grove(203.79,-34.68,4,3.34,-.04,4.02)
    grove(203.81,-29.93,4,3.16,.08,3.72)
    b=home("ue-s","",112.91,15.16,9.39,8.37,3,"s","pine",windows="3021",
           street=0,h=3.22,porch="veranda",dormer="window",shape="gable")
    aux(("ue-sa","a",120.35,22.42,6.03,3.94,3,"z"),("ue-ss","s",112.8,21.64,5.27,3.84,3,"s"))
    yard(b,(106.5,9.67,144.41,47.71),3,15.46,"wood",width=3.3,depth=1.5)
    plot("beds",(124.15,24.2,140.82,44.4))
    plant((117.74,28.77,4.55),(141.7,13.3,7.5),(145.64,29.22,6.34))
    grove(109.21,43.51,5,5.64,.96,5.29)
    b=home(7249270765,"u11",159.69,12.68,8.07,5.26,0,"r","straw",windows="2011",
           porch="plain",h=2.81,dormer="vent")
    aux(("ue-11s","s",154.55,12.91,2.12,4.47,3,"f"))
    yard(b,(144.92,8.17,169.89,47.35),0,162.39,"mesh",width=2.73,skip=(3,1,2),depth=1.59)
    fence("mesh",(169.89,8.17),(169.89,19.76),(185.66,21.51),(190,28.86),
          (185.13,44.46),(162.77,47.15),(144.92,47.35))
    plot("beds",(149,23.08,170.79,44.75),(171.32,25.71,181.58,43.44))
    b=home("ue-se","",208.74,16.62,10.42,9.34,3,"f","honey",windows="3221",
           street=0,h=3.32,porch="open",dormer="twin",ridge=1)
    aux(("ue-seb","s",207.06,23.71,5.92,3.06,3,"z"))
    yard(b,(201.87,8.7,225.45,48.16),3,17.54,"wire",skip=(1,))
    grove(213.53,35.56,4,3.59,-4.85,4.52)
    plant((207.82,38.96,6.82),(228.59,17.93,4.85))
    # The four corners of Ermak and Uralskaya contain different roof layouts.
    b=home(440,"e4",81.61,16.96,9.3,10.65,1,"z","jade",windows="2132",
           h=3.15,porch="veranda",dormer="twin",ridge=1,entries=[.33])
    aux(("e04b","s",81.81,24.21,9.22,3.08,1,"p"),("e04a","a",84.93,41.92,4.07,4.42,1,"z"))
    yard(b,(50,8.5,92.89,49.51),1,15.91,"picket",skip=(3,),tint="#a4a789")
    plot("beds",(54.37,31.51,78.87,40.54))
    grove(54.3,15.56,3,7.37,3.46,5.7)
    grove(53.72,46.2,5,6.54,.53,6.9)
    b=home("e-east","",118.39,79.53,15.86,9.88,2,"s","blue",street=2,
           windows="4213",h=3.27,porch="open",dormer="window",entries=[.32])
    aux(("e-eastb","s",128.15,79.75,2.67,11.33,1,"f"),
        ("e-easta","a",140.77,78.98,4.43,4.25,2,"s"))
    yard(b,(107.16,51.63,148.16,90.1),2,123.6,"wire",width=3.21,skip=(0,))
    plant((115,54.86,6.51),(121.83,59.12,6.72),(142.16,84.78,5.51),(108.24,70.93,4.72))
    b=home("e-middle","",179.01,82.66,7.23,8.38,2,"f","oak",windows="1121",
           street=2,h=3.12,dormer="vent",porch="plain")
    aux(("e-middleb","b",178.43,74.35,6.71,7.14,1,"s"),("e-middles","s",182.15,65.77,4.33,5.41,1,"s"))
    yard(b,(151.04,53.23,189.31,91.27),2,176.41,"wire",width=3.07,skip=(3,))
    plant((155.02,83.58,7.9),(161.9,75.23,5.7),(179.85,55.15,9.08),(188.39,59.61,6.1))
    b=home("e-west","",83.15,77.24,7.94,15.31,1,"s","aged",street=2,h=3.19,
           porch="plain",windows="2222",dormer="window",entries=[.84])
    aux(("e-westh","h",69.72,67.83,4.71,10.69,2,"w"),("e-westg","s",89.2,77.37,3.11,6.55,2,"f"))
    yard(b,(50,51.31,94.83,91.44),1,84.1,"wood",skip=(0,3,),width=3.84,via=((88.63,82.59),))
    plot("beds",(51.24,58.96,62.21,74.15),(63.73,60.08,67.71,74.89))
    plant((66.38,88.59,5.78),(62.7,87.05,6.51),(88.27,58.53,6.8))
    b=home(441,"e6",80.76,114.36,12.51,9.43,1,"s","straw",street=0,shape="hipped",
           h=3.47,porch="open",windows="3032",dormer="blind")
    aux(("e6b","b",81.24,124.98,12.34,10.74,1,"f"),
        ("e6s","s",89.77,122.42,3.5,6.05,1,"t"),("e6h","h",65.52,110.81,3.81,4.77,2,"w"))
    yard(b,(51.34,106.17,92.59,174.15),1,113.12,"wood",tint="#88755a",skip=(3,))
    plot("beds",(52.92,124.5,71.7,172.44),(72.6,136.5,90.31,172.44))
    plant((56.02,110.34,5.87),(72.48,169.48,4.57),(90.54,154.1,7.35),(57.1,124.7,5.83))
    lamps((95.48,-58.35),(94.93,42.32),(95.82,134.31),(94.2,188.11))


def timofeev():
    # West-facing timber houses. The covered outbuildings are as long as the
    # houses themselves in the linear plots along Timofeevskaya.
    b=home("t-west","",-180.89,-58.33,10.58,7.65,2,"f","russet",street=1,windows="2212",h=3.13,dormer="window")
    aux(("tw-b","b",-191.17,-58.14,9.32,7.54,2,"s"),("tw-g","g",-173.34,-57.42,3.87,6.47,1,"f"),
        ("tw-a","a",-190.47,-77.75,4.65,3.82,1,"z"),("tw-s","s",-170.92,-42,8.36,3.42,1,"s"))
    yard(b,(-198.2,-80.84,-167.01,-42.74),1,-51.38,"mesh",width=3.52,via=((-172.4,-52.9),))
    plot("beds",(-181,-80.14,-168.29,-65.04),(-188.84,-52.77,-175.67,-44.36),
         [(-216.59,-60.07),(-199.3,-61.91),(-199.3,-43),(-216.1,-42.93)])
    fence("wire",(-198.17,-62),(-216.63,-60.34),(-216.64,-42.41),(-198.2,-42.74))
    b=home("t-east","",-150.9,-43.85,8.15,5.58,3,"z","birch",
           windows="1021",h=3,porch="plain",dormer="vent")
    aux(("te-b","b",-141.25,-43.85,9.84,5.44,2,"f"),
        ("te-a","a",-145.66,-57.29,8.16,4.79,3,"s"),("te-s","s",-135.38,-57.63,7.21,4.57,1,"z"),
        ("te-g","g",-157.33,-57.67,4.08,6.18,3,"t"))
    yard(b,(-159.66,-81.99,-129.53,-39.67),3,-43.54,"picket")
    plot("beds",(-129.53,-52.84,-121.63,-43.76),(-117.1,-59.97,-107.35,-48.02))
    plot("orchard",(-156.65,-80.19,-146.37,-63.5))
    plant((-148.81,-66.74,4.7),(-151.85,-74.99,6),(-131.84,-68.41,9.1),
          (-123.45,-65.39,6.3),(-114.83,-69.47,8.94),(-151,-35.55,5.33))
    b=home("t-cross","",-179.97,-6.16,10.91,7.38,1,"f","pine",windows="3121",
           street=2,dormer="window",porch="veranda")
    aux(("tc-b","b",-189.58,-6.61,7.84,7.19,2,"f"),
        ("tc-a","a",-195.61,-10.81,4.02,5.78,1,"z"),("tc-g","g",-168.91,-13.49,4.46,6.11,1,"s"),
        ("tc-h","h",-204,-14.9,3.72,8.3,2,"w"),("tc-s","s",-203.94,-5.32,4.79,2.64,2,"s"))
    yard(b,(-210.73,-29.92,-167.4,.96),1,-5.61,"wood")
    plot("beds",(-176.95,-29.65,-167.73,-18.12),(-195.32,-26.31,-178.22,-16.42),
         (-190.55,-15.85,-177,-11.25))
    plant((-197.57,-23.32,6.07),(-181.95,-16.53,5.26))
    b=home(446,"t7",-148.99,-6.2,11.34,7.68,2,"z","blue",windows="3112",street=3,h=3.28,
           dormer="twin",entries=[.69],porch="open")
    aux(("t7b","b",-135.55,-6.46,14.81,7.47,2,"z"),
        ("t7e","s",-123.76,-6.71,7.55,6.51,1,"o"),("t7g","g",-156.71,-14.21,3.79,8.06,3,"z"),
        ("t7a","a",-144.32,-22.07,7.43,5.55,1,"s"),("t7s","s",-152.65,-26.52,4.09,3.18,3,"t"),
        ("t7h","h",-111.97,-9.8,5.16,2.89,3,"w"),("t7h2","h",-111.14,-5.04,4.99,2.65,3,"w"))
    yard(b,(-159.62,-30.63,-104.55,2.19),2,-151.61,"wood",width=3.29)
    plot("beds",(-123.7,-29.75,-106.11,-17.49),(-138.55,-34.86,-125.13,-28.57))
    path(2.67,"d",(-113,3.82),(-113,-1.36))
    plant((-137.04,-19.16,5.76),(-117.03,-24.83,4.35))
    b=home(445,"u6",-76.33,-10.17,10.63,8.78,2,"f","aged",h=3.12,porch="plain",windows="2122")
    aux(("u6b","b",-87.19,-10.29,10.19,8.68,2,"f"))
    yard(b,(-93.51,-16.22,-68.1,-.56),2,-75.68,"wire",skip=(0,),width=2.74)
    # Hut mapped at Uspenskaya 1 has no standing roof in recent imagery.
    build("ruin",444,-169.75,12.35,5.6,3.25,0,"s",custom="pad",
          address="Успенская улица, 1",height=.13,shape="flat",wall="#948e7e")
    plot("beds",(-205.27,26.69,-188.48,49.79),(-187.3,30.86,-171.34,45.16))
    fence("wire",(-166.81,19.33),(-166.63,42.51),(-171.94,42.39),(-172.51,49.87),(-206.9,50.66),(-206.64,19.89),(-201.4,19.89))
    aux(("tw-orch","s",-203.42,22.61,4.57,3.19,2,"f"),("tw-trace","r",-120.94,25,9.07,5.46,0,"s",-4,"flat",.71))
    plant((-191.65,21.16,5.6),(-184,21.27,6.1),(-179.9,19.87,4),(-146.32,27.61,5.4))
    b=home("t-lower","",-174.52,79.77,9.38,6.3,1,"f","pine",h=2.99,dormer="window",
           windows="2121",porch="plain")
    aux(("tl-a","a",-175.21,65.88,5.68,3.36,2,"f"),("tl-s","s",-166.86,76.43,2.85,4.82,1,"s"))
    yard(b,(-191.64,61.42,-165.96,89.32),1,85.36,"wire",via=((-167.41,85.08),(-169.03,84.79)),depth=1.07)
    grove(-170.79,105.94,4,-4.69,1.2,6.46)
    plot("soil",(-190.51,91.87,-178.2,99.31))
    b=home("t-ural","",-112.18,90.53,10.99,10.77,2,"f","straw",
           windows="3122",shape="hipped",porch="plain",h=3.37)
    aux(("tu-s","s",-120.95,86.84,5.64,6.64,3,"s"),("tu-h","h",-111.25,101.87,6.54,2.33,1,"z"),
        ("tu-a","a",-149.83,92.9,6.05,3.74,3,"z"),("tu-o","s",-135.42,85.45,3.11,3.26,1,"t"))
    yard(b,(-150.98,69.5,-101.25,106.74),1,98.11,"wire",via=((-105.39,97.86),),depth=1.75)
    b=home("t-end","",-108.36,124.49,7.49,17.29,1,"f","aged",windows="1212",ridge=1,
           porch="plain",h=3.17)
    yard(b,(-151.82,110.67,-102.87,139.41),1,126.97,"wire",width=2.5,skip=(0,),depth=1.36)
    plot("beds",(-145.04,115.53,-126.81,132.45))
    b=home(447,"t2",-176.19,179.03,11.57,7.25,1,"t","oak",windows="2122",h=3.11,porch="plain")
    aux(("t2b","b",-186.37,179.08,8.12,7.54,2,"t"),
        ("t2g","g",-166.31,180.26,4.41,5.89,2,"z"),
        ("t2n","b",-179.43,163.94,14.89,5.41,1,"f"),("t2a","a",-184.52,189.57,12.31,6.78,3,"f"),
        ("t2s","s",-166.99,189.44,7.37,5.57,1,"s"),("t2e","s",-146.48,187.54,6.41,4.58,3,"z"))
    yard(b,(-193.32,160.63,-162.24,193.17),1,171.34,"wood",via=((-169.82,171.97),),depth=.93)
    plot("beds",(-214.27,153.12,-201.11,180.85))
    fence("wire",(-216.28,153.11),(-199.69,152.04),(-196.68,179.96),(-213.89,180.81),(-216.28,153.11))
    # Narrow transverse link from the western gravel road to the last yard.
    road(3.01,(-229.49,198.75),(-208.71,198.35),(-192.93,197.33),(-175.32,197.67),(-159.42,195.78))
    road(2.81,(-198.95,197.82),(-197.55,184.6),(-197.6,169.92),(-200.05,155.44))
    b=home("t-farm","",-182.65,211.85,13.73,8.41,0,"f","gray",street=0,h=3.36,
           windows="3132",porch="open")
    aux(("tf-n","g",-190.4,202.85,6.92,3.29,0,"z"),("tf-g","g",-191.62,210.99,3.42,6.13,3,"z"),
        ("tf-a","a",-165.41,209.92,7.47,6.51,1,"p"),("tf-s","s",-169.64,217.91,5.95,7.31,1,"s"),
        ("tf-b","b",-194.36,220.91,13.77,7.19,3,"s"),("tf-h","h",-176.35,220.93,3.38,6.18,0,"w"),
        ("tf-w","s",-148.29,215.65,4.61,4.97,3,"z"),("tf-e","s",-161.08,223.6,5.74,3.81,1,"f"))
    yard(b,(-202.52,200.48,-159.93,230.34),0,-196.1,"wood",width=3.61,via=((-195.74,206.65),(-186.5,206.59)),depth=.83)
    plot("beds",(-200.91,230.91,-176.41,278.39),(-174.37,232.82,-153.11,274.47))
    plant((-171,199.82,7.2),(-182.99,225.48,5.96))
    lamps((-168.74,-36.28),(-156.45,13.63),(-166.81,53.28),(-155.11,131.5),(-159.85,187.19))


def ural():
    # The west end bends around two side-by-side plots and meets Timofeevskaya.
    b=home("r03","r3",-81.21,122.17,8.72,15.12,1,"p","oak",street=0,h=3.04,
           porch="open",dormer="blind",windows="3111",angle=-3)
    aux(("r03g","g",-73.48,109.8,5.11,3.37,0,"f"),("r03s","s",-82.88,131.57,5.6,3.1,1,"f"))
    yard(b,(-86.94,106.81,-47.53,149.13),0,-69.45,"wire",via=((-69.4,114.52),(-73.1,121.65)))
    plot("beds",(-72.19,118.56,-49.31,145.95))
    b=home(442,"r5",-14.67,117.44,9.77,8.61,1,"b","birch",street=0,h=3.48,
           windows="3222",entries=[.34],dormer="twin",porch="veranda",ridge=1,shape="mansard",rise=3.29)
    aux(("r05b","b",-15.16,127.15,9.26,10.12,1,"n"),
        ("r05s","s",-23.48,116.46,7.04,6.36,0,"f"),("r05h","h",-31.29,116.88,2.25,5.81,0,"w"),
        ("r05g","g",4.32,123.78,8.05,12.81,0,"z"),("r05a","a",11.66,113.69,5.34,6.57,2,"s"))
    yard(b,(-47.53,109.14,15.84,173.88),0,-5.47,"mesh",skip=(3,))
    plot("beds",(-43.67,124.83,-32.64,135.71),(-43.72,136.41,-28.19,170.55))
    plot("yard",(-9.13,118.41,-.89,137.2))
    plot("orchard",(-26.51,140.77,-10.18,164.14))
    path(3.36,"g",(4.3,102.26),(4.3,109.55),(4.29,117.08))
    grove(-23.53,150.2,3,4.95,-.2,4.22)
    grove(-23.77,157,3,4.46,-.05,4.14)
    plant((-48.9,110.81,6.71),(-45.81,127.55,6.17),(-53.31,175.38,5.57),(-47.7,174.7,6.5),
          (-20.53,133.52,7.37),(12.53,106.68,7.71),(46.43,90.26,12.34,1))
    # The plot just west of Ermak reaches all the way to the lower vegetable beds.
    plot("grass",(17,109.52,50.85,173.83))
    fence("wire",(15.87,174.11),(50.91,174.12),(50.91,111.94))
    b=home(443,"r6",-14.69,86.45,7.3,7.37,1,"n","blue",street=2,h=3.06,porch="plain",
           dormer="window",ridge=1,windows="1231")
    aux(("r06b","b",-15,77.8,6.79,8.83,1,"p"),("r06s","s",-37.23,91.37,3.62,3.14,2,"t"))
    yard(b,(-49.83,55.65,-5.75,93.48),2,-8.63,"mesh",width=3.16)
    fence("wire",(-91.67,56.3),(-50.35,55.75),(-50.34,94.15),h=.85)
    plot("orchard",(-89.81,63.56,-55.97,90.6))
    grove(-81,81.06,4,4.87,.14,5.33)
    grove(-32.51,57.84,3,5.88,1.48,5.71)
    plant((-42.15,70.18,4.4),(-8.9,65.64,6.7))
    # South row beyond Ermak.
    b=home("r09","r9",113.07,114.54,9.06,9.18,3,"f","oak",street=0,h=3.5,
           shape="hipped",windows="3122",porch="open")
    aux(("r09b","b",123.37,114.46,10.14,9.23,2,"s"),
        ("r09s","s",112.96,126.9,8.43,11.37,1,"o"),("r09g","g",140.71,110.59,7.93,7.67,0,"f"))
    yard(b,(106.75,105.52,147.67,151.81),3,114.63,"wood",width=3.17,depth=1.32)
    plot("beds",(119.84,123.04,144.45,150.72),(124.29,151.94,148.97,155.72))
    b=home("r11","r11",173.77,113.12,12.05,9.82,0,"z","jade",windows="2122",
           porch="veranda",dormer="window",h=3.27,entries=[.32])
    aux(("r11e","s",182.53,117.2,4.71,6.75,1,"z"),("r11g","g",184.28,108.94,4.38,4.86,0,"s"),
        ("r11a","a",159.7,124.62,11.07,6.38,2,"f"),("r11b","b",162.66,114.4,7.38,7.54,3,"s"),
        ("r11h","h",156.06,111.66,3.42,5.8,0,"w"),("r11s","s",183.02,124.4,5.31,4.07,1,"z"))
    yard(b,(148.92,105.55,187.37,151.09),0,171.72,"metal",tint="#788888",width=2.7)
    plot("beds",(150,119,154.2,132.16),(153.12,131.87,168.42,150.14),(169.83,129.2,182.5,149.16))
    plant((147.38,128.06,5.14),(174,153.31,7.37),(183.76,146.57,6.49),(181.69,141.91,4.74))
    b=home(432,"r13",208.94,115.89,7.92,16.58,1,"s","aged",street=0,porch="plain",
           h=3.12,dormer="blind",windows="4212",ridge=1)
    aux(("r13s","s",222.2,109.55,6.35,3.38,1,"t"))
    yard(b,(204.04,105.71,237.04,126.17),0,216.28,"wire",width=2.71)
    plot("beds",(217.14,112.03,233.35,124.35))
    plant((228.42,138.91,5.52),(219.92,147.1,7.2),(204.87,151.08,6.28))
    b=home("r14","r14",207.22,84.29,8.37,11.01,3,"f","pine",street=2,
           shape="hipped",porch="veranda",h=3.35,dormer="blind",windows="1232")
    aux(("r14n","b",207.69,73.95,9.29,8.63,3,"f"),("r14g","g",218.36,86.95,5.51,5.03,2,"s"),
        ("r14a","a",226.67,84.97,4.23,5.33,2,"w"),("r14h","h",216.59,60.03,3.12,6.79,0,"z"))
    yard(b,(200.71,50.5,254.44,90.66),3,84.52,"picket",width=3.28)
    plot("beds",(218.26,52.77,249.73,75.63),(233.68,76.57,249.39,88.58))
    plant((246.69,56.42,5.82),(251.62,78.63,7.47),(269.24,82.35,6.21),(257.85,51.09,8.84))
    b=home(431,"r15",285.46,112.37,12.16,8.47,0,"s","red",street=0,h=3.63,
           shape="hipped",porch="open",windows="2222",dormer="blind")
    aux(("r15b","b",285.78,121.67,11.56,9.05,3,"f"),("r15g","g",275.37,113.49,7.09,8.12,0,"b"))
    yard(b,(245.63,104.93,296.19,128.96),0,285.51,"mesh",width=3.31)
    plot("beds",(246.61,109.2,256.83,124.18),(259.31,117.17,268.48,126.09))
    aux(("r15h","h",265.28,111.49,3.51,6.71,0,"w"))
    plant((254.61,107.53,5.67),(300.71,138.69,5.47),(308.12,113.53,6.07),(314.89,115.52,7.1),
          (330.78,131.51,5.8),(359.34,117.62,4.4),(368.9,107.92,9.03))
    # A narrow cultivated clearing fronts the timber cluster opposite no. 15.
    grove(286.48,73.5,6,.75,-4.52,6.42)
    grove(275.61,23.72,7,5.54,1.21,5.49)
    plant((271.86,57.8,10.84),(279.32,57.16,9.64),(284.16,54.35,10.5),(305.3,34.14,8.15))
    b=home("r18","r18",353.42,81.33,16.3,9.45,2,"f","gray",street=2,porch="open",
           h=3.12,dormer="window",windows="3221")
    aux(("r18n","b",342.36,75.82,5.27,17.61,3,"z"),
        ("r18e","b",359.28,71.33,4.96,9.72,1,"z"),("r18eg","g",365.2,74.31,5.21,5.96,1,"s"),
        ("r18a","a",336.52,78.35,5.2,5.48,3,"f"),("r18h","h",330.34,76.91,5.69,2.85,0,"w"),
        ("r18s","s",334.11,88.05,6.52,3.48,2,"f"))
    yard(b,(317.86,40.55,368.43,91.33),2,349.18,"wire",width=3.29)
    plot("beds",(319.9,42.14,348.83,59.72),(321.38,61.55,336.35,73.21))
    plant((318.93,59.76,6.48),(320.73,76.37,4.44),(361.53,88.6,5.39))
    b=home("r19","r19",381.16,114.88,9.94,10.17,0,"s","aged",street=0,shape="hipped",
           h=3.41,porch="open",windows="2122",dormer="blind")
    yard(b,(372.3,105.53,398.81,139.5),0,384.64,"wire",width=3.28,skip=(1,2))
    aux(("r19a","a",388.27,118.22,3.37,4.77,1,"s"))
    plant((373.99,123.18,5.9),(390.34,128.77,4.8))
    b=home("r20","r20",400.36,85.31,15.78,8.27,2,"s","oak",street=2,h=3.33,
           windows="3221",porch="veranda",dormer="window",entries=[.39])
    aux(("r20n","b",391.23,76,14.11,8.35,0,"f"),("r20e","b",411.54,78.46,6.17,13.26,3,"f"),
        ("r20g","g",389.04,85.65,6.19,9.44,2,"z"),("r20a","a",416.08,88.1,5.24,5.02,2,"s"),
        ("r20s","s",419.02,93.21,5.39,2.64,1,"z"))
    yard(b,(381.59,37.23,421.92,92.24),2,402.03,"mesh",width=3.39)
    plot("beds",(385.61,45.92,394.56,55.02),(404.67,43.4,415.8,54.13),(405.12,56.36,415.61,66.76),
         [(374.71,22.31),(408.95,17.41),(412.66,29.47),(377.67,35.04)])
    for j in range(5):
        aux(("r20green"+str(j),"h",402.15,46.29+j*3.07,5.23,2.27,3,"w"))
    for j in range(3):
        aux(("r20west"+str(j),"h",393.52,58.14+j*3.91,7.74,2.31,3,"w"))
    grove(418.46,37.3,5,.39,5.48,6.2)
    grove(386.94,37,6,5.24,-.23,5.84)
    plant((373.43,28.43,10.56),(379.44,32.98,5.43),(419.5,68.67,6.1))
    aux(("r21","r",443.86,114.69,11.83,5.44,0,"s",-4,"flat",.86))
    path(1.27,"p",(444.79,100.48),(445.52,107.49),(445.26,111.24))
    lamps((-70.27,94.06),(-25.29,105.42),(24.5,94.03),(61.31,94.29),(135.41,104.34),
          (184.11,104.8),(224.95,93.41),(286.42,92.67),(331.72,92.8),(376.51,92.32),(414.38,103.85))


def malogor():
    # Two cabins sit at the end of separate lanes by the edge of the wood.
    b=home("g01","g1",506.43,-15.16,9.66,10.86,2,"s","honey",h=3.33,
           porch="open",shape="hipped",dormer="blind",windows="2322",angle=-13)
    aux(("g01b","b",515.7,-16.52,7.25,14.94,2,"f",-13),
        ("g01s","s",529.6,-15.33,7.35,3.74,2,"z",-13),
        ("g01h","h",521.78,-22.7,2.25,5.14,2,"w",-13))
    yard(b,(498.23,-31.8,548.78,-6.19),2,507.85,"wood",width=3.49)
    plot("beds",[(525.71,-30.24),(546.49,-34.33),(547.94,-20.43),(527.98,-17.72)])
    grove(504.56,-30.91,3,8.6,-.51,6.45)
    aux(("g01-ruin","r",508.71,12.9,8.35,7.74,0,"s",-15,"flat",1.04))
    b=home(413,"g4А",569.82,-80.53,7.93,9.67,1,"586f85","aged",street=2,
           h=3.03,dormer="window",angle=24,windows="2131",porch="plain")
    aux(("g04b","b",573.53,-89.45,9.98,8.26,1,"s",24),
        ("g04h","h",564.14,-95.47,3.23,8.63,0,"w",115),("g04a","a",585.85,-117.92,5.23,3.13,2,"z",24))
    plot("beds",[(557.39,-101.67),(574.31,-116.98),(586.21,-109.78),(576.4,-93.54)],
         [(548.34,-99.71),(563.55,-91.68),(560.32,-86.74),(546.54,-93.19)])
    fence("wood",(573.72,-71.86),(555.24,-76.58),(553.43,-88.21),(542.54,-93.1),
          (549.64,-111.35),(566.91,-128.22),(589.31,-111.12),(585.61,-93.47),(581.22,-86.93))
    fence("picket",(581.22,-86.93),(578.15,-82.04),h=1.08)
    path(1.42,"p",(575,-78),(573.69,-78.76))
    clear((540,-91),(553,-120),(568,-130),(589,-114),(581,-78),(566,-72))
    grove(550.1,-108.49,4,4.74,-4.59,5.38)
    b=home("g-last","",603.87,-109.35,11.06,10.08,2,"f","straw",shape="hipped",h=3.57,
           porch="veranda",dormer="blind",windows="2122",angle=24.2)
    aux(("g-lastb","b",614.7,-105.18,10.83,8.89,2,"f",24.2),
        ("g-lasts","s",625.67,-109.74,6.22,4.13,2,"s",24),
        ("g-lasta","a",602.17,-86.73,7.74,4.16,3,"z",16))
    plot("beds",[(586.78,-139.53),(613.82,-129.14),(608.03,-119.15),(579.51,-130.32)],
         [(585.47,-91.76),(593.43,-103.96),(599.46,-100.25),(590.28,-89.11)])
    fence("wire",(592.53,-119.91),(630.13,-106.22),(620.93,-84.62),(611.72,-85.51))
    path(2.87,"d",(609,-81.1),(609.48,-91.21),(603.44,-98.7),(601.66,-103.73))
    # Twin field track visible across the clearing to the lower fork.
    road(2.85,(569.99,-60.78),(574.06,-61.84),(586.48,-57.05),(606.88,-43.74),
         (621.1,-36.38),(651.49,-23.04),(677.22,-11.16),(690.58,-5.71),(701.32,4.47))
    road(2.47,(575,-78),(588.25,-81.62),(603.51,-81.64),(609,-81.1))
    road(2.71,(557.16,-15.85),(563.2,-11.67),(568.34,.03),(577.57,10.19),(595.55,18.62),
         (620.07,19.4),(639.74,8.69),(668.71,7.38))
    aux(("g-hill","r",642.85,-98.6,6.48,5.29,2,"s",21.7,"flat",1.43))
    plant((647.93,-97.94,5.5),(665.58,-40.61,4.16),(659.72,-29.68,5.42),(633.25,-42.34,4.17))


def end():
    # The eastern part of Uralskaya has narrow strips running back from the
    # clay street. Long blue-roofed galleries belong to the house behind them.
    b=home("r-field","",484.55,80.55,13.56,9.61,2,"s","aged",windows="3221",h=3.39,
           porch="veranda",dormer="twin",entries=[.71])
    aux(("rf-b","b",485.15,56.79,12.84,5.76,2,"s"),("rf-g","g",489.13,68.31,6.86,7.31,1,"s"),
        ("rf-s","s",469.43,82.95,4.14,7.13,2,"f"))
    yard(b,(464.55,50.83,497.59,91.39),2,481.86,"wire",width=3.44)
    plot("soil",(473.22,56.37,478.09,74.29))
    plot("yard",(437.3,66.35,461.81,76.48))
    b=home("r-blue","",518.07,81.69,10.08,11.42,2,"f","birch",windows="3122",
           shape="hipped",dormer="blind",porch="plain",h=3.66)
    aux(("rb-e","b",529.1,81.86,10.92,8.72,2,"f"),
        ("rb-n","b",527.22,72.15,7.35,9.85,3,"n"),("rb-s","s",519.58,72.77,5.23,3.58,3,"f"),
        ("rb-g","g",543.25,83.47,4.05,6.32,2,"z"))
    yard(b,(503.97,49.68,564.34,90.76),2,518.74,"wood",width=3.6,tint="#937459")
    plot("beds",(526.97,48.03,564,65.3),(509.82,53.64,524.18,67.08))
    grove(535.84,48.31,5,5.66,-.61,5.81)
    plant((506.48,71.49,6.25),(507.15,80.15,5.16),(547.85,76.48,6.43),(560.22,87.51,7.27))
    b=home(430,"r23",502.99,116.5,14.43,6.73,0,"f","oak",street=0,h=3.09,
           windows="2111",porch="open",dormer="vent",angle=4)
    aux(("r23g","g",513.34,113.91,5.78,8.44,0,"b"),
        ("r23b","b",513.37,124.12,6.43,8.21,2,"f"),
        ("r23s","b",522.05,129.75,9.55,6.84,1,"b"),("r23w","b",489.44,120.15,5.04,13.04,3,"s"),
        ("r23h","h",480.84,128.29,2.51,6.68,0,"z"),
        ("r23a","a",474.12,122.57,5.54,3.55,2,"s"),("r23t","s",529.27,112.63,4.71,2.14,2,"z"),
        ("r23sh","h",524.86,145.24,5.28,3.29,1,"w"))
    yard(b,(466.13,106.31,548.51,143.16),0,501.36,"wood",width=3.62,skip=(2,))
    fence("wire",(466.13,143.16),(468.51,146.54),(484.93,144.57),(485.41,130.24))
    fence("mesh",(548.51,143.16),(548.52,155.72),(529.39,156.03),(517.06,138.37))
    plot("beds",(527.27,118.07,547.92,141.37),[(471.4,147.59),(485.23,145.84),(487.33,131.18),(496.85,130.11),(495.38,162.11),(472.89,160.51)])
    plant((485.27,108.39,7.39),(481.33,107.88,6.8),(472.45,137.58,4.6),(479.93,139.15,4.02),
          (505.09,132.6,5.11),(530.24,110.12,5.26))
    # Large covered barn with blue-roofed rooms in the yard opposite no. 27.
    b=home("r28","",608.13,83.8,7.73,13.37,3,"s","jade",windows="1022",ridge=1,
           street=2,porch="plain",h=3.23,entries=[.66])
    aux(("r28b","b",624.65,84.7,24.58,10.97,2,"k",2.16,"gable",3.74),
        ("r28a","a",612.19,66.71,5.57,6.29,3,"b"),
        ("r28g","g",603.41,96.2,10.21,4.19,2,"b"),("r28e","s",609.26,73.25,5.48,6.4,1,"z"),
        ("r28w","g",600.55,86.63,6.49,5.9,3,"b"),("r28s","b",639.88,88.39,4.91,13.73,3,"z"),
        ("r28n","s",640.57,78.65,5.35,4.44,1,"z"),("r28ga","g",652.52,93.37,6.86,10.68,2,"z"))
    yard(b,(590,58.74,644.62,97.3),2,594.06,"mesh",width=3.54,via=((594.1,81.11),),skip=(0,))
    fence("wire",(590,58.74),(586.16,28.24),(623.38,18.2),(625.02,29.37))
    fence("wire",(644.62,97.3),(660.91,97.57),(664.81,12.28),(638.51,11.41),(634.72,21.36))
    plot("beds",(592.19,33.6,608.3,57.89),(635.02,22.44,658.8,57.61),(607.88,19.8,623.18,54.21))
    plot("yard",(618.16,61.73,631.28,77.66))
    path(3.17,"d",(621.22,74.85),(624.68,56.74),(629.91,32.26),(631.3,23.25),(638.15,9.59))
    path(2.85,"g",(652.71,101.57),(652.64,98.81))
    plant((644.72,66.4,5.38),(648.74,72.15,6.2),(656.64,77.76,6.94),(620.16,95.12,4.82))
    build("ruin",414,674.2,82.62,13.76,8.83,2,"s",height=.75,
          address="Уральская улица, 30",wall="#8a7768",shape="flat")
    plot("soil",(665.87,77.48,683.57,89.48))
    plant((665.44,88.95,7.1),(678.01,91.77,6.78),(682.94,80.66,5.2),(682.63,95.41,7.23),
          (660.58,84.43,6.03),(663.06,67,5.98))
    # The paired cottages at 25, 27 and 29 have parallel roofs but different
    # rear rooms, doorways and pitches. Keep their gardens separate.
    b=home(429,"r25",582.34,117.87,16.19,7.59,0,"f","pine",windows="3122",
           porch="open",dormer="window",h=3.36,entries=[.31],angle=2)
    aux((427,"s",570.91,124.81,5.95,7.54,3,"f"),
        (428,"s",591.49,127.5,4.68,7.62,1,"s"),("r25a","a",564.81,123.81,4.76,5.28,0,"z"),
        ("r25b","b",576.82,128.97,5.29,9.13,2,"f"),("r25w","s",565.73,131.13,7.42,3.51,2,"z"),
        ("r25h","h",589.24,137.28,2.14,5,2,"w"))
    yard(b,(560.9,109.32,599.16,150.46),0,579.7,"wood",width=3.78)
    plot("beds",(580.38,124.55,587.61,149.17),(574.62,134.63,578.86,148.94),(590.73,133,597.64,146.84))
    plot("soil",(564.84,151.14,577.72,178.42),(578.98,154.49,590.92,180.1))
    plant((567.64,112.06,5.55),(577.88,110.96,4.7),(593.18,110.86,5.8))
    b=home(426,"r27",620.95,119.28,15.52,7.04,0,"f","oak",windows="3121",entries=[.66],
           porch="veranda",dormer="window",h=3.25,angle=1.58)
    aux((425,"s",611.07,126.95,4.31,7.43,3,"f"),("r27b","b",629.84,128.14,5.81,8.73,1,"s"),
        ("r27a","a",605.46,127.43,4.79,7.53,0,"f"),("r27s","s",617.35,127.69,5.71,5.54,2,"z"),
        ("r27h","h",616.75,147.97,2.51,6.28,0,"w"),("r27h2","h",623.81,148.7,2.55,6.57,0,"w"))
    yard(b,(599.16,110.31,638.05,153.61),0,623.84,"picket",width=3.57,skip=(3,))
    plot("beds",(603.8,135.51,613.9,150.75),(616.3,132.41,627.5,138.96),(626.61,145.56,636.41,151.48))
    plot("soil",(600.51,155.16,639.55,202.09))
    grove(607.81,112.05,3,4.35,.47,4.18)
    plant((633.65,111.47,6.79),(636.44,118.72,4.46),(607.2,136.17,5.62))
    b=home(424,"r29",661.53,121.15,15.94,8.39,0,"f","straw",windows="4122",
           porch="open",dormer="twin",h=3.28,entries=[.38],angle=2.55)
    aux((420,"g",642.13,118.76,7.52,11.97,0,"p"),(422,"s",648.75,130.62,5.25,7.09,2,"z"),
        (423,"b",672.64,129.24,5.43,9.19,2,"s"),(421,"b",678.87,121.16,5.68,14.95,3,"f"),
        ("r29w","s",651.4,120.13,3.76,6.86,0,"b"),("r29e","s",679.84,132.58,4.89,6.97,1,"z"))
    yard(b,(638.05,111.71,684.21,154.73),0,661.51,"metal",tint="#96725e",width=3.48,
         skip=(3,))
    plot("beds",(653.7,127.07,660.4,151.14),(661.84,128.38,667.36,146.83),(669.57,138.81,679.11,147.4))
    plot("soil",(661.81,155.31,689.67,178.63))
    fence("wire",(658.04,155.77),(658.81,199.23),(691.22,199.83),(690.39,153.5),(684.23,153.5))
    grove(662.42,183.14,4,6.05,-.33,3.68)
    plant((676.51,189.1,4.17),(685.46,186.35,4.39),(686.18,193.16,4.91),
          (652.18,112.71,5.37),(662.41,114.28,5.81),(669.34,113.25,6.29))
    # Narrow, staggered lanes beyond the official road end, around 31 and 32.
    road(3.25,(688.9,104.5),(687.71,115.72),(687.18,128.82),(688.23,140.22),(689.28,151.32))
    b=home(419,"r31",700.81,126.78,7.65,17.74,3,"f","aged",street=0,windows="2113",
           h=3.24,porch="open",ridge=1,entries=[.65])
    aux((416,"g",709.63,113.48,6.77,4.83,0,"s"),(417,"s",709.53,140.72,7.81,3.56,0,"f"),
        (418,"g",696.56,144.74,10.88,5.83,3,"w"),("r31a","a",716.55,124.25,7.85,5.42,0,"t"),
        ("r31e","s",708.93,119.12,6.27,3.29,0,"f"),("r31w","s",700.04,139.31,6.97,3.18,1,"z"))
    yard(b,(691.01,109.57,720.77,152.64),3,123.13,"wood",width=3.6)
    plot("beds",(704,154.14,730.54,182.83))
    b=home(776913467,"r32",703.39,83.08,7.52,15.07,3,"s","russet",street=2,
           windows="2122",h=3.2,porch="veranda",ridge=1)
    aux((415,"a",711.13,76.45,6.94,4.32,3,"f"),
        ("r32n","s",702.99,71.35,6.79,6.9,3,"f"),("r32e","g",709.47,97.1,6.83,11.17,2,"s"),
        ("r32s","s",711.79,84.68,6.39,6.48,1,"t"),("r32h","h",714.9,60.88,3.31,6.55,0,"w"),
        ("r32sx","s",705.83,46.38,4.29,4.4,3,"s",-5))
    yard(b,(696.67,66.41,717.81,102.33),3,84.56,"picket",width=3.27)
    plot("beds",(700.11,53.18,711.63,66.27),(729.21,45.31,766.68,79.32))
    plot("yard",(696.68,91.6,705.15,101.21))
    fence("wire",(697.67,66.39),(700.93,51.43),(716.45,50.76),(718.01,66.41))
    lamps((453.56,92.64),(493.86,95.06),(536.03,98.07),(576.18,98.15),(628.61,97.76),
          (671.17,99.41),(694.08,110.04))


def farm():
    # The long roof by the turning loop is broken at the east end. The field
    # beyond has a small group of pale rectangular covers visible in two eras.
    road(3.01,(110.89,194.34),(118.12,191.14),(134.94,180.5),(146.69,179.41),
         (160.23,180.25),(171,182.4),(181.26,178.51),(190.78,170.42),(195.74,160.13),(196.69,136.6),(196.6,98.6))
    path(3.05,"g",(128.19,223.13),(133,216.05),(145.48,215.32),(157.9,214.03))
    plot("gravel",[(125.18,191.34),(159.98,184.52),(160.6,216.45),(130.83,220.36),(124.03,209.16)])
    clear((119.43,187.46),(181.38,172.12),(195,174.46),(193.7,199.3),(173.4,212.74),(126.88,223.4))
    build("farm","loop",147.08,196.62,29.41,9.52,3,"k",height=3.95,wall="#b5ac96",
          custom="loop",shape="gable")
    aux(("loop-remain","r",143.84,206.42,20.16,8.64,2,"s",0,"flat",.91),
        ("loop-s","r",119.85,175.46,6.84,7.88,3,"s",0,"flat",.34))
    plant((125.6,185.17,4.1),(121.83,202.4,4.18),(154.27,177.71,4.6))
    # Compound west of Ermak and the phone tower access.
    b=home("farm-home","",84.1,184.44,8.24,5.78,1,"s","gray",h=3.06,
           windows="2121",dormer="vent",porch="plain")
    yard(b,(72.08,178.22,92.77,196.51),1,184.71,"wood",width=3.52,skip=(0,2))
    plant((74.12,191.7,9.62),(76.45,196.99,8.76),(83.91,194.6,8.49),(91.01,192,4.72))
    aux(("farm-s","s",91.27,203.69,3.31,6.32,1,"b"),
        ("farm-b","f",70.68,239.68,12.53,22.71,1,"f",1.4,"gable",4.09),
        ("farm-n","b",69.16,225.37,8.29,4.48,1,"z"),("farm-e","s",78.41,239.32,2.44,3.81,1,"p"),
        ("farm-oa","s",40.31,227.39,5.16,6.65,1,"b"),
        ("farm-w","b",11.7,229.42,5.59,8.04,1,"z",2.81),
        ("farm-ww","s",9.79,248.01,4.28,10.05,1,"f",7.5),
        ("farm-bb","s",35.74,252.28,6.31,3.58,0,"z"),
        ("farm-bw","s",24.57,251.63,6.09,3.18,0,"s"),("farm-r","r",59.65,212.09,12,6.27,1,"s",9.8,"flat",.85),
        ("farm-h","b",-8.51,266.63,6.71,5.73,1,"z",4.3))
    fence("wood",(92.77,196.51),(92.77,208.12),(94.34,211.55),(94.76,233.26))
    fence("mesh",(94.76,237.32),(94.74,254.32),(65.62,260.76),(42.43,258.65),(21.15,256.3))
    fence("wood",(94.76,233.26),(94.76,237.32),gate=True)
    fence("wire",(21.15,256.3),(19.51,239.03),(22.05,234.12),(45,231.82),(53.26,236.47),(54.78,259.33))
    plot("soil",(24.98,235.83,37.12,248.73))
    plot("yard",(80.08,229.58,94.29,243.66))
    path(2.78,"g",(97.87,235.46),(94.61,235.28),(82.17,235.62))
    plant((79.94,229.03,4.71),(84.3,223.59,4.13),(79.47,246.41,4.09),(80.25,254.03,4.89))
    path(1.48,"p",(101.03,310.41),(87.4,309.21),(65.87,300.12),(50.65,294))
    clear((52,215.1),(94.55,214.29),(95.54,254.57),(65.66,260.81),(53,257.81))
    clear((42,282),(58,282),(59,297),(41,297))
    # The 2005 winter view identifies the old cowshed foundations. Follow the
    # exposed concrete and wall segments instead of reconstructing lost roofs.
    plot("beds",[(143.06,298.01),(170.37,294.14),(172.71,310.06),(145.4,313.53)])
    aux(("plant-e","r",250.91,272.55,12.13,5.38,2,"s",4,"flat",.96),
        ("plant-n","r",313.39,215.24,13.82,19.88,2,"s",8,"flat",.69),
        ("plant-r","r",368.06,280.47,14.06,13.46,3,"s",2,"flat",1.19),
        ("plant-w","r",10.34,424.59,21.96,13.91,1,"s",3.34,"flat",1.35))
    build("ruin","slab",56.95,378.98,34.22,12.57,3,"s",6.22,custom="slab",height=.41,
          wall="#b8b4a4",shape="flat")
    build("ruin","yard",253.41,401.93,72.41,22.47,3,"s",1.17,custom="yard",height=.85,
          wall="#b0a28d",shape="flat")
    build("farm","hangar",48.93,451.91,37.27,13.44,1,"p",6.2,custom="hangar",height=4.17,
          wall="#837565",shape="gable",name="Ангар")
    path(2.82,"d",(263.73,291.3),(260.48,283.47),(257.88,278.84),(255.18,276.71))
    path(2.76,"d",(338.31,277.13),(346.26,277.45),(355.19,280.24),(360.7,280.59))
    path(2.57,"d",(345.33,277.14),(351.67,285.44),(372.83,294.61),(378.37,298.78))
    path(2.66,"g",(104.66,392.92),(95.4,391.53),(93.55,368.37),(90.91,356.29))
    path(2.92,"d",(103.44,351.13),(82.39,349.59),(37.62,348.95),(6.16,346.33))
    path(3.32,"g",(96.97,452.83),(84.77,451.47),(75.75,452.02),(68.13,453.78))
    path(2.5,"d",(68.2,463.92),(26,459.62),(17.54,450.67),(15.42,436.69))
    plot("concrete",[(68.78,446.52),(72.91,447.01),(71.8,460.91),(67,460.55)])
    plot("soil",(218.18,391.49,288.74,412.08),(353.75,277.46,360.49,290.56))
    grove(211.22,246.34,10,7.09,-.46,5.37)
    grove(220.26,258.76,7,5.9,-.55,6.42)
    grove(363.69,253.12,9,7.36,.28,6.15)
    grove(365,267.42,7,5.77,-.47,4.73)
    grove(211.83,384.79,12,7.16,-.33,6.11)
    grove(216.18,416.06,8,9.1,-.22,4.17)
    grove(214.21,442,12,7.05,.36,5.22)
    grove(213.74,455.47,12,6.48,.49,4.67)
    grove(32.53,431.53,7,6.67,1.59,7.88)
    grove(25.09,463.52,6,4.7,1.67,6.4)
    plant((42.45,390.37,5.13),(53.4,387.48,5.45),(26.13,415.17,4.92))
    lamps((95.91,228.4),(109.21,280.12),(98.23,322.67),(101.26,360.41),(102.75,413.31))


def quarry():
    # Sand and gravel are exposed only on the bank and two islands at the
    # mapped water level. The original 260527431 ring is mostly flooded.
    frame("q")
    dry = [
        ("gravel",[(15,73),(45,73),(73,44),(95,31),(124,17),(143,19),(138,31),
                   (118,31),(103,44),(89,59),(85,70),(91,88),(98,98),(87,103),
                   (65,103),(61,114),(47,113),(40,130),(29,153),(12,173),
                   (2,185),(-4,183),(-9,171),(13,134),(17,121),(41,87)]),
        ("gravel",[(25,151),(34,117),(48,102),(51,113),(41,136)]),
        ("sand",[(-4,327),(15,309),(18,329),(8,351),(2,367),(-29,378),(-58,404),
                 (-78,407),(-68,384),(-26,355)]),
        ("sand",[(-17,270),(-67,327),(-110,337),(-117,315),(-89,276),(-57,238),
                 (-36,230),(-76,275),(-48,260),(-29,263)]),
        ("gravel",[(77,191),(91,188),(101,216),(89,236),(78,224),(83,212)]),
        ("sand",[(113,187),(122,181),(137,202),(125,207),(110,212),(106,210)]),
    ]
    water=next(r for r in json.loads((SRC/"west_water.json").read_text("utf8")) if r["tag"]=="chus")
    rings=[list(zip(p[::2],p[1::2])) for p in water["rings"]]
    avoid=Polygon(rings[0],rings[1:]).intersection(box(-22900,6800,-22330,7400)).buffer(1.45)
    for kind,p in dry:
        q=Polygon(line(p)).difference(avoid)
        for piece in getattr(q,"geoms",[q]):
            if piece.area<14:
                continue
            ring=outline(list(piece.simplify(.57).exterior.coords)[:-1])
            PLAN["plots"].append([kind,ring])
            PLAN["clear"].append(ring)
    path(2.41,"d",(48,78),(63,69),(79,50),(91,40),(109,31),(129,24))
    path(2.11,"d",(50,81),(34,102),(27,122),(18,138),(8,159))
    plant((28.4,92.51,3.4),(80.4,63.17,3.78),(26.4,116.51,4.8),(63.3,62.35,4.7))


def old():
    # Modern cemetery on the roadside west of the village. Small family
    # railings follow the irregular shape of the clearing, with a gap for the
    # clearing in the middle. Positions are by groups, not by named graves.
    frame("v")
    north=[(-638,40),(-610,28),(-561,27),(-552,34),(-557,103),(-570,137),
           (-575,168),(-585,202),(-625,205),(-652,198),(-663,187),(-658,155)]
    plot("cemetery",north)
    plot("soil",[(-598,122),(-584,107),(-570,113),(-575,132),(-595,142)])
    clear(*north)
    road(2.72,(-546,12),(-547.5,19.9),(-551,35.48),(-551.3,51.2),(-552.8,73.49),
         (-556.85,97.82),(-563.77,127.4),(-572.18,157.68),(-576.51,183.97),
         (-580.38,200.34),(-583.17,214.98))
    path(2.41,"d",(-583.17,214.98),(-618.44,211.85),(-650.08,209.94),(-670.19,205.66))
    path(1.64,"p",(-552,59.64),(-567.73,56.91),(-584.84,55.12),(-609.45,50.88))
    path(1.34,"p",(-555.81,94.51),(-583.82,97.81),(-600.86,99.1),(-614.15,101.85))
    path(1.23,"p",(-566.69,139.87),(-574.26,143.04),(-595.21,153.98),(-620.47,153.23))
    path(1.21,"p",(-621.21,210.07),(-627.41,188.32),(-631.81,174.94))
    for n,(u,v,c,step) in enumerate([
        (-562,62.77,3,3.59),(-566.46,68.24,2,3.87),(-563.9,82.59,3,3.93),
        (-580.21,82.38,2,3.88),(-575.11,88.9,2,3.71),(-566.76,104.8,1,4.01),
        (-597.14,103.81,3,3.41),(-591.19,108.63,3,3.69),
        (-606.91,129.81,3,4.11),(-609.43,142,2,3.85),(-606.4,149.5,1,3.59),
        (-619.27,133.81,2,3.4),(-639.44,171.31,4,4.23),
        (-588.44,44.91,2,3.72),(-578.52,42.62,2,3.47),(-615.23,47.38,1,3.48),
        (-619.44,78.09,2,3.92),
    ]):
        for j in range(c):
            x,z=u-.24*j,v+j*step
            a=1.24+.125*((n+2*j)%3)
            fence("custom",(x-a,z+1.41),(x-a,z-1.41),(x+a,z-1.41),(x+a,z+1.41),
                  h=.68,color=("#44615c","#516263","#58767d","#756157")[(n+j)%4])
    plant((-590.2,39.1,6.17),(-606.2,45.86,6.32),(-596.64,61.36,5.61),
          (-617.21,79.85,9.47),(-623.1,73.1,8.19),(-566.5,50.38,5.21),
          (-572.81,85.74,7.34),(-581.92,90.52,7),(-607.13,124.78,5.57),
          (-616.71,130.81,8.46),(-585.04,119.05,4.61),(-595.02,133.69,4.08),
          (-612.71,174.61,6.7),(-593.59,114.1,5.57))
    grove(-583.02,29.92,4,4.82,.72,5.54)


def malyat():
    # Malyshata. The historic OSM area represents the deserted village.
    # In the newer image there are several clusters of seasonal households.
    frame("m")
    # Isolated yard matching the hipped end and the eastern lean-to in the
    # 2018 Ural Stalker photographs. Precise identification is an estimate.
    build("house","m-photo",-174.41,132.24,17.93,7.66,2,"f",-2.5,
          wall="#805c42",levels=1,height=2.82,shape="hipped",custom="farmstead")
    build("shed","m-awning",-168.74,137.59,6.23,2.87,2,"s",-2.5,
          wall="#826d55",height=2.25,shape="shed",custom="awning")
    build("shed","m-red",-189.66,137.81,3.68,4.41,1,"r",-.8,
          wall="#964732",height=2.23,shape="gable")
    aux(("m-behind","a",-157.84,121.13,6.67,5.43,2,"p",2.2),
        ("m-east","b",-163.29,123.49,3.54,6.93,3,"f"),
        ("m-n","s",-177.24,112.92,3.81,2.17,2,"z"),
        ("m-ne","s",-169.96,119.48,2.56,3.28,3,"s"),
        ("m-w","s",-188.25,115.16,2.77,6.49,3,"p"))
    fence("picket",(-192.29,124.74),(-192.1,136.13),(-191.9,179.94),(-160.55,179.87),
          (-145.47,174.56),(-144.53,125.04),h=1.19,color="#8c806a")
    fence("wood",(-192.1,121.33),(-192.05,111.33),(-185.96,110.79),(-182.92,117.78),
          (-174.63,118.04),h=1.22)
    fence("picket",(-192.1,121.33),(-192.29,124.74),gate=True)
    plot("soil",(-188.68,143.72,-150.66,163.49))
    plot("beds",(-189.01,166.37,-177.27,169.05))
    plot("yard",(-182,138.72,-157.38,141.71))
    clear((-193.88,110.74),(-144.03,108.74),(-145.08,179.77),(-192.77,180.48))
    path(2.68,"d",(-208.01,113.09),(-201.08,118.92),(-192.22,123.03),(-184.1,125.04))
    path(1.1,"p",(-185.88,124.71),(-185.59,134.53),(-183.01,137.98),(-175.89,138.36),(-175.81,136.15))
    path(2.16,"d",(-217,117),(-206.84,128.51),(-199.98,147.22),(-199.63,176.41),(-208.51,214.72))
    path(1.57,"p",(-208.51,214.72),(-216.46,235.52),(-228.59,255.93))
    plant((-191,130.23,5.18),(-173.13,126.54,7.7,0),(-144.36,121.8,9.01),
          (-145.11,130.7,8.63),(-141.91,157.13,6.33),(-162.21,178.72,4.66),
          (-217.6,129.4,7.24),(-163.52,103.81,6.53))
    grove(-166.11,112.38,4,5.11,-.26,7.29)
    # The east-side lean-to beyond the photographed house appears on
    # both Wayback sheets, parallel to the gable. It has a separate roof.
    build("barn","m-photo-east",-151.68,133.01,10.91,4.24,2,"p",-3.71,
          wall="#79563e",height=2.55,shape="gable")
    # South of the bend, two clear shadows in February 2005. The dwelling
    # north of the track still shows on the July 2023 orthophoto. Two more
    # ambiguous square enclosures in the snow are left as open ground.
    b=home("m-lane","",-193.62,75.69,5.92,7.38,0,"s","aged",angle=-14.42,
           h=2.7,shape="gable",windows="1211",porch="plain",dormer="vent",archive=2005)
    path(1.14,"p",(-179,92),(-182.8,81.23),(-187.91,70.12),(-195.03,69.98),(-194.64,71.63))
    path(1.53,"d",(-187.91,70.12),(-178.09,66.65),(-168.23,63.22),
         (-151.22,59.77),(-138.49,61.39),(-134.51,63.78))
    b=home("m-turn","",-168.34,54.98,6.91,5.15,2,"f","gray",h=2.63,
           angle=-4.81,shape="gable",windows="1121",porch="plain",dormer="vent")
    path(1.07,"p",(-168.23,63.22),(-167.93,57.55))
    fence("wire",(-172.14,58.41),(-177.11,26.93),(-153.58,22.03),(-151.77,57.98))
    plot("orchard",(-172.14,31.71,-155.81,47.57))
    plant((-174.15,36.49,6.7),(-164,41.81,7.4),(-158.5,36.18,6.3),
          (-163.42,29.05,8.92),(-170.42,44.41,7.55),(-175.85,50.54,5.7),
          (-183.82,57.21,4.83),(-165.12,78.72,4.44))
    # Gardens down by the stream. Two-tyre lanes are pale and narrow here.
    road(2.34,(-89.05,-12.48),(-80.14,-13.64),(-70.82,-18.6),(-62.19,-20.32),
         (-51.79,-22.77),(-43.47,-22.25),(-27.24,-23.25),(-11.18,-18.88))
    b=home("m-iron","",-32.5,-15.37,6.93,8.01,0,"p","oak",dormer="window",h=2.87,
           porch="plain",windows="1121")
    aux(("m-ironb","b",-44.11,-15.31,14.66,5.24,0,"z"),("m-irona","a",-20.17,-15.47,4.41,3.58,0,"s"))
    yard(b,(-78.31,-20.32,-24.07,20.16),0,-33.32,"picket",width=2.74,skip=(1,),depth=.59)
    plot("beds",(-78.79,-8.17,-41.16,14.99),(-76.24,-45.39,-58.42,-24.66),(-39.64,-45.21,-23.13,-25.45))
    fence("wire",(-78.42,-21.42),(-79.1,-48.65),(-50.37,-50.72),(-47.52,-36.22))
    plant((-58,19.35,7.17),(-50,20.37,6.79),(-35.67,19.41,8.74),(-79.83,-15.71,5.32),
          (-48.91,-35.51,4.79),(-52.61,-43.73,4.58))
    b=home("m-white","",-8.54,-3.02,10.22,14.71,0,"w","chalk",h=3.94,
           shape="gable",windows="2322",porch="veranda",dormer="twin",rise=3.83)
    aux(("m-whitea","a",-9.33,11.45,6.46,3.74,1,"w"),("m-whites","s",6.04,-4.23,4.68,3.85,0,"f"),
        ("m-whiteh","h",6.01,1.13,2.51,4.66,0,"w"))
    yard(b,(-22.16,-14.26,41.64,20.72),0,-8.24,"mesh",width=3.01,skip=(3,))
    plot("beds",(12.61,-8.18,22.81,6.77),(24.81,-10.54,38.64,17.41),(15.68,-47.93,32.68,-21.52))
    grove(-13.13,20.08,4,5.86,.58,5.44)
    b=home("m-far","",13.35,-80.89,16.63,7.42,2,"k","aged",windows="3122",h=2.92,
           porch="plain",dormer="vent",entries=[.24])
    aux(("m-farb","s",2.4,-80.38,4.39,5.74,2,"t"))
    yard(b,(-4.77,-104.46,40.84,-74.15),2,16.66,"wire",width=3.29,skip=(0,1))
    plot("beds",[(.77,-133.6),(15.69,-137.54),(42.18,-126.57),(42.01,-93.37),(21.15,-90.61),(1.21,-94.86)])
    plant((-22.97,-93.3,9.51),(-26.32,-88.01,7.75),(-23.4,-115.18,6.7),(-66.95,-89,6.9))
    path(1.08,"p",(28.12,-68.48),(28.4,-74.64),(25.39,-86.92),(24.83,-119.07),(21.95,-133.1),(18.11,-149.3))
    b=home("m-bank","",78.51,-54.01,15.54,5.46,0,"w","honey",h=3.01,windows="3111",
           dormer="window",porch="plain",entries=[.59])
    aux(("m-bankb","b",63.39,-53.48,10.78,5.33,0,"z"),("m-banka","a",50.33,-54.26,5.71,4.33,0,"w"),
        ("m-bankh","h",82.11,-29.17,2.61,6.43,0,"w"),("m-banks","s",91.57,-49.24,4.37,3.49,1,"s"))
    yard(b,(39.21,-61.84,95.73,-13.24),0,79.74,"mesh",width=3.29)
    plot("beds",(57.21,-49.83,68.13,-17.55),(68.92,-48.56,78.46,-15.1))
    grove(90.54,-35.81,4,.07,4.96,4.76)
    plant((51.76,-44.31,6.52),(47.42,-55.19,5.4),(93.64,-26.14,7.47))
    b=home("m-shore","",111.79,-42.24,15.03,6.74,3,"p","oak",angle=11.24,windows="3221",
           street=2,h=3.04,porch="open",dormer="vent")
    aux(("m-shorea","a",120.75,-25.78,4.37,3.15,3,"f",5.51))
    yard(b,(102.83,-52.8,123.06,-16.17),3,-43.28,"wire",width=2.71,skip=(0,1),depth=.85)
    plot("beds",(106.38,-32.67,117.34,-16.01),(105.62,-10.21,139.97,7.18))
    b=home("m-pale","",86.24,17.21,8.71,14.29,1,"8b99a2","blue",windows="1212",
           h=3.13,porch="open",dormer="window",angle=-6.41,entries=[.19])
    aux(("m-pales","s",85.62,28.71,8.59,2.66,1,"f",36),
        ("m-paleg","g",92.65,17.92,3.46,5.86,1,"z"),
        ("m-palea","a",67.79,23.57,5.61,4.03,1,"z"),
        ("m-paleh","h",74.95,7.7,7.28,2.47,2,"w"))
    yard(b,(44.92,-12.74,96.47,34.75),1,12.21,"wood",width=3.74,skip=(0,))
    plot("beds",(57.4,-7.8,89.11,3.87),(54.98,6.02,66.21,21.76))
    b=home("m-cabin","",87.36,50.91,5.65,6.21,2,"t","russet",windows="1121",
           porch="plain",h=2.84,dormer="vent")
    aux(("m-cabins","s",93.66,51.05,5.81,5.61,2,"z"),
        ("m-cabinh","h",58.54,41.82,12.48,2.68,1,"w",5.8),
        ("m-cabinh2","h",68.09,49.73,15.71,2.81,1,"w",6.33))
    yard(b,(44.38,36.89,97.11,68.89),1,59.77,"mesh",via=((87.82,58.71),),width=3.86)
    plot("beds",(47.19,54.16,78.02,66.55),(47.08,44.45,55.57,52.44))
    plant((45.57,24.64,11.41),(51.77,19.63,6.52),(81.46,33.08,5.5),
          (122.8,56.71,9.15),(126.48,61.57,7.82),(138.77,71.74,6.68),(155.71,46.1,4.8))
    grove(-82.91,23.33,5,8.3,1.46,6.24)
    grove(-2.31,37.51,4,2.61,.48,6.67)
    path(1.5,"d",(112.92,76.06),(134.09,85.34),(171.41,92.61),(192.19,88.36))
    path(1.21,"p",(123.41,81.07),(154.66,78.11),(166.42,56.41),(161.89,33.28),(159.7,23.21))
    # Western cluster and surviving orchards.
    frame("w")
    road(2.46,(-111.91,122.29),(-94.51,121.53),(-76.03,115.18),(-44.45,111.57),(-11.34,110.37))
    path(2.14,"d",(-82.6,117.16),(-95.78,107.27),(-104.14,89.14),(-103.08,67.66),(-101.74,67.91))
    # The larger 2005 roof here still appeared on an intermediate summer
    # survey. In July 2023 the east end of the same parcel has a new shed.
    b=home("m-cut","",-87.35,63.68,8.73,8.98,3,"s","aged",h=2.69,porch="plain",
           shape="gable",windows="1121",dormer="blind",archive=2005)
    aux(("m-cuts","s",-96.92,59.73,5.45,4.21,0,"t"),
        ("m-cut-b","s",-93.53,93.1,4.58,3.21,0,"s",-4.75),
        ("m-cut-e","b",-65.39,60.42,7.14,8.88,2,"p",-2.29,"gable",2.72),
        ("m-cut-n","s",-75.82,55.7,3.59,5.36,2,"p",-3.48))
    path(.83,"p",(-100.02,66.94),(-96.34,72.64),(-74.84,71.23),(-65.45,65.19))
    yard(b,(-101.74,56.61,-57.38,102.81),3,67.91,"wire",connect=False,skip=(2,),width=3.23)
    plot("beds",[(-94.35,37.42),(-71.12,33.45),(-70.14,47.14),(-93.22,49.88)])
    grove(-83.38,103.45,4,7.8,.39,5.5)
    grove(-75.6,53.7,4,5.74,1.2,4.78)
    b=home("m-silver","",-20.17,25.82,5.43,6.71,1,"w","straw",h=3.14,porch="plain",
           angle=-12.61,windows="1211",entries=[.72],dormer="window")
    aux(("m-silvera","a",-11.66,24.13,5.68,4.13,1,"s",-6.6),
        ("m-silverb","b",-21.7,35.91,11.21,6.91,1,"k"))
    yard(b,(-57.14,-3.61,-6.61,44.82),1,31.84,"wire",via=((-11.76,31.1),(-15.15,29.81)),depth=1.22)
    plot("beds",(-28.32,5.11,-11.32,18.87),(-11.31,4.47,-8.37,20.36))
    grove(-42.81,-3.39,4,8.49,-.14,4.74)
    plant((-58.02,41.57,5.71),(-10.89,-8.17,5.12),(14.71,26.74,7.81))
    # One outbuilding above the field has a distinct square shadow in
    # winter, separate from both the yard below and the summer hedgerow.
    build("shed","m-w-north",54.77,16.59,5.1,5.82,2,"t",3.12,
          height=2.34,shape="gable",archive=2005,wall="#806645")
    fence("wire",(48.38,.95),(63.81,1.15),(63.41,18.11),(69.22,24.3))
    path(.91,"p",(54.61,20.04),(50.02,25.04),(29.73,26.1),(16.72,31.43),(9.41,34.27))
    aux(("m-w-red","s",21.27,40.25,4.53,5.31,3,"p",3.52),
        ("m-w-back","b",53.32,82.18,9.43,5.57,2,"k",3.7,"gable",2.46))
    b=home("m-wyard","",29.35,52.62,12.66,6.36,3,"f","oak",windows="3121",
           street=0,h=3.14,dormer="vent",angle=6.72,porch="open")
    aux(("m-wbarn","b",28.1,64.78,8.41,4.78,3,"z",7.17),
        ("m-wbath","a",56.28,55.43,6.87,6.03,2,"s",9),
        ("m-ws","s",69.75,61,6.39,8.07,3,"s",12.4),("m-ws2","s",58.9,92.08,7.13,3.31,1,"f",11.67),
        ("m-wh","h",41.33,43.85,12.7,3.09,1,"w",4.25))
    yard(b,(17.71,41.01,73.54,75.56),3,52.79,"wood",width=3.78)
    plot("beds",[(21.67,28.37),(40.51,25.23),(65,35.31),(63.18,39.91),(20.86,36.31)],
         [(17.94,77.85),(43.01,80.22),(54.62,92.64),(47.68,99.42),(18.18,92.46)])
    grove(39.72,64.11,4,5.25,.54,3.78)
    plant((52.26,96.19,9.53),(47.47,100.58,7.21),(24.84,74,4.2),(67.82,71.55,4.8))
    # South of the field fork another small homestead survives.
    frame("s")
    road(2.35,(8.43,-98.34),(2.55,-80.67),(-7.32,-69.33),(-16.56,-57.56),
         (-21.41,-43.33),(-21.36,-28.1),(-20.69,-12.78),(-24.6,2.61))
    b=home("m-south","",1.1,1.23,12.84,8.86,3,"s","russet",street=2,
           windows="2121",porch="plain",angle=11.21,h=2.95,dormer="vent")
    aux(("m-souths","s",-.43,9.22,6.41,4.8,3,"t",11.21),
        ("m-southa","a",-10.71,17.52,5.06,6.01,1,"s",19.65),
        ("m-southh","h",10.07,5.69,2.53,6.11,2,"w",15))
    yard(b,(-16.45,-7.88,33.75,26.27),3,.65,"picket",width=3.03)
    plot("beds",(13.27,.56,31.18,24.1),(2.84,-40.91,36.66,-23.73))
    grove(-3.81,-16.95,4,6.32,-.62,5.19)
    grove(-2.36,26.89,5,7.3,.62,6.22)
    grove(44.1,-18.45,4,1.27,-7.62,6.82)


def overview():
    def view(tag,title,subtitle,aliases,at,aim,lift,pitch,fov,source,caption):
        x,z=xy(*at)
        X,Z=xy(*aim)
        yaw=round(math.degrees(math.atan2(X-x,z-Z))%360,1)
        VIEWS.append(dict(tag="vereino"+tag,title=title,subtitle=subtitle,aliases=aliases,
                          pose=[x,z,lift,yaw,pitch,fov],source=source,caption=caption))

    def walk(tag,*p):
        WALKS["vereino"+tag]=line(p)

    frame("v")
    view("Hill","Вереино","Спуск от старой фермы к Чусовой",
         "Вереино Вереено Верейная улица Ермака Зуевская Малогорская Тимофеевская Уральская Успенская",
         (156,365),(163,-31),184,-31,56,
         "https://www.openstreetmap.org/node/671268139",
         "Улица Ермака пересекает Уральскую и спускается к Успенской. "
         "Между жилыми домами видны крытые дворы, полосы огородов и просёлки.")
    view("Cross","На Успенской","Вереино, у дома Чудиновых",
         "Вереино Успенская дом Чудиновых Тимофеевых 1897",
         (1.11,4.2),(8.78,-32.5),1.7,.9,59,
         "https://yazevsoft.blogspot.com/2018/08/yurembo-18.html",
         "Справа за поленницей стоит голубой дом. С противоположной стороны переулка виден бывший дом причта.")
    view("Blue","Дом Чудиновых","Вереино, Успенская улица",
         "Вереино Чудиновых Тимофеевых двухэтажный 1897",
         (3.41,3.33),(17.01,-18.1),1.7,5.05,43,
         "https://uralstalker.com/pdf/2018/1806.pdf#page=41",
         "На фотографии 2018 года хорошо видны резной подзор и обшивка ёлочкой между этажами. "
         "Ромбы на углах дома повторяются в ограде палисадника.")
    view("Trinity","Троицкая церковь","Вереино, реконструкция на 2005 год",
         "Вереино Вереинское Троицкая церковь Троица деревянный храм 1853 2005",
         (-62.11,-66.32),(-70.17,-94.14),1.7,11.6,51,
         "https://hram-chus.narod.ru/p156aa1.html",
         "Деревянная церковь 1853 года сгорела в конце 2000-х. Облик восстановлен по снимку, "
         "опубликованному в описании храма, и по зимней съёмке 2005 года.")
    view("Club","Дом культуры в Вереино","Успенская, 8 · Дом культуры и ФАП",
         "Вереино Успенская 8 ФАП ДК клуб мемориал дом причта",
         (-27.13,-4.41),(-24.71,-26.64),1.7,5,55,
         "https://bezbarierov.permkrai.ru/node/24612",
         "На кирпичном фасаде сохранились заложенные оконные проёмы. "
         "У дорожки к двум входам, за дощатой оградой, стоит памятник землякам.")
    walk("Cross",(2.35,99.61),(1.52,78.16),(.51,52.28),(-.26,23.18),(-1.68,10.24),
         (-2.46,2.01),(-11.18,2.11),(-25.43,2.17),(-27.34,-.43),(-28.12,-7.84),
         (-29.12,-19.91),(-29.44,-24.32))
    walk("Ermak",(99.89,193.08),(99.7,177),(100,144),(100.6,99.4),(122.38,99.7),
         (156,99.7),(196.6,98.6),(216.04,98.6),(278.81,98.13),(318.11,97.67))
    walk("West",(-2.55,1.87),(-47.32,2.2),(-78.01,3.93),(-97.84,5.1),
         (-120,6.1),(-162.98,6.4),(-162.03,41.99),(-161.56,91),(-159.67,146.06),
         (-156.72,160.03),(-155.45,177.95),(-144,171),(-122,160),(-107,150),
         (-100,143),(-94,127),(-91,108.2),(-88.34,100.73))
    frame("m")
    view("Maly","Малышата","Старые садовые дворы у излучины",
         "Малышата Вереино дачи Чусовая",
         (-160.06,230.54),(-7.84,-42.47),149,-29,60,
         "https://uralstalker.com/komandirovka-uralskogo-sledopyta-7/",
         "В бывшей деревне сохранились дачные дома. По снимкам различимы отдельные группы дворов, "
         "огороды у реки и узкие полевые колеи между ними.")
    view("Bend","Дорога к Малышатам","Колеи над Чусовой",
         "Малышата полевые дороги Чусовая усадьба",
         (-224,205),(-194.55,132),7.46,-5.4,29,
         "https://uralstalker.com/pdf/2018/1806.pdf#page=46",
         "Над излучиной стоит длинный деревянный дом. Место усадьбы оценено по очертаниям кровли, "
         "огороду и направлению на реку.")
    view("Farmstead","Двор в Малышатах","Усадьба над Чусовой",
         "Малышата сруб усадьба Чусовая",
         (-185.2,151.1),(-175.3,132.44),1.7,2.4,43,
         "https://uralstalker.com/komandirovka-uralskogo-sledopyta-7/",
         "По фотографиям 2018 года воспроизведены бирюзовые наличники, антенна на срубе, "
         "пристройка для дров и лестница на крыше.")
    walk("River",(-89.08,-12.03),(-90,-49),(-89,-59),(-84,-62),(-67,-64),(-32,-64),
         (-7,-67),(40,-69),(76,-71),(96.39,-72.74),(98,-55),(100,-31),
         (102,18),(104,38),(112,48),(116,59),(113.02,76.05))
    walk("Home",(-83.86,53.1),(-103,52),(-125,58),(-148,72),(-179,92),
         (-201,110),(-208.04,113.08),(-201.08,118.92),(-192.22,123.03),
         (-185.88,124.71),(-185.59,134.53),(-183.01,137.98),(-175.89,138.36))
    frame("w")
    walk("Gardens",(-111.91,122.29),(-94.51,121.53),(-76.03,115.18),(-44.45,111.57),
         (-11.34,110.37),(-9,95),(5,64),(10,43),(8,18),(3,-5))


def save(file,data):
    file.write_text(json.dumps(data,ensure_ascii=False,separators=(",",":"),allow_nan=False)+"\n",
                    encoding="utf8",newline="\n")


def main():
    frame("v")
    centre()
    zuevskaya()
    ermak()
    timofeev()
    ural()
    malogor()
    end()
    farm()
    quarry()
    old()
    malyat()
    connect_and_trim()
    overview()
    assert len({b["id"]for b in PLAN["buildings"]})==len(PLAN["buildings"])
    assert all(Polygon(p).is_valid for _,p in PLAN["plots"])
    assert all(Polygon(p).is_valid for p in PLAN["clear"])
    print(dict(Counter(b["kind"] for b in PLAN["buildings"])))
    print({k:len(v) for k,v in PLAN.items()})
    WORK.mkdir(exist_ok=True,parents=True)
    save(SRC/"west_vereino_plan.json",PLAN)
    save(SRC/"west_vereino_views.json",VIEWS)
    save(WORK/"walk.json",WALKS)


if __name__=="__main__":
    main()
