// Для участков без вида со двора восстанавливаем тип местного дома
// по уличному торцу, ширине сруба, стороне входа и виду кровли.
// Размеры проёмов и столярка здесь типовые, индивидуальные обмеры
// и опознанные по фото фасады заданы в west_gorodki_homes_catalog.
const choose=(list,n)=>list[(n>>>0)%list.length];
const stains=['#4b6058','#65868b','#67908c','#5d839e','#7e5942','#4b7965','#6c4e46','#688268'];
const cedar=['#5c493a','#665040','#795b43','#594936','#785f4e','#634e3f','#675449'];
const aged=['#676052','#796958','#82715c','#755d47','#726759','#665447'];
const white=['#efeada','#ede9dc','#d1e0d9','#e6e6da','#f4f0e8'];
const shades=['#e5c287','#92aba6','#cbc9ac','#a9b4aa','#d4b9a1','#c8c7be','#d7c49e'];
const hardware=['#7e6555','#475f66','#7b4d45','#416667','#39564f','#6a5848'];

export function ruralProfile(b,frames,street,seed){
  if(!b.wall||!b.roof||!b.finish||b.id==='vg693v864')return null;
  const run=b.ridge??frames.reduce((id,f,i)=>f.length>frames[id].length?i:id,0);
  const axis=frames[run],len=axis.length;
  const span=frames.length===4?frames[(run+1)%4].length:Math.min(14,len*.62);
  const long=len>14.66,slim=span<7.76,compact=len<9.4;
  const wood=b.finish==='log',board=b.finish==='boards',stone=!wood&&!board;
  const old=Boolean(b.archive);
  const roof=parseInt(b.roof.slice(1),16),r=roof>>16,g=(roof>>8)&255,d=roof&255;
  const metal=Math.max(r,g,d)-Math.min(r,g,d)>39||r+g+d>510;
  const block=b.kind==='block',renovated=metal&&!old;
  // У узких срубов со щипцом на улицу два или три близко поставленных
  // окна. У длинного фасада проёмы идут парами по обе стороны сеней.
  const windows=frames.map((f,i)=>{
    const front=i===street,entry=i===b.front;
    const sf=frames[street];
    const back=f.nx*sf.nx+f.nz*sf.nz<-.81;
    const eave=Math.abs(f.nx*axis.nx+f.nz*axis.nz)>.81;
    const q=seed>>>(3*i+1),width=f.length;
    const doors=entry?(Array.isArray(b.entries)?b.entries.length:b.entries??1):0;
    const available=width-doors*(block?2.34:2.08);
    if(front){
      if(!eave&&slim)return (wood?3:2)-(doors||q%4===1?1:0);
      const step=wood?choose([2.08,2.48,2.75],q):choose([2.63,2.94,3.15],q);
      return Math.max(1,Math.round(available/step));
    }
    if(!entry&&back&&width<8.48&&q%3===0)return 0;
    if(!entry&&!eave&&width<6.65)return q%3;
    const step=entry?3.46:back?4.32:3.65;
    return Math.max(0,Math.round(available/step)-(q%4===0?1:0));
  });
  // Для старых корпусов с однотонным шифером характерны тёмные стены.
  // Новые обшивки сочетаются с крупными рамами и открытой площадкой.
  let wall=b.wall,trim=b.trim??'#e8e4ce';
  if(wood&&!b.facade&&(old||!renovated&&seed%4!==1))wall=choose(cedar,seed>>>3);
  if(board&&old)wall=choose(aged,seed>>>5);
  if(board&&!b.facade&&!old&&!renovated&&seed%3===0)wall=choose(shades,seed>>>6);
  const classic=wood||board&&(!renovated||seed%5===1||block);
  let style='smooth';
  if(wood)style=choose(slim?['rail','carved','hood','shutters','rail','hood']:
    ['rail','carved','hood','hood','smooth'],seed>>>8);
  else if(classic)style=choose(['hood','rail','smooth','rail','shutters'],seed>>>11);
  else if(b.finish==='brick')style=choose(['smooth','bands','soldier'],seed>>>12);
  if(!b.facade&&(renovated&&!wood||seed%6<2))trim=choose(white,seed>>>14);
  const accent=classic?choose(stains,seed>>>17):b.doorColor??choose(hardware,seed>>>15);
  const doors=b.porchType==='veranda'?choose(['glass','veranda','veranda'],seed>>>2):
    b.porchType==='open'?'frame':renovated&&!wood&&seed%3!==0?'steel':
    block?choose(['frame','glass','steel'],seed>>>19):'plain';
  const vents=stone&&renovated&&seed%3!==0?[]:long&&(block||wood&&seed%3===1)?
    [.243+.035*(seed%3),.681+.038*(seed%3)]:[.343+.041*((seed>>>11)%8)];
  const width=classic?choose([.836,.909,1.025,1.18,1.257],seed>>>19):
    choose([1.141,1.357,1.472,1.617],seed>>>8);
  const height=classic?choose([1.102,1.241,1.322,1.411],seed>>>17):
    choose([1.189,1.348,1.452],seed>>>4);
  const sill=classic?.568+.039*((seed>>>13)%5):.667+.053*((seed>>>21)%4);
  const vertical=board&&(old||slim&&seed%3===2||compact&&seed%4===0);
  return {finish:b.finish,wall,trim,accent,style,doors,vertical,ridge:run,vents,
    windowWidth:width,windowHeight:height,sill,windows:b.windows??windows,
    attic:old&&b.attic==='twin'?'vent':b.attic,roofSections:b.roofSections};
}
