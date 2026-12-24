// Пионерлагерь на левом берегу Вильвы. План по снимку 02.04.2008.
// Видимые в 2016 г. основания задают ритм секций двух длинных зданий.
// Раскладка окон, отделка и детали входов — реконструкция по аналогии.
import {wallFrame} from './architecture.js';
import {col,skin,window as sash} from './ne_pol_houses.js';
import {mid,houseFrame,rect,panel,rod,cladding,roof,sheet,flue,awning,door,footing,
        downpipe,chalk,zinc,iron,charcoal} from './west_gorodki_shapes.js';

const stone='#948b7f',chalkboard='#586d64',pine='#45635a',red='#945749',
  sand='#d8cdaf',sea='#598187',ash='#cec6ac';

function light(c,f,u,y,w,h,key,parts=3,depth=0){
  // Keep the dark opening in the long view when the glazing batch drops out.
  panel(c.b,f,u,w,y,h,depth+.012,'#566365');
  sash(c,f,u,y,w,h,key,{trim:chalk,sashes:parts,depth,kind:h>1.67?'hall':'room'});
  if(h<=1.72)panel(c.detail,f,u,w,y+h*.717,.048,depth+.088,chalk);
}

function sillLine(c,f,y,paint,depth=.036){
  panel(c.detail,f,f.length*.5,f.length,y,.092,depth,paint);
}

function entrance(c,f,u,y,paint,wide){
  const width=wide?1.79:1.476;
  const rise=2.18;
  panel(c.detail,f,u,width+.69,y-.028,rise+.26,.03,paint);
  door(c,f,u,y,width,rise,paint,true,.053);
  awning(c,f,u,y+rise+.27,width+.92,1.58,zinc);
  footing(c,f,u,y,width+.71,3.62,iron,1.073,stone);
  for(const side of [-1,1]){
    const x=u+side*(width*.5+.234);
    rect(c.detail,f,x,.092,y,2.42,.06,.154,ash);
    rect(c.fine,f,x,.12,y+1.71,.24,.157,.265,'#ebd4a5');
  }
}

// The passage across the downhill front of the southern building lies within
// the roof outline. The upper windows sit behind the posts and handrail.
function gallery(c,f,level,top,wall){
  const L=f.length,step=L/10,deck=level+3.076,d=-1.34;
  skin(c.brick,f,0,L,deck,top,d,wall,2.31,1.92);
  rect(c.b,f,L/2,L,deck-.156,.156,d,.096,stone);
  rect(c.b,f,L/2,L,top-.16,.159,d,.02,ash);
  rect(c.detail,f,L/2,L,deck+.827,.075,-.035,.096,pine);
  rect(c.detail,f,L/2,L,deck+.142,.063,-.028,.086,pine);
  for(let i=0;i<=10;i++){
    const u=Math.min(L-.064,Math.max(.064,i*step));
    rect(c.b,f,u,.129,deck,top-deck,-.106,.039,chalk);
    if(i===10)break;
    const x=(i+.5)*step;
    if(i===0||i===9)door(c,f,x,deck,1.28,2.135,pine,true,d);
    else light(c,f,x,deck+.781,1.827,1.54,606+i,3,d);
    for(let k=1;k<10;k++)rect(c.fine,f,step*(i+k/10),.034,deck+.17,.666,.013,.045,pine);
  }
}

function bay(c,f,n,y,key,span=f.length){
  for(let i=0;i<n;i++){
    const u=(i+.5)*span/n;
    light(c,f,u,y,Math.min(2.04,span/n-.65),1.55,key+i);
  }
}

// The small projecting return under the western eaves has its own low roof.
function riverWing(c,b,z,level,top){
  const frame=wallFrame(b.p[3],b.p[6],z.Y),bar=z.faces[4];
  const h=level+2.89;
  skin(c.brick,frame,0,frame.length,h-.03,top,0,b.wall);
  sillLine(c,frame,level+3.041,red);
  bay(c,frame,2,level+3.89,627);
  const p=frame.point,l=-.315,r=frame.length+.315;
  sheet(c,[p(l,h,3.51),p(r,h,3.51),p(r,h+.55,-.06),p(l,h+.55,-.06)],b.roof);
  rod(c.detail,p(l,h,3.51),p(r,h,3.51),.129,ash);
  for(const i of [3,4,5]){
    const f=z.faces[i];
    cladding(c,f,z.bottom,level,h,b.wall,stone,c.boards);
    if(i!==4){
      const u=i===3?0:f.length;
      const A=f.point(0,h),B=f.point(f.length,h),D=f.point(u,h+.546);
      c.b.face(A,B,D,col(b.wall));
      light(c,f,f.length/2,level+.862,1.35,1.4,163+i,2);
    }
  }
  bay(c,bar,3,level+.806,173);
}

// Reserve both staircase bays before subdividing the intervening wall.
function axes(length,entries){
  if(entries.length){
    const [a,b]=entries.map(v=>v*length);
    const inside=Array.from({length:8},(_,i)=>a+(b-a)*i/7);
    return [a*.428,...inside,b+(length-b)*.572];
  }
  const n=Math.round(length/3.43);
  return Array.from({length:n},(_,i)=>(i+.5)*length/n);
}

function dormitory(c,b,z,level,top){
  const isRiver=b.custom==='river',isLower=b.custom==='lower';
  const accent=isLower?pine:isRiver?red:sea;
  const f0=z.faces[0],L=f0.length;
  for(const [i,f]of z.faces.entries()){
    if(isRiver&&[3,4,5].includes(i))continue;
    const front=i===b.front,terrace=isLower&&i===2,span=f.length;
    const long=span>19;
    cladding(c,f,z.bottom,level,terrace?level+3.076:top,b.wall,stone,c.brick);
    if(terrace)gallery(c,f,level,top,b.wall);
    else{
      sillLine(c,f,level+3.038,accent);
      sillLine(c,f,top-.344,accent);
    }
    if(long){
      const centres=axes(span,front?b.entries:[]);
      for(const [j,u]of centres.entries()){
        const seed=43*i+j*11;
        if(front&&(j===1||j===centres.length-2)){
          const x=u;
          entrance(c,f,x,level,accent,false);
          panel(c.detail,f,x,2.34,level+2.773,2.894,.043,accent);
          light(c,f,x,level+3.075,1.72,2.277,720+seed,3,.062);
          rect(c.fine,f,x,2.13,level+2.975,.081,.057,.274,zinc);
        }else{
          light(c,f,u,level+.804,1.924,1.541,201+seed);
          if(!terrace)light(c,f,u,level+3.876,1.924,1.541,309+seed);
          panel(c.detail,f,u,.543,level-.299,.164,.03,'#5e5951');
        }
        if(j>0)panel(c.fine,f,(centres[j-1]+u)*.5,.035,z.bottom,level-z.bottom-.055,.016,'#6f695e');
      }
      for(const x of [.21,span-.21])downpipe(c,f,x,top-.05);
    }else if(span>5){
      for(const v of [.224,.776]){
        light(c,f,v*span,level+.865,1.31,1.43,321+i,2);
        light(c,f,v*span,level+3.938,1.31,1.43,341+i,2);
      }
      if(front)entrance(c,f,span*b.entries[0],level,accent,true);
      else{
        for(const v of [.084,.916])rect(c.detail,f,v*span,.168,level,top-level-.17,.024,.089,ash);
        panel(c.detail,f,span/2,.633,level-.29,.139,.027,'#53504b');
      }
      panel(c.detail,f,span/2,.827,top+.354,.412,.463,charcoal);
      for(let k=0;k<4;k++)panel(c.fine,f,span/2,.86,top+.383+k*.108,.043,.479,ash);
    }
  }
  if(isRiver)riverWing(c,b,z,level,top);
  roof(c,f0,-.451,L+.451,-b.depth-.436,.436,top,b.rise,b.roof,'gable',true,b.wall,ash);
  for(const u of [L*.19,L*.5,L*.81]){
    flue(c,f0,u,-b.depth*.437,top+b.rise-.46,.954,.573,stone);
  }
}

function communal(c,b,z,level,top){
  const [f]=z.faces,L=f.length;
  for(const [i,a]of z.faces.entries()){
    cladding(c,a,z.bottom,level,top,b.wall,stone,c.plaster);
    sillLine(c,a,top-.458,red);
    sillLine(c,a,level+.194,ash);
    if(i%2){
      for(let j=1;j<=3;j++)light(c,a,j*a.length/4,level+1.31,1.77,1.646,44*i+j,2);
      continue;
    }
    for(let k=0;k<8;k++){
      const u=(k+.5)*a.length/8;
      if(i===0&&k===5)entrance(c,a,a.length*b.entries[0],level,red,true);
      else if((i===0&&k>=6)||(i===2&&k<2))
        light(c,a,u,level+1.536,1.855,1.185,543+i+k,2);
      else light(c,a,u,level+.714,2.727,2.208,263+i+k,4);
      if(k)rect(c.detail,a,k*a.length/8,.23,level,top-level-.158,.024,.117,sand);
    }
    for(const u of [.208,a.length-.208])downpipe(c,a,u,top-.02);
  }
  const seam=L*.572;
  roof(c,f,-.48,seam,-b.depth-.4,.4,top,b.rise,b.roof,'gable',true,sand,iron);
  roof(c,f,seam+.021,L+.42,-b.depth-.4,.4,top,.921,'#91938b','gable',true,b.wall,zinc);
  flue(c,f,L*.777,-4.71,top+.27,1.94,.826,red);
  flue(c,f,L*.864,-6.3,top+.548,.973,.72,ash);
}

function annex(c,b,z,level,top){
  const [f]=z.faces;
  for(const [i,a] of z.faces.entries()){
    cladding(c,a,z.bottom,level,top,b.wall,stone,c.boards);
    rect(c.detail,a,.077,.157,level,top-level,0,.068,chalkboard);
    if(i===b.front){
      entrance(c,a,a.length*b.entries[0],level,chalkboard,false);
      for(const x of [.22,.776])light(c,a,a.length*x,level+.741,1.49,1.33,106+i,2);
    }else{
      const n=[6,3,0,1,3,1][i];
      for(let k=0;k<n;k++)light(c,a,a.length*(k+.5)/n,
        level+(i===0?1.314:.74),1.36,i===0?.902:1.36,316+i+k,2);
    }
    sillLine(c,a,top-.263,chalkboard);
  }
  const seam=z.faces[4].length;
  roof(c,f,-.324,seam,-z.faces[5].length-.311,.379,top,b.rise*.687,b.roof,'gable',true,sand,chalkboard);
  roof(c,f,seam+.016,f.length+.307,-b.depth-.344,.379,top,b.rise,b.roof,'gable',true,sand,chalkboard);
  flue(c,f,4.1,-2.28,top+.338,.922,.497,stone);
}

function seat(c,p){
  const f=wallFrame(p[0],p[1],c.at(...mid(p)));
  const w=f.length;
  for(const x of [.237,w-.237]){
    for(const d of [-.079,-.431]){
      const [a,y,z]=f.point(x,0,d);
      const low=c.at(a,z)-y-.098;
      rect(c.detail,f,x,.092,low,.387-low,d-.05,d+.05,iron);
    }
    rect(c.detail,f,x,.097,.357,.052,-.51,-.006,iron);
    rod(c.detail,f.point(x,.32,-.438),f.point(x,.883,-.557),.077,iron);
  }
  for(const d of [-.494,-.324,-.154])
    rect(c.detail,f,w*.5,w,.399,.063,d,d+.147,chalkboard);
  for(const h of [.592,.749])
    rect(c.detail,f,w*.5,w,h,.131,-.475,-.424,pine);
}

function concrete(c,p){
  // The far end of the north path has the same light rectangular outline
  // in both surveys. Draw just the low edging and slab joints.
  for(let i=0;i<4;i++){
    const f=wallFrame(p[i],p[(i+1)%4],0);
    const on=(u,d=0)=>{
      const [x,,z]=f.point(u,0,d);
      return [x,c.at(x,z)+.071,z];
    };
    const n=Math.ceil(f.length/.89);
    for(let j=0;j<n;j++){
      if(i===2&&j>=2&&j<n-2)continue;
      rod(c.detail,on(j*f.length/n),on((j+1)*f.length/n),.189,stone,.092);
    }
    if(i===1)for(let j=1;j<5;j++)for(let k=0;k<10;k++){
      const u=f.length*j/5,w=8.75/10;
      rod(c.fine,on(u,-k*w),on(u,-(k+1)*w),.042,'#827f71',.038);
    }
  }
}

export function detail(cell,ground,context,plan){
  for(const b of plan.buildings){
    const c=cell(...mid(b.p)),z=houseFrame(c,b);
    // West and upper entrances look uphill. Keep a third low riser in front
    // of these doors where the path starts to climb through the cut.
    const uphill=b.custom==='river'||b.custom==='upper';
    const level=Math.max(uphill ? .634 : .436,z.hi+.156),top=b.height+level-.436;
    if(b.custom==='upper')communal(c,b,z,level,top);
    else if(b.custom==='angle')annex(c,b,z,level,top);
    else dormitory(c,b,z,level,top);
  }
  for(const p of plan.solids)seat(cell(...mid(p)),p);
  for(const [kind,p] of plan.plots)if(kind==='concrete')concrete(cell(...mid(p)),p);
}
