#pragma once
#include "format.hpp"
#include "shaders.hpp"
#include "motion.hpp"
#include <d3d11.h>
#include <dxgi1_6.h>
#include <d3dcompiler.h>
#include <d2d1_1.h>
#include <dwrite.h>
#include <wincodec.h>
#include <shellapi.h>
#include <chrono>
#include <cstddef>
#include <atomic>
#include <thread>
#include <functional>
#include <mutex>
#include <deque>
extern "C" {__declspec(dllexport) DWORD NvOptimusEnablement=1; __declspec(dllexport) DWORD AmdPowerXpressRequestHighPerformance=1;}
void report(const char* fmt,...);
#include "newtown_trees.hpp"
static double seconds(){
  using namespace std::chrono;
  static const auto zero=steady_clock::now();
  return duration<double>(steady_clock::now()-zero).count();
}
static void check(HRESULT h,const char* what){
  if(FAILED(h)){char msg[256];snprintf(msg,sizeof(msg),"%s (0x%08x)",what,(unsigned)h);fail(msg);}
}
template<class T>class Ptr{
  T* p=nullptr;
public:
  Ptr()=default;
  Ptr(const Ptr&)=delete;
  Ptr& operator=(const Ptr&)=delete;
  Ptr(Ptr&& v)noexcept:p(std::exchange(v.p,nullptr)){}
  Ptr& operator=(Ptr&& v)noexcept{clear();p=std::exchange(v.p,nullptr);return *this;}
  ~Ptr(){clear();}
  T* operator->()const{return p;}
  operator T*()const{return p;}
  T* get()const{return p;}
  T** out(){clear();return &p;}
  T*const* addr()const{return &p;}
  void clear(){if(p)p->Release();p=nullptr;}
};
using Buf=Ptr<ID3D11Buffer>;
using Tex=Ptr<ID3D11Texture2D>;
using Image=Ptr<ID3D11ShaderResourceView>;
using VS=Ptr<ID3D11VertexShader>;
using PS=Ptr<ID3D11PixelShader>;
#include "woodland.hpp"
#include "newtown_verge.hpp"
#include "understory.hpp"
#include "regrowth.hpp"
using Layout=Ptr<ID3D11InputLayout>;
using Raster=Ptr<ID3D11RasterizerState>;
struct Four{V xyz;float w=0;};
struct Frame{
  Four eye,side,up,view,sun,fog,sx,sy,sz,center,mirrorCenter,mirrorScale,roomEye,verge,outdoor;
};
struct Surface{
  u32 flags=0,texture=0,level=0,pad=0;
  bool operator==(const Surface&)const=default;
};
struct Camera{
  V eye;float heading=0,pitch=0,fov=64;
  V ahead()const{return {sinf(heading)*cosf(pitch),sinf(pitch),-cosf(heading)*cosf(pitch)};}
  V side()const{return {cosf(heading),0,sinf(heading)};}
};
struct Plane{
  V n,ab;float d;
  void set(V v,V anchor,float offset=0){n=v;ab={fabsf(v.x),fabsf(v.y),fabsf(v.z)};d=offset-anchor.dot(v);}
  bool outside(V mid,V radius)const{return mid.dot(n)+radius.dot(ab)+d<0;}
};
struct Clip{
  Plane plane[6];
  struct Opening {Plane edge[4];};
  std::array<Opening,11> openings;
  V indoorEye;
  int count=-1;
  void perspective(const Frame& v,float farLimit){
    V f=v.view.xyz,s=v.side.xyz*v.side.w,u=v.up.xyz*v.up.w;
    plane[0].set(f+s,v.eye.xyz);plane[1].set(f-s,v.eye.xyz);
    plane[2].set(f+u,v.eye.xyz);plane[3].set(f-u,v.eye.xyz);
    plane[4].set(f,v.eye.xyz,-.04f);plane[5].set(f*(-1),v.eye.xyz,farLimit);
  }
  void shadow(const Frame& v){
    int i=0;for(auto a:{v.sx,v.sy,v.sz}){
      float half=(i==4?.5f:1.f)/a.w;
      plane[i++].set(a.xyz,v.center.xyz,half);plane[i++].set(a.xyz*(-1),v.center.xyz,half);
    }
  }
  bool inView(const Box& b)const{
    V m=b.mid(),s=b.size();
    for(auto& p:plane)if(p.outside(m,s))return false;return true;
  }
  // A ray to the distant town must leave the house through one of its
  // openings. Never shorten the view along those rays. Keep nearby plot
  // geometry, shadows, the balcony and the reflected camera unrestricted.
  void indoors(const Frame& frame,V local,float c,float s){
    bool ground=local.y>.74f&&local.y<2.78f&&fabsf(local.x)<3.60f&&local.z> -2.14f&&
                 local.z<(local.x< -2.f?3.60f:2.13f);
    bool upper=local.y>3.10f&&local.y<4.96f&&local.x> -1.74f&&local.x<1.10f&&
                local.z> -1.20f&&local.z<2.10f;
    if(!ground&&!upper)return;
    indoorEye=frame.eye.xyz;count=0;
    auto world=[&](V p){p=p-local;return V{c*p.x+s*p.z,p.y,c*p.z-s*p.x};};
    auto add=[&](bool side,float fixed,float a,float b,float y,float top){
      auto corner=[&](float u,float h){return world(side?V{fixed,h,u}:V{u,h,fixed});};
      // Include the thickness of the frame and the window reveal.
      a-=.13f;b+=.13f;y-=.11f;top+=.11f;
      V q[]={corner(a,y),corner(b,y),corner(b,top),corner(a,top)};
      Box pane;for(V p:q)pane.add(indoorEye+p);
      if(!inView(pane))return;
      auto& opening=openings[count++];
      V center=q[0]+q[2];
      for(int i=0;i<4;i++){
        V n=q[i].cross(q[(i+1)%4]).unit();
        opening.edge[i].set(n.dot(center)<0?n*(-1):n,indoorEye,.14f);
      }
    };
    // Exterior windows, ventilation pane and both doors of plot 19.
    add(false,-2.25f,-.63f,.57f,1.598f,2.652f);
    add(false,-2.25f,1.92f,3.12f,1.598f,2.652f);
    add(false,-2.25f,-2.59f,-2.42f,2.368f,2.538f);
    add(true,3.73f,-.93f,.27f,1.598f,2.652f);
    add(true,-3.73f,-1.31f,-.91f,1.688f,2.118f);
    add(true,-3.73f,1.69f,3.21f,1.445f,2.58f);
    add(false,3.75f,-3.45f,-2.25f,1.445f,2.58f);
    add(true,-1.97f,2.61f,3.40f,.67f,2.65f);
    add(false,2.25f,-.80f,.3f,3.83f,4.85f);
    add(false,-1.32f,-1.15f,-.11f,3.798f,4.798f);
    add(false,-1.32f,.308f,1.046f,3.f,4.91f);
  }
  bool sees(const Box& b)const{
    if(!inView(b))return false;
    if(count<0||b.sq(indoorEye)<11*11)return true;
    V mid=b.mid(),radius=b.size();
    for(int i=0;i<count;i++){
      auto& e=openings[i].edge;
      if(!e[0].outside(mid,radius)&&!e[1].outside(mid,radius)&&
         !e[2].outside(mid,radius)&&!e[3].outside(mid,radius))return true;
    }
    return false;
  }
};
struct Batch{
  Buf vertex,index;
  vector<Part> parts;
  struct LightSlot{u32 base,finish;};
  vector<LightSlot> lights;
  Box box;
  UINT stride=sizeof(Vertex);
  vector<int> bases;
  vector<u32> detail;
  int base(const Part& p)const{return bases.empty()?0:bases[&p-parts.data()];}
  static constexpr UINT plainStride=offsetof(Vertex,uv);
  static bool plain(const vector<Vertex>& v){
    return std::all_of(v.begin(),v.end(),[](const Vertex& x){return x.uv==0;});
  }

  // If every TEXCOORD is zero, compact just the upload copy. No other
  // attribute is converted, including the material bits in the normal.
  void packVertices(vector<Vertex>& vertices){
    if(!plain(vertices))return;
    auto* dst=reinterpret_cast<u8*>(vertices.data());
    for(size_t i=1;i<vertices.size();i++)memmove(dst+i*plainStride,&vertices[i],plainStride);
    stride=plainStride;
  }

  // Rebase each part (including both land LODs) without moving triangles.
  // Interior lighting uses the original part, first index and primitive ID.
  // Keep the entire batch R32 if even one range needs it.
  bool packIndices(const vector<u32>& indices,size_t vertexCount,vector<u16>& packed){
    vector<int> offsets(parts.size());
    size_t first=0;
    for(size_t i=0;i<parts.size();i++){
      const auto& p=parts[i];
      const size_t end=i+1<parts.size()?parts[i+1].first:indices.size();
      const size_t count=p.flags&LAND?size_t(p.counts[0])+p.counts[1]:*std::max_element(p.counts,p.counts+8);
      if(p.first!=first||end<=first||end>indices.size()||count>end-first)return false;
      u32 lo=indices[first],hi=lo;
      for(size_t k=first+1;k<end;k++){lo=min(lo,indices[k]);hi=max(hi,indices[k]);}
      if(hi>=vertexCount||hi-lo>=65535)return false;
      offsets[i]=int(lo);
      first=end;
    }
    if(first!=indices.size())return false;
    packed.resize(indices.size());
    for(size_t i=0;i<parts.size();i++){
      const size_t end=i+1<parts.size()?parts[i+1].first:indices.size();
      for(size_t k=parts[i].first;k<end;k++)packed[k]=u16(indices[k]-offsets[i]);
    }
    bases=std::move(offsets);
    return true;
  }
};
#include "terrain_pages.hpp"
struct TreeMesh {Buf data;int n=0;};
struct City{
  vector<Batch> buffers;
  TerrainPages land;
  Box hallMirror;
  vector<Image> textures;
  vector<Grove> groups;
  StreetClusters streets;
  vector<Tree> stands;
  Buf trees;
  size_t bytes=0;
};
// Bits 0..7 belong to the park, shops and ski season. Room IDs use 256-wide steps.
inline constexpr u32 historicEast=0x100000u, modernEast=0x200000u, eastMask=historicEast|modernEast;
struct Options {
  float range=20000,details=1;
  int shadows=1;
  u32 phase=1|32|64|historicEast,room=0;
  bool active(u32 part)const{
    return room?part==room:part==0||((part<256||part==historicEast||part==modernEast)&&!!(phase&part));
  }
};
#include "transit.hpp"
struct GPU{
  Ptr<IDXGIFactory1> factory;
  Ptr<ID3D11Device> dev;
  Ptr<ID3D11DeviceContext> ctx;
  Ptr<IDXGISwapChain> swap;
  Ptr<ID3D11RenderTargetView> target;
  Ptr<ID3D11RenderTargetView> finalColor;
  Image cameraDepth,roomColor;
  Tex beforeLens;
  Ptr<ID3D11DepthStencilView> depth,shadow;
  Ptr<ID3D11DepthStencilState> closer,farther,translucent;
  Ptr<ID3D11SamplerState> clampTex,wrapTex,compare,mirrorTex;
  Ptr<ID3D11BlendState> mixing;
  Image depthMap,reflection,chartIndex,coordinates,illumination;
  Image houseCubes;
  Buf roomVolumes;
  Ptr<ID3D11RenderTargetView> mirrorTarget;
  Ptr<ID3D11DepthStencilView> mirrorDepth;
  Tex back,multisampled;
  UINT samples=1;
  VS sceneVS,treesVS,treeDepth,sceneDepth,skyVS,movingVS,movingDepth,steamVS;
  PS scenePS,roomPS,skyPS,steamPS,lensPS;
  Motion motion;
  #include "coaches.hpp"
  Buf poses,particles;
  bool animating=false,nearDoors=false;
  bool moves(u32 flags)const{
    const u32 slot=flags>>24;
    return slot>=FIRST_DOOR ? nearDoors && slot-FIRST_DOOR<motion.doors.size() : slot && animating;
  }
  float shadowTime=-1;
  Layout sceneLayout,plainLayout,treeLayout;
  Buf uniforms,material,zeroUV;
  Raster twoSide,bias;
  TreeMesh crowns[3],streetTree[8];
  Image leafMasks;
  StreetVerge grass;
  ForestSurvey forest;
  Understory wild;
  ShortCanopy young;
  Image coverMap;
  std::array<vector<Tree>,9> bySpecies;
  Buf localTrees;size_t localCapacity=0;
  VS branchVS,branchDepth;
  PS branchPS,branchShade,streetLens;
  Ptr<ID3D11BlendState> coverage;
  wstring gpuName;
  int w=0,h=0;
  u32 calls=0,triangles=0;
  bool warp=false,flip=false;
  float lastShadowSize=-1;
  u32 lastMask=0;
  Frame v;
  Surface last;
  static constexpr int smap=2048;
  void device(HWND window,int width,int height,int adapter=-1,bool software=false){
    check(CreateDXGIFactory1(__uuidof(IDXGIFactory1),(void**)factory.out()),"DXGI");
    struct Device {UINT index;size_t vram;};
    vector<Device> candidates;
    for(UINT i=0;!software;i++){
      Ptr<IDXGIAdapter1> a;
      if(FAILED(factory->EnumAdapters1(i,a.out())))break;
      DXGI_ADAPTER_DESC1 d{};a->GetDesc1(&d);
      if(!(d.Flags&DXGI_ADAPTER_FLAG_SOFTWARE))candidates.push_back({i,d.DedicatedVideoMemory});
    }
    std::stable_sort(candidates.begin(),candidates.end(),[&](const auto& a,const auto& b){
      if(a.index==b.index)return false;
      if(int(a.index)==adapter||int(b.index)==adapter)return int(a.index)==adapter;
      return a.vram>b.vram;
    });
    D3D_FEATURE_LEVEL level=D3D_FEATURE_LEVEL_11_0;
    for(auto opt:candidates){
      Ptr<IDXGIAdapter1> a;factory->EnumAdapters1(opt.index,a.out());
      if(SUCCEEDED(D3D11CreateDevice(a,D3D_DRIVER_TYPE_UNKNOWN,nullptr,D3D11_CREATE_DEVICE_BGRA_SUPPORT,&level,1,D3D11_SDK_VERSION,dev.out(),nullptr,ctx.out()))){
        DXGI_ADAPTER_DESC1 d{};a->GetDesc1(&d);gpuName=d.Description;
        report("Device %d %ls %zu MiB",opt.index,d.Description,opt.vram>>20);
        break;
      }
    }
    if(!dev){
      check(D3D11CreateDevice(nullptr,D3D_DRIVER_TYPE_WARP,nullptr,D3D11_CREATE_DEVICE_BGRA_SUPPORT,&level,1,D3D11_SDK_VERSION,dev.out(),nullptr,ctx.out()),"Direct3D 11");
      gpuName=L"Microsoft WARP";warp=true;
    }
    DXGI_SWAP_CHAIN_DESC s{};
    s.BufferDesc.Width=width;s.BufferDesc.Height=height;s.BufferDesc.Format=DXGI_FORMAT_B8G8R8A8_UNORM;
    s.BufferUsage=DXGI_USAGE_RENDER_TARGET_OUTPUT;s.SampleDesc.Count=1;s.BufferCount=2;s.OutputWindow=window;s.Windowed=TRUE;
    s.SwapEffect=DXGI_SWAP_EFFECT_FLIP_DISCARD;
    HRESULT hr=factory->CreateSwapChain(dev,&s,swap.out());flip=SUCCEEDED(hr);
    if(!flip){
      s.SwapEffect=DXGI_SWAP_EFFECT_DISCARD;
      check(factory->CreateSwapChain(dev,&s,swap.out()),"Window presentation");
    }
    factory->MakeWindowAssociation(window,DXGI_MWA_NO_ALT_ENTER|DXGI_MWA_NO_WINDOW_CHANGES);
    UINT q=0,qz=0;
    dev->CheckMultisampleQualityLevels(DXGI_FORMAT_B8G8R8A8_UNORM,4,&q);
    dev->CheckMultisampleQualityLevels(DXGI_FORMAT_D32_FLOAT,4,&qz);
    if(q&&qz&&!warp)samples=4;
    resize(width,height);
  }
  void resize(int width,int height){
    if(width<1||height<1)return;
    ctx->OMSetRenderTargets(0,nullptr,nullptr);
    if(w){
      back.clear();target.clear();depth.clear();multisampled.clear();
      finalColor.clear();cameraDepth.clear();beforeLens.clear();roomColor.clear();
      check(swap->ResizeBuffers(0,width,height,DXGI_FORMAT_UNKNOWN,0),"Window resize");
    }
    w=width;h=height;
    check(swap->GetBuffer(0,__uuidof(ID3D11Texture2D),(void**)back.out()),"Back buffer");
    D3D11_TEXTURE2D_DESC d{}; d.Width=w;d.Height=h;d.MipLevels=1;d.ArraySize=1;
    d.SampleDesc.Count=samples;d.Format=DXGI_FORMAT_B8G8R8A8_UNORM;d.BindFlags=D3D11_BIND_RENDER_TARGET;
    if(samples>1)check(dev->CreateTexture2D(&d,nullptr,multisampled.out()),"Multisampling");
    check(dev->CreateRenderTargetView(samples>1?multisampled.get():back.get(),nullptr,target.out()),"Color buffer");
    d.Format=DXGI_FORMAT_R32_TYPELESS;
    d.BindFlags=D3D11_BIND_DEPTH_STENCIL|D3D11_BIND_SHADER_RESOURCE;
    Tex z;check(dev->CreateTexture2D(&d,nullptr,z.out()),"Depth");
    D3D11_DEPTH_STENCIL_VIEW_DESC dv{};dv.Format=DXGI_FORMAT_D32_FLOAT;
    dv.ViewDimension=samples>1?D3D11_DSV_DIMENSION_TEXTURE2DMS:D3D11_DSV_DIMENSION_TEXTURE2D;
    check(dev->CreateDepthStencilView(z,&dv,depth.out()),"Depth view");
    D3D11_SHADER_RESOURCE_VIEW_DESC srv{};srv.Format=DXGI_FORMAT_R32_FLOAT;
    srv.ViewDimension=samples>1?D3D11_SRV_DIMENSION_TEXTURE2DMS:D3D11_SRV_DIMENSION_TEXTURE2D;
    if(samples==1)srv.Texture2D.MipLevels=1;
    check(dev->CreateShaderResourceView(z,&srv,cameraDepth.out()),"Depth samples");
  }
  Buf makeBuffer(UINT bind,size_t size,const void* data){
    ensure(size>0&&size<=512*1024*1024,"Buffer size");
    D3D11_BUFFER_DESC d{};d.BindFlags=bind;d.ByteWidth=(UINT)size;
    d.Usage=data?D3D11_USAGE_IMMUTABLE:D3D11_USAGE_DYNAMIC;
    d.CPUAccessFlags=data?0:D3D11_CPU_ACCESS_WRITE;
    D3D11_SUBRESOURCE_DATA src{};src.pSysMem=data;
    Buf r;check(dev->CreateBuffer(&d,data?&src:nullptr,r.out()),"GPU buffer");return r;
  }
  template<class T>void send(const Buf& dst,const T& a){
    D3D11_MAPPED_SUBRESOURCE mapped{};
    check(ctx->Map(dst,0,D3D11_MAP_WRITE_DISCARD,0,&mapped),"Frame upload");
    memcpy(mapped.pData,&a,sizeof(T));ctx->Unmap(dst,0);
  }
  Ptr<ID3DBlob> compile(const char* entry,const char* profile){
    Ptr<ID3DBlob> code,problem;
    auto hr=D3DCompile(worldShader,strlen(worldShader),"Chusovoy",nullptr,nullptr,entry,profile,
      D3DCOMPILE_OPTIMIZATION_LEVEL3|D3DCOMPILE_ENABLE_STRICTNESS,0,code.out(),problem.out());
    if(FAILED(hr))fail(problem?(const char*)problem->GetBufferPointer():entry);
    return code;
  }
  void init(){
    motion.load();loadCoaches();
    poses=makeBuffer(D3D11_BIND_CONSTANT_BUFFER,sizeof(motion.poses),nullptr);
    particles=makeBuffer(D3D11_BIND_CONSTANT_BUFFER,sizeof(motion.visible),nullptr);
    uniforms=makeBuffer(D3D11_BIND_CONSTANT_BUFFER,sizeof(Frame),nullptr);
    material=makeBuffer(D3D11_BIND_CONSTANT_BUFFER,sizeof(Surface),nullptr);
    const D3D11_INPUT_ELEMENT_DESC attrs[]={
      {"POSITION",0,DXGI_FORMAT_R32G32B32_FLOAT,0,0,D3D11_INPUT_PER_VERTEX_DATA,0},
      {"COLOR",0,DXGI_FORMAT_R8G8B8A8_UNORM,0,12,D3D11_INPUT_PER_VERTEX_DATA,0},
      {"NORMAL",0,DXGI_FORMAT_R8G8B8A8_SNORM,0,16,D3D11_INPUT_PER_VERTEX_DATA,0},
      {"TEXCOORD",0,DXGI_FORMAT_R16G16_FLOAT,0,20,D3D11_INPUT_PER_VERTEX_DATA,0}};
    const D3D11_INPUT_ELEMENT_DESC leaves[]={
      {"POSITION",0,DXGI_FORMAT_R32G32B32_FLOAT,0,0,D3D11_INPUT_PER_VERTEX_DATA,0},
      {"NORMAL",0,DXGI_FORMAT_R32G32B32A32_FLOAT,0,12,D3D11_INPUT_PER_VERTEX_DATA,0},
      {"INSTANCE",0,DXGI_FORMAT_R32G32B32A32_FLOAT,1,0,D3D11_INPUT_PER_INSTANCE_DATA,1},
      {"INSTANCE",1,DXGI_FORMAT_R8G8B8A8_UNORM,1,16,D3D11_INPUT_PER_INSTANCE_DATA,1}};
    auto vs=[&](const char* name,VS& dest,Layout* layout=nullptr,const D3D11_INPUT_ELEMENT_DESC* elements=nullptr){
      auto b=compile(name,"vs_5_0");auto p=b->GetBufferPointer();auto n=b->GetBufferSize();
      check(dev->CreateVertexShader(p,n,nullptr,dest.out()),name);
      if(layout)check(dev->CreateInputLayout(elements,4,p,n,layout->out()),"Shader input");
      if(layout==&sceneLayout){
        D3D11_INPUT_ELEMENT_DESC plain[]={attrs[0],attrs[1],attrs[2],attrs[3]};
        plain[3].InputSlot=1;plain[3].AlignedByteOffset=0;
        check(dev->CreateInputLayout(plain,4,p,n,plainLayout.out()),"Plain model input");
        const u32 zero=0;
        zeroUV=makeBuffer(D3D11_BIND_VERTEX_BUFFER,sizeof(zero),&zero);
      }
    };
    auto ps=[&](const char* name,PS& dest){
      auto b=compile(name,"ps_5_0");check(dev->CreatePixelShader(b->GetBufferPointer(),b->GetBufferSize(),nullptr,dest.out()),name);
    };
    vs("coachVS",coachVS);
    vs("sceneVS",sceneVS,&sceneLayout,attrs); vs("treeVS",treesVS,&treeLayout,leaves);
    vs("groundGrowthVS",wild.vertex);vs("vergeVS",grass.vertex);ps("vergePS",grass.pixel);
    vs("branchVS",branchVS);vs("branchDepth",branchDepth);
    ps("branchPS",branchPS);ps("branchShade",branchShade);
    vs("modelDepth",sceneDepth);vs("treeDepth",treeDepth);vs("skyVS",skyVS);
    ps("scenePS",scenePS);ps("skyPS",skyPS);
    ps("roomPS",roomPS);ps("lensPS",lensPS);ps("streetLens",streetLens);
    vs("movingVS",movingVS);vs("movingDepth",movingDepth);vs("steamVS",steamVS);ps("steamPS",steamPS);
    D3D11_RASTERIZER_DESC raster{};raster.FillMode=D3D11_FILL_SOLID;raster.CullMode=D3D11_CULL_NONE;
    raster.FrontCounterClockwise=TRUE;raster.DepthClipEnable=TRUE;raster.MultisampleEnable=TRUE;
    check(dev->CreateRasterizerState(&raster,twoSide.out()),"Rasterizer");
    raster.SlopeScaledDepthBias=1.12f;raster.DepthBias=250;raster.DepthBiasClamp=.00064f;
    check(dev->CreateRasterizerState(&raster,bias.out()),"Shadow rasterizer");
    D3D11_DEPTH_STENCIL_DESC z{};z.DepthEnable=TRUE;z.DepthWriteMask=D3D11_DEPTH_WRITE_MASK_ALL;
    z.DepthFunc=D3D11_COMPARISON_GREATER_EQUAL;
    check(dev->CreateDepthStencilState(&z,closer.out()),"Reversed Z");
    z.DepthWriteMask=D3D11_DEPTH_WRITE_MASK_ZERO;
    check(dev->CreateDepthStencilState(&z,translucent.out()),"Transparent Z");
    z.DepthWriteMask=D3D11_DEPTH_WRITE_MASK_ALL;z.DepthFunc=D3D11_COMPARISON_LESS_EQUAL;
    check(dev->CreateDepthStencilState(&z,farther.out()),"Light Z");
    D3D11_BLEND_DESC blend{};auto& r=blend.RenderTarget[0];
    r.BlendEnable=TRUE;r.SrcBlend=D3D11_BLEND_SRC_ALPHA;r.DestBlend=D3D11_BLEND_INV_SRC_ALPHA;r.BlendOp=D3D11_BLEND_OP_ADD;
    r.SrcBlendAlpha=D3D11_BLEND_ONE;r.DestBlendAlpha=D3D11_BLEND_INV_SRC_ALPHA;r.BlendOpAlpha=D3D11_BLEND_OP_ADD;
    r.RenderTargetWriteMask=D3D11_COLOR_WRITE_ENABLE_ALL;
    check(dev->CreateBlendState(&blend,mixing.out()),"Blend state");
    blend.AlphaToCoverageEnable=TRUE;r.BlendEnable=FALSE;
    check(dev->CreateBlendState(&blend,coverage.out()),"Leaf coverage");
    D3D11_SAMPLER_DESC s{};s.Filter=D3D11_FILTER_ANISOTROPIC;s.MaxAnisotropy=4;s.MaxLOD=D3D11_FLOAT32_MAX;s.ComparisonFunc=D3D11_COMPARISON_ALWAYS;
    s.AddressU=s.AddressV=s.AddressW=D3D11_TEXTURE_ADDRESS_CLAMP;
    check(dev->CreateSamplerState(&s,clampTex.out()),"Texture sampler");
    s.AddressU=s.AddressV=s.AddressW=D3D11_TEXTURE_ADDRESS_WRAP;
    check(dev->CreateSamplerState(&s,wrapTex.out()),"Texture sampler");
    s.AddressU=s.AddressV=s.AddressW=D3D11_TEXTURE_ADDRESS_MIRROR;
    s.MaxAnisotropy=8;
    check(dev->CreateSamplerState(&s,mirrorTex.out()),"Mirrored photo sampler");
    s.Filter=D3D11_FILTER_COMPARISON_MIN_MAG_LINEAR_MIP_POINT;
    s.AddressU=s.AddressV=s.AddressW=D3D11_TEXTURE_ADDRESS_CLAMP;s.ComparisonFunc=D3D11_COMPARISON_LESS_EQUAL;
    check(dev->CreateSamplerState(&s,compare.out()),"Shadow sampler");
    D3D11_TEXTURE2D_DESC d{};d.Width=d.Height=smap;d.MipLevels=1;d.ArraySize=1;d.SampleDesc.Count=1;
    d.Format=DXGI_FORMAT_R32_TYPELESS;d.BindFlags=D3D11_BIND_DEPTH_STENCIL|D3D11_BIND_SHADER_RESOURCE;
    Tex zbuf;check(dev->CreateTexture2D(&d,nullptr,zbuf.out()),"Light buffer");
    D3D11_DEPTH_STENCIL_VIEW_DESC desc{};desc.Format=DXGI_FORMAT_D32_FLOAT;desc.ViewDimension=D3D11_DSV_DIMENSION_TEXTURE2D;
    check(dev->CreateDepthStencilView(zbuf,&desc,shadow.out()),"Shadow view");
    D3D11_SHADER_RESOURCE_VIEW_DESC sd{};sd.Format=DXGI_FORMAT_R32_FLOAT;sd.ViewDimension=D3D11_SRV_DIMENSION_TEXTURE2D;sd.Texture2D.MipLevels=1;
    check(dev->CreateShaderResourceView(zbuf,&sd,depthMap.out()),"Shadow map");
    for(int i=0;i<3;i++)makeTree(i);
  }

  void loadVerges(City& city){
    if(GetFileAttributesW(L"verge.bin")==INVALID_FILE_ATTRIBUTES)return;
    auto& g=grass;
    File file("verge.bin");
    ensure(file.get<u32>()==0x31564743,"Ground cover format");
    g.w=file.get<int>();g.h=file.get<int>();
    g.x0=file.get<float>();g.z0=file.get<float>();g.step=file.get<float>();
    constexpr int maxSide=D3D11_REQ_TEXTURE2D_U_OR_V_DIMENSION;
    ensure(g.w>0&&g.w<=maxSide&&g.h>0&&g.h<=maxSide&&g.step>.04f,"Ground cover size");
    file.read(g.open,g.w*g.h);
    v.verge={{g.x0,g.z0,1/(g.step*g.w)},1/(g.step*g.h)};
    D3D11_TEXTURE2D_DESC d{};d.Width=g.w;d.Height=g.h;d.ArraySize=d.MipLevels=d.SampleDesc.Count=1;
    d.Format=DXGI_FORMAT_R8G8_UNORM;d.Usage=D3D11_USAGE_IMMUTABLE;d.BindFlags=D3D11_BIND_SHADER_RESOURCE;
    D3D11_SUBRESOURCE_DATA raw{};raw.pSysMem=g.open.data();raw.SysMemPitch=g.w*2;
    Tex image;check(dev->CreateTexture2D(&d,&raw,image.out()),"Pavement mask");
    check(dev->CreateShaderResourceView(image,nullptr,g.field.out()),"Grass cover");
    auto geometry=g.makePatch();
    g.blades=makeBuffer(D3D11_BIND_VERTEX_BUFFER,g.count*sizeof(TwigPoint),geometry.data());
    g.sprouts=makeBuffer(D3D11_BIND_VERTEX_BUFFER,g.capacity*sizeof(Tree),nullptr);
    city.bytes+=g.open.size()*2+g.capacity*sizeof(Tree);
    report("Verge: %d x %d, step %.2f m",g.w,g.h,g.step);
  }
  void grassPatch(const Terrain& terrain){
    auto& g=grass;
    int i=int(floorf(v.eye.xyz.x/3.2f+.5f)),j=int(floorf(v.eye.xyz.z/3.2f+.5f));
    if(g.lastX!=i||g.lastZ!=j){
      g.populate(i,j,terrain,forest);
      if(!g.clumps.empty()){
        D3D11_MAPPED_SUBRESOURCE m{};
        check(ctx->Map(g.sprouts,0,D3D11_MAP_WRITE_DISCARD,0,&m),"Grass instances");
        memcpy(m.pData,g.clumps.data(),g.clumps.size()*sizeof(Tree));
        ctx->Unmap(g.sprouts,0);
      }
    }
    if(g.clumps.empty())return;
    ctx->IASetInputLayout(treeLayout);
    ID3D11Buffer* buf[]={g.blades,g.sprouts};
    UINT stride[]={sizeof(TwigPoint),sizeof(Tree)},off[]={0,0};
    ctx->IASetVertexBuffers(0,2,buf,stride,off);
    ctx->VSSetShader(g.vertex,nullptr,0);
    ctx->PSSetShader(g.pixel,nullptr,0);
    ctx->DrawInstanced(g.count,u32(g.clumps.size()),0,0);
    triangles+=g.count/3*u32(g.clumps.size());calls++;
  }
  void loadUnderstory(City& city){
    vector<TwigPoint> patch;
    for(int i=0;i<7;i++){
      auto& p=forest.shapes[i];
      patch.insert(patch.end(),p.begin(),p.end());
      wild.offset[i+1]=u32(patch.size());
    }
    auto geometry=sizeof(TwigPoint)*patch.size(),instances=wild.side*wild.side*sizeof(Tree);
    wild.geometry=makeBuffer(D3D11_BIND_VERTEX_BUFFER,geometry,patch.data());
    wild.instances=makeBuffer(D3D11_BIND_VERTEX_BUFFER,instances,nullptr);
    city.bytes+=geometry+instances;
  }
  void drawUnderstory(const Terrain& terrain){
    auto& g=wild;
    int i=int(roundf(v.eye.xyz.x/18.9f)),j=int(roundf(v.eye.xyz.z/18.9f));
    if(i!=g.lastX||j!=g.lastZ){
      g.populate(i,j,terrain,forest);
      if(g.first[7]){
        D3D11_MAPPED_SUBRESOURCE m{};
        check(ctx->Map(g.instances,0,D3D11_MAP_WRITE_DISCARD,0,&m),"Local flora");
        for(int k=0;k<7;k++)if(!g.rows[k].empty())
          memcpy((Tree*)m.pData+g.first[k],g.rows[k].data(),g.rows[k].size()*sizeof(Tree));
        ctx->Unmap(g.instances,0);
      }
    }
    if(!g.first[7])return;
    ID3D11Buffer* buf[]={g.geometry,g.instances};
    UINT stride[]={sizeof(TwigPoint),sizeof(Tree)},off[]={0,0};
    ctx->IASetInputLayout(treeLayout);ctx->IASetVertexBuffers(0,2,buf,stride,off);
    ctx->VSSetShader(g.vertex,nullptr,0);ctx->PSSetShader(grass.pixel,nullptr,0);
    for(int k=0;k<7;k++){
      u32 n=g.first[k+1]-g.first[k],t=g.offset[k+1]-g.offset[k];
      if(!n)continue;
      ctx->DrawInstanced(t,n,g.offset[k],g.first[k]);
      calls++;triangles+=t*n/3;
    }
  }
  void makeStreetTrees(City& city){
    static_assert(sizeof(TwigPoint)==28);
    for(int kind=0;kind<8;kind++){
      StreetTree shape(kind);
      auto& t=streetTree[kind];t.n=int(shape.mesh.size());
      t.data=makeBuffer(D3D11_BIND_VERTEX_BUFFER,t.n*sizeof(TwigPoint),shape.mesh.data());
      city.bytes+=t.n*sizeof(TwigPoint);
    }
    BranchMasks masks;
    D3D11_TEXTURE2D_DESC d{};d.Width=d.Height=masks.size;d.ArraySize=3;d.SampleDesc.Count=1;
    d.Format=DXGI_FORMAT_R8G8B8A8_UNORM;d.MiscFlags=D3D11_RESOURCE_MISC_GENERATE_MIPS;
    d.BindFlags=D3D11_BIND_RENDER_TARGET|D3D11_BIND_SHADER_RESOURCE;
    Tex image;check(dev->CreateTexture2D(&d,nullptr,image.out()),"Branch atlas");
    check(dev->CreateShaderResourceView(image,nullptr,leafMasks.out()),"Branch masks");
    image->GetDesc(&d);
    for(u32 i=0;i<3;i++){
      auto begin=masks.pixel.data()+masks.size*masks.size*i;
      ctx->UpdateSubresource(image,i*d.MipLevels,nullptr,begin,masks.size*4,0);
    }
    ctx->GenerateMips(leafMasks);
    city.bytes+=masks.size*masks.size*16;
  }

  void makeTree(int lod){
    struct Point{V p;Four n;};
    vector<Point> vertices;
    auto tri=[&](V a,V b,V c,int region){
      V n=(b-a).cross(c-a).unit();
      V centroid=(a+b+c)*.333333f;
      if(n.dot(centroid)<0)n=n*(-1);
      for(V p:{a,b,c})vertices.push_back({p,{n,float(region)}});
    };
    if(lod==2){
      const V a{-1,-.53f,0},b{0,-1,0},c{1,-.53f,0},d{.79f,.64f,0},e{0,1,0},f{-.79f,.64f,0};
      tri(a,b,c,3);tri(a,c,f,3);tri(f,c,d,3);tri(f,d,e,3);
    }else{
      auto ring=[](float ang,float y,float r){return V{cosf(ang)*r,y,sinf(ang)*r};};
      int sides=lod?4:6;
      for(int i=0;i<sides;i++){
        float a=i*2*pi/sides,b=(i+1)*2*pi/sides;
        auto A=ring(a,0,1.2f),B=ring(b,0,1.2f),C=ring(b,1,.69f),D=ring(a,1,.69f);
        tri(A,B,D,0);tri(B,C,D,0);
      }
      for(int crown=1;crown<=(lod?1:2);crown++){
        int n=lod?5:(crown==1?8:6);
        for(int i=0;i<n;i++){
          float a=i*2*pi/n,b=(i+1)*2*pi/n;
          V A=ring(a,-.43f,.86f),B=ring(b,-.43f,.86f);
          V C=ring(b+pi/n,.46f,.902f),D=ring(a+pi/n,.46f,.902f);
          tri({0,-1,0},B,A,crown);tri(A,B,D,crown);
          tri(B,C,D,crown);tri(D,C,{0,1,0},crown);
        }
      }
    }
    auto& t=crowns[lod];t.n=int(vertices.size());
    t.data=makeBuffer(D3D11_BIND_VERTEX_BUFFER,vertices.size()*sizeof(Point),vertices.data());
  }
  size_t upload(Batch& b,const void* vertices,size_t nv,const void* indices,size_t ni){
    const size_t vb=nv*b.stride,ib=ni*(b.bases.empty()?sizeof(u32):sizeof(u16));
    b.vertex=makeBuffer(D3D11_BIND_VERTEX_BUFFER,vb,vertices);
    b.index=makeBuffer(D3D11_BIND_INDEX_BUFFER,ib,indices);
    return vb+ib;
  }
  void loadChunks(City& city,const char* path){
    File file(path);
    const bool land=strcmp(path,"land.bin")==0;
    if(land)city.land.open(file.f);
    vector<Vertex> vertices;
    vector<u32> indices;
    vector<u16> packed;
    Chunk chunk;
    size_t before=city.bytes,first=city.buffers.size();
    while(file.next(chunk)){
      ensure(chunk.magic==VERSION&&chunk.vertices&&chunk.indices,"Incorrect scene data");
      Batch b;file.read(b.parts,chunk.parts);
      const auto offset=land?_ftelli64(file.f):-1;
      file.read(vertices,chunk.vertices);file.read(indices,chunk.indices);
      for(auto& p:b.parts){
        b.box.add(p.box.lo);b.box.add(p.box.hi);
        if(p.flags&REFLECTOR_DRAW)city.hallMirror=p.box;
      }
      if(offset>=0)city.land.split(b,vertices,indices,size_t(offset));
      b.packVertices(vertices);
      const bool narrow=b.packIndices(indices,vertices.size(),packed);
      const void* data=narrow?static_cast<const void*>(packed.data()):indices.data();
      city.bytes+=upload(b,vertices.data(),vertices.size(),data,indices.size());
      city.buffers.push_back(std::move(b));
    }
    report("%s: %zu MB",path,(city.bytes-before)>>20);
    if(strcmp(path,"town.bin")==0)loadInterior(city,first);
  }
  template<class T> Image lookup(City& city,File& f){
    vector<T> data;f.read(data,f.get<u32>());
    D3D11_BUFFER_DESC d{};
    d.ByteWidth=UINT(data.size()*sizeof(T));d.Usage=D3D11_USAGE_IMMUTABLE;
    d.BindFlags=D3D11_BIND_SHADER_RESOURCE;d.MiscFlags=D3D11_RESOURCE_MISC_BUFFER_STRUCTURED;
    d.StructureByteStride=sizeof(T);
    D3D11_SUBRESOURCE_DATA src{};src.pSysMem=data.data();
    Buf b;check(dev->CreateBuffer(&d,&src,b.out()),"Interior chart buffer");
    Image r;check(dev->CreateShaderResourceView(b,nullptr,r.out()),"Interior chart view");
    city.bytes+=d.ByteWidth;return r;
  }
  void loadReflections(City& city,File& f){
    u32 version;
    if(!f.next(version))return;
    ensure(version==0x31524648u,"Room reflection version");
    u32 side=f.get<u32>(),count=f.get<u32>();
    ensure(side==128&&count==5,"Room reflection sizes");
    auto boxes=f.get<std::array<Four,15>>();
    boxes[0].w=1;
    roomVolumes=makeBuffer(D3D11_BIND_CONSTANT_BUFFER,sizeof(boxes),boxes.data());
    D3D11_TEXTURE2D_DESC d{};
    d.Width=d.Height=side;d.ArraySize=count*6;d.SampleDesc.Count=1;
    d.Format=DXGI_FORMAT_R8G8B8A8_UNORM;
    d.BindFlags=D3D11_BIND_SHADER_RESOURCE|D3D11_BIND_RENDER_TARGET;
    d.MiscFlags=D3D11_RESOURCE_MISC_TEXTURECUBE|D3D11_RESOURCE_MISC_GENERATE_MIPS;
    Tex img;check(dev->CreateTexture2D(&d,nullptr,img.out()),"Room reflection array");
    img->GetDesc(&d);
    vector<u32> face;
    for(UINT j=0;j<d.ArraySize;j++){
      f.read(face,side*side);
      ctx->UpdateSubresource(img,j*d.MipLevels,nullptr,face.data(),side*4,0);
    }
    D3D11_SHADER_RESOURCE_VIEW_DESC view{};
    view.Format=d.Format;view.ViewDimension=D3D11_SRV_DIMENSION_TEXTURECUBEARRAY;
    view.TextureCubeArray.MipLevels=d.MipLevels;view.TextureCubeArray.NumCubes=count;
    check(dev->CreateShaderResourceView(img,&view,houseCubes.out()),"Room reflections");
    ctx->GenerateMips(houseCubes);
    city.bytes+=side*side*count*6*16/3+sizeof(boxes);
    report("Interior reflections: %u rooms, %u px, %u levels",count,side,d.MipLevels);
  }
  void loadInterior(City& city,size_t first){
    if(GetFileAttributesW(L"interior.bin")==INVALID_FILE_ATTRIBUTES)return;
    File f("interior.bin");
    ensure(f.get<u32>()==0x31494c48u,"Interior version");
    auto x=f.get<u32>(),y=f.get<u32>();
    ensure(x&&x<=8192&&y&&y<=8192,"Interior size");
    struct Binding{u32 chunk,part,first,count,texture,flags,kind,base;};
    vector<Binding> rows;f.read(rows,f.get<u32>());
    // A lighting file belongs to one geometry bake. If a map from a
    // different export is present, retain the normal room daylight.
    for(auto& r:rows){
      if(first+r.chunk>=city.buffers.size())return;
      auto& b=city.buffers[first+r.chunk];
      if(r.part>=b.parts.size())return;
      auto& p=b.parts[r.part];
      if(p.first!=r.first||p.counts[0]!=r.count||p.flags!=r.flags||p.tex!=r.texture)return;
    }
    for(auto& r:rows){
      auto& b=city.buffers[first+r.chunk];
      if(b.lights.empty())b.lights.resize(b.parts.size());
      b.lights[r.part]={r.base,r.kind};
    }
    auto before=city.bytes;
    chartIndex=lookup<u32>(city,f);coordinates=lookup<std::array<Four,2>>(city,f);
    vector<u32> rgba;f.read(rgba,x*y);
    D3D11_TEXTURE2D_DESC d{};d.Width=x;d.Height=y;d.MipLevels=1;d.ArraySize=1;
    d.Format=DXGI_FORMAT_R8G8B8A8_UNORM;d.SampleDesc.Count=1;
    d.BindFlags=D3D11_BIND_SHADER_RESOURCE;d.Usage=D3D11_USAGE_IMMUTABLE;
    D3D11_SUBRESOURCE_DATA src{};src.pSysMem=rgba.data();src.SysMemPitch=x*4;
    Tex img;check(dev->CreateTexture2D(&d,&src,img.out()),"Interior light");
    check(dev->CreateShaderResourceView(img,nullptr,illumination.out()),"Interior light view");
    city.bytes+=x*y*4;
    loadReflections(city,f);
    report("House interior: %u x %u, %zu materials, %zu MiB",x,y,rows.size(),(city.bytes-before)>>20);
  }
  void loadTrees(City& city){
    File file("forest.bin");
    ensure(file.get<u32>()==VERSION,"Forest version");
    u32 n=file.get<u32>(),k=file.get<u32>();
    auto& data=city.stands;file.read(city.groups,n);file.read(data,k);
    forest.load();
    young.init();
    loadUnderstory(city);
    {
      D3D11_TEXTURE2D_DESC d{};d.Width=forest.nx;d.Height=forest.nz;d.ArraySize=d.MipLevels=d.SampleDesc.Count=1;
      d.Format=DXGI_FORMAT_R8_UINT;d.Usage=D3D11_USAGE_IMMUTABLE;d.BindFlags=D3D11_BIND_SHADER_RESOURCE;
      vector<u8> classes(forest.pixels.size());
      for(size_t i=0;i<classes.size();i++)classes[i]=forest.pixels[i].r&31;
      D3D11_SUBRESOURCE_DATA spec{};spec.pSysMem=classes.data();spec.SysMemPitch=forest.nx;
      Tex t;check(dev->CreateTexture2D(&d,&spec,t.out()),"Stand classes");
      check(dev->CreateShaderResourceView(t,nullptr,coverMap.out()),"Forest sampler");
      city.bytes+=classes.size();
    }
    splitStreetTrees(city.streets,city.groups,data);
    city.trees=makeBuffer(D3D11_BIND_VERTEX_BUFFER,data.size()*sizeof(Tree),data.data());
    city.bytes+=data.size()*sizeof(Tree);
    if(!city.streets.empty())makeStreetTrees(city);
    loadVerges(city);
    report("%d trees",k);
  }
  void loadTextures(City& city,const char* name="textures.raw"){
    File file(name);u32 W,H;
    if(city.textures.empty())city.textures.emplace_back();
    vector<u32> pixels;
    while(file.next(W)){
      H=file.get<u32>();ensure(W>0&&H>0&&W<=2048&&H<=2048,"Invalid texture");
      file.read(pixels,W*H);
      D3D11_TEXTURE2D_DESC d{};d.Width=W;d.Height=H;d.ArraySize=1;d.SampleDesc.Count=1;
      d.Format=DXGI_FORMAT_R8G8B8A8_UNORM;d.BindFlags=D3D11_BIND_SHADER_RESOURCE|D3D11_BIND_RENDER_TARGET;
      d.MiscFlags=D3D11_RESOURCE_MISC_GENERATE_MIPS;
      Tex tx;check(dev->CreateTexture2D(&d,nullptr,tx.out()),"Texture allocation");
      Image img;check(dev->CreateShaderResourceView(tx,nullptr,img.out()),"Texture view");
      ctx->UpdateSubresource(tx,0,nullptr,pixels.data(),W*4,0);ctx->GenerateMips(img);
      city.textures.push_back(std::move(img));city.bytes+=W*H*16/3;
    }
    report("%zu texture maps",city.textures.size()-1);
  }
  void surface(const City& city,u32 flags,u32 tex,Batch::LightSlot light={}){
    Surface s{flags,tex,light.base,light.finish};
    if(s==last)return;
    if(last.texture!=tex){
      ID3D11ShaderResourceView* srv=(tex&&tex<city.textures.size())?city.textures[tex].get():nullptr;
      ctx->PSSetShaderResources(0,1,&srv);
    }
    send(material,s);last=s;
  }
  void setView(int width,int height){
    D3D11_VIEWPORT vp{0,0,float(width),float(height),0,1};
    ctx->RSSetViewports(1,&vp);
  }
  struct DrawItem{const Batch* batch;const Part* part;u32 start,count;float sq;};
  vector<DrawItem> glass;
  void bindBatch(const Batch& b,const Batch*& bound){
    if(bound==&b)return;
    const bool plain=b.stride!=sizeof(Vertex);
    if(!bound||bound->stride!=b.stride)ctx->IASetInputLayout(plain?plainLayout.get():sceneLayout.get());
    // Zero stride repeats a single (0,0) half-float pair for every vertex.
    ID3D11Buffer* buffers[]={b.vertex.get(),zeroUV.get()};
    const UINT strides[]={b.stride,0},offsets[]={0,0};
    ctx->IASetVertexBuffers(0,plain?2:1,buffers,strides,offsets);
    ctx->IASetIndexBuffer(b.index,b.bases.empty()?DXGI_FORMAT_R32_UINT:DXGI_FORMAT_R16_UINT,0);
    bound=&b;
  }
  // Draw the fixed opaque lining first, depth only. The expensive room
  // material and the exterior behind a wall then fail early depth tests.
  void houseDepth(const City& city,const Clip& clip){
    const Batch* bound=nullptr;
    ctx->VSSetShader(sceneVS,nullptr,0);
    ctx->OMSetRenderTargets(0,nullptr,depth);
    ctx->PSSetShader(nullptr,nullptr,0);
    for(const auto& b:city.buffers)if(!b.lights.empty()){
      bindBatch(b,bound);
      for(size_t i=0;i<b.parts.size();i++){
        const auto& part=b.parts[i];
        if(!b.lights[i].base||(part.flags&(BLEND|0xffff0000u))||!clip.sees(part.box))continue;
        ctx->DrawIndexed(part.counts[0],part.first,b.base(part));
        triangles+=part.counts[0]/3;calls++;
      }
    }
    ctx->OMSetRenderTargets(1,target.addr(),depth);
    ctx->PSSetShader(scenePS,nullptr,0);
  }
  void drawModels(const City& city,const Clip& clip,const Options& opt,bool shade){
    ctx->VSSetShader(shade?sceneDepth.get():sceneVS.get(),nullptr,0);
    const Batch* bound=nullptr;
    bool activeShader=false,roomShader=false;
    auto draw=[&](const DrawItem& it){
      bindBatch(*it.batch,bound);
      bool moving=moves(it.part->flags);
      if(activeShader!=moving){
        activeShader=moving;
        auto vs=shade?(moving?movingDepth.get():sceneDepth.get()):(moving?movingVS.get():sceneVS.get());
        ctx->VSSetShader(vs,nullptr,0);
      }
      Batch::LightSlot light{};
      if(!shade&&v.roomEye.w>0&&!bound->lights.empty())
        light=bound->lights[it.part-bound->parts.data()];
      if(roomShader!=bool(light.base)){
        roomShader=bool(light.base);
        ctx->PSSetShader(roomShader?roomPS.get():scenePS.get(),nullptr,0);
      }
      if(!shade||moving)surface(city,it.part->flags,it.part->tex,light);
      ctx->DrawIndexed(it.count,it.start,bound->base(*it.part));
      triangles+=it.count/3;calls++;
    };
    const float factor=1.f/(opt.details*opt.details);
    for(const auto& b:city.buffers){
      if(!clip.sees(b.box))continue;
      for(const auto& p:b.parts){
        const auto flags=p.flags;
        if(!opt.active(p.phase)||!clip.sees(p.box))continue;
        if((flags&REFLECTOR_DRAW)&&(shade||!v.mirrorCenter.w))continue;
        if((flags&PADLOCK)&&moves(flags)&&motion.amounts[(flags>>24)-FIRST_DOOR]>.015f)continue;
        float sq=p.box.sq(v.eye.xyz),dist=sq*factor;
        u32 start=p.first,n=p.counts[0];
        if(flags&LAND){
          if(shade||sq>opt.range*opt.range)continue;
          if(dist<=1370*1370){
            if(const auto* page=city.land.fine(b,p)){
              const auto& fine=page->parts.front();
              draw({page,&fine,fine.first,fine.counts[0],sq});continue;
            }
          }else if(p.counts[1]){start+=n;n=p.counts[1];}
        }else{
          if(shade&&((flags&(BLEND|WATER))||((flags>>16)&255)))continue;
          if(sq>opt.range*opt.range)continue;
          int tier=dist<92*92?0:dist<190*190?1:dist<360*360?2:dist<690*690?3:
                   dist<1260*1260?4:dist<2370*2370?5:dist<4400*4400?6:7;
          if(shade)tier=max(1,tier);
          n=p.counts[tier];
          if(n==0)continue;
          if(flags&BLEND){glass.push_back({&b,&p,start,n,sq});continue;}
        }
        draw({&b,&p,start,n,sq});
      }
    }
    if(roomShader)ctx->PSSetShader(scenePS,nullptr,0);
  }
  void drawLowCanopy(const Terrain& ground,const Clip& clip,bool shade){
    auto& g=young;
    if(g.update(v.eye.xyz,ground,forest)&&!g.trees.empty()){
      if(g.trees.size()>g.capacity){
        g.capacity=g.trees.size()+4096;
        g.instances=makeBuffer(D3D11_BIND_VERTEX_BUFFER,g.capacity*sizeof(Tree),nullptr);
      }
      D3D11_MAPPED_SUBRESOURCE data{};
      check(ctx->Map(g.instances,0,D3D11_MAP_WRITE_DISCARD,0,&data),"Short canopy");
      memcpy(data.pData,g.trees.data(),g.trees.size()*sizeof(Tree));
      ctx->Unmap(g.instances,0);
    }
    for(auto& t:g.close)bySpecies[t.tint>>24].push_back(t);
    if(g.trees.empty())return;
    int shape=-1;
    for(auto& band:g.bands){
      if(!clip.sees(band.box))continue;
      const auto d=band.box.sq(v.eye.xyz);
      int lod=d<132*132?0:d<472*472?1:2;
      if(shade&&lod==2)continue;
      if(lod!=shape){
        ID3D11Buffer* slots[]={crowns[lod].data,g.instances};
        UINT strides[]={sizeof(TwigPoint),sizeof(Tree)},offsets[]={0,0};
        ctx->IASetVertexBuffers(0,2,slots,strides,offsets);shape=lod;
      }
      ctx->DrawInstanced(crowns[lod].n,band.count,0,band.first);
      triangles+=band.count*corners(lod);calls++;
    }
  }
  void drawTrees(const City& city,const Clip& clip,const Options& opt,bool shade,const Terrain* ground){
    if(!city.trees||opt.room)return;
    ctx->IASetInputLayout(treeLayout);
    ctx->VSSetShader(shade?treeDepth.get():treesVS.get(),nullptr,0);
    if(!shade)surface(city,0,0);
    int shape=-1;
    const float factor=1.f/(opt.details*opt.details);
    std::array<vector<const StreetCluster*>,8> close;
    bool branches=false;
    for(auto& row:bySpecies)row.clear();
    // Only the groves surrounding the eye need to be split. Keep the baked
    // prefix LODs on the other 5 million trees and reuse the street silhouettes.
    auto split=[&](u32 start,u32 count){
      for(u32 i=start;i<start+count;i++){
        const auto& t=city.stands[i];
        int kind=int(t.tint>>24);
        V delta=v.eye.xyz-t.p;
        delta.y=max(0.f,delta.y-t.h);
        float limit=kind==6?53:kind==1?98:111;
        float distance=delta.sq()*factor;
        if(kind>=8||distance>limit*limit)kind=8;
        bySpecies[kind].push_back(t);
      }
    };
    for(const Grove& g:city.groups){
      const float d=g.box.sq(v.eye.xyz)*factor;
      if(d>=8200*8200||!clip.sees(g.box))continue;
      int lod=d<313*313?0:d<1240*1240?1:2;
      if(shade&&lod==2)continue;
      if(shape!=lod){
        shape=lod;
        ID3D11Buffer* slots[]={crowns[lod].data,city.trees};
        UINT strides[]={28,sizeof(Tree)},offsets[]={0,0};
        ctx->IASetVertexBuffers(0,2,slots,strides,offsets);
      }
      if(d<214*214&&opt.details>.71f){
        auto district=city.streets.find(g.start);
        if(district!=city.streets.end()){
          for(auto& group:district->second){
            if(!clip.sees(group.box))continue;
            if(group.kind<8&&group.box.sq(v.eye.xyz)*factor<(group.kind==6?112*112:195*195)){
              close[group.kind].push_back(&group);branches=true;
            }else if(group.kind==8&&group.box.sq(v.eye.xyz)*factor<112*112){
              split(group.first,group.count);
            }else{
              ctx->DrawInstanced(crowns[lod].n,group.count,0,group.first);
              triangles+=group.count*corners(lod);calls++;
            }
          }
          continue;
        }
        if(d<112*112){split(g.start,g.count[0]);continue;}
      }
      auto n=g.count[d<715*715?0:d<1650*1650?1:d<3200*3200?2:d<5300*5300?3:4];
      if(!n)continue;
      ctx->DrawInstanced(crowns[lod].n,n,0,g.start);
      triangles+=n*corners(lod);calls++;
    }
    if(ground&&v.eye.xyz.y<1100)drawLowCanopy(*ground,clip,shade);
    size_t total=0;UINT first[9]{};
    for(int k=0;k<=8;k++){
      if(k<8&&!bySpecies[k].empty())branches=true;
      first[k]=UINT(total);total+=bySpecies[k].size();
    }
    if(total){
      if(total>localCapacity){
        localCapacity=total+4096;
        localTrees=makeBuffer(D3D11_BIND_VERTEX_BUFFER,localCapacity*sizeof(Tree),nullptr);
      }
      D3D11_MAPPED_SUBRESOURCE mapped{};
      check(ctx->Map(localTrees,0,D3D11_MAP_WRITE_DISCARD,0,&mapped),"Local trees");
      for(int k=0;k<=8;k++)if(!bySpecies[k].empty())
        memcpy((Tree*)mapped.pData+first[k],bySpecies[k].data(),bySpecies[k].size()*sizeof(Tree));
      ctx->Unmap(localTrees,0);
      if(!bySpecies[8].empty()){
        ID3D11Buffer* pair[]={crowns[0].data,localTrees};
        UINT stride[]={sizeof(TwigPoint),sizeof(Tree)},off[]={0,0};
        ctx->IASetVertexBuffers(0,2,pair,stride,off);
        u32 n=u32(bySpecies[8].size());
        ctx->DrawInstanced(crowns[0].n,n,0,first[8]);calls++;triangles+=n*corners(0);
      }
    }
    if(!branches)return;
    ctx->PSSetSamplers(0,1,clampTex.addr());
    ctx->PSSetShaderResources(10,1,leafMasks.addr());
    ctx->VSSetShader(shade?branchDepth.get():branchVS.get(),nullptr,0);
    ctx->PSSetShader(shade?branchShade.get():branchPS.get(),nullptr,0);
    if(!shade&&samples>1)ctx->OMSetBlendState(coverage,nullptr,0xffffffff);
    for(int k=0;k<8;k++){
      if(close[k].empty()&&bySpecies[k].empty())continue;
      auto& species=streetTree[k];
      ID3D11Buffer* inputs[]={species.data,city.trees};
      UINT stride[]={sizeof(TwigPoint),sizeof(Tree)},offset[]={0,0};
      ctx->IASetVertexBuffers(0,2,inputs,stride,offset);
      for(auto group:close[k]){
        ctx->DrawInstanced(species.n,group->count,0,group->first);
        triangles+=group->count*(species.n/3);calls++;
      }
      if(!bySpecies[k].empty()){
        u32 n=u32(bySpecies[k].size());
        ctx->IASetVertexBuffers(1,1,localTrees.addr(),stride+1,offset+1);
        ctx->DrawInstanced(species.n,n,0,first[k]);
        triangles+=n*(species.n/3);calls++;
      }
    }
    if(!shade&&samples>1)ctx->OMSetBlendState(nullptr,nullptr,0xffffffff);
    ctx->PSSetShader(shade?nullptr:scenePS.get(),nullptr,0);
  }
  int corners(int index)const{return crowns[index].n/3;}
  void transparent(const City& city){
    if(glass.empty())return;
    ctx->OMSetBlendState(mixing,nullptr,0xffffffff);
    ctx->OMSetDepthStencilState(translucent,0);
    ctx->VSSetShader(sceneVS,nullptr,0);
    ctx->PSSetShader(scenePS,nullptr,0);
    const auto order=[](u32 f){return f&PLOT_LACE?1:f&PLOT_GLASS?2:0;};
    std::sort(glass.begin(),glass.end(),[&](auto& a,auto& b){
      const int x=order(a.part->flags),y=order(b.part->flags);
      return x==y?a.sq>b.sq:x<y;
    });
    const Batch* bound=nullptr;
    bool activeShader=false;
    for(auto& it:glass){
      const bool moving=moves(it.part->flags);
      if(moving!=activeShader){
        ctx->VSSetShader(moving?movingVS.get():sceneVS.get(),nullptr,0);
        activeShader=moving;
      }
      bindBatch(*it.batch,bound);
      surface(city,it.part->flags,it.part->tex);
      ctx->DrawIndexed(it.count,it.start,bound->base(*it.part));triangles+=it.count/3;calls++;
    }
    glass.clear();
  }
  void steam(const Camera& cam,const Options& opt,float time){
    if(opt.room)return;
    auto n=motion.plumes(time,cam.eye,cam.ahead(),opt.range);
    if(!n)return;
    send(particles,motion.visible);
    ctx->OMSetBlendState(mixing,nullptr,0xffffffff);
    ctx->OMSetDepthStencilState(translucent,0);
    ctx->IASetInputLayout(nullptr);
    ctx->VSSetConstantBuffers(3,1,particles.addr());
    ctx->VSSetShader(steamVS,nullptr,0);ctx->PSSetShader(steamPS,nullptr,0);
    ctx->DrawInstanced(6,n,0,0);calls++;triangles+=2*n;
  }
  // As in garden19/rooms.js, only render the small mirror from the veranda.
  // Use the actual pane as an off-axis frustum, with the near plane on the
  // glass. The wall behind it and the mirror itself cannot enter this pass.
  void veranda(const City& city,const Options& opt,const Clip& main,V local,V normal){
    const Box& pane=city.hallMirror;
    if(local.x<=-3.74f||local.x>=-1.95f||local.z<=.669f||local.z>=3.804f||
       local.y>=2.874f||pane.lo.x>pane.hi.x||!main.sees(pane))return;
    const V center=pane.mid(),radius=pane.size(),up={0,1,0},right=normal.cross(up);
    const float d=(v.eye.xyz-center).dot(normal);
    const float rx=std::hypot(radius.x,radius.z),ry=radius.y;
    if(d<.015f||rx<=0||ry<=0)return;
    constexpr UINT mw=160,mh=768;
    if(!mirrorTarget){
      D3D11_TEXTURE2D_DESC desc{};desc.Width=mw;desc.Height=mh;desc.MipLevels=1;desc.ArraySize=1;
      desc.SampleDesc.Count=1;desc.Format=DXGI_FORMAT_B8G8R8A8_UNORM;
      desc.BindFlags=D3D11_BIND_RENDER_TARGET|D3D11_BIND_SHADER_RESOURCE;
      Tex color,z;
      check(dev->CreateTexture2D(&desc,nullptr,color.out()),"Veranda reflection");
      check(dev->CreateRenderTargetView(color,nullptr,mirrorTarget.out()),"Veranda target");
      check(dev->CreateShaderResourceView(color,nullptr,reflection.out()),"Veranda mirror");
      desc.Format=DXGI_FORMAT_D32_FLOAT;desc.BindFlags=D3D11_BIND_DEPTH_STENCIL;
      check(dev->CreateTexture2D(&desc,nullptr,z.out()),"Veranda Z");
      check(dev->CreateDepthStencilView(z,nullptr,mirrorDepth.out()),"Veranda depth");
    }
    Frame original=v;
    v.eye.xyz=v.eye.xyz-normal*(2*d);
    const V ray=center-v.eye.xyz;
    v.view={normal,d+.001f};
    v.side={right*d-normal*ray.dot(right),1/rx};
    v.up={up*d-normal*ray.dot(up),1/ry};
    send(uniforms,v);
    setView(mw,mh);
    ctx->OMSetRenderTargets(1,mirrorTarget.addr(),mirrorDepth);
    ctx->ClearDepthStencilView(mirrorDepth,D3D11_CLEAR_DEPTH,0,0);
    const float sky[]={.84f,.89f,.94f,1};
    ctx->ClearRenderTargetView(mirrorTarget,sky);
    Clip through;through.perspective(v,16);
    drawModels(city,through,opt,false);
    transparent(city);
    ctx->OMSetRenderTargets(1,target.addr(),depth);
    ctx->OMSetBlendState(nullptr,nullptr,0xffffffff);
    ctx->OMSetDepthStencilState(closer,0);
    ctx->PSSetShaderResources(2,1,reflection.addr());
    setView(w,h);
    v=original;
    v.mirrorCenter={center,1};v.mirrorScale={right/(2*rx),1/(2*ry)};
    send(uniforms,v);
  }
  void photograph(){
    if(!roomColor){
      D3D11_TEXTURE2D_DESC d{};d.Width=w;d.Height=h;d.ArraySize=1;d.SampleDesc.Count=1;
      d.Format=DXGI_FORMAT_B8G8R8A8_UNORM;
      d.BindFlags=D3D11_BIND_SHADER_RESOURCE|D3D11_BIND_RENDER_TARGET;
      d.MiscFlags=D3D11_RESOURCE_MISC_GENERATE_MIPS;
      check(dev->CreateTexture2D(&d,nullptr,beforeLens.out()),"Interior colour");
      check(dev->CreateShaderResourceView(beforeLens,nullptr,roomColor.out()),"Interior image");
      check(dev->CreateRenderTargetView(back,nullptr,finalColor.out()),"Display surface");
    }
    if(samples>1)ctx->ResolveSubresource(beforeLens,0,multisampled,0,DXGI_FORMAT_B8G8R8A8_UNORM);
    else ctx->CopySubresourceRegion(beforeLens,0,0,0,0,back,0,nullptr);
    ctx->GenerateMips(roomColor);
    ctx->OMSetRenderTargets(1,finalColor.addr(),nullptr);
    ctx->OMSetBlendState(nullptr,nullptr,0xffffffff);
    ctx->OMSetDepthStencilState(closer,0);
    ID3D11ShaderResourceView* views[]={roomColor,samples==1?cameraDepth.get():nullptr,samples>1?cameraDepth.get():nullptr};
    ctx->PSSetShaderResources(6,3,views);
    ctx->IASetInputLayout(nullptr);ctx->VSSetShader(skyVS,nullptr,0);
    ctx->PSSetShader(v.roomEye.w>0?lensPS.get():streetLens.get(),nullptr,0);ctx->Draw(3,0);
    ctx->OMSetRenderTargets(0,nullptr,nullptr);
    ID3D11ShaderResourceView* empty[3]={};
    ctx->PSSetShaderResources(6,3,empty);
  }
  void draw(City& city,const Camera& cam,Options opt,float ground,float time,const Terrain* terrain=nullptr){
    if(!opt.room)city.land.update(cam.eye,opt.details,city.bytes,[&](Batch& b,const void* v,size_t nv,const void* i,size_t ni){
      return upload(b,v,nv,i,ni);
    });
    V forward=cam.ahead(),right=cam.side(),up=right.cross(forward);
    float f=1/tanf(cam.fov*.5f*deg);
    v.eye={cam.eye,time};v.side={right,f*h/w};v.up={up,f};v.view={forward,.07f};
    const V plot={1488.7f,102.4f,2891.56f};
    const auto offset=cam.eye-plot;
    const bool atHome=V{offset.x,offset.y*.64f,offset.z}.sq()<39*39;
    if(atHome)v.view.w=.044f;
    const V sun=(atHome?V{-.77f,.866f,-.351f}:V{.69f,.70f,-.20f}).unit();
    // Snow around Takman is local to the visit. Avoid a white patch on the
    // horizon in the green city, keeping the original 1380–2450 m transition.
    float fade=clamp((std::hypot(cam.eye.x+1770,cam.eye.z+7040)-1380)/1070.f,0.f,1.f);
    float snow=(opt.phase&64)?1-fade*fade*(3-2*fade):0;
    if(snow<.5f)opt.phase=(opt.phase&~64u)|128;
    v.sun={sun,snow};
    v.fog={{1.f/(opt.range*.61f),1/opt.range,0},0};
    float height=max(0.f,cam.eye.y-ground);
    float span=clamp(118.f+.54f*height,118.f,389.f);
    V center={cam.eye.x+forward.x*span*.36f,ground+9,cam.eye.z+forward.z*span*.36f};
    if(atHome){span=23.5f;center=plot+V{0,1.3f,0};}
    V s=V{0,1,0}.cross(sun).unit();
    v.sx={s,1/span};v.sy={sun.cross(s),1/span};v.sz={sun,1/(span*3.8f+180)};
    bool shadows=opt.shadows&&height<620&&!opt.room;
    float outside=shadows&&!atHome&&height<106&&opt.details>.71f?
      grass.influence(cam.eye)*clamp((106-height)/55,0.f,1.f):0;
    v.outdoor={{outside,1.f/smap,forest.start.x},forest.start.z};
    float park=(cam.eye-V{882,95,3380}).sq();
    animating=!opt.room&&(opt.phase&3)&&park<1200*1200;
    nearDoors=atHome&&!motion.doors.empty();
    bool moved=false;
    const float pc=-.24699901f,ps=.96901573f;
    const V local={offset.x*pc-offset.z*ps,offset.y,offset.x*ps+offset.z*pc};
    const float shell=max(max(fabsf(local.x)-3.74f,local.z-(local.x< -1.91f?3.77f:2.29f)),
                          max(-2.3f-local.z,max(.42f-local.y,local.y-6.f+.72f*fabsf(local.x))));
    v.roomEye={local,illumination?clamp(1.f-shell/.44f,0.f,1.f):0};
    v.fog.w=float(samples);
    if(v.roomEye.w>0){
      V look={forward.x*pc-forward.z*ps,forward.y,forward.x*ps+forward.z*pc};
      auto facing=[&](V target){
        auto d=target-local;
        float t=clamp((look.dot(d.unit())-.32f)/.68f,0.f,1.f);
        return t*t*(3-2*t);
      };
      auto ramp=[](float x){x=clamp(x,0.f,1.f);return x*x*(3-2*x);};
      auto mix=[](float a,float b,float w){return a+(b-a)*w;};
      float veranda=.74f-.29f*max(facing({-3.74f,2,2.45f}),facing({-2.85f,2,3.74f}));
      float lounge=1.09f-.66f*facing({-.03f,2.12f,-2.26f});
      float bedroom=1.14f-.25f*max(facing({2.52f,2.12f,-2.26f}),facing({3.72f,2.12f,-.33f}));
      float attic=1.03f-.321f*max(facing({-.25f,4.34f,2.24f}),facing({-.63f,4.3f,-1.33f}));
      float left=mix(1.09f,veranda,ramp((local.z-.39f)/.6f));
      float groundFloor=mix(mix(left,lounge,ramp((local.x+2.20f)/.6f)),bedroom,ramp((local.x-.92f)/.56f));
      v.fog.xyz.z=mix(groundFloor,attic,ramp((local.y-2.79f)/1.13f));
    }
    v.mirrorCenter.w=0;
    if(nearDoors){
      moved=motion.updateDoors(local,time);
    }else motion.lastDoorTime=-1;
    if(animating||nearDoors){
      if(animating)motion.rides(time);
      send(poses,motion.poses);ctx->VSSetConstantBuffers(2,1,poses.addr());
    }
    bool renew=shadows&&((center-v.center.xyz).sq()>.029f*span*span||fabsf(span-lastShadowSize)>span*.097f||lastMask!=opt.phase);
    if(shadows&&animating&&park<300*300&&time-shadowTime>.05f)renew=true;
    if(shadows&&moved)renew=true;
    if(renew){
      shadowTime=time;
      v.center.xyz=center;lastShadowSize=span;lastMask=opt.phase;
    }
    if(!shadows)lastShadowSize=-1;
    else{v.sx.w=v.sy.w=1/lastShadowSize;v.sz.w=1/(lastShadowSize*3.8f+180);}
    v.center.w=shadows?(atHome?.016f:lastShadowSize*.0011f):0;
    last={~0u,~0u,~0u,0};
    send(uniforms,v);
    ID3D11Buffer* cbs[]={uniforms,material};
    ctx->VSSetConstantBuffers(0,2,cbs);ctx->PSSetConstantBuffers(0,2,cbs);
    ctx->IASetPrimitiveTopology(D3D11_PRIMITIVE_TOPOLOGY_TRIANGLELIST);
    ctx->OMSetBlendState(nullptr,nullptr,0xffffffff);
    if(renew){
      ID3D11ShaderResourceView* empty=nullptr;ctx->PSSetShaderResources(1,1,&empty);
      ctx->OMSetRenderTargets(0,nullptr,shadow);
      ctx->OMSetDepthStencilState(farther,0);
      ctx->ClearDepthStencilView(shadow,D3D11_CLEAR_DEPTH,1.f,0);
      setView(smap,smap);ctx->RSSetState(bias);ctx->PSSetShader(nullptr,nullptr,0);
      Clip s;s.shadow(v);drawModels(city,s,opt,true);drawTrees(city,s,opt,true,terrain);
    }
    calls=triangles=0;
    setView(w,h);ctx->RSSetState(twoSide);
    ctx->OMSetRenderTargets(1,target.addr(),depth);
    ctx->OMSetDepthStencilState(closer,0);
    ctx->ClearDepthStencilView(depth,D3D11_CLEAR_DEPTH,0,0);
    ID3D11SamplerState* samplers[]={clampTex,wrapTex,compare,mirrorTex};
    ctx->PSSetSamplers(0,4,samplers);
    ctx->PSSetShaderResources(1,1,depthMap.addr());
    if(grass.field)ctx->PSSetShaderResources(11,1,grass.field.addr());
    ctx->PSSetShaderResources(12,1,coverMap.addr());
    if(v.roomEye.w>0){
      ID3D11ShaderResourceView* data[]={chartIndex,coordinates,illumination};
      ctx->PSSetShaderResources(3,3,data);
      ctx->PSSetShaderResources(9,1,houseCubes.addr());
      ctx->PSSetConstantBuffers(4,1,roomVolumes.addr());
    }
    ctx->PSSetShader(scenePS,nullptr,0);
    Clip main;main.perspective(v,opt.range);
    if(v.roomEye.w==1&&!opt.room)main.indoors(v,local,pc,ps);
    if(atHome)veranda(city,opt,main,local,{-pc,0,ps});
    if(main.count>=0)houseDepth(city,main);
    drawModels(city,main,opt,false);
    drawTrees(city,main,opt,false,terrain);
    if(terrain&&!opt.room&&!atHome&&opt.details>.71f&&height<204&&snow<.5f)drawUnderstory(*terrain);
    if(terrain&&!opt.room&&!atHome&&opt.details>.71f&&height<19&&grass.field&&snow<.5f)grassPatch(*terrain);
    ctx->IASetInputLayout(nullptr);
    ctx->VSSetShader(skyVS,nullptr,0);ctx->PSSetShader(skyPS,nullptr,0);ctx->Draw(3,0);
    if(!opt.room)drawCoaches(cam,main);
    transparent(city);
    steam(cam,opt,time);
    if(v.mirrorCenter.w){ID3D11ShaderResourceView* empty=nullptr;ctx->PSSetShaderResources(2,1,&empty);}
    ctx->OMSetRenderTargets(0,nullptr,nullptr);
    if(v.roomEye.w>0||outside>0)photograph();
    else if(samples>1)ctx->ResolveSubresource(back,0,multisampled,0,DXGI_FORMAT_B8G8R8A8_UNORM);
  }
  void capture(const char* path){
    D3D11_TEXTURE2D_DESC desc{};back->GetDesc(&desc);
    desc.Usage=D3D11_USAGE_STAGING;desc.CPUAccessFlags=D3D11_CPU_ACCESS_READ;
    desc.BindFlags=0;desc.MiscFlags=0;Tex tmp;check(dev->CreateTexture2D(&desc,nullptr,tmp.out()),"Frame capture");
    ctx->CopyResource(tmp,back);
    D3D11_MAPPED_SUBRESOURCE data{};check(ctx->Map(tmp,0,D3D11_MAP_READ,0,&data),"Frame copy");
    File file(path,"wb");BITMAPFILEHEADER hdr{};BITMAPINFOHEADER bmi{};
    hdr.bfType=0x4d42;hdr.bfOffBits=sizeof(hdr)+sizeof(bmi);hdr.bfSize=hdr.bfOffBits+4*w*h;
    bmi.biSize=sizeof(bmi);bmi.biWidth=w;bmi.biHeight=-h;bmi.biBitCount=32;bmi.biPlanes=1;
    file.wr(hdr);file.wr(bmi);
    for(int i=0;i<h;i++)fwrite((u8*)data.pData+i*data.RowPitch,4,w,file.f);
    ctx->Unmap(tmp,0);
  }
};

