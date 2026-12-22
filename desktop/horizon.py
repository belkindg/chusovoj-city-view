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
tiles=np.concatenate([w,e],axis=1)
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
ys=sample(xs[None,:],zs[:,None])-datum
with open(out/'horizon.raw','wb') as f:
    f.write(struct.pack('<II',len(xs),len(zs)))
    for a in (xs,zs,ys):f.write(np.asarray(a,dtype='<f4').tobytes())
    # Colour the visible ring with the downsampled ESA cover used on the web.
    col=np.zeros((len(zs),len(xs),3),'u1')
    edges=json.loads((root/'src'/'woodland_rim.json').read_text('utf-8'))['edges']
    for e in edges:
        i,j=e['i'],e['j'];w,h=len(e['x']),len(e['z'])
        assert abs(xs[i]-e['x'][0])<.1 and abs(zs[j]-e['z'][0])<.1
        col[j:j+h,i:i+w]=np.frombuffer(base64.b64decode(e['c']),'u1').reshape(h,w,3)
    f.write(col.tobytes())
    for coords in edges[2]['road']:
        assert len(coords)%9==0
        f.write(struct.pack('<I',len(coords)//3))
        f.write(np.asarray(coords,'<f4').tobytes())
print('Horizon, metres',*map(int,(xs[0],xs[-1],zs[0],zs[-1])),'elevation',round(ys.min()),round(ys.max()),'datum',datum,'water',water)

