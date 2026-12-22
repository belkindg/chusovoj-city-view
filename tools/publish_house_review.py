"""Place the reviewed house wings on the city coordinates used by the walk."""
from math import hypot
from pathlib import Path
import json

from shapely.geometry import Polygon


ROOT = Path(__file__).resolve().parent.parent
REVIEW = ROOT / '.build/house-review-dec10'


def read(path):
    return json.loads(path.read_text(encoding='utf-8-sig'))


def publish():
    by_key = {entry['key']: entry for entry in read(REVIEW / 'inventory.json')['targets']}
    present = {str(row[3]) for row in read(ROOT / '.build/city.json')['buildings']}
    houses = []
    for card in read(REVIEW / 'gallery-data.json')['houses']:
        keys = list(dict.fromkeys(wing['key'] for wing in card['wings']))
        assert set(keys) <= present, (card['address'], keys)
        anchor = [sum(by_key[key]['center'][i] for key in keys)/len(keys) for i in range(2)]

        def world(point):
            return [round(value + shift, 4) for value, shift in zip(point, anchor)]

        wings = []
        for local in card['wings']:
            wing = {**local, 'outline': [world(point) for point in local['outline']]}
            if wing.get('extras'):
                wing['extras'] = [
                    {**extra, 'at': [round(extra['at'][0]+anchor[0], 4), extra['at'][1],
                                     round(extra['at'][2]+anchor[1], 4)]}
                    for extra in local['extras']
                ]
            if local.get('passages'):
                wing['passages'] = [
                    {**p, 'ends': [[world(point) for point in end] for end in p['ends']]}
                    for p in local['passages']
                ]
                solid = Polygon(wing['outline'])
                for passage in wing['passages']:
                    (a,b),(c,d) = passage['ends']
                    dx,dz = ((c[i]+d[i]-a[i]-b[i])/2 for i in range(2))
                    length = hypot(dx,dz)
                    axis = [dx/length,dz/length]
                    corridor = Polygon(
                        [[v-s for v,s in zip(a,axis)],[v-s for v,s in zip(b,axis)],
                         [v+s for v,s in zip(d,axis)],[v+s for v,s in zip(c,axis)]])
                    solid = solid.difference(corridor)
                assert solid.geom_type == 'MultiPolygon', (card['address'], solid)
                wing['collision'] = [
                    [[round(x,4),round(z,4)] for x,z in part.exterior.coords[:-1]] for part in solid.geoms
                ]
            wings.append(wing)
        references = [r for r in card['references'] if r.get('provider')]
        choice = next((r for r in references if not r.get('partial')), references[0] if references else None)
        house = dict(id=card['id'],keys=keys,address=card['address'],facts=card['facts'],wings=wings)
        if choice:
            house['panorama'] = dict(url=choice['url'],
                source='Яндекс' if choice['provider']=='ya' else 'Google Street View', date=choice.get('date'))
        houses.append(house)
    assert len({key for house in houses for key in house['keys']}) == len(by_key)
    output = ROOT / 'src/reviewed_houses.json'
    output.write_text(json.dumps(houses,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
    print(f'{len(houses)} addresses, {sum(len(house["wings"]) for house in houses)} volumes')


if __name__=='__main__':
    publish()
