// The timber and machine yards, warehouses and animal sheds at Nikiforovo.
// Plans, roof breaks, surface colours and truss positions come from imagery.
// The choice of door and window fittings where hidden is approximate.
import {plane,block} from './architecture.js';
import {beam,disc,shell} from './plant.js';
import {col,skin,window,steps} from './ne_pol_houses.js';
import {
  grid,site,body,roof,volume,door,roundel,logEnds,
  oak,timber,stone,metal,slate,zinc,shadow,ivory,charcoal
} from './west_nikif_shapes.js';

const rust=col('#794c39'),redwood=col('#854b33'),iron=col('#434748'),
  steel=col('#69808c'),weathered=col('#9d9180'),pane=col('#48565c');

function doubleGate(c,f,u,y,w,h,paint,frame=iron,glass=false){
  const l=u-w/2,r=u+w/2,top=y+h;
  block(c.detail,f,l-.117,r+.117,y-.164,top+.129,-.04,.065,col(frame));
  skin(c.boards,f,l,r,y-.116,top,.077,paint,2.4,3.2);
  plane(c.detail,f,u-.023,u+.023,y-.104,top,.094,iron);
  for (const side of [-1,1]){
    const a=u+side*.058,b=u+side*(w*.5-.089),edge=side*w*.5;
    beam(c.detail,f.point(a,top-.111,.103),f.point(b,y+.133,.103),.064,.066,col(frame));
    for(const k of [.14,.86]){
      const v=y+h*k;
      plane(c.fine,f,u+edge-.195,u+edge+.195,v-.054,v+.054,.13,iron);
    }
    if(glass){
      const t=u+side*w*.25;
      plane(c.detail,f,t-.691,t+.691,top-.838,top-.317,.158,metal);
      plane(c.detail,f,t-.654,t+.654,top-.797,top-.361,.168,pane);
      plane(c.detail,f,t-.031,t+.031,top-.797,top-.361,.18,zinc);
    }
    block(c.fine,f,a-.027,a+.027,y+.89,y+1.21,.126,.18,metal);
  }
}

function truss(c,s,u,high,rise,paint) {
  const {p,d}=s,m=d*.5;
  const base=v=>p(u,v,high);
  const upper=v=>p(u,v,high+(1-Math.abs(v/m-1))*rise);
  for(const v of [.1,d-.1]){
    beam(c.b,p(u,v,s.bottom),base(v),.19,.19,paint);
    beam(c.b,base(v),upper(m),.133,.164,paint);
  }
  beam(c.b,base(.1),base(d-.1),.136,.151,paint);
  beam(c.detail,base(m),upper(m),.12,.125,paint);
  for(const v of [m*.52,m*1.48])beam(c.detail,base(m),upper(v),.084,.09,paint);
}

function steelFrame(c,b) {
  const s=site(c,b),{p,w,d}=s,paint=col(b.roof);
  for(let i=0;i<6;i++)truss(c,s,.128+i*(w-.256)/5,b.height,1.661,paint);
  for(const v of [.11,d-.11]){
    const g=s.level(w/2,v);
    volume(s,[0,w,v-.093,v+.093],s.bottom,g+.178,stone);
    beam(c.b,p(0,v,b.height),p(w,v,b.height),.111,.148,rust);
    beam(c.detail,p(w*.59,v,b.height),p(w*.793,v,.24),.064,.071,rust);
  }
  beam(c.b,p(0,d/2,b.height+1.661),p(w,d/2,b.height+1.661),.117,.14,paint);
}

// Only the low strips and scattered wall stubs of these old enclosures
// survive on the aerial views. Step the strips up the ground contours.
function footing(c,b) {
  const s=site(c,b),fs=s.fs(s.dims);
  const small=b.id==='nikif-n-267';
  for(const [i,f] of fs.entries()){
    const count=small?1:Math.ceil(f.length/4.96);
    for(let j=0;j<count;j++){
      const a=f.length*j/count,l=f.length*(j+1)/count;
      const level=u=>{const [x,y,z]=f.point(u,0);return c.at(x,z)-y;};
      const base=Math.min(level(a),level(l))-.24,top=level((a+l)*.5);
      const intact=small||(i*3+j*5)%8>2;
      block(c.b,f,a,l,base,top+b.height*(intact?1:.44),-.281,0,small?col(b.roof):weathered);
      if(!small&&intact&&(j+i)%3===1){
        block(c.detail,f,a+.018,a+.53,top+.229,top+.766,-.33,-.063,col('#a18f78'));
        block(c.fine,f,a+.145,a+.171,top+.756,top+1.012,-.181,-.154,rust);
      }
    }
  }
  if(small)volume(s,[s.w*.36,s.w*.36+.24,0,s.d],s.bottom,.257,stone);
}

function stack(c,x,z,a,len,d,layers) {
  const s=grid(c,x,z,a,c.at(x,z)),l=-len/2;
  const logs=Math.floor(d/.245);
  const m=logs*.126;
  const ends=[s.line(l,m,l,-m),s.line(-l,-m,-l,m)];
  for(let j=0;j<layers;j++){
    const h=.133+.214*j;
    for(let i=0;i<logs-j;i++){
      const v=.251*(i-(logs-j-1)*.5),extra=((i+j)%3)*.058;
      if(i&&i+1<logs-j&&j+1<layers)continue;
      const color=[oak,timber,redwood][(i+2*j)%3];
      beam(c.detail,s.p(l-extra,v,h),s.p(-l+extra,v,h),.243,.218,color);
    }
    for(const f of ends)for(let i=0;i<logs-j;i++){
      const q=.251*(i-(logs-j-1)*.5),d=((i+j)%3)*.058;
      roundel(c.fine,f,m+q,h,d+.012,.116,'#dab686',7);
    }
  }
  for(const f of ends)plane(c.detail,f,.03,2*m-.03,-.087,.22*layers-.098,-.064,oak);
}

function frame(c,b){
  const s=site(c,b),{w,d}=s;
  const fs=body(s,s.dims,b.height,b.roof,'log',.228,stone);
  logEnds(c,fs,.226,b.height,.119,oak,'#dacbae');
  for(const f of fs)block(c.b,f,0,f.length,b.height-.144,b.height,-.225,.036,timber);
  volume(s,[.11,w-.11,.11,d-.11],s.bottom,.208,weathered);
  for(const u of [.118,w*.552,w-.118]){
    beam(c.b,s.p(u,.03,b.height+.08),s.p(u,d-.034,b.height+.08),.151,.16,timber);
  }
  for(const args of [[-36742,10360,21,6.1,2.21,4],[-36722,10318,32,5.98,1.97,3],[-36719,10286,-33,6.37,1.71,3]]){
    stack(c,...args);
  }
}

function machineHall(c,b){
  const left=b.id.endsWith('-161'),right=b.id.endsWith('-163');
  const s=site(c,b,0,c.at(-36354.19,9756.9));
  const {w,d}=s;
  const fs=body(s,s.dims,b.height,b.wall,'brick',.57,'#8b8173');
  const skip=left?[1]:right?[0]:[0,1];
  roof(s,s.dims,b.height,2.937,b.roof,{over:.338,endOver:.027,
    gable:'#ad9073',skip,seam:1.06,fascia:metal});
  const count=left?7:right?5:4;
  for(const [i,f] of [fs[0],fs[2]].entries()){
    const bay=w/count;
    for(let j=0;j<count;j++){
      const a=j*bay,m=a+bay/2;
      block(c.detail,f,a+.028,a+.336,.114,b.height,-.111,.141,col('#b09d83'));
      if(i===0&&(j%3!==1||right)){
        const hue=['#46534f','#684d3f','#6e7a7b','#705444'][j%4];
        doubleGate(c,f,m,.108,4.07,4.16,hue,metal,j%2===0);
      }else{
        window(c,f,m,2.137,3.157,1.738,3+j,{trim:'#c4c1b3',sashes:4});
        if(j===1)plane(c.detail,f,m-.033,m+.033,2.12,3.91,.096,iron);
      }
    }
    block(c.detail,f,0,w,b.height-.411,b.height-.254,.041,.131,zinc);
  }
  if(left||right){
    const f=fs[left?3:1];
    doubleGate(c,f,d*.52,.114,4.4,4.26,right?slate:'#554a37',metal,true);
    for(const t of [d*.209,d*.83])window(c,f,t,2.11,2.711,1.748,3,{trim:'#c6c9c3',sashes:4});
    block(c.detail,f,d*.5-.883,d*.5+.883,b.height+.301,b.height+1.237,.061,.128,charcoal);
    for(let j=0;j<5;j++)plane(c.fine,f,d*.5-.899,d*.5+.899,b.height+.348+j*.176,b.height+.43+j*.176,.135,weathered);
  }
}

function oldBarn(c,b){
  const s=site(c,b),{w,d,p}=s;
  const fs=body(s,s.dims,b.height,b.wall,'boards',.357,'#766e60');
  const cuts=[-.32,w*.256,w*.737,w+.32];
  for(let j=0;j<3;j++){
    const l=cuts[j],r=cuts[j+1],fill=[b.roof,'#b5bfbe','#995a4c'][j];
    roof(s,[l,r,0,d],b.height,b.rise,fill,{
      over:.366,endOver:0,skip:j===0?[1]:j===2?[0]:[0,1],
      fascia:'#754737',gable:'#907455',seam:1.18});
  }
  for(const i of [0,2]){
    const f=fs[i];
    for(let j=0;j<12;j++){
      const a=w*j/12;
      block(c.detail,f,a+.03,a+.213,s.bottom,b.height,-.15,.132,oak);
      const t=a+w/24;
      if(j===3||j===9)doubleGate(c,f,t,.11,3.119,3.02,oak,shadow);
      else window(c,f,t,2.214,1.297,.628,j+i,{trim:'#b5a589'});
    }
  }
  for(const i of [1,3]){
    doubleGate(c,fs[i],d*.5,.113,3.956,3.621,oak,charcoal);
    plane(c.detail,fs[i],d*.5-.599,d*.5+.599,b.height+.511,b.height+1.281,.353,shadow);
  }
  for(const u of [5.81,w-3.15])volume(s,[u,u+.644,d*.5-.32,d*.5+.316],b.height+b.rise-.143,b.height+b.rise+.741,metal);
}

function sawmill(c,b){
  const s=site(c,b),{w,d}=s;
  const fs=body(s,s.dims,b.height,'#9f7755','boards',.393,stone);
  roof(s,s.dims,b.height,2.406,b.roof,{over:.52,fascia:oak,gable:'#996e4c',seam:.931});
  for(const i of [0,2]){
    const f=fs[i];
    doubleGate(c,f,w*.445,.077,4.921,4.025,'#654937',iron);
    for(const k of [.126,.791,.914])window(c,f,w*k,2.26,1.173,1.4,i+3,{trim:'#bfb6a5'});
    if(i===2)door(c,f,w*.853,.128,1.041,1.964,'#735341','#b9aa8d');
  }
  for(const i of [1,3])for(const t of [.221,.5,.784])window(c,fs[i],d*t,2.26,2.01,1.4,i,{sashes:3});
  for(const a of [[-36675,9003,-17.91,6.333,3.27,6],[-36667,8976,-17.84,6.477,3.28,6],
    [-36680,8942,-17.84,6.9,3.317,6],[-36727,9030,-17.9,6.317,2.81,5],[-36774,9132,-34,5.967,2.4,5]])stack(c,...a);
}

function boiler(c,b){
  const s=site(c,b),{w,d,p}=s;
  const fs=body(s,s.dims,b.height,b.wall,'brick',.409,stone);
  roof(s,s.dims,b.height,1.513,b.roof,{along:1,over:.319,gable:'#bcb3a4',fascia:metal});
  const f=fs[3];
  doubleGate(c,f,4.8,.103,3.44,3.6,steel);
  door(c,f,9.548,.284,.98,2.11,iron,zinc);
  steps(c,f,9.548,.284,1.45,1.48,{landing:.87});
  for(const t of [12.218,15.61,19.095])window(c,f,t,1.559,2.184,1.923,4,{sashes:3});
  for(const t of [2.66,7.16,11.8,16.29,19.53])window(c,fs[1],t,1.555,1.829,1.941,3,{sashes:3});
  for(const i of [0,2])window(c,fs[i],w*.5,2.04,2.808,1.452,2+i,{sashes:4});
  const u=w-1.39,v=d-3.381,[x,z]=s.q(u,v),h=s.y+15.631;
  shell(c.b,x,z,s.y+4.183,h,.481,.361,iron,12);
  for(let k=0;k<6;k++){
    const r=.428-.016*k,y=s.y+6.691+1.68*k;
    shell(c.detail,x,z,y,y+.115,r+.054,r+.054,metal,12);
  }
  shell(c.b,x,z,h-.336,h,.438,.434,rust,12);
  disc(c.b,x,z,h+.011,.355,shadow,12);
  for(const t of [u-.182,u+.182])beam(c.detail,p(t,v+.462,5.2),p(t,v+.462,15.81),.047,.045,metal);
  for(let i=0;i<31;i++)beam(c.fine,p(u-.191,v+.463,5.712+.327*i),p(u+.191,v+.463,5.712+.327*i),.036,.036,metal);
}

function shelter(c,b){
  const s=site(c,b,2),{w,d,p}=s;
  const fs=body(s,s.dims,2.216,'#a2a698','boards',.17,stone,[0]);
  const points=[p(-.168,-.419,2.542),p(w+.168,-.419,2.542),p(w+.168,d+.177,2.237),p(-.168,d+.177,2.237)];
  c.slate.quad(...points,col(b.roof),[[0,0],[1.74,0],[1.74,1.34],[0,1.34]]);
  for(let j=0;j<4;j++)beam(c.b,points[j],points[(j+1)%4],.116,.108,metal);
  for(const t of [.074,w-.074])beam(c.b,p(t,.119,s.bottom),p(t,.119,2.497),.118,.137,steel);
  for(const i of [1,3]){
    const f=fs[i];
    c.b.face(f.point(0,2.213),f.point(d,2.213),f.point(i===1?0:d,2.493),weathered);
  }
  volume(s,[0,w,0,d],s.bottom,.103,stone);
  for(const u of [.744,w*.5,w-.744])volume(s,[u-.064,u+.064,d-.644,d-.258],.056,.519,metal,c.detail);
  for(let j=0;j<3;j++){
    volume(s,[.44,w-.44,d-.751+j*.154,d-.605+j*.154],.52,.588,redwood,c.detail);
  }
}

// Corrugated half-cylinder. The sill follows the concrete perimeter and
// the wide paired doors open on both straight end walls.
function arch(c,b){
  const s=site(c,b,b.front===1?0:1),{w,d,p}=s;
  const color=col(b.roof),r=d*.5,h=.427,rise=b.height-h,n=16;
  const fs=s.fs(s.dims);
  for(const f of fs)skin(c.plaster,f,0,f.length,s.bottom,h,0,stone);
  const section=(x,i,delta=0)=>p(x,r-(r+delta)*Math.cos(i*Math.PI/n),h+(rise+delta)*Math.sin(i*Math.PI/n));
  const arc=Math.PI*(rise+r)/(2*n*3.15),length=w/3.15;
  for(let i=0;i<n;i++){
    const j=i+1;
    c.metal.quad(section(0,i),section(w,i),section(w,j),section(0,j),color,
      [[0,arc*i],[length,arc*i],[length,arc*j],[0,arc*j]]);
    for(const x of [0,w]){
      c.b.face(p(x,r,h),section(x,i),section(x,j),col(b.wall));
      beam(c.b,section(x,i,.019),section(x,j,.019),.177,.122,color);
    }
    for(let x=3.63;x<w;x+=3.63){
      const a=section(x-.051,i,.012),b=section(x+.051,i,.012);
      c.detail.quad(a,b,section(x+.051,j,.012),section(x-.051,j,.012),steel);
    }
  }
  for(const f of [fs[1],fs[3]]){
    doubleGate(c,f,r,.114,4.736,4.181,'#396087',metal,true);
    door(c,f,r-3.42,.128,1.085,2.187,'#53636c',zinc);
    plane(c.detail,f,r-.641,r+.641,4.83,5.616,.057,iron);
    for(let j=0;j<4;j++)plane(c.fine,f,r-.643,r+.643,4.879+j*.192,4.987+j*.192,.067,zinc);
  }
}

function dairy(c,b){
  const [x,z]=b.p.reduce(([x,z],[a,t])=>[x+a*.25,z+t*.25],[0,0]);
  const s=site(c,b,0,c.at(x,z)),{w,d,p}=s;
  const link=b.custom.startsWith('dairyLink'),centre=b.custom==='dairyCentre',h=b.height;
  const fs=body(s,s.dims,h,b.wall,'plaster',.701,'#8b8982',link?[1,3]:[]);
  roof(s,s.dims,h,b.rise,b.roof,{along:b.ridge,over:.55,endOver:link?.088:.57,skip:link?[0,1]:[],
    fascia:'#8f99aa',gable:'#c8d2d1',material:'metal',seam:link?0:4.494});
  const max=h+b.rise;
  if(link){
    for(const i of [0,2]){
      const f=fs[i];
      door(c,f,1.639,.183,1.321,2.196,'#526881',steel);
      for(const t of [.474,.781])window(c,f,t*w,1.478,2.079,1.298,2+i,{trim:ivory,sashes:3});
    }
    return;
  }
  for(const i of [0,2]){
    const f=fs[i];
    for(const t of centre?[.5]:[.183,.50,.817]){
      doubleGate(c,f,w*t,.175,centre?4.2:4.757,h-.984,'#47658c',metal,true);
    }
    const fields=centre?[[.089,.267],[.733,.911]]:[[.276,.411],[.589,.724]];
    for(const [left,right] of fields){
      const a=left*w,z=right*w;
      plane(c.b,f,a,z,h-2.262,h-.961,.021,pane);
      for(let j=0;j<=4;j++){
        const u=a+(z-a)*j/4;
        plane(c.detail,f,u-.044,u+.044,h-2.287,h-.936,.036,ivory);
      }
    }
    for(const t of [.072,.927]){
      block(c.detail,f,w*t-.08,w*t+.08,.278,h,-.04,.134,zinc);
    }
    block(c.b,f,0,w,h-.106,h+.076,-.03,.16,steel);
    plane(c.detail,f,w*.443,w*.557,h+.281,h+(centre?.904:1.521),.077,metal);
  }
  for(const i of [1,3]){
    const f=fs[i],bayCount=Math.round(d/5.857),pitch=d/bayCount;
    for(let j=0;j<bayCount;j++){
      const a=j*pitch,l=a+.339,r=a+pitch-.096;
      block(c.detail,f,a+.066,a+.289,.41,h,-.06,.148,col('#c8c6b3'));
      const linked=(b.custom==='dairyWest'&&i===1)||(b.custom==='dairyEast'&&i===3)||centre;
      const v=i===1?a+pitch/2:d-a-pitch/2;
      if(linked&&v>(centre?40:63)&&v<(centre?67:95))continue;
      plane(c.b,f,l,r,1.765,h-.556,.043,centre?steel:pane);
      for(const fraction of [.24,.5,.76]){
        const y=1.765+(h-2.32)*fraction;
        plane(c.detail,f,l,r,y-.031,y+.031,.073,zinc);
      }
      plane(c.detail,f,(l+r)*.5-.044,(l+r)*.5+.044,1.766,h-.556,.077,zinc);
    }
  }
  const k=centre?.681:1.127,side=centre?7.4:6.8,m=w*.5;
  volume(s,[m-k,m+k,side,d-side],max-.331,max+.377,'#b5c8cf');
  for(const t of [-1,1]){
    const u=m+t*k;
    c.detail.quad(p(u+t*.015,side,max-.069),p(u+t*.015,d-side,max-.069),p(u+t*.015,d-side,max+.216),p(u+t*.015,side,max+.216),slate);
    for(let v=side;v<=d-side;v+=3.22)beam(c.fine,p(u,v,max-.119),p(u,v,max+.287),.055,.057,zinc);
  }
  roof(s,[m-k,m+k,side,d-side],max+.362,.217,'#dae1df',{along:1,over:.198,fascia:zinc,gable:zinc,edge:.071});
}

export const workshops={footing,machineHall,boiler,shelter,sawmill,oldBarn,steelFrame,frame,arch,
  dairyWest:dairy,dairyEast:dairy,dairyCentre:dairy,dairyLinkW:dairy,dairyLinkE:dairy};
