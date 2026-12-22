"""Fine terrain insets ("patches") inside the 18 m base grid (08.12.2026; user: «не проработан горный цех — карьер
Белый камень, около телевышки», «не проработаны шлаковые отвалы»).

tools/terrain-patches.json -> {"patches": [{"id", "box": [x0, z0, x1, z1], "step": 3 | 4.5 | 6, "masks": [mask...]}]}
mask: {"kind": "benches" | "plateau" | "level" | "surface", "polygon": [[x, z]...], "feather": m, "smooth": m, "trees": bool,
       benches: "bench": m, "face": share of the bench height taken by the face (0.08 = ~60-70 deg), "offset": m,
       plateau/level: "top": m above the river datum; plateau also takes "slope" and "rim",
       "roads": [{"points": [[x, z]...], "width": m, "levels": optional m above the datum at each point}],
       colours: "rock", "berm", "road" (#hex), "green": 0..1 share of the base (grass) colour kept on flat parts}
A patch box is snapped outward to the base cells. Its grid includes the base vertices of the box border, where the
heights are the base triangle interpolation (same diagonal as world.js), so the inset meets the base mesh without
cracks; world.js skips the base cells under a patch and samples the patch in ground.heightAt. Heights are sent in
centimetres above the datum (int16).
"""
import base64
import json
from pathlib import Path

import numpy as np
from scipy.ndimage import gaussian_filter
from shapely import contains_xy, distance, line_locate_point, points as shapely_points, union_all
from shapely.geometry import LineString, Polygon

SPEC = Path(__file__).with_name("terrain-patches.json")
HAULS = SPEC.parents[1] / "src" / "quarry_routes.json"


def load():
    if not SPEC.exists():
        return []
    patches = json.loads(SPEC.read_text(encoding="utf-8")).get("patches", [])
    if not any(patch.get("haul") for patch in patches):
        return patches
    routes = json.loads(HAULS.read_text(encoding="utf-8"))
    for patch in patches:
        name = patch.get("haul")
        if not name:
            continue
        road = routes[name]["haul"]
        outline = LineString(road["points"]).buffer(24, quad_segs=4)
        patch["masks"].append({
            "kind": "surface", "polygon": list(outline.exterior.coords), "feather": 9, "smooth": 8,
            "road": "#bcaa8b", "berm": "#a99d82", "green": 0.18, "trees": False, "roads": [road],
        })
    return patches


def no_tree_areas(patches=None):
    """Mask polygons where the vegetation must not grow (active faces, dumps)."""
    return [Polygon(m["polygon"]).buffer(0) for p in (patches if patches is not None else load())
            for m in p.get("masks", []) if not m.get("trees", False)]


def omit_coarse_paving(tiles, patches):
    # The fine terrain already draws these unpaved roads. Coarse overlay triangles cut through its benches.
    ground = union_all([Polygon(m["polygon"]).buffer(0) for p in patches if p.get("unpaved") for m in p["masks"]])
    if ground.is_empty:
        return tiles
    for i, (material, lift, payload) in enumerate(tiles):
        triangles = np.frombuffer(base64.b64decode(payload), dtype="<f4").reshape(-1, 3, 2)
        x, z = triangles.mean(axis=1).T
        remove = contains_xy(ground, x, z)
        if remove.any():                  # keep tile indices used by the plant overlays
            tiles[i] = [material, lift, base64.b64encode(triangles[~remove].tobytes()).decode("ascii")]
    return tiles


def base_at(height, x0, z0, step, X, Z):
    """world.js groundData.heightAt on arrays (cells split along the (i+1, j) - (i, j+1) diagonal)."""
    nz, nx = height.shape
    sx = np.clip((X - x0) / step, 0, nx - 1.000001)
    sz = np.clip((Z - z0) / step, 0, nz - 1.000001)
    i, j = np.floor(sx).astype(int), np.floor(sz).astype(int)
    t, u = sx - i, sz - j
    h00, h10, h01, h11 = height[j, i], height[j, i + 1], height[j + 1, i], height[j + 1, i + 1]
    low = h00 * (1 - t - u) + h10 * t + h01 * u
    high = h11 * (t + u - 1) + h10 * (1 - u) + h01 * (1 - t)
    return np.where(t + u <= 1, low, high)


def smoothstep(v):
    v = np.clip(v, 0.0, 1.0)
    return v * v * (3 - 2 * v)


def terrace(h, bench, face, offset):
    q = (h - offset) / bench
    k = np.floor(q)
    return offset + bench * (k + smoothstep((q - k - (1 - face)) / face))


def hex_rgb(value):
    value = value.lstrip("#")
    return np.array([int(value[i:i + 2], 16) for i in (0, 2, 4)], float)


def signed_inside(poly, X, Z):
    """Distance into the polygon (positive inside, negative outside), metres."""
    pts = shapely_points(X.ravel(), Z.ravel())
    d = distance(poly.exterior, pts).reshape(X.shape)
    return np.where(contains_xy(poly, X, Z), d, -d)


def build(relief, colors, x0, z0, step, roads=(), patches=None, seed=17):
    """relief: base heights above the datum exactly as sent (dm / 10); colors: base vertex RGB (uint8-ready floats);
    roads: [(LineString, width)] of the map, used as haul roads where they cross a mask.
    Returns the payload list for data.terrain.patches."""
    out = []
    rng = np.random.default_rng(seed)
    nz, nx = relief.shape
    for patch in (patches if patches is not None else load()):
        s = float(patch["step"])
        k = int(round(step / s))
        assert abs(k * s - step) < 1e-6, "patch step must divide the base step"
        bx0, bz0, bx1, bz1 = patch["box"]
        i0 = max(0, int(np.floor((bx0 - x0) / step)))
        j0 = max(0, int(np.floor((bz0 - z0) / step)))
        i1 = min(nx - 1, int(np.ceil((bx1 - x0) / step)))
        j1 = min(nz - 1, int(np.ceil((bz1 - z0) / step)))
        px0, pz0 = x0 + i0 * step, z0 + j0 * step
        pnx, pnz = (i1 - i0) * k + 1, (j1 - j0) * k + 1
        X, Z = np.meshgrid(px0 + np.arange(pnx) * s, pz0 + np.arange(pnz) * s)
        base = base_at(relief, x0, z0, step, X, Z)
        h = base.copy()
        # base colour, bilinear between base vertices
        fi, fj = (X - x0) / step, (Z - z0) / step
        ii, jj = np.clip(np.floor(fi).astype(int), 0, nx - 2), np.clip(np.floor(fj).astype(int), 0, nz - 2)
        tt, uu = (fi - ii)[..., None], (fj - jj)[..., None]
        col = (colors[jj, ii] * (1 - tt) * (1 - uu) + colors[jj, ii + 1] * tt * (1 - uu)
               + colors[jj + 1, ii] * (1 - tt) * uu + colors[jj + 1, ii + 1] * tt * uu)
        tone = col.copy()
        noise = gaussian_filter(rng.normal(0, 1, X.shape), 1.6)
        noise /= noise.std() or 1
        streak = gaussian_filter(rng.normal(0, 1, X.shape), (0.6, 3.0))
        streak /= streak.std() or 1
        for m in patch.get("masks", []):
            poly = Polygon(m["polygon"]).buffer(0)
            feather = float(m.get("feather", 25))
            weight = smoothstep(signed_inside(poly, X, Z) / feather)
            if not weight.any():
                continue
            smooth = gaussian_filter(base, float(m.get("smooth", 24)) / s, mode="nearest")
            for pit in m.get("pits", []):             # bowls sunk below the DSM grade: walls at `slope` down to `floor`
                inside = signed_inside(Polygon(pit["polygon"]).buffer(0), X, Z)
                sunk = np.maximum(float(pit["floor"]), smooth - float(pit.get("slope", 0.7)) * np.maximum(inside, 0))
                smooth = np.where(inside > 0, np.minimum(smooth, sunk), smooth)
            if m["kind"] == "benches":
                shaped = terrace(smooth + noise * float(m.get("roughness", 0)),
                                 float(m["bench"]), float(m.get("face", 0.12)), float(m.get("offset", 0)))
            elif m["kind"] == "level":
                shaped = np.full_like(smooth, float(m["top"]))
            elif m["kind"] == "surface":
                shaped = smooth
            else:                                # plateau: flat top cut by the mask, faces at a fixed gradient
                inside = signed_inside(poly, X, Z)
                if m.get("lobes"):                   # dumping fronts are lobed, not a clean offset of the outline
                    lobes = gaussian_filter(rng.normal(0, 1, X.shape), 18 / s)
                    inside = inside + float(m["lobes"]) * lobes / (lobes.std() or 1)
                top = float(m["top"])
                shaped = np.minimum(top + float(m.get("rim", 0)) * smoothstep(1 - inside / 12),
                                    smooth + np.maximum(inside, 0) * float(m.get("slope", 0.7)))
                shaped = np.maximum(shaped, smooth)
            road_w = np.zeros_like(h)
            grade_w = np.zeros_like(h)
            grade_y = smooth.copy()
            lines = [(LineString(r["points"]), float(r["width"]), r.get("levels")) for r in m.get("roads", [])]
            lines += [(line, width, None) for line, width in roads if line.intersects(poly)]
            grid = shapely_points(X.ravel(), Z.ravel())
            for line, width, levels in lines:
                d = distance(line, grid).reshape(X.shape)
                road_w = np.maximum(road_w, smoothstep((width / 2 + 5 - d) / 5))
                if levels is not None:
                    shoulder = smoothstep((width / 2 + 18 - d) / 18)
                    use = shoulder > grade_w
                    stations = np.r_[0, np.cumsum(np.linalg.norm(np.diff(line.coords, axis=0), axis=1))]
                    grade_y[use] = np.interp(line_locate_point(line, grid[use.ravel()]), stations, levels)
                    grade_w[use] = shoulder[use]
            target = shaped + road_w * (smooth - shaped)
            target += grade_w * (grade_y - target)
            h = h + weight * (target - h)
            # colours: faces of rock with streaks, berms of dust or kept grass, roads of ochre dust
            gz_, gx_ = np.gradient(target, s)
            slope = np.hypot(gx_, gz_)
            face = smoothstep((slope - 0.45) / 0.6) * (1 - road_w)
            grain = rng.normal(0, 1, X.shape)[..., None]
            rock = hex_rgb(m.get("rock", "#d6cdb8"))[None, None, :] + (streak * 14)[..., None] + grain * 7 \
                + np.where(streak[..., None] > 1.1, hex_rgb("#b48a55") - hex_rgb(m.get("rock", "#d6cdb8")), 0) * 0.55
            berm = hex_rgb(m.get("berm", "#a39a88"))[None, None, :] + (noise * 7)[..., None] + grain * 6
            green = float(m.get("green", 0))
            flat = berm * (1 - green) + col * green
            road = hex_rgb(m.get("road", "#b39b76"))[None, None, :] + (noise * 4)[..., None]
            mine = flat * (1 - face[..., None]) + rock * face[..., None]
            mine = mine * (1 - road_w[..., None]) + road * road_w[..., None]
            for spot in m.get("spots", []):          # colour sub-areas (fresh black slag, light gravel, rust)
                spot_w = smoothstep(signed_inside(Polygon(spot["polygon"]).buffer(0), X, Z) / float(spot.get("feather", 10)))
                spot_c = hex_rgb(spot["color"])[None, None, :] + (noise * 9)[..., None] + grain * 5
                mine = mine + (spot_w * (1 - road_w))[..., None] * (spot_c - mine)
            sharp = smoothstep(signed_inside(poly, X, Z) / min(7.0, feather))   # the worked edge is crisp in colour
            tone = tone + sharp[..., None] * (mine - tone)
        # the border stays on the base surface (no cracks), whatever the masks did
        h[0, :], h[-1, :], h[:, 0], h[:, -1] = base[0, :], base[-1, :], base[:, 0], base[:, -1]
        cm = np.round(h * 100).astype("<i2")
        out.append({"id": patch["id"], "min": [round(px0, 3), round(pz0, 3)], "step": s, "size": [pnx, pnz],
                    "cells": [i0, j0, i1, j1],
                    "height": base64.b64encode(cm.tobytes()).decode("ascii"),
                    "color": base64.b64encode(np.clip(tone, 0, 255).astype("uint8").tobytes()).decode("ascii")})
    return out
