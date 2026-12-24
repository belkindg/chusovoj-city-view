// Максима Горького, 5. У моста к дороге обращены четыре рекламных щита.
// Вход, витрины и ступени находятся на торце, со стороны лестницы.
import { block, plane, wallFrame } from './architecture.js';
import { fitHouse, reviewedHouses } from './reviewed_houses.js';
import { beam } from './plant.js';
import { paint, tone, xz } from './newtown_forms.js';
import { printPanel, sign, fill, word, poly, barrier } from './old_street_art.js';

const yellow=paint('#e6b921'), iron=paint('#8b8b7e'), blue=paint('#173176');
const white=paint('#efeddb'), red=paint('#d2462b'),base=paint('#34614c');

// Маленькие картинки на растяжках набраны на общем атласе улицы.
function products(g,w,h,k){
  fill(g,k===4?'#45443e':'#e5e1cb',w,h);
  g.scale(w/180,h/230);
  function oval(x,y,rx,ry,ink,angle=0){
    g.fillStyle=ink;g.beginPath();g.ellipse(x,y,rx,ry,angle,0,Math.PI*2);g.fill();
  }
  function fruit(x,y,rx,ry,ink,t=0){
    oval(x+1,y+4,rx+.5,ry+1,'rgba(67,54,34,.45)',t);
    const shade=g.createRadialGradient(x-rx*.37,y-ry*.39,1,x,y,Math.max(rx,ry)*1.08);
    shade.addColorStop(0,'#f5edd4');shade.addColorStop(.55,ink);shade.addColorStop(1,'#5c543d');
    oval(x,y,rx,ry,shade,t);
  }
  switch(k){
    case 0:
      oval(116,125,89,74,'#97865d',-.4);
      oval(118,121,81,68,'#7b6d56',-.38);
      for(let i=0;i<8;i++)fruit(87+(i*49)%93,88+(i*73)%88,42,27,i%2?'#c5935c':'#c3ae88',i*.41);
      for(let i=0;i<3;i++){
        const x=61+48*i;
        fruit(x,159+i*18,47,32,'#c8af86',-.17);
        for(const dx of [-14,0,14])oval(x+dx,158+i*18,4,19,'#937650',-.24);
      }
      break;
    case 1:
      for(let i=0;i<3;i++){
        const x=14+58*i,y=91+i*35;
        fruit(x,y,88,35,['#9c6e54','#b88b64','#846846'][i],-.83);
        oval(x-48,y+53,26,35,'#eaddb6',.62);
        for(let j=0;j<19;j++)oval(x-49+18*Math.cos(j),y+53+26*Math.sin(6*j),2.5,2.4,'#aa895e');
      }
      for(let i=0;i<9;i++)oval(16+18*i,34+12*Math.sin(i*3),23,8,'#717549',-.7+i*.21);
      break;
    case 2:
      oval(126,51,48,21,'#728049',.24);
      for(let j=0;j<6;j++)for(let i=0;i<6-j;i++)
        fruit(72+21*i+j*9,69+22*j+i%2*6,14,15,(i+j)%2?'#82904f':'#a6ac72');
      fruit(24,142,36,41,'#b6a267',-.13);fruit(42,175,34,36,'#d8b25d',.1);
      oval(29,125,27,9,'#708054',-.11);
      break;
    case 3:
      for(let i=0;i<5;i++){
        fruit(50+29*i,114-13*i,33,55,'#b9a56f',-.5);
        for(let j=0;j<3;j++)oval(38+29*i+8*j,96-13*i+9*j,19,4,'#6f633f',-.6);
      }
      for(let i=0;i<4;i++){
        fruit(53+34*i,169+12*(i%2),25,24,'#d3bd91');
        oval(53+34*i,169+12*(i%2),13,11,'#ad8758');
        oval(53+34*i,169+12*(i%2),7,6,'#5c5541');
      }
      break;
    case 4:
      oval(87,155,76,52,'#bbbca3');
      oval(88,155,64,38,'#787663');
      oval(134,122,29,24,'#e5e0cc');oval(136,122,23,17,'#77715f');
      oval(85,125,45,44,'#d6d3bb');
      oval(85,111,43,26,'#f5edd8');oval(85,112,34,19,'#62482e');
      oval(85,112,27,13,'#3f3020');
      for(let i=0;i<11;i++)oval(58+6*i,35+3*i,7,3,'#eae4c8',.45);
      break;
  }
  for(let i=1;i<170;i+=5){
    g.fillStyle='rgba(113,100,74,.073)';g.fillRect(i,0,1,230);
  }
}
function strip(c,f,west,front){
  const b=c.b,L=f.length;
  block(b,f,-.14,L+.14,2.931,4.092,.114,.201,blue);
  printPanel(c,f,-.107,L+.097,2.962,4.044,.218,front?906:595,96,(g,w,h)=>{
    fill(g,'#172e71',w,h);
    for(let y=2;y<h;y+=5){g.fillStyle='rgba(127,158,193,.25)';g.fillRect(0,y,w,1);}
    if(front){
      word(g,'С А Л Ь Т О',260,54,244,60,'#172444','900');
      word(g,'С А Л Ь Т О',257,50,244,60,'#348dc7','900');
      word(g,'®',398,34,22,25,'#f3e1af','bold');
      word(g,'М А Г А З И Н - Б И С Т Р О',618,49,376,29,'#db672e','900');
      word(g,'МАКСИМА ГОРЬКОГО  5',827,80,142,12,'#f0e8d3');
    }else{
      const x=west?104:w-96;
      for(const [r,col]of [[41,'#ead3ba'],[36,'#cf5028']]){
        g.beginPath();g.arc(x,h/2,r,0,Math.PI*2);g.fillStyle=col;g.fill();
      }
      word(g,'24',x,44,48,43,'#fff2d6');word(g,'ЧАСА',x,70,42,12,'#fff2d6');
      if(west)word(g,'МАГАЗИН-БИСТРО',355,49,357,39,'#f6d7a5','900');
    }
  });
  if(!front)return;
  const x=L*.912;
  // Полукруглая синяя арка поднимается над парапетом.
  const a=(i,r,d)=>f.point(x+r*Math.cos(i*Math.PI/16),3.56+r*Math.sin(i*Math.PI/16),d);
  for(let i=0;i<20;i++){
    b.quad(a(i,.686,.309),a(i+1,.686,.309),a(i+1,.568,.309),a(i,.568,.309),paint('#21589b'));
    b.quad(a(i,.686,.189),a(i+1,.686,.189),a(i+1,.686,.309),a(i,.686,.309),blue);
  }
  for(const [r,d,col]of [[.314,.315,white],[.295,.327,red]])for(let i=0;i<32;i++){
    const point=j=>f.point(x+r*Math.cos(j*Math.PI/16),3.42+r*Math.sin(j*Math.PI/16),d);
    b.face(f.point(x,3.42,d),point(i),point(i+1),col);
  }
}
function board(c,f,x,w,k){
  const l=x-w/2,r=x+w/2;
  block(c.b,f,l-.048,r+.048,.531,2.797,.017,.121,paint('#846531'));
  printPanel(c,f,l,r,.597,2.741,.132,163,213,(g,W,H)=>products(g,W,H,k));
  c.detail(n=>{
    block(n,f,x-.18,x+.18,2.777,2.86,.114,.446,iron);
    plane(n,f,l,r,.564,.596,.149,white);
  });
}
function canopy(c){
  // За восточным сходом, сбоку от пути к магазину.
  const f=wallFrame([377.54,287.32],[381.38,285.46],c.at(379.47,286.41)),p=f.point,L=f.length;
  const point=(u,t)=>p(u,.74+1.65*Math.sin(t),1.16-1.86*Math.cos(t));
  for(let i=0;i<10;i++){
    const a=i*Math.PI/20,d=(i+1)*Math.PI/20;
    c.b.quad(point(0,a),point(L,a),point(L,d),point(0,d),i%2?paint('#c75636'):paint('#d35939'));
    for(const u of [0,L*.52,L])beam(c.b,point(u,a),point(u,d),.051,.05,iron);
  }
  for(const u of [0,L*.52,L]){
    beam(c.b,p(u,-.152,-.69),point(u,0),.074,.074,iron);
    beam(c.b,p(u,-.087,1.16),point(u,Math.PI/2),.056,.058,red);
  }
  beam(c.b,p(0,.326,-.69),p(L,.326,-.69),.069,.07,iron);
  barrier(c,xz(p(0,0,-.69)),xz(p(L,0,-.69)));
  c.detail(n=>{
    for(let u=.26;u<L;u+=.518){
      for(const t of [-.32,.63])beam(n,p(u,.21,t),p(u,.66,t),.039,.05,iron);
      beam(n,p(u,.66,-.32),p(u,.66,.63),.051,.045,iron);
    }
  });
}
export function salto(c){
  const {outline,profile}=reviewedHouses.find(h=>h.id==='230586273').wings[0];
  const {base:Y}=fitHouse(outline,profile,{heightAt:c.at});
  const b=c.b,F=outline.map((p,i)=>wallFrame(p,outline[(i+1)%outline.length],Y)),f=F[3],L=f.length;
  for(const [i,e]of F.entries()){
    if(i!==1)strip(c,e,i===2,i===3);
    block(b,e,0,e.length,-.034,.198,.019,.057,base);
    if(i===2)continue;
    c.detail(n=>{
      for(let u=.051;u<e.length;u+=.143){
        if(i===0&&Math.abs(u-.672*e.length)<.69)continue;
        plane(n,e,u,u+.011,.229,2.931,.023,tone(yellow,.63));
      }
    });
  }
  board(c,F[0],1.24,1.67,4);
  for(const [k,r]of [.151,.414,.65,.853].entries())board(c,f,L*r,1.696,k);
  const e=F[2];
  sign(c,e,5.606,2.691,.163,'ДОБРО ПОЖАЛОВАТЬ',2.04,.257,'#2f4266');
  for(const u of [.871,6.45])block(b,e,u-.041,u+.041,-.138,2.87,.029,.155,white);
  const rail=(f,a,d,offset)=>{
    const n=Math.ceil((d-a)/2.62),p=f.point;
    for(let i=0;i<=n;i++){
      const x=a+(d-a)*i/n;
      beam(b,p(x,-.211,offset),p(x,.693,offset),.054,.061,yellow);
    }
    beam(b,p(a,.522,offset),p(d,.522,offset),.053,.045,yellow);
    barrier(c,xz(p(a,0,offset)),xz(p(d,0,offset)),.055);
  };
  rail(f,.05,L-.07,.43);
  rail(e,.11,1.82,.734);rail(e,5.18,7.01,.734);
  canopy(c);
}
