import { block, plane } from './architecture.js';
import { beam, shell } from './plant.js';
import { entry, frames, levels, light, pad, paint, plaque, solid, tone } from './newtown_forms.js';
import { bound, feeder, fence, gate, grass, pitch, site, timber, wire } from './city_lost_site.js';

// No opaque box behind the empty frames. Upper and lower openings share
// the uprights. A missing door leaf also interrupts the collision strip.
const soot=paint('#322d29'), ash=paint('#766d62'), oldWood=paint('#54463b');
function remains(c,f,slots,top,logs=false,front=false){
  const tall=top>4,base=tall?.37:.17,thick=tall?.29:.23;
  const cuts=slots.slice().sort((a,b)=>a[0]-b[0]);
  function panel(a,b,lo,hi){
    if(b-a<.012||hi-lo<.018)return;
    const wood=front?paint('#815f49'):logs?paint('#39302a'):paint('#514741');
    block(c.b,f,a,b,lo,hi,-thick,0,wood);
    c.detail(n=>{
      if(logs){
        const count=Math.max(1,Math.round((hi-lo)/.214)),step=(hi-lo)/count;
        for(let j=0;j<count;j++){
          const y=lo+step*j;
          plane(n,f,a,b,y,y+step*.87,.012,tone(wood,.965+.186*Math.sin(j*2.7+a)));
          plane(n,f,a,b,y+step*.81,y+step*.88,.016,tone(wood,1.39));
          plane(n,f,a,b,y+step*.9,y+step,.016,tone(wood,.45));
        }
      }else{
        const count=Math.ceil((b-a)/.194);
        for(let j=0;j<count;j++){
          const x=a+(b-a)*j/count;
          const len=(b-a)/count,phase=j*2.28+a+lo;
          plane(n,f,x,x+.94*len,lo,hi,.012,tone(wood,.94+.31*Math.sin(phase)));
          if(j%3===1)plane(n,f,x,x+.03,lo,hi,.015,soot);
          if(hi-lo>1.2&&Math.cos(phase)>.58){
            const cut=hi-(hi-lo)*(.19+.32*Math.sin(phase)**2);
            n.face(f.point(x,hi,.017),f.point(x+len*.88,hi,.017),f.point(x+len*.67,cut,.017),soot);
          }
        }
      }
    });
  }
  const pillar=(a,b)=>{
    if(b-a<.02)return;
    const cap=top+.068*Math.sin(7.91*a)+.06*Math.cos(b*3.92);
    block(c.b,f,a,b,-1.05,base,-thick-.03,.024,tall?ash:oldWood);
    panel(a,b,base,cap);
    block(c.b,f,a,b,cap-.062,cap+.069,-thick-.045,.028,soot);
    bound(c,f,a,b,-thick,.04);
  };
  let u=0;
  for(const [mid,w,door]of cuts){
    const a=mid-w/2,b=mid+w/2;
    pillar(u,a);
    if(!door){
      block(c.b,f,a,b,-1.05,base,-thick-.03,.024,tall?ash:oldWood);
      bound(c,f,a,b,-thick,.04);
    }
    let lo=base;
    for(let k=0;k<(tall?2:1);k++){
      const open=!k&&door,y=open?-.2:tall?1.11+3.09*k:.92;
      const high=tall?(k?5.92:open?2.53:2.8):open?2.31:2.33;
      if(!open)panel(a,b,lo,y);
      for(const x of [a,b]){
        const color=front?paint('#eddfca'):(Math.round(mid*10)+k)%3?paint('#6c6256'):soot;
        block(c.b,f,x-.054,x+.054,y,high+.027,-.113,.066,color);
      }
      const trim=front?paint('#dcd5c5'):paint('#6a6158');
      if(!open)block(c.b,f,a-.123,b+.103,y-.08,y+.042,-thick,.12,trim);
      block(c.b,f,a-.097,b+.08,high-.014,high+.081,-thick,.082,trim);
      if(tall&&!open&&Math.cos(mid*2.71+k)>.37){
        // Short remaining muntins. Leave the opening clear below them.
        const y0=high-.37-.33*Math.abs(Math.sin(mid*6.1));
        block(c.b,f,a+.03,b-.03,high-.33,high-.29,-.12,-.05,trim);
        beam(c.b,f.point(mid,high,-.087),f.point(mid-.064,y0,-.072),.045,.054,trim);
      }
      lo=high+.024;
    }
    panel(a,b,lo,top);
    u=b;
  }
  pillar(u,f.length);
  if(tall){
    block(c.b,f,0,f.length,3.214,3.312,-.054,.079,oldWood);
    block(c.b,f,0,f.length,3.275,3.334,-.34,-.24,soot);
  }
}

function brushTree(c,s,u,v){
  const [x,z]=s.pt(u,v),y=c.at(x,z);
  const bark=paint('#645043');
  shell(c.b,x,z,y-.19,y+13.1,.236,.079,bark,8);
  for(let i=0;i<22;i++){
    const a=2.39996*i,h=6.47+.315*i,r=(1.7+Math.sin(i*3.76)*.41)*(1-.029*i);
    const b=x+Math.cos(a)*r,d=z+Math.sin(a)*r;
    beam(c.b,[x,y+h,z],[b,y+h+.4,d],.088,.091,bark);
    const col=tone('#416341',.81+.25*Math.sin(i*1.2)+.014*i);
    shell(c.b,b,d,y+h-.49,y+h+.32,r*.37,r*.86,col,6);
    shell(c.b,b,d,y+h+.32,y+h+2.07,r*.86,.073,tone(col,1.1),6);
  }
  c.detail(n=>{
    for(let i=0;i<15;i++){
      const a=i*2.33,h=y+2.96+.238*i;
      beam(n,[x,h,z],[x+.76*Math.cos(a),h-.17+.32*Math.sin(i),z+.76*Math.sin(a)],.054,.052,bark);
    }
  });
}

export function kamges(c,r){
  // 2013 fixes the two projecting stair bays. In August 2025 the two
  // window tiers remain, but the roof and both pediments are gone.
  const s=site(c,r,2),{P,box}=s,fs=frames(r,s.y);
  const run=(a,b,v,slots)=>remains(c,s.line([a,v],[b,v]),slots,6.54);
  const pair=[[1.95,1.19],[4.72,1.19]];
  run(0,6.54,0,pair);
  run(10.56,17.36,0,[[1.95,1.19],[4.85,1.19]]);
  run(21.38,27.93,0,pair);
  for(const a of [6.54,17.36]){
    run(a,a+4.02,-.65,[[1.19,1.34,true],[2.87,1.14]]);
    for(const u of [a,a+4.02]){
      const cheek=s.line([u,-.65],[u,0]);
      block(c.b,cheek,0,.65,-.69,6.49,-.11,.11,oldWood);
      bound(c,cheek);
    }
  }
  const rear=[1.9,4.65,7.82,9.46,12.38,15.5,18.52,20.14,23.17,25.95]
    .map((u,i)=>[u,i===3||i===7?1.39:1.18,i===3||i===7]);
  remains(c,fs[0],rear,6.47);
  for(const k of [1,3])remains(c,fs[k],[[2.34,1.19],[5.25,1.21],[9.96,1.19]],6.49);
  // Remnants of the intermediate floor, with open wells and a collapsed middle bay.
  for(const [a,b,v,w]of [[.23,6.43,.16,5.8],[.23,6.43,7.3,12.54],[10.69,17.22,9.1,12.54],
    [21.54,27.72,.21,3.74],[21.54,27.72,4.8,12.54],[11.67,16.5,.19,2.33]]){
    block(c.b,s.f,a,b,3.21,3.38,-w,-v,ash);
    c.detail(n=>{
      for(let i=a;i<b-.19;i+=.235){
        const split=.07+.37*Math.sin(i*17.7)**4;
        block(n,s.f,i,i+.204,3.37,3.42,-w+split,-v-.03,tone(ash,.89+.27*Math.sin(i*4.79)));
      }
      for(let j=0;j<6;j++){
        const x=a+.32+(b-a-1.7)*(.55+.44*Math.sin(j*3.75+b));
        const z=v+.31+(w-v-.87)*(.5+.45*Math.cos(j*3.8+a));
        beam(n,P(x,z,3.44),P(x+1.12,z+.42*Math.sin(j*1.99),3.47+.11*Math.cos(j*.71)**2),.095,.085,j%2?soot:oldWood);
      }
    });
  }
  for(const u of [.43,3.85,6.45,10.71,13.79,17.24,21.48,24.59,27.61]){
    beam(c.b,P(u,.01,3.18),P(u,12.61,3.18),.174,.243,soot);
    for(const v of [.37,12.24])beam(c.b,P(u,v,-.54),P(u,v,6.47),.164,.184,oldWood);
  }
  for(const [u,v,w]of [[2.1,6.76,2.35],[4.34,9.58,1.16],[12.1,10.21,3.04],[22.94,4.24,2.44],[25.72,7.05,1.62]]){
    block(c.b,s.f,u,u+.91,-.67,w,-v-.84,-v,paint('#785b4a'));
    c.collision.insert([box(u,u+.91,v,v+.84)]);
    for(let i=0;i<5;i++)block(c.b,s.f,u+.045*i,u+.91-.084*i,w+.073*i,w+.073*i+.073,-v-.81,-v-.061,i%2?ash:oldWood);
  }
  for(const [u,v]of [[3.5,3.2],[14.2,4.7],[24.4,9.4]]){
    for(let j=0;j<6;j++){
      const a=u-1.73+.32*j,b=v-j*.26;
      beam(c.b,P(a,b,s.land(a,b)+.043),P(u+1.4,b+.67,s.land(u+1.4,b+.67)+.09),.123,.091,j%2?ash:soot);
    }
  }
  brushTree(c,s,20.84,-3.45);
  grass(c,s,[.32,-1.2],[27.27,-1.2],118,.94,1.06);
  grass(c,s,[-1,-3.06],[29,-3.24],133,.87,.92);
  grass(c,s,[2.25,6.8],[26.2,6.9],57,3.11,.53);
}

export function chapaeva(c,r){
  // The 2013 street side has diagonal boards and two surviving white casings.
  // Satellite views show vegetation inside the outline, with no continuous roof.
  const s=site(c,r,2),{P}=s;
  const front=s.line([1.25,0],[7.61,0]);
  remains(c,front,[[2.04,1.07],[4.28,1.07]],2.86,true,true);
  plaque(c,front,5.98,2.39,.105,'8',.37,.41,'#eee5d8','#433733');
  c.detail(n=>{
    for(const side of [-1,1])for(let j=0;j<13;j++){
      const y=.32+j*.186;
      const a=side<0?.13:6.24,b=side<0?1.38:4.95;
      beam(n,front.point(a,y,.026),front.point(b,Math.max(.22,y-.67),.026),.045,.03,
        tone('#ae886b',.93+.2*Math.sin(j)));
    }
  });
  const left=s.line([1.25,9.95],[1.25,0]),right=s.line([7.61,0],[7.61,9.95]);
  remains(c,left,[[4.94,1.93,true],[7.57,1.07]],2.81,true);
  remains(c,right,[[5.01,1.71,true],[7.73,1.12]],2.72,true);
  remains(c,s.line([7.61,9.95],[1.25,9.95]),[[2.11,1.05],[4.51,1.19]],2.52,true);
  for(const u of [1.28,7.58]){
    beam(c.b,P(u,-.4,2.92),P(u,10.14,2.68),.211,.221,soot);
    for(const v of [.038,9.89])for(let j=0;j<12;j++){
      const d=v<1?-.21:10.18;
      beam(c.b,P(u,d,.31+j*.213),P(u,v,.31+j*.213),.193,.188,j%3?oldWood:ash);
    }
  }
  for(const v of [1.07,3.14,7.41,9.02])beam(c.b,P(1.2,v,2.81),P(7.64,v,2.72),.14,.123,soot);
  for(const [a,b,v]of [[.11,1.37,2.9],[7.52,9.13,2.85],[7.58,9.1,8.78],[.12,1.23,7.84]]){
    beam(c.b,P(a,v,s.land(a,v)+.08),P(b,v,s.land(b,v)+.09),.19,.156,oldWood);
  }
  for(const [a,b]of [[-8.76,.72],[8.29,13.95]])fence(c,s,[a,-13.86],[b,-13.59],.94,'#938579');
  grass(c,s,[-.56,-.85],[10.4,-.87],53,1.02,.93);
  grass(c,s,[4.1,.25],[4.2,10.18],51,2.31,.74);
  grass(c,s,[-.71,-6.5],[11.42,-6.4],64,3.54,.73);
}

function newLogHouse(c,s){
  // Neighbouring no. 37A is offset into the adjoining yard. It must not
  // occupy the former footprint of no. 37 or close the gap by the fence.
  const ring=s.box(-8.36,-2.37,6.87,15.67),Y=levels(c.at,ring).base;
  const color='#8c5333',roof='#66413b';
  const fs=solid(c,ring,Y,3.41,color,'plaster',.43,'#8b7a6a');
  c.collision.insert([ring]);
  for(const f of fs)timber(c,f,.43,3.41,color,true);
  const {P}=s,h=Y-s.y;
  const end=(x,v)=>P(x,v,h+3.34),peak=v=>P(-5.365,v,h+7.13);
  for(const u of [-8.87,-1.86]){
    pitch(c,end(u,6.36),end(u,16.03),peak(6.36),peak(16.03),roof);
    const side=u< -5?-8.36:-2.37;
    c.b.quad(P(side,6.87,h+3.37),P(side,15.67,h+3.37),P(side,15.67,h+3.91),P(side,6.87,h+3.91),paint('#70442e'));
  }
  for(const [i,v]of [[0,6.87],[2,15.67]]){
    c.b.face(end(-8.85,v),end(-1.88,v),peak(v),paint('#854b31'));
    block(c.b,fs[i],-.1,6.09,3.32,3.49,-.13,.18,paint('#5a3322'));
    light(c,fs[i],2.998,4.91,1.11,.97,2,i);
    c.detail(n=>{
      for(let j=0;j<18;j++){
        const r=3.24-.173*j;
        if(r>0)plane(n,fs[i],3-r,3+r,3.52+j*.19,3.56+j*.19,.009,tone(color,.73));
      }
    });
  }
  for(const u of [1.65,6.48])light(c,fs[3],u,1.31,1.21,1.28,2,2);
  light(c,fs[1],6.87,1.31,1.21,1.28,2,1);
  entry(c,fs[1],3.24,.49,1.05,2.05,'#653e2a');
  plaque(c,fs[0],1.89,3.055,.14,'Набережная   37А',1.24,.213);
  block(c.b,fs[0],.61,.95,1.77,2.21,.056,.205,paint('#b8b5a9'));
  for(const u of [.67,.9])beam(c.b,fs[0].point(u,2.18,.17),fs[0].point(u,3.37,.17),.033,.034,ash);
  gate(c,s,[-10.26,.9],[-7.26,.614],1.83,'#563934');
  gate(c,s,[-5.88,.484],[-.22,.01],1.83,'#563934');
  const box=s.line([-5.88,.484],[-.22,.01]);
  const gateTop=Math.max(s.land(-5.88,.484),s.land(-.22,.01))+1.83;
  block(c.b,box,.29,.59,gateTop-.58,gateTop-.12,.019,.204,paint('#274e3e'));
  plane(c.b,box,.334,.551,gateTop-.26,gateTop-.22,.214,paint('#b6b099'));
  const first=feeder(c,s,-3.91,-.89,6.91),last=feeder(c,s,16.2,-2.28,7.02);
  wire(c,first,fs[0].point(.81,3.44,.12),.38);
  for(const dz of [-.27,0,.27])wire(c,s.P(-3.91,-.89+dz,first[1]-s.y+.096),s.P(16.2,-2.28+dz,last[1]-s.y+.096),.55);
  beam(c.b,last,s.P(17.27,-2.24,s.land(17.27,-2.24)-.09),.127,.147,paint('#8b7964'));
  pad(c,[s.pt(-7.78,-4.66),s.pt(-5.43,-4.91),s.pt(-5.96,.76),s.pt(-5.96,2.22),s.pt(-7.26,2.29),s.pt(-7.26,.87)],'#9e9079');
  pad(c,[s.pt(-7.26,2.28),s.pt(-5.96,2.21),s.pt(-1.31,4.05),s.pt(-.04,6.25),
    s.pt(.42,9.42),s.pt(-.91,9.48),s.pt(-1.26,6.42),s.pt(-2.42,4.99),s.pt(-7.26,3.4)],'#aa9b80');
  grass(c,s,[-10.02,-.39],[-7.4,-.63],19,.31,.38);
  grass(c,s,[-5.64,-.78],[-.44,-.91],24,.34,.38);
}

export function embankment(c,r){
  // The 2019 log frontage is absent on 15 August 2025. Low traces
  // follow the old ends only. The footprint and wicket are traversable.
  const s=site(c,r,0);
  newLogHouse(c,s);
  fence(c,s,[-.22,.01],[12.56,-.24],1.19,'#817765');
  fence(c,s,[14.04,-.29],[17.81,-.37],1.15,'#8a7d69');
  fence(c,s,[17.81,-.37],[17.79,11.78],1.21,'#7c7364');
  for(const [a,b]of [[[1.1,.97],[1.13,6.2]],[[1.13,6.2],[5.4,6.25]],[[13.79,9.65],[15.94,9.62]]]){
    const at=([u,v])=>s.P(u,v,s.land(u,v)+.034);
    beam(c.b,at(a),at(b),.206,.093,ash);
  }
  pad(c,[[1.21,2.38],[2.4,1.56],[4.16,1.85],[5.06,3.97],[3.82,5.34],[1.19,4.82]].map(p=>s.pt(...p)),'#847558',.033);
  for(const [u,v]of [[2.45,2.17],[12.15,3.27],[14.12,8.39]]){
    for(let j=0;j<4;j++)beam(c.b,s.P(u,v+.2*j,s.land(u,v+.2*j)+.041),
      s.P(u+1.19-.18*j,v+.15*j,s.land(u+1.19-.18*j,v+.15*j)+.041),.14,.121,oldWood);
  }
  grass(c,s,[.69,-.37],[12.7,-.81],82,.48,.57);
  grass(c,s,[1.42,5],[15.6,5.51],168,4.24,.69);
  grass(c,s,[1.15,9.89],[15.63,9.84],43,1.24,.7);
  const sign=s.line([14.56,-2.96],[15.47,-3.46]),y=s.land(15.09,-3.24);
  const [x,,z]=sign.point(.5,0);
  shell(c.b,x,z,s.y+y-.14,s.y+y+2.94,.046,.041,ash,8);
  block(c.b,sign,.15,.85,y+2.31,y+3.01,-.044,.058,paint('#ece6d5'));
  plane(c.b,sign,.179,.821,y+2.338,y+2.981,.07,paint('#296799'));
  const p=(u,h)=>sign.point(u,y+h,.083);
  c.b.face(p(.214,2.409),p(.786,2.409),p(.5,2.919),paint('#fffcec'));
  c.b.face(p(.325,2.454),p(.675,2.454),p(.5,2.577),soot);
}
