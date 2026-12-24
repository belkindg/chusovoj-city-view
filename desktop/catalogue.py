"""Binary navigation, name index and position catalogue for the offline viewer."""
from pathlib import Path
import json,struct,math,re,sys
import numpy as np
import shapely as sh
root=Path(__file__).resolve().parents[1]
out=root/'.build/dec19-desktop'
d=json.loads((out/'info.raw').read_text('utf8'))
phase={'past':3,'1980':1,'1990':2,'today':4,'semya':8,'lenta':16,'2025':32,'historic':0x100000,'modern':0x200000}
rooms={r['id']:r for r in d['rooms']}
panoramas=[
 dict(title='Чусовой с высоты',subtitle='Панорама долины · Старый город и ЧМЗ',x=185,z=1040,heading=16,pitch=-10,fov=57,fly=218,aliases='река чусовая мост завод старый город'),
 dict(title='Над рекой Чусовой',subtitle='От железнодорожного моста к заводу',x=762,z=489,heading=292,pitch=-6,fov=54,fly=86,aliases='старый город мост чмз'),
 dict(title='Новый город с высоты',subtitle='Микрорайоны, парк и река',x=1200,z=3640,heading=343,pitch=-18,fov=60,fly=278,aliases='новый город чусовой парк'),
 dict(title='Горизонт Урала',subtitle='Вид на долину Чусовой с высоты 950 м',x=-2240,z=2740,heading=48,pitch=-16,fov=58,fly=950,aliases='город чусовой вид сверху дальняя панорама горы урал'),
]
source=d['spots']
keys=['Дворец металлургов','КДЦ · фонтан','Вокзал Чусовская','Парк культуры и отдыха «Ермак»','Такман',
      'Подвесной мост','Шахта Скальная','Городская больница','Лисьи Гнёзда','Углежжение','Улица Чайковского','Космонавтов, 10',
      'Лямино','ЧМЗ-1 · участок № 19','Семья (Лента)','ЧМЗ · Мартеновское отделение','Южная · заводской тупик','Мостовая · под железнодорожным мостом']
order=[panoramas[0],next(s for s in source if s['title']==keys[0]),panoramas[2]]
for key in keys[1:]:
 found=next((s for s in source if s['title']==key),None)
 if found:order.append(found)
order+=panoramas[1:2]+panoramas[3:]
# Put one pin per settlement and industrial site on the overview.
for s in source:
 if s.get('areaPin') and s not in order:order.append(s)
priority=len(order)
for s in source:
 if s.get('periods'):
  order.append({**s,'title':'ПКиО · конец 1980-х','subtitle':'Ермак · аттракционы','park':'1980'})
  order.append({**s,'title':'ПКиО · 1990-е','subtitle':'Ермак · аттракционы','park':'1990'})
  order.append({**s,'title':'Ермак · после 2023 года','subtitle':'Парк после благоустройства','park':'today','x':909,'heading':181,'pitch':5,'fov':46})
 if s.get('shop'):
  for title,tag in [('Семья','semya'),('Лента','lenta'),('Пятёрочка','2025')]:
   order.append({**s,'title':title+' · 50 лет ВЛКСМ, 2В/1','shop':tag})
added=set(map(id,order))
order.extend(s for s in source if id(s) not in added)
# Keep inspection views after normal address matches and off the overview pins.
if not any(s.get('entryAlbum') for s in source):
 order.extend(json.loads((root/'src/entrance_views.json').read_text('utf8')))

def walking_water(rows):
 # Only the carriageway itself is traversable over a pipe or a ford.
 # Keep both shores blocked outside the road, as in westWaterCrossing().
 slots=[]
 for _,x,z,width,angle,_ in json.loads((root/'src/west_roads.json').read_bytes())['drains']:
  c,s=math.cos(angle),math.sin(angle)
  slots.append(sh.Polygon([(x+c*u-s*v,z+s*u+c*v) for u,v in
                           ((-6,-width/2),(6,-width/2),(6,width/2),(-6,width/2))]))
 cuts=sh.union_all(slots)
 for rings in rows:
  xy=[np.asarray(r).reshape(-1,2) for r in rings]
  if not rings or len(xy[0])<3 or xy[0][:,0].min()>cuts.bounds[2]:
   yield rings
   continue
  poly=sh.Polygon(xy[0],xy[1:])
  if not poly.intersects(cuts):
   yield rings
   continue
  for part in sh.get_parts(poly.difference(cuts)):
   if part.geom_type=='Polygon':
    yield [list(map(list,list(r.coords)[:-1])) for r in [part.exterior,*part.interiors]]

d['water']=list(walking_water(d['water']))

def pts(points):
 if points and not isinstance(points[0],list):points=list(zip(points[::2],points[1::2]))
 u(len(points))
 if points:f.write(np.asarray(points,dtype='<f4').reshape((-1,2)).tobytes())
def u(n):f.write(struct.pack('<I',n))
def floats(*v):
 assert all(math.isfinite(a)for a in v),v
 f.write(struct.pack('<'+'f'*len(v),*v))
def string(s):
 s=str(s or '').strip()
 b=s.encode('utf-16-le')
 u(len(b)//2);f.write(b)
def url(s):
 return s if (s or '').startswith(('http://','https://')) else ''
def save(f):
 u(0x31485543);u(len(order));u(priority)
 for s in order:
  room=rooms.get(s.get('studio'),{})
  s0=' '.join(str(s.get(k)or '')for k in ['title','subtitle','aliases','search'])
  # Optional short map caption follows the searchable string. Keep the guide's field layout.
  if s.get('village'):s0+='\x1d'+s['village']
  if s.get('areaPin'):s0+='\x1f'+s['areaPin']
  if s.get('surveyView'):s0+='\x1e'+s['surveyView']
  string(s['title']);string(s.get('subtitle'));string(s0)
  x=s['x'];z=s['z']
  if not s.get('garden'):
   x+=s.get('offsetX',0);z+=s.get('offsetZ',0)
  floor=room.get('base',s.get('floor',-5000))
  fly=s.get('fly',0)
  if s.get('aerial') and not fly:fly=-1
  floats(x,z,floor,s['heading'],s.get('pitch',-2.5 if not fly else 0),s.get('fov',64),fly,1.57 if s.get('garden') else s.get('viewLift',1.7))
  u(phase.get(s.get('park'),0)|phase.get(s.get('shop'),0)|phase.get(s.get('era'),0))
  u(room.get('phase',0))
 u(len(d['cards']))
 for key,label,info,use,style,year,center,ring,panorama,sourceUrl in d['cards']:
  string('Ленина, '+str(label) if str(label).isdigit() else label)
  string(' · '.join(str(m)for m in [info,year]if m))
  string(use or style)
  string(url((panorama or {}).get('url')))
  string(url(sourceUrl))
  floats(*center[:2]);pts(ring or [])
 u(len(d['rings'])+len(d['water']))
 for mask,poly in d['rings']:
  u(mask);u(len(poly))
  for ring in poly:pts(ring)
 for poly in d['water']:
  u(0x80000000);u(len(poly))
  for ring in poly:pts(ring)
 u(len(d['roads']))
 for title,route,*era in d['roads']:
  # Reuse the optional suffix convention of the place labels.
  string(title+('\x1f'+era[0] if era else ''));pts(route)
 u(len(d['bridges']))
 for br in d['bridges']:floats(*br)
 pts(d['walk']);floats(*d['bounds'])
 # Plot 19 has two storeys at the same plan coordinates. Preserve the
 # surveyed walls, openings and furniture on each storey independently.
 plot=d['plot'];h=plot['H'];st=h['flight'];step=h['entry']
 u(19)
 floats(*plot['origin'],plot['base'],plot['C'],plot['S'],h['floor'],h['upper'],h['west'],h['east'])
 floats(st['head'],st['foot'],st['outer'],st['inner'],h['mezzanine']['edge'],h['mezzanine']['wall'])
 floats(step['deck'],step['tread'],step['rim'],step['low'],step['split'],step['base'])
 floats(h['ridge'],(h['ridge']-h['eave'])/h['over'],h['roofGap'],h['landing']['flat'],h['landing']['balLeft'],h['landing']['back'])
 u(len(plot['rects']))
 for rect in plot['rects']:floats(*rect)
 pts(plot['channel']);pts(plot['rim'])
 u(len(plot['beds']))
 for bed in plot['beds']:pts(bed)
 # The photographer's eye can be low or beyond the balcony rail. The
 # standing position and storey stay on the floor even for those shots.
 poses=[(i,p) for i,p in enumerate(order) if p.get('garden')]
 u(len(poses))
 for i,p in poses:
  u(i);u(int(bool(p.get('top'))));floats(p.get('offsetX',0),p.get('offsetZ',0))
with open(out/'guide.bin','wb')as f:save(f)
print('Guide',len(order),'poses,',len(d['cards']),'cards,',len(d['roads']),'street outlines')
if 'guide' in sys.argv:sys.exit()
# Spatially order rendered floor candidates. The reader pages in only nearby cells.
src=out/'walk.bin'
assert src.stat().st_size%40==0
v=np.memmap(src,'<f4','r',shape=(src.stat().st_size//40,10))
if (out/'walk2.bin').stat().st_size:
 v=np.concatenate([v,np.fromfile(out/'walk2.bin',dtype='<f4').reshape(-1,10)])
x,z=v[:,0:9:3],v[:,2:9:3]
cx=np.floor(x.mean(axis=1)/16).astype('i4')
cz=np.floor(z.mean(axis=1)/16).astype('i4')
idx=(cx+2048)*4096+(cz+2048)
huge=(np.ptp(x,axis=1)>22)|(np.ptp(z,axis=1)>22)
idx[huge]=0
order=np.argsort(idx,kind='stable')
tags=idx[order]
start=np.flatnonzero(np.r_[True,tags[1:]!=tags[:-1]])
table=np.array([tags[start],start,np.diff(np.r_[start,len(order)])],dtype='<u4').T.copy()
with open(out/'paths.bin','wb')as f:
 u(0x31485543);u(len(table));u(len(order))
 table.tofile(f)
 for i in range(0,len(order),200000):v[order[i:i+200000]].tofile(f)
print('Navigation',len(table),'bins,',len(order),'triangles,',int(huge.sum()),'crossing multiple bins')

