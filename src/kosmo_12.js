// Космонавтов, 12. Северный фасад, Яндекс 15.08.2025, вид вдоль улицы
// от 57.805566,58.279181 до 57.807074,58.279365. Положение восьми
// входов по домовой карточке 1535373679 приведено к контуру здания.
// У крайних подъездов дополнительные окна и более длинные секции.
// Южный фасад и восточный торец — панорамы Google, июль 2013.
export const doorAxes12=[12.27,29.43,44.065,58.70,73.33,87.97,102.61,119.76];

const chalk='#edece2', brick='#954635',grey='#9e978a', dark='#565451';
const northCodes=[
  'WOWG','-OWW','-OY-','-OY-','-W-G','-WW-','-OAW','-OWA',
  'WWGG','WWFA','OWWW','GTOF','-WWT','-GWW','-WWO','OWWG'
];
const southCodes=['WOWW','-WOT','OOYO','WWWW','OWWW','TTWO','-YAW','OWWW'];

function detail12(frame,face,model,holes,ground,simple){
  const {sheet,box}=frame.joinery,L=frame.length,{side}=face.survey;
  if(side===1||side===3){
    // Кладка фриза с двумя рядами кирпичных ромбов вокруг продухов.
    const band=14.302;
    sheet(0,L,13.877,band,.022,brick);
    box(0,L,15.107,15.208,-.048,.149,'#8f8e84');
    if(simple){
      sheet(0,L,band,15.113,.021,'#cab597');
      return;
    }
    for(let j=0;j<9;j++){
      const x=L*(j+.5)/9;
      for(const t of [x-.427,x+.427]){
        for(const h of [14.444,14.947]){
          sheet(t-.206,t+.206,h-.056,h+.056,.036,brick);
          sheet(t-.113,t+.113,h-.117,h-.056,.036,brick);
          sheet(t-.113,t+.113,h+.056,h+.117,.036,brick);
        }
      }
      for(const u of [x-.36,x+.36])sheet(u-.092,u+.092,14.646,14.767,.038,brick);
    }
    if(side===3){
      const x=face.entries[0].at*L;
      box(x-1.11,x+1.11,2.61,2.716,.03,.968,grey);
      box(x-1.13,x+1.13,2.703,2.808,.024,1.025,'#6d6973');
      for(const side of [-1,1]){
        const u=x+side*.947;
        const [sx,y,sz]=frame.point(u,0,.866);
        box(u-.039,u+.039,ground.heightAt(sx,sz)-y-.154,2.682,.813,.898,'#6c6569');
      }
    }
    return;
  }
  box(0,L,14.575,15.032,-.012,.126,brick);
  box(0,L,15.038,15.213,-.087,.266,dark);
  if(simple){
    sheet(0,L,.676,3.458,.023,'#ccc9c0');
    if(!side)for(const x of doorAxes12)sheet(x-1.6,x+1.6,3.486,14.576,.024,'#aaa89f');
    return;
  }
  if(side===2)return;
  for(let u=1.37;u<L;u+=3.63)box(u-.027,u+.026,3.047,3.236,.014,.136,'#7b7160');
  box(.184,L-.221,3.145,3.209,.066,.159,'#998553');
  for(const [j,e] of face.entries.entries()){
    const x=e.at*L;
    box(x-1.482,x+1.482,2.955,3.081,.03,1.207,'#858077');
    sheet(x-1.501,x+1.501,2.972,3.03,1.215,dark);
    box(x-.673,x+.673,2.463,2.906,.019,.068,'#d3cfc4');
    sheet(x-.599,x+.599,2.522,2.854,.074,'#495151');
    sheet(x-.037,x+.037,2.523,2.851,.079,'#dad4c8');
    for(let k=0;k<4;k++){
      const y=3.746+2.8*k;
      sheet(x-.588,x+.588,y+.679,y+.744,-.035,j===2||j===3?'#bdb9ad':chalk);
    }
    if(j%2===0){
      box(x-.962,x-.893,3.059,4.052,.101,.16,'#686459');
      box(x-1.042,x-.788,4.02,4.163,.043,.261,'#585854');
      sheet(x-1.006,x-.819,4.046,4.127,.267,'#e5dbc2');
    }
  }
}

function end12(f,i,finishDeck){
  f.survey={detail:detail12,side:i};
  f.foundation='#8c8985';
  f.joints={u:[.096,.218,.324,.496,.679,.812,.934],
    y:[3.39,5.565,6.161,8.32,8.924,11.12,11.685,13.89],color:'#d6c9b9',width:.052};
  f.cladding=[[0,1,14.277,15.109,'#d1b78d'],[0,1,.578,3.314,'#c8c5c0']];
  f.windows[f.windows.length-1]=Array.from({length:9},(_,k)=>(k+.5)/9);
  f.widths[f.windows.length-1]=.354;
  f.heights[f.windows.length-1]=.217;
  f.sills[f.windows.length-1]=14.595;
  for(const [j,b]of f.apartmentBays.entries()){
    finishDeck(b,(i===3?'TWWW':'GOGW')[j],'#853e35',5);
    if(j===3)b.cover='canopy';
  }
  if(i===3){
    f.entries[0].height=2.242;
    f.entries[0].paint='#807774';
    f.windows[0]=[.58];
    f.heights[0]=1.99;
    f.widths[0]=1.13;
    f.sills[0]=.702;
    f.signs=[[.846,2.405,'Космонавтов, 12',1.773,.319,'#375e80','#eeeae4',.094]];
  }
}

function axes12(front){
  const deck=[],light=[],triple=[],seams=[];
  if(front){
    const between=[22.115,36.751,51.386,66.015,80.65,95.281,109.917];
    deck.push(3.287);
    for(const x of between)deck.push(x-1.675,x+1.675);
    deck.push(128.743);
    for(const [j,x] of doorAxes12.entries()){
      for(const s of [-1,1]){
        light.push(x+s*2.842);
        seams.push(x+s*1.586,x+s*4.15);
        if(j===0||j===7){
          light.push(x+s*5.47);
          seams.push(x+s*6.91);
        }
      }
    }
    seams.push(...between);
  }else{
    // С обратной стороны четыре группы по два балкона за этаж.
    // В каждом промежутке между группами по шесть окон.
    for(const centre of [20.44,50.82,81.21,111.59]){
      deck.push(centre-4.488,centre+4.488);
      light.push(centre-1.402,centre+1.402);
      seams.push(centre);
    }
    for(const x of [2.9,6.101,9.298,12.47]){
      light.push(x,132.03-x);
      if(x===6.101)triple.push(x,132.03-x);
    }
    for(const centre of [35.63,66.015,96.4]){
      for(const s of [-1,1])for(const r of [1.5,4.501,7.522]){
        light.push(centre+s*r);
        if(r===1.5)triple.push(centre+s*r);
      }
      seams.push(centre,centre-3,centre+3,centre-6.19,centre+6.19);
    }
    for(const x of deck)seams.push(x-1.8,x+1.8);
  }
  return {deck,light,triple,seams};
}

export function house12(wing,finishDeck){
  const m=wing.profile;
  m.wall='#b89380';
  for(const [i,f] of m.edgeFaces.entries()){
    if(i%2){end12(f,i,finishDeck);continue}
    const front=i===0,L=132.03;
    const {deck,light,triple,seams}=axes12(front);
    f.joints={u:seams.map(x=>x/L),y:[3.412,5.681,6.234,8.481,9.034,11.281,11.834,14.081],width:.056,color:'#d3c1aa'};
    f.trimMode='plain';
    f.bands=[];
    f.foundation='#888680';
    f.cladding=[[0,1,.625,1.013,'#c3beb3'],[0,1,1.013,3.437,'#cecac2']];
    f.survey={detail:detail12,side:i,lights:[]};
    if(front){
      f.survey.hasAddress=true;
      f.signs=[[.0097,2.571,'12',.829,.375,'#315579','#f3f3ec',.089]];
      f.zones=doorAxes12.map(x=>[(x-1.594)/L,(x+1.594)/L,'#aca99f']);
      for(const x of deck)f.zones.push([(x-1.654)/L,(x+1.654)/L,'#b6b2a8']);
      f.entries.forEach((e,j)=>{
        e.at=doorAxes12[j]/L;
        e.paint=j===7?'#563a36':'#493836';
        e.height=2.027;
      });
      // У первого подъезда видна новая утеплённая полоса.
      f.cladding.push([.039,.0806,3.446,14.577,'#b1a36a']);
    }
    f.windows=[];f.widths=[];f.heights=[];f.sills=[];
    const topLights=light.sort((a,b)=>a-b);
    const axis=(xs,y,h,kind)=>{
      f.windows.push(xs.map(x=>x/L));
      f.sills.push(y);f.heights.push(h);
      f.widths.push(xs.map(x=>kind==='stairs'?1.317:triple.includes(x)||kind==='lower'&&deck.includes(x)?1.91:1.246));
      const widths=f.widths.at(-1);
      f.survey.lights.push(xs.map((x,k)=>kind==='stairs'?{panes:1,transom:true,frame:'#c5c3b9'}:
        {panes:widths[k]>1.74?3:2,frame:(k+f.windows.length)%13===3?'#907961':chalk,transom:kind==='lower'&&x<10}));
    };
    axis([...topLights,...deck].sort((a,b)=>a-b),1.355,1.462,'lower');
    for(let j=0;j<4;j++){
      axis(topLights,4.163+2.8*j,1.424,'rooms');
      if(front)axis(doorAxes12,3.746+2.8*j,2.058,'stairs');
    }
    const codes=front?northCodes:southCodes;
    const bays=[];
    for(let j=0;j<4;j++){
      const row=f.apartmentBays.filter(b=>Math.abs(b.base-3.61-2.8*j)<.12);
      row.sort((a,b)=>a.at-b.at);
      for(const [k,x] of deck.entries()){
        const b={...row[front?k:2*k],at:x/L,width:front?3.303:3.562};
        finishDeck(b,codes[k][j],'#833c30',4);
        if(j===3)b.cover='canopy';
        if(b.panel==='solid'&&b.metalRail){
          b.screen='#84382e';b.panel='rail';b.railHeight=.977;b.metalRail=false;
        }
        bays.push(b);
      }
    }
    f.apartmentBays=bays;
  }
}
