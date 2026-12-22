import {T,material,canvas,noise,clamp,ground,generator,mix,pi} from './kit.js';
import land from './land.json';
// Дальние здания и деревья нужны, чтобы при взгляде от дома продолжались улицы и рельеф.
const x0=-234,z0=1547;
const dist=(x,z)=>Math.max(Math.abs(x-x0),Math.abs(z-z0));
function level(x,z){
  if(dist(x,z)<166)return ground(x,z);
  const u=clamp((x-land.origin[0])/18,0,81.99),v=clamp((z-land.origin[1])/18,0,81.99);
  const i=u|0,j=v|0,h=land.elevation;
  return mix(mix(h[j][i],h[j][i+1],u-i),mix(h[j+1][i],h[j+1][i+1],u-i),v-j)*.1-36;
}
function relief(m,r){
  const map=canvas(2048,2048,(c,w,h)=>{
    c.scale(2,2);c.translate(512-x0,512-z0);c.fillStyle='#72864a';c.fillRect(x0-512,z0-512,1024,1024);
    for(let i=0;i<5300;i++){
      c.fillStyle=i%3?'#aca97b24':'#24352623';c.beginPath();
      c.arc(x0+1024*(r()-.5),z0+1024*(r()-.5),r()*25,0,2*pi);c.fill();
    }
    for(const [width,path] of land.roads){
      c.beginPath();c.lineCap='round';c.lineJoin='round';for(const q of path)c.lineTo(...q);
      c.strokeStyle='#b0a692';c.lineWidth=width*1.29;c.stroke();
      c.strokeStyle=width>6?'#666969':'#908b83';c.lineWidth=width;c.stroke();
    }
    for(const [H,a]of land.blocks){
      c.beginPath();for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.closePath();
      c.lineWidth=H>8?4:1.5;c.strokeStyle='#afa796';c.stroke();c.fillStyle='#515145';c.fill();
    }
    for(const [x,z,s] of land.trees){
      c.fillStyle='#232e1e74';c.beginPath();c.arc(x,z,s*.35,0,2*pi);c.fill();
    }
    noise(c,w,h,29);
  });
  const geo=new T.PlaneGeometry(1024,1024,256,256);geo.rotateX(-pi/2);geo.translate(x0,0,z0);
  const attr=geo.attributes.position;
  for(let i=0;i<attr.count;i++){
    const x=attr.getX(i),z=attr.getZ(i),k=clamp((dist(x,z)-128)/7,0,1);
    attr.setY(i,level(x,z)-.034-(1-k)*.61);
  }
  geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,material(map));mesh.name='Рельеф';m.group.add(mesh);
}
function masses(m,r){
  // Низкополигональные корпуса по контурам OSM. Окна повторяются только на дальних фасадах.
  const tex=canvas(384,384,(c,w,h)=>{
    c.fillStyle='#d9d2c7';c.fillRect(0,0,w,h);
    for(let j=0;j<3;j++)for(let i=0;i<3;i++){
      const x=i*128,y=j*128;c.fillStyle='#b6b1a8';c.fillRect(x,y,128,4);c.fillRect(x,y,2,128);
      c.fillStyle='#e7e6e1';c.fillRect(x+29,y+32,68,66);
      for(let k of [34,66]){
        c.fillStyle=['#4f6376','#8e969c','#677481','#979b98'][Math.floor(4*r())];c.fillRect(x+k,y+37,27,56);
      }
    }
    noise(c,w,h,26,819);
  });tex.wrapS=tex.wrapT=T.RepeatWrapping;
  let pos=[],uv=[],idx=[],color=[],caps=[];
  for(const [H,coords] of land.blocks){
    const pts=[],len=coords.length/2;
    for(let k=0;k<len;k++)pts.push(new T.Vector2(coords[k*2],coords[k*2+1]));
    const top=pts.reduce((s,p)=>s+level(p.x,p.y),0)/len+H;
    const tint=new T.Color(['#dcb99d','#e5e3d9','#f3e7d5','#c0bdb1','#d5bfa9'][Math.floor(r()*5)]);
    for(let i=0;i<len;i++){
      const a=pts[i],b=pts[(i+1)%len],k=pos.length/3;
      const u=Math.max(1,Math.round(a.distanceTo(b)/3.12))/3,v=Math.max(1,Math.round(H/3))/3;
      for(const p of [a,b])for(const t of [0,1]){
        pos.push(p.x,t?top:Math.min(level(p.x,p.y)-.86,top-H),p.y);
        uv.push(p===a?0:u,t?v:0);color.push(tint.r,tint.g,tint.b);
      }
      idx.push(k,k+1,k+2,k+1,k+3,k+2);
    }
    for(const t of T.ShapeUtils.triangulateShape(pts,[]))for(const i of t)caps.push(pts[i].x,top,pts[i].y);
  }
  const geo=new T.BufferGeometry();geo.setIndex(idx);
  for(const [key,b,n]of [['position',pos,3],['uv',uv,2],['color',color,3]])geo.setAttribute(key,new T.Float32BufferAttribute(b,n));
  const roof=new T.BufferGeometry();roof.setAttribute('position',new T.Float32BufferAttribute(caps,3));
  for(const [g,o] of [[geo,{map:tex,vertexColors:true}],[roof,{color:'#746d67'}]]){
    g.computeVertexNormals();const obj=new T.Mesh(g,new T.MeshLambertMaterial({...o,side:T.DoubleSide}));obj.name='Дальние дома';m.group.add(obj);
  }
}
function woods(m,r){
  const leaf=canvas(256,384,(c,w,h)=>{
    c.fillStyle='#615649';c.fillRect(123,102,10,282);
    for(let j=0;j<53;j++){
      const f=j/57,angle=j*2.41;
      const x=128+Math.cos(angle)*(30+r()*62)*Math.sin(.12+pi*f),y=50+242*f;
      c.strokeStyle='#453f31';c.lineWidth=3;c.beginPath();c.moveTo(128,y+57);c.lineTo(x,y);c.stroke();
      c.fillStyle=j%3?'#b4bb94':'#d1d3b5';
      for(let k=0;k<137;k++){const a=r()*pi*2,d=Math.sqrt(r());c.fillRect(x+28*d*Math.cos(a),y+36*d*Math.sin(a),4+r()*6,4+r()*5)}
    }
  });
  const mat=new T.MeshLambertMaterial({map:leaf,alphaTest:.38,side:T.DoubleSide});
  for(const [x,z,H]of land.trees){
    const a=pi*r(),h=clamp(H,4.1,18.7);
    const c=new T.Color().setHSL(.19+r()*.082,.33+r()*.27,.08+r()*.159);
    for(const q of [a,a+pi/2])m.world.solid('plane',x,level(x,z)+h*.471,z,h*(.48+r()*.27),h,1,c,mat,q);
  }
}
export function horizon(m){
  const r=generator(17);m.tag('Дальние деревья');relief(m,r);masses(m,r);woods(m,r);
}
