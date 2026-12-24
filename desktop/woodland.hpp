#pragma once
#include "embedded.hpp"
// CPU observations stay in RGB order. Only the active palette becomes a D2D
// bitmap. Its half-cell margin is identical to the web map's pixel footprint.
struct ForestSurvey {
  vector<wstring> names,mixtures,titles;
  vector<u32> inks[4];
  vector<std::pair<u32,wstring>> legends[4];
  struct Sample {u8 r,g,b;};
  static_assert(sizeof(Sample)==3);
  vector<Sample> pixels;
  vector<TwigPoint> shapes[7];
  struct Row {Point center,axis;};vector<Row> rows;
  Point normal(Point p)const{
    float best=1.e12f;Point v{1,0};
    for(const auto& r:rows){
      float d=(p-r.center).sq();if(d<best){v=r.axis;best=d;}
    }
    return v;
  }
  int nx=0,nz=0,mode=-1,cached=-1;
  int westColumns=0,cityColumns=0,cityRows=0;
  Point cityStart()const{return start+Point{westColumns*step,0};}
  Point start{},at{};
  float step=6;
  bool pinned=false;
  Ptr<ID2D1Bitmap> image,scene,westScene;
  struct Stand {
    u32 left,top,width,height,x,z;
    float hectares;u32 closure,median;
    wstring note;
    struct XY {u16 x,z;};
    vector<vector<XY>> rings;
  };
  vector<Stand> stands;
  vector<u8> which;
  int selected=0;
  int standId()const{
    int k=index(at);return which.empty()||k<0?0:which[k];
  }
  void standIndex(){
    if(!which.empty())return;
    Embedded f(683);
    Ptr<IWICImagingFactory> wic;
    check(CoCreateInstance(CLSID_WICImagingFactory,nullptr,CLSCTX_INPROC_SERVER,__uuidof(IWICImagingFactory),(void**)wic.out()),"Stands WIC");
    Ptr<IWICStream> file;check(wic->CreateStream(file.out()),"Stands stream");
    check(file->InitializeFromMemory(const_cast<BYTE*>(f.p),DWORD(f.remaining)),"Stands resource");
    Ptr<IWICBitmapDecoder> reader;
    check(wic->CreateDecoderFromStream(file,nullptr,WICDecodeMetadataCacheOnLoad,reader.out()),"Stands PNG");
    Ptr<IWICBitmapFrameDecode> src;check(reader->GetFrame(0,src.out()),"Stands frame");
    UINT w,h;check(src->GetSize(&w,&h),"Stands dimensions");
    WICPixelFormatGUID shape;check(src->GetPixelFormat(&shape),"Stands format");
    ensure(w==UINT(nx)&&h==UINT(nz)&&shape==GUID_WICPixelFormat8bppGray,"Stand index grid");
    which.resize(nx*nz);check(src->CopyPixels(nullptr,nx,nx*nz,which.data()),"Stand samples");
    ensure(*std::max_element(which.begin(),which.end())==stands.size(),"Stand index values");
    for(int i=0;i<(int)stands.size();++i){
      auto& s=stands[i];ensure(which[s.z*nx+s.x]==i+1,"Stand center");
    }
  }
  wstring dates[4];
  int photo=-1,lastPhoto=3,cachedPhoto=-1;
  float split=.5f;
  bool compare=false;
  void chooseMap(int k){
    mode=k;
    if(!compare)photo=-1;
  }
  void choosePhoto(int k){
    photo=photo==k&&!compare?-1:k;
    lastPhoto=k;
  }
  void comparison(){
    if(compare){compare=false;photo=-1;}
    else{compare=true;photo=lastPhoto;}
  }
  static bool wood(int c){return (c>0&&c<=6)||c==22||(c>=24&&c<=26);}
  static bool fixed(int c){return c==15||c==16||c==17||c==19||c==20||c==21||c>=28;}
  void load(){
    if(!pixels.empty())return;
    Embedded f(678);
    ensure(f.get<u32>()==0x33524f46,"Forest dataset version");
    nx=f.count(16384);nz=f.count(8192);
    start={f.get<float>(),f.get<float>()};step=f.get<float>();
    westColumns=f.count(nx);cityColumns=f.count(nx);cityRows=f.count(nz);
    ensure(nx&&nz&&step==6&&cityColumns+westColumns==nx,"Invalid forest grid");
    for(auto target:{&names,&mixtures,&titles}){
      target->resize(f.count(64));
      for(auto& s:*target)s=f.text();
    }
    ensure(names.size()==31&&mixtures.size()==4&&titles.size()==4,"Invalid forest descriptions");
    const u32 colors[]={31,11,16,9};
    for(int i=0;i<4;i++){
      f.read(inks[i],32);
      ensure(inks[i].size()==colors[i],"Invalid forest palette");
      auto n=f.count(16);
      for(u32 k=0;k<n;k++){
        auto id=f.count(colors[i]-1);
        legends[i].emplace_back(inks[i][id],f.text());
      }
    }
    for(auto& v:shapes)f.read(v,3000);
    f.read(rows,121);
    stands.resize(f.count(255));
    for(auto& s:stands){
      s.left=f.count(nx-1);s.top=f.count(nz-1);s.width=f.count(nx);s.height=f.count(nz);
      s.x=f.count(nx-1);s.z=f.count(nz-1);
      s.hectares=f.get<float>();s.closure=f.count(100);s.median=f.count(60);s.note=f.text();
      s.rings.resize(f.count(8000));
      for(auto& ring:s.rings)f.read(ring,80000);
    }
    for(auto& date:dates)date=f.text();
    struct Run { u32 start,count,kind; };
    vector<Run> local;
    f.read(local,nx*nz);
    Ptr<IWICImagingFactory> wic;
    check(CoCreateInstance(CLSID_WICImagingFactory,nullptr,CLSCTX_INPROC_SERVER,__uuidof(IWICImagingFactory),(void**)wic.out()),"Forest WIC");
    Ptr<IWICStream> file;check(wic->CreateStream(file.out()),"Forest stream");
    check(file->InitializeFromMemory(const_cast<BYTE*>(f.p),DWORD(f.remaining)),"Forest resource");
    Ptr<IWICBitmapDecoder> reader;
    check(wic->CreateDecoderFromStream(file,nullptr,WICDecodeMetadataCacheOnLoad,reader.out()),"Forest PNG");
    Ptr<IWICBitmapFrameDecode> src;check(reader->GetFrame(0,src.out()),"Forest frame");
    UINT w,h;check(src->GetSize(&w,&h),"Forest frame dimensions");
    ensure(w==UINT(nx)&&h==UINT(nz),"Unexpected forest dimensions");
    Ptr<IWICFormatConverter> fmt;check(wic->CreateFormatConverter(fmt.out()),"Forest converter");
    check(fmt->Initialize(src,GUID_WICPixelFormat24bppRGB,WICBitmapDitherTypeNone,nullptr,0,WICBitmapPaletteTypeCustom),"Forest colors");
    pixels.resize(nx*nz);
    check(fmt->CopyPixels(nullptr,nx*3,nx*nz*3,reinterpret_cast<BYTE*>(pixels.data())),"Forest samples");
    for(auto r:local){
      ensure(r.start<pixels.size()&&r.count<=pixels.size()-r.start&&r.kind<=31,"Local ground samples");
      std::fill_n(pixels.begin()+r.start,r.count,Sample{u8(r.kind),0,0});
    }
  }
  int index(Point p)const{
    int i=int(floorf(.5f+(p.x-start.x)/step)),j=int(floorf(.5f+(p.z-start.z)/step));
    return i<0||i>=nx||j<0||j>=nz?-1:j*nx+i;
  }
  Sample sample(Point p)const{
    int k=index(p);
    return k<0?Sample{}:pixels[k];
  }
  u32 tint(Sample v)const{
    int c=v.r&31,yr=v.b&31;
    if(!c||c==31)return 0;
    int i=0,k=mode;
    if(!k||fixed(c)){i=c;k=0;}
    else if(k==1)i=min(10,v.g&15);
    else if(k==2)i=v.g>>4;
    else i=yr?(yr<10?4:yr<17?5:yr<22?6:7):(v.b&64)?8:(v.r&128)?2:(v.b&32)?3:wood(c)?1:0;
    return inks[k][i]|0xff000000;
  }
  void layer(ID2D1RenderTarget* dc){
    if(mode<0||mode==cached)return;
    load();
    vector<u32> bgra(pixels.size());
    for(size_t i=0;i<pixels.size();i++)bgra[i]=tint(pixels[i]);
    D2D1_BITMAP_PROPERTIES props{{DXGI_FORMAT_B8G8R8A8_UNORM,D2D1_ALPHA_MODE_PREMULTIPLIED},96,96};
    check(dc->CreateBitmap({UINT(nx),UINT(nz)},bgra.data(),UINT(4*nx),props,image.out()),"Forest layer");
    cached=mode;
  }
  void satellite(ID2D1RenderTarget* dc){
    if(photo<0||photo==cachedPhoto)return;
    auto decode=[&](int id,Ptr<ID2D1Bitmap>& bitmap){
    Embedded f(id);
    Ptr<IWICImagingFactory> wic;
    check(CoCreateInstance(CLSID_WICImagingFactory,nullptr,CLSCTX_INPROC_SERVER,__uuidof(IWICImagingFactory),(void**)wic.out()),"Satellite WIC");
    Ptr<IWICStream> file;
    check(wic->CreateStream(file.out()),"Satellite stream");
    check(file->InitializeFromMemory(const_cast<BYTE*>(f.p),DWORD(f.remaining)),"Satellite resource");
    Ptr<IWICBitmapDecoder> reader;
    check(wic->CreateDecoderFromStream(file,nullptr,WICDecodeMetadataCacheOnLoad,reader.out()),"Satellite JPEG");
    Ptr<IWICBitmapFrameDecode> src;check(reader->GetFrame(0,src.out()),"Satellite frame");
    Ptr<IWICFormatConverter> fmt;check(wic->CreateFormatConverter(fmt.out()),"Satellite converter");
    check(fmt->Initialize(src,GUID_WICPixelFormat32bppPBGRA,WICBitmapDitherTypeNone,nullptr,0,WICBitmapPaletteTypeCustom),"Satellite colours");
    check(dc->CreateBitmapFromWicBitmap(fmt,nullptr,bitmap.out()),"Sentinel-2");
    };
    decode(679+photo,scene);
    decode(687+photo,westScene);
    cachedPhoto=photo;
  }
  void close(){
    mode=cached=photo=cachedPhoto=-1;pinned=compare=false;selected=0;
    image.clear();scene.clear();westScene.clear();
  }
  struct Stats {int area=0,closure=0,lost=0,planted=0;};
  Stats disk()const{
    Stats s;
    auto k=index(at);if(k<0)return s;
    int i=k%nx,j=k/nx;
    for(int v=-16;v<=16;v++){
      if(j+v<0||j+v>=nz)continue;
      for(int u=-16;u<=16;u++){
        if(i+u<0||i+u>=nx||36*(u*u+v*v)>10000)continue;
        auto a=pixels[k+v*nx+u];
        int c=a.r&31;
        if(!c||c==20||c==30)continue;
        s.area++;s.closure+=a.g&15;
        s.lost+=bool(a.b&31);s.planted+=bool(a.r&128);
      }
    }
    return s;
  }
};

