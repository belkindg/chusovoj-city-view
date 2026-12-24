#pragma once
// Dense low crowns. Each record selects up to four extra stems in a 6 m
// square. Their positions are shared with the web version in forest_cells.js.
// Keep the survey compressed and instance only the local portion of the layer.
struct ShortCanopy {
  struct Tile {int x,z,count;const u8* data;};
  struct Band {Box box;u32 first,count;};
  vector<Tile> tiles;
  vector<Tree> trees,close;
  vector<Band> bands;
  V sampled={1.e8f,1.e8f,1.e8f};
  Buf instances;
  size_t capacity=0;
  void init(){
    Embedded f(684);
    tiles.resize(f.count(30000));
    for(auto& t:tiles){
      t.x=f.get<u16>();t.z=f.get<u16>();t.count=f.get<u16>();
      ensure(t.count>0&&t.count<=1024,"Low crown count");
      t.data=f.take(t.count*3);
    }
    ensure(!f.remaining,"Low crown tiles");
  }
  bool update(V eye,const Terrain& ground,const ForestSurvey& forest){
    if((sampled-eye).sq()<18*18)return false;
    sampled=eye;trees.clear();close.clear();bands.clear();
    constexpr u32 palette[4][6]={
      {0x4e7148,0x5a7945,0x6b854d,0x5f7c4a,0x55744a,0x718c59},
      {0x34573f,0x3b6146,0x2f5039,0x41664a,0x375a42,0x3e5d44},
      {0x7c9a4f,0x86a257,0x8fa85b,0x759249,0x98a95d,0x80a052},
      {0x3f5f45,0x46684a,0x3a5841,0x4d6c4c,0x42634a,0x48654b}
    };
    for(const auto& tile:tiles){
      Point delta=forest.cityStart()+Point{tile.x+15.5f,tile.z+15.5f}*forest.step-Point{eye.x,eye.z};
      if(delta.sq()>970*970)continue;
      Band band{{},(u32)trees.size(),0};
      for(int j=0;j<tile.count;j++){
        const auto* p=tile.data+3*j;
        const int code=p[0]+p[1]*256,i=tile.x+(code&31),k=tile.z+(code>>5&31);
        const float leaf=.11f+.26f*(code>>14);
        Point mid=forest.cityStart()+Point{float(i),float(k)}*forest.step;
        const auto d=(mid-Point{eye.x,eye.z}).sq();
        if(d>820*820)continue;
        const float keep=d<282*282?1.f:d<450*450?.65f:d<612*612?.39f:.16f;
        for(int q=0;q<4;q++){
          if(!(code&(1<<(10+q))))continue;
          u32 state=u32(k)*2682152011u+u32(i)*871388033u+u32(q)*19349663u;
          state=(state^(state>>15))*2246822519u;state^=state>>13;
          auto rng=[&](){state=state*1664525u+1013904223u;return float(state>>8)/16777216.f;};
          if(rng()>=keep)continue;
          float x=mid.x+(q&1?1.5f:-1.5f)+(rng()-.5f)*1.27f;
          float z=mid.z+(q&2?1.5f:-1.5f)+(rng()-.5f)*1.27f;
          bool leaves=rng()<leaf;
          int type=leaves?(rng()<.32f?2:0):(rng()<.65f?1:3);
          float h=.34f+p[2]*.1f*(.84f+.287f*rng());
          auto c=palette[type][int(rng()*6)];
          Tree t={{x,ground.at(x,z)-.05f,z},h,colorOf(c>>16,c>>8&255,c&255,type)};
          V v=t.p-eye;
          if(v.sq()<46*46){close.push_back(t);continue;}
          if(v.sq()>820*820)continue;
          band.box.add(t.p-V{6,1,6});band.box.add(t.p+V{6,17,6});
          trees.push_back(t);
        }
      }
      band.count=u32(trees.size())-band.first;
      if(band.count)bands.push_back(band);
    }
    return true;
  }
};
