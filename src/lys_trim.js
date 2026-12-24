import { Color } from 'three';

const zinc='#a9aba6',metal='#57554d',ivory='#e2dfd5',pipe='#b7a05a';
const sheetMetal=new Color('#767872'),lead=new Color('#888780'),brace=new Color('#555448');
function grade(f,ground,u,d){
  const [x,y,z]=f.point(u,0,d);
  return ground.heightAt(x,z)-y;
}

function balconies82(f,face,H,simple){
  const {sheet,box}=f.joinery,L=f.length;
  const rust='#99573c',light='#ac6a47';
  for(const u of face.survey.lattice||[]){
    // Полосы из красного кирпича. Подоконный пояс непрерывен, в
    // середине одного простенка оставлен ещё один узкий прямоугольник.
    for(let k=0;k<5;k++){
      const y=1.024+k*2.83;
      for(const x of [-2.945,-.776,.542,2.71])sheet(u+x,u+x+.235,y,y+2.112,.034,rust);
      sheet(u-2.945,u+2.945,y,y+.237,.036,rust);
      sheet(u-2.945,u+2.945,y+1.869,y+2.112,.036,rust);
      if(simple)continue;
      sheet(u-2.945,u+2.945,y-.237,y-.068,.039,light);
      for(const x of [-2.937,-.776,.55,2.714])for(let j=1;j<=6;j++){
        const v=y+j*.298;
        sheet(u+x,u+x+.217,v,v+.016,.04,light);
      }
    }
  }
  if(face.survey.endPattern){
    // Яндекс, 15.08.2025. На каждом из двух торцов крупная рамка
    // разрывается посередине, в просвете остаётся один квадрат.
    const pattern=['1110111','1111111','1100011','0100010','1101011','1000001','0000000','1100011','1110111'];
    const dx=L*.126,h=1.428;
    pattern.forEach((row,i)=>[...row].forEach((bit,j)=>{
      if(bit==='0')return;
      const x=L*.058+j*dx,y=1.664+h*(8-i),t=y+h;
      sheet(x,x+dx,y,y+.177,.035,rust);
      sheet(x,x+dx,t-.176,t,.035,rust);
      sheet(x,x+.195,y+.177,t-.176,.035,rust);
      sheet(x+dx-.195,x+dx,y+.177,t-.176,.035,rust);
    }));
    // Видимый с кольца серый ремонтный пояс есть на северном торце.
    if(face.survey.edge===7)sheet(.057*L,L-.103,3.126,4.921,.045,'#8d8478');
  }
  // Парапет с перепадами высоты у глубоких лоджий.
  const topRuns={0:[[6.08,24],[36.61,54.61],[60.78,L-3.26]],
    2:[[3.35,9.32],[15.55,L]],3:[[0,L]],4:[[3.3,L]],
    6:[[0,12.8],[19.44,45.58],[52.27,L]],7:[[0,L]]};
  for(const [a,b] of topRuns[face.survey.edge]||[]){
    box(a,b,H+.146,H+.698,-.34,.037,'#ab9f8e');
    box(a-.025,b+.025,H+.697,H+.745,-.38,.073,metal);
    if(!simple)for(let x=a+.825;x<b-.464;x+=3.776)
      sheet(x-.053,x+.053,H+.186,H+.331,.052,metal);
  }
}

function courtyard(f,face,holes,ground){
  const {box,sheet,b}=f.joinery,p=f.point;
  const corner=face.survey.key==='Л82',panel=face.survey.key==='Л76А';
  for(const h of holes){
    const {u,half,top:t,bottom:y}=h;
    // Три горизонтальные фрамуги над входом, под нижней — козырёк.
    if(h.kind==='window'&&t-y>1.85){
      const a=y+.322*(t-y);
      sheet(u-half+.059,u+half-.059,a-.037,a+.035,-.102,ivory);
    }
    if(h.kind!=='door'||h.outline.shop)continue;
    const foot=grade(f,ground,u,1.29);
    const height=corner?t+.257:panel?t+.42:t+.202;
    const wide=corner?1.796:panel?1.18:1.02,depth=corner?1.733:1.221;
    box(u-wide,u+wide,height-.139,height,.0,depth,corner?'#c7c4b5':'#908a7d');
    box(u-wide-.034,u+wide+.034,height,height+.048,-.056,depth+.038,metal);
    if(corner){
      // Белёная поперечная стенка не заходит на марш. Короткий
      // простенок напротив позволяет видеть дверь сбоку из двора.
      for(const sign of [-1,1]){
        const x=u+sign*1.19,d=sign<0?1.43:.34;
        box(x-.122,x+.122,Math.min(foot,grade(f,ground,x,d))-.14,height-.112,.008,d,ivory);
      }
      for(const s of [-1,1])sheet(u+s*1.1-.414,u+s*1.1+.414,-.04,height-.123,.031,'#d1cec2');
      box(u-1.38,u-.946,t-.228,t-.056,.037,.089,ivory);
    }else{
      if(panel){
        sheet(u-.831,u+.831,t-.01,height-.071,.034,'#a87242');
        for(let j=1;j<8;j++)sheet(u-.83+j*.205,u-.816+j*.205,t,height-.103,.042,'#8f5b38');
      }
      for(const x of [u-wide+.106,u+wide-.106]){
        box(x-.033,x+.033,height-.578,height-.112,.048,.104,metal);
        b.quad(p(x,height-.564,.092),p(x,height-.499,.092),
          p(x,height-.127,.942),p(x,height-.127,.822),brace);
      }
    }
    box(u-.148,u+.148,height-.192,height-.14,.367,.525,'#ecd9b2');
  }
  if(corner)return;
  // Низкие наклонные крышки подвальных сходов под центральными окнами.
  for(const v of face.survey.cellars||[]){
    const a=v*f.length-2.63,r=v*f.length+2.63;
    const y=Math.min(grade(f,ground,a,1.18),grade(f,ground,r,1.18))-.102;
    box(a,r,y,1.081,.009,1.17,'#b8b1a2');
    box(a-.035,r+.035,1.055,1.121,.009,1.226,metal);
    b.quad(p(a-.034,1.282,.015),p(r+.034,1.282,.015),
      p(r+.034,1.126,1.258),p(a-.034,1.126,1.258),sheetMetal);
    for(let x=a+.242;x<r-.121;x+=.59)
      b.quad(p(x,1.294,.017),p(x+.043,1.294,.017),p(x+.043,1.137,1.249),p(x,1.137,1.249),lead);
    for(const x of [a,r])b.face(p(x,1.069,.026),p(x,1.293,.026),p(x,1.074,1.194),lead);
  }
}

// Гладкая штукатурка. Полоса прерывается у откосов каждой двери
// и витрины, в том числе на наклонном фасаде 72-го.
function renderShopWall(f,face,holes){
  const {sheet}=f.joinery;
  for(const [l,r,y,t,c] of face.survey.wash){
    const a=l*f.length,b=r*f.length;
    if(!holes){sheet(a,b,y,t,.014,c);continue;}
    const openings=holes.filter(h=>h.bottom<t&&h.top>y&&h.u+h.half>a&&h.u-h.half<b)
      .sort((v,w)=>v.u-w.u);
    let x=a;
    for(const h of openings){
      const lo=Math.max(a,h.u-h.half),hi=Math.min(b,h.u+h.half);
      if(x<lo)sheet(x,lo,y,t,.018,c);
      if(h.bottom>y)sheet(lo,hi,y,h.bottom,.018,c);
      if(h.top<t)sheet(lo,hi,h.top,t,.018,c);
      x=hi;
    }
    if(x<b)sheet(x,b,y,t,.018,c);
  }
}

function serviceBox(f,face,ground,simple){
  const {box,sheet}=f.joinery;
  const {a,r,d}=face.survey.annex;
  const y=simple?-.261:Math.min(grade(f,ground,a,d),grade(f,ground,r,d))-.165;
  box(a,r,y,2.453,.0,d,'#89857d');
  box(a-.086,r+.088,2.449,2.549,-.054,d+.132,'#c3a04d');
  if(simple)return;
  sheet(a+.118,r-.134,.033,2.19,d+.02,'#a8a8a2');
  for(let h=.107;h<2.15;h+=.252)
    sheet(a+.123,r-.15,h,h+.018,d+.029,'#96968e');
  for(let x=a+.424;x<r-.34;x+=.781){
    sheet(x-.053,x+.053,2.199,2.311,d+.014,'#3e3d38');
    box(x-.031,x+.031,2.541,2.575,.0,d+.134,'#a99a68');
  }
  const u=(a+r)*.5;
  sheet(u-.029,u+.029,.016,2.215,d+.041,metal);
  sheet(u-.29,u+.29,.977,1.021,d+.056,metal);
  // Кондиционер и крашеное пятно над кровлей пристройки.
  sheet(5.37,10.644,2.563,3.986,.018,'#dccba3');
  box(3.35,4.31,3.186,3.951,.047,.44,ivory);
  sheet(3.449,4.03,3.261,3.843,.45,'#8d8881');
  for(let h=3.295;h<3.85;h+=.054)sheet(3.469,4.022,h,h+.012,.455,'#b4b0a3');
  box(4.088,4.123,2.461,3.244,.108,.152,metal);
  box(.748,1.025,2.148,4.447,.119,.351,zinc);
  for(const y of [2.6,3.456,4.034])box(.693,1.061,y,y+.091,.104,.393,metal);
  box(.505,1.261,2.126,2.459,.115,.577,zinc);
}

function shop80(f,face,simple){
  const {box,sheet}=f.joinery;
  const {windows,lo,at}=face.survey.shop,L=f.length;
  const start=L*lo;
  box(start,L,3.141,3.234,.002,.236,'#b77466');
  box(L-6.389,L-2.198,3.216,4.143,.004,.196,'#292747');
  if(simple)return;
  const canopy=face.apartmentBays.find(bay=>bay.cover==='canopy');
  if(canopy){
    const u=canopy.at*L;
    for(const x of [u-canopy.width/2+.022,u+canopy.width/2-.022])
      box(x-.019,x+.019,canopy.base+.74,canopy.base+canopy.height-.081,.876,.931,'#677474');
  }
  const door=L*at;
  // Рольставни опущены на разную высоту, как на летней панораме.
  for(const [i,u] of windows.entries()){
    const x=L*u,y=i?1.738:2.089;
    box(x-.925,x+.925,2.468,2.678,.017,.146,zinc);
    sheet(x-.808,x+.808,y,2.489,.024,'#adb1af');
    for(let h=y;h<2.451;h+=.075)sheet(x-.808,x+.808,h,h+.013,.04,'#8d8c88');
    for(const offset of [-.845,.818])box(x+offset,x+offset+.041,.956,2.493,.03,.093,zinc);
  }
  // Полоса цокольного камня прерывается у низкого входа в магазин.
  for(const [a,r] of [[start,door-.575],[door+.575,L]]){
    sheet(a,r,-.075,.37,.037,'#7d766f');
    for(let x=a;x<r-.1;x+=.361){
      const y=.329+.106*Math.sin(x*14);
      sheet(x,Math.min(x+.357,r),.07,y,.051,Math.sin(x*5)>0?'#95877d':'#706960');
    }
  }
  box(door-.773,door+.786,2.231,2.315,.0,.376,'#895c51');
  box(door-.753,door-.676,.084,2.302,.0,.461,'#aa7361');
  box(door+.679,door+.748,.084,2.302,.0,.426,'#aa7361');
  box(door-.436,door+.437,2.467,3.067,.063,.397,ivory);
  sheet(door-.298,door+.373,2.51,3.01,.4,'#777674');
  for(let h=2.537;h<3;h+=.061)sheet(door-.306,door+.39,h,h+.017,.403,'#b9b6ab');
}

function panel(f,face,H){
  const {sheet}=f.joinery,L=f.length;
  const n=L>40?36:7;
  for(let k=0;k<n;k++){
    const x=(k+.5)*L/n;
    sheet(x-.213,x+.213,H-.56,H-.345,.028,'#403b34');
    sheet(x-.226,x+.226,H-.588,H-.557,.034,'#d3beb1');
  }
  // Пятна выветренного красного покрытия не переходят на соседнюю
  // панель. Узкие простенки чередуются с плитами под окнами.
  for(const [j,axes] of face.windows.entries()){
    if(j>=5)break;
    for(const [i,v] of axes.entries()){
      const row=face.widths[j],x=v*L,w=(Array.isArray(row)?row[i]:row)/2+.14;
      const tone=['#c18572','#c38b78','#d29a88','#d5a997','#be7d6a'][(j*13+i*3)%5];
      const y=face.sills[j];
      sheet(x-w,x+w,y-.712,y-.027,.008,tone);
    }
  }
}

export function lysvaDetail(f,face,model,holes,ground,simple){
  const {key,court,shop,edge}=face.survey;
  const L=f.length,{box,sheet}=f.joinery,H=model.eave;
  if(face.survey.wash)renderShopWall(f,face,holes);
  if(face.survey.annex)serviceBox(f,face,ground,simple);
  if(key==='Л82')balconies82(f,face,H,simple);
  if(shop)shop80(f,face,simple);
  if(simple)return;
  if(court)courtyard(f,face,holes,ground);
  if(key==='Л76А')panel(f,face,H);
  if(key==='Л78'&&court){
    // Невысокий цветной штакетник у крайнего подъезда, май 2019 г.
    const colours=['#416dab','#77a36a','#477d94','#d1a554','#aa5c6a'];
    for(const [l,r] of [[53.6,58.96],[62.68,67.88]]){
      for(let u=l;u<r;u+=1.21){
        const end=Math.min(r,u+1.21),y=grade(f,ground,(u+end)/2,4.2);
        box(u,end,y+.24,y+.31,4.17,4.218,metal);
      }
      for(let i=0,u=l+.08;u<r;u+=.18,i++){
        const y=grade(f,ground,u,4.23);
        box(u-.07,u+.07,y-.04,y+.61,4.219,4.25,colours[i%5]);
      }
    }
  }
  if(model.roofForm==='hip'){
    // Тёмное подшитое карнизное поле и ряд продухов под скатом.
    box(-.034,L+.034,H-.248,H-.133,.044,.236,key==='Л74'||key==='Л80'?'#7c4540':'#675a4c');
    for(let x=1.42;x<L-.8;x+=2.846)
      sheet(x-.119,x+.119,H-.414,H-.274,.047,'#534939');
  }
  if(court||key==='Л80'&&edge===0){
    const y=key==='Л76А'?2.829:key==='Л82'?2.961:2.991;
    box(0,L,y,y+.073,.118,.193,pipe);
    for(let x=1.32;x<L-.2;x+=3.47)
      box(x-.029,x+.028,y-.042,y+.114,.008,.209,metal);
  }
  if(key==='Л72'&&court){
    // Понижение к магазину. Белая краска выступающего цоколя.
    for(const [a,b] of [[.588,.594],[.615,.884],[.907,1]])sheet(a*L,b*L,-.85,.661,.029,'#c9c2b3');
  }
  if(key==='Л80'&&edge===0){
    box(.55,.97,3.318,3.902,.044,.422,ivory);
    sheet(.602,.92,3.361,3.862,.426,'#858583');
  }
  for(let u=1.425;u<L-.8;u+=5.69){
    if(shop&&u/L>shop.lo||key==='Л72'&&edge===1&&u/L<.298)continue;
    if(holes.some(h=>h.bottom<.734&&Math.abs(h.u-u)<h.half+1.012))continue;
    const y=face.plinth-.41;
    if(grade(f,ground,u,.16)>.052+y)continue;
    sheet(u-.26,u+.26,y,y+.217,.044,'#514e47');
    for(const h of [y+.07,y+.14])sheet(u-.25,u+.25,h,h+.012,.048,'#9e9387');
  }
}

// Северный торец универсама по панораме от 15.08.2025 у перехода.
// Вход расположен левее середины. Двускатная кровля идёт в глубину
// здания, хотя фасад длиннее боковой стороны.
const orange='#de661e',grass='#50993f',tile='#e6e4d9',warm='#e0c88b';
export function market(wing){
  const m=wing.profile;
  m.ridge='across';m.roofRise=3.84;m.gablePaint=warm;m.wall=warm;
  m.edgeFaces=m.edgeFaces.map((old,i)=>{
    const face={...old,windows:[],sills:[],heights:[],widths:[],entries:[],signs:[],
      cladding:[],foundation:'#888679',downpipes:[.015,.985],pipe:'#674d3c',bands:[],
      survey:{ownTrim:true,edge:i,detail:farMarket},eastShopDetail:marketFront};
    function row(at,y,w,h){
      face.windows.push(at);face.sills.push(y);face.heights.push(h);face.widths.push(w);
    }
    for(const [y,h,color] of [[.13,.46,grass],[.59,.451,tile],[1.041,1.557,tile],
      [2.598,.404,tile],[3.002,1.147,i===1?grass:orange]])face.bands.push([y,h,.066,color]);
    if(i===0){
      row([.763],1.041,2.494,1.557);
      face.entries=[{at:.635,width:1.525,height:2.23,bottom:.294,paint:'#b64f1d',steps:true,run:1.13}];
      face.signs=[
        [.362,3.565,'монетка',6.26,1.17,orange,'#fff9f2',.15],
        [.509,3.71,'м',1.028,1.04,'#8fb325',ivory,.196],
        [.806,3.576,'УНИВЕРСАМ',5.96,.973,orange,'#fff9f2',.15],
        [.498,6.282,'МЕБЕЛЬ',7.743,1.207,'#eee8dc','#af8d67',.181],
        [.498,5.184,'созданная с любовью',7.743,.945,'#eee8dc','#926e59',.181],
        [.498,4.501,'кухни   •   диваны   •   шкафы-купе',7.743,.401,'#655149',ivory,.181],
        [.858,6.134,'FIX price',3.456,1.021,'#357640','#eeeef2',.154],
        [.50,8.414,'Брагина',2.571,.721,'#fff9ef','#8f3931',.32]
      ];
    }else if(i===1){
      row([.13,.351,.571,.809],5.18,2.248,1.216);
    }else if(i===2){
      row([.11,.413,.749],5.18,1.579,1.216);
    }else{
      if(old.entries[0])face.entries.push({...old.entries[0],width:1.45,bottom:.24});
      row([.16,.4,.65,.841],5.18,1.873,1.216);
    }
    return face;
  });
}
function farMarket(f,face,model,holes,ground,simple){
  if(!simple)return;
  const {sheet}=f.joinery,L=f.length;
  sheet(0,L,.246,3.132,.013,tile);
  sheet(0,L,.34,.674,.019,grass);
  sheet(0,L,3.012,4.16,.023,face.survey.edge===1?grass:orange);
  if(face.survey.edge===0)sheet(L*.345,L*.652,4.32,6.96,.023,tile);
}
function marketFront({f,face,i,solid,post,batch}){
  const L=f.length,p=f.point;
  const trim='#b0aa9e';
  for(let x=.215;x<L-.383;x+=1.042){
    if(face.entries.some(e=>Math.abs(L*e.at-x)<e.width*.5+.095))continue;
    const blocked=i===0&&Math.abs(.763*L-x)<1.3;
    solid(x-.009,x+.009,.551,blocked?1.002:3.0,.068,.081,trim);
  }
  for(const h of [1.024,1.568,2.077,2.579]){
    const gaps=face.entries.map(e=>[L*e.at-e.width*.5-.06,L*e.at+e.width*.5+.06]);
    if(i===0)gaps.push([L*.763-1.27,L*.763+1.27]);
    let start=.034;
    for(const [a,b] of gaps){
      solid(start,a,h,h+.016,.067,.082,trim);start=b;
    }
    solid(start,L-.03,h,h+.016,.067,.082,trim);
  }
  if(i!==0)return;
  const u=L*.635,ash='#b4a897';
  solid(u-1.237,u+1.237,2.632,3.216,.003,1.007,orange);
  for(const x of [u-.875,u+.875]){
    solid(x-.121,x+.121,.067,2.718,.024,.215,orange);
    for(const d of [.22,1.02])post(x,.165,1.23,d,.047,ash);
    for(const h of [.801,1.199])solid(x-.022,x+.022,h,h+.034,.12,1.067,ash);
  }
  for(const x of [u-.772,u,u+.752])solid(x-.041,x+.042,.293,2.6,.074,.103,'#bf4d1b');
  solid(u-.769,u+.769,.271,1.009,.074,.101,'#b25224');
  solid(u-.769,u+.769,2.408,2.645,.074,.101,orange);
  // Козырёк и ограждение площадки, поручень вдоль стены у витрины.
  const last=u+4.726;
  for(const [d,s] of [[1.033,0],[.209,.018]]){
    const start=u+.914;
    for(const q of [0,.5,1])post(start+(last-start)*q,-.146,1.199-.325*q,d,.038,zinc);
    for(const h of [.825,1.211])
      batch.quad(p(start,h,d+s),p(last,h-.325,d+s),p(last,h-.287,d+s),p(start,h+.038,d+s),lead);
  }
  batch.quad(p(u+.812,.281,.125),p(u+.812,.281,1.052),p(last,-.12,1.052),p(last,-.12,.125),lead);
  batch.quad(p(u+.812,.281,1.054),p(last,-.12,1.054),p(last,-.588,1.054),p(u+.812,-.588,1.054),sheetMetal);
  solid(L*.498-3.904,L*.498+3.904,4.287,6.924,.001,.137,tile);
  solid(L*.65,L*.971,5.608,6.671,.006,.114,'#357640');
  solid(L*.65,L*.971,6.656,6.738,.022,.134,'#344369');
  // Две вентиляционные решётки по сторонам вывески под коньком.
  for(const x of [L*.39,L*.61]){
    solid(x-.74,x+.74,8.168,8.686,.168,.27,trim);
    for(let h=8.2;h<8.68;h+=.082)solid(x-.72,x+.72,h,h+.024,.27,.299,ivory);
  }
}
