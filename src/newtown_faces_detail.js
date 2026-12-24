// Near mesh of the surveyed residential wings. Wall apertures, offsets of
// adjoining sections, shop names and balcony types come from the survey.
// Open leaves, curtains, plants and small fittings are illustrative.
import * as THREE from 'three';
import { newtownPane, newtownMaterial, faceTile, panelSlot, streetSlot, numberSlot,
  streetNames, callBox, ironDoor, notices, condenser } from './newtown_faces.js';

const palette=new Map();
function tone(v){
  if(v?.isColor)return v;
  if(!palette.has(v))palette.set(v,new THREE.Color(v));
  return palette.get(v);
}
const iron=tone('#464946'), porcelain=tone('#ebeae3'), zinc=tone('#a5a6a0'), rubber=tone('#393b37');
const profile=['#ddd9ca','#e6e3d7','#e5e8e5','#ceccc4','#f3f3eb','#a18e79','#dcdacf','#c6b6a1'].map(tone);
const sky=['#e6eff0','#e2ebed','#c2cecf','#e7e6d9','#b7c6c9','#b6c6d0'].map(tone);
const inRange=(x,a,b)=>x>=a&&x<=b;
const variation=(f,u,y)=>{
  const [x,h,z]=f.point(u,y);
  // Coordinates at the real jamb, not a row index reset at the next section.
  let n=Math.imul(Math.round(x*32),104729)^Math.imul(Math.round(z*32),4357)^Math.imul(Math.round(h*32),17359);
  n=Math.imul(n^(n>>>16),0x45d9f3b);
  return (n^(n>>>16))>>>0;
};

// The desktop exporter recognizes the same reflective glass as at
// Kosmonavtov 10. This batch has ordinary vertex colours, no instance matrix.
const reflection=new THREE.ShaderMaterial({
  name:'kosm10-glazing',transparent:true,depthWrite:false,side:THREE.DoubleSide,
  vertexColors:true,forceSinglePass:true,
  vertexShader:`
    varying vec3 ray, N, tint;
    varying vec2 st;
    void main() {
      vec4 p=modelMatrix*vec4(position,1.);
      ray=p.xyz-cameraPosition;N=mat3(modelMatrix)*normal;tint=color;st=uv;
      gl_Position=projectionMatrix*viewMatrix*p;
    }`,
  fragmentShader:`
    varying vec3 ray, N, tint;
    varying vec2 st;
    void main(){
      vec3 d=normalize(ray), n=normalize(N), v=reflect(d,n);
      float s=atan(v.z,v.x)*6.7, sky=smoothstep(-.02,.024,v.y-.016-.098*fract(1057.15*sin(floor(s))));
      float rim=smoothstep(0.,.07,min(min(st.x,1.-st.x),min(st.y,1.-st.y)));
      vec3 low=mix(vec3(.092,.111,.091),vec3(.226,.203,.171)-.089*step(.51,fract(s*6.))*step(.54,fract(v.y*23.)),smoothstep(-.13,.09,v.y));
      vec3 high=mix(vec3(.564,.663,.708),vec3(.13,.265,.461),smoothstep(-.04,.69,v.y));
      gl_FragColor=vec4(mix(low,high,sky)*tint*(.74+.26*rim),.18+.35*sky+.38*pow(max(0.,1.-abs(dot(d,n))),3.));
      #include <colorspace_fragment>
    }`
});

export function apartmentAddress(wing,model){
  if(!wing?.address || model.oldTown || !model.edgeFaces)return;
  const [road,num]=wing.address.split(', '), street=streetNames.indexOf(road);
  if(street<0||!num||num.includes('·')||wing.address==='Космонавтов, 10'||
    wing.address==='50 лет ВЛКСМ, 27'||wing.east&&model.rows<4)return;
  const [x,z]=wing.outline[0];
  if(!inRange(x,-1550,1860)||!inRange(z,1100,3550))return;
  const tower=road==='Космонавтов'&&['4','6','8'].includes(num);
  return {street,num:num.replace(' ',''),tower};
}

// Космонавтов, 6 and 8. Street View 224479936-go1/go2 and 224479938-go1/go2.
// Each pair runs from the bottom up, left to right as viewed from outside.
// Keep the earlier material where the view is obstructed or cropped.
const decks={
  '224479936':{1:['ROTOGWW--','WWTTOOW--'],3:['------WWO','TOOWWWWO-']},
  '224479938':{1:['WGTWOOOB-','WOTTWWOO-'],3:['WGOOWTWOW','TTTOGWWWT']}
};
function towerFace(face,key,i){
  const result={...face};
  if(face.joints){
    result.joints={...face.joints,color:'#dbd4c5',
      y:face.joints.y.flatMap(y=>[y-.564,y])};
  }
  if(face.entries?.length){
    // Narrow, almost floor-height stairwell lights over the canopy.
    const stair=face.windows.map(row=>row.length===1&&Math.abs(row[0]-face.entries[0].at)<.005);
    result.widths=face.widths.map((w,j)=>stair[j]?1.09:w);
    result.heights=face.heights.map((h,j)=>stair[j]?2.043:h);
    result.sills=face.sills.map((y,j)=>stair[j]?y-.926:y);
    result.servicePipe=3.111;
  }
  const pair=decks[key]?.[i];
  if(pair)result.apartmentBays=face.apartmentBays.map(bay=>{
    const level=Math.round((bay.base-.705)/2.829);
    const style=pair[bay.at>.5?0:1][level];
    if(!style||style==='-')return bay;
    const orange=key==='224479938'?'#b1745c':'#ab806c';
    if(style==='O')return {...bay,panel:'solid',paint:orange,railHeight:.81,metalRail:true};
    const wood=style==='T',grey=style==='G';
    return {...bay,panel:'glazed',metalRail:false,grille:style==='R',
      paint:style==='W'?'#e4e5e2':style==='B'?'#537895':grey&&level<2?'#a2a6a7':orange,
      frame:wood?'#805d45':grey?'#747979':'#edece5',transom:wood||grey,
      panes:wood?9:grey?8:6};
  });
  return result;
}

// Мира, 8. Yandex 224329006-ya2, facing the long south elevation.
// The visible top rows straddle the change of section height. Reference
// each stack by its east coordinate so that clipping the sections does
// not restart the pattern in the middle of the street front.
const miraStacks=[
  [36.08,'WGW','WOW','WWW','WWW'],
  [59.37,'WGW','OOW','WOO','GWO'],
  [82.65,'WOW','OWW','WOO','WOW'],
  [105.93,'WGO','WOW','WWG','GWW'],
  [129.22,'RWO','GOW','OOW','WWG']
];
function miraFront(face,f){
  return {...face,apartmentBays:face.apartmentBays.map(bay=>{
    const belowTop=Math.round((23.23-bay.base)/2.825);
    if(belowTop<0||belowTop>3)return bay;
    const [x]=f.point(bay.at*f.length,0);
    const group=miraStacks.find(row=>Math.abs(row[0]-x)<4);
    if(!group)return bay;
    const code=group[1+belowTop][1+Math.round((x-group[0])/3.68)];
    if(code==='O')return {...bay,panel:'solid',paint:'#9a8e78',railHeight:.807,metalRail:true};
    const dark=code==='G';
    return {...bay,panel:'glazed',paint:dark?'#aaaba3':'#eeede6',
      panes:dark?6:4,frame:dark?'#9c9991':'#efede7',drape:code==='R'};
  })};
}

export function fitJoinery(address,wing,model,frames,batches,Triangles,block,plane){
  if(batches.length===3){
    const panels=new Triangles(),glass=new Triangles();
    panels.finish=newtownMaterial();glass.finish=reflection;
    batches.push(panels,glass);
  }
  const [,b,,panels,glass]=batches;
  for(const [i,f] of frames.entries()){
    let face=model.edgeFaces[i];
    if(!face)continue;
    if(address.tower&&!face.survey)face=towerFace(face,wing.key,i);
    // Мира, 8. West end under the broad loggia, on the upper section only.
    // Local Google Street View May 2019 and Yandex panorama August 2025
    // (224329006-go2 / -ya1). The present small green fascia replaces the
    // old advertising panels. The threshold is fitted to the current bank.
    if(wing.key==='224329006'&&i===2&&face.apartmentBays?.length)face=miraFront(face,f);
    if(wing.key==='224329006'&&i===3&&face.apartmentBays?.length&&!face.entries?.length){
      face={...face,
        apartmentBays:face.apartmentBays.map((bay,j)=>({...bay,
          panel:'glazed',panes:[9,8,10,9,11,9,8,9][j],
          paint:['#eeebe6','#efeee8','#beb6a6','#dddad3','#eeeeea','#c3bfb9','#d0cbc0','#eeedeb'][j],
          frame:j===2||j===3?'#a59783':'#ecece6',patch:j===2})),
        entries:[{at:.675,bottom:.82,width:1.04,height:1.986,steps:true,run:.705,tread:.31,paint:'#efece5',pharmacy:true}],
        signs:[[.675,3.042,'АПТЕКА',3.48,.461,'#40583b','#c2e476']],
        cladding:[[0,1,.34,3.304,'#bcbfbb']]};
    }
    // 50 лет ВЛКСМ, 29В. Both the north end and the return of the dental
    // clinic are visible from the court, Google July 2013, 224365059-go1/2.
    if(wing.key==='224365059'&&i===0){
      face={...face,bands:[[.62,.35,.018,'#464066'],[.97,1.1,.018,'#b6adcb'],[2.07,1.29,.018,'#8679ad'],
        [3.36,.19,.018,'#4a4670'],[3.63,.05,.07,'#ab934b']],
        signs:[[.338,5.98,'СТОМАТОЛОГИЧЕСКИЙ КОМПЛЕКС',6.84,.578,'#284e81','#eeeef4'],
          [.82,2.413,'50 лет ВЛКСМ 29-в',3.36,.444,'#e6e8e5','#383948']]};
    }else if(wing.key==='224365059'&&i===3){
      face={...face,signs:[[.922,3.043,'СТОМАТОЛОГИЧЕСКИЙ КОМПЛЕКС',8.15,.49,'#284e81','#eeeef4']]};
    }
    const addressSign=label=>face.survey
      ? label.toLowerCase().replace(/^ул\.?\s*/,'').startsWith(streetNames[address.street].toLowerCase())
      : face.komm?.survey&&/^(?:ул\.?\s*)?коммунистическ/i.test(label);
    const hasAddress=face.survey?.hasAddress||face.signs?.some(([,,label])=>addressSign(label))||face.komm?.library;
    const shops=(face.signs||[]).filter(([,y,label])=>label.length>2&&y<4.6&&!/^\d/.test(label)&&!addressSign(label));
    const commercial=(u,y)=>{
      if(y>=2.5)return;
      const name=shops.find(([t,,,w])=>Math.abs(t*f.length-u)<w*.5+2.2)?.[2];
      if(name)return /Пятёрочка|МАГНИТ|ЧИЖИК|КОЛОС|ПРОДУКТЫ|УНИВЕРСАМ|Красное|КРАСНОЕ/.test(name)?'shop':'hall';
      if(model.rows===1||face.awnings?.some(([l,r])=>inRange(u/f.length,l,r))||
          face.cladding?.some(([l,r,b,t])=>b<1&&t>=2.5&&t<4.25&&r-l>.05&&inRange(u/f.length,l,r)))return 'hall';
    };
    const k=face.komm;
    const num=k?.survey?(k.num==='12А'?'12/1':k.num+'/'+(6-k.section)):address.num;
    f.joinery={...address,num,hasAddress,b,panels,glass,face,commercial,modern:wing.year>=2000,
      east:!!wing.east,
      box:(a,r,y,t,d,e,c)=>block(b,f,a,r,y,t,d,e,tone(c)),
      sheet:(a,r,y,t,d,c)=>plane(b,f,a,r,y,t,d,tone(c))};
  }
}

// Trim seen from the front and in grazing view. Only the inner edges are
// exposed; the outer return sits in the jamb. Keep the gasket in shadow.
function casing(f,a,r,y,t,d,w,trim,outer=false){
  const {sheet,b}=f.joinery, p=f.point;
  const edge=d+.027,shade=trim.clone().multiplyScalar(.54);
  sheet(a,r,y,y+w,edge,trim);sheet(a,r,t-w,t,edge,trim);
  for(const [x,h] of [[a,1],[r,-1]]){
    const u=x+h*w;
    sheet(x,u,y+w,t-w,edge,trim);
    b.quad(p(u,y,d-.008),p(u,y,edge),p(u,t,edge),p(u,t,d-.008),shade);
    if(outer)b.quad(p(x,y,d-.009),p(x,y,edge),p(x,t,edge),p(x,t,d-.009),shade);
  }
  for(const u of [y+w,t-w])b.quad(p(a,u,d-.008),p(a,u,edge),p(r,u,edge),p(r,u,d-.008),shade);
}

function divider(f,x,y,t,d,w,trim){
  const {sheet,b}=f.joinery,p=f.point;
  const a=x-w/2,r=x+w/2;
  sheet(a,r,y,t,d+.026,trim);
  const shade=trim.clone().multiplyScalar(.63);
  for(const u of [a,r])b.quad(p(u,y,d-.015),p(u,y,d+.026),p(u,t,d+.026),p(u,t,d-.015),shade);
}

function reflected(f,a,r,y,t,d,seed){
  const p=f.point;
  f.joinery.glass.quad(p(a,y,d),p(r,y,d),p(r,t,d),p(a,t,d),sky[seed%sky.length]);
}

// Relative widths are listed along the wall's local u axis.
export function sashEdges(a,b,count,sashes){
  const total=sashes?sashes.reduce((s,v)=>s+v,0):count;
  const positions=[a];
  let u=0;
  for(let i=0;i<count-1;i++){
    u+=sashes?sashes[i]:1;
    positions.push(a+(b-a)*u/total);
  }
  positions.push(b);
  return positions;
}
const roomTints=['#e6e4dc','#c7c3b4','#d5d1c6','#9a9791','#eeeae0','#b3b6b5','#d7d8d2','#f6efe4'].map(tone);

// The inset behind the glass and the first and last 40 mm of the reveal are
// separate surfaces. A projecting folded sill catches light at street level.
export function newtownWindow(f,h){
  const {u,half,bottom:y,top:t}=h;
  const {face,sheet,commercial,b,panels,modern}=f.joinery;
  const a=u-half,r=u+half,p=f.point,d=-.133, height=t-y;
  const seed=variation(f,u,y);
  if(height<.42||half<.21){
    sheet(a,r,y,t,-.15,'#333331');
    if(height>.25)for(const v of [.33,.66])sheet(a,r,y+height*v,y+height*v+.024,-.084,zinc);
    return;
  }
  const shop=commercial(u,y);
  const stair=!shop&&height>1.48&&face.entries?.some(e=>Math.abs(e.at*f.length-u)<.38);
  const kind=shop||(stair?'stair':'room');
  const survey=face.survey||(face.komm?.survey&&face.komm);
  const light=survey ? (survey.lights?.[h.row]?.[h.index] || {}) : null;
  const n=light?.sashes?.length||light?.panes||(shop?Math.max(1,Math.round(half*2/.93)):half<.46?1:half>=.9?3:2);
  const trim=light?.frame?tone(light.frame):shop||modern?porcelain:stair?tone('#c0b9a8'):profile[seed%profile.length];
  const w=shop?.079:light?.067:.055;
  const transom=light?.transom??(stair||shop&&height>1.85||!modern&&height>1.23&&seed%6===2);
  const width=(r-a-2*w)/n;
  const swing=light?.ajar??(kind==='room'&&height>1.15&&width>.454&&!transom&&seed%17===0?(seed>>>9)%n:-1);
  const cuts=light?sashEdges(a+w,r-w,n,light.sashes):null;
  const narrow=light&&n>1?(light.sashes?light.sashes.indexOf(Math.min(...light.sashes)):seed%2?n-1:0):0;
  const tint=light?roomTints[(seed>>>6)%roomTints.length]:null;
  for(let j=0;j<n;j++){
    const l=cuts?cuts[j]:a+w+j*width, end=cuts?cuts[j+1]:l+width;
    if(j===swing){
      const back=d-.41,top=t-w,low=y+w,inside=tone('#4b483f');
      newtownPane(panels,f,l,end,low,top,back,seed+j*613);
      for(const x of [l,end])b.quad(p(x,low,back),p(x,low,d),p(x,top,d),p(x,top,back),inside);
      for(const v of [low,top])b.quad(p(l,v,d),p(l,v,back),p(end,v,back),p(end,v,d),inside);
      tilted(f,l+.016,end-.018,low,top,d,trim,seed);
    }else{
      newtownPane(panels,f,l,end,y+w,t-w,d-.004,seed+j*613,kind,tint);
      reflected(f,l,end,y+w,t-w,d+.007,seed+j);
    }
    if(j)divider(f,l,y+w,t-w,d,light?w+.009:w,trim);
    if(light){
      // A second profile around the opening leaf, with the rubber seal
      // just inside its edge. The small old top light is over one leaf.
      if(j===narrow&&j!==swing&&!shop&&height>.78&&end-l>.35){
        const s=l+(j?w*.5:0),e=end-(j===n-1?0:w*.5);
        casing(f,s,e,y+w,t-w,d-.012,.032,trim);
        const x=j===0?s+.033:e-.033;
        sheet(x-.009,x+.009,y+w+.032,t-w-.032,d+.017,rubber);
        if(y<5)sheet(x-.018,x+.018,(y+t)*.5-.065,(y+t)*.5+.07,d+.035,trim);
      }
      if(transom&&(stair||shop||j===narrow||height>1.9))
        sheet(l,end,t-height*.304-.032,t-height*.304+.032,d+.031,trim);
    }
  }
  if(!light&&transom)sheet(a+w,r-w,t-height*.31-.029,t-height*.31+.029,d+.031,trim);
  casing(f,a,r,y,t,d,w,trim);
  const sill=shop?tone('#d4d1c9'):seed%3?zinc:tone('#dbd8ca');
  const edge=shop?.121:.087;
  b.quad(p(a-.03,y+.01,d),p(r+.03,y+.01,d),p(r+.03,y-.029,edge),p(a-.03,y-.029,edge),sill);
  sheet(a-.03,r+.03,y-.078,y-.029,edge,sill);
  if(y<5||shop){
    for(const x of [a-.03,r+.03])b.quad(p(x,y-.078,d),p(x,y+.01,d),p(x,y-.029,edge),p(x,y-.078,edge),zinc);
    sheet(a-.042,r+.042,y-.107,y-.073,.013,'#716e66');
  }
}

export function roomDoor(f,u,y,w,h,d,trim){
  const {panels,sheet}=f.joinery;
  const a=u-w*.5,r=u+w*.5,k=a+Math.min(.78,w*.52),t=y+h;
  const seed=variation(f,u,y);
  sheet(a,r,y,t,d,'#464846');
  sheet(a+.036,k-.034,y+.036,y+.734,d+.018,trim);
  casing(f,a,r,y+.699,t,d+.025,.051,trim);
  divider(f,k,y+.035,t-.05,d+.03,.075,trim);
  for(const [l,end] of [[a+.047,k-.034],[k+.034,r-.047]]){
    newtownPane(panels,f,l,end,y+.744,t-.046,d+.021,seed+Math.round(l*12));
  }
}

// Tilted, side-hung sash. Keep the hinge in the outer frame and move just
// the free edge into the balcony. The room door remains visible behind it.
export function tilted(f,l,r,y,t,d,trim,seed){
  const {b,glass}=f.joinery,p=f.point;
  const far=d-Math.min(.31,(r-l)*.5),x=r-.052;
  const a=p(l,y,d),c=p(x,y,far),e=p(x,t,far),g=p(l,t,d);
  glass.quad(a,c,e,g,sky[seed%sky.length]);
  for(const h of [y,t-.047])b.quad(p(l,h,d),p(x,h,far),p(x,h+.047,far),p(l,h+.047,d),trim);
  b.quad(c,p(x+.045,y,far),p(x+.045,t,far),e,trim);
  b.quad(c,p(x,y,far-.036),p(x,t,far-.036),e,zinc);
  b.quad(p(x+.039,y+.6,far),p(x-.05,y+.6,far+.09),p(x-.05,y+.626,far+.09),p(x+.039,y+.626,far),iron);
}

export function balconyGlass(f,bay,l,r,y,t,d,sides,trim){
  const {modern,b,glass,sheet}=f.joinery;
  const seed=variation(f,(r+l)*.5,y), p=f.point;
  const n=bay.panes??Math.max(2,Math.round(bay.width/.62));
  const w=modern?.052:seed%5===0?.036:.045, span=(r-l-w)/n;
  const cross=bay.transom??(!modern&&seed%5<=1);
  const folds=!bay.grille&&d+(bay.inset||0)>.68&&n>2&&seed%9<2;
  const ajar=folds?1+(seed>>>11)%(n-2):-1;
  const low=y+.026,high=t-.048;
  if(bay.drape){
    for(const i of [0,2]){
      const a=l+span*i;
      sheet(a+.02,a+span-.02,low,high,d-.097,i?'#9b4144':'#bd5154');
    }
  }
  casing(f,l,r,y-.022,t,d,.048,trim,true);
  for(let i=0;i<n;i++){
    const a=l+w*.5+span*i,end=a+span;
    if(i)divider(f,a,low,high,d,w,trim);
    if(i===ajar){
      if(seed%3)tilted(f,a+w*.5,end-w*.5,low,high,d,trim,seed);
      continue;
    }
    reflected(f,a,end,low,high,d,seed+i);
    if(cross||i===0&&seed%8===1)sheet(a,end,t-.46,t-.42,d+.032,trim);
    if(bay.grille){
      for(const [from,to] of [[a,end],[end,a]]){
        b.quad(p(from,low,d+.068),p(from,low+.053,d+.068),
          p(to,high,d+.068),p(to,high-.053,d+.068),porcelain);
      }
      sheet(a,end,(low+high)*.5-.02,(low+high)*.5+.02,d+.078,porcelain);
    }
  }
  for(const x of sides){
    if(d<.004)continue;
    const side=(yy,tt,from,to,color)=>b.quad(p(x,yy,from),p(x,yy,to),p(x,tt,to),p(x,tt,from),color);
    glass.quad(p(x,low,0),p(x,low,d),p(x,high,d),p(x,high,0),sky[seed%sky.length]);
    side(y-.022,low,0,d,trim);side(high,t,0,d,trim);
    if(d>.54)side(low,high,d*.52-.022,d*.52+.022,trim);
    if(cross)side(t-.46,t-.42,0,d,trim);
  }
}

// The survey supplies each loggia's cladding colour. Draw the separate
// strips, flashing and shadows without hundreds of narrow coplanar faces.
export function balconyApron(f,bay,l,r,y,t,d,trim){
  const {b,sheet,panels,modern}=f.joinery,p=f.point;
  const seed=variation(f,l,y), back=d-.08;
  const sheetType=modern?seed%2:seed%6;
  const grey=trim.clone().multiplyScalar(.73);
  faceTile(panels,f,l,r,y,t,d,panelSlot(sheetType),trim);
  sheet(r,l,y,t,back,grey);
  for(const x of [l,r])b.quad(p(x,y,back),p(x,y,d),p(x,t,d),p(x,t,back),grey);
  for(const h of [y,t])b.quad(p(l,h,back),p(l,h,d+.016),p(r,h,d+.016),p(r,h,back),grey);
  sheet(l,r,t-.038,t+.009,d+.017,seed%4?grey:zinc);
  if(bay.width>4.6){
    const x=(l+r)*.5;
    divider(f,x,y,t-.036,d,.042,grey);
    if(bay.patch)faceTile(panels,f,x-.84,x+.84,y,t-.036,d+.033,panelSlot(2),tone('#996243'));
  }
}

function flowerBox(f,x,y,d,seed){
  const {box,b,sheet}=f.joinery,p=f.point;
  const container=seed%3===1?'#91674d':seed%2?'#43615e':'#c6bfaa';
  box(x-.416,x+.416,y,y+.169,d-.23,d,container);
  sheet(x-.438,x+.438,y+.139,y+.18,d+.016,'#88725e');
  b.quad(p(x-.388,y+.172,d-.206),p(x+.388,y+.172,d-.206),p(x+.388,y+.172,d-.018),p(x-.388,y+.172,d-.018),tone('#483a29'));
  for(let i=0;i<8;i++){
    const a=x-.33+i*.092,h=y+.255+.094*Math.cos(seed+i),q=d-.108+Math.sin(i)*.043;
    b.face(p(a-.069,h,q),p(a,y+.168,d-.11),p(a+.062,h+.083,q+.048),tone(i%2?'#636f3f':'#455d38'));
    b.face(p(a,h-.037,q),p(a-.039,h+.035,q+.032),p(a+.052,h+.05,q+.059),tone(i%3===0?'#6b8539':seed%2?'#ad4238':'#d79151'));
  }
}

export function balconyContents(f,bay,l,r,y,t,d){
  const {box,b,sheet}=f.joinery,p=f.point;
  const back=-(bay.inset||0), depth=d-back;
  if(depth<.62 || r-l<1.72 || bay.corner || t-y<1.95)return;
  const seed=variation(f,l,y), enclosed=bay.panel==='glazed';
  const side=seed%2===1?l+.46:r-.46;
  if(seed%6===0&&r-l>2.61){
    const c=seed%4?'#8a7259':'#928d7d';
    const q=back+.448,h=y+1.42+(seed>>>10)%51/100;
    box(side-.32,side+.32,y+.009,h,back+.015,q,c);
    sheet(side-.017,side+.017,y+.01,h,q+.011,'#473d30');
    for(const x of [side-.055,side+.055])sheet(x-.016,x+.016,h-.478,h-.348,q+.021,zinc);
    for(let j=0;j<3;j++){
      const x=side-.19+j*.159;
      box(x-.047,x+.049,h,h+.124+.032*j,q-.18,q-.086,j%2?'#85845f':'#5b6755');
    }
  }
  if(seed%11<2){
    const q=back+depth*.51;
    for(const sign of [-1,1]){
      const x=sign<0?l+.04:r-.04;
      b.quad(p(x,t-.41,q),p(x,t-.397,q),p((l+r)*.5,t-.478,q),p((l+r)*.5,t-.491,q),zinc);
    }
    if(seed%7<3){
      for(let i=0;i<3;i++){
        const u=(l+r)*.5+(i-1)*.45,h=t-.48+Math.abs(i-1)*.019;
        const low=h-.45-.19*Math.cos(i+seed);
        const tint=tone(['#a6a7a0','#638083','#bfa997','#a58676','#d3d4c8'][(seed+i)%5]);
        b.quad(p(u-.185,h,q),p(u+.184,h,q),p(u+.206,low,q+.062),p(u-.155,low-.025,q+.098),tint);
        for(const x of [u-.151,u+.151])sheet(x-.009,x+.009,h-.041,h+.01,q+.016,'#d6bb82');
      }
    }
  }
  if((enclosed?seed%11===3:seed%4===1)&&d>.33){
    const x=(l+r)*.5+((seed>>>7)%11-5)*.072;
    const h=y+(bay.panel==='rail'?.94:bay.railHeight??.83);
    const q=enclosed?d-.139:d+.089;
    if(enclosed){
      box(x-.481,x+.481,h-.032,h+.016,q-.241,d-.035,zinc);
      for(const v of [x-.32,x+.32])box(v-.021,v+.021,h-.35,h-.012,d-.21,d-.09,iron);
    }
    flowerBox(f,x,h+.017,q,seed);
  }
}

export function entryLeaf(f,h,height){
  const {u,half,bottom:y,outline:e}=h;
  const {box,sheet,commercial,panels,east}=f.joinery;
  const seed=variation(f,u,y), t=y+height, a=u-half,r=u+half;
  const retail=commercial(u,y);
  const trim=retail?porcelain:tone(e.paint||'#584f49');
  const d=-.097;
  const wide=r-a>1.04;
  const leafEnd=wide?Math.min(a+.93,r-.154):r-.048;
  sheet(a,r,y,t+.005,d-.024,'#282b2c');
  casing(f,a,r,y,t,d,.053,trim);
  if(wide)divider(f,leafEnd,y+.04,t-.047,d,.051,retail?trim:iron);
  if(retail){
    for(const [l,b] of [[a+.05,leafEnd-.024],[leafEnd+.024,r-.05]]){
      if(b-l<.04)continue;
      newtownPane(panels,f,l,b,y+.27,t-.05,d-.013,seed+Math.round(l*3),'entry');
      reflected(f,l,b,y+.27,t-.05,d+.003,seed);
      sheet(l,b,y+.04,y+.306,d+.021,trim);
      sheet(l,b,y+.923,y+.993,d+.019,trim);
    }
    sheet(a+.067,leafEnd-.04,y+.071,y+.179,d+.035,zinc);
  }else{
    faceTile(panels,f,a+.057,leafEnd-.021,y+.054,t-.058,d,ironDoor,trim);
    if(wide)sheet(leafEnd+.025,r-.055,y+.056,t-.058,d,trim.clone().multiplyScalar(.84));
    for(const v of [y+.19,y+height-.29])box(a+.033,a+.077,v,v+.115,d+.015,d+.068,'#433e33');
    const x=leafEnd+(wide&&r-leafEnd>.25?.135:-.115);
    const callY=y+(wide&&r-leafEnd>.25?1.21:1.32);
    box(x-.068,x+.068,callY-.132,callY+.132,d,d+.043,iron);
    faceTile(panels,f,x-.064,x+.064,callY-.124,callY+.124,d+.051,callBox);
    sheet(a+.068,leafEnd-.028,y+.041,y+.144,d+.022,'#605d53');
    if(!east&&!e.canopy)box(u-.157,u+.157,t+.053,t+.133,.026,.123,'#eae0bf');
  }
  const x=leafEnd-.12,upper=y+(retail?1.36:1.121),lower=y+(retail?.7:.84);
  const pull=retail?zinc:'#817b6f';
  for(const v of [lower,upper-.03])box(x-.017,x+.017,v,v+.031,d+.013,d+.127,pull);
  box(x-.019,x+.019,lower,upper,d+.118,d+.151,pull);
  box(a,r,y-.023,y+.018,d,.026,zinc);
}

function vacant(face,f,holes,a,r,y,t,except){
  const L=f.length;
  if(a<.09||r>L-.09)return false;
  if(holes.some(h=>h!==except&&h.top>y-.065&&h.bottom<t+.065&&h.u+h.half>a-.076&&h.u-h.half<r+.076))return false;
  if(face.apartmentBays?.some(b=>b.base+b.height>y-.04&&b.base-.18<t&&b.at*L+b.width*.5>a-.03&&b.at*L-b.width*.5<r+.03))return false;
  if(face.downpipes?.some(q=>inRange(q*L,a-.098,r+.098)))return false;
  if(face.servicePipe&&inRange(face.servicePipe,y-.064,t+.044))return false;
  if(face.awnings?.some(([l,h])=>h*L>a&&l*L<r&&t>2.8&&y<3.4))return false;
  return !face.signs?.some(([v,h,,w,z])=>v*L+w*.5>a&&v*L-w*.5<r&&h+z*.5>y&&h-z*.5<t);
}

// Where the shop sign occupies the same strip as the canopy, mount its
// lightbox on the fascia. A sign on the wall would be cut by the slab.
export function canopySign(f,position,y,width,height,paint){
  const {face,box}=f.joinery;
  const entry=face.entries?.find(e=>e.canopy==='flat'&&Math.abs(position-e.at)*f.length<width*.48);
  if(!entry||width<1.65||y>4.3)return;
  const top=(entry.bottom??face.plinth??.47)+(entry.height??2.04);
  const high=y+height*.5;
  if(y-height*.5>top+.356||high<top+.17)return;
  const low=Math.max(top+.03,y-height*.5);
  const x=position*f.length, l=x-width*.5,r=x+width*.5, rail=low+(high-low)*.32;
  box(l,r,low,high,1.065,1.206,paint);
  for(const u of [l+.31,r-.31]){
    box(u-.031,u+.031,rail-.031,rail+.031,.005,1.07,iron);
  }
  return [(low+high)*.5,high-low,1.223];
}

function namePlate(f,x,y){
  const {panels,box,sheet,street,num}=f.joinery;
  const digits=num.length*.152;
  const l=x-.624-digits*.5,r=x+.624+digits*.5;
  box(l,r,y-.156,y+.156,.003,.055,'#215075');
  sheet(l+.017,r-.017,y-.14,y+.14,.061,'#eaeae5');
  sheet(l+.028,r-.028,y-.128,y+.128,.068,'#285279');
  faceTile(panels,f,l+digits+.047,r-.048,y-.109,y+.109,.079,streetSlot(street));
  sheet(l+digits+.034,l+digits+.047,y-.129,y+.129,.073,'#e1e6dc');
  for(let i=0;i<num.length;i++){
    const a=l+.023+.152*(num.length-1-i);
    faceTile(panels,f,a,a+.152,y-.121,y+.121,.079,numberSlot(num[i]),undefined,false,2);
  }
}

function canopyDetails(f,h,holes,allowPlate){
  const {u,half,bottom:y,top:t,outline:e}=h;
  const {b,panels,sheet,box,face,east,commercial}=f.joinery;
  const p=f.point, retail=commercial(u,y), a=u-half-.32,r=u+half+.32;
  if(e.pharmacy&&e.stepCount<4){
    const green='#437367',run=e.run+(e.stepCount-1)*e.tread-.04;
    const low=y-(e.stepCount-1)*(y-e.stepGround)/e.stepCount;
    for(const x of [a,r]){
      for(const [d,h] of [[.109,y],[e.run-.058,y],[run,low]]){
        box(x-.019,x+.019,h-.082,h+.875,d-.019,d+.019,green);
      }
      for(const v of [.492,.848]){
        box(x-.019,x+.019,y+v,y+v+.038,.084,e.run-.032,green);
        b.quad(p(x,y+v,e.run-.032),p(x,low+v,run),p(x,low+v+.038,run),p(x,y+v+.038,e.run-.032),tone(green));
      }
    }
  }
  if(e.canopy==='flat'){
    const color=retail?tone('#76766f'):tone(e.canopyColor||'#676660');
    box(a-.033,r+.033,t+.261,t+.319,1.072,1.157,color);
    b.quad(p(a-.03,t+.364,.016),p(r+.03,t+.364,.016),p(r+.03,t+.315,1.143),p(a-.03,t+.315,1.143),color);
    for(const x of [a+.048,r-.048]){
      box(x-.035,x+.035,t+.125,t+.184,.025,1.061,iron);
      box(x-.035,x+.035,t-.339,t+.147,.015,.08,color);
      b.quad(p(x,t-.312,.08),p(x,t-.254,.08),p(x,t+.129,.925),p(x,t+.129,.797),iron);
    }
    if(!retail){
      box(u-.178,u+.178,t+.124,t+.174,.314,.535,'#797361');
      box(u-.141,u+.141,t+.09,t+.122,.335,.514,'#efe8d5');
    }
  }
  if(retail)return false;
  const mid=y+1.368;
  // Hang the noticeboard in the first clear strip of wall, never on the
  // entrance itself, on a window or on a downpipe.
  for(const s of east?[-1]:[-1,1]){
    const x=u+s*(half+.55);
    if(!vacant(face,f,holes,x-.4,x+.4,mid-.275,mid+.275))continue;
    box(x-.39,x+.39,mid-.26,mid+.26,.014,.082,'#655e50');
    faceTile(panels,f,x-.367,x+.367,mid-.243,mid+.243,.089,notices);
    break;
  }
  if(allowPlate){
    const width=.66+.076*f.joinery.num.length;
    for(const sign of [1,-1]){
      if(east&&sign>0)continue;
      const x=u+sign*(half+width+.52);
      if(vacant(face,f,holes,x-width,x+width,y+1.83,y+2.162)){
        namePlate(f,x,y+1.997);
        return true;
      }
    }
  }
  return false;
}

export function entranceDetails(f,holes,face){
  const {b,box,sheet,panels,east,commercial}=f.joinery;
  const p=f.point;
  if(f.joinery.tower&&face.servicePipe){
    const y=face.servicePipe;
    for(let u=.28;u<f.length;u+=2.55){
      box(u-.026,u+.026,y-.022,y+.072,.008,.18,'#827149');
    }
    const u=face.entries[0].at*f.length+1.78;
    box(u-.031,u+.031,.65,y+.007,.088,.165,'#b29453');
    box(u-.034,u+.034,.625,.689,.005,.17,'#b29453');
    box(u-.051,u+.051,.877,.951,.068,.181,'#7a6943');
    for(const x of [.032,f.length-.032])box(x-.032,x+.032,y,y+.052,.005,.08,'#b29453');
  }
  let plate=!!f.joinery.hasAddress;
  for(const h of holes){
    if(h.kind!=='door'||h.radius||h.outline.bay||h.outline.passage||h.bottom>2.35)continue;
    if(canopyDetails(f,h,holes,!plate))plate=true;
  }
  if(!plate&&!face.passages?.length&&holes.length&&f.length>9&&(face.entries?.length||face.signs?.length)){
    const half=.66+.076*f.joinery.num.length;
    find:for(const y of [2.87,3.15,2.13,3.89]){
      for(const x of [half+.38,f.length-half-.38,half+1.86,f.length-half-1.86]){
        if(vacant(face,f,holes,x-half,x+half,y-.168,y+.168)){
          namePlate(f,x,y);
          break find;
        }
      }
    }
  }
  // Only a few of the flats have an external condenser. Fix each to the
  // uninterrupted masonry between the lower and upper windows.
  let last=-Infinity;
  for(const h of holes){
    if(h.kind!=='window'||h.half<.49||!inRange(h.bottom,3.98,15)||h.top-h.bottom<1.055)continue;
    const u=h.u, y=h.bottom-.54;
    if(Math.abs(last-u)<7||variation(f,u,y)%73||commercial(u,y))continue;
    if(!vacant(face,f,holes,u-.451,u+.451,y-.33,y+.332))continue;
    for(const x of [u-.31,u+.31])box(x-.023,x+.023,y-.316,y-.277,.008,.463,iron);
    box(u-.41,u+.41,y-.276,y+.27,.102,.411,'#d4d3c9');
    faceTile(panels,f,u-.395,u+.395,y-.261,y+.255,.423,condenser);
    last=u;
  }
  // Keep the already modelled vents in the eastern series.
  if(!east&&f.length>10&&holes.length&&face.plinth>=.46){
    const y=face.plinth-.213;
    for(let x=2.26;x<f.length-.71;x+=5.56){
      if(holes.some(h=>h.kind==='door'&&Math.abs(x-h.u)<h.half+.75))continue;
      if(!vacant(face,f,holes,x-.346,x+.346,y-.115,y+.119))continue;
      sheet(x-.308,x+.308,y-.097,y+.097,.036,'#4b4b43');
      for(const v of [y-.053,y+.01,y+.077])
        b.quad(p(x-.3,v,.041),p(x+.3,v,.041),p(x+.3,v-.025,.076),p(x-.3,v-.025,.076),zinc);
    }
  }
}
