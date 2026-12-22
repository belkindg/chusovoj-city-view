"""Prepare the offline scene from OSM, the elevation tile and the photo atlas."""

import base64
import json
import math
import os
import random
import re
import xml.etree.ElementTree as ET
from collections import defaultdict
from pathlib import Path

import numpy as np
from PIL import Image
from shapely import contains_xy, distance, points, union_all
from shapely.geometry import LineString, Point, Polygon, box
from shapely.geometry.polygon import orient
from shapely.ops import nearest_points, polygonize, split, substring, unary_union
from shapely.strtree import STRtree

from old_town import street_key
from old_town_models import profiles as architecture_profiles
from street_layout import PAVING_TILE_CELLS, UNPAVED, Road, road_layout, terrain_tiles
from street_terrain import clear_ground, elevation_sampler, grade_roads
import terrain_patches
import transport
from nature import frontages, vegetation


ROOT = Path(__file__).resolve().parents[1]
CACHE = Path(os.environ.get("CHUSOVOY_CACHE", ROOT / ".build"))
LON, LAT = 57.808, 58.29225
LON_M, LAT_M = 58666, 111387
WEST, SOUTH, EAST, NORTH = 57.7830, 58.2452, 57.8845, 58.3345   # includes the southern workings of KamGES and the northern White Stone quarry
STEP = 18


def meters(lon, lat):
    return (lon - LON) * LON_M, (LAT - lat) * LAT_M


left, top = meters(WEST, NORTH)
right, bottom = meters(EAST, SOUTH)
walk_area = (box(left, -5440, right, bottom).union(box(-7450, -1350, left, 3370))
             .union(box(-8320, 1650, -7450, 2920))
             .union(box(-4040, -5440, left, -1300))
             .union(box(1350, -7750, 6490, -5435)))
view_margin = 1250


def scene_view(area):
    return area.buffer(view_margin, cap_style="square", join_style="mitre")


def terrain_bounds(view):
    x, z, east, south = view.bounds
    # Keep the established city on the same terrain vertices and paving tile boundaries.
    span = STEP * PAVING_TILE_CELLS
    east_origin, north_origin = left - view_margin, top - view_margin
    x = east_origin + math.floor((x - east_origin) / span) * span
    z = north_origin + math.floor((z - north_origin) / span) * span
    return x, z, east, south, math.ceil((east - x) / STEP) + 1, math.ceil((south - z) / STEP) + 1


view_area = scene_view(walk_area)
x0, z0, x1, z1, nx, nz = terrain_bounds(view_area)


def tags(element):
    return {t.get("k"): t.get("v") for t in element.findall("tag")}


def parts(geometry, kind):
    if geometry.is_empty:
        return
    if geometry.geom_type == kind:
        yield geometry
    elif hasattr(geometry, "geoms"):
        for item in geometry.geoms:
            yield from parts(item, kind)


def coordinates(points):
    return [round(c, 1) for point in points for c in point[:2]]


def rings(shape):
    return [coordinates(r.coords[:-1]) for r in (shape.exterior, *shape.interiors)]


def number(value):
    match = re.fullmatch(r"\s*(\d+(?:[.,]\d+)?)\s*(?:m|м)?\s*", value or "")
    return float(match[1].replace(",", ".")) if match else None


def water(tags):
    return tags.get("natural") == "water" or tags.get("waterway") == "riverbank"


def roof_wings(outline):
    corners = list(outline.exterior.coords)[:-1]
    if len(corners) != 6:
        return None
    for i, (x, z) in enumerate(corners):
        previous, following = corners[i - 1], corners[(i + 1) % len(corners)]
        ax, az = x - previous[0], z - previous[1]
        bx, bz = following[0] - x, following[1] - z
        if ax * bz - az * bx >= 0:
            continue
        for dx, dz in [(ax, az), (bx, bz)]:
            distance = math.hypot(dx, dz)
            if distance < 0.01:
                continue
            line = LineString([(x - 150 * dx / distance, z - 150 * dz / distance),
                               (x + 150 * dx / distance, z + 150 * dz / distance)])
            pieces = [orient(p.simplify(0.16)) for p in split(outline, line).geoms if p.area >= 26]
            if len(pieces) == 2 and abs(sum(p.area for p in pieces) - outline.area) < 6:
                loops = [list(p.exterior.coords)[:-1] for p in pieces]
                if all(len(loop) == 4 for loop in loops):
                    return loops
    return None




def land(tags):
    if tags.get("landuse") in {"forest", "orchard"} or tags.get("natural") == "wood":
        return "wood"
    if tags.get("landuse") in {"industrial", "railway", "commercial", "retail"}:
        return "industrial"
    if tags.get("landuse") in {"residential", "garages"}:
        return "town"
    if tags.get("landuse") in {"grass", "meadow", "recreation_ground", "village_green"} or tags.get("leisure") in {"park", "pitch"}:
        return "meadow"


# Carriageway widths, measured 07.12.2026 on Esri World Imagery z18 (.build/roads/measure_sheet.py,
# sheets .build/roads/sheet-*.jpg, +-1 m): Ленина/Юности/Южная/Клубная 7-8 m; 50 лет ВЛКСМ, Мира,
# Космонавтов, Коммунистическая, Кирова 6.5-7 m; private-sector gravel streets 4-5 m travelled;
# yard drives, garage and parking access 3-4 m. OSM here has no width/sidewalk tags at all.
WIDTH = {
    "trunk": 9.5, "trunk_link": 6.5,
    "primary": 8.1, "secondary": 7.4, "tertiary": 7.0,
    "residential": 6.0, "unclassified": 5.0, "living_street": 4.4, "service": 3.5,
    "pedestrian": 2.9, "footway": 1.6, "path": 1.3, "steps": 1.5, "track": 2.9, "cycleway": 2.1,
}
UNPAVED_WIDTH = {"tertiary": 5.5, "residential": 4.5, "unclassified": 4.0, "living_street": 3.8}
SERVICE_WIDTH = {"driveway": 3.0, "alley": 3.0, "parking_aisle": 5.5}
WALKWAYS = {"pedestrian", "footway", "path", "steps", "track", "cycleway"}


def street_context(buildings, reach=40.0, house_reach=28.0):
    """Which development a stretch of street runs through: 'blocks' (apartment blocks of 3+ storeys),
    'houses' (private sector) or 'other'. Built from the scene buildings: OSM streets carry no such tags."""
    shapes, kinds = [], []
    for shape, height, outline, _ in buildings:
        kind = "house" if shape == "house" else ("block" if shape == "urban" and height >= 8.5 else None)
        if kind:
            shapes.append(Polygon(list(zip(outline[0][::2], outline[0][1::2]))))
            kinds.append(kind)
    tree = STRtree(shapes)

    def context(line):
        near = tree.query(line, predicate="dwithin", distance=reach)
        blocks = sum(kinds[i] == "block" for i in near)
        houses = sum(kinds[i] == "house" and shapes[i].distance(line) < house_reach for i in near)
        if blocks and blocks * 4 >= houses:
            return "blocks"
        return "houses" if houses >= 3 else "other"
    return context


def stretches(line, size=80.0):
    """Equal pieces of at most `size` m, so one OSM way may cross both the new town and the private sector."""
    count = max(1, math.ceil(line.length / size))
    if count == 1:
        return [line]
    return [substring(line, line.length * i / count, line.length * (i + 1) / count) for i in range(count)]


# Street facts confirmed by the user on photo sheets (.build/roads/qa/): street key -> {"surface":
# "asphalt"|"gravel"|{context: ...}, "sidewalks": true|false}. They win over the context guess below.
# Чусовской металлургический завод as it stood with working blast furnaces (.build/plant/, user 08.12.2026):
# parametric elements for src/plant.js; "remove" lists OSM buildings that did not exist then.
PLANT_FILE = Path(__file__).with_name("plant.json")
PLANT = json.loads(PLANT_FILE.read_text(encoding="utf-8")) if PLANT_FILE.exists() else None
STREET_FACTS_FILE = Path(__file__).with_name("street-facts.json")
STREET_FACTS = json.loads(STREET_FACTS_FILE.read_text(encoding="utf-8")) if STREET_FACTS_FILE.exists() else {}


def dressed(tags, context):
    """Tags of a street stretch completed from its context (the source tags stay untouched)."""
    road = tags["highway"]
    out = dict(tags, _context=context)
    facts = STREET_FACTS.get(street_key(tags.get("name"))) if tags.get("name") else None
    if facts:
        surface = facts.get("surface")
        surface = surface.get(context) if isinstance(surface, dict) else surface
        if surface and not tags.get("surface"):
            out["surface"] = surface
        if facts.get("sidewalks") is True and "sidewalk" not in tags:
            out["_profile"] = "microdistrict"
        if "sidewalks" in facts:
            return out
    # Private-sector streets are gravel/dirt on the imagery; OSM rarely says so.
    if not out.get("surface") and road in {"residential", "unclassified", "living_street"} and context == "houses":
        out["surface"] = "gravel"
    # Microdistrict streets: curb, a lawn strip with lamp posts and an asphalt pavement (panoramas of
    # Коммунистическая, Мира, Чайковского, Юности, Космонавтов).
    if (context == "blocks" and road in {"primary", "secondary", "tertiary", "residential"} and tags.get("name")
            and "sidewalk" not in tags and out.get("surface") not in UNPAVED):
        out["_profile"] = "microdistrict"
    return out


def street_width(tags):
    width = number(tags.get("width"))
    if width:
        return width
    road = tags["highway"]
    if road == "service":
        return SERVICE_WIDTH.get(tags.get("service"), WIDTH["service"])
    if tags.get("surface") in UNPAVED and road in UNPAVED_WIDTH:
        return UNPAVED_WIDTH[road]
    if road == "tertiary" and tags.get("_context") == "houses":
        return 6.0
    return WIDTH[road]


def to_payload(array):
    return base64.b64encode(array.tobytes()).decode("ascii")


def grade_street_fronts(gx, gz, heights, pads, elevation):
    # GLO-30 is a surface model, so large roofs show up as raised ground.
    # Blend the street grade into the mapped footprint and its approach.
    samples = points(gx, gz)
    adjusted = np.zeros_like(heights)
    weights = np.zeros_like(heights)
    influence = np.zeros_like(heights)
    for shape, curb, profile in pads:
        cx, cz = shape.centroid.coords[0]
        rx, rz = curb.coords[0]
        width = math.hypot(rx - cx, rz - cz)
        if width < 1:
            continue
        # A frontage further than this is a mismatched street, not an approach to the door.
        if width > 80 and profile["shape"] != "palace":
            continue
        tx, tz = (cz - rz) / width, (rx - cx) / width
        span = 23 if profile["shape"] == "palace" else 10
        entry = LineString([(rx - tx * span, rz - tz * span), (rx + tx * span, rz + tz * span)])
        pad = unary_union([shape, entry]).convex_hull.buffer(5)
        west, south, east, north = pad.buffer(32).bounds
        column = np.flatnonzero((gx[0] >= west) & (gx[0] <= east))
        row = np.flatnonzero((gz[:, 0] >= south) & (gz[:, 0] <= north))
        if len(column) == 0 or len(row) == 0:
            continue
        patch = np.s_[row[0]:row[-1] + 1, column[0]:column[-1] + 1]
        near = np.clip(1 - distance(samples[patch], pad) / 32, 0, 1)
        weight = near * near * (3 - 2 * near)

        samples_along = np.array([-22, -11, 0, 11, 22])
        levels = elevation(rx + samples_along * tx, rz + samples_along * tz)
        max_slope = 0.02 if profile["shape"] == "palace" else 0.075
        slope = np.clip((levels[-1] - levels[0]) / 44, -max_slope, max_slope)
        station = (gx[patch] - rx) * tx + (gz[patch] - rz) * tz
        grade = np.median(levels - samples_along * slope) + station * slope
        adjusted[patch] += weight * grade
        weights[patch] += weight
        influence[patch] = np.maximum(influence[patch], weight)
    grade = np.divide(adjusted, weights, out=heights.copy(), where=weights > 0)
    return heights + influence * (grade - heights)


def frontage_court(shape, profile):
    kind = profile["shape"]
    if profile.get("form") == "station":
        kind = "station"
    sizes = {"palace": (9, 25.4), "school": (4.5, 15.0), "station": (5, 13.0),
             "blueHouse": (1.2, 2.5), "loggiaHouse": (1.2, 2.5),
             "redHouse": (1.2, 2.5), "blueBelt": (1.2, 2.5)}
    if kind not in sizes:
        return None
    margin, depth = sizes[kind]
    theta = math.radians(profile["bearing"])
    x, z = math.sin(theta), -math.cos(theta)

    def front_score(edge):
        (ax, az), (bx, bz) = edge
        dx, dz = bx - ax, bz - az
        length = math.hypot(dx, dz)
        return length * max(0.0, (dz * x - dx * z) / length) ** 6 if length > 0.1 else 0.0

    coords = list(shape.exterior.coords)
    (ax, az), (bx, bz) = max(zip(coords, coords[1:]), key=front_score)
    length = math.hypot(bx - ax, bz - az)
    if length <= 0.1:
        return None
    dx, dz = (bx - ax) / length, (bz - az) / length
    point = lambda u, v: (ax + u * dx + v * dz, az + u * dz - v * dx)
    return Polygon([point(-margin, 0), point(length + margin, 0),
                    point(length + margin, depth), point(-margin, depth)])


def station_gallery(outline):
    # OSM groups the raised link to the bus stop with the station footprint.
    # Split at each end of the glazed span reconstructed in 2021.
    corridor = LineString([(1958.4, 246.2), (1972.8, 225.2)]).buffer(6, cap_style=2)
    span = max(parts(outline.intersection(corridor), "Polygon"), key=lambda p: p.area)
    wings = sorted(parts(outline.difference(corridor), "Polygon"), key=lambda p: p.area, reverse=True)
    return span, wings


def telephone_exchange(outline):
    """Мира 11, АТС (OSM way 54961064 is one outline): split into the volumes of the Гипросвязь-2
    exchange family 602-67.83/602-92.87 (каркас 1.020-1/83, этажи 4.2 м, надстройка на 16.800):
    4-storey hall block, one-bay superstructure along the east wall, 2-storey service wing to the
    south, 1-storey brick entrance annex at the NE corner (panorama 07.12, .build/series/docs/ats)."""
    def side(a, b, offset=0.0, reach=200.0):
        # half-plane right of the directed line a->b (x east, z south), shifted by `offset` metres
        ux, uz = b[0] - a[0], b[1] - a[1]
        n = math.hypot(ux, uz); ux, uz = ux / n, uz / n
        nx, nz = -uz, ux
        a = (a[0] + nx * offset, a[1] + nz * offset)
        p, q = (a[0] - ux * reach, a[1] - uz * reach), (a[0] + ux * reach, a[1] + uz * reach)
        return Polygon([p, q, (q[0] + nx * reach, q[1] + nz * reach), (p[0] + nx * reach, p[1] + nz * reach)])
    biggest = lambda shape: max(parts(shape, "Polygon"), key=lambda part: part.area)
    east_wall = ((-11.7, 2337.2), (-14.5, 2324.8))            # main east wall, directed north
    annex = biggest(outline.intersection(side(*east_wall)))
    main = biggest(outline.difference(annex))
    wing_quad = Polygon([(-15.6, 2347.6), (-12.6, 2360.0), (-32.5, 2364.7), (-35.5, 2352.0)]).buffer(0.15, join_style=2)
    wing = biggest(main.intersection(wing_quad))
    main = biggest(main.difference(wing))
    top = biggest(main.intersection(side(*east_wall, offset=-6.0)))   # 6 m bay, one column step
    main = biggest(main.difference(top))
    return {"": (main, 17.9), "-top": (top, 21.5), "-wing": (wing, 9.5), "-annex": (annex, 4.2)}


def fence_lines(barriers, area, footprint, roads, water_shape, open_fronts=()):
    """Yard fences and walls from OSM, kept off houses, carriageways and water.

    Each fence is [style, height, paint, flat points]; styles: 0 profiled metal sheet,
    1 timber boards, 2 masonry wall, 3 low picket. Untagged fences take the mix seen
    in the private-house streets: mostly corrugated sheet and boards.
    """
    # Surveyed facades are seen unobstructed from the street, so no fence runs across them.
    blocked = unary_union([footprint.buffer(0.25), water_shape, *open_fronts,
                           *(r.line.buffer(r.width * 0.5 + 0.3) for r in roads if r.kind != "path")])
    out, total = [], 0.0
    for way_id, line, t in barriers:
        if not line.intersects(area):
            continue
        rng = random.Random(int(way_id))
        material = t.get("material") or t.get("fence_type") or ""
        if t.get("barrier") == "wall" or material in {"brick", "concrete", "reinforced_concrete", "stone"}:
            style, height = 2, rng.uniform(1.8, 2.4)
        elif material in {"steel", "metal", "sheet"}:
            style, height = 0, rng.uniform(1.75, 2.05)
        elif material == "wood":
            style, height = 1, rng.uniform(1.5, 1.9)
        else:
            r = rng.random()
            style, height = (0, rng.uniform(1.75, 2.05)) if r < 0.55 else (1, rng.uniform(1.5, 1.9)) if r < 0.9 else (3, rng.uniform(1.0, 1.3))
        tagged = number(t.get("height"))
        if tagged and 0.5 < tagged < 4:
            height = tagged
        kept = line.intersection(area).difference(blocked)
        for seg in parts(kept, "LineString"):
            if seg.length < 1.5:
                continue
            total += seg.length
            out.append([style, round(height, 2), rng.randrange(6), coordinates(seg.coords)])
    print(f"{len(out)} fence runs, {total / 1000:.1f} km")
    return out


def read_osm(files):
    nodes, ways, relations, tree_nodes, rail_nodes = {}, {}, {}, {}, {}
    for file in files:
        document = ET.parse(file).getroot()
        nodes.update({p.get("id"): meters(float(p.get("lon")), float(p.get("lat"))) for p in document.findall("node")})
        ways.update({p.get("id"): p for p in document.findall("way")})
        relations.update({p.get("id"): p for p in document.findall("relation")})
        for p in document.findall("node"):
            t = tags(p)
            if t.get("railway"):
                rail_nodes[p.get("id")] = t, nodes[p.get("id")]
            if t.get("natural") == "tree":
                tree_nodes[p.get("id")] = (*meters(float(p.get("lon")), float(p.get("lat"))), t)
    return nodes, ways, relations, tree_nodes, rail_nodes


def relief_sampler(paths):
    tiles = []
    for path in paths:
        with Image.open(path) as dem:
            step = dem.tag_v2[33550][:2]
            west, north = dem.tag_v2[33922][3:5]
            tiles.append((np.asarray(dem), step, west, north))
    rasters = []
    _, (dlon, dlat), dem_west, dem_north = tiles[0]
    next_west = dem_west
    for tile, step, west, north in tiles:
        if (step != (dlon, dlat) or not math.isclose(west, next_west, rel_tol=0, abs_tol=1e-9)
                or north != dem_north or tile.shape[0] != tiles[0][0].shape[0]):
            raise ValueError("DEM tiles must be contiguous on the same pixel grid")
        rasters.append(tile)
        next_west += tile.shape[1] * dlon
    raster = np.concatenate(rasters, axis=1) if len(rasters) > 1 else rasters[0]
    height, width = raster.shape

    def elevation(x, z):
        col = np.clip((LON + np.asarray(x) / LON_M - dem_west) / dlon - 0.5, 0, width - 2)
        row = np.clip((dem_north - LAT + np.asarray(z) / LAT_M) / dlat - 0.5, 0, height - 2)
        i, j = col.astype(int), row.astype(int)
        u, v = col - i, row - j
        return (1 - v) * ((1 - u) * raster[j, i] + u * raster[j, i + 1]) + v * ((1 - u) * raster[j + 1, i] + u * raster[j + 1, i + 1])

    return elevation


def way_points(way, nodes):
    return [nodes[n.get("ref")] for n in way.findall("nd") if n.get("ref") in nodes]


def osm_features(ways, relations, get_points, view_area, bounds, historical_yards, road_view, way_tags=tags):
    x0, z0, x1, z1 = bounds
    roadways, buildings, waters, road_ways = [], [], [], []
    rail_ways, barriers, woods = [], [], []
    osm_green = {"tree_rows": [], "hedges": [], "scrub": []}
    lands = {key: [] for key in ("wood", "meadow", "town", "industrial")}
    used_relation_ways = set()
    gallery = None

    for relation in relations.values():
        t = tags(relation)
        cls = "water" if water(t) else land(t)
        if t.get("natural") == "scrub" and t.get("type") == "multipolygon":
            cls = "scrub"
        if not cls or t.get("type") != "multipolygon":
            continue
        outer, inner = [], []
        for member in relation.findall("member"):
            way = ways.get(member.get("ref"))
            if way is None or member.get("type") != "way":
                continue
            points = get_points(way)
            if len(points) >= 2:
                (inner if member.get("role") == "inner" else outer).append(LineString(points))
                used_relation_ways.add(member.get("ref"))
        geometry = unary_union(list(polygonize(outer))).difference(unary_union(list(polygonize(inner))))
        if cls == "scrub":
            osm_green["scrub"].extend(parts(geometry.intersection(view_area), "Polygon"))
            continue
        (waters if cls == "water" else lands[cls]).extend(parts(geometry.intersection(view_area), "Polygon"))
        if cls == "wood":
            woods.extend((part, t.get("leaf_type")) for part in parts(geometry.intersection(view_area), "Polygon"))

    for way_id, way in ways.items():
        pts = get_points(way)
        if len(pts) < 2:
            continue
        xs, zs = zip(*pts)
        if min(xs) > x1 or max(xs) < x0 or min(zs) > z1 or max(zs) < z0:
            continue
        t = way_tags(way)
        road = t.get("highway")
        if road in WIDTH and t.get("area") != "yes" and t.get("tunnel", "no") == "no":
            # Use the historical site layout for drives inside the restored yard.
            if not ((not t.get('name') or t['name'] == 'Промпарковый проезд')
                    and historical_yards.contains(LineString(pts).interpolate(0.5, normalized=True))):
                road_ways.append((way_id, t, pts))   # laid out after the buildings: see street_context
        restored_rail = way_id == "231931745"  # historical industrial spur between the oil depot and Kalino
        if (t.get("railway") == "rail" or restored_rail) and t.get("tunnel", "no") == "no":
            for seg in parts(LineString(pts).intersection(road_view(way_id)), "LineString"):
                row = ["rail", 2.5, "", t.get("bridge", "no") != "no", False, coordinates(seg.coords)]
                rail_ways.append((len(roadways), way_id, t, row[5]))
                roadways.append(row + [False, 0.03] if restored_rail else row)

        if t.get("natural") == "tree_row":
            osm_green["tree_rows"].append((LineString(pts), t))
        if t.get("barrier") in {"fence", "wall"} and way_id != "53015400":
            barriers.append((way_id, LineString(pts), t))
        if t.get("barrier") == "hedge" and pts[0] != pts[-1]:
            osm_green["hedges"].append(LineString(pts))
        if len(pts) < 4 or pts[0] != pts[-1]:
            continue
        if t.get("barrier") == "hedge":
            osm_green["hedges"].append(LineString(pts))
        if t.get("natural") == "scrub" and way_id not in used_relation_ways:
            osm_green["scrub"].extend(parts(Polygon(pts).buffer(0), "Polygon"))
        cls = "water" if water(t) else land(t)
        if cls and way_id not in used_relation_ways:
            shape = Polygon(pts).buffer(0).intersection(view_area)
            (waters if cls == "water" else lands[cls]).extend(parts(shape, "Polygon"))
            if cls == "wood":
                woods.extend((part, t.get("leaf_type")) for part in parts(shape, "Polygon"))
        building = t.get("building")
        if not building or building in {"no", "construction", "roof", "ruins"}:
            continue
        # This 346 m strip tagged as a house crosses three public streets.
        if way_id == "335302737":
            continue
        if PLANT and way_id in PLANT.get("remove", []):
            continue
        outline = Polygon(pts).buffer(0)
        if outline.area < 6 or not outline.intersects(view_area) or historical_yards.contains(outline.representative_point()):
            continue
        if way_id == "54961064":
            for suffix, (part, part_height) in telephone_exchange(outline).items():
                buildings.append(["works", part_height, rings(orient(part)), way_id + suffix])
            continue
        if way_id == "229820625":
            gallery, (outline, *annexes) = station_gallery(outline)
            buildings.extend(["works", 7.2, rings(orient(annex)), f"{way_id}-exit-{i}"]
                             for i, annex in enumerate(annexes, start=1))
        height, levels = number(t.get("height")), number(t.get("building:levels"))
        # Where tags are sparse, use a proxy height and style based on the footprint.
        shape = "works" if building in {"industrial", "warehouse", "service", "garages", "garage"} or outline.area > 1000 else "urban"
        if outline.area < 185 and building not in {"apartments", "industrial", "commercial", "retail", "school"} and (levels or 1) <= 2:
            shape = "house"
        if height is None:
            height = levels * 3.05 if levels is not None else (
                3.8 if shape == "house" else (7.4 if shape == "works" else (9.3 if outline.area > 260 else 6.4))
            )
        buildings.extend([shape, round(max(2.5, min(height, 75)), 1), rings(orient(shape_part)), way_id]
                         for shape_part in parts(outline, "Polygon") if shape_part.area >= 6)

    return roadways, rail_ways, road_ways, buildings, waters, lands, woods, osm_green, barriers, gallery


def layout_roads(road_ways, buildings, roadways, road_view, ground_route=lambda _, __, pts: pts):
    surface_roads, road_rows = [], {}
    context_of = street_context(buildings)
    for way_id, t, pts in road_ways:
        road = t["highway"]
        cls = "path" if road in WALKWAYS else ("avenue" if road in {"trunk", "primary", "secondary"} else "street")
        bridge = t.get("bridge", "no") != "no"
        pts = ground_route(way_id, t, pts)
        if pts is None:
            continue
        for seg in parts(LineString(pts).intersection(road_view(way_id)), "LineString"):
            flat = coordinates(seg.coords)
            line = LineString(list(zip(flat[::2], flat[1::2])))
            if line.length < 0.10:
                continue
            pieces = [(line, t)] if road in WALKWAYS else [(piece, dressed(t, context_of(piece)))
                                                           for piece in stretches(line)]
            widths = [min(15, max(0.8, street_width(tags_here))) for _, tags_here in pieces]
            road_rows.setdefault(way_id, []).append(len(roadways))
            title = "Обход Чусового" if way_id in transport.BYPASS else t.get("name", "")
            roadways.append([cls, max(widths), title, bridge, way_id == "230729791", flat])
            if not bridge:
                surface_roads.extend(Road(piece, width, cls, tags_here)
                                     for (piece, tags_here), width in zip(pieces, widths))
    return surface_roads, road_rows


def building_shapes(buildings):
    return [Polygon(list(zip(item[2][0][::2], item[2][0][1::2])),
                    [list(zip(loop[::2], loop[1::2])) for loop in item[2][1:]]).buffer(0)
            for item in buildings]


def landscape_colors(height, water_level, gx, gz, lands):
    tint = np.clip((height - water_level) / 105, 0, 1)
    shades = np.empty((*gx.shape, 3), dtype=float)
    shades[:] = [139, 148, 105]
    shades += tint[..., None] * [-24, -14, -16]
    area_types = np.zeros_like(gx, dtype=np.uint8)
    for i, (key, tone) in enumerate([
        ("meadow", [150, 162, 103]), ("wood", [89, 114, 71]),
        ("town", [158, 155, 126]), ("industrial", [150, 148, 136]),
    ], 1):
        if lands[key]:
            mask = contains_xy(unary_union(lands[key]), gx, gz)
            shades[mask] = tone
            area_types[mask] = i
    return shades, area_types, tint


def skalny_tags(way):
    t = tags(way)
    if t.get("highway") == "tertiary_link":
        t["highway"] = "tertiary"
    if t.get("railway") == "abandoned" and t.get("name") == "разобранный ж.д. путь":
        t.setdefault("highway", "path")
    return t


def grade_ponds(polygons, elevation, gx, gz, height):
    levels = []
    fade_radius = STEP * 1.5
    for pond in polygons:
        left, north, right, south = pond.bounds
        px, pz = np.meshgrid(np.linspace(left, right, max(3, math.ceil((right - left) / 12) + 1)),
                             np.linspace(north, south, max(3, math.ceil((south - north) / 12) + 1)))
        inside = contains_xy(pond, px, pz)
        x, z = (px[inside], pz[inside]) if inside.any() else pond.representative_point().coords[0]
        level = round(float(np.quantile(elevation(x, z), 0.4)), 1)
        levels.append(level)
        i0, i1 = gx[0].searchsorted([left - fade_radius, right + fade_radius])
        j0, j1 = gz[:, 0].searchsorted([north - fade_radius, south + fade_radius])
        window = np.s_[j0:j1, i0:i1]
        d = distance(points(gx[window], gz[window]), pond)
        weight = terrain_patches.smoothstep((fade_radius - d) / (STEP * 0.8))
        height[window] -= weight * np.maximum(0, height[window] - (level - 0.65))
    return levels


def expand_skalny(payload, osm, map_path, dem_path, datum):
    extra = read_osm([map_path])
    new_ways = extra[1].keys() - osm[1].keys()
    for existing, incoming in zip(osm, extra):
        existing.update((key, value) for key, value in incoming.items() if key not in existing)
    nodes, ways, relations, tree_nodes, rail_nodes = osm

    def get_points(way):
        return way_points(way, nodes)

    # The railway enters the existing area at Архиповка. The northern road arm reaches 57К-0010.
    approach = ("1028646681", "1028594072", "26300111", "403532342", "1053945018", "403985145")
    district = union_all([box(8300, -9150, 10800, -6450),
                          *(LineString(get_points(ways[way])).buffer(180, quad_segs=4) for way in approach)])
    boundary = Polygon(walk_area.union(district).exterior)
    extended_view = scene_view(boundary)
    new_view = extended_view.difference(view_area)
    local_view = new_view.union(scene_view(district).intersection(view_area))
    ox, oz, east, south, width, depth = terrain_bounds(extended_view)

    def road_view(way):
        return local_view if way in new_ways else new_view

    roadways, rail_ways, road_ways, buildings, waters, lands, woods, osm_green, barriers, _ = osm_features(
        ways, relations, get_points, local_view, local_view.bounds, Polygon(), road_view, skalny_tags)
    surface_roads, _ = layout_roads(road_ways, buildings, roadways, road_view)
    footprints = building_shapes(buildings)
    footprint = union_all(footprints)
    existing_buildings = {building[3] for building in payload["buildings"]}

    def pairs(flat):
        return list(zip(flat[::2], flat[1::2]))

    old_water = union_all([Polygon(pairs(outer), [pairs(hole) for hole in holes]).buffer(0)
                           for outer, *holes in payload["water"]])
    mapped_water = union_all(waters)
    water_shape = old_water.union(mapped_water)
    additional_water = mapped_water.difference(old_water)
    ponds = [poly for poly in parts(additional_water, "Polygon") if poly.area > 15]
    terrain = payload["terrain"]
    old_width, old_depth = terrain["size"]
    dx, dz = (round((previous - current) / STEP) for previous, current in zip(terrain["min"], (ox, oz)))
    old_slice = np.s_[dz:dz + old_depth, dx:dx + old_width]
    gx, gz = np.meshgrid(ox + np.arange(width) * STEP, oz + np.arange(depth) * STEP)
    elevation = relief_sampler([CACHE / "relief.tif", dem_path])
    wet = contains_xy(water_shape, gx, gz)
    height = clear_ground(gx, gz, elevation(gx, gz), footprint, wet, STEP)
    water_level = datum + payload["waterLevel"]
    height[old_slice] = (np.frombuffer(base64.b64decode(terrain["height"]), dtype="<i2")
                         .reshape(old_depth, old_width) * 0.1 + datum)
    height = grade_roads(gx, gz, height, surface_roads, STEP)
    old_wet = contains_xy(old_water, gx, gz)
    old_wet[old_slice] = False
    height[old_wet] = np.minimum(height[old_wet], water_level - 1.5)
    pond_levels = grade_ponds(ponds, elevation, gx, gz, height)

    shades, area_types, tint = landscape_colors(height, water_level, gx, gz, lands)
    slope = np.hypot(*np.gradient(height)) / STEP
    shades += (np.random.default_rng(951).normal(0, 3.8, gx.shape) - np.minimum(slope * 9, 10))[..., None]
    shades[wet] = [119, 117, 90]
    colors = np.clip(shades, 0, 255).astype("uint8")
    colors[old_slice] = np.frombuffer(base64.b64decode(terrain["color"]), dtype="uint8").reshape(old_depth, old_width, 3)

    surfaces, lamps, _ = road_layout(surface_roads, footprints, water_shape, boundary, [])
    paving = terrain_tiles(surfaces, (ox, oz), STEP, (width, depth))
    road_offset = len(payload["roads"])
    track_offset = len(payload["transport"]["tracks"])
    legacy_ends = {(x, z): h for track in payload["transport"]["tracks"] for profile in [track["profile"]]
                   for x, h, z in (profile[:3], profile[-3:])}
    offset = np.array([dx, dz, dx, dz])
    shifted_patches = [{**patch, "cells": (offset + patch["cells"]).tolist()} for patch in terrain["patches"]]
    relief = np.round((height - datum) * 10) * 0.1
    ground = transport.ground_sampler(relief, shifted_patches, ox, oz, STEP)
    rails, rail_index = transport.fit_rails(
        [(row + road_offset, way, t, flat) for row, way, t, flat in rail_ways],
        local_view, ground, water_shape, payload["waterLevel"], legacy_ends)
    tracks = transport.pack_tracks(rails, rail_index, water_shape)
    station_catalog = {"268950339": ("Скальный", ("451026784",))}
    platforms, _, crossings = transport.facilities(
        {"451026784": (tags(ways["451026784"]), get_points(ways["451026784"]))},
        rail_nodes, road_ways, rail_index, rails, boundary.difference(walk_area), station_catalog)
    for platform in platforms:
        platform["track"] += track_offset
    relief, patches = transport.terrain_insets(relief, colors, ox, oz, STEP, rails, [], shifted_patches,
                                               Polygon(), water_shape.buffer(0.55), preserve_patches=True)
    for patch in patches:
        # Keep both old and appended insets in the original grid's cell coordinates on disk.
        patch["cells"] = (patch["cells"] - offset).tolist()
        patch["id"] = "skalny-" + patch["id"]

    def cell(x, z):
        return (max(0, min(depth - 1, round((z - oz) / STEP))), max(0, min(width - 1, round((x - ox) / STEP))))

    road_clearings = [LineString(pairs(row[5])).buffer(row[1] / 2 + (6.5 if row[0] == "rail" else 2.3))
                      for row in roadways]
    trees = vegetation(view_area=new_view, walk_area=boundary, lands=lands, woods=woods, water=water_shape,
                       forbidden=[water_shape.buffer(2), *road_clearings], footprint=footprint,
                       houses=[], profiles={}, outlines={},
                       osm={"trees": list(tree_nodes.values()), **osm_green},
                       area_at=lambda x, z: int(area_types[cell(x, z)]), tint_at=lambda x, z: float(tint[cell(x, z)]))
    fence_area = boundary.buffer(150)
    old_fence_area = walk_area.buffer(150)
    local_barriers = [(way, seg, t) for way, line, t in barriers
                      for seg in parts(line.intersection(fence_area if way in new_ways else fence_area.difference(old_fence_area)),
                                       "LineString")]
    fences = fence_lines(local_barriers, fence_area, footprint, surface_roads, water_shape)

    payload["bounds"] = [round(v, 1) for v in boundary.bounds]
    payload["walkOutline"] = coordinates(boundary.exterior.coords)
    terrain.update(min=[ox, oz], size=[width, depth], patchCellOffset=[dx, dz],
                   height=to_payload(np.round(relief * 10).astype("<i2")), color=to_payload(colors))
    terrain["patches"].extend(patches)
    payload["waterLevels"] = {row: round(level - datum, 1)
                              for row, level in enumerate(pond_levels, start=len(payload["water"]))}
    payload["water"].extend(map(rings, ponds))
    payload["roads"].extend(roadways)
    for key, records in (("tracks", tracks), ("platforms", platforms), ("crossings", crossings)):
        payload["transport"][key].extend(records)
    payload["paving"].extend(paving)
    payload["streetLamps"].extend(lamps)
    payload["buildings"].extend(building for building in buildings if building[3] not in existing_buildings)
    payload["trees"].extend(trees)
    # Old trees stay at their original indices. Clear the new routes where they cross the previous view.
    payload["treeClearings"] = [list(poly.exterior.coords)[:-1] for clearing in road_clearings
                                 for poly in parts(clearing.intersection(view_area), "Polygon")]
    payload["fences"].extend(fences)
    payload["counts"] = {"buildings": sum(boundary.intersects(Polygon(pairs(b[2][0]))) for b in payload["buildings"]),
                         "area": round(boundary.area / 1e6, 1)}
    print(f"Скальный: {width} × {depth} DEM, +{len(roadways)} road/rail lines, +{len(tracks)} profiled tracks, "
          f"+{len(paving)} pavement meshes, +{len(trees)} plants")


def prepare():
    map_skalny = CACHE / "map-skalny.osm"
    dem_skalny = CACHE / "relief-E058.tif"
    if map_skalny.exists() != dem_skalny.exists():
        raise RuntimeError("Скальный: нужны оба файла map-skalny.osm и relief-E058.tif")
    osm = read_osm(path for path in sorted(CACHE.glob("*.osm")) if path != map_skalny)
    nodes, ways, relations, tree_nodes, rail_nodes = osm
    if not ways:
        raise RuntimeError("OSM downloads are missing")

    elevation = relief_sampler([CACHE / "relief.tif"])

    patch_specs = terrain_patches.load()
    historical_yards = union_all([Polygon(mask['polygon']).buffer(0)
                                  for patch in patch_specs for mask in patch['masks'] if mask.get('replaceBuildings')])
    profiles, atlas = architecture_profiles()

    def get_points(way):
        return way_points(way, nodes)

    roadways, rail_ways, road_ways, buildings, waters, lands, woods, osm_green, barriers, gallery = osm_features(
        ways, relations, get_points, view_area, (x0, z0, x1, z1), historical_yards, lambda _: view_area)

    # Overpasses (08.12.2026, user: «с моста завод прямо сильно не похож»). bridgeDeck in world.js puts a deck at the
    # mean height of its ends, so the 393 m bridge over the Chusovaya and the station yard (way 42760193) lay on the
    # rails. Listed road bridges over a level station yard (OVERPASSES: way -> clearance above the rails) get deck =
    # highest rail ground + clearance (contact wire 6.5 m + structure); the adjoining roads become ramps on an
    # embankment at 4.5 % until they meet the ground. Not automatic for every bridge over rails: the short bridge on
    # Льва Толстого crosses a cutting and stays as it was. Drawn by world.js from payload "overpasses"; the heights are
    # first estimated from the raw DEM (where the ramps end) and recomputed on the final terrain below.
    OVERPASSES = {"42760193": (7.6, 11.5)}     # way -> (clearance over the rails, m; carriageway + verges, m)
    rail_lines = [LineString(list(zip(r[5][::2], r[5][1::2]))) for r in roadways if r[0] == "rail" and not r[3]]
    rail_union = unary_union(rail_lines) if rail_lines else None
    overpasses, overpass_ends = [], []
    for way_id, t, pts in road_ways:
        if way_id not in OVERPASSES or rail_union is None:
            continue
        line = LineString(pts)
        crossing = line.intersection(rail_union)
        hits = list(parts(crossing, "Point")) + [Point(p) for g in parts(crossing, "LineString") for p in g.coords]
        hits = hits or [line.interpolate(0.5, normalized=True)]
        deck = max(float(elevation(p.x, p.y)) for p in hits) + OVERPASSES[way_id][0]
        cls = "avenue" if t["highway"] in {"primary", "secondary"} else "street"
        width = OVERPASSES[way_id][1]
        overpasses.append({"flat": coordinates(pts), "heights": [deck] * len(pts), "width": round(width, 2), "kind": cls,
                           "name": t.get("name", ""), "way": way_id, "_hits": [(p.x, p.y) for p in hits],
                           "_clearance": OVERPASSES[way_id][0]})
        overpass_ends.extend((Point(end), deck, width, cls, len(overpasses) - 1) for end in (pts[0], pts[-1]))

    RAMP_CLEAR, RAMP_SLOPE = 7.0, 0.045

    def ramp_height(deck, s, needs):
        """Ramp profile: 4.5 % down from the deck, but at least RAMP_CLEAR over every rail it crosses (plateau before
        the crossing, the same slope after it). The curve to Французская passes over the works sidings (Street View
        09.2014: cast-iron railings and lamps on it), not on an earth bank."""
        h = deck - RAMP_SLOPE * s
        for s_r, h_r in needs:
            h = max(h, h_r if s <= s_r else h_r - RAMP_SLOPE * (s - s_r))
        return min(deck, h)

    def ramp_cut(way_id, t, pts):
        """Ramp part of a road that starts or ends at an overpass: ([(x, z, h)...], rest points or None)."""
        if t.get("bridge", "no") != "no" or t["highway"] in WALKWAYS:
            return None
        for end_index in (0, -1):
            for point, deck, width, cls, parent in overpass_ends:
                if Point(pts[end_index]).distance(point) > 2.0:
                    continue
                line = LineString(pts if end_index == 0 else pts[::-1])
                crossing = line.intersection(rail_union)
                rails = sorted((line.project(p), p.x, p.y) for p in
                               list(parts(crossing, "Point")) + [Point(c) for g in parts(crossing, "LineString")
                                                                 for c in g.coords])
                needs = []
                while True:                                   # crossings the descending ramp actually reaches
                    cut, s = line.length, 0.0
                    while s <= line.length:                   # descend until the ramp meets the ground
                        p = line.interpolate(s)
                        if ramp_height(deck, s, needs) <= float(elevation(p.x, p.y)) + 0.25:
                            cut = s
                            break
                        s += 2.0
                    more = [r for r in rails if r[0] <= cut + 30 and r[0] > 1.0]
                    if len(more) == len(needs):
                        break
                    needs = [(s_r, float(elevation(x, z)) + RAMP_CLEAR) for s_r, x, z in more]
                stations = sorted({round(v, 2) for v in list(np.arange(0.0, cut, 4.0)) + [cut] +
                                   [line.project(Point(c)) for c in substring(line, 0, cut).coords]})
                profile = [(round(q.x, 2), round(q.y, 2), ramp_height(deck, v, needs))
                           for v in stations for q in [line.interpolate(v)]]
                rest = substring(line, cut, line.length) if cut < line.length - 0.5 else None
                rest_pts = None if rest is None else list(rest.coords if end_index == 0 else rest.coords[::-1])
                rail_xy = [(s_r, x, z) for s_r, x, z in rails if s_r <= cut + 30 and s_r > 1.0]
                return profile, rest_pts, width, cls, parent, stations, rail_xy
        return None

    def ground_route(way_id, t, pts):
        if any(o["way"] == way_id for o in overpasses):
            return None                                       # drawn as an overpass
        cut = ramp_cut(way_id, t, pts) if overpass_ends else None
        if cut:
            profile, rest_pts, ramp_width, ramp_cls, parent, run, rail_xy = cut
            flat_ramp = [round(v, 2) for x, z, _ in profile for v in (x, z)]
            overpasses.append({"flat": flat_ramp, "heights": [h for _, _, h in profile], "width": round(ramp_width, 2),
                               "kind": ramp_cls, "name": t.get("name", ""), "way": way_id, "bank": True,
                               "_parent": parent, "_run": run, "_rails": rail_xy})
            if rest_pts is None or len(rest_pts) < 2:
                return None
            pts = rest_pts
        return pts

    road_ways.extend(list(transport.takman_roads(road_ways)))
    surface_roads, road_rows = layout_roads(road_ways, buildings, roadways, lambda _: view_area, ground_route)
    kinds = defaultdict(float)
    for r in surface_roads:
        if r.kind != "path":
            kinds[(r.tags.get("_context"), r.tags["highway"], r.tags.get("surface") in UNPAVED,
                   r.tags.get("_profile") or "")] += r.line.length
    guesses = defaultdict(lambda: defaultdict(float))
    for r in surface_roads:
        if r.kind != "path" and r.tags.get("name"):
            label = f"{r.tags.get('_context')}|{'gravel' if r.tags.get('surface') in UNPAVED else 'paved'}|{r.tags.get('_profile') or ''}"
            guesses[r.tags["name"]][label] += r.line.length
    (CACHE / "roads").mkdir(exist_ok=True)
    (CACHE / "roads" / "street-guess.json").write_text(json.dumps(guesses, ensure_ascii=False, indent=1), encoding="utf-8")
    print("streets by context (km):", ", ".join(f"{c}/{h}{'/unpaved' if u else ''}{'/' + p if p else ''} {v / 1000:.1f}"
                                                for (c, h, u, p), v in sorted(kinds.items(), key=lambda i: -i[1])[:14]))

    street_parts = defaultdict(list)
    nearby_streets = []
    for kind, _, name, bridge, _, positions, *_ in roadways:
        if name and kind in {"avenue", "street", "path"} and not bridge:
            line = LineString(tuple(zip(positions[::2], positions[1::2])))
            street_parts[street_key(name)].append(line)
            nearby_streets.append(line)
    roads_by_name = {name: unary_union(lines) for name, lines in street_parts.items()}
    road_index = STRtree(nearby_streets)
    built_ids = {building[3] for building in buildings}
    missing = set(profiles) - built_ids
    if missing:
        raise RuntimeError(f"Missing building footprints: {sorted(missing)}")
    pads, courts = [], []
    approach_points = {}
    for _, _, outline, way_id in buildings:
        if way_id not in profiles:
            continue
        shape = Polygon(list(zip(outline[0][::2], outline[0][1::2])))
        center = shape.centroid
        profile = profiles[way_id]
        road = profile.get("road")
        if not road and profile.get("address"):
            road = "улица Ленина"
        line = roads_by_name.get(street_key(road))
        if line is None or line.distance(center) > 135:
            line = nearby_streets[road_index.nearest(center)]
        # project/interpolate on a multi-part street can land on a distant part; take the true nearest point.
        street = nearest_points(line, center)[0]
        profile["center"] = [round(center.x, 2), round(center.y, 2)]
        if "bearing" not in profile:
            profile["bearing"] = round(math.degrees(math.atan2(street.x - center.x, center.y - street.y)), 2)
        if profile.get("observed"):
            wings = roof_wings(shape)
            if wings:
                # Main (larger) wing first with the full roof; the smaller one is a lower annex roof,
                # otherwise two equal gables read as two separate houses (user review 07.12.2026).
                wings.sort(key=lambda loop: -Polygon(loop).area)
                share = Polygon(wings[1]).area / shape.area
                profile["roofSections"] = wings
                profile["roofSectionRise"] = [1.0, 0.35 if share < 0.35 else 0.65]
            elif len(shape.exterior.coords) - 1 != 4:
                # Nearly rectangular outline with extra/jagged vertices: the generic roof is a ridgeless
                # truncated pyramid that ignores `ridge`; roof it by the enclosing rectangle instead.
                rect = shape.minimum_rotated_rectangle
                if shape.area / rect.area >= 0.78:
                    profile["roofSections"] = [[(round(x, 2), round(z, 2)) for x, z in
                                                list(orient(rect).exterior.coords)[:-1]]]
        if profile.get("byPhoto") or profile.get("photo") and profile["shape"] != "catalog":
            pads.append((shape, street, profile))
            court = frontage_court(shape, profile)
            if court is not None:
                courts.append(court)
        approach_points[way_id] = (center.x, center.y), (street.x, street.y)
        if profile["shape"] == "palace":
            outline_points = get_points(ways[way_id])[:-1]
            # The two arcs in the OSM outline are the side porticos visible in the reference.
            if len(outline_points) == 28:
                profile["sidePorticos"] = [coordinates(outline_points[7:15]),
                                           coordinates(outline_points[21:] + outline_points[:1])]

    upstream = json.loads((Path(__file__).with_name("usva-banks.json")).read_text(encoding="utf-8"))["rings"]
    waters.append(Polygon(upstream[0], upstream[1:]).buffer(0).intersection(view_area))
    water_shape = unary_union(waters)
    if water_shape.is_empty:
        raise RuntimeError("The pilot's water geometry is missing")
    gx, gz = np.meshgrid(x0 + np.arange(nx) * STEP, z0 + np.arange(nz) * STEP)
    footprints = building_shapes(buildings)
    footprint = union_all(footprints)
    wet = contains_xy(water_shape, gx, gz)
    raw_relief = elevation(gx, gz)
    if PLANT and PLANT.get("ground"):
        # Copernicus DEM is a surface model of ~2011-2015: roofs of the (now demolished) plant halls are baked in as
        # hills. Inside the plant fence take a grey opening (DSM -> DTM, removes objects narrower than ~200 m).
        from scipy.ndimage import gaussian_filter, grey_opening
        fence = Polygon(PLANT["ground"]["polygon"]).buffer(0).union(historical_yards)
        opened = gaussian_filter(grey_opening(raw_relief, size=(11, 11)), 1.2)
        weight = gaussian_filter(contains_xy(fence.buffer(36), gx, gz).astype(float), 1.0)
        raw_relief = raw_relief + weight * (np.minimum(raw_relief, opened) - raw_relief)
    ground = clear_ground(gx, gz, raw_relief, footprint, wet, STEP)
    height = grade_street_fronts(gx, gz, ground, pads, elevation_sampler((x0, z0), STEP, ground))
    graded_fronts = height
    height = grade_roads(gx, gz, height, surface_roads, STEP)
    if os.environ.get("DEBUG_TERRAIN"):
        np.savez(CACHE / "terrain-stages.npz", gx=gx, gz=gz, raw=elevation(gx, gz), ground=ground,
                 fronts=graded_fronts, roads=height)
    river_x, river_z = meters(57.801169, 58.28226)
    water_level = round(float(elevation(river_x, river_z)), 1)
    datum = round(water_level)
    height[wet] = np.minimum(height[wet], water_level - 1.5)
    terrain_grid = elevation_sampler((x0, z0), STEP, height)
    terrain_at = lambda x, z: float(terrain_grid([x], [z])[0])
    for o in overpasses:                         # final heights on the graded terrain (see OVERPASSES above)
        if "_hits" in o:
            o["heights"] = [max(float(terrain_at(x, z)) for x, z in o["_hits"]) + o["_clearance"]] * len(o["heights"])
    for o in overpasses:
        if o.get("bank"):
            deck = overpasses[o["_parent"]]["heights"][0]
            needs = [(s_r, terrain_at(x, z) + RAMP_CLEAR) for s_r, x, z in o["_rails"]]
            o["heights"] = [max(ramp_height(deck, s, needs), float(terrain_at(x, z)) + 0.05)
                            for s, x, z in zip(o["_run"], o["flat"][::2], o["flat"][1::2])]
    relief = np.round((height - datum) * 10).astype("<i2")
    surfaces, lamps, motor = road_layout(surface_roads, footprints, water_shape, walk_area, courts)
    paving = terrain_tiles(surfaces, (x0, z0), STEP, (nx, nz))

    rng = np.random.default_rng(951)
    slope = np.hypot(*np.gradient(height)) / STEP
    shades, area_types, tint = landscape_colors(height, water_level, gx, gz, lands)
    station_yard = box(790, -420, 3190, 765)
    railway_ground = unary_union([line.intersection(station_yard).buffer(7.2)
                                   for line in rail_lines if line.intersects(station_yard)])
    station_mask = contains_xy(railway_ground, gx, gz)
    shades[station_mask] = [134, 124, 110]
    area_types[station_mask] = 4
    shades += (rng.normal(0, 3.8, gx.shape) - np.minimum(slope * 9, 10))[..., None]
    plant_ground = None
    if PLANT and PLANT.get("ground"):            # working plant ~2007: dark slag/coal ground in patches inside the fence
        from scipy.ndimage import gaussian_filter
        pg = PLANT["ground"]
        plant_ground = Polygon(pg["polygon"]).buffer(0)
        inside = contains_xy(plant_ground, gx, gz)
        patches = gaussian_filter(rng.normal(0, 1, gx.shape), 2.5)
        patches /= patches.std() or 1
        shades[inside] = (np.array(pg["tone"], float)[None, :] + (patches[inside] * pg.get("patch", 12))[:, None]
                          + rng.normal(0, 3, (int(inside.sum()), 1)))
        area_types[inside] = 4
    shades[wet] = [119, 117, 90]
    # fine insets (quarry benches, dumps): tools/terrain-patches.json; OSM roads crossing a mask become haul roads
    patch_roads = [(LineString(pts), min(15.0, max(4.0, street_width(t)))) for _, t, pts in road_ways
                   if t["highway"] not in WALKWAYS - {"track"} and len(pts) >= 2]
    patch_payload = terrain_patches.build(relief * 0.1, np.clip(shades, 0, 255), x0, z0, STEP, roads=patch_roads, patches=patch_specs)
    terrain_patches.omit_coarse_paving(paving, patch_specs)
    # Fit after the roads and historical terrain insets. Ship the same height field to the renderer and walker.
    transport_ways = {way_id: (tags(way), get_points(way)) for way_id, way in ways.items()
                      if way_id in {transport.SLAG_BRIDGE, *(i for _, k in transport.STOPS.values() for i in k)}}
    transport_ways.update({key: ({}, points) for key, points in transport.EXTRA_PLATFORMS.items()})
    traffic_ground = transport.ground_sampler(relief * 0.1, patch_payload, x0, z0, STEP)
    plant_area = plant_ground if plant_ground is not None else Polygon()
    traffic, transport_rails, transport_roads = transport.build(
        rail_ways, road_ways, transport_ways, rail_nodes, walk_area, view_area, plant_area,
        traffic_ground, water_shape, water_level - datum)
    for road in traffic["roads"]:
        road["rows"] = road_rows[road["way"]]
    relieved, traffic_patches = transport.terrain_insets(
        relief * 0.1, np.clip(shades, 0, 255), x0, z0, STEP, transport_rails, transport_roads,
        patch_payload, plant_area, water_shape.buffer(0.55))
    relief = np.round(relieved * 10).astype("<i2")
    patch_payload.extend(traffic_patches)
    print(f"{len(transport_rails)} rail alignments, {len(traffic_patches)} transport terrain insets, "
          f"{len(traffic['platforms'])} platforms and {len(traffic['crossings'])} level crossing surfaces")

    # Vegetation: species-specific forest, scrub, river fringes, yards and the
    # trees seen in front of surveyed houses. Seeded placement is repeatable.
    forbidden = [water_shape.buffer(2)]
    forbidden.extend(terrain_patches.no_tree_areas(patch_specs))
    forbidden.extend(r.line.buffer(4.6 if r.bridge else 6.5) for r in transport_rails)
    forbidden.extend(r.line.buffer(r.width / 2 + 5) for r in transport_roads)
    for profile in profiles.values():
        if profile["shape"] in {"palace", "school"} or profile.get("form") == "station":
            angle = math.radians(profile["bearing"])
            x, z = profile["center"]
            approach = LineString([(x, z), (x + 59 * math.sin(angle), z - 59 * math.cos(angle))])
            forbidden.append(approach.buffer(15))
    forbidden.extend(courts)
    if plant_ground is not None:                 # no trees on the working plant territory ...
        no_trees = plant_ground.buffer(-PLANT["ground"].get("no_trees_margin", 10))
        # ... except the groves and scrub digitized from the 2008/2010 imagery (src/plant_site.json "surface")
        site_file = Path(__file__).resolve().parent.parent / "src" / "plant_site.json"
        greens = json.loads(site_file.read_text(encoding="utf-8")).get("surface", []) if site_file.exists() else []
        groves = [Polygon(f["polygon"]).buffer(0) for f in greens if f.get("kind") == "trees" and len(f["polygon"]) >= 3]
        scrub = [Polygon(f["polygon"]).buffer(0) for f in greens if f.get("kind") == "shrubs" and len(f["polygon"]) >= 3]
        if groves or scrub:
            no_trees = no_trees.difference(unary_union(groves + scrub))
            woods.extend((g, "broadleaved") for g in groves)
            osm_green["scrub"].extend(scrub)
        forbidden.append(no_trees)
        forbidden.extend(Polygon(ring) for ring in PLANT["ground"].get("tree_exclusions", []))
    if gallery is not None:
        forbidden.append(gallery.buffer(4))
    forbidden.extend(LineString(list(zip(row[5][::2], row[5][1::2]))).buffer(row[1] * 0.5 + 2.3)
                     for row in roadways if len(row[5]) >= 4)
    for o in overpasses:                         # deck, embankment slopes 1:1.5
        rise = max(h - float(elevation(x, z)) for (x, z), h in zip(zip(o["flat"][::2], o["flat"][1::2]), o["heights"]))
        forbidden.append(LineString(list(zip(o["flat"][::2], o["flat"][1::2]))).buffer(o["width"] * 0.5 + 2 + 1.5 * max(0, rise)))
    outlines = {}
    houses = []
    for shape_name, _, outline, way_id in buildings:
        poly = Polygon(list(zip(outline[0][::2], outline[0][1::2])))
        outlines.setdefault(way_id, poly)
        if shape_name == "house" and walk_area.contains(poly.centroid) and nearby_streets:
            line = nearby_streets[road_index.nearest(poly.centroid)]
            if line.distance(poly.centroid) < 60:
                p = line.interpolate(line.project(poly.centroid))
                houses.append((poly, (p.x, p.y)))

    def cell(x, z):
        return (max(0, min(nz - 1, round((z - z0) / STEP))), max(0, min(nx - 1, round((x - x0) / STEP))))

    trees = vegetation(
        view_area=view_area, walk_area=walk_area, lands=lands, woods=woods, water=water_shape,
        forbidden=forbidden, footprint=footprint, houses=houses, profiles=profiles, outlines=outlines,
        osm={"trees": list(tree_nodes.values()), **osm_green},
        area_at=lambda x, z: int(area_types[cell(x, z)]), tint_at=lambda x, z: float(tint[cell(x, z)]))
    # Height caps from dated photos (box x0, z0, x1, z1 -> max height, m; poplars become broadleaved). The works yard
    # between the station tracks and the whitewashed block: Street View 09.2014 from the bridge curve shows ~10 m
    # birches and willows below the 5-storey block, not 20-25 m poplars.
    TREE_CAPS = [((95, 375, 250, 475), 10.5)]
    for tree in trees:
        for (cx0, cz0, cx1, cz1), cap in TREE_CAPS:
            if cx0 <= tree[0] <= cx1 and cz0 <= tree[1] <= cz1:
                tree[2] = min(tree[2], round(cap * (0.7 + 0.3 * ((tree[4] + 1) / 6)), 1))
                tree[3] = 0 if tree[3] == 4 else tree[3]

    fences = fence_lines(barriers, walk_area.buffer(150), footprint, surface_roads, water_shape,
                         frontages(profiles, outlines, depth=12.0, margin=0.0))

    bridge_points = get_points(ways["230729791"])
    (sx, sz), (nx_bridge, nz_bridge) = bridge_points[0], bridge_points[-1]
    bridge_x, bridge_z = (sx + (nx_bridge - sx) * 0.40, sz + (nz_bridge - sz) * 0.40)
    places = []
    for title, description, lon, lat, yaw in [
        ("Дворец металлургов", "Ленина, 45", 57.808282, 58.305048, 253),
        ("Школа искусств", "Ленина, 44", 57.808337, 58.304945, 45),
        ("Жилые дома", "Ленина, 41–43", 57.810318, 58.303841, 183),
        ("Дома 1940–1950-х", "Ленина, 51–53", 57.806822, 58.307014, 224),
        ("Вокзал Чусовская", "Привокзальная улица, 1", 57.841114, 58.290450, 216.4),
        ("Закурье", "Южный берег", 57.8018339, 58.2814604, 320),
    ]:
        x, z = meters(lon, lat)
        places.append({"title": title, "subtitle": description, "x": round(x, 1), "z": round(z, 1), "heading": yaw})
    if gallery is not None:
        places.insert(5, {"title": "Привокзальная улица", "subtitle": "Под крытым переходом",
                          "x": 1981.0, "z": 257.2, "heading": -51.7})
    for title, description, key, forward, side in [
        ("Октябрьская улица", "Фасады домов № 6–24", "230604675", 8, 3),
        ("Октябрьская, 10", "Арка, зелёный первый этаж", "230610349", 10, 22),
        ("Переездная улица", "Уличные фасады домов № 17–21", "230610346", 1, -5),
        ("Переездная, 3", "Кирпичный дом и балконы", "171795316", 5, -13),
        ("Орджоникидзе, 3–5", "Фасады с рустом и балконами", "231283269", 5, -11),
        ("Улица Орджоникидзе", "Дома № 16 и 18", "230610326", 13, -24),
        ("Улица Ленина", "Угловые дома, № 11–23", "230586284", 14, -33),
        ("Ленина, 27", "Площадь и тротуары", "229890654", 11, -17),
        ("Ленина, 35", "Два фронтона и эркеры", "230572786", 4, -5),
        ("Дом-музей Астафьева", "Партизанская улица, 76", "334109459", 2, -4),
        ("Улица Попова", "Два входа в дом № 20", "232717107", 9, 16),
        ("Попова, 22–26", "Три двухэтажных дома на склоне", "232717063", 4, -12),
        ("Улица Матросова", "Фасад дома № 9", "54961551", 18, -12),
        ("Матросова, 13", "Арочные окна первого этажа", "229952976", 2, -7),
        # new town (typical-series blocks, added 07.12.2026)
        ("Улица Чайковского", "Пятиэтажки серии 1-447С, 1963–1968", "230740736", 10, -22),
        ("50 лет ВЛКСМ, 9–11", "Пятиэтажки 1969–1971", "230740695", 8, -24),
        ("50 лет ВЛКСМ, 4–10", "Серия 1-468, магазины", "224329025", 8, -24),
        ("Улица Космонавтов", "Девятиэтажки серии 1-439", "224479946", 24, -18),
        ("Улица Мира", "Девятиэтажные дома № 8–10", "224329013", 10, -30),
    ]:
        if key not in approach_points:
            continue
        (cx, cz), (rx, rz) = approach_points[key]
        dx, dz = rx - cx, rz - cz
        length = math.hypot(dx, dz) or 1
        x = rx + forward * dx / length - side * dz / length
        z = rz + forward * dz / length + side * dx / length
        heading = math.degrees(math.atan2(cx - x, z - cz))
        places.insert(len(places) - 1, {"title": title, "subtitle": description, "x": round(x, 1),
                                       "z": round(z, 1), "heading": round(heading, 2)})
    bridge_heading = math.degrees(math.atan2(sx - nx_bridge, nz_bridge - sz))
    places.insert(len(places) - 1, {"title": "Подвесной мост", "subtitle": "Река Чусовая", "x": round(bridge_x, 1),
                                   "z": round(bridge_z, 1), "heading": round(bridge_heading, 3)})

    payload = {
        "origin": [LON, LAT, LON_M, LAT_M],
        "bounds": [round(a, 1) for a in walk_area.bounds],
        "walkOutline": coordinates(walk_area.exterior.coords),
        "terrain": {"min": [x0, z0], "step": STEP, "size": [nx, nz], "height": to_payload(relief),
                    "color": to_payload(np.clip(shades, 0, 255).astype("uint8")), "patches": patch_payload},
        "water": [rings(p) for p in parts(water_shape, "Polygon") if p.area > 15],
        "waterLevel": round(water_level - datum, 1),
        "roads": roadways,
        "transport": traffic,
        "overpasses": [{**{k: v for k, v in o.items() if not k.startswith("_")},
                        "heights": [round(h - datum, 2) for h in o["heights"]]} for o in overpasses],
        "paving": paving,
        "streetLamps": lamps,
        "stationGallery": rings(orient(gallery)) if gallery is not None else None,
        "buildings": buildings,
        "architecture": profiles,
        "atlas": atlas,
        "trees": trees,
        "fences": fences,
        "places": places,
        "plant": PLANT,
        "counts": {"buildings": sum(walk_area.intersects(Polygon(np.array(b[2][0]).reshape(-1, 2))) for b in buildings),
                   "area": round(walk_area.area / 1e6, 1)},
    }
    print(f"{payload['counts']}, {len(roadways)} road/rail lines, {len(trees)} trees, "
          f"DEM {height.min():.1f} to {height.max():.1f} m, water {water_level:.1f} m")
    print(f"{len(paving)} terrain-aligned pavement meshes, {len(lamps)} lamps, {motor.area:.0f} m² of roadway")
    if map_skalny.exists():
        expand_skalny(payload, osm, map_skalny, dem_skalny, datum)
    with (CACHE / "city.json").open("w", encoding="utf-8") as out:
        json.dump(payload, out, ensure_ascii=False, separators=(",", ":"))


if __name__ == "__main__":
    prepare()
