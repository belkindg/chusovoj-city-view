// Two sites that were bare foundations on the Google panoramas. The 2025
// view from Kirova shows a log house. Only the footprint, roof and yard
// boundaries at Koscheeva 98 can be read from the later aerial views.
import { block, plane, wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { paint, tone, levels, solid, light, entry, xz } from './newtown_forms.js';
import { roof, track, grade, fence, garage, occupied, siding } from './city_wooden_joinery.js';

const enamel=paint('#ede9dc'),busBlue=paint('#285c9c'),ink=paint('#20292c'),zinc=paint('#929793');
function busSign(c,f,u,d){
  const y=grade(c,f,u,d),t=y+3.369;
  block(c.b,f,u-.041,u+.041,y+2.416,t,d-.089,d-.007,zinc);
  block(c.b,f,u-.322,u+.322,t-.59,t+.51,d-.039,d+.048,busBlue);
  plane(c.b,f,u-.268,u+.268,t-.221,t+.354,d+.057,enamel);
  c.detail(b=>{
    plane(b,f,u-.225,u+.225,t+.01,t+.199,d+.068,ink);
    for(let i=0;i<4;i++)plane(b,f,u-.203+i*.103,u-.122+i*.103,t+.104,t+.178,d+.081,enamel);
    for(const x of [u-.146,u+.149])block(b,f,x-.039,x+.039,t-.032,t+.037,d+.067,d+.088,ink);
  });
}
function crossing(c,f){
  const a=-9.988,r=-6.265,d=14.46;
  for(let i=0;i<12;i++){
    const across=d-2.929+i*.49;
    track(c,f,a,r,across,across+.482,i%2?'#ece4c9':'#dab646',.228);
  }
  for(const [u,v,s] of [[a-.27,10.706,-1],[r+.26,18.188,1]]){
    const [x,y,z]=f.point(u,0,v);
    const pole=wallFrame([x,z],xz(f.point(u,0,v+s)),c.at(x,z));
    block(c.b,pole,-.044,.044,-.097,3.22,-.036,.037,zinc);
    block(c.b,pole,-.47,.47,2.263,3.202,-.049,.047,paint('#dce64b'));
    for(const sign of [-1,1]){
      const at=(x,h,d)=>pole.point(x,h,d*sign);
      plane(c.b,pole,-.374,.374,2.356,3.109,.058*sign,busBlue);
      c.b.face(at(-.331,2.427,.063),at(.331,2.427,.063),at(0,3.041,.063),enamel);
      c.detail(b=>{
        for(const q of [-1,1]){
          beam(b,at(0,2.621,.079),at(q*.096,2.516,.079),.022,.031,ink);
          beam(b,at(0,2.736,.079),at(q*.085,2.659,.079),.019,.023,ink);
        }
        beam(b,at(0,2.758,.079),at(0,2.613,.079),.037,.058,ink);
        plane(b,pole,-.031,.031,2.763,2.828,.086*sign,ink);
        for(let i=-2;i<=2;i++)plane(b,pole,i*.084-.03,i*.084+.03,2.46,2.484,.086*sign,ink);
      });
    }
  }
}
function shelter(c,f){
  const l=-4.42,r=-.072,a=4.617,b=6.384;
  const g=grade(c,f,(l+r)/2,b),top=g+2.41,p=f.point;
  const panel=paint('#284b70'),rail=paint('#305980');
  block(c.b,f,l-.29,r+.34,g-.168,g+.109,a-.174,b+.419,paint('#b4aa92'));
  track(c,f,-10.197,r+.413,b+.419,11.561,'#a99c84',.094);
  occupied(c,f,l,r,a,a+.112);
  block(c.b,f,l,r,g-.18,top,a,a+.111,panel);
  for(const x of [l,r]){
    occupied(c,f,x-.05,x+.05,a,b-.21);
    block(c.b,f,x-.041,x+.041,g-.127,top,a,b-.151,busBlue);
    beam(c.b,p(x,g+.026,b-.151),p(x,top,b+.494),.078,.088,rail);
    beam(c.b,p(x,top,a-.071),p(x,top,b+.494),.129,.122,busBlue);
  }
  block(c.b,f,l-.119,r+.114,top-.038,top+.07,a-.096,b+.495,busBlue);
  c.detail(n=>{
    for(let x=l+.053;x<r;x+=.138){
      block(n,f,x,x+.044,g+.1,top,a-.029,a+.114,tone(panel,.7));
      block(n,f,x,x+.051,top+.054,top+.11,a-.096,b+.495,tone(busBlue,1.17));
    }
    for(const x of [l,r])for(let d=a;d<b-.17;d+=.132)
      block(n,f,x-.059,x+.059,g+.097,top,d,d+.044,tone(busBlue,.77));
    block(n,f,r-.075,r-.068,g+1.838,g+2.208,a+.58,b-.415,paint('#caa42e'));
    block(n,f,r-.075,r-.069,g+.922,g+1.716,a+.262,b-.732,paint('#cec3a6'));
    for(let i=0;i<5;i++)block(n,f,r-.077,r-.073,g+1.008+.113*i,g+1.028+.113*i,a+.376,b-.811,zinc);
    block(n,f,r-.622,r-.351,g+.097,g+.568,b-.661,b-.362,panel);
  });
  occupied(c,f,l+.37,r-.84,a+.144,a+.639);
  block(c.b,f,l+.367,r-.84,g+.484,g+.591,a+.174,a+.639,rail);
  block(c.b,f,l+.367,r-.84,g+.771,g+.994,a+.109,a+.177,rail);
  for(const x of [l+.566,r-1.031])block(c.b,f,x-.055,x+.055,g+.014,g+.506,a+.226,a+.541,panel);
  busSign(c,f,l+.18,b+.189);crossing(c,f);
}
function logs(c,w,n,height){
  const h=height/n,L=w.length;
  for(const x of [.068,L-.068])block(c.b,w,x-.083,x+.083,.321,.32+height,.005,.057,enamel);
  c.detail(b=>{
    const colors=['#693f28','#815439','#724933','#69412c','#794e34'].map(paint);
    for(let i=0;i<n;i++){
      const y=.32+h*(i+.5),k=colors[(i*3)%colors.length];
      const edge=(x,j)=>w.point(x,y+h*.5*Math.sin(j*Math.PI/4),.004+.049*Math.cos(j*Math.PI/4));
      for(let j=-2;j<2;j++)b.quad(edge(-.037,j),edge(L+.037,j),edge(L+.037,j+1),edge(-.037,j+1),tone(k,j===-2 ? .74 : j===1 ? 1.12 : 1));
      for(const x of [.054,L-.054]){
        const d=i%2 ? .147 : .105,s=h*.49;
        const corner=(j,v)=>w.point(x+s*Math.cos(j*Math.PI/4),y+s*Math.sin(j*Math.PI/4),v);
        for(let j=0;j<8;j++){
          b.face(w.point(x,y,d),corner(j,d),corner(j+1,d),enamel);
          b.quad(corner(j,.044),corner(j+1,.044),corner(j+1,d),corner(j,d),paint('#c6b493'));
        }
      }
    }
  });
}
function meadow(c,f){
  c.detail(b=>{
    const colors=['#948243','#a49d58','#787942','#9a8e54','#7e8539','#b69c60'].map(paint);
    for(let i=0;i<342;i++){
      const u=-8.5+20*((i*503)%821)/821,d=-5.6+11.96*((i*217)%515)/515;
      if((d<.44&&u>-.54&&u<6.91)||(d>4.1&&u>-4.93&&u<.552)||d>5.856)continue;
      const y=grade(c,f,u,d),h=.381+.54*((i*59)%71)/71;
      for(let j=-2;j<3;j++){
        const w=.028+.013*Math.cos(i+j),a=u+j*.057,z=d+.071*Math.sin(227*i+2*j);
        b.face(f.point(a-w,y-.078,z),f.point(a+w,y-.078,z),f.point(a+j*.086,y+h*(.92+.26*Math.sin(i+4*j)),z+.148*Math.sin(i*4+j)),colors[(i+j+6)%6]);
      }
    }
  });
}
export function logCabin(c,ring){
  const Y=levels(c.at,ring).mean,eave=3.783,rise=4.607;
  const [back,east,f,west]=solid(c,ring,Y,eave,'#61402f','plaster',.32,'#715e51');
  roof(c,f,back,eave,[[0,0],[.5,rise],[1,0]],'#673f36','#724831','#673d2d',.339);
  for(const w of [back,f])logs(c,w,18,eave-.32);
  // One fewer course below the overhang on the two eaves.
  for(const w of [west,east])logs(c,w,17,eave-.572);
  for(const t of [.284,.694])light(c,f,f.length*t,1.336,.981,1.567,1,0,enamel,.059);
  for(const w of [west,east])block(c.b,w,w.length*.483,w.length*.483+.091,.317,eave-.269,.056,.114,paint('#b6ac95'));
  c.detail(b=>{
    for(const w of [f,back]){
      for(let y=.062;y<rise;y+=.152){
        const u=w.length*.5*y/rise;
        plane(b,w,u,w.length-u,eave+y,eave+y+.019,.012,paint('#4e3024'));
      }
    }
  });
  entry(c,back,3.061,.416,1.035,2.159,'#754635',0,false);
  track(c,back,2.129,4.024,0,1.86,'#92866f');
  meadow(c,f);shelter(c,f);
}
export function koscheeva(c,ring){
  const Y=levels(c.at,ring).mean,eave=3.764,L=3.18;
  const [g,side,f]=solid(c,ring,Y,eave,'#d7b67e','plaster',.56,'#827763');
  roof(c,f,g,eave,[[0,0],[.5,3.357],[1,0]],'#b9bfc0','#ceb28a','#929694',.311);
  const r=f.length;
  for(const w of [g,f,side]){
    siding(c,w,0,w.length,.562,eave,'#d0b484',.174);
    for(const x of [0,w.length-.163])block(c.b,w,x,x+.163,.548,eave,.014,.077,enamel);
    for(const t of [.217,.527,.813])light(c,w,w.length*t,1.269,1.374,1.635,2,3,enamel,0,true);
  }
  for(const w of [f,g])light(c,w,w.length*.5,4.392,1.209,1.22,2,3,enamel);
  const [porch,end]=solid(c,occupied(c,f,r,r+L,-.028,-10.522),Y,2.99,'#c5a36e','plaster',.537,'#806d5b');
  const p=(u,d)=>f.point(u,3.773-(u-r)*.247,d);
  c.b.quad(p(r-.05,.332),p(r+L+.31,.332),p(r+L+.31,-10.882),p(r-.05,-10.882),paint('#a3a9a9'));
  beam(c.b,p(r-.05,.332),p(r+L+.31,.332),.117,.153,zinc);
  for(const d of [-.028,-10.523])c.b.face(p(r,d),p(r+L,d),f.point(r,2.987,d),paint('#c0a06e'));
  c.detail(b=>{
    for(let d=.205;d>-10.9;d-=.727)beam(b,p(r,d),p(r+L+.31,d),.031,.029,zinc);
  });
  light(c,end,end.length*.568,1.216,2.633,1.16,4,2,enamel);
  entry(c,porch,1.641,.656,1.15,2.127,'#775741',0,true);
  track(c,f,10.437,12.126,-.042,14.612,'#b2a184');
  garage(c,f,15.57,20.11,-3.805,2.226,2.363,'#949390','#636c66','#817977',3.181);
  track(c,f,15.841,19.84,2.226,15.92,'#a09075');
  const boundary='#554e47';
  fence(c,f,-2.275,10.39,5.812,1.594,boundary,false,6.92);
  fence(c,f,12.191,15.65,7.072,1.594,boundary,false,7.398);
  fence(c,f,19.949,21.31,7.784,1.594,boundary,false,7.92);
  const east=wallFrame(xz(f.point(-3.23,0,-12.76)),xz(f.point(-3.23,0,4.711)),Y);
  fence(c,east,0,east.length,0,1.583,boundary);
  fence(c,f,-3.23,-2.275,4.711,1.593,boundary,false,5.812);
}
