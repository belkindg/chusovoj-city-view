#pragma once
// A conservative exclusion raster is baked from the visible paths and
// building footprints. Generate only the patch around the current walker.
struct StreetVerge {
  Image field;
  Buf blades,sprouts;
  VS vertex;
  PS pixel;
  int w=0,h=0,lastX=-999999,lastZ=-999999;
  float x0=0,z0=0,step=1;
  vector<u16> open;
  vector<Tree> clumps;
  // The forest fallback also grows grass outside the city lawn raster.
  // Clip it against the surveyed paths and the two memorial squares.
  struct Strip {
    float x,z,ux,uz,halfLength,halfWidth;
    bool contains(float px,float pz)const{
      float a=px-x,b=pz-z;
      return fabsf(a*ux+b*uz)<=halfLength && fabsf(b*ux-a*uz)<=halfWidth;
    }
  };
  vector<Strip> paths,nearby;
  // 16 m tiles with a bit per half-metre sample. The surrounding forest
  // cell stays closed to trees even when the shoulder can grow grass.
  struct Shoulder { int key; u8 bits[128]; };
  static_assert(sizeof(Shoulder)==132);
  vector<Shoulder> margins;
  bool vergeAt(float x,float z)const{
    int i=int(floorf(x*2)),j=int(floorf(z*2)),key=(j>>5)*8192+(i>>5);
    auto it=std::lower_bound(margins.begin(),margins.end(),key,
        [](const Shoulder& a,int key){return a.key<key;});
    int bit=(j&31)*32+(i&31);
    return it!=margins.end()&&it->key==key&&(it->bits[bit>>3]&(1<<(bit&7)));
  }
  u32 count=0;
  static constexpr int radius=77;
  static constexpr size_t capacity=(2*radius+1)*(2*radius+1);
  bool covers(V pos) const {
    return w&&pos.x>x0-36&&pos.x<x0+step*w+36&&pos.z>z0-36&&pos.z<z0+step*h+36;
  }
  float influence(V pos) const {
    if(!covers(pos))return 0;
    // Fade at the perimeter of the survey. A square, playing field or
    // paved courtyard may be tens of metres across.
    int i=int((pos.x-x0)/step),j=int((pos.z-z0)/step);
    float weight=0;
    for(int b=-120;b<=120;b+=12)for(int a=-120;a<=120;a+=12){
      int x=i+a,z=j+b;
      if(x<0||z<0||x>=w||z>=h||!open[z*w+x])continue;
      weight=max(weight,clamp((14400.f-a*a-b*b)/10304.f,0.f,1.f));
    }
    return weight;
  }
  vector<TwigPoint> makePatch(){
    vector<TwigPoint> shape;
    for(int i=0;i<11;i++){
      float t=i*2.39996323f,s=sinf(t),c=cosf(t);
      V base=V{c,0,s}*(.136f*sqrtf(float(i)/10));
      V side=V{s,0,-c}*(i%4?.010f:.014f);
      V curve=V{c,0,s}*(2.05f+.31f*i);
      float rise=.55f+.041f*((i*7)%11);
      V a=base+V{0,-.16f,0},b=base+curve*.028f+V{0,.56f*rise,0},d=base+curve*.099f+V{0,rise,0};
      float k=(i%3)*.099f;
      V n={c*.63f,.78f,s*.63f};
      TwigPoint A{a-side,n,k},B{a+side,n,k},C{b+side*.84f,n,k+.35f},
                D{b-side*.84f,n,k+.35f},E{d,n,k+.71f};
      shape.insert(shape.end(),{A,B,C,A,C,D,D,C,E});
    }
    count=u32(shape.size());return shape;
  }
  void populate(int X,int Z,const Terrain& ground,const ForestSurvey& forest){
    lastX=X;lastZ=Z;clumps.clear();
    int x1=X*10,z1=Z*10;
    if(paths.empty()){
      Embedded f(686);
      f.read(paths,100000);
      ensure(!f.remaining,"Grass paths");
      Embedded verge(691);
      verge.read(margins,200000);
      ensure(!verge.remaining,"Western verges");
    }
    nearby.clear();
    for(const auto& s:paths){
      float margin=(radius+1)*.32f+s.halfWidth;
      if(fabsf(s.x-x1*.32f)<=margin+fabsf(s.ux)*s.halfLength &&
         fabsf(s.z-z1*.32f)<=margin+fabsf(s.uz)*s.halfLength)nearby.push_back(s);
    }
    for(int j=z1-radius;j<=z1+radius;j++)for(int i=x1-radius;i<=x1+radius;i++){
      if((j-z1)*(j-z1)+(i-x1)*(i-x1)>radius*radius)continue;
      u32 seed=unsigned(j)*2682152011u+unsigned(i)*871388033u;
      seed=(seed^(seed>>15))*2246822519u;seed^=seed>>13;
      auto rand=[&](){seed=seed*1664525u+1013904223u;return float(seed>>8)/16777216;};
      float x=(i+.08f+.84f*rand())*.32f,z=(j+.08f+.84f*rand())*.32f;
      if(!nearby.empty() && std::any_of(nearby.begin(),nearby.end(),
          [&](const Strip& s){return s.contains(x,z);}))continue;
      int col=int((x-x0)/step),row=int((z-z0)/step);
      auto info=col>0&&col<w-1&&row>0&&row<h-1?open[col+row*w]:0;
      int zone=info&255;
      if(zone<210){
        auto sample=forest.sample({x,z});
        int k=sample.r&31;
        bool strip=x< -7300&&(k==15||k==19||k==29)&&vergeAt(x,z);
        if(strip)k=9;
        if(k==0||forest.fixed(k))continue;
        bool sunlit=k==8||k==9||k==10||k==11||k==12||k==14||k==23;
        float density=.5f+.18f*sinf(x*2.23f+z*.51f)+.17f*cosf(x*.49f-z*1.52f)+.15f*cosf(x*.15f-z*.76f);
        float freq=sunlit?.897f:k==7?.254f:k==18||k==26?.676f:k==5?.532f:.287f;
        if(rand()>freq*(density+.44f))continue;
        float stem=(strip?.225f:k==11?.14f:sunlit?.38f:k==7?.265f:k==18||k==26?.46f:.23f)*(.21f+density)*(.55f+rand());
        float straw=(k==11?72.f:k==7?44.f:k==14?25.f:8.f)+rand()*41;
        float light=(.68f+.45f*rand())*(sunlit||k==7||k==18||k==26?1.f:.84f);
        u32 col=colorOf(int((83+straw)*light),int((126+straw*.38f)*light),int((50+straw*.31f)*light),int(rand()*255));
        clumps.push_back({{x,ground.at(x,z),z},stem,col});
        continue;
      }
      float wet=.51f+.16f*sinf(x*1.84f-z*.38f)+.17f*cosf(x*.98f+z*.77f)+.17f*cosf(x*.30f-z*.52f);
      if(rand()>.24f+.73f*wet)continue;
      float stem=(.060f+.086f*wet)*(.57f+rand()*.92f);
      float sun=(1.f-(info>>8)/593.f)*(.88f+.42f*rand());
      int straw=int(rand()*32+(1-wet)*36);
      u32 color=colorOf(int((86+straw)*sun),int((131+straw*.46f)*sun),int((61+straw*.34f)*sun),int(rand()*255));
      clumps.push_back({V{x,ground.at(x,z),z},stem,color});
    }
  }
};
