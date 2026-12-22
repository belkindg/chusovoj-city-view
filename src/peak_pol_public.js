// Public use of the earlier buildings is a reconstruction. The area of the
// public square, the two roof lines and the main lane come from the old plan.
import {plane,block} from './architecture.js';
import {beam} from './plant.js';
import {col,label,skin,steps,window,faceAt,wallBase,chimney,hippedRoof} from './ne_pol_houses.js';
import {dist} from './ne_pol_ground.js';
import {lettering} from './old_materials.js';

const chalk=col('#eee9d6'),ochre=col('#dcbc83'),metal=col('#75776e'),stone=col('#b4aa91'),
 shade=col('#5e584c'),red=col('#a73023'),pane=col('#486270'),patina=col('#406356'),
 milk=col('#ded4b7'),amber=col('#e3bc65'),slate=col('#717676'),door=col('#674831');
const kinds={
  soviet:['ПОССОВЕТ','#e5c389','#9d3828','#f6e6b4',7.97],
  club:['КЛУБ','#83a18e','#984337','#f5e6bb',6.21],
  canteen:['СТОЛОВАЯ','#d0ba95','#35665f','#fff0d4',4.61],
  shop:['МАГАЗИН','#e0c493','#994532','#f5efdb',4.6],
  market:['ПРОДУКТЫ','#96af9e','#325d70','#faf0d3',4.38],
  service:['БЫТОВЫЕ УСЛУГИ','#af845f','#306461','#f4ead0',4.22]
};
function leaf(c,f,u,y,width,h,fill,trim){
  const b=c.detail,k=c.fine,a=width*.5;
  block(b,f,u-a-.14,u+a+.14,y-.05,y+h+.23,-.018,.149,trim);
  for(const q of [-1,1]){
    const l=u+(q===-1?-a:0),r=l+a;
    plane(b,f,l+.017,r-.017,y,y+h,.161,fill);
    block(k,f,l+.093,r-.093,y+.18,y+.81,.152,.19,shade);
    plane(b,f,l+.094,r-.094,y+1.03,y+h-.139,.18,pane);
    for(const t of [1.39,1.79])plane(k,f,l+.085,r-.085,y+t,y+t+.033,.196,trim);
    const x=u+q*.12;
    block(k,f,x-.022,x+.022,y+.84,y+1.25,.211,.244,amber);
    for(const t of [.86,1.23])block(k,f,x-.017,x+.017,y+t-.02,y+t+.02,.148,.221,amber);
  }
  plane(b,f,u-.027,u+.027,y,y+h,.19,trim);
}
function flag(c,f,u,y,d,scale){
  const h=scale*3.7,k=c.fine,P=(u,v,r)=>f.point(u,y+v*scale,d+r*scale);
  beam(c.detail,P(u,0,0),P(u,3.8,0),.076,.074,shade);
  const cloth=(j,t)=>P(u+j*.388*scale,3.72-t*1.22-.027*j*j,.11*Math.sin(j*1.71+t*.24));
  for(let j=0;j<6;j++){
    const fill=col(['#b82718','#be2e20','#ad291c','#ba2e22','#bf3324','#a52c1e'][j]);
    c.detail.quad(cloth(j,0),cloth(j+1,0),cloth(j+1,1),cloth(j,1),fill);
  }
  beam(k,P(u,3.77,0),P(u,3.88,0),.111,.111,amber);
}
function star(b,f,u,y,d,r,paint){
  const p=j=>f.point(u+r*Math.sin(.4*Math.PI*j),y+r*Math.cos(.4*Math.PI*j),d);
  for(let j=0;j<5;j++)b.face(p(j),p(j+2),p(j+3),paint);
}
// Timber portico with shaped eaves, dentils, and an open triangular pediment.
function portico(c,f,u,level,name){
  const b=c.detail,k=c.fine,h=4.02,d=2.42,s=4.55;
  for(const a of [-4.04,-2.52,2.52,4.04]){
    const x=u+a,[px,y,pz]=f.point(x,0,d-.35);
    const g=c.at(px,pz)-y;
    block(b,f,x-.32,x+.32,g-.19,.82,d-.63,d-.06,stone);
    block(b,f,x-.217,x+.217,.77,h,d-.55,d-.13,chalk);
    plane(k,f,x-.123,x+.123,1.03,h-.37,d-.119,milk);
    for(const [base,top,w] of [[.79,.865,.326],[.868,.94,.277],[h-.27,h-.16,.254],[h-.16,h-.07,.3],[h-.07,h,.361]])
      block(k,f,x-w,x+w,base,top,d-.361-w,d-.361+w,chalk);
  }
  block(b,f,u-s,u+s,h-.09,h+.54,.05,d,chalk);
  plane(b,f,u-s+.15,u+s-.15,h+.037,h+.411,d+.011,patina);
  label(c,f,u,h+.228,d+.024,name,2.87,.55,'#355849','#fff4cf');
  for(let j=-13;j<=13;j++)if(Math.abs(j)>5)plane(k,f,u+j*.31-.053,u+j*.31+.052,h+.085,h+.335,d+.037,milk);
  const a=h+.54,rise=1.57;
  b.face(f.point(u-s,a,d),f.point(u+s,a,d),f.point(u,a+rise,d),milk);
  for(const sign of [-1,1]){
    const x=u+sign*(s+.15);
    c.b.quad(f.point(u,a+rise+.07,0),f.point(x,a,0),f.point(x,a,d+.174),f.point(u,a+rise+.07,d+.174),slate);
    beam(b,f.point(x,a,d+.127),f.point(u,a+rise+.07,d+.127),.119,.143,chalk);
    beam(b,f.point(u+sign*(s-.75),a+.1,d+.03),f.point(u,a+rise-.17,d+.03),.063,.071,stone);
  }
  for(let j=-6;j<=6;j++){
    if(!j)continue;
    const x=.433*j,y=a+rise-.32-Math.abs(x)*.34;
    beam(k,f.point(u+.4*x,a+.1,d+.031),f.point(u+x,y,d+.03),.049,.055,chalk);
  }
  star(b,f,u,a+.62,d+.13,.47,red);
  for(const sign of [-1,1]){
    const x=u+sign*3.27;
    block(b,f,x-.61,x+.61,1.12,3.25,.018,.116,door);
    plane(b,f,x-.54,x+.54,1.2,3.17,.124,milk);
    label(c,f,x,2.958,.127,sign<0?'КИНО':'АФИША',.96,.242,'#8b3e30','#f4e5c7');
    for(let j=0;j<4;j++){
      const h=1.35+j*.353;
      plane(k,f,x-.41,x+.36,h+.137,h+.179,.14,sign<0?shade:red);
      plane(k,f,x-.41,x+.21,h+.048,h+.079,.141,metal);
    }
  }
}
function balcony(c,f,u,level,name){
  const b=c.detail,k=c.fine,h=3.7;
  for(const sign of [-1,1]){
    const x=u+sign*2.04;
    block(b,f,x-.195,x+.195,level,h,1.67,2.063,chalk);
    for(const y of [.42,.61,h-.24,h-.16])block(k,f,x-.24,x+.24,y,y+.104,1.6,2.12,milk);
    beam(k,f.point(x,h-.77,.11),f.point(x,h-.154,1.62),.115,.143,metal);
  }
  block(b,f,u-2.58,u+2.58,h-.19,h+.09,.025,2.36,chalk);
  for(const sign of [-1,1]){
    const x=u+sign*2.44;
    block(b,f,x-.052,x+.052,h+.06,h+1.09,2.19,2.301,metal);
    beam(k,f.point(x,h+1.07,.04),f.point(x,h+1.07,2.25),.061,.056,metal);
    for(let j=0;j<8;j++)block(k,f,x-.02,x+.02,h+.075,h+1.052,.24+j*.238,.29+j*.238,metal);
  }
  for(let j=-9;j<=9;j++)plane(b,f,u+j*.243-.023,u+j*.243+.023,h+.128,h+1.059,2.26,metal);
  block(b,f,u-2.48,u+2.48,h+1.06,h+1.14,2.21,2.312,metal);
  block(b,f,u-2.48,u+2.48,h+.087,h+.149,2.2,2.31,metal);
  label(c,f,u,h+.604,2.29,name,4.02,.656,'#a13d2e','#f9e8bf');
  label(c,f,u+1.47,2.01,.073,'СОВЕТ',.77,.293,'#a43c2e','#fce5af');
}

export function civicBuilding(c,id,kind,Y,p,bottom,entries){
  const [name,color,bg,ink,t]=kinds[kind],council=kind==='soviet',club=kind==='club';
  const big=club||council,shop=kind==='shop'||kind==='market';
  const trim=chalk,wall=col(color),flat=kind==='service',level=big?.48:.39;
  const D=dist(p[1],p[2]),W=dist(p[0],p[1]),front=faceAt(p,0,Y),u=front.length*.5;
  const title=kind==='canteen'&&W<22?'ХЛЕБ':name;
  for(let i=0;i<4;i++){
    const f=faceAt(p,i,Y),L=f.length,b=c.detail,k=c.fine;
    const main=!i,side=i%2;
    wallBase(c,f,bottom,t,level-.04,club||flat?c.boards:c.plaster,wall,'#746957',2.26);
    for(const [y,d]of [[t-.39,.102],[t-.215,.161],[t-.087,.22]])block(b,f,-d*.5,L+d*.5,y,y+.096,0,d,chalk);
    for(const a of [0,L-.455]){
      block(b,f,a,a+.455,level-.02,t-.164,.001,.141,trim);
      if(council)for(let y=.69;y<t-.3;y+=.423)plane(k,f,a,a+.455,y,y+.028,.146,stone);
    }
    if(council){
      plane(b,f,0,L,3.884,4.059,.127,trim);
      plane(k,f,0,L,3.835,3.884,.118,stone);
      if(main)for(const v of [u-2.17,u+2.17]){
        block(b,f,v-.233,v+.233,level,t-.154,.004,.186,trim);
        for(let j=0;j<15;j++)plane(k,f,v-.233,v+.233,.764+j*.458,.794+j*.458,.198,stone);
      }
    }
    const spans=main?[[.52,L*.5-(club?4.69:council?2.35:1.92)],[L*.5+(club?4.69:council?2.35:1.92),L-.52]]:[[.43,L-.43]];
    for(const [l,r]of spans){
      const count=Math.max(1,Math.round((r-l)/(shop?3.47:club?3.18:3.05)));
      for(let j=0;j<count;j++){
        const x=(j+.5)*(r-l)/count+l;
        const width=Math.min((r-l)/count-.6,club?1.67:council?1.48:shop?2.34:1.88);
        const h=club?2.54:council?1.93:shop?2.01:1.79;
        if(flat&&side&&j%2===1)continue;
        if(club&&side&&j>0&&j<count-1)continue;
        for(let k0=0;k0<(council?2:1);k0++){
          const y=club?1.76:council?1.29+k0*3.41:shop?1.04:1.19;
          window(c,f,x,y,width,h,id*17+11*i+5*k0+j,{
            trim,civic:big||main,kind:shop?'shop':council?'hall':'room',sashes:width>1.62?3:2
          });
          if(club){
            for(let q=1;q<=3;q++)plane(k,f,x-width/2,x+width/2,y+q*.59,y+q*.59+.043,.098,trim);
            plane(b,f,x-width*.62,x+width*.62,y+h+.21,y+h+.34,.098,milk);
          }
        }
      }
    }
    if(club&&side)for(let j=1;j<=4;j++){
      const x=L*j/5;
      block(b,f,x-.085,x+.085,level,t-.35,.012,.114,milk);
    }
  }
  const room=entries[0][1];
  steps(c,front,u,level,club?4.41:council?4.46:3.18,room,{
    landing:big?2.11:1.38,deck:'#908679',edge:'#c3b69d',rails:big?'#545d5c':null
  });
  leaf(c,front,u,level,big?2.16:1.8,big?2.53:2.28,door,trim);
  if(council){
    leaf(c,front,u,3.78,1.89,2.67,door,trim);
    balcony(c,front,u,level,name);
    flag(c,front,u-2.25,t+.04,-.65,.92);
  }else if(club)portico(c,front,u,level,name);
  else{
    const e=3.06,d=1.7;
    block(c.detail,front,u-1.85,u+1.85,e,e+.135,.018,d,slate);
    for(const a of [u-1.55,u+1.55])beam(c.detail,front.point(a,e-.68,.12),front.point(a,e,d-.18),.071,.072,metal);
    const width=Math.min(W*.62,Math.max(3.85,title.length*.52));
    label(c,front,u,e+.54,.069,title,width,.576,bg,ink);
    if(shop)for(let j=-1;j<=1;j+=2){
      const x=u+j*.21*W;
      for(let q=-2;q<=2;q++){
        const a=x+.283*q;
        plane(c.fine,front,a-.102,a+.102,1.36,1.56+.05*((q+2)%3),.123,[red,amber,patina][Math.abs(q)]);
      }
    }
  }
  const cover=col(council?'#6a726f':club?'#75625a':'#82827b');
  const rise=club?2.74:council?2.48:2.1;
  hippedRoof(c,c.polygon,p,Y+t,rise,cover,big?'hip':'gable',wall,null,{edgeFaces:true});
  for(const q of [.19,.81])chimney(c,front,q*W,t,-D*.49,rise+.39,flat?'#774d3e':'#a27254');
  c.collision.insert([p]);
}
