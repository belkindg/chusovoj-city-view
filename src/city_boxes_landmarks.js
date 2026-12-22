import { block, plane, renderSign, wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { wire } from './plant_power.js';
import { gable, light, mix, paint, tone } from './newtown_forms.js';
import { basis, body, gate, grass, rect, sill, slab, track, wall } from './city_boxes_parts.js';

const steel=paint('#535755'),rust=paint('#754738'),wood=paint('#755941'),zinc=paint('#949794');
const base=(c,r)=>Math.max(...r.map(a=>c.at(...a)));

export function supports(c,points,height=6.38,lamp=false){
  let last;
  for(const [i,[x,z]]of points.entries()){
    const y=c.at(x,z);
    const tip=[x+.12*Math.sin(i),y+height,z-.07*(i%2)];
    const p=(d,v=0)=>[x+v,y+d,z+.114];
    beam(c.b,p(-.28,.16),p(1.58,.16),.162,.178,paint('#827f72'));
    beam(c.b,[x,y+.37,z],tip,.154,.148,wood);
    beam(c.b,p(1.25,-.09),p(1.25,.26),.038,.075,steel);
    const ends=[mix([x,y,z],tip,.955),mix([x,y,z],tip,.885)];
    for(const [j,end]of ends.entries()){
      const v=1-j*2;
      const off=[end[0]+.183*v,end[1]+.044,end[2]];
      beam(c.b,end,off,.057,.054,steel);
      ends[j]=off;
      if(last)wire(c.b,last[j],off,.43,.022);
    }
    if(lamp){
      const q=[tip[0]-.72,tip[1]+.36,tip[2]-.16];
      beam(c.b,ends[0],q,.062,.07,zinc);
      beam(c.b,q,[q[0]-.336,q[1]-.035,q[2]],.179,.127,steel);
    }
    last=ends;
  }
}

// Western workshop court, between the Angarsky and Eniseysky lanes.
// The transverse blue-roofed bay is higher than the garages. Its south
// windows and upper cladding are visible across both lower rows.
export function largeCourt({c,r,strip}){
  const origin=basis(r,26,25);
  const p=(x,z)=>origin(x,z-101.53);
  const line=(a,b,z,v,codes,o)=>strip(rect(p,a,z,b-a,v-z),codes,o);
  const west=(a,b,d,codes,o)=>strip(rect(p,0,a,d,b-a,3),codes,o);

  // Prevailing finishes and unusual tall gates along the western lane.
  west(0,5.16,6.08,'s',{height:3.62,gate:2.86,wall:'#b7a78d'});
  west(5.16,20.36,6.08,'akK',{wall:'#d8d2c3'});
  west(20.36,30.5,6.08,'kr',{weathered:true,wall:'#c2baa9'});
  west(30.5,35.52,6.08,'k',{wall:'#c8bfae',band:'#97684d'});
  west(35.52,40.48,6.08,'G',{wall:'#d4cdbc',width:3.24});
  west(40.48,50.6,6.08,'sw',{wall:'#bcb2a2',width:3.1,band:'#9b7357'});
  west(50.6,55.55,6.08,'T',{wall:'#c6bdae',hood:'#756a5a'});
  west(55.55,60.7,6.08,'s',{kind:'brick',wall:'#a27860',width:3.26,hood:'#6c6359'});
  const sto=west(60.7,68.75,9.17,'O',{
    height:3.924,gate:2.985,width:3.298,centre:5.713,wall:'#d1cdbe',apron:2.35,weathered:true,
    name(c,f,u,y,h){
      if(c.signs)renderSign(c.signs,f,u,y+h-.59,.109,'СТО',2.157,.97,'transparent','#eae6d8','street');
    }
  });
  for(const x of [3.43,7.52])plane(c.b,sto.f,x-.34,x+.34,sto.top-1.06,sto.top-.444,.041,paint('#54433a'));
  west(68.75,74.76,9.17,'T',{wall:'#ebe5d4',height:2.88,hood:'#98988e'});
  west(74.76,79.72,9.17,'v',{wall:'#bcb5a5'});
  west(79.72,94,9.17,'kkk',{wall:'#cdc6b6',hood:'#696c69'});
  track(c,[p(-2.45,1),p(-1.73,55),p(-1.13,93)],2.69,'#a79d8a');
  for(const z of [9,16,22,25,30,35.6,42,48,56,73,80,90])grass(c,p(-1.44,z-.87),p(-.44,z+.94),1.55);

  // Main silver workshop. The long walls follow the fall in two
  // directions. Gates face the open yard on the east, never the rear.
  const hall=rect(p,9.17,10.68,15.4,50.02);
  const eave=base(c,hall)+4.83;
  c.collision.insert([hall]);
  const walls=body(c,hall,eave,eave,'plaster','#ac9f8b');
  gable(c,hall,eave,0,1.39,'#87939b','#9f9c95',1,0,.26);
  for(const j of [1,3]){
    const f=walls[j];
    for(let i=1;i<8;i++)block(c.b,f,i*6.25-.113,i*6.25+.106,eave-5.11,eave-.12,-.015,.069,paint('#988f80'));
    block(c.b,f,0,f.length,eave-.213,eave-.045,-.06,.125,steel);
  }
  for(const u of [4.17,15.32,22.12]){
    const f=walls[1];
    gate(c,f,u,3.75,sill(c,f,u,3.75),3.52,'#6b756f',9,{surface:'slab',apron:2.24});
  }
  const canopy=rect(p,24.57,37.3,5.73,14.42);
  const cy=base(c,canopy)+3.66;
  for(const z of [37.3,44.5,51.72]){
    const [x,v]=p(30.21,z);
    beam(c.b,[x,c.at(x,v)-.21,v],[x,cy,v],.113,.124,steel);
    c.collision.insert([rect(p,30.12,z-.09,.18,.18)]);
  }
  const corners=canopy.map(([x,z],i)=>[x,cy+(i===0||i===3?.357:0),z]);
  c.b.quad(...corners,paint('#bcbdbc'));
  for(let i=0;i<4;i++)beam(c.b,corners[i],corners[(i+1)%4],.117,.154,steel);
  track(c,[p(28.31,9.56),p(28.24,31.8),p(34.06,43.44),p(36.64,53.18)],6.42,'#a59b87');
  const upper=rect(p,9.17,60.7,23.14,8.05);
  const h=base(c,upper)+6.51;
  c.collision.insert([upper]);
  const fo=body(c,upper,h,h,'plaster','#b49780');
  gable(c,upper,h,0,.934,'#395978','#907763',0,0,.29);
  const front=fo[2];
  plane(c.b,front,0,front.length,h-.533,h-.03,.037,paint('#994e42'));
  for(const [i,u]of [2.23,6.58,11.41,16.15,20.69].entries()){
    light(c,front,u,h-2.22,3.076,1.382,4,i,'#cdcbbc',.08,true);
  }
  for(let j=0;j<5;j++)plane(c.b,fo[3],j*1.85+.2,j*1.85+.34,h-2.45,h-.14,.018,paint('#806d5e'));
  line(24.57,32.31,54.8,60.7,'s',{height:3.69,roof:'#b6b4a9',width:3.74});
  line(32.31,39.62,54.8,62.19,'ak',{roof:'#9d9c92'});
  line(9.17,32.31,68.75,81.23,'a',{blind:true,height:3.76,roof:'#524e49'});
  line(32.31,40.74,68.75,81.23,'as',{roof:'#aaa99e'});
  line(40.74,47.95,68.75,81.23,'d',{width:3.73,roof:'#98694e',height:3.52});
  line(47.95,57.48,68.75,81.23,'m',{width:3.95,height:3.49,gate:2.79,rise:1.47,roof:'#8e4138'});
  line(57.48,69.29,68.75,78.82,'dsa',{height:3.12});
  line(69.29,70.6,71.38,78.82,'a',{blind:true});
  line(70.6,50.65,86.32,81.23,'k',{height:2.93,blind:true,roof:'#655b54'});
  line(57.48,70.6,78.82,81.23,'a',{height:2.93,blind:true,roof:'#655b54'});

  // The north bank, central road and back-to-back south bank. The
  // unroofed entrance to the centre lane and the green strip at the
  // western end of the court must both remain traversable.
  line(80.22,70.6,78.82,71.34,'ka',{kind:'block'});
  line(129.86,85.3,78.82,71.34,'Adksmksma',{kind:'brick',wall:'#c4b9a0'});
  line(163.74,129.86,78.82,71.34,'sdrakSd',{roof:'#6b6863'});
  line(199.25,163.74,78.82,71.34,'mksdakm',{roof:'#554f4d',wall:'#bbb5a6'});
  track(c,[p(1.13,102.323),p(71.3,102.583),p(124.18,102.922),p(197.63,102.844)],1.92,'#9d917d');
  line(9.22,0,101.53,94,'kR',{height:2.9,wall:'#e0dccc',gate:2.37});
  line(32.54,9.22,101.53,94,'skDkk',{wall:'#ded9c9',kind:'block'});
  line(75.32,32.54,101.53,94,'aksRkksak',{wall:'#c9c3b5'});
  line(125.03,75.32,101.53,94.3,'ksaKmaSakr');
  line(163.69,125.03,101.53,94.3,'tdkaSrka',{kind:'brick',wall:'#bfb298'});
  line(198.77,163.69,101.53,94.3,'sskdakM',{wall:'#cfcbbe'});
  line(93.12,135.88,87.24,94.3,'ksaDmksak');
  line(135.88,167.16,87.24,94.3,'aSMkra',{wall:'#bbaf98'});
  line(167.16,198.77,87.24,94.3,'dsksmK',{kind:'block'});
  grass(c,p(11.18,90.91),p(73.09,90.09),1.94);
  grass(c,p(77.1,88.4),p(91.94,89.38),1.41);
  grass(c,p(80.97,75.7),p(84.36,73),1.72);
  for(const x of [.72,4.71,9.5,14.1,19,23.54,27.68,32.66,37.93,43,48.81,56.1,61,79,90,105,133,164,180])grass(c,p(x-.52,102.2),p(x+.6,102.53),1.48);
  supports(c,[p(17.96,102.38),p(47.12,102.71),p(75.48,102.54),p(105.85,102.62),p(135,102.82),p(164.04,102.58)],6.47);
}

// The small white-brick structure by the shop in Lyamino is an electrical
// substation. The paired louvres and cable runs belong to this building.
// The shop and its attached garages use separate neighbouring footprints.
export function substation({c,r,p}){
  const P=p(0),Y=base(c,r),eave=Y+4.526;
  c.collision.insert([r]);
  const sides=body(c,r,eave,eave+.06,'brick','#d0c8ac');
  slab(c,sides,eave+.077,eave+.137,'#656b74','#8d8679',.05);
  for(const i of [0,2]){
    const f=sides[i],w=f.length;
    block(c.brick,f,0,w,eave-.048,eave+.588,-.299,.006,paint('#d0c8ac'));
    plane(c.b,f,0,w,eave+.547,eave+.613,.023,steel);
  }
  for(const i of [1,3]){
    const f=sides[i];
    block(c.b,f,0,f.length,eave-.055,eave+.141,-.124,.212,paint('#36496d'));
    for(const u of [1.46,4.73,8.86])plane(c.b,f,u-.082,u+.082,eave-.526,eave-.235,.026,paint('#36332f'));
  }
  const f=sides[0],bronze=paint('#826c51'),grate=paint('#393637');
  for(const [i,u]of [1.561,4.399].entries()){
    const y=sill(c,f,u,1.918);
    gate(c,f,u,1.918,y,2.451,i?'#b2a891':'#ad936c',i,{apron:.46,weathered:true});
    block(c.b,f,u-1.016,u+1.014,y+2.686,y+3.728,.004,.109,bronze);
    plane(c.b,f,u-.97,u+.97,y+2.705,y+3.696,.124,grate);
    for(let j=0;j<9;j++)plane(c.b,f,u-.95,u+.95,y+2.743+j*.101,y+2.781+j*.101,.145,steel);
    plane(c.b,f,u-.021,u+.021,y+2.724,y+3.708,.154,bronze);
    plane(c.b,f,u+.273,u+.654,y+1.214,y+1.768,.125,paint('#293567'));
    for(const v of [u-.47,u+.47]){
      for(let j=0;j<5;j++)plane(c.b,f,v-.211,v+.21,y+.415+j*.071,y+.455+j*.071,.115,bronze);
      plane(c.b,f,v-.263,v-.21,y+.119,y+2.305,.101,tone(bronze,1.31));
    }
  }
  const side=sides[1];
  plane(c.brick,side,4.61,side.length,Y+.495,Y+1.849,.017,paint('#ede7d5'));
  block(c.b,side,3.58,4.22,Y+1.69,Y+2.39,.02,.215,paint('#a19c8c'));
  block(c.b,side,3.792,3.899,Y+2.38,eave-.178,.071,.133,zinc);
  const pole=P(8.97,.21),top=[pole[0],c.at(...pole)+7.74,pole[1]];
  beam(c.b,[pole[0],c.at(...pole)-.28,pole[1]],top,.214,.216,paint('#989482'));
  const rack=side.point(3.91,eave-.165,.156);
  for(let j=0;j<3;j++){
    const off=(q,d)=>[q[0],q[1]-d,q[2]+d*.09];
    wire(c.b,off(rack,j*.115),off(top,.96+j*.46),.626+j*.19,.035);
    wire(c.b,off(rack,j*.095),side.point(side.length-.34,eave-.14-j*.037,.161),.218+j*.16,.028);
  }
  grass(c,P(6.57,.19),P(6.83,8.8),2.08);
  track(c,[P(2.99,-.26),P(3.16,-5.15)],4.79,'#898170');
}

// The open bay on Zhukovskogo has stepped foundation blocks instead
// of a new gate. Retain the opening, with collision only on the blocks.
export function openedBay(c,p,start,end,depth){
  for(const [x,z,w,d,n] of [
    [start,0,1.84,.53,4],[end-1.32,.06,1.32,.55,3],
    [start,.55,.54,depth-.55,3],[end-.55,.611,.55,depth-.61,4],
    [start+.54,depth-.59,end-start-1.09,.58,3]
  ]){
    const r=rect(p,x,z,w,d),q=w>d?r:rect(p,x,z,w,d,1),f=wallFrame(q[0],q[1],0);
    const width=Math.min(w,d),a=base(c,r)-.085;
    c.collision.insert([r]);
    const count=Math.ceil(f.length/2.5);
    for(let i=0;i<n;i++)for(let j=0;j<count;j++){
      const u=j*f.length/count;
      if(i===n-1&&(j%3===1||w>d&&n===4))continue;
      block(c.stone,f,u+.012,u+f.length/count-.014,a+(i?i*.543:-.68),a+(i+1)*.543-.019,-width,.019,paint((i+j)%2?'#978673':'#a99b86'));
    }
  }
  grass(c,p(start+1.3,1.7),p(end-.87,depth-1.78),2.34);
}

// Pushkina. Two different heights under a common broken-pitch roof.
// The larger block has a boarding infill above the opening, the lower
// one a horizontal timber facing. The roof is green on the 2025 panorama.
export function pushkina({c,p,line}){
  const P=p(6);
  const right=line(6,0,6.17,0,7.119,'v',{kind:'block',height:2.474,gate:1.96,width:3.229,wall:'#c2bcab',covered:true,fall:0});
  const left=line(6,6.17,14.53,0,10.96,'q',{kind:'brick',height:3.477,gate:2.959,width:3.806,
    wall:'#c6bda8',covered:true,fall:0,apron:2.726,surface:'tracks'});
  const y=left.y;
  // Section runs from the low eaves, across the raised centre, to the
  // extended eaves over the fenced side. Stop at the rear setback.
  const section=[[-.41,2.643],[.41,4.235],[5.91,5.337],[6.17,5.337],[11.64,5.337],[14.53,4.03],[16.076,3.432]];
  const front=wallFrame(P(0,0),P(14.53,0),0),roof=paint('#437464');
  for(let i=1;i<section.length;i++){
    const [u,h]=section[i-1],[v,k]=section[i];
    const low=v<=6.17?right.top:left.top,depth=v<=6.17?7.119:10.96;
    const col=v<=6.17?paint('#966744'):paint('#9b8972');
    const a=front.point(u,y+h,.244),b=front.point(v,y+k,.244),d=front.point(v,y+k,-depth-.21),e=front.point(u,y+h,-depth-.21);
    c.b.quad(a,b,d,e,roof);
    beam(c.b,a,b,.103,.091,steel);
    beam(c.b,d,e,.096,.076,steel);
    if(u>=14.53)continue;
    const m=Math.max(0,u);
    const q=h+(k-h)*(m-u)/(v-u);
    for(const z of [0,-depth]){
      c.b.quad(front.point(m,low-.03,z),front.point(v,low-.03,z),front.point(v,y+k,z),front.point(m,y+q,z),col);
    }
    c.detail(n=>{
      if(v>6.17)for(let x=m;x<v;x+=.155){
        const top=y+h+(k-h)*(x-u)/(v-u);
        plane(n,front,x,x+.019,low,top,.019,tone(col,.66));
      }
      const N=Math.ceil((v-u)/.73);
      for(let j=0;j<N;j++)beam(n,mix(a,b,j/N),mix(e,d,j/N),.028,.031,tone(roof,.72));
    });
  }
  for(let j=0;j<12;j++){
    const v=right.top+.041+j*.201;
    const x=v>y+4.24?(v-y-4.24)*4.99+.41:0;
    plane(c.b,front,x,6.17,v,v+.026,.027,wood);
  }
  const back=wallFrame(P(6.17,10.96),P(6.17,7.119),0);
  wall(c,back,y+5.337,y+5.337,'b','#927457');
  const end=wallFrame(P(14.53,10.96),P(14.53,0),0);
  plane(c.b,end,0,end.length,left.top-.015,y+4.084,.016,paint('#957962'));
  plane(c.b,right.sides[3],0,right.sides[3].length,right.top-.12,y+3.539,.015,paint('#967150'));
  // A side wicket, a small dish over the lower bay and insulators
  // on the pole between the two doors are visible from the north-west.
  const side=left.sides[1];
  plane(c.b,side,5.02,5.914,y-.07,y+1.912,.021,paint('#884739'));
  const dish=front.point(1.761,y+3.951,.528);
  beam(c.b,front.point(1.863,y+3.625,.012),dish,.045,.039,steel);
  const rim=t=>front.point(1.761+.253*Math.cos(t),y+3.951+.327*Math.sin(t),.584+.055*Math.cos(t));
  for(let i=0;i<12;i++)c.b.face(dish,rim(i*Math.PI/6),rim((i+1)*Math.PI/6),paint('#e0dfd8'));
  const [x,z]=P(6.36,-.49),ground=c.at(x,z);
  for(const h of [6.46,6.765,7.108]){
    const insulator=front.point(6.493,ground+h,.63);
    beam(c.b,[x,ground+h,z],insulator,.037,.051,steel);
    beam(c.b,insulator,[insulator[0],ground+h+.078,insulator[2]],.077,.082,zinc);
  }
  beam(c.b,[x,ground-.31,z],[x,ground+7.23,z],.135,.147,wood);
  beam(c.b,[x+.133,ground-.26,z],[x+.133,ground+1.51,z],.173,.154,zinc);
}

// Shkolnaya. The timber-gabled bay is unfinished. Its side is open
// above the pickets. The cream-coloured neighbouring bay is closed.
export function school({c,r,p,line}){
  const P=p(3);
  const bay=line(3,4.775,10.198,0,8.88,'s',{height:2.803,width:3.118,gate:2.34,roof:'#763f36',wall:'#d9b38a',apron:2.97});
  plane(c.b,bay.f,-.092,bay.w+.092,bay.top-.186,bay.top+.023,.324,paint('#7a473c'));
  const ring=rect(P,0,.073,4.52,8.81),y=base(c,ring),top=y+2.17;
  const f=wallFrame(ring[0],ring[1],0);
  c.collision.insert([ring]);
  for(const x of [0,3.74]){
    block(c.brick,f,x,x+.78,y-.47,top,-.8,.015,paint('#a8a08e'));
    block(c.brick,f,x,x+.78,y-.47,top,-8.79,-8.12,paint('#a8a08e'));
  }
  block(c.b,f,.393,4.24,y+.54,y+.691,-.132,-.026,wood);
  for(let j=0;j<15;j++){
    const u=.789+j*.196,h=1.456-.036*((j*7)%5);
    plane(c.b,f,u,u+.182,y-.126,y+h,.013,paint(['#6f6557','#817769','#706e66'][j%3]));
  }
  const ridge=top+2.09;
  gable(c,ring,top,0,ridge-top,'#9d9f9a','#ae9881',1,0,.298);
  c.detail(n=>{
    for(let j=0;j<30;j++){
      const x=.09+j*.149;
      plane(n,f,x,x+.016,top-.049,top+2.06*(1-Math.abs(x-2.26)/2.26),.021,wood);
    }
  });
}
