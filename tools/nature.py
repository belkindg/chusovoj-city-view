"""Vegetation for the walk: species-specific trees, shrubs and forest.

Every plant is [x, z, height, kind, variant]. Kinds match the renderer in
src/world.js: 0 broadleaf (linden, maple, aspen), 1 spruce/fir, 2 birch,
3 pine, 4 poplar, 5 rowan/apple, 6 shrub, 7 willow.

Sources, from most to least specific:
  * trees observed in street panoramas in front of surveyed houses;
  * OSM natural=tree nodes, tree_row lines, hedges and scrub areas;
  * OSM woodland with its leaf_type (mixed forest of the Middle Urals:
    spruce and fir, pine on dry ridges, birch and aspen);
  * willow and shrub fringes along the Chusovaya and Usva banks;
  * yards behind private houses (apple, rowan, birch, spruce, shrubs);
  * a sparse seeded scatter elsewhere.
"""

import math
import random

import numpy as np
from shapely import contains_xy
from shapely.geometry import Polygon
from shapely.geometry.polygon import orient
from shapely.ops import unary_union

BROAD, SPRUCE, BIRCH, PINE, POPLAR, ROWAN, SHRUB, WILLOW = range(8)
KINDS = {"broad": BROAD, "spruce": SPRUCE, "fir": SPRUCE, "birch": BIRCH, "pine": PINE, "poplar": POPLAR,
         "rowan": ROWAN, "apple": ROWAN, "bush": SHRUB, "hedge": SHRUB, "willow": WILLOW}
HEIGHTS = {BROAD: (9, 18), SPRUCE: (12, 25), BIRCH: (11, 21), PINE: (16, 27), POPLAR: (16, 26),
           ROWAN: (4.5, 8), SHRUB: (1.0, 2.6), WILLOW: (4, 9)}
GENUS = {"betula": BIRCH, "picea": SPRUCE, "abies": SPRUCE, "pinus": PINE, "populus": POPLAR,
         "sorbus": ROWAN, "malus": ROWAN, "prunus": ROWAN, "salix": WILLOW, "tilia": BROAD,
         "acer": BROAD, "ulmus": BROAD, "larix": SPRUCE, "syringa": SHRUB}


def pick(rng, weights):
    total = sum(weights.values())
    r = rng.random() * total
    for kind, w in weights.items():
        r -= w
        if r <= 0:
            return kind
    return kind


def plant(rng, x, z, kind, height=None):
    low, high = HEIGHTS[kind]
    h = height if height else rng.uniform(low, high)
    return [round(x, 1), round(z, 1), round(h, 1), kind, rng.randrange(6)]


def osm_kind(tags, rng, default=None):
    for key in ("genus", "species", "taxon"):
        value = (tags.get(key) or "").casefold()
        for genus, kind in GENUS.items():
            if value.startswith(genus):
                return kind
    if tags.get("leaf_type") == "needleleaved":
        return SPRUCE if rng.random() < 0.97 else PINE  # pines are rare around Chusovoy (user, 07.12)
    if default is not None:
        return default
    return pick(rng, {BIRCH: 4, BROAD: 3, POPLAR: 2, ROWAN: 1})


def forest_mix(leaf_type):
    if leaf_type == "needleleaved":
        return {SPRUCE: 30, PINE: 1}
    if leaf_type == "broadleaved":
        return {BIRCH: 5, BROAD: 4, ROWAN: 1}
    return {SPRUCE: 44, BIRCH: 34, PINE: 1, BROAD: 17, ROWAN: 4}


def front_frame(shape, bearing):
    """The wall the renderer treats as the street front (see frontOf in architecture.js)."""
    t = math.radians(bearing)
    x, z = math.sin(t), -math.cos(t)
    coords = list(orient(shape).exterior.coords)
    best, score = None, 0
    for a, b in zip(coords, coords[1:]):
        length = math.dist(a, b)
        if length < 0.1:
            continue
        dx, dz = (b[0] - a[0]) / length, (b[1] - a[1]) / length
        s = length * max(0.0, dz * x - dx * z) ** 6
        if s > score:
            best, score = (a, dx, dz, length), s
    return best


def observed_greenery(profiles, outlines, rng):
    plants = []
    for key, profile in profiles.items():
        if not profile.get("greenery") or key not in outlines:
            continue
        frame = front_frame(outlines[key], profile["bearing"])
        if frame is None:
            continue
        (ax, az), dx, dz, length = frame
        nx, nz = dz, -dx
        for item in profile["greenery"]:
            kind = KINDS.get(item.get("kind"), BROAD)
            offset = item.get("offset", 3.0)
            spots = [item["at"]]
            if item.get("kind") == "hedge" and "to" in item:
                start, stop = sorted((item["at"], item["to"]))
                count = max(2, int((stop - start) * length / 1.2))
                spots = [start + (stop - start) * i / (count - 1) for i in range(count)]
            for at in spots:
                u = at * length
                plants.append(plant(rng, ax + dx * u + nx * offset, az + dz * u + nz * offset, kind,
                                    item.get("height")))
    return plants


def frontages(profiles, outlines, depth=16.0, margin=3.0):
    """Strips between surveyed facades and the street: only trees seen in the panorama stand there."""
    strips = []
    for key, profile in profiles.items():
        if not profile.get("observed") or key not in outlines or "bearing" not in profile:
            continue
        if profile.get("byProject"):      # series blocks: facade from drawings, greenery stays generic
            continue
        frame = front_frame(outlines[key], profile["bearing"])
        if frame is None:
            continue
        (ax, az), dx, dz, length = frame
        nx, nz = dz, -dx
        at = lambda u, v: (ax + dx * u + nx * v, az + dz * u + nz * v)
        strips.append(Polygon([at(-margin, 0), at(length + margin, 0), at(length + margin, depth), at(-margin, depth)]))
    return strips


def vegetation(*, view_area, walk_area, lands, woods, water, forbidden, footprint, osm, houses,
               profiles, outlines, area_at, tint_at, seed=2026):
    rng = random.Random(seed)
    blocked = unary_union([*forbidden, *frontages(profiles, outlines)])
    near = walk_area.buffer(350)
    plants = observed_greenery(profiles, outlines, rng)
    exact = len(plants)

    candidates = []

    # OSM single trees, rows and hedges are mapped on purpose: keep them.
    for x, z, tags in osm["trees"]:
        kind = osm_kind(tags, rng)
        height = None
        try:
            height = float(tags.get("height", "").replace(",", ".")) or None
        except ValueError:
            pass
        candidates.append(plant(rng, x, z, kind, height))
    for line, tags in osm["tree_rows"]:
        kind = osm_kind(tags, rng, pick(rng, {BIRCH: 5, POPLAR: 3, BROAD: 3, ROWAN: 1}))
        steps = max(1, int(line.length / 6.5))
        for i in range(steps + 1):
            p = line.interpolate(i / steps, normalized=True)
            candidates.append(plant(rng, p.x + rng.uniform(-0.6, 0.6), p.y + rng.uniform(-0.6, 0.6), kind))
    for line in osm["hedges"]:
        steps = max(1, int(line.length / 1.3))
        for i in range(steps + 1):
            p = line.interpolate(i / steps, normalized=True)
            candidates.append(plant(rng, p.x, p.y, SHRUB, rng.uniform(1.3, 2.1)))

    def grid(area, spacing, jitter):
        x0, z0, x1, z1 = area.bounds
        gx, gz = np.meshgrid(np.arange(x0, x1, spacing), np.arange(z0, z1, spacing))
        gx = gx.ravel() + np.array([rng.uniform(-jitter, jitter) for _ in range(gx.size)])
        gz = gz.ravel() + np.array([rng.uniform(-jitter, jitter) for _ in range(gz.size)])
        keep = contains_xy(area, gx, gz)
        return gx[keep], gz[keep]

    # Scrub: dense shrubs with willows and young birch.
    for area in osm["scrub"]:
        area = area.intersection(view_area)
        if area.is_empty:
            continue
        for x, z in zip(*grid(area, 4.5 if area.intersects(near) else 9, 1.8)):
            kind = pick(rng, {SHRUB: 7, WILLOW: 2, BIRCH: 1})
            candidates.append(plant(rng, x, z, kind, rng.uniform(3, 8) if kind == BIRCH else None))

    # Woodland: a closed canopy near the walk, thinner further out.
    for area, leaf_type in woods:
        mix = forest_mix(leaf_type)
        area = area.intersection(view_area)
        if area.is_empty:
            continue
        gx, gz = grid(area, 8.5, 3.4)
        inner = contains_xy(near, gx, gz)
        for x, z, close in zip(gx, gz, inner):
            if not close and rng.random() > 0.2:
                continue
            candidates.append(plant(rng, x, z, pick(rng, mix)))
            if close and rng.random() < 0.18:
                candidates.append(plant(rng, x + rng.uniform(-3, 3), z + rng.uniform(-3, 3),
                                        pick(rng, {SHRUB: 4, ROWAN: 1, SPRUCE: 1}), rng.uniform(1.2, 4)))
        # Forest edges get undergrowth and young birch.
        for part in getattr(area, "geoms", [area]):
            ring = getattr(part, "exterior", None)
            if ring is None or not ring.intersects(near):
                continue
            for i in range(int(ring.length / 5)):
                p = ring.interpolate(i * 5)
                candidates.append(plant(rng, p.x + rng.uniform(-2.5, 2.5), p.y + rng.uniform(-2.5, 2.5),
                                        pick(rng, {SHRUB: 5, BIRCH: 2, WILLOW: 1, ROWAN: 1})))

    # Willow and shrub fringe along the rivers.
    shore = water.boundary.intersection(near)
    for line in getattr(shore, "geoms", [shore]):
        if line.is_empty or line.length < 5:
            continue
        for i in range(int(line.length / 6)):
            p = line.interpolate(i * 6)
            q = line.interpolate(min(line.length, i * 6 + 1))
            dx, dz = q.x - p.x, q.y - p.y
            length = math.hypot(dx, dz) or 1
            for side in (1, -1):
                d = rng.uniform(3, 11)
                x, z = p.x - side * dz / length * d, p.y + side * dx / length * d
                candidates.append(plant(rng, x, z, pick(rng, {WILLOW: 5, SHRUB: 4, BIRCH: 1})))

    # Back yards of private houses: fruit trees, rowan, birch, spruce, shrubs.
    for shape, street_point in houses:
        c = shape.centroid
        dx, dz = c.x - street_point[0], c.y - street_point[1]
        length = math.hypot(dx, dz) or 1
        dx, dz = dx / length, dz / length
        depth = math.sqrt(shape.area)
        for _ in range(rng.randint(2, 5)):
            back = depth * 0.5 + rng.uniform(3, 13)
            side = rng.uniform(-9, 9)
            x, z = c.x + dx * back - dz * side, c.y + dz * back + dx * side
            kind = pick(rng, {ROWAN: 5, SHRUB: 4, BIRCH: 2, SPRUCE: 1.2, POPLAR: 0.4, BROAD: 0.6})
            candidates.append(plant(rng, x, z, kind))
        if rng.random() < 0.35:
            x, z = c.x - dx * (depth * 0.5 + 2.4) + rng.uniform(-3, 3), c.y - dz * (depth * 0.5 + 2.4)
            candidates.append(plant(rng, x, z, pick(rng, {SHRUB: 3, ROWAN: 2, BIRCH: 1})))

    # Apartment-block courtyards (typical-series houses): rows of birch, poplar, maple/linden and rowan
    # planted along the long walls, as on the new-town panoramas; shrubs under the windows.
    for key, profile in profiles.items():
        # only residential blocks: the АТС on Мира 11 stands on an open lawn (panorama)
        if not profile.get("byProject") or profile.get("use") != "Жилой дом" or key not in outlines:
            continue
        shape = outlines[key]
        c = shape.centroid
        pts = list(shape.exterior.coords)
        for (ax, az), (bx, bz) in zip(pts, pts[1:]):
            length = math.hypot(bx - ax, bz - az)
            if length < 9:
                continue
            dx, dz = (bx - ax) / length, (bz - az) / length
            nx, nz = dz, -dx
            if nx * ((ax + bx) / 2 - c.x) + nz * ((az + bz) / 2 - c.y) < 0:
                nx, nz = -nx, -nz
            for i in range(int(length / 6.5) + 1):
                u = i * 6.5 + rng.uniform(-1.5, 1.5)
                for chance, near, far in ((0.8, 4.5, 10.0), (0.4, 12.0, 19.0)):
                    if rng.random() < chance:
                        off = rng.uniform(near, far)
                        candidates.append(plant(rng, ax + dx * u + nx * off, az + dz * u + nz * off,
                                                pick(rng, {BIRCH: 4, POPLAR: 2.5, BROAD: 4, ROWAN: 1.2, SPRUCE: 0.4})))
                if rng.random() < 0.35:
                    off = rng.uniform(1.8, 3.0)
                    candidates.append(plant(rng, ax + dx * u + nx * off, az + dz * u + nz * off, SHRUB,
                                            rng.uniform(1.0, 2.2)))

    # Sparse scatter elsewhere: unmapped hills keep a forest look, town gets street trees.
    x0, z0, x1, z1 = view_area.bounds
    for xx in range(math.ceil(x0), math.floor(x1), 24):
        for zz in range(math.ceil(z0), math.floor(z1), 24):
            x, z = xx + rng.uniform(-6, 6), zz + rng.uniform(-6, 6)
            area = area_at(x, z)
            if area == 2:
                continue
            high = tint_at(x, z) > 0.29
            density = {0: 0.30 if high else 0.12, 1: 0.12, 3: 0.12, 4: 0.03}[area]
            if rng.random() >= density:
                continue
            if area == 0 and high:
                kind = pick(rng, forest_mix("mixed"))
            elif area == 3:
                kind = pick(rng, {BIRCH: 4, POPLAR: 3, BROAD: 3, ROWAN: 2, SPRUCE: 1})
            elif area == 1:
                kind = pick(rng, {BIRCH: 5, SHRUB: 4, WILLOW: 2})
            else:
                kind = pick(rng, {BIRCH: 4, SHRUB: 3, WILLOW: 2, BROAD: 2, SPRUCE: 1})
            candidates.append(plant(rng, x, z, kind))

    xy = np.array([[p[0], p[1]] for p in candidates])
    bad = (contains_xy(blocked, xy[:, 0], xy[:, 1]) | contains_xy(footprint.buffer(1.2), xy[:, 0], xy[:, 1])
           | contains_xy(water, xy[:, 0], xy[:, 1]) | ~contains_xy(view_area, xy[:, 0], xy[:, 1]))
    kept = [row for row, b in zip(candidates, bad) if not b]
    # Observed trees skip the generic mask: they stand where the panorama shows them.
    xy = np.array([[p[0], p[1]] for p in plants]) if plants else np.zeros((0, 2))
    if len(xy):
        ok = ~contains_xy(footprint, xy[:, 0], xy[:, 1])
        plants = [p for p, keep in zip(plants, ok) if keep]
    result = plants + kept
    counts = np.bincount([p[3] for p in result], minlength=8)
    names = ["broad", "spruce", "birch", "pine", "poplar", "rowan", "shrub", "willow"]
    print("vegetation:", len(result), "plants;", f"{len(plants)}/{exact} from panoramas;",
          ", ".join(f"{n} {c}" for n, c in zip(names, counts)))
    return result
