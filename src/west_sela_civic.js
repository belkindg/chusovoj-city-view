// The club, nursery, school and clinic retain their individual entrances.
// Photo references: bezbarierov.permkrai.ru/node/24605, /node/24217,
// /node/26533, /node/26540 and /node/26261.
import {block,plane,wallFrame} from './architecture.js';
import {beam} from './plant.js';
import {lettering} from './old_materials.js';
import {col,label,skin,steps} from './ne_pol_houses.js';
import {door,frame,length,pane,porch,ramp,roof,shell,steel,survey,wall,white,xz,zinc} from './west_sela_forms.js';

const dkBrick=col('#954d39'),dark=col('#583832'),sky=col('#80bbc7');
const flash=col('#e3e2db'),cream=col('#d9c1ad');

function brickLintel(c,f,u,y,w,h){
  const a=u-w/2-.16,b=u+w/2+.16,t=y+h;
  block(c.detail,f,a,b,t+.09,t+.19,.022,.13,dkBrick);
  block(c.detail,f,u-.23,u+.23,t+.17,t+.27,.032,.128,dkBrick);
  for(let k=a+.083;k<b-.06;k+=.204)plane(c.fine,f,k-.059,k+.059,t-.01,t+.09,.105,dkBrick);
  for(const p of [a,b-.092])block(c.fine,f,p,p+.092,y-.06,t+.101,0,.096,dkBrick);
}
function clubLight(c,f,u,y,w=1.88,h=1.72){
  pane(c,f,u,y,w,h,{casing:.081,parts:w>2?3:2,bar:0,flash:'#746c60'});
  brickLintel(c,f,u,y,w,h);
}
function round(c,f,u,y,rx,ry,color){
  const p=f.point,a=p(u,y,.045);
  const q=(t,n)=>p(u+(rx+n)*Math.cos(t),y+(ry+n)*Math.sin(t),.058);
  for(let i=0;i<14;i++){
    const t=i*Math.PI/7,v=(i+1)*Math.PI/7;
    c.detail.face(a,q(t,0),q(v,0),color);
    c.detail.quad(q(t,0),q(v,0),q(v,.077),q(t,.077),cream);
  }
}

// Three casements fill one semicircular opening in each of the tall gables.
function archedGroup(c,f,u,y,w,h,count=3){
  const p=f.point;
  const outer=k=>h*Math.sqrt(Math.max(.001,1-(2*k/w)**2));
  const stride=w/count;
  for(let i=0;i<count;i++){
    const l=-w/2+i*stride+.17,r=l+stride-.34;
    const top=(t,d,off=0)=>p(u+t,y+outer(t)+off,d);
    for(let k=0;k<5;k++){
      const a=l+(r-l)*k/5,b=l+(r-l)*(k+1)/5;
      c.b.quad(p(u+a,y,.053),p(u+b,y,.053),top(b,.053),top(a,.053),col('#58646a'));
      c.detail.quad(top(a,.068),top(b,.068),top(b,.068,.082),top(a,.068,.082),white);
      c.detail.quad(top(a,.085,.095),top(b,.085,.095),top(b,.085,.222),top(a,.085,.222),dkBrick);
    }
    for(const t of [l,r])plane(c.detail,f,u+t-.044,u+t+.044,y,y+outer(t)+.086,.092,white);
    block(c.fine,f,u+l-.105,u+r+.105,y-.099,y+.012,.039,.18,zinc);
    if(count===1)plane(c.detail,f,u-.033,u+.033,y,y+h,.092,white);
  }
}

// The recessed portico carries the glazed reading room and a stepped
// polygonal parapet. The projecting bay is part of the surveyed footprint.
function clubBay(s){
  const {c,point:p,edge}=s,brick=s.b.wall,base=1.09;
  const corners=[[0,19],[-1.8,18.57],[-3.37,17],[-3.76,14.42],[-3.37,11.8],[-1.8,10.25],[0,9.82]];
  const centre=p(0,14.42,base);
  const upper=[9.18,9.64,10.36,10.96,10.36,9.64,9.18];
  const bottom=4.19,band=4.95,sill=5.81,lintel=7.38;
  for(let i=0;i<6;i++){
    const a=corners[i],b=corners[i+1],f=edge(...a,...b),w=f.length;
    const P=f.point,A=p(...a,base),B=p(...b,base);
    c.b.face(centre,A,B,col('#aba393'));
    c.detail.face(p(0,14.42,bottom),p(...a,bottom),p(...b,bottom),white);
    c.b.face(p(.48,14.42,9.66),p(...a,upper[i]),p(...b,upper[i+1]),col(s.b.roof));
    skin(c.plaster,f,0,w,s.bottom,base,0,'#cfb3a5');
    skin(c.boards,f,0,w,bottom,band,0,'#ecebe8');
    skin(c.brick,f,0,w,band,sill,.006,brick,2.67,2.19);
    pane(c,f,w*.5,sill+.041,w-.17,lintel-sill-.086,
         {bar:0,sill:false,casing:.054,parts:(i===2||i===3)?2:1});
    skin(c.boards,f,0,w,lintel,8.12,0,'#eeeae4');
    block(c.detail,f,-.053,w+.053,8.10,8.195,-.01,.193,cream);
    block(c.detail,f,-.068,w+.068,8.20,8.34,.01,.17,col(s.b.roof));
    c.brick.quad(P(0,8.29),P(w,8.29),P(w,upper[i+1]),P(0,upper[i]),col(brick),
      [[0,0],[w/2.67,0],[w/2.67,(upper[i+1]-8.29)/2.19],[0,(upper[i]-8.29)/2.19]]);
    beam(c.detail,P(0,upper[i]),P(w,upper[i+1]),.147,.095,dkBrick);
    if(i<2||i>3){
      if(i!==5){
        skin(c.brick,f,.045,w-.045,base,base+.99,0,'#824b45',2.14,1.82);
        block(c.detail,f,0,w,base+.94,base+1.018,-.073,.085,cream);
        for(const k of [.06,w-.06])block(c.detail,f,k-.039,k+.039,base,base+1,-.064,.066,cream);
      }
    }
  }
  for(const [i,t]of corners.entries()){
    if(i===0||i===corners.length-1)continue;
    const [x,z]=t;
    beam(c.b,p(x,z,base),p(x,z,bottom),.224,.224,dark);
    if(i!==3)beam(c.detail,p(x,z,band-.039),p(x,z,8.135),.174,.18,dark);
  }
  s.box(c.b,.002,.45,9.82,19,8.08,9.19,s.b.wall);
  for(const v of [9.82,19])c.b.face(p(0,v,9.18),p(.48,v,9.18),p(.48,14.42,9.66),dkBrick);
  const front=edge(-3.83,17,-3.83,11.8);
  // Front plaque and the central handrail-free stair flight. The main
  // opening has two leaves. A second approach runs along the long wall.
  label(c,front,2.59,5.39,.016,'СЕЛЬСКИЙ',1.05,.53,'#c6ad73','#533e28');
  lettering(c.letters,front,'ЦЕНТР',2.59,5.218,.081,.694,.11,'#533e28');
  const side=edge(0,19,0,9.82);
  door(c,side,4.58,base,1.81,2.44,'#634737',{trim:'#d4c3a5',glass:true});
  pane(c,side,7.358,base+.32,1.83,1.75,{bar:0});
  const n=8,reach=.334,run=reach*n,top=c.at(...xz(front.point(2.6,0,run)))-s.base;
  const drop=Math.max(.04,(base-top)/n);
  for(let i=0;i<n;i++){
    const a=i*reach,k=i*.125,y=base-i*drop;
    block(c.detail,front,.23-k,4.97+k,Math.min(s.bottom,top-.19),y-.045,a-.012,a+reach,col('#ac9e87'));
    block(c.detail,front,.19-k,5.01+k,y-.045,y,a-.019,a+reach+.021,col('#dcd2bf'));
  }
  c.collision.flight(front,.19,5.01,reach,reach,base,drop,n);
  for(const sign of [-1,1])for(let i=1;i<n;i++){
    const x=.19-i*.125,l=sign<0?x:5.2-x-.125;
    const side=edge(-3.83-reach*i,17,-3.83-reach*i,11.8);
    c.collision.flight(side,l,l+.125,reach,reach,base-i*drop,drop,n-i);
  }
  s.box(c.detail,-3.83,-3.19,11.8,17,base-.25,base,'#afa392');
  ramp(c,edge(-.94,10.03,.06,10.03),1.78,4.19,base,{rails:false,floor:'#827b72'});
}

function clubRear(s){
  const {c,edge,point:p}=s;
  const e=edge(27.18,23.28,16.45,23.28),w=e.length;
  // Covered rear landing at the separate library entrance.
  porch(c,e,w*.507,.137,1.24,2.13,'#55453a',{landing:.62,span:1.81});
  block(c.detail,e,1.19,w-1.19,2.46,2.67,.01,1.44,cream);
  skin(c.brick,e,1.23,w-1.23,2.67,3.79,1.34,s.b.wall,2.67,2.19);
  for(const u of [1.31,w*.5,w-1.31])
    block(c.detail,e,u-.05,u+.05,3.77,5.13,1.25,1.356,dark);
  c.slate.quad(e.point(1.02,5.56),e.point(w-1.02,5.56),e.point(w-1.02,5.01,1.89),
    e.point(1.02,5.01,1.89),col(s.b.roof),[[0,0],[2.93,0],[2.93,.72],[0,.72]]);
  label(c,e,w*.57,3.22,1.377,'БИБЛИОТЕКА',1.89,.495,'#27518a');
  label(c,e,w*.309,3.23,1.376,'ПОЧТА',.96,.287,'#22528a');
  for(const u of [1.39,3.41,5.552,7.91,9.53])pane(c,e,u,6.08,.99,.751,{parts:1,bar:0});
  const front=edge(16.45,33.04,0,33.04);
  for(const u of [10.16,12.99]){
    for(const y of [1.71,5.31])clubLight(c,front,u,y,1.92,1.64);
  }
  archedGroup(c,front,8.22,8.56,5.72,2.37);
  round(c,front,8.22,11.9,.355,.355,steel);
  // External roofed stair on the side gable.
  const f=edge(16.45,23.28,16.45,33.04);
  const floor=3.966,span=6.76,depth=1.625;
  door(c,f,8.48,floor,1.29,2.32,'#62493d',{glass:true});
  block(c.detail,f,7.282,9.51,s.bottom,floor,0,depth,dkBrick);
  c.collision.flight(f,7.282,9.51,depth,.32,floor,0,1);
  const stair=edge(16.45,30.562,16.45+depth,30.562);
  const n=21,tread=span/n,drop=(floor-s.ground(17.27,30.562-span))/n;
  for(let i=0;i<n;i++){
    const y=floor-i*drop;
    block(c.detail,stair,0,depth,s.bottom,y,i*tread,(i+1)*tread,col('#ae9c86'));
  }
  c.collision.flight(stair,0,depth,tread,tread,floor,drop,n);
  for(const [u,v,y,t]of [[.52,7.28,.94,4.91],[7.28,9.51,4.91,4.91]]){
    const P=f.point;
    c.brick.quad(P(u,s.bottom,depth+.018),P(v,s.bottom,depth+.018),P(v,t,depth+.018),P(u,y,depth+.018),dkBrick,
      [[u/2.7,0],[v/2.7,0],[v/2.7,t/2.14],[u/2.7,y/2.14]]);
    beam(c.detail,P(u,y,depth),P(v,t,depth),.21,.096,cream);
    c.slate.quad(P(u,y+1.68),P(v,t+1.68),P(v,t+1.44,1.98),P(u,y+1.44,1.98),
      col(s.b.roof),[[0,0],[(v-u)/2.7,0],[(v-u)/2.7,.71],[0,.71]]);
    for(const [a,b]of [[u,y],[v,t]])beam(c.fine,P(a,b,depth),P(a,b+1.48,depth),.058,.067,dark);
  }
  // Small dormer over the rear entrance.
  const g=edge(23.46,20.9,19.41,20.9);
  c.boards.face(g.point(0,9.34),g.point(4.05,9.34),g.point(2.03,11.04),white,[[0,0],[1.42,0],[.71,.73]]);
  pane(c,g,2.025,9.48,.91,.943,{parts:1,bar:0});
  for(const x of [19.26,23.59]){
    c.slate.quad(p(x,21.15,9.27),p(21.43,21.15,11.17),p(21.43,16.8,11.17),
      p(x,16.8,9.27),col(s.b.roof),[[0,0],[1,0],[1,1.42],[0,1.42]]);
  }
}

export function club(c,b){
  const s=survey(c,b),{edge,box}=s,h=b.height;
  for(let i=0;i<9;i++)wall(s,wallFrame(b.p[i],b.p[i+1],s.base),
    h,'brick',b.wall,'#ddc4b7',1.13);
  const left=edge(0,33.04,0,0);
  wall(s,left,h,'brick',b.wall,'#ddc4b7',1.13);
  const type={alongV:true,mat:'brick',trim:'#e0dfd0',side:.326};
  roof(s,[0,16.45,0,33.04],h,4.38,b.roof,type);
  roof(s,[27.18,39.67,3.3,26.2],h,3.87,b.roof,type);
  roof(s,[.8,33.36,3.3,23.28],h,4.96,b.roof,{end:.39,trim:'#d7d7d1',gable:'#e3e0d9',open:[1]});
  const right=edge(39.67,3.3,39.67,26.2),north=edge(0,0,16.45,0);
  const court=edge(16.45,3.3,39.67,3.3),gable=edge(39.67,26.2,27.18,26.2);
  for(const f of [left,north,court,right,gable,edge(16.45,33.04,0,33.04)]){
    for(const a of [0,f.length-.511]){
      plane(c.detail,f,a,a+.511,1.14,h-.12,.031,dkBrick);
      for(let k=0;k<15;k++){
        const y=1.196+k*.463;
        block(c.fine,f,a-.026,a+.537,y,y+.197,.018,.077,dkBrick);
      }
    }
  }
  for(const [f,us]of [[left,[9.18,12.037,25.25]],[north,[7.115,9.771]],[right,[4.61,7.72]]]){
    for(const u of us){
      clubLight(c,f,u,1.604);
      clubLight(c,f,u,5.12);
    }
  }
  archedGroup(c,north,8.23,8.43,5.73,2.62);
  round(c,north,8.23,11.647,.307,.334,steel);
  for(const [f,u]of [[court,3.72],[court,6.13],[gable,6.25]])
    archedGroup(c,f,u,f===gable?8.518:3.67,1.73,f===gable?2.21:2.43,1);
  round(c,gable,6.24,11.057,.288,.289,steel);
  // Narrow projecting brick risalit and a smaller, lower roof by the yard.
  for(const u of [11.77,16.68]){
    const front=edge(16.45+u-1.72,3.005,16.45+u+1.72,3.005);
    skin(c.brick,front,0,front.length,1.111,h,0,b.wall,2.67,2.19);
    for(let i=0;i<16;i++)plane(c.detail,front,0,front.length,1.18+i*.413,1.23+i*.413,.044,dkBrick);
    roof(s,[16.45+u-1.72,16.45+u+1.72,3.005,6.61],h,1.19,b.roof,
      {...type,side:.128,end:.155,open:[1]});
    round(c,front,1.72,8.27,.222,.232,zinc);
    for(const x of [16.45+u-1.72,16.45+u+1.72])
      box(c.b,x-.04,x+.04,3.005,3.39,1.12,h,b.wall);
  }
  const entrance=edge(34.84,3.3,39.67,3.3);
  porch(c,entrance,2.56,.276,1.71,2.24,'#563936',{span:2.23});
  roof(s,[34.54,39.67,1.71,3.155],3.17,.924,b.roof,{alongV:true,trim:'#414e4f',mat:'brick'});
  for(const x of [35.12,39.21])box(c.detail,x-.087,x+.087,1.886,2.039,-.171,3.16,dkBrick);
  for(const x of [4.29,11.03,35.93]){
    const k=x>20?11.06:10.89;
    box(c.detail,x-.29,x+.29,8.41,9.1,8.78,k,'#915343');
    box(c.detail,x-.367,x+.367,8.38,9.14,k,k+.073,steel);
  }
  // Multiple snow guards on both street eaves and the vertical rain pipes.
  for(const [l,r]of [[.57,9.67],[22.98,32.45]]){
    for(let i=0;i<10;i++){
      const v=l+(r-l)*i/9;
      beam(c.fine,s.point(.471,v,h+.352),s.point(.471,v,h+.924),.044,.045,steel);
      beam(c.fine,s.point(.471,v,h+.924),s.point(1.135,v,h+.726),.034,.043,steel);
    }
    beam(c.fine,s.point(.471,l,h+.91),s.point(.471,r,h+.91),.037,.04,steel);
  }
  for(const v of [.14,32.91])
    beam(c.detail,s.point(-.135,v,.34),s.point(-.135,v,h-.044),.11,.119,dark);
  clubBay(s);
  clubRear(s);
}

// The clinic is a single-storey yellow-brick gable with dark toothed
// corners. One ramp runs along the gable to the landing by the stairs.
export function clinic(c,b){
  const s=survey(c,b),{w,d,edge,box,point:p}=s,h=b.height;
  const rect=[0,w,0,d],fs=shell(s,rect,h,'brick',b.wall,'#846454',.597);
  roof(s,rect,h,b.rise,b.roof,{gable:b.wall,trim:'#543e3b',mat:'brick',over:.438});
  const outline=col('#704533'),trim=col('#865949');
  function sash(f,u,y,width,height){
    plane(c.b,f,u-width/2-.213,u+width/2+.213,y-.186,y+height+.228,.029,outline);
    pane(c,f,u,y,width,height,{parts:width>1.7?3:1,casing:.081,depth:.032,
      bar:0,kind:'hall',flash:white});
    for(const a of [u-width/2-.211,u+width/2+.081])
      block(c.fine,f,a,a+.13,y-.12,y+height+.163,.041,.152,outline);
    block(c.fine,f,u-width/2-.224,u+width/2+.224,y+height+.109,y+height+.213,.066,.176,trim);
  }
  for(const [i,f]of fs.entries()){
    const L=f.length;
    for(const a of [0,L-.211]){
      plane(c.detail,f,a,a+.211,.519,h-.015,.046,outline);
      for(let k=0;k<21;k++){
        const t=a?-.126:.069,y=.608+k*.16;
        plane(c.fine,f,a+t,a+t+.238,y,y+.08,.067,trim);
      }
    }
    for(let k=0;k<2;k++)
      plane(c.detail,f,0,L,.316+k*.143,.348+k*.143,.044,outline);
    if(i%2===0){
      for(const u of [3.84,9.31,14.92,20.85])sash(f,u,1.37,1.992,1.494);
    }else{
      for(const u of [2.82,L-2.82])sash(f,u,1.361,.924,1.51);
      sash(f,L/2,4.75,.926,1.484);
    }
  }
  for(const x of [3.52,8.97,14.419,20.48]){
    const a=4.61+.19*Math.sin(x);
    box(c.brick?c.detail:c.b,x-.432,x+.432,a-.338,a+.338,5.761,7.886,'#985e41');
    box(c.detail,x-.478,x+.478,a-.41,a+.41,7.794,7.903,'#714e3f');
    box(c.fine,x-.337,x+.337,a-.294,a+.294,7.905,7.923,'#403938');
    box(c.fine,x-.447,x+.447,a-.409,a+.409,7.941,8.03,zinc);
  }
  const front=fs[3],floor=.718,u=d/2;
  door(c,front,u,floor,1.65,2.223,'#4c342f',{trim:'#67483d'});
  label(c,front,u+1.427,2.26,.085,'ФАП',.59,.341,'#81614a');
  const landing=1.996;
  steps(c,front,u,floor,2.87,3.473,{landing,deck:'#b3a899',edge:'#ded4bf'});
  // The first entrance is accessible from the asphalt strip along the
  // northern wall. The frame is at the upper end of the ramp.
  ramp(c,edge(-1.096,d/2-1.443,-.096,d/2-1.443),1.566,6.646,floor);
  for(const v of [d/2-1.54,d/2+1.54]){
    box(c.detail,-2.059,-1.984,v-.037,v+.037,floor-.065,3.78,zinc);
    if(v>d/2)beam(c.detail,p(-1.95,v,floor+.873),p(-.053,v,floor+.873),.049,.05,zinc);
    for(const y of [.536,.89]){
      const edgeHeight=s.ground(-3.21,v)+y+.148;
      beam(c.detail,p(-1.986,v,floor+y),p(-3.23,v,edgeHeight),.052,.055,zinc);
    }
    beam(c.detail,p(-3.18,v,s.ground(-3.18,v)),p(-3.18,v,s.ground(-3.18,v)+1.044),.049,.05,zinc);
  }
  roof(s,[-2.618,-.01,u-2.171,u+2.171],3.62,1.35,b.roof,
    {side:.21,end:.183,trim:'#66423b',open:[0,1]});
  for(const v of [u-2.382,u+2.382]){
    c.detail.quad(p(-2.745,v,3.54),p(-2.745,u,4.865),
      p(0,u,4.865),p(0,v,3.54),flash);
    beam(c.detail,p(-2.79,v,3.593),p(-2.79,u,4.978),.096,.13,outline);
  }
  // Secondary entrance under a low single-pitch canopy on the far side.
  porch(c,fs[1],u,.58,1.39,2.196,'#594440',{rails:'#878b86',span:2.058});
  c.slate.quad(p(w,u-1.44,3.51),p(w,u+1.44,3.51),p(w+1.67,u+1.44,3.13),
    p(w+1.67,u-1.44,3.13),col(b.roof),[[0,0],[1,0],[1,.63],[0,.63]]);
}

export function shelter(c,b){
  const s=survey(c,b),{point:p,w,d,box}=s,green=col('#367760');
  const mid=w/2,r=mid+.239;
  const at=(t,v)=>p(mid+r*Math.sin(t),v,2.065+.826*Math.cos(t));
  for(let i=0;i<12;i++){
    const a=-Math.PI/2+i*Math.PI/12,k=a+Math.PI/12;
    c.b.quad(at(a,-.168),at(k,-.168),at(k,d+.168),at(a,d+.168),green);
    for(const v of [-.16,d+.16])beam(c.detail,at(a,v),at(k,v),.036,.064,steel);
  }
  for(const x of [0,w])for(const v of [0,d])
    beam(c.b,p(x,v,-.09),p(x,v,2.446),.104,.106,steel);
  const f=s.edge(.25,d, .25,0);
  for(const y of [.456,.824])box(c.detail,.136,.671,.137,d-.137,y,y+.077,'#7c5a42');
  for(const u of [.39,d-.39])block(c.detail,f,u-.037,u+.037,-.082,.867,-.18,-.096,steel);
  box(c.fine,1.423,2.79,.357,1.44,.621,.711,'#9a7653');
  for(const x of [1.49,2.71])box(c.detail,x-.03,x+.03,.733,.824,-.096,.621,steel);
}

// Main classroom block, two projecting wings and a taller gymnasium.
// The white wall at the path bend and the clerestories are visible from
// the street. Their planes follow the actual faceted school survey.
export function school(c,b){
  const s=survey(c,b),{box}=s,h=b.height;
  const fs=b.p.map((_,i)=>wallFrame(b.p[i],b.p[(i+1)%b.p.length],s.base));
  for(const [i,f]of fs.entries()){
    const top=[0,1,2,14,15].includes(i)?7.924:h;
    wall(s,f,top,'plaster','#e6e7e5','#7fb6ca',.677);
    block(c.detail,f,-.046,f.length+.046,top-.149,top+.096,-.065,.147,zinc);
    plane(c.detail,f,0,f.length,.593,.69,.047,sky);
  }
  // Follow concave corners exactly instead of covering the entrance court.
  c.polygon(c.b,[b.p],s.base+h+.064,col(b.roof));
  box(c.b,-.083,19.281,-.084,10.431,h-.024,8.003,'#797e81');
  const gym=fs[0];
  const start=1.061,stride=2.158;
  for(let i=0;i<8;i++){
    const u=start+(i+.5)*stride;
    pane(c,gym,u,4.462,stride-.143,2.73,{parts:3,bar:.496,kind:'hall',trim:'#dde3e4'});
    plane(c.detail,gym,u-stride*.5-.027,u-stride*.5+.027,4.34,7.329,.126,flash);
  }
  for(const i of [3,4,5,6,8,9,10,12,13]){
    const f=fs[i],L=f.length;
    const n=({3:2,4:4,5:2,6:2,8:2,9:4,10:2,12:10,13:5})[i];
    for(let k=0;k<n;k++){
      const u=.441+(L-.882)*(k+.5)/n;
      const width=Math.min((L-.882)/n-.357,2.64);
      for(const [row,y]of [1.267,4.922].entries()){
        if(!row&&((i===4&&(k===1||k===2))||(i===12&&k===2)||(i===9&&k===2)))continue;
        pane(c,f,u,y,width,1.962,{parts:3,bar:.672,kind:'hall',trim:'#f1efe8'});
      }
    }
  }
  const main=fs[4],u=main.length/2;
  porch(c,main,u,.673,2.17,2.33,'#485759',{glass:true,span:4.42,
    landing:1.479,rails:'#899da2',trim:'#d4dce1',edge:'#ced1c6'});
  block(c.detail,main,u-2.41,u+2.41,3.389,3.562,.04,2.038,sky);
  block(c.detail,main,u-2.52,u+2.52,3.58,3.68,.012,2.179,steel);
  label(c,main,u+1.73,2.238,.064,'ШКОЛА',.739,.37);
  for(const a of [u-2.13,u+2.13])block(c.detail,main,a-.061,a+.061,.578,3.46,1.216,1.348,white);
  for(const [i,at]of [[12,.256],[9,.612]]){
    const f=fs[i],k=f.length*at;
    porch(c,f,k,.524,1.684,2.228,'#677572',{span:2.337});
    block(c.detail,f,k-1.212,k+1.212,3.086,3.206,0,1.398,steel);
  }
  for(const [x,v]of [[8.28,15.18],[11.91,15.18],[14.53,15.18],[25.03,24.28],[32.89,21.76]]){
    box(c.detail,x-.45,x+.45,v-.354,v+.354,h,h+.856,'#bdbfb8');
    box(c.detail,x-.497,x+.497,v-.41,v+.41,h+.834,h+.948,steel);
  }
  for(const f of [fs[1],fs[6],fs[8],fs[12],fs[13],fs[15]]){
    const P=f.point;
    beam(c.detail,P(.191,.352,.112),P(.191,h-.168,.112),.103,.109,zinc);
    beam(c.detail,P(.191,.352,.112),P(.191,.261,.314),.103,.109,zinc);
  }
}
