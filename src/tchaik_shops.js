// Ground-floor elevations seen on the Chaykovskogo road panoramas, Aug 2025.
// The long shop runs turn onto an end at 4, 8, 10, 12, 14, 22 and 24.
import {Color} from 'three';
import {lights} from './tchaik_houses.js';

const white='#eeeae0',shell='#d6d3c9',wine='#843d36',foil='#a9aeab',umber='#625044',iron='#4e4b43';
const shop=(face,u,w=1.38,y=.36,cap=false,paint='#553e34')=>{
  const entry={at:u,width:w,bottom:y,height:2.08,canopy:cap,steps:true,paint,shop:true};
  face.entries.push(entry);
  return entry;
};
function crop(face,l=0,r=1){
  const kept=[];
  for(let i=0;i<face.windows.length;i++){
    const xs=face.windows[i].filter(x=>face.sills[i]>2.6||x<l||x>r);
    if(xs.length)kept.push(i);
    face.windows[i]=xs;
  }
  for(const name of ['windows','sills','widths','heights'])face[name]=kept.map(i=>face[name][i]);
  const outside=x=>x<l||x>r;
  face.entries=face.entries.filter(e=>outside(e.at));
  face.cladding=face.cladding?.filter(([a,b])=>b<l||a>r)||[];
  face.signs=face.signs.filter(([u,y])=>outside(u)||y>5);
  delete face.awnings;
}
const sign=(f,u,y,name,w,h,bg,fg=white,d=.138)=>f.signs.push([u,y,name,w,h,bg,fg,d]);
function podium(face,spans){
  face.cladding=spans;
  face.survey.ownTrim=true;
}
function forth(f,i){
  if(i===1){
    crop(f);
    podium(f,[[0,.318,.25,3.31,'#b9b6ad'],[.318,.814,.47,3.32,'#dfdfd3'],[.814,1,.19,3.35,'#494a4d']]);
    // Glazed service entry and dark loading door. The windows next to them
    // are narrow high lights, not the upper-floor three-light pattern.
    shop(f,.265,1.82,.21,false,'#312c29');
    shop(f,.405,1.69,.26);
    shop(f,.67,1.43,.36);
    shop(f,.913,1.28,.22);
    lights(f,[.048,.103,.157,.209,.359,.463,.544,.606,.73,.785],2.10,1.33,.61);
    lights(f,[.302],1.9,1.84,1.14);
    lights(f,[.855,.961],1.22,1.56,1.25);
    sign(f,.425,2.866,'Практическая магия',3.08,.421,'#4c6276');
    f.bands.push([3.26,.122,.49,'#595653']);
  }else if(i===2){
    crop(f);
    podium(f,[[0,1,.12,3.3,'#474a4e']]);
    shop(f,.408,1.25,.23);
    lights(f,[.205,.704],1.19,1.29,1.31);
    sign(f,.72,2.925,'ВОСТОК',3.17,.616,'#303136','#f1e3ab');
    f.bands.push([3.26,.122,.39,'#5d5956']);
  }
}
function sixth(f){
  crop(f);
  podium(f,[[.006,.23,.6,3.27,'#d7ac50'],[.251,.46,.74,3.29,'#dddace']]);
  shop(f,.128,1.66,.49);
  shop(f,.3125,1.94,.859);
  shop(f,.438,1.31,.7);
  lights(f,[.067,.19,.226],1.11,1.62,1.69);
  lights(f,[.27,.356,.394],1.47,1.36);
  for(let j=4;j<8;j++){
    const x=(j+.5)/8;
    lights(f,[x-.041,x+.041],1.45,1.32);
    lights(f,[x],1.45,1.96);
  }
  sign(f,.084,2.937,'ПРОДУКТЫ',5.43,.519,'#8a3930');
  f.downpipes=[.008,.251,.746,.992];
}
function eighth(f,i){
  if(i===0){
    crop(f);
    podium(f,[[0,1,.11,2.18,'#dadbd4']]);
    shop(f,.447,2.1,.203);
    sign(f,.275,3.681,'ЦЕНТР КРЕПЕЖНЫХ МАТЕРИАЛОВ',7.23,.87,'#345a86',white,.173);
    sign(f,.448,2.77,'СКЛАД ТЕПЛИЦ',7.49,.792,'#dfcf4b','#275747',.173);
    sign(f,.935,2.899,'Чайковского 8',1.56,.271,'#28547a');
    sign(f,.936,3.57,'5',.756,.971,'#b12a25');
    f.survey.hasAddress=true;
  }else if(i===3){
    // Lowered shopfront under the red roof, facing the neighbouring block.
    f.awnings=[[.014,.549,'#972e29',.962],[.6,.78,'#27478d',.84]];
  }
}
function tenth(f,i){
  if(i===0){
    f.cladding=[[.51,1,.071,3.29,'#ddd4bd']];
    f.foundation='#aba399';
  }else if(i===1){
    crop(f,0,.078);
    podium(f,[[.001,.108,.079,3.286,'#dfd5bf']]);
    shop(f,.034,1.117,.343,false,'#342e2b');
    lights(f,[.082],1.296,1.09,1.39);
  }
}
function twelfth(f,i){
  if(i===0){
    crop(f);
    f.foundation='#8d7866';
    shop(f,.313,1.11,.48);
    shop(f,.708,1.11,.48);
    lights(f,[.509],.61,3.709,2.015);
    sign(f,.5,3.259,'дама МАдама',6.84,.994,'#b2aea5','#493f78',.443);
    sign(f,.503,2.27,'СВАДЕБНЫЙ САЛОН',3.48,.496,'#d7dbce','#685875',.138);
    f.bands.push([2.915,.629,.395,'#a29d93']);
  }else if(i===1){
    crop(f,.137,.263);
    shop(f,.162,1.16,.485);
    shop(f,.191,1.22,.485);
    lights(f,[.228],1.232,1.331,1.402);
  }
}
function fourteenth(f,i){
  if(i===0){
    crop(f);
    shop(f,.36,1.81,.263,false,'#534a41');
    f.foundation='#aea996';
    f.bands.push([3.1,.09,.26,'#786959']);
  }else if(i===1){
    crop(f);
    podium(f,[[.015,.634,.138,3.242,'#d5cfc2'],[.634,.982,.119,3.242,'#a33733']]);
    f.awnings=[[.016,.62,'#a3352d',1.22],[.62,.986,'#a3352d',1.24]];
    shop(f,.201,1.79,.459);
    shop(f,.782,1.64,.371);
    lights(f,[.072,.133,.284,.346,.407,.47,.529,.591],.845,3.065,1.78);
    sign(f,.202,3.069,'ЧИЖИК',5.22,.767,'#f4d23c','#342f27');
    sign(f,.77,2.418,'УРАЛ',4.223,.714,'#a23731','#edd276');
  }
}
function eighteenth(f){
  crop(f);
  podium(f,[[.663,.997,.105,3.18,'#935844']]);
  f.awnings=[[.665,.997,'#254380',.528]];
  shop(f,.721,1.43,.166);
  shop(f,.536,1.21,.674);
  shop(f,.047,1.41,.765);
  lights(f,[.126,.374,.623],1.452,1.91);
  lights(f,[.21,.292,.457],1.452,1.32);
  lights(f,[.804,.928],1.08,3.878,1.553);
  sign(f,.858,3.05,'Дентис',7.09,.975,'#243f88',white,.616);
}
function twentyFourth(f,i){
  if(i===0){
    crop(f);
    podium(f,[[0,.286,.163,3.178,'#e6e3da'],[.29,.511,.151,2.486,'#d6d7d3'],[.725,1,.132,3.204,'#e1e0d7']]);
    Object.assign(shop(f,.249,1.42,.484,'hip','#743f37'),{pharmacy:true,run:.72,tread:.31});
    shop(f,.467,1.31,.705);
    shop(f,.527,1.31,.705);
    shop(f,.733,1.34,.221);
    shop(f,.981,.951,.186);
    lights(f,[.066,.155],1.651,2.967,.963);
    lights(f,[.322,.383,.587,.638,.684],1.109,1.331,1.36);
    lights(f,[.825,.927],1.334,2.411,1.277);
    sign(f,.121,2.345,'АПТЕКА   ПЛАНЕТА ЗДОРОВЬЯ',7.353,.793,'#e3e3d8','#4d742f',.163);
    sign(f,.351,2.803,'Аптека Плюс',6.042,.601,'#70665c',white,.111);
    sign(f,.978,2.389,'ПАРОВОЗ',1.466,.319,'#312c2c',white,1.24);
    f.survey.hasAddress=true;
    f.downpipes=[.005,.712];
  }else if(i===1){
    crop(f);
    podium(f,[[0,1,.109,3.197,shell]]);
    f.downpipes=[.646,.946];
  }else if(i===3){
    f.cladding=[[.809,1,.164,3.286,'#e4e2da']];
  }
}
function twentyEighth(f){
  // The line of pollarded trees hides much of the fascia from the road.
  f.awnings=[[.185,.487,'#736842',.755],[.505,.991,'#166e50',1.015]];
  f.cladding=[[.18,.499,.31,3.248,'#e5dfcc'],[.501,.997,.221,3.261,'#deded5']];
  for(const e of f.entries)Object.assign(e,{pharmacy:true,run:.72,tread:.31});
}

export function shops(key,i,f){
  switch(key){
    case 'Ч4':forth(f,i); break;
    case 'Ч6':if(i===1)sixth(f); break;
    case 'Ч8':eighth(f,i); break;
    case 'Ч10':tenth(f,i); break;
    case 'Ч12':twelfth(f,i); break;
    case 'Ч14':fourteenth(f,i); break;
    case 'Ч18':if(!i)eighteenth(f); break;
    case 'Ч24':twentyFourth(f,i); break;
    case 'Ч28':if(!i)twentyEighth(f); break;
  }
}

// Curved sheet above the single-leaf shop entrances. The depth is measured
// from the actual door wall, independently of the adjacent landing height.
function hood(f,u,y,w,d,c,low=false){
  const {b}=f.joinery,p=f.point,n=low?4:9;
  const skirt=new Color(c),edge=new Color(foil);
  for(let j=0;j<n;j++){
    const x0=u+w*(j/n-.5),x1=x0+w/n;
    const h0=y+.44*Math.sin(j*Math.PI/n),h1=y+.44*Math.sin((j+1)*Math.PI/n);
    b.quad(p(x0,h0,0),p(x1,h1,0),p(x1,h1,d),p(x0,h0,d),skirt);
    if(!low)b.quad(p(x0,h0-.068,d),p(x1,h1-.068,d),p(x1,h1,d),p(x0,h0,d),edge);
  }
}
function grille(f,u,w,sill,top){
  const {sheet}=f.joinery;
  const tone='#b8b7af';
  for(let a=u-w/2;a<=u+w/2+.008;a+=w/7)sheet(a-.013,a+.013,sill,top,.125,tone);
  for(const h of [sill,sill+.27,top-.3,top])sheet(u-w/2,u+w/2,h,h+.028,.127,tone);
}
function awning(f,l,r,t,depth,color,simple){
  const {sheet,b}=f.joinery,p=f.point;
  b.quad(p(l,t,0),p(r,t,0),p(r,t-.541,depth),p(l,t-.541,depth),new Color(color));
  sheet(l,r,t-.662,t-.538,depth+.003,color);
  if(simple)return;
  f.joinery.box(l,r,t-.678,t-.652,.01,depth+.029,'#5e524b');
  for(let x=l+.236;x<r;x+=.362)
    b.quad(p(x,t+.009,0),p(x+.025,t+.009,0),p(x+.025,t-.529,depth),p(x,t-.529,depth),new Color(color).multiplyScalar(.778));
}

export function trimShop(key,i,f,simple){
  const {box,sheet}=f.joinery,L=f.length;
  if(simple&&key!=='Ч24'&&key!=='Ч14')return;
  if(key==='Ч4'&&i===1){
    const x=.265*L;
    sheet(x-.91,x+.91,.226,2.324,.047,'#363537');
    sheet(x-.019,x+.019,.235,2.324,.055,'#1d2121');
    sheet(x-.835,x+.835,1.179,1.281,.058,'#4b4847');
    if(simple)sheet(0,L,3.16,3.371,.15,'#605750');
    else for(const v of [x-.16,x+.16])box(v-.023,v+.023,1.026,1.365,.046,.113,foil);
  }
  if(key==='Ч6'&&i===1&&!simple){
    // The old bank has roller shutters, a projecting white entrance frame,
    // and corrugated balcony skirts with remnants of white enamel.
    for(const u of [.067,.19,.226]){
      const x=u*L;
      sheet(x-.839,x+.839,1.083,2.827,.107,'#bcbab3');
      for(let y=1.156;y<2.837;y+=.105)sheet(x-.852,x+.852,y,y+.012,.123,'#a7a69e');
    }
    const x=.3125*L;
    for(const s of [-1,1]){
      const a=x+s*1.063;
      box(a-.069,a+.069,.83,3.25,0,.508,white);
    }
    box(x-1.171,x+1.171,3.103,3.197,.04,.523,shell);
    hood(f,.128*L,2.653,2.582,1.296,'#6a3c38');
    for(const [u,y,w] of [[.3125,3.502,3.04],[.1875,9.086,3.04]]){
      const a=L*u-w/2;
      for(let j=0;j<29;j++){
        const at=a+.025+j*.103;
        const h=.045+(.37+.27*Math.cos(j*6.45))*((j*13)%11)/10;
        sheet(at,at+.074,y+.018,y+h,1.055,j%4?'#83472a':'#60361f');
      }
    }
  }
  if(key==='Ч8'&&i===0){
    const x=.777*L;
    box(.278*L,.625*L,2.401,2.54,.018,1.026,'#666364');
    for(const dx of [-.314,.314])box(x+dx-.027,x+dx+.027,2.216,15.937,.194,.25,'#3c3935');
    if(!simple){
      for(let y=2.513;y<=15.939;y+=.335)sheet(x-.324,x+.324,y,y+.029,.237,'#382f2b');
      for(let y=3.77;y<15.5;y+=2.815)for(const dx of [-.31,.31])box(x+dx-.022,x+dx+.022,y,y+.057,.001,.247,iron);
      for(const u of [.393,.496])box(u*L-.032,u*L+.032,.176,2.201,-.162,.036,'#38302e');
    }
  }
  if(key==='Ч10'){
    if(i===1)hood(f,.034*L,2.607,1.957,1.302,'#2e8054',simple);
    if(!simple&&i===0)grille(f,.703*L,1.353,1.45,2.872);
    if(!simple&&i===1)grille(f,.082*L,1.123,1.303,2.677);
  }
  if(key==='Ч12'&&i===1){
    // Two adjacent service doors in the pale pink patch just below the
    // second stack. Keep the openings clear right through to the steps.
    const fill='#dec4b3';
    for(const [l,r] of [[.137,.152],[.172,.181],[.201,.217],[.239,.255]])sheet(l*L,r*L,.356,3.239,.041,fill);
    sheet(.137*L,.255*L,2.664,3.239,.041,fill);
    sheet(.217*L,.239*L,.337,1.23,.046,fill);
  }
  if(key==='Ч14'&&i===1){
    for(const [l,r] of [[.637,.744],[.817,.966]]){
      const a=l*L,b=r*L;
      sheet(a,b,.987,2.835,.056,'#cbc7ba');
      if(!simple)for(let y=1;y<2.81;y+=.111)sheet(a,b,y,y+.016,.064,'#a9a79d');
    }
  }
  if(key==='Ч18'&&i===0){
    hood(f,.047*L,3.004,2.263,1.145,'#6d5c4e',simple);
    hood(f,.536*L,2.963,2.083,1.137,umber,simple);
    sheet(.75*L,.99*L,1.053,2.664,.093,'#c2beb7');
    sheet(.8*L,.8*L+.044,1.059,2.665,.102,'#a6a69e');
  }
  if(key==='Ч24'){
    if(i===0){
      awning(f,0,.291*L,3.505,1.331,wine,simple);
      awning(f,.728*L,L,3.505,1.251,'#316459',simple);
      hood(f,.467*L,2.87,2.113,1.37,'#534e41',simple);
      hood(f,.527*L,2.87,2.113,1.37,'#534e41',simple);
      hood(f,.733*L,2.519,2.022,1.076,wine,simple);
      hood(f,.978*L,2.407,1.493,1.168,'#433b36',simple);
      if(!simple)for(const u of [.437,.497,.557])box(u*L-.037,u*L+.037,.654,2.926,1.2,1.285,umber);
      box(.967*L,.97*L,-.291,2.349,.04,1.111,'#383435');
      box(L-.082,L,-.291,2.349,.04,1.111,'#383435');
      box(L-1.51,L,2.23,2.558,1.124,1.217,'#322d2d');
    }
    if(i===1)awning(f,0,L,3.504,.907,'#365e54',simple);
  }
}
