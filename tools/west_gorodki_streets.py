"""Привязка уличных деталей Городков к осям дорог и плану дворов.

Подъёмы, подросшие деревья и повороты пешеходной дорожки видны на
воздушной панораме Яндекса 1414485986_646842595_23_1759061860.
Пешеходные зоны Мира и спуска к Заводской указаны в закупке
https://zakupki.kontur.ru/0856600010921000031 .
Ворота школы и Центра ремёсел сверены с натурными фотографиями
https://bezbarierov.permkrai.ru/node/24383 и /node/24450 .
Снимки настила и обочины Карла Маркса есть в объявлении
https://onrealt.ru/poselok-verkhnechusovskie-gorodki/kypit-dom/86926673 .
Опоры и обрезанные деревья на Ф. Энгельса видны в уличной хронике
https://static1-repo.aif.ru/1/b4/2110617/c/bf4b70e3540bfa51ec50c7fc1d1f5f9e.jpg .

Габариты маршей и положение отдельных малых деталей оценочные.
Мостки ставятся на реальных подходах к калиткам, адресная маркировка
берётся с соответствующих домов. Большая часть оград, ящиков и
подводов восстановлена по образцам на улицах посёлка.
"""
from collections import defaultdict
import json
from math import dist, hypot, sin, cos, pi
from random import Random
from pathlib import Path
from shapely import Point, LineString, Polygon, STRtree, box
from shapely.ops import substring, nearest_points

R = Path(__file__).resolve().parents[1]
W = R / '.build/dec24-glades'


def read(file):
    return json.loads(file.read_text(encoding='utf-8-sig'))


def xy(p):
    return [round(p.x, 3), round(p.y, 3)]


def coords(line):
    return [[round(x, 3), round(y, 3)] for x, y in line.coords]


def parts(shape):
    if shape.geom_type == 'LineString':
        if shape.length > .05:
            yield shape
    elif hasattr(shape, 'geoms'):
        for child in shape.geoms:
            yield from parts(child)


def axes(plan):
    # При подгонке дорожной сети координаты крайних узлов иногда
    # сдвигаются. Уточнённые оси доступны и до, и после пересборки дорог.
    spec = read(Path(__file__).with_name('west_gorodki_roads.json'))
    primary = [row for _,_,row in spec['ways']]
    known = {row[4] for row in primary}
    district = box(-42450,11950,-39320,15480)
    context = [q for q in read(R/'src/west_roads.json')['roads']
               if q[4] not in known and district.intersects(LineString(q[3]))]
    local = [[*a[:4],'g'+str(i)] for i,a in enumerate(plan['roads'])]
    return primary + context + local, spec['pads']


def cut(line, tree, allowance=.0):
    for i in tree.query(line, predicate='dwithin', distance=allowance):
        obj = tree.geometries[i]
        line = line.difference(obj.buffer(allowance) if allowance else obj)
    return line


def frontage(plan,uv):
    # Энгельса 40, угол Куйбышева (местная хроника 2023 г.) и
    # Железнодорожная 4 (публичный снимок фасада со стороны палисада).
    for rows in (plan['fences'],plan['wickets']):
        gate=rows is plan['wickets']
        for q in rows:
            p=q[1]
            u,v=uv(*LineString(p).centroid.coords[0])
            if 713<u<744 and 875.94<v<876.55:
                q[0],q[2],q[3]=('metal',1.51,'#793e37') if gate else ('picket',1.24,'#948b80')
            elif 670<u<706 and 893.13<v<893.94:
                q[0],q[2],q[3]='metal',1.16,'#466c5f'
            elif 1709<u<1715 and 335<v<354 and q[0]=='metal':
                q[0],q[2],q[3]='picket',1.17,'#aca798'


def apply_streets(plan):
    from west_gorodki import xz, uv
    if 'streets' in plan:
        return plan
    data = plan['streets'] = dict(walks=[], stair=[], wires=[], boxes=[], ditches=[], decks=[])
    frontage(plan,uv)
    net,pads = axes(plan)
    centre = [LineString(a[3]) for a in net]
    edge = [l.buffer(a[1]*.5) for a, l in zip(net, centre)]
    veh = STRtree([e for e,a in zip(edge,net) if a[2]!='p'])
    edge.extend(Polygon(p).buffer(0) for kind,p in pads)
    allroads = STRtree(edge)
    homes = STRtree([Polygon(q['p']).buffer(0) for q in plan['buildings']])
    names = [i for i,r in enumerate(net) if r[0] and r[2]!='p']
    named = STRtree([centre[i] for i in names])
    # Существующие тротуары по Мира и от перекрёстка к конечной.
    # Никаких плит и бортовых камней поверх поперечных улиц.
    for i, (n,w,t,p,osm) in enumerate(net):
        if str(osm) in {'711398522','1442011905','711398527','1442013030','g29'}:
            for line in parts(cut(centre[i],veh,.2)):
                if line.length>2:
                    data['walks'].append([w,coords(line)])
        if str(osm)=='g31':
            # На аэропанораме 1414485986_646842595_23_1759061860
            # светлая полоса из двух плеч. Ступени — на нижней, крутой
            # части от Солнечной до домов на Заводской (перепад около 16 м).
            for line in parts(cut(centre[i],veh,.32)):
                if line.length>9:
                    data['stair'].append(coords(line.simplify(.12)))
    data['walks'].append([1.56,[xz(1443.92,725.13),xz(1454.01,725.64)]])
    # У входа в центр ремёсел с Пролетарского переулка.
    for left,right in [(1208.1,1233.10),(1239.14,1263)]:
        plan['fences'].append(['mesh',[xz(left,1020),xz(right,1020)],1.71,'#697876'])
    plan['fences'].append(['custom',[xz(1234.9,1020),xz(1239.14,1020)],1.72,'#3975be'])
    plan['plots'].append(['gravel',[xz(u,v) for u,v in [(1231.72,1014.1),(1240.9,1014.12),
                         (1239.15,1020.4),(1234.9,1021.04),(1233.2,1021.04)]]])
    for q in plan['trees']:
        u,v=uv(*q[:2])
        if 1238.8<u<1239.21 and 1016.8<v<1017.21:q[:2]=xz(1242.3,1017.1)
    for q in plan['paths']:
        if dist(q[1][0],xz(1234,1014.85))<.1:q[1][0]=xz(1234,1014.08)
    # Сохранившаяся узкая тропа западнее магазина на Энгельса.
    plan['paths'].append([.89,[xz(u,v) for u,v in [(568.72,880.2),(577.25,880.13),
        (586.93,880.67),(602.24,880.34),(611.6,880.26),(622.31,880.14),(631.59,879.85),
        (643.3,879.8),(652.18,879.72),(663,879.37),(674.7,879.14),(684,879.18)]],'d'])
    clear_fences(plan,allroads,homes)
    walls = STRtree([LineString(q[1]) for q in plan['fences']+plan['wickets']])
    approaches(plan,allroads,homes,walls,data,net,centre,named,names,edge)
    paths = STRtree([LineString(q[1]).buffer(q[0]*.5) for q in plan['paths']])
    # Ограничения уличной полосы с учётом реальных выездов и ворот.
    forbidden = [(allroads,.68),(paths,.34),(walls,.46),(homes,1.4),
                 (STRtree([LineString(q) for q in data['ditches']]),.84),
                 (STRtree([Point(*(q[:2])) for q in plan['trees']]),1.08),
                 (STRtree([Point(*q['pose'][:2]) for q in read(R/'src/west_gorodki_views.json')]),1.12)]
    poles=[]
    sequences=defaultdict(list)
    source = plan['lamps'] + [[*xz(u,v),7.14] for u,v in
                             [(1426.6,729),(1426.7,771),(1427,808),(1426.6,913),
                              (1426,877),(1425.7,840),(716.2,877.6),(758,878.7),
                              (800.5,878.22),(840,878.7),(670,877.6),(623.3,878.5),(582.8,879.2)]]
    for j,(x,z,h,*_) in enumerate(source):
        u,v=uv(x,z)
        ornate = abs(u-1446)<.5 and 729<v<840
        explicit=None
        if 1418<u<1429 and 722<v<980: explicit='улица Победы'
        if 715<u<854 and 874<v<880 or 572<u<693 and 875<v<881: explicit='улица Ф.Энгельса'
        i=names[named.nearest(Point(x,z))] if not explicit else min(
            (j for j in names if net[j][0]==explicit),key=lambda j:centre[j].distance(Point(x,z)))
        way=centre[i]
        d=way.project(Point(x,z))
        def roadside(t):
            a=way.interpolate(max(0,t-.8))
            b=way.interpolate(t+.8)
            k=max(.001,a.distance(b))
            return way.interpolate(t), (a.y-b.y)/k, (b.x-a.x)/k
        mid,nx,nz=roadside(d)
        side = 1 if (x-mid.x)*nx+(z-mid.y)*nz>0 else -1
        margin = net[i][1]*.5
        delta = mid.distance(Point(x,z))-margin
        saved = None
        def allowed(p):
            return all(len(tree.query(p,predicate='dwithin',distance=r))==0 for tree,r in forbidden) and all(
                abs(q[0]-p.x)>4 or hypot(p.x-q[0],p.y-q[1])>4 for q in poles)
        if ornate or (allowed(Point(x,z)) and (delta>.7 or delta<0)):
            saved=Point(x,z)
        elif -4<delta<6:
            for off in [0,-1.6,1.6,-3,3,-5,5,-7,7,-9,9]:
                s=d+off
                if s<0 or s>way.length: continue
                m,rx,rz=roadside(s)
                for width in [margin+1.26,margin+2.3,margin+.92]:
                    p=Point(m.x+rx*width*side,m.y+rz*width*side)
                    if allowed(p):
                        saved=p
                        break
                if saved is not None: break
        if saved is None: continue
        d=way.project(saved)
        mid,nx,nz=roadside(d)
        dx,dz=mid.x-saved.x,mid.y-saved.y
        length=max(.01,hypot(dx,dz))
        kind=2 if ornate else (1 if explicit or length-margin<6.2 and h>=6.1 else 0)
        row=[*xy(saved),h,kind,round(dx/length,4),round(dz/length,4)]
        poles.append(row)
        if kind==1:
            sequences[i,side].append((d,row))
    plan['lamps']=poles
    # Школьные калитки получают индивидуальные трубчатые створки.
    data['school']=[]
    for wicket in plan['wickets']:
        if wicket[0]=='mesh':
            data['school'].append(wicket[1:])
            wicket[0]='custom'
    # Оставляем разрывы у площадей, длинных прогонов и капитальных крыш.
    for seq in sequences.values():
        seq.sort()
        for (_,p),(_,q) in zip(seq,seq[1:]):
            seg=LineString([p[:2],q[:2]])
            if 7<seg.length<62 and not len(homes.query(seg,predicate='dwithin',distance=1.32)):
                data['wires'].append([p,q])
    # Абонентские вводы на наблюдаемых улицах: по кратчайшей видимой
    # линии к углу сруба, в стороне от дорог и высоких пристроек.
    data['drops']=[]
    wired={tuple(q[:2]):q for row in data['wires'] for q in row}
    anchors=STRtree([Point(pt) for pt in wired])
    used=defaultdict(int)
    drives=STRtree([LineString(p).buffer(w*.5)for w,p,*_ in plan['paths'] if w>2.4])
    for i,b in enumerate(plan['buildings']):
        if b['kind'] not in {'house','cottage'} or b.get('custom'):continue
        address=b.get('address','')
        if not any(n in address for n in ['Энгельса','Маркса','Куйбышева','Мира','Железнодорожная',
                                          'Зелёная','Кирова','Чапаева','Солнечная']):continue
        poly=homes.geometries[i]
        candidates=anchors.query(poly,predicate='dwithin',distance=22.6)
        for index in sorted(candidates,key=lambda k:anchors.geometries[k].distance(poly)):
            if used[index]>=2: continue
            pt=anchors.geometries[index]
            corner=min(b['p'],key=lambda point:dist(point,pt.coords[0]))
            near=Point(corner)
            if not 3.15<pt.distance(near)<24:continue
            end=LineString([near,pt]).interpolate(.094)
            line=LineString([pt,end])
            if len(allroads.query(line,predicate='dwithin',distance=.34)): continue
            if len(drives.query(line,predicate='dwithin',distance=.2)): continue
            if any(k!=i for k in homes.query(line,predicate='dwithin',distance=.37)): continue
            if line.intersects(poly): continue
            data['drops'].append([wired[tuple(pt.coords[0])][:3],[*xy(end),round(float(b['height'])+.18,2)]])
            used[index]+=1
            break
    plants(plan,allroads,homes,walls,paths,data,xz)
    return plan


def plants(plan,roads,homes,walls,paths,data,xz):
    # Только полоса застройки вдоль улиц и участки рощи, обращённые к дороге.
    # Снимок 2025 г. показывает высокие тёмные кроны вдоль Комсомольской
    # и ряды берёз выше трассы пешеходного спуска.
    orig = plan['trees']
    points = STRtree([Point(q[:2]) for q in orig])
    posts = STRtree([Point(q[:2]) for q in plan['lamps']])
    camera = STRtree([Point(v['pose'][:2]) for v in read(R/'src/west_gorodki_views.json')])
    reserved = STRtree([Polygon(q).buffer(0) for q in plan.get('solids',[])]+[
        Polygon(q).buffer(0) for k,q,*_ in plan['plots'] if k in {
            'asphalt','gravel','concrete','court','parking','sand'}])
    railing = LineString([xz(u,v)for u,v in [(1475.2,320.9),(1494.9,385.5),(1501.6,448),
        (1501.8,784.2),(1507.7,839.8),(1529.5,929.2),(1613.2,1135.9),(1626.1,1202.3)]])
    ditches=STRtree([LineString(p) for p in data['ditches']])
    buffers=[(roads,.46),(paths,.32),(homes,.76),(walls,.25),(posts,1.02),
             (camera,1.02),(reserved,.16),(ditches,.62)]
    adjust=set()
    for tree,gap in buffers:
        if len(tree.geometries):
            adjust.update(tree.query(points.geometries,predicate='dwithin',distance=gap)[0])
    appended=[]
    new=[]
    def permit(pt,h,i=None):
        if any(len(tree.query(pt,predicate='dwithin',distance=g+.025)) for tree,g in buffers):
            return False
        if h>4 and len(homes.query(pt,predicate='dwithin',distance=.8+.097*h)):
            return False
        if railing.distance(pt)<10.65:return False
        spacing=3.17 if h>7 else 1.63 if h>2 else 1.14
        if any(j!=i for j in points.query(pt,predicate='dwithin',distance=spacing)):return False
        return not any(dist(a,pt.coords[0])<spacing for a in appended)
    # На изменённых осях сдвигаем только стволы, попавшие в проход или наезд.
    for i,q in enumerate(orig):
        if i not in adjust:
            new.append(q)
            continue
        done=False
        for r in [.87,1.51,2.38,3.5,5.2,7.1]:
            for j in range(12):
                t=(i+j*5)*pi/6
                p=Point(q[0]+r*cos(t),q[1]+r*sin(t))
                if permit(p,q[2],i):
                    pos=xy(p);appended.append(pos)
                    new.append([*pos,*q[2:]])
                    done=True
                    break
            if done:break
    rng=Random(241525)
    data['pollards']=[]
    for u,v,h in [(574.6,881.6,2.59),(593.8,881.37,2.41),(603.3,881.25,2.18),
                  (613.7,881.18,2.63),(630.7,881.02,2.46),(650.3,880.91,2.29),
                  (661.5,880.81,2.41),(670.6,880.7,2.8)]:
        p=Point(xz(u,v))
        if permit(p,h):
            data['pollards'].append([*xy(p),h]);appended.append(xy(p))
    def grow(a,b,n,scatter,h1,h2,kinds):
        for j in range(n):
            t=(j+rng.random())/n
            u=a[0]+(b[0]-a[0])*t+rng.uniform(-scatter,scatter)
            v=a[1]+(b[1]-a[1])*t+rng.uniform(-scatter,scatter)
            p=Point(xz(u,v));h=round(rng.uniform(h1,h2),2)
            if permit(p,h):
                pos=xy(p);appended.append(pos)
                new.append([*pos,h,rng.choice(kinds),rng.randrange(6)])
    # По краю тёмной рощи остаются просеки к задним дворам и у опор.
    for a,b,n in [((1251,1341),(1309,1340),12),((1333,1342),(1452,1343),24),
                  ((1373,1233),(1452,1232),16),((1279,1287),(1294,1325),9),
                  ((1392,1218),(1408,1180),8),((1413,1191),(1448,1231),10)]:
        grow(a,b,n,5.8,11.7,17.6,[1,1,1,2])
    for a,b,n in [((1468,963),(1506,979),12),((1491,926),(1488,890),9),
                  ((1474,1016),(1490,1101),14),((1730,876),(1751,861),8),
                  ((1698,890),(1716,870),6),((1727,863),(1739,866),7),
                  ((1438,1197),(1433,1236),8),((1460,1085),(1464,1142),8)]:
        grow(a,b,n,3.57,7.5,14.3,[2,2,0])
    # Поросль вокруг двух площадок спуска, не перекрывающая проход.
    for a,b,n in [((1568,938),(1640,915),25),((1579,972),(1621,960),24),
                  ((1618,971),(1631,1002),13),((1666,910),(1692,886),13),
                  ((1689,924),(1715,906),11),((1718,869),(1748,864),16)]:
        grow(a,b,n,4.32,.96,3.78,[6,5,6])
    # Палисады и редкая кустарниковая полоса на фотографиях частных улиц.
    for a,b,n in [((710,877),(739,877.51),11),((577,878),(598,877.5),7),
                  ((1008,671.1),(1033,671.32),13),((1010,687.9),(1028,687.6),8),
                  ((1710,336),(1709,356),8),((1714,456),(1718,480),9)]:
        grow(a,b,n,.58,.68,1.51,[6])
    plan['trees']=new


def clear_fences(plan,allroads,homes):
    # При сдвиге оси старые входы оказываются на обочине. Отступаем
    # по существующему подходу и переносим обе соседние секции с воротами.
    paths = STRtree([LineString(q[1]) for q in plan['paths']])
    ends = STRtree([Point(q) for _,line,*_ in plan['fences'] for q in [line[0],line[-1]]])
    for _,gate,*_ in plan['wickets']:
        line=LineString(gate)
        if not len(allroads.query(line,predicate='dwithin',distance=.45)): continue
        walk=paths.geometries[paths.nearest(line.centroid)]
        route=walk.project(line.centroid)
        for k in range(1,32):
            d=route-.2*k
            if d<1.38:break
            new=walk.interpolate(d)
            dx,dz=new.x-line.centroid.x,new.y-line.centroid.y
            shifted=LineString([(x+dx,z+dz) for x,z in gate])
            if len(allroads.query(shifted,predicate='dwithin',distance=.63)):continue
            if len(homes.query(shifted,predicate='dwithin',distance=1.19)):continue
            for i,q in enumerate(gate):
                for end in ends.query(Point(q),predicate='dwithin',distance=.17):
                    pt=plan['fences'][end//2][1][-(end%2)]
                    pt[0]=round(pt[0]+dx,3)
                    pt[1]=round(pt[1]+dz,3)
                gate[i]=[round(q[0]+dx,3),round(q[1]+dz,3)]
            break
    result=[]
    for kind,p,h,c,*other in plan['fences']:
        line=LineString(p)
        pieces=cut(line,allroads,.36)
        if line.equals(pieces):
            result.append([kind,p,h,c,*other])
        else:
            for l in parts(pieces):
                if l.length>.67:
                    result.append([kind,coords(l),h,c,*other])
    plan['fences']=result
    plan['wickets']=[q for q in plan['wickets'] if not len(
        allroads.query(LineString(q[1]),predicate='dwithin',distance=.28))]


def approaches(plan,allroads,homes,walls,data,net,centre,named,names,edge):
    # Ближайший участок дороги замыкает каждый подход от крыльца через
    # калитку. Входная площадка у дома сохраняется, как и проезд у ворот.
    original = STRtree([LineString(q[1]) for q in plan['paths']])
    active = {int(original.nearest(LineString(r[1]).centroid)) for r in plan['wickets'] if r[0]!='mesh'}
    # Калитки школы обращены на две стороны улицы. Одна тропа
    # записана от тротуара к школе, вторая от двора на Калинина.
    for style,gate,*_ in plan['wickets']:
        if style!='mesh':continue
        idx=original.nearest(LineString(gate).centroid)
        p=plan['paths'][idx][1]
        k=min((0,-1),key=lambda i:Point(p[i]).distance(LineString(gate)))
        point=Point(p[k]);j=allroads.nearest(point)
        if point.distance(edge[j])<1.36:p[k]=xy(nearest_points(point,edge[j])[1])
    for i,(width,p,t,*_) in enumerate(plan['paths']):
        if i not in active and not (t in {'g','d'} and width>=2.59):
            # У домов вплотную к новой кромке калитка уже не помещается.
            if not (len(p)>=2 and width<1.25 and t in {'p','d','c'} and
                    Point(p[0]).distance(homes.geometries[homes.nearest(Point(p[0]))])<.38):continue
        route=LineString(p)
        start=Point(p[0])
        end=Point(p[-1])
        point=end
        if i not in active and start.distance(homes.geometries[homes.nearest(start)])>.68:
            continue
        j=allroads.nearest(point)
        gap=point.distance(edge[j])
        if gap < .015:
            # Обрезаем конец въезда по краю новой проезжей части.
            pieces=list(parts(cut(route,allroads)))
            if pieces and pieces[0].distance(start)<.02 and pieces[0].length>1.27:
                p[:]=coords(pieces[0])
            continue
        if gap>12:continue
        foot=nearest_points(point,edge[j])[1]
        extension=LineString([point,foot])
        if len(walls.query(extension,predicate='dwithin',distance=.34)) or len(
                homes.query(extension,predicate='dwithin',distance=.32)):continue
        if gap<.2:p[-1]=xy(foot)
        else:p.append(xy(foot))
    # Привязка ящика к одной из стоек, с лицевой стороны ограды.
    anchors=defaultdict(list)
    for i,(style,p,h,c,*_) in enumerate(plan['wickets']):
        if style not in {'picket','wood','metal'}: continue
        a,b=p
        m=LineString(p).centroid
        j=names[named.nearest(m)]
        road=centre[j]
        forward=road.interpolate(road.project(m))
        if m.distance(forward)>16: continue
        ax,az=b[0]-a[0],b[1]-a[1]
        dp=az*(forward.x-m.x)-ax*(forward.y-m.y)
        if abs(dp)<.58*hypot(ax,az)*m.distance(forward): continue
        index=original.nearest(m)
        width,points,material=plan['paths'][index][:3]
        building=homes.nearest(Point(points[0]))
        q=plan['buildings'][building]
        name,_,number=q.get('address','').rpartition(', ')
        if name!=net[j][0] or not number or len(number)>4: number=''
        if i%5 in (1,4) and width<1.5 and q.get('kind') in {'house','cottage'}:
            data['boxes'].append([p,round(min(h,1.31),2),1 if dp>0 else -1,i%7,number])
        # Водостоки идут только на открытых травяных обочинах, с разрывами
        # у поперечных дорог. Ширина и форма мостков по фото Карла Маркса.
        gap=m.distance(edge[j])
        if not 3.35<gap<13.8 or not .83<width<1.42:continue
        if net[j][2] not in {'d','g'}:continue
        if net[j][2]=='g' and name not in {'улица Мира','улица Ф.Энгельса'}: continue
        if name=='улица Мира' and m.x>-41370:continue
        route=LineString(points)
        proj=road.project(m)
        p0=road.interpolate(max(0,proj-.7));p1=road.interpolate(proj+.7)
        left=(m.y-forward.y)*(p1.x-p0.x)-(m.x-forward.x)*(p1.y-p0.y)>0
        side=1 if left else -1
        if route.distance(road)>net[j][1]*.5+.12: continue
        # Отдельные, короткие участки старых водоотводов сохраняют
        # разрывы, где до оград или соседних выездов мало места.
        if name!='улица Карла Маркса' and (i*13+int(proj))%5>=2:continue
        anchors[j,side].append((proj,index))
    road_walks=STRtree([LineString(p).buffer(w*.5) for w,p,*_ in plan['paths']])
    for (j,side),samples in anchors.items():
        way=centre[j]
        offset=(net[j][1]*.5+1.68)*side
        runs=[]
        for d,index in sorted(samples):
            if not runs or d-runs[-1][1]>10:
                runs.append([max(0,d-6-index%6),min(d+7+index%5,way.length),[index]])
            else:
                runs[-1][1]=min(d+7+index%5,way.length)
                runs[-1][2].append(index)
        for a,b,targets in runs:
            raw=substring(way,a,b).offset_curve(offset,join_style='bevel')
            clip=cut(cut(cut(raw,allroads,1.03),homes,1.54),walls,.81)
            for part in parts(clip):
                if part.length<5.5:continue
                crosses=[]
                for idx in targets:
                    w,p,mat=plan['paths'][idx]
                    route=LineString(p)
                    hit=route.intersection(part)
                    if hit.geom_type!='Point' or hit.is_empty:continue
                    t=route.project(hit)
                    if t<1.45 or route.length-t<1.18: continue
                    ds=part.project(hit)
                    if min(ds,part.length-ds)<1.08: continue
                    bridge=substring(route,t-1.01,t+1.01)
                    if len(walls.query(bridge,predicate='dwithin',distance=.59)): continue
                    if len(allroads.query(bridge,predicate='dwithin',distance=.29)): continue
                    crosses.append([w,[xy(bridge.interpolate(0)),xy(bridge.interpolate(bridge.length))],
                                    int(mat=='c' and net[j][0]!='улица Карла Маркса')])
                if crosses:
                    passable=STRtree([LineString(q[1]) for q in crosses])
                    for k in road_walks.query(part,predicate='dwithin',distance=.23):
                        z=road_walks.geometries[k]
                        if not len(passable.query(z,predicate='intersects')):
                            part=part.difference(z.buffer(.27))
                    data['ditches'].extend(coords(sub) for sub in parts(part) if sub.length>.85)
                    data['decks'].extend(crosses)


if __name__=='__main__':
    from west_gorodki import write
    demo=apply_streets(read(R/'src/west_gorodki_plan.json'))
    (W/'streets').mkdir(exist_ok=True,parents=True)
    write(demo,W/'streets/test.json')
    print({k:len(v) for k,v in demo['streets'].items()},len(demo['lamps']))
