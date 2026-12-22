// Garage courts in the Old Town. Door colours and the breaks in the runs
// are recorded in facade order. The first edge of each box faces the lane.
import { block, plane, wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { wire } from './plant_power.js';
import { oldRowLanes } from './old_rows_ground.js';
import { atHeight, frames, mix, paint, tone, xz } from './newtown_forms.js';

// Letter case records a smaller pedestrian door within one of the leaves.
const colours={
  w:'#c5c6b9',s:'#939a99',t:'#76888f',b:'#4c7992',n:'#455a60',
  k:'#3b3b39',a:'#575550',m:'#603e38',d:'#715344',r:'#934b3c',
  p:'#935f59',o:'#a3794b',l:'#8a9682',g:'#45705b',y:'#b2ad89'
};
const plaster=['#d9d4c5','#cbc5b3','#d6d2c6','#b8b2a4','#d3cbbc','#c7c3b7','#d7d1c3'];
const felt=['#585653','#706e68','#545352','#6e6860','#686764','#585a5a','#716963'];
const timber=['#6d5a4a','#5f5043','#7b6a59','#62564c','#766451'];
const seam=paint('#383632'),rust=paint('#784c37'),iron=paint('#524f48');
const height=(at,f,u,d=0)=>{const [x,,z]=f.point(u,0,d);return at(x,z);};

// A sloping, short threshold joins the level steel leaves to the ground
// at both wheel tracks. The last strip is draped on the actual yard mesh.
function apron(c,f,l,r,y,length,k){
  if(length<=0)return;
  const fill=paint(['#ac9f89','#a89f8f','#b1a58e','#aaa595','#a6977f'][k%5]);
  function p(u,v){
    const [x,,z]=f.point(u+.048*v*Math.sin(k+u),0,.091+v*(length+.11*Math.sin(k+u*2.14)));
    const ground=c.at(x,z)+.054;
    return [x,Math.max(ground,ground+(y-ground)*(1-v)),z];
  }
  const points=[l,l+(r-l)*.27,(l+r)/2,l+.73*(r-l),r];
  const wear=tone(fill,.897);
  for(let i=0;i<4;i++){
    const a=points[i],b=points[i+1];
    for(let j=0;j<3;j++){
      c.paving.quad(p(a,j/3),p(b,j/3),p(b,(j+1)/3),p(a,(j+1)/3),(i===0||i===3)&&k%2?wear:fill);
    }
  }
  for(const u of [l,r]){
    const down=([x,,z])=>[x,c.at(x,z)-.19,z];
    const a=p(u,0),b=p(u,1);
    c.paving.quad(a,b,down(b),down(a),tone(fill,.75));
  }
}
function door(c,f,u,w,y,top,k,colour,wicket,metal,narrow,run){
  const l=u-w/2,r=u+w/2,edge=metal?.044:.064;
  const rim=tone(colour,.42);
  apron(c,f,l,r,y,run,k);
  plane(c.b,f,l-edge,r+edge,y-.07,top+edge,.052,seam);
  if(narrow)plane(c.b,f,l,r,y,top,.076,colour);
  else{
    plane(c.b,f,l,u-.017,y,top,.076,colour);
    plane(c.b,f,u+.017,r,y,top,.076,tone(colour,k%5===0?.83:.966));
  }
  if(wicket){
    const a=k%2?u+.105:u-.93,b=a+.824;
    plane(c.b,f,a,b,y+.133,y+1.888,.09,rim);
    plane(c.b,f,a+.031,b-.031,y+.172,y+1.854,.106,tone(colour,k%4?.96:1.23));
  }
  c.detail(n=>{
    for(const a of [l,r]){
      const s=a===l?1:-1;
      plane(n,f,a-.021,a+.021,y-.04,top+.039,.092,rim);
      if(narrow&&s<0)continue;
      for(const h of [y+.34,top-.31]){
        block(n,f,a-.032,a+.032,h-.092,h+.092,.082,.14,iron);
        const b=a+s*(metal?.185:.134);
        plane(n,f,Math.min(a,b),Math.max(a,b),h-.021,h+.029,.1,rim);
      }
      if(metal)for(let t=.48;t<w/2-.08;t+=.5){
        const x=a+s*t;
        plane(n,f,x-.012,x+.012,y+.012,top-.009,.09,tone(colour,.74));
      }
    }
    const p=narrow?r-.135:u;
    block(n,f,p-.093,p+.087,y+.933,y+1.013,.081,.128,iron);
    block(n,f,p-.038,p+.032,y+.868,y+.972,.11,.16,paint('#746958'));
    if(wicket){
      const q=k%2?u+.801:u-.8;
      block(n,f,q-.051,q+.051,y+.959,y+1.01,.112,.173,iron);
      plane(n,f,q-.018,q+.018,y+.834,y+.924,.119,seam);
    }
    if(k%4===1&&!narrow){
      const a=l+.11+(k%7)*.071;
      plane(n,f,a,a+.05,y+.021,y+.124,.093,rust);
      plane(n,f,l+.014,u-.046,y+.006,y+.026,.093,rust);
    }
    if(!metal&&!narrow&&k%3===1){
      block(n,f,l-.136,r+.136,top+.105,top+.167,.005,.34,iron);
    }
  });
}

// The sill is horizontal within one box. The highest point on the actual
// opening controls its level. Each side returns into the earth independently.
function shell(c,faces,top,back,finish,material,metal,wood){
  for(let i=0;i<4;i++){
    const f=faces[i],w=f.length,n=Math.max(2,Math.ceil(w/1.2));
    const heights=Array.from({length:n+1},(_,j)=>height(c.at,f,w*j/n));
    const foot=Math.min(...heights)-.235;
    const low=i===2?back:top,high=i===0?top:back;
    const h0=i===3?back:low,h1=i===3?top:high;
    const wall=material==='b'?c.b:c[material];
    const depth=(i===1||i===3)?-.003:0;
    wall.quad(f.point(0,foot,depth),f.point(w,foot,depth),f.point(w,h1,depth),f.point(0,h0,depth),finish,
      [[0,foot/1.91],[w/2.1,foot/1.91],[w/2.1,h1/1.91],[0,h0/1.91]]);
    if(i===0||i===2){
      const base=metal?.026:wood?.058:.146;
      for(let j=0;j<n;j++){
        const a=w*j/n,b=w*(j+1)/n;
        c.stone.quad(f.point(a,foot,.009),f.point(b,foot,.009),f.point(b,heights[j+1]+base,.009),
          f.point(a,heights[j]+base,.009),tone(finish,metal?.57:.67));
      }
    }
    if(wood)c.detail(n=>{
      for(let h=foot+.13;h<h0-.04;h+=.185)plane(n,f,0,w,h,h+.021,.018,tone(finish,.58));
      for(const u of [.085,w-.155])block(n,f,u,u+.063,foot,h0,.016,.059,tone(finish,1.21));
    });
    if(metal&&i!==0)c.detail(n=>{
      const slices=Math.ceil(w/.91);
      for(let j=1;j<slices;j++){
        const u=w*j/slices;
        plane(n,f,u-.018,u+.018,foot,h0,.012,tone(finish,.52));
      }
    });
  }
}

function ironRoof(c,box,y,k,colour,wood){
  // The corrugated roof of a shed runs lengthwise. A steel box has its
  // gable directly over the seam between the two leaves.
  const m=wood?1:0;
  const roof=wood?paint(felt[k%felt.length]):tone(colour,k%4===2?.86:1.053);
  const corners=box.map((_,i)=>atHeight(box[(i+m)%4],y));
  const [a,b,d,e]=corners,p=mix(a,b,.5),q=mix(e,d,.5);
  const pitch=wood?.63:.367+.042*(k%4);
  p[1]+=pitch;q[1]+=pitch;
  c.b.face(a,b,p,tone(colour,.94));c.b.face(e,d,q,tone(colour,.9));
  const over=(u,v,t)=>mix(u,v,-t/Math.max(1,Math.hypot(u[0]-v[0],u[2]-v[2])));
  const P=over(p,q,.086),Q=over(q,p,.078);
  const rim=tone(roof,.62);
  for(const [left,right]of [[a,e],[b,d]]){
    const A=over(over(left,right,.086),P,.07),B=over(over(right,left,.078),Q,.07);
    c.b.quad(A,P,Q,B,roof);
    const edge=([x,h,z])=>[x,h-.062,z];
    for(const [l,r]of [[A,P],[B,Q],[A,B]])c.b.quad(l,r,edge(r),edge(l),rim);
    c.detail(n=>{
      const slices=Math.max(3,Math.round(Math.hypot(A[0]-B[0],A[2]-B[2])/(wood?.88:1.02)));
      for(let j=1;j<slices;j++){
        const t=j/slices;
        beam(n,mix(A,B,t),mix(P,Q,t),.031,.035,rim);
      }
    });
  }
  c.detail(n=>beam(n,P,Q,.079,.067,rim));
}
function concreteRoof(c,faces,y,rear,k,roof,finish){
  const a=faces[0],b=faces[2],w=a.length,r=b.length;
  const over=.21+.045*(k%5),depth=.135+.023*(k%4);
  const p=a.point(0,y,over),q=a.point(w,y,over),u=b.point(r,rear,.096),v=b.point(0,rear,.096);
  c.b.quad(p,q,v,u,roof);
  const drop=([x,h,z],d)=>[x,h-d,z];
  const edge=tone(roof,.59),slab=tone(finish,.71);
  for(const [l,h]of [[p,q],[q,v],[v,u],[u,p]]){
    c.b.quad(l,h,drop(h,.052),drop(l,.052),edge);
    c.b.quad(drop(l,.052),drop(h,.052),drop(h,depth),drop(l,depth),slab);
  }
  c.b.quad(drop(p,depth),drop(q,depth),a.point(w,y-depth,0),a.point(0,y-depth,0),tone(slab,.46));
  c.b.quad(drop(v,depth),drop(u,depth),b.point(r,rear-depth,0),b.point(0,rear-depth,0),slab);
  c.detail(n=>{
    const count=Math.ceil(w/1.12);
    for(let i=1;i<count;i++){
      const t=i/count;
      const l=mix(p,q,t),h=mix(u,v,t);
      l[1]+=.007;h[1]+=.007;
      n.quad(l,h,[h[0]+.023*a.nz,h[1],h[2]-.023*a.nx],[l[0]+.023*a.nz,l[1],l[2]-.023*a.nx],edge);
    }
    for(const u of [.18,w-.39])if(k%3!==0){
      for(let j=0;j<3;j++)plane(n,a,u+j*.068,u+j*.068+.043,y-.392,y-.35,.023,iron);
    }
  });
}

function bay(c,box,code,k,style,options){
  const faces=frames(box,0),f=faces[0],w=f.length;
  const wood=style==='timber',metal=style==='steel',narrow=style==='store'||wood;
  const brick=style==='brick'||style==='store',panel=style==='panel';
  const mat=brick?'brick':metal||wood?'b':panel?'stone':'plaster';
  const colour=paint(colours[code.toLowerCase()]);
  const finish=paint(options.wall??(wood?timber[k%5]:metal?colour:style==='store'?'#a3684d':
    brick?'#c9bca5':panel?'#cec6b6':plaster[k%plaster.length]));
  const width=narrow?Math.min(w-.42,1.05+.075*(k%4)):metal?w-.209:Math.min(w-.66,2.58+.098*(k%4));
  const u=w*.5;
  let y=-Infinity;
  for(let j=0;j<=8;j++)y=Math.max(y,height(c.at,f,u+width*(j/8-.5),.091));
  y+=.083;
  const wallHeight=options.height??(metal?2.13:wood?2.21:narrow?2.44:2.83);
  const top=y+wallHeight+.046*((k+Math.floor(k/7))%4),rear=top-(wood||metal?0:.136);
  const gateTop=y+(metal?top-y-.079:narrow?1.92:Math.min(top-y-.47,2.25+.071*(k%4)));
  shell(c,faces,top,rear,finish,mat,metal,wood);
  if(metal||wood)ironRoof(c,box,top,k,finish,wood);
  else concreteRoof(c,faces,top,rear,k,paint(options.roof??felt[k%felt.length]),finish);
  if(!metal&&!wood){
    plane(c.b,f,0,w,top-.253,top-.176,.017,tone(finish,.72));
    if(panel)for(const x of [.03,w-.08])plane(c.b,f,x,x+.048,y-.25,top-.145,.019,tone(finish,.64));
    if(style==='store')plane(c.b,f,.04,w-.04,top-.32,top-.27,.034,iron);
  }
  door(c,f,u,width,y,gateTop,k,colour,code===code.toUpperCase()&&!narrow,metal,narrow,
    options.run??(narrow?.48:metal?.79+.12*(k%4):1.21+.178*(k%5)));
}

// Local x runs along the doors, z runs into the building. The reverse
// frontage of a twin row uses decreasing x and a smaller back coordinate.
function local(r,i){
  const f=wallFrame(r[i],r[(i+1)%r.length],0);
  return (x,z)=>xz(f.point(x,0,-z));
}
function drive(c,path,width,colour='#a19581',grass=false){
  const fill=paint(colour),edge=tone(fill,.86),track=tone(fill,.925);
  const widths=grass?[.3,.71,1]:[0,.29,.51,.83,1];
  const dirs=path.slice(1).map((p,i)=>wallFrame(path[i],p,0));
  const normal=path.map((_,i)=>{
    const a=dirs[Math.max(0,i-1)],b=dirs[Math.min(i,dirs.length-1)];
    const m=1/Math.max(.92,1+a.nx*b.nx+a.nz*b.nz);
    return [(a.nx+b.nx)*m,(a.nz+b.nz)*m];
  });
  for(const sign of [-1,1]){
    let last,s=0;
    for(let j=0;j<dirs.length;j++){
      const count=Math.ceil(dirs[j].length/.93);
      for(let i=j?1:0;i<=count;i++){
        const t=i/count,[x,z]=mix(path[j],path[j+1],t),[a,b]=mix(normal[j],normal[j+1],t);
        const pts=widths.map(v=>{
          const w=sign*v*width*.5+.117*v*v*Math.sin(.77*s+sign)+.029*v*Math.sin(2.39*s);
          const u=x+a*w,h=z+b*w;
          return [u,c.at(u,h)+.047,h];
        });
        if(last)for(let k=1;k<pts.length;k++){
          c.paving.quad(last[k-1],last[k],pts[k],pts[k-1],k===pts.length-1?edge:k===2?track:fill);
        }
        last=pts;s++;
      }
    }
  }
}

// Low herbaceous tufts on the shoulders that separate the photographed
// aprons. No additional trees or obstacles on the carriageway.
function verge(c,a,b,count,scale=1){
  const f=wallFrame(a,b,0);
  c.detail(n=>{
    for(let i=0;i<count;i++){
      const t=f.length*((i*.618034)%1),v=.47*Math.sin(1.27*i);
      const [x,,z]=f.point(t,0,v),h=c.at(x,z)-.042;
      const size=scale*(.12+.34*((i*.3724)%1))*(.86+.26*Math.cos(t*1.83));
      for(let d=0;d<5;d++){
        const angle=d*1.257+i;
        const point=(k,y)=>[x+k*Math.cos(angle)*size,h+y*size,z+k*Math.sin(angle)*size];
        n.face(point(-.13,.02),point(.16,.035),point(.54,1-.18*(d%3)),paint(['#77824c','#626d3c','#8a8955','#737847'][(i+d)%4]));
      }
    }
  });
}

// Two photographed wooden supports stand in the wider grass verge
// between entrances, with concrete stubs and service boxes at the foot.
function frontagePoles(c,r){
  const f=wallFrame(r[7],r[0],0),wood=paint('#715844'),stub=paint('#918c81');
  let ends;
  for(const [u,d,h]of [[43.11,1.04,6.84],[10.29,1.48,7.08]]){
    const [x,,z]=f.point(u,0,d),base=c.at(x,z);
    const point=(v,offset=0)=>f.point(u,base+v,d+offset);
    beam(c.b,point(.55),point(h),.16,.17,wood);
    beam(c.b,point(-.36,.14),point(1.61,.14),.14,.149,stub);
    for(const y of [.75,1.46])block(c.b,f,u-.097,u+.096,base+y,base+y+.047,d-.09,d+.231,iron);
    block(c.b,f,u-.118,u+.118,base+1.65,base+2.01,d+.063,d+.218,u>25?rust:iron);
    const tips=[point(h-.22,-.19),point(h-.58,.19)];
    for(const [i,p]of tips.entries()){
      beam(c.b,point(h-.27-.36*i),p,.052,.048,iron);
      if(ends)wire(c.b,ends[i],p,.54,.024);
    }
    ends=tips;
  }
}

function formerYard(c,r){
  // Dekabristov, 2025. The old U-shaped footprint is a cleared storage
  // yard. The low concrete blocks are in separate piles near the middle.
  const p=local(r,0);
  drive(c,[p(-1,10),p(16,10),p(19,43),p(7,44)],7.45,'#9f9585');
  drive(c,[p(-5,20),p(10,20),p(20,22)],4.7,'#948a7c');
  for(const [x,z,n]of [[13,12,2],[16,12,2],[18.8,12,1],[16.4,14.7,2],[18.9,14.7,3],[19.2,16.5,1],[13.7,16.5,1]]){
    const a=p(x,z),b=p(x+2.19,z),y=Math.max(c.at(...a),c.at(...b))+.04;
    const f=wallFrame(a,b,y);
    for(let i=0;i<n;i++){
      const shift=i%2*.078;
      block(c.stone,f,shift,2.18+shift,i?i*.44:-.38,(i+1)*.44-.018,-.57,.054,paint(i%2?'#afa28d':'#c1b499'));
    }
    c.collision.insert([[p(x,z),p(x+2.18,z),p(x+2.18,z+.56),p(x,z+.56)]]);
  }
  verge(c,p(1,5),p(25,4),124,1.46);
  verge(c,p(26,4),p(25,45),156,1.38);
  verge(c,p(5,38),p(19,37),103,1.34);
}

// Open footprints have individual collision strips. Gaps are intentional,
// including the grassy break in the longer wall at the bend of the lane.
export const oldRowOpen=new Set([
  '230604718','230604716','230604696','230587709','230585274','231448120',
  '230705262','230705254','231283376','232717121','230604656','231283208'
]);
// Trees generated inside the apron of a measured garage entrance.
const entranceTrees=[[794.2,-384.9],[347.2,440.4],[345.8,454.8],[-566.3,-1507.1],[-120.1,-1637.3]];
export function keepOldRowTree(x,z){
  if(x< -567||x>795||z< -1638||z>455)return true;
  return !entranceTrees.some(([a,b])=>x===a&&z===b);
}
const sites={
  // Behind Lenina and Zheleznodorozhnaya. The timber stores and the little
  // prefabricated sheet garages have different ridge directions.
  '230167077':({row})=>row(3,'ams','steel'),
  '230604718':({line,c,p})=>{
    line(5,0,17,0,7.15,'dmaddk','timber');
    line(5,17.15,24.35,0,7.15,'ts','steel');
    line(5,25.5,33.65,0,3.6,'mdd','timber');
    drive(c,[p(5,33.7,-2.46),p(5,13,-2.49),p(5,-2,-2.74)],2.96,'#9b907d',true);
  },
  '230604716':({line,c,p})=>{
    line(0,0,4.04,0,9.74,'a','flat');
    line(0,4.04,16.16,0,5.92,'gdr','steel');
    line(0,17.6,42.2,0,5.92,'admdkdamd','timber');
    line(0,45.6,58.6,0,5.92,'gssw','steel');
    verge(c,p(0,40,-.34),p(0,45,-.49),38);
  },
  '230604692':({row})=>row(2,'wtlsgoylp','steel'),
  '230604665':({row})=>row(0,'gdrwlsws','steel'),
  '230604696':({line,c,p})=>{
    line(0,0,26.54,0,7.53,'mddrmkdmadd','store',{roof:'#534841'});
    line(0,29.66,36.74,0,7.53,'rmd','store',{roof:'#514943'});
    drive(c,[p(0,28.07,11),p(0,28.07,-3)],1.82);
    verge(c,p(0,3,-1.5),p(0,15,-1.22),66);
  },
  '230587709':({c,r})=>formerYard(c,r),
  '230587698':({row})=>row(0,'stmgakbs','panel'),
  '230167109':({row})=>row(0,'gkdossr','steel'),
  '230167100':({row})=>row(2,'dsa','flat'),
  // The riverside cooperative. Two long back-to-back runs, a short north
  // run and a return wall enclose the west-facing entrance.
  '230585274':({line,strip,c,p})=>{
    const t=(x,z)=>p(12,x,z);
    line(12,0,61.21,0,7.56,'ksakDstrakSnd','panel');
    line(12,61.22,0,15.19,7.56,'aKaDgraaskmSs','flat');
    line(12,71,61.22,15.19,5.83,'sm','flat');
    line(12,80.59,71,15.24,6.01,'sa','panel');
    line(12,44.83,17.25,-7.14,-13.86,'sngadm','flat');
    line(12,17.25,44.83,-19.63,-13.86,'mkAsda','panel');
    line(12,61.23,44.83,-7.14,-15.41,'sgm','flat',{roof:'#787571'});
    strip([t(72.86,-22.97),t(72.86,-7.15),t(61.62,-7.15),t(61.62,-22.97)],'gadm','flat',{roof:'#77605a'});
    strip([t(71,-7.15),t(71,5.83),t(61.22,5.83),t(61.22,-7.15)],'sks','panel');
    drive(c,[t(-3,-3.2),t(55,-3.58),t(59,-3.57)],4.7);
    drive(c,[t(-3,-3.2),t(-4,11),t(-1,18.26),t(72,18.49),t(81.7,15.81),t(84,8),t(82,-2),t(76,-5)],4.53);
    drive(c,[t(76,-4.1),t(76,-19.4)],3.2,'#a59580',true);
    drive(c,[t(-3,-3),t(-4,-8),t(1,-22.8),t(38,-23.5)],3.1,'#a59580',true);
  },
  '230586288':({line,c,p})=>{
    line(4,-8.72,0,-1.86,7.01,'aS','panel',{height:3.16});
    line(4,0,51.9,0,7.01,'SsakAkkaam','panel');
    drive(c,[p(4,-5,-2.97),p(4,0,-2.66),p(4,49,-2.18)],3.26,'#aba08b');
  },
  '230586275':({row,c,p})=>{
    row(3,'maksd','panel');
    drive(c,[p(3,-8,-3.2),p(3,11,-3.33),p(3,25,-4.8)],4.17,'#a5957e');
  },
  '230586280':({row})=>row(3,'dsaKmk','flat'),
  '231448120':({line,c,p})=>{
    line(1,0,33.3,.38,8.78,'sWsSWsa','flat',{wall:'#d9d6cd'});
    line(1,31.5,7.1,21.4,12.5,'mmdka','flat',{height:3.17,roof:'#845859'});
    line(1,7.1,.5,21.4,12.5,'k','panel');
    drive(c,[p(1,1,-2.29),p(1,33,-2.13)],3.56,'#9a958b');
    verge(c,p(1,4,10),p(1,29,11),133,1.28);
  },
  // Pereezdnaya. The long front of the northern run starts at its red
  // eastern end door. The grass gap is visible from both the air and lane.
  '230705262':({line,c,p,r})=>{
    line(7,0,10.3,0,5.96,'Rk','panel',{height:3.04});
    line(7,10.3,21.48,0,7.74,'rO','flat');
    // The aerial shows a second, lower roof over the extension on the cut.
    const rear=[[10.3,7.74],[21.48,7.74],[21.48,12.38],[10.3,12.38]].map(([u,v])=>p(7,u,v));
    const sides=frames(rear,0),finish=paint('#b8afa0');
    const top=Math.max(...rear.map(q=>c.at(...q)))+2.32;
    c.collision.insert([rear]);
    shell(c,sides,top,top-.12,finish,'plaster',false,false);
    concreteRoof(c,sides,top,top-.12,126,paint('#716959'),finish);
    line(7,21.48,26.89,0,7.74,'p','panel',{wall:'#b4a693'});
    line(7,26.89,64.74,0,7.74,'akSrams','flat');
    line(7,72.76,152.55,0,7.74,'kSsrTaasBtswsoo','flat');
    verge(c,p(7,64.9,.56),p(7,72.52,1.2),98,1.45);
    frontagePoles(c,r);
    for(const u of [0,5.1,10.3,21.54,37.7,43.1,53.9,59.33]){
      verge(c,p(7,u-.68,-.85),p(7,u+.69,-.78),26,u<1?2.7:1.42);
    }
    drive(c,oldRowLanes[0],5.72,'#9b907f');
  },
  '230705254':({line,c,p})=>{
    line(0,0,127.45,0,7.34,'saBmdaBgrsPrBardMrakMksd','flat');
    line(0,130.06,133.27,.28,6.94,'d','steel');
    line(0,133.44,155.41,0,7.34,'krsD','flat');
    line(0,159.62,111.1,13.71,7.34,'kaasDmksoa','panel');
    line(0,111.1,55.2,13.71,7.34,'maSmrktDskd','flat');
    for(const u of [56,63,78,89,104,118,128]){
      verge(c,p(0,u-1,14.59),p(0,u+.43,14.84),29,1.22);
    }
    line(0,51.7,0,13.71,7.34,'mdgsksadDsW','flat');
    drive(c,oldRowLanes[1],5.37,'#a39987');
    verge(c,p(0,127.52,.82),p(0,129.94,3.6),76,1.48);
    for(const u of [31.86,37.17,42.48,47.79,58.4,68.99,79.66,90.29,95.59,111.5,122.13]){
      verge(c,p(0,u-.69,-.91),p(0,u+.72,-1.13),26,1.39);
    }
    verge(c,p(0,53.6,7.9),p(0,52.4,13.8),52,1.6);
    verge(c,p(0,101,14.6),p(0,112,14.03),75,1.3);
  },
  '230705224':({row})=>row(3,'admS','panel'),
  '231283376':({line,c,p})=>{
    line(0,0,7.16,0,7.36,'ad','timber');
    line(0,7.28,22.94,0,7.49,'mdpo','steel',{run:1.77});
    line(0,15.75,-2.94,13.96,7.53,'rsmkd','steel',{run:1.64});
    verge(c,p(0,0,-.71),p(0,6,-.89),46);
  },
  '231283216':({row})=>row(3,'mrdaks','steel'),
  // Demyana Bednogo. The white brick corner has a blind return towards
  // the street and wide vehicle doors onto the side drive.
  '231283338':({line})=>{
    line(0,0,6.28,0,8.31,'k','brick');
    line(1,0,17.51,0,7.03,'sak','brick',{wall:'#d1c1aa'});
  },
  '231283363':({line})=>{
    line(0,0,17.22,0,6.76,'wBw','flat');
    line(0,17.22,23.63,0,9.24,'l','panel',{height:3.27});
    line(0,23.63,47.59,-2.5,9.24,'LkaR','brick',{wall:'#bd9a7e',height:3.14});
  },
  // Popova. Corrugated timber stores face the residential yard. The
  // green steel box protrudes towards the road between two short runs.
  '232717121':({line,c,p})=>{
    line(6,0,15.29,0,8.97,'dmadmd','timber');
    line(6,15.29,19.68,0,6.95,'dd','timber');
    line(6,19.68,27.62,0,8.98,'amd','timber');
    line(6,19.68,15.29,13.15,6.95,'g','steel');
    verge(c,p(6,1,9.69),p(6,14.9,10.4),115,1.75);
    verge(c,p(6,20,9.64),p(6,27,9.7),55,1.48);
  },
  '232717112':({row})=>row(3,'dsarmapd','steel'),
  '230604656':({line,c,p})=>{
    line(5,0,14.39,0,7.88,'dmad','steel');
    line(5,14.39,24.8,-2.1,4.98,'amd','steel');
    verge(c,p(5,2,9.62),p(5,21,7.35),138,1.74);
  },
  // Izvestkovaya. Separate lower drive and upper gravel court.
  '231283298':({row})=>row(2,'agdmks','steel'),
  '231283230':({row})=>row(2,'dp','steel'),
  '231283359':({line,c,p})=>{
    line(0,-3.54,0,1.79,8.4,'s','panel');
    line(0,0,28.33,0,8.4,'wstsdr','panel');
    drive(c,[p(0,-1,-2.91),p(0,7,-5.25),p(0,18,-5.22),p(0,24,-4.14)],7.66,'#948e82');
  },
  '231283254':({row,c,p})=>{
    row(1,'dRrmr','flat',{wall:'#d4c5ae'});
    drive(c,[p(1,-7,-4.06),p(1,13,-3.59),p(1,23,-3.82)],5.64,'#ab9f88');
  },
  '231283208':({line,c,p})=>{
    line(0,.26,18.51,0,7.38,'gmass','steel');
    line(0,19,22.72,0,7.38,'s','steel');
    drive(c,[p(0,3,-4.65),p(0,16,-3.99),p(0,25,-3.11)],5.42,'#a2947c');
  }
};
export const oldRowIds=new Set(Object.keys(sites));
export function oldRowModel(c,key,r){
  let seed=Number(key)%823;
  function strip(ring,colours,style,options={}){
    if(oldRowOpen.has(key))c.collision.insert([ring]);
    const [a,b,d,e]=ring;
    for(let i=0;i<colours.length;i++){
      const t=i/colours.length,u=(i+1)/colours.length;
      const box=[mix(a,b,t),mix(a,b,u),mix(e,d,u),mix(e,d,t)];
      bay(c,box,colours[i],seed,style,options);
      seed+=5+(i%3);
    }
  }
  const row=(i,...args)=>strip(r.slice(i).concat(r.slice(0,i)),...args);
  const p=(i,x,z)=>local(r,i)(x,z);
  function line(i,x0,x1,z0,z1,...args){
    const f=local(r,i);
    strip([f(x0,z0),f(x1,z0),f(x1,z1),f(x0,z1)],...args);
  }
  sites[key]({r,c,strip,row,line,p});
}
