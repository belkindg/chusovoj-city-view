// Дом № 5. С улицы видно два участка кладки, с красным пологим
// скатом и серым парапетом. Стык на 55,6 % длины западной стены.
// По панорамам Google от поля — 4 ряда лоджий красной части и 5 серой,
// каждый от первого этажа. Торцевой орнамент снят со стороны № 7.
const red='#a34e3f',white='#d5c5a5',grey='#b7afa1';
function ornament(f,simple){
  const {box,sheet}=f.joinery,L=f.length;
  box(0,L,3.956,4.064,.109,.214,'#947952');
  // Два столбца соединённых квадратов и три смещённых средних.
  const ring=(x,y,size,d)=>{
    const l=x-size/2,r=x+size/2;
    for(const v of [y,y+size-.134])sheet(l,r,v,v+.134,d,white);
    for(const u of [l,r-.143])sheet(u,u+.143,y+.134,y+size-.134,d,white);
  };
  for(let j=0;j<3;j++){
    for(const x of [.341,.659])ring(x*L,5.112+2.965*j,2.707,.036);
    ring(.5*L,6.621+2.965*j,2.707,.043);
  }
  if(simple)return;
  for(let u=.585;u<L;u+=2.12)box(u-.026,u+.026,3.698,3.998,.013,.164,'#714f39');
  for(const y of [6.362,9.218,12.084,14.96])sheet(0,L,y,y+.107,.011,'#89574a');
}

function brickFace(frame,face,m,holes,ground,simple){
  const i=face.survey.side,{box,sheet}=frame.joinery,L=frame.length;
  if(i===0){ornament(frame,simple);return}
  const a=(i===1?0:.556)*L,b=(i===1?.444:1)*L;
  const u=i===1?b:a;
  if(simple)sheet(a,b,.562,m.eave,.021,red);
  box(u-.131,u+.131,.538,m.eave+.092,.012,.219,'#978375');
  if(i===1)return;
  for(let k=0;k<5;k++){
    const y=.726+2.86*k;
    sheet(a,b,y-.039,y+.061,.023,'#88483e');
    sheet(0,a,y-.024,y+.039,.023,'#978f7f');
  }
  // Сдвинутая плоскость перед лестничными узлами старого серого крыла.
  for(const t of [.11,.335,.554]){
    const x=L*t;
    box(x-.133,x+.133,.241,m.eave+.37,.006,.225,grey);
    box(Math.max(0,x-3.756),x+.144,m.eave-.031,m.eave+.364,-.153,.245,'#b3ab9e');
    box(Math.max(0,x-3.764),x+.159,m.eave+.352,m.eave+.423,-.161,.283,'#70685f');
  }
  if(simple)return;
  for(let x=a+14.424;x<L-4;x+=14.503){
    box(x-.092,x+.092,.318,m.eave-.037,.014,.116,'#734338');
    for(let y=1.483;y<m.eave;y+=2.859)box(x-.103,x+.103,y,y+.047,.019,.128,'#60483a');
  }
  // Скат над входом в цоколь между красными блоками.
  const x=a+28.95;
  box(x-1.161,x+1.161,-.058,.648,.03,1.915,'#5c544b');
  box(x-1.264,x+1.264,.627,.765,.062,2.034,'#767675');
}

export function houseFive(wing,finishDeck){
  const profile=wing.profile;
  profile.wall=grey;
  for(const [i,f]of profile.edgeFaces.entries()){
    if(i===2)continue;
    f.survey={side:i,detail:brickFace};
    if(i===0){
      f.paint=red;
      f.cladding=[];
    }
    if(i===1){
      f.zones=[[0,.444,red]];
      for(const [k,b] of f.apartmentBays.entries()){
        const painted=b.at<.444;
        if(painted)finishDeck(b,'F','#cfab79',7);
        else if(k%4!==0)finishDeck(b,k%3?'W':'A','#b4ab99',6);
        b.sideWall=.113;
        b.sidePaint=painted?'#a77653':'#a9a398';
      }
    }
    if(i!==3)continue;
    f.zones=[[.556,1,red]];
    f.foundation='#6d6157';
    f.windows=[];f.widths=[];f.heights=[];f.sills=[];f.apartmentBays=[];
    f.survey.lights=[];
    const codes=['WWGWA','AGWOO','YWWGG','WGOOW','GWWWO','FFFFF','FFFFF','FFFFF','FFFFF'];
    const divisions=[];
    for(let j=0;j<5;j++){
      const y=.746+j*2.86;
      const xs=[],lights=[];
      for(let k=0;k<9;k++){
        const painted=k>=5,u=(k+.5)/9;
        if(j===0)divisions.push((k+1)/9);
        xs.push(u-.0412,u+.0412);
        const b={at:u,width:painted?6.11:5.974,base:y,height:2.673,
          inset:.492,depth:.772,sideWall:.108,sidePaint:painted?'#c09669':'#a49e8f',access:true};
        finishDeck(b,codes[k][j],painted?'#c5a077':'#afa99b',8);
        if(painted){
          b.frame='#d7d6cc';b.apron='ribbed';b.railHeight=.967;
          b.header=.136;b.glazing='#697483';
        }
        if(j===4)b.cover='canopy';
        f.apartmentBays.push(b);
        for(const side of [-1,1])lights.push({panes:2,frame:painted?'#d7dad7':(k+j+side)%7?'#dad8d3':'#867862',transom:false});
      }
      f.windows.push(xs);f.widths.push(1.245);f.heights.push(1.415);f.sills.push(y+.713);
      f.survey.lights.push(lights);
    }
    f.joints={u:divisions.slice(0,4),y:[],color:'#948c7e',width:.046};
  }
}
