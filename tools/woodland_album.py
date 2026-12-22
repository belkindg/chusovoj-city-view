"""Build the offline field atlas from the same survey and camera captures as the walk.
python tools/woodland_album.py .build/dec21-oldwalk
No imagery from third party reference maps is packaged.
"""
from pathlib import Path
import argparse
import base64
import json

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / 'src'
BOOK = 'Чусовой — лесной атлас и прогулки.html'

def read(f):
    return json.loads(f.read_text(encoding='utf-8-sig'))

def img(f):
    mime = {'.webp': 'webp', '.jpg': 'jpeg'}[f.suffix]
    return f'data:image/{mime};base64,' + base64.b64encode(f.read_bytes()).decode()

def pose(x,z,lift,heading,pitch,fov):
    return '#district=1&view=' + ','.join(map(str,[x,z,heading,pitch,fov,lift]))

def assemble(job):
    blocks=read(SRC/'woodland_stands.json')
    notes=read(SRC/'woodland_notes.json')
    assert len(notes)==len(blocks['stands'])
    for i,(item,observation) in enumerate(zip(blocks['stands'],notes),1):
        assert item['id']==i and len(observation)>25
        item['note']=observation

    places=read(SRC/'woodland_places.json')
    tags='east block overgrown stripes newpine pine sapling spruce birch sparse meadow fields fork edge lane cliffs station tracks halt'.split()
    panorama=[]
    for tag,p in zip(tags,places,strict=True):
        cap='renew-'
        panorama.append(dict(id=tag,title=p['title'],sub=p['subtitle'],
            src=img(job/'north'/f'{cap}{tag}.webp'),x=p['x'],z=p['z'],
            camera=pose(p['x'],p['z'],p.get('fly',1.7),p['heading'],p['pitch'],p['fov'])))
    panorama[0]['title']='Открытая делянка на востоке'
    panorama[0]['sub']='Здесь в 2025 году изменился полог. На заднем плане виден молодняк.'

    for n,title,where in [(72,'Ряды у просеки',(-7742.7,3484.8,123,132,-32,54)),
                          (78,'Сомкнутый низкий лес',(-4603,1734,112,3,-33,56))]:
        panorama.append(dict(id=f'unit{n}',title=f'№ {n} · '+title,sub=notes[n-1],
            src=img(job/'north'/f'renew-unit{n}.webp'),x=where[0],z=where[1],stand=n,
            camera=pose(*where)))

    names={
        'school':'Школьная и Октябрьская','shift':'Переездная, 7–10',
        'len19':'Ленина и Заводская','len35':'Ленина, 32–39',
        'len15':'Ленина, 14–21','len6':'У Железнодорожной',
        'len42':'Ленина, 44 и 44А','len48':'Ленина и Переездная',
        'pop8':'Попова, 6–10','pop18':'Попова, 20 и 22','pop89':'У дома на Попова, 93',
        'm13':'Матросова, 13–15','lime':'Известковая и Чусовская',
        'depo':'Электродеповская','nabr':'Набережная, 2–4',
        'ok':'Октябрьская, 11–14','r97':'Революционная','len26':'Ленина, 24–31'}
    names.update({p['yardAlbum']:p['title'].replace('Двор · ','') for p in read(SRC/'old_views.json')})
    yards=[]
    for tag,p in read(job/'poses.json').items():
        yards.append(dict(id=tag,title=names[tag],walk=p[2]<3,camera=pose(*p),
            before=img(job/'frames'/f'prev-{tag}.webp'),after=img(job/'frames'/f'new-{tag}.webp')))

    ride=[]
    for tag,title in [('door','У остановки'),('front','Вид с передней площадки'),
                      ('seat3','Место у окна'),('seat4','Пассажирский салон'),
                      ('drive','В пути'),('exit','Выход на Сивкова'),('takman','У Такмана · № 22')]:
        ride.append(dict(id=tag,title=title,src=img(job/'transit'/f'native-{tag}.jpg')))
    bus=read(SRC/'bus_routes.json')
    stop_names={r[0]:r[1] for r in bus['stops']}
    lines=[]
    for line in bus['lines']:
        # The in-game index is along the complete cycle, including the return trip.
        stops=[stop_names[bus['links'][k][0]] for k in line['legs']]
        lines.append({k:line[k] for k in ('number','a','b','turn','via')} | {'stops':stops})

    inputs=dict(blocks=blocks,scenes=read(SRC/'woodland_scenes.json'),
        grid=read(SRC/'woodland_index.json'),key=read(SRC/'woodland_key.json'),
        panorama=panorama,yards=yards,ride=ride,lines=lines)
    page=(ROOT/'tools'/'woodland_album.html').read_text('utf-8-sig')
    assert page.count('@@DATA@@')==1
    body=json.dumps(inputs,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c')
    dest=job/BOOK
    dest.write_text(page.replace('@@DATA@@',body),encoding='utf-8')
    print(dest.name,round(dest.stat().st_size/2**20,1),'MiB')
    print('Notes, viewpoints, courtyards, routes',len(notes),len(panorama),len(yards),len(lines))

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('captures',type=Path)
    assemble(parser.parse_args().captures.resolve())
