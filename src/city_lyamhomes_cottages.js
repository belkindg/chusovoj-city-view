import { block, plane, wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { gable, light, metal, mix, paint, plaque, shaft, solid, surface, tone, trim } from './newtown_forms.js';
import { boards, contact, cross, ground, offset, path, pickets, place, rake, threshold } from './city_lyamhomes_parts.js';

const red=paint('#a35539'),charcoal=paint('#484247'),iron=paint('#433630');
function gateDoor(c,f,u,y,w,col){
  const a=u-w/2,b=u+w/2;
  block(c.b,f,a-.104,b+.104,y-.075,y+2.753,-.042,.065,iron);
  for(const [l,r]of [[a,u-.023],[u+.023,b]])plane(c.b,f,l,r,y,y+2.661,.082,paint(col));
  c.detail(n=>{
    for(const x of [a,b])for(const h of [y+.298,y+2.397])block(n,f,x-.029,x+.029,h,h+.164,.069,.159,iron);
    for(let t=a+.17;t<b;t+=.172)plane(n,f,t,t+.014,y+.071,y+2.6,.095,tone(col,.833));
    block(n,f,u+.094,u+.133,y+1.013,y+1.283,.092,.159,metal);
  });
  const p=(x,d)=>f.point(x,d<.18?y:ground(c,f,x,d)+.068,d);
  c.b.quad(p(a,.06),p(b,.06),p(b,1.238),p(a,1.238),paint('#aaa091'));
}
function apron(c,f,u,width){
  return Math.max(...[-.5,0,.5].map(t=>ground(c,f,u+width*t,.125)))+.078;
}
function ironGate(c,f,a,b){
  const at=(x,y)=>f.point(x,ground(c,f,x)+y,0);
  const w=b-a;
  for(const y of [.137,.531,1.129])beam(c.b,at(a,y),at(b,y),.068,.062,iron);
  for(const x of [a,(a+b)/2,b])beam(c.b,at(x,.122),at(x,1.383),.069,.066,iron);
  c.detail(n=>{
    const count=Math.round(w/.294);
    const upper=t=>at(a+w*t,1.392+.283*Math.sin(t*Math.PI));
    for(let j=0;j<count;j++){
      const q=j/count,r=(j+1)/count,x=a+w*q;
      beam(n,upper(q),upper(r),.057,.053,iron);
      beam(n,at(x,.121),upper(q),.03,.031,iron);
      for(const k of [1,-1])beam(n,at(x,.321+k*.174),at(a+w*r,.321-k*.174),.023,.022,iron);
      if(j%2)beam(n,upper(q),at(x,1.483+.283*Math.sin(q*Math.PI)),.046,.047,iron);
    }
  });
  contact(c,f,a,b,-.052,.055);
}

function redFence(c){
  const f=wallFrame([-4242.1,1407],[-4217.4,1428.6],0);
  // Fold the pedestrian leaves into the yard. Both entrances are reachable
  // between the piers and the large vehicle gates.
  const piers=[0,1.226,6.475,7.999,11.137,14.516,16.021,21.796,24.539,27.263,30.105,f.length];
  for(const [j,x]of piers.entries()){
    const h=ground(c,f,x);
    block(c.brick,f,x-.214,x+.214,h-.315,h+1.759,-.213,.211,red);
    block(c.b,f,x-.239,x+.239,h+1.731,h+1.794,-.246,.237,charcoal);
    const q=[[x-.273,-.27],[x+.273,-.27],[x+.273,.27],[x-.273,.27]];
    for(const [i,[u,v]]of q.entries()){
      const [a,b]=q[(i+1)%4];
      c.b.face(f.point(u,h+1.786,v),f.point(a,h+1.786,b),f.point(x,h+1.994,.002),charcoal);
    }
    contact(c,f,x-.207,x+.207,-.204,.203);
    if(!j)continue;
    const a=piers[j-1]+.197,b=x-.196;
    if(j===2||j===7){ironGate(c,f,a,b);continue;}
    if(j===3||j===6){
      const t=j===3?a:b;
      block(c.b,f,t-.031,t+.031,h+.092,h+1.257,-1.074,-.19,iron);
      continue;
    }
    const y=Math.max(ground(c,f,a),ground(c,f,b));
    block(c.stone,f,a,b,y-.48,y+.216,-.12,.119,paint('#837c72'));
    block(c.brick,f,a,b,y+.216,y+1.318,-.106,.103,paint('#c4a794'));
    block(c.brick,f,a,b,y+1.303,y+1.416,-.134,.132,red);
    contact(c,f,a,b,-.127,.135);
    c.detail(n=>{
      for(let t=a+.12;t<b-.208;t+=.427)for(let i=0;i<6;i++){
        const x=t+(i%2)*.165;if(x+.203>b)continue;
        plane(n,f,x,x+.202,y+.28+i*.163,y+.364+i*.163,.112,(i+Math.round(t*3))%3?red:trim);
      }
    });
  }
}
function framedWindow(c,f,u,y,w,h,k){
  surface(c.brick,f,u-w/2-.226,u+w/2+.226,y-.195,y+h+.221,.027,red);
  light(c,f,u,y,w,h,w>1.87?3:2,k,paint('#73412c'),.049);
}
export function kirpichnaya(c,ring,Y){
  const wall='#d4b17c',roof='#584e55',top=6.895;
  const fs=solid(c,ring,Y,top,wall,'brick',.263,'#9c9285');
  const [A,B,C,D,E,F,H,I]=ring;
  const R=mix(I,H,7.446/24.39),L=mix(I,H,14.188/24.39);
  // Two front hips flank a lower connecting roof, following the unequal
  // setbacks and the two short return walls in the source outline.
  gable(c,[A,B,R,I],Y,top,2.28,roof,wall,1,4.302,.423);
  gable(c,[E,F,H,L],Y,top,2.577,roof,wall,1,4.33,.422);
  gable(c,[C,D,L,R],Y,top-.118,1.992,roof,wall,0,0,.378);
  shaft(c,fs[2],1.201,top+.398,.491,1.597,-4.37,'#573f39');
  for(const [i,f]of fs.entries()){
    const n=f.length;
    surface(c.brick,f,0,n,3.366,3.568,.016,red);
    surface(c.brick,f,0,n,top-.324,top,.012,red);
    block(c.b,f,-.03,n+.03,top-.125,top+.045,-.018,.293,charcoal);
    if(i===1||i===3||i===2)continue;
    for(const u of [0,n-.588])surface(c.brick,f,u,u+.588,.202,top-.018,.021,red);
    if(i===0||i===4){
      const x=n*.5,w=i===0?3.261:3.686;
      framedWindow(c,f,x,4.374,2.304,1.603,i+1);
      gateDoor(c,f,x,apron(c,f,x,w),w,'#5c4240');
      const gate=i===0?3.85:18.93;
      path(c,[place(f,x,.764),place(fs[0],gate,8.54),place(fs[0],gate,12.759)],w+.64,'#b7b1a4');
    }
    if(i===5||i===7){
      for(const t of [.194,.376,.563])framedWindow(c,f,i===5?n*t:n*(1-t),1.991,1.068,.571,2);
      block(c.b,f,n*.5-.067,n*.5+.067,.12,top,-.044,.144,iron);
    }
    if(i===6){
      for(const t of [.174,.426,.577,.828])for(const y of [1.391,4.412])framedWindow(c,f,t*n,y,1.626,1.466,3);
    }
  }
  const f=fs[2],n=f.length;
  for(const [j,x]of [2.418,n-2.418].entries()){
    for(const y of [1.228,4.347])framedWindow(c,f,x,y,1.247,1.494,j+1);
    const u=j?n-.845:.845,d=j?15.271:7.241;
    const y=threshold(c,f,u,.462,1.078,'#5c3531',.861,1.389);
    rake(c,f,u-.771,u+.771,y+2.587,y+2.411,.06,1.576,'#7b4a39');
    for(const s of [u-.695,u+.695])beam(c.b,f.point(s,y+1.96,.106),f.point(s,y+2.43,1.423),.047,.054,iron);
    path(c,[place(f,u,1.297),place(fs[0],d,5.094),place(fs[0],d,12.68)],1.123,'#aaa494',.054);
  }
  plaque(c,fs[0],1.201,3.745,.096,'Кирпичная 13А',1.319,.239,'#343f57');
  redFence(c);
}

export function klubnaya(c,ring,Y){
  const [f,e,b,w]=solid(c,ring,Y,6.468,'#b96a54','brick',3.234,'#a6a08f');
  const roof='#807e7b',wood='#b06a55',claret=paint('#773d45');
  for(const a of [f,b]){
    const left=a===f?0:a.length-6.804,right=left+6.804;
    for(const x of [left+1.649,left+4.554]){
      light(c,a,x,4.113,1.262,1.754,2,x|0,trim);
      block(c.b,a,x-.769,x+.772,5.888,5.961,.031,.179,trim);
    }
    light(c,a,left+1.43,1.255,.649,1.282,1,5,trim,.021,true);
    light(c,a,left+4.609,1.187,1.18,1.563,2,3,trim,.019);
    const h=9.124;
    c.b.face(a.point(left,6.452),a.point(right,6.452),a.point(left+3.402,h),claret);
    light(c,a,left+3.402,7.305,.765,.786,2,2,trim);
  }
  rake(c,w,-.394,w.length+.391,9.136,6.337,-3.402,.381,roof);
  rake(c,e,-.405,e.length+.381,9.136,6.387,-5.856,-2.291,roof);
  rake(c,e,-.405,e.length+.381,6.602,6.197,-2.651,.421,roof);
  // The outside face of the veranda drops slightly below the main eaves.
  for(const a of [f,e]){
    const start=a===f?6.78:0,end=a===f?a.length:8.579;
    plane(c.b,a,start,end,2.953,6.468,.011,paint(wood));
    boards(c,a,start,end,2.957,6.463,wood,.021,.116);
    if(a===f)light(c,a,8.042,4.032,2.267,1.643,5,2,trim,.025,true);
    else for(const x of [2.184,6.354])light(c,a,x,4.08,4.018,1.603,6,3,trim,.025,true);
  }
  for(const u of [10.311,13.612])for(const h of [1.283,4.193])light(c,e,u,h,1.246,1.411,2,4,trim);
  for(const x of [1.983,6.24,10.391])light(c,w,x,1.83,.764,.941,1,5,trim);
  shaft(c,w,6.181,7.298,.201,1.74,-2.007,'#4f4a46');
  const door=6.906;
  threshold(c,f,door,.412,1.041,'#492d29',.917,1.707);
  cross(c,f,door,2.873,2.841,.616,1.746,-.157,'#8a7774',wood);
  for(const x of [door-1.024,door+1.024])block(c.brick,f,x-.092,x+.092,-.288,2.864,1.334,1.525,red);
  block(c.b,f,door-1.27,door+1.27,2.676,2.878,1.452,1.585,paint(wood));
  c.detail(n=>{
    for(let j=0;j<21;j++){
      const x=door-1.26+j*.12;
      n.face(f.point(x,2.695,1.58),f.point(x+.119,2.695,1.58),f.point(x+.057,2.553,1.58),paint(wood));
    }
  });
  plaque(c,f,5.722,3.774,.072,'Клубная 12',1.036,.183,'#2a4354');
  const p=(x,d)=>place(f,x,d);
  pickets(c,[p(-1.891,2.872),p(5.971,2.61)],1.227,'#948474');
  pickets(c,[p(7.899,2.545),p(12.3,2.398)],1.233,'#948474');
  path(c,[p(door,1.161),p(door,2.6),p(door,10.312)],1.214);
  // Covered wood stack on the street side of the pickets.
  block(c.b,f,.601,4.696,-.259,1.109,2.998,3.866,paint('#694733'));
  contact(c,f,.601,4.696,2.99,3.861);
  rake(c,f,.51,4.863,1.269,1.179,2.893,3.972,'#72645b');
  c.detail(n=>{
    for(let j=0;j<7;j++)for(let k=0;k<21;k++){
      const x=.716+.184*k+(j%2)*.074,y=.129+j*.148+.013*Math.sin(k*11);
      const radius=.077+.011*Math.cos(2.49*j+k),wood=paint(['#ab8054','#845633','#946947','#855e40'][(j*7+k*3)%4]);
      const end=t=>f.point(x+radius*Math.cos(t),y+radius*Math.sin(t),3.887);
      for(let t=0;t<3;t++)n.face(end(0),end((t+1)*Math.PI*.4),end((t+2)*Math.PI*.4),wood);
    }
  });
}

function halfHip(c,f,w,eave,rise,span,roof){
  const tile=paint(roof),p=f.point,L=f.length;
  const low=eave,mid=low+rise*.43,high=low+rise;
  const p0=p(-.38,low,-span-.293),p1=p(-.38,low,.346),p2=p(L+.38,low,.346),p3=p(L+.38,low,-span-.293);
  const tip=p(L/2,high,-2.196),far=p(L/2,high,-span+2.184);
  const a=p(2.762,mid,.346),b=p(L-2.762,mid,.346),a0=p(2.762,mid,-span-.293),b0=p(L-2.762,mid,-span-.293);
  c.b.quad(p0,p1,a,a0,tile);c.b.quad(p3,p2,b,b0,tile);
  c.b.quad(a0,a,tip,far,tile);c.b.quad(b0,b,tip,far,tile);
  for(const [x,z,t]of [[a,b,tip],[a0,b0,far]]){
    c.b.face(x,z,t,tile);beam(c.b,x,z,.109,.138,tone(tile,.73));
  }
  for(const a of [f,w])c.plaster.quad(a.point(0,low-.016),a.point(a.length,low-.016),a.point(a.length-2.611,mid),a.point(2.611,mid),paint('#c4b39a'));
  for(const [x,z]of [[p0,p1],[p2,p3],[tip,far],[p1,a],[p2,b]])beam(c.b,x,z,.12,.144,tone(tile,.74));
}
export function komsomol(c,ring,Y){
  const fs=solid(c,ring,Y,5.664,'#beaf99','plaster',.287,'#887769');
  const f=fs[2],e=fs[1],a=fs[3];
  halfHip(c,f,fs[0],5.664,3.367,a.length,'#7b5147');
  for(const face of [f,fs[0]])for(const x of [4.692,9.542])light(c,face,x,4.473,2.054,1.524,2,4,trim);
  for(const x of [2.136,5.631,9.031,12.616])for(const y of [1.051,3.932])light(c,a,x,y,1.434,1.353,2,x|0,trim);
  for(const x of [2.324,6.021,10.31])light(c,e,x,3.719,1.375,1.402,2,4,trim);
  plane(c.b,f,4.326,8.366,.281,2.789,.021,paint('#b3917d'));
  plane(c.b,f,5.57,7.735,.943,2.339,.031,paint('#c9bba8'));
  light(c,f,2.474,1.003,.626,.965,1,3,trim);
  block(c.plaster,f,8.415,13.992,-.625,3.489,-.049,2.461,paint('#b8aa92'));
  block(c.brick,f,8.415,13.992,-.45,.498,.034,2.548,red);
  contact(c,f,8.415,13.992,0,2.543);
  light(c,f,11.268,1.659,3.166,1.343,2,0,trim,2.47,true);
  rake(c,f,8.102,14.339,3.893,3.481,-.08,2.782,'#79594e');
  const side=wallFrame(place(f,8.403,0),place(f,8.403,2.464),Y);
  threshold(c,side,1.336,.543,.993,'#77553f',.736,1.434);
  // The side outbuilding had an open steel leaf in 2013. Form the reveals,
  // the returns and a short walkable recess behind the opening.
  const stone=paint('#c4b9a3');
  block(c.plaster,f,-3.666,.01,-.451,3.327,-8.268,-1.719,stone);
  contact(c,f,-3.661,.01,-8.26,-1.719);
  block(c.plaster,f,-3.666,.01,2.331,3.327,-1.72,0,stone);
  for(const [l,r]of [[-3.666,-2.899],[-.731,.012]]){
    block(c.plaster,f,l,r,-.37,2.335,-1.721,0,stone);
    contact(c,f,l,r,-1.72,0);
  }
  plane(c.b,f,-2.901,-.728,-.062,2.335,-1.711,paint('#513f33'));
  block(c.b,f,-2.899,-1.949,.062,2.318,-.051,.065,paint('#778282'));
  contact(c,f,-2.899,-1.95,-.051,.065);
  block(c.b,f,-.823,-.713,.063,2.312,.007,1.015,paint('#697575'));
  contact(c,f,-.823,-.713,.007,1.015);
  const walk=offset(f,-1.899,-.846,-1.715);
  threshold(c,walk,.528,.173,.938,'#42372c',1.9,1.039);
  c.plaster.face(f.point(-3.666,3.319),f.point(0,3.319),f.point(0,4.581),paint('#baa98f'));
  rake(c,e,e.length-8.422,e.length+.266,4.656,3.301,-.056,3.947,'#765e54');

  path(c,[place(f,6.652,1.373),place(f,5.214,3.823),place(f,5.191,16.512)],1.228);
  path(c,[place(f,-1.398,.362),place(f,-1.183,5.589),place(f,4.61,12.13),place(f,4.639,16.72)],2.884,'#b6ac97',.039);
}
