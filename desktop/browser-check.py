"""Record local HTML on the same paths as the Direct3D viewer."""
from pathlib import Path
import json,sys,time,statistics
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
out=root/'.build/dec19-desktop'
views=[('square','16.5,-1425.5,253,-2.5,64,1.7'),('valley','185,1040,16,-10,57,218')]
def measure(p,case,view):
 name,pose=view
 p.evaluate("(pose)=>location.hash='view='+pose+'&inside=1'",pose)
 p.wait_for_timeout(1250)
 p.screenshot(path=str(out/(case+'-'+name+'.jpg')),type='jpeg',quality=94)
 # Manually dispatch a deterministic 0.5 degree yaw change for each frame.
 # Dragging uses exactly the same 0.00245 radians per pixel as the actual mouse.
 result=p.evaluate("""async () => {
 const c=document.getElementById('world');
 const step=Math.PI/360/.00245;
 const old=document.pointerLockElement;
 if(!old){Object.defineProperty(document,'pointerLockElement',{configurable:true,get:()=>c});}
 let x=0;
 const start=performance.now(),d=[];
 let t0=start;
 for(let i=0;i<126;i++) {
   document.dispatchEvent(new MouseEvent('mousemove',{movementX:4,movementY:0}));
   const now=await new Promise(r=>requestAnimationFrame(()=>r(performance.now())));
   if(i>=6)d.push(now-t0);
   t0=now;
 }
 if(!old)delete document.pointerLockElement;
 return [d,document.body.className,c.width,c.height]
}""")
 d=result[0]
 p.screenshot(path=str(out/(case+'-'+name+'-turn.jpg')),type='jpeg',quality=89)
 metrics=dict(fps=round(1000/statistics.mean(d),1),median=round(statistics.median(d),2),p95=round(sorted(d)[113],2),canvas=result[1:])
 print(case,name,metrics,flush=True)
 return metrics
def test(pw,case,args):
 b=pw.chromium.launch(executable_path='C:/Program Files/Google/Chrome/Application/chrome.exe',headless=True,ignore_default_args=['--enable-unsafe-swiftshader'],args=args)
 p=b.new_page(viewport={'width':1008,'height':492},offline=True)
 p.on('pageerror',lambda e:print('error',e))
 now=time.perf_counter()
 p.goto((root/'Чусовой.html').as_uri(),wait_until="commit")
 p.wait_for_function("document.querySelector('#start:not(:disabled)')",timeout=120000)
 p.screenshot(path=str(out/(case+'-first.jpg')),type='jpeg')
 result=dict(start=round(time.perf_counter()-now,2),version=b.version,device=p.evaluate("""()=>{ if(document.body.classList.contains('software'))return 'CPU';const gl=document.getElementById('world').getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info');return gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)}"""))
 print(case,result,flush=True)
 for v in views:result[v[0]]=measure(p,case,v)
 b.close()
 return result
if __name__=='__main__':
 with sync_playwright() as pw:
  m={}
  for k,flags in [('html-cpu',['--disable-gpu','--disable-software-rasterizer']),('html-gpu',['--use-angle=d3d11','--force_high_performance_gpu'])]:
   m[k]=test(pw,k,flags)
   (out/'browser.json').write_text(json.dumps(m,ensure_ascii=False,indent=2),'utf8')

