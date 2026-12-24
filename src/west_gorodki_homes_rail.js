// Железнодорожная, 4. Белая рама на бирюзовой обшивке, голубой тамбур
// и остеклённая веранда по трём опубликованным видам строений участка.
// https://torgiopen.ru/lot/de5d0215-4bd4-4651-acfa-3d63a8cf35ce
// Длина пристроек, раскладка невидимых стен и уклон шифера оценены.
import {col,skin,steps,chimney,label} from './ne_pol_houses.js';
import {plane,block} from './architecture.js';
import {newtownPane} from './newtown_faces.js';
import {ruralRoof} from './west_roofs.js';
import {doorClearance} from './west_houses.js';
import {beam} from './plant.js';

const mint=col('#48b39f'),blue=col('#80b8b2'),cobalt=col('#54809d');
const grey=col('#837e77'),chalk=col('#e2e3d5'),teal=col('#488878');
const grain=col('#a98762'),log=col('#543f34'),raw=col('#746153'),ash=col('#62544a');
const dark=col('#413a35'),glint=col('#b6c9bf');
const tint=(c,q)=>c.clone().multiplyScalar(q);

function lining(c,f,a,b,y,h,d,p){
  const pt=f.point;
  c.boards.quad(pt(a,y,d),pt(b,y,d),pt(b,h,d),pt(a,h,d),p,
    [[0,a/2.11],[0,b/2.11],[h/2.24,b/2.11],[h/2.24,a/2.11]]);
  for(let k=1;k<(b-a)/.157;k++){
    const x=a+k*.157;
    plane(c.fine,f,x-.008,x+.008,y,h,d+.008,tint(p,.743+.126*Math.cos(k*3.161)));
  }
}

function pediment(c,f,u,y,seed){
  const w=.864,h=1.39,a=u-w/2,b=u+w/2,t=y+h,p=f.point;
  plane(c.detail,f,a-.138,b+.138,y-.117,t+.122,.057,cobalt);
  plane(c.detail,f,a-.075,b+.075,y-.044,t+.059,.073,chalk);
  plane(c.detail,f,a-.015,b+.015,y-.023,t+.026,.097,dark);
  newtownPane(c.glass,f,a,b,y,t,.107,seed,'room');
  plane(c.detail,f,a,b,t-.502,t-.442,.123,chalk);
  plane(c.detail,f,u-.026,u+.026,y,t-.481,.128,chalk);
  // Верхняя фрамуга на всю ширину и узкая форточка под ней.
  plane(c.fine,f,a,u,y+.202,y+.235,.137,chalk);
  for(const x of [a-.098,b+.098]){
    for(const v of [y+.08,y+.42,y+.795,t-.19]){
      c.fine.quad(p(x-.025,v,.115),p(x,v+.039,.115),p(x+.025,v,.115),
                  p(x,v-.039,.115),glint);
    }
  }
  const l=a-.194,r=b+.194;
  plane(c.detail,f,l,r,t+.06,t+.177,.123,cobalt);
  c.detail.face(p(l,t+.166,.125),p(r,t+.166,.125),p(u,t+.357,.125),cobalt);
  for(const x of [l,r])beam(c.fine,p(x,t+.178,.148),p(u,t+.357,.148),.031,.041,teal);
  for(let i=0;i<8;i++){
    const vertex=j=>p(u+.057*Math.cos(j*Math.PI/4),t+.174+.057*Math.sin(j*Math.PI/4),.141);
    c.fine.face(p(u,t+.174,.141),vertex(i),vertex(i+1),chalk);
  }
  block(c.detail,f,l+.028,r-.028,y-.116,y-.058,0,.188,ash);
}
function gallery(c,f,start,end,y,t,seed){
  lining(c,f,start,end,y,y+.817,.017,raw);
  const b=y+.864,h=t-.508;
  const n=Math.max(3,Math.round((end-start)/.566));
  for(let i=0;i<n;i++){
    const a=start+i*(end-start)/n,v=start+(i+1)*(end-start)/n;
    newtownPane(c.glass,f,a,v,b,h,.054,seed+i,'hall');
    plane(c.detail,f,a-.023,a+.023,b,h,.076,chalk);
  }
  plane(c.detail,f,end-.026,end+.026,b,h,.076,chalk);
  for(const v of [b,h-.456,h])plane(c.detail,f,start-.064,end+.064,v-.031,v+.031,.084,chalk);
  lining(c,f,start,end,h+.045,t-.126,.017,teal);
  plane(c.detail,f,start-.062,end+.062,t-.174,t-.078,.104,dark);
}
function siding(c,f,w,y,h){
  skin(c.log,f,0,w,y,h,0,log,2.47,2.61);
  for(const x of [0,w-.114])plane(c.detail,f,x,x+.114,y,h-.017,.024,ash);
  for(let j=0;j<8;j++){
    const v=y+.105+j*.275;
    if(v>h-.2)break;
    plane(c.fine,f,0,w,v,v+.019,.011,tint(dark,.77));
  }
}
function porch(c,b,f,y,h,near){
  const u=f.length*.5-.266;
  const width=1.55,room=doorClearance(f,u,width,near,b,1.616);
  const l=u-.435,r=u+.435,t=y+1.912;
  plane(c.detail,f,l-.117,r+.103,y-.056,t+.12,.043,ash);
  lining(c,f,l,r,y,t,.057,grain);
  for(const a of [y+.082,t-.168])plane(c.detail,f,l,r,a,a+.106,.098,raw);
  for(const a of [y+.234,t-.354])plane(c.fine,f,r-.177,r+.021,a,a+.044,.118,dark);
  block(c.fine,f,l+.092,l+.16,y+.803,y+1.023,.09,.162,ash);
  label(c,f,l-.375,y+1.497,.112,'4',.312,.247,'#335872');
  if(room<.241)return;
  const {landing}=steps(c,f,u,y,width,room,{landing:.858,deck:'#786754',edge:'#9b876c',tread:.289});
  const a=-.018,v=u+width*.5+.126,d=landing+.134;
  const roof=h-.368,p=f.point;
  c.slate.quad(p(a,roof+.271),p(v,roof+.271),p(v,roof,d),p(a,roof,d),grey,
    [[0,.52],[1,.52],[1,0],[0,0]]);
  plane(c.detail,f,a,v,roof-.114,roof,d,ash);
  for(const x of [a,v]){
    c.detail.face(p(x,roof+.271),p(x,roof,d),p(x,roof),blue);
    beam(c.detail,p(x,roof-.382,.034),p(x,roof-.085,d-.091),.066,.077,raw);
  }
}

export function railCottage(c,b,frames,foundation,near,seed){
  const y=Math.max(.318,foundation.hi+.164),h=2.895,top=1.886;
  for(const [i,f]of frames.entries()){
    const w=f.length;
    skin(c.plaster,f,0,w,foundation.bottom,y,0,ash);
    siding(c,f,w,y,h);
    if(i===3){
      lining(c,f,w-2.019,w,y,h-.051,.017,mint);
      lining(c,f,0,w-2.022,y,h-.047,.018,blue);
      plane(c.detail,f,w-2.075,w-1.984,y,h-.08,.049,raw);
      pediment(c,f,w-1.027,y+.467,seed);
      porch(c,b,f,y,h,near);
    }else if(i===0){
      gallery(c,f,.22,w-1.564,y,h,seed+19);
    }else if(i===1){
      gallery(c,f,1.516,w-.133,y,h,seed+67);
    }else{
      lining(c,f,.071,2.288,y,h-.067,.022,blue);
      lining(c,f,2.344,w-.047,y,h-.073,.022,tint(mint,.781));
      pediment(c,f,w*.589,y+.496,seed+188);
    }
    plane(c.detail,f,0,w,h-.162,h+.034,.046,dark);
    plane(c.detail,f,0,w,y-.027,y+.066,.058,raw);
  }
  ruralRoof(c,{p:b.p,attic:'blind',roofSections:[[3.4,'#938e84'],[1.8,'#7e7a72'],[3,'#88837e']]},
    frames,0,h,top,'gable',grey,ash,raw,seed,false);
  chimney(c,frames[0],5.328,h+.017,-2.271,2.18,'#69584f');
  border(c,frames[3],.07,1.19,.746,seed);
  border(c,frames[3],3.55,5.18,.982,seed+7,true);
  border(c,frames[0],.093,7.91,.956,seed+17,true);
  border(c,frames[1],.23,4.92,.791,seed+88);
  border(c,frames[2],.18,7.91,.873,seed+101,true);
}

// Густая трава под окнами и молодая поросль на двух участках,
// где она видна на наземных снимках. Просветы совпадают со ступенями.
const grass=['#6d833b','#67863d','#859345','#83934a','#536732','#627444','#a09454'].map(col);
const leaves=['#6f873e','#839958','#577537','#4b693c','#9cad61'].map(col);
function border(c,f,lo,hi,height,seed,bush=false){
  let n=seed;
  function r(){
    n=(Math.imul(n,1664525)+1013904223)>>>0;
    return n/4294967296;
  }
  for(let u=lo;u<hi;u+=.201+r()*.085){
    const z=.34+r()*.566;
    const [x,,v]=f.point(u,0,z),ground=c.at(x,v)-.044;
    const h=height*(.68+r()*.48);
    for(let j=0;j<8;j++){
      const q=r()*Math.PI*2,dx=Math.cos(q),dz=Math.sin(q);
      const a=.05+.176*r(),bend=.09+r()*.15;
      const w=.018+.024*r(),size=h*(.517+.483*r());
      const p=(d,l,w)=>[x+dx*d-dz*w,ground+size*l,v+dz*d+dx*w];
      const paint=grass[Math.floor(r()*grass.length)];
      const p0=p(a,0,-w),p1=p(a,0,w),p2=p(a+.043,.61,w*.48),p3=p(a+.043,.61,-w*.48);
      c.fine.quad(p0,p1,p2,p3,tint(paint,.803));
      c.fine.face(p3,p2,p(a+bend,1,0),paint);
    }
    if(!bush||r()<.56)continue;
    const branch=h*(1.246+r()*.568),lean=.171*(r()-.5);
    const pt=y=>[x+lean*y,ground+y*branch,v-.116*y];
    beam(c.fine,pt(0),pt(1),.017,.017,col('#797342'));
    for(let j=1;j<=9;j++){
      const t=.265+.069*j,from=pt(t);
      const q=j*2.39996,dx=Math.cos(q),dz=Math.sin(q);
      const size=(1.28-t)*(.239+.052*r());
      const p=(d,l,w)=>[from[0]+size*(dx*d-dz*w),from[1]+size*l,from[2]+size*(dz*d+dx*w)];
      const dye=leaves[Math.floor(r()*leaves.length)];
      c.fine.quad(from,p(.587,.143,.287),p(1,.169,0),p(.43,.262,-.29),dye);
    }
  }
}
export function greenDetails(c,frames,high,rise,seed){
  // Плиты на щипцах перекрывают обшивку. Наружная рама, металлическая
  // стойка и ввод к небольшому белому ящику различимы на обеих фотографиях.
  const particle=col('#c6a573'),wire=col('#514739'),post=col('#909292');
  for(const i of [1,3]){
    const f=frames[i],w=f.length,m=w*.5,start=high+.077,peak=high+rise-.099;
    c.plaster.face(f.point(.1,start,.036),f.point(w-.1,start,.036),f.point(m,peak,.036),
      particle,[[0,0],[w/2,0],[w/4,rise/2]]);
    plane(c.detail,f,-.071,w+.071,high+.041,high+.101,.09,teal);
  }
  const f=frames[3],u=.462;
  const end=high+rise+.261;
  beam(c.fine,f.point(u,-.198,.52),f.point(u,end,.52),.047,.051,post);
  for(const y of [1.89,high-.181])
    beam(c.fine,f.point(u,y,.039),f.point(u,y,.52),.034,.034,wire);
  beam(c.fine,f.point(u,high-.43,.52),f.point(u+.891,high-.099,.061),.025,.025,wire);
  block(c.fine,f,u-.042,u+.042,end-.119,end,.477,.563,wire);
  border(c,f,.11,2.27,.677,seed,true);
  border(c,frames[2],.17,frames[2].length-.28,.571,seed+7,true);
  border(c,frames[0],.24,frames[0].length-.55,.614,seed+29);
}
