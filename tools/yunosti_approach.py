"""Rebuild the compact junction contours for Yunosti from the prepared OSM snapshot.
Run from the project root with python tools/yunosti_approach.py. Offsets in metres
on the same city plane as the southern abutment and the 129 km platforms.
"""
import json
from pathlib import Path

from shapely import LineString, Polygon, BufferJoinStyle, unary_union, orient_polygons
from shapely.ops import substring

ROOT = Path(__file__).resolve().parents[1]
roads = json.loads((ROOT / '.build/city.json').read_text('utf8'))['roads']


def original(x, z):
    p = next(row[5] for row in roads if row[5][:2] == [x, z])
    return LineString(zip(p[::2], p[1::2]))


def ribbon(line, radius):
    return line.buffer(radius, quad_segs=4, cap_style='flat', join_style=BufferJoinStyle.round)


def points(seq):
    return [[round(x, 3), round(z, 3)] for x, z in seq]


def contours(p):
    return [points(loop.coords[:-1]) for loop in (p.exterior, *p.interiors)]


def rounded(poly, d):
    return poly.buffer(d, quad_segs=5).buffer(-d, quad_segs=5).simplify(.065)


# Follow the photographed curve rather than a pair of sharp bends at the OSM
# nodes. The red-roofed premises and the central green are outside the paving.
turn = [(187.65,907.2),(193.1,930.6),(196.9,946.3),(200.1,956.6),
        (204.4,965.4),(210.7,973.45),(218.8,981.9),(228.1,988.0),
        (237.6,991.88),(248.4,994.15),(260.5,994.83),(271.88,994.07),
        (282.55,993.02),(291.84,992.36)]
ring = [(203,846.1),(192.7,858.6),(186.3,870.5),(184.4,880.4),
        (184,890.8), *turn]
west = [(184,890.8),(180.8,883.6),(177.2,877.6),(171.4,872.5),(163.6,869.5),
        (155.1,867.6),(146.7,867.0),(136.1,868.6),(120.5,872.8)]
cross = [(146.7,867.0),(156.5,864.3),(168.8,859.4),(180.2,854.7),
         (192.8,850.2),(203,846.1),(218,835.1),(244.1,815.8),(255.4,807.3),
         (263.5,802.5),(270.9,799.0),(278.2,797.9),(284.6,798.2)]
east = list(original(741.7,857.5).coords)[-19:][::-1]
east = [p for p in east if p[0] < 400]
east.append((393.0,857.23))
off = list(original(752.9,681.3).coords)[-7:][::-1]
feeder = [(197.8,951.7),(198.6,955.8),(189.2,976.0),(191.3,990.56)]
side = [(189.2,976),(178.6,982),(162.7,988.68)]
arms = [(ring,3.77),(west,3.67),(cross,3.75),(east,3.71),(off[:5],3.04),
        (feeder,3.17),(side,2.43)]
# The bell mouth is open between two metal barriers. The north line has a
# long radius. The old narrow fork on the bank stopped several metres short.
bell = Polygon([(246,990.72),(257,990.5),(268,988.6),(274.2,985.5),
                (279,980.1),(282.3,973.7),(284.3,966.9),(285.45,960),
                (286.6,954.9),(289.6,1020.3),(287.1,1012.8),(284.1,1007.2),
                (279.2,1002.2),(270,999),(259,998.3),(249,997.9)])
bays = [Polygon([(158.1,860.7),(163.1,855.9),(171,851.8),(181.5,847.1),(192.5,844.9),(197.2,846.3),(176,859.2)]),
        Polygon([(183.65,854.4),(197.5,848.5),(189,867.4),(174.8,866.5),(161,864.7)]),
        Polygon([(282.4,795.7),(290.3,789.5),(294.8,803.9),(286.5,802.0)])]
area = rounded(unary_union([ribbon(LineString(p),w) for p,w in arms] + [bell,*bays]),4.5)
assert area.geom_type == 'Polygon' and area.is_valid
# The duplicate strip of OSM asphalt at the old line is clipped once.
# Every mask is convex with a positive signed area for outsideCrossingMasks.
masks = []


def mask(line, w, extend=.18):
    for a,b in zip(line.coords, list(line.coords)[1:]):
        p = ribbon(LineString([a,b]),w).buffer(extend, join_style='mitre')
        masks.append(points(orient_polygons(p).exterior.coords[:-1]))


for start,end,w in [((198.6,955.8),(291.8,992.4),3.1),((184,890.8),(203,846.1),3.1),
                    ((184,890.8),(198.6,955.8),3.1),((146.7,867),(184,890.8),3.2),
                    ((203,846.1),(146.7,867),3.1),((284.6,798.2),(203,846.1),3.42)]:
    ln = next(LineString(zip(a[5][::2],a[5][1::2])) for a in roads
              if a[5][:2]==list(start) and a[5][-2:]==list(end))
    mask(ln,w)
# A path underneath the elevated roadway has its own mask and stays at its
# own height. The railway and street beneath the railway viaduct are excluded.
mask(LineString([(277.61,834),(291.84,992.36),(294.27,1027.86),(301.13,1265.35)]),7.94)
mask(LineString([(302.22,1321.52),(303.29,1379.63)]),6.27)
mask(substring(original(430.5,1906.5),4.22,200),2.84,.03)
# The five stairways have separate treads and terrain under their runs.
for start,end in [((254.07,858.53),(272.15,858.45)),((287.45,857.72),(303.86,856.76)),
                  ((279.4,1035.1),(288.78,1028.24)),((302.95,1027.58),(312,1025.56)),
                  ((303.34,1103.95),(315.14,1106.76))]:
    mask(LineString([start,end]),.82)
# A long diagonal from the old footway cut through the two lowest treads.
# The replacement follows the actual height along both margins.
mask(LineString([(262,1041.8),(281.2,1033.6)]),.73)
assert all(117 < x < 515 and 750 < z < 1982 for p in masks for x,z in p)
out = dict(bend=contours(area), masks=masks,
           loop=ring, west=west, cross=cross, east=east, branch=off[:5])
(ROOT / 'src/newtown_yunosti_approach.json').write_text(json.dumps(out,ensure_ascii=False,separators=(',',':'))+'\n','utf8')
print('Junction', round(area.area), 'm2, rings', len(out['bend']), 'masks',len(out['masks']))
