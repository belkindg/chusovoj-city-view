"""Survey Kalino, Komarikhinskaya and the former Uralneft branch.

Run python tools/west_rail.py with overpass.osm, sw.osm and link.osm in the survey.
Survey inputs are the railway and platform ways by OpenStreetMap contributors,
the existing three connections from forest_land.json, Copernicus DEM GLO-30
and the platform, yard and subway outlines read on aerial imagery. Vertical
stations here interpolate the terrain; the map does not contain an engineering
survey. The fixed track junctions and the road under the bridge are important.
"""
import json
import math
from pathlib import Path
from xml.etree import ElementTree as ET

import numpy as np
from scipy.interpolate import PchipInterpolator
from scipy.spatial import cKDTree
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import nearest_points, substring

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT/'src'
WEST = ROOT/'.build'/'dec24-west'
SOUTH = WEST/'review'/'south'
WORK = SOUTH/'rail'
FILE = SRC/'west_rail.json'
STATION = 16.95
DECK = 15.52
LIMITS = (-49510., -11070., -9510., 6378.)
THROAT = -9628.55
SEAMS = (1032756671, 1032776121, 293888365)
PLATFORMS = {
    293888403: (293888299, 3.84),
    293888372: (28069766, 3.55),
    293888409: (47924284, 3.83),
}
YARD_GATE = [(-11784, 4388), (-11685, 4366), (-11576, 4356), (-11499, 4363),
             (-11360, 4390), (-11439, 4254), (-11451, 4113), (-11419, 4060),
             (-11508, 4096)]
ROAD_WIDTHS = {548883801: 1.48, 293888284: 1.48, 739734569: 3.6, 311773743: 4.85}

def read(p):
    return json.loads(p.read_text('utf-8-sig'))

def save(p, value):
    p.write_text(json.dumps(value, ensure_ascii=False, separators=(',',':'),
                            allow_nan=False)+'\n', encoding='utf-8', newline='\n')

def flat(a):
    return [round(float(v),3) for p in a for v in p]

def points(a):
    return np.asarray(a).round(3).tolist()

def project(lon, lat):
    return (float(lon)-57.808)*58666, (58.29225-float(lat))*111387

def unpack_osm(path):
    osm = ET.parse(path)
    def tags(e):
        return {t.get('k'): t.get('v') for t in e.findall('tag')}
    ns = {int(n.get('id')): project(n.get('lon'),n.get('lat')) for n in osm.iterfind('node')}
    nt = {int(n.get('id')): tags(n) for n in osm.iterfind('node') if len(n)}
    ways = {int(n.get('id')):[int(k.get('ref')) for k in n.iterfind('nd')] for n in osm.iterfind('way')}
    styles = {int(n.get('id')): tags(n) for n in osm.iterfind('way')}
    return ns,nt,ways,styles

# The junction itself is almost level. The main line drops towards the Lysva
# valley in the north-east. A different, single, unelectrified line climbs east
# to Lysva town. Preserve both grades at the boundary with the original tiles.
LYSVA = PchipInterpolator(
    [-11380,-11150,-10872.9,-10739.03,-10556,-10356,-10150,-9910,-9730,THROAT],
    [STATION,17.17,18.86,20.15,22.35,24.81,28.91,32.82,36.71,38.4])
SELYANKA = PchipInterpolator(
    [4420,4503,4615,4660,4730,4830,5220,5600,5880,6320,6500],
    [STATION,16.67,15.76,DECK,DECK,16.04,21.45,24.8,26.8,30.73,32.08])
LYAMINO = PchipInterpolator(
    [-11486,-11240,-11000,-10640,-10330,-10126,-9950,-9800,-9741,THROAT],
    [STATION,16.88,16.12,14.86,13.38,11.20,9.11,7.07,6.25,4.922])
BUFFER = PchipInterpolator(
    [-9986.772,-9820,-9710,THROAT,-9604.932],
    [float(LYAMINO(-9986.772)),8.08,7.04,6.74,7.07])
INDUSTRIAL = PchipInterpolator(
    [-10534,-10340,-10138],
    [float(LYSVA(-10534)),23.07,23.44])

def smooth(v):
    t=np.clip(v,0.,1.)
    return t*t*(3.-2.*t)

def grade(x,z,way=0):
    """Reference elevation below ballast, not the top of the rails."""
    x,z=np.asarray(x),np.asarray(z)
    y=LYAMINO(np.clip(x,-11486,THROAT))
    if way == 1032776121:
        y=y+.139*smooth((x+9741)/112.45)
    if way == 293888290:
        y=np.where(x>-9986.772,BUFFER(np.maximum(x,-9986.772)),y)
    south=LYSVA(np.clip(x,-11380,THROAT))
    if way in (293888292,293888406,293888407,293888358):
        south=np.where(x>-10534,INDUSTRIAL(np.maximum(x,-10534)),south)
    y=y+(south-y)*smooth((z-4015)/231)
    return np.where((z>=4420)&(x<-11765),SELYANKA(np.clip(z,4420,6500)),y)

def stationing(line,step):
    a=np.array(line.coords)
    cumulative=np.r_[0.,np.cumsum(np.hypot(*np.diff(a,axis=0).T))]
    stations=np.concatenate([np.linspace(i,k,int(math.ceil((k-i)/step)),endpoint=False)
                             for i,k in zip(cumulative, cumulative[1:])]+[cumulative[-1:]])
    return stations,np.column_stack([np.interp(stations,cumulative,q) for q in a.T])

def corners(q):
    """Return approximate unit normals for a smooth track axis."""
    d=np.diff(q,axis=0)
    d/=np.hypot(*d.T)[:,None]
    n=np.vstack([d[0],d[:-1]+d[1:],d[-1]])
    n/=np.hypot(*n.T)[:,None]
    return np.c_[-n[:,1],n[:,0]]

def side_platform(code,src,rail,width):
    # Northwest is a polygon, southern and eastern arcs are line features.
    # Use their longitudinal limits; place the door edge at a fixed offset.
    if code==293888403:
        ends=[src.coords[1],src.coords[0]]
    else:
        ends=[src.coords[0],src.coords[-1]]
    lo,hi=sorted(rail.project(Point(p)) for p in ends)
    positions=np.linspace(lo,hi,int(math.ceil((hi-lo)/3.5))+1)
    q=np.array([rail.interpolate(s).coords[0]for s in positions])
    n=corners(q)
    if (n[len(n)//2]@([-11539,4242]-q[len(q)//2]))<0:
        n=-n
    edge=q+2.04*n
    back=edge+n*width
    return {'way':code,'front':points(edge),'rear':points(back),'y':STATION+.5}

def plan():
    ns,nt,ways,styles=unpack_osm(WEST/'data'/'overpass.osm')
    def line(k):
        return LineString([ns[i] for i in ways[k]])
    scope=box(*LIMITS)
    clip=box(-49650,-11139,THROAT,6499.799)
    floor=read(SRC/'forest_land.json')
    targets={}
    for v in floor['tracks']:
        t=v['track']
        k=int(t['way'])
        if k in SEAMS:
            edge=min(np.asarray(t['profile']).reshape(-1,3),key=lambda p:p[0])
            assert abs(edge[0]-THROAT)<.005
            targets[k]=edge
    assert len(targets)==3
    axes={}
    traces=[]
    for k,t in styles.items():
        if 'railway' not in t:
            continue
        l=line(k)
        if not l.intersects(scope):
            continue
        if t['railway']in ('abandoned','construction'):
            u=l.intersection(clip)
            for v in ([u] if u.geom_type=='LineString' else list(u.geoms)):
                if v.length<10:
                    continue
                typ='narrow' if t.get('gauge')=='750' else t['railway']
                traces.append(dict(way=k,kind=typ,points=points(v.coords)))
        if t['railway'] not in ('rail','disused'):
            continue
        if k in (*SEAMS,1107002602):
            l=l.intersection(clip)
        if k in SEAMS:
            edge=targets[k]; p=list(l.coords)
            end=0 if p[0][0]>p[-1][0] else -1
            assert math.dist(p[end],[edge[0],edge[2]])<.05
            p[end]=(edge[0],edge[2]); l=LineString(p)
        axes[k]=l
    tracks=[]
    for k,l in axes.items():
        t=styles[k]
        _,a=stationing(l,8.5)
        y=grade(*a.T,k)
        if k in SEAMS:
            y[np.argmax(a[:,0])]=targets[k][1]
        bridge='river' if k==121042549 else None
        electric=t.get('electrified')=='contact_line'
        spec=dict(way=str(k),electric=electric,main=t.get('usage')=='main',
                  bridge=bridge,poleSide=1,profile=flat(np.c_[a[:,0],y,a[:,1]]))
        if bridge:
            spec['piers']=[0,11.74,42.95,round(l.length,3)]
        tracks.append(dict(points=flat(l.coords),track=spec))
    platform=[side_platform(k,line(k),axes[axis],width)for k,(axis,width)in PLATFORMS.items()]
    lamps=[points([ns[i]])[0] for i,t in nt.items()
           if t.get('tower:type')=='lighting' and Point(ns[i]).distance(Point(-11480,4110))<1400]
    return tracks,traces,platform,lamps,axes,ns,nt,ways,styles,line

def xyplan(tracks,traces,platform,lamps):
    rows=[]
    for v in tracks:
        t=v['track']
        a=np.asarray(t['profile']).reshape(-1,3)
        rows.append(dict(way=int(t['way']),electric=t['electric'],main=t['main'],
                         bridge=bool(t['bridge']),points=points(a[:,[0,2,1]])))
    return dict(tracks=rows,traces=traces,platforms=[
        {'way':p['way'],'ring':p['front']+p['rear'][::-1],'y':p['y']}for p in platform],
                lamps=lamps)

def sample_row(points_, step):
    """Densify in map units for lookups, keeping the source vertical profile."""
    a = np.asarray(points_)
    ds = np.hypot(*np.diff(a[:, :2], axis=0).T)
    length = ds.sum()
    pos = np.r_[0., np.cumsum(ds)]
    loc = np.linspace(0., length, 1 + math.ceil(length / step))
    return np.column_stack([np.interp(loc, pos, q) for q in a.T])


class WestRail:
    """Earthworks below tracks and platforms. No fill under the bridge deck."""

    def __init__(self):
        rail = read(FILE)
        extra = rail.get('south',{})
        plan_ = xyplan(rail['tracks'],rail['traces'],rail['platforms']+extra.get('platforms',[]),rail['lamps'])
        data = [sample_row(t['points'], .52) for t in plan_['tracks'] if not t['bridge']]
        self.points = np.concatenate(data)
        self.tree = cKDTree(self.points[:, :2])
        self.lo = self.points[:, :2].min(axis=0) - 28
        self.hi = self.points[:, :2].max(axis=0) + 28
        self.terrace = Polygon(YARD_GATE)
        # The former 750 mm forest railway is now used by paths and tracks.
        # Tint the formation. Do not flatten their road profiles a second time.
        grades = {'narrow': 0, 'abandoned': 1, 'construction': 2, 'disused': 3}
        self.traces = np.concatenate([np.column_stack([q, np.full(len(q), grades[t['kind']])])
                                      for t in plan_['traces']
                                      for q in [sample_row(t['points'], 1.0)]])
        self.oldtree = cKDTree(self.traces[:, :2])
        self.olo = self.traces[:, :2].min(axis=0) - 10
        self.ohi = self.traces[:, :2].max(axis=0) + 10
        self.pipe = extra.get('pipe')
        self.gully = next((np.asarray(t['points'])[[0,-1]]
                           for t in plan_['tracks'] if t['way']==1107004949),None)
        self.precise = np.array([p for t in plan_['platforms'] for p in t['ring']] +
                                (self.pipe['p'] if self.pipe else []) +
                                [p[:2] for t in plan_['tracks'] if t['bridge'] for p in t['points']] +
                                [[-11901, 4503], [-10545, 4586], [-10556, 4607],
                                 [-11645, 4359], [-11559, 4160]])

    def tiles(self, x0, z0, nx, nz, N=6):
        tiles = {}
        origin, size = [x0,z0], 18*N
        def add(pts, radius, rate):
            limits = [(nx-1)//N, (nz-1)//N]
            offsets = np.array([[-1,-1],[-1,1],[1,-1],[1,1]])*radius
            indices = np.floor((pts[:,None,:]+offsets-origin)/size).astype(int).reshape(-1,2)
            for i,j in np.unique(indices,axis=0).tolist():
                if 0 <= i < limits[0] and 0 <= j < limits[1]:
                    tiles[i,j] = max(rate,tiles.get((i,j),0))
        add(self.points[::10,:2],14,6)
        add(self.precise,19,9)
        return tiles

    @staticmethod
    def _near(tree, q0, q1, x, z, d):
        if x.min()>q1[0] or x.max()<q0[0] or z.min()>q1[1] or z.max()<q0[1]:
            return None
        take = np.nonzero((x>=q0[0])&(x<=q1[0])&(z>=q0[1])&(z<=q1[1]))
        xy = np.column_stack([x[take], z[take]])
        dist,index = tree.query(xy,distance_upper_bound=d)
        keep = np.isfinite(dist)
        if not keep.any():
            return None
        return tuple(r[keep] for r in take), dist[keep], index[keep]

    def road_scale(self, x, z, step):
        """Limit roadside earthworks on a parallel track's ballast bench."""
        shoulder = 2.02 + .51*min(step,3.)
        near = self._near(self.tree,self.lo,self.hi,x,z,shoulder+1.97)
        if near is None:
            return 1.
        slot,dist,_ = near
        scale = np.ones_like(x,dtype='f4')
        scale[slot] = smooth((dist-shoulder)/1.97)
        return scale

    def apply(self, x, z, e, c, step=18, plots=None):
        import shapely
        x,z = np.broadcast_arrays(x,z)
        # Decayed woodland formation, untracked station sidings and new work.
        if c is not None:
            old = self._near(self.oldtree,self.olo,self.ohi,x,z,9.)
            if old is not None:
                slot,dist,index = old
                kind = self.traces[index,2].astype(int)
                color = np.array([[137,126,91],[147,138,108],[162,148,118],[125,120,87]])[kind]
                w = np.where(kind==2,4.7,2.6)
                alpha = np.where(kind==3,.44,.38+.16*kind) * smooth((w+2.3-dist)/3.45)
                c[slot] = np.rint(c[slot]+(color-c[slot])*alpha[:,None]).astype(c.dtype)
        if x.min()>self.hi[0] or x.max()<self.lo[0] or z.min()>self.hi[1] or z.max()<self.lo[1]:
            return
        # Level ground enclosed by the triangular junction and its approaches.
        a,b,d,f = self.terrace.bounds
        ring = np.nonzero((x>a-17)&(x<d+17)&(z>b-17)&(z<f+17))
        if len(ring[0]):
            extent = shapely.distance(shapely.points(x[ring],z[ring]),self.terrace)
            e[ring] += (STATION-e[ring])*smooth(1.-extent/17.)
        near = self._near(self.tree,self.lo,self.hi,x,z,27.)
        if near is None:
            return
        slot,dist,index = near
        # Leave just enough horizontal bench for the ballast shoulder even
        # after the 2/3/6 m ground mesh is interpolated along an oblique track.
        goal = self.points[index,2]
        fill = goal-e[slot]
        half = min(8.8, 2.15+.99*step)
        fade = np.clip(9.+1.4*np.abs(fill),10.,17.)
        w = smooth(1.-(dist-half)/fade)
        # A short sloping abutment at each end. Keep the road and the open
        # water underneath entirely free. s = 24.03 m and 30.22 m respectively.
        s = -.47535*(x[slot]+12021.396)+.8798*(z[slot]-4672.)
        inward = np.minimum(s, 54.26-s)
        w *= np.where(np.abs(x[slot]+12034)<70.,
                      smooth((16.-inward)/max(9.,16.-min(4.1,step))), 1.)
        if plots is not None:
            # Taper the cut outside the ballast shoulder at the flanks of
            # the depot, retaining the full rail bench beneath the sleepers.
            w *= 1.-plots[slot]*smooth((dist-half)/2.5)
        e[slot] += fill*w
        if self.gully is not None:
            a,b=self.gully
            u,v,h=(a+b)*.5
            if x.min()<u+17 and x.max()>u-17 and z.min()<v+17 and z.max()>v-17:
                # A short span over a dry depression, south of Kalino.
                near=np.nonzero((np.abs(x-u)<17)&(np.abs(z-v)<17))
                du,dv=(b[:2]-a[:2])/np.linalg.norm(b[:2]-a[:2])
                dx,dz=x[near]-u,z[near]-v
                s=np.abs(dx*du+dz*dv)
                q=np.abs(dx*dv-dz*du)
                amount=smooth((7.42-s)/5.13)*smooth((13.8-q)/8.2)
                e[near]+=amount*np.minimum(h-2.54-e[near],0.)
        # Lower each culvert mouth to the stream level outside the ballast
        # shoulder. The 2 m patches interpolate this cut under the wing walls.
        if self.pipe:
            a,b=np.asarray(self.pipe['p'])
            u,v=(a+b)/2
            if x.min() < u+14 and x.max() > u-14 and z.min() < v+14 and z.max() > v-14:
                near=np.nonzero((np.abs(x-u)<14)&(np.abs(z-v)<14))
                du,dv=(b-a)/np.linalg.norm(b-a)
                dx,dz=x[near]-u,z[near]-v
                s=np.abs(dx*du+dz*dv)
                q=np.abs(dx*dv-dz*du)
                amount=smooth((s-3.26)/1.75)*smooth((12.8-s)/5.)*smooth((4.8-q)/2.72)
                e[near]+=amount*np.minimum(self.pipe['level']-1.79-e[near],0.)
        if c is not None:
            wide = np.minimum(step*.48,2.6)
            strength = .86*smooth((5.4+wide-dist)/(3.05+wide))*w
            c[slot] = np.rint(c[slot]+([139,127,106]-c[slot])*strength[:,None]).astype(c.dtype)

def direction(line, s, delta=1.35):
    a = line.interpolate(max(0.,s-delta))
    b = line.interpolate(min(line.length,s+delta))
    return np.array([b.x-a.x,b.y-a.y])/a.distance(b)


def footways(platforms, line):
    """Position canopies, paving and stairways on the rear edge of each platform."""
    by_id = {p['way']:p for p in platforms}
    for code, roof in [(293888403,1032776122), (293888409,293888425)]:
        p = by_id[code]
        a = LineString(p['rear'])
        r = Polygon(line(roof))
        center = a.project(r.centroid)
        off = a.distance(r.centroid) * (-1 if code == 293888403 else 1)
        length = max(a.project(Point(v)) for v in r.exterior.coords) - min(
                     a.project(Point(v)) for v in r.exterior.coords)
        p['canopy'] = dict(way=roof,s=round(center,3),q=round(off,3),length=round(length,2),
                           depth=round(r.area/length,2))
    # Two more footpaths are visible on imagery across siding 293888416.
    # The southern platform nearly adjoins the driveway. Give it short steps.
    links = []
    for k,code,s in [(293888279,293888403,None), (293888282,293888403,None),
                     (293888284,293888403,None), (293888285,293888409,None),
                     (739734569,293888372,7.7), (293888282,293888372,29.7)]:
        p = by_id[code]
        a = LineString(p['rear'])
        road = line(k)
        start,end = nearest_points(road,a if s is None else a.interpolate(s))
        if k in (293888284,293888285):
            # Last metres of the existing public footway.
            start = road.interpolate(max(0.,road.project(end)-5.8))
        s = a.project(end)
        path = points([start.coords[0],end.coords[0]])
        p.setdefault('links',[]).append(dict(way=k,s=round(s,3),path=path))
        if code == 293888403 and k in (293888279,293888282):
            links.append((k,2.34,LineString(path)))
    return links


def crossings(axes, line, extra, ns, widths=ROAD_WIDTHS):
    # Landing edges follow the rails, including on oblique crossings.
    # Group tracks per approach. Set back the lights only once per road.
    paths = [(k,w,line(k)) for k,w in widths.items()] + extra
    if 293888292 in axes:
        isolated = ns[2974661073]
        a = axes[293888292]
        dx,dz = direction(a,a.project(Point(isolated)))
        n = np.array([-dz,dx])
        paths.append((2974661073,1.48,LineString([isolated-n*3.4,isolated+n*3.4])))
    result = []
    for road_id,width,road in paths:
        hits = []
        for key,a in axes.items():
            pt = a.intersection(road)
            if pt.is_empty:
                continue
            s,t = road.project(pt),a.project(pt)
            u = direction(road,s,2.5)
            v = direction(a,t,2.0)
            cos = float(np.dot(u,v))
            sin = float(u[1]*v[0]-u[0]*v[1])
            assert abs(sin)>.67
            hits.append(dict(way=key,s=round(s,3),t=round(t,3),sin=round(sin,5),cos=round(cos,5)))
        groups = []
        for hit in sorted(hits,key=lambda v:v['s']):
            if not groups or hit['s']-groups[-1][-1]['s'] > 14.0:
                groups.append([])
            groups[-1].append(hit)

        def limit(s):
            s = np.clip(s,0,road.length)
            x,z = road.interpolate(s).coords[0]
            dx,dz = direction(road,s)
            return points([[x,z,-dz,dx]])[0]
        for i,g in enumerate(groups):
            motor = width>3
            run = 5.3 if motor else 3.55
            start,end = g[0]['s'],g[-1]['s']
            sign0 = limit(start-run-1.65) if i==0 and (motor or road_id==548883801) else None
            sign1 = limit(end+run+1.65) if i==len(groups)-1 and (motor or road_id==548883801) else None
            result.append(dict(way=road_id,width=width,run=g,
                               a=limit(start-run),b=limit(end+run),signs=[sign0,sign1]))
    return result

def fittings(axes, platforms, ns, nt, ways, styles, line, widths=ROAD_WIDTHS):
    from collections import defaultdict
    from itertools import combinations
    from shapely import union_all
    by_node = defaultdict(list)
    for k in axes:
        for i in ways[k]:
            if i in nt:
                by_node[i].append(k)
    order = []
    signals, buffers, motors = [], [], []
    rails = union_all(list(axes.values()))
    platform = union_all([Polygon(p['front']+p['rear'][::-1]) for p in platforms])
    drives = union_all([line(k).buffer(width*.5+.48) for k,width in widths.items()])
    for node, tracks in by_node.items():
        t = nt[node]
        kind = t.get('railway')
        pt = Point(ns[node])
        if kind == 'buffer_stop':
            # Several tracks deliberately enter a shed. Only place mapped stops.
            for k in tracks:
                a = axes[k]
                if k in (293888379,293888408,293888300) or a.distance(pt) > .2:
                    continue
                s = a.project(pt)
                if min(s,a.length-s)<.04:
                    buffers.append([k,1 if s>1.0 else -1])
        if kind == 'switch':
            # Locate the two legs of the diverging route at this switch.
            legs = []
            for k in tracks:
                a = axes[k]
                if a.distance(pt)>.1:
                    continue
                s = a.project(pt)
                for sign in (-1,1):
                    if 0<s+sign*7.2<a.length:
                        legs.append((k,s,sign,np.array(a.interpolate(s+sign*6.).coords[0])))
            if len(legs)<2:
                continue
            gap,p,q = min((np.linalg.norm(p[3]-q[3]),p,q) for p,q in combinations(legs,2))
            if gap>4.0:
                continue
            k,s,sign,tail = p
            u = direction(axes[k],s+sign*3.)
            side = 1 if (tail-q[3])@[-u[1],u[0]]>0 else -1
            motors.append([k,round(s,3),sign,side])
        if kind!='signal':
            continue
        k = tracks[0]
        a = axes[k]
        if a.distance(pt)>10.:
            continue
        s = a.project(pt)
        if k in SEAMS and a.distance(pt)>.1:
            v = np.array(pt.coords[0])-a.interpolate(s).coords[0]
            s += float(v@direction(a,s))
        d = t.get('railway:signal:direction','forward')
        for sign in ([1,-1] if d=='both' else [1] if d=='forward' else [-1]):
            order.append((node,k,s,sign))
    # Keep signal poles off the platform and outside the adjacent running strip.
    for node,k,s,sign in order:
        a = axes[k]
        best = None
        for shift in (0,-.9,.9,-2.,2.,-4.,4.):
            pos = s+shift
            sample = np.clip(pos,0.,a.length)
            ux,uz = direction(a,sample)
            origin = np.array(a.interpolate(sample).coords[0]) + np.array([ux,uz])*(pos-sample)
            for side in (sign,-sign):
                for gap in (2.68,2.40,2.18,3.35,3.92):
                    foot = Point(origin+np.array([-uz,ux])*side*gap)
                    clear = min(rails.distance(foot),platform.distance(foot)+1.52,drives.distance(foot)+1.65)
                    if clear<1.92:
                        continue
                    cost = .3*abs(shift)+(side!=sign)*.8+abs(gap-2.68)+5*max(2.22-clear,0.)
                    option = (cost,k,round(float(pos),3),sign,round(float(side*gap),3))
                    if best is None or option<best:
                        best = option
        if best:
            typ = 'home' if node in (9519155167,10125282637) else 'homeN' if node==268945703 else (
                'tall' if styles[k].get('usage')=='main' or k in (293888291,293888418) else 'low')
            signals.append([*best[1:],typ])
    return dict(signals=signals,buffers=buffers,motors=motors)

# Southwest. Chainages in the profiles below start at the western throat,
# increase east through the yard and increase west on the Sylva approach.
# Read off the 18 m terrain/surface.npz (Copernicus GLO-30 minus 118 m), with
# smooth grades through short ravines, crowns of trees and the station throat.
# At junctions the stock and diverging rails share the same reference grade.
KOMAR = 74.10
KAMENKA = 85.55
SOUTH_ROADS = {687820823: 6.2, 687820827: 1.4, 687820825: 1.4}
WEST_GRADE = PchipInterpolator(
    [0,185,700,1220,1700,2100,2380,2590,3020,3520,3970,4250,4540,5040,5520,
     5700,6100,6470,6830,7000],
    [66.1,66.4,71.85,76.1,81.05,84.22,KAMENKA,KAMENKA,89.1,95.04,99.25,
     100.27,97.74,91.12,94.2,94.3,89.35,85.3,82.99,82.4])


def southern_profiles(axes):
    import shapely
    west,station,lead,east = (axes[k] for k in (1106483949,1106761576,1301044048,1106755452))
    spine = LineString([*station.coords,*list(lead.coords)[1:],*list(east.coords)[1:]])
    throat = station.length + lead.length
    profile = PchipInterpolator(
        [0,245,530,740,840,1394,1540,1820,throat,
         *[throat+s for s in [248,725,1160,1690,2220,2520,3080,3640,4160,4430,4960,
                               5360,5940,6327,6590,6990,7470,7900]]],
        [66.1,67.94,70.67,73.12,KOMAR,KOMAR,74.54,77.08,77.51,78.34,
         83.12,87.13,91.91,98.38,99.76,105.67,108.53,109.96,108.25,102.87,
         102.05,102.96,103.7,105.8,110.97,114.9,114.72])
    def heights(k,p):
        loc = shapely.points(p)
        if k==1106483949:
            return WEST_GRADE(shapely.line_locate_point(west,loc))
        return profile(shapely.line_locate_point(spine,loc))
    return heights


def komar_frame(line):
    # The four stairways meet the deck on two intermediate and two end spans.
    # u follows the platform towards Kutamysh, v points into the village.
    bridge = line(293748697)
    origin = np.array(bridge.coords[1])
    v = -direction(bridge,20)
    u = np.array([v[1],-v[0]])
    def at(s,q):
        return origin+u*s+v*q
    def local(p):
        return ((np.asarray(p)-origin)@u,(np.asarray(p)-origin)@v)
    return at,local


def southern_platforms(line,axes):
    # OSM platform polygons in the yard overlap the sleeper beds by up to a
    # metre. Follow the track centres, keeping the mapped ends and rear curb.
    at,local = komar_frame(line)
    def across(k,s):
        a=axes[k]
        p=a.interpolate(a.project(Point(at(s,0))))
        return local(p.coords[0])[1]
    def edges(kind,k,a,b,near,far,landings=()):
        steps = np.unique(np.r_[np.linspace(a,b,math.ceil((b-a)/3.7)+1),landings])
        edge = points([at(s,near(s)) for s in steps])
        back = points([at(s,far(s)) for s in steps])
        return dict(site=kind,way=k,front=edge,rear=back,y=KOMAR+.5)
    island = edges('island',293748852,-273.92,-23.68,
                   lambda s:across(1106761576,s)+1.98,lambda s:across(1301044838,s)-1.98)
    # The short inner strip sits between the two southern loop tracks.
    # Leave a dropped crossing at footpath 687820827.
    inner = edges('inner',1106624458,12.27,228.88,
                  lambda s:across(1301044838 if s<81.2 else 1106584712,s)+1.97,
                  lambda s:across(293748796,s)-1.97,[208.6,210.8,213.0,215.2])
    inner['notch'] = points([line(1106624458).intersection(line(687820827)).coords[0]])[0]
    side = edges('village',293748843,6.43,207.45,
                 lambda s:across(293748796,s)+1.98,lambda s:15.91,[70.78,93.67])
    side['shelter'] = dict(way=1106623979,ring=points(list(line(1106623979).coords)[:-1]))
    a=axes[1106483949]
    extent=[a.project(Point(p)) for p in line(1106486048).coords]
    q=np.array([a.interpolate(s).coords[0] for s in np.linspace(extent[0],extent[-1],30)])
    n=corners(q)
    if n[14,1]<0:
        n=-n
    halt = dict(site='kamenka',way=1106486048,front=points(q+1.97*n),
                rear=points(q+4.03*n),y=KAMENKA+.5)
    halt['notch']=points([a.interpolate(2485.31).coords[0]+1.97*n[17]])[0]
    return [island,inner,side,halt]


def southern_land(axes,line,ns,platforms,crossing):
    """One footprint per building. Roof-only passenger shelters stay walkable."""
    at,_=komar_frame(line)
    site={k:[] for k in ('buildings','plots','grades','paths','roads','trees',
                          'fences','wickets','lamps','clear')}
    def grid(*local):
        return points([at(*p) for p in local])
    def pad(a,b,c,d):
        return grid((a,c),(b,c),(b,d),(a,d))
    def home(k,kind,wall,roof,h,*,p=None,village='Комарихинский',**more):
        if p is None:
            p=points(list(line(k).coords)[:-1])
        if not Polygon(p).exterior.is_ccw:
            p=[p[0],*p[:0:-1]]
            if 'front' in more:
                more['front']=len(p)-1-more['front']
            if 'windows' in more:
                more['windows'].reverse()
        site['buildings'].append(dict(p=p,id=str(k),village=village,kind=kind,
                                     wall=wall,roof=roof,height=h,**more))
    def circle(center,r,n=16):
        return points([np.asarray(center)+r*np.array([math.cos(i*math.tau/n),
                      math.sin(i*math.tau/n)]) for i in range(n)])
    def axis(k,s,q):
        a=axes[k]
        u=direction(a,s)
        return np.array(a.interpolate(s).coords[0])+q*np.array([-u[1],u[0]])
    def path(w,*local):
        site['paths'].append([w,grid(*local),'p'])

    # The two very different water towers share the station square.
    home(1106581609,'tower','#8c826e','#724437',14.6,custom='octagon',
         name='Старая водонапорная башня',grade=False)
    home(10126205191,'tower','#955d46','#8b7d6b',21.7,custom='tank',
         p=circle(ns[10126205191],1.61),name='Водонапорная башня с баком')
    home(10126060195,'public','#bbb3a2','#bbb3a2',2.28,custom='monument',
         p=pad(58.06,59.80,22.53,23.54),name='Бойцам 3-й Красной армии',grade=False)
    home(293748894,'public','#e1dac7','#8b3c4c',3.7,custom='stationOffice',
         name='Станционное здание',front=1,grade=False)
    home(293748901,'industrial','#d6cdb8','#8f8676',3.82,shape='gable',
         front=0,finish='plaster',windows=[3,0,0,0,3,0],grade=False)
    home(293748872,'industrial','#e3d6b7','#906a69',3.85,custom='longOffice',
         front=0,grade=False)
    home(293748881,'public','#e7e3d9','#914350',5.35,custom='dispatch',
         front=3,name='Пост централизации')
    home(293748889,'industrial','#dbd7cb','#a75543',3.84,
         shape='gable',finish='brick',windows=[3,1,2,0],front=0,name='Компрессорная')
    home(293748877,'shed','#a79e88','#c3caca',2.6,shape='shed',front=0)
    home(293748898,'public','#d2c3ad','#6e655c',3.68,shape='gable',
         front=3,finish='plaster',windows=[2,3,2,3])
    home(1106749031,'shed','#ac9c84','#69635a',2.4,shape='shed',front=2)
    home(1106729299,'shed','#b3a28b','#85817a',2.34,shape='shed',front=0)
    home(1106759247,'shed','#a88968','#4b6878',2.36,shape='gable',front=2,
         village='Ванёвка',finish='boards')
    home(293748885,'public','#b9af96','#919186',3.65,front=2,shape='gable',
         finish='plaster',trim='#8b8f82',gable='#84715a',windows=[3,1,3,1],
         village='Путевой пост 70 км')
    home('komarRelay','shed','#c8c6b6','#b1b7b7',2.48,
         p=pad(109,114.9,23.05,26.1),front=0,shape='shed')
    home('komarBattery','shed','#b8b6a5','#96948d',2.24,
         p=pad(-272,-267.2,44.8,47.2),front=1,shape='shed')

    # A common terrace for the three platforms, tower base, footbridge,
    # and forecourt. Leave the alignments along Kalinina to the street layer.
    site['grades']=[
        dict(p=grid((-278,-29),(230,-32),(231,25),(194,28),(143,30),(49,28),
                    (33,45),(-12,44),(-60,36),(-178,37),(-206,40),(-269,31)),
             y=KOMAR,fade=17.),
        dict(p=pad(225,302,-38,-28),y=KOMAR,fade=9.),
        dict(p=points([axis(1106483949,s,q) for s,q in
              [(5516,14),(5552,14),(5552,36),(5516,36)]]),y=95.58,fade=15.)]
    site['clear']=[pad(-344,12,-26,27),pad(0,209,-26,24),pad(-318,-186,25,51),
                   pad(-20,24,-68,-25),pad(-22,32,16,46)]
    for p in platforms:
        site['clear'].append(points(list(Polygon(p['front']+p['rear'][::-1])
                                     .buffer(2.25,join_style=2).simplify(.25).exterior.coords)[:-1]))
    site['plots']=[
        ['gravel',grid((-6,19),(6,16.3),(28,16.3),(33,28),(25,39),
                       (15,45),(-6,45),(-15,50),(-9,33),(-3,29))],
        ['yard',grid((-19,20),(-3.3,19),(-3.2,31),(-19,33))],
        ['gravel',grid((-9,-38),(13,-35),(16,-55),(5,-67),(-4,-63),(-8,-53))],
        ['yard',pad(-275,-252,28,48)],['gravel',pad(-254,-227,23,36)],
        ['yard',pad(-227,-202,28,48)],['yard',pad(-195,-155,26,37)],
        ['grass',pad(30,69,16.02,23.8)],['concrete',pad(57.35,60.50,22,24)],
        ['grass',pad(94,140,16,22.8)],['yard',pad(-314,-290,29,49)]]
    site['roads']=[
        ['',3.45,'d',grid((-193.56,78.26),(-194.8,70.4),(-196.32,58.1),(-198.6,47.1),
                           (-198.6,34.0),(-197.5,26.4),(-193.4,23.2),(-178.1,22.4))],
        ['',3.38,'d',grid((19.56,28.72),(25.5,29.1),(40.1,26.2),(61,26.62),
                           (83.4,29.5),(104.5,30.4),(142.4,31.48),(170.47,32.95))]]
    path(1.25,(-198.1,29.7),(-212.7,28.45),(-214.1,31.35))
    path(1.3,(-199.8,34.6),(-202.15,31.6),(-209.3,29.9),(-232.2,28.3),(-254,28.3),(-278.4,29.6),(-301,31.9))
    path(1.17,(-200.1,30.4),(-192.3,26.1),(-173.6,25.8),(-166.4,28.1))
    path(1.05,(-101.8,19),(-70,18.8),(-36.7,20.4),(-18.4,20.3),(-4.1,20.6),(-2.2,23))
    path(1.28,(-3.4,24.8),(-3.1,28.7),(-1.8,33.7),(-1.9,39.63))
    path(1.3,(0,38.4),(2.4,37.1),(6.6,32.9))
    path(1.4,(7.7,18.9),(12,17.2),(23.8,17.3),(43.8,17.7),(69.6,17.25))
    path(1.15,(59,16.2),(58.9,21.36),(58.9,22.44))
    path(1.17,(76,29.2),(79,24),(79.1,21.52))
    path(1.24,(164,15.9),(173,19),(195,20.5),(210.8,20))
    site['paths'].extend([
        [1.14,[[-46094.9,22727.6],[-46087,22726.1],[-46085,22731.5],[-46080,22737.9],[-46082.1,22742.6]],'p'],
        [1.03,[[-43740,21679],[-43738.6,21686.1],[-43737.9,21693.9],[-43734.4,21700.6],
               crossing[-1]['a'][:2]],'p'],
        [1.04,[[-35617.4,20727.3],[-35615.6,20729.6],[-35613.1,20730.1]],'p']])
    for row in [[(-225.3,46.4),(-225,30.3),(-217.3,30.3)],
                [(-211.1,30.3),(-203,30.46),(-203,47.55),(-225.2,47.55)],
                [(-272,44.5),(-272,30.1),(-266.8,30.1)],
                [(-259.8,30.1),(-253.5,30.1),(-253.5,44.5)]]:
        site['fences'].append(['metal',grid(*row),.81,'#d8dbd4'])
    # A row of poplars behind the shelter, clumps of birch on the west side.
    for x,z,h,k in [(46,33,10,4),(51,33.5,11,4),(58,34.1,10,4),(84,36,12,4),
                    (97,36,11,4),(101,36.8,12,4),(111,40.4,10,4),(129,37,12,4),
                    (145,38.8,12,4),(-101,25,12,2),(-94,29.4,15,2),(-87,35,10,2),
                    (-227,37.8,10,2),(-228.5,43.2,9,2),(-283,49.8,8,1)]:
        site['trees'].append([*at(x,z).round(2).tolist(),h,k,int(abs(x))%6])

    # Uralneft: intersected by two existing paths. Keep the platform remnant
    # and disused formation outside the road and church polygons.
    old=line(1106736437)
    edge=np.array([old.coords[0],old.coords[-1]])
    normal=corners(edge)
    site['clear'].append(points(np.vstack([edge-normal*2.9,(edge+normal*2.85)[::-1]])))
    site['plots'].append(['grass',points(np.vstack([edge-normal*.55,(edge+normal*2.8)[::-1]]))])
    for s,q,h in [(14,6,4),(21,-8,3),(30,7,5.1),(48,-9,3.8),(60,6.4,4.4),
                  (65,7.1,5.2),(73,-7.4,3.3),(80,-6.3,4.1)]:
        pos=np.array(old.interpolate(s).coords[0])+q*normal[0]
        site['trees'].append([*pos.round(2).tolist(),h,0,int(s)%6])
    for s,q,h in [(8,-4.7,1.3),(9,-3.91,.94),(15,2.91,1.8),(18,3.15,1.3),(22,1.79,.92),
                  (28,-4.2,1.65),(34,-2.69,.9),(41.5,.64,1.52),(43,.48,.85),(53,-3.97,1.84),
                  (55,-4.16,1.15),(59,-.23,.89),(68,2.77,1.74),(70,3.28,2.13),
                  (76,-2.11,.83),(81,-.36,.91),(85,-4.09,2.14),(87,3.61,1.68),(105,-4.21,1.38)]:
        pos=np.array(old.interpolate(s).coords[0])+q*normal[0]
        site['trees'].append([*pos.round(2).tolist(),h,6,int(s)%6])

    # Routes use the very same stair landings and gaps as the rendered deck.
    bridge=line(293748697)
    walks=dict(
        railKomarBridge=points([line(293748693).coords[0],*bridge.coords,line(293748687).coords[0]]),
        railKomarField=points([line(293748684).coords[0],*list(bridge.coords)[2:],
                               line(293748687).coords[0]]),
        railKomarIsland=points([line(293748693).coords[0],*list(bridge.coords)[:2],
                         line(293748689).coords[0],at(-40,-1.98),at(-186,-1.98),at(-264,-1.98)]),
        railKomarSide=grid((5,38),(2.9,31.4),(4.3,24.7),(5.5,18.1),(5.5,14.36),(10,14.36),
                           (80,14.33),(166,14.4),(208.6,14.5),(212,19.8)),
        railKamenka=points([axis(1106483949,s,-3.05) for s in [2547,2530,2490,2450,2440]]),
        railKamenkaAccess=points([*site['paths'][-2][1],crossing[-1]['b'][:2],axis(1106483949,2485.31,-3.02)]),
        railUralneft=points([*list(line(1442013339).coords)[::-1]]))
    for c in crossing:
        if c['way']==687820823:
            walks['railEastCrossing']=points([c['a'][:2],c['b'][:2]])
    return site,walks


def kalino_link(kalino,border):
    """Continue from the exact last vertex of the original Kalino survey."""
    ns,_,ways,_=unpack_osm(WEST/'data'/'link.osm')
    def line(k):
        return LineString([ns[i] for i in ways[k]])
    k=1107002602
    x,y,z=next(t['track']['profile'][-3:] for t in kalino['tracks'] if t['track']['way']==str(k))
    approach=line(k)
    start=approach.project(Point(x,z))
    approach=LineString([(x,z),*list(substring(approach,start,approach.length).coords)[1:]])
    bridge=line(1107004949)
    beyond=line(1105470892)
    beyond=substring(beyond,0,beyond.intersection(border).length+850.)
    g=approach.length+bridge.length
    height=PchipInterpolator([0,189,445,644,approach.length,g,g+199,g+407,g+726,g+1030,g+1220],
                             [y,33.61,35.56,37.74,38.92,38.92,40.68,43.41,47.75,50.77,51.01])
    result=[]
    base=0
    for way,axis in [(k,approach),(1107004949,bridge),(1105470892,beyond)]:
        s,a=stationing(axis,8.5)
        spec=dict(way=str(way),electric=True,main=True,bridge=None,poleSide=1,
                  profile=flat(np.c_[a[:,0],height(s+base),a[:,1]]))
        if way==k:
            spec['continuation']=True
        if way==1107004949:
            spec.update(bridge='river',piers=[0,round(bridge.length,3)])
        result.append(dict(points=flat(axis.coords),track=spec))
        base+=axis.length
    return result


def south_survey(kalino):
    ns,nt,ways,styles=unpack_osm(WEST/'data'/'sw.osm')
    def line(k):
        return LineString([ns[i] for i in ways[k]])
    border = Polygon(read(SOUTH/'border.json'))
    # Keep millimetre-rounded coordinates just inside the two oblique edges.
    scope = border.buffer(-.02).difference(box(*LIMITS))
    axes,traces={},[]
    for k,t in styles.items():
        kind=t.get('railway')
        if kind not in ('rail','abandoned','disused'):
            continue
        l=line(k).intersection(scope)
        if l.is_empty:
            continue
        if k==1565748309:
            # The old terrain insert extended 121.799 m past the playable edge.
            l=l.intersection(box(-49510,6499.799,-9510,10000))
        if kind=='rail':
            # The two ends remain visible in the distance. Continue along
            # the actual centre lines beyond the edge of the walking area.
            if k in (1106483949,1106755452):
                l=substring(line(k),0,l.length+850.)
            if k==293748808:
                # The departure track is still clear through the level crossing
                # and signal. Behind it the former spur vanishes into the trees.
                cut=l.project(Point(ns[10127260172]))+18.
                traces.append(dict(way=k,kind='disused',points=points(substring(l,cut,l.length).coords)))
                l=substring(l,0,cut)
            axes[k]=l
        else:
            category='narrow' if t.get('gauge')=='750' else kind
            for g in [l] if l.geom_type=='LineString' else l.geoms:
                if g.length>1.:
                    traces.append(dict(way=k,kind=category,points=points(g.coords)))
    heights=southern_profiles(axes)
    tracks=[]
    for k,l in axes.items():
        _,a=stationing(l,8.5)
        y=heights(k,a)
        t=styles[k]
        spec=dict(way=str(k),electric=t.get('electrified')=='contact_line',
                  main=t.get('usage')=='main',bridge=None,poleSide=1,
                  profile=flat(np.c_[a[:,0],y,a[:,1]]))
        tracks.append(dict(points=flat(l.coords),track=spec))
    platforms=southern_platforms(line,axes)
    crossing=crossings(axes,line,[],ns,SOUTH_ROADS)
    # Timber connection between the trace from the meadow and the platform.
    a=axes[1106483949]
    u=direction(a,2485.31)
    pt=np.asarray(a.interpolate(2485.31).coords[0])
    path=LineString([pt+6.*np.array([-u[1],u[0]]),platforms[-1]['notch']])
    plank=crossings({1106483949:a},line,[(1106486048,1.05,path)],ns,{})[0]
    plank['arrival']=KAMENKA+.298
    crossing.append(plank)
    for c in crossing:
        if c['way']==687820823:
            c['lights']=True
    equipment=fittings(axes,platforms,ns,nt,ways,styles,line,SOUTH_ROADS)
    bridge=[points(line(k).coords) for k in (293748697,293748693,293748687,293748689,293748684)]
    at,local=komar_frame(line)
    pipe=line(1106759248)
    mouth=pipe.intersection(axes[1106755452])
    top=float(heights(1106755452,[mouth.coords[0]])[0])
    south=dict(platforms=platforms,crossings=crossing,bridge=bridge,station=KOMAR,
               origin=points([at(0,0)])[0],along=(at(1,0)-at(0,0)).round(7).tolist(),
               pipe=dict(way=1106759248,p=points(pipe.coords),level=round(top,3)),
               oldPlatform=dict(way=1106736437,p=points(line(1106736437).coords)),**equipment)
    tracks.extend(kalino_link(kalino,border))
    kalino['south']=south
    kalino['tracks'].extend(tracks)
    kalino['traces'].extend(traces)
    return tracks,traces,south,southern_land(axes,line,ns,platforms,crossing)


def generate():
    WORK.mkdir(parents=True,exist_ok=True)
    tracks,traces,platform,lamps,axes,ns,nt,ways,styles,line=plan()
    extra=footways(platform,line)
    crossing=crossings(axes,line,extra,ns)
    equipment=fittings(axes,platform,ns,nt,ways,styles,line)
    data=dict(tracks=tracks,platforms=platform,lamps=lamps,traces=traces,
              crossings=crossing,**equipment)
    additions,former,south,(land,walks)=south_survey(data)
    shape=xyplan(additions,former,south['platforms'],[])
    save(WORK/'plan.json',shape)
    save(WORK/'walk.json',walks)
    save(SRC/'west_rail_plan.json',land)
    save(FILE,data)
    print('crossings',len(crossing),'fittings',{k:len(v) for k,v in equipment.items()})
    print('south:',len(additions),'axes',
          round(sum(LineString(np.asarray(t['points']).reshape(-1,2)).length for t in additions),1),'m;',
          sum(len(v['points'])for v in shape['tracks']),'grade samples')
    print({k:len(south[k]) for k in ('crossings','signals','motors','buffers')})
    print('platforms',[[p['way'],round(LineString(p['front']).length),Polygon(p['front']+p['rear'][::-1]).is_valid] for p in south['platforms']])
    print('traces', len(former),'max slope', max(abs((b[2]-a[2])/math.dist(a[:2],b[:2]))
          for t in shape['tracks'] for a,b in zip(t['points'],t['points'][1:])))

if __name__=='__main__':
    generate()
