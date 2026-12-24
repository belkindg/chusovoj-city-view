// Transient local instances only. Independent seeds in world coordinates keep
// regrowth and the edge of every passage fixed during a flight or a walk.
struct Understory {
  VS vertex;
  Buf geometry,instances;
  u32 offset[8]{},first[8]{};
  int lastX=-999999,lastZ=-999999;
  vector<Tree> rows[7];
  vector<int> pathCells;
  static constexpr int radius=82, side=2*radius+1;
  void populate(int X,int Z,const Terrain& ground,const ForestSurvey& forest){
    for(auto& row:rows)row.clear();
    lastX=X;lastZ=Z;
    int x0=X*7,z0=Z*7;
    if(pathCells.empty()){
      Embedded f(685);
      f.read(pathCells,100000);
      ensure(!f.remaining,"Understory paths");
    }
    // As in forest_detail.js, the key addresses a seed, not a 6 m survey cell.
    // Seeds are traversed in order, so advance one cursor per visible patch.
    auto path=std::lower_bound(pathCells.begin(),pathCells.end(),(z0-radius)*16384+x0-radius);
    for(int j=z0-radius;j<=z0+radius;j++)for(int i=x0-radius;i<=x0+radius;i++){
      int d=(j-z0)*(j-z0)+(i-x0)*(i-x0);
      if(d>radius*radius)continue;
      u32 state=u32(j)*2682152011u+u32(i)*871388033u;
      state=(state^(state>>15))*2246822519u;state^=state>>13;
      auto rng=[&](){state=state*1664525u+1013904223u;return float(state>>8)/16777216.f;};
      Point at={(i+.045f+.91f*rng())*2.7f,(j+.045f+.91f*rng())*2.7f};
      auto a=forest.sample(at);
      int k=a.r&31,type=-1;
      if(!k||forest.fixed(k))continue;
      float u=rng(),size=.57f+.95f*rng();
      if(k==7||k==18){
        bool recent=k==7;
        float wood=(a.b&31)?(recent?.26f:.07f):0;
        type=u<wood*.72f?0:u<wood?1:u<wood+.18f?4:u<wood+.26f?3:-1;
        if(!recent&&u>.55f&&u<.78f){type=u<.69f?5:2;size*=1.24f;}
      }else if(k==26&&u<.64f){
        auto v=forest.normal(at);
        float s=at.dot(v);
        at=at+v*(roundf(s/5.94f)*5.94f-s+(rng()-.5f)*.49f);
        if((forest.sample(at).r&31)!=26)continue;
        type=u<.56f?2:5;size*=1.38f;
      }else if(k==8||k==9||k==10||k==11||k==12||k==14||k==23||k==27){
        if(u<.47f)type=4;
        if(k==10||k==11)size*=.61f;
      }else if(k==5||k==6||k==13){
        type=u<.127f?3:u<.234f?5:u<.33f?4:u<.45f?6:-1;
      }else if(d<32*32){
        type=u<.14f?6:u<.17f?1:u<.20f?2:u<.232f?3:-1;
      }
      if(type<0||(type==6&&d>33*33))continue;
      int key=j*16384+i;
      while(path!=pathCells.end()&&*path<key)++path;
      if(path!=pathCells.end()&&*path==key)continue;
      float v=.70f+.44f*rng();
      float y=ground.at(at.x,at.z);
      if(type==1){
        // Skip fallen limbs on steep banks where one end would hang in the air.
        if(fabsf(ground.at(at.x+1,at.z)-y)>.125f||fabsf(ground.at(at.x,at.z+1)-y)>.125f)continue;
      }
      rows[type].push_back({{at.x,y,at.z},size,colorOf(int(213*v),int(215*v),int(208*v),int(rng()*255))});
    }
    for(int k=0;k<7;k++)first[k+1]=first[k]+u32(rows[k].size());
  }
};

