"""Адресные сверки жилой части Верхнечусовских Городков.

Полоса застройки по Чусовой, Мира, Победы и Пушкина — воздушный кадр
от 15.09.2025 и наземные фотографии. Положение уличных входов, старые
пятна застройки и архивная отметка исходного плана сохраняются.
"""
from math import cos, radians, sin


def _xz(u, v):
    angle = radians(37.75)
    c, s = cos(angle), sin(angle)
    return [round(-41089 + (u - 1000)*c + (v - 1150)*s, 2),
            round(13941.5 - (u - 1000)*s + (v - 1150)*c, 2)]


def _green(plan):
    # В кадре с Зелёной старый сруб и новая постройка на одном участке.
    # https://onrealt.ru/poselok-verkhnechusovskie-gorodki/kypit-dom/86926740
    # Двускатная кровля читается также на спутнике и на панораме с реки.
    # На новый домик отдельного номера нет.
    c, s = cos(radians(-4)), sin(radians(-4))
    def xy(a, b):
        return _xz(1768.8 + c*a - s*b, 472.1 + s*a + c*b)
    p = [xy(-4.1, -2.31), xy(4.1, -2.31), xy(4.1, 2.31), xy(-4.1, 2.31)]
    plan['buildings'].append(dict(
        id='vg1769v472', p=p, kind='cottage', village='Верхнечусовские Городки',
        front=3, streetSide=2, ridge=0, wall='#e6b795', trim='#eee6d7',
        gable='#c5a06d', roof='#257267', doorColor='#593c37', finish='plaster',
        height=2.86, shape='gable', rise=2.24, attic='blind', porchType='plain',
        windows=[1, 0, 1, 0], entries=[.756]))
    plan['paths'].append([.91, [xy(-4.1, -1.183), xy(-5.9, -1.183),
        _xz(1756.4, 478.9), _xz(1748.2, 482.5), _xz(1741, 483.35),
        _xz(1736.7, 485.3), _xz(1736.68, 490.39)], 'p'])
    plan['clear'].append(p)
    for tree in plan['trees']:
        if abs(tree[0]+40894.9) < .1 and abs(tree[1]-12931.2) < .1:
            tree[:2] = _xz(1774.7, 470.1)


# Кровли, находившиеся в прямой видимости на воздушном кадре.
# Значения в палитре материала, с поправкой на освещение скатов.
_ROOFS = {
    'vg1652v498': 'b0b3af', 'vg1687v569': '66778c', 'vg1659v546': '898780',
    'vg1692v617': '837a73', 'vg1671v619': '883e48', 'vg1701v664': '605457',
    'vg1677v656': '817970', 'vg1680v686': '817b76', 'vg1717v711': '983e4a',
    'vg1685v714': '845452', 'vg1724v746': '524e59', 'vg1731v766': '7b7972',
    'vg1740v805': 'a9b8c8', 'vg1850v555': '2358a1', 'vg1839v766': '7d9aa9',
    'vg1858v706': 'bdc0b8', 'vg1840v829': '933b44', 'vg1417v583': '2b829f',
    'vg945v1173': '888782', 'vg941v1129': '756e68', 'vg783v1128': '726e62',
    '1460559775': '8b9cab', '1577639410': '903e53', 'vg777v1170': '575654',
    'vg1016v1172': '295b4a', 'vg1126v1172': '983d52', 'vg1076v1172': '8b8b88',
    'vg831v1129': '74726a', 'vg695v1129': '807e78', 'vg1414v993': '923f52',
    'vg1412v480': '297052', 'vg1536v1251': '6d6661', 'vg1500v1220': '817d76',
    'vg1489v1290': '7d7770', 'vg1477v1411': '225aa6', 'vg1473v1450': '90928d',
    'vg1461v1511': '5d5146', 'vg1269v1546': '395b8e', 'vg1386v1505': '207457',
    '1456012025': '943d45', 'vg1320v1497': '903a4b', '1592267563': '62404a',
    'vg729v869': '663f34', 'vg645v866': '756e69', 'vg1310v1009': '337db1',
    'vg1718v346': '898681', 'vg1217v1600': '898177', 'vg691v835': '91887c',
    'vg1817v531': '4b82af', 'vg1848v523': '786e65', 'vg1821v615': '96acb9',
    'vg1855v677': 'b0c0c9', 'vg1799v974': 'c2c9c8', 'vg1855v1029': '85939d',
    'vg1847v865': '7f7970', 'vg1835v734': '848077', 'vg1853v999': '615952',
    'vg1733v675': '504252', 'vg1310v1546': '863947', 'vg1239v1546': '64464a',
    'vg1418v1513': '5d5a56', 'vg1218v1512': '706e66', 'vg1738v172': '377893',
    'vg1699v322': '3188a9', 'vg1689v356': '4f4b58', 'vg1715v370': '827871',
    'vg1741v271': '83394a', 'vg1924v334': '3d9bbf', 'vg1921v315': '2458ae',
    'vg1869v266': '533847', 'vg1848v88': '378ca1', 'vg981v1171': '665c52',
    'vg510v1172': 'a56268', 'vg548v1129': '8d9797', 'vg507v1129': '7593a3',
    'vg1378v854': '624149', 'vg1271v899': '69404a', 'vg1270v868': '357478',
    '1557762224': '543f46', 'vg1167v869': '8c9597', 'vg1077v1029': '276b67',
    'vg1206v1000': 'a74958', 'vg1058v997': '604144', 'vg790v987': '513747',
    'vg769v1000': '25817c', 'vg1206v578': 'b9bec1', 'vg1209v542': '2b6d67',
    'vg1232v538': '777875', 'vg1350v543': '503c45', '1567929693': '385d6b',
    '1028671672': '553b4d', '1028671676': '803a50', 'vg1414v740': '716f69',
    '1028671710': '426958', '1028671712': '773849', '1028671714': '63393d',
    '1028671716': '3799be', 'vg1309v660': '71746e', '1028671723': '88a4af',
    'vg1313v854': '5b3a41', '1028671735': '358aa9', '1028671730': '8c4a58',
    '1570706360': 'b0bcc2', '1028671734': '2d69a1', '1028671733': 'a14054',
    '1028671739': '23856e', '1028671740': '513c47', 'vg1268v932': '58494a',
    '1028671697': 'a6a69f', '1028671696': '734959', '1028671698': '818078',
    '1028671699': '2c7376', '1028671700': 'a3a49f', '1028671701': '764646',
    '1028671702': '2b7072', '1028671705': '95a2aa', '1028671741': '24595b',
}


def apply(plan):
    """Применить до привязки мостков и калиток к жилым домам."""
    buildings = {str(b['id']): b for b in plan['buildings']}
    def revise(key, **fields):
        if key in buildings:
            if 'wall' in fields and key != 'vg1217v1600':
                fields['facade'] = True
            buildings[key].update(fields)
    for key, colour in _ROOFS.items():
        revise(key, roof='#'+colour)
    if 'vg1769v472' not in buildings:
        _green(plan)
    revise('vg691v835', kind='house', address='улица Куйбышева, 17/3',
           finish='log', height=2.884, shape='gable', rise=2.525,
           wall='#534538', gable='#493e33', trim='#e0dfcb', attic='blind')
    revise('vg1217v1600', wall='#a25b44', height=15.2)
    revise('vg1914v415', levels=2, height=5.96, wall='#77543a', finish='log',
           shape='hipped', rise=2.13)
    revise('vg1718v346', wall='#4b9691', finish='boards', trim='#f1eddf')
    revise('vg729v869', wall='#e4b557', finish='boards', shape='mansard',
           height=3.148, ridge=0, rise=3.63, trim='#f7efe1')
    revise('vg1417v583', wall='#4f4239', finish='log', trim='#e0e4db')
    # Подгорная, 16 просматривается с воды и с противоположной стороны.
    # https://permwaterpilot.ru/vgorodki
    revise('vg1724v746', levels=2, height=6.18, shape='gable', ridge=0,
           wall='#e6dfc5', finish='brick', trim='#eeefe4', windows=[2, 2, 1, 2],
           rise=2.6, gable='#d0c6b2', attic='vent')
    revise('vg1717v711', wall='#644539', finish='log', ridge=0, height=3.36)
    revise('vg1685v714', wall='#503a33', finish='log', shape='hipped',
           trim='#e1e2d7', windows=[2, 4, 3, 3])
    revise('vg1731v766', wall='#a2716c', finish='boards', trim='#ebeade',
           windows=[2, 3, 2, 3])
    revise('vg1692v617', wall='#584134', finish='log', trim='#eceddf',
           windows=[2, 3, 4, 2])
    revise('vg1671v619', wall='#e4e0cd', finish='boards', shape='hipped')
    revise('vg1701v664', wall='#8b4040', finish='boards', shape='gable')
    revise('vg1687v569', wall='#9b5646', finish='boards')
    for key in ['vg1652v498', 'vg1659v546', 'vg1677v656', 'vg1680v686']:
        revise(key, shape='hipped')
    revise('vg1850v555', wall='#e8e5d5', finish='plaster')
    revise('vg1828v650', wall='#524335', finish='log', trim='#e7e2d9')
    revise('vg1858v706', wall='#e2e1d9', finish='boards')
    revise('vg1839v766', wall='#be8354', finish='boards', shape='hipped')
    revise('vg1840v829', shape='gable')
    # Улица Мира. Одноэтажная протяжённая кровля № 33 и два
    # двухэтажных корпуса с кирпичными и панельными стенами.
    revise('vg777v1170', levels=1, height=3.32, shape='gable', wall='#deddd4',
           finish='boards', rise=2.41, gable='#c6c4b6')
    revise('1460559775', finish='brick', wall='#b47158', shape='hipped')
    revise('1577639410', finish='panel', wall='#deded1', shape='gable')
    revise('vg1016v1172', wall='#e5e2d7', finish='boards')
    for key, wall in [('vg945v1173','#604b3c'), ('vg941v1129','#55493e'),
                      ('vg695v1129','#624e3e'), ('vg831v1129','#5a4739'),
                      ('vg1536v1251','#574739'), ('vg1500v1220','#504234')]:
        revise(key, wall=wall, finish='log', shape='hipped')
    revise('vg783v1128', wall='#705b46', finish='boards')
    revise('vg1489v1290', wall='#6c5544', finish='boards', shape='hipped')
    revise('vg1414v993', wall='#e8e8dc', trim='#f5f1e2', finish='boards')
    revise('vg1412v480', wall='#e2ddcd', finish='brick', shape='hipped')
    revise('1028671671', wall='#6c5543', finish='log')
    revise('1028671667', wall='#83674a', finish='boards')
    revise('vg1477v1411', wall='#e6d5a9', finish='boards')
    revise('vg1473v1450', wall='#afaca0', finish='boards', shape='gable',
           windows=[2, 4, 1, 6])
    revise('vg1461v1511', wall='#735540', finish='boards', shape='gable')
    revise('vg1386v1505', wall='#e5dfd3', finish='boards')
    revise('vg1320v1497', wall='#c6a16b', finish='boards')
    revise('vg1019v1545', wall='#65503f', finish='log')
    # Крупный план уличного ряда на склоне над бывшей линией.
    revise('1028671697', wall='#75382f', trim='#f3eee6', finish='boards', ridge=4)
    revise('1028671696', wall='#ebe8d9', trim='#f4f2ea', finish='plaster',
           shape='gable', ridge=0, height=3.27, rise=3.65, gable='#eeeada')
    revise('1028671698', wall='#c0ad99', trim='#ece9dd', finish='brick',
           shape='gable', levels=2, ridge=0, rise=2.12, height=5.58, windows=[4, 2, 4, 1])
    revise('1028671699', wall='#d58153', trim='#f1ebdc', finish='brick',
           shape='mansard', ridge=0, rise=4.23, height=3.17,
           gable='#c7b896', windows=[3, 2, 3, 1])
    revise('1028671700', wall='#d4c9b4', trim='#785548', finish='boards',
           shape='mansard', rise=4.23, height=3.31, gable='#70544b')
    revise('1028671701', wall='#ccab8c', trim='#f1e7d4', finish='boards',
           shape='gable', height=3.04, rise=2.34)
    revise('1028671702', wall='#783e33', trim='#f3ecdf', finish='log',
           shape='mansard', height=3.04, rise=3.96, gable='#874c40')
    revise('1028671705', wall='#816d55', trim='#dedccb', finish='boards', shape='mansard')
    # Наблюдения отделки по открытой к реке стене. У соседних домов
    # с одним и тем же каркасом разные обшивка, краска и часть с окнами.
    for wall, finish, keys in [
        ('#eae7da', 'boards', ['vg1206v578', 'vg1350v543', 'vg1167v869',
                               'vg1077v1029', '1557762224', '1028671712',
                               '1570706360', 'vg1738v172', 'vg1799v974']),
        ('#513d34', 'log', ['vg1689v356', 'vg1715v370', 'vg1835v734',
                            'vg1855v1029', 'vg981v1171', 'vg1309v660',
                            'vg1232v538', '1028671723', 'vg1218v1512']),
        ('#733c35', 'boards', ['vg1313v854', '1028671741', 'vg1310v1546']),
        ('#c09b73', 'boards', ['vg1271v899', 'vg1378v854', '1028671672']),
        ('#cbb87a', 'plaster', ['1028671710', 'vg1268v932']),
        ('#dfdcc4', 'plaster', ['vg1733v675', 'vg1206v1000', '1028671735']),
    ]:
        for key in keys:
            revise(key, wall=wall, finish=finish, trim='#eeeae0')
    for key in ['vg1689v356', 'vg1853v999', 'vg981v1171', 'vg1309v660',
                'vg1232v538', 'vg1715v370', 'vg1414v740', 'vg1733v675',
                'vg1351v865', 'vg1270v868', 'vg1309v576']:
        revise(key, shape='hipped')
    revise('vg1309v660', windows=[2, 3, 4, 2])
    revise('vg1232v538', windows=[2, 3, 5, 2])
    revise('vg1835v734', windows=[1, 4, 2, 2])
    revise('vg1689v356', windows=[3, 4, 4, 1])
    revise('vg1715v370', windows=[3, 2, 3, 2])
    revise('1028671716', wall='#d59970', finish='boards')
    revise('1028671714', wall='#d3c9b0', finish='brick')
    revise('1028671730', wall='#c6d2c6', finish='boards')
    revise('1028671739', wall='#a96848', finish='boards', trim='#efe8dc')
    revise('vg1310v1009', wall='#e7e6d6', finish='boards', trim='#f0ede0')
    return plan
