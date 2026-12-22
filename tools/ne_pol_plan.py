"""Rebuild src/ne_pol_plan.json. Both viewers read only the checked-in result.

Use Python 3 with NumPy and Shapely 2. Run after the terrain and railway
exports in .build/dec21-settlements. Inputs beside levels.py are rail/pit.json
and pol/half.osm (21 December 2026 extract from
https://api.openstreetmap.org/api/0.6/map?bbox=57.995,58.328,58.043,58.353 ).

Coordinates in the working survey start at (12000,-5500), east and south in
metres. Measured houses use [east,south,frontage,depth,street bearing,roof].
Outline IDs 0,1,2 stand for ways 402047545,1450756803,1455843709.
Other main IDs are the last two digits of 15243470XX. The single detached
house on Zhdanova with a cadastral footprint uses way 1524347008.
"""

from pathlib import Path
import random
import json
import collections
import sys
from math import sin, cos, pi, radians
import xml.etree.ElementTree as ET
import numpy as np
from shapely.ops import unary_union, nearest_points
from shapely.geometry import Point, Polygon, LineString, box
from shapely.geometry.polygon import orient
from shapely import STRtree
from shapely.affinity import translate

R = Path(__file__).resolve().parents[1]
G = R / ".build" / "dec21-settlements" / "pol"
S = R / "src"
sys.path.insert(0, str(G.parent))
from levels import at  # noqa: E402


def rawWays():
    root = ET.parse(G / "half.osm").getroot()
    points = {
        n.attrib["id"]: ((float(n.attrib["lon"]) - 57.808) * 58666, (58.29225 - float(n.attrib["lat"])) * 111387)
        for n in root.iter("node")
    }
    return {
        w.attrib["id"]: (
            {t.attrib["k"]: t.attrib["v"] for t in w.findall("tag")},
            [points[n.attrib["ref"]] for n in w.findall("nd")],
        )
        for w in root.iter("way")
    }


ways = rawWays()
roads = {k: (t, LineString(p)) for k, (t, p) in ways.items() if "highway" in t and len(p) >= 2}
buildingRefs = {"402047545", "1450756803", "1455843709"} | {f"15243470{i:02d}" for i in range(3, 26) if i != 12}
buildings = {k: (t, Polygon(p).buffer(0)) for k, (t, p) in ways.items() if k in buildingRefs}
missing = buildingRefs - set(buildings)
if missing:
    raise ValueError(f"Footprints missing from OSM extract: {missing}")


def local(g):
    return translate(g, xoff=-12000, yoff=5500)


def elev(x, z):
    return float(at(x + 12000, z - 5500))


def pts(c):
    return [[round(x + 12000, 2), round(z - 5500, 2)] for x, z in c]


def line(t):
    return LineString(np.array(list(map(float, t.split()))).reshape(-1, 2))


def ring(p):
    return pts(orient(p).exterior.coords[:-1])


def segments(g):
    if g.is_empty:
        return
    if isinstance(g, LineString):
        yield g
    elif hasattr(g, "geoms"):
        for m in g.geoms:
            yield from segments(m)


def U(a):
    t = radians(a)
    return np.array([cos(t), sin(t)]), np.array([sin(t), -cos(t)])


def block(x, z, w, d, a=0):
    u, n = U(a)
    p = [x, z]
    return Polygon([p + u * w * i + n * d * j for i, j in [(-0.5, 0.5), (0.5, 0.5), (0.5, -0.5), (-0.5, -0.5)]])


rng = random.Random(51223)
# Keep main approaches external. The former incline follows 738938986 and 738938968.
network = {}
streetMeta = {}


def route(k, w, s="r", name=None, edit=None):
    key = str(k)
    if key in roads:
        t, g = roads[key]
        g = local(g)
        name = name or t.get("name", "")
        if key == "738938993":
            g = g.intersection(box(-400, -200, 300, 600))
        if key == "738938967":
            g = LineString(
                [(598, -6), (594, -94), (571, -112), (545, -118), (520, -119), (445, -120), (422, -120)]
            )
        if key == "738938975":
            g = LineString([*list(g.coords)[:-1], (593, 127), (581, 126), (573.5, 123)])
    else:
        name = name or ""
        g = None
    if edit:
        g = line(edit)
    network[key] = g
    streetMeta[key] = [name, w, s]


# a asphalt, r crushed stone, d ruts, p walks, g short driveways.
for i, w in [(252372701, 5.1), (316492675, 5.3), (316492686, 4.4), (738938978, 4.6)]:
    route(i, w, "a")
for i, w in [
    (316492486, 4.2),
    (316492492, 4.1),
    (316492525, 3.3),
    (316492550, 4.0),
    (316492597, 4.0),
    (316492598, 3.7),
    (316492607, 3.0),
    (738934633, 4.2),
    (738934634, 3.9),
    (738934636, 3.5),
    (738934637, 3.4),
    (738934638, 3.6),
    (738934639, 3.4),
    (738934642, 3.6),
    (738938967, 3.5),
    (738938975, 4.8),
    (738938976, 3.6),
    (738938977, 4.0),
    (738938981, 3.3),
    (738938982, 3.2),
    (738938983, 3.2),
    (1524347012, 3.3),
]:
    route(i, w)
for i, w in [
    (316492722, 2.9),
    (738938972, 2.9),
    (738938973, 3.1),
    (738938974, 2.8),
    (738938980, 3.0),
    (738938985, 2.6),
    (738938993, 3.1),
]:
    route(i, w, "d")
for i, w in [(738934640, 2.4), (738938979, 1.6), (738938984, 1.4)]:
    route(i, w, "p")
for i, w, s, g in [
    ("Len-west", 3.8, "r", "430 214 389 213 377.5 212"),
    ("Kirova-east", 1.7, "p", "560 134 537 149 510 162 469 178 432 207 429 215"),
    ("Kirova-23", 2.9, "g", "571.5 165 579 164 593 164 607 164 616 161 630 157"),
    ("Kirova-21", 3.1, "g", "570.5 215 601 215 612 211 616 204 617 170 615 161"),
    ("Kirova-19", 2.8, "g", "570 261 596 262 610 261 611 228 613 211"),
    ("homes-n", 2.8, "d", "216 -182 201 -184 131 -156 80 -148 79 -176 97 -216 133 -217 168 -215 213 -228"),
    ("homes-e", 2.8, "d", "201 -274 236 -285 274 -293 300 -308"),
    ("homes-k", 2.4, "d", "-41 -221 -43 -257 -77 -266"),
    ("homes-s", 2.2, "d", "-41 -315 -42 -272"),
    ("Shaht", 2.8, "d", "1126 -51 1151 -52 1160 -46 1172 -48"),
    ("Kirova-out", 3.1, "d", "280 110 267 89 259 88 211 92"),
    ("Lot", 2.6, "d", "429 373 427 424 401 422 363 426 348 417"),
    ("KomS", 2.6, "g", "653 398 620 398 598 397 577 397 570 398"),
    ("KomW", 2.6, "g", "572 342 608 341 616 332"),
    ("KomSE", 2.7, "g", "651 433 648 456 645 474 641 489 607 491 566 502"),
    (
        "Spring",
        1.35,
        "p",
        "701 426 697 462 693 499 695 531 695 547 690 553 697 571 711 593 728 616 751 636 755 643",
    ),
    ("Park22-in", 4.3, "a", "570 14 554 14 492 11 484 17 482 110 486 117 554 120 572 117"),
    ("Park22-mid", 4.0, "a", "554 14 558 65 560 115 554 120"),
    ("Park22-drive", 4.3, "g", "483.5 39.1 498 39.5"),
    ("Park22-park", 4.2, "a", "569 23 580 21 601 22 602 43 599 46 572 46"),
    ("Park22-east", 2.3, "p", "560 114 564 87 561 31 559 -6"),
    ("Park22-west", 2.2, "p", "475 -8 473 123 463 134"),
    ("Park22-school", 1.7, "p", "482 71 474 71 455 73 454 113 445 126 432 129"),
    ("Park11", 2.1, "p", "571 337 559 344 554 390 556 436 568 448"),
    ("Park21", 1.7, "p", "578 121 577 148 576.5 198 575.5 227 575.5 266 575.3 338"),
    ("Park21-N", 2.2, "p", "430 133 429 149 429 182 429 216"),
    ("Park", 1.6, "p", "408 208 447 207 475 204 510 205 537 198 558 190 569 188"),
    ("Park13", 2.1, "p", "570 342 561 342 553 350 507 349 465 346 460 357 452 363 441 368 436 367 428 362"),
    ("Park-b", 2.5, "g", "429 362 435 364 435 420 445 422 527 422 533 419 535 366 535 357"),
    ("Lenside", 2.2, "g", "400 259 392 266 385 311 386 337 392 345 397 347"),
    ("Bot", 2.8, "d", "484 609 497 608"),
    ("east-sec", 2.3, "d", "791 213 781 227 770 227"),
    ("northsec", 2.2, "d", "422 -120 410 -123 370 -116 360 -104 360 -97"),
]:
    route(i, w, s, edit=g)
# Main axial coordinates and clearances. Others handle the Soviet Street and the former colliery alignment.
ext = {
    "sov": (local(roads["52361307"][1]), 5.5),
    "vlad": (local(roads["738934641"][1]), 6),
    "west": (local(roads["746185209"][1]), 6),
    "cement": (local(roads["738938988"][1]), 5),
}


class Road:
    def __init__(self, k, g, w):
        self.key = k
        self.geom = g
        self.w = w


lanes = [Road(k, g, streetMeta[k][1]) for k, g in network.items()] + [Road(k, g, w) for k, (g, w) in ext.items()]
rsTree = STRtree([r.geom for r in lanes])
# Match the partly shallow northeastern arm and the low, curved dam to the visible shoreline.
# The pond tie-ins stay at the original 738934635/730204038 junctions.
pond = Polygon(
    line(
        "706 553 709 550 716 550 723 551 732 554 738 555 746 553 753 549 761 542 772 531 779 528 791 526 801 523 811 516 820 513 828 512 837 515 843 520 852 524 869 526 885.09 524.15 882 527 869 529 856 529 848 532 839 538 832 544 833 550 824 561 816 566 805 572 793 581 788 588 786 599 778 605 775 613 777 620 765 623 754 626 746 627 737 624 731 619 724 612 719 601 713 590 708 580 703 569 700 562 702 557 706 553"
    ).coords
)
stream = local(LineString(ways["730204038"][1])).intersection(box(-405, -500, 1330, 730))
rail = LineString(
    (x - 12000, z + 5500)
    for x, y, z in json.loads((G.parent / "rail/pit.json").read_text("utf-8-sig"))
    if 11500 < x < 13300 and -5980 < z < -4700
)
blocked = unary_union([r.geom.buffer(r.w / 2 + 0.6) for r in lanes] + [rail.buffer(3.7)])


class Shape:
    def __init__(self, p, k, v, a=0):
        self.p = p
        self.k = k
        self.v = v
        self.a = a
        structures.append(self)


structures = []
for k, (t, g) in buildings.items():
    if k == "1524347008":
        continue
    p = local(g)
    index = {"402047545": 0, "1450756803": 1, "1455843709": 2}.get(k, int(k[-2:]))
    Shape(p, "main", index)
tower = Shape(Point(584.2, 117.7).buffer(2.45, quad_segs=5), "tower", 0)
walls = []
entries = []
plots = []
leaf = []
wickets = []


def path(g, w=1.05):
    entries.append((g, w))


def wall(g, k="timber"):
    walls.append((g, k))


def house(x, z, w, d, f, roof):
    p = block(x, z, w, d, f)
    if abs(x - 920.7) < 0.1 and abs(z - 177.7) < 0.1:
        rr = list(orient(local(buildings["1524347008"][1])).exterior.coords[:-1])
        # Front is the east end on Zhdanova.
        b = max(range(4), key=lambda i: rr[i][0] + rr[(i + 1) % 4][0])
        p = Polygon(rr[b:] + rr[:b])
    h = Shape(p, "home", roof, f)
    return h


def row(f, front, back, left, right, text):
    # x,z,facade,depth,roof. Streetward azimuth 0=N,90=E.
    ux = f in [0, 180]

    def xx(x, z):
        return (float(x), float(z)) if ux else (float(z), float(x))

    hs = []
    for t in text.split(";"):
        x, z, a, d, r = t.split()
        s, b = xx(x, z)
        h = house(float(x), float(z), float(a), float(d), f, r)
        hs.append((s, b, h))
    hs.sort(key=lambda q: q[0])
    for i, (s, b, h) in enumerate(hs):
        start = left if i == 0 else (hs[i - 1][0] + s) / 2
        end = right if i + 1 == len(hs) else (hs[i + 1][0] + s) / 2
        # keep the wicket continuous with the route from the door, gate on the open side
        gap = 3.15 if end - start > 15 else 1.7
        a = s - 1 if end - s > s - start else s + 1
        wall(LineString([xx(start, front), xx(a - gap, front)]))
        wall(LineString([xx(a + gap, front), xx(end, front)]))
        if gap > 2:
            m = a - gap if a < s else a + gap
            d = 1 if a < s else -1
            linegate = LineString([xx(m, front), xx(m + 2.26 * d, front)])
            if linegate.distance(blocked) > 0.4:
                wickets.append(linegate)
        if i == 0:
            wall(LineString([xx(start, front), xx(start, back)]), "wire")
        wall(LineString([xx(end, front), xx(end, back)]), "wire")
        wall(LineString([xx(end, back), xx(start, back)]), "wire")
        # Orient kitchen beds away from the front gate.
        plots.append((Polygon([xx(start, front), xx(end, front), xx(end, back), xx(start, back)]), f, h))
        s0 = Point(xx(s, front))
        near = [(g.geom.distance(s0), j) for j, g in enumerate(lanes) if g.geom.distance(s0) < 19]
        if near:
            _, j = min(near)
            g = lanes[j]
            y = nearest_points(g.geom, s0)[0]
            path(LineString([xx(s, b), xx(s, front), y.coords[0]]), 1.4 if gap < 2 else 2.2)


# Soviet Street, Zheleznodorozhnaya, Novaya, March 8, Zhdanova and Shakhterov.
row(0, 5, 44, 650, 744, "664 14 16 9 r;693 14 17 9 b;727 15 13 11 u")
row(270, 651, 687, 46, 76, "660 63 14 9 s")
row(90, 738, 697, 44, 73, "729 59 17 11 u")
row(180, 124, 80, 677, 741, "694 110 12 12 u;713 117 10 9 g;731 111 10 10 b")
row(270, 752, 793, 28, 129, "762 40 8.5 16 d;759 83 10 9 b;757 106 8.5 9 b;760 124 7 15 s")
row(90, 831, 796, 5, 108, "818 13 6.5 14 s;823 39 8 14 d;820 56 7 13 s;821 81 10 17 r;819 94 6.5 8 w")
row(270, 844, 886, 7, 130, "855 39 10 18 b;855 59 10 13 s;853 99 9 10 s;854 125 6 8 b")
row(90, 931, 888, 6, 57, "915 16 7 15 s;915 40 8 20 d")
row(270, 944, 983, 23, 110, "951 41 8 10 b;952 63 9 15 w;951.5 80 7.5 15 g;949 96 6 8 d")
row(0, 10, 49, 1075, 1119, "1104 18 19 9 b")
row(270, 1131, 1167, -97, -15, "1139 -73 10 11 s;1136 -44 7 8 d;1137 -27 9 11 s")
row(270, 751, 796, 143, 210, "760 149 7 14 r;759 173 8 16 d;759 203 9 18 b")
row(90, 831, 803, 143, 210, "822 164 11 6 r;821 205 7 12 b")
row(180, 211, 174, 846, 886, "856 205 20 9 s")
row(90, 931, 891, 145, 208, "920.7 177.7 7.6 8.2 s;917 191 6 11 s")
row(270, 945, 979, 148, 199, "949 166 7 7 w;951 186 8 10 s")
row(90, 1026, 984, 141, 213, "1014 151 7 10 s;1012 169 6 8 g;1011 185 6 11 s")
row(270, 1038, 1076, 142, 213, "1044 145 6 10 s;1059 182 6 9 d;1046 209 7 16 d")
row(270, 749, 799, 216, 289, "753 226 7 11 r;754 255 9 9 s")
row(180, 291, 226, 808, 825, "820 278 9 6 d")
row(270, 842, 889, 220, 315, "854 308 12 16 s")
row(90, 928, 885, 220, 277, "915 228 7 16 s;914 261 10 13 r")
row(270, 935, 970, 222, 293, "945 227 9 11 s;945.5 278 8 14 r")
row(90, 1026, 999, 221, 276, "1013 230 7 15 d;1013 251 6 17 s")
row(270, 1040, 1070, 229, 284, "1060 275 7 13 s")

# Northwest approaches. Long plank houses and small dachas along two isolated north roads.
row(90, -46, -81, -303, -230, "-52 -244 8 10 s")
row(270, -36, 5, -307, -222, "-27 -277 9.5 10 w;-10 -265 7.5 10 s;-26 -251 9 10 w")
row(270, 220, 263, -288, -242, "226 -269 9 7 d")
row(0, -277, -234, 261, 297, "276 -278 19 10 u")
row(0, -116, -70, 433, 464, "442 -109 7 11 w")
row(0, -116, -70, 465, 500, "479 -111 9 9 r")
row(0, -115, -70, 501, 548, "519 -107 9 10 s;536 -101 8 8 d")
row(270, 365, 404, -113, -72, "371 -92 12 8 w")
row(0, 0, 54, 300, 366, "318 6 9 8 d;331 8 8 7 s;359 7 7 9 s")
row(90, 202, 142, -273, -195, "168 -256 9 12 s;193 -201 9 8 s")
for rec in [
    (248, -201, 10.5, 10, 165, "s"),
    (291, -214, 8, 9, 165, "d"),
    (94, -168, 9, 14, 167, "s"),
    (116, -172, 10, 15, 165, "d"),
    (127, -175, 9, 16, 165, "b"),
    (142, -185, 9, 7, 165, "s"),
    (116, -206, 8, 8, 350, "w"),
]:
    house(*rec)
wall(line("225 -234 301 -252 309 -220 235 -189 225 -234"), "wire")
wall(line("88 -137 103 -165 137 -170 165 -181 203 -183 202 -226 103 -215 87 -209 88 -171"), "wire")
wall(line("100 -210 133 -220 149 -166"), "wire")
# Kirova's original western blocks, allotments behind Lenin St and Vostochnaya.
row(180, 126, 94, 118, 206, "168 120 6.5 7 b;189 123 9 6 w")
row(180, 123, 95, 206, 248, "245 109 7 9 s")
row(180, 102, 75, 250, 297, "263 97 6 6 w")
row(0, 124, 171, 320, 369, "345 138 8 10 d;361 137 10 13 s")
row(270, 256, 302, 143, 184, "262 149 8 9 d")
row(180, 239, 194, 287, 373, "301 231 9 11 s;353 229 11 11 b")
row(0, 251, 291, 293, 372, "295 257 10 11 s;334 261 8 10 g;356 258 10 9 s")
row(180, 332, 294, 270, 391, "286 321 7 8 s;320 324 9 6 d;347 323 7 10 b;373 323 10 16 b")
row(0, 352, 394, 224, 367, "274 356 14 8 s;319 356 12 11 r;355 355 14 10 b")
row(0, 354, 407, 367, 390, "381 361 7 9 d")
row(180, 332, 285, 159, 244, "173 320 7 6 d;234 322 7 6 d")
row(90, 253, 198, 220, 245, "235 233 7 8 g")
for rec in [
    (329, 411, 9, 14, 75, "s"),
    (328, 514, 9, 12, 74, "s"),
    (381, 491, 9, 10, 255, "s"),
    (378, 470, 10, 14, 255, "b"),
    (460, 523, 10, 14, 350, "b"),
    (407, 536, 9, 7, 341, "d"),
    (441, 550, 6, 9, 161, "s"),
    (476, 459, 11, 8, 0, "s"),
    (541, 466, 10, 13, 344, "b"),
    (554, 531, 9, 11, 343, "r"),
    (536, 590, 12, 12, 180, "s"),
    (551, 590, 8, 10, 180, "b"),
    (562, 615, 9, 6, 350, "r"),
    (536, 617, 8, 8, 350, "s"),
    (592.5, 552.6, 7, 14, 249, "s"),
    (591, 535, 10, 15, 249, "b"),
    (618, 530, 9, 12, 249, "s"),
    (620, 499, 8, 10, 163, "b"),
    (635, 500, 9, 11, 165, "r"),
    (632, 474, 10, 10, 253, "d"),
    (659, 485, 8, 12, 263, "b"),
]:
    house(*rec)
# Short farm lots on either side of the access to the old quarry pond.
for t in [
    "304 413 311 396 339 394 352 463 309 479 301 457 304 413",
    "300 482 355 465 372 514 335 526 306 527 300 482",
    "366 462 355 451 351 427 398 425 413 449 369 465",
    "374 491 368 469 420 458 413 507 380 513",
    "397 545 426 526 441 521 449 560 428 568 409 559",
    "445 519 471 515 479 547 452 552",
    "460 456 510 456 514 499 460 501 460 456",
    "513 456 542 457 553 489 514 499 513 456",
    "577 458 636 458 628 483 581 493 577 458",
    "533 515 562 506 572 544 528 554 528 516",
    "527 559 558 553 568 603 525 602 527 559",
    "586 502 631 497 636 541 607 556 586 502",
    "595 565 653 550 634 538",
    "644 471 677 465 679 486 652 501",
]:
    wall(line(t), "wire")
# The surviving buildings east of Parkovaya. Existing mapped apartment rows stand within their own blocks.
row(270, 618, 637, 171, 209, "626 187 8 10 d;627 204 7 11 s")
row(90, 607, 596, 223, 261, "604 228 6 7 d")
row(270, 616, 640, 220, 262, "632 220 7 11 d;632 245 14 14 w")
row(270, 664, 701, 301, 352, "682 318 8 12 g;688 341 11 9 s")
row(270, 702, 738, 344, 454, "708 361 7 8 s;709 387 7 9 s;708 407 8.5 10 d;716 442 8 11 b;717 454 8 10 s")
row(270, 623, 647, 400, 445, "632 406 10 10 b;633 428 7 9 s")
row(0, 364, 399, 461, 534, "476 372 8 6 s;496 387 10 10 s")
for rec in [
    (584, 62, 9, 12, 270, "w"),
    (612, 152, 8, 10, 180, "w"),
    (594, 316, 9, 11, 270, "s"),
    (674, 293, 6, 9, 211, "b"),
    (663, 286, 8, 9, 207, "s"),
    (494, 269, 9, 7, 0, "b"),
    (510, 266, 8, 7, 0, "d"),
    (580, 386, 7, 9, 270, "r"),
]:
    house(*rec)


# Utility roofs, larger sheds, garages and tunnel greenhouses. In the imagery there are continuous rows east of #23.
def extras(k, text):
    for rec in text.split(";"):
        args = rec.strip().split()
        if not args:
            continue
        x, z, w, d = map(float, args[:4])
        a = float(args[4]) if len(args) > 4 else 0
        typ = args[5] if len(args) > 5 else ("s" if k == "hut" else "g")
        p = block(x, z, w, d, a)
        near = min(p.distance(o.p) for o in structures)
        if near < 0.65 or blocked.intersects(p):
            continue
        Shape(p, k, typ, a)


extras(
    "hut",
    """
-64 -278 5 4;-22 -297 8 3;0 -271 5 8;-11 -254 8 5;-22 -238 6 4;
121 -209 9 4 347;165 -178 8 4 350;195 -187 5 6;230 -296 9 5;222 -254 5 12;248 -294 9 3 356;274 -299 7 6;279 -272 4 6;247 -189 3 7 348;295 -227 6 5 340;
406 -78 8 4 0 g;425 -109 4 6;451 -107 4 7;467 -105 5 5;531 -92 7 4;562 -47 7 6;570 -56 5 6;566 -33 8 4;555 -38 6 5;518 -92 8 5;
682 -89 5 4;707 -9 4 6;921 -17 4 5;1139 -42 6 3;1162 -38 5 7;1156 -75 3 6;1116 -63 6 4;1106 17 4 5;
310 25 6 6;318 42 4 6;358 21 4 5;374 106 7 6;246 116 3 5;155 111 6 3;177 121 4 4;198 115 4 6;186 117 5 3;
297 141 6 5;279 148 4 5;347 151 7 4;364 130 4 5;314 132 3 5;313 150 5 7;340 136 6 5;310 183 5 5;331 188 4 8;302 192 9 6;331 220 6 10;361 179 7 4;316 217 6 9;282 239 6 5;
368 254 7 5;366 278 7 6 0 r;349 274 5 5;308 266 4 6;376 257 6 6;379 282 6 5;310 186 4 4;303 323 7 6;285 323 4 4;314 311 5 6;326 317 7 9;353 322 6 5;368 310 6 8;351 299 3 6;380 301 8 4;
151 325 8 4;194 310 5 5;210 276 6 4;237 323 5 5;271 367 5 5;279 374 7 7;306 359 6 4;305 386 5 4;328 391 8 4;331 394 6 6;367 373 7 6;378 384 9 6;384 399 7 5;365 404 6 6;366 417 8 3;381 422 10 5;405 422 6 8;412 417 6 5;
388 474 6 5;366 484 6 5;330 483 5 6 350;288 469 4 6;328 444 5 6;353 485 5 7;398 565 6 5;418 565 6 5;446 536 5 4;459 542 7 4;475 456 6 4;488 456 6 4;517 456 7 5;530 456 4 5;521 521 6 4;556 558 5 5;549 552 6 7;531 569 4 6;565 568 6 8;523 592 5 11;567 581 4 5;571 615 3 5;544 604 4 6;598 560 5 6;613 541 7 6;629 532 4 6;610 459 7 5;601 462 8 6;619 467 8 5;624 485 6 9;658 478 9 4;675 473 6 5;705 462 4 6;
485 280 8 6;497 278 7 5;513 291 9 7;492 295 6 5;517 280 6 6;521 266 5 5;533 267 5 6;535 284 5 7;537 301 9 5;459 312 6 5;483 322 7 5;493 320 8 5;506 326 4 6;521 321 5 6;471 372 6 4;477 380 6 7;485 393 5 5;484 382 4 6;502 361 6 5;496 369 7 4;520 374 4 6;522 399 4 9;547 371 8 4;550 405 7 9;
611 140 7 7;620 149 9 8;628 154 7 7;633 179 6 5;623 207 5 4;628 191 7 6;598 228 9 4;616 224 6 5;619 245 6 5;642 222 7 4;638 235 6 5;636 254 9 4;670 285 5 4 24;660 294 7 5 26;669 304 8 6 30;683 291 7 6 27;651 313 5 4 27;657 324 6 4 31;678 334 7 3 21;683 338 6 4;
582 398 7 5;607 397 6 5;617 421 5 7;586 428 7 6;592 433 4 7;605 438 7 5;616 442 6 5;633 417 9 5;639 433 8 4;640 444 8 4;704 372 7 6;714 385 4 4;723 391 7 4;743 363 5 7;732 385 7 5;718 412 6 5;736 440 3 5;718 454 6 5;
668 23 7 4;661 43 8 6;678 22 4 4;692 25 8 4;705 28 6 5;721 24 12 4;678 36 5 8;664 77 6 4;679 64 7 5;708 71 6 7;711 54 7 4;723 44 7 4;719 65 7 4;688 102 5 8;706 104 6 7;710 112 5 7;727 101 7 4;
767 42 5 8;766 48 6 4;772 73 6 5;763 69 4 5;778 94 6 5;767 111 7 5;781 126 9 3;828 13 4 4;824 31 5 4;823 53 4 4;827 88 4 6;857 9 7 7;861 49 4 6;850 66 4 7;855 111 4 4;860 124 8 5;882 117 4 7;914 48 8 5;925 53 4 6;951 11 6 7;963 57 5 6;955 77 6 5;984 71 4 5;985 41 4 6;967 95 5 7;1004 121 7 6;1046 130 10 5;
766 151 6 4;757 183 8 5;789 179 6 5;763 192 5 7;814 146 8 4;818 187 6 4;829 163 6 6;806 205 4 6;868 206 4 6;884 206 6 5;914 169 5 7;893 176 4 9;921 198 4 4;950 168 6 5;959 171 4 4;1005 179 6 3;1017 167 4 4;1013 189 5 4;1041 182 5 4;
777 224 6 5;792 229 5 7;820 227 14 5;758 249 7 5;767 278 6 6;753 262 5 5;851 228 6 4;855 252 5 6;889 258 7 6;906 228 7 4;912 284 5 6;860 320 6 5;877 307 6 4;954 241 4 4;955 279 6 4;1015 264 6 4;1004 250 6 5;1059 286 7 5;
-231 85 5 7 318;-269 115 6 5 40;-251 126 4 5 38;-173 167 6 7 45;-191 213 6 5 44;-98 240 7 4 40;-49 274 8 6 44;-55 284 6 4 50;-55 387 7 5 350
""",
)
extras(
    "garage",
    """594 55 7 6 270 w;582 50 6 9 270 s;579 71 6 10 270 s;590 75 6 8 270 w;608 145 9 12 180 w;616 146 7 13 180 g;624 147 7 10 180 s;633 143 5 10 180 d;634 205 6 9 270 s;625 214 6 9 270 s;622 229 7 6 270 g;637 247 7 8 270 g;649 319 8 7 220 s;666 324 6 13 230 w;597 426 9 6 180 r;615 425 6 8 180 s;635 436 10 6 180 w;633 447 13 7 180 s;370 413 8 6 180 s;382 413 10 6 180 s;456 316 12 6 180 w;525 315 9 6 180 s;534 316 7 6 180 s;482 315 10 6 0 d;497 279 8 7 270 s;471 279 8 6 270 s;513 286 7 6 90 s;508 268 9 6 0 b;362 247 10 6 0 r;340 253 10 6 0 s;377 330 7 6 180 s;339 327 6 6 180 w;353 328 5 7 180 s;620 492 7 7 180 s;672 477 10 6 0 w;364 448 10 6 270 w""",
)
extras(
    "glass",
    """690 36 4 12;699 35 4 13;714 42 12 3;789 40 12 3;809 20 5 3;817 69 8 3;854 70 8 3;922 31 8 3;956 49 3 8;979 76 4 9;983 112 9 4;790 204 14 3;754 184 3 10;773 153 8 3;756 242 10 3;893 194 3 12;906 245 10 3;907 233 9 3;949 224 3 9;1005 192 8 3;362 292 7 3;314 321 3 9;350 273 3 8;305 211 4 9;321 190 7 3;301 184 8 3;274 150 8 3;188 114 8 3;319 44 8 3;448 -101 8 3;472 -105 10 3;512 -100 10 3;263 -265 4 9;634 447 3 8;680 335 9 3;683 330 9 3;664 310 9 3 26;673 301 9 4 26;603 430 3 7;599 430 3 7;629 442 8 3;349 464 3 10 341;479 480 4 10;545 575 4 11;544 538 4 10 340;609 546 4 10 340;144 -210 4 8 340""",
)

# Manually matched lines of birches, poplars, shrubs and alder in the two public yards.
for t, a in [
    ("404 127 412 127 422 126", "mesh"),
    ("439 126 456 126 456 91 407 91 406 125", "mesh"),
    ("409 113 409 91", "mesh"),
    ("578 159 578.4 151 579 140 582 135", "wire"),
    ("580 167 585 167 588 167", "wire"),
    ("598 167 607 167 614 162", "wire"),
    ("578 174 579 170 600 171 609 175 607 207 598 209", "wire"),
    ("575 79 575 86 577 96 577 112 580 121 591 122 595 114 593 91 591 80", "wire"),
    ("603 56 596 52 591 51", "wire"),
    ("502 110 487 110 488 83 488 67", "mesh"),
    ("488 60 488 22 505 22 508 25", "mesh"),
    ("544 23 550 23 552 38 553.9 64.4", "mesh"),
    ("554.2 68.21 555 80", "mesh"),
    ("555 87 555 114 542 115 529 115", "mesh"),
    ("488 116 488 109", "mesh"),
    ("411 442 381 446 378 425", "wire"),
    ("350 170 378 167 379 188", "wire"),
    ("617 301 610 321 626 326", "wire"),
    ("692 336 708 323 684 276 674 271 665 279", "wire"),
]:
    wall(line(t), a)
filled = unary_union([h.p.buffer(0.43, join_style=2) for h in structures])
gates = [g.buffer(w / 2 + 0.5) for g, w in entries]
# The remaining free-standing dwellings have short, independent approaches.
for h in structures:
    if h.k != "home" or any(t == h for p, f, t in plots):
        continue
    p = h.p
    u, n = U(h.a)
    a, b, *_ = p.exterior.coords
    q = Point((np.array(a) + b) * 0.5 + n * 0.3)
    near = []
    for lane in lanes:
        d = lane.geom.distance(q)
        if d > 27:
            continue
        other = nearest_points(lane.geom, q)[0]
        s = LineString([q, other])
        if s.length < 0.4 or s.intersection(filled).length > 0.6 or s.distance(rail) < 4:
            continue
        near.append((d, s))
    if near:
        _, s = min(near, key=lambda t: t[0])
        path(s, 1.35)
        gates.append(s.buffer(1.25))
# Entrance aprons on both sides of Lenin and between the two-storey blocks.
for t in [
    "596 238 611 238",
    "596 182 617 182",
    "596 201 616 201",
    "603 403 603 398",
    "671 438 671 425",
    "665 402 665 394 655 394",
    "684 402 684 394 665 394",
    "665 369 665 365 654 365",
    "684 369 684 365 665 365",
    "364 183 380 182 385 167",
    "437 301 429 301",
    "437 282 429 282",
    "438 250 429 250",
    "438 230 429 230",
    "449 221 449 214",
    "469 221 469 214",
    "418 229 430 229",
    "418 249 430 249",
    "386 219 387 213",
    "408 219 408 213",
    "418 280 429 280",
    "418 310 428 310",
    "418 328 428 328",
    "507 333 507 314",
    "507 345 507 349",
    "442 345 428 345",
    "447 427 447 422",
    "465 427 465 422",
    "497 427 497 422",
    "516 427 516 422",
    "457 388 468 388 466 364",
    "457 406 463 405 465 422",
    "417 371 428 371",
    "416 396 427 396",
    "601 363 601 343",
    "678 394 693 391",
]:
    s = line(t)
    path(s, 1.58)
    gates.append(s.buffer(1.06))
noFence = unary_union([blocked, filled, *gates, box(594, 236.1, 600, 241.2), box(247, -198, 252, -192)])
fenceList = []
fcol = []


def register(g, k):
    for s in segments(g.difference(noFence)):
        if s.length > 1.25:
            fenceList.append([k, pts(s.coords)])
            fcol.append(s)


for g, k in walls:
    register(g, k)
walkList = []
for g, w in entries:
    for s in segments(g.difference(filled)):
        if s.length > 0.6:
            walkList.append([w, pts(s.simplify(0.26).coords)])
# Site work. Keep all rows and the lower transmission line free of plantings.
solid = unary_union(
    [
        filled.buffer(0.88),
        blocked,
        *gates,
        rail.buffer(6),
        pond.buffer(1.25),
        stream.buffer(1),
        *([g.buffer(0.32) for g in fcol]),
    ]
)


def plant(x, z, h, k):
    q = Point(x, z)
    if solid.intersects(q):
        return
    if any((x - a) ** 2 + (z - b) ** 2 < min(v * 0.29 + h * 0.17, 4.2) ** 2 for a, b, v, *_ in leaf):
        return
    leaf.append([round(x, 1), round(z, 1), round(h, 1), k, rng.randrange(6)])


def grove(x, z, X, Z, n, ks=[0, 2, 4, 5], mh=7, Mh=15):
    for _ in range(n):
        c = rng.choice(ks)
        plant(
            rng.uniform(x, X),
            rng.uniform(z, Z),
            rng.uniform(mh, Mh) * (0.59 if c == 5 else 0.27 if c == 6 else 1),
            c,
        )


def treeRow(x, z, X, Z, n, ks=[2], mh=9, Mh=15):
    for i in range(n):
        u = i / max(n - 1, 1)
        c = rng.choice(ks)
        plant(
            x + (X - x) * u + rng.uniform(-0.5, 0.5),
            z + (Z - z) * u + rng.uniform(-0.4, 0.4),
            rng.uniform(mh, Mh),
            c,
        )


for v in [
    (578.4, 155.8, 10.7, 2),
    (578.3, 149.3, 12.5, 2),
    (579.1, 140.5, 14, 2),
    (589.5, 133.2, 12, 2),
    (414, 124, 14.1, 2),
    (419, 125, 11, 2),
    (445, 125, 13.9, 2),
    (455, 121, 12.2, 2),
    (583, 170, 9, 2),
    (592, 169, 8, 5),
    (413, 166, 12, 1),
    (447, 199, 14, 1),
    (592, 201, 8, 0),
    (544, 266, 10, 2),
    (389, 188, 11.7, 2),
    (398, 166, 12.5, 4),
    (433, 80, 7.1, 5),
]:
    plant(*v)
for q in [
    (410, 118, 411, 94, 4),
    (419, 96, 443, 95, 5),
    (450, 90, 459, 120, 5),
    (384, 78, 382, 17, 6),
    (400, 125, 409, 35, 8),
    (480, 146, 487, 206, 7),
    (394, 200, 412, 192, 3),
    (395, 190, 397, 143, 6),
    (413, 78, 452, 80, 7),
    (559, 201, 558, 175, 6),
    (470, 151, 399, 149, 7),
    (471, 191, 536, 176, 8),
    (567, 41, 568, 105, 7),
    (578, 220, 579, 261, 4),
    (596, 233, 597, 258, 4),
    (435, 226, 431, 298, 5),
    (423, 271, 422, 347, 6),
    (434, 345, 432, 402, 5),
    (469, 378, 462, 403, 4),
    (523, 386, 524, 414, 4),
    (426, 437, 413, 498, 5),
    (604, 386, 650, 388, 5),
    (333, 91, 304, 94, 4),
    (203, 55, 121, 61, 6),
    (706, 218, 704, 247, 3),
    (883, 151, 887, 185, 4),
    (876, 106, 909, 106, 7),
    (1044, -67, 1047, -14, 8),
    (985, 15, 1023, 22, 5),
    (698, 530, 708, 549, 5),
    (729, 609, 762, 636, 6),
]:
    treeRow(*q, ks=[2, 2, 0, 4, 5])
# Former park belt below school and the worker residence.
for q in [
    (394, 143, 423, 204, 26),
    (433, 143, 469, 202, 39),
    (463, 171, 555, 204, 39),
    (499, 143, 542, 159, 7),
    (399, 24, 406, 88, 6),
    (381, -108, 549, -39, 24),
    (300, -202, 380, -85, 29),
    (234, -78, 286, -40, 16),
    (91, 53, 186, 82, 14),
    (184, 141, 237, 213, 14),
    (121, 205, 183, 309, 20),
    (261, 12, 330, 106, 20),
    (447, 391, 559, 419, 12),
    (452, 355, 538, 374, 11),
    (530, 219, 562, 287, 15),
    (457, 271, 467, 314, 7),
    (384, 284, 393, 327, 10),
    (401, 167, 414, 184, 10),
    (567, 371, 580, 434, 8),
    (652, 391, 717, 428, 8),
    (658, 357, 701, 388, 6),
    (616, 320, 719, 354, 6),
    (717, 14, 728, 68, 6),
    (876, 26, 901, 195, 13),
    (972, 166, 991, 295, 18),
    (984, -88, 1042, -25, 14),
    (806, -117, 885, -17, 23),
    (712, -121, 792, -22, 11),
    (547, -79, 593, -20, 6),
    (218, -300, 325, -202, 8),
    (896, 274, 1150, 334, 19),
    (1006, 89, 1073, 204, 15),
    (-77, -271, 23, -186, 11),
    (728, 188, 760, 248, 6),
    (566, 283, 607, 326, 6),
    (412, 507, 596, 609, 18),
]:
    grove(*q)
grove(710, 520, 884, 645, 72, [0, 2, 7], 5, 12)
grove(364, 347, 456, 497, 26, [6], 4, 10)
for i in range(round(stream.length / 7)):
    x, z = stream.interpolate(i * 7).coords[0]
    if 700 < x < 893:
        continue
    aa = rng.random() * 2 * pi
    d = rng.uniform(3, 9)
    k = rng.choice([0, 2, 6, 6, 6, 7])
    plant(x + d * cos(aa), z + d * sin(aa), rng.uniform(1.3, 2.6) if k == 6 else rng.uniform(5, 12), k)
for g, f, h in plots:
    x, z, X, Z = g.bounds
    grove(x + 1, z + 1, X - 1, Z - 1, rng.randrange(4, 10), [5, 5, 5, 6, 0, 2], 6, 10)
# Small cultivated rows are modelled in the garden half of a real plot.
garden = []
for g, f, h in plots:
    x, z, X, Z = g.bounds
    for trial in range(6):
        a, b = rng.uniform(x + 3, X - 3), rng.uniform(z + 3, Z - 3)
        w, d = rng.uniform(5.5, 10), rng.uniform(7, 15)
        p = block(a, b, w, d, f)
        if g.contains(p) and not solid.intersects(p):
            garden.append(ring(p))
            break
# A tributary enters underneath the former mine track, fills the village pond,
# and falls to the ford on the old road west. Fit banks around one water line.
vec = np.array(stream.coords)
cum = np.r_[0, np.cumsum(np.hypot(*np.diff(vec, axis=0).T))]


def st(x, z):
    return stream.project(Point(x, z))


pipeIn = st(1126, -5058.78 + 5500)
pipeOut = st(1092.5, 442.84)
pIn = st(885, 524)
pOut = st(706, 553)
road0 = ext["cement"][0]
centre = stream.project(stream.intersection(road0))
hole = stream.intersection(road0.buffer(4.6))
cut0 = st(*hole.coords[0])
cut1 = st(*hole.coords[-1])

pondLevel = 177.62
lev = [
    (0, 193.08),
    (67, 190.36),
    (118, 190.16),
    (155, 189.06),
    (192, 188.32),
    (pipeIn, 188.15),
    (pipeOut, 186.75),
    (290, 184.30),
    (326, 182.11),
    (364, 181.70),
    (407, 180.79),
    (440, 180.02),
    (462, 179.38),
    (pIn, pondLevel),
    (pOut, pondLevel),
    (735, 176.93),
    (752, 176.63),
    (780, 176.01),
    (799, 175.17),
    (825, 174.5),
    (855, 174.1),
    (900, 173.92),
    (936, 173.8),
    (960, 173.10),
    (1010, 170.48),
    (1050, 169.45),
    (1085, 169.04),
    (1130, 168.89),
    (1204, 168.63),
    (cut0, 168.5),
    (cut1, 168.36),
    (1261, 167.9),
    (1294, 166.48),
    (1350, 165.61),
    (1410, 164.91),
    (1500, 163.65),
    (1573, 163.37),
    (1650, 162.46),
    (1712, 161.52),
    (1760, 161.06),
    (1810, 160.67),
    (1870, 160.30),
    (1930, 159.24),
    (2000, 158.6),
    (2083, 157.40),
    (2162, 156.96),
    (2250, 156.02),
    (2290, 155.78),
    (2390, 154.47),
    (2469, 153.97),
]


def reach(t0, t1):
    arr = []
    for t in [t0, *[t for t in cum if t0 + 1.3 < t < t1 - 1.3], t1]:
        x, z = stream.interpolate(t).coords[0]
        arr.append([round(x + 12000, 2), round(z - 5500, 2), round(float(np.interp(t, *zip(*lev))), 3)])
    return arr


reaches = [
    reach(0, pipeIn + 0.21),
    reach(pipeOut - 0.21, pIn + 0.6),
    reach(pOut - 0.5, cut0 + 0.16),
    reach(cut1 - 0.16, cum[-1]),
]
# Rows under the school windows, the west side of the postal block,
# the old park and the reed-fringed low edge of the pond.
for x, z, h, k in [
    (578.5, 147.8, 10.8, 2),
    (577.9, 139.1, 9.2, 2),
    (581, 134, 7.1, 2),
    (410, 124, 11.2, 2),
    (415, 143, 11.8, 2),
    (448, 124, 9.2, 0),
    (413, 144, 4.8, 5),
    (580, 172, 5.5, 5),
    (606, 158, 5.4, 5),
]:
    if all((x - a) ** 2 + (z - b) ** 2 > 2.5**2 for a, b, *_ in leaf):
        leaf.append([x, z, h, k, rng.randrange(6)])
for x, z, X, Z, n in [
    (416, 120, 421, 123, 13),
    (441, 121, 447, 124, 16),
    (411, 127, 418, 129, 15),
    (445, 129, 451, 132, 12),
    (577, 146, 578, 155, 10),
    (581, 168, 587, 170, 11),
    (575, 176, 579, 210, 12),
    (560, 145, 563, 189, 16),
    (454, 147, 554, 185, 21),
    (433, 259, 438, 323, 17),
    (418, 230, 423, 301, 12),
    (455, 381, 459, 412, 9),
    (391, 359, 399, 408, 19),
    (456, 218, 480, 220, 15),
    (540, 341, 556, 354, 9),
    (625, 389, 681, 400, 10),
    (694, 348, 733, 405, 15),
    (740, 147, 747, 195, 9),
    (810, 130, 830, 136, 8),
    (965, 204, 1033, 209, 15),
    (693, 531, 738, 619, 20),
    (746, 615, 796, 633, 30),
    (760, 504, 897, 526, 55),
    (786, 601, 869, 628, 44),
    (802, 566, 882, 593, 34),
    (654, 504, 696, 545, 37),
]:
    grove(x, z, X, Z, n, [5, 6, 6, 6, 6], 3.1, 7.2)
for x, z in [
    (699, 574),
    (705, 588),
    (711, 598),
    (715, 607),
    (744, 631),
    (770, 629),
    (777, 624),
    (784, 611),
    (792, 604),
    (796, 593),
    (805, 582),
    (818, 578),
    (823, 566),
    (840, 559),
    (849, 554),
    (866, 552),
    (880, 542),
]:
    plant(x, z, rng.uniform(7.3, 13.5), rng.choice([7, 2, 1]))


def datum(h):
    x, z = h.p.centroid.coords[0]
    if h.k == "main" and h.v == 9:
        return 193.36
    if h.k == "main" and h.v == 10:
        return 191.39
    return round(elev(x, z), 2)


# Stop-line positions where the topography cannot support a long entrance flight.
def limit(h):
    a, b = h.p.exterior.coords[:2]
    p = Point((np.array(a) + b) / 2)
    u, n = U(h.a)
    q = Point(np.array(p.coords[0]) + n * 4)
    area = LineString([p, q])
    if not blocked.intersects(area):
        return 4
    return round(p.distance(area.intersection(blocked)), 2)


def inlets(k, g):
    # Intersect each local ribbon with the edge of the busier through road.
    # The lateral correction keeps the whole mouth flush at oblique T-junctions.
    joins = []
    own = streetMeta[k]
    rank = {"a": 3, "r": 2, "g": 1, "d": 1, "p": 0}
    for i in [0, -1]:
        a = np.array(g.coords[i])
        b = np.array(g.coords[1 if i == 0 else -2])
        q = Point(a)
        length = np.linalg.norm(b - a)
        d = (b - a) / length
        n = np.array([d[1], -d[0]]) * (1 if i == 0 else -1)
        choices = []
        for j in rsTree.query(q.buffer(0.55)):
            r = lanes[j]
            if r.key == k or r.geom.distance(q) > 0.55:
                continue
            pri = 4 if r.key in ext else rank[streetMeta[r.key][2]]
            if pri < rank[own[2]]:
                continue
            t = r.geom.project(q)
            if min(t, r.geom.length - t) < 2.5:
                continue
            A = np.array(r.geom.interpolate(t - 1.65).coords[0])
            B = np.array(r.geom.interpolate(t + 1.65).coords[0])
            v = B - A
            normal = np.array([v[1], -v[0]]) / np.linalg.norm(v)
            if normal @ d < 0:
                normal = -normal
            if normal @ d < 0.53:
                continue
            h = (r.w * 0.5 - 0.16 - normal @ (a - A)) / (normal @ d)
            if h < 0.26 or h > length * 0.6:
                continue
            choices.append((pri, round(float(h), 3), round(float(-normal @ n / (normal @ d)), 4)))
        joins.append(max(choices)[1:] if choices else None)
    return joins if any(joins) else None


obj = {
    "roads": [[*streetMeta[k], pts(g.coords), inlets(k, g)] for k, g in network.items()],
    "main": [[h.v, datum(h), ring(h.p)] for h in structures if h.k == "main"],
    "cabins": [[h.v, datum(h), limit(h), ring(h.p)] for h in structures if h.k == "home"],
    "other": [[h.k, h.v, ring(h.p)] for h in structures if h.k in ("garage", "glass", "hut")],
    "paths": walkList,
    "fences": fenceList,
    "wickets": [pts(g.coords) for g in wickets if not noFence.intersects(g)],
    "plots": garden,
    "trees": [[round(x + 12000, 1), round(z - 5500, 1), *rest] for x, z, *rest in leaf],
    "pond": ring(pond),
    "level": pondLevel,
    "reaches": reaches,
}
if __name__ == "__main__":
    (S / "ne_pol_plan.json").write_text(
        json.dumps(obj, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf8", newline="\n"
    )
    print("structures", collections.Counter(h.k for h in structures), len(structures))
    print({k: len(v) for k, v in obj.items() if isinstance(v, list)})
    print(
        "roads",
        round(sum(p.length for p in network.values())),
        "fences",
        round(sum(p.length for p in fcol)),
        "paths",
        round(sum(LineString(p).length for w, p in walkList)),
    )
    print("shortest porch clearance", min(n for _, _, n, _ in obj["cabins"]))
    print(
        "clearance",
        min(h.p.distance(r.geom) - r.w / 2 for h in structures for r in lanes),
        min(h.p.distance(rail) for h in structures),
    )
