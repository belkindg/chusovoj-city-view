"""Build-only conversion from the actual world generators. The game never launches Chrome."""
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
import os,time,subprocess,sys,threading,shutil,secrets
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'.build/dec19-desktop'
token=secrets.token_hex(16)
streams={}
received={}
commit=threading.Lock()
class Files(BaseHTTPRequestHandler):
 protocol_version='HTTP/1.1'
 def do_GET(self):
  if self.path=='/favicon.ico':
   self.send_response(204);self.end_headers();return
  if self.path!='/'+token:return self.send_error(404)
  f=OUT/'scene.html'
  self.send_response(200)
  self.send_header('Content-Type','text/html; charset=utf-8')
  self.send_header('Content-Length',str(f.stat().st_size))
  self.end_headers()
  with f.open('rb') as src:shutil.copyfileobj(src,self.wfile,1024*1024)
 def do_POST(self):
  name=self.path.split('/')[-1]
  if self.path!='/'+token+'/'+name or name not in ('raster','meshes','trees','info','textures','plan','peak','west','stats','extras','addtex','addstats','motion'):return self.send_error(404)
  size=int(self.headers['Content-Length'])
  if not 0<=size<=64*1024*1024:return self.send_error(413)
  n=int(self.headers['X-Chunk'])
  data=self.rfile.read(size)
  if len(data)!=size:return self.send_error(400)
  # Lost connection after write but before receipt must not append twice.
  with commit:
   wanted=received.get(name,0)
   if n>wanted:return self.send_error(409)
   if n==wanted:
    if not n:streams[name]=(OUT/(name+'.raw')).open('wb')
    streams[name].write(data)
    received[name]=n+1
  self.send_response(204);self.end_headers()
 def log_message(self,*args):pass
def run():
 os.chdir(ROOT);OUT.mkdir(exist_ok=True,parents=True)
 subprocess.run(['node','desktop/extract.mjs'],check=True)
 t=time.perf_counter()
 def log(*s):print(f'{time.perf_counter()-t:.1f}',*s,flush=True)
 server=ThreadingHTTPServer(('127.0.0.1',0),Files)
 threading.Thread(target=server.serve_forever,daemon=True).start()
 try:
  with sync_playwright() as pw:
   exe=next(str(x) for x in (Path('C:/Program Files/Google/Chrome/Application/chrome.exe'),Path('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe')) if x.exists())
   b=pw.chromium.launch(executable_path=exe,headless=True,args=['--disable-gpu','--disable-software-rasterizer','--js-flags=--max-old-space-size=7040'])
   p=b.new_page(viewport={'width':1080,'height':700},device_scale_factor=1)
   base=f'http://127.0.0.1:{server.server_port}/{token}'
   # Keep local binary writes out of the DevTools request interception path.
   p.on('pageerror',lambda e:log(e.stack[:1000]))
   p.on('console',lambda m:log(m.text[:600]) if m.type not in ('warning','debug') else None)
   p.on('crash',lambda *_:log('renderer crashed'))
   p.add_init_script('window.bakeMode='+repr(sys.argv[1:] or ['all'])+';')
   p.goto(base,timeout=100000)
   p.wait_for_function('window.complete||window.exportError',timeout=1200000,polling=300)
   err=p.evaluate('window.exportError')
   if err:raise RuntimeError(err)
   b.close()
  log('Raw bytes',[(k,f.tell())for k,f in streams.items()])
 finally:
  for f in streams.values():f.close()
  server.shutdown();server.server_close()
if __name__=='__main__':run()
