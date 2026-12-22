"""Contiguous stands in the terrain model, not administrative forest parcels.

Run from the repository root after replacing woodland_index.json. All
statistics use the original grid. Simplification affects the display only.
"""
from pathlib import Path
from PIL import Image
import json,io,base64
import cv2
import numpy as np

src=Path(__file__).resolve().parents[1]/'src'

def generate():
    raw=json.loads((src/'woodland_index.json').read_text('utf8'))
    with Image.open(io.BytesIO(base64.b64decode(raw['map'].split(',',1)[1]))) as im:
        r,g,b=np.array(im).transpose(2,0,1)
    area=raw['step']**2/10000
    xy=np.isin(r&31,[1,2,3,4,5,6,22,24,25,26]).astype('u1')
    # Gaps including rights-of-way, clearings and water separate the components.
    # Two corners touching at a point do not join them.
    count,groups,stats,centres=cv2.connectedComponentsWithStats(xy,connectivity=4)
    ids=sorted((k for k in range(1,count) if stats[k,4]*area>=25),key=lambda k:(-stats[k,4],k))
    assert 0<len(ids)<256
    lut=np.zeros((count,),'u1')
    lut[ids]=np.arange(1,len(ids)+1)
    ix=lut[groups]
    items=[]
    for k in ids:
        x,z,w,h,n=map(int,stats[k])
        box=np.s_[z:z+h,x:x+w]
        mask=ix[box]==lut[k]
        assert mask.sum()==n
        # Always choose a reference point inside the canopy even for a ring
        # around a large clearing. Nearest mature core to the geometric centre.
        clear=cv2.distanceTransform(np.pad(mask.astype('u1'),1),cv2.DIST_L2,5)[1:-1,1:-1]
        cx,cz=centres[k]
        v,u=np.nonzero(clear>=min(10,clear.max()))
        best=np.argmin((x+u-cx)**2+(z+v-cz)**2)
        anchor=[x+int(u[best]),z+int(v[best])]
        assert ix[anchor[1],anchor[0]]==lut[k]
        outlines=[]
        contours,hierarchy=cv2.findContours(mask.astype('u1'),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_SIMPLE)
        for i,p in enumerate(contours):
            if hierarchy[0,i,3]>=0 and abs(cv2.contourArea(p))<24:continue
            v=cv2.approxPolyDP(p,.76,True).reshape(-1,2)
            if len(v)>=3:outlines.append((v+[x,z]).ravel().tolist())
        R,G,B=r[box][mask],g[box][mask],b[box][mask]
        mix=np.bincount((R>>5)&3,minlength=4)
        items.append(dict(id=int(lut[k]),box=[x,z,w,h],center=anchor,ha=round(n*area,2),
            closure=round(float(np.mean(G&15))*10),median=int(np.median(G>>4)*2),
            dense=round(float(np.mean((G&15)>=8))*100),
            mix=[round(100*int(t)/n,2)for t in mix],
            plant=round(float(np.sum(R>=128))*area,2),
            history=np.bincount(B&31,minlength=26)[1:26].tolist(),rings=outlines))
    f=io.BytesIO()
    Image.fromarray(ix).save(f,format='PNG',compress_level=8)
    dest=src/'woodland_stands.json'
    dest.write_text(json.dumps(dict(map='data:image/png;base64,'+base64.b64encode(f.getvalue()).decode(),
        stands=items),ensure_ascii=False,separators=(',',':')),'utf8')
    print(len(ids),'stands >= 25 ha, %.2f of %.2f wooded ha, %.2f%%'%(
        np.count_nonzero(ix)*area,xy.sum()*area,100*np.count_nonzero(ix)/xy.sum()),dest.stat().st_size,'bytes')
if __name__=='__main__':generate()
