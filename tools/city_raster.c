// Offline, unthreaded rasterizer for the Chusovoy WebGL fallback.
// Build with zig cc -target wasm32-freestanding -O3 -nostdlib -fno-builtin
//   -Wl,--no-entry -Wl,--export-memory -Wl,--strip-all -o city.wasm city_raster.c
// From tools/, embed that binary for normal builds with
// node -e "const f=require('fs'),v=f.readFileSync('city.wasm','base64'); f.writeFileSync('../src/city_raster.js','export default '+JSON.stringify(v)+';')"
// No WASI, file or network imports. The JS adapter owns storage in exported memory.
typedef unsigned int U;
typedef unsigned char Byte;
#define API(name) __attribute__((export_name(#name)))
#define MIN(a,b) __builtin_fminf(a,b)
#define MAX(a,b) __builtin_fmaxf(a,b)
#define ABS(a) __builtin_fabsf(a)
#define SQRT(a) __builtin_sqrtf(a)
#define CLAMP(a,lo,hi) MIN(MAX(a,lo),hi)

extern Byte __heap_base;
API(heap) U heap(void) { return (U)&__heap_base; }

typedef struct { float x,y,z; } V;
typedef struct { float x,y,d,u,v; } Point;
typedef struct { V min,max; } Bounds;
typedef struct { V a,b,c; U rgb; } Face;

static U *pixels;
static float *depth;
static int width, height;
static float sx,sy,near,far,fade;
static float projection[16], object[16], clip[16];
static V sun;
static const U haze = 0xffcdd6c7u;
enum { DOUBLE_SIDE=1, BACK=2, BASIC=4, COLOURED=8, FLIP_Y=16, TEXTURE=32, INSTANCED=64,
       SKIP_DEPTH_WRITE=128, WATER=256, REPEAT=512 };
static int mode,texW,texH;
static U *texture;
static float opacity, alphaTest, minArea;
static V tint;

static inline U channel(float a) { return (U)CLAMP(a+0.5f,0.f,255.f); }
static inline U colour(float r,float g,float b) {
  return channel(r) | (channel(g)<<8) | (channel(b)<<16) | 0xff000000u;
}
static inline U blend(U a,U b,float w) {
  U f=(U)(CLAMP(w,0.f,1.f)*256.f);
  const U mask=0x00ff00ffu;
  U rb=(((a&mask)*(256-f)+(b&mask)*f)>>8)&mask;
  U g=((a&0xff00u)*(256-f)+(b&0xff00u)*f)>>8;
  return 0xff000000u|rb|(g&0xff00u);
}

API(begin) void begin(U *canvas,float *z,int w,int h,float *matrix,float front,float end,
                      float up,float scale,float minFace) {
  width=w; height=h; sx=w*.5f; sy=h*.5f;
  near=front;far=end;fade=1.f/(end*.54f); minArea=minFace;
  pixels=canvas;depth=z;
  for(int i=0;i<16;i++) projection[i]=matrix[i];
  sun=(V){matrix[16],matrix[17],matrix[18]};
  for (int y=0;y<h;y++) {
    float sky=CLAMP(up+(1.f-(y+.5f)/sy)*scale,0.f,1.f);
    U row=blend(haze,0xffd4aa6fu,SQRT(sky));
    for(int x=y*w;x<(y+1)*w;x++) { z[x]=0;canvas[x]=row; }
  }
}

static inline V sub(V a,V b) { return (V){a.x-b.x,a.y-b.y,a.z-b.z}; }
static inline V cross(V a,V b) {
  return (V){a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};
}
static inline float dot(V a,V b) { return a.x*b.x+a.y*b.y+a.z*b.z; }
static inline V rotate(V v) {
  return (V){object[0]*v.x+object[4]*v.y+object[8]*v.z,
             object[1]*v.x+object[5]*v.y+object[9]*v.z,
             object[2]*v.x+object[6]*v.y+object[10]*v.z};
}
static inline Point project(V v) {
  return (Point){clip[0]*v.x+clip[4]*v.y+clip[8]*v.z+clip[12],
                 clip[1]*v.x+clip[5]*v.y+clip[9]*v.z+clip[13],
                 clip[3]*v.x+clip[7]*v.y+clip[11]*v.z+clip[15],0,0};
}
static inline U shade(Face *f,int reverse) {
  float r=tint.x,g=tint.y,b=tint.z;
  if(mode&COLOURED){
    r*= (f->rgb&255)*(1.f/255.f);
    g*= ((f->rgb>>8)&255)*(1.f/255.f);
    b*= ((f->rgb>>16)&255)*(1.f/255.f);
  }
  if(!(mode&BASIC)) {
    V n=cross(rotate(sub(f->b,f->a)),rotate(sub(f->c,f->a)));
    float inv=(reverse?-1.f:1.f)/SQRT(MAX(dot(n,n),1e-30f));
    float day=MAX(0.f, dot(n,sun)*inv), top=n.y*inv;
    r*=SQRT(.46f+.12f*top+.75f*day);
    g*=SQRT(.45f+.18f*top+.56f*day);
    b*=SQRT(.45f+.26f*top+.36f*day);
  }
  return colour(r,g,b);
}

// Linear interpolation along an edge in homogeneous coordinates.
static inline Point cut(Point a, Point b) {
  float t=(near-a.d)/(b.d-a.d);
  return (Point){a.x+t*(b.x-a.x),a.y+t*(b.y-a.y),near,
     a.u+t*(b.u-a.u),a.v+t*(b.v-a.v)};
}
static inline Point screen(Point a) {
  float q=1.f/a.d;
  return (Point){sx+sx*a.x*q,sy-sy*a.y*q,q,a.u*q,a.v*q};
}

static inline U sample(float u,float v,U rgb) {
  if(mode&FLIP_Y)v=1.f-v;
  if(mode&REPEAT){ u-=__builtin_floorf(u); v-=__builtin_floorf(v); }
  int x=(int)CLAMP(u*texW,0.f,texW-1.f);
  int y=(int)CLAMP(v*texH,0.f,texH-1.f);
  U c=texture[y*texW+x];
  U r=((rgb&255)*(c&255)+255)>>8;
  U g=(((rgb>>8)&255)*((c>>8)&255)+255)>>8;
  U b=(((rgb>>16)&255)*((c>>16)&255)+255)>>8;
  return (c&0xff000000u) | r | (g<<8) | (b<<16);
}

// Sample at pixel centres, sharing the same half-open rule across adjacent faces.
// Depth uses 1/w, including for the perspective-correct UV interpolation.
static void raster(Point a,Point b,Point c,Face *f) {
  if(MAX(a.d,MAX(b.d,c.d))<1.f/far)return;
  float det=(b.x-a.x)*(c.y-a.y)-(c.x-a.x)*(b.y-a.y);
  if(ABS(det)<minArea)return;
  if(!(mode&DOUBLE_SIDE) && ((det>0)!=!!(mode&BACK)))return;
  U base=shade(f,det>0);
  Point t;
  if(a.y>b.y){ t=a; a=b; b=t; }
  if(b.y>c.y){ t=b; b=c; c=t; }
  if(a.y>b.y){ t=a; a=b; b=t; }
  int first=(int)CLAMP(__builtin_ceilf(a.y-.5f),0.f,(float)height);
  int last=(int)CLAMP(__builtin_ceilf(c.y-.5f),0.f,(float)height);
  if(first>=last)return;
  float acY=1.f/(c.y-a.y);
  float longX=(c.x-a.x)*acY;
  float inv=1.f/((b.x-a.x)-(b.y-a.y)*longX);
  float zd=(c.d-a.d)*acY, zx=((b.d-a.d)-(b.y-a.y)*zd)*inv;
  float ud=(c.u-a.u)*acY, ux=((b.u-a.u)-(b.y-a.y)*ud)*inv;
  float vd=(c.v-a.v)*acY, vx=((b.v-a.v)-(b.y-a.y)*vd)*inv;
  float abX=(b.x-a.x)/(b.y-a.y), bcX=(c.x-b.x)/(c.y-b.y);
  for (int y=first;y<last;y++) {
    float offset=(y+.5f)-a.y;
    float x0=a.x+offset*longX;
    float x1=y+.5f<b.y ? a.x+offset*abX : b.x+(y+.5f-b.y)*bcX;
    int xl=(int)CLAMP(__builtin_ceilf(MIN(x0,x1)-.5f),0.f,(float)width);
    int xr=(int)CLAMP(__builtin_ceilf(MAX(x0,x1)-.5f),0.f,(float)width);
    if(xl>=xr)continue;
    float q0=a.d+offset*zd, u0=a.u+offset*ud, v0=a.v+offset*vd;
    for (int x=xl;x<xr;x++) {
      int k=y*width+x;
      float dx=(x+.5f)-x0;
      float q=q0+dx*zx;
      if(!(q>depth[k]) || q<1.f/far)continue;
      U rgb=base;
      float alpha=opacity;
      if(mode&TEXTURE){
        rgb=sample((u0+dx*ux)/q,(v0+dx*vx)/q,base);
        alpha*=(rgb>>24)*(1.f/255.f);
        if(alpha<alphaTest || alpha<.015f)continue;
      }
      if(q<fade){
        float fog=(1.f/q-far*.54f)/(far*.46f);
        rgb=blend(rgb,haze,fog*fog*(3.f-2.f*fog));
      }
      pixels[k]=alpha<.998f?blend(pixels[k],rgb,alpha):rgb;
      if(!(mode&SKIP_DEPTH_WRITE))depth[k]=q;
    }
  }
}

static void triangle(Face *f) {
  Point a=project(f->a), b=project(f->b), c=project(f->c);
  if((a.d<near && b.d<near && c.d<near) ||
     (a.d>far && b.d>far && c.d>far) ||
     (a.x>a.d && b.x>b.d && c.x>c.d) || (a.x<-a.d && b.x<-b.d && c.x<-c.d) ||
     (a.y>a.d && b.y>b.d && c.y>c.d) || (a.y<-a.d && b.y<-b.d && c.y<-c.d))return;
  if(mode&TEXTURE) {
    float *uv=(float *)(f+1);
    a.u=uv[0]; a.v=uv[1]; b.u=uv[2]; b.v=uv[3]; c.u=uv[4]; c.v=uv[5];
  }
  if (a.d>=near && b.d>=near && c.d>=near) {
    raster(screen(a),screen(b),screen(c),f);
    return;
  }
  // Clip the crossing polygon instead of dropping large ground triangles underfoot.
  Point src[4]={a,b,c,a}, poly[4];
  int n=0;
  for (int i=0;i<3;i++) {
    if(src[i].d>=near)poly[n++]=screen(src[i]);
    if((src[i].d>=near)!=(src[i+1].d>=near))poly[n++]=screen(cut(src[i],src[i+1]));
  }
  if(n>=3)raster(poly[0],poly[1],poly[2],f);
  if(n==4)raster(poly[0],poly[2],poly[3],f);
}

static void multiply(float *out,const float *a,const float *b) {
  for (int j=0;j<16;j+=4) for(int i=0;i<4;i++)
    out[j+i]=a[i]*b[j]+a[4+i]*b[j+1]+a[8+i]*b[j+2]+a[12+i]*b[j+3];
}

// Consecutive faces normally describe a single building, section of track or
// strip of terrain. Cull whole batches before sending individual vertices.
enum { BLOCK=64 };
static inline void include(Bounds *b,V p) {
  b->min.x=MIN(b->min.x,p.x);b->min.y=MIN(b->min.y,p.y);b->min.z=MIN(b->min.z,p.z);
  b->max.x=MAX(b->max.x,p.x);b->max.y=MAX(b->max.y,p.y);b->max.z=MAX(b->max.z,p.z);
}
API(prepare) void prepare(Byte *data,int count,int step) {
  Bounds *b=(Bounds *)(data+count*step);
  for(int i=0;i<count;i+=BLOCK,b++) {
    Face *f=(Face *)(data+i*step);
    b->min=b->max=f->a;
    for(int j=i;j<count && j<i+BLOCK;j++) {
      f=(Face *)(data+j*step);
      include(b,f->a);include(b,f->b);include(b,f->c);
    }
    V c=sub(b->max,b->min);
    b->max=(V){c.x*.5f,c.y*.5f,c.z*.5f};
    b->min=(V){b->min.x+b->max.x,b->min.y+b->max.y,b->min.z+b->max.z};
  }
}
static inline int visible(Bounds *b) {
  Point p=project(b->min);
  V half=b->max;
  float r=ABS(clip[3])*half.x+ABS(clip[7])*half.y+ABS(clip[11])*half.z;
  if(p.d+r<near || p.d-r>far)return 0;
  float x=ABS(clip[0])*half.x+ABS(clip[4])*half.y+ABS(clip[8])*half.z;
  float y=ABS(clip[1])*half.x+ABS(clip[5])*half.y+ABS(clip[9])*half.z;
  if(ABS(p.x)>p.d+r+x || ABS(p.y)>p.d+r+y)return 0;
  return p.d<=r || ((x+r)*sx+(y+r)*sy)>.38f*(p.d-r);
}

API(draw) void draw(Byte *data,int count,float *params,int flags,U *tex,int tw,int th,
                    float *instances,float *colours,int n) {
  mode=flags; texture=tex;texW=tw;texH=th;
  int step=mode&TEXTURE?64:40;
  opacity=params[19];alphaTest=params[20];
  for (int k=0;k<n;k++) {
    if(mode&INSTANCED)multiply(object,params,instances+k*16);
    else for(int i=0;i<16;i++)object[i]=params[i];
    multiply(clip,projection,object);
    tint=(V){params[16],params[17],params[18]};
    if(colours) {
      tint.x*=SQRT(MAX(colours[3*k],0.f));
      tint.y*=SQRT(MAX(colours[3*k+1],0.f));
      tint.z*=SQRT(MAX(colours[3*k+2],0.f));
    }
    Bounds *boxes=(Bounds *)(data+count*step);
    for(int i=0;i<count;i+=BLOCK,boxes++){
      if(!visible(boxes))continue;
      for(int j=i;j<count && j<i+BLOCK;j++)triangle((Face *)(data+j*step));
    }
  }
}
