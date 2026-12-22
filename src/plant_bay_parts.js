// Horizontal motor, cable box and end bells. Drive axis is s.
import {iron,rail,steel,green,glass,dark,oil,zinc,pale,ochre,cool,light,tau} from './plant_metal_art.js';
export function motor(K,x,q,y,r,l,c=0x477777){
  const {box,bar,drum}=K;
  const a=x-l/2,b=x+l/2;
  drum([a,q,y],[b,q,y],r,c,16);
  for(let i=0;i<12;i++){
    const t=tau*i/12,h=y+Math.sin(t)*r,v=q+Math.cos(t)*r;
    bar([a+.14*l,v,h],[b-.14*l,v,h],r*.117,r*.119,c);
  }
  for(const sign of [-1,1]){
    const p=x+l/2*sign;
    drum([p-sign*.135*l,q,y],[p,q,y],r*1.07,iron,16);
    drum([p,q,y],[p+sign*.058*l,q,y],r*.835,c,15);
    drum([p+sign*.048*l,q,y],[p+sign*.094*l,q,y],r*.32,steel,12);
    box(x,q+sign*r*.628,y-1.207*r,.826*l,r*.438,r*.568,c);
    box(x,q+sign*r*.655,y-1.255*r,.957*l,r*.566,r*.133,steel);
  }
  box(x+.088*l,q+.84*r,y-.265*r,l*.368,.59*r,.68*r,c);
  box(x+.088*l,q+1.137*r,y-.22*r,l*.316,.041*r,.55*r,rail);
}
export function tap(K,x,q,h,r){
  const {rod,drum,bar}=K;
  for(const p of [-1,1])drum([x+p*r*1.5,q,h],[x+p*r*1.82,q,h],r*1.61,rail,14);
  drum([x-1.54*r,q,h],[x+1.54*r,q,h],r*1.22,green,12);
  rod(x,q,h,.92*r,1.74*r,green,r*.74,11);
  rod(x,q,h+1.656*r,.92*r,.27*r,zinc,.92*r,12);
  rod(x,q,h+1.77*r,.19*r,1.738*r,rail,.19*r,7);
  K.torus(x,q,h+3.41*r,1.47*r,.237*r,0xb94932,12);
  for(let k=0;k<4;k++){
    const a=tau*k/4;
    bar([x,q,h+3.41*r],[x+Math.cos(a)*r*1.47,q+Math.sin(a)*r*1.47,h+3.41*r],r*.132,.125*r,iron);
  }
}
export function dial(K,x,q,h,r=.182,a=2.23){
  K.drum([x,q-.07,h],[x,q+.043,h],r,oil,16);
  K.drum([x,q+.035,h],[x,q+.057,h],r*.857,light,16);
  for(let k=0;k<7;k++){
    const t=-.54+k*.701;
    K.bar([x+r*.62*Math.cos(t),q+.06,h+r*.62*Math.sin(t)],[x+r*.8*Math.cos(t),q+.06,h+r*.8*Math.sin(t)],r*.061,r*.07,iron);
  }
  K.bar([x,q+.069,h],[x+r*.656*Math.cos(a),q+.069,h+r*.656*Math.sin(a)],r*.124,r*.099,0x8e3325);
}
export function cabinet(K,x,q,y,w=1.06,h=2.19,c=0x608080){
  const {box,drum}=K;
  box(x,q,y,w,.67,.21,iron);
  box(x,q,y+.201,w-.047,.623,h-.22,c);
  box(x,q,y+h-.08,w,.706,.087,steel);
  box(x,q+.32,y+.32,w-.134,.04,h-.456,0x819183);
  box(x,q+.346,y+h*.628,w-.214,.048,h*.278,0x495657);
  for(let j=-1;j<=1;j++){
    const s=x+(w-.22)*.31*j;
    box(s,q+.374,y+h*.788,w*.16,.026,h*.079,pale);
    box(s,q+.394,y+h*.802,w*.125,.024,h*.049,glass);
    for(let i=0;i<2;i++)drum([s,q+.364,y+h*(.67+i*.065)],[s,q+.411,y+h*(.67+i*.065)],.036,
      i===0?(j>0?ochre:0x93e69a):oil,8);
    for(let i=0;i<4;i++)box(x,q+.358,y+.488+i*.049,w*.49,.036,.018,dark);
  }
  box(x+w*.333,q+.383,y+h*.447,.032,.09,.262,zinc);
}
export function hopper(K,x,q,lo,hi,a,b,c,d,color){
  const lower=[[-a,-b],[a,-b],[a,b],[-a,b]].map(([s,u])=>[x+s*.5,q+u*.5,lo]);
  const upper=[[-c,-d],[c,-d],[c,d],[-c,d]].map(([s,u])=>[x+s*.5,q+u*.5,hi]);
  for(let j=0;j<4;j++){
    const k=(j+1)%4;
    K.face(lower[j],lower[k],upper[k],upper[j],color);
    K.bar(lower[j],upper[j],.086,.104,iron);
    K.bar(upper[j],upper[k],.156,.207,steel);
    K.bar(lower[j],lower[k],.127,.092,rail);
  }
}