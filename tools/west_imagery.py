"""Identify the Esri World Imagery releases that show the surveyed historical plots.

Run after changing archived footprints. The published index is sufficient for an
offline album build. Imagery is fetched only on a reader's explicit request.
"""
from pathlib import Path
import json
import numpy as np
import shapely as sh

ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT/'.build/dec24-west/review/acquisition'
# Edition IDs and matching metadata services from Esri's Wayback configuration.
LAYERS = {11952:'2015_r10', 645:'2019_r08', 13534:'2021_r09', 56102:'2023_r11', 48925:'2025_r06', 1431:'2015_r15'}
BASE = 'https://metadata.maptiles.arcgis.com/arcgis/rest/services/World_Imagery_Metadata_'
REGION = (56.904, 58.077, 57.49, 58.311)

def metadata(tag):
    region = (57.59, 58.231, 57.85, 58.37) if tag==1431 else REGION
    path = CACHE/(f'{tag}-kalino-vilva.json' if tag==1431 else f'{tag}.json')
    if not path.exists():
        import requests
        query = dict(f='json', where='1=1', geometry=','.join(map(str, region)),
                     geometryType='esriGeometryEnvelope', inSR=4326, outSR=4326,
                     spatialRel='esriSpatialRelIntersects', returnGeometry='true',
                     outFields='*', geometryPrecision=7)
        url = BASE+LAYERS[tag]+'/MapServer/6/query'
        r = requests.get(url, params=query, timeout=45)
        r.raise_for_status()
        if 'features' not in r.json() or r.json().get('exceededTransferLimit'):
            raise ValueError(url)
        path.parent.mkdir(exist_ok=True, parents=True)
        path.write_bytes(r.content)
    return json.loads(path.read_bytes())['features']

def centre(building):
    x, z = np.mean(building['p'], axis=0)
    return round(57.808+x/58666, 7), round(58.29225-z/111387, 7)

def index():
    archived = [b for f in sorted((ROOT/'src').glob('west_*_plan.json'))
                for b in json.loads(f.read_bytes()).get('buildings', []) if b.get('archive')]
    lon, lat = np.array([centre(b) for b in archived]).T
    year = np.array([int(b['archive']) for b in archived])
    dates = {}
    for tag in LAYERS:
        # Match the acquisition at this roof. Mosaic boundaries even cross
        # individual villages. A publication date can be years too late.
        for part in metadata(tag):
            row = part['attributes']
            day = int(row['SRC_DATE'])
            if not (year == day//10000).any():
                continue
            inside = np.zeros(len(year), bool)
            for ring in part['geometry']['rings']:
                inside ^= sh.contains_xy(sh.Polygon(ring), lon, lat)
            for i in np.flatnonzero(inside & (year == day//10000)):
                key = str(archived[i]['id'])
                dates.setdefault(key, [tag, day, row['NICE_DESC'], row['OBJECTID'], lon[i], lat[i]])
    if len(dates) != len(archived):
        raise ValueError([b['id'] for b in archived if str(b['id']) not in dates])
    result = dict(columns=['release','SRC_DATE','NICE_DESC','OBJECTID','lon','lat'],
                  services={t:BASE+n+'/MapServer/6' for t,n in LAYERS.items()},
                  roofs=dict(sorted(dates.items())))
    target = ROOT/'docs/west_imagery.json'
    target.write_text(json.dumps(result, ensure_ascii=False, separators=(',', ':'))+'\n', 'utf8')
    print(len(dates), 'roofs with dated imagery,', len({a[1] for a in dates.values()}), 'capture dates')

if __name__ == '__main__':
    index()
