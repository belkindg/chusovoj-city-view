"""Resolve narrow village verges inside the 6 m tree-clearance raster."""
import base64, struct
import cv2
import numpy as np
import shapely as sh

def verges(plan,roads,rail,water,origin,shape):
    # Two samples per metre. Each small bitmap lives in a 16 m square.
    # Only work near mapped homes. Screen out their approaches, yards and
    # the shoulders actually surfaced in gravel or asphalt.
    forms=[]
    def add(p,margin=0,closed=True):
        a=np.asarray(p).reshape(-1,2)
        if len(a)<(3 if closed else 2):return
        forms.append((a,margin,closed))
    for _,width,kind,p,*_ in roads['roads']+plan['roads']:
        if kind!='p':add(p,width/2+8.5,False)
    m=len(forms)
    for _,width,kind,p,*_ in roads['roads']+plan['roads']:
        add(p,width/2+dict(a=1.03,h=2.7,c=.85,g=.7,d=.55,p=.36)[kind],False)
    for p in rail['tracks']:add(p['points'],5.4,False)
    for width,p,*_ in plan['paths']:add(p,width/2+.45,False)
    for p in roads['clear']+plan['solids']:add(p,.4)
    for item in plan['buildings']:add(item['p'],1.2)
    for kind,p,*_ in plan['plots']:
        if kind not in ('grass','park'):add(p,.23)
    if water is not None:
        for g in sh.get_parts(water.wet):
            if g.geom_type=='Polygon':add(g.exterior.coords,.7)

    # Query once per 128 m square. Clip before splatting so long rivers or
    # multi-kilometre roads cannot overflow the local raster coordinates.
    blocks=set()
    for r in plan['buildings']:
        x,z=np.mean(r['p'],axis=0)
        for j in range(int((z-60)//128),int((z+60)//128)+1):
            for i in range(int((x-60)//128),int((x+60)//128)+1):blocks.add((i,j))
    bounds=np.asarray([(*p.min(axis=0)-d,*p.max(axis=0)+d) for p,d,_ in forms])
    tree=sh.STRtree(sh.box(*bounds.T))
    data={}
    low=np.zeros(shape,'u1')
    for i,j in blocks:
        xy=np.array([i,j])*128
        ids=np.sort(tree.query(sh.box(*xy,*(xy+128))))
        if not len(ids) or ids[0]>=m:continue
        tile=np.zeros((256,256),'u1')
        for k in ids:
            p,d,closed=forms[k]
            q=np.rint((p-xy-.25)*32).astype('i4')
            if closed:cv2.fillPoly(tile,[q],0,shift=4)
            if d:cv2.polylines(tile,[q],closed,int(k<m),max(1,round(4*d)),shift=4)
        if not tile.any(): continue
        # Mark the six-metre clearance cells with grass outside the actual
        # carriageway so the graded road can paint only its narrow shoulder.
        v,u=np.nonzero(tile)
        a=np.rint((xy[0]+u*.5+.25-origin[0])/6).astype(int)
        b=np.rint((xy[1]+v*.5+.25-origin[1])/6).astype(int)
        valid=(a>=0)&(a<low.shape[1])&(b>=0)&(b<low.shape[0])
        low[b[valid],a[valid]]=1
        for y,row in enumerate(tile.reshape(8,32,8,32).transpose(0,2,1,3)):
            for x,cell in enumerate(row):
                if cell.any():
                    key=(j*8+y)*8192+i*8+x
                    data[key]=np.packbits(cell,bitorder='little').tobytes()
    binary=b''.join(struct.pack('<i',k)+data[k]for k in sorted(data))
    return low.astype(bool),{'count':len(data),'tiles':base64.b64encode(binary).decode('ascii')}
