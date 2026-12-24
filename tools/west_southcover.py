"""Append the Komarikhinskaya and Kosogor survey to the preserved west map.

Run from chusovoy-walk after west_cover.py. See that module for sources,
licences and the derivation of the canopy, crop and wet meadow estimates.
Additional inputs are the Overpass extracts data/sw.osm, data/link.osm and the
current map outline in review/south/border.json under .build/dec24-west.
Only local windows are fetched. Their overlap provides support for
filters up to the old edges. Original measurements always take precedence.
"""
from contextlib import contextmanager
from functools import lru_cache
import argparse
import json

import cv2
import numpy as np

import west_cover as base


OUT = base.WEST / 'review/south/cover'
OLD = base.WEST / 'cover'
X0, Z0, STEP = -54466.65, -11140.10075, 6
ROWS, COLS, SCENE_WIDTH = 5977, 7498, 7473
SHIFT, JOIN = 792, 3493
# Coordinates are [top:bottom, left:right] on the complete 6 m grid.
# Up to 144 shared grid rows/columns for filters at internal boundaries.
WINDOWS = {
    'west':  (1200, 3637, 0, 936),
    'south': (3349, 5977, 0, 5100),
    'east':  (3349, 5256, 4956, 5400),
    'north': (0, 1344, 228, 936),
    'link':  (3349, 4477, 4956, 7273),
}
INSETS = {
    'west':  (1200, JOIN, 0, SHIFT),
    'south': (JOIN, ROWS, 0, 5100),
    'east':  (JOIN, 5256, 5100, 5400),
    'north': (0, 1200, 228, SHIFT),
    'link':  (JOIN, 4333, 5400, 7129),
}
VISUAL = ('west', 'south', 'link')
WATER = ['esa', '20260919_B03', '20260919_B08', '20260919_B11',
         '20260919_SCL', '20240706_B08']
# No true-colour photo layer is required beyond the map. Keep the spectral
# measurements needed by the vegetation model, including cloud masks only.
FOREST = [*WATER, 'loss', '20260919_B04', '20240706_B04', '20240706_SCL',
          '20260330_B04', '20250325_B04', '20250804_B04', '20250804_B08',
          '20250804_SCL', '20260608_B04', '20260608_B08', '20260608_SCL']
VIEWS = [day + '_' + band for day in ('20180723', '20240706', '20260919')
         for band in ('B04', 'B03', 'B02')] + ['20260330_B04']
# The 40VDK/40VEK overlap crosses open water. Independent atmospheric
# corrections produce a particularly visible hard colour change there.
OVERLAP = (JOIN, ROWS, 1200, 1704)


@contextmanager
def window(key, bounds=None):
    """Use the original classifier in a local coordinate window, then restore it."""
    top, bottom, left, right = bounds or WINDOWS[key]
    rows, cols = bottom - top, right - left
    x, z = X0 + left * STEP, Z0 + top * STEP
    args = dict(X0=x, Z0=z, ROWS=rows, COLS=cols, SHAPE=(rows, cols),
                LON=57.808 + (x + STEP * np.arange(cols)) / 58666,
                LAT=58.29225 - (z + STEP * np.arange(rows)) / 111387,
                OUT=OUT / 'grids' / key, COMPRESSED=True,
                OSM_PATHS=[*base.OSM_PATHS, base.WEST / 'data/sw.osm'])
    if key == 'link':
        args['OSM_PATHS'].append(base.WEST / 'data/link.osm')
    saved = {name: getattr(base, name) for name in args}
    try:
        vars(base).update(args)
        yield
    finally:
        vars(base).update(saved)
        base.unpack.cache_clear()


@lru_cache(maxsize=2)
def keep(halo=2900):
    """Preserve the old rectangle and enough trees outside the line of travel."""
    from shapely.geometry import Polygon
    outline = json.loads((OUT.parent / 'border.json').read_text('utf-8-sig'))
    contour = np.asarray(Polygon(outline).buffer(halo).exterior.coords)
    grid = np.rint((contour - (X0, Z0)) / STEP).astype('i4')
    valid = np.zeros((ROWS, COLS), 'u1')
    cv2.fillPoly(valid, [grid], 1)
    valid[:JOIN, SHIFT:] = 1
    assert not valid[:1200, :228].any()
    assert not valid[5256:, 5100:].any() and not valid[4333:, 5400:].any()
    assert not valid[JOIN:, 7129:].any()
    return valid.view(bool)


def paste(target, key, patch, halo):
    y0, y1, x0, x1 = WINDOWS[key]
    assert patch.shape == (y1 - y0, x1 - x0) and patch.dtype == target.dtype
    top, bottom, left, right = INSETS[key]
    # The Vereino road now crosses the old forest-only strip. Visible and
    # water layers use the full overlap to reach the adjoining southern band.
    if key == 'link' and halo == 600:
        left = 5100
    np.copyto(target[top:bottom, left:right], patch[top-y0:bottom-y0, left-x0:right-x0],
              where=keep(halo)[top:bottom, left:right])


def mosaic(name, *, fringe=False):
    """Return a band on the new grid. Only the forest needs the two outer strips."""
    old = np.load(OLD / 'grids' / (name + '.npy'), mmap_mode='r')
    assert old.shape == (JOIN, COLS - SHIFT)
    data = np.zeros((ROWS, COLS), old.dtype)
    data[:JOIN, SHIFT:] = old
    for key in WINDOWS if fringe else VISUAL:
        with np.load(OUT / 'grids' / key / (name + '.npz')) as src:
            paste(data, key, src['arr_0'], 2900 if fringe else 600)
    return data


def acquire(water_only=False):
    for key in VISUAL if water_only else WINDOWS:
        with window(key):
            keys = FOREST if key in ('north', 'east') else None
            base.acquire(WATER if water_only else keys)
            if not water_only and not all(base.cache_path(s).is_file()
                                          for s in ('tree', 'chm', 'fraction', 'chm_native')):
                base.canopy()


def acquire_overlap():
    # Fetch the same acquisition in 40VDK for another 2.8 km to the east.
    with window('overlap', OVERLAP):
        base.acquire(VIEWS, seam_m=4000)


@lru_cache(maxsize=1)
def blend():
    """Fade in 40VEK alongside 40VDK, leaving the former map intact."""
    def ramp(x):
        v = np.clip(x, 0, 1)
        return v * v * (3 - 2 * v)
    with window('overlap', OVERLAP):
        easting = base.utm_grid()[0]
        width = ramp((2800 - easting) / 2500) * ramp((easting - 180) / 100)
        return width * ramp(np.arange(base.ROWS, dtype='f')[:, None] * STEP / 600)


def scene_grid(name):
    """Visual composite only. Keep raw bands for hydrography and classification."""
    data = mosaic(name)
    top, bottom, left, right = OVERLAP
    band = data[top:bottom, left:right]
    with np.load(OUT / 'grids/overlap' / (name + '.npz')) as source:
        west = source['arr_0'].astype('f')
    band[:] = np.where(band > 0, np.rint(band + (west - band) * blend()), 0)
    return data


def match_leaf(key, result, leaf):
    """Correct the reflected Gaussian filter at the old forest boundary.

    The old survey extrapolated its own edge. Each new window also contains
    that same edge, now measured from both sides. Fade the difference over
    two standard deviations of the 5.2-cell filter on the *new* side only.
    Stop at the first opening. Neither crown geometry nor stand boundaries
    are moved, and no old cell or measured spectral band is overwritten.
    """
    y0, _, x0, _ = WINDOWS[key]
    top, bottom, left, right = INSETS[key]
    n = 10
    if top == JOIN:
        left = max(left, SHIFT)
        edge = leaf[JOIN-1-y0, left-x0:right-x0]
        def strip(layer):
            return layer[JOIN-1:JOIN+n, left:right]
    else:
        edge = leaf[top-y0:bottom-y0, SHIFT-x0]
        def strip(layer):
            return layer[top:bottom, SHIFT-n:SHIFT+1][:, ::-1].T
    mix = strip(result['leaf'])
    groups = strip(result['code'])
    same_stand = np.logical_and.accumulate((groups >= 1) & (groups <= 4), axis=0)[1:]
    residual = mix[0].astype('f') - edge
    t = np.arange(1, n + 1, dtype='f')[:, None] / n
    influence = 1 - t * t * (3 - 2 * t)
    adjusted = np.rint(np.clip(mix[1:] + residual * influence, 0, 255)).astype('u1')
    apply = same_stand & (adjusted != mix[1:])
    mix[1:][apply] = adjusted[apply]
    groups[1:][apply] = 1 + np.searchsorted(np.array([.302, .568, .789]) * 255, adjusted[apply])


def classify():
    """Assemble every channel with the northern survey copied, never resampled."""
    result = {}
    with np.load(OLD / 'cover.npz') as original:
        for name in original.files:
            layer = original[name]
            assert layer.shape == (JOIN, COLS - SHIFT) and layer.dtype == np.uint8
            data = result[name] = np.zeros((ROWS, COLS), 'u1')
            data[:JOIN, SHIFT:] = layer
    for key in WINDOWS:
        with window(key):
            print('classifying', key, base.SHAPE, flush=True)
            base.row_patterns()
            patch = base.classify()
            assert patch.keys() == result.keys()
            for name in patch:
                paste(result[name], key, patch[name], 2900)
            match_leaf(key, result, patch['leaf'])
            del patch
    assert np.array_equal(result['code'] != 0, keep())
    target = OUT / 'cover.npz'
    temp = OUT / 'cover.part.npz'
    np.savez_compressed(temp, **result)
    temp.replace(target)
    print('cover', target, target.stat().st_size, 'bytes', flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--offline', action='store_true', help='reuse the cropped satellite bands')
    step = parser.add_mutually_exclusive_group()
    step.add_argument('--water-only', action='store_true', help='fetch the water survey inputs first')
    step.add_argument('--scenes-only', action='store_true', help='render only the four Sentinel views')
    step.add_argument('--cover-only', action='store_true', help='regenerate only the cover archive')
    args = parser.parse_args()
    if not args.offline and not args.scenes_only:
        acquire(args.water_only)
    if args.water_only:
        return
    if not args.scenes_only:
        classify()
    if not args.cover_only:
        if not args.offline:
            if args.scenes_only:
                for key in VISUAL:
                    with window(key):
                        base.acquire(VIEWS)
            acquire_overlap()
        base.scenes(scene_grid, SCENE_WIDTH, ROWS, cache=OUT, fill_empty=True)


if __name__ == '__main__':
    main()
