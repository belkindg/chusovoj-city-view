"""Local reading of the woodland between the disused White Stone cuts.

The 6 m observations in white_stone_crowns.json are derived from the colour
and density of crowns on the georeferenced scene in the quarry work folder.
The cache is optional. Stands on level benches are reconstructed as birch and
young mixed trees, with lower scrub near the undisturbed rock.
"""
from pathlib import Path
import json
import base64

import numpy as np
from scipy.spatial import cKDTree
from shapely import contains_xy
from shapely.geometry import Polygon

DATA = Path(__file__).with_name("white_stone_crowns.json")
ORIGIN = (1481,1090)
DIMS = (255,281)


def observed_cells(src, grid):
    # Same extent as q-2014, twice the resolution. Measure a 10 m neighbourhood.
    from PIL import Image
    from scipy.ndimage import uniform_filter
    raw = np.asarray(Image.open(src))
    assert raw.shape == (4780,4290,3)
    a,b = ORIGIN
    x = grid['x']+6*(a+np.arange(DIMS[0]))
    z = grid['z']+6*(b+np.arange(DIMS[1]))
    ii,jj = np.meshgrid(np.rint((x+1000)*4290/1800).astype(int),
                        np.rint((z+4700)*4780/2000).astype(int))
    assert (ii>=0).all() and (jj>=0).all()
    r,g,b = (uniform_filter(raw[:,:,i],size=23,output=np.float32)[jj,ii] for i in range(3))
    woodland = ((g-r)>np.maximum(5,g*.23)) & ((g-b)>4) & (g<110)
    light = ((g-r)>8) & (g>38) & (g<139) & (g>b+3)
    return np.where(woodland,2,np.where(light,1,0)).astype(np.uint8)


def plan(grid):
    a,b = ORIGIN
    layer = np.zeros((grid['height'],grid['width']),np.uint8)
    raw = np.frombuffer(base64.b64decode(json.loads(DATA.read_text())['density']),np.uint8)
    layer[b:b+DIMS[1],a:a+DIMS[0]] = np.unpackbits(raw,count=2*DIMS[0]*DIMS[1]).reshape(DIMS[1],DIMS[0],2) @ [2,1]
    x = grid['x']+6*np.arange(grid['width'])
    z = grid['z']+6*np.arange(grid['height'])
    X,Z = np.meshgrid(x[a:a+DIMS[0]],z[b:b+DIMS[1]])
    # Exclude the siding, crusher yard, access via the west and active faces.
    polygon = Polygon([(-734,-4527),(-465,-4560),(-221,-4258),(645,-4165),(748,-3830),
                       (676,-3460),(605,-3360),(568,-3446),(222,-3435),(46,-3268),
                       (50,-2905),(-260,-3095),(-278,-3222),(-167,-3341),(-228,-3435),
                       (-383,-3468),(-606,-3456),(-723,-3729)])
    layer[b:b+DIMS[1],a:a+DIMS[0]] *= contains_xy(polygon,X,Z)
    return layer


def trees(layer,grid,cover,existing,city,routes,specs,road_edges):
    # The slots between the high walls and the old road are narrow. Sample
    # clearance at the displaced position, not just at the centre of the cell.
    j,i = np.nonzero((layer>0)&(cover==0))
    rng = np.random.default_rng(202624)
    x = grid["x"]+6*i+rng.uniform(-1.94,1.94,len(i))
    z = grid["z"]+6*j+rng.uniform(-1.94,1.94,len(i))
    gap,_ = road_edges(x,z,dict(masks=sum([p['masks'] for p in specs[:4]],[]),haul='whiteStone'),
                       routes,city['roads'])
    local = existing[(existing[:,0]>-800)&(existing[:,0]<850)&(existing[:,1]>-4700)&(existing[:,1]<-2810)]
    dist = cKDTree(local).query(np.column_stack([x,z]))[0]
    light = layer[j,i]==1
    use = (gap>4.5)&(dist>4.9)&(rng.random(len(i))<np.where(light,.32,.83))
    for _,_,rings,*_ in city["buildings"]:
        poly = rings[0]
        if (max(poly[::2])<-772 or min(poly[::2])>779 or
                max(poly[1::2])<-4630 or min(poly[1::2])>-2830):
            continue
        use &= ~contains_xy(Polygon(np.reshape(poly,(-1,2))).buffer(4),x,z)
    put = []
    for n in np.flatnonzero(use):
        if light[n]:
            kind = int(rng.choice([2,2,0,6,6]))
            h = rng.uniform(1.2,3) if kind==6 else rng.uniform(4.5,9)
        else:
            kind = int(rng.choice([2,2,2,0,3,1,1]))
            h = rng.uniform(6.4,13.5) if kind in (0,2) else rng.uniform(8.5,16.8)
        put.append([round(float(x[n]),2),round(float(z[n]),2),round(float(h),1),kind,int(rng.integers(0,5))])
    return put


if __name__ == "__main__":
    root = DATA.parents[1]
    survey = json.loads((root/'src/woodland_index.json').read_text())
    sample = observed_cells(root/'.build/plant/quarry/q-now.jpg',survey)
    raw = np.packbits(np.stack((sample>>1,sample&1),axis=2))
    DATA.write_text(json.dumps(dict(density=base64.b64encode(raw).decode("ascii")))+"\n")
