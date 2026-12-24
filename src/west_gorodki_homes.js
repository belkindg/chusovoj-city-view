// Фасады на жилых улицах Верхнечусовских Городков.
// Вызывается внутри generate(tile) на том же положительно ориентированном
// контуре и с теми же соседними проездами и оградами, что и west_houses.
import {salt,middle} from './west_houses.js';
import {wallFrame,plane} from './architecture.js';
import {col,foundation,chimney,label,window as sash} from './ne_pol_houses.js';
import {ruralRoof} from './west_roofs.js';
import {portal,cladding,surround,downspout} from './west_gorodki_homes_front.js';
import {railCottage,greenDetails} from './west_gorodki_homes_rail.js';
import {recordedHome} from './west_gorodki_homes_catalog.js';
import {ruralProfile} from './west_gorodki_homes_rural.js';
import plan from './west_gorodki_plan.json';

// В обмере неуказанный streetSide означает тот же фасад, что front.
// Запоминаем до общей привязки к дорогам, чтобы дворовые проезды не
// меняли направление главного фасада на угловом участке.
const streetFaces=new Map(plan.buildings.filter(b=>['block','house','cottage'].includes(b.kind))
  .map(b=>[b.id,b.streetSide??b.front]));

const village='Верхнечусовские Городки';
const numberOf=b=>String(b.address??'').split(', ').at(-1);
const darker=(paint,r)=>paint.clone().multiplyScalar(r);
const stone=new Set(['panel','brick','plaster']);
const paint=(s,base)=>s?col(s):base;

// Входы остаются у тех же концов дворовых подходов. Пятно площадки,
// количество ступеней и высоту нижней ступени определяет общий код.
function thresholds(b,f,i){
  if(i!==b.front||f.length<1.32)return [];
  const n=b.entries??1;
  if(Array.isArray(n))return n.map(q=>q*f.length).sort((a,b)=>a-b);
  return Array.from({length:n},(_,j)=>f.length*(j+.5)/n);
}
function rooms(w,doorways,width,count){
  const spans=[];
  let x=.29;
  for(const d of doorways){
    spans.push({a:x,l:d-x-width*.5-.14,n:0});
    x=d+width*.5+.14;
  }
  spans.push({a:x,l:w-x-.29,n:0});
  for(let k=0;k<count;k++){
    let best=0,target;
    for(const s of spans)if(s.l/(s.n+1)>best){
      target=s;best=s.l/(s.n+1);
    }
    if(!target||best<1.19)break;
    target.n++;
  }
  return spans;
}

// Группы окон комнат, узкие окна лестницы и глухие простенки хозяйственной
// стороны. Стены торцов у многоквартирных домов отличаются от длинных.
function openings(c,f,b,opt,wall,index,ys,high,seed,near){
  const {street,back,end,trim,levels,stone,style}=opt;
  const w=f.length,front=wall===index,opposite=wall===(index+2)%b.p.length;
  const facing=front||wall===b.front||wall===opt.focus;
  const doors=thresholds(b,f,wall);
  const large=levels>1||b.kind==='block';
  const width=Math.min(w-.249,large?2.065:opt.doors==='plain'?1.518:1.966);
  const number=numberOf(b);
  const count=opt.windows?.[wall]??b.windows?.[wall]??(front?street:opposite?back:end);
  for(let j=0;j<doors.length;j++)
    portal(c,b,f,doors[j],ys,high,opt,width,near,seed+157*j,!j&&wall===index?number:'');
  if(front&&!doors.length&&number&&f.length>=3.12)
    label(c,f,.461,ys+1.836,.122,number,.457,.273,'#365e70');
  const spans=rooms(w,doors,width,count);
  const levelHeight=(high-ys)/levels;
  const timber=opt.finish==='log'||opt.finish==='boards';
  const classic=timber&&style!=='smooth';
  const lights=opt.windowWidth??(stone?1.481:large?1.12:classic?.925:1.382);
  const h=Math.min(levelHeight-.866,opt.windowHeight??(stone?1.52:large?1.455:classic?1.15:1.37));
  for(let k=0;k<levels;k++){
    const floor=ys+k*levelHeight;
    const bottom=floor+Math.min(levelHeight-h-.399,opt.sill??(large?.793:classic?.657:.756));
    if(k)for(const d of doors)sash(c,f,d,floor+.305,.929,1.623,seed+51,{kind:'hall',trim});
    for(const [i,s] of spans.entries()){
      if(!s.n)continue;
      const bay=s.l/s.n;
      const group=s.n>=3&&bay>2.14&&classic;
      for(let j=0;j<s.n;j++){
        const offset=group?(j-(s.n-1)*.5)*Math.max(-.366,-(bay-2)*.28):0;
        const station=opt.spacing?.[wall]?.[j]??(s.n===1?opt.offset?.[wall]:null);
        const x=station!=null&&!doors.length?station*w:s.a+bay*(j+.5)+offset;
        const small=!facing&&s.n>1&&j===s.n-1&&!large;
        const observed=opt.panes?.[wall]?.[j+(i?spans[0].n:0)];
        const width=Math.min(bay-.38,observed??(small?.736:lights));
        const dy=small?.37:0;
        surround(c,f,x,bottom+dy,width,h-dy,opt,seed+i*37+j*11+k*43,facing,!k,bay>width+1.192);
      }
    }
  }
}

// Подгорная, 13. Красные листы лежат лишь на дальнем от улицы
// продольном скате. Вальмы и второй скат сохраняют прежний шифер.
function mixedHip(c,f,parts){
  const origin=f.point(0,0);
  const distance=p=>(p[0]-origin[0])*f.nx+(p[2]-origin[2])*f.nz;
  const [rear,front]=parts.map(col);
  return {...c,slate:{
    quad(a,b,d,e,old,uv){
      c.slate.quad(a,b,d,e,distance(a)<-1?rear:front,uv);
    },
    face(a,b,d,old,uv){c.slate.face(a,b,d,darker(front,.91),uv)},
  }};
}

// Небольшое слуховое окно на дворовом скате, как у дома на Пушкина, 6.
function dormer(c,f,t,high,span,rise,roof,trim){
  const m=f.length*t,a=m-.663,b=m+.663;
  const front=-span*.225,back=-span*.486;
  const bottom=high+rise*.37,upper=high+rise*.817;
  const top=upper+.231;
  const p=f.point,frame=darker(trim,.71),shadow=darker(roof,.42);
  plane(c.boards,f,a,b,bottom,upper,front,shadow);
  c.detail.face(p(a,upper,front),p(b,upper,front),p(m,top,front),frame);
  plane(c.detail,f,a+.14,b-.14,bottom+.107,upper-.082,front+.017,frame);
  plane(c.detail,f,a+.196,b-.196,bottom+.147,upper-.131,front+.032,shadow);
  for(const x of [a,b]){
    c.detail.quad(p(x,bottom,front),p(x,upper,front),p(x,upper,back),p(x,bottom,back),shadow);
    c.slate.quad(p(x,upper,front+.128),p(x,upper,back),
      p(m,top,back),p(m,top,front+.128),roof,[[0,0],[0,.84],[.317,.84],[.317,0]]);
    c.detail.quad(p(x,upper,front+.13),p(m,top,front+.13),
      p(m,top-.103,front+.13),p(x,upper-.103,front+.13),trim);
  }
  for(let j=0;j<4;j++){
    const y=bottom+.248+j*.153;
    plane(c.fine,f,a+.202,b-.202,y,y+.051,front+.047,frame);
  }
}

// У дома с пристроенной частью конёк может пройти над другой комнатой.
// Восстанавливаем высоту в месте прохода трубы через скат по тому же
// поперечнику, что и у многоугольной крыши в west_roofs.
function flueOnReturn(p,f,u,rise){
  const [x,,z]=f.point(u,0);
  const path=p.map(([a,b])=>[(b-z)*f.nx-(a-x)*f.nz,(a-x)*f.nx+(b-z)*f.nz]);
  const depths=path.map(q=>q[1]),lo=Math.min(...depths),hi=Math.max(...depths);
  const middle=(lo+hi)/2;
  let stop=lo;
  for(let i=0;i<path.length;i++){
    const [a,b]=path[i],[c,d]=path[(i+1)%path.length];
    if((a<0)===(c<0))continue;
    const cross=b-a*(d-b)/(c-a);
    if(cross<-.1)stop=Math.max(stop,cross);
  }
  const offset=Math.max(stop*.763,Math.min(-.648,middle));
  const factor=Math.max(0,1-Math.abs(offset-middle)/Math.max(.1,(hi-lo)/2));
  return [offset,rise*factor];
}

function roofline(c,b,opt,frames,high,seed){
  const axis=opt.ridge??b.ridge??(frames[0].length<frames[1].length?1:0);
  const run=frames[axis],irregular=frames.length!==4;
  const span=irregular?Math.min(14,run.length*.62):
    (frames[(axis+1)%4].length+frames[(axis+3)%4].length)/2;
  const shape=opt.shape??b.shape??'gable';
  const rise=opt.rise??b.rise??Math.min(3.21,span*(shape==='hipped'?.265:.313));
  const panel=opt.gable?col('#'+opt.gable):paint(b.gable,opt.wall);
  const item={p:b.p,attic:opt.attic??b.attic,roofSections:opt.roofSections};
  const roof=col(opt.roof??b.roof);
  // У дома на Энгельса только западная часть поднята над мансардой.
  // Пристройка остаётся под более пологой двускатной кровлей.
  if(opt.split){
    const [a,d,e,t]=b.p;
    const mix=(a,b)=>a.map((v,i)=>v*(1-opt.split)+b[i]*opt.split);
    const m=mix(a,d),n=mix(t,e);
    const section=(p,rise,type,attic,colour)=>{
      const base=frames[0].point(0,0)[1];
      const F=p.map((v,i)=>wallFrame(v,p[(i+1)%p.length],base));
      ruralRoof(c,{p,attic},F,0,high,rise,type,colour,panel,opt.trim,seed,false);
    };
    section([a,m,n,t],rise,shape,'blind',roof);
    section([m,d,e,n],1.797,'gable','blind',darker(roof,.79));
    sash(c,frames[3],frames[3].length/2,high+.76,1.224,1.368,seed+14,{trim:opt.trim});
    plane(c.detail,frames[3],-.17,frames[3].length+.17,high-.076,high+.095,.497,roof);
  }else{
    const context=opt.halfHip?mixedHip(c,run,opt.halfHip):c;
    ruralRoof(context,item,frames,axis,high,rise,shape,roof,panel,
      opt.green?col('#946037'):opt.trim,seed,false);
  }
  if(opt.green)greenDetails(c,frames,high,rise,seed);
  for(const [side,t] of opt.dormers??[])dormer(c,frames[side],t,high,span,rise,roof,opt.trim);
  for(const [j,pos] of opt.vents.entries()){
    let offset=-span*.467;
    const hip=shape==='hipped'?Math.min(.466,span*.467/run.length):0;
    const factor=hip?Math.min(1,pos/hip,(1-pos)/hip):1;
    const dx=(j%3-1)*.049;
    offset+=span*dx;
    let pitch=opt.split&&pos>=opt.split?1.797:rise;
    if(irregular)[offset,pitch]=flueOnReturn(b.p,run,run.length*pos,rise);
    chimney(c,run,run.length*pos,high+.023,offset,pitch*factor+.565,opt.stone?'#cabfac':'#806253');
  }
}

export function gorodkiHouse(c,b,near){
  if(b.village!==village||b.custom||b.p.length<4)return false;
  if(b.kind!=='house'&&b.kind!=='block'&&b.kind!=='cottage')return false;
  const seed=salt(b.id),p=b.p,Y=c.at(...middle(p));
  const frames=p.map((pt,i)=>wallFrame(pt,p[(i+1)%p.length],Y));
  const street=streetFaces.get(b.id)??b.streetSide??b.front;
  if(b.id==='vg1718v346'){
    railCottage(c,b,frames,foundation(c.at,p,Y),near,seed);
    return true;
  }
  const rec=recordedHome(b.id)??ruralProfile(b,frames,street,seed);
  if(!rec)return false;
  const opt={ridge:b.ridge,...rec,levels:rec.levels??b.levels??1,stone:stone.has(rec.finish),
    wall:col(rec.wall),trim:col(rec.trim),accent:col(rec.accent)};
  const {bottom,hi}=foundation(c.at,p,Y);
  const plinth=Math.min(.631,Math.max(opt.stone?.408:.35,hi+.169));
  const high=opt.height??b.height??(3.04*opt.levels+.328);
  for(const [i,f]of frames.entries()){
    const shown=i===street||i===b.front||i===opt.focus;
    cladding(c,f,opt,plinth,high,bottom,shown,i,i===street);
    openings(c,f,b,opt,i,street,plinth,high,seed+131*i,near);
    if(shown&&f.length>8.87&&(opt.levels>1||opt.stone)){
      downspout(c,f,f.length-.23,plinth,high);
      if(f.length>16)downspout(c,f,.23,plinth,high);
    }
  }
  roofline(c,b,opt,frames,high,seed);
  return true;
}
