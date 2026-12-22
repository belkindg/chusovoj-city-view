#pragma once
#define NOMINMAX
#define WIN32_LEAN_AND_MEAN
#include <windows.h>
#undef far
#undef near
#include <cstdio>
#include <cmath>
#include <algorithm>
#include <cstdint>
#include <cstring>
#include <array>
#include <vector>
#include <string>
#include <unordered_map>
#include <utility>
using u32=uint32_t;
using u16=uint16_t;
using u8=uint8_t;
using u64=uint64_t;
using std::min;
using std::max;
using std::vector;
using std::string;
using std::wstring;
using std::clamp;
constexpr float pi=3.14159265f, deg=pi/180.f;
[[noreturn]] void fail(const char* msg);
static void ensure(bool test,const char* msg){if(!test)fail(msg);}
struct File{
  FILE* f{};
  explicit File(const char* p,const char* mode="rb"){
    f=fopen(p,mode);if(!f)fail(p);
  }
  ~File(){if(f)fclose(f);}
  File(const File&)=delete;
  template<class T> void wr(const T& x){ensure(fwrite(&x,sizeof(x),1,f)==1,"Write error");}
  template<class T> void wr(const vector<T>& v){if(v.size())ensure(fwrite(v.data(),sizeof(T),v.size(),f)==v.size(),"Write error");}
  template<class T> bool next(T &x){return fread(&x,sizeof(T),1,f)==1;}
  template<class T> T get(){T x;ensure(next(x),"Incomplete map");return x;}
  template<class T> void read(vector<T>& v,size_t n){
    ensure(n<134217728,"Map record too large");v.resize(n);
    if(n)ensure(fread(v.data(),sizeof(T),n,f)==n,"Incomplete data");
  }
  wstring text(){u32 n=get<u32>();ensure(n<1024*1024,"Bad text");wstring s(n,L' ');ensure(fread(s.data(),2,n,f)==n,"Short text");return s;}
  void skip(long n){if(n)fseek(f,n,SEEK_CUR);}
};
struct V{
  float x=0,y=0,z=0;
  V operator+(V b)const{return {x+b.x,y+b.y,z+b.z};}
  V operator-(V b)const{return {x-b.x,y-b.y,z-b.z};}
  V operator*(float q)const{return {x*q,y*q,z*q};}
  V operator/(float q)const{return *this*(1/q);}
  float dot(V b)const{return x*b.x+y*b.y+z*b.z;}
  V cross(V b)const{return {y*b.z-z*b.y,z*b.x-x*b.z,x*b.y-y*b.x};}
  float sq()const{return dot(*this);}
  V unit()const{return *this/std::sqrt(max(1e-20f,sq()));}
};
struct Box{
  V lo={1e9,1e9,1e9},hi={-1e9,-1e9,-1e9};
  void add(V p){
    lo={min(p.x,lo.x),min(p.y,lo.y),min(p.z,lo.z)};
    hi={max(p.x,hi.x),max(p.y,hi.y),max(p.z,hi.z)};
  }
  V mid()const{return (lo+hi)*.5f;}
  V size()const{return (hi-lo)*.5f;}
  float sq(V p)const{
    auto d=V{max(0.f,max(lo.x-p.x,p.x-hi.x)),max(0.f,max(lo.y-p.y,p.y-hi.y)),max(0.f,max(lo.z-p.z,p.z-hi.z))};
    return d.sq();
  }
};
struct Vertex{ V p;u32 color,normal,uv; };
static_assert(sizeof(Vertex)==24);
constexpr u32 BASIC=1, TWO=2, WATER=4, BLEND=8, LAND=16, CAST=32, REPEAT=64, OUTER=128, SNOWROOF=256,SNOWAREA=512;
constexpr u32 MIRROR=1024, PLOT_LIGHT=2048, PLOT_LACE=4096, PLOT_GLASS=8192, LOGGIA=16384;
constexpr u32 PADLOCK=32768, FIRST_DOOR=128;
// Imported meshes and terrain have separate inputs. Convert the wallpaper
// flag into per-vertex bit 6 and the reflector into a separate draw batch.
constexpr u32 WALLPAPER_INPUT=16, REFLECTOR_INPUT=128, REFLECTOR_DRAW=1;
constexpr u32 VERSION=0x31485543; // CHU1
struct Chunk{u32 magic=VERSION,vertices=0,indices=0,parts=0;};
struct Part{
  Box box;
  u32 first=0,counts[8]{},tex=0,flags=0,phase=0;
};
struct Tree{V p;float h;u32 tint;};
struct Grove{Box box;u32 start=0,count[5]{};};
struct Grid{
  int w,h;float x,z,step,scale;int a,b,c,d;
  vector<float> val; vector<u8> rgb;
  void read(File& f,bool colour){
    w=f.get<int>();h=f.get<int>();x=f.get<float>();z=f.get<float>();
    step=f.get<float>();scale=f.get<float>();a=f.get<int>();b=f.get<int>();c=f.get<int>();d=f.get<int>();
    ensure(w>=2&&w<6000&&h>=2&&h<6000&&step>0,"Invalid elevation grid");
    f.read(val,size_t(w)*h);
    if(colour)f.read(rgb,size_t(w)*h*3);else f.skip(w*h*3);
    f.skip((-w*h*3)&3);
  }
  float sample(float px,float pz)const{
    float s=clamp((px-x)/step,0.f,w-1.f),t=clamp((pz-z)/step,0.f,h-1.f);
    int i=min(int(s),w-2),j=min(int(t),h-2);
    s-=i;t-=j;
    const float* v=&val[i+j*w];
    if(s+t<=1)return v[0]*(1-s-t)+v[1]*s+v[w]*t;
    return v[w+1]*(s+t-1)+v[w]*(1-s)+v[1]*(1-t);
  }
};
struct Point {
  float x=0,z=0;
  Point operator+(Point b)const{return {x+b.x,z+b.z};}
  Point operator-(Point b)const{return {x-b.x,z-b.z};}
  Point operator*(float t)const{return {x*t,z*t};}
  float dot(Point b)const{return x*b.x+z*b.z;}
  float cross(Point b)const{return x*b.z-z*b.x;}
  float sq()const{return dot(*this);}
  float length()const{return std::sqrt(sq());}
};
inline Point xz(V v){return {v.x,v.z};}
struct Terrain{
  vector<Grid> grids;
  vector<int> which;
  float minX,minZ,maxX,maxZ;
  void init(const char* file,bool colour=false){
    // One base grid plus the local high-resolution patches (32,301 grids
    // for the Usva valley). Both tile indices and the count are stored as int.
    File in(file);int n=in.get<int>();ensure(n>0&&n<=65536,"Invalid elevation count");
    grids.resize(n);for(auto& g:grids)g.read(in,colour);
    auto& m=grids[0];which.resize(m.w*m.h,0);
    minX=m.x;minZ=m.z;maxX=m.x+m.step*(m.w-1);maxZ=m.z+m.step*(m.h-1);
    for(int k=1;k<n;k++){
      auto& g=grids[k];
      ensure(g.a>=0&&g.b>=0&&g.c<m.w&&g.d<m.h&&g.c>g.a&&g.d>g.b,"Outside terrain");
      for(int j=g.b;j<g.d;j++)for(int i=g.a;i<g.c;i++){
        auto& p=which[j*m.w+i];if(!p)p=k;
      }
    }
  }
  float at(float x,float z)const{
    auto& m=grids[0];int i=clamp(int((x-m.x)/m.step),0,m.w-2),j=clamp(int((z-m.z)/m.step),0,m.h-2);
    return grids[which[i+j*m.w]].sample(x,z);
  }
};
static u32 colorOf(int r,int g,int b,int a=255){return clamp(r,0,255)|(clamp(g,0,255)<<8)|(clamp(b,0,255)<<16)|(u32(a)<<24);}
static u32 packedN(V n,int b=0){
  auto s=[](float v){return (int(std::round(clamp(v,-1.f,1.f)*127))&255);};
  return s(n.x)|(s(n.y)<<8)|(s(n.z)<<16)|(u32(b)<<24);
}

