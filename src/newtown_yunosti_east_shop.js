// Юности, 3А. Сохраняем павильон «ВАЗ для Вас» по панораме мая 2019 г.
// Камера на оси входа: 431.15/1897.18, курс 86°. В августе 2025 г.
// площадка уже свободна. Грунт за магазином и ряд гаражей сверены по обоим видам.
import layout from './newtown_yunosti.json';
import {wallFrame,block,plane} from './architecture.js';
import {beam,shell,disc} from './plant.js';
import {paint,mix,solid,flat,steps,shadow,zinc,metal} from './newtown_forms.js';
import {faceTile,notices} from './newtown_faces.js';
import {letters} from './newtown_shops_signs.js';
import {grade,windowBay,ribs} from './newtown_yunosti_east_parts.js';

const red=paint('#902e2b'), white=paint('#ece9df'), body=paint('#dfdac8');
const stripe=paint('#e5ca54'), soil=paint('#564639');
const signRed='#ae301d',ink='#28271e';

function fascia(c,f) {
  const b=c.b, front=1.866, y=2.705,t=3.524;
  block(b,f,-.18,f.length+.172,y+.01,t-.139,-.061,front-.156,metal);
  block(b,f,-.279,f.length+.293,y,t,front-.241,front,stripe);
  for(const v of [y,t-.034])block(b,f,-.301,f.length+.311,v,v+.034,front-.253,front+.038,paint('#8c7243'));
  for(const u of [4.579,8.315])plane(b,f,u-.018,u+.018,y,t,front+.014,paint('#bd9c48'));
  // The two colour changes occur within the words on the outer panels.
  for(const [x,w,text,color] of [
    [11.937,2.739,'АККУМУЛЯТОРЫ',signRed],[9.453,2.225,'ИНСТРУМЕНТ',ink],
    [6.45,3.673,'АВТОЗАПЧАСТИ',signRed],[3.748,1.598,'МАСЛА',signRed],
    [1.389,3.112,'АВТОХИМИЯ',ink]
  ])letters(c,f,x,3.119,front+.054,w,.507,text,color,'sans','#aa924c');
  for(const s of [-1,1]){
    const u=6.5+1.88*s, v=u+.39*s;
    beam(b,f.point(u,3.386,1.55),f.point(u,3.922,1.55),.042,.042,metal);
    beam(b,f.point(u-.715*s,3.437,1.453),f.point(v,4.135,2.606),.047,.048,metal);
    block(b,f,v-.11,v+.11,4.05,4.188,2.494,2.744,shadow);
    plane(b,f,v-.088,v+.088,4.077,4.159,2.748,white);
  }
}

function planters(c,f) {
  const b=c.b;
  const local=(u,d,h)=>f.point(u,grade(c,f,u,d)+h,d);
  for(const [a,z,dir] of [[-.34,5.21,1],[7.582,f.length+.394,-1]]){
    const U=[a,a+(z-a)*.44,z];
    const pt=(u,d,h)=>local(u,d,h);
    b.quad(pt(a,.08,.106),pt(z,.08,.106),pt(z,2.147,.106),pt(a,2.147,.106),soil);
    for(let i=1;i<U.length;i++){
      const l=U[i-1], r=U[i];
      beam(b,pt(l,2.179,.124),pt(r,2.179,.124),.226,.185,white);
    }
    for(const x of [a,z])beam(b,pt(x,.036,.11),pt(x,2.16,.11),.124,.175,white);
    c.detail(m=>{
      const chain=U.map(u=>pt(u,2.093,.558));
      const outer=dir===1?a:z;
      if(dir===1)chain.unshift(pt(outer,.151,.624));
      else chain.push(pt(outer,.151,.624));
      chain.forEach(([x,y,z],i)=>{
        shell(m,x,z,y-.557,y+.074,.046,.042,red,6);
        if(!i)return;
        let p=chain[i-1];
        for(let j=1;j<=6;j++){
          const q=mix(chain[i-1],chain[i],j/6);
          q[1]-=.157*Math.sin(j*Math.PI/6);
          beam(m,p,q,.026,.034,shadow);
          p=q;
        }
      });
      // Painted tyres, low weeds and flower clumps below the window sills.
      for(let i=0;i<4;i++){
        const u=a+.68+i*(z-a-1.36)/3;
        const [x,y,zz]=pt(u,1.079,.123);
        shell(m,x,zz,y,y+.134,.419,.404,i%2?paint('#405c78'):red,10);
        disc(m,x,zz,y+.135,.404,soil,10);
        shell(m,x,zz,y+.109,y+.263,.371,.223,paint('#49642f'),8);
        disc(m,x,zz,y+.268,.221,paint('#698447'),8);
      }
      for(let i=0;i<19;i++){
        const u=a+.185+(z-a-.34)*i/18, d=.522+.161*Math.sin(53*i);
        const col=paint(['#667d42','#536738','#75864e'][i%3]);
        const h=.448+.164*Math.sin(i*4.17), [x,y,v]=pt(u,d,.103);
        shell(m,x,v,y,y+h*.72,.167,.228,col,6);
        shell(m,x,v,y+h*.72,y+h,.228,.069,col,6);
        disc(m,x,v,y+h,.069,col,6);
      }
    });
  }
}

export function partsShop(c) {
  const outline=layout.civic.find(p=>p.id==='230729783').outline;
  const b=c.b;
  // Baseline spans the two collinear walls and the recessed door projection.
  const edge=wallFrame(outline[4],outline[1],0);
  const y=grade(c,edge,6.37,2.254)+.095;
  const f=wallFrame(outline[4],outline[1],y);
  const walls=solid(c,outline,y,3.101,body,'plaster',.199,'#70685e');
  c.collision.insert([outline]);
  flat(c,outline,y,3.091,'#737870',metal,.09);
  for(const [i,g] of walls.entries()){
    ribs(c,g,.032,g.length,.218,3.019,.012,'#c3bdad',.165);
    block(b,g,-.031,.063,.077,3.128,-.016,.092,i===0||i>=4?red:metal);
    if(i===1||i===3){
      block(b,g,-.055,g.length+.071,2.588,3.183,.004,.132,metal);
      letters(c,g,g.length/2,2.875,.154,g.length*.95,.367,'АВТОЗАПЧАСТИ', '#e6e4d7');
    }
  }
  for(const [u,side] of [[3.195,-1],[9.561,1]]){
    windowBay(c,f,u,.921,1.953,1.543,2,Math.round(u),'shop',.083,.291);
    const x=u+side*1.542;
    block(b,f,x-.528,x+.528,.923,2.482,.047,.171,white);
    block(b,f,x-.539,x+.539,1.246,1.299,.177,.207,zinc);
    block(b,f,u-1.103,u+1.103,2.472,2.577,.034,.353,zinc);
  }
  const u=6.375, d=1.72;
  block(b,f,u-1.218,u+1.174,.114,2.701,1.558,d,white);
  block(b,f,u-1.109,u+1.046,.208,2.44,d,d+.069,red);
  plane(b,f,u-.128,u+.919,.215,2.33,d+.082,paint('#beb7a7'));
  plane(b,f,u-.994,u-.219,.217,2.331,d+.082,paint('#c8bcaa'));
  faceTile(c.panes,f,u+.185,u+.601,1.294,1.728,d+.109,notices);
  faceTile(c.panes,f,u+1.151,u+1.493,1.446,1.938,d+.137,notices);
  block(b,f,u+.866,u+.902,1.041,1.35,d+.104,d+.208,metal);
  steps(c,f,u+.283,.191,1.189,d+.06,.477);
  block(b,f,u+1.146,u+1.426,-.052,.602,1.86,2.209,shadow);
  block(b,f,u+1.117,u+1.463,.557,.636,1.84,2.235,zinc);
  fascia(c,f);
  planters(c,f);
}
