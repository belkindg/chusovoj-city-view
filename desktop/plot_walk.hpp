#pragma once
// The two floors, porch, greenhouses and planting beds have the same
// local axes and clearances as src/garden19/walk.js. All measurements
// of the staircase and room boundaries come from the existing model.
struct PlotWalk {
  struct Site {
    Point origin;
    float base,c,s,floor,upper,west,east;
    float head,foot,outer,inner,edge,wall;
    float deck,tread,rim,low,split,entryBase;
    float ridge,pitch,gap,flat,balLeft,back;
  } site{};
  struct Block{Rect bounds;float floor;};
  static_assert(sizeof(Site)==27*4 && sizeof(Block)==20);
  vector<Block> blocks;
  Ring channel,rim;
  vector<Ring> beds;
  void read(File& f){
    u32 id;
    if(!f.next(id))return; // older guides had no local floor data
    ensure(id==19,"Garden map");
    site=f.get<Site>();
    f.read(blocks,f.get<u32>());
    f.read(channel,f.get<u32>());f.read(rim,f.get<u32>());
    auto n=f.get<u32>();ensure(n<1000,"Garden beds");
    beds.resize(n);for(auto& b:beds)f.read(b,f.get<u32>());
  }
  Point axes(Point p)const{return {p.x*site.c-p.z*site.s,p.z*site.c+p.x*site.s};}
  Point local(Point p)const{return axes(p-site.origin);}
  Point world(Point p)const{return {p.x*site.c+p.z*site.s,p.z*site.c-p.x*site.s};}
  bool covers(Point p)const{
    if(blocks.empty()||(p-site.origin).sq()>32*32)return false;
    const auto q=local(p);
    return q.x>=-19&&q.x<=19&&q.z>=-22&&q.z<=19.6f;
  }
  bool stair(Point q)const{
    return q.x>=site.head&&q.x<site.foot&&q.z>site.outer&&q.z<site.inner;
  }
  bool loft(Point q)const{return q.x>-2.68f&&q.x<2.612f&&q.z>-2.393f&&q.z<2.339f;}
  float height(Point q,float old)const{
    const auto& h=site;
    auto [x,z]=q;
    if(fabsf(x)<=3.85f&&z>=-2.39f&&z<=3.88f){
      if(z<2.34f){
        if(stair(q))return h.floor+(h.upper-h.floor)*clamp((h.foot-x)/(h.foot-h.head),0.f,1.f);
        return old>h.upper-.42f&&loft(q)?h.upper:h.floor;
      }
      float p=x-h.west,run=h.deck+2*h.tread;
      if(p<h.deck&&z<h.rim+.04f)return h.floor;
      if(p<run&&z>=h.low-.053f&&z<=h.split+.05f)
        return h.entryBase+clamp((run-p)/(2*h.tread),0.f,1.f)*(h.floor-h.entryBase);
    }
    if(x>=2.94f&&x<=6.857f&&z>=-18.46f&&z<=-15.793f)return .158f;
    if(z<-10.901f&&z>-13.50f&&x>=-6.682f&&x<1.76f)return .477f;
    if(z<-11.721f&&z>-12.664f&&x>=1.76f&&x<2.369f)return .037f+clamp((2.365f-x)/.605f,0.f,1.f)*.44f;
    if(x>-12.14f&&x<-9.22f&&z>5.95f&&z<10.1f)return .113f;
    if(x>3.752f&&x<5.01f&&z>-14.83f&&z<16.49f)return .053f;
    if(x>=h.west+.139f&&x<=4.484f&&z>=2.408f&&z<=3.583f)return .048f;
    return .025f;
  }
  bool walk(Point p,float oldFoot,float& y)const{
    const Point q=local(p);
    const float h=height(q,oldFoot-site.base);
    y=site.base+h;
    if(oldFoot>-3000&&fabsf(y-oldFoot)>.383f)return false;
    if(stair(q)&&(q.z<site.outer+.108f||q.z>site.inner-.081f))return false;
    const int level=h>site.upper-.38f;
    if(level&&(!loft(q)||(q.x>=site.head-.008f&&q.z>site.edge&&q.z<=site.outer)))return false;
    for(auto& b:blocks)if((b.floor==level||b.floor==2)&&b.bounds.inside(q))return false;
    if(level)return true;
    if(q.z<17.92f&&inside(q,rim)!=inside(q,channel))return false;
    for(auto& b:beds)if(inside(q,b))return false;
    return true;
  }
  float eye(Point p,float y,float usual)const{
    const auto& h=site;
    const Point q=local(p);const auto [x,z]=q;
    y-=h.base;
    if(y<h.upper-.116f&&!stair(q))return usual;
    const float roof=h.ridge-h.pitch*fabsf(x)-h.gap*std::hypot(1.f,h.pitch);
    if((x<h.balLeft+.282f&&z<h.back+.062f)||x<h.west){
      float door=clamp(1.579f-1.3f*(fabsf(x)+h.balLeft+.35f),1.176f,1.57f);
      return clamp(min(door,roof-y-.184f),.69f,usual);
    }
    if(x>=h.east-.052f){
      float door=1.323f+clamp(fabsf(z-h.wall)-.148f,0.f,.389f)*.91f;
      return clamp(min(z<h.edge?door:usual,min(h.flat,roof)-y-.198f),.685f,usual);
    }
    return usual;
  }
};
