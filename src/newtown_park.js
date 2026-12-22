// Сивкова, северная сторона входа в «Ермак». Снимки 2013 года с востока
// и из парка, 2019 года со двора СЭС. Планы кровель согласованы с ортофото.
// Участки, попадающие за деревья и за хозяйственный двор, реконструированы.
import { frame } from './lyamino.js';
import { block, plane, windowAt, doorAt, wallFrame } from './architecture.js';
import { beam, disc, shell } from './plant.js';
import { paint, tone, pad, rect, solid, levels, gable, drain, shaft, metal, trim, zinc, glass, xz, steps } from './newtown_forms.js';
import { entry, light, board } from './newtown_shops.js';
import { clubArt, letters } from './newtown_shops_signs.js';
import { gate, row } from './newtown_garages.js';

const cream=paint('#ead9b3'),rose=paint('#e9c7be'),green=paint('#3c7064'),red=paint('#993a2e'),iron=paint('#463c39');
function archedHood(b,f,u,y,width,reach,col){
  const r=width/2,at=(a,d)=>f.point(u+r*Math.cos(a),y+.37*r*Math.sin(a),d);
  for(let i=0;i<10;i++){
    const a=i*Math.PI/10,t=a+Math.PI/10;
    b.quad(at(a,.055),at(t,.055),at(t,reach),at(a,reach),col);
    beam(b,at(a,reach),at(t,reach),.042,.058,iron);
  }
  for(const x of [u-r,u+r]){
    beam(b,f.point(x,y-.55,.07),f.point(x,y,reach*.83),.048,.041,iron);
    beam(b,f.point(x,y,.016),f.point(x,y,reach),.061,.067,iron);
  }
}

function club(c,R){
  const {b,at}=c;
  // The low wing and east porch share the original stepped footprint.
  const Y=levels(at,R).base,p=frame(R[0],95.13,Y);
  const W=23.39,D=18.87,L=8.74,A=13.46;
  const [north,east,south,step,end,west]=solid(c,R,Y,3.56,rose,'plaster',.4,'#918474');
  const head=rect(p,1.46,18.96,0,A),up=solid(c,head,Y,6.52,cream,'plaster',3.56,cream,3.49);
  gable(c,head,Y,6.52,1.92,green,cream,0,0,.44);
  for(let j=0;j<4;j++){
    const f=up[j];
    block(b,f,-.023,f.length+.024,3.48,3.61,-.061,.086,trim);
    for(let y=3.75;y<6.44;y+=.204)plane(b,f,0,f.length,y,y+.016,.01,paint('#baa987'));
  }
  // Shallow green roofs of the wings.
  const lean=(x0,x1,q0,q1,y0,y1,returns=[x0,x1])=>{
    b.quad(p(x0,q0,y0),p(x1,q0,y0),p(x1,q1,y1),p(x0,q1,y1),green);
    for(let x=x0+.28;x<=x1;x+=.72)beam(b,p(x,q0,y0),p(x,q1,y1),.04,.061,tone(green,.68));
    for(const x of returns){
      b.face(p(x,q0,y0),p(x,q1,y1),p(x,q0,y1),rose);
      beam(b,p(x,q0,y0),p(x,q1,y1),.109,.173,trim);
    }
    beam(b,p(x0,q1,y1),p(x1,q1,y1),.112,.158,trim);
  };
  lean(L,W+.31,A-.09,D+.34,5.07,3.55,[W+.31]);
  lean(1.42,L+.21,A,22.13,5.07,3.52,[L+.21]);
  lean(-.23,L+.27,21.93,24.94,3.89,3.57);
  b.quad(p(18.92,A,3.53),p(W,A,3.53),p(W,A,5.05),p(18.92,A,5.05),red);
  b.quad(p(-.26,-.25,3.61),p(1.46,-.25,4.69),p(1.46,22.12,4.69),p(-.26,22.12,3.61),green);
  for(const q of [.02,21.89])b.face(p(0,q,3.54),p(1.46,q,4.65),p(1.46,q,3.54),rose);
  b.quad(p(1.46,A,3.5),p(1.46,22.12,3.5),p(1.46,22.12,4.68),p(1.46,A,4.68),rose);
  shaft(c,end,end.length*.39,2.96,.67,2.02,-3.02,'#a16950');
  // Open covered veranda with its own steel posts, railing and red parapet.
  block(b,east,-.1,A,3.4,3.62,-4.57,.12,rose);
  const rail=(f,u0,u1,d)=>{
    block(b,f,u0,u1,3.61,4.33,d-.09,d,red);
    for(let a=u0+.05;a<u1-.098;a+=.23)beam(b,f.point(a,3.62,d+.04),f.point(a+.084,4.55,d+.04),.027,.028,iron);
    for(const y of [3.68,4.55])block(b,f,u0,u1,y,y+.052,d,d+.07,iron);
    c.detail(n=>{
      for(let a=u0+.271;a<u1-.025;a+=.46){
        beam(n,f.point(a,3.673,d+.079),f.point(a-.212,4.085,d+.079),.019,.023,iron);
        beam(n,f.point(a-.212,4.085,d+.079),f.point(a+.04,4.577,d+.079),.019,.023,iron);
      }
    });
  };
  rail(east,0,A,.045);
  for(const q of [0,A]){
    const r=wallFrame(xz(p(18.94,q,0)),xz(p(W,q,0)),Y);
    rail(r,0,W-18.94,0);
  }
  b.quad(p(18.79,-.29,6.12),p(W+.4,-.29,5.88),p(W+.4,A+.29,5.88),p(18.79,A+.29,6.12),red);
  for(let i=0;i<=8;i++){
    const q=.05+(A-.1)*i/8;
    if(i%2===0)beam(b,p(W-.055,q,3.52),p(W-.055,q,5.91),.085,.095,iron);
    beam(b,p(18.87,q,6.077),p(W+.4,q,5.85),.067,.08,iron);
  }
  beam(b,p(W+.39,-.31,5.884),p(W+.39,A+.3,5.884),.124,.13,iron);
  // Burgundy lining behind the veranda, exposed rafter ends and the small
  // louvred vent under the peak are distinct in the east view of the club.
  plane(b,up[1],0,A,3.61,6.074,.036,paint('#8a3d35'));
  plane(b,up[1],A/2-.524,A/2+.524,7.241,7.955,.054,paint('#746553'));
  c.detail(n=>{
    for(let j=0;j<6;j++)plane(n,up[1],A/2-.51,A/2+.51,7.268+j*.115,7.356+j*.115,.081,cream);
    for(let j=0;j<8;j++){
      const u=.566+j*1.769;
      beam(n,east.point(u,3.543,.034),east.point(u,3.293,.32),.039,.038,iron);
      block(n,east,u-.071,u+.071,3.246,3.368,.266,.376,iron);
      plane(n,east,u-.051,u+.051,3.263,3.341,.384,cream);
    }
  });
  for(const u of [2.16,5.73,8.92])light(c,up[1],u,4.25,1.79,1.38,2,3,red);
  doorAt(b,up[1],11.66,3.57,.98,2.18,.089,red,iron);
  // Lettering is specific to the panorama of the club in 2013.
  clubArt(c,east,5.12,7.1,true);
  clubArt(c,east,15.38,5.35,false);
  const porch=entry(c,east,10.91,.35,1.51,2.26,'#765342',0,false);
  archedHood(b,east,10.91,2.78,3.13,1.45,paint('#8e6153'));
  for(const u of [9.62,12.17]){
    beam(b,east.point(u,-.18,1.29),east.point(u,2.91,1.29),.068,.057,iron);
    for(const y of [porch+.068,porch+.668])beam(b,east.point(u,y,.04),east.point(u,y,1.283),.044,.047,iron);
    c.detail(n=>{
      for(let i=0;i<6;i++){
        const d=.147+.196*i;
        beam(n,east.point(u,porch+.076,d),east.point(u,porch+.329,d+.089),.023,.025,iron);
        beam(n,east.point(u,porch+.329,d+.089),east.point(u,porch+.669,d),.023,.025,iron);
      }
    });
  }
  board(c,east,9.768,2.088,.014,.385);
  // The masonry plinth changes from concrete to brick at the entrance.
  for(let i=0;i<3;i++)plane(b,east,0,east.length,.016+i*.144,.031+i*.144,.028,paint('#8e745f'));
  const box=6.526,[bx,by,bz]=east.point(box,0,.4),base=at(bx,bz)-by;
  block(b,east,box-.233,box+.233,base-.025,base+.746,.194,.635,paint('#567444'));
  block(b,east,box-.256,box+.256,base+.728,base+.799,.17,.66,paint('#415336'));
  plane(b,east,box-.176,box+.176,base+.531,base+.679,.643,iron);

  for(const [f,w,x] of [[north,1.14,12.11],[north,1.09,14.32],[south,1.01,7.83],[south,1.05,9.83]])
    windowAt(b,f,x,1.39,w,1.62,.036,trim,glass[3],{panes:1});
  windowAt(b,up[0],11.58,4.23,2.32,1.63,.072,trim,glass[6]);
  windowAt(b,up[2],6.26,5.19,2.24,1.165,.072,trim,glass[1]);
  for(const u of [3.18,6.36,9.55])light(c,up[3],u,4.44,1.34,1.28,2,3);
  for(const u of [9.2,13.81,16.48])light(c,west,u,1.48,1.28,1.32,2,1);
  // Fire stair along the north wall.
  doorAt(b,north,6.39,.24,1.1,2.24,.07,trim,metal);
  doorAt(b,up[0],4.93,3.56,1.16,2.29,.04,trim,zinc);
  block(b,north,5.59,7.16,3.47,3.59,0,1.3,metal);
  for(let i=0;i<19;i++)block(b,north,1.025+i*.24,1.265+i*.24,.17+i*.18,.249+i*.18,.13,1.24,metal);
  for(const d of [.132,1.235]){
    for(const h of [.13,1.09])beam(b,north.point(.98,h,d),north.point(5.61,h+3.43,d),.058,.099,iron);
    for(let i=0;i<19;i++)beam(b,north.point(1.06+i*.24,.18+i*.18,d),north.point(1.06+i*.24,1.119+i*.18,d),.037,.038,iron);
    beam(b,north.point(5.61,4.52,d),north.point(7.16,4.52,d),.059,.057,iron);
    for(const u of [5.61,7.16])beam(b,north.point(u,-.4,d),north.point(u,4.52,d),.061,.065,iron);
  }
  // Both views from the park show the yellow hood facing east inside
  // the return, with a low retaining wall between the steps and tables.
  const landing=entry(c,step,2.46,.32,2.29,2.28,'#934336',.018,false,false,true);
  steps(c,step,2.46,landing,3.17,0,1.41,false);
  archedHood(b,step,2.46,2.81,3.12,1.61,red);
  for(let i=0;i<10;i++){
    const a=i*Math.PI/10,t=a+Math.PI/10;
    const edge=v=>step.point(2.46+1.56*Math.cos(v),2.81+.577*Math.sin(v),1.622);
    b.face(step.point(2.46,2.807,1.622),edge(a),edge(t),paint('#d2a644'));
  }
  letters(c,step,2.46,3.022,1.656,1.243,.214,'ВХОД','#853b2e','serif');
  for(const u of [.97,3.95]){
    beam(b,step.point(u,landing-.022,1.31),step.point(u,2.81,1.31),.046,.046,iron);
    beam(b,step.point(u,1.932,1.31),step.point(u,2.81,.37),.038,.04,iron);
  }
  block(b,step,4.046,4.272,-.77,.453,.007,3.116,rose);
  block(b,step,4.023,4.294,.453,.501,.007,3.132,trim);
  entry(c,end,6.96,.09,1.25,2.21,'#733a36',.02,false);
  block(b,end,1.18,4.72,1.01,2.56,.007,.067,trim);
  block(b,end,1.08,4.82,.984,1.052,.043,.47,metal);
  c.detail(n=>{
    for(let t=1.118;t<2.533;t+=.109)plane(n,end,1.208,4.7,t,t+.016,.078,zinc);
    for(const u of [1.174,4.701])block(n,end,u-.046,u+.046,1.044,2.592,.057,.139,zinc);
  });
  for(const f of [north,west,south,end])drain(c,f,.39,.05,3.59);
  // The paving links the two approaches. It stops before the park fence.
  pad(c,[[918,3306],[929,3306],[925,3327],[918,3342],[900,3344],[904,3329],[916,3324]],'#9a9386',.044);
  pad(c,[[893,3331],[902,3327],[914,3324],[910,3339],[893,3338]],'#b4a999',.064);
  for(const u of [1.42,3.55,5.64]){
    const [x,,z]=end.point(u,0,2.48),y=at(x,z);
    shell(b,x,z,y-.046,y+1.01,.037,.037,zinc,7);
    shell(b,x,z,y+1.01,y+1.062,.46,.46,paint('#ba9755'),16);
    disc(b,x,z,y+1.062,.46,paint('#dbb865'),16);
    for(let i=0;i<4;i++){
      const a=i*Math.PI/2,dx=Math.cos(a)*.359,dz=Math.sin(a)*.359;
      beam(b,[x,y+.086,z],[x+dx,at(x+dx,z+dz)+.066,z+dz],.038,.048,iron);
      beam(b,[x,y+.808,z],[x+dx,y+1.015,z+dz],.029,.026,zinc);
    }
  }
}

function workshop(c,R){
  const {b}=c;
  // The long roof is two separate volumes. West end is a three-tier workshop
  // with the north front facing the service road. East part is a double row.
  const p=frame(R[0],90.42,0);
  const main=rect(p,0,21.77,-3.12,13.02),Y=levels(c.at,main).base;
  const all=solid(c,main,Y,8.99,'#e2d9c6','plaster',.47);
  const [front,east,rear,side]=all;
  const claret=paint('#814449'),skin=paint('#bf9a82');
  for(const [j,f]of all.entries()){
    const L=f.length;
    plane(b,f,0,L,6.37,9.02,.029,claret);
    plane(b,f,0,L,6.21,6.38,.036,paint('#793b36'));
    for(let i=0;i<(j%2?3:6);i++){
      const u=L*(i+.5)/(j%2?3:6);
      light(c,f,u,7.18,1.27,1.24,1,4+i,trim,.048);
    }
    c.detail(n=>{
      for(let y=.54;y<9;y+=.211)plane(n,f,0,L,y,y+.018,y>6.36?.044:.012,paint(y>6.36?'#673435':'#b1a69b'));
    });
    for(const u of [.27,L-.27])drain(c,f,u,.09,9.08,metal);
  }
  gable(c,main,Y,9.02,1.62,'#9c4c3c',claret,0,0,.46);
  const L=front.length;
  plane(b,front,L*.322,L*.676,.36,6.23,.021,skin);
  for(const dir of [-1,1]){
    const x=dir>0?L:0,u=dir>0?L*.676:L*.322;
    b.quad(front.point(x,.463,.018),front.point(u,.463,.018),front.point(u,3.452,.018),front.point(x,6.196,.018),trim);
  }
  block(b,front,.194,3.016,4.387,6.264,.034,.154,paint('#304b77'));
  for(let i=0;i<7;i++)plane(b,front,.281,2.801-(i%3)*.254,4.524+i*.189,4.606+i*.189,.165,trim);
  plane(b,front,.204,2.996,4.405,4.842,.169,paint('#bd553e'));
  block(b,front,4.816,8.467,4.396,5.736,.051,.126,paint('#b9b9bc'));
  letters(c,front,5.321,5.096,.168,.767,.298,'→','#3b4f68');
  for(let i=0;i<4;i++)plane(b,front,5.809,8.18-(i%3)*.427,4.902+i*.131,4.942+i*.131,.138,paint('#536576'));
  // The pavement drops more than a metre along the street frontage.
  // Each shutter gets its own sill, ramp and lining down to the driveway.
  for(const u of [L*.184,L*.81]){
    const [x,y,z]=front.point(u,0,.08),sill=c.at(x,z)-y+.062;
    gate(c,front,u,sill,3.48,2.946,'#b4b4aa',true);
    light(c,front,u,4.12,1.76,1.51,2,2,trim,.074,true);
    for(const sign of [-1,1]){
      const a=u+1.889*sign;
      plane(b,front,a-.074,a+.074,sill-.174,sill+3.332,.044,trim);
    }
  }
  for(const u of [L*.444,L*.561])light(c,front,u,4.12,1.75,1.51,2,1,trim,.079,true);
  block(b,front,L*.388,L*.605,-.94,-.108,.015,1.147,paint('#867c72'));
  block(b,front,L*.388,L*.605,-.108,3.2,.015,1.147,trim);
  for(const u of [L*.495,L*.565])light(c,front,u,.774,1.37,1.891,1,4,trim,1.162);
  entry(c,front,L*.424,-.105,1.29,2.733,'#e1dfd5',1.171,false,true);
  block(b,front,L*.38,L*.61,2.897,3.71,.04,1.332,zinc);
  for(const f of [rear,east,side]){
    const n=f===rear?4:3;
    for(let i=0;i<n;i++){
      const u=f.length*(i+.5)/n;
      light(c,f,u,4.27,1.56,1.326,2,i,trim,.024,true);
      if(f===rear&&i!==2)light(c,f,u,1.63,1.445,.87,2,i+2);
    }
    if(f===rear)entry(c,f,f.length*.625,.45,1.14,2.1,'#5a6159');
  }
  const ann=rect(p,21.77,24.14,-2.68,13.01);
  const [st,,ret]=solid(c,ann,Y,6.43,'#caac90','brick',.44);
  c.polygon(b,[ann],Y+6.431,metal);
  entry(c,st,1.17,1.218,1.157,2.23,'#674d42');
  for(const f of [st,ret])light(c,f,1.18,4.11,1.37,1.22,1,0);
  row(c,rect(p,24.14,54.6,0,13.02),{pitch:3.52,front:0,twin:true,garageHeight:3.1,seed:25});
  pad(c,[[779,3289],[810,3288],[838,3291],[838,3301],[805,3300],[778,3299]],'#978f84');
  pad(c,[[803,3311],[839,3311],[839,3322],[799,3321]],'#a7a08f',.057);
  pad(c,[[782,3299],[779,3287],[776,3287],[775,3318],[805,3318],[805,3311],[782,3312]],'#aaa28e',.042);
  // The lattice mast behind the workshop is part of mobile.js.
  c.collision.insert([rect(p,0,21.77,-3.12,0)]);
  c.collision.insert([rect(p,21.77,24.14,-2.68,0)]);
}

export function parkSide(c,key,R){
  if(key==='229884017')return club(c,R);
  if(key==='229883993')return workshop(c,R);
  if(key==='229884013'){
    const [a,e,f,,h,i]=R;
    row(c,[a,e,f,[842.29,3301.8]],{doors:10,seed:34,front:0,twin:false,garageHeight:3.22});
    row(c,[[842.29,3301.8],[878.51,3303.11],h,i],{doors:6,seed:45,front:2,twin:false,garageHeight:3.11});
    pad(c,[[837,3292],[842,3292],[843,3309],[880,3307],[882,3319],[836,3319]],'#a79d87');
    pad(c,[[878,3302],[893,3302],[894,3316],[877,3316]],'#9b937e',.062);
  }else{
    const [front,doors,seed]={
      '229884009':[3,5,73], '229883991':[0,2,47],
      '229883986':[0,2,31], '229883999':[0,3,23],
    }[key];
    row(c,R,{front,doors,seed,garageHeight:3.03});
  }
}
