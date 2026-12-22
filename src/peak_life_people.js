import {between,sketch} from './peak_life_mesh.js';
import {cycle,grip,hip,pedal} from './peak_life_cycle.js';

const skins=['#dbac89','#ddb797','#c89471','#e3ba99','#d5a385','#ba8768'];
const hair=['#603d29','#a57945','#48352a','#342c23','#77644c','#70503b','#584334','#865634'];
const jackets=['#6d8985','#5b5e51','#996b51','#56697b','#b69c6f','#7c493d','#807462','#838583'];
const dresses=['#95493c','#496a67','#526e8a','#985f64','#a48544','#694b60','#66828b','#8e5933','#446a84'];
const kerchiefs=['#c48352','#c0a176','#cbcfbb','#994840','#bb9b5c','#67908c'];
const linen='#f0ebd5',scarf='#af2f1f',collar='#d6d0b8',shoe='#3a322b',sole='#272523';
const plum='#714c45',leather='#74462b',buckle='#bc9960',navy='#334354',coal='#333531';
const hat='#463b34';

function face(base,s,h,person) {
  const {id,female,child,miner,uniform,skin,hairTone,cover,ride}=person;
  const yaw=ride?0:(id%7-3)*.075,co=Math.cos(yaw),si=Math.sin(yaw);
  const {rod,box,form,loft,quad,tri}=sketch(person.batch,
    (x,y,z)=>base.p(s+x*co-y*si,x*si+y*co,h+z));
  // Lower jaw, cheekbones, brow and crown.
  form([[-.113,.025,0,.052,.052],[-.081,.009,0,.085,.074],
    [-.021,.003,0,.101,.085],[.061,-.005,0,.098,.086],[.1,-.009,0,.081,.073]],skin,10,1);
  // A swept fringe; the longer back follows the neck.
  const capped=miner||uniform||cover&&!female;
  const cut=capped?.061:.049;
  const fringe=[[-.105,-.069],[-.069,-.024],[-.005,.012],[.039,.031],[.093,cut],[.097,cut]];
  const contour=(k,i)=>[fringe[i][0],k*[.026,.079,.092,.087,.044,.009][i],fringe[i][1]];
  const low=[...fringe.map((_,i)=>contour(-1,i)),...fringe.map((_,i)=>contour(1,5-i))];
  const crown=low.map(([x,q])=>[x*.88-.012,q*.95,capped?.078:.1+Math.abs(x)*.063]);
  loft([low,crown,crown.map(([x,q])=>[x*.58-.006,q*.54,capped?.094:.131])],hairTone,2);
  // Small features are intentionally low contrast and readable in profile.
  for(const sign of [-1,1]){
    form([[-.049,-.012,sign*.084,.016,.01],[-.021,-.013,sign*.084,.022,.015],
      [.003,-.011,sign*.083,.015,.012]],skin,5,0);
    quad([.100,.022*sign,.001],[.101,.022*sign,.01],[.095,.046*sign,.01],[.094,.046*sign,.001],'#513b30');
    rod([.099,.02*sign,.022],[.09,.051*sign,.024],.004,hairTone,4,.003,0);
  }
  const apex=[.123,0,-.031],top=[.102,0,.003];
  for(const sign of [-1,1])tri(apex,top,[.098,.018*sign,-.044],skin);
  tri([.098,-.018,-.044],[.098,.018,-.044],apex,'#ae7557');
  rod([.098,-.023,-.066],[.098,.023,-.066],.0038,'#995d49',4,.0038,0);
  if(miner){
    const helmet=['#e0c998','#c99d52','#ccd1bc','#645b4a'][id%4];
    form([[.047,-.002,0,.119,.107],[.085,-.005,0,.118,.105],[.144,-.008,0,.081,.075],[.156,-.005,0,.048,.042]],helmet,10);
    form([[.044,.022,0,.148,.113],[.054,.022,0,.148,.113]],helmet,10);
    form([[.072,-.005,0,.12,.109],[.086,-.005,0,.118,.107]],'#494940',10,0);
    rod([-.094,0,.112],[.067,0,.156],.009,helmet,5);
    box(.099,.138,-.022,.022,.054,.123,coal);
    rod([.121,0,.097],[.157,0,.097],.041,coal,9);
    rod([.157,0,.097],[.16,0,.097],.031,'#ece2b3',9);
    rod([-.106,-.042,.082],[-.138,-.076,-.122],.006,coal,4);
    rod([-.138,-.076,-.122],[-.189,-.178,-.584],.006,coal,4);
  }else if(uniform){
    form([[.044,-.003,0,.116,.099],[.064,.013,0,.137,.116],[.112,.012,0,.125,.106]],navy,9);
    form([[.017,0,0,.114,.1],[.057,0,0,.116,.101]],'#242629',9,0);
    form([[.042,.006,0,.118,.101],[.05,.009,0,.12,.104]],'#9e4739',9,0);
    form([[.006,.092,0,.074,.093],[.019,.092,0,.074,.093]],'#312a24',8);
    rod([.117,0,.053],[.133,0,.053],.018,buckle,7);
  }else if(cover) {
    const textile=kerchiefs[id%kerchiefs.length];
    if(female) {
      loft([low.map(([x,q,z])=>[x*1.07-.009,q*1.13,z-.019]),
        crown.map(([x,q,z])=>[x*1.09,q*1.13,z+.011]),
        crown.map(([x,q])=>[x*.62-.022,q*.65,.144])],textile,2);
      for(const k of [-1,1]){
        tri([-.115,k*.019,-.012],[.012,k*.106,.014],[-.078,k*.06,-.125],textile);
        tri([-.109,-.014,-.074],[-.157,.037*k,-.165],[-.069,.086*k,-.098],textile);
      }
    }else{
      form([[.023,.039,0,.104,.094],[.039,.039,0,.11,.094]],'#493f35',8);
      form([[.046,-.007,0,.12,.102],[.086,.006,0,.126,.101],
        [.139,-.033,0,.071,.07]],hat,9);
    }
  }else if(female) {
    for(const k of [-1,1]){
      const q=(child?.08:.053)*k;
      if(child) {
        rod([-.058,q,.025],[-.082,q*1.34,-.116],.031,hairTone,6,.019);
        rod([-.082,q*1.34,-.116],[-.021,q*1.48,-.216],.020,hairTone,6,.014);
        for(const t of [-1,1])
          tri([-.046,q,.009],[-.05,(.16+t*.018)*k,.042*t],
            [-.045,(.114+t*.008)*k,.083*t],linen);
      }else{
        form([[-.06,-.074,q,.049,.034],[.026,-.063,q,.058,.049],[.085,-.062,q,.049,.036]],hairTone,7);
      }
    }
  }
}

function satchel(m,s,h,wide=false) {
  const {box,rod}=m;
  const w=wide?.178:.15;
  box(s-.23,s-.112,-w,w,h+.19,h+.465,leather);
  box(s-.242,s-.116,-w-.009,w+.009,h+.33,h+.457,'#8f5632');
  for(const k of [-1,1]){
    box(s-.247,s-.235,.087*k-.012,.087*k+.012,h+.255,h+.357,buckle);
    rod([s-.149,.11*k,h+.375],[s,.121*k,h+.524],.014,leather,4);
    rod([s,.121*k,h+.524],[s+.142,.112*k,h+.333],.014,leather,4);
    rod([s+.142,.112*k,h+.333],[s+.06,.167*k,h+.204],.014,leather,4);
  }
}

function parcel({rod,box},[s,q,h]) {
  const brown='#77402b',rim='#ac8358';
  for(const k of [-1,1])
    rod([s+.064*k,q,h],[s+.062*k,q,h-.06],.012,brown,5);
  rod([s-.067,q,h],[s+.067,q,h],.013,brown,5);
  box(s-.231,s+.231,q-.081,q+.081,h-.377,h-.059,brown);
  for(const side of [-1,1]){
    const x=s+side*.136;
    box(x-.011,x+.011,q-.087,q+.087,h-.38,h-.052,rim);
    box(x-.017,x+.017,q-.088,q+.088,h-.17,h-.14,buckle);
  }
}

function netBag({rod,form},[s,q,h]) {
  const thread='#c4a679';
  for(const k of [-1,1])
    rod([s,q,h],[s+.112*k,q,h-.176],.006,thread,4);
  form([[h-.46,s,q,.087,.04],[h-.37,s,q,.162,.095],
    [h-.215,s,q,.153,.082],[h-.17,s,q,.117,.064]],'#8c724f',7);
  // A wrapped loaf and a cylindrical milk bottle visible above the string net.
  rod([s+.039,q,h-.27],[s+.12,q,h-.088],.067,'#c98f49',8,.047);
  form([[h-.236,s-.076,q,.044,.04],[h-.127,s-.076,q,.044,.04],
    [h-.096,s-.076,q,.029,.026]],linen,7);
  rod([s-.076,q,h-.099],[s-.076,q,h-.083],.034,'#9a4539',7);
  for(const sign of [-1,1])for(let k=0;k<8;k++){
    const a=k*Math.PI/4;
    let t=[s+.125*Math.cos(a),q+.07*Math.sin(a),h-.17];
    for(const [i,r,w,d] of [[1,.171,.097,.261],[2,.17,.103,.372],[3,.098,.05,.459]]){
      const beta=a+.405*sign*i;
      const p=[s+r*Math.cos(beta),q+w*Math.sin(beta),h-d];
      rod(t,p,.0038,thread,4,.0038,0);t=p;
    }
  }
}

function shoes({rod,form},[s,q,h],col) {
  const ring=(y,c,d,w)=>[h+y,s+c,q,d,w];
  form([ring(-.082,.047,.138,.049),ring(-.059,.047,.14,.052)],sole,7);
  form([ring(-.064,.046,.134,.054),ring(-.031,.04,.132,.052),
    ring(.032,.001,.081,.048)],col,7,2);
}

// The hip and shoulder centres change for walking, cycling and seated poses.
// A seat at 44 cm, the bicycle saddle and both pedals are real contact points.
export function resident(batch,at,heading,kind='man',seed=0,shade) {
  const id=Math.abs(seed|0);
  const female=['woman','schoolgirl','shopper','dame','read','postwoman'].includes(kind);
  const child=kind==='schoolgirl'||kind==='schoolboy',miner=kind==='miner';
  const uniform=kind==='rail',ride=kind==='rider',sit=kind==='sit'||kind==='read';
  const porter=kind==='porter',mail=kind==='postwoman';
  const walking=!sit&&!ride&&!uniform&&id%3!==0;
  const coat=minorTone(kind,id,female);
  const skin=skins[(id+(female?1:0))%skins.length],hairTone=hair[(id*3+1)%hair.length];
  const skirt=child?'#624433':dresses[(id+1)%dresses.length];
  const pants=miner?'#454a47':uniform?navy:child?'#424b55': ['#3a484b','#4a433e','#3b3e45','#635444'][id%4];
  const m=sketch(batch,at,heading,ride||sit?1:(child?.799:female?.931:.982)+(id%5)*.013);
  const {form,box,rod,quad,tri}=m;
  const s=ride?hip:0,h=ride?1.047:sit?.539:.9;
  const chest=s+(ride?.222:sit?.026:.021), lean=chest-s;
  const waist=s+lean*.28,neck=chest+(ride?.062:.017);
  const cover=!child&&!ride&&((female&&id%3!==0)||(!female&&id%3===1));
  const jacket=miner||uniform||!female&&!child&&id%2===0;
  const step=walking?.164:0,leg=id%2?1:-1;
  if(ride)cycle(m,id,false,shade);
  else shade?.stamp(m.p,sit?.24:.063,0,.51,.39);

  for(const k of [-1,1]) {
    const p=pedal(k);
    const ankle=ride?[p[0]-.069,p[1],p[2]+.09]:
      sit?[.485-.046*k,.126*k,.082]:[step*k*leg,.116*k,.082];
    const knee=ride?[.233-k*.051,k*.134,.726-k*.092]:
      sit?[.424,.114*k,.46]:[.029+step*k*leg*.43,.103*k,.461];
    const thigh=[s+(ride?.025:0),.092*k,h];
    const sock=between(ankle,knee,child?.73:miner?.61:.24);
    const stocking=child?linen:miner?coal:female?skin:pants;
    if(!ride)shade?.stamp(m.p,ankle[0]+.047,ankle[1],.241,.139);
    shoes(m,ankle,female?'#58382c':shoe);
    rod(ankle,sock,miner?.072:.048,stocking,7,miner?.085:.057);
    rod(sock,knee,miner?.064:female?.063:.076,female?skin:pants,7,female?.051:.076);
    if(!female||sit)rod(knee,thigh,.078,female?skirt:pants,7,.101);
  }
  if(female&&!sit){
    const drift=walking?.049:0;
    form([[.462,drift,0,walking?.247:.205,.278],[.67,.018,0,.183,.215],
      [.851,s,0,.156,.194],[1.027,waist,0,.108,.154]],skirt,10);
    form([[.469,drift,0,walking?.248:.206,.279],[.49,drift,0,walking?.244:.204,.273]],collar,10,0);
    if(child){
      quad([.266,-.162,.52],[.127,-.128,1.024],[.127,.128,1.024],[.266,.162,.52],linen);
      for(const k of [-1,1])quad([.131,k*.103,1.016],[.142,k*.087,1.364],
        [.131,k*.127,1.37],[.127,k*.14,1.015],linen);
    }
  }else{
    form([[h-.097,s,0,.113,.157],[h-.02,s,0,.149,.195],[h+.148,waist,0,.125,.178]],female?skirt:pants,8);
  }
  // Shirt and jacket have separate shoulders and waist. Long work coats cover the belt.
  const top=h+(ride?.456:.5);
  form([[h+(jacket?.029:.115),waist,0,.144,.19],[h+.177,waist,0,.124,.171],
    [top-.085,chest,0,.139,.209],[top,chest,0,.108,.212],[top+.038,neck,0,.092,.115]],coat,8);
  rod([neck,0,top+.006],[neck+.018,0,top+.123],.073,skin,7,.066);
  if(!female||uniform){
    form([[h+.106,waist,0,.146,.189],[h+.143,waist,0,.144,.186]],miner?'#2c302c':shoe,8,0);
    box(waist+.135,waist+.154,-.03,.03,h+.108,h+.142,buckle);
  }
  const trim=miner?'#696c64':uniform?'#a78756':linen;
  for(const k of [-1,1]){
    tri([neck+.078,.08*k,top+.046],[chest+.129,.011*k,top-.025],[chest+.093,.098*k,top-.057],trim);
    if(!child&&jacket){
      const u=k*.103;
      quad([chest+.117,u-.038,top-.123],[chest+.12,u-.038,top-.103],
        [chest+.12,u+.038,top-.103],[chest+.117,u+.038,top-.123],trim);
    }
    if(uniform)rod([chest-.014,.105*k,top+.038],[chest-.014,.214*k,top+.012],.012,buckle,4);
  }
  if(child){
    for(const k of [-1,1]){
      tri([neck+.075,.076*k,top+.057],[chest+.154,0,top-.057],[neck+.084,.047*k,top+.059],scarf);
      tri([chest+.148,.006,top-.041],[chest+.157,.038*k,top-.054],[chest+.151,.026*k,top-.177],scarf);
    }
    satchel(m,chest,h);
  }else if(miner){
    box(s-.219,s-.119,-.201,-.094,h-.046,h+.151,'#716350');
    box(s-.224,s-.105,-.204,-.089,h+.131,h+.176,coal);
  }
  face(m,neck+.038,top+.207,{batch,id,female,child,miner,uniform,skin,hairTone,cover,ride});

  if(mail) {
    // A strap over the right shoulder, a bundle of folded newspapers at the left hip.
    const bag='#73412b',trim='#a77956';
    for(const d of [-1,1]){
      rod([.014,.116,top+.052],[d*.14,.056,top-.095],.021,bag,5);
      rod([d*.14,.056,top-.095],[d*.155,-.201,.942],.021,bag,5);
    }
    box(-.193,.207,-.287,-.18,.65,.968,bag);
    box(-.191,.207,-.294,-.279,.829,.957,trim);
    box(-.001,.036,-.308,-.274,.782,.903,buckle);
    for(let i=0;i<3;i++){
      const y=.982+i*.03,q=-.271+i*.03;
      box(-.176,.186,q,q+.019,.953,y,linen);
      box(-.175,.186,q,q+.005,y-.009,y-.005,'#9a937d');
    }
  }
  if(porter) {
    // Same timber case as the lorry bed. Handholes line up with both hands.
    box(.184,.767,-.287,.287,.759,1.253,'#9e7e53');
    for(const u of [.234,.712])box(u-.018,u+.018,-.299,.299,.76,1.272,'#c3a375');
    for(const k of [-1,1])box(.365,.578,k*.289-.006,k*.289+.006,1.141,1.181,'#67573e');
  }

  const loaf=kind==='shopper', luggage=kind==='passenger'||kind==='dame';
  const gesturing=!ride&&!sit&&!walking&&id%2===1;
  for(const k of [-1,1]){
    const shoulder=[chest,.185*k,top-.031];
    const carry=(loaf||luggage)&&k===1;
    const elbow=porter?[.183,.333*k,top-.278]:mail&&k<0?[-.084,-.322,top-.279]:
      ride?[.181,.264*k,top-.283]:
      sit?[.026,.246*k,top-.31]:[-.031-step*k*leg*.33,.249*k,top-.319];
    const hand=porter?[.449,.309*k,1.163]:mail&&k<0?[.083,-.263,1.029]:
      ride?grip(k):
      sit?[.362,.123*k,.566]:
      carry?[.106,.332,top-.588]:
      gesturing&&k===-1?[.268,-.271,top-.159]:
      uniform&&k===1?[.142,.061,top-.33]:
      [.067-step*k*leg,.288*k,top-.569];
    const cuff=between(elbow,hand,.8),short=!jacket&&id%2===0;
    form([[top-.058,chest,.186*k,.079,.078],[top-.022,chest,.185*k,.083,.083],
      [top+.016,chest,.173*k,.056,.052]],coat,7,2);
    rod(shoulder,elbow,.084,coat,7,.063);
    rod(elbow,cuff,.064,short?skin:coat,7,.046);
    rod(cuff,hand,.042,skin,6,.038);
    const [x,q,z]=hand;
    form([[z-.061,x,q,.033,.026],[z-.009,x,q,.049,.034],
      [z+.051,x-.008,q,.03,.028]],skin,6);
    if(carry&&loaf)netBag(m,hand);
    if(carry&&luggage)parcel(m,hand);
  }
  if(kind==='read'){
    // A centre fold and separate columns on the exposed page.
    for(const k of [-1,1]){
      const page=(w,y,d=0)=>[.373+.34*y+.119*w+d,k*w,.53+y];
      quad(page(0,0),page(.2,0),page(.2,.314),page(0,.314),linen);
      const ink=(a,b,y,h,tone)=>quad(page(a,y,.002),page(b,y,.002),page(b,y+h,.002),page(a,y+h,.002),tone);
      ink(.016,.183,.251,.029,'#6e5748');
      for(let i=0;i<6;i++){
        ink(.016,.087,.066+i*.03,.009,'#827866');
        ink(.106,i===0?.151:.187,.066+i*.03,.009,'#827866');
      }
    }
  }
}
function minorTone(kind,id,female) {
  if(kind==='postwoman')return '#45617a';
  if(kind==='miner')return ['#464d49','#484f59','#45443d','#605b4d'][id%4];
  if(kind==='rail')return navy;
  if(kind==='schoolboy')return linen;
  if(kind==='schoolgirl')return '#674238';
  if(kind==='shopper')return plum;
  return female?dresses[id%dresses.length]:jackets[id%jackets.length];
}
