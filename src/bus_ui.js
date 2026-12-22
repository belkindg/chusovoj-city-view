import data from './bus_routes.json';
import {service,direction,isOpen} from './bus_service.mjs';
import {seatViews} from './liaz_model.mjs';
import {coaches} from './bus_graphics.js';
import {busSound} from './bus_sound.js';

const $=id=>document.getElementById(id);
function write(el,t){if(el.textContent!==t)el.textContent=t}
function button(parent,active,fn) {
  const b=document.createElement('button');b.type='button';
  b.setAttribute('aria-pressed',String(!!active));b.onclick=fn;parent.append(b);return b;
}
function named(parent,tag,t){
  const el=document.createElement(tag);el.textContent=t;parent.append(el);return el;
}
const duration=t=>Math.floor(t/60)+' мин '+Math.floor(t%60)+' с';
const source=st=>st.stop.name;
export function busUI(world,player,show,land,clear,allow){
  const sim=service(data),draw=coaches(world.scene,sim),sound=busSound();
  const dlg=$('bus-dialog'),panel=$('bus-hud'),ride=$('bus-ride'),seat=$('bus-seat'),audio=$('bus-sound');
  let choice=sim.lines[1],back=false,lastNear=null,follow;
  const on=()=>!!sim.rider;
  function mode() {
    document.body.classList.toggle('on-bus',on());
    world.camera.fov=on()?73:64;
    world.camera.updateProjectionMatrix();
    clear();hud();
  }
  function platform(stop,waiting){
    const t=Math.atan2(stop.dx,-stop.dz);
    // Face back towards the approaching bus, then look along the exit pavement.
    follow=null;
    land(stop.x,stop.z,(t+(waiting?-2.78:-.31))*180/Math.PI);
  }
  function arrive(e){
    if(!e)return;
    platform(e.stop,true);
    const bus=sim.waitFor(e);
    follow={bus,stop:e.stop,yaw:player.heading,pitch:player.pitch};
    aim(0,true);
    choice=e.line;back=e.k>=e.line.turn;
    sound.init();hud();
  }
  function aim(dt,snap=false){
    if(!follow)return;
    const {bus:b,stop:s,yaw,pitch}=follow;
    if(on()||Math.abs(player.heading-yaw)+Math.abs(player.pitch-pitch)>.001||
      Math.hypot(player.x-s.x,player.z-s.z)>.3||(!snap&&isOpen(b))){follow=null;return}
    const dx=Math.sin(b.yaw),dz=-Math.cos(b.yaw);
    const x=b.x+1.43*dx-1.2*dz-player.x,z=b.z+1.43*dz+1.2*dx-player.z;
    const diff=Math.atan2(x,-z)-player.heading;
    player.heading+=Math.atan2(Math.sin(diff),Math.cos(diff))*(snap?1:1-Math.exp(-dt*6));
    follow.yaw=player.heading;
  }
  function changeSeat(k){
    if(!on())return;
    sim.setSeat(k);sim.rideView(player,true);hud();
  }
  function act(){
    const r=sim.rider,s=near();
    if(!r&&!s)return false;
    sound.init();
    const exit=sim.enter(s);
    if(exit)platform(exit,false);
    if(!r&&on())sim.rideView(player,true);
    if(!!r!==on())mode();
    hud();return true;
  }
  function near(){
    if(!allow()||on())return;
    const s=sim.nearest(player.x,player.z,10.5);
    if(!s||Math.abs(player.y-world.heightAt(s.x,s.z)-1.7)>2.15)return;
    return s;
  }
  function hud(){
    const b=sim.rider,s=near();
    const q=s&&sim.upcoming(s);
    lastNear=s;
    if(!q&&!b){
      if(!panel.hidden){panel.hidden=true;document.body.classList.remove('bus-active')}
      return;
    }
    panel.hidden=false;
    document.body.classList.add('bus-active');
    const vehicle=b||q.bus,e=b?b.stage:q.event;
    const dest=direction(e.line,e.k);
    write($('bus-number'),String(vehicle.line.number));
    write($('bus-label'),b?(b.still?'Остановка · '+e.stop.name:'Далее · '+b.next.name):s.name);
    ride.disabled=false;
    if(b){
      const target=b.line.stages[sim.request];
      const info=b.still?'отправление через '+Math.ceil(b.left)+' с':Math.round(3.6*b.speed)+' км/ч';
      write($('bus-next'),(target?'Выход · '+source(target):'До «'+dest+'»')+' · '+info+' · '+seatViews[sim.seat][5]);
      write(ride,isOpen(b)?'Выйти · E':target?'Отменить выход · E':'На следующей · E');
    }else{
      const ready=vehicle.stage===e&&isOpen(vehicle);
      const text=ready?'двери открыты':q.eta<.1?'открываются двери':q.eta>=60?duration(q.eta):Math.ceil(q.eta)+' с';
      write($('bus-next'),'До «'+dest+'» · '+text);
      write(ride,ready?'Сесть в ЛиАЗ · E':q.eta<=6.25?'Подходит…':'Подождать · E');
      ride.disabled=!ready&&q.eta<=6.25;
    }
    seat.hidden=!b;
    write(audio,sound.enabled?'Без звука':'Включить звук');
  }
  function redraw(){
    const r=sim.rider,c=choice,lines=$('bus-lines'),directionPanel=$('bus-direction'),list=$('bus-stations');
    write($('bus-subtitle'),r?'Выберите остановку для выхода. Вы останетесь в салоне до открытия дверей.':
      'Выберите остановку. ЛиАЗ-677 подойдёт через несколько секунд. Для посадки нажмите E.');
    lines.replaceChildren();directionPanel.replaceChildren();list.replaceChildren();
    for(const line of sim.lines){
      const el=button(lines,line===c,()=>{choice=line;back=false;const y=lines.scrollTop;redraw();lines.scrollTop=y});
      named(el,'b',line.number);
      const head=named(el,'div','');named(head,'strong',line.a+' — '+line.b);
      named(head,'small',line.via);
      if(r&&line!==c)el.disabled=true;
    }
    named(directionPanel,'strong',r?'В салоне · ЛиАЗ-677':c.number===22?'Зимний рейс по схеме 2025 года':'Направление · № '+c.number);
    if(!r){
      for(const reverse of [false,true]){
        const el=button(directionPanel,reverse===back,()=>{back=reverse;const y=lines.scrollTop;redraw();lines.scrollTop=y});
        el.textContent=reverse?c.b+' → '+c.a:c.a+' → '+c.b;
      }
    }else named(directionPanel,'strong',c.a+' — '+c.b);
    const n=c.stages.length,start=r?(r.k+1)%n:back?c.turn:0,count=r?n:back?n-c.turn:c.turn;
    const origin=c.stages[start].start;
    for(let i=0;i<count;i++){
      const e=c.stages[(i+start)%n];
      const el=button(list,r?e.k===sim.request:e.stop===lastNear,()=>{
        dlg.close();
        if(r){sim.request=e.k===sim.request?undefined:e.k;hud()}
        else arrive(e);
      });
      named(el,'strong',source(e));
      const t=e.start-origin+(e.start<origin?c.duration:0);
      named(el,'span',r?(e.k===sim.request?'Отмена':'Выход'):(e.stop===lastNear?'Здесь':t?'+'+Math.round(t/60)+' мин':'К посадке'));
    }
    list.scrollTop=0;
  }
  function toggle(){
    if(dlg.open){dlg.close();return}
    const s=near(),e=sim.rider?.stage||sim.upcoming(s||{events:[]})?.event;
    if(e){choice=e.line;back=e.k>=e.line.turn}
    redraw();show(dlg);
    $('bus-lines').querySelector('[aria-pressed="true"]')?.scrollIntoView({block:'nearest'});
    $('bus-stations').querySelector('[aria-pressed="true"]')?.scrollIntoView({block:'nearest'});
  }
  function key(event){
    if(event.code==='KeyB'){
      if(!event.repeat)toggle();
    }else if(dlg.open)return event.code!=='Escape'&&!['Enter','Space','Tab','ArrowUp','ArrowDown','PageUp','PageDown'].includes(event.code);
    else if(event.code==='KeyE'&&(on()||near())){
      if(!event.repeat)act();
    }else if(on()&&(event.code==='KeyV'||/^Digit[1-6]$/.test(event.code))){
      if(!event.repeat)changeSeat(event.code==='KeyV'?sim.seat+1:Number(event.code.at(-1))-1);
    }else if(!on()||event.code!=='KeyF')return false;
    return true;
  }
  function frame(dt,fast){
    const exit=sim.tick(dt*(fast&&on()?3:1));
    if(exit){platform(exit,false);mode()}
    aim(dt);
    if(on())sim.rideView(player);
    if(sim.wanted && Math.hypot(player.x-sim.wanted.stop.x,player.z-sim.wanted.stop.z)>12)sim.wanted=null;
    draw(player);
    let closest=sim.rider,d=closest?0:48;
    if(!closest&&!player.studio)for(const b of sim.buses)if(b.visible){
      const r=Math.hypot(b.x-player.x,b.z-player.z,b.y+1-player.y);
      if(r<d){closest=b;d=r}
    }
    sound.play(dt?closest:null,d,on());
    hud();
  }
  function plan(ctx,px,py,zoom,width,height){
    const selected=sim.rider?.stage||sim.wanted;
    const show=selected?.line;
    if(zoom<.115&&!show)return;
    ctx.save();
    if(show){
      ctx.strokeStyle='#b36a21';ctx.lineWidth=3;ctx.lineJoin='round';ctx.beginPath();
      for(const {way}of show.stages){
        const q=way.p;
        ctx.moveTo(px(q[2]/100),py(q[4]/100));
        for(let i=8;i<q.length;i+=24)ctx.lineTo(px(q[i+2]/100),py(q[i+4]/100));
        ctx.lineTo(px(q.at(-6)/100),py(q.at(-4)/100));
      }
      ctx.stroke();
    }
    for(const s of sim.byId.values()){
      if(show?!s.events.some(e=>e.line===show):zoom<.28||s.id===120&&!sim.winter)continue;
      const x=px(s.x),z=py(s.z);
      if(x<-6||x>width+6||z<-6||z>height+6)continue;
      ctx.fillStyle='#fffbef';ctx.strokeStyle=show?'#a55b2f':'#51779c';ctx.lineWidth=1.6;
      ctx.beginPath();ctx.arc(x,z,show?3.8:2.7,0,Math.PI*2);ctx.fill();ctx.stroke();
    }
    for(const b of sim.buses){
      if(!b.visible||b===sim.rider)continue;
      const x=px(b.x),z=py(b.z);if(x<0||x>width||z<0||z>height)continue;
      ctx.save();ctx.translate(x,z);ctx.rotate(b.yaw);
      ctx.fillStyle='#f5ad36';ctx.strokeStyle='#513814';ctx.lineWidth=1;
      ctx.fillRect(-2.8,-5,5.6,10);ctx.strokeRect(-2.8,-5,5.6,10);ctx.fillStyle='#fffdf5';
      ctx.fillRect(-2,-4.4,4,2.2);ctx.restore();
    }
    ctx.restore();
  }
  function reset(){
    follow=null;
    sim.rider=undefined;sim.request=undefined;sim.wanted=undefined;
    document.body.classList.remove('bus-active','on-bus');
    panel.hidden=true;
  }
  $('open-buses').onclick=toggle;
  ride.onclick=act;seat.onclick=()=>changeSeat(sim.seat+1);audio.onclick=()=>{sound.toggle();hud()};
  dlg.querySelector('.close').onclick=()=>dlg.close();
  dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
  return {sim,arrive,key,frame,on,reset,plan,get open(){return dlg.open}};
}

