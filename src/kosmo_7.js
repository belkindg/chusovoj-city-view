// Космонавтов, 7 и 7А. Входящие углы и повороты у дворов сохранены.
// Фасад с проезда, Google G7-n-zCpDCD6apfNcnQ2qA и CFic64k4Ofiyo32Oj5V65Q.
// У дома 7 на нижней стороне склона видны пять жилых рядов НАД
// нежилым цоколем. На верхней стороне тот же уровень ушёл в склон.
import { Color } from 'three';

const chalk='#cdc8be',grout='#c4bfb4',grey='#a8a399',iron='#66655d',brick='#964733';
const loggias={
  // Каждая длинная группа состоит из двух примыкающих лоджий.
  5:{bays:[5.48,9.41,20.26,24.19,34.57,38.50],width:3.884,
    windows:[1.676,12.986,16.742,27.726,31.105,41.75],bay:[43.782,1.724],
    shops:[1.676,5.48,9.41,12.986,16.742,24.19,27.726,31.105,34.57,38.50,41.75],
    panes:['WGWGW','WAAGW','WGWYT','WTWGT','AGFYT','WWGWG']},
  9:{bays:[8.53,11.984,22.6,26.049,33.031,36.484,47.317],width:3.404,
    windows:[5.162,15.60,19.024,29.502,40.01,43.635],bay:[1.671,2.571],
    shops:[1.73,5.124],panes:['GGWWW','GTOAW','WWGWW','YWWWG','WWWWA','GWWWW','TWWAG']}
};

function upperWall(f,rise){
  f.sills=f.sills.map(y=>y+rise);
  for(const b of f.apartmentBays||[])b.base+=rise;
  if(f.joints)f.joints.y=[.683+rise,...f.joints.y.map(y=>y+rise)];
  if(rise>2.1&&f.entries?.length){
    // Окна технического этажа между входами, на оси лестницы окно
    // остаётся над дверью. Сами ступени привязаны к старым подходам.
    f.windows.push(f.windows[0],f.entries.map(e=>e.at));
    f.sills.push(1.802,3.114);
    f.heights.push(.606,1.634);
    f.widths.push(1.126,1.221);
  }
}
function pairedFace(f,side,rise,length,finishDeck){
  const plan=loggias[side],shoulder=side===6||side===8;
  const bay=shoulder?[length*.5,length-.237]:plan?.bay;
  const rooms=plan?.windows||(side===7?[2.283,5.798]:[]);
  const shops=plan?.shops||(side===7?[1.231,4.053,6.874]:[length*.5]);
  const low=.662+rise,full=side===5||side===6;
  const awning=side===9?6.862:length;
  f.windows=[];f.widths=[];f.sills=[];f.heights=[];f.apartmentBays=[];
  f.trimMode='plain';
  const lights=[];
  const row=(axis,sill,height,width,view)=>{
    if(!axis.length)return;
    f.windows.push(axis.map(u=>u/length));
    f.widths.push(width);f.sills.push(sill);f.heights.push(height);
    lights.push(axis.map((_,k)=>view(k)));
  };
  row(shops,full?.611:.288,full?1.926:1.306,
    shops.map((u,k)=>Math.min(shoulder?length-.611:side===7?1.89:2.057,2*u-.333,2*(length-u)-.352)),
    k=>({transom:true,panes:shoulder?2:3,frame:(side===5&&k<6)?'#d7d6cf':'#87755e'}));
  const joints=[];
  for(let j=0;j<5;j++){
    const y=low+j*2.86;
    row(rooms,y+.706,1.423,1.29,k=>({transom:false,frame:(3*j+k)%11===5?'#706051':'#dbd9d2'}));
    if(bay)row([bay[0]],y+.779,1.36,bay[1]-.224,
      ()=>({panes:bay[1]>1.967?3:2,frame:j===1?'#84745f':'#cecdc8'}));
    if(plan)for(const [k,x] of plan.bays.entries()){
      const b={at:x/length,width:plan.width,base:y+.037,height:2.658,depth:.842,
        inset:.538,access:true,sideWall:.128,sidePaint:'#b7b2a8',slab:'#b3afa7'};
      finishDeck(b,plan.panes[k][j],side===5?'#b5b4aa':'#b7b4ae',4);
      if(j===4)b.cover='canopy';
      f.apartmentBays.push(b);
    }
    joints.push(y,y+2.254);
  }
  f.joints={y:joints,u:rooms.flatMap(x=>[(x-.728)/length,(x+.728)/length]),color:grout,width:.044};
  f.foundation='#8d8a81';
  f.cladding=[[0,awning/length,.161,low-.044,'#afa99b']];
  if(side===5){
    f.entries=[{at:21.46/length,paint:'#575850',width:1.684,height:2.139,bottom:.29,
      steps:true,run:1.214,tread:.265}];
  }
  const columns=[];
  // На углу витрины разделены толстыми простенками из силикатного
  // кирпича. Под открытой частью навеса видны также их боковые грани.
  if(side===7)columns.push(.056,2.642,5.452,length-.059);
  if(side===9)columns.push(.067,3.427,6.659);
  if(side===5)columns.push(.128,3.687,7.445,11.337,14.892,18.726,22.696,26.22,29.486,32.773,36.524,40.137,43.519);
  f.survey={detail:front,side,lights,awning,columns,bay,low};
}

function front(frame,face,m,holes,ground,simple){
  const {box,sheet,b}=frame.joinery,L=frame.length;
  const {side,low,awning,columns,bay}=face.survey;
  const p=frame.point;
  const plan=loggias[side],lip=side===5?1.166:.807;
  if(simple)sheet(0,awning,0,low-.014,.026,grey);
  box(0,awning,low-.322,low-.141,.018,lip,grey);
  box(0,awning,low-.147,low-.054,.016,lip+.041,iron);
  for(const u of columns){
    const wide=side===7||side===9||side===5&&u>27;
    const radius=wide?.266:.193;
    const [x,base,z]=p(u,0,lip);
    const bottom=simple?-1.811:Math.min(.11,ground.heightAt(x,z)-base-.122);
    const depth=wide?lip-.095:.37;
    box(u-radius,u+radius,bottom,low-.195,-.033,depth,'#a39f95');
    if(!simple)for(let y=bottom+.172;y<low-.336;y+=.177)
      sheet(u-radius,u+radius,y,y+.016,depth+.008,'#88877e');
  }
  if(bay){
    const [x,w]=bay;
    for(let j=0;j<5;j++){
      const y=low+2.86*j,cap=j===0&&side===6;
      const sill=cap?'#918d80':brick;
      sheet(x-w/2,x+w/2,y+.011,y+.737,.046,sill);
      sheet(x-w/2,x+w/2,y+2.171,y+2.817,.046,sill);
      box(x-w/2,x+w/2,y-.056,y+.046,.026,.144,'#9c978f');
    }
    for(const u of [x-w*.5,x+w*.5])box(u-.128,u+.128,low-.047,m.eave,-.028,.169,'#b9b2a8');
  }
  if(plan)for(const [k,x]of plan.bays.entries()){
    const w=plan.width*.5;
    box(x-w-.048,x+w+.048,m.eave-.055,m.eave+.043,-.165,1.117,'#5a544b');
    if(simple)continue;
    for(const t of [x-w,x+w])box(t-.061,t+.061,low,m.eave,.028,.892,grey);
    for(let j=0;j<5;j++)sheet(x-w,x+w,low+2.86*j-.092,low+2.86*j+.04,.909,grout);
  }
  if(side===5){
    const x=face.entries[0].at*L, paint=new Color('#703d3b');
    for(const a of [x-1.421,x+1.421]){
      box(a-.053,a+.053,-.519,2.763,1.845,1.958,'#34806b');
      b.quad(p(a,2.659,.29),p(a,2.659,2.052),p(x,3.004,2.052),p(x,3.004,.29),paint);
      b.quad(p(a,2.602,2.052),p(a,2.659,2.052),p(x,3.004,2.052),p(x,2.947,2.052),paint);
    }
  }
  if(simple)return;
  for(const h of holes){
    if(h.kind!=='window'||h.row!==0)continue;
    const {u,half,bottom:y,top:t}=h;
    if(side!==5||u>27){
      for(let x=u-half+.157;x<u+half-.051;x+=.165)
        sheet(x-.011,x+.011,y+.04,t-.052,.055,'#625b51');
      for(const k of [.165,.672])sheet(u-half,u+half,y+k,y+k+.023,.058,'#625b51');
    }
  }
}

// Под арматурой лоджий во дворе и на длинном восточном крыле
// видны светлые и охристые плиты, а не красные вставки угла.
function court(f,i){
  if(!f.apartmentBays?.length)return;
  const lights=f.windows.map((row,j)=>row.map((t,k)=>({
    frame:(j*7+k)%13===1?'#917f69':'#dad8d0',
    transom:!!f.entries?.some(e=>Math.abs(e.at-t)<.002)&&f.heights[j]>1.41
  })));
  f.survey={lights};
  for(const [k,b] of f.apartmentBays.entries()){
    b.paint=b.panel==='solid'?'#a49581':k%3?'#c9c8c0':'#b7b5a8';
    b.sideWall=.125;b.sidePaint='#aba394';b.apron=k%2?'slab':'siding';
    b.panes=b.width>4?6:4;
    if(b.panel==='glazed'&&k%7===2){b.frame='#8d785f';b.transom=true}
  }
}

export function houseSeven(wing,number,finishDeck){
  const m=wing.profile,main=number==='7';
  if(main){
    // Секции соответствуют первым вершинам их существующих контуров.
    m.sectionEaves={1:18.271,7:16.986};
    // Ряды вентиляционных шахт расположены над входными осями.
    for(const b of wing.extras){
      const [x,,z]=b.at;
      if(x<-835)b.at[1]+=2.801;
      else if(z<1802)b.at[1]+=1.516;
    }
  }
  m.wall=main?'#b7afa1':'#aba597';
  for(const [i,f]of m.edgeFaces.entries()){
    const [x,z]=wing.outline[i],[u,v]=wing.outline[(i+1)%wing.outline.length];
    const length=Math.hypot(u-x,v-z);
    if(main&&i>=5&&i<=9){
      pairedFace(f,i,i<7?2.801:1.516,length,finishDeck);
    }else{
      if(main&&i===1)upperWall(f,2.801);
      if(main&&i===0)upperWall(f,1.516);
      court(f,i);
    }
  }
}
