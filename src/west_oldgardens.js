// Старые сады к северо-востоку от Калино. Две наиболее отчётливые
// крыши на осеннем снимке и на летнем снимке девять лет спустя.
// Положение и пропорции взяты сверху, конструкция и отделка восстановлены
// по типу небольших дощатых дач с холодными сенями в Пермском крае.
import {block,plane,wallFrame} from './architecture.js';
import {beam} from './plant.js';
import {chimney,col,faceAt,foundation,hippedRoof,skin,steps,window as sash} from './ne_pol_houses.js';
import {newtownPane} from './newtown_faces.js';

const faded=col('#968972'), brown=col('#705841'), edge=col('#5c4b3d'), rust=col('#754f3c');
const iron=col('#474843'), zinc=col('#9a9a8a'), glass=col('#364851');
const rails=['#908270','#8f8067','#837969','#746c5c','#8e8476','#807666'].map(col);

function framing(c,p,base,eave,floor,paint,trim,skip=-1){
  for(let i=0;i<4;i++){
    if(i===skip)continue;
    const f=p[i],w=f.length;
    skin(c.plaster,f,0,w,floor,base,0,'#696255');
    skin(c.boards,f,0,w,base,eave,0,paint,2.81,2.66);
    block(c.b,f,-.018,w+.018,base-.107,base+.022,.008,.056,edge);
    block(c.b,f,-.043,w+.043,eave-.134,eave-.036,.016,.086,trim);
    for(const end of [.063,w-.063])
      block(c.detail,f,end-.067,end+.067,base-.04,eave,.026,.069,trim);
  }
}

function pane(c,f,u,y,w,h,trim,seed,depth=0){
  const a=u-.5*w,b=u+.5*w;
  plane(c.b,f,a-.094,b+.094,y-.091,y+h+.1,depth+.012,trim);
  plane(c.b,f,a,b,y,y+h,depth+.026,glass);
  sash(c,f,u,y,w,h,seed,{trim,depth,sashes:w<.72?1:2});
  plane(c.fine,f,a,b,y+h*.66,y+h*.66+.039,depth+.088,trim);
  block(c.fine,f,a-.131,b+.128,y+h+.064,y+h+.116,depth+.021,depth+.138,trim);
}

function entry(c,f,u,base,trim,loft){
  const oak=loft?col('#63574a'):col('#63746a');
  block(c.detail,f,u-.566,u+.566,base-.038,base+2.076,.018,.109,trim);
  skin(c.boards,f,u-.46,u+.46,base,base+1.985,.124,oak,1.72,2.31);
  for(const a of [-.402,-.213,0,.213,.402])
    plane(c.fine,f,u+a,u+a+.013,base,base+1.972,.13,edge);
  if(!loft){
    plane(c.detail,f,u-.382,u+.382,base+1.016,base+1.85,.149,trim);
    newtownPane(c.glass,f,u-.326,u+.326,base+1.072,base+1.798,.16,41,'entry');
    for(const i of [-.115,.115])plane(c.detail,f,u+i-.02,u+i+.02,base+1.07,base+1.8,.171,trim);
  }
  for(const h of [.19,.79]){
    plane(c.detail,f,u-.41,u+.41,base+h,base+h+.069,.155,brown);
    plane(c.fine,f,u+.236,u+.51,base+h+.01,base+h+.049,.161,iron);
  }
  block(c.fine,f,u-.375,u-.341,base+.79,base+1,.133,.219,iron);
  steps(c,f,u,base,1.31,loft?1.47:1.73,{landing:loft?.66:.88,tread:.272,deck:'#64513d',edge:'#968774'});
  if(!loft)return;
  const l=u-.93,r=u+.93;
  c.slate.quad(f.point(l,base+2.46,.044),f.point(r,base+2.46,.044),
    f.point(r,base+2.185,1.145),f.point(l,base+2.185,1.145),col('#687475'));
  for(const a of [l+.088,r-.088]){
    beam(c.detail,f.point(a,base+2.415,.026),f.point(a,base+2.135,1.133),.083,.085,brown);
    beam(c.detail,f.point(a,base+1.778,.025),f.point(a,base+2.175,.852),.074,.074,trim);
  }
  block(c.detail,f,l,r,base+2.087,base+2.189,1.06,1.148,trim);
}

function gardenCottage(c,b){
  const loft=b.custom==='gardenLoft',p=b.p;
  const y=p.reduce((sum,pt)=>sum+c.at(...pt),0)/4;
  const {hi,bottom}=foundation(c.at,p,y);
  const base=Math.max(.335,hi+.134),eave=base+b.height,trim=col(b.trim),paint=col(b.wall);
  const f=faceAt(p,b.front,y),w=f.length,m=w/2,d=faceAt(p,(b.front+1)%4,y).length;
  const point=(u,v,h)=>f.point(u,h,-v);
  const section=(start,end)=>{
    const ring=[[0,start],[w,start],[w,end],[0,end]].map(([a,b])=>{
      const [x,,z]=point(a,b,0);
      return [x,z];
    });
    const walls=ring.map((_,i)=>faceAt(ring,i,y));
    return {ring,walls};
  };
  const porch=loft?0:1.74,main=section(porch,d),walls=main.walls;
  framing(c,walls,base,eave,bottom,paint,trim,loft?-1:0);
  const gable=loft?walls[0]:walls[1],span=gable.length,peak=span/2;
  hippedRoof(c,c.polygon,main.ring,y+eave,b.rise,col(b.roof),'gable',paint,
    [gable.nx,gable.nz,'across'],{edgeFaces:true});
  for(const wall of [gable,walls[loft?2:3]]){
    for(let i=.109;i<span;i+=.187){
      const h=eave+b.rise*(1-Math.abs(i-peak)/(peak+.291));
      plane(c.fine,wall,i-.008,i+.008,eave,h-.023,.302,edge);
    }
    for(const a of [-.29,span+.29]){
      beam(c.detail,wall.point(a,eave,.328),wall.point(peak,eave+b.rise,.328),.115,.124,trim);
      beam(c.fine,wall.point(a,eave-.072,.357),wall.point(peak,eave+b.rise-.072,.357),.05,.052,brown);
    }
    block(c.detail,wall,-.24,span+.24,eave-.111,eave+.031,.214,.351,trim);
    pane(c,wall,peak,eave+.39,loft?.798:.646,loft?.886:.733,trim,91,.302);
  }
  if(loft){
    for(const u of [1.058,w-1.058]){
      pane(c,f,u,base+.768,.912,1.164,trim,13+Math.floor(u));
      for(const side of [-1,1]){
        const a=u+side*.796;
        skin(c.boards,f,a-.187,a+.187,base+.726,base+1.974,.094,paint);
        for(const t of [.879,1.762])
          block(c.fine,f,a-.196,a+.196,base+t,base+t+.054,.086,.137,edge);
      }
    }
  }else{
    const bay=section(0,porch),green=col('#738677'),top=base+2.419;
    framing(c,bay.walls,base,top,bottom,green,trim,2);
    for(let i=0;i<6;i++){
      const x=i<3?.76+1.076*i:w-.76-1.076*(i-3);
      pane(c,f,x,base+.743,.862,1.302,trim,37+i);
      for(const sign of [-1,1]){
        const u=x+sign*.527;
        block(c.detail,f,u-.041,u+.041,base+.043,top-.036,.049,.119,trim);
      }
    }
    for(const i of [1,3]){
      const wall=bay.walls[i];
      pane(c,wall,porch*.5,base+.816,1.06,1.14,trim,68+i);
      c.boards.face(point(i===1?w:0,0,top-.04),point(i===1?w:0,porch,top-.04),
        point(i===1?w:0,porch,eave-.03),green);
    }
    const a=point(-.238,-.34,top),b=point(w+.238,-.34,top);
    c.slate.quad(a,b,point(w+.238,porch+.1,eave-.027),point(-.238,porch+.1,eave-.027),
      col('#a9b6ae'),[[0,0],[3.5,0],[3.5,.82],[0,.82]]);
    beam(c.b,a,b,.108,.119,brown);
    for(let i=.217;i<w;i+=1.16)
      beam(c.fine,point(i,-.34,top+.022),point(i,porch,eave-.016),.025,.022,zinc);
  }
  entry(c,f,m,base,trim,loft);
  for(const i of [1,3]){
    const wall=walls[i];
    for(const share of [.25,.71])pane(c,wall,wall.length*share,base+.818,.838,1.073,trim,7*i+Math.round(share*20));
  }
  for(const u of [w*.25,w*.73])pane(c,walls[2],u,base+.888,.725,.947,trim,54+Math.floor(u));
  chimney(c,f,loft?m-.71:w*.68,eave+.94,loft?-4.12:-4.03,loft?1.33:1.48,'#826455');
}

// Пожелтевшие торцы, прогибы и отдельные пропущенные доски вдоль грядок.
function pickets(c,points,top){
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],f=wallFrame(a,b,0);
    const seed=Math.floor(Math.abs(a[0]*17+a[1]*3));
    const count=Math.ceil(f.length/2.28);
    function at(u,h,d=0){
      const [x,,z]=f.point(u,0,d);
      return [x,c.at(x,z)+h,z];
    }
    let prev;
    for(let j=0;j<=count;j++){
      const x=f.length*j/count,tilt=.065*Math.sin(j+seed),offset=.082*Math.cos(7*j+seed);
      const here=h=>at(x+h*tilt,h+offset);
      if(j||i===1)beam(c.detail,here(-.194),here(top+.108),.092,.101,edge);
      if(j)for(const v of [.212,.731])beam(c.detail,prev(v),here(v),.061,.071,brown);
      prev=here;
    }
    for(let j=0,u=.088;u<f.length-.052;u+=.176,j++){
      if((j+seed)%16===1||(j+seed)%29===3)continue;
      const x=u+.138*Math.sin(.292*j+i+seed);
      const h=top+.073*Math.cos(j+seed)-.148*Math.abs(Math.sin(.18*j+seed));
      const tone=rails[(j*5+seed)%rails.length];
      c.detail.quad(at(u-.054,.028,.048),at(u+.054,.015,.048),at(x+.054,h,.052),at(x-.054,h,.052),tone);
      c.fine.face(at(x-.054,h,.052),at(x+.054,h,.052),at(x+.014,h+.057,.052),tone);
    }
  }
}

function coldFrame(c,ring){
  const along=wallFrame(ring[0],ring[1],0),depth=wallFrame(ring[1],ring[2],0).length;
  const w=along.length;
  function p(u,v,h){
    const [x,,z]=along.point(u,0,-v);
    return [x,c.at(x,z)+h,z];
  }
  // Старые невысокие короба и оставшиеся дуги. Не образуют препятствия
  // на тропе, все короба стоят внутри полос грядок.
  const v1=Math.min(depth-.28,6.65),u0=.38,u1=Math.min(w-.34,1.88);
  const n=Math.ceil(v1/1.36);
  for(const u of [u0,u1]){
    for(let i=0;i<n;i++){
      const start=.31+(v1-.31)*i/n,end=.31+(v1-.31)*(i+1)/n;
      beam(c.detail,p(u,start,.115),p(u,end,.115),.08,.192,i%3?brown:faded);
      beam(c.fine,p(u,start,-.092),p(u,start,.236),.056,.059,edge);
    }
  }
  for(const v of [.31,v1])beam(c.detail,p(u0,v,.115),p(u1,v,.115),.081,.189,faded);
  for(let i=0;i<n;i++){
    if(i===2)continue;
    const v=.41+(v1-.71)*i/(n-1);
    let last;
    for(let j=0;j<=6;j++){
      const theta=j*Math.PI/6,u=(u0+u1)*.5+(u1-u0)*.5*Math.cos(theta);
      const next=p(u,v+.164*Math.sin(i+theta),.156+(.53+.07*Math.sin(i))*Math.sin(theta));
      if(j)beam(c.fine,last,next,.023,.024,i%2?rust:zinc);
      last=next;
    }
  }
}

export function detail(cell,ground,context,plan){
  for(const b of plan.buildings)if(b.custom)gardenCottage(cell(...b.p[0]),b);
  for(const [type,p,top]of plan.fences)if(type==='custom')pickets(cell(...p[0]),p,top);
  for(const [type,p]of plan.plots)if(type==='beds'&&p.length===4)coldFrame(cell(...p[0]),p);
  // В foliagePatch у низких яблонь тип 5. Развилки дорисованы под
  // нижней кромкой округлой кроны. Положение и сезон листвы задаёт карта.
  for(const [x,z,h,kind,seed]of plan.trees){
    if(kind!==5)continue;
    const c=cell(x,z),y=c.at(x,z);
    for(const delta of [0,2.14,4.32]){
      const a=seed*.83+delta,u=Math.cos(a)*h,v=Math.sin(a)*h;
      const elbow=[x+u*.09,y+h*.245,z+v*.09];
      beam(c.fine,[x,y+h*.166,z],elbow,.093,.103,edge);
      beam(c.fine,elbow,[x+u*.181,y+h*.416,z+v*.181],.068,.076,brown);
    }
  }
}
