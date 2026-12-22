"""Select the garden house from the exact indexed batches that Direct3D draws.
Positions, material associations, window panes and the two floor levels come
from the same export as town.bin. Nothing is projected from a camera view.
"""
from pathlib import Path
import json, struct
import numpy as np

folder=Path(__file__).resolve().parents[1]/'.build/dec19-desktop'
info=json.loads((folder/'info.raw').read_text('utf8'))
plot=info['plot']
finish=json.loads((folder/'stats.raw').read_text('utf8'))['finishes']
c,s=plot['C'],plot['S']
origin=np.array([plot['origin'][0],plot['base'],plot['origin'][1]])
axes=np.array([[c,0,s],[0,1,0],[-s,0,c]])
names={v:k for k,v in finish.items()}
def batches():
 with (folder/'town.bin').open('rb') as f:
  chunk=0
  while data:=f.read(16):
   magic,n,k,m=struct.unpack('<4I',data)
   assert magic==0x31485543
   parts=np.fromfile(f,'<u4',m*18).reshape((m,18))
   pts=parts[:,:6].view('<f4')
   relevant=(pts[:,:3]<origin+[7,7,7]).all(1)&(pts[:,3:]>origin+[-7,.35,-7]).all(1)
   if relevant.any():
    vert=np.fromfile(f,'<u4',n*6).reshape((n,6))
    ind=np.fromfile(f,'<u4',k)
    for i in np.flatnonzero(relevant):
     start,count,tex,flag,phase=map(int,parts[i,[6,7,15,16,17]])
     if phase or not flag&(2048|4096|8192):continue
     index=ind[start:start+count].reshape((-1,3))
     # Many full-height panels start below the floor, in the plinth.
     # They still close the room above it, on both sides of the windows.
     local=(vert[index,:3].view('<f4')-origin)@axes
     ids=np.flatnonzero((local.max(1)>[-4.2,.39,-2.78]).all(1)&(local.min(1)<[4.22,6.55,4.12]).all(1))
     if not ids.size:continue
     ctr=index[ids]
     points=local[ids]
     rgb=vert[ctr,3].copy().view('u1').reshape(-1,3,4)[:,:,:3]
     yield chunk,i,tex,flag,start,count,ids,points,rgb
   else:f.seek(n*24+k*4,1)
   chunk+=1

# Diffuse reflectance of each source map, used only for secondary bounces.
def swatches():
 result={0:np.ones(3)}
 with (folder/'textures.raw').open('rb') as f:
  while data:=f.read(8):
   w,h=struct.unpack('<2I',data)
   if len(result) in names:
    p=np.fromfile(f,'u1',w*h*4).reshape(-1,4)[::7,:3]
    result[len(result)]=((p/255.)**2.2).mean(0)
   else:
    f.seek(w*h*4,1)
    result[len(result)]=np.ones(3)
 return result

def kind(t):
 # These IDs select a surface response in interior.hpp. Shared textures
 # (e.g. plank and a varnished top) have the same first-order properties.
 for i,keys in enumerate([
   'plank veneerTop oiled','floorpaint','veneer','zinc',
   'boardfibre plaster','wallcream wallrose dots','sofa twill armcloth felt leather stripe',
   'rugred rugedge rugentry rugflower carpetCore winter','check','houseLace upperLace roseLace',
   'rust oldPipe','iron coalTop'
 ],1):
  if any(finish.get(k)==t for k in keys.split()):return i
 return 0

def collect():
 reflectance=swatches()
 streams=[];panes=[]
 for chunk,part,t,flag,first,count,ids,p,rgb in batches():
  if flag&8192:
   for v in p[::2]:
    lo=v.min(0);hi=v.max(0)
    panes.append(((hi+lo)*.5,hi-lo))
   continue
  if flag&4096:continue
  alb=(((rgb/255.)**2.2).mean(axis=1)*reflectance[t]).clip(.012,.86)
  # Leave movable leaves out of the fixed shadow calculation. Their
  # normals and highlights are updated each frame in the viewer.
  stream=np.empty((len(p),13),np.float32)
  stream[:,:9]=p.reshape((-1,9));stream[:,9:12]=alb
  stream.view('<u4')[:,12]=ids
  streams.append(((chunk,part,first,count,t,flag,kind(t),len(p)),stream))
 assert len(panes)==7 and 'oiled' in finish and 'sofa' in finish
 bath=plot['H']['windows']['bath']
 panes.append(([-3.705,(bath[2]+bath[3])/2,(bath[0]+bath[1])/2],[0,bath[3]-bath[2],bath[1]-bath[0]]))
 eyes=[]
 for spot in info['spots']:
  if spot.get('garden') and not spot.get('aerial'):
   p=(np.array([spot['x'],origin[1]+spot['eye'],spot['z']])-origin)@axes
   if abs(p[0])<3.7 and -2.2<p[2]<3.7 and .67<p[1]<5.3: eyes.append(p)
 with (folder/'house.raw').open('wb') as f:
  f.write(struct.pack('<3I',len(panes),len(streams),len(eyes)))
  np.array(eyes,dtype='<f4').tofile(f)
  np.array(panes,dtype='<f4').tofile(f)
  for header,stream in streams:
   f.write(struct.pack('<8I',*header))
   stream.tofile(f)
 print(len(panes),'windows,',len(streams),'draw batches,',sum(x[0][-1] for x in streams),'faces')
if __name__=='__main__':collect()
