import { block, plane } from './architecture.js';
import { yardColor } from './city_fences.js';
import { beam } from './plant.js';
import { paint, tone, clamp } from './newtown_forms.js';
import { diamond } from './old_windows.js';
import { isOldShop } from './old_vitrines.js';

const metal=paint('#405254'),light=paint('#eadfc7'),dark=paint('#343337'),grey=paint('#968a78'),wood=paint('#795538');
export function groundAt(at,f,u,d=0){
  const [x,y,z]=f.point(u,0,d);
  return at(x,z)-y;
}
function landing(c,s,f,a,b,out){
  if(out<.16)return;
  const local=(u,d)=>groundAt(c.at,f,u,d);
  const shop=s.code[0]==='P',slab=shop||'BWA'.includes(s.code[0]);
  const base=slab?grey:wood,deck=slab?paint('#ada598'):paint('#996e4e');
  const tread=.288,depth=Math.min(out-.04,s.has('porch')?1.21:s.has('stoop')?.96:shop?.88:.68);
  const maxSteps=Math.max(1,Math.floor((out-depth-.018)/tread)+1);
  const u=(a+b)/2;
  const ground=d=>Math.max(local(a,d),local(u,d),local(b,d));
  const limit=Math.max(ground(0),ground(depth),ground(depth*.5));
  const preferred=clamp(.373,limit+.119,limit+.51);
  // Fit both downhill corners, including the case when the door only
  // has room for the deck. A long run can overshoot a steeply falling yard.
  const profile=Array.from({length:maxSteps},(_,j)=>{
    const d=depth+tread*j,x=local(a,d),y=local(u,d),z=local(b,d);
    return {hi:Math.max(x,y,z),lo:Math.min(x,y,z)};
  });
  let n,drop,sill,best=Infinity,minimum=Math.min(local(a,0),local(b,0),local(u,0));
  for(let count=1;count<=maxSteps;count++){
    const {hi,lo}=profile[count-1];
    minimum=Math.min(minimum,lo);
    const fall=clamp((preferred-(hi+lo)*.5)/count,.125,.194);
    let low=limit+.091;
    for(let j=1;j<count;j++)low=Math.max(low,Math.max(profile[j-1].hi,profile[j].hi)+.047+fall*j);
    const level=Math.max(low,(hi+lo)*.5+fall*count);
    const bottom=level-fall*(count-1);
    const error=Math.abs(level-preferred)+.38*Math.abs(fall-.166)+
      5*Math.max(0,bottom-lo-.23)+2*Math.max(0,.085-(bottom-hi));
    if(error<best){best=error;sill=level;n=count;drop=fall;}
  }
  const lo=minimum-.29,front=depth+(n-1)*tread;
  block(c.b,f,a,b,lo,sill,-.025,depth,base);
  c.collision.flight(f,a,b,depth,tread,sill,drop,n);
  c.detail(batch=>{
    for(let j=0;j<n;j++){
      const l=j?depth+(j-1)*tread:0,r=depth+j*tread,h=sill-j*drop;
      if(j)block(batch,f,a,b,lo,h,l,r,base);
      block(batch,f,a-.019,b+.019,h-.064,h+.007,l,r+.025,deck);
      if(!j&&!slab)for(let z=.142;z<r;z+=.142)batch.quad(f.point(a,h+.01,z),f.point(b,h+.01,z),
        f.point(b,h+.01,z+.009),f.point(a,h+.01,z+.009),dark);
    }
    if(n>=3||shop||s.id===508||s.id===2652){
      const rail=s.id===2766?paint('#33639b'):shop?metal:tone(s.trim,.87);
      for(const x of [a+.051,b-.051]){
        const p=(j,h)=>f.point(x,sill-j*drop+h,depth+j*tread);
        for(const j of (n>1?[0,n-1]:[0]))beam(batch,p(j,-.03),p(j,.896),.057,.057,rail);
        if(n>1)for(const y of [.41,.91])beam(batch,p(0,y),p(n-1,y),.055,.061,rail);
        for(const y of [.41,.91])beam(batch,p(0,y),f.point(x,sill+y,.069),.055,.055,rail);
      }
    }
  });
  return {sill,depth,front};
}

export function entrance(c,s,f){
  const {doorU:u,limit,code,top}=s,shop=code[0]==='P',wide='PB'.includes(code[0]);
  const w=wide&&f.length>4?1.39:f.length>2.1?.98:.84;
  const hw=Math.min((w+.48)/2,u-.079,f.length-u-.079);
  const step=landing(c,s,f,u-hw,u+hw,limit);
  const threshold=step?.sill??Math.max(groundAt(c.at,f,u,.09)+.091,.15);
  if(isOldShop(s.id))return threshold;
  const head=Math.min(top-.23,threshold+('S'.includes(code[0])?1.88:2.09));
  const a=u-w/2,r=u+w/2;
  const door=shop?paint('#d9d4c4'):s.id%4===1?metal:s.id%4===2?wood:tone(s.house,.66);
  plane(c.b,f,a-.076,r+.076,threshold,head+.091,.041,dark);
  plane(c.b,f,a,r,threshold,head,.077,door);
  c.detail((b,letters)=>{
    if(shop||wide||s.id%4===0&&code[0]!=='S'){
      plane(b,f,a+.078,r-.078,threshold+.92,head-.12,.105,paint('#445761'));
      plane(b,f,u-.03,u+.03,threshold+.94,head-.09,.118,door);
    }else{
      for(let x=a+.128;x<r-.01;x+=.136)plane(b,f,x,x+.015,threshold+.05,head-.05,.086,tone(door,.74));
      for(const y of [threshold+.29,head-.25])plane(b,f,a+.012,r-.012,y,y+.092,.116,tone(door,1.21));
    }
    block(b,f,a+.08,a+.116,threshold+.88,threshold+1.06,.101,.183,light);
    if(!step||limit<.6||s.id===423||s.id===445||s.id===827||s.id%7===0&&code[0]==='S')return;
    const porch=s.has('porch')&&step.depth>.82, stoop=porch||s.has('stoop');
    const deep=Math.min(limit-.028,porch?1.36:stoop?1.11:shop?1.39:.956);
    const yl=head+.26,edge=Math.min(u-.019,f.length-u-.019,hw+.1);
    const red=shop&&s.id===2766?paint('#a84228'):s.roof;
    for(const x of [u-hw+.06,u+hw-.06]){
      if(porch){
        const depth=step.depth-.075,p=(v,h)=>f.point(x,h,v);
        const paintFrame=tone(s.trim,.85),low=threshold+.856,high=yl-.135;
        const fill=s.extensionPaint||s.house;
        b.quad(p(.035,threshold),p(depth,threshold),p(depth,low),p(.035,low),fill);
        b.quad(p(.036,low),p(depth,low),p(depth,high),p(.036,high),paint('#536367'));
        for(const y of [threshold+.071,low,high])beam(b,p(.01,y),p(depth,y),.084,.082,paintFrame);
        for(const t of [.043,depth*.5,depth])beam(b,p(t,t===depth*.5?low:threshold),p(t,high+.082),.072,.069,paintFrame);
        for(let z=.16;z<depth-.1;z+=.145)beam(b,p(z,threshold+.05),p(z,low-.026),.023,.028,tone(fill,.8));
      }else if(stoop||wide||s.id%3===0)beam(b,f.point(x,threshold-.01,step.depth-.073),f.point(x,yl-.049,step.depth-.073),.078,.078,metal);
      else beam(b,f.point(x,head-.304,.041),f.point(x,yl-.072,deep-.113),.05,.06,wood);
    }
    const left=u-edge,right=u+edge;
    if(!shop&&s.id%3===1&&code[0]!=='S'){
      for(const x of [left,right]){
        b.quad(f.point(x,yl-.086,-.019),f.point(x,yl-.086,deep),f.point(u,yl+.283,deep),f.point(u,yl+.283,-.019),red);
        beam(b,f.point(x,yl-.086,deep),f.point(u,yl+.283,deep),.067,.098,s.trim);
      }
      b.face(f.point(left,yl-.09,deep),f.point(u,yl+.27,deep),f.point(right,yl-.09,deep),tone(s.house,.82));
    }else{
      b.quad(f.point(left,yl+.08,-.021),f.point(right,yl+.08,-.021),f.point(right,yl-.058,deep),f.point(left,yl-.058,deep),red);
      plane(b,f,left,right,yl-.155,yl-.051,deep,red);
    }
  });
  return threshold;
}

export function panelDoors(c,s,f,i){
  if(s.id===1068)return; // Роспись и одинарный торцевой въезд.
  const {front,code,id,top}=s;
  const auxiliary=s.has('box')&&i===front;
  if((s.blind>>i)&1||f.length<1.54)return;
  const freight=s.freight&&i===front;
  const gate=code[0]==='G',mural=id===1068&&i===front;
  if(!gate&&!freight&&!auxiliary)return;
  const facing=gate&&(i===front&&code[4]!=='0'||i!==front&&code[4]==='0'&&i===s.second);
  if(!facing&&!freight&&!auxiliary)return;
  const w=f.length;
  const desired=auxiliary||freight?1:code[4]!=='?'&&code[4]!=='0'?Number(code[4]):Math.round(w/3.86);
  const n=clamp(desired,1,Math.max(1,Math.floor(w/2.78)));
  const wide=Math.min(w/n-.39,freight?4.1:3.18);
  for(let j=0;j<n;j++){
    const u=auxiliary?.29*w:freight?(s.door===front&&s.doorU>w*.5?.27:.72)*w:w*(j+.5)/n;
    const l=Math.max(.065,u-wide/2),r=Math.min(w-.065,u+wide/2);
    if(s.door===i&&s.doorU>l-1&&s.doorU<r+1)continue;
    const low=Math.max(...[l,u,r].map(x=>groundAt(c.at,f,x,.12)))+.087;
    const high=Math.min(top-.13,low+(freight?3.33:2.29));
    const col=yardColor(s.enclosure[3])||(auxiliary&&id===508?paint('#317374'):paint(['#765048','#586669','#7b5d4c','#577068','#756f61','#43494a'][(id*17+j*5)%6]));
    plane(c.b,f,l-.06,r+.06,low-.03,high+.074,.038,dark);
    plane(c.b,f,l,r,low,high,.061,col);
    const mid=(l+r)/2;
    plane(c.b,f,mid-.021,mid+.021,low,high,.079,dark);
    c.detail(b=>{
      for(let x=l+.217;x<r-.02;x+=.22)plane(b,f,x,x+.016,low+.05,high-.05,.087,tone(col,.69));
      for(const h of [low+.274,high-.236])for(const x of [l+.02,r-.19])plane(b,f,x,x+.17,h,h+.062,.096,dark);
      block(b,f,mid-.092,mid+.089,low+.857,low+.953,.087,.136,metal);
      if((id+j)%4===1)diamond(b,f,mid,low+1.56,.108,.3,.27,light);
      block(b,f,l-.11,r+.11,high+.078,high+.159,-.01,.252,tone(col,.8));
    });
  }
}
