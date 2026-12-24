"""Уточнения по фотографиям торгового квартала Верхнечусовских Городков.

Применяются к готовым контурам до расстановки уличных опор. Стороны
отсчитываются от исходного первого узла. Адреса и местная сетка сохранены.
"""
from math import hypot


def apply(plan):
    buildings = {str(b['id']): b for b in plan['buildings']}
    # Позиции южного служебного входа и северо-восточного торца различны.
    # https://yandex.ru/maps/org/238193710245/
    pickup = buildings['1298514772']
    pickup.update(custom='pickup', name='Wildberries', front=2, streetSide=2,
                  height=3.79, wall='#e6d7a6', roof='#a33732', shape='gable', ridge=1)
    pickup.pop('finish', None)
    # https://yandex.ru/maps/org/86278212739/
    buildings['402052417'].update(custom='sber', height=3.38, wall='#aa5039',
                                   roof='#a6acae', shape='gable', front=7)
    # Победы, 9. Снимок с юга, видны вход, боковая дверь и флаг.
    # https://core-pht-proxy.maps.yandex.ru/v1/photos/download?photo_id=4RAt8TdoLcUr8AWvCpSC0A&image_size=XXL
    buildings['1028671674'].update(custom='mfc', height=3.86, wall='#ded9cb',
                                   roof='#963b47', finish='brick', front=0)
    # https://yandex.ru/maps/org/180929443388/
    market = buildings['1028671666']
    market.update(height=6.32, wall='#97999e')

    def point(b, u, offset):
        p, i = b['p'], b['front']
        (x, z), (xx, zz) = p[i], p[(i+1) % len(p)]
        dx, dz = xx-x, zz-z
        size = hypot(dx, dz)
        return [round(x+(dx*u+dz*offset)/size, 2), round(z+(dz*u-dx*offset)/size, 2)]

    # Два уже уложенных проезда у Победы, 21 подходят к главной и к
    # крайней правой дверям. Слева виден самостоятельный вход «Цветов».
    paths = plan['paths']
    for path in (
        [1.73, [point(market, 31.12, .12), point(market, 31.12, 3.14)], 'g'],
        [1.65, [point(pickup, 5.24, .12), point(pickup, 5.24, 3.07),
                [-41361.26, 12971.38]], 'g'],
    ):
        if path not in paths:
            paths.append(path)
    # Энгельса, 42. Вход выходит прямо на открытую площадку, перед ним
    # на снимках нет калитки и забора жилого участка.
    # https://n1s1.hsmedia.ru/c2/28/de/c228de877284fc9762e8d4c4cc688d5f/656x438_1:5683_b5a23a97aa7dbb7cc6570490dc5faa6c@1600x1066_0xJExXrPMt_0530581656215206410.jpg.webp
    # https://static1-repo.aif.ru/1/c7/2110624/c/614c31549e49867c5eed6f029f837992.jpg
    shop = buildings['vg693v864']
    outline = shop['p']
    body = dict(front=2, p=outline[:3] + outline[-1:])

    def local(u, v):
        return point(body, u, v)

    def starts(line, x, z):
        a, b = line[1][0]
        return hypot(x-a, z-b) < .05

    for prop in ('attic', 'trim', 'ridge', 'doorColor', 'gable', 'porchType', 'rise'):
        shop.pop(prop, None)
    # Выступ входа входит и в контур столкновений.
    door = [local(x, y) for x, y in ((4.84, 0), (4.84, 2.17), (7.2, 2.17), (7.2, 0))]
    shop.update(kind='shop', custom='dorozhnik', name='Магазин «Дорожник»',
                p=outline[:3]+door+outline[-1:], front=4, streetSide=4,
                height=3.68, finish='boards', wall='#602f25', roof='#723c43', shape='hipped')

    for key, targets in (
        ('wickets', [(-41498.97, 13911.77)]),
        ('fences', [(-41489.46, 13904.15), (-41500.46, 13912.96)]),
        ('plots', [(-41500.99, 13913.38), (-41506.63, 13918.31)]),
        ('paths', [(-41502.15, 13909.36)]),
    ):
        plan[key][:] = [r for r in plan[key] if not any(starts(r, *v) for v in targets)]
    for fence in plan['fences']:
        if starts(fence, -41489.63, 13903.98):
            fence[1][0] = local(-8.12, -.43)
        if starts(fence, -41535.71, 13893.91):
            fence[1][-1] = local(21.65, -.43)
    # Задний двор оставлен деревянным. Спереди примыкание к стоянке
    # по линии v=878 местного плана улиц и боковой проезд к сараю.
    apron = ['gravel', [local(x, z) for x, z in (
        (-2.9, 6.4), (12.1, 6.4), (12.1, 0), (14.44, -1.68),
        (14.44, -15.19), (10.65, -15.19), (10.65, 0), (-2.9, 0))]]
    if apron not in plan['plots']:
        plan['plots'].append(apron)
    approach = [1.73, [local(6.02, 2.22), local(6.02, 6.4)], 'g']
    if approach not in paths:
        paths.append(approach)
    # Воздушная панорама сентября 2025 года, взгляд с востока.
    # Различимы материалы и стыки корпусов, двускатная крыша почты,
    # красные панели «Ермака» и протяжённость служебных пристроек.
    # https://yandex.ru/maps/?l=stv%2Csta&panorama%5Bpoint%5D=57.12169167%2C58.16881944&panorama%5Bdirection%5D=292%2C-20
    for key, height, wall, roof, shape in (
        ('1028671660', 3.75, '#e3e2dc', '#89394d', 'gable'),    # Победы, 2
        ('vg1460v940', 2.77, '#825e57', '#543d42', 'gable'),    # Победы, 4
        ('1028671659', 3.06, '#7d5946', '#625759', 'gable'),    # Победы, 8
        ('1028671657', 3.18, '#533831', '#922f39', 'gable'),    # Победы, 12
        ('vg1414v902', 3.42, '#dfd1ad', '#594345', 'gable'),    # Победы, 23
        ('1028671655', 3.91, '#aa5f44', '#a4acb4', 'gable'),    # Победы, 29
        ('1499894235', 3.47, '#e5decc', '#315c65', 'gable'),    # К. Маркса, 4
        ('vg1366v1209', 6.84, '#c6c1b9', '#583739', 'flat'),    # через двор от почты
        ('vg1227v1259', 3.92, '#c7b69c', '#723641', 'gable'),   # напротив школы
    ):
        buildings[key].update(custom='pobedyCorner', wall=wall, roof=roof,
                              shape=shape, height=height)
    buildings['vg1366v1209']['levels'] = 2
    buildings['1028671665'].update(roof='#59424b', wall='#cfae92')
    post = buildings['487511603']
    post.update(wall='#e2e2dc', roof='#98847f', shape='gable')
    # Уличное крыльцо на Мира сохранено. На восточной стене под
    # слуховым окном видна ещё одна дверь с короткой прямой дорожкой.
    side = dict(p=post['p'], front=1)
    path = [1.76, [point(side, 12.4, .19), point(side, 12.4, 4.64)], 'c']
    if path not in paths:
        paths.append(path)
    # Революции, 11. По снимкам у здания два подхода, в том числе
    # широкая полоса перед продольным северным фасадом.
    north = buildings['vg1670v423']
    north.update(custom='pobedyCorner', height=3.369, wall='#cbb189', roof='#933a4b')
    corner = dict(p=north['p'], front=0)
    path = [1.61, [point(corner, 9.868, .162), point(corner, 9.868, 3.395)], 'g']
    if path not in paths:
        paths.append(path)

    # Пушкина, 3. На обоих летних снимках видны два этажа и обрушение
    # в центре кровли. У дворового фасада остаётся полоса травы.
    old = buildings['vg1500v1170']
    old.update(custom='pobedyCorner', levels=2, height=5.942, wall='#bfb3a4',
               roof='#696763', shape='hipped')
    plan['plots'][:] = [p for p in plan['plots'] if not starts(p, -40666.99, 13655.49)]
    for u, offset, height in ((3.904, -13.649, 7.2), (20.353, -12.862, 6.81)):
        tree = point(old, u, offset) + [height, 2, 3]
        if tree not in plan['trees']:
            plan['trees'].append(tree)

    # Пушкина, 4. К старой двускатной крыше примыкают низкие пристройки
    # из светлого листа. Старая ось и вход у середины корпуса не смещаются.
    row = buildings['vg1544v1195']
    # Продольная ось перпендикулярна неизменному южному торцу.
    (x0, z0), (x1, z1) = row['p'][-2:]
    base = dict(p=[[x1, z1], [x1+z0-z1, z1-x0+x1]], front=0)

    def along(u, v):
        return point(base, u, v)

    row.update(custom='pobedyCorner', height=3.305, wall='#ddd7cb', roof='#756f68',
               p=[along(x, y) for x, y in (
                   (26.09, 0), (26.09, -14.96), (20.78, -14.96), (20.78, -9.2),
               )] + row['p'][-2:], front=5)
    wing = buildings['vg1546v1210']
    wing.update(custom='pobedyCorner', height=2.812, wall='#938578', roof='#b5b9b9',
                shape='shed', p=[along(x, y) for x, y in (
                    (-.03, 0), (-.03, -14.859), (-8.145, -14.859), (-8.145, 0))])
    # На старой поверхности ось парковочного кармана на Победы была на
    # 1–1,5 м выше пола магазинов, а двор почты проседал у ступеней.
    # Берём высоту от прохода у фасада, чтобы перестройка дорожной сети
    # не требовала заново задавать абсолютные отметки. На самой проезжей
    # части приоритет остаётся у дорожного профиля west_surface.
    grades = plan.setdefault('grades', [])
    for key, lo, hi, back, apron, u, offset, fade in (
        ('1028671666', -.95, 39.92, -26.94, 6.41, 17.33, 6.14, 7.8),
        ('1028671665', -.84, 31.29, -22.29, 6.12, 17.42, 5.92, 7.4),
        ('402052417', -12.42, 7.02, -15.91, 3.83, 2.25, 3.43, 5.3),
        ('487511603', -.81, 18.33, -24.91, 3.55, 9.06, 3.26, 6.9),
    ):
        b = buildings[key]
        pad = dict(p=[point(b, x, z) for x, z in (
            (lo, apron), (hi, apron), (hi, back), (lo, back))],
            min=point(b, u, offset), fade=fade)
        if pad not in grades:
            grades.append(pad)
    return plan
