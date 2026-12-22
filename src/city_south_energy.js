// Энергетиков. Западный фасад дома 74, зал, балкон и двор по фото самого
// гостевого дома. Восточный фронтон и киоск видны со стороны дороги.
import {block,plane,renderSign,wallFrame} from './architecture.js';
import {beam,pipe} from './plant.js';
import {levels,solid,paint,tone,light,drain,steps,gable,flat,trim,zinc,metal,shadow} from './newtown_forms.js';
import {slab,face,point,rect,rel,mat,track,occupy,parked,wallLamp,panelDoor,seat} from './city_south_site.js';

const yellow='#e6ce58',black='#393434',charcoal=paint('#302e30'),ivory='#f3eee5';

function siding(c,f,a,b,top){
  face(c,f,a,b,.495,top,.004,yellow);
  c.detail(g=>{
    const dark=tone(yellow,.814);
    for(let u=a+.135;u<b;u+=.173)plane(g,f,u-.012,u+.012,.498,top,.012,dark);
  });
}

// The steep lower slopes break into a shallower upper pitch over the two attic windows.
function mansard(c,fs,Y,pivot,h){
  const [east,,west,north]=fs;
  const side=east.length-pivot;
  const nodes=[[-.17,h-.027],[1.897,h+2.566],[pivot/2,h+3.963],[pivot-1.897,h+2.566],[pivot+.17,h-.027]];
  const cap=paint('#9a9e9c'),lip=tone(black,.875);
  const pt=(k,d)=>east.point(nodes[k][0],nodes[k][1],d);
  for(const [f,o]of [[east,0],[west,side]]){
    const center=f.point(o+pivot/2,h-.041,.004);
    for(let i=0;i<nodes.length-1;i++){
      const p=(j,d)=>f.point(o+nodes[j][0],nodes[j][1],d);
      c.b.face(center,p(i,.004),p(i+1,.004),paint(yellow));
      beam(c.b,p(i,.152),p(i+1,.152),.142,.155,lip);
    }
    for(const u of [pivot*.376,pivot*.649])light(c,f,o+u,h+.676,1.439,1.522,2,1,black,.033);
    slab(c,f,o-.105,o+pivot+.106,h-.058,h+.069,-.039,.087,black);
    c.detail(b=>{
      for(let u=.114;u<pivot;u+=.173){
        const x=Math.min(u,pivot-u);
        const y=h+(x<1.897?x*2.566/1.897:2.566+(x-1.897)*1.397/(pivot/2-1.897));
        plane(b,f,o+u-.012,o+u+.012,h+.025,y,.016,tone(yellow,.808));
      }
    });
  }
  const end=-north.length-.219;
  for(let i=0;i<4;i++){
    c.b.quad(pt(i,.151),pt(i,end),pt(i+1,end),pt(i+1,.151),tone(cap,i%2?1:.95));
    beam(c.b,pt(i,.18),pt(i,end),.116,.109,i?cap:lip);
    c.detail(b=>{
      for(let d=-.145;d>end;d-=.346)beam(b,pt(i,d),pt(i+1,d),.027,.037,tone(cap,.674));
    });
  }
  beam(c.b,pt(4,.173),pt(4,end),.153,.137,lip);
  // The hall to the south is a lower rectangular roof with dark edge flashing.
  const r=rect(east,pivot,east.length,-north.length,.021);
  flat(c,r,Y,h-.031,'#797577',black,.134);
  c.detail(b=>{
    for(let u=pivot+.21;u<east.length;u+=.623)beam(b,east.point(u,h-.028,0),east.point(u,h-.028,end+.196),.046,.037,metal);
  });
}

function fanlight(c,f,u){
  const y=3.107,R=1.612,H=1.337;
  // Continuous bent head and two full-height mullions.
  for(const [r,h,d,color]of [[R,H,.067,charcoal],[R-.118,H-.116,.086,paint('#536770')]]){
    const gap=d<.08?0:.098;
    face(c,f,u-r,u+r,y-.528+gap,y+.008,d,color);
    const P=t=>f.point(u+r*Math.cos(t),y+h*Math.sin(t),d);
    for(let k=0;k<18;k++)c.b.face(f.point(u,y,d),P(Math.PI*k/18),P(Math.PI*(k+1)/18),color);
  }
  for(const x of [u-.506,u+.506])slab(c,f,x-.038,x+.038,y-.445,y+1.218,.079,.121,black);
  slab(c,f,u-R-.03,u+R+.03,y-.561,y-.477,.04,.192,black);
}

function terrace(c,f){
  const l=14.772,r=21.582,y=1.884,d=2.24;
  slab(c,f,l,r,y-.16,y,-.019,d,'#423d39');
  slab(c,f,l,r,y-.07,y+.963,d-.118,d,black);
  for(const x of [l,r-.121]){
    slab(c,f,x,x+.121,y-.064,y+.957,.003,d,black);
    slab(c,f,x,x+.121,-.726,y-.079,d-.164,d-.041,black);
    occupy(c,rect(f,x,x+.121,d-.164,d-.041));
  }
  slab(c,f,l-.02,r+.02,y+.953,y+1.026,d-.165,d+.047,charcoal);
  c.detail(g=>{
    for(let x=l+.103;x<r;x+=.165)plane(g,f,x-.016,x+.016,y-.096,y+.932,d+.012,tone(black,.617));
    const steel=paint('#64705f');
    // One suspended two-seat swing in the shade of the gallery.
    const a=15.394,b=17.072,h=rel(c,f,(a+b)/2,1.68);
    for(const x of [a,b]){
      for(const q of [1.064,2.16])beam(g,f.point(x,h-.052,q),f.point(x,h+1.558,1.599),.041,.041,steel);
      for(const q of [1.377,1.897])beam(g,f.point(x,h+.426,q),f.point(x,h+1.496,1.599),.019,.019,metal);
    }
    beam(g,f.point(a,h+1.537,1.599),f.point(b,h+1.537,1.599),.048,.048,steel);
    for(let i=0;i<16;i++){
      const l=a+(b-a)*i/16,r=a+(b-a)*(i+1)/16,col=i%2?trim:paint('#6d8571');
      block(g,f,l,r,h+.419,h+.488,1.334,1.909,col);
      g.quad(f.point(l,h+.45,1.351),f.point(r,h+.45,1.351),f.point(r,h+1.058,1.182),f.point(l,h+1.058,1.182),col);
    }
  });
  occupy(c,rect(f,15.384,17.087,1.101,2.114));
}

// A small shop on the edge of the forecourt against the southern garden fence.
function kiosk(c,r){
  const Y=levels(c.at,r).hi-.081,h=2.861;
  const fs=solid(c,r,Y,h,'#334b69','plaster',.229,'#65584e'),f=fs[0];
  occupy(c,r);
  flat(c,r,Y,h,'#a9afae','#35516e',.086);
  for(const [i,w]of [[0,2.321],[1,2.331]]){
    const u=i?5.263:1.432;
    light(c,f,u,1.153,w,1.289,2,0,ivory,.041);
    slab(c,f,u-1.132,u+1.132,.183,1.068,0,.12,'#915039');
    face(c,f,u-.978,u+.978,.287,.979,.14,i?'#af7053':'#ba8262');
    c.detail(b=>{
      for(let j=0;j<7;j++){
        const p=u-.787+j*.244;
        beam(b,f.point(p,.406,.155),f.point(p+.129,.745+(j%2)*.136,.162),.099,.054,tone('#dfb47e',.76+.1*(j%3)));
      }
    });
  }
  const floor=.235;
  panelDoor(c,f,3.349,floor,1.139,2.279,0,'#253549',true);
  steps(c,f,3.349,floor,1.54);
  slab(c,f,-.106,f.length+.106,2.534,3.194,-.034,.407,'#a72229');
  face(c,f,-.044,f.length+.044,2.59,3.149,.427,ivory);
  for(const [u,text]of [[1.416,'ПОЛУФАБРИКАТЫ'],[5.253,'КУЕДИНСКИЕ']]){
    renderSign(c.signs,f,u,2.874,.448,text,2.597,.358,ivory,'#9f272b','street');
  }
  const u=f.length/2;
  for(const [R,d,col]of [[.399,.463,'#9e2b30'],[.346,.474,ivory],[.294,.489,'#a02b2c']]){
    const p=i=>f.point(u+R*Math.cos(i*Math.PI/10),2.879+R*Math.sin(i*Math.PI/10),d);
    for(let i=0;i<20;i++)c.b.face(f.point(u,2.879,d),p(i),p(i+1),paint(col));
  }
  c.detail(b=>{
    for(const side of fs.slice(1))for(let u=.13;u<side.length;u+=.209)plane(b,side,u-.024,u+.024,.223,h,.014,paint('#293e58'));
  });
}

export function guestHouse(c,r){
  const Y=levels(c.at,r).hi-.853,h=4.778;
  const fs=solid(c,r,Y,h,yellow,'plaster',.491,black);
  const [street,south,garden,north]=fs,pivot=12.087;
  for(const [i,f]of fs.entries()){
    siding(c,f,0,f.length,h);
    for(const x of [0,f.length-.486])slab(c,f,x,x+.486,.031,h,-.034,.046,black);
    if(i%2===0){
      const p=i===0?pivot:f.length-pivot;
      slab(c,f,p-.347,p+.318,-.627,h+.045,-.011,.062,black);
    }
  }
  mansard(c,fs,Y,pivot,h);
  for(const [u,w]of [[12.574,.972],[14.702,1.644],[16.843,1.101],[18.927,1.694]]){
    light(c,garden,u,2.227,w,1.883,w>1.31?2:1,Math.round(u*2),black,.018);
  }
  for(const u of [13.34,17.374,20.146])light(c,garden,u,.568,.826,.772,1,2,black,.035);
  terrace(c,garden);
  fanlight(c,garden,7.267);
  panelDoor(c,garden,6.562,.243,1.225,2.062,0,black,true);
  steps(c,garden,6.562,.243,3.287,0,.546);
  wallLamp(c,garden,3.531,3.238);
  wallLamp(c,garden,11.75,1.331);
  // The east gable sits on the uphill street. The same level is a raised
  // ground floor on the garden side and opens onto the balcony.
  for(const u of [2.131,9.904])light(c,street,u,1.943,1.568,1.778,2,3,black,.024);
  panelDoor(c,street,6.081,1.092,1.285,2.277,0,black,true);
  steps(c,street,6.081,1.092,2.461,0,1.012);
  slab(c,street,4.727,7.486,3.657,3.745,-.093,1.302,black);
  for(const x of [4.789,7.422])beam(c.b,street.point(x,3.172,.043),street.point(x,3.639,1.219),.049,.05,metal);
  slab(c,street,13.412,19.901,1.178,3.412,.009,.056,'#52351f');
  face(c,street,13.46,19.85,1.231,3.369,.067,'#755336');
  c.detail(b=>{
    for(let u=13.53;u<19.82;u+=.295)plane(b,street,u-.023,u+.023,1.268,3.34,.081,tone('#604833',.794));
    for(const h of [1.31,3.289])block(b,street,13.5,19.84,h,h+.069,.066,.114,paint('#583e2e'));
    block(b,street,16.62,16.681,1.278,3.307,.076,.127,paint('#493726'));
    for(const x of [14.031,14.139])beam(b,street.point(x,3.988,.096),street.point(x,4.426,.096),.046,.04,metal);
    pipe(b,[street.point(13.542,4.091,.088),street.point(14.029,4.091,.089),street.point(14.029,3.853,.193)],.025,metal,5);
  });
  for(const x of [2.589,5.768,9.516])light(c,north,x,2.186,1.437,1.681,2,4,black,.019);
  light(c,south,9.448,1.763,1.216,1.392,2,3,black,.017);
  mat(c,rect(street,1.577,22.557,-.052,7.11),'#b5ab96',.069);
  mat(c,[[1059.21,5215.036],[1066.752,5215.5],[1065.166,5233.832],[1057.743,5232.592]],'#b0a28c',.073);
  mat(c,rect(street,9.226,17.391,.196,6.64),'#c1bcb1',.091);
  const shop=rect(street,23.421,30.109,-3.036,.613);
  kiosk(c,shop);
  mat(c,[[1027.1,5183.152],[1049.455,5185.648],[1047.711,5205.737],[1024.662,5203.956]],'#849252',.038);
  mat(c,[[1034.048,5204.535],[1047.63,5205.641],[1046.551,5213.037],[1033.422,5211.669]],'#808949',.039);
  const exit=point(garden,6.562,.921),bend=[1041.7,5201.1];
  track(c,exit,bend,1.101,'#c9c5ae',.079);
  track(c,bend,[1034.36,5197.634],1.031,'#d5ceb4',.079);
  track(c,bend,[1033.912,5204.112],.946,'#cfc8b2',.079);
  bath(c);
  track(c,exit,[1045.992,5212.715],.934,'#c3bfad',.082);
  for(const [a,b]of [[1.479,4.627],[11.731,14.127]])mat(c,rect(garden,a,b,.251,1.057),'#5d4e37',.07);
  parked(c,point(street,14.669,4.493),188,'#bdbfc1','niva',.098);
}

// Log bath on the western edge of the guest lawn. The open front bay and
// low returning rail leave space to walk up onto the porch.
function bath(c){
  const a=[1034.558,5196.221],b=[1034.076,5200.861],d=6.913,f0=wallFrame(a,b,0);
  const w=f0.length,porch=1.51,y=.241,h=2.527,top=3.933;
  const Y=levels(c.at,rect(f0,0,w,-d,0)).hi-.022;
  const f=wallFrame(a,b,Y),p=f.point,body=rect(f,0,w,-d,-porch);
  const walls=solid(c,body,Y,h,'#9d613b','plaster',y,'#79624c');
  occupy(c,body);
  slab(c,f,0,w,-.481,y,-porch,.056,'#b88653');
  const oak=paint('#a16a3d'),pale=paint('#bc9367'),bar=paint('#d4aa77');
  panelDoor(c,walls[0],1.345,y,1.033,1.994,.091,'#754529');
  light(c,walls[3],2.488,1.282,1.197,.684,2,1,ivory,.102);
  steps(c,walls[0],1.343,y,1.912,0,porch+.041);
  for(const side of [0,w]){
    beam(c.b,p(side,y,0),p(side,h,0),.161,.164,bar);
    occupy(c,rect(f,side-.092,side+.092,-porch,.055));
  }
  for(const level of [.352,.547,.742,1.219]){
    pipe(c.b,[p(2.671,level,.034),p(w+.176,level,.034)],.104,pale,7,true);
    for(const s of [0,w])pipe(c.b,[p(s,level+.086,-porch-.153),p(s,level+.086,.151)],.104,pale,7,true);
  }
  for(const x of [2.821,4.482])beam(c.b,p(x,.63,.035),p(x,1.251,.035),.162,.17,pale);
  occupy(c,rect(f,2.671,w-.1,-.058,.128));
  slab(c,f,2.51,4.31,.669,.747,-1.469,-1.036,'#d1a66c');
  for(const x of [2.634,4.197])slab(c,f,x-.056,x+.056,y,.697,-1.46,-1.138,oak);
  c.detail(g=>{
    for(const side of walls)for(let i=0;i<12;i++){
      const v=y+.097+i*.191;
      pipe(g,[side.point(-.146,v,-.02),side.point(side.length+.146,v,-.02)],.105,tone(oak,.95+.071*(i%4)),7,true);
    }
    for(let x=.101;x<w;x+=.178)beam(g,p(x,y+.008,-1.502),p(x,y+.008,.056),.012,.012,oak);
  });
  const roof=paint('#763e37');
  for(const end of [.054,-d]){
    c.b.face(p(0,h-.042,end),p(w,h-.042,end),p(w/2,top,end),oak);
    beam(c.b,p(0,h,end),p(w,h,end),.135,.129,bar);
  }
  for(const s of [-.293,w+.293]){
    const v=.313,b=-d-.353;
    c.b.quad(p(s,h-.146,v),p(w/2,top,v),p(w/2,top,b),p(s,h-.146,b),roof);
    for(const z of [v,b])beam(c.b,p(s,h-.146,z),p(w/2,top,z),.126,.132,bar);
    beam(c.b,p(s,h-.146,v),p(s,h-.146,b),.12,.12,pale);
    c.detail(g=>{
      for(let z=.193;z>b;z-=.164)beam(g,p(s,h-.146,z),p(w/2,top,z),.034,.043,tone(roof,.67));
    });
  }
  beam(c.b,p(w/2,top,.329),p(w/2,top,-d-.36),.162,.132,roof);
  pipe(c.b,[p(w/2+.573,3.519,-4.799),p(w/2+.573,4.322,-4.799)],.105,metal,7,true);
  slab(c,f,w/2+.429,w/2+.721,4.322,4.394,-4.919,-4.653,shadow);
}

// Энергетиков 1. Two residential floors, cold roof space above them.
// The auction inventory also records a boiler house and an asphalt apron.
export function hostel(c,r){
  const Y=levels(c.at,r).hi-.189,h=6.843;
  const fs=solid(c,r,Y,h,'#d9cfb4','brick',.537,'#807970');
  const [north,east,south,west]=fs;
  gable(c,r,Y,h,2.239,'#aeb3b1','#d5d0be',1,0,.39);
  for(const f of fs){
    const n=f.length;
    slab(c,f,-.038,n+.038,.482,.586,-.047,.069,'#968678');
    slab(c,f,-.036,n+.036,6.579,6.724,-.098,.083,'#ebe2cf');
    for(const l of [.065,n-.509])slab(c,f,l,l+.444,.577,h,-.031,.042,'#b8977b');
    if(n>12)for(const u of [.63,12.928,n-.643])drain(c,f,u,.018,h);
  }
  for(const [level,y]of [[0,1.234],[1,4.329]]){
    for(let i=0;i<8;i++){
      const u=2.051+i*3.108;
      if(i!==6)light(c,west,u,y,i===3?1.231:1.658,1.672,2,i+level,trim,.016,true);
      if(i!==2)light(c,east,u,y,1.646,1.673,2,i*4+level,trim,.016,true);
    }
    for(const f of [north,south])for(const u of [2.725,8.23])light(c,f,u,y,1.612,1.654,2,Math.round(u)+level);
  }
  for(const f of [north,south]){
    const u=f.length/2;
    light(c,f,u,7.29,1.202,.657,1,1,metal);
    c.detail(b=>{
      for(let y=7.385;y<7.944;y+=.108)plane(b,f,u-.55,u+.55,y,y+.046,.095,zinc);
    });
  }
  const u=20.698,y=.438;
  slab(c,west,u-1.365,u+1.365,.529,6.501,-.081,.055,'#b8b3a4');
  panelDoor(c,west,u,y,1.649,2.319,.074,'#576667',true);
  light(c,west,u,3.068,1.746,2.221,3,3,trim,.093,true);
  steps(c,west,u,y,2.708,0,1.28,true);
  slab(c,west,u-1.643,u+1.643,2.869,2.973,-.056,1.913,'#687779');
  slab(c,west,u-1.684,u+1.684,2.958,3.029,-.097,1.976,'#a4aaa6');
  for(const x of [u-1.508,u+1.508])slab(c,west,x-.044,x+.044,-.842,2.872,1.722,1.812,metal);
  wallLamp(c,west,u+1.887,2.439);
  wallLamp(c,west,5.417,3.77);
  light(c,east,8.265,3.175,1.235,1.623,2,2);
  panelDoor(c,east,8.265,.362,1.201,2.171,0,'#68594f');
  steps(c,east,8.265,.362,1.753);
  for(const u of [5.728,11.53,18.319,21.889]){
    const d=u<6?-3.538:-4.817;
    slab(c,east,u-.32,u+.32,7.584,9.486,d-.583,d,'#938d82');
    slab(c,east,u-.39,u+.39,9.426,9.554,d-.638,d+.082,metal);
    face(c,east,u-.238,u+.238,9.139,9.347,d+.03,shadow);
  }
  mat(c,[[1498.99,4311.07],[1517.44,4313.58],[1516.875,4349.691],[1495.8,4343.316]],'#978f82',.084);
  mat(c,[[1516.891,4317.922],[1531.117,4318.39],[1531.226,4326.79],[1516.87,4326.406]],'#aba18e',.079);
  mat(c,rect(west,1.213,24.89,-.086,2.68),'#b1aa9a',.103);
  parked(c,[1502.68,4319.947],101,'#756961','vaz2107',.091);
  seat(c,west,16.809,.881,2.058,'#79654a');
  // Pipe pair across the passage to the separately mapped boiler house.
  for(const x of [4.633,5.132]){
    const p=north.point;
    pipe(c.b,[p(x,3.227,0),p(x,3.227,.743),p(x,4.386,1.483),p(x,4.386,8.313),p(x,2.857,9.253),p(x,2.857,10.137)],.121,zinc,7);
  }
  for(const d of [1.493,8.307]){
    const p=north.point;
    beam(c.b,p(4.164,4.197,d),p(5.677,4.197,d),.131,.129,metal);
    beam(c.b,p(4.222,-1.06,d),p(4.222,4.162,d),.127,.128,metal);
  }
}
