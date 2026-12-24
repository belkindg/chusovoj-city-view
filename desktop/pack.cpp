#include "format.hpp"
#include <map>
#include <tuple>
#include <numeric>
[[noreturn]] void fail(const char* msg){fprintf(stderr,"pack: %s\n",msg);exit(2);}
struct Batches {
  File out;
  vector<Vertex> vertices;
  vector<u32> indices;
  vector<Part> parts;
  u64 total=0,nv=0,ni=0,nd=0;
  explicit Batches(const char* file):out(file,"wb"){}
  void flush(bool force=false){
    if((!force && vertices.size()<1250000)||parts.empty())return;
    Chunk c{VERSION,(u32)vertices.size(),(u32)indices.size(),(u32)parts.size()};
    out.wr(c);out.wr(parts);out.wr(vertices);out.wr(indices);
    nv+=c.vertices;ni+=c.indices;nd+=c.parts;
    total+=sizeof(c)+c.vertices*sizeof(Vertex)+c.indices*4+c.parts*sizeof(Part);
    vertices.clear();indices.clear();parts.clear();
  }
  void finish(){
    flush(true);
    printf("%llu vertices, %llu triangles (all levels), %llu parts, %.1f MiB\n",nv,ni/3,nd,total/1048576.);
  }
};

void land(){
  Terrain terrain;terrain.init("raster.raw",true);
  const auto& m=terrain.grids.front();
  Batches dst("land.bin");
  // All levels use exactly the same boundary. For a distant tile keep its
  // original rim, but collapse the interior of each 18 m cell to a fan.
  constexpr int tile=16;
  for (int j0=0;j0<m.h-1;j0+=tile)for(int i0=0;i0<m.w-1;i0+=tile){
    int i1=min(m.w-1,i0+tile),j1=min(m.h-1,j0+tile);
    Part p;p.flags=LAND|TWO;p.first=(u32)dst.indices.size();
    std::unordered_map<u64,u32> cache;cache.reserve(420);
    vector<u32> coarse;bool sub=false;
    for(int j=j0;j<j1;j++)for(int i=i0;i<i1;i++){
      int index=terrain.which[j*m.w+i];
      const auto& g=terrain.grids[index];
      const int n=(g.w-1)/(g.c-g.a),sx=(i-g.a)*n,sz=(j-g.b)*n;
      ensure(n>0&&n<128&&n*(g.d-g.b)==g.h-1,"Grid scale");
      auto point=[&](int a,int b){
        int x=a+sx,z=b+sz,k=z*g.w+x;
        u64 key=(u64(index)<<32)|u32(k);
        auto [it,fresh]=cache.try_emplace(key,(u32)dst.vertices.size());
        if(fresh){
          float dhx=g.val[k+(x<g.w-1)]-g.val[k-(x>0)];
          float dhz=g.val[k+(z<g.h-1?g.w:0)]-g.val[k-(z>0?g.w:0)];
          V normal=V{-dhx/(1+(x>0&&x<g.w-1)),g.step,-dhz/(1+(z>0&&z<g.h-1))}.unit();
          V pos{m.x+(i+float(a)/n)*m.step,g.val[k],m.z+(j+float(b)/n)*m.step};
          const u8* rgb=g.rgb.data()+k*3;
          dst.vertices.push_back({pos,colorOf(rgb[0],rgb[1],rgb[2]),packedN(normal),0});p.box.add(pos);
        }
        return it->second;
      };
      for(int b=0;b<n;b++)for(int a=0;a<n;a++){
        u32 x=point(a,b),y=point(a,b+1),z=point(a+1,b),w=point(a+1,b+1);
        dst.indices.insert(dst.indices.end(),{x,y,z,z,y,w});
      }
      if(n<=2)coarse.insert(coarse.end(),dst.indices.end()-n*n*6,dst.indices.end());
      // Vertical returns hide sub-centimetre gaps where grids of different
      // resolution meet, without changing a single walkable elevation.
      auto seam=[&](int a,int b,int da,int db,int other){
        if(other==index)return;
        for(int k=0;k<n;k++){
          u32 A=point(a+da*k,b+db*k),B=point(a+da*(k+1),b+db*(k+1));
          Vertex va=dst.vertices[A],vb=dst.vertices[B];
          float drop=other<0?45.f:3.f;
          va.p.y-=drop;vb.p.y-=drop;
          u32 C=dst.vertices.size(),D=C+1;dst.vertices.push_back(va);dst.vertices.push_back(vb);
          for(auto* stream:{&coarse,&dst.indices})stream->insert(stream->end(),{A,C,B,B,C,D});
        }
      };
      int here=j*m.w+i;
      seam(0,0,0,1,i==0?-1:terrain.which[here-1]);
      seam(n,0,0,1,i==m.w-2?-1:terrain.which[here+1]);
      seam(0,0,1,0,j==0?-1:terrain.which[here-m.w]);
      seam(0,n,1,0,j==m.h-2?-1:terrain.which[here+m.w]);
      if(n<=2)continue;
      sub=true;
      u32 center=point(n/2,n/2);
      auto border=[&](int a,int b,int da,int db,bool dense){
        u32 prev=point(a,b);
        for(int r=dense?1:n;r<=n;r+=(dense?1:n)){
          u32 next=point(a+da*r,b+db*r);
          coarse.insert(coarse.end(),{center,prev,next});prev=next;
        }
      };
      border(0,0,0,1,i==i0||i==g.a);
      border(0,n,1,0,j==j1-1||j==g.d-1);
      border(n,n,0,-1,i==i1-1||i==g.c-1);
      border(n,0,-1,0,j==j0||j==g.b);
    }
    p.counts[0]=(u32)(dst.indices.size()-p.first);
    if(sub){p.counts[1]=(u32)coarse.size();dst.indices.insert(dst.indices.end(),coarse.begin(),coarse.end());}
    dst.parts.push_back(p);dst.flush();
  }
  printf("City terrain ");dst.finish();
  // Measured elevation belt outside the street map. Sample its inner edge
  // from the graded surface, not the unmodified DEM.
  File f("horizon.raw");
  int w=f.get<int>(),h=f.get<int>();vector<float> x,z,y;
  f.read(x,w);f.read(z,h);f.read(y,w*h);
  vector<u8> shoulder;f.read(shoulder,3*w*h);
  for(int j=0;j<h;j++)for(int i=0;i<w;i++){
    float dx=max(0.f,max(terrain.minX-x[i],x[i]-terrain.maxX));
    float dz=max(0.f,max(terrain.minZ-z[j],z[j]-terrain.maxZ));
    if(dx+dz<.01f)y[j*w+i]=terrain.at(x[i],z[j]);
  }
  Batches far("hills.bin");
  for(int j0=0;j0<h-1;j0+=48)for(int i0=0;i0<w-1;i0+=48){
    Part p;p.flags=LAND|OUTER|TWO;p.first=(u32)far.indices.size();
    std::unordered_map<int,u32> verts;
    auto add=[&](int i,int j){
      int k=j*w+i;
      auto [it,ins]=verts.try_emplace(k,(u32)far.vertices.size());
      if(ins){
        V v{x[i],y[k],z[j]};
        V n{(y[k-(i>0)]-y[k+(i+1<w)])/108,1,(y[k-(j? w:0)]-y[k+(j+1<h?w:0)])/108};
        float noise=std::sin(v.x*.00371f)*std::cos(v.z*.00236f)*4+std::sin((v.x-v.z)*.0121f)*2;
        float k0=clamp((v.y+8)/110.f,0.f,1.f);
        u32 col=colorOf(int(106-37*k0+noise),int(133-28*k0+noise),int(77-4*k0+noise));
        if(shoulder[3*k])col=colorOf(shoulder[3*k],shoulder[3*k+1],shoulder[3*k+2]);
        far.vertices.push_back({v,col,packedN(n.unit()),0});p.box.add(v);
      }
      return it->second;
    };
    for(int j=j0;j<min(j0+48,h-1);j++)for(int i=i0;i<min(i0+48,w-1);i++){
      float mx=(x[i]+x[i+1])*.5f,mz=(z[j]+z[j+1])*.5f;
      if(mx>terrain.minX&&mx<terrain.maxX&&mz>terrain.minZ&&mz<terrain.maxZ)continue;
      u32 a=add(i,j),b=add(i,j+1),c=add(i+1,j),d=add(i+1,j+1);
      far.indices.insert(far.indices.end(),{a,b,c,c,b,d});
    }
    if(far.indices.size()>p.first){
      p.counts[0]=(u32)(far.indices.size()-p.first);far.parts.push_back(p);far.flush();
    }
  }
  // Highway continuation in the visual strip north of the walk limit.
  for(auto color:{colorOf(116,117,112),colorOf(163,150,128)}){
    vector<V> road;u32 n=f.get<u32>();f.read(road,n);
    Part p;p.flags=LAND|OUTER|TWO;p.first=(u32)far.indices.size();
    for(V v:road){
      p.box.add(v);far.indices.push_back((u32)far.vertices.size());
      far.vertices.push_back({v,color,packedN({0,1,0},TWO),0});
    }
    p.counts[0]=n;far.parts.push_back(p);far.flush();
  }
  printf("Outer terrain ");far.finish();
}

void plants(){
  File f("trees.raw");Tree t;
  std::map<std::pair<int,int>,vector<Tree>> tiles;
  while(f.next(t)){
    ensure(std::isfinite(t.p.y)&&t.h>0&&t.h<100,"Tree height");
    const int r=(t.tint>>16)&255,b=t.tint&255;
    t.tint=(t.tint&0xff00ff00)|r|(b<<16);
    tiles[{int(floor(t.p.x/210)),int(floor(t.p.z/210))}].push_back(t);
  }
  vector<Grove> groves;vector<Tree> all;
  auto level=[](const Tree& a){
    if(a.h<2.5f)return 4;
    if(a.h<5)return 3;
    const unsigned r=(unsigned)std::abs(a.p.z*72341.f+a.p.x*6211.3f)%29;
    return r<6?0:r<14?1:2;
  };
  for(auto& [key,group]:tiles) {
    Grove g;g.start=(u32)all.size();
    std::sort(group.begin(),group.end(),[&](auto&a,auto&b){return level(a)<level(b);});
    for(const auto& a:group){
      g.box.add(a.p+V{a.h*.6f,a.h*1.1f,a.h*.6f});g.box.add(a.p-V{a.h*.6f,1,a.h*.6f});
      for(int n=level(a);n<=4;n++)g.count[4-n]++;
      all.push_back(a);
    }
    groves.push_back(g);
  }
  File out("forest.bin","wb");out.wr(VERSION);out.wr((u32)groves.size());out.wr((u32)all.size());out.wr(groves);out.wr(all);
  printf("Trees %zu in %zu clusters\n",all.size(),groves.size());
}

struct Mapping {
  HANDLE src={},mem={};
  const u32* ptr=nullptr;u64 len=0;
  Mapping(const char* path){
    src=CreateFileA(path,GENERIC_READ,FILE_SHARE_READ,nullptr,OPEN_EXISTING,FILE_FLAG_SEQUENTIAL_SCAN,nullptr);
    ensure(src!=INVALID_HANDLE_VALUE,path);LARGE_INTEGER sz;
    ensure(GetFileSizeEx(src,&sz),"File size");len=sz.QuadPart;
    mem=CreateFileMappingW(src,nullptr,PAGE_READONLY,0,0,nullptr);
    ptr=(const u32*)MapViewOfFile(mem,FILE_MAP_READ,0,0,0);
    ensure(ptr!=nullptr,path);
  }
  ~Mapping(){UnmapViewOfFile(ptr);CloseHandle(mem);CloseHandle(src);}
};
struct Raw {V p;u32 rgba,n;float u,v;};
static_assert(sizeof(Raw)==28);
struct Tri{Raw v[3];};
struct Range {int x,z;u32 tex,flags,phase;vector<u32> list[8];};
struct Key{
  int x,z; u32 tex,flags,phase;
  bool operator==(const Key&)const=default;
};
struct Hash{
  size_t operator()(const Key& k)const{
    return ((u32(k.x)*2654435761U+u32(k.z))*1512619U+k.tex)*3001u+k.flags+k.phase*1717111u;
  }
};
static u16 half(float f){
  u32 n;memcpy(&n,&f,4);u32 v=n&0x7fffffff,sign=(n>>16)&0x8000;
  if(v<0x38800000)return u16(sign);
  if(v>=0x47800000)return u16(sign|0x7bff);
  return u16(sign|((v-0x38000000+0x1000)>>13));
}
struct Walk{V a,b,c;u32 phase;};
void buildings(bool extra=false){
  Mapping input(extra?"extras.raw":"meshes.raw");auto data=input.ptr;
  u32 textureBase=0;
  if(extra){
    File tx("textures.raw");u32 w;
    while(tx.next(w)){u32 h=tx.get<u32>();tx.skip(w*h*4);textureBase++;}
  }
  ensure(input.len%4==0&&input.len/4<0xffffffff,"Size of geometry stream");
  vector<Range> groups;
  std::unordered_map<Key,u32,Hash> classes;
  Terrain ground;ground.init("raster.raw");
  struct Track{float triangles;V first;float period;};
  vector<Track> tracks;
  vector<bool> found;
  if(!extra){
    File f("motion.raw");
    int count=int(f.get<float>()),samples=int(f.get<float>());
    ensure(count>0&&count<FIRST_DOOR&&samples>1&&samples<4096,"Invalid movements");
    for(int i=0;i<count;i++){
      tracks.push_back(f.get<Track>());f.skip(48*samples);
    }
    found.assign(tracks.size(),false);
  }
  File walk(extra?"walk2.bin":"walk.bin","wb");vector<Walk> routes;u64 floors=0;
  auto find=[&](Key key)->Range&{
    auto [it,ins]=classes.try_emplace(key,(u32)groups.size());
    if(ins)groups.push_back(Range{key.x,key.z,key.tex,key.flags,key.phase});
    return groups[it->second];
  };
  u64 sum[8]{},count=0,bad=0;
  u32 remaining=0,mechanism=0;
  for(u64 at=0;at<input.len/4;){
    u32 n=data[at],tex=data[at+1],flags=data[at+2],phase=data[at+3];at+=4;
    if(tex)tex+=textureBase;
    ensure(n>0&&at+u64(n)*21<=input.len/4,"Damaged geometry batch");
    u32 drawFlags=flags&(WATER|BLEND|REPEAT|MIRROR|PLOT_LIGHT|PLOT_LACE|PLOT_GLASS|LOGGIA|PADLOCK|0xffff0000);
    if(flags&REFLECTOR_INPUT)drawFlags|=REFLECTOR_DRAW;
    if(!remaining&&phase>0&&phase<4){
      V first;memcpy(&first,data+at,sizeof(first));
      for(u32 k=0;k<tracks.size();k++){
        if(tracks[k].triangles<n||(first-tracks[k].first).sq()>1.e-6f)continue;
        ensure(!found[k],"Duplicate mechanism");
        remaining=u32(tracks[k].triangles);mechanism=k+1;found[k]=true;break;
      }
    }
    if(remaining){
      ensure(remaining>=n&&phase>0&&phase<4,"Broken mechanism packet");
      drawFlags|=mechanism<<24;remaining-=n;
    }
    for(u32 j=0;j<n;j++,at+=21) {
      const auto& t=*(const Tri*)(data+at);
      V a=t.v[0].p,b=t.v[1].p,c=t.v[2].p,m=(a+b+c)/3.f;
      V ab=b-a,ac=c-a,normal=ab.cross(ac);
      float area2=normal.sq();
      if(!(area2>1e-16f)||!std::isfinite(area2)||std::abs(m.x)>80000||std::abs(m.z)>80000){bad++;continue;}
      float l2=max(max(ab.sq(),ac.sq()),(c-b).sq());
      // Screen footprint. Preserve thin but long rails, cables and trim.
      float importance=std::sqrt(max(area2*.25f,l2*.000018f));
      int band=importance<.0012f?0:importance<.005f?1:importance<.020f?2:importance<.080f?3:importance<.32f?4:importance<1.25f?5:importance<4.8f?6:7;
      // A narrow mast should not lose its shaft while the antenna rack
      // is still visible. The marker never enters the packed normal.
      if((t.v[0].n>>24)==1 && l2>1.f)band=max(band,l2>3.f?6:5);
      // A continuous cliff is visible across the Chusovaya even where its
      // individual limestone facets would disappear. Scree uses normal LOD.
      if((t.v[0].n>>24)==2)band=max(band,6);
      // On Stantsionnaya the extra layer consists of the 110 kV line.
      // Its lattice and suspended spans silhouette against the sky from
      // Yunosti and the bridge, 2–3 km away. Keep small fittings local.
      if(extra && m.x>2170 && m.x<2780 && m.z>-375 && m.z<840 && l2>.36f)
        band=max(band,6);
      if(flags&WATER)band=7;
      auto& group=find({int(floor(m.x/178)),int(floor(m.z/178)),tex,drawFlags,phase});
      // Store the original batch flags in the available upper byte of the normal
      // at pack time via the preceding metadata table. Adjacent triangles can
      // share one draw even when lighting or culling differs.
      group.list[band].push_back((u32)at);
      group.list[band].push_back((flags&3)|((flags>>6)&12)|((flags&CAST)?16:0)|((flags&WALLPAPER_INPUT)?64:0));
      sum[band]++;count++;
      if(!(drawFlags>>24)&&!(flags&(BLEND|WATER)) && std::abs(normal.y)>.025f && normal.y*normal.y>area2*.53f && l2>.035f){
        float h=m.y-ground.at(m.x,m.z);
        if((h>-.05f&&h<2.55f)||(h>=2.55f&&std::abs(normal.y)>.18f&&l2>1.15f)){
          routes.push_back({a,b,c,phase});floors++;
          if(routes.size()>65536){walk.wr(routes);routes.clear();}
        }
      }
    }
  }
  walk.wr(routes);
  if(!tracks.empty()){
    ensure(!remaining,"Truncated mechanism");
    for(int i=0;i<int(tracks.size());i++)if(!found[i]){
      V p=tracks[i].first;printf("Unmatched moving body %d at %f %f %f size %g\n",i,p.x,p.y,p.z,tracks[i].triangles);
    }
    ensure(std::find(found.begin(),found.end(),false)==found.end(),"Mismatched park data");
    printf("%zu moving meshes\n",tracks.size());
  }
  printf("Static faces %llu, degenerate %llu, walkable candidates %llu, batches %zu\n",count,bad,floors,groups.size());
  for(auto n:sum)printf("%llu ",n);puts("");fflush(stdout);
  std::sort(groups.begin(),groups.end(),[](const Range& a,const Range& b){
    return std::tie(a.flags,a.tex,a.phase,a.z,a.x)<std::tie(b.flags,b.tex,b.phase,b.z,b.x);
  });
  Batches dst(extra?"extras.bin":"town.bin");
  vector<u32> cache(1<<19,0);
  for(const auto& r:groups){
    Part p;p.first=dst.indices.size();p.flags=r.flags;p.tex=r.tex;p.phase=r.phase;
    for(int tier=7;tier>=0;tier--){
      const auto& offsets=r.list[tier];
      for(size_t j=0;j<offsets.size();j+=2){
        const Tri& tri=*(const Tri*)(data+offsets[j]);
        for(const Raw& a:tri.v) {
          Vertex v={a.p,a.rgba,(a.n&0xffffffu)|(offsets[j+1]<<24),u32(half(a.u))|(u32(half(a.v))<<16)};
          p.box.add(v.p);
          u32 q[6];memcpy(q,&v,24);
          auto key=(((q[0]*31+q[1])*31+q[2])*31+q[3])^(q[4]*0x9e3779b9u)^q[5];
          u32& id=cache[(key*2654435761u)>>13];
          if(!id||memcmp(&v,&dst.vertices[id-1],sizeof(v))!=0){
            dst.vertices.push_back(v);id=dst.vertices.size();
          }
          dst.indices.push_back(id-1);
        }
      }
      p.counts[tier]=dst.indices.size()-p.first;
    }
    if(p.flags>>24){
      V pad=(p.flags>>24)>=FIRST_DOOR ? V{2,2,2} : V{26,26,26};
      p.box.lo=p.box.lo-pad;p.box.hi=p.box.hi+pad;
    }
    if(p.counts[0])dst.parts.push_back(p);
    if(dst.vertices.size()>=1250000){dst.flush();std::fill(cache.begin(),cache.end(),0);}
  }
  printf("Town ");dst.finish();
}

int main(int argc,char**argv) {
  auto want=[&](const char* key){return argc==1||!strcmp(argv[1],key);};
  if(want("land"))land();
  if(want("trees"))plants();
  if(want("town"))buildings();
  if(want("extras"))buildings(true);
  return 0;
}
