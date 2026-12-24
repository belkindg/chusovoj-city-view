"""Derive the west road network from the OSM snapshot used in the valley study.

Coordinates use the city projection in metres. Run with --plan for an initial
centreline layer. Widths are working carriageway estimates wherever the survey
has no lane or width measurement. Closed plots at Kuchino belong to the museum.
"""
import argparse
import json
import math
from pathlib import Path
import xml.etree.ElementTree as ET

import numpy as np
import shapely as sh
from shapely.geometry import LineString, MultiLineString, Point, Polygon, box
from shapely.ops import linemerge, substring

ROOT = Path(__file__).resolve().parents[1]
WORK = ROOT/'.build/dec24-west'
SRC = ROOT/'src'


def load(path):
    return json.loads(path.read_text('utf8'))


def save(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':'), allow_nan=False)+'\n',
                    encoding='utf8', newline='\n')


def xy(lon, lat):
    return (float(lon)-57.808)*58666, (58.29225-float(lat))*111387


def tags(e):
    return {t.get('k'):t.get('v') for t in e.findall('tag')}


def parts(geometry):
    if geometry.geom_type == 'LineString':
        if geometry.length > .28:
            yield geometry
    elif geometry.geom_type in ('GeometryCollection','MultiLineString'):
        for part in geometry.geoms:
            yield from parts(part)


def points(line):
    return np.round(np.array(line.coords), 2).tolist()


def network(files=None):
    nodes, ways, refs, markings = {}, {}, {}, {}
    for src in files or [WORK/'data/overpass.osm', WORK/'data/timkino.osm', WORK/'data/south.osm']:
        if not src.exists():
            continue
        root = ET.parse(src)
        for n in root.findall('node'):
            i = int(n.get('id'))
            nodes[i] = xy(n.get('lon'), n.get('lat'))
            if n.find('tag') is not None:
                markings[i] = tags(n)
        for w in root.findall('way'):
            t = tags(w)
            if 'highway' in t:
                i = int(w.get('id'))
                ways[i] = t
                refs[i] = [int(e.get('ref')) for e in w.findall('nd')]
    return nodes, ways, refs, markings


# The six older approaches already extend 118.5 m beyond the previous
# walkable edge. Continue at their actual endpoints, not at x=-9510.
TIES = {
    373857244: (4.85, 'g'),
    373857906: (2.80, 'd'),
    690241993: (6.96, 'a'),
    739013280: (2.80, 'd'),
    739013295: (2.80, 'd'),
    739734574: (2.80, 'd')
}
# Existing Саламатово and Верхнее Калино map fragments.
VILLAGE_TIES = {
    311751410: (3.10, 'd'),
    480685915: (4.70, 'c'),
    311751005: (4.70, 'g'),
    311751945: (4.70, 'g')
}
MUSEUM = {137896651, 137896655, 137896656, 137896657, 137896658, 137896661}
# Finish the road connections traversing the earlier empty margin. The
# geometry of the main road meets the old 57К-0011 at the first survey node.
MARGIN = {725180916, 680873552, 680873554, 1293579814, 739009562, 311751994,
          739009558, 739009560, 311751033, 311751034, 311751745, 680873557,
          680873559, 706551227, 739009559, 311751074, 706551226, 706551228,
          706551229, 1076292214, 311752040, 1076291741, 1076291742, 1076291743,
          311752024, 706551230, 680873555, 739009561, 311752182, 746169468,
          172310049, 680875065}
SURFACE = {
    # Two-lane connector from the station to Калино and city junction.
    548885718: (6.2, 'a'), 375511200: (5.85, 'a'), 293888278: (5.85, 'a'),
    311771751: (6.2, 'a'),
    725180904: (3.8, 'a'), 725180905: (3.65, 'a'), 725180906: (3.8, 'a'),
    47982922: (5.9, 'c'), 311751033: (4.8, 'g'),
    54378309: (3.6, 'g'), 54378310: (3.6, 'g'),
    613587909: (6.05, 'g'), 54393777: (6.05, 'g'),
    711722200: (4.0, 'a'), 739102953: (1.38, 'p')
}


def classify(i,t):
    if i in TIES or i in VILLAGE_TIES or i in SURFACE:
        return SURFACE.get(i) or TIES.get(i) or VILLAGE_TIES[i]
    kind = t.get('highway')
    w,k = {
        'trunk': (8.10,'h'), 'primary': (7.2,'a'), 'secondary': (7.0,'a'),
        'tertiary': (6.5,'g'), 'unclassified': (4.85,'g'),
        'residential': (4.4,'g'), 'living_street': (3.85,'g'),
        'service': (3.6,'g'), 'track': (2.80,'d'),
        'footway': (1.48,'p'), 'path': (1.10,'p')
    }.get(kind,(2.75,'d'))
    surface = t.get('surface')
    if kind!='trunk':
        if surface in ('asphalt','paved','concrete'):
            k='a'
        elif surface in ('cobblestone','sett'):
            k='c'
            w=min(5.75,w)
        elif surface in ('gravel','fine_gravel','compact','compacted'):
            k='g'
        elif surface in ('unpaved','ground','dirt','grass'):
            k='d'
            w=min(3.8,w)
    if t.get('railway')=='abandoned' and kind=='path':
        w=1.42
    if t.get('service')=='driveway':
        w=3.0
    if kind=='track' and t.get('bridge')=='yes':
        w=3.05
    if t.get('width','').replace('.','',1).isdigit():
        w=max(.7,min(float(t['width']),13.5))
    return w,k


# Two crossings visible on the aerial photographs lack separate bridge ways.
# Split the surveyed alignment at the approaches. Negative keys are local.
INFILL = {
    739102953: (-12352.33,4342.56,6.65),
    375515460: (-14339.51,6219.46,7.15)
}

# Smaller drainage crossings are in the ground profile, not the bridge guide.
# The last number is a nominal formation height above water. The unimproved
# sections at ford level are based on the alignment and the wet grass tracks.
DRAINS = [
    (316362468,-39638,6845,.10), (689660602,-13691,2157,.10),
    (316362466,-41123,3769,.12), (311800102,-13219,3248,1.48),
    (711560601,-27337,2561,1.12), (738252448,-41294,-1432,1.19),
    (738929829,-13432,-5664,1.32), (690234622,-22194,6442,1.19),
    (682241634,-15621,4025,1.28), (309703818,-25220,-11059,.18),
    (309700868,-39496,3289,1.39), (533951078,-18585,4120,1.14),
    (316362466,-40685,4555,.10)
]


# Reduced from the air-photo outlines. x,z of branch, distances to beginning
# and end of the widening, taper length, additional paved width on each side.
LANES = [
    [-39146.26,8704.,158,186,58,2.92],
    [-37390.7,8000.01,255,211,72,3.32],
    [-20993.06,551.66,175,181,56,1.86],
    [-10863.61,-3479.25,157,169,56,1.89],
]


def clearings(roads,stops,lanes):
    axis=linemerge([LineString(p) for _,_,k,p,_ in roads if k=='h'])
    if axis.geom_type!='LineString':
        raise ValueError('Gap on 57К-0011')
    if axis.coords[0][0]>axis.coords[-1][0]:
        axis=axis.reverse()
    polygons=[]
    for x,z,start,end,r,gain in lanes:
        s=axis.project(Point(x,z))
        section=substring(axis,s-start,s+end)
        polygons.append(section.buffer(7.25+gain,cap_style='flat',join_style='round'))
    for x,z,name,i,*route in stops:
        if (route and route[0]) or (not route and (i<0 or i==3622965488)):
            continue
        s=axis.project(Point(x,z))
        a,b=axis.interpolate(s-3),axis.interpolate(s+3)
        u,v=(b.x-a.x)/a.distance(b),(b.y-a.y)/a.distance(b)
        center=axis.interpolate(s)
        side=1 if (z-center.y)*u>(x-center.x)*v else -1
        p=lambda d,q:(center.x+side*(u*d-v*q),center.y+side*(v*d+u*q))
        polygons.append(Polygon([p(-27,2),p(-12,16),p(12,16),p(27,2)]))
    return [points(poly.exterior)[:-1] for poly in polygons]


def stop_bays(roads,stops):
    """Two paved bus pockets on the reconstructed bend near Вереино."""
    for x,z,_,_,*route in stops:
        if len(route)<5 or route[4]!='vereino':
            continue
        axes=[LineString(p) for _,_,_,p,i in roads if i==route[0]]
        center=Point(x,z)
        line=min(axes,key=center.distance)
        s=line.project(center)
        origin=line.interpolate(s)
        a,b=line.interpolate(max(0,s-10)),line.interpolate(s+10)
        u,v=(b.x-a.x)/a.distance(b),(b.y-a.y)/a.distance(b)
        side=1 if (z-origin.y)*u>(x-origin.x)*v else -1
        yield origin.x,origin.y,u*side,v*side


def track_survey(sources):
    """Local ways use negative IDs. Retain them so the water, vegetation and
    walking layers all see the same alignments. Survey widths exclude verges."""
    seen = set()
    for source in sources:
        for name, width, kind, path, ident in source.get('roads', []):
            if ident in seen or ident >= 0:
                raise ValueError(('Duplicate track ID', ident))
            seen.add(ident)
            if not (kind in 'pdgca' and 0 < width < 13 and len(path) >= 2):
                raise ValueError(('Invalid track', ident))
            axis = sh.remove_repeated_points(LineString(path), .035)
            if not sh.is_valid(axis) or axis.length < .5:
                raise ValueError(('Empty track', ident))
            yield [name, width, kind, points(axis), ident]


def stitch(roads, first, bridges):
    """Put at-grade branches and crossings on shared profile nodes.

    Keep OSM vertices, the original map seam and bridge landings in place.
    New lines can finish a few centimetres short of a centreline even after
    rounding to centimetres. Leave true field ends where they were surveyed.
    """
    deck = set(bridges)
    paths = [row[3] for row in roads]
    anchors = set(tuple(p) for row in roads[:first] for p in row[3])
    lines = [LineString(p) for p in paths]
    index = sh.STRtree(lines)

    def insert(additions):
        for i, extra in additions.items():
            path = paths[i]
            stations = np.r_[0., np.cumsum(np.linalg.norm(np.diff(path, axis=0), axis=1))]
            rows = list(zip(stations, path))
            rows.extend((s, list(p)) for p, s in extra.items() if list(p) not in path)
            path[:] = [p for _,p in sorted(rows, key=lambda t: t[0])]
            lines[i] = LineString(path)

    changes, add = {}, {}
    for i in range(first, len(paths)):
        if roads[i][4] in deck:
            continue
        for raw in (paths[i][0], paths[i][-1]):
            key = tuple(raw)
            if key in anchors or key in changes:
                continue
            q = Point(key)
            # Some village access lanes terminate on the side of a road.
            # Give them a shared knot when the end is already inside the
            # carriageway. Keep existing crossings and roadside paths intact.
            village = roads[i][4] == 0
            near = [(lines[j].distance(q), j) for j in
                    index.query(q, predicate='dwithin', distance=2.5 if village else .6)
                    if j != i and roads[j][4] not in deck]
            if not near:
                continue
            gap, j = min(near)
            target = lines[j]
            if gap>.6 and (gap>roads[j][1]*.5 or target.intersects(lines[i])):
                continue
            s = target.project(q)
            k = tuple(map(float, np.round(target.interpolate(s).coords[0], 2)))
            # Prefer an existing height pin to a second one in the same rut.
            pivot = next((tuple(p) for p in paths[j] if math.dist(k, p)<.16), None)
            if pivot is not None:
                k = changes.get(pivot, pivot)
            else:
                add.setdefault(j, {})[k] = s
            anchors.add(k)
            changes[key] = k

    insert(add)
    for i in range(first, len(paths)):
        p = paths[i]
        p[:] = [list(changes.get(tuple(a), a)) for a in p]
        p[:] = [a for j,a in enumerate(p) if not j or a!=p[j-1]]
        if len(p) < 2:
            raise ValueError(('Collapsed approach', roads[i][4]))
        lines[i] = LineString(p)

    add = {}
    index = sh.STRtree(lines)
    for i, line in enumerate(lines):
        if roads[i][4] in deck:
            continue
        for j in index.query(line, predicate='intersects'):
            if j >= i or roads[j][4] in deck:
                continue
            for hit in sh.get_parts(line.intersection(lines[j])):
                if hit.geom_type != 'Point':
                    continue
                p = list(map(float, np.round(hit.coords[0], 2)))
                for k in (i, j):
                    if p not in paths[k]:
                        add.setdefault(k, {})[tuple(p)] = lines[k].project(hit)
    insert(add)


def approaches(source=None):
    """The village order is shared with west_scene.js and west_extend.mjs."""
    for scope in SCOPES:
        file = SRC / f'west_{scope}_plan.json'
        if file.exists():
            for name, w, k, p, *_ in load(file).get('roads', []):
                if scope in ('maydan','camp') or (scope=='utility' and p[0][0]>-9628.65):continue
                if source:
                    key = road_key(p)
                    p = source.get('approaches', {}).get(key, p)
                yield [name, w, k, p, 0]


def road_key(path):
    return ','.join(str(math.floor(v*100+.5)) for p in (path[0], path[-1]) for v in p)


def link_roads(spec):
    """The Чусовой — Калино — Верхнечусовские Городки road continues
    south of the original study and east of the Комарихинская extension.
    Clip the two shared edges exactly. Keep a short overlap at the woodland
    edge, including the bend back to the railway at the southern end of Калино.
    """
    if not spec.get('link'):
        return
    file=WORK/'data/link.osm'
    if not file.is_file():
        raise FileNotFoundError(file)
    nodes,ways,refs,_=network([file])
    sector=Polygon(spec['link']).buffer(125)
    sector=sector.intersection(box(-25150,6494,-11000,14650))
    for i,t in sorted(ways.items()):
        if t.get('area')=='yes' or len(refs[i])<2:
            continue
        key=str(i)
        correction=spec['geometry'].get(key+':link') or spec['geometry'].get(key)
        axis=LineString(correction or [nodes[j] for j in refs[i]])
        for line in parts(axis.intersection(sector)):
            w,k=spec['surface'].get(key+':link') or spec['surface'].get(key) or classify(i,t)
            name=spec['names'].get(key,t.get('name',''))
            yield [name,w,k,points(line),i]


def plan():
    nodes, ways, refs, markings = network()
    names, surfaces, geometry = {'311799763':'Средняя улица','311751745':'Школьная улица'}, {}, {}
    # Combined village survey, including corrections around power pylon feet.
    spec = load(ROOT/'tools/west_roads_survey.json')
    names.update(spec['names'])
    surfaces.update(spec['surface'])
    geometry.update(spec['geometry'])
    # Брусун. South turn follows the current track across the culvert.
    main = [nodes[k] for k in refs[317203160]]
    segment = LineString(main[2:4])
    turn = segment.interpolate(segment.project(Point(-12196,-5822))).coords[0]
    geometry.setdefault('317203160',main[:3]+[turn]+main[3:])
    geometry.setdefault('317203186',[nodes[k] for k in refs[317203186][:2]]+
                        [(-12315,-5835),(-12296,-5799),(-12283,-5785),(-12260,-5782),
                         (-12222,-5809),(-12196,-5822),turn])
    area = box(-49635,-11132,-9510,6494)
    old_join = box(-49635,-11132,-9628.55,6494)
    # Keep the complete bend of 57К-0011 through the southern extension.
    spur = Polygon([(-43300,6378),(-42150,7650),(-41250,9250),(-38800,9400),
                    (-38550,9590),(-37780,9590),(-37400,8570),(-35000,7170),(-33700,6378)])
    area = area.union(spur.buffer(108,join_style='mitre'))
    result=[]
    over=[]
    for i, t in sorted(ways.items()):
        if i in MUSEUM or t.get('area')=='yes' or len(refs[i])<2:
            continue
        axis=LineString(geometry.get(str(i)) or [nodes[k] for k in refs[i]])
        if i==533951077:
            # The old field route ran along a bank lost to channel migration.
            # The two farm approaches are still visible on opposite ends.
            axis=MultiLineString([list(axis.coords)[:3],list(axis.coords)[9:]])
        if i in MARGIN:
            geom=axis
        elif i in TIES:
            geom=axis.intersection(old_join)
        elif i in VILLAGE_TIES:
            geom=axis.intersection(box(-9800,-2800,-8540,-1350))
        elif axis.intersects(area):
            geom=axis.intersection(area)
        else:
            continue
        a,b=surfaces.get(str(i)) or classify(i,t)
        name=names.get(str(i),t.get('name',''))
        if b=='h':
            name=t.get('ref','57К-0011')
        for section, line in enumerate(parts(geom)):
            correction = geometry.get(f'{i}:{section}')
            if correction:
                line=LineString(correction)
            if i in INFILL:
                x,z,half=INFILL[i]
                center=line.project(Point(x,z))
                over.append(-i)
                for left,right,way in [(0,center-half,i),(center-half,center+half,-i),
                                       (center+half,line.length,i)]:
                    result.append([name,a,b,points(substring(line,left,right)),way])
                continue
            out=points(line)
            if t.get('bridge') and t.get('bridge')!='no':
                over.append(i)
            result.append([name,a,b,out,i])
    # Add the short landings at the two small rural bridges. The old OSM
    # Усолка outline includes the former three spans and both approaches.
    # The Ministry's December 2025 survey gives 39 m in all, 33 m clear.
    changed={}
    for way,extra in [(167776684,2.92),(167776207,1.63),(93770369,None)]:
        ends=next(p for _,_,_,p,i in result if i==way)
        if way==93770369:
            extra=(39.-math.dist(*ends))*.5
        u=(np.array(ends[1])-ends[0])/math.dist(*ends)
        for j,p in enumerate(ends):
            changed[tuple(p)]=np.round(p+u*((2*j-1)*extra),2).tolist()
    for _,_,_,p,i in result:
        p[0]=changed.get(tuple(p[0]),p[0])
        p[-1]=changed.get(tuple(p[-1]),p[-1])
    # Additional observed stopping points without an OSM amenity node.
    # Negative indices are local IDs. Positions are refined against the verge.
    stops=[
        [-12428.1,4044.5,'Калино',-1],[-12388.3,4000,'Калино',-2],
        [-12086.4,4312.1,'Пожарная часть',-3],[-12093.8,4289.4,'Пожарная часть',-4],
        [-11666.9,4063.6,'Станция Калино',-5],
        [-22466,871,'Мохнутино',-6],[-22449,878,'Мохнутино',-7],
        [-19408,890,'Борисово',-8],[-19378,901,'Борисово',-9],
        [-17851.31,53.79,'Копально',-12]
    ]
    crossings=[[-20969,548.3,'',-10],[-17776,-857,'',-11]]
    for i,t in sorted(markings.items()):
        if t.get('highway') not in ('bus_stop','crossing'):
            continue
        if area.contains(Point(nodes[i])):
            x,z=nodes[i]
            # Current westbound shelter at Темная sits before the side road.
            if i==897277707:
                x,z=-21083.7,551.6
            labels={897277751:'Копально',897277738:'Брагино',13570602186:'Брагино',
                    6800359850:'Верхнее Калино',897277647:'Верхнее Калино',3622965488:'Брусун'}
            row=[round(x,2),round(z,2),labels.get(i,t.get('name','')),i]
            (stops if t['highway']=='bus_stop' else crossings).append(row)
    # External centrelines are maintained independently from the OSM source.
    # Settlement plans may be rebuilt separately while surveying a district.
    first=len(result)
    result.extend(link_roads(spec))
    sheets=[load(path) for k in 'abc' if (path:=SRC/f'west_tracks_{k}.json').exists()]
    sheets.append(dict(roads=spec.get('tracks', []),drains=spec.get('drains', []),
                       bridges=spec.get('bridges',{})))
    result.extend(track_survey(sheets))
    south_file=SRC/'west_southroads.json'
    south=load(south_file) if south_file.exists() else {}
    if south:
        if __package__:
            from .west_gorodki_roads import apply_south
        else:
            from west_gorodki_roads import apply_south
        apply_south(south)
    result.extend(south.get('roads',[]))
    spans={key:data for sheet in [*sheets,south] for key,data in sheet.get('bridges',{}).items()}
    over.extend(int(key) for key in spans)
    lanes=LANES+south.get('lanes',[])
    for sheet in (spec,south):
        stops.extend(sheet.get('stops',[]))
        crossings.extend(sheet.get('crossings',[]))
    local=list(extras())
    originals=[[p[:] for p in row[3]] for row in local]
    stitch(result+local, first, over)
    links={road_key(p):r[3] for p,r in zip(originals,local) if p!=r[3]}
    low=[]
    ditches=[row for sheet in [*sheets,south] for row in sheet.get('drains',[])]
    for way,x,z,head in [*DRAINS,*ditches]:
        near=[(LineString(p),width) for _,width,_,p,i in result if i==way]
        if not near:continue
        g,w=min(near,key=lambda it:it[0].distance(Point(x,z)))
        s=g.project(Point(x,z))
        if g.distance(Point(x,z))>15:continue
        p=g.interpolate(s)
        a,b=g.interpolate(max(s-2,0)),g.interpolate(s+2)
        low.append([way,round(p.x,2),round(p.y,2),w,round(math.atan2(b.y-a.y,b.x-a.x),4),head])
    inserts={key:spec.get(key,[])+south.get(key,[])
             for key in ('entry','signs','pads','barriers','pins','marked','grades','warnings','walks')}
    clear=clearings(result,stops,lanes)
    clear.extend(path for _,path in inserts['pads'])
    clear.extend(points(LineString(path).buffer(1.35, quad_segs=3).exterior)[:-1]
                 for path in inserts['walks'])
    for x,z,u,v in stop_bays(result,stops):
        clear.append([[round(x+u*s-v*q,2),round(z+v*s+u*q,2)] for s,q in
                      [(-42,2),(-14,11),(-8,14),(9,14),(15,10),(39,2)]])
    # Keep a gap for the twin uprights and the ends of each entry board.
    for x,z,*_ in inserts['entry']:
        clear.append(points(Point(x,z).buffer(8.4,quad_segs=4).exterior)[:-1])
    return dict(roads=result, bridges=over, spans=spans, approaches=links, stops=stops,
                crossings=crossings, drains=low, lanes=lanes, clear=clear, **inserts)



# Working cross sections of the road bench, measured from the pavement edge.
# side = level verge, fade = blend into natural ground, smooth = length scale of
# vertical curves, slope = working maximum tangent. Widths above include lanes.
# Individual gravel streets in villages benefit from a finer grid than forest paths.
TYPES = 'pdgcah'
VERGE = np.array([.24, .55, .78, .86, 1.26, 1.98])
FADE = np.array([2.1, 3.9, 5.1, 5.6, 7.5, 12.4])
CURVES = np.array([3., 5.1, 9., 10., 14., 28.])
GRADE = np.array([.32, .20, .135, .13, .105, .070])
SOIL = np.array([[156,146,113], [163,150,113], [175,162,130], [164,157,134],
                 [137,134,117], [119,117,103]])
# The height of the transport guide is profile+0.248. Place it 6 cm above the
# embankment, flush with the abutting pavement. The remaining correction is
# applied to the bridge profile only.
DECK = .248
SPANS = {
    # OSM way: (river, minimum deck height above channel, spans, terrain fallback)
    -739102953: ('Долгое Устье', 1.38, 1, 5.48),
    -375515460: ('Куликовка', 2.35, 1, 26.87),
    93770369: ('Усолка', 4.90, 1, -3.25),
    121042556: ('Брусун', 3.25, 1, 2.4),
    121042558: ('Шушпанка', 4.45, 3, 1.47),
    167775591: ('Боярка', 2.95, 2, -1.12),
    167775999: ('Боярка', 3.6, 1, 3.6),
    167776207: ('Степковка', 2.10, 1, -3.9),
    167776329: ('Степковка', 4.25, 3, 1.84),
    167776684: ('Брусун', 2.05, 1, -2.6),
    314964016: ('Долгое Устье', 3.0, 2, 5.02),
    680875198: ('Боярка', 2.1, 3, -5.9),
    689660609: ('Куликовка', 2.6, 1, -1.7),
    690231449: ('Долгое Устье', 2.35, 1, 7.44),
    711717589: ('Боярка', 2.0, 2, 7.32),
    1033204937: ('Долгое Устье', 2.3, 1, 7.85),
}
CROSS = {
    (-11903.97,4499.79):16.685, (-11900.83,4502.98):16.67, (-11897.01,4506.94):16.65,
    (-10544.51,4585.93):22.488, (-10556.01,4606.5):22.35,
    # ул. Ленина under the railway bridge
    (-12037.68,4686.13):7.75, (-12036.36,4689.69):7.73, (-12033.85,4692.68):7.73,
    (-12029.42,4694.84):7.74, (-12025.06,4695.73):7.82,
}
SCOPES = ('kalino','museum','villages1','villages2','villages3',
          'gorodki','uspen','nikif','zagor','komar','sela','plyos','kulik','rail','southroads','vereino',
          'sites','utility','burial','maydan','oldgardens','camp','tracts')


def smooth(t):
    a = np.clip(t,0,1)
    return a*a*(3-2*a)


def extras(source=None):
    yield from approaches(source)
    # The five existing roads in Верхнее Калино already have their own renderer.
    for name,w,k,p,*_ in load(SRC/'nw_plan.json')['roads'][48:53]:
        if source:
            p=source.get('approaches', {}).get(road_key(p),p)
        yield [name,w,'g' if k=='r' else k,p,0]


def water_level(water, way, p):
    if water is not None:
        for f in (.5,.45,.55,.4,.6,.35,.65,.30,.70,.25,.75,.2,.8,.15,.85):
            x,z=p[0]*(1-f)+p[-1]*f
            y=water.level(float(x),float(z))
            if y is not None and math.isfinite(y):
                return float(y)
    return {690231449:5.55,1033204937:6.08,314964016:3.23}.get(way)


def solve_grades(nodes, links, turns, weight, raw, pins, limits=None):
    """Fit one continuous network. The grade and curvature terms use metres,
    including short turns, rather than unweighted steps along the OSM way."""
    from scipy.sparse import coo_matrix, diags
    from scipy.sparse.linalg import spsolve
    count=len(nodes)
    a,b,types=links.T
    length=np.maximum(.35,np.linalg.norm(nodes[b]-nodes[a],axis=1))
    un=np.arange(len(a))
    diff=coo_matrix((np.tile([-1.,1.],len(a))/length.repeat(2),
                     (un.repeat(2),links[:,:2].ravel())),shape=(len(a),count)).tocsr()
    # Bend energy = (change of tangent / mean station length)^2.
    i,j=turns.T
    d=(length[i]+length[j])*.5
    bend=diff[j]-diff[i]
    bend_weight=CURVES[np.maximum(types[i],types[j])]**4/d**2
    w=1.+12.*weight
    w[pins[0]]=1.e7
    target=raw.copy()
    target[pins[0]]=pins[1]
    matrix=diags(w)+bend.T@bend.multiply(bend_weight[:,None])
    matrix+=diff.T@diff.multiply((.23*CURVES[types][:,None])**2)
    matrix=matrix.tocsc()
    rhs=w*target
    y=spsolve(matrix,rhs)
    # Each edge allows a bounded rise or drop. Lower and upper envelopes on
    # the road graph spread a steep DEM step over its actual approach length,
    # even if the offending hill crosses an OSM split or a minor intersection.
    from scipy.sparse.csgraph import dijkstra
    edge=np.linalg.norm(nodes[b]-nodes[a],axis=1)*(GRADE[types] if limits is None else limits)
    def envelope(points,height):
        shift=np.min(height)-1.
        costs=np.r_[edge,height-shift]
        u=np.r_[a,np.full(len(points),count)]
        v=np.r_[b,points]
        graph=coo_matrix((costs,(u,v)),shape=(count+1,count+1)).tocsr()
        return dijkstra(graph,directed=False,indices=count)[:count]+shift
    ix=np.arange(count)
    y=.5*(envelope(ix,y)-envelope(ix,-y))
    pin,known=pins[0],np.array(pins[1])
    y=np.clip(y,-envelope(pin,-known),envelope(pin,known))
    y[pin]=known
    return y


class WestRoads:
    """The complete ground-level western network and its bridge approaches."""

    def __init__(self,water=None,terrain=None):
        from scipy.interpolate import RegularGridInterpolator
        from scipy.spatial import cKDTree
        if water is None and (ROOT/'tools/west_water.py').exists():
            from west_water import WestWater
            water=WestWater()
        source=load(SRC/'west_roads.json')
        ways=source['roads']+list(extras(source))
        spans={**SPANS, **{int(k):v for k,v in source.get('spans',{}).items()}}
        self.lanes=source.get('lanes',LANES)
        data=np.load(terrain or WORK/'terrain/surface.npz')
        survey=RegularGridInterpolator((data['x'],data['z']),data['h'].T,
                                       bounds_error=False,fill_value=None)
        self.stops=np.array([s[:2] for s in source['stops']+source['crossings']])
        self.wet=water.wet if water is not None else None
        self.drains=[]
        self.profiles={}
        self.portals=[]
        self.decks=[]
        self.apron_runs=[]
        pins=dict(CROSS)
        levels={}
        for way,u,v,r,y in source.get('pins',[]):
            levels.setdefault(way,[]).append((u,v,r,y))
        paths=[]
        high=[]
        for name,w,k,p,i in ways:
            kind=TYPES.index(k)
            if i in source['bridges']:
                river,clearance,num_spans,base=spans[i]
                ends=np.asarray(p,float)
                ll=LineString(p).length
                level=water_level(water,i,ends)
                bench=max(base,level+clearance-.06) if level is not None else base
                top=round(bench+.06,3)
                for q in (p[0],p[-1]):
                    pins[tuple(q)]=top-.06
                self.portals.append((ends[0],ends[-1],w))
                self.decks.append(top-.06)
                # The 2025 Усолка crossing has long protected bank slopes
                # and no intermediate bents. Keep the lower channel clear.
                self.apron_runs.append(8.15 if i==93770369 else min(2.5,.215*ll))
                self.profiles[i]=dict(river=river,
                    piers=np.round(np.linspace(0,ll,num_spans+1),3).tolist(),
                    profile=[[x,round(top-DECK,3),z] for x,z in p])
                continue
            q=np.round(np.array(sh.segmentize(LineString(p),4.7).coords),3)
            q=q[np.r_[True,np.linalg.norm(np.diff(q,axis=0),axis=1)>.01]]
            if len(q)<2:
                continue
            if (i in TIES or i==725180916) and max(q[0,0],q[-1,0])>-9629:
                end=tuple(max(q[0].tolist(),q[-1].tolist()))
                pins[end]=float(survey([end])[0])
            if i in (293888279,293888282,293888284,293888285,293888286,739734569):
                for a,b in q:
                    if b<4390:
                        pins[a,b]=16.95
            # The kindergarten in Верхнечусовские Городки stands on a
            # single terrace enclosed by the service loop. The two branches
            # join 0.35 m below the court. Leave the spur to the street free.
            if i==682250409 and np.max(q[:,1])>14013:
                for a,b in q:
                    entrance=math.hypot(a+41152.88,b-14011.65)
                    pins[a,b]=20.9+.35*min(1.,entrance/13.)
            # Local level crossings, ferry approaches and station forecourts
            # are surveyed separately from the surrounding 30 m elevation.
            for u,v,r,y in levels.get(i,()):
                for a,b in q[(q[:,0]-u)**2+(q[:,1]-v)**2<=r*r]:
                    pins[a,b]=y
            if water is not None:
                for way,x,z,width,angle,head in source.get('drains',[]):
                    if i!=way:
                        continue
                    mid=np.array([x,z])
                    wet=float(water.level(x,z))
                    if not math.isfinite(wet):
                        continue
                    # Ways may be cut at the old survey boundary or a bridge.
                    # Only pin the section containing the actual drain.
                    crossing=q[np.linalg.norm(q-mid,axis=1)<5.9]
                    if not len(crossing):
                        continue
                    self.drains.append(mid)
                    clearance=wet+head
                    for r in crossing:
                        pins[tuple(r)]=clearance
            paths.append((q,w,kind,i))
            if k in 'ah' or (k in 'cg' and w>=3.5 and name):
                high.append(q)
        self.fine=np.vstack([*high,self.stops])
        self.drains=np.unique(np.asarray(self.drains).reshape(-1,2),axis=0)
        # Ferry ramps need the same 2 m shore grid as the bridge approaches.
        controls=np.asarray([[x,z] for _,x,z,_,_ in source.get('pins',[])]).reshape(-1,2)
        self.bridge_nodes=np.vstack([np.vstack((a,b)) for a,b,w in self.portals]+
                                     [np.asarray(list(CROSS)),self.drains,controls])
        nodes,idx=np.unique(np.vstack([q for q,_,_,_ in paths]),axis=0,return_inverse=True)
        idx=idx.ravel()
        links,turns,starts=[],[],[]
        # The forest cuts above Шалашня (raw slopes up to 42–50%) and
        # two short stream gullies retain the steep longitudinal character of
        # the logging roads. Enforcing the general 20% limit here used to cut
        # a trench nearly 20 m deep through the brow of the slope.
        hill_tracks={-10102:.35,-10108:.35,-10013:.29,-10014:.29}
        # Steep forest wheel tracks either side of the Чусовая valley.
        # The main valley roads, villages and all culvert elevations retain
        # their own limits. Here the surveyed slope can exceed 40 percent.
        hill_tracks.update(dict.fromkeys((
            -20154,-20158,-25010044,-25010045,-25010004,533952614,
            706547954,680877014,309699733,309702760,1565748304,-20026,
        ),.265))
        limits=[]
        width=[]
        self.axes=[]
        start=0
        for q,w,kind,i in paths:
            n=len(q)
            rows=idx[start:start+n]
            start+=n
            if kind>=4:
                self.axes.append((i,rows))
            s=len(links)
            starts.append(s)
            links.extend((a,b,kind)for a,b in zip(rows[:-1],rows[1:]))
            turns.extend((a,a+1)for a in range(s,s+n-2))
            width.extend([w]*(n-1))
            limits.extend([hill_tracks.get(i,GRADE[kind])]*(n-1))
        links=np.asarray(links,np.int32)
        # Keep tangency across OSM splits, especially on 57К-0011. Only
        # continue between similarly aligned road segments, not through a fork.
        a,b,k=links.T
        starts.append(len(links))
        connected={}
        for l,r in zip(starts[:-1],starts[1:]):
            connected.setdefault(a[l],[]).append((l,1))
            connected.setdefault(b[r-1],[]).append((r-1,-1))
        for options in connected.values():
            for prev,sign in options:
                if sign!= -1:continue
                tangent=nodes[b[prev]]-nodes[a[prev]]
                for nex,out in options:
                    if out!=1 or k[nex]!=k[prev] or nex==prev:continue
                    t=nodes[b[nex]]-nodes[a[nex]]
                    if tangent@t>.88*np.linalg.norm(tangent)*np.linalg.norm(t):
                        turns.append((prev,nex))
        # Locate all pin positions exactly in model space.
        gap,match=cKDTree(nodes).query(np.array(list(pins)))
        if gap.max()>.04:
            raise ValueError(('Disconnected road pin',list(pins)[gap.argmax()],gap.max()))
        raw=survey(nodes)
        if water is not None:
            # The raw DEM drops below the waterline on the outer curve at
            # Mul'kovo. Grade against the same dry bank as the yards before
            # solving the road network. The bridge / ford pins still govern.
            bank=raw[:,None].copy()
            water.apply(nodes[:,0:1],nodes[:,1:2],bank,np.zeros((len(nodes),1,3),'u1'),2)
            raw=np.maximum(raw,bank[:,0])
        # Make major routes the reference at crossings without pinning minor
        # branches to a separate, possibly discontinuous, elevation.
        major=np.zeros(len(nodes),float)
        major[np.r_[a[k>=4],b[k>=4]]]=.025
        y=solve_grades(nodes,links,np.asarray(turns),major,raw,(match,list(pins.values())),
                       np.asarray(limits))
        self.nodes=nodes
        self.heights=y
        self.links=links
        self.widths=np.array(width,float)
        self.origin=nodes[a]
        self.vector=nodes[b]-nodes[a]
        self.inverse_length2=1./np.einsum('ij,ij->i',self.vector,self.vector)
        self.mid=self.origin+self.vector*.5
        self.tree=cKDTree(self.mid)
        self.y0=y[a]
        self.dy=y[b]-y[a]
        # Two separate profiles run along the slope above Заречная, 22.
        # Save just the upper road and the hairpin down to this row of houses.
        centres=self.mid
        site=((centres[:,0]>-36432)&(centres[:,0]<-36345)&
              (centres[:,1]>9540)&(centres[:,1]<9580))
        self.nikif=[np.flatnonzero(site&(k==j)) for j in (2,1)]
        # Assembly of the shoulder and waiting platform on the stopping side
        # only. The 12 m bench narrows to the regular verge over each taper.
        self.bays=[]
        self.local_bays=list(stop_bays(source['roads'],source['stops']))
        main=np.flatnonzero(k==5)
        major=cKDTree(self.mid[main])
        for x,z,name,i,*route in source['stops']:
            d,nearest=major.query([x,z])
            if (route and route[0]) or i<0 or d>22:
                continue
            j=main[nearest]
            axis=self.vector[j]/np.linalg.norm(self.vector[j])
            off=(z-self.mid[j,1])*axis[0]-(x-self.mid[j,0])*axis[1]
            u,v=axis*(1 if off>0 else -1)
            self.bays.append((x+v*abs(off),z-u*abs(off),u,v))

    def save_profiles(self):
        save(SRC/'west_roads_spans.json',self.profiles)

    def tiles(self,x0,z0,nx,nz,N=6):
        result={}
        def include(points,radius,rate):
            scale=N*18
            delta=radius*np.array([[-1,-1],[1,-1],[-1,1],[1,1]])
            codes=np.floor((points[:,None,:]-[x0,z0]+delta)/scale).reshape(-1,2).astype(int)
            ix=(nx-1)//N
            iz=(nz-1)//N
            take=(codes[:,0]>=0)&(codes[:,0]<ix)&(codes[:,1]>=0)&(codes[:,1]<iz)
            for num in np.unique(codes[take,0]+ix*codes[take,1]).tolist():
                result[num%ix,num//ix]=rate
        include(self.mid,10,3)
        include(self.fine,17,6)
        include(self.bridge_nodes,38,9)
        return result

    def nikif_slope(self,x,z,goal,weight):
        # Blend across the grass verge, not from one carriageway centre
        # to the other. This keeps the two separate road grades intact.
        keep=(x>-36420)&(x<-36368)&(z>9547)&(z<9582)
        if not keep.any() or any(len(r)==0 for r in self.nikif):
            return
        pts=np.column_stack((x[keep],z[keep]))
        def project(rows):
            delta=pts[:,None,:]-self.origin[rows]
            vec=self.vector[rows]
            f=np.clip(np.einsum('ijk,jk->ij',delta,vec)*self.inverse_length2[rows],0,1)
            dist=np.linalg.norm(delta-f[:,:,None]*vec,axis=2)
            j=dist.argmin(axis=1)
            i=np.arange(len(j))
            return (np.maximum(0.,dist[i,j]-.5*self.widths[rows[j]]),
                    self.y0[rows[j]]+f[i,j]*self.dy[rows[j]])
        a,high=project(self.nikif[0])
        b,low=project(self.nikif[1])
        # Preserve the main road at the mouth of the descending lane.
        # Let the turn drop only once it clears the upper carriageway.
        blend=smooth((8.-a)/1.62)*smooth((7.-b)/1.9)
        reach=np.linalg.norm(pts-[-36381.2,9550.97],axis=1)
        low+=smooth((16.-reach)/13.)*(high-low)
        target=high+(low-high)*a/np.maximum(1.36,a+b)
        goal[keep]+=blend*(target-goal[keep])
        # Both shoulders taper to the same natural ground. A change in the
        # nearest centreline must not truncate the wider shoulder.
        form=np.maximum(smooth((6.38-a)/5.1),smooth((4.95-b)/3.9))
        weight[keep]+=blend*(form-weight[keep])

    def apply(self,x,z,e,c,step=18,frontage=None,plots=None):
        x,z=np.broadcast_arrays(x,z)
        query=np.column_stack((x.ravel(),z.ravel()))
        if len(query)>300000:
            # Limit peak memory on the 40 km coarse DEM.
            for j in range(0,x.shape[0],72):
                rr=slice(j,j+72)
                self.apply(x[rr],z[rr],e[rr],None if c is None else c[rr],step,
                           None if frontage is None else frontage[rr],None if plots is None else plots[rr])
            return
        dist,near=self.tree.query(query,distance_upper_bound=21.)
        ix=np.flatnonzero(np.isfinite(dist))
        if not len(ix):
            return
        samples=query[ix]
        # Project onto line segments. The adjacent short segment at each
        # bend is also tested to avoid terraces where vertex spacing changes.
        choices=np.clip(near[ix,None]+[-1,0,1],0,len(self.mid)-1)
        dq=samples[:,None,:]-self.origin[choices]
        v=self.vector[choices]
        frac=np.clip(np.einsum('ijk,ijk->ij',dq,v)*self.inverse_length2[choices],0,1)
        rem=dq-v*frac[:,:,None]
        distance=np.linalg.norm(rem,axis=2)
        order=np.argmin(distance-.35*self.widths[choices],axis=1)
        cnt=np.arange(len(order))
        line=choices[cnt,order]
        d=distance[cnt,order]
        s=frac[cnt,order]
        typ=self.links[line,2]
        edge=self.widths[line]*.5
        bench=edge+VERGE[typ]+min(step*.5,2.8)
        x0,x1,z0,z1=x.min()-70,x.max()+70,z.min()-70,z.max()+70
        extra=np.zeros_like(bench)
        for a,b,start,end,r,gain in self.lanes:
            if a<x0-end or a>x1+start or b<z0-end or b>z1+start:
                continue
            dx=samples[:,0]-a
            length=np.hypot(dx,samples[:,1]-b)
            extra+=gain*smooth((np.where(dx<0,start,end)-length)/r)*(typ==5)
        bench+=extra
        for a,b,u,v in self.bays:
            if a<x0 or a>x1 or b<z0 or b>z1:
                continue
            dx=samples[:,0]-a
            dz=samples[:,1]-b
            along=np.abs(dx*u+dz*v)
            take=(typ==5)&(along<24)&(u*dz>v*dx)
            bench[take]=np.maximum(bench[take],12.6+extra[take]-smooth((along[take]-9)/15)*6)
        for a,b,u,v in self.local_bays:
            if a<x0 or a>x1 or b<z0 or b>z1:
                continue
            dx=samples[:,0]-a
            dz=samples[:,1]-b
            along=np.abs(dx*u+dz*v)
            take=(typ==4)&(along<40)&(u*dz>v*dx)
            target=12.8-4.2*smooth((along[take]-7.)/8.)-4.*smooth((along[take]-13.)/27.)
            bench[take]=np.maximum(bench[take],target)
        weight=smooth(1-(d-bench)/FADE[typ])
        valid=weight>0
        nikif=x0<-36368 and x1>-36420 and z0<9582 and z1>9547
        if nikif:
            u,v=samples.T
            valid|=(u>-36420)&(u<-36368)&(v>9547)&(v<9582)
        if not valid.any():
            return
        cell=np.unravel_index(ix[valid],x.shape)
        goal=(self.y0[line]+s*self.dy[line])[valid]
        weight=weight[valid]
        u,v=samples[valid].T
        if nikif:
            self.nikif_slope(u,v,goal,weight)
        if hasattr(getattr(self,'rail',None),'road_scale'):
            weight*=self.rail.road_scale(u,v,step)
        # The road bench has to end at the abutment. Otherwise a short
        # overpass would become a dam, especially on the 18 m overview grid.
        for (a,b,w),datum,run in zip(self.portals,self.decks,self.apron_runs):
            if a[0]<x0 or a[0]>x1 or a[1]<z0 or a[1]>z1:
                continue
            dx,dz=b-a
            length=math.hypot(dx,dz)
            dx/=length
            dz/=length
            along=(u-a[0])*dx+(v-a[1])*dz
            lateral=np.abs((u-a[0])*dz-(v-a[1])*dx)
            inner=np.minimum(along,length-along)
            # Support a complete 2 m terrain triangle behind each joint.
            seat=smooth((5.8-np.abs(inner))/3.35)*smooth((w*.5+4.2-lateral)/1.85)
            goal+=seat*(datum-goal)
            weight=np.maximum(weight,seat)
            weight*=1.-smooth((inner-2.55)/run)*smooth((w*.5+11-lateral)/9)
        # Leave the bank cut in place between the small culverts, including
        # where an approach runs parallel to the stream (Ленина, Калино).
        if self.wet is not None:
            wet=sh.contains_xy(self.wet,u,v)
            if wet.any():
                for a,b in self.drains:
                    if x0<a<x1 and z0<b<z1:
                        wet&=(u-a)**2+(v-b)**2>9**2
                weight[wet]=0.
        offset=d[valid]-edge[valid]-extra[valid]
        if frontage is not None:
            # Read the reference surface along an entire facade, not just
            # from a centre point in the back yard.
            frontage[cell]=(np.stack((goal,weight*smooth((6.-offset)/4.9)),axis=-1))
        if plots is not None:
            # Keep asphalt intact. On the strip to a building, taper away the
            # road's shoulder rather than excavating the corners of the wall.
            # Steep village lane close to a house. Retain the carriageway
            # and yield the rest of a narrow shoulder to the building pad.
            weight*=1.-plots[cell]*smooth(offset/.76)
        e[cell]+=weight*(goal-e[cell])
        if c is not None:
            k=typ[valid]
            alpha=.68*smooth((edge[valid]+VERGE[k]+1.6-d[valid])/2.5)*weight
            c[cell]=np.rint(c[cell]+(SOIL[k]-c[cell])*alpha[:,None]).astype(c.dtype)

def main():
    cli=argparse.ArgumentParser()
    cli.add_argument('--plan',action='store_true')
    args=cli.parse_args()
    m=plan()
    save(SRC/'west_roads.json',m)
    if not args.plan:
        WestRoads().save_profiles()
    print('Roads',len(m['roads']),round(sum(LineString(p).length for _,_,_,p,_ in m['roads'])/1000,3),'km',
          'bridges',len(m['bridges']),'stops',len(m['stops']))


if __name__=='__main__':
    main()
