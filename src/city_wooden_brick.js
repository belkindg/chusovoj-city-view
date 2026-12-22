// Kalinina 9. Its eight-sided outline contains a recessed porch at one end,
// the main two-storey section and a second setback at the garage.
import { block, plane, wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { paint, tone, solid, frames, levels, light, entry, plaque, surface, mix, xz } from './newtown_forms.js';
import { roof, track, grade, fence, occupied } from './city_wooden_joinery.js';

const sand=paint('#e6d4b3'),brick=paint('#ab4d32'),stucco=paint('#f0cbbb'),lime=paint('#f4e9d8');
const iron=paint('#372d29'),umber=paint('#6b4432'),white=paint('#f7eee4');
const band=(c,f,l,r,lo,hi,d=.029,col=brick)=>surface(c.brick,f,l,r,lo,hi,d,col,2.7,2.64);

// Fine iron scrolls are ribbons on the face of a grille.
function wire(b,f,x,y,u,v,d,w=.019){
  const a=Math.atan2(v-y,u-x),dx=Math.sin(a)*w*.5,dy=-Math.cos(a)*w*.5;
  b.quad(f.point(x+dx,y+dy,d),f.point(x-dx,y-dy,d),f.point(u-dx,v-dy,d),f.point(u+dx,v+dy,d),iron);
}
function curl(b,f,x,y,rad,d,sign){
  const p=t=>[x+rad*(1-t)*Math.cos(t*7.5)*sign,y+rad*(1-t)*Math.sin(t*7.5)];
  for(let i=0;i<17;i++)wire(b,f,...p(i/17),...p((i+1)/17),d,.019);
}
function grille(c,f,u){
  const w=2.08,l=u-w/2,r=u+w/2,y=.91,t=2.957;
  plane(c.b,f,l-.21,r+.21,y-.109,t+.024,.013,lime);
  c.b.face(f.point(l-.258,t,.017),f.point(u,t+.354,.017),f.point(r+.258,t,.017),lime);
  light(c,f,u,y,w,t-y,2,3,white,.025);
  c.detail(b=>{
    for(let k=0;k<2;k++){
      const x=u+(k-.5)*w/2;
      for(let j=-2;j<=2;j++)plane(b,f,x+j*.182-.009,x+j*.182+.009,y+.019,t-.013,.169,iron);
      for(const s of [-1,1]){
        wire(b,f,x,(y+t)/2,x+.413*s,t-.127,.179);
        wire(b,f,x,(y+t)/2,x+.413*s,y+.137,.179);
        curl(b,f,x+.15*s,y+.26,.159,.18,s);
        curl(b,f,x+.15*s,t-.27,.159,.18,s);
      }
    }
  });
}

function roundWindow(c,f,u){
  const b=c.b,y=8.24,r=.767;
  band(c,f,u-r-.41,u+r+.41,y-.29,y+.395);
  plane(b,f,u-r-.06,u+r+.06,y-.084,y+.395,.053,lime);
  plane(b,f,u-r+.03,u+r-.03,y,y+.397,.065,paint('#444747'));
  const p=(j,s,d)=>f.point(u+Math.cos(j*Math.PI/20)*s,y+.39+Math.sin(j*Math.PI/20)*s,d);
  for(let j=0;j<20;j++){
    b.quad(p(j,r,.035),p(j+1,r,.035),p(j+1,r+.408,.035),p(j,r+.408,.035),j%2?brick:tone(brick,.9));
    b.quad(p(j,r-.069,.053),p(j+1,r-.069,.053),p(j+1,r+.07,.053),p(j,r+.07,.053),lime);
    b.face(f.point(u,y+.39,.062),p(j,r-.051,.062),p(j+1,r-.051,.062),paint('#414a4a'));
  }
  plane(b,f,u-.046,u+.046,y-.014,y+1.105,.072,white);
  block(b,f,u-r-.08,u+r+.08,y-.084,y-.009,.017,.164,lime);
}
function motif(c,f,columns,y){
  const step=f.length/(columns+1);
  for(let i=1;i<=columns;i++){
    const u=step*i,w=Math.min(.444,step*.36);
    band(c,f,u-w,u+w,y+.115,y+.254);
    band(c,f,u-w*.57,u+w*.57,y,y+.115);
  }
}
function upper(c,f,g){
  const L=f.length,m=L/2;
  for(const wall of [f,g]){
    const n=wall.length;
    c.brick.face(wall.point(0,6.98,.008),wall.point(n,6.98,.008),wall.point(n*.5,11.68,.008),
      sand,[[0,6.98/2.64],[n/2.7,6.98/2.64],[n/5.4,11.68/2.64]]);
    band(c,wall,0,n,3.71,4.66);
    for(const t of [.278,.722]){
      const u=t*n,w=n*.292;
      band(c,wall,u-w*.5-.216,u+w*.5+.216,4.61,6.71,.037);
      light(c,wall,u,4.67,w,1.807,2,2,white,.058);
    }
    for(const x of [0,n-.56])for(let j=0;j<4;j++)band(c,wall,x,x+.56,4.5+j*.739,5.13+j*.739,.049);
    motif(c,wall,7,6.929);
  }
  for(let i=0;i<6;i++)band(c,f,m+(i-2.5)*1.39-.22,m+(i-2.5)*1.39+.22,7.58,7.83);
  for(const y of [5.1,5.77,6.46]){
    band(c,f,m-.256,m+.256,y-.067,y+.067);
    band(c,f,m-.113,m+.113,y-.207,y+.2,.035);
  }
  roundWindow(c,f,m);
  light(c,g,g.length*.5,8.12,1.24,1.328,2,0,white,.025,true);
}
function wing(c,ring,Y,lo,hi,col,base){
  const wall=frames(ring,Y),low=Math.min(lo,hi),high=Math.max(lo,hi);
  for(const [i,f] of wall.entries()){
    if(i===1||i===3){
      const h=i===1?hi:lo;
      if(h>base)band(c,f,0,f.length,base,h,.003,col);
      continue;
    }
    if(low>base)band(c,f,0,f.length,base,low,.003,col);
    const x=(hi>lo)===(i===0)?f.length:0;
    c.brick.face(f.point(0,low,.003),f.point(f.length,low,.003),f.point(x,high,.003),col,
      [[0,low/2.64],[f.length/2.7,low/2.64],[x/2.7,high/2.64]]);
  }
  const a=wall[0],z=wall[2];
  const slope=(hi-lo)/a.length;
  const p=a.point(-.32,lo-.32*slope,.39),q=a.point(a.length+.32,hi+.32*slope,.39);
  const r=z.point(z.length+.32,lo-.32*slope,.34),s=z.point(-.32,hi+.32*slope,.34);
  c.b.quad(p,q,s,r,umber);beam(c.b,p,q,.152,.163,umber);
  beam(c.b,p,r,.123,.159,umber);beam(c.b,q,s,.123,.159,umber);
  c.detail(b=>{
    for(let i=1;i<13;i++)beam(b,mix(p,r,i/13),mix(q,s,i/13),.031,.039,paint('#523a2c'));
  });
  return wall;
}
function porch(c,f){
  const x=f.length*.5,y=Math.max(.213,grade(c,f,x,0)+.62),t=y+2.33;
  entry(c,f,x,y,1.079,2.157,'#644034',0,false);
  c.b.face(f.point(x-.829,t-.1,.019),f.point(x,t+.175,.019),f.point(x+.829,t-.1,.019),lime);
  const p=(i,d)=>f.point(x+1.166*Math.cos(i*Math.PI/18),t+.847*Math.sin(i*Math.PI/18),d);
  for(let i=0;i<18;i++){
    c.b.quad(p(i,0),p(i+1,0),p(i+1,1.283),p(i,1.283),paint('#593b2e'));
    beam(c.b,p(i,1.297),p(i+1,1.297),.052,.064,iron);
  }
  beam(c.b,p(0,1.297),p(18,1.297),.036,.043,iron);
  c.detail(b=>{
    for(const s of [-1,1]){
      const u=x+1.118*s;
      beam(b,f.point(u,t-.994,.05),f.point(u,t,.05),.066,.06,iron);
      beam(b,f.point(u,t-.824,.055),f.point(u,t,1.267),.041,.044,iron);
      curl(b,f,x+.679*s,t+.142,.192,1.315,s);
      curl(b,f,x+.38*s,t+.304,.263,1.315,s);
    }
    wire(b,f,x,t,x,t+.844,1.319,.026);
    for(const lo of [.433,1.277]){
      const hi=lo+.707;
      for(const x0 of [x-.417,x+.417])plane(b,f,x0-.018,x0+.018,y+lo,y+hi,.156,umber);
      for(const h of [lo,hi])plane(b,f,x-.43,x+.43,y+h-.017,y+h+.017,.156,umber);
    }
  });
  track(c,f,x-.855,x+.855,0,9.563,'#b8a58c');
}
function garageFront(c,f){
  const u=f.length*.517,l=u-1.383,r=u+1.383;
  const y=Math.max(grade(c,f,l,.16),grade(c,f,r,.16))+.097,t=y+2.42;
  plane(c.b,f,l-.168,r+.168,y-.11,t+.041,.014,lime);
  c.b.face(f.point(l-.152,t,.014),f.point(u,t+.356,.014),f.point(r+.152,t,.014),lime);
  block(c.b,f,l,r,y-.239,t,.019,.091,paint('#2c2d2c'));
  plane(c.b,f,u-.019,u+.019,y,t,.096,iron);
  c.detail(b=>{
    const gold=paint('#91805a');
    for(const x of [l+.178,r-.178])for(const h of [y+.32,t-.374]){
      const s=x<u?1:-1;
      block(b,f,x-.05,x+.05,h-.18,h+.18,.095,.146,gold);
      plane(b,f,x,x+s*.471,h-.021,h+.021,.123,gold);
      for(const j of [-1,1])b.face(f.point(x+s*.302,h,.135),f.point(x+s*.38,h,.135),f.point(x+s*.316,h+j*.102,.135),gold);
    }
  });
  motif(c,f,4,3.701);
  band(c,f,u+.279,u+1.328,4.04,5.217);
  light(c,f,u+.804,4.155,.759,.951,1,2,lime,.029);
  track(c,f,l-.47,r+.437,0,8.185,'#a3937e');
}
function brickPier(c,f,x,d,h=2.17){
  const y=grade(c,f,x,d),w=.19;
  occupied(c,f,x-w,x+w,d-.166,d+.166);
  block(c.b,f,x-w,x+w,y-.21,y+h,d-.183,d+.183,brick);
  band(c,f,x-w,x+w,y-.11,y+h,d+.186);
  block(c.b,f,x-.255,x+.255,y+h-.024,y+h+.071,d-.242,d+.242,paint('#91503a'));
  block(c.b,f,x-.13,x+.13,y+h+.071,y+h+.164,d-.127,d+.127,brick);
}
function entranceArch(c,f,u,d){
  const y=grade(c,f,u,d)+1.889,r=.917;
  for(const x of [u-r,u+r]){
    occupied(c,f,x-.203,x+.203,d-.168,d+.168);
    block(c.b,f,x-.204,x+.204,y-2.137,y+.171,d-.19,d+.19,brick);
    band(c,f,x-.204,x+.204,y-1.93,y+.171,d+.194);
  }
  const arc=(i,top,o)=>{
    const p=i/16,t=p*2-1;
    return f.point(u+t*(top?r+.174:r-.167),y+(top ? .273 : 0)+.386*(1-t*t),d+o);
  };
  for(let i=0;i<16;i++){
    const col=i%2?brick:tone(brick,.88);
    for(const o of [-.186,.186])c.b.quad(arc(i,false,o),arc(i+1,false,o),arc(i+1,true,o),arc(i,true,o),col);
    for(const top of [false,true])c.b.quad(arc(i,top,-.186),arc(i,top,.186),arc(i+1,top,.186),arc(i+1,top,-.186),col);
  }
  // Hinge the openwork gate into the garden and leave an accessible passage.
  const gate=wallFrame(xz(f.point(u-r+.193,0,d)),xz(f.point(u-r+.742,0,d-1.268)),f.point(0,0)[1]);
  c.detail(b=>{
    const L=gate.length;
    for(const v of [y-1.805,y-.077])beam(b,gate.point(0,v),gate.point(L,v),.031,.034,iron);
    for(let i=0;i<=6;i++)plane(b,gate,i*L/6-.013,i*L/6+.013,y-1.8,y-.083,0,iron);
    for(const z of [y-1.448,y-.515])for(const a of [-1,1]){
      curl(b,gate,L/2+.242*a,z,.194,.02,a);
      wire(b,gate,L/2,z-.293,L/2+.558*a,z+.165,.023);
    }
  });
}
function garden(c,f){
  const d=u=>u<-.49?2.656+.0865*(u+.49):2.656-.04076*(u+.49);
  const tint='#197047';
  const panel=(a,b,h=1.85)=>fence(c,f,a,b,d(a),h,tint,false,d(b));
  panel(-5.12,-4.083);
  for(const x of [-4.083,.04])brickPier(c,f,x,d(x));
  panel(-3.85,-2.026,1.812);panel(-2.01,-.16,1.812);
  panel(.189,13.387);
  entranceArch(c,f,14.525,d(14.525));
  panel(15.611,18.5);
}
export function patternedBrick(c,ring){
  const {hi,mean}=levels(c.at,ring),Y=Math.max(hi-.342,mean-.039);
  const all=solid(c,ring,Y,3.57,stucco,'plaster',.346,'#a99b8e');
  const [east,back,west,car,,f,,door]=all;
  const a=xz(back.point(4.046,0)),b=xz(back.point(back.length-4.016,0));
  const central=frames([ring[5],ring[6],a,b],Y);
  const g=central[2];
  for(const wall of central)band(c,wall,0,wall.length,3.57,6.98,.002,sand);
  roof(c,f,g,6.98,[[0,0],[.5,4.7],[1,0]],'#764631',sand,'#64402c',.431);
  upper(c,f,g);
  wing(c,[ring[3],ring[4],b,ring[2]],Y,3.86,6.239,sand,3.57);
  wing(c,[ring[7],ring[0],ring[1],a],Y,4.639,3.591,stucco,3.57);
  for(const w of all){
    block(c.b,w,0,w.length,3.34,3.521,.011,.069,paint('#e7c7b0'));
    block(c.b,w,0,w.length,3.504,3.581,.061,.138,lime);
  }
  for(const [w,x] of [[f,0],[f,f.length-.42],[car,0],[door,door.length-.42]]){
    for(let i=0;i<6;i++){
      const width=i%2 ? .28 : .421;
      const u=x===0?0:w.length-width;
      plane(c.b,w,u,u+width,.411+i*.47,.882+i*.47,.022,paint('#d5cfc1'));
    }
  }
  grille(c,f,f.length*.268);grille(c,f,f.length*.732);
  plaque(c,f,f.length-1.201,2.956,.112,'Калинина 9',1.05,.254,'#365d7b');
  garageFront(c,car);porch(c,door);garden(c,f);
  for(const x of [.243,.684])light(c,back,x*back.length,1.037,1.68,1.77,2,2,white);
  for(const wall of [east,west])light(c,wall,wall.length*.513,1.312,1.21,1.47,2,1,lime);
}
