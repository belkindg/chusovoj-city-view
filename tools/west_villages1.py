"""Подготовить застройку деревень на запад от Чусового.

Запуск из корня проекта: python tools/west_villages1.py путь/к/overpass.osm
Нужны контуры OpenStreetMap из общей выгрузки запада и src/west_roads.json.
Создаёт plan и views, проверочные пути сохраняет рядом с рабочими файлами.
Обмеры в west_villages1_trace.py. Растровые подложки в поставку не входят.
"""

from collections import Counter
from math import cos, sin, radians, pi, sqrt, atan2, degrees
from pathlib import Path
from random import Random
import json
import sys
from xml.etree import ElementTree

import numpy as np
from shapely.geometry import LineString, Point, Polygon, box
from shapely.geometry.polygon import orient
from shapely.ops import unary_union, substring
from shapely.strtree import STRtree

from west_villages1_trace import TRACES
from west_villages1_review import review

ROOT = Path(__file__).resolve().parents[1]
WORK = ROOT / '.build' / 'dec24-west' / 'villages1'
SRC = ROOT / 'src'
DOMESTIC = {'house', 'cottage', 'block', 'public', 'shop'}
array = np.asarray


def save(path, value, indent=None):
    path.write_text(json.dumps(value, ensure_ascii=False, separators=(',', ':'), indent=indent) + '\n', 'utf8')


def coord(lon, lat):
    return (float(lon) - 57.808) * 58666, (58.29225 - float(lat)) * 111387


def polygons(source):
    root = ElementTree.parse(source).getroot()
    xy = {n.get('id'): coord(n.get('lon'), n.get('lat')) for n in root.findall('node')}
    result = {}
    for node in root.findall('way'):
        tags = {t.get('k'): t.get('v') for t in node.findall('tag')}
        if 'building' in tags or node.get('id') == '42452304':
            result[node.get('id')] = (Polygon([xy[n.get('ref')] for n in node.findall('nd')]), tags)
    return result


def shell(poly):
    return list(orient(poly, sign=1).exterior.coords)[:-1]


def rectangle(x, z, length, depth, angle):
    a = radians(angle)
    return Polygon([(x + u*cos(a) - v*sin(a), z + u*sin(a) + v*cos(a))
                    for u, v in ((-length/2, -depth/2), (length/2, -depth/2),
                                 (length/2, depth/2), (-length/2, depth/2))])


def parts(geom, kind):
    if geom.is_empty:
        return
    if geom.geom_type == kind:
        yield geom
    elif hasattr(geom, 'geoms'):
        for sub in geom.geoms:
            yield from parts(sub, kind)


def edges(points):
    for i, p in enumerate(points):
        a, b = array(p), array(points[(i+1) % len(points)])
        dx, dz = b-a
        length = np.hypot(dx, dz)
        yield i, length, (a+b)/2, array([dz, -dx])/max(length, 1e-6)


# Наблюдаемый тон крыши отделён от предполагаемой отделки стен.
# Стена сруба и цвет старой обшивки вне панорам восстановлены приблизительно.
ROOFS = {
    'tin': '#a9afb1', 'ash': '#817d75', 'slate': '#767575', 'old': '#746152',
    'rust': '#8b5540', 'brown': '#634037', 'red': '#a73428', 'wine': '#763033',
    'grey': '#596065', 'blue': '#426893', 'cobalt': '#294a8c', 'sky': '#7a9dad',
    'green': '#396855', 'pine': '#395347', 'dark': '#3f474a', 'white': '#d2d1c9',
}
WALLS = {
    'house': ['#9b7251', '#b7916d', '#856048', '#926f58', '#956a4d', '#957e65'],
    'cottage': ['#dbc9ad', '#c5b180', '#ddc49c', '#afb7ae', '#ceb598', '#bfb599'],
    'block': ['#d4c7a4', '#ae9d85', '#c5ad95', '#cfbc95'],
    'public': ['#ccbead', '#d1c4b2', '#c0ad93'],
    'greenhouse': ['#adb9b2'],
    'garage': ['#8c8c83', '#a49f96', '#827a63', '#7f8781'],
    'out': ['#78604a', '#90745b', '#766356', '#795f46', '#867b70'],
}
YARD_COLOURS = {
    'picket': ['#aa8e66', '#769488', '#8e785d', '#9e927c'],
    'wood': ['#8a6e54', '#806852', '#927557', '#866e53'],
    'metal': ['#66433b', '#546a58', '#546471', '#747473', '#673538'],
}
HEIGHT = {'wire': 1.08, 'mesh': 1.35, 'picket': 1.16, 'wood': 1.58,
          'metal': 1.76, 'hedge': 1.26, 'stone': .64}


class Settlement:
    def __init__(self, tag, name, bounds, ways, network):
        self.tag, self.name, self.bounds = tag, name, bounds
        self.o = array(bounds[:2], dtype=float)
        self.seed = Random(tag)
        self.ways = ways
        self.plan = {k: [] for k in ('buildings', 'fences', 'wickets', 'plots', 'paths', 'roads', 'trees',
                                     'lamps', 'clear', 'grades', 'solids')}
        self.roads = []
        self.shapes = []
        self.plots, self.fences, self.paths = [], [], []
        self.groves, self.lights, self.cameras, self.walks = [], [], [], {}
        self.keep_open = []
        self.approaches = {}
        self.limits = box(*bounds)
        for name, width, surf, points, _ in network:
            line = LineString(array(points)-self.o)
            if self.limits.intersects(LineString(points)):
                self.roads.append((line, width, surf, name))

    def world(self, points):
        return np.round(array(points) + self.o, 2).tolist()

    def road(self, width, surface, points, name='', connect='both'):
        # Привязка начала/конца к оси ближайшего уже существующего проезда.
        points = list(points)
        for side, i in [('start', 0), ('end', -1)]:
            if connect in (side, 'both'):
                p = Point(points[i])
                rd = min((ln for ln, *_ in self.roads), key=p.distance)
                if p.distance(rd) < 18:
                    points[i] = rd.interpolate(rd.project(p)).coords[0]
        self.roads.append((LineString(points), width, surface, name))
        self.plan['roads'].append([name, width, surface, self.world(points)])

    def outline(self, geom, kind, roof, address='', *, id=None, **style):
        id = str(id or (self.tag + str(len(self.shapes)+1)))
        wall = style.pop('wall', None) or self.seed.choice(WALLS.get(kind, WALLS['out']))
        attrs = dict(kind=kind, id=id, village=self.name, wall=wall, roof=ROOFS.get(roof, roof))
        if address:
            attrs['address'] = address
        if kind in ('shed', 'garage') and 'shape' not in style:
            attrs['shape'] = 'shed'
        attrs.update(style)
        assert geom.is_valid and not geom.interiors and geom.area > 1, (id, geom.wkt)
        attrs['p'] = self.world(shell(geom))
        self.shapes.append(geom)
        self.plan['buildings'].append(attrs)

    def houses(self, kind, *rows):
        """(x, z, длина, глубина, угол вдоль длины, тон, адрес?, параметры?)."""
        for x, z, w, d, a, roof, *data in rows:
            style = data.pop() if data and isinstance(data[-1], dict) else {}
            self.outline(rectangle(x, z, w, d, a), kind, roof, *data, **style)

    def revise(self, key, *, box=None, roof=None, **attrs):
        # Индекс старого обмера привязан к названию деревни, OSM-ID передаём строкой.
        key = self.tag+str(key) if isinstance(key, int) else key
        i = next(i for i,h in enumerate(self.plan['buildings']) if h['id'] == key)
        h = self.plan['buildings'][i]
        if box is not None:
            self.shapes[i] = rectangle(*box)
            h['p'] = self.world(shell(self.shapes[i]))
        if roof:
            h['roof'] = ROOFS.get(roof, roof)
        h.update(attrs)

    def osm(self, changes, skip=()):
        # Два участка Перми-36 идут отдельной моделью. Основная площадка
        # и запас 5 м вокруг, второй участок на Дорожной, 38.
        museum = self.ways['42452304'][0].buffer(5)
        for id, (poly, tags) in self.ways.items():
            if 'building' not in tags or not self.limits.contains(poly.centroid):
                continue
            if id in ('1030344796', '1030344789') or id in skip or poly.intersects(museum):
                continue
            g = Polygon(array(poly.exterior.coords)-self.o)
            street, no = tags.get('addr:street'), tags.get('addr:housenumber')
            addr = f"{street}, {no}" if no and street else ''
            kind, roof, *detail = changes[id]
            style = dict(detail[0] if detail else {})
            if 'building:levels' in tags:
                style.setdefault('levels', int(tags['building:levels']))
            if 'point' in style:
                g = rectangle(*style.pop('point'))
            if 'delta' in style:
                g = Polygon(array(g.exterior.coords) + array(style.pop('delta')))
            self.outline(g, kind, roof, style.pop('address', addr), id=id, **style)

    def plot(self, kind, *areas):
        for a in areas:
            patch = rectangle(*a) if len(a) == 5 and isinstance(a[0], (float, int)) else Polygon(a)
            assert patch.is_valid and patch.area > 1, (kind, patch.wkt)
            self.plots.append((kind, patch))

    def fence(self, kind, *lines, colour=None, height=None):
        for points in lines:
            self.fences.append((kind, LineString(points), height or HEIGHT[kind],
                                colour or self.seed.choice(YARD_COLOURS.get(kind, [None]))))

    def path(self, width, *lines, style='d'):
        self.paths.extend((width, LineString(points), style) for points in lines)

    def grove(self, *groups, kind=None):
        """Центр скопления крон, радиус, количество и ориентир высоты."""
        for x, z, r, n, h in groups:
            self.groves.append((x, z, r, n, h, kind))

    def lamp(self, *points):
        self.lights.extend(points)

    def clear(self, *polygons):
        self.plan['clear'].extend(self.world(p) for p in polygons)

    def timber(self, width, *rows):
        for x1, z1, x2, z2 in rows:
            length = np.hypot(x2-x1,z2-z1)
            direction = degrees(atan2(z2-z1,x2-x1))
            stack = rectangle((x1+x2)*.5, (z1+z2)*.5, length, width, direction)
            self.keep_open.append(stack.buffer(.6))
            self.plan['solids'].append(self.world(shell(stack)))

    def grade(self, p, center, fade):
        self.plan['grades'].append(dict(p=self.world(p), min=self.world(center), dx=0, dz=0, fade=fade))

    def camera(self, tag, title, subtitle, pose, caption, aliases=(), source=None):
        self.cameras.append((tag, title, subtitle, pose, caption, aliases, source))

    def walk(self, name, *points):
        self.walks['villages1' + self.tag + name] = self.world(points)

    def entrances(self):
        # Подвести к крыльцу с открытой стороны дома. Не выбирать вход,
        # если к нему от проезда пришлось бы идти сквозь сарай или пристройку.
        solids = STRtree(self.shapes)
        for h, g in zip(self.plan['buildings'], self.shapes):
            if h['kind'] not in DOMESTIC or not h.get('entry', not h.get('custom')):
                continue
            length_limit = 160 if self.tag == 'kus' else 86
            best = None
            for i, length, center, normal in edges(shell(g)):
                if length < 4 or h.get('front', i) != i:
                    continue
                wall = Point(center)
                for rd, width, _, title in self.roads:
                    # При тесной застройке 2,7 м от двери уже попадают
                    # на проезжую часть. Прежний фильтр тогда выбирал
                    # дальний торец той же улицы или дорогу в соседний двор.
                    if rd.distance(wall) > length_limit+2.7:
                        continue
                    reach = min(2.7, max(.28, (rd.distance(wall)-width/2)*.61))
                    porch = Point(center+normal*reach)
                    distance = rd.distance(porch)
                    if distance > length_limit:
                        continue
                    target = rd.interpolate(rd.project(porch))
                    step = array(target.coords[0])-center
                    if step @ normal < width/2+min(.85*reach, .4+reach*.48):
                        continue
                    end = array(target.coords[0]) - (width/2-.09)*(step-normal*reach)/max(distance, .01)
                    line = LineString([center+normal*.2, porch, end])
                    front_penalty = 0 if h.get('address', '').split(',')[0] == title or not title else 1.6
                    score = line.length + front_penalty + (1-(step @ normal)/np.linalg.norm(step))*8
                    if best and score >= best[0]:
                        continue
                    if any(self.shapes[j] is not g for j in solids.query(line, predicate='dwithin', distance=1.35)):
                        continue
                    if line.intersects(g):
                        continue
                    best = (score, i, line, rd.distance(wall)-width/2)
            if best:
                _, h['front'], line, free = best
                if free < 1.85:
                    h['porch'] = round(min(h.get('porch',1.61), max(0,free-.16)), 2)
                width = 1.48 if h['kind'] in ('block', 'public', 'shop') else 1.04
                self.paths.append((width, line, 'g' if width > 1.1 else 'p'))
                self.approaches[h['id']] = line

    def landscape(self):
        # Размеры разрывов считаются от кромок дорог и троп, а не от их осей.
        road = unary_union([g.buffer(w/2+.17) for g, w, *_ in self.roads])
        walk = unary_union([g.buffer(w/2+.48) for w, g, _ in self.paths])
        footprints = unary_union(self.shapes)
        blocked = unary_union([road.buffer(.47), footprints.buffer(1.26)])
        drawn = []
        for kind, line, h, colour in self.fences:
            for fence in parts(line.difference(blocked), 'LineString'):
                tail = [h, colour] if colour else [h]
                if fence.length < 1.5:
                    continue
                leftovers = list(parts(fence.difference(walk), 'LineString'))
                for part in leftovers:
                    if part.length > 1.22:
                        drawn.append(part)
                        self.plan['fences'].append([kind, self.world(part.coords), *tail])
                if kind in ('hedge', 'wire', 'stone') or len(leftovers) < 2:
                    continue
                for cut in parts(fence.intersection(walk), 'LineString'):
                    if not 1.3 < cut.length < 4.6:
                        continue
                    ends = (cut.coords[0], cut.coords[-1])
                    if all(any(seg.distance(Point(p)) < .04 and seg.length > 1.22 for seg in leftovers) for p in ends):
                        self.plan['wickets'].append([kind, self.world(ends), *tail])
        beds = []
        for kind, patch in self.plots:
            # Дворовое покрытие доходит под дорогу. Иначе между
            # асфальтом АЗС и полосой движения остаётся щель с травой.
            geom = patch.difference(road) if kind in ('beds', 'court') else patch
            for piece in parts(geom, 'Polygon'):
                if piece.area > 3:
                    self.plan['plots'].append([kind, self.world(shell(piece))])
            if kind in ('beds', 'court', 'parking', 'concrete', 'asphalt', 'gravel', 'soil', 'sand'):
                beds.append(geom)
        self.plan['paths'] = [[w, self.world(g.coords), t] for w, g, t in self.paths if g.length > .1]
        exclude = unary_union([road.buffer(.39), walk.buffer(.41), footprints.buffer(1.5),
                               unary_union(drawn).buffer(.42), unary_union(beds).buffer(.22)] + self.keep_open)
        for point in self.lights:
            if exclude.distance(Point(point[:2])) > .2:
                self.plan['lamps'].append([*self.world(point[:2]), point[2] if len(point) > 2 else 6.6])
        for x, z, radius, count, height, species in self.groves:
            for _ in range(count):
                for attempt in range(9 if radius else 1):
                    az = self.seed.random()*pi*2
                    r = sqrt(self.seed.random())*radius
                    q = Point(x+cos(az)*r, z+sin(az)*r)
                    if exclude.distance(q) < height*.085:
                        continue
                    p = self.world(q.coords[0])
                    if any((p[0]-u)**2 + (p[1]-v)**2 < (.17*(height+h))**2
                           for u, v, h, *_ in self.plan['trees']):
                        continue
                    kind = species if species is not None else self.seed.choice([0, 0, 1, 3, 3, 5])
                    self.plan['trees'].append([*p, round(height*self.seed.uniform(.82, 1.12), 2), kind,
                                               self.seed.randrange(6)])
                    break

    def views(self):
        result = []
        for tag, title, subtitle, pose, caption, aliases, source in self.cameras:
            x, z = self.world(pose[:2])
            if not source:
                ll = f'{58.29225-z/111387:.6f}%2C{57.808+x/58666:.6f}'
                source = f'https://www.google.com/maps/@?api=1&map_action=map&center={ll}&zoom=18&basemap=satellite'
            result.append(dict(tag='villages1'+self.tag+tag, title=title, subtitle=subtitle,
                               aliases=aliases, pose=[x, z, *pose[2:]], source=source, caption=caption))
        return result

    def check(self):
        for i, geom in enumerate(self.shapes):
            h = self.plan['buildings'][i]
            for j in range(i):
                if geom.intersection(self.shapes[j]).area > .12:
                    print(self.tag, 'overlap', h['id'], self.plan['buildings'][j]['id'],
                          round(geom.intersection(self.shapes[j]).area, 1))
            for g, width, _, name in self.roads:
                if geom.distance(g) < width/2+.34:
                    print(self.tag, 'road', h['id'], name, round(geom.distance(g)-width/2, 1))
        print(self.name, Counter(h['kind'] for h in self.plan['buildings']), 'entrances', len(self.approaches))


def compile_villages(source, check=True):
    ways = polygons(source)
    network = json.loads((SRC/'west_roads.json').read_text('utf8'))['roads']
    villages = []
    for tag, name, bounds, trace in TRACES:
        v = Settlement(tag, name, bounds, ways, network)
        trace(v)
        review(v)
        v.entrances()
        v.landscape()
        if check:
            v.check()
        villages.append(v)
    return villages


if __name__ == '__main__':
    WORK.mkdir(parents=True, exist_ok=True)
    villages = compile_villages(sys.argv[1] if len(sys.argv) > 1 else WORK.parent/'data'/'overpass.osm')
    plan = {key: [row for v in villages for row in v.plan[key]] for key in villages[0].plan}
    views = [camera for v in villages for camera in v.views()]
    walks = {k: p for v in villages for k, p in v.walks.items()}
    save(SRC/'west_villages1_plan.json', plan)
    save(SRC/'west_villages1_views.json', views, 1)
    save(WORK/'walk.json', walks)
    print({k:len(v) for k, v in plan.items()})
