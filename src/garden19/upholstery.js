import {PI,unit,sub,cross,tint} from './forms.js';
import {cushion as smallCushion} from './props.js';

// The original dimensions describe the frame. Give the seat, the tilted
// backs and the arms a continuous skin with a crown and a narrow welt.
export function cushion(g,x,y,z,w,d,h,c,m='felt',radius=.065,lean=0){
 if(Math.max(w,d)<.55)return smallCushion(g,x,y,z,w,d,h,c,m,radius,lean);
 const extent=[w/2,h/2,d/2],r=Math.min(...extent.map(a=>a*.71),radius);
 const core=extent.map(a=>a-r),seed=x*5.72+z*3.81;
 const mattress=m==='stripe',seat=h<w&&h<d,back=!seat&&w<d;
 const crown=seat?(mattress?.019:.015):.012;
 const clamp=(v,l,h)=>Math.min(h,Math.max(l,v));
 const path=extent.map((v,i)=>{
  const a=core[i],n=clamp(Math.ceil(2*a/.076),3,22);
  const values=[-v,-v+.37*r];
  for(let s=0;s<=n;s++)values.push(a*(2*s/n-1));
  return [...values,v-.37*r,v];
 });
 function surface(q){
  const p=q.map((a,i)=>clamp(a,-core[i],core[i])),n=unit(sub(q,p));
  for(let j=0;j<3;j++){
   if(!n[j])continue;
   const u=(j+1)%3,v=(j+2)%3;
   const a=q[u]/extent[u],b=q[v]/extent[v];
   const puff=Math.max(0,(1-a*a)*(1-b*b));
   const soft=(j===1&&seat)||(j===0&&back);
   const wave=Math.sin(6*a+1.8*b+seed)*Math.cos(7*b-.43*seed);
   const crease=Math.sin(23*b+2.7*a+seed)*Math.cos(19*a-b);
   const lift=soft?crown*(.85+.19*wave):.005;
   const settle=seat&&j===1&&n[j]>0?.014*Math.exp(-7*(a*a+b*b)):0;
   const roll=lift*puff+.0027*crease*(1-puff)-settle;
   p[j]+=n[j]*(r+roll);
  }
  return [x+p[0]+lean*(p[1]/h+.5),y+h*.5+p[1],z+p[2]];
 }
 for(let j=0;j<3;j++)for(let sign of [-1,1]){
  const u=(j+1)%3,v=(j+2)%3,us=path[u],vs=path[v];
  function point(a,b){
   const p=[];p[j]=sign*extent[j];p[u]=a;p[v]=b;return surface(p);
  }
  const grid=us.map((a,i)=>vs.map((b,k)=>{
   const p=point(a,b);
   const du=sub(point(us[Math.min(i+1,us.length-1)],b),point(us[Math.max(0,i-1)],b));
   const dv=sub(point(a,vs[Math.min(k+1,vs.length-1)]),point(a,vs[Math.max(0,k-1)]));
   const normal=unit(sign>0?cross(du,dv):cross(dv,du));
   const uv=j===1?[b,a]:j===0?[b,a+h/2]:[a,b+h/2];
   const shade=1-.13*Math.max(0,1-(p[1]-y)/.05)+.017*Math.sin(7*a+5*b+seed);
   return {p,normal,uv,shade};
  }));
  for(let i=1;i<us.length;i++)for(let k=1;k<vs.length;k++){
   const quad=[grid[i-1][k-1],grid[i][k-1],grid[i][k],grid[i-1][k]];
   if(sign<0)quad.reverse();
   g.q(...quad.map(v=>v.p),c,m,quad.flatMap(v=>v.uv),quad.map(v=>v.normal),quad.map(v=>v.shade))
  }
 }
 const ring=[];
 for(let k=0;k<4;k++)for(let i=0;i<=6;i++){
  const a=(k+i/6)*PI*.5,ex=Math.cos(a),ez=Math.sin(a);
  const X=(k===0||k===3?1:-1)*core[0]+ex*r;
  const Z=(k<2?1:-1)*core[2]+ez*r;
  const p=surface([X,core[1]+r*.49,Z]);
  ring.push([p[0]+.001*ex,p[1],p[2]+.001*ez]);
 }
 g.line([...ring,ring[0]],mattress?.0036:.0025,tint(c,.68),6);
 return (dy,dz)=>surface([extent[0],dy-h/2,dz]);
}
