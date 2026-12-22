// Чайковского, 17Б. Точка обзора у поворота Юности и вид с Чайковского.
// GSV, май 2019 — погрузка и форма витрин. Яндекс, август 2025 — фризы,
// вывески, стальные панели и три окна в светлом поясе с запада.
export function yunostiShop(p,outline){
  const scarlet='#ba392b', warm='#ecebe4', zinc='#afb0b2';
  p.wall=zinc;
  p.roof='#686360';
  for(const [i,f] of p.edgeFaces.entries()){
    const [x,z]=outline[i],[a,b]=outline[(i+1)%outline.length];
    const n=Math.max(1,Math.round(Math.hypot(x-a,z-b)/3.95));
    f.windows=[];f.widths=[];f.heights=[];f.sills=[];
    f.entries=[];f.signs=[];
    f.bands=[[7.12,1.93,.072,scarlet],[8.97,.088,.117,'#782f2b']];
    f.joints={u:Array.from({length:n-1},(_,k)=>(k+1)/n),
      y:[1.3,2.4,3.44,4.56,5.33,6.18,7.08],color:'#888d94'};
    const row=(axes,y,w,h)=>{
      f.windows.push(axes);f.sills.push(y);f.widths.push(w);f.heights.push(h);
    };
    const door=(u,w,h,color,steps=true)=>f.entries.push({at:u,bottom:steps ? .36 : .16,
      width:w,height:h,paint:color,steps});
    const label=(u,y,txt,w,h,bg,fg)=>f.signs.push([u,y,txt,w,h,bg,fg]);
    if(i===0){
      // Широкая витрина занимает только часть северной стены, до служебной двери.
      row([.049,.143,.237,.331,.425],.46,2.28,2.82);
      row([.63,.82],4.38,1.57,.95);
      door(.676,1.24,2.22,'#b3b3b0');
      f.cladding=[[0,.484,3.35,5.31,'#a12d24']];
      f.awnings=[[0,.487,scarlet,.46],[.639,.713,'#bab9b0',.75]];
      label(.237,6.22,'ОФИСМАГ',7.49,1.59,warm,'#ac3026');
      label(.082,6.53,'ЦИФРОВОЙ',3.48,.62,warm,'#ac3026');
      label(.082,5.88,'ГИПЕРМАРКЕТ',3.48,.67,warm,'#ac3026');
      label(.719,6.23,'СЕРВИСНЫЙ ЦЕНТР',9.56,1.53,'#56788c','#e4edf2');
    }else if(i===1){
      row([.238,.686],5.81,1.64,.91);
      door(.207,2.45,2.7,'#787879',false);
      door(.432,1.09,2.32,'#a19c92',false);
    }else if(i===5){
      // Угловое остекление и основной вход обращены к Чайковского.
      row([.534,.61,.686,.762,.838,.971],.47,2.32,2.81);
      row([.084,.409,.889],6.04,1.8,1.02);
      row([.084],1.52,1.4,.9);
      door(.907,1.81,2.35,'#465e60');
      f.cladding=[[.493,1,3.35,5.31,scarlet],[.493,1,5.32,7.11,warm]];
      f.awnings=[[.49,1,scarlet,.39]];
      label(.884,4.35,'СДЭК',3.8,1.04,'#ae3228',warm);
      label(.657,4.36,'САНТЕХНИКА',6.12,.93,'#ae3228',warm);
      label(.971,3.99,'17Б',1.1,.46,'#275486',warm);
    }
    if(i===4)f.bands=[[7.99,1.06,.048,scarlet]];
  }
}
