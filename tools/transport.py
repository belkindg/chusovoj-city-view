"""Continuous road and rail profiles, earthworks and mapped passenger facilities."""

import base64
import heapq
import math
from collections import defaultdict

import numpy as np
from scipy.ndimage import gaussian_filter1d
from shapely import contains_xy, points as point_array
from shapely.geometry import LineString, Point, Polygon, box
from shapely.strtree import STRtree

from terrain_patches import base_at, smoothstep


BYPASS = ("723125951", "723125952", "621519761", "621519762", "723125940",
          "1053841444", "723125941", "586098452", "1053934322")
# Both 2022 connections as seen on the current imagery. Their ties are projected onto the mapped roads.
TAKMAN_LINKS = {
    "takman-north": ("Съезд к Такману", "52955596", [
        (-1328, -4351), (-1320, -4324), (-1308, -4295), (-1295, -4276), (-1276, -4259),
        (-1251, -4246), (-1218, -4234), (-1189, -4225), (-1156, -4218), (-1126, -4212),
        (-1094, -4210), (-1063, -4215), (-1030, -4225),
    ]),
    "takman-city": ("Съезд на Дальний Восток", "902564199", [
        (-1182, -3974), (-1164, -3997), (-1141, -4023), (-1116, -4050), (-1090, -4069),
        (-1060, -4086), (-1028, -4099), (-1004, -4115), (-988, -4136), (-976, -4164),
        (-966, -4193), (-957, -4221), (-944, -4249), (-929, -4274), (-909, -4300),
        (-888, -4324), (-865, -4348),
    ]),
}
ROAD_SPANS = {
    "723125952": ("usva", "Обход · мост через Усьву", 8.0, 38),
    "621519762": ("rail", "Обход · путепровод", 0.0, 32),
    "723125941": ("vilva", "Обход · мост через Вильву", 12.0, 59),
    "229835326": ("yunosti", "Путепровод Юности", 0.0, 29),
}
STOPS = {
    "639340000": ("Шибаново", ("230485758", "1299611972")),
    "4064153224": ("Чусовская", ("229950989", "229950991")),
    "6446568513": ("130 км", ("230360424",)),
    "6446568514": ("129 км", ("1299611970", "1299611971")),
    "849594090": ("Переезд 3 км", ("402279966", "1095165132")),
    "10029248056": ("6 км", ("1095130802",)),
    "9488560306": ("Земля Постникова", ("1029186457", "1029240856")),
    "849878742": ("Ермак", ("1029169515", "1029169516")),
    "2402536400": ("Лямино", ("231931747",)),
    "268945641": ("120 км", ("294043050", "1032756668")),
    "9500796784": ("Архиповка", ("platform-arkhipovka",)),
}
EXTRA_PLATFORMS = {
    # Low side platform beside the mapped passenger stop position. Length and edge from the orthophoto.
    "platform-arkhipovka": [
        (6220.1, -6243.4), (6233.5, -6198.8), (6236.3, -6199.6),
        (6222.9, -6244.2), (6220.1, -6243.4),
    ],
}
VILVA_RAIL = "45263612"
SLAG_BRIDGE = "229826105"  # measured bridge and approach tracks already in bridges.js
RAIL_HEAD = 0.30


def sections(geometry, kind):
    if geometry.geom_type == kind:
        if not geometry.is_empty:
            yield geometry
    elif hasattr(geometry, "geoms"):
        for part in geometry.geoms:
            yield from sections(part, kind)


def takman_roads(roads):
    ways = {i: LineString(points) for i, _, points in roads}
    for key, (label, join, path) in TAKMAN_LINKS.items():
        coords = list(path)
        for end, line in [(0, ways[join]), (-1, ways["586098452"])]:
            coords[end] = line.interpolate(line.project(Point(coords[end]))).coords[0]
        yield key, {"name": label, "highway": "secondary", "surface": "asphalt"}, coords


def chains(points):
    return np.r_[0, np.cumsum(np.hypot(*np.diff(np.asarray(points), axis=0).T))]


def sample(line, interval, extra=()):
    chain = chains(line.coords)
    required = np.array(sorted({round(s, 5) for s in [*chain, *extra]}))
    even = np.linspace(0, chain[-1], max(2, math.ceil(chain[-1] / interval) + 1))
    nearest = np.searchsorted(required, even)
    left = required[np.maximum(0, nearest - 1)]
    right = required[np.minimum(len(required) - 1, nearest)]
    at = np.sort(np.r_[required, even[np.minimum(abs(even - left), abs(even - right)) > 0.12]])
    points = np.column_stack([np.interp(at, chain, np.asarray(line.coords)[:, i]) for i in (0, 1)])
    keep = np.r_[True, np.diff(at) > 0.001]
    keep[-1] = True
    return at[keep], points[keep]


def smooth_profile(at, target, distance):
    stations = np.linspace(0, at[-1], max(2, int(at[-1] / 6) + 1))
    h = gaussian_filter1d(np.interp(stations, at, target), distance / max(1.0, stations[1]), mode="nearest")
    return np.interp(at, stations, h)


def bounded_profile(target, edges, lower=None, upper=None):
    """Project between the downward and upward grade envelopes of a connected alignment."""
    def extend(values):
        result = values.copy()
        heap = [(y, i) for i, y in enumerate(result) if np.isfinite(y)]
        heapq.heapify(heap)
        while heap:
            y, i = heapq.heappop(heap)
            if y > result[i]:
                continue
            for j, rise in edges[i]:
                end = y + rise
                if end < result[j]:
                    result[j] = end
                    heapq.heappush(heap, (end, j))
        return result

    grade = (extend(target) - extend(-target)) * 0.5
    if lower is not None:
        grade = np.maximum(grade, -extend(-lower))
    if upper is not None:
        grade = np.minimum(grade, extend(upper))
    return grade


class Alignment:
    def __init__(self, way, line, tags, step, extra=()):
        self.way = way
        self.line = line
        self.tags = tags
        self.s, self.xy = sample(line, step, extra)
        self.bridge = tags.get("bridge", "no") != "no"
        self.h = np.zeros_like(self.s)
        self.row = None

    def height(self, p):
        return float(np.interp(self.line.project(p), self.s, self.h))

    def tangent(self, p):
        s = self.line.project(p)
        a, b = [self.line.interpolate(s + d if s + d >= 0 else 0).coords[0] for d in (-2, 2)]
        delta = np.subtract(b, a)
        return delta / np.hypot(*delta)

    def packed(self):
        return np.round(np.column_stack((self.xy[:, 0], self.h, self.xy[:, 1])), 3).ravel().tolist()


def rail_edges(records, ground, wet, water, fixed_heights=None):
    points, uses, constraints = {}, [], []
    for record in records:
        target = ground(*record.xy.T)
        main = record.tags.get("usage") == "main"
        smooth = smooth_profile(record.s, target, 22 if main else 10)
        min_height = np.full_like(smooth, -np.inf)
        if record.bridge:
            banks = np.array([target[0], target[-1]])
            if wet.intersects(record.line):
                banks = np.maximum(banks, water + (3.0 if record.way == VILVA_RAIL else 3.45))
                min_height[:] = min(banks)
            smooth = np.interp(record.s, [0, record.s[-1]], banks)
        record.keys = []
        for p, y, minimum in zip(record.xy, smooth, min_height):
            key = tuple(np.round(p, 2))
            i = points.setdefault(key, len(points))
            if i == len(uses):
                uses.append([])
                constraints.append(-np.inf)
            record.keys.append(i)
            uses[i].append(float(y))
            constraints[i] = max(constraints[i], minimum)
    edges = [[] for _ in points]

    def connect(i, j, max_rise):
        if i != j:
            edges[i].append((j, max_rise))
            edges[j].append((i, max_rise))

    for record in records:
        grade = 0.022 if record.tags.get("usage") == "main" else 0.028
        for a, b, distance in zip(record.keys, record.keys[1:], np.diff(record.s)):
            connect(a, b, distance * grade)

    index = STRtree([record.line for record in records])
    for r, record in enumerate(records):
        if record.bridge:
            continue
        for j in index.query(record.line.buffer(8)):
            other = records[j]
            if j <= r or other.bridge:
                continue
            for i, xy in zip(record.keys, record.xy):
                p = Point(xy)
                d = other.line.distance(p)
                if not 1.5 < d < 7.6:
                    continue
                s = other.line.project(p)
                if not 0.25 < s < other.s[-1] - 0.25:
                    continue
                if abs(np.dot(record.tangent(p), other.tangent(p))) < 0.92:
                    continue
                join = min(np.searchsorted(other.s, s), len(other.s) - 1)
                if join and s - other.s[join - 1] < other.s[join] - s:
                    join -= 1
                connect(i, other.keys[join], 0.10 + abs(other.s[join] - s) * 0.022)

    lower = np.array(constraints)
    upper = np.full_like(lower, np.inf) if fixed_heights else None
    if fixed_heights:
        for point, height in fixed_heights.items():
            if point in points:
                lower[points[point]] = upper[points[point]] = height
    level = bounded_profile(np.array([np.median(v) for v in uses]), edges, lower, upper)
    for record in records:
        record.h = level[record.keys]
        if record.bridge:  # straight bearing line from abutment to abutment
            record.h = np.interp(record.s, [0, record.s[-1]], record.h[[0, -1]])


def end_to_end(ids, ways):
    points, offsets = [], []
    offset = 0.0
    for i, way in enumerate(ids):
        coords = list(ways[way][1])
        if not points:
            following = ways[ids[i + 1]][1]
            reverse = min(math.dist(coords[0], p) for p in (following[0], following[-1])) < min(
                math.dist(coords[-1], p) for p in (following[0], following[-1]))
        else:
            reverse = math.dist(coords[0], points[-1]) > math.dist(coords[-1], points[-1])
        if reverse:
            coords.reverse()
        if points and math.dist(points[-1], coords[0]) > 0.3:
            raise ValueError(f"Disconnected road {way} at {coords[0]}")
        offsets.append((way, offset, offset + chains(coords)[-1]))
        offset = offsets[-1][2]
        points.extend(coords[1:] if points else coords)
    return Alignment(ids[0], LineString(points), {}, 7, [x for _, lo, hi in offsets for x in (lo, hi)]), offsets


def road_profile(route, spans, ground, rail_index, rails, water):
    h = smooth_profile(route.s, ground(*route.xy.T), 22)
    edges = [[] for _ in h]
    for i, distance in enumerate(np.diff(route.s)):
        edges[i].append((i + 1, distance * 0.057))
        edges[i + 1].append((i, distance * 0.057))
    lower = np.full_like(h, -np.inf)
    upper = np.full_like(h, np.inf)
    for way, start, end in spans:
        if way not in ROAD_SPANS:
            continue
        kind, _, over_water, _ = ROAD_SPANS[way]
        mask = (route.s >= start - 0.001) & (route.s <= end + 0.001)
        banks = ground(*route.xy[mask][[0, -1]].T)
        span = LineString(route.xy[mask])
        # The deck is supported at bank height, except where the channel or the wire requires clearance.
        stations = route.s[mask] - start
        average = float(np.mean(banks)) + (0.25 if kind == "yunosti" else 0.65)
        grade = float(np.clip((banks[1] - banks[0]) / span.length, -0.024, 0.024)) if kind == "vilva" else 0.0
        deck = average + grade * (stations - span.length / 2)
        raise_by = max(0, water + over_water - np.min(deck))
        for i in rail_index.query(span, predicate="intersects"):
            rail = rails[i]
            for p in sections(span.intersection(rail.line), "Point"):
                at_crossing = np.interp(span.project(p), stations, deck)
                clearance = 7.45 if kind == "yunosti" else 8.0
                raise_by = max(raise_by, rail.height(p) + RAIL_HEAD + clearance - at_crossing)
        lower[mask] = upper[mask] = deck + raise_by
    route.h = bounded_profile(h, edges, lower, upper)


def map_view(title, subtitle, pos, yaw):
    return {"title": title, "subtitle": subtitle, "x": round(pos[0], 2), "z": round(pos[1], 2),
            "heading": round(yaw, 2)}


def encode_path(points):
    return np.round(points, 3).ravel().tolist()


def structural_piers(record, spacing, forbidden=()):
    count = max(1, round(record.s[-1] / spacing))
    if record.way == "229835326":
        return [0.0, 15.6, 42.9, round(record.s[-1], 2)]
    piers = [0.0]
    for station in np.linspace(0, record.s[-1], count + 1)[1:-1]:
        if any(abs(station - s) < 7.0 for s in forbidden):
            station += 10.0
        if piers[-1] + 9 < station < record.s[-1] - 9:
            piers.append(round(station, 2))
    return piers + [round(record.s[-1], 2)]


def facilities(ways, nodes, road_ways, rail_index, rails, area, catalog=STOPS):
    platforms, stops, crossings = [], [], []
    for node, (name, ids) in catalog.items():
        if node not in nodes:
            continue
        _, xy = nodes[node]
        if not area.covers(Point(xy)):
            continue
        for j, way in enumerate(ids):
            tags, points = ways[way]
            closed = len(points) >= 4 and points[0] == points[-1]
            shape = (Polygon(points).buffer(0) if closed else
                     LineString(points).buffer(float(tags.get("width", 2.3)) / 2, cap_style="flat"))
            part = max(sections(shape, "Polygon"), key=lambda p: p.area)
            center = part.representative_point()
            around = part.intersection(Point(xy).buffer(28))
            if not around.is_empty:
                center = around.representative_point()
            path = rails[rail_index.nearest(center)]
            along = path.tangent(center)
            distance = part.minimum_rotated_rectangle.boundary.length
            finish = min(0.62, max(0.28, 0.35 + distance * 0.00015))
            platforms.append({"name": name, "edge": encode_path(part.exterior.coords[:-1]),
                              "at": encode_path(center.coords[0]), "along": encode_path(along),
                              "floor": finish, "track": path.rail_id, "sign": True, "shelter": j == 0 and name != "Чусовская"})
            if j == 0:
                yaw = math.degrees(math.atan2(along[0], -along[1]))
                if name == "Чусовская":
                    title = "Чусовская · перрон"
                else:
                    title = name
                stops.append(map_view(title, "Железнодорожная платформа", center.coords[0], yaw))

    street = [(LineString(pts), t) for _, t, pts in road_ways if t.get("bridge", "no") == "no"]
    street_index = STRtree([line for line, _ in street])
    control = set()
    for node, (tags, xy) in nodes.items():
        if tags.get("railway") not in {"level_crossing", "crossing"}:
            continue
        p = Point(xy)
        if not area.covers(p):
            continue
        r = rails[rail_index.nearest(p)]
        if r.bridge or r.line.distance(p) > 1.5:
            continue
        options = street_index.query(p.buffer(2))
        if not len(options):
            continue
        motor = tags["railway"] == "level_crossing"
        def road_order(i):
            line, road = street[i]
            path = road["highway"] in {"footway", "path", "steps", "pedestrian", "cycleway"}
            return (path == motor, line.distance(p))
        i = min(options, key=road_order)
        line, t = street[i]
        s = line.project(p)
        a, b = [np.array(line.interpolate(np.clip(s + d, 0, line.length)).coords[0]) for d in (-4, 4)]
        direction = (b - a) / max(0.05, np.hypot(*(b - a)))
        rail = r.tangent(p)
        if abs(direction[0] * rail[1] - direction[1] * rail[0]) < 0.25:
            continue
        active = motor and not any(math.dist(xy, q) < 24 for q in control)
        if active:
            control.add(tuple(xy))
        width = 1.65 if not motor else 7.2 if t["highway"] in {"primary", "secondary", "tertiary"} else 4.8
        crossings.append({"at": encode_path((xy[0], r.height(p) + RAIL_HEAD, xy[1])),
                          "road": encode_path(direction), "rail": encode_path(rail), "width": width, "motor": motor,
                          "light": active and tags.get("crossing:light") == "yes",
                          "barrier": active and tags.get("crossing:barrier", "no") != "no", "sign": active})
    return platforms, stops, crossings


def fit_rails(rail_ways, district, ground, wet, water, fixed_heights=None):
    rails = []
    for index, way, tags, flat in rail_ways:
        line = LineString(list(zip(flat[::2], flat[1::2])))
        if way == SLAG_BRIDGE:
            continue
        clipped = line.intersection(district)
        for piece in sections(clipped, "LineString"):
            if piece.length < 0.25:
                continue
            record = Alignment(way, piece, tags, 8)
            record.row = index
            record.rail_id = len(rails)
            rails.append(record)
    rail_edges(rails, ground, wet, water, fixed_heights)
    return rails, STRtree([r.line for r in rails])


def build(rail_ways, road_ways, ways, nodes, walk_area, view_area, plant, ground, wet, water):
    # Leave the existing custom Усьва bridge and its approach blend in charge of its small corridor.
    old_crossing = LineString(ways[SLAG_BRIDGE][1]).buffer(142)
    district = view_area.difference(plant.buffer(2)).difference(old_crossing)
    rails, rail_index = fit_rails(rail_ways, district, ground, wet, water)

    roads = []
    road_geometry = {way: (t, pts) for way, t, pts in road_ways}
    # The posted name changes along the same road. Connect the deck to the actual approach on each end.
    bridge = road_geometry["229835326"][1]
    approaches = []
    for end in (bridge[0], bridge[-1]):
        adjacent = [(way, pts) for way, (tags, pts) in road_geometry.items() if way != "229835326"
                    and tags.get("name") in {"улица Юности", "улица Льва Толстого"}
                    and min(math.dist(end, p) for p in (pts[0], pts[-1])) < 0.25]
        approaches.append(max(adjacent, key=lambda row: chains(row[1])[-1])[0])
    for ids in (BYPASS, (approaches[0], "229835326", approaches[1])):
        route, spans = end_to_end(ids, road_geometry)
        road_profile(route, spans, ground, rail_index, rails, water)
        for way, start, end in spans:
            mask = (route.s >= start - 0.001) & (route.s <= end + 0.001)
            record = Alignment(way, LineString(route.xy[mask]), road_geometry[way][0], 7)
            record.s, record.xy, record.h = route.s[mask] - start, route.xy[mask], route.h[mask]
            record.width = 10.0 if way in BYPASS else 8.1
            if not record.bridge:
                # At the ends of the city approaches, feather into the city pavement.
                for side, index in ((0, 0), (-1, -1)):
                    if way != ids[index] or way in BYPASS:
                        continue
                    distance = record.s if side == 0 else record.s[-1] - record.s
                    fade = smoothstep(distance / min(28, record.s[-1] * 0.4))
                    original = ground(*record.xy.T)
                    record.h = original + fade * (record.h - original)
            roads.append(record)

    bypass = next(r for r in roads if r.way == "586098452")
    for key in TAKMAN_LINKS:
        tags, coords = road_geometry[key]
        link = Alignment(key, LineString(coords), tags, 5)
        end = bypass.height(Point(coords[-1]))
        start = ground(*link.xy[:1].T)[0]
        # Lock both junction elevations before fitting the new road's longitudinal profile.
        target = smooth_profile(link.s, ground(*link.xy.T), 16)
        target = target * 0.62 + np.linspace(start, end, 2)[0] * 0.38 * (1 - link.s / link.s[-1]) + end * 0.38 * (link.s / link.s[-1])
        for i, coords_at in enumerate(link.xy):
            if link.s[i] < link.s[-1] - 80:
                continue
            point = Point(coords_at)
            blend = smoothstep((18 - bypass.line.distance(point)) / 14)
            target[i] += blend * (bypass.height(point) - target[i])
        edges = [[] for _ in target]
        slope = max(0.105, abs(end - start) / link.s[-1] + 0.01)
        for i, distance in enumerate(np.diff(link.s)):
            edges[i].append((i + 1, distance * slope))
            edges[i + 1].append((i, distance * slope))
        lower, upper = np.full_like(target, -np.inf), np.full_like(target, np.inf)
        lower[[0, -1]] = upper[[0, -1]] = [start, end]
        link.h = bounded_profile(target, edges, lower, upper)
        link.width = 7.8
        roads.append(link)

    platforms, stops, crossings = facilities(ways, nodes, road_ways, rail_index, rails, walk_area.difference(plant))
    road_payload = []
    for road in roads:
        entry = {"way": road.way, "profile": road.packed(), "width": road.width,
                 "main": road.way in BYPASS, "bridge": None}
        if road.way in TAKMAN_LINKS:
            entry["link"] = road.tags["name"]
            middle = road.line.interpolate(road.line.length * 0.58)
            along = road.tangent(middle)
            stops.append(map_view(entry["link"], "Примыкание к обходу Чусового", middle.coords[0],
                                  math.degrees(math.atan2(along[0], -along[1]))))
        if road.way in ROAD_SPANS:
            kind, name, _, spacing = ROAD_SPANS[road.way]
            hits = [road.line.project(p) for i in rail_index.query(road.line, predicate="intersects")
                    for p in sections(road.line.intersection(rails[i].line), "Point")]
            entry["bridge"] = kind
            entry["piers"] = structural_piers(road, spacing, hits)
            middle = road.line.interpolate(0.5, normalized=True)
            along = road.tangent(middle)
            stops.append(map_view(name, "Автомобильная дорога", middle.coords[0], math.degrees(math.atan2(along[0], -along[1]))))
        road_payload.append(entry)

    payload = {"tracks": pack_tracks(rails, rail_index, wet), "roads": road_payload, "platforms": platforms,
               "crossings": crossings, "places": stops}
    return payload, rails, roads


def pack_tracks(rails, rail_index, wet):
    track_payload = []
    for r in rails:
        row = {"way": r.way, "row": r.row, "profile": r.packed(),
               "electric": r.tags.get("electrified") == "contact_line",
               "main": r.tags.get("usage") == "main", "bridge": None}
        if row["electric"] and not r.bridge:
            center = r.line.interpolate(0.5, normalized=True)
            u, v = r.tangent(center)
            adjacent = [rails[i].line for i in rail_index.query(center.buffer(9)) if i != r.rail_id]
            def free_space(side):
                base = Point(center.x - side * v * 3.45, center.y + side * u * 3.45)
                return min((o.distance(base) for o in adjacent), default=10)
            row["poleSide"] = max((1, -1), key=free_space)
        if r.bridge:
            row["bridge"] = "vilva" if r.way == VILVA_RAIL else "water" if wet.intersects(r.line) else "small"
            row["piers"] = structural_piers(r, 44 if r.way == VILVA_RAIL else 32)
        track_payload.append(row)
    return track_payload


def ground_sampler(relief, patches, x0, z0, step):
    grids = []
    for p in patches:
        w, h = p["size"]
        x, z = p["min"]
        s = p["step"]
        v = np.frombuffer(base64.b64decode(p["height"]), dtype="<i2").reshape(h, w) * 0.01
        grids.append((x, z, s, h, w, v))

    def height(x, z):
        value = base_at(relief, x0, z0, step, x, z)
        for ox, oz, s, h, w, v in grids:
            mask = (x >= ox) & (x <= ox + (w - 1) * s) & (z >= oz) & (z <= oz + (h - 1) * s)
            if np.any(mask):
                value[mask] = base_at(v, ox, oz, s, x[mask], z[mask])
        return value

    return height


class CorridorSurface:
    """Rail formation or carriageway and its cut/fill slopes."""

    reach = 39.0

    def __init__(self, records, road=False):
        self.records = records
        lines, starts, ends, heights, widths, supported = [], [], [], [], [], []
        for r in records:
            lines.extend(LineString([a, b]) for a, b in zip(r.xy, r.xy[1:]))
            starts.extend(r.xy[:-1])
            ends.extend(r.xy[1:])
            heights.extend(zip(r.h, np.diff(r.h)))
            widths.extend([r.width / 2 + 1.4 if road else 3.65] * (len(r.xy) - 1))
            supported.extend((not r.bridge) | (r.s[1:] <= 8.0) | (r.s[:-1] >= r.s[-1] - 8.0))
        self.lines = lines
        self.index = STRtree(lines)
        self.starts, self.ends = np.array(starts), np.array(ends)
        self.heights, self.widths, self.supported = np.array(heights), np.array(widths), np.array(supported)
        self.deck_clearance = 0.65 if road else 0.1
        self.road = road

    def grade(self, x, z, ground, valid):
        if not self.lines:
            return ground
        rows = np.flatnonzero(valid)
        flat = np.column_stack((x.ravel()[rows], z.ravel()[rows]))
        (where, which), d = self.index.query_nearest(point_array(flat), max_distance=self.reach, return_distance=True,
                                                    all_matches=False)
        delta = self.ends[which] - self.starts[which]
        u = np.clip(np.sum((flat[where] - self.starts[which]) * delta, axis=1) / np.sum(delta * delta, axis=1), 0, 1)
        target = self.heights[which, 0] + u * self.heights[which, 1]
        selected = rows[where]
        current = ground.ravel()[selected]
        offset = d - self.widths[which]
        change = target - current
        # Excavation at bridge ends can extend several spans into the natural bank.
        # Within the open span remove soil above the deck without raising the valley floor.
        change = np.where(self.supported[which], change, np.minimum(0, change - self.deck_clearance))
        run = np.maximum(0, offset)
        slope = np.where(change > 0, 0.61, 0.78)
        earth = np.sign(change) * np.maximum(0, abs(change) - slope * run)
        earth *= smoothstep((self.reach - d) / 12.0)
        result = ground.copy()
        result.ravel()[selected] = current + earth
        if self.road and len(flat):
            # At a taper both road footprints can cover the same terrain vertex.
            # Preserve the lower formation as well as the centre line of the closest road.
            nearby = np.unique(where)
            near_points = point_array(flat[nearby])
            vertex, segment = self.index.query(near_points, predicate="dwithin", distance=7.6)
            raw = flat[nearby[vertex]]
            a = self.starts[segment]
            v = self.ends[segment] - a
            t = np.clip(np.sum((raw - a) * v, axis=1) / np.sum(v * v, axis=1), 0, 1)
            distance = np.hypot(*(raw - a - t[:, None] * v).T)
            on_road = distance <= self.widths[segment] - 0.5
            height = self.heights[segment, 0] + t * self.heights[segment, 1] - 0.17
            np.minimum.at(result.ravel(), rows[nearby[vertex[on_road]]], height[on_road])
        return result


def terrain_insets(relief, colors, x0, z0, step, rail, road, patches, blocked, water, *, preserve_patches=False):
    """Sample the formation at 3 m. Tile seams use the same function on shared vertices."""
    rail_surface, road_surface = CorridorSurface(rail), CorridorSurface(road, road=True)
    tile = 6
    factor = 6  # 18 m base grid / 3 m insets
    depth, width = relief.shape
    reach = CorridorSurface.reach

    protection = blocked.union(water)

    def shape(x, z, ground):
        valid = ~contains_xy(protection, x, z)
        rail_level = rail_surface.grade(x, z, ground, valid)
        road_level = road_surface.grade(x, z, ground, valid)
        use_road = abs(road_level - ground) > 0.02
        return np.where(use_road, road_level, rail_level)

    gx, gz = np.meshgrid(x0 + np.arange(width) * step, z0 + np.arange(depth) * step)
    coarse = np.round(shape(gx, gz, relief) * 10) * 0.1
    old_cover = np.zeros((depth - 1, width - 1), dtype=bool)
    existing = []
    sections = [*rail, *road]
    lines = STRtree([r.line for r in sections])
    for patch in patches:
        i0, j0, i1, j1 = patch["cells"]
        old_cover[j0:j1, i0:i1] = True
        existing.append((i0, j0, i1, j1))
        if preserve_patches:
            continue
        x, z, w, h, s = *patch["min"], *patch["size"], patch["step"]
        bounds = box(x, z, x + s * (w - 1), z + s * (h - 1))
        if not len(lines.query(bounds.buffer(reach), predicate="intersects")):
            continue
        grid_x, grid_z = np.meshgrid(x + np.arange(w) * s, z + np.arange(h) * s)
        h = np.frombuffer(base64.b64decode(patch["height"]), dtype="<i2").reshape(h, w) * 0.01
        surface = shape(grid_x, grid_z, h)
        patch["height"] = base64.b64encode(np.round(surface * 100).astype("<i2").tobytes()).decode("ascii")
    historic_height = ground_sampler(coarse, patches, x0, z0, step)
    indices = set()
    for road_or_rail in sections:
        for x, z in road_or_rail.xy:
            i, j = (x - x0) / (step * tile), (z - z0) / (step * tile)
            margin = reach / (step * tile)
            for col in range(math.floor(i - margin), math.floor(i + margin) + 1):
                for row in range(math.floor(j - margin), math.floor(j + margin) + 1):
                    indices.add((col, row))

    # Split a tile at the boundaries of the earlier quarry and industrial insets.
    # The adjacent base cells still get a fine rail or road surface.
    bounds = []
    cover = old_cover.copy()
    for i, j in sorted(indices):
        i0, j0, i1, j1 = i * tile, j * tile, min((i + 1) * tile, width - 1), min((j + 1) * tile, depth - 1)
        if i0 < 0 or j0 < 0 or i0 >= i1 or j0 >= j1:
            continue
        cuts = [(a, b, c, d) for a, b, c, d in existing if i0 < c and a < i1 and j0 < d and b < j1]
        xs = sorted({i0, i1, *(x for a, _, c, _ in cuts for x in (a, c) if i0 < x < i1)})
        zs = sorted({j0, j1, *(z for _, b, _, d in cuts for z in (b, d) if j0 < z < j1)})
        for left, right in zip(xs, xs[1:]):
            for top, bottom in zip(zs, zs[1:]):
                if old_cover[top, left]:
                    continue
                area = box(x0 + left * step, z0 + top * step, x0 + right * step, z0 + bottom * step)
                if blocked.covers(area):
                    continue
                bounds.append((left, top, right, bottom))
                cover[top:bottom, left:right] = True
    s = step / factor
    out = []
    for i0, j0, i1, j1 in bounds:
        fi, fj = np.meshgrid(i0 + np.arange((i1 - i0) * factor + 1) / factor,
                             j0 + np.arange((j1 - j0) * factor + 1) / factor)
        x, z = x0 + fi * step, z0 + fj * step
        h = base_at(relief, x0, z0, step, x, z)
        surface = shape(x, z, h)
        boundary = base_at(coarse, x0, z0, step, x, z)
        for di, dj, strip in [(0, -1, np.s_[0, :]), (0, 1, np.s_[-1, :]),
                              (-1, 0, np.s_[:, 0]), (1, 0, np.s_[:, -1])]:
            ii = np.clip(np.floor(fi[strip] + di * 0.01).astype(int), 0, width - 2)
            jj = np.clip(np.floor(fj[strip] + dj * 0.01).astype(int), 0, depth - 2)
            surface[strip] = np.where(old_cover[jj, ii], historic_height(x[strip], z[strip]),
                                      np.where(cover[jj, ii], surface[strip], boundary[strip]))
        if np.max(abs(surface - h)) < 0.055:
            continue
        col = np.stack([base_at(c, x0, z0, step, x, z) for c in colors.transpose(2, 0, 1)], axis=-1)
        scar = smoothstep((abs(surface - h) - 0.24) / 2.3)
        scar[contains_xy(water, x, z)] = 0
        color = col + scar[..., None] * (np.array([147, 139, 108]) - col) * 0.68
        out.append({"id": f"transport-{i0}-{j0}", "min": [round(float(x[0, 0]), 3), round(float(z[0, 0]), 3)],
                    "step": s, "size": list(surface.shape[::-1]), "cells": [i0, j0, i1, j1],
                    "height": base64.b64encode(np.round(surface * 100).astype("<i2").tobytes()).decode("ascii"),
                    "color": base64.b64encode(np.clip(color, 0, 255).astype("uint8").tobytes()).decode("ascii")})
    return coarse, out
