#pragma once
// WinMM still uses the legacy FAR qualifier, undefined in format.hpp.
#define far
#include <mmsystem.h>
#undef far

// Match the V8 harmonics, idle rattle and air cylinders of bus_sound.js.
// The driver owns only the queued buffers. No callback touches the city state.
struct LiAZAudio {
  static constexpr int rate=22050,block=640;
  struct Buffer {WAVEHDR head{};int16_t samples[block];};
  Buffer queue[5]{};
  HWAVEOUT stream=nullptr;
  bool enabled=true,moving=false;
  u32 seed=677;
  float phase=0,idle=0,lp=0,fade=0,air=0,rpm=520;
  int previous=-1,cursor=0;
  bool start(){
    if(stream)return true;
    WAVEFORMATEX fmt{WAVE_FORMAT_PCM,1,rate,rate*2,2,16,0};
    if(waveOutOpen(&stream,WAVE_MAPPER,&fmt,0,0,CALLBACK_NULL)!=MMSYSERR_NOERROR){stream=nullptr;return false;}
    cursor=0;
    for(auto& b:queue){
      b.head={};b.head.lpData=(LPSTR)b.samples;b.head.dwBufferLength=sizeof(b.samples);
      if(waveOutPrepareHeader(stream,&b.head,sizeof(b.head))!=MMSYSERR_NOERROR){stop();return false;}
    }
    return true;
  }
  void stop(){
    if(!stream)return;
    waveOutReset(stream);
    for(auto& b:queue)if(b.head.dwFlags&WHDR_PREPARED)waveOutUnprepareHeader(stream,&b.head,sizeof(b.head));
    waveOutClose(stream);stream=nullptr;fade=air=0;previous=-1;
  }
  ~LiAZAudio(){stop();}
  void play(const Transit& bus,V eye){
    if(!enabled)return;
    int id=bus.rider;float d=48;
    if(id<0)for(int i=0;i<(int)bus.fleet.size();++i){
      const auto& b=bus.fleet[i];if(!b.visible)continue;
      float dist=sqrtf((eye-b.center-V{0,1,0}).sq());
      if(dist<d){id=i;d=dist;}
    }
    if(id<0){previous=-1;return;}
    if(!start()){enabled=false;return;}
    const auto& b=bus.fleet[id];
    bool switching=b.door>.035f&&b.door<.99f;
    if(previous==id&&switching&&!moving)air=.65f;
    previous=id;moving=switching;
    float target=bus.riding()?.74f:.6f*(1-d/48)*(1-d/48);
    const float cruise=min(1.f,b.speed/8),rev=b.speed>8.65f?710+b.speed*77:555+b.speed*159;
    constexpr float turn=2*pi/rate;
    for(int k=0;k<5;++k){
      auto& buf=queue[cursor];
      if(buf.head.dwFlags&WHDR_INQUEUE)break;
      for(auto& sample:buf.samples){
        rpm+=.00026f*(rev-rpm);
        phase+=turn*rpm/15;idle+=turn*9.5f;
        if(phase>=2*pi)phase-=2*pi;
        if(idle>=2*pi)idle-=2*pi;
        seed=seed*1664525u+1013904223u;float noise=seed/2147483648.f-1;
        lp+=.21f*(noise-lp);
        float engine=.335f*sinf(phase)+.29f*sinf(phase*2+.24f*sinf(idle))
          +.166f*sinf(phase*3+.4f)+.105f*sinf(phase*4)+.054f*sinf(phase*7);
        float rattle=(.038f+.044f*cosf(idle))*(sinf(phase*13)+.65f*sinf(phase*16));
        fade+=(target-fade)*.002f;
        float v=engine*(.6f+.24f*cruise)+(1-cruise)*rattle+lp*(.195f+.443f*cruise)+air*(noise*.694f+lp*.77f);
        sample=(int16_t)(fade*8845*v);air*=.99976f;
      }
      if(waveOutWrite(stream,&buf.head,sizeof(buf.head))!=MMSYSERR_NOERROR){stop();enabled=false;return;}
      cursor=(cursor+1)%5;
    }
  }
};
