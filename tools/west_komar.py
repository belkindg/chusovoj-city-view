"""Generate Komarikhinskiy and Berezovka. Run from chusovoy-walk:
python -X utf8 tools/west_komar.py

Sources: regional Overpass extract and the site-by-site measurements
in west_komar_trace. No imagery is shipped. Historical years are acquisition
dates of the referenced Wayback images, not layer release dates. Household
finishes, heights, minor detail and plantings are representative except
where individual photos are identified in the landmark module.
"""
from pathlib import Path
from math import cos,sin,radians,dist,hypot,atan2,degrees,ceil
from random import Random
from collections import Counter
import sys,json,xml.etree.ElementTree as ET
import shapely as sh
from shapely.geometry import LineString,Point,Polygon,box
from shapely.ops import nearest_points,substring,unary_union
sys.dont_write_bytecode=True
import west_komar_trace as src
from west_komar_canopy import CROWNS

R=Path(__file__).resolve().parents[1]
D=R/'.build/dec24-west'
W=D/'review/south/komar'
OUT=R/'src'
B='Берёзовка'
K='Комарихинский'
VILLAGE={'B':B,'K':K}
OFFSET={'B':(-42800,22400),'K':(-41400,20400)}
EXCLUDED=set('1106749031 293748872 293748877 293748881 293748889 293748894 293748898 293748901 1106581609 1106623979 1106729299 1106759247 669547358'.split())  # rail & Komarikha substation
RANGE=box(-42800,20470,-39200,23450)
TAGS={'h':'house','c':'cottage','a':'block','b':'bath','s':'shed','g':'garage','v':'greenhouse',
      'r':'ruin','i':'industrial','m':'shop','u':'public','t':'barn','q':'school','j':'church','x':'farm'}
ROOFS=dict(n='443e3f',m='535960',d='625f60',g='858682',t='a38f7b',i='7c7368',k='794c40',
           w='c6c8c3',x='a6abac',l='91aaba',b='4179af',v='25548b',e='467462',o='d25339',
           r='a34038',p='7a3940',s='758579',f='a87455',z='8a6b60',u='667d90',y='baa879')
PANELS={
 'h':'967355 82654b 90765f 815f44 705343 9f835f 8f6f53 876145 9c7650',
 'c':'b69472 c1aa8c d1d2c4 c8bca7 9db9bb cebb97 d8bc83 b0bc99 e3dcc5 aab7b9',
 'a':'bfc1ad ad8971 c9b493 bfb19d c7b783 a6967d b4b4a0 9f9d95',
 's':'7f6c56 8a7259 76614f 775f49 6f6355 876e56 695646 77756a',
 'g':'807f73 9e9992 8b8680 858784 858983 85695f',
 'i':'a8a7a3 aca48d 989690 b6b9b0 936f5d',
 'm':'d6be94 ccc9b2 c1d1ca d5cbbc bfa28a',
}
FRAMES='f4eddb e7e0ce d3ddd1 a5cad2 81aca7 c7deb7 e8d5ad 76a5be 8bb5bf'
FENCES={'p':'picket','w':'wood','m':'metal','t':'mesh','b':'wire','h':'hedge','s':'stone'}
HEIGHT={'p':1.12,'w':1.51,'m':1.69,'t':1.32,'b':1.08,'h':1.32,'s':1.1}
HOME={'house','cottage','block'}
def write(path,o):
 path.write_text(json.dumps(o,ensure_ascii=False,separators=(',',':'),allow_nan=False)+'\n',encoding='utf-8',newline='\n')
def read(path):
 return json.loads(path.read_text('utf-8-sig'))
def pt(q):
 return [round(float(n),2)for n in q]
def points(q):
 return [pt(p)for p in q]
def at(area,x,z):
 u,v=OFFSET[area]
 return pt((u+float(x),v+float(z)))
def trace(area,q):
 assert len(q)%2==0,q
 return [at(area,x,z) for x,z in zip(q[::2],q[1::2])]
def local(p,area):
 u,v=OFFSET[area]
 return [round(p[0]-u,2),round(p[1]-v,2)]
def ring(geom):
 return points(list(sh.orient_polygons(geom).exterior.coords)[:-1])
def quad(area,x,z,w,d,angle):
 x,z=at(area,x,z)
 u,v=cos(radians(angle)),sin(radians(angle))
 return points((x+i*u-j*v,z+i*v+j*u)for i,j in [(-w/2,-d/2),(w/2,-d/2),(w/2,d/2),(-w/2,d/2)])
def parts(g,kind):
 if g.is_empty:return
 if g.geom_type==kind:yield g
 elif hasattr(g,'geoms'):
  for a in g.geoms:yield from parts(a,kind)
def extract():
 root=ET.parse(D/'data/sw.osm').getroot()
 pp={n.get('id'):pt(((float(n.get('lon'))-57.808)*58666,(58.29225-float(n.get('lat')))*111387))for n in root.findall('node')}
 blocks={};routes={}
 for way in root.findall('way'):
  key=way.get('id');tags={t.get('k'):t.get('v') for t in way.findall('tag')}
  if not tags.keys() & {'building','highway'}:continue
  p=[pp[n.get('ref')]for n in way.findall('nd')if n.get('ref')in pp]
  if len(p)<2 or not LineString(p).intersects(RANGE):continue
  if 'building'in tags and key not in EXCLUDED:blocks[key]=(Polygon(p),tags)
  if 'highway'in tags and tags['highway']!='steps':routes[key]=(p,tags)
 return blocks,routes
def setup_roads():
 for area,changes in src.CHANGES.items():
  for i,val in changes.items():
   assert i in base_roads,i
   amend[i]=val[:3]+([trace(area,val[3])]if len(val)>3 else [])
 for i,(p,t)in base_roads.items():
  kind=t['highway']
  if i in amend:
   vals=amend[i]
   label,width,surface=vals[:3]
   if len(vals)>3:p=vals[3]
  else:
   label=t.get('name','')
   width={'tertiary':6.5,'unclassified':4.85,'residential':4.4,'living_street':3.85,
          'service':3.6,'track':2.8,'path':1.1,'footway':1.48}.get(kind,3.4)
   if t.get('service')=='driveway':width=3
   surface='p' if kind in ('path','footway')else 'g' if t.get('surface')=='gravel' or kind=='tertiary' else 'd'
  streets[i]=(label,width,surface,p)
 # The station approach is paved only on the section leading to the
 # junction by Svobody. Its two ends continue as unsurfaced village streets.
 for way,bands in src.SECTIONS.items():
  label,width,surface,p=streets.pop(way);amend.pop(way,None)
  start=0;segments[way]=[]
  for index,(end,width,surface)in enumerate(bands):
   stop=p.index(at('K',*end)) if end else len(p)-1
   node=[label,width,surface,p[start:stop+1]]
   assert stop>start
   segments[way].append(node)
   streets[f'{way}.{index}']=node
   start=stop
  assert stop==len(p)-1
 for area,lanes in src.LANES.items():
  for n,(name,width,surface,coords)in enumerate(lanes):
   q=trace(area,coords)
   data=[name,width,surface,q];streets[f'local{area}{n}']=data
   plan['roads'].append(data)
def style(area,x,z,w,d,tag,levels=None):
 rng=Random(f'{area}:{x}:{z}')
 what=tag[0];design={'kind':TAGS[what]}
 if tag.endswith(('07','16','21','23')):
  design['archive']=2000+int(tag[-2:]);tag=tag[:-2]
 if what=='v':return design
 assert len(tag)>=2 and tag[1]in ROOFS,tag
 design['roof']='#'+ROOFS[tag[1]]
 mode=tag[2:]
 floors=int(levels or (2 if '2'in mode or what=='a' and '1'not in mode else 1))
 if floors>1 or what=='a':design['levels']=floors
 def dye(c):return '#'+rng.choice(c.split())
 palette=PANELS.get(what,PANELS['i'if what in 'xuq'else's'])
 design['wall']=dye(palette)
 shape=('mansard'if 'm'in mode else 'hipped'if 'h'in mode else 'flat'if 'f'in mode else
        'shed' if 's'in mode or what in 'sg' and min(w,d)<4.6 else 'gable')
 design['shape']=shape
 if what in 'hc':
  finish='log'if what=='h'else 'boards'
  span=min(w,d)
  height=(2.97 if what=='h'else 3.24)+(floors-1)*2.74+rng.uniform(-.13,.31)
  if span<5.8:height-=.15
  rise=min(3.75,span*(.43 if shape=='mansard'else .27 if shape=='hipped'else rng.uniform(.3,.41)))
  design.update(height=round(height,2),rise=round(rise,2),finish=finish,ridge=0 if w>=d else 1,
      trim=dye(FRAMES),gable=dye(PANELS['c']if what=='c'else PANELS['h']),
      attic=('twin'if shape=='mansard'else 'vent'if rise<1.7 else rng.choice(['window','window','vent','twin','blind'])),
      porchType='veranda'if 'v'in mode else rng.choice(['plain','open','open','plain','veranda']))
 elif what=='a':
  design.update(trim=dye(FRAMES),finish='brick'if 'b'in mode else 'boards',
                height=round(2.91*floors+.55,2),rise=round(min(2.55,min(w,d)*.22),2))
 return design
def register(area,street,number,q,primary,props=None):
 x,z,w,d,az=map(float,q[:5]);tag=q[5]
 coords=quad(area,x,z,w,d,az)
 if tag in ('f','o','y','l','n'):
  garden.append(({'f':'beds','o':'orchard','y':'yard','l':'soil','n':'gravel'}[tag],coords))
  return
 loc=Point(at(area,x,z))
 key=f'komar{area}{round(x*10)}x{round(z*10)}'
 address=street+', '+number if number not in ('-','')and street else ''
 osm_id=None
 options=[]
 for idx in osm_index.query(loc.buffer(11)):
  k=osm_keys[idx];poly,t=src_footprints[k]
  if k in claimed:continue
  match=t.get('addr:housenumber')==number and t.get('addr:street')==street
  if not primary and 'addr:housenumber'in t:continue
  if primary and address and 'addr:housenumber'in t and not match:continue
  delta=loc.distance(poly.centroid)
  if delta<=(11 if match else min(6,max(w,d)*.42)) and (match or Polygon(coords).intersects(poly)):
   options.append((delta-12*match,k))
 if options:osm_id=min(options)[1]
 if props and 'id'in props:osm_id=props['id']
 levels=None
 if osm_id:
  key=osm_id
  assert key not in claimed,key
  claimed.add(key);poly,t=src_footprints[key]
  if 'addr:housenumber'in t:
   address=t['addr:street']+', '+t['addr:housenumber']
   street=t['addr:street']
  levels=t.get('building:levels')
  if props and props.get('osmShape'):coords=ring(poly)
 if props:coords=props.get('p',coords)
 assert key not in buildings,key
 item=dict(id=key,p=coords,village=VILLAGE[area])
 if address:item['address']=address
 item.update(style(area,x,z,w,d,tag,levels))
 if props:item.update({k:v for k,v in props.items()if k!='osmShape'})
 if key in src.FACADES:item.update(src.FACADES[key])
 buildings[key]=item
 if primary:sites[key]=(street,area,[x,z])
 return key
def parse():
 for area,street,records in src.SURVEYS:
  for record in records.splitlines():
   if not record.strip()or record.lstrip().startswith('#'):continue
   group=record.split('|')
   first=group[0].split()
   assert len(first)==7,record
   key=register(area,street,first[0],first[1:],True)
   if len(group)>1 and group[1].strip():
    boundary=group[1].split()
    assert len(boundary)>=7,record
    p=trace(area,boundary[1:])
    plots.append((key,boundary[0],p))
   if len(group)>2:
    more=group[2].split()
    assert len(more)%6==0,record
    for i in range(0,len(more),6):register(area,'','',more[i:i+6],False)
 for area,street,number,data,options in getattr(src,'LANDMARKS',[]):
  register(area,street,number,data,True,options)

class Local:
 """Limit intersection checks to nearby obstacles of one type."""
 def __init__(self,rows):
  self.rows=list(rows)
  self.geoms=[g for _,g in self.rows];self.index=sh.STRtree(self.geoms)
 def query(self,g,pad=0):
  if pad>0:
   l,t,r,b=g.bounds
   g=box(l-pad,t-pad,r+pad,b+pad)
  return [self.rows[int(i)]for i in self.index.query(g)]
 def free(self,g,ignore=None,gap=0):
  return all(k==ignore or not (a.intersects(g)or gap>0 and g.distance(a)<gap)for k,a in self.query(g,gap))
 def trim(self,g):
  for _,other in self.query(g):
   if g.intersects(other):g=g.difference(other)
   if g.is_empty:break
  return g
def orientation(q):
 for i,(a,b)in enumerate(zip(q,q[1:]+q[:1])):
  w=dist(a,b);dx=(b[0]-a[0])/w;dz=(b[1]-a[1])/w
  yield i,Point((a[0]+b[0])*.5,(a[1]+b[1])*.5),dz,-dx,w
def approach(key,b):
 if b.get('custom'):return
 owner=key in sites
 street,area,loc=sites.get(key,('',None,None))
 poly=Polygon(b['p']);c=poly.centroid
 primary=owner and b['kind']in HOME|{'shop','public','church','farm','industrial'}
 near=road_index.query(c,62 if primary else 48)
 if not near and primary:near=road_index.query(c,110)
 if not near:return
 def preference(q):
  i,g=q;n,w,kind,_=streets[i]
  return (c.distance(g)+(26 if kind=='p'else 0)-(7 if street and street==n else 0),str(i))
 candidates=sorted(near,key=preference)[:4]
 geom=orientation(b['p']);faces=list(geom)
 goal=nearest_points(c,candidates[0][1])[1]
 def score(q):
  i,m,nx,nz,w=q
  return nx*(goal.x-c.x)+nz*(goal.y-c.y)
 side=max(faces,key=score)[0]
 if b['kind']in HOME:b['streetSide']=side
 b['front']=side
 if not primary and not (b['kind']=='garage'and preference(candidates[0])[0]<21):return
 choices=[]
 for i,m,nx,nz,w in faces:
  if w<2.6:continue
  for streetkey,line in candidates:
   _,width,typ,_=streets[streetkey]
   t=line.project(m);end=line.interpolate(t)
   length=end.distance(m)
   facing=(nx*(end.x-m.x)+nz*(end.y-m.y))/max(.05,length)
   if facing<-.15 or length>84:continue
   # A doorway or garage points first into the yard, before turning to the lane.
   reach=min(2.1,max(.35,length-width/2-.32))
   nose=Point(m.x+nx*reach,m.y+nz*reach)
   options=[end]
   if length>width/2+4:
    options.extend(line.interpolate(max(0,min(line.length,t+shift)))for shift in (-5,5))
   for dst in options:
    d=nose.distance(dst)+reach
    weight=(d+3*(1-facing)+max(0,5-w)+(.9 if i==side and w<8 else 0)
            +(.75 if not end.equals(dst)else 0)+(11 if typ=='p'else 0)
            -(5.2 if street and street==streets[streetkey][0]else 0))
    if choices and weight>=choices[0][0]:continue
    path=LineString([m,nose,dst])if reach>.6 else LineString([m,dst])
    if not built.free(path,key,.58)or path.intersection(poly).length>.06:continue
    choices=[(weight,i,path,streetkey)]
 if not choices:
  if primary:issues['no_entrance'].append([key,area,loc])
  return
 _,i,path,streetkey=choices[0]
 b['front']=i
 if b['kind']in HOME and b['kind']!='block' and b['front']!=b['streetSide']:
  span=faces[side][-1]
  values=[None]*4;values[side]=max(2,min(5,round(span/(2.33 if b['kind']=='house'else 2.84))))
  b['windows']=values
 if path.length<streets[streetkey][1]*.5+.45:return
 width=2.86 if b['kind']in {'garage','industrial','farm'}else 1.7 if b['kind']in {'block','public','shop'}else 1.13
 plan['paths'].append([width,points(path.simplify(.31).coords),'d'if width>2 else 'p'])
def access():
 global built,road_index,street_space,walk_space
 built=Local((key,Polygon(a['p'])) for key,a in buildings.items())
 road_index=Local((key,LineString(s[3]))for key,s in streets.items())
 street_space=Local((key,road.buffer(streets[key][1]/2+.49,quad_segs=3))
                    for key,road in road_index.rows)
 for key,b in buildings.items():approach(key,b)
 for a,w,t,q in getattr(src,'PATHS',[]):
  plan['paths'].append([w,trace(a,q),t])
 walk_space=Local((i,LineString(p).buffer(w/2+.52,quad_segs=3))for i,(w,p,_)in enumerate(plan['paths']))
def plot(kind,g,minimum=1.5):
 for p in parts(g,'Polygon'):
  if p.area<minimum:continue
  if p.interiors:
   for tri in sh.constrained_delaunay_triangles(p).geoms:plot(kind,tri,.1)
   continue
  pointset=ring(p.simplify(.16))
  if len(pointset)>2 and Polygon(pointset).is_valid:plan['plots'].append([kind,pointset])
def fences_and_yards():
 guard=Local((i,g.buffer(.55,join_style='mitre'))for i,g in built.rows)
 # Limit posts to visible sides of the shared boundaries. No gate across
 # a thru route, a garage or a path, including footpaths from the base map.
 segments=[];buffered={}
 def add_fence(kind,line,hue=None,high=None,opened=True,owner=None):
  allowed=street_space.trim(guard.trim(line))
  for allowed_part in parts(allowed,'LineString'):
   occupied=[]
   l,t,r,b=allowed_part.bounds
   index=[(i,j)for i in range(int((l-1)//32),int((r+1)//32)+1)for j in range(int((t-1)//32),int((b+1)//32)+1)]
   for cell in index:occupied.extend(buffered.get(cell,[]))
   item=allowed_part
   for k in sorted(set(occupied)):
    if (not owner or owner!=segments[k][0]) and segments[k][1].intersects(item):item=item.difference(segments[k][1])
   for part in parts(item,'LineString'):
    if part.length<1.24:continue
    height=high or HEIGHT[kind]
    props=[height]+([hue]if hue else [])
    visible=walk_space.trim(part)
    for rem in parts(visible,'LineString'):
     if rem.length<1.24:continue
     pts=points(rem.simplify(.20).coords)
     if len(pts)>1 and dist(pts[0],pts[-1])>.38:
      plan['fences'].append([FENCES[kind],pts,*props])
      sid=len(segments);segments.append((owner,rem.buffer(1.27,quad_segs=2)))
      for cell in index:buffered.setdefault(cell,[]).append(sid)
    if opened:
     cuts=[g for _,g in walk_space.query(part)if part.intersects(g)]
     if not cuts:continue
     for hole in parts(part.intersection(unary_union(cuts)),'LineString'):
      if 1.58<hole.length<5.3 and hole.length-dist(hole.coords[0],hole.coords[-1])<.08:
       if not guard.free(hole,gap=.5):continue
       plan['wickets'].append([FENCES[kind],points([hole.coords[0],hole.coords[-1]]),*props])
 for area,t,p in getattr(src,'SURFACES',[]):
  plot(t,Polygon(trace(area,p)))
 for area,kind,p,h,c in getattr(src,'BOUNDARIES',[]):
  q=trace(area,p)
  add_fence(kind,LineString(q),c,h)
 for key,kind,p in plots:
  if kind=='-':continue
  g=Polygon(p)
  if not g.is_valid:issues['boundary'].append(key);continue
  building=Polygon(buildings[key]['p']);a=building.centroid
  yard=g.intersection(building.buffer(3.3,join_style='mitre'))
  plot('yard',street_space.trim(yard),10)
  if g.area>300 and kind!='n':
   if g.area>950 and buildings[key].get('archive'):plot('grass',street_space.trim(g),120)
   # Mix open plots with fully enclosed enclosures. Close the perimeter
   # only where the aerial footprint is sufficiently legible.
  if kind=='n':continue
  typ=kind[0];seed=Random(key)
  height=round(HEIGHT[typ]+seed.uniform(-.09,.11),2)
  if not g.exterior.is_ccw:p=p[::-1]
  q=p if len(kind)>1 and kind[1]=='-'else p+p[:1]
  # Segment-wise clipping also accepts closed polygons with just one exit.
  for a,b in zip(q,q[1:]):
   line=LineString([a,b])
   edge=typ
   if typ in 'mpw'and line.distance(building)>17:edge='t'if typ=='m'else 'b'
   add_fence(edge,line,high=height if edge==typ else HEIGHT[edge],owner=key)
 for kind,p in garden:
  piece=guard.trim(street_space.trim(Polygon(p)))
  plot(kind,walk_space.trim(piece),3.5)

def planting():
 walls=Local((i,LineString(row[1]))for i,row in enumerate(plan['fences']))
 crowd=[]
 lights=[]
 def lamp(x,z,h):
  plan['lamps'].append([round(x,2),round(z,2),h]);lights.append((x,z))
 def available(p,pad):
  return (built.free(p,gap=pad) and street_space.free(p,gap=.19)
          and walk_space.free(p,gap=.25)and walls.free(p,gap=.33))
 for area,lbl,coords in getattr(src,'POLES',[]):
  for x,z in trace(area,coords):
   p=Point(x,z)
   if available(p,1):lamp(x,z,lbl)
 for key,line in road_index.rows:
  name,width,kind,_=streets[key]
  if name not in src.LIGHTING or width<2.65:continue
  interval,side=src.LIGHTING[name]
  for k in range(int((line.length+interval*.61)//interval)):
   # Stay on one side unless a gateway, fence or crossing interferes.
   for shift,dx in ((.37,1.26),(.29,1.04),(.55,1.02),(.21,1.97),(.36,2.04),(.39,-1.28)):
    t=min((k+shift)*interval,line.length)
    m=line.interpolate(t)
    if not (-41800<m.x<-39300 and 20524<m.y<22955):continue
    if built.free(m,gap=43):continue
    if min((a-m.x)**2+(b-m.y)**2 for a,b in lights)<(interval*.48)**2:continue
    a=line.interpolate(max(0,t-3));b=line.interpolate(min(line.length,t+3))
    norm=((width/2+abs(dx))*side*(1 if dx>=0 else -1))/a.distance(b)
    x=m.x+(b.y-a.y)*norm;z=m.y-(b.x-a.x)*norm
    p=Point(x,z)
    if not available(p,1.5):continue
    lamp(x,z,6.8 if interval<=48 else 6.42 if interval<=64 else 6.03);break
 nearby=Local((i,Point(q))for i,q in enumerate(lights))
 for area,q in src.TREES+[('K',CROWNS)]:
  rng=Random(str(q))
  for x,z,h,kind in q:
   p=Point(at(area,x,z))
   if q is CROWNS and any(c.distance(p)<4.5 for c in crowd):continue
   if available(p,max(1.7,h*.18)) and nearby.free(p,gap=1.9):
    if q is not CROWNS:crowd.append(p)
    plan['trees'].append([*pt(p.coords[0]),h,kind,rng.randint(0,5)])
 for area,p in getattr(src,'OPEN',[]):plan['clear'].append(trace(area,p))
def landmarks():
 plan['solids']=[]
 plan['timber']=[]
 for x,z,w,d,angle,h,tint in src.TIMBER:
  p=quad('K',x,z,w,d,angle)
  plan['solids'].append(p)
  plan['timber'].append([h,tint])
 plan['solids']+=[
  quad('K',1315.816,1349.214,1.11,1.11,154),
  quad('K',1008.318,1494.712,.76,.65,160),
  quad('K',1008.096,1494.1,5.49,.58,160),
  quad('K',1004.891,1496.303,2.17,.15,122.55),
  quad('K',1011.967,1493.729,2.17,.15,197.45)]
def inspect():
 for key,g in built.rows:
  b=buildings[key];district='B'if b['village']==B else 'K'
  code=local(g.centroid.coords[0],district)
  for k,a in built.query(g,.2):
   if key<k and (a.intersects(g)or a.distance(g)<.12):
    issues['collisions'].append([district,code,key,local(a.centroid.coords[0],district),k,round(g.intersection(a).area,2)])
  for i,road in road_index.query(g,4):
   clearance=round(road.distance(g)-streets[i][1]/2,2)
   if clearance<.03:
    issues['obstructions'].append([district,code,key,i,clearance])
 for k,(g,t) in src_footprints.items():
  if k in claimed:continue
  district='B'if g.centroid.x<-42000 else 'K'
  issues['unclaimed'].append([district,k,local(g.centroid.coords[0],district),t.get('addr:street'),t.get('addr:housenumber')])
 for n,(w,q,s)in enumerate(plan['paths']):
  for k,b in built.query(LineString(q)):
   if b.intersection(LineString(q)).length>.08:issues['paths'].append([n,k])
 print('Surveyed OSM',len(claimed),'/',len(src_footprints))
 for area,nm in VILLAGE.items():
  items=[a for a in buildings.values()if a['village']==nm]
  print(nm,len(items),'archival',Counter(a.get('archive')for a in items if 'archive'in a),
       'addressed',sum('address'in a for a in items),'categories',dict(Counter(a['kind']for a in items)))
 print('Plan', {k:len(a)for k,a in plan.items()})
 print('Review', {k:len(a)for k,a in issues.items()})
 write(W/'inspect.json',issues)

if __name__=='__main__':
 src_footprints,base_roads=extract()
 osm_keys=list(src_footprints);osm_index=sh.STRtree([g for g,t in src_footprints.values()])
 plan={k:[]for k in ('buildings','roads','paths','fences','wickets','trees','plots','lamps','clear')}
 buildings={};claimed=set();sites={};plots=[];garden=[];streets={};amend={};segments={}
 issues={s:[]for s in ('collisions','obstructions','no_entrance','unclaimed','boundary','paths')}
 setup_roads()
 parse()
 plan['buildings']=list(buildings.values())
 access()
 fences_and_yards()
 planting()
 landmarks()
 inspect()
 write(W/'draft.json',plan)
 write(W/'roads.json',amend)
 write(W/'segments.json',segments)
 if '--finish'in sys.argv:
  assert not any(issues.values()),'See inspect.json'
  write(OUT/'west_komar_plan.json',plan)
