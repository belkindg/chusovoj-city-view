#pragma once
#include "gpu.hpp"
#include <cwctype>
#include <tuple>
struct Rect{
  float x0=0,z0=0,x1=0,z1=0;
  bool inside(Point p,float pad=0)const{return p.x>=x0-pad&&p.z>=z0-pad&&p.x<=x1+pad&&p.z<=z1+pad;}
  Point center()const{return {(x0+x1)/2,(z0+z1)/2};}
};
using Ring=vector<Point>;
inline Rect bounds(const Ring& pts){
  Rect r{1e9,1e9,-1e9,-1e9};
  for(auto p:pts){r.x0=min(r.x0,p.x);r.x1=max(r.x1,p.x);r.z0=min(r.z0,p.z);r.z1=max(r.z1,p.z);}
  return r;
}
inline float along(Point p,Point a,Point b){
  return clamp((p-a).dot(b-a)/max(1.e-8f,(b-a).sq()),0.f,1.f);
}
inline float edgeSq(Point p,Point a,Point b){
  return (p-(a+(b-a)*along(p,a,b))).sq();
}
inline bool inside(Point p,const Ring& ring){
  bool odd=false;
  for(size_t i=0,j=ring.size()-1;i<ring.size();j=i++){
    Point a=ring[i],b=ring[j];
    if((a.z>p.z)!=(b.z>p.z)&&p.x<a.x+(p.z-a.z)*(b.x-a.x)/(b.z-a.z))odd=!odd;
  }
  return odd;
}
inline bool ringNear(Point p,const Ring& r,float d){
  for(size_t i=0,j=r.size()-1;i<r.size();j=i++)if(edgeSq(p,r[i],r[j])<d*d)return true;
  return false;
}
inline wstring normalise(const wstring& text){
  wstring out;
  for(wchar_t c:text){
    if(c>=L'А'&&c<=L'Я')c+=32;
    if(c==L'ё'||c==L'Ё')c=L'е';
    if(c>=L'A'&&c<=L'Z')c+=32;
    if((c>=L'а'&&c<=L'я')||(c>=L'a'&&c<=L'z')||(c>=L'0'&&c<=L'9')||c==L'/')out+=c;
    else if(!out.empty()&&out.back()!=' ')out+=' ';
  }
  if(!out.empty()&&out.back()==' ')out.pop_back();
  return out;
}
inline vector<wstring> terms(wstring q){
  vector<wstring> result;
  for(size_t i=0,j=0;i<q.size();i=j+1){
    j=q.find(L' ',i);
    wstring t=q.substr(i,j-i);
    if(t==L"лысьвенской"||t==L"лысьвенскую")t=L"лысьвенская";
    if(t!=L"улица"&&t!=L"ул"&&t!=L"д"&&t!=L"дом"&&!t.empty())result.push_back(t);
    if(j==wstring::npos)break;
  }
  return result;
}
inline bool match(const wstring& line,const wstring& word){
  if(word.empty())return true;
  if(!iswdigit(word[0])&&word!=L"дк"&&word!=L"ик")return line.find(word)!=wstring::npos;
  size_t from=0;
  for(;;){
    auto m=line.find(word,from);
    if(m==wstring::npos)return false;
    size_t end=m+word.size();
    if((!m||line[m-1]==' ')&&(end==line.size()||line[end]==' '||line[end]=='/'))return true;
    from=m+1;
  }
}
struct Spot{
  wstring title,note,search,simple,areaPin,surveyView,village;
  float x,z,floor,heading,pitch,fov,fly,eye;
  u32 mask,room;
  bool garden=false,upper=false;
  Point offset{};
};
struct Card{
  wstring title,age,usage,panorama,url;
  Point center;
  Ring outline;
  float radius;
};
struct Barrier{Rect bounds;u32 mask;vector<Ring> rings;};
struct Street{wstring title;Ring line;Rect box;u32 era=0;};
struct Deck{Point a;float ya;Point b;float yb,width;};
struct Step{V a,b,c;u32 mask;};
struct Steps{
  struct Run{u32 key,first,count;};
  HANDLE file=INVALID_HANDLE_VALUE,map=nullptr;
  const u32* base=nullptr;
  const Step* list=nullptr;
  std::unordered_map<int,Run> cells;
  std::unordered_map<int,vector<int>> big;
  static int key(int x,int z){return (x+2048)*4096+z+2048;}
  static int cell(float x){return int(floorf(x/16.f));}
  void init(){
    // Keep this session on its original read-only view when the next map
    // is installed via same-volume rename. Never share in-place writes.
    file=CreateFileW(L"paths.bin",GENERIC_READ,FILE_SHARE_READ|FILE_SHARE_DELETE,nullptr,OPEN_EXISTING,FILE_ATTRIBUTE_NORMAL,nullptr);
    ensure(file!=INVALID_HANDLE_VALUE,"paths.bin");
    LARGE_INTEGER size;GetFileSizeEx(file,&size);
    map=CreateFileMappingW(file,nullptr,PAGE_READONLY,0,0,0);
    base=(const u32*)MapViewOfFile(map,FILE_MAP_READ,0,0,0);
    ensure(base&&size.QuadPart>=12&&base[0]==VERSION,"Navigation data");
    auto n=base[1],total=base[2];
    ensure(size.QuadPart==12+u64(n)*sizeof(Run)+u64(total)*sizeof(Step),"Incomplete paths");
    const Run* buckets=(const Run*)(base+3);
    list=(const Step*)(buckets+n);
    cells.reserve(n);
    for(u32 k=0;k<n;k++){
      Run r=buckets[k];ensure(r.first+r.count<=total,"Navigation index");
      if(r.key){cells[r.key]=r;continue;}
      for(u32 i=r.first;i<r.first+r.count;i++){
        const Step& t=list[i];
        for(int x=cell(min({t.a.x,t.b.x,t.c.x}));x<=cell(max({t.a.x,t.b.x,t.c.x}));x++)
          for(int z=cell(min({t.a.z,t.b.z,t.c.z}));z<=cell(max({t.a.z,t.b.z,t.c.z}));z++)big[key(x,z)].push_back(i);
      }
    }
  }
  ~Steps(){if(base)UnmapViewOfFile(base);if(map)CloseHandle(map);if(file!=INVALID_HANDLE_VALUE)CloseHandle(file);}
  float level(Point p,float ground,float previous,const Options& opt,bool arriving=false)const{
    // A tread can be higher than the last one, a roof several metres above
    // the walker cannot. Look down into the cell below the current camera.
    const float stride=previous+.34f;
    float floor=ground;
    int x=cell(p.x),z=cell(p.z);
    const auto test=[&](const Step& t){
      if(t.mask&&!opt.active(t.mask))return;
      // Swapping eras or landing from flight can put a new porch under the
      // camera. Allow a flat landing up to four 17 cm risers above the
      // ground on arrival only. Walking always uses the usual step limit.
      const bool porch=arriving&&t.mask==historicEast&&
          fabs(t.b.y-t.a.y)<.005f&&fabs(t.c.y-t.a.y)<.005f;
      const float cap=porch?ground+4*.17f:stride;
      if(min({t.a.y,t.b.y,t.c.y})>cap||max({t.a.y,t.b.y,t.c.y})<=floor)return;
      auto a=xz(t.a),b=xz(t.b),c=xz(t.c);
      if(p.x<min({a.x,b.x,c.x})||p.x>max({a.x,b.x,c.x})||p.z<min({a.z,b.z,c.z})||p.z>max({a.z,b.z,c.z}))return;
      const float det=(b-a).cross(c-a);
      if(fabsf(det)<1e-6f)return;
      float u=(p-a).cross(c-a)/det,v=(b-a).cross(p-a)/det;
      if(u<-.0001f||v<-.0001f||u+v>1.0001f)return;
      float h=t.a.y+u*(t.b.y-t.a.y)+v*(t.c.y-t.a.y);
      if(h>floor&&h<=cap)floor=h;
    };
    for(int dx=x-1;dx<=x+1;dx++)for(int dz=z-1;dz<=z+1;dz++){
      auto i=cells.find(key(dx,dz));
      if(i!=cells.end()){
        auto r=i->second;for(u32 j=r.first;j<r.first+r.count;j++)test(list[j]);
      }
    }
    auto b=big.find(key(x,z));if(b!=big.end())for(int j:b->second)test(list[j]);
    return floor;
  }
};
#include "plot_walk.hpp"
struct Guide{
  PlotWalk plot;
  Terrain terrain;
  vector<Spot> places;
  vector<Card> cards;
  vector<Street> streets;
  vector<Barrier> blocks;
  std::unordered_map<int,vector<int>> grid;
  int priority=0;
  vector<Deck> decks;
  Rect town;
  Ring outline;
  Steps steps;
  int cell(float x)const{return int(floorf(x/52));}
  int gridId(int x,int z)const{return (x+2048)*4096+(z+2048);}
  void init(){
    terrain.init("raster.raw");
    File f("guide.bin");
    ensure(f.get<u32>()==VERSION,"Incorrect guide");
    places.resize(f.get<u32>());priority=f.get<u32>();
    for(auto& s:places){
      s.title=f.text();s.note=f.text();auto text=f.text();
      auto comparison=text.find(wchar_t(30));
      if(comparison!=wstring::npos){s.surveyView=text.substr(comparison+1);text.resize(comparison);}
      auto pos=text.find(wchar_t(31));
      if(pos!=wstring::npos){s.areaPin=text.substr(pos+1);text.resize(pos);}
      auto village=text.find(wchar_t(29));
      if(village!=wstring::npos){s.village=normalise(text.substr(village+1));text.resize(village);}
      s.search=normalise(text);s.simple=normalise(s.title);
      s.x=f.get<float>();s.z=f.get<float>();s.floor=f.get<float>();s.heading=f.get<float>()*deg;
      s.pitch=f.get<float>()*deg;s.fov=f.get<float>();s.fly=f.get<float>();s.eye=f.get<float>();
      s.mask=f.get<u32>();s.room=f.get<u32>();
    }
    auto readRing=[&](Ring& r){f.read(r,f.get<u32>());};
    cards.resize(f.get<u32>());
    for(auto& c:cards){
      c.title=f.text();c.age=f.text();c.usage=f.text();c.panorama=f.text();c.url=f.text();
      c.center=f.get<Point>();readRing(c.outline);c.radius=130;
      for(auto p:c.outline)c.radius=max(c.radius,(p-c.center).length()+110);
    }
    blocks.resize(f.get<u32>());
    int id=0;
    for(auto& b:blocks){
      b.mask=f.get<u32>();b.rings.resize(f.get<u32>());
      for(auto& r:b.rings)readRing(r);
      Rect a=b.bounds=bounds(b.rings.front());
      for(int i=cell(a.x0-.4f);i<=cell(a.x1+.4f);i++)
        for(int j=cell(a.z0-.4f);j<=cell(a.z1+.4f);j++)grid[gridId(i,j)].push_back(id);
      id++;
    }
    streets.resize(f.get<u32>());
    for(auto& s:streets){
      s.title=f.text();readRing(s.line);s.box=bounds(s.line);
      auto pos=s.title.find(wchar_t(31));
      if(pos!=wstring::npos){
        s.era=s.title.substr(pos+1)==L"historic"?historicEast:modernEast;
        s.title.resize(pos);
      }
    }
    f.read(decks,f.get<u32>());readRing(outline);town=f.get<Rect>();
    plot.read(f);
    u32 photos;
    if(f.next(photos)){
      ensure(photos<=places.size(),"Garden viewpoints");
      for(u32 i=0;i<photos;i++){
        auto index=f.get<u32>();ensure(index<places.size(),"Viewpoint index");
        auto& p=places[index];
        p.garden=true;p.upper=f.get<u32>()!=0;p.offset=f.get<Point>();
      }
    }
    steps.init();
    report("%zu views, %zu buildings, %zu boundaries",places.size(),cards.size(),blocks.size());
  }
  vector<int> search(wstring q)const{
    q=normalise(q);
    // Short names also work before a street address or an archive number.
    for(const wchar_t* key:{L"городки",L"в ч городки",L"вч городки",L"верхне чусовские городки"}){
      const wstring name(key);
      if(q==name||q.starts_with(name+L" ")){
        q.replace(0,name.size(),L"верхнечусовские городки");
        break;
      }
    }
    if(q==L"поселки"&&std::any_of(places.begin(),places.end(),[](const auto& p){return p.mask&historicEast;}))q=L"расцвет";
    else if(q==L"прежний вид")q=L"поселки";
    auto parts=terms(q);
    if(parts.size()>=2&&parts[0]==L"голубята"&&parts[1]==L"береговая"){
      q.replace(q.find(parts.front()),parts.front().size(),L"андрюково");
      parts.front()=L"андрюково";
    }
    const bool around=q==L"окрестности городков";
    const bool west=around||q==L"запад"||q==L"деревни запада";
    const auto full=L" "+q+L" ";
    vector<std::pair<int,int>> matches;
    for(int i=0;i<int(places.size());i++){
      auto& p=places[i];bool byTitle=true,found=true;
      if(west&&(p.areaPin.empty()||!p.surveyView.starts_with(L"west_")||
         (around&&p.search.find(q)==wstring::npos)))continue;
      if(!p.village.empty()){
        if(p.village==q||full.find(L" "+p.village+L" ")==wstring::npos)continue;
        if(p.simple.starts_with(L"архив ")&&full.find(L" архив ")==wstring::npos)continue;
      }
      // Категории указателя отмечены в поисковом поле каждого места.
      if((q==L"леса и скалы"||q==L"старый город пешком")&&p.search.find(q)==wstring::npos)continue;
      if((q==L"расцвет"||q==L"расцвет поселков")&&!(p.mask&historicEast))continue;
      if((q==L"школы"||q==L"детсады"||q==L"поселки")&&p.search.find(q+L" чусового")==wstring::npos)continue;
      for(const auto& word:parts) {
        if(!match(p.search,word)){found=false;break;}
        if(!match(p.simple,word))byTitle=false;
      }
      if(!found)continue;
      int score=parts.empty()?0:p.simple==q?100:p.simple.starts_with(q)?80:byTitle?55:
        q.find(p.simple)!=wstring::npos?45:p.search.find(q)!=wstring::npos?35:15;
      if(!q.empty()&&p.simple==q&&(p.mask&historicEast))score++;
      if((q==L"100"&&p.simple.starts_with(L"сосновая 100"))||
         (q==L"архиповка"&&p.simple==L"архиповка")||
         ((q==L"станционная"||q==L"станционная гора")&&p.simple==L"гора станционная"))score=105;
      if((q==L"чехов"||q==L"чехова"||q==L"чеховка"||q==L"библиотека"||q==L"библиотека чехова")
         &&p.simple==L"библиотека им а п чехова")score=110;
      if((q==L"дкж"&&p.simple==L"перекресток у дкж")||
         ((q==L"механическая"||q==L"механическая ленина"||q==L"ленина механическая")&&p.simple==L"ленина и механическая")||
         (q==L"дворы старого города"&&p.simple==L"двор у октябрьской 6"))score=110;
      if(!p.surveyView.empty()&&(p.simple==q||
         ((q==L"жд вокзал"||q==L"ж д вокзал"||q==L"железнодорожный вокзал"||q==L"вокзал")&&p.surveyView==L"vksq")||
         ((q==L"снт"||q==L"сады"||q==L"садовые участки")&&p.surveyView==L"gRyab")||
         (q==L"карьеры"&&p.surveyView==L"qka")||
         (parts.size()==1&&((parts[0]==L"космонавтов"&&p.surveyView==L"kos4")||
          (parts[0]==L"чайковского"&&p.surveyView==L"tch8n")||
          (parts[0]==L"лысьвенская"&&p.surveyView==L"lys80")))))score=108;
      matches.emplace_back(-score,i);
    }
    if(!parts.empty())std::sort(matches.begin(),matches.end());
    vector<int> ids;ids.reserve(matches.size());for(auto pair:matches)ids.push_back(pair.second);
    return ids;
  }
  int pick(Point a,float heading)const{
    Point dir{sinf(heading),-cosf(heading)};
    float best=109;int which=-1;
    for(int i=0;i<int(cards.size());i++){
      auto& c=cards[i];auto d=c.center-a;
      if(d.sq()>c.radius*c.radius)continue;
      if(c.outline.size()>1){
        for(size_t j=0,k=c.outline.size()-1;j<c.outline.size();k=j++){
          Point u=c.outline[k]-a,v=c.outline[j]-c.outline[k];
          float det=dir.cross(v);if(fabsf(det)<1e-6f)continue;
          float s=u.cross(dir)/det,t=u.cross(v)/det;
          if(s>=0&&s<=1&&t>.1f&&t<best){best=t;which=i;}
        }
      }else{
        float len=max(.5f,d.length()),angle=dir.dot(d)/len;
        float rank=len+310*(1-angle);
        if(angle>.91f&&rank<best){best=rank;which=i;}
      }
    }
    return which;
  }
  wstring street(Point a,u32 phase=historicEast)const{
    float best=65*65;wstring result=L"Чусовой";
    for(auto& r:streets){
      if((r.era&&!(r.era&phase))||!r.box.inside(a,65))continue;
      for(size_t i=1;i<r.line.size();i++){
        float d=edgeSq(a,r.line[i-1],r.line[i]);if(d<best){best=d;result=r.title;}
      }
    }
    return result;
  }
  bool insideAir(Point p)const{return p.x>=terrain.minX+60&&p.x<=terrain.maxX-60&&p.z>=terrain.minZ+60&&p.z<=terrain.maxZ-60;}
  float surface(Point p,float feet=-5000)const{
    float y=terrain.at(p.x,p.z);
    for(const auto& d:decks){
      float radius=fabsf(d.width)*.5f+.15f;
      if(edgeSq(p,d.a,d.b)>=radius*radius)continue;
      float h=d.ya+(d.yb-d.ya)*along(p,d.a,d.b);
      if(d.width<0) {
        // The circular end caps would reach metres beyond a sloping joint.
        auto v=d.b-d.a;
        if((p-d.a).dot(v)<-.02f||(p-d.b).dot(v)>.02f)continue;
        if(feet>-3000 && feet<h-3.4f)continue;
      }
      y=max(y,h);
    }
    return y;
  }
  bool canWalk(Point p,const Options& opt,float oldFoot,float& y)const{
    if(!town.inside(p)||!inside(p,outline))return false;
    if(!opt.room&&plot.covers(p))return plot.walk(p,oldFoot,y);
    float bed=terrain.at(p.x,p.z),base=surface(p,oldFoot);
    bool onBridge=base>bed+.26f;
    auto it=grid.find(gridId(cell(p.x),cell(p.z)));
    if(it!=grid.end()&&!opt.room)for(int n:it->second){
      auto& b=blocks[n];if(!b.bounds.inside(p,.3f))continue;
      bool water=b.mask==0x80000000u;
      if(water){if(onBridge)continue;}
      // A checkpoint pier blocks the street, but not the elevated walkway.
      else if(b.mask==0x40000000u){if(oldFoot>bed+3.3f)continue;}
      else if(!opt.active(b.mask))continue;
      bool hit=false;
      for(auto& ring:b.rings){
        if(inside(p,ring))hit=!hit;
        if(!water&&ringNear(p,ring,.255f))return false;
      }
      if(hit)return false;
    }
    y=steps.level(p,base,oldFoot<-3000?base:oldFoot,opt,oldFoot<-3000);
    if(oldFoot>-3000&&y>oldFoot+.49f)return false;
    return true;
  }
  bool land(Point p,V& v,const Options& opt,const Point* forward=nullptr)const{
    for(int r=0;r<=65;r++){
      int count=r?24:1;
      for(int i=0;i<count;i++){
        float a=i*.2617994f+(forward?atan2f(forward->x,forward->z):r*.24f),d=r<14?r*.7f:9.8f+(r-14)*3.f;
        Point at=p+Point{sinf(a),cosf(a)}*d;float level;
        if(!canWalk(at,opt,-5000,level))continue;
        float ahead;
        if(r&&forward&&!canWalk(at+*forward*2.f,opt,-5000,ahead))continue;
        v={at.x,level,at.z};return true;
      }
    }
    return false;
  }
};

