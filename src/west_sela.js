// Сёла, Ключи, Березник и Шалыги. Local appearance references:
// https://sobory.ru/article/?object=60636 and https://sobory.ru/article/?object=60637
// https://uralstalker.com/pdf/2018/1805.pdf#page=40 (Шалыги)
// https://uralstalker.com/pdf/2018/1807.pdf#page=41 (stone undercroft)
// https://yandex.ru/maps/org/184343878572/ (village memorial)
// The last two house positions are inferred from their footprints.
// Site levels, eave heights, yard furniture and farm facades are estimates.
import {block,plane,wallFrame} from './architecture.js';
import {beam} from './plant.js';
import {col,skin,steps,window as sash} from './ne_pol_houses.js';
import {lettering} from './old_materials.js';
import {surface} from './west_yards.js';
import {club,clinic,school,shelter} from './west_sela_civic.js';
import {door,frame,length,pane,porch,roof,shell,steel,survey,wall,white,xz,zinc} from './west_sela_forms.js';

function working(c,b){
  const vault=b.custom==='vault',station=b.custom==='station',link=b.custom==='passage';
  const s=survey(c,b,vault&&length(b.p[0],b.p[1])>length(b.p[1],b.p[2])?1:0);
  const {w,d,point:p,box}=s,r=[0,w,0,d];
  const h=vault?(b.rise?b.height:1.25):b.height;
  const fs=shell(s,r,h,station?'metal':vault?'plaster':'brick',b.wall,'#88847b',.395);
  if(vault){
    const up=b.rise||b.height-h;
    const at=(v,t)=>p(w/2-(w/2+.116)*Math.cos(t),v,h+up*Math.sin(t));
    for(let i=0;i<18;i++){
      const a=i*Math.PI/18,q=(i+1)*Math.PI/18;
      c.metal.quad(at(-.1,a),at(d+.1,a),at(d+.1,q),at(-.1,q),col(b.roof),
        [[0,i*.39],[d/3.1,i*.39],[d/3.1,(i+1)*.39],[0,(i+1)*.39]]);
      for(const v of [0,d]){
        c.metal.face(p(w/2,v,h),at(v,a),at(v,q),col(b.wall),
          [[w/6,h/3],[(1-Math.cos(a))*w/6,(h+up*Math.sin(a))/3],
            [(1-Math.cos(q))*w/6,(h+up*Math.sin(q))/3]]);
        beam(c.detail,at(v,a),at(v,q),.097,.129,steel);
      }
    }
  }else{
    const rise=b.rise||.734;
    roof(s,r,h,rise,b.roof,{alongV:true,side:link?.031:.236,end:link?.09:.246,mat:'metal'});
    if(!link&&!station){
      box(c.detail,w/2-.364,w/2+.364,2.29,d-2.39,h+rise-.24,h+rise+.424,steel);
      box(c.b,w/2-.714,w/2+.714,2.17,d-2.24,h+rise+.413,h+rise+.541,b.roof);
      for(let v=5.44;v<d-2.7;v+=10.1)
        box(c.detail,w*.69-.245,w*.69+.245,v-.25,v+.25,h+rise*.46,h+rise+.041,zinc);
    }
  }
  for(const i of [0,2]){
    if(w<2.69||station)continue;
    const f=fs[i],a=Math.min(w*.292,4.62),top=vault?4.63:Math.min(3.598,h-.224);
    for(const u of (!link&&w>25?[w*.222,w*.5,w*.778]:[w*.5])){
      door(c,f,u,.066,a,top,vault?'#66777c':'#6d7771',{trim:'#62605b'});
      for(let q=u-a*.46;q<u+a*.5;q+=.386)plane(c.fine,f,q,q+.032,.09,top,.094,zinc);
    }
    if(vault)pane(c,f,w*.5,5.272,2.42,.87,{parts:4,bar:0,sill:false});
  }
  if(station){
    porch(c,fs[3],d*.5,.417,1.128,2.02,'#34547e',{room:1.441,span:1.312});
    for(const u of [1.33,d-1.34])if(d>6)pane(c,fs[3],u,1.338,1.12,1.14);
    for(const f of [fs[0],fs[2]])for(let k=0;k<8;k++)
      plane(c.detail,f,w*.251,w*.749,1.342+.074*k,1.392+.074*k,.061,steel);
  }else if(!vault&&!link){
    for(const f of [fs[1],fs[3]]){
      const n=Math.floor(d/4.16);
      for(let k=0;k<n;k++){
        const u=(k+.5)*d/n;
        pane(c,f,u,h-1.716,2.68,1.16,{parts:3,bar:0,trim:'#cecabc',sill:false});
        if(k%3===0)plane(c.detail,f,u+1.63,u+1.86,.39,h-.08,.039,zinc);
      }
    }
  }
}

function timber(c,b){
  const s=survey(c,b),{w,d,box}=s,r=[0,w,0,d];
  const old=b.custom==='oldHouse',h=b.height;
  const faces=shell(s,r,h,'log',b.wall,old?'#dddac9':'#6b635b',old?2.18:.396);
  roof(s,r,h,b.rise,b.roof,{alongV:old,over:.471,hip:old?4.52:3.89,trim:'#805445'});
  for(const [i,f] of faces.entries()){
    const L=f.length,n=old?(i%2?7:5):b.windows[i];
    if(old){
      for(let k=0;k<Math.ceil(L/.684);k++)
        plane(c.detail,f,.682*k,.682*k+.252,1.933,2.184,.084,white);
      block(c.detail,f,-.069,L+.069,2.166,2.32,.002,.155,white);
    }else block(c.detail,f,-.092,L+.092,.985,1.089,.02,.136,white);
    for(let k=0;k<n;k++){
      const u=.433+(L-.866)*(k+.5)/n;
      if(i===b.front&&k===Math.floor(n/2)&&old){
        porch(c,f,u,.363,1.301,1.915,'#775841',{span:1.751});continue;
      }
      if(old)pane(c,f,u,.657,.793,.944,{parts:2,kind:'room'});
      const y=old?2.893:1.143,ht=old?2.173:1.562;
      sash(c,f,u,y,old?1.148:1.019,ht,k+97*i,{trim:b.trim,carved:true,sashes:2});
      for(const a of [u-.675,u+.62])block(c.fine,f,a,a+.061,y-.196,y+ht+.106,.093,.163,col(b.trim));
      if(old)for(const a of [u-.459,u,u+.459])
        c.fine.face(f.point(a-.119,y+ht+.144,.097),f.point(a+.119,y+ht+.144,.097),
          f.point(a,y+ht+.347,.097),white);
    }
    block(c.detail,f,0,.261,old?2.32:.426,h-.094,.017,.098,col('#524033'));
    plane(c.detail,f,0,L,h-.231,h-.113,.069,old?white:col('#94765e'));
  }
  if(!old)porch(c,faces[1],1.73,.451,1.107,2.122,'#947966',{span:1.541});
  box(c.detail,w*.54,w*.54+.546,d*.447,d*.447+.595,h+1.213,h+b.rise+.884,'#865a43');
}

function nursery(c,b){
  const s=survey(c,b),{box,point:p}=s,r=[0,46.1,0,9.85],red=col('#953e36');
  const fs=shell(s,r,3.9,'plaster',b.wall,'#969587',.463);
  roof(s,r,3.9,2.66,b.roof,{over:.34,trim:'#933f37'});
  for(const i of [0,2]){
    for(let u=2.03;u<45;u+=3.639){
      if(i===2&&u>33.46)continue;
      pane(c,fs[i],u,1.373,2.011,1.551,{parts:3,kind:'room'});
    }
  }
  for(const f of [fs[1],fs[3]])for(const u of [2.84,6.93])pane(c,f,u,1.316,1.621,1.614);
  const front=s.edge(12.37,11.74,.1,11.74);
  windowLine();
  function windowLine(){
    const back=s.edge(12.37,9.85,.1,9.85);
    pane(c,back,6.184,1.419,1.622,1.54,{kind:'room'});
    for(const u of [2.63,9.753])door(c,back,u,.497,1.14,2.25,'#704134',{glass:true});
  }
  box(c.b,.1,12.37,9.85,11.74,s.bottom,.478,'#9c6245');
  c.slate.quad(p(.015,9.68,3.991),p(12.51,9.68,3.991),p(12.51,12.059,3.232),
    p(.015,12.059,3.232),col(b.roof),[[0,0],[4,0],[4,.8],[0,.8]]);
  box(c.detail,.035,12.488,11.91,12.053,3.045,3.241,red);
  for(let k=0;k<62;k++){
    const a=.019+k*.198;
    plane(c.detail,front,a,a+.188,2.543,3.071,.083,red);
    c.fine.face(front.point(a,2.544,.083),front.point(a+.188,2.544,.083),
      front.point(a+.094,2.409,.083),red);
  }
  for(const side of [0,7.188]){
    for(let i=0;i<3;i++){
      const a=side+i*1.692,d=a+1.692;
      beam(c.detail,front.point(a,.494),front.point(d,1.226),.089,.085,red);
      beam(c.detail,front.point(a,1.226),front.point(d,.494),.089,.085,red);
      block(c.detail,front,a,d,1.213,1.309,-.077,.077,red);
      for(const u of [a,d])block(c.detail,front,u-.05,u+.05,.39,3.19,-.071,.067,red);
    }
  }
  steps(c,front,6.134,.478,2.013,1.51,{landing:.432,deck:'#84523e',edge:'#b38d69'});
  box(c.detail,4.991,7.591,9.928,10.207,.752,.879,'#508d9a');
}

const models={club,clinic,school,shelter,nursery,oldChurch,newChurch,urallog:timber,oldHouse:timber};
export function detail(cell,ground,context,plan){
  garden(cell,plan);
  schoolyard(cell,ground,plan);
  jetties(cell,plan);
  for(const b of plan.buildings){
    if(!b.custom)continue;
    const c=cell(...b.p[0]);
    if(models[b.custom])models[b.custom](c,b);

    else working(c,b);
  }
}



const weather=col('#705c4a'),grain=col('#95816c'),corner=col('#5b4a3c');
function timberFace(s,f,top){
  const {c}=s,w=f.length,P=f.point;
  skin(c.plaster,f,0,w,s.bottom,.362,0,'#756358');
  c.boards.quad(P(0,.364),P(w,.364),P(w,top),P(0,top),col('#897765'),
    [[0,0],[0,w/2.14],[(top-.36)/2.74,w/2.14],[(top-.36)/2.74,0]]);
  for(let k=0;k<w-.1;k+=.192){
    const l=Math.min(w,k+.186);
    plane(c.fine,f,k,l,1.49,top-.256,.014,Math.round(k/.192)%4===1?col('#806d5c'):col('#8e7967'));
  }
  for(const a of [0,w-.279]){
    block(c.detail,f,a,a+.279,.312,top-.053,0,.127,weather);
    for(const u of [a+.04,a+.19])plane(c.fine,f,u,u+.039,.447,top-.265,.143,grain);
    block(c.detail,f,a-.061,a+.339,top-.394,top-.171,-.02,.18,grain);
  }
  // The lower board courses form alternating diagonal panels.
  const n=Math.max(1,Math.round(w/1.285));
  for(let k=0;k<n;k++){
    const l=k*w/n,r=(k+1)*w/n,d=k%2?.47:-.47;
    c.boards.quad(P(l,.417,.049),P(r,.417,.049),P(r,1.48,.049),P(l,1.48,.049),
      k%2?corner:weather,[[0,0],[d,.52],[d+.51,.52-d],[.51,-d]]);
  }
  for(const [y,t,d]of [[.344,.461,.123],[1.435,1.543,.109],[top-.233,top-.146,.159],[top-.128,top,.258]])
    block(c.detail,f,-.042,w+.042,y,t,.052,d,grain);
}
function highLight(c,f,u,closed=false){
  const trim=col('#8c9b9e'),blue=col('#5a7584'),P=f.point;
  block(c.detail,f,u-.861,u+.861,1.396,4.831,.05,.154,trim);
  if(closed){
    skin(c.boards,f,u-.692,u+.692,1.653,4.438,.167,'#675143');
    for(const y of [1.98,4.07])block(c.fine,f,u-.707,u+.707,y,y+.121,.159,.196,weather);
  }else{
    pane(c,f,u,1.69,1.251,2.734,{depth:.135,casing:.109,parts:2,bar:.792,kind:'stair',trim:'#c9ccd0'});
    for(const y of [2.413,3.131])plane(c.detail,f,u-.623,u+.623,y,y+.047,.241,white);
    for(const a of [u-.76,u+.586])skin(c.fine,f,a,a+.167,1.549,4.502,.223,'#8b989b');
  }
  for(const [width,y,t,paint]of [[.902,1.477,1.638,grain],[.956,4.541,4.676,trim],
    [.892,4.742,4.983,blue],[1.016,4.984,5.088,trim]]){
    block(c.detail,f,u-width,u+width,y,t,.101,.256,closed?grain:paint);
  }
  c.fine.face(P(u-.946,5.056,.205),P(u+.946,5.056,.205),P(u,5.361,.205),closed?weather:trim);
  for(const k of [-.686,-.502,.502,.686])
    c.fine.face(P(u+k-.109,4.57,.21),P(u+k+.109,4.57,.21),P(u+k,4.396,.21),grain);
}
function oldChurch(c,b){
  const s=survey(c,b),{edge,box,point:p}=s,h=5.813;
  for(const i of [0,1,2,3,4,5,6,7,15,16,17]){
    const f=wallFrame(b.p[i],b.p[(i+1)%b.p.length],s.base);
    timberFace(s,f,i<3||i>15?5.351:h);
  }
  const apse=[[-2.76,0],[2.76,0],[4.55,1.79],[4.55,3.77],[-4.55,3.77],[-4.55,1.79]];
  for(let i=0;i<apse.length;i++){
    const v=([x,y])=>p(x*1.082,(y-2)*1.17+2,5.313);
    c.slate.face(v(apse[i]),v(apse[(i+1)%apse.length]),p(0,2.766,6.464),
      col('#6d6155'),[[0,0],[1.32,0],[.5,1.62]]);
  }
  for(const i of [1,17]){
    const f=wallFrame(b.p[i],b.p[(i+1)%b.p.length],s.base);
    skin(c.boards,f,.559,f.length-.55,1.631,4.523,.093,'#554337');
  }
  const nave=edge(6.54,12.05,6.54,20.38);
  for(const u of [1.151,3.229,5.325])highLight(c,nave,u);
  highLight(c,nave,7.303,true);
  const eastern=edge(5.42,3.77,5.42,12.05);
  highLight(c,eastern,2.395,true);highLight(c,eastern,6.698,true);
  const west=edge(-5.42,10.18,-5.42,3.77);
  timberFace(s,west,h);
  highLight(c,west,1.796);highLight(c,west,4.713);
  roof(s,[-5.42,5.42,3.77,12.35],h,1.313,'#675d54',{alongV:true,over:.43,hip:2.012});
  roof(s,[-6.54,6.54,12.05,20.38],h,1.213,'#62554b',{alongV:true,over:.46,hip:1.942});
  // Remains of the two truncated upper stages and their metal cross.
  for(const [rect,y,t]of [[[-5.02,5.02,4.422,11.545],6.281,7.573],
      [[-4.526,4.526,14.212,20.114],6.352,7.267],[[-3.421,3.421,14.851,19.491],7.348,8.428]]){
    for(const f of s.sides(rect)){
      skin(c.boards,f,0,f.length,y,t,0,'#806b57',2.62,2.124);
      block(c.detail,f,-.155,f.length+.155,t-.14,t,.014,.348,weather);
    }
    roof(s,rect,t,.453,'#595048',{over:.371,hip:1.982});
  }
  beam(c.detail,p(0,17.39,8.64),p(0,17.39,10.12),.047,.047,steel);
  for(const [y,a,dy]of [[9.879,.236,0],[9.576,.461,0],[9.089,.293,.114]])
    beam(c.detail,p(-a,17.39,y+dy),p(a,17.39,y-dy),.043,.041,steel);
  // Side dormers, one round-headed and one small gable.
  for(const [u,v,arched]of [[5.438,7.32,false],[6.533,15.373,true]]){
    const g=edge(u,v-1.056,u,v+1.056);
    skin(c.boards,g,0,2.112,h,6.796,.027,'#796653');
    plane(c.detail,g,.434,1.678,5.99,6.736,.059,corner);
    if(arched){
      for(let k=0;k<10;k++){
        const vtx=(t,x)=>p(x,v+1.112*Math.cos(t),6.55+.84*Math.sin(t));
        const a=k*Math.PI/10,t=a+Math.PI/10;
        c.detail.quad(vtx(a,u+.139),vtx(t,u+.139),vtx(t,u-3),vtx(a,u-3),weather);
        c.b.face(p(u+.122,v,6.536),vtx(a,u+.122),vtx(t,u+.122),corner);
      }
    }else{
      roof(s,[u-2.93,u,v-1.127,v+1.127],6.706,.741,'#645747',{over:.172});
      pane(c,g,1.055,6.041,1.124,.782,{trim:'#b4a791',bar:0});
    }
  }
  // The lean-to stands on the river side. It has a pale blue window.
  for(const f of [edge(-11.05,23.38,-11.05,10.18),edge(-11.05,10.18,-5.42,10.18),
    edge(-4.59,23.38,-11.05,23.38)]){
    const w=f.length;
    skin(c.boards,f,0,w,s.bottom,3.838,0,'#8f8073');
  }
  c.b.quad(p(-11.409,9.88,3.783),p(-4.38,9.88,5.166),p(-4.38,23.77,5.166),
    p(-11.409,23.77,3.783),col('#756253'));
  for(const z of [10.18,23.38])
    c.boards.face(p(-11.05,z,3.786),p(-4.59,z,3.786),p(-4.59,z,5.144),grain,[[0,0],[2.8,0],[2.8,.73]]);
  pane(c,edge(-4.59,23.38,-11.05,23.38),3.481,1.376,1.47,1.327,{bar:.545,trim:'#9cb4bd'});
  const end=edge(6.54,20.38,-4.59,20.38);
  timberFace(s,end,h);
  door(c,end,6.54,.517,2.596,3.21,'#a46b36',{trim:'#b39976'});
  block(c.detail,end,5.083,7.993,3.843,4.491,.062,.118,corner);
  for(const u of [5.097,6.167,7.072,7.962])plane(c.fine,end,u-.029,u+.029,3.815,4.514,.131,grain);
  // Four turned timber posts support the triangular pediment.
  for(const u of [-4.136,-2.642,2.642,4.136]){
    for(const [r,y,t,paint]of [[.312,s.bottom,.551,corner],[.369,.471,.763,grain],
      [.248,.763,4.911,weather],[.291,4.858,5.034,grain],[.385,5.034,5.224,weather]]){
      box(c.detail,u-r,u+r,24.623-r,24.623+r,y,t,paint);
    }
    for(const x of [-.147,.146])beam(c.fine,p(u+x,24.892,.814),p(u+x,24.892,4.881),.034,.042,grain);
  }
  box(c.b,-4.767,4.767,20.328,25.181,5.183,5.532,'#7c6653');
  roof(s,[-4.59,4.59,20.38,25.18],5.531,1.433,'#645348',
    {alongV:true,over:.391,trim:'#a38b6e',gable:'#9a8267',open:[0]});
  box(c.detail,-2.194,2.194,20.38,24.995,s.bottom,.531,'#776652');
  steps(c,edge(2.195,25.18,-2.195,25.18),2.195,.514,2.683,1.589,{landing:.42,deck:'#76604d',edge:'#8f765d'});
}

function newChurch(c,b){
  const s=survey(c,b),{point:p,box}=s;
  for(let i=0;i<b.p.length;i++){
    const f=wallFrame(b.p[i],b.p[(i+1)%b.p.length],s.base),P=f.point,L=f.length;
    const top=i>3&&i<11?b.height:4.775;
    wall(s,f,top,'brick','#af5c42','#92624b',.305);
    block(c.detail,f,-.067,L+.067,top-.248,top,.017,.201,col('#934836'));
    if(i===4||i===10||i===7||i===0){
      const u=L/2,y=i===7?.192:1.442,H=3.229,r=i===7?1.225:.819;
      plane(c.b,f,u-r,u+r,y,H,.044,col('#483733'));
      for(let k=0;k<14;k++){
        const a=k*Math.PI/14,t=a+Math.PI/14;
        const pt=(v,n)=>P(u+(r+n)*Math.cos(v),H+(r+n)*Math.sin(v),.076);
        c.detail.face(P(u,H,.072),pt(a,0),pt(t,0),col('#483733'));
        c.detail.quad(pt(a,0),pt(t,0),pt(t,.208),pt(a,.208),col('#ce7954'));
      }
      for(const a of [u-r-1.26,u+r+.917])block(c.detail,f,a,a+.334,.213,top,.012,.239,col('#ae593d'));
    }
  }
  c.polygon(c.b,[b.p],s.base+4.69,col('#7f6758'));
  box(c.b,-5.542,5.542,5.253,12.998,5.651,5.701,'#6b5648');
  for(const [i,f]of s.sides([-6.31,6.31,4.614,13.671]).entries()){
    const P=f.point,L=f.length,n=Math.ceil(L/2.924);
    for(let k=0;k<n;k++){
      const a=k*L/n,d=(k+1)*L/n;
      beam(c.detail,P(a,s.bottom),P(a,6.181),.108,.121,grain);
      beam(c.detail,P(a,1.454),P(d,4.002),.08,.092,weather);
    }
    for(const h of [2.833,4.694,5.861])beam(c.detail,P(0,h),P(L,h),.116,.135,grain);
    if(i%2)block(c.detail,f,0,L,4.312,4.421,-.772,.02,weather);
  }
}

// Granite stele and the two pairs of pale tablets. Their narrow sides
// continue down into the stone benches on a sloping bank.
function garden(cell,plan){
  const c=cell(...plan.memorial),s=frame(c,plan.memorial);
  const black=col('#262723'),slab=col('#9c9d95'),gold=col('#ded2a5');
  const {box,edge,point:p}=s;
  for(const [a,b]of [[-4.692,-1.124],[-.824,.824],[1.124,4.692]]){
    box(c.b,-.489,.508,a,b,-.814,.312,black);
    box(c.detail,-.507,.534,a-.061,b+.061,.287,.357,'#514b42');
  }
  box(c.b,-.227,.232,-.699,.699,.338,2.791,black);
  const f=edge(.232,-.699,.232,.699);
  lettering(c.letters,f,'1941-1945',.7,1.913,.046,1.004,.144,'#e6dfd6');
  function star(g,x,y,r,depth,tint,solid){
    const v=i=>g.point(x+r*(i%2?.436:1)*Math.sin(i*Math.PI/5),
      y+r*(i%2?.436:1)*Math.cos(i*Math.PI/5),depth);
    for(let i=0;i<10;i++){
      if(solid)c.detail.face(g.point(x,y,depth+.081),v(i),v(i+1),tint);
      else beam(c.detail,v(i),v(i+1),.022,.023,tint);
    }
  }
  star(f,.7,2.347,.267,.053,gold,true);
  for(const y of [1.511,1.401,1.322,1.124,1.041,.963,.724])
    plane(c.fine,f,.21,.996+Math.sin(y*21)*.204,y,y+.026,.033,slab);
  for(const v of [-3.832,-2.117,2.117,3.832]){
    box(c.b,-.156,.143,v-.614,v+.614,.354,2.035,slab);
    box(c.detail,-.196,.154,v-.634,v+.634,2.026,2.071,'#c3c1b8');
    const edge=s.edge(.146,v-.614,.146,v+.614);
    // Engraving lines only. No invented personal names.
    for(let i=0;i<25;i++)
      plane(c.fine,edge,.162,.992+.103*Math.cos(i*3.53),.529+i*.054,.541+i*.054,.018,col('#696a65'));
  }
  for(const v of [-2.416,2.416])for(let i=0;i<34;i++){
    const u=3.472+.164*i,w=v+.203*Math.sin(i*2.492),y=s.ground(u,w);
    box(c.detail,u-.081,u+.081,w-.091,w+.091,y+.022,y+.216,'#51622b');
    c.fine.face(p(u-.078,w,y+.19),p(u+.085,w,y+.219),p(u,w,y+.327),
      i%3===1?col('#d9992e'):col('#aa4934'));
  }
  for(const [kind,line,h,ink]of plan.fences){
    if(kind!=='custom'||ink==='#aea596')continue;
    const m=ink==='#3b3932',tint=m?col(ink):col('#b7bbb8');
    const cc=cell(...line[0]);
    for(let j=1;j<line.length;j++){
      const a=line[j-1],b=line[j],n=Math.max(1,Math.round(length(a,b)/(m?2.162:2.563)));
      const interp=k=>[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n];
      for(let k=0;k<n;k++){
        const u=interp(k),v=interp(k+1),g=wallFrame(u,v,cc.at(...u));
        const P=g.point,w=g.length,dy=cc.at(...v)-cc.at(...u);
        beam(cc.detail,P(0,-.091),P(0,h+.089),.072,.072,tint);
        if(k===n-1)beam(cc.detail,P(w,dy-.065),P(w,dy+h+.078),.071,.071,tint);
        beam(cc.detail,P(0,.129),P(w,.129+dy),.036,.053,tint);
        if(m){
          const pt=t=>P(t*w,h-.202+dy*t+.26*Math.sin(Math.PI*t));
          for(let a=0;a<8;a++)beam(cc.detail,pt(a/8),pt((a+1)/8),.036,.034,tint);
          star(g,w/2,.61+dy/2,.475,.026,tint,false);
          for(const a of [.121,.879])beam(cc.fine,P(a*w,.13+a*dy),pt(a),.024,.023,tint);
        }else{
          for(const a of [h,h-.202])beam(cc.detail,P(0,a),P(w,a+dy),.041,.037,tint);
          for(let i=1;i<12;i++){
            const a=w*i/12,t=i*dy/12;
            if(i<4||i>8)plane(cc.detail,g,a-.015,a+.015,.13+t,h-.211+t,.01,tint);
          }
          for(const side of [-1,1])beam(cc.detail,P(w*.5,.306+dy/2),P(w*.5+.555*side,.721+dy/2),.025,.026,tint);
          for(const side of [-1,1])beam(cc.detail,P(w*.5,1.137+dy/2),P(w*.5+.555*side,.721+dy/2),.025,.026,tint);
        }
      }
    }
  }
}

function schoolyard(cell,ground,plan){
  const [a,b]=plan.schoolPath,c=cell(...a),f=wallFrame(a,b,0);
  const q=(u,d,h)=>{const [x,,z]=f.point(u,0,d);return [x,c.at(x,z)+h,z];};
  for(const d of [-1.557,1.557]){
    for(let i=0;i<24;i++)beam(c.detail,q(f.length*i/24,d,.094),q(f.length*(i+1)/24,d,.094),
      .162,.165,col('#75bed8'));
  }
  const [, , ,w,d]=plan.court,s=frame(c,plan.court);
  const p=(u,v,h=.082)=>s.point(u,v,s.ground(u,v)+h);
  const line=(u,v,U,V)=>{
    const n=Math.ceil(Math.hypot(U-u,V-v)/1.375);
    for(let i=0;i<n;i++){
      const pt=k=>p(u+(U-u)*k/n,v+(V-v)*k/n);
      beam(c.detail,pt(i),pt(i+1),.078,.021,white);
    }
  };
  const W=w/2-.867,V=d/2-1.259;
  surface(c,ground.west,[[-w,-d],[w,-d],[w,d],[-w,d]].map(([u,v])=>s.map(u/2,v/2)),'court',.041,'#a45e4d');
  for(const u of [-W,W])line(u,-V,u,V);
  for(const v of [-V,0,V])line(-W,v,W,v);
  for(let i=0;i<26;i++){
    const at=k=>p(2.894*Math.cos(k*Math.PI/13),2.894*Math.sin(k*Math.PI/13));
    beam(c.detail,at(i),at(i+1),.077,.017,white);
  }
  for(const k of [-1,1]){
    const v=V*k;
    line(-4.771,v-4.393*k,4.771,v-4.393*k);
    for(const a of [-1,1]){
      line(a*4.771,v,a*4.771,v-4.393*k);
      beam(c.detail,p(a*1.514,v,.039),p(a*1.514,v,2.062),.089,.096,white);
      beam(c.detail,p(a*1.514,v+.852*k,.069),p(a*1.514,v,2.062),.058,.061,zinc);
    }
    beam(c.detail,p(-1.514,v,2.062),p(1.514,v,2.062),.081,.109,white);
  }
}

function jetties(cell,plan){
  for(const [w,line]of [...plan.jetties,...plan.sluices.map(q=>[1.058,q])]){
    const c=cell(...line[0]),pond=w===1.058,min=pond?1.737:-9.108;
    for(let i=1;i<line.length;i++){
      const start=line[i-1],end=line[i],f=wallFrame(start,end,0),L=f.length;
      const y=Math.max(min,c.at(...start)+.125),t=Math.max(min,c.at(...end)+.125);
      const pt=(u,v,h=0)=>f.point(u,y+(t-y)*u/L+h,v);
      const n=Math.ceil(L/.294);
      for(let k=0;k<n;k++){
        const u=L*k/n,v=L*(k+1)/n-.007;
        c.detail.quad(pt(u,-w/2),pt(v,-w/2),pt(v,w/2),pt(u,w/2),
          w>4?zinc:col(k%4===0?'#9a8065':'#90725a'));
      }

      // Reverse the cross-section so the collision normal points down the deck.
      const foot=wallFrame(xz(pt(0,w/2)),xz(pt(0,-w/2)),0);
      c.collision.flight(foot,0,w,L/n,L/n,y,(y-t)/n,n);
      for(const a of [-w/2,w/2]){
        beam(c.b,pt(0,a,-.112),pt(L,a,-.112),.134,.227,corner);
        const n=Math.ceil(L/2.638);
        for(let k=0;k<=n;k++){
          const u=L*k/n;
          beam(c.detail,pt(u,a,-3.822),pt(u,a,.083),.136,.143,weather);
        }
      }
    }
  }
  for(const [[x,z],w,d,a,color]of plan.pontoons){
    const c=cell(x,z),s=frame(c,[x,z,a],-9.096),W=w/2,D=d/2;
    s.box(c.b,-W,W,-D,D,-.598,0,'#645548');
    for(const u of [-W+.234,W-.234])for(const v of [-D+.353,.031,D-.353])
      s.box(c.detail,u-.065,u+.065,v-.076,v+.076,0,2.177,weather);
    roof(s,[-W,W,-D,D],2.139,.776,color,{alongV:true,over:.109});
    c.collision.flight(s.edge(W,-D,-W,-D),0,w,d,.31,0,0,1);
  }
  const line=plan.riverSteps,c=cell(...line[0]);
  for(let i=1;i<line.length;i++){
    const a=line[i-1],b=line[i],f=wallFrame(a,b,0);
    // Break long flights at changes of grade so the wooden nosings follow
    // the bank. Each short flight contributes its own walkable steps.
    const n=Math.ceil(f.length/2.362);
    for(let j=0;j<n;j++){
      const u=f.length*j/n,v=f.length*(j+1)/n;
      const y=c.at(...xz(f.point(u,0)))+.113,t=c.at(...xz(f.point(v,0)))+.113;
      const stair=wallFrame(xz(f.point(u,0,.668)),xz(f.point(u,0,-.668)),0);
      const N=Math.max(1,Math.round(Math.abs(y-t)/.155)),drop=(y-t)/N,run=(v-u)/N;
      for(let k=0;k<N;k++){
        const Y=y-k*drop;
        block(c.detail,stair,0,1.336,Y-.318,Y,k*run,(k+1)*run,k%2?weather:grain);
      }
      c.collision.flight(stair,0,1.336,run,run,y,drop,N);
      beam(c.detail,f.point(u,y+.858,.667),f.point(v,t+.858,.667),.061,.068,weather);
      beam(c.detail,f.point(u,y-.221,.667),f.point(u,y+.858,.667),.084,.085,weather);
    }
  }
}
