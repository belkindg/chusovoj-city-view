// Local survey of Lenina 45 and the facing blocks. s points out from the
// main portico, q runs along it towards Shkolnaya. One unit is one metre.
// The old OSM wall rings marked two basins, now a chess court and fountain.
// The 2025 paths and planted islands have shifted relative to those rings.
const L=Math.hypot(25.4,9.9),c=25.4/L,d=9.9/L;
export const plan=(s,q)=>[-16.05+c*s+d*q,-1416.2-d*s+c*q];
export const local=(x,z)=>[c*(x+16.05)-d*(z+1416.2),d*(x+16.05)+c*(z+1416.2)];
export const point=(s,q,h)=>{const [x,z]=plan(s,q);return [x,h,z];};
export const rect=(a,b,l,r)=>[plan(a,l),plan(b,l),plan(b,r),plan(a,r)];
export const fountain=[-51,39.7],chess=[-25.6,-44],lenin=[78,89.7];
export const kdcReplacements=new Set(['229823083','230604669','230604697']);
export function keepKdcFence([,,,p]){
  return !(p.length===34 && p[0]===-48.9 && p[1]===-1361.3 ||
           p.length===44 && p[0]===-51 && p[1]===-1453.1);
}

const smooth=t=>{const f=Math.max(0,Math.min(1,t));return f*f*(3-2*f);};
// Bench the circular rim and plinths, then let the walks rejoin the old
// slope. Do not level Lenina or the bank below the overhead line.
export const kdcGrade={
  bounds:[-107,-1493,123,-1328],
  gradeGround(x,z,y){
    const [s,q]=local(x,z);
    let pad;
    const fit=(distance,margin,h)=>{
      if(distance>=margin)return;
      const weight=smooth(1-distance/margin);
      if(!pad||weight>pad.weight)pad={weight,distance:Math.max(0,distance),y:y+(h-y)*weight};
    };
    fit(Math.hypot(s-fountain[0],q-fountain[1])-8.7,7.5,42.56);
    fit(Math.hypot(s-chess[0],q-chess[1])-11.9,6,42.13);
    fit(Math.max(-4.5-s,s-21,-58-q,q+31.2),7.4,42.20);
    fit(Math.max(-6-s,s-10,34-q,q-47),7,41.98);
    // The square at the Lenin monument rises behind a broad flight.
    const u=.935*(s-78)-.355*(q-89.7),v=.355*(s-78)+.935*(q-89.7);
    fit(Math.max(Math.abs(v)-10.3,-u-7.2,u-5.7),6.2,38.95);
    fit(Math.max(54-s,s-75,37-q,q-61),5.3,40.81);
    fit(Math.max(91.7-s,s-108,-11.6-q,q-2.1),6.3,42.05);
    return pad;
  },
};

export function kdcTrees(trees){
  const kept=trees.filter(([x,z])=>{
    if(x< -149 || x>137 || z< -1515 || z> -1319)return true;
    const [s,q]=local(x,z);
    if(s> -106.8&&s<30&&q> -70.8&&q<62.2)return false;
    if(s>=30&&s<86&&q> -63&&q<67)return false;
    if(s>37&&s<102&&q>=61&&q<112&&q<70+(s-31)*.85)return false;
    if(s>=84&&s<112&&q> -17.8&&q<18)return false;
    if(s>=84&&s<102&&q>=17.9&&q<71)return false;
    return true;
  });
  let variant=0;
  const tree=(s,q,h,kind=2)=>kept.push([...plan(s,q),h,kind,variant++%6]);
  // Birch avenues along the south frontage, the play area and service side.
  for(const [s,h] of [[-91,11],[-83.4,13],[-78,10.6],[-68.3,13.7],[-58.1,11.5],[-49,12.9],
    [-39.3,14],[-29,11.4],[-22.2,13.2],[-15.4,12.4],[-9,11.7]])tree(s,51.4+(s%3)*.38,h);
  for(const [s,h] of [[-91.5,13],[-84.4,11.8],[-71,13.5],[-62.6,12.7],[-53.7,13.4],
    [-41.1,12.8],[-33,12.7],[-14.5,11.7],[-8.2,14]])tree(s,-54.9,h);
  for(const q of [-54,-46,-40,-33,-24,-16,18.6,26,33,40,48])tree(-99.8,q,11+(q+55)%4);
  for(const [s,q,h,k]of [
    [-93,-49,9,0],[-92,-33,8.8,0],[-94,31,12,2],[-94,43,7.5,5],[-81,49,8,5],
    [-33,37.6,9.4,2],[-22,37,11.6,2],[-15,37.9,10.8,2],[-9.2,37.4,10.2,2],
    [-8.5,-40,11.7,2],[-10.8,-49,10,2],[-101,-60,8.9,5],
    [20.6,46.8,3.4,5],[20.3,36.1,3.6,5],[20.5,29.3,3.2,5],
    [45,-9.3,11.9,3],[45,-15.7,12.8,3],[44.8,8.8,11.5,3],[45.3,13.4,11.1,3],
    [45,-50,4.6,5],[51,-51.8,5.1,5],[57,-52,4.1,5],[63,-52.2,4.7,5],[69,-52,4.3,5],
    [80,-41,5.6,5],[82,-29,7.2,0],[89,-19,8.4,2],[96,-18,11.1,2],[112,-13,9,0],
    [109,4,7.5,0],[103,8.5,7.6,0],[94,6.1,6.3,5],[79,70.8,2.7,5],
    [50,52,2.9,5],[54.5,65.7,2.7,5],[57,78,2.4,5],[64,90,1.7,5],
  ])tree(s,q,h,k);
  for(const q of [-52.5,-49.4,-46.3,-40.1,-37,-33.9])tree(20.4,q,2.9+(variant%3)*.26,5);
  for(const [s,q]of [[-96,24],[-93,24],[-90,24],[-86,24],[-83,24],[-80,24],[-77,24],
    [-74,24],[-71,24],[-68,24],[-65,24],[-62,24],[-59,24],[-56,24],[-53,24],[-50,24],
    [-47,24],[-44,24],[-41,24],[-38,24],[-35,29.7],[-32,30.5],[-29,31],[-26,31],[-23,30.5],
    [-20,30],[-17,26],[-14,26],[-11,26],[-8,26]])tree(s,q,1.48+(variant%3)*.15,6);
  return kept;
}

