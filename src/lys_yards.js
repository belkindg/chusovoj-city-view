// Короткие подходы к входам в east_yards привязаны к прежнему шагу
// подъездов. Опознаём полосы по их месту у стены, не по индексу в файле.
import yards from './east_yards.json';

export function fitYard(wing,edge,previous,face){
  const [x,z]=wing.outline[edge],[a,b]=wing.outline[(edge+1)%wing.outline.length];
  const L=Math.hypot(a-x,b-z),tx=(a-x)/L,tz=(b-z)/L;
  const u=([X,Z])=>(X-x)*tx+(Z-z)*tz;
  const d=([X,Z])=>(X-x)*tz-(Z-z)*tx;
  const point=(s,v)=>[x+s*tx+v*tz,z+s*tz-v*tx];
  const market=wing.east==='Л72А'||wing.east==='Л72'&&edge===1;
  const paths=previous.entries.map((old,i)=>{
    const start=L*old.at,stop=face.entries[i].at*L;
    return {start,stop,shift:stop-start,found:false};
  });
  // Подходы в этой части плана округлены до сантиметра. Длинная
  // дорожка вдоль фасада остаётся на месте и связывает входы с проездом.
  for(const [poly,kind] of yards.walk){
    if(kind!==1&&!(market&&kind===2))continue;
    if(Math.abs(d(poly[0]))>5)continue;
    const s=poly.map(u),v=poly.map(d),left=Math.min(...s),right=Math.max(...s);
    const path=paths.find(p=>Math.abs(p.start-(left+right)/2)<.035);
    if(!path||right-left>(market?7.26:2.3))continue;
    const near=Math.min(...v),far=Math.max(...v);
    if(near>=-.024&&near<=.165&&far<=4.75){
      path.found=true;
      for(let j=0;j<poly.length;j++)poly[j]=point(s[j]+path.shift,v[j]);
    }else if(market&&Math.abs(near-4.34)<.11&&wing.east==='Л72'){
      for(let j=0;j<poly.length;j++)poly[j]=point(s[j]+path.shift,v[j]);
    }else if(Math.abs(near-(market?4.34:3.414))<.1&&Math.abs(path.shift)<(market?4:1.85)&&far-near>4){
      // На длинных участках сохраняем точку выхода на проезд.
      for(let j=0;j<poly.length;j++)if(v[j]<near+.05)poly[j]=point(s[j]+path.shift,v[j]);
    }
  }
  for(const item of yards.seats){
    if(item[0]!==(market?'bin':'bench'))continue;
    const p=item.slice(1,3);
    if(Math.abs(d(p)-(market?4:2))>.09)continue;
    const path=paths.find(({start})=>Math.abs(u(p)-start-(market?-1.5:2.7))<.053);
    if(path)[item[1],item[2]]=point(u(p)+path.shift,d(p));
  }
  // Во внутреннем углу № 82 отмостка обрывалась, а два крыльца
  // оставались на траве. Доводим оба до существующего тротуара.
  if(wing.east==='Л82'&&(edge===4||edge===5)){
    const s=paths[0].stop;
    if(!paths[0].found){
      const end=edge===5?4.68:3.637;
      yards.walk.push([[point(s-1.17,0),point(s+1.17,0),point(s+1.17,end),point(s-1.17,end)],1]);
    }
    if(edge===5)yards.walk.push([[[933.68,3099.96],[936.65,3097.68],
      [935.74,3096.36],[932.78,3098.69]],1]);
  }
}


// Узкие подходы к служебным дверям. Линии дворовых дорожек по OSM
// 1551998965 и 1455503308, ширина вытоптанной полосы приблизительная.
function atWall(wing,i){
  const [x,z]=wing.outline[i],[a,b]=wing.outline[(i+1)%wing.outline.length];
  const L=Math.hypot(a-x,b-z),tx=(a-x)/L,tz=(b-z)/L;
  return {L,point:(s,v)=>[x+s*tx+v*tz,z+s*tz-v*tx]};
}
export function serviceApproach(wing,i,face){
  const {L,point}=atWall(wing,i);
  const short=wing.east==='Л80',end=short?3.24:23.05,u=face.entries[0].at*L;
  const w=short?.899:.543;
  yards.walk.push([[point(u-.94,.33),point(u+.94,.33),point(u+w,end),point(u-w,end)],short?1:3]);
}
export function annex(wing,i,face){
  const {point}=atWall(wing,i),a=3.155,r=9.97,d=2.848;
  face.survey.annex={a,r,d};
  wing.collision=[wing.outline,[point(a,0),point(r,0),point(r,d),point(a,d)]];
}
