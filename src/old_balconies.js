import { block, plane, wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { paint, tone, surface, light, glass, xz } from './newtown_forms.js';
import { groundAt } from './old_entries.js';

// Measured along the wall, u increases to the left when seen from the road.
// Small returns, balcony ends and open sheds use the same local coordinates.
const white=paint('#ececea'),ink=paint('#303339'),iron=paint('#2d3134');
const oak=paint('#82563c'),pine=paint('#bc8d60'),blue=paint('#327b9f');
function barrier(c,f,l,r,d,e){
  const ring=[[l,d],[r,d],[r,e],[l,e]].map(([u,v])=>xz(f.point(u,0,v)));
  c.collision.insert?.([ring]);
}
function endWall(f,u,d,e){
  return wallFrame(xz(f.point(u,0,d)),xz(f.point(u,0,e)),f.point(0,0)[1]);
}
function upright(c,f,l,r,y,t,d,col){
  const p=f.point;
  c.boards.quad(p(l,y,d),p(r,y,d),p(r,t,d),p(l,t,d),col,
    [[y/3,l/2.46],[y/3,r/2.46],[t/3,r/2.46],[t/3,l/2.46]]);
}
function course(batch,f,l,r,y,t,h,d,col,scale=2.14,rows=scale){
  if(r<l){[l,r]=[r,l];[t,h]=[h,t];}
  const p=f.point;
  const a=p(l,y,d),b=p(r,y,d),e=p(r,h,d),z=p(l,t,d);
  const A=[l/scale,y/rows],B=[r/scale,y/rows],E=[r/scale,h/rows],Z=[l/scale,t/rows];
  if(h>y)batch.face(a,b,e,col,[A,B,E]);
  if(t>y)batch.face(a,e,z,col,[A,E,Z]);
}
function shutter(c,f,l,r,h,col,d=.04,sectional=false){
  const mid=(l+r)*.5;
  const base=Math.min(...[l,mid,r].map(u=>groundAt(c.at,f,u,d)))-.069;
  plane(c.b,f,l-.055,r+.055,base,h+.06,d,ink);
  plane(c.b,f,l,r,base,h,d+.018,col);
  c.detail(b=>{
    if(sectional) {
      for(let y=h-.357;y>base;y-=.357){
        plane(b,f,l,r,y-.021,y,d+.035,tone(col,.58));
        plane(b,f,l,r,y,y+.015,d+.036,tone(col,1.19));
      }
    }else{
      plane(b,f,mid-.013,mid+.013,base,h,d+.034,iron);
      for(const u of [l,r])for(const y of [base+.5,h-.439]){
        block(b,f,u-.028,u+.028,y-.091,y+.091,d+.01,d+.095,ink);
      }
    }
    block(b,f,mid-.104,mid+.105,.86,.918,d+.03,d+.084,ink);
  });
}

function dish(c,f,u,h,d){
  c.detail(b=>{
    const p=f.point,lip=t=>p(u+.315*Math.cos(t),h+.332*Math.sin(t),d+.32-.09*Math.sin(t));
    beam(b,p(u,h-.17,d),p(u,h,d+.28),.053,.059,iron);
    for(let j=0;j<14;j++)b.face(p(u,h,d+.253),lip(j*Math.PI/7),lip((j+1)*Math.PI/7),white);
    beam(b,lip(Math.PI*1.5),p(u,h-.04,d+.628),.027,.032,iron);
    block(b,f,u-.052,u+.043,h-.063,h+.02,d+.582,d+.695,paint('#866e62'));
  });
}

// Вильвенская, 30 and the carved timber house on the hillside.
// The tall sashes have a separate blue surround and a pierced crown.
function carved(c,f,u,y,narrow){
  const w=narrow?.84:1.16,a=u-w/2,r=u+w/2,t=y+1.47;
  const casing=narrow?paint('#446a8b'):blue;
  plane(c.b,f,a-.142,r+.142,y-.114,t+.173,.077,casing);
  light(c,f,u,y,w,1.47,narrow?1:2,narrow?3:2,white,.064,!narrow);
  c.detail(b=>{
    const p=f.point;
    for(const q of [a-.068,r+.068]){
      plane(b,f,q-.018,q+.018,y+.035,t-.037,.117,white);
      for(const low of [y+.09,t-.47]){
        for(const side of [-1,1]){
          b.face(p(q,low,.124),p(q+side*.051,low+.183,.124),p(q,low+.36,.124),white);
          b.face(p(q,low+.06,.133),p(q+side*.025,low+.183,.133),p(q,low+.30,.133),casing);
        }
      }
      b.face(p(q-.08,y-.08,.108),p(q+.08,y-.08,.108),p(q,y-.246,.108),casing);
    }
    const head=t+.165;
    block(b,f,a-.16,r+.16,head-.078,head+.024,.071,.169,casing);
    const k=(w+.28)/9;
    for(let i=0;i<9;i++){
      const x=a-.14+(i+.5)*k,h=.098+.099*(1-Math.abs(i-4)/4);
      if(narrow){
        b.face(p(x-k*.7,head,.142),p(x+k*.7,head,.142),p(x,head+h,.142),casing);
        b.face(p(x-k*.193,head+.033,.148),p(x+k*.193,head+.033,.148),p(x,head+h*.77,.148),white);
      }else{
        // Pairs of cut-out petals on the high blue headboard.
        const edge=(t,r)=>p(x+k*.608*r*Math.cos(t),head+.019+h*r*Math.sin(t),.153);
        for(let j=0;j<6;j++){
          const l=j*Math.PI/6,r=(j+1)*Math.PI/6;
          b.quad(edge(l,1),edge(r,1),edge(r,.53),edge(l,.53),casing);
        }
        b.face(p(x-.026,head,.156),p(x+.026,head,.156),p(x,head+h*.85,.156),casing);
      }
    }
    if(!narrow)for(const h of [y+.319,t-.292]){
      for(const x of [a-.076,r+.076])for(const q of [-1,1]){
        b.face(p(x,h,.148),p(x+q*.052,h+.064,.148),p(x+q*.063,h-.049,.148),white);
      }
    }
    for(const h of [head-.047,y-.112])plane(b,f,a-.093,r+.093,h,h+.022,.184,white);
  });
}
function verticalSiding(c,s,f,apron){
  const bottom=apron?.83:s.cap;
  const col=apron?paint('#c38e4d'):paint('#ac774c');
  const trim=apron?paint('#744439'):paint('#704933');
  if(apron){
    surface(c.plaster,f,0,f.length,s.floor,bottom,.063,paint('#d5d2c8'));
    block(c.b,f,0,f.length,bottom-.08,bottom+.065,.03,.152,trim);
  }
  upright(c,f,0,f.length,bottom,s.top,.061,col);
  block(c.b,f,-.028,f.length+.028,s.top-.2,s.top-.039,.034,.192,trim);
  block(c.b,f,-.061,f.length+.061,s.top-.1,s.top+.041,.058,.283,tone(trim,.76));
  c.detail(b=>{
    for(const u of [.136,f.length-.136]){
      plane(b,f,u-.09,u+.09,bottom+.03,s.top-.189,.082,apron?trim:blue);
      for(const x of [u-.067,u+.067])plane(b,f,x-.01,x+.01,bottom+.06,s.top-.233,.107,white);
      for(let h=bottom+.24;h<s.top-.2;h+=.52){
        const p=f.point;
        for(const dir of [-1,1])b.face(p(u,h-.12,.11),p(u+dir*.056,h,.11),p(u,h+.12,.11),white);
      }
    }
  });
}
function verandaGlass(c,f,l,r,y,h,d,n){
  const p=f.point,top=y+h;
  plane(c.b,f,l-.103,r+.103,y-.113,top+.11,d+.016,blue);
  plane(c.b,f,l,r,y,top,d+.036,white);
  plane(c.b,f,l+.046,r-.046,y+.047,top-.061,d+.053,glass[3]);
  c.detail(b=>{
    const w=(r-l)/n,v=top-.313;
    for(let i=0;i<n;i++){
      const u=l+i*w;
      if(i)plane(b,f,u-.019,u+.019,y,top,d+.068,white);
      for(const x of [u+.018,u+w-.018]){
        beam(b,p(x,top-.016,d+.066),p(u+w*.5,v,d+.066),.018,.029,white);
      }
    }
    for(const z of [v,y+.382])plane(b,f,l,r,z-.02,z+.02,d+.072,white);
    block(b,f,l-.12,r+.12,y-.117,y-.065,d+.021,d+.134,tone(blue,.83));
  });
}
function bay(c,s){
  const f=s.frames[0],p=f.point;
  const l=3.887,r=7.179,u=(r+l)/2,d=1.427,top=5.08,base=s.top-.122;
  const col=paint('#b37c49'),roof=paint('#744237');
  block(c.b,f,l,r,base,top,-.063,d,col);
  upright(c,f,l,r,base,top,d+.012,col);
  verandaGlass(c,f,l+.182,r-.182,3.83,1.061,d+.017,8);
  for(const [x,a,b]of [[l,0,d],[r,d,0]]){
    const side=endWall(f,x,a,b);
    upright(c,side,0,d,base,top,.011,col);
    verandaGlass(c,side,x===l?.376:.135,d-(x===l?.135:.376),3.83,1.061,.016,3);
  }
  block(c.b,f,l-.085,r+.085,top-.075,top+.047,-.07,d+.098,tone(roof,.69));
  const apex=p(u,top+.578,-.113),front=d+.224;
  c.b.face(p(l-.2,top,front),p(r+.2,top,front),apex,roof);
  for(const x of [l-.2,r+.2]){
    c.b.face(p(x,top,front),p(x,top,-.19),apex,tone(roof,.84));
    beam(c.b,p(x,top-.033,front),p(x,top-.033,-.189),.061,.092,oak);
  }
  beam(c.b,p(l-.2,top-.03,front),p(r+.2,top-.03,front),.081,.081,oak);
  c.detail(b=>{
    for(let x=l;x<r-.084;x+=.104)b.face(p(x,base,d+.025),p(x+.106,base,d+.025),p(x+.052,base-.11,d+.025),col);
  });
}
function fanlight(c,s){
  const f=s.frames[s.front],p=f.point;
  const u=f.length/2,y=s.top+.42;
  const point=(r,t,d)=>p(u+Math.cos(t)*r,y+Math.sin(t)*r*.94,d);
  for(let j=0;j<24;j++){
    const a=j*Math.PI/24,b=(j+1)*Math.PI/24;
    c.b.face(p(u,y,.072),point(1.094,a,.072),point(1.094,b,.072),blue);
    c.b.face(p(u,y,.088),point(.96,a,.088),point(.96,b,.088),glass[0]);
  }
  block(c.b,f,u-1.16,u+1.16,y-.105,y+.044,.013,.197,blue);
  c.detail(b=>{
    for(let j=0;j<6;j++){
      const t=j*Math.PI/6;
      if(j)beam(b,point(.421,t,.121),point(.965,t,.121),.031,.036,white);
    }
    for(const r of [.436,.962])for(let j=0;j<18;j++){
      beam(b,point(r,j*Math.PI/18,.125),point(r,(j+1)*Math.PI/18,.125),.029,.038,white);
    }
    for(const k of [-1,0,1])beam(b,p(u+k*.194,y,.121),p(u+k*.194,y+(k?.354:.41),.121),.023,.026,white);
  });
  const edge=s.top-.065;
  c.slate.quad(p(-.17,edge,.516),p(f.length+.17,edge,.516),p(f.length-.21,edge+.24,.02),p(.21,edge+.24,.02),
    s.roof,[[0,0],[4,0],[4,1],[0,1]]);
  beam(c.b,p(-.17,edge-.036,.517),p(f.length+.17,edge-.036,.517),.076,.094,oak);
  c.detail(b=>{
    for(let u=0;u<f.length-.13;u+=.138){
      b.face(p(u,edge-.07,.536),p(u+.135,edge-.07,.536),p(u+.068,edge-.15,.536),white);
    }
  });
}

// 2-я Черноморская, 25. The porch runs across the garage only.
function greenBalcony(c,s){
  const f=s.frames[s.front],p=f.point,w=f.length;
  const rail=paint('#234d6b'),boarding=paint('#8ea68d'),green=paint('#456949');
  const base=3.116,high=5.33,d=1.141,l=4.33,r=w+.142;
  surface(c.plaster,f,0,w,s.cap,base,.058,paint('#dddcd6'));
  upright(c,f,0,w,base,base+.425,.061,paint('#345557'));
  for(let j=0;j<10;j++){
    const a=j*w/10,b=a+w/10,y=base+.425,v=(j%2?1:-1)*.635;
    c.boards.quad(p(a,y,.063),p(b,y,.063),p(b,s.top,.063),p(a,s.top,.063),tone(green,j%2?.88:1.09),
      [[0,0],[.31,v/2.34],[.31,(s.top-y+v)/2.34],[0,(s.top-y)/2.34]]);
    plane(c.b,f,a-.014,a+.014,y,s.top,.075,tone(green,.71));
  }
  shutter(c,f,4.86,8.25,2.553,paint('#303944'),.078);
  for(const [u,y]of [[2.34,1.04],[2.34,3.56],[6.68,3.56]]){
    light(c,f,u,y,1.346,1.397,2,3,white,.072);
    c.detail(b=>plane(b,f,u-.589,u-.021,y+.68,y+.716,.186,white));
  }
  block(c.b,f,l,r,base-.151,base,.044,d+.067,rail);
  const front=endWall(f,l,.063,d),back=endWall(f,r,d,.063);
  for(const [face,a,z,offset]of [[f,l,r,d],[front,0,front.length,0],[back,0,back.length,0]]){
    upright(c,face,a,z,base,base+.917,offset,boarding);
    for(const y of [base,base+.945])block(c.b,face,a,z,y-.059,y+.047,offset-.054,offset+.052,rail);
    c.detail(b=>{
      const n=Math.round((z-a)/.216);
      for(let i=1;i<n;i++){
        const x=a+(z-a)*i/n;
        block(b,face,x-.022,x+.022,base,base+.926,offset-.021,offset+.031,rail);
      }
    });
  }
  for(const u of [l+.066,l+1.72,r-1.58,r-.079]){
    block(c.b,f,u-.055,u+.055,base,high,d-.104,d+.013,rail);
  }
  const h=s.top+.152;
  c.metal.quad(p(l-.189,h,-.045),p(r+.217,h,-.045),p(r+.217,high,d+.29),p(l-.189,high,d+.29),
    paint('#857b69'),[[l/2,0],[r/2,0],[r/2,1],[l/2,1]]);
  block(c.b,f,l-.189,r+.217,high-.124,high,d+.203,d+.292,rail);
  for(const u of [l+.06,r-.06])beam(c.b,p(u,h-.109,.011),p(u,high-.081,d+.242),.102,.117,rail);
  dish(c,f,3.877,4.544,.099);
}

function grille(c,f,l,r,y,t,d){
  for(const h of [y,t])block(c.b,f,l,r,h-.036,h+.032,d-.024,d+.034,iron);
  for(const x of [l,r])block(c.b,f,x-.034,x+.034,y,t,d-.034,d+.031,iron);
  c.detail(b=>{
    const p=f.point,n=Math.ceil((r-l)/.253),width=(r-l)/n;
    const mark=(x,h,u,v)=>b.quad(p(x-.013,h,d),p(u-.013,v,d),p(u+.013,v,d),p(x+.013,h,d),iron);
    for(const h of [y+.114,t-.114])plane(b,f,l,r,h-.016,h+.016,d+.013,iron);
    for(let i=0;i<n;i++){
      const x=l+i*width;
      for(let j=0;j<2;j++){
        const h=y+(t-y)*j/2,top=h+(t-y)/2;
        mark(x,h,x+width,top);
        mark(x,top,x+width,h);
      }
      if(i%3===2)plane(b,f,x-.012,x+.012,y,t,d+.021,iron);
    }
  });
}
function triangularLight(c,f,u,y,span,h,d){
  const p=f.point;
  for(const [inset,depth,col] of [[0,d,white],[.067,d+.017,glass[2]]]){
    const left=u+span*inset;
    c.b.face(p(left,y+h*inset,depth),p(u+span*(1-inset*2.3),y+h*inset,depth),
      p(left,y+h*(1-inset*2.3),depth),col);
  }
  c.detail(b=>{
    for(let j=1;j<=5;j++){
      const x=u+span*j/7;
      plane(b,f,x-.018,x+.018,y+.039,y+h*(1-j/7),d+.027,paint('#c2c3bc'));
    }
    beam(b,p(u,y,d+.036),p(u+span,y,d+.036),.107,.082,white);
  });
}

// Interpolate corresponding front and rear stations on the two surveyed
// end walls. They are slightly skewed, so a rectangular roof leaves gaps.
function roofPanel(c,f,rear,a,r,h,t,e,roof,folded){
  const back=x=>rear.length*(1-x/f.length);
  const A=f.point(a,h,e),B=f.point(r,t,e),D=rear.point(back(a),h,.295),C=rear.point(back(r),t,.295);
  const batch=folded?c.metal:c.slate;
  batch.quad(A,B,C,D,roof,[[0,0],[0,2.1],[3.27,2.1],[3.27,0]]);
  for(const [l,r]of [[A,B],[D,C],[A,D]])beam(c.b,l,r,.11,.135,tone(roof,.73));
  if(folded)c.detail(b=>{
    for(let i=1;i<12;i++){
      const k=i/12,mix=(x,y)=>x.map((v,j)=>v+(y[j]-v)*k);
      beam(b,mix(A,D),mix(B,C),.029,.04,tone(roof,.8));
    }
  });
}

// Менделеева, 46. The long surveyed edge faces the street. The left
// garage is under the main gable, the white one under a separate lean-to.
function brickLoggia(c,s){
  const f=s.frames[2],rear=s.frames[0],L=f.length;
  const buff=paint('#d9d2c3'),red=paint('#a4513e'),roof=paint('#adb4b4');
  const join=4.28,mid=(join+L)/2,rise=4.28,deck=3.164,d=.733;
  const height=x=>s.top+rise*(1-Math.abs(x-mid)/(mid-join));
  const apex=height(mid),top=5.653,capL=mid-(apex-top)*(mid-join)/rise,capR=mid*2-capL;
  const rearX=x=>rear.length*(1-x/L);
  for(const end of [join-.259,L+.259]){
    roofPanel(c,f,rear,end,mid,height(end)+.122,apex+.122,1.033,roof,true);
  }
  roofPanel(c,f,rear,-.257,5.55,s.top+.109,s.top+.996,.393,roof,true);
  // Close the rear and the sloping infill along the side garage.
  for(const edge of [join,L]){
    course(c.brick,rear,rearX(edge),rearX(mid),s.top,s.top+.108,apex+.108,.022,red);
  }
  for(const [g,a,r]of [[f,0,5.55],[rear,rear.length,rearX(5.55)]]){
    course(c.brick,g,a,r,s.top-.009,s.top+.089,s.top+.949,.034,buff);
  }
  surface(c.boards,f,0,join,s.cap,s.top,.048,paint('#dedcd1'),3.44,2.05);
  shutter(c,f,.65,3.54,2.614,paint('#e0e1da'),.065,true);
  for(const x of [1.614,2.578])plane(c.b,f,x-.03,x+.03,s.floor,2.602,.114,iron);
  // The ground floor portico remains open beside the original doorstep.
  const left=7.184,right=11.201;
  function pier(a,r,h){
    surface(c.brick,f,a,r,s.floor,h,d,buff);
    for(const [x,start,end]of [[a,0,d],[r,d,0]]){
      surface(c.brick,endWall(f,x,start,end),0,d,s.floor,h,0,buff);
    }
    barrier(c,f,a,r,.012,d);
  }
  pier(join,5.034,deck);
  pier(6.907,left,deck);
  pier(right,L,deck);
  shutter(c,f,11.42,14.50,2.716,paint('#444b50'),d+.031);
  light(c,f,9.218,1.377,1.436,1.188,2,0,white);
  block(c.b,f,join,L,deck-.099,deck,.009,d+.041,tone(red,.76));
  surface(c.brick,f,join,L,deck,s.top,d,red);
  block(c.b,f,right-.037,L+.059,2.917,3.029,d-.023,d+.113,tone(buff,.83));
  const grade=Math.min(groundAt(c.at,f,left,d),groundAt(c.at,f,right,d));
  grille(c,f,left,right,grade+.066,1.295,d-.098);
  barrier(c,f,left,right,d-.127,d-.065);
  // Return the horizontal band across the real recess, with dark glazing
  // and an iron railing in front of the sheltered upper doorway.
  const l=8.066,r=11.267;
  surface(c.brick,f,l,r,s.top,top,.016,tone(red,.51));
  light(c,f,9.016,s.top+.05,.92,1.975,1,3,oak,.032);
  light(c,f,10.343,s.top+.941,.986,1.084,2,2,oak,.032);
  for(const [x,a,b]of [[l,d,0],[r,0,d]])surface(c.brick,endWall(f,x,a,b),0,d,s.top,top,0,tone(red,.73));
  for(const [x,y]of [[join,capL],[capL,l],[r,capR],[capR,L]]){
    course(c.brick,f,x,y,s.top,Math.min(top,height(x)),Math.min(top,height(y)),d,red);
  }
  block(c.b,f,l,r,s.top-.079,s.top+.029,.021,d+.035,tone(red,.879));
  grille(c,f,l,r,s.top+.039,4.655,d-.03);
  block(c.b,f,capL,capR,top-.06,top+.06,.008,d+.012,tone(oak,.69));
  for(const edge of [capL,capR])course(c.boards,f,edge,mid,top,top+.096,apex+.107,d,paint('#483d34'));
  for(const u of [join,L]){
    const a=endWall(f,u,0,d);
    surface(c.brick,a,0,d,deck,s.top,0,red);
  }
  triangularLight(c,f,l-.367,3.632,-2.52,2.052,d+.041);
  triangularLight(c,f,r+.409,3.632,2.53,2.052,d+.041);
  dish(c,f,6.323,4.157,d+.031);
}

// A round sawn timber with its axis parallel to u, height, or projection.
function timber(batch,f,start,axis,length,r,col){
  const a=(axis+1)%3,b=(axis+2)%3;
  function point(i,t){
    const q=start.slice();
    q[axis]+=t;
    q[a]+=r*Math.cos(i*Math.PI/4);
    q[b]+=r*Math.sin(i*Math.PI/4);
    return f.point(...q);
  }
  const faces=tone(col,1.22);
  for(let i=0;i<8;i++){
    const l=point(i,0),u=point(i+1,0),v=point(i+1,length),d=point(i,length);
    batch.quad(l,u,v,d,col);
    if(i>0&&i<7){
      batch.face(point(0,0),u,l,faces);
      batch.face(point(0,length),d,v,faces);
    }
  }
}
function logGarage(c,s,f){
  // The walk to the house behind passes under the high end of the canopy.
  // Only the three shed walls and the two jambs are solid at walking height.
  const p=f.point,a=-6.08,b=-2.26,back=-5.98,front=-.4,l=-5.84,r=-2.50;
  const col=paint('#bc956f'),shade=tone(col,.295),rafter=paint('#8c633d');
  const g=(u,d)=>groundAt(c.at,f,u,d);
  const high=Math.max(g(a,front),g(b,front),g(a,back),g(b,back),.13);
  const low=Math.min(g(a,front),g(b,front),g(a,back),g(b,back))-.38;
  const roof=x=>high+3.653+x*.134;
  const head=high+2.267;
  course(c.log,f,a,b,low,roof(a)+.093,roof(b)+.093,back,tone(shade,.57),2.843);
  barrier(c,f,a,b,back,back+.133);
  for(const [x,k]of [[a,1],[b,-1]]){
    const h=roof(x)+.092;
    surface(c.log,endWall(f,x,back,front),0,front-back,low,h,0,col,3.4,2.843);
    surface(c.log,endWall(f,x+k*.142,back,front),0,front-back,low,h,0,shade,3.4,2.843);
    barrier(c,f,x,x+k*.142,back,front);
    const j=x+k*.24;
    surface(c.log,f,x,j,low,head,front,col,3.4,2.843);
    surface(c.log,endWall(f,j,front-.224,front),0,.224,low,head,0,shade);
    barrier(c,f,x,j,front-.21,front);
    c.detail(batch=>{
      for(let y=high+.071;y<h-.098;y+=.237)timber(batch,f,[x+k*.116,y,front-.108],2,.199,.113,tone(col,.86));
    });
  }
  course(c.log,f,a,b,head,roof(a)+.094,roof(b)+.094,front,col,2.843);
  block(c.b,f,l,r,head-.058,head+.053,front-.19,front+.026,tone(rafter,.73));
  const edge=(x,d)=>p(x,roof(x)+.097,d),left=a-.296,right=.069;
  c.metal.quad(edge(left,back-.176),edge(right,back-.176),edge(right,front+.246),edge(left,front+.246),rafter,
    [[0,0],[0,2.11],[2.482,2.11],[2.482,0]]);
  beam(c.b,edge(left,front+.246),edge(right,front+.246),.109,.131,tone(rafter,.75));
  for(const x of [a-.24,b,-.133])beam(c.b,p(x,roof(x)-.023,back-.125),p(x,roof(x)-.023,front+.191),.124,.146,rafter);
  paving(c,f,a,b,back,front,paint('#52473b'));
  c.detail(batch=>{
    for(let u=a-.251;u<0;u+=.464)beam(batch,p(u,roof(u)+.025,front-.14),p(u,roof(u)+.025,front+.266),.092,.109,pine);
  });
}
function logVeranda(c,s){
  const f=s.frames[s.front],p=f.point,L=f.length,mid=L/2,d=1.28;
  const deck=3.227,col=paint('#ab7950'),frame=paint('#97683e'),edge=paint('#745135'),post=paint('#d1af88');
  const rear=s.frames[0],eave=4.568;
  const height=x=>eave+2.415*(1-Math.abs(x-mid)/mid);
  // Full-height courses continue between the two attic windows.
  for(const [a,r]of [[0,mid],[mid,L]]){
    course(c.log,f,a,r,s.cap,height(a)+.104,height(r)+.104,.059,col,2.753);
    course(c.log,rear,a*rear.length/L,r*rear.length/L,s.top,height(a)+.104,height(r)+.104,.009,col,2.753);
  }
  for(const wall of [s.frames[1],s.frames[3]])surface(c.log,wall,0,wall.length,s.top,eave+.108,.024,pine,3.74,2.753);
  for(const x of [2.585,7.694])light(c,f,x,3.913,1.512,1.263,2,3,frame,.067);
  for(const x of [-.657,L+.657]){
    roofPanel(c,f,rear,x,mid,height(x)+.108,height(mid)+.108,d+.488,paint('#827467'),false);
    beam(c.b,p(x,height(x)-.025,d+.465),p(mid,height(mid)-.025,d+.465),.128,.169,frame);
  }
  block(c.b,f,.053,L-.052,deck-.14,deck,.028,d+.146,edge);
  for(const y of [s.cap+.003,deck-.041,deck+.161]){
    timber(c.b,f,[-.051,y,d],0,L+.102,.128,tone(post,.69));
  }
  for(const [j,x]of [.27,3.478,6.807,L-.27].entries()){
    const base=groundAt(c.at,f,x,d)-.209;
    block(c.b,f,x-.147,x+.147,base,s.cap-.027,d-.142,d+.142,paint('#817160'));
    timber(c.b,f,[x,s.cap+.055,d],1,deck-s.cap-.132,.133,post);
    const u=j===0?.495:j===3?L-.495:x-.204*Math.sign(x-mid);
    timber(c.b,f,[u,deck+.162,d],1,height(u)-deck-.258,.129,post);
    timber(c.b,f,[u,height(u)-.076,.024],2,d+.394,.106,frame);
    if(j===1||j===2){
      beam(c.b,p(u,height(u)-.948,d),p(u-.738*Math.sign(u-mid),height(u)-.099,d),.131,.134,frame);
    }
  }
  barrier(c,f,.12,L-.12,d-.112,d+.107);
  timber(c.b,f,[mid-1.39,height(mid-1.39)-.063,d],0,2.78,.125,frame);
  timber(c.b,f,[mid,height(mid)-.132,.076],2,d+.479,.128,col);
  timber(c.b,f,[mid,height(mid-1.39)-.05,d],1,.809,.113,frame);
  c.detail(b=>{
    for(let x=.193;x<L;x+=1.089)timber(b,f,[x,deck-.124,.031],2,d+.259,.107,frame);
    for(const x of [.093,L-.093]){
      for(let y=s.cap+.104;y<height(x)-.071;y+=.229){
        timber(b,f,[x,y,.033],2,.174,.112,tone(col,.83));
      }
    }
    for(const x of [.014,L-.014]){
      for(const z of [.53,.982,1.493]){
        beam(b,p(x,height(x)-.057,z),p(mid,height(mid)-.057,z),.099,.147,edge);
      }
    }
  });
  logGarage(c,s,f);
}

// 2-я Калужская, 5. Exposed brick at street level, concrete belts,
// bare blocks up to the mansard and steel lintels above the glazing.
const stone=paint('#9c9a91'),brick=paint('#ab6348'),lintel=paint('#514338');
function paving(c,f,l,r,back,front,col){
  const n=Math.ceil((r-l)/.65),m=Math.ceil((front-back)/.65);
  const dx=(r-l)/n,dz=(front-back)/m;
  const p=(x,z)=>f.point(x,groundAt(c.at,f,x,z)+.034,z);
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    const x=l+i*dx,z=back+j*dz;
    c.plaster.quad(p(x,z),p(x+dx,z),p(x+dx,z+dz),p(x,z+dz),col,
      [[x/3,z/3],[(x+dx)/3,z/3],[(x+dx)/3,(z+dz)/3],[x/3,(z+dz)/3]]);
  }
}
function wornCourses(c,f,base,top,gable){
  // The facing is still unfinished in the photo. Pick out individual
  // darker blocks on the same running bond as the shared brick material.
  c.detail(b=>{
    const L=f.length;
    const height=x=>top+(gable?3.49*Math.min(x/L*3.86,(1-x/L)*3.86,.53+.94*Math.min(x/L,1-x/L)):0);
    const patches=(start,end,w,h,col)=>{
      const shades=[.54,.7,1.046,.838].map(t=>tone(col,t));
      for(let j=Math.ceil(start/h);j<end/h;j++){
        const y=j*h;
        for(let i=1;i<L/w;i++){
          const x=(i-.5*(j%2))*w;
          const key=(i*37+j*79+j*i*41)%127;
          if(key>24||x+w>L||y+h>Math.min(end,height(x),height(x+w)))continue;
          plane(b,f,x+.011,x+w-.011,y+.009,y+h-.008,.033,shades[key%4]);
        }
      }
    };
    patches(base,3.085,2.115/8,2.023/24,brick);
    patches(3.085,top+3.49,3.729/8,4.492/24,stone);
  });
}
function shopWindow(c,f,u,w,panes){
  const l=u-w/2,r=u+w/2,y=1.202,t=2.465;
  plane(c.b,f,l-.084,r+.084,y-.086,t+.089,.055,lintel);
  plane(c.b,f,l,r,y,t,.079,white);
  const step=(w-.084)/panes;
  for(let j=0;j<panes;j++){
    const x=l+.071+step*j;
    plane(c.b,f,x,x+step-.065,y+.068,t-.069,.097,glass[[3,1,5,4,3][j]]);
  }
  block(c.b,f,l-.121,r+.121,t+.047,t+.212,.022,.248,lintel);
  block(c.b,f,l-.057,r+.057,y-.095,y-.03,.022,.149,tone(stone,.87));
  c.detail(b=>{
    for(const x of [l-.054,r+.054])block(b,f,x-.035,x+.035,y-.055,t+.064,.016,.16,lintel);
    plane(b,f,l-.106,r+.106,t+.155,t+.206,.262,tone(stone,.73));
  });
}
function openDoor(c,f,u,h,side){
  const top=h+2.096,l=u-.656,r=u+.656;
  plane(c.b,f,l-.088,r+.088,h,top+.075,.187,ink);
  plane(c.b,f,l,r,h,top,.198,paint('#232526'));
  block(c.b,f,l-.143,r+.143,top+.065,top+.228,.025,.264,lintel);
  block(c.b,f,l-.134,r+.145,h-.107,h,.018,.358,stone);
  for(const x of [l,r])plane(c.b,f,x-.035,x+.035,h,top,.204,white);
  const x=u+side*.607;
  const leaf=wallFrame(xz(f.point(x,0,.209)),xz(f.point(x+side*.497,0,1.041)),f.point(0,0)[1]);
  block(c.b,leaf,0,leaf.length,h+.023,top,-.034,.034,white);
  for(const d of [-.049,.049])plane(c.b,leaf,.081,leaf.length-.081,h+.789,top-.091,d,glass[2]);
  c.detail(b=>{
    block(b,leaf,leaf.length-.079,leaf.length-.052,h+.867,h+1.054,-.099,.102,ink);
    plane(b,f,l+.176,l+.337,h+.063,top,.205,tone(ink,1.55));
  });
}
function masonry(c,s,f,i,threshold){
  const L=f.length;
  surface(c.brick,f,0,L,s.cap,3.085,.018,brick,2.115,2.023);
  surface(c.brick,f,0,L,3.085,s.top,.021,stone,3.729,4.492);
  for(const [y,h]of [[1.011,1.296],[2.018,2.348],[2.907,3.154]]){
    surface(c.brick,f,0,L,y,h,.035,tone(stone,.936),3.733,4.492);
  }
  if(i===s.front||i===3){
    const k=L*.53/(3.86-.94),h=s.top+3.49*.53*3.86/(3.86-.94);
    for(const [x,v]of [[0,k],[L,L-k]]){
      course(c.brick,f,x,v,s.top,s.top,h,.022,stone,3.729,4.492);
      course(c.brick,f,v,L*.5,s.top,h,s.top+3.49,.022,stone,3.729,4.492);
    }
  }
  if(i===s.front||i===2)wornCourses(c,f,s.cap,s.top,i===s.front);
  if(i===s.front){
    const asphalt=paint('#6a665e');
    paving(c,f,.146,s.doorU-.758,.005,2.517,asphalt);
    paving(c,f,s.doorU+.758,L-.017,.005,2.517,asphalt);
    shopWindow(c,f,20.01,4.097,5);
    shopWindow(c,f,15.916,2.221,2);
    shopWindow(c,f,7.713,2.305,2);
    openDoor(c,f,s.doorU,threshold,-1);
    const second=s.doorU+2.123;
    const sill=groundAt(c.at,f,second,.8)+.158;
    block(c.b,f,second-.961,second+.933,s.floor,sill,.031,.781,stone);
    openDoor(c,f,second,sill,1);
    block(c.b,f,s.doorU+.883,s.doorU+1.179,2.881,3.126,.043,.867,lintel);
    shutter(c,f,1.25,4.40,2.768,paint('#878684'),.052,true);
    for(const [j,u]of [19.889,16.114,13.403,10.731,7.508,3.451].entries()){
      light(c,f,u,3.939,j?1.418:1.635,1.167,2,j*2,white,.022);
    }
    for(const x of [9.183,14.712])light(c,f,x,6.664,1.441,1.122,2,3,white,.032);
    return true;
  }
  if(i===2){
    const sill=groundAt(c.at,f,1.472,.41)+.125;
    block(c.b,f,.568,2.361,s.floor,sill,.011,.854,stone);
    openDoor(c,f,1.472,sill,-1);
    for(const x of [4.071,7.728,11.33])shopWindow(c,f,x,2.172,2);
    for(const x of [5.36,9.64])light(c,f,x,3.947,1.413,1.157,2,3,white,.026);
    return true;
  }
  return false;
}

// Replace only the photographed runs. Other faces retain the ordinary
// window planner, including its clearance around the surveyed entrance.
export function balconyLights(c,s,f,i,threshold){
  switch(s.id){
    case 308:
      if(i!==0&&i!==7)return false;
      verticalSiding(c,s,f,true);
      for(const x of i===0?[1.765,4.354,6.921]:[7.108,11.219]){
        carved(c,f,x,1.193,true);
      }
      if(i===7){
        for(const x of [.934,2.496])verandaGlass(c,f,x,x+1.425,1.406,1.143,.081,4);
        for(const x of [6.686,9.732])light(c,f,x,.307,.644,.437,2,3,blue,.071);
      }
      return true;
    case 445:
      return masonry(c,s,f,i,threshold);
    case 508:
      return i===s.front;
    case 827:
      return i===2||i===3;
    case 2204:
      if(i!==2&&i!==3)return false;
      verticalSiding(c,s,f,false);
      for(const x of i===2?[2.007,4.623,7.198]:[1.924,5.373,10.983,14.172]){
        if(i!==s.door||Math.abs(x-s.doorU)>1.719)carved(c,f,x,1.076,false);
      }
      return true;
    case 2223:
      if(i===s.front)return true;
      if(i===1){
        surface(c.log,f,0,f.length,s.cap,s.top,.061,pine,3.74,2.753);
        return true;
      }
      return false;
    default:
      return false;
  }
}

export function oldBalconies(c,s){
  switch(s.id){
    case 308:bay(c,s);break;
    case 508:greenBalcony(c,s);break;
    case 827:brickLoggia(c,s);break;
    case 2204:fanlight(c,s);break;
    case 2223:logVeranda(c,s);break;
  }
}
