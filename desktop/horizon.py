"""Extend only the view, using the same Copernicus tiles, projection and datum as tools/prepare.py."""
from pathlib import Path
import numpy as np,struct,json,base64
from PIL import Image
root=Path(__file__).resolve().parents[1]
cache=root/'.build';out=cache/'dec19-desktop'
def read_tile(p):
    with Image.open(cache/p) as t:
        return np.array(t),t.tag_v2[33550][:2],t.tag_v2[33922][3:5]
w,step,origin=read_tile('relief.tif')
e,step2,origin2=read_tile('relief-E058.tif')
assert step==step2 and np.allclose([origin[0]+w.shape[1]*step[0],origin[1]],origin2)
west,ws,wo=read_tile('relief-E056.tif')
assert ws==step and np.allclose([wo[0]+west.shape[1]*ws[0],wo[1]],origin)
# The playable edge at Komarikhinskaya is less than 8 km from 58 N.
# Continue south across that parallel for the full flight horizon.
lower=[]
for longitude in (56,57,58):
    data,delta,corner=read_tile(f'relief-N57-E{longitude:03d}.tif')
    assert delta==step and np.allclose(corner,[longitude,58]) and data.shape==w.shape
    lower.append(data)
tiles=np.block([[west,w,e],lower])
del west,w,e,lower,data
origin=wo
def sample(x,z):
    u=(57.808+x/58666-origin[0])/step[0]-.5
    v=(origin[1]-58.29225+z/111387)/step[1]-.5
    i,j=np.floor(u).astype(int),np.floor(v).astype(int)
    assert i.min()>=0 and j.min()>=0 and i.max()<tiles.shape[1]-1 and j.max()<tiles.shape[0]-1
    a,b=u-i,v-j
    return ((1-b)*((1-a)*tiles[j,i]+a*tiles[j,i+1])+b*((1-a)*tiles[j+1,i]+a*tiles[j+1,i+1]))
water=round(float(sample((57.801169-57.808)*58666,(58.29225-58.28226)*111387)),1)
datum=round(water)
# An 18 m boundary, then 54 m intervals. The terrain file is aligned to the
# original limits so it can be connected without an artificial cliff.
with open(out/'raster.raw','rb') as f:
    n,nx,nz,x0,z0,spacing,scale=struct.unpack('<IIIffff',f.read(28))
assert scale==1 and spacing==18
xs=np.r_[np.arange(-1310,0,3,dtype=np.int32),np.arange(0,nx-1,3),nx-1,np.arange(nx+2,nx+1180,3)]*spacing+x0
zs=np.r_[np.arange(-1210,0,3,dtype=np.int32),np.arange(0,nz-1,3),nz-1,np.arange(nz+2,nz+1350,3)]*spacing+z0
assert zs[-1]-z0-(nz-1)*spacing>20000
ys=sample(xs[None,:],zs[:,None])-datum
with open(out/'horizon.raw','wb') as f:
    f.write(struct.pack('<II',len(xs),len(zs)))
    for a in (xs,zs):f.write(np.asarray(a,dtype='<f4').tobytes())
    # Colour the visible ring with the downsampled ESA cover used on the web.
    col=np.zeros((len(zs),len(xs),3),'u1')
    edges=json.loads((root/'src'/'woodland_rim.json').read_text('utf-8'))['edges']
    # The old west rim is now entirely inside the new survey. The other
    # sheets have slightly different offsets at their short end intervals.
    from scipy.ndimage import map_coordinates
    western=json.loads((root/'src'/'west_rim.json').read_text('utf-8'))['edges']
    for e in [edges[1],edges[2],*western]:
        ax,az=np.asarray(e['x']),np.asarray(e['z'])
        ix=np.flatnonzero((xs>=ax[0]-.01)&(xs<=ax[-1]+.01))
        iz=np.flatnonzero((zs>=az[0]-.01)&(zs<=az[-1]+.01))
        if not len(ix) or not len(iz): continue
        coords=np.meshgrid(np.interp(zs[iz],az,np.arange(len(az))),
                           np.interp(xs[ix],ax,np.arange(len(ax))),indexing='ij')
        rgb=np.frombuffer(base64.b64decode(e['c']),'u1').reshape(len(az),len(ax),3)
        for k in range(3):col[:,:,k][np.ix_(iz,ix)]=map_coordinates(rgb[:,:,k],coords,order=1)
        yy=np.frombuffer(base64.b64decode(e['h']),'<i2').reshape(len(az),len(ax))
        height=map_coordinates(yy.astype('f4')*.1,coords,order=1)
        ys[np.ix_(iz,ix)]=height
    f.write(np.asarray(ys,dtype='<f4').tobytes())
    f.write(col.tobytes())
    for coords in edges[2]['road']:
        assert len(coords)%9==0
        f.write(struct.pack('<I',len(coords)//3))
        f.write(np.asarray(coords,'<f4').tobytes())
print('Horizon, metres',*map(int,(xs[0],xs[-1],zs[0],zs[-1])),'elevation',round(ys.min()),round(ys.max()),'datum',datum,'water',water)

