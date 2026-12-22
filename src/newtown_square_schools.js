// Новые кварталы. Контуры, кровли и проёмы шести школьных дворов
// хранятся в municipal.json. Обмерные привязки и фотоссылки у каждого
// site. Здесь уличные и дворовые фасады, крыльца и доступ к дверям.
import {schoolSport} from './education_new.js';
import {block,plane,wallFrame,renderSign} from './architecture.js';
import {beam} from './plant.js';
import {paint,xz,surface} from './newtown_forms.js';
import {newtownPane,faceTile,notices,callBox} from './newtown_faces.js';
import {shopDisplay} from './newtown_square_labels.js';
import {schoolFive,patternedBrick} from './newtown_square_school5.js';
import {lysvenskayaEntry} from './newtown_square_entrance.js';

const ordinary=new Set(['school1','school5','school13','gymnasium','boarding-new']);
const trim=paint('#e8e6dc'),zinc=paint('#abb0aa'),iron=paint('#555959'),shade=paint('#575651');
export function schoolShell(site){
  if(!ordinary.has(site.id))return site;
  const buildings=site.buildings.map(spec=>{
    const shell={...spec,entries:[],facades:{},profile:{step:0,material:'brick'}};
    if(site.id==='school5'){
      // The former polygon is still the surveyed roof. The wall on the first
      // floor follows the chord of each of the two upper bays.
      shell.datumAt=spec.outline[13];
      shell.outline=[...spec.outline.slice(0,9),spec.outline[18],spec.outline[19],spec.outline[20],spec.outline[23],spec.outline[24]];
    }
    return shell;
  });
  return {...site,buildings};
}

function panes(c,f,x,y,w,h,seed,n=2,transom=true){
  const l=x-w/2,r=x+w/2,t=y+h;
  plane(c.b,f,l-.105,r+.105,y-.088,t+.112,.052,shade);
  plane(c.b,f,l-.077,r+.077,y-.064,t+.079,.064,trim);
  newtownPane(c.panes,f,l,r,y,t,.079,seed,'hall');
  for(let i=1;i<n;i++){
    const u=l+w*i/n;
    plane(c.b,f,u-.029,u+.029,y,t,.094,trim);
  }
  if(transom&&h>1.43)plane(c.b,f,l,r,y+h*.628,y+h*.628+.052,.097,trim);
  c.detail(b=>{
    block(b,f,l-.12,r+.12,y-.112,y-.058,.043,.212,zinc);
    for(const side of [l-.069,r+.022])block(b,f,side,side+.047,y,t,.046,.116,trim);
  });
}

// Common fittings. Local u increases to the left as seen from the yard,
// d is the distance from the wall. All treads are in the same frame as
// collision.flight, including those inside the deep loggia at school 5.
function entranceSteps(c,f,x,base,width,depth,n,rise,stairWidth=width,edge='#dfc05e'){
  const b=c.b,step=.338,foot=depth+step*n;
  const h=(u,d)=>c.at(...xz(f.point(u,0,d)))-base;
  const toe=Math.min(h(x,0),h(x,foot),h(x-width*.5,depth),h(x+width*.5,depth))-.43;
  const y=Math.max(h(x,0)+.08+n*rise,h(x,foot)+.08+.127*n);
  const dh=(y-h(x,foot)-.083)/n;
  block(b,f,x-width/2,x+width/2,toe,y,.012,depth,paint('#99968d'));
  for(let j=0;j<n;j++){
    const v=depth+j*step,z=y-j*dh,w=stairWidth;
    block(b,f,x-w/2,x+w/2,toe,z,v,v+step,paint(j%2?'#a5a39b':'#aaa79f'));
    block(b,f,x-w/2,x+w/2,z-.047,z+.006,v+step-.044,v+step+.009,paint(edge));
  }
  c.collision.flight?.(f,x-stairWidth/2,x+stairWidth/2,depth+step,step,y,dh,n);
  if(width>stairWidth){
    for(const s of [-1,1]){
      const a=x+s*width/2,b=x+s*stairWidth/2;
      c.collision.flight?.(f,Math.min(a,b),Math.max(a,b),depth,.33,y,0,1);
    }
  }
  return y;
}

function ironDoor(c,f,x,y,w,h,tone,double=false,notice=false){
  const b=c.b,a=x-w/2,r=x+w/2;
  const leaf=paint(tone),handle=paint('#c1c2b4');
  block(b,f,a-.075,r+.075,y-.04,y+h+.076,-.01,.118,paint('#434842'));
  const count=double?2:1;
  for(let i=0;i<count;i++){
    const l=a+i*w/count,t=l+w/count;
    block(b,f,l+.009,t-.009,y+.015,y+h,.116,.152,leaf);
    plane(b,f,l+.024,t-.024,y+.031,y+.126,.155,iron);
    c.detail(detail=>{
      const u=double&&i===1?l+.119:t-.119;
      for(const e of [.77,1.27])
        beam(detail,f.point(u,y+e,.153),f.point(u,y+e,.218),.026,.025,handle);
      beam(detail,f.point(u,y+.76,.213),f.point(u,y+1.28,.213),.023,.024,handle);
      for(const e of [.23,1.76]){
        const k=double&&i===1?t:l;
        block(detail,f,k-.016,k+.016,y+e,y+e+.088,.153,.179,iron);
      }
    });
  }
  if(notice)faceTile(c.panes,f,a+.088,a+.386,y+1.28,y+1.56,.161,notices);
}

function hood(c,f,x,y,width,depth,tone,posts=[]){
  const b=c.b,edge=paint(tone),l=x-width*.5,r=x+width*.5;
  const p=(u,d)=>f.point(u,y+3.23-.45*d/depth,d);
  b.quad(p(l,.01),p(r,.01),p(r,depth),p(l,depth),edge);
  block(b,f,l-.036,r+.036,y+2.63,y+2.82,depth-.068,depth+.058,edge);
  block(b,f,l,r,y+2.717,y+2.78,.017,depth-.068,paint('#626361'));
  for(const u of posts){
    block(b,f,u-.069,u+.069,y-.035,y+2.871,depth-.431,depth-.285,edge);
    block(b,f,u-.099,u+.099,y,y+.13,depth-.454,depth-.264,iron);
  }
  for(const u of [l,r]){
    b.face(p(u,.01),p(u,depth),f.point(u,y+2.745,.01),edge);
    beam(b,p(u,.01),p(u,depth),.053,.081,edge);
  }
  c.detail(detail=>{
    for(let u=l+.531;u<r-.08;u+=.53)beam(detail,p(u,.01),p(u,depth),.022,.031,edge);
    for(const s of [-1,1]){
      const u=x+s*width*.24;
      block(detail,f,u-.299,u+.299,y+2.61,y+2.722,depth*.362,depth*.439,trim);
    }
  });
}

function tricolor(c,f,x,y,d,direction=-1){
  const p=(u,h)=>f.point(x+direction*u,y+h,d+.127*Math.sin(4.66*u));
  beam(c.b,f.point(x,y-.1,d),f.point(x,y+1.74,d),.038,.038,zinc);
  for(let i=0;i<7;i++)for(let j=0;j<3;j++){
    const edge=(s,k)=>p(s*.18,.79+.243*k-.11*Math.sin(.41*s));
    c.b.quad(edge(i,j),edge(i+1,j),edge(i+1,j+1),edge(i,j+1),paint(['#ae3b40','#395281','#efeee1'][j]));
  }
}

function lowRail(c,f,a,r,y,d,tone,diamond=false){
  const b=c.b,p=(u,h)=>f.point(u,y+h,d),col=paint(tone);
  const n=Math.ceil((r-a)/1.64),step=(r-a)/n;
  for(let i=0;i<=n;i++)beam(b,p(a+i*step,-.035),p(a+i*step,.925),.042,.042,col);
  for(const h of [.133,.912])beam(b,p(a,h),p(r,h),.043,.041,col);
  c.detail(detail=>{
    for(let i=0;i<n;i++){
      const m=a+(i+.5)*step;
      if(diamond){
        for(const s of [-1,1])for(const h of [.137,.909])
          beam(detail,p(m,h),p(m+step*s/2,.522),.024,.024,col);
        block(detail,f,m-.078,m+.078,y+.437,y+.594,d-.022,d+.022,col);
      }else{
        for(const sign of [-1,1]){
          const u=m+sign*step*.28;
          beam(detail,p(u,.28),p(u,.72),.029,.03,col);
          for(const h of [.28,.72])beam(detail,p(m,h),p(u,h),.026,.027,col);
        }
        beam(detail,p(m,.129),p(m,.919),.029,.03,col);
        for(let j=0;j<8;j++){
          const q=k=>p(m+step*.27*Math.cos(k*Math.PI/8),.921+.173*Math.sin(k*Math.PI/8));
          beam(detail,q(j),q(j+1),.022,.022,col);
        }
      }
    }
  });
}

// A narrow barrier follows the physical guard, leaving the route on the
// landing open between the end of the flight and the doors.
function wallRail(c,f,l,r,d,e=d){
  const k=.036/Math.hypot(r-l,e-d),a=k*(d-e),b=k*(r-l);
  c.collision.insert([[[l+a,d+b],[r+a,e+b],[r-a,e-b],[l-a,d-b]]
    .map(([u,v])=>xz(f.point(u,0,v)))]);
}

function serviceDoor(c,f,x,base,w=1.24){
  const y=entranceSteps(c,f,x,base,1.97,1.17,2,.146);
  ironDoor(c,f,x,y,w,2.03,'#74786e',w>1.42);
  block(c.b,f,x-1.19,x+1.19,y+2.29,y+2.41,0,1.31,zinc);
  for(const side of [-1,1]){
    const u=x+.91*side;
    beam(c.b,f.point(u,y+1.88,.035),f.point(u,y+2.31,1.03),.039,.041,iron);
  }
}

// 50 лет ВЛКСМ, 11В. The assembly hall presents four double-height
// lights to the front. Two plain steel doors open off the shared landing.
function firstFront(c,f,spec,base,labels){
  const {b}=c,x=f.length*spec.entries[0].at,red=paint('#72363c'),blue=paint('#8fabbc');
  const y=entranceSteps(c,f,x,base,15.38,2.94,6,.155,7.1,'#daba70');
  surface(c.plaster,f,x-8.86,x+8.86,-.54,y+2.95,.038,'#cfaca0');
  for(const d of [-2.16,2.16])ironDoor(c,f,x+d,y,1.97,2.47,'#96967a',true);
  labels.print(f,'school1',x-.66,x+.66,y+1.99,y+2.31,.135);
  faceTile(c.panes,f,x-3.56,x-3.29,y+1.05,y+1.53,.112,callBox);
  hood(c,f,x,y,15.96,3.43,'#79353c',[x-7.46,x-3.6,x+3.6,x+7.46]);
  tricolor(c,f,x-.28,y+3.04,2.86);
  for(const side of [-1,1]){
    const l=side<0?x-7.6:x+3.62,r=side<0?x-3.62:x+7.6;
    block(b,f,l-.038,r+.038,-.55,y+.038,2.926,3.057,paint('#c8a292'));
    lowRail(c,f,l,r,y,2.868,'#784847');
    const u=x+side*7.58;
    wallRail(c,f,l,r,2.895);
    wallRail(c,f,u,u,.14,2.917);
    for(const h of [.137,.471,.919])beam(b,f.point(u,y+h,.17),f.point(u,y+h,2.89),.041,.04,red);
    for(const v of [.17,1.47])beam(b,f.point(u,y,v),f.point(u,y+.921,v),.043,.042,red);
  }
  for(let j=0;j<4;j++){
    const u=4.7+j*5.15;
    panes(c,f,u,3.41,3.77,3.31,j*7+6,3,false);
    for(const y of [4.462,5.607])plane(b,f,u-1.89,u+1.89,y,y+.074,.101,trim);
    block(b,f,u-2.15,u+2.15,6.841,7.086,.042,.161,blue);
  }
  for(let j=0;j<12;j++){
    const u=24.76+j*3.83;
    panes(c,f,u,4.42,2.686,2.127,153+j,3);
    block(b,f,u-1.553,u+1.553,6.656,6.819,.025,.153,blue);
    if(u>x+9.2||u<x-9.2){
      panes(c,f,u,1.351,2.687,2.026,93+j,3);
      block(b,f,u-1.553,u+1.553,3.488,3.652,.025,.147,blue);
    }
  }
  for(const u of [10.2,15.4]){
    block(b,f,u-2.53,u+2.53,1.42,3.07,.078,.185,paint('#5e869b'));
    faceTile(c.panes,f,u-2.41,u+2.41,1.54,2.93,.199,notices);
    for(const k of [-1,1])block(b,f,u+k*1.67-.024,u+k*1.67+.024,1.47,3.05,.194,.239,blue);
  }
  for(const u of [1.834,22.55,45.837,61.14])drain(c,f,u,spec.eave,base,paint('#665557'));
}

function firstSchool(c,f,i,spec,base,labels){
  const rear=spec.id==='school1-classes';
  if(!rear&&i===3){firstFront(c,f,spec,base,labels);return;}
  if(!rear&&i===7)return;
  const side=!rear&&(i===2||i===4)||rear&&(i===0||i===2),end=rear&&i===4;
  const spare=!rear&&[0,6].includes(i);
  const n=side?3:Math.max(2,Math.round((f.length-.1)/3.75));
  const door=spare?f.length*(i===0?.59:.28):-40;
  for(let row=0;row<spec.floors;row++){
    if(end&&row<2)continue;
    const y=(rear?.98:1.29)+(rear?3.51:3.13)*row;
    for(let j=0;j<n;j++){
      if(side&&j===1)continue;
      const u=f.length*(j+.5)/n;
      if(!row&&Math.abs(u-door)<2.36)continue;
      if(!rear&&i===1&&u>f.length*.73)continue;
      panes(c,f,u,y,side?1.537:2.517,rear?1.986:2.052,j+133*i+51*row,side?2:3);
    }
  }
  if(spare)serviceDoor(c,f,door,base);
  if(!end)drain(c,f,.286,spec.eave,base,paint('#685658'));
}

// Чайковского, 16Б. Vertical shallow buttresses continue through the two
// upper storeys. The peach-coloured centre has high transom panes only.
function gymnasium(c,f,i,spec,base,labels){
  const {b}=c,L=f.length,front=i===0;
  if(L<3.63)return;
  const n=front?23:Math.max(1,Math.round(L/(i===10?3.81:3.44)));
  const x=spec.entries[0].at*L;
  const lemon=paint('#e1bb57'),buttress=paint('#ae9e85');
  const portal=i===5||i===15?L*.525:null;
  if(front){
    surface(c.plaster,f,0,L,-.315,.636,.032,'#c17f66');
    surface(c.plaster,f,x-15.08,x+15.08,.214,2.97,.033,'#c58b70');
    const y=entranceSteps(c,f,x,base,12.42,2.72,1,.119,12.42,'#aaa497');
    block(b,f,x-6.17,x+6.17,y-.145,y+2.81,.04,.118,paint('#966559'));
    for(const s of [-1,1]){
      ironDoor(c,f,x+2.13*s,y,1.772,2.31,'#534444',true,true);
      const u=x+s*4.58;
      for(const k of [1.01,1.89])block(b,f,u-.5,u+.5,y+k,y+k+.048,.119,.193,lemon);
      if(s===-1)labels.print(f,'gymnasium',u-.73,u+.73,y+1.18,y+1.709,.202);
    }
    hood(c,f,x,y,13.22,3.17,'#90383b');
    for(const u of [x-5.83,x,x+5.83])
      block(b,f,u-.174,u+.174,y,2.94,2.41,2.767,paint('#e3cd89'));
    lowRail(c,f,x-5.84,x+5.84,y,2.594,'#dbb956',true);
    // Cross the porch from either side. The centre railing is continuous.
    c.collision.insert([[[x-5.97,2.49],[x+5.97,2.49],[x+5.97,2.73],[x-5.97,2.73]].map(([u,v])=>xz(f.point(u,0,v)))]);
    const U=x-8.12;
    beam(b,f.point(U,2.58,.054),f.point(U,4.182,.87),.044,.044,iron);
    const flag={point:(u,h,d)=>f.point(u,h,d+.86)};
    tricolor(c,flag,U,3.995,0);
  }
  const ordinary=i!==1&&i!==9&&i!==11&&i!==19;
  for(let j=0;j<n;j++){
    const u=L*(j+.5)/n,stem=L*j/n;
    if(front&&j!==0){
      block(b,f,stem-.246,stem+.246,-.11,10.03,.01,.218,buttress);
      surface(c.brick,f,stem-.243,stem+.243,1.39,10.07,.226,'#b3a086');
      block(b,f,stem-.251,stem+.251,-.28,Math.abs(x-stem)<15.24?2.906:1.328,.193,.242,lemon);
    }
    for(let row=0;row<spec.floors;row++){
      if(!row&&front&&Math.abs(x-u)<6.44)continue;
      if(!row&&portal!=null&&Math.abs(u-portal)<2.32)continue;
      const transom=!row&&front&&Math.abs(x-u)<15.39||!ordinary&&j!==0;
      const y=row*3.231+(transom?2.401:1.032);
      if(!ordinary&&j%2===0&&j!==0)continue;
      panes(c,f,u,y,ordinary?Math.min(2.156,L/n-.824):1.632,transom?.411:1.821,i*71+row*45+j,transom?1:3);
    }
  }
  if(portal)serviceDoor(c,f,portal,base,1.6);
  if(L>8)drain(c,f,.208,spec.eave,base,zinc);
  if(front)for(const u of [4*L/n,17*L/n]){
    beam(b,f.point(u,spec.eave-.095,.324),f.point(u,.45,.324),.113,.119,paint('#655449'));
    beam(b,f.point(u,.49,.324),f.point(u,.242,.532),.113,.119,paint('#655449'));
  }
}

// Чайковского, 22Б. The entrance is on the return, while the long elevation
// visible from the street has a narrower landing and a sideways flight.
// Чайковского, 22Б. В углу пристройки дверь смещена к пандусу.
// Поручень разделяет трёхступенчатый марш и уклон вдоль стены.
function boardingEntry(c,f,x,base,labels){
  const {b}=c,blue=paint('#358f91'),yellow=paint('#dfbb4a'),concrete=paint('#a8a499');
  const left=x-1.94,divider=x+.12,right=f.length-.043,D=1.47,tread=.333,run=2.44;
  const soil=(u,d)=>c.at(...xz(f.point(u,0,d)))-base;
  const y=soil(x,.35)+.543,dh=(y-soil(x-.89,D+3*tread)-.073)/3;
  const drop=y-soil(x+.76,D+run)-.074;
  block(b,f,left,right,-.376,y,.022,D,trim);
  for(let i=0;i<3;i++){
    const h=y-i*dh,d=D+i*tread;
    block(b,f,left,divider,-.35,h,d,d+tread,concrete);
    block(b,f,left,divider,h-.047,h+.006,d+tread-.036,d+tread+.004,yellow);
  }
  const p=(u,d,h=0)=>f.point(u,y-drop*d/run+h,D+d);
  b.quad(p(divider,0),p(right,0),p(right,run),p(divider,run),concrete);
  for(const u of [divider,right])b.quad(p(u,0),p(u,run),p(u,run,-.726),p(u,0,-.726),trim);
  b.quad(p(divider,run),p(right,run),p(right,run,-.165),p(divider,run,-.165),concrete);
  for(let i=0;i<6;i++){
    const d=.064+i*.388;
    b.quad(p(divider,d,.009),p(right,d,.009),p(right,d+.055,.009),p(divider,d+.055,.009),yellow);
  }
  c.collision.flight?.(f,left,divider,D+tread,tread,y,dh,3);
  c.collision.flight?.(f,divider,right,D,.33,y,0,1);
  const ramp={point:(u,h,d)=>f.point(u,h,D+d)};
  c.collision.flight?.(ramp,divider,right,run/26,run/26,y,drop/25,26);
  ironDoor(c,f,x,y,1.04,2.18,'#4e3430',false,true);
  labels.print(f,'boarding-new',x-1.162,x+1.095,y+2.28,y+2.606,.132);
  block(b,f,x-.996,x-.697,y+1.29,y+1.545,.052,.112,yellow);
  faceTile(c.panes,f,x+.751,x+.914,y+1.02,y+1.35,.109,callBox);
  const post=paint('#71513e');
  block(b,f,left-.226,right+.031,y+2.766,y+2.89,0,2.586,paint('#645a52'));
  for(const v of [.43,2.389]){
    const u=left-.075;
    beam(b,f.point(u,soil(u,v)-.116,v),f.point(u,y+2.84,v),.087,.087,post);
    beam(b,f.point(u,y+2.37,v),f.point(u+.555,y+2.779,v),.044,.046,post);
  }
  const rail=(u,a,d,rise,n)=>{
    const q=(t,h)=>f.point(u,y+h-t*rise,a+t*(d-a));
    for(let i=0;i<=n;i++)beam(b,q(i/n,-.031),q(i/n,.916),.026,.027,i%2?yellow:blue);
    for(const h of [.235,.91])beam(b,q(0,h),q(1,h),.043,.042,blue);
  };
  rail(left+.067,.119,D,0,6);
  rail(left+.067,D,D+3*tread,dh*3,5);
  for(let i=0;i<=3;i++){
    const d=i*run/3;
    beam(b,p(divider,d,-.039),p(divider,d,.923),.039,.039,yellow);
    if(i<3)beam(b,p(divider,d,.923),p(divider,d+run/3,.923),.048,.046,i===1?yellow:blue);
  }
  wallRail(c,f,left+.067,left+.067,.116,D+3*tread);
  wallRail(c,f,divider,divider,D,D+run);
}


function boarding(c,f,i,spec,base,labels){
  const {b}=c,L=f.length;
  const annex=spec.id==='boarding-entrance';
  if(annex){
    if(i===0||i===4)return;
    for(const y of [2.91,5.816])
      block(b,f,0,L,y,y+.084,.017,.116,paint('#dddcd4'));
    block(b,f,0,L,6.295,6.766,.021,.154,paint('#996957'));
    for(const u of [L*.333,L*.665]){
      block(b,f,u-.042,u+.042,.684,6.296,.023,.079,trim);
    }
    for(const u of [L*.198,i===3?L*.495:L*.647]){
      panes(c,f,u,3.863,1.13,1.661,414+i,2);
      panes(c,f,u,1.028,1.135,1.446,531+i,2,false);
    }
    if(i===3)boardingEntry(c,f,L*spec.entries[0].at,base,labels);
    return;
  }
  if(i===2){
    const x=spec.entries[0].at*L;
    for(let j=0;j<13;j++){
      const end=j<2||j>=11,u=L*(j+.5)/13;
      const width=end?2.782:2.24;
      if(end){
        surface(c.stone,f,u-width*.5-.08,u+width*.5+.08,.41,6.428,.039,'#a49c84');
        c.detail(detail=>{
          for(let k=0;k<22;k++){
            const v=u-width*.5+width*k/22;
            for(const [lo,hi]of [[.338,1.007],[2.97,3.681],[5.679,6.43]])
              block(detail,f,v,v+.029,lo,hi,.04,.062,zinc);
          }
        });
      }
      for(const floor of [0,1]){
        if(!floor&&Math.abs(u-x)<1.98)continue;
        panes(c,f,u,.993+floor*2.928,width,1.875,j+floor*13,3);
      }
      if(j===2||j===11)block(b,f,u-L/26-.084,u-L/26+.084,.236,6.64,.016,.148,paint('#afa58e'));
    }
    const y=c.at(...xz(f.point(x,0,.48)))-base+.815;
    const D=1.296,half=.976;
    ironDoor(c,f,x,y,1.38,2.13,'#878674',true);
    block(b,f,x-half,x+half,y-.176,y,0,D,iron);
    for(const u of [x-half+.131,x+half-.131]){
      beam(b,f.point(u,-.32,1.073),f.point(u,y,1.073),.075,.075,iron);
      beam(b,f.point(u,y+2.192,.1),f.point(u,y+2.562,1.168),.047,.046,iron);
    }
    const q={point:(u,h,d)=>f.point(x-half-d,h,u)};
    const end=c.at(...xz(q.point(.72,0,1.59)))-base+.057,step=(y-end)/5;
    for(let j=0;j<5;j++)block(b,q,.14,D,y-j*step-.093,y-j*step,j*.318,j*.318+.32,iron);
    c.collision.flight?.(f,x-half,x+half,D,.3,y,0,1);
    c.collision.flight?.(q,.14,D,.318,.318,y,step,5);
    for(const h of [0,.425,.924]){
      beam(b,f.point(x-half,y+h,D),f.point(x+half,y+h,D),.033,.033,iron);
      beam(b,q.point(D,y+h,0),q.point(D,end+h,1.61),.039,.039,iron);
    }
    wallRail(c,f,x-half-1.61,x+half,D);
    wallRail(c,f,x+half,x+half,.093,D);
    for(const h of [.425,.924])
      beam(b,f.point(x+half,y+h,D),f.point(x+half,y+h,.146),.033,.033,iron);
    for(const u of [x-half-1.61,x-half,x+half])
      beam(b,f.point(u,u<x-half?end:y,D),f.point(u,(u<x-half?end:y)+.94,D),.046,.046,iron);
    block(b,f,x-1.371,x+1.371,y+2.49,y+2.584,.011,1.478,paint('#44675d'));
    for(const u of [L/13*2,L/13*11])drain(c,f,u,spec.eave,base,zinc);
  }else if(i===0){
    for(let i=0;i<10;i++){
      const u=8.85+3.49*i;
      for(let j=0;j<2;j++)panes(c,f,u,1.126+j*2.951,1.498,1.847,72*j+i,2);
    }
    tricolor(c,f,23.33,2.605,.78);
    beam(b,f.point(23.33,2.548,.045),f.point(23.33,2.642,.809),.05,.052,zinc);
    faceTile(c.panes,f,20.5,21.71,1.222,2.89,.082,notices);
    drain(c,f,L-.325,spec.eave,base,zinc);
  }else{
    for(const u of [2.3,12.23]){
      panes(c,f,u,3.989,1.24,1.646,i*52,2);
      if(i===1)panes(c,f,u,1.04,1.27,1.64,i*27,2);
    }
    if(i===3)serviceDoor(c,f,7.68,base,1.75);
    drain(c,f,.232,spec.eave,base,zinc);
  }
}

function drain(c,f,x,eave,base,color){
  const b=c.b,bottom=c.at(...xz(f.point(x,0,.44)))-base+.263;
  if(bottom>eave-.88)return;
  beam(b,f.point(x,eave-.123,.17),f.point(x,bottom+.178,.17),.098,.108,color);
  beam(b,f.point(x,bottom+.20,.17),f.point(x,bottom,.435),.102,.107,color);
  for(let y=bottom+1.41;y<eave-.43;y+=2.49)
    block(b,f,x-.063,x+.063,y-.028,y+.028,.05,.238,iron);
}

// Лысьвенская, 99. The earlier lettering on the north wall was hidden
// inside the lower wing. Both the stair lights and lettering face the street.
function schoolThirteen(c,f,labels){
  const b=c.b,wall=f.length,u=wall*.792;
  for(const [y,h]of [[1.05,1.81],[3.72,2.04],[6.62,2.16],[9.07,.89]]){
    panes(c,f,u,y,2.073,h,Math.floor(y*17));
    block(b,f,u-1.283,u+1.282,y+h+.108,y+h+.223,.022,.117,paint('#a48c62'));
    if(y<6)surface(c.brick,f,u-1.095,u+1.095,y+h+.24,y+h+.667,.043,'#b3a888');
  }
  for(const x of [2.195,4.51])panes(c,f,x,.814,1.139,1.633,Math.floor(17*x));
  labels.print(f,'number13',.964,6.541,3.38,4.204,.115);
  labels.print(f,'street13',1.01,3.87,2.93,3.355,.116);
  labels.print(f,'poster13',1.14,6.49,4.85,6.98,.137);
  for(let x=.335;x<wall-.22;x+=.83)
    beam(b,f.point(x,10.346,.043),f.point(x,10.689,.596),.087,.096,paint('#756048'));
  beam(b,f.point(.02,7.292,.063),f.point(9.227,7.292,.063),.019,.018,shade);
  beam(b,f.point(7.45,7.292,.071),f.point(7.45,7.912,.882),.046,.05,iron);
  block(b,f,7.365,7.535,7.854,7.935,.73,1.091,zinc);
  block(b,f,7.386,7.515,7.811,7.87,.748,1.082,trim);
}

function campus(c,site,spec,base){
  const labels=shopDisplay(c),type=site.id;
  const walls=spec.outline.map((p,i)=>wallFrame(p,spec.outline[(i+1)%spec.outline.length],base));
  const fifth=type==='school5',thirteen=spec.id==='school13',wing=spec.id==='school13-north-wing';
  const brick=paint('#a4674d');
  for(const [i,f]of walls.entries()){
    if(fifth&&(i>=8&&i<18||i>=20&&i<=22)||wing&&(i===1||i===2))continue;
    if(type==='school1'){firstSchool(c,f,i,spec,base,labels);continue;}
    if(type==='gymnasium'){gymnasium(c,f,i,spec,base,labels);continue;}
    if(type==='boarding-new'){boarding(c,f,i,spec,base,labels);continue;}
    const len=f.length;
    const doors=(spec.entries??[]).filter(d=>d.edge===i);
    const ground=u=>c.at(...xz(f.point(u,0,.065)))-base;
    const lo=Math.max(-1.222,Math.min(ground(0),ground(len)));
    const top=spec.eave;
    // The cladding follows the measured base at the ends instead of cutting
    // a flat projecting strip through the ground at the downhill corner.
    const p=f.point;
    const left=ground(0)+.445,right=ground(len)+.445;
    if(fifth)c.brick.quad(p(0,left,.019),p(len,right,.019),p(len,top-.105,.019),p(0,top-.105,.019),brick,
      [[0,left/1.92],[len/2.08,right/1.92],[len/2.08,(top-.105)/1.92],[0,(top-.105)/1.92]]);
    if(fifth)c.stone.quad(p(0,left,.022),p(len,right,.022),p(len,lo-.24,.022),p(0,lo-.24,.022),shade);
    if(thirteen&&i===4){
      schoolThirteen(c,f,labels);
      continue;
    }
    if(len<2.87)continue;
    const front=thirteen&&i===3;
    const entrance=front?doors[0].at*len:0;
    if(fifth&&i===1){
      // Sports hall above the northwest side of the asphalt court.
      for(let j=0;j<10;j++){
        const u=len*(j+.5)/10;
        panes(c,f,u,4.155,2.63,6.073,61+j,2,false);
        for(let k=1;k<5;k++){
          const y=4.155+6.073*k/5;
          plane(c.b,f,u-1.324,u+1.324,y-.028,y+.028,.101,trim);
        }
        surface(c.brick,f,u-1.61,u-1.42,3.798,10.51,.035,'#bc9155');
        panes(c,f,u,1.03,2.184,1.845,j+81,3,false);
      }
      drain(c,f,.29,top,base,paint('#7c3c32'));
      continue;
    }
    const spacing=front?2.95:fifth?2.83:wing?3.58:3.42;
    const count=Math.max(1,Math.round((len-.45)/spacing));
    const pitch=(top-.25)/spec.floors;
    const width=Math.min(len/count-.76,front?1.968:wing?2.38:fifth?1.79:1.835);
    for(let row=0;row<spec.floors;row++){
      const y=(fifth?1.143:1.046)+row*pitch;
      const h=fifth?1.827:1.841;
      for(let k=0;k<count;k++){
        const x=len*(k+.5)/count;
        if(front&&!row&&Math.abs(x-entrance)<7.09)continue;
        if(thirteen&&i===5&&x>6.8&&x<31.97&&row<2)continue;
        if(fifth&&i===4&&!row&&Math.abs(x-len*.5)<2.51)continue;
        if(!row&&doors.some(d=>Math.abs(x-d.at*len)<(d.canopy[0]+width)/2+.127))continue;
        const sill=Math.max(y,ground(x)+.505);
        if(y+h-sill<.667||y+h>top-.139)continue;
        panes(c,f,x,sill,width,y+h-sill,118*i+31*row+k,fifth||front?3:2,!fifth);
        if(fifth)patternedBrick(c,f,x,y,width,h);
      }
    }
    if(front){
      lysvenskayaEntry(c,f,base,labels,entrance);
      c.detail(b=>{
        const cable=paint('#575552');
        beam(b,f.point(.08,7.27,.299),f.point(len-.08,7.27,.299),.021,.021,cable);
        for(let j=1;j<count;j++){
          const x=j*len/count;
          block(b,f,x-.063,x+.063,7.159,7.324,.03,.307,cable);
          block(b,f,x-.069,x+.069,7.12,7.208,.264,.352,zinc);
        }
      });
    }
    if(fifth&&i===4)serviceDoor(c,f,len*.5,base,1.81);
    if(len>8)drain(c,f,.291,top,base,fifth?paint('#7c3c32'):zinc);
    if(len>27&&!front){
      const col=Math.floor(.46*count);
      const u=len*col/count;
      if(!doors.some(d=>Math.abs(u-len*d.at)<3))drain(c,f,u,top,base,fifth?paint('#7c3c32'):zinc);
    }
    if(fifth)c.detail(b=>{
      block(b,f,.011,len-.011,top-.343,top-.23,-.025,.197,paint('#914833'));
      for(const y of [top+.18,top+.54])beam(b,f.point(0,y,-.172),f.point(len,y,-.172),.028,.027,iron);
      for(let x=.28;x<len;x+=1.37)beam(b,f.point(x,top,-.172),f.point(x,top+.55,-.172),.027,.028,iron);
    });
  }
  if(fifth)schoolFive(c,spec,walls,base,labels);
  labels.finishShop();
}

// School 7 retains its civicBuilding window grids, arc roof and inner court.
// The shared school glass atlas supplies the panes. The landing inscriptions,
// call controls and porch heights belong to this particular pair of entries.
function schoolSeven(c,spec,base){
  const {b}=c;
  const frames=[spec.outline,...spec.holes].flatMap(loop=>loop.map((p,i)=>wallFrame(p,loop[(i+1)%loop.length],base)));
  for(const [i,f]of frames.entries()){
    const bays=spec.facades[i]?.windows?.filter(([,y])=>y<2)??[];
    for(let j=1;j<bays.length;j++){
      const u=f.length*(bays[j-1][0]+bays[j][0])*.5;
      if(spec.entries.some(d=>d.edge===i&&Math.abs(u-d.at*f.length)<3.33))continue;
      plane(b,f,u-.026,u+.026,.543,spec.eave-.132,.043,paint(i<4?'#a98981':'#968d7e'));
    }
    if(i===2||i===0){
      block(b,f,0,f.length,.104,.56,.017,.087,paint('#7b796b'));
      beam(b,f.point(0,3.246,.074),f.point(f.length,3.246,.074),.023,.022,iron);
      for(let u=5;u<f.length;u+=10.24){
        beam(b,f.point(u,3.14,.065),f.point(u,3.23,.362),.04,.04,zinc);
        block(b,f,u-.128,u+.128,3.124,3.298,.21,.412,trim);
      }
    }
  }
  for(const entry of spec.entries){
    const f=frames[entry.edge],x=f.length*entry.at;
    const {width,depth,ramp}=entry.porch;
    const y=c.at(...xz(f.point(x,0,.35)))-base+entry.steps*.16;
    c.collision.flight?.(f,x-width/2,x+width/2,depth+.33,.33,y,.16,entry.steps);
    if(ramp){
      // The marked curb and call station are on the outside of the yellow canopy.
      const u=x+width*.5,s=ramp.length,near=depth-ramp.width-.12;
      const incline={point:(w,h,v)=>f.point(u+v,h,-w)};
      c.collision.flight?.(incline,-depth+.12,-near,s/32,s/32,y,(entry.steps*.16-.035)/31,32);
      const q=f.point(u+2.15,y+.656,depth-.12);
      const frame={point:(a,h,v)=>[q[0]+a*f.nz*-1+v*f.nx,q[1]+h,q[2]+a*f.nx+v*f.nz]};
      block(b,frame,-.127,.127,-.162,.16,-.04,.056,paint('#d39530'));
      faceTile(c.panes,frame,-.099,.099,-.124,.126,.062,callBox);
      continue;
    }
    const dark=paint('#3b423d'),w=entry.width*.5;
    block(b,f,x-w-.44,x+w+.44,y,3.27,.12,.145,paint('#888778'));
    for(const s of [-1,1]){
      const u=x+s*.994;
      block(b,f,u-.757,u+.757,y+.005,y+2.389,.147,.191,dark);
      const handle=u-s*.448;
      beam(b,f.point(handle,y+.83,.256),f.point(handle,y+1.134,.256),.029,.033,zinc);
      plane(b,f,u-.163,u+.163,y+1.31,y+1.51,.198,trim);
      for(const k of [.07,.331,.602])block(b,f,u-.125,u+.128,y+.29+k,y+.311+k,.189,.213,shade);
    }
    const u=x-1.038;
    block(b,f,u-.659,u+.659,y+2.113,y+2.424,.192,.234,paint('#c4b998'));
    faceTile(c.panes,f,u-.536,u+.543,y+2.129,y+2.412,.248,notices);
    block(b,f,x-1.027,x+1.027,3.295,3.67,2.771,2.964,paint('#303b35'));
    if(typeof document!=='undefined')
      renderSign(c.signs,f,x,3.475,2.981,'ШКОЛА № 7',1.868,.268,'#303b35','#e35a44','street');
    const white=paint('#c8c5af'),red=paint('#9b695a');
    block(b,f,x-3.79,x+3.79,y+.004,y+.026,.439,3.23,white);
    for(let j=0;j<12;j++){
      const u=x-3.498+j*.636;
      block(b,f,u-.016,u+.016,y+.026,y+.033,.449,3.22,red);
    }
    for(let j=0;j<4;j++){
      const v=.463+.684*j;
      block(b,f,x-3.76,x+3.76,y+.026,y+.033,v,v+.033,red);
    }
  }
}

export function squareSchool(cellAt,site,floor){
  if(!ordinary.has(site.id)&&site.id!=='school7')return;
  schoolSport(cellAt,site);
  for(const spec of site.buildings){
    const c=cellAt(...spec.outline[0]);
    const base=site.id==='school5'?c.at(...spec.outline[13]):floor(c.at,spec);
    if(site.id==='school7')schoolSeven(c,spec,base);
    else campus(c,site,spec,base);
  }
}
