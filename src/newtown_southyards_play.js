// Yard equipment. The twin towers take their proportions from the local 2020
// installation photos. The dimensions of the seats and rungs are in metres.
import { beam, pipe, disc, shell } from './plant.js';
import { paint, tone, mix } from './newtown_forms.js';
import { obstacle, scuff } from './newtown_southyards_ground.js';

const sets=[
  ['#775335','#bd4f35','#dbad55','#477a83'],
  ['#44747a','#c25138','#edb73b','#386c9f'],
  ['#5e433b','#78537c','#edbc31','#91b53d'],
  ['#426290','#63905c','#daac55','#bf523d'],
].map(v=>v.map(paint));
const silver=paint('#c4c6bf'),steel=paint('#666b68'),tread=paint('#3f4142');
const sides=[-1,1];
const up=([x,y,z],h)=>[x,y+h,z];
const pin=(b,a,d,w,colour)=>beam(b,a,d,w,w,colour);

function fort(c,p,col,twin,v){
  const b=c.b,[frame,rail,gold,edge]=col,h=twin?1.36:v===0?1.19:1.45;
  const front=twin ? .52 : -.26,back=twin?-1.72:front;
  const left=back-.54,right=front+.54;
  for(const x of twin?[back,front]:[front]){
    const high=h+1.54;
    beam(b,p(x-.55,0,h-.065),p(x+.55,0,h-.065),1.11,.13,frame);
    for(const z of sides){
      const d=z*.5;
      for(const i of sides){
        const u=x+i*.50;
        pin(b,p.foot(u,d,-.11),p(u,d,high),.108,frame);
      }
      if(!twin||x===front||z<0){
        beam(b,p(x-.5,d,h+.45),p(x+.5,d,h+.45),.063,.75,edge);
        pin(b,p(x-.48,d,h+.96),p(x+.48,d,h+.96),.066,rail);
      }
      if(!twin){
        const tip=p(x,0,high+.53);
        b.face(p(x-.72,.72*z,high-.12),p(x+.72,.72*z,high-.12),tip,z>0?rail:edge);
        b.face(p(x+.72*z,-.72,high-.12),p(x+.72*z,.72,high-.12),tip,z>0?gold:rail);
        pin(b,p(x+.71*z,-.72,high-.12),p(x+.71*z,.72,high-.12),.074,frame);
        pin(b,p(x-.72,.71*z,high-.12),p(x+.72,.71*z,high-.12),.074,frame);
      }
    }
    c.detail(n=>{
      for(const z of sides){
        if(twin&&x===back&&z>0)continue;
        const q=z*.537;
        for(let k=0;k<3;k++){
          const u=x+(k-1)*.25;
          pin(n,p(u,q,h+.29),p(u,q,h+.55+.095*(k%2)),.078,gold);
        }
      }
    });
  }
  if(twin){
    // Leave both ends of the crawling tunnel open. Sleeves attach at the platforms.
    const x=back+.53,y=front-.53;
    pipe(b,[p(x,0,h+.454),p(y,0,h+.454)],.453,gold,14);
    for(const u of [x,y])pipe(b,[p(u-.07,0,h+.454),p(u+.07,0,h+.454)],.49,rail,14);
    for(const s of sides)pin(b,p.foot(back+s*.39,1.74,-.09),p(back+s*.39,.5,h+.1),.067,rail);
    for(let k=1;k<=6;k++){
      const rung=i=>mix(p.foot(back+i*.39,1.74),p(back+i*.39,.5,h+.1),k/7);
      pin(b,rung(-1),rung(1),.047,k%2?rail:gold);
    }
  }else{
    // Offset the climbing frame from the stair, to leave a clear run-up.
    for(const u of [-3.07,-1.61])pin(b,p.foot(u,-1.09,-.12),p(u,-1.09,h+.73),.089,frame);
    pin(b,p(-3.07,-1.09,h+.71),p(-1.61,-1.09,h+.71),.082,frame);
    pin(b,p(-3.07,-1.09,.23),p(-1.61,-1.09,.23),.069,frame);
    c.detail(n=>{
      for(let i=1;i<8;i++){
        const y=.23+(h+.48)*i/8;
        pin(n,p(-3.07,-1.09,y),p(-1.61,-1.09,y),.036,i%2?rail:edge);
      }
    });
  }
  // An inclined stair and two handrails. Bottom of stair and slide follow the local grade.
  const run=twin?1.33:1.29;
  const rack=(s,t)=>mix(p.foot(left-run,s*.4,.02),p(left,s*.4,h-.07),t);
  for(const s of sides){
    pin(b,p.foot(left-run,.4*s,-.08),rack(s,1),.115,frame);
    pin(b,rack(s,0),up(rack(s,0),.63),.065,rail);
    pin(b,up(rack(s,0),.63),up(rack(s,1),.84),.061,rail);
  }
  for(let k=1;k<=7;k++)beam(b,rack(-1,k/7),rack(1,k/7),.194,.075,k%2?gold:rail);
  const bottom=right+(twin?2.11:2.39);
  const slide=[p(right,0,h-.027),p(right+.21,0,h-.094),p.foot(bottom,0,.346),p.foot(bottom+.26,0,.24),p.foot(bottom+.55,0,.22)];
  for(let k=1;k<slide.length;k++)beam(b,slide[k-1],slide[k],.675,.055,silver);
  for(const s of sides){
    const side=slide.map(([x,y,z])=>{
      const v=p(0,s*.34,.098),o=p(0,0);
      return [x+v[0]-o[0],y+.098,z+v[2]-o[2]];
    });
    for(let k=1;k<side.length;k++)beam(b,side[k-1],side[k],.065,.237,rail);
    pin(b,p.foot(bottom,s*.305,-.13),p.foot(bottom,s*.305,.34),.073,frame);
    pin(b,p(right,s*.37,h+.79),up(side[1],.072),.064,edge);
  }
  obstacle(c,p,left-run,right,-.47,.47);
  obstacle(c,p,right,bottom+.52,-.33,.33);
  scuff(c.sand,p,bottom+.365,0,.356,.534,'#bda481');
  scuff(c.sand,p,left-run,.054,.482,.672,'#bda481');
}

function swings(c,p,[col,trim,gold,edge],v){
  const b=c.b,h=v===1?2.28:2.47;
  for(const s of sides){
    for(const d of sides)pin(b,p.foot(s*1.54,d*1.02,-.16),p(s*1.54,0,h),.093,col);
    pin(b,p(s*1.54,-.69,h*.4),p(s*1.54,.69,h*.4),.062,trim);
    obstacle(c,p,s*1.54-.063,s*1.54+.063,-.98,.98);
  }
  pin(b,p(-1.68,0,h),p(1.68,0,h),.123,trim);
  for(const s of sides){
    const u=.705*s;
    scuff(c.sand,p,u,0,.495,1.064,'#b99e78');
    const level=p.foot(u,0,.456)[1]-p(0,0)[1];
    for(const d of sides){
      const x=u+d*.261;
      pin(b,p(x,0,level),p(x,0,h),.023,steel);
      pin(b,p(x-.05,0,h-.042),p(x+.05,0,h-.042),.147,gold);
      if(v>1&&s>0)pin(b,p(x,-.14,level+.258),p(x,.16,level+.258),.044,trim);
    }
    beam(b,p(u-.293,0,level),p(u+.293,0,level),.285,.072,s<0?edge:gold);
    if(v>1&&s>0)beam(b,p(u-.28,-.126,level+.18),p(u+.28,-.126,level+.18),.058,.29,trim);
  }
}

function sandbox(c,p,[timber,rail,gold,edge],v){
  const b=c.b;
  for(let i=0;i<4;i++){
    const x=i%2?1.04:-1.04,z=i<2?-1.04:1.04;
    const dx=i===0||i===3?-x:x,dz=i===0||i===3?z:-z;
    const col=[rail,timber,edge,gold][i];
    beam(b,p.foot(x,z,.106),p.foot(dx,dz,.106),.088,.31,col);
    beam(b,p.foot(x,z,.276),p.foot(dx,dz,.276),.216,.045,timber);
    b.face(p.foot(x,z,.172),p.foot(dx,dz,.172),p.foot(0,0,.23),paint('#d6bd89'));
  }
  if(v===2||v===3){
    const [x,y,z]=p(0,0);
    pin(b,p.foot(0,0,.13),p(0,0,2.04),.109,timber);
    shell(b,x,z,y+1.91,y+2.41,.91,0,rail,8);
    shell(b,x,z,y+1.85,y+1.91,.91,.91,gold,8);
  }
}

function teeter(c,p,[frame,rail,gold,edge]){
  const b=c.b;
  for(const s of sides)pin(b,p.foot(0,s*.153,-.08),p(0,s*.153,.692),.136,frame);
  const lo=p.foot(-1.43,0,.489),hi=p.foot(1.43,0,.649),centre=mix(lo,hi,.5);
  beam(b,lo,hi,.159,.156,rail);
  const h=centre[1]-p(0,0)[1];
  pin(b,p(0,-.25,h),p(0,.25,h),.156,frame);
  for(const s of sides){
    const y=(s<0?lo:hi)[1]-p(0,0)[1];
    beam(b,p(1.11*s,0,y+.092),p(1.5*s,0,y+.092),.325,.066,edge);
    pin(b,p(s*.905,0,y+.008),p(s*.905,0,y+.43),.066,gold);
    pin(b,p(s*.905,-.2,y+.43),p(s*.905,.2,y+.43),.068,gold);
    pin(b,p(1.32*s,0,y),p(1.32*s,0,y-.253),.172,tread);
  }
}

function carousel(c,p,[frame,rail,gold,edge]){
  const b=c.b,[x,y,z]=p(0,0);
  shell(b,x,z,y+.17,y+.27,.928,.93,rail,18);
  disc(b,x,z,y+.27,.93,frame,18);
  pin(b,p.foot(0,0,-.06),p(0,0,1.01),.145,frame);
  disc(b,x,z,y+.957,.252,gold,12);
  for(const s of sides){
    for(const d of sides){
      const u=.59*s,v=.47*d;
      pin(b,p(u,v,.26),p(u,v,.89),.052,edge);
      pin(b,p(.03*d,.03*s,.9),p(u,v,.9),.056,edge);
    }
    beam(b,p(.59*s,-.46,.509),p(.59*s,.46,.509),.281,.074,gold);
    beam(b,p(.71*s,-.46,.79),p(.71*s,.46,.79),.07,.27,rail);
  }
}

function rider(c,p,[frame,rail,gold,edge]){
  const b=c.b,[x,y,z]=p(0,0);
  shell(b,x,z,y+.028,y+.413,.118,.11,steel,8);
  for(const h of [.12,.23,.34])shell(b,x,z,y+h,y+h+.059,.151,.148,tread,8);
  beam(b,p(-.44,0,.482),p(.32,0,.482),.279,.117,frame);
  for(const s of sides){
    const u=.151*s;
    beam(b,p(-.48,u,.585),p(.414,u,.585),.058,.259,edge);
    beam(b,p(.18,u,.584),p(.358,u,1.044),.061,.283,rail);
    beam(b,p(.29,u,.954),p(.62,u,.914),.061,.236,rail);
    // Squared muzzle and eyes painted on both panels.
    b.quad(p(.398,u*1.21,.967),p(.46,u*1.21,.967),p(.46,u*1.21,1.03),p(.398,u*1.21,1.03),tread);
  }
  pin(b,p(.26,-.26,.886),p(.26,.26,.886),.047,gold);
  pin(b,p(.23,-.25,.376),p(.23,.25,.376),.052,steel);
}

function bars(c,p,[frame,rail,gold]){
  const b=c.b;
  for(let i=0;i<4;i++){
    const u=-2.17+i*1.43,h=[1.31,1.8,2.36,2.36][i];
    pin(b,p.foot(u,0,-.12),p(u,0,h+.087),.084,frame);
    pin(b,p(u,0,h-.06),p(u,0,h+.088),.093,gold);
    if(i<3)pin(b,p(u,0,h),p(u+1.43,0,h),.043,rail);
  }
  for(let j=1;j<8;j++){
    const x=.69+j*.18;
    pin(b,p(x,0,2.35),p(x,0,2.1),.031,rail);
  }
  pin(b,p(.69,0,2.1),p(2.135,0,2.1),.041,gold);
}

function gym(c,p){
  const b=c.b,blue=paint('#326daf'),lime=paint('#d8c342');
  // Outdoor air walker with a fixed handgrip, two pivoting foot plates and a waist twister.
  for(const s of sides){
    const x=-.596+s*.614;
    pin(b,p.foot(x,0,-.07),p(x,0,1.276),.104,blue);
    pin(b,p(x,0,1.26),p(x,.445,1.39),.067,blue);
    pin(b,p(x,0,1.125),p(-.596+.318*s,0,.235),.067,blue);
    beam(b,p(-.596+.318*s,-.05,.201),p(-.596+.318*s,.216,.201),.238,.087,lime);
  }
  pin(b,p(-1.21,.445,1.39),p(.018,.445,1.39),.066,lime);
  pin(b,p.foot(1.005,.369,-.08),p(1.005,.369,1.164),.105,blue);
  pin(b,p(.625,.369,1.164),p(1.383,.369,1.164),.072,lime);
  const [x,y,z]=p.foot(1.005,-.059);
  shell(b,x,z,y-.037,y+.158,.208,.223,blue,10);
  disc(b,x,z,y+.167,.216,tone(steel,.76),10);
}

export function playground(c,p,type,v){
  const colours=sets[v];
  switch(type){
    case 'ship':case 'tower':return fort(c,p,colours,type==='ship',v);
    case 'swings':return swings(c,p,colours,v);
    case 'dune':return sandbox(c,p,colours,v);
    case 'spinner':return carousel(c,p,colours);
    case 'teeter':return teeter(c,p,colours);
    case 'horse':return rider(c,p,colours);
    case 'bars':return bars(c,p,colours);
    case 'workout':return gym(c,p);
  }
}
