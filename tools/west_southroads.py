"""Southern continuation of the Chusovoy western road survey, in city metres.

Build the input to west_roads.py with the same OSM clipping seam as the
original northern plan. The southern outline is the current map edge. Widths
and bridge clearances are visual working estimates where unmeasured.
"""
import argparse
from collections import Counter, defaultdict
import json
import math
from pathlib import Path
from xml.etree import ElementTree as ET

from shapely.geometry import LineString, Polygon, box

ROOT = Path(__file__).resolve().parents[1]
WORK = ROOT / '.build/dec24-west'
HERE = WORK / 'review/south'
OUT = ROOT / 'src/west_southroads.json'
SURVEY = Path(__file__).with_name('west_southroads_survey.json')
LOCAL = SURVEY.with_name('west_southroads_local.json')
VILLAGES = ('uspen','nikif','gorodki','zagor','komar','kulik','sela','plyos')

# Northern roads already reach 116 m past the old walkable border and 108 m
# past the wedge on the bend of the main highway. Continue at those stations.
WING = [(-43300,6378),(-42150,7650),(-41250,9250),(-38800,9400),(-38550,9590),
        (-37780,9590),(-37400,8570),(-35000,7170),(-33700,6378)]
NORTH = box(-49635,-11132,-9510,6494).union(Polygon(WING).buffer(108,join_style='mitre'))

# Modelled independently by the rail team (footbridge and its four flights)
# and in the Uspenka stair model.
# The four-metre service stub at the station tower is entirely within the
# continuous gravel forecourt modelled in the rail plan.
SEPARATE = {293748684,293748687,293748689,293748693,293748697,316360932,1106747387}

# Northern carriageway at the shared cut. Keep the cross section continuous.
SEAM = {
    40099958:(4.85,'g'), 47982925:(6.5,'g'), 47982935:(6.5,'g'),
    93770356:(2.8,'d'), 237817222:(4.85,'g'), 309701754:(2.8,'d'),
    309701826:(4.85,'g'), 316359601:(2.8,'d'), 316360886:(3.6,'g'),
    316361592:(2.8,'d'), 699447543:(8.1,'h'), 739619584:(2.8,'d'),
    739619594:(2.8,'d'), 902149533:(6.5,'g'), 1565748309:(1.42,'p')
}
TYPICAL = {
    'trunk':(8.1,'h'), 'tertiary':(5.85,'g'), 'unclassified':(4.15,'d'),
    'residential':(3.83,'d'), 'living_street':(3.35,'d'), 'service':(3.07,'d'),
    'track':(2.8,'d'), 'footway':(1.38,'p'), 'path':(1.08,'p'), 'steps':(1.35,'p')
}


def load(file):
    return json.loads(file.read_text('utf-8-sig'))


def save(file,data):
    tmp = file.with_suffix('.tmp')
    tmp.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'),allow_nan=False)
                   +'\n',encoding='utf8',newline='\n')
    tmp.replace(file)


def collect():
    """Freeze the individual field sheets. Normal rebuilds need only this copy."""
    sheets = {}
    for scope in (*VILLAGES,'trails_w','trails_e'):
        patch = {}
        for key in ('roads','segments','updates','changes'):
            file = HERE/scope/f'{key}.json'
            if file.is_file():
                patch[key] = load(file)
        if patch:
            sheets[scope] = patch
    save(LOCAL,sheets)


def tags(e):
    return {t.get('k'):t.get('v') for t in e.findall('tag')}


def roadways():
    data = ET.parse(WORK/'data/sw.osm')
    nodes = {int(n.get('id')):((float(n.get('lon'))-57.808)*58666,
                                (58.29225-float(n.get('lat')))*111387)
             for n in data.findall('node')}
    roads = {}
    for item in data.findall('way'):
        i = int(item.get('id'))
        t = tags(item)
        if 'highway' not in t or t.get('area')=='yes' or i in SEPARATE:
            continue
        axis = [nodes[int(r.get('ref'))] for r in item.findall('nd')]
        if len(axis)>1:
            roads[i] = t,axis
    return roads


def classify(i,t):
    if i in SEAM:
        return SEAM[i]
    kind = t['highway']
    w,s = TYPICAL[kind]
    surface = t.get('surface')
    if surface in ('gravel','fine_gravel','compacted') or (
            not surface and t.get('tracktype') in ('grade1','grade2')):
        s = 'g'
    elif surface in ('asphalt','paved','concrete'):
        s = 'a'
    elif surface in ('dirt','ground','unpaved','grass'):
        s = 'd'
    if t.get('service')=='driveway':
        w = min(w,2.84)
    if t.get('tracktype')=='grade5':
        w = 2.22
    if kind=='track' and t.get('bridge')=='yes':
        w = 3.1
    if kind=='path' and t.get('railway')=='abandoned':
        w = 1.42
    if t.get('width','').replace('.','',1).isdigit():
        w = float(t['width'])
    return w,s


def pieces(geom):
    if geom.geom_type=='LineString':
        if geom.length>.28:
            yield geom
    else:
        for part in getattr(geom,'geoms',()):
            yield from pieces(part)


def coordinates(line):
    out = []
    for x,z in line.coords:
        p = [round(x,2),round(z,2)]
        if not out or math.dist(out[-1],p)>.01:
            out.append(p)
    return out


def observations():
    survey = load(SURVEY)
    names,materials,axes,cuts = {},{},{},{}
    for scope,changes in load(LOCAL).items():
        for i,row in changes.get('roads',{}).items():
            if i in names:
                raise ValueError(('Street recorded twice',scope,i))
            names[i],materials[i] = row[0],row[1:3]
            if len(row)>3 and row[3]:
                axes[i] = row[3]
        for i,points in changes.get('updates',{}).items():
            # At Klyuchi the survey along the forest track includes the
            # village alignment and moves its junction onto the paved road.
            joint = (scope=='trails_e' and i=='317167030')
            if i in axes and points!=axes[i] and not joint:
                raise ValueError(('Two alignments',scope,i))
            axes[i] = points
        for i,parts in changes.get('segments',{}).items():
            if i in cuts:
                raise ValueError(('Street split twice',scope,i))
            cuts[i] = parts
        # Forest alignment between two village survey stations. Keep the
        # original house-front sections, shoulders and field entrances.
        for i,section in changes.get('changes',{}).items():
            path = axes[i]
            first,last = path.index(section[0]),path.index(section[-1])
            if first >= last:
                raise ValueError(('Out-of-order partial survey',scope,i))
            path[first:last+1] = section
    # Measured border junctions, bridge seats and hard-surface transitions
    # take precedence over a village's estimate for the enclosing OSM way.
    names.update(survey['names'])
    materials.update(survey['surface'])
    axes.update(survey['geometry'])
    cuts.update(survey.get('segments',{}))
    # A through street may be split by name in the village and continue
    # for kilometres outside it. Join those surveys at their last shared node.
    for i,tail in survey.get('continuations',{}).items():
        path = cuts[i][-1][3]
        path[path.index(tail[0]):] = tail
    return survey,names,materials,axes,cuts


def canonicalize(rows,moves):
    """Resolve 10 cm and 1 cm versions of a shared node, especially bridge ends."""
    from scipy.spatial import cKDTree
    preferred = []
    seen = set()
    for _,_,_,path,_ in rows:
        for p in path:
            key = tuple(p)
            if key not in seen:
                seen.add(key)
                preferred.append(key)
    # A hand-surveyed junction moves all of its arms. A village or track
    # survey may still refer to the original OSM point to the nearest dm.
    lookup = {}
    tree = cKDTree(preferred)
    for old,new in moves:
        for j in tree.query_ball_point(old,.079):
            lookup[preferred[j]] = new
    # Preserve the precise common OSM point where another sheet used decimetres.
    for a,b in sorted(tree.query_pairs(.079)):
        p,q = preferred[a],preferred[b]
        if p in lookup or q in lookup:
            continue
        def precision(v):
            return sum(abs(x-round(x,1))>.0001 for x in v)
        src,dst = (p,q) if precision(q)>precision(p) else (q,p)
        lookup[src] = lookup.get(dst,dst)
    for _,_,_,path,i in rows:
        new = []
        for p in path:
            v = list(lookup.get(tuple(p),p))
            if not new or v!=new[-1]:
                new.append(v)
        if len(new)<2:
            raise ValueError(('Short approach',i))
        path[:] = new


def validate(rows,bridges):
    by_point = defaultdict(set)
    spans = set()
    for _,width,kind,path,i in rows:
        assert width>0 and kind in ('p','d','g','c','a','h'), (i,kind,width)
        if str(i) in bridges:
            assert len(path)==2 and i not in spans, (i,path)
            spans.add(i)
        else:
            for p in path:
                by_point[tuple(p)].add(i)
    assert spans == {int(i) for i in bridges}
    for _,_,_,path,i in rows:
        if i in spans:
            for p in path:
                if not by_point[tuple(p)]:
                    raise ValueError(('Bridge lacks an approach',i,p))


def build():
    spec,names,materials,axes,cuts = observations()
    outline = Polygon(spec['border'])
    area = outline.difference(NORTH)
    result = []
    seams = set(spec.get('seamLinks',[]))
    def add(name,width,kind,points,i):
        line = LineString(points)
        # At Glazunovo the replacement farm lane turns off 122.5 m before
        # the automatic crop. The neighbouring survey ends at its first point.
        for part in pieces(line.intersection(outline if i in seams else area)):
            result.append([name,width,kind,coordinates(part),i])

    for i,(t,axis) in sorted(roadways().items()):
        key = str(i)
        if key in cuts:
            for name,w,k,path,*override in cuts[key]:
                add(name,w,k,path,override[0] if override else i)
            continue
        name = t.get('ref','57К-0011') if t['highway']=='trunk' else t.get('name','')
        w,k = materials.get(key) or classify(i,t)
        add(names.get(key,name),w,k,axes.get(key) or axis,i)
    for row in spec.get('extra',[]):
        add(*row)
    for sector in ('w','e'):
        file = SURVEY.with_name(f'west_southroads_{sector}.json')
        if not file.is_file():
            continue
        for row in load(file)['roads']:
            add(*row)
    canonicalize(result,spec.get('moves',[]))
    validate(result,spec['bridges'])
    ids = {row[4] for row in result}
    spec['drains'] = [q for q in spec['drains'] if q[0] in ids]
    return dict(roads=result,**{key:spec.get(key,[]) for key in
                ('bridges','drains','stops','crossings','lanes','signs','entry','pads',
                 'pins','barriers','marked','grades','warnings')})


if __name__=='__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--collect',action='store_true',help='Refresh the individual field sheets')
    if cli.parse_args().collect:
        collect()
    data = build()
    save(OUT,data)
    lengths = Counter()
    for _,w,k,points,i in data['roads']:
        lengths[k] += LineString(points).length
    print(len(data['roads']), 'ways,', len(data['bridges']), 'bridges,',
          round(sum(lengths.values())/1000,3), 'km',
          {k:round(v/1000,3) for k,v in sorted(lengths.items())})
