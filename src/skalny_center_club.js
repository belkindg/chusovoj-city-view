// Дом культуры на Ленина, 8. Краевой паспорт 24610, снимки 0–2.
// Старое пологое крыло и поднятая кровля зала имеют разную высоту карниза.
import { block, plane } from './architecture.js';
import { beam, shell, disc } from './plant.js';
import { entry, metal, paint, shadow, solid, tone, trim } from './newtown_forms.js';
import { club, hallDoor } from './skalny_center_plan.js';
import { bench, border, context, padShape, pane, sign } from './skalny_center_finish.js';

const clay=paint('#a05943'),pale=paint('#e2d4bd'),lime=paint('#f1ecda'),dark=paint('#573f38');
const roofOld=paint('#765955'),roofNew=paint('#a25950');

function clubRoof(c,rect,top,rise,old) {
  const [l,r,b,f]=rect,m=(b+f)/2,low=top-.025,high=top+rise,
    L=l-(old?.26:.13),R=r+(old?.04:.24),finish=old?roofOld:roofNew;
  const p=c.xyz;
  for(const [u,v] of [[l,L],[r,R]]){
    c.b.face(p(u,b,top-.06),p(u,f,top-.06),p(u,m,high),pale);
    for(const edge of [b-.27,f+.27])
      beam(c.b,p(v,edge,low),p(v,m,high),.145,.166,tone(finish,.85));
  }
  for(const [v,side] of [[f+.27,1],[b-.27,-1]]) {
    const pt=(u,t,h=0)=>p(u,v+(m-v)*t,low+(high-low)*t+h);
    c.b.quad(pt(L,0),pt(R,0),pt(R,1),pt(L,1),finish);
    beam(c.b,pt(L,0),pt(R,0),.122,.108,dark);
    // Светлые замены листов на южном скате хорошо видны с Ленина.
    c.detail(n=>{
      if(old&&side>0){
        for(const [u,w,t,end]of [[4.8,.82,.84,1],[5.62,.78,.81,1],[8.7,.72,.39,.85],
          [9.42,.72,.51,.98],[10.14,.72,.26,.51],[12.72,.72,.83,1],[14.28,.7,.07,.48],
          [15,.69,.43,.55],[15.74,.7,.33,.67],[16.48,.7,.35,.62],[17.2,.7,.71,.84],
          [19.32,.72,.9,1],[21.92,.7,.84,1],[22.68,.75,.83,1]]) {
          const col=t>.6?'#978f89':t>.4?'#a49c92':'#aaa49e';
          n.quad(pt(u,t,.023),pt(u+w,t,.023),pt(u+w,end,.023),pt(u,end,.023),paint(col));
        }
      }
      for(let u=L+.32;u<R;u+=old?.233:.29){
        n.quad(pt(u,0,.031),pt(u+.022,0,.031),pt(u+.022,1,.031),pt(u,1,.031),tone(finish,.72));
      }
      if(old)for(let t=.17;t<1;t+=.164)n.quad(pt(L,t,.036),pt(R,t,.036),pt(R,t+.004,.036),
        pt(L,t+.004,.036),tone(finish,.73));
    });
  }
  beam(c.b,p(L,m,high),p(R,m,high),.18,.13,tone(finish,1.02));
  if(old)for(const u of [19.05,19.52]){
    const [x,z]=c.p(u,m+.57);
    shell(c.b,x,z,c.Y+high-.44,c.Y+high+.82,.116,.112,paint('#a2988d'),9);
    shell(c.b,x,z,c.Y+high+.77,c.Y+high+.85,.134,.134,metal,9);
    disc(c.b,x,z,c.Y+high+.85,.115,shadow,9);
  }
}
function ornament(c,f,h) {
  const w=f.length;
  for(const [a,b,d,col] of [[.5,.585,.026,clay],[h-.43,h-.345,.026,clay],
    [h-.335,h-.202,.062,pale],[h-.202,h-.112,.069,clay],[h-.12,h-.048,.085,pale]])
    plane(c.b,f,0,w,a,b,d,col);
  c.detail(n=>{
    for(let x=.052;x<w-.11;x+=.32) {
      plane(n,f,x,x+.126,h-.342,h-.204,.078,dark);
      plane(n,f,x+.022,x+.109,h-.34,h-.275,.092,clay);
      if(x<w-.24)plane(n,f,x+.17,x+.24,.5,.588,.043,pale);
    }
    block(n,f,-.061,w+.061,h-.09,h-.015,.02,.164,dark);
  });
}
function announcement(c,f) {
  const u=28.85-hallDoor,door=paint('#813a31'),cream=paint('#f6f1df');
  block(c.b,f,u-1.035,u+1.035,.031,2.495,-.055,.056,dark);
  for(const b of [u-.983,u+.015]) {
    block(c.b,f,b,b+.962,.053,2.449,.047,.098,door);
    c.detail(n=>{
      block(n,f,b+.04,b+.94,.13,.17,.117,.132,tone(door,.73));
      for(const h of [.2,1.25,2.28])plane(n,f,b+.07,b+.894,h,h+.026,.126,tone(door,.78));
    });
  }
  block(c.b,f,u+.071,u+.109,.94,1.224,.123,.19,metal);
  block(c.b,f,u-.38,u+.38,2.033,2.42,.122,.169,cream);
  sign(c,f,u,2.322,.186,'ДОМ КУЛЬТУРЫ',.718,.143,'#f8f5e7','#a32e29');
  sign(c,f,u,2.157,.186,'СКАЛЬНЫЙ',.655,.122,'#f8f5e7','#26599b');
  block(c.b,f,-.14,f.length+.14,2.72,2.84,-2.136,.42,paint('#51423a'));
  block(c.b,f,.067,.159,2.21,2.42,.038,.13,trim);
  for(const x of [.69,2.99]) {
    block(c.b,f,x-.36,x+.36,1.025,2.436,.023,.05,cream);
    for(const [i,col] of ['#047d99','#e4b034','#b84538'].entries()) {
      const p=f.point,q=.074+i*.004;
      const h=2.373-i*.111;
      c.b.face(p(x-.325,h,q),p(x+.061-i*.113,h,q),p(x-.325,h-.264+i*.068,q),paint(col));
      c.b.face(p(x+.33,1.06,q),p(x-.067+i*.113,1.06,q),p(x+.33,1.346-i*.073,q),paint(col));
    }
    c.detail(n=>{
      for(let j=0;j<9;j++) {
        const a=1.286+j*.101;
        plane(n,f,x-.22,x+.201-(j%3)*.036,a,a+.022,.09,paint('#757f86'));
        if(x>1&&j>1&&j<6) {
          plane(n,f,x-.243,x-.018,a,a+.097,.094,paint(j<4?'#7a745e':'#6092a3'));
          plane(n,f,x+.023,x+.243,a,a+.097,.094,paint(j<4?'#344e5c':'#7b5254'));
        }
      }
    });
  }
  block(c.b,f,1.318,2.227,1.42,2.167,.047,.072,paint('#766d60'));
  plane(c.b,f,1.337,2.206,1.437,2.14,.083,cream);
  sign(c,f,1.773,2.108,.097,'АФИША',.918,.144,'#952c29','#fff9ee');
  for(const l of [1.385,1.763])for(let j=0;j<4;j++)
    plane(c.b,f,l,l+.249-j%2*.036,1.842+j*.041,1.858+j*.041,.098,paint('#93918a'));
  for(const x of [.56,5.928]) {
    const col=paint('#437d86');
    block(c.b,f,x-.19,x+.19,.065,.411,.052,.355,col);
    block(c.b,f,x-.214,x+.214,.391,.427,.044,.393,tone(col,.78));
    plane(c.b,f,x-.087,x+.074,.193,.292,.361,paint('#adb29d'));
    block(c.b,f,x-.173,x+.173,.423,.434,.08,.353,shadow);
  }
  // Невысокий порог вровень с бетонным подходом, как на снимке двери.
  block(c.b,f,u-1.3,u+1.26,-.18,.088,-.058,1.014,paint('#b5afa3'));
}

function clubSquare(c) {
  const {g,pad}=c;
  pad(1.2,36.2,24.63,41.04,'#988f80',.047,2.2);
  // Плиты лежат по уклону, швы оставляем открытыми. Перед крыльцом площадка сплошная.
  const fill=paint('#b2ada1');
  for(let i=0;i<12;i++)for(let j=0;j<6;j++){
    const l=1.235+i*2.908,b=24.67+j*2.724;
    const col=tone(fill,[.94,.91,.97,1.02,.965][(i*7+j*11)%5]);
    c.stone.quad(g(l,b,.063),g(l+2.876,b,.063),g(l+2.876,b+2.685,.063),g(l,b+2.685,.063),col,
      [[0,0],[1.45,0],[1.45,1.3],[0,1.3]]);
  }
  padShape(c,[[21.3,40.99],[26.7,40.99],[28.62,51.15],[23.94,51.15]],'#a79f92',.055,1.5);
  padShape(c,[[-2.17,5.81],[.68,5.81],[.68,24.91],[1.32,24.91],[1.32,41],[-2.17,41]],
    '#938a7a',.041,2);
  pad(36.17,39.38,11.66,41.02,'#958d7f',.044,2.1);
  for(const ends of [[[1.14,41],[21.1,41]],[[27.03,41],[36.14,41]]])
    border(c,ends,.164,.151,'#b5ada1',.083);
  bench(c,5.6,40.46,2.22,true);
  bench(c,32.55,40.46,2.22,true);
  c.detail(n=>{
    for(const [x,z,h] of [[15.4,36.2,.5],[21.56,34.17,.68],[11.2,31.07,.39],[29.19,39.71,.61],[30.25,26.77,.33]]){
      const points=[[x-h,z-.16],[x,z-.32],[x+h,z+.22],[x+h*2,z+.19],[x+h*2.4,z+.49]];
      for(let j=1;j<points.length;++j)beam(n,g(...points[j-1],.077),g(...points[j],.077),.023,.009,paint('#766e5d'));
    }
  });
}

export function culture(ctx) {
  const c=context(ctx,club,ctx.at(...club.p(16,16)));
  const low=[.4,23.9,4.6,24.76], high=[23.9,36.3,4.1,24.6];
  const wing=solid(c,c.rect(...low),c.Y,3.84,pale,'brick',.49,'#d2cdbe');
  const hall=solid(c,c.rect(...high),c.Y,6.08,'#ddd3bf','brick',.48,'#d0cabd');
  const vestibule=solid(c,c.rect(22.69,28.85,24.35,26.65),c.Y,2.75,lime,'brick',.44,'#e2c784');
  clubRoof(c,low,3.84,3.77,true);
  clubRoof(c,high,6.08,4.16,false);
  for(const i of [0,2,3])ornament(c,wing[i],3.84);
  for(const i of [0,1,2])ornament(c,hall[i],6.08);
  const w=wing[2],a=hall[2];
  for(const [i,u] of [4.08,9.71,15.69,20.39].entries()){
    const x=23.9-u,s=i===3?1.94:2.23;
    pane(c,w,x,.98,s,1.985,3,18+i,i===3?'hall':'room',lime);
    block(c.b,w,x-s/2-.21,x+s/2+.21,3.043,3.162,.015,.171,lime);
    if(i<3) { // Светлые шторы закрыты на трёх пролётах слева от входа.
      for(const j of [-1,0,1])plane(c.b,w,x+j*s/3-s*.137,x+j*s/3+s*.137,1.09,2.285,.084,
        paint(['#e0d6bc','#d5c7a7','#dfd5bb'][i]));
    }
  }
  plane(c.b,a,.066,12.27,3.184,3.35,.045,clay);
  plane(c.b,a,2.39,7.25,4.033,4.142,.041,dark);
  plane(c.b,a,2.77,6.37,2.309,2.39,.047,dark);
  const p=a.point;
  for(const radius of [.415,.595])for(let j=0;j<4;j++){
    const loc=j=>p(4.815+Math.sin(j*Math.PI/2)*radius,4.833+Math.cos(j*Math.PI/2)*radius,.08);
    beam(c.b,loc(j),loc(j+1),.072,.058,dark);
  }
  c.detail(n=>{
    for(let j=.172;j<a.length-.073;j+=.352)plane(n,a,j,j+.097,3.203,3.325,.067,pale);
  });
  for(const [i,x] of [2.43,5.72,10.5,14.05,18.43,21.28].entries())pane(c,wing[0],x,1.16,1.55,1.673,2,77+i);
  for(const [i,x] of [3.19,7.77,12.15,16.61].entries())pane(c,wing[3],x,1.16,1.695,1.691,2,37+i);
  for(const x of [4.39,8.3,12.21,16.12])pane(c,hall[1],x,3.52,1.2,1.35,2,83+Math.floor(x));
  entry(c,hall[1],2.01,.19,1.54,2.28,'#674539');
  entry(c,hall[0],6.77,.23,1.87,2.41,'#654737');
  announcement(c,vestibule[2]);
  clubSquare(c);
}
