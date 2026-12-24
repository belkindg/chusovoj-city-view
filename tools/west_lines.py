"""Western Chusovoy power corridors, in the same metric axes as the city.

Run with the regional Overpass XML sheets (overpass, sw, link) and the
18 m surface grid in .build/dec24-west. The first pass (--plan) needs no
elevation data.
Use the graded Field sampler when present, before freezing the sag in JSON.
The exported plan is self-contained. Widths are approximate readings of the
visible tree lines, including the space between parallel overhead circuits.
"""
import json
import math
import sys
import xml.etree.ElementTree as ET
from collections import defaultdict
from pathlib import Path

import numpy as np
from shapely.geometry import LineString, Point, Polygon, box

ROOT = Path(__file__).resolve().parents[1]
S = ROOT / 'src'
W = ROOT / '.build' / 'dec24-west'
D = W / 'power'
D.mkdir(parents=True, exist_ok=True)
AREA = box(-49510, -11070, -9510, 6378)
RIM = box(-49687, -11116, -8880, 6470)
STATION = 669055035
TAP = (6681877967, 11373203262)
# Six split phase spurs to the pair of old anchor towers, not present in the
# earlier region. Paths are included up to the first existing physical pole.
ELBOW = set(range(710714053, 710714059))
SOUTH = {710714083, 710714084, 710714085, 711202332, 204363867, 711644543}
# Negative keys are the second visible portions of ways already on the west
# sheet. There is no line across the off-map bend of the 220 kV circuit.
ADDED = {-128026933, -204363867, 711644544, 711644545, 291372087,
         1226448145, 1226448146, 1226448147, 1226448148, 1226448149,
         1250752855, 1250752856}
# Polygons follow visible fences, not the smaller outlines of the transformers.
# At Nikiforovo the buildings and fence belong to the village plan.
YARDS = [
    ('Никифорово', [[-36055, 10005], [-36037.5, 10034],
                    [-36069, 10053], [-36087, 10026]],
     [(11373203252, -36070.5, 10026.6), (11373203254, -36064.5, 10035.4)]),
    ('Сёла', [[-32566.8, 14960], [-32516, 14960.7],
              [-32516.4, 14999.9], [-32567.2, 14999.1]],
     [(2948384160, -32550.6, 14976), (11626534928, -32550.6, 14988.3)]),
    ('Комариха', [[-40558.1, 22531.6], [-40538.6, 22535.3],
                  [-40542.1, 22552.8], [-40561.9, 22549.1]],
     [(11373203221, -40550, 22543.2)]),
    ('Комарихинская', [[-40184.12, 21704.3], [-40179.93, 21702.34],
                      [-40177.4, 21707.81], [-40181.58, 21709.76]], []),
]
RIVER_SEAM = -2  # retain the former terminal as a through tower at z = 6470
TRACK_POLE = -200008


def save(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, allow_nan=False,
                               separators=(',', ':')) + '\n', encoding='utf-8', newline='\n')


def read(path):
    return json.loads(path.read_text(encoding='utf-8-sig'))


def xy(q):
    return [(float(q.get('lon'))-57.808)*58666, (58.29225-float(q.get('lat')))*111387]


def tags(q):
    return {t.get('k'): t.get('v') for t in q.findall('tag')}


def rounded(p):
    return [round(x, 2) for x in p]


def survey():
    root = ET.parse(W/'data/overpass.osm').getroot()
    points = {int(q.get('id')): xy(q) for q in root.findall('node')}
    kinds = {int(q.get('id')): tags(q).get('power') for q in root.findall('node')}
    routes = {}
    for way in root.findall('way'):
        wid, t = int(way.get('id')), tags(way)
        if t.get('power') != 'line' and wid != STATION:
            continue
        refs = [int(q.get('ref')) for q in way.findall('nd')]
        if wid == STATION:
            site = [rounded(points[i]) for i in refs[:-1]]
            continue
        line = LineString([points[i] for i in refs])
        if wid not in ELBOW and not AREA.intersects(line):
            continue
        kv = int(t['voltage'])//1000
        n = int(t['cables'])
        posts = [i for i in refs if kinds[i] in ('tower', 'portal')]
        routes[wid] = kv, n, posts
    add_southern(points, kinds, routes)
    return points, kinds, routes, site


def add_southern(points, kinds, routes):
    # All new lines have a common bearing with the visible corridor on
    # Google 15/16. Derive the two outermost runs from the mapped turn
    # points. There are no tower records inside these long straight spans.
    def between(a, b, t):
        return [u+(v-u)*t for u, v in zip(points[a], points[b])]

    for name in ('sw', 'link'):
        root = ET.parse(W/f'data/{name}.osm').getroot()
        nodes = {int(q.get('id')): q for q in root.findall('node')}
        for way in root.findall('way'):
            wid = int(way.get('id'))
            if -wid in ADDED:
                wid = -wid
            if wid not in ADDED or wid in routes:
                continue
            refs = [int(q.get('ref')) for q in way.findall('nd')]
            for i in refs:
                points.setdefault(i, xy(nodes[i]))
                kinds.setdefault(i, tags(nodes[i]).get('power'))
            ids = [i for i in refs if kinds[i] in ('tower', 'portal')]
            if wid == -128026933:
                a, b = 2948384171, 2948384172
                points[RIVER_SEAM] = between(a, b, (RIM.bounds[3]-points[a][1]) /
                                            (points[b][1]-points[a][1]))
                ids = ids[ids.index(2948384149):ids.index(b)] + [RIVER_SEAM]
            elif wid == -204363867:
                ids = ids[ids.index(6690709050):ids.index(6690709071)+1]
                # Neighbouring towers on this section are spaced ~405 m.
                for k in range(1, 7):
                    points[-200000-k] = between(6690709071, 2143729614, k/23)
                    ids.append(-200000-k)
            elif wid == 711644545:
                points[-200007] = between(11373203226, 11373203227, .8)
                ids = [-200007] + ids[ids.index(11373203227):ids.index(6690709052)+1]
                # Narrow support on the south shoulder of track 739015261
                # (Google 18 and Esri 17). An even pitch lands on the track.
                points[TRACK_POLE] = between(6690709019, 6690709029, .3633)
                ids.insert(ids.index(6690709029), TRACK_POLE)
            t = tags(way)
            routes[wid] = int(t['voltage'])//1000, int(t['cables']), ids
    assert ADDED.issubset(routes)
    # Actual feeder entries on the east side of each fence. The Сёла
    # landing posts are tagged as through towers in the source.
    for key, x, z in [(11373203252, -36057.35, 10019.98), (11373203254, -36051.35, 10028.78),
                      (11373203221, -40543.1, 22544.5), (2948384160, -32525.21, 14975.2),
                      (11626534928, -32525.25, 14987.7)]:
        points[key], kinds[key] = [x, z], 'portal'


def ordered(routes):
    # Preserve the existing western node order on extension.
    return sorted(routes.items(), key=lambda item: (item[0] in ADDED, abs(item[0])))


def clearings(points, kinds, routes, site):
    # Google imagery 15/16 at the road crossings and split-phase bends:
    # the two parallel 500 kV lines share an open strip ~125–145 m wide.
    lines = []
    for wid, (kv, n, refs) in ordered(routes):
        shape = LineString([points[i] for i in refs])
        region = RIM if wid in ELBOW else box(-49687, -11116, -9390, 6470)
        line = shape if wid in ADDED else shape.intersection(region)
        if line.is_empty:
            continue
        assert line.geom_type == 'LineString', wid
        half = {35: 9, 110: 14.5, 220: 18, 500: 36}[kv]
        if n == 1:
            half = 22
        if wid in SOUTH and kv == 500:
            half = 19 if n == 1 else 31
        if wid in (715273233, 715273241):
            half = 35
        if wid in ADDED:
            half = {35: 12 if n == 6 else 8.5, 110: 16.5 if n == 6 else 8, 220: 21}[kv]
        if wid == 711644544:
            half = 12
        lines.append(dict(points=[rounded(q) for q in line.coords], half=half, kv=kv))
    masts = [[p['x'], p['z'], 5.3 if p.get('fenced') else round(2.2+p.get('base', .5), 1)]
             for p in radio_masts()]
    pads = [site] + [ring for _, ring, _ in YARDS]
    save(D/'cut.json', dict(lines=lines, pads=pads, masts=masts))
    print(len(lines), 'corridors', round(sum(LineString(s['points']).length for s in lines)), 'm')


def radio_masts():
    # CellFinder candidates on the west sheet, 2024–26. The two strongest
    # satellite matches are the sawmill base and the mast by Kopalno. At the
    # others the hardware and height are estimates. Keep the Mulkovo foot
    # off both branches of the farm track. The Michurino site is roof-mounted.
    return [
        dict(site='Калино · южная окраина', x=-11647.14, z=4974.54, h=28.4,
             angle=54, basket=True, red=True, dishes=1),
        dict(site='Калино · пилорама', x=-11962.99, z=4198.62, h=39.5,
             angle=41, frame=True, base=1.44, tip=.55, rows=3, pair=True, red=True, dishes=3,
             cabinet=[-4.62, -2.96, 43, 3.68]),
        dict(site='Мульково', x=-10630.4, z=890.1, h=26.5, angle=12, basket=True, dishes=1),
        dict(site='Копально', x=-17726.75, z=-269.78, h=32.8, angle=23,
             frame=True, base=1.16, tip=.44, rows=2, red=True, dishes=2,
             cabinet=[1.18, 4.3, 7, 2.91]),
        # South sheet: CellFinder 2022–26. The tall towers at Komarikhinsky
        # and Vereino also have an identifiable base and shadow on Google 18.
        # Uspenka's three mapped masts are part of its own village scene.
        dict(site='Сёла · запад', x=-33276, z=14851, h=26, angle=30, basket=True, dishes=1),
        dict(site='Сёла · восток', x=-33171.4, z=14816, h=32, angle=13,
             frame=True, base=1.2, tip=.48, rows=2, pair=True, red=True, dishes=2),
        dict(site='Никифорово', x=-36121.95, z=10003.22, h=27.5, angle=12,
             basket=True, red=True, dishes=1),
        dict(site='Комарихинский', x=-40010, z=20976, h=32, angle=34,
             frame=True, base=1.32, tip=.46, rows=3, pair=True, red=True, dishes=2,
             cabinet=[-5.7, -4.4, 36, 3.5]),
        dict(site='Станция Комарихинская', x=-40427.39, z=21726.7, h=27.5, angle=42,
             basket=True, dishes=2),
        dict(site='Центральный', x=-28714.54, z=8026.1, h=33, angle=0,
             frame=True, base=1.18, tip=.44, rows=3, red=True, dishes=2,
             cabinet=[0, -4, 0, 3.56]),
        dict(site='Вереино', x=-22052.6, z=7947, h=39.5, angle=43,
             frame=True, base=1.72, tip=.58, rows=3, pair=True, red=True, dishes=3,
             cabinet=[-2.5, -2.6, -45, 3.7], fenced=True),
    ]


# The original grid ended between real towers. Retire its six cut-off
# terminals only. Each negative reference in the export is an index into
# anchors, keyed on coordinates so appending more eastern lines stays safe.
DUMMY = [
    [-9480, -3890.19, 110], [-9627.85, 6140.62, 220], [-9627.85, 6221.13, 35],
    [-9627.85, 6277.66, 500], [-9627.85, 6280.53, 500], [-9627.85, 6274.51, 500],
]
SEAM = {
    6681877980: [-9425.3, -3869.95, 110], 5980725404: [-9605.47, 6116.12, 220],
    1415724829: [-9462.8, 6095.8, 500], 6681889959: [-9452.68, 6103.7, 500],
    6681889958: [-9472.82, 6087.97, 500], -1: [-9620.75, 6213.32, 35],
    6681889895: [-8938.8, -3708.98, 500], 6681889894: [-8995.02, -3708.94, 500],
}


def segments(points, routes):
    bounds = RIM.bounds
    points[-1] = SEAM[-1][:2]
    synthetic = -2

    def interpolate(a, b, t):
        nonlocal synthetic
        synthetic -= 1
        points[synthetic] = [x+(y-x)*t for x, y in zip(points[a], points[b])]
        return synthetic

    def south(a, b):
        return interpolate(a, b, (bounds[3]-points[a][1])/(points[b][1]-points[a][1]))

    for wid, (kv, n, ids) in ordered(routes):
        if wid in (96563661, 96563680):
            # Stop at the first real mast just outside the western limit.
            cut = next(i for i, j in enumerate(ids) if points[j][0] < -49510)
            ids = ids[:cut+1]
        elif wid == 128026933:
            i = ids.index(2948384172)
            ids = [RIVER_SEAM] + ids[i:ids.index(6681877980)+1]
        elif wid == 204363867:
            i = ids.index(5980725404)
            ids = ids[i:i+2]
        elif wid == 711644543:
            ids = [-1, south(11379248689, 11379248690)]
        elif wid == 711202332:
            ids = [ids[0], south(*ids[:2])]
        elif wid in (710714083, 710714084, 710714085):
            ids = ids[-2:]
        for a, b in zip(ids, ids[1:]):
            # A few 110 kV and 35 kV sections trace the corridor without
            # intermediate posts. Fill just those runs at neighbouring pitch.
            d = math.dist(points[a], points[b])
            count = round(d/175) if kv <= 110 and d > 310 else 1
            prev = a
            for i in range(1, count+1):
                t = i/count
                # The forest track bends under the western arms twice in
                # this gap. Use shorter pitches there, on the same centreline.
                if b == RIVER_SEAM and count-i in (1, 2):
                    z = 6665 if count-i == 1 else 6797
                    t = (z-points[a][1])/(points[b][1]-points[a][1])
                end = b if i == count else interpolate(a, b, t)
                yield prev, end, kv, n
                prev = end


def mast(points, kinds, key, near, kv):
    x, z = points[key]
    # Align crossarms on the bisector of the main circuit, even where
    # digitisation reverses. The feeder portals follow the yard axis.
    counts = [n for _, n in near]
    angles = [math.atan2(points[k][1]-z, points[k][0]-x) for k, n in near]
    c = sum(math.cos(2*t) for t in angles)
    s = sum(math.sin(2*t) for t in angles)
    az = math.degrees(math.atan2(s, c))/2+90
    circuits = 2 if 6 in counts else 1
    if kinds.get(key) == 'portal':
        kind, h = 'portal', 9.25 if kv == 35 else 11
        az = {11373203252: 60.25, 11373203254: 60.25, 2948384160: 90.8,
              11626534928: 90.8, 11373203221: 100.0}.get(key, 39.7)
    elif kv == 500:
        if max(counts) == 1:
            kind, h, circuits = 'mono', 43, 0
        elif min(counts) == 1 or len(angles) != 2 or math.hypot(c, s) < 1.99:
            kind, h = 'delta', 43
        else:
            kind, h = 'gate', 42
    elif kv == 220:
        kind, h = 'fork', 35
    else:
        kind, h = 'lattice', 29 if kv == 110 else 20
    # A single lattice tower at the T-junction by the railway. Turn its
    # arms across the feeder and step the branch down to clear the through
    # circuit. The wire drops here are modelled, not surveyed elevations.
    if key == TAP[0]:
        az, h = 101, 35
    if key == TAP[1]:
        h = 25
    # The Nikiforovo turnoff has a low return loop below the through
    # circuit. Keep both sides on their respective arms of the tall mast.
    if key == 6690682960:
        az, h = .6, 35
    elif key in (11373203259, 11373203260):
        h = 18.7
        if key == 11373203259:
            az += 180  # high pin faces outwards over the low return loop
    elif key == 11373203253:
        h = 20.5
    elif key == 2948384157:
        az, h = 22.5, 31
    elif key == 2948384159:
        az, h = 90.8, 23
    elif key == 11373203222:
        h = 17.5
    elif key == 6690709065:
        az, h = 75, 23
    elif key == TRACK_POLE:
        kind, h = 'pole', 20
    return [*rounded([x, z]), kv, kind, round(az, 2), h, circuits]


def pin(points, near, post, a, b, n):
    # At an elbow each phase has its own single-pole support, so normal
    # 3-wire socket pairing cannot infer which one of the three should bind.
    x, z, _, kind, az, _, count = post
    if (n == 1 and kind != 'mono') or (n == 3 and count == 2):
        c, s = math.cos(math.radians(az)), math.sin(math.radians(az))
        sockets = [k for k, m in near[a] if m == n]
        if a == 6690709065:
            # The 35 kV yard only takes one circuit off the twin line.
            return int((points[b][0]-x)*c + (points[b][1]-z)*s > 0)
        assert len(sockets) == (3 if n == 1 else 2)
        sockets.sort(key=lambda k: (points[k][0]-x)*c + (points[k][1]-z)*s)
        return sockets.index(b)
    return -1


def terrain(path):
    with np.load(path) as surface:
        x, z, h = [surface[k].astype(float) for k in ('x', 'z', 'h')]

    def at(u, v):
        sx, sz = (u-x[0])/(x[1]-x[0]), (v-z[0])/(z[1]-z[0])
        i, j = np.floor(sx).astype(int), np.floor(sz).astype(int)
        assert np.all((i >= 0) & (i < len(x)-1) & (j >= 0) & (j < len(z)-1))
        t, q = sx-i, sz-j
        return np.where(t+q <= 1, h[j,i]*(1-t-q)+h[j,i+1]*t+h[j+1,i]*q,
                        h[j+1,i+1]*(t+q-1)+h[j,i+1]*(1-q)+h[j+1,i]*(1-t))

    return at


def low_pin(post):
    return (1.28 if post[3] == 'portal'
            else 7.64 if post[2] == 35 and post[6] == 2
            else 7.80 if post[2] == 110 and post[6] == 1
            else {35: 5.19, 110: 11.22, 220: 6.24, 500: 7.85}[post[2]])


def stringing(at, posts, spans):
    # Cover the lowest phase across the full arm spread. Allow for local
    # relief inside long spans. Recompute only here, never at frame time.
    saddles = []
    for a, b, kv, _ in spans:
        u, v = posts[a], posts[b]
        x, z = u[:2]
        dx, dz = v[0]-x, v[1]-z
        d = math.hypot(dx, dz)
        width = {35: 2.72, 110: 4.5, 220: 8.46, 500: 12.65}[kv]
        t = np.linspace(0, 1, max(7, math.ceil(d/5))+1)
        surface = np.max([at(x+dx*t+q*dz/d, z+dz*t-q*dx/d)
                          for q in np.linspace(-width, width, 5)], axis=0)
        headroom = np.interp(t, [0, 1], [at(*p[:2])-low_pin(p) for p in [u, v]])-surface
        bend = 4*t*(1-t)
        target = 6 if kv == 35 or d < 80 else 9 if kv < 500 else 11
        nominal = max(.23, min(17, d*d*(.000091 if kv >= 220 else .000117)))
        if (a, b) == TAP:
            nominal = 6.1
        room = headroom+u[5]*(1-t)+v[5]*t-target
        deficit = np.max(bend*nominal*.62-room)
        if deficit > 0:
            for k in (a, b):
                if k not in SEAM and posts[k][3] != 'portal':
                    posts[k][5] += math.ceil(deficit)
        saddles.append((t, bend, headroom-target, nominal))
    for (a, b, *_), (t, bend, margin, nominal) in zip(spans, saddles):
        free = margin+posts[a][5]*(1-t)+posts[b][5]*t
        yield round(max(.23, min(nominal, np.min(free[1:-1]/bend[1:-1]))), 2)


def assemble(points, kinds, routes, site):
    from west_surface import Field, OUTLINE
    old = {tuple(p[:3]): p for stem in ('power_lines', 'ne_power', 'nw_power', 'forest_power', 'ridge_power')
           for p in read(S/(stem+'.json'))['nodes']}
    assert all(tuple(p) in old for p in DUMMY)
    spans = list(segments(points, routes))
    extended = Polygon(OUTLINE).buffer(140)
    near = defaultdict(list)
    volts = {}
    for a, b, kv, n in spans:
        for key, other in ((a, b), (b, a)):
            near[key].append((other, n))
            assert volts.setdefault(key, kv) == kv
            q = Point(points[key])
            assert RIM.covers(q) or extended.covers(q), (key, points[key])
    posts = {}
    ids = {k: -1-i for i, k in enumerate(SEAM)}
    new = []
    for key, neighbours in near.items():
        if key in SEAM:
            posts[key] = old[tuple(SEAM[key])]
        else:
            ids[key] = len(new)
            posts[key] = mast(points, kinds, key, neighbours, volts[key])
            new.append(posts[key])
    if any((p/'west_terrain.json').exists() for p in (W/'terrain', S)):
        at = Field().at
    else:
        at = terrain(W/'terrain/surface.npz')
    edges = [[ids[a], ids[b], n, pin(points, near, posts[a], a, b, n),
              pin(points, near, posts[b], b, a, n), sag]
             for (a, b, kv, n), sag in zip(spans, stringing(at, posts, spans))]
    units = [[ids[11373203264], -9989.8, -2959.2], [ids[11373203265], -9981.5, -2949.5]]
    yards = [[name, ring, [[ids[i], x, z] for i, x, z in machines]]
             for name, ring, machines in YARDS]
    save(S/'west_lines.json', dict(retire=DUMMY, anchors=list(SEAM.values()), nodes=new, links=edges,
                                  station=['Мартелово', site, units], southStations=yards,
                                  masts=radio_masts()))
    print(len(new), 'new posts including', sum(k < -2 for k in near), 'interpolated or cut at rim')
    print(len(edges), 'spans', len(SEAM), 'tie-ins', max(p[5] for p in new), 'm tallest')
    print('Span km by voltage:', {kv: round(sum(math.dist(points[a], points[b])
          for a, b, k, _ in spans if k == kv)/1000, 1) for kv in sorted(set(volts.values()))})


if __name__ == '__main__':
    plan = survey()
    clearings(*plan)
    if not {'--clearings', '--plan'}.intersection(sys.argv):
        assemble(*plan)
