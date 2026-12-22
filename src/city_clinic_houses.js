import { block, plane, wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { paint, tone, trim, metal, xz, solid, frames, light, entry, pad, gable, drain, plaque } from './newtown_forms.js';
import { hut, house, bath } from './city_clinic_plan.js';
import { pitch, pale, point, baseOf, fence, walk, flag, boarded, box } from './city_clinic_forms.js';

function planks(c,f,h,rise,fill,vertical){
  const w=f.length,p=f.point;
  c.detail(b=>{
    if(vertical){
      for(let u=.032;u<w;u+=.17){
        const v=Math.min(w,u+.154),k=x=>h+2*rise*Math.min(x,w-x)/w;
        const col=tone(fill,.87+.22*Math.abs(Math.sin(u*24)));
        b.quad(p(u,.41,.011),p(v,.41,.011),p(v,k(v),.011),p(u,k(u),.011),col);
      }
    }else{
      for(let y=.49;y<h+rise-.025;y+=.247){
        const d=y>h?(y-h)/rise*w*.5:0;
        plane(b,f,d,w-d,y,y+.033,.017,tone(fill,.69));
        plane(b,f,d,w-d,y+.034,y+.049,.017,tone(fill,1.23));
      }
    }
  });
}

function slattedFence(c,a,b,h=1.33,fill='#7c745e'){
  fence(c,a,b,h,'wood',fill);
}

function firewood(c,a,b,h){
  const f=wallFrame(a,b,baseOf(c,[a,b])),w=f.length;
  block(c.b,f,0,w,-.18,h,-.78,.02,paint('#675344'));
  block(c.b,f,-.21,w+.23,h,h+.07,-.9,.14,paint('#999b98'));
  c.collision.insert([box(f,0,w,-.78,0)]);
  c.detail(n=>{
    const colors=['#89745d','#8e745d','#a38b6c','#ac8e65','#947156','#b49d7b'].map(paint);
    for(let j=0;j<h-.12;j+=.142)for(let k=.09+.071*(Math.round(j/.142)%2);k<w-.08;k+=.16){
      const z=Math.floor((k+2*j)*393.31),q=j+.022*Math.sin(z);
      const P=(u,v)=>f.point(u+k,q+v,.041+.02*Math.sin(z*5));
      n.quad(P(-.071,.032),P(.055,.001),P(.074,.081),P(.01,.142),colors[z%6]);
      n.face(P(.01,.142),P(-.071,.116),P(-.071,.032),colors[z%6]);
    }
    for(let u=.17;u<w;u+=1.67)block(n,f,u-.048,u+.048,-.087,h+.03,.05,.145,paint('#79624e'));
  });
}

function stack(c,f,u,y,d,col=metal){
  block(c.b,f,u-.149,u+.149,y,y+1.84,d-.143,d+.143,col);
  block(c.b,f,u-.197,u+.197,y+1.76,y+1.86,d-.192,d+.192,pitch);
}

// Уральская, 10. The source tag says hotel. The photo shows a small timber
// house, two barred windows, a shuttered loft and a lean timber fence.
// There is no hotel sign, so the model does not invent one.
export function cottage(c,ring){
  const y=baseOf(c,ring),h=3.78,rise=3.81,color='#9a7e62';
  const f=solid(c,ring,y,h,color,'plaster',.44,'#72624d'),g=f[0];
  for(const [i,w]of f.entries())planks(c,w,h,i%2?0:rise,color,true);
  gable(c,ring,y,h,rise,'#8f8884','#705948',1,0,.59);
  const mid=g.length*.5;
  block(c.b,g,-.24,g.length+.24,3.39,3.76,-.012,.138,paint('#5c4034'));
  block(c.b,g,mid-.57,mid+.57,h+1.29,h+2.65,.04,.135,paint('#513d32'));
  plane(c.b,g,mid-.49,mid+.49,h+1.38,h+2.56,.15,paint('#726859'));
  for(const u of [mid-1.61,mid+1.61]){
    light(c,g,u,1.33,1.33,1.92,2,1,trim,0,true);
    c.detail(n=>{
      for(let i=-2;i<=2;i++){
        const s=u+i*.204;
        beam(n,g.point(s,1.36,.162),g.point(s,3.21,.162),.023,.025,pale);
        if(i<2)for(const a of [1.36,1.89,2.43]){
          beam(n,g.point(s,a,.16),g.point(s+.21,a+.46,.16),.022,.021,pale);
          beam(n,g.point(s+.21,a,.16),g.point(s,a+.46,.16),.022,.021,pale);
        }
      }
      block(n,g,u-.77,u+.77,3.23,3.34,.013,.172,trim);
    });
  }
  for(const u of [2.43,5.48])light(c,f[2],u,1.29,1.35,1.68,2,1,trim);
  entry(c,f[1],3.37,.49,1.15,2.15,'#704d39');
  light(c,f[1],8.62,1.29,1.38,1.69,2,4,trim);
  stack(c,f[0],4.89,6.88,-4.37,pitch);

  const g0=hut(-6.8,-3.62),g1=hut(.35,-3.61),g2=hut(9.86,-3.59),g3=hut(11.25,-3.59);
  slattedFence(c,g0,g1,1.19);
  fence(c,g1,g2,1.48,'bars','#49514e');
  fence(c,g3,[-6774.6,-118.9],1.42,'bars','#49514e');
  const hinge=wallFrame(g2,g3,.05);
  const f0=xz(hinge.point(.55,0,-1.15));
  fence(c,g3,f0,1.43,'bars','#49514e');
  walk(c,[hut(10.45,-5.17),hut(10.45,-2.27),hut(10.39,3.35),hut(9.31,3.35)],1.04,'#b7a892');
  firewood(c,hut(1.27,-.71),hut(4.11,-.7),.74);
  // Long parallel vegetable beds in the garden behind the cottage.
  for(let i=0;i<4;i++)pad(c,hut.rect(.55+i*2.06,14.07,1.83+i*2.06,21.7),i%2?'#81704c':'#756445',.031);
}

function garage(c){
  // Unfinished pale blockwork west of the new timber house, August 2025.
  // Model the actual open window holes and missing roof.
  const r=house.rect(-17.72,-1.1,-8.25,9.47),y=baseOf(c,r);
  const edge=frames(r,y),H=3.19,fill=paint('#b5b3ad'),joint=paint('#93938d');
  for(const [i,f]of edge.entries()){
    const holes=i===0?[[1.35,3.37,1.49,2.56],[6.25,8.29,1.49,2.56]]:
      i===1?[[1.59,4.6,.07,2.65],[7.86,8.95,.12,2.46]]:i===3?[[3.73,5.83,1.42,2.58]]:[];
    const piece=(a,b,lo,hi)=>{
      if(b-a<.01||hi-lo<.01)return;
      block(c.b,f,a,b,lo,hi,-.31,.01,fill);
      c.detail(n=>{
        for(let j=0;j<10;j++){
          const l=.08+j*.312,h=l+.30;
          if(l>hi||h<lo)continue;
          plane(n,f,a,b,l,l+.018,.013,joint);
          for(let u=.67*(j%2?.5:1);u<f.length;u+=.67)
            if(u>a&&u<b)plane(n,f,u-.009,u+.008,Math.max(l,lo),Math.min(h,hi),.013,joint);
        }
      });
    };
    let pos=0;
    for(const [a,b,lo,hi]of holes){
      piece(pos,a,-.24,H);
      piece(a,b,-.24,lo);
      piece(a,b,hi,H);
      block(c.b,f,a-.13,b+.13,hi,hi+.18,-.31,.024,joint);
      pos=b;
    }
    piece(pos,f.length,-.24,H);
  }
  c.collision.insert([r]);
  const planks=wallFrame(house(-16.91,-2.2),house(-12.57,-2.2),y);
  for(let i=0;i<4;i++)block(c.b,planks,0,4.34,.13+i*.2,.283+i*.2,-.43,.19,paint('#586e90'));
}

export function replacement(c,ring){
  const y=baseOf(c,ring),h=3.61,rise=4.3,logs='#ac633e';
  const f=solid(c,ring,y,h,logs,'plaster',.44,'#574b41');
  for(const [j,w]of f.entries())planks(c,w,h,j%2?0:rise,logs,false);
  gable(c,ring,y,h,rise,'#7f3f34',logs,1,0,.51);
  const joinery=paint('#392f2d'),front=f[0];
  // Dark fascia and a three-part attic window define the front gable.
  for(const x of [0,11.15]){
    const a=front.point(x<1?-.57:11.72,h-.117,.59);
    beam(c.b,a,front.point(5.575,h+rise,.59),.19,.23,joinery);
  }
  for(const u of [2.33,8.68])light(c,front,u,1.22,2.18,1.49,3,4,joinery);
  light(c,front,5.58,4.31,2.22,1.36,3,2,joinery);
  plaque(c,front,.81,2.64,.133,'61',.57,.26,'#35516e');
  for(const u of [3.16,7.99])light(c,f[2],u,1.27,1.88,1.44,3,4,joinery);
  light(c,f[2],5.57,4.33,2.21,1.44,3,2,joinery);
  for(const u of [2.13,6.07,10.23])light(c,f[1],u,1.26,1.93,1.45,3,5,joinery);
  light(c,f[3],10.93,1.18,1.11,1.43,2,5,joinery);
  for(const u of [.48,10.69])drain(c,front,u,.13,h+.08,joinery);
  stack(c,front,6.31,6.63,-7.51,pitch);

  const wing=house.rect(-3.85,3.19,.02,9.64);
  const wf=solid(c,wing,y,3.26,'#c9b7a2','brick',.37,'#706761');
  gable(c,wing,y,3.29,1.82,'#505e77','#bda58e',0,0,.22);
  entry(c,wf[3],3.42,.41,1.26,2.21,'#625443');
  light(c,wf[0],1.94,1.36,1.57,1.34,2,5,joinery);
  c.collision.insert([wing]);
  garage(c);
  const road=[-6969.6,-364.31];
  walk(c,[road,house(-4.45,-9.65),house(-5.6,-4.22),house(-5.81,6.14)],3.78,'#978773');
  pad(c,house.rect(-17.6,-5.74,-4.59,-1.09),'#a89680',.051);
  // Keep the open entrance and the surviving western boundary of the lot.
  slattedFence(c,[-7004.2,-362.8],house(-18.4,-6.5),1.35);
  slattedFence(c,[-7027.5,-274.7],[-7004.2,-362.8],1.42);
  slattedFence(c,house(-8.14,-1.4),house(-7.42,-1.43),1.28);
  slattedFence(c,house(-3.9,-.81),house(-1.83,-.81),1.28);
  const base=wallFrame(house(-19.7,-7.24),house(-15.23,-7.24),c.at(...house(-17.6,-7.24)));
  for(let j=0;j<4;j++)block(c.b,base,j*.059,4.48-j*.06,-.05+j*.215,.116+j*.215,-.13,.91,paint('#a69f92'));
}

export function bathHouse(c,ring){
  // The L-shaped outline consists of the pitched bathhouse and the lower
  // shed facing the green palisade. Keep their common wall inside.
  const [a,b,d,e,g,h]=ring,corner=bath(0,5.72);
  const y=baseOf(c,ring),low=[a,b,d,corner],high=[corner,e,g,h];
  const f=solid(c,low,y,2.65,'#807162','plaster',.24,'#504638');
  for(const w of f)boarded(c,w,.26,2.64,'#82725d');
  const l=f[0].length,u=f[0].point;
  c.b.quad(u(-.29,2.9,.32),u(l+.31,2.9,.32),u(l+.31,2.62,-5.89),u(-.29,2.62,-5.89),paint('#a49e95'));
  block(c.b,f[0],-.2,l+.2,2.63,2.9,-.21,.22,paint('#615243'));
  for(const [i,w] of f.entries())if(i%2){
    const s=i===1?0:w.length;
    c.b.face(w.point(0,2.64),w.point(w.length,2.64),w.point(s,2.91),paint('#7b6b59'));
  }
  entry(c,f[1],2.87,.22,1.2,1.95,'#655243',0,false);
  const wood='#71503a',body=solid(c,high,y,2.59,wood,'brick',.23,'#433c34');
  gable(c,high,y,2.64,2.08,'#535863','#694c3c',1,0,.22);
  for(const [i,w] of body.entries())planks(c,w,.24+2.35,i%2?0:2.08,wood,false);
  stack(c,body[1],4.77,3.37,-1.61,pitch);
  flag(c,body[0],2.01,4.36,-1.16,.7);
  light(c,body[1],3.35,1.4,.67,.56,1,2,pale);
  slattedFence(c,[-6685.9,-48.7],[-6684,-50.8],1.54,'#3f7052');
  slattedFence(c,[-6684,-50.8],[-6667.5,-36.6],1.54,'#3b7550');
  const stack1=[-6667.5,-36.6],stack2=[-6671.46,-31.79];
  firewood(c,stack1,stack2,1.63);
  firewood(c,[-6674.33,-28.29],[-6678.79,-23.18],1.29);
  walk(c,[[-6671.86,-31.39],[-6673.78,-29.17]],.89,'#b0a188');
}
