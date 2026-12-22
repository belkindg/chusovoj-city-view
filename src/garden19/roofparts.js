// Общая проекция кровли для ЧМЗ-1. Размеры снимаются по внешней кромке листа.
// Дополнительные скаты заданы в осях плана до поворота постройки.
// Для каждого ската указаны сторона (+z, +x, -z, -x), две кромки по
// продольной оси, вынос, свой цвет и тип (0 глухой, 1 рамы, 2 навес).
export function planPoint(row,u,v){
 const [x,z]=row,a=(row[8]||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
 return [x+u*c+v*s,z+v*c-u*s]
}
export function span(row,[side,a,b,d]){
 const L=(side%2?row[2]:row[3])*.5,edge=side<2?L:-L,tip=edge+(side<2?d:-d);
 const at=(t,z)=>side%2?[z,t]:[t,z];
 return [at(a,edge),at(b,edge),at(b,tip),at(a,tip)]
}
const unique=xs=>[...new Set(xs)].sort((a,b)=>a-b);
// Один внешний контур, в том числе у веранд, выступающих сразу за два угла.
// Внутренние стыки листов остаются только на схеме скатов.
export function outline(row){
 const w=row[2]/2,d=row[3]/2;
 const p=(u,v)=>planPoint(row,u,v);
 if(!row[9]?.length)return [p(-w,-d),p(w,-d),p(w,d),p(-w,d)];
 const pieces=[[[-w,-d],[w,d]],...row[9].map(t=>span(row,t))];
 const cuts=n=>unique(pieces.flat().map(a=>a[n])),u=cuts(0),v=cuts(1);
 const fill=pieces.map(a=>[0,1].map(n=>[Math.min(...a.map(b=>b[n])),Math.max(...a.map(b=>b[n]))]));
 const m=u.length,n=v.length,index=(x,y)=>x+y*m;
 const edges=new Map();
 function edge(a,b){
  if(edges.get(b)===a)edges.delete(b);
  else edges.set(a,b)
 }
 // Снимаем только внешние рёбра занятых ячеек.
 const seen=new Set(),lines=[];
 for(let j=0;j<n-1;j++)for(let i=0;i<m-1;i++){
  const x=(u[i]+u[i+1])/2,y=(v[j]+v[j+1])/2;
  if(fill.some(([[a,b],[c,d]])=>x>a&&x<b&&y>c&&y<d)){
   const k=index(i,j);seen.add(k);lines.push(k)
  }
 }
 for(const k of lines){
  if(!seen.has(k-m))edge(k,k+1);
  if(!seen.has(k+1))edge(k+1,k+1+m);
  if(!seen.has(k+m))edge(k+1+m,k+m);
  if(!seen.has(k-1))edge(k+m,k)
 }
 let t=edges.keys().next().value;
 const chain=[];
 for(let j=0;j<edges.size;j++){chain.push(t);t=edges.get(t)}
 return chain.filter((k,i)=>chain[(i+1)%chain.length]-k!==k-chain[(i+chain.length-1)%chain.length])
  .map(k=>p(u[k%m],v[Math.floor(k/m)]))
}
export function facets(row){
 const [,,w,d,f=0,,,kind]=row,ridge=(row[10]?.[2]||0);
 const p=(u,v)=>planPoint(row,u,v);
 const along=f%2;
 const a=along?p(-w/2,ridge):p(ridge,-d/2),b=along?p(w/2,ridge):p(ridge,d/2);
 const sun=along?[p(-w/2,-d/2),p(w/2,-d/2),b,a]:[p(-w/2,-d/2),a,b,p(-w/2,d/2)];
 return {ridge:[a,b],sun:kind===5?[]:sun,extras:(row[9]||[]).map(t=>({p:span(row,t).map(q=>p(...q)),color:t[4]||row[6]}))}
}
