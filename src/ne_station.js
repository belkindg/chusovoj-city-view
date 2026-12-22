// Всесвятская. Ось t направлена по ближайшему станционному пути на юг,
// u растёт к путям. За начало взята проекция центра вокзала на ось пути.
import * as THREE from 'three';
import {block, plane, wallFrame} from './architecture.js';
import {newtownMaterial, newtownPane, faceTile} from './newtown_faces.js';
import {beam, pipe, shell, disc} from './plant.js';
import {worksMaterial} from './works.js';

const X=14921.82477, Z=-7636.15498, C=.98617461, S=.16570950;
const stationLevel=241.71, deck=242.30; // Головка рельса 242.10, см. ne_rail
const xy=(u,t)=>[X+C*u+S*t,Z-S*u+C*t];
const local=(x,z)=>[(x-X)*C-(z-Z)*S,(x-X)*S+(z-Z)*C];
const pt=(u,t,y)=>[X+C*u+S*t,deck+y,Z-S*u+C*t];
const ring=points=>points.map(p=>xy(...p));
const rect=(a,b,l,r)=>ring([[a,l],[b,l],[b,r],[a,r]]);
const east=(u,y=deck)=>wallFrame(xy(u,0),xy(u,1),y);
const south=(t,y=deck)=>wallFrame(xy(0,t),xy(-1,t),y);
const worldFrame=east(0);
const paint=s=>new THREE.Color(s);
const white=paint('#eceae1'), concrete=paint('#aca499'), pale=paint('#c5bfb0');
const tar=paint('#534f4d'), dark=paint('#393733'), iron=paint('#555651'), ironBlue=paint('#626c73');
const claret=paint('#783e3d'), deep=paint('#512d2b'), plum=paint('#683735');
const cream=paint('#e6e0d0'), red=paint('#933f3a');
const glint=paint('#afb3ad'), putty=paint('#b7ac98'), shadow=paint('#2a2421');
const ivory=paint('#d5cfc3'), sill=paint('#877669'), zinc=paint('#a8aaa4');
const towerU=-16.84, towerT=63.67;
const circle=(u,t,r,n)=>Array.from({length:n},(_,i)=>xy(u+r*Math.cos(i*2*Math.PI/n),t+r*Math.sin(i*2*Math.PI/n)));
const office=rect(-17.53,-7,-13.2,11.65);
const porch=rect(-17.53,-11.62,11.65,13.61);
const pumpHouse=ring([[-29.57,65.51],[-24.31,65.1],[-24,68.96],[-29.27,69.37]]);
const huts=[rect(-13.28,-7.32,-37.58,-28.95),rect(-9.97,-6.74,44.18,48.92)];
const baseTower=circle(towerU,towerT,3.35,24);
// Контур крытой части крыльца входит в здание на плане, настил в игре проходим.
export const footprints=[[office[0],office[1],office[2],porch[1],porch[2],porch[3]],baseTower,pumpHouse,...huts];

// Подъезд 289938472 и разворотная петля 467964217 между платформой и башней.
const approach=ring([[-255.06,62.74],[-238.84,59.97],[-223.63,59.95],[-206.84,61.67],[-189.39,62.37],
  [-167.23,62.88],[-143.96,63.03],[-49.97,59.22]]);
const loop=ring([[-49.97,59.22],[-34.77,58.78],[-31.07,57.94],[-28.26,56.38],[-24.01,54.10],[-20.14,53.49],
  [-15.96,54.77],[-13.15,57.61],[-11.77,60.97],[-11.24,65.73],[-12.25,71.29],[-14.41,77.61],
  [-16.51,81.74],[-17.99,83.59],[-20.09,84.87],[-22.51,85.24],[-24.99,84.64],[-29.20,82.17],
  [-33.92,78.05],[-40.43,71.33],[-45.85,65.29],[-49.97,59.22]]);
export const mapRoads=[['unclassified',4.76,'',false,false,approach.flat()],['service',3.54,'',false,false,loop.flat()]];

export const clearings=[rect(-43,.2,-42,48),rect(-10.6,.2,-81,120),rect(-18,-7,82,120),
  ring([[-53,55],[-29,50],[-19,46],[-6,46],[-6,91],[-30,87],[-53,62]]),
  ring([[-256,58.5],[-236,55.6],[-204,57.4],[-145,58.5],[-48,55],[-48,64],[-145,67.3],[-204,66.4],[-235,64.4],[-256,67]])];
// Высокие деревья и подлесок за станционными сооружениями, открытый фасад у платформы.
export const trees=[
  [-21,-31,6,2],[-27,-32,7,0],[-30,-30,3.1,6],[-33,-39,10.8,2],[-38,-32,9.5,0],
  [-33,-9,6,2],[-29,-16,3.5,6],[-32,-2,2.4,6],[-37,15,8.3,0],[-30,23,7.3,2],[-26,24,4.9,5],
  [-31,28,6.4,2],[-27,36,7,2],[-25,39,5.7,0],[-20,45,3.5,6],[-14,40,3.7,6],
  [-18,-56,11,2],[-11,-61,2.8,6],[-15,-66,6.4,2],[-11,-48,1.6,6],[-12,-43,2,6],
  [-36,88,9,0],[-28,93,7.8,2],[-25,100,5.6,2],[-18,97,3.3,6],[-12,86,2.8,6],
  [-57,53,3.7,6],[-63,52,4.9,0],[-73,53,2.9,6],[-84,53,2.7,6],[-98,54,6.6,2],
  [-59,68,4.3,6],[-70,71,8.5,0],[-80,69,3.4,6],[-93,68,5.2,0],[-103,69,4.8,5]
].map(([u,t,h,k],i)=>[...xy(u,t),h,k,(i*17+2)%6]);

// Низкая платформа, вокзал и башня сидят на общей станционной планировке.
// За западным краем двора плавно выходим на естественный уклон подъезда.
const gap=(u,t,a,b,l,r)=>Math.hypot(Math.max(0,a-u,u-b),Math.max(0,l-t,t-r));
export function grades(){
  return [{bounds:[14862,-7726,14954,-7503],spacing:1.5,gradeGround(x,z,y){
    const [u,t]=local(x,z);
    if(u>1)return;
    const d=Math.min(gap(u,t,-9,1,-82,120),gap(u,t,-22,1,-41,25),gap(u,t,-32,1,47,79));
    if(d>=16)return;
    const k=d/16, weight=1-k*k*(3-2*k);
    return {weight,distance:d,y:y+(stationLevel-y)*weight};
  }}];
}

function place(u,t,look,tilt,fov,title,subtitle,aliases,fly=0){
  const [x,z]=xy(u,t);
  return {title,subtitle,x,z,heading:(look-9.54+360)%360,pitch:tilt,fov,aliases,...(fly?{fly}:{walk:true})};
}
export const places=[
  place(-3.23,19.82,-35.32,2,56,'Вокзал Всесвятская','Указатель и вход с платформы','станция всесвятская вокзал электричка перрон'),
  place(-4.3,87.7,-25,15,57,'Водонапорная башня','Станция Всесвятская','всесвятская водокачка башня водонапорная станция'),
  place(-31.8,55.9,115,21.5,66,'Привокзальная площадь','Всесвятская · разворот у башни','всесвятская площадь насосная'),
  place(-4.6,-25.4,-164,4,61,'Платформа Всесвятской','Вид с северного конца','всесвятская пути северная платформа'),
  place(36.5,49.55,-73.3,-24,61,'Станция Всесвятская','Панорама со стороны путей','всесвятская станция вокзал башня с высоты',27.4),
];

function bar(g,u1,t1,h1,u2,t2,h2,w,h,fill){beam(g,pt(u1,t1,h1),pt(u2,t2,h2),w,h,fill)}
function box(g,u0,u1,t0,t1,a,b,fill){block(g,worldFrame,t0,t1,a,b,u0,u1,fill)}
function column(g,u,t,h0,h1,r0,r1,fill,n=12){
  const [x,z]=xy(u,t);
  shell(g,x,z,deck+h0,deck+h1,r0,r1,fill,n);
  if(r1>0)disc(g,x,z,deck+h1,r1,fill,n);
}

// Мелкие детали вывески, резаная доска фронтона, кладка и металл на одном атласе.
// Данные расписания не воспроизводим. На щите виден только макет листа у кассы.
const label=[0,0,624,186], timetable=[642,0,204,296];
const timber=[0,336,496,664], bricks=[513,336,506,320], tiles=[513,676,506,328];
function randomGenerator(){
  let n=1878;
  return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
}
function atlasMaterial(texture){
  if(typeof document==='undefined')return worksMaterial;
  const map=texture(ctx=>{
    const rand=randomGenerator();
    const fill=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
    fill(0,0,1024,1024,'#64615a');
    fill(...label,'#334150');
    fill(0,162,624,24,'#cf3139');
    ctx.fillStyle='#fff';
    ctx.font='50px Segoe UI, Arial, sans-serif';
    ctx.fillText('Станция Всесвятская',32,68,566);
    ctx.font='italic 44px Segoe UI, Arial, sans-serif';
    ctx.fillText('Vsesvyatskaya Station',32,138,564);
    fill(...timetable,'#eeeee6');
    fill(642,0,204,23,'#354957');
    fill(642,23,204,4,'#b7473e');
    ctx.font='bold 9px Arial';
    ctx.fillStyle='#fff';
    ctx.fillText('ВСЕСВЯТСКАЯ',709,16);
    for(let j=0;j<17;j++){
      const y=30+j*13;
      fill(647,y,194,1,'#6a818d');
      if(j%5===0)fill(647,y+1,194,11,'#9fb3c2');
      for(const a of [648,681,775,806,840]){
        fill(a,y,1,13,'#7a929d');
        if(a<838)fill(a+5,y+5,a===681?46+rand()*38:17+rand()*6,2,'#71797c');
      }
    }
    for(let i=0;i<4;i++)fill(648,264+i*5,122*rand()+49,2,'#71797c');
    fill(649,285,25,4,'#b63237');
    // Вариации тона вдоль волокон, стыки и сучки на фронтоне.
    fill(...timber,'#986741');
    for(let i=0;i<16;i++){
      const row=i*31,r=rand()*20;
      fill(row+1,336,30,664,'rgb('+(187+r)+','+(149+r)+','+(105+r)+')');
      for(let j=0;j<210;j++){
        const x=row+1+29*rand(),y=336+620*rand();
        fill(x,y,.6+rand()*1.3,Math.min(1000-y,8+rand()*160),rand()<.4?'#fff4d428':'#60463129');
      }
      for(let j=0;j<3;j++){
        const x=row+7+rand()*17,y=358+605*rand();
        for(let k=0;k<4;k++){
          ctx.beginPath();ctx.ellipse(x,y,2+k,3+k*3,.1,0,Math.PI*2);
          if(k){ctx.strokeStyle='#64331550';ctx.stroke()}else{ctx.fillStyle='#613c26';ctx.fill()}
        }
      }
    }
    fill(...bricks,'#a29b8e');
    for(let j=0;j<20;j++)for(let i=-1;i<10;i++){
      let x=513+(i+.5*(j%2))*50.6, y=336+16*j;
      let r=(rand()-.5)*67;
      const a=Math.max(x+1,513),b=Math.min(x+50,1019);
      if(b<=a)continue;
      fill(a,y+1,b-a,14.7,'rgb('+(129+r)+','+(122+r*.96)+','+(110+r*.91)+')');
      fill(a,y+14,b-a,1.8,'#28262283');
      fill(a,y+1,b-a,1.5,'#d3cfb895');
      for(let k=0;k<15;k++)fill(a+rand()*(b-a-2),y+3+rand()*10,1+rand(),1.7,rand()<.45?'#dcc8a15a':'#312a2050');
    }
    fill(...tiles,'#99443d');
    for(let i=0;i<16;i++){
      const x=513+i*506/16;
      const grad=ctx.createLinearGradient(x,0,x+506/16,0);
      grad.addColorStop(0,'#6e2b27');grad.addColorStop(.2,'#b06b61');grad.addColorStop(.36,'#9d4f47');
      grad.addColorStop(.52,'#97443b');grad.addColorStop(.88,'#98453b');grad.addColorStop(1,'#70312e');
      fill(x,676,32,328,grad);
    }
    for(let i=0;i<6;i++)for(let j=0;j<16;j++){
      const x=513+j*506/16,y=676+i*328/6+3;
      ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+12,y+6,x+31.8,y);
      ctx.lineWidth=4;ctx.strokeStyle='#572428b0';ctx.stroke();
      ctx.translate(0,3);ctx.lineWidth=1.6;ctx.strokeStyle='#c48678';ctx.stroke();ctx.translate(0,-3);
    }
  },1024);
  return new THREE.MeshLambertMaterial({side:THREE.DoubleSide,vertexColors:true,map});
}

function roadMaterial(texture){
  if(typeof document==='undefined')return worksMaterial;
  const map=texture((ctx,n)=>{
    const rand=randomGenerator(), noise=ctx.createImageData(n,n);
    for(let i=0;i<noise.data.length;i+=4){
      const v=218+Math.round((rand()-.5)*77);
      noise.data.set([v,v,v,255],i);
    }
    ctx.putImageData(noise,0,0);
    ctx.fillStyle='#4835261a';
    for(let i=0;i<420;i++)ctx.fillRect(n*rand(),n*rand(),1+rand()*3,1+rand()*2);
  },256);
  return new THREE.MeshLambertMaterial({map,vertexColors:true,side:THREE.DoubleSide});
}

// Квадрат текстуры с отступом от соседних ячеек.
function atlasPanel(g,points,[x,y,w,h],fill=white){
  const a=(x+2)/1024,b=(x+w-2)/1024,l=1-(y+h-2)/1024,r=1-(y+2)/1024;
  g.quad(...points,fill,[[a,l],[b,l],[b,r],[a,r]]);
}

function pave(g,points,fill){
  g.quad(...points,fill,points.map(([x,,z])=>[(x-X)*.36,(z-Z)*.36]));
}

// Укатанный щебень с двумя следами колёс. Каждая поперечина повторяет рельеф,
// а общий торец соседних участков остаётся замкнут на поворотах петли.
function gravel(batch,ground,points,width,h,foot=false){
  const axis=points.slice(1).map(([x,z],i)=>{
    const a=x-points[i][0],b=z-points[i][1], l=Math.hypot(a,b);
    return [a/l,b/l,l];
  });
  const half=width/2;
  const section=foot?[-1,-.82,.82,1]:[-1,-.84,-.60,-.36,.36,.60,.84,1];
  const tones=(foot?['#b1a992','#bcaf94','#b1a992']:width>4.5?
    ['#aa9b7c','#9e936f','#b3a28a','#9e976d','#b3a28a','#9e936f','#aa9b7c']:
    ['#bfb69e','#b4a991','#c5baa1','#aea088','#c5baa1','#b4a991','#bfb69e']).map(paint);
  const offsets=points.map((p,i)=>{
    const [x,z]=axis[Math.max(i-1,0)], [e,s]=axis[Math.min(i,axis.length-1)];
    const d=half/Math.max(.6,1+x*e+z*s);
    return [-(z+s)*d,(x+e)*d];
  });
  let prev;
  for(let i=0;i<axis.length;i++){
    const [dx,dz,len]=axis[i], [x,z]=points[i], [a,b]=offsets[i], [c,d]=offsets[i+1];
    const n=Math.ceil(len/1.55);
    for(let j=i?1:0;j<=n;j++){
      const f=j/n;
      const row=section.map(q=>{
        const X=x+dx*len*f+(a+(c-a)*f)*q, Z=z+dz*len*f+(b+(d-b)*f)*q;
        const side=Math.abs(q)===1;
        return [X,ground.heightAt(X,Z)+h-(side ? .046 : 0),Z];
      });
      if(prev){
        for(let k=0;k<tones.length;k++)pave(batch,[prev[k],prev[k+1],row[k+1],row[k]],tones[k]);
        for(const k of [0,row.length-1]){
          const down=([x,y,z])=>[x,y-.13,z];
          pave(batch,[prev[k],row[k],down(row[k]),down(prev[k])],tones[0]);
        }
      }
      prev=row;
    }
  }
}
function forecourt(batch,ground){
  const spur=approach.slice();
  // Врезка в асфальт, остаёмся ниже его поверхности на примыкании.
  spur[0]=xy(-252.91,62.37);
  gravel(batch,ground,spur,4.76,.105);
  gravel(batch,ground,loop,3.54,.079);
  gravel(batch,ground,ring([[-20.45,54.4],[-19.58,43.5],[-20.48,32],[-21.28,16.1],[-21.15,7.7],[-20.18,1.4]]),1.62,.063,true);
  gravel(batch,ground,ring([[-28.04,56.68],[-27.42,59.86],[-27.85,63.28],[-28.06,65.29]]),1.27,.061,true);
  gravel(batch,ground,ring([[-20.54,53.86],[-21.32,58.46],[-21.82,64.41],[-21.14,67.26],[-18.23,68.38],[-16.76,68.49],[-14.14,67.65],[-12.26,65.16]]),1.14,.058,true);
  gravel(batch,ground,ring([[-12.65,58.18],[-11.95,53.85],[-12.4,46.55],[-12.27,30.8],[-14.6,23.6],[-17.9,19],[-21.2,17]]),1.29,.049,true);
}

// Чистый проход в свету остаётся на всю длину платформы. За зданием
// предусмотрен технологический зазор с белой кромкой, как на фотографии.
const platformFront=-1.92, rampLeft=-12.57, rampBottom=74.6, rampTop=76.8;
const apron=[[-74.06,-68.36,-7.12],[-68.36,-38.35,-7.12],[-38.35,-28.15,-6.88],
  [-28.15,-13.96,-7.12],[-13.96,12.48,-6.12],[12.48,43.7,-7.12],
  [43.7,49.41,-6.43],[49.41,rampBottom,-7.12],[rampBottom,rampTop,-7.12],
  [rampTop,105.92,-7.12],[105.92,111.62,-7.12]];
function lip(t){
  return -.53*Math.max(0,(-68.36-t)/5.7,(t-105.92)/5.7);
}
function boardwalkY(u,t){
  if(u>=-16.78&&u<=-10.2&&t>=11.63&&t<=14.79)return .126;
  if(u>=-10.22&&u<=-6.18&&t>=13.20&&t<=14.79)return .126;
  if(u>=-21.04&&u<=-17.5&&t>=-2.32&&t<=1.08)return Math.min(.12,-.47+(u+21.04)*.42);
}
function platformY(x,z){
  if(x<14884||x>14940||z<-7711||z>-7521)return;
  const [u,t]=local(x,z);
  const entry=boardwalkY(u,t);
  if(entry!==undefined)return deck+entry;
  if(u< -7.12&&u>=rampLeft&&t>=rampBottom&&t<=rampTop)
    return deck-.534*(-7.12-u)/(-7.12-rampLeft);
  if(u<=platformFront&&t>=-74.06&&t<=111.62){
    for(const [a,b,back] of apron)if(t>=a&&t<=b&&u>=back)return deck+lip(t);
  }
}
function verge(detail,ground){
  const rand=randomGenerator();
  const grass=['#6b793a','#95a448','#949253','#737736','#aaa363','#a89450'].map(paint);
  function clump(u,t,scale,count){
    const floor=ground.heightAt(...xy(u,t))-deck;
    for(let i=0;i<count;i++){
      const h=scale*(.56+.47*rand()), a=6.283*rand();
      const cs=Math.cos(a), sn=Math.sin(a), w=.08*scale;
      const x=u+(rand()-.5)*scale*.75,z=t+(rand()-.5)*scale*.75;
      const tint=grass[Math.floor(grass.length*rand())];
      detail.face(pt(x+w*cs,z+w*sn,floor-.07),pt(x-w*cs,z-w*sn,floor-.07),
        pt(x+sn*h*.32,z-cs*h*.32,floor+h),tint);
    }
  }
  for(let i=0;i<365;i++){
    const u=-51-106*rand(),t=59.22-(u+49.97)*.0405;
    if(i%4===0)clump(u,t+(rand()-.5)*.49,.165+rand()*.137,5);
    for(const s of [-1,1])clump(u,t+s*(2.02+rand()*1.69),.18+rand()*.59,8);
  }
  for(const [a,b,l,r] of [[-10.5,-8,20.3,30],[-11,-8,-49,-38],[-10.6,-8,53,58],
    [-32,-23,70,76],[-40,-33,60.9,64],[-8.2,-7.4,15.2,21.5],[-9.39,-7.45,81,96]]){
    for(let i=0;i<44;i++)clump(a+rand()*(b-a),l+rand()*(r-l),.23+rand()*.38,7);
  }
}
function platform({g,detail,grain,bridges}){
  // Keep the pavement and its two sloping ends above the track bed on direct landings.
  const spans=apron.map(([a,b,back])=>{
    const mid=(back+platformFront)/2;
    return [...xy(mid,a),deck+lip(a),...xy(mid,b),deck+lip(b),platformFront-back-.30];
  });
  const mid=(rampBottom+rampTop)/2;
  spans.push([...xy(rampLeft,mid),deck-.534,...xy(-7.12,mid),deck,rampTop-rampBottom-.30]);
  for(const [l,r,t,w] of [[-16.78,-10.2,13.21,3.16],[-10.22,-6.18,13.995,1.59],
    [-21.04,-19.635,-.62,3.4],[-19.635,-17.5,-.62,3.4]])
    spans.push([...xy(l,t),deck+boardwalkY(l,t),...xy(r,t),deck+boardwalkY(r,t),w-.30]);
  bridges.push({lift:0,contains:(x,z)=>platformY(x,z)!==undefined,heightAt:platformY,spans});
  const asphalt=paint('#615e5a'), edging=paint('#d4d1c6'), face=paint('#a39d8e'), stain=paint('#786e60');
  const P=platformFront;
  for(let j=0;j<apron.length;j++){
    const [a,b,r]=apron[j], h=lip(a), k=lip(b), gap=a===rampBottom;
    // Плита, основание, кромки и белая линия вдоль пути.
    pave(grain,[pt(r,a,h),pt(P,a,h),pt(P,b,k),pt(r,b,k)],asphalt);
    for(const [s,e] of [[P-.19,P+.008],[P-.87,P-.79],[r,r+.115]]){
      if(gap&&s===r)continue;
      const offset=s===r ? .036 : .019;
      g.quad(pt(s,a,h+offset),pt(s,b,k+offset),pt(e,b,k+offset),pt(e,a,h+offset),s===r?white:edging);
      for(const p of [s,e])g.quad(pt(p,a,h+offset),pt(p,b,k+offset),pt(p,b,k-.008),pt(p,a,h-.008),edging);
    }
    const n=Math.ceil((b-a)/3.04);
    for(let i=0;i<n;i++){
      const l=a+(b-a)*i/n, t=a+(b-a)*(i+1)/n, y=lip(l), w=lip(t);
      for(const side of [P,r]){
        if(gap&&side===r)continue;
        const q=side===P?P+.007:r-.006;
        g.quad(pt(q,l,-.75),pt(q,t,-.75),pt(q,t,w-.003),pt(q,l,y-.003),face);
        const u=q+(side===P?.004:-.004);
        detail.quad(pt(u,l,-.63),pt(u,t,-.63),pt(u,t,-.49),pt(u,l,-.49),stain);
        detail.quad(pt(u,l,-.56),pt(u,l+.019,-.56),pt(u,l+.019,y),pt(u,l,y),tar);
      }
    }
    if(j){
      const e=apron[j-1][2];
      if(e!==r){
        g.quad(pt(r,a,-.74),pt(e,a,-.74),pt(e,a,h+.03),pt(r,a,h+.03),face);
        box(g,Math.min(r,e),Math.max(r,e),a-.05,a+.05,h-.05,h+.03,white);
      }
    }
  }
  for(const t of [-74.06,111.62])box(g,-7.12,P,t-.035,t+.035,-.79,-.526,face);
  // Плавный спуск к остановочной петле.
  const l=rampLeft, r=-7.12,a=rampBottom,b=rampTop;
  pave(grain,[pt(l,a,-.534),pt(r,a,0),pt(r,b,0),pt(l,b,-.534)],asphalt);
  for(const t of [a,b]){
    g.quad(pt(l,t,-.59),pt(r,t,-.65),pt(r,t,0),pt(l,t,-.534),face);
    bar(g,l,t,-.514,r,t,.02,.11,.072,edging);
  }
  // Дренажный желоб вдоль цоколя.
  box(g,-7.06,-6.5,-13.61,12.13,-.61,-.208,concrete);
  box(g,-6.5,-6.29,-13.61,12.13,-.61,-.24,iron);
  box(g,-6.29,-6.09,-13.61,12.13,-.61,-.18,pale);
  for(let t=-13.48;t<12.12;t+=.84)box(detail,-7.03,-6.28,t,t+.015,-.214,-.195,tar);
}

// Восемь разных межоконных расстояний сняты с перспективы фасада.
// Проёмы заглублены относительно вентфасада, на стекле белые сварные решётки.
function windowUnit({g,glass,detail},frame,s,index){
  const f=frame, a=s-.653, b=s+.653, base=.846, top=2.437;
  const rim=paint('#e2ded0'), bars=paint('#bec6bf');
  block(g,f,a,b,base,top,-.294,-.226,shadow);
  block(g,f,a,a+.046,base,top,-.237,.004,plum);
  block(g,f,b-.046,b,base,top,-.237,.004,plum);
  block(g,f,a+.046,b-.046,top-.046,top,-.23,.004,deep);
  block(g,f,a-.012,b+.012,base-.032,base+.025,-.244,.066,plum);
  block(detail,f,a-.012,b+.012,base-.039,base-.007,.061,.074,iron);
  const l=a+.08, r=b-.08;
  newtownPane(glass,f,l,r,base+.06,top-.068,-.198,index+42,'hall');
  for(const u of [l,s-.08,r])block(g,f,u-.029,u+.029,base+.05,top-.048,-.214,-.16,rim);
  for(const h of [base+.063,top-.076])block(g,f,l,r,h-.023,h+.023,-.22,-.159,rim);
  for(const x of [l+.015,l+.29,l+.545,l+.82,r-.015])
    block(detail,f,x-.009,x+.009,base+.082,top-.094,-.108,-.092,bars);
  for(const h of [base+.092,base+.43,top-.459,top-.09])
    block(detail,f,l,r,h-.009,h+.009,-.114,-.094,bars);
  const x=s+.143;
  for(const h of [base+.245,top-.22])block(detail,f,x-.086,x+.086,h-.009,h+.009,-.087,-.066,bars);
  for(const u of [x-.086,x+.086])block(detail,f,u-.008,u+.008,base+.245,top-.214,-.093,-.072,bars);
}

function facade(ctx,f,start,end,centres){
  const {g,detail}=ctx;
  const lo=start+1.18, hi=end-1.27;
  block(g,f,start,end,-.805,-.053,-.37,-.01,concrete);
  block(g,f,start,end,-.064,.638,-.32,0,claret);
  block(g,f,start,end,-.078,-.042,-.014,.035,plum);
  block(g,f,start,lo,.638,3.235,-.315,0,claret);
  block(g,f,hi,end,.638,3.235,-.315,0,claret);
  block(g,f,lo,hi,.638,.846,-.315,0,cream);
  block(g,f,lo,hi,2.437,3.235,-.315,0,cream);
  let last=lo;
  const stretch=(left,right)=>{
    if(right<=left)return;
    block(g,f,left,right,.846,2.437,-.316,0,cream);
    plane(detail,f,left,right,1.749,1.762,.007,putty);
  };
  centres.forEach((s,i)=>{
    stretch(last,s-.653);
    windowUnit(ctx,f,s,i);
    last=s+.653;
  });
  stretch(last,hi);
  for(const [l,r] of [[start,lo],[hi,end]])plane(detail,f,l,r,1.749,1.764,.007,deep);
  const count=Math.ceil((hi-lo)/1.47);
  for(let i=0;i<=count;i++){
    const u=lo+(hi-lo)*i/count, hole=centres.some(c=>Math.abs(c-u)<.664);
    plane(detail,f,u-.006,u+.006,-.043,.638,.006,deep);
    plane(detail,f,u-.006,u+.006,.638,hole ? .842 : 3.052,.006,putty);
    if(hole)plane(detail,f,u-.006,u+.006,2.437,3.052,.006,putty);
  }
  block(g,f,start-.03,end+.03,2.905,2.957,0,.055,deep);
}

function doors({g,detail},f,s,base,width,height,fill,edge){
  const l=s-width/2,r=s+width/2,h=base+height;
  block(g,f,l-.081,r+.081,base-.054,h+.11,-.02,.043,edge);
  block(g,f,l,r,base,h,.035,.067,shadow);
  block(g,f,l+.023,r-.023,base+.04,h-.021,.068,.079,fill);
  for(const y of [base+.21,h-.29])
    block(detail,f,l+.011,l+.066,y,y+.145,.063,.098,iron);
  block(detail,f,l+.074,r-.074,base+.129,h-.109,.073,.092,fill);
  block(detail,f,r-.174,r-.066,base+.831,base+1.024,.077,.109,iron);
  block(detail,f,r-.254,r-.108,base+.977,base+1.005,.101,.162,glint);
  block(g,f,l-.08,r+.08,base-.061,base+.015,-.004,.13,iron);
}

// Скат с торцевой доской, коньковым нащельником и рядами штампованного металла.
function roof({g,detail,atlas},center,t0,t1,r,eave,ridge,finish=red,metal=true){
  const P=(q,t,h=0)=>pt(center+q,t,ridge-(ridge-eave)*Math.abs(q)/r+h);
  const n=Math.ceil((t1-t0)/2.76), m=Math.ceil(Math.hypot(r,ridge-eave)/2.15);
  for(const s of [-1,1]){
    const v=s*r;
    for(const t of [t0,t1])
      beam(g,P(v,t,-.097),P(0,t,-.097),.123,.167,plum);
    beam(g,P(v,t0,-.083),P(v,t1,-.083),.086,.164,deep);
    g.quad(P(0,t0,-.137),P(0,t1,-.137),P(v,t1,-.137),P(v,t0,-.137),plum);
    if(metal){
      for(let j=0;j<n;j++)for(let l=0;l<m;l++){
        const a=t0+(t1-t0)*j/n,b=t0+(t1-t0)*(j+1)/n;
        const w=v*(1-l/m),u=v*(1-(l+1)/m);
        atlasPanel(atlas,[P(w,a),P(w,b),P(u,b),P(u,a)],tiles);
      }
      if(r>4.6){
        for(let t=t0+.31;t<t1;t+=.76){
          beam(detail,P(v*.78,t,.04),P(v*.86,t,.04),.05,.048,iron);
          beam(detail,P(v*.815,t,.024),P(v*.815,t,.216),.044,.034,dark);
        }
        for(const h of [.107,.206])beam(detail,P(v*.815,t0+.23,h),P(v*.815,t1-.23,h),.037,.033,dark);
      }
    }else{
      g.quad(P(v,t0),P(v,t1),P(0,t1),P(0,t0),finish);
      for(let t=t0+.3;t<t1;t+=.54)beam(detail,P(v,t,.014),P(0,t,.014),.033,.037,glint);
    }
  }
  beam(g,P(0,t0-.05,.014),P(0,t1+.05,.014),.177,.104,finish);
}

function gable({g,detail,atlas},frame,l,r){
  const mid=(l+r)*.5, h=s=>6.615-Math.abs(s-mid)*.663;
  const left=mid-3.29,right=mid+3.78;
  const point=frame.point;
  for(const [a,b] of [[l,left],[right,r]]){
    g.quad(point(a,2.92,0),point(b,2.92,0),point(b,h(b),0),point(a,h(a),0),claret);
    for(let s=a+.143;s<b-.024;s+=.153)plane(detail,frame,s,s+.009,2.98,h(s)-.03,.005,plum);
  }
  const seam=paint('#88613e');
  for(let i=0;i<4;i++){
    const a=i<2?left+(mid-left)*i/2:mid+(right-mid)*(i-2)/2;
    const b=i<2?left+(mid-left)*(i+1)/2:mid+(right-mid)*(i-1)/2;
    const [x,y,w,o]=timber;
    const l=(x+3)/1024,r=(x+w-2)/1024,v=1-(y+o-2)/1024;
    const top=s=>v+(h(s)-2.92)/3.75*(o-4)/1024;
    atlas.quad(point(a,2.92,0),point(b,2.92,0),point(b,h(b),0),point(a,h(a),0),white,
      [[l,v],[r,v],[r,top(b)],[l,top(a)]]);
    if(i!==0)plane(detail,frame,a,a+.012,2.93,h(a)-.014,.009,seam);
  }
  block(g,frame,l-.03,r+.03,2.90,2.975,-.06,.046,deep);
  // Сдвоенное чердачное окошко и жалюзийная решётка под вершиной фронтона.
  block(g,frame,mid-.32,mid+.32,4.06,5.326,-.04,.044,plum);
  plane(g,frame,mid-.262,mid+.262,4.14,4.789,.052,paint('#5e6d73'));
  block(g,frame,mid-.019,mid+.019,4.13,4.8,.051,.081,plum);
  block(g,frame,mid-.27,mid+.27,4.819,5.245,.041,.056,shadow);
  for(let i=0;i<7;i++){
    const y=4.849+.0604*i;
    detail.quad(point(mid-.26,y,.089),point(mid+.26,y,.089),point(mid+.26,y+.034,.055),point(mid-.26,y+.034,.055),deep);
  }
  block(detail,frame,mid-.345,mid+.345,5.306,5.331,.032,.123,plum);
}

function mainBuilding(ctx){
  const {g,detail}=ctx;
  const f=south(11.65), n=wallFrame(xy(-17.53,-13.2),xy(-7,-13.2),deck);
  const e=east(-7), w=wallFrame(xy(-17.53,0),xy(-17.53,-1),deck);
  facade(ctx,e,-13.2,11.65,[-10.93,-7.31,-4.17,-1.95,1.06,3.31,6.3,9.48]);
  facade(ctx,w,-11.65,13.2,[-9.12,-6.38,-3.82,3.62,6.33,9.02,11.18]);
  for(const [face,a,b] of [[f,7,17.53],[n,0,10.53]]){
    block(g,face,a,b,-.796,-.057,-.33,-.003,concrete);
    block(g,face,a,b,-.066,2.92,-.312,0,claret);
    for(let i=1;i<9;i++){
      const q=a+(b-a)*i/9;
      plane(detail,face,q-.006,q+.006,-.038,2.89,.008,deep);
    }
    for(const y of [.632,1.75])plane(detail,face,a,b,y-.008,y+.008,.007,deep);
    block(g,face,a,b,-.092,-.035,-.009,.027,plum);
    gable(ctx,face,a,b);
  }
  for(const s of [11.38,14.64])doors(ctx,f,s,.128,.994,2.02,deep,plum);
  doors(ctx,w,.69,.128,1.12,2.089,deep,plum);
  roof(ctx,-12.265,-13.54,11.965,5.714,3.035,6.778);
  roof(ctx,-13.872,11.46,13.41,3.739,2.37,3.396);
  const porchGable=south(13.345);
  g.face(porchGable.point(10.27,2.196),porchGable.point(17.47,2.196),porchGable.point(13.87,3.294),claret);
  for(let s=10.36;s<17.44;s+=.148){
    const y=3.282-Math.abs(s-13.87)*.3;
    plane(detail,porchGable,s,s+.009,2.197,y,.007,plum);
  }
  block(g,porchGable,10.276,17.44,2.166,2.238,-.114,.024,deep);
  for(const u of [-10.46,-15.96,-17.08]){
    box(g,u-.048,u+.048,13.02,13.13,-.683,2.264,plum);
    box(detail,u-.08,u+.08,12.96,13.19,.131,.254,deep);
  }
  entrance(ctx);
  westEntrance(ctx,w);
}

function entrance({g,detail,collision}){
  const deckWood=paint('#865e47'), faded=paint('#926c56'), rail=paint('#80514a');
  // Дощатый мостик от платформы. Грунт виден между стойками.
  for(const [a,b,l,r] of [[-16.78,-10.2,11.63,14.79],[-10.2,-6.18,13.2,14.79]]){
    box(g,a,b,l,r,.035,.108,deep);
    const n=Math.round((b-a)/.139);
    for(let i=0;i<n;i++){
      const x=a+(b-a)*i/n, next=a+(b-a)*(i+1)/n;
      const shade=i%4===0?faded:deckWood;
      detail.quad(pt(x,l,.126),pt(next-.006,l,.126),pt(next-.006,r,.126),pt(x,r,.126),shade);
    }
    for(const t of [l+.03,r-.03])box(g,a,b,t-.03,t+.03,-.024,.122,rail);
    for(let x=a+.13;x<b;x+=1.86) for(const t of [l+.124,r-.12])
      box(g,x-.048,x+.048,t-.048,t+.048,-.709,.043,rail);
  }
  // Двухуровневые перила с диагональным заполнением и гнутыми поручнями.
  for(const [t,min] of [[13.25,-10.23],[14.735,-16.76]]){
    const n=Math.round((-6.75-min)/1.62);
    bar(g,min,t,.86,-6.348,t,.86,.041,.052,rail);
    bar(detail,min,t,1.035,-6.483,t,1.035,.028,.025,rail);
    bar(detail,-6.483,t,1.035,-6.302,t,.858,.03,.025,rail);
    for(let i=0;i<=n;i++){
      const a=min+(-6.75-min)*i/n,b=min+(-6.75-min)*(i+1)/n;
      bar(g,a,t,.048,a,t,1.042,.05,.058,rail);
      if(i<n)bar(detail,a,t,.21,b,t,.839,.024,.023,rail);
    }
    collision.insert([rect(min,-6.548,t-.026,t+.026)]);
  }
  for(const [u,tEnd] of [[-16.73,14.74],[-10.25,13.25]]){
    for(const h of [.86,1.03])bar(g,u,11.65,h,u,tEnd,h,.037,.042,rail);
    bar(g,u,11.65,.2,u,tEnd,.86,.021,.023,rail);
    collision.insert([rect(u-.028,u+.028,11.65,tEnd)]);
  }
  box(g,-6.235,-6.05,13.228,14.76,.001,.055,deckWood);
  // Корзина в торце бордюра.
  const u=-7.53,t=12.864;
  box(g,u-.20,u+.20,t-.18,t+.18,-.702,.186,tar);
  box(g,u-.18,u+.18,t-.166,t+.166,.184,.566,ironBlue);
  column(detail,u,t,.428,.57,.238,.259,dark,9);
  column(detail,u,t,.567,.61,.249,.19,shadow,9);
  collision.insert([rect(u-.186,u+.186,t-.17,t+.17)]);
}

function westEntrance({g,detail,collision},f){
  // Крыльцо со стороны посёлка, габарит и красный скат по виду сверху.
  const l=-1.08,r=2.32;
  block(g,f,l,r,-.823,.124,.002,2.103,concrete);
  for(let i=0;i<4;i++)block(g,f,l,r,-.822,.102-.165*i,2.10+i*.35,2.45+i*.35,ivory);
  for(const s of [l+.063,r-.063]){
    block(g,f,s-.054,s+.054,.08,2.54,1.74,1.856,plum);
    beam(g,f.point(s,1.025,1.82),f.point(s,.42,3.445),.053,.05,claret);
    beam(g,f.point(s,-.539,3.384),f.point(s,.443,3.384),.057,.053,claret);
    collision.insert([rect(-21,-17.54,-s-.041,-s+.041)]);
  }
  const p=(s,d)=>f.point(s,2.901-d*.209,d);
  g.quad(p(-1.361,0),p(2.614,0),p(2.614,2.31),p(-1.361,2.31),red);
  beam(g,p(-1.39,2.31),p(2.641,2.31),.089,.12,plum);
  for(let s=-1.34;s<2.65;s+=.249)beam(detail,p(s,0),p(s,2.31),.026,.026,claret);
  // Бетонная отмостка между западной стеной и газоном.
  box(g,-18.65,-17.54,-13.95,11.893,-.693,-.50,pale);
  box(g,-18.66,-7,-14.13,-13.19,-.699,-.49,concrete);
  for(let t=-13.39;t<11.82;t+=1.11)box(detail,-18.65,-17.51,t,t+.014,-.51,-.491,tar);
}

function bulletin({g,detail,atlas,collision}){
  const f=east(-6.82), navy=paint('#42515a');
  const v=16.25;
  for(const t of [v-.345,v+.345]){
    block(g,f,t-.024,t+.024,-.028,2.302,-.038,.017,ironBlue);
    block(detail,f,t-.036,t+.036,-.012,.046,-.054,.026,tar);
  }
  block(g,f,v-.597,v+.597,1.975,2.347,-.065,.038,navy);
  faceTile(atlas,f,v-.589,v+.589,1.985,2.34,.043,label,white,false,2);
  block(g,f,v-.389,v+.389,1.47,1.984,-.018,.034,navy);
  block(detail,f,v-.147,v+.147,1.507,1.909,.031,.042,iron);
  faceTile(atlas,f,v-.14,v+.14,1.519,1.90,.048,timetable,white,false,1);
  for(const y of [1.48,1.973,2.348]){
    const d=y===1.48?.39:.609;
    block(detail,f,v-d,v+d,y-.008,y+.009,-.068,.057,iron);
  }
  collision.insert([rect(-6.87,-6.78,v-.37,v+.37)]);
}

function cabinet({g,detail,collision},u,t,width,h,j){
  const f=east(u),l=t-width/2,r=t+width/2, tint=paint(j?'#8998a1':'#95a3aa');
  for(const q of [l+.079,r-.097])for(const d of [-.616,-.166])
    block(g,f,q-.05,q+.05,-.725,-.09,d-.055,d+.063,iron);
  block(g,f,l,r,-.139,h-.08,-.736,0,ironBlue);
  block(g,f,l-.031,r+.033,h-.098,h,-.781,.032,tint);
  block(detail,f,l-.012,r+.014,h-.066,h-.046,-.785,.043,glint);
  const halves=width>1.2 ? 2 : 1;
  for(let i=0;i<halves;i++){
    const a=l+i*width/halves,b=l+(i+1)*width/halves;
    block(g,f,a+.011,b-.013,-.112,h-.106,-.028,.017,tint);
    const hinge=i===0?a+.016:b-.016;
    for(const y of [.126,h-.351])
      block(detail,f,hinge-.026,hinge+.026,y,y+.086,.009,.039,ironBlue);
    const lock=i===0?b-.06:a+.06;
    block(detail,f,lock-.014,lock+.014,h*.39,h*.39+.062,.022,.064,ironBlue);
    if(halves===1)for(const y of [.102,h-.373])for(let k=0;k<3;k++)
      block(detail,f,a+.103,b-.108,y+.026*k,y+.026*k+.011,.015,.027,ironBlue);
  }
  collision.insert([rect(u-.735,u,t-width/2,t+width/2)]);
}

function servicePoles(ctx){
  const {detail,g,collision}=ctx;
  const poles=[[-10.43,-16.05,7.59],[-13.64,15.39,6.183],[-10.84,34.33,6.63]];
  for(const [u,t,h] of poles){
    column(g,u,t,-.761,h,.17,.102,concrete);
    for(const y of [h-.429,h-.24])bar(detail,u,t,y,u-.245,t+.32,y,.043,.037,iron);
    bar(g,u-.634,t,h-.21,u+.692,t,h-.21,.062,.058,iron);
    for(const d of [-.573,.622]){
      column(detail,u+d,t,h-.214,h-.076,.028,.028,iron);
      column(detail,u+d,t,h-.14,h-.058,.051,.053,dark);
    }
    if(t<0){
      bar(g,u,t,h-.931,u+1.51,t,h-.471,.069,.06,ironBlue);
      bar(g,u,t,h-1.37,u+.83,t,h-.661,.034,.035,iron);
      box(g,u+1.48,u+2.16,t-.154,t+.151,h-.533,h-.355,ironBlue);
      box(detail,u+1.529,u+2.074,t-.13,t+.127,h-.569,h-.531,white);
    }
    collision.insert([circle(u,t,.127,6)]);
  }
  for(const d of [-.573,.622]){
    const [u,t,h]=poles[1],[u1,t1,h1]=poles[2];
    const pts=Array.from({length:13},(_,i)=>{
      const f=i/12;
      return pt(u+d+(u1-u)*f,t+(t1-t)*f,h+(h1-h)*f-.097-1.71*f*(1-f));
    });
    pipe(detail,pts,.009,dark,4);
  }
  // Вводы от местных опор к траверсам на торцах. В пролёте между опорами
  // находится конёк, поэтому над кровлей сквозной провод не проводим.
  for(const [i,a,b,c] of [[0,-9.3,-13.2,3.27],[1,-16.44,11.65,3.17]]){
    const [u,t,h]=poles[i],shift=i ? .27 : -.27;
    bar(detail,a,b,c,a,b+shift,c,.068,.069,iron);
    for(const d of [-.573,.622]){
      const end=pt(a,b+shift,c),mid=pt((a+u+d)/2,(b+t)/2,(c+h)/2-.31);
      pipe(detail,[pt(u+d,t,h-.098),mid,end],.012,dark,5);
    }
  }
  // Три релейных шкафа между указателем и опорой у входа.
  cabinet(ctx,-8.16,17.46,1.55,1.317,0);
  cabinet(ctx,-8.2,18.806,1.079,1.184,1);
  cabinet(ctx,-10.11,18.56,1.78,1.326,0);
  bulletin(ctx);
}

// Башня. Проекция фото Д. Махнёва с западного подъезда, масштаб по диаметру
// основания 684882451. Выше каменной части идёт светлая глухая обшивка.
// Окраска крыши по более поздней съёмке сверху, на фото 2018 года она серая.
function waterTower(ctx){
  const {atlas,detail,g}=ctx, u=towerU, t=towerT;
  const stone=paint('#83796a'), mortar=paint('#aa9f8a'), bandShade=paint('#73695c');
  const skirting=paint('#ded9ca'), trim=paint('#c3bdac'), roof=paint('#b46251');
  const seam=paint('#ce8266'), shaded=paint('#6b463d');
  const P=(i,r,h)=>pt(u+r*Math.cos((i-.5)*Math.PI/4),t+r*Math.sin((i-.5)*Math.PI/4),h);
  const side=(i,r)=>{
    const a=P(i,r,0),b=P(i+1,r,0);
    return wallFrame([a[0],a[2]],[b[0],b[2]],deck);
  };
  const skirt=(a,b,ra,rb,shade)=>{
    for(let i=0;i<8;i++)g.quad(P(i,ra,a),P(i+1,ra,a),P(i+1,rb,b),P(i,rb,b),shade);
  };
  const band=(lo,hi,ra,rb,shade)=>shell(g,...xy(u,t),deck+lo,deck+hi,ra,rb,shade,40);
  // Белёный цоколь, тёмная кладка со следами выветривания и зубчатый карниз.
  band(-.864,-.354,3.425,3.425,stone);
  band(-.39,.42,3.435,3.435,skirting);
  band(.42,.485,3.435,3.348,white);
  const tint=['#fefaf8','#e0d8cc','#f7efe3','#ddd6ce','#fffdf1','#e5ddd1','#fffdf3','#fcfcf3'].map(paint);
  for(let j=0;j<3;j++)for(let i=0;i<10;i++){
    const a=.389+2.724*j,b=a+2.724;
    for(let k=0;k<4;k++){
      const l=(i*4+k)/5+.5,r=l+.2;
      const corners=[P(l,3.34,a),P(r,3.34,a),P(r,3.34,b),P(l,3.34,b)];
      const [x,y,w,h]=bricks;
      atlasPanel(atlas,corners,[x+w*k/4,y,w/4,h],tint[(i+2*j)%8]);
    }
  }
  for(const [y,r,h,fill] of [[8.06,3.405,.135,stone],[8.24,3.468,.114,mortar],
    [8.43,3.546,.135,bandShade],[8.91,3.611,.153,stone],[9.103,3.668,.105,bandShade]]){
    band(y,y+h,r,r,fill);
    band(y+h,y+h+.068,r,3.333,fill);
    band(y-.102,y,3.332,r,fill);
  }
  band(8.54,8.96,3.47,3.514,stone);
  for(let i=0;i<48;i++){
    const f=side(i/6,3.83),s=f.length/2;
    block(detail,f,s-.12,s+.12,8.539,8.956,-.169,.084,i%3===0?bandShade:mortar);
  }
  band(9.18,9.337,3.654,3.725,stone);
  skirt(9.32,9.48,3.944,3.94,trim);
  // Четыре белые арки со ступенчатой пятой. На снимке с дороги видны
  // две заложенные ниши. На закрытой от камеры стороне оставлена дверь.
  for(const i of [1.2,3.2,5.2,7.2]){
    const f=side(i,3.34/Math.cos(Math.PI/8)),s=f.length/2, h=2.646;
    const point=(angle,r,d)=>f.point(s+r*Math.cos(angle),h+r*Math.sin(angle),d);
    for(let j=0;j<18;j++){
      const a=j*Math.PI/18,b=a+Math.PI/18;
      g.quad(point(a,.555,.092),point(b,.555,.092),point(b,.94,.092),point(a,.94,.092),white);
      g.quad(point(a,.94,-.217),point(b,.94,-.217),point(b,.94,.092),point(a,.94,.092),skirting);
      g.quad(point(a,.555,.006),point(b,.555,.006),point(b,.555,.092),point(a,.555,.092),trim);
      g.face(f.point(s,h,.017),point(a,.555,.017),point(b,.555,.017),stone);
    }
    for(const q of [s-1.018,s+.555]){
      block(g,f,q,q+.463,-.477,h,-.173,.094,white);
      block(detail,f,q-.027,q+.49,h-.111,h+.018,-.167,.145,skirting);
    }
    if(i===1.2){
      doors(ctx,f,s,-.317,1.017,2.792,iron,bandShade);
      block(g,f,s-.748,s+.748,-.706,-.329,-.081,.521,stone);
    }else{
      block(g,f,s-.555,s+.555,-.468,.686,-.048,.093,white);
      block(g,f,s-.555,s+.555,.686,h,-.114,.018,stone);
      for(let j=0;j<13;j++){
        const y=.723+j*.143;
        plane(detail,f,s-.552,s+.552,y,y+.011,.021,bandShade);
      }
      block(detail,f,s-.586,s+.586,.623,.704,-.034,.143,skirting);
    }
  }
  // Верх немного шире цоколя. Между угловыми стойками видны горизонтальные
  // доски и три пояса, под карнизом — вставки с вертикальной раскладкой.
  for(let i=0;i<8;i++){
    const f=side(i,3.928),w=f.length;
    block(g,f,-.024,w+.024,9.434,14.934,-.11,.016,trim);
    for(let j=0;j<33;j++){
      const lo=9.462+j*.164, tone=j%7===3?trim:j%4===2?ivory:skirting;
      plane(detail,f,.054,w-.056,lo,lo+.154,.023,tone);
    }
    for(const y of [9.485,10.976,12.263,13.861,14.698])
      block(g,f,0,w,y,y+.097,-.019,.083,ivory);
    for(let k=1;k<9;k++){
      const a=k*w/9;
      block(detail,f,a-.018,a+.018,13.952,14.724,.021,.074,putty);
    }
    block(g,f,-.087,.088,9.367,14.944,-.105,.129,ivory);
  }
  // Ломаный шатёр с широким свесом, малой надстройкой и фальцами.
  skirt(14.81,15.083,3.921,5.442,shaded);
  skirt(15.075,15.237,5.445,5.445,plum);
  const folds=[[5.469,3.048,15.226,16.052],[3.048,.993,16.052,18.012],[1.473,.116,18.839,20.082]];
  for(const [r1,r2,h1,h2] of folds){
    skirt(h1,h2,r1,r2,roof);
    for(let i=0;i<8;i++){
      beam(g,P(i,r1,h1),P(i,r2,h2),.092,.058,seam);
      const a=P(i,r1,h1),b=P(i+1,r1,h1),p=P(i,r2,h2),q=P(i+1,r2,h2);
      for(let k=1;k<7;k++)
        beam(detail,a.map((v,j)=>v+(b[j]-v)*k/7),p.map((v,j)=>v+(q[j]-v)*k/7),.026,.037,claret);
    }
  }
  skirt(17.989,18.691,1.013,1.013,ivory);
  skirt(18.668,18.751,1.014,1.453,shaded);
  skirt(18.74,18.846,1.465,1.465,plum);
  column(g,u,t,20.008,20.166,.167,.127,plum);
  column(g,u,t,20.145,21.326,.054,.033,iron,8);
}
// Малые сооружения привязаны к контурам OSM. На северном торце у видимого
// в перспективе козырька — гофрированная обшивка и стенд для объявлений.
function noticeShelter({g,detail,atlas,collision}){
  const u=-6.875,f=east(u),a=-15.988,b=-13.229;
  box(g,-9.326,-6.912,a,b,-.671,.041,concrete);
  block(g,f,a,b,.026,1.237,-2.359,0,ironBlue);
  for(let t=a+.056;t<b;t+=.144)block(detail,f,t,t+.036,.043,1.229,0,.031,zinc);
  for(const t of [a+.039,b-.06]){
    block(g,f,t-.047,t+.047,.033,2.441,-.11,.018,iron);
    block(g,f,t-.047,t+.047,.033,3.104,-2.24,-2.11,iron);
  }
  block(g,f,a+.032,b-.033,1.157,2.174,-.078,0,iron);
  for(let t=a+.153;t<b-.441;t+=.536)faceTile(atlas,f,t,t+.483,1.256,2.09,.012,timetable);
  const Q=(u,t,h=0)=>pt(u,t,2.259+.318*(-6.425-u)+h);
  g.quad(Q(-6.425,a-.339),Q(-9.49,a-.339),Q(-9.49,b),Q(-6.425,b),zinc);
  beam(g,Q(-6.425,a-.339),Q(-6.425,b),.109,.118,ironBlue);
  for(let t=a-.296;t<b;t+=.214)beam(detail,Q(-6.425,t,.013),Q(-9.49,t,.013),.021,.026,ironBlue);
  for(const u of [-6.985,-9.066])beam(g,Q(u,a,-.037),Q(u,b,-.037),.092,.087,iron);
  for(const t of [a+.039,b-.06])beam(g,Q(-6.982,t,-.068),Q(-9.082,t,-.068),.079,.082,iron);
  collision.insert([rect(-9.295,-6.886,a,b)]);
  box(g,-7.86,-7.769,-57.07,-56.974,-.715,.83,ivory);
  box(g,-8.03,-7.568,-57.083,-57.034,.69,.965,paint('#365274'));
  for(const y of [.764,.826])box(detail,-7.97,-7.624,-57.051,-57.028,y,y+.02,ivory);
}

function outbuildings(ctx){
  const {g,detail,glass}=ctx;
  // Насосная и два служебных домика.
  for(const [i,outline] of [pumpHouse,...huts].entries()){
    const [a,b,c,d]=outline;
    const front=wallFrame(c,d,deck),back=wallFrame(a,b,deck), side=wallFrame(b,c,deck);
    const w=front.length,l=side.length;
    const h=[2.078,2.274,1.942][i],rise=[.632,1.372,.538][i];
    const wall=[pale,ivory,paint('#85867e')][i];
    block(g,front,0,w,-.84,-.241,-l,0,concrete);
    block(g,front,0,w,-.243,h,-l,0,wall);
    block(g,front,-.047,w+.047,-.284,-.215,-l-.054,.05,sill);
    for(const f of [front,back]){
      g.face(f.point(0,h),f.point(w,h),f.point(w/2,h+rise),wall);
      for(const q of [.02,w-.02])block(detail,f,q-.047,q+.047,-.232,h,-.081,.042,putty);
      block(g,f,-.135,w+.135,h-.09,h+.018,-.044,.08,ironBlue);
      block(detail,f,w/2-.287,w/2+.287,h+.084,h+rise*.595,-.009,.024,iron);
      for(let y=h+.106;y<h+rise*.591;y+=.08)
        block(detail,f,w/2-.275,w/2+.275,y,y+.042,.03,.051,glint);
    }
    for(const q of [-.286,w+.286]){
      const finish=[zinc,glint,tar][i];
      const p=(s,t,dy=0)=>front.point(s,h+rise-Math.abs(s-w/2)*rise/(w/2)+dy,t);
      g.quad(p(q,.3),p(w/2,.3),p(w/2,-l-.314),p(q,-l-.314),finish);
      for(let t=.275;t>-l-.31;t-=.292)
        beam(detail,p(q,t,.015),p(w/2,t,.015),.025,.026,ironBlue);
      for(const t of [.314,-l-.315])beam(g,p(q,t,-.05),p(w/2,t,-.05),.092,.099,ironBlue);
      beam(g,p(q,.3,-.041),p(q,-l-.317,-.041),.084,.101,iron);
    }
    const door=i===0?back:front, gate=w*(i===2 ? .50 : .27);
    doors(ctx,door,gate,-.42,1.045,2.01,ironBlue,iron);
    block(g,door,gate-.693,gate+.691,-.693,-.433,0,.427,concrete);
    block(g,door,gate-.716,gate+.713,1.72,1.813,0,.695,zinc);
    const opening=(f,s)=>{
      block(g,f,s-.621,s+.621,.467,1.831,-.044,.055,putty);
      block(g,f,s-.559,s+.559,.502,1.771,.053,.078,ivory);
      newtownPane(glass,f,s-.499,s+.499,.586,1.714,.085,i+18,'hall');
      block(g,f,s-.023,s+.023,.571,1.733,.094,.132,ivory);
      block(detail,f,s-.502,s+.502,1.395,1.439,.093,.122,ivory);
      block(detail,f,s-.639,s+.639,.458,.518,.031,.154,concrete);
    };
    if(i!==2)opening(door,.691*w);
    if(i===1)for(const t of [1.19,3.34,5.247,7.343])opening(side,t);
    if(i===2){
      block(g,side,.83,l-.83,1.138,1.616,-.013,.042,iron);
      for(let h=1.16;h<1.62;h+=.084)block(detail,side,.84,l-.84,h,h+.043,.043,.081,zinc);
    }
  }
  noticeShelter(ctx);
}

export function build(ground,scene,{Triangles,texture,collision,bridges}){
  const ctx={g:new Triangles(),detail:new Triangles(),atlas:new Triangles(),grain:new Triangles(),glass:new Triangles(),collision,bridges};
  for(const wall of [office,baseTower,pumpHouse,...huts])collision.insert([wall]);
  forecourt(ctx.grain,ground);
  verge(ctx.detail,ground);
  platform(ctx);
  mainBuilding(ctx);
  servicePoles(ctx);
  waterTower(ctx);
  outbuildings(ctx);
  const attach=(batch,material,shadows=true)=>{
    const mesh=batch.mesh(material);
    mesh.castShadow=shadows;
    scene.add(mesh);
    return mesh;
  };
  attach(ctx.g,worksMaterial);
  attach(ctx.grain,roadMaterial(texture),false);
  attach(ctx.atlas,atlasMaterial(texture));
  attach(ctx.glass,newtownMaterial(),false);
  const near=attach(ctx.detail,worksMaterial);
  return (x,z)=>{near.visible=(x-X)**2+(z-Z-19)**2<390**2};
}
