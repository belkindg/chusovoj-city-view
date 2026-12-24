// Космонавтов, 3 и 3А. Наружная отделка со двора по фотографии
// https://t.me/chusovoynovosti/8304 от 17.10.2024. Оба фасада с входами
// обращены на запад-северо-запад. У каждого два нумерованных подъезда
// по карточкам домов на Яндекс Картах. Интервалы внутри цветных полей
// и устройство козырьков восстановлены приблизительно.
export const frontAxes3=[.25,.75];
function panels(f,face,m,holes,ground,simple){
  const {sheet,box}=f.joinery,L=f.length;
  if(simple){
    for(const [a,b,c]of face.zones)sheet(a*L,b*L,.35,m.eave,.008,c);
  }
  const base=face.foundation;
  sheet(0,L,.063,.456,.028,base);
  if(face.survey.end)return;
  const {xs,widths}=face.survey;
  // На нижних двух этажах вставки под окнами тёмные. На трёх
  // верхних этажах чередуются оттенки серого, жёлтого и слоновой кости.
  for(const [i,t]of xs.entries()){
    const x=t*L,w=widths[i]/2;
    const zone=face.zones.find(([a,b])=>t>=a&&t<b);
    const upper=zone[2]==='#e2c862'?'#ecdd9e':
      zone[2]==='#ede7d8'?'#c0bcb2':'#e9dcbf';
    let lo=.435;
    for(let j=0;j<5;j++){
      const y=1.293+j*2.862;
      const color=j<2?'#997262':upper;
      sheet(x-w-.012,x+w+.012,lo,y-.019,.019,color);
      lo=y+1.487;
    }
  }
  if(!face.entries.length)return;
  for(const e of face.entries){
    const x=e.at*L;
    if(simple){box(x-1.28,x+1.28,2.722,2.884,.019,1.412,'#5a5e5b');continue}
    box(x-1.212,x+1.212,2.787,2.892,.014,1.657,'#464d50');
    box(x-1.238,x+1.238,2.868,2.937,.026,1.702,'#797d7d');
    for(const side of [-1,1]){
      const u=x+side*1.081;
      const [a,b,c]=f.point(u,0,1.425);
      box(u-.05,u+.05,ground.heightAt(a,c)-b-.087,2.794,1.35,1.45,'#494e4c');
    }
  }
}
export function houseThree(wing,number){
  const m=wing.profile,green=number==='3А';
  const accent=green?'#4d9f71':'#de6548';
  const light='#ede7d8',gold='#e2c862';
  for(const [i,f] of m.edgeFaces.entries()){
    const end=i%2===0;
    f.survey={end,detail:panels};
    f.foundation='#6b6860';
    if(end)continue;
    f.zones=[[0,6/28,light],[6/28,10/28,accent],[10/28,14/28,gold],
      [14/28,17/28,light],[17/28,20/28,gold],[20/28,24/28,accent],[24/28,1,light]];
    const entry=i===3;
    const xs=Array.from({length:28},(_,j)=>(j+.5)/28);
    const third=xs.map((t,j)=>[1,2,5,6,8,11,12,15,16,19,21,24,26].includes(j));
    const widths=xs.map((t,j)=>{
      if(entry&&frontAxes3.some(u=>Math.abs(t-u)<.023))return 1.187;
      return third[j]?2.112:1.302;
    });
    f.survey.xs=xs;f.survey.widths=widths;
    f.survey.lights=[];
    f.windows=[];f.sills=[];f.heights=[];f.widths=[];
    f.cladding=[];
    for(let k=0;k<5;k++){
      f.windows.push(xs);
      f.sills.push(1.293+k*2.862);f.heights.push(1.479);f.widths.push(widths);
      f.survey.lights.push(widths.map(w=>({sashes:w>1.8?[.69,.78,.69]:[.66,.69],
        transom:false,frame:'#ebeae4'})));
    }
    if(entry){
      const template=f.entries[0];
      f.entries=frontAxes3.map(at=>({...template,at,width:1.418,paint:'#424745',
        bottom:.432,height:2.09,canopyColor:'#494e4c'}));
      f.survey.hasAddress=true;
      f.signs=[[.0351,2.907,'Космонавтов, '+number,1.679,.299,'#265179','#ebede9',.084]];
      for(let k=0;k<4;k++){
        f.windows.push(frontAxes3);f.sills.push(3.262+2.862*k);
        f.widths.push(1.192);f.heights.push(1.918);
        f.survey.lights.push(frontAxes3.map(()=>({panes:1,transom:true,frame:'#e9eae7'})));
      }
    }
  }
}
