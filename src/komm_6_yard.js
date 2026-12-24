// Координаты стен 6/6 и 6/4 после выверки стыков с арками.
// В плоскости двора u идёт вдоль стены, d — от неё к проезду.
export function align6Yard(data){
  const x=-368.60256,z=1864.19875,c=.95036888,s=-.31112535;
  const adapt=(points,i)=>{
    const X=points[i]-x,Z=points[i+1]-z;
    const u=X*c+Z*s,d=X*s-Z*c;
    if(u<.1||u>59.15||d<-.05||d>3.41)return;
    // Старые площадки были расставлены до переноса шва 6/5.
    // Тем же преобразованием переносим обод, скамейки и кусты.
    const du=(59.137-u)*.0691+.148;
    let dd=0;
    if(d>2.4){
      const curb=3.391-.0168*u;
      if(Math.abs(curb-d)<.11||u>32)dd=curb-.0168*du-d+.015;
    }
    points[i]+=du*c+dd*s;
    points[i+1]+=du*s-dd*c;
  };
  for(const [,xy] of data.patches)for(let i=0;i<xy.length;i+=2)adapt(xy,i);
  for(const xy of data.rim)for(let i=0;i<xy.length;i+=2)adapt(xy,i);
  for(const p of data.groups)adapt(p,1);
  for(const p of data.trees)adapt(p,0);

  // Край асфальта у 6/4 отходит от стены от 7.10 до 7.55 м.
  const a=-428.802415,b=1963.567855,dx=.4216979,dz=-.90673639;
  const point=(u,d)=>[a+u*dx+d*dz,b+u*dz-d*dx];
  const walk=(kind,t,w,d,h)=>{
    const l=t-w,r=t+w;
    const xy=[...point(l,d),...point(r,d),...point(r,h),...point(l,h)];
    data.patches.push([kind,xy,[0,1,2,0,2,3]]);
    data.rim.push([...xy.slice(2),...xy.slice(0,2)]);
  };
  const spacing=88.9623/6;
  for(let j=0;j<6;j++){
    const u=(j+.5)*spacing;
    if(j===4)continue; // здесь на снимках сохранилась косая дорожка
    walk('landing',u,1.16,0,2.41);
    walk('walk',u,.86,2.41,7.122+.0051*u);
  }
  const shiftPath=xy=>{
    for(let i=0;i<xy.length;i+=2){
      const X=xy[i]-a,Z=xy[i+1]-b,u=X*dx+Z*dz,d=X*dz-Z*dx;
      if(d<-.05||d>=7.46||Math.abs(u-68.14-d*.438)>1.02)continue;
      const shift=(4.5*spacing-68.14)*(1-d/7.46);
      xy[i]+=shift*dx;
      xy[i+1]+=shift*dz;
    }
  };
  for(const [kind,xy] of data.patches)if(kind==='trail')shiftPath(xy);
  for(const xy of data.rim)shiftPath(xy);
}
