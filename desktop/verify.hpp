#pragma once
// Hidden-window acceptance path. Exercise the same window procedure and renderer as a walk.
static void verify(Viewer& v){
  auto shot=[&](const char* name){
    v.render();v.gpu.capture(name);v.present(0);
    report("%s (%.1f,%.2f,%.1f) yaw %.2f pitch %.2f, %u triangles",name,
           v.cam.eye.x,v.cam.eye.y,v.cam.eye.z,v.cam.heading/deg,v.cam.pitch/deg,v.gpu.triangles);
  };
  auto key=[&](int k,float duration=0.f){
    SendMessageW(v.window,WM_KEYDOWN,k,0);
    for(int i=0;i<int(duration*60);i++)v.advance(1/60.f);
    SendMessageW(v.window,WM_KEYUP,k,0);
  };
  auto click=[&](Action what,float duration=0.f){
    v.render();
    auto h=std::find_if(v.hits.begin(),v.hits.end(),[&](auto& x){return x.what==what;});
    ensure(h!=v.hits.end(),"UI button not found");
    LPARAM l=MAKELPARAM((int)(h->box.cx()*v.ui.scale),(int)(h->box.cy()*v.ui.scale));
    SendMessageW(v.window,WM_MOUSEMOVE,0,l);SendMessageW(v.window,WM_LBUTTONDOWN,MK_LBUTTON,l);
    for(int i=0;i<int(duration*60);i++)v.advance(1/60.f);
    SendMessageW(v.window,WM_LBUTTONUP,0,l);
  };
  auto query=[&](const wchar_t* q){
    key('M');SendMessageW(v.window,WM_CHAR,L'm',0);
    for(;*q;q++)SendMessageW(v.window,WM_CHAR,*q,0);
    ensure(v.page==Page::Map&&!v.results.empty(),"No search results");
  };
  shot("native-valley.bmp");
  click(Square);require(v.current==1&&!v.flying,"Square landing");shot("native-square.bmp");
  V start=v.cam.eye;
  key('W',.66f);
  report("Walk %.2f metres",sqrtf((v.cam.eye-start).sq()));
  require((v.cam.eye-start).sq()>1,"Walking is blocked");
  float angle=v.cam.heading;
  key(VK_RIGHT,.25f);require(fabsf(std::remainder(v.cam.heading-angle,2*pi))>.21f,"Arrow keys");
  float up=v.cam.pitch;
  click(TiltUp,.2f);require(v.cam.pitch>up+.14f,"HUD arrow buttons");
  key('F');key(VK_SPACE,.85f);require(v.flying&&v.clearance()>8,"Flight");
  key('F');v.advance(.8f);require(!v.flying&&!v.landing&&v.clearance()<2.4f,"Landing");
  report("Arrow keys, HUD, flight and landing OK");
  POINT screen{422,258};ClientToScreen(v.window,&screen);
  float before=v.cam.heading;
  SendMessageW(v.window,WM_LBUTTONDOWN,MK_LBUTTON,MAKELPARAM(422,258));
  SendMessageW(v.window,WM_MOUSEMOVE,MK_LBUTTON,MAKELPARAM(482,258));
  SendMessageW(v.window,WM_LBUTTONUP,0,MAKELPARAM(482,258));
  require(v.cam.heading>before+.1f,"Camera drag");
  click(Map);shot("native-map.bmp");
  float previousScale=v.large.scale;
  SendMessageW(v.window,WM_MOUSEWHEEL,MAKEWPARAM(0,120),MAKELPARAM(screen.x,screen.y));
  require(v.large.scale>previousScale,"Map zoom");
  SendMessageW(v.window,WM_LBUTTONDOWN,MK_LBUTTON,MAKELPARAM(422,258));
  SendMessageW(v.window,WM_LBUTTONUP,0,MAKELPARAM(422,258));
  require(v.page==Page::Scene&&v.current<0,"Map teleport");
  if(v.districtAvailable && v.large.area.w>346){
    click(Map);click(DistrictWalk);
    require(!v.results.empty()&&v.guide.places[v.results.front()].title==Viewer::districtTitle,"New Town search");
    shot("native-district-map.bmp");
    key(VK_RETURN);require(!v.flying&&v.current>=0&&v.cam.eye.z>2000,"New Town walk");
    shot("native-district.bmp");
  }
  if(v.oldAvailable && v.large.area.w>346){
    click(Map);click(OldWalk);
    require(!v.results.empty()&&v.guide.places[v.results.front()].title==L"Перекрёсток у ДКЖ","Old Town search");
    shot("native-old-map.bmp");
    key(VK_RETURN);require(!v.flying&&v.current>=0&&v.cam.eye.z<0,"Old Town walk");
    shot("native-old-dk.bmp");
  }
  query(L"Лямино Заводская 3");shot("native-search.bmp");
  key(VK_RETURN);
  require(v.current>=0&&v.guide.places[v.current].search.find(L"заводская 3")!=wstring::npos,"Address navigation");
  shot("native-lyamino.bmp");
  query(L"ПКиО");key(VK_RETURN);shot("native-park.bmp");
  require(v.gpu.animating,"Historical park is static");
  v.render(6);v.gpu.capture("wheel-6.bmp");
  v.render(23);v.gpu.capture("wheel-23.bmp");
  click(Park90);require((v.opt.phase&7)==2,"Park phase");
  click(ParkNew);shot("native-today.bmp");
  require(!v.gpu.animating,"Historical motion in modern park");
  query(L"Такман");key(VK_RETURN);shot("native-takman.bmp");
  key(VK_F2);shot("native-options.bmp");
  click(Distance6);click(Shadows);click(AntiAlias);
  v.render();
  require(v.gpu.samples==1&&v.opt.range==6000&&!v.opt.shadows,"Settings change");
  click(Distance20);click(Shadows);click(AntiAlias);key(VK_ESCAPE);
  key(VK_F1);shot("native-help.bmp");key(VK_ESCAPE);
  key(VK_HOME);v.resize(1920,1080);shot("native-hd.bmp");
  query(L"Горизонт Урала");key(VK_RETURN);
  require(v.clearance()>900,"Aerial height");
  key('H');
  v.render(6);v.gpu.capture("horizon-20.bmp");
  u32 wide=v.gpu.triangles;
  v.invoke({{},Distance6});v.render(6);v.gpu.capture("horizon-6.bmp");
  require(wide>v.gpu.triangles,"No horizon extension");
  report("Horizon triangles, 20 km %u, 6 km %u",wide,v.gpu.triangles);
  v.resize(1008,492);
  report("PASS navigation, street, seasons, map and resize");
}

static void benchmark(Viewer& v){
  // Identical to browser-check.py: same client area, six warm-up frames, then
  // 120 mouse turns of four physical pixels. Drain the GPU before stopping the clock.
  D3D11_QUERY_DESC desc={D3D11_QUERY_EVENT,0};Ptr<ID3D11Query> q;
  check(v.gpu.dev->CreateQuery(&desc,q.out()),"Timing fence");
  auto drain=[&](){
    auto* ctx=v.gpu.ctx.get();ctx->End(q);ctx->Flush();HRESULT hr;
    while((hr=ctx->GetData(q,nullptr,0,0))==S_FALSE)SwitchToThread();
    check(hr,"GPU timing");
  };
  v.present(1);drain();report("First frame finished");
  for(int pass=0;pass<2;pass++){
    v.gotoSpot(pass==0?1:0);
    auto draw=[&](){v.turn(4*.00245f,0);v.render();v.present(1);};
    for(int j=0;j<6;j++)draw();
    drain();
    double start=seconds(),prev=start;
    vector<double> frames;
    for(int j=0;j<120;j++){
      draw();
      double current=seconds();frames.push_back((current-prev)*1000);prev=current;
    }
    drain();
    double elapsed=seconds()-start;
    std::sort(frames.begin(),frames.end());
    report("%s, %d x %d, 120 frames in %.4f s, %.1f fps, median %.2f ms, p95 %.2f ms, end yaw %.2f",
       pass?"valley":"square",v.gpu.w,v.gpu.h,elapsed,120/elapsed,frames[60],frames[113],v.cam.heading/deg);
    v.render();v.gpu.capture(pass?"native-valley-turn.bmp":"native-square-turn.bmp");
  }
}
