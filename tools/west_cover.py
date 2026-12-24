"""Build the westward extension of Chusovoy's woodland survey on 6 m centres.

From chusovoy-walk run python tools/west_cover.py.  Dependencies: numpy,
opencv-python, scipy, pyproj, rasterio, tifffile, requests, shapely, Pillow.
Uses data/overpass.osm and power/cut.json under .build/dec24-west.
Writes the original northern cache and cover.npz under .build/dec24-west/cover.
For the extended map, run tools/west_southcover.py afterwards. It appends
the new survey to these observations and produces the four dated visual
layers in src/west_scenes.json. The 6 m grid is aligned with the existing
atlas. Sentinel bands resolve 10 or 20 m.

Sources:
  ESA WorldCover 2021 v200, CC BY 4.0, contains modified Copernicus
  Sentinel data (2021) processed by ESA WorldCover consortium.
  Contains modified Copernicus Sentinel-2 data (2018, 2024-2026), L2A
  via https://registry.opendata.aws/sentinel-2-l2a-cogs/.
  Hansen et al., UMD/Google/USGS/NASA, Global Forest Change v1.13,
  2001-2025 loss year, CC BY 4.0. Loss records a canopy disturbance.
  Meta and World Resources Institute (WRI), 2026, Version 2 High
  Resolution Canopy Height Maps (CHMv2), source imagery (c) 2016 Vantor.
  Accessed 24 December 2026 via AWS Open Data, CC BY 4.0.
  https://registry.opendata.aws/dataforgood-fb-forestsv2/
  OpenStreetMap contributors (ODbL), contours and forest clearings.
"""
from concurrent.futures import ThreadPoolExecutor
from functools import lru_cache
from pathlib import Path
from math import ceil, floor
import argparse
import base64
import io
import json
import sys
import threading
import time

import cv2
import numpy as np
import requests
import tifffile

ROOT = Path(__file__).resolve().parents[1]
WEST = ROOT / '.build/dec24-west'
OUT = WEST / 'cover/grids'
COMPRESSED = False
OSM_PATHS = [WEST / 'data/overpass.osm', WEST / 'data/timkino.osm']
# The local survey cache may contain the project's build of the GIS libraries.
LIB = ROOT / '.build/dec21-oldwalk/north/lib'
if LIB.is_dir():
    sys.path.insert(0, str(LIB))
import pyproj
from rasterio.io import MemoryFile
from rasterio.windows import Window

X0, Z0, STEP = -49714.65, -11140.10075, 6
ROWS, COLS = 3493, 6706
SCENE_WIDTH = 6681
SHAPE = (ROWS, COLS)
LON = 57.808 + (X0 + STEP * np.arange(COLS)) / 58666
LAT = 58.29225 - (Z0 + STEP * np.arange(ROWS)) / 111387
ESA = 'https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_N57E0{}_Map.tif'
CHM = 'https://dataforgood-fb-data.s3.amazonaws.com/forests/v2/global/dinov3_global_chm_v2_ml3/chm/{}.tif'
LOSS = 'https://storage.googleapis.com/earthenginepartners-hansen/GFC-2025-v1.13/Hansen_GFC-2025-v1.13_lossyear_60N_050E.tif'
S2 = 'https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/40/V/{tile}K/{year}/{month}/{scene}/{band}.tif'
SCENES = {
    '20180723': ('A', 'B04 B03 B02 SCL'),
    '20260919': ('C', 'B03 B08 B11 B04 B02 SCL'),
    '20240706': ('B', 'B04 B08 B02 B03 SCL'),
    '20250804': ('A', 'B04 B08 SCL'),
    '20260608': ('C', 'B04 B08 SCL'),
    '20260330': ('C', 'B04'),
    '20250325': ('C', 'B04'),
}
thread_local = threading.local()
cv2.setNumThreads(1)


def cache_path(name):
    return OUT / (name + ('.npz' if COMPRESSED else '.npy'))


@lru_cache(maxsize=32)
def unpack(path):
    with np.load(path) as src:
        data = src['arr_0']
    data.flags.writeable = False
    return data


def read(name):
    path = cache_path(name)
    return unpack(path) if COMPRESSED else np.load(path, mmap_mode='r')


def save(name, data):
    file = cache_path(name)
    tmp = cache_path(name + '.part')
    if COMPRESSED:
        np.savez_compressed(tmp, data)
        unpack.cache_clear()
    else:
        np.save(tmp, data)
    tmp.replace(file)
    print(f'{name} {data.shape} {data.dtype} p01/50/99', np.percentile(data[::8, ::8], [1, 50, 99]), flush=True)


def fetch(url, start, stop):
    """Strict HTTP byte ranges only. Do not read a whole remote object."""
    assert 0 <= start < stop and stop - start < 20_000_000
    if isinstance(url, Path):
        with url.open('rb') as src:
            src.seek(start)
            data = src.read(stop - start)
            assert len(data) == stop - start
            return data
    if not hasattr(thread_local, 'session'):
        thread_local.session = requests.Session()
    span = f'{start}-{stop-1}'
    for attempt in range(3):
        try:
            with thread_local.session.get(url, headers={'Range': 'bytes=' + span},
                                          stream=True, timeout=(12, 40)) as response:
                if response.status_code != 206 or not response.headers.get('Content-Range', '').startswith('bytes ' + span + '/'):
                    raise IOError(f'{url} expected range {span}, got HTTP {response.status_code}')
                data = response.content
                if len(data) != stop - start:
                    raise IOError(f'{url} incomplete range {span}')
                return data
        except OSError:
            if attempt == 2:
                raise
            time.sleep(1.5 * (attempt + 1))


def tiles(url, page, x0, y0, x1, y1):
    """Decode only the tiled rectangle [x0,x1) × [y0,y1), in source pixels."""
    w, h = page.tilewidth, page.tilelength
    assert w and h and 0 <= x0 < x1 <= page.imagewidth and 0 <= y0 < y1 <= page.imagelength
    n = ceil(page.imagewidth / w)
    ax, bx = x0 // w, ceil(x1 / w)
    ay, by = y0 // h, ceil(y1 / h)
    image = np.zeros(((by - ay) * h, (bx - ax) * w), page.dtype)
    offsets, sizes = page.dataoffsets, page.databytecounts
    for row in range(ay, by):
        first = n * row + ax
        while first < n * row + bx:
            last = first
            start, stop = offsets[first], offsets[first] + sizes[first]
            while last + 1 < n * row + bx:
                offset, size = offsets[last + 1], sizes[last + 1]
                if not stop <= offset <= stop + 2048 or offset + size - start > 12_000_000:
                    break
                last += 1
                stop = offset + size
            buf = fetch(url, start, stop)
            for index in range(first, last + 1):
                pos = offsets[index] - start
                tile = page.decode(buf[pos:pos + sizes[index]], index)[0]
                r, c = (row - ay) * h, (index % n - ax) * w
                image[r:r+h, c:c+w] = tile.reshape(h, w)
            first = last + 1
    return image[y0 % h:y0 % h + y1 - y0, x0 % w:x0 % w + x1 - x0].copy()


def worldcover():
    result = np.zeros(SHAPE, np.uint8)
    for west in (54, 57):
        mask = (LON >= west) & (LON < west + 3)
        if not mask.any():
            continue
        local = ROOT / '.build/dec21-settlements/cover.tif'
        src = local if west == 57 and local.is_file() else ESA.format(west)
        with tifffile.TiffFile(io.BytesIO(fetch(src, 0, 65536))) as f:
            p = f.pages[0]
            assert p.tags[33922].value[3:5] == (west, 60)
            x = np.floor((LON[mask] - west) * 12000).astype(int)
            y = np.floor((60 - LAT) * 12000).astype(int)
            a = tiles(src, p, x[0], y[0], x[-1] + 1, y[-1] + 1)
            result[:, mask] = a[np.ix_(y - y[0], x - x[0])]
    assert result.min() > 0
    save('esa', result)


def loss_year():
    header = fetch(LOSS, 0, 524288)
    with tifffile.TiffFile(io.BytesIO(header)) as f:
        p = f.pages[0]
        assert p.rowsperstrip == 1 and p.tags[33922].value[3:5] == (50, 60)
        x = np.floor((LON - 50) * 4000).astype(int)
        y = np.floor((60 - LAT) * 4000).astype(int)
        start = p.dataoffsets[y[0]]
        stop = p.dataoffsets[y[-1]] + p.databytecounts[y[-1]]
    # TIFF LZW strips cover a whole latitude row. Keep their original file
    # offsets so GDAL can decode just this small window without imagecodecs.
    with MemoryFile() as file:
        file.write(header)
        file.seek(start)
        file.write(fetch(LOSS, start, stop))
        with file.open() as ds:
            data = ds.read(1, window=Window(x[0], y[0], x[-1] - x[0] + 1, y[-1] - y[0] + 1))
    assert data.max() == 25
    save('loss', data[np.ix_(y - y[0], x - x[0])])


def utm_grid():
    """Interpolate smooth UTM coordinates in relative metres for float accuracy."""
    project = pyproj.Transformer.from_crs(4326, 32640, always_xy=True)
    # cv2.resize samples centred pixels. Place the source knots accordingly.
    nx, ny = 56, 28
    x = (np.arange(nx) + .5) * COLS / nx - .5
    y = (np.arange(ny) + .5) * ROWS / ny - .5
    lon = 57.808 + (X0 + STEP * x) / 58666
    lat = 58.29225 - (Z0 + STEP * y) / 111387
    u, v = project.transform(*np.meshgrid(lon, lat))

    def interp(a):
        # Extrapolate a 1-knot border and resample with an explicit affine
        # transform. Keep the target grid exact up to the four corners.
        from scipy.ndimage import map_coordinates
        a = np.pad(a.astype('f'), 1, mode='reflect', reflect_type='odd')
        xx = .5 + (np.arange(COLS) + .5) * nx / COLS
        zz = .5 + (np.arange(ROWS) + .5) * ny / ROWS
        result = np.empty(SHAPE, 'f')
        for j in range(0, ROWS, 256):
            coords = np.meshgrid(zz[j:j+256], xx, indexing='ij')
            result[j:j+256] = map_coordinates(a, coords, order=1, prefilter=False)
        return result

    return interp(u - 500000), interp(6500000 - v)


def spectral(name, grid, seam_m=300):
    date, band = name.split('_')
    satellite = SCENES[date][0]
    x, y = grid
    step = 20 if band in ('SCL', 'B11') else 10
    # The two granules overlap 9.78 km. Keep the same acquisition on either
    # side and avoid the first 300 m at the west edge of 40VEK.
    x0 = floor(x.min() / step) - 3
    y0 = floor(y.min() / step) - 3
    x1 = ceil(x.max() / step) + 3
    y1 = ceil(y.max() / step) + 3
    seam = seam_m // step
    base = np.zeros((y1-y0, x1-x0), 'u1' if band == 'SCL' else '<u2')
    for tile, start, end in [('D', x0, min(x1, seam)), ('E', max(x0, seam), x1)]:
        if start >= end:
            continue
        order = int(tile == 'E' and date == '20250804')
        scene = f'S2{satellite}_40V{tile}K_{date}_{order}_L2A'
        url = S2.format(year=date[:4], month=int(date[4:6]), tile=tile, scene=scene, band=band)
        with tifffile.TiffFile(io.BytesIO(fetch(url, 0, 65536))) as file:
            p = file.pages[0]
            u, v = p.tags[33922].value[3:5]
            assert p.tags[33550].value[0] == step
            dx, dy = int(500000 - u), int(v - 6500000)
            assert dx % step == dy % step == 0
            i, j = dx // step, dy // step
            base[:, start-x0:end-x0] = tiles(url, p, i + start, j + y0, i + end, j + y1)
    missing = base == 0
    if missing.any():
        # A few dozen near-black March pixels have no reflectance. Interpolate
        # isolated cells only, never bridge a missing swath or an SCL category.
        if band == 'SCL' or missing.mean() > .0005:
            raise ValueError(f'{name} has {missing.sum()} unobserved pixels')
        base = cv2.inpaint(base, missing.astype('u1'), 2, cv2.INPAINT_NS)
    if band != 'SCL' and band in ('B04', 'B03') and date[4:6] != '03':
        assert np.median(base[::8, ::8]) < 950, 'Check a possible 1000 DN offset'
    interpolation = cv2.INTER_NEAREST if band == 'SCL' else cv2.INTER_LINEAR
    result = np.empty(SHAPE, base.dtype)
    for j in range(0, ROWS, 256):
        xx = x[j:j+256] / step - (x0 + .5)
        yy = y[j:j+256] / step - (y0 + .5)
        result[j:j+256] = cv2.remap(base, xx, yy, interpolation)
    save(name, result)


def acquire(keys=None, *, seam_m=300):
    OUT.mkdir(parents=True, exist_ok=True)
    workers = {'esa': worldcover, 'loss': loss_year}
    for date, (_, bands) in SCENES.items():
        for band in bands.split():
            workers[date + '_' + band] = None
    todo = [k for k in (keys or workers) if not cache_path(k).is_file()]
    grid = utm_grid() if any(workers[k] is None for k in todo) else None
    with ThreadPoolExecutor(3) as pool:
        jobs = {k: pool.submit(workers[k]) if workers[k] else pool.submit(spectral, k, grid, seam_m)
                for k in todo}
        for k, job in jobs.items():
            try:
                job.result()
            except Exception as exc:
                print(f'Error for {k}: {exc}', flush=True)
    for job in jobs.values():
        job.result()



def chm_coords():
    # WRI/Meta distribute the height map as Slippy Map z10 quadkeys.
    # Overview level 3 samples the canopy at ~2.5 m near Chusovoy.
    edge = 8192 * 1024
    x = edge * (LON + 180) / 360 - .5
    z = edge * (1 - np.arcsinh(np.tan(np.radians(LAT))) / np.pi) / 2 - .5
    return x, z


def chm_patch(args):
    u, v, x0, z0, x1, z1 = args
    tile = ''.join(str((u >> k & 1) + 2 * (v >> k & 1)) for k in range(9, -1, -1))
    src = CHM.format(tile)
    with tifffile.TiffFile(io.BytesIO(fetch(src, 0, 131072))) as f:
        p = f.pages[3]
        assert p.shape == (8192, 8192) and p.dtype == np.uint8
        x, z = u * 8192, v * 8192
        a, b = max(x, x0), max(z, z0)
        c, d = min(x + 8192, x1), min(z + 8192, z1)
        patch = tiles(src, p, a - x, b - z, c - x, d - z)
    print('CHMv2', tile, patch.shape, flush=True)
    return a - x0, b - z0, patch


def canopy_native():
    x, z = chm_coords()
    # Keep enough neighbouring crowns to avoid creating bare borders.
    x0, z0 = floor(x[0] - 20), floor(z[0] - 20)
    x1, z1 = ceil(x[-1] + 21), ceil(z[-1] + 21)
    path = cache_path('chm_native')
    if not path.exists():
        jobs = [(u, v, x0, z0, x1, z1)
                for u in range(x0 // 8192, ceil(x1 / 8192))
                for v in range(z0 // 8192, ceil(z1 / 8192))]
        a = np.empty((z1 - z0, x1 - x0), np.uint8)
        with ThreadPoolExecutor(3) as pool:
            for i, j, patch in pool.map(chm_patch, jobs):
                a[j:j+patch.shape[0], i:i+patch.shape[1]] = patch
        save('chm_native', a)
    return read('chm_native'), (x - x0).astype('f'), (z - z0).astype('f')


def sample(image, x, z, mode=cv2.INTER_LINEAR):
    result = np.empty((len(z), len(x)), image.dtype)
    for j in range(0, len(z), 256):
        result[j:j+256] = cv2.remap(image, *np.meshgrid(x, z[j:j+256]), mode, borderMode=cv2.BORDER_REPLICATE)
    return result


def canopy():
    a, x, z = canopy_native()
    fraction = cv2.boxFilter(np.uint8(a >= 3) * 100, -1, (13, 13))
    save('fraction', sample(fraction, x, z))
    save('chm', sample(cv2.blur(a, (3, 3)), x, z))
    save('tree', sample(cv2.dilate(a, np.ones((3, 3), 'u1')), x, z))



def smooth(a, sigma):
    return cv2.GaussianBlur(np.asarray(a, 'f'), (0, 0), sigma)


def components(mask, minimum):
    _, labels, stats, _ = cv2.connectedComponentsWithStats(np.uint8(mask), connectivity=8)
    keep = stats[:, 4] >= minimum
    keep[0] = False
    return keep[labels]


def grow(mask, radius):
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (radius * 2 + 1, radius * 2 + 1))
    return cv2.dilate(np.uint8(mask), kernel).astype(bool)


def inside(mask):
    return cv2.distanceTransform(np.uint8(mask), cv2.DIST_L2, 5) * STEP


def clip(a):
    return np.clip(a, 0, 1)


def periodic(image, spacing, side, stride, period_limits):
    """Return local periodicity, contrast, spacing and orientation.

    A broad peak indicates a linear edge. Repeating rows require a compact
    peak, compatible orientation across neighbouring windows and enough
    complete periods to fit inside the window.
    """
    from scipy.fft import rfft2

    fx, fy = np.meshgrid(np.fft.rfftfreq(side, spacing), np.fft.fftfreq(side, spacing))
    freq = np.hypot(fx, fy)
    band = (freq >= 1 / period_limits[1]) & (freq <= 1 / period_limits[0])
    normalise = np.where((fx == 0) | (fx == fx.max()), 1., 2.).astype('f')
    taper = np.hanning(side).astype('f')
    window = taper[:, None] * taper[None, :]
    half = side // 2
    halo = half + side // 2
    rows, cols = image.shape
    xx = np.arange(0, cols, stride)
    yy = np.arange(0, rows, stride)
    result = np.empty((len(yy), len(xx), 4), 'f')
    # Limit peak RAM on machines also building the map. Only one horizontal
    # band of the 117 MP canopy mosaic is detrended and transformed at a time.
    for top in range(0, len(yy), 24):
        yy_part = yy[top:top+24]
        y0 = max(0, yy_part[0] - halo)
        y1 = min(rows, yy_part[-1] + halo)
        a = np.float32(image[y0:y1])
        detail = a - smooth(a, side * .064)
        detail = np.pad(detail, half, mode='reflect')
        view = np.lib.stride_tricks.sliding_window_view(detail, (side, side))
        for j, y in enumerate(yy_part, top):
            spectrum = rfft2(view[y-y0, xx] * window, workers=2)
            power = np.abs(spectrum) ** 2 * normalise
            total = power.sum(axis=(1, 2))
            # Accumulate neighbouring bins of the same peak, accounting for
            # the finite support of the Hann window.
            bins = np.empty_like(power)
            for k in range(0, len(xx), 256):
                part = power[k:k+256].transpose(1, 2, 0)
                local = cv2.boxFilter(part, -1, (3, 3), normalize=False, borderType=cv2.BORDER_CONSTANT)
                bins[k:k+256] = local.reshape(part.shape).transpose(2, 0, 1)
            indices = np.where(band, bins, 0).reshape(len(xx), -1).argmax(axis=1)
            iy, ix = np.unravel_index(indices, freq.shape)
            result[j, :, 0] = bins[np.arange(len(xx)), iy, ix] / np.maximum(1, total)
            result[j, :, 1] = np.sqrt(total) / side ** 2
            result[j, :, 2] = 1 / np.maximum(1.e-6, freq[iy, ix])
            result[j, :, 3] = np.arctan2(fy[iy, ix], fx[iy, ix])
    return result


def row_patterns():
    # Coarse strips alternate crowns and gaps over 27-92 m. Test the finer
    # spatial periods in the native canopy raster, before the 6 m resampling.
    if not cache_path('strips').exists() or read('strips').shape[0] != ceil(ROWS / 12):
        snow = np.minimum(read('20260330_B04').astype('f') / 750, 8)
        profile = read('tree').astype('f') * .48 + read('chm').astype('f') * .34 - snow * .51
        save('strips', periodic(profile, STEP, 72, 12, (27, 92)))
    if not cache_path('rows').exists() or read('rows').shape[0] != ceil(read('chm_native').shape[0] / 26):
        a, _, _ = canopy_native()
        save('rows', periodic(a, 2.51, 64, 26, (8.1, 23.9)))


def repeating(name, hit, period, angle):
    """Verify at least three compatible cycles directly in canopy height.

    A road, riverbank or one bare utility swath can also have a strong
    Fourier peak. It should not produce successive parallel rows.
    """
    native = name == 'rows'
    image = read('chm_native' if native else 'tree')
    stride = 26 if native else 12
    step = 2.51 if native else STEP
    threshold = .49 if native else .93
    out = np.zeros_like(hit)
    rr, cc = np.where(hit)
    phase = np.arange(8, dtype='f') * (-np.pi / 4)
    axis = (np.arange(32, dtype='f') + .5) / 8 - 2
    transverse = np.linspace(-26 if native else -68, 26 if native else 68, 13, dtype='f') / step
    for k in range(0, len(rr), 512):
        r, c = rr[k:k+512], cc[k:k+512]
        theta = angle[r, c, None]
        cx, cz = np.cos(theta), np.sin(theta)
        normal = period[r, c, None, None] / step * axis[:, None]
        x = c[:, None, None] * stride + cx[:, :, None] * normal - cz[:, :, None] * transverse
        z = r[:, None, None] * stride + cz[:, :, None] * normal + cx[:, :, None] * transverse
        profile = cv2.remap(image, x.reshape(-1, 13).astype('f'), z.reshape(-1, 13).astype('f'),
                            cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        values = np.mean(profile, axis=1, dtype='f').reshape(len(c), 4, 8)
        phasors = values @ np.exp(1j * phase) * .25
        amplitude = np.abs(phasors)
        direction = phasors / np.maximum(.01, amplitude)
        coherent = np.abs(np.mean(direction, axis=1))
        good = ((amplitude > threshold).sum(axis=1) >= 3) & (coherent > .68)
        out[r, c] = good
    return out


def patterns(name):
    score, energy, period, angle = read(name).transpose(2, 0, 1)
    coherence = np.hypot(smooth(np.sin(angle * 2), 1.27), smooth(np.cos(angle * 2), 1.27))
    if name == 'rows':
        hit = (score > .14) & (coherence > .73) & (period < 20) & (energy > .23)
        aligned = repeating(name, hit, period, angle)
        valid = components(grow(hit & grow(aligned, 1), 1), 13)
        _, x, z = canopy_native()
        return sample(np.float32(valid), x / 26, z / 26) > .53
    hit = (score > .184) & (smooth(score, 1.07) * coherence > .136) & (energy > .445) & (period < 79)
    aligned = repeating(name, hit, period, angle)
    valid = aligned & components(grow(aligned, 1), 14)
    x = np.arange(COLS, dtype='f') / 12
    z = np.arange(ROWS, dtype='f') / 12
    return sample(np.float32(grow(valid, 1)), x, z) > .49



def ground_evidence():
    """Reference footprints, never blanket forest masks.

    Codes: 1 farmland, 2 wetland, 3 known deciduous, 4 meadow, 5 power
    right-of-way, 6 substation, 7 possible pipe cut, 8 mapped cutline.
    """
    import xml.etree.ElementTree as ET
    from rasterio.features import rasterize
    from rasterio.transform import Affine
    from shapely.geometry import LineString, Polygon, box

    bounds = box(X0 - 3, Z0 - 3, X0 + 6 * COLS - 3, Z0 + 6 * ROWS - 3)
    shapes = []
    for path in OSM_PATHS:
        if not path.exists():
            if path.name != 'timkino.osm':
                raise FileNotFoundError(path)
            continue
        root = ET.parse(path).getroot()
        points = {node.get('id'): ((float(node.get('lon')) - 57.808) * 58666,
                                  (58.29225 - float(node.get('lat'))) * 111387)
                  for node in root.iter('node')}
        for way in root.iter('way'):
            tags = {t.get('k'): t.get('v') for t in way.iter('tag')}
            if tags.get('landuse') == 'farmland':
                value = 1
            elif tags.get('natural') == 'wetland':
                value = 2
            elif tags.get('natural') == 'wood' and (tags.get('leaf_type') == 'broadleaved'
                                                     or tags.get('leaf_cycle') == 'deciduous'):
                value = 3
            elif tags.get('landuse') == 'meadow' or tags.get('natural') == 'grassland':
                value = 4
            elif tags.get('man_made') == 'pipeline':
                value = 7
            elif tags.get('man_made') == 'cutline':
                value = 8
            else:
                continue
            refs = [node.get('ref') for node in way.iter('nd')]
            if len(refs) < 2 or any(k not in points for k in refs):
                continue
            coords = [points[k] for k in refs]
            if value in (7, 8):
                # An underground line alone does not remove trees. Require
                # an open strip in the satellite survey before using it.
                geom = LineString(coords).buffer(24 if value == 7 else 4.5)
            elif len(refs) >= 4 and refs[0] == refs[-1]:
                geom = Polygon(coords)
            else:
                continue
            if bounds.intersects(geom):
                shapes.append((geom, value))
    # The measured two-line corridor is wider than a generic 500 kV symbol.
    power = json.loads((WEST / 'power/cut.json').read_text('utf-8-sig'))
    for item in power['lines']:
        if len(item['points']) >= 2:
            shapes.append((LineString(item['points']).buffer(item['half']), 5))
    shapes.extend((Polygon(ring), 6) for ring in power['pads'] if len(ring) >= 3)
    shapes.sort(key=lambda entry: (3, 4, 1, 2, 7, 8, 5, 6).index(entry[1]))
    transform = Affine(STEP, 0, X0 - STEP / 2, 0, STEP, Z0 - STEP / 2)
    return rasterize(shapes, out_shape=SHAPE, transform=transform, dtype='uint8')


def classify_band(section, evidence):
    """Derive observed cover in a horizontal strip with an external halo."""
    def raw(name):
        return read(name)[section]

    def band(name):
        return raw(name).astype('f')

    esa = raw('esa')
    loss = raw('loss')
    h = band('chm')
    top = band('tree')
    fraction = band('fraction') * .01
    w = band('20260330_B04')
    p = band('20250325_B04')
    # 6 July 2024 and 19 September 2026 have negligible cloud over the map.
    # Mask clouds and their edges in June 2026 and August 2025, and avoid
    # interpreting a dark cloud shadow as an evergreen polygon.
    jr = band('20240706_B04')
    jn = band('20240706_B08')
    sr = band('20260919_B04')
    sn = band('20260919_B08')
    sw = band('20260919_B11')
    sg = band('20260919_B03')
    valid_a = ~grow(~np.isin(raw('20250804_SCL'), [4, 5, 6]), 5)
    valid_u = ~grow(~np.isin(raw('20260608_SCL'), [4, 5, 6]), 5)
    an = np.where(valid_a, band('20250804_B08'), jn)
    ar = np.where(valid_a, band('20250804_B04'), jr)
    un = np.where(valid_u, band('20260608_B08') * .919, jn)
    ur = np.where(valid_u, band('20260608_B04'), jr)

    # Preserve the established atlas palette calibration. Summer near-IR
    # and the visibility of March snow through crowns provide complementary
    # evidence for leaf type. These are stand tendencies, not species IDs.
    summer = jn * .37 + an * .37 + un * .26
    red = (ar + jr + ur) / 3
    snow = w * .78 + p * .22
    mix = clip((summer - 1840) * .000286 + np.minimum(snow, 3400) * .00009
               + (sg - 251) * .00065 + (sw - 950) * .00017)
    leaf = .33 * smooth(mix, 5.2) + .39 * smooth(mix, 1.6) + .28 * mix
    mapped = (evidence == 3) & (leaf > .49)
    leaf[mapped] += .16 * (1 - leaf[mapped])
    del mix, summer, un, ur, ar, valid_a, valid_u

    hmean = smooth(h, 2.8)
    height = (top * .56 + h * .28 + hmean * .16) * (.89 + .14 * clip(hmean / 17))
    ndvi = (sn - sr) / (sn + sr + 10)
    snow_local = smooth(w * .67 + p * .33, 1.15)
    canopy = np.interp(snow_local, [150, 650, 1650, 2640, 3750, 4870, 7110],
                       [.99, .99, .95, .79, .52, .26, .15]).astype('f')
    estimate = np.clip(18.1 - 3.2 * leaf - .00226 * snow_local, 3.5, 18.5)
    disturbed = loss > 0
    age_height = np.maximum(2.76, (26 - loss.astype('f')) * .66)
    estimate[disturbed] = np.minimum(estimate[disturbed], age_height[disturbed])

    # The north-centre CHM has small rectangular gaps, and a constant 10 m
    # block occurs near the twin power lines. Use contemporary spectral
    # evidence inside those gaps, retaining genuinely treeless open spaces.
    intact = ((w < 3530) & (p < 3740) & (sr < 385) & (sw < 1570)
              & (ndvi > .53) & (jn > 1320))
    plateau = (smooth((h == 10) & (top == 10), 2.75) > .92)
    recover = components(((fraction < .41) | plateau) & (esa == 10) & intact & (loss <= 19), 8)
    support = clip((smooth(recover, 1.35) - .07) * 1.95)
    height += np.maximum(0, estimate - height) * support
    fraction += np.maximum(0, canopy - fraction) * support * .93
    fraction *= .78 + .22 * canopy
    closed = recover & (fraction > .34)
    del plateau, support, intact, recover

    # Reconcile loss dates with present-day canopy. A disturbance in a
    # former cutting can now have substantial young woodland on its site.
    recent = loss >= 20
    mid = loss >= 14
    late = ((esa == 10) & (sr > 432) & (sw > 1720) & (sw > sn * .89)
            & (sr > red * 1.45) & (w < 4930))
    winter_change = (w - p > 2450) & (w > 3850)
    dry = ((sr > 468) & (sw > 1490) & (sr > sg * .96)) | ((sw > 1930) & (sr > 345))
    bare = ((sr > 640) & (sn - sr < 1510)) | ((sr > 410) & (sr * 1.23 > sg) & (sw > 1350))
    changed = late | winter_change
    active = components(changed & ((smooth(changed, 1.1) > .45) | (recent & bare)), 38)
    recent = components(((smooth(recent, 1.35) > .42) & ((h < 7) | (w > 3570) | dry | bare)) | active, 13)
    mid = (smooth(mid, 1.4) > .43) & ((h < 10.5) | (w > 4490))
    regen = (mid | ((smooth(disturbed, 1.2) > .46) & (hmean < 11))) & ~recent
    likely_open = ((w > 5100) | (p > 5780) | (sn > 2150) | (sr > 490)
                   | (red > 302) | (sw > 1680) | (esa != 10))
    empty = (h < 1.35) & (top < 3.85)
    thin = (h < 4.25) & (top < 6.95)
    open_ground = (empty & likely_open) | (thin & (w > 6550)) | ((w > 7150) & (p > 7170) & (h < 8.3))
    open_ground |= (empty & (smooth(empty, 1.3) > .48)) | ((h < .6) & (esa == 30))
    open_ground = components(open_ground & ~closed, 4)
    # Also pick up clearings newer than the CHM, including those without
    # an assigned loss year. Bright snow in both winters alone is insufficient.
    newcut = components((w > 5610) & ((p > 5000) | (w > p + 1980))
                        & (sr > 340) & (sw > 1360) & (esa == 10), 23)
    open_ground |= newcut
    tall_group = 1 + (leaf > .302).astype('u1') + (leaf > .568) + (leaf > .789)
    code = tall_group.copy()
    code[((hmean < 7.8) & (leaf > .46)) | ((top < 6.2) & (h < 4.4))] = 5
    code[regen] = 6
    code[closed & (loss > 5)] = 6
    q = closed & (fraction > .43) & (loss <= 5)
    code[q] = tall_group[q]
    code[open_ground] = 8
    clear = open_ground & ~(mid | recent | regen)
    meadow = (esa == 30) | (evidence == 4) | (smooth(open_ground, 8.4) > .536)
    code[clear & meadow & (smooth(clear, 16) > .26)] = 9
    code[open_ground & regen] = 18
    code[newcut & disturbed] = 18
    code[recent] = 18
    code[recent & (dry | bare | active | ((loss >= 23) & (hmean < 5.2)))] = 7
    # Reassign vigorous renewal in the oldest recorded clearings.
    young = ((code == 7) & (w < 2600) & (loss < 22) & (sw < 1890)
             & ~((sr > 450) & (sw > 1630)))
    young |= ((loss >= 1) & (loss <= 20) & (w < 3890) & (code == 18) & (sn > 1390))
    code[young] = 6
    height[young] = np.maximum(height[young], estimate[young] * .58)
    fraction[young] = np.maximum(fraction[young], canopy[young] * .53)
    trim = newcut | ((w > 4360) & (sw > 1440) & (loss >= 13)) | recent
    trim &= ~young
    fraction[trim] = np.minimum(fraction[trim], canopy[trim] * .68)
    height[trim] = np.minimum(height[trim], np.clip(9.6 - w[trim] / 810, 1.1, 6.1))
    height[active & ~young] = 0
    height[regen] = np.minimum(height[regen], 11.85)
    code[(height < 3.1) & (code <= 5) & (fraction < .34) & ~disturbed] = 8
    del estimate, canopy, age_height, hmean, clear, mid, dry, bare, winter_change
    del tall_group, newcut, regen, young, trim, thin, empty, likely_open, changed

    # Preserve field margins and narrow copses. Use both mapped parcels
    # and cross-season evidence for fields kept green or already harvested.
    parcel = (evidence == 1) | (esa == 40)
    agricultural = parcel | (smooth(parcel, 2.55) > .27)
    field = components((w > 5410) & (h < 2.8) & agricultural, 16)
    harvest = smooth((ndvi < .612) | (sr > 628) | (sg > 842) | (red > 495), 2.1) > .4
    field &= ~((h > 1.45) & (top > 4.1) & (w < 6450))
    code[field] = 10
    code[field & harvest] = 11
    code[(code == 9) & (sr > 1000) & (red > 930) & (sn < 2350)] = 21
    code[(esa == 60) & (top < 3.8) & ~recent] = 21
    # Separate spectral water, river meadows and the deciduous wet fringe.
    # Final bank shapes and roads are applied by the hydro / scene pipeline.
    water = ((sn < 537) & (jn < 911) & (sw < 628) & (an < 940)) | (esa == 80)
    water |= (raw('20260919_SCL') == 6) & (sw < 330) & (sn < 590)
    water = components(water, 10)
    near = inside(~water)
    marsh = (esa == 90) | (evidence == 2)
    code[(near < 72) & (code == 9)] = 12
    code[((near < 37) | marsh) & (code <= 5)] = 22
    code[((near < 21) | marsh) & (top < 5) & ~water] = 13
    code[(near < 24) & (sr > 715) & (sw > 970) & (red > 540) & ~field] = 16
    code[marsh & (height < 2.1) & (fraction < .19)] = 23
    # Narrow gaps still visible beneath the average canopy must survive the
    # downsampling of the main map; explicit corridors keep their own class.
    local = smooth((code <= 6) | (code == 22), 5.2)
    code[((code == 8) | (code == 9) | (code == 18)) & (local > .51)
         & (h == 0) & (inside(h == 0) < 13)] = 27
    code[evidence == 8] = 27
    code[(evidence == 7) & ((w > 4650) | (fraction < .22)) & ~field] = 14
    code[evidence == 5] = 14
    code[((esa == 50) & (height < 3.1)) | (evidence == 6)] = 29
    code[water] = 20
    active &= code == 7
    return code, height, fraction, leaf, active


def classify():
    code = np.zeros(SHAPE, 'u1')
    height, density, leaf = [np.zeros(SHAPE, 'f') for _ in range(3)]
    active = np.zeros(SHAPE, bool)
    evidence = ground_evidence()
    # The halo exceeds the widest local filter (sigma 16 => radius 64).
    # It also leaves room for connected-component tests across band edges.
    for j in range(0, ROWS, 400):
        k = min(j + 400, ROWS)
        part = slice(max(0, j - 96), min(ROWS, k + 96))
        grids = classify_band(part, evidence[part])
        for buf, values in zip((code, height, density, leaf, active), grids):
            buf[j:k] = values[j-part.start:k-part.start]
        del values, grids
        print('classified', k, '/', ROWS, flush=True)

    loss = read('loss')
    protected = grow(np.isin(code, [10, 11, 14, 20, 29]), 6)
    # Codes 24 and 26 mean a probable regular stand. Rows alone cannot
    # establish a planting date or the species planted there.
    plant = (patterns('rows') & ~protected & (code <= 6) & (loss < 21)
             & ((height > 1.4) | (density > .18)))
    plant = components(plant, 34)
    code[plant] = 26
    code[plant & ((height > 3) | (density > .34))] = 24
    strip = patterns('strips') & ~protected & ~plant & ((code <= 8) | (code == 18) | (code == 27))
    local = smooth(height, 4.2)
    strip &= smooth(np.abs(height - local), 2.2) > .96
    strip = components((smooth(strip, 1.5) > .41) & strip, 52)
    # Follow the observed gaps instead of fabricating rows at a fixed angle.
    relative = height[strip] / (local[strip] + .6)
    density[strip] *= clip(.22 + relative * .83)
    code[strip & (read('chm') <= 1) & (read('tree') < 4) & (code <= 6)] = 27
    del local, protected, relative

    open_ground = np.isin(code, [7, 8, 9, 10, 11, 12, 14, 16, 18, 21, 23, 27, 28, 29])
    height[open_ground] = np.minimum(height[open_ground], 2.62)
    density[open_ground] = np.minimum(density[open_ground], .19)
    height[(code == 24) & (height < 3.1)] = 3.1
    height[(code == 26) & (height < 1.1)] = 1.1
    wood = ((code <= 6) | (code == 22) | (code == 24)) & ~strip
    height[wood] = np.maximum(height[wood], .67 * smooth(height, 1.18)[wood])
    density[wood] = np.maximum(density[wood], .55 * smooth(density, 1.12)[wood])
    bare = (code == 20) | (code == 29) | (code == 14)
    height[bare] = density[bare] = 0
    active &= code == 7
    field = (code == 10) | (code == 11)
    assert code.min() > 0 and np.isfinite(height).all() and np.isfinite(leaf).all()
    return {
        'code': code, 'dens': np.rint(clip(density) * 100).astype('u1'),
        'height': np.rint(np.clip(height * 6, 0, 255)).astype('u1'),
        'leaf': np.rint(clip(leaf) * 255).astype('u1'), 'loss': loss,
        'plant': plant.astype('u1'), 'field': field.astype('u1'),
        'strip': strip.astype('u1'), 'active': active.astype('u1')
    }


def scenes(source_grid=read, width=SCENE_WIDTH, rows=ROWS, cache=None, fill_empty=False):
    """Add four Sentinel views at the 10 m native spectral resolution.

    End the western image at the former atlas' left *edge*. The final 25
    survey centres deliberately overlap the old raster for checking only.
    """
    from PIL import Image

    result = []
    size = (round(width * .6), round(rows * .6))
    for day in ('20180723', '20240706', '20260330', '20260919'):
        winter = day == '20260330'
        stamp = f'{day[6:]}.{day[4:6]}.{day[:4]}'
        # Same stretch as the older east-side forest survey. A March
        # monochrome red-band view emphasizes canopy and snow contrast.
        channels = [('B04', 80, 9100)] if winter else [('B04', 72, 1130), ('B03', 106, 1250), ('B02', 54, 1040)]
        bands = []
        for name, low, high in channels:
            source = source_grid(day + '_' + name)[:, :width]
            assert source.shape == (rows, width)
            values = clip((source.astype('f') - low) / high)
            data = np.rint(values ** (.69 if winter else .78) * 255).astype('u1')
            if fill_empty:
                # Keep unused corners of the L-shaped map cheap to encode.
                # The measured bands never use DN 0 (missing coverage).
                sample = data[::16, ::16]
                data[source == 0] = np.median(sample[sample > 0])
            bands.append(cv2.resize(data, size, interpolation=cv2.INTER_AREA))
            del source, values, data
        rgb = bands[0] if winter else np.stack(bands, axis=2)
        stream = io.BytesIO()
        Image.fromarray(rgb).save(stream, format='JPEG', quality=92, subsampling=0, optimize=True)
        uri = 'data:image/jpeg;base64,' + base64.b64encode(stream.getvalue()).decode('ascii')
        result.append(dict(date=stamp, red=winter, image=uri))
        print('scene', stamp, size, len(stream.getvalue()), flush=True)
    path = ROOT / 'src/west_scenes.json'
    tmp = (cache or OUT.parent) / 'west_scenes.part'
    tmp.write_text(json.dumps(result, separators=(',', ':')), encoding='utf-8')
    tmp.replace(path)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--scenes-only', action='store_true', help='build only the four Sentinel views')
    parser.add_argument('--offline', action='store_true', help='use the already cropped source grids')
    parser.add_argument('--output', type=Path, default=OUT.parent / 'cover.npz')
    args = parser.parse_args()
    OUT.mkdir(parents=True, exist_ok=True)
    if not args.offline:
        acquire()
    scenes()
    if args.scenes_only:
        return
    if not args.offline:
        canopy()
    assert read('chm').shape == SHAPE and read('loss').shape == SHAPE
    row_patterns()
    result = classify()
    assert all(grid.shape == SHAPE and grid.dtype == np.uint8 for grid in result.values())
    temporary = args.output.with_suffix('.part.npz')
    np.savez_compressed(temporary, **result)
    temporary.replace(args.output)
    areas = np.bincount(result['code'].ravel()) * STEP ** 2 * 1.e-6
    print('areas (km², including overlap and border)', {k: round(float(v), 3) for k, v in enumerate(areas) if v})
    print('total bytes', args.output.stat().st_size)


if __name__ == '__main__':
    main()
