"""Publish the accepted Old Town geometry in the walk's metre coordinates."""
from pathlib import Path
import json, math
from shapely.geometry import Polygon
from publish_house_review import ROOT, read

# Relative floor levels in metres, in the order of the accepted gallery wings.
# Derived from the DEM and window sill clearances on the two sloping sites.
# Keep adjoining parts together at each landing. Zero is the upper wing.
terrace_offsets = {
    '231283187': (0, -4, -6.9, -4, -2.4, -2.4, 0, 0),  # railway clinic
    '230167149': (-1.45, -2.4, -2.4, -1.45, -1.45, -1.10, 0, -1.45),  # railway club
}

def place(house, supplement=False):
    result = {k:house[k] for k in ('id','address','facts')}
    result.update(keys=[house['id']], oldTown=True, wings=[])
    if supplement:
        result['supplement']=True
        if house['id']=='chusovskaya13':
            result['basis']='Привязка по снимкам сверху, фасад по аналогии'
    for ref in house['references']:
        if ref.get('url') and ('панорама' in ref.get('label','').lower()
                or (supplement and ('map_action=pano' in ref['url'] or 'l=stv' in ref['url']))):
            result['panorama'] = dict(url=ref['url'],date=ref.get('date'),
                source='Яндекс' if 'yandex.' in ref['url'] else 'Google Street View')
            break
    offsets=terrace_offsets.get(house['id'])
    if offsets: assert len(offsets)==len(house['wings'])
    for i,local in enumerate(house['wings']):
        ax, az = local['anchor']
        def point(pt):
            return [round(pt[0]+ax,4),round(pt[1]+az,4)]
        wing = dict(key=local['key'], outline=list(map(point,local['outline'])))
        if offsets: wing['grade']=offsets[i]
        if local.get('paintedEnd'):
            wing['paintedEnd']=local['paintedEnd']
        if local.get('gableArt5'):
            wing['gableArt5']=local['gableArt5']
        if local.get('sourceAnchor'):
            result['detached']=True
        src=local['profile']
        a=wing['profile']=dict(src,oldTown=True)
        if supplement:a['supplement']=True
        for k in ('photo','photoIds','source','panorama','referenceId','center','basis','greenery'):
            a.pop(k,None)
        if any(house.get(k) for k in ('revision','revision2','revision3','revision5')):
            a.update(review1=True,review5=bool(house.get('revision5')),
                     review4=bool(house.get('revision4') or house.get('revision5')),
                     secondSurvey=any(house.get(k) for k in ('revision2','revision3','revision5')))
        # The gallery stores roof vertices and curved portico paths relative
        # to each wing's anchor. Vertical offsets stay relative to the eave.
        def spatial(pt):
            x,y,z=pt
            return [round(x+ax,4),y,round(z+az,4)]
        for field in ('pitchFaces','mainRoof'):
            if src.get(field):
                a[field]=[[list(map(spatial,loop)),tone] for loop,tone in src[field]]
        for field in ('endPanels','ribs1'):
            if src.get(field):
                a[field]=[list(map(spatial,edge)) for edge in src[field]]
        if src.get('sidePorticos'):
            a['sidePorticos']=[[round(v+(ax if j%2==0 else az),4) for j,v in enumerate(path)]
                               for path in src['sidePorticos']]
        if src.get('roofSections'):
            a['roofSections']=[list(map(point,loop)) for loop in src['roofSections']]
        solid=Polygon(wing['outline'])
        assert solid.is_valid and solid.area>0, wing['key']
        if local.get('passages'):
            wing['passages']=[]
            for passage in local['passages']:
                ends=[list(map(point,side)) for side in passage['ends']]
                wing['passages'].append(dict(passage,ends=ends))
                # Extend both mouths beyond the wall to avoid thin collision strips.
                (p,q),(r,s)=ends
                solid=solid.difference(Polygon([p,q,s,r]).buffer(.025,join_style=2))
            assert solid.geom_type=='MultiPolygon' and len(solid.geoms)==2
            wing['collision']=[[[round(x,4),round(z,4)] for x,z in poly.exterior.coords[:-1]]
                               for poly in solid.geoms]
        result['wings'].append(wing)
    return result

if __name__=='__main__':
    houses=[place(h) for h in read(ROOT/'.build/old-houses/review6/gallery-data.json')['houses']]
    ids={h['id'] for h in houses}
    assert len(ids)==len(houses)==206 and sum(len(h['wings']) for h in houses)==212
    assert ids<={str(b[3]) for b in read(ROOT/'.build/city.json')['buildings']}
    assert ids.isdisjoint(k for h in read(ROOT/'src/reviewed_houses.json') for k in h['keys'])
    assert [h['id'] for h in houses if h.get('detached')]==['232717036']
    additions=read(ROOT/'.build/old-houses/more4/gallery-data.json')['houses']
    changed={h['id'] for h in additions if h['group']=='names'}
    assert len(additions)==123 and len(changed)==5
    assert {h['id'] for h in additions} & ids == changed
    index={h['id']:h for h in houses}
    for h in additions:
        index[h['id']]=place(h,True)
    houses=list(index.values())
    ids=set(index)
    assert len(ids)==324 and sum(len(h['wings']) for h in houses)==403
    assert ids-{str(b[3]) for b in read(ROOT/'.build/city.json')['buildings']}=={'chusovskaya13'}
    assert ids.isdisjoint(k for h in read(ROOT/'src/reviewed_houses.json') for k in h['keys'])
    sites=read(ROOT/'.build/old-houses/rest3/gallery-data.json')['houses']
    assert len(sites)==76 and len({h['id'] for h in sites}-ids)==76
    historical={32,47,65,101,106,107}
    for h in sites:
        n=h['reviewR']
        # A short shed at the workshops overlapped the last garage bay.
        # Move its entire local frame along the shared wall, roof included.
        if n==51:
            wing=h['wings'][2]
            p,q=wing['outline'][:2]
            wing['anchor']=[c-2.31*(t-s)/math.dist(p,q) for c,s,t in zip(wing['anchor'],p,q)]
        site=place(h,True)
        site['gallery']='Старый город — нежилые здания 3'
        if n==103:
            # The pale neighbour is already present as Frunze 30.
            assert h['neighbour']['key'] in ids
            site['address']='Деревянный дом рядом с Фрунзе, 30'
            neighbour=h['neighbour']
            existing=index[neighbour['key']]['wings'][0]
            for paint in ('wall','stone'):
                existing['profile'][paint]=neighbour['profile'][paint]
        if n in historical:
            site['basis']='Историческая реконструкция · '+{
              32:'до разборки, крыша и фасады предположительны',
              47:'этажность и крыша по аналогии',
              65:'кровля по аналогии',
              101:'до разборки, крыша и фасады предположительны',
              106:'по снимкам 2008 и 2013 годов',
              107:'вид до разборки'}[n]
        elif n in {57,66,77,79,80,82,83,94}:
            site['basis']='Предварительная привязка по контуру и панорамам'
        # Snap shared walls to neighbouring buildings to compensate for
        # rounding of survey boundaries. Retain the roof overhang.
        if n==40:site['wings'][0]['outline'][3]=[765.3,-78.6]
        if n in (4,56):
            a,b,c,d=site['wings'][0]['outline']
            for x,y in ((c,b),(d,a)):
                x[:]=[round(u+(.05 if n==4 else .08)*(v-u)/math.dist(x,y),4) for u,v in zip(x,y)]
        houses.append(site)
    ids={h['id'] for h in houses}
    assert len(ids)==len(houses)==400 and sum(len(h['wings']) for h in houses)==528
    assert ids-{str(b[3]) for b in read(ROOT/'.build/city.json')['buildings']}=={'chusovskaya13'}
    assert ids.isdisjoint(k for h in read(ROOT/'src/reviewed_houses.json') for k in h['keys'])
    (ROOT/'src/old_houses.json').write_text(json.dumps(houses,ensure_ascii=False,separators=(',',':')),encoding='utf8')
    print(len(ids),'Old Town houses,',sum(bool(h.get('panorama')) for h in houses),'panorama links')

