import {paint} from './newtown_forms.js';
import {groundedVehicleFrame,drawVehicle} from './vehicles.js';
import {axes,barrier} from './newtown_northyards_tools.js';

// Подложки разрезаны по существующим проездам, школам, входам, соседним
// площадкам и по границе двора Космонавтов, 10. В каждом пакете — тип,
// список координат x,z в метрах и тройки индексов. Высота берётся при сборке
// из того же рельефа, по которому строятся примыкающие улицы и подъезды.
const colours={
  play:'#caa571',play2:'#baa077',soft:'#b97d60',fines:'#b6a58a',
  bay:'#8c8a83',lot:'#959289',back:'#a39886',track:'#b0a08a',
  landing:'#b1afa6',pad:'#a3a198',apron:'#aaa79d',walk:'#aaa89e',
  path:'#b9ae98',trail:'#b8aa8e',grit:'#baa987',lawn:'#879351'
};
const loose=new Set(['play','play2','fines','track','path','trail','grit','lawn']);
const pavement=.089;
const dist=(p,q)=>(p[0]-q[0])**2+(p[2]-q[2])**2;
function midpoint(at,p,q){
  const x=(p[0]+q[0])/2,z=(p[2]+q[2])/2;
  return [x,at(x,z)+pavement,z];
}
// На переломах рельефа одна и та же проверка для верха и торца.
function split(at,p,q,d){
  if(d<=.09)return;
  const m=midpoint(at,p,q);
  if(d>14.44 || Math.abs(m[1]-(p[1]+q[1])/2)>.027)return m;
}

export function yardGround(cellAt,data) {
  for(const [kind,xy,indices] of data.patches){
    const cell=cellAt(xy[0],xy[1]), {at}=cell, fill=paint(colours[kind]);
    const b=kind==='soft'?cell.rubber:loose.has(kind)?cell.sand:cell.paving;
    const points=[];
    const vertex=(x,z)=>[x,at(x,z)+pavement,z];
    for(let i=0;i<xy.length;i+=2)points.push(vertex(xy[i],xy[i+1]));
    function drape(p,q,r){
      const pq=dist(p,q),qr=dist(q,r),rp=dist(r,p);
      if(qr>pq && qr>=rp)[p,q,r]=[q,r,p];
      else if(rp>pq && rp>qr)[p,q,r]=[r,p,q];
      // Оба треугольника по сторонам общей грани должны повторить её
      // излом на откосе, даже когда в одном из них она короче остальных.
      let m=split(at,p,q,Math.max(pq,qr,rp));
      if(!m && (split(at,q,r,dist(q,r))||split(at,r,p,dist(r,p))))
        m=midpoint(at,p,q);
      if(m){drape(p,m,r);drape(m,q,r);return;}
      b.face(p,q,r,fill);
    }
    for(let i=0;i<indices.length;i+=3)drape(points[indices[i]],points[indices[i+1]],points[indices[i+2]]);
  }
  const skirt=paint('#938774');
  for(const loop of data.rim){
    const {at,paving:b}=cellAt(loop[0],loop[1]);
    const base=p=>[p[0],p[1]-.144,p[2]];
    function edge(p,q){
      const m=split(at,p,q,dist(p,q));
      if(m){edge(p,m);edge(m,q);return;}
      b.quad(p,q,base(q),base(p),skirt);
    }
    let prev;
    for(let i=0;i<loop.length;i+=2){
      const x=loop[i],z=loop[i+1],p=[x,at(x,z)+pavement,z];
      if(prev)edge(prev,p);
      prev=p;
    }
  }
}

// Ширина колеи и базы моделей из vehicles.js. Машины стоят в карманах
// за кромкой проезда, на уклонах поворачивается весь кузов вместе с колёсами.
const axles={
  vaz2107:[[-1.24,.83,.299,.19],[1.2,.83,.299,.19]],
  vaz2109:[[-1.24,.83,.294,.19],[1.2,.83,.294,.19]],
  niva:[[-1.06,.83,.356,.21],[1.13,.83,.356,.21]],
  uaz469:[[-1.23,.90,.39,.23],[1.16,.90,.39,.23]]
};
const fleet=[
  ['vaz2107','#d5d0bb'],['vaz2109','#7c3338'],['niva','#adada6'],
  ['vaz2109','#314744'],['vaz2107','#853e2d'],['vaz2107','#455768'],
  ['vaz2109','#9aabae'],['niva','#5a6453'],['vaz2107','#c9b785'],
  ['uaz469','#636748'],['vaz2109','#414854'],['vaz2107','#e0e0d6']
];
export function parkedCar(cell,x,z,a,n) {
  const [model,paint]=fleet[n],pos=axes(x,z,a);
  const frame=groundedVehicleFrame([x,z],a+90,1,(u,v)=>cell.at(u,v)+pavement,axles[model]);
  const end=model==='niva'?1.83:2.03;
  barrier(cell,pos(-end,0),pos(end,0),1.69);
  drawVehicle(cell.b,model,frame,{paint});
  cell.detail(batch=>drawVehicle(batch,model,frame,{paint},true));
}
