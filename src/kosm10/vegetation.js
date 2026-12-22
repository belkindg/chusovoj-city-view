import {T,random,pick,shade,canvas,material,wood,pi,ground,generator} from './kit.js';
import {openSoil} from './site.js';

// Ветви и кроны раздельны. Одинаковые материалы листьев используются во всём квартале.
const leaves=new T.MeshLambertMaterial({map:canvas(384,384,(c,w,h)=>{
  const r=generator(51);
  function sprig(x,y,a,l,d){
    const X=x+l*Math.cos(a),Y=y+l*Math.sin(a);
    c.strokeStyle=d>1?'#514835':'#756e44';c.lineWidth=.9+d*.52;
    c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();
    if(d>0){
      for(let i=-1;i<=1;i++)sprig(X,Y,a+i*(.435+r()*.55),l*(.48+r()*.34),d-1);
    }
    if(d<2)for(let i=0;i<9;i++){
      const m=r()*.95,k=124+r()*127+(158-Y)*.105;
      c.fillStyle='rgb('+k+','+(k+7)+','+(k-23)+')';
      c.beginPath();c.ellipse(X*(1-m)+x*m+(r()-.5)*24,Y*(1-m)+y*m+(r()-.5)*24,2.6+r()*6,1.6+r()*3.6,a+(r()-.5)*2,0,2*pi);c.fill();
    }
  }
  for(let i=0;i<12;i++)sprig(183+(r()-.5)*33,197+(r()-.5)*42,i*2.4,29+r()*38,3);
  for(let i=0;i<980;i++){
    const d=74*Math.sqrt(r()),t=2*pi*r(),k=122+96*r();
    c.fillStyle='rgb('+k+','+(k+4)+','+(k-19)+')';
    c.beginPath();c.ellipse(191+d*Math.cos(t),200+d*Math.sin(t),4+r()*6,2+r()*5,t,0,2*pi);c.fill();
  }
}),alphaTest:.43,side:T.DoubleSide});
const tuft=new T.MeshLambertMaterial({map:canvas(128,112,(c,w,h)=>{
  const r=generator(77);
  for(let i=0;i<94;i++){
    const x=14+r()*100,y=6+Math.abs(x-64)*.95+r()*55,s=(x-64)*.21+r()*36-18;
    const k=Math.floor(201+r()*54);
    c.fillStyle='rgb('+k+','+k+','+(k-18)+')';
    c.beginPath();c.moveTo(x-.84,112);c.quadraticCurveTo(x,73,x+s,y);c.quadraticCurveTo(x+1.37,74,x+1.48,112);c.fill();
  }
  const g=c.createLinearGradient(0,42,0,112);g.addColorStop(0,'#252b1600');g.addColorStop(1,'#3e4f2633');
  c.globalCompositeOperation='source-atop';c.fillStyle=g;c.fillRect(0,0,w,h);
}),alphaTest:.301,side:T.DoubleSide,alphaToCoverage:true});
tuft.userData.grass=true;
tuft.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <defaultnormal_vertex>',[
   '#include <defaultnormal_vertex>',
   'transformedNormal = mat3(viewMatrix) * vec3(.035,1.,.075);'
  ].join('\n'));
  shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',[
   '#include <normal_fragment_begin>',
   'normal = normalize(mat3(viewMatrix) * vec3(.035,1.,.075));'
  ].join('\n'));
};
function crown(p,x,y,z,d,h,base,n){
  for(let i=0;i<n;i++){
    const a=i*2.39997,t=(i+.5)/n-.5,s=Math.sqrt(1-4*t*t);
    const k=.41+.47*random();
    p.solid('plane',x+Math.cos(a)*d*s*.373,y+h*t*.679,z+Math.sin(a)*d*s*.364,
      d*(.58+k*.42),h*(.55+k*.49),1,shade(base,.84+t*.44+random()*.29),leaves,a+.3,-.8*t+random()*.62,.41*Math.sin(a));
  }
}
import {inYard} from './plot.js';
function plant(model,x,z,h,type='tree'){
  if(model.local&&!inYard(x,z))return;
  const p=model.stand(x,z),birch=type==='birch',bush=type==='bush',far=type==='far';
  const bark=birch?'#d1cbb6':pick(['#504436','#68533e','#5d5244']);
  const color=pick(birch?['#97ad50','#a7b352','#92a33f']:['#799139','#849836','#869b48','#6e8e44','#798e38','#547633']);
  if(!far)model.shadeAt(x,z,.32,h*.59,h*.48,.51);
  if(far){
    p.solid('cone',0,h*.34,0,.021*h,h*.7,.021*h,bark);
    crown(p,0,h*.653,0,h*.38,h*.56,color,7);
    return;
  }
  if(bush){
    for(let i=0;i<5;i++){
      const a=i*2.399;
      p.bar([0,.04,0],[h*.32*Math.cos(a),h*.62,h*.32*Math.sin(a)],.017,bark);
    }
    crown(p,0,h*.508,0,h*.91,h*.786,color,10);
    return;
  }
  const drift=(random()-.5)*h*.111,lean=(random()-.5)*h*.081;
  const node=t=>[t*drift,h*t,t*lean];
  p.solid('cone',drift*.32,h*.32,lean*.32,h*.017,h*.76,h*.017,bark,wood,0,lean/h,-drift/h);
  for(let i=0;i<13;i++){
    const a=2.4*i,t=.24+i*.033,wide=(birch?.16:.211)*h*(1-.032*i)*(.61+random()*.53);
    const x1=drift*t+wide*Math.cos(a),z1=lean*t+wide*Math.sin(a),h1=(t+.227+random()*.087)*h;
    const elbow=[x1*.65,h1-h*.105,z1*.65];
    p.bar(node(t),elbow,(.008-.00032*i)*h,bark,wood);
    p.bar(elbow,[x1,h1,z1],h*.0036,'#544734',wood);
    crown(p,x1,h1,z1,h*(birch?.212:.252),h*(birch?.308:.247),shade(color,.73+i*.034),5);
    if(birch&&i<9)p.box(drift*t,h*t,lean*t,.09+random()*.124,.043,.24,'#675c50',wood,a,.05,.2);
  }
  crown(p,drift*.8,.867*h,lean*.8,h*.231,h*.25,color,7);
}

export function vegetation(m){
  m.tag('Зелень двора');
  for(const [x,z,h,k]of [
    [-224.5,1587.1,9.05,1],[-235.8,1584.27,7.21,1],[-239.65,1585.21,3.74],
    [-231.12,1578.1,5.88],[-238.22,1596.33,5.6,1],[-224.91,1592.05,5.98],
    [-216.67,1575.46,6.52,1],[-190.12,1576.5,7.3],[-194.16,1568.5,6.19],
    [-187.32,1567.18,4.98],[-189.31,1582.1,4.98],[-266.65,1554.48,6.23,1],
    [-269.03,1540.05,4.18],[-267.77,1535.28,4.18],[-270,1528.2,4.88],
    [-302.85,1614.19,11.56],[-291,1620.36,13.44,1],[-278.26,1613.33,11.5],[-272.03,1614.62,9.56,1],
    [-261,1619,11.55],[-250.03,1618.12,8.45],[-230,1629,11],[-227,1615,8],[-221.6,1608.88,9.51],
    [-152,1528,8.04],[-149.7,1535.59,7.6],[-150.2,1544.7,8.88,1],[-144.48,1554.46,8.92,1],
    [-312.81,1528.42,6],[-309.88,1532.06,6.41],[-316,1571.24,7.55],
    [-171.1,1599,6.84],[-177.39,1596.2,5.4],[-215.86,1462.7,6.59],[-246,1471.24,8.5],[-251.5,1471.6,9.15]
  ])plant(m,x,z,h,k?'birch':'tree');
  for(const [x,z,h] of [
    [-250.72,1517.1,2.72],[-247,1519.44,1.85],[-238.7,1511.45,2.65],[-244.9,1519.1,2.29],[-217.1,1527.18,2.43],
    [-210.74,1513.4,1.68],[-218.02,1501.78,1.57],[-216.7,1512.98,2.18],[-205.16,1507,1.7],[-266,1522.2,3.2],
    [-263,1550,1.88],[-278.3,1541.74,2.61],[-276.8,1543.12,2.11],[-270.3,1559.55,1.9],[-277.6,1574.92,1.57],
    [-233.28,1553,1.16],[-232.24,1555.26,1.1],[-230.95,1556.13,.83],[-234.55,1549.87,1.33],[-235.29,1548.49,1.07],
    [-235,1583,1.53],[-239.9,1584.91,1.91],[-232.3,1580.5,2.4],[-260.1,1563.77,1.66],[-198.12,1566.21,1.45],
    [-190.94,1565.41,1.44],[-187.7,1542.71,.701],[-184.85,1562.64,1.88],[-187.72,1561.94,1.93],[-190.89,1562,2.48],
    [-192.62,1567.2,3.49],[-195.42,1573,3.14],[-189.7,1578,1.8],[-185.16,1577.04,3.02],[-223.91,1608.97,2.85]
  ])plant(m,x,z,h,'bush');
  for(const [x,z,h] of [
    [-241.57,1578.96,1.831],[-240.49,1579.54,1.249],[-239.64,1579.9,1.193],
    [-234.1,1549.05,1.114],[-233.627,1550.167,1.201],[-232.91,1551.802,1.37],
    [-229.154,1555.861,1.082],[-237.562,1581.667,2.704],[-236.307,1582.621,2.272],
    [-205.18,1564.42,1.683],[-202.93,1563.82,2.871],[-205.984,1530.12,1.938],
    [-262.87,1549.005,1.818],[-262.82,1552.634,1.237],[-255.5,1516.4,2.87],
    [-239.91,1517.82,3.01],[-229.61,1530.49,2.187],[-224.16,1532.88,1.917]
  ])plant(m,x,z,h,'bush');
  for(const [x,z,h] of [[-237.65,1583.62,7.92],[-229.04,1583.4,9.67],[-231.94,1586.283,7.83],[-211.87,1573.43,6.88],[-192.789,1574.1,8.69]])plant(m,x,z,h,'birch');
  // Низкая трава оставляет открытыми пешеходные срезы, парковку и обе проезжие части.
  for(let i=0;i<38700;i++){
    const close=i>15900;
    const x=(close?-241.5:-231)+(close?43:142)*(random()-.5),z=(close?1565:1544)+(close?43:132)*(random()-.5);
    if((m.local&&!inYard(x,z))||!openSoil(x,z,.205))continue;
    if(z>=1543&&z<1550.01&&x>-249&&x<-235)continue;
    if(z>=1546.1&&z<1557.45&&x>-236.7&&x<-230.14&&Math.abs((z-1545.22)*.456-(x+235.133))<.914)continue;
    if(z>=1546.1&&z<1557.81&&x>-229.21&&x<-207.76&&z<1557.33-(x+227.5)*.348+1.13)continue;
    if(close&&((x+238.76)**2+(z-1560.21)**2<4.4||(x+245.51)**2+(z-1561.16)**2<1.84||x<-251&&z>1575))continue;
    const f=Math.min(1,.53+.20*Math.sin(x*1.54+z*.44)+.281*Math.sin(z*2.64-x*.16));
    const size=.047+random()*(.069+f*.149),c=pick(['#96ae59','#abc668','#b4bd72','#8ea153','#98b156','#97ab5c']);
    m.world.solid('plane',x,ground(x,z)+size*.417,z,size*2.081,size,1,c,tuft,random()*pi);
    if(i%97===1 && z>1539){
      for(let j=0;j<3;j++)m.world.solid('stone',x+random()*.197,ground(x,z)+size*.57,z+random()*.16,.018,.012,.019,j===1?'#f6edc1':'#ffcf42');
    }
  }
}