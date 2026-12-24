#pragma once
#include <io.h>
#include <memory>

// Keep the original distant terrain resident. Detailed tiles can be read
// again from the same immutable land.bin export, even after changing cwd.
struct TerrainPages{
  struct Tile{
    Part part;
    const u8 *vertices,*indices;
    u32 firstVertex,vertexCount;
    bool plain;
    size_t bytes=0;
    std::unique_ptr<Batch> batch;
  };
  const u8* source=nullptr;
  vector<Tile> tiles;
  vector<u8> vertices;
  vector<u32> indices;
  vector<u16> packed;
  V anchor{};
  float radius=0;
  TerrainPages()=default;
  TerrainPages(const TerrainPages&)=delete;
  TerrainPages& operator=(const TerrainPages&)=delete;
  ~TerrainPages(){if(source)UnmapViewOfFile(source);}

  // If mapping isn't available, retain both LODs in the normal buffers.
  void open(FILE* file){
    auto disk=reinterpret_cast<HANDLE>(_get_osfhandle(_fileno(file)));
    HANDLE map=CreateFileMappingW(disk,nullptr,PAGE_READONLY,0,0,nullptr);
    if(!map)return;
    source=static_cast<const u8*>(MapViewOfFile(map,FILE_MAP_READ,0,0,0));
    CloseHandle(map);
  }

  void split(Batch& b,vector<Vertex>& v,vector<u32>& idx,size_t offset){
    if(!source||std::none_of(b.parts.begin(),b.parts.end(),[](const Part& p){return p.counts[1]!=0;}))return;
    const u8* vb=source+offset;
    const u8* ib=vb+v.size()*sizeof(Vertex);
    const bool plain=Batch::plain(v);
    b.detail.resize(b.parts.size());
    vector<Vertex> farVertices;
    vector<u32> remap(v.size(),~0u);
    size_t next=0;
    for(size_t i=0;i<b.parts.size();i++){
      Part& p=b.parts[i];
      size_t first=p.first;
      ensure(first>=next&&first+p.counts[0]+p.counts[1]<=idx.size(),"Terrain index range");
      if(p.counts[1]){
        // Each tile's original vertices form one continuous range.
        u32 lo=~0u,hi=0;
        for(size_t j=first;j<first+p.counts[0];j++){lo=min(lo,idx[j]);hi=max(hi,idx[j]);}
        ensure(lo<=hi&&hi<v.size(),"Terrain vertex range");
        Part fine=p;fine.first=0;fine.counts[1]=0;
        tiles.push_back({fine,vb+lo*sizeof(Vertex),ib+first*sizeof(u32),lo,hi-lo+1,plain});
        b.detail[i]=u32(tiles.size());
        first+=p.counts[0];p.counts[0]=p.counts[1];p.counts[1]=0;
      }
      // Reindex only the vertices used by this LOD. Preserve triangle
      // order and copy the exact original rim, normals and colours.
      p.first=u32(next);
      for(size_t j=first;j<first+p.counts[0];j++){
        const u32 k=idx[j];
        ensure(k<v.size(),"Terrain vertex");
        if(remap[k]==~0u){remap[k]=u32(farVertices.size());farVertices.push_back(v[k]);}
        idx[next++]=remap[k];
      }
    }
    v.swap(farVertices);idx.resize(next);
  }

  const Batch* fine(const Batch& b,const Part& p)const{
    if(b.detail.empty())return nullptr;
    const u32 page=b.detail[&p-b.parts.data()];
    return page?tiles[page-1].batch.get():nullptr;
  }

  // Tile spans have already been validated when building the distant LOD.
  // Pack directly from the mapped file, without copying full-size meshes.
  template<class T>static const void* localIndices(const Tile& t,vector<T>& scratch){
    const size_t count=t.part.counts[0];
    if(scratch.size()<count)scratch.resize(count);
    for(size_t i=0;i<count;i++){
      u32 k;memcpy(&k,t.indices+i*sizeof(u32),sizeof(k));
      scratch[i]=T(k-t.firstVertex);
    }
    return scratch.data();
  }

  template<class Upload>
  void update(V eye,float details,size_t& total,Upload upload){
    // Full detail ends at 2,219.4 m in the highest setting. Include
    // altitude, the mirrored camera, and motion between cache checks.
    constexpr float step=96.f;
    float keep=max(3072.f,1370.f*details+16.f);
    if(tiles.empty()||(radius==keep&&(anchor-eye).sq()<step*step))return;
    anchor=eye;radius=keep;
    const float load=keep+step,drop=keep+4*step;
    // Release old pages before allocating the destination of a teleport.
    for(auto& t:tiles)if(t.batch&&t.part.box.sq(eye)>drop*drop){
      t.batch.reset();total-=t.bytes;t.bytes=0;
    }
    for(auto& t:tiles)if(!t.batch&&t.part.box.sq(eye)<=load*load){
      t.batch=std::make_unique<Batch>();
      auto& b=*t.batch;
      b.parts.push_back(t.part);b.box=t.part.box;
      const void* data=t.vertices;
      if(t.plain){
        constexpr size_t stride=Batch::plainStride;
        if(vertices.size()<t.vertexCount*stride)vertices.resize(t.vertexCount*stride);
        for(size_t k=0;k<t.vertexCount;k++)memcpy(vertices.data()+k*stride,t.vertices+k*sizeof(Vertex),stride);
        data=vertices.data();b.stride=stride;
      }
      if(t.vertexCount<=65535)b.bases.push_back(0);
      const void* local=b.bases.empty()?localIndices(t,indices):localIndices(t,packed);
      t.bytes=upload(b,data,t.vertexCount,local,t.part.counts[0]);total+=t.bytes;
    }
  }
};
