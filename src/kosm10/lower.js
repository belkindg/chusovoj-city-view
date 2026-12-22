import {T,ground,canvas,material,noise,steel,concrete,wood,generator,pi,shade,sign} from './kit.js';
import {doorways,porch} from './plot.js';
const ox='#3f3932',rust='#724f3b',ivory='#eae9e4',white='#dfdfda',lamp='#ebe8d2',rail='#393739',wall='#d0cac0';
const finishes=new Map();
export { skin, plinth, steelDoor, keypad, notices, canopy, steelBin };
function finish(k){
  if(finishes.has(k))return finishes.get(k);
  const r=generator(711+k);
  const surf=canvas(1536,k===2?128:412,(c,w,h)=>{
    c.fillStyle=['#c7c4b5','#9b9c9c','#d2cec0','#9c8f7c','#b9babe'][k];c.fillRect(0,0,w,h);
    if(k===1||k===3){
      for(let j=0;j<129000;j++){
        const x=r()*w,y=r()*h,a=.42+r()*1.97;
        c.fillStyle=r()<.45?'#37353073':'#f7eee698';
        c.fillRect(x,y,a,r()*2.1+.73);
      }
    }
    const grad=c.createLinearGradient(0,0,0,h);
    grad.addColorStop(0,'#3f302c49');grad.addColorStop(.068,'#422b2400');
    grad.addColorStop(.69,'#1b172000');grad.addColorStop(1,k===2?'#67492dc9':'#5c544643');
    c.fillStyle=grad;c.fillRect(0,0,w,h);
    for(let i=0;i<470;i++){
      const x=r()*w,hh=r()**3*h*.39;
      c.fillStyle=i%2?'#4332291b':'#f1e0c81e';c.fillRect(x,r()>.43?h-hh:0,r()**3*13+.44,hh);
    }
    for(let i=0;i<1300;i++){
      c.fillStyle=i%3?'#46312530':'#fffeec44';c.fillRect(r()*w,h-h*(r()**3)*.53,r()*6,r()*4);
    }
    for(let i=0;i<(k===2?12:6);i++){
      c.strokeStyle='#43393066';c.lineWidth=r()*1.3+.25;
      c.beginPath();let x=r()*w,y=h*r();c.moveTo(x,y);
      for(let a=0;a<11;a++){x+=r()*10-4.3;y+=r()*8;c.lineTo(x,y)}c.stroke();
    }
    noise(c,w,h,k===1?51:k===3?48:19,598);
  });
  const m=material(surf,{bumpMap:surf,bumpScale:.026});finishes.set(k,m);return m;
}
function skin(p,from,to,k,bottom=.58,high=3.45,z=.087){
  const w=to-from,x=(from+to)/2,h=high-bottom;
  p.box(x,bottom+h/2,z-.048,w,h,.084,'#aaa499',concrete);
  p.panel(x,bottom+h/2,z,w,h,finish(k));
}
function plinth(p,w){
  skin(p,-w/2,w/2,2,-.67,.609,.106);
  p.box(0,.606,.114,w,.026,.055,'#918878');
  for(const x of [-6.16,5.48]){
    p.box(x,.268,.119,.268,.125,.045,'#363330');
    for(let k=0;k<5;k++)p.box(x-.091+k*.045,.269,.147,.013,.127,.023,'#706b60');
  }
}
const leaflet=material(canvas(512,620,(c,w,h)=>{
  const r=generator(44);c.fillStyle='#656864';c.fillRect(0,0,w,h);
  for(let i=0;i<28;i++){
    const x=r()*409-3,y=r()*521-5;
    c.fillStyle=['#dad4bb','#d7cbb1','#c7bfb6','#8ea7ad'][i%4];c.fillRect(x,y,104,119);
  }
  for(let i=0;i<10;i++){
    c.save();c.translate(11+(i%3)*166,19+Math.floor(i/3)*190);c.rotate((r()-.51)*.15);
    if(i===9)c.translate(185,-64);
    c.fillStyle='#14120f72';c.fillRect(4,4,151,179);
    c.fillStyle=['#eeeade','#d4d9cf','#e0cda6','#e0ded1'][i%4];c.fillRect(0,0,151,179);
    c.fillStyle=i%3?'#5b514d':'#a44735';c.font='bold 16px Arial';
    c.fillText(['ОБЪЯВЛЕНИЕ','ЖИЛЬЦАМ','ГРАФИК','УВЕДОМЛЕНИЕ','ИНФОРМАЦИЯ'][i%5],9,24,132);
    for(let k=0;k<14;k++){c.fillStyle='#444545b0';c.fillRect(9,35+k*8,83+r()*48,2.9)}
    c.fillStyle='#2a416e';c.fillRect(99,153,33,9);c.restore();
  }
  noise(c,w,h,14,9);
}));
function notices(p,x,y){
  p.box(x,y,.168,.849,1.031,.082,'#544f49');
  p.panel(x,y,.214,.784,.953,leaflet);
  p.box(x,y+.529,.224,.9,.033,.233,'#686660',steel,0,.09);
}
function keypad(p,x,y){
  p.box(x,y,.19,.145,.338,.12,'#383735',steel);
  p.box(x,y+.091,.257,.101,.041,.013,'#759977');
  for(let i=-1;i<=1;i++)for(let j=0;j<4;j++)p.box(x+i*.035,y+.028-j*.039,.26,.024,.024,.016,ivory);
  p.solid('round',x+.016,y-.142,.259,.017,.019,.017,'#b6beb9',steel,0,pi/2);
}
function steelDoor(p,x,h,c,open=false,w=1.115){
  const d=p.child(x,h,.09);
  d.box(0,1.045,.039,w+.154,2.164,.096,'#24211e',steel);
  d.box(0,1.04,.09,w,2.083,.027,'#151613');
  if(open){
    d.box(.025,.96,.102,w*.64,1.86,.032,'#221e1d');
    for(let j=0;j<4;j++)d.box(.052,.041+j*.063,.125,w*.86-j*.09,.028,.014,'#47413c');
  }
  const a=d.child(w*.5,0,.138,open?1.29:0);
  a.box(-w/2,1.042,.01,w,2.061,.077,c,steel);
  for(const k of [-.041,-w+.041])a.box(k,1.043,.055,.027,2.037,.021,shade(c,.63));
  for(const h of [.118,1.043,1.955])a.box(-w/2,h,.055,w-.049,.021,.019,shade(c,.75));
  for(const h of [.216,1.01,1.82])a.solid('round',-.016,h,.074,.028,.185,.028,ox,steel);
  for(const h of [.848,1.139])a.bar([.13-w,h,.041],[.13-w,h,.147],.015,'#979284');
  a.bar([.13-w,.848,.147],[.13-w,1.139,.147],.016,'#bcb2a3');
  a.box(.115-w,1.262,.054,.092,.109,.019,'#87837c');
  a.box(.119-w,1.264,.065,.012,.033,.008,'#323330');
  const r=generator(57);
  for(let i=0;i<39;i++)a.box(-r()*w,.04+r()**2*.389,.055,.008+r()*.052,r()*.019,.006,i%3?'#847663':'#6c4934');
}
function steelBin(p,x,y,z,c){
  p.box(x,y+.109,z,.31,.218,.168,ox);
  for(const d of [-1,1])p.box(x+.221*d,y+.281,z,.032,.571,.039,rail);
  p.box(x,y+.381,z,.407,.466,.397,c,steel,0,-.043);
  p.box(x,y+.617,z,.438,.049,.434,shade(c,.74),steel,0,-.043);
  p.box(x,y+.646,z,.369,.012,.374,'#282724',null,0,-.043);
}
function canopy(p,x,h,second){
  const w=second?3.54:3.04,d=second?2.25:1.97;
  const t=p.child(x,h,.069);
  const metal=second?'#553d33':'#a39373';
  for(const s of [-1,1]){
    const u=s*(w*.5-.146);
    t.box(u,1.195,d-.143,.084,2.47,.091,metal,steel);
    for(const k of [.064,.453,2.241])t.box(u,k,d-.143,.099,.058,.104,'#4a443e');
    t.box(u,.013,d-.143,.19,.037,.198,ox);
    t.box(u,2.325,d-.143,.272,.145,.116,metal);
    t.bar([u,2.12,d-.143],[u,2.45,d-.47],.028,metal,steel,.038);
    t.box(u,2.393,d*.498,.072,.102,d,ox,steel);
  }
  for(let i=0;i<=4;i++)t.box(0,2.375,d*(.07+i*.216),w-.048,.057,.077,metal,steel);
  t.box(0,2.493,d/2,w,.142,d+.06,second?'#989181':'#817e72',concrete,0,.019);
  t.box(0,2.579,d/2,w+.078,.035,d+.128,'#474541',steel,0,.019);
  t.box(0,2.535,d+.059,w+.061,.088,.055,'#635e55',steel);
  const r=generator(733);
  for(let j=0;j<94;j++){
    const dx=w*(r()-.5);
    t.box(dx,2.51+r()*.051,d+.091,r()*.131,.011+r()*.053,.012,j%2?'#52493d':'#8b7967',concrete);
  }
  if(!second)t.box(0,2.345,d+.031,w-.086,.168,.119,'#47413e',steel);
  t.box(0,2.326,.517,.419,.064,.266,'#a6a19b');
  t.box(0,2.284,.514,.347,.048,.238,lamp);
  t.wire([-.12,2.36,.51],[-.68,2.317,.016],.06,.012);
}
export function landing(p,b,glass,aircon){
  const [x,h,w]=doorways[b?1:0];
  if(b){
    skin(p,-7.93,-.26,3);skin(p,-.24,7.93,1);
    for(const xx of [-3.22,-.54,1.48,4.75,6.82])p.box(xx,1.987,.093,.038,2.78,.011,'#8f8c84');
    for(const xx of [-5.995,3.056,6.056])glass(p,xx,1.981,.12,1.36,1.492,2,'#e3e0d8');
    p.box(-2.118,2.776,.108,1.363,.626,.025,'#cecac0',concrete);
    p.box(.314,3.12,.103,1.801,.538,.033,'#cfcac3',concrete);
    p.bar([-7.74,3.165,.193],[7.308,3.165,.193],.044,'#cfaa52');
    p.bar([7.308,3.165,.193],[7.308,3.68,.193],.044,'#bf9a47');
    p.bar([7.308,3.682,.193],[7.308,3.682,.055],.045,'#c4a254');
    for(let i=-7;i<=7;i+=2)p.box(i,3.156,.136,.067,.133,.226,'#827558');
    p.box(1.55,3.137,.16,.17,.366,.108,'#e6e1c7');
    p.box(-.554,3.186,.154,.21,.497,.104,'#e3dbc0');
  }else{
    skin(p,-7.94,1.153,0);skin(p,1.156,7.94,3);
    glass(p,-6.098,2.136,.113,1.286,1.147,2,'#bec0b2');
    glass(p,3.05,2.136,.113,1.274,1.163,2,'#dbdcd3');
    for(let i=-4;i<5;i++)p.bar([-6.09+i*.138,1.546,.224],[-6.09+i*.138,2.705,.224],.011,'#615d51');
    p.box(-3.431,3.155,.155,9.121,.424,.147,'#d6d6c8',wood);
    p.box(-.764,3.118,.242,2.972,.352,.04,'#adbeb1',concrete);
    p.box(1.598,3.102,.207,1.856,.362,.048,'#d2c49d',concrete);
    p.box(6.29,2.609,.162,.316,.446,.071,'#6f473a');
    p.box(-4.176,3.376,.214,.159,.574,.229,'#464039');
    p.wire([-7.8,3.607,.16],[.612,3.48,.186],.207,.024);
    p.wire([.612,3.48,.186],[7.913,3.67,.14],.185,.023);
    aircon(p,-3.815,3.873,.31);
  }
  plinth(p,15.87);
  // Ширину и высоту берём из общей схемы площадок.
  p.box(x,h-.256,1.3,w,.512,2.571,'#969083',concrete);
  p.box(x,h-.106,2.771,w+.012,.181,.363,'#999485',concrete);
  p.box(x,h+.011,.675,1.28,.015,.734,'#46413d');
  p.box(-2.269,h-.177,.524,1.567,.348,1.091,'#989181',concrete);
  steelDoor(p,-2.269,h,b?'#96745e':'#c29558',false,1.084);
  steelDoor(p,x,h,b?'#462f27':'#39332f',true,1.157);
  keypad(p,x-.754,h+1.219);
  canopy(p,x,h,b);
  notices(p,b?-1.007:2.756,b?1.661:1.028);
  if(!b){
    for(const d of [2.442,3.076])p.box(d,.556,.164,.038,1.355,.055,'#766451');
    steelBin(p,2.186,.027,.683,'#305c40');
  }else steelBin(p,-1.064,h,.621,'#6a5c41');
}


function address(p,x,y,z){
  const bg='#24386b';
  p.box(x,y,z,1.679,.34,.042,bg,steel);
  p.label('УЛИЦА',x-.16,y+.094,z+.027,1.332,.121,bg);
  p.label('Космонавтов',x-.16,y-.041,z+.028,1.332,.205,bg);
  p.label('10',x+.666,y,z+.032,.328,.306,bg);
}
function apSign(){
  return material(canvas(1230,190,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);
    g.addColorStop(0,'#3a458b');g.addColorStop(.65,'#223067');g.addColorStop(1,'#1d2958');c.fillStyle=g;c.fillRect(0,0,w,h);
    for(let j=0;j<3;j++)for(let d of [0,1]){
      c.fillStyle='#dfdeda';c.fillRect(d?w-66:0,44+j*47,66,7);
    }
    c.font='italic bold 160px Arial';c.textBaseline='middle';c.textAlign='center';c.lineWidth=5;
    c.strokeStyle='#c1c4d6';c.strokeText('Аптека Плюс',w/2,104,1081);
    c.fillStyle='#eff1f5';c.fillText('Аптека Плюс',w/2-5,98,1081);
    noise(c,w,h,9,17);
  }),{roughness:.56});
}
function curvedRail(a,x0,x1,z,y0,y1){
  for(const h of [0,.226,.454])a.bar([x0,y0+h,z],[x1,y1+h,z],.019,rail);
  const run=x1-x0;
  for(const f of [0,.39,.785,1])a.bar([x0+f*run,y0+(y1-y0)*f-.428,z],[x0+f*run,y0+(y1-y0)*f+.454,z],.022,rail);
  for(let j=0;j<12;j++){
    const point=t=>[x0-.229*Math.sin(t),y0+.227-.227*Math.cos(t),z];
    a.bar(point(pi*j/12),point(pi*(j+1)/12),.019,rail);
  }
}
export function pharmacy(p,aircon,glass,win){
  const {box,bar,label}=p;
  skin(p,-8.68,8.68,1);plinth(p,17.37);
  for(let d of [-1,1])for(let i=0;i<2;i++)box(d*(6.13+i*1.785),1.983,.096,.037,2.811,.013,'#b6bab8');
  p.box(-8.241,1.152,.102,.888,1.132,.025,'#c9c7be',concrete);
  p.box(-8.358,1.794,.124,.226,.343,.034,'#977439',steel);
  address(p,-7.719,2.486,.151);
  aircon(p,-6.392,2.937,.295);
  aircon(p,-5.491,2.612,.337);
  const cage=p.child(-5.525,2.603,.12);
  for(const d of [-1,1]){
    cage.box(.534*d,0,.286,.025,1.016,.612,rail);
    cage.box(0,.48*d,.585,1.073,.038,.034,rail);
    cage.bar([.48*d,-.79,.02],[.48*d,-.453,.598],.02,white);
  }
  for(let i=-5;i<=5;i++)cage.box(i*.099,0,.611,.018,.948,.021,'#aaa79e',steel);
  cage.box(0,.527,.322,1.208,.055,.7,'#806b51',steel,0,.053);
  // Вестибюль утоплен под левой лоджией. Остекление справа от двери переходит в нижнюю лоджию.
  box(-2.61,1.537,.476,5.21,3.63,.878,'#bfbeb3',concrete);
  const a=p.child(porch.offset,0,porch.out);
  a.box(-.228,1.956,-.137,3.246,2.785,.317,'#575a54');
  a.box(-2.437,1.699,-.47,.24,3.498,1.54,'#cbc8bf',concrete);
  a.box(-.083,1.72,.027,2.587,2.278,.065,'#37312b');
  a.box(-.112,1.782,.062,1.658,2.024,.022,'#574f43');
  a.box(-.372,.764,.08,3.276,.138,.408,'#b5b1a3',steel);
  a.box(-.376,2.806,.084,3.276,.095,.23,'#c0c1b4');
  a.box(-1.724,1.775,.05,1.162,1.989,.072,'#d7d8cf');
  a.panel(-1.723,2.005,.099,1.047,1.394,win(8));
  a.box(-1.694,1.785,.137,.054,1.934,.076,'#e0e2dd');
  a.box(-.296,2.037,.082,.904,1.328,.032,'#49443a');
  a.box(-.305,2.004,.114,.696,.996,.018,'#a3a693');
  for(let i=0;i<5;i++)a.box(-.305,2.397-i*.151,.146,.528,.061,.014,'#bbbba9');
  for(const d of [-1,1]){
    const b=a.child(d<0?-1.098:.493,.789,.106,d<0?-.31:0);
    b.box(.459,.998,0,.921,1.997,.069,white);
    b.panel(.455,1.282,.04,.755,1.283,win(d>0?14:0));
    b.box(.458,.312,.044,.737,.446,.035,'#d6d4d0');
    b.box(d<0?.813:.115,.884,.12,.035,.502,.056,'#72706c',steel);
    for(let i=0;i<2;i++)b.box(d<0?.813:.115,.653+.457*i,.082,.035,.036,.113,'#505152');
    b.box(.227,.977,.053,.283,.264,.022,d<0?'#599491':'#d2d7d1');
  }
  for(let i=0;i<2;i++)glass(a,1.662+i*.634,1.965,.061,.637,1.794,1,ivory,'screen');
  a.box(1.952,.996,-.014,1.321,.636,.149,ivory);
  a.box(2.493,1.813,-.171,.194,2.994,.999,'#cfcdbf',concrete);
  a.label('АПТЕКА|ПЛЮС',-2.406,2.188,.294,.396,.512,'#304569');
  a.label('РЕЖИМ|РАБОТЫ',-2.406,1.643,.295,.396,.537,'#304569');
  a.box(-.033,3.075,.631,3.94,.576,1.391,'#283461',steel);
  a.panel(-.033,3.091,1.334,3.938,.587,apSign());
  for(const u of [-1.909,1.855]){
    a.bar([u,.719,1.117],[u,2.879,1.117],.039,rail);
    a.bar([u,2.439,1.117],[u,2.814,.738],.026,rail);
    a.box(u,.838,1.117,.189,.05,.164,ox);
  }
  // Три открытых проступи огибают площадку. Слева к ней примыкает прямой стальной пандус.
  const {top:H,width:w,depth,foot}=porch;
  const G=(x,z)=>{const v=a.at(x,0,z);return ground(v.x,v.z)-v.y};
  // Основание под крыльцом и вынос последних опор на местный уклон.
  const slab=G(0,1.759)+.03;
  a.box(.144,slab-.082,1.517,6.756,.166,3.011,'#a6a096',concrete);
  for(const xx of [-1.771,-.967,.079,1.657]){
    for(const zz of [.27,1.419])a.box(xx,.391,zz,.102,.841,.107,rail,steel);
    a.bar([xx,.735,1.431],[xx,slab,2.49],.077,rail,steel,.082);
    a.box(xx,slab+.018,2.49,.205,.042,.218,rail,steel);
  }
  a.box(0,H-.078,.729,w,.135,depth,'#433e37',steel);
  a.box(0,H,.709,w+.02,.031,depth,'#615b56',concrete);
  for(let i=0;i<3;i++){
    const y=H-.178*(i+1),half=w*.5+(i+1)*.293,z=depth+.318*i;
    a.box(0,y-.031,z+.154,2*half,.068,.322,'#564f48',steel);
    a.box(0,y,z+.298,2*half+.019,.043,.061,'#b2afa7',steel);
    for(const d of [-1,1]){
      const dz=d>0?depth:.374;
      a.box(d*(half-.143),y-.031,z-dz*.5,.296,.067,dz,'#564f48',steel);
      a.box(d*half,y,z-dz*.5,.043,.044,dz,'#b2afa7');
    }
  }
  const end=-w/2,run=end-foot,low=G(foot,.584)+.063;
  const angle=Math.atan2(H-low,run);
  a.box((end+foot)/2,(H+low)/2-.039,.583,Math.hypot(run,H-low),.086,1.04,'#484541',steel,0,0,angle);
  for(const z of [.074,1.094]){
    a.box((end+foot)/2,(H+low)/2-.085,z,Math.hypot(run,H-low),.102,.053,'#44392f',steel,0,0,angle);
    curvedRail(a,foot+.066,end,z,low+.427,H+.427);
    for(const k of [.37,.767])a.box(foot+k*run,low*.5+(H-low)*k*.5,z,.069,low+(H-low)*k,.066,rail);
  }
  for(let q=0;q<35;q++)a.box(foot+run*(q+.5)/35,low+(H-low)*(q+.5)/35+.006,.588,.024,.017,.984,'#777068',steel,0,0,angle);
  for(const hh of [H+.43,H+.658,H+.884]){
    a.bar([1.882,hh,.084],[1.882,hh,1.421],.02,rail);
    a.bar([1.882,hh,1.421],[1.882,hh-.534,2.316],.021,rail);
    a.bar([end,hh,1.09],[end,hh,1.456],.022,rail);
  }
  for(const [z,h]of [[.09,H],[1.421,H],[2.316,H-.534]])a.bar([1.882,h,z],[1.882,h+.888,z],.023,rail);
  steelBin(a,1.528,H+.009,1.039,'#50423a');
}
export function streetFace(p,win,aircon,door,steps){
  skin(p,-7.952,7.952,4,-.834,3.49);
  plinth(p,15.895);
  for(let i=0;i<=9;i++){
    p.box(0,i*.121-.54,.134,15.864,.014,.022,'#aba9a3');
    for(let j=0;j<34;j++)p.box(-7.94+.487*j+.242*(i%2),i*.121-.489,.135,.009,.106,.021,'#aeaea7');
  }
  door(p,4.156,.515,.974,'#4f443a',true);
  p.box(4.15,.184,.493,2.349,.661,.963,'#776f65',concrete);
  steps(p,4.156,.965,2.359,5,.51,false);
  for(const d of [-1,1]){
    p.bar([4.156+d*1.075,1.279,.147],[4.156+d*1.075,1.279,.966],.022,'#858075');
    p.bar([4.156+d*1.075,.54,.955],[4.156+d*1.075,1.279,.955],.022,'#858075');
  }
  const t=p.child(6.078,1.962,.168);
  t.box(0,0,0,1.298,1.664,.159,'#e5e4dc');
  t.panel(0,0,.089,1.152,1.51,win(2));
  t.box(0,.369,.105,1.212,.065,.037,ivory);
  t.box(0,-.165,.115,.073,1.088,.045,ivory);
  t.box(0,-.845,.156,1.429,.062,.263,ivory);
  address(p,5.457,3.062,.176);
  p.box(3.077,1.786,.116,.47,.431,.032,'#d6d5cf',concrete);
  aircon(p,1.877,2.996,.327);
}
export function backOfShop(p){
  skin(p,-8.69,8.69,0,-.608,3.418);
  plinth(p,17.359);
  p.box(.009,1.417,.673,10.446,3.947,1.404,'#d9d6ce',concrete);
  p.box(3.8,1.582,1.516,2.844,3.33,.329,'#e9e4d8',wood);
  p.box(3.8,2.804,2.065,3.191,.113,1.163,'#bbb9ad',steel,0,.103);
  for(let i=0;i<22;i++)p.box(2.277+i*.146,2.874,2.065,.039,.031,1.16,ivory,steel,0,.103);
  p.label('Космонавтов   10',4.22,2.327,1.689,1.396,.295);
  p.box(-.02,.594,1.426,10.381,.158,.102,'#b4b0a3');
  for(const d of [-1,1])p.bar([d*4.619,.209,1.429],[d*4.619,2.819,1.435],.029,'#8c806f');
}
