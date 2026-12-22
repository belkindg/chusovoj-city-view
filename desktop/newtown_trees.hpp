#pragma once
// Street trees use the photographed/map planting positions and surveyed
// species. Only instancing changes. Keep the original groves for the skyline.
#include <map>
#include <tuple>

struct StreetCluster {Box box;u32 first=0,count=0;int kind=8;};
using StreetClusters=std::unordered_map<u32,vector<StreetCluster>>;
inline void splitStreetTrees(StreetClusters& district,const vector<Grove>& groups,vector<Tree>& trees) {
  auto marked=[](Tree t){return (t.tint&0x80000000u)!=0;};
  size_t total=0;
  for(auto& g:groups){
    u32 end=g.start+g.count[0];
    if(!std::any_of(trees.begin()+g.start,trees.begin()+end,marked))continue;
    // Supplement a grove only at walking distance. The prefix counts in
    // the original buffer still serve the five distance bands in flight.
    std::map<std::tuple<int,int,int>,vector<Tree>> cells;
    for(u32 i=g.start;i<end;i++){
      Tree& t=trees[i];
      if(!marked(t)){cells[{8,0,0}].push_back(t);continue;}
      t.tint&=0x7fffffff;
      int kind=t.tint>>24;
      ensure(kind<8,"Plant species");
      cells[{kind,int(floor(t.p.x/55)),int(floor(t.p.z/55))}].push_back(t);total++;
    }
    auto& sections=district[g.start];
    for(auto& [key,row]:cells){
      StreetCluster group;
      group.kind=std::get<0>(key);group.first=u32(trees.size());group.count=u32(row.size());
      for(auto& t:row){
        group.box.add(t.p-V{t.h*.69f,1,t.h*.69f});
        group.box.add(t.p+V{t.h*.69f,t.h*1.2f,t.h*.69f});
      }
      trees.insert(trees.end(),row.begin(),row.end());
      sections.push_back(group);
    }
  }
  report("New Town: %zu mapped trees and shrubs in %zu groves",total,district.size());
}

struct TwigPoint { V p,normal; float corner; };
struct StreetTree {
  vector<TwigPoint> mesh;
  u32 seed=51295;
  float random(){seed=seed*1664525u+1013904223u;return float(seed>>8)*(1.f/16777216);}
  V around(float angle){return {cosf(angle),0,sinf(angle)};}
  void limb(V a,V b,float radius,float tip,int sides){
    V axis=(b-a).unit();
    V x=axis.cross({0,0,1}).unit(),z=axis.cross(x);
    auto ring=[=](float theta){return x*cosf(theta)+z*sinf(theta);};
    for(int j=0;j<sides;j++){
      V l=ring(2*pi*j/sides),r=ring(2*pi*(j+1)/sides);
      TwigPoint A{a+l*radius,l,0},B{a+r*radius,r,0},C{b+r*tip,r,0},D{b+l*tip,l,0};
      mesh.insert(mesh.end(),{A,B,C,A,C,D});
    }
  }
  // Crossed branch sprays, never billboards. Keep the bends attached to
  // their twigs when seen from behind the crown or from a balcony.
  void leaf(V a,V b,float width,float angle,V n,int kind) {
    V along=(b-a).unit();
    V across=along.cross(fabsf(along.y)>.9f?V{1,0,0}:V{0,1,0}).unit();
    across=(across*cosf(angle)+along.cross(across)*sinf(angle))*(width*.5f);
    float id=1.f+kind*4;
    V tilt={0,.22f,0};
    TwigPoint A{a-across,n*.83f-tilt,id},B{a+across,n*.83f-tilt,id+1},
              C{b+across,n+tilt,id+3},D{b-across,n+tilt,id+2};
    mesh.insert(mesh.end(),{A,B,C,A,C,D});
  }
  explicit StreetTree(int k){
    seed+=1409*k;
    const bool shrub=k==6,spruce=k==1,pine=k==3,needle=spruce||pine,birch=k==2,poplar=k==4,willow=k==7,fruit=k==5;
    const float width=shrub?.468f:pine?.235f:spruce?.225f:poplar?.139f:birch?.241f:willow?.397f:.31f;
    const float low=shrub?.005f:pine?.668f:spruce?.119f:birch?.27f:willow?.252f:fruit?.206f:poplar?.21f:.274f;
    const float trunk=shrub?.018f:fruit?.017f:willow?.019f:birch?.0084f:poplar?.0105f:.0124f;
    const float meander=shrub?.01f:needle?.008f:birch?.034f:.026f;
    auto core=[&](float y){return V{(sinf(y*7)*.58f+.14f*y)*y*meander,y,sinf(y*6+2.8f)*y*meander};};
    auto radius=[&](float t){return trunk*(1.f-.93f*t+.37f*max(0.f,1-t*12));};
    for(float y=-.027f;y<.875f;){
      float t=y+.127f;limb(core(y),core(t),radius(y),radius(t),y<low?8:5);y=t;
    }
    int count=shrub?16:spruce?63:pine?33:poplar?34:birch?32:30;
    for(int j=0;j<count;j++){
      float t=(j+random()*.8f)/count,angle=2.399964f*j+random()*.55f;
      float base=low+(.93f-low)*t;
      float crownRadius=width*(spruce?1-t:sqrtf(max(.045f,1.f-(t*1.77f-.718f)*(t*1.77f-.718f))));
      V ray=around(angle),side=around(angle+pi/2);
      V a=core(base);
      float reach=crownRadius*(.57f+random()*.32f);
      float rise=needle?-.015f+random()*.062f:shrub?.203f:poplar?.173f:.096f+random()*.133f;
      rise=min(.976f-base,rise);
      V b=a+ray*(reach*.54f)+V{0,rise*.72f,0};
      V tip=a+ray*reach+side*(width*(random()-.5f)*.29f)+V{0,rise,0};
      float r=radius(base)*(needle?.365f:.52f);
      limb(a,b,r,r*.56f,3);
      if(!spruce)limb(b,tip,r*.56f,r*.12f,3);
      float group=needle?.105f:shrub?.315f:poplar?.142f:birch?.18f:.232f;
      float diameter=group*(.84f+.31f*random())*(1-.22f*t);
      V normal=(ray*.74f+V{0,.38f+(t-.55f)*1.28f,0}).unit();
      for(int i=-1;i<=1;i++){
        V lateral=side*(i*diameter*.35f);
        V end=tip+ray*(diameter*(i?.113f:.26f))+lateral;
        end.y+=diameter*(needle?-.23f:willow?-.52f:birch&&i?-.39f:.11f+random()*.25f);
        if(needle)end.y+=.085f*t*t*t;
        V start=needle?a:b+(a-b)*.41f;
        if(shrub)start=core(base*.61f);
        float w=diameter*(needle?1.04f:1.13f);
        leaf(start,end,w,(random()-.5f)*.83f,(normal+side*(i*.25f)).unit(),needle?2:i!=0);
        leaf(start,end,w*.9f,pi*.5f+(random()-.5f)*.54f,normal,needle?2:i==0);
      }
      if(!needle){
        // Volumes at the twig tips provide the loose, backlit silhouette.
        V apex={0,diameter*(birch?1.29f:1.03f),0};
        if(willow||birch&&j%3==0)apex=apex*(-.91f);
        V o=tip-apex*.47f;
        leaf(o,o+apex,diameter,angle,normal,0);
        leaf(o,o+apex,diameter,angle+1.57f,normal,1);
      }
    }
  }
};

// Three deterministic foliage masks. The main stem enters the middle of
// the bottom edge, so the open spaces still reveal a continuous branch.
struct BranchMasks {
  static constexpr int size=256;
  vector<u32> pixel;
  u32 seed=371;
  float rand01(){seed=seed*1664525u+1013904223u;return float(seed>>8)/16777216;}
  BranchMasks(): pixel(size*size*3,colorOf(212,221,187,0)){
    for(int k=0;k<3;k++){
      bool needle=k==2;
      auto dab=[&](float cx,float cy,float angle,float rx,float ry,int tone){
        float dx=cosf(angle),dy=sinf(angle),r=max(rx,ry);
        u32 tint=tone<0?colorOf(115,96,69):colorOf(tone-(needle?12:0),tone,needle?tone:tone-21);
        for(int y=max(1,int(cy-r));y<=min(size-2,int(cy+r));y++)for(int x=max(1,int(cx-r));x<=min(size-2,int(cx+r));x++){
          float a=((x-cx)*dx+(y-cy)*dy)/rx,b=((y-cy)*dx-(x-cx)*dy)/ry;
          if(a*a+b*b<1)pixel[(y+k*size)*size+x]=tint;
        }
      };
      auto branch=[&](float a,float b,float x,float y,float r){
        float dx=x-a,dy=y-b;
        dab((a+x)*.5f,(b+y)*.5f,atan2f(dy,dx),sqrtf(dx*dx+dy*dy)*.5f+2,r,-1);
      };
      branch(127,0,129,229,2.3f);
      for(int j=0;j<(needle?23:16);j++){
        float t=(j+rand01()*.7f)/(needle?23:16);
        float x=128,y=9+t*186,w=(j%2==0?-1:1)*(1.f-t*t)*(.57f+rand01()*.4f);
        float dx=w*119,dy=(needle?41:53)+rand01()*25;
        branch(x,y,x+dx,y+dy,1.48f);
        for(int i=0;i<10;i++){
          float u=.1f+.088f*i;
          float bx=x+u*dx,by=y+u*dy;
          float tx=bx+(j%2==0?-1:1)*(.2f+rand01())*(needle?16:21),ty=by+(i%2?1:-1)*(needle?21:26)*(.28f+rand01()*.72f);
          branch(bx,by,tx,ty,.8f);
          for(int l=0;l<(needle?22:12);l++){
            float s=rand01(),dist=needle?13:22;
            float px=tx*s+bx*(1-s)+(rand01()-.5f)*dist,py=ty*s+by*(1-s)+(rand01()-.5f)*dist;
            float angle=(j%2==0?2.67f:.47f)+(rand01()-.5f)*(needle?1.55f:2.9f);
            float rx=(needle?7.3f:k?4.45f:6.32f)*(.61f+rand01()*.75f);
            int val=int(111+py*.19f+rand01()*123);
            dab(px,py,angle,rx,needle?1.26f:rx*.587f,val);
          }
        }
      }
    }
  }
};
