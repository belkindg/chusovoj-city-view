"""Survey for Сёла and three neighbouring villages. Run python tools/west_sela.py.

All dimensions are in metres. Origin and angle in Frame are the local survey
axes. Houses, outbuildings, gardens and rows of trees are read from the survey
below. The reference files stay in .build/dec24-west/review/south/sela.
Google satellite, Yandex Maps, World Imagery and Esri Wayback were compared
at each locality. Input archive numbers identify Wayback layers, not dates
of construction. Street elevations without photographs are interpretations.
ОpenStreetMap roads are changed through roads.json, separate from additions.
"""
from pathlib import Path
import json, math, random
from collections import Counter
from shapely import Polygon, LineString, Point, STRtree, union_all, get_parts
from shapely.ops import nearest_points, substring

root = Path(__file__).resolve().parents[1]
src = root/'src'
base = root/'.build/dec24-west/review/south'
work = base/'sela'

def load(path):
    return json.loads(path.read_text('utf-8-sig'))

def dump(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, separators=(',',':'), allow_nan=False)+'\n',
                    encoding='utf8', newline='\n')

def pt(p):
    return [round(float(x),2) for x in p]

def points(seq):
    return [pt(p) for p in seq]

def chains(flat):
    return list(zip(flat[::2],flat[1::2],strict=True))

def axes(deg):
    return math.cos(math.radians(deg)), math.sin(math.radians(deg))

def rect(x,z,w,d,angle=0):
    c,s=axes(angle)
    return points((x+u*c-v*s,z+u*s+v*c) for u,v in (
        (-w/2,-d/2),(w/2,-d/2),(w/2,d/2),(-w/2,d/2)))

def map_link(p,zoom=18):
    return f'https://yandex.ru/maps/?ll={57.808+p[0]/58666:.7f}%2C{58.29225-p[1]/111387:.7f}&z={zoom}&l=sat%2Cskl'

SE,KL,SH,BE = 'Сёла','Ключи','Шалыги','Березник'
road_rows=load(src/'west_southroads.json')['roads']
roads0={row[4]:row[:4] for row in road_rows if len(row)>4}
roads_fix={}
segments={}
def split(ident,*parts):
    """OSM way with a surface or street name change at a surveyed point."""
    rows=[]
    line=[]
    for name,width,surface,coords in parts:
        p=coords if not line else [line[-1],*coords]
        assert all(math.dist(a,b)>.03 for a,b in zip(p,p[1:])), (ident,p)
        rows.append([name,width,surface,p])
        line.extend(coords)
    segments[ident]=rows
    roads_fix[ident]=[*parts[0][:3],line]
walks={}
views=[]
plan={k:[] for k in ('buildings','fences','wickets','plots','paths','roads','trees','lamps','clear')}
homes={'house','cottage','block'}
structures=plan['buildings']
keys={}
fences=[]
entrances=[]
tree_pts=[]
rng=random.Random(1588)

# Roof colours distinguish unpainted slate, cold steel, painted iron and
# bitumen. A single tone in a survey row applies to one visible roof only.
roof={
 's':'8b8981','d':'59575a','w':'c1c4bd','t':'858d93','e':'a4a7a0',
 'f':'786151','m':'954e3f','r':'a1392c','v':'754047','o':'ac6437',
 'b':'325798','c':'49829d','g':'3d7761','a':'655c56','i':'46454b',
 'k':'89867c','x':'9fa8ac','y':'85776e','p':'59717b','u':'585c84',
 'n':'536d4b','q':'817878','l':'a48a75','h':'805441','z':'676966'}
wall={
 'H':('house','log',['926c4c','886446','ab825b','886543','866a54','a17c5a']),
 'O':('house','log',['725842','6f5942','7c614a','78634d','866445']),
 'C':('cottage','boards',['d2be98','e4d9b5','dce1d7','aac6b8','c2ae88','b3caca']),
 'B':('cottage','brick',['c6946f','b17054','be8965','d3c3a2','c49a7b']),
 'P':('cottage','plaster',['d0c4a4','e0d9b7','e6dfcc','d0c6b4']),
 'D':('block','brick',['bd906b','c68c71','ceba93','ae7555']),
 'G':('garage',None,['878276','8d8a7c','777a72','928c82']),
 'A':('barn','boards',['886c57','887159','7f6e5b','917458']),
 'S':('shed','boards',['80624c','806e59','7b6656','766956','726050']),
 'F':('farm','brick',['a59177','b08c70','b8ad9c','d2c7aa']),
 'I':('industrial',None,['aba89c','828b8d','aea59a','a5a08f']),
 'T':('bath','log',['745940','8d6648','947153','7b5c43']),
 'L':('greenhouse',None,[]),'U':('public','brick',['cdac84']),
 'K':('school','brick',['c89a77']),'M':('shop','boards',['e4ddc8']),
 'Z':('ruin','brick',['92816e'])}
trims=['dfebdd','efe6cb','c1ddcc','9dc9cd','dae4e3','e1dcba','92bccc']
paint=['8f765d','8e9580','889996','8f785e','90745d','989480']
fcol={'picket':['b69a75','baaa86','7e9b89','7da1a6','9d8f7a','ab9a84','94a7a2'],
      'wood':paint,'metal':['737d78','7a5044','486779','5b7164','846f66','6a7a82']}
street={'n':'Набережная','m':'Молодёжная','s':'Школьная','z':'Зелёная',
    't':'Трудовая','p':'Парковый переулок','k':'Кузнецова',
    'l':'Солнечный переулок','h':'Совхозная','c':'Центральная'}
def hexcol(key):
    return key if key.startswith('#') else '#'+key

class Frame:
    def __init__(self, village, prefix, x, z, angle):
        self.village,self.prefix=village,prefix
        self.x,self.z,self.angle=x,z,angle
        self.c,self.s=axes(angle)
        self.n=0

    def at(self,u,v):
        return pt((self.x+u*self.c-v*self.s,self.z+u*self.s+v*self.c))

    def p(self,*values):
        return [self.at(u,v) for u,v in chains(values)]

    def b(self,style,x,z,w,d,a=0,front=None,address='',id=None,archive=None,**props):
        """Style = material + roof tone + optional hip/mansard/transverse ridge."""
        kind,finish,colours=wall[style[0]]
        self.n+=1
        key=str(id) if id else f'sela.{self.prefix}{self.n:03d}'
        assert key not in keys,key
        p=rect(*self.at(x,z),w,d,self.angle+a)
        obj={'id':key,'p':p,'village':self.village,'kind':kind}
        if address:
            if address[0] in street:
                address=street[address[0]]+', '+address[1:]
            obj['address']=address
        if archive:obj['archive']=archive
        if front is not None:obj['front']=front
        if colours:obj['wall']=hexcol(rng.choice(colours))
        if finish:obj['finish']=finish
        if len(style)>1:obj['roof']=hexcol(roof[style[1]])
        mark=style[2:]
        if kind in homes:
            obj.update(shape='hipped' if 'h' in mark else 'mansard' if 'm' in mark else 'gable',
                       ridge=0 if 'x' in mark else 1 if 'y' in mark else int(d>w),
                       trim=hexcol(rng.choice(trims)))
            if style[0]=='O':
                obj.update(height=rng.choice([2.77,2.91,3.01]),attic='vent' if 'h'not in mark else 'blind')
            if '2' in mark:obj['levels']=2
            if 'v' in mark:obj['porchType']='veranda'
            if 'o' in mark:obj['porchType']='open'
            if 't' in mark:obj['attic']='twin'
            if 'h' not in mark and kind!='block':
                obj['gable']=hexcol(rng.choice(trims if style[0] in 'PC' else colours))
        elif kind!='greenhouse':
            obj.update(shape='flat' if 'f' in mark else 'shed' if 's' in mark or
                       (kind in ('garage','shed') and 'g' not in mark and min(w,d)<4.3)
                       else 'hipped' if 'h' in mark else 'gable')
        obj.update(props)
        structures.append(obj);keys[key]=obj
        return obj

    def out(self,seq,archive=None):
        for row in seq:
            self.b(*row,archive=archive)

    def yard(self,kind,x,z,w,d,angle=0):
        p=rect(*self.at(x,z),w,d,self.angle+angle)
        if kind=='clear':plan['clear'].append(p)
        else:plan['plots'].append([kind,p])

    def area(self,kind,*values):
        p=self.p(*values)
        if kind=='clear':plan['clear'].append(p)
        else:plan['plots'].append([kind,p])

    def patch(self,kind,rows):
        for r in rows:self.yard(kind,*r)

    def path(self,width,*values,surf='d'):
        plan['paths'].append([width,self.p(*values),surf])

    def road(self,width,*values,surf='d',name=''):
        plan['roads'].append([name,width,surf,self.p(*values)])

    def fix(self,ident,width,surf,*values,name='',keep_start=False,keep_end=False):
        row=[name,width,surf]
        if values:
            p=self.p(*values)
            if keep_start:p[0]=roads0[ident][3][0]
            if keep_end:p[-1]=roads0[ident][3][-1]
            row.append(p)
        roads_fix[ident]=row

    def fence(self,kind,*values,h=None,col=None):
        fences.append((kind,self.p(*values),h,col))

    def opening(self,kind,*values,h=None,col=None):
        plan['wickets'].append([kind,self.p(*values),h,col])

    def trees(self,seq,kind=0):
        for x,z,h,*v in seq:
            tree_pts.append([*self.at(x,z),h,v[0] if v else kind,rng.randrange(6)])

    def strip(self,x0,z0,x1,z1,n,h,kind=0,jitter=1):
        # Rows of fruit trees, birches or spruce. No generic forest here.
        self.trees([(round(x0+(x1-x0)*i/(n-1)+rng.uniform(-jitter,jitter),1),
                     round(z0+(z1-z0)*i/(n-1)+rng.uniform(-jitter,jitter),1),
                     round(h*rng.uniform(.8,1.12),1)) for i in range(n)],kind)

    def lamps(self,*values):
        plan['lamps'].extend(self.p(*values))

    def view(self,tag,title,sub,pose,aim,caption,aliases='',url=None):
        x,z,lift,pitch,fov=pose
        p=self.at(x,z);a=self.at(*aim)
        h=round(math.degrees(math.atan2(a[0]-p[0],p[1]-a[1]))%360,2)
        views.append(dict(tag='sela'+tag,title=title,subtitle=sub,aliases=aliases,
            pose=[*p,lift,h,pitch,fov],source=url or map_link(a),caption=caption))

    def walk(self,key,*values):
        walks['sela'+key]=self.p(*values)

    def lot(self,side,l,top,r,bottom,gate,homes_,*,kind='picket',end='wire',
            colour=None,h=None,gap=3.55,drive=1.35,open_back=False):
        """Frontage, boundary fence and gate, measured in the survey frame.
        side 0 means lane above the plot, then 1 right, 2 below, 3 left.
        gate is the coordinate along the frontage. Yard paths are cut later.
        """
        corners=[(l,top),(r,top),(r,bottom),(l,bottom)]
        a,b,c,d=[corners[(side+n)%4] for n in range(4)]
        m=(gate,a[1]) if side%2==0 else (a[0],gate)
        vx,vz=(b[0]-a[0]),(b[1]-a[1]);length=math.hypot(vx,vz)
        vx,vz=vx/length,vz/length
        assert min(math.dist(m,a),math.dist(m,b))>=gap*.5,(m,a,b)
        g0=(m[0]-vx*gap*.5,m[1]-vz*gap*.5)
        g1=(m[0]+vx*gap*.5,m[1]+vz*gap*.5)
        if colour is None and kind in fcol:colour=hexcol(rng.choice(fcol[kind]))
        if h is None:h={'picket':1.17,'wood':1.46,'metal':1.67,'mesh':1.24,'wire':1.12}.get(kind,1.19)
        self.fence(kind,*a,*g0,h=h,col=colour)
        self.fence(kind,*g1,*b,h=h,col=colour)
        self.opening(kind,*g0,*g1,h=h,col=colour)
        if end:
            self.fence(end,*b,*c)
            if not open_back:self.fence(end,*c,*d)
            self.fence(end,*d,*a)
        self.area('clear',*a,*b,*c,*d)
        entrances.append((self.at(*m),self.at(m[0]-vz*2.2,m[1]+vx*2.2),
                          homes_ if isinstance(homes_,list) else [homes_],drive))

def midpoint(b,i):
    a=b['p'][i]
    c=b['p'][(i+1)%len(b['p'])]
    return Point((a[0]+c[0])*.5,(a[1]+c[1])*.5)

def front_target(b,i,d=1):
    p=b['p'];a=p[i];q=p[(i+1)%len(p)]
    mid=midpoint(b,i)
    f=d/math.dist(a,q)
    return Point(mid.x+(q[1]-a[1])*f,mid.y-(q[0]-a[0])*f)

def roads():
    result=[]
    done=set()
    for r in road_rows:
        k=r[4] if len(r)>4 else None
        if k in roads_fix:
            if k in done:continue
            done.add(k)
            for row in segments.get(k,[roads_fix[k]]):
                result.append((LineString(row[3] if len(row)>3 else r[3]),row[1]))
        else:
            result.append((LineString(r[3]),r[1]))
    for _,wide,_,p in plan['roads']:
        result.append((LineString(p),wide))
    return result

def finish():
    """Clip decorative fence ends to garage walls and leave driveways open."""
    hulls=[Polygon(o['p']) for o in structures]
    assert all(h.is_valid and h.area>1 for h in hulls)
    B=STRtree(hulls)
    data=roads();lanes=[l for l,_ in data]
    R=STRtree(lanes)
    roadbeds=[l.buffer(w/2+.16,quad_segs=2)for l,w in data]
    RB=STRtree(roadbeds)
    def collision(line,except_idx=(),gap=.25):
        return [n for n in B.query(line,predicate='dwithin',distance=gap)if n not in except_idx]

    # Every street-facing gate receives a walkable path to the actual lane.
    # Long off-street deviations have explicit traces in the survey instead.
    def lead(start,inner):
        gate=Point(start)
        a,b=inner[0]-start[0],inner[1]-start[1]
        targets=[]
        for i in R.query(gate,predicate='dwithin',distance=48):
            lane=lanes[i]
            foot=nearest_points(gate,lane)[1]
            dist=gate.distance(foot)
            dot=((gate.x-foot.x)*a+(gate.y-foot.y)*b)/(2.2*max(.01,dist))
            if dot<.29:continue
            if collision(LineString([gate,foot])):continue
            targets.append((dist/(dot+.43),foot))
        return min(targets,key=lambda t:t[0])[1] if targets else None

    def route(yard,door,i):
        # Short bends around projecting corners, not a trail through the wall.
        direct=LineString([yard,door])
        if not collision(direct,gap=.44):
            return [yard,door]
        nearby=collision(direct,gap=.44)
        pts=[yard,door]
        for k in nearby:
            pts.extend(Point(p) for p in list(hulls[k].buffer(.93,join_style='mitre').exterior.coords)[:-1])
        todo=[(0,0,[0])]
        visited=set()
        import heapq
        while todo:
            cost,n,path=heapq.heappop(todo)
            if n in visited:continue
            visited.add(n)
            if n==1:return [pts[k] for k in path]
            for j,dest in enumerate(pts):
                if j in visited:continue
                seg=LineString([pts[n],dest])
                if collision(seg,gap=.40):continue
                heapq.heappush(todo,(cost+seg.length+.32,j,path+[j]))
        return []

    owners={id(o):k for k,o in enumerate(structures)}
    for gate,inner,homes_,width in entrances:
        near=lead(gate,inner)
        dest=Point(gate)
        if near and near.distance(dest)>.45:
            plan['paths'].append([width,points([near.coords[0],gate]),'d'])
        for b in homes_:
            if not b:continue
            i=owners[id(b)]
            choices=[]
            for side in range(len(b['p'])):
                g=front_target(b,side,1.94)
                d=midpoint(b,side)
                if collision(LineString([g,d]),[i],.55):continue
                skip=list(collision(LineString([dest,g]),gap=.41))
                choices.append((g.distance(dest)+len(skip)*13,side))
            if not choices:continue
            _,best=min(choices)
            b.setdefault('streetSide',best)
            f=b.setdefault('front',best)
            d=front_target(b,f,.56)
            a=front_target(b,f,1.94)
            path=route(Point(inner),a,i)
            if not path or collision(LineString([gate,inner]),gap=.14):
                path=route(dest,a,i)
            if path and not collision(LineString([a,d]),[i],gap=.4):
                line=[dest,*path,d] if path[0].distance(dest)>.16 else [*path,d]
                line=LineString(line).simplify(.17)
                if not line.is_simple:
                    simple=route(dest,a,i)
                    if not simple:continue
                    line=LineString([*simple,d]).simplify(.12)
                if line.length>.45:plan['paths'].append([min(1.23,width),points(line.coords),'p'])

    paths=[LineString(p).buffer(w*.5+.26,quad_segs=3)for w,p,_ in plan['paths']]
    paths+= [LineString(w[1]).buffer(.10,quad_segs=2)for w in plan['wickets']]
    P=STRtree(paths)
    blocked=[]
    prior={}
    def sectors(line):
        x0,z0,x1,z1=line.bounds
        return [(i,j) for i in range(math.floor((x0-.5)/38),math.floor((x1+.5)/38)+1)
                      for j in range(math.floor((z0-.5)/38),math.floor((z1+.5)/38)+1)]
    for kind,p,h,c in fences:
        line=LineString(p)
        if line.length<.28:continue
        avoid=[hulls[i].buffer(.19,quad_segs=2)for i in B.query(line,predicate='dwithin',distance=.2)]
        avoid.extend(roadbeds[i] for i in RB.query(line,predicate='intersects'))
        avoid.extend(paths[i] for i in P.query(line,predicate='intersects'))
        # Adjacent lots share their boundary.
        cells=sectors(line)
        candidates={i for loc in cells for i in prior.get(loc,())}
        avoid.extend(blocked[i].buffer(.43,quad_segs=1) for i in sorted(candidates)
                     if blocked[i].distance(line)<.43)
        cut=line.difference(union_all(avoid)) if avoid else line
        for q in get_parts(cut):
            if q.geom_type!='LineString' or q.length<.46:continue
            p1=points(q.simplify(.02).coords)
            record=[kind,p1]
            if h is not None or c is not None:record.append(h)
            if c:record.append(c)
            plan['fences'].append(record)
            for loc in cells:prior.setdefault(loc,[]).append(len(blocked))
            blocked.append(q)

    planted={}
    for x,z,h,t,s in tree_pts:
        p=Point(x,z)
        if collision(p,gap=max(1.02,h*.14)):continue
        if len(RB.query(p,predicate='dwithin',distance=.56)):continue
        if len(P.query(p,predicate='dwithin',distance=.33)):continue
        ix,iz=math.floor(x/2),math.floor(z/2)
        if any(math.hypot(x-a,z-b)<min(1.6,h*.28)
               for i in (ix-1,ix,ix+1) for j in (iz-1,iz,iz+1)
               for a,b in planted.get((i,j),())):continue
        planted.setdefault((ix,iz),[]).append((x,z))
        plan['trees'].append([x,z,h,t,s])

    for k,hull in enumerate(hulls):
        for i in B.query(hull,predicate='intersects'):
            if i<k and hull.intersection(hulls[i]).area>.03:
                print('overlap',structures[k]['id'],structures[i]['id'],round(hull.intersection(hulls[i]).area,2))
        for j in R.query(hull,predicate='dwithin',distance=7):
            gap=round(hull.distance(lanes[j])-data[j][1]*.5,2)
            if gap<0:print('road',structures[k]['id'],gap)
    for key,p in walks.items():
        line=LineString(p)
        assert not collision(line,gap=.45),key
        assert not any(q.distance(line)<.43 for q in blocked),key
    for _,p in plan['plots']:
        assert Polygon(p).is_valid,p
    print({k:len(v)for k,v in plan.items()})
    for name in (BE,SH,KL,SE):
        rows=[b for b in structures if b['village']==name]
        print(name,len(rows),'of which archived',sum('archive'in b for b in rows),
              'with address',sum('address'in b for b in rows),Counter(b['kind']for b in rows))

def output():
    finish()
    # Use acquisition years, not the date on the Wayback layer. Capture
    # metadata (layer /6 at the centroid of every restored footprint) gives
    # IKONOS 2007-07-13 except for the western strips of Шалыги, 2009-05-29.
    # The second distinct layer, WB_2017_R21, contains the 2016-08-22 pass.
    for b in structures:
        source=b.get('archive')
        if source==2015:
            b['archive']=2009 if b['id'] in ('sela.sh017','sela.sh031','sela.sh044','sela.sh045') else 2007
        elif source==2017:
            b['archive']=2016
    dump(src/'west_sela_plan.json',plan)
    dump(src/'west_sela_views.json',views)
    dump(work/'walk.json',walks)
    dump(work/'roads.json',roads_fix)
    dump(work/'segments.json',segments)


# Березник. At the end of the dirt road the field lane turns south.
# Wayback 2015 and 2017 show cultivated strips extending beyond the present
# kitchen gardens and a little enclosure on the north bank of the hollow.
be=Frame(BE,'be',-35450,15622,-22)
be.fix(499319404,4.05,'g',528,-42,515,-36,499,-22,475,1,424,43,395,69,
       371,91,360,98,347,104,336,107,324,107,293,101,275,98,264,98,keep_start=True)
roads_fix[499319404][3][0]=[-34965.5,15378.7]
be.fix(317167350,3.26,'d',47,132,57,135,71,137,101,139,144,139,169,140,186,136,
       197,131.6,216,124,235,113,249,105,264,98)
be.fix(317167411,2.73,'d',197,131.6,191,143,189,160,188.5,188,186,208,182,239,
       179,259,178,278,keep_end=True)
be.road(2.43,197,131.6,196,125,196.6,115,201,95,200,55,205,22,214,3,209,-13,201,-26)
be.path(1.65,214,3,222,-4,248,-11,277,-13,291,-12,301,-3,307,12,310,24,surf='p')
be.path(1.37,310,24,311,33,307,45,296,48,287,65,274,82,268,96,surf='p')
be.path(1.62,196.1,118,194,118,188,116,178,115,surf='p')
be.path(1.73,183,239,193,240,200,244,204,245,surf='d')
be.area('clear',45,118,67,89,98,87,111,112,131,109,149,92,189,93,
        215,108,274,105,284,148,279,166,240,172,189,169,184,204,135,214,
        109,205,81,193,52,190)
be.area('clear',184,94,198,51,198,9,193,-27,202,-38,218,-28,
        265,-12,297,-23,322,-9,335,37,302,61,271,97,239,107,205,120)
be.area('clear',183,203,222,185,227,227,209,287,185,289,171,271)
be.area('grass',198,-27,216,-28,236,-15,278,-12,310,-19,320,-2,314,26,268,65,212,63,202,23)
be.b('Swg',200,-31,6.2,5.7,1,2,height=2.67)
be.b('Od',304,28,6.1,10.4,4,1,shape='gable',attic='blind',trim='#bbb28f')
be.b('Sa',303.6,37.6,5.9,7.9,3,1)
be.yard('yard',314,26,12.3,8.7,-5)
be.yard('soil',202,-20.5,4.6,5.2,4)
be.fence('wire',296,20,298,16,323,14,322,41,300,43)
be.fence('wood',193,-35,193,-28,194,-24,198,-24,h=1.03)
w=be.b('Cbh',75.1,126.1,10.8,10.6,-3,2,height=3.52,rise=3.12,wall='#b3bbb5',trim='#f5f0db')
be.out([('Sb',68,126.4,2.7,8.7,-5,2),('Tw',71.6,117.9,4.3,3,-5,1),
        ('L',84.3,127.5,2.7,5.5,-4),('L',92.2,125.6,2.5,6,-2),
        ('L',95,124.8,2,6,-3),('Ss',84.6,116,3.9,3.5,-2,2)])
be.lot(2,64,106,98.5,134.8,76,w,kind='wood',end='mesh')
be.patch('beds',[(91.7,114.8,6.2,9.5),(90,131.4,3.3,5.1),(90.4,123,1.2,3)])
be.patch('yard',[(77,117.5,6.3,4),(84,121,8.1,3)])
be.path(.77,79.8,133.7,82,132.8,82.4,123.8,81.5,119.4,75.1,120,surf='p')
w=be.b('Hrt',120.2,118.8,5.4,8.2,11,1,wall='#825e42',trim='#ebe3ce',height=2.91)
be.b('Se',126.1,116,4.4,2.6,2,2)
be.lot(2,108,109.9,132.1,133.5,124.9,w,kind='picket',h=1.01)
be.yard('orchard',117.6,128.1,14,6)
be.yard('yard',125.9,121.1,4.5,7)
w=be.b('Odxv',157.3,129.1,11.1,8.9,5,2,height=2.92,windows=[2,1,2,2],gable='#ac8a60')
be.out([('St',165,130.6,3.2,5,5,2),('Sa',155.7,119.9,4.5,3.3,-4,2),
        ('Sh',160,114,3.7,3.2,0,2)])
be.lot(2,145,108,171,137.1,155.1,w,kind='picket',colour='#9e8e72')
be.patch('yard',[(155,135,8.6,2.6),(155,122.9,7,2.6)])
be.path(1.42,140,139,143,130.8,149,123,154,122.3)
be.b('Tm',201.5,120,4.3,4.2,-6,2)
be.fence('wire',193.7,111.2,193.6,119.2,198.7,124.2)
be.yard('soil',183,117.3,6.6,10.4,1)
be.out([('Sg',71.9,151.8,2.4,3.1,0,1),('Ss',75.2,160.2,6.4,3.4,1,0),
        ('L',75.6,170,9.3,3,0),('L',75.4,173.3,9.7,2.7,0),('L',84,172.3,3.3,6.3,2)])
w=be.b('Cbt',87.4,156.5,10.1,10.3,-6,0,rise=3.12,trim='#f5f0df',wall='#d6c296',height=3.46)
be.b('Sw',80.5,158.1,3.3,6.8,-6,0)
be.lot(0,68,142.5,95,190,77.7,w,kind='metal',colour='#798482')
be.yard('yard',79,149,9.4,6.4)
be.patch('beds',[(79.8,181.1,20.8,10.3,2),(91,169.8,5.3,11.4),(75.2,166,7.3,2.4)])
be.path(.8,74,146,72,148,69.2,151,69.1,158.4,68.9,166,68.8,176.1,surf='p')
be.out([('Se',126.3,152.7,6.1,3.1,1,0),('L',126.6,157.4,5.6,2.7),
        ('Sa',126.4,161.2,5,3.5,3,3)],archive=2015)
be.patch('beds',[(128,170.1,12.9,10.7),(119,212,30,17,-14)])
be.fence('wire',118,145,118,177,136,177,137,152,h=.95)
be.path(1.21,126,139,126,146,126.1,150)
be.out([('L',161,154.6,2.6,4.5),('L',160.9,160.1,5.5,2.2),('L',161.3,165.2,4.2,2.4),
        ('Sx',162.5,148.2,4.2,2.4,-11,0)])
be.patch('beds',[(169.4,160,9.3,21.4),(180,151,10,4.4),(160.2,171,5.9,2)])
be.fence('wire',158,145,156,173,176,174,183,162)
be.path(1.2,166,139.9,166,144.6,165.6,151,surf='p')
w=be.b('Pwxo',212.9,141.3,15.2,7.4,2,0,windows=[3,1,4,2],trim='#cce3e8',height=3.08)
be.out([('Sy',223.2,143.8,5.1,4.4,3,0),('L',211.5,150.4,2.8,5.4,8),
        ('L',215.2,150.7,2.8,5.5,8),('Te',226.8,127.8,2.9,5.7,18,3)])
be.lot(0,200.4,133,227.2,161,204.3,w,kind='picket',end='mesh')
be.patch('beds',[(211.4,156.5,11.2,3.6,7),(222.6,152.6,5.7,7.9)])
be.path(1.28,210,127,219,124,224.6,126.9)
be.fence('mesh',223.8,131.1,228,132.1,231,130)
w=be.b('Owt',240.3,150.2,8,9.9,-3,0,trim='#cbbf97',height=2.86)
be.out([('Sd',241.1,141.3,7.2,6.9,-2,3),('Aa',250.9,148.8,10.3,4.8,3,0),
        ('Td',274.5,142.2,3.1,5.4,-5,3)])
w['front']=3
be.lot(0,232.2,122.5,278.1,160,235.5,w,kind='wood',h=1.26)
be.patch('beds',[(250.4,133.6,13.5,7.6),(263.3,141.6,9.6,25.1),(251.3,141.1,9.9,4)])
be.yard('yard',238.5,131.4,10.1,8.3)
be.path(1.32,244,137.2,249.3,137.9,257.3,138.7,257.6,156,269.7,155.4,271.7,142.9,surf='p')
w=be.b('Cth',204.5,255.5,9,8.1,6,3,rise=2.39,wall='#a7c5b8',trim='#f3eccb')
be.out([('Sv',208,244,4,7.4,-4,3),('Td',201,284,6.1,5,7,0),
        ('St',196.8,251,5,2.2,3,3)])
be.b('L',199.8,271,3.2,7,3,archive=2017)
be.lot(3,191,234,218,289,256,w,kind='wire',end='wire')
be.path(.86,196,254,196,266,196.7,279,201,280,surf='p')
be.yard('orchard',209,269,8,17)
be.yard('soil',213.6,224.6,14.2,19.5,5)
be.yard('beds',205,237,7,3,8)
be.strip(53,145,57,182,7,6.1)
be.strip(65,114,66,123,3,7.1)
be.strip(74,103,104,94,5,5.7)
be.strip(102,133.2,116,134,4,6.1)
be.strip(110,127,120,127.9,3,4.7)
be.strip(91,144,127,144,9,5.5)
be.strip(117,149,116,186,7,6.1)
be.strip(96,161,108,177,5,7)
be.strip(92,191,165,181,14,9)
be.strip(100,201,149,198,9,7)
be.strip(115,112,127,113,4,5.6)
be.strip(124,168,141,161,5,5.3)
be.strip(140,111,149,107,3,6)
be.strip(118,64,167,96,7,8)
be.strip(160,197,181,230,6,10)
be.strip(190,250,190,281,7,4)
be.strip(211,251,213,270,5,5.4)
be.strip(202,243,202,235,3,4.5)
be.strip(215,94,221,113,4,6)
be.strip(231,124,251,115,6,9)
be.strip(228,146,225,158,3,6)
be.strip(201,146,199,161,4,6)
be.strip(272,148,280,137,5,4)
be.strip(245,161,274,159,5,5)
be.strip(169,83,191,80,3,6)
be.strip(189,-21,194,-34,4,8)
be.strip(295,31,300,44,4,7)
be.strip(277,4,285,31,6,9)
be.strip(311,50,333,42,4,9)
be.trees([(63,150,7),(129,113,11),(105,81,12),(160,71,11),(200,-44,9),
          (213,-41,9),(207,-35,5),(253,-4,7),(272,23,7),(276,82,8),(215,67,6),
          (185,124,4.8),(172,134,6.2),(156,173,4),(279,116,9),(293,139,8),
          (168,160,4),(162,177,7.1),(136,135,4),(235,93,5.4),(230,134,4)])
be.lamps(70,133.9,147,136.1,193,129.7,227.9,120.9)
be.view('Bereznik','Березник','Деревня среди полей',(365,177,131,-30,57),(155,135),
        'Старая улица идёт вдоль ложбины. От белой крыши у развилки колея уходит к отдельному двору на краю поля.',
        'Березник Берёзник Ваневка деревня')
be.view('BereznikLane','Улица Березника','К домам с синими крышами',(166,139.7,1.7,.7,61),(76,137),
        'За двумя дворами с синими крышами дорога заканчивается у опушки. По обеим сторонам стоят теплицы и невысокие ограды.',
        'Березник Берёзник пешком')
be.walk('Bereznik',229,116.5,216,124,197,131.6,186,136,169,140,144,139,101,139,71,137,57,135)
be.walk('BereznikSouth',197,131.6,191,143,189,160,188.5,188,186,208,182,239,179,259,178,277)


# Ключи — western approach and the main cluster. The axis of the double
# row of houses is rotated 75 degrees from geographic east. In Wayback 2015
# a long farm building stands on the far side of the through road.
kl=Frame(KL,'kl',-33220,16928,75)
ke=Frame(KL,'ke',-33100,16490,0)
kf=Frame(KL,'kf',-32950,16700,-43)
kl.fix(317166827,4.55,'d',527,4,513,.2,485,-2.8,447,-4,396,-4.7,331,-4.5,296,-3.8,
       280,-1.3,267,3.3,252.8,13.7,230.1,29,186,58,keep_start=True,keep_end=True)
kl.fix(317166856,3.43,'d',262,-66,224,-57,213,-54,205,-49,204,-42,218,-2,230.1,29)
kl.fix(317166882,3.55,'d',158,73,155,46,140,28,99,14,84,-18,83,-59,55,-140,
       keep_start=True,keep_end=True)
kl.fix(317167013,2.92,'d',430,-64,388,-69,358,-75,318,-83,294,-91,277,-75,262,-66,keep_start=True)
kl.fix(317167027,3.74,'d',262,-66,267,-58,276,-29,280,-1.3)
kl.fix(317167300,2.7,'d',288,83.8,271,76,258,66,254,56,252.8,13.7)
kl.fix(317167185,2.84,'d',565,133.1,571,107,568.3,53,563.2,33,553.5,20.7,541.2,11.4,527,4,keep_end=True)
edge=roads0[317167030][3]
roads_fix[317167030]=['',2.89,'d',edge[:next((i for i,p in enumerate(edge) if math.dist(p,kl.at(565,133.1))<.3),3)]+kl.p(565,133.1,548,126.8,529,123.7,
    505.1,116.4,471.2,98,439,92,413,90.3,373,93,344,96.7,318,93.2,288,83.8,
    249,85,202,88.8,167,91)+[edge[-1]]]
kl.road(3.3,156,48,163,44,178,43,193,37,207,29,222,29.5,230.1,29)
kl.road(2.65,206,29,208,23,217,20,230,26)
kl.fix(317167348,3.14,'d',-19,214,-19,191,-12,174,20,152,45,129,68,104,86,82.8,keep_end=True)
kl.road(2.7,68,104,90,114,105,131,116,150,121,168,117,186,107,200,86,220,
        72,248,65,269,56,282,42,292,7,306,-23,314,-65,318,-103,319,-128,324,-152,339,-180,360,-210,385,-242.5,420.2)
kl.road(2.45,-103,319,-96,344,-84,374,-79,392)
kl.area('clear',-244,427,-150,331,-102,314,-44,310,15,315,35,279,50,265,66,274,34,309,-28,331,-94,334,-147,351,-235,437)
kl.path(2.2,-41,187,-70,194,-78,203,-76,225,-73,239)
kl.path(2.4,-12,179,-36,183,-59,189,-97,194,-130,198,-154,208,-188,220)
kl.area('clear',-92,178,-8,161,53,165,72,185,103,197,85,223,
        49,259,12,274,-74,261,-85,222)
kl.area('clear',55,122,72,108,97,104,136,157,115,197,58,194)
kl.area('gravel',-80,202,-44,181,-23,177,7,184,28,216,30,252,-4,253,
        -28,260,-49,241,-72,247)
kl.area('soil',66,119,80,110,95,115,120,185,105,204,68,188)
kl.b('Is',-36.1,218,21.5,41,-7,0,height=5.18,rise=2.54,wall='#b3a491')
kl.out([('Ga',-12.7,227.3,20.8,7,-8,0),('St',9.1,218.1,5.9,3,-6,0),
        ('As',-10.3,200.6,9,5.6,5,0),('Se',14,202,6,4.1,8,3)])
kl.b('Fwx',90.6,154.8,19.5,70,-23,2,height=4.12,rise=2.43,
     archive=2015,wall='#ab9475',ridge=1)
kl.fence('wire',-76,201,-81,253,-59,263,-21,264,26,261,35,255,29,198)
kl.path(3.1,87,115,76,118,75,121,surf='g')
kl.path(2.88,-11,177,-32,187,-36,194,surf='g')
kl.b('Sd',304,127.2,7.6,5.6,-2,0)
kl.fence('wood',244,108,242,149,318,178,339,173,318,93.4,h=1.05)
kl.path(1.58,294,85,302,98,305,119,surf='p')
kl.area('grass',242,108,254,95,315,95,335,170,319,176,244,147)
kl.trees([(-16,151,7),(-6,170,5.3),(-77,190,5.8),(-84,243,9),(-62,264,8),
          (-46,272,9),(-28,268,8),(-14,272,11),(31,246,6),(39,218,7),
          (243,143,5),(304,145,5),(308,145,4),(310,154,4),(284,116,4.7)])
kl.strip(-81,259,-15,277,11,8.8)
kl.strip(-50,258,-28,258,6,4.9)
kl.strip(80,204,60,212,4,5)
kl.strip(309,156,324,167,4,4.5)

# Entrance triangle, the two houses opposite the cross lane and the low,
# elongated roofs of the original row. Private numbers have no map position
# here, so the 17 postal numbers are deliberately not assigned by sequence.
kl.area('clear',80,44,83,-65,151,-95,204,-131,250,-133,287,-112,
        334,-79,430,-101,453,-45,539,-31,562,-4,575,76,468,75,413,67,
        249,85,162,84)
kl.area('yard',153,26,178,25,183,38,207,26,220,24,220,30,187,43,154,48)
kl.area('gravel',262,-15,278,-29,287,-10,330,-13,344,-9,367,-12,374,-1,261,4)
kl.area('gravel',429,-12,447,-15,469,-7,472,-2,463,7,445,-1,430,-6)
a=kl.b('Bv',166.8,24.9,15.9,8.5,-22,2,height=3.21,windows=[2,1,4,2])
kl.out([('Sy',157.7,29.7,3.4,5.3,-22,2),('L',174.1,13,2.8,6,-19),
        ('Tz',171.5,7,6,3.9,-23,2),('Sh',150.6,16.3,4,4,-14,2),
        ('Sy',158.4,8.1,4.8,3.3,-22,2),('Sa',164,13.7,3.8,4,-22,2),
        ('Ss',178.6,26.1,3.1,6,-15,2)])
kl.lot(2,148,-3.5,183,35,166.2,a,kind='metal',colour='#7c554d',open_back=True)
kl.yard('beds',164,-13,11,20,-18)
kl.fence('wire',159,-3,155,-24,161,-28,177,-5)
kl.patch('garden',[(160.1,16,4.7,4),(173,30,6.5,3)])
a=kl.b('Cex',206,9,10.2,16.8,-16,2,height=3.27,ridge=1,wall='#c3cdc0',
       windows=[2,3,2,3],porchType='open')
kl.out([('Gw',215.4,10,6.6,7.4,-16,2),('Sw',209.6,-1.8,4,2.1,-9,3),
        ('Sa',193,8.8,5,4.1,-12,2)])
kl.lot(2,186.3,-8,220,20.1,214.9,a,kind='picket',colour='#a9b4a4')
kl.trees([(189,14,9.6),(193,13,6.3),(203,21.4,4),(177,34.7,4.3),
         (182.8,5.8,3.6),(160,6,4.4),(166,17.2,3),(206,-7.2,3.4)])
a=kl.b('Cs',192,-65.7,13.2,10.1,-15,2,trim='#edf2e5',wall='#dccb9c')
kl.out([('As',183.4,-61.8,3.6,9.4,-15,2),('Tw',186.9,-73,5,3.1,-16,3),
        ('Se',182.9,-77.4,3.2,3,-17,2)])
kl.lot(2,177,-84,201,-57.3,194.2,a,kind='wood',end='wire')
kl.path(2.7,207,-50,200,-52,194.2,-55,194.2,-57.3)
kl.patch('beds',[(188,-92.5,12.1,10.7,-18),(196,-113,10.7,21.9,-25),
                 (183,-111.4,3.6,13.8,-25)])
kl.fence('wire',179,-80,167,-106,179,-119,187,-125,201,-113,209,-89,200,-83)
a=kl.b('Cpth',226.8,-74.9,13.6,10.8,-14,2,
       wall='#e3daba',trim='#e4f1ec',gable='#c2d0c4',roof='#25576c',height=3.65)
kl.out([('Gw',213.3,-77,7.2,5.9,-15,2),('Sw',233,-84.9,5,4,-15,3),
        ('Ss',222.4,-84,9.8,5,-15,3),('L',216.4,-65.6,2.4,4.8,-16)])
kl.lot(2,207.1,-101,238.4,-62.1,222,a,kind='metal',colour='#647d78')
kl.yard('yard',224.2,-65,7.3,3.4,-16)
kl.yard('beds',232.2,-113.4,14.3,13.5,-10)
kl.strip(213,-99,230,-105,4,4.4)
kl.strip(178,-84,196,-84,4,5.5)
kl.strip(220,-118,237,-124,5,4)
kl.strip(289,-114,322,-114,4,6)
a=kl.b('Bvx',255.3,-10.3,22.9,10.5,-11,2,windows=[6,2,6,2],
       height=3.72,wall='#ceaa81',trim='#f1e4d1',rise=2.85)
kl.out([('Gs',272.6,-12,5.3,13.3,-11,2),('As',233.7,-9.9,4.2,5.3,-11,2),
        ('Td',244.7,-25.3,3.9,4.6,-16,2),('Sa',251.6,-25.3,5.8,5,-9,3),
        ('L',265.4,-34.9,6.7,2.4,-12),('Sw',269.9,-21.9,4.5,3,-12,3)])
kl.lot(2,227.6,-43,275.7,.3,249,a,kind='picket',end='mesh')
kl.yard('yard',261.5,-2.2,14.4,3.1,-10)
kl.patch('beds',[(235.5,-38,13,8),(255.1,-36.8,11,7.8),(235,-21,6,10)])
kl.fence('mesh',244,-41,245,-31.2)
kl.path(1.65,269.7,1.5,270.8,-3.4)
kl.strip(230,-14,241,-12,4,3.5)
kl.strip(226,-37,229,-17,5,4.1)
kl.trees([(232,-43,6),(231,5,4.2),(251,-27,3),(264,-22,4)])
a=kl.b('Hsu',293.2,16.5,13.3,9.8,-2,0,trim='#b8d6cd',wall='#977754',
       windows=[4,2,3,1],porchType='veranda')
kl.out([('Sy',292.4,27.5,4.1,5.7,-4,0),('L',291.7,33.9,6.7,3.1),
        ('Sa',299.6,27.3,4.5,3.5,2,3)])
kl.lot(0,282.4,5,305.2,39,293.4,a,kind='wood',colour='#91826e')
kl.strip(288,5,298,4,3,7)
kl.yard('beds',301,45,6,10)
kl.yard('yard',295.2,8.4,13,5.1)
a=kl.b('Cbx',311.7,-19.6,15.4,11.4,-1,2,trim='#e2e4db',height=3.52,
       rise=3.12,porchType='open',wall='#e3d39e',windows=[4,2,4,2])
kl.out([('Gw',321.9,-20.7,4.3,10,-4,2),('Te',296.4,-32.8,5.7,5.7,-1,2),
        ('Ss',302.7,-34.8,4.4,3.8,4,2),('Sx',313.6,-33,6.2,5,-3,2),
        ('L',324.6,-38.7,2.3,5.5,0),('St',324.2,-31.7,4.2,4.2,-1,2)])
kl.lot(2,288,-46,326.9,-10.1,302.1,a,kind='metal',colour='#507488')
kl.patch('beds',[(318,-55.5,13.8,15),(302.7,-56.4,10.1,14,-4)])
kl.yard('yard',297.7,-18.7,9.8,14.6)
kl.fence('wire',294,-46,293.9,-71,325.2,-77,326.2,-46)
a=kl.b('Hgx',345.8,-19.9,15,10.1,2,2,wall='#a58158',
       windows=[3,2,4,2],trim='#cde4d9',attic='twin')
kl.out([('As',333.6,-20.9,7.5,6.6,1,2),('Ge',359.5,-18.6,7.1,7.2,0,2),
        ('Sw',355.6,-40.5,5.6,3.6,-2,2),('Sz',346.7,-35.5,7.6,6.3,0,2),
        ('Tz',336.4,-34.3,3.9,3.9,-1,1),('L',362.1,-45.8,6.5,2.2,0)])
kl.lot(2,327,-49,365.7,-10.7,350.6,a,kind='wood',end='wood')
kl.patch('beds',[(346,-61.3,17.4,20,-4),(370.3,-60,11,18,2)])
kl.fence('wire',328,-49,328,-77,366,-77,366,-48)
kl.yard('yard',357,-29.4,11,10.6)
a=kl.b('Hsx',388.7,-18.9,12.3,8.1,4,2,height=3.08,trim='#cddfcf')
kl.out([('Gx',376.1,-20.8,4.6,7.7,0,2),('Sz',386,-34.9,7.3,5.3,3,2),
        ('Se',380,-34.1,4.3,5.3,0,2),('L',372.5,-37.6,2.8,6,-3)])
kl.lot(2,367,-45,399,-10.6,383,a,kind='picket',end='wire')
kl.yard('yard',383,-28,13.1,5.1)
kl.yard('beds',392,-55,10,12)
a=kl.b('Btx',431,-19.3,17.2,9,1,2,trim='#e9e4cf',wall='#ac745a',windows=[4,2,4,2])
kl.out([('Gy',416.2,-19.1,6.4,11.7,-2,2),('Aw',423.6,-29.6,8,7.2,3,3),
        ('Tq',444.2,-13.6,5.4,8.4,-5,2),('Ss',440,-26.4,4.8,3.3,-8,0)])
kl.lot(2,403,-40,453,-8.7,420.2,a,kind='metal',end='wire',colour='#7f5a4d')
kl.yard('yard',415,-30,9,7)
kl.yard('beds',430,-43,13.2,9.8)
a=kl.b('Osx',361.3,9.4,14.4,8.4,-2,0,
       trim='#b2d6d4',wall='#856949',windows=[4,2,4,1],height=2.9)
kl.out([('Ss',352.5,9.5,2.5,6.3,4,0),('Ay',373,8.2,7.7,8.4,2,0),
        ('Td',367.9,23.7,5.3,5,-3,0),('L',375.6,21.6,2.8,6,-6)])
kl.lot(0,348,1.1,379,27.3,370.8,a,kind='picket')
kl.yard('beds',364.7,42.6,23,20)
a=kl.b('Bvx',404.7,8.7,14.1,9.9,1,0,wall='#b17f68',trim='#d9ebec',
       windows=[4,2,4,2],height=3.33)
kl.out([('Gw',392.3,8,5.2,7.6,5,0),('Ts',399,22.3,4.9,6.1,8,3),
        ('Ss',382.2,9.4,4,9.4,0,2),('L',389,19,6,2.7)])
kl.lot(0,379.4,1.5,417.5,28.8,395.2,a,kind='metal',end='mesh')
kl.yard('beds',399.8,40.3,35,18.4,0)
kl.yard('garden',420.8,17.1,6.3,17.5,1.5)
a=kl.b('Cex',490.7,6.9,21.1,8.8,1,0,height=3.53,trim='#c9d9e1',
       wall='#c9c6ab',windows=[6,2,6,2],rise=2.81)
kl.out([('As',473.3,13.7,13,7.3,2,0),('Gx',477.7,6.6,4.3,6.2,0,0),
        ('Gb',505.3,7.9,7.2,8.8,2,0),('Ae',513.9,17.6,12.3,7.1,0,0),
        ('Tw',510.5,34.3,5.4,7.9,8,3),('L',528.7,31.8,6.6,2.2),
        ('Sw',519.6,33.4,4.3,3.3,-6,0)])
kl.lot(0,467,.9,511.4,27.5,482.5,a,kind='wood',end='mesh',open_back=True)
kl.yard('yard',511.7,25.3,14.1,8.5)
kl.yard('beds',493.8,46.5,31.3,30.1,-4)
kl.yard('orchard',528,45.7,17,24)
kl.fence('mesh',511.4,13,535.4,14,532.2,60,513.5,60,508,51,506,28)
kl.path(2.6,537,10,533,16,525,23,518,26,514,30)
kl.b('Sw',543,22.7,4.8,10.2,9,3)
kl.yard('gravel',535,19.2,8.1,12,9)
kl.b('As',404.8,-78.5,13.1,12.5,13,2,height=3.46)
kl.patch('beds',[(399,-102,18.2,19.2,9),(397,55,11.8,9.7,2)])
kl.fence('wire',383,-77,387,-115,433,-104,430,-71)
kl.path(2.4,406,-66.2,406,-71)
kl.strip(297,-20,299,-35,4,4.1)
kl.strip(318,-13,321,-24,3,4.3)
kl.strip(344,-11,353,-11,3,3.2,0,.4)
kl.strip(356,-47,368,-44,3,4)
kl.strip(383,18,399,30,6,3.9)
kl.strip(372,26,377,28,3,3.4)
kl.strip(429,-41,446,-36,4,3.8)
kl.strip(431,-14,449,-11,4,3.5)
kl.strip(503,21,506,53,6,4)
kl.strip(515,44,530,46,5,4.2)
kl.strip(516,52,530,54,5,4.5)
kl.trees([(252,-42,6),(291,-33,5),(332,-44,4),(362,-28,5),(368,-31,3.5),
         (402,-26,3.9),(338,-75,5),(454,-28,5),(365,29,6),(349,30.3,4.5),
         (417,26,6),(425,33,4.6),(411,-68.6,4.4),(489,-9.8,6),
         (535,40,3.8),(471,35.1,5),(521,26.5,4.3)])
kl.lamps(159,53.7,197,47.2,219,30,207,-43,249,-58,277,-34.5,289,-8.7,
         320,.5,359,-10,395,.3,436,-9.7,467,2.3,503,-7.3)


# The scattered yards by Ванёвка, including the easternmost point of the
# earlier lane along the meadows. The bank and three pond outlines belong
# to the common hydrography layer.
kl.b('Ow',47,-115.6,21.6,7.7,-21,2,windows=[4,2,5,2],height=2.97)
kl.out([('Ta',33.7,-129.9,7.1,4.7,-23,1),('Aa',48,-136.2,12,5,-19,2),
        ('Sd',66,-123,3.6,6,-22,3)],archive=2015)
kl.area('clear',13,-148,56,-152,89,-86,83,-42,38,-44)
kl.fence('wire',25,-138,18,-123,38,-67,60,-71,77,-77,62,-136,57,-141)
kl.patch('beds',[(49,-77,18.3,37.3,-20),(93,-114,21.1,13.5,-22),
                 (103,-74,25.8,11,-25),(112,-120,13,25,-21)])
kl.path(1.64,67,-107,60,-108,50,-107,46,-110)
kl.path(1.55,56,-139,61,-130,62.5,-117,57,-111)
kl.strip(38,-96,57,-102,5,4.2)
kl.strip(19,-129,23,-118,4,6)
kl.trees([(53,-110,4.1),(31,-105,4.4),(63,-132,4.8),(61,-108,5.1),(77,-107,7.5),
          (75,-84,5.3),(96,-71,5.2),(118,-60,4.4),(91,-109,5),(109,-135,7.6)])
ke.fix(317166898,3.45,'d',229,22.5,237,29,225,45,212,65,200,88,keep_start=True,keep_end=True)
ke.fix(317166977,3.79,'d',200,88,187,132,172.2,172,170,201,167,216,
       159.4,240,149.6,279,keep_start=True,keep_end=True)
ke.fix(317166921,3.15,'d',150,279,144,300,139,328,131,361,122.7,391.4,
       116.2,426,111.2,453.8,108.2,468.1,100.6,514,83,562.4,
       67.7,597.4,42.3,636.1,20.8,658.7,11.56,673.99,keep_start=True)
ke.fix(317166994,3.06,'d',111.2,453.8,118.8,446.4,142.1,444.9,157.5,435.1,
       182,416,212.5,385.4,keep_end=True)
ke.fix(317166940,3.4,'d',212.5,385.4,241,349,268,317,283,303.7,keep_start=True,keep_end=True)
ke.road(2.5,30,455.1,45,460.1,63.6,476,85,473,100.9,465.7,111.2,453.8)
ke.road(2.8,170,201,186.8,212.8,210,243.1,238,262.6,272,281,307.5,293.6,321.5,292)
ke.road(3.05,167,216,146.5,214.1,132,220,120,232,102.3,264.6,90,290)
ke.road(2.95,120,232,123,241.7,152,249,159.4,240)
ke.road(2.78,104.1,261,124,267,149.6,279,172,299)
ke.road(2.5,149.6,279,127.8,290,117.1,301,116.9,313,125,320,139,328)
ke.road(2.6,144,300,147.2,309,147.3,328,155.5,338,156.5,346,151.4,359,150,379,155.8,407,149,435,142.1,444.9)
ke.path(1.26,51,425.2,65,398,82.1,379,96.2,390.4,99.2,395.3,99,402.1,82,439,76,445,51,431.5,51,425.2,surf='p')
ke.path(1.68,131.5,359,117,355.7)
ke.path(1.68,117,355.7,89,348,71,342.4,68.7,332,73,318,81.7,311,
        112,317.2,128.5,325.2,126.2,349,124.1,355.7,117,355.7,surf='p')
ke.path(1.43,145,360,146.8,383,149.1,402,144.7,434,141.2,443.5,surf='p')
ke.area('clear',48,429,56,387,63,340,67,307,90,267,106,223,135,204,166,198,
        174,271,182,310,172,363,170,406,153,448,110,475,73,462,47,449)
ke.area('sand',138.5,296,155,299,178,331,180,344,164,380,152,389,
        145.3,357,134.5,356.1,128,344)
ke.area('soil',86,300,106,260,128,269,142,285,112,310)
ke.area('yard',110,239,122,219,136,213,164,211,158,241,155,248,125,239)
ke.b('Ig',97.4,305.3,25,6.1,14,1,height=2.77,wall='#a3b2a7',roof='#89a9a3')
ke.b('Gb',90.7,354.6,10.8,7.4,15,1,height=2.84)
ke.b('Gp',119.4,368,5.4,5.3,-2,1,height=2.53)
ke.b('Sc',118.8,376.2,6.2,4.8,12,1)
ke.b('Gp',153.3,316.4,6.3,11.8,4,3,height=3.15)
ke.b('Sp',159,323.5,5,7,10,2)
ke.b('Se',163,330.1,5.3,4.2,11,2)
ke.fence('mesh',75,310,86,298,88,283,104,254,135,258,h=1.5)
ke.fence('wire',162,412,164,356,186,331,161,291,h=1.27)
ke.fence('mesh',42,437,42,424,65,367,69.2,363.1,h=1.37)
ke.fence('mesh',76.4,360,89,363,104,367,107.8,376)
ke.fence('mesh',113,376,113.8,380)
ke.yard('gravel',103,356.6,6.7,4.7,16)
ke.yard('yard',148.1,347.5,24,22.3,12)
# The lines across the long pool are visible in the new Esri mosaic.
plan['sluices']=[ke.p(132.6,384.6,146.4,385.2),ke.p(130.5,389.1,146.8,390),
                 ke.p(129.5,394.1,147.3,395),ke.p(128.5,399.2,147.6,400.2)]
ke.strip(68.1,360.4,74.1,368.4,3,4)
ke.strip(88,357.6,98,365,4,3.2)
ke.strip(95,258,85,280,5,5.2)
ke.strip(65,365,45,405,7,6.8)
ke.strip(148,289,181,311,6,3.8)
ke.strip(165,379,177,349,5,3.7)
ke.strip(139,453,158,440,4,4)
ke.trees([(103,387.6,6.6),(107,379,3),(95,373,4.1),(109,367,4.5),(127,293,4.1),
          (103,253,7.1),(127,260,5.2),(126,232,4.5),(157,452,6.4),(121,445,4.1),
          (151,347,3.7),(75,450,4.1),(172,380,4.5),(119,421,2.8)])
ke.lamps(198,114,176.7,170,165.2,205,155.1,239,154,280,138,318,127,359,119.8,397,
         109.6,440,110,484,96,535,76.1,585,52,631)
a=ke.b('Cbh',116.1,584,10.9,10.8,-19,0,wall='#c99c70',rise=3.2)
ke.out([('Tb',126.7,565.4,8,9.4,-28,2),('Ge',122.4,552.6,4.8,5.8,-27,2),
        ('Sd',125.7,577.1,4.8,4.5,-27,2),('Aa',97,636,6,8,-28,1)])
ke.area('clear',80,622,99,546,127,525,160,599,170,640,112,661,86,651)
ke.area('yard',110,579,111,565,121,568,127,573,133,578,125,582,118,578)
ke.yard('orchard',134,630,25,31,-27)
ke.yard('beds',152,615,8.4,13,-27)
ke.fence('wire',101,570,108,545,149,530,177,626,110,658,88,636,85,622,99,578)
ke.fence('wood',99,578,99.5,576.5)
ke.opening('wood',99.5,576.5,101,572,h=1.31,col='#8b765b')
ke.path(1.66,79,573,99.9,574.1,108,574.6,114,577.8)
ke.path(1.05,108,575,119,572,123,570,surf='p')
ke.path(1.15,111,577,104,589,101,606,99,630,surf='p')
ke.strip(112,594,136,587,6,5.9)
ke.strip(101,619,119,614,4,5.4)
ke.strip(120,632,133,625,4,4.3)
ke.strip(126,642,140,635,4,4.6)
ke.trees([(104,554,6.2),(129,545,4.1),(144,578,6.7),(114,613,4),(97,633,4.5),
          (139,640,4.5),(144,593,3.6),(130,597,6.3)])
# Clearings and property lines by the two-track on the north side.
a=kf.b('Os',40.8,7.3,19.3,7.7,-23,0,wall='#7e664c',height=2.92,
       trim='#bbd1c3',windows=[4,2,4,1])
kf.area('clear',25,6,73,-11,86,17,31,33)
kf.fence('wood',30,7,31,32,79,17,74,-8,43,1)
kf.fence('picket',30,6,36,4.2)
kf.opening('picket',36,4.2,40,2.6,h=1.14,col='#999780')
kf.path(1.11,36,-4,37,-1.7,38.4,2.6,surf='p')
kf.yard('beds',61,17,27,11,-18)
kf.out([('Tz',60,-.9,5,3.4,-14,2)],archive=2015)
a=kf.b('Oa',-2.4,38.3,12.1,8.6,-24,0,trim='#d1b695',windows=[4,2,3,2])
kf.fence('picket',-14,41,-9,37.7)
kf.fence('wood',-2,30.7,5,27,14,42,8,52,-15,61,-26,55,-22,48)
kf.path(1.12,-6,26,-5,30,-4.6,33.1)
kf.yard('orchard',-3.2,50,13,7,-25)
a=kf.b('Cw',36.9,54.8,13.6,9.5,-4,3,wall='#b1c3bc',trim='#e9e8d9')
kf.out([('Tm',37.4,45.8,7.1,4.3,-6,3),('Sy',45.7,53.7,3.4,6,-4,0)])
kf.lot(3,26.6,40,89,74,55.5,a,kind='wood',h=1.26)
kf.patch('beds',[(77,56,15,27,1),(58,62,11.7,16,-3)])
kf.strip(55,40,84,35,5,5)
kf.strip(64,75,87,72,4,5.1)
kf.strip(30,65,48,75,5,6)
kf.strip(3,43,4,68,4,5.4)
kf.trees([(33,21,5.2),(64,4,4.3),(62,14,7.1),(46,2,5.1),(48,33,4.6),(57,42,7),
          (14,35,4.5),(-16,56,5.7),(-14,35,4.3),(-17,49,4),(37,71,6)])
# The red roof on Google is already roofless in the later orthophoto.
# Recover the earlier house and rear sheds, keeping their local footprint.
a=kf.b('Hm',-30.4,137.1,8.4,10,-4,3,archive=2015,trim='#d3c3a5')
kf.out([('Ss',-29.4,127.7,4.8,6.3,0,3),('As',-23.7,145.5,10.3,5.6,-5,2),
        ('Ss',-22.7,137.9,4.6,4.5,-4,2)],archive=2015)
kf.lot(2,-46.4,88,-12,154.7,-37.4,a,kind='picket',end='wire')
kf.patch('beds',[(-37.8,111.3,12.8,29,-1),(-22,109,12.5,25,-3)])
kf.yard('yard',-38.1,143.2,5.7,12.1)
a=kf.b('Od',-90.1,189.7,13.9,14.7,28,0,height=3.09,trim='#a3baa8')
kf.b('Aa',-47,186.5,9.1,8.4,-6,0)
kf.out([('L',-59.6,193,9.8,3.6,-8),('Ty',-55,211.3,7.5,3.7,-2,0),
        ('L',-51.9,200.1,5.8,2.6,-5),('Ta',-44.8,198.7,4.1,4.7,-3,0)])
kf.lot(0,-105,175.5,-39,225,-86,a,kind='wood')
kf.yard('garden',-72,210,26,21)
kf.yard('beds',-75,244,60,18,-6)
kf.path(1.36,-47,169,-47,181)
kf.fence('wire',-106,225,-104,257,-40,247,-40,225)
kf.strip(-41,147,-19,153,5,5.1)
kf.strip(-12,136,-12,108,6,5.1)
kf.strip(-81,213,-49,214,6,4)
kf.strip(-91,201,-83,216,4,5)
kf.trees([(-75,176,4.8),(-82,203,6.7),(-55,181,4.7),(-31,146,5.8),
          (-43,150,5),(-30,86,5),(-54,137,4.9),(-14,160,5)])


# Farmstead. The northernmost vaulted barn is still being erected in
# Google imagery, complete in Wayback 2025. The broken roof colours of the
# middle sheds have been kept. Highway 350582581 is the through road.
kf.area('clear',137,110,212,111,264,148,290,168,344,211,346,248,
        293,260,273,331,216,354,78,354,88,296,91,226,117,179)
kf.area('gravel',154,113,187,117,173,146,145,139)
kf.area('sand',162,163,196,156,261,155,290,175,290,215,261,229,
        221,231,175,222,141,206,149,196,162,195)
kf.area('soil',175,222,301,205,325,216,324,247,293,242,232,235,172,236)
kf.area('yard',122,238,196,229,253,242,281,258,254,321,209,340,103,342,96,309)
kf.area('concrete',179,275,190,271,211,279,221,283,217,296,186,287)
kf.area('gravel',96,311,205,306,259,315,237,342,92,342)
kf.b('Fm',191.3,129.9,36.3,17.7,4,3,height=4.15,rise=3.1)
for x,z,w,a in [(226.8,175.4,77.3,-1.3),(227.0,210.7,76,-.4),(166.9,331.0,81.5,-.3)]:
    kf.b('Ix',x,z,w,17.7,a,3,custom='vault',height=2.1,rise=6.5,
         wall='#a0a7a6',roof='#bdc4c4')
kf.b('Fx',147.5,262.9,36.4,19.4,-2.3,3,height=4.3,rise=2.83)
kf.b('Fw',171.9,261.2,11.2,11.8,-1,2,height=3.9,rise=1.85)
kf.b('Ia',184.8,264.1,13.1,20.8,-2,2,height=4.6,rise=2.2)
kf.b('Ip',191.6,242.2,7.5,11.8,-2,3,height=4.21,rise=1.53)
kf.b('Fh',203.5,258,21.5,19.1,-2,0,height=4.2,rise=2.47)
kf.b('Fx',227.5,257.3,25.9,19.5,-2,1,height=4.2,rise=2.47)
kf.b('Fa',153.5,298.4,51.8,18.1,-1.9,3,height=4.2,rise=2.33)
kf.out([('Ss',263.5,261.8,6.6,8.6,0,3),('Sb',121.3,323.3,6.4,5.7,0,3)])
kf.fix(317166919,4.3,'d',126.2,194.8,148,208,163.5,214.4,167.1,229.1,169,248,
       keep_start=True)
kf.fix(317166988,3.72,'d',243.1,255.6,261.3,251,275.2,258.2,283.5,269.9,281,285.1,
       275.5,302.5,262.8,315.5,249,321.1,228,315.7,207.5,311.8,189.4,310.2,
       156.3,313.9,124.2,314.3,97.5,304.5,keep_end=True)
kf.road(4.13,153.4,128.8,166.5,138.2,175.3,153.4,175.5,163,
        170.3,186.5,163.5,214.4)
kf.road(3.8,175.5,163,182,174,185.7,175)
kf.road(3.82,175.3,153.4,198,157,231,157,258,155.8,271,160,282,176.7,
        284.8,205,277.6,215.5,267.5,223,239.4,223.8,202,224.8,182,222.6,163.5,214.4)
kf.road(3.78,163.5,214.4,175.4,211.7,185.9,211.6)
kf.road(3.75,282,176.7,267.5,176)
kf.road(3.78,284.8,205,267.6,208)
kf.road(3.5,277.6,215.5,300,208,316,211,326,219,331,232,326,247,
        310,253.3,291,262.3,283.5,269.9)
kf.road(3.85,109.1,261.2,125.55,262.29)
kf.path(2.76,125.55,262.29,128.51,263.24,surf='d')
kf.road(3.6,105.1,277.8,143,282.1,163.8,281,183.4,277.3,193.1,291.5,191,310.1)
kf.road(4.17,97.7,303.7,118.9,299.8,125,296.9)
kf.road(3.72,89.96,329.28,110.2,332,123,332)
kf.road(3.55,209.9,332.1,231.3,332.5,244,328.8,249,321.1)
kf.road(3.46,102.2,250.6,128.1,241.9,149.7,243,166.6,236.6)
kf.fence('wire',151,115,190,111,246,135,270,139,289,153,309,187,330,195)
kf.fence('wire',113.2,341,216.7,347,259.3,332.3,276.4,313,292.1,277.1)
kf.fence('mesh',130.5,204.4,124,230,123,239)
kf.fence('metal',118.1,248.4,115.2,256.5,h=1.86,col='#7b7c72')
kf.opening('metal',115.2,256.5,113.7,266,h=1.86,col='#7b7c72')
kf.fence('metal',113.7,266,111.9,274.5,h=1.86,col='#7b7c72')
kf.strip(231,278,259,306,6,5.3)
kf.strip(211,270,231,273,4,4.7)
kf.strip(219,126,280,137,7,3.7)
kf.strip(65,104,105,122,6,3.3)
kf.trees([(105,131,4.3),(100,120,4.6),(241,287,5.3),(266,273,4.1),
        (246,289,3.6),(238,304,5.5),(198,112,5.1),(273,145,4.8)])
kf.lamps(168,140,166,179,157,211,170,238,122,257,117,278,118,295,114,310,263,310,278,179)
kl.view('Klyuchi','Ключи','Деревня у Ванёвки',(530,252,230,-29,55),(195,-65),
        'От шоссе одна дорога поворачивает вдоль жилых дворов, другая спускается к лугам. По ту сторону речки видны пруды и длинные крыши фермы.',
        'Ключи деревня Ваневка Ванёвка ферма')
kl.view('KlyuchiLane','По улице в Ключах','Вдоль палисадников',(247.5,18,1.7,.5,61),(326,-7),
        'У перекрёстка дорога огибает длинный дом. За ним идут дома с синими, зелёными и серыми крышами.',
        'Ключи пешком улица',url=map_link(kl.at(315,-19)))
ke.view('KlyuchiPonds','Пруды в Ключах','Между деревней и фермой',(196,497,86,-30,56),(117,350),
        'Колея делит три пруда. У северного берега стоит длинная постройка, через узкий водоём перекинуты мостки.',
        'Ваневка Ванёвка Ключи пруды',url='https://livingatlas.arcgis.com/wayback/#active=13192&mapCenter=57.2455%2C58.1410%2C17')
kl.walk('Klyuchi',162,71,186.5,58.5,230.1,29,252.8,13.7,267,3.3,280,-1.3,296,-3.8,
        331,-4.5,396,-4.7,447,-4,485,-2.8,513,.2)
ke.walk('KlyuchiPonds',172,172,170,201,167,216,159.4,240,149.6,279,
        144,300,139,328,131,361,122.7,391.4,116.2,426,111.2,453.8)
kf.walk('KlyuchiFarm',125,262,120,262,115,274,116,279,143,282.1,163.8,281,183.4,277.3,
        193.1,291.5,191,310.1,207.5,311.8,228,315.7,249,321.1)


# Шалыги. The two arms of Кузнецова, the road to the river stairs and
# the former farm to the south are discernible on successive Wayback releases.
sh=Frame(SH,'sh',-37712,16572,23)
kuz='улица Кузнецова'
sh.fix(317167961,4.11,'d',837,187,835.9,205,834.1,253,832.5,297,830.9,305,828.5,310.7,
       825.4,313.4,819.7,315.5,810.5,317,799.1,316.7,780.5,313.6,739,304.8,
       703,294.5,652,277.6,600,261.3,570.8,251.7,541.8,242,526.7,238,
       510,235.3,476.9,230.5,455,229.3,405.8,225.9,385.3,225,338,222.6,
       303,221.5,267.1,220.8,245,220.7,221.4,221.6,212,223.1,206,225.2,
       196,221,185,221.1,149.1,222.2,136.5,225.8,129,228.8,124,232.8,119.7,239.3,
       116.7,249,name=kuz)
sh.fix(317167969,4.26,'d',116.7,249,116.6,256.3,119,277,123.7,307,128.8,332,
       131,338.4,136.7,351.7,143.3,363,149.7,370.3,167,386.3,187.1,403.4,
       194.7,410.4,199.6,414.1,name=kuz)
sh.fix(317167953,4.86,'g',199.6,414.1,223.9,435.5,275,479.8,322,520.7,354.6,551.8,
       388,582.1,418,615.3,438,636.6,450.8,650.5,461,669,keep_end=True)
sh.fix(317167967,4.26,'d',199.6,414.1,205.4,406.1,208.5,392.1,210.6,373.2,211.5,350,
       211.6,321,211.2,296,208.7,260,206.6,244,205.3,237.2,205.3,230.7,206,225.2)
sh.fix(317168022,3.52,'d',-55,-175,-32,-139,-14,-114,14,-84,21,-72.3,
       41,-32.3,74,30.8,99.1,76.5,116,110.8,129.6,136.4,137.8,172,
       139.8,190,139.2,200.9,141.4,208,149.1,222.2,keep_start=True)
sh.fix(679789689,3.5,'d',476.9,230.5,477.8,220.2,476,205,472.6,174.5,471,146,
       471.2,141.1,469,130.5,465.8,124.7,460,121.3,418,109.6,398.1,104.2)
sh.fix(679789949,4.13,'g',471,146,473,141.7,477.5,137.6,484,135.6,489.3,136.1,
       523.5,143.6,558,152,594,161.6,621,169.7,631.6,173.1,638.1,172.2,
       643.1,168,646.6,161.2,649.7,144.6,654.6,108,657,74,keep_end=True)
sh.fix(679789690,4.62,'g',609.1,566.5,610.8,549.5,609.2,529.6,608.7,517,611.8,496,
       620.9,461,632.7,418.5,649.1,362.4,652.7,346.6,652.5,337.2,650.1,325.4,
       646,314.9,639.4,304.6,630.2,294.6,613.6,281.3,588,264.5,570.8,251.7,keep_start=True)
sh.fix(679790144,2.66,'d',354.6,551.8,356.5,537,351,524,349.4,510,353,489,
       374,417,386,379.8,388.9,363,399,329,404.7,310,405.6,288.8,405.8,225.9)
sh.road(2.67,398.1,104.2,344,85.1,299,71.2,277.3,64.1,269.7,64.2,261,71.8,255,88.7,
        255.4,95.1)
sh.road(2.51,139.2,200.9,119.7,239.3)
sh.road(2.44,129,228.8,120,224.6,111.5,224.7,87,229.7,61,234,33,238.7,13.3,241)
sh.road(2.84,210.6,373.2,222.8,367,239.3,365.9,270,369.8,298.4,374,341.2,381,386,384.4)
sh.road(2.91,205.4,406.1,221.4,404.8,225.7,403.9)
sh.road(2.46,194.7,410.4,185.1,419.4,178.8,428.4,171.6,442.3,150.6,472.1,
        147.9,482.6,149.1,502,144.8,546.5,132.3,597,122,680)
sh.road(2.32,185.1,419.4,159,436,133,451,109.5,466.6,104.5,474.5)
sh.path(1.1,186,418,177,414.3,167,412.2,154.7,415,128,426.4,107,443,79,455.7,65,472.6,surf='p')
sh.path(1.25,586,261.9,620,265.6,631.2,269.2,661.1,280.3,728.4,303.7,surf='p')
sh.path(1.57,472.6,174.5,483.6,161,496.1,152.2,517.6,143.3,surf='p')
sh.path(1.12,434.5,114.6,444,100.5,448.6,81,451,58,surf='p')
sh.path(1.3,344,85.1,349,83.1,361,76.2,367.3,71.5,surf='p')
sh.path(1.4,786,316.5,787.5,307.1,797.2,297,799.9,283.9,surf='p')
# OSM steps 679790580 are under the canopy north of the lane.
plan['riverSteps']=[[-37694.61,16388.58],[-37697.10,16380.33],[-37695.84,16362.04],
                    [-37696.47,16346.27],[-37696.47,16323.56],[-37698.36,16310.94],[-37710.95,16303.38]]

# West bend. Старый низкий сруб с четырёхскатной кровлей и узкими
# окнами следует облику изб на зимнем снимке 1980-х (УС, 2018/7).
sh.area('clear',12,186,106,176,118,126,136,117,165,118,169,198,227,192,240,224,
        206,238,211,338,199,413,152,380,136,359,98,343,52,327,28,295,9,262)
sh.b('Zs',123.9,158.7,8.4,9.1,-8,1,height=1.62)
sh.path(1.83,135.8,155,130,154,128.1,150.2,106.8,149)
sh.strip(67,135,111,127,8,3.4,1,2)
sh.strip(74,158,67,138,5,4.5,0,2)
sh.strip(122,173,134,168,4,5.7)
sh.strip(145,120,175,118,7,9.2,0,1.7)
sh.strip(185,126,184,190,12,6.5,0,2.4)
sh.b('Tw',182.9,179.7,3.1,4.75,-9,2)
w=sh.b('Cch',111.2,214.8,10.9,9.4,-6,1,'k4',wall='#b8d3cb',trim='#dceadf',streetSide=2)
sh.out([('Aa',100.9,214.2,8.4,8,-10,2),('Tn',92.3,215.5,7.4,6.8,-9,2),
        ('L',121.5,203.6,2.2,6.1,-6),('L',99,198,2.2,5.1,-5)])
sh.fence('picket',87,223.9,117,220.4,col='#7bb7b3')
sh.fence('picket',121,220.1,125,216,128.4,210,col='#7bb7b3')
sh.opening('picket',117,220.4,121,220.1,h=1.17,col='#7bb7b3')
sh.fence('wire',128.4,210,135.3,199,134,179.6,31.4,192.8,34,228,87,223.9)
sh.path(1.25,119.7,224.7,119,220.3,119.2,214,116.8,214)
sh.patch('beds',[(78.4,208.1,16,11,-6),(112.2,197.1,12.3,12,-7)])
sh.patch('soil',[(47.2,208.4,19.8,21.4,-6),(72.5,193.7,18.3,6,-6)])
sh.yard('orchard',63.7,218,39,6,-9)
sh.strip(46,221.2,86,215.1,6,4.7,0,.63)
sh.strip(36,198,71,191,7,4.1)
sh.strip(91,192,113,186,6,5.4)
sh.trees([(119,183,7.3),(145,199,7.5),(148,206,6.9),(151,208,6.1),(148,193,8.3)])

w=sh.b('Cbxv',189.9,209.3,17.7,10.6,0,2,'k6',wall='#d1cfb9',height=3.36,windows=[4,2,5,1])
sh.out([('Ts',180,199,6.2,8.6,2,0),('Gw',178,211,4.7,9.9,-2,2),
        ('As',165.3,198.3,10.7,7.2,-2,3),('Gd',165.3,209.4,6.5,5.5,0,2),
        ('Se',170.4,205.8,3,4.7,0,1),('L',161.4,204.3,5,2.5)])
sh.lot(2,157.2,187,203,216.9,186.4,w,kind='metal',colour='#435f77',drive=2.39)
sh.fence('wire',157.2,187,153,118,180.4,119.9,183.6,187)
sh.yard('soil',168,158,16,38,-3)
sh.strip(197.2,130,199.5,187,8,7.4,0,2)
sh.strip(189,155,190.8,183.6,5,4.2)
sh.b('Sg',232.3,202.1,10.6,4.7,0,2)
sh.b('Sq',241.7,206.5,6.9,5.7,0,2)
sh.b('Sd',210.2,205,7.5,10.3,2,2,archive=2015)
sh.fence('wood',205.3,214.6,214.9,214.6)
sh.fence('wire',205.3,214.6,206.5,194.5,251,190,250.7,215.8,219.2,215)
sh.path(1.11,218,222.6,217.1,212.2,214.5,210.5,211,211.2,surf='p')
sh.strip(216,180,250,176,9,8.8,0,4.4)
sh.strip(213,172,209,147,6,5.8)
sh.strip(230,187,245,189,4,7.9,0,1.7)

w=sh.b('Crto',98.3,248.9,9.4,11.9,-7,1,wall='#d3c5a7',trim='#eff0e0',windows=[2,2,3,1])
sh.out([('Tm',89.7,267.3,7.8,6.4,-11,2),('Sa',76.6,269.4,7.9,6.3,-12,0),
        ('At',64,276.5,9.2,5.7,-16,0),('L',70,256.9,2.9,8.1,-9),
        ('L',67.1,247.8,2.7,5.3,-11),('Ge',102.4,275.8,5.3,9.6,-3,1),
        ('Tq',91.2,295,6.3,4.7,-14,2),('Gt',90.1,304.5,7.5,6.7,-14,1)])
sh.fence('wood',107.2,253.5,106,231,14,249,21,279,58.1,280.5)
sh.fence('wood',107.5,257.3,108,298,111.8,304.1)
sh.fence('wire',19,273,50.6,267.7,74,262.7,99,260.1)
sh.fence('wire',58.1,280.5,43,295,56,310,82,310.3,111.8,304.1)
sh.opening('wood',107.2,253.5,107.5,257.3,h=1.41,col='#805744')
sh.path(1.8,116.6,256.3,107.5,255.5,104.8,254.6,104.1,248.3)
sh.path(1.03,103.7,255.3,98.5,271.9,98,297,96,301)
sh.patch('beds',[(73.2,249,5.3,12,-10),(64,285.6,23.6,7.7,-15),(86.2,247.4,6,12,-11)])
sh.yard('soil',46.2,255.3,26,15,-12)
sh.yard('orchard',52.1,299,14.3,9.1,-14)
sh.strip(46,297,58,301,4,4.9)
sh.strip(85,272.1,98.3,269.3,4,3.2)
sh.strip(80,281.6,97.1,284.3,5,4.4)
sh.strip(104,232,110,257,4,5.2)
sh.strip(44,282,14,280,6,6.1)

w=sh.b('Ow',95.8,336.6,10.3,9.4,7,1,attic='window',trim='#d5dfd2')
sh.out([('Sw',102.9,341.8,3.3,5.4,5,0),('Se',88.2,336.2,3.5,5.7,3,1)])
sh.lot(1,80,312.2,115.6,345.2,337.9,w,kind='wood')
sh.fence('wire',80,313.1,55,315.1,51,329.2,77,338,79.9,337.1)
sh.yard('beds',64.3,322.5,14.3,9.6,6)
sh.yard('soil',74.6,328,6,10.8,-4)
sh.strip(98,313,109,315.8,4,9.5,0,1.9)
sh.strip(81,328,105,325,5,8.8,1,1.8)
sh.strip(88,350,97,392,8,7.7,0,3.1)
sh.strip(113,343,111,321,5,7.4,0,1.4)
sh.strip(20,290,9.8,359,11,6.8,0,3.1)
sh.strip(19,339,20,390,7,4.2,1,3)
sh.strip(122,235,159,239,7,6.4,0,2)
sh.strip(132,337,136,319,3,7.8)
sh.strip(146,352,169,354,4,6.9)
sh.strip(161,275,186,269,5,5.3,0,1.5)
sh.strip(189,236.1,189,259.6,5,5.7,1,2.7)
sh.strip(139,280,153,297,5,3.1)
sh.b('Gz',155,238.3,4,5.1,3,0)
sh.b('Sg',174.4,285.8,5.5,4.9,1,1,archive=2015)
sh.yard('grass',161,258.3,66,57)
sh.yard('soil',158.4,289,12,13,-13)
sh.fence('wire',121,262,127,305,166,298,204,294.9)
sh.fence('wire',127,279,203.6,267)
sh.fence('wire',169,298,162,273)
sh.path(.98,205,285,190,286.1,178,285.6,surf='p')

w=sh.b('Odh',197.9,306.8,8.6,15.7,2,1,windows=[1,4,0,2],trim='#d2e4e2',height=3.12)
v=sh.b('Oa',186.6,316.9,12,8.7,-3,2,windows=[2,0,3,1],trim='#d9e4da')
sh.out([('Ga',186.2,295,10.8,6.6,-3,1),('Gw',198.2,294.7,8.1,5.6,-4,1),
        ('Sv',191,323.1,10.5,3.3,-3,1),('Ge',202,324.8,5.6,4.2,2,1),
        ('Ss',187.8,308.4,8,5.5,2,3),('L',174.6,307.4,4.6,2.5,-4),
        ('L',181.5,308.7,2.4,5,-4),('L',178,317.6,2.3,6,-1)])
sh.lot(1,169,289.2,205.8,328.1,306.3,[w,v],kind='picket',colour='#a09574')
sh.fence('wire',169,304,140,312.2,144,329,170,324.9)
sh.yard('soil',156.6,317.8,21,13,-14)
sh.yard('beds',175.9,313.9,7.6,14)
sh.b('Aa',187.8,363,12.2,4.9,0,1)
sh.b('Sh',202.9,365.2,4.1,4,2,1)
sh.fence('wire',201,328,197.5,353,196,404,155,367)
sh.strip(176,337,196.4,339,5,6.7)
sh.strip(156,348,193,351,7,6.3,0,2)
sh.strip(170,368,190.1,390.5,4,5.1)

# Former long cowshed and smaller utility building southwest of the forks,
# both removed by the 2017 Wayback release. Tree cover now follows the walls.
sh.b('Fe',81.4,500.1,22.7,72.2,6,1,height=3.98,finish='brick',archive=2015)
sh.b('Sa',146.8,453.7,8.1,11.1,-6,0,height=2.87,archive=2015)
sh.area('clear',57,439,112,446,121,495,105,541,56,543,51,526)
sh.yard('yard',82,505,32,89,7)
sh.path(2.34,104.5,474.5,99.3,494.8,97,514.8,89.5,535)
sh.path(1.15,149.1,502,122,515.8,97,514.8)
sh.strip(59,460,49,519,8,4.2,0,3)
sh.strip(105,458,106,495,6,4.6,0,1.8)
sh.strip(115,507,110,533,5,5.2)


# Middle stretch. Roof centres and seams distinguish the house, cold vestibule,
# woodshed and neighbouring outbuildings in the long connected farmyards.
w=sh.b('Cph',269,111.9,11.7,10.1,-8,3,wall='#c5d0cd',roof='#425e75')
sh.out([('Ts',253.8,116.1,7.5,5.9,-6,2),('Sg',251.6,93.9,4.1,5.1,-9,1),
        ('L',261.6,116.8,2,6.3,-4),('L',263.1,126.3,6.8,1.5,-2)])
sh.fence('wire',253,96,246.6,96.8,249.2,120.7,280.3,123.7,268.6,66.3)
sh.path(1.43,255.4,95.1,259.1,104.2,261.6,112,262.4,112)
sh.yard('yard',257.2,106.8,8.3,13,-8)
sh.patch('beds',[(253.8,129,8.1,3.8,-4),(272.8,121,9.4,3.1,4)])
sh.strip(232,80,250,88,5,7.4,0,1.5)
sh.strip(251,104,236,146,8,6.7,0,3.4)
sh.strip(292,109,298,148,8,5.5,1,2)
sh.strip(280,88,316.5,87,6,6.8,0,2)
sh.strip(304,67,303,47,5,6.1)
sh.strip(350,43,339,66,5,5.9)
w=sh.b('Crxt',425.3,90,13.9,8.4,16,2,'k12А',height=3.96,rise=3.29,
       wall='#d8ba8d',trim='#fff5e9',windows=[3,0,4,2])
sh.b('Gr',434.1,92.4,3.8,9.9,16,2)
sh.b('Bpy',407.4,85.1,7.8,11.3,18,2,finish='brick',wall='#d8c19e',gable='#eee5d5')
sh.out([('Sr',401.2,91.2,3.6,3.9,18,2),('Sw',410.8,76.5,5.4,3.1,18,0),
        ('Ts',372,77.6,4.9,6.1,16,2),('Sa',376.8,79,4.7,5,21,2),
        ('L',383.8,86.3,12.6,2.4,18),('L',394.4,89.7,7.9,2.5,18),('L',396.4,52.9,8,2.1,7)])
sh.fence('metal',342.1,71.9,408.3,92.8,col='#6e797b')
sh.fence('metal',412.4,94.3,438.1,100.5,col='#6e797b')
sh.opening('metal',408.3,92.8,412.4,94.3,h=1.59,col='#804c43')
sh.fence('wire',438.1,100.5,443,55.1,384,43.1,359,40,344,40,342.1,71.9)
sh.fence('mesh',397,45,393,68.1,390,86.6)
sh.path(2.37,403,105.7,410.7,94.1,415.3,90.9)
sh.path(1.2,410.1,94,413.6,94.8,420.1,95.9,424.2,94.6)
sh.path(1,410.1,94,406.1,92.6,405.1,92.3)
sh.yard('clear',393.8,68,95,43,10)
sh.patch('soil',[(404.7,59.1,9.7,12.6,8),(362,53,23,14,3)])
sh.yard('beds',394.2,60,6.1,10,11)
sh.strip(360,73,390,81.5,8,3.7,0,.86)
sh.strip(416,55.2,441,59,5,3.9)
sh.strip(437,65,438,82,4,4.8)
sh.strip(341,92,369,112,7,6.1,0,3.1)
sh.strip(367,115,379,127,5,7.2)

w=sh.b('Hsh',296.9,204.4,8,10.8,2,2,'k10',windows=[1,1,3,1],wall='#987450',trim='#dce8e4')
sh.out([('Oe',289.3,208.4,5.8,7.9,-1,2),('Sa',282.3,210,7.2,4.3,-1,2),
        ('Tb',289.5,197.8,5.7,6.3,2,3),('Ab',304.6,204.7,6.4,10.4,0,2),
        ('L',282.1,196.6,2.1,5.1,5),('Sg',308.7,193.6,3.6,5.1,-8,3)])
sh.lot(2,270.8,186.4,308.9,218,298.7,w,kind='picket',colour='#97a791',drive=1.61)
sh.fence('wire',272.1,186.4,271,147,297,143,305.1,186.4)
sh.yard('beds',286.1,172.1,6.2,15.6,-15)
sh.yard('soil',285.6,170.4,19.1,24.6,-12)
sh.patch('yard',[(294,215,10.1,5.8),(303,212.9,5.7,4)])
sh.strip(265,149,294,144,7,6.2,0,2)
sh.strip(267.8,157,267.4,197,7,7.9,0,2.7)
w=sh.b('Crxt',324.1,210.4,9.9,10.2,0,2,height=3.8,rise=3.57,trim='#ffedde',gable='#e1d5b3')
sh.out([('Ar',323.4,198.9,8.5,11.7,2,3),('Gw',330.4,211.4,2.3,9.6,3,2),
        ('Te',314.5,190.4,4.9,5.9,-11,1),('L',324.5,186.9,6.3,2.4,-10),
        ('L',324.9,176.9,2.3,6,-14)])
sh.lot(2,310.4,177,334.3,218,316.4,w,kind='metal',colour='#8f5c51')
sh.fence('wire',310.4,177,301,145,330,143,334.3,177)
sh.yard('beds',317.1,180.3,10.6,5.7,-7)
sh.patch('soil',[(322.2,191,6.7,3.1,-8),(313.8,159.1,13,18,-6)])
sh.strip(299,146,304,186,8,5,0,1.5)
sh.strip(327.6,143,334,182,9,4.1)
sh.strip(304,145,326.4,144,7,4.7,0,1)
w=sh.b('Hpv',346.8,205.7,7.5,12.2,-6,2,windows=[1,3,2,1])
sh.out([('Sd',357.6,210.7,4.2,4.4,-6,2),('Sa',360.7,174.7,6.2,4.2,-6,2),
        ('Sw',365.7,152.6,3.3,3.1,-6,2),('L',355.1,215.3,6.1,1.7,-6)])
sh.lot(2,336.9,187.6,364.3,217.3,342.1,w,kind='wood',drive=2.28,open_back=True)
sh.fence('wire',336.9,187.6,331,143,351.7,139.3,360,178.1,364.3,187.6)
sh.yard('yard',345.4,214.2,12.1,7,-7)
sh.yard('orchard',347.3,169.2,10.2,42,-10)
sh.strip(339.8,145.1,349.7,188.4,9,5.1,1,2)
sh.strip(350,141,361,198,11,6.6,0,2.2)
w=sh.b('Cxht',379.5,215.1,13.5,6.4,-4,2,wall='#d8dfd5',trim='#d6eeee')
sh.out([('Td',375.8,208.7,10.2,5.4,-1,3),('Sg',388.7,210.3,4.4,2.9,-9,2),
        ('L',383.8,195.3,7.2,2.3,-8),('L',383.6,198.6,6.6,2.3,-8),
        ('Gs',375.2,188.8,4.5,5.7,-8,3),('L',377,195.7,1.8,6.3,-12)])
sh.lot(2,364.3,190.1,398,220.7,372.2,w,kind='picket',colour='#7aa0a3')
sh.fence('mesh',364.3,190.1,352,139,379,132.7,398,190.1)
sh.yard('soil',383.7,177.9,11.2,23.2,-15)
sh.yard('beds',373.8,178.7,7.9,20,-17)
sh.strip(355,139,394,130,8,7.7,0,1.3)
sh.strip(390,146,400.4,173,5,6.2)
w=sh.b('Hsh',410.6,209.3,12.6,8.2,-4,2,wall='#846c55',trim='#dfe5d7')
sh.out([('Gw',416,216.2,7,4.7,0,2),('Sa',405.7,201.5,7.6,5.3,-5,3),
        ('Sw',419.3,211,3.9,5.4,-4,1),('Td',419.2,190.2,7.2,11.2,10,2),
        ('Sq',426.1,185.3,3.5,5.7,1,1),('Aa',422,199.4,5.4,5.1,4,1),
        ('L',427.7,211.1,2.4,6.1,3),('L',431.1,211.4,2.1,6.4,3),
        ('L',402.9,186.8,7,2.6,-5),('L',402.8,191.1,7,2.4,-5),
        ('L',418.1,168.7,2.5,6.5,5),('Tg',446.6,186.2,5.1,4.8,8,1)])
sh.lot(2,398,181.5,435.8,221.1,406.8,w,kind='picket',colour='#beab89')
sh.fence('wire',398,181.5,392.3,128.7,421.3,126.4,435.8,181.5)
sh.fence('wire',421.3,126.4,454.3,123.2,469.2,211.1,437,213)
sh.yard('soil',402.6,161.5,14.2,25,-4)
sh.patch('beds',[(403.1,190,10.4,9.8,-3),(413.5,185.1,3.3,11.6,2),(425.6,211.3,12.9,6.5)])
sh.strip(401,124.6,449,123.6,10,9.2,1,1.8)
sh.strip(455,126.4,465,208,16,8.3,1,1.3)
sh.strip(429.4,165,437,190,4,6.6,0,2.5)
sh.strip(433.6,196,454.3,209,5,6.6,0,2.8)
sh.strip(392.5,200,398,221,4,7.4)
sh.strip(421.3,137,417.3,162,5,6.1)

# The old holdings on the south side, with narrow rear strips of tilled ground.
w=sh.b('Osh',236.7,239.7,16.4,9.2,-5,0,'k1Б',height=3.57,windows=[6,1,3,4],
       trim='#6bc5c8',wall='#694d3c',custom='urallog',rise=3.25)
sh.out([('Ta',250.1,239.9,7.4,7.6,6,0),('Sa',214.8,245.6,4.4,5.4,0,3)])
sh.lot(0,214.1,225.7,258,282.8,233.6,w,kind='picket',colour='#a59b7b')
sh.yard('soil',230,263.4,21.7,31,-10)
sh.strip(218.4,231,228,229,4,6.4)
sh.strip(222,287,249,279,6,6.2,0,2.9)
sh.strip(242,275,255,262.3,4,4.5)

# long ridge of the farm facing the north street
sh.b('Fe',274.3,241.7,15.2,23.6,-2,0,height=4.32,finish='boards',wall='#9d8f76')
sh.b('Aq',266.6,266.1,8.5,24.5,-3,3,height=3.45)
sh.out([('Ts',275.5,270.1,5.5,14.1,-4,3),('Aq',290.8,257.3,4.7,18.9,0,0),
        ('L',260.7,269.6,2,8.1),('Gs',286.4,241.2,6.4,11.7,1,0),('Sg',289.4,228,4.2,3,1,0)])
sh.lot(0,258.4,225.2,299.5,279.3,265,None,kind='wood',drive=2.7,open_back=True)
sh.path(2.11,265,225.2,269.2,227.5,274,228.3)
sh.fence('wire',279,246.7,299.6,247.1)
sh.fence('wire',258.4,279.3,258.5,310,208.8,321)
sh.yard('yard',270.4,227.9,18,4)
sh.patch('soil',[(282.8,291.2,5.6,31,-3),(249,292.5,23,23.2,-9)])
sh.area('grass',215,282,258,280,258,311,215,318)
sh.strip(217.3,299,222,315.8,5,9,1)
sh.strip(233,296,233,308,3,6.7)
sh.strip(231.1,318.2,258,313.1,4,5.4)
sh.strip(297.4,257,298.8,313,9,6.7,0,2)
w=sh.b('Cxht',327.3,236.9,20.6,9.8,3,0,'k1',wall='#ddd8cd',trim='#5393a1',
       height=3.35,windows=[5,2,3,1])
sh.out([('Sw',321,248.2,9.2,11.3,2,3),('Ts',307.5,234.2,8.3,7,2,0),
        ('L',310.2,267.6,6.9,2.5,17),('L',321.5,257.5,6.9,2.6,0),
        ('L',321.5,261.4,6.9,2.4,0),('Se',336.1,263.4,4,3.5,0,3),
        ('Sq',338.4,292.7,4,4.1,5,3),('L',315.1,287.8,2.6,5,3)])
sh.lot(0,300,226.9,340,292.7,315.5,w,kind='picket',colour='#789895')
sh.fence('wire',300,292.7,301,363,344.7,361.9,340,292.7)
sh.fence('wire',323.5,293,322.9,363)
sh.patch('beds',[(312.6,261.2,8.8,6.3,9),(340,246.4,3.8,9,0)])
sh.patch('soil',[(327.6,279,11.2,28,-1),(308.5,244.1,10.6,8.1)])
sh.yard('grass',319.6,330,36,66,-2)
sh.strip(302.3,243,304.4,267.5,5,4)
sh.strip(300.2,314.8,300.4,361,7,5.3,0,2)
sh.strip(339.6,291,343,340,6,3.1)
sh.b('Tg',347.8,233.5,6.5,6.9,0,0)
sh.b('Sa',348.6,239.5,3.8,3.2,14,3)
# The 2015 and 2017 roof lines resolve the shell and debris now at the bend.
w=sh.b('Odx',371,241.6,16.3,8.8,-2,0,archive=2017,windows=[3,2,2,1],height=3.07)
sh.out([('As',367.6,250.6,12.1,8.3,-1,3),('Gr',383.9,234.6,6.4,6.9,6,0)],archive=2015)
sh.lot(0,353.1,230.6,395,301.6,360.2,w,kind='wood',h=1.19,colour='#988671')
sh.fence('wire',341.1,298.9,396,302.5)
sh.yard('beds',363,271,12,22)
sh.yard('soil',377.5,276.4,17.2,31,-1)
sh.yard('yard',361,240.1,5.2,13.3)
sh.strip(386,235.6,383.1,296,10,5.7,0,2.3)
sh.strip(349,301.3,375,302.1,5,4.4,0,2)
sh.strip(366,338,377.1,355.6,5,6.1,0,1.9)
sh.b('Ta',415.9,243.5,7.1,7.9,2,3,archive=2015)
sh.fence('wire',412,232.6,436.2,233.3,431.3,294,407.8,293,410.4,260)
sh.path(1.17,405.8,245.3,410.8,243.7,411.5,243.7)
sh.strip(416,251,421,267,6,6.4)
sh.strip(411,274,422,261,4,5.7)

w=sh.b('Cbxt',226.8,331.3,10.2,13.5,-5,3,windows=[2,3,0,3],trim='#e7eeec',height=3.65)
sh.out([('Ab',227.2,343.5,10,9.9,-4,3),('Gz',227.6,352.1,7.6,6.6,1,3),
        ('Gw',219.2,331.5,3.6,6.1,-4,3),
        ('Se',223.9,356.9,8.7,2,-4,1),('Sb',242.8,334.1,5.8,4.6,-11,2),
        ('Tb',242.9,343.7,5.1,4.9,-5,3),('L',253.6,333.7,1.9,7.9,-4),
        ('Sh',243.7,352.5,4.7,3.3,-12,2)])
sh.lot(3,215.6,321.4,252,358.6,339,w,kind='metal',colour='#4d7290',drive=2.28)
sh.fence('wire',252,358.6,257.2,363.9,301,363)
sh.yard('beds',237.4,336.5,7.6,9.3,-6)
sh.strip(240.5,351.1,251.5,355.7,4,3.9)
sh.strip(258,327,276,332,4,4.4)
sh.b('Bb',230.9,377.5,9.2,10.2,-6,3,wall='#aa8466',height=3.84,streetSide=3)
sh.out([('Fa',232.6,387.4,10.9,8.6,-6,3),('Fr',234,397.7,10.5,11.1,-6,3),
        ('Am',235.4,407.4,9.4,7.6,-6,3),('Gw',240.6,377,8.6,5.2,-8,2),
        ('Tw',245.1,402.3,10.5,6.1,-6,2),('Tb',260.4,376.8,6.6,6.3,1,2),
        ('Tm',244.1,419.1,6,7.4,-10,3),('L',259.8,408.2,2.2,6.9,-8),
        ('L',265.2,415.9,2.3,6.1,-6),('L',242,427,2.4,4.1,-3),
        ('Sa',251.7,414,4.6,6.2,-5,1),('Se',233.3,422.2,8.7,2.2,0,2),
        ('L',248.2,427.6,2.4,6.1,-2),('Sw',318.4,436.1,3.2,7,2,3)])
sh.fence('wire',211,412,231,426.7,239,429.3,266,435.8,316.8,436,319.9,382.8,
         290,378,268.5,374.3,251.6,372.7)
sh.fence('mesh',266.1,376,266.2,425.9)
sh.fence('wood',219,385.5,219,402)
sh.path(2.17,210.6,373.2,221.2,375.7,225.4,377.9)
sh.path(1.22,221.4,404.8,225,412.9,235.8,415.5,245.7,413.6,247.4,410,253.9,409.5,262.9,414.2)
sh.patch('yard',[(218,397,14,17,-4),(221,381,7,16,8),(238,413.4,18.1,5.6)])
sh.patch('soil',[(289.6,392.8,40.6,16.9,1),(289.6,421.1,32.1,11.1,2)])
sh.patch('beds',[(262.1,391.6,8.8,19.4),(276.4,420.6,8.6,8.5)])
sh.strip(248,386,255,384,3,4.5)
sh.strip(266,372.6,314,378.1,8,3.4,0,1.8)
sh.strip(250,440,286,470,8,3.1,0,2.3)
sh.b('Sw',304.5,479.5,6.5,6.1,-12,2)
sh.path(1.3,299.1,500.2,299.1,490.7,305.2,483.3,surf='p')
sh.strip(296,468,325,458,7,6.6,0,2)
sh.strip(312,480,327,498,4,7.7,0,2.6)


# Behind the lane on the east. Its modern entrance follows the tree line.
w=sh.b('Cbx',472.8,243.1,14,8.7,2,0,'k7',trim='#e8efe7',height=3.71)
sh.out([('Se',462.8,242.1,5.2,6.6,1,2),('Ss',480.6,249.9,3.6,3,1,0),
        ('L',465.1,254.5,2.6,7,3),('Gw',474.5,256.2,4.7,10.9,1,0),
        ('L',458.1,253.6,2.1,3.6,5),('Sw',474.1,284.9,2.8,3.3,1,2)])
sh.lot(0,447.9,235.4,477.9,307.8,465.9,w,kind='metal',colour='#607e8b')
sh.fence('mesh',447.9,235.4,442.5,235.1,437,307.5,447.9,307.8)
sh.yard('soil',452.4,281.1,14.9,39,3)
sh.yard('beds',452.5,248.7,10.9,21.5,1)
sh.yard('beds',472.8,274.6,4.2,20.5)
sh.patch('yard',[(472.9,248.8,8.2,3.2),(463.9,243.5,10.2,9.2)])
sh.b('Te',487.3,246.8,8.2,7.3,6,0,archive=2015)
sh.path(1.2,486.1,231.7,488.2,240.3,487.8,242.6)
sh.yard('soil',491.1,282.3,18.2,43.7,8)
sh.fence('wire',479,238,479.1,303.2,502.1,305.7,507.4,242.7,492.5,240.5)
w=sh.b('Crx',515.7,261.7,9.2,8.1,8,3,wall='#bc9469',height=3.54)
sh.out([('Td',515.1,254.6,7.75,5.1,8,3),('Sg',524,280.8,4.9,6.5,13,3)])
sh.fence('metal',506,242,510,242.9,col='#86584a')
sh.fence('metal',514.4,243.8,533.8,247.4,col='#86584a')
sh.opening('metal',510,242.9,514.4,243.8,h=1.64,col='#86584a')
sh.fence('wire',533.8,247.4,520,317.8,493.5,313,494.7,305.3)
sh.path(2.1,512.9,236,512.2,243.5,509.1,248.4,509.6,257.9,510.4,260.8)
sh.strip(497,306,519,313,7,6.1,0,2)
sh.strip(528,274,522,305,6,4.2)
sh.trees([(506.3,273,6.7),(513.4,268.7,4.4)])
sh.b('Oa',489.9,209.8,11.3,6.3,-5,2,trim='#e3dabe')
sh.fence('wood',482,218.4,497,218)
sh.fence('wire',480,204,486.4,199,501,199,498.6,217.8)
sh.path(1.27,500.8,234,499.1,220.7,497.3,215.8,490.8,213.4)
w=sh.b('Oq',510.4,209.7,7.1,8.3,14,2,windows=[2,2,3,1],trim='#e7e3cc')
sh.b('Sq',517.3,208.4,4.3,4.2,13,2)
sh.out([('L',510.4,198.5,5.6,1.8,12),('Sa',525.8,164.6,3.6,3.3,8,2)])
sh.fence('picket',502.2,211.3,506.6,218.8)
sh.fence('picket',510.1,221,525.1,225.2)
sh.opening('picket',506.6,218.8,510.1,221,h=1.18,col='#b8a281')
sh.fence('wire',502.2,211.3,514.6,151.8,540.8,155,525.1,225.2)
sh.path(1.39,507.9,235,508.4,219.7,509,214.2)
sh.yard('orchard',519.6,179.7,11.8,36.2,11)
sh.strip(512,162,507,192,6,3.6)
sh.strip(532.4,163.2,528.3,188,5,5.4)
sh.strip(522,173.3,522,191,4,4.7)
w=sh.b('Crht',543.5,219.7,15.3,7.3,16,2,wall='#deb896',trim='#f1eee2')
sh.out([('Am',529.7,211.3,4.1,8.2,13,2),('Sw',533.2,213.2,3,8.8,13,2),
        ('Tr',553.6,208.3,5.4,8.6,16,2),('Se',534.8,203.8,5.7,3.8,10,3),
        ('L',545.4,196.8,5.4,2.7,14),('L',555.9,198.4,2.1,5.6,14)])
sh.fence('metal',525.1,225.2,533.3,227.4,col='#805248')
sh.fence('metal',537.3,228.5,551.5,232.1,col='#805248')
sh.opening('metal',533.3,227.4,537.3,228.5,h=1.43,col='#824736')
sh.fence('wire',540.8,155,570.6,159.9,551.5,232.1)
sh.path(1.62,536.6,240.6,535.4,227.8,537.5,225.6,541.7,223.7)
sh.yard('beds',550.6,191.1,9.7,15.6,15)
sh.yard('soil',542.6,176.4,9.3,17.3,12)
sh.trees([(541.9,164.1,4.4),(559,167,5.6),(559,185,6.1),(558.2,215.8,3.8)])
w=sh.b('Or',574.2,230.2,6.2,7.5,19,2)
sh.out([('Tq',566.7,223.8,5.8,6.2,17,1),('Ts',568.3,230.7,3.5,4.7,16,2),
        ('Sd',580.8,222.7,4.1,3.1,21,2),('L',572.7,223.4,2.7,2,16)])
sh.fence('wood',551.5,232.1,570.2,237.6)
sh.fence('wood',574.2,238.7,578.8,239.8)
sh.opening('wood',570.2,237.6,574.2,238.7,h=1.32,col='#97805e')
sh.fence('wire',570.6,159.9,601.9,167,578.8,239.8)
sh.path(1.58,570.8,251.7,572.4,238.1,572.9,234.4)
sh.strip(559.8,213,570.7,176.4,8,4.7,0,1.6)
sh.strip(581.6,189,575,213,6,8.5,1,2)
sh.strip(584,188,594,191,4,6.8)
sh.yard('orchard',568.3,207.8,10.2,30,16)
w=sh.b('Cbx',592.7,235.6,13.4,6.5,16,2,trim='#a8d0de',wall='#9ccec1')
sh.out([('Sb',603.7,237.9,8.2,4.1,19,2),('Ga',605.6,231.5,4.2,7.9,16,2),
        ('Sw',611.3,232.5,4.3,4.5,18,2),('L',599,217.2,2.1,6.1,13),
        ('L',603,218.4,2.3,6.7,14),('L',610.1,223.3,2.2,4.8,12),('Sg',586.2,225.4,4.9,4,16,2)])
sh.fence('picket',578.8,239.8,586,242.3,col='#72a9a0')
sh.fence('picket',590.1,243.6,611.2,249.9,col='#72a9a0')
sh.opening('picket',586,242.3,590.1,243.6,h=1.22,col='#72a9a0')
sh.fence('wire',601.9,167,631.3,174.9,611.2,249.9)
sh.path(1.23,584.8,256.3,587.9,242.7,591.4,239.5)
sh.yard('soil',611.6,197.1,13.2,14.3,13)
sh.yard('beds',598.6,216.9,14.4,7.8,13)
sh.strip(588,221,594,201,6,6.8)
sh.strip(612,206,608,216,3,5.8)
w=sh.b('Os',635,231.9,6.9,8.1,15,2,trim='#f7e9cc')
sh.out([('Se',636.5,226.6,7.1,2.1,17,2),('Sa',648,216.4,5.3,3.9,14,2),
        ('L',621.2,231,2.5,6.2,17),('L',626.3,223,2.6,5.4,18),('L',613.8,237.5,1.8,5,15)])
sh.fence('picket',611.2,249.9,626,254.6)
sh.fence('picket',630.4,256,643.6,259.9)
sh.opening('picket',626,254.6,630.4,256,h=1.24,col='#b9aa89')
sh.fence('wire',631.3,174.9,661.8,182.7,643.6,259.9)
sh.path(1.4,625,269.2,628.3,255,632.6,237.1)
sh.yard('beds',632.6,207.8,7.9,16.6,14)
sh.strip(640,233,647,206,7,4.6)
sh.strip(653,214,666,218,4,7.1,0,2)
sh.strip(652,249,695.3,262.8,10,4.2,0,1.1)
sh.strip(548,108,573,98,9,3.9)
sh.strip(604,112,629,109,6,3.9)
sh.strip(620,122,641,126,6,4.4)
sh.b('Ht',638.8,78.8,10.2,9.2,19,1,wall='#99765a',attic='vent',height=3.23)
sh.out([('Ta',645,67.4,4.5,8,19,1),('Gw',641,73.1,6.8,2.3,21,0),
        ('Se',627.4,60.6,4.1,4.4,21,1),('L',625.2,77.7,5.9,1.8,18),
        ('L',628.8,72,4.1,1.9,18)])
sh.fence('wire',648,80,652,69.4,628.3,56.7,619.6,80,645.2,87,646.3,84.3)
sh.path(2.3,656.1,81,648.1,83.6,644.1,80.7)
sh.yard('yard',648.5,81,7.4,6.8,20)
sh.yard('beds',632.6,63.2,7.4,4.2,20)
sh.area('clear',620,50,647.8,58,661,63,659,93,611,84)
sh.strip(617,55,605,87,7,3.9)

# Houses at the eastern end, set back from both approach roads.
sh.b('Cex',693.9,262.3,12.7,7.2,6,2,'k18',trim='#e7efde',wall='#c8c0ac')
sh.out([('Sq',701,255.7,5.7,4.1,5,1),('L',685.9,258,1.9,5.2,4)])
sh.fence('wood',643.6,259.9,689.3,269.6)
sh.fence('wood',693.4,270.1,703,271.6)
sh.opening('wood',689.3,269.6,693.4,270.1,h=1.44,col='#93806b')
sh.fence('wire',703,271.6,704.7,238.2,652.1,219.8)
sh.path(1.93,685.9,288.3,688,281.8,691.5,269.9,693.1,266.2)
sh.yard('beds',676.3,253.3,7.3,7.2,7)
sh.patch('soil',[(690,241.4,4.3,9.6),(699,246,4,7)])
sh.strip(687,217,700,227,4,8.9)
sh.strip(705,268,734,281,5,7.3,0,1.8)
sh.strip(630,399,643,367,7,9.9,0,2.7)
sh.strip(646,375,664,336,8,8.2,0,3)
sh.strip(659.1,368,687,350,8,8.5,1,2.3)
sh.strip(697,337,711,376,8,8.3,0,2.6)
sh.strip(654,349,688,325,7,5.3)
sh.area('clear',773,164,833,171,840,254,833,342,833,381,776,381,739,362,
        733,310,754,268,764,229)
w=sh.b('Hxh',813.8,195.5,9.6,7.6,6,1,windows=[2,1,3,1])
sh.out([('Se',820.3,184.7,3.1,4.6,4,1),('Sw',822,191.8,3.6,4.1,4,1),
        ('Sg',806.9,194,2.8,5.7,2,2),('Tq',777.2,198.2,7.6,6.1,8,2),
        ('L',797.5,190.7,6,2.5,5)])
sh.lot(1,773.8,169.6,830.7,201,196.4,w,kind='picket',open_back=True)
sh.fence('wire',773.8,169.6,767.8,219)
sh.yard('soil',798.9,177.5,9.1,11.1,9)
sh.yard('beds',811.3,178.8,11.2,10.1,8)
sh.strip(776,172,790,176,4,6.9)
sh.strip(773.1,179,778.7,193.6,5,5.7)
w=sh.b('Cr',808.3,249.7,8.4,8.8,7,1,trim='#ecf0ee')
sh.out([('Tm',815.9,236.3,5,7.2,5,2),('Se',819.6,243.5,3,4.3,7,1),
        ('L',794.1,227.7,5.1,2.4,6),('L',781.4,244.3,7.7,2.2,9),
        ('Sr',788,243.9,4.1,3.9,9,2)])
sh.lot(1,775,201.1,823.4,255,249.7,w,kind='wood',open_back=True)
sh.fence('wire',775,255,758.1,250.1,767.8,219,775,201.1)
sh.yard('beds',795.6,217.8,6.1,8.1,7)
sh.yard('soil',809.5,236.2,6.2,10.4,9)
sh.strip(781.3,214,788.4,237,5,6.4,0,1.6)
sh.strip(792.3,207,803,206,4,4.1)
sh.strip(817.3,202.6,815.2,221.4,5,4.4)
sh.strip(763,208,771,254,10,8.5,0,1.8)
w=sh.b('Cc',811.3,296.6,9.2,9.4,5,2)
sh.out([('Tb',816.7,285.8,5.5,7.1,-1,1),('Ss',821.9,286.4,4.1,4.3,-5,1),
        ('Ss',822,292,3.8,5,-3,1),('Tw',808.7,282.1,5.1,3,-3,3),
        ('L',811.5,274.5,2.6,5.4,0),('L',799.6,281.6,6.6,2.6,-2),
        ('Sh',761.5,292.4,4.2,6.5,4,2)])
sh.lot(2,792.4,269.9,825.2,305.2,816.8,w,kind='picket',colour='#719391')
sh.path(1.93,816.8,305.2,823.2,307.8,830.9,305)
sh.yard('beds',797.3,277.3,5.7,3.2)
sh.b('Ta',754.8,283.5,4.8,6.4,9,2,archive=2015)
sh.strip(762,266.4,779,290.4,7,7.4,0,2)
sh.strip(766,295.9,785,295.1,5,6.6,0,2.3)
sh.strip(782,267,786,283,4,5.1)
w=sh.b('Otx',750.6,330.3,18,7.1,1,0,archive=2015,trim='#bbd3ca',windows=[5,2,2,1])
sh.out([('Te',772.4,335.4,9.2,5.4,0,0),('Sw',746.7,348.3,5.1,4.7,7,0)],archive=2015)
sh.lot(0,734.4,318.9,781.4,381.8,748.3,w,kind='wood',end='wire',colour='#91836f')
sh.yard('orchard',761.1,363.2,35.9,28.8)
sh.strip(742.4,353.3,788,358,8,6.2,0,2)
sh.strip(747,367.4,772,371.1,5,7.4,0,2)
sh.strip(736,337,734,380,7,7.3,0,2)
sh.yard('grass',784.4,363.7,23,31)
w=sh.b('Hsh',812.1,335.1,8.9,7.6,4,0)
sh.out([('Aa',799.8,335.6,7.3,8.2,8,0),('Sg',805.9,331.7,3.1,3.1,-2,0),
        ('L',784.7,336.5,2.6,5.6,-3),('L',788.5,341.7,2.3,5.9,-4),
        ('Sw',809.4,361.3,4.5,5,-9,0),('Sa',785.9,322.4,4.8,3,7,2)])
sh.lot(0,781.4,325.4,829,383,813.2,w,kind='picket')
sh.patch('beds',[(800.8,346.3,8.4,4.7,-6),(811.1,345.4,10.3,9.4,2)])
sh.yard('soil',822.1,337.9,9.1,17,1)
sh.strip(796,365.1,819,364.3,6,4.7,0,1)
sh.strip(818,381.3,829.1,353.1,6,6.1)
sh.lamps(116,266,126.3,305,141.3,348,158.8,372,186.7,397.5,
         127.5,234.5,159.3,218.2,191.8,217.4,230.9,217.7,267.4,216.7,302.5,217.4,
         335.7,218.6,371.1,220,409.7,222.8,446.7,225.4,469.6,226.7,507,231,
         545.2,238.4,577,249.8,611.5,261,644.3,272.1,682.1,284.1,718.1,296.2,
         757.6,304.7,794.6,312,829.3,292.4,830.2,258.3,831.9,221.3,835,190.5,
         202.9,246.2,206.1,281,207.7,318,206.7,351,205.2,387)
sh.view('Sh','Шалыги','Улица Кузнецова и старые дворы',
        (16,433,117,-27,54),(302,202),
        'Поворот улицы у западных дворов. За огородами дорога спускается к Чусовой.',
        'Шалыги Шалыгина Кузнецова')
sh.view('ShKu','На улице Кузнецова','Шалыги',
        (204,223.3,1.7,-2.6,58),(236,237),
        'Низкие палисадники и тёмный сруб со светлым поясом под бирюзовыми наличниками.',
        'Шалыги Кузнецова','https://uralstalker.com/pdf/2018/1805.pdf#page=40')
sh.walk('Sh1',138,354,131,338.4,123.7,307,119,277,116.7,249,119.7,239.3,
        129,228.8,136.5,225.8,149.1,222.2,185,221.1,196,221,206,225.2,
        212,223.1,221.4,221.6,245,220.7,267.1,220.8,303,221.5,338,222.6)
sh.walk('Sh2',649.7,144.6,646.6,161.2,643.1,168,638.1,172.2,631.6,173.1,621,169.7,
        594,161.6,558,152,523.5,143.6,489.3,136.1,484,135.6,477.5,137.6,
        473,141.7,471,146,472.6,174.5,476,205,477.8,220.2,476.9,230.5,
        510,235.3,526.7,238,541.8,242,570.8,251.7)


# Сёла. Survey axes for the riverbank, centre, north-east and production yards.
se=Frame(SE,'se',-34370,14870,-45)
sc=Frame(SE,'sc',-33491,14316,32)
sn=Frame(SE,'sn',-33580,14395,-50)
su=Frame(SE,'su',-33700,14300,0)
sf=Frame(SE,'sf',-32970,14106,22)
si=Frame(SE,'si',-33070,14768,32)

# Different lengths of the same OSM way carry different finishes. Explicit
# common nodes keep all the junctions, including those at survey frame edges.
NAB='Набережная улица'
MOL='Молодёжная улица'
SHK='Школьная улица'
ZEL='Зелёная улица'
SOV='Совхозная улица'
TRU='Трудовая улица'
CEN='Центральная улица'
PAR='Парковый переулок'
SOL='Солнечный переулок'
split(317166250,
    (NAB,4.47,'g',[[-34275.65,15122.31]]+se.p(-104.1,254.5,-76.1,277.2,-39,304.4,
        -4.7,329.5,21.5,352.6,50.9,372.9,87,390.7,106.8,400.8,124.9,409.1,129.7,413.2)),
    (NAB,4.64,'c',se.p(148.2,413.3,170.2,412.5,202.4,411.1,225.4,406.7,250.6,402.6,
        297.3,397.8,340,393.9,392.4,389.9,437.8,385.7,504,382.4,550,379,602.3,377.2,
        657,374.1,706,371.8,742,370.8,777.1,369.3,792.8,368.6)),
    (NAB,4.91,'a',sc.p(84.4,227,87,217.4,94.6,208.3,115.8,195,129.3,186.1,
        133.2,181.1,136.8,173.4,139.2,162.9,141.7,149.1,141.9,139.3,141.8,131.3,
        125,133.1,112.3,132.4,103.6,128.4,96.3,121.5,91.4,112.5,88.6,101.7,88,91.5,
        89.1,81.5)+sn.p(81.2,114.6,128,114.5)),
    (NAB,4.24,'c',sn.p(212,115.8,267.4,118.6,298.7,121,321.4,124.7,329.7,127.3,
        336.4,131.7,341.4,137.5,343.1,149.4,345,158.2,352.1,164.6,362.5,165.9,
        390.7,170.4,473.3,170.9,525.3,170.5,562.1,170.1,596.7,171,656.8,171,
        663.1,173.8,667,178.1,668.1,188.5,667,226.3,666.5,245.6,666.2,276.9,
        666.5,308.9,666,343,666.1,377.3,666.9,417.5,667.5,455.9)))
se.road(3.83,21.5,352.6,11.2,357.6,5.3,365,1.7,377.2,-2.9,411.4,
        -4.9,433.7,-7.9,461.2,-10.6,488.6,-12.4,531.8,-14.2,566.8,
        -16.2,602.9,-18,648.6,-17.7,671,-15.8,680.6,-12.1,686.3,-5.9,690.4,
        .4,692.2,14.8,692.5,64.9,690.2,surf='d',name=ZEL)
split(902153173,
    (ZEL,3.72,'d',se.p(165.9,684.5,141,686.2,94,688.8,64.9,690.2)),
    ('',2.73,'d',se.p(64.6,701.3,69.9,732.3,80.4,797.4)+[[-33669.53,15440.13]]))
split(317166368,
    (MOL,4.25,'g',se.p(129.7,413.2,129.2,431.6,131.3,480.4,130.6,495,
        132.7,503.1,136.8,510.1,144.4,516.4,152.1,519.1,168.8,521.5)),
    (MOL,4.95,'c',se.p(187,522,211.1,520.8,249.2,515.2,285.9,511,326,508.6,
        376,505,413.9,503,452.2,499.6,503.7,497.8,562.6,494.6,612,490.8,
        660,487.9,693.4,486,754.7,482.3,782.4,481.1)),
    (MOL,5.13,'a',se.p(818,480.8,868.5,479.1)+sc.p(212.7,171.1,216.1,155.3,
        219.1,146.3,222,139.1,222.4,130.9)))
se.fix(317166367,3.58,'c',452.2,499.6,446.3,452,441.2,407,437.8,385.7)
se.fix(317166380,2.51,'d',660,487.9,659.1,475,658,464.1,657.4,449.5,
       656.9,422.5,657.1,391.8,657,374.1)
sc.fix(317166221,5.74,'a',141.8,131.3,165.1,131.1,196,131.7,222.4,130.9,
       252.3,131.7,283,131.7,328.8,132.4,348.1,132.9,375.1,135.5,name=CEN)
split(317165897,
    (MOL,4.65,'c',sn.p(352.1,164.6,343.7,168.5,336.3,174.7,327.2,187.7,318.4,205,
        309.7,224.7,302.3,233.4,295.2,238.3,286.7,243.3,273,246.9,250,251,
        215.1,255.1,180.2,259.3,131.7,266,92.8,271.8,53.4,277.8,36.6,280.6)),
    (MOL,4.81,'a',sc.p(252,123.2,252.3,131.7)))
split(317165827,
    (SHK,4.25,'g',se.p(168.8,521.5,169.6,544,168.3,591.5,167.3,626.6,166.1,655.8,
        165.9,684.5,203.9,683.8,244.6,682.6,301,681.6,333.8,680.7,377.1,679.7,
        428.4,676.8,486.6,674.3,523.3,672.4,567.4,673.1,601.7,670.3,658.1,668.4,
        697,664.3,743.1,661,763.1,660.1,773,663.1,784.2,671.5,792.1,676.9,
        808.4,676.6,833.7,672.7)),
    (SHK,4.95,'a',sc.p(389.1,259.3,385.5,235.1,381.8,203.9,378.4,171,375.1,135.5)))
# The former school-yard OSM chord now hits the gymnasium. The access bends
# around its south corner and joins the footpath to the playground.
sc.fix(317166749,3.4,'d',294,223.9,295.8,236.5,298.4,249,304,259,
       310.2,264.1,324,267,346.8,267.7,364.3,266.2,374.2,262.6,389.1,259.3)
se.road(2.91,792.1,676.9,792,689.7,792.8,705.8,794.7,715.1,799.1,721.7,
        812,723.3,822.1,722.9,surf='g')
se.road(2.41,452.8,675,452.4,691.4,451.9,723.6,451.1,747.8,surf='d')
su.fix(317166209,2.76,'d',-42.3,909.4,43,908.3,84.2,903.9,147.8,889.7,
       212.8,874.4,266.9,861.7,299.7,831.1,343.6,800.5,397.7,773.1,431.1,759.5)
roads_fix[317166209][3][0]=se.at(203.9,683.8)

# Central approach from the Komarikhinsky road up to the commercial strip.
# Its southern section and through junctions are retained from the OSM file.
roads_fix[317165815]=[CEN,5.86,'a',sc.p(375.1,135.5,384.6,136,405.6,138.9,428,143.9,
        461.2,155.3,482.6,163.3)+su.p(550.2,447.1,578.2,481.7,602.9,513.5,626.9,536.3,
        642.9,549.7,658.4,557.9,710,578.1,741.7,587.7,772.4,595.8,785.2,597.1,
        827.5,598.5,908.4,599.8)+[[-32636.73,14901.53],[-32634.28,14907.10],
        [-32630.98,14916.92],[-32618.39,14949.56],[-32602.37,15036.12],
        [-32602.37,15050.62],[-32602.37,15072.06],[-32608.95,15143.12],[-32637.27,15238.96],
        [-32642.65,15278.24],[-32621.88,15332.47],[-32551.39,15488.84],[-32542.86,15530.90],
        [-32546.98,15608.66],[-32560.83,15750.55],[-32555.58,15795.67],[-32520.97,16041.13],
        [-32518.31,16059.99],[-32467.80,16273.49]]]
t=roads_fix[317165815][3]
segments[317165815]=[[CEN,5.86,'a',t[:14]],['',5.86,'a',t[13:]]]
sc.road(3.62,482.6,163.3,483.4,141.8,483.5,109,484.2,85.6,surf='a')
sc.road(3.41,383.9,120.8,371.1,120.2,360,120,310.7,119.8,294.8,119.2,
        278.4,118.1,277.2,111.4,surf='g')
sc.road(3.25,310.7,119.8,310.2,132,surf='a')
sc.road(3.65,278.4,118.1,275.7,128.3,275.9,131.5,surf='a')
split(317166150,
    (PAR,4.81,'g',sc.p(384.6,136,385.5,120.5,387.1,98.4)+
        sn.p(85,414.5,115.1,411.2,143.2,412.9,169.8,414.1,232,413.1,268.5,412.9,
        292.1,412.5,303,414.2)),
    (PAR,3.52,'d',sn.p(312.2,419.7,318,431.5,322,451,328.8,489.7,331.2,514.9,
        335,518.2,354.7,516.2,388.1,512.4,421.4,509.6)))
sn.fix(821645328,4.92,'g',434,651,432.8,636.1,426.5,573.1,421.4,509.6,418.7,463.9,
       414.1,422,409.9,382.2,405,325,401.5,279.1,395.4,223.3,392.8,191.9,390.7,170.4,name=SOV)
split(317165844,
    (TRU,3.88,'d',sn.p(818.8,453.4,797.3,459,778,458.7,741.9,454.4)),
    (TRU,4.58,'g',sn.p(712,455.5,667.5,455.9,625.5,457.3,577,460.7,511.3,461.2,
        464.9,462.7,418.7,463.9)))
sn.fix(902153174,4.22,'c',525.3,170.5,525.3,196.7,524.5,252,522.4,302.8,
       522.3,349.9,521.9,379.8,name=SOL)
sn.road(3.35,496,383,513,381.8,521.9,379.8,534,380.2,551.2,378.3,561.1,379,572.2,384,surf='d')
sn.path(1.76,551.2,378.3,557.1,375.7,566,362.1,602.8,302,621.4,284,642.1,260,654.2,255.1,666.5,245.6,surf='p')
sn.road(3.19,331.2,514.9,335,549.5,340,586,344,619.8,347.4,641.7,356.5,657,368.7,663.2)
sn.road(2.93,115.1,411.2,115.1,431.4,118.5,450.1,118.8,465.1)
sn.road(3.03,115.1,411.2,117.9,394,112,377.1,113,368.6)
sn.road(3.28,213.7,413.1,213.9,422.1,213.9,425.8)
sn.road(2.54,401.5,279.1,388,279.3,360,279.5,343.3,279.5)
sn.road(2.85,425.8,561.5,421,559.1,402.1,561.6)
sn.path(1.37,315.3,210,300.8,204.1,274.1,196.9,239.3,190.6,202.6,187.4,167.3,187.2,
        116.4,193.3,77.3,199.6,surf='p')
# River meadows, cattle farm and dairy buildings.
sn.fix(317166614,3.87,'g',1022.6,106.4,954.1,117.7,880.9,127.9,835,137,797.2,141,
       745.1,140.8,711.4,137.2,694.4,138.2,671,144.9,623.3,158,562.1,170.1,keep_start=True)
split(711569716,
    ('',3.12,'d',sn.p(880.9,127.9,857.3,159.7,833,196.2,804,236.7,794.8,249.5,
        793,265.2,799.6,323,803.1,361.7,800.2,383.4,792.6,401.9,797.1,412.1,818.8,453.4)),
    ('',4.11,'g',sn.p(830.3,471.1,842,488,845.6,498.2,844.8,511.1,840.5,528.2,
        832.1,541.9,822.1,549.3,807.5,554.4,785,556.7,744,560.5,707.1,568.6,
        664.3,582.5,601,601.4,579,609)))
su.fix(317166140,5.35,'g',897.66,180.99,896.1,201.3,894.1,217.1,891.6,231.1,
       881.9,241.4,869.2,258.2,855.4,288.7,845.5,309.3,836.5,321.3,816.9,342.2,
       800.1,366.1,777.1,391.8,753.1,415.8,723.1,446.1,692,475.1,666.1,498.1,
       650.7,512.6,638.3,524.7,626.9,536.3)
split(317166065,
    ('',3.31,'d',[[-32234.16,14453.05]]+su.p(1378,129,1315,110,1273.3,96.5,1239.6,89)+
        sf.p(565.6,73.8,548.7,78.2,533.4,89.8,524.4,98.6,507.4,111.4,499.1,121.4)),
    ('',4.34,'g',sf.p(490.5,125.1,469.6,126.4,452.4,128.7)+su.p(1089.8,99.3,1080.4,92.6,1031.1,71.1,981.5,50.9)+
        sn.p(579,609,543.7,621.1)+su.p(923.6,131.8,910.5,164.6,897.66,180.99)))
su.fix(317166070,3.79,'d',1055.2,288.9,1036.3,285.1,1005.2,275.5,962.3,261.1,
       919,244.5,911.2,242.3,905.2,241.2,897.1,243.2,890.1,245.4,881.9,241.4)
sn.road(2.96,434,651,450.6,638,470,625.4,502.2,615.2,521,602.1)
su.road(3.74,923.6,131.8,943.2,135.7,962.4,133.7,980.7,129.1,997.4,133.8,1002.7,134.2,surf='g')
su.road(3.91,855.4,288.7,882.5,293.4,914.6,301.2,930.2,304.3)

su.road(3.84,800.1,366.1,830.3,381.1,860.4,399,873.9,415)
# Access to the workshops south of the village. The lane extends around
# the occupied sheds, not across their courtyards.
split(317166385,('',4.12,'g',[su.at(626.9,536.3)]+si.p(39.7,60,39.2,70.1,
       34.1,85.9,30.9,100.6,24.4,119.3,20.3,130.7,13.2,141.1,-3.6,147.8,-17.7,149.9)),
       ('',2.73,'d',si.p(-32,144.4,-50.2,156,-57.8,180.4,-60.1,222.9,-61.6,252.1,
       -28.6,306.7)+[su.at(431.1,759.5)]+si.p(12.6,333.3,27,320.9)+[su.at(509,753.5)]))
si.fix(317166163,4.68,'g',49,306.2,66,295.4,70.6,289.5,73.5,278.3,73.5,264.1,
       70.9,241,71.4,232.7,74.8,223,79,217.8,98,212.9,99.6,191.6,98.3,173.3,
       95.5,147,93.6,131.3,88.4,113.5,78.3,98,76.6,80,74.3,68.7,71.7,61.1)
roads_fix[317166163][3][0]=su.at(509,753.5)
roads_fix[317166163][3][-1]=su.at(658.4,557.9)
si.fix(317166780,3.54,'g',233.8,61.3,222.5,54.8,212.5,42.5,200.1,27.3)
roads_fix[317166780][3][-1]=su.at(785.2,597.1)
se.road(3.96,868.57,896.29,847.71,901.21,825.7,905.78,803.36,911.43,778.48,917.31,
        773.53,923.37,774.94,938.34,781.6,965.43,790.91,970.16)
plan['roads'][-1][3][0]=si.at(20.3,130.7)
plan['roads'][-1][3][-1]=si.at(74.8,223)
se.area('gravel',837,849,846.22,844,855.8,843.3,855.6,871.72,864.3,891.42,842,884.4)
si.road(4.14,78.3,98,91.1,104,117.2,105.5,153.7,105.1,192.1,103.2,
        207.3,106,213,116,214.8,136.8,207.6,150.4,192.2,171,185.1,197.5,
        174.5,206.8,145.7,212.6,125.4,214.8,98,212.9,surf='g')
si.road(3.8,98,212.9,92.5,234.7,94,250,103.2,258.3,120.1,263.1,164.8,263.9,
        187,255.7,198,233.1,198.1,215,185.1,197.5,surf='g')
si.road(3.13,222.5,54.8,230.8,83.6,236.6,106.1,243.6,118.7)
si.road(2.56,34.1,85.9,38.3,88.4,48.9,89.8)
si.road(2.83,164,49.2,183.4,59.2,192.6,61.4,206.6,60.4,222.5,54.8)
su.road(2.9,1099.2,605.99,1119.7,616.3,1140.3,625.1,1150.9,634.1,1153,645.4,1153,660.1)
su.fix(317166765,2.5,'d',1155.25,699.5,1140.15,732.78,1110.22,748.73,1097.63,750.62)


# Сёла. Buildings with offsets in their ground plan are surveyed from the
# stated local datum. The same datum positions walls, roofs and staircases.
def complex_building(f,style,custom,x,z,angle,poly,**props):
    corner=f.at(x,z)
    basis=Frame(SE,'local',*corner,f.angle+angle)
    obj=f.b(style,x,z,1,1,angle,custom=custom,datum=[*corner,basis.angle],**props)
    obj['p']=basis.p(*poly)
    return obj

# Church and the memorial garden beside the former street of landing places.
# Reserve both sites. The brick church is a different building, under
# construction in the 2021 photographic series, with a short polygonal apse.
old=complex_building(sc,'Ua','oldChurch',98.9,152.5,10,(
       -2.76,0,2.76,0,4.55,1.79,4.55,3.77,5.42,3.77,5.42,12.05,6.54,12.05,
       6.54,20.38,4.59,20.38,4.59,25.18,-4.59,25.18,-4.59,23.38,-11.05,23.38,
       -11.05,10.18,-5.42,10.18,-5.42,3.77,-4.55,3.77,-4.55,1.79),
       kind='church',address='c2',front=10,height=6.86,finish='boards',wall='#837469',
       name='Церковь Илии Пророка')
new=complex_building(sc,'Uv','newChurch',126.3,233.6,-12,(
       -2.4,0,2.4,0,4.21,2.27,4.21,5.26,5.54,5.26,5.54,13,3.31,13,3.31,16.42,
       -3.31,16.42,-3.31,13,-5.54,13,-5.54,5.26,-4.21,5.26,-4.21,2.27),
       kind='church',height=5.7,front=7,wall='#aa5d44',name='Строящийся Ильинский храм')
sc.b('Sc',171,248.8,11.3,5.1,9,2)
sc.b('Ap',150.5,251.3,11.3,14.6,-4,3,height=3.8)
sc.b('Se',168,257.9,15,4.18,6,0)
sc.area('clear',77,132,98,127,138,141,130,180,113,196,78,201,71,171)
sc.area('park',78,143,99,129,134,142,127,181,98,195,78,194)
sc.area('clear',66,202,104,202,125,192,210,192,200,261,159,264,125,261,74,256)
sc.area('yard',96,218,115,210,132,218,147,235,161,252,158,260,122,259,104,252)
sc.area('grass',150,203,200,196,196,250,168,240,151,238)
sc.path(3.19,106.4,201,98.1,197.9,95.1,188.4,94.2,180.8,surf='g')
sc.path(1.11,84.8,164.9,81.2,162.4,75,151.5,69.8,135.6,72,120,83,110,88,99,surf='p')
sc.path(3.1,112,197.4,120,205,139.1,228.1,142,239.1,142,249.3,142.6,258.8,147.6,262.9,156,264,177,263.4,200.8,257.2)
sc.path(1.47,142.3,254.8,131.1,252.6,128.8,252,115,248,91.6,242.5,83.8,238.7,surf='p')
sc.fence('picket',80,182,88,184,90.1,188,h=.86,col='#b8bba7')
sc.fence('wire',88,182,74,172,77,156,84,142)
sc.fence('wood',156,261,129,260,100,256,h=1.17)
sc.fence('wire',147,227,153,221,156,201,187,199,199.2,202.1,197.5,240,194.8,248)
sc.strip(80.3,180.2,87.9,183.8,3,8.2,0,.45)
sc.strip(82,143,75,167,5,10.1,1)
sc.strip(115,197,125,214,5,9.2)
sc.strip(131,199,137,219,5,7.4)
sc.strip(109,174,111,183,3,7.9,0,.25)
sc.trees([(112,132,3.5),(115,145,4.9),(112,152,3.4),(116,166,5.9),(121,167,6.3),
          (87.3,184,11.3),(103,162.3,4.2),(140,214,5.3),(151,241,9.4),(165,242,7.4),
          (188,221,4.7),(178,236,5.6),(147,260,5.1),(183,266,5.2),(139,230,6.2)])
# Light strip and attached bay visible on the west side of the 2015 release.
# The painted window surrounds on this inferred facade take their proportions
# from the house photographed for Уральский следопыт, 2018, № 7, p.41.
sc.b('Hsh2',76.4,220.7,11.2,18.9,8,1,archive=2015,height=5.85,custom='oldHouse',
     wall='#84644f',trim='#dfded1',rise=2.87)
sc.b('Sw',78.6,209.8,7,2.6,8,1,archive=2015)
sc.b('As',75.6,233.6,10.3,6.3,8,1,archive=2015)
sc.b('Sf',68.4,216,5.2,6,8,0,archive=2015)
sc.fence('picket',85,210,84.4,217.7,h=1.04,col='#918c7e')
sc.fence('picket',83.4,222.5,81,236.8,79.6,240.2,67.5,238.4,h=1.04,col='#918c7e')
sc.path(1.34,89.6,214.3,86.1,218.5,82.6,221.4,surf='p')
sc.strip(64,208,65,242,7,8.1)
# The map pin falls south of the marble tablets. Align the actual installation
# with the pale cross-shaped paving immediately north of the old courtyard.
plan['memorial']=[*sc.at(83.15,193.15),sc.angle+4]
sm=Frame(SE,'sm',*plan['memorial'])
plan['solids']=[sm.p(-.5,-4.88,.55,-4.88,.55,4.88,-.5,4.88)]
sm.yard('concrete',1.2,0,3.44,10.1)
sm.yard('concrete',6.68,0,7.54,1.83)
sm.patch('garden',[(6.2,-2.41,5.82,.72),(6.2,2.41,5.82,.72)])
sm.fence('custom',10.45,-.96,10.45,-6.42,-1.8,-6.42,-1.8,6.42,10.45,6.42,10.45,.96,
         h=1.16,col='#3b3932')
sm.opening('custom',10.45,-.96,10.45,.96,h=1.16,col='#3b3932')
sm.path(1.69,10.46,0,13.1,0,16.5,1.2,surf='g')
sm.trees([(-3.6,-.7,9.7),(-4.3,2.9,11),(-3.1,-4.3,8.9),(4.5,-7.1,3.2)])
# Club, library and administration. The individual two-wing ground plan
# follows way 487502548 with the arc above the entrance resolved separately.
dk=complex_building(sc,'Ug','club',151.5,156.65,2.8,(
       0,0,16.45,0,16.45,3.3,39.67,3.3,39.67,26.2,27.18,26.2,27.18,23.28,
       16.45,23.28,16.45,33.04,0,33.04,0,19,-1.8,18.57,-3.37,17,-3.76,14.42,
       -3.37,11.8,-1.8,10.25,0,9.82),id=487502548,address='c4',levels=3,
       front=12,height=8.16,wall='#a45741',roof='#355960',name='Сельский культурно-досуговый центр')
sc.area('clear',142,135,216,135,207,200,129,192,141,162)
sc.area('asphalt',142.6,145,205.9,149.2,202.5,191.8,131.7,192.1,134.1,183.7,142,178.9)
sc.area('parking',150,189.4,193,191,190.6,199.3,156.2,199.8,149.9,195.8)
sc.path(4.67,141.7,149.1,158.5,150,197.2,152.1,197,188.8,211,188.8,surf='a')
sc.path(4.32,129.3,186.1,135,187.1,146.8,190,162,192,197,188.8,surf='a')
sc.path(2.83,137.3,170.3,141,170.4,146,170.6,surf='a')
sc.path(1.77,170.7,192,172,185,172,181.4,surf='a')
sc.fence('custom',142.8,168.4,146,145.7,205.7,148.6,202.6,184.7,h=1.44,col='#67483a')
sc.fence('custom',142.1,173.1,138.8,183.4,138.6,184.6,h=1.44,col='#67483a')
sc.fence('custom',139.4,191.2,196.7,194.4,202.3,193.4,h=1.44,col='#67483a')
sc.opening('custom',142.8,168.4,142.1,173.1,h=1.44,col='#67483a')
sc.strip(164.4,142.8,200.6,145.7,9,4.1,0,.62)
sc.strip(206.4,147.4,204.4,181.7,8,4,0,.48)
sc.strip(155,195.7,192,196.6,7,4.35,0,.3)
sc.trees([(175.1,140,5.7),(184,138.5,6.9),(195,137.3,11.1),(204.2,136.8,9.2),
          (158.4,139.2,4.2),(174,135.6,3.5),(187,199.1,4.8)])
sc.lamps(132.6,134.9,143.6,164.3,133.1,189.1,97.8,202.4,75.5,247.1,
         172.3,136.5,212.1,146.5,207.2,194.9,199,244.3)


# Shops and the short parallel lane in front of them. The two larger
# buildings have OSM footprints, the western counter is a separate roof.
sc.b('Mm',270.6,111.2,8.1,17.1,1.2,1,'c7',height=3.34,roof='#6d5759')
sc.b('Mws',295.1,102.1,10.6,8.1,1,2,height=3.01)
sc.b('Mx',316.6,99.1,24.64,12.7,.6,2,'c9',id=1546751386,name='Продукты',
     finish='plaster',wall='#d4d7cd',height=3.98,trim='#e5e7e5',windows=[4,0,5,1])
sc.b('Mp',360.2,86.8,30.6,12.7,.6,2,'c11',id=1299105026,name='Ozon',
     height=4.12,wall='#e8e5d7',trim='#dbe9e9',windows=[8,2,7,2])
sc.area('clear',257,98,294,97,298,88,333,88,342,76,381,76,379,134,255,129)
sc.area('parking',274,107,291,101,300,104,304,102,327,104,337,117,333,122,275,120)
sc.area('gravel',292,96.8,291,99,273,107,262,102,253,98,253,96)
sc.area('grass',337,96,381,96,382,117,339,117)
sc.area('asphalt',303,120,318,120,318,130,302,130)
sc.path(1.43,252,98,258,98,278,98.4,286,103)
sc.path(1.68,274.9,111.1,284,112.4,288.4,116.6,surf='g')
sc.path(1.57,295,106.2,295.2,117,surf='g')
sc.path(2.1,316.6,105.7,316.5,114,310.7,119.8,surf='a')
sc.path(1.84,361,93.6,361.5,106.4,361.6,120,361,134,surf='a')
sc.path(1.52,342.2,132.4,340.9,120.4,336.2,114,323.9,105.9,surf='a')
sc.strip(335,101,334,110.3,3,9.6,1,.24)
sc.strip(345,77,345,65,4,7.4,0,.59)
sc.strip(374,100,372,111.4,3,8.3,1,.7)
sc.strip(348,64,378,65,7,5.5,0,.65)
sc.lamps(252.7,137.3,284,126.6,327.4,126.2,366,128.2,379.3,95.5,381.9,62.8)
# ФАП. Yellow-brick stretcher courses and dark quoins are particularly
# visible on the accessible entrance with a ramp and steel handrails.
sc.b('Uv',273.6,162.2,25.1,14.6,.8,3,'c6',custom='clinic',name='Фельдшерско-акушерский пункт',
     roof='#64494b',wall='#d3a770',height=4.08,rise=4.04)
sc.b('Sg',273.6,148.1,3.34,3.1,0,3,height=2.36,custom='shelter')
sc.b('Aw',245.5,179.4,12.7,6.8,4,2,archive=2015)
sc.b('Gd',233.6,145.2,5.34,10.6,32,3)
sc.area('clear',225,135,285,135,293,146,292,174,289,191,224,193)
sc.area('yard',256,148,274,148,286,150,286,155,260,154,259,167,254,167)
sc.path(1.55,256.8,131.8,257.8,142.8,258.1,150.9,258,156.1,256.9,163,surf='a')
sc.path(1.45,258.1,150.9,268.4,150.6,276,150.4,276.1,154.3,surf='a')
sc.path(1.07,245.2,183.2,240,184.4,229.4,184.1,214.3,184.7,surf='p')
sc.path(2.86,216.1,155.3,224.6,154.7,228.8,150.4)
sc.fence('mesh',288.4,143,290.2,152.4,289.6,170.4,286.9,173)
sc.strip(223.6,167.3,218.9,194.6,7,7.4,0,.47)
sc.strip(235.8,138.3,249.4,138,4,5.65)
sc.strip(261.8,138.1,285.3,138.2,7,4.13,0,.3)
sc.strip(258,177.9,270,179,4,8.17,0,.67)
sc.trees([(287,182.6,5.4),(230,159,9.6),(242,162,4.7),(272.7,139.6,4.3)])
# School entrance seen in the 2022 accessibility survey, looking through
# the clipped hedge towards the gymnasium's high band of windows.
sch=complex_building(su,'Ktf','school',371.2,342.1,1.56,(
      0,0,19.2,0,19.2,10.3,16.7,10.3,16.7,17.9,29.25,17.9,29.25,9.5,
      36.8,9.5,36.8,12.2,42.85,12.2,42.85,25.1,36.57,25.1,
      36.57,28.68,2.43,28.68,2.43,10.43,0,10.43),
      front=4,address='s1',name='Сельская школа',height=7.63,levels=2,
      wall='#ecebe8',finish='plaster',roof='#737880')
su.b('Ku',361.19,391.9,53.9,15.6,1.9,0,height=5.69,shape='gable',rise=3.5,
     roof='#644e53',finish='boards',wall='#dedcc8',windows=[11,1,10,1])
su.b('Sw',397.4,430.1,4.48,5.51,40,2)
su.b('Se',358,331.6,4.5,3.04,2,2)
su.area('clear',326,380,336,327,358,312,371,276,422,309,452,329,406,441,341,421,322,395)
su.area('grass',339,329,361,310,373,279,425,310,443,327,424,374,396,428,329,393)
su.area('asphalt',363,333.7,401,335.2,406,341.8,414,352,417,355,416,374,
        394,382.4,367,379.7,365,362)
su.area('gravel',328,378,393,381,397,395,398,421,407,435,393,433,383,403,359,401,329,397)
su.area('garden',373,331,394,332,393.6,334,373,333)
su.area('garden',402,330,405.6,330,415.6,322,412.6,320.3)
su.path(3.05,427.8,311.5,422.7,317,401.7,336.4,395.8,341.6,393.4,345.6,393.4,359.5,surf='a')
su.path(1.64,401.7,336.4,386,336.1,370.7,335.6,361.6,335.5,surf='a')
su.path(1.31,403,437.1,393.3,434.7,392.3,425.7,395.3,403.4,395.8,380,402.8,374.3,surf='g')
su.path(2.11,360.2,382.4,360.4,376.1,378,376.8,393.5,377,surf='a')
su.path(1.42,323.6,380.1,333,375.2,342.8,375.5,360.4,376.1,surf='p')
su.path(1.29,416.2,363.4,424.7,359.3,431.1,355.7,440.2,353.2,surf='p')
su.fence('mesh',330.1,380.5,339.7,326,356.8,326.1,367.8,309.9,379,286.8,
         419.6,311.3,420,316.2,h=1.43,col='#8c9386')
su.fence('mesh',425.4,318.3,444,333.4,431,368,414.1,403,402,428.9,400,432,
         h=1.43,col='#8c9386')
su.fence('mesh',390,430.4,389,431.6,381.1,431.7,348,415,328,400.4,h=1.41,col='#8c9386')
su.opening('mesh',419.6,315.4,425.1,318.1,h=1.22,col='#828987')
su.fence('hedge',419,316.5,417,319.2,404.1,331.2,400.4,334,h=.86,col='#4d6634')
su.fence('hedge',425,318.1,406,335.9,403,338.7,h=.85,col='#658446')
su.fence('hedge',416,318.3,411.3,322.6,401,331.6,h=1.03,col='#586738')
su.fence('hedge',424.6,321.3,422,324,410.1,334.4,h=.87,col='#607636')
su.fence('hedge',372.2,330.8,384,331.3,393.4,331.7,h=.9,col='#55733a')
su.strip(397,296,416,309.5,5,7.4)
su.strip(373,300,358,323,5,5,0,.42)
su.strip(437.6,333.3,417,377,9,7,0,.48)
su.strip(415.2,381,402,414,6,5.6,0,.53)
su.trees([(400,342.8,8.1),(402.5,345.3,6.5),(408.2,338.5,4.1),(413.9,336,3.2),
          (379.7,309,6.3),(421.2,346,5.3),(368,317.4,3.2),(389,323,2.2),(341,367.1,6.1),
          (327.2,354,5.21),(328.2,368.2,8.22),(363.13,403.4,3.8),(341,407.4,3.6)])
# Fixed data for the kerb beside the hedges and the rust-red sports court.
plan['schoolPath']=su.p(422.7,317,401.7,336.4)
plan['court']=[*su.at(351.58,352.76),su.angle+.15,17.2,35.36]
su.yard('court',351.58,352.76,17.2,35.36,.15)
su.fence('mesh',342.8,335,360,335,360.2,350.9,h=2.55,col='#778a83')
su.fence('mesh',360.2,354.1,360.3,370.5,342.8,370.5,342.8,335,h=2.55,col='#778a83')
su.path(1.34,369.5,351.3,361.8,352.3,360,352.5,358.5,352.7,surf='p')
su.lamps(423.2,315,411.8,327.3,395.4,340.2,388.1,374.4,362.8,337.1,395.1,404.1,424.5,392.7)


# North branch of Набережная. The nursery occupies the long single-storey
# wing just above the bend. Satellite imagery confirms the veranda towards
# the garden. New brown roofs at 16–17 appear in the late Esri mosaic.
nur=complex_building(sn,'Kz','nursery',33.2,130,-1.3,(
       0,0,46.1,0,46.1,9.85,12.37,9.85,12.37,11.74,.1,11.74,.1,9.85,0,9.85),
       address='n14',name='Детский сад',height=3.9,levels=1,front=4,
       wall='#e3e2d9',finish='plaster',roof='#797973')
sn.b('St',34.2,169,5.5,3.59,-2,1)
sn.b('Sf',25.9,187.7,3.1,4.6,-6,0)
sn.b('Sw',30.9,188.1,3.6,3.1,0,1)
sn.area('clear',7,142,24.4,124,86,118.2,91,123,91,169,13.7,178)
sn.area('grass',11.4,142.2,24.7,126.7,88.5,122,89.1,168.5,17.7,173)
sn.area('sand',63,147,78.7,146,79.4,159.8,63.4,160.8)
sn.area('garden',44,147.4,47.2,147.4,47.2,153.4,44,153.4)
sn.path(1.98,4.23,155.3,8.1,155.2,17.4,154.1,29.1,150.4,39.6,145.1,39.5,142.6,surf='a')
sn.path(1.31,28.4,150.5,28.7,158.5,29.7,167.6,31.3,167.9,surf='a')
sn.path(1.54,39.6,145.1,55.8,143.8,76.2,144.1,82.6,140.3,82.5,128.2,77,125.5,67.4,126.3,surf='g')
sn.path(1.07,76.2,144.1,75.7,154.9,69.7,162.9,57,163.3,52.1,159.6,50.2,144.7,surf='p')
sn.fence('mesh',9.4,153,9,143.7,16.1,132.9,27.5,126.9,78.2,124.6,87.2,124.3,
         90.7,150.8,89.6,170.3,14.2,173.7,9.7,156.6,h=1.56,col='#5d786c')
sn.opening('mesh',9.4,153,9.7,156.6,h=1.4,col='#8b9789')
sn.strip(18,139,22.4,149,4,9.7)
sn.strip(15.6,158.5,23.2,170.4,4,8.6)
sn.strip(35.3,127,43.3,125,3,11.9)
sn.strip(76.4,121.7,86,122.3,4,9.1)
sn.strip(50.6,169.6,72.4,168.2,7,9.4)
sn.strip(89.6,143.9,88.1,168.7,5,5.4)
sn.trees([(47,145.1,6),(44.5,143.1,7.7),(39.6,159.1,8.5),(40,171.2,4.4),
          (85.1,131.2,5.78),(48.1,124.1,5.3),(46.2,94.1,3.3),(37.4,108.2,5.9)])
w=sn.b('Bx',114.5,135.2,19.3,10.1,.3,0,'n15',id=1565252088,
       trim='#ecf4e9',wall='#d8cfc1',attic='twin',windows=[5,1,4,0])
sn.out([('Am',101.8,135.2,5.3,9.8,0,0),('Ar',127.4,135.5,5.96,10,1,0),
        ('Gz',95.1,135.2,6.1,6.1,0,0),('Tv',102.9,146.3,8.39,5.77,1,0),
        ('Ss',98.8,141.6,3.6,2.1,1,2),('Sz',93.6,144.4,3.6,4,-4,1),
        ('Ss',132.4,142,3.6,6,-1,0),('L',111.4,144.4,2.7,6)])
sn.lot(0,91.2,126.2,134.2,150.7,98.5,w,kind='metal',colour='#8f4b3a',drive=2.5)
sn.path(2.65,127.8,115,129.8,121.1,129,129.5,surf='g')
sn.patch('beds',[(119.5,145.3,10.7,6.7),(116.2,153.1,13.4,2.9)])
sn.yard('yard',95.3,129,5.6,5.5)
sn.trees([(91.3,139.5,5.2),(97.2,125.7,5.9),(121.6,123.5,6.1),(114.8,125.4,2.7)])
w=sn.b('Cfh',154.4,133.1,17.4,12.5,-.5,0,'n16',wall='#dfcea1',trim='#dce8e9')
sn.out([('Ta',137.9,145.3,6.2,5.2,2,0),('Sg',138.3,138.3,5.2,5.8,1,1),
        ('L',154.5,149.3,6.8,2.7,4),('Gm',161.8,146.7,4.3,8,2,0)])
sn.lot(0,134.2,126.4,166.4,152.1,143,w,kind='wood')
sn.yard('beds',146.8,145.4,6.7,8.4,3)
sn.patch('yard',[(141.1,129.2,8.3,4.6),(156.4,142.7,5.5,4.4)])
sn.trees([(160.1,123.7,3.5),(137,125.1,5.3),(135.1,135,7.5),(144.6,143.1,3.4)])
w=sn.b('Bvh',180.9,133.4,17.15,12.9,1.2,0,'n17',height=3.65,wall='#b96d4a',trim='#f0ebe4')
sn.b('Gv',186.4,145.2,6.4,10.1,-1,1)
sn.b('Sv',174.6,144.2,5.2,8,1,1)
sn.lot(0,166.4,124.8,194.3,152.3,190.9,w,kind='metal',colour='#7d544c',drive=2.7)
sn.patch('yard',[(170.2,134,3.3,8.8),(191.5,133.4,3.1,11.6)])
w=sn.b('Cex',203.5,141.2,10.5,9.9,-3,0,'n17А',trim='#85afbd',wall='#c2c7b5')
sn.b('Gz',203.9,132.8,8.7,5.8,-2,0)
sn.out([('L',200.3,152.3,6,2.67,3),('L',199.6,157.4,6.4,2.7,3),('Ss',210.1,149.8,3,4.8)])
sn.lot(0,194.3,127.6,214.3,163.2,197,w,kind='wood')
sn.yard('beds',207.6,156.7,6.3,7)
sn.strip(211,125.2,218,143,5,8.6)
sn.trees([(204.6,126.1,5.5),(209.4,125.2,6.6),(214,131.2,11.4)])
w=sn.b('Oav',228.6,136.8,10.7,17.8,.3,3,'n18',height=3.21,
       wall='#776451',trim='#c9d7cf',windows=[3,4,2,3],streetSide=0)
sn.out([('Sa',238.2,139.8,6.6,7,-2,0),('Gk',238.9,131.7,5.4,6.3,2,0),
        ('Ts',234.8,151.7,6.7,5.5,-2,1),('L',226.2,153,2.6,6),('Sk',223.1,146.9,5.3,2.4)])
sn.lot(0,214.3,126.9,250,181.3,220.5,w,kind='picket',colour='#88a7a9')
sn.patch('yard',[(219.5,138.7,5,13.2),(239.4,145.9,7.3,3.2)])
sn.patch('beds',[(233.1,164.2,11.3,9.7),(243.5,158.1,5.3,14.9)])
sn.yard('orchard',221,165.3,9.1,13)
sn.strip(219,160,222,173,4,4.09)
sn.strip(246,132.4,248,151,4,5.4)
w=sn.b('Hsv',285.3,140.7,17.4,9.3,1.4,0,'n19',trim='#cdf1ef',
       height=3.02,windows=[5,1,3,1],gable='#ad9164')
sn.out([('Tm',272,141,7.2,9.2,1,0),('Av',271,150.5,6.5,9.2,1,1),
        ('Gs',262.8,139.4,5.6,7.6,2,0),('As',297.2,146.8,5.9,16.7,1,1),
        ('Gw',298.9,135.4,7.2,5.6,1,0),('L',285,152.4,2.8,7.8,-1),
        ('Tw',295.3,162.4,10.3,6.4,-.2,1),('Sg',302.6,155.8,4.2,4.6,-8,1),
        ('Sf',304.7,145.3,5.3,6.2,2,0),('Sy',308.1,159.6,5.3,6.6,-5,1)])
sn.lot(0,250,130.1,308,181.2,278.7,w,kind='picket',colour='#a0907b')
sn.path(2.74,297.2,120.7,299.2,124.4,299.2,132.2)
sn.patch('beds',[(278.6,157.4,4.8,12),(263.2,164.6,10.4,14.4),(270.5,173,3.5,9),
        (288.9,153.1,2.7,6.6)])
sn.patch('yard',[(291.3,149.1,4.2,7.8),(299,168.3,13,5.2),(273,133,14,3.8)])
sn.trees([(261,128.5,5.3),(267.1,129.1,6.7),(277,129.8,6.5),(298,174,6.6),(307,173,7.4),
          (309,141,5.1),(258,153.6,3.5),(255,154.8,4.7),(307,156,4.1)])
sn.lamps(23,128,74.3,123.7,110.7,121.9,153.1,122.3,194,124.3,244.5,127.2,291.1,128.9)
# Across the common, some of the original rooflines belong to narrow wings.
w=sn.b('Cw',25.1,206,9.58,20.9,-3,3,'c1',wall='#cfc9b9',trim='#e9eee4')
sn.out([('Gr',20.6,192.2,6.7,4.4,-3,3),('As',31.4,192.6,14,4.6,-1,3),
        ('Sv',28.4,220.6,15.4,6.6,-4,3),('Tf',45.9,204.1,6.7,6.4,0,0),
        ('L',39.9,214.4,2.9,6.6,-2),('Sa',49.6,221.4,3.2,5,-4,2)])
sn.lot(3,16.2,189.2,54.6,225.3,200.6,w,kind='wood',colour='#9a7c5b')
sn.patch('beds',[(36.8,203.7,6.4,12.2),(45.1,216.1,5.2,7.6)])
sn.patch('yard',[(24.6,195.4,10.7,2.9),(34.6,213.2,6.6,6.3)])
sn.strip(45.7,210.4,67,210.3,6,4.1,0,.7)
sn.strip(32.5,228.2,65.4,222.3,7,7.2)
sn.strip(24.9,231.3,32.2,255.7,6,9.6)
sn.trees([(42,200,5.4),(33.3,203.2,5.8),(38.3,198.3,7.4),(52.1,218.7,5.3)])
sn.area('clear',13,174,93,170,93,146,163,147,225,152,304,175,312,222,
        277,238,198,257,144,262,76,256,23,257)
sn.area('grass',58,210,88,201,117,171,172,166,193,170,217,180,258,181,285,191,
        306,218,258,219,176,216,146,218,120,232,95,221,60,224)
sn.area('yard',34,189,83,180,88,194,61,201,43,203)
sn.b('Sz',72.3,209.5,8.2,2.7,-13,0)
sn.strip(153,155,155,171,5,7.7)
sn.strip(132,193,154,188,6,7.5)
sn.path(1.36,77.3,199.6,70.5,198.6,69.3,186.3,69,170.2,surf='p')
sn.path(1.16,274.1,196.9,253.3,190.4,223,184,193,181.6,172,181.5,155,182.7,116,184.5,surf='p')
# Молодёжная. The first building has a separate entrance near the bend.
sn.b('Os',53.1,258.1,18.6,8.7,-6.7,2,height=3.17,wall='#806845',trim='#e3ddd2')
sn.fence('wood',36.4,266.3,34.4,252,53.3,249.1,65.7,247.8,66.2,262)
sn.fence('picket',36.5,266.5,49.7,266.2,h=1.18,col='#a9946a')
sn.fence('picket',57.5,265.7,66.3,265,h=1.18,col='#a9946a')
sn.path(1.85,53.4,277.8,54.3,268.3,53.7,263.2,surf='g')
sn.yard('grass',46.5,267.7,20.3,4,-4)
w=sn.b('Cwx',97.2,254.2,15.3,8.4,-6.6,2,'m29',wall='#ded9c1',
       windows=[3,1,4,1],trim='#f2efe8',gable='#d5e1e1')
sn.out([('Gx',85.8,252.5,6.2,12.3,-7,2),('Gw',108.8,250.2,7.2,11.1,-6,2),
        ('Sw',108.8,258.2,4.9,3.5,-7,2),('Ta',91.9,246.8,5,4.7,-5,3),
        ('As',78,253.8,4.9,6.1,-5,2),('L',89.5,238.5,2.66,6.5,-7)])
sn.lot(2,66.4,230.2,115.1,262.3,91.4,w,kind='picket',colour='#879e97')
sn.patch('beds',[(78.9,243.2,5.9,9),(101.8,240.6,8.1,12.3,-6)])
sn.yard('yard',96.7,247.8,6.1,3.8,-8)
sn.path(2.73,111.1,269.4,111.9,263.3,112,257)
sn.trees([(71.2,251.3,5.8),(79,243.1,4.2),(90,232.4,3.8),(97,243.4,4.4)])
w=sn.b('Bsx',160.9,246.5,19.7,9.4,-9,2,'m31',height=3.4,wall='#dcd3bd',trim='#bbd4df')
sn.out([('Ae',147.4,239,4.8,12.8,-5,3),('Gw',141.4,250.5,6.2,9.3,-7,2),
        ('Sb',149,248.5,3.6,4.6,-7,2),('Sa',133.8,252.4,3,7,-7,2),('L',161,232,6,2.6,-3),
        ('L',160.4,235,6.9,2.64,-4)])
sn.out([('Tz',156.2,224.9,9.4,5.4,2,2),('Aa',137.8,236.7,10.3,6.6,0,1)],archive=2015)
sn.lot(2,116.1,219.8,175.3,255.9,144.9,w,kind='wood')
sn.patch('beds',[(127,232.6,6.4,18.5),(170.6,230.7,6.73,14.3),(148,224.6,3,5.8)])
sn.patch('yard',[(135,242.5,8.5,4.3),(155.9,239.7,6.9,3.1)])
sn.strip(121.7,243.4,118.3,223.2,4,4.1)
sn.strip(132.5,221.2,145.4,222.2,4,4.2)
sn.trees([(130,248.5,6.9),(145.2,229.4,7.4),(152.3,231.6,4.1),(172.5,238.3,3.2)])
w=sn.b('Brt',216.5,239.7,19.8,11.1,-7.8,2,'m33',height=3.41,wall='#d8c7ac',
       trim='#c2dfe4',windows=[4,1,5,1],streetSide=2)
sn.out([('Sv',230,241.6,4.59,8,-6,2),('Gx',237,240.6,8.8,9,-6,2),
        ('Ts',215.2,225.4,9.3,6,6,2),('Sw',195,244.2,5.9,10.9,-8,2),
        ('L',203.4,240.8,2.5,6,-4),('L',226.4,222,2.6,5.5,-3)])
sn.lot(2,180.2,207.8,243.4,250.7,199.2,w,kind='metal',colour='#884938',drive=2.08)
sn.patch('beds',[(190.1,227.7,9,12.6),(205.8,222.7,5.9,17),(231.9,219.8,4.5,15)])
sn.patch('yard',[(230.2,231.5,13.2,6),(209.5,231.2,8.1,3.2)])
sn.strip(179.9,208.7,183,242.4,8,7.5)
sn.strip(210.6,210.8,224,209.5,4,3.9)
sn.trees([(188.8,235.3,8.4),(202.1,232.4,5.6),(211,221.2,6.4),(222.7,221.7,4.7)])
w=sn.b('Cvx',267.1,232.1,19.9,9.2,-8.2,2,'m35',wall='#e3d3b2',trim='#f1ead8',
       windows=[3,1,5,2],height=3.31)
sn.out([('Gd',253,233.7,7,7.9,-8,2),('Te',253.4,224.3,7.1,8.9,-5,3),
        ('Sw',246.4,228.1,4.1,10.4,-8,2),('Sw',246.5,237.9,4.6,6.7,-9,2),
        ('Sf',282.4,230.9,5.1,7.5,-10,2),('Ta',280.5,222.6,5.7,5.1,-5,2),
        ('L',273.7,211.5,3.2,6.3),('L',242.6,212.5,2.7,6.3,-3)])
sn.lot(2,243.7,193.1,289.3,242.1,257.8,w,kind='wood',colour='#9d765e')
sn.path(2.61,235.9,252.6,237.7,248.6,237.6,245.9)
sn.patch('beds',[(255.3,207.8,5.1,17.5),(263.2,213.7,6.2,14.8),(279.1,208.8,4.9,11.5)])
sn.patch('yard',[(258,239.1,9.4,3.4),(269.7,223.2,10.1,5.1)])
sn.strip(249.7,196,275,197.6,6,3.7)
sn.strip(290,211.4,288.7,221.7,3,3.9)
sn.lamps(18,169,15.1,229.4,44.6,271.7,94.5,266.2,139.4,261.5,177.5,255.7,
         219.4,250.4,252.5,246.9,285.3,238.2,311.2,213.2,340.1,169.7)


# Small fishing stages beside the northern reach. The large, bright gravel
# turnout around the next bend reaches the end of the fenced yard.
plan['jetties']=[]
def jetty(f,width,*vals):
    plan['jetties'].append([width,f.p(*vals)])
jetty(sn,1.27,26.4,87.6,25.6,81.3,24.5,72.5)
jetty(sn,1.21,141.9,85.9,138.6,80,135.8,76.2)
jetty(sn,1.36,375.8,91.7,376.7,85.9,377.5,79.9)
sn.b('Sd',22.1,92.3,5.2,4.3,-14,2)
sn.path(1.06,12.6,133.2,13.4,119.7,17.4,103.9,19.4,96.3,24.9,95.8,27.1,93.8,26.8,88.4,surf='p')
sn.path(1.28,143.7,115,144.5,103,145.5,91,142,86,surf='p')
sn.path(1.03,296.6,121.1,296.7,112.2,296.1,101.5,297.8,88.4,surf='p')
sn.road(3.16,336.4,131.7,338.4,125.2,334.6,118.2,325.6,110.4,320,104.6,321,97.1,
        326.1,92.7,332.6,90.8,343.3,91,358.1,93.7,373,95.1,surf='d')
sn.path(2.4,319.2,123.1,313.8,117.2,314.7,110.2,320,104.6)
sn.path(1.52,373,95.1,375.6,91.7,surf='g')
sn.area('clear',285,86,309,89,328,84,340,85,355,87,382,88,384,118,425,122,432,164,
        329,168,315,158,314,131)
sn.area('yard',310.7,109.1,316,101,323,95,337.4,96,339.2,115,331.2,119.3,309.3,113.7)
sn.area('gravel',326,99,330,97,341,96.6,342,101.7,338.9,113,333,116,324,111.4)
sn.area('yard',341.1,88.6,354,89,382,90.2,382,95.8,372,98.7,357,98.7,342,95.7)
sn.b('Sw',377,102.6,8.47,2.9,5,2)
# 20 was still roofed on the older imagery. Today only a small rectangle
# remains at the inside of the bend.
w=sn.b('Boh',329.7,142.4,13.1,12.8,-.2,0,'n20',height=3.67,archive=2015)
sn.lot(0,311,132.2,338.3,162,320,w,kind='wire')
sn.b('Sw',316.1,151,4.3,6.4,0,0,archive=2015)
sn.yard('beds',328.5,155,13.2,8)
sn.trees([(312,143,6.3),(339.8,151.3,8),(333,154,4.8),(387,107,10.7),(392,109,6.4)])
w=sn.b('Cvh2',369,135.4,13.4,13.95,2,1,height=6.09,wall='#d6c1a8',rise=4.35,
       windows=[2,2,3,2],trim='#f7eee2',streetSide=2)
sn.out([('Gv',380.9,125.8,6.3,10.57,1.2,2),('Tm',353.4,126.3,4.5,7.4,.7,2),
        ('Sd',353.4,118.8,4.6,3.27,-2,2),('L',357.3,143.3,2.7,6.9)])
sn.fence('metal',377,160.1,359,160,355.7,155,354.5,130.5,345,130.3,344.4,101.5,
         374.8,103.3,379.4,107.4,384.2,112.5,384.2,134,381.8,135,381.8,159.8,h=1.84,col='#744f46')
sn.fence('wood',355.1,132.4,352.1,132.2,351.9,129.9,h=1.29)
sn.opening('metal',377,160.1,381.8,159.8,h=1.67,col='#714d46')
sn.area('concrete',358.8,130.2,379,129,381.3,133,380.6,160,377.6,160,377.3,144.4,358.4,143.9)
sn.path(3,378.9,168.8,379.1,159.4,379,149,378.4,137.3,376.1,136.1,surf='g')
sn.path(1.39,350.3,161.1,351.2,151.7,351.8,131.3)
sn.patch('beds',[(359.4,111.7,6.2,12.8),(368.5,112.7,4.9,13.2)])
sn.yard('yard',376.2,119.1,14.8,11.9,3)
sn.strip(346.1,105,347,122,4,3.01,0,.49)
sn.trees([(357.7,108.8,3),(366.7,149.1,4.87),(375.2,154.5,3.67),(354,142.9,3.2)])
w=sn.b('Csz',407.4,154.3,15.97,8.5,1.6,2,'n21',trim='#dfebe1',windows=[2,1,4,0])
sn.out([('Ts',415.9,146.2,4.6,8,2,2),('Sb',391.2,154.7,5.7,6.3,1,2),
        ('L',409.9,143.9,2.8,6.2),('Sf',425,158.7,7.6,3.2,8,2)])
sn.lot(2,385,112.7,437,162,402,w,kind='picket')
sn.patch('beds',[(403,132,8.6,19),(415,133.8,11.3,7.3),(432.5,135.9,5.7,16)])
sn.yard('yard',395.3,152,6.6,12.7)
sn.strip(391,118,422,117,7,6.8)
sn.strip(432,118.5,427,148,7,5.3)
sn.trees([(391.7,137.2,4),(397,155.6,7.1),(390,145.6,5.2),(423,156,4.3)])
# Projecting blue porch beside the bend to the back garden at 23A.
w=sn.b('Cpx',455.7,155.5,17.8,10,1,2,'n23А',wall='#dcd1b2',trim='#f5f3eb',
       height=3.41,windows=[2,1,4,2])
sn.out([('Ap',460.9,145.1,8.5,10.3,1,3),('Gw',468.9,158.8,4.15,11.7,1,2),
        ('Gz',469.9,147.2,4.3,9.35,2,2),('Ss',452.7,145.2,5.89,5.1,3,1),
        ('Sw',462,163,5.3,3.56,4,3),('Th',439.7,117.5,4.4,4.4,4,1),
        ('L',443.81,139.9,6,2.8,1),('L',447.1,128.4,2.7,7.3)])
sn.lot(2,437.4,111.7,476,165.5,457,w,kind='metal',colour='#367185')
sn.path(2.87,469.1,170.4,469.1,165.4)
sn.patch('yard',[(469.7,138.9,7.1,6.7),(442.5,148.9,5,7.4)])
sn.patch('beds',[(443.1,128.4,4,14.1),(451,132,5.2,15.7),(457.6,125.8,6,12.6)])
sn.strip(441.4,110.4,466.4,111,5,5.1)
sn.strip(467.2,120.5,469.6,139.4,4,4.5)
sn.trees([(440.1,157,5.7),(446.1,148.9,4.3),(474.7,151,6.8)])
w=sn.b('Oct',501.7,155.8,17.1,8.8,1.5,2,'n25',trim='#91bbcf',
       wall='#846549',height=3.17,windows=[4,1,4,2])
sn.out([('Ts',493.9,146.3,5.9,6.6,4,0),('Se',514.2,156.9,6.7,6.1,1,2),
        ('Gk',486.7,154.7,5.7,6.6,1,2),('Sa',502.1,146.7,3.7,5.2,3,0),
        ('L',487,144.4,2.7,6.5,7)])
sn.lot(2,476.1,115.5,520.7,166.8,510.4,w,kind='wood')
sn.patch('beds',[(494.8,128.7,7.4,14.8),(484.2,132.4,6.9,15.6),(503.1,134.1,5,12)])
sn.patch('yard',[(508.6,145,8.3,7.4),(489.5,161.5,6.24,5.1)])
sn.strip(519,126,519,148,5,6.1)
sn.strip(480,117.5,499.7,121.7,4,6.8)
sn.trees([(487.2,124,5.9),(511.4,146.1,5.4),(493.3,162.1,3.8)])
w=sn.b('Bvh',554.6,151.7,17.2,11.6,-3.2,2,'n26А',wall='#c58262',trim='#ece8e2',
       height=3.63,rise=3.99,windows=[4,2,4,1])
sn.b('Gz',562.7,141.95,5.2,5.7,-4,1)
sn.b('Se',565.4,147.9,2.9,3.5,-4,1)
sn.fence('metal',559,159.3,544,161.2,537.7,155.7,534,134.2,564,130.6,
         568.9,150,568.7,159.1,562.6,159.3,h=1.65,col='#906054')
sn.area('clear',528,133,566,124,575,141,573,164,537,166)
sn.path(3.12,558,170,561.1,162,560.5,158.6)
sn.path(1.25,561.5,159.1,555.1,158.8,surf='p')
sn.yard('yard',562.5,151.5,8.1,6.2,-6)
sn.strip(537,139,535,149,4,6.2)
sn.strip(550,124,563,128,4,5.6)
sn.trees([(541.7,136.2,4),(564.4,135.5,5.7),(571.1,138.5,7.7)])
sn.b('Cvh2',604.3,142.7,13.1,11.2,-13.4,2,'n28А',height=5.53,wall='#e2cc9b',trim='#f1e8d1')
sn.b('Av',586.7,145.5,12.4,7.3,-11.2,2,height=3.04)
sn.b('L',588.4,154.3,2.7,5.8,-4)
sn.area('clear',566,136,612,129,622,143,572,159)
sn.fence('metal',595.8,154.4,577.9,157.5,575.1,140,605,133.4,613.6,132.1,615.4,147,600.3,153.2,h=1.55)
sn.path(2.58,596.8,162.9,598.6,154.3,605.2,148.9,surf='g')
sn.yard('yard',594.6,148.6,4.6,8.2,-8)
sn.strip(611.1,129.7,621,147,4,6.8)
sn.strip(592,138,599.1,135.6,3,5.2)
sn.lamps(332.6,132.7,363.3,169,402.8,165,443.6,165.1,485.9,165.9,532.7,166,
         574.1,171.9,622.7,175.4,657.9,166.3,267.8,125.6)


# The corner at the top of Молодёжная. The two red metal roofs are
# distinguishable both in Esri and the 18th zoom. The long earlier
# outbuilding follows the line of Набережная beside the orchard.
w=sn.b('Brh2',353.5,198.3,14.8,13.7,-.3,3,'m39',height=5.65,wall='#dec9ae',
       trim='#efede0',windows=[3,3,3,3],rise=4.01,streetSide=0)
sn.out([('Gr',362.8,202.1,3.2,6.1,-.3,2),('Gt',337.4,201.4,7.1,6.16,1,3),
        ('Sf',364.9,188,5.2,3.3,-1,3),('L',354.6,184.7,3.04,6.62)])
sn.b('Ac',369.5,183.1,18.8,4.5,0,2,archive=2015)
sn.fence('metal',356.2,178,343.3,178.7,329.4,190.5,325.2,197.8,h=1.59,col='#973f3b')
sn.fence('metal',360.6,178,382.7,178.1,387.6,191.8,h=1.6,col='#933c39')
sn.fence('wire',327.6,204.8,344,205.1,364,206.4,386.5,207.1,387.6,191.8)
sn.opening('metal',356.2,178,360.6,178,h=1.57,col='#973f3b')
sn.path(2.61,358.8,165.9,358.4,177.9,357.1,188,346.8,189.2,344.8,193.4)
sn.path(1.19,344.8,193.4,345.5,198.1,surf='p')
sn.path(2.3,318.4,205,333.4,202.4)
sn.area('yard',326.5,197.4,339.9,183.7,352.2,180.5,358.7,180.3,357.8,189.8,345.6,193,342.8,204.7,329.6,204.1)
sn.area('clear',317,221,337,188,347,176,385,176,390.9,208,390.7,257.8,358,243.4,324,243)
sn.strip(368.4,192,382,194,4,3.8)
sn.patch('beds',[(371.4,197.7,8.1,10.1,-4),(382,198.7,3.6,11.9)])
sn.trees([(331.4,193.7,6.9),(343.1,182.9,5.2),(367.4,202.2,5.5),(383.1,182.7,6),(356,189.5,3.7)])
w=sn.b('Cex',329.2,220.3,9.2,12.3,.4,3,'m37',wall='#dfd8b9',trim='#e1e9e1',height=3.22)
sn.out([('Sk',326.6,227.7,7.9,2.2,0,3),('L',340.2,221,3,6),('L',339.4,232.5,6,3),
        ('Sw',337.7,215.3,6.4,3.2,-1),('Se',335.6,209.3,6,2.4),('Sf',329,211.8,6.2,3)])
sn.fence('picket',304,240,315.5,222.7,h=1.19,col='#b7a980')
sn.fence('picket',317.6,218.8,323.2,206.4,341.6,206.3,h=1.21,col='#b7a980')
sn.fence('wire',304,240,310,247.6,348,245.8,359,243.3,360.4,208.2)
sn.opening('picket',315.5,222.7,317.6,218.8,h=1.16,col='#b7a980')
sn.path(1.4,307.8,227.2,316.6,220.8,324.2,220.3)
sn.patch('yard',[(321.1,221,4.6,7),(333.8,225.8,4.11,7.2)])
sn.patch('beds',[(330.9,236.1,10.8,12.3),(342.7,237.7,6.3,7.8)])
sn.strip(351,241,357,214,4,3.85)
sn.strip(310.6,240.5,315.2,231.4,3,5.4)
sn.trees([(317.4,216.9,5.9),(332.2,241.3,5.2),(337.2,230.9,3.1),(349.2,243,6.5)])
# Совхозная, west row. The original long ground plans of 2 and 6 are
# preserved, along with the garages that line up behind the street fence.
w=sn.b('Cv',379.1,248.2,8.51,19,-3.1,1,'h2',id=1486304346,windows=[2,4,2,4],
       trim='#e5f2e9',wall='#cfc0a0',height=3.2)
sn.out([('Ax',378.5,234.3,8.2,8.2,-3,1),('Gr',386.3,230.1,5.98,10.3,-3,1),
        ('Td',369,224.2,4.7,10.7,-4,1),('L',373.4,217.6,3,6),
        ('Sw',370.1,236,6.8,5.2,-3,1),('Sv',376.8,225.9,7.6,6.2,2,1),
        ('L',363.9,245.3,2.71,6.6),('L',371.2,244.8,2.61,5.81),
        ('Ss',369.2,258.4,8.6,6.64,-5,1)])
sn.lot(1,361.6,207.4,391.9,262.5,235.4,w,kind='wood')
sn.path(2.6,397.4,228,392,229,389.8,229.3)
sn.patch('beds',[(365.9,233.6,2.8,10),(384.2,214.7,9,8.3)])
sn.patch('yard',[(386.8,242.7,5.9,9.7),(381,221.2,9.7,3.1)])
sn.strip(365.1,222.8,365.7,217.2,3,4.9)
sn.trees([(383.8,219.6,5.6),(371,249.7,4.3),(384,257.2,4.1)])
sn.b('Cdx',385.6,291.4,8.7,17.2,-3.1,1,'h4',trim='#ddedef',windows=[1,4,1,4],streetSide=1)
sn.out([('Az',387.9,268.9,7.7,14.2,-4,1),('Ts',370.4,290.3,6.2,10.4,-3,1),
        ('Ga',376.9,283.6,7.1,3.8,-9,1),('Sd',391.5,303.9,4.8,6,-5,1),
        ('L',376.8,271.1,5.8,3.2,1)])
sn.fence('wood',392.5,262.2,393.1,274.5,h=1.39,col='#a99476')
sn.fence('wood',393.6,282.1,395.2,302.2,h=1.39,col='#a99476')
sn.fence('wire',392,262.1,358.5,263.3,359.6,303.1,395.2,302.2)
sn.opening('wood',393.1,274.5,393.6,282.1,h=1.35,col='#a99476')
sn.path(1.41,392.8,279.3,391.2,282.6,391.3,291.4,390.5,291.5,surf='p')
sn.path(2.1,359.8,279.4,364.4,272.3,366.5,266.6)
sn.patch('beds',[(368,269.5,13.4,8.2,-2),(379.4,292.8,2.3,9)])
sn.patch('yard',[(384.2,280.3,11.7,5.3,-6),(376.1,295,3.5,7)])
sn.strip(360.1,288.6,361.6,298,3,3.8)
sn.trees([(391.5,285.6,7.4),(364.9,276.4,4.3),(378.7,301.4,3.4)])
w=sn.b('Bvy',390.9,348.2,10.2,18.8,-.5,1,'h6',trim='#ffffff',height=3.4,
       windows=[2,5,2,4],wall='#e0d3ba')
sn.out([('Gw',391.7,324.8,11.5,6.3,-2,1),('Sw',394.7,331.3,3.7,6.2,-2,2),
        ('Gx',389.4,336.6,7.1,3.06,-2,3),('Sk',397.9,347.7,3,16.2,-2,1),
        ('Tw',376.8,339.6,9.3,5.1,1,1),('Ss',363.7,355.4,5.34,8.75,1,1),
        ('Ss',381.5,362.1,9.7,4.4,0,0),('L',366.7,343.7,3,6.1),
        ('L',360.8,332.6,3,5.4)])
sn.lot(1,356,316.4,400.8,368.5,336.3,w,kind='picket',colour='#a0aead')
sn.patch('beds',[(366,325,10,9),(375.3,352.6,8.1,8),(372.2,330,4.7,6)])
sn.patch('yard',[(381,347.8,3.8,14.3),(382.4,325.7,5,12.8)])
sn.path(2.06,391.2,317.4,364.2,319.3,341.8,320.8,330.9,321.9)
sn.strip(386,312.7,392.7,308.7,3,4.9)
sn.strip(360.2,349.8,380,349.1,5,4.5)
sn.trees([(367,335.3,4.6),(378.5,359.5,5.3),(392.6,361.6,3.4)])
w=sn.b('Brh2',394.4,387.3,10.8,12.6,-3.1,1,'h8',wall='#c4866c',trim='#eeefdf',
       windows=[2,3,2,2],height=5.87)
sn.out([('Gw',396.5,376.9,6.4,6.5,-4,1),('Tx',382.6,395.3,9.4,8.9,-3,2),
        ('As',394.7,405.5,7.4,18.8,-4,1),('Sw',381.4,405.5,7.3,5.6,-4,1),
        ('L',382.4,384,3,6.3,-1),('Sg',369,384,3.3,4.08,-2,2),('Ss',374,395.9,6.4,4.4,-2,3)])
sn.lot(1,367.4,370.1,404.3,419.5,391.3,w,kind='metal',colour='#984537')
sn.patch('yard',[(389,405,3.2,11.6),(383.6,376.5,9,6)])
sn.patch('beds',[(375,379,7.5,9.2),(373.4,405.2,4.3,9.3)])
sn.trees([(374,386.6,7.6),(379.9,391,3.8),(381.2,412.2,5.7),(399.8,412,5.2)])
sn.area('clear',324,261,358,259,388,264,398,304,410,433,357,433,309,411,311,381)
sn.patch('soil',[(339,270.6,28.9,19.8,-2),(328.4,346.1,45.8,12.5,-4),
        (336.9,367.5,54,14.21,-3.1),(335.4,423.6,36.5,8.3,-3)])
sn.patch('grass',[(345.9,304,38.2,18,-1.3),(334.1,397.1,41.9,24.6)])
sn.strip(326,287.8,360,286.2,6,3.4)
sn.strip(315.6,353,359,349.4,7,4.1)
sn.strip(367.6,369,381,368.6,4,5.9)
sn.lamps(395.2,191,394.7,235.1,394.6,280.1,404.4,317.6,403.4,357.3,405,403.9)


# Совхозная, east side. Low timber yard, twin dwellings under the blue
# ridge and a long gravel access between the two farm gardens.
w=sn.b('Bry',416.4,207.2,11.1,22.7,-.6,3,'h1А',height=3.6,
       wall='#d7896b',trim='#ede7d8',windows=[2,5,2,5])
sn.out([('Gr',422.1,220.9,8.4,4.3,-1,1),('At',427.5,213,9.7,8.1,0,1),
        ('Ss',427.1,206.3,5.1,3.6,-1,0),('Sd',418.2,192.8,5.4,4.2,-1,3),
        ('As',412.2,192.5,6.1,5.1,-2,3),('Gz',405.2,184.2,3.57,8.4,-2,0),
        ('Gp',427.4,194.4,10.2,5.9,1,2),('L',416.7,187,3,5.5),
        ('L',421.4,225.1,7.65,2.85),('St',439.1,209.9,12.3,4.1,1,3)])
sn.lot(3,401.9,180.2,463.2,227.5,209.3,w,kind='metal',colour='#9c4940')
sn.patch('beds',[(440.1,193.7,12.5,17.6),(438.2,217.4,10,8.3),(450.6,216.4,10.3,8.2)])
sn.patch('yard',[(409.1,201.2,4.2,9.6),(426.9,201.1,8.7,5.13),(412.2,184.7,4.8,6.8)])
sn.strip(405.7,213.5,406.1,221.6,3,6.2)
sn.strip(435.1,187.6,444.7,188.7,4,4.7)
sn.strip(449.6,213,455.6,221.6,4,5.4)
sn.trees([(407.4,206.8,6.1),(434.4,225.3,3.8),(418.8,182.4,3.4),(408,194.2,3.9)])
w=sn.b('Bvh2',423.5,254.6,14.1,12.9,-4.1,3,'h1Б',height=5.92,wall='#d39c78',
       trim='#f5e8d6',windows=[3,2,3,2])
sn.b('Sv',414.1,234.9,10.7,6.1,-3,3)
sn.out([('Tw',425.2,235.6,7.1,6.2,3,3),('Sw',433.7,245.6,4.5,3.3,-8,3),
        ('L',435.4,256.7,3.1,6.3),('L',409.9,248.4,2.47,6.4)])
sn.lot(3,405.4,228.5,463.2,267.6,254.1,w,kind='metal',colour='#715945',drive=2.27)
sn.patch('yard',[(416.2,243.1,15.73,8.7),(433.1,237.4,6.8,7)])
sn.patch('beds',[(442.1,254.1,6.76,15.7),(448,236.1,8.5,10.5)])
sn.strip(448,264.7,462,263,5,4.3)
sn.trees([(410.2,237.2,4.4),(427,230.7,5.11),(409,259.4,4.1),(432.7,261.5,4.1)])
w=sn.b('Cpyv',422.9,287,8.54,17.2,-3.7,3,'h3',id=1476589318,trim='#dae2df',
       wall='#aed0d3',windows=[2,3,2,5],streetSide=3)
sn.out([('Gx',417.2,273.1,12.9,5.7,-5,3),('Ae',428.1,272.5,8.2,5.5,-5,3),
        ('Sa',432.6,283.4,6.4,10,-3,1),('Ts',433.8,292.9,6.9,8.1,-2,3),
        ('L',416.8,286.2,2.1,7.32),('L',449.8,273.8,7.8,2.7)])
sn.lot(3,408,268.6,438.2,300,281.7,w,kind='wood',colour='#687e7a')
sn.area('beds',440,267.8,470.4,265.4,471.4,280.4,438.4,281.6)
sn.patch('yard',[(425.2,277,12.7,2.2),(413,290.7,4.5,12.1)])
sn.strip(442.1,284.7,468,283.6,6,3.41)
sn.trees([(410,292.4,5.4),(437.8,278.1,4.2),(412.5,268.6,5.6),(427,299.1,4.1)])
w=sn.b('Os',424.8,326.3,9.3,21.3,-3,3,'h5',windows=[2,5,2,5],trim='#9fcac8')
sn.b('Hx',441.1,322.6,6.9,9.1,-5,3,'h5А',windows=[2,2,1,2],wall='#987455',trim='#e5dbb6')
sn.out([('Ad',415.4,311,9.1,6.2,-2,3),('Tx',426,308,8.5,7.1,1,3),
        ('Sy',436.4,316.6,5.4,2.9,-1,0),('Ss',447.9,320.6,4.5,6.2,-1,1),
        ('L',446.6,311.6,7,2.9,-3),('L',457.1,311.6,6.4,3),
        ('L',450.1,315.8,6.6,2.67),('Gz',415.9,304.1,6.7,4.52,2,3)])
sn.lot(3,409,302.1,474,338.5,326,w,kind='picket',colour='#9b9276')
sn.path(1.04,412.2,326.1,418.2,315.3,427.1,313.7,432,313.9,433.2,319.4,437.1,322.7,surf='p')
sn.patch('beds',[(440.2,309,5.8,8.6),(460,325.7,8.74,14.7)])
sn.patch('yard',[(433.8,331.9,8.7,8.3),(416,321.6,5.21,8.5)])
sn.strip(451,329.5,463,321.1,6,7.1)
sn.strip(430.8,307.3,436.5,306.4,3,5.4)
w=sn.b('Cex',432.5,349.4,15.9,9.6,5.8,3,'h7',trim='#c6e1d1',wall='#ddd8bf')
sn.out([('Ga',420.9,345.4,6.6,7.9,-1,3),('Ss',434,341.5,9.6,4.3,2,2),
        ('Tz',418.9,353,5,4.8,0,3),('L',443.8,350,2.7,6,-5),('Sw',456.3,352.8,4.2,5.1)])
sn.lot(3,410.8,339,474.3,382.2,350.3,w,kind='picket')
sn.patch('yard',[(429,359,16.7,4.6),(442.1,342.7,4.2,7.4)])
sn.patch('soil',[(447,371.4,45.5,13.7,-1),(464.2,349.2,9,12.3)])
sn.strip(416,356,420,374,4,4.7)
sn.strip(440.8,355.9,460,359.7,5,3.93)
w=sn.b('Cwxv',434.1,396.9,10.1,19.3,-3.2,3,'h9',height=3.27,trim='#b5d0d8',
       wall='#dbe3de',windows=[2,5,2,5],ridge=1)
sn.out([('Gb',423,384.6,10.4,4.4,-5,3),('Sc',442.1,401.8,4.5,9,-2,1),
        ('Tt',444,390.4,6.1,6.5,-3,3),('L',434.5,411.3,6.3,2.8,-3),('L',453.7,387,6.1,2.6,-2)])
sn.lot(3,415,382.3,474.4,420.7,390,w,kind='wood')
sn.patch('yard',[(422.3,391.7,8.4,6),(438.4,383.3,10.43,5)])
sn.patch('beds',[(455.6,400.1,7.11,16.6),(424.4,412.5,5.4,9.2)])
sn.strip(458,419,470,416,4,4.3)
sn.strip(463,388,465,403,4,4.1)
sn.trees([(423,401,8.2),(418.8,404.7,5.4),(447.3,384.8,6.3),(434.3,418.1,4.2)])
# South side of the branch of Набережная. Older side wings under metal
# sheets lean against the four long near-identical plans along this road.
w=sn.b('Cvh',474.1,186,15.7,10.3,1,0,trim='#a7c3c2',wall='#e8ddc2',windows=[4,2,3,2])
sn.out([('Gb',486.6,187.4,7.7,10.1,0,0),('Aw',463.2,195.2,5.65,10,-1,3),
        ('Ts',455.6,195.5,7.9,4.5,-2,3),('Sw',455.9,184.7,8,4.4,4,2),
        ('L',448.2,200.5,2.6,6.1),('L',482.1,196.1,6.3,2.9),
        ('Sv',446.4,206.2,5.95,3,1,3),('Sz',458.6,203.6,6,6.1,1,1)])
sn.fence('wood',451.6,178.2,468,178.4,h=1.38)
sn.fence('wood',472,178.4,490.5,178.3,h=1.41)
sn.fence('wire',451.6,178.2,450.5,190.7,448,194.4,445.3,207,490.6,208.4,490.5,178.3)
sn.path(1.65,469,170.9,470.1,180.1,474.2,180.6)
sn.area('clear',443,176,518,177,517,246,467,250,464,216,443.7,217.3)
sn.patch('yard',[(473.6,197.8,12.3,6.6),(458.7,188.9,8.9,4.3)])
sn.patch('beds',[(479,215.4,10.8,21.4),(467,218,5.6,15)])
sn.strip(472.3,224.7,478,225.5,3,3.4)
sn.strip(474,201.3,474.6,219.8,4,4.4)
w=sn.b('Pdx',505.7,187.1,20.5,10.6,-.1,0,windows=[5,2,4,1],wall='#d8d1b3',trim='#edf1e8')
sn.out([('Ga',517.2,185.8,2.43,8.7,1,0),('Tw',511.6,198,6.8,8.5,0,1),
        ('Gd',493.3,187.3,3.5,9.7,0,0),('L',502.8,204.7,6.1,2.6),
        ('Sd',498.9,197.5,7.5,5.63,3,0),('L',512.2,221,3,6.8),('Sx',512,207,3.4,5.1,2,1)])
sn.lot(0,490.9,178,518.8,246.7,502.1,w,kind='picket')
sn.patch('beds',[(503.2,217.3,7.4,17.8),(495.4,214,4.9,13.5)])
sn.yard('yard',505.6,197.6,6.3,7)
sn.strip(493,229.3,513,227.6,4,3.43)
sn.strip(518.8,198,519.5,215,4,4.7)
w=sn.b('Cpt',555.2,186.3,19.8,9.4,0,0,'n26',wall='#b5c8bd',trim='#e7eeea',windows=[5,1,4,1])
sn.out([('Av',568.9,187.1,7.1,10.1,-1,0),('Gx',548.5,195.9,6.9,9.2,1,3),
        ('Tw',539,195.9,10.1,9.6,.3,1),('Ss',535.3,187.4,4.4,6.3,-6,1),
        ('Sv',543,182.9,3.7,7.1,2,0),('L',537.4,215.4,2.84,7.3),
        ('L',540.2,221,2.7,7.4),('L',544.3,246,6.7,2.7)])
sn.lot(0,529.8,177.2,573.6,251.7,552,w,kind='picket',colour='#84aaa0')
sn.patch('beds',[(548.4,219.8,9.7,18.4),(536.3,236,5.1,11.2),(564.3,214.9,7,16)])
sn.patch('yard',[(560.8,195.7,12,7.4),(536.6,205.9,9.34,6.1),(545.9,241,12.2,5.9)])
sn.strip(535.2,182.5,548.3,177.5,4,7.3)
sn.strip(554.2,212.5,554.3,249.9,8,5.4)
sn.strip(529,216,533.1,234.6,4,5.68)
w=sn.b('Cex',599.2,186.7,23.7,9.9,-.6,0,'n28',trim='#f4eadb',wall='#c4cabe',
       windows=[6,2,5,2],height=3.37)
sn.out([('Am',582.9,186.7,8.4,10.6,-1,0),('Av',614.2,187.4,5.8,10.2,0,1),
        ('Tv',585.2,196.8,8.9,9.1,-1,2),('As',612.7,198.1,6.7,10.3,.5,0),
        ('Sx',617.95,197.7,3.3,9.7,-1,3),('L',621.8,194.1,2.8,6.5),
        ('L',609,211.6,2.6,6.3),('Sv',574.7,197.2,5.1,7.2,0,1)])
sn.b('Sm',588.1,220.2,5.6,6.3,-3,2,archive=2015)
sn.lot(0,575,177.3,625.9,213.3,595.1,w,kind='metal',colour='#75675a')
sn.fence('wire',576.6,213.6,576,276.4,607.8,277.8,618.8,265.1,624.1,213.3)
sn.patch('yard',[(597.2,196.9,12.2,7.4),(582,207,8.3,7.7)])
sn.patch('beds',[(602.4,215.9,5.8,18.7),(591.3,205.2,4.4,7.7)])
sn.yard('soil',597.6,249.2,21.4,39.4)
sn.strip(578,209.4,578,275.3,9,4.12)
sn.strip(597.4,203.5,598.2,265.6,9,5.1)
sn.trees([(577.2,182,6.1),(582.6,174.2,7.5),(578.9,201.5,5.3),(594.9,199.1,4.8)])
w=sn.b('Cph2',643.1,187.7,16.4,11.3,-.65,0,'n32',id=1567243107,trim='#edede1',
       height=5.82,wall='#dcc6a1',windows=[4,2,3,1])
sn.out([('Gx',643.7,198.4,6.5,6.7,0,1),('Sw',636.7,198.7,4.2,6.3,1,1),
        ('Te',651.4,198.9,7.4,6.5,-.1,0),('L',634,233.4,6.7,3.1,1.3),('L',644.6,209.3,5.9,2.58)])
sn.lot(0,627.6,177.6,660,228.4,653,w,kind='metal',colour='#295875')
sn.area('clear',627,176,661,176,660.5,254,648,265,621,253)
sn.patch('yard',[(655.7,190.1,5.7,11),(636,208.1,8.14,6)])
sn.patch('beds',[(650.8,217.8,6.6,13),(637.1,219.3,6.3,9.3)])
sn.strip(627.2,181,629.8,222.1,7,6.2)
sn.trees([(633.1,178.1,6.3),(658.7,196.7,4.2),(650.3,210.7,3.2)])


# Солнечный переулок, including garden plots seen before the eastern side
# filled up. In the 2015 image the land beside the new houses is still open.
w=sn.b('Bvh2',500.4,257.6,12.4,13.9,-4,1,'l2',height=5.73,rise=4.21,trim='#f5ece4')
sn.b('Gv',510.9,251.2,7.5,5.3,-2,1)
sn.b('Av',481.4,253.3,7.6,4.8,-5,2)
sn.b('L',477.6,262.2,2.9,6.6)
sn.lot(1,464.5,247.9,517.4,283.5,258.4,w,kind='metal',colour='#883e33',drive=2.4)
sn.patch('yard',[(511.7,262.6,8.63,12.87),(479.1,258.4,10.52,4.3)])
sn.patch('beds',[(488.7,264.5,5.62,14.06),(478.5,277.6,10.3,5.57)])
sn.strip(469,253,467,274,5,4.2)
sn.trees([(484.1,264.7,3.46),(495,267.8,4.1),(485.8,249.2,4.3)])
w=sn.b('Bvh2',499.5,310.3,11.8,12.6,-3,1,'l4',wall='#d4b090',height=5.5,rise=3.7)
sn.lot(1,438.6,284.6,517.4,338.7,316.3,w,kind='metal',colour='#6e4b43')
sn.patch('yard',[(508.8,317.5,9.1,14.1),(486.7,311.6,10.1,8.3)])
sn.patch('soil',[(468.4,294.7,39.2,10.3,-3),(484.3,329.9,15.7,7.6)])
sn.area('clear',467,292,517,292,517,372,467,373)
sn.patch('grass',[(465.4,362.1,17,36.2),(503,330,18,13.8)])
sn.strip(483,318,484.2,332.1,5,3.31)
sn.trees([(486.3,314.9,3.6),(509.2,305.1,3.1),(512.4,318,3.5)])
w=sn.b('Bvh2',507,362.8,12.7,15.2,.2,1,'l6',height=5.9,wall='#dfbca1',trim='#f2f1ea')
sn.out([('Gv',501.5,345.8,8.4,6.9,.7,1),('Tw',511.2,346.3,7.6,5.3,0,1),('Sb',496.8,353.2,4.6,6,2,1)])
sn.lot(1,477.5,339.7,518.1,378.25,351.6,w,kind='metal',colour='#704639')
sn.path(2.61,521.7,350.7,514.6,352.3,508.3,352.1)
sn.patch('yard',[(492.6,355.9,15.1,7.8),(507.4,352.3,12.4,4.2)])
sn.patch('soil',[(486.2,367.1,10.7,11.4)])
sn.strip(480.2,342,480.7,366,5,4.37)
w=sn.b('Cdh',540.1,277.6,10.7,11.4,.55,3,'l1А',height=3.36,wall='#ccbd92',trim='#dbe4de')
sn.out([('Ae',544.8,269,20.3,5.3,.3,3),('Gt',550.36,274.3,9.2,4.3,.3,1),
        ('St',548.6,260.1,5.9,3.7,1,3),('L',552.3,281.8,2.94,5.4),('L',554.7,260.3,2.9,5.7,90)])
sn.lot(3,529.1,251.8,558.9,286.7,274,w,kind='metal',colour='#687577')
sn.yard('yard',540.9,259.4,10.7,11.9)
sn.yard('beds',560.8,268.6,6.6,12.3)
sn.strip(562,246,564.1,280,8,4.67)
w=sn.b('Crh2',539.1,331.4,12.3,14.6,2,3,'l3',height=5.8,wall='#e1cbaa',trim='#f5efe9')
sn.out([('Gv',546.9,336.4,3.1,8.1,0,1),('Tv',533.8,346.5,8.1,6.6,1,3),
        ('As',550.56,347.2,6.3,5.9,0,1),('Sv',555.8,345.9,3.6,8,1,1),
        ('L',552.1,321.4,6.2,2.7,0),('L',552.3,317.8,6.4,2.8,0)])
sn.lot(3,527.8,314.2,580.5,350.9,333,w,kind='metal',colour='#875746')
sn.patch('yard',[(542.4,344.1,7.7,7.7),(531.2,327.6,5,7.1)])
sn.patch('beds',[(558.1,330.8,6.4,13.3),(567.4,333.3,6.9,11.6)])
sn.strip(532.3,315,546.1,317,4,3.8)
sn.strip(568.7,343,578,330,4,4.7)
w=sn.b('Bvh2',538.7,364,12.1,15.5,.8,3,'l5',height=5.91,trim='#e8efe6')
sn.out([('Gx',546.7,369.1,3.6,7,.8,1),('Sx',552.3,370.7,6.4,6.2,0,1),('L',561,361.8,3.2,5.7,-1)])
sn.lot(3,526.7,351.9,562.5,375.8,366,w,kind='metal',colour='#745249')
sn.patch('yard',[(554,364.1,5,9.3),(534.2,373.6,11,3)])
sn.area('grass',564,367,559,354,588,317,612,268,641,254,646,274,617,308,589,333,569,370)
sn.area('clear',527,246,556,244,634,257,650,268,656,301,646,339,
        625,362,621,410,569,401,557,383,532,374)
sn.strip(578.3,347,590,355,6,5.4)
sn.strip(596.4,343,604,321,4,3.2)
sn.lamps(519.7,185,518.7,228.3,518.7,274,517.8,312.2,517.9,352.7)
# On the bend near 32a the public path follows the diagonal field boundary.
w=sn.b('Cvh2',647.1,243.8,13.7,16.1,14,1,'n32А',trim='#ede6d7',wall='#cab6a2',height=5.8)
sn.b('Gd',627.7,258.9,6.5,5.2,14,2)
sn.fence('metal',661.4,239.1,661.9,229,631,229.2,631.2,258,635.9,260.2,657.7,245.1,h=1.64)
sn.path(2.76,666.1,239.8,658.4,244.4,655.7,245.2)
sn.patch('yard',[(637.1,248.5,4.63,11.1,14),(655.6,257.8,4.3,9.3)])
sn.strip(628.2,236.4,628.5,253,4,3.33)
w=sn.b('Bvh',645.2,296.8,8.5,12.8,6,1,'n34',wall='#d5b79a',trim='#fff5ec',height=3.4)
sn.out([('Gz',629.9,321.4,9.3,8.1,0,1),('Sy',650.9,313,4.27,5.4,-3,1)])
sn.lot(1,623.8,285.3,660.6,328,304.5,w,kind='wood',drive=2.5)
sn.area('yard',639,303,647,301,659.1,303,661.7,306.8,654,309.1,638,309.1)
sn.patch('beds',[(633.2,296,5.9,13),(640.7,318.2,6.6,9.21)])
sn.strip(624.8,294,626.9,310.1,4,3.4)
w=sn.b('Cmh',647.1,347.3,14.6,10.9,0,1,'n36',height=3.8,trim='#f7f3ec',wall='#e3d2ad')
sn.b('Gm',643.9,357.4,7.9,5.53,0,1)
sn.lot(1,608.4,329.2,661.6,361.4,350.8,w,kind='metal',colour='#8a573d')
sn.area('soil',614.3,355.2,633.8,336.4,637.8,344,630.3,356.2)
sn.yard('yard',656.9,347.3,4.7,12)
w=sn.b('Bvh',649.5,376.8,12.7,10.6,-2,1,'n38',wall='#b8795d',height=3.81)
sn.b('Gv',653.9,384.3,6.2,4.2,0,1)
sn.lot(1,616.2,362.7,661.6,396.6,379,w,kind='wire')
sn.patch('yard',[(637.3,375.2,9.6,14.6),(649.5,389.2,18.6,4.9)])
sn.strip(611.4,364,633.3,364,6,5.63)
sn.strip(653.1,364.9,653.3,370.6,3,4.23)
sn.area('clear',607,327,662,280,664,401,590,399,601,355)
sn.strip(611.3,324,618,298,5,3.7)
sn.lamps(661.4,190.1,661.5,232.7,660.6,271.1,660,318.3,661.2,360.2,661.6,407.1)
# Outer side of the street. The latest red, L-plan annex replaces the bare
# construction patch at 27A. Several smaller sheds survive behind the houses.
w=sn.b('Cpx',700.1,175.7,10.1,21.4,-.3,3,'n27',ridge=1,trim='#daebe7',
       windows=[2,4,2,5],height=3.51,wall='#cbc3a4')
sn.out([('Ax',710.8,188.5,10.8,5.1,.25,1),('Gr',690.1,200,10.14,10.2,1,3),
        ('Gw',700.5,197.5,10.3,7.2,1,3),('Sv',710.3,203.1,5.43,3.9,0,2),
        ('Tw',710.6,195.7,7.13,8.5,-2,1),('L',720.4,183.2,6.1,2.84,-1),
        ('L',721.1,171.3,3.1,6.5,-4),('L',718.2,179.9,5.35,2.5),('Sf',691.2,168.2,4.6,5.2)])
sn.fence('metal',679.3,185,679,153.2,725,151,725,200,679.8,202.2,679.5,192,h=1.59,col='#385863')
sn.opening('metal',679.3,185,679.5,192,h=1.46,col='#385863')
sn.path(2.3,668,188.5,682,191.2,692.2,191,693.57,175,694.6,175)
sn.patch('yard',[(688.21,188.8,11.3,9.1),(708,174.2,5.32,11.8)])
sn.patch('beds',[(685.8,177,6.7,8.5),(714.1,167.7,5.91,14.1)])
sn.strip(683,153.3,722.1,154.2,7,4.29)
sn.strip(705.3,156.8,705,164.1,3,4.01)
w=sn.b('Crh',692.1,215.9,15.6,11.2,.4,3,'n27А',height=3.68,trim='#edf3eb',wall='#ddd5bd')
sn.b('Ab',702.6,212.6,5.1,11.04,.4,2)
sn.b('Sr',713.1,220.2,6.67,4.7,-1,3)
sn.lot(3,677.4,207,724.5,225.1,214,w,kind='picket')
sn.yard('yard',691.3,214.7,31,13.2)
w=sn.b('Osy',689.6,253.4,10.3,18.9,-.5,3,'n29',trim='#95c8c7',windows=[2,5,2,5])
sn.out([('As',689.4,241.1,10.8,5.11,-.5,3),('Gx',699.7,241.9,9.5,7,1,3),
        ('Ts',697.5,266.6,9.1,6.6,1.4,3),('L',709.2,263,6.25,2.71,1),
        ('L',708.6,257.7,2.7,6.34),('Se',692.6,236.2,6.1,4.1,2,2),
        ('Sg',715.4,248.8,4.7,3.6,0,3)])
sn.lot(3,676.1,229,727.8,280.1,241,w,kind='wood')
sn.path(1.26,680.7,242,680.9,252.3,683.8,252.9,surf='p')
sn.patch('yard',[(699.5,253.7,9.2,11.7),(690,268.4,5.12,8)])
sn.patch('beds',[(714.7,262.8,5.4,22.7),(708.8,244.1,4.8,13.1)])
sn.patch('soil',[(747.1,238,33.8,24.5),(736.3,267.1,13.1,19.9)])
sn.strip(717.9,262,720,279,4,4.6)
sn.trees([(680,230.9,5.45),(699.6,230,4.6),(708.7,278.6,6.1),(700,278.2,5.9)])
w=sn.b('Psh',689.3,311.9,15.6,16.1,-.3,3,'n30',wall='#d8ccac',height=3.65,trim='#f6f1e0')
sn.out([('Gz',699.1,300.8,14.3,4.58,.1,1),('Se',678.8,296.3,6.9,4.71,1,3),
        ('Ts',702.6,321.9,10.6,4.8,0,1),('Ag',702.1,307.8,7.9,8,-1,3),
        ('L',710.1,316.8,3.1,6.5,.2),('L',710.1,305.6,3.1,6.3)])
sn.lot(3,673.4,284,718,334.1,312.8,w,kind='picket')
sn.path(2.34,667.4,296.8,674.6,296.6)
sn.patch('yard',[(685,297.9,9,6.1),(693.3,325.5,8.4,5.84),(703.1,315.3,8.2,6.4)])
sn.patch('soil',[(741.7,313.6,39.2,29.8),(705,290.6,19.7,11.2)])
sn.strip(716,300,717,322,5,4.8)
sn.strip(685,328.6,700,328.6,5,3.32)
w=sn.b('Brh2',697.1,349.1,13.7,12.6,.05,3,'n33',height=6.04,wall='#c88d69',trim='#faf1df')
sn.out([('Gr',706.9,345.3,5.4,9.4,-2,1),('Ar',714.2,346.7,8.9,7.8,-1,2),
        ('Tw',714.4,356.1,7.1,7.7,-2,1),('Sv',687.1,354,5.66,5.91,1,3),
        ('Gx',724.1,348.2,7.4,6.8,0,3)])
sn.lot(3,675.6,336.2,730.3,360.7,353.2,w,kind='metal',colour='#964139',drive=2.5)
sn.patch('yard',[(683.3,349.1,11.1,7.4),(705.7,354.1,7.4,6.6)])
sn.patch('beds',[(722.7,355.6,4.7,7.14),(690.3,339.4,8.1,4.3)])
sn.trees([(679.4,340.8,3.4),(682.4,355.7,4.6),(726,346.3,6.4)])
w=sn.b('Cvh',686.7,381.2,11.4,12.64,.3,3,'n35',trim='#e7e8e7',wall='#d6c091')
sn.out([('Gx',697.1,375.8,8.9,7.7,0,1),('Se',683.7,390.6,7.58,4.6,0,3),
        ('Tw',694.1,390.5,10.83,4.4,0,3),('L',704.3,383,2.7,6.8)])
sn.lot(3,676.4,364.3,707.5,396.7,374,w,kind='picket',colour='#a19778')
sn.patch('yard',[(695.4,383.8,7.4,5.5),(687.6,370.9,7.2,5)])
sn.strip(710.3,366.6,714.2,397.3,5,5.82)
sn.strip(723,199,778,201,12,7.13)
sn.strip(708.6,224.2,746.3,222.6,6,3.87)
sn.strip(716.8,278.6,768,277.8,7,4.67)
sn.strip(716.2,359.7,774.1,359.6,7,4.08)
sn.area('clear',671,156,764,151,777,285,795,364,767,380,673,390)
sn.patch('grass',[(749.2,179.7,41.9,25.7),(750.3,347.2,43.5,18.7)])
sn.patch('soil',[(753,263.7,17.1,22.8),(743.9,378.7,19.1,23)])
sn.fence('wire',725.2,150.6,768.3,150,772,201.7,726.2,202.8)
sn.fence('wire',715.1,224.7,779,228,776.4,277,718,282)
sn.fence('wire',718,282,769.7,283.8,771.9,332.9,719.3,332.9)
sn.fence('wire',719.9,336,770.6,335.7,774.1,359.6,730.5,360.7)


sc.view('Centre','Сёла','Излучина Чусовой и центр села',(480,262,218,-32,58),(132,128),
        'Обе ветви Набережной сходятся у деревянной церкви. К Центральной выходят клуб с библиотекой, магазины и фельдшерский пункт.',
        'Сёла Села Сельское село Набережная Центральная улица Селянка')
sc.view('Church','Ильинская церковь','Сёла, у мемориала на Набережной',
        (100.4,197.6,1.7,6,58),(96.4,167),
        'У старого храма сохранились резные наличники и колонны перед деревянным входом. За оградой у реки стоят памятные плиты.',
        'Сёла Села Ильинская церковь Илии Пророка Набережная памятник мемориал',
        'https://sobory.ru/article/?object=60636')
sc.view('Club','Дом культуры в Сёлах','Центральная, 4',
        (126.1,175.3,1.7,8.1,57),(150.7,171.5),
        'Со стороны Набережной видны кирпичный фасад и гранёный эркер. В библиотеку ведёт отдельный вход со двора.',
        'Сёла Села КДЦ ДК Дом культуры Библиотека','https://bezbarierov.permkrai.ru/node/24605')
su.view('School','Сельская школа','Сёла, Школьная, 1',
        (422.5,317.3,1.7,2.1,58),(391.5,344.1),
        'От перехода у магазина к школе идёт дорожка с голубыми бордюрами. За стриженой изгородью видны высокие окна спортзала.',
        'Сёла Села школа Школьная улица','https://bezbarierov.permkrai.ru/node/26533')
sc.walk('Centre',252.3,131.7,222.4,130.9,196,131.7,165.1,131.1,141.8,131.3,141.9,139.3,
        141.7,149.1,139.2,162.9,136.8,173.4,133.2,181.1,129.3,186.1,115.8,195,
        106.4,201,98.1,197.9,95.1,188.4,94.2,181.9)
su.walk('School',426.7,313.4,422.7,317,401.7,336.4,395.8,341.6,393.4,345.6,393.4,356.7)


# Long tended gardens on the south side of Молодёжная. The street front
# is stepped 3–6 metres between neighbouring lots. The eastern blue-roofed
# building has an L-return, retained with its own lean-to under the same tin.
w=sn.b('Hex',83.1,292.8,16.4,8.5,-5.4,0,'m34',windows=[5,2,4,1],trim='#bdd5d5')
sn.out([('Gt',65.5,292.6,5.96,8.3,-4,0),('Tw',69.6,303.2,5.5,6.3,2,1),
        ('Gs',73.1,292.7,3.08,9.9,-3,0),('Sw',75.1,310.8,6.4,4.46,-4,1),
        ('Sy',96.9,291.3,5.6,8.3,-6,0),('As',104,290.3,7.95,9.1,-4,0),
        ('L',88.1,305.6,2.8,6.3),('L',94.3,317.1,5.5,2.6),('Sg',101.6,300.2,4.6,4.8,2,3)])
sn.lot(0,60.4,286.1,109.5,315.2,78.8,w,kind='picket',colour='#8eafa5')
sn.patch('yard',[(80.9,304.1,6.2,11.8),(64.8,305.4,3.2,8.3)])
sn.patch('beds',[(94.4,304.6,6.1,12.9),(77.8,322.1,12.9,9.4)])
sn.trees([(62.5,281.8,5.2),(86,311.4,4.1),(103.1,311.8,6.4),(90,302,4.1),(67.5,296.4,4.4)])
w=sn.b('Cbt',134.2,289.9,20.57,9.01,-7.8,0,'m36',wall='#b1c4bf',
       windows=[5,1,5,1],trim='#eff1e7',gable='#c6d2d2',height=3.47)
sn.out([('As',115.6,286.4,8.55,5.46,-7,0),('Ge',118.7,299,7.5,9.3,-8,0),
        ('Gx',151.57,285.9,8.7,7.1,-5,0),('Tw',149.2,293.1,7.3,5.5,-4,1),
        ('Sf',145,301.6,6.4,7.6,-3,2),('L',130.4,298.7,5.8,2.63,-4),
        ('L',114.7,312.3,6.1,2.9,0),('Sz',142.7,320.1,4.84,4.2,1,1)])
sn.lot(0,109.9,280.6,158.4,308.4,144.9,w,kind='wood',colour='#85958d')
sn.patch('beds',[(135.1,304.1,11.3,5.01),(124,334,7.64,28),(140.1,344.3,9.1,17)])
sn.patch('yard',[(127.2,299,7,6.1),(149.8,281.2,7,3)])
sn.strip(107.8,312.5,115,325.7,5,5.7)
sn.strip(128,279.36,133,281,3,10.8)
w=sn.b('Cbht',177.6,284.2,17.2,10.1,-7,0,'m38',height=3.56,
       wall='#dccca9',windows=[4,1,4,1],trim='#f3e9d9')
sn.out([('Tc',189.5,283.7,5.2,7.9,-8,1),('Aw',163.8,293.7,4.3,11,-8,1),
        ('Ss',166.4,285.8,3.9,3.32,-6,3),('Sw',169.5,298.6,4.37,5.7,-8,2),
        ('Gz',185,294.8,3.85,9.3,-9,1),('L',183,305.1,6,2.6),('St',151.4,332.5,2.7,9.3,-7,0)])
sn.lot(0,159,276.7,205.2,309.7,166.7,w,kind='metal',colour='#5c7986')
sn.patch('beds',[(175.6,298.5,6.2,15.5),(197.4,300,9.7,13.6)])
sn.patch('soil',[(170.3,332.2,23,36.8),(145.8,355.7,12.2,7.5)])
sn.strip(194.7,274.8,203,284.6,5,7.5)
sn.trees([(179.2,307.3,4.3),(164.6,275.8,6.7),(183,276,6.4),(194,318,5.6)])
w=sn.b('Crx',222.3,278.9,20.5,9.8,-7.3,0,'m40',height=3.65,wall='#e7d8b8',
       trim='#f8ead9',windows=[6,1,5,1],entries=[.25,.76])
sn.out([('Tk',224,294.8,4.7,9.8,-8.7,3),('Gz',237.3,274.4,6.3,8.1,-5,0),
        ('Gw',209.3,282.3,4.6,10.1,-5,0),('Sw',216.6,296,5.1,4.7,-5,3),('L',237.3,292.4,2.6,6.1)])
sn.lot(0,205.7,272.1,240.7,302.1,215,w,kind='picket',colour='#adad8d')
sn.path(1.38,228.1,258.1,228.5,266.7,227.6,272.8,surf='p')
sn.patch('yard',[(218.2,289.5,8,4.4),(232.1,286,5.2,4.5)])
sn.patch('beds',[(233.3,295.3,4.1,8.56),(212.1,306.2,11.2,5.38)])
sn.strip(245.5,301.7,245,286.9,4,3.6)
sn.trees([(208.4,293.9,6.6),(221,299.7,4.1),(215.2,286,3.4)])
w=sn.b('Cbt',265.5,271,23.7,9.13,-6.5,0,'m42/1',id=1436513904,
       height=3.5,wall='#e3d8c4',trim='#edf2ee',windows=[6,1,4,1],entries=[.25,.74])
sn.out([('Ab',276.1,276.9,4.9,4.45,-6.5,1),('Gx',247.9,272.8,8.47,8.2,-6,0),
        ('Tw',252.1,280.9,5.94,5.39,-7,1),('Sb',267.8,293.1,5.7,6.43,-8,1),
        ('L',255.5,293.7,2.67,7.4,-6),('L',261.3,292.1,2.53,6.2,-6),('L',278.6,290.7,3,7,-7)])
sn.lot(0,242.1,262.4,282,300.1,251.1,w,kind='metal',colour='#446d9f',drive=2.5)
sn.patch('yard',[(259.3,282.2,8.8,7),(274,282.7,10.2,4.1)])
sn.patch('beds',[(272.8,292.8,3.4,10.7),(251.3,292.1,4,10.8)])
sn.trees([(244.1,281.4,6.4),(267,282.6,4.5),(275.4,284.6,3.06),(278,262.3,3.3)])
w=sn.b('Cpt',308.3,264.4,20.3,8.15,-7.8,0,'m44',wall='#cecdc2',trim='#f1ebd8',
       height=3.32,windows=[6,1,4,1])
sn.out([('Gs',321.6,264.9,5,11.9,-6,0),('Az',292.6,267.7,7.5,6.3,-7,0),
        ('Tw',288.5,278.7,5.6,8.4,-8,3),('L',302,279,2.6,6.4,-6),
        ('Sw',301.7,273.3,6.7,3.46,-5,1),('L',313.1,285.4,6.9,2.7,-3)])
sn.lot(0,284.4,257.1,327.8,293.7,296.4,w,kind='wood',colour='#a08b71')
sn.patch('beds',[(298.4,282.6,4.04,16.2),(318.1,275.9,6.8,9.3)])
sn.patch('yard',[(295.1,273.4,5.3,4.7),(311.4,273.6,5,7.3)])
sn.strip(311.1,297.1,324,296.3,4,4.1)
sn.strip(288.4,253.2,294.4,251.7,3,7.6)
sn.trees([(305.2,273.1,9.5),(319.6,270.4,4.8),(307.2,269.4,8.2),(326.3,278,3.4)])
sn.area('clear',68,280,337,256,322,353,308.3,374.2,91.7,375)
sn.patch('soil',[(102.4,340.7,10.9,35.4),(158.5,344.7,12.4,33),
        (212.4,325.4,7.1,37.3,-2),(224.4,328.8,8.2,32.7),(243.7,323.8,10.5,32.9),
        (254,320.4,9.8,27.5),(263.4,311.3,6.46,16.7)])
sn.patch('grass',[(82.1,336.4,24.3,43.8),(196.1,329,12,39),(295.1,337.2,41.4,32.8)])
sn.fence('wire',79.7,318.6,85.6,359.1,110.7,359.4,108.5,315.3)
sn.fence('wire',111.5,359.4,151.1,360.8,147.2,324.4)
sn.fence('wire',150.3,323.4,156.5,362.8,243,353.7,240,310.5)
sn.fence('wire',243,353.7,313.3,348.6,312.1,329.7)
sn.strip(80.7,363.9,131.1,363.1,12,5.43)
sn.strip(108,316,112,352,7,4.3)
sn.path(1.09,94.8,297.5,93.4,305,100,312.8,106.4,324.5,107,344.7,116.6,354.4,
        134.4,359.8,151.1,359,157,366.4,surf='p')
sn.lamps(65,281.8,111.2,274.4,151.1,269.2,192.6,264.3,236.6,259.5,279.7,252.6,317.8,224.1)
# Парковый переулок. The paired red and deep blue roofs of the newest
# houses complete the southern edge of the old roadside allotments.
sn.b('Az',124.2,386.5,9.1,15.4,-2.3,3,height=3.14)
sn.b('Gx',121.4,372.1,6.6,8.1,-3,3)
sn.fence('wire',120.2,366.8,133.2,367.9,134.6,397.7,120.1,397.4)
sn.area('yard',115,367,129,368,129,397.7,117,397.6)
sn.area('clear',104.6,374,168,361,291.3,363.8,307,371.1,310,402,118,404.1)
w=sn.b('Cwh',161.45,395.7,15.5,12.4,-.7,2,'p5',wall='#d4c395',trim='#e9eadc',height=3.67)
sn.out([('Aw',141.8,397.1,5.8,16.4,.5,2),('Tw',150.1,382.5,6.6,10.1,1,2),
        ('Gx',157.3,382.9,6.4,9.83,0,1),('L',148.7,401.6,6.13,2.63)])
sn.lot(2,134.9,367.4,182,406.7,170.3,w,kind='metal',colour='#746658')
sn.patch('yard',[(147.2,394,5.5,9.4),(167,384.7,11.3,5.4)])
sn.patch('beds',[(143,373.2,5.8,7.6),(170.7,378.7,7.6,4.4)])
sn.trees([(145.7,369,6.7),(151,372.7,5.7),(165.1,374.8,3.23),(135.4,373,4.5)])
w=sn.b('Bph2',204.8,392.2,13.4,14.6,-1.6,2,'p5А',height=5.64,wall='#d2c1a6',
       trim='#f2eee4',windows=[2,3,3,3])
sn.lot(2,182,364.7,217.2,406.6,200.1,w,kind='metal',colour='#755241')
sn.yard('yard',195.2,395.1,4.23,12.2)
sn.strip(184.2,368.2,185.5,390.1,6,4.1)
sn.strip(214.8,373.5,215,398.2,5,4.28)
sn.trees([(191.4,369.2,3.4),(201.3,380,6.15),(212.4,380.2,7.33),(209,370.1,3.28)])
w=sn.b('Brh2',231.6,393.1,15.3,12.3,-.5,2,'p7',wall='#d5a481',height=5.7,
       trim='#f1eee4',windows=[2,2,4,3])
sn.b('Gr',238.9,383.4,7.64,6.4,2,1)
sn.lot(2,217.5,370.9,245.11,406.2,231.2,w,kind='metal',colour='#764232')
sn.patch('yard',[(241.4,393.2,4.4,10.7),(230.4,384.6,7.1,4.1)])
sn.strip(221,374,241,374.8,4,3.4)
w=sn.b('Crh',257.8,393.6,16.9,11.3,.1,2,'p9',wall='#d9b592',trim='#efe6dd',height=3.7,
       windows=[3,1,4,2])
sn.out([('Gz',271.6,397.5,5.2,7.8,-2,2),('Tx',268.9,383.2,7.7,8.4,0,1),
        ('Sw',262.1,382.2,4.9,6.57,1,2)])
sn.lot(2,245.5,376.5,275.4,404.7,269.1,w,kind='metal',colour='#a74b39')
sn.patch('yard',[(252.6,383.9,11,5.8),(265.6,402.3,8,3.7)])
sn.path(2.69,267.8,412.9,271,406,271.5,401.81)
w=sn.b('Bvh',291.8,392,15.3,12.7,-.6,2,'p11',height=3.94,wall='#c69070',trim='#f4efdf')
sn.out([('Gv',304.1,386.6,8.76,13.8,0,2),('Gv',305.2,399.6,6.53,8.8,0,2)])
sn.lot(2,276.2,376.7,311.8,405.4,305.1,w,kind='metal',colour='#804d3e')
sn.patch('beds',[(290.3,381.8,18.3,3.23)])
sn.yard('yard',297.1,401.6,7.4,5.1)
sn.strip(277.9,379.3,278.7,394.7,4,3.43)
sn.lamps(114.8,407.1,153.2,409.1,191.4,409.4,226.8,408.2,265,408,297.3,407.1)
# A long roof on the side facing the garages. Distinct entrances reach
# the eastern lane. The public building at 15 sits closer to the highway.
sn.b('Dsy2',107.7,437.9,12.4,38.1,-7,1,'c13',height=6.53,rise=2.86,
     wall='#d0c498',trim='#e4e2da',entries=[.26,.74],windows=[2,10,2,10])
sn.path(1.4,117,428.7,113.9,429.1,surf='p')
sn.path(1.4,118.3,447,116.5,447.3,surf='p')
sn.area('clear',78,417,168,418,163,465,137.3,494,116.4,526,50,526)
sn.area('yard',114.8,426,132.5,430,135.9,466,115,466.3)
sn.area('soil',54.1,428.4,90.7,421.4,94.2,496.1,47.2,501.1,43.5,497.7)
sn.out([('Ga',132.6,438.5,7.62,4.69,-2,3),('Gx',133.1,446.7,7.9,5.24,-4,3),
        ('Ge',134.4,456,7.4,5.8,-2,3),('Gd',135.4,464.7,7.6,5.8,-3,3),
        ('Sw',143.9,474.1,6.2,4.55,0,3),('Sw',143.2,481.6,5.8,4.41,0,3),
        ('L',148.2,453.9,3.2,6.5),('L',144.2,455.2,3.04,6.3)])
sn.path(2.8,118.8,465,124.1,465.4,124.8,447.3,122.7,438,128.5,438.3)
sn.path(2.7,124.8,447.3,128.7,447)
sn.path(2.61,124.5,456.4,130.4,456.4)
sn.path(2.69,124.1,465.4,131.2,465)
sn.strip(90.5,458.8,102.4,475.4,4,8)
sn.strip(89.1,429.4,89.2,454.6,7,7.1)
sn.strip(72.2,417.5,95.1,414.8,5,8.21)
sn.trees([(131.9,425,4.1),(119.3,469.8,3.4),(93.7,471,11.4),(107.9,460.3,7.7)])
sn.b('Uwh',115.3,504.1,15.3,24.9,-7.6,3,'c15',height=4.32,rise=3.5,
       wall='#d0bd91',windows=[3,6,2,5],finish='plaster')
sn.b('Sb',171.7,521.3,8.6,5.37,-4,2)
sn.path(2.3,100.1,509.8,104.4,506.7,107.3,505.7,surf='g')
sn.area('yard',99.6,494.8,125.3,489.7,130.4,515.4,106,521.1,101,515)
sn.fence('wire',99.4,499.2,97.3,486.3,116.4,481,134.6,486,138.2,513.9,135.1,523.1,
         109.4,526.6,101.1,522.3,100.2,515.4)
sn.strip(91.4,520.3,122,522.7,6,6.4)
sn.strip(57.5,513.4,75.1,510.4,4,6.9)
sn.strip(125.3,483,129,509,4,5.4)
w=sn.b('Bvh',178,434.5,15.6,11.9,0,0,'p2А',height=3.72,trim='#e6e2da',wall='#dbb9a2')
sn.out([('Gb',161.64,441.1,6.3,8.42,0,0),('Sa',164.1,451.7,6.6,6.6,-1,3),
        ('L',185.3,455.1,2.7,6.34),('L',173.2,458.8,6.47,3.07)])
sn.lot(0,140,423.1,192.9,467.7,170.7,w,kind='metal',colour='#815240')
sn.patch('beds',[(146.4,434.1,6.8,17.3),(181.2,451.2,4.23,16.1)])
sn.yard('yard',169.2,444.4,8.51,8.1)
sn.strip(140.1,444,140.4,463.3,5,4.6)
sn.strip(174,466.5,191,461.6,4,4.52)
sn.b('Bvh',212.4,434.1,15.9,11.1,0,0,'p2',height=3.78,wall='#d3a580',
       windows=[4,2,3,1],trim='#f0e7d8')
sn.b('Gw',198,441.9,6.7,7.8,-1,0)
sn.b('Gx',205.6,444.4,7.03,5.68,-2,2)
sn.b('L',227.6,441.2,3,6.5)
sn.fence('metal',194.2,436.8,194,423.5,209,423.5,h=1.69,col='#794436')
sn.fence('metal',217.3,423.5,229.6,423.5,229.6,449.9,195,449.9,194.9,446,h=1.61,col='#794436')
sn.path(1.41,213.9,425.8,213.1,427.5,surf='p')
sn.patch('yard',[(204.1,435.2,5.64,7.94),(223.6,435.6,4.6,7.8)])
sn.trees([(194.4,428,4.1),(226.9,446.6,3.4),(216.2,443.8,3.8)])
w=sn.b('Cmh',281.4,430.6,17.3,10,.5,0,'p6',wall='#dfc9a5',height=3.58,
       windows=[4,2,3,2],trim='#fff1d7')
sn.out([('Ax',271.4,442.2,13.4,11.8,-.3,3),('Tw',267.9,454.1,5.51,5.3,-1,1),
        ('Sa',276.8,451.2,7.5,5.84,.1,2),('L',286.4,452.7,2.76,6.4),('L',291.4,452.4,2.69,6.3)])
sn.lot(0,263.1,420.8,294.1,458.7,271.4,w,kind='wood')
sn.patch('yard',[(283.4,441.7,7.6,8.1),(267.6,430.4,7,8.1)])
sn.patch('beds',[(282.6,453.4,3.11,6.9)])
sn.strip(287.7,438.6,293,440.8,3,4.56)
sn.area('clear',135,415,310,415,332,492,294,526,138,517)
sn.patch('soil',[(181.9,472,19.5,8.8),(206,474.3,51,15.1),(251.2,466.2,11.7,28.9),(302.3,489.1,30,16.5)])
sn.area('grass',233,425,255.6,421,255.1,448.7,236.5,456.3)
sn.fence('wire',140,467.2,141,494.9,179.4,499.9,181.9,467.1)
sn.strip(148,482.2,174.4,481.3,6,3.5)
sn.strip(141,490.2,158.8,491.6,5,3.7)


# Last houses on Совхозная and the garages behind no. 10. The road
# heads between the garden and the drying yard towards the dairy complex.
w=sn.b('Cby',395.8,443.2,11.3,26.66,-2,1,'h10',height=3.48,wall='#d6d4c1',
       trim='#eee9dd',entries=[.23,.75],windows=[3,6,3,6])
sn.out([('Aw',388,460.5,9.4,6.4,-1.8,1),('Se',376.5,445.1,7.4,7.4,-1.3,0),
        ('Sw',397,464.3,5.34,5.9,-2,3),('L',375.3,454.1,5.3,2.7),
        ('L',374.4,436.6,7.23,2.71,1),('L',382.1,449.4,2.5,6.7,-3)])
sn.lot(1,360.5,429.4,408.6,468,437.3,w,kind='metal',colour='#446997')
sn.path(1.42,415.3,453.3,409.3,453.5,402.5,452.1,surf='g')
sn.patch('yard',[(399,427.3,12.3,4.61),(383.1,438.5,6.75,7.2)])
sn.patch('beds',[(372,444.8,3.12,15.42),(386.1,449.61,5.6,12)])
sn.strip(366.7,435.2,365.7,458.2,5,3.82)
sn.trees([(378.5,461.2,5.6),(370.5,431.8,4.3),(404.9,424.5,6.7),(408.5,448.8,3.78)])
w=sn.b('Hty',399.7,480.5,8.76,16.5,-2.3,1,'h12',wall='#91725d',trim='#c4dcd1',
       windows=[2,4,2,4],height=3)
sn.out([('Tf',395.1,495.2,7.4,6.13,0,0),('Sy',404.8,502.2,4.6,4.6,-1,1),
        ('L',388,486.1,5.89,2.62),('L',385.3,476.1,3,6),('Sz',357.4,472,6.16,3,-3,2)])
sn.b('Sf',383.6,496.1,7.9,4.53,-1,1,archive=2015)
sn.lot(1,379.2,470,409.3,506.5,484.8,w,kind='picket')
sn.patch('beds',[(391.4,481.7,4.69,14.3),(385.6,502,7.3,3.5)])
sn.yard('yard',402.6,491,6.68,4.5)
sn.strip(379.2,474.1,378.7,499,5,4.1)
w=sn.b('Cpy',402.8,533.4,10.3,26.3,-4,1,'h14',height=3.64,trim='#cabeb2',wall='#c3bab2',
       entries=[.28,.75],windows=[3,6,2,6])
sn.out([('Gx',405.9,516.5,10.7,5.64,-2,1),('Ax',390.5,522,10.49,5.4,-2,2),
        ('Sw',393.6,516.9,6.3,4.3,1,2),('Tw',392.3,551.6,12.56,6.12,-4,1),
        ('Se',396.5,558.7,5.6,6.4,-7,3),('L',392.2,544.1,2.73,6.4,-2),
        ('L',387.7,538.8,5.43,2.5,1),('L',393.2,535.5,2.61,6.76,-3)])
sn.lot(1,376.1,512,412.7,567.8,529.8,w,kind='metal',colour='#54616b')
sn.path(2.41,421.4,514.6,411.8,515.7)
sn.path(1.35,416.1,560.2,407.4,552.4,410.2,544.6,surf='p')
sn.patch('beds',[(382.9,533.2,5.7,12.8),(391.1,562.4,4.01,8.4)])
sn.patch('yard',[(395.2,530,3.4,8.11),(402.1,552.5,6.34,8.64)])
sn.strip(376,520,376.3,558,8,4.3)
sn.strip(381,567.1,410,564.7,6,5.5)
sn.trees([(412.6,543.5,4.5),(385.2,527.7,4.35),(394.4,512,3.8)])
sn.area('clear',342,427,410.5,424,418,554,383,582,342,568)
sn.patch('soil',[(355.9,487,31.2,23.2),(356,551.6,33.11,10,-3),(355.6,562,33,6.9,-4)])
sn.lamps(410.8,431.8,426.8,486.4,427.4,529.3,417.4,561.5,425.3,600,440.8,640.3)
# Трудовая, northern row of houses followed by the southern row. Gardens
# are deeper than the plots in the centre. The metal, slate and tile roofs
# on the additions are separate from the original light-coloured ridge.
w=sn.b('Cbx',441.8,446.5,18,9.34,-2,2,'t1',wall='#d9ddcf',trim='#eff0e7',
       windows=[3,1,5,2],height=3.28)
sn.out([('Ts',435.8,432.4,8.7,6.5,-1,3),('Sw',427.4,439,6.5,4.7,1,3),
        ('Gz',429.3,430.7,4.18,6.72,1,3),('L',452.9,433.3,5.5,2.74),('L',424.26,427.3,2.3,5.3),
        ('Gz',446.6,435.1,6.34,7.29,2,2)])
sn.lot(2,420.8,420.7,457.6,460.04,432.8,w,kind='wood')
sn.patch('yard',[(429.1,451.6,6.3,11.3),(437.8,438.6,9.76,4.2)])
sn.patch('beds',[(451.9,426.9,8.3,5.4),(441.8,454.2,8,3)])
sn.strip(425,446,425,457.3,3,6.4)
sn.trees([(440.7,422.7,8),(447.6,459.2,5.6),(453.7,441.1,4.9)])
w=sn.b('Crx',480.3,444.6,19.76,10.34,-.1,2,'t3',height=3.46,wall='#e2e0d0',trim='#efefe6',
       windows=[3,0,5,1],entries=[.26,.75])
sn.out([('Sv',464.6,453.9,7.8,5.8,0,3),('As',466.4,443.7,6.61,9.1,0,2),
        ('At',493.3,437.3,5.52,17.13,-.4,2),('Gx',499.43,445,5.49,7.54,-1,2),
        ('Gx',495.9,452.9,11,6.16,-.5,2),('L',505.1,427.1,2.77,6.3),
        ('L',502.3,435.68,5.94,2.55),('Sg',487.1,432.5,5,5.6,1,3)])
sn.lot(2,458.3,423,508.4,458.7,476.6,w,kind='picket',colour='#c3b796')
sn.path(2.84,495.1,461.5,495.7,456.4)
sn.patch('yard',[(482.3,454.03,9.9,7.81),(481.1,435,6.2,6.5)])
sn.patch('beds',[(466.5,428.5,8.9,8.3),(476.9,430.1,4.2,10.4)])
sn.strip(461,420.2,486.2,421.7,4,6.24)
sn.trees([(460.6,431.8,4.4),(465,437,5.3),(506.6,443,3.9),(509.7,453.7,3.76)])
w=sn.b('Csx',535.6,443.5,15.24,11.6,.6,2,'t5',wall='#cdc7ab',trim='#e0ebe5',height=3.38,
       windows=[3,0,4,1])
sn.out([('Ts',535.4,425.7,9.05,6.63,1,2),('Ge',526.73,437.9,2.16,12.4,-1,2),
        ('Sw',544.8,442.8,2.41,7.7,-1,2),('L',549.5,435.5,3,5.7),
        ('Gz',531.4,433.4,5.32,7.12,-2,3),('Sh',554.46,441,6.27,9.3,1,2)])
sn.lot(2,510.1,420.5,560.5,454.1,532.7,w,kind='wood')
sn.patch('beds',[(515.5,434.7,7.11,18.7),(541.7,430.4,3,7.2)])
sn.patch('yard',[(545.8,450.6,13.3,6.1),(520.5,447.1,8.13,5.1)])
sn.strip(527,425.6,525.4,430.2,3,6.3)
sn.strip(551.1,425.9,557.1,428.6,3,5.4)
sn.trees([(514.3,451.4,4.1),(539.7,415.3,6.7),(547.3,430.2,4.5)])
sn.b('Cpx',599,442.74,21.94,9.78,-.7,2,height=3.41,wall='#cdbda3',
     trim='#e5e4d5',windows=[4,1,5,1],roof='#85584a')
sn.out([('Sd',612.1,445.2,3.39,7.31,-1,2),('Ts',591.2,428,8.9,5.3,1,2),
        ('Sh',584.2,429.1,4.37,5.7,0,2),('Gd',622.13,443.5,3.9,9.1,0,0)])
sn.fence('picket',579.7,455,592.8,455,h=1.17,col='#ac9881')
sn.fence('picket',598.3,455.1,617.4,455.1,h=1.18,col='#ac9881')
sn.fence('wire',579.7,455,579.7,419.4,616.7,418.3,617.4,455.1)
sn.opening('picket',592.8,455,598.3,455.1,h=1.21,col='#ac9881')
sn.path(1.68,596,459.1,596.3,453.9,598.8,448.2)
sn.patch('yard',[(588.6,435,8.7,4.6),(616.8,449.2,6.6,6.1)])
sn.patch('beds',[(609.3,430.2,7.61,12.44),(597.8,426,3.1,8.5)])
sn.strip(565.1,427,577.1,439.6,5,5.8)
sn.strip(619,424.3,615.4,434.8,4,4.48)
w=sn.b('Cxh',642.3,445.4,21.2,10.7,.5,2,'t7',wall='#d8d6c9',
       trim='#e5ecea',windows=[5,1,5,1],height=3.45,entries=[.21,.74])
sn.out([('Ab',629,444.3,4.6,9.1,1,2),('Av',657.9,446.7,9.2,10.1,.9,2),
        ('Gs',653.7,437.1,7.8,6.1,.5,0),('L',627.6,433,6.4,2.7),
        ('L',638.4,432,5.3,2.6),('Tw',654.1,425.1,8.2,7.22,-1,3)])
sn.lot(2,620,420.4,663.3,453.3,638.8,w,kind='metal',colour='#4f6978')
sn.path(2.76,628.7,457.4,629.7,449.9)
sn.patch('yard',[(648.7,427.3,7.4,8.1),(627.8,444,4.4,7.6)])
sn.patch('beds',[(628.5,426.8,8.2,7.7),(640.2,425.7,3.3,9.3)])
sn.strip(618.7,420.6,654.6,418.5,8,4.37)
sn.trees([(641.1,436.1,5.6),(658.4,423.1,4.5),(636.8,434.4,4.7)])
w=sn.b('Hsxv',713.2,441.7,20.8,9.4,-1.1,2,'t9',height=3.07,trim='#dee8df',
       windows=[4,0,5,1],wall='#906d4d',gable='#a99071')
sn.out([('Gv',697.3,445,5.5,9.37,2,2),('Tw',720.6,425.7,12.8,6.91,-2,1),
        ('Ax',729.4,436.4,5,9.2,1,2),('Aw',737.4,443.5,6.1,8.7,-1,1),
        ('Ss',711.2,424.4,4.7,5,1,2),('Se',740.7,434.8,6.3,4.2,.5,3),
        ('L',729.2,448,2.7,4.9),('L',749,424.5,3.1,6.1),('Gx',751.4,442.4,6.1,5.6,1,2)])
sn.lot(2,692,418.9,758.2,451.1,702.3,w,kind='wood',colour='#907861')
sn.patch('yard',[(719,434,10.7,5.8),(707.7,434.1,8.3,5.3),(745.8,447.43,5.1,4.6)])
sn.patch('beds',[(703,428.9,6.2,13),(736.1,424.5,9.8,6.3)])
sn.strip(714.3,415.2,748,415.3,5,5.3)
sn.strip(764,425,765,448,4,5.1)
sn.trees([(757,437,7.1),(726.1,429.8,6.4),(691.1,442.8,4.2),(692.5,423.3,6.4)])
w=sn.b('Cbh',438.7,478.5,14.9,9.6,-1.4,0,'t2',wall='#e0bda2',trim='#ecede5',
       height=3.35,windows=[4,1,3,1])
sn.out([('Sy',434.9,488.5,6.65,4.98,0,3),('Tw',435.7,496.1,8.5,6.7,-1,3),
        ('L',441.9,501.4,4.97,3.1),('L',444.1,493.3,2.74,6.2)])
sn.lot(0,424.4,469.61,449.1,505.2,430,w,kind='picket')
sn.patch('yard',[(427.4,487.1,4.42,12.2),(444.1,487.1,8.1,4)])
sn.patch('beds',[(449.2,495.9,3.5,15),(436.8,510.6,6.1,9.4)])
sn.b('Brh',463.2,486.1,15,13.3,0,0,height=3.81,wall='#b88c6d',trim='#f1e8d4')
sn.path(2.39,458.6,463.5,460.1,473.2,463.2,478.9)
sn.area('yard',449.7,473.3,477,470,478,497.1,450,500.22)
sn.fence('wire',454.5,471,450,471,450.9,507,476.7,507,476.7,469,467.8,469)
sn.strip(423.8,473.2,425.2,500,5,7.2)
sn.trees([(427,486.7,5.6),(446,474.3,5.71),(451.5,469.1,6.7),(453.7,498.5,5.4)])
w=sn.b('Hax',490.1,476.3,16.4,9.04,-1,0,'t4',trim='#89c7c9',wall='#8e654c',
       windows=[5,1,3,1],height=3.13)
sn.out([('Tf',497.8,485.8,5.3,7.8,0,1),('Gw',504,482.3,6.48,6.2,.9,0),
        ('Ga',504.2,474.8,6.71,7,1,1),('L',509.7,489.4,2.9,6.21),('L',516,487.2,6.4,2.9)])
sn.lot(0,479.2,469.07,520,499.5,497.6,w,kind='wood')
sn.patch('yard',[(487.3,485.9,9.4,6.5),(511.9,478.2,6.8,9.4)])
sn.patch('beds',[(485.7,493.7,7.6,5.1),(511.9,494.3,8.3,3.72)])
sn.strip(479.7,480.4,478.4,497.7,5,4.1)
sn.trees([(503.5,467.8,4.34),(510,469.8,6.52),(517.3,473,6.42)])
w=sn.b('Ccx',535.2,479.5,22.7,10.9,.1,0,'t6',height=3.54,wall='#cbc9ac',
       trim='#f1ece3',windows=[6,2,4,1],entries=[.25,.75],roof='#2d83af')
sn.out([('Sv',545.2,490.3,4.9,9.3,-1,3),('Tw',551.1,496,6.19,6.4,0,2),
        ('Gz',522.8,478.9,2.01,8.1,-1,0),('Sw',521.67,497.8,4.54,5.93,0,3),
        ('Se',532.3,495.3,4.38,6.6,1,1),('L',531.7,488.4,5.86,2.9),
        ('L',537.7,498.3,3.2,6.1),('L',536.2,507.6,5.8,2.78)])
sn.lot(0,520.2,469.3,561.2,509,529.1,w,kind='picket',colour='#abc0a5')
sn.patch('beds',[(548.4,505.7,9.3,5.34),(525.7,487,4.23,6.7),(557.2,489.2,5.33,12.41)])
sn.patch('yard',[(533,490.1,14.3,5.6),(542.1,469.3,19,7.3)])
sn.strip(560.7,468,561.3,497.1,5,7.04)
sn.trees([(558.3,480,6.87),(552,480.4,5.3),(559.2,505,6.4),(531,501.4,3.8)])
sn.b('Sw',570.2,498.3,6,8.6,-3,0)
sn.b('Sw',574.9,500.9,3,8,-3,0)
sn.fence('wire',562,481,566,476,577.2,477.3,579.2,508.6,562.3,508)
sn.path(1.51,573.4,460.7,574.4,472.1,571.3,485,570.4,493.7)
sn.yard('yard',569.4,500.4,13.42,8.2)
w=sn.b('Cex',597.6,478.1,21.7,9.6,.6,0,'t8',height=3.53,trim='#e5e3d7',wall='#cab88d',
       windows=[5,1,4,1],entries=[.24,.73])
sn.out([('Gx',589.7,486.6,5.7,5.3,-1,3),('Tw',598.66,495.2,7.8,6.5,0,2),
        ('Se',607.9,495.31,6.1,9.1,0,3),('Ss',614.7,496.1,4.23,8.11,0,1),
        ('L',594.3,504.6,2.68,5.7),('L',601.85,503.5,3,6.1)])
sn.lot(0,581,468.1,619.2,513.9,585.3,w,kind='picket')
sn.patch('yard',[(599.1,486.4,9.1,6.2),(582.4,497.2,4.3,6.4)])
sn.patch('beds',[(609,505.6,5.6,7.42),(589.5,501.1,4.7,7.64)])
sn.strip(581.3,480,584.4,507,6,4.9)
sn.trees([(599.6,490,3.4),(611.5,476,4.7),(612.2,500.3,4.67)])
w=sn.b('Bvh2',633.4,477.2,12.2,11.74,1.1,0,'t10',wall='#c78e6e',height=5.83)
sn.b('Gv',636.3,488.4,4.2,9.9,1,1)
sn.b('St',629.4,495.5,10.7,4.38,0,2,archive=2015)
sn.lot(0,620.1,469.3,647.7,500.8,625.5,w,kind='metal',colour='#6c4f49')
sn.patch('yard',[(628.8,487.2,7.26,7.43)])
sn.patch('beds',[(642,495,8.32,4.11)])
w=sn.b('Brh2',658.8,474.88,10.39,11.04,0,0,'t10Б',id=1592831841,height=6.1,
       wall='#d9b69e',trim='#e7e4d8',roof='#7d4436')
sn.b('Gb',652.9,491,4.2,8.2,0,0)
sn.b('L',663.3,488.1,6.3,2.9)
sn.lot(0,649,465.4,668.3,524.9,652,w,kind='metal',colour='#7a4c41')
sn.patch('yard',[(657.1,484.2,12.4,4.99)])
sn.patch('beds',[(660.2,498.1,8.4,10.21)])
w=sn.b('Cvh',682,472.1,14.7,9.43,2,0,'t10А',height=3.63,wall='#dac19c',trim='#f6e8d5')
sn.out([('Gw',674.1,488.4,7.1,6.76,0,0),('L',690.1,495.2,3,7.1),('L',670.5,504.42,2.66,6.8)])
sn.lot(0,668.9,464.9,694,533.1,672.6,w,kind='metal',colour='#6b7581')
sn.patch('yard',[(682.9,484.7,8.3,9.5)])
sn.patch('beds',[(681.6,504.2,7.6,13.1)])
sn.b('Cex',713,471.9,15.1,8.28,2,0,height=3.29,windows=[4,1,3,1])
sn.fence('wire',705,464.1,698.4,464.1,698.8,525.4,719.9,525.6,720.7,464.8,715.1,464.5)
sn.path(1.38,711,456,711.5,462.1,712.7,467.2)
sn.patch('beds',[(709.2,493.3,11.4,16.1)])
sn.strip(698.1,486.3,699,508,5,5.3)
sn.strip(735,461.7,745,476.7,4,7.6)
sn.area('clear',422,452,759,437,744,522,648,540,586.4,562,425.1,573)
sn.area('grass',424,501,468,498,473,532,429,554)
sn.patch('soil',[(453.9,529.1,16.22,43.1),(490.3,554.1,19.8,14.11,23),
        (533.2,528.4,23.8,38),(606.33,530.1,24,33.64)])
sn.fence('wire',439.1,508.5,444,566.9,465.3,563,464.7,513.4)
sn.strip(616.5,547.2,642.7,540.3,6,7.34)
sn.strip(648.1,530,657.2,532.8,3,4.7)
sn.strip(417.2,510.3,422.1,549.6,6,8.1)
sn.trees([(695.6,496.8,7.2),(646.5,520,5.1),(564.3,565.8,4.77),(473.9,534.2,7.4),
          (518,587.1,5.3),(710.1,486.62,5.8),(507.47,550.2,5.8),(587.7,411.7,6.3)])
sn.lamps(442.2,467.9,477.8,467.1,520.4,465.4,561.9,455.1,607.2,451.2,642,449.7,
         682.3,451.3,725.9,449.1,767.4,450.1)


# Western end of Набережная. Two paved slipways and the entrance between
# them have been here at least since the 2007 summer photograph. The roofed
# floating platforms are part of the jetties; they do not level the river.
se.area('clear',-117,233,-95,208,-65,228,-59,247,-74,266)
se.b('Bih2',-88.1,239.8,12.8,17.6,31,1,height=6.18,wall='#d3baa3',trim='#ebefe9',rise=3.51)
se.out([('Ge',-67.7,246,7.7,4.3,31,3),('Gd',-65.4,241.7,7.7,4.55,31,3)])
se.yard('concrete',-114.3,229,10.8,8.4,31)
se.fence('wood',-87.3,255.7,-106.4,244.2,-90.8,217.2,-64.8,232.5,-60,238,-74.8,264.4,-83.5,258.4,h=1.75,col='#664f42')
se.opening('wood',-87.3,255.7,-83.5,258.4, h=1.75,col='#664f42')
se.path(3.55,-89.7,266.2,-85.4,257.2,-76,241.9,-69.1,235.8,surf='g')
se.strip(-88,219,-74,227,5,4.5,1,.5)
se.road(2.77,-76.1,277.2,-69.5,267.6,-66.7,260,-62.5,249.8,-60.6,246.9,surf='d')

se.area('clear',-61.6,281,-51,248,-13,273,29,291,67,300,89,315,105,321,
        111,359,97,389,53,369,-15,317)
se.fence('metal',-58,280,-46,249,-12,272,22,287,58,293,65,296,65,317,95,322,99,322,
         114,330,106,385,92,388,88,387,h=1.72,col='#4b514f')
se.fence('metal',84,385,52.6,369,h=1.72,col='#4b514f')
se.fence('metal',48,366.4,37.8,361,-61.8,282,-58,280,h=1.72,col='#4b514f')
se.opening('metal',84,385,88,387,h=1.82,col='#4b514f')
se.opening('metal',48,366.4,52.6,369,h=1.82,col='#4b514f')
se.b('Cgh2',47.4,326.2,16.3,16.9,9.5,1,'n1Д',wall='#c89a70',trim='#f6ecd1',height=6.25,rise=4.66)
se.b('Prt2',80.9,364,23.4,14.1,8.5,1,'n1Г',wall='#e3ce9c',height=6.17,rise=4.42)
se.out([('Gd',64.3,332,6.8,18.8,8.5,3),('Gt',59.2,358.8,7.2,13.5,8.5,3),
        ('Sw',-22.6,299.1,10.8,3.41,31,0),('Tg',-20.5,288.4,5.5,5.4,30,2),
        ('Gw',106.4,363.4,6.2,8.3,10,3),('Ge',109.8,345.7,6.8,11.2,10,3),
        ('Sw',107.8,355,5.1,3.18,10,3),('Se',96.9,324,6.7,5.8,9,1)])
se.path(3.85,50.9,372.9,50.4,367.7,56.4,341.4,59.7,318.3,63.2,298.8,surf='a')
se.path(3.88,87,390.7,86,386,95,372.5,100.9,337.3,104.4,325.5,110.1,319.7,surf='a')
se.path(3.31,63.2,298.8,38.6,293.3,21.8,289.8,-1.5,280.8,-27,264.3,-42,256,-49,257.4,
        -54.7,269.2,-55.5,278,-47.6,286,-24,304.7,4,327,29,344.7,53.9,362,surf='a')
se.path(2.56,38.6,293.3,34.8,311.9,31.3,332.6,29,344.7,surf='a')
se.path(1.38,36,318,16.7,312,10,310.3,surf='a')
se.path(1.07,-16,310.7,-13,302.9,-9.4,281.4,surf='a')
se.patch('concrete',[(15.2,313.8,9.4,8.5,14),(101.6,354,6.8,33,10),(106,327.2,10.5,10.9,10),
        (57.5,332,5.2,28.4,9),(59,306.4,6.5,16,9)])
se.patch('garden',[(-29,277,26,24,32),(9,302.7,17.4,14.8,8),(78.1,332.5,24.3,13,9)])
se.trees([(-14,292,5),(-13,280,5),(-28,279,3),(-40,268,4),(-36,283,5),(-3,304,4),
          (13.7,302.6,6),(34,301,4),(31.6,342.4,3.8),(35,333,3.4),(16.5,291.6,3.8)])
se.strip(-3.7,323.1,45.5,360,8,2.86,1,.45)
se.strip(72,327,91,329,7,3,1,.53)
se.strip(76.4,343.2,88.6,346.4,6,2.3,1,.27)
se.strip(69,314,95,313,7,9.8,0,2.7)
se.strip(-57.3,247.2,1,275.5,9,7.4,0,2)
se.strip(24,286,51,292,8,3.3,0,.46)

jetty(se,5.23,63.2,298.8,65.1,280.4,67.4,273.6)
jetty(se,1.53,65.1,280.4,50,277.6)
jetty(se,5.01,110.1,319.7,116.7,295.1,119.4,286.3,125.9,273)
jetty(se,1.43,119.4,286.3,104,282.9)
jetty(se,2.13,167.3,339.3,170.7,325,173.8,318.8)
jetty(se,1.17,236,357.8,243,348)
plan['pontoons']=[[se.at(x,z),w,d,a+se.angle,col]for x,z,w,d,a,col in [
        (50.8,274.1,5.4,7.4,11,'#7397a7'),(44.2,272.8,3.2,6.4,11,'#a8b8b9'),
        (104.6,282.4,5.38,8.7,14,'#e2ded5'),(111.9,285,5.42,9.57,14,'#a58e6d'),
        (161.1,315.8,5.6,6.2,-8,'#674b43')]]

n1a=se.b('Cx2t',124.4,391.1,17.3,12.8,9,2,'n1А',wall='#caa985',ridge=0)
n1b=se.b('Hdhv',152.4,382.2,10.68,10.87,5.5,1,'n1Ж',wall='#b27943')
n1v=se.b('Ozy',176.3,391.2,7.97,8.1,3,2,'n1Б')
se.out([('Sd',118,376.3,5.77,7.11,10,3),('Te',122.6,355.6,4.66,5.71,10,0),
        ('Ss',126.3,378.8,8.6,4.4,10,1),('Sd',147.1,397.7,7.8,6.64,4,1),
        ('Tf',147.7,354.1,5.8,7.7,4,1),('Sa',135.4,372,6.1,3.9,10,0),
        ('Lx',129.8,359,8.94,3.26,12,1),('Sf',186.5,392,6.26,11.1,5,2),
        ('Ss',179.6,383.3,9.11,4.63,6,3),('Sa',194.4,387.3,4.4,4.92,22,2)])
se.lot(2,111,337.1,139.7,400.4,121,n1a,kind='metal',colour='#725348')
se.lot(2,139.7,343.8,163.4,404.3,155.8,n1b,kind='wood')
se.lot(2,171,356,204,405.2,179,n1v,kind='picket')
se.patch('beds',[(123.9,350.5,17.8,5.8,8),(123.3,366.6,13.4,7.6,8),
        (181.8,365.4,16.8,14.2,6)])
se.patch('yard',[(150.1,391.6,21.3,18.4,4),(118.4,385.2,10.6,18.9,9),(181.4,394.6,18.4,12.9,6)])
se.path(3.16,166.2,411.9,165,384.1,165.2,357.6,167.3,339.3,surf='c')
se.strip(117.8,328.7,152.8,334.7,7,10)
se.strip(175.8,346.5,237,362.3,10,9.7,0,2.5)
se.strip(137.3,348.4,138.6,385,7,5.27)
se.trees([(173,371,5.7),(208,374,5),(220,371,11),(217,387,6),(205,395,4)])

n1v2=se.b('Cih2',258.5,385.89,14.67,11.8,-8,3,'n1В',height=5.93,wall='#e0d6be')
se.out([('Gd',244.2,391.3,5.83,11.76,-4,2),('Ss',268.03,387.7,3.11,5.9,-7,2)])
se.fence('metal',239.8,401,238.4,374.6,269,371.8,272.4,396.1,253.5,398.6,h=1.67,col='#747c7b')
se.opening('metal',249.2,399,253.5,398.6,h=1.67,col='#747c7b')
se.path(2.2,250.6,402.6,251.4,399,248.2,386.5,surf='c')
se.path(1.15,247.6,382,238.7,372.1,236,357.8,surf='p')
se.trees([(231.3,386,8),(234,373.3,6),(270.8,389.1,8),(284,375,10),(273.6,371,7)])


# Зелёная and the cross-street along the former field strips. Lots are
# much deeper than the short river frontage. The unfinished walls in the
# north-west corner of the field are present on two distinct passes.
n2b=se.b('Cpt2',33.65,401.35,14.58,11.36,8,0,'n2Б',wall='#c2cfc7',trim='#e9f5ef')
se.out([('Sc',45,401.5,6.7,11,8,2),('Gd',48.4,414.44,6.33,11.77,8,1),
        ('Gd',53.2,404.2,6.28,8.93,8,1),('Tr',53.4,392,6.35,5.66,9,3),
        ('Ss',9,405.13,4.11,4.56,10,0),('Lw',20.3,408.8,6.9,2.82,9,1)])
se.fence('metal',48,386.8,11,378,5,410,6.5,418.2,56,422.1,60.6,391,52.4,387.8,h=1.7,col='#486870')
se.opening('metal',48,386.8,52.4,387.8,h=1.7,col='#486870')
se.path(3,50.9,372.9,50.3,387.4,48.9,395.7,surf='c')
se.path(1.17,50.3,387.4,46,388.9,36.4,393,34.5,394.9,surf='p')
se.patch('beds',[(22.3,401.6,6.35,12.8,9),(32.3,411.9,15.68,5.47,8)])
se.b('Zw',15.6,448.9,10.48,14.8,8,3,height=1.72,wall='#b39470')
se.out([('Sa',4.5,448.9,5.97,4.82,9,1),('Ss',5.6,459,7.49,2.45,8,1)])
se.patch('soil',[(28.3,429.1,42.1,15.7,5),(24.9,490,55.8,15.3,6)])
se.path(2.06,-6,451.5,7.2,454.39,surf='d')
se.area('clear',6,384,51,393,84,401,115,415,124,493,142,519,159,530,156,678,
        67,685,-9,685,-12,668,1.9,414)
se.patch('soil',[(66.3,431,23.6,27.9,-7),(65.9,460.8,31.5,25.2,-6),
        (53.1,520.8,11.3,30.4,-11),(84.7,527.7,12,53.9,-10)])
n2a=se.b('Cpt2',89,422.3,14.6,13.3,8,0,'n2А',wall='#e4e5da',rise=3.83)
se.out([('Gg',110.6,426.8,8.34,13.42,8,0),('Gn',98.7,434.2,6.4,7.9,8,2),
        ('Sx',100.1,423.4,5,10.52,8,0),('Tt',89.1,448,5.83,5.9,-5,3)])
se.lot(0,77.5,411,121.2,441,106,n2a,kind='metal',colour='#4e676c')
se.strip(61.7,396.6,83.6,404.9,8,6.5,0,1.22)
se.fence('wood',48.3,449,50,477.6,82.8,474.6,77.5,441,h=1.4)
se.path(3.45,109,402.1,108.3,412.7,111,418.2,surf='g')
m1v=se.b('Cw2',109.33,470.43,11.24,28.11,-4,1,'m1В',wall='#dcdbca',height=5.7)
se.out([('Aw',96.1,462.64,12.58,9.5,-4,1),('Te',89.84,472.45,4.33,6.1,-4,2),
        ('Sw',119.32,489.1,5.2,5.3,-3,1),('Go',108.6,445.8,11.82,4.18,-5,1)])
se.lot(1,86.9,441,123.1,494.4,470,m1v,kind='metal',colour='#807064')
se.patch('yard',[(104.5,474.7,34.4,32,-4),(101.1,455.4,24,10,-4)])
m1b=se.b('Hdv',114.8,509.8,15.08,10.24,-4,1,'m1Б',wall='#9d7850')
se.out([('Af',103.25,510.5,7.59,7.78,-3,2),('Ss',100.2,501.6,6.7,6.48,-6,1),
        ('Gf',96.4,524.2,7.2,10.7,-7,1),('Sd',114.6,519,11.74,6.5,-6,1),
        ('Lx',94.7,542.1,3.17,10.6,-8,2),('Tx',112.4,538.5,3.7,5.7,3,3)])
se.lot(1,89.3,494.4,125,559,516.3,m1b,kind='wood',colour='#715945')
se.patch('beds',[(106.9,551,13.7,9.6,-7),(105.9,536.9,7.25,11.2,-7)])
se.patch('yard',[(112,526.3,17.6,7.5,0),(104.3,523.9,6.5,15,-4)])
m2a=se.b('Prx',140.1,548.4,26.68,9.63,-7,1,'m2А',wall='#cfb279',rise=2.94,windows=[7,1,7,2])
se.out([('Sr',154.95,547.3,2.38,4.28,-4,1),('Tt',134.76,559.5,6.56,5.58,-4,1),
        ('Lx',130.6,572,3.45,6.66,-4,0),('Sw',153.1,574.4,3.63,3.83,-7,0)])
se.lot(1,125,533.6,158.3,622.6,551.5,m2a,kind='picket',colour='#caac79')
se.fence('wire',125,533.6,130,523.2,161.7,527.2,158.3,533.6)
se.patch('beds',[(144.6,564,8.41,8.9,-4),(145,589.6,11.7,19.3,3)])
se.patch('soil',[(87.4,606.4,38.5,25.3,6),(65.6,611.7,14.1,19.8,6)])
se.strip(128,575.7,134.3,615.1,6,5.2,0,1.34)
se.strip(92.8,591.3,118,592.3,6,5.9,0,1.27)
se.strip(9.3,479,78.2,471.3,8,3.93,0,.89)

z5=se.b('Bvh2',5.47,517.78,9.69,20.79,2,3,'z5',height=5.18,wall='#be7859',trim='#dfcebf')
se.lot(3,-5,501.4,35.9,536.6,522.9,z5,kind='wood',open_back=True)
se.out([('Af',19.3,522.3,5.25,12.45,3,3),('Le',30,511.7,2.74,7.15,3,0)])
se.path(2.6,-12.3,533.2,21,531.8,25.9,533.9)
se.yard('beds',29.3,518.5,9.3,5.4,4)
z7=se.b('Cdh2',6.6,556,12.2,14.9,1.6,3,'z7',height=5.62,wall='#c8ab96',gable='#d6b99b')
se.out([('Gw',0,569,8.52,6.49,0,3),('Se',8.7,569.3,7.5,4.66,2,0),
        ('Tx',28.48,569,7.17,4.7,4,0),('Ss',20,547,7.7,4.63,1,2)])
se.lot(3,-4.9,542.6,35.7,573.6,555.7,z7,kind='metal',colour='#71504a')
se.yard('yard',19.4,561.8,11.7,14.5,2)
z9=se.b('Hdo',2.91,587.59,12.41,10.82,6,2,wall='#ae7857',trim='#d2e3ee')
se.out([('Sb',11.57,588.7,4.3,7.7,7,2),('Sw',4.8,595.87,11.95,3.12,7,3),
        ('Sa',16.7,588.5,4.12,6.37,7,2),('Ss',16.4,616.6,4.18,3.87,-4,3)])
se.path(2.9,-15.7,601.3,-4.3,601,11,599.8,15,596.3,surf='c')
se.trees([(7,618.7,6),(35,552.6,5.48),(41.2,581,7.2),(21.5,524.4,4.67)])
z13=se.b('Pv2h',4.9,639.7,13.77,15.25,3,2,'z13',height=5.92,wall='#e9d9b5')
se.out([('Sp',16.34,642.76,8.34,5.13,3,2),('Af',28.1,641.8,6.85,16.33,3,3),
        ('Sx',22.48,635,3.56,5.8,3,0),('Sa',25,625.5,4.73,5.3,5,2)])
se.lot(3,-9.9,621.8,32.4,659,651,z13,kind='wire',colour='#938576',drive=2.64)
se.yard('gravel',7,651.78,33.7,6.51,4)
z17=se.b('Bvh2',70.2,666.64,16.39,13.8,2,2,'z17',wall='#cb9871',height=6.11)
se.out([('Sv',67.6,656.56,9.81,5.3,3,0),('Tt',77.23,654.77,5.28,4.8,2,1)])
se.lot(2,60.5,626.6,85.9,677.8,81.9,z17,kind='wood',colour='#896b54')
se.patch('beds',[(68.1,640.6,8.6,9.85,2),(77,644,6.7,5.86,4)])
z19=se.b('Cr2',92.8,661.97,11.56,16.68,3,1,'z19',height=5.99,wall='#efddb6',trim='#ffecc1')
se.out([('Su',90.14,639.86,5,7.72,1,0),('Sv',90.1,647.06,5.43,6.13,3,1),
        ('Sw',89,633.1,5.6,4.6,0,1)])
se.lot(2,85.9,621,102.9,677.8,100.4,z19,kind='metal',colour='#9c5547')
s26=se.b('Cdh',136.65,633.64,13.3,13.23,3,1,'s26',wall='#b4c4be',trim='#dcdfcb')
se.out([('Gd',146.27,638,5.49,5.39,3,1),('Ss',131.37,657.3,5.7,5.1,1,3),
        ('Tx',133.06,667.78,6.89,7.5,3,3),('Lx',123.97,656.25,6.17,2.9,4,2)])
se.lot(1,105,622.6,155,671.9,644,s26,kind='metal',colour='#7c7972')
se.patch('soil',[(115.9,654.8,12.1,24.7,2),(125.1,642.8,5.3,8,3)])
se.patch('orchard',[(113.8,632.7,14.5,14.1,2),(145.4,658.7,15.1,20.1,3)])
for j in (110.1,115.8,143.9,151.1):
    z0=626 if j<137 else 649
    se.strip(j,z0,j,z0+10.71,3,3.73,0,.4)
se.trees([(128.2,650.3,5.3),(120.8,640.1,4.2),(151.2,624.9,6),(158.2,657,6),
          (43.3,665,7.65),(46.6,685.1,4.5),(12,646,7.2)])
se.lamps(-80.3,270.5,-38.7,299.7,22.3,347.3,79.9,383.3,121.2,401.5,169.5,405.7,
         220.9,402.5,274.6,395.2,-4.8,389.2,-10,443.6,-15.4,487.9,-18.4,535.7,
         -20,583.4,-21.9,632.5,1,687.3,62.4,685.8,115.1,683.5)


# Верхняя сторона Молодёжной. Garden plots were measured against the
# narrow lines of shrubs dividing the two backyards.
w=se.b('Bdx2',170.3,430.3,16.3,11.06,-2,0,'n1',wall='#bd9574',trim='#efe4d5',height=5.92)
se.lot(0,138.9,420.2,181,473.5,158,w,kind='metal',colour='#795243')
se.patch('soil',[(148.1,450.4,15.09,27.29,2),(178.6,459.3,11.5,23,4)])
se.out([('Gv',165.25,437.4,8.3,2.53,-3,1),('Sx',175.7,437.6,5.39,2.9,-4,0),
        ('L',165.8,450.8,3,6.91,18),('Ge',188.4,438.6,5.4,5.36,7,0)])
w=se.b('Cbx',202.72,431.74,25.65,9.7,2,0,wall='#c6c1a8',trim='#dfe9f5',entries=[.23,.78])
se.lot(0,181,421.4,219.6,450,189.4,w,kind='metal',colour='#365f98')
se.out([('L',195.3,443.23,4.7,7.5,11),('Si',205.2,442.4,7.1,5.25,3,3)])
se.strip(141.8,422,157,421.73,5,7.1,0,.9)
se.strip(183.8,473,190.3,452,6,5.4)
se.strip(211,445.7,254.5,445.1,6,7.77)
se.strip(218.8,423,236,434.9,5,5.57)
se.strip(281.7,406.2,299.5,445.9,7,5.67,0,2.2)
se.strip(242,429.1,249.2,452.4,7,7.26,0,1.34)
se.strip(203,456.4,218,442.7,5,4.97)
se.patch('garden',[(235.4,428,25.3,31.1,-7),(276.5,428.1,19.3,34.9,-7)])
se.strip(229,413.1,235.9,418.1,3,5.76)
w=se.b('Hmh',257.6,418.1,15.24,11.1,-3,0,wall='#816442',trim='#90bac4')
se.out([('Sw',270.4,421,7.5,5.72,-4,0),('Sd',271.7,415.81,6.8,3.84,-6,0),
        ('Sf',277.8,425.7,3.48,4.6,-3,3)])
se.lot(0,247.2,407.8,281,450.6,269.1,w,kind='wood')
se.strip(248,432,276,437.8,5,5.3)

w=se.b('Osyv',328.6,417.5,11.5,19.95,-3,1,'n2',trim='#97c6cc',windows=[3,4,3,3])
se.lot(0,297,403,341,456,337,w,kind='wood',colour='#9b865d')
se.out([('Ss',321,412,2.8,7.35,-3,3),('Sf',337.42,427,4.3,4.64,-5,0),
        ('L',330.4,430.3,6.5,2.17,-6),('Ta',335.1,446.7,4.42,7.12,-5,2),
        ('Sw',330.2,448,4.4,5.41,-6,0)])
se.patch('beds',[(313.8,422.9,11.3,15.1,-6),(329.4,437.8,6.68,9.2,-6)])
se.strip(299.1,410,302.6,447.8,9,6.4)
se.strip(303.9,453,325,452,5,5.3)
w=se.b('Cdho',359.6,407.9,17.8,12.5,-4,3,'n4',trim='#e4f0ed',wall='#c2b6a0')
se.out([('Gw',367.2,417.3,5.2,4.89,-4,1),('Sd',348,415.7,5.4,3.44,-1,0),
        ('Tb',348.96,424.4,4.3,6.87,-2,3),('Ss',354.2,419.1,4.98,5.61,-4,2),
        ('L',359.4,423.37,3,6,-3)])
se.lot(0,345.2,398.1,372.44,451,347.8,w,kind='picket',colour='#8da59a')
w=se.b('Bvh2',390.2,408.01,15.71,13.51,-5,0,'n4Б',wall='#cf9273',height=5.63)
se.out([('Gv',400.04,408.7,3.57,13.8,-5,0),('Tm',379.2,405.3,4.4,7.1,-3,0),
        ('Sx',379.8,414.2,4.83,6.96,-4,1),('L',376.6,421.3,7.8,2.81,-4)])
se.lot(0,372.44,397.5,402,449.6,383.3,w,kind='metal',colour='#845c4a')
se.patch('soil',[(378.3,438.1,36,20.7,-1),(363.57,455.8,8.12,14.2,-3)])
se.patch('yard',[(354.9,419.8,12.3,9.6,-3),(390,418.6,17.6,7.13,-2)])
w=se.b('Bxt',419.16,406.4,14.07,11.49,-5,0,'n4А',height=3.6,trim='#eff3ec',wall='#d5d1bc')
se.out([('Gx',430.64,404.2,4.87,10.15,-6,0),('Tx',431.9,415.28,6.45,9.2,-7,1),
        ('Ss',416.91,415.73,11.97,5.38,-5,3)])
se.lot(0,405.1,394.9,437.7,446.1,411.5,w,kind='picket',colour='#8bada8')
se.patch('beds',[(415.6,425,9.4,9.8,-3),(426,427,5.87,8.37,-3)])
se.strip(405.5,411.64,411.1,440,6,5.27)
se.strip(296,366.9,309.9,382.2,6,10.16,0,2.2)
se.strip(278.3,367.4,303,379,6,7.35,0,1.4)
se.strip(314,372.2,414,370,14,5.3,0,2.9)
se.trees([(277,388,7.2),(333.2,402,6.2),(347,439,5),(393,438.3,4.6),(367,460,4.4),
          (377.4,374,7.66),(417.4,365,9.7),(422,370,10.2)])
se.yard('sand',296.3,365.1,8,4,10)
se.path(1.3,283,399.4,282.9,386.3,288,374.3,294.1,365.5,surf='p')
se.path(3.75,437.8,385.7,436.7,377.2,434.67,366,434.2,360.1,surf='g')
se.area('gravel',430,370,429.3,358.6,436.4,356.6,441.6,371.7,441.4,383.5,435.2,382.1)
jetty(se,4.68,434.2,360.1,432.1,348.8,429.4,329.8)
jetty(se,1.61,429.4,329.8,427.8,318.7)
se.trees([(417.2,368,6.62),(423,364,4.5),(452,364,10.2),(464,371,9.6)])
se.lamps(328.9,390.7,381.6,385.1,431.1,382.7)

w=se.b('Csyv',162.4,495.1,10.39,26.9,-3,3,'m1А',wall='#bbc0a9',trim='#f0d8a5',
       windows=[3,7,3,6],height=3.54,entries=[.27,.71])
se.out([('Gf',146.1,486.35,7.37,8.38,3,3),('Sx',153.8,487.51,4.86,7.67,2,0),
        ('L',157.3,473.1,7.89,2.73,15),('Sx',175.5,481.3,5.6,5.74,4,2),
        ('Sv',173.04,487.6,6.1,4.42,1,2)])
se.lot(3,139,477.1,179.6,511.9,493.2,w,kind='wood')
se.patch('beds',[(150.21,500.7,9.57,12.4,1),(150.2,477.51,13.81,6.8,4)])
se.strip(146.4,466,181,475.6,6,4.6)
se.strip(162.6,513,189.9,510.8,6,7.65)
se.strip(185,480.9,187.5,507.08,6,6.33)
se.strip(201.7,456.4,192.5,500.9,9,5.48)
w=se.b('Cxt',217.6,501.58,16.5,9.78,-5,2,'m3',wall='#d7c8af',trim='#aed0d5')
se.out([('Gr',231.7,501.1,4.68,7.64,-4,2),('Ge',232.57,495.19,7.63,3.61,-5,1),
        ('Sw',237.2,502.1,3.27,7.8,-7,2),('L',204.2,487.2,6.87,2.64,-6),
        ('Tt',200.7,482,5.71,4.53,8,2)])
se.lot(2,197.7,455.6,240.9,508.4,228.6,w,kind='metal',colour='#8c918b')
se.patch('soil',[(221,471.9,24.7,19.47,2)])
se.patch('beds',[(204.7,496.5,7.6,8.53,4),(228.6,486,7.71,4.53,1)])
w=se.b('Ovy',254.4,495.7,7.64,9.41,-3,2,'m3А')
se.out([('Tf',285.1,461.5,5.36,5.31,3,1),('Ss',251.2,475.7,4.43,5.3,-3,1)])
se.lot(2,244.61,465.7,263.7,505.2,249.4,w,kind='wire')
se.patch('garden',[(276.7,490.9,20.2,24.6,-1)])
se.strip(265.6,458.9,270,478,5,8.34)
se.trees([(252,460,10.1),(264,452,8.3),(288.9,453.1,4.41),(284.4,478.6,6),(269.6,493,4.9)])
w=se.b('Cexv',316.1,487,17.43,9.38,-4,2,'m5',trim='#96c7d6',wall='#d4be92')
se.out([('Ss',298.9,496.1,5.64,5.48,-3,2),('Ss',306.3,495.63,4.83,5.62,-3,2),
        ('Sa',326.6,485.8,3.15,8.67,-3,2),('Sw',332.9,464.9,6.05,2.91,-5,0),
        ('L',324,464.6,6.43,2.46,-3),('L',335,471.7,2.31,6.41,-3),
        ('Gx',341.3,495.3,5.58,5.66,-3,2),('Sx',341,478.7,4.13,5.8,-3,2)])
se.lot(2,287.6,456.5,344.4,499.9,329.9,w,kind='wood')
se.patch('soil',[(302.69,469.3,24.13,12.65,-5),(328.4,471.5,9.3,8.13,-6)])
se.strip(294.1,498,306,488,4,6.85)
w=se.b('Bzx',372.81,486.43,18.14,10.5,-3.9,2,'m7',height=3.69,wall='#cabc9e',
       trim='#dfe4e5',windows=[4,1,5,1])
se.out([('Av',388.7,483.17,7.98,14.78,-4,1),('Af',359.81,482.4,6.86,16.5,-3,3),
        ('L',373.1,470.3,7.61,2.5,-2),('L',370,475.1,6.73,2.5,-3),
        ('Sf',388.3,466.5,4.84,5.73,2,2),('Sw',395,482.8,4.11,9.18,-4,2)])
se.lot(2,351.6,451,398.3,495.1,375.1,w,kind='picket')
se.patch('beds',[(360.9,464.78,8.34,10.24,1),(381,458,8.52,9.76,1)])
se.patch('yard',[(369,479.42,11.88,3.4,-2),(393.22,472.38,8.81,5.88,-3)])
w=se.b('Cgv',435.1,473.6,7.14,18.9,-3.7,1,'m9',trim='#aacade',wall='#d8c7a0')
se.lot(1,402.2,446.1,442.57,496,480,w,kind='wire')
se.patch('beds',[(405,472.8,6,24.7,-5),(414,474.29,7.81,27.4,-4)])
se.trees([(424.8,487.6,7),(421,490,7.2),(394.82,459,4),(441.07,485.02,8.68)])
se.lamps(125,423,125.7,467.2,140.2,519.2,188.6,516.7,234.4,511.3,286,506.2,335.8,503.1,386.4,499.04,
         444,495.9,437.31,421.34,441.1,459.1)


# Across the launch ramp one long, low house at 5А precedes a group of
# progressively shorter dual-entry dwellings. Each has a separate allotment.
w=se.b('Hvh',455.7,400.8,9.8,10.47,-5,3,'n5',wall='#a37956',trim='#dfd6bc')
se.out([('Am',465.1,407.3,7.36,6.6,-5,2),('Aw',464.95,398,6.37,6.82,-5,1),
        ('Ss',460.7,414.1,5.87,4.91,-5,1),('Tb',453.4,420.6,5.67,5.95,-6,1),
        ('L',474,429.37,2.5,7.3,-4),('L',469.14,430.6,3,6.1,-4),
        ('L',467.9,423.3,2.65,6.2,-4)])
se.lot(0,448.13,392.4,506.7,440.3,472.2,w,kind='metal',colour='#7e4c3e')
se.path(1.56,441.9,414.6,451.4,411.3,453.6,407.3,surf='p')
se.patch('soil',[(488.6,414.8,13.72,30.9,-1)])
se.patch('yard',[(456.1,409,7.6,4.2,3),(470.8,407.61,3.05,24.66,-5)])
se.strip(450.72,424,457.1,434,4,6.75)
se.strip(496.2,431.2,499.5,394.6,6,7)
se.strip(465.82,440,488.7,438.3,5,6.2)
se.strip(486,384,494.7,389.1,3,9.9)
w=se.b('Csx',539.09,394.48,28.85,10.05,-1.65,0,'n5А',id=1547558653,
       trim='#d2e0dc',gable='#d7caa8',wall='#c7b887',windows=[6,2,7,2],height=3.43,entries=[.25,.75])
se.out([('Sd',515.21,395.1,4.36,10.3,-2,1),('Av',551.2,404.1,7.59,7.43,-2,2),
        ('L',541.82,401.6,6.87,2.43,-2),('Sw',557.67,394.72,6.3,8.56,1,0)])
se.lot(0,511.7,386.8,559.3,444.9,522.5,w,kind='picket',colour='#8fb9b1')
se.path(1.44,546.3,379.1,546.21,387.92,surf='p')
se.path(2.27,559,408.2,550,411.7,550,409.6)
se.patch('soil',[(535.2,429.5,31.9,22.7,2)])
se.patch('beds',[(550.1,416.03,10.2,4.3,0)])
se.strip(542,412.9,518.7,414.7,7,4.45)
se.strip(499.9,441.7,515.3,444,4,7.3)
se.strip(510,413,509.1,467,8,7.84)
se.trees([(513.6,405,11),(529.1,406,8),(551.2,438,6.36),(562.2,409,5.6)])
w=se.b('Pex',583.7,392.5,21.9,9.98,-1.5,0,'n7',height=3.68,trim='#dbebec',gable='#decfa9',
       wall='#c4ba98',windows=[5,2,6,2])
se.out([('Gx',563.7,392.31,4.2,10.85,-2,0),('Sy',574.73,400.63,6.2,4.9,3,1),
        ('Gt',596.57,397.6,3.41,16.58,-2,0),('L',606.1,402.2,2.7,6.96,-6),
        ('L',601.52,389.01,3.4,6,-6)])
se.lot(0,560.3,385.3,609.62,437.2,569.5,w,kind='wood',colour='#8b7963')
se.patch('soil',[(585.8,423.74,45.3,15.9,-5)])
se.patch('yard',[(568,399,4.3,16.8,-2),(591.63,403,5.88,8.9,-2)])
se.patch('beds',[(578.3,406,12.7,5,-1)])
w=se.b('Bvh',619.8,392.1,11.02,12.16,-4,3,'n8А',wall='#c28868',trim='#efeeea')
se.out([('Gw',610.85,392.1,4.64,10.87,-2,0),('Sd',628.07,391.86,4.62,8.49,-2,0),
        ('Se',610.83,402.52,5.24,7.9,-2,2),('Tf',624.45,403.1,5.21,4.29,0,1)])
se.lot(0,608.1,382.36,630.7,434.6,618.2,w,kind='metal',colour='#693d38')
w=se.b('Pdxv',643.1,391.16,14.17,11.05,-2,0,'n8',wall='#d4c8b2',trim='#cbe1d3')
se.out([('Gw',632.8,402.35,4.24,6.96,-3,2),('Sb',651.9,392,3,10.42,0,1),
        ('Sm',651,411.3,6.2,4.4,-2,2),('L',637,410.55,2.41,5.94,0)])
se.lot(0,630.7,382.7,654.3,433.5,633.4,w,kind='wood')
se.patch('soil',[(635.46,421.9,30.1,19.2,-3)])
se.patch('beds',[(644.5,404.8,6.91,4.46,3)])
se.strip(614.5,430.8,651.1,430.99,7,4.56)
se.strip(639.5,398.72,652,401.31,3,4.39)
w=se.b('Hfx',675.2,389.44,23.24,9.42,-2,0,'n9',wall='#8b6848',trim='#d7d4b5',
       height=3.31,windows=[6,2,6,1])
se.out([('Gd',692.33,386.54,5.47,6.01,-4,1),('Sd',686,398.99,3.82,7.16,0,2),
        ('Af',671.43,401.82,5.99,8.3,1,3),('Ty',667.13,416,5.6,5.84,1,3),
        ('L',679.77,400.48,3.1,7.96,-2)])
se.lot(0,660.95,380.8,700.7,431.7,690.92,w,kind='wood')
se.patch('soil',[(690.76,414.11,25.75,15.03,-1)])
se.strip(673,428.3,686.3,427.9,5,4.39)
se.strip(661.23,397,663.62,419.54,5,6.76)
se.strip(701,384.5,703.18,394.2,4,8.23)
w=se.b('Brh2',723.7,390.4,15.17,11.76,-3,0,'n10А',height=5.9,trim='#f9ead4',wall='#d5a78f')
se.out([('Gm',716.7,399.51,5.6,5.65,-2,3),('L',727.6,401.94,3,6.44,-1),
        ('L',721.14,402.03,2.39,5.82,2),('Tc',735.62,390.72,5.72,4.1,-1,2)])
se.lot(0,707.43,380.55,738.77,429.1,713.62,w,kind='metal',colour='#85443a')
se.patch('soil',[(731.4,414.33,50.2,14.4,-.6)])
w=se.b('Bdh',746.15,391.7,11.37,13.5,-5,0,'n10',wall='#d2c3a7',trim='#f4ece7',
       height=3.6)
se.out([('Sa',755.62,398.26,5.84,5.69,1,2),('Sx',742.8,402.66,5.3,6.17,1,2)])
se.lot(0,738.77,377.9,759.3,429.6,755.3,w,kind='picket')
se.strip(753.23,385,780.23,378.6,5,10.2)
se.strip(767.7,383,768.2,424.59,9,10.19,0,2.4)
se.strip(707.04,427.87,769.8,425.45,9,6.32)
se.strip(460.1,366,563.1,361,17,5.61,0,1.92)
se.strip(566.7,360,688,350.7,18,7.91,0,2.5)
se.strip(690.2,354,791,340.4,17,10.81,0,3.92)
se.strip(729,355.3,785,352,9,8.74,0,2.52)
se.trees([(778.2,372.3,10.5),(738,362,6.61),(612.81,359,8.9),(572.8,370,7.36)])
se.path(1.13,639,375.1,638.1,367.3,643.9,363.9,645.4,356.2,surf='p')
se.b('St',642.11,367.7,3.67,2.8,-4,3)
jetty(se,1.22,645.4,356.2,648,344.5,648.6,337.67)
se.lamps(485,378.4,533.8,375.7,589.9,373.12,643.1,369.8,694.4,367.5,745.8,366.7,780.7,365)

w=se.b('Cdx',480.36,483.13,25.6,10.31,-2,2,'m11',wall='#c6b792',
       trim='#bbbfa3',windows=[6,2,7,2],height=3.41,entries=[.24,.76])
se.out([('Av',474.3,473.6,6.51,7,-3,3),('Gd',497.5,475.65,6.35,15.33,-4,0),
        ('Se',461.7,469.14,5.13,5.61,-3,3),('Sv',465.11,480.5,3.75,7.43,-2,3),
        ('L',459.4,450.32,7.32,3.22,-3),('L',468.8,462.9,6.03,2.99,-4)])
se.lot(2,453.91,440.5,502,491.17,497.23,w,kind='wood')
se.path(1.31,473.6,499.4,474.4,490.1,surf='p')
se.patch('soil',[(464.6,450.3,12.5,14.67,0),(497.5,452.31,13.1,20.3,1),(482.61,461.8,6,17.2,-2)])
se.patch('beds',[(462.7,461.9,6.1,7.3,-2)])
se.strip(483,449,486,476,5,5.91)
se.strip(453.1,432.4,455.7,470.3,7,4.88)
se.trees([(459.7,485,8.73),(454.8,486.64,9.63),(495.71,466,5.68)])
w=se.b('Hfx',532.75,473.04,15.38,8.39,-7.7,2,'m13',id=1459495643,
       trim='#dcd7bb',wall='#916d47',windows=[3,1,4,1])
se.out([('Gw',514.3,478.54,5.68,6.28,-2,3),('Sd',520.2,478.9,4.87,10,-3,0),
        ('At',545.2,462.1,6.54,21,-2,3),('Sy',545.66,476.18,6.39,6.3,-3,3),
        ('Tb',553.58,474.32,4.31,5.67,3,2),('Ss',552.4,468.4,4,5.33,0,2),
        ('L',551.2,452.8,3.16,6,-3),('L',537.27,452.32,7.19,2.96,-3),
        ('L',539.3,463,3,6.76,-3)])
se.lot(2,511.4,444.4,557.25,489.52,551.95,w,kind='wood')
se.patch('beds',[(528.4,449.3,10.1,6.44,-3),(526.1,463.2,7.2,8.1,2)])
se.patch('yard',[(532.2,483,13.9,6.89,-5)])
se.strip(514.8,450.78,515.9,471,4,6.53)
se.path(1.27,532.64,496.51,531.8,480.19,surf='p')
w=se.b('Cmx',580.49,469.94,17.64,9.64,-4,2,'m15',wall='#d2baa3',trim='#e1dbb7')
se.out([('Av',569.01,465.25,4.03,13.43,-3,1),('Gd',591.3,464.1,4.15,9.4,-2,1),
        ('Sx',597.09,456.39,4.05,6.77,-3,2),('Sb',591.67,455.3,4.07,7.12,-4,0),
        ('L',580.12,448.8,6.11,3.27,-2),('L',576,458.8,2.93,6.8,1)])
se.lot(2,561.5,438.78,600,485.6,589.9,w,kind='metal',colour='#7c5e55')
se.patch('beds',[(572.3,449.2,7.34,11.4,-3),(584.1,459.12,7.76,7.94,-3)])
se.patch('soil',[(601.9,446.17,8.93,14.71,-7)])
se.trees([(588.3,476.51,5.67),(565.1,476.01,4.6),(605.12,456.8,5.61),(610.6,463,7.3)])
se.strip(607,437.2,621.4,479,7,6.27,0,2.6)
w=se.b('Bdh',647,471.85,13.41,12.63,-3,2,'m17',height=3.75,wall='#dac096',trim='#e1e4e3')
se.out([('St',636.4,472.75,5.22,9.61,-4,1),('Sf',638.8,462.03,6.24,5.86,5,3),
        ('Tv',651.03,455.3,5.81,6.4,3,1),('L',630.39,439.1,2.86,6.57,0),
        ('L',638.6,442.8,7.1,2.53,-1)])
se.lot(2,623.1,432.81,654.9,481.54,642.7,w,kind='metal',colour='#4c6767')
se.patch('beds',[(644,443.4,7.61,9.61,-2),(636.2,452.6,11.21,8.4,-3)])
se.trees([(631.3,462,5.8),(646,453.3,4.5),(650.5,438.62,7.09)])
w=se.b('Brt',681.32,469.82,13.71,10.42,-3,2,'m19',wall='#deaf8d',trim='#efe9dc',
       height=3.77)
se.out([('Ar',693.4,453.1,5.33,6.7,0,2),('Sf',667.9,469.7,6.3,5.03,4,2),
        ('Td',676.4,453.6,6.08,6,-2,2),('Se',684.9,446.79,6.23,7,0,3),
        ('L',684.3,456,2.84,6.84,-3)])
se.lot(2,661.5,432.39,697.1,479.97,690.38,w,kind='metal',colour='#97452e')
se.patch('beds',[(672.5,442.42,13.3,9.73,-3)])
se.strip(690.8,437.8,694.1,447.5,3,5.23)
se.trees([(666.7,449.72,6.1),(695.9,463.9,5.7),(667,476.7,5.2)])
w=se.b('Cth',707.1,467.2,13.6,11.4,-6,2,wall='#d0c595',trim='#cae0df',height=3.63)
se.out([('Ge',714.13,454.1,3.93,6.62,-1,1),('Se',719.48,467,6.29,4.68,-1,2)])
se.lot(2,698.83,432.33,725.7,480.2,714.4,w,kind='metal',colour='#567078')
se.patch('soil',[(722.46,443.15,8.56,15.8,-2)])
se.strip(702.7,447.8,709,457,3,6.5)
se.path(2.93,717.39,484.1,717.02,477.91,720.17,470.73,surf='g')
w=se.b('Cxy',752.53,463.37,8.33,16.37,-3,2,'m23',wall='#b6cccd',trim='#d6e7ed')
se.out([('Sa',741.91,461.8,7.31,6.13,0,1),('Sx',734,460,4.32,5.58,0,1),
        ('Sd',744.26,448.25,5.24,7.18,0,3),('Gf',733.7,470.4,4.67,8.54,-1,2),
        ('L',733.9,438.5,2.76,7.71,1)])
se.lot(2,729.5,428.96,758.7,478,740.16,w,kind='wood')
se.patch('beds',[(754,439.1,7.26,12.38,1),(739.8,440.41,6.2,7.1,0)])
se.trees([(760.11,473.62,4.5),(742,437,4.67),(727,460,5.39),(735.8,446.67,4.32),
          (774.8,440.2,7.61),(769.6,465.6,5.87)])
se.b('L',778.84,461.5,3.1,6.2,3)
se.fence('wire',759.44,432.03,781,431.2,783.45,473.36,769,473.34)
se.strip(774.37,438.62,776.12,449.3,3,5.45,0,.4)
se.lamps(485.3,494.2,534.1,491.3,581.8,488.54,635.77,484.22,654.07,483.43,692.7,481.21,
         744,478.4,780.1,477.15)


# Outbuildings visible in July 2007: two adjoining roofs in the open rear
# yard behind 13, and a small lean-to shown before the new red roof at 10А.
se.out([('Af',532.6,459.2,6.31,9.87,-3,2),('Gs',525.9,459.43,5.6,9,-3,0),
        ('Sv',609.5,410.2,6.84,4.65,-3,0),('Se',731.8,402.6,4.13,5.3,0,2)],archive=2015)


# Lower side of Молодёжная, from the corner with Школьная eastwards.
w=se.b('Bvh2',196.56,546.27,14.7,12.7,-2.3,0,'m2Б',wall='#bd8862',
       height=5.84,trim='#efead9',windows=[3,2,3,2])
se.out([('Tm',190.2,557.8,7.2,6.1,-2,2),('Sw',198.8,528.4,6.88,3.63,3,2),
        ('Sd',210.1,531.51,5.7,7.16,1,3),('L',213.3,561.24,3.25,8.1,-2)])
se.lot(0,184.1,525.7,215.91,590.2,191.73,w,kind='metal',colour='#735043')
se.patch('soil',[(207.7,570.18,12.6,28.1,-2)])
se.strip(190.43,563,189.6,581.7,4,5.17)
se.trees([(189,535,4.53),(185.2,533.1,6),(209,522.5,4.6),(218.3,573,4.51)])
w=se.b('Brx',221.31,532.17,11.4,10.6,-3,0,'m2',wall='#c2a779',trim='#e3e8ec',height=3.53)
se.out([('Sb',219.6,541.8,8.58,7.65,-2,2),('Gx',233.1,534.2,11,8.17,-1,0),
        ('Av',243.7,533.41,9.34,8.55,-2,0),('Se',234.49,528,8.95,3.11,-1,0),
        ('Tf',243.5,548.83,6.8,7.2,-3,3),('L',236.37,562.4,6.12,2.4,-3)])
se.lot(0,215.91,525.2,249.44,565.9,227.8,w,kind='picket',colour='#a69978')
se.patch('beds',[(235.13,545.76,7.47,9.03,-2),(231,560.16,8,5.4,-3)])
se.patch('yard',[(228.21,540,6.1,10.21,1),(245.82,541.7,6.71,5.8,1)])
w=se.b('Cext',277.1,533.41,17.21,9.37,-3.3,0,'m4',trim='#d8e5e2',wall='#cebc9e')
se.out([('Se',253,531.32,6.64,8.57,2,2),('Gw',264.1,535.2,6.4,4.82,-4,2),
        ('Sy',272.3,525,8.6,4.78,0,0),('Ta',276.39,545.19,7.33,12.2,-3,3),
        ('St',264.2,546.98,4.63,5.3,-5,1),('L',258.46,527.7,2.53,6.76,2),
        ('L',287.6,532.9,2.73,9.2,1)])
se.lot(0,249.44,521.9,294.9,559.2,264,w,kind='wood')
se.patch('soil',[(257.73,581.9,14.43,41.1,-3),(276,580.4,12.1,39.5,-5)])
se.patch('garden',[(235.43,584.61,14.6,39.01,-3)])
se.fence('wire',226,565.9,228.54,612,267,610.1,282,605.3,290,604,295.3,559.3)
se.strip(267.2,567.9,268.7,595.6,6,4.73)
se.strip(285.2,542.2,301,547.53,5,6.37)
se.strip(291.9,524.7,295.9,542.9,4,4.56)
se.strip(300.82,551,332.2,553.01,6,5.31)
w=se.b('Cth',328.1,521.8,15.37,10.3,-3,0,'m6',height=3.59,trim='#e3eeef',wall='#cfc7b1')
se.out([('Gt',302,527.2,6.4,9.1,-3,0),('Sw',304.2,541.1,5.54,7.6,-3,3),
        ('Sf',312.47,533.41,5.6,7.32,-3,1),('Sm',332.19,540.6,4.3,4.42,3,0),
        ('L',324.11,536,6.45,2.46,1)])
se.lot(0,298,516,337.21,556.8,315,w,kind='wire')
se.patch('beds',[(319.71,545.36,15.36,10.47,-.4)])
w=se.b('Cfx',359.6,525.43,21.41,10.27,-2,0,'m8',
       trim='#9db9c9',wall='#d2c4a7',windows=[6,2,5,2],height=3.36)
se.out([('Av',374.9,526.92,7.18,9.87,-1.41,0),('Gs',346.7,523.83,3.29,7.52,0,0),
        ('Su',354.81,543.7,6.6,5.23,0,2),('Ss',370.31,543.48,6.93,7.53,4,0),
        ('L',362.2,538.2,3.04,6.43,1)])
se.lot(0,337.21,515.6,381,556.8,345,w,kind='wood')
se.patch('beds',[(348.3,545.3,9.7,10.6,0),(363.92,547.4,6.34,9.07,1)])
se.yard('soil',357,569.5,4.27,16.78,-2)
se.strip(341,557.9,351,558.6,3,3.8)
w=se.b('Ptxy',402.6,523.06,23.99,10.3,-2,0,'m10',wall='#ded0b6',trim='#ebe3ce',
       ridge=0,windows=[7,1,7,1],height=3.62)
se.out([('Gz',388.43,522.4,3.74,8.31,-3,1),('Af',417.61,523.3,4.95,11.53,-1,0),
        ('Tf',394.7,545.76,6.47,5.37,-4,0),('Se',390.1,539.31,6.37,6.4,-3,2),
        ('Ss',421.66,552.39,7.48,7.71,-4,2),('L',395.13,531.73,6.28,2.44,-3)])
se.lot(0,381,513.4,425,559.14,385.2,w,kind='picket',colour='#8ca9a8')
se.patch('beds',[(403.87,544.48,10.22,10.32,-7),(413.77,541.4,9.2,12.73,-2)])
se.patch('soil',[(392.2,570.2,17.12,18.71,-3.72)])
se.strip(380,543.12,399.3,553.17,5,6.27)
se.strip(372.6,560.16,387.91,565.3,4,4.47)
se.fence('wire',381,556.8,416.97,560.1,415.86,593,430.14,593.1,428.7,560)
se.strip(299.8,598.5,371.9,593.8,10,4.98,0,1.84)
se.area('clear',242.34,560.13,408.4,557,427.8,597.54,437.16,603.34,433.38,634.3,239.54,640.68)
se.path(1.15,290.31,540.6,295,561,298.7,588.3,310,593,321.5,593.1,365.1,590.9,381.44,588.83,surf='p')

# Школьная. The large two-family units are generally on the northern
# side. Separate gable ends shelter the sheds on the side yards.
w=se.b('Bvh',195.94,603.16,14.3,13.03,-3,3,'s24А',height=3.71,wall='#ddb582')
se.out([('Sd',182.73,613.4,5,6.8,1,3),('Sw',191.3,595.1,5.9,2.73,-3,0),
        ('Tv',217.8,612.21,8.45,6.38,-4,3),('L',224.14,602.5,2.96,6.91,-4)])
se.lot(3,179.2,590.2,228.28,618.9,604.2,w,kind='metal',colour='#724943',drive=3)
se.patch('yard',[(184.19,603,7.12,6.24,0),(211.1,606.4,13.71,5.44,-4)])
se.strip(201.4,610.7,215.2,618.2,4,4.6)
se.strip(181,625.5,179.4,650.6,5,7.71)
w=se.b('Brh',204.57,648.84,13.42,12.4,-3.1,2,'s24Б',wall='#d2b29d',trim='#f7e9d4',height=3.41)
se.out([('Gr',208.6,660.86,5.28,9,-2,2),('Tt',220.73,645.1,7.41,5.61,0,3),
        ('L',199,640.67,6.19,2.39,-2)])
se.lot(2,178.5,621.34,213.67,676.3,201.9,w,kind='metal',colour='#9b4133')
se.patch('beds',[(199.3,632.63,12.01,9.6,-3),(183.7,638.8,8.19,10.49,-1)])
se.strip(190.9,645.1,195.9,674,7,8.25,0,1.37)
se.strip(183.67,656.6,184.49,671.84,4,7.92,0,1.42)
w=se.b('Hmx',225.7,660.53,17.18,8.52,-2,2,'s24',wall='#896247',trim='#ece3cd')
se.out([('Af',217.78,651.84,7.61,7.35,-3,1),('Su',222.6,652.4,1.83,4.61,-3,1),
        ('L',232.18,644.32,3.38,7.7,-1)])
se.lot(2,213.67,638.46,239.85,676.35,222.17,w,kind='wood')
se.patch('garden',[(221.77,628.41,20,16.64,1)])
se.strip(215.91,640.9,234.77,639.91,4,5.77)
se.strip(236.9,651.4,236.6,660.34,3,6.14)
se.path(2.34,250.3,682.4,250.8,677.6,251.3,657.6,surf='g')
w=se.b('Bfx',272.6,657.75,24.5,10.9,-1.8,2,'s22',height=3.48,trim='#d8dadc',wall='#cbbfa2',
       windows=[6,2,7,1],entries=[.23,.76])
se.out([('Ax',257.29,652.27,5.17,22.29,-2,2),('At',286.83,652,4,17.11,-2,2),
        ('Gs',247.11,653.83,5.63,6.94,-3,3),('Sf',244.7,649.11,6.28,2.12,-2,1),
        ('Sd',290.7,646.23,3.16,6.51,0,2),('L',243.5,642.88,6.11,2.54,-3),
        ('L',249.8,639.1,5.86,3,-3)])
se.lot(2,241.07,639.7,292.56,667.28,288.93,w,kind='picket',colour='#d9bc72')
se.path(1.4,300.4,681.9,299.12,674.9,288.91,667.52,surf='c')
se.patch('soil',[(262.98,622.8,23.13,22.77,-2),(292.47,620.77,11.7,18.71,-6)])
se.fence('wire',239.86,668.41,238.3,615.49,246.1,614.6,293,612,292.56,639.7)
se.trees([(259.9,675.04,6),(276.6,676.1,5),(282.46,674.62,4.73),(277.81,646.43,5.37),
         (290.09,612.6,4.2),(300.43,630.54,6),(299.14,646.4,4.4),(271.4,623.72,3.6)])
w=se.b('Cpx',344.6,656.84,26.8,10.2,-.9,2,'s20',height=3.54,trim='#e8dfc3',wall='#c3b58e',
       windows=[6,1,7,1],entries=[.25,.78])
se.out([('At',327.7,652.77,6.47,16.69,-1,2),('Se',332.8,644.82,3.6,5.76,-2,1),
        ('Gx',323.47,654.14,1.71,6.89,0,3),('Gt',319.6,646.2,5.89,8.22,-3,0),
        ('Ax',360.11,651.2,3.46,18.6,-2,2),('Sf',367.48,653.44,9.73,11.38,1,2),
        ('Gw',372.4,661.4,6.24,3.76,0,2),('Tb',314.62,658.36,5.3,6.91,-1,0),
        ('Ss',305.1,648.6,5.87,7.34,-2,0),('L',298.57,645,3.13,6.81,-2),
        ('L',366.61,644.23,3.17,6.97,-1),('L',374.31,645.74,7.12,2.41,-2)])
se.lot(2,294,638.64,381.3,664.92,331.44,w,kind='wire')
se.patch('soil',[(324.03,620,23.7,28.3,-1),(359.21,619.62,29.43,31.61,-2)])
se.patch('beds',[(379.24,655.33,4.01,14.7,0),(376.2,643.29,6.8,2.87,2)])
se.path(1.78,373,679.9,372.6,664.22,surf='c')
se.strip(309.67,641.12,313.61,659.16,4,5.58)
se.strip(331,637.33,347.1,636.67,5,5.62)
se.strip(346,669,349.23,676,3,4.31)
se.strip(382.18,639.1,383.38,656.06,4,4.6)
w=se.b('Crx',418.66,653.51,27.13,10.62,-1.9,2,'s18',height=3.59,wall='#dad0bc',trim='#f2ebe2',
       windows=[6,2,7,1],entries=[.26,.77])
se.out([('Te',400.6,654.1,6.2,6.4,1,3),('Sm',402.18,642.1,6.23,4.73,1,0),
        ('Sx',433.71,643.79,4.48,6.98,-3,2),('Sw',427.48,662.11,5.66,3.1,-3,2),
        ('L',392.32,655.93,2.39,6.46,-2),('L',391.63,642.61,2.73,6.63,-2),
        ('L',414.84,640.37,7.77,3.14,0),('L',423.05,643.17,3,6.85,-2)])
se.lot(2,384.81,637.02,437.35,665,423.21,w,kind='picket',colour='#a2c4b9')
se.patch('soil',[(421.8,618.63,13.85,24.42,-3)])
se.patch('beds',[(396.9,645.64,6.1,5.33,-4),(411.31,645.6,10.67,4.36,-3)])
se.fence('wire',430.71,637,430.73,608.79,454.07,607.2,454.68,649.61)
se.strip(399.04,625.23,376.89,627.97,4,4.26)
se.strip(408.2,639.21,431.83,637.87,4,6.5)
se.trees([(394.1,663.81,4.52),(394.5,671.41,6.26),(435,659.8,5.34),(442,657,7.2)])
se.lamps(173.9,555.07,173.8,601.87,172.17,649.1,195.1,679.56,253.53,678.67,
         298.34,677.76,335.1,676.81,385.67,675.63,428.3,673.1)


w=se.b('Cfx',292.6,704.2,17.22,8.61,-2,0,'s19',wall='#cab995',trim='#bfd5d5')
se.out([('Af',304.37,705.3,5.76,12.17,-3,2),('Ts',305,716.7,5.71,8.21,-3,0),
        ('Gx',290.6,722.4,5.91,3.24,-3,0),('L',297.28,722.1,4.72,2.54,-4)])
se.lot(0,272.67,694.28,311.4,728.7,295.7,w,kind='wood',open_back=True)
se.patch('beds',[(289.17,715.86,6.42,7.21,2),(297.7,714,5.2,10.5,1)])
se.fence('wire',268,728.7,327,733,331.5,718)
se.strip(246.15,691.1,283,693.49,8,9.4,0,1.13)
se.strip(249,726,276.11,701.3,7,12.05,0,2.11)
se.strip(279.3,735.2,307.1,766.59,7,13.2,0,2.3)
se.strip(298.61,775.11,438.42,783.5,22,12.9,1,3)
se.strip(310.22,789.31,451.39,787.22,18,9.2,0,3.6)
se.area('clear',275,694.74,302.94,690.7,422.4,684.44,446.77,687.18,445.51,778.1,
        390.23,778.2,322.5,776.9,308.47,763.2,282.8,732.6,271.2,730.6)
w=se.b('Bvx',348.11,704.14,23.57,10.43,-1.6,0,'s17',trim='#e8deca',wall='#bb9380',
       windows=[6,2,7,1],entries=[.23,.76],height=3.56)
se.out([('Gb',365.23,704.15,8,8.55,-1,0),('Ss',364.6,713.95,7.9,9.57,0,3),
        ('Af',336.61,713.91,5.41,7.8,-2,3),('Sx',327.52,711.8,4.92,5.79,-1,3),
        ('Tm',356.9,728.03,6.23,5.15,-3,3),('L',364.28,724.72,7.3,2.56,-2),
        ('L',363.33,732.77,7.1,2.7,-2),('L',355.5,714.86,2.55,7.54,0)])
se.lot(0,325.31,692.4,372.7,734.57,365.14,w,kind='picket',colour='#abb8a0')
se.path(1.1,342.8,680.3,343.3,696.5,surf='p')
se.path(2.4,365.66,679.7,366.23,697.95,surf='g')
se.patch('beds',[(346.72,716.04,9.51,9.71,-1),(340.37,726.61,15.18,3.31,2),
        (346.05,740.4,9.6,13.37,-7)])
se.patch('soil',[(363.36,754.13,20.83,34.85,2)])
se.strip(327.9,727,328.34,765.29,11,10.53,1,.73)
se.strip(378.15,739.57,378.56,771.92,8,9.43,1,.54)
se.strip(308.4,694,335.76,694.6,5,5.82)
se.strip(356.4,743.08,361,742.74,3,3.87,0,.43)
w=se.b('Bv2h',383.22,704.21,14.8,13.06,-1,1,'s15А',height=5.6,wall='#bc8f79')
se.out([('Ge',377.34,716.12,5.75,8.16,-1,1),('Sv',395.44,696.2,3.69,6.12,-2,0),
        ('Sw',391.48,718.83,4.44,4.67,-2,0)])
se.lot(0,373.01,691.9,396.33,735.84,392.3,w,kind='wood')
se.yard('beds',385.7,728.67,11.3,13.3,-2)
se.b('Aw',386.69,766.2,6.6,19.3,0,0,height=3.49)
se.path(1.99,388.5,679.1,389.68,685.3,391.83,693.45,392.28,701.24,394.38,711,396.95,722.5,396.3,739.4,
        393.21,749.4,389,755.67,surf='d')
w=se.b('Cfx',423.91,700.08,22.77,10.61,-1.74,0,'s15',trim='#e2e5dc',wall='#c3b49c',
        height=3.49,windows=[6,2,5,2])
se.out([('Am',407.13,702.03,9.84,8.15,-3,0),('Av',442.44,699.37,12.07,10.68,-2,0),
        ('Sv',406.9,693.91,6.7,5.43,-2,0),('Sw',417.8,713.7,4.48,6.18,-1,0),
        ('Ta',427.8,711.44,4.88,6.71,-3,2),('Ss',407.7,715.6,4.52,7.63,-1,2),
        ('Gw',445.92,711.9,4.87,7.29,1,1),('Sw',446.47,692.35,3.18,1.93,-2,1),
        ('L',420.77,724.1,6.22,2.52,-2),('L',441.2,718,6.81,2.71,-3)])
se.lot(0,399.51,689,448.89,721.56,439.41,w,kind='wood')
se.patch('beds',[(414.52,712.4,4.21,7.11,-2),(423.55,712,4.7,8.46,-2)])
se.strip(403,713,409.1,723.67,4,5.57)
se.strip(429.6,723.78,430.1,752.7,7,4.77)
w=se.b('Cco',441.55,726.24,8.84,10.74,-2,1,'s15Б',wall='#dbd9bd',trim='#dbe4e9',attic='window')
se.out([('Gw',442.6,735.33,8.41,6.47,1,1),('Sw',447.8,744.91,3.4,6.57,2,1),
        ('L',442.7,742.47,5.87,2.91,3),('L',447.3,751.9,3.18,6.47,2)])
se.fence('wood',432.4,720.02,449.2,720,449.2,724,449.2,724.53,h=1.43)
se.fence('wire',449.25,727.89,449.25,740.01,450.1,776.8,430.6,776.4,428.7,721.65)
se.path(1.43,451.9,725.44,448,726.01,446.9,726.19,surf='p')
se.patch('soil',[(439.07,759.14,10.26,35.1,-1),(413.3,737.82,21.98,20.61,0)])
se.trees([(438.8,746.6,4.72),(405,720.91,6.12),(415.65,743.3,3.53),(400,716.9,5.19)])


w=se.b('Cpx',451.2,521.21,20.1,9.4,-2,0,'m12',wall='#bdc8bf',trim='#dde9ec',
       windows=[5,1,6,2],height=3.52)
se.out([('Av',439.1,532.7,6.04,12,-2,2),('At',462.5,531.92,5.68,10.12,-2,3),
        ('Sw',437.3,514.7,5.2,6,-2,3),('Sy',468.8,513.12,6.71,8.76,-3,1),
        ('L',446.73,545.92,2.83,6.73,-1),('L',461,543.07,7.16,2.77,-3)])
se.lot(0,431.36,508.46,470.56,551,449.81,w,kind='wood')
se.patch('beds',[(451.78,534.94,14.6,13.78,-3)])
se.strip(457.2,552.1,472,547.1,4,5.9)
w=se.b('Hfx',498.6,518.94,15.32,8.72,-2.2,0,'m14',wall='#9b7653',trim='#d7dbca')
se.out([('Gd',509.2,517.9,4.57,9.23,-4,1),('Ss',499.5,534,5.32,5.69,-2,1),
        ('L',506.13,527.5,6.73,2.81,-2)])
se.lot(0,473,506.72,514.1,549.12,486.6,w,kind='picket')
se.patch('beds',[(483.6,527.9,8.74,12.51,3)])
se.strip(472.6,508.4,487.33,513.6,4,7.08)
se.strip(493.1,526.8,513.8,548.11,6,6.61)
se.strip(496.76,546.6,510.33,540.73,5,8.59)
w=se.b('Cpx',535.23,516.71,16.72,8.7,-2,0,'m16',trim='#c6dadc',wall='#ccbc9f')
se.out([('Ax',519.16,508.39,6.8,6.57,-4,0),('Sd',519,517,4.72,7.98,-1,3),
        ('Gd',545.28,514.51,3.13,8.06,-3,0),('Tf',549.64,531.77,4.72,7.11,-3,3),
        ('Ss',539.78,532.86,6.05,6.63,-3,2),('L',530.2,534.89,7.11,2.41,-1)])
se.lot(0,514.1,505.42,555.75,548.64,525,w,kind='wood')
se.patch('beds',[(541.61,526.7,7,3.95,-2),(525.71,525.42,5.5,5.66,-1)])
se.patch('soil',[(499.71,569.6,8.43,21.66,3),(528.4,560.2,13.42,23.3,3)])
se.b('Te',533.6,545.3,8.31,4.7,-2,3,archive=2015)
w=se.b('Cdx',578.2,515.48,27.92,9.47,-1.5,0,'m18',wall='#bbbaa4',trim='#e3e4dd',
       windows=[7,2,6,2],entries=[.24,.77],height=3.63)
se.out([('At',569.35,531.21,8.5,21.31,-1.2,3),('Gx',597.8,510.73,8.45,9.23,-3,0),
        ('As',601.36,524.2,6.4,13.77,-3,3),('Sw',558.1,548.65,6.67,5.21,-1,1),
        ('Sx',593.47,545.32,6.5,5.38,-2,3),('Sv',561.2,528.24,5.87,6.12,-4,3),
        ('Gx',564.65,505.29,5.16,8.76,-1,0),('L',580,546.24,3,6.59,-3),
        ('L',595.76,536.81,2.43,5.81,0)])
se.lot(0,562.8,500.84,606.79,550.85,589.7,w,kind='wire')
se.path(3.1,562.6,494.6,560,511,559.69,520,555.1,530.7,553.7,552.3,556.1,563.4,surf='d')
se.patch('beds',[(587.7,531.6,7.64,11.2,-3),(586.64,544.54,6.31,6.28,-3)])
se.patch('yard',[(552.3,544.6,4.22,23.6,-1),(543.1,556.7,16.84,15.3,1)])
se.patch('soil',[(598.37,563.42,25.24,18.75,-4),(623.75,558.6,14.49,25.23,-3)])
se.trees([(515.2,525.7,5.4),(521.1,536.8,4.6),(577.32,538.14,4.5),(574.39,548.9,5.02)])
w=se.b('Hsx',624.89,510.83,20.28,8.64,-1.8,0,'m20',id=1433418889,wall='#a6865f',
       trim='#b7d0db',windows=[5,1,5,1],height=3.32)
se.out([('Gd',609.72,516.93,3.59,7.21,-1,0),('Sx',624.1,531.65,5.47,4.93,-3,2),
        ('Gw',636.82,513.31,2.57,6.68,-2,0),('Gx',613,530,6.77,9.14,-3,0),
        ('Ss',634.83,530.07,5.71,7.1,-2,3),('L',619.77,535.07,5.7,2.32,18)])
se.lot(0,608,500.8,638.84,537.38,612.14,w,kind='picket')
se.patch('beds',[(627.12,522.85,8.89,5.86,-3)])
se.strip(609.4,508.4,612.8,496.67,3,7.2)
w=se.b('Cfx',665.84,507.99,22.22,8.81,-.9,0,'m22',trim='#d5e4dd',wall='#bca481',
       windows=[6,1,5,1],height=3.42)
se.out([('At',647.22,506.43,7.15,15.77,-3.5,1),('Sf',680.24,502.6,5.42,5.52,-2,0),
        ('Se',680.47,511.76,6.23,5.33,-3,1),('Sv',657.22,520.69,4.36,11.49,-4,1),
        ('L',670.25,523.76,2.99,7.63,-2)])
se.lot(0,640.1,495.3,683.8,533.9,658.2,w,kind='metal',colour='#705247')
se.patch('beds',[(661.4,519.71,4.63,11.47,-2),(676.77,523.59,5.75,8.5,-3)])
se.strip(673,530.6,683.61,533.2,4,6.3)
se.strip(646.32,550.3,650.4,574.6,5,6.68,1,.65)
se.strip(666.4,532.8,667.7,572,6,5.93,0,1.04)
se.fence('wire',645.34,535.6,648.1,576.8,655.73,576.68,653.02,537.1)
se.patch('soil',[(649.51,541.44,7.74,20.6,-3),(710.9,551,11.54,32,1)])
w=se.b('Cpx',708.16,506.68,14.94,8.15,-2,0,'m24',trim='#e6e5d7',wall='#d4c5ab')
se.out([('Se',698.21,508.68,3.91,9.5,-2,3),('Sd',720.52,508.19,5.39,6.5,0,3),
        ('Gw',719.6,521.09,7.89,5.36,-1,0),('Ta',706.9,522.87,7.15,5.35,-2,2),
        ('L',710.88,527.57,5.01,2.71,-1)])
se.lot(0,689.7,493.31,724.43,530.64,717.54,w,kind='wire')
se.patch('beds',[(712.4,515.54,8.1,5.03,-2)])
se.strip(689.1,512.71,690.4,528.65,4,6.39)
se.strip(700.23,499.7,714.01,499.61,4,6.97)
se.trees([(701.46,526,4),(704.21,493.58,7.6),(721.7,496.67,6.53),(695.73,492.53,7.5)])
w=se.b('Cex',744,506.5,16.5,8.13,-1.42,0,'m26',wall='#b4b8aa',trim='#dfdee0')
se.out([('Sv',752.6,517.07,9.41,4.42,-1,0),('Af',732.64,518.1,5.7,8.9,-3,0),
        ('Sx',745,520,4.8,5.4,-2,2)])
se.lot(0,733.13,494.01,755.26,529.72,742.33,w,kind='wire')
se.strip(738.3,575,782.37,577.71,5,4.44)
se.strip(745.74,580.61,743.67,617.62,6,7.71)
se.strip(774.67,516.6,782.92,600.3,10,7.39)
se.strip(781.01,598.3,781.82,640.4,5,5.49)
w=se.b('Bmh2',809.6,505.39,13.78,13.27,-3,1,'m28',height=5.87,wall='#cfaa83',trim='#e1e4df')
se.out([('Ge',819.82,518.07,5.21,13.82,-3,2),('Gx',825,504.3,5.77,9.24,-2,0),
        ('Tx',827.07,534.1,6,6.4,-4,0),('Sw',836,538.87,3.89,3.94,-3,0)])
se.lot(0,799,492.38,838.18,543.9,819.63,w,kind='metal',colour='#904135')
se.patch('yard',[(819.46,502.48,4.56,12.51,-4),(825.77,517.3,6.46,12.77,-3)])
se.patch('beds',[(812.68,530.42,4.31,6.76,-6)])
se.strip(803.8,531,811.31,541.51,3,5.38)
se.trees([(834.5,521.5,4.58),(798.14,496.37,7.27),(792.6,534.71,6.19),(764.17,498.53,6.77)])

# Field track across the strip of allotments and its north-west outlet.
se.path(2.17,556.1,563.4,552.1,572.9,545.49,576.4,514.3,583.2,494.92,593.6,
        461.1,598.2,420.1,599.7,surf='d')
se.path(2.02,545.49,576.4,576.1,578.74,602.4,576.05,626.4,574.66,
        656.32,578.94,713.43,577.19,741,574.6,757.37,571.8,778.3,573.38,surf='d')
se.patch('soil',[(455.3,615.54,32.41,26,-2),(565.3,603.03,19.8,43.41,-3),
        (582.8,597.1,15.62,31.5,-3),(606,596,18.1,29.62,-2),(623,594.71,14.2,28.13,-3),
        (703.7,593.58,34.8,30.29,0),(757.3,593.61,21.42,33.7,-3)])
se.strip(454.7,601.6,505.44,598.11,9,5.62,0,1.26)
se.strip(512,594,532.9,589.9,5,5.62)
se.strip(537.33,595.88,540.67,628.2,5,5.1)
se.fence('wire',451.7,673.1,451.1,623.7,450.1,607.47,453.1,607.1)
se.fence('wire',535.32,617.3,555.69,615.96,556.1,646.85)
se.fence('wire',738.33,578.66,743.1,642.35,778.74,640.52,777.49,575.4)


w=se.b('Hex',465.85,639.84,16.52,8.18,1.75,2,wall='#896d4e',trim='#d9e7e1')
se.out([('Gw',475.58,655.6,5.16,10.54,-2,2),('Se',469.61,653.42,4.75,16.75,1,2),
        ('Sx',462.83,657.7,4.5,3.28,-2,1),('L',469.36,633.6,7.62,2.69,0),
        ('L',487.63,632.68,2.92,6.8,0),('L',495.58,632.47,2.97,7.2,-4)])
se.lot(2,456,629.45,474.43,664.6,464.78,w,kind='wood')
se.strip(453.01,632.8,453.3,645.7,4,5.35)
se.strip(458.06,650.38,461,658.54,3,4.3)
w=se.b('Cvx',490.4,649.47,20.32,11.09,-1.7,2,'s16',wall='#c2ae87',trim='#d5ede8',
       windows=[5,1,6,1])
se.out([('Af',479.56,639.52,6.53,8.33,-2,0),('Af',504.1,644.02,6.5,20.48,-2,2),
        ('St',513.66,644.3,8.42,5.2,1,0),('St',514,651.6,8.73,6.33,1,2),
        ('St',514.7,657,8.77,3.28,0,2),('L',512.41,629.74,7.19,2.71,-2),
        ('L',513.27,636.17,2.56,7,0)])
se.lot(2,475.68,626.58,520.16,663.99,505.82,w,kind='wood')
se.path(3.35,481.36,674.7,480.73,666.59,479.1,657.99,surf='g')
se.path(3.41,506.16,673.15,505.89,665,505.38,655.28,surf='g')
se.patch('gravel',[(480.21,664.16,8.12,10.28,0),(503.66,659.61,5.87,8.32,0)])
se.patch('yard',[(491.41,639,12.56,5.36,1),(515.49,639.52,13.11,7.35,0)])
se.patch('soil',[(507.9,621.62,21.53,5.88,1)])
se.patch('beds',[(523.14,644.42,7.12,18.34,-2),(538.17,639.54,5.01,15.18,0)])
se.strip(529.7,635,530.3,653.39,4,4.17)
w=se.b('Cfx',553.61,644.79,21.84,9.61,-2,2,'s14',wall='#d0c2a7',trim='#bfdad8',height=3.47)
se.out([('Gp',539.97,635.88,8.56,5.61,0,0),('Ax',539.2,643.4,6.43,8.63,0,0),
        ('Gv',539.2,652.91,6.8,8.91,-1,2),('Sv',567.06,645.37,4.44,8.44,-2,2),
        ('L',552,629,2.72,7.19,-3),('L',567.29,637.38,2.37,5.74,-1)])
se.lot(2,536,620.31,570.1,658.41,544.87,w,kind='metal',colour='#466568')
se.path(3.1,540.38,673.11,541.6,660.62,540.1,657.6,surf='g')
se.patch('gravel',[(541.97,663.01,8,9.71,-2),(562.83,659.1,8.18,4.71,-3)])
se.patch('beds',[(544.94,629,6.38,6.73,-5)])
se.strip(547.32,615,546.3,630.28,4,5.37)
se.trees([(559.8,626.23,6.81),(565.7,652.61,5.99),(560,657,4.22),(529.74,657,4.21)])
w=se.b('Osyv',592.92,646.58,18.06,8.71,-2,2,'s12',ridge=0,trim='#98bdce',
       windows=[4,1,5,2])
se.out([('Ta',592.9,626.14,8.27,3.53,-2,0),('Gd',603.25,638.79,4,6.19,-2,0),
        ('Sv',605.91,626.82,6,5.74,-2,1),('Sw',609.26,650.83,5.9,4.44,-3,1),
        ('L',578.73,643.08,3.62,7.12,0),('L',602.17,632.43,2.45,5.38,-1),
        ('L',580.68,633.74,2.64,7.08,-1)])
se.lot(2,575,620,611.54,654.88,601.4,w,kind='wood',colour='#867058')
se.strip(574.52,636,576.61,649.59,4,5.13)
se.strip(596.61,620.34,598.17,639.13,5,7.62)
se.patch('beds',[(585.84,633.83,6.85,12.42,-3),(606.09,633.66,4.15,6.31,-3)])
w=se.b('Cmx',632.64,642.62,17.2,10.83,-3,2,'s10',trim='#ddecd9',wall='#c5c59f',
       windows=[4,1,5,1])
se.out([('Sv',618.6,638.27,6.66,4.24,-4,3),('Sd',618.03,627.5,7.2,4.78,-6,3),
        ('St',645.56,647.56,7.42,6.63,-5,3),('L',630.14,629.93,3.02,6.33,-2),
        ('L',623.61,627.35,2.81,5.75,-3)])
se.lot(2,614.79,622.4,650.35,653.72,631,w,kind='picket')
se.path(1.43,645,669.27,643.3,662.73,641.67,649.39,surf='d')
se.patch('beds',[(637.96,628.33,5.87,8.61,-3)])
se.trees([(637.62,615.3,8.5),(644.87,615.13,7.43),(616,630.16,6.5),
          (638.4,656.5,6.43),(648.36,650.54,4.38)])
w=se.b('Cxx',670.92,639.76,24.03,10.5,-3.53,2,'s8',height=3.63,trim='#bfcfd2',
       wall='#d4dad2',windows=[6,2,6,2],entries=[.23,.76])
se.out([('Gp',686.34,636.44,5.14,9.76,-2,3),('Sx',665.56,627.85,6.81,6.56,-4,0),
        ('Ss',657.61,624.36,6.19,5.23,-5,3),('L',674.96,620.29,6.87,3.11,-2),
        ('L',681.07,624.94,2.82,6.45,-4)])
se.lot(2,653.65,618.6,692.06,650.43,662.84,w,kind='metal',colour='#537481')
se.patch('beds',[(673.82,627.38,7.38,8.67,-3)])
se.path(2.64,690.43,665.13,691.41,650.85,690.6,641,surf='g')
se.strip(655,617.14,679.2,613.2,5,4.66)
se.strip(658.34,622.8,659.73,635,3,4.93)
w=se.b('Cex',708.23,636.78,13.8,10.46,-3.81,2,'s6',id=1502450842,
       wall='#cbb997',trim='#d4e1e1')
se.out([('St',696.7,634.36,7.13,7.23,-2,1),('Ss',705.1,628.14,7.42,5.32,-2,3),
        ('Tt',719,640.28,6.6,4.8,-2,3),('L',694.11,626.84,2.66,7.29,-4),
        ('L',701.41,619.86,2.8,6.11,-4)])
se.lot(2,692.74,615.39,723.63,648.37,702.8,w,kind='wire')
se.strip(698.72,612.81,713.7,612.44,3,4.34)
se.trees([(721.61,617.72,6.73),(702,647,4.24),(713.81,625.83,4.88),(697.82,625.43,4)])
w=se.b('Cfx',749.14,635.36,18.64,8.77,-3.8,2,'s4',wall='#bcab8f',trim='#c5d4ca')
se.out([('Gx',761.45,631.71,5.73,7.27,-2,1),('Tf',757.02,625.4,6.86,4.77,-1,3),
        ('Sm',768.07,641.6,6.9,6.04,-3,2),('L',741.61,622.21,3.47,7.1,-2),
        ('Se',738.61,612.32,7.1,3.67,-3,1)])
se.lot(2,733.29,615.34,776.71,646.1,739.01,w,kind='wood')
se.path(1.74,747.41,660.6,746.93,644.7,749.14,640.57,surf='g')
se.patch('beds',[(747.86,625.17,7.11,6,-3)])
se.trees([(739.18,622,5.2),(772.62,619,6.34),(764.24,626.56,5.2),
          (728.4,643.93,6.28),(732.44,647.84,4.74),(766.23,653.36,3.92)])
se.lamps(481.4,670.4,519.21,668.32,547.9,668.49,596.2,666.69,640.37,665.49,689.5,660.42,
         740.39,657.1,777.16,661.43,817.34,671.45)

w=se.b('Cvx',492.28,694.2,24.76,10.07,-1.92,0,'s13',trim='#ddd4bc',wall='#bf9772',
       windows=[6,2,6,2],entries=[.24,.75])
se.out([('Av',479.28,703.67,6.94,7.55,-4,3),('Aw',470.1,696.1,4.03,17.8,-3,2),
        ('Av',505.04,703.13,7.05,6.95,-1,2),('Tf',515.01,699.08,7.69,9,-3,3),
        ('L',469.88,707.59,6.98,2.71,-2),('L',526.3,711.52,3.07,7.26,-2)])
se.lot(0,461.41,683.21,521.59,716.02,477.13,w,kind='wood')
se.patch('beds',[(493.33,707.24,10.13,12.56,-1),(505.67,712.55,8.12,9.1,-2),
        (516.23,709.48,7.71,8.93,-2)])
se.patch('soil',[(480,742.2,19.7,53.55,1),(460.74,735.16,8.27,35.94,-1)])
se.strip(498.81,721.72,500.21,761,7,4.3)
se.strip(469.92,781.41,507.64,767.05,7,7.43)
se.strip(450.71,779.94,700.4,754.53,16,4.82,0,4)
se.strip(522.3,722,514.42,756,5,5)
se.trees([(492,717.6,3.95),(469,714.62,5.67),(487.88,722.1,5.66)])
w=se.b('Bdx',548.86,689.52,25.4,9.81,-1.1,0,'s11',height=3.74,wall='#cba78a',
       windows=[6,2,6,1],entries=[.26,.76])
se.out([('Av',565.47,698.3,6.69,13.22,-3,3),('Af',543.45,700,6.47,10.56,-3,3),
        ('Gt',555.5,697.12,7.19,4.19,-2,2),('L',529.7,691.3,3.01,7.78,-3),
        ('L',534.09,706.7,7.98,2.61,-3)])
se.lot(0,524.4,681.77,571.82,711.38,553.37,w,kind='metal',colour='#805a51')
se.patch('beds',[(535.21,698.68,8.47,9.11,-3)])
se.patch('soil',[(553.2,740.32,25.72,48,.5)])
se.strip(525.6,687.16,526.48,698.7,4,4.3)
se.strip(581.39,695.31,581.67,736.37,6,5.11)
se.strip(571.33,707.44,577.78,716.55,3,5.36)
w=se.b('Cex',616.93,689.08,14.21,14.16,-3,0,'s9',id=1437081655,wall='#d1c8b5',trim='#dce2e3')
se.out([('Av',605.81,698.87,7.04,9.76,-3,1),('Ss',629.03,691.94,8.13,11.73,-4,1),
        ('Gd',635.85,696.35,4.64,7.14,-4,1),('L',627.21,703.82,6.77,2.56,-4)])
se.lot(0,598,678.7,641.32,710.34,603.62,w,kind='wire')
se.path(1.45,605.84,670.07,605.91,680.11,608.56,684.8)
se.patch('soil',[(619.61,736.78,35.93,53.31,-3)])
se.patch('garden',[(594.22,733.62,13.3,42.7,1)])
se.trees([(642.4,704.13,5.9),(595.05,715.38,6.73),(592.24,683,4.82)])
w=se.b('Cmx',668.38,685.8,19.67,10.41,-2,0,'s7',wall='#c1ac8c',trim='#dde7de',
       windows=[5,1,5,1])
se.out([('Gw',655.53,685.9,5.04,8.51,-4,0),('Sv',655.27,697.97,6.39,12.79,-1,3),
        ('Sv',682.43,696.35,6.81,11.89,-4,1),('Gt',682.15,685,6.16,8.34,-4,1),
        ('L',661.98,704.51,5.85,2.87,-1)])
se.lot(0,649.37,676.9,687.62,709.66,677.33,w,kind='wood')
se.patch('soil',[(667.7,730.8,37.53,42.1,-1)])
se.strip(638.1,708,645.27,760.6,6,5.21)
se.strip(688.65,706.81,693.83,745.29,5,5.35)
se.patch('beds',[(670.45,699.68,9.23,7.3,-3)])
w=se.b('Pxx',716.51,682.5,26.23,10.15,-3,0,'s5',wall='#d9d5cb',height=3.57,
       trim='#b7c4ca',windows=[6,2,7,2],entries=[.23,.76])
se.out([('Am',697.02,687.09,9.71,9.1,-2,1),('Gt',734.99,681.39,6.6,12.03,-2,1),
        ('Te',710.84,708.11,5.45,6.68,-2,1),('L',730.36,693.58,3.06,8.16,-2)])
se.lot(0,689.7,673.4,740.71,706.38,700.79,w,kind='metal',colour='#797e77')
se.patch('beds',[(710.11,697.1,6.91,11.28,-1)])
se.patch('soil',[(719.36,728.74,17.51,41.43,-2)])
se.strip(705.42,710.68,709.7,741.39,6,4.32)
se.strip(729.38,716,735.07,733.41,5,4.19)
w=se.b('Cex',757.82,676.57,18.71,12.28,-3.17,0,'s3',id=1536355105,trim='#d6e8ef',
       wall='#c1bdb0',windows=[5,2,4,1],height=3.56)
se.lot(0,742.14,668.31,769.97,687.5,746.21,w,kind='wood')
w=se.b('Brh2',772.68,698.2,16.13,15.9,-3,1,wall='#d2a081',trim='#fbecdf',height=5.82)
se.out([('Gx',781.11,685.33,6.92,7.42,-1,1),('Tw',769.12,685.9,6.89,5.43,-4,3),
        ('Sv',750.1,700.84,4.67,8.12,-2,3)])
se.lot(1,743.7,688.31,786.74,712.33,703.47,w,kind='metal',colour='#924133')
se.patch('garden',[(766.16,723.14,18.73,12.34,-2)])
se.patch('soil',[(746.77,731.49,10.92,35.73,1)])
se.strip(785.3,720.5,785.8,753.18,6,5.77)
se.strip(753.43,712.6,752.32,742.11,5,5.84)
se.strip(783.61,683.7,783.11,692.41,3,4.21)


# The low building beyond the last numbered cottages and the adjoining
# two bays are on the 2007 survey. Only the northern roof survives in G18.
se.b('Fz',810.2,698.57,23.39,14.8,-2.3,3,height=3.55,wall='#c1b492')
se.b('Fe',808.5,737.4,24.23,10.69,3,0,height=3.46,archive=2015)
se.b('Ae',797.33,729.4,3.97,3.43,0,0,height=2.9,archive=2015)
se.out([('Ss',829.41,717.48,5.42,4.41,2,0),('Tt',830.7,733.15,6.22,7.85,-3,3),
        ('Sy',812.33,710.47,6.78,5.74,1,3)])
se.path(2.04,792.3,697,797.12,698.53,surf='g')
se.path(2.07,812,723.3,810.47,730.93,surf='g')
se.area('yard',798.12,706.01,813,707.17,815.42,718.52,820.14,722.11,819.3,727,798.8,730.26,795.6,717)
se.fence('wire',796.87,690.1,820.8,688.34,842.63,692,844.1,713.3,835.7,742.85,797.32,743.77)
se.strip(805,684.1,822,682.21,4,6.74)
se.strip(823.2,698.16,838.5,708.1,4,5.32)
se.trees([(814.09,717,6.1),(823.9,710,6.56),(843.8,708.9,6.4),(785.87,729.9,5.07)])
w=se.b('Cbh2',872.1,674.6,15.61,11.7,-6.4,0,'s1А',wall='#cedce2',trim='#f6eee0',
       height=5.62,windows=[3,2,4,2])
se.out([('Gx',869.23,684.32,9.29,5.73,-3,1),('Sd',858.41,674.46,5.3,4.93,-4,2),
        ('Su',850.3,700.67,5.84,5.42,-2,2),('Ss',915.53,650.74,4.66,9.16,-18,3),
        ('L',879.14,684.7,4.23,2.81,-3)])
se.fence('metal',852.91,669.44,867.5,664.7,h=1.67,col='#4e7397')
se.fence('metal',872.14,663.1,909.3,649.03,h=1.67,col='#4e7397')
se.opening('metal',867.5,664.7,872.14,663.1,h=1.67,col='#4e7397')
se.fence('wire',852.91,669.44,861.23,691.6,917.6,689.3,918.8,668.1,909.3,649.03)
se.path(1.4,869.6,658.95,869.83,663.88,871.04,667.76,surf='p')
se.path(2.84,881.32,654.44,883.36,663.78,883.58,678.6,874.71,684,surf='c')
se.patch('beds',[(898.51,693.21,16.9,5.3,-6)])
se.strip(891.76,657.56,886.2,666.12,4,5.5)
se.strip(873.01,694.12,892.6,688.51,6,5.22)
se.strip(919,654.81,919.31,688.03,4,9.8)
se.strip(940.16,672.73,950.03,692.5,4,5.1)
se.strip(850.29,687,858.01,699.2,4,6.72)
se.strip(907.5,719.23,906.9,783.45,8,5.74)
se.trees([(933.8,641.73,8.6),(942,638.17,5.3),(953,678.31,7.48),(939.89,711.32,5.43)])
se.b('Ah',931.35,685.87,8.64,31.97,3.3,3,height=3.06,archive=2015)
se.b('St',918.18,763.3,5.22,10.66,1,3,archive=2015)
se.b('Zw',943.19,661.46,14.13,12.89,4.1,1,height=1.37,wall='#b09178')
se.yard('gravel',946.2,661.24,19.97,21.52,4)
se.path(2.83,969.31,655.6,956.93,658.23,952.03,659.58,surf='d')
se.path(3.1,956,756.46,945.1,761.01,931.83,757.76,922.6,757.64,surf='g')
se.patch('soil',[(811.29,750.23,25.2,5.56,-5),(717.9,797.84,30.4,16.41,0),
        (753.33,807.8,54.68,36.45,-3),(804.6,792.41,42.1,9.74,0),(842.64,808.7,38.53,16.93,0)])
se.patch('gravel',[(787.01,760.14,5.9,5.9,0),(885.72,809.35,6.31,6.36,0)])
se.patch('clear',[(787.01,760.14,6.7,6.7,0),(885.72,809.35,7.4,7.4,0)])
se.path(1.17,784.8,782.5,786.45,772.1,787,764.1,surf='p')
se.path(1.18,884.1,804.8,886.84,784.64,888.1,773.31,surf='p')
se.walk('Riverside',249.2,515.2,211.1,520.8,187,522,168.8,521.5,152.1,519.1,144.4,516.4,
        136.8,510.1,132.7,503.1,130.6,495,131.3,480.4,129.2,431.6,129.7,413.2,
        124.9,409.1,106.8,400.8,87,390.7,50.9,372.9,21.5,352.6,11.2,357.6,
        5.3,365,1.7,377.2,-2.9,411.4,-4.9,433.7)
se.view('Pier','Причалы в Сёлах','У западной оконечности Набережной',
        (18.2,215,45,-23.8,53),(83.6,339.2),
        'За длинными мостками видны зелёная и красная крыши. У поворота дорога раздваивается между огородами.',
        'Сёла Села Чусовая Набережная причалы')
# Field tracks from the warehouse road to the woods. The worn loop along
# back gardens is clear on Esri. The western spur follows the birch grove.
se.road(2.68,843.47,848.42,843.9,827,842.3,808.7,836.6,802.8,822.2,793.4,815.9,788.8,
        789.8,785.7,760.1,776.3,730.2,775.8,707.1,782.1,697.8,781.9,677.8,775.33,
        644.74,777.85,632.6,773.35,597.94,774.41,550.77,776.2,510.6,778.8,
        482.14,783.27,447.69,787.5,410.42,799.03,388.12,799,352.21,804.33)
plan['roads'][-1][3][0]=si.at(-32,144.4)
plan['roads'][-1][3][-1]=su.at(147.8,889.7)
se.road(2.65,447.69,787.5,454.91,794.14,470.83,796.46,503.02,795.1,531.3,799.93,
        543.18,806.3,556.1,832.39,582.04,858.1,604.91,892.33,611.36,898.59)
plan['roads'][-1][3][-1]=su.at(397.7,773.1)
se.road(2.41,842.3,808.7,849.11,791.42,855.46,768.17,855.66,754.24,848.88,742.75,
        840.3,730.2,832.71,725.1,822.1,722.9)
se.strip(460.17,769.4,632.13,763.1,19,6.14,0,2.16)
se.strip(781.13,765.45,857.6,768.1,9,5.18,0,1.7)
se.strip(550.43,834,593.54,838.61,7,5.71)
se.trees([(649.21,839.72,9.21),(657,847,11.8),(659.37,858.5,9.6),(664,863.3,13.4),
          (664.71,876.1,14.6),(660.63,825.37,7.14),(537.77,816.16,4.5)])


# Southern working yards. The 2007 image shows two shallow halls above
# the open court. By the 2023-07-31 pass there are three, and a second
# silver curved hangar on the far side of the driveway.
se.b('Frx',795.3,866.63,83.53,18.83,-7.65,1,height=4.21,roof='#9b897d',wall='#bcb4a6',rise=2.33)
se.b('Sv',752.07,873.23,3.34,6.83,-7.6,3)
se.b('Ix',809.94,895.96,60.41,13.97,-9.83,1,height=4.64,roof='#b4bcbb',wall='#a5a38f')
se.b('Iw',846.81,917.66,81.48,17.35,-10.11,1,height=7.5,custom='vault',
     wall='#b9c3c8',roof='#c6cfd1')
se.b('It',919.04,874.13,15.16,38.24,5.87,2,height=6.84,custom='vault',
     wall='#9ea6a7',roof='#b7bfc1')
se.out([('Ge',907.59,909.85,7.86,7.6,-1,0),('Sx',919.91,913.12,6.12,5.6,-5,0),
        ('Sm',906.78,929.02,10.14,13,-14,1),('Tf',940.38,946.17,5.81,7.63,-16,1)])
se.b('Iex',746.04,951.41,41.38,17.93,-13.76,3,height=4.91,wall='#c2c3bb',roof='#939d9d')
se.out([('Se',722.82,952.65,3.7,10.81,-12.51,3),('St',768.8,947.72,3.66,7.01,-12,1),
        ('Sr',806.56,964.07,7.31,7.81,-14,1),('Gt',808.88,819,11.78,6.53,-1,0)])
se.area('clear',689,949,725,915,728,871,754,842,835,814,856,824,891,878,909,841,933,840,
        938,915,945,954,973,1011,979,1070,905,1106,777,1108,753,1087,730,1038,
        725,1005,718,977)
se.area('gravel',734,884,740,863,755,851,821,840,854,839,855,882,876,894,884,907,
        898,922,867,917,802,938,747,918)
se.area('yard',775,929,886,901,917,927,915,940,891,959,837,974,791,974,773,943)
se.area('gravel',718,943,764,927,794,975,751,981,721,977,695,945)
se.area('parking',892,904,935,901,940,921,916,937,904,925)
se.area('yard',894,884,901.6,847,929,850,927,894,902,893)
se.area('soil',792.8,805.1,826.2,802.17,833.8,817.33,826.1,823.9,801.7,822.45)
se.path(2.98,842.3,808.7,833.6,811.51,812.86,813.2,surf='d')
se.path(2.92,902.16,898.94,902.06,876.83,909.04,836.16,909.5,817.9,surf='d')
se.path(2.91,933.4,901.05,933.4,904.1,929.2,912.1,931.04,927.64,932,938.56,surf='g')
se.path(2.97,840.2,863.81,837.53,862.94,surf='g')
se.path(2.8,841.4,885.53,850.2,888.47,856.85,891.71,surf='g')
se.path(2.82,748.85,979.42,742.82,976,721.22,969.66,719.21,957.3,surf='d')
se.path(2.41,790.91,970.16,796.31,967.1,801.87,964.4,surf='g')
se.path(3.29,884.48,967.85,888.75,959,894.68,941.1,901,933.1,surf='g')
se.path(3.14,931.88,901.08,932.87,921.43,925.21,925.11,surf='g')
se.patch('yard',[(904.8,933.1,23.6,15,-14),(800.6,947.5,42.63,26.8,-8)])
se.fence('wire',726.26,974.33,719.3,948,742.27,941.03,766.55,933.87,770.44,943.8)
se.fence('metal',931.14,922.09,919.46,923.19,888.1,941.86,h=1.67,col='#737571')
se.fence('wire',890.65,890.71,898.75,817.71,900.24,805.64,933.7,806.2)
se.fence('wire',899.33,808.39,902.32,797.3,930.8,801.1)
se.strip(733.81,974.4,760.04,965.8,7,6.36)
se.strip(773.99,971.35,808.13,970.86,6,5.13)
se.strip(779,881.1,750.43,923.08,5,4.7)
se.strip(718.13,907.72,742.58,931.42,6,5.52)
se.strip(869,879.1,882.1,883.23,4,6.9)
se.strip(720.16,842.4,741.86,857.98,4,7.94)
se.trees([(876.1,816.54,4),(893.7,820.42,4.4),(903.7,844.38,3.32),(899.93,811,3),
          (727,902,5),(754.72,927.64,4.93),(787.4,959.45,5.3),(916.68,932.42,4.1)])

# Large L-shaped shed, two smaller adjoining sections and the long blue
# lean-to just inside the roadside fence. Narrow loading aprons left open.
se.b('It',841.89,1022.81,28.6,64.58,-16.78,3,height=5.95,wall='#ae9d89',roof='#949d9b')
se.b('Iex',818.34,1010.11,8.41,26.5,-16.78,3,height=5.67,wall='#bcb3a1',roof='#a1a8a6')
se.b('Ib',905.11,1028.37,13.8,31.01,-16.24,3,height=4.71,wall='#a9a7a1')
se.b('It',910.44,1052.91,17.74,17.96,-16.24,2,height=4.17,wall='#999b99')
se.b('Ib',940.07,1017.16,12.71,91.5,-16.1,3,height=4.8,wall='#797f85',roof='#3b5095')
se.out([('Gb',974.68,1066.43,6.47,7.49,-16,1),('St',977.73,1094.49,5.81,10.24,-16,1),
        ('Sw',923.71,1104.81,8.42,4.17,-16,0),('Sf',899.04,1094,4.07,6.63,-15,0)])
se.area('gravel',748,1000,775,984,859,976,934,946,949,968,963,1033,964,1066,942,1073,
        885,1097,821,1092,791,1100,749,1077)
se.area('parking',772,1003,795,998,815,1074,795,1077,787,1058)
se.patch('parking',[(881.3,1013.2,12.9,56.3,-16),(899.72,991.42,8.8,25.11,-16),
        (866.23,1106.2,11.83,7.14,-3),(922.1,977.2,11.3,22,-16)])
se.fence('metal',953.01,1063.63,965.72,1059.07,936.61,977.82,931.28,961.94,h=1.93,col='#686d6d')
se.fence('metal',951.97,1068.38,891.6,1093.82,837.46,1098.04,785,1102.65,743.1,1081.13,
         727.04,1009.6,732.61,990.37,h=1.84,col='#747f83')
se.fence('metal',935.7,954.8,934.83,944.55,h=1.83,col='#665951')
se.fence('wire',927.44,1107.48,982.77,1085.36,999.54,1112.1)
se.path(3.21,805.97,990.49,812.03,994.57,825.2,989.44,842.4,984.32,surf='g')
se.path(3.86,840.56,1071.9,866.2,1065.4,883.37,1053.28,892.45,1047.51,surf='g')
se.path(2.78,888.31,1050.67,890.41,1028.49,891.12,1000.17,884.76,969.45,surf='d')
se.path(2.06,894.67,1081.55,900.12,1087.34,910.43,1090.31,920.25,1088.25,surf='g')
se.path(2.51,988.02,1076.24,994.27,1083.93,995.32,1104.26,surf='d')
se.strip(736,1002.74,751.2,1067.9,6,7.51)
se.strip(836.72,1083.04,874.24,1088.49,6,5.6)
se.strip(895,1106.54,940.47,1096.38,7,4.37)
se.strip(956.22,956.2,962.38,978.54,6,4.84)
se.strip(993.5,1070.88,997.54,1100.15,5,4.76)
se.trees([(934.46,962.49,5.6),(938.1,959.11,4.38),(954.1,1066.51,5.41),(960.18,1065.74,5.72),
          (969.56,1090.11,6.65),(979.51,1101.15,5.18),(761.38,1103.84,5.5)])
# Equipment racks, covered trailers and two adjacent rows of bulk storage
# bays are separate props; these are not counted as houses or roofed sheds.
plan['racks']=[[*se.at(x,z),w,d,se.angle+a,count]for x,z,w,d,a,count in [
        (800.6,934.13,13.7,7.1,-11.2,4),(873.31,949.22,13.7,6.5,-12.2,5),
        (808.11,955.7,13.7,8,-12.1,4),(881.09,995.71,13.8,13.5,-16.8,6),
        (790.6,1022.58,6.35,16.4,-15,4),(799.41,1056.42,5.8,11.6,-15,3),
        (919.11,974.34,7.93,11.68,-14,3)]]

# Центральная, 17 and a small roof at the entrance of the fire road.
se.b('Cpx',992.03,809.72,11.79,8.42,-4.4,2,'c17',wall='#aab9ae',trim='#d4e2dc')
se.out([('Gs',995.25,802.45,5.72,4.99,-4,1),('Sd',984.67,808.1,2.04,4.06,-6,2)])
se.b('Af',955.1,865.8,6.1,12.2,6,0,archive=2015)
se.path(2.94,983.85,732.72,976.62,775.32,970.33,806.4,954.72,804.7,surf='p')
se.path(2.98,970.33,806.4,981.43,807.22,983.07,809.76,surf='g')
se.path(3.11,1007.1,896.74,998.21,868.4,990.13,835.55,991.04,816.19,surf='d')
se.path(2.03,990.13,835.55,982.67,823.59,955.56,820.93,surf='p')
se.area('gravel',970.01,876.24,978,850.92,993,866.63,1000.5,886,980.67,888.4)
se.area('clear',979.12,823.66,978.61,805.52,992.02,792.76,1002.57,797.3,1006.77,832.14)
se.fence('wire',951.8,803.7,972.67,806.81,977.68,820.62,1004.1,821.3,1002.32,795.31)
se.fence('wire',951.21,850,950.09,873.01,942.42,874.92)
se.strip(983.9,857.6,987.15,826.82,5,8.91)
se.strip(991.77,855.03,1006.18,834.5,4,7.42)
se.strip(978.94,799,1009.1,792.59,5,8.32)
se.trees([(1007.11,806.83,7.32),(1001.1,812.53,6.18),(976.7,795.84,6.15),(956,861.2,5.45),
          (951.41,898,4.54),(1004.41,843.15,8.55),(975.44,870.44,5.41)])


# Open concrete feed bays. The long side walls are collidable, leaving a
# through passage at the north gate and access along the concrete aprons.
def bunker(f,x,z,w,d,a,h,stock):
    p=rect(*f.at(x,z),w,d,f.angle+a)
    plan.setdefault('bays',[]).append([p,h,stock])
    plan['plots'].append(['concrete',p])
    for i in (1,2,3):
        fences.append(('custom',[p[i],p[(i+1)%4]],h,'#aea596'))
se.area('clear',959,897,1231,894,1317,870,1341,889,1408,1008,1337,1034,
        1286,985,1250,983,1178,1008,1102,1010,1055,1039,1025,1046,978,974)
se.area('soil',952,898,1079,898,1086,987,1043,1019,1022,1032,975,979)
se.area('gravel',979,906,996,901,1011,1004,996,1007)
se.area('soil',1114,901,1199,895,1214,983,1162,1008,1124,982)
se.area('yard',1192,895,1312,870,1344,889,1380,972,1357,1004,1295,984,1242,978,1204,988)
bunker(se,1001.1,953.1,19.34,97.32,-5.2,1.64,0)
bunker(se,1021.71,954.15,19,96.4,-5.2,1.51,1)
bunker(se,1044.28,932.02,28.99,53.31,-5.2,1.82,2)
bunker(se,1070.6,928.89,22.55,48.48,-5.2,1.71,1)
bunker(se,1159.82,944.86,27.27,85.7,-8.53,1.48,1)
bunker(se,1181.91,927.37,20.62,49.87,-8.53,1.79,2)
se.fence('stone',1036.5,961.94,1039.36,994.64,1066,992.87,1062.63,958.7,h=1.42)
se.fence('stone',1064.1,955.4,1068.36,982,1086.74,981.6,1084.93,955.34,h=1.22)
se.fence('stone',1180.9,954.7,1186.2,983.21,1194.4,982.3,h=1.36)
se.path(3.23,1115.32,897.25,1103.81,917.8,1108.4,941.72,1127.65,971.68,1137.05,991.02,
        1157.11,999.31,1181.1,992.2,1201.27,982.09)
se.path(2.88,1137.05,991.02,1117.28,999.3,1087.2,1001.21,1064.43,1008.5,1039.38,1026.8,
        1024.81,1041.2,1012.75,1051.21)
se.b('Ftx',1273.59,943.63,77.33,20.26,8.18,1,id=317166087,height=4.29,
     roof='#96b6c7',wall='#bac1bf',rise=3.14)
se.b('Af',1336.3,888.27,8,14.3,-19,2,height=3.53,archive=2015)
se.path(3.71,1201.31,982.11,1213.24,970.42,1228.77,955.58,1232.17,940.61)
se.path(3.65,1319.4,943.6,1326.7,959.23,1317.1,971.9,1283.38,968.87,1245.1,963.86,1228.77,955.58)
se.strip(917.15,807,923,802.49,3,3)
se.strip(969,928.44,986.37,982.68,7,3.8)
se.strip(1027.33,1023.72,1071.35,1013.67,7,3.96)
se.strip(1098.74,985,1123.56,972.9,6,5.32)
se.strip(1186.82,998.02,1234.63,978.62,8,3.7)
se.strip(1289.66,982.47,1367.98,1008.3,12,4.3)
se.trees([(1284.7,900.71,4.9),(1303.6,896.2,4.1),(1228.44,910.54,4.7),
          (1346.07,962.02,5.37),(1279.11,980.71,3.4)])


# East dairy. The old OSM compound has accumulated a long eastern addition
# and three middle halls with lighter ventilation ridges and a blue roof.
# Use separate level pads at each hall rather than over the interlocked shape.
sb=Frame(SE,'sb',*sf.at(305,202),18.35)
sb.b('Fx',159.56,42.1,32.81,158.78,0,2,id=317166122,custom='dairy',
     wall='#bab9a8',roof='#c9ccca',height=4.57,rise=4.26)
sb.b('Fx',13.37,68.57,20.66,77.61,1.19,0,custom='dairy',wall='#c1b9a3',height=4.07,rise=3.18)
sb.b('Fx',55.1,67.42,22.7,110.11,.23,2,custom='dairy',wall='#c4bca6',height=4.1,rise=3.59)
sb.b('Fe',81.79,34,28.53,49.83,.13,0,custom='dairy',wall='#c2bfb4',height=4.24,rise=3.63)
sb.b('Fb',87.69,90.76,19.33,62.47,-.08,2,custom='dairy',wall='#afb0a8',
     height=4.32,rise=3.01,roof='#375b9e')
sb.b('Fe',110.3,66.43,23.1,113,-.27,2,custom='dairy',wall='#b7b2a6',height=4.17,rise=3.28)
sb.b('Fx',81.24,-18.14,28.7,41.29,.12,0,custom='dairy',wall='#b6b6ab',
     height=4.04,rise=3.09,roof='#c0cbce')
for x,z,w,d,h in ((33.94,69.16,18.87,19.86,3.67),(72.15,68.27,10.61,14.37,3.89),
        (97.41,34.2,1.79,47.33,3.86),(98.11,68.2,1.1,14.8,3.98),
        (132.57,65.4,20.53,24.4,3.84)):
    sb.b('Fx',x,z,w,d,0,2,custom='passage',wall='#bdb99e',roof='#b1bfc6',height=h,rise=1.47)
sb.b('Gx',83.65,129.44,15.13,3.04,0,1)
sb.area('clear',3.1,-56.6,132.5,-52.5,145.51,-44.12,235.61,-43.46,
        244.1,114.54,169.51,134.9,23.71,129.9,-3,108,-8,76.7)
sb.area('gravel',-8.1,27.3,5.13,22.51,38.36,14.25,50.83,8.21,103.56,6.06,130.93,13.15,
        140.02,38.21,140.85,113.61,179.2,117.26,178.7,134.22,39.52,130.36,
        19.24,115.49,-6.12,132.43,-10,124.2,2.33,97.3)
sb.area('soil',8.04,-60.4,63.17,-56.32,65.22,-41.2,66.1,4.3,47.3,4.1,5.9,19.6)
sb.area('soil',99.43,-50.32,138.31,-47.67,141.79,11.33,97.62,9.4)
sb.area('soil',178.72,-38.15,231.57,-43.43,237.61,5.31,179.77,8.49)
sb.area('soil',178.52,14.2,197.71,14.31,203.34,117.51,179.3,115)
sb.area('yard',16.2,87.1,38.7,87.62,39.11,113.26,22.06,108.98)
sb.patch('concrete',[(132.91,43.29,18,14.35,-2),(84.5,5.76,36,5.24,0),
        (61.33,125.41,27.12,6.5,0),(163,126.67,39.67,7.87,0)])
sb.fence('wire',3.41,20,5.76,-55.21,63.77,-54.41,69.56,-40.48)
sb.fence('wire',96.57,-37.4,96.21,-47.35,136.02,-47.8,138.01,-33.24)
sb.fence('wire',179.42,-39.1,230.69,-43.16,235.42,-2.28,231.23,6.28,181.61,8.52)
sb.fence('wire',176.31,16.53,193.7,16.84,195.7,58.79,196.47,77.91,198.91,110.42,176.09,113.5)
sb.fence('wire',177.07,65.81,196.93,66.03)
sb.fence('wire',204.77,114.21,216.02,112.11,210.91,30.34,203.29,19.38,199.77,26.62)
sb.path(3.12,169.17,134.95,161.36,129.68,159.14,122.74,surf='g')
sb.path(3.67,110.7,137.91,109.82,132.42,111.04,124.79,surf='g')
sb.path(3.18,72.24,137.81,66.21,131.52,56.81,127.12,55.33,124.4,surf='g')
sb.path(2.79,25.92,135.69,20.33,126.3,27.67,114.91,37.53,109.72,38.11,81.47,surf='d')
sb.path(2.43,72.24,137.81,68.37,132.18,71.26,105.53,71.07,76.93,surf='d')
sb.path(2.81,117.49,137.98,123.67,130,132.26,118.9,132.18,79.37,surf='d')
sb.path(2.44,131.29,-59.3,137.01,-51.68,139.62,-38.8,137.99,-3.27,135.1,19.32,135.37,34,surf='d')
sb.path(3.04,70.64,4.65,92.44,5.87,111.77,5.7,130.44,6.2,136.71,1.42,surf='c')
sb.strip(1.3,-45.12,.4,15.1,7,4.38)
sb.strip(27.1,127.1,39.71,131.31,4,4.58)
sb.trees([(5.34,-55.81,4.62),(19.62,-43.7,4.3),(98.6,-44.8,5.23),(22.61,40.9,5.4)])

# Three north barns and cattle pens. The right-hand hall and one section on
# the west are longer on the 2023 satellite than in the street database.
sf.b('Fx',414.5,86.04,22.55,61.05,-3.21,2,id=317166114,custom='dairy',
     wall='#c3bfad',roof='#adb9bd',height=4.41,rise=3.2)
sf.b('Fx',430.9,87.21,9.23,8.69,-3.21,1,custom='passage',height=3.57,rise=1.36)
sf.b('Fx',356.11,40.86,20.28,51.73,3.87,0,custom='dairy',
     wall='#b8b4a3',height=4.1,rise=3.31,roof='#bac8cd')
sf.b('Fx',353,98.24,21.33,38.72,3.67,2,custom='dairy',
     wall='#b3ad9b',height=4.13,rise=3.4,roof='#b1bfc5')
sf.b('Fw',354.23,73.17,19.63,10.12,3.8,2,custom='passage',wall='#b8a687',
     height=3.53,rise=1.58)
sf.b('Fe',485.96,69.66,17.87,85.53,0,2,custom='dairy',
     wall='#b1b4a8',height=4.21,rise=2.81,roof='#9ba6aa')
sf.area('clear',293,-96,334.61,-108,374.2,-62,372.13,2,384,25.61,416,22.1,457.81,66.14,
        463.13,26,475,11.1,502.5,24.6,514.1,59.44,506.2,101.6,500.4,131,294.22,131.72)
sf.area('yard',309,11,358.42,5.1,372.67,34,391.4,52.73,402.14,56,405,113.75,
        332,124,315.6,115.21,307,91.61)
sf.area('soil',312,17.66,342.7,17.3,340.3,112.67,308.19,107.91)
sf.area('soil',369.42,56.52,399.3,53.76,401.21,114,366.66,111.82)
sf.area('soil',430.77,61.31,452.22,63.9,454.1,118.31,431.66,117.64)
sf.area('soil',317.12,-75.96,347.01,-94.24,365.01,-47.7,358.08,-10.17,330.1,-22.2)
sf.area('gravel',306.42,119,420.3,118.76,455,122,464.4,32.53,475.4,20.4,501.16,30.27,
        514.9,58,497.99,124.53,434.22,132.15,301.16,130.53)
sf.fence('wire',342.46,13.4,307.3,12.7,306.9,63.7,340.7,66.3)
sf.fence('wire',340.11,78,308.27,79.51,308.41,112.73,338.1,113.41)
sf.fence('wire',369,60.39,400.41,56.83,402.9,116.85,368.77,115.7,369,83.53)
sf.fence('wire',426.96,61.11,453.33,63.91,452.41,112.61,433.74,114.3)
sf.fence('wire',432.1,85.84,453.14,85.7)
sf.path(2.74,301.82,13.16,319.81,11.4,342.6,9.63,355.1,9.61,surf='d')
sf.path(2.54,301.6,75.5,310.37,73.49,340.11,71.39,surf='d')
sf.path(2.54,300.96,118,320.46,118,346.39,122.2,376.35,121.03,391.73,128.1,395.18,133.41,surf='d')
sf.path(2.74,378.48,133,367.2,127.26,353.63,125.03,351.51,119.55,surf='c')
sf.path(3.16,432.25,134.47,427.1,128.37,415.42,121.69,415.72,117.84,surf='c')
sf.path(2.54,301.96,-.32,325.39,-4.54,341.24,-8.24,354.5,-3.21,surf='d')
sf.path(3.17,314.71,-78.09,322.67,-80.34,333.77,-71.6,340.71,-43.24,355.11,-21.99,surf='d')
sf.path(2.71,490.5,125.1,486.44,113.42,surf='g')
sf.path(2.71,469.6,126.4,470.55,84.19,471.94,27,478.16,17.52,491.51,21.76,
        502.51,37.6,503.92,70.31,502.57,110.71,499.1,121.4)
sf.strip(293.6,-19.72,290.2,98.1,14,6.2,0,2)
sf.strip(287.2,105.03,287.61,184.17,11,8.66,0,2)
sf.strip(287.68,224.8,289.8,283.6,7,7.11)
sf.strip(392.52,4.41,457.92,19.77,8,4.82,0,3)
sf.trees([(428.61,44.5,5.1),(441.6,14.62,4.72),(437.7,52.98,4.2),(462.62,52,6.57)])
# Footprints and fence line are from OSM way 1419191365 and its two
# small cabins, aligned to the short gravel drive visible on the survey.
su.b('Ib',1346.1,514.45,2.88,9.49,4,3,id=1419191366,name='ГРС Сёла',wall='#ced7db',
     custom='station',height=3.41)
su.b('Ib',1338.52,508.74,2.43,4.41,4.1,3,id=1419191367,custom='station',
     wall='#477098',height=2.72)
su.area('clear',1333,487,1358.1,490.83,1353.2,535.1,1326.1,533.1)
su.area('gravel',1335.6,491.1,1354.5,493.4,1349.6,532.6,1330.7,530.3)
su.area('gravel',1334.8,510.1,1334.34,518.8,1316.77,518.75,1313.67,524.01,1316.7,510.43)
su.fence('mesh',1332.98,511.44,1335.6,491.1,1354.5,493.4,1349.6,532.6,1330.7,530.3,1332.58,516.12,
        h=2.06,col='#718285')
su.opening('metal',1332.98,511.44,1332.58,516.12,h=1.86,col='#87908a')
su.path(2.54,1332.75,513.6,1338.51,514.33,1343.98,514.31,surf='g')
su.path(1.12,1335.1,514.1,1335.25,508.1,1336.64,508.68,surf='p')
su.patch('concrete',[(1348.68,501.79,6.42,2.8,7.1),(1344,521.87,7.41,1.84,7.1)])
su.strip(1308.51,513.42,1296.6,548.2,6,5.16)
su.strip(1349.7,549.44,1391.1,536.2,6,4.86)
su.trees([(1321.63,552.47,5.16),(1358.02,481.84,3.5),(1366.44,535.08,4.4),(1369,499.11,4.2)])


# Farm track between the ponds and the sloping fields. Keep the full levee
# under the wheels at the sharp bend near the pond's eastern edge.
sf.road(3.07,656.28,62.72,659.4,73.84,662,84.1,662.46,98.7,661.01,115.1,
        657.24,124.2,650.21,136.3,642.3,142.01,634.1,150.21,629.8,161.32,621.9,176.2,
        616.8,194,615.2,209.3,612.03,230.17,608.12,254.9,608.68,278.48,
        603,297.55,597.1,309.01,585.12,316.15,568.33,320.3,557,322.3,526.15,322.7,
        501.18,322.95,482.42,325.92)
plan['roads'][-1][3][0]=su.at(1315,110)
plan['roads'][-1][3][-1]=su.at(1055.2,288.9)
sf.path(2.52,585.12,316.15,592.93,304.48,592.7,292.17,592.22,276.16,589.7,252.44,
        581.78,216.87,580.46,203.37,585.46,200.1,600.47,196.8,616.8,194)
sf.path(2.71,585.46,200.1,567.05,199.84,546.5,201.41,539.1,195.41,538.27,164.19,
        535.17,142.52,529.3,141.9,surf='d')
sf.path(2.65,546.5,201.41,536.63,201.73,499.98,204.73,489.2,207.57,surf='d')
sf.path(2.72,521.16,323.31,510.72,317.81,505.53,288.51,501.61,252.21,
        498.88,227.69,499.98,204.73,surf='d')
sf.fence('wire',511.21,311.7,498.14,213.53,500.31,208.71,564.82,204.32,574.61,207.17,589,273.4,
        590.29,298.27,584.21,311.13,563.6,315.8,518.91,316.82)
sf.area('clear',487.1,202.6,573.4,201.6,593,216.7,604.47,303.21,593.67,315.69,554.3,321,
        497.3,318)
sf.area('yard',499.1,214.7,504.8,205,572.7,202.8,583.74,211.7,594.5,288.4,590.3,312.7,554.21,320.42,
        508.4,318.67)
sf.strip(629.1,187.1,625.3,275.5,9,3.86)
sf.strip(592.52,332.3,643.16,305.5,5,6.37)
sf.strip(472.63,335.9,555.18,329.34,8,4.62)
sf.strip(661.25,115.68,667.7,95.16,5,3.31)
sf.trees([(645.37,151.59,4.68),(661.81,152.64,6.4),(657.12,177.36,4.7)])


# Earthwork at the lower edge of the dairy. Ground-following surface at
# the south holding basin, well within the perimeter of the wire fence.
plan['lagoon']=sf.p(508.1,216,513,210,560,205,569,207,574,213,584,278,584,300,
                    580,307,572,310,536,312.4,521,309,516,301)

if __name__=='__main__':
    output()
