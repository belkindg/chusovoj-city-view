"""Реки западнее Чусового. X и Z в метрах карты, Y от отметки 118 м.

WestWater читает те же точки и отметки, что и вода в src/world.js.
apply меняет только предоставленную сетку, без записи в исходную DEM.
В конце файла находится подготовка слоёв из OSM и Copernicus.
"""
from __future__ import annotations

import json
from pathlib import Path

import numpy as np
import shapely as sh
from scipy.spatial import cKDTree
from shapely.geometry import LineString, Polygon, box

ROOT = Path(__file__).resolve().parents[1]
WATER_FILE = ROOT / 'src' / 'west_water.json'
MOUTH = -9628.55
WEST_EDGE = -54469.65  # с перекрытием 3 м на западном стыке
# Обе стороны Калино и мосты через второстепенные реки.
CROSSINGS = [
    (-27172, 2827), (-21959, 3193), (-23188, 1029), (-22616, 1268),
    (-21965, -238), (-17319, 239), (-16820, 2714), (-15837, -1578),
    (-12034, 4696), (-12054, 4637), (-12007, 4777), (-12524, 4090),
    (-13246, 167), (-13275, -2552),
    (-39120, 10632), (-36653, 9856), (-37447, 10278), (-32837, 13674),
    (-30988, 15129), (-34969, 15379), (-33088, 16739), (-32213, 14449),
    (-41963, 14791), (-43465, 14741), (-42799, 15235), (-47394, 15309),
    (-45630, 11667), (-44653, 10370), (-28802, 12268), (-40931, 20522),
    (-40857, 19430), (-40544, 18758), (-40166, 21115), (-35233, 14861),
    (-40308, 11670), (-39887, 11252), (-49106, 14877), (-52430, 15421),
    (-22191, 7136), (-21717, 6520), (-22194, 6442), (-24183, 6664),
    (-15587, 8707), (-14340, 6219), (-45979, -5352), (-49223, 14557),
    (-52495, 3615), (-51894, 3827), (-52023, 3826), (-52521, 4913),
    (-52906, 4287), (-51189, 10706), (-50505, 152), (-52764, 3508),
    (-28764, 16778), (-29725, 16567), (-36272, 9581), (-23966, -9145), (-33734, 19146),
    (-40667, 20961), (-40375, 20984), (-40266, 21050), (-26414, 17031),
    (-50353, 16073), (-40456, 11044), (-49396, 16331), (-45412, 16125), (-45543, 16362), (-43004, 9227),
]
# Тропа вдоль Шушпанки, изгибы Долгого Устья и Куликовки, выход к
# Чусовой. Склон дорожной насыпи подходит вплотную к узкому руслу.
EMBANKMENTS = [
    (-11766, 5452), (-12751, 3514), (-12871, 3419), (-13244, 2549), (-13342, 2455),
    (-17510, 2507), (-31560, -9033), (-29581, -4160), (-29125, 1289),
    (-22820, 4919), (-36173, 9340), (-36022, 9349), (-36368, 9633),
    (-33000, 16862), (-33002, 16916), (-38522, 10817), (-43743, 14311),
    (-41699, 11089), (-43420, 14774), (-43723, 14297), (-38922, 10648),
]


def unpack(rings):
    outer, *holes = [np.asarray(points).reshape(-1, 2) for points in rings]
    return Polygon(outer, holes)


def smooth(t):
    t = np.clip(t, 0., 1.)
    return t * t * (3. - 2. * t)


def shore(rings, profile):
    """Отметки между точками берегов, с сохранением порядка внутренних колец."""
    i = 0
    for ring in rings:
        points = np.asarray(ring).reshape(-1, 2)
        if isinstance(profile, dict):
            h = np.asarray(profile['banks'][i:i + len(points)])
        else:
            h = np.full(len(points), profile, dtype=float)
        i += len(points)
        start = np.column_stack((points, h))
        delta = np.roll(start, -1, axis=0) - start
        count = np.maximum(1, np.ceil(np.hypot(*delta[:, :2].T) / 1.15).astype(int))
        edge = (np.abs(start[:, 0] - MOUTH) < .1) | (np.abs(start[:, 0] - WEST_EDGE) < .1)
        seam = edge & (np.abs(delta[:, 0]) < .001)
        count[seam] = 0
        segment = np.repeat(np.arange(len(start)), count)
        distance = np.arange(len(segment)) - np.repeat(np.cumsum(count) - count, count)
        yield start[segment] + delta[segment] * (distance / count[segment])[:, None]


class WestWater:
    def __init__(self, path=WATER_FILE):
        self.rows = json.loads(Path(path).read_text(encoding='utf-8'))
        self.wet = sh.union_all([unpack(r['rings']) for r in self.rows])
        sh.prepare(self.wet)
        # Короткие продолжения на прежних листах нужны только для рельефа.
        # Шов поперёк реки не должен становиться берегом и поднимать дно.
        areas, samples, types = [], [], []
        for row in self.rows:
            kind = {'main': 0, 'channel': 1, 'brook': 2, 'lake': 3}[row['kind']]
            chunks = [[row['profile'], row['rings']], *row.get('collar', [])]
            for level, rings in chunks:
                areas.append(unpack(rings))
                for chunk in shore(rings, level):
                    samples.append(chunk)
                    types.append(np.full(len(chunk), kind, dtype='u1'))
        # На плоских островах DEM нередко даёт высоту окружающего
        # водохранилища. Сохраняем сушу и в их середине, за зоной берега.
        self._islands = sh.union_all([Polygon(h) for r in self.rows if r['tag'] == 'chus'
                                     for h in unpack(r['rings']).interiors if h.bounds[1] > 6400])
        sh.prepare(self._islands)
        self._footprint = sh.union_all(areas)
        sh.prepare(self._footprint)
        p = np.vstack(samples)
        self._bank = cKDTree(p[:, :2])
        self._height = p[:, 2]
        self._type = np.concatenate(types)

    def level(self, x, z):
        """Уровень в русле и NaN на суше. Принимает числа и массивы."""
        x, z = np.broadcast_arrays(x, z)
        wet = sh.contains_xy(self._footprint, x, z)
        result = np.full(x.shape, np.nan, dtype='f4')
        if np.any(wet):
            result[wet] = self._height[self._bank.query(np.c_[x[wet], z[wet]])[1]]
        return float(result) if result.ndim == 0 else result

    def apply(self, x, z, e, c, step=18):
        """Оформить дно и берег в сетках e и c. Шаг сетки задан в метрах."""
        level = np.full(e.shape, np.nan, dtype='f4')
        # Не строить координатную матрицу сразу на весь лист вдоль леса.
        block = max(1, 180000 // e.shape[1])
        for start in range(0, e.shape[0], block):
            sl = slice(start, start + block)
            self._carve(x[sl], z[sl], e[sl], c[sl], float(step), level[sl])
        return level

    def _carve(self, x, z, e, c, step, level):
        wet = sh.contains_xy(self._footprint, x, z)
        distance, index = self._bank.query(np.c_[x.ravel(), z.ravel()], distance_upper_bound=96.)
        distance = distance.reshape(x.shape)
        index = index.reshape(x.shape)
        far = wet & ~np.isfinite(distance)
        if far.any():
            distance[far], index[far] = self._bank.query(np.c_[x[far], z[far]])
        level[wet] = self._height[index[wet]]
        active = np.isfinite(distance)
        if not np.any(active):
            return
        X, Z, I = x[active], z[active], index[active]
        bank = self._height[I]
        kind = self._type[I]
        large = kind == 0
        small = kind == 2
        d = np.where(wet[active], -distance[active], distance[active])
        ground = e[active]
        # На 18-метровом листе ближайшие вершины могут оказаться по обе
        # стороны узкой речки. Оставляем запас для интерполяции треугольников.
        room = np.maximum(.37, step * np.choose(kind, [.31, .63, .85, .38]))
        influence = np.choose(kind, [90., 38., 29., 28.])
        reach = np.maximum(d - room, 0.)
        weight = 1 - smooth(reach / influence)
        # Старое русло получает поправку только на первых 75 метрах.
        # Старица у Мартелово помещается целиком на прежнем листе.
        blend = np.where((Z < -1420) & (Z > -3550), 1., 1 - smooth((X - MOUTH) / 75))
        weight *= blend
        rise = np.minimum(np.where(large, 4.2, 2.3), .06 + reach * np.where(large, .145, .21))
        dry = bank + rise
        dry += np.maximum(0, ground - dry) * smooth(reach / np.where(large, 28., np.where(small, max(20., 1.7 * step), 20.)))
        depth = np.minimum(np.choose(kind, [2.85, 1.2, .94, 1.68]),
                           .12 + (room - d) * np.where(small, .19, .27))
        target = np.where(d < room, bank - depth, dry)
        e[active] = ground + weight * (target - ground)
        # Дно на водохранилище в исходном DEM местами ниже уровня
        # подпора на четыре метра. При исчезающем влиянии берега эта
        # поправка не должна утопить центр невысокого острова.
        island = sh.contains_xy(self._islands, x, z) & ~wet
        if island.any():
            e[island] = np.maximum(e[island], -9.6 + np.clip((distance[island] - step * .31) * .041, -.06, 1.74))
        # Песчаный берег сменяется травяным по краям стариц и в притоках.
        grit = np.sin(.123 * X - .054 * Z) * 4.7 + np.sin(.25 * Z + .38 * X) * 3.1
        tint = np.array([[169, 157, 124], [145, 139, 103], [128, 130, 88], [128, 132, 94]])[kind]
        tint = tint + grit[:, None]
        texture = weight * (1. - smooth(d / np.where(large, 7., 3.8)))
        colour = c[active]
        c[active] = np.clip(colour + (tint - colour) * texture[:, None], 0., 255.)

    def tiles(self, x0, z0, nx, nz, N=6, budget=3_050_000):
        """Ключ (i,j) блока N×N на листе 18 м. Значение 3 означает 6 м, 6 — 3 м."""
        unit = N * 18
        limits = np.array([nx - 1, nz - 1])
        posts = cKDTree(CROSSINGS)
        banks = cKDTree(EMBANKMENTS)
        candidates = {}
        for row in self.rows:
            priority = {'main': 63, 'channel': 66, 'lake': 70, 'brook': 32}[row['kind']]
            if row['tag'] == 'lysva':
                priority = 82
            xy = sh.get_coordinates(sh.segmentize(unpack(row['rings']).boundary, 14.))
            near = (posts.query(xy)[0] < 106.) | (banks.query(xy)[0] < 27.)
            weights = np.where(near, 105, priority)
            for shift in [(-10, -10), (-10, 10), (10, -10), (10, 10)]:
                ij = np.floor((xy + shift - [x0, z0]) / unit).astype(int)
                good = ((ij >= 0) & (ij * N < limits)).all(axis=1)
                for key, score in zip(map(tuple, ij[good].tolist()), weights[good]):
                    if candidates.get(key, 0) < score:
                        candidates[key] = score
        # В первую очередь мелкая сетка под переправами и вдоль обжитой поймы.
        tiles = {}
        for key, score in sorted(candidates.items(), key=lambda pair: (-pair[1], -pair[0][0], pair[0][1])):
            rate = 6 if score >= 82 else 3
            cost = (rate * N + 1) ** 2
            if cost <= budget:
                tiles[key] = rate
                budget -= cost
        return tiles


# Подготовка геометрии. У старого листа местами два независимых стыка
# одного русла, в частности у петли Лысьвы и острова на Чусовой.
SOUTH = [(-43300, 6378), (-42150, 7650), (-41250, 9250), (-38800, 9400),
         (-38550, 9590), (-37780, 9590), (-37400, 8570), (-35000, 7170), (-33700, 6378)]
LIMIT = box(-49720, -11280, MOUTH, 6588).union(Polygon(SOUTH).buffer(210))


def parts(area):
    return [g for g in sh.get_parts(area) if g.geom_type == 'Polygon' and g.area > 2]


def packed(poly):
    return [np.round(np.asarray(line.coords[:-1]), 2).ravel().tolist()
            for line in (poly.exterior, *poly.interiors)]


def samples(line, interval):
    s = np.linspace(0, line.length, int(np.ceil(line.length / interval)) + 1)
    return sh.get_coordinates(sh.line_interpolate_point(line, s)), s


def match(path, values):
    """Проекция на ось реки в метрах по течению с интерполяцией вдоль звена."""
    start = path[:-1]
    delta = np.diff(path, axis=0)
    lengths = np.maximum(1e-8, (delta * delta).sum(axis=1))
    tree = cKDTree(path)

    def value(points):
        k = tree.query(points)[1]
        a, b = np.maximum(k - 1, 0), np.minimum(k, len(start) - 1)
        da = (points - start[a]) * delta[a]
        ta = np.clip(da.sum(axis=1) / lengths[a], 0, 1)
        tb = np.clip(((points - start[b]) * delta[b]).sum(axis=1) / lengths[b], 0, 1)
        pick = ((points - start[a] - delta[a] * ta[:, None]) ** 2).sum(axis=1) < (
            (points - start[b] - delta[b] * tb[:, None]) ** 2).sum(axis=1)
        j, t = np.where(pick, a, b), np.where(pick, ta, tb)
        return values[j] + (values[j + 1] - values[j]) * t

    return value


def geometry(poly, level, step):
    # Местные треугольники сохраняют отметки в поворотах и протоках.
    # В противном случае длинная диагональ пересекает соседнее колено.
    rings = packed(sh.segmentize(poly, step))
    outline = unpack(rings)
    if not outline.is_valid:
        outline = sh.set_precision(poly, .01)
        rings = packed(outline)
    if not callable(level):
        return round(float(level), 3), rings
    pts = np.vstack([np.asarray(r).reshape(-1, 2) for r in rings])
    y = np.round(level(pts), 3)
    tris = sh.get_coordinates(sh.constrained_delaunay_triangles(outline)).reshape(-1, 4, 2)[:, :3]
    distances, ids = cKDTree(pts).query(tris)
    assert distances.max() < .003 and np.isfinite(y).all()
    a, b, c = tris.transpose(1, 0, 2)
    clockwise = (b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) > (c[:, 0] - a[:, 0]) * (b[:, 1] - a[:, 1])
    ids[clockwise] = ids[clockwise, ::-1]
    return {'banks': y.tolist(), 'faces': ids.ravel().tolist()}, rings


def soften(poly, interval=19, weight=.16):
    """Скруглить ломаные с сохранением островов и общей оси."""
    def loop(line):
        xy = np.asarray(sh.segmentize(line, interval).coords[:-1])
        for _ in range(2):
            xy += weight * (np.roll(xy, 1, axis=0) + np.roll(xy, -1, axis=0) - 2 * xy)
        return xy
    return Polygon(loop(poly.exterior), [loop(r) for r in poly.interiors]).buffer(0)


def read_osm(files):
    import xml.etree.ElementTree as ET
    from shapely.ops import polygonize
    nodes, ways, features, members = {}, {}, {}, {}
    for path in files:
        root = ET.parse(path)
        for el in root.findall('node'):
            nodes[int(el.get('id'))] = ((float(el.get('lon')) - 57.808) * 58666,
                                        (58.29225 - float(el.get('lat'))) * 111387)
        for el in root.findall('way'):
            k = int(el.get('id'))
            features[k] = {t.get('k'): t.get('v') for t in el.findall('tag')}
            ways[k] = [int(v.get('ref')) for v in el.findall('nd')]
        for el in root.findall('relation'):
            members[int(el.get('id'))] = [(int(v.get('ref')), v.get('role')) for v in el.findall('member')
                                          if v.get('type') == 'way']
    axes = {k: LineString([nodes[i] for i in seq]) for k, seq in ways.items() if len(seq) > 1}
    areas = {k: Polygon(axes[k].coords).buffer(0) for k, t in features.items()
             if t.get('natural') == 'water' and axes[k].is_closed}

    def region(idx, role):
        return sh.union_all(list(polygonize([axes[k] for k, r in members[idx] if r == role])))

    for i in (3859620, 6476591, 1361896, 356967, 13950249, 1484367):
        areas[i] = region(i, 'outer').difference(region(i, 'inner'))
    return axes, features, areas


def relief(directory):
    from PIL import Image
    from scipy.ndimage import map_coordinates
    tiles = []
    for f in (directory / 'data/relief-E056.tif', directory.parent / 'relief.tif'):
        with Image.open(f) as dem:
            if not tiles:
                dlon, dlat = dem.tag_v2[33550][:2]
                west, north = dem.tag_v2[33922][3:5]
            tiles.append(np.asarray(dem))
    raster = np.hstack(tiles)

    def height(xy):
        x, z = xy.T
        u = (57.808 + x / 58666 - west) / dlon - .5
        v = (north - 58.29225 + z / 111387) / dlat - .5
        return map_coordinates(raster, [v, u], mode='nearest', order=1) - 118
    return height


class Survey:
    def __init__(self, directory):
        self.path = directory
        self.lines, self.tags, self.areas = read_osm(directory / 'data' / f for f in ('overpass.osm', 'south.osm', 'sw.osm', 'link.osm'))
        border = json.loads((directory / 'review/south/border.json').read_text('utf-8-sig'))
        older = Polygon([(-49510, -11070), (19390, -11070), (19390, 6378),
                         *SOUTH[::-1], (-49510, 6378)])
        self.south = Polygon(border).difference(older).buffer(210.)
        self.limit = LIMIT.union(self.south)
        self.elev = relief(directory)
        self.rows, self.bases, self.masks = [], {}, {}
        self.axes = {}

    def add(self, tag, kind, shape, profile, name=None, step=20., collar=None):
        polygons = []
        for p in parts(sh.set_precision(shape.buffer(0), .01)):
            level, rings = geometry(p, profile, step)
            item = dict(tag=tag, kind=kind, rings=rings, profile=level, name=name)
            if collar is not None and p.bounds[2] > MOUTH - .2:
                joins = parts(sh.set_precision(collar, .01))
                item['collar'] = [geometry(p, profile, 10.) for p in joins]
            self.rows.append(item)
            polygons.append(unpack(rings))
        self.masks[tag] = sh.union_all(polygons)
        self.bases[tag] = profile

    def waterline(self, line, target):
        from scipy.interpolate import PchipInterpolator
        xy, s = samples(line, 2.)
        abscissa, y = np.asarray(target).T
        if np.any(np.diff(y) > 1e-5):
            raise ValueError(f'Обратный уклон {target}')
        return match(xy, PchipInterpolator(abscissa, y)(np.clip(s, abscissa[0], abscissa[-1])))

    def chain(self, ids):
        points = []
        for k in ids:
            part = self.lines[k]
            if points:
                assert points[-1] == part.coords[0], (ids, k)
            points.extend(part.coords[1:] if points else part.coords)
        return LineString(points)

    def major(self):
        # Отметка +0.4 у стыка задана предыдущей моделью. Открытая вода
        # ниже Калино в Copernicus имеет отметки около 110 м (местные −8).
        # Рукава у Кучино сходятся с общей отметкой ниже крупного острова.
        main = self.chain([90452186, 90507748])
        side = self.lines[24925889]
        start = main.project(sh.Point(MOUTH, -1063.24))
        split = main.project(sh.Point(side.coords[0])) - start
        meet = self.lines[90452186].length - start
        ax, s = samples(main, 5.)
        bx, b = samples(side, 5.)
        xyz = np.vstack((ax, bx))
        distance = np.r_[s - start, split + (meet - split) * b / b[-1]]
        from scipy.interpolate import PchipInterpolator
        grad = PchipInterpolator([0, 250, 2400, 4850, 7900, 9300, 12800, 17700, meet, meet+2100],
                                  [.4, .4, -1.64, -4.52, -7.4, -7.94, -8.39, -8.91, -9.38, -9.6])
        heights = grad(np.clip(distance, 0, meet + 2100))
        kd = cKDTree(xyz)

        def chus(xz):
            y = heights[kd.query(xz)[1]]
            return .4 + (y - .4) * smooth((MOUTH - xz[:, 0]) / 142.)

        area = sh.union_all([self.areas[k] for k in
                             (3859620, 6476591, 1361896, 1484367, 104561622, 104562294)])
        full = sh.union_all([soften(p) for p in parts(area)])
        reach = self.limit.union(box(WEST_EDGE, 13200, -52700, 16450))
        full = self.shoreline(full, area).intersection(reach)
        full = self.reservoir(full)
        # Узкие трапы и грунтовые причалы фиксируют кромку точно.
        docks = sh.union_all([sh.Point(x, z).buffer(38.) for x, z in [
            (-40308, 11670), (-39887, 11252), (-49106, 14877)]])
        full = full.difference(docks).union(area.intersection(docks))
        # Вертикальные обрезы обоих старых полотен сохраняем до сантиметра.
        seam = box(MOUTH - 67, -1700, MOUTH + 170, -680)
        full = full.difference(seam).union(area.intersection(seam))
        self.add('chus', 'main', full.intersection(reach), chus, 'Чусовая', 28.,
                 area.intersection(box(MOUTH, -1700, MOUTH + 140, -680)))
        # В подпоре ось OSM попадает на три острова. Ход по воде
        # огибает их, сохраняя исходный километраж выше по течению.
        fairway = [(43170, 43610, [(-30966, 13068), (-31060, 13102), (-31160, 13074)]),
                   (52960, 53400, [(-37371, 16030), (-37376, 16136)]),
                   (62030, 62765, [(-41347, 9034), (-41490, 8938), (-41672, 8915), (-41820, 9003)])]
        self.axes['chus'] = [refine(main, self.elev, 'chus', fairway)[0], side]

        # Усьва. Уровень старшего листа определяется двумя приращениями.
        line = self.lines[90493795]
        base = line.project(sh.Point(-9628.64, -9141.745))
        waterline = self.waterline(line, [(base - 5650, 13.78), (base - 3850, 11.27),
                                          (base - 1950, 9.83), (base - 890, 9.17), (base, 8.74)])

        def usva(pts):
            x, z = pts.T
            y = .4 + .00104 * (-5280 - x) + .00084 * (-4590 - z)
            return y + (waterline(pts) - y) * smooth((-9628.64 - x) / 135.)

        old = self.areas[356967]
        reach = old.intersection(box(-13500, -11280, -9628.64, -8500))
        self.add('usva', 'main', self.usva_bank(reach), usva,
                 'Усьва', 23., old.intersection(box(-9628.64, -9900, -9489, -8500)))
        self.axes['usva'] = [line]
        self.lysva()

    def lysva(self):
        # Воссоединение двух половин старой петли. Та же волна ширины
        # и те же километровые отметки, что использованы в forest_land.
        line = self.lines[90452086].reverse()
        xy, s = samples(line, 2.)
        tree = cKDTree(xy)
        outline = sh.segmentize(line.simplify(.9494).buffer(10.1, quad_segs=4), 8.)

        def shape(pts):
            x, z = pts.T
            w = (.41*np.sin(.019*x+.021*z) + .22*np.sin(.053*x-.071*z)
                 + .08*np.sin(.173*x+.149*z) + .29*np.cos(.014*x-.012*z))
            return pts + (pts - xy[tree.query(pts)[1]]) * (.245 * w)[:, None]

        def lys(pts):
            d = s[tree.query(pts)[1]]
            return np.interp(d, [0, 1900, 4800, 6800, 9000], [.4, .43, 1., 1.36, 2.65]) + .01

        q = sh.transform(outline, shape).buffer(0)
        self.add('lysva', 'channel', q.intersection(LIMIT), lys, 'Лысьва', 9.,
                 q.intersection(box(MOUTH, 900, MOUTH + 141, 1800)))
        self.axes['lysva'] = [line]

    def usva_bank(self, reach):
        # На внешнем берегу Усьвы два прямых отрезка OSM по километру
        # заходят на кручу. Находим подножие по низким мокрым ячейкам.
        from scipy.ndimage import gaussian_filter1d
        window = np.s_[:400, 6200:]
        esa = np.load(self.path / 'cover/grids/esa.npy', mmap_mode='r')[window]
        iz, ix = np.nonzero(esa == 80)
        water = np.c_[-49714.65 + (ix + 6200) * 6, -11140.10075 + iz * 6]
        water = water[self.elev(water) < 16.]
        bank = np.asarray(sh.segmentize(reach.exterior, 12.).coords[:-1])
        dist, i = cKDTree(water).query(bank)
        weight = smooth((self.elev(bank) - 13.) / 8.) * smooth((92. - dist) / 34.)
        change = gaussian_filter1d((water[i] - bank) * weight[:, None], 1.26, axis=0, mode='wrap')
        # Берег сдвигается не более чем на половину расстояния до оси.
        axis = self.lines[90493795].intersection(box(-12500, -11350, -9480, -8800))
        width = sh.distance(sh.points(bank), axis)
        change *= np.minimum(1., width / (2. * np.maximum(.001, np.hypot(*change.T))))[:, None]
        end = smooth((-9628.64 - bank[:, 0]) / 63.) * smooth((bank[:, 1] + 11280) / 46.)
        return Polygon(bank + change * end[:, None], reach.interiors).buffer(0).simplify(.32)

    def shoreline(self, full, original):
        """Смещённые бровки в разветвлении Чусовой ниже Кучино.

        Проверка открытой воды по Sentinel-2 от 19.09.2026 и повторному
        летнему наблюдению. Сохраняем острова OSM и небольшие протоки.
        """
        import cv2
        directory = self.path / 'cover' / 'grids'
        u, v = 4300, 1600
        window = np.s_[v:2985, u:6670]

        def band(name):
            return np.load(directory / (name + '.npy'), mmap_mode='r')[window]

        green, nir, swir, scl = (band('20260919_' + code) for code in ('B03', 'B08', 'B11', 'SCL'))
        repeat = (band('20250804_B08') < 500) | (band('20240706_B08') < 500) | (band('esa') == 80)
        wet = ((nir < green * 1.25) & (swir < green * 1.24) & (nir < 600) & (swir < 560)
               | ((scl == 6) & (swir < 530) & (nir < 670) & (nir < green * 2.1))) & repeat
        contours, _ = cv2.findContours(wet.astype('u1'), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        ox, oz = -49714.65 + u * 6, -11140.10075 + v * 6
        open_water = sh.union_all([Polygon(c[:, 0] * 6. + [ox, oz]).buffer(0)
                                   for c in contours if cv2.contourArea(c) > 3200])
        area = box(-24000, -1450, -9740, 6650)
        islands = sh.union_all([Polygon(loop) for p in parts(original) for loop in p.interiors])
        # Большая пойменная петля включает и сухой луг в середине.
        expanded = open_water.intersection(area).difference(islands)
        fill = [soften(p.simplify(4.), 14., .2) for p in parts(expanded)
                if p.area > 1100 and p.intersects(full)]
        revised = full.union(sh.union_all(fill))
        # Короткие щели между векторным берегом и пикселем снимка закрываем.
        # Настоящие острова вычитаем последними, включая узкие косы.
        shore = sh.union_all([Polygon(p.exterior, [hole for hole in p.interiors
                              if Polygon(hole).area > 400]) for p in parts(revised)])
        return shore.difference(islands)

    def lakes(self):
        # Уровни замкнутых плёсов сняты по низкой части берега Copernicus.
        # Проточные пруды в долинах Брусуна и Боярки входят в их продольный профиль.
        ponds = {k: v for k, v in self.areas.items() if k not in (3859620, 6476591, 1361896,
                 1484367, 356967, 13950249, 711816958, 711717578) and (v.intersects(LIMIT) or k == 53015386)}
        # У Мартелово остался узкий открытый рукав. У Мичурино часть
        # старого русла отмечена как болото, на летних снимках виден плёс.
        ponds[53015386] = Polygon([
            (-9363, -2936), (-9341, -2974), (-9308, -3013), (-9267, -3063), (-9226, -3096),
            (-9184, -3141), (-9125, -3171), (-9079, -3196), (-9055, -3202), (-9046, -3188),
            (-9051, -3165), (-9102, -3138), (-9154, -3113), (-9200, -3085), (-9243, -3043),
            (-9297, -2997), (-9330, -2959)])
        ponds[53015389] = Polygon(self.lines[53015389].coords).buffer(0).buffer(-6)
        # Старица на южной кромке поймы. Её восточный конец уже есть в OSM.
        oxbow = Polygon([
            (-21292, 5817), (-21330, 5954), (-21309, 6122), (-21219, 6282), (-21041, 6401),
            (-20901, 6420), (-20746, 6390), (-20610, 6318), (-20511, 6228), (-20445, 6110),
            (-20427, 5992), (-20461, 5945), (-20520, 6030), (-20570, 6172), (-20665, 6248),
            (-20766, 6307), (-20869, 6320), (-20952, 6309), (-21049, 6272), (-21136, 6182),
            (-21218, 6071), (-21245, 5963), (-21237, 5875)])
        ponds[104562128] = ponds[104562128].union(oxbow).buffer(0)
        # Два открытых зеркала в выемке южнее русла. Поперечная перемычка сохранена.
        ponds['cut-a'] = Polygon([(-13856, 1124), (-13852, 1118), (-13840, 1116), (-13826, 1121),
                                    (-13815, 1126), (-13800, 1128), (-13781, 1133), (-13756, 1140),
                                    (-13734, 1146), (-13717, 1151), (-13699, 1160), (-13682, 1160),
                                    (-13667, 1167), (-13650, 1171), (-13640, 1171), (-13634, 1165),
                                    (-13638, 1177), (-13645, 1182), (-13658, 1184), (-13664, 1192),
                                    (-13664, 1205), (-13654, 1202), (-13643, 1200), (-13633, 1202),
                                    (-13631, 1196), (-13617, 1194), (-13605, 1186), (-13597, 1178),
                                    (-13593, 1175), (-13590, 1181), (-13590, 1195), (-13586, 1199),
                                    (-13581, 1200), (-13580, 1210), (-13589, 1215), (-13591, 1219),
                                    (-13588, 1224), (-13584, 1227), (-13587, 1240), (-13590, 1246),
                                    (-13599, 1245), (-13619, 1241), (-13633, 1236), (-13644, 1236),
                                    (-13658, 1240), (-13669, 1240), (-13693, 1234), (-13716, 1226),
                                    (-13733, 1216), (-13752, 1209), (-13768, 1202), (-13801, 1195),
                                    (-13806, 1199), (-13804, 1210), (-13810, 1214), (-13820, 1213),
                                    (-13834, 1205), (-13851, 1195), (-13853, 1185), (-13856, 1175),
                                    (-13852, 1162), (-13856, 1139)])
        ponds['cut-b'] = Polygon([(-13826, 1039), (-13823, 1033), (-13817, 1033), (-13797, 1036),
                                    (-13773, 1042), (-13756, 1045), (-13750, 1048), (-13742, 1054),
                                    (-13746, 1063), (-13746, 1071), (-13742, 1076), (-13731, 1081),
                                    (-13719, 1088), (-13719, 1098), (-13728, 1099), (-13748, 1098),
                                    (-13763, 1089), (-13779, 1086), (-13788, 1079), (-13794, 1069),
                                    (-13804, 1066), (-13822, 1065), (-13826, 1062), (-13827, 1048)])
        # В северном отстойнике у Калино почти вся восточная часть заросла.
        ponds[53826910] = ponds[53826910].intersection(Polygon([
            (-11949, 2509), (-11884, 2509), (-11847, 2543), (-11805, 2542), (-11792, 2585),
            (-11720, 2604), (-11680, 2643), (-11759, 2633), (-11817, 2636), (-11961, 2591)]))
        levels = {53015386: -1.63, 53015389: -4.58, 290466243: .43, 104562128: -7.84,
                  'cut-a': -2.61, 'cut-b': -2.61, 52189540: .13, 53826910: 1.19,
                  52189539: 7.83, 373857268: 7.36, 373857264: 9.28, 373857257: 9.34,
                  711611583: 24.13, 711611584: 24.13}
        for k, pond in ponds.items():
            shape = sh.union_all([soften(p, 10.) for p in parts(pond)])
            border = sh.get_coordinates(sh.segmentize(shape.boundary, 11.))
            height = levels.get(k, np.percentile(self.elev(border), 15) - .32)
            name = self.tags.get(k, {}).get('name')
            self.add(f'lake-{k}', 'lake', shape, height, name, 30.)

    def channel(self, name, ids, width, sink=None, knots=(), ref=None, pond=None, tag=None,
                edits=(), source=None):
        from scipy.ndimage import gaussian_filter1d, percentile_filter
        from scipy.interpolate import PchipInterpolator

        tag = tag or str(ids[0])
        axis = self.chain(ids)
        if ids[0] in VALLEYS:
            axis = valley(axis, self.elev, ids[0])
        offset = sum(self.lines[i].length for i in ids[:ids.index(ref)]) if ref else 0.
        if edits:
            axis, revised, survey = refine(axis, self.elev, ids[0],
                                           [(s + offset, e + offset, q) for s, e, q in edits])
        xy, stations = samples(axis, 1.6)
        distance = (np.interp(stations, revised, survey) if edits else stations) - offset
        outlet = self.bases[sink](xy[-1:])[0] if sink else None
        if knots:
            kv = list(knots)
            if outlet is not None:
                kv.append((distance[-1], outlet))
            s, v = np.asarray(kv).T
            if np.any(np.diff(v) > 1e-5):
                raise ValueError((tag, kv))
            y = PchipInterpolator(s, v)(np.clip(distance, s[0], s[-1]))
        else:
            # В лесах поверхность DEM включает кроны. Низкий квантиль по
            # долине сглаживаем вдоль потока, исключая обратные уклоны.
            raw = percentile_filter(self.elev(xy), percentile=16., size=271, mode='nearest')
            y = gaussian_filter1d(raw, 56, mode='nearest') - 1.25
            y = np.minimum.accumulate(y)
            if outlet is not None:
                weight = smooth((stations[-1] - stations) / min(880., stations[-1] * .35))
                y = outlet + np.maximum(0, y - outlet) * weight
            y = gaussian_filter1d(y, 28, mode='nearest')
        if tag == 'kulikovka':
            # Продолжить верхний участок до изголовья у лесного проезда.
            # Нижние опорные отметки под дорогой у Калино остаются прежними.
            high = distance < -1200.
            y[high] = PchipInterpolator([-2200., -1700., -1200., 0.],
                                        [32.04, 30.82, 29.1, 24.52])(distance[high])
        if tag == 'usolka':
            # Исходная кривая до Брагино не меняется. От устья вверх
            # подпор здесь доходит до короткого моста у Красной Горки.
            mark = 34200.
            grade = PchipInterpolator([mark, 35000, 35770, 36350, 36759, 37500, 38200, distance[-1]],
                                      [np.interp(mark, distance, y), -7.95, -8.59, -9.03,
                                       -9.35, -9.51, -9.6, -9.6])
            tail = distance > mark
            y[tail] = grade(distance[tail])
            sink = 'chus'
        profile = match(xy, y)
        if isinstance(width, list):
            s, v = np.asarray(width).T
            nominal = np.interp(distance, s, v)
        else:
            nominal = np.full(len(distance), width)
        # Плавное сужение к изголовью. В населённых пунктах ширина привязана
        # к видимому просвету мостов, на малых лесных притоках оценочная.
        support, centre = xy, axis
        if tag == 'usolka':
            # Изменение длины в низовьях не влияет на дискретизацию
            # ширины и берега у домов на старой части Усолки.
            centre = self.chain(ids)
            support, old_s = samples(centre, 1.6)
            nominal = np.interp(old_s - offset, s, v)
        tree = cKDTree(support)

        def widen(pts):
            k = tree.query(pts)[1]
            return support[k] + (pts - support[k]) * (nominal[k] / nominal.max())[:, None]

        radius = nominal.max() * .5
        corridor = centre.simplify(.12).buffer(radius, quad_segs=4)
        if tag in ('komariha', '740111131', '82714054', '83357318', '83357319',
                    '317166549', '82711249', '311766580', 'vereino', 'kulikovka-head'):
            corridor = tapered(axis, stations, nominal)
        elif np.ptp(nominal) > .05:
            corridor = sh.transform(sh.segmentize(corridor, 13.), widen).buffer(0)
        if tag == 'usolka':
            from shapely.ops import substring
            join = offset + 34200.
            reach = substring(axis, join, axis.length)
            marks = np.array([34200, 35100, 35650, 36350, 36620, 36759,
                              36920, 37400, 37800, 38200, 38700, 39020]) - 34200
            widths = [9.73, 12.14, 14.52, 17.44, 19.7, 19.35, 22.25, 17.52,
                      18.25, 19.74, 22.14, 23.25]
            corridor = corridor.difference(substring(centre, join + 180., centre.length).buffer(8.))
            corridor = corridor.union(tapered(reach, marks, widths))
        if tag == '82711249':
            corridor = corridor.union(soften(Polygon([(-38839, 10694), (-38709, 10685), (-38689, 10658),
                                                        (-38668, 10598), (-38649, 10599), (-38639, 10638),
                                                        (-38606, 10617), (-38580, 10613), (-38561, 10631),
                                                        (-38557, 10650), (-38539, 10658), (-38573, 10651),
                                                        (-38588, 10629), (-38611, 10643), (-38628, 10660),
                                                        (-38610, 10677), (-38583, 10677), (-38568, 10692),
                                                        (-38598, 10694), (-38629, 10688), (-38644, 10670),
                                                        (-38651, 10633), (-38663, 10613), (-38672, 10637),
                                                        (-38683, 10668), (-38698, 10695), (-38777, 10690)]), 8., .12))
        if tag == '82714054':
            # У прудов в Ключах ручей проходит под насыпью подъезда к
            # дороге 317166994. Профиль задан непрерывно, зеркало скрыто в трубе.
            access = LineString([(-32999.1, 16955.7), (-32988.8, 16943.8), (-32981.2, 16936.4)])
            corridor = corridor.difference(access.buffer(5.1))
        if tag == '311766580':
            # Небольшой пруд выше земляной плотины на лесной дороге.
            # Дальше к истоку тот же ручей проходит через пруд 711355891.
            pool = Polygon([(-40657.3, 20960.8), (-40654.2, 20959.2), (-40649.5, 20957.3), (-40641.9, 20956.7),
                            (-40637.8, 20957.6), (-40636.9, 20962.0), (-40637.2, 20969.3), (-40638.8, 20973.4),
                            (-40636.6, 20978.4), (-40632.2, 20984.4), (-40627.4, 20990.4), (-40626.2, 20997.7),
                            (-40627.4, 21007.8), (-40630.9, 21017.0), (-40634.7, 21017.6), (-40638.1, 21009.1),
                            (-40641.0, 21002.4), (-40644.1, 20998.3), (-40646.9, 20987.6), (-40646.9, 20976.9),
                            (-40649.8, 20974.0), (-40650.1, 20988.2), (-40652.9, 20991.7), (-40655.8, 20990.7),
                            (-40657.6, 20984.4), (-40658.6, 20973.4), (-40658.6, 20966.1)])
            corridor = corridor.union(soften(pool, 4., .12))
            corridor = corridor.union(soften(Polygon([(-40944, 20537), (-40941, 20534), (-40911, 20520),
                                                        (-40906, 20533), (-40902, 20546), (-40896, 20562),
                                                        (-40897, 20592), (-40894, 20606), (-40896, 20622),
                                                        (-40900, 20637), (-40899, 20656), (-40894, 20673),
                                                        (-40892, 20689), (-40891, 20701), (-40898, 20707),
                                                        (-40903, 20704), (-40903, 20687), (-40911, 20680),
                                                        (-40920, 20656), (-40920, 20640), (-40926, 20613),
                                                        (-40928, 20581), (-40933, 20562), (-40944, 20548)]), 6., .11))
        if pond is not None:
            corridor = corridor.union(self.areas[pond])
        if ref == 121042576:
            # Между ж/д мостом и автомобильным сохраняется островок.
            island = Polygon(self.areas[13950249].interiors[0])
            corridor = corridor.difference(island)
        if tag == 'stepkovka':
            corridor = corridor.union(Polygon([
                (-17103, -350), (-17059, -495), (-16901, -632), (-16823, -675), (-16787, -652),
                (-16703, -712), (-16634, -742), (-16570, -749), (-16682, -668), (-16715, -624),
                (-16769, -603), (-16868, -508), (-16941, -462), (-17036, -402), (-17074, -351)]))
            corridor = corridor.union(Polygon([
                (-17226, -269), (-17173, -260), (-17199, -98), (-17253, -59), (-17254, -135)]))
        clip = self.limit if axis.intersects(self.south) else LIMIT
        corridor = corridor.intersection(clip).simplify(.16).buffer(0)
        if source:
            corridor = corridor.difference(self.masks[source])
        if sink:
            parent = self.masks[sink]
            corridor = corridor.difference(parent)
            edge = cKDTree(sh.get_coordinates(sh.segmentize(parent.boundary, 1.5)))
            parent_level = self.bases[sink]

            def grade(pts):
                dist = edge.query(pts, distance_upper_bound=42.)[0]
                h = profile(pts)
                near = dist < 42
                if tag == '1586543467':
                    # Верх старицы проходит рядом с основным руслом,
                    # но связан с ним только в протоке на другом конце.
                    near &= np.hypot(*(pts - xy[-1]).T) < 185.
                if near.any():
                    t = smooth((dist[near] - 1) / 41)
                    h[near] = t * h[near] + (1. - t) * parent_level(pts[near])
                return h
        else:
            grade = profile
        self.add(tag, 'channel' if radius >= 2.1 else 'brook', corridor, grade, name, 17.)
        self.axes[tag] = [axis]

    def network(self):
        self.major()
        self.lakes()
        self.southern_lakes()
        # Километраж от начального узла указанной линии OSM. Уровни
        # привязаны к старому стыку, нижней огибающей DEM и плёсам прудов.
        self.channel('Долгое Устье', [121042573, 121042572, 121042576],
                     [(-2200, 4.4), (1300, 4.48), (1500, 4.65), (2700, 5.7), (9700, 8.3)], 'chus',
                     [(-3400, 15.5), (-410, 9.36), (5, 8.65), (1276, 6.08), (1391, 5.75),
                      (1472, 5.55), (2716, 3.23), (4250, 1.77), (6180, -.54), (8050, -3.43)],
                     ref=121042576, pond=13950249, tag='dolgoe')
        self.channel('Брусун', [121042562], [(0, 2.7), (11880, 5.1), (18800, 5.45), (23780, 5.9)], 'chus',
                     [(4600, 30.32), (7100, 23.71), (9540, 14.3), (11647, 8.27), (12230, 7.68),
                      (13426, 7.68), (13516, 5.55), (15100, 5.23), (17610, 3.81), (18671, 1.17),
                      (20950, -1.34), (23739, -3.86)], pond=711816958, tag='brusun')
        self.channel('Боярка', [54378311], [(0, 2.72), (7400, 5.2), (11200, 6.07), (16000, 6.5)], 'chus',
                     [(0, 52.6), (1830, 29.14), (3850, 21.08), (5980, 15.43), (7645, 8.04),
                      (8360, 8.04), (8430, 6.78), (8807, 5.61), (11399, 1.31), (12708, -2.67),
                      (14980, -5.95), (16300, -6.89), (17014, -8.82)], pond=711717578, tag='boyarka')
        self.channel('Степковка', [139158471], [(0, 2.7), (7400, 4.2), (10500, 6.13), (14150, 6.4)], 'chus',
                     [(0, 70.24), (1800, 41.8), (4140, 24.34), (6250, 18.1), (8420, 11.4),
                      (10310, 6.78), (11445, -.42), (12870, -5.66), (13760, -5.85), (14118, -6.38)],
                     tag='stepkovka')
        self.channel('Куликовка', [690007062, 690007079, 690007064, 121042595, 121042590],
                     [(0, 3.), (4590, 4.16), (6057, 4.9), (7930, 6.55)], 'chus',
                     [(-1200, 29.1), (0, 24.52), (1590, 18.99), (3100, 11.08), (4450, 5.71),
                      (6057, -2.86), (7230, -5.14)], ref=690007064, tag='kulikovka')
        self.channel('Шушпанка', [121042601], [(0, 2.8), (9400, 5.7), (21700, 7.9),
                     (27570, 9.32), (33200, 11.2), (36672, 15.2)], 'chus',
                     [(610, 96.9), (3800, 56.3), (6110, 37.7), (10530, 22.66), (15210, 11.43),
                      (18450, 7.44), (21780, 5.08), (24820, 2.16), (27570, -.37), (30600, -1.96),
                      (34430, -4.12), (35980, -7.4)], tag='shushpanka')
        self.channel('Усолка', [143215559, 82711246],
                     [(-10150, 2.6), (-1650, 5.5), (16500, 7.1), (26600, 8.34), (37100, 10.25)],
                     knots=[(-10150, 92.2), (-8300, 74.2), (-5280, 65.1), (-2615, 58.34),
                            (0, 52.48), (4410, 46.91), (7821, 37.89), (11270, 28.41), (13911, 19.72),
                            (17100, 9.43), (20900, 5.14), (23990, .78), (26580, -2.14),
                            (31340, -5.2), (35680, -8.37), (39020, -9.6)], ref=82711246, tag='usolka',
                     edits=[(34675, 35173, [
                         (-38736, 10113), (-38735, 10136), (-38729, 10164), (-38718, 10176),
                         (-38702, 10181), (-38674, 10180), (-38652, 10163), (-38639, 10152),
                         (-38620, 10152), (-38611, 10166), (-38606, 10183), (-38612, 10208),
                         (-38629, 10234), (-38637, 10242), (-38637, 10289), (-38658, 10297),
                         (-38711, 10298), (-38738, 10294)]),
                            (35948, 36134, [
                         (-38897.2, 10440.1), (-38919.9, 10414.8), (-38927, 10408),
                         (-38943, 10405), (-38963, 10406), (-38978, 10413)])])
        self.channel('Гришуновка', [121042570], 2.38, 'boyarka')
        self.channel('Гремучая', [121042607], [(0, 2.6), (9800, 4.8)], 'shushpanka')
        self.channel('Северуха', [121042599], [(0, 2.91), (14100, 6.12)], 'shushpanka')
        self.channel('Сухая', [139158472], [(0, 2.36), (9600, 4.13)], 'shushpanka')
        self.channel('Шалашня', [143215563], [(0, 2.56), (10500, 5.73)], tag='shalashnya')
        self.channel('Куб', [1586891295, 1586891294, 1586891293, 1586891292, 143671927], 4.36, tag='kub')
        for k, parent in [(143215541, 'usolka'), (143215539, 'usolka'), (143215546, 'shalashnya'),
                          (1586891282, 'kub'), (1586891283, 'kub'), (1586891284, 'kub'),
                          (1586891286, 'kub'), (1586891287, 'kub')]:
            self.channel(None, [k], 2.75, parent)
        # У пересечения старой узкоколейки приток идёт по дну ложбины.
        self.channel(None, [1586891285], 2.75, 'kub',
                     [(0, 150.48), (128, 147.63), (256, 143.53), (384, 139.13), (512, 135.32),
                      (576, 134.), (640, 133.03), (710, 132.1), (770, 131.55), (834, 131.05),
                      (871.68, 130.52), (930, 129.36), (989, 126.24)],
                     edits=[(640, 1025, [
                         (-23998, -8944), (-24002, -8977), (-23991, -9012), (-23983, -9052),
                         (-23976, -9091), (-23966, -9145.11), (-23952, -9177), (-23941, -9205),
                         (-23938, -9239), (-23950, -9271)])])
        self.channel(None, [1586891281, 1586891280, 1586891279], 2.18, 'kub')
        if self.lines[1479362306].intersects(LIMIT):
            self.channel(None, [1479362306], 3.04)
        self.south_channels()
        self.vereino()
        self.western_valleys()
        # Канавы на мелиоративных картах. Закрытые водопропускные трубы
        # под путями в Калино остаются под насыпью.
        self.channel(None, [690233075], 2.56, 'chus')
        self.channel(None, [711803013], 2.88, 'chus')
        for k in [711808108, 711808109, 711808110, 711808111, 711808112, 711808113,
                  711808114, 711803034, 711808115]:
            self.channel(None, [k], 1.91, '711808114' if k == 711808115 else '711803013')
        self.channel(None, [711603236], 3.38, 'chus')
        self.channel(None, [711803031], 2.31, '711803013',
                     [(0, -6.51), (372, -7.04)])
        self.channel(None, [711803032], 2.2, '711803031',
                     [(0, -4.14), (180, -5.27), (361, -6.47)])
        self.channel(None, [711803033], 1.96, '711803032',
                     [(0, -5.79), (224, -6.04)])

    def reservoir(self, area):
        """Подпор Камской ГЭС. Перешейки у причалов и протоки по пойме.

        В OSM в Чусовском заливе подписаны только несколько островов.
        Сверяем открытое зеркало по повторным летним наблюдениям. Берега
        узких заливов и рыборазводные карты уточнены по снимкам крупного
        масштаба Google, Esri и Яндекса.
        """
        import cv2
        from scipy.ndimage import gaussian_filter

        # Дополнение к OSM 1361896. До Брагино тот же растр, что у Кучино.
        # Ниже на юг идёт окно со сдвигом 3349 строк от северного края.
        def band(key):
            path = self.path / 'review/south/cover/grids/south' / (key + '.npz')
            with np.load(path) as src:
                patch = src['arr_0'][:1766]
            old = np.load(self.path / 'cover/grids' / (key + '.npy'), mmap_mode='r')
            head = np.zeros((3349 - 3130, patch.shape[1]), dtype=old.dtype)
            head[:, 792:] = old[3130:3349, :patch.shape[1] - 792]
            return np.vstack((head, patch))

        n = band('20260919_B08')
        g = band('20260919_B03')
        sw = band('20260919_B11')
        scl = band('20260919_SCL')
        autumn = (((n < g * 1.25) & (sw < g * 1.24) & (n < 600) & (sw < 560))
                  | ((scl == 6) & (sw < 530) & (n < 670) & (n < g * 2.1)))
        vote = autumn.astype('f4') * .32
        for key, weight in [('20240706_B08', .25), ('20250804_B08', .26)]:
            a = band(key)
            vote += ((a > 0) & (a < 520)) * weight
        vote += (band('esa') == 80) * .17
        wet = (gaussian_filter(vote, 1.) > .435).astype('u1')
        contours, hierarchy = cv2.findContours(wet, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_SIMPLE)
        parent = max(range(len(contours)), key=lambda i: cv2.contourArea(contours[i]))
        origin = np.array([-54466.65, -11140.10075 + 3130 * 6])

        def outline(loop):
            p = Polygon(loop[:, 0] * 6. + origin).buffer(0).simplify(4.)
            return sh.union_all([soften(q, 12., .19) for q in parts(p)])

        # Обособленные острова. Два близких берега у Ермака нельзя
        # соединять через узкую протоку одним пикселем спутникового снимка.
        isles = [outline(c) for c, h in zip(contours, hierarchy[0])
                 if h[3] == parent and cv2.contourArea(c) > 20]
        isles = [p for p in isles if not p.intersects(box(-43250, 9000, -42670, 9500))
                 and p.intersects(area)]
        isles += [
            Polygon([(-43168, 9444), (-43188, 9403), (-43163, 9361), (-43129, 9344), (-43092, 9289),
                        (-43070, 9259), (-42989, 9208), (-42878, 9126), (-42860, 9143), (-43106, 9400)]),
            Polygon([(-42728, 9036), (-42690, 9015), (-42683, 9020), (-42717, 9043)]),
            Polygon([(-42310, 8811), (-42238, 8788), (-42117, 8773),
                     (-42082, 8843), (-42167, 8854), (-42266, 8868)]),
        ]
        # У Горок и Пеньков на снимке хорошо видны заросшие участки
        # прежнего плёса. Вне этих зон оставляем широкое зеркало.
        clear = outline(contours[parent])
        shelves = [box(-40535, 11817, -40205, 12562), box(-41445, 9790, -40725, 10675),
                   box(-39945, 10213, -39775, 10883), box(-37441, 16340, -36812, 16740),
                   box(-44660, 14940, -44100, 16867)]
        land = area.intersection(sh.union_all(shelves)).difference(clear.buffer(5))
        land = sh.union_all([g for g in parts(land) if g.area > 1350])
        shoal = clear.difference(area).intersection(sh.union_all([
            box(-47250, 17190, -46650, 17560), box(-39825, 12520, -39675, 12755),
            box(-37318, 15720, -37150, 16080), box(-26150, 9280, -25600, 9630)]))
        shoal = sh.union_all([g for g in parts(shoal) if g.area > 750])
        modified = area.difference(land).union(shoal)
        # Длина причала по OSM 1106741470 отсчитывается от грунтовой
        # косы. Не включаем сам понтон в сушу. Короткие бровки сохраняем.
        bays = [
            # Старица у Комаришки соединена с водохранилищем в западной протоке.
            [(-44246, 15054), (-44227, 15043), (-44214, 15040), (-44202, 15039), (-44192, 15028),
                (-44185, 15014), (-44178, 15001), (-44171, 14992), (-44157, 14984), (-44142, 14987),
                (-44131, 14982), (-44122, 14989), (-44107, 14984), (-44093, 14979), (-44081, 14979),
                (-44070, 14986), (-44061, 14998), (-44052, 15004), (-44040, 14998), (-44029, 14990),
                (-44022, 14976), (-44024, 14968), (-44037, 14963), (-44046, 14957), (-44052, 14949),
                (-44049, 14938), (-44042, 14928), (-44031, 14913), (-44024, 14898), (-44023, 14890),
                (-44028, 14882), (-44036, 14875), (-44040, 14865), (-44038, 14851), (-44030, 14842),
                (-44015, 14843), (-44003, 14838), (-43991, 14839), (-43981, 14847), (-43976, 14861),
                (-43974, 14883), (-43971, 14888), (-43964, 14885), (-43962, 14877), (-43960, 14870),
                (-43957, 14866), (-43956, 14878), (-43959, 14891), (-43967, 14898), (-43977, 14899),
                (-43984, 14894), (-43988, 14883), (-43988, 14864), (-43991, 14854), (-43997, 14848),
                (-44009, 14851), (-44017, 14857), (-44019, 14866), (-44014, 14877), (-44008, 14883),
                (-44005, 14890), (-44009, 14898), (-44020, 14912), (-44026, 14927), (-44035, 14934),
                (-44027, 14941), (-44016, 14944), (-44005, 14953), (-44001, 14965), (-44003, 14984),
                (-44008, 14996), (-44016, 15002), (-44023, 15009), (-44036, 15012), (-44045, 15018),
                (-44053, 15022), (-44062, 15018), (-44078, 15014), (-44091, 15010), (-44110, 15010),
                (-44122, 15013), (-44137, 15008), (-44147, 15008), (-44154, 15022), (-44164, 15032),
                (-44176, 15042), (-44188, 15050), (-44196, 15059), (-44214, 15075), (-44230, 15077)],
            # Южная кромка площадки на левом берегу севернее переправы.
            [(-40448, 11049), (-40473.7, 11054.8), (-40478.6, 11068.54),
                (-40477.1, 11075.4), (-40472, 11086), (-40462, 11103), (-40441, 11101)],
            # Западный залив у Заозерья. Узкая протока проходит под дорогой 373856935.
            [(-50104, 15774), (-50131, 15779), (-50145, 15771), (-50157, 15766), (-50175, 15764),
                (-50185, 15768), (-50194, 15779), (-50196, 15794), (-50212, 15802), (-50229, 15802),
                (-50243, 15809), (-50257, 15803), (-50275, 15802), (-50295, 15814), (-50298, 15825),
                (-50294, 15838), (-50299, 15851), (-50301, 15866), (-50301, 15884), (-50304, 15906),
                (-50311, 15930), (-50315, 15952), (-50318, 15963), (-50317, 15979), (-50320, 16000),
                (-50321, 16018), (-50326, 16033), (-50338, 16044), (-50345, 16058), (-50354, 16063),
                (-50356, 16072), (-50354, 16082), (-50352, 16095), (-50356, 16112), (-50360, 16128),
                (-50364, 16140), (-50370, 16155), (-50379, 16180), (-50381, 16185), (-50376, 16177),
                (-50367, 16159), (-50358, 16143), (-50353, 16124), (-50345, 16102), (-50342, 16090),
                (-50347, 16083), (-50350, 16074), (-50348, 16063), (-50336, 16059), (-50323, 16045),
                (-50316, 16032), (-50308, 16010), (-50306, 15991), (-50302, 15982), (-50307, 15960),
                (-50301, 15945), (-50295, 15924), (-50290, 15911), (-50277, 15908), (-50267, 15905),
                (-50266, 15890), (-50272, 15870), (-50274, 15856), (-50263, 15842), (-50252, 15836),
                (-50245, 15841), (-50222, 15842), (-50208, 15836), (-50196, 15840), (-50181, 15825),
                (-50165, 15815), (-50147, 15812), (-50134, 15809), (-50114, 15821), (-50100, 15818)],
            [(-43874, 14431), (-43832, 14384), (-43814, 14363), (-43768, 14350), (-43742, 14321),
                (-43713, 14290), (-43697, 14272), (-43666, 14252), (-43646, 14242), (-43624, 14238),
                (-43618, 14227), (-43595, 14213), (-43586, 14197), (-43576, 14194), (-43561, 14206),
                (-43578, 14218), (-43602, 14231), (-43614, 14241), (-43631, 14264), (-43654, 14288),
                (-43672, 14313), (-43702, 14337), (-43735, 14359), (-43746, 14367), (-43777, 14373),
                (-43810, 14418), (-43844, 14445)],
            [(-43933, 14421), (-43959, 14390), (-43971, 14364), (-43977, 14326), (-43963, 14311),
                (-43959, 14313), (-43966, 14331), (-43964, 14352), (-43954, 14367), (-43937, 14371),
                (-43932, 14382), (-43897, 14394), (-43855, 14395), (-43832, 14372), (-43820, 14388),
                (-43854, 14441)],
            [(-44115, 14372), (-44128, 14322), (-44133, 14288), (-44125, 14271), (-44102, 14251),
                (-44106, 14259), (-44119, 14276), (-44122, 14293), (-44111, 14329), (-44083, 14364)],
            [(-44208, 14402), (-44204, 14368), (-44191, 14352), (-44171, 14339), (-44152, 14342),
                (-44157, 14358), (-44178, 14406)],
            [(-44132, 14479), (-44081, 14476), (-44018, 14397), (-43957, 14411), (-43883, 14467),
                (-43854, 14465), (-43786, 14385), (-43807, 14414), (-43838, 14468), (-43856, 14485),
                (-43877, 14481), (-43945, 14450), (-44000, 14413), (-44027, 14419), (-44057, 14470),
                (-44065, 14509), (-44092, 14558), (-44103, 14588), (-44134, 14620), (-44161, 14682),
                (-44174, 14705), (-44170, 14662), (-44136, 14602), (-44118, 14537)],
            [(-45557, 16348), (-45546, 16348), (-45534, 16362), (-45509, 16365), (-45482, 16375),
                (-45466, 16385), (-45450, 16381), (-45434, 16361), (-45407, 16361), (-45413, 16406),
                (-45434, 16399), (-45448, 16404), (-45472, 16422), (-45482, 16398), (-45501, 16394),
                (-45523, 16380), (-45548, 16373)],
            [(-45329, 15950), (-45355, 16025), (-45364, 16046), (-45373, 16059), (-45376, 16069),
                (-45385, 16081), (-45387, 16091), (-45388, 16097), (-45394, 16108), (-45405, 16115),
                (-45415, 16125), (-45420, 16134), (-45427, 16142), (-45430, 16150), (-45428, 16155),
                (-45424, 16160), (-45426, 16167), (-45436, 16177), (-45432, 16181), (-45428, 16192),
                (-45428, 16209), (-45432, 16227), (-45437, 16254), (-45444, 16292), (-45420, 16333),
                (-45398, 16299), (-45285, 15956)],
            [(-39842, 11994), (-39689, 12052), (-39658, 12142), (-39606, 12248), (-39596, 12324),
                (-39570, 12402), (-39540, 12483), (-39510, 12624), (-39444, 12747), (-39444, 12876),
                (-39457, 12969), (-39565, 12813), (-39596, 12659), (-39590, 12601), (-39618, 12483),
                (-39711, 12455), (-39674, 12379), (-39606, 12392), (-39643, 12291), (-39696, 12276),
                (-39681, 12226), (-39716, 12125), (-39782, 12102)],
            [(-39656, 11948), (-39585, 12057), (-39568, 12150), (-39553, 12321), (-39515, 12460),
                (-39495, 12631), (-39450, 12717), (-39412, 12793), (-39434, 12561), (-39465, 12342),
                (-39505, 12135), (-39563, 12032)],
            [(-33264, 13960), (-33257, 14000), (-33275, 14124), (-33306, 14154), (-33299, 14038)],
            [(-33053, 13173), (-32992, 13119), (-32868, 13037), (-32774, 13006), (-32668, 12881),
                (-32742, 12999), (-32803, 13044), (-32931, 13113), (-32982, 13178), (-33046, 13188)],
        ]
        extensions = sh.union_all([soften(Polygon(p), 9., .14) for p in bays])
        extensions = extensions.difference(self.lines[533953362].buffer(4.))
        # Сохранить узкие протоки, теряющиеся при скруглении берегов.
        for chain, width in [
                ([(-39685, 11953), (-39633, 12014), (-39610, 12068)], 17.),
                ([(-39464, 12719), (-39450, 12733), (-39429, 12748)], 12.),
                ([(-33065, 13188), (-33047, 13179), (-33037, 13171)], 6.),
                ([(-33310, 14163), (-33304, 14151), (-33300, 14132)], 5.)]:
            extensions = extensions.union(LineString(chain).buffer(width))
        # Подход баржи у Городков и коса в излучине Вереино при подпоре.
        # Yandex показывает низкую воду у выработки, Google и Sentinel
        # подтверждают сквозную протоку у южного края и отдельные островки.
        channel = [
            [(-22626, 6636), (-22567, 6685), (-22557, 6750), (-22509, 6815),
                (-22503, 6832), (-22526, 6879), (-22562, 6932), (-22564, 6958),
                (-22546, 6964), (-22552, 6991), (-22571, 6976), (-22579, 6984),
                (-22605, 7015), (-22597, 7040), (-22579, 7050), (-22606, 7064),
                (-22621, 7071), (-22650, 7068), (-22649, 7086), (-22664, 7105),
                (-22664, 7138), (-22679, 7158), (-22648, 7187), (-22636, 7225),
                (-22676, 7256), (-22683, 7289), (-22670, 7338), (-22679, 7360),
                (-22683, 7396), (-22697, 7417), (-22745, 7446), (-22839, 7487),
                (-22918, 7503), (-22984, 7499), (-22720, 7534), (-22414, 7353),
                (-22407, 6875), (-22553, 6635)],
            [(-22654, 7105), (-22689, 7127), (-22696, 7147), (-22689, 7163),
                (-22623, 7191), (-22610, 7180)],
            [(-39930, 10961), (-39906, 10959), (-39902, 10973), (-39902, 10990),
                (-39899, 11017), (-39896, 11030), (-39895, 11046), (-39895, 11057),
                (-39893, 11066), (-39890, 11086), (-39887, 11098), (-39881, 11123),
                (-39915, 11116)]
        ]
        shoals = [
            [(-22896, 7488), (-22825, 7370), (-22767, 7305), (-22711, 7251),
                (-22665, 7205), (-22648, 7196), (-22634, 7224), (-22673, 7260),
                (-22680, 7299), (-22677, 7332), (-22686, 7371), (-22732, 7417),
                (-22803, 7455)],
            [(-22696, 7415), (-22683, 7382), (-22683, 7421), (-22706, 7431)],
            [(-22628, 7138), (-22618, 7136), (-22604, 7143), (-22596, 7176),
                (-22609, 7190), (-22619, 7181), (-22625, 7170), (-22618, 7153)],
            [(-22600, 7167), (-22592, 7129), (-22577, 7128), (-22564, 7142),
                (-22560, 7153), (-22582, 7159)],
            [(-22546, 7119), (-22542, 7105), (-22538, 7110), (-22540, 7120)],
            [(-22856, 7303), (-22825, 7221), (-22808, 7188), (-22793, 7172),
                (-22761, 7157), (-22723, 7159), (-22725, 7181), (-22755, 7205),
                (-22769, 7219), (-22710, 7197), (-22732, 7226), (-22760, 7251),
                (-22796, 7284), (-22811, 7293), (-22820, 7280)],
            [(-23937, 7483), (-23915, 7531), (-23939, 7541), (-23930, 7556),
                (-23885, 7581), (-23821, 7610), (-23767, 7628), (-23693, 7644),
                (-23638, 7650), (-23557, 7663), (-23530, 7667), (-23479, 7660),
                (-23421, 7604), (-23675, 7468)]
        ]
        # Грунтовые спуски к частным пирсам по летним снимкам.
        landings = [
            # Сухой западный склон мыса и проезд между поймой и старицей к северу от Сёл.
            [(-32816, 12878), (-32852, 12878), (-32873, 12900), (-32902, 12929), (-32931, 12958),
                (-32947, 12967), (-32962, 12981), (-32983, 12996), (-33007, 13003), (-33015, 13029),
                (-33030, 13052), (-33046, 13071), (-33060, 13100), (-33095, 13133), (-33122, 13158),
                (-33152, 13193), (-33176, 13210), (-33215, 13235), (-33246, 13253), (-33281, 13287),
                (-33318, 13325), (-33367, 13386), (-33398, 13434), (-33440, 13467), (-33479, 13505),
                (-33517, 13541), (-33557, 13594), (-33597, 13640), (-33619, 13702), (-33634, 13759),
                (-33581, 13708), (-33525, 13628), (-33450, 13547), (-33403, 13491), (-33312, 13393),
                (-33222, 13315), (-33162, 13247), (-33088, 13182), (-33021, 13119), (-32954, 13025),
                (-32902, 12965), (-32859, 12912)],
            [(-40481, 10985), (-40462.5, 10982), (-40461.4, 11000), (-40455.2, 11020),
                (-40454.2, 11035), (-40455.4, 11043.9), (-40454.2, 11053), (-40461, 11056),
                (-40473.7, 11054.8), (-40482.9, 11061.1)],
            [(-49260, 14449), (-49252, 14468), (-49244, 14488), (-49235, 14515),
                (-49228, 14539), (-49226, 14547), (-49224, 14555), (-49222, 14557),
                (-49220, 14563), (-49216, 14564), (-49214, 14576), (-49212, 14584),
                (-49204, 14597), (-49201, 14609), (-49194, 14624), (-49189, 14635),
                (-49169, 14633), (-49217, 14449)],
            [(-29346, 12421), (-29312, 12408), (-29320, 12393), (-29317, 12386),
                (-29309, 12381), (-29303, 12382), (-29295, 12388), (-29283, 12392),
                (-29281, 12404), (-29334, 12440)],
            [(-29129, 12334), (-29120, 12316), (-29114, 12312), (-29103, 12311),
                (-29095, 12316), (-29092, 12334), (-29121, 12351)],
            [(-30456, 13246), (-30435, 13219), (-30429, 13216), (-30422, 13222),
                (-30405, 13217), (-30410, 13234), (-30425, 13251)],
            [(-30340, 13179), (-30321, 13154), (-30314, 13144), (-30292, 13133),
                (-30281, 13130), (-30281, 13120), (-30277, 13115), (-30273, 13117),
                (-30266, 13119), (-30249, 13105), (-30220, 13090), (-30195, 13072),
                (-30162, 13040), (-30158, 13032), (-30150, 13032), (-30145, 13036),
                (-30137, 13031), (-30142, 13017), (-30138, 13011), (-30127, 13006),
                (-30118, 13004), (-30113, 12999), (-30089, 12967), (-30079, 13008),
                (-30254, 13164)]
        ]
        extensions = extensions.union(sh.union_all([soften(Polygon(p), 9., .16) for p in channel]))
        isles.extend(soften(Polygon(p), 7., .12) for p in shoals + landings)
        surface = modified.union(extensions).difference(sh.union_all(isles))
        # Отсечённый полоской камышей фрагмент у съезда остаётся сушей.
        return sh.union_all([Polygon(p.exterior, [a for a in p.interiors if Polygon(a).area > 55])
                             for p in parts(surface) if p.area > 580])

    def southern_lakes(self):
        # Отметки малых водоёмов у посёлков по нижней части водосбора.
        # Проточные пруды Комарихи входят в продольный профиль ниже.
        heights = {53047423: 3.56, 53047424: -9.08, 53047425: -9.08,
                   82542003: 45.43, 104562004: -9.52, 104843692: -9.44,
                   311766540: 61.75, 352038560: 48.98, 352038586: 50.93,
                   378660727: -9.44, 739619592: -8.33, 533964939: 42.67,
                   711798334: -9.5, 711798335: -9.48, 711801022: -9.49,
                   711562792: -7.88, 1586544053: -8.95, 375515579: 8.13,
                   711593497: -8.28, 711593502: -9.17, 711593503: -9.51}
        for k, p in self.areas.items():
            if k in (1361896, 1484367, 3859620, 6476591, 356967, 13950249,
                     104561622, 104562294, 533954253, 711355891, 378660710, 690234828):
                continue
            if not p.intersects(self.south) or p.intersects(LIMIT):
                continue
            border = sh.get_coordinates(sh.segmentize(p.boundary, 6.))
            height = heights.get(k, np.percentile(self.elev(border), 15) - .32)
            shape = sh.union_all([soften(q, 7.) for q in parts(p)])
            self.add(f'lake-{k}', 'lake', shape, height, self.tags[k].get('name'), 22.)

        # На старом русле у Красной Горки две заводи разделены насыпью
        # проезда к зимней переправе.
        loop = sh.union_all([self.areas[378660710], Polygon([(-39648, 11584), (-39562, 11593),
                                                                (-39504, 11620), (-39441, 11609),
                                                                (-39371, 11632), (-39291, 11606),
                                                                (-39266, 11553), (-39298, 11490),
                                                                (-39336, 11395), (-39339, 11332),
                                                                (-39300, 11292), (-39244, 11260),
                                                                (-39198, 11252), (-39134, 11221),
                                                                (-39088, 11176), (-39091, 11109),
                                                                (-39039, 11113), (-39009, 11191),
                                                                (-38970, 11214), (-39023, 11258),
                                                                (-39111, 11302), (-39229, 11358),
                                                                (-39253, 11386), (-39208, 11481),
                                                                (-39220, 11575), (-39268, 11645),
                                                                (-39324, 11674), (-39488, 11670),
                                                                (-39531, 11635), (-39587, 11614),
                                                                (-39653, 11609)]),
                             Polygon([(-39138, 11199), (-39128, 11156), (-39087, 11140), (-39067, 11124),
                                        (-39006, 11075), (-38952, 11065), (-38877, 11053), (-38879, 11068),
                                        (-38986, 11099), (-39040, 11136), (-39081, 11166), (-39115, 11192)])])
        loop = loop.difference(self.lines[93770342].buffer(6.1))
        self.add('lake-378660710', 'lake', sh.union_all([soften(p, 9.) for p in parts(loop)]), -9.53)
        # Заросшая запруда у лесного проезда 533963258. В середине
        # открытого зеркала на нескольких снимках остаётся сухая кочка.
        water = Polygon([(-26421.2, 17045.9), (-26418.6, 17037.0), (-26416.4, 17029.1), (-26413.3, 17021.6),
                         (-26409.8, 17015.9), (-26406.0, 17013.4), (-26397.9, 17012.7), (-26388.4, 17013.7),
                         (-26379.6, 17015.0), (-26373.0, 17018.4), (-26368.3, 17025.4), (-26364.2, 17027.9),
                         (-26358.5, 17027.6), (-26351.3, 17030.7), (-26347.5, 17034.5), (-26337.8, 17038.3),
                         (-26341.8, 17041.8), (-26352.6, 17040.5), (-26362.9, 17038.3), (-26371.4, 17039.6),
                         (-26378.7, 17041.1), (-26387.8, 17041.1), (-26393.8, 17040.5), (-26396.6, 17043.3),
                         (-26396.9, 17047.4), (-26400.4, 17049.0), (-26413.3, 17048.7), (-26419.3, 17048.4)])
        tuft = Polygon([(-26412.7, 17033.3), (-26412.0, 17029.1), (-26410.8, 17026.6), (-26408.6, 17029.1),
                        (-26407.3, 17032.6), (-26407.0, 17035.8), (-26408.6, 17038.3), (-26411.4, 17037.7)])
        self.add('lake-zabegaevo', 'lake', soften(water, 5., .12).difference(soften(tuft, 2., .1)),
                 68.07, step=10.)
        # Три обвалованных пруда в Ключах, пруд в Загорье, старицы
        # и два пруда у хозяйственного двора в Сёлах.
        patches = [
            ('zagorie', 6.58, [(-41715.7, 11080.3), (-41711, 11077.5), (-41705.9, 11077.5),
                                (-41700.3, 11082.8), (-41699.3, 11088.2), (-41701.8, 11096.7),
                                (-41706.6, 11100.8), (-41709.4, 11099.8), (-41713.2, 11090.7)]),
            ('klyuchi-n', 1.25, [(-33026.6, 16830.1), (-33026.9, 16822.9), (-33025.3, 16813.4),
                                    (-33022.8, 16807.7), (-33019.7, 16804.9), (-33015.9, 16804.3),
                                    (-32980.3, 16814.7), (-32975.9, 16817.5), (-32974.7, 16821.9),
                                    (-32975.9, 16830.5), (-32977.2, 16841.8), (-32979.7, 16841.5),
                                    (-33011.2, 16834.2)]),
            ('klyuchi-w', 1.25, [(-33047.0, 16916.9), (-33046.4, 16912.8), (-33037.6, 16899.5),
                                    (-33031.6, 16891.6), (-33025.9, 16884.1), (-33019.0, 16876.2),
                                    (-33016.2, 16874.9), (-33012.4, 16876.2), (-33006.1, 16881.2),
                                    (-33003.0, 16886.0), (-33003.3, 16890.7), (-33009.3, 16901.7),
                                    (-33019.7, 16923.8), (-33024.1, 16931.1), (-33026.9, 16931.7),
                                    (-33031.3, 16929.2), (-33044.5, 16920.0)]),
            ('klyuchi-e', 1.25, [(-32976.9, 16926.0), (-32968.4, 16888.2), (-32965.8, 16877.8),
                                    (-32962.1, 16864.8), (-32960.5, 16855.7), (-32959.2, 16853.5),
                                    (-32956.1, 16854.1), (-32957.3, 16865.1), (-32957.7, 16874.6),
                                    (-32955.1, 16886.6), (-32955.8, 16904.6), (-32961.1, 16928.5),
                                    (-32963.0, 16931.7), (-32965.5, 16932.3), (-32974.3, 16930.7),
                                    (-32976.5, 16928.9)]),
            ('krasnaya', -9.49, [(-39486, 11485), (-39490, 11447), (-39470, 11412), (-39471, 11383),
                                    (-39454, 11364), (-39434, 11375), (-39442, 11399), (-39453, 11422),
                                    (-39448, 11457), (-39457, 11483)]),
            ('sela-farm', -4.42, [(-32526, 14491), (-32527, 14464), (-32517, 14430), (-32501, 14416),
                                    (-32478, 14409), (-32453, 14409), (-32440, 14430), (-32439, 14463),
                                    (-32449, 14487), (-32474, 14503), (-32512, 14502)]),
            ('sela-east', -4.42, [(-32480, 14401), (-32466, 14393), (-32436, 14399), (-32415, 14409),
                                    (-32404, 14440), (-32410, 14462), (-32425, 14473), (-32425, 14448),
                                    (-32435, 14424), (-32449, 14407)]),
            ('sela-3', -9.47, [(-32599, 12990), (-32589, 12965), (-32581, 12990), (-32574, 13038),
                                (-32581, 13062), (-32574, 13086), (-32582, 13129), (-32594, 13142),
                                (-32614, 13136), (-32613, 13095), (-32595, 13064)]),
            ('sela-4', -9.43, [(-33000, 13378), (-32990, 13429), (-32982, 13519), (-32979, 13593),
                                (-32992, 13616), (-33010, 13621), (-33008, 13590)]),
            ('sela-6', -9.52, [(-33095, 13593), (-33078, 13638), (-33080, 13694), (-33063, 13782),
                                (-33061, 13811), (-33067, 13867), (-33095, 13878), (-33082, 13824),
                                (-33094, 13768), (-33099, 13664)]),
            ('sela-7', -9.53, [(-33238, 14047), (-33203, 14006), (-33165, 13972), (-33153, 13925),
                                (-33142, 13921), (-33152, 13966), (-33188, 14009)]),
            ('sela-8', -9.45, [(-33452, 13575), (-33402, 13512), (-33444, 13648), (-33430, 13723),
                                (-33447, 13850), (-33468, 13937), (-33499, 13990), (-33474, 13854),
                                (-33465, 13736), (-33470, 13671)]),
        ]
        for tag, level, ring in patches:
            shape = soften(Polygon(ring), 5., .12)
            self.add('lake-' + tag, 'lake', shape, level, step=12.)


    def south_channels(self):
        # Для малых притоков высоты рассчитаны по склону долины.
        # Километраж указан по исходной оси до уточнения меандров.
        self.channel('Рассошка', [82711249],
                     [(0, 3.04), (1100, 3.04), (2800, 3.55), (4400, 4.2), (5800, 5.3),
                      (6300, 5.5), (6850, 8.3), (7090, 10.1)], 'usolka',
                     [(0, 9.837), (55, 9.422), (125, 8.815), (185, 8.45), (270, 8.237),
                      (369, 8.202), (753, 8.202), (1120, 7.09), (1430, 5.32),
                      (1984, 2.64), (2428, 1.61), (2943, -1.65), (3479, -2.42),
                      (3950, -3.27), (4375, -4.82), (5200, -6.25), (5675, -7.19),
                      (6200, -7.99), (6800, -8.84)], tag='82711249',
                     # За Заречной 21 и 22 русло идёт по низине в лесу.
                     # В OSM вместо него захвачена канава на обочине.
                     edits=[(2027.68, 2780,
                             [(-36153, 9392), (-36146, 9405), (-36139, 9410), (-36126, 9435),
                              (-36128, 9447), (-36119, 9461), (-36122, 9485), (-36118, 9495),
                              (-36127, 9516), (-36136, 9519), (-36140, 9534), (-36169, 9558),
                              (-36183, 9565), (-36188, 9573), (-36210, 9585), (-36226, 9586),
                              (-36244, 9583), (-36257, 9579), (-36272, 9581), (-36282, 9591),
                              (-36291, 9603),
                              (-36304, 9610), (-36329, 9614), (-36345, 9619), (-36363, 9630),
                              (-36382, 9635), (-36403, 9637), (-36421, 9645), (-36439, 9648),
                              (-36452, 9654), (-36460, 9664), (-36480, 9678), (-36490, 9694),
                              (-36492, 9706), (-36502, 9717), (-36511, 9732), (-36525, 9747)])])
        self.channel(None, [82711245], [(0, 2.1), (2700, 2.6), (5200, 3.2)], '82711249',
                     [(0, 53.5), (665, 41.22), (1230, 35.75), (1770, 32.11), (2180, 22.86),
                      (2505, 16.36), (3060, 13.75), (3530, 9.04), (3990, 6.76), (4595, 3.8),
                      (5092, 2.81)],
                     edits=[(5047, 5159,
                             [(-35983, 9338), (-35999, 9348), (-36010, 9351), (-36021.7, 9349.1),
                              (-36030, 9345), (-36044, 9346), (-36059, 9350), (-36076, 9356)])])
        # Три переправы в долине у Сёл, далее выход в пойменную протоку.
        self.channel('Селянка', [317166549], [(0, 2.1), (4100, 2.93), (6340, 4.14), (8600, 4.43),
                     (10010, 5.13), (10350, 8.16), (10950, 12.35)], 'chus',
                     [(0, 91.4), (1020, 65.42), (1540, 58.3), (2490, 40.4), (3170, 29.6),
                      (3650, 27.87), (3790, 26.52), (3850, 23.2), (3940, 16.2),
                      (4110, 12.85), (4290, 11.48), (4462, 10.34), (4610, 9.71),
                      (4790, 8.85), (5000, 7.62), (5200, 5.95),
                      (5600, 1.77), (6050, .04), (6424, -1.82), (7350, -2.55),
                      (7840, -4.27), (8388, -5.96), (9060, -7.19), (9670, -8.54),
                      (10133, -9.48), (10490, -9.6)],
                     edits=[(3710, 4970,
                             [(-30235, 17161), (-30226, 17090), (-30222, 17034), (-30199, 16943),
                              (-30183, 16861), (-30160, 16781), (-30166, 16710), (-30162, 16621),
                              (-30154, 16557), (-30145, 16473), (-30154, 16413), (-30167, 16366),
                              (-30182, 16298), (-30188, 16206), (-30215, 16139), (-30235, 16069),
                              (-30257, 16016)]),
                            (6387, 6457, [(-30969, 15139), (-30987.95, 15131.25),
                                          (-31009, 15122)]),
                            (8361, 8434, [(-32214, 14462), (-32208.8, 14448.7),
                                          (-32212, 14436), (-32221, 14431)])])
        # Небольшой приток Селянки у двух лесных бродов. Старое
        # положение оси давало срез склона на 16 м севернее лощины.
        self.lines[713055575] = LineString(
            [(-27673.8, 16889.8), (-27809, 16905), (-27877, 16901), (-27935, 16887),
             (-28035, 16831), (-28102, 16770), (-28174, 16712), (-28207, 16699),
             (-28267, 16703), (-28318, 16725), (-28374, 16763), (-28445, 16790),
             (-28523, 16802), (-28560, 16779), (-28589, 16770), (-28626, 16765),
             (-28645, 16758), (-28676, 16764), (-28708, 16767), (-28728, 16782),
             (-28745, 16782), (-28764, 16778), (-28784, 16778), (-28819, 16773),
             (-28858, 16756), (-28904, 16743), (-28968, 16712), (-29023, 16678),
             (-29069, 16673), (-29127, 16667), (-29162, 16652), (-29211, 16644),
             (-29284, 16633), (-29314, 16624), (-29376, 16612), (-29447, 16607),
             (-29520, 16598), (-29599, 16591), (-29640, 16580), (-29702, 16570),
             (-29724.8, 16567), (-29758, 16565), (-29798, 16548), (-29848, 16538),
             (-29906, 16519), (-29958, 16509), (-30026, 16495), (-30085, 16486),
             (-30113, 16475), (-30145, 16473)])
        self.channel(None, [713055575], [(0, 2.42), (2620, 3.21)], '317166549',
                     [(0, 57.22), (214, 52.08), (436, 48.21), (548, 44.88),
                      (680, 39.53), (810, 34.35), (908, 31.86), (1030, 30.13),
                      (1192, 29.3), (1290, 28.37), (1408, 25.71), (1520, 23.22),
                      (1640, 21.39), (1820, 18.56), (1950, 17.0), (2090, 15.42),
                      (2186, 14.28), (2281, 13.55), (2385, 12.21), (2500, 10.89)])
        self.channel(None, [82714054],
                     [(0, 2.35), (2080, 2.96), (3400, 3.4), (3990, 4.6), (6100, 4.9),
                      (6951, 5.6), (7660, 6.14), (9050, 9.2)], 'chus',
                     [(0, 69.41), (525, 49.52), (950, 38.5), (1370, 25.3), (1740, 16.7),
                      (2030, 12.01), (2455, 9.), (3120, 6.77), (3450, 3.75),
                      (3746, 1.69), (3870, 1.13), (3990, .4), (4590, -.64), (5150, -2.3),
                      (5950, -4.06), (6500, -4.64), (6951, -6.48), (7366, -6.9),
                      (7840, -7.42), (8430, -8.16), (8910, -9.54)],
                     edits=[(3745, 3926, [(-32990, 16948), (-32994.5, 16926.0), (-32992.3, 16907.4),
                                            (-32996.1, 16884.1), (-33006.8, 16871.5), (-33017.5, 16861.7),
                                            (-33024.7, 16853.8), (-33033.5, 16841.2), (-33037.3, 16830.1),
                                            (-33037.9, 16818.5), (-33043.6, 16800.5)]),
                            (3942, 4017, [(-33064, 16761), (-33072, 16747),
                                          (-33080.55, 16740.55), (-33097, 16734)]),
                            (6908, 6996, [(-34946, 15400), (-34949, 15388),
                                          (-34959.5, 15373.6), (-34968, 15364),
                                          (-34983, 15360), (-34994, 15365)])])
        self.channel(None, [82714058], [(0, 2.21), (2780, 2.85)], '82714054',
                     [(0, 57.53), (328, 54.82), (540, 54.24), (700, 52.08), (835, 46.9),
                      (950, 43.7), (1100, 42.54), (1240, 39.02), (1377, 34.38),
                      (1515, 32.77), (1685, 32.4), (1790, 30.65), (1927, 29.12),
                      (2064, 26.92), (2202, 23.57), (2339, 19.1), (2477, 15.25), (2650, 13.56)],
                     edits=[(1480, 1900, [(-33889, 19119), (-33826, 19119), (-33788, 19126),
                                          (-33757, 19135), (-33734, 19146), (-33709, 19151),
                                          (-33686, 19144), (-33657, 19127), (-33628, 19115),
                                          (-33603, 19094), (-33572, 19063)]),
                            (2070, 2600, None)])
        # Рукав ответвляется перед Березником и уходит на север к Чусовой.
        self.channel(None, [317167482], [(0, 3.46), (880, 4.07), (1450, 5.4)], 'chus',
                     [(0, -6.9), (510, -7.29), (879, -7.95), (1300, -9.42)],
                     source='82714054')
        self.channel(None, [376538078], [(0, 2.7), (5100, 4.8), (5650, 6.7)], 'chus',
                     [(0, 13.07), (945, 10.11), (2300, 7.1), (3105, 2.5),
                      (3685, -.55), (4440, -3.19), (4985, -6.41), (5357, -7.94), (5590, -9.56)])
        self.channel(None, [1586543470, 1586543469], [(0, 2.8), (375, 4.2), (820, 9.5)],
                     'chus', [(0, -9.47), (550, -9.59)])
        self.channel(None, [1586543467], [(0, 2.52), (470, 4.4)], 'chus', [(0, -8.77), (410, -9.56)])

        # Обе ветви Комарихи сходятся севернее лесного пруда. Подпор
        # распространяется вверх до тесной петли рядом с садовыми домами.
        self.channel('Комариха', [90444501],
                     [(0, 2.05), (2705, 2.4), (4710, 3.46), (5180, 3.55), (6550, 4.22),
                      (11100, 4.6), (11450, 4.8), (12755, 5.23), (13600, 6.77), (14018, 9.8),
                      (14210, 13.25), (14395, 17.65), (14696, 19.45)], 'chus',
                     [(0, 129.7), (755, 100.52), (1150, 94.71), (1860, 68.35), (2490, 58.58),
                      (2890, 46.32), (3560, 42.46), (4140, 31.07), (4650, 22.19),
                      (4730, 19.05), (5140, 19.05), (5195, 16.9), (5565, 16.04), (5974, 14.6),
                      (6304, 13.6), (7210, 11.16), (7980, 9.89), (8760, 7.74),
                      (9650, 5.37), (10370, 2.87), (11170, -.14), (11450, -1.43),
                      (12185, -3.54), (12755, -6.32), (13130, -7.28), (13720, -8.21),
                      (14018, -8.96), (14272, -9.51), (14535, -9.6)],
                     pond=533954253, tag='komariha',
                     edits=[(8410, 10390, None),
                            (11391, 11506, [(-41917, 14781), (-41944, 14787), (-41963, 14791),
                                             (-41983, 14800)]),
                            (13909, 14750, [(-43422, 14781), (-43434, 14765), (-43455, 14757),
                                             (-43465.5, 14749), (-43465.5, 14741),
                                             *[(-43472, 14739), (-43480, 14723), (-43496, 14717),
                                                (-43521, 14711), (-43540, 14703), (-43543, 14683),
                                                (-43548, 14665), (-43570, 14662), (-43546, 14616),
                                                (-43542, 14595), (-43577, 14572), (-43607, 14565),
                                                (-43611, 14542), (-43610, 14518), (-43634, 14523),
                                                (-43660, 14530), (-43667, 14551), (-43679, 14537),
                                                (-43692, 14503), (-43666, 14464), (-43684, 14453),
                                                (-43699, 14443), (-43682, 14432), (-43662, 14411),
                                                (-43677, 14385), (-43714, 14373), (-43735, 14380),
                                                (-43758, 14373), (-43767, 14365), (-43779, 14366)]])])
        self.channel('Комариха', [90444506], [(0, 2.1), (2950, 2.68), (6000, 3.14)], 'komariha',
                     edits=[(2450, 3290, None), (4260, 4920, None)])
        self.channel(None, [311766580], [(0, 2.31), (740, 2.73), (1975, 3.6)], 'komariha',
                     [(0, 61.41), (113, 60.87), (273, 60.87), (395, 58.7), (453, 56.64),
                      (498, 53.48), (563, 53.48), (580, 52.21), (650, 50.62), (765, 47.61),
                      (875, 42.18), (933, 39.45), (1136, 39.45), (1190, 37.21), (1445, 35.19),
                      (1738, 31.68), (1930, 21.41), (1953, 19.05)], pond=711355891,
                     edits=[(487, 629, [(-40608, 20948), (-40621, 20954), (-40635, 20962),
                                        (-40643, 20965), (-40655, 20963.7), (-40666.52, 20961.36),
                                        (-40684, 20956.8), (-40706, 20945), (-40722, 20935)]),
                            (947, 1105, [(-40898, 20696), (-40903, 20668),
                                          (-40907, 20611), (-40915, 20561)])])
        # Ручей заканчивается в заливе. Его старое устье уже затоплено.
        self.lines[740111131] = LineString([
            self.lines[740111131].coords[0], (-43184, 14204), (-43228, 14220),
            (-43281, 14224), (-43317, 14235), (-43368, 14227), (-43414, 14216),
            (-43454, 14220), (-43487, 14210), (-43536, 14225), (-43578, 14208)])
        self.channel(None, [740111131], [(0, 3.3), (250, 6.42), (460, 11.37)], 'chus',
                     [(0, -6.37), (155, -8.85), (312, -9.55), (417, -9.6)])
        self.channel(None, [83357318], [(0, 2.21), (3600, 2.93), (5816, 4.17), (6030, 8.7),
                     (6230, 19.)], 'chus',
                     [(0, 65.6), (1070, 55.89), (1800, 47.04), (2410, 39.15),
                      (3060, 25.11), (3890, 13.74), (4230, 9.63), (4980, .2), (5480, -3.96),
                      (5821, -7.43), (6045, -9.52), (6200, -9.6)])
        self.channel(None, [316361457], [(0, 2.4), (2070, 2.85), (3019, 3.51), (3080, 6.2)],
                     'chus', [(0, 13.12), (644, 6.45), (1220, 1.33), (1760, -1.87),
                              (2190, -4.87), (2720, -6.9), (3019, -8.53)])
        self.channel(None, [83357319], [(0, 2.18), (2040, 2.8), (3392, 3.52), (4480, 5.16),
                     (5010, 9.1)], 'chus', [(0, 46.63), (640, 31.21), (1275, 20.66),
                     (1935, 12.21), (2445, 2.46), (2985, .04), (3392, -2.06),
                     (4120, -4.65), (4685, -7.57), (5030, -9.59)])
        self.channel(None, [143215547], [(0, 2.26), (2660, 3.9)], 'shalashnya')
        self.channel('Половинка', [140483129], [(0, 2.58), (3700, 4.38)])
        self.channel(None, [140487436], 2.38)

    def vereino(self):
        # Ниже устья Шушпанки старые меандры сохранились в виде
        # нескольких отдельных плёсов. Между ними луг и заросшие канавы.
        remnant = [
            [(-24549, 6365), (-24528, 6365), (-24515, 6370), (-24498, 6377),
                (-24487, 6394), (-24481, 6407), (-24467, 6413), (-24460, 6407),
                (-24454, 6396), (-24456, 6374), (-24449, 6369), (-24432, 6373)],
            [(-24410, 6382), (-24400, 6405), (-24401, 6423), (-24396, 6432),
                (-24389, 6443), (-24392, 6455), (-24400, 6460), (-24420, 6458),
                (-24416, 6469), (-24409, 6477), (-24381, 6480), (-24360, 6480),
                (-24340, 6474), (-24320, 6465), (-24304, 6463), (-24295, 6465),
                (-24292, 6474), (-24297, 6482), (-24321, 6486), (-24329, 6493),
                (-24333, 6503)],
            [(-24335, 6536), (-24321, 6541), (-24303, 6534), (-24280, 6524),
                (-24265, 6516), (-24249, 6517), (-24228, 6522), (-24208, 6535),
                (-24206, 6550), (-24216, 6561), (-24224, 6574), (-24243, 6583),
                (-24253, 6593), (-24250, 6603), (-24235, 6606)]
        ]
        for i, points in enumerate(remnant):
            widths = [6.7, 7.82, 7.36]
            levels = [-7.58, -7.94, -8.02]
            shape = LineString(points).buffer(widths[i] / 2, quad_segs=4)
            self.add(f'lake-vereino-{i}', 'lake', shape, levels[i], step=9.)
        pools = [
            [(-22703, 6625), (-22686, 6645), (-22678, 6724), (-22676, 6781),
                (-22667, 6834), (-22670, 6890), (-22664, 6935), (-22653, 6937),
                (-22653, 6908), (-22658, 6850), (-22659, 6812), (-22664, 6735),
                (-22684, 6638)],
            [(-22188, 7085), (-22182, 7082), (-22174, 7086), (-22164, 7084),
                (-22161, 7089), (-22161, 7094), (-22168, 7093), (-22172, 7092),
                (-22181, 7096), (-22186, 7095)]
        ]
        for i, (points, level) in enumerate(zip(pools, [-9.38, -7.23])):
            self.add(f'lake-vereino-{i+3}', 'lake', soften(Polygon(points), 6.), level)

        # У дамбы виден малый отвод. Уровень на коротком мосту ниже
        # зеркала пруда, дальняя часть русла скрыта в подпоре Чусовой.
        reed = Polygon(
            [(-21887, 7087), (-21878, 7074), (-21867, 7070), (-21863, 7063),
             (-21842, 7067), (-21825, 7064), (-21801, 7052), (-21774, 7047),
             (-21757, 7046), (-21746, 7057), (-21886, 7102)])
        self.areas[690234828] = self.areas[690234828].difference(soften(reed, 6.))
        self.lines[690234829] = LineString([
            self.lines[690234829].coords[0], (-22174, 7104), (-22177, 7115),
            (-22181, 7126), (-22185, 7132), (-22191, 7136.5), (-22197, 7141),
            (-22203, 7144), (-22211, 7143), (-22224, 7147), (-22232, 7155),
            (-22238, 7154), (-22248, 7148), (-22263, 7157), (-22276, 7161),
            self.lines[690234829].coords[-1]])
        self.channel(None, [711594205, 690234829],
                     [(-398, 2.15), (-115, 2.63), (-55, 3.3), (0, 3.67), (55, 4.1),
                      (100, 4.57), (145, 5.5), (190, 6.94)], 'chus',
                     [(-398, 27.52), (-345, 17.33), (-280, 6.47), (-230, .54),
                      (-155, -4.57), (-72, -6.64), (-55, -7.08), (1, -7.08),
                      (35, -7.61), (55.6, -7.92), (91, -8.77), (136, -9.47),
                      (147, -9.54)], ref=690234829, pond=690234828, tag='vereino')

        # Пруд перед лесной дорогой. Не соединяем через дорогу две
        # площадки открытой воды. Выход расположен точно под насыпью.
        self.areas['kulikovka-pond'] = soften(Polygon(
            [(-15647, 8715), (-15644, 8714), (-15637, 8720), (-15632, 8725),
             (-15628, 8729), (-15624, 8732), (-15624, 8741), (-15627, 8750),
             (-15631, 8755), (-15640, 8762), (-15645, 8766), (-15648, 8777),
             (-15660, 8780), (-15667, 8778), (-15673, 8782), (-15682, 8783),
             (-15687, 8785), (-15699, 8790), (-15706, 8794), (-15714, 8799),
             (-15726, 8807), (-15739, 8812), (-15731, 8802), (-15718, 8793),
             (-15708, 8786), (-15701, 8783), (-15698, 8775), (-15695, 8764),
             (-15692, 8761), (-15680, 8759), (-15678, 8753), (-15687, 8749),
             (-15687, 8744), (-15678, 8748), (-15671, 8752), (-15667, 8747),
             (-15670, 8739), (-15684, 8743), (-15686, 8740), (-15680, 8736),
             (-15673, 8736), (-15664, 8730), (-15658, 8740), (-15654, 8738),
             (-15651, 8731), (-15650, 8724)]), 7., .11)
        self.channel('Куликовка', [121042591],
                     [(0, 2.15), (2470, 2.6), (4450, 3.05), (5120, 3.27),
                      (5217, 6.15), (5283, 3.8), (5330, 4.05), (6090, 3.6), (6651, 3.)],
                     'kulikovka',
                     [(0, 110.92), (627, 87.57), (1160, 70.33), (1730, 63.02),
                      (2480, 57.21), (2940, 54.19), (3350, 52.73), (3660, 50.14),
                      (4070, 47.2), (4480, 40.66), (4740, 38.62), (4950, 36.49),
                      (5060, 35.56), (5213, 35.56), (5232, 35.28), (5283, 35.02),
                      (5650, 34.22), (5995, 33.14), (6180, 32.93), (6400, 32.34)],
                     pond='kulikovka-pond', tag='kulikovka-head')

        # Выше верхнего узла OSM 143215563 русло различимо на снимках.
        # К старой части присоединяем по исходной точке и её уровню.
        head = self.path / 'review/tracks/a/shalash.json'
        self.lines['shalash-head'] = LineString(json.loads(head.read_text('utf-8-sig')))
        self.channel('Шалашня', ['shalash-head'], [(0, 2.11), (946, 2.27), (2100, 2.7),
                     (3720, 3.0), (4220, 2.91), (4678, 2.56)], 'shalashnya',
                     [(0, 61.8), (478, 54.62), (848, 49.4), (1170, 40.48),
                      (1470, 36.92), (1890, 34.16), (2290, 30.87), (2690, 25.76),
                      (2940, 23.54), (3270, 22.36), (3480, 21.71), (3776.23, 20.35),
                      (4165, 17.82), (4440, 16.88), (4550, 16.42)])

    def western_valleys(self):
        # В OSM верховья Беловской и долина Косогорки отсутствуют.
        # Направления и притоки по карте Яндекса, опушка на снимках
        # Google, русло под лесом приближённо по низкой части долины.
        grove = Polygon(
            [(-52326, 2380), (-52324, 2371), (-52319, 2359), (-52310, 2363),
             (-52305, 2370), (-52298, 2378), (-52290, 2383), (-52289, 2388),
             (-52292, 2392), (-52288, 2401), (-52292, 2412), (-52296, 2420),
             (-52300, 2428), (-52302, 2422), (-52306, 2410), (-52309, 2405),
             (-52314, 2400), (-52317, 2393), (-52324, 2388)])
        self.add('lake-kosogor', 'lake', soften(grove, 5.), 33.82)
        self.areas['kosogorka-pond'] = soften(Polygon(
            [(-52796, 3527), (-52786, 3518), (-52779, 3499), (-52775, 3493),
             (-52767, 3489), (-52767, 3471), (-52754, 3472), (-52748, 3445),
             (-52738, 3446), (-52721, 3452), (-52732, 3461), (-52748, 3474),
             (-52748, 3486), (-52743, 3504), (-52745, 3521), (-52758, 3540),
             (-52755, 3546), (-52759, 3556), (-52766, 3559), (-52770, 3557),
             (-52776, 3550), (-52782, 3544), (-52789, 3541)]), 6., .1)
        self.lines['kosogorka'] = LineString(
            [(-50384, 3091), (-50459, 3212), (-50590, 3353), (-50761, 3434),
             (-51008, 3545), (-51194, 3651), (-51295, 3716), (-51542, 3746),
             (-51893, 3827), (-51952, 3821), (-52023, 3826), (-52086, 3822),
             (-52140, 3793), (-52161, 3787), (-52183, 3774), (-52210, 3753),
             (-52258, 3722), (-52289, 3698), (-52315, 3670), (-52341, 3664),
             (-52368, 3653), (-52403, 3640), (-52434, 3623), (-52464, 3615),
             (-52495, 3615), (-52516, 3612), (-52529, 3606), (-52548, 3599),
             (-52564, 3570), (-52590, 3568), (-52613, 3544), (-52634, 3511),
             (-52660, 3505), (-52685, 3483), (-52706, 3461), (-52724, 3453),
             (-52741, 3457), (-52750, 3484), (-52756, 3518), (-52761, 3544),
             (-52769, 3559), (-52796, 3574), (-52881, 3640), (-52977, 3711),
             (-53068, 3857), (-53208, 3958), (-53370, 3968), (-53541, 3953),
             (-53707, 3877), (-53803, 3772), (-53934, 3595), (-54075, 3444),
             (-54231, 3227)])
        self.channel('Косогорка', ['kosogorka'],
                     [(0, 1.72), (1680, 2.07), (2370, 2.23), (2660, 2.46),
                      (2960, 2.54), (4120, 3.4)],
                     knots=[(0, 126.3), (330, 104.8), (773, 80.5), (1100, 61.5),
                            (1350, 51.9), (1620, 39.31), (1739, 34.5), (1869, 30.62),
                            (2022, 27.65), (2190, 23.32), (2325, 22.17), (2400, 21.9),
                            (2520, 19.84), (2590, 17.95), (2690, 16.48), (2822, 16.48),
                            (2860, 15.42), (2960, 13.33), (3080, 10.92), (3200, 8.51),
                            (3424, 5.48), (3540, 4.32), (3780, 3.43), (4070, 2.64),
                            (4530, .82), (4777, -.68)],
                     pond='kosogorka-pond', edits=[(125, 1310, None), (3020, 3410, None)])
        self.lines['kosogorka-s'] = LineString(
            [(-51784, 4936), (-51920, 4931), (-52206, 4991), (-52348, 4971),
             (-52604, 4885), (-52765, 4754), (-52796, 4658), (-52796, 4522),
             (-52811, 4417), (-52891, 4301), (-52992, 4205), (-53078, 4079),
             (-53208, 3958)])
        self.channel(None, ['kosogorka-s'], [(0, 1.66), (2003, 2.13)], 'kosogorka',
                     [(0, 74.2), (350, 53.42), (754, 48.16), (1000, 38.57),
                      (1290, 24.13), (1440, 17.14), (1553, 13.28), (1710, 10.56),
                      (1900, 7.6)])
        self.lines['kosogorka-e'] = LineString(
            [(-51411, 4462), (-51537, 4376), (-51789, 4235), (-51975, 4089),
             (-52056, 3903), (-52086, 3822)])
        self.channel(None, ['kosogorka-e'], 1.85, 'kosogorka',
                     [(0, 77.22), (410, 59.54), (692, 41.24), (890, 31.48)])
        self.lines['kosogorka-n'] = LineString(
            [(-52478, 3091), (-52660, 3278), (-52710, 3338), (-52730, 3439),
             (-52750, 3484)])
        self.channel(None, ['kosogorka-n'], 1.72, 'kosogorka',
                     [(0, 50.2), (172, 37.06), (265, 29.17), (351, 25.11),
                      (435, 19.33), (468, 16.48)])

        self.lines['belovskaya'] = LineString(
            [(-51194, 12635), (-51557, 12468), (-51673, 12403), (-51970, 12266),
             (-52217, 12120), (-52398, 11979), (-52488, 11903), (-52619, 11842),
             (-52780, 11782), (-52927, 11640), (-52957, 11534), (-52922, 11327),
             (-52932, 11135), (-53032, 10984), (-53158, 10893), (-53324, 10822),
             (-53425, 10777), (-53541, 10696), (-53707, 10520), (-53752, 10388),
             (-53949, 10292), (-54100, 10237), (-54246, 10196), (-54427, 10075),
             (-54518, 9959)])
        self.channel('Беловская', ['belovskaya'], [(0, 1.83), (2525, 2.43), (4200, 3.3)],
                     knots=[(0, 80.9), (585, 63.84), (1130, 53.21), (1375, 47.07),
                            (1493, 44.89), (1850, 38.1), (2280, 29.61), (2526, 23.55),
                            (3154, 20.21), (3600, 17.36), (4060, 14.71), (4580, 10.32)],
                     edits=[(380, 1320, None), (1700, 2490, None), (2560, 3930, None)])
        self.lines['belovskaya-n'] = LineString(
            [(-50610, 10242), (-50802, 10434), (-51003, 10570), (-51188.7, 10706),
             (-51406, 10732), (-51698, 10726), (-51909, 10711), (-52060, 10747),
             (-52171, 10802), (-52312, 10913), (-52450, 11080), (-52516, 11169),
             (-52597, 11191), (-52659, 11191), (-52786, 11181), (-52932, 11135)])
        self.channel(None, ['belovskaya-n'], [(0, 1.71), (740, 2.07), (2683, 2.41)],
                     'belovskaya', [(0, 94.31), (352, 84.07), (744, 67.74), (1220, 60.79),
                                     (1540, 51.68), (1850, 48.21), (2040, 44.71), (2260, 36.67),
                                     (2340, 31.02), (2529, 27.64)])
        self.lines['belovskaya-e'] = LineString(
            [(-51225, 11580), (-51668, 11570), (-51854, 11580), (-52015, 11615),
             (-52202, 11696), (-52398, 11852), (-52488, 11903)])
        self.channel(None, ['belovskaya-e'], 1.94, 'belovskaya',
                     [(0, 94.53), (400, 81.7), (770, 65.44), (1190, 51.28)],
                     edits=[(411, 1230, None)])
        self.lines['belovskaya-s'] = LineString(
            [(-52227, 12832), (-52519, 12590), (-52559, 12474), (-52549, 12357),
             (-52428, 12201), (-52403, 12085), (-52398, 11979)])
        self.channel(None, ['belovskaya-s'], 1.89, 'belovskaya',
                     [(0, 86.14), (435, 68.9), (835, 55.44)])

    def write(self, path):
        Path(path).write_text(json.dumps(self.rows, ensure_ascii=False, separators=(',', ':')) + '\n',
                              encoding='utf-8')



# На четырёх лесных притоках ось оцифрована ломаной поверх отрогов.
# Границы перемещения в метрах по исходной оси. Вне этих отрезков
# сохраняются привязки OSM, в том числе все мосты и устья.
VALLEYS = {121042599: [(620, 3400), (7140, 12300)],
           121042607: [(1140, 9520)], 139158472: [(410, 4920)],
           143215563: [(1990, 3840)]}


def valley(line, elev, key, ranges=None):
    from scipy.ndimage import minimum_filter, gaussian_filter, gaussian_filter1d, distance_transform_edt
    from shapely.ops import substring
    from skimage.graph import route_through_array

    # Начальный отрезок Гремучей на карте идёт вверх через водораздел
    # с набором 25 м. Видимое русло начинаем на восточном склоне.
    prev = 1140 if key == 121042607 else 0
    pieces = []
    for start, end in (ranges or VALLEYS[key]):
        part = substring(line, start, end)
        left, top, right, bottom = part.bounds
        x, z = np.meshgrid(np.arange(left - 495, right + 500, 18.),
                           np.arange(top - 495, bottom + 500, 18.))
        terrain = gaussian_filter(elev(np.c_[x.ravel(), z.ravel()]).reshape(x.shape), 1.1)
        rise = terrain - minimum_filter(terrain, 23)
        xy, _ = samples(part, 6.)
        uv = np.rint((xy[:, ::-1] - [z[0, 0], x[0, 0]]) / 18.).astype(int)
        mask = np.ones(x.shape, bool)
        mask[tuple(uv.T)] = False
        d = distance_transform_edt(mask) * 18.
        # Поиск дна, близкого к известному ходу долины, на полосе DEM.
        cost = 1. + .85 * (d / 107) ** 1.45 + .21 * rise + .023 * np.maximum(rise - 7., 0.) ** 2
        cost[d > 437.] = np.inf
        index, _ = route_through_array(cost, tuple(uv[0]), tuple(uv[-1]), fully_connected=True)
        ij = tuple(np.asarray(index).T)
        path = gaussian_filter1d(np.c_[x[ij], z[ij]], 1.03, axis=0, mode='nearest')
        path[0], path[-1] = xy[0], xy[-1]
        if start > prev:
            pieces.extend(substring(line, prev, start).coords[:-1])
        pieces.extend(LineString(path).simplify(2.5).coords[:-1])
        prev = end
    pieces.extend(substring(line, prev, line.length).coords)
    return LineString(pieces)


def refine(axis, elev, key, edits):
    """Изменить фрагмент оси, сохранив километраж действующих переправ."""
    from shapely.ops import substring
    pieces, actual, original = [], [0.], [0.]

    def append(piece, end):
        pieces.extend(piece.coords[:-1])
        actual.append(actual[-1] + piece.length)
        original.append(end)

    for start, end, points in edits:
        if start > original[-1]:
            append(substring(axis, original[-1], start), start)
        part = substring(axis, start, end)
        if points is None:
            segment = valley(part, elev, key, [(0, part.length)])
        else:
            segment = LineString([part.coords[0], *points, part.coords[-1]])
        append(segment, end)
    if original[-1] < axis.length:
        append(substring(axis, original[-1], axis.length), axis.length)
    return LineString([*pieces, axis.coords[-1]]), actual, original


def tapered(axis, stations, widths):
    """Меняющаяся ширина с отдельными скруглениями на изгибах.

    Для устьев с сильным расширением ширина одного плёса может превышать
    диаметр меандра выше по течению. Сразу строим местные сечения.
    """
    points = np.asarray(sh.segmentize(axis.simplify(.08), 19.).coords)
    delta = np.diff(points, axis=0)
    length = np.hypot(*delta.T)
    direction = delta[:, ::-1] * [1., -1.] / np.maximum(length, .001)[:, None]
    radius = np.interp(np.r_[0., length.cumsum()], stations, widths) * .5
    left, right = direction * radius[:-1, None], direction * radius[1:, None]
    faces = np.stack([points[:-1] + left, points[1:] + right, points[1:] - right,
                      points[:-1] - left], axis=1)
    endcaps = sh.buffer(sh.points(points), radius, quad_segs=5)
    return sh.union_all(np.r_[sh.polygons(faces), endcaps])


if __name__ == '__main__':
    import argparse
    parser = argparse.ArgumentParser(description='Подготовить западную гидрографию Чусового')
    parser.add_argument('work', type=Path, help='Каталог с выгрузками OSM, DEM и снимками Sentinel-2')
    parser.add_argument('--out', type=Path, default=WATER_FILE)
    args = parser.parse_args()
    model = Survey(args.work)
    model.network()
    model.write(args.out)
