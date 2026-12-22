import * as THREE from 'three';
import {block,plane} from './architecture.js';
import {paint,tone} from './newtown_forms.js';
import {beam} from './plant.js';
import {post} from './newtown_stops_boards.js';
import {located,reverse,turn,ground,grade,paving,barrier,bin,steel,light,iron,dark,slab,grey,edge,wood,oldWood} from './newtown_stops_kit.js';

const white=paint('#e8e6dd'),ochre=paint('#c6984c');
const floorLevel=.197;
const corrugation=paint('#848782');
const roofSteel=paint('#92948e');

// A single clear material for the four asymmetric modern shelters.
export function glazing(c){
  const b=new c.b.constructor();
  const glass=paint('#86a4a9');
  return {pane(f,l,r,d){
    plane(b,f,l,r,.24,2.283,d,glass);
  },finish(){
    const m=b.mesh(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,
      transparent:true,opacity:.16,depthWrite:false}));
    m.name='Чусовой · стекло остановочных павильонов';
    c.signs.add(m);
  }};
}

// The full apron can reach the storefront even at stops without a shelter.
export function platformBounds(id,off,kind,length,l,r){
  if(kind==='recess')return null;
  const q=kind==='clinic'?18.48:kind==='flag'?6.8:id===12?10.66:off+(length?1.28:.1);
  const a=id===4?-9.8:id===12?-8.51:id===23?-7.75:id===10?-9.81:Math.min(-length/2-.56,l+1.71);
  const v=id===4?9.13:id===12?8.83:id===23?7.75:id===10?9.81:id===9?3.41:Math.max(length/2+.56,r-1.71);
  return {a,v,q};
}

function platform(c,f,id,width,off,kind,length,bay,l,r){
  const base=ground(c,f,0,-off)+floorLevel,taper=Math.min((r-l)*.18,3.42);
  const outer=u=>-width-bay*Math.min(1,(u-l)/taper,(r-u)/taper);
  if(bay){
    const b=c.paving,road=paint(kind==='recess'?'#989487':'#777772');
    // Recessed asphalt, including the two diagonal tapers of the kerb.
    const n=Math.ceil(r-l);
    // The cadastral axis bends slightly at the two ends on Космонавтов.
    const at=(u,t)=>{
      const inner=-width+(id===1?Math.max(.086,(u-1)*.046):id===15?.169:.087);
      return grade(c,f,u,inner+(outer(u)-inner)*t,.092);
    };
    for(let i=0;i<n;i++){
      const x=l+(r-l)*i/n,v=l+(r-l)*(i+1)/n;
      for(let j=0;j<3;j++){
        b.quad(at(x,j/3),at(v,j/3),at(v,(j+1)/3),at(x,(j+1)/3),road);
      }
      if(![3,9,22].includes(id)){
        const a=grade(c,f,x,outer(x)-.05,.157),q=grade(c,f,v,outer(v)-.05,.157);
        beam(b,a,q,.142,.144,i%4?edge:slab);
      }
    }
    if(!['recess','fixed'].includes(kind)){
      // Worn yellow zigzag remains inside the paved bay.
      const a=l+taper+.21,v=r-taper-.21,z=Math.max(2,Math.floor((v-a)/1.46));
      const tip=i=>grade(c,f,a+(v-a)*i/z,-width-(i%2?.84:.21)*bay,.125);
      for(let i=0;i<z;i++)beam(b,tip(i),tip(i+1),.111,.015,ochre);
    }
  }
  if(kind==='recess')return;
  const {a,v,q}=platformBounds(id,off,kind,length,l,r);
  const setback=[3,9,22].includes(id)?.005:.063;
  const elevation=[4,12,23].includes(id)?
    (_,d)=>.094+.103*Math.min(1,(d+q)/1.42):floorLevel;
  if(!bay&&(id===0||id===13)){
    paving(c,f,a,v,-width-.102,-width+.31,paint('#787873'),.077,false,.81);
  }
  paving(c,f,a,v,-q,u=>outer(u)-setback,kind==='burgundy'?grey:slab,elevation,true,1.08);
  if(length){
    // Keep the small slab level under a bench, without carrying a solid
    // base down to the edge of the lane on a slope.
    const a=length/2+.072,d=kind==='school'?1.194:1.026;
    const heights=[];
    for(let i=0;i<=8;i++)for(let j=0;j<=4;j++)
      heights.push(ground(c,f,a*(i/4-1),d*(j/2-1)-off));
    const h=Math.max(...heights)+floorLevel+.023;
    const start=located(f,0,-off-d,h);
    const range=Math.min(...heights);
    if(h-range<.455){
      block(c.paving,start,-a,a,range-h-.071,0,0,d*2,slab);
      c.collision.flight(start,-a,a,2*d,.25,0,0,1);
      return h;
    }
  }
  return base;
}

function bench(c,f,l,r,color=oldWood,back=-.954){
  const b=c.b;
  for(let j=0;j<4;j++){
    const d=back+.068+j*.102;
    block(b,f,l,r,.443,.497,d,d+.093,j===2?tone(color,1.18):color);
  }
  for(const x of [l+.157,r-.157]){
    block(b,f,x-.052,x+.052,-.011,.039,back+.013,back+.141,steel);
    beam(b,f.point(x,.029,back+.076),f.point(x,.445,back+.076),.045,.045,iron);
    beam(b,f.point(x,.359,back+.03),f.point(x,.435,back+.49),.042,.047,iron);
    beam(b,f.point(x,.118,back+.076),f.point(x,.414,back+.412),.039,.039,iron);
  }
  barrier(c,f,l,r,back,back+.492);
}
function panels(c,f,w,d,back=true){
  for(const x of [-w,w])barrier(c,f,x-.049,x+.049,-d,d);
  if(back)barrier(c,f,-w,w,-d-.036,-d+.036);
}
function joints(c,f,x,d,h,color){
  const foot=grade(c,f,x,d,.127),p=f.point(x,h,d);
  beam(c.b,foot,p,.067,.067,color);
  beam(c.b,foot,[foot[0],foot[1]+.19,foot[2]],.087,.091,steel);
}

function modern(c,f,w,kind,title,sign,pane){
  const b=c.b,hi=2.331,side=kind==='red'?paint('#ca4431'):paint('#dfaa2d');
  panels(c,f,w,.902);
  for(let i=0;i<=4;i++){
    const x=w*(1-i/2);
    joints(c,f,x,-.9,hi,steel);
    if(i)pane(f,x+.035,x+w/2-.035,-.897);
  }
  for(const v of [-w,w]){
    const a=turn(f,v,.888,1,f.point(0,0)[1]);
    joints(c,f,v,.921,hi,steel);
    for(const y of [.19,2.259])block(b,a,0,1.808,y,y+.063,-.043,.043,steel);
    if(v<0)plane(b,a,.047,1.005,.25,2.251,.011,white);
    else {
      plane(b,a,.032,.93,.25,2.251,-.017,white);
      sign(a,.488,1.245,.019,'poster',.856,1.941);
    }
    pane(a,.964,1.777,0);
    block(b,a,.904,.965,.19,hi,-.034,.034,steel);
  }
  for(const h of [.17,2.241])block(b,f,-w,w,h,h+.058,-.938,-.867,steel);
  block(b,f,-w-.28,w+.113,2.294,2.391,-1.032,.997,light);
  block(b,f,-w-.323,w+.116,2.387,2.442,-1.059,1.026,steel);
  for(let k=0;k<2;k++)bench(c,f,-w+.115+k*(w-.068),-.024+k*(w-.068),wood,-.856);
  const x=w-.027,s=w-.643;
  b.quad(f.point(x,.084,1.0),f.point(x,2.381,1.0),
    f.point(s,2.381,1.0),f.point(x-.145,.079,1.0),side);
  for(const [offset,col]of [[0,white],[.143,iron],[.246,white]]){
    beam(b,f.point(x-.061-offset,.031,1.031),f.point(s-offset,2.355-offset,1.031),.114,.113,col);
    block(b,f,-w-.299,s+.04-offset,2.297-offset,2.412-offset,1.002,1.08,col);
  }
  // Dark opening behind the projecting glazed eave, sharp orange name strip.
  sign(f,-w*.493,2.116,1.101,'name:'+title,1.65,.155);
  block(b,f,-w+.092,-w*.49+.496,.275,2.278,-.866,-.837,white);
  sign(f,-w*.627,1.274,-.821,'poster',w*.664,1.922);
  const a=reverse(f,0,0,f.point(0,0)[1]);
  sign(a,w*.627,1.274,.935,'poster',w*.664,1.922);
  c.detail(n=>{
    for(let j=0;j<14;j++){
      const u=-w-.145+j*(2*w+.15)/13;
      block(n,f,u,u+.023,2.437,2.464,-1.076,1.018,roofSteel);
    }
    for(const x of [-w+.12,w-.13])for(const y of [.25,2.186])block(n,f,x-.045,x+.045,y,y+.056,-.885,-.85,light);
  });
}

// Pressed sheet shelters at Ветеран, Юность, Высотная and Севастопольская.
// Some have a curved truss and a raised base, others sit on the slab.
export function metalShelter(c,f,w,kind,sign){
  const b=c.b,high=kind==='blue'||kind==='navy'?.183:.052;
  const steelBlue=paint(kind==='aqua'?'#438a9a':kind==='burgundy'?'#607981':'#395d89');
  const roof=paint(['rust','rose','burgundy'].includes(kind)?'#995b55':kind==='aqua'?'#777973':'#526992');
  const truss=kind==='blue'||kind==='rose',y=2.145,rise=truss?.348:kind==='rust'?.215:.094;
  const eaves=phase=>[y+rise*(truss?4*phase*(1-phase):phase),-1.107+phase*2.273];
  panels(c,f,w,.976);
  block(b,f,-w,w,high,y,-.991,-.95,steelBlue);
  plane(b,f,-w,w,high,y,-.937,corrugation);
  for(const side of [-w,w]){
    const a=turn(f,side,.976,1,f.point(0,0)[1]),s=Math.sign(side);
    block(b,a,0,1.946,high,y,-.022,.022,steelBlue);
    plane(b,a,0,1.946,high,y,-s*.041,corrugation);
    if(kind==='burgundy'&&s>0)sign(a,.965,1.084,.072,'town',1.883,2.038);
    for(const d of [-.969,.976])joints(c,f,side,d,y+rise*.12,steel);
    for(const h of [high+.065,.918,2.119])block(b,a,0,1.952,h-.025,h+.021,-.052,.051,steel);
    c.detail(n=>{
      for(let j=0;j<14;j++)for(const out of [-1,1]){
        const d=.035+.138*j;
        plane(n,a,d,d+.037,high+.024,y-.036,s*out*.047,out>0?tone(steelBlue,.69):tone(corrugation,.76));
      }
    });
  }
  for(const y0 of [high+.061,.93,2.107])block(b,f,-w,w,y0-.036,y0+.031,-1.023,-.899,steel);
  for(const x of [-w*.537,w*.537])sign(f,x,1.466,-.89,x>0?'notice':'notice2',.935,.821);
  const n=truss?10:2;
  for(let i=0;i<n;i++){
    const [a,d]=eaves(i/n),[h,q]=eaves((i+1)/n);
    b.quad(f.point(-w-.121,a,d),f.point(w+.121,a,d),f.point(w+.121,h,q),f.point(-w-.121,h,q),i%2?roof:tone(roof,1.07));
    for(const u of [-w,w])beam(b,f.point(u,a,d),f.point(u,h,q),.061,.049,steel);
    if(truss&&i%2)for(const u of [-w,w])beam(b,f.point(u,y,d),f.point(u,h,q),.027,.033,steel);
  }
  block(b,f,-w-.139,w+.139,y+(truss?0:rise)-.051,y+(truss?0:rise)+.007,1.119,1.171,roof);
  if(!truss){
    for(const x of [-w,w])b.face(f.point(x,y,-1.107),f.point(x,y,.975),f.point(x,y+rise,.975),steelBlue);
  }
  for(const s of [-1,1])bench(c,f,s<0?-w+.098:.087,s<0?-.087:w-.098,kind==='aqua'?wood:oldWood);
  bin(c,f,-w+.32,.601);
  c.detail(n=>{
    for(let i=-w+.043;i<w-.05;i+=.137){
      plane(n,f,i,i+.031,high+.024,y-.053,-.928,tone(corrugation,.78));
      plane(n,f,i,i+.031,high+.024,y-.053,-1.006,tone(steelBlue,.69));
    }
    for(const d of [-.83,-.47,-.11,.25,.61,.97]){
      const [h]=eaves((d+1.107)/2.273);
      beam(n,f.point(-w,h-.04,d),f.point(w,h-.04,d),.031,.043,steel);
    }
  });
}

// At the school the westbound view is a dark green kiosk with one open bay.
// On Лысьвенская the old shed outline instead contains a red tubular frame.
function solidShelter(c,f,w,kind,title,sign){
  const b=c.b,shop=kind==='school',colour=paint(shop?'#28584e':'#b6b4ac');
  const trim=paint(shop?'#c5ab78':'#9b4539'),d=shop?1.145:.968,h=shop?2.81:2.584;
  const a=-w+.087,r=shop?-.02:w-.083;
  panels(c,f,w,d);
  if(shop){
    block(b,f,r,w,-.057,h,-d,d,colour);
    block(b,f,r-.365,w+.211,2.231,2.362,-d-.16,d+.33,trim);
    barrier(c,f,r,w,-d,d);
  }
  block(b,f,-w,r,.109,h,-d-.049,-d+.069,colour);
  for(const x of [-w,r]){
    block(b,f,x-.076,x+.076,.019,h,-d,d,colour);
    joints(c,f,x,d,h,trim);
  }
  block(b,f,-w-.124,w+.172,h-.108,h+.028,-d-.194,d+.261,dark);
  block(b,f,-w-.117,r+.088,2.176,h-.254,-d,d+.25,colour);
  block(b,f,-w-.113,r+.066,2.183,shop?2.51:h-.04,d+.184,d+.278,shop?trim:light);
  sign(f,(a+r)/2,shop?2.343:2.381,d+.296,title,shop?1.431:3.39,.278);
  for(const t of [.26,.75])sign(f,a+(r-a)*t,1.449,-d+.084,t>.5?'notice':'notice2',.914,.838);
  for(const u of [a,(a+r)/2,r])beam(b,f.point(u,.008,-d+.093),f.point(u,2.31,-d+.093),.063,.054,trim);
  bench(c,f,a+.15,(a+r)/2-.075,oldWood,-d+.082);
  bench(c,f,(a+r)/2+.084,r-.086,oldWood,-d+.082);
  if(shop)bin(c,f,-w-.421,.61);
  else{
    const end=turn(f,-w,-d,-1,f.point(0,0)[1]);
    block(b,end,.146,1.79,1.142,1.921,.087,.118,light);
    sign(end,.974,1.536,.138,'poster',.665,.736);
  }
  c.detail(n=>{
    for(let x=-w+.063;x<w;x+=.142){
      if(shop&&x>r)plane(n,f,x,x+.026,.052,h-.047,d+.014,tone(colour,.64));
      if(x<r)plane(n,f,x,x+.026,.162,2.169,-d+.077,tone(colour,.76));
    }
  });
}

export function stop(c,f,[id,,,,width,offset,kind,title,len,bay,l,r],sign,pane){
  const y=platform(c,f,id,width,offset,kind,len,bay,l,r);
  if(kind==='recess')return;
  if(!len){
    const u=id===23?-6.53:id===10?-.16:id===4?4.55:1.04;
    post(c,f,u,-offset+.33,-1,sign,'bus',.554,.844,2.769);
    return;
  }
  const base=located(f,0,-offset,y),w=len/2;
  if(kind==='amber'||kind==='red')modern(c,base,w,kind,title,sign,pane);
  else if(kind==='school'||kind==='silver')solidShelter(c,base,w,kind,title,sign);
  else metalShelter(c,base,w,kind,sign);
  if(![0,1,16].includes(id)){
    const u=id===5||id===6||id===9||id===13||id===18||id===22?-w-.79:w+.76;
    post(c,f,u,-offset+.659,-1,sign,'bus',.575,.841,2.78);
  }
}
