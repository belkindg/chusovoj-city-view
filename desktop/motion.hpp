#pragma once
#include "format.hpp"

// Each track maps original world-space vertices to the current rigid pose.
// The sampled input follows the trajectory, including off-axis suspensions.
struct Motion {
  struct Pose{float matrix[12];};
  struct Track{float seconds;vector<Pose> frames;};
  struct Puff{
    V pos;float width,strength,rgb,opacity,life,lift,rise,spread;
    float phase,swirl,scale,variation,roll,period,duration,offset;
  };
  struct Particle { V p;float width,height,cosine,sine,distance;V rgb;float alpha; };
  static_assert(sizeof(Puff)==19*4&&sizeof(Particle)==12*4);
  float windX=0,windZ=0,speed=0;
  vector<Track> tracks;
  struct Door {
    V origin,axis;
    float alongX,center,wall,y,nearby,angle,start,open,approach;
  };
  static_assert(sizeof(Door)==15*sizeof(float));
  vector<Door> doors;
  vector<float> amounts;
  float lastDoorTime=-1;
  vector<Puff> steam;
  std::array<Pose,256> poses{};
  std::array<Particle,1024> visible{};
  void load(){
    File input("motion.raw");
    int n=int(input.get<float>()),steps=int(input.get<float>());
    ensure(n>0&&n<256&&steps>=2&&steps<=4096,"Park motion data");
    tracks.resize(n);
    for(auto& a:tracks){
      input.skip(16);a.seconds=input.get<float>();
      ensure(a.seconds>.01f&&a.seconds<4096,"Park cycle");
      input.read(a.frames,steps);
    }
    int count=int(input.get<float>());
    windX=input.get<float>();windZ=input.get<float>();speed=input.get<float>();
    ensure(count>=0&&count<=1024,"Chimney data");
    input.read(steam,count);
    float hinges;
    if(input.next(hinges)){
      ensure(hinges>0&&hinges<=256-FIRST_DOOR,"Garden doors");
      input.read(doors,size_t(hinges));
      for(auto& d:doors)amounts.push_back(d.start);
    }
  }
  // Same distance, hysteresis, and speeds as garden19/walk.js. Move around
  // the surveyed hinge in world space, including the horizontal well lid.
  bool updateDoors(V local,float time) {
    const float dt=lastDoorTime<0?1.f:clamp(time-lastDoorTime,0.f,.25f);
    lastDoorTime=time;
    bool changed=false;
    for(size_t i=0;i<doors.size();i++){
      const auto& d=doors[i];
      float a=d.alongX?local.x:local.z, b=d.alongX?local.z:local.x;
      float distance=std::sqrt(V{(d.center-a)*1.17f,b-d.wall,(local.y-1.53f-d.y)*1.26f}.sq());
      float& t=amounts[i];
      float goal=distance<d.nearby?1.f:distance>d.nearby+.51f?d.open:t>.04f?1.f:t;
      if(d.approach>0&&t==0&&b>d.wall+.23f&&fabsf(a-d.center)>d.approach)goal=0;
      if(fabsf(t-goal)>.0005f){t+=clamp(goal-t,-dt*1.75f,dt*2.9f);changed=true;}
      float theta=d.angle*(t*t*(3-2*t)-d.start),c=cosf(theta),s=sinf(theta);
      auto turn=[&](V p){return p*c+d.axis.cross(p)*s+d.axis*(d.axis.dot(p)*(1-c));};
      V x=turn({1,0,0}),y=turn({0,1,0}),z=turn({0,0,1}),p=d.origin-turn(d.origin);
      poses[FIRST_DOOR-1+i]={{x.x,y.x,z.x,p.x,x.y,y.y,z.y,p.y,x.z,y.z,z.z,p.z}};
    }
    return changed;
  }
  void rides(float time){
    size_t k=0;
    for(const auto& a:tracks){
      auto n=(int)a.frames.size();
      float t=fmodf(time,a.seconds)*n/a.seconds;
      int i=min(n-1,int(t)),j=(i+1)%n;float frac=t-i;
      for(int m=0;m<12;m++)poses[k].matrix[m]=a.frames[i].matrix[m]*(1-frac)+a.frames[j].matrix[m]*frac;
      k++;
    }
  }
  // Port of src/plant_smoke.js. The emitter locations, individual phases,
  // pulse timings, colours and wind come from the same offline project.
  unsigned plumes(float time,V eye,V ahead,float range){
    auto curve=[](float t){t=clamp(t,0.f,1.f);return t*t*(3-2*t);};
    unsigned n=0;
    for(auto& a:steam){
      float lim=min(4450.f,range);
      if((a.pos-eye).sq()>lim*lim)continue;
      float age=fmodf(time+a.phase,a.life);
      if(a.period>0){
        float t=fmodf(time-age+a.offset,a.period);
        if(t<0)t+=a.period;
        if(t>=a.duration)continue;
      }
      float progress=age/a.life;
      float size=(a.width+a.spread*(age+sqrtf(age)*1.45f))*a.scale;
      float rise=1-expf(-age/5),drift=speed*(age-3.6f*rise);
      float eddy=size*.24f*sinf(a.swirl+age*.31f)*rise;
      V pos=a.pos+V{drift*windX-eddy*windZ,a.lift*5*rise+a.rise*age+size*(a.variation-1)*rise,drift*windZ+eddy*windX};
      V delta=pos-eye;float d=delta.dot(ahead);
      if(d<=.07f)continue;
      float alpha=curve((delta.sq()-16)/84)*curve(age/.65f)*(1-curve((progress-.39f)/.61f));
      alpha*=a.opacity*a.strength*a.variation*(.87f+.13f*sinf((time-age)*.53f+a.pos.x));
      if(alpha<.005f)continue;
      float angle=a.roll+age*.047f*a.variation;
      u32 c=(u32)a.rgb;
      V rgb=V{float(c>>16&255),float(c>>8&255),float(c&255)}/255.f;
      visible[n++]={pos,size*(1+progress*.3f),size*(1.1f-progress*.21f),cosf(angle),sinf(angle),sqrtf(delta.sq()),rgb,alpha};
    }
    std::sort(visible.begin(),visible.begin()+n,[](const auto& a,const auto& b){return a.distance>b.distance;});
    return n;
  }
};

