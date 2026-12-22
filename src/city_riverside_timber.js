// The four timber houses have different roof lines and different entrance sides.
// Street views date from 2013 and 2019. Kirova, Volzhskaya 2 and Shibanovskaya
// also have August 2025 Yandex views. The unseen garden windows are estimates.
import {block,plane,wallFrame} from './architecture.js';
import {beam,pipe} from './plant.js';
import {entry,light,mix,pad,plaque,tone} from './newtown_forms.js';
import {apron,grade,point,strip} from './old_inner_forms.js';
import {P,white,coal,datum,frame,barrier,stroke,trace,disc,fan,roof,
  cabin,shed,weatherboards,flue,paling,panel,gateRoad,barrel} from './city_riverside_forms.js';

function rakes(c,f,y,hue){
  const edge=P(hue);
  block(c.b,f,-.15,f.length+.15,y-.17,y,-.015,.21,edge);
  c.detail(b=>{
    for(let u=.03;u<f.length-.07;u+=.122)b.face(f.point(u,y-.163,.219),
      f.point(u+.116,y-.163,.219),f.point(u+.059,y-.217,.219),tone(edge,1.29));
  });
}
function frameBoard(c,f,u,y,w,h,col,edged=false){
  const rim=P(col),dark=tone(rim,.6);
  light(c,f,u,y,w,h,2,4,white);
  for(const d of [-1,1]){
    const x=u+d*(w/2+.089);
    block(c.b,f,x-.082,x+.082,y-.088,y+h+.13,.007,.088,rim);
    c.detail(n=>{
      for(let v=y;v<y+h;v+=.151){
        const k=d*.065;
        trace(n,f,[[x-k,v],[x+k,v+.067],[x-k,v+.141]],.036,edged?white:dark,.098);
      }
    });
  }
  const a=u-w/2-.166,b=u+w/2+.166,top=y+h+.11;
  block(c.b,f,a,b,top-.114,top+.04,.012,.121,rim);
  c.b.face(f.point(a,top,.09),f.point(b,top,.09),f.point(u,top+.196,.09),rim);
  trace(c.b,f,[[a-.05,top],[u,top+.208],[b+.05,top]],.04,edged?white:dark,.13);
  disc(c.b,f,u,top+.072,.085,edged?'#b94f42':white,.139);
  c.detail(n=>{
    for(const d of [-1,1])for(let i=0;i<3;i++)
      disc(n,f,u+d*(.173+i*.127),top+.069-i*.029,.038,white,.14,7);
  });
}
// Cut every board at the roof slopes. Both ends converge on the centre seam.
function chevrons(c,f,h,rise,colors,dy,slope,ratio,bottom=0){
  const m=f.length/2;
  function foot(y,side){
    const v=Math.max(0,h-y);
    return f.point(m+side*v/slope,y+v,.031);
  }
  function edge(y,side){
    const width=(h+rise-y)/(slope+rise/m);
    return f.point(m+side*width,y+width*slope,.031);
  }
  for(let i=0,y=h+.026-bottom*dy;y<h+rise-.055;i++,y+=dy){
    const y1=Math.min(h+rise-.009,y+dy*ratio);
    for(const side of [-1,1])c.b.quad(foot(y,side),edge(y,side),edge(y1,side),foot(y1,side),
      tone(colors[i%colors.length],side===1?1:.91));
  }
}
function hood(c,f,top,depth,drop,fill){
  const p=(x,k)=>f.point(x,top-drop*k,.052+depth*k);
  const a=-.14,r=f.length+.14;
  c.b.quad(p(a,0),p(r,0),p(r,1),p(a,1),P(fill));
  beam(c.b,p(a,1),p(r,1),.073,.095,tone(fill,.81));
  c.detail(n=>{
    for(let x=.072;x<r;x+=.157)beam(n,p(x,0),p(x,1),.012,.016,tone(fill,.73));
  });
}
function boards(c,f,y,h,fill,vertical=false){
  c.detail(b=>{
    if(vertical)for(let u=.086;u<f.length-.02;u+=.158)plane(b,f,u,u+.02,y,h,.025,tone(fill,.66));
    else for(let t=y+.03;t<h+f.length;t+=.202){
      const a=Math.max(0,t-h),r=Math.min(f.length,t-y);
      stroke(b,f,[a,t-a],[r,t-r],.021,tone(fill,.72),.023);
    }
  });
}
function satellite(c,f,u,y,size){
  const q=P('#dbd9ce');
  c.detail(b=>{
    beam(b,f.point(u,y-.31,0),f.point(u,y-.1,.39),.04,.04,coal);
    disc(b,f,u,y,size,q,.389,18);
    beam(b,f.point(u-.13,y-size,.39),f.point(u+.07,y-.09,.63),.032,.036,coal);
  });
}
function lattice(c,f,h,fill){
  const col=P(fill),n=Math.ceil(f.length/2.51);
  for(let i=0;i<=n;i++){
    const x=f.length*i/n,y=grade(c,f,x);
    block(c.b,f,x-.048,x+.048,y-.15,y+h+.058,-.041,.041,col);
    if(i===n)break;
    const z=f.length*(i+1)/n,t=grade(c,f,z);
    for(const v of [h-.12,.23])beam(c.b,f.point(x,y+v),f.point(z,t+v),.03,.032,col);
    c.detail(b=>{
      for(const s of [-1,1])for(let k=x-.54;k<z;k+=.193){
        const u=Math.max(x,k),v=Math.min(z,k+.54);
        if(u>=v)continue;
        const p=a=>[a,y+(t-y)*(a-x)/(z-x)+.23+(h-.35)*(s>0?(a-k)/.54:1-(a-k)/.54)];
        stroke(b,f,p(u),p(v),.012,col,.019);
      }
    });
  }
  barrier(c,f,0,f.length);
}

// Кирова, 95. The long east ridge extends beyond the western service rooms.
// The western roof climbs into the main pitch, leaving a blue triangular wall.
export function kirova(c,r){
  const Y=datum(c,r),F=wallFrame(r[0],r[1],Y);
  const main=[point(F,6.9,-3.68),point(F,14.61,-3.68),r[2],r[3]];
  c.collision.insert([main]);
  const gold='#ca964e',tile='#2c5289',lace='#4a92b2',blue='#23659a';
  const [f,e,b,w]=cabin(c,main,Y,3.89,gold,.58,'#82755f');
  roof(c,main,Y,3.89,4.39,tile,'#456c75',{edge:'#275473',over:.46,pitch:.247});
  chevrons(c,f,3.89,4.39,['#e1b255','#69b2b3','#c78e73','#76ab74','#418db0','#e6bc73','#54a2ac','#91ac62'],.205,1,.945,13);
  boards(c,f,.7,3.7,gold);
  rakes(c,f,3.69,'#437877');
  hood(c,f,4.48,.74,.59,'#22518e');
  for(const x of [1.99,3.92,5.85])frameBoard(c,f,x,1.24,1.065,1.65,lace);
  frameBoard(c,f,f.length/2,5.24,.52,.686,lace);
  plaque(c,f,.93,3.41,.115,'Кирова 95',1.03,.212);
  for(const x of [2.28,5.25])light(c,b,x,1.28,1.22,1.53,2,3);
  weatherboards(c,b,.6,3.89,gold,4.39);
  for(const x of [4.1,8.63,11.9])light(c,e,x,1.35,1.24,1.49,2,5);
  light(c,w,1.82,1.37,1.16,1.41);
  flue(c,F,12.26,-8.26,5.12,7.94,.097,coal);
  const wing=[point(F,0,-6.13),point(F,6.9,-6.13),r[4],r[5]];
  c.collision.insert([wing]);
  const [wf,,wb,ww]=cabin(c,wing,Y,3.44,'#96a8a2');
  const pp=(u,y,d)=>F.point(u,y,d);
  c.b.quad(pp(-.33,3.45,-5.77),pp(8.95,6.22,-5.77),pp(8.95,6.22,-13.84),pp(-.33,3.45,-13.84),P(tile));
  for(const d of [-6.13,-13.59]){
    c.b.face(pp(-.28,3.401,d),pp(8.95,6.19,d),pp(8.95,3.401,d),P(blue));
    beam(c.b,pp(-.32,3.43,d),pp(8.98,6.22,d),.126,.12,P('#3a77a2'));
  }
  light(c,wf,4.78,3.68,.83,.51,1,3);
  for(const x of [1.36,4.42])light(c,wb,x,1.51,1.07,1.19,2,2);
  weatherboards(c,ww,.45,3.43,'#96a8a2');
  for(const x of [1.04,2.25])flue(c,F,x,-10.23,3.28,5.55,.142,'#8a9daa');
  // The small linking vestibule and gate roofs hide the bottom of the facade.
  const link=strip(F,.12,6.9,-2.17,-6.13);
  const [,side]=shed(c,link,Y,2.73,.51,2,'#28558a','#baac82',{collision:true});
  entry(c,side,.603,.28,.926,2.04,'#396252',0,false);
  const timber=strip(F,13.68,16.34,-.18,-3.68);
  const [fenceEnd,east]=shed(c,timber,Y,2.11,.58,3,'#527f97','#af8050',{collision:true});
  for(const s of [fenceEnd,east]){
    boards(c,s,.24,2.09,'#ac8154',true);
    plane(c.b,s,0,s.length,.2,1.07,.035,P('#995041'));
  }
  const green='#367553';
  for(const [a,z,h,d] of [[-2.76,.025,2.13,-1.56],[.03,3.46,2.08,-2.2],[3.47,6.89,2.48,-2.21]]){
    const section=strip(F,a,z,.55,d);
    let gate;
    if(a<0){
      [gate]=cabin(c,section,Y,h,green);
      roof(c,section,Y,h,.47,'#8e764d',green,{over:.11});
      c.collision.insert([section]);
    }else{
      [gate]=shed(c,section,Y,h,.21,a>2?2:1,a>2?'#508068':'#68655c','#aba18a',{over:.09,collision:true});
    }
    gateRoad(c,gate,gate.length/2,gate.length-.29,h-.22,green,2.05,'#988766');
  }
  paling(c,frame(F,[8.41,1.103],[14.74,.99]),1.59,'#746553',0,.204,.149);
  paling(c,frame(F,[8.41,1.103],[8.36,-.179]),1.467,'#6c5842',0,.182,.136);
  paling(c,frame(F,[14.74,.99],[16.78,-.29]),1.59,'#776456');
  // The open yard alongside the grey fence provides the side approach.
  pad(c,strip(F,6.97,8.26,3.87,-3.57),'#a59777');
}

// Кощеева, 44. Two stylised sprigs flank the fanlight. The raised basement,
// the glazed west entrance and the lower rear wing occupy the rest of the L.
export function koshcheeva(c,r){
  const Y=datum(c,r),F=wallFrame(r[1],r[2],Y);
  const green='#29553b',base='#53664f',ridge='#655151';
  const main=[r[1],r[2],point(F,9.37,-13.32),point(F,-.09,-13.32)];
  const [f,w,,e]=cabin(c,main,Y,4.53,green,1.41,base);
  roof(c,main,Y,4.53,4.02,ridge,green,{edge:'#294937',over:.437,pitch:.265});
  chevrons(c,f,4.53,4.02,['#f5f0db'],.403,.804,.49);
  fan(c,f,f.length/2,6.32,.515);
  hood(c,f,4.63,.61,.31,'#477346');
  for(const q of [f,e,w]){
    rakes(c,q,4.11,'#d3d8b7');
    boards(c,q,.14,1.39,base,true);
    boards(c,q,1.54,3.87,green);
    block(c.b,q,-.014,q.length+.014,1.46,1.55,-.019,.081,P('#89775b'));
  }
  for(const x of [.37,8.97]){
    for(const s of [-1,1])plane(c.b,f,x+s*.184-.029,x+s*.184+.029,1.07,4.03,.054,white);
    stroke(c.b,f,[x,1.41],[x,2.98],.055,white,.07);
    for(const h of [3.24,3.62])disc(c.b,f,x,h,.064,white,.076,4);
  }
  c.detail(n=>{
    for(const x of [2.435,6.90]){
      const q=P('#f7f4df');
      trace(n,f,[[x-.35,5.18],[x,5.08],[x+.35,5.18]],.042,q,.063);
      for(const s of [-1,1]){
        const a=x+s*.169,y=5.49;
        stroke(n,f,[x,5.11],[a,y],.032,q,.065);
        for(let j=0;j<7;j++){
          const angle=j*2*Math.PI/7;
          disc(n,f,a+.107*Math.cos(angle),y+.107*Math.sin(angle),.036,q,.068,6);
        }
        disc(n,f,a,y,.044,q,.07,6);
      }
    }
  });
  for(const x of [2.14,4.65,7.16])light(c,f,x,1.97,1.18,1.74,2,3,white);
  for(const x of [2.88,5.25])light(c,e,x,1.95,1.21,1.72,2,2,white);
  satellite(c,f,.97,3.39,.365);
  plane(c.b,f,4.58,5.19,.41,.69,.05,coal);
  const wing=[r[3],r[4],r[5],point(F,9.36,-17.95)];
  const [a,side,z]=shed(c,wing,Y,3.45,.77,3,'#704d42','#41604a');
  light(c,a,2.98,1.79,1.44,1.42,3,1);
  entry(c,a,1.17,1.03,1.05,2.14,'#41664f',0,false,true);
  for(const x of [3.2,6.9])light(c,side,x,1.73,1.33,1.25,2,4);
  light(c,z,2.04,1.69,1.12,1.16,2,2);
  const rear=[point(F,-.09,-13.3),point(F,9.36,-13.3),point(F,9.36,-17.95),r[0]];
  const [,,back,returnWall]=shed(c,rear,Y,3.88,1.26,0,'#69473d','#3e6247');
  light(c,returnWall,2.36,2.05,.77,.8,2,2);
  for(const x of [2.33,6.1])light(c,back,x,1.61,1.21,1.38);
  flue(c,F,4.32,-7.29,7.25,8.79,.207,'#844f42');
  const pole=F.point(-.54,0,-4.55);
  beam(c.b,[pole[0],c.at(pole[0],pole[2])-.15,pole[2]],F.point(-.54,8.23,-4.55),.05,.046,coal);
  for(const y of [2.38,4.07])beam(c.b,F.point(-.54,y,-4.55),F.point(0,y,-4.55),.043,.043,coal);
  // The lean-to, plank gate and the light wire fence sit at different depths.
  const garage=strip(F,10.81,13.51,2.47,-2.16);
  const [g]=shed(c,garage,Y,2.11,.35,1,'#6d6b60','#c5c1ae',{collision:true});
  gateRoad(c,g,1.34,2.39,1.89,'#888e8d',3.33);
  panel(c,frame(F,[9.35,2.39],[10.74,2.41]),1.98,'#50664e');
  apron(c,F,9.44,10.66,5.63,'#8f8168',.055,-5.17);
  lattice(c,frame(F,[-1.85,3.68],[9.28,2.4]),1.29,'#706453');
  lattice(c,frame(F,[-1.85,.772],[-1.85,3.68]),1.31,'#655946');
  c.detail(n=>{
    for(let j=0;j<31;j++){
      const x=1.05+j*.236,y=grade(c,F,x,1.63)+.13+.214*Math.abs(Math.sin(j*6.9));
      const d=1.42+.19*Math.cos(j*5.3);
      stroke(n,F,[x,y-.31],[x+.034,y],.023,'#507043',d);
      disc(n,F,x+.038,y,.061,['#ba4239','#d7b557','#f1e8cc'][j%3],d+.01,7);
    }
  });
}

// Волжская, 2. A second, narrower nested lozenge marks the entry bay.
function rhombus(c,f,u,y,w,h,boss){
  const ring=(x,z)=>[[u-x,y],[u,y+z],[u+x,y],[u,y-z],[u-x,y]];
  const pts=ring(w,h);
  c.b.quad(...pts.slice(0,4).map(p=>f.point(...p,.04)),P('#466976'));
  c.b.quad(...ring(w-.246,h-.146).slice(0,4).map(p=>f.point(...p,.052)),P('#aa7247'));
  for(const size of [1,.648]){
    const path=ring(w*size,h*size);
    trace(c.b,f,path,.094,white,.064);
    trace(c.b,f,path,.05,'#305473',.076);
    c.detail(b=>{
      for(let j=1;j<path.length;j++){
        for(let k=.07;k<1;k+=.115){
          const a=mix(path[j-1],path[j],k);
          disc(b,f,...a,.019,white,.09,5);
        }
      }
    });
  }
  if(!boss)return;
  for(let j=0;j<10;j++){
    const a=j*Math.PI/5;
    disc(c.b,f,u+.115*Math.cos(a),y+.115*Math.sin(a),.052,white,.077,6);
  }
  disc(c.b,f,u,y,.098,'#a7322d',.094);
}
export function volzhskayaTwo(c,r){
  const Y=datum(c,r),F=wallFrame(r[3],r[0],Y),gold='#bc7e4c',green='#2f6d52';
  const main=[r[3],point(F,10.7,0),point(F,10.7,-7.84),r[2]];
  const [f,,b,w]=cabin(c,main,Y,3.61,gold,.58,'#88766a');
  roof(c,[main[1],main[2],main[3],main[0]],Y,3.61,2.3,'#b1b4b0',gold,{edge:'#65776e',pitch:.156});
  boards(c,f,.57,3.5,gold);
  rakes(c,f,3.39,green);
  plane(c.b,f,0,10.7,1.01,1.44,.029,P('#747b7c'));
  for(const x of [1.46,5.96])frameBoard(c,f,x,1.57,1.097,1.46,'#518084',true);
  rhombus(c,f,3.71,2.13,1.55,.931,true);
  rhombus(c,f,8.69,2.14,1.075,.941,false);
  for(const x of [.16,7.23,10.53]){
    block(c.b,f,x-.093,x+.093,.43,3.21,-.02,.054,white);
    plane(c.b,f,x-.061,x+.061,.48,3.21,.063,P('#427386'));
  }
  for(const x of [1.76,4.4,8.59])light(c,b,x,1.36,1.15,1.51);
  for(const x of [2.04,5.82])light(c,w,x,1.42,1.09,1.44);
  light(c,w,w.length/2,3.93,.72,.7,2,5);
  const wing=[main[1],r[0],r[1],main[2]];
  const [a,side,back]=shed(c,wing,Y,2.53,.89,3,'#458366','#956346');
  entry(c,a,1.22,.28,1.03,2.03,'#904c31',0,false);
  boards(c,a,.28,2.54,'#956346',true);
  light(c,a,4.81,1.39,1.15,.79,2,1);
  light(c,side,5.39,1.17,.94,1.03,2,3);
  light(c,back,3.65,1.24,1.23,.95,2,5);
  // Pickets along the public way, a pedestrian wicket, then the green vehicle gate.
  const picket=(x,z)=>frame(F,[x,5.48-x*.057],[z,5.48-z*.057]);
  paling(c,picket(-3.56,10.65),1.69,'#73604d',0,.196,.121);
  paling(c,picket(11.91,14.04),1.73,'#786752',0,.187,.118);
  panel(c,picket(10.67,11.86),1.68,'#73543d');
  const gate=picket(14.41,19.47);
  panel(c,gate,1.91,'#255f4f',2);
  for(let i=0;i<=4;i++){
    const u=i*gate.length/4,y=grade(c,gate,u);
    block(c.b,gate,u-.036,u+.036,y,y+1.97,.057,.102,P('#e6c993'));
    if(i===0||i===4){
      block(c.b,gate,u-.205,u+.205,y-.19,y+2.03,-.17,.194,P('#a15943'));
      for(let n=0;n<9;n++)plane(c.b,gate,u-.185,u+.185,y+.02+n*.22,y+.119+n*.22,.207,P('#d6b472'));
    }
  }
  const post=picket(9.82,10.67),level=grade(c,post,.42);
  block(c.b,post,.374,.466,level-.12,level+2.21,-.07,.09,P('#705343'));
  block(c.b,post,.201,.635,level+1.478,level+1.874,.072,.22,P('#796f64'));
  plane(c.b,post,.265,.576,level+1.789,level+1.829,.229,coal);
  apron(c,F,10.73,11.92,8.44,'#a99a83',.068,.59);
  apron(c,F,14.34,19.52,7.47,'#99896f',.054,2.32);
  barrel(c,frame(F,[-1.1,-1.19],[-1.1,-6.03]),2.41,0,4.28,2.21);
}

function triangularLight(c,f,points){
  const centroid=[0,1].map(i=>points.reduce((s,p)=>s+p[i],0)/3);
  for(const [factor,d,col] of [[1.14,.043,'#462e25'],[1.02,.064,white],[.848,.085,'#576e73']]){
    c.b.face(...points.map(p=>f.point(...mix(centroid,p,factor),d)),P(col));
  }
}
// Шибановская, 9. The address plate is legible in May 2019. The deeper brown
// stain, white corner boards and the door on the west annex follow August 2025.
export function shibanovskaya(c,r){
  const Y=datum(c,r),main=[r[8],r[0],r[2],r[3]],wood='#754333',wine='#873136';
  const [f,e,b,w]=cabin(c,main,Y,3.51,wood,.53,'#a87561');
  roof(c,main,Y,3.51,4.95,wine,wood,{edge:'#6f292a',over:.327,tiled:true});
  for(const q of [f,b,e,w]){
    weatherboards(c,q,.57,3.51,wood,q===f||q===b?4.95:0,.146);
    for(const u of [.039,q.length-.039])block(c.b,q,u-.052,u+.052,.51,3.41,-.013,.047,white);
  }
  for(const x of [1.97,5.03])light(c,f,x,1.47,1.19,1.37,2,0,white);
  light(c,f,3.5,4.27,1.17,1.39,2,4,white);
  triangularLight(c,f,[[.87,4.28],[1.883,4.28],[1.883,5.69]]);
  triangularLight(c,f,[[5.13,4.28],[6.14,4.28],[5.13,5.69]]);
  triangularLight(c,f,[[2.843,7.04],[4.162,7.04],[3.502,7.961]]);
  plaque(c,f,6.25,3.05,.117,'Шибановская',.882,.165,'#6f2c37');
  plaque(c,f,6.25,2.845,.143,'9',.36,.192,'#6f2c37');
  light(c,b,3.45,2.09,1.35,.67);
  light(c,b,3.51,4.46,2.43,1.35,3,2,white);
  satellite(c,b,6.24,3.08,.344);
  light(c,w,1.99,2.26,1.27,.586);
  const west=[r[6],r[7],r[4],r[5]];
  const [s,,,side]=shed(c,west,Y,2.79,.48,1,wine,'#6d382d');
  for(const q of [s,side])weatherboards(c,q,.25,2.79,'#6d382d');
  light(c,side,2.13,1.37,1.34,.806);
  entry(c,s,1.71,.23,.992,2.09,'#502f2b',0,false);
  block(c.b,s,1.12,2.3,2.34,2.405,0,.117,white);
  for(const u of [1.15,2.27])plane(c.b,s,u-.031,u+.031,.203,2.405,.16,white);
  const chimney=w.point;
  pipe(c.b,[chimney(2.797,1.76,-.033),chimney(2.797,1.76,.602)],.116,P('#919396'),8,true);
  flue(c,w,2.797,.602,1.721,6.57,.113,'#b4b8b5');
  c.detail(n=>{
    for(let y=2.26;y<6.49;y+=1.02)beam(n,chimney(2.797,y,.468),chimney(2.797,y,.734),.253,.067,coal);
    trace(n,w,[[.1,.41],[.1,1.51],[5.67,1.51]],.038,'#ddb667',.094);
  });
  const veranda=strip(f,7.03,8.21,-2.35,-10.37);
  const [v,right,,]=shed(c,veranda,Y,2.53,.69,3,wine,'#854633',{collision:true});
  light(c,v,.59,1.19,.874,1.185);
  light(c,right,1.7,1.19,1.49,1.187);
  entry(c,right,3.79,.231,.924,2.049,'#704335',0,false);
  light(c,right,6.31,1.15,1.72,1.205,3);
  barrel(c,frame(f,[.11,-15.03],[.11,-11.04]),2.25,0,6.62,2.456);
  // A wave-topped timber fence returns along the side lane. Its eastern
  // end stops at the next plot. Keep the original line beyond that point.
  const gate=(x,z)=>frame(f,[x,5.05+.0394*x],[z,5.05+.0394*z]);
  paling(c,gate(-8.88,7.61),1.799,'#83543c',.267,.141,.125);
  paling(c,gate(8.76,10.46),1.786,'#82503b',.247,.147,.13);
  panel(c,gate(7.65,8.73),1.654,'#6a432e');
  paling(c,frame(f,[-8.626,-8.512],[-8.88,4.7]),1.8,'#85533a',.238,.148,.124);
  apron(c,f,7.61,8.76,10.38,'#ad9c84',.064,-1.59);
  apron(c,f,.37,1.42,3.83,'#aa9985',.064,.31);
  pad(c,strip(f,.425,6.729,-14.26,-15.176),'#71513d');
}
