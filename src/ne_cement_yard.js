import {metric} from './plant_finish.js';
import {lanes, local, buildings, cabins as huts, point as p, area} from './ne_cement_site.js';
import {col, concrete, newCast, deck, iron, zinc, rail, dark, teal, cream, windowGlass, tau, up} from './ne_cement_model.js';

const gravel=col('#a89478'), road=col('#baa384'), track=col('#c1ab90');
const earth=col('#968369'), scraped=col('#a08a70'), stock=col('#928579'), hard=col('#837f77');
const inside=(u,v,a,b,c,d)=>u>=a && u<=c && v>=b && v<=d;
function soil(u,v) {
  if (inside(u,v,-296,-112,206,264) && (u>-157 || v<248)) {
    if (inside(u,v,83,-107,190,-6) || inside(u,v,-125,-73,-55,-36)) return hard;
    if (inside(u,v,-179,-41,49,14) || inside(u,v,-267,2,-213,47) || inside(u,v,-141,180,-96,249)
      || inside(u,v,-85,138,-36,238) || inside(u,v,-52,39,-3,69)
      || Math.hypot(u-94,v-200)<47 || inside(u,v,24,80,52,114)) return stock;
    if (inside(u,v,-267,-70,-118,64) || inside(u,v,-268,108,-204,184)
      || inside(u,v,-198,112,-145,159) || inside(u,v,-99,103,-81,163)) return earth;
    return scraped;
  }
  if (inside(u,v,-460,-88,-290,-30) || inside(u,v,-397,-38,-280,4)
    || inside(u,v,-358,-13,-285,18) || inside(u,v,-308,17,-277,239)) return earth;
  if (inside(u,v,-51,-369,191,-185) || inside(u,v,181,-178,203,-105)
    || inside(u,v,98,-194,184,-174)) return stock;
  if (Math.hypot((u+394)/56,(v+158)/53)<1) return earth;
}

// Закругления по внутренним узлам дорожной оси, без изменения точек примыкания.
function rounded(nodes,width) {
  const result=[nodes[0]];
  for(let i=1;i<nodes.length-1;i++) {
    const [u,v]=nodes[i];
    const tangent=([x,z])=>{
      const t=Math.min(.44,1.32*width/Math.hypot(x-u,z-v));
      return [(x-u)*t,(z-v)*t];
    };
    const [a,b]=tangent(nodes[i-1]),[c,d]=tangent(nodes[i+1]);
    for(let k=0;k<=5;k++) {
      const t=k/5, p=(1-t)**2, q=t*t;
      result.push([u+p*a+q*c,v+p*b+q*d]);
    }
  }
  result.push(nodes[nodes.length-1]);
  return result;
}
function yardSurface(s,data,ground,bridges) {
  // Треугольники покрытия повторяют диагональ каждой ячейки планировки.
  const [x0,z0]=data.terrain.min, step=data.terrain.step/Math.ceil(data.terrain.step/4.5);
  const start=(a,b)=>b+step*Math.floor((a-b)/step);
  const paint=(x,z)=>soil(...local(x,z));
  const uv=([x,,z])=>metric('pavement',x-13650,z+4180);
  const face=(a,b,c,fill)=>s.batch.face(a,b,c,fill,[uv(a),uv(b),uv(c)]);
  const corner=(x,z)=>({x,z,fill:paint(x,z)});
  function edge(a,b) {
    // Вычисляем границу каждого покрытия на общем ребре в одном направлении.
    if (a.x>b.x || a.x===b.x && a.z>b.z) return edge(b,a);
    let lo=0,hi=1;
    for(let k=0;k<7;k++) {
      const t=(lo+hi)/2;
      if(paint(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t)===a.fill) lo=t;
      else hi=t;
    }
    return a.pt.map((x,i)=>x+(b.pt[i]-x)*(lo+hi)/2);
  }
  function cut(a,b,c) {
    if(!a.fill&&!b.fill&&!c.fill) return;
    for(const item of [a,b,c]) item.pt??=[item.x,ground.heightAt(item.x,item.z)+.036,item.z];
    if (a.fill===b.fill && a.fill===c.fill) return face(a.pt,b.pt,c.pt,a.fill);
    if (b.fill===c.fill || a.fill===b.fill || a.fill===c.fill) {
      if (a.fill===b.fill) [a,b,c]=[c,a,b];
      else if(a.fill===c.fill) [a,b,c]=[b,c,a];
      const x=edge(a,b),z=edge(a,c);
      if(a.fill) face(a.pt,x,z,a.fill);
      if(b.fill) {face(b.pt,c.pt,z,b.fill);face(b.pt,z,x,b.fill)}
      return;
    }
    const ring=[a,b,c], mid=a.pt.map((x,i)=>(x+b.pt[i]+c.pt[i])/3);
    const edges=[edge(a,b),edge(b,c),edge(c,a)];
    for(let i=0;i<3;i++) if(ring[i].fill) {
      face(ring[i].pt,edges[i],mid,ring[i].fill);
      face(ring[i].pt,mid,edges[(i+2)%3],ring[i].fill);
    }
  }
  const row=x=>{
    const cells=[];
    for(let z=start(-4695,z0);z<=-3820;z+=step) cells.push(corner(x,z));
    return cells;
  };
  let prev=row(start(13083,x0));
  for(let x=start(13083,x0)+step;x<=14071;x+=step) {
    const next=row(x);
    for(let i=1;i<next.length;i++) {
      cut(prev[i-1],prev[i],next[i-1]);
      cut(next[i-1],prev[i],next[i]);
    }
    prev=next;
  }
  const strips=[];
  for(let k=0;k<lanes.length;k++) {
    const [width,line]=lanes[k], sections=[],path=rounded(line,width);
    const lift=.105+(k%6)*.008;
    for(let i=1;i<path.length;i++) {
      const [u,v]=path[i-1], [r,b]=path[i];
      const length=Math.hypot(r-u,b-v);
      const n=Math.ceil(length/2.67);
      strips.push({u,v,x:(r-u)/length,z:(b-v)/length,length,width,lift});
      for(let j=0;j<n;j++) sections.push([u+(r-u)*j/n,v+(b-v)*j/n]);
    }
    sections.push(path[path.length-1]);
    let prev;
    for(let i=0;i<sections.length;i++) {
      const [u,v]=sections[i], [a,b]=sections[Math.max(0,i-1)], [c,d]=sections[Math.min(i+1,sections.length-1)];
      const len=Math.hypot(d-b,c-a);
      // Широкие скругления примыканий видны на обоих въездах с дороги.
      const flare=k<2 ? Math.max(0,1-(u-line[0][0])/15)**2 : 0;
      const next=[-.57,-.43,-.23,.23,.43,.57].map((offset,j)=>{
        const half=offset*(width+flare*12.5);
        const x=u+half*(d-b)/len,z=v-half*(c-a)/len;
        return [x,z,s.at(x,z)+lift-(j===0||j===5?.026:0)];
      });
      if (prev) for(let j=0;j<5;j++) {
        const fill=j===0||j===4?gravel:j===2?road:track;
        s.surface([prev[j],next[j],next[j+1],prev[j+1]],fill);
      }
      prev=next;
    }
  }
  walkingSurface(strips,ground,bridges);
}

function walkingSurface(strips,ground,bridges) {
  // Верх щебня на обоих въездах стыкуется с поверхностью дороги в ne_roads.
  // Проверка нужна и для шага от дороги к воротам, и на обратном пути.
  let lastX,lastZ,rise;
  function cover(x,z) {
    if (x===lastX && z===lastZ) return rise;
    lastX=x;lastZ=z;rise=0;
    if (x<13080 || x>14090 || z< -4700 || z> -3810) return 0;
    const [u,v]=local(x,z);
    if (soil(u,v)) rise=.036;
    for(const segment of strips) {
      const dx=u-segment.u,dz=v-segment.v;
      if(Math.abs(dx)>segment.length+6 || Math.abs(dz)>segment.length+6) continue;
      const t=Math.min(segment.length,Math.max(0,dx*segment.x+dz*segment.z));
      const r=Math.hypot(dx-segment.x*t,dz-segment.z*t)/segment.width;
      if (r<=.57) rise=Math.max(rise,segment.lift-.026*Math.max(0,(r-.43)/.14));
    }
    return rise;
  }
  bridges.push({lift:0,contains:(x,z)=>cover(x,z)>0,heightAt:(x,z)=>ground.heightAt(x,z)+cover(x,z)});
}

// Штабеля инертного материала и выемки вдоль грунтового отвода на снимке.
function heaps(s) {
  const {batch,at}=s;
  function heap(u,v,w,d,h,color,offset) {
    const n=18;
    s.oval(u,v,w*.9,d*.9);
    const rim=(i,q,dy)=>{
      const t=tau*i/n, r=q*(1+.116*Math.sin(t*5+offset));
      const a=u+w*(r*Math.cos(t)+(1-q)*.066),b=v+d*(r*Math.sin(t)+(1-q)*.07);
      return [a,b,at(a,b)+h*dy*(1+.035*Math.sin(t*3+offset))-.14];
    };
    const lower=col(color), upper=lower.clone().multiplyScalar(1.12);
    for(let i=0;i<n;i++) {
      const a=rim(i,1,0), b=rim(i+1,1,0), c=rim(i+1,.52,.79), d=rim(i,.52,.79);
      s.surface([a,b,c,d],lower);
      s.surface([d,c,rim(i+1,.24,1),rim(i,.24,1)],upper);
      const r=rim(i,.24,1),t=rim(i+1,.24,1);
      batch.face(p(...r),p(...t),p(u,v,at(u,v)+h*1.03),upper,[metric('pavement',r[0],r[1]),metric('pavement',t[0],t[1]),metric('pavement',u,v)]);
    }
  }
  heap(-29,-241,33,35,8.3,'#c5ac8a',2);
  heap(6,-300,29,34,6.8,'#88755e',3);
  heap(89,-333,22,39,6.3,'#c7b391',1);
  heap(164,-263,30,48,4.1,'#746452',0);
  heap(-394,-157,39,30,5.2,'#b39f81',1);
  heap(-157,134,10,14,2.14,'#b6a181',3);
  heap(-179,169,12,7,1.66,'#b8a489',1);
  heap(71,54,9,13,2.59,'#978269',1);
  heap(117,77,19,9,2.39,'#9f8667',2);
}

export function paving(s,data,ground,bridges) { yardSurface(s,data,ground,bridges); heaps(s); }

const slate=col('#677983'), metal=col('#71878c'), pearl=col('#e4e0d3'), trim=col('#c1caca');
function pane(s,u,v,y,width,height,alongU,n=4) {
  const {box}=s;
  const slab=(t,z,w,h,d,fill)=>box(u+(alongU?t:0),v+(alongU?0:t),z,alongU?w:d,alongU?d:w,h,fill);
  slab(0,y-.075,width+.14,height+.15,.092,trim);
  slab(0,y,width,height,.131,windowGlass);
  for(let i=1;i<n;i++) slab(-width*.5+i*width/n,y,.064,height,.16,pearl);
  if(height>1.4) slab(0,y+height*.66,width,.068,.17,trim);
  slab(0,y-.15,width+.25,.11,.3,zinc);
}
function door(s,u,v,y,width,height,alongU,fill=iron) {
  const {box}=s;
  const slab=(t,z,w,h,d,c,kind)=>box(u+(alongU?t:0),v+(alongU?0:t),z,alongU?w:d,alongU?d:w,h,c,kind);
  slab(0,y,width+.49,height+.23,.21,dark);
  slab(0,y,width,height,.27,fill,'sheet');
  slab(0,y,.077,height,.34,dark);
  slab(0,y+height+.19,width+.78,.14,1.35,zinc);
  if (width>3) {
    for (const t of [-.23,.23]) slab(t*width,y+height*.64,width*.33,.54,.33,windowGlass);
    for (const a of [-.21,.21]) slab(a,y+1.03,.078,.39,.39,cream);
  } else slab(.36,y+.97,.106,.23,.39,cream);
}

// Продольные фасады высокого корпуса перед башней чередуют светлые
// простенки с верхними окнами и широкие бирюзовые панели.
function hall(s,name,walls,peak,fill,roof) {
  const {at,box,wall,rod,surface,batch}=s;
  const [u,v,r,b]=buildings[name], a=(u+r)/2, mid=(v+b)/2;
  const y=at(a,mid), eave=y+walls, wide=name==='tall', n=wide?13:name==='low'?9:5;
  box(a,mid,y-1.32,r-u,b-v,2.7,concrete,'concrete');
  for (const sign of [-1,1]) {
    const x=sign<0?u:r, z=sign<0?v:b;
    const q=(b-v)/n;
    for(let j=0;j<n;j++) {
      const t=v+q*j, t1=t+q, light=wide && j%2===1;
      wall(p(x,t,y+1.38),p(x,t1,y+1.38),walls-1.38,light?cream:fill,'sheet');
      if(light || (!wide && j%2===0)) pane(s,x+.08*sign,t+.5*q,eave-4.41,q*.59,1.81,false,4);
      if(j%4===0) {
        const pos=x+.28*sign, base=at(pos,t);
        box(pos,t,base+.13,.17,.17,eave-base-.22,zinc);
        rod(p(pos,t,base+.31),p(pos+.43*sign,t,base+.13),.17,zinc);
      }
    }
    for (const j of (wide?[3,9]:[1])) {
      const t=v+q*(j+.5);
      door(s,x+.061*sign,t,at(x,t)-.19,4.65,5.31,false,wide?teal:iron);
    }
    box(x,mid,eave-.31,.47,b-v+.92,.36,iron);
    box(x,mid,eave-.045,.62,b-v+1.28,.11,zinc);
    wall(p(u,z,y+1.38),p(r,z,y+1.38),walls-1.38,fill,'sheet');
    batch.face(p(u,z,eave),p(r,z,eave),p(a,z,eave+peak),fill,[metric('sheet',0,walls),metric('sheet',r-u,walls),metric('sheet',a-u,walls+peak)]);
    for (const t of [-1,1]) {
      const x1=a+t*(r-u)*.28;
      pane(s,x1,z+.07*sign,eave-3.6,(r-u)*.25,1.64,true,7);
      rod(p(a,z,eave+peak),p(t<0?u:r,z,eave),.22,trim);
    }
    door(s,a,z+.08*sign,at(a,z)-.15,5.58,5.55,true,iron);
    const side=x+sign*.6;
    surface([[side,v-.65,eave],[side,b+.65,eave],[a,b+.65,eave+peak],[a,v-.65,eave+peak]],roof,'sheet');
    for(let i=0;i<n;i++) {
      const t=v+(b-v)*i/n;
      rod(p(side,t,eave+.032),p(a,t,eave+peak+.032),.105,trim);
    }
  }
  box(a,mid,eave+peak-.05,.63,b-v+1.43,.21,zinc);
  if (wide) {
    for(let j=0;j<4;j++) {
      const t=b-20+j*4.82;
      const y0=eave+.084;
      surface([[u,t,y0],[u,t+4.75,y0],[a-.81,t+4.75,y0+peak-.11],[a-.81,t,y0+peak-.11]],slate,'roof');
      for (let k=0;k<5;k++) rod(p(u+3.48*k,t,eave+peak*k*.183+.16),p(u+3.48*k,t+4.75,eave+peak*k*.183+.16),.093,zinc);
    }
  }
}

function annex(s,name,height,withBands) {
  const {at,box,wall,guard}=s;
  const [u,v,r,b]=buildings[name], a=(u+r)*.5,mid=(v+b)*.5,y=at(a,mid);
  box(a,mid,y-.93,r-u,b-v,1.87,deck,'concrete');
  box(a,mid,y+.93,r-u,b-v,height-.93,pearl,'sheet');
  if(withBands) for(const [base,h] of [[1.42,.95],[3.31,1.79]]) {
    box(a,mid,y+base,r-u+.095,b-v+.095,h,teal,'sheet');
  }
  for(const sign of [-1,1]) {
    const t=sign<0?v:b, x=sign<0?u:r;
    door(s,x+sign*.095,mid,y-.19,2.53,3.28,false,iron);
    for(let i=0;i<3;i++) pane(s,u+(r-u)*(.2+i*.3),t+.091*sign,y+1.14,1.16,.7,true,1);
  }
  box(a,mid,y+height,r-u+.49,b-v+.49,.23,zinc,'roof');
  if(withBands) guard([[u,v],[r,v],[r,b],[u,b]].map(([x,t])=>p(x,t,y+height+.22)),rail,true);
  for(let i=0;i<3;i++) box(a-5+i*4,mid,y+height+.22,1.54,1.48,.54,iron,'sheet');
}

function administration(s) {
  const {at,box}=s;
  const [u,v,r,b]=buildings.office, a=(u+r)*.5,mid=(v+b)*.5,y=at(a,mid);
  const h=10.23;
  box(a,mid,y-1.47,r-u,b-v,2.33,deck,'concrete');
  box(a,mid,y+.85,r-u,b-v,h-.85,cream,'plaster');
  for (const side of [-1,1]) {
    const t=side<0?v:b,x=side<0?u:r;
    for(let k=0;k<3;k++) {
      const windows=y+1.25+k*3.09;
      for (let i=0;i<14;i++) {
        if(k===0 && i===6) continue;
        pane(s,u+2+4*i,t+.08*side,windows,2.37,1.59,true,3);
      }
      for (let i=0;i<3;i++) pane(s,x+.08*side,v+2.81+5.7*i,windows,2.37,1.59,false,3);
    }
    door(s,a-2,t+side*.08,y-.12,2.19,2.76,true,teal);
    box(a-2,t+side*.78,y+3.07,4.72,2.24,.21,teal);
    for(const q of [-1,1]) box(a-2+q*2.03,t+side*1.57,y,.13,.13,3.1,iron);
    box(a,mid+side*(b-v)*.5,y+h-.56,r-u+.14,.2,.55,teal);
  }
  box(a,mid,y+h,r-u+.48,b-v+.52,.25,zinc);
  box(a,mid,y+h+.24,r-u-.51,b-v-.54,.22,slate,'roof');
  box(a+6,mid+1.91,y+h+.47,19.83,.34,.47,concrete);
  box(a-4,mid-.66,y+h+.47,.34,5.46,.47,concrete);
  for (const d of [-19,-8,9,22]) box(a+d,mid-1.8,y+h+.46,.76,.81,.77,rail);
}

export function halls(s) {
  hall(s,'tall',13.41,2.37,teal,col('#add0d6'));
  hall(s,'low',10.44,1.88,metal,slate);
  hall(s,'stores',8.14,1.16,zinc,col('#626970'));
  annex(s,'plantRoom',6.54,true); annex(s,'switchgear',5.26,false);
  administration(s);
}

// На снимке по обе стороны ряда навесов и у проходов видны разрывы.
// Весь периметр разбит на отдельные отрезки, без невидимой стены в воротах.
function fencing(s,collision) {
  const {at,rod,box,wall}=s;
  const edge=(path,h,fill)=>{
    for(let k=1;k<path.length;k++) {
      const [u,v]=path[k-1],[r,b]=path[k],len=Math.hypot(r-u,b-v);
      const n=Math.ceil(len/3.55), offset=.096/len;
      const dx=(b-v)*offset,dz=(u-r)*offset;
      collision.insert([area([[u-dx,v-dz],[r-dx,b-dz],[r+dx,b+dz],[u+dx,v+dz]])]);
      let last;
      for(let i=0;i<=n;i++) {
        const a=u+(r-u)*i/n, t=v+(b-v)*i/n;
        const ground=at(a,t), foot=p(a,t,ground-.13);
        box(a,t,ground-.18,.15,.15,h+.26,iron);
        if(last) {
          wall(last,foot,h+.13,fill);
          rod(up(last,h+.13),up(foot,h+.13),.082,zinc);
        }
        last=foot;
      }
    }
  };
  const perimeter=col('#97a099'), depot=col('#427c85');
  edge([[-300,-85],[-300,-113],[-124,-113],[25,-110],[174,-114],[186,-112]],1.94,perimeter);
  edge([[207,-103],[207,218],[206,249],[186,266],[-133,265],[-161,256],[-221,249],[-299,249]],1.94,perimeter);
  edge([[-299,231],[-299,21],[-328,22],[-357,18]],1.94,perimeter);
  edge([[114,-7],[84,-7],[84,-108],[187,-108],[187,-7],[158,-7]],2.21,depot);
  edge([[-444,-67],[-392,-67]],1.79,depot);
  for(const [u,v] of [[-300,-85],[-300,-66],[-299,231],[-299,249],[114,-7],[158,-7]]) {
    box(u,v,at(u,v)-.32,.54,.54,2.83,deck,'concrete');
    box(u,v,at(u,v)+2.48,.61,.61,.12,cream);
  }
}

function container(s,u,v,tint,turn=false,len=6.08) {
  const y=s.at(u,v), w=turn?2.43:len, d=turn?len:2.43;
  const low=Math.min(s.at(u-w/2,v-d/2),s.at(u+w/2,v+d/2));
  s.box(u,v,low-.1,w+.27,d+.27,y-low+.31,deck);
  s.box(u,v,y+.2,w,d,2.41,tint,'sheet');
  s.box(u,v,y+2.59,w+.13,d+.12,.14,zinc);
  for(const sign of [-1,1]) {
    const a=turn?u+.57*sign:u+w/2+ .04,b=turn?v+d/2+.04:v+.57*sign;
    s.box(a,b,y+.38,.07,.07,2,rail);
  }
  s.block(u-w*.5,v-d*.5,u+w*.5,v+d*.5);
}
function cabins(s) {
  const white=col('#e1ddcd'), blue=col('#33739c');
  const colors=[slate,white,blue,cream,blue,zinc,iron,pearl,pearl,zinc,blue,blue];
  for(let i=0;i<huts.length;i++) {
    const [u,v,len]=huts[i], paint=colors[i];
    const y=s.at(u,v);
    container(s,u,v,paint,false,len);
    for(const t of [-1,1]) {
      pane(s,u-1.77,v+t*1.296,y+1,1.81,1.18,true,2);
      door(s,u+2,v+t*1.296,y+.19,.92,2.04,true,blue);
    }
  }
  for(const [u,v,count,turn,tint] of [[-368,-45,4,true,slate],[-326,-38,2,false,blue],[-246,53,4,true,iron],[-312,126,6,false,deck],
    [-311,164,5,false,metal],[-55,-88,4,true,blue],[12,-86,5,true,metal],[155,-14,4,true,pearl],[51,118,2,true,blue],
    [106,-13,9,true,pearl],[-24,-53,3,true,metal],[37,-53,6,true,slate]]) {
    for(let i=0;i<count;i++) container(s,u+(turn?3.07*i:0),v+(turn?0:3.07*i),tint,turn);
  }
  for(let i=0;i<12;i++) container(s,87,-99+6.86*i,i<6?col('#985445'):metal,true);
}

// Светлые блоки, пачки профиля и связки труб в прямоугольном складе
// справа от строящегося корпуса. Открытый въезд по центру короткой стороны.
function stockpiles(s) {
  const {at,box,tube}=s;
  const load=[zinc,col('#669390'),cream,rail,newCast,metal,col('#a78461')];
  const stack=(u,v,w,d,k,c)=>{
    const y=at(u,v);
    s.block(u-w*.5,v-d*.5,u+w*.5,v+d*.5);
    box(u,v,y-.67,w+.16,d+.16,.93,deck);
    for (let j=0;j<k;j++) box(u,v,y+.29+j*.49,w,d,.437,c);
    for (const sign of [-1,1]) box(u,v+sign*d*.32,y+k*.49+.25,w+.05,.117,.098,iron);
  };
  for(const [a,b,m,n] of [[99,-81,3,10],[134,-81,2,7],[177,-90,2,10],[160,168,4,4],
      [157,210,3,5],[-22,-89,5,2],[-272,39,2,4],[-249,78,5,1],[-26,148,2,4],
      [104,-102,8,1],[169,-100,3,1],[31,-86,6,2],[-6,-52,8,1],[-264,-56,2,7]]) {
    for(let i=0;i<m;i++) for(let j=0;j<n;j++) {
      const code=(i*123+j*257+Math.abs(a))%43;
      if(code%7===0) continue;
      stack(a+5*i,b+j*6.07,3.74+(code%3)*.32,4.93,1+code%5,load[code%load.length]);
    }
  }
  for(const [u,v,dir] of [[124,-68,1],[155,-59,1],[173,226,1],[-112,-91,0],[-105,77,0],[-311,190,0],[-209,204,0],[-20,175,0],[-314,42,0]]) {
    const h=at(u,v), span=dir?12:8;
    const w=dir?3.31:span,d=dir?span:3.31;
    s.block(u-w,v-d,u+w,v+d);
    for(const sign of [-1,1]) box(u+(dir?0:sign*span*.68),v+(dir?sign*span*.68:0),h-.46,dir?7.7:.51,dir?.51:7.7,.73,deck);
    for(let k=0;k<7;k++) {
      const delta=k*.94-2.83;
      const edge=sign=>p(u+(dir?delta:sign*span),v+(dir?sign*span:delta),h+.72);
      tube([edge(-1),edge(1)],.441,k%2?zinc:rail,8);
      for (const t of [-1,1]) {
        const end=edge(t);
        const cap=p(u+(dir?delta:t*(span+.03)),v+(dir?t*(span+.03):delta),h+.72);
        tube([end,cap],.312,dark,8);
      }
    }
  }
}

function parking(s) {
  const {at,box}=s;
  const paint=[pearl,rail,cream,slate,iron,col('#784b3a')];
  // Припаркованные машины двумя рядами у дороги на Половинку.
  for(const [u,v,count,delta] of [[-451,-66,5,1],[-439,-64,4,0],[-196,82,8,1]]) {
    for(let i=0;i<count;i++) {
      const a=u+(count===8?3.24*i:0), t=v+(count===8?0:3.52*i);
      const y=at(a,t), tint=paint[(i*5+delta)%paint.length], long=count<8;
      const chassis=(x,z,h,w,d,k,c)=>box(a+(long?x:z),t+(long?z:x),y+h,long?w:d,long?d:w,k,c);
      chassis(0,0,.35,4.52,1.86,.62,tint);
      chassis(-.16,0,.97,2.57,1.68,.57,windowGlass);
      chassis(-.16,0,1.53,2.55,1.66,.103,tint);
      chassis(-.16,0,1,.12,1.7,.54,tint);
      for(const sign of [-1,1]) {
        chassis(1.15*sign,0,0,.73,1.93,.64,dark);
        chassis(2.26,.61*sign,.68,.06,.38,.17,pearl);
      }
      s.block(a-(long?2.15:.83),t-(long?.83:2.15),a+(long?2.15:.83),t+(long?.83:2.15));
    }
  }
}

export function yard(s,collision) {
  fencing(s,collision);
  cabins(s);
  stockpiles(s);
  parking(s);
}

