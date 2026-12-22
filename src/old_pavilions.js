// Two historic shops on the eastern side of the old town. Wall numbers refer
// to the original OSM rings. Dimensions and finish follow the street views.
import { block, plane, wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { drapePolygon } from './works.js';
import { paint, tone, solid, xz } from './newtown_forms.js';
import { pavilionSign } from './old_pavilions_signs.js';

export const oldPavilionIds=new Set(['412871572','231283259']);
const white=paint('#e1e1da'), grey=paint('#babbb9'), iron=paint('#575a59'), dark=paint('#343335');
const lumber=paint('#604d3e'), concrete=paint('#948671');
const groundPoint=(f,u,d)=>xz(f.point(u,0,d));
const contour=(f,pts)=>pts.map(([u,d])=>groundPoint(f,u,d));
function gravel(c,f,pts) {
  drapePolygon(c.paving,c.at,contour(f,pts),paint('#c6b79d'),.052,.55);
}

function entrance(c,f,u,halfWidth,depth) {
  const l=u-halfWidth,r=u+halfWidth;
  c.collision.insert([contour(f,[[l,0],[r,0],[r,depth],[l,depth]])]);
}

// Height of each landing is referenced to the ground at the foot of its flight.
function steps(c,f,u,w,back,landing,tread,drop,colour) {
  const l=u-w/2,r=u+w/2,run=landing+tread*2;
  const grade=c.at(...groundPoint(f,u,run))-f.point(u,0,0)[1];
  const top=grade+.052+3*drop;
  for(let i=0;i<3;i++) {
    const y=top-i*drop,d=landing+i*tread;
    block(c.b,f,l,r,grade-.31,y-.043,i?d-tread:back,d-.018,i===1?colour:concrete);
    block(c.b,f,l-.014,r+.014,y-.043,y,i?d-tread-.015:back,d,paint('#b5ab96'));
    plane(c.b,f,l,r,y-.042,y-.028,d+.004,iron);
  }
  c.collision.flight(f,l,r,landing,tread,top,drop,3);
  return top;
}

function fascia(c,f,l,r,y,h,back,front) {
  block(c.b,f,l,r,y,y+h,back,front,white);
  block(c.b,f,l-.014,r+.014,y+h-.041,y+h+.018,back,front+.036,grey);
  c.detail(b=>{
    for(let j=1;j<4;j++){
      const a=y+j*h/4;
      plane(b,f,l,r,a-.014,a+.014,front+.011,paint('#b9b6ac'));
      block(b,f,l,r,a,a+.022,front+.004,front+.039,white);
    }
    for(let x=l+.11;x<r;x+=.79)
      for(const v of [y+.06,y+h-.057])plane(b,f,x,x+.016,v,v+.016,front+.016,iron);
    for(const x of [l,r])
      for(let j=1;j<4;j++)block(b,f,x-.016,x+.016,y+h*j/4-.024,y+h*j/4+.012,back,front,grey);
  });
}

function rail(b,f,u,y) {
  const blue=paint('#2c587f');
  const line=[[1.08,.02],[1.08,.92],[1.16,.96],[1.76,.94],[2.3,.68],[2.43,.57],[2.48,.44],[2.49,-.719]];
  for(let j=1;j<line.length;j++){
    const p=([d,h])=>f.point(u,y+h,d);
    beam(b,p(line[j-1]),p(line[j]),.044,.044,blue);
  }
}

function tyre(c,f,u,d,r) {
  const [x,z]=groundPoint(f,u,d),y=c.at(x,z)+.046;
  const pt=(i,t,s)=>[x+r*t*Math.cos(i*Math.PI/10),y+s,z+r*t*Math.sin(i*Math.PI/10)];
  const section=[[.95,-.1],[1,.09],[.91,.16],[.65,.16],[.64,.115]];
  const rubber=['#3a3935','#494843','#47453f','#292a27'].map(paint);
  for(let i=0;i<20;i++){
    for(let j=0;j<4;j++)c.b.quad(pt(i,...section[j]),pt(i+1,...section[j]),
      pt(i+1,...section[j+1]),pt(i,...section[j+1]),rubber[j]);
    c.b.face(pt(i,.65,.119),pt(i+1,.65,.119),[x,y+.126,z],paint('#615140'));
  }
  c.detail(b=>{
    for(let i=0;i<7;i++){
      const p=pt(i*5,.11+(i%3)*.13,.12);
      const q=pt(i*5,.26+(i%3)*.13,.18+(i%4)*.027);
      b.face(p,q,[p[0]+.068,p[1]+.015,p[2]-.035],paint(i%2?'#6f8142':'#858941'));
    }
  });
}

// Weeds follow the ground along the gravel shoulders, leaving the treads clear.
function verge(c,f,clumps) {
  c.detail(b=>{
    let seed=2201;
    const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647};
    const leaves=['#6f803c','#587037','#577031','#939251','#8c8c43'].map(paint);
    for(const [u,d,span,width,h] of clumps) {
      for(let i=0;i<span*11;i++){
        const a=u+(rand()-.5)*span,v=d+(rand()-.5)*width;
        const [x,z]=groundPoint(f,a,v),y=c.at(x,z);
        const height=h*(.35+.65*rand());
        for(let j=0;j<7;j++){
          const angle=rand()*Math.PI*2,dx=Math.cos(angle),dz=Math.sin(angle);
          const r=rand()*.21,t=height*(.42+.58*rand());
          const root=[x+dx*r,y-.048,z+dz*r],tip=[x+dx*(r+t*.46),y+t,z+dz*(r+t*.46)];
          b.face(root,[root[0]+dz*.046,root[1]+t*.43,root[2]-dx*.046],tip,leaves[j%5]);
        }
      }
    }
  });
}

function pickets(c,a,b) {
  const f=wallFrame(a,b,0),n=Math.round(f.length/.16),gap=f.length/n;
  const h=u=>c.at(...groundPoint(f,u,0));
  for(const v of [.29,1.15])beam(c.b,f.point(0,h(0)+v,-.035),f.point(f.length,h(f.length)+v,-.035),.058,.077,lumber);
  for(let j=0;j<=n;j++){
    const u=gap*j,y=h(u),post=j%14===0||j===n;
    const height=post?1.5:1.39+.034*Math.sin(2.35*j);
    block(c.b,f,u-.052,u+.052,y-.06,y+height,post?-.12:0,.035,tone('#877d68',.86+.14*Math.cos(24*j)));
  }
  c.collision.insert([contour(f,[[0,-.055],[f.length,-.055],[f.length,.044],[0,.044]])]);
}

function hatch(c,f,u) {
  block(c.b,f,u-.84,u+.84,.81,2.39,.018,.168,iron);
  for(const side of [-1,1]){
    const x=u+.404*side;
    block(c.b,f,x-.398,x+.398,.844,2.356,.15,.212,paint(side<0?'#aeadae':'#b6b4b4'));
    c.detail(b=>{
      for(const y of [.856,1.592,2.317])block(b,f,x-.397,x+.397,y,y+.033,.207,.237,grey);
      for(const edge of [x-.39,x+.37])block(b,f,edge,edge+.02,.86,2.327,.212,.232,grey);
      for(const y of [1.06,2.04])block(b,f,x+side*.383-.056,x+side*.383+.056,y,y+.088,.217,.25,iron);
    });
  }
  c.detail(b=>{
    block(b,f,u-.116,u+.109,1.563,1.624,.231,.265,iron);
    block(b,f,u-.041,u+.041,1.494,1.583,.254,.323,dark);
    block(b,f,u-.026,u+.026,1.582,1.628,.254,.303,iron);
  });
}

function svetlanaDoor(c,f,u,t) {
  const slab=paint('#bdbcb9');
  block(c.b,f,u-.531,u+.531,t,t+2.29,1,1.053,iron);
  block(c.b,f,u-.488,u+.488,t+.022,t+2.24,1.05,1.079,slab);
  plane(c.b,f,u-.413,u+.413,t+.876,t+2.16,1.093,paint('#898c90'));
  plane(c.b,f,u-.39,u+.39,t+.902,t+2.14,1.107,paint('#aeb6b7'));
  c.detail(b=>{
    for(const x of [u-.476,u+.429])block(b,f,x,x+.047,t+.023,t+2.242,1.08,1.126,white);
    for(const y of [t+.047,t+.815,t+2.158])block(b,f,u-.431,u+.431,y,y+.046,1.08,1.122,white);
    const p=(x,y)=>f.point(u+x,t+y,1.135);
    for(const mid of [-.211,.211]){
      const pts=[p(mid,.887),p(mid+.192,1.522),p(mid,2.158),p(mid-.192,1.522)];
      for(let j=0;j<4;j++)beam(b,pts[j],pts[(j+1)%4],.014,.014,iron);
    }
    for(const du of [-.042,.042])beam(b,p(du,.886),p(du,2.16),.014,.014,iron);
    for(const y of [1.09,1.51,1.93])beam(b,p(-.042,y),p(.042,y),.011,.011,iron);
    for(const y of [.85,1.23])block(b,f,u+.383,u+.419,t+y,t+y+.028,1.122,1.221,iron);
    block(b,f,u+.383,u+.419,t+.86,t+1.253,1.19,1.227,iron);
    for(const y of [.28,1.87])block(b,f,u-.506,u-.477,t+y,t+y+.14,1.095,1.137,iron);
    // Dark notice to the left of the door. Its small print is illegible.
    block(b,f,u+.587,u+.88,t+1.49,t+1.951,1.016,1.043,paint('#593c57'));
    for(const y of [1.836,1.886])plane(b,f,u+.624,u+.835,t+y,t+y+.015,1.051,grey);
    plane(b,f,u+.617,u+.842,t+1.535,t+1.769,1.051,grey);
  });
}

function svetlana(c,ring) {
  const Y=c.at(...ring[3]);
  const walls=solid(c,ring,Y,3.04,'#d8d8cf','plaster',.12,'#968572');
  const f=walls[2],L=f.length,u=L*.618;
  block(c.b,f,-.095,L+.096,3.032,3.127,-6.13,.123,paint('#55524b'));
  block(c.b,f,-.066,L+.061,2.961,3.085,-6.07,.07,iron);
  c.detail(b=>{
    for(const w of walls) {
      for(let j=.306;j<w.length;j+=.306) {
        plane(b,w,j-.016,j+.016,.121,3.04,.011,grey);
        plane(b,w,j,j+.018,.121,3.04,.018,white);
      }
      for(const v of [.037,w.length-.037])block(b,w,v-.043,v+.043,.096,3.03,.003,.045,white);
    }
    for(let x=.03;x<L;x+=.177)block(b,f,x,x+.035,3.123,3.151,-6.126,.128,dark);
  });
  const side=walls[1];
  block(c.b,side,.26,1.54,.17,2.44,0,.043,iron);
  plane(c.b,side,.304,1.499,.203,2.378,.058,paint('#764733'));
  hatch(c,f,L*.82);
  const t=steps(c,f,u,1.68,.988,1.817,.337,.184,paint('#945f52'));
  entrance(c,f,u,.979,1.05);
  block(c.b,f,u-.977,u+.977,-.39,t-.014,.014,1.018,concrete);
  block(c.b,f,u-.977,u+.977,t-.014,2.975,-.068,1.018,white);
  for(const s of [-1,1]){
    const x=u+s*.944;
    block(c.b,f,x-.035,x+.035,t,2.966,1.014,1.046,grey);
    rail(c.b,f,u+s*.811,t);
  }
  svetlanaDoor(c,f,u,t);
  fascia(c,f,-.079,L-.886,2.827,.623,-.061,.363);
  fascia(c,f,u-1.136,u+1.136,2.83,.781,.214,1.281);
  pavilionSign(c,f,u,3.19,1.342,false);

  gravel(c,f,[[.24,5.24],[1.97,5.83],[4.6,5.31],[5.25,4.41],[5.56,2.22],[7.72,1.97],[7.62,3.2],
    [8.57,5.21],[10.69,6.11],[11.89,6.67],[11.69,8.46],[3.85,8.66],[1.06,7.86],[-.03,6.8]]);
  for(const spec of [[9.14,6.03,.335],[7.84,6.1,.437],[5.54,6.12,.384],[3.72,6.12,.349],[2.1,6.21,.35]])tyre(c,f,...spec);
  verge(c,f,[[9.45,1.15,3.2,1.68,.62],[8.36,2.91,1.21,1.33,.48],
    [4.43,2.26,2.16,1.35,.39],[3.66,.5,3.4,.42,.21],[.86,2.23,1.23,2.12,.28]]);
  pickets(c,groundPoint(f,L+.17,-.18),groundPoint(f,L+5.06,-.31));
  pickets(c,groundPoint(f,-.1,-5.77),groundPoint(f,-5.74,-5.64));
}

// Ridge and eaves are in the same local frame as the front door. The shorter
// gable intersects the perpendicular roofs along the two valleys.
function roof(c,f,lo,hi,profile,across=false) {
  const end=across?-6.48:hi;
  const p=(u,[v,h])=>{
    if(!across)return f.point(u,h,v);
    // Cut back the two eaves at the valleys so that no rafter crosses the gable.
    const t=Math.max(0,(u-end)/3.355);
    return f.point(v+(4.274-v)*t,h+(4.213-h)*t,u);
  };
  for(let j=1;j<profile.length;j++){
    const a=profile[j-1],b=profile[j];
    const color=paint(j%2?'#938b7e':'#867d71');
    c.b.quad(p(lo,a),p(lo,b),p(hi,b),p(hi,a),color);
    for(const e of (across?[lo]:[lo,hi]))beam(c.b,p(e,a),p(e,b),.116,.163,lumber);
    beam(c.b,p(lo,a),p(j===1?end:hi,a),.117,.103,j===1?lumber:iron);
    if(j===profile.length-1)beam(c.b,p(lo,b),p(end,b),.117,.113,lumber);
    c.detail(n=>{
      for(let u=lo+.067,i=0;u<hi-.04;u+=.145,i++) {
        const q=(s,[v,y])=>p(s,[v,y+.031]);
        n.quad(p(u-.042,a),p(u-.042,b),q(u,b),q(u,a),tone(color,.91+.095*Math.sin(i*1.52)));
        n.quad(q(u,a),q(u,b),p(u+.042,b),p(u+.042,a),tone(color,1.1+.12*Math.cos(i*1.2)));
      }
    });
  }
}

// Profiled siding on the shop and the old sheds. One panel is missing on
// the long wall by the lane. The exposed diagonal sheathing shows through.
function sheeting(c,f,cap,west=false) {
  const gap=west?[8.35,8.96]:null;
  if(gap){
    const [l,r]=gap;
    plane(c.b,f,l-.02,r+.02,.07,3.025,.025,paint('#6a5a42'));
    c.detail(n=>{
      for(let y=.034;y<3;y+=.105){
        const width=Math.min(r-l,3.043-y);
        beam(n,f.point(l,y,.04),f.point(l+width,y+width,.04),.018,.017,paint('#423931'));
      }
      for(const y of [.93,1.75,2.91])block(n,f,l,r,y,y+.049,.04,.079,lumber);
    });
  }
  c.detail(n=>{
    let seed=4325;
    const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647};
    for(let u=.062;u<f.length-.042;u+=.165) {
      if(gap&&u>gap[0]&&u<gap[1])continue;
      const high=cap(u);
      // Trapezoid folds in the galvanized sheet.
      const profile=[[-.048,.001],[-.023,.034],[.023,.034],[.048,.001]];
      for(let k=0;k<3;k++){
        const low=([x,d])=>f.point(u+x,.09,d),top=([x,d])=>f.point(u+x,high,d);
        n.quad(low(profile[k]),low(profile[k+1]),top(profile[k+1]),top(profile[k]),
          tone('#cccdc6',[.85,1,.9][k]+.08*rand()));
      }
      const density=west?(u<6.6?.64:.28):.1;
      if(rand()>density)continue;
      const left=u+.037*rand()-.018,y0=.096+rand()**3*1.7;
      const y1=high-(high-y0)*rand()**1.6;
      const count=west?17:6;
      const width=(.004+.032*rand())*(west?1:.55);
      let edge=0;
      for(let j=0;j<count;j++) {
        const y=y0+(y1-y0)*j/count,h=(y1-y0)/count;
        const next=width*(.28+rand())*(1-(j/count)**2);
        if(rand()>.12)n.quad(f.point(left-edge,y,.042),f.point(left+edge,y,.042),
          f.point(left+next,y+h,.042),f.point(left-next,y+h,.042),tone('#935636',.69+.67*rand()));
        edge=next;
        const x=left+.107*rand()-.054;
        n.face(f.point(x-.009,y+.023,.051),f.point(x+.011,y,.051),f.point(x+.006,y+.081,.051),paint('#73412c'));
      }
    }
  });
}

function oldGables(c,walls) {
  const f=walls[8],west=walls[9],north=walls[0];
  const base=3.067,peak=4.173,apex=3.126;
  c.b.face(west.point(0,base-.061),west.point(apex,peak),west.point(apex*2,base-.061),paint('#ceccc1'));
  c.b.face(north.point(0,base-.061),north.point(north.length/2,peak),north.point(north.length,base-.061),paint('#c5c4bc'));
  roof(c,f,-.016,8.781,[[.263,3.032],[-3.126,4.217],[-6.511,3.032]]);
  roof(c,f,-12.824,-3.163,[[-.083,3.035],[4.274,4.213],[8.723,3.035]],true);
  const top=u=>base+Math.max(0,1-Math.abs(u-apex)/apex)*(peak-base);
  sheeting(c,west,top,true);
  sheeting(c,f,()=>base);
  sheeting(c,north,u=>base+Math.max(0,1-Math.abs(1-2*u/north.length))*(peak-base));
  for(const u of [.16,1.95,4.05,6.19,7.81,9.66,11.5]) {
    const y=top(u)-.161;
    block(c.b,west,u-.086,u+.086,y,y+.145,-.04,.184,lumber);
  }
  for(const u of [.14,2.13,4.16,5.96,7.85])
    block(c.b,f,u-.073,u+.073,2.926,3.059,-.019,.235,lumber);
}

function timberWing(c,walls) {
  const w=walls[6],L=w.length;
  const outline=[[.228,3.034],[-1.328,5.378],[-4.318,6.243],[-7.336,5.378],[-8.757,3.034]];
  roof(c,w,-.22,L+.232,outline);
  // Both ends are boarded up to the broken pitch of the roof.
  for(const side of [0,L]){
    const p=([d,y])=>w.point(side,y,d);
    const [a,b,v,g,e]=outline.map(p);
    c.b.quad(a,b,g,e,paint('#826945'));
    c.b.face(b,v,g,paint('#715841'));
    c.detail(n=>{
      const sign=side===0?-1:1;
      const edge=(x,y)=>w.point(side+.024*sign,y,-x);
      for(let x=.049;x<8.571;x+=.118) {
        const h=Math.min(3.23+1.44*x,3.23+1.44*(8.54-x),6.167-.288*Math.abs(x-4.32));
        n.quad(edge(x,3.05),edge(x+.025,3.05),edge(x+.025,h),edge(x,h),paint('#554434'));
      }
      for(const [x,l,y] of [[.05,8.48,3.121],[1.23,7.322,5.16],[2.572,6.028,5.691]]) {
        beam(n,edge(x,y),edge(l,y),.126,.119,lumber);
      }
      for(let i=0;i<8;i++) {
        const x=2.865+.359*i;
        beam(n,edge(x,4.473),edge(x+.243,4.473),.043,.079,dark);
      }
    });
  }
  for(const wall of [w,walls[5],walls[7]]) {
    plane(c.b,wall,0,wall.length,.129,3.047,.036,paint('#796149'));
    c.detail(n=>{
      for(let y=.148;y<3.033;y+=.157)plane(n,wall,0,wall.length,y,y+.022,.045,lumber);
      for(const x of [.078,wall.length-.078])block(n,wall,x-.064,x+.064,.09,3.053,.035,.106,lumber);
    });
  }
  // A blue metal return is visible behind the shop's entrance.
  block(c.b,walls[7],.022,walls[7].length-.013,.061,2.55,.054,.115,paint('#37536b'));
}

function parusEntry(c,f,u,t) {
  const l=u-1.246,r=u+1.246;
  entrance(c,f,u,1.247,1.237);
  block(c.b,f,l,r,-.29,t,.018,1.268,concrete);
  block(c.b,f,l,r,t,2.924,.022,.953,paint('#c3c5c2'));
  for(const x of [l+.073,u,r-.073])block(c.b,f,x-.08,x+.08,t,2.763,.932,1.263,white);
  for(const side of [-1,1]){
    const x=u+side*.58;
    plane(c.b,f,x-.498,x+.498,t,t+2.295,.967,dark);
    block(c.b,f,x-.474,x+.474,t+.043,t+2.23,.953,.991,paint('#564435'));
    for(const [a,b] of [[.117,.75],[.844,2.1]])
      plane(c.b,f,x-.403,x+.403,t+a,t+b,1.002,paint('#363735'));
    c.detail(n=>{
      for(let j=0;j<4;j++) {
        const v=x-.401+j*.2;
        plane(n,f,v,v+.186,t+.12,t+.738,1.015,tone('#645648',.73+.09*j));
      }
      plane(n,f,x-.401,x+.401,t+.843,t+2.095,1.018,paint('#404443'));
      const k=x-side*.354;
      block(n,f,k-.018,k+.018,t+.82,t+1.19,1.077,1.116,grey);
      for(const y of [.827,1.154])block(n,f,k-.018,k+.018,t+y,t+y+.029,1.013,1.085,iron);
    });
  }
  block(c.b,f,l,r,2.64,2.822,.945,1.258,white);
  for(const x of [l+.046,r-.046])block(c.b,f,x-.05,x+.05,t,2.744,.026,1.274,white);
  c.detail(n=>{
    for(let d=.096;d<1.2;d+=.138)
      for(const x of [l,r])block(n,f,x-.038,x+.038,t+.018,2.71,d,d+.061,paint('#cdcdc5'));
    for(let x=l+.036;x<r;x+=.143)block(n,f,x,x+.045,2.615,2.714,1.248,1.288,grey);
  });
  fascia(c,f,l-.225,r+.219,2.719,.657,-.012,1.471);
  pavilionSign(c,f,u,3.097,1.55,true);
}

function vent(c,f,u) {
  block(c.b,f,u-.886,u+.886,1.855,2.347,.011,.075,lumber);
  plane(c.b,f,u-.84,u+.84,1.884,2.292,.094,paint('#383d3a'));
  c.detail(n=>{
    for(let y=1.899;y<2.304;y+=.096)block(n,f,u-.852,u+.852,y,y+.017,.094,.137,grey);
    for(const x of [u-.735,u+.735])block(n,f,x-.012,x+.012,1.887,2.299,.104,.137,iron);
    for(let i=0;i<3;i++) {
      const y=1.916+i*.117;
      let a=f.point(u,y,.14);
      for(let j=1;j<=8;j++){
        const r=Math.PI*j/4,b=f.point(u+.075*Math.sin(r),y+.061*(1-Math.cos(r)),.14);
        beam(n,a,b,.012,.012,grey);
        a=b;
      }
    }
  });
}

function blueGate(c) {
  // Clad the existing fence segment along its surveyed centreline.
  const f=wallFrame([1464.5,795.2],[1460,805.1],0),L=f.length;
  const panel=paint('#2b4991'),rail=paint('#3f4b58');
  const grade=u=>c.at(...groundPoint(f,u,0));
  const n=5;
  for(let j=0;j<n;j++){
    const l=L*j/n-.001,r=L*(j+1)/n+.001;
    const bottom=Math.min(grade(l),grade(r))-.123,top=Math.max(grade(l),grade(r))+2.02;
    block(c.b,f,l,r,bottom,top,-.075,.075,tone(panel,1-j*.04));
    block(c.b,f,l-.015,r+.015,top-.008,top+.056,-.097,.097,rail);
    c.detail(b=>{
      for(let v=l+.062;v<r-.034;v+=.118)
        for(const face of [-1,1])plane(b,f,v,v+.033,bottom,top,.083*face,paint('#213d7c'));
      if(j===0||j===1)
        for(const y of [.3,1.69])block(b,f,l+.044,l+.32,top-y,top-y+.044,-.119,-.084,rail);
    });
    block(c.b,f,l-.056,l+.056,bottom,top+.133,-.119,.119,rail);
  }
  block(c.b,f,L-.06,L+.06,grade(L)-.126,grade(L)+2.12,-.117,.117,rail);
  c.collision.insert([contour(f,[[0,-.079],[L,-.079],[L,.079],[0,.079]])]);
}

function sandPile(c,f) {
  const N=15;
  const rim=(i,s)=>{
    const a=i*Math.PI*2/N,rad=s*(.92+.092*Math.cos(3*a)+.04*Math.sin(7*a));
    const [x,z]=groundPoint(f,6.72+2.98*rad*Math.cos(a),.418+s*1.024+1.56*rad*Math.sin(a));
    return [x,c.at(x,z)+1.086-1.246*s+.071*Math.sin(4*a)*s,z];
  };
  for(let i=0;i<N;i++) {
    const colour=tone('#a68f69',1+.086*Math.sin(i*21));
    c.b.face(rim(i,0),rim(i,.43),rim(i+1,.43),colour);
    c.b.quad(rim(i,.43),rim(i,1),rim(i+1,1),rim(i+1,.43),colour);
  }
  c.collision.insert([Array.from({length:N},(_,i)=>xz(rim(i,.692)))]);
}

function parus(c,ring) {
  const Y=c.at(...ring[8]),walls=solid(c,ring,Y,3.066,'#cfcec8','plaster',.107,'#857564');
  const f=walls[8],u=f.length*.326;
  oldGables(c,walls);
  timberWing(c,walls);
  const t=steps(c,f,u,2.681,1.17,1.586,.327,.136,concrete);
  parusEntry(c,f,u,t);
  vent(c,f,f.length*.772);
  gravel(c,f,[[.21,2.32],[1.144,1.61],[4.331,1.657],[5.93,3.108],[8.223,2.672],[10.186,1.15],
    [11.826,1.39],[11.624,4.265],[7.313,5.573],[4.312,5.755],[1.042,6.347]]);
  verge(c,f,[[5.55,.921,1.944,1.38,.68],[7.4,.46,1.92,.48,.52],
    [4.947,1.89,.601,.68,.48],[.633,2.37,.926,1.32,.82],[5.15,2.92,1.22,.46,.27]]);
  blueGate(c);
  sandPile(c,walls[9]);
}

export function oldPavilionModel(c,key,ring) {
  if(key==='412871572')parus(c,ring);
  if(key==='231283259')svetlana(c,ring);
}
