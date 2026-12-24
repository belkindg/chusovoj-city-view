"""Local update of survey cells for the working faces around Chusovoy.

Run python tools/quarry_surface.py after preparing .build/city.json and the
regional woodland data. Uses the same inset coordinates and digitised outlines
as terrain_patches.py. The irregular spoil crests and scree are reconstructions,
not surveyed elevation points. Keep the old ramps, railway, plant and machinery
foundations on their original grades. No dependence on a previous release.
"""
import base64
import io
import json
import zlib
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates
from shapely import distance, points
from skimage.measure import find_contours
from shapely.geometry import Polygon, LineString, box

import quarry_habitat
from terrain_patches import signed_inside, smoothstep as ease

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "src"
B64 = base64.b64decode


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def save(name, data):
    (SRC / (name + ".json")).write_text(
        json.dumps(data, separators=(",", ":"), ensure_ascii=False) + "\n", encoding="utf-8")


def mix(a, b, weight):
    return a + (np.asarray(b, float) - a) * np.asarray(weight)[..., None]


def noise(rng, shape, radius):
    a = gaussian_filter(rng.normal(size=shape), radius)
    return np.clip(a / max(.001, a.std()), -2.7, 2.7)


def lines(spec, routes, roads, bounds):
    """Roadway extent. Paths marked only on the imagery are included."""
    for m in spec["masks"]:
        for r in m.get("roads", []):
            yield LineString(r["points"]), r["width"], True
    if "haul" in spec:
        haul = routes[spec["haul"]]["haul"]
        yield LineString(haul["points"]), haul["width"], True
    for kind, width, name, bridge, tunnel, coords, *_ in roads:
        if bridge or tunnel or len(coords)<4:
            continue
        if (max(coords[::2]) < bounds[0] or min(coords[::2]) > bounds[2] or
                max(coords[1::2]) < bounds[1] or min(coords[1::2]) > bounds[3]):
            continue
        # Southern access descends on a second, narrower switchback.
        service = spec.get("id")=="kamges-south-workings" and kind=="street" and not name and width<4 and 4077<coords[0]<4078 and 3763<coords[1]<3765
        yield LineString(np.asarray(coords).reshape(-1, 2)), (8 if service else max(width, 5 if kind == "rail" else 2)), service
    if spec.get("haul") == "kamges":
        yield LineString(routes["kamges"]["rail"]), 7, False


def road_edges(x, z, spec, routes, roads):
    bounds = (x.min()-32, z.min()-32, x.max()+32, z.max()+32)
    clearance = np.full_like(x, 2000.)
    track = clearance.copy()
    for line, width, paint in lines(spec, routes, roads, bounds):
        if not line.intersects(box(*bounds)):
            continue
        x0, z0, x1, z1 = line.bounds
        pad = width/2 + 27
        cut = (x >= x0-pad) & (x <= x1+pad) & (z >= z0-pad) & (z <= z1+pad)
        d = distance(line, points(x[cut], z[cut])) - width/2
        clearance[cut] = np.minimum(clearance[cut], d)
        if paint:
            track[cut] = np.minimum(track[cut], d)
    return clearance, track


def shape(k, n, mask, x, z, h, fine, coarse, broad, rim):
    if k == 6 and n == 1:
        # Uneven tipped sand and shallow erosion gullies, west of the haul loop.
        high = ease((h-150)/16)
        ridges = np.sin(.144*x+.059*z+.69*coarse+.36*broad)
        flutes = np.cos(.225*z-.067*x+.65*coarse)
        swells = 2.15*broad + 1.55*coarse + 1.38*ridges + .6*fine
        # The knolls are groups of loads. A less disturbed track cuts across the top.
        for cx, cz, r, height in [(3236,2542,24,5.3),(3310,2505,25,3.1),
                                 (3264,2653,24,4.6),(3214,2627,18,3.8),(3312,2610,18,3.2)]:
            swells += height*np.exp(-((x-cx)**2+(z-cz)**2)/r**2)
        path = ease((abs(x-3290+.21*(z-2580)+6*np.cos(z*.04))-4)/11)
        return high*swells*(.15+.85*path)+(1-high)*(1.54*coarse+1.9*flutes+.81*fine)
    if k == 7:
        # Two distinct cuts. Retain the broad haul floor and give the old
        # shoulders a broken lip rather than concentric, polished rings.
        shoulder = ease((rim-6)/14)*ease((58-rim)/25)
        bed = ease((h-(150 if not n else 164))/8)
        delta = (.13+.36*bed)*fine + (.24+.71*bed)*coarse + .59*broad
        front = 1.7 + 1.4*np.cos(.056*x-.046*z+.54*broad)
        return delta + shoulder*front - (1-shoulder)*ease((rim-37)/14)*(1.6+1.4*bed)
    if mask["kind"] == "plateau" and k in (3,4):
        return .55*fine + .64*coarse + .76*broad + .46*np.sin(.35*x+.12*z+coarse)
    if mask["kind"] == "benches":
        steep = ease((np.hypot(*np.gradient(h, 2.25 if k == 0 else 4.5))-.14)/.72)
        return (.13+.42*steep)*fine + (.18+.58*steep)*coarse + .23*broad
    return np.zeros_like(h)


def terrain_patch(k, spec, p, city, routes, mine, reg, regional, survey, cover, growth, outcrops, brush):
    step, (nx,nz), (x0,z0) = p["step"], p["size"], p["min"]
    x,z = np.meshgrid(x0+step*np.arange(nx), z0+step*np.arange(nz))
    h = np.frombuffer(B64(p["height"]), "<i2").reshape(nz,nx)/100.
    old = np.frombuffer(B64(p["color"]), np.uint8).reshape(nz,nx,3).astype(float)
    edge = np.minimum.reduce([x-x.min(), x.max()-x, z-z.min(), z.max()-z])
    rng = np.random.default_rng(241224+k)
    fine,coarse,broad = [noise(rng,h.shape,r/step) for r in (2.5,10,29)]
    clearance, track = road_edges(x,z,spec,routes,city["roads"])
    if k >= 6:
        for group in ("trucks","shovels","spoil"):
            for px,pz,*props in mine[group]:
                size = 14 if group != "spoil" else max(props[:2])
                clearance = np.minimum(clearance, np.hypot(x-px,z-pz)-size)
    elif k == 0:
        clearance = np.minimum(clearance, np.hypot(x-226,z+3140)-47)
    movable = ease((clearance-2*step)/11)*ease(edge/19)
    inside = [signed_inside(Polygon(m["polygon"]).buffer(0),x,z) for m in spec["masks"]]
    delta = np.zeros_like(x)
    for n,(m,rim) in enumerate(zip(spec["masks"],inside)):
        weight = movable * ease((rim-1)/max(m["feather"],14))
        dh = shape(k,n,m,x,z,h,fine,coarse,broad,rim)
        delta += (dh-delta)*weight
    H = h+delta
    slope = np.hypot(*np.gradient(H,step))
    face = ease((slope-.22)/.67)
    # Material boundaries and strata follow the dip of the benches. Retain
    # digitised dark floor patches and waste-rock piles from the source.
    grain = 5.1*fine+3.4*coarse+2.1*broad
    band = np.sin(1.08*H+.031*x+.023*z+.36*coarse)
    fleck = (grain + face*6*band)[...,None]
    ox,oz = reg["min"]
    sample = [(z-oz)/18,(x-ox)/18]
    field = np.stack([map_coordinates(layer,sample,order=1,mode="nearest")
                      for layer in regional.transpose(2,0,1)],axis=2).astype(float)
    # Regional colours cover *all* the ground around a pit. Using the old
    # colour for the rest of an inset used to reveal its rectangular limits.
    leaf = map_coordinates(growth,[(z-oz)/6,(x-ox)/6],order=0,mode="nearest")
    if k<=3:
        field = mix(field,[91,111,68]+.62*fleck,.32*leaf*ease(edge/20))
    color = field.copy()
    bare = np.zeros_like(x)
    stone = np.zeros_like(x)
    for n,(m,rim) in enumerate(zip(spec["masks"],inside)):
        active = ease((rim+5+coarse*2.8+fine*1.7)/13)
        material = old
        rock = face
        if k == 0:
            # Pale limestone, grey marl and warm iron-rich cover beds.
            cap = ease((H+3*broad-107)/21)
            cliff = mix([203,197,186],[184,147,108],cap)+fleck
            material = mix(old, mix([180,174,161],cliff,face)+.59*fleck,.52)
        elif k in (1,2,3) and m["kind"] == "benches":
            # Abandoned workings have young birch on the flats and exposed
            # limestone higher up the walls. Do not clear the entire hollows.
            active *= np.maximum(face*.94,ease((.82*coarse+.82*broad-.07)/1.6)*.89*(1-.36*leaf))
            material = mix(old,mix([154,142,119],[199,193,179],face)+fleck,.61)
        elif k in (3,4):
            material = mix(old,mix([174,156,130] if n!=2 else [162,155,145],
                                    [217,195,166] if n!=2 else [195,190,182],face)+fleck,.46)
        elif k == 5:
            # Carbonaceous slag is darker than the neighbouring stone spoil.
            material = mix(old,[85,79,76]+fleck,.2)
            rock = np.ones_like(x)
        elif k == 6 and n == 0:
            floor = ease((H+3*coarse-68)/58)
            flat = mix([119,109,97],[163,147,126],floor)
            wall = mix([171,163,152],[203,170,132],ease((H+4*broad-101)/30))
            material = mix(old,mix(flat,wall,face)+fleck,.61)
        elif k == 6 and n == 1:
            material = mix(old,mix([222,201,166],[193,156,114],ease((slope-.10)/.61))+fleck,.74)
            rock = np.zeros_like(x)
        elif k == 7:
            material = mix(old,mix([147,130,108],[208,177,142],face)+fleck,.66)
        color = mix(color,material,active)
        bare = np.maximum(bare,active)
        stone = np.maximum(stone,rock*active)
    road = ease((4-track)/5)*ease((edge-3)/15)
    if k == 5:
        haul = [128,117,102]
    elif k == 0:
        haul = [215,194,157]
    else:
        haul = [211,179,137] if k>=6 else [192,169,131]
    color = mix(color,haul+.42*fleck,road)
    color = mix(field,color,ease(edge/15))
    # Broken strata and small talus on selected steep faces only. A continuous
    # ground mesh still owns the contact height and the navigable benches.
    if k in (1,2,3,6,7):
        sand = (inside[1]>0) if k==6 else np.zeros_like(x,bool)
        face_cells = (bare>.72)&(slope>.69)&(clearance>8)&(edge>5)&~sand
        if k==6:
            face_cells &= (z>2510)&(x>3345)
            # Scrub in troughs on the old pale sand tip. The haul track and
            # skyline of the highest loads stay open.
            shrub = (inside[1]>18)&(clearance>6)&(h>147)&(slope<.56)&(coarse<.36)
            for a,b in zip(*np.nonzero(shrub & (rng.random(h.shape)<.27))):
                row = [round(float(v+rng.uniform(-1.5,1.5)),2) for v in (x[a,b],z[a,b])]
                rare = rng.random()<.14
                brush.append(row+[round(float(rng.uniform(2.1,4.6) if rare else rng.uniform(.73,2.05)),1),
                                  2 if rare else 6,int(rng.integers(0,4))])
        # Trace each bench midway from toe to crest. Samples of one trace
        # share their cross sections, including the shadows beneath the lips.
        m = spec["masks"][0]
        bench = m["bench"]
        mask = (bare>.58)&(clearance>8)&(edge>7)&~sand
        if k==6:
            mask &= (z>2510)&(x>3345)
        group = outcrops['white' if k<6 else 'kamges']
        for level in np.arange(m["offset"]+bench/2,float(H.max()),bench):
            for trace in find_contours(H,level,mask=mask):
                j,i = np.rint(trace).astype(int).T
                if len(j)<4 or np.mean(face_cells[j,i])<.34:
                    continue
                chain = LineString(trace[:,::-1]*step+[x0,z0])
                n = max(2,round(chain.length/5.4))
                pts = np.array([chain.interpolate(i/n,normalized=True).coords[0] for i in range(n+1)])
                group.append(np.round(pts,2).tolist())
    copy = np.ones_like(h,bool) if k<=3 else ((bare>0)|(road>0)|(abs(delta)>=.005))
    # Snap to the 6 m canopy grid. The rock mask will also clip detail grass.
    update_cover(x,z,step,survey,cover,bare,stone,road)
    rec = np.empty(int(copy.sum()),dtype=[("idx","<u4"),("dh","<i2"),("rgb","u1",3)])
    rec["idx"] = np.flatnonzero(copy)
    rec["dh"] = np.rint(delta[copy]*100).astype(np.int16)
    rec["rgb"] = np.rint(np.clip(color[copy],0,255)).astype(np.uint8)
    assert np.all(copy | (abs(delta)<.005)) and not np.any(rec["dh"][clearance[copy] <= step*2])
    print(p["id"],"vertices",len(rec),"height change, m",round(delta.min(),2),round(delta.max(),2))
    return dict(id=p["id"],size=p["size"],step=step,min=p["min"],
                edits=base64.b64encode(zlib.compress(rec.tobytes(),9)).decode("ascii"))



def update_cover(x,z,step,survey,cover,bare,stone,road):
    nx,nz = survey["width"],survey["height"]
    xx = survey["x"] + survey["step"]*np.arange(nx)
    zz = survey["z"] + survey["step"]*np.arange(nz)
    ix = np.flatnonzero((xx>=x.min()) & (xx<=x.max()))
    iz = np.flatnonzero((zz>=z.min()) & (zz<=z.max()))
    xx,zz = np.meshgrid(xx[ix],zz[iz])
    coords = [(zz-z.min())/step,(xx-x.min())/step]
    def at(a):
        return map_coordinates(a,coords,order=1,mode="nearest")
    kind = np.where(at(bare)>.44,np.where(at(stone)>.46,28,21),0)
    kind[at(road)>.46] = 19
    cover[np.ix_(iz,ix)] = kind


def encode_cover(cover):
    idx = np.flatnonzero(cover)
    val = cover.ravel()[idx]
    starts = np.r_[0,np.flatnonzero((np.diff(idx)!=1)|(np.diff(val)!=0))+1]
    sizes = np.diff(np.r_[starts,len(idx)])
    return np.column_stack((idx[starts],sizes,val[starts])).tolist()


def low_canopy(grid,cover,clearings):
    """Apply the same ground ownership to individual 3 m regrowth quadrants."""
    cut = {}
    for x,z in clearings:
        ix = round((x-grid["x"])/grid["step"])
        iz = round((z-grid["z"])/grid["step"])
        east = x>grid["x"]+ix*grid["step"]
        south = z>grid["z"]+iz*grid["step"]
        key = (ix,iz)
        cut[key] = cut.get(key,0) | (1024 << (int(east)+2*int(south)))
    cells = np.zeros(cover.shape,np.uint16)
    cells[cover!=0] = 0x3c00
    for (i,j),bits in cut.items():
        cells[j,i] |= bits
    changed = {}
    for x,z,rows in read(SRC/"woodland_regrowth.json"):
        window = cells[z:z+32,x:x+32]
        if not window.any():
            continue
        records = np.frombuffer(B64(rows),[("code","<u2"),("height","u1")]).copy()
        code = records["code"]
        code[:] &= ~window[(code>>5)&31,code&31]
        out = records[(code&0x3c00)!=0]
        data = base64.b64encode(out.tobytes()).decode("ascii")
        if data != rows:
            changed[f"{x},{z}"] = data
    return changed


def crowns(city,grid,cover):
    # Input lists also contain crowns that will be discarded by the ordinary
    # woodland pass. localPlanting matches the surviving positions exactly.
    trees = [np.array([row[:2] for row in city["trees"]])]
    for x,z,row in read(SRC/"woodland_cells.json"):
        if not (-1650<x<1400 and -4900<z<-1200 or 2600<x<4600 and 1300<z<5450):
            continue
        raw = np.frombuffer(B64(row[1:]),"<i2").reshape(-1,3)[:,:2]
        trees.append(raw/100+[x,z])
    t = np.vstack(trees)
    i,j = np.rint((t-[grid["x"],grid["z"]])/6).astype(int).T
    cut = t[cover[j,i]!=0]
    return np.round(cut,2).tolist(),t


def main():
    city = read(ROOT/".build/city.json")
    specs = read(Path(__file__).with_name("terrain-patches.json"))["patches"]
    routes = read(SRC/"quarry_routes.json")
    mine = read(SRC/"earthworks.json")["kamges"]["mine"]
    region = read(SRC/"woodland_land.json")
    nx,nz = region["grid"]
    regional = np.frombuffer(B64(region["color"]),np.uint8).reshape(nz,nx,3)
    grid = read(SRC/"woodland_index.json")
    assert grid["step"]==6 and city["terrain"]["step"]==18
    cover = np.zeros((grid["height"],grid["width"]),np.uint8)
    growth = quarry_habitat.plan(grid)
    outcrops,brush = {"white":[],"kamges":[]},[]
    edits = []
    for k,p in enumerate(city["terrain"]["patches"][:8]):
        spec = specs[k]
        assert p["id"] == spec["id"]
        edits.append(terrain_patch(k,spec,p,city,routes,mine,region,regional,grid,cover,growth,outcrops,brush))
    src = np.asarray(Image.open(io.BytesIO(B64(grid["map"].split(",")[-1]))))[:,:,0]&31
    cover[(src==20)|(src==30)] = 0
    cover[(src==19)&(cover!=0)] = 19
    save("quarry_relief",edits)
    clearings = Path(__file__).with_name("allotment_clearings.json")
    young = low_canopy(grid,cover,read(clearings))
    save("local_ground",dict(runs=encode_cover(cover),young=young))
    cut,existing = crowns(city,grid,cover)
    put = quarry_habitat.trees(growth,grid,cover,existing,city,routes,specs,road_edges)
    save("quarry_trees",dict(cut=cut,put=put+brush))
    save("quarry_faces",outcrops)
    print("faces", {k:len(v) for k,v in outcrops.items()}, "low scrub",len(brush))
    print("birch and mixed pockets", len(put))
    print("ground cells",np.count_nonzero(cover),"short canopy tiles",len(young),"crowns clipped",len(cut))


if __name__ == "__main__":
    main()
