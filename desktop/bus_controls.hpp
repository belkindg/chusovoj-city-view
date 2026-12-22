// Part of Viewer. B opens the line list, E boards or requests the next
// stop. Picking a stop on board arms the exit for that exact call.
Transit& bus=gpu.bus;
LiAZAudio engine;
struct BusMenu {
  int line=1,first=0,top=0,rows=10,count=0,leftTop=0,leftRows=10;
  bool back=false,focus=false;
  float split=0;
} menu;
int followBus=-1;
float followYaw=0,followPitch=0;
int nearbyBusStop()const{
  if(opt.room||flying||landing||bus.riding())return -1;
  int i=bus.nearest(xz(cam.eye));
  if(i<0||fabsf(cam.eye.y-guide.surface(bus.stops[i].platform)-1.7f)>2.15f)return -1;
  return i;
}
void leaveTransit(){
  bus.reset();followBus=-1;
}
void standAt(int id,bool wait){
  const auto& stop=bus.stops[id];
  const Point p=stop.platform;
  followBus=-1;until=0;setPage(Page::Scene);
  opt.room=0;current=-1;flying=autoClimb=landing=false;photoOffset={};
  eyeHeight=1.7f;foot=guide.surface(p);
  cam={{p.x,foot+eyeHeight,p.z},atan2f(stop.tangent.x,-stop.tangent.z)+(wait?-2.78f:-.31f),-.04f,64};
  hidden=false;updateHUD();
}
void aimCoach(float dt,bool snap=false){
  if(followBus<0)return;
  const auto& b=bus.fleet[followBus];
  if(bus.riding()||!bus.wanted||fabsf(cam.heading-followYaw)+fabsf(cam.pitch-followPitch)>.001f||
     (xz(cam.eye)-bus.stops[bus.platform(bus.wanted)].platform).sq()>.09f||(!snap&&b.open())){
    followBus=-1;return;
  }
  float dx=sinf(b.yaw),dz=-cosf(b.yaw);
  Point p=xz(b.center)+Point{1.43f*dx-1.2f*dz,1.43f*dz+1.2f*dx}-xz(cam.eye);
  float diff=remainderf(atan2f(p.x,-p.z)-cam.heading,2*pi);
  cam.heading+=diff*(snap?1:1-expf(-6*dt));followYaw=cam.heading;
}
void selectCall(int step){
  if(bus.riding()){
    bus.request=bus.request==step?-1:step;
    setPage(Page::Scene);return;
  }
  Transit::Call e{menu.line,step};
  standAt(bus.platform(e),true);followBus=bus.waitFor(e);
  followYaw=cam.heading;followPitch=cam.pitch;aimCoach(0,true);
}
void takeSeat(int seat){
  if(!bus.riding())return;
  bus.seat=seat%6;bus.view(cam,true);cam.fov=73;
}
void busAction(){
  bool was=bus.riding();
  int exit=bus.action(nearbyBusStop());
  if(exit>=0)standAt(exit,false);
  else if(!was&&bus.riding()){
    followBus=-1;photoOffset={};current=-1;flying=landing=autoClimb=false;
    takeSeat(0);clear();updateHUD();
  }
}
bool advanceBuses(float dt){
  int exit=bus.tick(dt*(keys[VK_SHIFT]&&bus.riding()?3:1));
  if(exit>=0)standAt(exit,false);
  aimCoach(dt);
  if(bus.riding())bus.view(cam);
  if(bus.wanted&&(xz(cam.eye)-bus.stops[bus.platform(bus.wanted)].platform).sq()>144)bus.wanted={};
  if(!testing&&!opt.room)engine.play(bus,cam.eye);
  return bus.riding()||exit>=0;
}
void openBusMenu(){
  if(page==Page::Buses){setPage(Page::Scene);return;}
  Transit::Call e=bus.riding()?bus.fleet[bus.rider].at:bus.upcoming(nearbyBusStop()).at;
  if(e){menu.line=e.line;menu.back=e.step>=bus.lines[e.line].turn;}
  menu.focus=true;menu.top=0;until=0;setPage(Page::Buses);
}
void scrollBus(bool left,int delta){
  if(left)menu.leftTop=clamp(menu.leftTop+delta,0,max(0,int(bus.lines.size())-menu.leftRows));
  else menu.top=clamp(menu.top+delta,0,max(0,menu.count-menu.rows));
}
void busPlan(const MapView& map){
  Transit::Call e=bus.riding()?bus.fleet[bus.rider].at:bus.wanted;
  if(map.scale<.115f&&!e)return;
  Area box=map.area;
  if(e)for(const auto& stage:bus.lines[e.line].stages){
    const auto& path=bus.links[stage.link].path;
    auto at=[&](int i){return map.to({path[i].x*.01f,path[i].z*.01f});};
    Point p=at(0);
    int end=(int)path.size()-1;
    for(int k=1;k<end+3;k+=3){
      Point q=at(min(k,end));
      if(max(p.x,q.x)>=box.x&&min(p.x,q.x)<box.right()&&max(p.z,q.z)>=box.y&&min(p.z,q.z)<box.bottom())
        ui.line(p.x,p.z,q.x,q.z,0xb36a21,3);
      p=q;
    }
  }
  for(const auto& s:bus.stops){
    if(e){
      if(std::none_of(s.events.begin(),s.events.end(),[&](auto a){return a.line==e.line;}))continue;
    }else if(map.scale<.28f||(s.id==120&&bus.winter<0))continue;
    Point p=map.to(s.platform);if(!box.has(p.x,p.z))continue;
    ui.spot(p.x,p.z,e?4.3f:3.3f,e?0xa55b2f:0x51779c);ui.spot(p.x,p.z,e?2.9f:1.9f,cream);
  }
  for(int i=0;i<(int)bus.fleet.size();++i){
    const auto& b=bus.fleet[i];if(!b.visible||i==bus.rider)continue;
    Point p=map.to(xz(b.center));if(!box.has(p.x,p.z))continue;
    float x=sinf(b.yaw),z=-cosf(b.yaw);
    auto end=[&](float d,float r){return D2D1_POINT_2F{p.x+x*d-z*r,p.z+z*d+x*r};};
    auto rect=[&](float w,float a,float b,u32 color){ui.poly({end(a,w),end(a,-w),end(b,-w),end(b,w)},color);};
    rect(3.3f,-5.5f,5.5f,0x513814);rect(2.3f,-4.6f,4.6f,0xf5ad36);rect(2,2.4f,4.6f,cream);
  }
}

bool busHUD(float x,float bottom,float available){
  bool on=bus.riding();int stop=nearbyBusStop();auto a=bus.upcoming(stop);
  if(!on&&!a.at)return false;
  const auto& b=bus.fleet[on?bus.rider:a.id];
  const auto e=on?b.at:a.at;
  const auto& l=bus.lines[e.line];
  float width=min(available,657.f);
  Area box{x,bottom-112,width,112};
  ui.panel(box,cream,.98f,11);
  Area badge{x+10,box.y+10,51,48};
  ui.rect(badge,gold,1,8);ui.center(num(l.number),badge,23,ink,2);
  wstring headline,info,action;
  bool ready=b.at==e&&b.open();
  if(on){
    headline=(b.still?L"Остановка · ":L"Далее · ")+bus.stops[b.still?b.stop:b.next].name;
    info=bus.request<0?L"До «"+bus.destination(e)+L"»":L"Выход · "+bus.stops[bus.platform({e.line,bus.request})].name;
    info+=L"   ·   "+(b.still?L"отправление через "+num(ceilf(b.left))+L" с":num(b.speed*3.6f)+L" км/ч");
    if(width>560)info+=L"   ·   "+bus.views[bus.seat].name;
    action=ready?L"Выйти":bus.request<0?L"На следующей":L"Отменить выход";
  }else{
    headline=bus.stops[stop].name;
    info=L"До «"+bus.destination(e)+L"»   ·   ";
    if(ready)info+=L"двери открыты";
    else if(a.eta<.1)info+=L"открываются двери";
    else if(a.eta>=60)info+=num(floorf((float)a.eta/60))+L" мин "+num(float(int(a.eta)%60))+L" с";
    else info+=num(ceilf((float)a.eta))+L" с";
    action=ready?L"Сесть в ЛиАЗ":a.eta<=6.25?L"Подходит…":L"Подождать";
  }
  ui.text(headline,{x+74,box.y+7,width-84,26},17,ink,2);
  ui.text(info,{x+74,box.y+32,width-80,25},width<550?12:13,muted,1);
  const float row=box.y+66,w=clamp((width-26)*.36f,167.f,202.f);
  button({x+10,row,w,36},action,BusAct,ready?3:2,-1,14,L"E");
  float col=x+17+w;
  if(on){
    float v=clamp(width-314,97.f,155.f);
    button({col,row,v,36},width>550?L"Сменить место":L"Место",BusSeat,4,-1,13,L"V");col+=v+7;
  }else{
    float v=min(width-col+x-134,174.f);
    button({col,row,v,36},L"Маршруты",BusList,4,-1,13,L"B");col+=v+7;
  }
  button({col,row,box.right()-col-10,36},engine.enabled?L"Без звука":L"Со звуком",BusMute,4,-1,13);
  return true;
}
void busPage(){
  const bool on=bus.riding();
  auto& m=menu;const auto& l=bus.lines[m.line];
  float width=min(1032.f,ui.w-34),height=min(795.f,ui.h-24);
  Area box{(ui.w-width)/2,(ui.h-height)/2,width,height};
  ui.panel(box,cream,1,16);
  float x=box.x+21,y=box.y+13,right=box.right()-21;
  float w=min(391.f,width*.414f);
  m.split=x+w+12;
  const float q=m.split+13,span=right-q;
  ui.text(L"Автобусы Чусового",{x,y,w,36},26,ink,3);
  ui.text(L"ЛиАЗ-677   ·   Игровое расписание",{x,y+35,w,23},13,muted,1);
  ui.text(on?L"Где выйти?":L"Откуда поедем?",{q,y+2,span-49,29},21,ink,2);
  ui.text(on?L"Автоматический выход после открытия дверей.":L"Выберите остановку. Когда откроются двери, нажмите E.",
          {q,y+33,span-31,24},13,muted);
  button({right-35,y+1,35,34},L"×",Close,4,-1,21);
  y+=70;
  const float bottom=box.bottom()-46;
  ui.line(m.split,y,m.split,bottom,ink,1,.16f);
  const float dh=clamp((bottom-y)/14,42.f,51.f);
  m.leftRows=min((int)bus.lines.size(),int((bottom-y+.1f)/dh));
  if(m.focus)m.leftTop=m.line-m.leftRows/2;
  scrollBus(true,0);
  for(int i=0;i<m.leftRows;++i){
    int index=i+m.leftTop;
    const auto& row=bus.lines[index];bool selected=index==m.line;
    Area r{x,y+i*dh,w,dh-3};
    u32 bg=selected?teal:over(r)&&!on?0xd7e4d4:0xeff0e6;
    ui.rect(r,bg,1,7);
    Area badge{r.x+6,r.y+4,38,r.h-8};
    ui.rect(badge,selected?gold:cream,1,6);ui.center(num(row.number),badge,16,ink,2);
    ui.text(row.a+L" — "+row.b,{x+54,r.cy()-18,w-60,19},w<365?12:13,selected?cream:ink,1);
    ui.text(row.via,{x+54,r.cy()+1,w-60,17},12,selected?0xcbe3cf:muted);
    if(!on)hits.push_back({r,BusLine,index});
  }
  const auto& rider=bus.fleet[on?bus.rider:0];
  if(on){
    ui.text(L"В салоне  ·  № "+num(l.number),{q,y,span,23},14,teal,2);
    ui.text(l.a+L" — "+l.b,{q,y+22,span,23},15,ink,1);
  }else{
    ui.text(l.number==22?L"Зимний рейс № 22 · по схеме 2025 года":L"Направление · № "+num(l.number),
            {q,y-6,span,22},13,muted,1);
    for(int i=0;i<2;i++){
      float bw=(span-6)/2;
      button({q+i*(bw+6),y+21,bw,32},L"До «"+(i?l.a:l.b)+L"»",BusBack,m.back==bool(i)?3:4,i,13);
    }
  }
  y+=on?52:63;
  m.first=on?(rider.at.step+1)%l.size():m.back?l.turn:0;
  m.count=on?l.size():m.back?l.size()-l.turn:l.turn;
  float step=clamp((bottom-y)/m.count,32.f,43.f);
  m.rows=min(m.count,int((bottom-y+.1f)/step));
  int nearby=nearbyBusStop();
  auto active=[&](int k){return on?k==bus.request:bus.platform({m.line,k})==nearby;};
  if(m.focus){
    for(int i=0;i<m.count;++i)if(active((m.first+i)%l.size()))m.top=i-m.rows/2;
    m.focus=false;
  }
  scrollBus(false,0);
  for(int i=0;i<m.rows;i++){
    int k=(m.first+m.top+i)%l.size();
    int t=l.stages[k].start-l.stages[m.first].start;if(t<0)t+=l.duration;
    Area r{q,y+i*step,span,step-2};
    bool picked=active(k);
    ui.rect(r,picked?gold:over(r)?0xd9e7d7:i%2?0xf5f4e9:0xebefe3,1,6);
    if(i>0)ui.line(q+17,r.y-step/2,q+17,r.cy(),0x92af97,2);
    ui.spot(q+17,r.cy(),4.8f,teal);ui.spot(q+17,r.cy(),2.35f,cream);
    ui.text(bus.stops[bus.platform({m.line,k})].name,{q+34,r.y,span-140,r.h},14,ink,1);
    wstring hint=on?(picked?L"Отмена":L"Выход"):picked?L"Здесь":t?L"+"+num(t/60.f)+L" мин":L"К посадке";
    ui.text(hint,{right-105,r.y,92,r.h},13,teal,1,2);
    hits.push_back({r,BusStop,k});
  }
  auto nav=[&](float a,float width,int first,int n,int total,Action action,const wstring& tip){
    float y=box.bottom()-38;
    if(n>=total){ui.text(tip,{a,y,width,28},12,muted);return;}
    if(first>0)button({a,y,47,28},L"↑",action,4,-1,17);
    if(first+n<total)button({a+width-47,y,47,28},L"↓",action,4,1,17);
    ui.center(num(first+1)+L"–"+num(first+n)+L" из "+num(total)+L"    ·    Колесо мыши",{a+48,y,width-96,28},12,muted);
  };
  nav(x,w,m.leftTop,m.leftRows,(int)bus.lines.size(),BusLinesPage,L"По городу ходят 13 маршрутов. № 22 — по выбору.");
  nav(q,span,m.top,m.rows,m.count,BusStopsPage,on?L"Ещё раз нажмите на остановку, чтобы отменить выход.":L"Время до остановок указано от начала рейса.");
}

