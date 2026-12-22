// Zavodskaya at Dekabristov. Coordinates are chainage uphill and the
// transverse offset from the street centre. The vehicle bays at No. 4
// and the two paved walks at No. 5 meet the street on different grades.
import * as THREE from 'three';
import {beam} from './plant.js';
import {pavement} from './east_yards.js';
import {worksMaterial} from './works.js';
import {groundedVehicleFrame, drawVehicle} from './vehicles.js';

const C=.85145492,S=-.5244278;
const xy=(u,v)=>[404.6+C*u-S*v,-754.7+S*u+C*v];
const local=(x,z)=>[C*(x-404.6)+S*(z+754.7),C*(z+754.7)-S*(x-404.6)];
const rect=(l,a,r,b)=>[xy(l,a),xy(r,a),xy(r,b),xy(l,b)];
const mix=(a,b,t)=>a+(b-a)*t;
const sat=t=>Math.max(0,Math.min(1,t));
function smooth(t){const v=sat(t);return v*v*(3-2*v);}
const profile=[[3,9.79],[20,10.71],[33,11.82],[42,12.16],[56,12.33],[64,12.58],[68,13.03],
  [80,15.36],[92,17.82],[104,19.97],[114,21.72]];
function road(u){
  for(let i=1;i<profile.length;i++){
    const [x,y]=profile[i-1],[a,b]=profile[i];
    if(u<=a)return mix(y,b,sat((u-x)/(a-x)));
  }
  return profile.at(-1)[1];
}

// Give the road, the footway, and the service forecourt the same surface.
// The coarse DEM had a nearly four-metre climb under one shop.
export const zavodskayaGrade={
  bounds:[387,-844,534,-710],
  gradeGround(x,z,y){
    const [u,v]=local(x,z);
    if(u<=3||u>=114||v<=-32||v>=43)return;
    const plaza=smooth((u-4)/10)*smooth((67-u)/10);
    const bay=smooth((u-25)/9)*smooth((76-u)/8);
    const kiosk=smooth((u-68)/7)*smooth((99-u)/4.5);
    const edge=v<0?(-14-17*Math.max(bay,kiosk)):(13+28*plaza);
    const weight=smooth((u-3)/16)*smooth((114-u)/23)*
      (v<0?smooth((v-edge)/(9+4*bay))*Math.max(smooth((97.5-u)/3),smooth((v+6.6)/4)):smooth((edge-v)/(8+13*plaza)));
    if(weight<=0)return;
    let level=road(u);
    if(v<0){
      const t=bay*smooth((-v-1.84)/3.27);
      level=mix(level,12.35+.04*sat((u-35)/29),t);
      level=mix(level,16.70+.70*smooth((u-80)/11),kiosk*smooth((-v-2.4)/4.7));
    }else{
      // A slight rise to the doors. Between the walks the soil is held by a kerb.
      const pad=11.83+.21*smooth((v-7)/11);
      level=mix(level,pad,plaza*smooth((v-2.9)/10));
    }
    return {weight,distance:0,y:mix(y,level,weight)};
  }
};

export const zavodskayaMasks=[rect(30,-7.1,69.2,-3),rect(11,3,56.8,8.3)];
export function keepZavodskayaTree(x,z){
  if(x<412||x>467||z< -809||z> -732)return true;
  const [u,v]=local(x,z);
  return !(u>10 && u<57 && v>2.5 && v<21.4 || u>28 && u<70 && v>-10 && v<-1);
}

export function zavodskayaYards(ground,scene,Triangles){
  const m=new Triangles(),at=ground.heightAt;
  const fill=hex=>new THREE.Color(hex);
  const gravel=fill('#928c81'),apron=fill('#928f83'),soil=fill('#797940'),edge=fill('#bbb5a8');
  const bar=fill('#48413b'),stone=fill('#c1bcb0'),joint=fill('#948f81');
  const point=(x,z,h)=>[x,at(x,z)+h,z];
  const spot=(u,v,h)=>point(...xy(u,v),h);
  const lane=(l,a,r,b,c,h)=>pavement(m,at,rect(l,a,r,b),c,h);
  // Forecourt and the gate sills. No through footway across the vehicle bays.
  lane(29.95,-7.22,69.25,-2.97,gravel,.065);
  lane(31,-12,35.14,-6.94,gravel,.071);
  lane(34.65,-7.08,60.96,-3.34,apron,.089);
  lane(61,-6.47,68.18,-3.25,apron,.063);
  lane(90.48,-9.26,95.85,-4.66,apron,.101);
  for(const u of [39.6,46.4,53.3,60.94])lane(u,-6.82,u+.034,-3.43,joint,.087);

  // Parking strip, low retaining wall, framed planting beds and the two
  // sloping tiled paths visible in the street panoramas.
  lane(10.93,2.96,56.9,10.16,gravel,.063);
  lane(12.72,10.1,16.24,27.17,gravel,.068);
  lane(54.19,9.78,57.8,25.07,gravel,.065);
  const L=Math.hypot(31.8426,21.7291);
  const front=u=>21.14-u*.0467;
  const paving=(l,r,a,b,h,c)=>pavement(m,at,[xy(15.64+l,a),xy(15.64+r,a),
      xy(15.64+r,b??front(r)+.16),xy(15.64+l,b??front(l)+.16)],c,h);
  const rail=(l,t,r,b)=>{
    const n=Math.ceil(Math.hypot(l-r,t-b)/2.34);
    const p=(j,h)=>spot(15.64+mix(l,r,j/n),mix(t,b,j/n),h);
    for(let j=0;j<=n;j++){
      beam(m,p(j,-.085),p(j,1.046),.058,.056,bar);
      if(!j)continue;
      beam(m,p(j-1,.078),p(j,.078),.19,.32,edge);
      for(const h of [.31,.86,1.022])beam(m,p(j-1,h),p(j,h),.038,.041,bar);
    }
  };
  const w1=L*.418,w2=L*.788;
  const passages=[[w1-2.27,w1+2.27],[w2-1.54,w2+1.54]];
  for(const [l,r] of [[-.13,passages[0][0]],[passages[0][1],passages[1][0]],[passages[1][1],L+.09]]){
    paving(l,r,10.09,null,.077,soil);
    rail(l,10.16,r,10.16);
    rail(l,10.16,l,front(l)-1.38);
    rail(r,10.16,r,front(r)-1.38);
  }
  for(const [l,r] of passages){
    paving(l,r,9.95,null,.111,stone);
    const n=Math.round((r-l)/.56);
    for(let j=1;j<n;j++){
      const a=mix(l,r,j/n);
      paving(a-.009,a+.009,10,null,.124,joint);
    }
    for(let v=10.37;v<front(r);v+=.55)paving(l+.03,r-.03,v,v+.02,.126,joint);
  }
  for(let u=-.04;u<L;u+=1.1)paving(u,Math.min(u+1.1,L),front(u)-1.24,null,.138,stone);
  const axles=[[-1.21,.8,0,.16],[1.21,.8,0,.16]];
  for(const [u,v,az,model,paint] of [
    [19.5,7.52,143,'vaz2109','#a93c30'],[37.2,7.41,326,'vaz2107','#e1ded7'],
    [50,7.45,153,'niva','#555e63'],[48.9,-5.09,59,'vaz2109','#70757a']
  ]){
    const frame=groundedVehicleFrame(xy(u,v),az,1,(x,z)=>at(x,z)+(v<0?.079:.063),axles);
    for(const detail of [false,true])drawVehicle(m,model,frame,{paint},detail);
  }
  const mesh=m.mesh(worksMaterial);
  mesh.name='Заводская · СТО и входы в «Долину роз»';
  scene.add(mesh);
}
