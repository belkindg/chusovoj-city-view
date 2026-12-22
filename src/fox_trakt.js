// Western entrance to Chusovoy. Coordinates are in metres on the city's X/Z grid.
// Ring order is the one passed by buildingsMesh, after the city data import.
import { block, plane, renderSign, wallFrame } from './architecture.js';
import { beam, disc, shell } from './plant.js';
import { drapePolygon } from './works.js';
import { groundedVehicleFrame, drawVehicle } from './vehicles.js';
import { drain, entry, flat, glass, light, metal, mix, pad, paint,
  plaque, shadow, solid, steps, tone, trim, xz, zinc } from './newtown_forms.js';

export const foxTraktIds=new Set(['492617580','231452533','1053838927','231452524','231974019']);

const P=(f,u,d)=>xz(f.point(u,0,d));
const loop=(f,a,b,front,back)=>[P(f,a,front),P(f,b,front),P(f,b,back),P(f,a,back)];
const height=(c,f,u,d)=>c.at(...P(f,u,d))-f.point(0,0)[1];
const obstruction=(c,ring)=>c.collision.insert([ring]);
const slab=(c,f,l,r,y,t,d1,d2,col)=>block(c.b,f,l,r,y,t,d1,d2,paint(col));
const ink=(c,f,u,y,d,label,w,h,bg,fg)=>renderSign(c.signs,f,u,y,d,label,w,h,bg,fg,'street');
const red=paint('#9d3937'), siding=paint('#edece4'), oak=paint('#7d5038');
const cobalt=paint('#21479a'), white=paint('#f6f4ee'), petrolRed=paint('#cd2135');
const sat=t=>Math.max(0,Math.min(1,t));
function smooth(t){ t=sat(t);return t*t*(3-2*t); }

// The shop and the three pump islands share the same gently drained forecourt.
// Blend back into the approach lanes well before the junction with 57К-0011.
export const foxTraktGrade={
  bounds:[-3756,-2311,-3638,-2188],
  gradeGround(x,z,y){
    const dx=x+3708.9,dz=z+2246.2;
    const u=.88504*dx+.46551*dz, d=.46551*dx-.88504*dz;
    const weight=smooth((u+32)/19)*smooth((49-u)/17)*smooth((d+35)/21)*smooth((48-d)/23);
    if(!weight)return;
    const forecourt=69.8+.016*(14-d)-.005*(u-8)-.055*Math.max(0,d-22);
    return {weight,distance:0,y:y+(forecourt-y)*weight};
  }
};

// OSM 492617583 uses a single centreline through all three pairs of posts.
// Keep the junctions and curve the access lane round the south of the islands.
export function foxTraktAccess(roads){
  const record=roads.find(r=>r[0]==='street'&&r[5][0]===-3744.7&&r[5][1]===-2367.7);
  const points=record?.[5];
  if(points?.[18]!==-3709.9||points[19]!==-2260.1||points[20]!==-3680.6||points[21]!==-2246.9)return;
  points.splice(18,4,-3713.43,-2259.51,-3711.21,-2255.23,-3685.15,-2241.52,-3679.9,-2241.93);
}

function parked(c,at,course,model,paint,body,lift){
  const truck=model==='reefer';
  const axles=truck?[[-4.84,1.24,.51,.39],[-3.61,1.24,.51,.39],[5.13,1.24,.52,.40],[8.38,1.23,.51,.29]]:
    [[-1.21,.8,.32,.16],[1.21,.8,.32,.16]];
  const frame=groundedVehicleFrame(at,course,1,(x,z)=>c.at(x,z)+lift,axles);
  drawVehicle(c.b,model,frame,{paint,body});
  c.detail(b=>drawVehicle(b,model,frame,{paint,body},true));
  const a=truck?-6.6:-2,b=truck?9.6:2,w=truck?1.25:.82;
  obstruction(c,[[a,-w],[b,-w],[b,w],[a,w]].map(([s,q])=>xz(frame(s,q,0))));
}

function yardLamp(c,x,z,h){
  const at=(dx,dz,up)=>[x+dx,c.at(x,z)+up,z+dz];
  beam(c.b,at(0,0,-.13),at(0,0,h),.153,.159,paint('#8b8981'));
  for(const side of [-1,1]){
    beam(c.b,at(0,0,h-.44),at(side*.9,.14,h+.45),.062,.062,metal);
    beam(c.b,at(side*.74,.14,h+.36),at(side*1.23,.14,h+.55),.18,.095,zinc);
  }
}

function gasIsland(c,f,u,base,top,number){
  // The two supports and the two-sided dispenser are on a single raised island.
  // Only these narrow footprints obstruct the walker, never the canopy.
  const a=P(f,u,10.81),b=P(f,u,16.15),y=c.at(...P(f,u,13.48));
  const side=wallFrame(a,b,y);
  const outline=loop(side,.01,5.33,.605,-.605);
  obstruction(c,outline);
  slab(c,side,0,5.34,-.14,.27,-.62,.62,'#434747');
  slab(c,side,.035,5.305,.27,.312,-.57,.57,'#bbb7aa');
  const ceil=base+top-y;
  for(const s of [.91,4.43]){
    slab(c,side,s-.327,s+.327,.298,ceil,-.35,.35,white);
    slab(c,side,s-.44,s+.44,ceil-.19,ceil+.02,-.45,.45,trim);
    slab(c,side,s-.36,s+.36,.31,2.07,-.38,.38,white);
    const t=s<2?s-.47:s+.47;
    slab(c,side,t-.1,t+.1,.31,2.31,-.32,.32,'#283879');
  }
  slab(c,side,1.15,4.19,3.11,ceil-.22,-.16,.16,'#ecece6');
  slab(c,side,2.05,3.29,.31,1.254,-.43,.43,petrolRed);
  slab(c,side,2.04,3.30,1.254,2.25,-.435,.435,white);
  for(const [wall,n]of [[side,number],[wallFrame(b,a,y),number+1]]){
    plane(c.b,wall,2.18,3.15,1.56,2.09,.449,glass[0]);
    plane(c.b,wall,2.42,2.94,1.73,1.98,.463,paint('#b1c4ad'));
    ink(c,wall,2.67,.84,.455,String(n),.46,.56,'#cb1e36','#fffdf6');
    ink(c,wall,2.67,3.68,.193,'TEBOIL',1.88,.85,'#cf1e34','#fffdf6');
    c.b.quad(wall.point(1.41,3.26,.19),wall.point(1.56,3.26,.19),
      wall.point(1.78,4.1,.19),wall.point(1.41,4.1,.19),cobalt);
  }
  c.detail(batch=>{
    for(const s of [1.72,3.62]){
      for(const q of [-.21,.18]){
        const points=[[s,2.87],[s-.07,.96],[s,.6],[s+.11,.55],[s+.19,.71],[s+.22,1.49]];
        for(let i=1;i<points.length;i++)beam(batch,side.point(...points[i-1],q),side.point(...points[i],q),.048,.045,shadow);
        beam(batch,side.point(s+.22,1.42,q),side.point(s+.18,1.76,q),.081,.071,q>0?cobalt:petrolRed);
      }
    }
    for(const s of [.065,5.275]){
      for(const q of [-.47,.47])beam(batch,side.point(s,.29,q),side.point(s,.98,q),.072,.074,zinc);
      beam(batch,side.point(s,.98,-.49),side.point(s,.98,.49),.072,.074,zinc);
    }
  });
}

function station(c,r){
  // OSM 492617580 is the shop. 492617579 is a separate T-shaped roof,
  // spanning 26.64 by 8.34 m with a 7.92 m link to the shop.
  const y=c.at(...mix(r[0],r[1],.5)), cap=3.98;
  const [f,e,s,w]=solid(c,r,y,cap,white,'plaster',.28,'#4c5153');
  flat(c,r,y,cap,'#656666',white,.11);
  const forecourt=[[-3718.3,-2296.5],[-3705.4,-2296.5],[-3703.7,-2290.8],[-3697.7,-2284.5],
    [-3679.8,-2277.6],[-3669.1,-2274.9],[-3659.4,-2276.2],[-3644.4,-2287.1],[-3635.7,-2280.4],
    [-3651,-2261.8],[-3670.1,-2220.9],[-3689.1,-2228.2],[-3697.4,-2225.5],[-3719.1,-2233.5]];
  pad(c,forecourt,'#9a9891',.092);
  pad(c,loop(f,-6.85,22.58,19.03,7.76),'#a4a299',.108);
  slab(c,f,-.045,19.58,2.8,3.49,-.06,.14,'#754a2b');
  ink(c,f,8.45,3.14,.157,'МИНИМАРКЕТ',3.24,.52,'#754a2b','#fff0ba');
  for(const [u,width,panes]of [[2,1.63,1],[5.22,2.63,2],[12.59,2.59,2],[16.06,2.58,2],[18.5,1.03,1]])
    light(c,f,u,.565,width,1.91,panes,Math.round(u),white);
  entry(c,f,8.45,.208,1.96,2.21,'#e1e1d9',0,false,true);
  for(const u of [.49,10.2]){
    slab(c,f,u-.305,u+.305,.18,2.54,.08,.35,'#22367d');
    plane(c.b,f,u-.18,u+.18,1.61,2.02,.367,trim);
  }
  for(const u of [6.94,10.99]){
    slab(c,f,u-.31,u+.31,.1,.76,.43,1.05,metal);
    slab(c,f,u-.33,u+.33,.72,.79,.4,1.08,shadow);
  }
  for(const wall of [e,w]){
    for(let i=.32;i<wall.length;i+=1.53)plane(c.b,wall,i,i+.025,.31,3.91,.019,zinc);
    drain(c,wall,.52,.15,4.07);
  }
  entry(c,s,4.7,.29,1.12,2.13,'#adb2b3',0,false);
  for(const u of [8.2,10.42,15.18]){
    slab(c,s,u-.6,u+.6,2.2,2.86,0,.16,'#b4b5af');
    for(let i=0;i<6;i++)plane(c.b,s,u-.51,u+.51,2.26+i*.093,2.29+i*.093,.18,metal);
  }
  const top=5.2;
  slab(c,f,4.4,12.31,3.89,4.65,-.76,.21,white);
  slab(c,f,4.4,12.31,4.44,5.244,-.76,9.47,'#ecebe3');
  for(const u of [4.4,12.31])slab(c,f,u-.086,u+.086,4.57,5.14,-.74,9.36,cobalt);
  slab(c,f,-5.2,21.44,top,top+.91,9.31,17.65,white);
  slab(c,f,-5.23,21.47,top+.104,top+.81,9.268,17.692,cobalt);
  slab(c,f,-5.18,21.42,top+.902,top+.936,9.34,17.62,'#b8bbbb');
  const front=wallFrame(P(f,-5.2,17.65),P(f,21.44,17.65),y);
  for(const u of [3.02,23.62]){
    slab(c,front,u-2.88,u+2.88,top+.095,top+.827,.035,.067,petrolRed);
    ink(c,front,u,top+.46,.091,'TEBOIL',3.45,.702,'#cf1e34','#fffcf7');
  }
  for(const [u,num]of [[-.76,1],[8.11,3],[16.98,5]])gasIsland(c,f,u,y,top,num);
  c.detail(b=>{
    for(const u of [-3.45,3.7,12.5,19.69])for(const d of [10.51,16.24])
      block(b,f,u-.41,u+.41,top-.054,top,d-.22,d+.22,paint('#fffadb'));
    for(let u=-4.7;u<21.4;u+=1.16)block(b,f,u,u+.021,top-.021,top,9.34,17.62,zinc);
  });
  // Utility shed and fill point on opposite margins of the forecourt.
  const shed=loop(f,-9.37,-4.02,-12.07,-14.87), sy=c.at(...P(f,-6.7,-13.5));
  const shedFaces=solid(c,shed,sy,2.42,'#b9c2c1','plaster',.16);
  flat(c,shed,sy,2.42,'#b4c0c4',zinc,.08);
  entry(c,shedFaces[1],1.42,.23,1.13,1.97,'#737e7e',0,false);
  obstruction(c,shed);
  const island=loop(f,-8.7,12.1,40.74,33.83);
  pad(c,island,'#938b79',.137);
  for(const u of [4.37,9.41]){
    const [x,z]=P(f,u,37.1),level=c.at(x,z);
    shell(c.b,x,z,level-.08,level+.74,.72,.72,zinc,10);
    disc(c.b,x,z,level+.757,.76,metal,10);
    for(const offset of [-.46,.46])beam(c.b,[x+offset,level,z],[x+offset,level+2.03,z],.098,.098,zinc);
  }
  for(const [x,z,h]of [[-3698.4,-2288.6,2.55],[-3692.1,-2285.7,2.22],[-3686.4,-2282.95,2.68],
    [-3679.5,-2280.14,2.16],[-3672.4,-2278.7,2.42],[-3666.1,-2277.6,2.34]])spruce(c,x,z,h);
  for(const [x,z]of [[-3718.2,-2265.1],[-3667.9,-2226.6],[-3670.4,-2276.4]])yardLamp(c,x,z,7.94);
  parked(c,[-3678.9,-2230.8],28,'vaz2109','#675f5c',null,.093);
}

// Local ridge along the facade, with a hip only at the east end of the hotel.
function pitched(c,f,l,r,front,back,eave,rise,hip,col,end,over=.32){
  const p=f.point,m=(front+back)/2,top=eave+rise;
  const a=p(l-over,top,m),b=p(hip?r-hip:r+over,top,m),cover=paint(col);
  for(const [x,d]of [[l,-1],[r,1]]){
    if(d===1&&hip)continue;
    c.b.face(p(x,eave-.023,front),p(x,eave-.023,back),p(x,top,m),paint(end));
  }
  const edge=(u,d)=>p(u,eave-.058,d);
  for(const d of [front+over,back-over]){
    const s=edge(l-over,d),t=edge(r+over,d);
    c.b.quad(s,t,b,a,cover);
    beam(c.b,s,t,.103,.15,trim);
    beam(c.b,s,a,.136,.112,tone(cover,.81));
    beam(c.b,t,b,.136,.112,tone(cover,.81));
    c.detail(n=>{
      for(let u=l+.24;u<r;u+=.71){
        const q=hip?Math.min(u,r-hip):u;
        beam(n,edge(u,d),p(q,top,m),.029,.035,tone(cover,.76));
      }
    });
  }
  if(hip){
    const s=edge(r+over,front+over),t=edge(r+over,back-over);
    c.b.face(s,b,t,cover);
    beam(c.b,s,t,.114,.14,trim);
  }
  beam(c.b,a,b,.142,.152,tone(cover,1.14));
}

function leaf(c,f,u,y,width,h,glazed){
  const l=u-width/2,r=u+width/2;
  slab(c,f,l-.085,r+.085,y,y+h+.091,0,.089,'#574b43');
  slab(c,f,l,r,y,y+h,.08,.141,glazed?'#f2eee7':'#553831');
  if(glazed){
    plane(c.b,f,l+.095,r-.095,y+.47,y+h-.085,.15,glass[0]);
    slab(c,f,u-.04,u+.04,y,y+h,.143,.173,trim);
  }
  slab(c,f,u+.12,u+.16,y+.85,y+1.22,.18,.221,zinc);
}

function raisedName(c,f,u,y,d,name,width,height,color){
  const mesh=renderSign(c.signs,f,u,y,d,name,width,height,'#0000',color,'street');
  const canvas=mesh.material.map.image;
  if(!canvas)return;
  const ctx=canvas.getContext('2d');
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.font='900 109px Segoe UI, sans-serif';
  ctx.translate(canvas.width/2,canvas.height*.5);
  ctx.scale((canvas.width-19)/ctx.measureText(name).width,1);
  ctx.fillStyle='#303648';ctx.fillText(name,-5,6);
  ctx.fillStyle=color;ctx.fillText(name,0,0);
  mesh.material.map.needsUpdate=true;
}

function porch(c,f,u,y,width,run,kind){
  const eave=y+2.67,l=u-width/2,r=u+width/2;
  steps(c,f,u,y,width+.18,0,run,true);
  leaf(c,f,u,y,1.57,2.27,kind!=='hotel');
  for(const a of [l+.19,r-.19]){
    slab(c,f,a-.204,a+.204,y,eave,run-.46,run-.065,'#d2c2a9');
    obstruction(c,loop(f,a-.19,a+.19,run-.07,run-.45));
    c.detail(b=>{
      for(let j=.47;j<2.65;j+=.51)block(b,f,a-.21,a+.21,y+j,y+j+.013,run-.47,run-.055,paint('#948069'));
    });
  }
  slab(c,f,l,r,eave-.122,eave,.025,run+.072,'#dfd5bf');
  const roofFront=run+.277;
  const p=f.point,peak=eave+1.39;
  const face=kind==='cafe'?'#a8bed2':kind==='side'?'#dbe2e0':'#efede4';
  c.b.face(p(l-.15,eave,roofFront),p(u,peak,roofFront),p(r+.15,eave,roofFront),paint(face));
  for(const x of [l-.15,r+.15]){
    c.b.quad(p(x,eave,.014),p(x,eave,roofFront),p(u,peak,roofFront),p(u,peak,.014),red);
    beam(c.b,p(x,eave,roofFront),p(u,peak,roofFront),.097,.113,red);
    beam(c.b,p(x,eave,.02),p(x,eave,roofFront),.081,.105,trim);
  }
  if(kind==='cafe'){
    slab(c,f,l+.187,r-.187,eave-.084,eave+.353,roofFront-.05,roofFront+.054,'#a8bed2');
    raisedName(c,f,u,eave+.16,roofFront+.078,'КАФЕ',width-.78,.548,'#b31e2e');
    ink(c,f,u,eave+.68,roofFront+.046,'24 часа',1.07,.36,'#a1685d','#fff8d5');
  }
}

function metalFlight(c,f,l,r,run,tread,start,drop,n){
  const col=paint('#92674d'),p=f.point;
  c.collision.flight(f,l,r,run,tread,start,drop,n);
  slab(c,f,l,r,start-.125,start,.015,run,col);
  for(let j=1;j<n;j++)slab(c,f,l,r,start-j*drop-.075,start-j*drop,run+(j-1)*tread,run+j*tread,'#ab8a68');
  for(const u of [l+.042,r-.042]){
    const pt=(j,h)=>p(u,start+h-j*drop,run+j*tread);
    beam(c.b,pt(0,-.11),pt(n-1,-.11),.092,.17,col);
    const count=Math.ceil((n-1)/5);
    for(let i=0;i<=count;i++){
      const j=(n-1)*i/count;
      beam(c.b,pt(j,-.14),pt(j,.97),.05,.055,col);
    }
    for(const h of [.315,.638,.976])beam(c.b,pt(0,h),pt(n-1,h),.048,.052,col);
  }
}

function outsideStair(c,f){
  // Two runs turn on a freestanding metal landing in front of the cafe.
  const l=19.64,r=21.06,y=4.16,mid=1.42,a=5.762,b=a+1.42;
  const portal=wallFrame(P(f,l-.19,.54),P(f,r+.19,.54),f.point(0,0)[1]);
  slab(c,f,l-.19,21.56,4.035,6.697,-2.42,.536,siding);
  slab(c,f,l-.33,21.67,6.697,6.846,-2.5,.734,red);
  leaf(c,portal,portal.length/2,y,1.07,2.11,true);
  slab(c,f,l-.17,r+.17,y+2.22,y+2.345,.534,1.47,zinc);
  metalFlight(c,f,l,r,1.49,.267,y,(y-mid)/16,17);
  const side=wallFrame(P(f,r,a),P(f,r,b),f.point(0,0)[1]);
  const target=height(c,side,.71,3.81)+.11;
  const n=Math.max(3,Math.ceil((mid-target)/.17));
  metalFlight(c,side,0,1.42,r-l,.273,mid,(mid-target)/n,n);
  const rail=paint('#916847');
  for(const u of [l+.045,r-.045])for(const d of [a+.04,b-.04])
    beam(c.b,f.point(u,height(c,f,u,d)-.09,d),f.point(u,mid-.07,d),.1,.104,rail);
  for(const d of [a,b])beam(c.b,f.point(r,mid-.04,d),f.point(r,mid+.98,d),.052,.052,rail);
  for(const h of [.32,.64,.98]){
    beam(c.b,f.point(r,mid+h,a),f.point(r,mid+h,b),.046,.05,rail);
    beam(c.b,f.point(l,mid+h,b),f.point(r,mid+h,b),.046,.05,rail);
    for(const u of [l+.04,r-.04])beam(c.b,f.point(u,y+h,.54),f.point(u,y+h,1.49),.046,.05,rail);
  }
}

function sidingLines(c,f,l,r,bottom,top){
  c.detail(b=>{
    const joint=paint('#c7c8c5');
    for(let h=bottom+.135;h<top;h+=.166)plane(b,f,l,r,h,h+.011,.017,joint);
  });
}

function motel(c,r){
  // OSM 231452533. The high hotel occupies the east part. The cafe, its
  // second entrance and patio are on the west, to the right from the road.
  const y=c.at(...mix(r[1],r[2],.5)),f=wallFrame(r[1],r[2],y),L=f.length;
  const split=21.52,depth=18.01,hi=7.68,lo=5.76;
  const back=mix(r[0],r[4],split/L),join=P(f,split,0);
  const low=[r[1],join,back,r[0]],high=[join,r[2],r[4],back];
  const [cafe,,rear,west]=solid(c,low,y,lo,siding,'plaster',.47,'#865044');
  const [hotel,east,backHotel]=solid(c,high,y,hi,siding,'plaster',1.19,'#603f38');
  pitched(c,f,0,split,.02,-depth,lo,3.33,0,'#b84339',siding,.41);
  pitched(c,f,split,L,.055,-depth,hi,4.64,5.18,'#ac3432',siding,.39);
  sidingLines(c,cafe,0,split,.47,lo);
  sidingLines(c,hotel,0,hotel.length,1.19,hi);
  sidingLines(c,east,6.57,east.length,1.19,hi);
  // Two rows of regular glazing above the high brown plinth.
  for(const u of [24.71,30.89,35.56]){
    light(c,f,u,5.44,u>34?1.54:1.9,1.42,u>34?2:3,5);
    if(u<34)light(c,f,u,1.92,1.9,1.46,3,3);
  }
  for(const u of [2.98,7.22,11.62,15.54]){
    light(c,backHotel,u,5.39,1.48,1.43,2,6);
    light(c,backHotel,u,1.83,1.52,1.42,2,3);
  }
  for(const u of [2.57,6.69,10.72,14.76,18.92]){
    light(c,rear,u,1.46,1.28,1.52,2,1);
    light(c,rear,u,4.82,.98,.66,2,4);
  }
  for(const u of [7.66,9.53,11.42])light(c,west,u,4.87,.94,1.33,2,5);
  for(const u of [12.14,14.35])light(c,west,u,1.65,1.15,1.29,2,4);
  for(const u of [8.72,10.57,14.15])light(c,cafe,u,1.36,.91,1.6,1,4);
  for(const u of [4.25,7.43,10.61,13.82])light(c,cafe,u,4.78,.99,.75,2,2);
  // Blue lettering on pale siding. Keep the name off the blank hotel panel.
  for(const h of [3.403,4.292])slab(c,cafe,6.21,12.72,h,h+.041,.028,.097,'#888e8c');
  raisedName(c,cafe,9.47,3.85,.13,'Каспий-2',6.62,1.18,'#115093');
  ink(c,cafe,18.42,3.93,.097,'← МОТЕЛЬ',1.47,.44,'#283b69','#fffde9');
  plaque(c,cafe,18.42,3.38,.14,'Трактовая 37',1.31,.28);
  slab(c,f,26.31,28.51,5.42,5.792,.041,.173,'#4a3937');
  slab(c,f,L-.75,L-.082,4.54,7.35,.035,.164,'#a04a49');
  for(const [i,char]of Array.from('HOTEL').entries())
    ink(c,f,L-.41,7.053-i*.55,.195,char,.61,.53,'#a04a49','#efe6d3');
  porch(c,hotel,13.98,.88,3.39,1.79,'hotel');
  porch(c,cafe,16.74,.773,3.34,1.64,'cafe');
  porch(c,cafe,2.25,.747,3.33,1.95,'side');
  outsideStair(c,f);
  for(const [wall,u,top]of [[f,.21,lo],[f,21.74,hi],[f,L-.11,hi],[backHotel,.25,hi],[rear,20.97,lo]])
    drain(c,wall,u,.18,top);
  slab(c,f,27.1,28.02,9.17,12.45,-7.26,-6.12,'#905347');
  slab(c,f,27.04,28.09,12.42,12.58,-7.34,-6.06,'#af9482');
  for(const [u,d]of [[4.13,-7.1],[17.55,-6.44]])beam(c.b,f.point(u,8.55,d),f.point(u,13.58,d),.063,.065,metal);
  c.detail(b=>{
    block(b,f,2.18,3.01,4.75,5.35,.054,.504,trim);
    for(let j=0;j<6;j++)plane(b,f,2.24,2.95,4.78+j*.086,4.819+j*.086,.517,metal);
    for(const u of [23.01,28.06,33.47,36.79])block(b,f,u-.165,u+.165,1.55,1.673,.02,.15,zinc);
  });
  motelYard(c,f);
}

function canopyBench(c,f,u,d){
  // Brown arched shelters with through openings, benches and a table.
  const y=height(c,f,u,d)+.105,p=(s,t,h)=>f.point(u+s,y+h,d+t);
  const arc=(i,t)=>p(1.31*Math.cos(i*Math.PI/12),t,1.04+1.31*Math.sin(i*Math.PI/12));
  for(let i=0;i<12;i++){
    c.b.quad(arc(i,-1.18),arc(i,1.18),arc(i+1,1.18),arc(i+1,-1.18),paint(i%2?'#8f4c35':'#81432e'));
    for(const t of [-1.19,1.19])beam(c.b,arc(i,t),arc(i+1,t),.041,.056,shadow);
  }
  for(const side of [-1,1]){
    for(const t of [-1.13,1.13]){
      beam(c.b,p(side*1.29,t,-.19),p(side*1.29,t,1.08),.05,.05,metal);
      beam(c.b,p(side*.87,t,-.16),p(side*.87,t,.49),.05,.05,metal);
      beam(c.b,p(side*.28,t,-.16),p(side*.28,t,.74),.05,.05,metal);
    }
    const a=p(side*.97,-1.22,.49),b=p(side*.97,1.22,.49);
    beam(c.b,a,b,.43,.092,paint('#b26c3c'));
    beam(c.b,p(side*1.21,-1.21,.86),p(side*1.21,1.21,.86),.095,.25,paint('#bf7947'));
  }
  beam(c.b,p(0,-1.24,.77),p(0,1.24,.77),.75,.066,oak);
  obstruction(c,loop(f,u-1.25,u+1.25,d+1.19,d-1.19));
}

function gardenHouse(c,f,u,d){
  const y=height(c,f,u,d)+.16;
  const p=(i,h,r)=>f.point(u+Math.sin(i*Math.PI/4)*r,y+h,d+Math.cos(i*Math.PI/4)*r);
  for(let i=0;i<8;i++){
    c.b.face(p(i,2.05,2.02),p(i+1,2.05,2.02),p(0,2.91,0),paint(i%2?'#633b39':'#773934'));
    beam(c.b,p(i,2.04,2.02),p(0,2.91,0),.075,.082,paint('#513334'));
    beam(c.b,p(i,-.29,1.71),p(i,2.25,1.71),.099,.099,oak);
    c.b.face(p(i,.055,1.73),p(i+1,.055,1.73),p(0,.055,0),paint('#856547'));
    if(i===1)continue;
    for(const h of [.09,.93])beam(c.b,p(i,h,1.71),p(i+1,h,1.71),.101,.11,oak);
    for(let j=1;j<8;j++){
      const pos=h=>mix(p(i,h,1.71),p(i+1,h,1.71),j/8);
      beam(c.b,pos(.1),pos(.94),.06,.078,oak);
    }
    beam(c.b,p(i,.47,1.43),p(i+1,.47,1.43),.41,.084,oak);
  }
  const [x,h,z]=p(0,0,0);
  shell(c.b,x,z,h,h+.75,.16,.16,oak,8);
  disc(c.b,x,z,h+.78,.81,oak,8);
  obstruction(c,Array.from({length:8},(_,i)=>xz(p(i,0,1.715))));
}

function spruce(c,x,z,h){
  const y=c.at(x,z);
  shell(c.b,x,z,y-.1,y+h*.79,.099,.04,oak,7);
  for(let j=0;j<6;j++){
    const k=j/6;
    shell(c.b,x,z,y+h*(.13+k*.73),y+h*(.44+k*.67),h*(.234-k*.165),.025,
      paint(['#364b37','#435737','#465f42'][Math.floor(j/2)]),9);
  }
}

function motelYard(c,f){
  // The parking footprint follows 492617577. Its northern edge continues
  // to the flared entrance and exit. Leave the central through lane open.
  const parking=[[-3405.7,-2208.5],[-3405.2,-2215.8],[-3392,-2213.8],[-3352.3,-2197.2],
    [-3342.3,-2193],[-3349.1,-2180.9],[-3348.7,-2176.8],[-3347.3,-2173.3],[-3338.7,-2169.3],
    [-3344.2,-2140.4],[-3370.9,-2141.4],[-3370.6,-2151.75],[-3408.5,-2154.7],
    [-3408.7,-2163.4],[-3416.7,-2179.8],[-3417.4,-2187.8],[-3416.9,-2198.1],[-3413.7,-2204.3]];
  drapePolygon(c.paving,c.at,parking,paint('#9c907e'),.088,6.6);
  pad(c,loop(f,-.65,44.77,18.41,-.21),'#89877e',.101);
  pad(c,loop(f,1.17,18.72,13.07,-.09),'#c1b597',.133);
  const ground=(u,d,h)=>f.point(u,height(c,f,u,d)+h,d);
  c.detail(b=>{
    const edge=paint('#9b927e');
    for(let j=0;j<2;j++){
      const w=j?13.07:17.55,k=j?17.55:13.07;
      const pt=(s,t)=>j?ground(t+1.17,s,.164):ground(s+1.17,t,.164);
      for(let s=.65;s<w;s+=.65)for(let t=0;t<k;t+=2.4)
        beam(b,pt(s,t),pt(s,Math.min(k,t+2.4)),.016,.009,edge);
    }
  });
  for(const u of [1.12,18.86]){
    for(let i=0;i<=5;i++){
      const d=3.19+1.95*i;
      beam(c.b,ground(u,d,.06),ground(u,d,.99),.052,.052,oak);
      if(i)for(const h of [.36,.74,.98])beam(c.b,ground(u,d-1.95,h),ground(u,d,h),.045,.045,oak);
      if(i%2)continue;
      const [x,y,z]=ground(u,d,1.08);
      shell(c.b,x,z,y-.115,y+.01,.039,.143,trim,8);
      shell(c.b,x,z,y+.01,y+.154,.143,.027,trim,8);
    }
  }
  canopyBench(c,f,5.08,10.04);
  canopyBench(c,f,9.83,10.04);
  gardenHouse(c,f,22.25,9.74);
  spruce(c,...P(f,18.3,8.7),4.48);
  spruce(c,...P(f,.9,12.85),3.75);
  for(const [x,z]of [[-3370.2,-2156.8],[-3347.3,-2140.8],[-3406.7,-2160.3]])yardLamp(c,x,z,7.51);
  parked(c,[-3408.97,-2185.55],103,'reefer','#d8d8d3','#c4cdcb',.088);
  parked(c,[-3408.97,-2192.18],106,'reefer','#3c5162','#8c918e',.088);
  parked(c,[-3353.06,-2153.22],79,'reefer','#e3ded3','#d9dbd8',.088);
  parked(c,P(f,13.94,16.13),5,'vaz2109','#e5e0d1',null,.102);
  parked(c,P(f,30.22,15.66),183,'niva','#434850',null,.102);
}

function leanTo(c,r,y,high,low,color,roof,cap){
  // Corners 0–1 touch the parent wall. The lower eave runs along 2–3.
  const outer=solid(c,r,y,low,color,'plaster',cap,'#62453d');
  const p=(i,h)=>[r[i][0],y+h,r[i][1]];
  for(const [a,b]of [[0,3],[1,2]])c.b.face(p(a,low),p(b,low),p(a,high),paint(color));
  c.b.quad(p(0,high),p(1,high),p(2,low),p(3,low),paint(roof));
  beam(c.b,p(2,low),p(3,low),.148,.121,trim);
  return outer;
}

function motelWing(c,r){
  const y=c.at(...r[0]);
  const walls=leanTo(c,[r[3],r[0],r[1],r[2]],y,4.89,3.42,siding,red,1.22);
  light(c,walls[2],4.33,1.67,.65,1.25,1,0);
  for(const u of [.38,.87]){
    const [x,z]=P(walls[1],u,.29);
    shell(c.b,x,z,y+.33,y+9.21,.13,.13,zinc,9);
    disc(c.b,x,z,y+9.21,.13,metal,9);
    for(const h of [3.5,6.8])beam(c.b,[x,y+h,z],walls[1].point(u,h,0),.08,.073,metal);
  }
}

function tireShop(c,r){
  // The main panel and service window face the forecourt to the west.
  const y=c.at(...r[3]),sides=solid(c,r,y,3.21,'#d7cdba','plaster',.29,'#908571');
  flat(c,r,y,3.21,'#776e66','#c2bba8',.27);
  const front=sides[3],west=sides[2];
  plaque(c,front,3.17,2.98,.19,'ШИНОМОНТАЖ',5.93,.76,'#417f9a','#fffcdf');
  for(const [i,txt]of ['ГРУЗОВЫХ','ЛЕГКОВЫХ','АВТО'].entries())
    ink(c,front,2.92,2.19-i*.568,.166,txt,5.46,.603,'#417f9a','#efe8d8');
  slab(c,front,.18,5.93,.53,2.61,.02,.13,'#417f9a');
  entry(c,west,8.73,.21,1.05,2.11,'#684b3d',0,false);
  light(c,west,6.86,1.03,1.57,1.16,2,3);
  slab(c,west,.58,5.26,.175,2.59,.01,.1,'#685951');
  for(let j=0;j<11;j++)plane(c.b,west,.67,5.15,.37+j*.194,.405+j*.194,.118,metal);
  for(const [u,d,n]of [[5.89,2.44,3],[7.22,2.74,2],[6.78,4.01,1]]){
    const [x,z]=P(west,u,d),h=c.at(x,z)+.05;
    for(let i=0;i<n;i++){
      const lo=h+i*.303;
      shell(c.b,x,z,lo,lo+.289,.57,.57,paint('#2f3030'),14);
      disc(c.b,x,z,lo+.29,.563,paint('#3e3e3c'),14);
      disc(c.b,x,z,lo+.297,.302,paint('#151918'),14);
    }
  }
  pad(c,loop(west,5.74,west.length+5.3,8.67,-6.74),'#898276',.082);
  pad(c,loop(west,-.47,west.length+.79,9.57,-.34),'#898276',.086);
}

function picketFence(c){
  // Replacement for the first 20.3 m of OSM 231974056, ending at the
  // existing fence on the next plot. The low garden fence follows the slope.
  const f=wallFrame([-3251.2,-1515.9],[-3253.2,-1536.1],0);
  const point=(u,h)=>f.point(u,c.at(...P(f,u,0))+h,0);
  const boards=['#897761','#726353','#867563','#746852'].map(paint);
  for(const [l,r,gate]of [[0,3.25,true],[3.25,17.68,false],[18.67,f.length,false]]){
    const h=gate?1.82:1.08,n=Math.ceil((r-l)/2.45);
    for(let i=0;i<=n;i++){
      const x=l+(r-l)*i/n;
      beam(c.b,point(x,-.12),point(x,h+.067),.106,.11,oak);
      if(i)for(const off of [.26,h-.128])beam(c.b,point(x-(r-l)/n,off),point(x,off),.077,.072,boards[1]);
    }
    const count=Math.round((r-l)/(gate?.147:.155));
    for(let i=0;i<count;i++){
      const x=l+(i+.5)*(r-l)/count,w=gate?.071:.042,y=c.at(...P(f,x,0));
      plane(c.b,f,x-w,x+w,y+.066,y+h+.027*Math.sin(i*7),.067,boards[i%4]);
    }
  }
  plaque(c,f,1.64,c.at(...P(f,1.64,0))+1.55,.103,'Калаповская 11',1.45,.24,'#e8e3cd','#263d38');
}

function poles(c){
  // Low-voltage span along the fence. The service arm carries a single lamp.
  const poles=[[-3253.96,-1534.9,7.64],[-3255.87,-1522.69,7.56],[-3252.1,-1518.16,6.33]];
  const tips=poles.map(([x,z,h],i)=>{
    const y=c.at(x,z);
    const top=[x+.116*i,y+h,z-.115*i];
    beam(c.b,[x,y-.19,z],top,.167,.151,paint('#625447'));
    beam(c.b,[x,y-.16,z],[x,y+1.68,z],.25,.224,paint('#99988d'));
    beam(c.b,[top[0]-.49,top[1]-.3,top[2]],[top[0]+.49,top[1]-.3,top[2]],.086,.083,metal);
    for(const side of [-1,1])
      beam(c.b,[top[0]+.431*side,top[1]-.36,top[2]],[top[0]+.431*side,top[1]-.08,top[2]],.069,.071,trim);
    return top;
  });
  const [x,y,z]=tips[1];
  beam(c.b,[x,y-.68,z],[x-1.08,y-.1,z+.11],.064,.063,zinc);
  beam(c.b,[x-1.08,y-.1,z+.11],[x-1.58,y-.01,z+.14],.205,.134,trim);
  for(const [i,j]of [[0,1],[1,2]])for(const side of [-1,1]){
    const point=t=>{
      const [x,y,z]=mix(tips[i],tips[j],t);
      return [x+side*.431,y-.146-(i?.67:1.73)*t*(1-t),z];
    };
    for(let n=0;n<7;n++)beam(c.b,point(n/7),point((n+1)/7),.02,.02,shadow);
  }
}

function leafyTree(c,x,z){
  const y=c.at(x,z),stem=paint('#66503b');
  beam(c.b,[x,y-.065,z],[x+.19,y+3.86,z],.158,.15,stem);
  const lobes=[[-.36,-.71,2.36,1.03],[.2,.63,2.16,1.23],[.62,-.19,3.11,1.2],[-.3,.22,3.7,1.04],
    [-.16,-.45,4.5,.71],[-.72,.67,3.05,.84],[.09,-1.26,3.16,.85],[-.66,-.98,1.95,.69]];
  lobes.forEach(([dx,dz,h,r],i)=>{
    const colour=paint(['#586f41','#55663c','#50623a','#64774a'][i%4]);
    const vertex=(a,j)=>{
      const t=Math.PI*2*(a+.26*j)/7;
      const span=r*[.02,.79,1,.77,.03][j]*(1+.135*Math.sin(i*4+2*Math.PI*a*3/7+2*j));
      return [x+dx+Math.cos(t)*span,y+h+r*(j-2)*.525,z+dz+Math.sin(t)*span];
    };
    for(let j=0;j<4;j++)for(let a=0;a<7;a++)
      c.b.quad(vertex(a,j),vertex(a+1,j),vertex(a+1,j+1),vertex(a,j+1),tone(colour,.89+.084*j));
    beam(c.b,[x+.065,y+(h-1)*.57,z],[x+dx,y+h,z+dz],.072,.075,stem);
  });
}

function kalapovskaya(c,r){
  // Street View, July 2013. A duplex with two differently finished halves,
  // paired end porches and patched corrugated sheets on the street pitch.
  const y=c.at(...mix(r[2],r[3],.5)),cap=3.44;
  const [rear,south,f,north]=solid(c,r,y,cap,'#b7d1cc','plaster',.58,'#998778');
  const l=f.length,half=l/2;
  plane(c.plaster,f,half,l,.83,cap,.017,paint('#e5e0d9'));
  plane(c.stone,f,half,l,-.39,.83,.016,paint('#c3a48d'));
  plane(c.plaster,rear,0,half,.83,cap,.012,paint('#dad5c9'));
  for(const u of [3.28,6.13,10.03,12.96]){
    light(c,f,u,u>half?1.168:1.026,1.31,1.63,2,Math.round(u)+1,u>half?'#e3e1da':'#beb9ac',0,u<half);
    light(c,rear,l-u,1.165,1.26,1.47,2,Math.round(u),trim,0,true);
  }
  const back=-9.94,peak=6.52;
  pitched(c,f,0,l,0,back,cap,peak-cap,0,'#72675b','#625344',.34);
  const slope=(u,s,h=.022)=>f.point(u,cap-.058+(peak-cap+.058)*s+h,.34-5.31*s);
  for(const [u,v,a,b]of [[7.49,8.84,0,.25],[8.68,10.1,.25,.5],[7.05,8.42,.5,.75],[11.62,13.06,.5,.75],[8.92,10.29,0,.25]]){
    c.b.quad(slope(u,a),slope(v,a),slope(v,b),slope(u,b),paint('#a8a9a6'));
  }
  c.detail(b=>{
    for(let i=-.28;i<l+.27;i+=.136)beam(b,slope(i,0,.036),slope(i,1,.036),.026,.031,paint('#857e72'));
    for(const t of [.25,.5,.75])beam(b,slope(-.31,t,.041),slope(l+.31,t,.041),.036,.022,paint('#514d47'));
    for(const face of [south,north])for(let u=.25;u<9.77;u+=.192){
      const top=cap+(peak-cap)*(1-Math.abs(1-u/4.97));
      plane(b,face,u,u+.02,cap,top,.021,paint('#4d4337'));
    }
  });
  for(const g of [north,south]){
    light(c,g,4.97,4.16,.71,.77,2,0,'#8f7a65');
    plane(c.b,g,4.12,4.41,4.22,4.94,.051,oak);
  }
  for(const [u,d,top]of [[2.52,-2.57,6.68],[10.41,-3.15,6.89]]){
    slab(c,f,u-.273,u+.273,4.1,top,d-.27,d+.27,'#c2b59f');
    slab(c,f,u-.35,u+.35,top-.23,top-.066,d-.369,d+.369,'#aa9c88');
    slab(c,f,u-.38,u+.38,top-.06,top+.02,d-.383,d+.383,'#7c7367');
  }
  const a=[P(f,l,-9.74),P(f,l,-.09),P(f,l+2.75,-.09),P(f,l+2.75,-9.74)];
  const b=[P(f,0,-.06),P(f,0,-9.57),P(f,-2.72,-9.57),P(f,-2.72,-.06)];
  const left=leanTo(c,a,y,3.29,2.8,'#d4b5a7','#8e4b3f',.74);
  const right=leanTo(c,b,y,3.08,2.58,'#837d6c','#73695c',.51);
  obstruction(c,a);obstruction(c,b);
  entry(c,left[1],.83,.476,.915,1.985,'#793e30',0,false);
  light(c,left[1],2.08,1.17,.815,1.09,2,0,'#b9a58e');
  light(c,left[2],5.85,1.02,1.24,1.19,2,6,'#b9a58e');
  entry(c,right[3],1.66,.273,.86,1.91,'#665040',0,false);
  light(c,right[3],.557,1.057,.738,.94,1,1);
  c.detail(batch=>{
    for(let u=.1;u<2.71;u+=.187)plane(batch,right[3],u,u+.022,.47,2.56,.019,paint('#544d40'));
  });
  picketFence(c);
  poles(c);
  leafyTree(c,...P(f,9.92,3.4));
}

export function foxTraktModel(c,key,ring){
  switch(key){
    case '492617580':station(c,ring);break;
    case '231452533':motel(c,ring);break;
    case '1053838927':motelWing(c,ring);break;
    case '231452524':tireShop(c,ring);break;
    case '231974019':kalapovskaya(c,ring);break;
  }
}
