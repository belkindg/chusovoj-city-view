"""Edge reaches of the Polovinka stream. The middle reach is part of ne_pol."""
from pathlib import Path
import sys, json, math, xml.etree.ElementTree as ET
import numpy as np
from scipy.ndimage import gaussian_filter1d
from shapely.geometry import LineString, Point
from shapely.ops import substring
ROOT=Path(__file__).resolve().parents[1]
E=ROOT/'.build/dec21-settlements'
sys.path.insert(0,str(E))
from levels import at
source=ET.parse(E/'rail/extra.osm')
xy={n.get('id'):((float(n.get('lon'))-57.808)*58666,(58.29225-float(n.get('lat')))*111387)for n in source.findall('node')}
route=LineString([xy[n.get('ref')]for n in source.find("way[@id='730204038']").findall('nd')])
p=json.loads((ROOT/'src/ne_pol_plan.json').read_text('utf8'))['reaches']
head=p[0][0]
tail=p[-1][-1]
# The last two bends turn back up a spur on the DEM. Taper the surface beyond
# the bottom of the mapped ravine, without cutting through the hillside.
upper=substring(route,0,route.project(Point(*head[:2])))
lower=substring(route,route.project(Point(*tail[:2])),route.project(Point(10310.6,-3361.5)))
crossings=[(11475.295,-5553.947,4.65,151.23,151.15,152.04),
           (10702.786,-4777.433,15.2,136.43,135.54,137.02)]
def channel(line,upper_part=False):
    c=gaussian_filter1d(np.asarray(line.coords),.38,axis=0,mode='nearest')
    if upper_part:
        c[0]=line.coords[0]
        c[-1]=head[:2]
    else:c[0]=tail[:2]
    # Keep road crossings and the original approach axes in place.
    plain=np.asarray(line.coords)
    for x,z,*_ in crossings:
        near=np.linalg.norm(plain-[x,z],axis=1)<67
        c[near]=plain[near]
    if not upper_part:
        # Straight barrel at the forest track, eased into the two bends.
        x,z,span,*_=crossings[0]
        near=np.linalg.norm(c-[x,z],axis=1)<15
        for i in np.where(near)[0]:
            t=(x-c[i,0])
            c[i,1]=z+t*.30
    line=LineString(c)
    stations=np.arange(0,line.length,3.7)
    controls=[(line.length,head[2])] if upper_part else [(0,tail[2])]
    pipes=[]
    if not upper_part:
        for x,z,span,ha,hb,top in crossings:
            d=line.project(Point(x,z))
            controls.extend([(d-span,ha),(d+span,hb)])
            pipes.append([d-span,d+span,top])
    stations=np.unique(np.r_[stations,[st for st,v in controls],line.length])
    coords=np.array([[u.x,u.y]for s in stations for u in [line.interpolate(s)]])
    coords=gaussian_filter1d(coords,.77,axis=0,mode='nearest')
    for i,(s,pt) in enumerate(zip(stations,coords)):
        if s<4 or line.length-s<4 or any(a-3<=s<=b+3 for a,b,_ in pipes):
            coords[i]=line.interpolate(s).coords[0]
    y=gaussian_filter1d([at(x,z)-.35 for x,z in coords],3.4)
    # No local uphill sections due to the DEM averaging tree crowns and banks.
    for s,h in controls:
        y+=(h-y[np.searchsorted(stations,s)])*np.clip(1-np.abs(stations-s)/38,0,1)**2
    controls.sort()
    for s,h in controls:
        i=int(np.searchsorted(stations,s))
        y[i]=h
        y[:i]=np.maximum(y[:i],h)
        y[i+1:]=np.minimum(y[i+1:],h)
    for a,b,top in pipes:
        i,j=np.searchsorted(stations,[a,b])
        coords[i:j+1]=coords[i]+(coords[j]-coords[i])*((stations[i:j+1]-a)/(b-a))[:,None]
        y[i:j+1]=np.interp(stations[i:j+1],[a,b],[y[i],y[j]])
    for i in range(1,len(y)):y[i]=min(y[i-1],y[i])
    # The last 500 m pass below a heavily wooded slope with coarse relief.
    # Smooth its longitudinal grade. The middle section's culverts stay fixed.
    if not upper_part:
        k=np.searchsorted(stations,pipes[-1][1]+60)
        for i in range(len(y)-2,k,-1):y[i]=min(y[i],y[i+1]+.088*(stations[i+1]-stations[i]))
    pts=np.column_stack([coords,y])
    print(len(pts),'pt',round(line.length),pts[0],pts[-1])
    culverts=[]
    for a,b,top in pipes:
        i,j=(int(v) for v in np.searchsorted(stations,[a,b]))
        culverts.append([i,j,top])
        print('culvert',i,j,pts[i],pts[j])
    return dict(points=pts.round(3).tolist(),culverts=culverts)
if __name__=='__main__':
    obj=[channel(upper,True),channel(lower)]
    (ROOT/'src/ne_stream.json').write_text(json.dumps(obj,separators=(',',':'))+'\n','ascii')
