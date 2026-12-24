"""Western survey and calibrated terrain shared by the web and Windows builds.

Run after the western OSM, DEM and cover preparation, before tools/build.mjs.
The generated assets are committed with the map. The measurement workbench
(.build/dec24-west) and the pre-expansion raster are only needed to resurvey.
All positions are metres in the Chusovoy grid, z positive towards the south.
"""
from pathlib import Path
import argparse, base64, collections, gzip, io, json, struct, sys, time
import numpy as np
import scipy.ndimage as nd
import shapely as sh
import cv2
from PIL import Image
from west_grass import verges
from west_roads import WestRoads
from west_rail import WestRail

R = Path(__file__).resolve().parents[1]
S, M = R/'src', R/'.build'
W = M/'dec24-west'
X0, Z0, CW, CH, J = -54466.65, -11140.10075, 2617, 1993, 2491
X1 = X0+18*J
# Old cells replanned from their original measurements. The 6-cell edges also
# coincide with the old insert boundaries. Keep the Kryazh terrain untouched.
OVERLAP = [(0,372,120,546), (0,90,6,132), (0,546,6,594), (0,756,6,816)]
OUTLINE = [[-49510, -11070], [19390, -11070], [19390, 6378], [-13100, 6378], [-15400, 10500], [-16600, 11700], [-20000, 11950], [-21600, 11250], [-22800, 10800], [-25150, 11550], [-25150, 14500], [-26000, 16950], [-27550, 18100], [-30900, 18900], [-32200, 20450], [-34550, 22300], [-36300, 24140], [-41600, 24420], [-45500, 23810], [-47800, 22050], [-50200, 20300], [-52800, 17100], [-54100, 13900], [-54100, 4100], [-52350, 1250], [-50100, -1800], [-49510, -2450]]
SCOPES = ['kalino','museum','villages1','villages2','villages3',
          'gorodki','uspen','nikif','zagor','komar','sela','plyos','kulik','rail','southroads','vereino',
          'sites','utility','burial','maydan','oldgardens','camp','tracts']
N = 6
def load(path):
    return json.loads(path.read_text('utf-8-sig'))
def save(path, val):
    path.with_suffix('.tmp').write_text(json.dumps(val,separators=(',',':'),ensure_ascii=False),'utf8')
    path.with_suffix('.tmp').replace(path)
def arr(a):
    return np.asarray(a).reshape(-1,2)
def smooth(t):
    a=np.clip(t,0,1)
    return a*a*(3-2*a)
def rings(g):
    if g.is_empty: return
    if g.geom_type=='Polygon':
        yield np.asarray(g.exterior.coords), [np.asarray(r.coords) for r in g.interiors]
    else:
        for p in getattr(g,'geoms',[]):yield from rings(p)
def elapsed(msg):
    print(f'{time.perf_counter()-t0:5.1f}s',msg,flush=True)
def rle_points(shape, fn):
    """Encode a 6 m observation block, excluding the transient work arrays."""
    f=io.BytesIO()
    Image.fromarray(fn()).save(f,'PNG',compress_level=8)
    return {'x':X0,'z':Z0,'step':6,'width':shape[1],'height':shape[0],
            'map':'data:image/png;base64,'+base64.b64encode(f.getvalue()).decode('ascii')}
def plans(complete=True):
    out=collections.defaultdict(list)
    for group in SCOPES:
        p=S/f'west_{group}_plan.json'
        if not p.exists() and not complete:continue
        # Eastern inserts have their own terrain grid. Don't project their
        # buildings onto the last column of the western height sampler.
        if group in ('camp','maydan'):continue
        for key,v in load(p).items():
            if not isinstance(v,list):continue
            if group in ('utility','tracts') or (group=='sites' and key in ('paths','trees')):
                if key not in ('trees','lamps','clear','solids','roads','fences','wickets','plots','paths','buildings','grades'):continue
                def west(q):
                    if key in ('trees','lamps'):return q[0]<X1
                    pts=(q.get('p') if isinstance(q,dict) else
                         q[3] if key=='roads' else q if key in ('clear','solids') else q[1])
                    return bool(pts) and pts[0][0]<X1
                v=[q for q in v if west(q)]
            out[key].extend(v)
    out['grades'].extend(load(S/'west_roads.json').get('grades',[]))
    return out

def build_dem():
    from prepare import relief_sampler
    x,z=X0+18*np.arange(CW),Z0+18*np.arange(CH)
    file=M/'relief-E056.tif'
    if not file.exists():file=W/'data/relief-E056.tif'
    dem=relief_sampler([file,M/'relief.tif'])
    h=np.concatenate([(dem(x[None,:],v[:,None])-118).astype('f4') for v in np.array_split(z,16)])
    np.savez(W/'terrain/base.npz',x=x,z=z,h=h)
    # The old DEM has been cut at rivers, crossings and yards. Keep those cuts.
    path=W/'before/Чусовой — данные/raster.raw'
    with path.open('rb') as file:
        n,nx,nz,ox,oz,step,scale=struct.unpack('<IIIffff',file.read(28))
        assert nx==1620 and nz==981 and abs(ox-X1)<.01 and abs(oz-Z0)<.01
        file.seek(44)
        old=np.fromfile(file,'<f4',nx*nz).reshape(nz,nx)
        rgb=np.fromfile(file,'u1',nx*nz*3).reshape(nz,nx,3)
    med=nd.median_filter(h,3,mode='nearest')
    sm=nd.gaussian_filter(h,.76,mode='nearest')
    p=np.where(np.abs(med-h)>3,.22,.55)
    h=(p*h+(1-p)*(sm*.72+med*.28)).astype('f4')
    h[:nz,J-6:J+1]+=np.linspace(0,1,7)[None,:]**1.5*(old[:,:1]-sm[:nz,J:J+1]).clip(-2,2)
    h[:nz,J:]=old[:,:CW-J]
    np.savez(W/'terrain/surface.npz',x=x,z=z,h=h)
    return old,rgb

def scene_inputs(draft):
    try:
        from west_water import WestWater
        water=WestWater()
    except (ImportError,FileNotFoundError):
        if not draft:raise
        water=None
    rail=WestRail()
    road=WestRoads(water=water)
    road.rail=rail
    if not draft:road.save_profiles()
    return water,rail,road

class Cover:
    """One source of cover, clearance, local planting and terrain pigments."""
    def __init__(self, plan, water, power, draft):
        self.shape=(3*CH-2,3*J)
        path=W/'review/south/cover/cover.npz'
        if not path.is_file() and draft:
            shape=self.shape
            data={k:np.full(shape,v,'u1') for k,v in zip(
                ('code','dens','height','leaf','loss','plant','strip','active'),(3,66,98,130,0,0,0,0))}
        else:data=np.load(path)
        h,w=self.shape
        def part(k):
            a=data[k][:h,:w].copy()
            assert a.shape==self.shape,(k,a.shape,self.shape)
            return a
        code=part('code')
        density=part('dens')
        canopy=part('height')
        mix=part('leaf')//64
        loss=part('loss')|(part('strip')>0).astype('u1')*32
        if 'active' in data: loss|=(part('active')>0).astype('u1')*64
        planting=(part('plant')>0).astype('u1')*128
        self.rgb=np.empty((h,w,3),'u1')
        self.rgb[:,:,0]=code|mix*32|planting
        self.rgb[:,:,1]=np.minimum(10,(density+5)//10)+16*np.minimum(15,((canopy.astype('u2')+6)//12).astype('u1'))
        self.rgb[:,:,2]=loss
        # Sub-cell placement jitter is at most 2 m on each axis. Expand hard
        # exclusions accordingly. Preserve hedge gaps, meadows and recent fellings.
        mask=np.zeros((h,w+(CW-J)*3),'u1')
        def ij(p):
            return np.rint((np.asarray(p)-[X0,Z0])*(16/6)).astype('i4')
        def polygon(p,val,edge=0):
            a=ij(p)
            cv2.fillPoly(mask,[a],int(val),shift=4)
            if edge:cv2.polylines(mask,[a],True,int(val),edge,shift=4)
        def line(p,v,w):
            if len(p)<2:return
            cv2.polylines(mask,[ij(p)],False,int(v),max(1,int(round((w+4)/6))),shift=4)
        # Separate grazed or regrowing margins from the working surface.
        self.cuts=load(R/'tools/west_clearings.json')
        for code,p in plan['cover']:polygon(p,code)
        for _,_,p in self.cuts['pit']:polygon(p,16)
        for row in power['lines']:line(row['points'],14,2*row['half']-4)
        for pad in power['pads']:polygon(pad,29,2)
        for x,z,r in power['masts']:cv2.circle(mask,tuple(ij([x,z])),round((r+3)*16/6),29,-1,shift=4)
        for p in plan['clear']:polygon(p,9)
        for p in plan['solids']:polygon(p,29)
        for kind,p,*_ in plan['plots']:
            if kind in ('soil','garden','beds','sand','cemetery','parking','concrete','asphalt','gravel','yard','court'):
                polygon(p,{'garden':10,'beds':10,'soil':21,'sand':16,'cemetery':9}.get(kind,29))
        for kind,p,*_ in plan['fences']:line(p,9,.3)
        for row in plan['buildings']:polygon(row['p'],29,2)
        for w0,p,*_ in plan['paths']:line(p,15,w0)
        for x,z,*_ in plan['trees']+plan['lamps']:
            cv2.circle(mask,tuple(ij([x,z])),15,9,-1,shift=4)
        roads,rail=load(S/'west_roads.json'),load(S/'west_rail.json')
        for pad in roads.get('clear',[]):polygon(pad,29)
        for track in rail['tracks']:line(arr(track['points']),19,7)
        for name,w0,k,p,*_ in roads['roads']+plan['roads']:
            line(p,15 if k in ('p','d') else 19,w0+2)
        if water is not None:
            for q,holes in rings(water.wet):
                polygon(q,20,1)
                for hole in holes:polygon(hole,0)
        self.border(mask[:2941,w:])
        mask=mask[:,:w]
        self.rgb[mask>0,0]=mask[mask>0]
        self.rgb[mask>0,1:]=0
        self.verge,self.strips=verges(plan,roads,rail,water,(X0,Z0),self.shape)
        self.codes=self.rgb[:,:,0]&31
        self.pigments()
        elapsed('cover '+str(self.shape)+' fixed '+str(np.count_nonzero(mask)))
    def border(self,mask):
        # Match vegetation on the former eastern half of the seam. Clear only
        # the local obstructions, not a rectangle of the previous forest.
        mask=mask.copy()
        mask[3*594:3*756,20:]=0
        # The old survey used the straight bank at Antybary, so its saplings
        # still grew in open water and on the exposed shingle. Cover only
        # that moving shoreline. Keep islands and the opposite bank intact.
        ant=load(S/'west_ant_plan.json')
        bank=np.asarray(ant['bank'])
        mask=np.pad(mask,((0,0),(0,max(0,int((bank[:,0].max()+50-X1)/6)-mask.shape[1]))))
        layer=np.zeros_like(mask)
        cv2.polylines(layer,[np.rint((bank-[X1,Z0])/6).astype('i4')],False,1,10)
        z,x=np.nonzero(layer)
        p=np.column_stack([X1+6*x,Z0+6*z])
        dist=np.full(len(x),np.inf)
        for a,v in zip(bank,np.diff(bank,axis=0)):
            proj=np.clip((p-a)@v/max(v@v,1e-8),0,1)
            d=np.linalg.norm(p-a-v*proj[:,None],axis=1)
            side=(p[:,0]-a[0])*v[1]-(p[:,1]-a[1])*v[0]
            dist=np.where(d<np.abs(dist),np.copysign(d,side),dist)
        u=(p[:,0]+6300)*.9+(p[:,1]+920)*np.sqrt(.19)
        depth=np.full(len(x),4.2)
        for a,b,w in ant['bars']:
            depth=np.maximum(depth,3.8+w*np.sin(np.pi*np.clip((u-a)/(b-a),0,1))**.55)
        use=(u>0)&(u<2380)&(dist>=-24)&(dist<depth)
        mask[z[use],x[use]]=np.where(dist[use]<0,20,16)
        runs=[]
        for j,row in enumerate(mask):
            a=np.r_[0,np.flatnonzero(row[1:]!=row[:-1])+1,row.size]
            for l,r in zip(a,a[1:]):
                if row[l]:runs.append([int(j*4858+l),int(r-l),int(row[l])])
        local=load(S/'local_ground.json')['young']
        young={}
        for i,j,b in load(S/'woodland_regrowth.json'):
            if i>=mask.shape[1]:continue
            k=f'{i},{j}'
            raw=base64.b64decode(local.get(k,b))
            take=bytearray()
            for offset in range(0,len(raw),3):
                v=raw[offset]+(raw[offset+1]<<8)
                x=i+(v&31);z=j+((v>>5)&31)
                if x>=mask.shape[1] or z>=mask.shape[0] or not mask[z,x]:
                    take+=raw[offset:offset+3]
            if len(take)<len(raw):
                young[k]=base64.b64encode(take).decode('ascii')
        self.borderEdits={'runs':runs,'young':young}
    def pigments(self):
        # Calibrated to the neighbouring ESA/CHM sheets on the old west edge.
        table=np.asarray([
            [123,141,77],[74,100,62],[85,111,65],[98,122,68],[107,130,70],
            [127,145,76],[112,134,71],[153,142,93],[153,165,87],[155,166,89],
            [154,165,81],[178,162,100],[137,159,84],[115,140,76],[148,158,88],
            [158,152,111],[186,169,138],[140,136,115],[133,148,82],[139,134,111],
            # The water face is a separate mesh. A six-metre cover sample
            # straddling its outline must still show a dry, sandy bank.
            [164,157,116],[165,142,112],[97,124,67],[122,144,86],[88,114,62],
            [105,128,68],[110,138,73],[144,158,83],[147,140,119],[153,153,107],[117,140,104]],'f4')
        # Averaging at a base vertex preserves the green of narrow fields as
        # well as the dark band of trees on the water's edge.
        codes=self.codes
        c=table.astype('u1')[codes]
        c[self.verge&np.isin(codes,[15,19,29])]=[119,149,75]
        d=self.rgb[:,:,1]&15
        v=((8-d.astype('i2'))*3*np.isin(codes,[1,2,3,4,5,6,22,24,25,26])).astype('i2')
        for i in range(3):c[:,:,i]=(c[:,:,i]+v).astype('u1')
        noise=np.random.default_rng(9017).integers(-5,6,c.shape[:2],dtype='i2')
        for i in range(3):c[:,:,i]=(c[:,:,i]+noise).astype('u1')
        from west_sites import tint
        tint(c,codes,X0,Z0,6)
        self.colors=cv2.GaussianBlur(c,(3,3),.61)
        self.low=cv2.GaussianBlur(c,(5,5),1.14)[::3,::3]
    def save(self):
        save(S/'west_border.json',self.borderEdits)
        save(S/'west_verges.json',self.strips)
        save(S/'west_survey.json',rle_points(self.shape,lambda:self.rgb))
    def at(self,x,z):
        a=((x-X0)/6).astype('f4');b=((z-Z0)/6).astype('f4')
        return cv2.remap(self.colors,a,b,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)

# Fine inserts are drawn from a common field, including the cut and fill
# immediately across the former western boundary. Streets and railways use
# the same profiles for the surface, walking and approach geometry.
class District:
    def __init__(self,plan,models,draft):
        self.plan=plan
        self.water,self.rail,self.road=models
        self.old,self.ink=build_dem()
        self.h=np.load(W/'terrain/surface.npz')['h']
        self.cubic=nd.spline_filter(self.h,order=3,output='f4',mode='nearest')
        self.power=load(W/'power/cut.json')
        self.survey=Cover(plan,self.water,self.power,draft)
        self.draft=draft
        self.select()
        self.pads()
    def select(self):
        # Uniform strips of the same pitch share one packet. These boundaries
        # break exactly at the old grid even where the west column count is not divisible by 6.
        rates=np.zeros(((CH-1)//N,(CW-1)//N),'u1')
        for model in (self.water,self.rail,self.road):
            if model is None:continue
            for (i,j),rate in model.tiles(X0,Z0,CW,CH,N).items():
                if i>=0 and j>=0 and j<rates.shape[0] and i<rates.shape[1]:
                    rates[j,i]=max(rates[j,i],rate)
        def mark(points,d,rate):
            p=arr(points)
            i,j=np.maximum(0,np.floor((np.min(p,axis=0)-[X0,Z0]-d)/108).astype(int))
            k,l=np.maximum(0,np.ceil((np.max(p,axis=0)-[X0,Z0]+d)/108).astype(int))
            rates[j:l,i:k]=np.maximum(rates[j:l,i:k],rate)
        for code,p in self.plan['cover']:mark(p,8,3)
        for _,_,p in self.survey.cuts['pit']:mark(p,10,9)
        # One-metre cells on narrow terraces where the corner of a house
        # and the lower lane would otherwise share a pair of ground vertices.
        tight={'293888432','kulikch4712z2815','kulikpe3920z1816','nikif-n-144','nikif-n-887','kulikch4238z2532','kulikch4121z2553',
               'a2brs183x76','682250396','vg1717v711','vg1731v707','sela.kf021','sela.kf022',
               'plyos-de-293757-124709','ve-r20s','ve-r20a','nikif-n-988','682250395'}
        for b in self.plan['buildings']:mark(b['p'],8,18 if str(b.get('id')) in tight else 9)
        for b in self.plan['grades']:mark(b['p'],6,9)
        for p in self.power['pads']:mark(p,10,9)
        for w,p,*_ in self.plan['paths']:mark(p,3,6)
        for x,z,r in self.power['masts']:mark([[x,z]],10,6)
        rate=rates.repeat(N,0).repeat(N,1)
        east=rate[:,J:];active=np.zeros_like(east,bool)
        for l,t,r,b in OVERLAP:active[t:b,l:r]=True
        # Eastern edge includes previously graded shores and roads. Retain
        # local sampling even when a legacy road has no new OSM way.
        east[~active]=0
        east[active]=np.maximum(6,east[active])
        # Preserve the old knots at the shared edge, including cuttings.
        self.seams=[]
        path=W/'before/Чусовой — данные/raster.raw'
        with path.open('rb') as f:
            count=struct.unpack('<I',f.read(4))[0]
            for index in range(count):
                nx,nz,x,z,step,unit,l,t,r,b=struct.unpack('<2I4f4i',f.read(40))
                n=nx*nz
                if index and l<=120 and ((l==0 and not active[t,0]) or (l==120 and t<=546 and b>=372)
                    or (r<=120 and (t in (132,546,594,816) or b in (90,372,756)))
                    or (l==6 and (active[t,5] or active[b-1,5]))):
                    height=np.fromfile(f,'<f4',n).reshape(nz,nx)
                    f.seek((n*3+3)&~3,1)
                    self.seams.append((l+J,t,r+J,b,height))
                    if l==0 and not active[t,0]:
                        rate[t:b,J-1]=(nx-1)//(r-l)
                else:f.seek(n*4+((n*3+3)&~3),1)
        self.rates=rate
        self.index=active
        # Partition by the actual limits as well as the natural 108 m cells.
        # Group adjacent squares to bound the number of both Python and JS calls.
        xs=np.flatnonzero(np.any(np.diff(rate,axis=1)!=0,axis=0))+1
        zs=np.flatnonzero(np.any(np.diff(rate,axis=0)!=0,axis=1))+1
        xs=np.unique(np.r_[0: CW-1 : N*4,xs,J,J+6,J+120,CW-1])
        zs=np.unique(np.r_[0: CH-1 : N*4,zs,CH-1])
        a=rate[np.ix_(zs[:-1],xs[:-1])].copy()
        regions=[]
        for j in range(a.shape[0]):
            for i in np.flatnonzero(a[j]):
                n=int(a[j,i])
                if not n:continue
                k=i+1
                while k<a.shape[1] and xs[k+1]-xs[i]<=24 and xs[k]!=J and a[j,k]==n:k+=1
                l=j+1
                while l<a.shape[0] and zs[l+1]-zs[j]<=24 and np.all(a[l,i:k]==n):l+=1
                a[j:l,i:k]=0
                regions.append((int(xs[i]),int(zs[j]),int(xs[k]),int(zs[l]),n))
        self.regions=regions
        elapsed(f'{len(regions)} insets, {sum((r-l)*(b-t)*n*n for l,t,r,b,n in regions):,} subcells')
    def sample(self,x,z):
        return nd.map_coordinates(self.cubic,[(z-Z0)/18,(x-X0)/18],order=3,mode='nearest',prefilter=False)
    def pads(self):
        # Use one gently graded surface for compounds. Individual buildings
        # keep a horizontal base, with the earth returning to grade outside it.
        items=[]
        for g in self.plan['grades']:
            items.append((g['p'],float(g['fade']),g))
        for p in self.power['pads']:
            items.append((p,9,{}))
        sites=[]
        for b in self.plan['buildings']:
            if b.get('grade',True) is False:continue
            if b.get('id') in ('293888431','293888434'):continue
            if b.get('custom') and b.get('village')=='Кучино' and b.get('name','').startswith('Музей'):continue
            sites.append((b['p'],4.2 if b['kind'] in ('shed','greenhouse','garage','bath') else 6.8,{'id':str(b.get('id',''))}))
        self.groups=[]
        self.steep=set()
        for group in (items,sites):
            if not group:continue
            shapes=[];planes=[];margins=[];boxes=[];site_ids=[]
            for p,r,q in group:
                shape=sh.Polygon(p)
                if not shape.is_valid:shape=shape.buffer(0)
                if shape.is_empty:continue
                site_ids.append(q.get('id'))
                x,z=q.get('min',np.mean(arr(p),axis=0))
                shapes.append(shape)
                planes.append([x,z,q.get('y',np.nan),q.get('dx',0.),q.get('dz',0.)])
                margins.append(r)
                boxes.append(sh.box(*(np.asarray(shape.bounds)+np.array([-1,-1,1,1])*(r+2))))
            if not planes:continue
            # Evaluate the centre against the shaped bank, including roads and
            # previously defined compounds. Batch by geographic region.
            planes=np.asarray(planes,dtype='f8')
            x,z=planes[:,:2].T
            xx=x[:,None];zz=z[:,None]
            h=self.sample(xx,zz);colors=np.zeros((*h.shape,3),'u1')
            if self.water:self.water.apply(xx,zz,h,colors,2)
            self.road.apply(xx,zz,h,colors,2)
            self.rail.apply(xx,zz,h,colors,2)
            for pre,_,pg,rs in self.groups:
                for i,polygon in enumerate(pre):
                    d=sh.distance(polygon,sh.points(x,z))
                    ax,az,y,dx,dz=pg[i]
                    weight=smooth(1-d/rs[i])
                    h[:,0]+=weight*(y+(x-ax)*dx+(z-az)*dz-h[:,0])
            bad=~np.isfinite(planes[:,2])
            planes[bad,2]=h[bad,0]
            if group is sites:
                border=[sh.get_coordinates(sh.segmentize(p.exterior,2.4))[:-1] for p in shapes]
                ix=np.repeat(np.arange(len(border)),[len(p)for p in border])
                a,b=np.vstack(border).T
                front=np.zeros((len(ix),1,2),'f8')
                self.road.apply(a[:,None],b[:,None],np.zeros_like(a[:,None]),None,2,frontage=front)
                target,w=front[:,0].T
                count=np.bincount(ix,w*w,minlength=len(border))
                levels=np.bincount(ix,target*w*w,minlength=len(border))/np.maximum(1.e-6,count)
                # Match a shared front where space for a slope is limited.
                # The rear side eases back into the natural hillside.
                contact=np.minimum(1.,count/2.6)
                planes[:,2]+=contact*.89*(levels-planes[:,2])
                # Adjacent houses and their outbuildings share a terrace.
                # Fit those heights together, with more weight at a road.
                # Leave open the slope between separate plots.
                from scipy.sparse import coo_matrix,diags
                from scipy.sparse.linalg import spsolve
                bounds=np.asarray(shapes,dtype=object)
                a,b=sh.STRtree(bounds).query(bounds,predicate='dwithin',distance=4.6)
                use=a<b
                i,j=a[use],b[use]
                if len(i):
                    dist=sh.distance(bounds[i],bounds[j])
                    # The side of a shed in a narrow side yard must meet
                    # the house's grade, especially above a riverbank.
                    force=13.*smooth((4.6-dist)/3.65)**2
                    link=coo_matrix((np.r_[force,force],(np.r_[i,j],np.r_[j,i])),
                                    shape=(len(shapes),len(shapes))).tocsr()
                    weights=1.+6.*contact
                    diag=weights+link.sum(axis=1).A1
                    planes[:,2]=spsolve(diags(diag)-link,weights*planes[:,2])
                # Narrow paired yards in Gorodki and Vereino adjoin two
                # different street grades. Keep their own doorstep levels.
                # The long nursery wing shares its play yard and drive grade.
                targets={'vg1717v711':5.10,'vg1731v707':4.80,'ve-r20s':85.62,'ve-r20a':85.46,
                         '682250396':21.25,
                         # The dairy wing meets a raised access road at its SE door.
                         'nikif-n-988':53.83,'nikif-n-991':53.24,'nikif-n-989':52.72}
                for k,key in enumerate(site_ids):
                    if key in targets:planes[k,2]=targets[key]
                    if key in ('kulikch4238z2532','plyos-de-293757-124709','a2brs183x76'):
                        self.steep.add(k)
            self.groups.append((shapes,sh.STRtree(boxes),planes,margins))
    def flatten(self,x,z,h,step,wet):
        # Simultaneous blending avoids a last-building-wins ditch in the alley.
        u,v=x[0,0],z[0,0]
        box=sh.box(u,v,x[-1,-1],z[-1,-1])
        yards=np.zeros_like(h)
        for shapes,tree,planes,margins in self.groups:
            ids=tree.query(box)
            if len(ids)==0:continue
            sums=np.zeros_like(h);weights=np.zeros_like(h);peak=np.zeros_like(h)
            for k in ids:
                shape=shapes[k];r=margins[k]
                l,t,b,d=shape.bounds
                i,j=np.maximum(0,np.floor([(l-u-r-2)/step,(t-v-r-2)/step]).astype(int))
                ii,jj=np.ceil([(b-u+r+2)/step,(d-v+r+2)/step]).astype(int)+1
                s=np.s_[j:jj,i:ii]
                if not x[s].size:continue
                dist=sh.distance(shape,sh.points(x[s],z[s]))
                amount=smooth(1-np.maximum(dist-1.1,0)/r)
                a,b,y,dx,dz=planes[k]
                if shapes is self.groups[-1][0]:
                    yards[s]=np.maximum(yards[s],smooth((3.2-dist)/2.33))
                p=amount**4
                # Protect short foundations from a higher adjacent terrace.
                if shapes is self.groups[-1][0] and k in self.steep:
                    p*=1.+4.*smooth((2.45-dist)/1.70)
                weights[s]+=p
                sums[s]+=p*(y+dx*(x[s]-a)+dz*(z[s]-b))
                peak[s]=np.maximum(peak[s],amount)
            take=(weights>1.e-8)&~np.isfinite(wet)
            h[take]+=peak[take]*(sums[take]/weights[take]-h[take])
        return yards
    def layer(self,x,z,h,c,step):
        # Low sand banks between the two flooded cuts. The crest heights
        # are estimates. Keep the waterline and graded approaches in charge.
        if x[0,0]<-13490 and x[-1,-1]>-13920 and z[0,0]<1300 and z[-1,-1]>955:
            for rise,color,p in self.survey.cuts['pit']:
                shape=sh.Polygon(p)
                l,t,r,b=shape.bounds
                i,j=np.maximum(0,np.floor([(l-x[0,0]-5)/step,(t-z[0,0]-5)/step]).astype(int))
                ii,jj=np.ceil([(r-x[0,0]+5)/step,(b-z[0,0]+5)/step]).astype(int)+1
                if ii<=i or jj<=j:continue
                cut=np.s_[j:jj,i:ii]
                if not x[cut].size:continue
                w=smooth(1-sh.distance(shape,sh.points(x[cut],z[cut]))/4.7)
                h[cut]+=rise*w
                c[cut]=(c[cut]+w[...,None]*(np.asarray(color)-c[cut])*.92).astype('u1')
        from west_sites import ripples, swath
        ripples(x,z,h,c,step)
        if x[0,0]<-39200 and x[-1,-1]>-40600 and z[0,0]<10400 and z[-1,-1]>8900:swath(x,z,c)
        wet=self.water.apply(x,z,h,c,step) if self.water else np.full_like(h,np.nan)
        yards=self.flatten(x,z,h,step,wet)
        self.rail.apply(x,z,h,c,step,plots=yards)
        self.road.apply(x,z,h,c,step,plots=yards)
        assert np.isfinite(h).all()
    def base(self):
        xx,zz=np.meshgrid(X0+18*np.arange(CW),Z0+18*np.arange(CH))
        h=self.h.copy()
        c=np.empty((CH,CW,3),'u1')
        c[:,:J]=self.survey.low
        c[:981,J:]=self.ink[:,:CW-J]
        c[981:,J:]=self.ink[-1,:CW-J]
        self.layer(xx,zz,h,c,18)
        # Duplicate only the edited rectangles, not the entire urban terrain.
        active=np.zeros(self.index.shape,'u1')
        for l,t,r,b in OVERLAP:active[t:b,l:r]=1
        joined=np.pad(active,((0,1),(1,0)),constant_values=1)
        inner=(joined[:981]&np.roll(joined[:981],1,axis=0)&np.roll(joined[:981],-1,axis=1)&np.roll(np.roll(joined[:981],1,axis=0),-1,axis=1)).astype(bool)
        h[:981,J:][~inner]=self.old[:,:CW-J][~inner]
        c[:981,J:][~inner]=self.ink[:,:CW-J][~inner]
        self.height=np.rint(h*10).astype('<i2')
        self.colors=c
        elapsed(f'graded base {self.height.min()/10:.1f} to {self.height.max()/10:.1f} m')
    def fine(self):
        # A point on a coarse/fine join has just one elevation. Lock both
        # grids to common knots and interpolate the intermediate edge vertices.
        result=[]
        for index,(i,j,r,b,n) in enumerate(self.regions):
            step=18/n
            x,z=np.meshgrid(X0+i*18+np.arange((r-i)*n+1)*step,Z0+j*18+np.arange((b-j)*n+1)*step)
            h=self.sample(x,z)
            c=self.survey.at(x,z)
            if i>=J:
                a=((x-X1)/18).astype('f4');d=((z-Z0)/18).astype('f4')
                c=cv2.remap(self.ink,a,d,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
            self.layer(x,z,h,c,step)
            out=np.rint(h*100).astype('<i2')
            result.append([i,j,r,b,n,out,c])
            if index%750==749:elapsed(f'sampled {index+1}/{len(self.regions)}')
        self.patches=result
        self.stitch()
        elapsed(f'{len(result)} fine patches')
    def stitch(self):
        # Store references only to external edges. Internal cells already share
        # vertices. Average coincident fine knots at changes in sampling density.
        boundary=collections.defaultdict(list)
        node={}
        for l,t,r,b,h in self.seams:
            rate=(h.shape[1]-1)//(r-l)
            for i in range(l,r):
                for j,v in [(t,h[0]),(b,h[-1])]:
                    k=(i-l)*rate
                    boundary[i,j,0].append((np.rint(100*v[k:k+rate+1]).astype('i2'),True))
            for j in range(t,b):
                for i,v in [(l,h[:,0]),(r,h[:,-1])]:
                    k=(j-t)*rate
                    boundary[i,j,1].append((np.rint(100*v[k:k+rate+1]).astype('i2'),True))
        for l,t,r,b,n,h,c in self.patches:
            for i in range(l,r):
                k=(i-l)*n
                for j,v in [(t,h[0]),(b,h[-1])]:
                    boundary[i,j,0].append((v[k:k+n+1],False))
            for j in range(t,b):
                k=(j-t)*n
                for i,v in [(l,h[:,0]),(r,h[:,-1])]:
                    boundary[i,j,1].append((v[k:k+n+1],False))
        for (i,j,d),segments in boundary.items():
            if all(s[1] for s in segments):continue
            if len(segments)==1:
                a=10*int(self.height[j,i])
                b=10*int(self.height[j+d,i+1-d])
                knot=np.asarray([a,b])
                node[i,j]=a;node[i+1-d,j+d]=b
            else:
                count=int(np.gcd.reduce([len(v)-1 for v,_ in segments]))
                v,fixed=segments[0]
                if fixed:knot=v[::(len(v)-1)//count]
                else:
                    raw=[v[::(len(v)-1)//count] for v,_ in segments]
                    knot=np.rint(np.mean(raw,axis=0)).astype('i2')
            for v,fixed in segments:
                if not fixed:v[:]=np.rint(np.interp(np.linspace(0,1,len(v)),np.linspace(0,1,len(knot)),knot))
        for (i,j,d),segments in boundary.items():
            for v,fixed in segments:
                if fixed:continue
                if (i,j) in node:v[0]=node[i,j]
                end=(i+1-d,j+d)
                if end in node:v[-1]=node[end]
    def encode(self,dest):
        grids=[[0,0,CW-1,CH-1,1,self.height,self.colors],*self.patches]
        # Strip-wise finite differences compress smoothly graded land. Separate
        # planes keep the RGB channels and signed height residuals contiguous.
        raw=io.BytesIO();items=[]
        for l,t,r,b,n,h,c in grids:
            items.append([l,t,r,b,n])
            delta=h.copy();delta[:,1:]-=h[:,:-1]
            raw.write(delta.view('u1').reshape(-1,2).T.tobytes())
            raw.write(np.moveaxis(c,2,0).tobytes())
        blob=gzip.compress(raw.getvalue(),compresslevel=5,mtime=0)
        save(dest,dict(min=[X0,Z0],join=J,overlap=OVERLAP,bounds=[-54100,-11070,19390,24420],
                       outline=np.asarray(OUTLINE).ravel().tolist(),grids=items,
                       body=base64.b64encode(blob).decode('ascii')))
        elapsed(f'{dest.name} {len(blob)/2**20:.2f} MiB packed, {raw.tell()/2**20:.2f} MiB raw')
class Field:
    def __init__(self,f=None):
        if f is None:
            files=[W/'terrain/west_terrain.json',W.parent.parent/'src/west_terrain.json']
            f=max([file for file in files if file.exists()],key=lambda a:a.stat().st_mtime)
        self.file=f
        d=json.loads(f.read_bytes());self.x,self.z=d['min']
        raw=gzip.decompress(base64.b64decode(d['body']))
        self.steps=[];offset=0
        for k,(i,j,r,b,n) in enumerate(d['grids']):
            w,h=(r-i)*n+1,(b-j)*n+1
            p=offset+w*h
            lo=np.frombuffer(raw,'u1',w*h,offset).astype('u2')
            hi=np.frombuffer(raw,'u1',w*h,p).astype('u2')
            a=((lo+(hi<<8)).view('i2').reshape(h,w)).cumsum(axis=1,dtype='i2').astype('f4')*(.01 if k else .1)
            if not k:self.map=np.zeros((b,r),'u2')
            self.map[j:b,i:r]=k
            self.steps.append((i,j,n,a))
            offset+=5*w*h
    def at(self,x,z):
        x,z=np.broadcast_arrays(x,z);sh=x.shape
        u=(x.ravel()-self.x)/18;v=(z.ravel()-self.z)/18
        nz,nx=self.map.shape
        slots=self.map[np.clip(v.astype(int),0,nz-1),np.clip(u.astype(int),0,nx-1)]
        out=np.full(len(u),np.nan)
        for k in np.unique(slots):
            l,t,n,a=self.steps[k];sel=slots==k
            s=np.clip((u[sel]-l)*n,0,a.shape[1]-1.000001);d=np.clip((v[sel]-t)*n,0,a.shape[0]-1.000001)
            i=s.astype(int);j=d.astype(int);s-=i;d-=j
            out[sel]=np.where(s+d<=1,a[j,i]*(1-s-d)+a[j,i+1]*s+a[j+1,i]*d,
                            a[j+1,i+1]*(s+d-1)+a[j+1,i]*(1-s)+a[j,i+1]*(1-d))
        return out.reshape(sh) if sh else float(out[0])

def main():
    global t0
    t0=time.perf_counter()
    ap=argparse.ArgumentParser()
    ap.add_argument('--draft',action='store_true',help='use available districts and the provisional forest mask')
    ap.add_argument('--dem',action='store_true',help='prepare the preliminary 18 m field for road and rail profiles')
    args=ap.parse_args()
    if args.dem:build_dem();return
    plan=plans(not args.draft)
    model=District(plan,scene_inputs(args.draft),args.draft)
    model.base()
    model.fine()
    if not args.draft:model.survey.save()
    model.encode((W/'terrain' if args.draft else S)/'west_terrain.json')
if __name__=='__main__':main()
