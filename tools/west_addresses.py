"""Виды на подписанные дома и отдельный указатель архивных построек."""
from pathlib import Path
import json, math, re
from shapely import LineString, Point, Polygon, STRtree
from west_album import SITES, anchor, yard_index, archive_note

SRC = Path(__file__).resolve().parents[1] / 'src'
def plan(name):
    return json.loads((SRC / ('west_'+name+'_plan.json')).read_text('utf8'))

def catalogue():
    # IDs such as К7з in the survey describe a back yard, not a house number.
    kry = plan('kryazh')
    names = {'Б':'Береговая', 'Ц':'Центральная', 'К':'Калинина', 'Л':'Лесная'}
    plots = [{'p':p} for _,_,p in kry['other']]
    for tag, *_, p, door in kry['homes']:
        row = {'p':p,'front':0,'village':'Кряж'}
        # The map does not label the houses in the two gaps on Tsentralnaya.
        if not tag.endswith('з') and tag not in ('Ц7','Ц21а'):
            row['address'] = names[tag[0]]+', '+tag[1:].upper()
        plots.append(row)
    trees = []
    for name in SITES:
        if name in ('ant','kryazh','lines','roads'):continue
        a = plan(name)
        plots.extend(a.get('buildings',[]))
        plots.extend({'p':p} for p in a.get('solids',[]))
        trees.extend(a.get('trees',[]))

    hulls = [Polygon(b['p']) for b in plots]
    # Try the street facade first. Look down from over the front garden where
    # a neighbour or a row of poplars would completely hide a ground view.
    hulls.extend(Point(x,z).buffer(min(3.2,.27*h),quad_segs=3)
                 for x,z,h,*_ in trees if h>4.5)
    index = STRtree(hulls)
    def camera(i,b):
        p = b['p']
        front = b.get('streetSide')
        if front is None:front = b.get('front')
        if front is None:
            front = max(range(len(p)),key=lambda k:math.dist(p[k],p[k-1]))-1
        (x,z),(u,v) = p[front],p[(front+1)%len(p)]
        cx,cz = (x+u)/2,(z+v)/2
        # The outward normal turns clockwise from north.
        if hulls[i].exterior.is_ccw:
            heading = math.atan2(v-z,u-x)
        else:
            heading = math.atan2(v-z,u-x)+math.pi
        height = b.get('height') or (b.get('levels') or 1)*3.0+1.8
        span = max(13,min(37,math.dist((x,z),(u,v))*1.2+5),height*1.55)
        for distance,turn in ((1,10),(1,-12),(1,0),(.85,29),(.85,-29),(.69,0),(.63,-43),(.63,43),(.46,0)):
            a = heading+math.radians(turn)
            dx,dz = math.sin(a),-math.cos(a)
            d = span*distance
            end = cx+dx*d,cz+dz*d
            ray = LineString([(cx+dx*.5,cz+dz*.5),end])
            if all(n==i for n in index.query(ray,predicate='dwithin',distance=1.25)):
                break
        else:
            # A courtyard entirely surrounded by trees or taller housing.
            d = span*.95
            a = heading+.19
            end = cx+math.sin(a)*d,cz-math.cos(a)*d
            height = max(height,21)
        lift = max(7.5,height+.36*d)
        pitch = -math.degrees(math.atan2(lift-min(6,height*.48),d+1.8))
        return [round(q,2) for q in (*end,lift,(180+math.degrees(a))%360,pitch,60)]
    result = {}
    for i,b in enumerate(plots):
        if not (b.get('address') and b.get('village')):continue
        addr = re.sub(r'\bулица\b','',b['address'],flags=re.I).strip().replace(' ,',',')
        village = b['village']
        label = b.get('name') or ''
        # The former village has its own plan. Today's postal addresses
        # on the west side of Beregovaya belong to Andryukovo.
        if village == 'Голубята':
            village = 'Андрюково'
            label = 'Голубята' + (' · '+label if label else '')
        key = (village,addr.lower().replace('ё','е'))
        # Where the same number marks a house and a shed keep the house.
        weight = (b.get('kind') not in ('shed','bath','barn','garage'),hulls[i].area)
        if key not in result or weight>result[key][0]:
            result[key] = (weight,[village,addr,label,camera(i,b)])
    rows = [result[k][1] for k in sorted(result)]
    (SRC/'west_addresses.json').write_text(json.dumps(rows,ensure_ascii=False,separators=(',',':'))+'\n','utf8')
    print(len(rows),'addresses',len(set(r[0] for r in rows)),'settlements')

    # A plan index can point to a house or a small outbuilding.
    # Keep it separate from house numbers, in the same order as the album.
    stops = json.loads((SRC/'west_stops.json').read_bytes())
    pins = {anchor(v):v['pose'][:2] for n in SITES
            for v in json.loads((SRC/f'west_{n}_views.json').read_bytes()) if anchor(v) in stops}
    locate = yard_index(pins)
    restored = {}
    for i,b in enumerate(plots):
        if not b.get('archive'):continue
        name = locate(b)
        if not name:
            if SRC == Path(__file__).resolve().parents[1]/'src':raise ValueError(('missing pin', b['id']))
            continue
        restored.setdefault(name,[]).append([archive_note(b),camera(i,b)])
    (SRC/'west_archive.json').write_text(json.dumps(restored,ensure_ascii=False,separators=(',',':'))+'\n','utf8')
    print(sum(map(len,restored.values())),'archive items',len(restored),'places')
if __name__=='__main__':
    catalogue()
