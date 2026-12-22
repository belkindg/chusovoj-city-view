"""Residential grass cover derived from the fitted paths, buildings and trees."""
import base64, io, json, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

stage=Path(__file__).resolve().parents[1]/'.build/dec19-desktop'
# A pixel represents 75 cm. The scene evaluates blades against the same
# fine elevation triangles used for walking rather than this coarser grid.
# Extend by whole multiples of the existing grid to keep earlier lawns aligned.
origin=(-1504,-3216)
size=(6272,8960)
step=.75
end=np.add(origin,np.multiply(size,step))
def local(x,z):
    return (x-origin[0])/step,(z-origin[1])/step

def buildings(data):
    image=Image.new('L',size)
    draw=ImageDraw.Draw(image)
    for mask,rings in data['rings']:
        if not rings or not rings[0] or mask:continue
        x,z=rings[0][0]
        if not (origin[0]-200<x<end[0]+200 and origin[1]-200<z<end[1]+200):continue
        for j,outline in enumerate(rings):
            if len(outline)>2:draw.polygon([local(*p) for p in outline],fill=0 if j else 220)
    return image

def footprint(image,folder):
    # All near-horizontal triangles in the native walking index. The
    # projection is conservative, so blades stop before kerbs and landings.
    draw=ImageDraw.Draw(image)
    count=0
    with (folder/'paths.bin').open('rb') as f:
        magic,cells,total=np.fromfile(f,'<u4',3)
        assert magic==0x31485543
        f.seek(12*int(cells),1)
        for offset in range(0,int(total),200000):
            p=np.fromfile(f,'<f4',10*min(200000,int(total)-offset)).reshape(-1,10)
            x,z=p[:,0],p[:,2]
            inside=(x>origin[0]-100)&(x<end[0]+100)&(z>origin[1]-100)&(z<end[1]+100)
            p=p[inside,:9].reshape(-1,3,3)[:,:,[0,2]]
            ab=p[:,1]-p[:,0];ac=p[:,2]-p[:,0]
            p=p[abs(ab[:,0]*ac[:,1]-ab[:,1]*ac[:,0])>.048]
            p=((p-origin)/step).reshape(-1,6).astype('i4')
            for pts in p.tolist():draw.polygon(pts,fill=255)
            count+=len(p)
    return count

def build(folder):
    data=json.loads((folder/'info.raw').read_text('utf8'))
    area=Image.new('L',size)
    draw=ImageDraw.Draw(area)
    for ring in data['newtown']['quarters']:
        draw.polygon([local(*p) for p in ring],fill=255)
    old=json.loads((stage.parents[1]/'src/old_lawn.json').read_text('utf8'))
    for rings in old:
        for i,ring in enumerate(rings):
            if len(ring)>2:draw.polygon([local(*p) for p in ring],fill=0 if i else 255)
    draw.polygon([local(*p) for p in data['newtown']['kosm10']],fill=0)
    # Keep the personalised garden model separate at the garage boundary.
    x,y=local(*data['plot']['origin'])
    draw.ellipse((x-63,y-63,x+63,y+63),fill=0)
    blocked=buildings(data)
    shade=blocked.copy()
    draw=ImageDraw.Draw(shade)
    with (folder/'forest.bin').open('rb') as f:
        magic,n,k=np.fromfile(f,'<u4',3); assert magic==0x31485543
        f.seek(int(n)*48,1)
        trees=np.fromfile(f,'<f4',int(k)*5).reshape(-1,5)
        for x,_,z,h,_ in trees[trees.view('<u4')[:,4]>>31>0]:
            a,b=local(x,z)
            r=min(2.25,.21*h+.27)/step
            draw.ellipse((a-r,b-r,a+r,b+r),fill=210)
    count=footprint(blocked,folder)
    # Soft light loss under crowns and beside buildings. Bare strips run up
    # to the actual boundaries of the meshes, including non-OSM yard paths.
    near=np.asarray(shade.filter(ImageFilter.GaussianBlur(.98)))
    broad=np.asarray(shade.filter(ImageFilter.GaussianBlur(4.3)))
    out=np.zeros((size[1],size[0],2),np.uint8)
    free=np.asarray(area.filter(ImageFilter.GaussianBlur(3)),dtype=np.float32)/255.
    wear=np.asarray(blocked.filter(ImageFilter.GaussianBlur(1.39)))
    out[:,:,0]=free*(255-np.maximum(wear,np.asarray(blocked)))
    out[:,:,1]=np.minimum(255,(near*.63+broad*.58))*free
    with (folder/'verge.bin').open('wb') as dst:
        np.array([0x31564743,*size],'<u4').tofile(dst)
        np.array([*origin,step],'<f4').tofile(dst)
        out.tofile(dst)
    print(count,'projected triangles,',np.count_nonzero(out[:,:,0]>239),'open cells')
def browser(folder, dest):
    """Save a small offline copy of the lawn mask for the WebGL terrain."""
    with (folder/'verge.bin').open('rb') as f:
        magic,w,h=np.fromfile(f,'<u4',3)
        assert magic==0x31564743
        x,z,pixel=np.fromfile(f,'<f4',3)
        pixels=np.fromfile(f,'u1').reshape(h,w,2)
    # 1.5 m per sample. No image orientation flip in the shader.
    channels=[Image.fromarray(c.copy()).resize((w//2,h//2),Image.Resampling.BOX)
              .point([17*round(n/17) for n in range(256)]) for c in np.moveaxis(pixels,2,0)]
    layer=Image.merge('RGB',(*channels,Image.new('L',channels[0].size)))
    png=io.BytesIO()
    layer.save(png,'WEBP',lossless=True,method=4)
    result={'rect':[float(x),float(z),float(w*pixel),float(h*pixel)],
            'image':'data:image/webp;base64,'+base64.b64encode(png.getvalue()).decode('ascii')}
    dest.write_text(json.dumps(result,separators=(',',':'))+'\n',encoding='ascii')
    print(dest.name,dest.stat().st_size,'bytes')

if __name__=='__main__':
    if '--web' in sys.argv:browser(stage,stage.parents[1]/'src/newtown_verge.json')
    else:build(stage)
