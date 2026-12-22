import {block, plane} from './architecture.js';
import {beam} from './plant.js';
import {paint, tone, light, entry, metal, plaque} from './newtown_forms.js';
import {point, rel} from './fox_base_forms.js';
import {path, stop, topAt, boards, fence, body, lean, wood, framed, flue} from './city_kalinina_parts.js';

// Калинина, 35. К июлю 2013 года здесь ещё стоял дом. В августе 2025 года
// на обоих ракурсах видны зелёный штакетник, парники, гряды и штабели.
function hotbed(c,f,l,r,t,d,h=.47){
  const base=topAt(c,f,l,r,t,d);
  const b=base+.16,z=b+h,glaze=paint('#c9d9d0');
  const p=f.point;
  block(c.b,f,l,r,-1.15,b,t,d,paint('#806349'));
  block(c.b,f,l,r,b,z,t,d,paint('#9eb1a3'));
  stop(c,f,l,r,t,d);
  const arch=(u,i)=>p(u,z+Math.sin(i*Math.PI/8)*(d-t)*.44,(d+t)*.5+Math.cos(i*Math.PI/8)*(d-t)*.5);
  for(let j=0;j<8;j++){
    c.b.quad(arch(l,j),arch(r,j),arch(r,j+1),arch(l,j+1),tone(glaze,.87+.033*(j%5)));
    for(const u of [l,r])c.b.face(p(u,z,(d+t)*.5),arch(u,j),arch(u,j+1),paint('#adc0b3'));
  }
  c.detail(g=>{
    const n=Math.ceil((r-l)/.98);
    for(let i=0;i<=n;i++){
      const u=l+(r-l)*i/n;
      for(let j=0;j<8;j++)beam(g,arch(u,j),arch(u,j+1),.035,.045,metal);
    }
  });
}
function woodpile(c,f,x,z,w,y){
  const l=x-w*.5,r=x+w*.5,base=topAt(c,f,l,r,z-.49,z+.49)+.06;
  block(c.b,f,l,r,-.8,base+y,z-.48,z+.42,paint('#735640'));
  stop(c,f,l,r,z-.49,z+.49);
  c.detail(g=>{
    const n=Math.ceil(w/.17),h=Math.round(y/.16);
    for(let i=0;i<n;i++)for(let j=0;j<h;j++){
      const m=l+w*i/n,t=base+j*y/h;
      plane(g,f,m+.006,m+w/n-.007,t,t+y/h-.013,z+.45+.021*Math.sin(i*12+j*24),
        paint(['#976f50','#c69f75','#a88562','#ba956b'][(i*5+j*7+i*j)%4]));
    }
  });
  const p=(u,q)=>f.point(u,base+y+.12-q*.15,z+q);
  c.b.quad(p(l-.18,-.58),p(r+.14,-.58),p(r+.14,.68),p(l-.18,.68),paint('#a29f90'));
  c.detail(g=>{
    for(let u=l;u<r+.14;u+=.135)beam(g,p(u,-.58),p(u,.68),.033,.026,paint('#c3bcac'));
  });
}
export function garden(c,f){
  const green='#3c6044',p=x=>[x,3.612+x*.0655];
  fence(c,f,p(-3.03),p(4.72),1.4,green);
  fence(c,f,p(5.9),p(12.19),1.4,green);
  fence(c,f,p(12.19),p(17.08),1.46,'#937e6d');
  // Калитка распахнута в огород.
  fence(c,f,p(5.92),[6.16,2.78],1.39,green);
  path(c,f,-2.41,15.46,4.82,8.56,'#ad9e81');
  for(const u of [4.2,7.1])path(c,f,u-.27,u+.27,4.22,10.43,'#967e5f',.094);
  path(c,f,4.84,5.81,-17.8,6.9,'#a59870');
  for(let j=0;j<6;j++){
    const x=.7+j*2.49+(j>1?1.57:0),t=-32.28+j*.14;
    path(c,f,x-.93,x+.93,t,-17.68,j%2?'#79624b':'#86694d');
    c.detail(g=>{
      for(let n=0;n<3;n++){
        const s=x-.55+.55*n;
        beam(g,f.point(s,rel(c,f,s,t)+.08,t),f.point(s,rel(c,f,s,-17.68)+.06,-17.68),.18,.047,paint('#77754a'));
      }
    });
  }
  for(const [x,z,w,y] of [[14.4,1.11,4.12,1.54],[10.55,.16,3.42,1.08],[15.02,-.61,3.21,.97]])woodpile(c,f,x,z,w,y);
  hotbed(c,f,7.13,10.78,-12.99,-11.39,.24);
  hotbed(c,f,11.52,16.14,-12.45,-10.24,.59);
  hotbed(c,f,.04,3.29,-14.1,-12.47,.39);
  for(let j=0;j<4;j++){
    const x=.54+.01*j,z=-9.63+1.87*j;
    path(c,f,x,x+3.82,z,z+1.17,j%2?'#594831':'#67503a');
    for(const q of [z,z+1.17])beam(c.b,f.point(x,rel(c,f,x,q)+.09,q),f.point(x+3.82,rel(c,f,x+3.82,q)+.09,q),.105,.18,paint('#827551'));
    c.detail(g=>{
      for(let i=0;i<11;i++){
        const u=x+.29+i*.32,v=z+.52+.17*Math.sin(i*4+j),h=rel(c,f,u,v);
        const tip=f.point(u,h+.22+.12*Math.cos(i*8+j),v);
        for(let l=0;l<4;l++){
          const q=n=>f.point(u+.2*Math.cos(n*1.57),h+.079,v+.24*Math.sin(n*1.57));
          g.face(q(l),q(l+1),tip,paint(['#536c39','#647e3d','#859437'][(j+l+i)%3]));
        }
      }
    });
  }
  boards(c,f,8.65,-4.25,3.19,1.19,4);
  boards(c,f,12.16,-4.31,3.08,1.14,4);
  // Невысокая светлая кладка перед забором у куста.
  const y=topAt(c,f,-1.36,.36,6.24,7.32);
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    const u=-1.32+.39*i+.08*(j%2);
    block(c.b,f,u,u+.381,y+j*.16,y+j*.16+.148,6.26,7.31,paint(i%2?'#b4b0a4':'#9f9988'));
  }
  stop(c,f,-1.32,.31,6.26,7.31);
}

// Набережная, 47. В 2013 году перед красной кровлей стояла старая изба.
// На новом виде тот же большой дом выходит уже на открытый газон.
export function embankment(c,f){
  const l=-3.05,r=9.45,t=-20.17,d=-10.41,wall='#d7bb89',red='#bf392f';
  const m=body(c,f,l,r,t,d,3.19,wall,.46);
  m.roof(3.45,red,'#8e8071',true,.97,.36);
  for(const face of [m.left,m.right]){
    framed(c,face,4.98,m.cap+.56,1.12,1.15,'#d9d5c4',2,false);
    for(const x of [2.68,6.88])light(c,face,x,m.floor+.99,1.12,1.47,2,1);
  }
  for(const u of [5.38,8.78])light(c,m.front,u,m.floor+1.05,1.31,1.47,2,1);
  for(const u of [2.48,6.62,10.07])light(c,m.rear,u,m.floor+1.01,1.35,1.4,2,3);
  block(c.b,m.front,3.79,11.47,m.cap-.32,m.cap-.045,.012,.048,paint('#a28358'));
  // Крепёж светлых плит утепления и продольные ряды на металлочерепице.
  c.detail(g=>{
    for(const a of [m.front,m.left]){
      const n=Math.ceil(a.length/1.16);
      for(let i=0;i<n;i++)for(let j=0;j<5;j++){
        const u=i*a.length/n,y=m.floor+.04+.616*j;
        plane(g,a,u,u+a.length/n,y,y+.012,.009,paint('#b39971'));
        plane(g,a,u,u+.011,y,y+.614,.009,paint('#b39971'));
        for(const q of [.085,.61])plane(g,a,u+q,u+q+.055,y+.19,y+.239,.018,paint('#76674f'));
      }
    }
    for(let i=0;i<16;i++){
      const q=i/16,z=(d+t)*.5+(d-t)*.5*q,h=m.cap+3.45*(1-q)+.01;
      beam(g,f.point(l-.36,h,z),f.point(r+.36,h,z),.035,.032,paint('#883128'));
    }
  });
  const wing=lean(c,f,-5.49,l,-19.91,-10.89,2.91,.82,'#be9a75','#9f4641','right');
  entry(c,wing.front,1.28,wing.floor+.26,1.08,2.06,'#a46451',0,false);
  plaque(c,wing.front,1.69,wing.cap-.056,.105,'Набережная 47',1.04,.246,'#353b55');
  block(c.b,wing.front,.82,1.09,wing.cap-.106,wing.cap+.029,.02,.106,metal);
  plane(c.b,wing.front,.864,1.045,wing.cap-.072,wing.cap+.001,.119,paint('#f3e9c9'));
  const zinc=paint('#ddd8c4'),gutter=m.cap-.281;
  beam(c.b,f.point(l,gutter,d+.414),f.point(r,gutter,d+.414),.091,.11,zinc);
  beam(c.b,f.point(r-.09,gutter,d+.414),f.point(r-.09,gutter-.34,d+.11),.084,.084,zinc);
  beam(c.b,f.point(r-.09,gutter-.34,d+.11),f.point(r-.09,m.floor-.19,d+.11),.084,.084,zinc);
  for(let i=0;i<6;i++){
    const end=v=>f.point(l+.6-2.93*v,gutter-.64*v-v*(1-v),d+.411-v*.82);
    beam(c.b,end(i/6),end((i+1)/6),.019,.018,paint('#a29278'));
  }
  flue(c,f,l-.26,-14.86,wing.cap+.17,m.cap+3.83,'#adaea5');
  const little=body(c,f,9.89,13.64,-6.75,-1.45,1.94,'#8e7f55',.16);
  little.roof(.89,'#93362d','#967455',false,.92,.2);
  entry(c,little.front,1.52,little.floor+.03,.89,1.67,'#70533e',0,false);
  wood(c,little.front,little.floor,little.cap,'#8e7f55');
  const p=u=>[u,2.365+.051*u],green='#235640';
  // Слева отдельный контур существующего гаража, оставляем проезд к нему.
  fence(c,f,p(-3.69),p(.36),1.91,green,true);
  fence(c,f,p(1.62),p(12.63),1.91,green,true);
  fence(c,f,p(12.63),p(19.94),1.54,'#857564');
  fence(c,f,p(.35),[.09,1.11],1.91,green,true);
  const gas=paint('#d4ab48');
  for(const [a,b] of [[[19.94,3.36],[12.68,3.02]],[[12.68,3.02],[12.68,.13]]]){
    beam(c.b,f.point(a[0],rel(c,f,...a)+1.64,a[1]),f.point(b[0],rel(c,f,...b)+1.64,b[1]),.075,.076,gas);
  }
  for(const u of [12.68,16.31,19.94]){
    const d=2.364+.051*u;
    beam(c.b,f.point(u,rel(c,f,u,d)-.067,d),f.point(u,rel(c,f,u,d)+1.64,d),.064,.068,metal);
  }
  const x=1.74,y=rel(c,f,x,2.46);
  block(c.b,f,x,x+.33,y+1.17,y+1.58,2.49,2.64,paint('#c99488'));
  plane(c.b,f,x+.045,x+.287,y+1.48,y+1.52,2.65,metal);
  path(c,f,.43,1.47,-8.72,4.37,'#aa9f81');
  path(c,f,-4.81,1.47,-9.5,-8.39,'#aa9f81');
  path(c,f,-4.91,-3.81,-11.21,-8.99,'#aa9f81');
  path(c,f,1.03,11.89,-.88,.05,'#a29c73');
  path(c,f,10.92,11.93,-1.5,-.39,'#a29c73');
  path(c,f,2.13,8.21,-7.56,-5.51,'#838855',.058);
  const z=rel(c,f,3.91,-6.34)+.46;
  for(const u of [2.73,5.21])for(const d of [-6.97,-5.78])block(c.b,f,u-.044,u+.044,z-.94,z+.02,d-.05,d+.05,paint('#866652'));
  block(c.b,f,2.64,5.3,z,z+.065,-7.03,-5.71,paint('#8a7e69'));
  stop(c,f,2.64,5.3,-7.03,-5.71);
}
