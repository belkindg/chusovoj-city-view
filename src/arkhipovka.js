// Архиповка в долине ручья и Архиповские Бараки выше по Чусовой.
// Обмеры сняты в городских координатах. Положение крыш, огородов, улиц,
// площадок и ручья — по плану и снимкам. Внутренние ограды приближённые.
import plots from './arkhipovka.json';
import {villageBatches} from './ne_pol.js';
import {ribbon,trace} from './ne_pol_ground.js';
import {paint,tone} from './newtown_forms.js';
import {drapePolygon} from './works.js';
import {wallFrame,block,plane} from './architecture.js';
import {lettering} from './old_materials.js';
import {beam} from './plant.js';

const pairs=flat=>Array.from({length:flat.length/2},(_,j)=>[flat[2*j],flat[2*j+1]]);
// The clipper expects counter-clockwise convex rings.
export const valleyMasks=plots.masks.map(v=>pairs(v).reverse());

export function prepareValley(data){
  const byEnds=new Map(plots.edit.map(([key,w,line])=>[key.join(','),[w,line]]));
  for(const road of data.roads){
    const p=road[5];
    const change=byEnds.get([p[0],p[1],p[2],p[3],p.at(-2),p.at(-1)].join(','));
    if(!change)continue;
    road[1]=change[0];
    if(change[1])road[5]=change[1];
  }
  const gone=new Set(plots.remove.map(v=>v.join(',')));
  data.fences=data.fences.filter(v=>!gone.has(v[3].join(',')));
  data.fences.push(...plots.fences);
  data.buildings.push(...plots.homes);
  data.streetLamps=data.streetLamps.filter(([x,z])=>!(Math.abs(x-2933.71)<.1&&Math.abs(z-622.92)<.1));
}

const gravel=paint('#b9ab90'),dust=paint('#a4997d'),edge=paint('#99916a');
const grass=paint('#878550'),rut=paint('#ac9775'),grit=paint('#aa9a7e');
const steel=paint('#495054'),zinc=paint('#a5a59a'),iron=paint('#716452'),ceramic=paint('#596055');
const tar=paint('#757671'),worn=paint('#89867a'),line=paint('#ded9bf');
const stone=paint('#8f8777'),sand=paint('#af9e83'),concrete=paint('#b9b29f');

function lanes(c){
  for(const [type,loops] of plots.drapes){
    const bitumen=type==='turn',b=bitumen?c.street:c.loose;
    const ink={pad:concrete,base:stone,turn:tar,bed:paint('#887846'),yard:grit}[type];
    drapePolygon(b,c.at,pairs(loops[0]),ink,bitumen?.101:type==='pad'?.077:.034,1.89);
  }
  for(const [w,type,flat]of plots.roads){
    const pts=pairs(flat),r=w/2,rows=trace(pts,1.02),narrow=type==='e';
    const strip=(batch,start,end,fill,y=.08)=>{
      const count=Math.max(1,Math.ceil((end-start)/1.28));
      ribbon(batch,c.at,rows,Array.from({length:count+1},(_,i)=>start+(end-start)*i/count),y,fill);
    };
    if(narrow){
      strip(c.loose,-r,r,dust,.051);
      continue;
    }
    const tarmac=type==='m',firm=type==='g',track=Math.min(r*.623,.832);
    if(tarmac){
      strip(c.street,-r,r,tar,.094);
      // Broken divider ends at the approach to the turning circle.
      for(let j=1;j+1<rows.length;j++){
        const a=rows[j-1],d=rows[j];
        if(a.x>2922||a.s%7>3.2)continue;
        ribbon(c.fine,c.at,[a,d],[-.052,.052],.131,line);
      }
    }else{
      const a=track-(firm?.28:.23),b=track+(firm?.32:.24);
      strip(c.loose,-a,a,firm?gravel:grass);
      for(const side of [-1,1]){
        strip(c.loose,...(side>0?[a,b]:[-b,-a]),firm?grit:rut);
        strip(c.loose,...(side>0?[b,r]:[-r,-b]),firm?gravel:dust);
      }
    }
    const outer=r+(w>4?.43:.196);
    for(const side of [-1,1])strip(c.loose,...(side>0?[r,outer]:[-outer,-r]),tarmac?worn:edge,tarmac?.094:.08);
  }
}

function helipad(c){
  const p=plots.pad,dx=p[1][0]-p[0][0],dz=p[1][1]-p[0][1],a=Math.atan2(dz,dx);
  const x=p.reduce((t,v)=>t+v[0]/4,0),z=p.reduce((t,v)=>t+v[1]/4,0);
  const place=(s,t)=>{
    const X=x+Math.cos(a)*s-Math.sin(a)*t,Z=z+Math.sin(a)*s+Math.cos(a)*t;
    return [X,c.at(X,Z)+.113,Z];
  };
  for(const [r,d]of [[5.21,.4],[4.12,.48]]){
    const at=(i,R)=>place(R*Math.cos(i*Math.PI/24),R*Math.sin(i*Math.PI/24));
    for(let i=0;i<48;i++)c.b.quad(at(i,r),at(i+1,r),at(i+1,r+d),at(i,r+d),line);
  }
  const bar=(l,r,z,q,ink)=>c.b.quad(place(l,z),place(l,q),place(r,q),place(r,z),ink);
  for(const s of [-1,1]){
    bar(-2.32,2.32,s*1.47-.36,s*1.47+.36,line);
    bar(-7.35,7.35,s*7.32-.132,s*7.32+.132,line);
    bar(s*7.23-.13,s*7.23+.13,-7.32,7.32,line);
  }
  bar(-.33,.33,-1.19,1.19,line);
}

// The ochre bank is an exposed strip between the measured water level and
// the newly carved ground. A single ribbon would cover the culvert crowns.
function brook(cell){
  const rush=['#80904e','#6f8041','#8c9258','#697b4b'].map(paint);
  const deep=paint('#527877'),shallow=paint('#6c8880'),foam=paint('#9eaf9f');
  let last=null,inside=false;
  for(let i=0;i<plots.stream.length;i++){
    const [x,z,y,w,nx,nz,bore]=plots.stream[i],c=cell(x,z);
    const pt=(q,h=0)=>[x+q*nx,y+h,z+q*nz];
    const side=(s,offset)=>{
      const q=w*s+offset*s,X=x+nx*q,Z=z+nz*q;
      return [X,Math.max(y-.036,c.at(X,Z)+.038),Z];
    };
    if(bore){
      if(!inside&&i>30)mouth(c,x,z,y,w,nx,nz,1);
      last=null;inside=true;continue;
    }
    if(inside&&i>30)mouth(c,x,z,y,w,nx,nz,-1);
    inside=false;
    const row=[side(-1,1.23),side(-1,.58),pt(-w*1.04),pt(-w*.7),pt(w*.7),pt(w*1.04),side(1,.58),side(1,1.23)];
    if(last){
      for(let j=1;j<row.length;j++){
        const shade=[null,earth(i),sand,shallow,deep,shallow,sand,earth(i+29)][j];
        c.b.quad(last[j-1],last[j],row[j],row[j-1],shade);
      }
      if(i%6===1){
        const k=Math.cos(i*1.5)*w*.56;
        beam(c.fine,pt(k,.015),[x+k*nx-nz*.37,y+.021,z+k*nz+nx*.37],.034,.012,foam);
      }
    }
    if((i%7<2||i%11===1)&&!spans.some(([u,v,r,t,w])=>Math.hypot(x-(u+r)/2,z-(v+t)/2)<w/2+1)){
      const sign=Math.sin(i*.41)>.06?1:-1;
      const q=sign*(w+.36+.28*Math.sin(2.76*i)),a=x+q*nx,b=z+q*nz,h=c.at(a,b);
      if(h>y-.35&&h<y+1.65)for(let j=0;j<8;j++){
        const d=i*1.31+j*2.39,dx=Math.cos(d),dz=Math.sin(d);
        const X=a+.31*dx,Z=b+.31*dz,Y=Math.max(c.at(X,Z)+.026,y-.09);
        const tip=[X+dx*.19,Y+.26+.16*Math.sin(2*d),Z+dz*.19];
        c.fine.quad([X-.051*dz,Y-.11,Z+.051*dx],[X+.051*dz,Y-.11,Z-.051*dx],
          [tip[0]+.011*dz,tip[1],tip[2]-.011*dx],tip,rush[(i+j)%4]);
      }
    }
    if(i%3===0){
      const side=i%2?1:-1,p=pt(side*(w+.1+.37*Math.sin(i*4)));
      p[1]=Math.max(y-.033,c.at(p[0],p[2])+.04);
      if(p[1]<y+.88&&p[1]>y-.25){
        const l=.088+.063*(1+Math.sin(.51*i));
        beam(c.detail,[p[0]-l,p[1],p[2]],[p[0]+l,p[1]+.021,p[2]+l*.6],l*1.4,l*1.12,earth(i*43));
      }
    }
    last=row;
  }
}
const silts=['#9b9079','#897e66','#8f866e','#978972','#92876e'].map(paint);
function earth(i){return silts[Math.floor(i/4)%5]}
function mouth(c,x,z,y,w,nx,nz,s){
  const f=wallFrame([x,z],[x+nx*s,z+nz*s],y);
  const d=w+.27;
  for(const i of [-1,1]){
    const q=i*(d+.21);
    block(c.b,f,q-.21,q+.21,-.51,.94,-.69,.42,stone);
    block(c.b,f,q-.28,q+.28,.93,1.05,-.72,.49,concrete);
  }
  block(c.b,f,-d,d,.78,1.05,-.71,.41,stone);
  plane(c.b,f,-d,d,-.22,.82,.18,paint('#242820'));
}


// Shelter at the east end of the loop. The low sheet-metal back and bench
// face the incoming lane. The sign and route numbers come from bus_sites.
function terminus(c){
  const x=2942.05,z=623.7,y=c.at(x,z),f=wallFrame([x,z],[x+.139,z-.99],y);
  const blue=paint('#23689c'),trim=paint('#4684ab'),white=paint('#e4e6dc');
  const panel=paint('#bdbbb1'),oak=paint('#866744');
  const box=(l,r,b,t,q,v,col)=>block(c.b,f,l,r,b,t,q,v,col);
  box(-2.52,2.52,-.23,.112,-1.19,1.46,stone);
  box(-2.37,2.37,.114,2.644,-1.02,-.89,panel);
  for(const side of [-1,1]){
    const u=side*2.228;
    box(u-.078,u+.078,.12,2.716,-1.07,1.136,blue);
    for(const q of [-1,.99])box(u-.089,u+.089,.1,2.786,q-.085,q+.085,trim);
  }
  box(-2.41,2.41,2.65,2.826,-1.22,1.31,blue);
  box(-2.47,2.47,2.81,2.924,-1.27,1.36,trim);
  box(-2.48,2.48,2.904,2.946,-1.29,1.38,white);
  for(const u of [-1.8,0,1.8])box(u-.056,u+.056,.11,.571,-.594,-.23,blue);
  for(let j=0;j<3;j++)box(-2.01,2.01,.516,.592,-.62+j*.155,-.478+j*.155,oak);
  for(let j=0;j<2;j++)plane(c.detail,f,1.11,1.527,1.26+j*.32,1.545+j*.32,-.875,white);
  plane(c.b,f,-1.19,1.19,2.28,2.59,-.875,blue);
  lettering(c.letters,f,'АРХИПОВКА',0,2.436,-.856,2.19,.226);
  const solid=(u,v,w,e)=>{
    const p=(s,q)=>{const r=f.point(s,0,q);return [r[0],r[2]]};
    c.collision.insert([[p(u,w),p(v,w),p(v,e),p(u,e)]]);
  };
  solid(-2.37,2.37,-1.04,-.27);
  for(const s of [-2.23,2.23])solid(s-.076,s+.076,-1.01,1.11);
}

export function valleyMesh(ground,scene,ctx){
  const {cell,finish}=villageBatches(ground,scene,ctx,'Архиповка и Седова');
  lanes(cell(3030,420));
  approach(cell);
  const spans=streamCrossings(cell);
  brook(cell);
  terminus(cell(2942,624));
  helipad(cell(5560,3405));
  return {spans,update:finish()};
}


const spans=[
  [2902,-717.3,2907.4,-717.1,3.54],
  [2892,-591,2890.1,-580.4,2.46,true],
  [2921.2,-468.7,2929.7,-461,2.4,true],
  [3031.3,-163.6,3022.7,-161.2,1.49,true],
  [3018.8,561,3033.1,557.7,4.4],
  [3038.4,618.7,3027.6,628.6,4.33],
  [2888.5,752.4,2889.9,760.9,4.47],
];
export function valleySpan(flat){
  return spans.some(([x,z])=>x===flat[0]&&z===flat[1]);
}
function streamCrossings(cell){
  const deck=paint('#94806a'),plank=paint('#715c4a'),painted=paint('#63736d');
  return spans.map(([x,z,u,v,w,foot])=>{
    const c=cell(x,z),b=c.b,a=[x,z],r=[u,v],len=Math.hypot(u-x,v-z);
    const dx=(u-x)/len,dz=(v-z)/len;
    const lo=c.at(x,z)+.089,hi=c.at(u,v)+.089;
    const level=t=>lo+(hi-lo)*t/len;
    const P=(t,q,h)=>[x+dx*t-dz*q,level(t)+h,z+dz*t+dx*q];
    const half=w/2;
    const u0=(X,Z)=>(X-x)*dx+(Z-z)*dz;
    const ink=foot?plank:concrete;
    for(const side of [-1,1]){
      const q=side*(half-.085);
      beam(b,P(0,q,-.16),P(len,q,-.16),.215,.33,ink);
      beam(b,P(0,q,.061),P(len,q,.061),.124,.14,foot?plank:stone);
      beam(b,P(0,q,.98),P(len,q,.98),.085,.085,painted);
      for(const t of [.37,.67])beam(c.detail,P(0,q,t),P(len,q,t),.045,.054,steel);
      const parts=Math.ceil(len/(foot?1.8:2.2));
      for(let i=0;i<=parts;i++){
        const t=len*i/parts;
        beam(b,P(t,q,0),P(t,q,1.02),.081,.086,painted);
      }
      beam(b,P(0,q*.61,-.23),P(len,q*.61,-.23),.193,.296,steel);
    }
    for(const t of [0,len]){
      const s=t===0?1:-1;
      const pos=P(t+s*.93,0,0);
      const bottom=c.at(pos[0],pos[2])-level(t)-.4;
      const solid=Math.min(bottom,-.65);
      beam(b,P(t+s*.49,-half,(solid-.13)/2),P(t+s*.49,half,(solid-.13)/2),1.06,-solid-.13,stone);
      beam(b,P(t+s*.49,-half-.14,-.136),P(t+s*.49,half+.14,-.136),1.16,.192,ink);
      for(const q of [-half,half]){
        beam(b,P(t-s*.58,q,-.27),P(t+s*.92,q,-.37),.176,.73,ink);
      }
    }
    const k=foot?Math.ceil(len/.21):1;
    for(let i=0;i<k;i++){
      const t=i/k*len,e=(i+1)/k*len;
      b.quad(P(t,-half,0),P(t,half,0),P(e,half,0),P(e,-half,0),foot?tone(deck,.85+.038*(i*7%9)):grit);
      if(foot)beam(c.detail,P(t,-half,.003),P(t,half,.003),.012,.012,plank);
    }
    return {
      a,b:r,width:w,length:len,lift:0,
      contains(X,Z){
        const t=u0(X,Z);
        return t>=0&&t<=len&&Math.abs((Z-z)*dx-(X-x)*dz)<half+.036;
      },
      heightAt:(X,Z)=>level(u0(X,Z)),
    };
  });
}

function approach(cell){
  // Concrete slab enclosure on the rail side. Stop at the access gate,
  // before the turnaround, preserving the openings into the service yard.
  const axis=trace([[2530.2,628],[2557.6,637.7],[2574,642.9],[2592.2,647.7],[2613.7,651.9],[2635.2,656.3],
    [2659.2,659.9],[2677.7,662.1],[2700.7,664.4],[2720.5,665.2],[2739.8,664.8],[2757.3,664.2],[2772.6,662.8],
    [2787.6,661.2],[2799.3,658.8],[2809.5,656.3],[2822,653.1],[2839.5,648.5],[2887.8,633.4],[2905.7,628.3]],3.56);
  const posts=axis.map(({x,z,nx,nz})=>{
    const c=cell(x,z),X=x-nx*5.12,Z=z-nz*5.12;
    return [X,c.at(X,Z),Z];
  });
  const grey=paint('#988f80'),cap=paint('#afa796');
  for(let i=1;i<posts.length;i++){
    const [x,y,z]=posts[i-1],[X,Y,Z]=posts[i];
    if(X>2550&&x<2559||X>2597&&x<2603||X>2736&&x<2744)continue;
    const c=cell(x,z),f=wallFrame([x,z],[X,Z],0),n=f.length;
    const top=Math.max(y,Y)+2.01;
    block(c.b,f,0,n,Math.min(y,Y)-.23,top,-.085,.085,tone(grey,.965+.018*(i%5)));
    block(c.b,f,-.016,n+.016,top-.43,top-.34,-.15,.15,stone);
    block(c.b,f,-.016,n+.016,top-.063,top+.021,-.126,.126,cap);
    block(c.b,f,-.107,.107,y-.11,top+.075,-.14,.14,stone);
    for(let h=0;h<2;h++)plane(c.detail,f,.14,n-.148,top-1.68+h*.71,top-1.653+h*.71,.099,stone);
  }
  // Pair of blue metal refuse bins visible to the left of the shelter.
  const c=cell(2944,621),b=c.detail;
  for(const x of [2943.94,2945.62]){
    const z=620.76-(x-2944)*.28,f=wallFrame([x,z],[x+1,z-.29],c.at(x,z));
    block(b,f,-.65,.65,.09,1.03,-.46,.46,paint('#516e80'));
    block(b,f,-.71,.71,.97,1.075,-.52,.52,zinc);
    block(b,f,-.62,.62,1.06,1.08,-.38,.4,steel);
    for(const q of [-.48,.48])block(b,f,q-.045,q+.045,-.12,.13,-.35,.35,steel);
  }
}
