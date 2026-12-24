import { Color } from 'three';
import { kommBalcony } from './komm_joinery.js';
import { faceTile,condenser } from './newtown_faces.js';

// Коммунистическая, 6. Для пятиэтажных корпусов шаг привязан к
// реальным осям подъездов. Угловые вставки имеют собственную раскладку.
// Буквы в вертикальных списках идут от нижнего балкона к верхнему,
// числовые оси — справа налево при взгляде на фасад снаружи.
const white='#f3f1e8', aluminium='#c4c6bd', ivory='#dcd5c3', wood='#745a46';
const balcony={
  // Сварные ограждения с заполнением листом и раздельными щитами.
  r:{panel:'solid',paint:'#ad5634',apron:'ribbed',frame:'#684735'},
  a:{panel:'solid',paint:'#826048',apron:'sheet',frame:'#58493e'},
  t:{panel:'solid',paint:'#9c927a',apron:'sheet',frame:'#5b5246'},
  c:{panel:'solid',paint:'#bfb699',apron:'sheet',frame:'#735c49'},
  y:{panel:'solid',paint:'#c1a549',apron:'sheet',frame:'#6a5444'},
  g:{panel:'solid',paint:'#54866e',apron:'sheet',frame:'#534c41'},
  u:{panel:'solid',paint:'#999795',apron:'sheet',frame:'#644b3a'},
  // Разные поколения остекления, включая старое дерево с фрамугой.
  W:{paint:'#ebe9e1',apron:'siding',frame:white,panes:4},
  I:{paint:'#d8d6ca',apron:'ribbed',frame:ivory,panes:4},
  V:{paint:'#eeebe5',apron:'siding',frame:white,panes:3},
  F:{paint:'#e4e1d6',apron:'sheet',frame:white,lowGlass:.08,panes:4},
  S:{paint:'#a5a6a2',apron:'sheet',frame:'#aaa9a0',panes:4},
  M:{paint:'#948e84',apron:'ribbed',frame:'#877e71',panes:4,transom:true},
  B:{paint:'#965437',apron:'sheet',frame:wood,panes:5,transom:true},
  Y:{paint:'#b29c41',apron:'sheet',frame:'#785f45',panes:5,transom:true},
  D:{paint:'#a99676',apron:'sheet',frame:'#695347',panes:5,transom:true},
  G:{paint:'#3e865f',apron:'ribbed',frame:'#a69e84',panes:5,transom:true},
  L:{paint:'#b6b497',apron:'sheet',frame:'#625046',panes:4},
  P:{paint:'#d9d3c8',apron:'sheet',frame:ivory,panes:4},
};
function span(wing,k){
  const p=wing.outline[k],q=wing.outline[(k+1)%wing.outline.length];
  return Math.hypot(q[0]-p[0],q[1]-p[1]);
}
function clear(f){
  for(const name of ['windows','sills','heights','widths','apartmentBays'])f[name]=[];
  f.komm.lights=[];
  delete f.komm.vents;
  delete f.komm.rail;
  delete f.komm.awnings;
  delete f.downpipes;
  f.photoPanes=true;
  f.surveyWindows=true;
}
function windowAt(f,at,sill,w=1.32,h=1.42,options={}){
  f.windows.push([at]);
  f.sills.push(sill);
  f.heights.push(h);
  f.widths.push(w);
  f.komm.lights.push([{panes:w>1.72?3:2,frame:white,transom:false,ajar:-1,...options}]);
}
function bay(f,at,base,width,code,options={}){
  const body=balcony[code];
  const b={at,base,width,panel:'glazed',access:true,depth:.94,inset:0,height:2.67,
    glazing:body.transom?'#414e4a':'#526167',railHeight:.96,header:.072,transom:false,
    slab:'#8d8b83',ajar:-1,...body,...options};
  if(b.panel==='solid')b.metalRail=true;
  f.apartmentBays.push(b);
  return b;
}

export function shape6(house){
  const w=house.wings;
  for(const cfg of panels)panelBody(w[cfg.wing],cfg);
  northEnd(w[0]);
  northCorner(w[1]);
  southCorner(w[3]);
  brickEnd(w[4]);
}

export function detail6(f,face,model,holes,ground,simple){
  const {section,i}=face.komm;
  if(!simple)balconyShadows(f,face);
  if(section===1){
    cornerDetails(f,face,model,simple);
  }else if(section===3){
    if(i===5){
      kiosk(f,simple);
      foldBalcony(f,model,simple);
    }
    if(!simple&&i===4){
      const {sheet,box}=f.joinery;
      const x=2.365;
      for(let j=-8;j<=8;j++){
        const q=x+.169*j;
        sheet(q-.012,q+.012,4.383,6.141,1.037,'#544b41');
      }
      for(let y=4.446;y<6.12;y+=.314)sheet(x-1.462,x+1.462,y,y+.022,1.034,'#544b41');
      box(x-1.46,x+1.46,6.07,6.143,1.003,1.051,'#574f4b');
      ac(f,7.762,3.256);
    }
  }else{
    if(i===1||i===3||section===0&&i===2)panelDetails(f,face,model,simple);
    if(section===4)brickDetails(f,face,model,simple);
  }
}


// Панельные части. Входная сторона состоит из секций по пять осей.
// На обратной стене лоджии занимают только две либо четыре оси.
// В 6/2 две последние левые секции заменены кирпичной вставкой 6/1.
// Заполнение скрытых деревьями балконов восстановлено по соседним.
const panels=[
  {
    wing:0,doors:1,n:4,colour:'#b9b7b0',
    pairs:[['WILt','PWIW'],['DILt','WIPc'],['PWIW','SgIG']],
    single:{6:'WGDL',13:'SGWt'},
    open:[[2,0],[12,0],[17,0]],
  },{
    wing:2,doors:3,n:6,colour:'#bbb8b0',
    pairs:[['MMtW','PBWW'],['IBLt','IWIS'],['SDWt','ILWI'],['PMWL','WaWt'],['WBWW','DDWB']],
    single:{8:'WaVc',11:'WWWt',18:'WLWW',21:'aBtW'},
    open:[[2,0],[7,0],[7,2],[17,0],[27,0]],
  },{
    wing:4,doors:1,n:6,colour:'#b8b6b0',
    pairs:[['WWIY','BStP'],['ttcy','BWWI'],['WWII','BDIW'],['BWtS','BrBW'],['rWaS','IWcW']],
    single:{8:'IWSW',11:'GBWV',18:'PIcW',21:'SPIL'},
    open:[[7,0],[12,0],[17,0],[17,3],[22,0],[22,3],[27,0],[27,1]],
  }
];
const join=[3.292,6.132,8.972,11.812];
function panelBody(wing,cfg){
  const {doors,n,colour,pairs,single,open}=cfg,p=wing.profile;
  const mixed=cfg.wing===4,N=n*5;
  p.wall=colour;
  p.aggregate='coarse';
  for(const i of [1,3]){
    const front=i===doors,f=p.edgeFaces[i],L=span(wing,i);
    clear(f);
    delete f.siding;
    const step=mixed?1/40:1/N,start=mixed?(front?-.00125:.25125):0;
    const at=j=>start+(j+.5)*step;
    const joints=Array.from({length:N-1},(_,j)=>start+(j+1)*step);
    f.joints={u:joints,y:join,width:.063,color:'#958f85'};
    f.plinth=.57;
    f.foundation=mixed?'#a29c98':'#aaa5a0';
    const plates=f.komm.panels=[];
    if(front){
      for(let j=0;j<n;j++){
        const door=f.entries[j];
        door.at=at(5*j+2);
        const u=door.at;
        plates.push([u-step*.49,u+step*.49,.57,p.eave-.129,j%2?'#a39f96':'#a9a59d',.005]);
        door.width=1.336;
        door.bottom=mixed?.538:cfg.wing===0?.351:.399;
      }
      f.komm.pipe=3.004;
      if(f.signs.length)f.signs[0]=[at(1),3.134,
        'КОММУНИСТИЧЕСКАЯ, 6/'+(6-cfg.wing),2.32,.375,'#35629a',white];
    }
    // Отдельные более тёмные плиты, а также светлые участки затирки.
    const spots=front?[[3,1],[6,2],[11,3],[13,2],[18,4],[21,1],[26,3]]:
      [[1,2],[5,3],[12,4],[14,1],[20,2],[25,4],[28,3]];
    for(const [axis,q] of spots){
      if(axis>=N)continue;
      const u=at(axis);
      plates.push([u-step*.489,u+step*.489,join[q-1]+.06,join[q]??14.93,
        axis%2?'#aca9a3':'#c9c6bf',.005]);
    }
    for(let j=0;j<N;j++){
      const zone=Math.floor(j/5),col=j%5,u=at(j);
      if(front&&col===2){
        // Низкие окна площадок находятся на пол-этажа ниже квартир.
        for(let t=0;t<4;t++){
          const movable=open.find(([axis,floor])=>axis===j&&floor===t);
          windowAt(f,u,3.226+t*2.84,1.77,.918,
            {panes:2,sashes:zone%2?[.74,.26]:[.26,.74],frame:movable?white:ivory,ajar:movable?(zone%2?1:0):-1});
        }
        continue;
      }
      const right=col===4&&zone<n-1,left=col===0&&zone>0;
      const code=front?(right?pairs[zone][0]:left?pairs[zone-1][1]:null):single[j];
      const extension=mixed&&front&&j===14;
      for(let q=0;q<5;q++){
        const base=.635+q*2.84;
        if(code&&(q||extension)){
          const w=front?L*step:Math.min(3.13,L*step*1.05);
          const opening=extension&&!q;
          const b=bay(f,u,base,w,opening?'W':code[q-1],{
            mate:front&&!opening?(right?'right':'left'):undefined,
            height:2.689,depth:opening?1.039:.956
          });
          if(opening){
            b.sashes=[.32,.35,.33];
            b.sideWall=.058;
            b.sidePaint='#cacbc5';
            b.footing=true;
          }
          if(b.metalRail)b.railHeight=.826;
          if(q===4)b.cover='canopy';
        }else{
          const old=(q*3+j*11+cfg.wing)%9===1;
          const trim=old?ivory:white;
          const moving=!front&&q!==4&&(j+q*13+cfg.wing)%37===4;
          windowAt(f,u,1.288+q*2.84,code?1.965:1.344,1.424,{
            frame:trim,sashes:code?[1,1,1]:old?[.61,.39]:[1,1],ajar:moving?0:-1
          });
        }
      }
    }
  }
}

// Торец 6/6, вид со стороны гаражей. Окон на первом этаже нет.
// Над ним два балкона с общей перегородкой под одним козырьком.
function northEnd(wing){
  const f=wing.profile.edgeFaces[2],L=span(wing,2);
  clear(f);
  f.plinth=.56;
  f.foundation='#aca8a3';
  f.komm.panels=[[0,1,.562,2.173,'#b6b2ad',.006],[.222,.716,1.315,2.164,'#a59c90',.008]];
  f.joints={u:[.25,.5,.75],y:join,width:.059,color:'#958f86'};
  f.signs=[[.132,3.149,'КОММУНИСТИЧЕСКАЯ, 6/6',2.319,.363,'#35629a',white]];
  for(const [at,levels] of [[.375,'WtWM'],[.625,'SPct']]){
    for(let j=0;j<4;j++){
      const b=bay(f,at,3.475+2.84*j,L*.25,levels[j],{
        mate:at<.5?'right':'left',height:2.686,depth:.958
      });
      if(b.panel==='solid')b.railHeight=.851;
      if(j===3)b.cover='canopy';
      if(at>.5&&j===0)b.frame='#8a8980';
      if(at<.5&&j===3){b.paint='#b0a9a0';b.panes=5;b.transom=false;}
    }
  }
}


// Шестиэтажная вставка у библиотеки. Четыре оси крыла над аркой
// сдвинуты относительно углового объёма. Первый этаж двух наружных
// стен, включая вход, обрабатывается после этого профиля в komm_library.
function northCorner(wing){
  const p=wing.profile,[,back,stairs,,west,north]=p.edgeFaces;
  const W=span(wing,4),N=span(wing,5),C=span(wing,1),E=span(wing,2);
  p.aggregate='stucco';
  p.wall='#a29c90';
  for(const f of [west,north,back,stairs]){
    clear(f);
    delete f.paint;
    delete f.siding;
    delete f.cladding;
    delete f.parapets;
    f.foundation='#9c978e';
  }
  for(const f of [back,north])f.passages[0].height=5.55;
  wing.passages[0].height=5.55;
  const O=wing.outline,A=O[4],B=O[5],D=O[0];
  const cos=((B[0]-A[0])*(D[0]-B[0])+(B[1]-A[1])*(D[1]-B[1]))/(W*N);
  const reach=1.02*Math.sqrt((1-cos)/(1+cos));
  west.komm.panels=[
    [0,.427,3.49,17.26,'#9b9589',.006],[.62,.744,8.921,12.16,'#aaa49a',.006],
    [.155,.322,3.52,5.738,'#938e84',.007],[0,1,17.61,18.05,'#928e81',.006]
  ];
  north.komm.panels=[[11.305/N,1,5.57,18.049,'#938f85',.006],
    [11.305/N,.907,9.106,11.51,'#a19d94',.008],[0,1,17.61,18.05,'#918a7d',.009]];
  stairs.komm.panels=[[0,.318,.462,4.146,'#99958d',.006],[.318,1,.462,3.398,'#97958e',.006]];
  const corner=[
    {code:'S',panes:6,transom:true,paint:'#939ba1',frame:'#827b68',apron:'ribbed',railHeight:1.015},
    {code:'F',panes:4},
    {code:'W',panes:6,transom:true,railHeight:.879},
    {code:'G',panes:6,transom:true,paint:'#859548',frame:'#756d59',railHeight:.841},
    {code:'F',panes:4},
  ];
  const side=[
    {code:'u',railHeight:.797},
    {code:'Y',railHeight:.877,frame:'#775842'},
    {code:'c',railHeight:.818},
    {code:'S',railHeight:1.02,frame:'#8d8d82',panes:4,transom:[0]},
    {code:'t',railHeight:.788}
  ];
  for(let j=0;j<6;j++){
    const y=.69+j*2.8,sill=y+.729;
    if(j){
      // По обе стороны реального наружного угла одна и та же квартира.
      const {code,...style}=corner[j-1];
      for(const [f,at,width,end] of [[west,1-1.55/W,3.10,'end'],[north,1.91/N,3.82,'start']]){
        bay(f,at,y,width,code,{...style,depth:1.02,corner:end,customCorner:true,
          cornerReach:reach,header:.088,height:2.646,cover:j===5?'corner':undefined});
      }
      const {code:fill,...options}=side[j-1];
      bay(west,1-10.05/W,y,2.972,fill,{...options,depth:.937,height:2.646});
      windowAt(west,1-4.85/W,sill,1.931,1.439,{sashes:[1,1,1]});
      windowAt(west,1-7.25/W,sill,1.272,1.418,{frame:j===4?ivory:white,transom:j===4});
      windowAt(west,1-12.59/W,sill,1.283,1.418,{frame:j===4?ivory:white});
      windowAt(north,5.95/N,sill,1.942,1.435,{sashes:j===4?[1,.89,1]:[1,1,1]});
      windowAt(north,9.11/N,sill,1.287,1.426,{transom:j===3});
    }
    if(j>=2){
      windowAt(north,15.889/N,sill,1.441,1.421);
      windowAt(back,5.775/C,sill,1.292,1.41);
      if(j===2){
        windowAt(north,13.076/N,sill,2.057,1.45);
        windowAt(back,2.417/C,sill,1.947,1.437);
      }else{
        const glazing=j===3?'u':j===4?'W':'I';
        bay(north,13.11/N,y,3.117,glazing,{depth:.921,height:2.644,railHeight:j===3?.806:.922,
          sashes:j===5?[1,1,1,1]:[1,1,1],frame:j===3?wood:white,paint:j===3?'#bcb5a9':white});
        bay(back,2.469/C,y,3.242,glazing,{depth:.938,height:2.644,railHeight:j===3?.801:.922,
          sashes:[1,1,1,1],paint:j===3?'#a69c80':'#ece9e4'});
      }
    }
    windowAt(back,9.582/C,sill,1.985,1.435,{frame:j===2?ivory:white});
    if(j>=1){
      windowAt(stairs,4.141/E,sill,1.264,1.418,{frame:j===3?ivory:white});
      bay(stairs,7.098/E,y,2.924,'uWySt'[j-1],{depth:.935,height:2.642,
        paint:['#96978a','#d8d8cd','#9f914a','#939b92','#887557'][j-1]});
    }else windowAt(stairs,7.098/E,sill,1.932,1.421);
    if(j<4){
      windowAt(stairs,stairs.entries[0].at,4.079+2.8*j,1.522,.908,
        {frame:j===1?ivory:white,sashes:[.72,.28],ajar:j===1?0:-1});
    }
  }
  back.paint=stairs.paint='#aaa59a';
  stairs.komm.pipe=3.305;
}

// У 6/3 во дворе над проездом и входом нет выступающих балконов.
// Видны светлая кладка, широкие окна и узкие окна лестничных площадок.
function southCorner(wing){
  const p=wing.profile,[,back,stairs,,south,fold,front]=p.edgeFaces;
  const C=span(wing,1),E=span(wing,2),S=span(wing,4),M=span(wing,5),F=span(wing,6);
  p.aggregate='silicate';
  p.wall='#cbc8b9';
  for(const f of [back,stairs,south,fold,front]){
    clear(f);
    delete f.paint;
    delete f.siding;
    delete f.cladding;
    delete f.parapets;
    f.foundation='#a59e97';
  }
  back.passages[0].height=front.passages[0].height=wing.passages[0].height=5.236;
  const [x,z]=wing.outline[5],dx=(wing.outline[6][0]-x)/M,dz=(wing.outline[6][1]-z)/M;
  const point=(u,d)=>[x+dx*u+dz*d,z+dz*u-dx*d];
  wing.collision.push([point(.096,0),point(.096,1.743),point(M-.118,1.743),point(M-.118,0)]);
  const first='#d9c5b1';
  const dark='#a69a84';
  front.komm.panels=[[0,1,.42,3.28,first],[.829,1,.42,15.15,'#b8af9f']];
  south.komm.panels=[[0,1,.42,3.28,first],[0,1,9.14,12.27,dark],
    [.415,1,12.27,17.97,dark],[0,.246,12.27,14.28,'#b4a893']];
  back.komm.panels=[[.019,.758,11.8,14.447,'#b1a68e']];
  stairs.komm.panels=[[0,.285,.42,3.255,'#9b9188'],[.59,1,12.335,17.9,'#ada18c']];
  south.signs=[[south.entries[0].at,3.158,'ПРОДУКТЫ',2.286,.576,'#aa4241','#f0e6de']];
  stairs.komm.pipe=4.061;
  for(let j=0;j<6;j++){
    const y=.69+j*2.80,sill=y+.73;
    if(j>=2)windowAt(back,3.93/C,sill,1.951,1.414);
    windowAt(back,8.427/C,sill,j>1?1.946:1.801,1.421);
    if(j<4)windowAt(stairs,stairs.entries[0].at,4.388+j*2.8,1.629,.931,
      {sashes:[.67,.33],frame:j===0?white:ivory});
    if(j)windowAt(stairs,4.172/E,sill,1.275,1.441,{frame:j===2?ivory:white});
    windowAt(stairs,7.434/E,sill,1.992,1.425);
    if(j)windowAt(stairs,9.743/E,sill,1.213,1.413);
    // Уличная часть над синим киоском занимает всю косую грань.
    if(j){
      windowAt(fold,1.931/M,y+.1,2.116,2.091,{sashes:[1.05,1,.91]});
      windowAt(fold,6.02/M,y+.1,2.164,2.086,{sashes:[.92,1,1]});
    }
    if(j>=2){
      const b=bay(front,front.passages[0].at,y,3.647,'WacW'[j-2],{
        depth:.973,height:2.646,railHeight:j===2?.953:.873,panes:4
      });
      if(j===3||j===4)b.paint=j===3?'#91654b':'#ae926c';
      if(j===5)b.blind=[.342,0];
    }
    windowAt(front,3.238/F,sill,1.967,1.423);
    if(j>=1&&j<5)windowAt(front,10.517/F,sill,1.316,1.414);
    if(j){
      const b=bay(south,2.365/S,y,3.016,'aSWPW'[j-1],
        {depth:1.016,height:2.646,railHeight:.921,panes:4});
      if(j===1){b.paint='#9a775a';b.cage=true;}
      if(j===2){b.paint='#79797e';b.frame='#746656';b.transom=true;b.panes=6;}
      if(j===3)b.paint='#dfcac0';
    }else windowAt(south,2.365/S,sill,1.991,1.422);
    windowAt(south,4.814/S,sill,1.216,1.413);
    if(j)windowAt(south,7.487/S,sill,1.973,1.422);
  }
}


// Южная кирпичная вставка. На дворовой стороне у двух лестниц узкие
// одиночные окна. С проспекта видны три широких ряда лоджий и два
// простенка по две оси. Общая перегородка проходит по середине рам.
const red='#a24c37',honey='#d3a36e',green='#286257';
function brickEnd(wing){
  const p=wing.profile,[,court,end,street]=p.edgeFaces;
  clear(end);
  end.komm.panels=[[0,1,.512,3.36,red],[0,1,3.36,p.eave,honey]];
  for(const [k,f] of [[1,court],[3,street]]){
    const rear=k===1,L=span(wing,k),a=rear?.74875:0,b=rear?1:.25125;
    const pos=t=>a+(b-a)*t;
    const stripes=f.komm.panels;
    stripes.push([a,b,.512,3.36,red],[a,b,3.36,p.eave,honey]);
    if(rear){
      for(const u of f.komm.pilots){
        stripes.push([u-1.35/L,u+1.35/L,3.32,p.eave,red,.03]);
        for(let j=0;j<4;j++)windowAt(f,u,3.662+j*2.81,.873,1.558,
          {panes:1,frame:ivory,ajar:u<.85&&j===2?0:-1});
      }
    }else{
      Object.assign(f.komm.crown,{a,b});
      f.komm.shop='six';
      delete f.signs;
    }
    const windows=rear?[.064,.161,.345,.655,.839,.936]:[.274,.351,.649,.726];
    for(let j=0;j<5;j++){
      for(const [i,t] of windows.entries()){
        const w=j||rear?1.331:1.762;
        windowAt(f,pos(t),1.252+j*2.81,w,j||rear?1.439:1.599,{
          panes:w>1.7?3:2,sashes:w>1.7?[1,1,1]:[.55,.45],
          frame:i%2?white:'#e9e4d4',ajar:rear&&i===1&&j===1?1:-1});
      }
    }
    for(const t of rear?[.5]:[.115,.5,.885]){
      const centre=t===.5,w=centre?5.92:5.706;
      const d=rear?.284:centre?1.034:.476;
      for(let j=rear?0:1;j<5;j++){
        const b=bay(f,pos(t),.71+j*2.81,w,'W',{
          depth:d,inset:rear?.703:centre?.419:.727,height:2.659,
          railHeight:1.01,
          header:rear?.196:.162,paint:red,apron:'sheet',brickApron:true,
          frame:rear&&j===3?ivory:white,glazing:'#536565',
          panes:8,split:centre,sideWall:centre?.218:.262,sidePaint:centre?red:honey,
          ajar:!rear&&j===4&&t===.115?4:-1
        });
        if(centre&&j===1&&!rear)b.ajar=2;
      }
    }
  }
}


// Скошенная стена 6/3 находится за двумя плоскостями остекления.
// Их направляющие сходятся по кирпичной стойке в центре эркера.
// На задней стене уже сформированы дверные проёмы квартир.
function foldBalcony(f,model,simple){
  const L=f.length,parent=f.joinery,{box,sheet,b}=parent;
  const middle=L*.465,depth=1.735;
  const arms=[[.36,middle,.181,depth,'end'],[middle,L-.492,depth,.181,'start']];
  for(const [a,r,d1,d2,corner] of arms){
    const width=r-a;
    // Линейное изменение вылета на косой грани сохраняет сплошную
    // плиту вплоть до стены, без наложения двух прямоугольников.
    const p=(u,h,d=0)=>f.point(a+u,h,d*(d1+(d2-d1)*u/width));
    const colour=c=>c?.isColor?c:new Color(c);
    const plane=(l,t,y,h,d,c)=>b.quad(p(l,y,d),p(t,y,d),p(t,h,d),p(l,h,d),colour(c));
    const block=(l,t,y,h,d,e,c)=>{
      plane(l,t,y,h,d,c);
      plane(l,t,y,h,e,c);
      const C=colour(c);
      for(const x of [l,t])b.quad(p(x,y,d),p(x,y,e),p(x,h,e),p(x,h,d),C);
      for(const z of [y,h])b.quad(p(l,z,d),p(t,z,d),p(t,z,e),p(l,z,e),C);
    };
    const armFace={apartmentBays:[]};
    const arm={...f,length:width,point:p,
      joinery:{...parent,face:armFace,sheet:plane,box:block}};
    for(let j=0;j<5;j++){
      const pane=bay(armFace,.5,3.49+j*2.8,width,'WIPIW'[j],{
        depth:1,corner,customCorner:true,cornerReach:0,height:2.646,
        lowGlass:j===0?.141:undefined,railHeight:j===2?.866:.962,
        panes:4,glazing:j===0?'#5d686a':'#596168',
        frame:[aluminium,white,white,white,'#dadad1'][j],
        paint:['#bcbdb5','#e6e4df','#eeeae3','#d7dad8','#e2dfd9'][j],
        sashes:[1,.94,1,.99],blind:j===1?[0,.38]:[0,0],
        apron:j===2?'siding':j===3?'ribbed':'sheet'
      });
      kommBalcony(arm,pane,model.eave,simple);
    }
  }
  box(middle-.154,middle+.154,3.274,17.584,depth-.184,depth+.139,'#c0b394');
  if(!simple){
    for(let i=0;i<69;i++){
      const y=3.4+i*.204;
      sheet(middle-.155,middle+.155,y,y+.014,depth+.15,'#968a74');
    }
    box(middle-.203,middle+.202,17.521,17.614,depth-.237,depth+.196,'#8a8783');
  }
}

// Над синим фасадом киоска низкая вальмовая кровля, за ней полная
// высота первого ряда стёкол эркера. Низ опирается на основание дома.
function kiosk(f,simple){
  const {b,box,sheet}=f.joinery,p=f.point,L=f.length;
  const l=.096,r=L-.118,d=1.743,blue='#254985',roof=new Color('#813b40');
  box(l,r,-.67,2.921,-.048,d,blue);
  b.quad(p(l-.12,2.90,d+.138),p(r+.119,2.90,d+.138),
    p(r-.688,3.333,-.014),p(l+.688,3.333,-.014),roof);
  for(const [x,e] of [[l-.12,.808],[r+.119,-.807]])
    b.face(p(x,2.90,d+.138),p(x,2.90,-.014),p(x+e,3.333,-.014),roof);
  box(l-.118,r+.077,2.821,2.922,d-.056,d+.171,'#85414b');
  sheet(l-.089,r+.073,2.806,2.842,d+.177,'#a7a2a0');
  if(!simple){
    for(let x=l+.08;x<r-.047;x+=.153)sheet(x,x+.022,.012,2.821,d+.009,'#334f84');
    const u=L*.724;
    const side=L*.166;
    sheet(side-.492,side+.492,.004,2.068,d+.037,'#3d434d');
    sheet(side-.425,side+.425,.036,1.986,d+.047,'#636364');
    sheet(side-.376,side-.322,.949,1.019,d+.062,'#b7b2a7');
    box(u-.592,u+.598,-.257,2.154,d-.016,d+.066,'#302e34');
    sheet(u-.512,u+.514,.033,2.09,d+.078,'#535655');
    sheet(u-.402,u-.346,.978,1.088,d+.093,'#ada69a');
    sheet(u-.224,u-.007,1.566,1.682,d+.096,'#c4b595');
    sheet(u+.624,u+.912,1.619,1.803,d+.04,'#d2cabb');
  }
}

// Над зелёным козырьком среднего входа 6/1 лежат две отдельные
// четырёхстворчатые рамы. Боковые лоджии чуть утоплены за щёками.
function brickFront(f,face,model,simple){
  const {box,sheet,tradeSteps}=f.joinery;
  const width=f.length*face.komm.crown.b,base=.789;
  // Кирпич шестого этажа насыщеннее нижней охристой части.
  const top=model.eave+.132+2.34;
  const upper='#c88351';
  sheet(.18*width,.82*width,model.eave-.095,top-.04,.075,upper);
  sheet(.39*width,.61*width,top+.023,top+.357,.123,upper);
  if(!simple){
    const x=width*.5;
    sheet(x-1.512,x+1.512,top+.151,top+.192,.17,'#8f4d31');
    sheet(x-2.189,x+2.189,top+.062,top+.112,.17,'#985032');
  }
  for(const t of [.115,.5,.885]){
    const u=t*width,main=t===.5,half=main?2.96:2.853,d=main?1.034:.476;
    const l=u-half,r=u+half;
    for(const sign of [-1,1]){
      const x=u+sign*(half-.166);
      box(x-.19,x+.19,-.716,3.473,-.046,d+.03,red);
      box(x-.202,x+.202,-.746,.513,d-.23,d+.065,'#a09a91');
      if(!simple&&main){
        box(x-.166,x+.166,3.46,15.029,d-.29,d+.105,red);
        box(x-.216,x+.216,15.017,15.148,d-.319,d+.14,'#655c55');
      }
    }
    if(main){
      box(l+.288,r-.288,3.038,3.212,-.049,d+.206,green);
      for(const sign of [-1,1]){
        const x=u+sign*1.437;
        sheet(x-.726,x+.727,base,base+2.19,.057,'#422f28');
        sheet(x-.672,x+.671,base+.069,base+2.126,.076,'#543d34');
        if(!simple){
          sheet(x-.028,x+.017,base+.07,base+2.123,.086,'#382d28');
          box(x+.087,x+.119,base+.954,base+1.223,.077,.139,'#b5a792');
        }
      }
      tradeSteps?.(u,base,4.99,1.038,new Color('#b1967e'),true);
    }else{
      const sign=t<.5?-1:1,door=u+sign*1.205,window=u-sign*1.19;
      sheet(door-.761,door+.757,base,base+2.187,.054,'#49352f');
      sheet(door-.69,door+.694,base+.084,base+2.103,.064,'#82756a');
      sheet(door-.54,door+.533,base+.83,base+2.002,.079,'#4e514e');
      sheet(window-.867,window+.866,1.291,2.753,.05,ivory);
      for(const s of [-1,1]){
        const q=window+s*.391;
        sheet(q-.353,q+.352,1.377,2.684,.065,'#717470');
      }
      box(l+.249,r-.257,3.156,3.309,-.027,d+.471,'#908575');
      if(t>.5)sheet(u-1.328,u+1.332,3.374,4.063,d+.073,'#eee8da');
      if(!simple){
        box(door-.724,door+.728,base+2.081,base+2.156,.031,.086,'#604b40');
        sheet(door+.45,door+.57,base+.816,base+1.203,.099,'#d9d9c8');
        box(window-.915,window+.914,1.223,1.306,-.027,.201,'#a29a8f');
      }
      tradeSteps?.(door,base,1.938,.917,new Color('#a6917c'),true);
    }
    if(!simple)for(let j=1;j<=4;j++){
      const bottom=.71+j*2.81;
      for(let i=1;i<9;i++)
        sheet(l+.209,r-.203,bottom+i*.108,bottom+i*.108+.011,d+.038,'#a56553');
    }
  }
  if(simple)return;
  for(const q of [3.383,6.171,11.755]){
    for(const [a,b] of [[.18,.4],[.6,.82]])sheet(a*width,b*width,q,q+.084,.039,'#826955');
  }
  box(.137,width-.179,3.193,3.247,.105,.157,'#bc933e');
}


// Почти незаметные издалека протяжённые линии жестяной кромки
// и парные вытяжные шахты над квартирами пятиэтажных секций.
function panelDetails(f,face,model,simple){
  const {box,sheet}=f.joinery,{section,i}=face.komm;
  const L=f.length,e=model.eave,panel=section===4;
  const a=panel&&i===3?.25125*L:0,r=panel&&i===1?.74875*L:L;
  const n=section===0?4:6;
  const edge='#5e5b54',dark='#494843';
  box(a,r,e-.125,e+.107,-.083,.349,edge);
  sheet(a,r,e-.104,e-.049,.364,dark);
  const front=face.entries?.length;
  if(front){
    const chimney='#9d968d';
    for(const ent of face.entries.slice(0,n)){
      const u=ent.at*L;
      for(const side of [-1,1]){
        const x=u+side*1.297;
        box(x-.352,x+.352,e+.077,e+.793,-1.382,-.494,chimney);
        box(x-.403,x+.403,e+.789,e+.854,-1.428,-.452,dark);
        if(!simple){
          box(x-.408,x+.407,e+.937,e+1.026,-1.434,-.448,edge);
          for(const dx of [-.278,.278])box(x+dx-.023,x+dx+.023,e+.84,e+.948,-1.322,-.573,dark);
          sheet(x-.341,x+.339,e+.836,e+.95,-.527,'#393a37');
        }
      }
    }
  }
  if(simple)return;
  const count=i===2?4:n*5;
  for(let j=0;j<=count;j++){
    const x=a+(r-a)*j/count;
    if(i!==2)box(x-.044,x+.044,e-.191,e-.091,-.018,.351,'#716c62');
    if(!j||j===count)continue;
    if(front&&(j%5===2||j%5===3)){
      sheet(x-.093,x+.092,.57,e-.125,.015,'#8c877d');
      sheet(x-.026,x+.026,.57,e-.125,.017,'#736e68');
    }else if(j%5===0){
      sheet(x-.041,x+.041,.57,e-.131,.015,j%10?'#d8d0bc':'#988d7d');
    }
  }
  for(const b of face.apartmentBays||[]){
    if(b.footing){
      const x=b.at*L,a=x-b.width/2,r=x+b.width/2;
      box(a,r,-.87,b.base,-.087,b.depth,'#acaea9');
      sheet(a,r,-.367,b.base+b.railHeight,b.depth+.039,'#b9bcbc');
      for(let j=0;j<13;j++){
        const y=b.base+b.railHeight-.149*j;
        sheet(a,r,y-.019,y,b.depth+.048,'#8e9293');
      }
      for(const t of [a,r])sheet(t-.026,t+.026,-.367,b.base+b.height,b.depth+.056,white);
    }
    if(b.brickApron||!b.metalRail)continue;
    const u=b.at*L,h=b.base+b.railHeight,d=b.depth;
    // Стыки и стальные обвязки старых щитов.
    for(const x of [u-b.width/2+.046,u,u+b.width/2-.046])
      sheet(x-.021,x+.021,b.base+.021,h+.093,d+.034,'#725e4c');
  }
}

function ac(f,x,y){
  const {box,panels}=f.joinery;
  for(const sign of [-1,1]){
    const a=x+sign*.297;
    box(a-.021,a+.021,y-.331,y-.284,-.012,.473,'#68695d');
  }
  box(x-.424,x+.424,y-.277,y+.264,.052,.419,'#d8d7cb');
  faceTile(panels,f,x-.415,x+.415,y-.261,y+.25,.431,condenser);
}

// Накладки, недоступные в обычной раскладке. Цвет и ширина планок
// меняются с уровнем лоджии и продолжаются на смежной грани.
function cornerDetails(f,face,model,simple){
  const {box,sheet}=f.joinery,L=f.length,k=face.komm.i;
  if(k===4||k===5){
    for(const b of face.apartmentBays||[]){
      if(!b.customCorner)continue;
      const y=b.base,d=b.depth;
      const l=k===4?L-b.width:-b.cornerReach,r=k===4?L+b.cornerReach:b.width;
      if(k===4){
        box(r-.049,r+.048,y-.171,y+b.height,d-.084,d+.056,b.frame);
      }
      if(b.lowGlass){
        sheet(l,r,y+1.06,y+1.149,d+.052,white);
      }
      if(!simple&&y<4){
        box(l,r,y+2.591,y+2.695,d-.016,d+.111,'#7f5140');
        sheet(l,r,y+2.675,y+2.717,d+.113,'#999a90');
      }
    }
    if(!simple){
      const origin=k===4?.979:5.721;
      for(let i=0;i<(k===4?8:4);i++){
        const u=origin+i*1.482;
        sheet(u-.112,u+.111,model.eave-.647,model.eave-.473,.041,'#483c30');
        sheet(u-.118,u+.117,model.eave-.679,model.eave-.649,.049,'#91816b');
      }
      if(k===5){
        const l=11.32;
        box(l-.084,l+.078,5.531,model.eave,-.037,.139,'#a99d88');
        ac(f,12.903,6.759);
      }else{
        box(L-8.307,L-8.201,3.461,model.eave,-.083,.105,'#a69a88');
        ac(f,L-8.881,9.855);
        const u=L-10.05;
        for(const [h,fill] of [[3.49,'#a3a5a2'],[6.29,'#ba9c42'],[9.09,'#cec09b']]){
          const y=h+.795;
          for(const s of [-1,1]){
            const x=u+s*.723;
            sheet(x-.643,x+.642,h+.051,y,.974,fill);
            sheet(x-.669,x+.668,y,y+.044,.981,'#705442');
          }
          for(const dx of [-.077,.077])sheet(u+dx-.026,u+dx+.026,h,y+.081,.978,'#624b3d');
        }
      }
    }
  }else if(k===2&&!simple){
    // Отдельный низкий вход под разрывом окон в уровне цоколя.
    const x=4.14;
    sheet(x-.794,x+.794,.021,1.89,.036,'#5a5954');
    sheet(x-.031,x+.032,.026,1.841,.046,'#3c4041');
    box(x-.824,x+.824,1.843,1.952,-.022,.423,'#706c63');
    for(let n=-4;n<=4;n++){
      const a=x+n*.19,y=2.226-.014*n*n;
      box(a-.098,a+.098,1.887,y,.004,.497,'#a6a49e');
      sheet(a-.098,a+.098,y-.068,y,.513,'#d8d7d1');
    }
  }else if(k===1&&!simple){
    ac(f,2.434,6.592);
    ac(f,5.794,6.502);
    ac(f,9.564,12.008);
  }
}

function brickDetails(f,face,model,simple){
  const {box,sheet}=f.joinery;
  if(face.komm.i===3){
    brickFront(f,face,model,simple);
    if(!simple){
      ac(f,face.komm.crown.b*f.length*.327,13.518);
      ac(f,face.komm.crown.b*f.length*.616,3.761);
    }
  }
  if(face.komm.i===1&&!simple){
    const x=.769*f.length;
    box(x-2.151,x+2.151,-.547,.651,-.021,.771,'#736e68');
    sheet(x-.031,x+.031,-.512,.636,.785,'#554f49');
    box(x-2.244,x+2.247,.648,.745,-.061,.899,green);
    box(.75*f.length,f.length,3.289,3.354,.133,.211,'#b2863c');
  }
}


// Стена внутри открытого балкона затенена плитой и разделительным
// экраном. Полосы остаются по краям дверного проёма, под остеклением.
function balconyShadows(f,face){
  const {sheet}=f.joinery;
  for(const b of face.apartmentBays||[]){
    if(!b.access||b.inset)continue;
    const x=b.at*f.length,w=b.width/2,y=b.base,a=x-w+.016,r=x+w-.016;
    const h=y+b.height;
    const side=b.panel==='glazed'?'#7a7466':'#897f6c';
    const half=Math.min(1.06,w-.1);
    sheet(a,x-half-.012,y,y+2.169,.028,side);
    sheet(x+half+.012,r,y,y+2.169,.028,side);
    sheet(a,r,y+2.169,h,.027,'#716956');
    if(b.panel!=='glazed')continue;
    if(b.transom||b.paint==='#d8d6ca'){
      const u=b.mate==='left'?a:r-(r-a)*.205;
      sheet(u,u+(r-a)*.205,y+b.railHeight+.024,h-.121,b.depth-.144,'#958e80');
    }
  }
}
