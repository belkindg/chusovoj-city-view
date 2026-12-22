// Low-frequency reflections in varnish, enamel and metal. Trace the room
// itself once at build time. The veranda mirror uses its own live camera.
void writeReflections(File& file,const vector<u32>& light){
  struct Volume{V eye;float pad0;V lo;float pad1;V hi;float pad2;};
  static_assert(sizeof(Volume)==48);
  const Volume rooms[]={
    {{-2.95f,1.77f,-.82f},0,{-3.65f,.68f,-2.18f},0,{-1.95f,2.83f,.617f},0},
    {{-2.71f,1.86f,2.27f},0,{-3.66f,.67f,.72f},0,{-1.95f,2.83f,3.68f},0},
    {{-.21f,1.94f,-.044f},0,{-1.85f,.67f,-2.19f},0,{1.15f,2.83f,2.19f},0},
    {{2.63f,1.89f,-.60f},0,{1.25f,.67f,-2.19f},0,{3.66f,2.83f,2.18f},0},
    {{-.44f,4.43f,.212f},0,{-1.85f,3,-1.27f},0,{1.15f,5.203f,2.18f},0}
  };
  constexpr int size=128,area=size*size,count=sizeof(rooms)/sizeof(Volume);
  vector<u32> pixels(area*6*count);
  auto sample=[&](V origin,V dir){
    auto hit=scene.trace(origin,dir,8.f);
    for(const auto& source:sources){
      float d=source.normal.dot(dir);
      if(d>=-.0001f||source.area==0)continue;
      float t=source.normal.dot(source.p-origin)/d;
      if(t<=0||t>hit.t)continue;
      V q=origin+dir*t-source.p;
      if(2*fabsf(q.x+q.z)<(source.du.x+source.du.z)&&2*fabsf(q.y)<source.dv.y)
        return source.power*.74f;
    }
    if(hit.id<0)return V{.019f,.023f,.031f};
    V linear={.076f,.068f,.059f};
    if(auto id=chart[hit.id]){
      auto m=uv[id];V p=origin+dir*hit.t;
      auto x=clamp(int(m.x.at(p)*width),0,width-1);
      auto y=clamp(int(m.y.at(p)*height),0,height-1);
      u32 rgb=light[y*width+x];
      V a=V{float(rgb&255),float((rgb>>8)&255),float((rgb>>16)&255)}/127.5f;
      linear=linear+mul(a,a)*2.05f;
    }
    return mul(faces[hit.id].albedo,linear);
  };
  jobs(pixels.size(),[&](size_t k){
    float u=((k%size)+.5f)*(2.f/size)-1,v=1-((k/size%size)+.5f)*(2.f/size);
    const V face[]={{1,v,-u},{-1,v,u},{u,1,-v},{u,-1,v},{u,v,1},{-u,v,-1}};
    V c=sample(rooms[k/(6*area)].eye,face[(k/area)%6].unit());
    auto code=[](float a){return u32(clamp(sqrt(max(0.f,a))*127.5f+.5f,0.f,255.f));};
    pixels[k]=code(c.x)|(code(c.y)<<8)|(code(c.z)<<16)|0xff000000u;
  },128);
  file.wr(u32(0x31524648));file.wr(u32(size));file.wr(u32(count));file.wr(rooms);file.wr(pixels);
}
