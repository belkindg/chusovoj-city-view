"""Remove roof-height samples and grade the ground along the road network."""

import numpy as np
from scipy.ndimage import gaussian_filter, gaussian_filter1d, map_coordinates, median_filter
from scipy.spatial import cKDTree
from shapely import contains_xy, distance, line_locate_point, points


def clear_ground(gx, gz, raw, footprint, wet, step):
    roofs = contains_xy(footprint.buffer(step * 0.64), gx, gz) & ~wet
    median = median_filter(raw, size=3, mode="nearest")
    clean = raw + 0.68 * np.clip(median - raw, -12, 10)
    blend = np.clip(1.46 * gaussian_filter(roofs.astype(float), 0.73) + 0.42 * roofs, 0, 1)
    affected = (blend > 0.04) & ~wet
    if not affected.any():
        return clean
    clear = ~roofs & ~wet
    coords = np.column_stack([gx[clear], gz[clear]])
    targets = np.column_stack([gx[affected], gz[affected]])
    separation, indexes = cKDTree(coords).query(targets, k=24)
    offsets = (coords[indexes] - targets[:, None]) / (step * 2.4)
    design = np.concatenate([np.ones(offsets.shape[:2] + (1,)), offsets], axis=2)
    weights = 1.0 / (1 + (separation / (step * 1.3)) ** 2)
    known = clean[clear][indexes]
    lhs = np.einsum("nki,nkj,nk->nij", design, design, weights)
    lhs += np.diag([0.0, 0.28, 0.28])
    rhs = np.einsum("nki,nk,nk->ni", design, weights, known)
    estimate = np.linalg.solve(lhs, rhs[..., None])[:, 0, 0]
    estimate = np.clip(estimate, known.min(axis=1) - 1.6, known.max(axis=1) + 1.6)
    clean[affected] += blend[affected] * (estimate - clean[affected])
    return clean


def elevation_sampler(origin, step, height):
    x0, z0 = origin

    def sample(x, z):
        return map_coordinates(height, [(np.asarray(z) - z0) / step, (np.asarray(x) - x0) / step],
                               order=1, mode="nearest")

    return sample


def grade_roads(gx, gz, base, roads, step):
    grid_points = points(gx, gz)
    correction = np.zeros_like(base)
    weights = np.zeros_like(base)
    influence = np.zeros_like(base)
    sample = elevation_sampler((gx[0, 0], gz[0, 0]), step, base)
    for road in roads:
        if road.kind == "path" or road.line.length < 18:
            continue
        if road.tags.get("highway") == "service" and not road.tags.get("name"):
            continue
        line = road.line.simplify(0.35)
        left, top, right, bottom = line.bounds
        shoulder = road.width / 2 + 2.7
        margin = shoulder + 23
        columns = np.flatnonzero((gx[0] >= left - margin) & (gx[0] <= right + margin))
        rows = np.flatnonzero((gz[:, 0] >= top - margin) & (gz[:, 0] <= bottom + margin))
        if not len(columns) or not len(rows):
            continue
        patch = np.s_[rows[0]:rows[-1] + 1, columns[0]:columns[-1] + 1]
        nearest = distance(grid_points[patch], line)
        selected = nearest < margin
        if not selected.any():
            continue
        station = line_locate_point(line, grid_points[patch][selected])
        stations = np.linspace(0, line.length, max(4, int(line.length / 6) + 1))
        samples = [line.interpolate(s) for s in stations]
        heights = sample([p.x for p in samples], [p.y for p in samples])
        heights = gaussian_filter1d(heights, min(3.1, 13.0 / (stations[1] - stations[0])), mode="nearest")
        expected = np.interp(station, stations, heights)
        t = np.clip(1.0 - (nearest[selected] - shoulder) / 23.0, 0, 1)
        w = t * t * (3 - 2 * t)
        importance = 1.60 if road.kind == "avenue" else 1.0
        correction[patch][selected] += w * importance * (expected - base[patch][selected])
        weights[patch][selected] += w * importance
        influence[patch][selected] = np.maximum(influence[patch][selected], w)
    blend = np.divide(correction, weights, out=np.zeros_like(base), where=weights > 0)
    grade = base + influence * blend
    smooth = gaussian_filter(grade, 1.23, mode="nearest")
    # Match approaches where several road strips contribute to one terrain cell.
    return grade + influence * np.clip(smooth - grade, -2.5, 2.5)

