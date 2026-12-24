"""Detailed terrain and tree cuts for recovered sites east of the western seam.

Use the same pre-expansion terrain and groves as west_surface.py. Replacing
a group never requires rebaking an already edited raster into a new one.
"""
from pathlib import Path
import base64, json, math, struct
import numpy as np
import cv2
import scipy.ndimage as nd
import shapely as sh
from shapely.strtree import STRtree

ROOT=Path(__file__).resolve().parents[1]
S=ROOT/'src'
WORK=ROOT/'.build/dec24-west/before'
def load(path):return json.loads(path.read_bytes())
def save(path,d):
    path.write_text(json.dumps(d,ensure_ascii=False,separators=(',',':'),allow_nan=False)+'\n','utf8')
def encoded(a):return base64.b64encode(a.tobytes()).decode('ascii')
def smooth(a):
    t=np.clip(a,0,1)
    return t*t*(3-2*t)
def bounds(g):return sh.box(*g.bounds)
def terrain():
    buf=(WORK/'Чусовой — данные/raster.raw').read_bytes()
    pos=4
    for i in range(struct.unpack_from('I',buf)[0]):
        w,h,ox,oz,s,unit,*cells=struct.unpack_from('<2I4f4i',buf,pos)
        pos+=40
        y=np.frombuffer(buf,'<f4',w*h,pos).reshape(h,w)
        yield cells,s,y
        pos+=4*w*h+((w*h*3+3)//4)*4
def interp(y,i,j):
    s=np.clip(i,0,y.shape[1]-1.0000001);t=np.clip(j,0,y.shape[0]-1.0000001)
    x=s.astype(int);z=t.astype(int);s-=x;t-=z
    return np.where(s+t<=1,y[z,x]*(1-s-t)+y[z,x+1]*s+y[z+1,x]*t,
           y[z+1,x+1]*(s+t-1)+y[z+1,x]*(1-s)+y[z,x+1]*(1-t))
def ground_edits(pads,lanes,cuts):
    # Woodland inspectors and the close-range saplings use the same six-metre
    # lattice in the desktop and browser versions. A terrain colour alone does
    # not prevent those independent young stems appearing inside a greenhouse.
    layer=load(S/'woodland_index.json')
    w,h=layer['width'],layer['height']
    mask=np.zeros((h,w),'u1')
    def pixel(p):
        return np.rint((np.asarray(p)-[layer['x'],layer['z']])*(16/layer['step'])).astype('i4')
    for p in cuts:
        cv2.fillPoly(mask,[pixel(p)],9,shift=4)
    for g,_,_ in pads:
        if g.geom_type!='Polygon':continue
        pts=pixel(g.exterior.coords)
        cv2.fillPoly(mask,[pts],29,shift=4)
    for lane,width in lanes:
        cv2.polylines(mask,[pixel(lane.coords)],False,15,max(1,round(width/layer['step'])),shift=4)
    runs=[]
    for j in np.flatnonzero(np.any(mask,axis=1)):
        row=mask[j]
        ends=np.r_[0,np.flatnonzero(np.diff(row))+1,w]
        for first,last in zip(ends,ends[1:]):
            if row[first]:runs.append([int(j*w+first),int(last-first),int(row[first])])
    prior=load(S/'local_ground.json')['young']
    prior.update(load(S/'west_border.json')['young'])
    young={};removed=0
    for i,j,payload in load(S/'woodland_regrowth.json'):
        if not mask[j:j+32,i:i+32].any():continue
        key=f'{i},{j}'
        rows=np.frombuffer(base64.b64decode(prior.get(key,payload)),'u1').reshape(-1,3)
        code=rows[:,0].astype(int)+256*rows[:,1].astype(int)
        take=mask[j+((code>>5)&31),i+(code&31)]==0
        if not take.all():
            removed+=len(rows)-int(take.sum())
            young[key]=encoded(rows[take])
    print('Eastern survey cells',int(np.count_nonzero(mask)),'understory groups omitted',removed)
    return dict(runs=runs,young=young)

def plant(cuts,extra,edits):
    b=(WORK/'Чусовой.html').read_bytes()
    start=b.index(b'id="city-data">')+len(b'id="city-data">')
    cells=json.loads(b[start:b.index(b'</script>',start)])['treeCells']
    del b
    shapes=[sh.Polygon(r).buffer(.13) for r in cuts if len(r)>2]
    index=STRtree(shapes);remove=[]
    for x,z,row in cells:
        affected=index.query(sh.box(x-100,z-100,x+100,z+100))
        if not len(affected):continue
        if row[0]in ':^':
            raw=np.frombuffer(base64.b64decode(row[1:]),'u1').reshape(-1,6)
            pairs=(raw[:,:2].astype('f')-84 if row[0]=='^' else raw.view('<i2')[:,:2]/100)+[x,z]
        else:pairs=np.array([p[:2]for p in json.loads(row)])
        if not pairs.size:continue
        mask=np.zeros(len(pairs),bool)
        for q in affected:mask|=sh.contains_xy(shapes[q],pairs[:,0],pairs[:,1])
        remove.extend(pairs[mask].round(2).tolist())
    save(S/'west_planting.json',dict(cut=remove,put=extra,**edits))
    print('Removed woodland trees on surveyed parcels',len(remove),'alley plantings',len(extra))

class Survey:
    def __init__(self,measures):
        tiles=terrain()
        self.ox,self.oz=-9628.65,-11140.10075
        _,_,self.base=next(tiles)
        self.tiles=list(tiles)
        self.pads=[];self.lanes=[];self.cuts=[];self.zones=[]
        self.paint=[]
        self.measures=measures
        self.mask=np.zeros((self.base.shape[0]-1,self.base.shape[1]-1),'u1')
    def area(self,shape,margin):
        a,b,c,d=shape.bounds
        i=max(0,math.floor((a-self.ox-margin)/18));j=max(0,math.floor((b-self.oz-margin)/18))
        r=min(self.mask.shape[1],math.ceil((c-self.ox+margin)/18))
        m=min(self.mask.shape[0],math.ceil((d-self.oz+margin)/18))
        assert 0<=i<r and 0<=j<m,shape.bounds
        self.mask[j:m,i:r]=1
    def pad(self,p,tag,heavy=False):
        poly=sh.Polygon(p).buffer(0)
        if not poly.area>1:return
        fade=21.0 if heavy else 4.8 if poly.area<55 else 7.5
        self.area(poly,fade+21)
        self.pads.append((poly,fade,tag))
    def lane(self,p,w):
        line=sh.LineString(p)
        self.area(line,32)
        self.lanes.append((line,w))
    def setup(self):
        m=self.measures
        self.cuts=m['cuts'][:]
        for label,ring in m['pads'].items():
            self.pad(ring,label,not label.startswith('home'))
        for key in ['houses','sheds','glass']:
            for i,ring in enumerate(m['gardens'][key]):self.pad(ring,'garden-'+key+str(i))
        for w,p in m['gardens']['roads']:self.lane(p,w)
        for region in ('camp','maydan','utility','tracts'):
            f=S/f'west_{region}_plan.json'
            if not f.is_file():raise FileNotFoundError(f)
            q=load(f)
            for b in q.get('buildings',[]):
                p=b['p']
                if p[0][0]<self.ox:continue
                if region=='utility':
                    # Some equipment and houses lie inside a surveyed pad.
                    poly=sh.Polygon(p)
                    if any(o.covers(poly.centroid)for o,r,t in self.pads):continue
                self.pad(p,b['id'])
            for name,w,kind,p,*_ in q.get('roads',[]):
                if p[0][0]>self.ox:self.lane(p,w)
            for p in q.get('clear',[]):
                if p[0][0]>self.ox:self.cuts.append(p)
        for w,p,kind in load(S/'west_sites_plan.json')['paths']:
            if p[0][0]<=self.ox:continue
            self.lane(p,w)
            edge=sh.LineString(p).buffer(w*.5+1.3)
            self.cuts.append(list(edge.exterior.coords))
        for p in self.cuts:
            shape=sh.Polygon(p).buffer(0)
            if shape.area>270:
                self.area(shape,20)
                self.paint.append(shape)
        # Combine overlapping boxes before the regular inset pass.
        while True:
            n,l,stats,_=cv2.connectedComponentsWithStats(self.mask,8)
            blocks=[]
            for i,j,w,h,_ in stats[1:]:
                blocks.append(tuple(map(int,[i,j,i+w,j+h])))
                self.mask[j:j+h,i:i+w]=1
            if len(blocks)==len(self.zones):break
            self.zones=blocks
        self.zones=blocks
    def heights(self,box):
        a,b,c,d=box
        old=[(cells,s,y) for cells,s,y in self.tiles if
             cells[2]>a and cells[0]<c and cells[3]>b and cells[1]<d]
        # Retain all observation points where old, finer banks meet this insert.
        n=9
        for cells,s,y in old:
            if not (a<=cells[0] and b<=cells[1] and c>=cells[2] and d>=cells[3]):
                rate=round(18/s)
                if rate in (4,6,12):n=12
                if rate in (8,):n=16
                if rate==18:n=18
        cell=18/n
        v,u=np.mgrid[0:(d-b)*n+1,0:(c-a)*n+1]
        xx=a+u/n;zz=b+v/n
        x=self.ox+xx*18;z=self.oz+zz*18
        raw=interp(self.base,xx,zz)
        for (l,t,r,m),s,y in old:
            inside=(xx>=l)&(zz>=t)&(xx<=r)&(zz<=m)
            raw[inside]=interp(y,(xx[inside]-l)*18/s,(zz[inside]-t)*18/s)
        h=raw.copy()
        mix=self.measures['ground']
        if x[-1,-1]>mix['ox'] and x[0,0]<1298 and z[-1,-1]>5095:
            i=(x-mix['ox'])/18;j=(z-mix['oz'])/18
            h+=interp(np.array(mix['w']),i,j)*(interp(np.array(mix['h']),i,j)-h)
        boxshape=sh.box(x[0,0],z[0,0],x[-1,-1],z[-1,-1])
        ink=np.zeros((*x.shape,4),'u1')
        def crop(g,r):
            l,t,right,bottom=g.bounds
            u=int((l-r-x[0,0])/cell);v=int((t-r-z[0,0])/cell)
            return np.s_[max(v,0):int((bottom+r-z[0,0])/cell)+2,max(u,0):int((right+r-x[0,0])/cell)+2]
        for g in self.paint:
            if not g.intersects(boxshape):continue
            cut=crop(g,4)
            pts=sh.points(x[cut],z[cut])
            alpha=.8*smooth(1-sh.distance(g,pts)/3.8)
            ink[cut]=np.maximum(ink[cut],np.asarray([145,154,88,0],dtype='u1'))
            ink[cut][...,3]=np.maximum(ink[cut][...,3],(alpha*255).astype('u1'))
        # Remove the canopy imprint while retaining the road junction heights.
        if x[0,0]<2170 and x[-1,-1]>1240 and z[-1,-1]>5450:
            w=smooth((x-1210)/55)*smooth((2180-x)/65)*smooth((z-5415)/60)*smooth((6150-z)/60)
            h+=w*(nd.gaussian_filter(h,21/cell)-h)
        corridor=np.zeros_like(h)
        for lane,width in self.lanes:
            if not lane.intersects(boxshape):continue
            count=max(2,math.ceil(lane.length/2)+1)
            dist=np.linspace(0,lane.length,count)
            points=sh.line_interpolate_point(lane,dist)
            elev=interp(h,(sh.get_x(points)-x[0,0])/cell,(sh.get_y(points)-z[0,0])/cell)
            elev+=smooth(np.minimum(dist,lane.length-dist)/10)*(nd.gaussian_filter1d(elev,3.8)-elev)
            cut=crop(lane,width+8)
            pts=sh.points(x[cut],z[cut])
            side=sh.distance(lane,pts);take=side<width*.5+6
            part=h[cut]
            k=smooth(1-np.maximum(side[take]-width*.5-.35,0)/5.4)
            corridor[cut]=np.maximum(corridor[cut],smooth(1-np.maximum(side-.15,0)/(width*.5+.85)))
            part[take]+=k*(np.interp(sh.line_locate_point(lane,pts[take]),dist,elev)-part[take])
            ink[cut][side<width*.5+1.4]=[167,148,109,224]
        # Join terraces on shared edges, with most of the weight under the
        # actual footprint. Keep the level through the outside wall.
        total=h*0;value=total.copy();peak=total.copy()
        pads=[(g,fade,tag) for g,fade,tag in self.pads if g.intersects(boxshape)]
        targets=[]
        for g,fade,tag in pads:
            cut=crop(g,fade+3)
            point=g.centroid
            y=float(interp(h,np.asarray((point.x-x[0,0])/cell),np.asarray((point.y-z[0,0])/cell)))
            targets.append(y)
        # Keep the adjacent outbuildings of a tight group on a shared terrace
        # when there isn't room between them to resolve a full grade change.
        close=STRtree([g for g,*_ in pads])
        parent=list(range(len(pads)))
        def root(i):
            while i!=parent[i]:i=parent[i]
            return i
        edges=[]
        for idx,(g,fade,tag) in enumerate(pads):
            if fade>10:continue
            for k in close.query(g,predicate='dwithin',distance=3.3):
                if k>idx and pads[k][1]<=10:
                    edges.append((g.distance(pads[k][0]),idx,int(k)))
        groups={i:[i] for i in range(len(pads))}
        for _,i,k in sorted(edges):
            left,right=root(i),root(k)
            if left==right:continue
            joint=groups[left]+groups[right]
            if len(joint)>6:continue
            # Do not turn rows of sheds on a hillside into a single bench.
            if len(joint)>2 and np.ptp([targets[t] for t in joint])>2.7:continue
            parent[right]=left
            groups[left]=joint
            del groups[right]
        for members in groups.values():
            if len(members)<2:continue
            mean=np.average([targets[i] for i in members],weights=[min(pads[i][0].area,110) for i in members])
            for i in members:targets[i]=float(mean)
        for (g,fade,tag),y in zip(pads,targets):
            cut=crop(g,fade+3)
            delta=sh.distance(g,sh.points(x[cut],z[cut]))
            amount=smooth(1-np.maximum(0,delta-1.54)/fade)
            strength=amount**4*(1+18*smooth((2.15-delta)/1.72))
            total[cut]+=strength;value[cut]+=y*strength
            peak[cut]=np.maximum(peak[cut],amount)
            ink[cut][delta<2.35]=[159,149,117,232]
        inside=total>1.e-12
        h[inside]+=(value[inside]/total[inside]-h[inside])*peak[inside]*(1-corridor[inside])
        rim=smooth(np.minimum.reduce([u,v,u.max()-u,v.max()-v])*cell/13.)
        h=raw+rim*(h-raw)
        ink[:,:,3]=(ink[:,:,3]*rim).astype('u1')
        assert np.isfinite(h).all() and np.max(abs(h))<327
        return [a,b,c,d,n,encoded(np.rint(100*h).astype('<i2')),encoded(ink)]
    def write(self):
        # The cemetery in Upper Kalino straddles the river survey. Its paths
        # follow the natural ground. Retain that bank on both sides of the seam,
        # applying the new vegetation mask but no rectangular lawn tint.
        seams=load(S/'west_terrain.json')['overlap']
        sections=[]
        for a,b,c,d in self.zones:
            if any(c>l and d>t and a<r and b<v for l,t,r,v in seams):
                window=sh.box(self.ox+a*18,self.oz+b*18,self.ox+c*18,self.oz+d*18)
                if any(g.intersects(window) for g,*_ in self.pads+self.lanes):
                    raise ValueError(('terrain conflict',a,b,c,d))
                continue
            sections.append(self.heights((a,b,c,d)))
        print('East',len(self.pads),'footings',len(self.lanes),'lanes',len(sections),'insets',
              sum((c-a)*(d-b)*n*n for a,b,c,d,n,*_ in sections),'cells')
        save(S/'west_insets.json',sections)
        plant(self.cuts,self.measures['planting'],ground_edits(self.pads,self.lanes,self.cuts))
if __name__=='__main__':
    survey=Survey(load(ROOT/'tools/west_inserts.json'))
    survey.setup()
    survey.write()
