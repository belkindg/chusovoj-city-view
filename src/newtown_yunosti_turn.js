// Южный изгиб Юности. Контуры дворовых проездов по Esri World Imagery,
// исходные здания по OpenStreetMap. Расположение оборудования проверено по
// снимкам Google за 2013, 2018–2019 гг. и Яндекс за август 2025 г.
// Колеи, посадки, стоящие машины и отдельные мелкие детали приблизительные.
import * as THREE from 'three';
import plan from './newtown_yunosti_turn.json';
import { yardGround, parkedCar } from './newtown_northyards_ground.js';
import { barrier, axes } from './newtown_northyards_tools.js';
import { roadFinishes, yardFinish } from './newtown_streets_surface.js';
import { block, plane, wallFrame } from './architecture.js';
import { beam, disc, shell } from './plant.js';
import { paint, metal, zinc } from './newtown_forms.js';
import { yunostiHeat } from './newtown_yunosti_turn_heat.js';

export const yunostiTurnTrees=plan.trees;
const removed=new Set(plan.clear.map(p=>p.join(',')));
export function keepYunostiTurnTree(x,z){
  return x<510||z<2270||x>922||z>2690||!removed.has(x+','+z);
}

const red=paint('#a14136'), white=paint('#dddcd1'), light=paint('#c2c4c1');
const coal=paint('#3e4342'), slab=paint('#8d897f');
const xz=p=>[p[0],p[2]];
const shift=(p,y)=>[p[0],p[1]+y,p[2]];

// Мачта видна на обоих фасадах 17Б. Положение по пересечению лучей
// с ул. Юности и с Чайковского, высота по отношению к карнизу магазина.
function mast(c) {
  const {at,b}=c,x=576.6,z=2397.7,y=at(x,z),h=29.3;
  const P=(r,a,t)=>[x+r*Math.cos(a),y+t,z+r*Math.sin(a)];
  shell(b,x,z,y-.57,y+.58,1.23,1.18,slab,12);
  disc(b,x,z,y+.58,1.18,slab,12);
  for(let k=0;k<3;k++){
    const r=.68-.156*k,u=.58+k*9.32,color=k===1?white:red;
    shell(b,x,z,y+u,y+u+9.32,r,r-.156,color,12);
    shell(b,x,z,y+u,y+u+.177,r+.087,r+.087,metal,12);
    beam(b,P(r+.23,4.14,u),P(r-.156+.23,4.14,u+9.32),.039,.039,zinc);
    for(let s=0;s<9;s++){
      beam(b,P(.1,4.14,u+s),P(r+.23-.156*s/9.32,4.14,u+s),.042,.045,zinc);
    }
  }
  barrier(c,[x-.48,z],[x+.48,z],1.28);
  for(const side of [-1,1]){
    const end=y+28.72;
    beam(b,[x+.92,y+.73,z+side*.21],[x+.92,end,z+side*.21],.041,.043,metal);
    for(let dy=1;dy<28;dy+=1.89)beam(b,[x+.05,y+dy,z+.15*side],[x+.94,y+dy,z+.15*side],.032,.046,metal);
  }
  for(let k=0;k<79;k++){
    const p=[x+.92,y+.87+k*.35,z];
    beam(b,[p[0],p[1],z-.22],[p[0],p[1],z+.22],.038,.035,zinc);
  }
  for(const dy of [2.97,12.1,21.6,27.79]) {
    for(let i=0;i<8;i++){
      const a=Math.PI*i/4,d=a+Math.PI/4;
      beam(b,P(1.42,a,dy),P(1.42,d,dy),.056,.048,zinc);
      if(!(i%2))beam(b,P(.1,a,dy),P(1.42,a,dy),.067,.067,metal);
    }
  }
  for(let i=0;i<3;i++){
    const a=i*(2*Math.PI/3);
    for(const dy of [26.78,27.82]){
      beam(b,P(.18,a,dy-.43),P(1.61,a,dy),.13,.129,red);
      beam(b,P(1.7,a-.32,dy),P(1.7,a+.32,dy),.12,.122,red);
    }
    for(const turn of [-.28,0,.28]){
      const pos=a+turn;
      beam(b,P(1.67,pos,h-2.86),P(1.67,pos,h-.41),.083,.085,red);
      beam(b,P(1.84,pos,h-2.75),P(1.84,pos,h-.84),.209,.288,turn===0?white:light);
      for(const dh of [-2.51,-1.05])beam(b,P(1.58,pos,h+dh),P(1.86,pos,h+dh),.078,.058,metal);
    }
    beam(b,P(1.7,a,h-.51),P(1.7,a,h+.88),.046,.046,metal);
  }
  shell(b,x,z,y+28.38,y+29.24,.28,.205,red,12);
  disc(b,x,z,y+29.24,.205,metal,12);
  beam(b,P(0,0,29),P(0,0,30.98),.048,.048,zinc);
  // Наружная лестница и шкаф подготовки питания.
  const f=wallFrame([577.2,2399.74],[578.94,2399.3],y);
  block(b,f,0,f.length,-.41,.33,0,.71,slab);
  block(b,f,.07,f.length-.07,.33,1.92,.014,.69,light);
  for(const t of [.47,.57,.67,.77])plane(b,f,.19,.68,t,t+.039,.701,metal);
  block(b,f,.83,.87,.36,1.9,.69,.71,zinc);
  block(b,f,-.017,f.length+.017,1.92,1.984,-.04,.79,steelBlue);
}
const steelBlue=paint('#737e86');

// Профлист ограды погрузочного двора. Уклон берётся отдельно для каждого звена.
function serviceFence(c,points,h) {
  const {b,at}=c;
  for(let i=1;i<points.length;i++){
    const a=points[i-1],d=points[i],f=wallFrame(a,d,0);
    const L=f.length,n=Math.ceil(L/2.86),step=L/n;
    for(let k=0;k<n;k++){
      const w=k*step,u=w+step,p=f.point(w,0),q=f.point(u,0);
      const lo=at(...xz(p)),hi=at(...xz(q));
      const A=(v,e=0)=>f.point(w,lo+v,e),B=(v,e=0)=>f.point(u,hi+v,e);
      b.quad(A(.029),B(.029),B(h),A(h),k%4?zinc:light);
      beam(b,A(-.15),A(h+.08),.087,.098,metal);
      beam(b,A(h),B(h),.08,.066,steelBlue);
      if(k===n-1)beam(b,B(-.16),B(h+.08),.081,.082,metal);
      for(let y=.14;y<h;y+=.183)beam(b,A(y),B(y),.044,.025,steelBlue);
    }
    barrier(c,a,d,.13);
  }
}

function loading(c) {
  const {b,at}=c;
  // Эта сторона видна в створе въезда с Юности.
  const floor=at(569.4,2400.1),f=wallFrame([563.6,2376.8],[569.4,2400.1],floor);
  block(b,f,2.23,11.75,3.21,3.29,.08,2.18,zinc);
  block(b,f,2.13,11.85,3.064,3.24,2.11,2.23,steelBlue);
  for(const u of [2.42,5.32,8.31,11.57]){
    const P=f.point(u,3.134,2.04);
    beam(b,[P[0],at(...xz(P))-.12,P[2]],P,.097,.096,metal);
    beam(b,f.point(u,3.003,.11),f.point(u,3.127,2.17),.133,.13,metal);
    beam(b,f.point(u,2.51,2.05),f.point(u,3.11,1.22),.068,.066,zinc);
  }
  for(const u of [6.24,7.81]){
    block(b,f,u-.61,u+.61,3.73,4.58,.17,.79,white);
    for(const side of [-1,1])block(b,f,u+side*.46-.05,u+side*.46+.05,3.66,3.749,.008,.8,metal);
    for(let y=3.81;y<4.54;y+=.091)plane(b,f,u-.51,u+.26,y,y+.041,.816,steelBlue);
  }
  block(b,f,7.31,7.46,4.54,10.45,.083,.22,metal);
  block(b,f,7.22,7.55,10.4,10.51,.028,.28,zinc);
  block(b,f,0,.126,.22,9.08,.088,.17,red);
  for(let x=12.3;x<20.9;x+=2.03)block(b,f,x,x+.039,.26,7.12,.046,.056,zinc);
  serviceFence(c,[[575.6,2406.76],[586.5,2404],[583.72,2391.78],[579.5,2392.73]],2.24);
  serviceFence(c,[[546.51,2414.7],[561.2,2411.1],[571.26,2408.61],[575.62,2407.14]],1.88);
  // Железобетонные упоры на краях въезда и колесоотбойники.
  for(const [start,stop] of [
    [[544.8,2358.33],[548.25,2357.32]],[[549.2,2357.16],[552.32,2356.32]],
    [[559.3,2362.24],[562.2,2361.32]],[[572.54,2388.91],[573.29,2391.69]]]){
    beam(b,[start[0],at(...start)+.194,start[1]],[stop[0],at(...stop)+.193,stop[1]],.41,.328,slab);
    barrier(c,start,stop,.42);
  }
}

// Два небольших щита на узких стойках перед низкой магистралью.
// Содержание передано по общему виду, без телефонов из исторических объявлений.
function boards(c,group){
  for(const [i,x,z,angle,w,h] of [[0,763.3,2504.2,-49,4.98,2.58],[1,797.3,2536.2,-46,5.37,2.85]]){
    const pos=axes(x,z,angle),f=wallFrame(pos(-w/2,0),pos(w/2,0),c.at(x,z));
    // Лицевая сторона обращена навстречу движению от Мира.
    for(const u of [.21*w,.79*w]){
      const p=f.point(u,0,0);
      beam(c.b,[p[0],c.at(...xz(p))-.109,p[2]],f.point(u,1.98+h),.098,.111,paint('#725549'));
    }
    for(const y of [1.83,2.1,1.83+h])block(c.b,f,-.05,w+.05,y-.036,y+.034,-.08,.104,coal);
    block(c.b,f,-.054,w+.054,1.771,1.889+h,.014,.117,metal);
    plane(c.b,f,0,w,1.83,1.83+h,-.081,white);
    const canvas=document.createElement('canvas');
    canvas.width=512;canvas.height=256;
    const ctx=canvas.getContext('2d');
    const rect=(x,y,w,h,fill)=>{ctx.fillStyle=fill;ctx.fillRect(x,y,w,h);};
    const label=(x,y,line,size,col,width,italic=false)=>{
      ctx.font=(italic?'italic ':'')+'bold '+size+'px Arial';
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=col;ctx.fillText(line,x,y,width);
    };
    if(i===0){
      rect(0,0,512,256,'#253a33');
      rect(0,0,512,41,'#658759');
      label(256,80,'ОКНА   ДВЕРИ',49,'#eeede2',417);
      label(256,163,'ВОРОТА',122,'#faf5e9',477);
      rect(0,226,512,30,'#988775');
    }else{
      rect(0,0,512,256,'#9db8c1');
      rect(0,153,512,103,'#dbbe8b');
      rect(0,0,279,132,'#334269');
      label(139,35,'Выбери свой',40,'#fff6eb',261,true);
      label(139,95,'велосипед',54,'#f0c368',268,true);
      rect(0,138,279,118,'#e8e8d8');
      for(const x0 of [345,457]){
        ctx.strokeStyle='#2d3444';ctx.lineWidth=8;ctx.beginPath();ctx.arc(x0,165,43,0,2*Math.PI);ctx.stroke();
      }
      ctx.beginPath();ctx.moveTo(345,165);ctx.lineTo(374,102);ctx.lineTo(431,99);ctx.lineTo(394,165);ctx.closePath();
      ctx.moveTo(394,165);ctx.lineTo(372,78);ctx.lineTo(352,78);
      ctx.moveTo(457,165);ctx.lineTo(424,72);ctx.lineTo(446,68);ctx.strokeStyle='#36455a';ctx.lineWidth=7;ctx.stroke();
    }
    const map=new THREE.CanvasTexture(canvas);
    map.colorSpace=THREE.SRGBColorSpace;
    const face=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map}));
    face.position.set(...f.point(.5*w,1.83+h*.5,.138));
    face.rotation.y=Math.atan2(f.nx,f.nz);face.receiveShadow=true;
    group.add(face);
  }
}

export function yunostiTurn(ground,scene,{Triangles,collision,texture,civicGround=ground}) {
  const group=new THREE.Group();
  group.name='Юности — от Чайковского до поворота на Лысьвенскую';
  const finish=roadFinishes(texture);
  const c={at:ground.heightAt,civicAt:civicGround.heightAt,collision,
    b:new Triangles(),sand:new Triangles(),paving:new Triangles()};
  c.detail=fn=>fn(c.b);
  yardGround(()=>c,plan);
  mast(c); loading(c); boards(c,group); yunostiHeat(c);
  for(const car of [[542.6,2374,76,6],[546.4,2373,77,3],[552.9,2371.9,78,7],
    [573.5,2385.4,74,10],[560.34,2370.64,75,11],[799.68,2486.99,157,1]]){
    parkedCar(c,...car);
  }
  const metalwork=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  for(const [batch,kind,material,name] of [
    [c.sand,'sand',finish.loose,'Грунтовые проезды, тропы и колеи'],
    [c.paving,'asphalt',finish.street,'Площадки и въезды'],
    [c.b,null,metalwork,'Оборудование и машины']]){
    if(kind)yardFinish(batch,kind);
    const mesh=batch.mesh(material);
    mesh.name=name;mesh.castShadow=!kind;group.add(mesh);
  }
  scene.add(group);
}
