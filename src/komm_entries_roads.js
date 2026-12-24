// Коммунистическая. Координаты в метрах в той же сетке, что у профилей.
// Концы тупиковых проездов на исходной подложке не всегда приходились
// на проём, а в пяти арках отсутствовало покрытие между двумя концами.
const aisles=[
  [3.47,[[-435.06,1718.89],[-440.28,1714.36],[-442.51,1711.85],
    [-447.94,1696.21],[-448.29,1694.32],[-447.69,1690.94]]], // 2/5
  [3.52,[[-474.34,1788.66],[-505.99,1773.16]]], // 2/3
  [3.46,[[-366.54,1878.92],[-371.44,1863.27]]], // 6/5
  [3.36,[[-417.48,1973.09],[-430.54,1967.30],[-434.25,1965.61],[-437.9,1962.2]]], // 6/3
  [3.52,[[-350.63,2171.98],[-365.85,2164.70]]] // 12/3
];

// Отрезаем только старый конец у стены. Ширину перекрёстка у въезда
// оставляем такой же, как у исходного дворового проезда.
const tails=[
  [[-439.9,1708.2],[-435.06,1718.89]],
  [[-445.1,1696.6],[-447.69,1690.94]],
  [[-485.8,1791],[-476.44,1789.38]],
  [[-430.1,1966.3],[-436.62,1962.87]]
];

function direction(a,b){
  const l=Math.hypot(b[0]-a[0],b[1]-a[1]);
  return [(b[0]-a[0])/l,(b[1]-a[1])/l,l];
}

function removeTails(data,encode,clip){
  const masks=tails.map(([a,b])=>{
    const [x,z]=direction(a,b),w=1.86;
    const point=(p,run,d)=>[p[0]+x*run-z*d,p[1]+z*run+x*d];
    return [point(a,-.41,-w),point(b,0,-w),point(b,0,w),point(a,-.41,w)];
  });
  for(const row of data.roads){
    if(row[0]!=='street'||row[1]!==3.5)continue;
    const p=row[5];
    for(const i of [0,p.length-2])for(const [a,b]of tails){
      if(Math.hypot(p[i]-a[0],p[i+1]-a[1])<.11)p.splice(i,2,...b);
    }
  }
  for(const tile of data.paving){
    if(tile[0]!=='yard'||!tile[2])continue;
    const key=Buffer.from(tile[2].slice(0,12),'base64');
    const x=key.readFloatLE(0),z=key.readFloatLE(4);
    if(x< -668||x> -212||z<1470||z>2200)continue;
    const bytes=Buffer.from(tile[2],'base64');
    const a=new Float32Array(bytes.buffer,bytes.byteOffset,bytes.length/4);
    let touched=false;
    const out=[];
    for(let k=0;k<a.length;k+=6){
      if(a[k]< -499||a[k]> -414||a[k+1]<1671||a[k+1]>1998){
        out.push(...a.subarray(k,k+6));continue;
      }
      const face=[[a[k],a[k+1]],[a[k+2],a[k+3]],[a[k+4],a[k+5]]];
      const parts=clip(face,masks);
      if(parts.length!==1||parts[0]!==face)touched=true;
      for(const part of parts)for(let j=2;j<part.length;j++)out.push(...part[0],...part[j-1],...part[j]);
    }
    if(touched)tile[2]=encode(out);
  }
}

export function kommPassages(data,encode,clip){
  removeTails(data,encode,clip);
  for(const [width,points]of aisles){
    const out=[],directions=points.slice(1).map((q,i)=>direction(points[i],q));
    // Единая поперечная кромка на каждом повороте. Под домом ширина
    // ограничена фактическим просветом между щеками проезда.
    const offsets=points.map((_,i)=>{
      const [a,b]=directions[Math.max(i-1,0)];
      const [c,d]=directions[Math.min(i,directions.length-1)];
      const ratio=width*.5/(1+a*c+b*d);
      return [-(b+d)*ratio,(a+c)*ratio];
    });
    let last;
    for(const [i,[,,length]]of directions.entries()){
      const count=Math.ceil(length/.59);
      for(let j=i?1:0;j<=count;j++){
        const t=j/count;
        const line=[-1,-.5,0,.5,1].map(s=>points[i].map((v,k)=>
          (v+s*offsets[i][k])*(1-t)+(points[i+1][k]+s*offsets[i+1][k])*t));
        if(last)for(let k=1;k<line.length;k++){
          out.push(...last[k-1],...line[k-1],...line[k],...last[k-1],...line[k],...last[k]);
        }
        last=line;
      }
    }
    data.paving.push(['yard',.064,encode(out)]);
    data.roads.push(['street',width,'',false,false,points.flat()]);
  }
}
