#pragma once
#include "canvas.hpp"
#include "woodland.hpp"
#include "liaz_audio.hpp"

enum class Page { Scene, Map, Help, Graphics, Buses };
enum Action {
  Nothing, Home, Square, Map, Flight, Help, Graphics, Hide, FullScreen, ZoomIn, ZoomOut,
  YawLeft, TiltUp, TiltDown, YawRight, Close, Choose, Search, Clear, MapIn, MapOut,
  MapCenter, Distance6,Distance12,Distance20,DetailLow,DetailNormal,DetailFull, Shadows,
  AntiAlias,Perf,Season,ParkOld,Park90,ParkNew,ShopOld,ShopLenta,ShopNew,Photo,Gallery,
  BuildingSource,BuildingPano,ExitRoom, MapZoomClick, DistrictWalk, DistrictAlbum, YunostiWalk, YunostiAlbum, SchoolList, PreschoolList, EducationAlbum, SettlementList, SettlementAlbum, PeakList, PeakAlbum, FiveAlbum, ValleyAlbum, ForestList, ForestAlbum, SwapEast,
  Inspect, InspectAll, InspectUnlock, InspectMode, InspectFly, InspectSite, SurveyAlbum, SurveyDate, SurveySplit, SurveyStand,
  BusList, BusAct, BusSeat, BusMute, BusLine, BusBack, BusStop, BusLinesPage, BusStopsPage, OldWalk, StreetAlbum, RiverAlbum, CityAlbum, WestAlbum, WestList, GorodkiList
};
struct Hit{Area box;Action what;int id=-1;};
struct MapView{
  Area area{};Point at{};float scale=1;
  Point to(Point p)const{return {area.cx()+(p.x-at.x)*scale,area.cy()+(p.z-at.z)*scale};}
  Point from(Point pixel)const{return {at.x+(pixel.x-area.cx())/scale,at.z+(pixel.z-area.cy())/scale};}
  void zoom(float factor,Point anchor){
    auto before=from(anchor);
    scale=clamp(scale*factor,.004f,2.8f);
    at=at+before-from(anchor);
  }
};
inline wstring num(float x){return std::to_wstring(int(std::round(x)));}
inline bool readable(const wstring& s){return !s.empty()&&s!=L"null";}
inline void require(bool condition,const char* msg){if(!condition)fail(msg);}

struct Viewer{
  HWND window=nullptr;GPU gpu;Canvas ui;City city;Guide guide;
  Camera cam;Options opt;Page page=Page::Scene;
  bool ready=false,testing=false,exiting=false,foreground=true,hidden=false,perf=false;
  bool flying=false,locked=false,fullscreen=false,autoClimb=false,landing=false;
  bool settingsDirty=false,dragged=false,selectAllText=false;
  WINDOWPLACEMENT saved={sizeof(saved)};
  bool keys[256]{};
  float foot=0,eyeHeight=1.7f,climbEnd=0,landTime=0,liveFPS=0;
  Point photoOffset{};
  V descentStart,descentEnd;
  Hit held{{},Nothing};
  int drag=0;Point pointer{-100,-100},lastMouse{},origin{};
  int current=0,facing=-1,savedPlace=0;
  int cursor=0,scroll=0,selected=0,rows=6;
  wstring typed,street,notice,path,districtAlbum,yunostiAlbum,educationAlbum,settlementAlbum,peakAlbum,fiveAlbum,valleyAlbum,forestAlbum,streetAlbum,riverAlbum,cityAlbum,westAlbum;
  static constexpr auto oldTitle=L"Старый город пешком";
  static constexpr auto districtTitle=L"Новый город пешком";
  static constexpr auto yunostiTitle=L"Юности пешком";
  bool oldAvailable=false,districtAvailable=false,yunostiAvailable=false,educationAvailable=false,settlementAvailable=false,peakAvailable=false;
  static constexpr auto westTitle=L"Запад";
  static constexpr auto gorodkiTitle=L"Окрестности Городков";
  static constexpr auto forestTitle=L"Леса и скалы";
  static constexpr auto settlementTitle=L"Прежний вид";
  static constexpr auto peakTitle=L"Расцвет";
  static constexpr auto schoolsTitle=L"Школы";
  static constexpr auto preschoolTitle=L"Детсады";
  bool skipText=false;
  MapView small,large;
  vector<int> results;vector<Hit> hits;
  #include "woodland_ui.hpp"
  #include "bus_controls.hpp"
  double until=0,nextHUD=0,stamp=0;
  int shownFrames=0;
  float clearance()const{return cam.eye.y-guide.surface(xz(cam.eye),cam.eye.y-eyeHeight);}
  void tell(const wstring& s,float secondsShown=2.4f){notice=s;until=seconds()+secondsShown;}
  void clear(){
    memset(keys,0,sizeof(keys));drag=0;held.what=Nothing;
    if(GetCapture()==window)ReleaseCapture();
  }
  void lock(bool on){
    if(on==locked)return;
    if(!testing){
      if(on){
        RECT rect;GetClientRect(window,&rect);
        MapWindowPoints(window,nullptr,(POINT*)&rect,2);
        ClipCursor(&rect);SetCursor(nullptr);
        SetCursorPos((rect.right+rect.left)/2,(rect.bottom+rect.top)/2);
      }else{
        ClipCursor(nullptr);
        SetCursor(LoadCursorW(nullptr,IDC_ARROW));
      }
    }
    locked=on;
    if(locked)pointer={-200,-200};
    clear();
  }
  void deactivate(){clear();lock(false);}
  void setPage(Page p){
    deactivate();
    if(page==Page::Map&&p!=page)forest.close();
    page=p;skipText=false;usingSearch=false;
    if(p==Page::Map){
      until=0; // A toast from the scene must not cover the map controls.
      typed.clear();cursor=scroll=selected=0;selectAllText=false;
      results=guide.search(typed);
      large.at=xz(cam.eye);
      large.scale=clamp(min(ui.w,ui.h)/6250.f,.052f,.16f);
    }
    nextHUD=0;
  }
  void resize(int w,int h){
    if(!ready||w<=1||h<=1||(gpu.w==w&&gpu.h==h&&!settingsDirty))return;
    lock(false);ui.releaseSurface();gpu.resize(w,h);ui.bind(gpu);
    settingsDirty=false;
  }
  void toggleFull(){
    lock(false);
    if(!fullscreen){
      GetWindowPlacement(window,&saved);
      MONITORINFO monitor={sizeof(monitor)};
      GetMonitorInfoW(MonitorFromWindow(window,MONITOR_DEFAULTTONEAREST),&monitor);
      RECT r=monitor.rcMonitor;
      SetWindowLongPtrW(window,GWL_STYLE,WS_POPUP|WS_VISIBLE);
      SetWindowPos(window,HWND_TOP,r.left,r.top,r.right-r.left,r.bottom-r.top,SWP_FRAMECHANGED);
    }else{
      SetWindowLongPtrW(window,GWL_STYLE,WS_OVERLAPPEDWINDOW|WS_VISIBLE);
      SetWindowPlacement(window,&saved);
      SetWindowPos(window,nullptr,0,0,0,0,SWP_FRAMECHANGED|SWP_NOZORDER|SWP_NOMOVE|SWP_NOSIZE);
    }
    fullscreen=!fullscreen;
  }
  void updateHUD(){
    const auto p=xz(cam.eye);
    if(!opt.room&&current>=0&&(p-Point{guide.places[current].x,guide.places[current].z}).sq()>27*27)current=-1;
    street=current>=0?guide.places[current].title:guide.street(p,opt.phase);
    if(current>=0){
      auto mask=guide.places[current].mask;
      if((mask&7)&&!(mask&opt.phase))
        street=(opt.phase&4)?L"Ермак · сегодня":(opt.phase&2)?L"ПКиО · 1990-е":L"ПКиО · конец 1980-х";
      if((mask&56)&&!(mask&opt.phase))
        street=(opt.phase&8)?L"Семья":(opt.phase&16)?L"Лента":L"Пятёрочка";
    }
    facing=opt.room||clearance()>37||fabsf(cam.pitch)>.91f?-1:guide.pick(p,cam.heading);
  }
  void gotoSpot(int i){
    if(i<0||i>=int(guide.places.size()))return;
    const auto& s=guide.places[i];
    leaveTransit();until=0;
    setPage(Page::Scene);
    if(s.room&&!opt.room)savedPlace=max(0,current);
    opt.room=s.room;
    if(s.mask&7)opt.phase=(opt.phase&~7u)|(s.mask&7);
    if(s.mask&56)opt.phase=(opt.phase&~56u)|(s.mask&56);
    if(s.mask&eastMask)opt.phase=(opt.phase&~eastMask)|(s.mask&eastMask);
    current=i;flying=s.fly!=0&&!opt.room;eyeHeight=s.eye;
    autoClimb=landing=false;until=0;
    foot=s.floor<-3000?guide.surface({s.x,s.z}):s.floor;
    cam={{s.x,foot+(s.fly>0?s.fly:eyeHeight),s.z},s.heading,s.pitch,s.fov};
    photoOffset=s.offset;
    const auto& plot=guide.plot;
    if(s.garden&&!flying&&plot.covers({s.x,s.z})){
      // The stored view is at the height of the camera, often taken
      // sitting or crouching. Never treat that height as a stair tread.
      foot=plot.site.base+plot.height(plot.local({s.x,s.z}),s.upper?plot.site.upper:0);
      eyeHeight=cam.eye.y-foot;
    }
    updateHUD();
  }
  bool inEast(Point p)const{return peakAvailable&&p.x>=7700&&p.x<17900&&p.z< -1400;}
  u32 mapEra()const{
    if(!typed.empty()&&selected>=0&&selected<int(results.size())){
      u32 era=guide.places[results[selected]].mask&eastMask;
      if(era)return era;
    }
    return opt.phase&eastMask;
  }
  void switchEast(){
    Point p=xz(cam.eye);
    if(opt.room||!inEast(p))return;
    auto next=opt;
    next.phase=(opt.phase&~eastMask)|(opt.phase&historicEast?modernEast:historicEast);
    if(!flying){
      // A street corner in this period may be inside a house in the other.
      V at;
      Point forward{sinf(cam.heading),-cosf(cam.heading)};
      if(!guide.land(p,at,next,&forward)){tell(L"Выйдите на улицу для смены времени");return;}
      foot=at.y;cam.eye=at+V{0,eyeHeight,0};
    }
    opt.phase=next.phase;current=-1;landing=autoClimb=false;
    updateHUD();tell(opt.phase&historicEast?L"Посёлки · годы расцвета":L"Посёлки · прежний вид");
  }
  void gotoMap(Point p){
    if(!guide.insideAir(p)){tell(L"За границей городской карты");return;}
    float lift=clamp(clearance(),2.f,1500.f);
    V at;bool fly=flying&&!opt.room;
    if(page==Page::Map&&inEast(p))opt.phase=(opt.phase&~eastMask)|mapEra();
    Options outdoor=opt;outdoor.room=0;
    if(!fly&&!guide.land(p,at,outdoor)){
      fly=true;lift=55;
      tell(L"Здесь удобнее осмотреться с высоты");
    }
    leaveTransit();setPage(Page::Scene);opt.room=0;current=-1;eyeHeight=1.7f;photoOffset={};
    landing=autoClimb=false;flying=fly;
    if(flying){
      cam.eye={p.x,guide.surface(p)+lift,p.z};
    }else{
      foot=at.y;cam.eye=at+V{0,eyeHeight,0};
    }
    cam.fov=64;cam.pitch=flying?min(cam.pitch,-.16f):-.04f;updateHUD();
  }
  void toggleFlight(){
    if(bus.riding())return;
    if(opt.room){gotoSpot(savedPlace);return;}
    if(landing){landing=false;return;}
    if(flying){
      if(!guide.land(xz(cam.eye),descentEnd,opt)){
        tell(L"Подлетите ближе к улице для посадки");return;
      }
      landing=true;autoClimb=false;descentStart=cam.eye;landTime=0;
      eyeHeight=1.7f;descentEnd.y+=eyeHeight;
    }else{
      photoOffset={};
      flying=true;autoClimb=true;climbEnd=max(cam.eye.y+2,guide.surface(xz(cam.eye))+32);
    }
  }
  void turn(float yaw,float pitch){
    cam.heading=std::remainder(cam.heading+yaw,2*pi);
    cam.pitch=clamp(cam.pitch+pitch,-1.48f,1.48f);
  }
  void step(float dx,float dz){
    if(dx==0&&dz==0)return;
    auto test=[&](float a,float b){
      Point p{cam.eye.x+a,cam.eye.z+b};float y;
      if(opt.room){
        auto& pose=guide.places[max(0,current)];
        if((p-Point{pose.x,pose.z}).sq()>78*78)return false;
        y=guide.steps.level(p,pose.floor,foot,opt);
      }else if(!guide.canWalk(p,opt,foot,y))return false;
      cam.eye.x=p.x;cam.eye.z=p.z;foot=y;return true;
    };
    if(test(dx,dz))return;
    if(!opt.room&&guide.plot.covers(xz(cam.eye))){
      const Point local=guide.plot.axes({dx,dz});
      const Point a=guide.plot.world({local.x,0}),b=guide.plot.world({0,local.z});
      if(fabsf(local.x)>.00001f&&test(a.x,a.z))return;
      if(fabsf(local.z)>.00001f)test(b.x,b.z);
      return;
    }
    if(dx&&dz){test(dx,0);test(0,dz);}
  }
  void advance(float dt){
    if(page!=Page::Scene)return;
    float yaw=int(keys[VK_RIGHT]||held.what==YawRight)-int(keys[VK_LEFT]||held.what==YawLeft);
    float pitch=int(keys[VK_UP]||held.what==TiltUp)-int(keys[VK_DOWN]||held.what==TiltDown);
    if(yaw||pitch)turn(yaw*dt*86*deg,pitch*dt*60*deg);
    if(advanceBuses(dt))return;
    if(landing){
      landTime+=dt;float a=clamp(landTime/.77f,0.f,1.f);
      float t=1-(1-a)*(1-a)*(1-a);
      cam.eye=descentStart*(1-t)+descentEnd*t;
      cam.pitch+=(clamp(cam.pitch,-12*deg,12*deg)-cam.pitch)*min(1.f,dt*9);
      if(a>=1){landing=flying=false;foot=descentEnd.y-eyeHeight;}
      return;
    }
    float f=int(keys['W'])-int(keys['S']),r=int(keys['D'])-int(keys['A']);
    float rise=int(keys[VK_SPACE]||keys['E']||keys[VK_PRIOR])-int(keys['C']||keys['Q']||keys[VK_NEXT]);
    const float m=max(1.f,std::sqrt(f*f+r*r));
    if(flying){
      float alt=max(0.f,clearance());
      float speed=dt*clamp(1+alt/76,1.f,9.f)*(keys[VK_SHIFT]?63.f:15.f);
      const auto delta=(cam.ahead()*f+cam.side()*r)*(speed/m);
      auto v=cam.eye+delta;
      v.x=clamp(v.x,guide.terrain.minX+62,guide.terrain.maxX-62);
      v.z=clamp(v.z,guide.terrain.minZ+62,guide.terrain.maxZ-62);
      if(rise)autoClimb=false;
      if(autoClimb){
        v.y+=(climbEnd-v.y)*(1-expf(-dt*4.f));
        if(fabsf(climbEnd-v.y)<.25f)autoClimb=false;
      }
      float ground=guide.surface(xz(v),cam.eye.y-eyeHeight);
      v.y=clamp(v.y+rise*speed*.83f,ground+1.2f,ground+1500.f);
      cam.eye=v;
    }else{
      const auto& plot=guide.plot;
      const bool inGarden=!opt.room&&plot.covers(xz(cam.eye));
      if(f||r){
        float dx=cam.side().z*f+cam.side().x*r,dz=-cam.side().x*f+cam.side().z*r;
        float travel=dt*(keys[VK_SHIFT]?13.5f:4.1f);
        if(inGarden){
          travel=dt*(keys[VK_SHIFT]?3.18f:1.617f);
          eyeHeight+=(1.57f-eyeHeight)*(1-expf(-dt*5));
          photoOffset=photoOffset*max(0.f,1-dt*9.1f);
          const auto& h=plot.site;
          Point p=plot.local(xz(cam.eye)),v=plot.axes({dx/m,dz/m});
          if(p.x>h.head-.088f&&p.x<h.foot+.24f&&p.z>h.outer+.111f&&p.z<h.inner-.078f&&fabsf(v.x)>.88f){
            travel*=.67f;
            if(fabsf(v.z)<.31f){
              auto along=plot.world({copysignf(m,v.x),0});dx=along.x;dz=along.z;
            }
          }
        }
        int n=max(1,int(ceilf(travel/(inGarden?.056f:.20f))));
        for(int i=0;i<n;i++)step(dx*travel/(m*n),dz*travel/(m*n));
      }
      float lift=inGarden?min(eyeHeight,plot.eye(xz(cam.eye),foot,1.57f)):eyeHeight;
      cam.eye.y+=(foot+lift-cam.eye.y)*(1-expf(-dt*20));
    }
  }
  bool westQuery() const {
    const auto q=normalise(typed);
    return q==L"запад"||q==L"деревни запада"||q==L"окрестности городков";
  }
  bool valleyQuery() const {
    const auto q=normalise(typed);
    return q==L"долина усьвы"||q==L"северо запад"||q==L"северозапад";
  }
  void refreshSearch(){
    results=guide.search(typed);selected=scroll=0;
    if((typed==settlementTitle||typed==peakTitle)&&!results.empty()){
      large.at={12500,-5570};
      large.scale=max(.022f,min((large.area.w-92)/8670.f,(large.area.h-170)/7100.f));
    }else if(westQuery()&&!results.empty()){
      const bool around=normalise(typed)==L"окрестности городков";
      large.at=around?Point{-40100,13450}:Point{-29250,8450};
      large.scale=clamp(min((large.area.w-86)/(around?26800.f:49700.f),
                            (large.area.h-152)/(around?20900.f:31300.f)),.004f,.22f);
    }else if(typed==forestTitle&&!results.empty()){
      large.at={4940,1330};
      large.scale=clamp(min((large.area.w-102)/28950.f,(large.area.h-172)/10700.f),.022f,.22f);
    }else if(!results.empty()&&valleyQuery()){
      large.at={-5540,-5020};
      large.scale=clamp(min((large.area.w-95)/5370.f,(large.area.h-170)/6740.f),.022f,.28f);
    }else if(!typed.empty()&&!results.empty())showSelected();
  }
  void showSelected(){
    if(results.empty())return;
    selected=clamp(selected,0,int(results.size()-1));scroll=max(0,clamp(scroll,selected-rows+1,selected));
    const auto& s=guide.places[results[selected]];
    large.at={s.x,s.z};
    if(!typed.empty())large.scale=max(large.scale,.245f);
  }
  void input(wchar_t c){
    if(skipText){skipText=false;return;}
    if(page!=Page::Map||forest.mode>=0||c<32||c==127)return;
    if(selectAllText){typed.clear();cursor=0;selectAllText=false;}
    if(typed.size()>=queryLimit)return;
    typed.insert(typed.begin()+cursor,c);cursor++;refreshSearch();
  }
  static constexpr int queryLimit=90;
  void paste(){
    if(!OpenClipboard(window))return;
    auto h=GetClipboardData(CF_UNICODETEXT);
    if(h){
      auto s=(const wchar_t*)GlobalLock(h);
      if(s){
        if(selectAllText){typed.clear();cursor=0;selectAllText=false;}
        for(int n=0;n<queryLimit&&s[n]&&typed.size()<queryLimit;n++)
          if(s[n]>=32){typed.insert(typed.begin()+cursor,s[n]);cursor++;}
        GlobalUnlock(h);refreshSearch();
      }
    }
    CloseClipboard();
  }
  void keyDown(int k,bool repeat){
    if(k<0||k>255)return;
    bool ctrl=keys[VK_CONTROL]||(GetKeyState(VK_CONTROL)&0x8000);
    if(k==VK_ESCAPE){
      if(page!=Page::Scene)setPage(Page::Scene);
      else if(locked)lock(false);else if(hidden)hidden=false;else if(opt.room)gotoSpot(savedPlace);
      return;
    }
    if(k==VK_F11&&!repeat){toggleFull();return;}
    if(page==Page::Buses){
      if(k=='B'&&!repeat)openBusMenu();
      if(k==VK_UP||k==VK_DOWN)scrollBus(false,k==VK_UP?-1:1);
      if(k==VK_PRIOR||k==VK_NEXT)scrollBus(false,(k==VK_PRIOR?-1:1)*menu.rows);
      if(!bus.riding()&&(k==VK_LEFT||k==VK_RIGHT)){menu.back=k==VK_RIGHT;menu.top=0;}
      return;
    }
    if(k==VK_F3&&!repeat){perf=!perf;return;}
    if(page==Page::Map){
      // Don't consume the first Д of a search on a Cyrillic keyboard.
      if(k=='L'&&!repeat&&(ctrl||forest.mode>=0||(!usingSearch&&typed.empty()&&
        PRIMARYLANGID(LOWORD((ULONG_PTR)GetKeyboardLayout(0)))==LANG_ENGLISH))){
        forestToggle();skipText=true;return;
      }
      if(forest.mode>=0){
        if(k=='M'&&!repeat)setPage(Page::Scene);
        if(k==VK_RETURN&&!repeat)forestVisit();
        if(k>='1'&&k<='4'&&!repeat)forest.chooseMap(k-'1');
        if(k>='5'&&k<='8'&&!repeat)forest.choosePhoto(k-'5');
        if(k==VK_SPACE&&!repeat)forest.comparison();
        if((k==VK_LEFT||k==VK_RIGHT)&&!repeat)inspectStand(k==VK_LEFT?-1:1);
        return;
      }
      if(ctrl&&k=='A'){selectAllText=true;return;}
      if(ctrl&&k=='V'){paste();return;}
      if(k==VK_RETURN){if(!results.empty())gotoSpot(results[selected]);return;}
      if(k==VK_LEFT||k==VK_RIGHT||k==VK_HOME||k==VK_END){
        cursor=k==VK_HOME?0:k==VK_END?int(typed.size()):clamp(cursor+(k==VK_LEFT?-1:1),0,int(typed.size()));
        selectAllText=false;return;
      }
      if(k==VK_BACK||k==VK_DELETE){
        if(selectAllText){typed.clear();cursor=0;selectAllText=false;}
        else if(k==VK_BACK&&cursor>0)typed.erase(--cursor,1);
        else if(k==VK_DELETE&&cursor<int(typed.size()))typed.erase(cursor,1);
        refreshSearch();return;
      }
      if(k==VK_UP||k==VK_DOWN||k==VK_NEXT||k==VK_PRIOR){
        selected+=k==VK_UP?-1:k==VK_DOWN?1:k==VK_PRIOR?-rows:rows;
        showSelected();return;
      }
      if(k=='M'&&typed.empty()&&!repeat)setPage(Page::Scene);
      return;
    }
    if(k==VK_F1||k==VK_F2){if(!repeat)setPage(k==VK_F1?(page==Page::Help?Page::Scene:Page::Help):(page==Page::Graphics?Page::Scene:Page::Graphics));return;}
    if(page!=Page::Scene)return;
    if(k=='M'||(k=='F'&&ctrl)){if(!repeat){setPage(Page::Map);skipText=!ctrl;}return;}
    if(ctrl)return;
    if(k=='B'){if(!repeat)openBusMenu();return;}
    if(k=='E'&&(bus.riding()||nearbyBusStop()>=0)){if(!repeat)busAction();return;}
    if(bus.riding()&&(k=='V'||(k>='1'&&k<='6'))){
      if(!repeat)takeSeat(k=='V'?bus.seat+1:k-'1');return;
    }
    if(k=='F'&&!repeat)toggleFlight();
    if(k=='H'&&!repeat)hidden=!hidden;
    if(k=='T'&&!repeat)invoke({{},inEast(xz(cam.eye))?SwapEast:Season});
    if(k==VK_HOME&&!repeat)gotoSpot(0);
    if(k=='R'&&!repeat){cam.fov=64;cam.pitch=0;}
    if(!repeat&&(k==VK_RIGHT||k==VK_LEFT||k==VK_UP||k==VK_DOWN))
      turn(((k==VK_RIGHT)-(k==VK_LEFT))*deg*2,((k==VK_UP)-(k==VK_DOWN))*deg*1.5f);
    keys[k]=true;
  }
  void jumpLink(const wstring& url){
    if(testing||url.empty())return;
    lock(false);
    if((INT_PTR)ShellExecuteW(window,L"open",url.c_str(),nullptr,nullptr,SW_SHOWNORMAL)<=32)tell(L"Источник недоступен");
  }

  void invoke(Hit h){
    auto phase=[&](u32 bits,u32 val){opt.phase=(opt.phase&~bits)|val;};
    switch(h.what){
      case Home:gotoSpot(0);break;
      case Square:gotoSpot(1);break;
      case Map:setPage(Page::Map);break;
      case BusList:openBusMenu();break;
      case BusAct:busAction();break;
      case BusSeat:takeSeat(bus.seat+1);break;
      case BusMute:engine.enabled=!engine.enabled;if(!engine.enabled)engine.stop();break;
      case BusLine:menu.line=h.id;menu.back=false;menu.top=0;break;
      case BusBack:menu.back=h.id!=0;menu.top=0;break;
      case BusStop:selectCall(h.id);break;
      case BusLinesPage:scrollBus(true,menu.leftRows*h.id);break;
      case BusStopsPage:scrollBus(false,menu.rows*h.id);break;
      case Flight:toggleFlight();break;
      case Help:setPage(Page::Help);break;
      case Graphics:setPage(Page::Graphics);break;
      case Hide:setPage(Page::Scene);hidden=true;break;
      case FullScreen:toggleFull();break;
      case ZoomIn:small.scale=min(1.55f,small.scale*1.55f);break;
      case ZoomOut:small.scale=max(.045f,small.scale/1.55f);break;
      case YawLeft:turn(-3*deg,0);break;
      case YawRight:turn(3*deg,0);break;
      case TiltUp:turn(0,2.2f*deg);break;
      case TiltDown:turn(0,-2.2f*deg);break;
      case Close:setPage(Page::Scene);break;
      case Choose:gotoSpot(h.id);break;
      case Inspect:forestToggle();break;
      case SurveyStand:inspectStand(h.id);break;
      case InspectAll:
        forest.selected=0;
        large.at={(guide.terrain.minX+guide.terrain.maxX)*.5f,(guide.terrain.minZ+guide.terrain.maxZ)*.5f};
        large.scale=max(.004f,min((large.area.w-30)/(guide.terrain.maxX-guide.terrain.minX),
          (large.area.h-40)/(guide.terrain.maxZ-guide.terrain.minZ)));break;
      case InspectMode:forest.chooseMap(clamp(h.id,0,3));break;
      case SurveyDate:forest.choosePhoto(clamp(h.id,0,3));break;
      case SurveySplit:forest.comparison();break;
      case InspectUnlock:forest.pinned=false;forest.selected=0;break;
      case InspectFly:forestVisit();break;
      case InspectSite:{
        auto lon=forestLongitude(),lat=forestLatitude();
        jumpLink(h.id?L"https://www.google.com/maps/@"+lat+L","+lon+L",1170m/data=!3m1!1e3?hl=ru":
                      L"https://yandex.ru/maps/?ll="+lon+L"%2C"+lat+L"&z=16&l=sat");break;
      }
      case SurveyAlbum:jumpLink(surveyBook);break;
      case Search:usingSearch=true;selectAllText=false;cursor=int(typed.size());break;
      case Clear:typed.clear();cursor=0;selectAllText=false;refreshSearch();break;
      case MapIn:large.scale=min(2.8f,large.scale*1.6f);break;
      case MapOut:large.scale=max(.004f,large.scale/1.6f);break;
      case MapCenter:large.at=xz(cam.eye);large.scale=.26f;break;
      case GorodkiList:case WestList:case ForestList:case PeakList:case SettlementList:case SchoolList:case PreschoolList:{
        const auto title=h.what==GorodkiList?gorodkiTitle:h.what==WestList?westTitle:h.what==ForestList?forestTitle:h.what==PeakList?peakTitle:h.what==SettlementList?settlementTitle:h.what==SchoolList?schoolsTitle:preschoolTitle;
        typed=typed==title?L"":title;
        cursor=int(typed.size());selectAllText=!typed.empty();refreshSearch();break;
      }
      case EducationAlbum:jumpLink(educationAlbum);break;
      case SettlementAlbum:jumpLink(settlementAlbum);break;
      case PeakAlbum:jumpLink(peakAlbum);break;
      case FiveAlbum:jumpLink(fiveAlbum);break;
      case ValleyAlbum:jumpLink(valleyAlbum);break;
      case ForestAlbum:jumpLink(forestAlbum);break;
      case SwapEast:switchEast();break;
      case YunostiWalk:
        typed=yunostiTitle;cursor=int(typed.size());selectAllText=true;refreshSearch();break;
      case YunostiAlbum:jumpLink(yunostiAlbum);break;
      case OldWalk:
        typed=typed==oldTitle?L"":oldTitle;cursor=int(typed.size());selectAllText=!typed.empty();refreshSearch();break;
      case StreetAlbum:jumpLink(streetAlbum);break;
      case RiverAlbum:jumpLink(riverAlbum);break;
      case CityAlbum:jumpLink(cityAlbum);break;
      case WestAlbum:jumpLink(westAlbum);break;
      case DistrictWalk:
        typed=districtTitle;cursor=int(typed.size());selectAllText=true;refreshSearch();break;
      case DistrictAlbum:jumpLink(districtAlbum);break;
      case Distance6:opt.range=6000;break;
      case Distance12:opt.range=12000;break;
      case Distance20:opt.range=20000;break;
      case DetailLow:opt.details=.62f;break;
      case DetailNormal:opt.details=1;break;
      case DetailFull:opt.details=1.62f;break;
      case Shadows:opt.shadows=!opt.shadows;break;
      case AntiAlias:{
        UINT q=0,qz=0;
        gpu.dev->CheckMultisampleQualityLevels(DXGI_FORMAT_B8G8R8A8_UNORM,4,&q);
        gpu.dev->CheckMultisampleQualityLevels(DXGI_FORMAT_D32_FLOAT,4,&qz);
        if(!q||!qz){tell(L"Видеокарта не поддерживает сглаживание 4×");break;}
        gpu.samples=gpu.samples>1?1:4;settingsDirty=true;break;
      }
      case Perf:perf=!perf;break;
      case Season:phase(192,opt.phase&64?128:64);tell(opt.phase&64?L"Такман · зима":L"Такман · лето");break;
      case ParkOld:phase(7,1);break;
      case Park90:phase(7,2);break;
      case ParkNew:phase(7,4);break;
      case ShopOld:phase(56,8);break;
      case ShopLenta:phase(56,16);break;
      case ShopNew:phase(56,32);break;
      case Photo:jumpLink(path+L"\\Фотоархив\\Атлас.html");break;
      case Gallery:jumpLink(path+L"\\Чусовой.html");break;
      case BuildingPano:case BuildingSource:
        if(h.id>=0&&h.id<int(guide.cards.size())){
          const auto& c=guide.cards[h.id];auto& url=h.what==BuildingPano?c.panorama:c.url;
          if(url.starts_with(L"https://")||url.starts_with(L"http://"))jumpLink(url);
        }
        break;
      case ExitRoom:gotoSpot(savedPlace);break;
      case MapZoomClick:gotoMap(small.from(pointer));break;
      default:break;
    }
    nextHUD=0;
  }
  Hit hit(Point p)const{
    if(!locked)for(auto i=hits.rbegin();i!=hits.rend();++i)if(i->box.has(p.x,p.z))return *i;
    return {{},Nothing};
  }
  void mouseDown(Point pt,bool right=false){
    if(locked){lock(false);return;}
    pointer=origin=lastMouse=pt;dragged=false;held=hit(pt);
    if(held.what!=Nothing){
      if(right){held.what=Nothing;return;}
      if(held.what>=YawLeft&&held.what<=YawRight)invoke(held);
      drag=1;
    }else if(page==Page::Map&&large.area.has(pt.x,pt.z)){
      drag=forest.compare&&fabsf(pt.x-large.area.x-forest.split*large.area.w)<(fabsf(pt.z-large.area.cy())<18?18.f:7.f)?6:2;
    }
    else if(page==Page::Scene)drag=right?4:3;
    else drag=5;
    if(!testing)SetCapture(window);
  }
  void panLimit(){
    auto& t=guide.terrain;
    large.at.x=clamp(large.at.x,t.minX,t.maxX);large.at.z=clamp(large.at.z,t.minZ,t.maxZ);
  }
  void mouseMove(Point pt){
    if(locked){
      if(testing||!foreground)return;
      POINT cp{gpu.w/2,gpu.h/2};
      float dx=roundf(pt.x*ui.scale)-cp.x,dy=roundf(pt.z*ui.scale)-cp.y;
      if(dx||dy){
        turn(dx*.00245f,-dy*.00245f);
        ClientToScreen(window,&cp);SetCursorPos(cp.x,cp.y);
      }
      return;
    }
    pointer=pt;
    if(page==Page::Map&&!drag&&forest.mode>=0)forestAim(pt);
    if(!drag)return;
    if(!dragged&&(pointer-origin).sq()<6)return;
    dragged=true;
    auto delta=pt-lastMouse;lastMouse=pt;
    if(drag==6)forest.split=clamp((pt.x-large.area.x)/large.area.w,.025f,.975f);
    if(drag==2){large.at=large.at-delta*(1/large.scale);panLimit();}
    if(drag==3||drag==4)turn(delta.x*ui.scale*.00245f,-delta.z*ui.scale*.00245f);
  }
  void mouseUp(Point pt){
    pointer=pt;
    Hit a=held;int mode=drag;drag=0;held.what=Nothing;
    if(GetCapture()==window)ReleaseCapture();
    if(mode==1&&a.box.has(pt.x,pt.z)){
      if(a.what<YawLeft||a.what>YawRight)invoke(a);
    }else if(mode==3&&!dragged&&!testing&&foreground)lock(true);
    else if(mode==2&&!dragged&&large.area.has(pt.x,pt.z)){
      if(forest.mode>=0)forestAim(pt,true);
      else gotoMap(large.from(pt));
    }
  }
  void wheel(Point pt,float amount){
    if(page==Page::Buses){scrollBus(pt.x<menu.split,-int(roundf(amount*3)));return;}
    if(page==Page::Map){
      if(large.area.has(pt.x,pt.z)){
        large.zoom(powf(1.3f,amount),pt);panLimit();if(forest.mode>=0)forestAim(pt);
      }else if(forest.mode<0&&!results.empty()){
        scroll=clamp(scroll-int(roundf(amount*3)),0,max(0,int(results.size())-rows));
        selected=clamp(selected,scroll,min(int(results.size()-1),scroll+rows-1));
      }
    }else if(page==Page::Scene){
      if(!locked&&!hidden&&small.area.has(pt.x,pt.z))small.scale=clamp(small.scale*powf(1.3f,amount),.045f,1.55f);
      else cam.fov=clamp(cam.fov-amount*3,21.f,93.f);
    }
  }
  bool over(Area r)const{return !locked&&r.has(pointer.x,pointer.z);}
  // The displayed rectangle itself is the active area, including keyboard hints.
  void button(Area r,const wstring& label,Action a,int style=0,int id=-1,int px=14,const wchar_t* key=nullptr){
    hits.push_back({r,a,id});
    bool hover=over(r),pressed=held.what==a&&held.id==id;
    u32 bg=style==2?gold:style==1?cream:style==3?teal:style==4?0xe5eade:ink;
    u32 col=style==0||style==3?cream:ink;
    if(hover)bg=style==2?0xffd498:style==1||style==4?0xd0e3d5:0x306653;
    if(pressed){bg=gold;col=ink;}
    ui.rect(r,bg,style==0?.93f:1.f,8);
    ui.frame(r.inset(.5f),col,hover?.42f:.12f,7.5f);
    if(key){
      Area k={r.right()-31,r.cy()-10,21,20};ui.frame(k,col,.52f,4);
      ui.center(key,k,12,col);r.w-=26;
    }
    ui.center(label,r,px,col);
  }
  void scaleBar(const MapView& m){
    float units=1;
    for(float n:{5.f,10.f,20.f,50.f,100.f,200.f,500.f,1000.f,2000.f,5000.f})
      if(n*m.scale<=(m.area.w<300?74.f:108.f))units=n;
    float width=units*m.scale,x=m.area.x+14,y=m.area.bottom()-13;
    ui.rect({x-6,y-22,width+12,27},cream,.92f,4);
    ui.center(units<1000?num(units)+L" м":num(units/1000)+L" км",{x-5,y-22,width+10,16},11,ink);
    ui.line(x,y,x+width,y,ink,1.5f);ui.line(x,y,x,y-4,ink,1.5f);ui.line(x+width,y,x+width,y-4,ink,1.5f);
  }
  void settlementPins(const MapView& m,bool valley=false,bool forest=false,bool west=false){
    const bool around=west&&normalise(typed)==L"окрестности городков";
    auto visible=[&](const Spot& s){
      if(s.areaPin.empty()||((s.mask&eastMask)&&!(s.mask&mapEra())))return false;
      if(west)return s.surveyView.starts_with(L"west_")&&(!around||s.search.find(L"окрестности городков")!=wstring::npos);
      if(forest!=(s.search.find(L"леса и скалы")!=wstring::npos))return false;
      return forest||(!s.surveyView.starts_with(L"west_")&&valley==(s.x<-3150));
    };
    Area r=m.area;
    struct Pin { int index; Point tip; Area box; };
    vector<Pin> pins;
    for(int i=0;i<guide.priority;i++){
      const auto& s=guide.places[i];if(!visible(s))continue;
      auto p=m.to({s.x,s.z});
      if(r.inset(5).has(p.x,p.z))pins.push_back({i,p,{}});
    }
    auto eye=m.to(xz(cam.eye));
    for(auto& pin:pins){
      auto p=pin.tip;
      float w=min(r.w-12,22.f+guide.places[pin.index].areaPin.size()*7.45f),best=1e9f;
      // Where several villages line up, allow a caption on either side.
      for(float d:{-25.f,25.f,-55.f,55.f,-85.f,85.f,-115.f,115.f,-145.f,145.f}){
        if(d*d>=best)continue;
        for(int k=0;k<=(west?14:0);k++){
          float dx=24.f*((k+1)/2)*(k%2?-1:1);
          Area box{clamp(p.x+dx-w*.5f,r.x+6,r.right()-w-6),clamp(p.z+d-12,r.y+6,r.bottom()-30),w,24};
          float cost=(p-Point{box.cx(),box.cy()}).sq();
          if(cost>=best)continue;
          if((box.x<r.x+145&&box.bottom()>r.bottom()-52)||(box.right()>r.right()-56&&box.y<r.y+136))continue;
          if(forest||west){
            const float bottomBar=r.w<744?120.f:77.f;
            const float above=r.w<418?92.f:51.f;
            if((west&&box.right()>r.right()-93&&box.y<r.y+176)||box.bottom()>r.bottom()-bottomBar||
               (box.x<r.x+254&&box.y<r.y+above)||box.inset(-18).has(eye.x,eye.z))continue;
          }
          bool clear=true;
          for(const auto& other:pins){
            auto b=other.box;
            if(box.inset(-6).has(other.tip.x,other.tip.z)||(b.w>0&&other.index!=pin.index&&
               fabsf(box.cx()-b.cx())<(w+b.w)*.5f+5&&fabsf(box.cy()-b.cy())<28)){clear=false;break;}
          }
          if(clear){best=cost;pin.box=box;}
        }
      }
    }
    // Draw the entire set of leader lines behind all labels.
    for(auto [i,p,box]:pins)if(box.w>0)ui.line(p.x,p.z,box.cx(),box.cy(),teal,1.35f);
    for(auto [i,p,box]:pins){
      ui.spot(p.x,p.z,6,cream);ui.spot(p.x,p.z,4,teal);
      hits.push_back({{p.x-7,p.z-7,14,14},Choose,i});
      if(box.w>0)button(box,guide.places[i].areaPin,Choose,!results.empty()&&i==results[selected]?2:1,i,13);
    }
  }
  void mapDraw(const MapView& m,bool big){
    Area r=m.area;
    ui.clip(r);ui.rect(r,0xe1e4cc);
    auto a=m.from({r.x,r.y}),b=m.from({r.right(),r.bottom()});
    auto px=ui.plan->GetPixelSize();const float s=px.width==8100?5.f/18.f:.30f;
    Point zero{guide.terrain.minX,guide.terrain.minZ};
    if(ui.west.get()){
      auto size=ui.west->GetPixelSize();
      if(a.x<zero.x+size.width*4.5f){
        auto clipWest=[&](Point p){return Point{clamp((p.x-zero.x)/4.5f,0.f,float(size.width)),clamp((p.z-zero.z)/4.5f,0.f,float(size.height))};};
        auto l=clipWest(a),u=clipWest(b);
        if(u.x>l.x&&u.z>l.z){
          Point p=m.to(zero+l*4.5f),q=m.to(zero+u*4.5f);
          D2D1_RECT_F src={l.x,l.z,u.x,u.z},dst={p.x,p.z,q.x,q.z};
          ((ID2D1RenderTarget*)ui.dc.get())->DrawBitmap(ui.west,&dst,1,D2D1_BITMAP_INTERPOLATION_MODE_LINEAR,&src);
        }
      }
      zero.x+=size.width*4.5f;
    }
    auto limit=[&](Point p){return Point{clamp(p.x,0.f,float(px.width)),clamp(p.z,0.f,float(px.height))};};
    auto f=limit((a-zero)*s),t=limit((b-zero)*s);
    auto top=m.to(f*(1/s)+zero),bottom=m.to(t*(1/s)+zero);
    D2D1_RECT_F src={f.x,f.z,t.x,t.z},dst={top.x,top.z,bottom.x,bottom.z};
    if(t.x>f.x&&t.z>f.z)((ID2D1RenderTarget*)ui.dc.get())->DrawBitmap(ui.plan,&dst,1,D2D1_BITMAP_INTERPOLATION_MODE_LINEAR,&src);
    u32 era=big?mapEra():opt.phase&eastMask;
    if(era==historicEast&&ui.peak.get()){
      // Coordinates in plan.raw, including the same subpixel origin as dump.js.
      const Point origin{4700,150};
      auto size=ui.peak->GetPixelSize();
      Point lo{max(f.x,origin.x),max(f.z,origin.z)},hi{min(t.x,origin.x+size.width),min(t.z,origin.z+size.height)};
      if(hi.x>lo.x&&hi.z>lo.z){
        auto q=m.to(lo*(1/s)+zero),u=m.to(hi*(1/s)+zero);
        D2D1_RECT_F part={lo.x-origin.x,lo.z-origin.z,hi.x-origin.x,hi.z-origin.z},box={q.x,q.z,u.x,u.z};
        ((ID2D1RenderTarget*)ui.dc.get())->DrawBitmap(ui.peak,&box,1,D2D1_BITMAP_INTERPOLATION_MODE_LINEAR,&part);
      }
    }
    if(!big||forest.mode<0)busPlan(m);
    auto player=m.to(xz(cam.eye));
    if(big&&forest.mode>=0)forestLayer(m);
    else if(big&&(typed==settlementTitle||typed==peakTitle||typed==forestTitle||westQuery())&&m.scale<.15f&&!results.empty()){
      settlementPins(m,false,typed==forestTitle,westQuery());
    }else if(big){
      int active=results.empty()?-1:results[selected];
      const bool valley=valleyQuery();
      const bool showValley=(valley||(typed.empty()&&m.scale>=.071f))&&m.scale<.34f&&a.x<-3100&&a.z<-1650;
      if(showValley)settlementPins(m,true);
      if(showValley&&valley)active=-1;
      for(int i=0;i<guide.priority;i++){
        const auto& s=guide.places[i];auto p=m.to({s.x,s.z});
        if(showValley&&s.x<-3150&&!s.areaPin.empty()&&!s.surveyView.starts_with(L"west_"))continue;
        if(((s.mask&eastMask)&&!(s.mask&era))||!r.inset(8).has(p.x,p.z)||i==active||(p-player).sq()<16*16)continue;
        Area pin={p.x-8,p.z-8,16,16};
        hits.push_back({pin,Choose,i});
        ui.spot(p.x,p.z,6,cream);ui.spot(p.x,p.z,4,over(pin)?0xc07132:teal);
      }
      if(active>=0){
        const auto& s=guide.places[active];Point pt=m.to({s.x,s.z});
        if(r.inset(6).has(pt.x,pt.z)){
          ui.spot(pt.x,pt.z,10,ink);ui.spot(pt.x,pt.z,7,gold);
          float w=min(r.w-84,clamp(18.f+s.title.size()*7.5f,102.f,260.f));
          Area name{clamp(pt.x-w/2,r.x+8,r.right()-w-62),pt.z<r.y+50?pt.z+19:pt.z-48,w,28};
          button(name,s.title,Choose,0,active,13);
          hits.push_back({{pt.x-11,pt.z-11,22,22},Choose,active});
        }
      }
    }
    if(r.has(player.x,player.z)){
      float x=player.x,y=player.z;
      float l=big?15.f:12.f;
      auto tip=[&](float dir,float side){
        return D2D1_POINT_2F{x+l*(sinf(cam.heading)*dir+cosf(cam.heading)*side),y+l*(-cosf(cam.heading)*dir+sinf(cam.heading)*side)};
      };
      ui.spot(x,y,l+2,white,.88f);
      ui.poly({tip(1,0),tip(-.73f,.72f),tip(-.4f,0),tip(-.73f,-.72f)},teal);
    }
    if(big&&forest.mode>=0)forestCursor(m);
    scaleBar(m);
    if(!big){
      ui.rect({r.right()-31,r.y+7,24,37},cream,.95f,6);
      ui.center(L"С",{r.right()-31,r.y+8,24,15},11,ink);
      ui.center(L"↑",{r.right()-31,r.y+19,24,23},14,ink);
    }
    ui.pop();
  }

  void scene(){
    const float w=ui.w,h=ui.h,p=w>1250?22:14;
    if(hidden)return;
    bool wide=w>1120,room=opt.room!=0;
    Area title{p,p,174,48};
    ui.panel(title,ink,.91f,11);ui.brand({p+3,p+3,42,42});
    ui.text(L"Чусовой",{p+55,p+2,115,25},21,cream,2);
    ui.text(L"ПЕРМСКИЙ КРАЙ",{p+56,p+26,116,17},10,0xc5dbcd,1);
    hits.push_back({title,Home});
    if(over(title))ui.frame(title,gold,.7f,11);
    const float y=p+3;
    float x=w-p;
    auto right=[&](const wchar_t* label,float width,Action a,int style=0,const wchar_t* key=nullptr,int size=14){
      x-=width;button({x,y,width,41},label,a,style,-1,size,key);x-=7;
    };
    right(L"?",40,Help,0,nullptr,18);
    right(L"Графика",85,Graphics);
    right(L"Карта",101,Map,1,L"M");
    if(!room)right(L"Автобус",113,BusList,0,L"B");
    if(!bus.riding())right(room?L"Выйти":landing?L"Стоп":flying?L"Сесть":L"Полёт",105,Flight,0,L"F");
    if(wide)right(L"Фотоархив ↗",118,Photo);
    if(!room&&x>p+358){
      if(current==0)right(L"К Дворцу",108,Square,2);
      else right(L"Панорама",104,Home);
    }
    if(locked){ui.circle(w*.5f,h*.5f,3.2f,ink,2,.75f);ui.spot(w*.5f,h*.5f,2.3f,white);}
    if(perf){
      Area info{p,p+57,274,74};ui.panel(info,ink,.93f,9);
      ui.text(num(liveFPS)+L" кадр/с     "+num(opt.range/1000)+L" км     "+num(gpu.w)+L" × "+num(gpu.h),
        {p+12,info.y+4,251,23},14,gold,1);
      ui.text(gpu.gpuName,{p+12,info.y+26,251,20},12,cream,1);
      ui.text(num(gpu.triangles/1000.f)+L" тыс. треугольников  ·  "+num(gpu.calls)+L" групп",
        {p+12,info.y+45,251,21},12,cream);
    }
    if(!room){
      float side=wide?225:184,mapHeight=h>638?147:110;
      Area box{w-side-p,h-p-mapHeight-34,side,mapHeight+34};
      ui.panel(box,cream,1,10);
      small.at=xz(cam.eye);small.area={box.x+4,box.y+4,box.w-8,mapHeight-4};
      hits.push_back({small.area,MapZoomClick});
      mapDraw(small,false);
      button({box.x+10,box.y+10,29,29},L"+",ZoomIn,1,-1,18);
      button({box.x+42,box.y+10,29,29},L"−",ZoomOut,1,-1,18);
      Area strip={box.x,box.bottom()-33,box.w,33};
      hits.push_back({strip,Map});
      ui.text(L"Открыть карту",strip.inset(8),13,over(strip)?teal:ink,1);
      ui.text(L"↗",strip.inset(8),15,ink,1,2);
      if(!bus.riding()&&facing>=0&&box.y>p+160){
        auto& c=guide.cards[facing];
        bool u=readable(c.url),v=readable(c.panorama),sub=readable(c.usage)||readable(c.age);
        float height=39+(sub?19:0)+(u||v?31:0);
        Area card{box.x,box.y-8-height,box.w,height};
        ui.panel(card,cream,.96f,10);
        ui.text(c.title,{card.x+10,card.y+5,side-19,25},14,ink,2);
        if(sub)ui.text(readable(c.usage)?c.usage:c.age,{card.x+10,card.y+29,side-19,19},12,muted);
        if(u||v){
          float width=(side-14)/(u&&v?2:1);
          if(u)button({card.x+6,card.bottom()-32,width,26},L"Источник ↗",BuildingSource,4,facing,12);
          if(v)button({card.right()-width-6,card.bottom()-32,width,26},L"Панорама ↗",BuildingPano,4,facing,12);
        }
      }
    }
    float bottom=h-p;
    float bw=wide?40:34,bar=4*bw+23;
    Area keysBox{p,bottom-bw-10,bar,bw+10};
    ui.panel(keysBox,ink,.95f,10);
    int index=0;
    for(auto a:{YawLeft,TiltUp,TiltDown,YawRight}){
      const wchar_t* arrows[]={L"←",L"↑",L"↓",L"→"};
      button({p+5+index*(bw+4),keysBox.y+5,bw,bw},arrows[index],a,3,-1,19);index++;
    }
    const float roomLeft=w-(room?2*p:3*p+(wide?225:184))-bar-14;
    float mid=p+bar+7;
    Area guideBox{mid,keysBox.y,min(roomLeft,wide?551.f:479.f),keysBox.h};
    ui.panel(guideBox,ink,.89f,10);
    wstring hints=L"WASD  "+wstring(flying?L"лететь   ·   Пробел / C  выше и ниже":L"идти   ·   Shift  быстрее   ·   Стрелки  обзор");
    if(flying&&guideBox.w>421&&!locked)hints+=L"   ·   Shift  быстрее";
    if(locked&&guideBox.w<455)hints=flying?L"WASD  полёт    ·    Пробел / C  высота":L"WASD  идти    ·    Shift  быстрее";
    if(bus.riding())hints=guideBox.w>408?L"1–6   место    ·    B   выбрать выход    ·    Shift   быстрее":L"1–6  место    ·    Shift  быстрее";
    ui.text(hints,{mid+13,guideBox.y,guideBox.w-24,guideBox.h},13,cream,1);
    if(locked)ui.text(L"Esc  курсор",{mid+13,guideBox.y,guideBox.w-26,guideBox.h},12,gold,1,2);
    if(!room&&busHUD(p,keysBox.y-8,bar+roomLeft+7))return;
    float height=flying?clearance():0;
    float labelW=clamp(41+street.size()*8.f+(flying?89.f:0),161.f,min(451.f,bar+roomLeft));
    Area place{p,keysBox.y-44,labelW,36};ui.panel(place,ink,.91f,9);
    ui.spot(place.x+16,place.cy(),4,gold);
    ui.text(street,{place.x+28,place.y,labelW-(flying?118:38),36},14,cream,1);
    if(flying)ui.text(L"↑ "+num(height)+L" м",{place.right()-88,place.y,74,36},13,gold,1,2);
    Point at=xz(cam.eye);
    if(!room&&inEast(at)){
      button({p,place.y-43,192,35},opt.phase&historicEast?L"1960–70-е":L"Прежний вид",SwapEast,1,-1,14,L"T");
    }else if(!room&&!flying&&(at-Point{910,3330}).sq()<315*315){
      choices({p,place.y-43,278,35},{{L"1980-е",ParkOld,1},{L"1990-е",Park90,2},{L"Сегодня",ParkNew,4}},opt.phase);
    }else if(!room&&!flying&&(at-Point{176,2846}).sq()<110*110){
      choices({p,place.y-43,311,35},{{L"Семья",ShopOld,8},{L"Лента",ShopLenta,16},{L"Пятёрочка",ShopNew,32}},opt.phase);
    }else if(!room&&(at-Point{-2328,-6860}).sq()<1150*1150){
      button({p,place.y-43,165,35},opt.phase&64?L"Такман · зима":L"Такман · лето",Season,1,-1,14,L"T");
    }
  }
  struct Choice{const wchar_t* label;Action action;u32 value;};
  void choices(Area r,std::initializer_list<Choice> values,u32 mask){
    int k=0;float width=(r.w+4)/values.size()-4;
    for(auto item:values){
      button({r.x+k*(width+4),r.y,width,r.h},item.label,item.action,mask&item.value?2:4,-1,13);k++;
    }
  }
  float measureText(const wstring& text,int px){
    if(text.empty())return 0;
    Ptr<IDWriteTextLayout> layout;DWRITE_TEXT_METRICS measured{};
    check(ui.fonts->CreateTextLayout(text.data(),(UINT)text.size(),ui.style(px),4096,64,layout.out()),"Text layout");
    layout->GetMetrics(&measured);return measured.widthIncludingTrailingWhitespace;
  }
  void searchPage(){
    float w=ui.w,h=ui.h;
    float pad=w>1150?25:12;
    Area pageBox={pad,pad,w-2*pad,h-2*pad};
    ui.panel(pageBox,cream,1,13);
    float side=forest.mode>=0?clamp(w*.305f,316.f,348.f):clamp(w*.345f,316.f,420.f);
    Area list={pageBox.right()-side+13,pageBox.y+10,side-28,pageBox.h-20};
    Area m=large.area={pageBox.x+6,pageBox.y+6,pageBox.w-side-6,pageBox.h-12};
    mapDraw(large,true);
    float x=m.right()-50,y=m.y+11;
    button({x,y,39,37},L"+",MapIn,1,-1,20);button({x,y+40,39,37},L"−",MapOut,1,-1,20);
    button({x-93,m.bottom()-49,132,36},L"Моё положение",MapCenter,0,-1,13);
    if(forest.mode>=0){forestPanel(m,list);return;}
    const bool around=normalise(typed)==L"окрестности городков";
    button({x-37,y+83,76,35},westTitle,WestList,westQuery()&&!around?2:1,-1,13);
    button({x-37,y+123,76,35},L"Городки",GorodkiList,around?2:1,-1,13);
    // Leave 128 px for the longest scale bar plus a gap at the lower left.
    const bool stacked=m.w<(oldAvailable?930:744);
    const float credits=m.bottom()-(stacked?116:73);
    if(districtAvailable&&m.w>317){
      const float top=m.bottom()-(stacked?92:49);
      const float left=stacked?x-133:x-272;
      button({left,top,172,36},districtTitle,DistrictWalk,typed==districtTitle?2:1,-1,13);
      if(yunostiAvailable){
        const float width=min(141.f,left-m.x-15);
        button({left-width-7,top,width,36},yunostiTitle,YunostiWalk,typed==yunostiTitle?2:1,-1,13);
      }
    }
    const float forestLeft=m.w<418?m.x+11:stacked?m.right()-282:x-559;
    button({forestLeft,m.w<418?y+40:m.bottom()-49,132,36},forestTitle,ForestList,typed==forestTitle?2:1,-1,13);
    if(oldAvailable){
      // Keep the scale clear and keep all walks accessible at laptop widths.
      const bool narrow=m.w<521;
      const float bx=narrow?m.x+11:(stacked?m.right()-514:forestLeft-183);
      const float by=narrow?y+(m.w<418?82:41):m.bottom()-(stacked?92:49);
      button({bx,by,176,36},oldTitle,OldWalk,typed==oldTitle?2:1,-1,13);
    }
    const auto key=normalise(typed);
    const bool five=key==L"пять поселков"||key==L"металлургов"||key==L"поселок металлургов"||
      key.starts_with(L"чунжино")||key.starts_with(L"шибаново")||key.starts_with(L"совхозный")||
      key.starts_with(L"камгэс")||key.starts_with(L"кам гэс")||key.starts_with(L"камгес");
    const bool valley=valleyQuery()||key.starts_with(L"антабар")||key.starts_with(L"станция антабар")||
      key.starts_with(L"саламат")||key.starts_with(L"саломат")||key.starts_with(L"ермаковк")||
      key.starts_with(L"заозер")||key==L"усьва"||key==L"вильва";
    const bool forest=typed==forestTitle||(!typed.empty()&&!results.empty()&&
      guide.places[results[selected]].search.find(L"леса и скалы")!=wstring::npos);
    const bool riverChoice=key.find(L"станционн")!=wstring::npos||key.find(L"архипов")!=wstring::npos||
      key.find(L"бараки")!=wstring::npos||key.find(L"седова")!=wstring::npos||
      key.find(L"коммунистич")!=wstring::npos||key.find(L"кладбищ")!=wstring::npos||
      key.find(L"чехов")!=wstring::npos||key.find(L"библиотек")!=wstring::npos||
      key.find(L"братская могила")!=wstring::npos||key==L"сок чусовой"||key==L"лион"||
      key.find(L"аллея молодежи")!=wstring::npos||key.find(L"мурал")!=wstring::npos;
    const bool western=!typed.empty()&&!results.empty()&&guide.places[results[selected]].surveyView.starts_with(L"west_");
    if(western&&m.w>290&&!westAlbum.empty()){
      button({m.x+11,y,191,36},L"Поездка на запад ↗",WestAlbum,1,-1,13);
    }else if(!western&&!typed.empty()&&!results.empty()&&m.w>290&&!cityAlbum.empty()&&
       !guide.places[results[selected]].surveyView.empty()){
      button({m.x+11,y,198,36},L"Виды до и после ↗",CityAlbum,1,-1,13);
    }else if(riverChoice&&!results.empty()&&m.w>290&&!riverAlbum.empty()){
      button({m.x+11,y,198,36},L"Виды до и после ↗",RiverAlbum,1,-1,13);
    }else if(!typed.empty()&&!results.empty()&&m.w>290&&!streetAlbum.empty()&&
       guide.places[results[selected]].search.find(L"улицы старого города")!=wstring::npos){
      button({m.x+11,y,231,36},L"Старый город до и после ↗",StreetAlbum,1,-1,13);
    }else if(!typed.empty()&&!results.empty()&&m.w>290&&
        (guide.places[results[selected]].search.find(L"леса подробно")!=wstring::npos||
         guide.places[results[selected]].search.find(L"дворы старого города")!=wstring::npos)){
      button({m.x+11,y,226,36},L"Виды и источники ↗",SurveyAlbum,1,-1,13);
    }else if(forest&&!forestAlbum.empty()&&m.w>290){
      button({m.x+11,y,221,36},L"Леса и скалы до и после ↗",ForestAlbum,1,-1,13);
    }else if(valley&&!valleyAlbum.empty()&&m.w>346){
      button({m.x+11,y,231,36},L"Долина Усьвы до и после ↗",ValleyAlbum,1,-1,13);
    }else if(five&&!fiveAlbum.empty()&&m.w>346){
      button({m.x+11,y,232,36},L"Пять посёлков до и после ↗",FiveAlbum,1,-1,13);
    }else if(!yunostiAlbum.empty() && m.w>346 && typed==yunostiTitle){
      button({m.x+11,y,210,36},L"Юности до и после ↗",YunostiAlbum,1,-1,13);
    }else{
      ui.rect({m.x+11,y,237,34},cream,.96f,8);
      ui.center(L"Щёлкните для перехода в город",{m.x+11,y,237,34},13,ink);
    }
    button({list.right()-122,list.y,79,34},L"Лес",Inspect,3,-1,14,L"L");
    ui.text(L"Карта Чусового",{list.x+4,list.y,list.w-128,37},list.w<313?18:22,ink,3);
    button({list.right()-42,list.y,42,34},L"×",Close,4,-1,22);
    Area query{list.x,list.y+46,list.w,42};
    hits.push_back({query,Search});
    ui.rect(query,white,1,8);ui.frame(query,teal,1,8,1.45f);
    ui.circle(query.x+17,query.cy()-1.5f,6,teal,1.7f);
    ui.line(query.x+21,query.cy()+3,query.x+26,query.cy()+8,teal,1.8f);
    float left=query.x+35,usable=query.w-71;
    if(typed.empty()){
      ui.text(L"Адрес или название",{left+2,query.y,usable,query.h},15,muted);
    }else{
      button({query.right()-33,query.y+7,27,28},L"×",Clear,4,-1,16);
    }
    float dx=measureText(typed.substr(0,cursor),15),offset=max(0.f,dx-usable+4);
    ui.clip({left-1,query.y,usable+2,query.h});
    if(selectAllText)ui.rect({left,query.y+8,measureText(typed,15),26},0xc8ddcf);
    ui.text(typed,{left-offset,query.y,4096,query.h},15,ink);
    if(!selectAllText&&fmod(seconds(),1.12)<.75)ui.line(left+dx-offset,query.y+10,left+dx-offset,query.bottom()-10,teal,1.5f);
    ui.pop();
    float rowHeight=h>655?57:48;
    float extra=educationAvailable?39.f:0.f;
    if(educationAvailable){
      const bool album=!educationAlbum.empty();
      const float top=query.bottom()+6,slot=(query.w-(album?12.f:6.f))/(album?3.f:2.f);
      button({list.x,top,slot,32},schoolsTitle,SchoolList,typed==schoolsTitle?2:4,-1,13);
      button({list.x+slot+6,top,slot,32},preschoolTitle,PreschoolList,typed==preschoolTitle?2:4,-1,13);
      if(album)button({list.right()-slot,top,slot,32},L"До и после ↗",EducationAlbum,1,-1,12);
    }
    if(peakAvailable){
      const bool past=mapEra()==historicEast;
      const bool album=!(past?peakAlbum:settlementAlbum).empty();
      const float top=query.bottom()+6+extra;
      const float width=query.w-(album?min(86.f,query.w*.29f)+6:0);
      const float slot=(width-6)*.46f;
      button({list.x,top,slot,32},peakTitle,PeakList,typed==peakTitle?2:4,-1,13);
      button({list.x+slot+6,top,width-slot-6,32},L"Прежний вид",SettlementList,typed==settlementTitle?2:4,-1,12);
      if(album)button({list.x+width+6,top,query.w-width-6,32},L"Альбом ↗",past?PeakAlbum:SettlementAlbum,1,-1,12);
      extra+=39;
    }else if(settlementAvailable){
      const bool album=!settlementAlbum.empty();
      const float top=query.bottom()+6+extra,slot=album?query.w*.39f:query.w;
      button({list.x,top,slot,32},L"Посёлки",SettlementList,typed==settlementTitle?2:4,-1,13);
      if(album)button({list.x+slot+6,top,query.w-slot-6,32},L"Альбом посёлков ↗",SettlementAlbum,1,-1,13);
      extra+=39;
    }
    float first=list.y+121+extra;
    rows=max(1,int((list.bottom()-first-30)/rowHeight));
    scroll=clamp(scroll,0,max(0,int(results.size())-rows));
    if(!results.empty())selected=clamp(selected,scroll,min(int(results.size()-1),scroll+rows-1));
    ui.text(typed.empty()?L"Места и адреса":L"Найдено   "+num(float(results.size())),
      {list.x+5,query.bottom()+extra+3,list.w-10,26},13,muted,1);
    if(!results.empty())ui.text(num(selected+1)+L" из "+num(float(results.size())),
      {list.x+5,query.bottom()+extra+3,list.w-10,26},12,muted,0,2);
    for(int k=0;k<rows&&k+scroll<int(results.size());k++){
      int idx=k+scroll,j=results[idx];
      const auto& item=guide.places[j];
      Area r={list.x,first+k*rowHeight,list.w-3,rowHeight-2};bool focus=idx==selected;
      hits.push_back({r,Choose,j});
      if(focus||over(r))ui.rect(r,focus?teal:0xe5eade,1,8);
      ui.text(item.title,{r.x+11,r.y+2,r.w-34,r.h*.54f},15,focus?white:ink,1);
      ui.text(item.note,{r.x+11,r.y+r.h*.49f,r.w-35,r.h*.44f},12,focus?0xcde4d8:muted);
      if(focus||over(r))ui.text(L"→",{r.right()-24,r.y,21,r.h},15,focus?gold:teal,1);
    }
    if(results.empty()){
      ui.text(L"Такого адреса нет в списке",{list.x+6,first,list.w-12,30},16,ink,1);
      ui.text(L"Введите улицу или выберите точку на карте",{list.x+6,first+30,list.w-12,25},13,muted);
    }
    ui.text(L"↑ ↓  выбор      Enter  перейти      Esc  закрыть",{list.x+4,list.bottom()-27,list.w,25},12,muted,1);
    ui.rect({m.x+8,credits,min(326.f,m.w-16),19},cream,.88f,4);
    ui.text(L"© OpenStreetMap contributors · Copernicus DEM · ESA WorldCover",{m.x+13,credits,min(320.f,m.w-19),19},m.w<342?9:10,ink);
  }
  void settings(bool graphics){
    const float w=ui.w,h=ui.h;
    const float width=min(696.f,w-28),height=min(graphics?497.f:536.f,h-22);
    Area box{(w-width)/2,(h-height)/2,width,height};
    ui.panel(box,cream,1,15);
    float x=box.x+24,y=box.y+15,flow=(height-126)/(graphics?7:9),span=box.w-48;
    ui.text(graphics?L"Вид города":L"Как гулять по Чусовому",{x,y,span-100,38},28,ink,3);
    button({box.right()-64,y,40,36},L"×",Close,4,-1,22);
    if(graphics){
      ui.text(gpu.gpuName,{x,y+38,span,21},13,muted,1);
      y+=69;float split=x+174;
      auto group=[&](const wchar_t* title,std::initializer_list<Choice> items,u32 mask){
        ui.text(title,{x,y,164,flow-7},15,ink,1);
        choices({split,y,span-174,flow-7},items,mask);y+=flow;
      };
      group(L"Дальность",{{L"6 км",Distance6,1},{L"12 км",Distance12,2},{L"20 км",Distance20,4}},opt.range<7000?1:opt.range<13000?2:4);
      group(L"Детализация",{{L"Низкая",DetailLow,1},{L"Обычная",DetailNormal,2},{L"Высокая",DetailFull,4}},opt.details<.9f?1:opt.details>1.1f?4:2);
      group(L"Изображение",{{L"Тени",Shadows,1},{L"Сглаживание 4×",AntiAlias,2},{L"Кадры/с",Perf,4}},opt.shadows|(gpu.samples>1?2:0)|(perf?4:0));
      ui.line(x,y+flow*.22f,x+span,y+flow*.22f,muted,1,.24f);
      y+=flow*.48f;
      group(L"Парк «Ермак»",{{L"1980-е",ParkOld,1},{L"1990-е",Park90,2},{L"Сегодня",ParkNew,4}},opt.phase);
      group(L"50 лет ВЛКСМ, 2В/1",{{L"Семья",ShopOld,8},{L"Лента",ShopLenta,16},{L"Пятёрочка",ShopNew,32}},opt.phase);
      group(L"Такман",{{L"Зима",Season,64},{L"Лето",Season,128}},opt.phase);
      // Both season choices have the same accelerator. Selecting the current one does nothing.
      hits[hits.size()-((opt.phase&64)?2:1)].what=Nothing;
      ui.text(L"Настройки действуют до закрытия программы.",{x,box.bottom()-56,span-160,38},13,muted);
      button({box.right()-171,box.bottom()-58,147,39},L"Готово",Close,3);
    }else{
      y+=57;
      auto row=[&](const wchar_t* key,const wchar_t* info){
        ui.rect({x,y,189,flow-7},0xe6ece1,1,6);
        ui.center(key,{x,y,189,flow-7},14,teal,1);
        ui.text(info,{x+205,y,span-205,flow-7},14,ink);
        y+=flow;
      };
      row(L"W A S D  ·  Shift",L"Идти или лететь. Зажмите Shift для ускорения.");
      row(L"←  ↑  ↓  →  ·  Мышь",L"Поворот камеры. Потяните сцену или щёлкните по ней.");
      row(L"Колесо  ·  R",L"Приблизить или отдалить. R выравнивает взгляд.");
      row(L"F  ·  Пробел  ·  C",L"Взлететь или сесть. В полёте подниматься и снижаться.");
      if(peakAvailable)row(L"M  ·  T  ·  Home",L"Карта и поиск. T меняет эпоху в посёлках. Home — панорама.");
      else row(L"M  ·  Ctrl + F  ·  Home",L"Карта с поиском. Home возвращает к панораме.");
      row(L"B  ·  E",L"Маршруты. E — ждать, сесть или выйти на остановке.");
      row(L"V  ·  1–6  ·  Shift",L"В салоне сменить место, ускорить поездку. B — где выйти.");
      row(L"F2  ·  F3  ·  F11",L"Графика, счётчик кадров и полный экран.");
      row(L"H  ·  Esc",L"Скрыть панели. Esc возвращает курсор и закрывает меню.");
      float low=box.bottom()-48;
      button({x,low,126,34},L"Фотоархив ↗",Photo,4,-1,13);
      button({x+132,low,135,34},L"HTML-версия ↗",Gallery,4,-1,13);
      bool album=!districtAlbum.empty()&&span>=632;
      if(album)button({x+273,low,125,34},L"Новый город ↗",DistrictAlbum,4,-1,13);
      float credit=album?405.f:277.f;
      ui.text(L"© OpenStreetMap contributors  ·  Copernicus DEM",{x+credit,low,span-credit,34},album?10:12,muted,0,2);
    }
  }
  void render(float sceneTime=-1){
    double now=seconds();
    if(settingsDirty)resize(gpu.w,gpu.h);
    if(now>=nextHUD){updateHUD();nextHUD=now+.19;}
    Camera view=cam;
    view.eye.x+=photoOffset.x;view.eye.z+=photoOffset.z;
    gpu.draw(city,view,opt,guide.surface(xz(cam.eye),cam.eye.y-eyeHeight),sceneTime<0?float(now):sceneTime,&guide.terrain);
    ui.begin();hits.clear();
    if(page==Page::Scene)scene();
    else{
      ui.rect({0,0,ui.w,ui.h},0x10281f,.58f);
      if(page==Page::Map)searchPage();
      else if(page==Page::Buses)busPage();
      else settings(page==Page::Graphics);
    }
    if(until>now){
      float y=page==Page::Scene?ui.h*.72f:ui.h-57;
      Area r{ui.w/2-182,y,364,36};ui.panel(r,ink,.96f,9);ui.center(notice,r,14,cream);
    }
    ui.end();
    shownFrames++;
    if(now-stamp>.52){
      liveFPS=float(shownFrames/(now-stamp));stamp=now;shownFrames=0;
    }
  }
  void present(UINT interval=1){
    HRESULT hr=gpu.swap->Present(interval,0);
    if(hr==DXGI_ERROR_DEVICE_REMOVED)hr=gpu.dev->GetDeviceRemovedReason();
    check(hr,"Presentation");
  }
  void progress(const wchar_t* stage,float fraction){
    ui.splash(stage,fraction);
    present(0);
    MSG msg;
    while(PeekMessageW(&msg,nullptr,0,0,PM_REMOVE)){TranslateMessage(&msg);DispatchMessageW(&msg);}
    if(exiting)exit(0);
  }
  void init(HWND hwnd,int w,int h,int adapter=-1,bool software=false){
    window=hwnd;
    gpu.device(hwnd,w,h,adapter,software);
    ui.init(gpu);
    progress(L"Готовим панораму",.04f);
    gpu.init();
    if(gpu.warp){opt.range=6000;opt.shadows=0;opt.details=.62f;}
    progress(L"Загружаем рельеф и реки",.12f);
    gpu.loadChunks(city,"land.bin");gpu.loadChunks(city,"hills.bin");
    gpu.loadTrees(city);
    progress(L"Открываем карту и адресный указатель",.24f);
    guide.init();ui.loadMap();
    surveyBook=path+L"\\Чусовой — лесной атлас и прогулки.html";
    peakAvailable=std::any_of(guide.places.begin(),guide.places.end(),[](const Spot& p){return (p.mask&historicEast)!=0;});
    peakAlbum=path+L"\\Чусовой — посёлки в годы расцвета.html";
    if(GetFileAttributesW(peakAlbum.c_str())==INVALID_FILE_ATTRIBUTES)peakAlbum.clear();
    fiveAlbum=path+L"\\Чусовой — пять посёлков.html";
    if(GetFileAttributesW(fiveAlbum.c_str())==INVALID_FILE_ATTRIBUTES)fiveAlbum.clear();
    valleyAlbum=path+L"\\Чусовой — долина Усьвы.html";
    if(GetFileAttributesW(valleyAlbum.c_str())==INVALID_FILE_ATTRIBUTES)valleyAlbum.clear();
    forestAlbum=path+L"\\Чусовой — леса и скалы.html";
    if(GetFileAttributesW(forestAlbum.c_str())==INVALID_FILE_ATTRIBUTES)forestAlbum.clear();
    settlementAvailable=std::any_of(guide.places.begin(),guide.places.end(),[](const Spot& p){return p.search.find(L"поселки чусового")!=wstring::npos;});
    settlementAlbum=path+L"\\Чусовой — Скальный, Половинка, Всесвятская и Центральный.html";
    if(GetFileAttributesW(settlementAlbum.c_str())==INVALID_FILE_ATTRIBUTES)settlementAlbum.clear();
    educationAvailable=std::any_of(guide.places.begin(),guide.places.end(),[](const Spot& p){return p.search.find(L"школы чусового")!=wstring::npos;});
    educationAlbum=path+L"\\Чусовой — школы и детские сады.html";
    if(GetFileAttributesW(educationAlbum.c_str())==INVALID_FILE_ATTRIBUTES)educationAlbum.clear();
    streetAlbum=path+L"\\Чусовой — Механическая и дворы.html";
    if(GetFileAttributesW(streetAlbum.c_str())==INVALID_FILE_ATTRIBUTES)streetAlbum.clear();
    riverAlbum=path+L"\\Чусовой — Станционная и Архиповка.html";
    if(GetFileAttributesW(riverAlbum.c_str())==INVALID_FILE_ATTRIBUTES)riverAlbum.clear();
    cityAlbum=path+L"\\Чусовой — восемь прогулок.html";
    if(GetFileAttributesW(cityAlbum.c_str())==INVALID_FILE_ATTRIBUTES)cityAlbum.clear();
    westAlbum=path+L"\\Чусовой — на запад.html";
    if(GetFileAttributesW(westAlbum.c_str())==INVALID_FILE_ATTRIBUTES)westAlbum.clear();
    oldAvailable=std::any_of(guide.places.begin(),guide.places.end(),[](const Spot& s){return s.search.find(L"улицы старого города")!=wstring::npos;});
    districtAvailable=std::any_of(guide.places.begin(),guide.places.end(),[](const Spot& s){return s.title==districtTitle;});
    districtAlbum=path+L"\\Новый город — улицы, дворы и дома.html";
    if(GetFileAttributesW(districtAlbum.c_str())==INVALID_FILE_ATTRIBUTES)districtAlbum.clear();
    yunostiAvailable=std::any_of(guide.places.begin(),guide.places.end(),[](const Spot& s){return s.title==yunostiTitle;});
    yunostiAlbum=path+L"\\Юности — от моста до Лысьвенской.html";
    if(GetFileAttributesW(yunostiAlbum.c_str())==INVALID_FILE_ATTRIBUTES)yunostiAlbum.clear();
    progress(L"Загружаем фасады и вывески",.41f);
    gpu.loadTextures(city);gpu.loadTextures(city,"addtex.raw");
    progress(L"Собираем дома, улицы и мосты",.59f);
    gpu.loadChunks(city,"town.bin");
    progress(L"Подключаем завод и линии электропередачи",.9f);
    gpu.loadChunks(city,"extras.bin");
    report("City loaded, %zu MiB, %u samples",city.bytes>>20,gpu.samples);
    small.scale=.41f;
    ready=true;gotoSpot(0);
    RECT r;GetClientRect(hwnd,&r);resize(r.right,r.bottom);
    stamp=seconds();render();
    report("First render %d x %d, %u calls, %u triangles",gpu.w,gpu.h,gpu.calls,gpu.triangles);
  }
};

