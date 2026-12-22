// Луначарского, 24. Оба уличных фасада на панорамах 2025 года.
// Вход пункта выдачи на спуске, две другие двери выходят на Дзержинского.
import {wallFrame,plane,block} from './architecture.js';
import {beam} from './plant.js';
import {paint,tone,solid,levels,entry,trim,zinc} from './newtown_forms.js';
import {ground,point,apron,door,stair,board,label,shutter,ac,roundel,graphite} from './city_kirshops_forms.js';

function canopy(c,f,u,y){
  const r=1.111,color=paint('#4a372f'),iron=paint('#372e29');
  const at=(i,d)=>f.point(u+r*Math.cos(i*Math.PI/12),y+.489*Math.sin(i*Math.PI/12),d);
  for(let i=0;i<12;i++){
    c.b.quad(at(i,.016),at(i+1,.016),at(i+1,1.286),at(i,1.286),color);
    beam(c.b,at(i,1.285),at(i+1,1.285),.044,.057,iron);
  }
  for(const x of [u-r,u+r]){
    beam(c.b,f.point(x,y,.017),f.point(x,y,1.325),.073,.056,iron);
    beam(c.b,f.point(x,y-.373,.019),f.point(x,y,1.218),.043,.042,iron);
    c.detail(n=>{
      for(let j=0;j<4;j++){
        const d=.081+.264*j;
        beam(n,f.point(x,y,d),f.point(x,y-.362*(1-d/1.199),d+.134),.022,.022,iron);
      }
    });
  }
}
function wb(c,f,Y){
  const u=10.453,bottom=ground(c,f,u+.59,1.095)+.175;
  door(c,f,u,bottom,1.325,2.11,'#3a322f',0,false,false,'#453b32');
  stair(c,f,u-.928,u+.93,bottom,1.018,.306,1,.182,'#aba396','#c0b6a3');
  ac(c,f,12.377,bottom+2.348);
  canopy(c,f,u,bottom+2.294);
  label(c,f,11.414,bottom+1.625,.073,'WB',.359,.346,'#a42e68');
  board(c,f,u,3.672,.17,3.979,.649,908,147,g=>{
    const grad=g.createLinearGradient(10,0,865,0);
    grad.addColorStop(0,'#ef328c');grad.addColorStop(1,'#672477');
    g.textAlign='center';g.font='900 132px Arial';
    g.fillStyle='#292127';g.fillText('WILDBERRIES',461,130,884);
    g.strokeStyle='#eadad6';g.lineWidth=6;g.strokeText('WILDBERRIES',453,118,884);
    g.fillStyle=grad;g.fillText('WILDBERRIES',453,118,884);
  });
  // Маленькая двусторонняя консоль над тротуаром.
  const x=.774;
  for(const y of [3.416,3.694])block(c.b,f,x-.019,x+.019,y-.017,y+.017,0,.524,graphite);
  block(c.b,f,x-.077,x+.073,3.292,3.824,.362,.898,paint('#ab286c'));
  const near=wallFrame(point(f,x-.079,.367),point(f,x-.079,.897),Y);
  const far=wallFrame(point(f,x+.075,.897),point(f,x+.075,.367),Y);
  for(const v of [near,far])label(c,v,.265,3.56,.013,'WB',.513,.5,'#a62767');
}
function food(c,f){
  const K=9.144,A=4.627;
  const top=x=>ground(c,f,x,1.153)+.14;
  for(const [u,w] of [[A,1.105],[K,1.375]]){
    const y=top(u);
    door(c,f,u,y,w,2.217,u===K?'#a19891':'#a7a59f',.029,true,false,'#d8d4ca');
    stair(c,f,u-w*.5-.197,u+w*.5+.197,y,.937,.282,1,.159,'#ada794','#cac3b4');
    if(u===K){
      for(const v of [u-.79,u+.79])block(c.b,f,v-.061,v+.061,y,y+2.376,-.034,.225,zinc);
      block(c.b,f,u-.85,u+.85,y+2.283,y+2.401,-.037,.251,trim);
    }
  }
  shutter(c,f,12.411,1.056,1.137,1.307,.072,'#bdbbb3');
  // Буквы на реечных направляющих, без общей цветной подложки.
  for(const y of [2.975,3.151])block(c.b,f,K-1.982,K+1.988,y,y+.036,.037,.144,graphite);
  board(c,f,K,3.145,.192,4.181,.69,868,157,g=>{
    g.font='bold 134px Georgia';g.textAlign='left';
    g.fillStyle='#2b2925';g.fillText('Красное&Белое',7,132,857);
    g.fillStyle='#ec3930';g.fillText('Красное',2,117,451);
    g.fillStyle='#fff7ea';g.fillText('&Белое',455,117,398);
  });
  label(c,f,A,3.114,.139,'ПРОДУКТЫ',1.769,.342,'#542d26');
  label(c,f,A+1.045,1.924,.054,'ПРОДУКТЫ',.333,.408,'#a3584c');
  for(const [x,y,d,r] of [[K,top(K)+.526,.189,.324],[K+1.219,1.747,.068,.247],[K-1.179,1.389,.662,.207]]){
    roundel(c.b,f,x,y,d,r,'#c73730');
    board(c,f,x,y,d+.014,r*1.79,r,178,99,g=>{
      g.font='900 90px Georgia';g.fillStyle='#fff1e1';g.fillText('К&Б',2,84,174);
    });
  }
  for(let i=0;i<3;i++){
    const x=K-.486+i*.33;
    plane(c.b,f,x,x+.279,1.326,1.76,.157,paint(['#ae403c','#c2a051','#e2decf'][i]));
  }
  const col=paint('#b03c31'),x=K-1.183;
  for(const u of [x-.214,x+.214])block(c.b,f,u-.022,u+.022,.043,1.427,.559,.603,col);
  for(const y of [.303,.837,1.332])block(c.b,f,x-.22,x+.22,y,y+.104,.407,.612,col);
  plane(c.b,f,x-.187,x+.184,.442,.803,.603,paint('#e9c7a3'));
}
function roof(c,r,sides,Y,front){
  const green=paint('#2f6545'),seam=paint('#264938'),tin=paint('#bdbbb0');
  const origin=point(front,0,0),centre=point(front,front.length/2,-7.33);
  const h=p=>4.98+.105*((p[0]-origin[0])*front.nx+(p[1]-origin[1])*front.nz);
  const to3=(q,v=0)=>[q[0],Y+h(q)+v,q[1]];
  const extend=q=>q.map((v,j)=>v+.017*(v-centre[j]));
  for(let i=0;i<r.length;i++){
    const f=sides[i],a=r[i],b=r[(i+1)%r.length],width=f.length;
    const A=extend(a),B=extend(b),low=2.858;
    c.b.quad(f.point(0,low),f.point(width,low),to3(b),to3(a),green);
    block(c.b,f,0,width,low-.034,low+.027,-.03,.083,paint('#778064'));
    c.b.face(to3(centre),to3(A),to3(B),tin);
    c.b.quad(to3(A),to3(B),to3(B,-.128),to3(A,-.128),paint('#d5d0c3'));
    c.b.quad(to3(a,-.085),to3(b,-.085),to3(B,-.128),to3(A,-.128),tone(green,.63));
    c.detail(n=>{
      for(let u=.069;u<width-.012;u+=.159)
        plane(n,f,u-.021,u,low+.023,h(point(f,u,0))-.063,.023,seam);
    });
  }
  c.detail(n=>{
    for(let u=.318;u<front.length-.573;u+=.864)
      beam(n,to3(point(front,u,.089),.017),to3(point(front,u,-14.696),.017),.035,.032,zinc);
  });
}
function pavement(c,front,side,radius){
  // Плитка следует уклону Луначарского, без общей горизонтальной плиты.
  apron(c,side,[[1.403,-.356],[14.795,-.023],[14.942,12.968],[9.235,12.619],[2.173,11.33],[1.58,6.947],[1.111,3.611]],'#978f81',.063);
  const w=front.length;
  const turn=(i,scale)=>{
    const rad=radius+(1.327+(2.578-1.327)*i/12)*scale,t=i*Math.PI/24;
    return [w-radius+rad*Math.sin(t),-radius+rad*Math.cos(t)];
  };
  const arc=Array.from({length:13},(_,j)=>turn(j,1));
  apron(c,front,[[0,-.038],[0,1.327],...arc,[w+2.578,-14.704],[w-.044,-14.704],[w-radius,-radius]],'#b6aa97',.085);
  c.detail(b=>{
    const grout=paint('#8b8174'),edge=paint('#979181');
    const vertex=(i,k)=>{
      const [u,d]=turn(i,k);
      return front.point(u,ground(c,front,u,d)+.09,d);
    };
    for(let i=0;i<12;i++){
      beam(b,vertex(i,0),vertex(i,1),.009,.009,grout);
      for(const t of [.25,.5,.75])beam(b,vertex(i,t),vertex(i+1,t),.009,.009,grout);
      beam(b,vertex(i,1),vertex(i+1,1),.092,.091,edge);
    }
    for(const [v,start,end,depth] of [[front,.067,w-radius,1.327],[side,radius,14.708,2.578]]){
      const p=(u,d)=>v.point(u,ground(c,v,u,d)+.089,d);
      for(let u=start;u<end;u+=.411)beam(b,p(u,.119),p(u,depth),.009,.009,grout);
      for(let d=.434;d<depth;d+=.408)for(let u=start;u<end;u+=1.284)
        beam(b,p(u,d),p(Math.min(end,u+1.284),d),.009,.009,grout);
      for(let u=start;u<end;u+=.957){
        const q=Math.min(end,u+.947);
        beam(b,p(u,depth),p(q,depth),.092,.091,edge);
      }
    }
  });
}
export function lunacharskogo(c,r){
  const Y=levels(c.at,r).hi,front=wallFrame(r[0],r[3],Y),side=wallFrame(r[3],r[4],Y);
  const R=2.267,w=front.length;
  const rounded=[r[0]];
  for(let j=0;j<=8;j++){
    const t=Math.PI*j/16;
    rounded.push(point(front,w-R+R*Math.sin(t),R*(Math.cos(t)-1)));
  }
  rounded.push(r[4],r[5]);
  c.collision.insert([rounded]);
  const walls=solid(c,rounded,Y,2.876,'#ede5c9','plaster',-.468,'#ad8c72');
  roof(c,rounded,walls,Y,front);
  wb(c,front,Y);
  food(c,side);
  const panel=wallFrame(rounded[2],rounded[6],Y);
  block(c.b,panel,-.074,panel.length+.075,3.119,4.405,.183,.235,paint('#c3bdb1'));
  const badge=walls[7];
  board(c,badge,badge.length*.497,3.49,.108,.859,.438,244,125,g=>{
    g.beginPath();g.ellipse(122,63,119,45,0,0,Math.PI*2);g.fillStyle='#c33928';g.fill();
    g.fillStyle='#ffd359';g.font='bold 27px Georgia';g.fillText('ПРОДУКТЫ',14,67,217);
  });
  shutter(c,side,3.219,3.581,.724,.619,.07,'#ccc4b2');
  const rear=walls.at(-1);
  shutter(c,rear,rear.length-1.276,3.71,.766,.689,.087,'#7b6248');
  entry(c,walls.at(-2),4.61,-.351,1.558,2.111,'#74776d',0,false);
  pavement(c,front,side,R);
}

