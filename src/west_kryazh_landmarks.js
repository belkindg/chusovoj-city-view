// Ориентиры на подъезде из Лямино, на развилке у магазина и у поля.
import {block,plane,wallFrame} from './architecture.js';
import {beam} from './plant.js';
import {col,faceAt,skin,window,foundation,label,hippedRoof} from './ne_pol_houses.js';
import {thinObstacle} from './west_kryazh_yards.js';

const steel=col('#59605e'),shadow=col('#433f39'),pale=col('#e1dfd4'),zinc=col('#a9b2b2');
const red=col('#a73831'),blue=col('#245787'),wood=col('#82644c'),rail=col('#585348');

const centre=p=>[(p[0][0]+p[2][0])*.5,(p[0][1]+p[2][1])*.5];
const flat=([x,,z])=>[x,z];
function frame(x,z,y,heading){
  const a=heading*Math.PI/180;
  return wallFrame([x,z],[x+Math.cos(a),z+Math.sin(a)],y);
}
function post(c,x,z,y,h,w,tint){
  beam(c.detail,[x,c.at(x,z)-.17,z],[x,y+h,z],w,w,tint);
}
function busStop(cell,p){
  const c=cell(...p[0]),y=c.at(...centre(p)),f=faceAt(p,0,y),w=f.length,d=faceAt(p,1,y).length;
  const {bottom}=foundation(c.at,p,y);
  block(c.b,f,-.21,w+.21,bottom,.125,-d-.18,.36,col('#a5a297'));
  for(let i=1;i<=3;i++){
    const a=faceAt(p,i,y);
    skin(c.slate,a,0,a.length,.24,2.25,0,zinc,2.31,2.15);
    for(const h of [.28,1.12,2.21])plane(c.detail,a,0,a.length,h,h+.054,-.02,steel);
    thinObstacle(c,p[i],p[(i+1)%4]);
  }
  for(const u of [0,w])for(const a of [-d,0]){
    beam(c.detail,f.point(u,.09,a),f.point(u,a===0?2.54:2.27,a),.074,.074,steel);
  }
  const at=(u,a)=>f.point(u,2.49+a*.125,a);
  c.slate.quad(at(-.18,.49),at(w+.18,.49),at(w+.18,-d-.18),at(-.18,-d-.18),
    col('#727a7b'),[[0,0],[2.67,0],[2.67,1],[0,1]]);
  plane(c.b,f,-.18,w+.18,2.45,2.575,.494,steel);
  for(const v of [0,w])beam(c.detail,at(v,-d-.12),at(v,.47),.073,.082,steel);
  // Slatted timber bench, leaving the aisle along the roadside clear.
  for(const u of [.66,w-.66])block(c.detail,f,u-.044,u+.044,.11,.61,-d+.11,-d+.55,steel);
  for(const z of [.14,.3,.46])block(c.detail,f,.47,w-.47,.564,.638,-d+z,-d+z+.148,wood);
  for(const h of [.79,.96])block(c.detail,f,.47,w-.47,h,h+.145,-d+.056,-d+.159,wood);
  thinObstacle(c,flat(f.point(.46,0,-d+.326)),flat(f.point(w-.46,0,-d+.326)),.62);
  const u=.19,a=.82;
  beam(c.detail,f.point(u,-.17,a),f.point(u,3.04,a),.069,.068,zinc);
  block(c.detail,f,u-.349,u+.349,2.26,3.17,a,a+.047,blue);
  plane(c.detail,f,u-.288,u+.288,2.485,3.124,a+.054,pale);
  plane(c.detail,f,u-.234,u+.234,2.696,2.921,a+.061,shadow);
  for(let i=0;i<4;i++)plane(c.fine,f,u-.208+.109*i,u-.119+.109*i,2.79,2.895,a+.069,pale);
  for(const v of [u-.15,u+.15])plane(c.fine,f,v-.047,v+.047,2.639,2.708,a+.069,shadow);
}

function riverWarning(cell){
  // Перед спуском, с противоположной от павильона стороны. На знаке
  // различимы машина, край берега и две волнистые линии.
  const x=-8331.3,z=796.8,c=cell(x,z),f=frame(x,z,c.at(x,z),73);
  post(c,x,z,c.at(x,z),2.62,.064,pale);
  beam(c.detail,f.point(0,-.06),f.point(0,.31),.071,.071,steel);
  for(const [r,d,paint]of [[.465,.046,zinc],[.448,.057,red],[.364,.068,pale]]){
    c.detail.face(f.point(-r,2.53-r*.54,d),f.point(r,2.53-r*.54,d),f.point(0,2.53+1.17*r,d),paint);
  }
  const mark=(u,h)=>f.point(u,h,.079);
  c.fine.quad(mark(.034,2.36),mark(.3,2.36),mark(.19,2.56),mark(.034,2.56),shadow);
  c.fine.quad(mark(-.105,2.464),mark(.118,2.645),mark(.071,2.7),mark(-.145,2.52),shadow);
  c.fine.quad(mark(-.078,2.567),mark(.024,2.636),mark(-.016,2.694),mark(-.104,2.608),shadow);
  for(const h of [2.38,2.431]){
    const w=i=>mark(.02-.036*i,h+.016*(i%2));
    for(let i=0;i<8;i++)beam(c.fine,w(i),w(i+1),.014,.013,steel);
  }
}

function signs(cell){
  riverWarning(cell);
  // Перед примыканием к шоссе. Со стороны первого дома видна лицевая
  // сторона треугольника, при взгляде с шоссе на Береговую — оборот.
  for(const [x,z,angle]of [[-8349.94,837.28,155],[-8391.6,833.76,245]]){
    const c=cell(x,z),y=c.at(x,z),f=frame(x,z,y,angle);
    post(c,x,z,y,2.74,.057,pale);
    post(c,x,z,y,.638,.062,shadow);
    for(const [r,d,tint]of [[.47,-.045,steel],[.472,.046,red],[.389,.063,pale]]){
      c.detail.face(f.point(-r,2.51+r*.577,d),f.point(r,2.51+r*.577,d),f.point(0,2.51-r*1.155,d),tint);
    }
  }
  // Табличка направления главной дороги и поворотная доска у западной
  // развилки различимы с обеих сторон участка шоссе.
  for(const [x,z,heading]of [[-8267.2,778.25,73],[-8138.7,735.4,49]]){
    const c=cell(x,z),y=c.at(x,z),f=frame(x,z,y,heading);
    post(c,x,z,y,2.82,.069,zinc);
    for(const [r,d,k]of [[.56,.065,steel],[.539,.076,pale],[.4,.087,col('#e7ba44')]]){
      c.detail.quad(f.point(0,2.8-r,d),f.point(r,2.8,d),f.point(0,2.8+r,d),f.point(-r,2.8,d),k);
    }
    if(x>-8200)continue;
    block(c.detail,f,-.36,.36,1.48,2.19,.06,.095,pale);
    plane(c.detail,f,-.034,.034,1.529,2.118,.097,shadow);
    plane(c.detail,f,-.29,.29,1.834,1.864,.099,shadow);
  }
  const x=-8385.7,z=816.8,c=cell(x,z),y=c.at(x,z),f=frame(x,z,y,80);
  for(const u of [-.82,.82])beam(c.detail,f.point(u,-.38),f.point(u,2.48),.078,.079,zinc);
  block(c.detail,f,-1.23,1.23,1.98,2.52,0,.082,pale);
  for(const s of [-1,1])for(const u of [.08,.76]){
    const p=(a,h)=>f.point(s*(u+a),h,.094);
    c.detail.quad(p(0,1.995),p(.25,1.995),p(.48,2.25),p(.233,2.25),red);
    c.detail.quad(p(.233,2.25),p(.48,2.25),p(.25,2.503),p(0,2.503),red);
  }
}

function transformer(cell){
  const x=-8308.2,z=911.6,c=cell(x,z),y=c.at(x,z),f=frame(x,z,y,239);
  for(const u of [-.697,.697])beam(c.detail,f.point(u,-.36),f.point(u,3.81),.113,.146,zinc);
  block(c.b,f,-1.18,1.18,.79,2.65,-.61,.61,col('#dcdedb'));
  block(c.detail,f,-1.221,1.221,2.63,2.73,-.663,.687,zinc);
  for(const u of [-.51,.51]){
    plane(c.detail,f,u-.47,u+.47,.88,2.56,.627,col('#bfc2be'));
    plane(c.detail,f,u-.43,u+.43,.92,2.51,.635,pale);
    for(let j=0;j<4;j++)plane(c.fine,f,u-.29,u+.29,1.03+j*.045,1.049+j*.045,.646,steel);
  }
  for(const u of [-.34,0,.34]){
    beam(c.detail,f.point(u,2.73),f.point(u,3.42),.085,.094,steel);
    for(let j=0;j<3;j++)block(c.fine,f,u-.07,u+.07,3.05+j*.092,3.106+j*.092,-.072,.072,darkInsulator);
  }
  const a=f.point(0,3.57);
  beam(c.detail,f.point(-.69,3.56),f.point(.69,3.56),.095,.074,steel);
  beam(c.detail,a,[-8311.6,c.at(-8311.6,909.3)+6.15,909.3],.033,.033,rail);
  thinObstacle(c,flat(f.point(-1.18,0)),flat(f.point(1.18,0)),1.24);
}
// Синяя кабина таксофона на развилке у магазина. На кадре с Калинина
// виден и светлый шкаф с обратной стороны, и изогнутая передняя кромка.
function telephone(cell){
  const x=-8294.56,z=941.67,c=cell(x,z),h=c.at(x,z),f=frame(x,z,h,226);
  const dark=col('#283542'),shell=col('#315d94'),cap=col('#4274ab');
  beam(c.detail,f.point(-.103,-.18,-.055),f.point(0,1.441),.087,.091,col('#758b86'));
  block(c.detail,f,-.156,.156,1.034,1.571,-.287,-.145,pale);
  block(c.detail,f,-.185,.185,.965,1.654,-.143,-.049,shell);
  const arc=i=>f.point(.243*Math.cos(i*Math.PI/9),1.646+.194*Math.sin(i*Math.PI/9),.325);
  const rear=i=>f.point(.218*Math.cos(i*Math.PI/9),1.646+.179*Math.sin(i*Math.PI/9),-.13);
  for(let i=0;i<9;i++){
    c.detail.quad(arc(i),arc(i+1),rear(i+1),rear(i),cap);
    c.detail.face(f.point(0,1.641,-.13),rear(i),rear(i+1),shell);
  }
  for(const s of [-1,1]){
    const u=.221*s;
    c.detail.quad(f.point(.127*s,.92,0),f.point(.243*s,1.645,.325),
      f.point(u,1.645,-.13),f.point(.128*s,.92,-.135),shell);
    c.fine.quad(f.point(.203*s,1.474,-.071),f.point(.231*s,1.474,.164),
      f.point(.234*s,1.553,.164),f.point(.212*s,1.553,-.071),pale);
  }
  block(c.detail,f,-.146,.149,1.034,1.472,-.056,.041,dark);
  plane(c.fine,f,-.041,.105,1.371,1.451,.044,pale);
  for(let i=0;i<3;i++)for(let j=0;j<4;j++)
    plane(c.fine,f,-.034+.046*i,-.005+.046*i,1.22+j*.032,1.239+j*.032,.046,zinc);
  block(c.fine,f,-.129,-.092,1.197,1.421,.058,.112,col('#232524'));
  for(const v of [1.193,1.424])block(c.fine,f,-.15,-.073,v-.039,v+.017,.039,.119,rail);
  beam(c.fine,f.point(0,1.572,-.214),f.point(0,2.702,-.176),.021,.021,rail);
  thinObstacle(c,flat(f.point(-.138,0)),flat(f.point(.131,0)),.31);
}

const darkInsulator=col('#453f38');

function electricity(cell,lines){
  const seen=new Map();
  for(const [n,line]of lines.entries()){
    const poles=line.map(([x,z],i)=>{
      const c=cell(x,z),y=c.at(x,z);
      const f=frame(x,z,y,75);
      const station=z>2200,brace=station&&!i;
      const key=x+','+z,H=seen.get(key)??(station?7.66:n===1||n===2?7.21:6.92);
      if(!seen.has(key)){
        seen.set(key,H);
        if(brace){
          // Двойная деревянная опора у спуска к 120-му километру.
          for(const side of [-1,1]){
            const a=f.point(side*1.02,0);
            beam(c.detail,[a[0],c.at(a[0],a[2])-.17,a[2]],f.point(.12*side,H+.23),.178,.173,wood);
          }
          beam(c.detail,f.point(-1.44,H-2.9),f.point(1.44,H-2.9),.157,.156,wood);
          beam(c.detail,f.point(-.84,H-1.13),f.point(.84,H-1.13),.119,.115,wood);
        }else{
          post(c,x,z,y,H+.23,.136,i%3===1?zinc:wood);
          if(i%3===0)post(c,x,z,y,1.17,.151,pale);
          if(x===-8329.9){
            const foot=[-8330.72,790.51];
            beam(c.detail,[foot[0],c.at(...foot)-.12,foot[1]],f.point(0,H-.62),.17,.183,zinc);
            beam(c.detail,f.point(0,H-.9),f.point(0,H-.68),.199,.208,steel);
          }
        }
        beam(c.detail,f.point(-.48,H-.1),f.point(.48,H-.1),.079,.078,rail);
        for(const u of [-.35,.35])
          beam(c.fine,f.point(u,H-.11),f.point(u,H+.073),.075,.083,darkInsulator);
      }
      return {c,f,h:H+.04};
    });
    for(let i=1;i<poles.length;i++){
      const a=poles[i-1],b=poles[i],spread=Math.min(.95,Math.hypot(
        line[i][0]-line[i-1][0],line[i][1]-line[i-1][1])*.016);
      for(const u of [-.35,.35]){
        const p=a.f.point(u,a.h),q=b.f.point(u,b.h);
        const wire=(t,y)=>[p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])-4*t*(1-t)*spread+y,p[2]+t*(q[2]-p[2])];
        for(let j=0;j<5;j++){
          const t=j/5,k=t+.2;
          a.c.detail.quad(wire(t,0),wire(k,0),wire(k,.024),wire(t,.024),shadow);
        }
      }
    }
  }
}

function works(cell,plan){
  const c=cell(-8014,869),y=c.at(-8014,869);
  const wall=col('#d1cbb7'),corrugation=col('#a9b2b0');
  for(const [i,p]of plan.works.entries()){
    const {bottom}=foundation(c.at,p,y),height=[6.73,4.51,4.05,2.88][i];
    const f=faceAt(p,0,y);
    for(let k=0;k<4;k++){
      const a=faceAt(p,k,y),w=a.length;
      plane(c.b,a,0,w,bottom,.47,0,col('#7d7971'));
      skin(i===0?c.plaster:c.slate,a,0,w,.47,height,0,i===0?wall:corrugation);
      if((!i&&k===3)||(i===1&&k===1)){
        for(let j=1;j<=6;j++)window(c,a,j*w/7,height-1.91,2.61,1.14,455+j,{trim:zinc,sashes:3});
      }
      if(k===0&&i<=2){
        const n=!i?2:1;
        for(let j=0;j<n;j++){
          const u=w*(j+.5)/n,h=!i?4.61:3.45;
          block(c.b,a,u-2.16,u+2.16,-.15,h+.14,0,.097,steel);
          skin(c.boards,a,u-2,u+2,-.11,h,.103,col(!i?'#888d86':'#727d7f'));
          plane(c.detail,a,u-.035,u+.035,-.06,h,.116,shadow);
          for(const v of [u-.51,u+.48])plane(c.fine,a,v-.027,v+.027,1.12,1.47,.138,steel);
        }
      }
      if(k===2&&i===0)for(let j=0;j<6;j++)window(c,a,2.1+j*3.36,1.57,2.2,1.42,487+j,{trim:zinc,sashes:3});
    }
    if(!i){
      c.polygon(c.b,[p],y+height,col('#44454b'));
      for(let k=0;k<4;k++){
        const a=faceAt(p,k,y);
        block(c.detail,a,0,a.length,height-.11,height+.14,-.059,.074,steel);
      }
      for(const [u,d]of [[8,-7.9],[15.14,-15.8],[6.7,-29.6]]){
        block(c.b,f,u-.44,u+.44,height-.08,height+.93,d-.44,d+.44,zinc);
        block(c.detail,f,u-.62,u+.62,height+.92,height+1.08,d-.62,d+.62,corrugation);
      }
    }else hippedRoof(c,c.polygon,p,y+height,.61,corrugation,'shed',wall,null,{highSide:i===1?3:1});
    c.collision.insert([p]);
  }
  const p=plan.compound,a=c.at(...centre(p));
  for(let i=0;i<4;i++){
    const f=faceAt(p,i,a);
    skin(c.slate,f,0,f.length,-.38,2.42,0,col('#919b9f'));
    if(i===3){
      plane(c.detail,f,.27,1.29,.07,2.27,.043,steel);
      window(c,f,4.33,.96,1.67,1.06,455,{trim:pale});
    }
  }
  c.polygon(c.b,[p],a+2.42,zinc);
  c.collision.insert([p]);
  const aGate=plan.perimeter[0],bGate=plan.perimeter.at(-1),gate=wallFrame(aGate,bGate,c.at(...aGate));
  for(const point of [aGate,bGate])post(c,...point,c.at(...point),2.53,.21,steel);
  label(c,gate,gate.length+1.17,1.62,.12,'1А',1.21,.62);
  for(const [x,z,count] of [[-8036.8,851,3],[-8020.1,820,4],[-7993.2,842.5,3]]){
    const f=frame(x,z,c.at(x,z),7);
    for(let j=0;j<count;j++){
      const u=(j%2)*1.23,v=Math.floor(j/2)*1.39;
      block(c.detail,f,u-.5,u+.5,-.16,.91+.13*(j%2),v,v+1.08,pale);
      plane(c.fine,f,u-.33,u+.33,.46,.51,v+1.1,col('#918379'));
    }
  }
}

export function landmarks(cell,plan){
  busStop(cell,plan.stop);
  signs(cell);
  transformer(cell);
  telephone(cell);
  electricity(cell,plan.poles);
  works(cell,plan);
}
