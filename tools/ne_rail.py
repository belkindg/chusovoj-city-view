"""Build the local railway survey used by src/ne_rail.js.

Source files from https://api.openstreetmap.org/api/0.6/map?bbox=...
  .build/map-skalny.osm                       57.925,58.335,58.025,58.388
  .build/dec21-settlements/rail/extra.osm       58.005,58.316,58.148,58.430
Ground samples for the cut/fill summary come from the common levels.py.
The viewers use the generated JSON directly and work offline.
"""
from pathlib import Path
import itertools
import json
import sys
import xml.etree.ElementTree as ET

import numpy as np
from scipy.interpolate import PchipInterpolator
from scipy.ndimage import gaussian_filter1d
from shapely.geometry import LineString, Point

BASE = Path(__file__).resolve().parents[1]
OUT = BASE / '.build/dec21-settlements/rail'
sys.path.insert(0, str(OUT.parent))
from levels import at

nodes, ways, node_tags = {}, {}, {}
for source in (BASE / '.build/map-skalny.osm', OUT / 'extra.osm'):
    tree = ET.parse(source).getroot()
    for element in tree.findall('node'):
        key = element.get('id')
        nodes[key] = ((float(element.get('lon')) - 57.808) * 58666,
                      (58.29225 - float(element.get('lat'))) * 111387)
        node_tags[key] = {p.get('k'): p.get('v') for p in element.findall('tag')}
    for element in tree.findall('way'):
        key = int(element.get('id'))
        ways[key] = [p.get('ref') for p in element.findall('nd')]

def way(key):
    return [nodes[n] for n in ways[abs(key)][::1 if key > 0 else -1]]

def chain(points):
    return np.r_[0., np.cumsum(np.linalg.norm(np.diff(points, axis=0), axis=1))]

def surveyed(points, gap=9, blur=0, controls=()):
    """Sample by chainage. Preserve surveyed anchors and both ends."""
    raw = np.asarray(points)
    s = chain(raw)
    grid = np.linspace(0, s[-1], round(s[-1]) + 1)
    def at_grid(t):
        return np.array([np.interp(t, s, vals) for vals in raw.T]).T
    p = at_grid(grid)
    if blur:
        # Preserve endpoints through linear rather than constant extrapolation.
        k = int(5 * blur)
        p = gaussian_filter1d(np.vstack((2*p[0]-p[k:0:-1], p, 2*p[-1]-p[-2:-k-2:-1])),
                              blur, axis=0)[k:k+len(p)]
    samples = np.linspace(0, s[-1], int(np.ceil(s[-1]/gap)) + 1)
    if controls:
        line = LineString(raw)
        for loc in controls:
            u = line.project(Point(loc))
            v = np.array([np.interp(u, grid, vals) for vals in p.T])
            p += (np.array(loc) - v) * np.exp(-((grid-u)/28)**2)[:,None]
            samples = np.sort(np.r_[samples[abs(samples-u) > 3], u])
    out = np.array([np.interp(samples, grid, vals) for vals in p.T]).T
    out[0], out[-1] = raw[0], raw[-1]
    return out

def densify(points, maximum=13):
    src = np.asarray(points)
    s = chain(src)
    p = [src[0]]
    for start, end, length in zip(src,src[1:],np.diff(s)):
        if length >= .01:
            p.extend(np.linspace(start,end,int(np.ceil(length/maximum))+1)[1:])
    return np.array(p)

def station(points, loc):
    return LineString(points).project(Point(loc))

def crossing(points, road_id):
    hit = LineString(points).intersection(LineString(way(road_id)))
    if hit.geom_type != 'Point':
        raise ValueError(f'road {road_id}: {hit}')
    return list(hit.coords[0])

def profile(points, anchors):
    s = chain(points)
    hold = np.array([(station(points, u) if isinstance(u, (list,tuple)) else u, h)
                     for u, h in anchors])
    assert np.all(np.diff(hold[:,0]) > 0), hold
    y = PchipInterpolator(*hold.T)(s)
    return np.column_stack((points[:,0], y, points[:,1]))

lines = {}
def put(key, xyz):
    arr = np.round(xyz, 3)
    lines[str(key)] = arr.tolist()
    s = chain(arr[:,::2])
    slope = max(abs(np.diff(arr[:,1])/np.diff(s)))
    diff = arr[:,1] - at(arr[:,0], arr[:,2])
    print(f'{str(key):>12s} {s[-1]:7.1f} m  max {slope*1000:5.1f} permille  cut/fill {diff.min():+.2f}..{diff.max():+.2f}')

# The terminal segment of 451026765 ends in the existing through track 175.
# Old terrain and track datum on either side of each turnout must agree.
back = surveyed(way(451026765)[:-1] + [(9642.6,-7793.5)], gap=7.5, blur=8)
back[0] = [9925.1, -8185.1]
put('skalny', profile(back, [(0,194.730),(28,195.086),(80,195.40),(155,195.46),
    (225,195.72),(285,196.28),(390,196.22),(chain(back)[-1],196.30)]))

# OSM records the abandoned bed as a railway and footpath north of Polovinka.
# GGC 1:25,000 sheet + satellite clearing define the section south of 738938986.
south = [(13076,-4181),(13093,-4105),(13102,-4052),(13104,-4000),
         (13100,-3956),(13089,-3912),(13071,-3858),(13049,-3814),(13020,-3774),
         (12986,-3734),(12949,-3698),(12895,-3626),(12840,-3580)]
north = [(9925.1,-8141.0),(9926.97,-8152.5),(9929.5,-8170.1)] + way(1028587419)
to_pit = north + way(-738938968)[1:] + [(12608,-5506),(12617,-5420),(12629,-5370),
          (12650,-5325)] + way(738938986)[3:20] + [(13039,-4320),(13058.5,-4272.5)] + south
P = surveyed(to_pit, gap=9.5, blur=20, controls=[(12608,-5506),(12689.3,-5266.2),
              (12826.3,-5159), (13058.5,-4272.5)])
cross = {k: crossing(P,k) for k in [52361307,738938975,738938979,738938985,1524347027]}
pit = profile(P, [(0,195.193),(55,194.51),(215,193.55),(525,193.06),(825,194.91),
    (1050,195.45),(1370,198.36),(1620,199.50),(1810,201.98),(2070,200.26),
    (2370,197.56),(2570,198.60),(2920,205.29),(3100,205.32),(3340,201.19),
    (3540,201.00),(3750,203.59),(4040,201.48),(4310,202.51),(4560,201.21),
    (4740,201.44),(4920,199.22),(cross[52361307],197.56),(cross[738938975],199.10),
    (cross[738938979],198.80),(cross[738938985],195.49),((13102,-5057),192.57),
    ((13165,-4917),194.34),((13065,-4635),201.71),((13023,-4412),207.22),
    (cross[1524347027],210.36),((13098,-4010),215.51),((13050,-3815),216.6),
    ((12940,-3680),215.51),(chain(P)[-1],215.00)])
put('pit',pit)
for k,loc in cross.items():
    print(f'road {k}', np.round(loc,2), round(float(np.interp(station(P,loc),chain(P),pit[:,1])),3))
(OUT/'pit.json').write_text(json.dumps(lines['pit'], separators=(',',':')))


# Single electrified line. The first point and grade match the old map's edge,
# followed by station survey points and continuation into the northern forest.
m_axis = [(12050,-7117.5)] + [p for p in way(1028565305) if p[0]>12050]
for wid in [-1028565304,-1028565303,-1300620172,-1028565302,-1028408139]:
    assert np.allclose(m_axis[-1], way(wid)[0], atol=.001, rtol=0)
    for pt in way(wid)[1:]:
        if pt[0] > 18800:
            break
        m_axis.append(pt)
M = densify(m_axis)
station_end = station(M,way(-1028408139)[0])
main = profile(M, [(0,223.42),(133,226.19),(415,231.42),(755,237.76),
    (880,238.70),(1300,234.59),(1710,234.30),(2100,235.66),(2540,241.11),
    (2725,240.38),(3000,238.36),(3241,237.10),(nodes['9482664737'],237.90),
    (nodes['666042978'],240.00),((14954,-7470),241.80),(station_end,241.80),
    (station_end+335,245.53),(station_end+865,240.62),(station_end+1075,240.21),
    (station_end+1490,236.84),(station_end+1900,231.52),(station_end+2370,224.29),
    (station_end+2660,226.12),(station_end+2960,227.65),(station_end+3690,222.42),
    (station_end+4030,223.52),(station_end+4570,232.38),(station_end+4920,232.84),
    (station_end+5280,234.32),(chain(M)[-1],232.98)])
put('main', main)

def elevation(line, at):
    pcs = line[:,::2]
    return np.interp(station(pcs,at),chain(pcs),line[:,1])

for key in (467964221,467964222,289938464):
    xy = densify(way(key))
    put(key, np.array([[x, elevation(main,(x,z)),z] for x,z in xy]))

def spur(key, knots):
    xy = densify(way(key))
    return profile(xy, [(0 if s=='a' else chain(xy)[-1] if s=='b' else
                nodes[s] if isinstance(s,str) else s, y) for s,y in knots])

# All switches share their railhead datum with the parent. Both warehouse
# entrances and the traction substation bay have horizontal floors.
supply = spur(289938463, [('a',241.8),('2934727341',241.63),('2934727340',241.22),
                            ('9482495317',240.09),('b',240.09)])
put(289938463, supply)
yard = spur(289938465, [('a',241.22),('2934727307',238.89),('2934727186',238.53),
    ('4625293597',236.75),('4625314690',234.13),('2934727077',233.68),
    (960,232.16),('b',231.55)])
put(289938465, yard)
put(289938468, spur(289938468,[('a',238.89),('b',241.63)]))
put(467964231, spur(467964231,[('a',236.75),('b',234.13)]))
put(1028537540, spur(1028537540,[('a',240.09),('b',240.09)]))
put(289938467, spur(289938467,[('a',233.68),('2934727057',233.08),('b',232.49)]))
put(289938466, spur(289938466,[('a',233.08),('4625314989',232.70),(96,232.49),('b',232.49)]))
put(467964220, spur(467964220,[('a',232.70),(45,232.49),('b',232.49)]))
put(1028537539, spur(1028537539,[('a',232.49),('b',232.36)]))
put(1028534448, spur(1028534448,[('a',231.55),('2934726976',231.29),('b',230.43)]))

# Keep only the legacy stopping place geometry; the existing through track is
# not redrawn. These values allow source generation after expansion of the map.
halt = [[11920.641,222.469,-7223.262],[11926.5,222.307,-7218.8],
    [11933.425,222.118,-7213.75],[11939.863,221.943,-7209.055],
    [11946.301,221.767,-7204.36],[11949.4,221.683,-7202.1],
    [11952.68,221.592,-7199.586],[11959.005,221.417,-7194.74],
    [11964.8,221.413,-7190.3],[11971.691,221.436,-7185.095],
    [11978.05,221.486,-7180.293],[11984.399,221.57,-7175.479]]
crossings = []
for key, axis, roads in [('pit',P, [52361307,738938975,738938979,738938985,1524347027]),
                      ('main',M,[477965235]),('289938465',yard[:,::2],[289938471]),
                      ('1028534448',way(1028534448),[289938484])]:
    for wid in roads:
        hit = crossing(axis,wid)
        s = station(axis, hit)
        road = LineString(way(wid))
        u = road.project(Point(hit))
        vec = np.subtract(road.interpolate(u+4).coords[0], road.interpolate(u-4).coords[0])
        crossings.append([key,wid,round(float(s),3), *np.round(vec/np.linalg.norm(vec),5).tolist()])
signals = []
for key, ids, reverse in [('main', [268950328,9482632384,9482664755],False),
                           ('main', [9482664735,9482521701,9481326842],True),
                           ('467964221',[9482435256],False), ('467964222',[4625274398],False)]:
    for item in ids:
        d = 1 if (node_tags[str(item)]['railway:signal:direction']=='forward') != reverse else -1
        signals.append([key,round(float(station(np.array(lines[key])[:,::2], nodes[str(item)])),2),d])

for (name,a),(other,b) in itertools.combinations(lines.items(),2):
    if name in ('pit','skalny') or other in ('pit','skalny'):
        continue
    qa, qb = np.array(a), np.array(b)
    hit = LineString(qa[:,::2]).intersection(LineString(qb[:,::2]))
    for p in hit.coords if hit.geom_type == 'Point' else []:
        mismatch = abs(elevation(qa,p)-elevation(qb,p))
        if mismatch > .03:
            raise ValueError(f'Turnout {name}/{other}: {mismatch} at {p}')

(BASE / 'src/ne_rail.json').write_text(json.dumps(dict(lines=lines, halt=halt, signals=signals, crossings=crossings),
                               separators=(',',':'))+'\n', encoding='utf-8')

