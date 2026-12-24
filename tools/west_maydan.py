"""2-й Майдан, Chusovoy. Rebuild the surveyed infill without network calls.

Local x (east), z (south) are in metres. The tables below were digitised by
hand on orthophotos. Yandex supplied the address matches. The old 2010 Esri
mosaic was checked for earlier buildings. OSM supplied road connections and
two building locations (52431479/80, 1434554275 and 1465304885).
Run: python tools/west_maydan.py
"""
import json
import math
from pathlib import Path
from shapely.geometry import LineString, Point, Polygon
from shapely.geometry.polygon import orient
from shapely.ops import unary_union

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "src"
REVIEW = ROOT / ".build/dec24-glades/settlements"
STREET = "улица 2-й Майдан"
PLAN = {k: [] for k in "buildings fences wickets plots paths roads trees lamps clear".split()}

def dump(path, data):
    path.parent.mkdir(exist_ok=True, parents=True)
    path.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":"), allow_nan=False) + "\n", encoding="utf8")

def pt(x, z):
    return [round(x, 2), round(z, 2)]

def box(x,z,w,d,angle):
    c,s = math.cos(math.radians(angle)), math.sin(math.radians(angle))
    return [pt(x+u*c-v*s,z+u*s+v*c) for u,v in
            [(-w/2,-d/2),(w/2,-d/2),(w/2,d/2),(-w/2,d/2)]]

def parts(g, kind):
    if g.is_empty: return
    if g.geom_type == kind: yield g
    elif hasattr(g, "geoms"):
        for q in g.geoms: yield from parts(q, kind)

def ring(poly):
    assert poly.is_valid and not poly.interiors
    return [pt(*p) for p in list(orient(poly, 1).exterior.coords)[:-1]]

def road(name, width, surface, points):
    PLAN["roads"].append([name, width, surface, points])
    return points

# Keep the western junction fixed on the existing eastern trunk road (370).
# The OSM centre lines farther east were shifted onto the visible wheel tracks.
main = road(STREET, 5.3, "d", [
    [1202.3,5696.6],[1220,5697.2],[1295,5702.3],[1362,5708],[1397,5711.7],
    [1418,5713.4],[1464.7,5717.6],[1505,5721],[1550,5725],[1610,5731.3],
    [1669,5737.4],[1693,5739.6],[1716,5742.3],[1739,5742.3],[1765,5745.1],
    [1822,5752.2],[1852,5756],[1872.6,5758.8],[1904,5764],[1931,5770.9],
    [1994,5788.7],[1999,5789.5],[2004,5787.1],[2019,5766],[2032,5750.4],
    [2046,5737.2],[2051.5,5729.3],[2050.8,5715],[2040,5680],[2041,5666.7],
    [2046.9,5634.3],[2046.3,5621.1],[2040.2,5599.5],[2037.1,5582.3],[2032,5566.6]])
south = road("", 4.15, "d", [main[6],[1458.7,5737.4],[1443.7,5790.6],
    [1430,5836.1],[1418.5,5873.3],[1411.1,5892.8],[1403.4,5908.2],[1398.3,5916.7],
    [1393,5920.5],[1389,5921],[1381,5919.3],[1351.4,5909.4],[1319.2,5896.2],
    [1312.1,5894.8],[1306.4,5895.8],[1301.8,5900.9],[1283,5949.8],[1278.8,5965.4],
    [1278,5972.3],[1284.8,5979.3]])
southEnd = road("", 2.9, "d", [south[5],[1413.8,5894.4],[1417,5909.4],
    [1422,5930.7],[1428,5946.1],[1434.3,5968.5],[1446.6,6009]])
northWest = road("", 3.65, "g", [main[5],[1419.9,5708.8],[1421.4,5686],
    [1423.1,5650],[1424.3,5618],[1426.8,5606.7],[1433.9,5600.6],[1446.3,5598.2],
    [1488,5602.6],[1504.6,5605.7],[1538.8,5605.2]])
northTrack = road("", 2.55, "d", [northWest[-1],[1548.3,5599],[1558.4,5574.4],
    [1617,5553.7],[1645,5549.5],[1657.5,5553.8],[1662.4,5575.9],[1663.7,5599.2]])
northEast = road("", 3.15, "d", [northTrack[-1],[1668.9,5620.1],[1676.5,5650.3],
    [1685,5676.3],[1694.6,5695.5],[1700.6,5707.5],[1699.4,5724.7],main[11]])
lower = road("", 3.05, "d", [main[12],[1718.3,5749],[1721.2,5787.2],[1721.6,5804.9],
    [1718.5,5829],[1719.6,5849.4],[1722.8,5856],[1728,5860],[1739,5862.9],
    [1794,5868.6],[1817,5868.4],[1856.8,5873.9],[1865.5,5874.4]])
upper = road("", 3.05, "d", [main[12],[1719.1,5731.8],[1728.9,5721.4],[1737.4,5714],[1737.9,5703],
    [1737.9,5699.4],[1746.2,5682.7],[1753.5,5676.5],[1761.4,5670.3],[1808.4,5666.4],[1812.1,5665.1]])
loop = road("", 2.6, "d", [upper[5],[1754.8,5654.2],[1764,5622],[1772,5597],
    [1792.2,5572.6],[1821.3,5547],[1871.2,5518.8],[1901,5511.2],[1945,5502.6],
    [1961,5499.4],[1981,5510],[2012,5534],[2021.2,5542.4],main[-1]])
inner = road("", 3.35, "d", [main[17],[1873.5,5745.1],[1874.1,5701],
    [1874.6,5680.1],[1875.2,5664.4],[1874.2,5634],[1870.7,5622.2]])
field = road("", 2.25, "d", [inner[3],[1879.6,5676.9],[1927.4,5684],[1962.7,5693.8],
    [2000.6,5704.7],[2038.3,5711.3],[2050.8,5715]])
# Unpaved backyard drives are visible in the same mosaic as the roofs.
drives = [
 (2.75, [[1382,5710],[1379,5732],[1374,5770.7],[1369.4,5794.4]]),
 (2.9, [[1419,5872.4],[1411,5871.5],[1399.6,5862.2],[1388.5,5854.3]]),
 (2.6, [[1440.2,5802],[1460.4,5806.6],[1495,5817.4]]),
 (2.9, [[1862,5874.1],[1864.8,5841],[1867,5810],[1866.9,5798],[1872.6,5758.8]]),
 (2.7, [[1780.5,5747.1],[1780.6,5732.3],[1779.3,5705.7]]),
 (2.5, [[1805,5750.1],[1805.5,5732.2],[1805.5,5716.8]]),
 (2.75, [[1833.1,5753.7],[1834.1,5727.4],[1833.6,5722.8]]),
 (2.4, [[1948,5775.7],[1941,5801.7],[1936,5813.8],[1929.7,5818.8]]),
 (2.4, [[1956.9,5778.1],[1952.7,5797.2],[1951.9,5815.3]]),
 (2.4, [[1996.5,5789.3],[1999.9,5800.1],[1996.8,5821.5]]),
 (2.75, [[1990.2,5701.3],[1982.7,5724.1],[1973.5,5748.7]]),
 (2.65, [[2040.2,5599.5],[2044.3,5615],[2051,5619],[2055,5621]]),
 (2.4, [[1557.5,5725.8],[1557.1,5718],[1557.8,5669],[1555.5,5660.1]]),
 (2.75, [[2033,5570],[2021.6,5567.4],[2015,5567.6],[2012.2,5579.5]]),
]
for width, line in drives:
    PLAN["paths"].append([width, line, "d"])

# Columns: matched house number, type, centre x z, lengths east/south before
# rotation, clockwise angle in degrees, observed roof palette, finish override.
# '-' denotes a roof without a defensible address match. Upper case C denotes
# a tall cottage. The house/shed distinction and façade finishes are estimates.
SHAPES = """
# Northern side from the forest entrance to the pylon belt
23В c 1400.3 5693.6 11.9 11.2 6 mint
- g 1390.8 5692.3 5.8 12.8 6 zinc
- s 1391 5701.1 6.1 3.0 7 tin
- p 1409 5662 3.2 7.2 6 tin
- p 1407.5 5673 3.6 9.4 7 tin
- p 1402.3 5673 3.5 8.8 7 tin
23Г h 1411.1 5625 7.8 11.2 4 ox
23Д c 1434.1 5650.3 10.5 13.7 8 zinc
- b 1456.6 5656.6 4.8 7.1 8 blue
- s 1456.9 5647.2 4.9 4.0 8 sand
23Е C 1476.4 5620 16.1 11.5 4 red brick
- s 1471.4 5628.3 6.0 4.3 5 red
- b 1457.8 5631.9 5.3 10.1 8 navy
- g 1492.3 5633.8 9.3 16.2 5 red
- s 1488.8 5649.7 12.4 5.5 4 red
24В c 1531.6 5618.9 7.8 12.1 4 red
22Б h 1546.3 5653.1 6.7 12.3 -8 rus
- g 1553.8 5652.2 5.5 7.8 -8 brown
- p 1516.2 5647.3 3.1 6.3 3 tin
- p 1572 5681.6 2.8 9.6 -4 tin
- p 1562.1 5698.4 3.7 5.3 -4 tin
20В h 1640.9 5603.4 9.2 7.4 -12 brown
- g 1646.7 5610.6 10 5.7 -12 tin
- s 1624.9 5604.4 6.8 4.7 -12 rus
20Б C 1651.1 5634.4 11.9 9.4 -13 slate
20А c 1655.9 5649.5 10.8 7.5 -12 slate
- s 1661.6 5670.8 5.1 5.8 -8 tin
- s 1663.9 5663.1 4.2 5.4 -8 brown
- p 1656.5 5671.9 2.8 6.1 -8 tin
- p 1655.1 5659.5 3.2 6.8 -8 tin
- p 1632 5620.2 2.5 8.7 -10 tin
- s 1626.9 5643.3 7.6 4.7 -12 brown
- h 1443.6 5695.2 8.4 7.1 5 ox
- s 1443.3 5688.5 8.1 4.4 5 zinc
- s 1449.2 5705.2 5.9 5.6 7 rus
- p 1441.3 5704 2.8 6.3 6 tin
23А h 1464.6 5698.4 6.6 13.3 6 ox
- s 1478.3 5705.4 6.3 4.6 6 slate
- p 1483.5 5682.5 3.1 6.7 8 tin
22А h 1497.5 5705.5 6.3 10.9 3 brown
24А c 1547.7 5708.6 10.8 12.2 -3 slate
- s 1551.3 5699.7 6.3 3.2 -4 tin
- s 1570.9 5713.8 4.9 7.1 -2 zinc
- g 1578.1 5710.4 6.2 6.6 -2 tin
- g 1586.1 5714.2 6.6 9.3 -4 red
22 h 1597.7 5705.7 11.1 15.4 -3 red
- s 1584.5 5678.7 7.6 3.4 -9 rus
- p 1598.1 5686.5 3.6 7 -3 tin
- p 1605.3 5685.8 3.3 7 -3 tin
- g 1616.2 5719.4 4.8 7.7 3 red
22В c 1627.3 5709.9 10.7 12.1 1 mint
- b 1637.8 5693.5 4.9 6.9 3 zinc
- g 1635.5 5720.3 5.4 7.1 2 slate
20 h 1667.7 5720.4 13.4 5.4 3 brown
- s 1712.6 5722.5 4.7 6.1 -4 slate
# Opposite side of the entrance and the south-west lane
26Д c 1401.3 5731.1 15.2 11.6 7 red
- g 1392.3 5719.5 8.7 4.6 6 red
- s 1407.9 5722.6 5.4 4.1 7 brown
- p 1387.8 5739.8 3.2 9.9 13 tin
- p 1392.8 5741.8 3.7 8 13 tin
26Г C 1429.1 5750.2 10.3 12.1 18 navy
- b 1433.3 5741.1 6.2 4.2 16 zinc
- p 1426.6 5773.9 2.9 9.2 19 tin
- s 1364.5 5771.2 5.1 6.3 11 ox
26Е h 1389 5789 7.4 11.2 13 red
26Б c 1429.4 5791.9 9.9 15.8 14 brown
- g 1438.5 5788.7 4.7 4.7 14 brown
- p 1413 5802.8 3.2 7.2 15 tin
- p 1420.1 5807.1 3.2 6.6 16 tin
- c 1417.6 5819.9 16.7 10.4 16 navy
- b 1405.6 5819.4 5 11.2 17 ox
- s 1416 5831 13.4 5.7 17 brown
- p 1391.5 5816.4 3.1 7.3 13 tin
26А h 1411 5854 11.4 8.1 18 zinc
26Ж C 1375.6 5853.4 17.4 14.3 9 red
- s 1354.2 5835.6 9.4 3.6 11 slate
30 h 1353.6 5869.7 11.5 6.6 23 tin
- p 1337.8 5860.4 3.1 7.7 23 tin
- p 1331.4 5868.3 3 8.6 23 tin
- p 1347.1 5884.6 2.9 11.4 22 tin
- s 1339.1 5899.2 7.5 4.1 22 slate
28В h 1388.5 5886.4 7.6 6.3 24 navy
- s 1397.2 5890.6 4.8 4 23 zinc
- g 1362.7 5903.2 19.6 11.5 22 navy
- p 1378.8 5896.4 3.1 8.8 22 tin
- p 1383.8 5898.4 3.1 8.8 22 tin
- p 1393.4 5903.1 3.1 8.8 22 tin
- p 1367.8 5889.4 3.2 9.6 22 tin
- p 1373.1 5891.4 3.1 9.4 22 tin
27Б c 1470.8 5777.5 9.4 11.4 16 slate
- b 1479.1 5758.2 5.9 9.6 16 brown
- s 1474.6 5767.3 6.3 4.3 16 tin
27 h 1472.3 5801.7 6.1 9.6 18 brown
27А h 1452.8 5828.7 4.9 8.6 18 tin
- s 1462 5827 4.7 4.9 18 slate
29 h 1444.2 5859.6 7.6 10.5 20 brown
- s 1466.7 5870.6 5.4 7.8 20 slate
- s 1457 5861.2 6.2 3.7 21 tin
- p 1448 5872.1 3.2 7.4 20 tin
- p 1444.3 5881.4 3.2 7.1 20 tin
31 c 1428.7 5903.3 10 19.7 21 red
- g 1434.6 5888.9 8.2 8 21 zinc
- p 1437.7 5914.1 3.2 6.4 20 tin
- p 1456.8 5895.7 3.1 7.8 20 tin
28А h 1340.6 5918 12.3 6.7 22 tin
- s 1331.9 5915 4.6 6.5 22 brown
- p 1339.9 5932.3 3.1 7.6 21 tin
28 h 1381.3 5934.1 11.3 6.9 19 slate
- p 1363.8 5953.7 3.3 9.2 19 tin
- p 1392.1 5958.6 3.5 7.3 21 tin
- s 1396.2 5940.1 6.6 5.2 21 brown
- g 1412.4 5945.9 18.5 6.2 24 slate
33 h 1464.8 5954.6 7.1 6.1 -21 slate
- s 1476.1 5958.2 4.8 3.7 -21 tin
32 c 1305.8 5979.3 12 13.8 21 brown
- b 1290.9 5988.1 8.3 6.1 19 slate
- p 1320.9 5977.6 10.4 5 20 tin
- p 1322.2 5993.2 3 7.1 20 tin
- p 1278.3 6013.5 4.3 3.1 20 tin
- s 1331.4 5997.2 4 7.1 20 red
- p 1302 6007.8 8.7 3.5 19 tin
- p 1312.6 6013.7 7.7 3.4 20 tin
# Main street, south side to the power line
25В h 1516.3 5734.7 8.6 4.6 7 rus
- g 1532.4 5738.4 8.7 5.1 7 slate
25Б h 1524.2 5743.4 6.1 4.7 7 tin
- p 1540.6 5746.1 3.5 6.7 5 tin
- p 1521.7 5759.1 2.8 9 7 tin
- p 1506.7 5743.3 9.7 2.8 7 tin
25 C 1565.1 5745.9 12.3 15.1 6 zinc
- g 1577.3 5751.4 10.6 8.3 6 tin
- p 1580.2 5766.1 3 9 6 tin
- p 1566.7 5764.6 3 9 6 tin
23 c 1615.6 5750 12.7 16.6 8 zinc
- s 1629.2 5746.7 5.7 5.6 7 rus
- p 1634.3 5774.6 3.2 7.1 7 tin
21 h 1668.1 5748 15.4 5.8 5 brown

# Northern side beyond the line and the two back lanes
18 h 1756.6 5726.1 9.5 5.4 9 slate
- s 1748.3 5719.3 4.5 9.3 9 zinc
- s 1758.4 5732.2 5.9 4 8 tin
- p 1776.5 5735.3 3 8.7 8 tin
16 h 1791.3 5735.8 9.7 6.9 7 brown
- b 1799.8 5737.2 6.5 6.1 8 slate
- p 1794.4 5722.7 6.4 3.2 6 tin
- p 1809.6 5724.6 2.9 14 5 tin
- p 1813.8 5722.8 2.9 12.5 5 tin
14 c 1836.8 5715.4 8.4 9.8 2 tin
- b 1838.3 5703.3 6.1 6.3 3 slate
- s 1847.2 5729 5.3 4.8 6 slate
12 h 1858.4 5740.6 6.1 19 10 brown
- s 1869 5734.7 3.8 6.7 9 rus
14А C 1819.9 5656 11.9 19 -3 blue
- b 1829.2 5644.6 5.4 7.6 -5 sand
- s 1839.4 5666.5 11.2 4.6 5 slate
- s 1815.1 5636.3 3.2 6.3 -4 sand
- s 1845.9 5653.8 3.3 4.3 2 tin
12А c 1885.3 5641.5 6.7 13.2 -3 navy
- s 1891.7 5638.1 5.1 6.5 -2 navy
- s 1879.3 5632.1 5.1 3.6 -2 tin
- h 1885.8 5750.8 6.7 9.1 8 slate
10А h 1909.4 5749.8 7.4 16.6 7 brown
- b 1909.8 5731.1 7.3 6.4 4 tin
- s 1916.6 5752.9 5.1 7.1 8 mint
- h 1930.4 5754.4 6.6 16.9 14 slate
- g 1922.8 5755.5 6.1 9.3 13 tin
- s 1935.4 5739.9 6.1 3.1 15 slate
- p 1923.9 5732.6 3.1 7.3 13 tin
- p 1937.6 5734.4 6.9 3.1 15 tin
- p 1937.4 5758.4 3.1 6.6 15 tin
- h 1948.1 5761.9 6.8 8 15 brown
- s 1954.9 5765.3 3.5 10.4 15 mint
- b 1962.6 5767.4 6.3 11.9 17 rus
8А C 1968.4 5734.1 10.8 13.7 21 red
- g 1962.8 5723.5 4.4 10.6 21 red
- p 1969 5708.1 2.4 6.1 21 tin
- c 1971.5 5769.2 7.6 13.4 17 red
- s 1976.2 5759.6 5.6 5.7 17 slate
- g 1995.5 5780.8 7.8 5.1 14 slate
- s 2011.4 5735.3 5.7 5.2 19 zinc
- c 2022.9 5742.8 8.4 13.1 20 tin
- s 2032.6 5735.4 10.3 5.6 18 brown
1Б h 2050.9 5750.2 15.1 8.8 -20 slate
- g 2064.7 5745.1 11.1 6.4 -20 zinc
# The turn to the north-east and wooded end
1А h 2047.5 5678.2 5 12.3 -4 slate
- s 2055.1 5682.9 5.7 4.7 -5 brown
- s 2047.2 5669.3 4.6 3.1 -5 ox
- h 2018.5 5661.4 8.4 11.1 -4 slate
- g 2009.2 5654.6 7.7 6.2 -4 slate
- b 2022.7 5669.9 5.6 4.9 -6 tin
- b 2061.2 5624.3 8.4 7.2 6 mint
- s 2074.3 5625.4 8.8 8.3 6 sand
- s 2052.7 5626.6 3.7 7.3 3 tin
2В C 1994.4 5609.8 11.7 16.1 15 navy
- s 2008.1 5626.3 8.5 5.7 3 rus
- b 2029.3 5631 7.1 6.3 6 slate
- p 1980.8 5590.2 3.1 9.9 14 tin
- p 1992.2 5626.5 8.4 2.7 6 tin
- s 1966.7 5593.7 7.3 3.1 17 brown
- h 2025.3 5590.8 8.6 14.1 -4 slate
- g 2030.9 5607.1 5.3 10.6 -5 zinc
# The A-frame cabin is matched to the 2Д address and the marked guesthouse.
2Д a 2006.9 5570.7 5.4 6.8 4 tin
2Е h 2054.9 5597.5 9.5 7.6 7 brown
- g 2048.1 5604 4.3 5.6 5 rus
- s 2061.8 5589.9 5.4 4.8 6 ox
- b 2086.3 5606.8 7.4 5.6 6 slate
- p 2071.7 5583.3 8.1 3.1 6 tin
- p 2073.1 5590.1 7 3 6 tin
2Ж c 2056.9 5576.1 10.2 11.1 5 tin
- g 2045.1 5569.5 5.2 7.5 8 ox
- s 2044.3 5579.1 7 5.2 8 rus
2Г h 2052.2 5547.2 10.1 14.6 13 brown
- b 2098.4 5548.4 7.7 8.3 20 red
- s 2083.3 5549.8 8.6 4.8 14 rus
- p 2067.2 5556.7 3.3 7.5 6 tin
- p 2073.4 5558.5 3.1 6.1 6 tin
- s 2069.5 5563.8 11.7 4.1 6 rus
- p 2058.8 5560.7 3 6.8 6 tin
# Lower side of the main street, on both sides of the back track
19 h 1765.2 5756.2 9.7 4.4 6 brown
- p 1771.9 5762.3 3.1 7.3 6 tin
17 h 1791.3 5763.6 9.2 7.6 8 brown
- s 1798.4 5764.4 3.6 6.6 6 tin
- g 1797.1 5778.2 5.1 15.8 3 slate
15 h 1818.4 5763.8 10.3 4.6 9 slate
- p 1827.8 5792.1 3.4 8.3 6 tin
13 h 1840.9 5769.6 10.4 6.8 4 tin
- b 1834.6 5775.5 5.9 4.7 4 brown
- s 1853.6 5765.8 9.1 3.7 5 brown
- g 1893.6 5773.4 9.5 6.1 10 slate
11 c 1893.2 5785.2 10.1 9.5 4 tin
- p 1873.5 5781.7 2.9 7.3 4 tin
- s 1896.3 5808.4 5.1 6.9 -6 zinc
- s 1889.7 5820.4 6.4 7.2 -7 tin
9 h 1925 5779.5 6.3 6.4 15 slate
7 h 1943.4 5814 8.1 7.4 0 tin
- s 1945.9 5822.6 5.1 4.1 1 slate
5 c 1961.8 5816.1 10.1 7.4 4 blue
- b 1953.4 5821.6 4.3 4.6 4 blue
- h 1977.7 5814.3 9.2 8.1 1 navy
- p 1969.7 5833.2 9.4 2.8 3 tin
- p 1994.9 5804.1 3.1 6.8 4 tin
3А h 2007.9 5809.3 6.7 8.3 3 slate
- s 2018.1 5805.3 5.2 5.7 5 tin
- p 2016.6 5822.1 9.1 3.5 4 tin
- p 2012.9 5831.1 3.2 6 4 tin
- b 2015.3 5837.3 6.5 4.6 3 navy
- s 2048.7 5812.2 9.4 4.2 -6 slate
# Forest edge on the south side
19А h 1738.4 5821.1 12.4 7.2 9 slate
- s 1746.6 5828.8 5.3 4.6 7 zinc
- s 1744.9 5838.7 5.1 4.1 6 brown
- s 1762.1 5805.5 4.8 3.6 4 rus
17А h 1768.1 5858.4 10.7 5.6 3 zinc
- s 1784.5 5837.1 8.3 4.7 8 sand
- h 1787.9 5859 7.3 7.1 3 tin
15Б h 1811.2 5849.9 6.4 6.1 7 rus
- b 1819 5846.5 6.9 5.4 7 zinc
- s 1824.6 5815.2 6.1 4.6 5 brown
13А c 1844.8 5850.5 12.9 8.3 6 red
- g 1849.5 5860.4 7.3 7.2 5 zinc
- s 1857.6 5859.4 4.1 6.5 4 red
- p 1844.5 5836.4 2.8 11.6 7 tin
- p 1858.6 5834.8 8.8 2.8 4 tin
- p 1856.7 5830.3 6.4 2.8 4 tin
11А c 1876.1 5836.7 9.1 8.2 1 tin
11Б h 1898.6 5843.8 12.6 5.9 -2 slate
"""
KINDS = dict(h="house", c="cottage", C="cottage", a="cottage",
             g="garage", b="bath", s="shed", p="greenhouse")
HUES = dict(mint="#448376", red="#a44237", blue="#396db1", ox="#8b4138",
            rus="#985e4a", navy="#405877", slate="#666972", tin="#9da4a2",
            sand="#c6ad8e", brown="#6d5552", zinc="#afbcbf")
TIMBER = ["#a9825f","#896a52","#c39465","#9e7150","#b8956c","#ad8966"]
CLAPBOARD = ["#c6c289","#9dbfb7","#c3af8e","#d1c097","#dfd9c7","#96a8b6","#d9b687"]
TRIM = ["#f2edd9","#78b1a2","#ede3c6","#c9dee1","#91c0d0","#ece8e1"]
RESIDENCES = {"house", "cottage"}
GEOM = []
for row in SHAPES.strip().splitlines():
    if not row or row.startswith("#"): continue
    num, t, *fields = row.split()
    x,z,w,d,angle = map(float,fields[:5])
    colour = fields[5]
    seed = round(x*29) + round(z*31)
    profile = "log" if t in {"h","b"} else "boards"
    if len(fields)>6: profile = fields[6]
    palette = TIMBER if profile=="log" else CLAPBOARD
    kind = KINDS[t]
    p = box(x,z,w,d,angle)
    ident = {"23В":"1434554275","31":"1465304885","2Д":"maydanAF"}.get(num, f"maydan{round(x*10)}_{round(z*10)}")
    b = dict(id=ident, p=p, kind=kind, village="2-й Майдан", roof=HUES[colour])
    if kind in RESIDENCES:
        if num!="-": b["address"] = f"{STREET}, {num}"
        if num=="26А": b.update(sourceDate="2010-07-18", archive=2010)
        levels = 2 if t=="C" else 1
        b.update(levels=levels, wall=palette[seed%len(palette)] if profile!="brick" else "#b87959",
                 trim=TRIM[seed//5%len(TRIM)], finish=profile,
                 height=round((5.69 if levels==2 else 3.03)+(seed%7)*.072,2),
                 shape="hipped" if num in {"26Д","14","20Б","27Б","25","23Е","2Г","23"} else "gable",
                 porchType=["open","plain","veranda","open"][seed//3%4],
                 rise=round(min(3.8,min(w,d)*(.235+(seed%6)*.018)),2))
        if t=="a":
            b.update(custom=True, name="Лесная сказка", height=.35, rise=6.63,
                     wall="#35434a", roof="#b9c9d4", front=2)
    elif kind in {"bath","garage","shed"}:
        b.update(shape="shed" if t=="s" or (t=="g" and min(w,d)<7) else "gable")
    GEOM.append(Polygon(p))
    PLAN["buildings"].append(b)

# Guides for route and fence clearance.
ROADS = [(LineString(p), w) for _,w,_,p in PLAN["roads"]]
ACCESS = ROADS + [(LineString(p), w) for w,p in drives]
POWER = [Point(*v).buffer(5.4) for v in [(1749.12,5586.5),(1728.43,5710.54),(1712.31,5799.95),(1687.86,5932.06)]]
BACKBONE = unary_union([line.buffer(w/2) for line,w in ROADS])
DRIVES = unary_union([line.buffer(w/2) for line,w in ACCESS])
BUILT = unary_union(GEOM)
POSTS = unary_union(POWER)


# Each front faces a walkable drive. A setback in front of the wall reserves
# room for the stairs. Never run a front walk through another roof or a pylon.
def front_steps(g,k):
    a,b = list(g.exterior.coords)[k:k+2]
    l = math.dist(a,b)
    h = (b[1]-a[1])/l, (a[0]-b[0])/l
    mid = [(a[0]+b[0])*.5,(a[1]+b[1])*.5]
    return mid, h

def entrances(g, building):
    best = None
    for k in ([2] if building.get("custom") else range(4)):
        mid, (ux,uz) = front_steps(g,k)
        nose = pt(mid[0]+ux*1.97,mid[1]+uz*1.97)
        initial = pt(mid[0]+ux*.08,mid[1]+uz*.08)
        for line,w in ACCESS:
            n = Point(*nose)
            dist = line.project(n)
            home = line.interpolate(dist)
            if best and home.distance(n) > best[0] + 1: continue
            for offset in (0,4,-4,9,-9,17,-17):
                q = line.interpolate(max(0,min(dist+offset,line.length)))
                gap = q.distance(n)
                if best and gap>best[0]+.1: continue
                forward = (q.x-mid[0])*ux+(q.y-mid[1])*uz
                if forward < .25: continue
                end = pt(q.x,q.y)
                pts=[initial,end] if forward<2.5 or gap<1.15 else [initial,nose,end]
                path = LineString(pts)
                score = path.length + max(0,path.length-forward)*.45 - w*.13
                if best and score>=best[0]: continue
                if path.intersects(BUILT) or path.intersects(POSTS): continue
                # The centre line alone is insufficient for wider garden paths.
                tail = LineString([path.interpolate(min(1.2,path.length*.8)),*pts[1:]])
                if tail.distance(BUILT)<min(.64, path.length*.56): continue
                best = score,k,pts
                if offset==0: break
    return best

def facings():
    for b,g in zip(PLAN["buildings"],GEOM):
        if b["kind"]=="greenhouse":continue
        home=b["kind"] in RESIDENCES
        garage=b["kind"]=="garage"
        route=entrances(g,b) if home or garage else None
        if route:
            _,k,pts=route
            b["front"]=k
            if home or (garage and LineString(pts).length<15):
                width=1.12 if home else 2.35
                PLAN["paths"].append([width,pts,"p" if home else "g"])
        else:
            if home: raise ValueError(f"Missing approach at {g.centroid}")
            b["front"]=min(range(4),key=lambda i:Point(*front_steps(g,i)[0]).distance(DRIVES))

facings()


# Trace compound outer edges and the visible seams between neighbouring gardens.
# Line colours and fence materials are estimates. Fine divisions use low wire.
COMPOUNDS = """
garden wood 1383 5705 1388 5654 1399 5612 1418 5614 1415 5674 1413 5708
mesh 1388 5654 1415.9 5656
wire 1398 5654 1394 5681

garden metal 1424 5708 1427 5653 1431 5614 1446 5603 1498 5608 1498 5615 1542 5612 1542 5638 1555 5641 1574 5640 1584 5719 1538 5719 1498 5715
mesh 1426 5672 1450 5671 1473 5659 1499 5655 1498 5614
wood 1499 5655 1501 5644 1542 5640
wire 1431 5635 1454 5636 1456 5605
wood 1450 5709 1452 5670 1454 5636
mesh 1452 5670 1499 5676 1499 5655
wire 1476 5713 1478 5673
metal 1494 5715 1496 5675
hedge 1499 5676 1546 5674 1542 5640
wire 1512 5716 1513 5675
mesh 1539 5719 1546 5674
wire 1558 5719 1558 5675 1578 5672

garden wood 1580 5673 1615 5668 1606 5603 1654 5593 1662 5621 1670 5658 1676 5676 1680 5694 1679 5731 1584 5724
mesh 1615 5668 1664 5661 1669 5656
metal 1613 5650 1666.9 5645
mesh 1610 5628 1662 5621
picket 1607 5726 1606 5669
wood 1617 5727 1614 5694 1615 5668
mesh 1638 5728 1640 5665
picket 1640 5682 1678 5679

orchard wood 1360 5789 1372 5756 1380 5716 1414 5718 1457 5723 1439 5785 1424 5830 1409 5864 1382 5859 1347 5850 1352 5828
hedge 1360 5789 1396 5802 1418 5809 1431 5810
mesh 1396 5802 1408 5760 1414 5718
picket 1372 5756 1408 5760
wire 1404 5773 1441 5781
mesh 1352 5828 1389 5832 1421 5839
wire 1389 5832 1396 5802
metal 1396 5859 1400 5834

garden picket 1314 5881 1330 5846 1347 5850 1382 5859 1409 5871 1404 5898 1396 5912 1388 5915 1325 5891
mesh 1325 5891 1347 5850
wood 1347 5900 1365 5855
wire 1378 5911 1394 5865

garden metal 1450 5788 1470 5724 1537 5731 1544 5766 1502 5814 1518 5823 1477 5857 1436 5840
wood 1460 5757 1482 5763 1494 5726
hedge 1452 5780 1494 5794 1502 5767 1482 5763
mesh 1502 5767 1544 5766
wire 1519 5767 1523 5729
mesh 1444 5811 1495 5829
picket 1477 5857 1468 5836
wire 1478 5790 1466 5820

garden wood 1416 5893 1435 5847 1496 5875 1471 5929 1429 5913
wood 1424 5873 1482 5903
wire 1460 5858 1449 5885
mesh 1454 5922 1464 5894

garden metal 1431 5943 1477 5936 1485 5962 1441 5976
mesh 1439 5988 1487 5972 1497 6006 1449 6021
wire 1440 5973 1449 6021

orchard wood 1284 5954 1308 5901 1322 5904 1380 5926 1395 5926 1408 5916 1424 5943 1380 5974 1334 5970
mesh 1334 5970 1358 5918
wire 1368 5973 1380 5926
mesh 1391 5965 1402 5922

garden picket 1268 6024 1293 5960 1339 5972 1312 6040
mesh 1277 6001 1327 6017
wire 1290 5968 1317 5978

garden metal 1548 5731 1602 5736 1651 5741 1684 5744 1680 5806 1649 5809 1608 5793 1554 5792
wood 1602 5736 1598 5793
wire 1618 5796 1632 5740
mesh 1651 5741 1649 5809
picket 1676 5766 1650 5763

garden picket 1810 5666 1816 5610 1817 5591 1841 5589 1848 5654 1846 5696 1811 5691
mesh 1816 5606 1842 5607
wood 1810 5676 1847 5674
wire 1828 5675 1828 5693

orchard wire 1878 5652 1879 5629 1891 5620 1901 5628 1897 5664 1882 5661

garden wood 1742 5736 1750 5687 1799 5686 1811 5691 1846 5696 1869 5703 1868 5750 1805 5745
mesh 1771 5741 1777 5687
wire 1783 5743 1787 5687
mesh 1805 5745 1811 5691
wood 1829 5747 1832 5694
wire 1841 5749 1846 5696

garden metal 1724 5750 1770 5752 1810 5757 1866 5765 1860 5869 1801 5863 1730 5856 1725 5852 1723 5835 1726 5803
mesh 1730 5802 1770 5807 1788 5808 1828 5809 1831 5820 1863 5821
wire 1764 5751 1760 5805 1757 5860
picket 1774 5753 1769 5807
wood 1801 5756 1798 5808 1796 5863
mesh 1831 5760 1828 5809
wire 1831 5820 1829 5867
mesh 1776 5808 1775 5861
wire 1846 5762 1843 5820

orchard wood 1875 5766 1909 5773 1923 5777 1924 5831 1906 5840 1908 5875 1869 5872
wire 1871 5815 1907 5819 1909 5773
mesh 1869 5826 1906 5827
wood 1891 5874 1886 5827

garden wood 1879 5753 1884 5711 1919 5700 1947 5706 1940 5734 1970 5746 1960 5774 1913 5760
mesh 1894 5756 1903 5705
wire 1902 5758 1911 5703
wood 1919 5761 1926 5701
mesh 1940 5768 1952 5706
wire 1955 5772 1961 5741

orchard metal 1941 5732 1952 5691 1984 5702 1972 5745
mesh 1947 5713 1963 5717
wire 1957 5693 1948 5736

garden wood 1963 5774 1977 5737 1996 5746 2004 5717 2037 5727 2043 5734 2023 5750 1999 5784
mesh 1981 5779 1992 5744
wire 1997 5743 2019 5757
picket 2013 5720 2001 5750

garden picket 1926 5778 1956 5786 1995 5796 1994 5837 1950 5838 1928 5826
mesh 1956 5786 1950 5838
wire 1972 5790 1971 5838

garden mesh 1999 5837 2002 5794 2012 5787 2049 5792 2056 5818 2037 5822 2020 5843
wood 2024 5789 2025 5838
wire 2031 5789 2034 5825

yard wood 2039 5751 2056 5738 2078 5732 2085 5748 2044 5764

garden mesh 2044 5681 2049 5640 2083 5648 2077 5685 2047 5691
picket 2061 5643 2058 5688

orchard wood 1971 5632 2036 5636 2035 5667 2031 5692 1998 5693 1979 5679
wire 1991 5632 1987 5677

garden metal 1936 5627 1950 5552 2027 5567 2035 5594 2041 5635
mesh 1943 5584 1976 5594 1997 5583 2033 5582
picket 2020 5566 2021 5582
mesh 2008 5584 2013 5632
wire 1989 5560 1980 5589

garden wood 2032 5553 2042 5532 2104 5540 2117 5575 2104 5633 2051 5634 2046 5612 2042 5583
wood 2035 5560 2062 5567 2108 5573
mesh 2042 5583 2108 5589
picket 2046 5607 2102 5614
wire 2065 5568 2061 5585
"""
def coords(text):
    f=list(map(float,text.split()))
    assert len(f)%2==0
    return list(zip(f[::2],f[1::2]))

PAINT = {
 "metal":("#507568","#77504b","#556e7d","#7b584d","#4f6657"),
 "wood":("#836c53","#85664f","#9a7653","#78634d"),
 "mesh":("#698179","#83918c","#8b958d"),
 "picket":("#95aba2","#ac9264","#88866b"),
 "hedge":("#557246",),"wire":("#8b8781",)
}
FHEIGHT = dict(metal=1.81,wood=1.54,mesh=1.26,picket=1.15,hedge=1.49,wire=1.07)
FENCES = []
LOTS = []
for i,group in enumerate(COMPOUNDS.strip().split("\n\n")):
    header,*lines=group.splitlines()
    cover,kind,points = header.split(" ",2)
    poly=Polygon(coords(points))
    assert poly.is_valid, group
    LOTS.append(poly)
    FENCES.append((kind, poly.exterior))
    for line in lines:
        fence,points = line.split(" ",1)
        FENCES.append((fence,LineString(coords(points))))
    # Break large lawns into pieces outside the road shoulders.
    yard=poly.difference(DRIVES.buffer(.37,quad_segs=2))
    for patch in parts(yard,"Polygon"):
        if patch.area>3:
            PLAN["plots"].append([cover,ring(Polygon(patch.simplify(.28).exterior))])

# Fence panels on either side of real approaches terminate at an open wicket.
# A nearly tangential approach may share a longer opening with the service drive.
WALKS = unary_union([LineString(q).buffer(max(.9,w/2+.4),quad_segs=3) for w,q,_ in PLAN["paths"]])
HARD = unary_union([BACKBONE.buffer(.74),BUILT.buffer(.58),POSTS])
for i,(kind,line) in enumerate(FENCES):
    h=round(FHEIGHT[kind]+(i%3-1)*.07,2)
    colours=PAINT[kind]
    colour=colours[(i//2+1)%len(colours)]
    usable=line.difference(HARD)
    for seg in parts(usable.difference(WALKS),"LineString"):
        if seg.length<1.26:continue
        PLAN["fences"].append([kind,[pt(*p) for p in seg.simplify(.025).coords],h,colour])
    for crossing in parts(usable.intersection(WALKS),"LineString"):
        if not 1.42<=crossing.length<=5.2:continue
        if len(crossing.coords)>2:continue
        PLAN["wickets"].append([kind,[pt(*p) for p in crossing.coords],h,colour])


# Cultivated patches and old rows in the gardens. Edges come from stacks of
# parallel furrows, not an automatic fill of every unoccupied yard.
BEDS = """
1395 5666 12 17 7
1435 5628 10 14 5
1434 5686 7 14 5
1456 5674 11 14 6
1471 5672 17 13 5
1512 5663 15 18 0
1539 5689 12 22 -5
1563 5663 14 29 -4
1567 5695 10 22 -4
1619 5612 16 11 -13
1638 5641 11 9 -12
1618 5653 9 8 -11
1656 5691 22 10 -2
1651 5706 13 15 2
1594 5682 18 7 -9
1400 5745 12 11 14
1403 5761 8 14 13
1410 5781 18 8 16
1399 5814 12 13 17
1416 5837 10 6 19
1352 5880 11 24 22
1331 5873 10 19 22
1365 5885 15 10 22
1392 5899 11 24 20
1470 5874 29 14 23
1482 5886 16 12 22
1463 5901 26 17 20
1447 5910 12 11 22
1367 5953 9 24 19
1396 5962 12 11 24
1326 5936 11 16 23
1327 5949 12 8 24
1284 6011 12 14 20
1304 6017 20 15 20
1450 5970 11 6 -16
1468 5836 23 16 18
1481 5805 11 16 17
1487 5750 14 20 14
1507 5756 20 14 7
1514 5740 14 9 7
1574 5775 35 18 6
1603 5778 12 26 4
1628 5766 16 17 6
1656 5772 15 24 4
1769 5711 12 24 8
1771 5728 12 17 5
1791 5704 8 12 7
1802 5720 11 18 6
1821 5715 8 23 4
1835 5619 16 16 5
1839 5684 12 12 3
1762 5769 16 9 6
1777 5784 13 18 6
1809 5789 20 28 4
1847 5785 15 19 6
1778 5830 16 14 8
1855 5839 16 19 5
1884 5861 14 8 3
1902 5864 11 17 2
1884 5802 7 21 4
1899 5820 6 9 6
1901 5736 9 25 12
1924 5742 9 21 13
1943 5752 9 17 17
1986 5762 13 15 18
2009 5745 15 17 19
1932 5802 9 18 10
1986 5813 6 19 5
1968 5828 13 5 2
2006 5828 6 17 4
2027 5820 19 15 6
2058 5672 13 6 2
2050 5659 6 11 2
1994 5647 21 14 5
1998 5672 14 17 3
1975 5573 44 10 13
1962 5582 19 8 13
2083 5596 35 9 6
2070 5561 27 9 5
"""
WALLS = unary_union([LineString(line) for _,line,*_ in PLAN["fences"]])
BLOCKED = unary_union([WALKS, DRIVES.buffer(.46), BUILT.buffer(.79), WALLS.buffer(.33), POSTS])
CROPS=[]
for row in BEDS.strip().splitlines():
    area = Polygon(box(*map(float,row.split()))).difference(BLOCKED)
    for patch in parts(area,"Polygon"):
        if patch.area < 14 or patch.minimum_rotated_rectangle.area>2.5*patch.area: continue
        q=patch.simplify(.22)
        if q.interiors or not q.is_valid: continue
        p=ring(q)
        if Polygon(p).is_valid:
            PLAN["plots"].append(["beds",p])
            CROPS.append(q)

# At the highway apron the gravel widens for the turn off the paved road.
PLAN["plots"].append(["gravel",[[1206.8,5687.9],[1213.1,5692.6],[1221.1,5694.2],
    [1220.8,5700.6],[1213,5702],[1206,5706.1]]])
for row in """
1410 5702 7 11 6
1437 5752 9 6 19
1454 5778 14 8 15
1488 5609 13 7 3
1814 5667 10 7 2
1832 5721 7 8 5
2019 5573 14 10 5
2044 5585 12 6 7
2069 5625 16 10 5
""".strip().splitlines():
    PLAN["plots"].append(["gravel",box(*map(float,row.split()))])

# Preserve crowns and rows within each cleared compound. Small fruit trees
# are distinct from the large spruces and birches at the edges of the woods.
ROWS = """
# x z  count  dx dz  typical height  species
1215 5684 8 4.7 .4 11 2
1220 5710 8 5 .5 12 1
1257 5709 5 5 .4 9 2
1278 5690 7 4.2 .6 14 1
1310 5694 6 4.8 .3 9 2
1311 5713 8 4.8 .2 12 1
1370 5700 4 4 .3 8 2
1375 5720 5 -1.5 6 12 2
1388 5672 4 .8 -4.7 4 5
1397 5633 5 .8 -4.7 3.8 5
1404 5648 4 3.7 .2 4 5
1411 5651 6 .3 -5 3.6 5
1429 5668 4 4.7 .4 4 5
1442 5663 5 3.4 -1.6 4.4 5
1448 5640 5 .7 -4.7 4.6 5
1451 5600 7 4.2 -1 11 1
1460 5648 5 5 -1.6 3 5
1468 5611 5 4 .3 3.5 5
1506 5637 7 4.4 -.3 3.2 5
1528 5657 5 0 4 3 5
1528 5706 6 -.9 -4.8 3.3 5
1552 5639 5 5 -1.1 8 1
1603 5602 7 5 -1.7 9 1
1588 5672 6 4.5 -.7 5.5 2
1614 5639 6 4.1 -.5 3.8 5
1618 5664 8 5.1 -1 4.2 5
1633 5687 5 .2 -4.4 3.4 5
1680 5694 4 -1.3 -5.5 4 5
1372 5766 5 5 1.8 3.7 5
1374 5785 4 4.8 1.4 3.4 5
1388 5802 6 -5 -1.3 4.5 5
1406 5800 5 4.2 .8 3.2 5
1410 5790 4 4.1 1 3.7 5
1384 5817 8 -4.7 1.4 4.5 5
1390 5846 6 -1 -3.9 3.9 5
1390 5863 7 -4.9 -1.4 4.1 5
1404 5880 4 -1.3 4.4 3 5
1321 5871 5 1.8 -4.5 3.7 5
1300 5934 6 2.1 -5.1 5.9 2
1316 5948 7 -2.6 -3 3.7 5
1348 5924 8 -1.4 4.4 3.8 5
1357 5929 7 -1.3 4.5 3.5 5
1377 5962 4 -1.3 4 5 2
1385 5965 5 4 -1.2 5 2
1401 5927 4 4.4 1.5 3.5 5
1422 5955 5 -4 2.1 3.5 5
1296 5973 6 -2 5 3 5
1321 6008 4 -2 4 3 5
1278 6017 7 5 1.9 3 5
1453 5949 4 5 -.7 3.4 5
1464 5965 5 4.2 -1.6 3.9 5
1456 6007 8 4 -1.6 3.4 5
1431 5914 5 4 2.1 3.2 5
1471 5922 7 2 -5 3.8 5
1453 5853 6 5 2 3.5 5
1470 5817 4 4 1 3.4 5
1481 5786 4 4 1 3.2 5
1503 5775 7 5 -1.2 3.6 5
1476 5740 5 3 1 3.5 5
1533 5758 5 3.7 .4 3.7 5
1554 5766 4 2 6 4 5
1594 5768 5 .2 -6 4 5
1608 5742 6 6 .8 4.2 2
1634 5753 5 4 1.2 3.6 5
1652 5796 7 -4 .9 3.7 5
1664 5770 6 .5 5.5 3.3 5
1682 5766 6 -2.4 -3 6 2
1750 5711 6 .9 -4.4 4.1 5
1775 5706 4 .8 -4.5 3.2 5
1784 5705 5 4.4 -2.4 3.3 5
1813 5681 5 .9 -5 4 5
1825 5690 6 4.1 -.6 8 2
1818 5596 4 .3 5.3 3.8 5
1846 5659 7 -1 -6 3.7 5
1846 5729 5 1 4 4 5
1848 5712 4 5 1 3.7 5
1879 5656 4 4 .4 3.5 5
1744 5756 6 3 .5 3.4 5
1751 5799 7 -.9 -5.5 4.2 5
1743 5788 5 -1 -4.5 4.2 5
1765 5776 5 -1 5.9 4 5
1776 5782 6 -.5 5 3.6 5
1803 5777 6 .7 5 4.3 5
1830 5791 4 -.5 4 4 5
1840 5779 6 .3 4.3 3.4 5
1859 5787 6 .2 4.4 4 5
1740 5849 4 5 -1 4.5 5
1761 5829 5 4.5 .9 3.9 5
1780 5854 6 .9 -4.5 3.8 5
1801 5817 5 -1 6.3 4.6 5
1811 5839 5 4 -2.1 3.6 5
1830 5857 5 -1 -4.4 3.4 5
1840 5831 5 -2 -3 3.7 5
1874 5828 5 4 -1.1 3.5 5
1872 5867 6 5 .6 4 5
1903 5833 5 .8 5 3 5
1910 5810 5 2.3 -5 4 5
1933 5789 6 4.4 1.2 3.8 5
1941 5825 5 3.5 .6 3.6 5
1977 5795 4 3.3 1.3 3.7 5
1991 5834 6 -4 .1 4 5
2022 5814 5 4.5 -.5 3.8 5
2005 5826 5 -.5 -5 3.3 5
1888 5737 5 1.7 -5 3.7 5
1915 5716 6 4.2 -.9 3.9 5
1930 5715 5 -1.2 4.6 3.7 5
1949 5724 6 1.5 -5 3.8 5
1980 5720 5 -.9 4.7 3.4 5
1995 5750 5 -1.4 4.2 3.7 5
1996 5769 4 4 .8 3.5 5
2018 5723 5 -2 3.3 3.7 5
2050 5757 4 5 -1.8 3.3 5
2070 5676 5 1 -5 4.3 5
2059 5682 5 -2 -4.1 4.1 2
2010 5681 7 -4 -1 4.3 5
2031 5653 5 -1 4.8 8 2
2003 5635 6 -5 .9 3.8 5
1942 5617 7 5.9 .6 3.5 5
1949 5595 6 -.9 4.4 4 5
1978 5620 4 .6 -5.3 3.7 5
2002 5586 4 -4 -1.5 3.4 5
2018 5612 4 1 -4 3.5 5
1959 5559 8 5 1 3.5 5
1992 5571 6 1.1 4.1 3.6 5
2015 5569 4 -4.6 -.7 2 6
2067 5615 5 5 .5 3.1 5
2070 5605 4 -4 .1 3.2 5
2099 5594 4 -1 4.4 3.7 5
2097 5578 5 -5 -.6 3.2 5
2073 5554 6 -4.2 -1.7 3.7 5
2088 5540 7 -4.7 -.3 5.5 2
2102 5563 5 -4 -1.2 4.7 2
"""
def greenery():
    avoid=unary_union([BLOCKED.buffer(.79), BUILT.buffer(2), *CROPS])
    trees=PLAN["trees"]
    for j,row in enumerate(ROWS.strip().splitlines()):
        if row.startswith("#"):continue
        x,z,n,dx,dz,h,t=map(float,row.split())
        for k in range(int(n)):
            u=x+dx*k+math.sin(k*2.13+j)*.68
            v=z+dz*k+math.cos(k*1.78+j)*.82
            if avoid.intersects(Point(u,v)): continue
            if any(math.hypot(u-a,v-b)<2.92 for a,b,*_ in trees):continue
            trees.append([*pt(u,v),round(h*(1+.16*math.sin(k*1.27+j*1.48)),1),int(t),(j+k)%6])

greenery()
# The road corridor and yard polygons are intentionally narrow. Their union
# need not be decomposed into rings, so the wooded pockets remain untouched.
def clearings():
    masks=[ring(poly) for poly in LOTS]
    for geom,w in ACCESS:
        for poly in parts(geom.buffer(w/2+1.82,quad_segs=2),"Polygon"):
            masks.append(ring(poly.simplify(.28)))
    visible=unary_union([*LOTS,DRIVES.buffer(1.8)])
    for g in GEOM:
        if not visible.covers(g):
            masks.append(ring(g.buffer(1.8,join_style=2)))
    for path_width,p,_ in PLAN["paths"][len(drives):]:
        if not visible.covers(LineString(p)):
            masks.append(ring(LineString(p).buffer(path_width/2+.86,quad_segs=2)))
    return masks
PLAN["clear"] = clearings()

VIEWS=[]
def view(tag, title, subtitle, aliases, pose, source, caption):
    VIEWS.append(dict(tag="maydan"+tag,title=title,subtitle=subtitle,aliases=aliases,
                      pose=pose,source=source,caption=caption))

view("", "2-й Майдан", "За Лысьвенской улицей", "Майдан Второй Майдан 2 Майдан Майдан 2 улица",
     [1533,5939,161,36,-31,58], "https://www.openstreetmap.org/way/52431479",
     "По обе стороны от просеки стоят дома с огородами. На востоке улица заворачивает к лесу, а южный проезд огибает длинные ряды теплиц.")
view("Lane", "По улице 2-й Майдан", "Развилка у западных дворов", "2-й Майдан пешком грунтовая дорога",
     [1464.7,5717.6,1.7,97,1,62], "https://www.openstreetmap.org/way/52431480",
     "Прямо по грунтовой улице видна просека линии электропередачи. Направо уходит проезд в дальнюю часть Майдана.")
view("Old", "Старый двор на Майдане", "Улица 2-й Майдан, 26А", "Майдан дом 26А архивный двор 2010",
     [1418.5,5873.3,1.7,338,1,59],
     "https://livingatlas.arcgis.com/wayback/#active=1431&mapCenter=57.8320514%2C58.2396945%2C17",
     "Дом со светлой двускатной крышей показан по снимку 18 июля 2010 года. На более поздних кадрах участок у поворота выглядит иначе.")
view("East", "Восточный поворот", "Сады под лесом", "Майдан восточная часть 8А пешком",
     [1904,5764,1.7,103,2,62], "https://yandex.ru/maps/?ll=57.84142%2C58.24046&z=17&l=sat%2Cskl",
     "Между улицей и кромкой леса за домами тянутся огороды. Впереди у поворота улица проходит мимо домов с красными крышами.")
view("Cabin", "Лесная сказка", "Улица 2-й Майдан, 2Д", "Лесная сказка Майдан 2Д дом шалаш гостевой дом",
     [2012.2,5579.5,1.7,329,11,62], "https://perm.sutochno.ru/chusovoy/1691474",
     "У северного края Майдана стоит дом-шалаш. По фотографиям видны светлые скаты почти до земли, тёмный фронтон и окна в два яруса.")
WALKS = {"maydanLane":main[4:13],"maydanOld":south[2:14],"maydanEast":main[16:25]}

def verify():
    assert len({b["id"] for b in PLAN["buildings"]})==len(GEOM)
    assert abs(BUILT.area-sum(g.area for g in GEOM))<.01, "overlapping footprints"
    assert DRIVES.distance(BUILT)>.35 and BACKBONE.distance(POSTS)>1
    assert WALLS.distance(DRIVES)>.35 and WALLS.distance(BUILT)>.48
    for w,p,t in PLAN["paths"]:
        route=LineString(p)
        assert not route.intersects(BUILT) and route.distance(WALLS)>.72, p
    for p in PLAN["clear"]+[p for _,p in PLAN["plots"]]:
        shape=Polygon(p)
        assert shape.is_valid and shape.exterior.is_ccw and shape.area>1
    for v in VIEWS:
        x,z,h,*_=v["pose"]
        if h>2: continue
        here=Point(x,z)
        assert here.distance(BUILT)>1 and here.distance(WALLS)>.45 and here.distance(POSTS)>1, v["tag"]

if __name__=="__main__":
    verify()
    dump(SRC/"west_maydan_plan.json",PLAN)
    dump(SRC/"west_maydan_views.json",VIEWS)
    dump(REVIEW/"east_clear.json",PLAN["clear"])
    dump(REVIEW/"walk.json",WALKS)
    print({k:len(v) for k,v in PLAN.items()})
