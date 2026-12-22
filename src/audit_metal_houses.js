// Металлургов. У этих домов на улицу выходит трёхоконный торец.
// Цвета и число проёмов взяты с уличных снимков, положение двери во
// дворе приближённое. Индексы сторон относятся к контурам newtown_blocks.
import { block, plane } from './architecture.js';
import { beam } from './plant.js';
import { levels, solid, gable, light, entry, plaque, shaft, paint, tone, mix, trim } from './newtown_forms.js';
import { windowDetails, doorDetails } from './newtown_lowrise_joinery.js';

// Уличная стена, доски фронтона, наличники, карниз, слуховое окно.
// fan — полукруг, arch — высокая арочная рама, vent — небольшая отдушина.
const fronts={
  // Победы, 52–60 и 74А.
  231497925:[0,'#9c7251','#f2eee5','#d8d1bc','fan'],
  231497929:[0,'#9c623f','#f3ede1','#477866','fan'],
  231497920:[0,'#c79983','#efe6d7','#9b6046','arch'],
  231497904:[0,'#986849','#f2eee6','#855338','fan'],
  231497933:[0,'#d5d3c8','#eeeae1','#aa734c','fan'],
  232708890:[2,'#cececb','#f0efe6','#943935','plain'],
  // Толмачёва, 6, 18, 20, 22, 40, 42, 44 и три дома того же ряда.
  231497926:[2,'#51443b','#dfdfd6','#608347','vent'],
  231497905:[0,'#986742','#eeeee2','#95674b','plain'],
  231497913:[0,'#b97460','#9ec6d0','#508c80','fan'],
  231497906:[1,'#884926','#e3efe7','#397f9c','fan'],
  231497916:[0,'#a46b41','#eeede1','#805334','vent'],
  231497911:[2,'#b9aa97','#eae3d5','#936358','vent'],
  231497914:[2,'#69513e','#529dba','#835843','vent'],
  231497903:[2,'#743d2e','#edece0','#bc804c','vent'],
  231497922:[2,'#554233','#e9decf','#5d4436','vent'],
  231497907:[2,'#795840','#efece4','#859257','vent']
};

function attic(c,f,H,rise,board,edge,kind){
  const L=f.length,u=L/2,fan=kind==='fan',arch=kind==='arch';
  block(c.b,f,-.105,L+.105,H-.166,H-.013,.028,.265,edge);
  c.detail(b=>{
    const seam=tone(board,.78);
    for(let x=.28;x<L-.2;x+=.21){
      const y=rise*(1-Math.abs(x-u)/u)-.065;
      if(y>.064)plane(b,f,x-.01,x+.01,H+.025,H+y,.022,seam);
    }
    for(let x=.08;x<L-.08;x+=.334)plane(b,f,x-.052,x+.052,H-.217,H-.155,.182,trim);
  });
  if(kind==='plain')return;
  if(!fan&&!arch){
    light(c,f,u,H+.659,.54,.63,1,1,trim,.061);
    return;
  }
  const R=fan?.65:.42,bottom=H+(fan?.771:1.072);
  const p=(a,r,d)=>f.point(u+r*Math.cos(a),bottom+r*Math.sin(a),d);
  const glass=paint('#31454c'),base=f.point(u,bottom,.067);
  if(arch){
    plane(c.b,f,u-R,u+R,H+.466,bottom,.067,glass);
    for(const x of [u-R,u+R])plane(c.b,f,x-.036,x+.036,H+.44,bottom+.017,.123,trim);
  }
  const sill=arch?H+.46:bottom;
  block(c.b,f,u-R-.074,u+R+.074,sill-.079,sill+.018,.038,.167,trim);
  for(let i=0;i<12;i++){
    const a=Math.PI*i/12,z=Math.PI*(i+1)/12;
    c.b.face(base,p(a,R,.067),p(z,R,.067),glass);
    c.b.quad(p(a,R-.04,.122),p(a,R+.046,.122),p(z,R+.046,.122),p(z,R-.04,.122),trim);
  }
  c.detail(b=>{
    if(arch)plane(b,f,u-R,u+R,bottom-.022,bottom+.022,.121,trim);
    else for(let n=1;n<6;n++)beam(b,p(0,0,.127),p(n*Math.PI/6,R-.03,.127),.031,.036,trim);
  });
}

// Высотная, 20. На обоих снимках два ряда окон и небольшой проём
// в краснокирпичном фронтоне. Западный фасад смотрит на улицу.
function high20(c,r,s){
  const {base}=levels(c.at,r),H=6.58;
  const all=solid(c,r,base,H,s.wall,'brick',.54,'#80574a'),f=all[3];
  const brick=paint(s.wall),roof=paint(s.roof),dark=tone(brick,.66),metal=paint('#443f40');
  const L=f.length,rise=4.27;
  gable(c,r,base,H,rise,s.roof,s.wall,0,0,.316);
  light(c,f,L*.5,H+.97,1.095,.786,2,4,trim,.042);
  for(const [j,w] of all.entries()){
    const l=w.length;
    block(c.b,w,0,l,H-.214,H-.107,.018,.077,dark);
    block(c.b,w,0,l,3.46,3.559,.017,.081,dark);
    c.detail(b=>{
      for(let y=.74;y<H-.2;y+=.496)for(const a of [0,l-.397])
        block(b,w,a,a+.397,y,y+.214,.018,.09,tone(brick,.88));
    });
    if(j===3)continue;
    for(let layer=0;layer<2;layer++){
      for(const a of j===2?[.215]:j===0?[.283,.711]:[.212,.486,.748]){
        light(c,w,a*l,1.039+3.032*layer,1.69,1.527,3,j+layer,trim,.043);
      }
    }
  }
  // Камера стоит с запада. Открытый балкон находится справа в кадре.
  const u=L*.26;
  light(c,f,u,1.027,1.849,1.612,3,1,trim,.044);
  light(c,f,u,3.77,2.001,2.218,3,2,trim,.042);
  block(c.b,f,u-1.315,u+1.315,3.47,3.667,.01,.984,trim);
  block(c.b,f,u-1.39,u+1.39,6.071,6.201,.01,1.066,trim);
  block(c.b,f,u-1.263,u+1.263,4.591,4.655,.898,.966,trim);
  c.detail(b=>{
    for(let i=0;i<=14;i++){
      const x=u-1.248+i*.178;
      beam(b,f.point(x,3.657,.936),f.point(x,4.62,.936),.034,.035,trim);
    }
    for(const side of [-1,1]){
      const x=u+side*1.25;
      beam(b,f.point(x,4.623,.936),f.point(x,4.623,.056),.042,.05,trim);
      beam(b,f.point(x,3.67,.937),f.point(x,6.074,.937),.051,.051,trim);
    }
    // Светлая диагональная решётка закрывает верхнюю часть лоджии.
    for(let i=0;i<9;i++)for(const d of [-1,1]){
      const a=u-1.197+i*.299;
      for(let y=4.7;y<5.945;y+=.336){
        if((i===0&&d<0)||(i===8&&d>0))continue;
        beam(b,f.point(a,y,.94),f.point(a+d*.299,y+.336,.94),.021,.018,trim);
      }
    }
  });
  const mid=L*.556,left=mid-2.74,right=mid+2.74;
  // Остеклённый эркер заменяет стеновые окна второго этажа.
  block(c.b,f,left,right,3.524,6.226,.004,1.057,brick);
  for(let n=0;n<3;n++)light(c,f,mid+(n-1)*1.719,4.089,1.387,1.575,2,1+n,trim,1.072);
  const canopy=(x,y,d)=>f.point(x,y,d);
  c.b.face(canopy(left,6.226,1.057),canopy(right,6.226,1.057),canopy(mid,7.347,1.057),brick);
  for(const x of [left-.128,right+.128]){
    c.b.quad(canopy(x,6.226,0),canopy(x,6.226,1.249),canopy(mid,7.395,1.249),canopy(mid,7.395,0),roof);
  }
  c.b.quad(canopy(left-.236,3.661,.059),canopy(right+.336,3.661,.059),
           canopy(right+.336,3.192,1.889),canopy(left-.236,3.192,1.889),roof);
  entry(c,f,mid-1.372,.584,1.231,2.18,'#754c3a',.012,false,true);
  light(c,f,mid+.667,1.179,1.44,1.464,2,3,trim,.048);
  for(const x of [left-.015,right+.202]){
    const [a,b,z]=f.point(x,0,1.705);
    block(c.b,f,x-.045,x+.045,c.at(a,z)-b-.13,3.24,1.658,1.752,metal);
  }
  block(c.b,f,L-3.026,L-.923,.111,2.953,.028,.128,metal);
  plane(c.b,f,L-2.949,L-1.012,.207,2.897,.145,paint('#51443a'));
  light(c,f,L-1.959,4.112,1.117,1.108,2,4,trim,.039);
  plaque(c,f,L-3.745,2.71,.134,'20',.563,.307);
  return true;
}

export function metalHouse(c,r,s,key){
  if(key==='232708831')return high20(c,r,s);
  const ref=fronts[key];
  if(!ref)return false;
  const [road,fill,frameColor,fascia,style]=ref;
  const {base}=levels(c.at,r),H=3.313,col=paint(frameColor),board=paint(fill);
  const all=solid(c,r,base,H,s.wall,'plaster',.434,'#887f74');
  const end=all[road],rise=Math.min(2.93,end.length*.308);
  // Победы, 60. Небольшой задний выступ оставлен под своим скатом.
  if(key==='231497933'){
    const joint=mix(r[3],r[2],.177);
    gable(c,[r[0],r[1],r[2],joint],base,H,rise,s.roof,fill,1,0,.32);
    const at=(p,y)=>[p[0],base+H+y,p[1]];
    c.b.quad(at(r[3],.02),at(r[4],.02),at(r[5],.51),at(joint,.51),paint(s.roof));
    for(const [a,b] of [[r[3],joint],[r[4],r[5]]])c.b.face(at(a,0),at(b,0),at(b,.51),board);
  }else gable(c,r,base,H,rise,s.roof,fill,(road+1)%4,0,.32);
  attic(c,end,H,rise,board,paint(fascia),style);
  const k=Number(key)%6487;
  const previous=key==='232708890';
  const side=previous?(road+r.length-1)%r.length:road+1;
  for(const [j,f]of all.entries()){
    if(s.blocked?.includes(j)||f.length<2.01)continue;
    const L=f.length,street=j===road;
    const width=street&&style!=='plain'?.374:.17;
    for(const a of [0,L-width])plane(c.b,f,a,a+width,.43,H-.17,.041,trim);
    if(street&&style==='fan')c.detail(b=>{
      for(let y=.64;y<H-.3;y+=.424){
        plane(b,f,width,width+.119,y,y+.197,.044,trim);
        plane(b,f,L-width-.119,L-width,y,y+.197,.044,trim);
      }
    });
    const n=street?3:Math.max(1,Math.round(L/3.08));
    const entrance=j===side?(previous?n-1:0):-1;
    for(let i=0;i<n;i++){
      const x=street?L*(.226+.274*i):L*(i+.5)/n;
      if(i===entrance){
        entry(c,f,x,.422,1.01,1.972,fascia,.01,true);
        doorDetails(c,f,x,.422,false,k,fascia,true);
        continue;
      }
      const w=Math.min(street?1.153:1.032,L/n-.635);
      if(w<.64)continue;
      const y=1.01,h=1.416;
      light(c,f,x,y,w,h,2,k+i,col,.05,street);
      windowDetails(c,f,x,y,w,h,false,false,k+i,k,col);
      if(street){
        block(c.b,f,x-w*.5-.104,x+w*.5+.104,y+h+.078,y+h+.17,.08,.181,trim);
        for(const a of [x-w*.5-.067,x+w*.5+.067])plane(c.b,f,a-.053,a+.053,y-.084,y+h+.09,.136,trim);
        if(key==='231497906')c.detail(b=>{
          for(let u=x-w*.5;u<x+w*.5;u+=.145)plane(b,f,u,u+.084,y+h+.166,y+h+.218,.155,trim);
        });
      }
    }
    if(street&&s.number)plaque(c,f,.852,2.681,.134,s.number,.586,.31);
  }
  const flank=all[side];
  shaft(c,flank,flank.length*.558,H+rise*.525,.481,rise*.505+.37,-end.length*.294,'#bfb7a2');
  return true;
}
