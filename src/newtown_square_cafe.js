// Городская площадь. Кафе по трём сторонам на панорамах 15.08.2025.
// Ширина входов, место мебели и глубина тамбуров оценены по витринам.
import { block, plane } from './architecture.js';
import { beam, shell, disc } from './plant.js';
import { frames, surface, paint, xz } from './newtown_forms.js';
import { newtownPane } from './newtown_faces.js';
import { shopDisplay } from './newtown_square_labels.js';

const metal=paint('#372f2c'),rubber=paint('#252723'),zinc=paint('#a7ada7');
const paving=paint('#837c73'),cream=paint('#d8cdb8'),brown=paint('#71493b');
const wood=paint('#ae7953'),bark=paint('#745442');

function joinery(c,shop,f,u,width,y,head,n,door=false,seed=0) {
  const b=c.b,l=u-width/2,r=l+width,w=width/n;
  block(b,f,l-.066,r+.066,y-.048,head+.063,.01,.105,rubber);
  for(let i=0;i<n;i++){
    const a=l+i*w;
    newtownPane(c.panes,f,a+.044,a+w-.044,y+.031,head-.082,.113,seed*17+i,seed===6?'shop':'hall');
    shop.glass(f,a+.025,a+w-.025,y+.05,head-.05,.139,'#acb6bc');
    block(b,f,a-.038,a+.038,y,head,.09,.165,metal);
  }
  block(b,f,r-.036,r+.036,y,head,.09,.165,metal);
  block(b,f,l,r,head-.095,head,.107,.211,metal);
  block(b,f,l,r,head-.621,head-.56,.125,.184,metal);
  block(b,f,l,r,y,y+(door?.16:.066),.10,.226,metal);
  if(door)for(const side of [-1,1]){
    const x=u+side*.126;
    beam(b,f.point(x,y+.76,.243),f.point(x,y+1.32,.243),.027,.035,zinc);
    for(const h of [.83,1.24])beam(b,f.point(x,y+h,.152),f.point(x,y+h,.243),.025,.029,zinc);
    plane(b,f,x-.25*side,x-.59*side,y+1.04,y+1.109,.158,paint('#d6b25f'));
  }
}

function guard(c,f,u0,v0,y0,u1,v1,y1) {
  const s=Math.max(1,Math.ceil(Math.hypot(u1-u0,v1-v0)/1.55));
  const p=(k,h)=>f.point(u0+k*(u1-u0),y0+k*(y1-y0)+h,v0+k*(v1-v0));
  for(const h of [.27,.64,1.017])beam(c.b,p(0,h),p(1,h),.032,.032,metal);
  for(let i=0;i<=s;i++)beam(c.b,p(i/s,-.05),p(i/s,1.026),.036,.04,metal);
  const dx=u1===u0?.042:0,dv=v1===v0?.042:0;
  c.collision.insert([[[u0-dx,v0-dv],[u0+dx,v0+dv],[u1+dx,v1+dv],[u1-dx,v1-dv]].map(([u,v])=>xz(f.point(u,0,v)))]);
}

function entrance(c,shop,f,u,floor,d,width,header,baseOnly=false) {
  const b=c.b,left=u-width/2,right=u+width/2;
  joinery(c,shop,f,u,1.93,floor,header,2,true);
  if(!baseOnly){
    block(b,f,left,right,floor-1.56,floor,.04,d,paving);
    block(b,f,left-.056,right+.056,header+.08,header+.24,.07,d-.09,brown);
    for(const x of [left+.1,right-.1]){
      block(b,f,x-.121,x+.121,floor,header+.12,d-.44,d-.19,cream);
      for(let h=floor+.09;h<header+.08;h+=.097)plane(b,f,x-.122,x+.122,h,h+.01,d-.18,paint('#977b52'));
    }
  }
  const outer=(x,v)=>c.at(...xz(f.point(x,0,v)))-f.point(0,0)[1];
  const n=Math.max(1,Math.round((floor-outer(u,d+.82)-.094)/.155)),end=d+n*.315;
  const drop=floor-outer(u,end)-.092;
  for(let i=0;i<n;i++){
    const y=floor-drop*i/n;
    block(b,f,left,right,floor-1.61,y,d+i*.315,d+(i+1)*.315,paving);
    block(b,f,left+.041,right-.041,y-.04,y+.003,d+(i+1)*.315-.043,d+(i+1)*.315+.007,zinc);
  }
  c.collision.flight?.(f,left,right,d+.315,.315,floor,drop/n,n);
  for(const x of [left+.07,right-.07]){
    if(!baseOnly)guard(c,f,x,.26,floor,x,d,floor);
    if(n>1)guard(c,f,x,d,floor,x,end,floor-drop);
  }
}

function gardenBox(c,f,u,v,y) {
  const b=c.b,w=.95;
  block(b,f,u-w,u+w,y+.013,y+.51,v-.231,v+.231,bark);
  block(b,f,u-w-.019,u+w+.019,y+.491,y+.557,v-.25,v+.25,wood);
  for(let k=0;k<12;k++){
    const x=u-w+.037+.154*k;
    plane(b,f,x,x+.14,y+.04,y+.491,v+.242,wood);
    const [px,py,pz]=f.point(x+.07,y+.56,v+.065*Math.sin(k*3.7));
    shell(b,px,pz,py-.01,py+.117+.1*Math.sin(k*1.3)**2,.18,0,paint(['#50703e','#3e592d','#647842'][k%3]),7);
    const top=py+.168+.044*Math.cos(5.78*k);
    shell(b,px,pz,top-.086,top,.075,0,paint(['#f3e5ce','#d75650','#e18e73'][k%3]),6);
  }
}

function umbrella(c,f,u,y) {
  const [x,Y,z]=f.point(u,y,2.046),b=c.b;
  shell(b,x,z,Y,Y+2.94,.033,.023,metal,10);
  shell(b,x,z,Y+.754,Y+.805,.508,.509,bark,18);
  disc(b,x,z,Y+.805,.509,wood,18);
  shell(b,x,z,Y+.01,Y+.06,.294,.246,metal,10);
  disc(b,x,z,Y+.06,.246,metal,10);
  // Alternating panels, valance and ribs of each parasol.
  const a=(k,r,h)=>f.point(u+Math.sin(k*Math.PI/6)*r,y+h,2.046+Math.cos(k*Math.PI/6)*r);
  for(let k=0;k<12;k++){
    const fill=paint(k%2?'#c77c91':'#ce8c9d');
    b.face(a(k,1.81,2.317),a(k+1,1.81,2.317),a(0,0,2.911),fill);
    b.quad(a(k,1.81,2.317),a(k+1,1.81,2.317),a(k+1,1.81,2.22),a(k,1.81,2.22),fill);
    beam(b,a(k,1.81,2.303),a(0,0,2.895),.024,.027,metal);
    beam(b,a(k,.84,2.604),a(0,0,2.07),.024,.022,zinc);
  }
  for(const k of [0,3,6,9]){
    const p=(r,s,h)=>f.point(u+r*Math.sin(k*Math.PI/6)+s*Math.cos(k*Math.PI/6),y+h,
      2.046+r*Math.cos(k*Math.PI/6)-s*Math.sin(k*Math.PI/6));
    beam(b,p(.887,-.25,.454),p(.887,.25,.454),.454,.058,bark);
    for(const u of [-.2,.2]){
      beam(b,p(.701,u,.028),p(.715,u,.453),.036,.034,metal);
      beam(b,p(1.06,u,.018),p(1.16,u,.92),.036,.034,metal);
    }
    for(const h of [.77,.9])beam(b,p(1.146,-.225,h),p(1.146,.225,h),.046,.108,wood);
  }
  c.collision.insert([[[u-.63,1.41],[u+.63,1.41],[u+.63,2.69],[u-.63,2.69]].map(([x,v])=>xz(f.point(x,0,v)))]);
}

function terrace(c,f,shop) {
  const b=c.b,d=4.25,l=19.46,r=43.62,y=1.35;
  block(b,f,l,r,.193,y-.037,.016,d,paint('#625e55'));
  for(let i=0;i<23;i++){
    const z=.096+i*.181;
    block(b,f,l,r,y-.052,y,z,z+.175,paint(i%3?'#8c735e':'#937a65'));
  }
  // Door and table positions are measured on the outside of the same wall.
  // The old centre points put the first two parasols inside the building.
  for(const u of [20.9,41.86])entrance(c,shop,f,u,y,d,2.58,3.532,true);
  for(const u of [28.85,34.14])umbrella(c,f,u,y);
  for(const side of [l,r])guard(c,f,side,.145,y,side,d,y);
  guard(c,f,22.31,d-.13,y,40.47,d-.13,y);
  for(const u of [23.72,26.54,29.36,32.18,35,37.82])gardenBox(c,f,u,d-.44,y);
  for(const u of [26.43,36.67]){
    block(b,f,u-.38,u+.38,2.12,3.081,.085,.232,metal);
    shop.print(f,u<30?'food1':'food0',u-.328,u+.328,2.16,3.036,.244);
  }
}

export function cafe(c,building,base) {
  const [north,front,south,back]=frames(building.outline,base),b=c.b,shop=shopDisplay(c);
  for(const [i,f] of [north,front,south,back].entries()){
    const w=f.length,lo=i===0||i===3?-.887:-.12;
    const split=i===0?w:i===1?38.74:i===2?3.86:29.32;
    // Cladding follows the rise of the site. The window sills remain level.
    plane(b,f,0,w,lo,4.91,.022,paint('#534039'));
    const p=f.point;
    const skirting=i===1?1.19:i===2?1.22:i===0?.369:.65;
    const field=(a,r,y,t,col)=>surface(c.plaster,f,a,r,y,t,.045,col);
    if(i===1||i===2){
      field(0,split,skirting,3.805,i===2?cream:brown);
      field(split,w,skirting,3.805,i===2?brown:cream);
    }else{
      field(0,split,skirting,3.805,brown);
      if(i===3)field(split,w,skirting,3.805,cream);
    }
    field(0,w,3.805,4.914,i===0||i===1?brown:cream);
    surface(c.stone,f,0,w,lo,skirting,.046,'#6f6861');
    const m=Math.ceil(w/.795);
    for(let j=1;j<m;j++)plane(b,f,w*j/m-.007,w*j/m+.007,lo,4.90,.052,paint('#594839'));
    for(let h=skirting;h<4.795;h+=.674)plane(b,f,0,w,h-.011,h+.006,.054,paint('#6c5444'));
    block(b,f,-.032,w+.04,4.895,4.998,-.035,.194,paint('#483b39'));
    for(let x=1.57;x<w-1;x+=6.49){
      beam(b,p(x,4.77,.088),p(x,4.82,.368),.036,.036,metal);
      block(b,f,x-.122,x+.122,4.756,4.865,.235,.421,metal);
      plane(b,f,x-.107,x+.107,4.76,4.793,.429,zinc);
    }
  }
  joinery(c,shop,north,4.48,6.62,.51,3.41,4,false,5);
  joinery(c,shop,north,13.60,6.74,.51,3.41,4);
  shop.print(north,'dodo',1.84,8.65,3.91,4.661,.14);
  shop.print(north,'territory',10.09,16.54,3.91,4.65,.14);
  for(const [i,u]of [3.47,7.42,11.37,15.32].entries())joinery(c,shop,front,u,3.22,1.03,3.46,3,false,i+5);
  for(const u of [24.216,30.96,39.02,47.06])joinery(c,shop,front,u,2.99,1.57,3.56,3,false,6);
  shop.print(front,'territory',3.08,10.21,3.87,4.673,.158);
  shop.print(front,'pizza',14.115,19.83,3.925,4.54,.16);
  shop.print(front,'dodo',21.472,29.08,3.91,4.679,.16);
  shop.print(front,'pizza',30.32,35.32,3.925,4.54,.16);
  shop.print(front,'dodo',37.676,46.67,3.88,4.683,.16);
  terrace(c,front,shop);
  joinery(c,shop,south,10.85,3.57,1.27,3.328,2,false,6);
  shop.print(south,'gift',9.18,12.52,2.81,3.206,.206);
  entrance(c,shop,south,5.65,1.39,1.49,3.14,3.572);
  block(b,south,13.43,14.68,.715,3.095,.013,.149,brown);
  block(b,south,13.54,14.59,.76,2.989,.15,.176,paint('#513932'));
  shop.print(south,'food0',2.05,2.98,2.2,3.14,.114);
  shop.print(south,'food1',1.05,1.98,2.2,3.14,.114);
  shop.print(south,'dodo',7.82,15.92,4.014,4.764,.163);
  shop.print(south,'way',6.01,7.55,4.092,4.575,.166);
  shop.print(south,'coffee',.56,5.25,3.761,4.398,.142);
  for(const u of [5.43,14.39,18.12,29.29,39.52,45.23,50.94,55.71])
    joinery(c,shop,back,u,u<36?2.25:3.66,.852,3.53,u<36?2:3,false,6);
  entrance(c,shop,back,10.36,.954,1.15,3.14,3.501);
  entrance(c,shop,back,24.60,.864,1.15,3.14,3.501);
  shop.print(back,'dodo',25.89,32.71,3.878,4.596,.163);
  shop.print(back,'coffee',16.41,20.89,3.92,4.594,.155);
  shop.finishShop();
}
