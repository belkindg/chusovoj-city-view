"""Собрать путеводитель из кадров этой же настольной карты."""
from pathlib import Path
import argparse, base64, io, json, math
from PIL import Image
from urllib.parse import urlsplit

ROOT=Path(__file__).resolve().parents[1]
SRC=ROOT/'src'
STAGE=ROOT/'.build/dec19-desktop'
BUILD=ROOT/'.build/dec24-west'
NAME='Чусовой — на запад.html'
CHAPTERS=['Антыбары','Кряж','Станция Калино','Верхнее Калино и соседи',
          'От Мульково до Копально','Кучино и музей','Дорога на Шушпанку',
          'Андрюково, Глазуново и Брагино','Верхнечусовские Городки',
          'Успенка и Вилижная','Никифорово и Ведерниково','Загорье и Комаришка',
          'От Шалыгов до Сёл','Плёсо и соседи','В сторону Куликова',
          'Дорога через Вереино','Станция Комарихинская',
          'Лесные дороги и промыслы','Майдан и долина Вильвы','Сельские кладбища','Урочища и старые поселения']
SITES=['ant','kryazh','kalino','rail','villages3','lines','villages2','museum','villages1','roads',
       'gorodki','uspen','nikif','zagor','sela','plyos','kulik','vereino','komar','southroads',
       'sites','utility','burial','maydan','oldgardens','camp','tracts']
def chapter(scope,item):
    tag=item['tag']
    if scope=='sites':
        if tag.startswith('cem'):return 19
        if tag.startswith('yard'):return 18
        if tag.startswith('east'):return 20
        return 10 if tag.startswith('red') else 17
    if scope=='oldgardens':return 2
    if scope=='utility':return 2 if tag.startswith('utilityKalino') else 17
    if scope=='burial':return 19
    if scope=='tracts':return 20
    if scope in ('maydan','camp'):return 18
    if scope=='southroads':return 8 if item['pose'][0]<-35500 else 15
    if tag.startswith('roadsVereino'):return 15
    if scope=='lines' and tag in ('linesNikif','linesSela','linesKomar'):
        return {'linesNikif':10,'linesSela':12,'linesKomar':16}[tag]
    if tag=='railUralneft':return 8
    if scope=='rail' and item['pose'][1]>6000:return 16
    if scope in SITES[10:]:return SITES.index(scope)-2
    if scope in ('ant','kryazh'):return SITES.index(scope)
    if scope in ('kalino','rail'):return 2
    if scope=='villages3' or tag=='linesMartelovo':return 3
    if scope=='villages2':return 4
    if scope=='museum' or tag in ('villages1ku','villages1kuair','villages1kutaiga','villages1kufap'):return 5
    if tag.startswith(('villages1bo','villages1mo','villages1sh','villages1te',
                       'villages1goreast','villages1azs','villages1oil')) or tag in ('roadsMokhnutino','roadsShushpanka'):return 6
    return 7

def anchor(item):
    return {'kryazhWest':'Кряж','villages1kus':'Кушма'}.get(item['tag'],item['title'])

def yard_index(points):
    # The number in the desktop search is the position on the village plan.
    def norm(s):
        return s.lower().replace('ё','е')
    variants={norm(k):k for k in points}
    def locate(b):
        p=b['p'][0]
        name=variants.get(norm(b.get('village') or ''))
        if not name:name=min(points,key=lambda k:math.dist(points[k],p))
        if math.dist(points[name],p)<=3400:return name
    return locate

def archive_note(b):
    year=str(b['archive'])
    labels={'garage':'Гараж','farm':'Ферма','greenhouse':'Теплица','cottage':'Дом','house':'Дом',
            'shed':'Сарай','block':'Жилой дом','barn':'Хозпостройка','bath':'Баня',
            'industrial':'Корпус','public':'Здание','ruin':'Остатки строения'}
    return ' · '.join(str(v) for v in (labels.get(b.get('kind'),'Постройка'),b.get('address'),
                     f'Архив {year} г.' if year.isdigit() and len(year)==4 else 'По архиву') if v)

def views():
    groups=[[]for _ in CHAPTERS]
    stops=json.loads((SRC/'west_stops.json').read_text('utf8'))
    all_ids=set()
    for scope in SITES:
        records=json.loads((SRC/('west_'+scope+'_views.json')).read_text('utf8'))
        for item in records:
            key=item['tag']
            assert key.isascii() and key not in all_ids and key.replace('_','').isalnum()
            url=urlsplit(item['source'])
            assert url.scheme=='https' and url.netloc,(scope,key,item['source'])
            all_ids.add(key)
            group=chapter(scope,item)
            row={k:item[k] for k in ('tag','title','subtitle','caption','pose','aliases','source')}
            row['group']=group
            title=anchor(item)
            if title in stops:row['pin']=title
            groups[group].append(row)
    anchors=[v['pin'] for part in groups for v in part if 'pin' in v]
    assert sorted(anchors)==sorted(stops),(set(stops)-set(anchors),[p for p in anchors if anchors.count(p)>1])
    # The new route begins in Gorodki. Keep views of the same street together.
    order=['villages1ku','museum','roadsMokhnutino','villages1bo','villages1te',
           'villages1mo','villages1azs','roadsShushpanka','villages1sh','villages1gor',
           'villages1oil','linesWest','villages1bra','roadsUsolka','villages1gla',
           'villages1tim','villages1stop','villages1yard','villages1and','villages1kus']
    for a in groups[5:8]:
        def rank(row):
            # Match the longest prefix first (ku = Kuchino, kus = Kushma).
            tag=row['tag']
            key=max((k for k in order if tag.startswith(k)),key=len,default=None)
            return order.index(key) if key else len(order)
        a.sort(key=rank)
    groups[8].sort(key=lambda v:v.get('pin')!='Верхнечусовские Городки')
    return [r for i in (8,10,17,18,19,20,7,9,11,12,13,14,15,16,0,1,2,3,4,5,6) for r in groups[i]]

def encoded(data):
    return 'data:image/webp;base64,'+base64.b64encode(data).decode('ascii')

def overview(west,folder,terrain):
    # The two map bitmaps have 4.5 m and 3.6 m pixels. Resample to a
    # common scale without stretching either part of the outline.
    scale=24
    assert west.width==terrain['join']*4
    left,top=[round(n*4.5/scale) for n in west.size]
    extra=round((terrain['bounds'][2]-terrain['min'][0]-west.width*4.5)/scale)
    image=Image.new('RGB',(left+extra,top),'#dadcc5')
    image.paste(west.resize((left,top),Image.Resampling.LANCZOS),(0,0))
    with Image.open(folder/'plan.raw') as city:
        strip=city.crop((0,0,round(extra*scale/3.6),city.height))
        image.paste(strip.resize((extra,round(strip.height*3.6/scale)),Image.Resampling.LANCZOS),(left,0))
    buf=io.BytesIO()
    image.save(buf,'WEBP',quality=90)
    return dict(base=encoded(buf.getvalue()),mpp=scale,size=image.size)

def courtyards(west,rows,origin,folder):
    # Record each footprint once. A yard assembled from several old roofs
    # is deliberately not counted as several historical households.
    points={r['pin']:r['pose'][:2] for r in rows if 'pin' in r}
    groups={k:[] for k in points}
    historical={k:[] for k in points}
    captures={k:[] for k in points}
    imagery=json.loads((ROOT/'docs/west_imagery.json').read_bytes())['roofs']
    archive=json.loads((SRC/'west_archive.json').read_bytes())
    paths=[]
    from west_roads import road_key
    network=json.loads((SRC/'west_roads.json').read_bytes())
    def lines(items,joins=None):
        for name,width,kind,p,*_ in items:
            if joins:
                p=joins.get(road_key(p),p)
            paths.append((0 if kind in ('a','h','c') else 1,width,p))
    lines(network['roads'])
    # These existing streets serve the new yard paths in Upper Kalino.
    lines(json.loads((SRC/'nw_plan.json').read_bytes())['roads'][48:53],network.get('approaches'))
    def nearest(pt):
        return min(points,key=lambda k:math.dist(points[k],pt))
    locate=yard_index(points)
    for scope in SITES:
        path=SRC/f'west_{scope}_plan.json'
        if not path.is_file():continue
        plan=json.loads(path.read_bytes())
        buildings=plan.get('buildings',[])
        lines(plan.get('roads',[]),network.get('approaches'))
        paths.extend((2,w,p) for w,p,*_ in plan.get('paths',[]))
        if scope=='kryazh':
            paths.extend((3,.5,[a,b]) for _,a,b,*_ in plan['fences'])
        else:
            paths.extend((3,.5,p) for kind,p,*_ in plan.get('fences',[]))
        if scope=='ant':
            buildings=[dict(p=p,village='Антыбары',kind='house' if door else 'shed')
                       for _,p,*door in plan['structures']]
        if scope=='kryazh':
            buildings=[dict(p=b[5],village='Кряж',kind='house') for b in plan['homes']]
            buildings.extend(dict(p=b[2],village='Кряж') for b in plan['other'])
            buildings.extend(dict(p=p,village='Кряж') for p in [*plan['works'],plan['shop']])
        for b in buildings:
            p=b['p']
            if len(p)<3:continue
            name=locate(b)
            if not name:continue
            kind=b.get('kind')
            category=2 if b.get('archive') else 1 if kind in ('house','cottage','block') else 0
            if category==2:
                key=str(b['id'])
                tag,day,source,_,lon,lat=imagery[key]
                # Check that each link still describes the same building.
                x=sum(u for u,v in p)/len(p)
                z=sum(v for u,v in p)/len(p)
                if int(b['archive'])!=day//10000 or math.hypot((lon-57.808)*58666-x,(58.29225-lat)*111387-z)>1:
                    raise ValueError(('stale imagery',key))
                label,pose=archive[name][len(historical[name])]
                assert label==archive_note(b),key
                historical[name].append(label)
                captures[name].append([tag,day,source,lon,lat,pose])
            groups[name].append([category,*[round(x,1) for pair in p for x in pair]])
    from shapely import STRtree, LineString, box
    paths=[(k,w,p) for k,w,p in paths if len(p)>=2]
    index=STRtree([LineString(p) for _,_,p in paths])
    result={}
    # Включая Майдан и участки на Вильве на восточном листе.
    with Image.open(folder/'plan.raw') as sheet:
        city=sheet.resize((round(sheet.width*.8),round(sheet.height*.8)),Image.Resampling.LANCZOS)
    def pic(a):
        return [round((x-y)/4.5) for x,y in zip(a,origin)]
    for name,blocks in groups.items():
        if not blocks: continue
        pixels=[pic(a) for _,*p in blocks for a in zip(p[0::2],p[1::2])]
        xs,zs=zip(*pixels)
        bounds=[min(xs)-13,min(zs)-13,max(xs)+13,max(zs)+13]
        margin=min(325,max(65,round((bounds[3]-bounds[1])*1.4-(bounds[2]-bounds[0])/2)))
        l,t=max(0,bounds[0]-margin),max(0,bounds[1]-76)
        r,b=min(west.width+city.width,bounds[2]+margin),min(west.height,bounds[3]+76)
        cut=Image.new('RGB',(r-l,b-t),'#dadcc5')
        if l<west.width:cut.paste(west.crop((l,t,min(r,west.width),b)))
        if r>west.width:
            cut.paste(city.crop((max(0,l-west.width),t,r-west.width,b)),(max(0,west.width-l),0))
        buf=io.BytesIO()
        cut.save(buf,'WEBP',quality=90)
        query=box(origin[0]+4.5*(bounds[0]-28),origin[1]+4.5*(bounds[1]-28),
                  origin[0]+4.5*(bounds[2]+28),origin[1]+4.5*(bounds[3]+28))
        strokes=[]
        for i in sorted(index.query(query)):
            k,width,p=paths[i]
            strokes.append([k,round(width,1),*[round(a,1) for q in p for a in q]])
        def frame(left,top,right,bottom):
            return [round(origin[0]+4.5*left,2),round(origin[1]+4.5*top,2),
                    4.5*(right-left),4.5*(bottom-top)]
        result[name]=dict(box=frame(l,t,r,b),fit=frame(*bounds),
                          base=encoded(buf.getvalue()),blocks=blocks,lines=strokes,
                          history=historical[name],captures=captures[name])
    for v in rows:
        name=v.get('pin') or nearest(v['pose'][:2])
        if name not in result:continue
        x,z,w,h=result[name]['box']
        u,y=v['pose'][:2]
        if x<=u<=x+w and z<=y<=z+h:v['yards']=name
    return result

# Six square renderings from each registered eye, taken in the same build as
# the still views. The small overlap prevents bright lines at grazing angles.
CUBE_ANGLE=90.3
DIRECTIONS=[(0,0),(90,0),(180,0),(270,0),(0,90),(0,-90)]
# Names are the calibrated camera positions. The horizontal zero of two
# original photo spheres differs substantially from geographic north.
PANOS=[
    ('gorodkiAir','Городки с воздуха',0),
    ('redAir','Красная Горка с воздуха',4.94),
    ('redField','Поле у обрыва',173.5),
    ('redTower','У монастырских ворот',-6.8)]
def camera_list(rows,out):
    lookup={v['tag']:v for v in rows}
    with out.open('w',encoding='ascii')as f:
        for tag,title,offset in PANOS:
            xyz=lookup[tag]['pose'][:3]
            for i,(a,b) in enumerate(DIRECTIONS):
                print(tag+str(i),*xyz,a,b,CUBE_ANGLE,file=f)
def panoramas(rows,frames):
    lookup={v['tag']:v for v in rows}
    cubes={}
    for tag,title,offset in PANOS:
        faces=[]
        for i in range(6):
            p=frames/(tag+str(i)+'.webp')
            with Image.open(p) as im:
                if im.format!='WEBP' or im.width<1200 or im.width!=im.height:raise ValueError(p)
            faces.append(encoded(p.read_bytes()))
        ref=lookup[tag]
        cubes[tag]=dict(title=title,offset=offset,source=ref['source'],angle=CUBE_ANGLE,faces=faces)
        for v in rows:
            if v['pose'][:3]==ref['pose'][:3]:v['pano']=tag
    return cubes

def create(frames,out,stage=STAGE,cube_frames=None):
    rows=views()
    for r in rows:
        p=frames/(r['tag']+'.webp')
        with Image.open(p) as im:
            if im.format!='WEBP' or im.width<1000:raise ValueError(p)
        r['image']=encoded(p.read_bytes())
    terrain=json.loads((SRC/'west_terrain.json').read_bytes())
    order=list(dict.fromkeys(v['group'] for v in rows))
    assert len(order)==len(CHAPTERS)
    for row in rows:row['group']=order.index(row['group'])
    body={'chapters':[CHAPTERS[k] for k in order],'views':rows,
          'origin':terrain['min'],'outline':terrain['outline']}
    body['cubes']=panoramas(rows,cube_frames) if cube_frames else {}
    with Image.open(stage/'west.raw') as west:
        body.update(overview(west,stage,terrain))
        body['plans']=courtyards(west,rows,terrain['min'],stage)
    body['photos']=json.loads((ROOT/'docs/west_photos.json').read_bytes())
    assert all(urlsplit(p['url']).scheme=='https' for refs in body['photos'].values() for p in refs)
    template=Path(__file__).with_suffix('.html').read_text(encoding='utf8')
    text=template.replace('/*MAP_DATA*/',json.dumps(body,ensure_ascii=False,separators=(',',':')).replace('</','<\\/'))
    out.write_text(text,encoding='utf8')
    print(out.name,len(rows),'видов',round(out.stat().st_size/2**20,2),'МиБ')
if __name__=='__main__':
    cli=argparse.ArgumentParser()
    cli.add_argument('--frames',type=Path,default=BUILD/'post2')
    cli.add_argument('--out',type=Path,default=BUILD/NAME)
    cli.add_argument('--cube-frames',type=Path,help='Папка с шестью гранями на каждый вращаемый вид')
    cli.add_argument('--cube-poses',type=Path,help='Записать направления для квадратных кадров и выйти')
    args=cli.parse_args()
    if args.cube_poses:camera_list(views(),args.cube_poses)
    else:create(args.frames,args.out,cube_frames=args.cube_frames)
