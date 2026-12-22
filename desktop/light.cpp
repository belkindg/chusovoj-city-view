// Offline diffuse lighting for the garden house. All coordinates are in
// metres in the house's own frame. The D3D scene keeps its original meshes.
#include "format.hpp"
#include <atomic>
#include <chrono>
#include <thread>
#include <numeric>
[[noreturn]] void fail(const char* text){fprintf(stderr,"house light: %s\n",text);exit(1);}
using std::sqrt;
float length(V a){return sqrt(a.sq());}
V mul(V a,V b){return {a.x*b.x,a.y*b.y,a.z*b.z};}
float axis(V a,int i){return i==0?a.x:i==1?a.y:a.z;}
V safeInv(V v){
  auto inv=[](float t){return fabsf(t)>1e-10f?1/t:copysignf(1.e10f,t);};
  return {inv(v.x),inv(v.y),inv(v.z)};
}
float area(const Box& b){
  V d=b.hi-b.lo;return d.x*d.y+d.x*d.z+d.y*d.z;
}
struct Triangle {
  V a,b,c,albedo;u32 local;
  V mid()const{return (a+b+c)/3;}
};
static_assert(sizeof(Triangle)==52);
struct Batch {
  u32 chunk,part,first,count,texture,flags,kind,n;
  u32 base;
};
struct Lamp {V center,span;};
vector<Triangle> faces;
vector<Batch> batches;
vector<Lamp> panes;
vector<V> eyes;
struct Edge {V o,a,b;u32 id;};
struct Node {Box box;u32 start=0,count=0;};
struct Bin{
  Box box;u32 n=0;
  void add(const Box& b,u32 count=1){
    if(count){n+=count;box.add(b.lo);box.add(b.hi);}
  }
};
struct Hit {float t;int id=-1;};
struct Scene {
  vector<Node> nodes{Node{}};
  vector<u32> indices;
  vector<Box> bounds;
  vector<Edge> geom;
  void build(u32 id,u32 start,u32 end){
    Box b,centers;
    for(u32 j=start;j<end;++j){
      const auto& q=bounds[indices[j]];
      b.add(q.lo);b.add(q.hi);centers.add(q.mid());
    }
    nodes[id].box=b;
    const u32 size=end-start;
    float best=area(b)*(size-1);
    int split=-1;float pos=0;
    if(size>4){
      constexpr int bins=12;
      for(int i=0;i<3;i++){
        float l=axis(centers.lo,i),s=axis(centers.hi,i)-l;
        if(s<1e-5f)continue;
        Bin group[bins],left,right;float cost[bins];float scale=bins/s;
        for(u32 j=start;j<end;j++){
          auto& box=bounds[indices[j]];
          int k=clamp(int((axis(box.mid(),i)-l)*scale),0,bins-1);
          group[k].add(box);
        }
        for(int k=0;k<bins-1;k++){
          left.add(group[k].box,group[k].n);
          cost[k]=area(left.box)*left.n;
        }
        for(int k=bins-1;k>0;k--){
          right.add(group[k].box,group[k].n);
          float c=area(right.box)*right.n+cost[k-1];
          if(c<best){best=c;split=i;pos=l+k/scale;}
        }
      }
    }
    u32 mid=start;
    if(split>=0)mid=std::partition(indices.begin()+start,indices.begin()+end,
      [&](u32 k){return axis(bounds[k].mid(),split)<pos;})-indices.begin();
    if(mid<=start||mid>=end){
      nodes[id].count=size;
      nodes[id].start=(u32)geom.size();
      for(u32 j=start;j<end;++j){
        const u32 k=indices[j];const auto& t=faces[k];
        geom.push_back({t.a,t.b-t.a,t.c-t.a,k});
      }
      return;
    }
    const u32 child=(u32)nodes.size();
    nodes[id].start=child;nodes.resize(child+2);
    build(child,start,mid);build(child+1,mid,end);
  }
  void init(){
    bounds.resize(faces.size());
    for(const auto& b:batches){
      if(b.flags>>24)continue;
      for(u32 i=b.base;i<b.base+b.n;i++){
        const auto& t=faces[i];
        if((t.b-t.a).cross(t.c-t.a).sq()<2.e-14f)continue;
        auto& a=bounds[i];a.add(t.a);a.add(t.b);a.add(t.c);
        indices.push_back(i);
      }
    }
    build(0,0,(u32)indices.size());
    indices.clear();bounds.clear();
  }
  static float enter(const Box& b,V origin,V inv,float maxd){
    V u=mul(b.lo-origin,inv),v=mul(b.hi-origin,inv);
    float lo=max(max(min(u.x,v.x),min(u.y,v.y)),max(0.f,min(u.z,v.z)));
    float hi=min(min(max(u.x,v.x),max(u.y,v.y)),min(maxd,max(u.z,v.z)));
    return lo<=hi?lo:1.e15f;
  }
  template<bool any=false>Hit trace(V o,V d,float maxd)const{
    const V inv=safeInv(d);
    struct Visit{u32 id;float t;};
    Visit todo[80]={{0,0}};int n=1;
    Hit hit{maxd};
    while(n){
      Visit visit=todo[--n];if(visit.t>hit.t)continue;
      const auto& node=nodes[visit.id];
      if(node.count){
        for(u32 j=node.start;j<node.start+node.count;j++){
          auto& e=geom[j];
          V p=d.cross(e.b);float det=e.a.dot(p);
          if(fabsf(det)<1e-11f)continue;
          float a=1.f/det;
          V t=o-e.o;float u=t.dot(p)*a;
          if(u<0||u>1)continue;
          V q=t.cross(e.a);float v=d.dot(q)*a;
          if(v<0||u+v>1)continue;
          float dist=e.b.dot(q)*a;
          if(dist>.00015f&&dist<hit.t){
            hit={dist,int(e.id)};
            if(any)return hit;
          }
        }
      }else{
        auto l=node.start,r=l+1;
        float a=enter(nodes[l].box,o,inv,hit.t),b=enter(nodes[r].box,o,inv,hit.t);
        if(a<b){std::swap(a,b);std::swap(l,r);}
        if(a<hit.t)todo[n++]={l,a};
        if(b<hit.t)todo[n++]={r,b};
      }
    }
    return hit;
  }
  bool clear(V o,V delta)const{return trace<true>(o,delta,.9998f).id<0;}
} scene;
using Clock=std::chrono::steady_clock;
const auto startTime=Clock::now();
void status(const char* title){
  printf("%6.2fs  %s\n",std::chrono::duration<double>(Clock::now()-startTime).count(),title);
  fflush(stdout);
}
template<class F>void jobs(size_t n,const F& run,int step=16){
  std::atomic<size_t> next{};
  vector<std::thread> workers;
  for(unsigned i=0;i<clamp(std::thread::hardware_concurrency(),2u,18u)-1;i++)workers.emplace_back([&](){
    for(;;){size_t j=next.fetch_add(step);if(j>=n)break;
      for(size_t k=j;k<min(n,j+step);++k)run(k);}
  });
  for(auto& w:workers)w.join();
}
V tangent(V n){
  return (fabsf(n.y)<.8f?V{0,1,0}:V{1,0,0}).cross(n).unit();
}
float fract(float x){return x-floorf(x);}
float radical(int k){
  u32 v=(u32)k;
  v=((v&0x55555555u)<<1)|((v&0xaaaaaaaau)>>1);
  v=((v&0x33333333u)<<2)|((v&0xccccccccu)>>2);
  v=((v&0x0f0f0f0fu)<<4)|((v&0xf0f0f0f0u)>>4);
  v=((v&0x00ff00ffu)<<8)|((v&0xff00ff00u)>>8);
  v=(v<<16)|(v>>16);
  return float(v)*2.32830644e-10f;
}
float hash01(u32 h){
  h^=h>>16;h*=0x7feb352d;h^=h>>15;h*=0x846ca68b;h^=h>>16;
  return float(h&0xffffffu)/16777216.f;
}
struct RaySet{
  vector<V> v;
  void init(int n){
    for(int j=0;j<n;j++){
      float r=(j+.5f)/n,a=radical(j)*2*pi;
      v.push_back({sqrt(r)*cosf(a),sqrt(r)*sinf(a),sqrt(1-r)});
    }
  }
};
RaySet rays,coarse;
float density;
int directSamples;
constexpr int width=4096;
struct Row{
  V axis;float offset;
  float at(V p)const{return axis.dot(p)+offset;}
};
struct MapUV{Row x,y;};
struct Patch{
  int face,other;
  V base,dx,dy,normal;
  float sx,sy;
  int x,y,w,h;
  V point(int i,int j)const{
    float u=w==1?.5f:clamp(i/float(w-1),.0007f,.9993f);
    float v=h==1?.5f:clamp(j/float(h-1),.0007f,.9993f);
    V p=base+dx*u+dy*v;
    if(other>=0)return p;
    // A rectangular chart also has samples outside a single triangle.
    // Keep their origins on the upholstered face instead of tracing from
    // inside the neighbouring cushion or through a thin fold.
    const auto& t=faces[face];
    if(w==1&&h==1)return t.mid();
    V a=t.b-t.a,b=t.c-t.a;
    float area2=a.cross(b).dot(normal);
    float sb=(p-t.a).cross(b).dot(normal)/area2;
    float sc=a.cross(p-t.a).dot(normal)/area2;
    float sa=max(.003f,1.f-sb-sc);
    sb=max(.003f,sb);sc=max(.003f,sc);
    return t.a+(a*sb+b*sc)/(sa+sb+sc);
  }
  int index(int i,int j)const{return (y+j)*width+x+i;}
};
vector<MapUV> uv;
vector<u32> chart;
vector<Patch> tiles;
int height;
vector<V> direct,outgoing,indirect;
vector<float> contact;


// Both sides of the interior lining are modelled by separate thin sheets.
// Winding alone is ambiguous. Select the open side, including for the
// inside of boxes with a thin, enclosed air gap behind the face.
float openness(V p,V n){
  V a=tangent(n),b=n.cross(a);
  float sum=0;
  for(V d:{n,n*.61f+a*.79f,n*.61f-a*.79f,n*.61f+b*.79f,n*.61f-b*.79f}){
    auto h=scene.trace(p+n*.0007f,d,.46f);
    sum+=sqrt(h.t);
  }
  return sum;
}
bool inside(V p){
  if(p.y<.635f||p.y>5.97f||fabsf(p.x)>3.773f||p.z< -2.286f||p.z>3.777f)return false;
  if(p.z>2.28f)return p.x< -1.88f && p.y<2.962f;
  if(p.y>3&&p.y>6.06f-fabsf(p.x)*.75f)return false;
  return true;
}
// An unoccluded sight line from a measured interior viewpoint identifies
// the room side even behind a tall sofa or a very close adjacent lining.
float facing(const Patch& t){
  V n=t.normal,p=faces[t.face].mid();
  if(fabsf(n.y)>.999f){
    for(float y:{.67f,3.f})if(fabsf(p.y-y)<.001f)return n.y;
    for(float y:{2.83f,5.203f})if(fabsf(p.y-y)<.001f)return -n.y;
  }
  if(fabsf(n.x)>.999f){
    for(float x:{-1.85f,1.252f,-1.848f,-3.651f})if(fabsf(p.x-x)<.0017f)return n.x;
    for(float x:{1.148f,-1.958f,3.668f})if(fabsf(p.x-x)<.0017f)return -n.x;
  }
  if(fabsf(n.z)>.999f){
    if(fabsf(p.z-2.18f)<.0017f||fabsf(p.z-1.515f)<.0017f)return -n.z;
    if(fabsf(p.z+2.188f)<.0017f||fabsf(p.z+1.267f)<.0017f)return n.z;
  }
  for(auto eye:eyes){
    V d=eye-p;
    if(d.sq()>3.7f*3.7f||fabsf(n.dot(d))<.07f)continue;
    if(scene.clear(eye,p-eye))return d.dot(n);
  }
  return 0;
}
void makePatches(){
  chart.assign(faces.size(),0);tiles.reserve(faces.size());
  for(const auto& group:batches){
    if(group.flags>>24)continue;
    for(u32 i=group.base;i<group.base+group.n;i++){
      const auto& t=faces[i];
      if(!inside(t.mid())&&!inside(t.a)&&!inside(t.b)&&!inside(t.c))continue;
      V a=t.b-t.a,b=t.c-t.b;
      V normal=a.cross(b);
      if(normal.sq()<2.e-14f)continue;
      normal=normal.unit();
      int pair=-1;
      if(i+1<group.base+group.n){
        auto& u=faces[i+1];
        if((u.a-t.a).sq()<1.e-9f&&(u.b-t.c).sq()<1.e-9f&&(u.c-t.a-b).sq()<1.e-6f)
          pair=int(i+1);
      }
      // A planar chart on the surface's own axes keeps oblique boards
      // aligned under the eaves. Single triangles get a bounding rectangle.
      // The fourth corner of a skew patch can extend past the bounds of
      // the first triangle. Include it before packing neighbouring charts.
      V x=a.unit(),y=normal.cross(x);
      V c=t.c-t.a,d=pair>=0?faces[pair].c-t.a:V{};
      float x0=min(0.f,min(x.dot(c),x.dot(d))),x1=max(length(a),max(x.dot(c),x.dot(d)));
      float y0=min(0.f,y.dot(d)),y1=max(y.dot(c),y.dot(d));
      float lx=x1-x0,ly=y1-y0;
      V base=t.a+x*x0+y*y0;
      if(min(lx,ly)<.00002f)continue;
      tiles.push_back({int(i),pair,base,x*lx,y*ly,normal,lx,ly});
      if(pair>=0)i++;
    }
  }
  jobs(tiles.size(),[](size_t k){
    auto& t=tiles[k];V mid=faces[t.face].mid();V n=t.normal;
    float front=openness(mid,n),back=openness(mid,n*(-1));
    if(t.other>=0&&t.sx*t.sy>.04f){
      V m=faces[t.other].mid();
      front+=openness(m,n);back+=openness(m,n*(-1));
    }
    float side=facing(t);
    if(side<0||(side==0&&back>front))t.normal=n*(-1);
    float rate=density;
    if(side==0&&max(front,back)<.49f)rate*=.38f;
    auto samples=[&](float d){return d*rate<.58f?1:clamp(1+int(ceilf(d*rate)),2,768);};
    t.w=samples(t.sx);t.h=samples(t.sy);
    if(t.sx*t.sy*rate*rate<.17f)t.w=t.h=1;
    if(t.h>t.w){
      std::swap(t.w,t.h);std::swap(t.sx,t.sy);std::swap(t.dx,t.dy);
    }
  });
  std::stable_sort(tiles.begin(),tiles.end(),[](auto& a,auto& b){return a.h>b.h;});
  int x=0,y=0,row=0;size_t total=0;
  for(auto& t:tiles){
    if(x+t.w>width){y+=row;x=row=0;}
    row=max(row,t.h);t.x=x;t.y=y;x+=t.w;
    total+=t.w*t.h;
  }
  height=y+row;
  ensure(height>0&&height<=8192,"Light atlas size");
  uv={{}};
  for(auto& t:tiles){
    Row a{t.dx*((t.w-1.f)/(t.sx*t.sx*width)),0},b{t.dy*((t.h-1.f)/(t.sy*t.sy*height)),0};
    a.offset=(t.x+.5f)/width-a.axis.dot(t.base);
    b.offset=(t.y+.5f)/height-b.axis.dot(t.base);
    chart[t.face]=(u32)uv.size();
    if(t.other>=0)chart[t.other]=chart[t.face];
    uv.push_back({a,b});
  }
  printf("%zu surfaces, %zu light samples, atlas %d x %d\n",tiles.size(),total,width,height);
}
struct Source{V p,du,dv,normal,power;float area;};
vector<Source> sources;
void fixtures(){
  for(const auto& lamp:panes){
    V p=lamp.center,size=lamp.span;
    bool side=size.x<.04f;
    V n=side?V{copysignf(1,-p.x),0,0}:V{0,0,copysignf(1,-p.z)};
    // A diffuse opening behind the curtains. Move the emitting plane
    // inside the reveal, especially the small frosted pane in the bath.
    bool bath=p.x< -3.6f&&p.z<0;
    V tint=bath?V{12,14,17}:V{4.12f,4.7f,5.48f};
    if(p.y>3)tint=tint*1.07f;
    if(p.x>1.8f)tint=tint*1.18f;
    sources.push_back({p+n*(bath?.077f:.044f),{size.x,0,size.z},{0,size.y,0},n,tint,(size.x+size.z)*size.y});
  }
  // Ceiling bulbs are small warm emitters. The one above the folded
  // bench in the bath is visible in the original photograph 134.
  for(auto p:{V{-3.328f,2.64f,.423f},V{-.162f,2.66f,.042f},V{-2.85f,2.65f,2.37f}}){
    float strength=p.x< -3?.249f:.006f;
    sources.push_back({p,{.105f,0,0},{0,.11f,0},{},V{1,.59f,.29f}*strength,0});
  }
}
struct Incident{V color;float open;};
V directAt(V p,V n,int count,u32 seed){
  V e{};
  float x=hash01(seed),y=hash01(seed+3379);
  for(auto& source:sources){
    V d=source.p-p;
    if(n.dot(d)+.5f*(fabsf(source.du.dot(n))+fabsf(source.dv.dot(n)))<=0)continue;
    if(source.area>0&&source.normal.dot(d)>=0)continue;
    if(d.sq()>5.4f*5.4f)continue;
    int samples=source.area==0?max(2,count/5):count;
    if(d.sq()>9)samples=max(2,samples/3);
    float factor=0;
    for(int k=0;k<samples;k++){
      float a=fract(x+(k+.5f)/samples)-.5f,b=fract(y+radical(k))-.5f;
      V r=d+source.du*a+source.dv*b;
      float cosIn=n.dot(r);
      if(cosIn<=0)continue;
      float rr=max(.008f,r.sq());
      float kLight=source.area>0?source.area/pi*cosIn*(-source.normal.dot(r))/(rr*rr):cosIn/((rr+.026f)*sqrt(rr));
      if(kLight>0&&scene.clear(p,r))factor+=min(kLight,source.area>0?2.25f:30.f);
    }
    e=e+source.power*(factor/samples);
  }
  return e;
}
V getLight(const vector<V>& map,int face,V p){
  u32 index=chart[face];
  if(!index)return {};
  auto& t=tiles[index-1];
  float x=clamp(uv[index].x.at(p)*width-t.x-.5f,0.f,t.w-1.f);
  float y=clamp(uv[index].y.at(p)*height-t.y-.5f,0.f,t.h-1.f);
  int a=int(x),b=int(y),c=min(t.w-1,a+1),d=min(t.h-1,b+1);
  V u=map[t.index(a,b)]*(1-(x-a))+map[t.index(c,b)]*(x-a);
  V v=map[t.index(a,d)]*(1-(x-a))+map[t.index(c,d)]*(x-a);
  return (u*(1-(y-b))+v*(y-b));
}
Incident diffuse(V p,V n,u32 seed,const RaySet& set){
  V s=tangent(n),t=n.cross(s);
  float k=hash01(seed)*6.2831853f;
  V x=s*cosf(k)+t*sinf(k),y=n.cross(x),e{};
  float openness=0;
  for(auto d:set.v){
    V dir=x*d.x+y*d.y+n*d.z;
    Hit hit=scene.trace(p,dir,9.f);
    // Short-range occlusion is stored separately from incident light,
    // preserving soft contact at the feet of furniture and at joints.
    openness+=hit.t/(hit.t+.078f);
    if(hit.id<0)continue;
    V point=p+dir*hit.t;
    V value=getLight(outgoing,hit.id,point);
    if(chart[hit.id]&&tiles[chart[hit.id]-1].normal.dot(dir)>.01f)value=value*.06f;
    e=e+mul(faces[hit.id].albedo,value);
  }
  return {e/float(set.v.size()),openness/set.v.size()};
}


template<class Fn>void eachTexel(Fn method){
  // Split up large sheets so the first walls and the floor can be traced
  // on different cores. Shuffling is unnecessary for small charts.
  struct Strip{int tile,y0,y1;};
  vector<Strip> work;
  for(int k=0;k<(int)tiles.size();++k){
    auto& t=tiles[k];int step=max(1,384/t.w);
    for(int j=0;j<t.h;j+=step)work.push_back({k,j,min(t.h,j+step)});
  }
  jobs(work.size(),[&](size_t id){
    auto [k,y0,y1]=work[id];auto& t=tiles[k];
    for(int j=y0;j<y1;j++)for(int i=0;i<t.w;i++){
      int index=t.index(i,j);V p=t.point(i,j);
      // Intersections between thin cladding and the frame have common
      // edges. Begin a fraction of a millimetre on the illuminated side.
      p=p+t.normal*.00083f;
      method(t,i,j,index,p);
    }
  },2);
}
void soften(vector<V>& image,float radius){
  vector<V> result=image;
  jobs(tiles.size(),[&](size_t k){
    const auto& t=tiles[k];
    if(t.w*t.h<=3)return;
    for(int j=0;j<t.h;j++)for(int i=0;i<t.w;i++){
      int idx=t.index(i,j);
      V a=image[idx],sum=a;float gain=1;
      for(int v=max(0,j-1);v<=min(t.h-1,j+1);v++)
      for(int u=max(0,i-1);u<=min(t.w-1,i+1);u++){
        int m=t.index(u,v);if(idx==m)continue;
        V b=image[m];
        float w=(u==i||v==j?.62f:.38f)*radius/(1.f+7.f*fabsf(contact[m]-contact[idx]));
        w/=1.f+1.6f*(a-b).sq()/(.005f+a.sq()+b.sq());
        sum=sum+b*w;gain+=w;
      }
      result[idx]=sum/gain;
    }
  });
  image.swap(result);
}
void illuminate(int bounces){
  size_t count=width*height;
  direct.resize(count);indirect.resize(count);contact.assign(count,1);
  eachTexel([&](const Patch& tile,int,int,int index,V p){
    V e=directAt(p,tile.normal,directSamples,index);
    direct[index]=e;
  });
  status("windows and ceiling lamps");
  soften(direct,.88f);
  outgoing=direct;
  for(int pass=1;pass<=bounces;pass++){
    eachTexel([&](const Patch& t,int,int,int index,V p){
      const auto& samples=t.w*t.h<=2?coarse:rays;
      auto r=diffuse(p,t.normal,index+pass*29711,samples);
      indirect[index]=r.color;
      if(pass==1)contact[index]=r.open;
    });
    soften(indirect,1.5f);soften(indirect,1);
    for(size_t i=0;i<count;i++)outgoing[i]=direct[i]+indirect[i];
    status("diffuse bounce");
  }
}
#include "reflections.hpp"
void writeAtlas(){
  // Each draw references the same prefix of its full index list at all
  // levels of detail. A missing triangle keeps the normal city shader.
  struct Binding{u32 chunk,part,first,count,texture,flags,kind,base;};
  vector<Binding> binding;
  vector<u32> ids(1);
  for(auto& b:batches){
    u32 base=u32(ids.size());
    binding.push_back({b.chunk,b.part,b.first,b.count,b.texture,b.flags,b.kind,base});
    ids.resize(base+b.count/3);
    for(u32 j=0;j<b.n;j++)ids[base+faces[b.base+j].local]=chart[b.base+j];
  }
  vector<u32> pixels;
  pixels.reserve(outgoing.size());
  for(size_t i=0;i<outgoing.size();++i){
    V e=outgoing[i];
    auto code=[](float a){return u32(clamp(sqrt(max(0.f,a))*127.5f+.5f,0.f,255.f));};
    pixels.push_back(code(e.x)|(code(e.y)<<8)|(code(e.z)<<16)|(u32(clamp(contact[i],0.f,1.f)*255+.5f)<<24));
  }
  File f("interior.bin","wb");
  f.wr(0x31494c48u);f.wr(width);f.wr(height);
  f.wr(u32(binding.size()));f.wr(binding);
  f.wr(u32(ids.size()));f.wr(ids);
  f.wr(u32(uv.size()));f.wr(uv);
  f.wr(pixels);
  writeReflections(f,pixels);
}
int main(int argc,char** argv){
  density=argc>1?float(atof(argv[1])):64;
  directSamples=argc>2?atoi(argv[2]):64;
  int raysPer=argc>3?atoi(argv[3]):80;
  int bounceCount=argc>4?atoi(argv[4]):3;
  ensure(density>=8&&density<=128&&directSamples>0&&raysPer>0&&bounceCount>0,"Baking parameters");
  File f("house.raw");u32 lights=f.get<u32>(),parts=f.get<u32>(),views=f.get<u32>();
  f.read(eyes,views);
  f.read(panes,lights);
  for(u32 i=0;i<parts;i++){
    Batch b{};
    ensure(fread(&b,sizeof(u32),8,f.f)==8,"Batch header");
    b.base=u32(faces.size());batches.push_back(b);
    faces.resize(faces.size()+b.n);
    ensure(fread(faces.data()+b.base,sizeof(Triangle),b.n,f.f)==b.n,"Triangle data");
  }
  printf("%zu faces, %zu sources, %.0f samples/m, %d direct, %d diffuse\n",faces.size(),panes.size(),density,directSamples,raysPer);
  rays.init(raysPer);coarse.init(max(6,raysPer/3));
  scene.init();fixtures();
  status("acceleration structure");
  makePatches();status("light charts");
  illuminate(bounceCount);writeAtlas();status("interior.bin");
  return 0;
}

