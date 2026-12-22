// Four surveyed two-storey wooden houses. Positions along a façade in the
// tables below run from left to right as viewed from the street. The frames
// used by the town renderer run in the opposite direction.
import { block, plane } from './architecture.js';
import { beam, shell } from './plant.js';
import { paint, tone, surface } from './newtown_forms.js';
import { lettering } from './old_materials.js';

const chalk=paint('#e4e2d6'), soot=paint('#25232a'), board=paint('#6d5b4e');
const iron=paint('#544e4a'), zinc=paint('#acaaa1'), faded=paint('#96887d');
const bark=paint('#625348'), coal=paint('#393339'), white=paint('#e8e8e1');
const timber=['#564742','#63504a','#65554e','#5c4945','#766054','#574b47'].map(paint);
const reflections=['#677076','#4e545b','#666469','#7d8180','#4d4b46','#535962'].map(paint);
const colors=['#4f6b38','#627b42','#758846','#889255','#557342','#708447'].map(paint);
const age=i=>timber[i%timber.length];

function streetFrame(f){
  return {...f, point:(x,y,d=0)=>f.point(f.length-x,y,d)};
}

// A light with one or two complete pairs of casements. The old frames have
// small upper vents and a glazing bar across the lower leaves. The replacement
// units in the middle of Клубная 3 have no lower bar.
function sash(c,s,f,x,y,width,h,pairs,style,index){
  const l=x-width/2,r=x+width/2,t=y+h;
  const modern=style==='white', dark=style==='dark';
  const wood=modern?chalk:style==='open'?paint('#cdb36d'):style==='blue'?paint('#87b4c6'):
    dark?paint('#a48674'):style==='grey'?paint('#aaa8a0'):paint('#d2cbc1');
  const frame=modern?paint('#aeaaa0'):tone(age((index+2)%6),1.27);
  plane(c.b,f,l-.151,r+.151,y-.128,t+.166,.077,soot);
  plane(c.b,f,l-.118,r+.118,y-.08,t+.13,.092,frame);
  plane(c.b,f,l,r,y,t,.107,reflections[index%6]);
  c.detail(b=>{
    const transom=y+h*.705,base=y+h*.36;
    const n=s.id===423||s.id===424&&width>1.25&&width<1.8?3:2*pairs,w=width/n;
    for(let k=0;k<n;k++){
      const a=l+k*w;
      // The broken upper pane on Крупской 10, and uneven curtains behind glass.
      const damaged=(style==='broken'||style==='vent')&&k===0;
      if(!damaged && (index+k)%4===0){
        const fabric=paint(index%3?'#a19a92':'#b8b5ac');
        b.quad(f.point(a,y,.114),f.point(a+w,y,.114),f.point(a+w,transom-.107,.114),f.point(a,transom-.04,.114),fabric);
        for(let i=1;i<=3;i++)plane(b,f,a+w*i/4-.013,a+w*i/4+.013,y,transom-.17,.121,tone(fabric,.76));
      }
      if(damaged)plane(b,f,a,a+w,style==='vent'?transom:base,style==='vent'?t:transom,.123,soot);
      if(!modern)plane(b,f,a+.013,a+w-.013,base-.018,base+.018,.129,wood);
      if(k){
        const e=n===4&&k===2?.059:.026;
        plane(b,f,a-e,a+e,y,t,.141,n===4&&k===2?frame:wood);
      }
    }
    plane(b,f,l,r,transom-.031,transom+.031,.148,wood);
    for(const u of [l,r])plane(b,f,u-.029,u+.029,y,t,.141,wood);
    for(const v of [y,t])plane(b,f,l-.028,r+.028,v-.028,v+.028,.146,wood);
    const col=tone(frame,1.08);
    for(const u of [l-.096,r+.096])block(b,f,u-.053,u+.053,y-.12,t+.115,.06,.15,col);
    block(b,f,l-.178,r+.178,t+.086,t+.155,.064,.211,tone(frame,.83));
    block(b,f,l-.162,r+.162,y-.117,y-.05,.049,.232,col);
    if(!modern){
      if(s.id===423||s.id===424){
        block(b,f,x-.096,x+.096,t+.111,t+.197,.098,.167,frame);
        b.face(f.point(x-.102,t+.175,.174),f.point(x,t+.229,.174),f.point(x+.102,t+.175,.174),col);
      }
      plane(b,f,l-.122,r+.122,t+.112,t+.13,.217,tone(frame,1.55));
      plane(b,f,l-.151,r+.151,y-.086,y-.063,.237,tone(frame,1.48));
    }
    if(style==='open'){
      const p=(dx,v)=>f.point(l-.65*dx,v,.139+.46*dx);
      b.quad(p(0,y),p(1,y),p(1,t),p(0,t),reflections[2]);
      for(const v of [y,transom,t])beam(b,p(0,v),p(1,v),.043,.055,faded);
      beam(b,p(1,y),p(1,t),.054,.058,faded);
    }
  });
}

function siding(c,s,f,col,posts,planks=false){
  const w=f.length;
  const repeat=planks?2.68:2.5,rows=planks?16:12;
  const bands=[.91,1.13,1.01,.98,1.23,1.08,.84,1.18,1.11].map(k=>tone(col,k));
  const sections=[0,...posts,w];
  for(let j=1;j<sections.length;j++){
    const a=sections[j-1],r=sections[j];
    for(let k=Math.floor(s.cap*rows/repeat);k*repeat/rows<s.top;k++){
      const y=Math.max(s.cap,k*repeat/rows),high=Math.min(s.top,(k+1)*repeat/rows);
      const color=bands[(j*4+k*k+5*k)%bands.length];
      surface(planks?c.boards:c.log,f,a,r,y,high,.045,color,3.53,repeat);
    }
  }
  const dark=tone(col,.59);
  for(const x of [.103,w-.103,...posts])block(c.b,f,x-.084,x+.084,s.cap,s.top,.04,.127,dark);
  c.detail(b=>{
    for(const x of posts){
      if(planks){
        plane(b,f,x-.041,x+.041,s.cap,s.top,.141,tone(col,1.16));
      }else{
        for(let j=0;j<28;j++){
          const base=s.cap+j*.209;
          block(b,f,x-.093,x+.093,base,base+.17,.12,.184,age(j%6));
        }
      }
    }
    for(let n=0;n<28;n++){
      const y=s.cap+.21*n+.013;
      // Weathered edges are broken up between the building's vertical joints.

      for(let j=1;j<sections.length;j++){
        const a=sections[j-1],r=sections[j],k=(j*3+n*7)%11;
        if(k<4)plane(b,f,a,r,y,y+.014,.054,k===0?tone(col,1.31):dark);
      }
    }
  });
}

function porch(c,s,f,threshold){
  const u=s.doorU,h=threshold;
  if(h===undefined)return;
  const a=u-1.77,r=u+1.77,d=1.72;
  const height=v=>h+2.83-v*.228;
  c.detail(b=>{
    const p=(x,v)=>f.point(x,height(v),v);
    b.quad(p(a,0),p(r,0),p(r,d),p(a,d),paint('#756b61'));
    for(let i=0;i<17;i++)beam(b,p(a+i*(r-a)/16,0),p(a+i*(r-a)/16,d),.028,.031,iron);
    beam(b,p(a,d),p(r,d),.083,.114,coal);
    for(const x of [a+.16,r-.16]){
      const ground=v=>{const [X,Y,Z]=f.point(x,0,v);return c.at(X,Z)-Y;};
      beam(b,f.point(x,ground(d-.19)-.04,d-.19),p(x,d-.19),.145,.145,board);
      beam(b,p(x,0),p(x,d),.125,.147,board);
      beam(b,f.point(x,h+1.69,d-.19),p(x,.62),.077,.081,board);
      const level=h+.81;
      for(let j=0;j<3;j++){
        const y=level-.163*j;
        beam(b,f.point(x,y,.05),f.point(x,y,d-.135),.062,.126,age(j+1));
      }
      beam(b,f.point(x,level+.113,.05),f.point(x,level+.113,d-.135),.1,.058,faded);
    }
    const side=u-1.578;
    plane(b,f,side-.219,side+.219,h+1.72,h+1.96,.166,board);
    plane(b,f,side-.187,side+.187,h+1.74,h+1.94,.171,paint('#c9c5b5'));
    for(let j=0;j<3;j++)plane(b,f,side-.14,side+.14,h+1.781+j*.047,h+1.79+j*.047,.179,iron);
  });
}

// 2018-07 Крупской 10 and Клубная 1. 2013-07 Клубная 3 and Крупской 23.
// Keep the unsurveyed sides on the district's normal window layout.
export function timberLights(c,s,wall,i,threshold){
  const id=s.id;
  const side=id===423&&i===s.door;
  if(!side&&(s.front!==i||![245,276,423,424].includes(id)))return false;
  const f=streetFrame(wall),w=f.length;
  const ticks=arr=>arr.map(k=>k*w);
  if(id===245){
    siding(c,s,f,paint('#76605f'),ticks([.205,.416,.578,.793]),true);
    const positions=ticks([.104,.311,.5,.689,.895]);
    for(let row=0;row<2;row++)positions.forEach((x,k)=>{
      const pair=k===1||k===3;
      const style=k===2?(row?'broken':'vent'):k===3||k===4?'grey':'cream';
      sash(c,s,f,x,.82+s.pitch*row,pair?2.23:1.05,1.555,pair?2:1,style,k+row*7);
    });
  }else if(id===424){
    siding(c,s,f,paint('#645052'),ticks([.142,.275,.46,.667,.824]));
    const positions=ticks([.07,.213,.343,.428,.529,.621,.754,.915]);
    const widths=[1.16,1.46,1.44,1.19,1.16,1.19,1.97,1.38];
    const upper=['dark','grey','grey','cream','white','white','open','dark'];
    const lower=['grey','grey','dark','grey','grey','dark','grey','grey'];
    for(let row=0;row<2;row++)positions.forEach((x,k)=>{
      const wide=k===6;
      sash(c,s,f,x,.78+s.pitch*row,widths[k],wide?1.72:1.58,wide?2:1,
        (row?upper:lower)[k],k+row*5);
    });
  }else if(id===276){
    siding(c,s,f,paint('#65514f'),ticks([.335,.952]));
  }else if(side){
    const u=s.doorU;
    const wood=paint('#675d5a');
    for(const [a,r] of [[0,u-.72],[u+.72,w]])surface(c.log,wall,a,r,s.cap,s.top,.023,wood,3.53,2.5);
    surface(c.log,wall,u-.72,u+.72,threshold+2.23,s.top,.023,wood,3.53,2.5);
    // This wall recedes to the left of the two-window end. The existing
    // stair flight stays clear between the two posts of its extended porch.
    for(let row=0;row<2;row++){
      const centers=row?[2.1,5.33,8.85,12.69,17.04,21.38,25.57,30.33]:
        [2.1,4.96,11.14,14.79,18.66,22.54,26.41,30.31];
      centers.forEach((x,k)=>{
        if(!row&&Math.abs(u-x)<1.95)return;
        sash(c,s,wall,x,.816+row*s.pitch,1.39,1.56,1,!row&&k===2?'blue':'grey',k+row*11);
      });
    }
    porch(c,s,wall,threshold);
  }else{
    siding(c,s,f,paint('#675d5a'),ticks([.43]));
    for(let row=0;row<2;row++)for(let k=0;k<2;k++){
      sash(c,s,f,w*[.158,.666][k],.722+row*s.pitch,1.49,1.616,1,k&&row===0?'white':'grey',k+row*5);
    }
  }
  return true;
}

// Chimneys on the ridge: the lime coating has disappeared in patches near
// the flashings. The right hand stack on Клубная 3 is the most weathered.
function stacks(c,s,rise,width){
  const f=streetFrame(s.frames[s.front]),club=s.id===424;
  const positions=club?[.154,.258,.42,.617,.756,.865]:[.202,.318,.682,.801];
  const heights=club?[.75,.74,.79,.88,.85,1.08]:[.95,.91,.94,1.02];
  positions.forEach((t,i)=>{
    const x=f.length*t,w=club?.23:.256,d=-width*.5+.19;
    const y=s.top+rise-.252,high=s.top+rise+heights[i];
    const corroded=i===positions.length-1,brick=paint('#885344');
    const fill=corroded?paint('#c1ad99'):paint('#e5dece');
    block(c.b,f,x-w,x+w,y,high,d-.194,d+.194,fill);
    block(c.b,f,x-w-.082,x+w+.082,high-.113,high+.006,d-.248,d+.248,iron);
    block(c.b,f,x-w-.036,x+w+.036,y,y+.309,d-.27,d+.27,corroded?brick:faded);
    c.detail(b=>{
      block(b,f,x-w-.04,x+w+.04,high-.227,high-.118,d-.216,d+.216,fill);
      plane(b,f,x-w,x+w,high-.271,high-.237,d+.221,tone(fill,.67));
      for(let j=0;j<(corroded?9:3);j++){
        const u=x-w+((3*j+2*i)%7)*.042;
        const h=y+.254+.094*j;
        plane(b,f,u,Math.min(x+w,u+.165),h,h+.079,d+.204,corroded&&j%3?brick:faded);
      }
      block(b,f,x-.146,x+.146,high+.006,high+.017,d-.112,d+.112,soot);
    });
  });
}

function roofLight(c,s){
  // Крупской 10: dark opening, two narrow glazed leaves turned outward.
  const f=streetFrame(s.frames[s.front]),x=f.length*.5,base=s.top;
  const p=(u,y,d)=>f.point(x+u,base+y,-d);
  const col=paint('#766052');
  plane(c.b,f,x-.92,x+.92,base+.11,base+1.17,-.88,col);
  c.b.face(p(-.92,1.17,.88),p(0,1.72,.88),p(.92,1.17,.88),col);
  plane(c.b,f,x-.686,x+.686,base+.27,base+1.069,-.804,soot);
  for(const sign of [-1,1]){
    const edge=.924*sign;
    c.b.quad(p(edge,.233,.88),p(edge,1.18,.88),p(edge,1.18,3.96),p(edge,.233,3.96),tone(col,.64));
    c.slate.quad(p(0,1.77,.61),p(1.063*sign,1.196,.61),p(1.063*sign,1.196,4.1),p(0,1.77,5.86),iron,
      [[0,0],[0,.5],[1.52,.5],[2.31,0]]);
    c.detail(b=>{
      beam(b,p(0,1.765,.59),p(1.04*sign,1.181,.59),.119,.092,board);
      beam(b,p(0,1.681,.586),p(1.04*sign,1.093,.586),.078,.068,soot);
      const q=(t,h)=>p(sign*(.593-.298*t),h,.784-t*.35);
      b.quad(q(0,.276),q(1,.276),q(1,1.063),q(0,1.063),reflections[1]);
      for(const h of [.271,.604,1.07])beam(b,q(0,h),q(1,h),.047,.046,faded);
      for(const t of [0,1])beam(b,q(t,.271),q(t,1.074),.054,.047,faded);
    });
  }
  c.detail(b=>{
    for(let j=-5;j<=5;j++){
      const u=j*.144;
      plane(b,f,x+u-.014,x+u+.014,base+1.17,base+1.707-Math.abs(u)*.57,-.844,board);
    }
    block(b,f,x-.756,x+.756,base+1.086,base+1.152,-.936,-.743,board);
    beam(b,p(0,1.77,.57),p(0,1.951,.57),.095,.093,soot);
  });
}

function covering(c,s){
  // Interpolate the actual two end walls instead of imposing a rectangular
  // roof on the slightly skew survey of Клубная 3.
  const g=s.id===276?2:3;
  const near=streetFrame(s.frames[g]),far=s.frames[(g+2)%4];
  const width=(near.length+far.length)/2,length=(s.frames[(g+1)%4].length+s.frames[(g+3)%4].length)/2;
  const p=(t,v,h)=>{
    const a=near.point(near.length*t,s.top+h),b=far.point(far.length*t,s.top+h);
    return [a[0]+(b[0]-a[0])*v/length,a[1],a[2]+(b[2]-a[2])*v/length];
  };
  const rise=s.id===276?1.98:s.id===423?1.91:s.id===424?2.33:2.55;
  const over=.41, end=.32, e=.104;
  const profile=s.id===276?[[0,e],[.257,.553],[.257,e],[.569,rise],[.679,rise],[1,e]]:
    [[0,e],[.5,rise],[1,e]];
  const gcolor=paint(s.id===276?'#524441':'#605045');
  const skin=s.id===245?c.metal:c.slate;
  const shade=s.id===245?paint('#aca7a3'):s.id===424?paint('#96928b'):paint('#544f4c');
  for(let j=1;j<profile.length;j++){
    const [a,y]=profile[j-1],[b,h]=profile[j];
    if(a===b){
      c.b.quad(p(a,-end,h),p(a,-end,y),p(a,length+end,y),p(a,length+end,h),coal);
      continue;
    }
    const lo=j===1?a-over/width:a,hi=j===profile.length-1?b+over/width:b;
    const slope=(h-y)/(b-a),u=y+(lo-a)*slope,v=h+(hi-b)*slope;
    const run=Math.hypot((hi-lo)*width,u-v);
    skin.quad(p(lo,-end,u),p(hi,-end,v),p(hi,length+end,v),p(lo,length+end,u),shade,
      [[0,0],[0,run/3],[length/2.846,run/3],[length/2.846,0]]);
    for(const d of [0,length]){
      const k=d===0?-end:length+end;
      c.boards.quad(p(a,d,-.008),p(b,d,-.008),p(b,d,h),p(a,d,y),gcolor,
        [[0,a*width/2.77],[0,b*width/2.77],[h/2.5,b*width/2.77],[y/2.5,a*width/2.77]]);
      beam(c.b,p(lo,k,u-.065),p(hi,k,v-.065),.109,.143,iron);
      c.detail(batch=>beam(batch,p(lo,k,u-.147),p(hi,k,v-.147),.09,.061,board));
    }
    if(j===1||j===profile.length-1){
      const t=j===1?lo:hi,z=j===1?u:v;
      beam(c.b,p(t,-end,z-.072),p(t,length+end,z-.072),.093,.152,coal);
      c.b.quad(p(t,-end,z-.116),p(t,length+end,z-.116),p(j===1?a:b,length+end,-.109),p(j===1?a:b,-end,-.109),iron);
    }
  }
  const center=s.id===276?.625:.5;
  beam(c.b,p(center,-end,rise+.032),p(center,length+end,rise+.032),.174,.081,iron);
  for(const f of s.frames){
    block(c.b,f,0,f.length,s.top-.241,s.top-.112,.01,.126,coal);
    c.detail(b=>{
      plane(b,f,.01,f.length-.01,s.top-.248,s.top-.206,.145,board);
      plane(b,f,.01,f.length-.01,s.top-.309,s.top-.255,.098,iron);
    });
  }
  if(s.id===245||s.id===424)stacks(c,s,rise,width);
  if(s.id===245)roofLight(c,s);
}

function dish(b,f,x,h,r,wide=1){
  const p=f.point;
  const edge=a=>p(x+wide*r*Math.cos(a),h+r*Math.sin(a),.474-.08*Math.sin(a));
  beam(b,p(x,h-.19,.104),p(x,h,.383),.059,.063,iron);
  for(let i=0;i<14;i++)b.face(p(x,h,.419),edge(i*Math.PI/7),edge((i+1)*Math.PI/7),white);
  beam(b,p(x,h-r,.507),p(x-.085,h-.062,.847),.024,.027,coal);
  beam(b,p(x-.085,h-.062,.831),p(x-.077,h-.053,.88),.078,.079,iron);
}

function yard(c,f){
  return (x,h,d)=>{
    const [X,,Z]=f.point(x,0,d);
    return [X,c.at(X,Z)+h,Z];
  };
}

function pickets(b,p,a,z,d,run=0){
  const n=Math.ceil((z-a)/.234);
  const q=(x,y)=>p(x,y,d+run*(x-a)/(z-a));
  for(let i=0;i<n;i++){
    const u=a+(z-a)*(i+.5)/n;
    const drift=.092*Math.sin(i*.667),h=1.017+.079*Math.sin(i*5.4);
    if(i%21!==12)b.quad(q(u-.075,.049),q(u+.075,.058),q(u+.075+drift,h),q(u-.075+drift,h+.024),age(3*i+Math.floor(i/7)));
    if(i%9===0){
      const right=Math.min(z,u+2.117);
      beam(b,q(u,-.08),q(u+drift,1.22),.094,.09,bark);
      for(const y of [.274,.79])beam(b,q(u,y),q(right,y),.049,.058,board);
    }
  }
}

// Broken green edges follow the actual terrain instead of a horizontal plane.
function green(b,p,a,r,z,q,skew=0){
  const nx=Math.ceil((r-a)/1.18),nz=Math.ceil((q-z)/1.12);
  const hues=['#65773f','#637641','#596d3e','#5e7344','#697c45','#637842'].map(paint);
  const at=(i,j)=>{
    const u=i/nx,v=j/nz;
    const dx=.26*Math.cos(i*7+j*3),dz=.263*Math.sin(i*1.58+j*2.45);
    return p(a+(r-a)*u+dx,.04,z+(q-z)*v+skew*u*v+dz);
  };
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
    const k=(i*7+5*j)%6;
    b.quad(at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1),hues[k]);
  }
}
function foliage(b,[x,y,z],r,h,i){
  const ring=(j,k)=>{
    j%=6;
    const a=i+j*Math.PI/3+.31*k;
    const d=r*(k?.81:1)*(.914+.177*Math.cos(a*4.146+i));
    return [x+d*Math.cos(a),y+(k?.74:.28)*h+.077*h*Math.sin(a*3.54),z+d*Math.sin(a)];
  };
  const base=[x,y,z],peak=[x+r*.097*Math.cos(i),y+h,z+r*.149*Math.sin(i)];
  for(let j=0;j<6;j++){
    const u=ring(j,0),v=ring(j+1,0),l=ring(j,1),a=ring(j+1,1);
    b.face(base,u,v,colors[(i+1)%6]);
    b.quad(u,v,a,l,colors[(i+j)%6]);
    b.face(l,a,peak,colors[(i+j+2)%6]);
  }
}
function sprigs(b,p,x,d,h,i){
  const [X,Y,Z]=p(x,.03,d);
  for(let j=0;j<6;j++){
    const angle=i+j*2.413,w=.076*h,dx=w*Math.sin(angle),dz=w*Math.cos(angle);
    const height=h*(.55+.232*Math.sin(i*3.3+j));
    const mid=[X+1.84*dx,Y+height*.47,Z+1.84*dz];
    const l=[mid[0]-dz,mid[1],mid[2]+dx],r=[mid[0]+dz,mid[1],mid[2]-dx];
    const t=[X+3.3*dx,Y+height,Z+3.3*dz];
    b.face([X,Y,Z],l,r,colors[(i+j)%6]);
    b.face(l,r,t,colors[(i+j+2)%6]);
  }
}
function scrub(b,p,a,r,d,h,n){
  for(let i=0;i<n;i++){
    const x=a+(r-a)*(i+.5)/n,v=d+.249*Math.cos(i*4.4),high=h*(.78+.31*Math.sin(i*2.9));
    const radius=Math.min(.625,.536*high);
    foliage(b,p(x,-.159,v),radius,high*.91,i);
    for(let j=0;j<2;j++){
      const u=x+radius*.69*Math.sin(i*2.475+j*1.997),z=v+radius*.672*Math.cos(i+j*1.94);
      foliage(b,p(u,high*(.153+.085*j),z),radius*(.42+.044*j),high*(.481+.123*Math.cos(i+j)),i+j+1);
      sprigs(b,p,u,z,high*(1.113+.143*j),i+j);
    }
  }
}

function glazedBox(b,p,x,d){
  // The low, two-panel greenhouse on the left of the kitchen plot.
  const u=x-1.27,v=x+1.27,a=d-.94,r=d+.94;
  const glass=paint('#b1bdb4');
  for(const z of [a,r]){
    b.quad(p(u,.036,z),p(v,.036,z),p(v,1.237,z),p(u,1.237,z),glass);
    for(const k of [u,x,v])beam(b,p(k,0,z),p(k,1.247,z),.058,.071,iron);
    beam(b,p(u,1.247,z),p(v,1.247,z),.066,.062,faded);
    b.quad(p(u,1.237,z),p(v,1.237,z),p(v,1.493,d),p(u,1.493,d),chalk);
  }
  for(const k of [u,v]){
    b.quad(p(k,0,a),p(k,0,r),p(k,1.24,r),p(k,1.24,a),glass);
    b.face(p(k,1.24,a),p(k,1.24,r),p(k,1.493,d),zinc);
  }
}

// Sparse trailing branchlets leave the windows readable from the road.
function birch(b,p,x,d,high){
  const [X,Y,Z]=p(x,0,d);
  const skin=paint('#bbb8a9');
  shell(b,X,Z,Y-.08,Y+high*.66,.216,.096,skin,8);
  shell(b,X,Z,Y+high*.66,Y+high*.93,.096,.029,faded,6);
  for(let i=0;i<12;i++){
    const a=i*2.4,v=high*(.382+.047*i),r=1.702+.638*Math.sin(i*4.08);
    const u=x+r*Math.sin(a),z=d+r*Math.cos(a);
    const start=[X,Y+v-.82,Z],tip=[p(u,0,z)[0],Y+v+1.23,p(u,0,z)[2]];
    beam(b,start,tip,.056,.063,bark);
    foliage(b,[tip[0],tip[1]-.74,tip[2]],1.07,2.57,i);
    for(let j=0;j<4;j++){
      const t=[tip[0]+.723*Math.sin(a+j*1.71),tip[1]+.22*Math.cos(j*4),tip[2]+.85*Math.cos(a+j*1.71)];
      const low=1.142+.637*Math.sin(i+j);
      beam(b,tip,t,.031,.029,bark);
      foliage(b,[t[0],t[1]-low,t[2]],.53,low+.49,i+j);
      const drop=[t[0]+.094,t[1]-low-.681,t[2]-.189];
      beam(b,t,drop,.017,.016,bark);
      for(let k=0;k<3;k++){
        const a=i+j*2.936+k*1.6;
        foliage(b,[drop[0]+.197*Math.sin(a),drop[1]+k*.341,drop[2]+.206*Math.cos(a)],.247,.65,i+j+k);
      }
    }
    const h=Y+i*.437+.294+.142*Math.cos(i*7.6),rad=.215-i*.007;
    for(let j=0;j<3;j++){
      const u=i*1.27+j*2.163;
      const stamp=(a,dy)=>[X+rad*Math.cos(a),h+dy,Z+rad*Math.sin(a)];
      b.quad(stamp(u,.021),stamp(u+1.01,.056),stamp(u+.97,.107),stamp(u+.13,.062),bark);
    }
  }
}

function barrier(c,f,x0,z0,x1,z1,r){
  const length=Math.hypot(x1-x0,z1-z0);
  const a=r*(z1-z0)/length,d=-r*(x1-x0)/length;
  const pt=(x,z)=>{const [u,,v]=f.point(x,0,z);return [u,v];};
  c.collision.insert?.([[pt(x0-a,z0-d),pt(x1-a,z1-d),pt(x1+a,z1+d),pt(x0+a,z0+d)]]);
}

function kitchenGarden(c,f){
  // The slatted fence follows the side lane, leaving the end entrance open.
  // The barrels and the low cold frame are drawn by old_yard_life.js.
  const p=yard(c,f);
  const border=(d,h,t)=>p(31.51-.106*d+t,h,d);
  barrier(c,f,31.32,1.81,29.47,19.23,.058);
  barrier(c,f,5.16,7.24,7.57,7.24,.88);
  c.detail(b=>{
    green(b,p,.61,31.44,.47,19.43,-.35);
    pickets(b,border,1.81,19.23,0);
    glazedBox(b,p,6.364,7.238);
    for(const [x,d,h] of [[9.18,2.39,2.85],[21.701,12.397,2.19]]){
      beam(b,p(x,-.065,d),p(x,h,d),.045,.038,bark);
      for(let i=0;i<12;i++){
        const a=i*2.45,r=.152+.34*(1-i/12);
        const tip=p(x+r*Math.sin(a),h-i*.137,d+r*Math.cos(a));
        beam(b,p(x,h-i*.137-.262,d),tip,.024,.026,board);
        foliage(b,[tip[0],tip[1]-.35,tip[2]],.265,.629,i+1);
      }
    }
    scrub(b,p,1.1,f.length-.48,.56,.739,29);
    scrub(b,border,1.74,19.19,.35,.627,35);
    for(let i=0;i<136;i++){
      const u=1.5+((i*7.13)%28),z=1.73+((i*1.641)%16.7);
      const h=.479+.162*Math.sin(i);
      if(Math.abs(u-21.64)<1.48&&Math.abs(z-4.61)<1.26)continue;
      foliage(b,p(u,-.078,z),h*1.732,h,i);
      sprigs(b,p,u,z,h*1.38,i);
    }
  });
}

function krupskaya23(c,s,f){
  const w=f.length,u=w*.627,t=s.top,a=w*.257;
  // A vertical-board lean-to on the left and a bare loft aperture in the clipped gable.
  c.boards.quad(f.point(0,s.cap,.16),f.point(a,s.cap,.16),f.point(a,t+.482,.16),f.point(0,t,.16),
    paint('#61524d'),[[0,0],[0,a/2.83],[2.3,a/2.83],[2.13,0]]);
  beam(c.b,f.point(0,t,.193),f.point(a,t+.527,.193),.107,.119,coal);
  block(c.b,f,a-.107,a+.074,.21,t+.491,.058,.218,iron);
  plane(c.b,f,u-.342,u+.342,t+.142,t+1.23,.05,board);
  plane(c.b,f,u-.259,u+.259,t+.183,t+1.172,.063,soot);
  c.detail((b,letters)=>{
    const x=w*.886;
    dish(b,f,x,3.113,.412,.665);
    plane(b,f,x-.437,x+.437,2.261,2.664,.154,coal);
    lettering(letters,s.frames[s.front],'23',w-x,2.574,.177,.302,.201);
    lettering(letters,s.frames[s.front],'КРУПСКОЙ',w-x,2.362,.177,.814,.155);
    plane(b,f,x-.426,x+.426,4.077,4.216,.15,paint('#915449'));
    beam(b,f.point(a+.129,2.693,.3),f.point(w,2.66,.218),.041,.041,iron);
    block(b,f,a+.31,a+.509,2.74,5.07,.092,.184,board);
    for(let j=0;j<3;j++)beam(b,f.point(a+.36,3.23+j*.531,.20),f.point(a+1.124,3.24+j*.53,.24),.041,.045,zinc);
    const q=(x,v)=>f.point(x,2.26-.249*v,v);
    b.quad(q(.72,0),q(a+.66,0),q(a+.66,1.34),q(.72,1.34),zinc);
    beam(b,q(.715,1.339),q(a+.667,1.339),.096,.084,iron);
    for(const x of [.91,a+.49])beam(b,f.point(x,-.25,1.144),q(x,1.144),.096,.088,board);
    const p=yard(c,f);
    green(b,p,.16,w+1.097,.421,3.147,.993);
    green(b,p,w+.23,w+2.352,-13.09,.62);
    green(b,p,w+4.664,w+6.806,-11.32,4.68);
    // Narrow worn foot track beside the birch.
    const trail=paint('#a59877');
    const verge=(j,side)=>{
      const bend=Math.max(0,(5-j)/5);
      return p(w+3.491-2.274*bend*bend+.215*Math.sin(j*.41)+side*(.39+.112*Math.cos(j*4.8)),.045,9.386-j*.971);
    };
    for(let i=0;i<24;i++){
      b.quad(verge(i,-1),verge(i,1),verge(i+1,1),verge(i+1,-1),trail);
    }
    scrub(b,p,w+.688,w+1.447,-1.081,2.037,4);
    scrub(b,(z,h,d)=>p(w+4.875+d,h,z),-10.1,5.23,.1,1.122,27);
    for(let j=0;j<22;j++)sprigs(b,p,w+.415+.415*Math.sin(j),-13+j*.681,1.614,j);
    scrub(b,p,.31,w,1.51,1.23,19);
    scrub(b,p,1.8,w+1.1,2.67,.744,21);
    birch(b,p,w+1.233,1.769,10.524);
  });
}

// The pole beside the porch leans towards the wire entry. On Крупской 10
// the pole is in the shrubs at the far end, with wires leading up to the eaves.
function woodenPole(c,s,f,x,z,tilt){
  const [,Y]=yard(c,f)(x,-.116,z);
  const point=(h,offset=0)=>f.point(x+offset+tilt*h,Y-s.y+h,z);
  barrier(c,f,x-.156,z,x+.156,z,.151);
  c.detail(b=>{
    const edge=(t,i)=>f.point(x+t*tilt+(.164-t*.006)*Math.sin(i*Math.PI/5),
      Y-s.y+t,z+(.164-t*.006)*Math.cos(i*Math.PI/5));
    for(let i=0;i<10;i++){
      b.quad(edge(0,i),edge(0,i+1),edge(8.47,i+1),edge(8.47,i),age(i));
      b.face(edge(8.47,i),edge(8.47,i+1),point(8.47),board);
    }
    if(s.id===423){
      beam(b,point(0,-.202),point(1.29,-.202),.207,.179,zinc);
      for(const h of [.49,1.064])beam(b,point(h,-.336),point(h,.193),.073,.042,coal);
    }
    for(let i=0;i<3;i++){
      const h=6.67+i*.533;
      const end=s.id===423?f.point(.09,5.902+i*.153,.049):f.point(f.length*(.717-.035*i),s.top-.018,.395);
      beam(b,point(h),point(h,-.299),.049,.053,coal);
      beam(b,point(h),end,.023,.021,iron);
    }
  });
}

function klubnaya1(c,s,f){
  const p=yard(c,f);
  barrier(c,f,4.57,1.6,f.length+.92,1.91,.059);
  woodenPole(c,s,f,-3.328,1.73,.098);
  c.detail(b=>{
    const x=.52;
    block(b,f,x-.192,x+.182,3.77,4.285,.107,.343,iron);
    plane(b,f,x-.155,x+.147,3.801,4.25,.357,faded);
    beam(b,f.point(x,3.598,.157),f.point(.058,5.986,.19),.029,.033,coal);
    block(b,f,.224,.787,2.82,3.496,.127,.226,paint('#966c4c'));
    green(b,p,.325,f.length+.963,.331,1.683,.943);
    pickets(b,p,4.57,f.length+.92,1.6,.31);
    birch(b,p,8.832,1.16,10.68);
    scrub(b,p,.05,f.length+.79,.881,.71,18);
    scrub(b,p,4.56,f.length+.56,2.276,.572,16);
    scrub(b,p,-3.634,.219,1.245,.557,8);
  });
}

export function oldTimber(c,s){
  if(s.id!==245&&s.id!==276&&s.id!==423&&s.id!==424)return false;
  const f=streetFrame(s.frames[s.front]);
  covering(c,s);
  if(s.id===423)klubnaya1(c,s,f);
  else if(s.id===276)krupskaya23(c,s,f);
  else if(s.id===424){
    kitchenGarden(c,f);
    c.detail((b,letters)=>{
      for(const t of [.023,.384,.468])dish(b,f,t*f.length,3.071,.341,.893);
      const x=.704*f.length;
      plane(b,f,x-.265,x+.265,1.69,1.936,.16,white);
      plane(b,f,x-.238,x+.238,1.707,1.918,.167,paint('#384159'));
      lettering(letters,s.frames[s.front],'КЛУБНАЯ 3',f.length-x,1.808,.179,.46,.136);
    });
  }else{
    woodenPole(c,s,f,.901*f.length,2.835,-.044);
    c.detail(b=>{
      const p=yard(c,f);
      green(b,p,.285,f.length-.29,.25,3.321);
      scrub(b,p,.2,f.length-.17,1.32,1.542,23);
      scrub(b,p,.6,f.length-.71,2.34,.936,31);
      for(const t of [.024,.397,.756,.943])scrub(b,p,t*f.length-.27,t*f.length+.34,.845,2.925,3);
    });
  }
  return true;
}
