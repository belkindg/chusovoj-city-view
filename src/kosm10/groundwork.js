import {T,canvas,noise,material,concrete,steel,shade,pi,generator,ground} from './kit.js';
function paving(id){
  const r=generator(723+id);
  const map=canvas(384,312,(c,w,h)=>{
    c.fillStyle=['#a59b8a','#9d9284','#afa693','#a69f93'][id];c.fillRect(0,0,w,h);
    for(let i=0;i<430;i++){
      const x=r()*w,y=r()*h;
      c.fillStyle=i%3?'#423c3314':'#e2ded318';c.beginPath();c.ellipse(x,y,1+r()*20,2+r()*12,r()*pi,0,pi*2);c.fill();
    }
    for(let j=0;j<5;j++){
      let xx=r()*w,yy=j%2?0:h,ang=j%2?1.21:-1.7;
      c.strokeStyle='#504139ad';c.lineWidth=.73+r()*1.79;
      c.beginPath();c.moveTo(xx,yy);
      for(let i=0;i<23;i++){
        ang+=r()-.54;xx+=Math.cos(ang)*7.5;yy+=Math.sin(ang)*7.5;c.lineTo(xx,yy);
      }
      c.stroke();
    }
    for(let j=0;j<260;j++){
      c.fillStyle=j%2?'#453e366d':'#81745ca1';c.fillRect(r()*w,j%3?r()**2*9:h-9*r(),r()*6,r()*12);
    }
    c.lineWidth=4;c.strokeStyle='#574e4040';c.strokeRect(0,0,w,h);noise(c,w,h,39,id*912);
  });
  return material(map,{bumpMap:map,bumpScale:.009});
}
export function groundwork(m){
  m.tag('Бетон и щебень');
  const rng=generator(9173),slabs=Array.from({length:4},(_,i)=>paving(i));
  const slab=(x,z,turn,w,d,H,id)=>{
    const delta=(u,v)=>ground(x+u*Math.cos(turn)+v*Math.sin(turn),z-u*Math.sin(turn)+v*Math.cos(turn));
    const rz=Math.atan2(delta(.5,0)-delta(-.5,0),1),rx=Math.atan2(delta(0,-.5)-delta(0,.5),1);
    const p=m.stand(x,z,turn);p.box(0,H-.084,0,w,.166,d,'#ffffff',slabs[id],0,rx,rz);
  };
  function walkway(x,z,X,Z,w,n,h){
    const turn=Math.atan2(z-Z,X-x),d=Math.hypot(X-x,Z-z)/n;
    for(let i=0;i<n;i++){
      const t=(i+.5)/n;
      slab(x+t*(X-x),z+t*(Z-z),turn+rng()*.006,d-.017,w+rng()*.034,h+rng()*.013,Math.floor(rng()*4));
    }
  }
  walkway(-264.11,1582.36,-251.02,1553.18,3.164,12,.023);
  walkway(-256.02,1581.01,-248.61,1579.86,1.863,3,.021);
  walkway(-217.45,1597.29,-229.82,1562.87,3.166,14,.017);
  walkway(-247.71,1547.73,-235.83,1543.476,1.63,7,.052);
  walkway(-235.133,1545.22,-229.56,1557.38,1.247,8,.053);
  walkway(-227.452,1557.35,-211.56,1551.54,1.185,9,.048);
  walkway(-204.91,1553.31,-183.62,1555.86,1.354,11,.02);
  walkway(-212.63,1550.86,-210.05,1551.57,1.76,2,.044);
  const p=m.stand(-254.08,1580.95,.152);
  p.box(-.1,.064,0,.288,.234,1.584,'#928470',concrete,.012,.067,.111);
  p.box(.03,.122,-.951,.301,.246,.403,'#a1927d',concrete,.276,-.16,.023);
  for(const [x,z,wx,wz,num] of [[-254.17,1578.34,11.31,7.721,517],[-232.02,1563.4,6.47,2.872,123],[-245.5,1561.2,3.41,2.971,116],[-247.51,1574.62,5.02,3.27,167],[-210.63,1550.4,3.71,1.83,62]]){
    for(let j=0;j<num;j++){
      const a=x+(rng()-.5)*wx,b=z+(rng()-.5)*wz,s=.021+rng()**3*.074;
      m.world.solid('stone',a,ground(a,b)+.016,b,s,.007+s*.225,s*.78,['#6b614f','#b6a693','#736857','#c1ab90'][j%4],concrete,rng()*pi);
    }
  }
  // Неровная щель на откосе у разрушенной обочины.
  for(const [x,z,s]of [[-259.61,1574.24,.258],[-257.18,1577.36,.396],[-258.12,1579.32,.527]]){
    const p=m.stand(x,z,.34);
    for(let j=0;j<8;j++){
      const u=(rng()-.5)*s;
      p.solid('stone',u,.063,rng()*.173,s*(.24+rng()*.45),.014,.088+rng()*.126,'#7d776f',concrete);
      if(j<4)p.solid('round',u,.079,.052,s*.349,.002,.047+rng()*.045,'#909592',steel);
    }
  }
}