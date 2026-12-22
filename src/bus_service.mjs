// Offline game timetable. Every vehicle uses the same clock, including when
// waiting is skipped. A departure is the first instant of the stop dwell.
import {seatViews} from './liaz_model.mjs';
export const wrap=(t,p)=>t-Math.floor(t/p)*p;
export const ease=v=>v<=0?0:v>=1?1:v*v*(3-2*v);
const tau=2*Math.PI;
const difference=d=>wrap(d+Math.PI,tau)-Math.PI;
const lerp=(a,b,t)=>a+(b-a)*t;
export const isOpen=bus=>bus.still&&bus.door>.94;
export const direction=(line,k)=>k>=line.turn?line.a:line.b;
export const title=(line,k)=>'№ '+line.number+' · '+direction(line,k);

export function service(data) {
  const byId=new Map(data.stops.map(([id,name,x,z,dx,dz,bx,bz])=>[id,{id,name,x,z,dx,dz,bx,bz,events:[]}]));
  const links=data.links.map(([i,k,p])=>({from:byId.get(i),to:byId.get(k),p,time:p.at(-8)*.001,length:p.at(-7)*.01}));
  const period=data.period, buses=[];
  const lines=data.lines.map((info,index)=>{
    const line={...info,index,stages:[],fleet:[],duration:period*info.count};
    let t=0,distance=0;
    line.stages=info.legs.map((g,k)=>{
      const way=links[g],wait=k===0||k===info.turn?18:12;
      const event={line,k,way,stop:way.from,start:t,wait,ride:info.durations[k],distance};
      t+=wait+event.ride;
      distance+=way.length;
      way.from.events.push(event);
      return event;
    });
    for(let i=0;i<info.count;i++){
      const bus={line,id:buses.length,shift:period*i-info.phase};
      line.fleet.push(bus);buses.push(bus);
    }
    return line;
  });
  function locate(bus) {
    const {line}=bus,t=wrap(state.time+bus.shift,line.duration),legs=line.stages;
    let k=0;
    while(k+1<legs.length&&legs[k+1].start<=t)k++;
    const e=legs[k],since=t-e.start,drive=since-e.wait;
    const {way}=e,p=way.p;
    const ms=1000*way.time*Math.max(0,drive)/e.ride;
    let lo=0,hi=p.length/8-1;
    while(lo+1<hi){const mid=(lo+hi)>>1;if(p[mid*8]<=ms)lo=mid;else hi=mid}
    const i=lo*8,j=i+8,dt=p[j]-p[i],fraction=(ms-p[i])/dt;
    const ds=p[j+1]-p[i+1];
    // Hermite interpolation of distance preserves a full stop at the platform.
    const m=fraction*(1-fraction)*((p[i+7]*dt*.001-ds)*(1-fraction)+(ds-p[j+7]*dt*.001)*fraction);
    const u=Math.max(0,Math.min(1,fraction+m/Math.max(ds,1)));
    const at=f=>lerp(p[i+f],p[j+f],u);
    bus.stage=e;bus.k=k;bus.still=drive<=0;bus.since=since;
    bus.door=ease(Math.min((since-.45)/1.08,(-drive-.85)/1.16));
    bus.left=bus.still?-drive:e.ride-drive;
    bus.x=at(2)*.01;bus.y=at(3)*.001;bus.z=at(4)*.01;
    bus.yaw=at(5)*.0001+Math.PI*.5;bus.pitch=at(6)*.0001;
    bus.speed=lerp(p[i+7],p[j+7],fraction)*.01*way.time/e.ride;
    bus.distance=e.distance+at(1)*.01;
    bus.brake=bus.still||p[j+7]<p[i+7]-2;
    bus.progress=at(1)*.01/way.length;
    bus.row=line.index*2+(k>=line.turn?1:0);
    bus.next=way.to;
    bus.visible=line.number!==22||bus===state.winter;
  }
  function first(event){
    const {line}=event;
    let eta=Infinity,bus;
    for(const b of line.fleet){
      let d=wrap(event.start-state.time-b.shift,line.duration);
      if(d>=line.duration-event.wait+2)d-=line.duration;
      if(d<eta){bus=b;eta=d}
    }
    return {bus,eta,event};
  }
  function upcoming(stop,selected=state.wanted){
    const list=selected?.stop===stop?[selected]:stop.events.filter(e=>e.line.number!==22);
    let next;
    for(const e of list){
      const q=first(e);
      if(!next||q.eta<next.eta)next=q;
    }
    return next;
  }
  function nearest(x,z,r=12){
    let best;
    for(const s of byId.values()){
      if(s.id===120&&!state.winter)continue;
      const d=Math.hypot(s.x-x,s.z-z);
      if(d<r){best=s;r=d}
    }
    return best;
  }
  function refresh(){for(const b of buses)locate(b)}
  function waitFor(e){
    const {bus,eta}=first(e);
    state.wanted=e;
    if(e.line.number===22)state.winter=bus;
    if(eta>6.2)state.time+=eta-6.2;
    refresh();return bus;
  }
  function drop(){
    const b=state.rider;
    if(!b||!isOpen(b))return;
    const s=b.stage.stop;
    state.wanted=null;state.rider=null;state.request=undefined;
    return s;
  }
  function enter(s){
    if(state.rider){
      if(isOpen(state.rider))return drop();
      const b=state.rider;
      state.request=state.request===undefined?(b.k+1)%b.line.stages.length:undefined;
      return;
    }
    if(!s)return;
    const q=upcoming(s);
    if(!q)return;
    const {bus,event}=q;
    if(bus.stage!==event||!isOpen(bus)){waitFor(event);return}
    state.wanted=null;state.request=undefined;state.rider=bus;state.seat=0;state.lastYaw=bus.yaw;
    setSeat(0);
  }
  function setSeat(n){
    state.seat=wrap(n,seatViews.length);
    const b=state.rider;
    if(!b)return;
    const view=seatViews[state.seat];
    state.viewYaw=view[3]*Math.PI/180;state.viewPitch=view[4]*Math.PI/180;
  }
  function rideView(player,reset=false){
    const b=state.rider;if(!b)return;
    const {yaw,pitch}=b,dx=Math.sin(yaw),dz=-Math.cos(yaw);
    const [x,y,z]=seatViews[state.seat];
    const u=-z*Math.cos(pitch)-y*Math.sin(pitch);
    player.x=b.x+x*(-dz)+u*dx;player.z=b.z+x*dx+u*dz;
    player.y=b.y+y*Math.cos(pitch)-z*Math.sin(pitch)+.006*Math.sin(b.distance*1.72)*Math.min(1,b.speed*.15);
    if(reset){player.heading=yaw+state.viewYaw;player.pitch=state.viewPitch}
    else player.heading+=difference(yaw-state.lastYaw);
    state.lastYaw=yaw;
  }
  function tick(dt){
    state.time+=dt;refresh();
    const b=state.rider;
    if(b&&state.request===b.k&&isOpen(b))return drop();
  }
  const state={buses,lines,byId,time:0,seat:0,nearest,first,upcoming,waitFor,enter,tick,rideView,setSeat};
  refresh();return state;
}

