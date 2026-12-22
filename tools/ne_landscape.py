"""Extend the existing 18 m grid to the east without resampling the city or moving the inset patches."""
from pathlib import Path
import base64,json,sys,math
import numpy as np
from scipy.ndimage import median_filter
from shapely.geometry import Polygon, box
from prepare import meters, relief_sampler, LON, LAT, LON_M, LAT_M, CACHE, ROOT

OUT=CACHE/'dec21-settlements'
OUT.mkdir(exist_ok=True)
STEP=18
# 7.45 km of new terrain. Keep 1.25 km beyond the last walkable ground.
EAST_COLUMNS=414
def array(arr):return base64.b64encode(arr.tobytes()).decode('ascii')
def unpack(text,t):return np.frombuffer(base64.b64decode(text),dtype=t)
def getbase():
 data=json.loads((CACHE/'city.json').read_text('utf8'))
 t=data['terrain']
 assert t['step']==STEP
 x0,z0=t['min'];w,h=t['size']
 assert (w,h)==(1206,981),'expected original city grid'
 elev=relief_sampler([CACHE/'relief.tif',CACHE/'relief-E058.tif'])
 datum=round(round(float(elev(*meters(57.801169,58.28226))),1))
 assert datum==118
 nx=w+EAST_COLUMNS
 x=x0+STEP*np.arange(w-2,nx+1);z=z0+STEP*np.arange(h)
 a=elev(x[None,:],z[:,None])-datum
 clean=a+0.68*np.clip(median_filter(a,size=3,mode='nearest')-a,-12,10)
 original=unpack(t['height'],'<i2').reshape(h,w)
 # Blend the first rows past earthworks only. Never change an established height.
 raw=clean[:,2:-1].copy()
 delta=original[:,-1]*.1-clean[:,1]
 raw[:,:7]+=delta[:,None]*np.array([.93,.78,.59,.4,.22,.095,.023])
 heights=np.hstack((original,np.rint(raw*10).astype('<i2')))
 info={'min':[x0,z0],'size':[nx,h],'oldWidth':w,'step':STEP,'datum':datum}
 (OUT/'grid.json').write_text(json.dumps(info),'utf8')
 np.save(OUT/'ground.npy',(heights*.1).astype('<f4'))
 print('terrain',info,'max',x[-2],z[-1], 'east levels',raw.min(),raw.max())
 return data,heights,info
# The ESA 2021 WorldCover raster is used only as land-cover evidence, not as a background image.
# © ESA WorldCover project 2021, contains modified Copernicus Sentinel data (2021).
# https://esa-worldcover.org/en/data-access   CC BY 4.0
def cover(x,z):
    from tifffile import TiffFile
    f=OUT/'cover.tif'
    if not f.is_file():
        from urllib.request import urlretrieve
        url='https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_N57E057_Map.tif'
        urlretrieve(url,f)
    with TiffFile(f)as tf:
        t=tf.pages[0];w=t.tilewidth
        dx,dy=t.tags[33550].value[:2];a,b=t.tags[33922].value[3:5]
        xs=((x/LON_M+LON-a)/dx).astype(int);ys=((b-LAT+z/LAT_M)/dy).astype(int)
        cols=(t.shape[1]+w-1)//w
        first_i,last_i=xs[0]//w,xs[-1]//w
        first_j,last_j=ys[0]//w,ys[-1]//w
        buf=np.zeros(((last_j-first_j+1)*w,(last_i-first_i+1)*w),np.uint8)
        for j in range(first_j,last_j+1):
            for i in range(first_i,last_i+1):
                k=j*cols+i;tf.filehandle.seek(t.dataoffsets[k])
                pixels=t.decode(tf.filehandle.read(t.databytecounts[k]),k)[0].reshape(w,w)
                buf[(j-first_j)*w:(j-first_j+1)*w,(i-first_i)*w:(i-first_i+1)*w]=pixels
        return buf[np.ix_(ys-first_j*w,xs-first_i*w)]

def ponds():
    import xml.etree.ElementTree as et
    osm=OUT/'rail'/'extra.osm'
    root=et.parse(osm).getroot()
    nodes={n.get('id'):meters(float(n.get('lon')),float(n.get('lat'))) for n in root.iter('node')}
    for way in root.iter('way'):
        tags={t.get('k'):t.get('v') for t in way.iter('tag')}
        # The pond on the edge of Polovinka has its own sculpted banks and stream.
        if way.get('id')=='738934635' or tags.get('natural')!='water':continue
        polygon=Polygon([nodes[n.get('ref')] for n in way.iter('nd')])
        if polygon.is_valid and polygon.area>80 and polygon.bounds[0]>12064 and polygon.bounds[2]<18300:
            yield way.get('id'),polygon

def extension(data,heights,info):
    from shapely import contains_xy
    from scipy.ndimage import gaussian_filter
    nx,nz=info['size'];w=info['oldWidth']
    x0,z0=info['min']
    # A continuation of existing access. No isolated rectangles of invisible land.
    outline=Polygon(np.reshape(data['walkOutline'],(-1,2))).buffer(0)
    additional=Polygon([(9640,-9510),(15500,-9510),(16840,-9640),(17860,-9664),(17860,-2080),
                        (16330,-1530),(11900,-1530),(10340,-2870),(9640,-4800)])
    mask=outline.union(additional)
    assert mask.geom_type=='Polygon' and mask.is_valid
    # Collinear vertices are anchors for the Takman and southern neighbourhood extensions.
    boundary=Polygon(mask.exterior)
    assert boundary.covers(outline.representative_point())
    # Recolour the old unpopulated corner southeast of the original woodland.
    # Retain the old villages, river banks and all hand-painted ground in town.
    i0=math.floor((8420-x0)/STEP)
    xs=x0+STEP*np.arange(i0,nx);zs=z0+STEP*np.arange(nz)
    classes=cover(xs,zs)
    rng=np.random.default_rng(198706)
    rgb=np.zeros((nz,nx-i0,3),np.float32)+np.array([124,139,91])
    for code,tone in [(10,[87,111,71]),(20,[111,130,85]),(30,[148,158,103]),(40,[156,160,109]),
                      (50,[156,151,122]),(60,[150,143,124]),(80,[100,118,95]),(90,[107,131,89])]:
        rgb[classes==code]=tone
    for k in range(3):rgb[:,:,k]=gaussian_filter(rgb[:,:,k],.63)
    slope=np.hypot(*np.gradient(heights[:,i0:].astype('f4')))/(10*STEP)
    rgb+=(rng.normal(0,3.85,slope.shape)-np.minimum(9*slope,10))[:,:,None]
    prev=unpack(data['terrain']['color'],'u1').reshape(nz,w,3)
    n=w-i0
    u=np.clip((xs[:n]-8490)/510,0,1)[None,:]
    v=np.clip((zs+5060)/340,0,1)[:,None]
    edge=np.clip((xs[:n]-11700)/360,0,1)[None,:]
    weight=(np.maximum(u*v,edge)*np.clip((450-zs[:,None])/1180,0,1))[:,:,None]
    weight=weight**2*(3-2*weight)
    rgb[:,:n]=rgb[:,:n]*weight+prev[:,i0:]*(1-weight)
    for i in range(8):
        wt=(i+1)/9
        rgb[:,n+i]=rgb[:,n+i]*wt+rgb[:,n-1]*(1-wt)
    # Height assigned per lake; the small streams end in different catchments.
    waters=[]
    for key,poly in ponds():
        gx,gz=np.asarray(poly.exterior.coords).T
        sample=heights[np.rint((gz-z0)/STEP).astype(int),np.rint((gx-x0)/STEP).astype(int)]*.1
        level=round(float(np.quantile(sample,.26))-.25,2)
        pts=np.asarray(poly.exterior.coords)[:-1]
        waters.append([key,level,pts.round(2).tolist()])
    # Site masks stay separate from the individual tree records edited in the scene.
    # One jittered candidate per 10 m cell in nearby forests and a thinner belt in the distance.
    xa=np.arange(8970,19285,10);za=np.arange(-11010,-310,10)
    kind=cover(xa,za)
    gx,gz=np.meshgrid(xa,za)
    distance=np.maximum.reduce((9800-gx,gx-17500,-9680-gz,gz+1900,np.zeros_like(gx)))
    empty=(gx>12050)|(gz>-5020)
    # Former sparse background beyond the original walking radius is now roadside forest.
    fill=((gx>11220)|((gx>9950)&(gz>-6040)))&~empty
    empty|=fill&(rng.random(gx.shape)<np.clip((gx-10080)/2140,.42,.77))
    # Older woodland covers the north-west corner right up to its original edge.
    forest=(kind==10)&empty
    chance=np.clip(.91-distance*.00052,.27,.91)
    occupied=(forest&(rng.random(gx.shape)<chance))|((kind==20)&empty&(rng.random(gx.shape)<.28))
    # Sampled mask is bit-packed. Position, tree type, height and clearances are resolved at build.
    print('wood candidates',int(occupied.sum()),'ponds',len(waters),'walk boundary',boundary.bounds)
    return dict(grid=info,heights=array(heights[:,w:].astype('<i2')),colours=array(np.clip(rgb[:,n:],0,255).astype('u1')),
                border=dict(i=i0,data=array(np.clip(rgb[:,:n],0,255).astype('u1'))),
                water=waters,walk=np.round(np.asarray(boundary.exterior.coords),2).ravel().tolist(),
                bounds=list(boundary.bounds),forest=dict(left=int(xa[0]),top=int(za[0]),step=10,size=[len(xa),len(za)],
                bits=array(np.packbits(occupied,bitorder='little'))))
if __name__=='__main__':
    data,h,info=getbase()
    ext=extension(data,h,info)
    (ROOT/'src'/'ne_landscape.json').write_text(json.dumps(ext,separators=(',',':'),allow_nan=False)+'\n','ascii')

