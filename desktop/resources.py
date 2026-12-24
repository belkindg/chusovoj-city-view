"""Pack the icon, shared forest survey and LiAZ network into Win32 resources."""
from pathlib import Path
import math,struct,base64,json,subprocess,io
from PIL import Image
output=Path(__file__).resolve().parents[1]/'.build/dec19-desktop'
output.mkdir(parents=True,exist_ok=True)
def pixel(x,y):
    d=math.hypot(max(0,abs(x-.5)-.255),max(0,abs(y-.5)-.255))-.215
    if d>0:return 0,0,0,0
    c=(int(20+17*(1-y)),int(59+35*(1-y)),int(51+28*(1-y)))
    for i in range(3):
        u=(x-(.183+.037*i))/(.634-.058*i)
        v=.324+i*.172+.042*math.sin(math.tau*(min(1,max(0,u))+.076))
        if math.hypot(max(-u,u-1,0)*.57,v-y)<.035:
            c=(247,193,117) if i==1 else (255,253,238)
    return *c,255
def bitmap(n):
    body=bytearray()
    for row in reversed(range(n)):
        for col in range(n):
            pts=[pixel((col+(a+.5)/3)/n,(row+(b+.5)/3)/n)for a in range(3)for b in range(3)]
            count=sum(p[3]>0 for p in pts)
            if count:
                body.extend(round(sum(p[c] for p in pts)/count) for c in (2,1,0))
                body.append(round(count*255/9))
            else:body+=bytes(4)
    mask=bytes(((n+31)//32)*4*n)
    return struct.pack('<IiiHHIIiiII',40,n,n*2,1,32,0,len(body),0,0,0,0)+body+mask
sizes=(16,20,24,32,40,48,64,128)
icons=[bitmap(x)for x in sizes]
with (output/'city.ico').open('wb')as f:
    f.write(struct.pack('<HHH',0,1,len(icons)))
    i=6+16*len(icons)
    for n,b in zip(sizes,icons):
        f.write(struct.pack('<BBBBHHII',n,n,0,0,1,32,len(b),i));i+=len(b)
    for b in icons:f.write(b)
source=Path(__file__).resolve().parents[1]/'src'
def asset(name):return json.loads((source/(name+'.json')).read_text('utf-8-sig'))
def write_number(f,n):f.write(struct.pack('<I',n))
def write_text(f,s):
    data=s.encode('utf-16-le')
    write_number(f,len(data)//2);f.write(data)

# Share the browser's lossless survey grid, palettes and place names.
layer=asset('woodland_index')
survey=asset('woodland_key')
west=asset('west_survey')
xshift=west['width']
grid=(xshift+layer['width'],west['height'])
assert west['step']==layer['step'] and west['z']==layer['z']
assert abs(west['x']+xshift*west['step']-layer['x'])<.01
def raster(item):
    return Image.open(io.BytesIO(base64.b64decode(item['map'].split(',',1)[1],validate=True)))
with (output/'wood.raw').open('wb') as f:
    f.write(struct.pack('<4sIIfffIII',b'FOR3',*grid,west['x'],west['z'],west['step'],
                        xshift,layer['width'],layer['height']))
    for title in ['names','mixtures','modes']:
        write_number(f,len(survey[title]))
        for s in survey[title]:write_text(f,s)
    for mode,title in enumerate(['cover','closure','canopy','history']):
        write_number(f,len(survey[title]))
        for color in survey[title]:write_number(f,int(color,16))
        write_number(f,len(survey['legends'][mode]))
        for i,name in survey['legends'][mode]:
            write_number(f,i);write_text(f,name)
    # Compact ground-level templates. R, G and B occupy exactly 24 bits.
    templates=json.loads(subprocess.check_output(['node','--input-type=module','-e',
        'import {forestFloorShapes} from "./understory.mjs";process.stdout.write(JSON.stringify(forestFloorShapes()));'],cwd=source))
    assert len(templates)==7
    for row in templates:
        assert len(row)%12==0
        write_number(f,len(row)//4)
        for i in range(0,len(row),12):
            a,b,c=(row[i+j:i+j+3] for j in [0,4,8])
            x,y,z=(u-v for u,v in zip(b,a));r,s,t=(u-v for u,v in zip(c,a))
            v=(y*t-s*z,z*r-x*t,x*s-y*r);scale=max(1.e-7,math.hypot(*v))
            v=tuple(u/scale for u in v)
            for p in (a,b,c):f.write(struct.pack('<7f',*p,*v,row[i+3]))
    rows=asset('woodland_rows');write_number(f,len(rows))
    for x,z,t in rows:f.write(struct.pack('<ffff',x,z,math.cos(math.radians(t)),math.sin(math.radians(t))))
    woods=asset('woodland_stands')
    ids=Image.new('L',grid)
    ids.paste(raster(woods),(xshift,0))
    ids.save(output/'massifs.png',compress_level=3)
    del ids
    write_number(f,len(woods['stands']))
    for i,(item,note) in enumerate(zip(woods['stands'],asset('woodland_notes'),strict=True)):
        assert item['id']==i+1
        item['box'][0]+=xshift
        item['center'][0]+=xshift
        f.write(struct.pack('<6IfII',*item['box'],*item['center'],item['ha'],item['closure'],item['median']))
        write_text(f,note)
        write_number(f,len(item['rings']))
        for ring in item['rings']:
            assert len(ring)%2==0
            write_number(f,len(ring)//2)
            ring[::2]=[x+xshift for x in ring[::2]]
            f.write(struct.pack('<%dH'%len(ring),*ring))
    seasons=asset('woodland_scenes')
    assert len(seasons)==4
    for i,other in enumerate(asset('west_scenes')):
        assert other['date']==seasons[i]['date']
        (output/f'west{i}.jpg').write_bytes(base64.b64decode(other['image'].split(',',1)[1],validate=True))
    for i,shot in enumerate(seasons):
        write_text(f,shot['date'])
        (output/f'sentinel{i}.jpg').write_bytes(base64.b64decode(shot['image'].split(',',1)[1],validate=True))
    local = asset('local_ground')
    westEdge=asset('west_border')
    local['runs'].extend(westEdge['runs'])
    local['young'].update(westEdge['young'])
    surveyed=asset('west_planting')
    local['runs'].extend(surveyed['runs'])
    local['young'].update(surveyed['young'])
    # Split runs at the old line ends before translating flat sample indices.
    runs=[]
    for start,count,kind in local['runs']:
        while count:
            row,col=divmod(start,layer['width'])
            take=min(count,layer['width']-col)
            runs.append((row*grid[0]+xshift+col,take,kind))
            start+=take
            count-=take
    write_number(f,len(runs))
    for row in runs:f.write(struct.pack('<III',*row))
    joined=Image.new('RGB',grid)
    joined.paste(raster(west))
    joined.paste(raster(layer),(xshift,0))
    joined.save(f,'PNG',compress_level=4)
    del joined
# Tile origins and short canopy placements, decoded only around the viewer.
with (output/'regrowth.raw').open('wb') as f:
    tiles=[(x,z,local['young'].get(f'{x},{z}',rows)) for x,z,rows in asset('woodland_regrowth')]
    tiles=[tile for tile in tiles if tile[2]]
    write_number(f,len(tiles))
    for x,z,rows in tiles:
        sample=base64.b64decode(rows,validate=True)
        assert len(sample)%3==0 and 0<len(sample)<=3072
        f.write(struct.pack('<HHH',x,z,len(sample)//3))
        f.write(sample)
# The same sparse set of 2.7 m understory seeds as in forest_detail.js.
with (output/'footpaths.raw').open('wb') as f:
    cells=[j*16384+i for j,*row in asset('woodland_footpaths') for i in row]
    assert cells==sorted(set(cells))
    write_number(f,len(cells))
    f.write(struct.pack('<%di'%len(cells),*cells))
# Half-metre strips distinguish the grass from the graded carriageway.
with (output/'west_verges.raw').open('wb') as f:
    verges=asset('west_verges')
    mask=base64.b64decode(verges['tiles'])
    assert len(mask)==132*verges['count']
    write_number(f,verges['count'])
    f.write(mask)
# Grass is sampled at 32 cm. Use the edges of the actual ribbons rather
# than the coarser understory cells, which would clear the adjoining verge.
strips=[]
def trim_grass(width, points):
    for (x,z),(u,v) in zip(points,points[1:]):
        dx,dz=u-x,v-z
        length=math.hypot(dx,dz)
        if length<.001:continue
        strips.append(((x+u)/2,(z+v)/2,dx/length,dz/length,length/2+.17,width/2+.16))

for site in asset('cemeteries_plan'):
    for width,_,coords in site['paths']:
        trim_grass(width,list(zip(coords[::2],coords[1::2])))
for width,_,coords in asset('arkhipovka')['roads']:
    trim_grass(width,list(zip(coords[::2],coords[1::2])))
for width,points in asset('stantsionnaya')['trails']:
    trim_grass(width,points)
# Paving and the short approach to each plinth in cemeteries_court.js.
norm=math.hypot(.925,.38)
def axis(x,z,u):
    return (x+.925*u/norm,z-.38*u/norm)
def court(x,z,left,right,width):
    trim_grass(width,[axis(x,z,left),axis(x,z,right)])
court(1353.6,-1702.5,-8.52,5.48,13.90)
court(1353.6,-1702.5,-10.2,-8.52,2.8)
court(1296.5,-3619,-3.4,3.4,11.06)
trim_grass(2.6,[axis(1296.5,-3619,3.4),(1307.2,-3623.4)])
with (output/'grass_paths.raw').open('wb') as f:
    write_number(f,len(strips))
    for s in strips:f.write(struct.pack('<6f',*s))

# Same route paths, destinations, model parts and control points in both viewers.
from PIL import Image
import io
model=json.loads(subprocess.check_output(['node','--input-type=module','-e',
    'import {liazGeometry,doors,axles,seatViews} from "./liaz_model.mjs";process.stdout.write(JSON.stringify({pieces:liazGeometry(),seatViews,doors,axles}));'],cwd=source))
network=asset('bus_routes')
with (output/'liaz.raw').open('wb') as f:
    f.write(struct.pack('<4sI',b'BUS1',network['period']))
    ids={stop[0]:i for i,stop in enumerate(network['stops'])}
    write_number(f,len(ids))
    for key,name,*location in network['stops']:
        write_number(f,key);write_text(f,name)
        f.write(struct.pack('<6f',*location))
    write_number(f,len(network['links']))
    for a,b,points in network['links']:
        assert len(points)%8==0 and len(points)>=16
        f.write(struct.pack('<3I',ids[a],ids[b],len(points)//8))
        f.write(struct.pack('<%di'%len(points),*points))
    write_number(f,len(network['lines']))
    for line in network['lines']:
        seq=line['legs']
        assert sum(line['durations'])+12*len(seq)+12==network['period']*line['count']
        f.write(struct.pack('<5I',line['number'],line['turn'],line['count'],line['phase'],len(seq)))
        for key in ['a','b','via']:write_text(f,line[key])
        for i,(k,duration) in enumerate(zip(seq,line['durations'],strict=True)):
            assert network['links'][seq[i-1]][1]==network['links'][k][0]
            f.write(struct.pack('<2I',k,duration))
    f.write(struct.pack('<4f',*model['doors'],*model['axles']))
    assert len(model['seatViews'])==6 and len(model['pieces'])==27
    for *eye,label in model['seatViews']:
        f.write(struct.pack('<5f',*eye));write_text(f,label)
    for i,part in enumerate(model['pieces']):
        pos,rgb,n,uv=(part[key] for key in ['p','c','n','uv'])
        assert len(pos)%9==0 and len(pos)==len(rgb)==len(n) and len(pos)*2==len(uv)*3
        alpha=37 if i==2 or 16<=i<=23 else 87 if i==24 else 255
        flags=3 if i in (3,24,26) else 2
        write_number(f,len(pos)//3)
        for k in range(0,len(pos),3):
            j=k//3*2
            f.write(struct.pack('<3f4B4b2e',*pos[k:k+3],*rgb[k:k+3],alpha,
                                *(round(127*v) for v in n[k:k+3]),flags,*uv[j:j+2]))
    with Image.open(io.BytesIO(base64.b64decode(asset('bus_boards').split(',',1)[1],validate=True))) as img:
        assert img.size==(1536,2048) and img.mode=='L'
        f.write(img.tobytes())
(output/'native.rc').write_text('''// Chusovoy desktop
#pragma code_page(65001)
1 ICON "city.ico"
677 RCDATA "liaz.raw"
678 RCDATA "wood.raw"
679 RCDATA "sentinel0.jpg"
680 RCDATA "sentinel1.jpg"
681 RCDATA "sentinel2.jpg"
682 RCDATA "sentinel3.jpg"
683 RCDATA "massifs.png"
684 RCDATA "regrowth.raw"
685 RCDATA "footpaths.raw"
686 RCDATA "grass_paths.raw"
687 RCDATA "west0.jpg"
688 RCDATA "west1.jpg"
689 RCDATA "west2.jpg"
690 RCDATA "west3.jpg"
691 RCDATA "west_verges.raw"
1 VERSIONINFO
  FILEVERSION 1,1,0,0
  PRODUCTVERSION 1,1,0,0
  FILEOS 0x40004
  FILETYPE 1
BEGIN
  BLOCK "StringFileInfo"
  BEGIN
    BLOCK "041904B0"
    BEGIN
      VALUE "FileDescription", "Чусовой · Трёхмерная карта"
      VALUE "ProductName", "Чусовой"
      VALUE "FileVersion", "1.1.0"
      VALUE "ProductVersion", "1.1.0"
      VALUE "OriginalFilename", "Чусовой.exe"
    END
  END
  BLOCK "VarFileInfo"
  BEGIN
    VALUE "Translation", 0x419, 1200
  END
END
''',encoding='utf-8')
