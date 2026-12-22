#include "gpu.hpp"
[[noreturn]] void fail(const char* s){fprintf(stderr,"Error: %s\n",s);exit(3);}
void report(const char* fmt,...){printf("%.3f ",seconds());va_list a;va_start(a,fmt);vprintf(fmt,a);va_end(a);puts("");fflush(stdout);}
int main(int argc,char**argv){
  HWND window=CreateWindowW(L"STATIC",L"",WS_OVERLAPPEDWINDOW,0,0,1008,492,0,0,GetModuleHandleW(nullptr),0);
  ensure(window,"Window");GPU gpu;City c;Camera cam;Options op;
  gpu.device(window,1008,492);
  gpu.init();report("Ready");
  if(argc>1&&strcmp(argv[1],"init")==0)return 0;
  Terrain t;t.init("raster.raw");
  gpu.loadChunks(c,"land.bin");gpu.loadChunks(c,"hills.bin");gpu.loadTrees(c);
  if(argc>1){
    gpu.loadTextures(c);
    if(GetFileAttributesA("addtex.raw")!=INVALID_FILE_ATTRIBUTES)gpu.loadTextures(c,"addtex.raw");
    gpu.loadChunks(c,"town.bin");
    if(GetFileAttributesA("extras.bin")!=INVALID_FILE_ATTRIBUTES)gpu.loadChunks(c,"extras.bin");
  }
  report("Loaded %zu MB",c.bytes>>20);
  auto pose=[&](const char* file,float x,float z,float yaw,float pitch,float fov,float lift){
    float y=t.at(x,z);
    cam={{x,y+lift,z},yaw*deg,pitch*deg,fov};
    gpu.draw(c,cam,op,y,1);
    gpu.capture(file);
    report("%s sky height %.2f tris %u drawCalls %u",file,cam.eye.y,gpu.triangles,gpu.calls);
  };
  pose("valley.bmp",185,1040,16,-10,57,218);
  pose("square.bmp",16.5f,-1425.5f,253,-2.5f,64,1.7f);
  pose("ridge.bmp",-2328,-6860,75,-2,44,88);
  pose("river.bmp",762,489,292,-6,54,86);
  double t0=seconds();
  for(int k=0;k<120;k++){
    cam.heading+=deg*.42f;gpu.draw(c,cam,op,0,1);
  }
  gpu.capture("end.bmp");report("Render FPS %.2f",120/(seconds()-t0));
}
