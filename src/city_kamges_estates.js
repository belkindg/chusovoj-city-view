// КамГЭС. У двухквартирных домов половины перекрывались в разное время.
// Одна общая стена и один скат сохраняют непрерывную линию конька.
import { block,plane } from './architecture.js';
import { entry,frames,mix,paint,tone } from './newtown_forms.js';
import { beam } from './plant.js';
import { drawHouse } from './old_buildings.js';
import { lettering } from './old_materials.js';
import { light } from './old_windows.js';

// Номер стороны исходного контура и расстояния вдоль неё в метрах.
// До первого стыка действует основной оттенок из city_estates.
const seams={
  3045:[0,[8.5,'#4a716d']],                              // нижний дом у леса
  3050:[3,[13.41,'#866b70'],[13.93,null,'#d4a49d','boards']], // № 10
  3055:[1,[15.25,'#c8c7bf']],                           // № 26
  3059:[1,[9.65,'#a34651']],                            // № 28
  3063:[3,[.31,'#68514b'],[14.6,'#425e81']],            // № 17
  3070:[0,[8.72,'#837f72'],[9.94,'#913c4e','#ecece4']]  // № 29/2
};

// Рассекаем только полотно стены или кровли в момент его передачи в
// общий буфер. UV на линии стыка совпадают, накладных плоскостей нет.
function twoFinishes(c,s,[edge,...cuts]){
  const f=s.frames[edge], [x,,z]=f.point(0,0);
  const along=([a,,b])=>(b-z)*f.nx-(a-x)*f.nz;
  function surface(batch,points,col,uv){
    const channel=col===s.roof?1:col===s.house?2:0;
    if(!channel){
      if(points.length===3)batch.face(...points,col,uv);
      else batch.quad(...points,col,uv);
      return;
    }
    let rest=points.map((p,i)=>({p,t:along(p),uv:uv?.[i]})),fill=col;
    function emit(polygon){
      for(let i=2;i<polygon.length;i++){
        const a=polygon[0],b=polygon[i-1],d=polygon[i];
        batch.face(a.p,b.p,d.p,fill,uv&&[a.uv,b.uv,d.uv]);
      }
    }
    for(const cut of cuts){
      if(!cut[channel])continue;
      const u=cut[0],first=[],last=[];
      let a=rest.at(-1);
      for(const b of rest){
        if((a.t<u&&b.t>u)||(a.t>u&&b.t<u)){
          const t=(u-a.t)/(b.t-a.t);
          const v={p:mix(a.p,b.p,t),t:u,uv:uv&&mix(a.uv,b.uv,t)};
          first.push(v);last.push(v);
        }
        if(b.t<=u)first.push(b);
        if(b.t>=u)last.push(b);
        a=b;
      }
      emit(first);
      if(last.length<3)return;
      rest=last;fill=paint(cut[channel]);
      if(channel===2&&cut[3])batch=c[cut[3]];
    }
    emit(rest);
  }
  const next={...c};
  for(const key of ['b',s.material,s.code[3]==='s'?'slate':'metal']){
    next[key]={
      face:(a,b,d,col,uv)=>surface(c[key],[a,b,d],col,uv),
      quad:(a,b,d,e,col,uv)=>surface(c[key],[a,b,d,e],col,uv)
    };
  }
  return next;
}

// № 10. По обеим сторонам основного сруба видны низкие сени, в середине
// фасада только окна. Стык розовой обшивки чуть смещён от стыка листов.
function ten(c,s){
  const f=s.frames[3],w=f.length,[a,b,d,e]=s.ring;
  const cut=x=>[mix(e,a,x/w),mix(d,b,x/w)];
  const [i,n]=cut(2.72),[u,v]=cut(w-2.85);
  const ring=[u,v,n,i];
  const base={...s,address:'',door:-1,role:'D',front:3,blind:8,inside:()=>false};
  drawHouse(twoFinishes(c,s,seams[s.id]),{...base,ring,frames:frames(ring,s.y)});
  // Проёмы белёной квартиры и широкие окна под козырьком розовой.
  for(const [j,x,width] of [[0,8.21,1.79],[1,16.95,1.67],[2,23.03,1.14]])
    light(c,s,f,x,1.015,width,1.354,j,true);
  light(c,{...s,trim:paint('#915e4a')},f,4.36,1.65,.735,.51,3,false,true);
  for(const right of [false,true]){
    const part=right?[a,b,v,u]:[i,n,d,e];
    const x=right?w-1.39:1.24;
    drawHouse(c,{...base,code:'Htsz0w',ring:part,frames:frames(part,s.y),
      lean:[-f.nx,-f.nz],seams:right?4:1,top:2.61,blind:15,
      house:paint(right?'#b67f70':'#695a50'),roof:paint('#8e8073'),material:'boards'});
    entry(c,f,x,.166,.924,2.008,right?'#907053':'#80533b',0,false,true);
  }
  block(c.b,f,13.92,w-2.76,s.top-.16,s.top-.044,.04,.325,paint('#ae7462'));
  for(const x of [3.25,4.04,18.24,19.03]){
    const depth=x<5?-.72:-2.66;
    beam(c.b,f.point(x,s.top+.04,depth),f.point(x,s.top+(x<5?2.04:2.31),depth),
      .107,.107,paint(x<5?'#4b4540':'#665c52'));
  }
  c.detail((b,letters)=>{
    plane(b,f,1.934,2.536,2.21,2.508,.065,paint('#e5e3d9'));
    lettering(letters,f,'10-1',2.235,2.35,.088,.49,.194,'#464747');
    for(const x of [4.36,8.21]){
      const small=x<6,width=small?.74:1.79,y=small?1.65:1.015,h=small?.51:1.354;
      for(const sign of [-1,1])for(let i=-3;i<=3;i++){
        const z=i*.288*width;
        const point=t=>f.point(x+sign*(z+t*width),y+h*t,.135);
        const lo=Math.max(0,-.49-z/width),hi=Math.min(1,.49-z/width);
        if(hi>lo)beam(b,point(lo),point(hi),.016,.016,paint('#716f65'));
      }
    }
  });
}

function twenty(c,s){
  // «20-1» нанесено на светлую штукатурку над трубой у западного торца.
  const f=s.frames[1],w=f.length;
  drawHouse(c,{...s,address:''});
  for(const [i,width] of [1.82,.97,1.84,1.84,.97,1.82].entries())
    light(c,s,f,w*(i+.5)/6,1.015,width,1.375,i,true);
  beam(c.b,f.point(0,2.64,.183),f.point(w,2.64,.183),.055,.055,paint('#b19a66'));
  c.detail((b,letters)=>{
    lettering(letters,f,'20-1',w-.69,2.88,.036,.51,.218,'#414542');
    for(let x=.45;x<w;x+=3.02)
      beam(b,f.point(x,2.64),f.point(x,2.64,.19),.044,.044,paint('#605441'));
  });
}

// Восточнее № 41А. На снимках с двух соседних точек видны большой дом,
// более низкая голубая пристройка с двумя трубами и гараж на правом торце.
function blueDoor(c,s){
  const front=s.frames[0],width=front.length,[a,b,d,e]=s.ring;
  const cross=x=>[mix(a,b,x/width),mix(e,d,x/width)];
  const [p,q]=cross(13.14),[r,t]=cross(21.26);
  function section(ring,props){
    const part={...s,ring,frames:frames(ring,s.y),role:'D',door:-1,doorU:0,
      front:0,freight:false,inside:()=>false,...props};
    drawHouse(c,part);
  }
  section([a,p,q,e],{blind:2,top:3.34});
  section([p,r,t,q],{code:'Hcer0w',blind:11,seams:8,top:2.89,
    house:paint('#bdcfd0'),roof:paint('#a85b50')});
  section([r,b,d,t],{code:'Gcsz1w',blind:14,seams:8,top:2.47,cap:.105,
    lean:[-s.frames[1].nx,-s.frames[1].nz],enclosure:'pt2u',
    house:paint('#dfdfdb'),roof:paint('#827e79')});
  entry(c,front,17.66,.14,1.01,2.05,'#234684',0,false);
  light(c,s,front,15.92,1.13,.92,1.14,2,true);
  light(c,s,front,19.12,1.61,.71,.47,3,false,true);
  const steel=paint('#949998'),iron=paint('#71463e'),f=front.point;
  for(const u of [16.73,19.01])
    beam(c.b,f(u,3.06,-2.15),f(u,5.53,-2.15),.108,.108,steel);
  // Стальной каркас над въездом не перегораживает проход к синей двери.
  c.detail(batch=>{
    for(const u of [22.68,26.91]){
      const [x,,z]=f(u,0,5.1);
      beam(batch,f(u,c.at(x,z)-s.y-.09,5.1),f(u,2.38,5.1),.071,.071,iron);
      beam(batch,f(u,2.51,.12),f(u,2.38,5.1),.069,.081,iron);
    }
    for(const v of [.16,2.64,5.1]){
      const y=2.51-.026*v;
      beam(batch,f(22.68,y,v),f(26.91,y,v),.064,.064,iron);
      beam(batch,f(22.68,y,v),f(24.79,y+.42,v),.055,.055,iron);
      beam(batch,f(26.91,y,v),f(24.79,y+.42,v),.055,.055,iron);
    }
  });
}

function porch41(c,s){
  const f=s.frames[1],p=f.point,white=paint('#efeee2');
  const dark=paint('#405451'),trim=paint('#739185');
  drawHouse(c,{...s,door:-1});
  entry(c,f,6.76,.219,1.116,2.15,'#383633',0,false);
  light(c,s,f,12.16,.995,1.07,1.45,5,true);
  // Полоса парных створок под общим выносом кровли вдоль веранды.
  for(const mid of [1.25,3.18,5.11,8.39,10.19]){
    for(const x of [mid-.35,mid+.35]){
      plane(c.b,f,x-.35,x+.35,.89,2.44,.064,white);
      plane(c.b,f,x-.289,x+.289,.972,2.38,.092,dark);
    }
    plane(c.b,f,mid+.055,mid+.651,1.898,1.956,.113,white);
  }
  c.b.quad(p(-.21,2.79,-.08),p(11.22,2.79,-.08),p(11.22,2.64,.88),p(-.21,2.64,.88),s.roof);
  block(c.b,f,-.21,11.22,2.565,2.664,.795,.884,trim);
  beam(c.b,p(9.27,s.top+.08,-.85),p(9.27,s.top+2.04,-.85),.138,.138,dark);
}

function greenRoof(c,s){
  // Малая постройка у восточной границы участка перед № 37. Размеры по
  // пересечению направлений от трёх точек, положение относительно калитки.
  const ring=[[2824.31,1977.18],[2828.64,1978.41],[2827.48,1982.49],[2823.15,1981.26]];
  const levels=ring.map(p=>c.at(...p)),y=Math.max(...levels)-.12,fs=frames(ring,y);
  c.collision.insert([ring]);
  drawHouse(c,{...s,ring,frames:fs,y,top:2.59,cap:.18,floor:Math.min(...levels)-y-.27,
    code:'Scet0t',features:['steep','gablet'],has:k=>k==='steep'||k==='noAttic',
    door:2,doorU:2.17,limit:.94,blind:15,front:0,parts:null,role:'S',
    address:'',material:'plaster',house:paint('#a2a39e'),roof:paint('#25817d')});
  const f=fs[0],joint=paint('#bcbcb5');
  beam(c.b,f.point(1.93,2.96,-1.21),f.point(1.93,5.08,-1.21),.142,.142,paint('#55443c'));
  light(c,s,fs[3],2.52,1.588,.377,.326,4,false,true);
  c.detail(b=>{
    for(const wall of [fs[0],fs[1],fs[3]])for(let i=0;i<11;i++){
      const h=.215+i*.213;
      plane(b,wall,0,wall.length,h,h+.014,.012,joint);
      for(let x=.116+.209*(i%2);x<wall.length-.02;x+=.431)
        plane(b,wall,x,x+.014,h+.014,h+.213,.012,joint);
    }
  });
}

function dormers(c,s){
  drawHouse(c,s);
  const f=s.frames[1],wood=paint('#655449'),edge=paint('#655f59');
  // Две небольшие надстройки в плоскости ската со стороны переулка.
  for(const u of [8.64,14.47]){
    const p=(x,y,d)=>f.point(u+x,s.top+y,d);
    plane(c.b,f,u-.82,u+.82,.38+s.top,1.49+s.top,-.79,wood);
    c.b.face(p(-.82,1.49,-.79),p(.82,1.49,-.79),p(0,1.99,-.79),wood);
    for(const x of [-.82,.82]){
      c.b.face(p(x,.39,-.79),p(x,1.49,-.79),p(x,1.49,-2.82),wood);
      c.b.quad(p(x*1.12,1.47,-.68),p(x*1.12,1.47,-3.89),
        p(0,2.05,-3.89),p(0,2.05,-.68),edge);
    }
    light(c,s,f,u,s.top+.68,.64,.65,4,true,true,-.78);
  }
}

export function kamgesEstate(c,s){
  if(s.id===3034)return blueDoor(c,s);
  if(s.id===3036)return porch41(c,s);
  if(s.id===3041)return twenty(c,s);
  if(s.id===3050)return ten(c,s);
  if(s.id===3054)return dormers(c,s);
  if(s.id===3071)greenRoof(c,s);
  if(s.id===3061){
    // № 17А. Низкий карниз над боковым окном, верхнее окно под фронтоном.
    drawHouse(c,{...s,top:4.05});
    const f=s.frames[5];
    light(c,s,f,f.length*.5,4.24,1.02,1.29,7,true,true);
    light(c,s,s.frames[0],4.85,2.06,.63,.55,3,false,true);
    block(c.b,f,f.length*.266,f.length*.734,5.86,5.99,-.04,.19,tone(s.trim,.82));
    return;
  }
  const parts=seams[s.id];
  if(s.id===3070){
    for(const [i,u,w] of [[0,2.73,1.64],[0,7.84,.94],[0,10.52,.94],[2,2.48,1.68]])
      light(c,s,s.frames[i],u,1.015,w,1.326,i,true);
  }
  return drawHouse(parts?twoFinishes(c,s,parts):c,s);
}
