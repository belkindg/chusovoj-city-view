// Кирпичная. The two 40 m outlines describe the earlier barracks. In August
// 2025 only the south-west end of the western one still had walls and a roof.
import { block, plane } from './architecture.js';
import { beam, dome, shell } from './plant.js';
import { light, paint, tone } from './newtown_forms.js';
import { apron, line, point, rel } from './fox_base_forms.js';
import { at, body, dark, datum, iron, obstacle, pitch, pole, slate, span, verge } from './city_camp_forms.js';

const ochre='#c8b287',sill='#80705a',wood='#644b39',timber=paint(wood);

function rowan(c,f){
  // Berries on the large rowan in front of the boarded-up window.
  const p=(x,y,z)=>at(c,f,32.05+x,2.51+z,y);
  const [x,y,z]=p(0,0,0);
  shell(c.b,x,z,y-.22,y+2.89,.164,.095,timber,8);
  const points=[[-1.22,3.49,-.14],[-.88,4.37,.39],[.32,4.84,-.25],[.34,3.73,.87],
    [1.19,3.8,-.43],[1.44,2.91,.48],[-.54,2.51,1.17],[-1.16,1.76,.6]];
  for(const [i,[a,b,d]] of points.entries()){
    const [u,v,w]=p(a,b,d),color=paint(['#526a36','#637d40','#73823d'][i%3]);
    beam(c.b,p(0,1.17,0),[u,v,w],.083,.086,timber);
    shell(c.b,u,w,v-.81,v-.27,.35,.94,color,8);
    dome(c.b,u,w,v-.27,.94,1.1,color,8);
    c.detail(n=>{
      for(let k=0;k<13;k++){
        const t=k*2.4+i,dx=Math.cos(t),dz=Math.sin(t),h=.24*Math.sin(k*3.4+i);
        const a=u+dx*1.014,b=v-.29+h,e=w+dz*1.014;
        const leaf=tone(color,.91+.21*Math.sin(k*4.19));
        n.face([a-.29*dz,b,e+.29*dx],[a+.29*dz,b,e-.29*dx],[a+dx*.23,b-.44,e+dz*.23],leaf);
        n.face([a-.26*dz,b,e+.26*dx],[a+.26*dz,b,e-.26*dx],[u+dx*.59,v+.63,w+dz*.59],leaf);
        n.face([a-.089*dz,b,e+.089*dx],[a+.089*dz,b,e-.089*dx],
          [a+dx*.24,b-.17,e+dz*.24],paint(k%2?'#b53c26':'#ca5631'));
      }
    });
  }
}
function board(c,g,x,y,w,h){
  plane(c.b,g,x-w/2,x+w/2,y,y+h,.142,paint('#403731'));
  c.detail(n=>{
    for(let i=0;i<7;i++){
      const a=y+.03+(h-.055)*i/7;
      plane(n,g,x-w/2+.036,x+w/2-.036,a,a+(h-.055)/7-.012,.164,tone(wood,.9+.19*Math.sin(7*i)));
    }
  });
}
function remains(c,f){
  const shape=[26.62,39.58,-13.06,-.08];
  const [front,end,rear,cut]=body(c,f,shape,3.34,ochre,'plaster',.63,'#867967');
  pitch(c,f,shape,3.34,2.71,slate,ochre,false,.23,.14);
  for(const x of [2.24,5.18,8.32,11.12])light(c,front,x,.99,1.51,1.46,3,4,wood,0,true);
  board(c,front,2.24,.99,1.53,1.45);
  for(const x of [2.86,6.44,10.37])light(c,end,x,1.01,1.69,1.49,3,4,wood,0,true);
  board(c,end,10.37,.99,1.7,1.5);
  board(c,end,6.08,1.01,.84,1.42);
  light(c,end,end.length*.5,3.73,1.31,.92,4,2,wood);
  for(const x of [2.08,5.01,8.94,11.11])light(c,rear,x,1.02,1.39,1.37,3,2,wood,0,true);
  const y=rel(c,rear,6.97,.19);
  block(c.b,rear,6.44,7.51,y+.032,y+2.17,-.03,.13,dark);
  plane(c.b,rear,6.51,7.44,y+.082,y+2.1,.151,timber);
  for(const x of [29.26,36.37]){
    const d=x<31?-4.58:-8.05;
    block(c.b,f,x-.255,x+.255,4.74,6.14,d-.228,d+.228,paint('#945034'));
    block(c.b,f,x-.298,x+.298,6.07,6.23,d-.267,d+.267,paint('#74432e'));
    block(c.b,f,x-.175,x+.175,6.22,6.24,d-.145,d+.145,dark);
  }
  c.detail(n=>{
    for(const g of [front,end,cut]){
      for(let i=0;i<18;i++){
        const x=.17+i*.678,y=.48+.14*Math.cos(i*2.8);
        plane(n,g,x,x+.25+.12*Math.cos(i),y,y+.12+i%3*.074,.012,paint(i%3?'#a69b82':'#8d7862'));
      }
    }
    for(const x of [4.27,4.43])beam(n,end.point(x,.3,.18),end.point(x,2.47,.18),.033,.036,iron);
    beam(n,end.point(4.27,2.47,.18),end.point(6.45,2.47,.18),.033,.036,iron);
    beam(n,f.point(33.8,5.34,-6.34),f.point(33.8,6.98,-6.34),.036,.039,iron);
    beam(n,f.point(33.28,6.88,-6.34),f.point(34.32,6.88,-6.34),.032,.035,iron);
  });
  // Low remnants at the break, not a full-height wall across the clearing.
  for(const [u,d,h]of [[25.92,-.46,1.16],[25.28,-.46,.74],[24.7,-.46,.37],[26,-12.74,.73],[25.23,-12.74,.47]]){
    const y=rel(c,f,u,d);
    block(c.b,f,u-.39,u+.39,y-.1,y+h,d-.23,d+.23,paint(sill));
    block(c.b,f,u-.28,u+.29,y+h-.045,y+h+.06,d-.19,d+.21,paint('#a68161'));
  }
  obstacle(c,f,24.32,26.6,-.69,-.23);
  obstacle(c,f,24.84,26.6,-12.97,-12.51);
  rowan(c,f);
}
function corner(c,f){
  // By the surviving gable there is an overgrown hedge, a stack of boards
  // and two small piles of sand and grit on the 2025 view from the west.
  verge(c,f,[39.68,45.26,-9.02,4.21],1.17,267,114);
  verge(c,f,[45.32,50.3,-.43,3.29],.86,115,410);
  const x=45.58,d=1.13,y=rel(c,f,x,d);
  for(let i=0;i<6;i++){
    const u=x+Math.sin(i*4)*.17,v=y+.057+i*.092;
    block(c.b,f,u-.51,u+.51,v-.041,v+.041,d-1.28,d+1.28,paint(i%2?'#685847':'#91836d'));
  }
  for(const offset of [-.37,0,.37]){
    const u=x+offset;
    beam(c.b,f.point(u,y-.025,d-1.62),f.point(u+.11,y+1.49,d-1.16),.19,.06,paint('#aca389'));
  }
  obstacle(c,f,x-.59,x+.59,d-1.59,d+1.26);
  for(const [v,r,col]of [[-2.23,1.27,'#65655e'],[-4.39,1.08,'#988568']]){
    const [u,h,w]=at(c,f,46.72,v,-.069);
    dome(c.b,u,w,h,r,r*.52,paint(col),9);
  }
}
function stones(c,f,x,z,n){
  c.detail(b=>{
    for(let j=0;j<n;j++){
      const a=x+Math.sin(99*j)*2.31,d=z+Math.cos(423*j)*1.75;
      const h=rel(c,f,a,d),r=.108+.094*Math.cos(j);
      block(b,f,a-r,a+r,h-.045,h+.062+.12*r,d-.112,d+.101,paint(['#988e79','#a09985','#926d54'][j%3]));
    }
  });
}
export function westEnd(c,r){
  const f=datum(c,r,1);
  remains(c,f);
  corner(c,f);
  for(const [x,z] of [[4,-2],[16,-4],[22,-9],[20,-1]])stones(c,f,x,z,17);
  verge(c,f,[.4,39.4,.42,4.96],1.29,487,983);
  verge(c,f,[.13,25.6,-13,.2],1.19,562,499);
  verge(c,f,[1,24,-17,-13],.91,193,222);
  // Wheel ruts between the lots follow the bend visible on both aerial views.
  const track=[[-12.5,5.78],[-12.2,2.23],[-9.48,-11.45],[-5.6,-18.89],[5.12,-25.99],[17.6,-27.52]];
  for(let i=1;i<track.length;i++){
    const [a,d]=track[i-1],[b,q]=track[i];
    for(const t of [-.77,.77])line(c,point(f,a+t,d+t*.43),point(f,b+t,q+t*.43),.52,'#a29377',.051);
  }
}
function bins(c,f){
  const z=1.6,q=3.7;
  apron(c,[[1.05,2.82],[2.19,1.24],[9.21,1.26],[10.62,3.4],[11.07,7.65],[1.16,7.83]]
    .map(([u,v])=>point(f,u,v)),'#a59680',.062);
  const y=Math.max(rel(c,f,3,z),rel(c,f,8.27,q))+.094;
  block(c.b,f,2.78,8.28,y-.175,y,z-.15,q+.26,paint('#88887d'));
  const al=paint('#aab0ab'),frame=paint('#6f7369');
  for(const x of [2.85,8.22]){
    block(c.b,f,x-.043,x+.043,y,y+1.62,z,q,al);
    for(const a of [z,q])block(c.b,f,x-.06,x+.06,y-.09,y+1.69,a-.056,a+.056,frame);
  }
  block(c.b,f,2.84,8.24,y,y+1.62,z-.052,z+.052,al);
  c.detail(n=>{
    for(let x=2.97;x<8.21;x+=.177)block(n,f,x,x+.035,y,y+1.63,z-.071,z+.078,frame);
    for(const x of [2.85,8.22])for(let a=z;a<q;a+=.177)block(n,f,x-.068,x+.068,y,y+1.63,a,a+.032,frame);
  });
  for(const [i,x]of [3.84,5.51,7.18].entries()){
    const green=paint(['#38615b','#47634f','#37665d'][i]);
    block(c.b,f,x-.61,x+.61,y+.095,y+1.02,2.07,3.42,green);
    block(c.b,f,x-.65,x+.65,y+1.02,y+1.11,2.04,3.45,tone(green,1.12));
    block(c.b,f,x-.565,x+.565,y+1.11,y+1.127,2.13,3.36,dark);
    for(const u of [x-.48,x+.48])beam(c.b,f.point(u,y+.06,2.19),f.point(u,y+.06,3.35),.108,.117,dark);
  }
  obstacle(c,f,2.79,8.29,1.53,q+.06);
}
export function vacant(c,r){
  const f=datum(c,r,1);
  bins(c,f);
  const a=pole(c,f,1.89,-11.78),b=pole(c,f,21.36,-15.46);
  beam(c.b,at(c,f,3.5,-12.28,-.08),at(c,f,1.89,-11.78,5.86),.15,.145,timber);
  span(c,a,b);
  verge(c,f,[.6,39.85,-16.2,.93],1.43,1048,121);
  verge(c,f,[11.62,39.89,.91,6.53],1.27,507,779);
  for(const [x,z] of [[7,-6],[13,-1],[25,-10],[37,-8]])stones(c,f,x,z,17);
}
