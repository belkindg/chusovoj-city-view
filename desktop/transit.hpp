#pragma once
#include "embedded.hpp"

// Stops refer to a particular side of the street. A Call identifies an
// occurrence on a circular itinerary, including repeated visits to the same stop.
struct Transit {
  struct Call {
    int line=-1,step=-1;
    bool operator==(const Call&)const=default;
    explicit operator bool()const{return line>=0;}
  };
  struct Stop {
    int id;
    wstring name;
    Point platform,tangent,bay;
    vector<Call> events;
  };
  struct Sample {int ms,cm,x,y,z,angle,pitch,speed;};
  struct Link {
    int from,to;
    vector<Sample> path;
    double length()const{return path.back().cm*.01;}
  };
  struct Stage {
    int link,start,wait,ride;
    double distance;
  };
  struct Line {
    int number,turn,count,first,duration;
    wstring a,b,via;
    vector<Stage> stages;
    int size()const{return (int)stages.size();}
  };
  struct Vehicle {
    Call at;
    int shift,stop,next,row;
    V center;
    float yaw,pitch,speed,door,left,distance,progress;
    bool visible,still,brake;
    bool open()const{return still&&door>.94f;}
  };
  struct Seat { V eye;float yaw,pitch;wstring name; };
  struct Arrival { Call at;int id=-1;double eta=1e9; };
  int period=0,rider=-1,request=-1,seat=0,winter=-1;
  float lastYaw=0;
  double time=0;
  Call wanted;
  vector<Stop> stops;
  vector<Link> links;
  vector<Line> lines;
  vector<Vehicle> fleet;
  Seat views[6];
  float doors[2],axles[2];
  bool riding()const{return rider>=0;}
  const Stage& stage(Call e)const{return lines[e.line].stages[e.step];}
  int platform(Call e)const{return links[stage(e).link].from;}
  const wstring& destination(Call e)const{
    const auto& line=lines[e.line];return e.step>=line.turn?line.a:line.b;
  }
  static double wrap(double v,double size){return v-floor(v/size)*size;}
  void load(Embedded& f){
    ensure(f.get<u32>()==0x31535542,"Bus network signature");
    period=(int)f.count(3600);ensure(period>0,"Network interval");
    stops.resize(f.count(4096));
    for(auto& s:stops){
      s.id=f.get<int>();s.name=f.text();s.platform=f.get<Point>();
      s.tangent=f.get<Point>();s.bay=f.get<Point>();
    }
    links.resize(f.count(8192));
    for(auto& l:links){
      l.from=f.get<int>();l.to=f.get<int>();f.read(l.path,40000);
      ensure((u32)l.from<stops.size()&&(u32)l.to<stops.size()&&l.path.size()>1&&l.length()>0,"Invalid stop pair");
    }
    lines.resize(f.count(64));
    for(int i=0;i<(int)lines.size();++i){
      auto& l=lines[i];l.number=f.get<int>();l.turn=f.get<int>();
      l.count=(int)f.count(64);l.first=(int)fleet.size();l.duration=period*l.count;
      int phase=f.get<int>();l.stages.resize(f.count(1024));
      l.a=f.text();l.b=f.text();l.via=f.text();
      int start=0;double distance=0;
      for(int k=0;k<l.size();++k){
        auto& e=l.stages[k];e.link=f.get<int>();e.ride=f.get<int>();
        ensure((u32)e.link<links.size()&&e.ride>0,"Invalid bus leg");
        auto& path=links[e.link];e.start=start;e.distance=distance;
        e.wait=k==0||k==l.turn?18:12;
        start+=e.wait+e.ride;distance+=path.length();
        stops[path.from].events.push_back({i,k});
      }
      ensure(l.turn>0&&l.turn<l.size()&&start==l.duration,"Invalid bus interval");
      for(int k=0;k<l.count;++k){
        Vehicle b{};b.at={i,0};b.shift=k*period-phase;fleet.push_back(b);
      }
    }
    for(float& z:doors)z=f.get<float>();
    for(float& z:axles)z=f.get<float>();
    for(auto& seat:views){
      seat.eye=f.get<V>();seat.yaw=f.get<float>()*deg;seat.pitch=f.get<float>()*deg;seat.name=f.text();
    }
    refresh();
  }
  void locate(Vehicle& b) const{
    const auto& l=lines[b.at.line];
    double t=wrap(time+b.shift,l.duration);
    int k=0;while(k+1<l.size()&&l.stages[k+1].start<=t)++k;
    const Stage& e=l.stages[k];const Link& link=links[e.link];
    const auto& path=link.path;
    double since=t-e.start,drive=since-e.wait;
    double ms=path.back().ms*max(0.,drive)/e.ride;
    int lo=0,hi=(int)path.size()-1;
    while(lo+1<hi){int mid=(lo+hi)/2;if(path[mid].ms<=ms)lo=mid;else hi=mid;}
    const Sample& a=path[lo];const Sample& c=path[hi];
    double dt=c.ms-a.ms,ds=c.cm-a.cm,q=(ms-a.ms)/dt;
    // Cubic Hermite interpolation in travelled distance reaches zero speed
    // at each stop without rounding corners or jumping across a platform.
    double m=q*(1-q)*((a.speed*dt*.001-ds)*(1-q)+(ds-c.speed*dt*.001)*q);
    double u=clamp(q+m/max(1.,ds),0.,1.);
    auto at=[&](int x,int y,double unit){return float((x+(y-x)*u)*unit);};
    b.at.step=k;b.stop=link.from;b.next=link.to;
    b.center={at(a.x,c.x,.01),at(a.y,c.y,.001),at(a.z,c.z,.01)};
    b.yaw=at(a.angle,c.angle,1e-4)+pi*.5f;b.pitch=at(a.pitch,c.pitch,1e-4);
    b.speed=float((a.speed+(c.speed-a.speed)*q)*1e-5*path.back().ms/e.ride);
    b.distance=float(e.distance+(a.cm+ds*u)*.01);b.progress=float((a.cm+ds*u)/path.back().cm);
    b.still=drive<=0;b.left=float(b.still?-drive:e.ride-drive);
    float door=clamp(float(min((since-.45)/1.08,(-drive-.85)/1.16)),0.f,1.f);
    b.door=door*door*(3-2*door);b.brake=b.still||c.speed<a.speed-2;
    b.row=2*b.at.line+(k>=l.turn);
    b.visible=l.number!=22||(winter>=0 && &fleet[winter]==&b);
  }
  void refresh(){for(auto& b:fleet)locate(b);}
  Arrival first(Call e)const{
    const Line& l=lines[e.line];const Stage& s=stage(e);Arrival result;
    for(int j=l.first;j<l.first+l.count;++j){
      double eta=wrap(s.start-time-fleet[j].shift,l.duration);
      if(eta>=l.duration-s.wait+2)eta-=l.duration;
      if(eta<result.eta)result={e,j,eta};
    }
    return result;
  }
  Arrival upcoming(int stop)const{
    Arrival result;if(stop<0)return result;
    if(wanted&&platform(wanted)==stop)return first(wanted);
    for(Call e:stops[stop].events){
      if(lines[e.line].number==22)continue;
      auto a=first(e);if(a.eta<result.eta)result=a;
    }
    return result;
  }
  int nearest(Point p,float r=10.5f)const{
    int id=-1;float sq=r*r;
    for(int i=0;i<(int)stops.size();++i){
      if(stops[i].id==120&&winter<0)continue;
      float d=(stops[i].platform-p).sq();if(d<sq){id=i;sq=d;}
    }
    return id;
  }
  int waitFor(Call e){
    auto a=first(e);wanted=e;
    if(lines[e.line].number==22)winter=a.id;
    time+=max(0.,a.eta-6.2);refresh();return a.id;
  }
  void reset(){rider=request=-1;wanted={};}
  int action(int stop){
    if(riding()){
      const auto& b=fleet[rider];
      if(b.open()){reset();return b.stop;}
      request=request==-1?(b.at.step+1)%lines[b.at.line].size():-1;
    }else{
      auto a=upcoming(stop);
      if(!a.at)return -1;
      const auto& b=fleet[a.id];
      if(b.at!=a.at||!b.open()){waitFor(a.at);return -1;}
      rider=a.id;seat=0;wanted={};lastYaw=b.yaw;request=-1;
    }
    return -1;
  }
  void view(Camera& cam,bool change=false){
    auto& b=fleet[rider];const Seat& s=views[seat];
    float dx=sinf(b.yaw),dz=-cosf(b.yaw),c=cosf(b.pitch),p=sinf(b.pitch);
    auto [x,y,z]=s.eye;
    float u=-z*c-y*p;
    cam.eye=b.center+V{-x*dz+u*dx,y*c-z*p+.006f*sinf(b.distance*1.72f)*min(1.f,b.speed*.15f),x*dx+u*dz};
    if(change){cam.heading=b.yaw+s.yaw;cam.pitch=s.pitch;}
    else cam.heading+=remainderf(b.yaw-lastYaw,2*pi);
    lastYaw=b.yaw;
  }
  int tick(double dt){
    time+=dt;refresh();
    if(riding()&&fleet[rider].at.step==request&&fleet[rider].open()){
      int stop=fleet[rider].stop;reset();return stop;
    }
    return -1;
  }
};
