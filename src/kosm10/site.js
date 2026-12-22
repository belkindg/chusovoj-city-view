import {T,place,random,pick,shade,pi,clamp,mix,ground,canvas,material,concrete,steel,wood,generator,noise} from './kit.js';

import {roads,walks,tracks,pads,yardRoads,yardWalks} from './paths.js';
import {inYard} from './plot.js';

const preview={gx:-234,gz:1547,span:268};
const poly=(c,list)=>{c.beginPath();for(const [x,z] of list)c.lineTo(x,z)};
const r=generator(4471);
function mapPaint(c,w,h,plot) {
  const {gx,gz,span}=plot||preview,u=w/span,routes=plot?yardRoads:roads;
  if(plot)plot.clip(c,w);
  c.save();c.scale(u,u);c.translate(-gx+span/2,-gz+span/2);
  const paint=(p,color,s)=>{
    poly(c,p);if(s){c.lineWidth=s;c.strokeStyle=color;c.stroke()}else{c.closePath();c.fillStyle=color;c.fill()}
  };
  c.lineJoin=c.lineCap='round';
  c.fillStyle='#547737';c.fillRect(gx-span/2,gz-span/2,span,span);
  for(let i=0;i<34000;i++) {
    const x=gx+(r()-.5)*span,z=gz+(r()-.5)*span,d=.24+r()**4*6.75;
    c.fillStyle=i%3?'#c3b36220':'#243c1a2c';
    c.beginPath();c.ellipse(x,z,d*.68,d,i*.145,0,pi*2);c.fill();
  }
  plot?.fadeGrass(c);
  for (const ring of Object.values(place.blocks)){
    paint(ring,'#a29b8a',2.34);paint(ring,'#625b52');
  }
  for (const p of pads){paint(p,'#b0a38b',.73);paint(p,'#a89e8f')}
  for (const [path,size]of tracks){
    paint(path,'#91824e',size+.4);paint(path,'#ae997c',size+.22);paint(path,'#baa788',size*.68);
    for(let k=1;k<path.length;k++){
      const [x,z]=path[k-1],[X,Z]=path[k];
      for(let j=0;j<210;j++){
        const t=r();c.fillStyle=r()>.42?'#6f773344':'#bda58799';
        c.fillRect(mix(x,X,t)+(r()-.5)*size*1.48,mix(z,Z,t)+(r()-.5)*size*1.48,.08+r()*.21,.06+r()*.17);
      }
    }
  }
  for(const [p,size]of (plot?yardWalks:walks)) {
    paint(p,'#837e68',size+.27);paint(p,'#b7af9e',size);
  }
  for(const [p,size]of routes)paint(p,'#9b927f',size+1.18);
  for(const [p,size]of routes)paint(p,'#938d82',size+.54);
  for(const [p,size]of routes) {
    const main=size>6;
    paint(p,main?'#696865':'#969086',size);
    for(let i=1;i<p.length;i++){
      const [x,z]=p[i-1],[X,Z]=p[i],len=Math.hypot(x-X,z-Z),dx=(X-x)/len,dz=(Z-z)/len;
      const q=(s,v)=>[x+s*dx-v*dz,z+s*dz+v*dx];
      for(const v of (main?[-2.66,-.89,.89,2.66]:[-.8,.8]))paint([q(0,v),q(len,v)],'#3c383820',.41);
      if(main)for(let k=1;k<len;k+=5.65)paint([q(k,0),q(Math.min(len,k+2.11),0)],'#d2cfc08c',.103);
      for(let j=0;j<len*.66;j++){
        const a=r()*len,b=(r()-.5)*size;
        c.beginPath();c.fillStyle=r()>.56?'#42372f28':'#c0b9a220';
        c.ellipse(...q(a,b),.12+r()*.47,.18+r()*.66,r()*pi,0,pi*2);c.fill();
        if(r()>.68)paint([q(a,b-.75),q(a+.15,b-.24),q(a+.09,b),q(a+.35,b+.14),q(a+.36,b+.43)],'#51493e8a',.044);
      }
    }
  }
  for(const [p,count]of [[[[-264,1581],[-251.2,1552]],14],[[[-218,1597],[-230.64,1562.59]],18]]) {
    const [[x,z],[X,Z]]=p;
    for(let i=0;i<=count;i++){
      const k=i/count;
      paint([[mix(x,X,k)-1.62,mix(z,Z,k)-.65],[mix(x,X,k)+1.62,mix(z,Z,k)+.65]],'#766e62ad',.054);
    }
  }
  // Между домами видны разошедшиеся плиты и вытоптанная обочина у развилки.
  const wear=generator(2473);
  const worn=(x,z,a,b,turn,count,tone)=>{
    for(let k=0;k<count;k++){
      const theta=wear()*2*pi,t=Math.sqrt(wear()),dx=a*t*Math.cos(theta),dz=b*t*Math.sin(theta);
      c.fillStyle=tone[k%tone.length];c.beginPath();
      c.ellipse(x+dx*Math.cos(turn)-dz*Math.sin(turn),z+dz*Math.cos(turn)+dx*Math.sin(turn),
        (.04+wear()*.21)*a,(.035+wear()*.24)*b,turn+wear()*.5,0,2*pi);c.fill();
    }
  };
  for(const [x,z,a,b,t]of [[-259.03,1579.87,5.26,3.08,-.4],[-253.81,1576.9,4.37,1.857,-.34],[-262,1582.57,4.52,1.81,.62],[-253.04,1554.41,3.95,1.42,-.84],[-244.12,1564,4.03,1.05,-.72],[-230.7,1559.32,2.51,1.21,-.34]]){
    worn(x,z,a,b,t,230,['#7f624b52','#9f89684e','#9b825c62','#c6ab883a']);
  }
  for(const [x,z,dx,dz,n]of [[-264.5,1583.4,.411,-.912,34],[-218.5,1599.2,-.34,-.94,42]]){
    const q=(s,v)=>[x+dx*s-dz*v,z+dz*s+dx*v];
    for(let i=0;i<13;i++){
      const v=(wear()>.5?1:-1)*(.6+wear()*1.16),s=n*wear();
      worn(...q(s,v),.34+wear()*.72,.141+wear()*.56,Math.atan2(dz,dx),65,['#473c334d','#574a4145','#6d63502a']);
      paint([q(s-.87,v),q(s-.31,v-.108),q(s+.35,v+.021),q(s+.59,v-.166),q(s+.83,v-.125)],'#51453dc1',.045);
    }
    for(let j=0;j<230;j++){
      const [a,b]=q(wear()*n,(wear()-.5)*5.2);
      c.fillStyle=j%2?'#433e3388':'#d1bd9b85';c.fillRect(a,b,.084,.102);
    }
  }
  paint([[-258.72,1574],[-250.6,1561.3],[-231.52,1557],[-228,1565.2],[-248.74,1576.22]],'#ab91681d');
  for (const [x,z,d]of [[-245.4,1561.1,2.39],[-238.6,1560.2,3.27],[-255,1576.8,2],[-230.5,1560.34,1.13],[-245.62,1568.32,1.52],[-283.7,1600,4.56]]){
    for(let i=0;i<82;i++){
      c.fillStyle=i%2?'#b697702e':'#c1ae783a';c.beginPath();c.arc(x+(r()-.5)*d,z+(r()-.5)*d,r()*d*.38,0,2*pi);c.fill();
    }
  }
  paint([[-236.1,1545.38],[-234.61,1544.84],[-228.33,1556.89],[-231.77,1557.77]],'#748443');
  // Пятна щебня, размытые края отсыпки и два следа колёс во дворе.
  const verge=['#6c833d4f','#5864364a','#586d2477','#b6ad6546'];
  for(const [path,width]of [...tracks,...(plot?yardWalks:walks),...routes]){
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],[X,Z]=path[i],L=Math.hypot(x-X,z-Z),cx=(X-x)/L,cz=(Z-z)/L;
      for(let j=0;j<L*7;j++){
        const t=wear()*L,v=(wear()<.5?-1:1)*(width*.5+.14+wear()*.47);
        const xx=x+t*cx-v*cz,zz=z+t*cz+v*cx;
        if(!openSoil(xx,zz,.083))continue;
        c.fillStyle=verge[j%4];c.beginPath();
        c.ellipse(xx,zz,.071+wear()*.396,.083+wear()*.176,Math.atan2(cz,cx),0,2*pi);c.fill();
      }
    }
  }
  worn(-257,1578,6.93,3.79,-.631,350,['#90775a66','#84735e4a','#92765750','#b7a28e63']);
  worn(-250.4,1577.8,4.11,2.28,-.139,148,['#a18a7266','#876d5649','#ae9a8277']);
  for(const v of [0,1.61])paint([[-261+v,1582.47],[-258.68+v,1579.32],[-256+v,1570.42],[-252.11+v,1555.92]],'#5e514645',.33);
  for(const v of [-1,1])worn(-208.2+v*3.54,1549.7,1.693,.734,.13,92,['#917a6066','#ac94736a']);
  for(const [x,z]of [[-262.43,1581.25],[-256.1,1576.54],[-252.67,1575.04],[-247.08,1561.22],[-232.11,1562.16],[-255.42,1566.18]]){
    worn(x,z,.668,.31,.23,72,['#4b403999','#6253456e','#81695369']);
    worn(x,z,.469,.196,.23,65,['#998e7a66','#817464a5']);
  }
  for(let j=0;j<9650;j++){
    const x=-258.7+wear()*34,z=1544.7+wear()*38.9;
    if(!openSoil(x,z,.158))continue;
    const a=.056+wear()**2*.422;
    c.fillStyle=j%3?'#26370d44':'#ccd5754b';c.fillRect(x,z,a,.076+a*.21);
  }
  for(const ring of Object.values(place.blocks)){
    for (const d of [2.5,1.5,.52])paint([...ring,ring[0]],'#261f1b29',d);
    paint(ring,'#605a52');
  }
  c.restore();
  noise(c,w,h,33,163);
}

export function surface(model,plot){
  const {gx,gz,span}=plot||preview,N=plot?2560:4096,u=N/span;
  const plane=plot?.plane||new T.PlaneGeometry(span,span,356,356);
  if(!plot){
    plane.rotateX(-pi/2);plane.translate(gx,0,gz);
    const a=plane.getAttribute('position');
    for(let j=0;j<a.count;j++)a.setY(j,ground(a.getX(j),a.getZ(j)));
    plane.computeVertexNormals();
  }
  const map=canvas(N,N,(c,w,h)=>mapPaint(c,w,h,plot));
  const field=material(map,plot?.material);
  // Мягкая контактная тень в материале земли не требует отдельного прохода при движении.
  const context=map.image.getContext('2d');
  model.shadeAt=(x,z,a,w,h,opacity=.53)=>{
    context.save();context.translate(N/2+(x-gx)*u,N/2+(z-gz)*u);context.rotate(-a);
    context.scale(w*u,h*u);
    const g=context.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,'rgba(27,24,19,'+opacity+')');g.addColorStop(.54,'rgba(27,24,19,'+opacity*.67+')');g.addColorStop(1,'#17150f00');
    context.fillStyle=g;context.fillRect(-1,-1,2,2);context.restore();
  };
  for(const [x,z] of [[-241.1,1544],[-220,1555],[-212,1542],[-238.8,1560.2],[-245.51,1561.16]])model.shadeAt(x,z,.33,3.4,2.52,.48);
  const grit=canvas(256,256,(c,w,h)=>{c.fillStyle='#e6e6e6';c.fillRect(0,0,w,h);noise(c,w,h,46,733)});
  grit.wrapS=grit.wrapT=T.RepeatWrapping;
  field.onBeforeCompile=shader=>{
    shader.uniforms.grit={value:grit};
    shader.fragmentShader='uniform sampler2D grit;\n'+shader.fragmentShader.replace('#include <map_fragment>',
      '#include <map_fragment>\n diffuseColor.rgb*=.45+.336*texture2D(grit,vMapUv*73.).rgb+.337*texture2D(grit,vMapUv*10.36).rgb;');
  };
  const groundMesh=new T.Mesh(plane,field);
  if(plot)groundMesh.renderOrder=-1;
  groundMesh.name='Двор';groundMesh.receiveShadow=true;model.group.add(groundMesh);
  const frame=model.world;
  function segment(a,b,w,h,y,c,m=concrete,step=1.16){
    const [x,z]=a,[X,Z]=b,l=Math.hypot(X-x,Z-z),turn=Math.atan2(z-Z,X-x),n=Math.ceil(l/step);
    for(let i=0;i<n;i++){
      const k=(i+.5)/n,x1=mix(x,X,k),z1=mix(z,Z,k),A=ground(mix(x,X,i/n),mix(z,Z,i/n)),B=ground(mix(x,X,(i+1)/n),mix(z,Z,(i+1)/n));
      const tint=shade(c,.9+random()*.18);
      if(!plot||inYard(x1,z1))frame.box(x1,(A+B)/2+y,z1,l/n-.014,h,w,tint,m,turn,0,Math.atan2(B-A,l/n));
    }
  }
  for(const ring of Object.values(place.blocks))for(let i=0;i<ring.length;i++)segment(ring[i],ring[(i+1)%ring.length],1.68,.11,.008,'#9a948a',concrete,2.7);
  // Бордюры прерываются в местах въезда машин.
  for(const [a,b]of [
    [[-335,1522.6],[-237,1489]], [[-237,1489],[-199.58,1478.4]], [[-198,1479],[-186,1518.9]],
    [[-184.1,1526.5],[-175,1557.9]], [[-174.33,1561.6],[-168.97,1582.6]],
    [[-160,1583],[-178.9,1521]],[[-181.1,1512.7],[-190.33,1479]],
    [[-266.2,1582.7],[-252.43,1552.42]], [[-248,1551],[-239.53,1546.1]],
    [[-265.3,1586.1],[-236.8,1595.6]],[[-284.2,1577.45],[-274.2,1573.71]],
    [[-234.16,1546.18],[-229.77,1557.88]],[[-229.9,1566.5],[-219.7,1596.9]],
    [[-201.1,1553.7],[-186,1549.19]], [[-209.1,1558.1],[-202.9,1555.3]],
    [[-222.5,1571.3],[-198,1563.13]], [[-305,1593],[-278.57,1585.74]]
  ])segment(a,b,.156,.18,.034,'#a6a094');
  for (const [x,z,yaw]of [[-193.14,1482.7,.281],[-205.8,1476.16,1.88],[-170.64,1557.9,.275]]){
    const p=model.stand(x,z,yaw);
    for(let i=-3;i<=3;i++){
      const a=p.at(0,0,.87*i);
      segment([a.x-3.58*Math.cos(yaw),a.z+3.58*Math.sin(yaw)],[a.x+3.58*Math.cos(yaw),a.z-3.58*Math.sin(yaw)],.45,.025,.032,i%2?'#d6cd84':'#ece7d7',concrete,2.46);
    }
  }
  for(const [x,z]of [[-252.41,1580.43],[-242.2,1548.04],[-202.81,1551.94],[-232,1594.53],[-281.93,1587.14],[-192.43,1529],[-263,1519.3]]){
    const p=model.stand(x,z);
    p.solid('round',0,.002,0,.601,.096,.601,'#8d8372',concrete);
    p.solid('round',0,.051,0,.388,.045,.388,'#3e3a34',steel);
    p.solid('ring',0,.068,0,.353,.353,.15,'#686056',steel,0,pi/2);
    for(let s=-3;s<=3;s++) p.box(s*.078,.081,0,.023,.022,.45,'#615b51',steel);
  }
}
export function openSoil(x,z,margin=.35){
  for(const [path,size]of [...roads,...walks,...tracks]){
    for(let i=1;i<path.length;i++){
      const [a,b]=path[i-1],[X,Z]=path[i],dx=X-a,dz=Z-b;
      const k=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz),0,1);
      if((x-a-k*dx)**2+(z-b-k*dz)**2 < (margin+size/2)**2)return false;
    }
  }
  for(const p of [...Object.values(place.blocks),...pads]){
    let inside=false;
    for(let i=0,j=p.length-1;i<p.length;j=i++){
      if((p[i][1]>z)!==(p[j][1]>z) && x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])inside=!inside;
    }
    if(inside)return false;
  }
  return true;
}