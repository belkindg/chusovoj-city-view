"""Regenerate the centre lines and longitudinal sections in src/ne_roads.json.

Run after the terrain export. Reads the three OSM map extracts from
.build/dec21-settlements/roads (bbox below), .build/map-skalny.osm and
the shared levels.py DEM. The runtime only needs the checked-in JSON.
"""
from pathlib import Path
import json
import sys
import xml.etree.ElementTree as ET

import numpy as np
from scipy.ndimage import gaussian_filter1d
from shapely.geometry import LineString, Point, box

root = Path(__file__).resolve().parents[1]
work = root / '.build/dec21-settlements'
sys.path.insert(0, str(work))
from levels import at

# https://api.openstreetmap.org/api/0.6/map?bbox=   (west,south,east,north)
extracts = {'pol': (58.010,58.296,58.091,58.353),
            'vse': (58.010,58.350,58.112,58.386),
            'cen': (58.038,58.262,58.113,58.305)}
ways, points = {}, {}
for path in [root/'.build/map-skalny.osm', *(work/f'roads/{k}.osm' for k in extracts)]:
    osm = ET.parse(path).getroot()
    for n in osm.findall('node'):
        points[int(n.get('id'))] = ((float(n.get('lon'))-57.808)*58666,
                                     (58.29225-float(n.get('lat')))*111387)
    for w in osm.findall('way'):
        ways[int(w.get('id'))] = np.array([points[int(n.get('ref'))] for n in w.findall('nd')])

def chain(*ids, bounds=None):
    lines = [ways[abs(i)][::1 if i>0 else -1] for i in ids]
    for a,b in zip(lines,lines[1:]):
        assert np.linalg.norm(a[-1]-b[0]) < .10
    line = np.vstack([lines[0], *(a[1:] for a in lines[1:])])
    if bounds:
        line = np.array(LineString(line).intersection(box(*bounds)).coords)
    return line

plans, samples = {}, {}
def join(key, p):
    axis, s, h = samples[key]
    q = axis.project(Point(p))
    assert axis.distance(Point(p)) < .20, (key,p,axis.distance(Point(p)))
    return (*p, np.interp(q,s,h))

def add(key, xy, spread, grade, pins=(), interval=10):
    # Smooth DEM noise along the centre line. Fixed elevations are shared
    # by the two branches at every junction and by road and rail at crossings.
    line = LineString(xy)
    stops = np.r_[0, np.cumsum(np.linalg.norm(np.diff(xy,axis=0),axis=1))]
    s = np.linspace(0,line.length,round(line.length/2)+1)
    sample = lambda q: np.column_stack([np.interp(q,stops,c) for c in xy.T])
    raw = at(*sample(s).T)
    h = gaussian_filter1d(raw,spread/2,mode='nearest')
    pinned, decks = {}, []
    for x,z,y,*flat in pins:
        k = line.project(Point(x,z))
        assert line.distance(Point(x,z)) < .5, (key,x,z)
        d = flat[0] if flat else 0
        pinned[k] = y
        if d:
            decks.append((k,d,y))
            pinned[max(0,k-d)] = pinned[min(line.length,k+d)] = y
    fixed = np.array(sorted(pinned))
    for k in fixed:
        h += (pinned[k]-np.interp(k,s,h))*np.exp(-.5*((s-k)/max(20,spread))**2)
    # Keep normal station spacing, preserve every OSM joint and each flat
    # deck. Avoid tiny near-coincident sections from regular sampling.
    keep = np.unique(np.r_[stops,fixed].round(4))
    q = np.arange(interval,line.length,interval)
    a = np.searchsorted(keep,q)
    q = np.sort(np.r_[keep, q[np.minimum(q-keep[a-1],keep[a]-q)>interval*.32]])
    target = np.interp(q,s,h)
    lower,upper = np.full_like(q,-1e6),np.full_like(q,1e6)
    for k,r,y in decks:
        zone = np.abs(q-k) <= r+1e-4
        lower[zone] = upper[zone] = y
    for k in fixed:
        lower = np.maximum(lower,pinned[k]-grade*np.abs(q-k))
        upper = np.minimum(upper,pinned[k]+grade*np.abs(q-k))
    assert np.all(lower<upper+1e-4), (key, (lower-upper).max())
    target = np.clip(target,lower,upper)
    # Project steep cuts from both ends. A final short moving average rounds
    # slope breaks and preserves the cap and the required deck elevations.
    widths = grade*np.diff(q)
    both = []
    for direction in (1,-1):
        limited = target.copy()
        indices = range(1,len(q)) if direction>0 else range(len(q)-2,-1,-1)
        for i in indices:
            base,step = limited[i-direction],widths[i-(direction>0)]
            limited[i] = min(base+step,max(base-step,target[i]))
        both.append(limited)
    target = np.mean(both,axis=0)
    steps = np.diff(q)
    for _ in range(3):
        target[1:-1] = target[1:-1]*.6 + .4*(
            target[:-2]*steps[1:] + target[2:]*steps[:-1])/(steps[1:]+steps[:-1])
        np.clip(target,lower,upper,out=target)
    samples[key] = line,q,target
    data = np.column_stack((sample(q).round(2),target.round(3)))
    plans[key] = data.tolist()
    error = np.abs(target - at(*sample(q).T))
    print(f'{key:11s}{line.length:6.0f}m, max grade {np.abs(np.diff(target)/steps).max():5.1%}, '
          f'DEM cut/fill p95 {np.percentile(error,95):4.1f}m max {np.max(error):4.1f}m')
    return data

# The two old roads stop exactly on the former X=12050 boundary.
# Keep an overlap so that the new shoulders meet the original asphalt.
trunk = chain(1053945017,1053945018,403985145,1053945016,1053978742,
              1053978741,1053978740,1053978738,1053978739,328537827,
              bounds=(7700,-10600,18000,-8000))
turn = ways[477965235][0]
add('trunk',trunk,48,.077,[(*trunk[0],at(*trunk[0]))],14)
# The original paving at the two junctions west of Половинка is retained.
# Resurface the slip roads and taper the overlays back into the old streets.
approach = ways[26300111][:4]
ramp = ways[403532342]
spur = ways[403985153][:3]
fork = LineString(approach).interpolate(43).coords[0]
h_fork = np.interp(samples['trunk'][0].project(Point(fork)),*samples['trunk'][1:])
add('approach',approach,14,.085,[join('trunk',approach[0]),(*fork,h_fork),
    (*approach[-1],at(*approach[-1]))])
add('ramp',ramp,11,.085,[join('trunk',ramp[0]),join('approach',ramp[-1])])
add('spur',spur,9,.085,[join('trunk',spur[0]),(*spur[-1],at(*spur[-1]))])
add('north',chain(1053978737,738934629,bounds=(13000,-10550,14800,-8500)),
    15,.13,[join('trunk',ways[1053978737][0])],14)

west = chain(-746185209,-52361307)
# End of original road tile, unchanged to decimetre precision.
west = np.insert(west,len(ways[746185209])+1,[12050.,-5576.8],axis=0)
add('west',west,16,.085,[(*west[0],at(*west[0])),(12607,-5506,197.70,7)])
main = chain(-902071560,-477965231,-477965235)
add('main',main,18,.09,[join('west',main[0]),(*points[666042978],240.135,10),
    (*ways[477965235][9],232.6,4),join('trunk',turn)])
central = chain(-289938484,-1455540680)
anchor = ways[1455540680][7]
add('central',central,24,.10,[join('main',central[0]),(*points[2934726976],231.2,5),
    (*anchor,at(*anchor)),(*central[-1],at(*central[-1]))])

# Reconcile the two haul-road turnouts with the cement works aerial survey.
plant = ways[1524347027].copy()
plant[7],plant[8],plant[9] = [13306,-4569],[13148,-4374],[13104,-4315]
add('plant',plant,32,.102,[join('main',plant[0]),(*plant[7],220.30),
    (*plant[9],212.5),(*plant[10],210.5,6),(*plant[-1],at(*plant[-1]))])
mine = ways[1524347026]
add('mine',mine,22,.09,[join('plant',mine[0]),(*mine[-1],215)])
link = chain(-1509632497,-738938988)
add('link',link,23,.113,[join('plant',link[0]),(12339.36,-4922.97,170.1,4),
    (*link[-1],at(*link[-1]))])

# Smaller tracks in the two forest clearings.
loop = ways[738938989]
add('loop',loop,18,.155,[join('plant',loop[0]),join('link',loop[-1])],14)
forest = ways[738938990][:6].copy()
forest[-1] = [11653.3,-5200.]
add('forest',forest,17,.14,[join('loop',forest[0]),(*forest[-1],at(*forest[-1]))],13)
creek = chain(738938993,bounds=(10000,-5300,11600,-4000))
add('creek',creek,20,.14,[(*creek[0],at(*creek[0]))],14)
utility = chain(375500532,738938998,bounds=(9900,-8400,18050,-1530))
add('utility',utility,30,.125,[join('central',ways[738938998][0])],16)
cross = chain(738938996,bounds=(14000,-7500,18050,-2800))
add('cross',cross,26,.128,[join('utility',cross[0]),join('central',cross[6])],16)

with (root/'src/ne_roads.json').open('w',encoding='utf-8',newline='\n') as f:
    json.dump(plans,f,ensure_ascii=False,separators=(',',':'))
    f.write('\n')
