// Part of Viewer. The analytical map and the ordinary map share one camera.
ForestSurvey& forest=gpu.forest;
wstring surveyBook;
bool usingSearch=false;
void forestToggle(){
  if(forest.mode>=0){forest.close();return;}
  forest.load();forest.standIndex();
  forest.mode=0;forest.at=large.at;forest.pinned=false;
}
void forestAim(Point pt,bool lockPoint=false){
  if(forest.mode<0||(forest.pinned&&!lockPoint)||!large.area.has(pt.x,pt.z)||hit(pt).what!=Nothing)return;
  Point p=large.from(pt);
  if(forest.index(p)<0)return;
  forest.at=p;forest.pinned=lockPoint;
  if(lockPoint&&forest.selected&&forest.selected!=forest.standId())forest.selected=0;
}
void forestVisit(){
  auto p=forest.at;
  if(!guide.insideAir(p))return;
  float d=p.z+86<guide.terrain.maxZ?86.f:-86.f;
  Point eye={p.x,p.z+d};
  opt.room=0;photoOffset={};current=-1;eyeHeight=1.7f;
  leaveTransit();setPage(Page::Scene);flying=true;autoClimb=landing=false;
  cam={{eye.x,guide.surface(eye)+108,eye.z},d>0?0.f:pi,-47*deg,53};
  until=0;updateHUD();
}
static wstring forestNumber(double value,int digits=5){
  wchar_t s[48];swprintf(s,48,L"%.*f",digits,value);return s;
}
wstring forestLatitude()const{return forestNumber(58.29225-forest.at.z/111387.);}
wstring forestLongitude()const{return forestNumber(57.808+forest.at.x/58666.);}
void inspectStand(int delta){
  int k=forest.standId(),n=(int)forest.stands.size();if(!n)return;
  if(!delta&&forest.selected){forest.selected=0;return;}
  if(delta)k=k?(k-1+delta+n)%n+1:delta>0?1:n;
  if(!k)k=1;
  const auto& s=forest.stands[k-1];
  float step=forest.step;
  if(delta||!forest.standId())forest.at=forest.start+Point{float(s.x),float(s.z)}*step;
  forest.selected=k;forest.pinned=true;
  float top=large.area.w>725?99.f:144.f;
  // Reserve the space for the description, credits and comparison hint, even
  // when the user switches between a photo and a layer after fitting the stand.
  float bottom=large.area.w<780?208.f:163.f;
  float h=max(88.f,large.area.h-top-bottom);
  large.scale=clamp(min((large.area.w-52)/(s.width*step),h/(s.height*step)),.008f,2.8f);
  large.at=forest.start+Point{s.left+(s.width-1)*.5f,s.top+(s.height-1)*.5f}*step;
  large.at.z+=(bottom-top)*.5f/large.scale;
}
void standOutline(const MapView& m){
  if(!forest.selected)return;
  const auto& unit=forest.stands[forest.selected-1];
  Ptr<ID2D1PathGeometry> path;
  check(ui.factory->CreatePathGeometry(path.out()),"Stand outline");
  Ptr<ID2D1GeometrySink> sink;
  check(path->Open(sink.out()),"Stand path");
  auto project=[&](ForestSurvey::Stand::XY pt){
    auto q=m.to(forest.start+Point{float(pt.x),float(pt.z)}*forest.step);
    return D2D1_POINT_2F{q.x,q.z};
  };
  for(const auto& ring:unit.rings)if(ring.size()>2){
    sink->BeginFigure(project(ring.front()),D2D1_FIGURE_BEGIN_HOLLOW);
    for(size_t k=1;k<ring.size();++k)sink->AddLine(project(ring[k]));
    sink->EndFigure(D2D1_FIGURE_END_CLOSED);
  }
  check(sink->Close(),"Forest boundary");
  ui.dc->DrawGeometry(path,ui.color(ink,.77f),3.3f);
  ui.dc->DrawGeometry(path,ui.color(0xffd466,1),1.65f);
}
void forestLayer(const MapView& m){
  auto target=(ID2D1RenderTarget*)ui.dc.get();
  if(forest.photo<0||forest.compare)forest.layer(target);
  if(forest.photo>=0)forest.satellite(target);
  auto p=m.to(forest.start-Point{.5f*forest.step,.5f*forest.step});
  D2D1_RECT_F rect={p.x,p.z,p.x+m.scale*forest.nx*forest.step,p.z+m.scale*forest.nz*forest.step};
  if(forest.photo<0||forest.compare)
    target->DrawBitmap(forest.image,&rect,.90f,m.scale*forest.step<4?D2D1_BITMAP_INTERPOLATION_MODE_LINEAR:D2D1_BITMAP_INTERPOLATION_MODE_NEAREST_NEIGHBOR,nullptr);
  if(forest.photo>=0){
    if(forest.compare)ui.clip({m.area.x,m.area.y,m.area.w*forest.split,m.area.h});
    float join=p.x+m.scale*forest.westColumns*forest.step;
    D2D1_RECT_F west={p.x,p.z,join,rect.bottom};
    D2D1_RECT_F city={join,p.z,rect.right,p.z+m.scale*forest.cityRows*forest.step};
    target->DrawBitmap(forest.westScene,&west,1,D2D1_BITMAP_INTERPOLATION_MODE_LINEAR,nullptr);
    target->DrawBitmap(forest.scene,&city,1,D2D1_BITMAP_INTERPOLATION_MODE_LINEAR,nullptr);
    if(forest.compare){
      ui.pop();
      float x=m.area.x+m.area.w*forest.split;
      ui.line(x,m.area.y,x,m.area.bottom(),ink,4,.66f);
      ui.line(x,m.area.y,x,m.area.bottom(),cream,2);
      Area grip{x-17,m.area.cy()-16,34,32};ui.panel(grip,cream,.96f,9);ui.center(L"↔",grip,18,teal);
    }
  }
}
void forestCursor(const MapView& m){
  standOutline(m);
  auto p=m.to(forest.at);
  if(!m.area.has(p.x,p.z))return;
  if(m.scale>=.095f){
    ui.circle(p.x,p.z,m.scale*100,ink,2,.55f);
    ui.circle(p.x,p.z,m.scale*100,white,1,.9f);
  }
  ui.circle(p.x,p.z,6,ink,3);ui.circle(p.x,p.z,5,white,2);
  if(forest.pinned)ui.spot(p.x,p.z,4,gold);
}
void forestPanel(Area m,Area list){
  const int mode=forest.mode;
  button({m.x+11,m.y+11,126,37},L"К местам",Inspect,1,-1,14,L"L");
  button({m.x+11,m.y+54,126,34},L"Вся карта",InspectAll,1,-1,13);
  // Dated imagery uses the same bounds and point as the analytical layers.
  const bool wide=m.w>725;
  float left=wide?m.x+145:m.x+11,top=wide?m.y+11:m.y+96;
  float dx=clamp((m.right()-left-(wide?183:114))/4,77.f,97.f);
  for(int i=0;i<4;++i)button({left+i*dx,top,dx-4,35},forest.dates[i],SurveyDate,
    i==forest.photo?2:1,i,dx<88?12:13);
  button({left+4*dx,top,103,35},L"Сравнить ↔",SurveySplit,forest.compare?2:0,-1,13);
  int id=forest.standId();
  float nav=m.x+145;
  button({nav,m.y+54,32,34},L"‹",SurveyStand,1,-1,21);
  auto label=forest.selected?L"Убрать контур № "+num(id):id?L"Массив "+num(id)+L" · "+num(forest.stands[id-1].hectares)+L" га":L"Массивы · "+num((float)forest.stands.size());
  button({nav+36,m.y+54,175,34},label,SurveyStand,forest.selected?2:1,0,13);
  button({nav+215,m.y+54,32,34},L"›",SurveyStand,1,1,21);
  if(forest.selected){
    auto& unit=forest.stands[forest.selected-1];
    float w=min(451.f,m.w-20);
    Ptr<IDWriteTextLayout> layout;
    check(ui.fonts->CreateTextLayout(unit.note.c_str(),(UINT)unit.note.size(),ui.style(13),w-24,120,layout.out()),"Stand description");
    layout->SetTextAlignment(DWRITE_TEXT_ALIGNMENT_LEADING);
    layout->SetParagraphAlignment(DWRITE_PARAGRAPH_ALIGNMENT_NEAR);
    layout->SetWordWrapping(DWRITE_WORD_WRAPPING_WRAP);
    DWRITE_TEXT_METRICS metrics{};layout->GetMetrics(&metrics);
    float h=39+metrics.height;
    float gap=m.w<w+329?(forest.compare?98.f:75.f):55.f;
    Area card{m.right()-w-10,m.bottom()-h-gap,w,h};
    ui.panel(card,cream,.97f,10);
    auto head=L"№ "+num(forest.selected)+L"   ·   "+num(unit.hectares)+L" га   ·   кроны "+num(unit.closure)+L" %   ·   медиана высоты "+num(unit.median)+L" м";
    ui.text(head,{card.x+12,card.y+4,w-24,24},13,teal,1);
    ui.dc->DrawTextLayout({card.x+12,card.y+29},layout,ui.color(ink,1));
  }
  auto credit=forest.photo<0?L"© OSM · Sentinel-2 · Meta/WRI · UMD · JRC":
    forest.photo==2?L"Sentinel-2 · снег, красный канал · 10 м":L"Sentinel-2 · видимые каналы · 10 м";
  ui.rect({m.x+8,m.bottom()-68,min(300.f,m.w-16),19},cream,.9f,4);
  ui.text(credit,{m.x+13,m.bottom()-68,m.w-20,19},11,ink);
  if(forest.compare){
    ui.rect({m.x+8,m.bottom()-91,285,21},cream,.94f,4);
    ui.text(L"Слева снимок. Тяните разделитель ↔",{m.x+13,m.bottom()-91,276,21},12,teal,1);
  }
  float x=list.x+3,span=list.w-6,y=list.y;
  ui.text(L"Леса Чусового",{x,y,span-40,35},24,ink,3);
  button({list.right()-35,y,34,34},L"×",Close,4,-1,20);
  y+=39;
  bool shortPage=list.h<620;
  float tab=shortPage?29:34,space=shortPage?3:5;
  for(int i=0;i<4;i++)button({x+i%2*(span+6)*.5f,y+(tab+space)*(i/2),(span-6)*.5f,tab},
    forest.titles[i],InspectMode,i==mode&&(forest.photo<0||forest.compare)?3:4,i,13);
  y+=2*(tab+space)+3;
  if(forest.pinned)button({x,y,span,tab},L"Выбрано · снять отметку",InspectUnlock,4,-1,13);
  else ui.text(L"Щёлкните, чтобы закрепить точку",{x,y,span,tab},13,teal,1);
  y+=tab+4;
  auto a=forest.sample(forest.at);
  int c=a.r&31,yr=a.b&31,h=2*(a.g>>4);
  auto facts=forest.disk();
  auto row=[&](const wstring& text,int px=14,u32 col=ink,int bold=0){
    float height=shortPage?float(px+3):float(px+8);
    ui.text(text,{x,y,span,height},px,col,bold);y+=height;
  };
  auto hectares=[](int n){
    auto s=L"≈ "+forestNumber(n*pi/877.,2);std::replace(s.begin(),s.end(),L'.',L',');return s+L" га";
  };
  row(forest.names[c],forest.names[c].size()>25?16:19,ink,1);
  if(forest.wood(c))row(forest.mixtures[a.r>>5&3],14,muted);
  if(c&&!forest.fixed(c)){
    auto s=L"Кроны ≈ "+num((a.g&15)*10)+L" %";
    if(h||forest.wood(c))s+=L"     ·     "+wstring(h==30?L"≥ 30 м":h?L"≈ "+num(h)+L" м":L"ниже 1 м");
    row(s);
  }
  if(yr)row(L"Потеря полога в "+num(2000+yr)+L" г.",14,0x984838,1);
  else if(a.b&64)row(L"Возможное изменение в 2026 г.",14,0x793f72,1);
  if((a.r&128)&&c!=24&&c!=26)row(L"Вероятны посадки");
  if(a.b&32)row(L"Полосы разной высоты");
  y+=shortPage?4:12;
  const float pad=shortPage?3:6;
  auto n=1+(facts.area>=90?1+(facts.planted>0)+(facts.lost>0):1);
  ui.rect({x,y,span,2*pad+n*(shortPage?16.f:21.f)},0xebeada,1,8);
  y+=pad;x+=10;span-=20;
  row(L"В радиусе 100 м",13,ink,1);
  if(facts.area>=90){
    row(L"Кроны над "+num(10.f*facts.closure/facts.area)+L" % суши",13);
    if(facts.lost)row(L"Потеря с 2001 г. · "+hectares(facts.lost),13);
    if(facts.planted)row(L"Вероятные посадки · "+hectares(facts.planted),13);
  }else row(L"Мало данных о суше",13);
  x-=10;span+=20;y+=pad+3;
  row(forestLatitude()+L"° N     "+forestLongitude()+L"° E",12,muted);
  y+=3;
  button({x,y,span-157,tab},L"Осмотреть в 3D",InspectFly,3,-1,13);
  button({x+span-151,y,73,tab},L"Яндекс ↗",InspectSite,4,0,13);
  button({x+span-73,y,73,tab},L"Google ↗",InspectSite,4,1,13);
  y+=tab+7;
  const wchar_t* note[][2]={
    {L"Тип леса оценён по зимним и летним снимкам.",L"*Причина потери крон неизвестна."},
    {L"Оценка по доле крон выше 3 м",L"в окрестности около 33 м."},
    {L"Примерная высота полога в метрах.",L"Высота отдельных деревьев различается."},
    {L"Годы потери полога. Посадки и изменения",L"в 2026 г. предположительны."}
  };
  if(forest.photo>=0&&!forest.compare){
    if(y+47<list.bottom()){
      row(L"Sentinel-2 · "+forest.dates[forest.photo],13,ink,1);
      if(y+56<list.bottom()){
        row(L"Сведения об участке относятся к модели.",12,muted);
        row(L"«Сравнить» покажет снимок рядом со слоем.",12,muted);
      }
    }
    if(y+26<list.bottom())button({x,list.bottom()-26,span,26},L"Снимки и методика ↗",SurveyAlbum,4,-1,12);
    return;
  }
  int i=0;
  auto& tags=forest.legends[mode];
  float spacing=clamp((list.bottom()-y-69)/((tags.size()+1)/2),15.f,24.f);
  for(auto& [rgb,text]:tags){
    float u=x+(i%2)*span*.5f,v=y+spacing*(i/2);
    ui.rect({u,v+(spacing-12)*.5f,12,12},rgb,1,3);
    ui.frame({u,v+(spacing-12)*.5f,12,12},ink,.18f,3);
    ui.text(text,{u+18,v,span*.5f-18,spacing},13,ink);i++;
  }
  y+=spacing*((i+1)/2)+4;
  if(list.bottom()-y>=64){row(note[mode][0],12,muted);row(note[mode][1],12,muted);}
  if(list.bottom()-y>=26)button({x,list.bottom()-26,span,26},L"Снимки и методика ↗",SurveyAlbum,4,-1,12);
}

