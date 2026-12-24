// Коммунистическая. Детали, различимые на уличных и дворовых панорамах.
// Все размеры задаются в раме стены. Высота отсчитывается от основания
// текущей секции, чтобы детали оставались на месте при изменении уклона.
import * as THREE from 'three';
import {kommRamp} from './komm_entries.js';

const zinc='#696d68',trim='#e7e4dc',glass='#414e52',iron='#3a3e3b';
const straw='#d4a975',brick='#aa5742',green='#365e50';
const dye=hex=>new THREE.Color(hex);

function weave(f,{color,low,high,width,repeats}){
  // Плетёнка из кирпича: по бокам пары квадратов, соединённые
  // центральными поперечными звеньями. У № 15 цвета инвертированы.
  const {sheet}=f.joinery;
  const mid=f.length/2,step=(high-low)/(repeats+.79),t=width<6?.195:.163;
  function link(a,b,y,h,d){
    const l=mid+a*width,r=mid+b*width;
    const bot=low+y*step,top=bot+h*step;
    for(const x of [l,r-t])sheet(x,x+t,bot+t,top-t,d,color);
    for(const v of [bot,top-t])sheet(l,r,v,v+t,d,color);
  }
  for(let i=0;i<repeats;i++){
    link(-.5,-.055,i+.5,.79,.036);
    link(.055,.5,i+.5,.79,.036);
  }
  for(let i=0;i<=repeats;i++)link(-.212,.212,i,.79,.041);
}

function framed(f,x,y,w,h,d,panes,paint=trim,tint=glass){
  const {sheet}=f.joinery;
  const a=x-w/2,b=x+w/2;
  sheet(a,b,y,y+h,d,paint);
  for(let i=0;i<panes;i++){
    const l=a+(w-.056)*i/panes+.058,r=a+(w-.056)*(i+1)/panes;
    sheet(l,r,y+.062,y+h-.063,d+.014,tint);
    if(i%3===1||i%7===2)sheet(l,r,y+.07,y+h*.31,d+.023,'#586468');
  }
}

// Верхние этажи двух кирпичных секций. По краям зелёный скат доходит
// до пятого этажа, посредине над ним поднимается стенка с шестью окнами.
function crown(f,{a,b,depth,piers},eave,simple){
  const {b:batch,box,sheet}=f.joinery,p=f.point;
  const l=a*f.length,r=b*f.length,w=r-l,x=t=>l+t*w;
  const y=eave+.132,top=y+2.34,h=y+2.62,c=-depth/2;
  const roof=dye(green);
  for(const d of [0,-depth]){
    batch.quad(p(l,y,d),p(r,y,d),p(r,h,c),p(l,h,c),roof);
    const spans=d===0?[[l,x(.18)],[x(.82),r]]:
      [[l,piers[1][0]-2.36],[piers[1][0]+2.36,piers[0][0]-2.36],[piers[0][0]+2.36,r]];
    for(const [u,v] of spans){
      const back=d===0?d-.051:d-.41,front=d===0?d+.41:d+.051;
      box(u-.038,v+.047,y-.076,y+.108,back,front,green);
    }
  }
  for(const end of [l,r]){
    batch.face(p(end,y,0),p(end,h,c),p(end,y,-depth),dye(straw));
    if(simple)continue;
    const outside=end===l?l-.041:r+.041;
    for(const e of [0,-depth]){
      batch.quad(p(outside,y,e),p(outside,h,c),p(outside,h+.126,c),p(outside,y+.126,e),dye(brick));
    }
  }
  box(x(.18),x(.82),y-.173,top,-depth*.41,.067,straw);
  box(x(.18)-.054,x(.82)+.054,top-.036,top+.07,-.406,.112,zinc);
  const apex=top+.807,m=x(.5);
  box(x(.39),x(.61),top-.017,top+.365,-.427,.115,straw);
  for(const d of [-.427,.115])batch.face(p(x(.39),top+.365,d),p(m,apex,d),
    p(x(.61),top+.365,d),dye(straw));
  for(const end of [x(.39),x(.61)]){
    batch.quad(p(end,top+.365,-.466),p(m,apex,-.466),p(m,apex,.169),p(end,top+.365,.169),dye(zinc));
    if(!simple)batch.quad(p(end,top+.365,.169),p(m,apex,.169),
      p(m,apex+.081,.169),p(end,top+.446,.169),dye(brick));
  }
  if(!simple){
    for(let i=0;i<3;i++){
      const q=.545-i*.146;
      for(const s of [-1,1]){
        const dx=s*(1.66-.55*i);
        sheet(m+dx-.324,m+dx+.324,top+.61-q,top+.73-q,.131,brick);
      }
    }
  }
  for(const t of [.234,.339,.444,.556,.661,.766]){
    if(simple)sheet(x(t)-.664,x(t)+.664,y+.304,y+1.666,.104,glass);
    else{
      framed(f,x(t),y+.294,1.38,1.386,.095,2);
      box(x(t)-.738,x(t)+.738,y+.249,y+.315,.064,.204,trim);
    }
  }
  // Задние лестничные выступы доходят до уровня шестого этажа.
  for(const [u,depth]of piers){
    box(u-2.359,u+2.359,y-.159,top+.128,-depth-.135,c+.13,straw);
    box(u-1.39,u+1.39,y-.149,top+.126,-depth-.294,-depth+.257,brick);
    box(u-2.429,u+2.429,top+.122,top+.201,-depth-.349,c+.19,zinc);
    sheet(u-.456,u+.456,y+.192,y+1.599,-depth-.314,trim);
    sheet(u-.391,u+.391,y+.253,y+1.532,-depth-.338,glass);
  }
  for(const t of [.084,.92]){
    box(x(t)-.41,x(t)+.41,h-.79,h+.675,c-.387,c+.246,brick);
    box(x(t)-.492,x(t)+.492,h+.656,h+.763,c-.467,c+.339,zinc);
  }
}

function baffles(f,{at,depth},eave,rise,simple){
  const {b,box}=f.joinery,p=f.point;
  for(const t of at){
    const m=t*f.length,c=-depth/2,top=eave+rise+1.112;
    const red=dye('#984e39');
    // Межсекционная кирпичная стенка выступает над обоими скатами.
    box(m-.197,m+.197,eave+.38,top,-depth*.756,-depth*.244,'#a95c42');
    box(m-.235,m+.235,top-.02,top+.093,-depth*.766,-depth*.234,zinc);
    for(const d of [-depth*.756,-depth*.244]){
      for(const u of [m-.199,m+.199]){
        b.face(p(u,top,d),p(u,top+.258,c),p(u,top,c),red);
      }
      b.quad(p(m-.207,top,d),p(m+.207,top,d),p(m+.207,top+.26,c),p(m-.207,top+.26,c),dye(zinc));
    }
    if(!simple)for(let i=0;i<15;i++){
      const y=top-i*.109;
      for(const u of [m-.202,m+.202])b.quad(p(u,y,-depth*.748),p(u,y,-depth*.252),
        p(u,y+.009,-depth*.252),p(u,y+.009,-depth*.748),dye('#c0886b'));
    }
  }
}

function dormer(f,t,eave){
  const {b,sheet}=f.joinery,p=f.point;
  const m=f.length*t,y=eave+.183,d=-.363,high=y+1.166;
  b.face(p(m-1.304,y,d),p(m+1.304,y,d),p(m,high,d),dye('#57564c'));
  for(const sign of [-1,1]){
    const x=m+1.426*sign;
    b.face(p(x,y,d+.128),p(m,high+.087,d+.128),p(m,high+.087,-4.88),dye(green));
    b.quad(p(x,y,d+.128),p(m,high+.087,d+.128),p(m,high-.03,d+.128),p(x,y-.116,d+.128),dye('#314d43'));
  }
  for(let i=0;i<6;i++){
    const l=.92-.14*i;
    sheet(m-l,m+l,y+i*.146+.079,y+i*.146+.124,d+.025,zinc);
  }
}

function upper(f,k,model,simple=false){
  if(k.weave)weave(f,k.weave);
  if(k.crown)crown(f,k.crown,model.eave,simple);
  if(k.firewalls)baffles(f,k.firewalls,model.eave,model.roofRise,simple);
  if(!simple&&k.dormers)for(const t of k.dormers)dormer(f,t,model.eave);
}

import {detail2} from './komm_2.js';
import {detail6} from './komm_6.js';
import {detail12} from './komm_12.js';
import {detailLibrary} from './komm_library.js';
import {distantOpenings} from './komm_joinery.js';

function finishSurvey(f,face,model,holes,ground,simple){
  switch(face.komm.num){
    case '2':detail2(f,face,model,holes,ground,simple);break;
    case '6':
      if(!simple)f.joinery.tradeSteps=(...options)=>tradeSteps(f,ground,...options);
      detail6(f,face,model,holes,ground,simple);
      detailLibrary(f,face,model,holes,ground,simple);
      break;
    case '12':case '12А':detail12(f,face,model,holes,ground,simple);break;
  }
}

export function kommDistant(f,face,model,b,block,plane,openings){
  const k=face.komm;
  const near={...f,joinery:{b,face,
    box:(l,r,y,h,d,q,c)=>block(b,f,l,r,y,h,d,q,dye(c)),
    sheet:(l,r,y,h,d,c)=>plane(b,f,l,r,y,h,d,dye(c))}};
  if(face.survey){
    if(!face.survey.compact)distantOpenings(near,face,model,openings);
    face.survey.detail?.(near,face,model,null,null,true);
    return;
  }
  if(face.belt)near.joinery.sheet(0,f.length,face.plinth??.47,face.belt.height,.018,face.belt.paint);
  for(const [l,r,y,h,c,d] of k.panels||[])near.joinery.sheet(l*f.length,r*f.length,y,h,d||.014,c);
  upper(near,k,model,true);
  if(k.survey){
    distantOpenings(near,face,model,openings);
    finishSurvey(near,face,model,null,null,true);
  }
}

export function kommFacade(f,face,model,holes,ground){
  upper(f,face.komm,model);
  parapet(f,face,model.eave,holes);
  utilities(f,face,holes);
  shops(f,face.komm,ground);
  if(face.komm.survey)finishSurvey(f,face,model,holes,ground,false);
}

function parapet(f,face,eave,holes){
  const {box,sheet}=f.joinery,k=face.komm,L=f.length;
  if(k.rail){
    const low=eave+(k.num==='15'?.082:.149);
    const a=k.crown?k.crown.b*L+.21:.135;
    const n=Math.ceil((L-a)/2.19);
    for(let i=0;i<=n;i++){
      const x=a+(L-a-.124)*i/n;
      sheet(x-.023,x+.023,low-.081,low+.473,-.126,zinc);
    }
    for(const h of [.205,.464])sheet(a,L-.113,low+h,low+h+.035,-.118,zinc);
  }
  if(k.vents&&L>10){
    const n=Math.floor(L/k.vents),y=eave-.507;
    for(let i=0;i<n;i++){
      const x=L*(i+.5)/n;
      if(k.crown&&x<k.crown.b*L||holes.some(u=>u.top>y-.097&&Math.abs(u.u-x)<u.half+.14))continue;
      sheet(x-.092,x+.092,y-.144,y+.144,.029,'#473f37');
      sheet(x-.097,x+.098,y-.176,y-.141,.04,'#b4aa96');
    }
  }
  for(const t of k.awnings||[]){
    // Зазор над балконами последнего этажа и оцинкованные козырьки.
    const width=k.num==='9'?2.426:1.632,x=t*L;
    box(x-width,x+width,eave-.457,eave-.368,-.034,1.193,zinc);
  }
  for(const t of k.piers||[]){
    const x=t*L,l=x-(t===0?0:.098),r=x+(t===1?0:.098);
    const h=eave+(t===0||t===1?.598:.224);
    box(l,r,.654,h,-.047,.729,'#c6bcad');
    box(l-.044,r+.044,h,h+.085,-.203,.784,zinc);
    sheet(l,r,.654,h,.746,'#dcd8cf');
    for(let j=1;j<10;j++){
      const y=.67+2.8*j;
      sheet(l,r,y-.026,y+.026,.757,'#a09b90');
    }
  }
  if(k.cornerPilaster)for(const x of [.385,L-.385]){
    box(x-.188,x+.187,.532,eave+.289,-.056,.168,'#aca08c');
    box(x-.245,x+.242,eave+.25,eave+.323,-.171,.232,zinc);
  }
  for(const t of k.dividers||[]){
    const x=t*L;
    box(x-.176,x+.176,.559,eave+.396,-.096,.277,'#ab9b85');
    box(x-.206,x+.206,eave+.374,eave+.456,-.136,.335,zinc);
  }
  for(const t of k.pilots||[]){
    const x=t*L;
    for(const q of [-1,1]){
      const u=x+q*1.338;
      box(u-.098,u+.098,3.37,eave+.185,-.043,.21,brick);
      sheet(u-.105,u+.107,3.37,eave+.185,.232,'#aa533b');
    }
    box(x-1.46,x+1.46,eave+.071,eave+.156,-.256,.239,brick);
  }
  if(k.stairs)for(const t of [1/6,.5,5/6]){
    const x=t*L;
    for(const u of [-2.679,0,2.679]){
      sheet(x+u-.055,x+u+.055,3.19,eave-.81,.022,'#dbd7c8');
    }
    for(const h of holes.filter(v=>v.kind==='window'&&v.half>.9&&Math.abs(v.u-x)<1.82)){
      const y=h.bottom+.665;
      sheet(h.u-h.half,h.u+h.half,y,y+.053,.058,'#c7c9be');
    }
  }
}

function utilities(f,face,holes){
  const {box,sheet}=f.joinery,k=face.komm,L=f.length;
  if(k.portal){
    for(const h of holes)if(h.kind==='through'&&!h.recessed){
      for(const s of [-1,1]){
        const x=h.u+s*(h.half+.078);
        box(x-.068,x+.068,-.61,h.top,-.074,.061,'#b3ab9a');
      }
      box(h.u-h.half-.198,h.u+h.half+.198,h.top,h.top+.167,-.034,.056,'#aba894');
    }
  }
  if(!k.pipe)return;
  const y=k.pipe,gas='#bc8d38';
  // Учитываем лестничные окна, козырьки и арки. Пустые участки над
  // проездами тоже остаются пустыми в геометрии трубы.
  const cuts=holes.filter(h=>h.bottom<y+.047&&h.top+(h.kind==='door'?.44:.091)>y)
    .map(h=>[h.u-h.half-.093,h.u+h.half+.093]);
  for(const [u,v,,w,h] of face.signs||[])if(Math.abs(v-y)<h*.5+.05)cuts.push([u*L-w*.5-.07,u*L+w*.5+.07]);
  const line=(l,r)=>{
    if(r-l<.39)return;
    box(l,r,y-.039,y+.039,.141,.221,gas);
    sheet(l,r,y+.015,y+.047,.225,'#d8a64e');
    for(let x=l+.586;x<r-.134;x+=3.243)box(x-.027,x+.027,y-.089,y+.056,-.01,.239,'#6a5c45');
  };
  let start=.131;
  for(const [l,r] of cuts.sort((a,b)=>a[0]-b[0])){
    line(start,l);
    start=Math.max(start,r);
  }
  line(start,L-.13);
  for(const x of [.171,L-.171]){
    if(holes.some(h=>h.bottom<y&&Math.abs(h.u-x)<h.half+.186))continue;
    box(x-.035,x+.035,.347,y+.033,.139,.218,gas);
    box(x-.047,x+.047,.17,.557,.126,.228,'#4f4b43');
  }
}

function grade(f,ground,x,d){
  const [px,y,pz]=f.point(x,0,d);
  return ground.heightAt(px,pz)-y;
}

// Крыльца небольших витрин. Длина марша определяется по земле у подножия.
// Под лестницей остаётся бетонная щека, примыкающая к грунту на склоне.
function tradeSteps(f,ground,x,threshold,width,d,colour,rails,ramp=false){
  const {box,b}=f.joinery,p=f.point;
  let n=1,h=.162,base=0;
  const tread=.314,l=x-width/2,r=x+width/2;
  for(;n<=10;n++){
    const q=d+n*tread,ys=[l,x,r].map(u=>grade(f,ground,u,q));
    base=Math.min(...ys,grade(f,ground,l,.17),grade(f,ground,r,.17))-.224;
    h=Math.max(.041,(threshold-Math.max(...ys))/n);
    if(h<=.183)break;
  }
  const front=d+.36;
  b.flight?.(f,l,r,front,tread,threshold,h,n);
  box(l,r,base,threshold,-.108,front,colour);
  box(l-.017,r+.017,threshold-.048,threshold+.014,-.108,front+.035,zinc);
  for(let i=1;i<n;i++){
    const q=front+i*tread,t=threshold-i*h;
    box(l,r,base,t,q-tread-.024,q,colour);
    box(l-.01,r+.01,t-.043,t+.007,q-tread-.027,q+.013,zinc);
  }
  if(ramp)kommRamp(b,f,r,threshold,ground.heightAt,f.length-r-.105,dye(iron));
  if(!rails||n<2)return;
  const last=front+(n-1)*tread,low=threshold-(n-1)*h;
  for(const u of [l+.066,r-.066]){
    for(const [d,t] of (ramp&&u>x?[[front-.046,threshold],[last-.043,low]]:[[.163,threshold],[front-.046,threshold],[last-.043,low]]))
      box(u-.025,u+.025,t-.055,t+.92,d-.022,d+.023,iron);
    for(const v of [.458,.917]){
      if(!ramp||u<x)box(u-.026,u+.026,threshold+v-.034,threshold+v,.133,front,iron);
      for(const du of [-.026,.026]){
        const z=u+du;
        b.quad(p(z,threshold+v,front-.048),p(z,low+v,last-.028),p(z,low+v-.043,last-.028),p(z,threshold+v-.043,front-.048),dye(iron));
      }
    }
  }
}

function shopfront(f,ground,x,width,kind){
  const {box,sheet}=f.joinery;
  const brown='#654f46',one=kind==='one',fifteen=kind==='fifteen';
  const l=x-width/2,r=x+width/2,depth=one?.12:fifteen?.324:.244;
  const q=one?.69:.625,door=x+(fifteen?1.42:one?-.544:0);
  const base=Math.max(q,Math.min(.879,grade(f,ground,door,1.7)+.12));
  const h=one?3.25:3.218,frame=one||fifteen?'#483c35':'#d6d6c9';
  const col=one?'#857b72':fifteen?'#645348':'#8b8374';
  box(l,r,base-.256,h,-.035,depth,col);
  const back=depth+.019;
  for(const [a,b] of [[l+.066,door-.797],[door+.797,r-.066]]){
    framed(f,(a+b)*.5,base+.14,b-a,h-base-.22,back,Math.ceil((b-a)/1.07),frame,fifteen?'#333d35':'#4a514e');
    sheet(a,b,base+.883,base+.972,back+.023,frame);
  }
  framed(f,door,base,1.541,h-base-.076,back+.016,2,frame);
  sheet(door-.762,door+.762,base+2.043,base+2.115,back+.04,frame);
  box(door+.145,door+.172,base+.642,base+1.331,back+.051,back+.112,trim);
  if(!fifteen){
    box(l-.153,r+.153,h-.059,h+.072,-.066,one?1.66:1.269,brown);
    for(const a of [l+.174,r-.174])box(a-.042,a+.042,base-.09,h,-.01,depth+.06,brown);
  }
  tradeSteps(f,ground,door,base,fifteen?1.99:one?2.69:2.331,one?1.419:fifteen?1.264:1.167,col,true,fifteen);
}

function shops(f,k,ground){
  const {box,sheet}=f.joinery,L=f.length;
  if(k.shop==='one'){
    for(const t of [.107,.893])shopfront(f,ground,t*L,5.402,k.shop);
    for(const t of [.303,.697]){
      const x=t*L;
      framed(f,x,1.117,5.268,1.556,.063,8,'#bfc0b5');
      for(let i=-13;i<=13;i++){
        const q=x+i*.188;
        sheet(q-.015,q+.015,1.056,2.721,.114,'#433f39');
      }
      box(x-2.689,x+2.689,.973,1.101,-.038,.158,'#b6afa1');
    }
  }
  if(k.shop==='thirteen')shopfront(f,ground,L*.035,5.625,k.shop);
  if(k.shop==='fifteen')shopfront(f,ground,L*.869,6.059,k.shop);
  if(k.tambour){
    const x=k.tambour*L;
    box(x-1.821,x+1.821,-.723,1.558,-.088,1.174,'#c4bb9d');
    box(x-1.764,x+1.764,1.55,3.183,-.052,1.128,'#bdb199');
    box(x-1.868,x+1.868,3.17,3.268,-.044,1.26,'#5e5a51');
    framed(f,x,1.61,3.455,1.522,1.154,5,'#554c41','#64675f');
  }
  if(k.shop==='corner'||k.shop==='bank'){
    const bank=k.shop==='bank',span=(k.crown.b-k.crown.a)*L;
    for(const t of [.115,.5,.885]){
      // У банка средние опоры сдвинуты к краю плиты (bankDetails),
      // у боковых витрин пилястры проходят за внутренним поручнем.
      if(bank&&t===.5)continue;
      const x=k.crown.a*L+t*span,d=bank?.174:t===.5?1.004:.49;
      for(const side of [-1,1]){
        const u=x+side*(t===.5?2.65:2.40);
        box(u-.224,u+.224,-.614,3.384,d-.297,d+.01,brick);
        box(u-.252,u+.252,-.622,.501,d-.327,d+.036,'#a69984');
      }
      if(bank)continue;
      // В отличие от банка, у 6/1 под центральной лоджией две
      // глухие двери и боковые витрины под остальными лоджиями.
      const y=.658;
      framed(f,x,y+.017,1.495,2.144,.041,2,'#80503d','#52362b');
      if(t!==.5){
        for(const s of [-1,1])framed(f,x+s*1.504,y+.632,1.146,1.445,.064,2);
      }else box(x-2.909,x+2.909,3.014,3.152,-.142,1.235,green);
      tradeSteps(f,ground,x,y,1.893,.921,'#b49c84',false);
    }
  }
}
