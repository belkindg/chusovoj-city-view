"""Lay out drivable streets, pavements and lights on the shared terrain grid."""

import base64
import math
from collections import defaultdict
from dataclasses import dataclass

import numpy as np
from shapely import (
    STRtree, box, clip_by_rect, constrained_delaunay_triangles, get_coordinates, get_parts, get_type_id,
    intersection, intersects, make_valid, polygons, prepare, set_precision, union_all,
)
from shapely.geometry import LineString, Point
from shapely.ops import substring

from old_town import street_key

PAVING_TILE_CELLS = 12


@dataclass
class Road:
    line: LineString
    width: float
    kind: str
    tags: dict


# The city atlas shows paved frontages and decorative lamps on central Lenina.
# For nearby streets width and position are reconstructed within the free verge.
SIDEWALKS = {
    "ленина": (1.85, "pavers", 33, "lantern"),
    "октябрьская": (1.30, "walk", 39, "pole"),
    "орджоникидзе": (1.32, "walk", 39, "pole"),
    "переездная": (1.23, "walk", 43, "pole"),
    "школьная": (1.27, "walk", 43, "pole"),
    "матросова": (1.46, "walk", 42, "pole"),
    "привокзальная": (1.58, "walk", 34, "pole"),
    "челюскинцев": (1.20, "walk", 45, "pole"),
    "партизанская": (1.04, "trail", 46, "pole"),
    "попова": (1.02, "trail", 45, "pole"),
}
# Cross-sections derived in prepare.dressed() (07.12.2026): width, surface, lamp spacing, lamp, lawn strip
# between the curb and the pavement. Microdistrict streets of the new town after the Yandex panoramas.
PROFILES = {
    "microdistrict": (2.0, "walk", 36, "pole", 2.6),
}
LIFT = {"gravel": 0.035, "yard": 0.050, "asphalt": 0.052, "trail": 0.088,
        "walk": 0.167, "pavers": 0.178, "curb": 0.208, "paint": 0.072}
UNPAVED = {"unpaved", "gravel", "dirt", "ground", "earth", "sand", "fine_gravel", "compacted"}


def polygon_parts(shape):
    for feature in get_parts(shape):
        if feature.geom_type == "Polygon" and feature.area > 0.035:
            yield feature
        elif feature.geom_type in {"MultiPolygon", "GeometryCollection"}:
            yield from polygon_parts(feature)


def edge_band(line, inner, outer, side):
    outside = line.buffer(outer * side, single_sided=True, join_style=2, mitre_limit=1.8)
    inside = line.buffer(inner * side, single_sided=True, join_style=2, mitre_limit=1.8)
    return outside.difference(inside)


def pedestrian_edges(road, walk_area, footways=None):
    settings = SIDEWALKS.get(street_key(road.tags.get("name")))
    profile = PROFILES.get(road.tags.get("_profile"))
    marked = road.tags.get("sidewalk")
    if marked in {"no", "none", "separate"} or not (settings or profile or marked in {"both", "left", "right", "yes"}):
        return
    if settings:
        width, surface, spacing, style, verge = (*settings, None)
    else:
        width, surface, spacing, style, verge = profile or (1.35, "walk", 39, "pole", None)
    if surface == "pavers" and road.kind != "avenue":
        width, surface, spacing, style = 1.31, "walk", 42, "pole"
    for line in get_parts(road.line.intersection(walk_area)):
        if line.geom_type != "LineString" or line.length < 9:
            continue
        for side in (-1, 1):
            # In map coordinates +Z points south, so the positive side is OSM's right.
            name = "right" if side == 1 else "left"
            if marked in {"left", "right"} and marked != name:
                continue
            if road.tags.get(f"sidewalk:{name}") in {"no", "separate"}:
                continue
            paving = "pavers" if road.tags.get(f"sidewalk:{name}:surface") == "paving_stones" else surface
            if profile and footways is not None and mapped_alongside(line, side, road.width, footways):
                # OSM already draws this pavement as a separate footway: keep only the curb
                yield line, side, 0.0, paving, spacing, style, verge
                continue
            yield line, side, width, paving, spacing, style, verge


def mapped_alongside(line, side, width, footways, reach=17.0):
    """True when a mapped footway runs along this side of the street within `reach` m of the curb."""
    hits = 0
    samples = max(3, int(line.length / 12))
    for k in range(samples):
        s = line.length * (k + 0.5) / samples
        a, b = line.interpolate(max(0, s - 1)), line.interpolate(min(line.length, s + 1))
        dx, dz = b.x - a.x, b.y - a.y
        length = math.hypot(dx, dz) or 1
        # positive side = OSM right (see pedestrian_edges): normal (-dz, dx) * side
        nx, nz = -dz / length * side, dx / length * side
        probe = LineString([(a.x + nx * width / 2 + dx / length, a.y + nz * width / 2 + dz / length),
                            (a.x + nx * (width / 2 + reach) + dx / length, a.y + nz * (width / 2 + reach) + dz / length)])
        if len(footways.query(probe, predicate="intersects")):
            hits += 1
    return hits >= samples * 0.5


def road_layout(roads, footprints, water, walk_area, courts):
    drive = defaultdict(list)
    foot = defaultdict(list)
    foot["pavers"].extend(courts)
    candidates = []
    lane_strips = []
    # Mapped footways: a microdistrict street gets no synthetic pavement on a side that already has one.
    footways = STRtree([r.line for r in roads if r.tags.get("highway") in {"footway", "pedestrian", "path"}])
    for road in roads:
        line, width = road.line, road.width
        if road.kind == "path":
            surface = "trail" if road.tags.get("surface") in UNPAVED or road.tags.get("highway") in {"track", "path"} else "walk"
            foot[surface].append(line.buffer(width / 2, cap_style=1, join_style=2, mitre_limit=1.7))
            continue
        # Yard drives, garage and parking access: older, lighter asphalt than the streets (07.12.2026).
        surface = ("gravel" if road.tags.get("surface") in UNPAVED
                   else "yard" if road.tags.get("highway") == "service" else "asphalt")
        drive[surface].append(line.buffer(width / 2, cap_style=1, join_style=2, mitre_limit=1.8))
        if road.kind == "avenue" and width >= 6 and road.tags.get("oneway") != "yes":
            for s in np.arange(7, line.length - 5, 10.5):
                lane_strips.append(substring(line, s, s + 3.1).buffer(0.053, cap_style=2))
        for branch, side, foot_width, style, spacing, lamp, lawn in pedestrian_edges(road, walk_area, footways):
            inner = width / 2
            raised = style != "trail"
            curb = 0.17 if raised else 0.0
            verge = lawn if lawn is not None else (0.0 if raised else 0.46)
            if foot_width > 0:
                foot[style].append(edge_band(branch, inner + curb + verge, inner + curb + verge + foot_width, side))
            if raised:
                foot["curb"].append(edge_band(branch, inner, inner + curb + 0.015, side))
            # Alternate sides on ordinary residential streets and keep a pair on central Lenina.
            for s in np.arange(spacing * (0.49 if side > 0 or lamp == "lantern" else 0.99), branch.length - 8, spacing):
                center = branch.interpolate(s)
                a, b = branch.interpolate(s - 2), branch.interpolate(s + 2)
                dx, dz = b.x - a.x, b.y - a.y
                length = math.hypot(dx, dz) or 1
                # lamp posts of a lawn-strip street stand at the inner edge of the pavement
                offset = (inner + curb + verge + (0.3 if lawn else foot_width - 0.22)) * side
                yaw = math.atan2(-dz, dx) + (0 if lamp == "lantern" else side * math.pi / 2)
                candidates.append((center.x - offset * dz / length, center.y + offset * dx / length, yaw, lamp))
    obstacles = np.asarray([p.buffer(0.18) for p in footprints] + list(polygon_parts(water)), dtype=object)
    obstacle_index = STRtree(obstacles)

    def clear_polygons(strips):
        clear = []
        for strip in strips:
            near = obstacle_index.query(strip, predicate="intersects")
            clear.append(strip.difference(union_all(obstacles[near])) if len(near) else strip)
        return set_precision(union_all(clear), 0.01)

    asphalt = clear_polygons(drive["asphalt"])
    yard = clear_polygons(drive["yard"]).difference(asphalt)
    gravel = clear_polygons(drive["gravel"]).difference(asphalt).difference(yard)
    motor = union_all([asphalt, yard, gravel])
    covered = motor
    surfaces = {"asphalt": asphalt, "yard": yard, "gravel": gravel}
    for style in ("curb", "pavers", "walk", "trail"):
        paved = clear_polygons(foot[style]).difference(covered)
        surfaces[style] = paved
        covered = covered.union(paved)
    surfaces["paint"] = set_precision(union_all(lane_strips).intersection(asphalt), 0.01)

    lamps = []
    motor_index = STRtree(list(polygon_parts(motor)))
    pavement_index = STRtree([p for name in ("pavers", "walk", "trail") for p in polygon_parts(surfaces[name])])
    for x, z, direction, kind in candidates:
        p = Point(x, z)
        if (not len(pavement_index.query(p, predicate="covered_by")) or
                len(obstacle_index.query(p, predicate="dwithin", distance=1.4)) or
                len(motor_index.query(p, predicate="dwithin", distance=0.65))):
            continue
        if any((x - a) ** 2 + (z - b) ** 2 < (4 if kind == "lantern" else 13) ** 2 for a, b, _, _ in lamps):
            continue
        lamps.append([round(x, 2), round(z, 2), round(direction, 4), kind])
    return surfaces, lamps, motor


def terrain_tiles(surfaces, origin, step, dimensions):
    """Cut each material into triangles contained in single terrain triangles."""
    x0, z0 = origin
    nx, nz = dimensions
    result = []
    patch_size = PAVING_TILE_CELLS
    for material, region in surfaces.items():
        pieces = list(polygon_parts(region))
        if not pieces:
            continue
        tree = STRtree(pieces)
        px0, pz0, px1, pz1 = region.bounds
        start_x = max(0, int((px0 - x0) // (step * patch_size)) * patch_size)
        start_z = max(0, int((pz0 - z0) // (step * patch_size)) * patch_size)
        end_x = min(nx - 1, math.ceil((px1 - x0) / step))
        end_z = min(nz - 1, math.ceil((pz1 - z0) / step))
        for j in range(start_z, end_z, patch_size):
            for i in range(start_x, end_x, patch_size):
                di = min(i + patch_size, nx - 1)
                dj = min(j + patch_size, nz - 1)
                tile = box(x0 + i * step, z0 + j * step, x0 + di * step, z0 + dj * step)
                near = tree.query(tile, predicate="intersects")
                if not len(near):
                    continue
                clipped_area = [clip_by_rect(pieces[k], *tile.bounds) for k in near]
                area = union_all([p if p.is_valid else make_valid(p) for p in clipped_area])
                prepare(area)
                xs, zs = [a.ravel() for a in np.meshgrid(x0 + step * np.arange(i, di), z0 + step * np.arange(j, dj))]
                covered = intersects(area, box(xs, zs, xs + step, zs + step))
                xs, zs = xs[covered], zs[covered]
                # Same diagonal as groundData() and the WebGL terrain.
                nw = np.column_stack([xs, zs])
                sw = nw + [0, step]
                ne = nw + [step, 0]
                se = nw + [step, step]
                grid = polygons(np.concatenate([np.stack([nw, sw, ne], axis=1),
                                                np.stack([ne, sw, se], axis=1)]))
                clipped = get_parts(get_parts(intersection(grid, area)))
                clipped = clipped[get_type_id(clipped) == 3]
                if not len(clipped):
                    continue
                triangles = get_parts(constrained_delaunay_triangles(clipped))
                if len(triangles):
                    coordinates = get_coordinates(triangles).reshape(-1, 4, 2)[:, :3, :]
                    payload = base64.b64encode(coordinates.astype("<f4").tobytes()).decode("ascii")
                    result.append([material, LIFT[material], payload])
    return result

