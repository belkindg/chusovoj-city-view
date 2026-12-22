// Западный двор. У дома 67А две разные высоты окон и три щипца,
// у ангара 68 торцы закрыты, а два окна прорезают сам свод.
import {block,plane,wallFrame} from './architecture.js';
import {beam,shell,dome} from './plant.js';
import {bench} from './plant_square.js';
import {solid,levels,paint,trim,shadow,tone,light,metal,mix,plaque,drain} from './newtown_forms.js';
import {point,rectangle,rel,at,dist,apron,line,car,bay,pitched,cooler} from './fox_base_forms.js';

const tile='#e1d8c6',ochre='#c09580',maroon='#873d40',socle='#693e37',edge=paint('#e9e5d8');
function officeWindow(c,f,u,high,k,w=1.56,d=0) {
  if(!high){light(c,f,u,.64,w,1.86,3,k,trim,d,true);return;}
  // Upper lights have chamfered heads. Shape the frame and glazing directly,
  // so the corner cuts also work where two finishes meet behind a window.
  const y=3.74,top=6.26;
  const outline=(a,q,col)=>{
    const l=u-w/2+a,r=u+w/2-a,h=top-a;
    plane(c.b,f,l,r,y+a,h-.34,q,col);
    c.b.quad(f.point(l,h-.34,q),f.point(r,h-.34,q),f.point(r-.25,h,q),f.point(l+.25,h,q),col);
  };
  outline(-.045,d+.033,shadow);
  outline(0,d+.056,trim);
  outline(.092,d+.076,paint(k%3===1?'#384b50':'#465659'));
  for(const x of [u-.32,u+.32])plane(c.b,f,x-.036,x+.036,y,top,d+.084,trim);
  plane(c.b,f,u-w/2,u+w/2,top-.519,top-.444,d+.088,trim);
  c.detail(g=>block(g,f,u-w/2-.07,u+w/2+.07,y-.073,y+.017,d+.04,d+.25,trim));
}
function dormer(c,f,u,eave,half,rise,depth,central){
  const peak=eave+rise,p=f.point,g=c.b,brick=paint(ochre);
  const q=central ? .23 : .014,t=central ? .26 : .025;
  if(central) {
    block(g,f,u-half,u+half,-.23,eave,0,depth,brick);
    block(g,f,u-half-.012,u+half+.012,-.35,.43,.02,depth+.024,paint(socle));
    plane(g,f,u-half,u+half,3.13,eave,depth+.022,paint(tile));
    c.collision.insert([rectangle(f,u-half,u+half,0,depth)]);
  }
  g.quad(p(u-half,eave-.052,depth+.033),p(u+half,eave-.052,depth+.033),
    p(u+t,peak,depth+.033),p(u-t,peak,depth+.033),paint(central?tile:ochre));
  const a=p(u-t,peak+.075,depth+.213),b=p(u+t,peak+.075,depth+.213);
  const tail=p(u,eave+2.58,-12.8);
  g.face(a,b,tail,paint(maroon));
  for(const side of [1,-1]){
    const foot=p(u+side*(half+.136),eave-.03,depth+.213),head=side>0?b:a;
    const end=p(u+side*half,eave+.032,0);
    g.quad(foot,end,tail,head,paint(maroon));
    beam(g,foot,head,.133,.187,central?paint(maroon):edge);
    beam(g,head,tail,.11,.096,paint(maroon));
    if(!central)plane(g,f,u+side*(half-.84),u+side*(half*.48),2.94,eave+.04,q,brick);
  }
  if(central){
    // Small circular opening in the main pediment.
    for(let i=0;i<12;i++){
      const rot=(v,r)=>p(u+r*Math.cos(v*Math.PI/6),8.57+r*Math.sin(v*Math.PI/6),depth+.089);
      g.face(rot(0,0),rot(i,.37),rot(i+1,.37),shadow);
      beam(g,rot(i,.41),rot(i+1,.41),.068,.069,brick);
    }
    for(let i=-1;i<2;i++)plane(g,f,u-.32,u+.32,8.54+i*.14,8.58+i*.14,depth+.117,metal);
  }
}
export function delta(c,r) {
  const Y=levels(c.at,r).hi-.055,h=7.48;
  const [north,east,front,west]=solid(c,r,Y,h,tile,'plaster',.43,socle);
  const L=front.length,m=L/2;
  for(const f of [north,east,front,west]){
    plane(c.b,f,0,f.length,.421,2.96,.008,paint(ochre));
    block(c.b,f,-.062,f.length+.062,.403,.47,-.015,.107,paint('#936253'));
    block(c.b,f,-.095,f.length+.095,h-.14,h+.012,-.06,.136,paint('#ad9882'));
    for(const u of [.17,f.length-.17])drain(c,f,u,0,h,paint('#954f43'),.21);
    c.detail(g=>{
      for(let y=.72;y<h;y+=.615)plane(g,f,0,f.length,y,y+.013,.014,tone(y<2.9?ochre:tile,.80));
      for(let x=.12;x<f.length;x+=1.22)plane(g,f,x,x+.013,.5,h-.16,.014,tone(tile,.79));
    });
  }
  pitched(c,[r[1],r[2],r[3],r[0]],Y,h,2.55,maroon,tile,1,0);
  for(const u of [.245*L,.755*L])dormer(c,front,u,h,2.84,1.54,.13,false);
  for(let i=0;i<6;i++)for(const s of [-1,1]){
    const u=m+s*(4.69+i*3.12);
    officeWindow(c,front,u,false,i+2,1.64);
    officeWindow(c,front,u,true,i+3,1.66);
    officeWindow(c,north,u,true,i+1);
    if(i!==3)officeWindow(c,north,u,false,i+3);
  }
  const d=1.6;
  dormer(c,front,m,h,3.43,3.6,d,true);
  for(const s of [-1,1]) {
    officeWindow(c,front,m+s*2.54,true,s+4,1.22,d+.023);
    officeWindow(c,front,m+s*2.54,false,s+4,1.24,d+.016);
    const u=m+s*.865;
    light(c,front,u,3.66,1.48,2.36,2,3,trim,d+.03,true);
    const p=front.point;
    c.b.face(p(u-.732,6,d+.111),p(u+.732,6,d+.111),p(m+s*.125,6.92,d+.111),shadow);
    beam(c.b,p(m+s*.125,6.92,d+.133),p(m+s*1.62,6.024,d+.133),.081,.088,trim);
  }
  const step=rel(c,front,m,d+.35)+.164;
  block(c.b,front,m-.937,m+.937,step-.16,step+2.34,d,d+.144,trim);
  plane(c.b,front,m-.829,m+.829,step,step+2.24,d+.159,metal);
  for(const x of [m-.53,m+.31]) {
    plane(c.b,front,x-.248,x+.46,step+.59,step+2.15,d+.17,paint('#293c43'));
    plane(c.b,front,x-.248,x+.46,step+.08,step+.53,d+.17,trim);
  }
  for(const x of [m-.055,m+.055])block(c.b,front,x-.02,x+.02,step,step+2.2,d+.17,d+.195,trim);
  plaque(c,front,L-1.63,3.125,.14,'Вильвенская 67А',2.24,.395,'#254668');
  for(const f of [east,west]){
    for(let i=0;i<6;i++){
      const u=3.1+i*3.68;
      officeWindow(c,f,u,true,i+4,1.66);
      if(i<3||f===east)officeWindow(c,f,u,false,i+2);
    }
    for(const x of [10.84,13.68])plane(c.b,f,x,x+1.08,2.96,h,.022,paint(ochre));
    for(const x of [6,19])for(let k=0;k<3;k++)plane(c.b,f,x-.4,x+.4,h+.32+k*.098,h+.37+k*.098,.086,metal);
  }
  for(const u of [16.94,21.92])bay(c,west,u,3.17,2.9,'#786554',true);
  for(const [x,y] of [[.91,2.34],[1.8,2.34],[3.9,2.32],[4.94,2.32],[1.7,3.26],[11.55,2.38]])cooler(c,west,x,y);
  for(const x of [7.8,18.4,31.2]){
    block(c.b,north,x-.38,x+.38,h+1.4,h+3.12,-11.68,-10.99,paint('#68393d'));
    block(c.b,north,x-.61,x+.61,h+3.12,h+3.39,-11.94,-10.74,paint(maroon));
  }
  forecourt(c,front);
}
function globe(c,x,z) {
  const y=c.at(x,z)+.15,iron=paint('#393e3c');
  beam(c.b,[x,y-.11,z],[x,y+3.42,z],.082,.082,iron);
  shell(c.b,x,z,y+3.38,y+3.49,.07,.196,iron,7);
  for(const s of [-1,1])dome(c.b,x,z,y+3.68,.294,s*.289,trim,8);
}
function boundary(c,a,b,chain){
  const n=Math.round(dist(a,b)/2.46);
  const green=paint('#417660'),pale=paint('#dbca8b'),post=chain?trim:pale;
  const p=(k,y)=>at(c,mix(a,b,k/n),y);
  for(let i=0;i<=n;i++)beam(c.b,p(i,.011),p(i,chain?.89:1.06),.066,.066,post);
  c.detail(g=>{
    for(let i=0;i<n;i++){
      if(chain){
        for(let j=0;j<4;j++){
          const v=t=>p(i+t,.838-1.12*t*(1-t));
          beam(g,v(j/4),v((j+1)/4),.035,.035,metal);
        }
      }else{
        for(const h of [.25,.94])beam(g,p(i,h),p(i+1,h),.036,.038,green);
        for(const end of [i,i+1]){
          beam(g,p(end,.94),p(i+.5,1.18),.029,.031,green);
          for(const h of [.26,.93])beam(g,p((end+i+.5)*.5,.598),p(i+.5,h),.028,.029,pale);
        }
      }
    }
  });
}
function rock(c,x,z,h,w,col,j){
  const y=c.at(x,z)+.05,colour=paint(col),p=(i,t)=>{
    const a=i*Math.PI/3+j,r=w*(.84+.16*Math.sin(i*2.7+j))*(t?.79:1);
    return [x+r*Math.cos(a)+t*w*.13,y+h*(t?(.61+.11*Math.cos(a)):-.085),z+r*Math.sin(a)];
  };
  for(let i=0;i<6;i++){
    c.b.quad(p(i,0),p(i+1,0),p(i+1,1),p(i,1),colour);
    c.b.face(p(i,1),p(i+1,1),[x,y+h,z+.19*w],tone(colour,1.12));
  }
}
function forecourt(c,f){
  apron(c,[[-1913.4,-1366.4],[-1909.8,-1405],[-1845,-1396.5],[-1848,-1343.1],[-1913.5,-1350.3]],'#8b8a81',.112);
  apron(c,[[-1917.7,-1349.7],[-1912.1,-1348.6],[-1918.7,-1270],[-1924.5,-1270.1]],'#757874',.089);
  const p=(u,d)=>point(f,u,d);
  apron(c,rectangle(f,-1.19,44.12,.05,4.44),'#a8a8a2',.139);
  for(const [l,r] of [[-1.2,19.2],[24,44.11]]){
    line(c,p(l,4.41),p(r,4.41),.28,'#ddd9c3',.188);
    c.detail(g=>{
      for(let u=l;u<r;u+=1.1)beam(g,at(c,p(u,.14),.145),at(c,p(u,4.36),.145),.019,.016,paint('#847d72'));
    });
  }
  for(const t of [8.72,12.3,16.45,19.85])line(c,p(42,t),p(45.2,t+.26),.065,'#726f67',.128);
  for(let j=0;j<4;j++)line(c,p(14+j*6.2,16.15),p(13+j*6.2,20.9),.036,'#7e7a73',.138);
  for(const [a,b] of [[-.7,19.2],[24,43.85]]){
    apron(c,rectangle(f,a,b,4.45,10.2),'#73884f',.158);
    for(const d of [4.46,10.2])line(c,p(a,d),p(b,d),.198,'#e0dbc9',.184);
    for(const u of [a,b])line(c,p(u,4.46),p(u,10.2),.194,'#e0dbc9',.19);
    for(let j=0;j<=7;j++){
      const u=a+.37+j*2.68;
      line(c,p(u,10.28),p(u,15.12),.098,'#d4d6c8',.148);
    }
    for(const u of [a+.52,b-.52])globe(c,...p(u,9.8));
  }
  for(const [u,i] of [[1.72,2],[4.4,5],[7.08,4],[15.12,1],[25.71,0],[33.75,3]])
    car(c,...p(u,12.72),i===1?189:9,i);
  for(const [a,b] of [[[-1910.8,-1368.8],[-1909.1,-1358]], [[-1910.1,-1349.5],[-1897.7,-1347.6]]])boundary(c,a,b,true);
  const lawn=[[-1910.4,-1346.1],[-1856.5,-1338.1],[-1861.7,-1285.7],[-1916,-1282]];
  apron(c,lawn,'#778f54',.064);
  for(let i=0;i<4;i++)if(i!==0)boundary(c,lawn[i],lawn[(i+1)%4],false);
  // The mapped circular walk itself is already present in the city paving.
  const x=-1885.3,z=-1316.7;
  rock(c,-1901,-1328,1.72,1.14,'#8c9286',1);
  rock(c,-1875,-1298,.98,1.63,'#747d77',1.4);
  rock(c,-1888,-1294,1.44,.88,'#828780',2.3);
  for(let i=0;i<21;i++){
    const a=i*2.4,r=.76*Math.sqrt(i),p=x+Math.cos(a)*r,q=z+Math.sin(a)*r;
    rock(c,p,q,2.4-r*.54,.83+.26*Math.sin(a),['#d8d0b9','#9a9382','#b6b3a4','#c6b9b7'][i%4],a);
  }
  for(const t of [[-1894.9,-1319,87],[-1895.4,-1315,92],[-1876,-1320,261]])bench(c.b,c.at,t,.13);
}

function tyre(c,f,u,y,d) {
  const p=(a,r)=>f.point(u+Math.cos(a)*r,y+Math.sin(a)*r,d);
  for(let k=0;k<16;k++){
    const a=k*Math.PI/8,b=a+Math.PI/8;
    c.b.quad(p(a,.226),p(b,.226),p(b,.4),p(a,.4),shadow);
  }
}
export function hangar(c,r){
  const [a,b,,g]=solid(c,r,levels(c.at,r).hi,.24,'#878b86','stone',.22,'#726e68');
  const L=a.length,W=(b.length+g.length)/2,tau=Math.PI;
  const p=(s,t,e=0)=>a.point(s,.22+(8.29+e)*Math.sin(t),-W/2+(W/2+e)*Math.cos(t));
  const mid=s=>a.point(s,.20,-W/2),aluminium=paint('#999d97');
  for(let j=0;j<24;j++){
    const t=j*tau/24,v=t+tau/24;
    for(const s of [0,L]){
      c.b.face(mid(s),p(s,t),p(s,v),paint(s?'#2d5279':'#b4b5ac'));
      beam(c.b,p(s,t),p(s,v),.108,.104,s?paint('#557c9e'):metal);
    }
    for(let i=0;i<18;i++){
      const l=i*L/18,u=(i+1)*L/18;
      const k=((i===1||i===4)&&j>7&&j<18)?.61:.936+.061*Math.sin(i*5.4+j*.143);
      c.b.quad(p(l,t),p(u,t),p(u,v),p(l,v),tone(aluminium,k));
    }
  }
  c.detail(n=>{
    for(let x=.39;x<L;x+=.426)for(let j=0;j<24;j++){
      const t=j*tau/24,v=t+tau/24;
      n.quad(p(x,t,.024),p(x+.049,t,.024),p(x+.049,v,.024),p(x,v,.024),paint('#676e70'));
      if(j>=13 && Math.sin(13*x+3*j)>.75){
        const t0=t+.03;
        n.quad(p(x,t0,.026),p(x+.039,t0,.026),p(x+.039,v,.026),p(x,v,.026),paint('#7f583b'));
      }
    }
    for(const j of [4,8,12,16,20]){
      const t=j*tau/24;
      beam(n,p(0,t,.018),p(L,t,.018),.036,.041,metal);
    }
  });
  for(const x of [L-9.02,L-3.39]){
    const q=(l,u,a0,a1,e,col)=>c.b.quad(p(x+l,a0,e),p(x+u,a0,e),p(x+u,a1,e),p(x+l,a1,e),paint(col));
    q(-.814,.814,2.106,2.35,.15,'#664c3e');
    q(-.68,.68,2.121,2.322,.195,'#cbc9b8');
    q(-.57,.57,2.142,2.299,.213,'#3e505a');
    q(-.034,.034,2.142,2.299,.238,'#8f8f86');
  }
  bay(c,b,b.length/2,3.68,3.9,'#acaea8',true);
  bay(c,b,4.33,1.06,2.12,'#6d8295');
  light(c,b,b.length/2,5.265,2.91,1.42,4,5);
  block(c.b,b,5.51,11.39,4.159,5.067,-.018,.135,paint('#d2d5cb'));
  light(c,g,g.length/2,4.215,3.44,1.46,5,4,metal);
  block(c.b,g,3.29,13.43,-.42,2.9,-.025,2.52,paint('#26599b'));
  c.collision.insert([rectangle(g,3.29,13.43,0,2.52)]);
  apron(c,[[-1859,-1338.4],[-1820,-1344.8],[-1807.5,-1333.6],[-1808,-1294],
    [-1813.6,-1285.8],[-1822.4,-1289.8],[-1847,-1294.7],[-1856,-1296.8]],'#918a79');
  apron(c,[[-1816.6,-1304.7],[-1808.4,-1305.6],[-1806.7,-1278.4],[-1821,-1277.3],[-1814.1,-1286.5]],'#82796a',.125);
  apron(c,[[-1848.4,-1296.7],[-1830,-1295.6],[-1817.2,-1288.9],[-1819.7,-1281.4],[-1852,-1280.9]],'#768347',.126);
  const sign=wallFrame([-1817.9,-1287.6],[-1819.07,-1287.2],c.at(-1818.5,-1287.4));
  block(c.b,sign,0,sign.length,.06,2.43,-.054,.034,paint('#ddd3bc'));
  plaque(c,sign,.61,2.144,.064,'ТЕХ',1.06,.413,'#d5b6ac','#593e40');
  plaque(c,sign,.61,1.77,.063,'ОСМОТР',1.06,.304,'#d5b6ac','#583841');
  plaque(c,sign,.61,1.39,.064,'СТО',1.06,.338,'#baa09e','#e2dccc');
  tyre(c,sign,.615,2.784,.003);
  c.detail(n=>{for(let j=0;j<6;j++)plane(n,sign,.09,1.13,.21+j*.134,.256+j*.134,.064,paint('#927b74'));});
}

