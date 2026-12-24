"""Village cemeteries outside the original six OSM outlines.

Source locations were checked on the 1980s O-40-068 and O-40-057 sheets
and current imagery. Field limits, open aisles and canopy belts are traced
in metres. Individual lots model the occupied areas, not a burial register.
Run this offline helper from the repository root to regenerate the JSON.

Location references (December 2026), with the imagery centred on each site.
  Upper Kalino   https://www.google.com/maps/@58.3032,57.6655,18z/data=!3m1!1e3
                 https://mapo40.narod.ru/map1/index068.html
                 https://souztv.online/news/2024-04/vnimanie-obrabotka-ot-kleschey
  Vsesvyatskaya  https://www.google.com/maps/@58.36115,58.05226,18z/data=!3m1!1e3
                 https://mapo40.narod.ru/map1/index057.html
  Skalny         https://www.google.com/maps/@58.34118,57.99295,18z/data=!3m1!1e3
                 https://yandex.ru/maps/?ll=57.99042%2C58.34315&z=16&l=sat%2Cskl
"""
import base64
import json
import math
import random
import struct
from collections import defaultdict
from pathlib import Path

from shapely.geometry import Point, Polygon, LineString
from shapely.ops import unary_union

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "src"
STAGING = ROOT / ".build/dec24-glades/graveseast"


def dump(path, value):
    path.write_text(json.dumps(value, ensure_ascii=False, separators=(",", ":")) + "\n", "utf8")


def flat(points):
    return [round(c, 2) for pt in points for c in pt]


def vector(angle):
    a = math.radians(angle)
    return round(math.cos(a), 6), round(math.sin(a), 6)


class RuralSite:
    def __init__(self, key, title, subtitle, names, outline, seed):
        self.site = {
            "id": key, "title": title, "subtitle": subtitle, "aliases": names,
            "wooded": 1, "orthodox": True, "ring": flat(outline),
            "paths": [], "gates": [], "fences": [], "benches": [], "sectors": [],
        }
        self.boundary = Polygon(outline)
        assert self.boundary.is_valid
        self.rng = random.Random(seed)
        self.reserve = []
        self.stands = []
        self.solitary = []
        self.bands = []

    def aisle(self, width, kind, *p):
        # An empty kind denotes a path already drawn by the street layer.
        if kind:
            self.site["paths"].append([width, kind, flat(p)])
        self.reserve.append(LineString(p).buffer(width / 2 + .75))

    def entrance(self, x, z, tangent, size):
        # Kind -1 marks a gap on a path with no physical gate.
        tx, tz = vector(tangent)
        self.site["gates"].append([x, z, tx, tz, size, -1])
        self.reserve.append(LineString([(x+tz*3.1, z-tx*3.1), (x-tz*2, z+tx*2)]).buffer(1.25))

    def section(self, angle, density, *p):
        g = Polygon(p)
        assert g.is_valid and self.boundary.contains(g), (self.site["id"], p)
        assert all(g.intersection(h).area < .04 for h, _, _ in self.bands)
        self.bands.append((g, angle, density))
        self.site["sectors"].append([*vector(angle), density, flat(p)])

    def copse(self, number, height, *outer, fir=0.15):
        g = Polygon(outer)
        assert g.is_valid
        self.stands.append((g, number, height, fir))

    def prepare(self):
        rng = self.rng
        aisle = unary_union(self.reserve)
        woody, points = [], []

        def plant(x, z, height, kind):
            p = Point(x, z)
            if not self.boundary.contains(p) or aisle.intersects(p):
                return False
            if any((X-x)**2+(Z-z)**2 < max(3.1, (height+H)*.218)**2 for X, Z, H, *_ in woody):
                return False
            woody.append([round(x, 2), round(z, 2), round(height, 1), kind, rng.randrange(6)])
            points.append(p.buffer(.94 if height < 10 else 1.17))
            return True

        for tree in self.solitary:
            plant(*tree)
        for g, count, average, fir in self.stands:
            a, b, c, d = g.bounds
            for _ in range(count * 20):
                x, z = rng.uniform(a, c), rng.uniform(b, d)
                if not g.contains(Point(x, z)):
                    continue
                conifer = rng.random() < fir
                h = average * rng.uniform(.60, 1.24) * (1.22 if conifer else 1)
                if plant(x, z, h, rng.choice((1, 3) if conifer else (0, 2, 2))):
                    count -= 1
                    if count == 0:
                        break

        forbidden = unary_union([aisle, *points])
        tiles = defaultdict(bytearray)

        def lot(x, z, angle, width, room):
            ca, sa = vector(angle)
            r = width / 2
            border = Polygon([(x + i*r*ca - j*1.13*sa, z + i*r*sa + j*1.13*ca)
                              for i, j in ((-1, -1), (-1, 1), (1, 1), (1, -1))])
            if not room.covers(border):
                return
            x, z = round(x*100), round(z*100)
            ix, u = divmod(x, 4600)
            iz, v = divmod(z, 4600)
            tiles[ix, iz].extend(struct.pack("<HHBH", u, v, round(100*width)-100,
                                            round(angle*65536/360) % 65536))

        for g, theta, density in self.bands:
            room = g.buffer(-.29).difference(forbidden)
            x0, z0 = g.centroid.coords[0]
            cs, sn = vector(theta)
            pairs = [((x-x0)*cs+(z-z0)*sn, (z-z0)*cs-(x-x0)*sn)
                     for x, z in g.exterior.coords]
            u, v = zip(*pairs)
            d = min(v) + 1.18
            while d <= max(v):
                x = min(u) + rng.uniform(.0, 3.2)
                while x < max(u):
                    size = rng.uniform(2.20, 2.79) if rng.random() < .32 else rng.uniform(1.43, 1.93)
                    m = x + .5 * size
                    if rng.random() < density:
                        t = d + rng.uniform(-.105, .105)
                        lot(x0 + m*cs - t*sn, z0 + m*sn + t*cs,
                            theta + rng.uniform(-2.4, 2.4), size, room)
                    x += size + rng.uniform(.51, .90)
                d += rng.uniform(3.16, 3.84)
        self.site["rows"] = [[i, j, base64.b64encode(q).decode("ascii")]
                             for (i, j), q in sorted(tiles.items())]
        self.site["cover"] = woody
        self.site["clear"] = [list(p) for p in self.boundary.exterior.coords[:-1]]
        print(self.site["title"], round(self.boundary.area), "m2",
              sum(map(len, tiles.values())) // 7, "lots", len(woody), "trees")
        return self.site


def upper_kalino():
    # O-40-068. The western and southern gravel lanes and the branch
    # from the village are in west_roads and west_villages3_plan already.
    s = RuralSite("kalino-bend", "Кладбище в Верхнем Калино",
                  "На берегу Чусовой, южнее села",
                  "верхнее калино верхнекалинское шипицино",
                  [(-8494, -1255), (-8488,-1265), (-8377,-1359),
                   (-8327,-1309), (-8267,-1249), (-8250,-1229),
                   (-8250,-1211), (-8265,-1168), (-8287,-1106),
                   (-8296,-1099), (-8302,-1098), (-8360,-1152),
                   (-8416,-1199), (-8460,-1229), (-8480,-1245)], 417)
    s.aisle(3.2, "", (-8496.5,-1249.31), (-8484.71,-1245.12),
            (-8417.02,-1195.82), (-8360.13,-1148.60), (-8301.17,-1092.67))
    s.aisle(2.8, "", (-8377.62,-1364.67), (-8489.01,-1268.44), (-8496.5,-1249.31))
    s.aisle(2.68, "d", (-8377.62,-1364.67), (-8373,-1359), (-8354.2,-1338.3),
            (-8322.8,-1307), (-8309,-1292), (-8277,-1260.4), (-8260.3,-1241.8),
            (-8251.5,-1231), (-8247.2,-1219.6), (-8248.1,-1206.7),
            (-8252,-1190.3), (-8263.3,-1161.8), (-8276.3,-1126.2),
            (-8284.6,-1105.4), (-8290.8,-1097.2), (-8295.9,-1093.3),
            (-8301.17,-1092.67))
    s.aisle(2.67, "d", (-8421.7,-1199.23), (-8410.3,-1201.5), (-8401.4,-1204.5),
            (-8386.1,-1208.2), (-8376.6,-1211.7), (-8369.7,-1216.2))
    s.aisle(1.17, "e", (-8369.7,-1216.2), (-8360,-1227), (-8350.4,-1236.1),
            (-8341.5,-1243.4), (-8332.5,-1251.4), (-8323.6,-1263.7), (-8313.1,-1276.2),
            (-8305.25,-1288.3))
    s.aisle(1.12, "e", (-8386.1,-1208.2), (-8396,-1222), (-8401.9,-1232.4),
            (-8410.4,-1240), (-8426.5,-1255.6), (-8443.6,-1275.3), (-8456.8,-1296.3))
    s.aisle(1.18, "e", (-8444.7,-1215.98), (-8437.4,-1229.3), (-8422,-1244.9),
            (-8414.4,-1251.8), (-8401.2,-1265), (-8384.1,-1282.5), (-8373.7,-1292.7),
            (-8364,-1302.8), (-8355.4,-1313.2), (-8342.8,-1326.9))
    s.aisle(.94, "e", (-8420.5,-1327.6), (-8411.4,-1316.8), (-8401.3,-1307.9),
            (-8388.91,-1296.9), (-8379.3,-1287.2), (-8370.6,-1279.4),
            (-8360.4,-1271.2), (-8341.8,-1255.4), (-8332.5,-1251.4))
    s.aisle(1.05, "e", (-8369.7,-1216.2), (-8351.2,-1201.7), (-8336.1,-1192.9),
            (-8325.6,-1181.6), (-8316.4,-1175.3), (-8303.7,-1168.1),
            (-8291.6,-1164.8), (-8279.7,-1161.8), (-8264.9,-1157.4))
    s.aisle(.99, "e", (-8341.4,-1130.97), (-8331.7,-1150.4), (-8326.1,-1161.5),
            (-8316.4,-1175.3), (-8307.6,-1191.4), (-8299.6,-1203.9),
            (-8292.4,-1218.1), (-8285.3,-1233.1))
    s.entrance(-8401.4,-1204.5, -115, 2.85)

    # Open western half. Family enclosures are grouped, with an unmown
    # triangle by the fork and a dense belt of trees along the eastern edge.
    s.section(-48,.46, (-8455,-1290), (-8441,-1299), (-8425,-1310), (-8406,-1289),
              (-8409,-1275), (-8426,-1255), (-8448,-1264))
    s.section(-51,.52, (-8453,-1261), (-8431,-1254), (-8414,-1241),
              (-8432,-1225), (-8457,-1243))
    s.section(-37,.42, (-8427,-1227), (-8413,-1239), (-8391,-1232),
              (-8393,-1213), (-8401,-1209), (-8421,-1209))
    s.section(-49,.36, (-8419,-1316), (-8375,-1345), (-8352,-1323), (-8372,-1301),
              (-8399,-1291))
    s.section(-43,.44, (-8368,-1298), (-8346,-1319), (-8329,-1305),
              (-8347,-1285), (-8363,-1287))
    s.section(-39,.29, (-8422,-1255), (-8397,-1286), (-8373,-1296), (-8359,-1277),
              (-8371,-1248), (-8390,-1233), (-8409,-1243))
    s.section(-55,.28, (-8389,-1230), (-8369,-1246), (-8354,-1273), (-8333,-1256),
              (-8366,-1219), (-8383,-1211))
    s.section(-53,.17, (-8339,-1279), (-8326,-1295), (-8309,-1280),
              (-8314,-1268), (-8325,-1264))
    s.section(-47,.21, (-8363,-1216), (-8308,-1274), (-8290,-1257),
              (-8304,-1225), (-8331,-1199))
    s.section(-51,.18, (-8326,-1196), (-8302,-1220), (-8289,-1248), (-8260,-1223),
              (-8260,-1204), (-8274,-1176), (-8299,-1176))
    s.section(-49,.37, (-8389,-1197), (-8371,-1210), (-8340,-1191),
              (-8327,-1180), (-8348,-1157), (-8370,-1178))
    s.section(-58,.35, (-8344,-1155), (-8322,-1179), (-8309,-1171),
              (-8290,-1168), (-8296,-1144), (-8319,-1134))
    s.section(-63,.31, (-8316,-1129), (-8292,-1139), (-8286,-1162),
              (-8277,-1158), (-8298,-1105))

    s.copse(82,14.0, (-8366,-1273), (-8321,-1290), (-8258,-1224),
            (-8254,-1201), (-8278,-1190), (-8306,-1187), (-8339,-1202),
            (-8366,-1228), fir=.10)
    s.copse(33,12.8, (-8425,-1260), (-8394,-1284), (-8369,-1273),
            (-8375,-1241), (-8400,-1231), fir=.12)
    s.copse(19,11.0, (-8338,-1152), (-8309,-1167), (-8284,-1157),
            (-8299,-1111), fir=.07)
    s.copse(15,12.1, (-8403,-1321), (-8386,-1331), (-8368,-1300),
            (-8383,-1290), fir=.12)
    s.copse(13,7.3, (-8482,-1259), (-8449,-1283), (-8438,-1230),
            (-8453,-1229), fir=.06)
    s.solitary = [
        (-8436,-1311,14.6,2), (-8401,-1330,14.0,0), (-8384.5,-1343.6,12.8,2),
        (-8447,-1294,12.2,2), (-8411,-1209,9.1,0), (-8429,-1253,10.7,2),
        (-8448,-1249,8.7,0), (-8367.4,-1299.4,11.6,0), (-8379,-1227,8.1,2),
        (-8338,-1186,7.9,2), (-8307,-1188,10.3,0), (-8392,-1216,6.5,2),
        (-8320,-1148,10.3,1), (-8352,-1177,7.9,2), (-8293,-1179,7.4,2)]
    return s


def vsesvyatskaya():
    # O-40-057 locates an old burial ground west of the railway.
    # Only the identifiable breaks in the canopy along OSM 740130105
    # are modelled. The older boundary under the pines is uncertain.
    s = RuralSite("vsesvyatskaya-west", "Кладбище у Всесвятской",
                  "В лесу западнее посёлка, на дороге к пруду",
                  "всесвятская всесвятское половинка",
                  [(14205,-7652), (14206,-7684), (14223,-7709), (14259,-7716),
                   (14287,-7708), (14319,-7703), (14352,-7711), (14388,-7712),
                   (14403,-7699), (14424,-7697), (14432,-7666), (14426,-7647),
                   (14401,-7642), (14357,-7648), (14315,-7650), (14287,-7645),
                   (14264,-7626), (14248,-7622), (14219,-7628)], 257)
    s.aisle(2.85, "", (14575.57,-7601.27), (14368.77,-7648.83),
            (14301.91,-7655.45), (14225.09,-7626.5))
    s.aisle(1.6, "e", (14337.3,-7651.94), (14337.7,-7660.2), (14340.6,-7668.4),
            (14345.5,-7676), (14347.1,-7682.5), (14349,-7690.8), (14349.3,-7697.8))
    s.aisle(1.17, "e", (14345.5,-7676), (14356.2,-7674.5), (14365.8,-7674.4),
            (14372.4,-7671.5), (14380.8,-7667.1), (14387,-7663.7),
            (14397.3,-7659.2), (14412.8,-7654.7))
    s.aisle(1.44, "e", (14390.6,-7643.8), (14392.1,-7650.5), (14397.3,-7659.2),
            (14401.5,-7669.6), (14400,-7675.7), (14395,-7684.6), (14390.2,-7690.7))
    s.aisle(1.04, "e", (14317.25,-7653.94), (14315.1,-7666.7), (14310.8,-7681.9),
            (14310.4,-7693.8))
    s.aisle(1.27, "e", (14276.63,-7645.92), (14273.8,-7655.8), (14271.5,-7668.7),
            (14269.1,-7682.9), (14266.3,-7692.4), (14261.7,-7704.3))
    s.aisle(1.18, "e", (14240.6,-7632.35), (14237.3,-7643.6), (14234.7,-7655.4),
            (14232,-7668.6), (14229.4,-7681.1), (14224.7,-7699.7))
    s.aisle(.95, "e", (14234.7,-7655.4), (14247.8,-7659.2), (14258.9,-7664.7),
            (14271.5,-7668.7), (14277.9,-7672.7))
    s.entrance(14337.7,-7660.2, -168, 1.74)

    s.section(-13,.39, (14211,-7688), (14222,-7698), (14229,-7674),
              (14233,-7658), (14217,-7652), (14212,-7668))
    s.section(-21,.43, (14232,-7698), (14241,-7703), (14250,-7682),
              (14256,-7667), (14235,-7659))
    s.section(-9,.53, (14255,-7705), (14271,-7702), (14277,-7687),
              (14279,-7662), (14261,-7657), (14256,-7682))
    s.section(-20,.39, (14229,-7650), (14256,-7658), (14260,-7645),
              (14235,-7635))
    s.section(-12,.48, (14243,-7629), (14256,-7633), (14254,-7626), (14248,-7625))
    s.section(-12,.32, (14305,-7688), (14318,-7693), (14325,-7667),
              (14313,-7661))
    s.section(12,.56, (14348,-7697), (14367,-7700), (14371,-7681),
              (14359,-7677), (14344,-7680))
    s.section(16,.53, (14337,-7675), (14361,-7673), (14358,-7657),
              (14329,-7661))
    s.section(18,.62, (14388,-7681), (14402,-7681), (14407,-7663),
              (14401,-7655), (14387,-7659), (14381,-7667))
    s.section(8,.25, (14412,-7689), (14423,-7688), (14425,-7671),
              (14414,-7670))

    # Keep the dense conifer strips separating the occupied glades.
    s.copse(29,15, (14210,-7670), (14225,-7706), (14263,-7708), (14257,-7689),
            (14230,-7673), (14224,-7639), fir=.34)
    s.copse(36,17, (14285,-7703), (14308,-7699), (14304,-7667),
            (14278,-7654), fir=.74)
    s.copse(16,12, (14232,-7677), (14275,-7708), (14279,-7664),
            (14256,-7651), fir=.16)
    s.copse(19,16, (14317,-7699), (14343,-7703), (14333,-7667),
            (14319,-7666), fir=.72)
    s.copse(25,17, (14370,-7707), (14390,-7704), (14383,-7655),
            (14365,-7659), fir=.79)
    s.copse(28,17, (14391,-7703), (14425,-7693), (14429,-7661),
            (14409,-7651), (14410,-7680), fir=.76)
    s.solitary = [(14256,-7648,14.4,2), (14264,-7650.2,14.5,1),
                  (14309,-7668,17.4,1), (14331,-7675,16.3,2),
                  (14368,-7673,14.1,3), (14416,-7655,17.4,1)]
    return s


def skalny_south():
    # A second lane leaves the road to Polovinka 370 m southeast of
    # the signed entrance. Several small clearings in the broad forest
    # strip between the two show rows too. Keep the dense pine stands.
    s = RuralSite("skalny-south", "Кладбище у Скального · южный участок",
                  "Сосновый бор у дороги на Половинку",
                  "скальный скальнинское скальненское южный въезд половинка",
                  [(10574,-5695), (10592,-5723), (10602,-5745), (10616,-5770),
                   (10632,-5784), (10653,-5776), (10689,-5751), (10743,-5694),
                   (10790,-5646), (10825,-5615), (10854,-5584), (10868,-5568),
                   (10895,-5535), (10898,-5509), (10902,-5450), (10897,-5431),
                   (10861,-5424), (10826,-5427), (10807,-5443), (10797,-5471),
                   (10798,-5510), (10784,-5550), (10758,-5585), (10737,-5609),
                   (10706,-5619), (10671,-5626), (10639,-5614), (10631,-5581),
                   (10616,-5584), (10587,-5610), (10551,-5648), (10548,-5672)], 504)
    # Existing city.2331 runs through the pines from the southeast turn.
    s.aisle(3.50, "", (10928.1,-5552), (10922.4,-5545.3),
            (10906.8,-5514.3), (10870.1,-5473.5))
    s.aisle(2.90, "d", (10870.1,-5473.5), (10863.7,-5466.5), (10859.3,-5460),
            (10855.4,-5452.2), (10854.4,-5446.5), (10854.6,-5441.1),
            (10854.1,-5434.6), (10850.2,-5425.1), (10849.5,-5423.6))
    s.aisle(1.46, "e", (10859.3,-5460), (10853.3,-5463.3), (10848.5,-5472.9),
            (10846.8,-5488.3), (10844.1,-5499.2), (10841.7,-5508.2),
            (10841.1,-5518.8), (10837.2,-5529.6))
    s.aisle(1.25, "e", (10854.4,-5446.5), (10850.8,-5448.9), (10844,-5456.4),
            (10840,-5464), (10834,-5474.5), (10825.1,-5474.1),
            (10816.6,-5479.3), (10812.5,-5489.7))
    s.aisle(.98, "e", (10854.1,-5434.6), (10846.9,-5431.2), (10837.7,-5434.3),
            (10832.1,-5438.3), (10826.5,-5445.5), (10820.3,-5459),
            (10816.6,-5479.3))
    s.aisle(1.07, "e", (10863.7,-5466.5), (10872.2,-5460.8),
            (10882.4,-5454.7), (10888,-5457.5))
    # Turn off the original lane outside its iron gate, clear of the posts.
    s.aisle(1.13, "e", (10620.85,-5787.54), (10621.1,-5782.4),
            (10622.5,-5776.1), (10628.8,-5761.4),
            (10637.1,-5743.3), (10642.3,-5721.4), (10645.9,-5707.8), (10645,-5691.1),
            (10644.3,-5678.8), (10631.8,-5665.9), (10613.2,-5651.4),
            (10600.8,-5637.5), (10599,-5622.1), (10602.8,-5612),
            (10609.4,-5605.8), (10620.1,-5599.7), (10626,-5593.8))
    s.aisle(.98, "e", (10600.8,-5637.5), (10591.6,-5644.1), (10577.3,-5662.3),
            (10569.8,-5660.5), (10561.1,-5652.8))
    s.aisle(1.06, "e", (10628.8,-5761.4), (10641.3,-5766.5), (10649.1,-5749.5),
            (10660.8,-5723.7), (10673.3,-5694.5), (10676.4,-5677.4),
            (10688.1,-5653.3), (10695.4,-5634.4), (10709.3,-5633.3), (10728.1,-5633.5))
    s.entrance(10863.7,-5466.5, 38, 3.45)

    # Recently kept plots on both sides of the short curved approach.
    s.section(34,.90, (10846,-5455), (10856,-5472), (10864,-5468),
              (10852,-5449))
    s.section(32,.82, (10858,-5455), (10870,-5473), (10877,-5467),
              (10865,-5451))
    s.section(30,.74, (10856,-5442), (10858,-5453), (10866,-5449),
              (10865,-5442), (10860,-5438))
    s.section(31,.89, (10843,-5448), (10851,-5448), (10853,-5434),
              (10846,-5431), (10844,-5439))
    s.section(34,.61, (10826,-5451), (10838,-5461), (10844,-5453),
              (10838,-5434), (10827,-5441))
    s.section(11,.49, (10825,-5483), (10838,-5480), (10843,-5467),
              (10824,-5469))
    s.section(-8,.55, (10809,-5481), (10818,-5490), (10823,-5473),
              (10812,-5461), (10810,-5471))
    s.section(4,.40, (10836,-5519), (10846,-5518), (10853,-5500),
              (10839,-5495), (10835,-5504))
    s.section(18,.39, (10852,-5495), (10866,-5492), (10864,-5479),
              (10852,-5482))
    s.section(31,.59, (10878,-5466), (10889,-5465), (10891,-5457),
              (10883,-5453), (10874,-5459))
    # Small groups under deciduous trees along the older paths.
    s.section(-22,.38, (10615,-5767), (10639,-5778), (10654,-5757),
              (10628,-5741))
    s.section(-16,.31, (10626,-5736), (10660,-5753), (10672,-5736),
              (10639,-5712), (10631,-5716))
    s.section(-12,.25, (10643,-5712), (10670,-5727), (10683,-5700),
              (10662,-5692), (10646,-5698))
    s.section(-24,.18, (10667,-5688), (10691,-5701), (10712,-5671),
              (10687,-5658))
    s.section(35,.24, (10694,-5653), (10718,-5659), (10740,-5641),
              (10733,-5623), (10710,-5627), (10694,-5634))
    s.section(-26,.25, (10615,-5674), (10649,-5683), (10657,-5664),
              (10621,-5653))
    s.section(18,.32, (10548.8,-5668), (10575,-5676), (10582,-5655),
              (10555,-5649))
    s.section(32,.46, (10585,-5656), (10596,-5654), (10604,-5635),
              (10590,-5636))
    s.section(30,.46, (10594,-5623), (10602,-5622), (10604,-5600),
              (10598,-5604))
    s.section(37,.74, (10606,-5604), (10612,-5612), (10630,-5595),
              (10626,-5586), (10617,-5591))

    # Keep the light in the open lane. Retain mature conifers in strips
    # and only a few isolated veterans above the better-lit terraces.
    s.solitary = [(10841,-5439,16.0,1), (10850.3,-5486,15.1,3),
                  (10843.5,-5468,17.0,1), (10875.4,-5450,13.5,3),
                  (10883.1,-5450.8,16.9,1), (10830,-5462.7,11.1,2),
                  (10819.3,-5474.1,13.6,2), (10867.4,-5429,12.7,1),
                  (10857.6,-5426.4,8.8,2), (10841.3,-5493.6,13.4,1)]
    s.copse(84,12, (10611,-5767), (10646,-5780), (10677,-5755),
            (10695,-5691), (10642,-5683), (10612,-5729), fir=.18)
    s.copse(94,15, (10548,-5671), (10614,-5754), (10645,-5683),
            (10603,-5641), (10580,-5647), fir=.57)
    s.copse(43,14, (10579,-5648), (10641,-5680), (10660,-5631),
            (10634,-5613), (10622,-5597), (10604,-5617), fir=.47)
    s.copse(100,15, (10671,-5769), (10750,-5686), (10759,-5608),
            (10618,-5632), fir=.47)
    s.copse(97,17, (10747,-5696), (10852,-5595), (10804,-5526),
            (10728,-5625), fir=.76)
    s.copse(75,14, (10788,-5584), (10861,-5584), (10898,-5542),
            (10854,-5512), (10794,-5517), fir=.34)
    s.copse(37,15, (10861,-5533), (10891,-5546), (10902,-5469),
            (10873,-5465), (10862,-5488), fir=.94)
    s.copse(23,14, (10798,-5523), (10833,-5522), (10835,-5483),
            (10798,-5465), fir=.83)
    s.copse(10,12, (10812,-5457), (10826,-5457), (10830,-5431), (10809,-5440))
    return s


def main():
    STAGING.mkdir(parents=True, exist_ok=True)
    plans = [site().prepare() for site in (upper_kalino, vsesvyatskaya, skalny_south)]
    cuts = []
    trees = []
    for plan in plans:
        trees.extend(plan.pop("cover"))
        clear = Polygon(plan.pop("clear"))
        # Include approaches outside the old rows. The main highway
        # and existing streets already have corridors of their own.
        lanes = [LineString(zip(p[::2], p[1::2])).buffer(w*.5 + 1.25)
                 for w, kind, p in plan["paths"]]
        combined = unary_union([clear.buffer(1), *lanes]).simplify(.25)
        cuts.append([[round(x, 2), round(z, 2)] for x, z in combined.exterior.coords[:-1]])
    dump(STAGING / "east_clear.json", cuts)
    dump(STAGING / "east_trees.json", trees)
    dump(SRC / "forest_burial.json", plans)


if __name__ == "__main__":
    main()
