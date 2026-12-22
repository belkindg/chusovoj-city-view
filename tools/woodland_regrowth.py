"""Place short trees in gaps left by the overstory sampler.

One record per occupied six-metre square, only where a dense canopy is
short enough to leave visible holes between the full-size tree instances.
Run after woodland_stands.py when the survey or main tree cells change.
"""
import base64
import io
import json
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

src=Path(__file__).resolve().parents[1]/'src'
def read(key):
    return json.loads((src/f'woodland_{key}.json').read_text('utf-8'))
def produce():
    field=read('index')
    with Image.open(io.BytesIO(base64.b64decode(field['map'].split(',')[1]))) as im:
        R,G,B=np.array(im).transpose(2,0,1)
    zdim,xdim=R.shape
    x0,z0=field['x'],field['z']
    land=read('land')
    assert field['step']==land['step']==6 and land['size']==[xdim,zdim]
    active=np.unpackbits(np.frombuffer(base64.b64decode(land['replace']),'u1'),bitorder='little')[:R.size].reshape(R.shape)>0
    del land
    c=R&31
    m=(R>>5)&3
    ht=2*(G>>4)
    density=G&15
    exclude=~active|np.isin(c,[0,14,15,16,17,19,20,21,24,26,27,28,29,30])
    edge=cv2.dilate(exclude.astype('u1'),np.ones((3,3),'u1'))>0
    valid=np.isin(c,[1,2,3,4,6])&(R<128)&(density>=7)&(ht>=4)&(ht<=12)&~edge
    # Reject positions near existing trunks. A 1.5 m distance field retains
    # seedling groups but prevents a sapling punching through an existing tree.
    ix=4*xdim;iz=4*zdim
    gap=np.ones((iz,ix),'u1')
    for x,z,s in read('cells'):
        tree=np.frombuffer(base64.b64decode(s[1:]),'<i2').reshape(-1,3)
        use=tree[(tree[:,2]&255)>=23]
        col=np.floor((x-x0+3+.01*use[:,0])/1.5).astype('i4')
        row=np.floor((z-z0+3+.01*use[:,1])/1.5).astype('i4')
        msk=(col>=0)&(col<ix)&(row>=0)&(row<iz)
        gap[row[msk],col[msk]]=0
    # All four quarters of the cell share the same canopy target.
    z,x=np.nonzero(valid)
    linear=np.interp(ht[z,x],[4,6,8,10,12],[1,.965,.764,.416,.136])
    chance=linear*((density[z,x].astype('f')-6)*.172+.312)
    rng=np.random.default_rng(580812)
    flags=np.zeros(x.shape,'u1')
    for q in range(4):
        a=x*4+2*(q&1);b=z*4+2*(q>>1)
        clear=gap[b,a]&gap[b,a+1]&gap[b+1,a]&gap[b+1,a+1]
        flags|=((rng.random(len(a),dtype='f')<chance)&(clear!=0)).astype('u1')<<q
    chosen=flags>0
    x=x[chosen].astype('i4');z=z[chosen].astype('i4');flags=flags[chosen]
    assert valid[z,x].all() and not exclude[z,x].any()
    # 32x32 cells per tile. Two bytes for column, row, four sub-cell
    # flags and leaf group. The last byte is local height, decimetres.
    tile=(z//32)*256+x//32
    order=np.argsort(tile,kind='stable')
    count=np.array([int(v).bit_count() for v in range(16)])
    records=(x&31)|((z&31)<<5)|(flags.astype('i4')<<10)|(m[z,x].astype('i4')<<14)
    packed=np.empty((len(order),3),'u1')
    packed[:,0]=records[order]&255
    packed[:,1]=records[order]>>8
    packed[:,2]=ht[z[order],x[order]]*10
    limits=np.flatnonzero(np.r_[True,np.diff(tile[order])!=0,True])
    result=[]
    for a,b in zip(limits,limits[1:]):
        k=tile[order[a]]
        result.append([int(k%256)*32,int(k//256)*32,base64.b64encode(packed[a:b]).decode()])
    dest=src/'woodland_regrowth.json'
    dest.write_text(json.dumps(result,separators=(',',':')),'utf-8')
    print('dense short canopy',len(result),'tiles',len(order),'cells',count[flags].sum(),'stems',dest.stat().st_size,'bytes')
    for a,b in [(839,2119),(336,2457),(4158,2281),(4537,2049)]:
        w=((x-a)**2+(z-b)**2)<=16**2
        print((a,b),w.sum(),'cells',count[flags[w]].sum(),'stems')
if __name__=='__main__':produce()
