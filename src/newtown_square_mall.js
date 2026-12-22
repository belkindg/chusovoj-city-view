// Северный фасад торгового центра, Мира, 17. Сетка витража, вывески,
// тёмный цоколь и рекламная башня взяты с фотографии МПР. Цветовые
// полосы западной стены видны с Мира. Служебные стены восстановлены
// по контуру и шагу панелей. Количество створок внутри тамбура условно.
import { plane, block } from './architecture.js';
import { beam } from './plant.js';
import { paint, frames } from './newtown_forms.js';
import { newtownPane } from './newtown_faces.js';
import { shopDisplay } from './newtown_square_labels.js';

const iron=paint('#434846'),trim=paint('#d2d6d3'),pale=paint('#b8c7cd'),seal=paint('#263942');
const stone=paint('#848481'),gold=paint('#bf9a67');
const panels=['#2779a8','#297fae','#2d75a2','#317faa','#3179a6'].map(paint);

function wallGrid(c,f,a,r,lo,hi,step,h,back,panel,d){
  plane(c.b,f,a,r,lo,hi,d,paint(back));
  const cols=Math.ceil((r-a)/step),rows=Math.ceil((hi-lo)/h);
  const dw=(r-a)/cols,dh=(hi-lo)/rows;
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    const fill=panel[(i*3+j*7)%panel.length];
    plane(c.b,f,a+dw*i+.01,a+dw*(i+1)-.01,lo+dh*j+.01,lo+dh*(j+1)-.01,d+.009,paint(fill));
  }
}
function storefront(c,shop,f,a,r,y,t,label,count,entry=-1) {
  const b=c.b,w=(r-a)/count;
  block(b,f,a,r,y-.03,t+.08,.023,.113,seal);
  for(let i=0;i<count;i++){
    const x=a+w*i,q=x+w,sill=i===entry?y+.035:y+.17;
    newtownPane(c.panes,f,x+.041,q-.041,sill,t-.078,.138,i*67+Math.floor(a*7),'shop');
    shop.glass(f,x+.04,q-.04,sill,t-.06,.157,'#c8d3de');
    block(b,f,x-.028,x+.03,y,t,.14,.20,trim);
    if(i===entry){
      block(b,f,x,q,y,y+.22,.141,.19,iron);
      block(b,f,x,q,t-.54,t-.49,.13,.19,trim);
      const u=x+.17;
      c.detail(n=>{
        for(const k of [.93,1.33])beam(n,f.point(u,y+k,.224),f.point(u,y+k,.306),.036,.036,trim);
        beam(n,f.point(u,y+.85,.313),f.point(u,y+1.41,.313),.032,.035,trim);
        plane(n,f,x+w*.25,x+w*.8,y+1.12,y+1.16,.189,gold);
      });
    }
  }
  block(b,f,r-.03,r+.03,y,t,.14,.20,trim);
  block(b,f,a-.05,r+.05,t,t+.81,.01,.235,iron);
  shop.print(f,label,a,r,t+.028,t+.782,.25);
}

function mallGlass(c,shop,f,end,cols,bright) {
  const b=c.b,w=end/cols,mark=bright?'#bcd4ec':'#8ca5be';
  const rows=[3.05,5.02,7.64,9.52,12.02,14.05,16.22,17.21];
  plane(b,f,0,end,3.02,17.32,.052,seal);
  for(let row=0;row<7;row++){
    const y=rows[row],t=rows[row+1];
    const window=row===1||row===3||row===5;
    for(let i=0;i<cols;i++){
      const l=i*w,r=l+w;
      if(window) {
        const salt=row*357+i*31;
        newtownPane(c.panes,f,l+.018,r-.018,y,t,.075,salt,'hall');
        shop.glass(f,l+.021,r-.021,y+.012,t-.012,.102,mark);
        if((i+row)%3===0){
          block(b,f,l+.03,r-.03,y+.017,y+.086,.085,.15,trim);
          for(const u of [l+.054,r-.054])block(b,f,u-.03,u+.03,y,y+1.01,.085,.153,trim);
          block(b,f,l+.03,r-.03,y+.985,y+1.045,.085,.15,trim);
        }
      }else {
        plane(b,f,l,r,y,t,.071,bright?panels[(i+row*3)%5]:paint(['#234a66','#264d6b','#294f6a'][(i+row)%3]));
        if(row===2 || row===4 || row===6)shop.glass(f,l+.023,r-.023,y+.029,t-.03,.082,bright?'#75b9e3':'#367b98');
      }
    }
  }
  for(let i=0;i<=cols;i++){
    const x=w*i;
    block(b,f,x-.028,x+.028,3.03,17.29,.075,.14,pale);
  }
  for(const y of [...rows,3.91,8.34,10.59,13.02,15.17])
    block(b,f,0,end,y-.018,y+.021,.115,.166,pale);
}

function letters(c,shop,f,name,l,r,y,h,d) {
  const b=c.b;
  for(let x=l+.35;x<r;x+=1.3){
    beam(b,f.point(x,y-.31,d-.09),f.point(x,y+h*.75,d-.09),.055,.055,iron);
    beam(b,f.point(x,y-.22,d-1.07),f.point(x,y+h*.67,d-.09),.046,.05,iron);
  }
  beam(b,f.point(l,y+.07,d-.123),f.point(r,y+.07,d-.123),.061,.061,iron);
  shop.print(f,name,l,r,y,y+h,d);
}
function billboard(c,shop,f) {
  const w=f.length,b=c.b;
  // Extend only the central box beyond the parapet. The vertical strip of
  // narrow windows stays behind the right-hand ends of three of the banners.
  block(b,f,0,w,17.12,20.09,-2.13,.026,paint('#906f5e'));
  block(b,f,-.08,w+.09,20.04,20.18,-2.25,.24,pale);
  wallGrid(c,f,0,w,3.27,20.08,.73,.67,'#593e34',['#936e57','#977560','#8f6d5d'],.059);
  for(let i=0;i<3;i++){
    const x=i*1.2+.15;
    plane(b,f,x,x+1.15,3.32,15.92,.102,paint('#246d97'));
  }
  for(const y of [3.27,7.73,11.08,14.83,15.91,18.01]){
    block(b,f,.05,w-.05,y,y+.067,.045,.132,pale);
  }
  for(const [name,y,t]of [['dns',4.58,7.29],['jeans',8.26,10.91],['rbt',11.64,14.39],['mpr',15.66,17.94]]){
    block(b,f,.065,w-.065,y-.064,t+.074,.106,.204,iron);
    shop.print(f,name,.12,w-.12,y,t,.219);
    c.detail(n=>{
      for(let i=0;i<5;i++){
        const x=1.05+i*(w-2.1)/4;
        beam(n,f.point(x,t+.033,.175),f.point(x,t+.115,.61),.046,.04,iron);
        beam(n,f.point(x-.154,t+.095,.60),f.point(x+.154,t+.095,.60),.092,.075,pale);
      }
    });
  }
  shop.print(f,'fifth',7.48,11.56,3.78,4.44,.143);
  letters(c,shop,f,'saturn',3.35,12.85,20.34,1.64,.066);
  // The main doors are approached from the existing parking lot. Both
  // flights start at their actual ground level, with a single shared landing.
  const lo=.357;
  storefront(c,shop,f,.24,4.15,lo,2.46,'print',4,1);
  storefront(c,shop,f,4.27,10.14,lo,2.46,'gold',6,3);
  storefront(c,shop,f,10.27,w-.24,lo,2.46,'megafon',6,2);
  block(b,f,.01,w-.01,-.32,lo,.05,1.76,stone);
  for(let i=0;i<2;i++)block(b,f,.06,w-.06,-.31,lo-.146*i,1.76+.329*i,2.089+.329*i,paint(i?'#95928c':'#a59e93'));
  c.collision.flight?.(f,.06,w-.06,2.089,.329,lo,.146,2);
  for(const u of [.21,4.21,10.206,w-.2]){
    beam(b,f.point(u,lo+.935,.44),f.point(u,lo+.935,1.71),.052,.049,pale);
    beam(b,f.point(u,lo+.935,1.71),f.point(u,lo+.62,2.396),.052,.048,pale);
    for(const [d,y]of [[.5,lo],[1.69,lo],[2.30,lo-.22]])beam(b,f.point(u,y-.125,d),f.point(u,y+.94,d),.045,.046,pale);
  }
  block(b,f,-.112,w+.125,3.252,3.416,-.02,1.96,trim);
  for(const u of [1.6,4.86,7.8,11.54,14.73]){
    block(b,f,u-.32,u+.32,3.21,3.26,.94,1.175,paint('#efe7ce'));
    beam(b,f.point(u,3.405,1.79),f.point(u,4.32,.094),.043,.048,iron);
  }
}
function flank(c,f,i){
  const b=c.b,len=f.length;
  wallGrid(c,f,0,len,.28,17.13,2.84,1.52,'#8e8173',['#dbb991','#dfbf99','#e0c6a5'],.022);
  block(b,f,0,len,-.46,.73,.01,.062,paint('#736c60'));
  for(let row=0;row<3;row++){
    const y=3.86+row*4.64;
    for(const a of i===2?[7,29,44]:[14,30,44]){
      plane(b,f,a,a+12,y,y+1.34,.056,seal);
      for(let k=0;k<8;k++){
        const u=a+1.5*k;
        newtownPane(c.panes,f,u+.033,u+1.47,y+.02,y+1.31,.067,k+i+row*9,'hall');
        plane(b,f,u,u+.053,y,y+1.34,.078,pale);
      }
    }
  }
  if(i===2)for(const x of [11,36,48]){
    block(b,f,x,x+4.05,.265,3.58,0,.13,iron);
    for(let k=0;k<18;k++)plane(b,f,x+.115,x+3.93,.28+.174*k,.44+.174*k,.149,stone);
  }
}
export function mall(c,building,base){
  const F=frames(building.outline,base), b=c.b, shop=shopDisplay(c);
  const left=F[0],right=F[4];
  for(const i of [1,2,3])flank(c,F[i],i);
  wallGrid(c,F[6],0,F[6].length,-.1,17.23,.9,.77,'#755a4a',['#987a62','#8f725d'],.04);
  wallGrid(c,left,0,left.length,-.08,3.06,1.3,.65,'#4f514e',['#555b5c','#51585a'],.022);
  for(let i=0;i<6;i++){
    const u=i*3.47+2.1;
    block(b,left,u-.6,u+.60,.86,2.33,.018,.117,trim);
    newtownPane(c.panes,left,u-.53,u+.53,.94,2.26,.133,i*83,'shop');
  }
  storefront(c,shop,left,20.72,25.41,.33,2.42,'pharmacy',4,1);
  wallGrid(c,right,0,right.length,-.46,3.06,1.25,.62,'#424748',['#575e5b','#505357'],.022);
  for(let i=0;i<5;i++){
    const u=2.35+i*3.3;
    block(b,right,u-.77,u+.77,.52,2.12,.01,.101,pale);
    newtownPane(c.panes,right,u-.68,u+.68,.6,2.03,.134,i*193,'hall');
  }
  mallGlass(c,shop,left,left.length,20,false);
  mallGlass(c,shop,right,right.length,15,true);
  mallGlass(c,shop,F[3],11.65,9,true);
  for(const [key,y]of [['mts',3.16],['tele',7.78]]){
    const u=right.length;
    block(b,right,u-7.76,u-.095,y,y+1.71,.105,.19,iron);
    shop.print(right,key,u-7.7,u-.17,y+.035,y+1.66,.213);
  }
  letters(c,shop,right,'dnsRoof',9.22,15.93,17.45,1.52,.016);
  letters(c,shop,left,'grocery',5.02,11.76,17.43,1.35,.025);
  shop.print(right,'address',1.53,3.11,2.43,2.88,.139);
  billboard(c,shop,F[5]);
  shop.finishShop();
}
