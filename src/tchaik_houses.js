import {Color} from 'three';

// The long elevations are in OSM edge order (right to left when seen from
// outside). A stack is written from floor 2 upwards. '-' keeps the finish
// where leaves or another block hide the balcony on the panoramas.
// Street views: Yandex 15 Aug 2025. Court views: the Street View links in
// east_addresses. All dimensions here and in the shop returns are in metres.
const pitch=2.79;
const white='#edece7',zinc='#9ca5a4',wood='#755541',iron='#4f473e';
const stackColours={
  W:[white,white,'siding'], S:['#c4c6bc','#dddcd2','sheet'], C:['#a3acaa',wood,'ribbed'],
  D:['#695c50','#5e4c43','ribbed'], R:['#965437',wood,'sheet'], T:['#5e7565',wood,'ribbed'],
  Y:['#d2b995','#735947','sheet'], K:['#877465','#69554b','slab'],
  B:['#397c90','#deddd3','siding'], N:['#445a86','#dedbcc','sheet'],
  // The corresponding open versions have a cap rail and no top glazing.
  w:[white], s:[zinc], t:['#599381'], d:['#796959'], b:['#5d889c'], o:['#665950']
};
const street={
  Ч4: ['-WWs','-WsT','-dWW','-SCb','----','-WWS','-Ssd','-WtD'],
  Ч6: ['CtRW','STRD','RRDW','CYwY','CWWs','WCSW','----','---W'],
  Ч8: ['----','----','----','--W-','----','----','--WS','WW--'],
  Ч10:['WCoS'], Ч12:['WdSW','WWWo','sWdW','----','----','----','---W'],
  Ч12А:['----','BWWW','swtN'], Ч14:['----','-SWW','-WSS','-WWo','-WBo','-WWs','-SCd','-WSW'],
  Ч14А:['----','----','-WW-','-SSW'], Ч16:['WWWW'], Ч16А:['WSWW'],
  Ч18:['----','----','WWwW','-SdW'], Ч20:['----','----','----','----','----','---S','--s-','WWSW'],
  Ч24:['-WDW','WWtW','WWWW','WSCW'], Ч28:['----','----','----','-WDs']
};
const court={
  Ч4А:['----','----','WWSS','----'], Ч8:['DoDD','sDdo'], Ч10:['WsdC','CWW-','WWdW'],
  Ч10А:['----','CSWs'], Ч14:['WWdd','dWWC','--Sd','----']
};
const walls={
  Ч4:['#b4a58e','#607571'], Ч4А:['#b5a99f'], Ч4Б:['#b6a391'],
  Ч6:['#ce9e81'], Ч6А:['#b5a399'], Ч6Б:['#be906d'],
  Ч8:['#b4a392','#974039'], Ч8А:['#bcae9d'], Ч10:['#b4a792'], Ч10А:['#bbad9d'],
  Ч12:['#b29c89'], Ч12А:['#b8ab97'], Ч14:['#b3a492'], Ч14А:['#b8a999'],
  Ч16:['#c2ac9d'], Ч16А:['#c7a88b'], Ч18:['#b6a68d'], Ч20:['#bbab96'],
  Ч20А:['#c58566'], Ч22:['#b5a492'], Ч22А:['#cc9378'], Ч24:['#b8aa96'],
  Ч26:['#d99b43'], Ч26А:['#c7b6a4'], Ч28:['#b7a993']
};
const isPanel=k=>['Ч6А','Ч6Б','Ч20А','Ч26'].includes(k);
export function clearWindows(face){
  face.windows=[]; face.sills=[]; face.widths=[]; face.heights=[];
}
export function lights(face,xs,sill,width=1.32,height=1.43){
  if(!xs.length)return;
  face.windows.push(xs); face.sills.push(sill); face.widths.push(width); face.heights.push(height);
}

function deck(bay,code,at,w,floor){
  const panel=stackColours[code];
  const depth=w>4?1.12:1.02;
  Object.assign(bay,{at,width:w,depth,panes:w>4?7:w>3.3?5:4,
    railHeight:.91,header:.104,frameWidth:.05});
  if(!panel){
    bay.apron=bay.panel==='glazed'?'siding':'sheet';
    return;
  }
  const [paint,frame,apron]=panel,closed=!!frame;
  Object.assign(bay,{paint,frame:frame||iron,metalRail:!closed,
    panel:closed?'glazed':code==='o'?'rail':'solid',apron:apron||'ribbed',
    glazing:frame===wood?'#514e48':'#5c6c70',transom:closed&&frame!==white&&code!=='S',
    cover:floor===4&&closed?'awning':undefined,
    sashes:code==='W'&&w<=3.3?[.65,.88,.88,.65]:undefined});
}

// Keep the stairs and their walkable landings registered to the existing
// footways. There are two normal windows between opposite street stacks.
// On the entrance side the shared wall has paired triple lights, except
// where the corner flats actually have balconies (e.g. the west end of 10).
function axes(key,n,yard,pattern){
  const bays=[],windows=[];
  const put=(s,v,wide=false)=>windows.push([(s+v)/n,wide?1.99:1.32]);
  const project=(s,v)=>bays.push((s+v)/n);
  for(let i=0;i<n;i++){
    if(pattern){
      if(yard){
        put(i,.079); project(i,.235); put(i,.721); put(i,.912,true);
      }else{
        put(i,.088,true); put(i,.273); project(i,.5); put(i,.727); put(i,.912,true);
      }
    }else if(!yard){
      for(const v of [.084,.418,.582,.916])put(i,v);
      project(i,.25); project(i,.75);
    }else{
      const left=i%2===0,right=!left;
      for(const sign of [-1,1]){
        const outer=sign<0?left:right;
        const v=.5+sign*(outer?.348:.304);
        const end=(i===0&&sign<0||i===n-1&&sign>0);
        if(outer&&!(end&&['Ч10','Ч10А','Ч16','Ч4А'].includes(key)))put(i,v,true);
        else project(i,v);
        put(i,.5+sign*(outer?.17:.146));
        if(!outer)put(i,.5+sign*.436);
      }
    }
  }
  return {bays,windows};
}

function longWall(face,key){
  const yard=!!face.servicePipe;
  const doors=face.entries.filter(e=>!e.shop),pattern=isPanel(key);
  const n=yard?doors.length:face.apartmentBays.length/(pattern?4:8);
  const original=face.apartmentBays,stacks=(yard?court:street)[key];
  const {windows,bays}=axes(key,n,yard,pattern);
  const levels=[[],[],[],[],[]],firstFloor=face.cladding?.map(([l,r])=>[l,r])||[];
  const shopWindows=face.windows.map((axis,i)=>[axis,face.sills[i],face.widths[i],face.heights[i]])
    .filter(([,y])=>y===1.04);
  const missing=(j,floor)=>floor===1&&!yard&&
    (key==='Ч4'||key==='Ч14'||key==='Ч18'&&j===bays.length-1||key==='Ч24'&&j===0);
  face.apartmentBays=[];
  for(let floor=0;floor<5;floor++){
    const row=levels[floor];
    row.push(...windows);
    for(const [j,u] of bays.entries()){
      if(!floor||missing(j,floor)){row.push([u,1.98]);continue;}
      const bay=original[j*4+floor-1];
      deck(bay,stacks?.[j]?.[floor-1],u,pattern?3.34:3.04,floor);
      face.apartmentBays.push(bay);
    }
  }
  clearWindows(face);
  for(let i=0;i<5;i++)for(const w of [1.32,1.98,1.99]){
    const xs=levels[i].filter(([u,width])=>width===w&&(i||!firstFloor.some(([l,r])=>u>=l-.019&&u<=r+.019))).map(a=>a[0]);
    lights(face,xs,1.45+i*pitch,w);
  }
  for(const row of shopWindows)lights(face,...row);
  if(yard){
    for(let i=0;i<4;i++)lights(face,doors.map(e=>e.at),2.986+i*pitch,1.19,1.98);
    for(const e of doors)Object.assign(e,{paint:'#533b34',width:1.13});
    face.servicePipe=2.81;
  }
  if(face.joints){
    const cells=n*(pattern?5:6);
    face.joints.u=Array.from({length:cells-1},(_,i)=>(i+1)/cells);
    face.joints.width=.041;
  }
  if(key==='Ч6'){
    face.zones=[[.246,.753,'#dbd3c9']];
    face.joints.color='#a9927d';
    face.joints.y=[3.36,6.17,8.94,11.73,14.53].flatMap(y=>[y-.51,y]);
  }
}

// A broad return shared by two rooms at 6А; the other projecting ends have
// a single balcony and a separate window, on opposite sides of the block.
function endWall(face,key,i){
  clearWindows(face);
  face.cladding=[];
  const north=i===0;
  const regular=['Ч8','Ч10','Ч12','Ч14','Ч10А','Ч12А'].includes(key)?[.306,.703]:[.3,.706];
  const wide=key==='Ч6А', reverse=key==='Ч26'?north:!north&&key!=='Ч20А';
  const [at,other]=reverse?[.622,.366]:[.372,.63];
  const colors={
    Ч6А:north?'WWSW':'----', Ч6Б:north?'WWSK':'----',
    Ч20А:north?'----':'WSoS', Ч26:north?'SWSW':'----'
  }[key];
  for(let j=0;j<5;j++){
    const y=1.45+j*pitch;
    if(!colors)lights(face,regular,y);
    else if(wide){
      if(!j){lights(face,[.638],y,1.93);lights(face,[.367],y,1.32);}
    }else{
      lights(face,[other],y,1.69);
      if(!j)lights(face,[at],y,1.91);
    }
    if(colors&&j)deck(face.apartmentBays[j-1],colors[j-1],wide?.504:at,wide?5.88:3.44,j);
  }
  if(key==='Ч26'){
    face.bands.push([14.32,.35,.045,'#e4dcc6']);
    face.zones=[[0,.018,'#e4dac3'],[.984,1,'#e4dac3']];
    face.joints.color='#c2893f';
  }
  if(key==='Ч6Б'||key==='Ч20А') face.joints.color=key==='Ч20А'?'#a7674d':'#aa7d60';
}

function sash(face,u,row,index,id){
  const height=face.heights[row],width=face.widths[row];
  if(height===1.98)return {sashes:[1],transom:false,frame:'#684b40',ajar:-1};
  if(height<1.12||face.sills[row]<1.31)return {
    panes:Math.max(1,Math.round(width/.86)),transom:height>1.8,frame:'#deddd8',ajar:-1
  };
  const slot=(Math.round(100*u)+11*row+7*index+id)%17,old=slot===0||slot===5||slot===13;
  return {frame:old?(slot===5?'#7c5441':'#a69a88'):slot%4?white:'#d6d2c9',
    transom:old,sashes:width>1.72?[.61,.73,.61]:slot%2?[.57,.77]:[.77,.57]};
}

export function houseDetails(key,model,edge,face,length){
  if(!walls[key])return;
  const [paint,cap]=walls[key];
  model.wall=paint;
  if(cap)model.roof=cap;
  if(length>20)longWall(face,key);
  else endWall(face,key,edge);
  face.survey={compact:true};
  // The address is printed on one small enamel plate by entranceDetails.
  face.signs=face.signs.filter(([,,label])=>label!==key.slice(1));
}

export function fitSashes(face,id){
  face.survey.lights=face.windows.map((r,i)=>r.map((u,j)=>sash(face,u,i,j,id)));
}

// Horizontal accents are laid only over the brick between openings.
// In particular there is just one central panel at 10. At 12 the three
// red courses return onto the long side, broken in the middle on the end.
function relief(f,face,key,i,simple){
  const {sheet}=f.joinery,L=f.length;
  const ten=key==='Ч10',twelve=key==='Ч12';
  const short=L<16;
  if(!(ten||twelve||key==='Ч10А'||key==='Ч12А'||key==='Ч14А'))return;
  if(short&&i===0&&ten||short&&i===2&&key==='Ч10А'){
    for(const h of [4.267,4.695,5.127])sheet(.36*L,.649*L,h,h+.262,.021,'#98583f');
    return;
  }
  if(!twelve&&!(short&&i===2&&(key==='Ч14А'||key==='Ч12А')))return;
  if(i===3)return;
  for(let level=short?1:0;level<=3;level++){
    const y=1.45+level*pitch;
    const gaps=[];
    if(short&&level>1)gaps.push([.319*L,.688*L]);
    if(!short&&!level)gaps.push([.133*L,.259*L]);
    for(const [j,xs] of face.windows.entries()){
      if(Math.abs(face.sills[j]-y)>.112)continue;
      const half=face.widths[j]*.5+.04;
      for(const u of xs)gaps.push([u*L-half,u*L+half]);
    }
    for(const bay of face.apartmentBays){
      if(Math.abs(bay.base+.74-y)>.073)continue;
      gaps.push([bay.at*L-1.09,bay.at*L+1.09]);
    }
    let last=.029;
    gaps.sort((a,b)=>a[0]-b[0]).push([L-.028,L]);
    for(const [a,b] of gaps){
      if(a>last+.118){
        if(simple)sheet(last,a,y+.123,y+1.328,.03,'#a46950');
        else for(const h of [y+.042,y+.534,y+1.028]){
          sheet(last,a,h,h+.334,.024,'#975a42');
          sheet(last,a,h+.161,h+.176,.028,'#ae8a77');
        }
      }
      last=Math.max(last,b);
    }
  }
}

function railings(f,u,half,y,t){
  const {b,sheet}=f.joinery,p=f.point;
  const a=u-half+.014,r=u+half-.014,shade=new Color('#c3bfb2');
  for(const x of [a,a+.147,u,r-.147,r])sheet(x-.013,x+.013,y,t,.131,'#beb9ae');
  for(const d of [y,y+.192,t-.165,t])sheet(a,r,d,d+.021,.134,'#beb9ae');
  for(const [x,v] of [[a,r],[r,a]])b.quad(p(x,y,.133),p(x,y+.034,.133),p(v,t,.133),p(v,t-.038,.133),shade);
}

export function housingTrim(key,i,f,face,model,holes,simple){
  const {box,sheet}=f.joinery,L=f.length;
  if(simple){
    // At distance retain the original two planes per balcony. The near
    // joinery includes the individual profiles, parapets and reflections.
    for(const [a,b,c] of face.zones||[])sheet(a*L,b*L,.37,model.eave-.206,.017,c);
    for(const [a,b,y,t,c] of face.cladding||[])sheet(a*L,b*L,y,t,.022,c);
    for(const [a,b,c,d] of face.awnings||[])sheet(a*L,b*L,2.854,3.339,d,c);
    if(key==='Ч12'&&i===1)for(const y of [1.51,4.3,7.09,9.88])sheet(0,L,y,y+1.29,.029,'#a87058');
    if(L<16)relief(f,face,key,i,true);
    for(const [j,xs] of face.windows.entries()){
      const w=face.widths[j]*.5,y=face.sills[j],t=y+face.heights[j];
      for(const u of xs)sheet(u*L-w,u*L+w,y,t,.079,'#46545a');
    }
    for(const {at,width,base:y,height,depth,paint,panel} of face.apartmentBays){
      const l=at*L-width*.5,r=l+width;
      sheet(l,r,y,y+.91,depth,paint);
      sheet(l,r,y+.91,y+height,panel==='glazed'?depth:.084,'#4c5b60');
    }
    for(const e of face.entries)sheet(e.at*L-e.width/2,e.at*L+e.width/2,e.bottom,e.bottom+e.height,.081,e.paint);
    return;
  }
  relief(f,face,key,i,false);
  if(!face.servicePipe)return;
  for(const hole of holes){
    if(hole.kind!=='window')continue;
    const {u,half,bottom:y,top:t}=hole;
    if(t-y>1.94&&face.entries.some(e=>!e.shop&&Math.abs(u-L*e.at)<.07)){
      // Brown wooden staircase glazing divided into four stacked lights.
      for(let j=1;j<4;j++){
        const a=y+j*(t-y)/4;
        sheet(u-half,u+half,a-.024,a+.024,-.064,'#684e40');
      }
    }else if(y<1.565&&y>1.4&&(
      key==='Ч8'||key==='Ч10'&&u>L*.66||key==='Ч10А'&&u>L*.4||
      key==='Ч12А'&&u<L*.44||key==='Ч14'&&u<L*.41
    ))railings(f,u,half,y,t);
  }
  const metal='#ae8b48';
  sheet(0,L,2.826,2.856,.178,metal);
  for(const x of [.294,L-.291]){
    box(x-.031,x+.031,.68,2.85,.068,.148,metal);
    box(x-.058,x+.058,.68,.778,.015,.18,'#795a37');
  }
}
