// The two pale houses have very different roof sections. Both balconies
// have a real reveal, from the parapet to the underside of the sloping roof.
import { block, plane, wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { paint, tone, levels, frames, solid, surface, mix, xz, flat, entry, light, plaque } from './newtown_forms.js';
import { milk, iron, frame, ground, roof, satellite, fence, bed, pave, spiral, doubleDoor, chimney } from './city_oaks_parts.js';

function loggia(c,f,eave,rise,inside){
  const L=f.length,a=.221*L,z=L-a,b=c.b;
  const violet=paint('#866964'),butter=paint('#efbf52');
  for(const [u,v]of [[0,a],[L,z]]){
    b.face(f.point(u,eave),f.point(v,eave),f.point(v,eave+3.67),violet);
  }
  plane(b,f,a,z,eave+3.41,eave+3.67,0,violet);
  b.face(f.point(a,eave+3.67),f.point(L/2,eave+rise),f.point(z,eave+3.67),violet);
  c.detail(n=>{
    for(let x=.12;x<L;x+=.142){
      const u=Math.min(x,L-x);
      const h=u<a?u/a*3.67:3.67+(rise-3.67)*(u-a)/(L/2-a);
      plane(n,f,x-.011,x,u<a?eave:eave+3.41,eave+h,.016,paint('#5f5150'));
    }
  });
  plane(b,f,a,z,eave,eave+3.41,-inside,butter);
  block(b,f,a,z,eave-.047,eave+.07,-inside-.03,.066,paint('#b8a170'));
  for(const x of [a,z])block(b,f,x-.014,x+.014,eave,eave+3.41,-inside-.03,0,butter);
  block(b,f,a,z,eave+3.365,eave+3.44,-inside-.065,0,butter);
  if(inside<.3){
    for(const t of [.336,.664])light(c,f,t*L,eave+.67,1.19,1.906,2,2,milk,-inside,true);
    return;
  }
  const wood=paint('#f5e2ad'),low=eave+.074;
  light(c,f,L*.531,eave+.73,3.065,1.685,3,2,milk,-inside,true);
  for(const h of [.069,1.092])block(b,f,a,z,low+h-.056,low+h+.062,-.136,.028,wood);
  for(let i=0;i<28;i++){
    const x=a+(z-a)*(i+.5)/28;
    plane(b,f,x-.052,x+.052,low+.098,low+1.075,-.051,wood);
    for(const h of [.181,.833])b.quad(f.point(x-.086,low+h+.053,-.046),f.point(x-.048,low+h+.18,-.046),
      f.point(x+.048,low+h+.18,-.046),f.point(x+.086,low+h+.053,-.046),wood);
  }
}
function redSteps(c,f,u){
  const y=ground(c,f,u)+.613,t=y+2.341,red=paint('#763337');
  entry(c,f,u,y,1.12,2.116,'#81383c',0,false);
  const a=u-.94,r=u+.94;
  const p=(i,d)=>f.point(u+(i-7)*.145,t+.291*(1-((i-7)/7)**2),d);
  for(let i=0;i<14;i++){
    c.b.quad(p(i,.01),p(i+1,.01),p(i+1,1.472),p(i,1.472),paint('#d2bfaa'));
    beam(c.b,p(i,1.472),p(i+1,1.472),.078,.061,red);
  }
  c.detail(b=>{
    for(const x of [a,r]){
      for(const v of [.139,1.242])beam(b,f.point(x,y-.338,v),f.point(x,t+.013,v),.046,.047,red);
      beam(b,f.point(x,y+.916,.087),f.point(x,y+.916,.784),.058,.058,red);
      beam(b,f.point(x,y+.916,.784),f.point(x,y+.278,1.995),.066,.071,red);
      for(let i=0;i<6;i++)beam(b,f.point(x,y-i*.126,.781+i*.231),f.point(x,y+.877-i*.12,.781+i*.231),.027,.027,red);
      beam(b,f.point(x,t,.01),f.point(x,t,1.469),.061,.086,red);
    }
    for(let k=0;k<3;k++)plane(b,f,u-.456,u+.456,y+.25+k*.57,y+.282+k*.57,.151,red);
  });
}
export function yellowBay(c,ring){
  const {hi}=levels(c.at,ring),Y=hi-.224;
  const cutA=mix(ring[3],ring[0],.625),cutB=mix(ring[2],ring[1],.625);
  const eave=4.681,rise=5.393;
  const [f,street,g,yard]=solid(c,[ring[2],ring[3],cutA,cutB],Y,eave,'#eee5d7','brick',.564,'#975c4f');
  const garage=[cutB,cutA,ring[0],ring[1]],wing=solid(c,garage,Y,2.973,'#e7dfce','brick',.118,'#827263');
  flat(c,garage,Y,2.973,'#7b7872','#6a473c',.101);
  block(c.b,wing[1],-.324,wing[1].length+.33,2.964,3.05,-.479,.424,paint('#746660'));
  roof(c,f,g,eave,[[0,0],[.221,3.67],[.5,rise],[.779,3.67],[1,0]],'#999085','#654536',.213,.452,.264,.182);
  loggia(c,f,eave,rise,1.419);loggia(c,g,eave,rise,.119);
  for(const w of [f,street,yard]){
    for(const t of [.267,.733]){
      const width=w===f?2.119:1.573,u=t*w.length;
      light(c,w,u,2.011,width,1.783,w===f?3:2,2,milk);
      block(c.b,w,u-width/2-.23,u+width/2+.23,3.84,4.024,.018,.089,paint('#ded2c1'));
      block(c.b,w,u-width/2-.14,u+width/2+.14,1.919,1.981,.092,.228,paint('#928d85'));
    }
    block(c.b,w,-.021,w.length+.021,eave-.315,eave-.104,.008,.091,paint('#6b3024'));
  }
  satellite(c,f,.924,3.774,.129);
  plaque(c,street,1.387,3.957,.121,'Розы Люксембург 29',1.848,.279,'#6f3d3f');
  redSteps(c,wing[1],1.367);
  doubleDoor(c,wing[1],5.129,2.729,2.089,'#88383e');
  pave(c,wing[1],.233,2.568,.037,3.346,'#a59080');
  pave(c,wing[1],3.598,6.692,0,3.657,'#a69478');
  fence(c,f,-.24,13.536,3.141,3.386,1.224,'#594a3c','mesh');
  fence(c,street,-3.345,11.976,2.534,2.514,1.224,'#594a3c','mesh');
  bed(c,f,.513,10.915,.234,2.685,184);
  bed(c,street,.25,11.541,.298,2.11,132);
}

const tile=paint('#71473c'),stone=paint('#79736b'),snow=paint('#fbf6eb'),brown=paint('#543226');
function corner(c,f,x,base,top,side){
  for(let i=0;i<(top-base)/.204;i++){
    const w=i%2 ? .169 : .369,y=base+i*.204;
    const a=side<0?x-w:x;
    plane(c.b,f,a,a+w,y,y+.188,.023,i%3===0?stone:tone(stone,1.26));
  }
}
function mosaicLight(c,f,u,y,w,h){
  light(c,f,u,y,w,h,2,0,brown);
  for(const x of [u-w/2-.072,u+w/2+.07]){
    for(let i=0;i<=7;i++){
      const t=y-.105+i*(h+.218)/8;
      plane(c.b,f,x-.048,x+.05,t,t+.158,.064,stone);
    }
  }
  for(let i=0;i<8;i++){
    const x=u-w/2+i*w/8;
    plane(c.b,f,x,x+.136,y+h+.042,y+h+.135,.071,stone);
  }
  block(c.b,f,u-w/2-.161,u+w/2+.161,y-.137,y-.037,.047,.143,brown);
}
function tileRows(c,a,b,z,r){
  c.b.quad(a,b,z,r,tile);
  c.detail(n=>{
    const count=Math.ceil(Math.hypot(a[0]-r[0],a[1]-r[1],a[2]-r[2])/.368);
    for(let j=1;j<count;j++){
      const t=j/count;
      beam(n,mix(a,r,t),mix(b,z,t),.045,.041,tone(tile,.67));
    }
  });
}
function glassGable(c,f,left,right,m,base,peak){
  const p=f.point,inside=-1.625,slope=.726;
  const y=x=>peak-slope*Math.abs(m-x);
  const s=paint('#576569');
  for(const [a,b]of [[left,m],[m,right]]){
    c.b.quad(p(a,base,inside),p(b,base,inside),p(b,y(b),inside),p(a,y(a),inside),s);
    beam(c.b,p(a,y(a),inside+.061),p(b,y(b),inside+.061),.082,.113,brown);
    c.b.quad(p(a,y(a),inside),p(b,y(b),inside),p(b,y(b),.681),p(a,y(a),.681),milk);
  }
  for(let i=0;i<5;i++){
    const x=left+i*(right-left)/4;
    block(c.b,f,x-.057,x+.058,base,y(x),inside,inside+.118,brown);
  }
  block(c.b,f,left,right,base+.942,base+1.041,inside,inside+.115,brown);
  for(const x of [left,right]){
    block(c.b,f,x-.058,x+.052,base,y(x),inside,.016,snow);
    corner(c,f,x,base,y(x)-.06,x===left?1:-1);
  }
  block(c.b,f,left,right,base-.122,base,-1.724,.02,snow);
}
function portico(c,f,door,bay,split,cap){
  const p=f.point,peak=7.81,m=3.306,slope=.726,inside=-9.18;
  const top=x=>peak-slope*Math.abs(x-m);
  const x0=-.691,x1=split+.39;
  for(const x of [x0,x1]){
    const a=p(x,top(x),.812),b=p(x,top(x),inside),z=p(m,peak,inside),r=p(m,peak,.812);
    tileRows(c,a,b,z,r);
    beam(c.b,a,r,.173,.24,snow);
    beam(c.b,p(x,top(x)+.108,.813),p(m,peak+.108,.813),.187,.064,tile);
    beam(c.b,a,b,.142,.186,snow);
  }
  beam(c.b,p(m,peak,.82),p(m,peak,inside),.153,.153,tile);
  glassGable(c,f,0,bay,m,cap,peak-.061);
  const y=top(0);
  plane(c.b,f,0,7.61,cap,top(7.61),-9.059,snow);
  c.b.quad(p(0,top(7.61),-9.059),p(0,y,-9.059),p(m,peak,-9.059),p(7.61,top(7.61),-9.059),snow);
  block(c.b,f,0,.122,cap,y,inside+.169,0,snow);
  block(c.b,f,bay-.123,bay,cap,top(bay),-2.411,-.02,snow);
  const side=wallFrame(xz(p(0,0,-9.04)),xz(p(0,0,0)),p(0,0)[1]);
  mosaicLight(c,side,3.894,4.01,1.247,1.218);
  // The low end of the garage roof continues across the recessed entrance.
  c.b.face(p(bay,cap,-2.38),p(bay,top(bay),-2.38),p(split,cap,-2.38),snow);
  for(const x of [bay+.043,split-.098]){
    block(c.b,f,x-.143,x+.144,.599,top(x)-.083,-.439,-.12,snow);
    const g=frame(f,x-.142,x+.142,-.119);
    corner(c,g,.015,.703,top(x)-.238,1);
  }
  entry(c,door,door.length*.5,.719,1.13,2.243,'#5b382f',0,false);
  pave(c,f,bay+.51,split-.49,-2.362,10.912,'#a5a193');
}
export function twinGables(c,ring){
  const Y=levels(c.at,ring).hi-.075,cap=4.418,bay=6.163,split=9.362;
  const f=frames(ring,Y)[4],p=f.point;
  const core=[ring[4],xz(p(bay,0)),xz(p(bay,0,-2.374)),xz(p(split,0,-2.374)),xz(p(split,0)),ring[5],...ring.slice(0,4)];
  c.collision.insert([core]);
  const walls=solid(c,core,Y,cap,'#fff9ec','plaster',.532,'#975448');
  const [car,,door,,front,side,back]=walls,L=front.length,rise=3.116;
  const rear=wallFrame(xz(p(f.length,0,-9.039)),xz(p(split,0,-9.039)),Y);
  roof(c,front,rear,cap,[[0,0],[.5,rise],[1,0]],tile,snow,.542,.821,.248,.384);
  for(const w of [front,rear]){
    c.b.face(w.point(0,cap),w.point(w.length,cap),w.point(w.length*.5,cap+rise),snow);
  }
  for(const t of [.307,.693])mosaicLight(c,front,L*t,1.578,2.173,1.514);
  for(const t of [.343,.657])mosaicLight(c,front,L*t,4.849,1.431,1.279);
  // The transverse roof connects the front gables over the recessed porch.
  const spine=[p(3.406,7.018,-4.96),p(15.021,7.018,-4.96)];
  for(const d of [-.61,-9.261])tileRows(c,p(3.406,4.071,d),p(15.021,4.071,d),spine[1],spine[0]);
  beam(c.b,...spine,.147,.155,tile);
  const behind=frame(f,7.602,f.length,-9.04);
  roof(c,behind,back,cap,[[0,0],[.5,2.726],[1,0]],tile,snow,.386,.253,.42,.346);
  for(const w of [behind,back])c.b.face(w.point(0,cap),w.point(w.length,cap),w.point(w.length*.5,cap+2.726),snow);
  for(const w of [side,back])for(const t of [.18,.518,.801])mosaicLight(c,w,w.length*t,1.556,1.634,1.507);
  chimney(c,f,17.417,-11.41,5.214,7.763,.936,'#b79479');
  for(const w of [front,side,back]){
    block(c.b,w,0,w.length,.597,.69,.021,.113,milk);
    corner(c,w,0,.68,cap,1);corner(c,w,w.length,.68,cap,-1);
  }
  doubleDoor(c,car,3.061,3.474,2.633,'#c5a58e');
  for(const x of [0,car.length])corner(c,car,x,.191,cap,x===0?1:-1);
  plaque(c,car,5.344,3.484,.09,'Ольховая 9',1.086,.221,'#79413b');
  portico(c,f,door,bay,split,cap);
  satellite(c,front,.946,3.326,.057);
  pave(c,f,1.092,5.226,0,11.041,'#b39f85');
  fence(c,f,-4.329,6.937,3.675,3.921,1.361,'#867865');
  fence(c,f,8.62,23.8,3.957,4.285,1.361,'#867865');
  bed(c,f,10.163,19.764,1.018,2.801,62);
}
