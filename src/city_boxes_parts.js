// Shared construction details for surveyed garages. Local x increases along
// the doors. Positive z is behind the door, away from the approach.
import { block, plane, wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { frames, mix, paint, tone, xz } from './newtown_forms.js';

const finish={
  a:'#635e55',b:'#59829f',c:'#b49366',d:'#745144',e:'#599c91',
  g:'#447158',h:'#765049',i:'#dfdac8',k:'#353634',l:'#91a28f',
  m:'#693c31',n:'#3e5053',o:'#af6d48',p:'#955e60',q:'#b8745f',r:'#91493e',
  s:'#a3a6a2',t:'#71838b',u:'#397f85',v:'#714541',w:'#c7c8be',y:'#b5a27e'
};
const felt=['#575351','#665f59','#6a6965','#686054','#555757','#716e66'];
const render=['#c7beae','#d4cfc2','#bbb7ac','#c6c0b0','#b5b2a9','#d7d1c3'];
const dark=paint('#373632'),iron=paint('#504c49'),rust=paint('#794937');
const sample=(at,f,x,d=0)=>{const [a,,b]=f.point(x,0,d);return at(a,b);};
const down=(p,d)=>[p[0],p[1]-d,p[2]];
export function basis(r,i=0,end=(i+1)%r.length){
  const f=wallFrame(r[i],r[end],0);
  return (x,z)=>xz(f.point(x,0,-z));
}
export function rect(p,x,z,w,d,front=0){
  const ring=[p(x,z),p(x+w,z),p(x+w,z+d),p(x,z+d)];
  return ring.slice(front).concat(ring.slice(0,front));
}
export function sill(c,f,u,w){
  let y=-Infinity;
  for(let i=0;i<=10;i++)y=Math.max(y,sample(c.at,f,u+w*(i/10-.5),.08));
  return y+.075;
}

// A level sill meets the apron at the jambs. Four strips follow the
// crossfall and taper independently down to the lane, including the sides.
function apron(c,f,a,b,y,length,style){
  if(!length)return;
  const boards=style==='boards',tracks=style==='tracks';
  const stone=paint(boards?'#94816b':tracks?'#a69b86':style==='slab'?'#aba89d':'#a49983');
  const strip=boards?[0,.028,.116,.204,.292,.38,.468,.556,.644,.732,.82,.908,1]:[0,.255,.5,.745,1];
  const n=Math.max(2,Math.ceil(length/.77));
  const pt=(s,t)=>{
    const [x,,z]=f.point(a+s*(b-a),0,.046+t*length);
    const ground=c.at(x,z)+.044;
    return [x,Math.max(ground,ground+(y-.008-ground)*(1-t)),z];
  };
  const foot=([x,,z])=>[x,c.at(x,z)-.18,z];
  for(let i=1;i<strip.length;i++){
    const l=strip[i-1],r=strip[i],edge=i===1||i===strip.length-1;
    if(tracks&&!edge)continue;
    const col=tone(stone,boards?.855+.078*(i%3):edge?.929:1);
    for(let j=0;j<n;j++){
      const p=pt(l,j/n),q=pt(r,j/n),v=pt(r,(j+1)/n),u=pt(l,(j+1)/n);
      c.paving.quad(p,q,v,u,col);
      if(i===1||tracks)c.paving.quad(p,u,foot(u),foot(p),tone(col,.63));
      if(i===strip.length-1||tracks)c.paving.quad(q,v,foot(v),foot(q),tone(col,.63));
    }
  }
  if(tracks)c.paving.quad(pt(.255,0),pt(.745,0),foot(pt(.745,0)),foot(pt(.255,0)),tone(stone,.55));
}

export function gate(c,f,u,w,y,h,colour,k,options={}){
  const a=u-w/2,b=u+w/2;
  const top=y+h,fill=paint(colour),border=tone(fill,.61);
  const thin=options.sheet,lock=options.wicket,plaque=options.name;
  const wicketLeft=options.wicketLeft??(k%2===1);
  const frame=thin?.041:.079;
  apron(c,f,a,b,y,options.apron??(thin?1.02:1.39),options.surface);
  plane(c.b,f,a-frame,b+frame,y-.062,top+frame,.051,dark);
  plane(c.b,f,a,u-.015,y,top,.08,fill);
  plane(c.b,f,u+.015,b,y,top,.08,tone(fill,k%5?.971:.894));
  if(lock){
    const side=wicketLeft?u+.094:u-.925;
    plane(c.b,f,side,side+.833,y+.115,y+1.868,.092,border);
    plane(c.b,f,side+.046,side+.796,y+.154,y+1.821,.107,options.wicketColour?paint(options.wicketColour):tone(fill,1.087));
  }
  if(options.hood)block(c.b,f,a-.166,b+.166,top+.09,top+.16,.008,.343,paint(options.hood));
  if(plaque)plaque(c,f,u,y,h,colour);
  c.detail(n=>{
    for(const [x,dir] of [[a,1],[b,-1]]){
      plane(n,f,x-.025,x+.025,y-.04,top+.046,.094,border);
      for(const v of [.18*h,.84*h]){
        block(n,f,x-.036,x+.036,y+v-.105,y+v+.106,.08,.142,iron);
        plane(n,f,x,x+dir*.155,y+v-.023,y+v+.028,.105,border);
      }
      if(thin){
        for(let q=.54;q<w/2-.091;q+=.54)plane(n,f,x+dir*q,x+dir*(q+.019),y+.04,top-.033,.095,tone(fill,.78));
      }
      if(options.weathered){
        for(let j=0;j<5;j++){
          const p=x+dir*(.034+((j*17+k)%11)*.111);
          plane(n,f,p,p+dir*(.027+.018*(j%3)),y+.009,y+.04+.037*((k+j*7)%5),.092,rust);
        }
        plane(n,f,x,x+dir*w*.49,y+.008,y+.036,.093,rust);
      }
    }
    const v=y+Math.min(1.08,h*.45);
    block(n,f,u-.106,u+.094,v-.044,v+.056,.081,.141,iron);
    block(n,f,u-.046,u+.038,v-.108,v+.032,.111,.174,tone(iron,1.46));
    if(lock){
      const x=wicketLeft?u+.78:u-.795;
      block(n,f,x-.062,x+.063,v-.019,v+.041,.105,.161,iron);
    }
  });
}

// Wall toes are taken from the same terrain used for walking. This also
// covers the exposed flank of a tall bay beside a lower neighbour.
export function wall(c,f,h0,h1,material,fill){
  let lo=Infinity;
  const w=f.length,N=Math.ceil(w/.94);
  for(let i=0;i<=N;i++)lo=Math.min(lo,sample(c.at,f,w*i/N));
  const bottom=lo-.38;
  c[material].quad(f.point(0,bottom),f.point(w,bottom),f.point(w,h1),f.point(0,h0),paint(fill),
    [[0,bottom/2],[w/2,bottom/2],[w/2,h1/2],[0,h0/2]]);
}
export function body(c,r,height,rear,material,fill){
  const faces=frames(r,0);
  const y=[height,height,rear,rear];
  for(let i=0;i<4;i++)wall(c,faces[i],y[i],y[(i+1)%4],material,fill);
  return faces;
}
export function slab(c,faces,h,rear,roof,wallColour,lip=.254,thickness=.165){
  const [f,,b]=faces;
  const p=f.point(0,h,lip),q=f.point(f.length,h,lip),v=b.point(0,rear,.091),u=b.point(b.length,rear,.091);
  const upper=paint(roof),edge=tone(roof,.69),slate=tone(wallColour,.775);
  c.b.quad(p,q,v,u,upper);
  for(const [a,b]of [[p,q],[q,v],[v,u],[u,p]]){
    c.b.quad(a,b,down(b,.048),down(a,.048),edge);
    if(thickness>.048)c.b.quad(down(a,.048),down(b,.048),down(b,thickness),down(a,thickness),slate);
  }
  c.b.quad(down(p,thickness),down(q,thickness),f.point(f.length,h-thickness),f.point(0,h-thickness),tone(slate,.58));
  c.detail(n=>{
    const N=Math.ceil(f.length/1.14);
    for(let j=1;j<N;j++){
      const a=down(mix(p,q,j/N),-.008),b=down(mix(u,v,j/N),-.008);
      n.quad(a,b,[b[0]+f.nz*.027,b[1],b[2]-f.nx*.027],[a[0]+f.nz*.027,a[1],a[2]-f.nx*.027],edge);
    }
  });
}

// A kit garage has either two folded planes or a shallow arched sheet.
// The roof follows the entire depth of the box, including the fascia.
export function pitched(c,faces,top,rise,roof,fill,round=false,over=.135){
  const [f,,b]=faces,w=f.length,d=b.length;
  const edge=tone(roof,.59),colour=paint(roof);
  const profile=t=>round?4*t*(1-t):1-Math.abs(t*2-1);
  const point=(end,t,lip)=>{
    const x=end?1-t:t;
    return (end?b:f).point((end?d:w)*x,top+rise*profile(t),lip);
  };
  const count=round?6:2;
  for(let i=0;i<count;i++){
    const a=i/count,z=(i+1)/count,slab=round?tone(colour,1.11-.034*i):colour;
    const p=point(0,a,over),q=point(0,z,over),u=point(1,a,.089),v=point(1,z,.089);
    c.b.quad(p,q,v,u,slab);
    for(const [x,y] of [[p,q],[u,v]])c.b.quad(x,y,down(y,.065),down(x,.065),edge);
    if(i===0)c.b.quad(p,u,down(u,.069),down(p,.069),edge);
    if(i+1===count)c.b.quad(q,v,down(v,.069),down(q,.069),edge);
    for(const end of [0,1]){
      const A=point(end,a,0),B=point(end,z,0);
      c.b.quad(A,B,down(B,B[1]-top+.013),down(A,A[1]-top+.013),paint(fill));
    }
  }
  c.detail(n=>{
    if(!round)beam(n,point(0,.5,over),point(1,.5,.089),.067,.065,edge);
    const strips=Math.max(4,2*Math.ceil(w/1.85));
    for(let i=1;i<strips;i++){
      const t=i/strips;
      if(!round&&i===strips/2)continue;
      const a=down(point(0,t,over),-.012),b=down(point(1,t,.089),-.012);
      n.quad(a,b,[b[0]+.023*f.nz,b[1],b[2]-.023*f.nx],[a[0]+.023*f.nz,a[1],a[2]-.023*f.nx],edge);
    }
  });
}

function bay(c,ring,code,k,opt){
  const f=wallFrame(ring[0],ring[1],0),w=f.length;
  const sheet=opt.kind==='round'||opt.kind==='steel',wood=opt.kind==='timber';
  const col=finish[code.toLowerCase()];
  const material=opt.material??(sheet||wood?'b':opt.kind==='brick'?'brick':opt.kind==='block'?'stone':'plaster');
  const colour=paint(opt.wall??(sheet?col:wood?'#796954':render[k%render.length]));
  const width=Math.min(w-(sheet?.19:.399),opt.width??(sheet?w:wood?1.38:2.65+.092*(k%4)));
  const u=opt.centre??w*.5;
  const y=sill(c,f,u,width);
  const height=opt.height??(sheet?2.078+.049*(k%3):wood?2.17:2.837+.069*(k%4));
  const top=y+height;
  const gable=sheet||wood||opt.rise>0;
  const rear=gable?top:top-(opt.fall??.114);
  const roof=paint(opt.roof??(sheet?tone(col,k%4===0?.92:.71):wood?'#665746':felt[k%felt.length]));
  const sides=body(c,ring,top,rear,material,colour);
  if(gable){
    const cap=opt.gable??colour;
    pitched(c,sides,top,opt.rise??(wood?.62:.316+.041*(k%4)),roof,cap,opt.kind==='round',opt.over);
    c.detail(n=>{
      for(const i of [1,2,3]){
        const v=sides[i];
        const len=v.length,num=Math.max(1,Math.round(len/(wood?.188:.87)));
        for(let j=1;j<num;j++){
          const x=len*j/num;
          plane(n,v,x,x+.021,Math.min(y,sample(c.at,v,x))-.095,top-.031,.016,tone(colour,.72));
        }
      }
    });
  }else{
    if(!opt.covered)slab(c,sides,top,rear,roof,colour,opt.over??(.208+.048*(k%4)),opt.slab);
    if(opt.band)plane(c.b,f,.01,w-.01,top-.385,top-.248,.022,paint(opt.band));
    if(opt.kind==='block'){
      c.detail(n=>{
        for(const i of [0,1,2,3]){
          const v=sides[i];
          for(let j=1;j<=4;j++)plane(n,v,0,v.length,y+.54*j,y+.54*j+.022,.012,tone(colour,.68));
        }
      });
    }
  }
  const h=opt.gate??(sheet?height-.077:wood?1.873:Math.min(height-.389,2.302+.054*(k%3)));
  if(opt.blind!==true){
    gate(c,f,u,width,y,h,col,k,{...opt,sheet,wicket:code===code.toUpperCase()});
  }
  if(opt.pipe){
    const pos=opt.pipe<0?.46:w-.49;
    const q=f.point(pos,top+.86,.147),t=f.point(pos,top-.74,.147);
    beam(c.b,q,t,.101,.112,iron);
    block(c.b,f,pos-.087,pos+.087,top+.847,top+.906,.06,.231,iron);
  }
  return {f,sides,w,u,y,top,rear,width,h,colour};
}

// All door lines are laid out on measured edges. A strip can be reversed
// for the far side of a pair of rows. Its own ring controls collisions.
export function yard(c,key,r){
  let k=Number(key)%353;
  function strip(ring,codes,opt={}){
    const [a,b,u,v]=ring;
    c.collision.insert([ring]);
    const n=codes.length;
    let made;
    for(let i=0;i<n;i++){
      const x=i/n,y=(i+1)/n;
      made=bay(c,[mix(a,b,x),mix(a,b,y),mix(v,u,y),mix(v,u,x)],codes[i],k,opt);
      k+=7+((k+i)%3);
    }
    return made;
  }
  const p=(i,...coords)=>{
    const point=basis(r,i);
    return coords.length?point(...coords):point;
  };
  const line=(i,a,b,front,back,...args)=>strip(rect(p(i),a,front,b-a,back-front),...args);
  const row=(i,...args)=>strip(r.slice(i).concat(r.slice(0,i)),...args);
  return {r,c,p,line,row,strip};
}

export function track(c,path,width=3.3,colour='#a19685',twin=false){
  const mat=paint(colour);
  for(let i=1;i<path.length;i++){
    const f=wallFrame(path[i-1],path[i],0),N=Math.ceil(f.length/.97);
    for(let j=0;j<N;j++){
      const pt=(s,t)=>{
        const [x,,z]=f.point(f.length*s/N,0,t*width*.5+.053*Math.sin(s+t*2));
        return [x,c.at(x,z)+.039,z];
      };
      const bands=twin?[-1,-.51,.51,1]:[-1,-.59,-.29,.29,.59,1];
      for(let q=1;q<bands.length;q++){
        if(twin&&q===2)continue;
        const a=bands[q-1],b=bands[q];
        c.paving.quad(pt(j,a),pt(j+1,a),pt(j+1,b),pt(j,b),q%2?mat:tone(mat,.879));
      }
    }
  }
}
export function grass(c,a,b,scale=1){
  const f=wallFrame(a,b,0);
  const count=Math.max(7,Math.ceil(f.length*6));
  const fills=['#72804c','#8c8c50','#6c743b','#687e44'].map(paint);
  c.detail(n=>{
    for(let i=0;i<count;i++){
      const s=f.length*((i*.618034)%1),d=.488*Math.sin(i*3.81);
      const [x,,z]=f.point(s,0,d),y=c.at(x,z)-.035;
      const h=scale*(.155+.289*((i*.3892)%1));
      for(let j=0;j<5;j++){
        const a=j*1.257+i;
        const p=(u,v)=>[x+u*h*Math.cos(a),y+v*h,z+u*h*Math.sin(a)];
        n.face(p(-.13,0),p(.162,.034),p(.48,1-.123*(j%3)),fills[(i+j)%4]);
      }
    }
  });
}
