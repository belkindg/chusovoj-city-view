"""Rebuild the archival camp west of the transmission clearing at Takman.

python -B tools/west_camp.py

The source grid is the project's x,z in metres (57.808 + x/58666,
58.29225 - z/111387). The date refers to the acquisition, not publication.
https://mapo40.narod.ru/map1/index056.html
O-40-056, revision 1980, marks the pioneer camp on the left bank of the
Vilva. Its western cluster and the cluster east of the cut are distinct.
The eastern houses and their road up to the forest are already in takman.json.

Wayback 1431, 2008-04-02, 1 m. Approximate eaves in pixels relative to
(-2900,-7590) at 4 px/m, before trimming overhangs and allowing for parallax:
    river   (252,526) (357,622) (323,657) (219,563)
    centre  (526,430) (632,533) (604,567) (491,466)
    upper   (660,351) (704,469) (646,485) (604,370)
    angle   (646,942) (744,950) (742,1000) (692,995) (692,976) (645,971)
    lower   (664,1050) (749,1164) (708,1196) (622,1083)
https://livingatlas.arcgis.com/wayback/#active=239&mapCenter=57.7609199%2C58.3592955%2C17
The 2016-08-21 imagery shows exposed cross walls on the first two pads,
rubble on the lower one and the road forks. Use the 2008 roofs for the
outlines and both dates for the approaches. The model interprets the
storeys from the shadows. No identification with the present Mayak camp.
"""
import json
from math import sin, cos, radians, hypot
from pathlib import Path

from shapely.geometry import Polygon, LineString, Point
from shapely.ops import nearest_points

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / 'src'
WORK = ROOT / '.build/dec24-glades/camp'
ARCHIVE = 'https://livingatlas.arcgis.com/wayback/#active=1431&mapCenter=57.7609199%2C58.3592955%2C17'


def point(p):
    return [round(x, 2) for x in p]


def block(key, x, z, angle, length, depth, front, doors, levels, height, rise, wall, roof):
    ca, sa = cos(radians(angle)), sin(radians(angle))

    def local(u, v):
        a, b = u - length / 2, v - depth / 2
        return point([x+a*ca-b*sa, z+a*sa+b*ca])

    corners = [[0, 0], [length, 0], [length, depth], [0, depth]]
    if key == 'angle':
        # South side steps inward by one structural bay.
        corners[3:] = [[10.86, depth], [10.86, 6.54], [0, 6.54]]
    if key == 'river':
        # Short return visible behind the south-east end of the roof.
        corners[3:] = [[32.83, depth], [32.83, depth+3.21], [24.62, depth+3.21],
                       [24.62, depth], [0, depth]]
    p = [local(*uv) for uv in corners]
    return dict(id='camp08-'+key, p=p, kind='public', custom=key, front=front,
                entries=doors, levels=levels, height=height, rise=rise,
                wall=wall, roof=roof, shape='gabled', depth=depth,
                archive=2008,village='Пионерлагерь у Вильвы')


def layouts():
    return [
        block('river', -2826.8, -7443.7, 43.2, 34.6, 11.28, 0, [.188, .811], 2, 6.62, 1.68, '#e1d6bd', '#858782'),
        block('centre', -2760.7, -7468.2, 43.7, 35.38, 10.88, 2, [.189, .810], 2, 6.62, 1.64, '#e3dbc6', '#868986'),
        block('upper', -2736.15, -7488.4, 70.35, 30.56, 13.56, 0, [.681], 1, 4.34, 1.25, '#d8c4a3', '#797971'),
        block('angle', -2726.54, -7347.43, 4.5, 23.78, 11.75, 2, [.51], 1, 3.22, .97, '#c6b692', '#817d72'),
        block('lower', -2730.54, -7312.09, 53.25, 34.32, 10.53, 3, [.486], 2, 6.88, 1.6, '#e1d9c2', '#7b7770'),
    ]


def network():
    resort = json.loads((SRC/'takman.json').read_text('utf8'))
    # This is the free end of the existing road on the transmission cut.
    elbow = next(path[0] for w, path, kind in resort['roads'] if kind == 'forest'
                 and hypot(path[0][0]+2575.15, path[0][1]+7389.25) < .5)
    branch = [-2708.5, -7408.8]
    top = [-2768.2, -7460.5]
    fork = [-2835.1, -7519.8]
    landing = [-2822.8, -7457.7]
    loop = [-2754.8, -7335.4]
    bend = [-2740, -7432.8]
    roads = [
        ['', 3.78, 'd', [elbow, [-2585,-7390], [-2602,-7388.5], [-2621,-7388.4],
                         [-2632,-7390.2], [-2652,-7397.5], [-2668,-7403.1], [-2686,-7406.4], branch]],
        ['', 3.28, 'd', [branch, [-2717.8,-7411.7], [-2727.6,-7418.4], bend,
                         [-2751.9,-7445.2], top, [-2796,-7486.2], [-2814.2,-7502.2],
                         fork, [-2827.6,-7534.6], [-2823.9,-7543.5]]],
        ['', 2.83, 'd', [fork, [-2844.2,-7511.5], [-2852,-7501.9],
                         [-2859.8,-7488.4], [-2855,-7479.8], [-2846.4,-7473.6],
                         landing, [-2811.3,-7451.8], [-2798.4,-7447.9],
                         [-2787.9,-7447.6], [-2779.6,-7451.9], top]],
        ['', 3.04, 'd', [branch, [-2715.6,-7403.3], [-2716.3,-7395.3], [-2711.7,-7384],
                         [-2707.4,-7368], [-2707.8,-7350.6], [-2710.6,-7341.1],
                         [-2716.7,-7335.2], [-2725,-7332], [-2740.2,-7332.9], loop,
                         [-2765.8,-7343.9], [-2773.2,-7357.8]]],
        ['', 2.83, 'd', [branch, [-2714.2,-7424.6], [-2720.7,-7439.6], [-2723.7,-7452.4],
                         [-2721.6,-7468.4], [-2720.3,-7479.5], [-2724.5,-7494.5],
                         [-2731.3,-7511.4]]],
    ]
    # Narrow paths across the inner islands survive in the 2016 and 2021 imagery.
    paths = [
        [1.42, [[-2823.9,-7543.5], [-2820.1,-7551.8], [-2821,-7567.4], [-2817.6,-7584.2],
                [-2812.1,-7600.4], [-2815.4,-7619.1], [-2820,-7628.9]], 'd'],
        [1.38, [landing, [-2807.3,-7470.6], [-2812.8,-7478.6], [-2826.1,-7495.6],
                [-2844.2,-7511.5]], 'g'],
        [1.26, [[-2798.4,-7447.9], [-2792,-7437.1], [-2784.3,-7420.4], [-2777,-7406.2],
                [-2770.8,-7393.1], [-2764,-7377.3], [-2757.7,-7364.6], [-2752,-7353.2], loop], 'd'],
        [1.19, [loop, [-2768.1,-7328.9], [-2786,-7317.4], [-2793,-7310]], 'd'],
        [1.31, [[-2716.7,-7335.2], [-2712.1,-7322.4], [-2711.3,-7308.1],
                [-2713.6,-7297.3], [-2718.8,-7288.8]], 'd'],
    ]
    return roads, paths


def approach(b, t, line):
    p, i = b['p'], b['front']
    a, d = p[i], p[(i+1) % len(p)]
    x, z = a[0]*(1-t)+d[0]*t, a[1]*(1-t)+d[1]*t
    u, v = d[0]-a[0], d[1]-a[1]
    r = hypot(u, v)
    def outside(dist):
        return point([x+dist*v/r, z-dist*u/r])
    toe = outside(3.78)
    goal = point(nearest_points(Point(toe), LineString(line))[1].coords[0])
    return [1.74, [outside(.78), toe, goal], 'g']


def outline(shape):
    return [point(p) for p in list(shape.exterior.coords)[:-1]]


def plantings(buildings, roads, paths, openings):
    # The paired shadows on the upper island are visible in 2008. The edges
    # of the island and the trees behind the houses still show in 2016.
    # Height and species are estimates. Leave the entire road crown free.
    crowns = [
        (1, [(-2830.2,-7505,6.6),(-2826.8,-7501.1,5.9),(-2823.2,-7497,6.4),
             (-2820.4,-7493,5.3),(-2817.2,-7489,6.7),(-2813.8,-7484,6.3),
             (-2810.5,-7480.2,5.4),(-2806.1,-7475.3,4.9),
             (-2787.3,-7466.7,8.7),(-2783.4,-7460.2,7.4),
             (-2735.4,-7440.2,8.4),(-2732.9,-7449.5,10.2),(-2730,-7453.8,8.1),
             (-2744.5,-7350.6,9),(-2741.4,-7357.8,11.7),(-2716.9,-7362.5,8.3),
             (-2722,-7366.4,8.9),(-2775.8,-7339.5,6.9),(-2737,-7298,9.2)]),
        (2, [(-2841.3,-7491.8,10.1),(-2847,-7485,8.6),(-2816.5,-7514.2,9.8),
             (-2809.4,-7508,8.3),(-2798.7,-7463.2,8.5),(-2785.6,-7435,11.1),
             (-2736.1,-7447.7,11.4),(-2748.8,-7362.4,12),(-2745.3,-7360.2,8),
             (-2767.5,-7313.2,8.7),(-2773.2,-7317,9.4)]),
        (3, [(-2810,-7517,14.2),(-2853,-7465,11.2),(-2850,-7459,13.2),
             (-2777,-7492,12.2),(-2750.3,-7504.2,13),(-2765,-7488,11.6),
             (-2747,-7442,10.7),(-2752,-7438,12.4),(-2738.2,-7425,13.7),
             (-2739.2,-7363.3,13.1),(-2734,-7365,13.4),(-2725.8,-7362.6,11.1),
             (-2703.4,-7349.1,13.8),(-2707,-7325.8,11.7),(-2730.2,-7291.6,10.7)]),
        (6, [(-2842,-7481,1.7),(-2838,-7483,1.4),(-2830.8,-7486,1.7),
             (-2802,-7466.7,1.6),(-2799,-7467.5,1.8),(-2789,-7460,1.5),
             (-2824.8,-7443.7,1.6),(-2823,-7442.6,1.9),(-2817.1,-7437.8,1.5),
             (-2741.9,-7353.5,1.7),(-2732,-7363.3,1.8),(-2727,-7360.2,1.4),
             (-2757.7,-7324.8,1.6),(-2760.2,-7323.6,1.8),(-2764,-7320.3,1.4)]),
    ]
    trunks = [Polygon(o) for o in openings]
    barriers = [Polygon(b['p']) for b in buildings]
    lanes = [(LineString(r), w/2) for _, w, _, r in roads]+[(LineString(p), w/2) for w, p, _ in paths]
    trees = []
    for species, row in crowns:
        for x, z, h in row:
            q = Point(x, z)
            if not any(area.covers(q) for area in trunks):
                continue
            if any(q.distance(b) < max(1.15, h*.29+.9) for b in barriers):
                continue
            if all(q.distance(l) > r + max(.9, h*.205) for l, r in lanes):
                trees.append([x, z, h, species, len(trees) % 6])
    return trees


def yard(remnant, island):
    # The long narrow patch on the island, the turnouts, and the lower fork
    # remain discernible in the 2016 frame. Edge wear and seats are inferred.
    plots = [
        ['concrete', remnant],
        ['yard', outline(LineString(island).buffer(2.12, cap_style=2, join_style=2))],
        ['gravel', [[-2776.7,-7466.9],[-2773.3,-7466.8],[-2763.4,-7457.1],[-2759.2,-7451.4],
                    [-2765.7,-7450.5],[-2771.4,-7456.9]]],
        ['yard', [[-2726.8,-7490.7],[-2722.7,-7493.8],[-2720.5,-7486.2],
                  [-2721.5,-7476.1],[-2724.2,-7476.6]]],
        ['yard', [[-2820.4,-7447.1],[-2812.7,-7448.3],[-2809.9,-7443.6],
                  [-2812.2,-7441.3],[-2815.9,-7442.7]]],
        ['yard', [[-2759.3,-7338.1],[-2751.5,-7340.1],[-2741.2,-7335.6],
                  [-2735.7,-7332.2],[-2743.1,-7328.1],[-2759.9,-7331.6]]],
        ['gravel', [[-2727.7,-7335.3],[-2723.6,-7337.2],[-2719.5,-7335.3],
                    [-2715.3,-7332.8],[-2719.4,-7331.7],[-2725.6,-7331.7]]],
    ]
    benches = []
    for x,z,a in [(-2814.9,-7445.4,43.2),(-2817.4,-7447.7,43.2),
                  (-2837,-7502,57),(-2795,-7452,-144),(-2730,-7336,178),
                  (-2731,-7329,10),(-2715,-7320,39)]:
        dx, dz = cos(radians(a)), sin(radians(a))
        benches.append([point([x+dx*u-dz*v, z+dz*u+dx*v])
                        for u,v in [(-1.09,-.282),(1.09,-.282),(1.09,.282),(-1.09,.282)]])
    return plots, benches


def village():
    buildings = layouts()
    roads, paths = network()
    main = {'river': 2, 'centre': 1, 'upper': 4, 'angle': 3, 'lower': 3}
    for b in buildings:
        for d in b['entries']:
            paths.append(approach(b, d, roads[main[b['custom']]][3]))
    # Preserve the wooded strip between the two clearings. Avoid cutting whole
    # rectangular tiles or the wooded river bank in the western section.
    openings = [
        [[-2864,-7495],[-2850,-7516],[-2828,-7530],[-2812,-7530],[-2793,-7503],
         [-2781,-7493],[-2771,-7492],[-2748,-7521],[-2720,-7511],[-2714,-7465],
         [-2725,-7442],[-2742,-7430],[-2766,-7427],[-2789,-7445],[-2800,-7446],
         [-2813,-7430],[-2828,-7426],[-2851,-7453]],
        [[-2777,-7359],[-2751,-7365],[-2730,-7359],[-2713,-7353],[-2705,-7330],
         [-2710,-7290],[-2728,-7287],[-2757,-7303],[-2789,-7312],[-2782,-7335]]
    ]
    # The same small light rectangle on a separate spur is visible in 2008
    # and 2016. Its use and superstructure cannot be deduced from overhead.
    remnant = [[-2824.1,-7645.9],[-2815.4,-7644.9],[-2817.4,-7627.3],[-2826.1,-7628.3]]
    openings.append(outline(Polygon(remnant).buffer(4.3, join_style=2)))
    openings.extend(outline(Polygon(b['p']).buffer(4.0, join_style=2)) for b in buildings)
    for w, line in [(r[1], r[3]) for r in roads]+[(p[0], p[1]) for p in paths]:
        openings.append(outline(LineString(line).buffer(w/2+2.08, quad_segs=2)))
    trees = plantings(buildings, roads, paths, openings)
    plots, benches = yard(remnant, paths[1][1][1:])
    return dict(buildings=buildings, roads=roads, paths=paths, trees=trees,
                plots=plots, solids=benches), openings


def views():
    aliases = 'Вильва пионерлагерь пионерский лагерь Такман Такманаиха берег архив 2008'
    return [
        dict(tag='campVilva08', title='Пионерлагерь у Вильвы',
             subtitle='Архивная реконструкция 2008 года • к западу от Такмана', aliases=aliases,
             pose=[-2906,-7270,129,39,-32,60], source=ARCHIVE,
             caption='Пять крупных корпусов видны на снимке 2 апреля 2008 года. Верхнюю и нижнюю поляны связывал лесной проезд. В 2016 году здесь оставались основания и дорожки. Фасады и этажность восстановлены приблизительно.'),
        dict(tag='campUpper08', title='Верхняя поляна · архивная реконструкция 2008 года',
             subtitle='Между длинными корпусами у Вильвы', aliases=aliases,
             pose=[-2796.3,-7478.4,1.7,108,7,57], source=ARCHIVE,
             caption='Между двумя параллельными корпусами проходила дорога. Третье здание стояло выше, у леса. Цвета стен, переплёты окон и скамейки показаны предположительно.'),
        dict(tag='campLower08', title='Нижняя поляна · архивная реконструкция 2008 года',
             subtitle='Поворот лесной дороги у двух южных корпусов', aliases=aliases,
             pose=[-2756.1,-7329,1.7,95,3,64], source=ARCHIVE,
             caption='За поворотом открывается длинное здание на склоне. Выше стоял одноэтажный корпус с уступом на южной стороне. Контуры сняты по крышам, детали входов и веранда предположительны.'),
        dict(tag='campFootings08', title='Северная тропа у Вильвы · архивная реконструкция 2008 года',
             subtitle='След площадки на отдельной поляне', aliases=aliases,
             pose=[-2822.4,-7622,2.1,5,-9,62],
             source='https://livingatlas.arcgis.com/wayback/#active=239&mapCenter=57.7599142%2C58.3608128%2C17',
             caption='На снимках 2008 и 2016 годов в конце тропы виден прямоугольный след размером около 9 × 18 м. Назначение площадки неизвестно. Бетонное покрытие условно.'),
    ]


def main():
    plan, clear = village()
    WORK.mkdir(exist_ok=True, parents=True)
    for path, content in [(SRC/'west_camp_plan.json', plan), (SRC/'west_camp_views.json', views()),
                          (WORK/'east_clear.json', clear)]:
        path.write_text(json.dumps(content, ensure_ascii=False, separators=(',', ':'))+'\n', 'utf8')
    print('Вильва, апрель 2008', len(plan['buildings']), 'корпусов,',
          round(sum(LineString(x[3]).length for x in plan['roads'])), 'м дорог,',
          round(sum(LineString(x[1]).length for x in plan['paths'])), 'м троп и подходов')


if __name__ == '__main__':
    main()
