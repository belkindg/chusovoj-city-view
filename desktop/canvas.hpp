#pragma once
#include "navigation.hpp"

struct Area {
  float x=0,y=0,w=0,h=0;
  float right()const{return x+w;}
  float bottom()const{return y+h;}
  float cx()const{return x+.5f*w;}
  float cy()const{return y+.5f*h;}
  bool has(float a,float b)const{return a>=x&&a<right()&&b>=y&&b<bottom();}
  Area inset(float d)const{return {x+d,y+d,w-2*d,h-2*d};}
  D2D1_RECT_F box()const{return {x,y,x+w,y+h};}
};
constexpr u32 cream=0xfbf8ee,ink=0x19382f,teal=0x1f594b,gold=0xf4bf72,muted=0x62776c,white=0xffffff;
struct Canvas {
  Ptr<ID2D1Factory1> factory;
  Ptr<ID2D1Device> device;
  Ptr<ID2D1DeviceContext> dc;
  Ptr<IDWriteFactory> fonts;
  Ptr<ID2D1Bitmap1> dest;
  Ptr<ID2D1SolidColorBrush> brush;
  Ptr<ID2D1Bitmap> plan,peak,west;
  Ptr<IDWriteTextFormat> styles[4][54];
  float w=0,h=0,scale=1;
  void init(GPU& gpu){
    D2D1_FACTORY_OPTIONS opts{};
    check(D2D1CreateFactory(D2D1_FACTORY_TYPE_SINGLE_THREADED,__uuidof(ID2D1Factory1),&opts,(void**)factory.out()),"Direct2D");
    Ptr<IDXGIDevice> dx;
    check(gpu.dev->QueryInterface(__uuidof(IDXGIDevice),(void**)dx.out()),"DXGI device");
    check(factory->CreateDevice(dx,device.out()),"2D device");
    check(device->CreateDeviceContext(D2D1_DEVICE_CONTEXT_OPTIONS_NONE,dc.out()),"2D context");
    check(DWriteCreateFactory(DWRITE_FACTORY_TYPE_SHARED,__uuidof(IDWriteFactory),(IUnknown**)fonts.out()),"DirectWrite");
    check(dc->CreateSolidColorBrush({1,1,1,1},brush.out()),"UI brush");
    dc->SetTextAntialiasMode(D2D1_TEXT_ANTIALIAS_MODE_GRAYSCALE);
    bind(gpu);
  }
  void bind(GPU& gpu){
    Ptr<IDXGISurface> s;check(gpu.back->QueryInterface(__uuidof(IDXGISurface),(void**)s.out()),"UI surface");
    D2D1_BITMAP_PROPERTIES1 props{};
    props.pixelFormat={DXGI_FORMAT_B8G8R8A8_UNORM,D2D1_ALPHA_MODE_IGNORE};
    props.bitmapOptions=(D2D1_BITMAP_OPTIONS)(D2D1_BITMAP_OPTIONS_TARGET|D2D1_BITMAP_OPTIONS_CANNOT_DRAW);
    props.dpiX=props.dpiY=96;
    check(dc->CreateBitmapFromDxgiSurface(s,&props,dest.out()),"UI target");
    dc->SetTarget(dest);
    scale=clamp(min(gpu.w/885.f,gpu.h/474.f),.70f,1.f);
    if(gpu.w>=1550&&gpu.h>=855)scale=clamp(min(gpu.w/1540.f,gpu.h/935.f),1.f,1.65f);
    dc->SetDpi(96.f*scale,96.f*scale);
    w=gpu.w/scale;h=gpu.h/scale;
  }
  void releaseSurface(){dc->SetTarget(nullptr);dest.clear();}
  void loadMap(){
    loadMapImage(L"plan.raw",plan);
    if(GetFileAttributesW(L"west.raw")!=INVALID_FILE_ATTRIBUTES)loadMapImage(L"west.raw",west);
    if(GetFileAttributesW(L"peak.raw")!=INVALID_FILE_ATTRIBUTES)loadMapImage(L"peak.raw",peak);
  }
  void loadMapImage(const wchar_t* file,Ptr<ID2D1Bitmap>& target){
    Ptr<IWICImagingFactory> f;
    check(CoCreateInstance(CLSID_WICImagingFactory,nullptr,CLSCTX_INPROC_SERVER,__uuidof(IWICImagingFactory),(void**)f.out()),"WIC");
    Ptr<IWICBitmapDecoder> decoder;
    check(f->CreateDecoderFromFilename(file,nullptr,GENERIC_READ,WICDecodeMetadataCacheOnLoad,decoder.out()),"Map image");
    Ptr<IWICBitmapFrameDecode> src;check(decoder->GetFrame(0,src.out()),"Map frame");
    Ptr<IWICFormatConverter> fmt;check(f->CreateFormatConverter(fmt.out()),"WIC converter");
    check(fmt->Initialize(src,GUID_WICPixelFormat32bppPBGRA,WICBitmapDitherTypeNone,nullptr,0,WICBitmapPaletteTypeCustom),"Map colors");
    D2D1_BITMAP_PROPERTIES props{{DXGI_FORMAT_B8G8R8A8_UNORM,D2D1_ALPHA_MODE_PREMULTIPLIED},96,96};
    check(((ID2D1RenderTarget*)dc.get())->CreateBitmapFromWicBitmap(fmt,&props,target.out()),"Map bitmap");
  }
  void begin(){dc->BeginDraw();}
  void end(){check(dc->EndDraw(),"Interface");}
  ID2D1Brush* color(u32 rgb,float a=1.f){
    brush->SetColor({float(rgb>>16&255)/255,float(rgb>>8&255)/255,float(rgb&255)/255,a});return brush;
  }
  void rect(Area r,u32 c,float a=1,float radius=0){
    if(r.w<=0||r.h<=0)return;
    D2D1_ROUNDED_RECT b{r.box(),radius,radius};
    if(radius>0)dc->FillRoundedRectangle(b,color(c,a));
    else dc->FillRectangle(r.box(),color(c,a));
  }
  void frame(Area r,u32 c,float alpha=1,float radius=0,float width=1){
    dc->DrawRoundedRectangle(D2D1_ROUNDED_RECT{r.box(),radius,radius},color(c,alpha),width);
  }
  void panel(Area r,u32 c=ink,float opacity=.92f,float radius=12){
    rect({r.x,r.y+3,r.w,r.h},0x091813,.135f*opacity,radius);
    rect(r,c,opacity,radius);frame(r.inset(.5f),white,.18f,radius-.5f);
  }
  void line(float x,float y,float X,float Y,u32 c,float sw=1,float alpha=1){
    dc->DrawLine({x,y},{X,Y},color(c,alpha),sw);
  }
  void spot(float x,float y,float r,u32 c,float alpha=1){
    dc->FillEllipse(D2D1_ELLIPSE{{x,y},r,r},color(c,alpha));
  }
  void circle(float x,float y,float r,u32 c,float sw=1,float alpha=1){
    dc->DrawEllipse(D2D1_ELLIPSE{{x,y},r,r},color(c,alpha),sw);
  }
  void poly(const vector<D2D1_POINT_2F>& pts,u32 c,float a=1){
    if(pts.size()<3)return;
    Ptr<ID2D1PathGeometry> g;factory->CreatePathGeometry(g.out());Ptr<ID2D1GeometrySink> s;
    g->Open(s.out());s->BeginFigure(pts[0],D2D1_FIGURE_BEGIN_FILLED);
    s->AddLines(pts.data()+1,(UINT)pts.size()-1);s->EndFigure(D2D1_FIGURE_END_CLOSED);s->Close();
    dc->FillGeometry(g,color(c,a));
  }
  void clip(Area r){dc->PushAxisAlignedClip(r.box(),D2D1_ANTIALIAS_MODE_ALIASED);}
  void pop(){dc->PopAxisAlignedClip();}
  IDWriteTextFormat* style(int px,int weight=0){
    px=clamp(px,8,53);auto& obj=styles[weight][px];
    if(!obj){
      check(fonts->CreateTextFormat(weight==3?L"Georgia":L"Segoe UI",nullptr,
        weight==1?DWRITE_FONT_WEIGHT_SEMI_BOLD:weight==2?DWRITE_FONT_WEIGHT_BOLD:DWRITE_FONT_WEIGHT_NORMAL,
        DWRITE_FONT_STYLE_NORMAL,DWRITE_FONT_STRETCH_NORMAL,(float)px,L"ru-RU",obj.out()),"Font");
      obj->SetParagraphAlignment(DWRITE_PARAGRAPH_ALIGNMENT_CENTER);
      obj->SetWordWrapping(DWRITE_WORD_WRAPPING_NO_WRAP);
      Ptr<IDWriteInlineObject> ellipsis;
      if(SUCCEEDED(fonts->CreateEllipsisTrimmingSign(obj,ellipsis.out()))){
        DWRITE_TRIMMING trim{DWRITE_TRIMMING_GRANULARITY_CHARACTER,0,0};
        obj->SetTrimming(&trim,ellipsis);
      }
    }
    return obj;
  }
  void text(const wstring& s,Area r,int px,u32 col=ink,int weight=0,int align=0,float a=1){
    if(s.empty()||r.w<=1||r.h<=1)return;
    auto f=style(px,weight);
    f->SetTextAlignment(align==1?DWRITE_TEXT_ALIGNMENT_CENTER:align==2?DWRITE_TEXT_ALIGNMENT_TRAILING:DWRITE_TEXT_ALIGNMENT_LEADING);
    auto box=r.box();
    dc->DrawText(s.c_str(),(UINT)s.size(),f,box,color(col,a),D2D1_DRAW_TEXT_OPTIONS_CLIP,DWRITE_MEASURING_MODE_NATURAL);
  }
  void center(const wstring& s,Area r,int px,u32 c,int weight=1){text(s,r,px,c,weight,1);}
  void wave(float x,float y,float width,u32 c,float thickness){
    auto at=[&](float t){return y+width*.056f*sinf((t+.085f)*pi*2);};
    for(int i=0;i<14;i++)line(x+i*width/14,at(i/14.f),x+(i+1)*width/14,at((i+1)/14.f),c,thickness);
  }
  void brand(Area r){
    rect(r,teal,1,11);float a=r.w;
    for(int i=0;i<3;i++)wave(r.x+a*(.19f+.052f*i),r.y+a*(.35f+.155f*i),a*(.62f-.065f*i),i==1?gold:cream,1.8f);
  }
  void splash(const wstring& stage,float fraction){
    begin();rect({0,0,w,h},0x193b34);
    auto landscape=[&](float base,float d,float n,float height,u32 rgb){
      vector<D2D1_POINT_2F> pts={{0,h}};
      for(int i=0;i<=120;i++){
        float t=i/120.f;
        float y=base+height*(sinf(t*n+d)+.54f*sinf(t*19+d*2)+.16f*sinf(t*47+d*4)+.04f*sinf(t*129));
        pts.push_back({w*t,h*y});
      }
      pts.push_back({w,h});poly(pts,rgb);
    };
    landscape(.76f,1,6,.063f,0x254b40);landscape(.84f,4,8,.078f,0x16372f);
    landscape(.90f,3,9,.04f,0x102f29);
    float x=w*.5f,y=h*.47f;
    brand({x-23,y-108,46,46});
    center(L"Чусовой",{x-200,y-49,400,73},51,cream,3);
    center(stage,{x-305,y+30,610,28},15,0xd5e1d6,0);
    rect({x-152,y+79,304,4},white,.18f,2);
    rect({x-152,y+79,max(4.f,fraction*304),4},gold,1,2);
    center(L"ПЕРМСКИЙ КРАЙ",{x-130,h-49,260,30},11,0xaac2b7);
    end();
  }
};

