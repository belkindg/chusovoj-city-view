// Гагарина, 1–8, 10, 11 и Лесная, 27. По зимнему облёту видны
// красные двухэтажки и открытые торцы 6 и 7. Фото с улицы дают узлы
// входов, цвет верха и цоколя, в том числе разное остекление балконов.
// Состав секций и окон на не видных с дороги стенах восстановлен по ритму.
import { access } from './skalny_homes_blocks.js';
import { hippedRoof, renderSign } from './architecture.js';
import { faceTile, newtownPane, callBox, notices } from './newtown_faces.js';
import { block,plane,beam,frames,paint,tone,metal,trim,stone,white,zinc,shadow,dark,
  sample,mix,xz,wallFrame,sides,surface,baseAt,steps,window,leaf,seat,strip,asphalt } from './skalny_homes_forms.js';

const sideGlass=['#64818b','#95a2a2','#748480','#445c61'].map(paint);
const apron=['#ac8856','#7c654c','#928674','#dacfb2','#d8dad2','#b9aca0','#857461','#849895','#815b4a'];
const services=paint('#586266'), gate=paint('#6a5951'), brown=paint('#846552'),whitewash=paint('#e2dece');
const framePaint=['#ece7df','#dbd3bd','#907155','#e6e3dc','#b6b5a2','#dddccd'];
const deck=paint('#938d80'), darkConcrete=paint('#787774'), wallBrick=paint('#996143');

function plaque(c,f,x,y,d,label,w,h,bg='#2f5163',ink='#fff9d9'){
  block(c.b,f,x-w*.5-.025,x+w*.5+.025,y-h*.5-.025,y+h*.5+.025,d-.046,d,services);
  if(typeof document!=='undefined')renderSign(c.group,f,x,y,d+.018,label,w,h,bg,ink,'street');
}
function balcony(c,f,u,level,width,step,k,glazed,openwork,fullHeight,paired){
  const l=u-width/2,r=u+width/2,d=paired?1.056:.938,p=f.point;
  const casing=paint(sample(framePaint,k)),fill=paint(sample(apron,k>>2));
  const top=level+step-.193;
  const base=level+(fullHeight?.684:.962);
  block(c.b,f,l,r,level-.167,level,-.046,d+.043,deck);
  const verticalFace=glazed||!openwork;
  if(verticalFace){
    plane(c.b,f,l,r,level+.039,base,d,fill);
    for(const x of [l,r])c.b.quad(p(x,level,.053),p(x,base,.053),p(x,base,d),p(x,level+.039,d),tone(fill,.888));
  }
  if(glazed){
    plane(c.b,f,l-.018,r+.018,base-.038,top,d+.021,casing);
    newtownPane(c.panes,f,l+.028,r-.028,base+.022,top-.046,d+.046,k,'loggia');
    for(const x of [l,r]){
      c.b.quad(p(x,base,.073),p(x,top,.073),p(x,top,d+.023),p(x,base,d+.023),sideGlass[k%4]);
    }
    block(c.b,f,l-.04,r+.04,top,top+.081,.055,d+.116,casing);
  }
  c.details.add(p(u,level,d),near=>{
    const border=glazed?casing:metal;
    const height=glazed?top:level+1.011;
    for(const x of [l+.027,r-.027]){
      beam(near,p(x,level,d+.034),p(x,height,d+.034),.047,.047,border);
      beam(near,p(x,base,.064),p(x,base,d+.042),.044,.053,border);
      if(glazed)beam(near,p(x,base,.465),p(x,top,.465),.044,.051,border);
      if(!verticalFace)for(let q=.145;q<d;q+=.137) {
        near.quad(p(x,level+.044,q),p(x,level+.044,q+.025),p(x,base,q+.025),p(x,base,q),metal);
      }
    }
    plane(near,f,l,r,base-.042,base+.035,d+.069,border);
    if(glazed){
      for(let j=1;j<4;j++){
        const x=l+j*width/4;
        plane(near,f,x-.022,x+.022,base,top,d+.081,casing);
      }
      if(k%3===1)plane(near,f,l,r,top-.394,top-.363,d+.086,casing);
    }
    if(!verticalFace) {
      for(let j=1;j<16;j++){
        const x=l+j*width/16;
        plane(near,f,x-.014,x+.014,level,base,d+.038,metal);
      }
      plane(near,f,l,r,level+.073,level+.129,d+.037,metal);
    }else{
      plane(near,f,l,r,level+.018,level+.061,d+.016,border);
      for(let j=1;j<6;j++) {
        const x=l+j*width/6;
        plane(near,f,x-.009,x+.009,level+.054,base,d+.014,tone(fill,.761));
      }
    }
  });
}
function bayWindow(c,f,u,level,h,k,bal,pitch,paired=false) {
  const casing=paint(sample(framePaint,k+17));
  if(!bal){
    window(c,f,u,level+.757,k%4===1?1.858:1.372,h,k,casing);
    return;
  }
  const w=paired?2.486:2.193;
  window(c,f,u-.357,level+.751,1.274,h,k,casing);
  plane(c.b,f,u+.297,u+.963,level,level+h+.813,.041,casing);
  newtownPane(c.panes,f,u+.347,u+.917,level+.187,level+h+.736,.069,k,'entry');
  const enclosed=bal===2||(bal!==3&&k%7<4);
  balcony(c,f,u,level,w,pitch,k,enclosed,bal===3||k%3===1,k%7===2,paired);
}
// На газетном кадре двора видны изогнутые козырьки, белая
// наружная разводка над дверью и тарелки на простенках.
function brickHood(c,f,u,cap,d,toneColor) {
  const p=f.point;
  const q=(a,r,b=0)=>p(u+1.298*a,cap+.279*(1-a*a)+b,r);
  for(let i=0;i<8;i++){
    const a=i/4-1,b=a+.25;
    c.b.quad(q(a,.061),q(a,d),q(b,d),q(b,.061),tone(toneColor,i%2?.93:1.07));
    c.b.quad(q(a,d),q(a,d,-.067),q(b,d,-.067),q(b,d),metal);
    c.b.quad(q(a,d,-.067),q(a,.061,-.067),q(b,.061,-.067),q(b,d,-.067),darkConcrete);
  }
  for(const s of sides){
    beam(c.b,q(s,.042,-.046),q(s,d,-.046),.084,.078,metal);
    beam(c.b,q(s,.041,-.716),q(s,d-.2,-.041),.058,.065,metal);
  }
}
function aerial(ctx,f,u,h,k) {
  const c=ctx.modern;
  const p=f.point,colour=paint(k%2?'#c3cac7':'#e0ded3');
  c.details.add(p(u,h),near=>{
    const q=(x,y,d)=>p(u+x,h+y,.392+d-.236*y-.198*x);
    beam(near,p(u,h-.132,.032),q(0,0,0),.067,.07,zinc);
    let a=q(.312,0,.078);
    for(let i=1;i<=12;i++){
      const t=i*Math.PI/6,b=q(.312*Math.cos(t),.335*Math.sin(t),.078);
      near.face(q(0,0,0),a,b,tone(colour,.99+.09*Math.sin(t)));
      a=b;
    }
    beam(near,q(0,-.301,.079),q(-.039,-.103,.409),.027,.029,metal);
    beam(near,q(-.047,-.086,.361),q(-.047,-.105,.447),.076,.065,colour);
  });
}
function smallGarden(c,f,u,k){
  const loc=(t,d,h)=>{
    const [x,,z]=f.point(u+t,0,1.942+d);
    return [x,c.at(x,z)+h,z];
  };
  const edge=paint('#b6b09b'),soil=paint('#67513d');
  const colours=['#b05446','#d29b43','#a6637e','#ded2ae'].map(paint);
  const leaves=['#55703e','#6a8245','#849154'].map(paint);
  for(const s of sides){
    beam(c.b,loc(-1.34,s*.434,.122),loc(1.34,s*.434,.122),.105,.122,edge);
    beam(c.b,loc(s*1.321,-.447,.122),loc(s*1.321,.447,.122),.104,.115,edge);
  }
  c.b.quad(loc(-1.31,-.458,.12),loc(1.31,-.458,.12),loc(1.31,.458,.12),loc(-1.31,.458,.12),soil);
  c.details.add(loc(0,0,.01),near=>{
    for(let j=0;j<16;j++){
      const x=-1.146+Math.floor(j/2)*.33,d=(j%2-.5)*.39+(j%3-1)*.041;
      const h=.286+.044*((j*7+k)%5),s=loc(x,d,h-.079);
      for(let i=0;i<5;i++) {
        const a=i*2*Math.PI/5+j,dx=Math.cos(a)*.186,dz=Math.sin(a)*.179;
        near.face(loc(x,d,.126),s,loc(x+dx,d+dz,h-.138+.015*i),leaves[(i+j)%3]);
      }
      for(const sign of sides){
        const col=colours[(k+Math.floor(j/4))%4];
        near.face(s,loc(x+sign*.094,d,h-.016),loc(x,d-.081,h+.036),col);
        near.face(s,loc(x+sign*.094,d,h-.016),loc(x,d+.081,h+.036),col);
      }
    }
  });
}

function entry(c,f,u,h,K,number,side,use){
  const fives=number>5;
  const p=f.point,w=use?1.453:1.197;
  const corbel=use?paint(use==='bank'?'#236551':'#31598b'):paint(sample(['#874642','#5c7c72','#826858','#4f6874'],K));
  const H=2.154;
  const {top,end,n,landing}=steps(c,f,u,w+.95,2.58,.461,stone,1.253);
  const cap=top+H+.16,d=use?1.652:1.343;
  const pale=use||number===6||number===8;
  leaf(c,f,u,top,w,H,fives?services:number<=4?paint(side?'#773934':'#923832'):gate,pale?trim:corbel,!!use);
  for(const s of sides) {
    const x=u+s*(w/2+.15);
    block(c.b,f,x-.092,x+.092,top-.031,cap,-.021,.242,pale?whitewash:corbel);
    if(use||number===27)beam(c.b,p(x,top,landing-.041),p(x,cap,landing-.041),.075,.075,corbel);
    if(use||n>2){
      const q=u+s*(w/2+.415), y=top+.91;
      for(const a of [.212,landing-.047])beam(c.b,p(q,top-.037,a),p(q,y,a),.044,.044,metal);
      beam(c.b,p(q,y,.145),p(q,y,landing),.057,.059,metal);
      if(n>1){
        const low=y-(n-1)*.147;
        beam(c.b,p(q,y,landing),p(q,low,end-.026),.062,.062,metal);
        beam(c.b,p(q,low-.938,end-.026),p(q,low,end-.026),.048,.048,metal);
      }
    }
  }
  if(number<=4)brickHood(c,f,u,cap,d,corbel);
  else {
    block(c.b,f,u-1.262,u+1.262,cap-.063,cap+.052,-.015,d,corbel);
    plane(c.b,f,u-1.266,u+1.266,cap+.016,cap+.09,d+.025,metal);
  }
  if(use){
    const today={...c.modern,b:c.modern.batchFor('Гагарина · вывески')};
    const period={...c.historic,b:c.historic.batchFor('Гагарина · вывески')};
    plaque(period,f,u,cap+.171,d+.076,use==='bank'?'СБЕРКАССА':'ПОЧТА',2.47,.365,'#903c30');
    plaque(period,f,u-1.2,top+1.42,.12,use==='bank'?'Вклады':'Письма',.52,.218,'#643f2d');
    plaque(today,f,u,cap+.171,d+.076,use==='bank'?'СБЕРБАНК':'ПОЧТА РОССИИ',2.62,.365,use==='bank'?'#246558':'#2a4782');
    plaque(today,f,u-1.2,top+1.42,.12,use==='bank'?'Банк':'618230',.52,.218);
    if(use==='post'){
      block(c.b,f,u+1.18,u+1.688,top+.772,top+1.43,.04,.273,paint('#1c4f9a'));
      plaque(c,f,u+1.434,top+1.131,.293,'ПОЧТА',.437,.14,'#1c4f9a');
      plane(c.b,f,u+1.264,u+1.631,top+1.288,top+1.344,.283,shadow);
    }
  }else if(side===0){
    const road=number===27?'Лесная':'Гагарина';
    // В двухэтажках табличка в простенке под трубой. На остальных
    // домах её нижняя кромка выше соседней оконной рамы.
    if(number<=4)plaque(c,f,u-1.967,2.718,.109,road+', '+number,1.036,.263);
    else plaque(c,f,u-1.975,2.941,.109,road+', '+number,1.337,.293);
  }
  c.details.add(p(u,h),near=>{
    if(number>4)for(const s of sides)beam(near,p(u+s*1.051,cap-.695,.146),p(u+s*1.051,cap-.071,d-.218),.048,.052,metal);
    block(near,f,u-.144,u+.116,cap-.142,cap-.067,.423,.652,white);
    plane(near,f,u-.914,u-.589,top+.781,top+1.278,.279,services);
  });
  faceTile(c.modern.panes,f,u+.628,u+.774,top+.88,top+1.167,.266,callBox);
  if(!use)faceTile(c.panes,f,u-.988,u-.579,top+1.252,top+1.606,.271,notices);
  // До дверей в низких домах ведут дорожки с южного проезда,
  // в новых — от внешней линии парковки.
  access(c,f,u,number,use);
  if(use)return;
  const x=u+2.38;
  strip(c,xz(p(x-1.27,0,1.722)),xz(p(x+1.24,0,1.722)),1.451,'#939285',.092,1.284);
  seat(c,f,x,1.61,K);
  const bx=u-1.49,pt=p(bx,0,1.79),low=c.at(pt[0],pt[2])-p(0,0)[1];
  block(c.b,f,bx-.156,bx+.156,low+.139,low+.73,1.661,1.979,corbel);
  c.details.add(pt,near=>{
    block(near,f,bx-.134,bx+.134,low+.731,low+.739,1.68,1.951,dark);
    for(const s of sides)beam(near,p(bx+s*.191,low-.103,1.792),p(bx+s*.191,low+.692,1.792),.049,.046,metal);
  });
}

function longWall(c,f,number,front,low,rise,k){
  const floors=number<=4?2:number===5?3:5, sections=number<=4?2:number===5?3:[8,10,27].includes(number)?6:4;
  const width=f.length/sections;
  const bays=5,delta=width/bays;
  if(number<=4&&front){
    const p=f.point;
    beam(c.b,p(.536,2.937,.174),p(f.length-.534,2.937,.174),.052,.053,whitewash);
    for(const x of [.545,f.length-.542])beam(c.b,p(x,.874,.174),p(x,2.938,.174),.051,.055,whitewash);
    const x=width*1.5-1.764;
    if(number!==3)aerial(c,f,x,4.526,k);
    if(number===1||number===4)aerial(c,f,x,3.361,k+1);
    if(number<=3)smallGarden(c,f,width*(number%2?.847:1.801),k);
  }
  for(let i=0;i<sections;i++){
    const start=i*width;
    for(let j=0;j<bays;j++){
      const u=start+(j+.5)*delta;
      const stair=front&&j===2;
      const bay=number<=4?j===(i?4:0):front?(j===(i%2?0:4)):
        j===1||j===4&&number===5;
      for(let floor=0;floor<floors;floor++){
        const level=low+floor*rise, seed=(k+floor*33+j*379+i*1268)>>>0;
        if(stair){
          if(!floor)entry(c,f,u,level,seed,number,i);
          else window(c,f,u,level+(floor===1?.116:-.061),1.079,1.365,seed,trim,false,'stair');
        }else{
          const bal=bay&&floor>0?(number===5?3:number<=4&&seed%2?2:1):0;
          bayWindow(c,f,u,level,1.38+(number===5?.054:0),seed,bal,rise);
        }
      }
      if(!stair&&j%2===0&&floors>2){
        plane(c.b,f,u-.23,u+.23,.157,.359,.059,shadow);
        plane(c.b,f,u-.244,u+.238,.36,.407,.071,trim);
      }
    }
    if(i>0){
      const u=start+.014,p=f.point;
      plane(c.b,f,u-.049,u+.049,.563,low+rise*floors-.14,.021,paint('#928c82'));
      c.details.add(p(u,0),near=>{
        beam(near,p(u,.314,.163),p(u,low+rise*floors-.196,.163),.091,.092,zinc);
        beam(near,p(u,.314,.163),p(u,.157,.437),.09,.087,zinc);
      });
    }
  }
}
function porch11(c,f,u){
  const p=f.point,col=paint('#377763');
  const {top,landing,end}=steps(c,f,u,1.91,2.822,.61,stone,1.146);
  leaf(c,f,u,top,1.207,2.09,services,col,true);
  for(const s of sides){
    const x=u+s*.827;
    beam(c.b,p(x,.277,landing*.911),p(x,top+2.264,landing*.911),.089,.091,col);
    beam(c.b,p(x,top+.853,.052),p(x,top+.853,landing),.069,.069,col);
    beam(c.b,p(x,top+.854,landing),p(x,.939,end-.03),.079,.071,col);
    beam(c.b,p(x,.134,end-.045),p(x,.958,end-.045),.067,.069,col);
    const r=x+s*.224;
    c.b.quad(p(r,top+2.2,1.411),p(u,top+2.456,1.411),p(u,top+2.456,.064),p(r,top+2.2,.064),col);
    c.b.face(p(r,top+2.2,1.411),p(u,top+2.456,1.411),p(u,top+2.2,1.411),tone(col,.81));
  }
  access(c,f,u,11,'side');
}
function endWall(c,f,number,i,base,rise,floors,k) {
  const width=f.length;
  const shop=number===10;
  const pair=number===11||number===27||number===8&&i===1;
  const blank=number===6||number===7||number===8&&!pair;
  const size=pair?2.614:width*.239;
  if(blank){
    if(i===3)plaque(c,f,width*.762,2.977,.104,'Гагарина, '+number,1.251,.315);
    return;
  }
  for(let j=0;j<2;j++){
    const x=(j-.5)*size+width/2;
    for(let floor=0;floor<floors;floor++){
      const key=(k+173*j+791*floor)>>>0;
      const second=pair&&floor===1&&j===1?2:pair&&floor===4?3:1;
      if(number===11&&i===3&&j===1&&floor===0){porch11(c,f,x);continue;}
      if(shop&&j===0&&floor===0){
        entry(c,f,x,base,k,number,0,i===1?'bank':'post');
        continue;
      }
      if(number<=4&&i===3&&j===0)continue;
      const bal=pair&&floor>0&&!(number===11&&i===3&&j===1&&floor===1)?second:0;
      bayWindow(c,f,x,base+floor*rise,1.38,key,bal,rise,pair);
    }
  }
  if(pair){
    for(const side of sides){
      const u=width*(.5+side*.252);
      plane(c.b,f,u-.062,u+.062,.632,base+rise*floors-.518,.034,tone(white,.792));
    }
  }
}
function chimney(c,f,u,eave,rise,W,brick,k) {
  const top=eave+rise+(k%2?.51:.403);
  const color=brick?wallBrick:darkConcrete,d=-W*.5+.297,w=brick?.428:.721;
  block(c.b,f,u-w,u+w,eave+rise-.921,top,d-.471,d+.471,color);
  block(c.b,f,u-w-.05,u+w+.05,top,top+.079,d-.52,d+.52,metal);
  for(const s of sides)plane(c.b,f,u+.22*s-.126,u+.22*s+.126,top-.22,top-.072,d+.474,shadow);
}
export function apartment(c,b,k){
  const number=Number(b.id.split('-')[1]),floors=b.floors;
  const {Y,lo}=baseAt(c,b.corners),fr=frames(b.corners,Y);
  const red=number<5, masonry=red||number===5, high=number>5;
  const front=red?2:0, level=high?.439:.484, pitch=(b.eave-level-.043)/floors;
  const color=paint(b.wallColor),roof=paint(b.roof.color);
  for(const [i,f]of fr.entries()){
    const l=f.length,p=f.point;
    const plinth=red?1.065:.599;
    surface(c.panel,f,0,l,lo-Y-.524,plinth,0,whitewash,3.03,3.26);
    surface(masonry?c.brick:c.panel,f,0,l,plinth,b.eave,0,color,2.08,1.92);
    plane(c.b,f,0,l,plinth-.046,plinth+.037,.014,trim);
    block(c.b,f,-.074,l+.074,b.eave-.19,b.eave-.036,-.091,.146,tone(color,1.137));
    if(high){
      const line=tone(color,.721);
      for(let y=level+pitch;y<b.eave-.2;y+=pitch)plane(c.b,f,0,l,y-.022,y+.027,.018,line);
      const n=i%2?4:Math.round(l/3.121);
      for(let j=1;j<n;j++)plane(c.b,f,l*j/n-.017,l*j/n+.017,.619,b.eave-.169,.019,line);
      if(number===10&&i===1){
        // Бледные пятна старой покраски на торцевых панелях над входом.
        for(const [s,e]of [[.014,.217],[.783,.972]]){
          for(let j=0;j<5;j++)surface(c.panel,f,s*l,e*l,level+j*pitch+.048,level+(j+1)*pitch-.071,.023,tone(color,(j+s*8)%3<1?1.09:.954));
        }
      }
    }
    if(i%2)endWall(c,f,number,i,level,pitch,floors,k+1007*i);
    else longWall(c,f,number,front===i,level,pitch,k+1007*i);
    strip(c,xz(p(-.686,0,.426)),xz(p(l+.684,0,.426)),.855,'#a5a295',.076,1.16);
    c.details.add(p(l*.45,0),near=>{
      for(const x of [l-.35,.35])beam(near,p(x,.396,.152),p(x,b.eave-.142,.152),.107,.102,zinc);
      if(i%2===0){
        const height=b.eave-.224;
        beam(near,p(0,height,.218),p(l,height,.218),.124,.124,darkConcrete);
        for(let x=1.5;x<l-.4;x+=3.45)plane(near,f,x-.192,x+.192,height-.174,height-.062,.179,dark);
      }
    });
  }
  hippedRoof(c.b,c.polygon,b.corners,Y+b.eave,b.roof.rise,roof,b.roof.type,color);
  const f=fr[0],L=f.length,w=fr[1].length,vents=Math.round(L/(red?17.48:15.411));
  for(let j=0;j<vents;j++)chimney(c,f,L*(j+.42)/vents,b.eave,b.roof.rise,w,red||number===5,j);
  if(!red)for(const t of [.113,.733]){
    const p=f.point,y=b.eave+b.roof.rise;
    beam(c.b,p(L*t,y-.71,-w*.42),p(L*t,y+1.656,-w*.42),.052,.055,dark);
    for(const a of [.875,1.336,1.59])beam(c.b,p(L*t-.516,y+a,-w*.42),p(L*t+.516,y+a,-w*.42),.032,.033,metal);
  }
}
