// Partitions and pivots in src/liaz_model.mjs. One vertex buffer for the
// entire network. Moving vehicles never enter the cached static shadow map.
Transit bus;
Buf coaches,coachFrame;
Image destinations;
VS coachVS;
struct Piece { UINT start,count; } coach[27];
struct CoachPose { Four x,y,z,board; };
void loadCoaches(){
  Embedded f(677);bus.load(f);
  vector<Vertex> vertices;
  for(auto& p:coach){
    p.start=(UINT)vertices.size();p.count=f.count(500000);
    vertices.resize(p.start+p.count);
    memcpy(vertices.data()+p.start,f.take(p.count*sizeof(Vertex)),p.count*sizeof(Vertex));
  }
  coaches=makeBuffer(D3D11_BIND_VERTEX_BUFFER,vertices.size()*sizeof(Vertex),vertices.data());
  coachFrame=makeBuffer(D3D11_BIND_CONSTANT_BUFFER,sizeof(CoachPose),nullptr);
  D3D11_TEXTURE2D_DESC d{};d.Width=1536;d.Height=2048;d.ArraySize=1;d.SampleDesc.Count=1;
  d.Format=DXGI_FORMAT_R8G8B8A8_UNORM;d.BindFlags=D3D11_BIND_SHADER_RESOURCE|D3D11_BIND_RENDER_TARGET;
  d.MiscFlags=D3D11_RESOURCE_MISC_GENERATE_MIPS;
  Tex tx;check(dev->CreateTexture2D(&d,nullptr,tx.out()),"LiAZ lettering");
  check(dev->CreateShaderResourceView(tx,nullptr,destinations.out()),"LiAZ destinations");
  const u8* ink=f.take(d.Width*d.Height);
  ensure(!f.remaining,"Unexpected bus data");
  vector<u32> pixels(d.Width*d.Height);
  for(int i=0;i<(int)pixels.size();++i)pixels[i]=0xff000000u|ink[i]*0x10101u;
  ctx->UpdateSubresource(tx,0,nullptr,pixels.data(),d.Width*4,0);ctx->GenerateMips(destinations);
}
void drawCoaches(const Camera& cam,const Clip& clip){
  struct Visible {const Transit::Vehicle* b;float sq;};
  vector<Visible> cars;
  for(const auto& b:bus.fleet){
    if(!b.visible)continue;
    float sq=(cam.eye-b.center).sq();if(sq>1050*1050)continue;
    if(clip.sees({b.center-V{6,2,6},b.center+V{6,5,6}}))cars.push_back({&b,sq});
  }
  if(cars.empty())return;
  std::sort(cars.begin(),cars.end(),[](auto a,auto b){return a.sq>b.sq;});
  UINT stride=sizeof(Vertex),offset=0;
  ctx->IASetInputLayout(sceneLayout);ctx->IASetVertexBuffers(0,1,coaches.addr(),&stride,&offset);
  ctx->VSSetConstantBuffers(5,1,coachFrame.addr());ctx->VSSetShader(coachVS,nullptr,0);
  ctx->PSSetShader(scenePS,nullptr,0);ctx->PSSetShaderResources(0,1,destinations.addr());
  auto paint=[&](int id){
    const auto p=coach[id];ctx->Draw(p.count,p.start);calls++;triangles+=p.count/3;
  };
  for(int transparent=0;transparent<2;++transparent){
    if(transparent){
      ctx->OMSetBlendState(mixing,nullptr,0xffffffff);ctx->OMSetDepthStencilState(translucent,0);
    }else{
      ctx->OMSetBlendState(nullptr,nullptr,0xffffffff);ctx->OMSetDepthStencilState(closer,0);
    }
    send(material,Surface{transparent?BLEND:0u,transparent?0u:1u});
    for(const auto& item:cars){
      const auto& b=*item.b;
      if(transparent&&item.sq>=141*141)continue;
      float c=cosf(b.yaw),s=sinf(b.yaw),v=cosf(b.pitch),u=sinf(b.pitch);
      V side{c,0,s},up{-s*u,v,c*u},aft{-s*v,-u,c*v};
      auto pose=[&](V x,V y,V z,V p,float label=0){
        send(coachFrame,CoachPose{{{x.x,y.x,z.x},p.x},{{x.y,y.y,z.y},p.y},{{x.z,y.z,z.z},p.z},{{label,0,0},0}});
      };
      pose(side,up,aft,b.center);
      if(transparent){
        paint(24);paint(2);
      }else{
        if(item.sq>=141*141){paint(25);continue;}
        paint(0);
        if(item.sq<77*77)paint(1);
        if(b.brake)paint(26);
        pose(side,up,aft,b.center,b.row*(56.f/2048));paint(3);
        float a=-b.distance/.497f;
        V y=up*cosf(a)+aft*sinf(a),z=aft*cosf(a)-up*sinf(a);
        for(int i=0;i<4;i++){
          pose(side,y,z,b.center+side*((i&1)?1.069f:-1.069f)+up*.496f+aft*bus.axles[i/2]);
          paint(4+i);
        }
      }
      float t=b.door*1.484f,l=cosf(t),r=sinf(t);
      for(int i=0;i<8;i++){
        int j=i%4;float d=(j&1)?r:-r;
        float z=bus.doors[i/4]-(j<2?1:-1)*(.656f-(j==0||j==3?.164f:.492f)*l);
        pose(side*l-aft*d,up,side*d+aft*l,b.center+side*(1.219f-.164f*r)+aft*z);
        paint((transparent?16:8)+i);
      }
    }
  }
  last={~0u,~0u,0,0};
  ctx->OMSetBlendState(nullptr,nullptr,0xffffffff);ctx->OMSetDepthStencilState(closer,0);
}
