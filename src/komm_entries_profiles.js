// Улица Коммунистическая, Чусовой. Стороны и число жилых дверей сверены
// с карточками домов. Оси привязаны к стенам секций, а не к точкам на
// спутниковом слое. Степень выступа и мелкие размеры оценены по фотографиям.
const houses=new Set([
  '230723033','230732700','224479934','224479940','224479945','230732699',
  '224365076','224329020','230709241','402596265','224884408','222843322'
]);

function door(at,width,bottom,paint,komm){
  return {at,width,height:2.04,bottom,paint,komm,canopy:'slab',steps:true};
}

// № 9. На одну лестничную клетку приходятся две узкие полосы остекления.
// Основная дверь в светлом тамбуре. Рядом на той же площадке служебная.
function pairs(f,len){
  const offset=1.47/len;
  f.entries=f.entries.flatMap(e=>[
    door(e.at-offset,1.31,.408,'#893d37','vestibule'),
    door(e.at+offset,1.31,.408,'#8a3e38','service')
  ]);
}

// Входы высокого цоколя и окна между этажами должны делить одну ось.
// Козырёк находится ниже первого окна и выше всей дверной коробки.
function clearance(f,len){
  for(const [j,row] of f.windows.entries()){
    const low=f.sills[j];
    if(low<.65||low>3.8||!row.length)continue;
    const width=f.widths?.[j]??f.windowWidth??1.3;
    for(const e of f.entries){
      const head=e.bottom+e.height;
      const gap=e.komm==='transom'?.88:e.komm==='gable'?.74:.51;
      for(let i=0;i<row.length;i++){
        const d=(row[i]-e.at)*len;
        if(Math.abs(d)>e.width*.5+width*.5+.49)continue;
        if(low>=head-.07&&low<head+gap){
          const correction=Math.max(0,head+gap-f.sills[j]);
          f.sills[j]+=correction;
          if(correction&&f.heights?.[j])f.heights[j]=Math.max(.54,f.heights[j]-correction*.46);
        }else if(low<head-.07&&Math.abs(d)>.4){
          // Низкие окна у площадок выходят сбоку от коробки.
          const target=e.width*.5+width*.5+.536;
          if(Math.abs(d)<target)row[i]=e.at+Math.sign(d)*target/len;
        }
      }
    }
  }
}

function appearance(no,wing,edge,e,j){
  const insert=wing===1||wing===3;
  // Плоские плиты над входами у арок, продольное крыльцо с синим
  // ограждением в 2/3 и короткий марш в торце 2/5 на дворовых панорамах.
  if(no==='2'&&wing===1&&edge===2)return ['cheeks','#664a3d',.835];
  if(no==='2'&&wing===3&&edge===2)return ['side','#483f39',1.16];
  if(no==='2'&&wing===3&&edge===4)return ['office','#deded8',.61];
  if(no==='6'&&wing===4&&e.at>.75)return ['gable','#632f27',.43];
  if(no==='6'&&wing===3&&edge===6)return ['red','#694638',.74];
  if(no==='6'&&wing===1&&edge===2)return ['cheeks','#6a473b',.91];
  if(insert&&e.bottom>.97)return ['high','#58463b'];
  if(insert)return ['shop','#664638'];
  if(no==='8')return ['transom','#613c30'];
  if(no==='1'||no==='15')return ['brick','#553b2f'];
  if(no==='2'&&wing===4)return ['steel','#674637'];
  if(no==='12'&&wing===2)return ['board','#573d30'];
  return ['concrete',['#5b4036','#684a3c','#4b4140','#64443a'][(wing+j+edge)%4]];
}

// Арки в 2/5 и 6/3. После поворота корпуса знак «справа от двери»
// меняет грань вставки. Координаты торцов, стен и прохода берём из
// одного и того же сечения, в том числе у непараллельных фасадов.
function passage(w,inner,outer,u,v){
  const f=w.profile.edgeFaces,o=w.outline;
  const {width,height}=f.find(face=>face.passages?.length).passages[0];
  for(const face of f){
    delete face.passages;
    delete face.komm.portal;
  }
  const cut=(i,at)=>{
    const a=o[i],q=o[(i+1)%o.length],face=f[i];
    const length=Math.hypot(q[0]-a[0],q[1]-a[1]);
    face.passages=[{at,width,height}];
    face.komm.portal=true;
    for(const [j,row]of face.windows.entries())if(face.sills[j]<height+.19){
      face.windows[j]=row.filter(x=>Math.abs(x-at)*length>width*.5+face.widths[j]*.5+.07);
    }
    for(const b of face.apartmentBays||[])if(b.base<height+.19&&Math.abs(b.at-at)*length<(width+b.width)*.5){
      b.height-=height+.19-b.base;
      b.base=height+.19;
    }
    return [-1,1].map(sign=>a.map((x,k)=>x+(q[k]-x)*(at+sign*width*.5/length)));
  };
  const [a,b]=cut(inner,u),[c,d]=cut(outer,v);
  w.passages=[{ends:[[a,b],[d,c]],height}];
  w.collision=[[b,...o.slice(inner+1,outer+1),c],[d,...o.slice(outer+1),...o.slice(0,inner+1),a]];
}

function cornerArch(w,no){
  const f=w.profile.edgeFaces;
  const lower=(face,x,width=1.32)=>{
    face.windows.push([x]);face.widths.push(width);
    face.sills.push(1.42);face.heights.push(1.39);
  };
  if(no==='2'){
    // Из двора справа от бетонного крыльца, под северным крылом.
    passage(w,1,6,.39,.856);
    lower(f[1],.855,1.24);
    lower(f[3],.578,1.12);
    lower(f[5],.191,1.55);
  }else if(f.length===6){
    // 6/5. Проезд вплотную к торцу более низкого корпуса.
    passage(w,1,5,.20,.86);
    lower(f[1],.48,1.19);
    f[5].cladding[0].splice(0,2,.739,.981);
  }else{
    // В 6/3 с улицы проезд под лоджией, между красным козырьком
    // и синим цоколем. Коммерческая дверь смещена к соседней секции.
    const front=f[6],corner=f[5];
    const moved=corner.apartmentBays.filter(b=>b.at>.6);
    corner.apartmentBays=corner.apartmentBays.filter(b=>b.at<.6);
    front.apartmentBays=moved.map(b=>({...b,at:.646}));
    for(const [j,row]of front.windows.entries()){
      front.windows[j]=row.flatMap(x=>x<.4?[.116,.342]:x<.6?[.906]:[]);
    }
    front.entries[0].at=.906;
    front.entries[0].width=1.28;
    front.signs[0][0]=.906;
    front.signs[0][3]=2.029;
    corner.cladding=[...(corner.cladding||[]),[0,.306,.15,3.049,'#36547f']];
    lower(corner,.72,1.61);
    passage(w,1,6,.338,.646);
    lower(f[1],.573,1.05);
  }
}

// На № 6 проезды располагаются под повышенными вставками, почти у
// их стыков с пятиэтажными секциями. Переносим двусторонний шов по
// существующему периметру. Сохраняем оси дверей и окон соседних домов.
function moveJoint(w,corner,first,last,cut){
  const o=w.outline;
  const between=(i,j)=>o[i].map((x,k)=>x+(o[j][k]-x)*cut);
  for(const i of [1,3]){
    const f=w.profile.edgeFaces[i],a=o[i],b=o[(i+1)%4];
    const length=Math.hypot(a[0]-b[0],a[1]-b[1])*(1-cut);
    const local=x=>(x-(i===first?cut:0))/(1-cut);
    const within=(x,w)=>Math.min(x,1-x)*length>w*.5+.043;
    f.windows=f.windows.map((row,j)=>row.map(local).filter(x=>within(x,f.widths[j])));
    f.apartmentBays=f.apartmentBays.map(b=>({...b,at:local(b.at)})).filter(b=>within(b.at,b.width));
    for(const e of f.entries||[])e.at=local(e.at);
    if(f.joints)f.joints.u=f.joints.u.map(local).filter(x=>within(x,.045));
    for(const s of f.signs||[])s[0]=Math.max(1.12/length,local(s[0]));
  }
  o[first]=corner.outline[0]=between(first,(first+1)%4);
  o[last]=corner.outline[1]=between(last,(last+3)%4);
}

export function applyKommunistEntries(house){
  if(!houses.has(house.id))return;
  const no=house.address.split(', ')[1];
  if(no==='6'){
    const [north,northAngle,centre,southAngle]=house.wings;
    moveJoint(north,northAngle,1,0,.0691);
    moveJoint(centre,southAngle,3,2,.05);
  }
  for(const [i,w]of house.wings.entries()){
    if(no==='2'&&i===1||no==='6'&&(i===1||i===3))cornerArch(w,no);
    // В 12/5 под окнами почты сплошной цоколь. Вместе с ложным
    // проёмом убираем и разрез в контуре для пешеходов.
    if(no==='12'&&i===1){
      delete w.passages;
      delete w.collision;
      for(const f of w.profile.edgeFaces)delete f.passages;
    }
    for(const [k,f]of w.profile.edgeFaces.entries()){
      if(!f)continue;
      const a=w.outline[k],b=w.outline[(k+1)%w.outline.length];
      const len=Math.hypot(b[0]-a[0],b[1]-a[1]);
      if(no==='12'&&i===1&&k===4){
        f.entries=[door(.555,1.36,.155,'#efede5','post')];
      }else if(no==='12А'){
        // Пилоны лестничных клеток над проездом во двор. С другой
        // стороны три входа под лоджиями, включая банк по центру.
        if(k===0)f.entries=[.26,.74].map(p=>door(p,1.24,.56,'#5f3930','gable'));
        if(k===2)f.entries=[door(.115,1.36,.49,'#ded8d0','south'),
          door(.5,1.48,.44,'#ebe7df','bank'),door(.885,1.32,.43,'#5c615c','north')];
      }else if(!f.entries?.length)continue;
      else if(no==='9')pairs(f,len);
      else f.entries=f.entries.map((e,j)=>{
        const [komm,paint,bottom=e.bottom]=appearance(no,i,k,e,j);
        const entry={...e,paint,bottom,komm,canopy:'slab'};
        if(no==='12'&&i===3&&k===4)entry.fascia='#9e3640';
        return entry;
      });
      if(no==='12'&&i===2&&k===3){
        f.entries.push(door(.982,1.34,.935,'#804637','corner'));
      }
      if(f.entries?.length)clearance(f,len);
    }
  }
}
