"""Build the Antybary landscape shared by the desktop and browser editions.

Run with Python 3, numpy and shapely 2 after the base city and woodland export.
Only west_ant_plan.json and west_ant_trees.json are written. All measurements
are in west_ant_survey.py. The downloaded research photos aren't a build input.
"""
import base64
from dataclasses import dataclass
from math import cos, hypot, radians, sin, sqrt
import json
from pathlib import Path
import random

import numpy as np
from shapely import STRtree
from shapely.geometry import LineString, Point, Polygon, box
from shapely.geometry.polygon import orient
from shapely.ops import unary_union

import west_ant_survey as survey


ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "src"
C, S = 0.9, sqrt(1.0 - 0.9**2)
HOMES = "LDCMVT"


def read(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def store(name, data):
    text = json.dumps(data, ensure_ascii=False, separators=(",", ":"), allow_nan=False)
    (SRC / f"west_ant_{name}.json").write_text(text + "\n", encoding="utf-8")


def xz(u, v):
    return [round(-6300 + C*u - S*v, 2), round(-920 + S*u + C*v, 2)]


def uv(x, z):
    return C*(x+6300) + S*(z+920), C*(z+920) - S*(x+6300)


def pairs(coords):
    return [xz(u, v) for u, v in coords]


def world(p):
    return pairs(orient(p).exterior.coords[:-1])


def parse(s):
    return np.fromstring(s, dtype=float, sep=" ").reshape((-1, 2)).tolist()


def lines(s):
    return [a.split() for t in s.splitlines() if (a := t.partition("#")[0].strip())]


def pieces(geometry, cls=LineString):
    if geometry.is_empty:
        return
    if isinstance(geometry, cls):
        yield geometry
    for obj in getattr(geometry, "geoms", []):
        yield from pieces(obj, cls)


def rectangle(u, v, w, h, angle):
    a = cos(radians(angle))
    b = sin(radians(angle))
    return Polygon([(u + w*i*a - h*j*b, v + w*i*b + h*j*a)
                    for i, j in [(0.5, 0.5), (-0.5, 0.5), (-0.5, -0.5), (0.5, -0.5)]])


@dataclass
class Structure:
    u: float
    v: float
    width: float
    depth: float
    angle: float
    kind: str

    def __post_init__(self):
        self.p = rectangle(self.u, self.v, self.width, self.depth, self.angle)
        self.home = self.kind[0] in HOMES
        self.glass = self.kind[0] == "P"
        self.entry = None
        self.path = None
        self.toe = None


def buildings():
    return [Structure(*map(float, row[:5]), row[5]) for row in lines(survey.BUILDINGS)]


def axes():
    ret = {k: (name, width, kind, LineString(parse(s)))
           for k, (name, width, kind, s) in survey.AXES.items()}
    # Existing field routes continue beyond the settlement. Replace their
    # surfaces only up to the edge of the cut, leaving the whole map line.
    ret[101] = ("", 3.93, "r", LineString(parse("1346 -77 1342 -88.8 1340 -99 1341 -110 1346 -125 1351 -140 1351.4 -148.4")))
    ret[102] = ("", 2.9, "d", LineString(parse("1916 -77.6 1924 -98 1924.8 -120.4")))
    ret[103] = ("", 2.8, "d", LineString(parse("2801 -13 2804 -52 2803.5 -62.3")))
    ret[104] = ("", 2.8, "d", LineString(parse("2804 -52 2809.6 -62.4")))
    return ret


def paving_masks():
    # These local rectangles cover only previous ribbons. The long axes at
    # both ends and the two field approaches go on outside these rectangles.
    regions = [
        (3.9, -15, 310, 55), (281, -41, 661, 80), (626, -50, 844, 75),
        (760, -109, 1233, 76), (1190, -96, 1844, 126),
        (1300, -148, 1383, -56), (1815, -120, 2207, 128),
        (2184, -93, 2498, 122), (2400, -25, 2810, 118),
        (2780, -62, 2824, 21),
        (803, 36, 920, 225), (908, 171, 988, 255), (967, 177, 1225, 321),
        (1198, 281, 1717, 340), (1673, 81, 1768, 292),
        (1710, 232, 2212, 320), (2182, 220, 2380, 284), (2312, 80, 2515, 247),
    ]
    return [world(box(*r)) for r in regions]


def original_rows(city):
    # In-place road updates preserve the routing/railway indices.
    tips = {
        5: (-3773.5, 289.1), 6: (-5054.9, -402.3), 7: (-4291.5, 314.2),
        8: (-4730.6, -135), 9: (-5633, -402.8), 10: (-5054.9, -402.3),
        11: (-5084.4, -400.9), 12: (-5217.1, -464.9), 13: (-6029.6, -816.2),
        14: (-4686.6, -211.1), 15: (-4103.9, 254.7), 16: (-4867.8, 51.2),
    }
    found = {}
    for n, start in tips.items():
        rs = [r for r in city["roads"] if tuple(r[5][:2]) == start and
              (n not in (6, 10) or bool(r[2]) == (n == 6))]
        if len(rs) != 1:
            raise ValueError(f"Antybary road {n} has {len(rs)} matches")
        found[n] = [*start, *rs[0][5][-2:]]
    return found


def river(city):
    old = np.array(city["water"][0][0]).reshape((-1, 2)).tolist()
    a = old.index([-5346.3, -87.8])
    b = old.index([-6352.2, -918])
    if b-a != 15:
        raise ValueError("Check the western bank against the new hydrography")
    fresh = parse(survey.BANK)[1:-1]
    corrected = old[:a+1] + pairs(reversed(fresh)) + old[b:]
    holes = [np.asarray(q).reshape((-1, 2)) for q in city["water"][0][1:]]
    if not Polygon(corrected, holes).is_valid:
        raise ValueError("Bank crosses an island")
    # Shore profile in increasing u. Stop before the oxbow beyond the orchards.
    bank = [uv(*old[b])] + fresh + [uv(*old[a])]
    for x, z in reversed(old[:a]):
        u, v = uv(x, z)
        if u >= 2425:
            break
        bank.append((u, v))
    return [old[a], old[b], pairs(reversed(fresh)), b-a-1], LineString(bank)


def safety_sites():
    pts = []
    for x, z, voltage, kind, *_ in read(SRC / "power_lines.json")["nodes"]:
        u, v = uv(x, z)
        if -240 < u < 3300 and -300 < v < 400:
            pts.append(Point(u, v).buffer(4.2 if voltage >= 110 else 3.1 if kind == "lattice" else 1.1))
    return unary_union(pts)


def property_lines(roads):
    lots = []
    fronts = []
    boundaries = []
    for ri, direction, s in survey.LOTS:
        name, width, _, road = roads[ri]
        pts = np.asarray(road.coords)
        front = pts[pts[:, 0].argsort()]
        for index, r in enumerate(s.split()):
            ids = list(map(float, r.split(":")))
            u, b, v = ids[0], ids[-2], ids[-1]
            # u=2795 is the final bend of Naberezhnaya. Its detached yards
            # are traced individually, outside this interpolation.
            gap = width*.5 + (2.8 if ri == 6 and 1983 <= u <= 2013 else 1.12)
            z = np.interp(u, front[:, 0], front[:, 1]) + direction*gap
            if index:
                between = [(x, y + direction*gap) for x, y in front if prev[0] < x < u]
                edge = [prev, *between, (u, z)]
                p = Polygon([*edge, (b, v), back]).buffer(0)
                lots.extend(pieces(p, Polygon))
                fronts.append(LineString(edge))
                boundaries.append(LineString([back, (b, v)]))
            prev, back = (u, z), (b, v)
            boundaries.append(LineString([prev, back]))
    for s in survey.DETACHED:
        p = Polygon(parse(s))
        lots.append(p)
        boundaries.append(LineString(p.exterior.coords))
    # Roadside barn and the uphill return fence at the turn-off.
    # The narrow opening faces the link with the field lane.
    fronts += [LineString(parse("1309 -91 1323 -89 1323 -70.4 1315.8 -68.1")),
               LineString(parse("1312.6 -68.4 1307.3 -69.5 1309 -91")),
               LineString(parse("1323 -89 1329 -99 1332 -115 1336 -132 1339 -144")),
               LineString(parse("1312.45 27.6 1312.8 22.8 1313.5 9 1314.1 6.4"))]
    return lots, fronts, boundaries


def along(p, side, distance, outward):
    a, b = np.asarray(p.exterior.coords)[side:side+2]
    e = b - a
    e /= np.linalg.norm(e)
    return a + e*distance + np.array([e[1], -e[0]])*outward


def entrances(items, roads, lots, poles, original):
    # A stair and the route to its wicket are fitted together. At tight
    # frontages use the side of the house instead of reducing the road width.
    lanes = [(line, w) for n, (_, w, _, line) in roads.items()
             if n <= 25 or n >= 34]
    # The two existing upland tracks remain outside the village paving cut.
    for k in (2, 3):
        row = next(r for r in original if r[5][:2] == ([-2975.7, -502.1] if k == 2 else [-2942.6, -451.2]))
        lanes.append((LineString([uv(*pt) for pt in np.asarray(row[5]).reshape((-1, 2))]), row[1]))
    public = unary_union([line.buffer(w/2 + .19) for line, w in lanes])
    blocks = [b.p for b in items]
    stairs, paths, gaps = [], [], []
    for i, b in enumerate(items):
        if not b.home:
            continue
        # The white brick house is entered through the lower side wing.
        # Fit its landing to that wall, keeping the large volume in the
        # obstruction test. Both volumes remain on the map.
        item = b
        ring = 384 if i == 98 else i
        b = items[ring]
        centre = Point(b.u, b.v)
        own = next(p for p in lots if p.covers(centre))
        close = sorted(lanes, key=lambda r: r[0].distance(centre))[:3]
        around = unary_union([p for k, p in enumerate(blocks) if k != ring and p.distance(centre) < 115]
                              + [p for p in stairs if p.distance(centre) < 75]
                              + [poles])
        best = None
        for wall in [1, 3, 0, 2]:
            L = b.width if wall % 2 == 0 else b.depth
            prefer = 4.6 if wall == 2 else (3.1 if wall == 0 else 0)
            # Fronts with continuous windows stay clear of generic porches.
            # Confirmed front doors, measured from the right corner.
            front = {21: .846, 86: .64, 98: .23, 229: .32}
            side = {131: 3, 138: 1, 142: 1, 149: 3, 151: 1, 156: 3,
                    189: 1, 216: 3, 218: 3, 252: 1, 256: 1, 263: 3,
                    272: 3, 314: 3, 333: 1}
            positions = (1.45, L - 1.45, L * .5)
            if i in front:
                if wall == 0:
                    positions = (L * front[i],)
                    prefer = -10
                else:
                    prefer += 20
            elif wall == 0:
                prefer += 26
            elif i in side and side[i] != wall:
                prefer += 4.6
            for t in positions:
                # On the side return, positions nearest the front come first.
                near_front = t if wall == 1 else L-t if wall == 3 else 0
                p = along(b.p, wall, t, .08)
                for cap in [1.87, 1.28, .84]:
                    tip = along(b.p, wall, t, cap)
                    stay = LineString([p, tip]).buffer(.84, cap_style="flat")
                    if public.intersects(stay) or around.distance(stay) < .16:
                        continue
                    cost = prefer + (1.87-cap)*3.9 + near_front*.21
                    for feature, width in close:
                        start = feature.project(Point(tip))
                        minimum = feature.distance(Point(tip))
                        if best and cost + minimum > best[0]:
                            continue
                        for delta in [0, -3.7, 3.7, -7.3, 7.3]:
                            q = feature.interpolate(max(0, start+delta)).coords[0]
                            route = LineString([p, tip, q])
                            d = route.length + cost
                            if best and d >= best[0]:
                                continue
                            if b.p.distance(LineString([tip, q])) < .62 or around.distance(route) < .67:
                                continue
                            d += max(0, route.difference(own).length - width/2 - 1.8)*2
                            if not best or d < best[0]:
                                best = d, [wall, round(t, 2), cap], stay, route
                    if best:
                        break
        if not best:
            raise ValueError(f"No door route from {(b.u, b.v)}")
        _, item.entry, item.toe, item.path = best
        if i != ring:
            item.entry.append(ring)
        stairs.append(item.toe)
        paths.append([1.11, pairs(item.path.coords)])
        gaps.append(item.path.buffer(1.01))
    # A garage apron can be oblique on a bend. Leave an open gap in the
    # fence even on plots where the garage itself takes up the frontage.
    for i, b in enumerate(items):
        if b.kind[0] != "G":
            continue
        centre = Point(b.u, b.v)
        road = min(lanes, key=lambda it: it[0].distance(centre))[0]
        start = along(b.p, 0, b.width/2, .1)
        end = road.interpolate(road.project(Point(start)))
        apron = LineString([start, end.coords[0]])
        if apron.length > 15 or apron.intersects(b.p):
            continue
        if any(p.distance(apron) < 1.46 for k, p in enumerate(blocks) if k != i):
            continue
        paths.append([3.04, pairs(apron.coords)])
        gaps.append(apron.buffer(1.83))
    return paths, unary_union(stairs), unary_union(gaps), public


def yard_entries(items, fronts, paths, stairs, gaps, structures, poles):
    # Fork shorter drives towards the centre of the open bay. Long drives
    # follow the same visible wheel marks as the village streets. Do not
    # plant or put a rail back across these routes.
    openings = [gaps]
    passages = []
    fittings = []
    rails = unary_union(fronts)
    blocked = unary_union([stairs, structures, poles])
    paths_to_doors = unary_union([b.path for b in items if b.home])
    for style, u, v, x, z in lines(survey.DRIVES):
        start, end = (float(u), float(v)), (float(x), float(z))
        lane = LineString([start, end])
        if blocked.distance(lane) < 1.26:
            raise ValueError(f"Access to yard blocked at {start}")
        paths.append([2.62, pairs(lane.coords)])
        openings.append(lane.buffer(1.68, quad_segs=2))
        cross = lane.intersection(rails)
        if cross.is_empty:
            continue
        if cross.geom_type != "Point" or cross.distance(Point(start)) < 2.18:
            continue
        # The two leaves open inwards. Check the space occupied by each
        # against all steps and footpaths, including the neighbour's.
        d = (np.asarray(end) - start) / lane.length
        t = np.array([-d[1], d[0]])
        centre = np.array(cross.coords[0])
        pivots = [centre + t*s for s in (1.89, -1.89)]
        tips = [q + d*1.45 + t*s for q, s in zip(pivots, (-.56, .56))]
        leaves = [LineString(pair) for pair in zip(pivots, tips)]
        if any(blocked.distance(p) < .34 or paths_to_doors.distance(p) < .66 for p in leaves):
            continue
        passages.append([style, pairs([pivots[0], tips[0], pivots[1], tips[1]])])
        fittings.extend([p.buffer(.39) for p in leaves])
    return passages, unary_union([*openings, *fittings])


def lane_fences(fronts, boundaries, exclusion, roads):
    # Clip complete runs with the access geometry before splitting them,
    # so the graphics, the collision outlines and the wickets have one gap.
    fences = []
    ground = []
    for index, (style, lineset) in enumerate([("yard", boundaries), ("street", fronts)]):
        for n, edge in enumerate(lineset):
            paint = None
            if index:
                mid = edge.interpolate(.5, normalized=True)
                for ri, left, right, skin in survey.FENCE_RUNS:
                    if left <= mid.x < right and roads[ri][3].distance(mid) < 4.4:
                        paint = skin
                        break
            clean = edge.difference(exclusion)
            if index:
                # Open forecourts in front of both brick balconies.
                clean = clean.difference(box(785.6, 36.2, 799.6, 41.4))
                clean = clean.difference(box(884.5, 23.9, 908, 32.5))
                if 1306 < mid.x < 1340 and mid.y < -65:
                    paint = "low"
                if 1311 < mid.x < 1315 and 6 <= mid.y < 28:
                    paint = "mint" if mid.y > 13 else "low"
            for span in pieces(clean):
                if span.length < (1.97 if index else 3.4):
                    continue
                coords = span.simplify(.22).coords
                for a, b in zip(coords, list(coords)[1:]):
                    line = LineString([a, b])
                    if line.length < 1.18:
                        continue
                    k = ("timber" if n % 5 in (1, 2) else "low") if style == "street" else "yard"
                    fences.append([paint or k, pairs(line.coords)])
                    ground.append(line)
    return fences, ground


def plantings(rows, yards, roads):
    # A four- to seven-metre spacing in gardens, with lower willows along
    # the bank. Don't plant on the cropped strips, access routes or pylons.
    latest = random.Random(574328)
    cells = {}
    out = []
    keep = STRtree(rows)
    def place(u, v, nominal, kind, fixed=False, verge=False):
        h = nominal
        if not fixed:
            if 1985 < u < 2046 and 39 < v < 93:
                return
            if kind == 7 and latest.random() < .53:
                kind = 6
            h *= latest.uniform(.73, 1.19)
            if kind == 6:
                h = min(4.25, h*.53)
            # Only low ground cover in front of the carved diamond panels.
            if 1182.8 < u < 1190.1 and 15.3 < v < 19:
                kind, h = 6, min(.68, h)
        if 1430 < u < 1660 and v < 300:
            if min(abs(1526 - v*.267-u), abs(1634 - v*.15-u)) < 17:
                kind, h = 6, min(h, 3.45)
        point = Point(u, v)
        if verge:
            size = max(.48, h*(.407 if kind == 6 else .202 if kind in (1, 2, 3) else .269))
        else:
            size = max(1.33, min(h*.31, 3.45))
        if len(keep.query(point, predicate="dwithin", distance=size)):
            return
        i, k = int(u//7), int(v//7)
        for a in range(i-1, i+2):
            for b in range(k-1, k+2):
                if any(hypot(u-x, v-z) < .93*(size+r) for x, z, r in cells.get((a, b), [])):
                    return
        cells.setdefault((i, k), []).append((u, v, size))
        out.append([*xz(u, v), round(h, 1), kind, latest.randrange(6)])
        return True

    for u, v, h, kind in survey.FRONT_TREES:
        for du, dv in [(0, 0), (0, -.39), (0, .4), (-1, 0), (1, 0), (-1.4, -.6), (1.4, .7)]:
            if place(u+du, v+dv, h, kind, fixed=True, verge=True):
                break
    for row in survey.GREENERY:
        place(*row, fixed=True)
    for k, sign, u0, u1, spacing, height in survey.FRONT_GROVES:
        _, width, _, line = roads[k]
        front = np.asarray(line.coords)
        for u in np.arange(u0, u1, spacing):
            x = u + latest.uniform(-.74, .74)
            v = np.interp(x, *front.T)
            h = height * latest.uniform(.62, 1.19)
            for reach in [latest.uniform(1.26, 2.9), 1.1, 3.51, 4.97]:
                z = v + sign*(width/2+reach)
                if place(x, z, h, 6, fixed=True, verge=True):
                    break
    for kind, gap, h, points in survey.GROVES:
        path = LineString(parse(points))
        for j in range(round(path.length/gap)+1):
            p = path.interpolate(j*gap)
            k = kind if latest.random() > .14 else latest.choice([5, 6])
            place(p.x+latest.uniform(-2.2, 2.2), p.y+latest.uniform(-2.8, 2.8), h, k)
    for n, p in enumerate(yards):
        x0, z0, x1, z1 = p.bounds
        count = min(27, max(3, round(p.area/118)))
        for k in range(count):
            x = latest.uniform(x0+1, x1-1)
            z = latest.uniform(z0+1, z1-1)
            if p.contains(Point(x, z)):
                kind, h = latest.choice([(5, 4.3), (5, 5.3), (5, 4.9), (2, 10.3), (0, 7.6), (6, 3.9), (6, 4.7)])
                place(x, z, h, kind)
    return out


def distribution(roads, blocked, roofs):
    groups = []
    # Poles on one verge, switching to the river side where a house is
    # right at the street. Keep wires and crossarms clear of the buildings.
    for ri, start, end, gap, side in [(5, 30, 2930, 37, 1), (6, 616, 856, 38, -1),
                                       (13, 69, 329, 40, 1)]:
        _, width, _, line = roads[ri]
        pts = []
        for d in np.arange(start, min(end, line.length-12), gap):
            candidates = []
            if ri == 6:
                # On the two panoramas either side of the green gable the
                # wooden poles are inside the fence, beside the house row.
                anchor = {654: (1994.18, -71.34), 692: (2038.2, -70.1)}.get(d)
                if anchor and blocked.distance(Point(anchor)) >= .73:
                    if not pts or roofs.distance(LineString([pts[-1], anchor])) >= .87:
                        candidates.append((-1, anchor))
            for shift in (0, -3, 3, -7, 7, -11, 11):
                t = d+shift
                q = line.interpolate(t)
                n = line.interpolate(t+1)
                for s in (side, -side):
                    span = s*(width*.5 + 1.48)
                    post = (q.x+span*(q.y-n.y), q.y+span*(n.x-q.x))
                    if blocked.distance(Point(post)) < .73:
                        continue
                    # Conductors can cross a side lane but must clear every roof.
                    if pts and roofs.distance(LineString([pts[-1], post])) < .87:
                        continue
                    candidates.append((abs(shift) + (0 if s == side else 6), post))
            if not candidates:
                if len(pts) > 1:
                    groups.append(pts)
                pts = []
            else:
                pts.append(min(candidates)[1])
        if len(pts) > 1:
            groups.append(pts)
    # The 2013 approach has short poles along the west edge of the descent.
    descent = parse("1305.4 26 1306.1 -6.4 1306.2 -38.5 1306.3 -61.9")
    if roofs.distance(LineString(descent)) < .87 or any(blocked.distance(Point(p)) < .73 for p in descent):
        raise ValueError("Pole clearance on descent")
    groups.append(descent)
    return groups


def beds(blocked):
    patches = []
    for row in lines(survey.PATCHES):
        u, v, w, h, a = map(float, row[:5])
        # Crop each plot to a simple bed, leaving a path around a greenhouse.
        for scale in (1, .82, .63, .45):
            p = rectangle(u, v, w*scale, h*scale, a)
            if p.area > 7 and blocked.distance(p) > .27 and not any(q.intersects(p) for _, q in patches):
                patches.append((row[5], p))
                break
    return patches


def old_crowns(city):
    xy = np.array([t[:2] for t in city["trees"]
                   if -6580 < t[0] < -3100 and -1330 < t[1] < 848])
    chunks = [xy]
    # Coordinates in the regional 168 m cells are centimetres from the cell
    # centre. localPlanting ignores positions already cut by the woodland pass.
    for name in ["forest_cells", "woodland_cells"]:
        for x, z, code in read(SRC / f"{name}.json"):
            if -6760 < x < -2920 and -1520 < z < 1030:
                if code[0] == ":":
                    local = np.frombuffer(base64.b64decode(code[1:]), "<i2").reshape((-1, 3))[:, :2]
                    chunks.append(local*.01 + [x, z])
                else:
                    chunks.append(np.array(json.loads(code))[:, :2])
    return np.unique(np.vstack(chunks).round(2), axis=0)


def trees(city, roads, items, lots, actions, obstacles, illuminators, bank):
    bases = [b.p for b in items]
    pads = [b.toe for b in items if b.home]
    strips = [v.buffer(width/2) for _, width, _, v in roads.values()]
    wires = [Point(p).buffer(.56) for g in illuminators for p in g]
    shore = Polygon([*bank.coords, (2430, 410), (-60, 410)])
    assert shore.is_valid
    removed = [*lots, *(q.buffer(2.7, join_style="mitre") for q in bases),
               *(q.buffer(2.2) for q in strips), *(q.buffer(1.6) for q in pads),
               *wires, *actions, bank.buffer(4), shore.intersection(bank.buffer(35))]
    bare = []
    for start, stop, depth in survey.BARS:
        edge = bank.intersection(box(start, -1, stop, 400))
        bare.append(edge.buffer(depth + .84))
    removed.extend(bare)
    for kind, gap, h, coords in survey.GROVES:
        removed.append(LineString(parse(coords)).buffer(3.2))
    spatial = STRtree(removed)
    cut, kept = [], []
    for x, z in old_crowns(city):
        u, v = uv(x, z)
        if not (-80 < u < 3120 and -305 < v < 410):
            continue
        point = Point(u, v)
        if len(spatial.query(point, predicate="intersects")):
            cut.append([float(x), float(z)])
        else:
            kept.append(point)
    phone = Point(1151.4, 17.45).buffer(.44)
    exclusions = [*bases, *pads, *actions, *strips, *wires, *kept, *obstacles, *bare, shore, phone]
    return {"cut": cut, "put": plantings(exclusions, lots, roads)}


def build(city):
    houses = buildings()
    roads = axes()
    original = original_rows(city)
    shores, bank = river(city)
    lots, fronts, boundaries = property_lines(roads)
    poles = safety_sites()
    assert all(b.p.distance(poles) > .1 for b in houses)
    surfaces = unary_union([line.buffer(w/2, cap_style="flat") for _, w, _, line in roads.values()])
    for i, b in enumerate(houses):
        for k in houses[i+1:]:
            if b.p.distance(k.p) < .29:
                raise ValueError(f"Roof gap at {(b.u, b.v)} and {(k.u, k.v)}")
        if surfaces.distance(b.p) < .14:
            raise ValueError(f"Building on road at {(b.u, b.v)}")
    collection = unary_union([b.p for b in houses])
    paths, stairs, gaps, public = entrances(houses, roads, lots, poles, city["roads"])
    gates, gaps = yard_entries(houses, fronts, paths, stairs, gaps, collection, poles)
    timber = rectangle(2004.61, -75.806, 1.71, 1.09, 186.5)
    access = unary_union([collection, stairs, gaps, public, poles, timber])
    wires = distribution(roads, access, collection)
    posts = unary_union([Point(p) for group in wires for p in group])
    clear = unary_union([access, posts, surfaces])
    fences, _ = lane_fences(fronts, boundaries, clear.buffer(.46, quad_segs=2), roads)
    plots = beds(clear)
    actions = [p for _, p in plots] + [gaps]
    vegetation = trees(city, roads, houses, lots, actions, [poles, timber], wires, bank)
    # A side occupied by a glazed extension or a covered yard must not
    # show a row of full-height windows behind its lower roof.
    covered = {}
    for i, b in enumerate(houses):
        if not b.home:
            continue
        for side in (1, 2, 3):
            span = b.depth if side != 2 else b.width
            test = LineString([along(b.p, side, d, 0) for d in (.45, span-.45)])
            if any(k != i and test.distance(q.p) < 1.05 and test.intersection(q.p.buffer(1.15)).length > span*.34
                   for k, q in enumerate(houses)):
                covered.setdefault(i, []).append(side)
    plan = dict(
        covered=covered, structures=[[b.kind, world(b.p), *([b.entry] if b.entry else [])] for b in houses],
        replace=shores, bank=pairs(bank.coords), bars=survey.BARS,
        fields=[[kind, pairs(parse(coords))] for kind, coords in survey.FIELDS],
        roads=[[name, w, kind, pairs(line.coords), original.get(k, None if k < 100 else False)]
               for k, (name, w, kind, line) in roads.items()],
        masks=paving_masks(), paths=paths, fences=fences, gates=gates,
        plots=[[kind, world(p)] for kind, p in plots], timber=world(timber),
        poles=[pairs(p) for p in wires]
    )
    print("Buildings", len(houses), "homes", sum(b.home for b in houses),
          "fence sections", len(fences), "cultivated plots", len(plots), "approaches", len(paths),
          "poles", sum(map(len, wires)), "bank", round(bank.length))
    print("Trees", len(vegetation["put"]), "old positions removed", len(vegetation["cut"]))
    return plan, vegetation


def main():
    plan, vegetation = build(read(ROOT / ".build" / "city.json"))
    store("plan", plan)
    store("trees", vegetation)


if __name__ == "__main__":
    main()
