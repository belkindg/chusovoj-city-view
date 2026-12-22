// Краснофлотский пер., 15 и угол Балашова. Панорамы смотрят на два разных дома.
// Адрес нового сруба читается на синих воротах со стороны Балашова.
import {wallFrame,block,plane} from './architecture.js';
import {beam,pipe} from './plant.js';
import {paint,tone,light,entry,levels,solid,gable,trim,plaque} from './newtown_forms.js';
import {point,rectangle,apron} from './fox_base_forms.js';
import {lean,floorAt} from './old_rail_forms.js';
import {aged,iron,front,footprint,boards,pales,sheet,weeds,gate,folded,slopedLight} from './city_metrostroy_forms.js';

const blue=paint('#2853be'),honey=paint('#cc8749');
function logCourses(c,f,frontage){
  const p=f.point,L=f.length;
  // Rounded horizontal courses and pale end grain on the projecting corners.
  c.detail(b=>{
    for(let i=0;i<23;i++){
      const y=.67+.29*i;
      if(!frontage&&i>13)break;
      const l=i<14?-.215:(y-4.89)*L/5.22+.446;
      const col=tone(honey,1+.084*Math.sin(i*3.57));
      if(l>L/2-.08)break;
      pipe(b,[p(l,y,-.067),p(L-l,y,-.067)],.168,col,9,true);
      if(i<14)for(const x of [.113,L-.113]){
        pipe(b,[p(x,y,-.241),p(x,y,.241)],.154,col,9,true);
        pipe(b,[p(x,y,.237),p(x,y,.251)],.152,trim,9,true);
      }
    }
  });
}

function bal54(c){
  const xz=wallFrame([1649.38,1279.74],[1640.82,1277.85],0),w=xz.length;
  const house=rectangle(xz,0,w,-10.4,0),Y=levels(c.at,house).mean;
  const [a,b,t,e]=solid(c,house,Y,4.89,'#bb743d','plaster',.55,'#8a857a');
  c.collision.insert([house]);
  const p=a.point;
  for(const f of [a,b,t,e])logCourses(c,f,f===a||f===t);
  folded(c,a,10.4,[[0,4.89],[w/2,7.5],[w,4.89]],blue,'#bf7b40',honey,.76);
  for(const f of [a,t]){
    for(const [x,y] of [[.127,4.683],[w-.127,4.683],[w*.5,7.226]]){
      pipe(c.b,[f.point(x,y,-.18),f.point(x,y,.771)],.181,honey,10,true);
      pipe(c.b,[f.point(x,y,.759),f.point(x,y,.774)],.18,trim,10,true);
    }
  }
  for(const f of [b,e]){
    for(const y of [5.163,5.212])beam(c.b,f.point(.32,y,-.26),f.point(10,y,-.26),.067,.038,tone(blue,.68));
    for(let i=.42;i<10;i+=1.22)beam(c.b,f.point(i,5.01,-.258),f.point(i,5.24,-.258),.041,.045,blue);
  }
  light(c,a,2.54,1.522,1.623,1.63,2,5,trim,.143);
  light(c,b,7.61,1.42,1.55,1.49,2,3,trim,.141);
  light(c,e,4.82,1.42,1.59,1.49,2,2,trim,.141);
  light(c,t,3.47,1.5,1.49,1.42,2,3,trim,.141);
  slopedLight(c,a,1.78,3.32,4.91,5.594,6.11,2,0,.136);
  slopedLight(c,a,w-3.32,w-1.78,4.91,6.11,5.594,2,0,.136);
  for(const x of [1.684,3.395])block(c.b,a,x-.058,x+.058,1.45,3.237,.129,.277,trim);
  block(c.b,a,1.547,3.534,3.17,3.286,.127,.303,trim);
  block(c.b,a,1.559,3.53,1.378,1.496,.12,.29,trim);
  entry(c,a,6.05,.635,1.09,2.22,'#4a3027',.133,false);
  // Rough boards on the steps follow the treads under the front door.
  const run=.92,n=Math.min(16,Math.ceil((.635-floorAt(c,a,6.05,run))/.17));
  const delta=(.635-floorAt(c,a,6.05,run+.33*(n-1))+.012)/n;
  for(let j=0;j<5;j++){
    const x=5.36+j*.276;
    block(c.b,a,x,x+.261,.631,.649,.317,run,aged);
    for(let i=1;i<n;i++){
      const y=.635-delta*i,d=run+.33*(i-1);
      block(c.b,a,x,x+.261,y-.01,y+.018,d,d+.33,tone(honey,.83));
    }
  }
  apron(c,rectangle(a,4.77,8.14,.24,5.61),'#b79874');
  for(let i=0;i<5;i++){
    const y=.151+i*.268;
    pipe(c.b,[p(8.15,y,1.43),p(10.6,y,1.43)],.139,honey,9,true);
  }
  footprint(c,a,8.15,10.6,1.287,1.575);

  const west=[1635.26,1284.94],east=[1662.2,1290.6];
  const fence=sheet(c,east,west,1.91,'#254599');
  sheet(c,west,[1640.46,1263.2],1.898,'#224087');
  sheet(c,[1640.46,1263.2],[1652.3,1265.72],1.76,'#989a9a');
  gate(c,fence,17.67,4.67,1.91,'#213974');
  if(c.signs)plaque(c,fence,21.67,floorAt(c,fence,21.67)+1.6,.159,'БАЛАШОВА 54',1.23,.287,'#253b58');
  weeds(c,fence,2,14.32,.53,.48,.42,37);
  weeds(c,fence,23.73,26.3,.37,.55,.48,15);

  // Blue-roofed outbuilding, a separate sheet-metal shelter and round pool.
  const bath=rectangle(a,-12.02,-5.58,-11.31,-3.85),bathY=levels(c.at,bath).mean;
  const [q,s,tb,side]=solid(c,bath,bathY,2.47,'#a0632e','plaster',.24);
  c.collision.insert([bath]);
  for(const f of [q,s,tb,side])boards(c,f,.24,2.47,'#b87435');
  folded(c,s,q.length,[[0,2.47],[1.27,4.67],[3.73,5.67],[6.19,4.67],[7.46,2.47]],blue,'#786e58',iron,.27);
  light(c,q,1.71,.969,1.23,1.15,2,2);
  entry(c,s,4.32,.26,.994,1.901,'#794322',0,false);
  const ext=rectangle(s,1.01,6.37,0,1.76);
  lean(c,ext,bathY,2.34,.87,2,blue,'#b8763a',.18);
  for(const x of [1.09,6.26]){
    beam(c.b,s.point(x,-.147,1.7),s.point(x,2.38,1.7),.128,.128,aged);
    footprint(c,s,x-.066,x+.066,1.634,1.766);
  }
  const shed=rectangle(a,-11.62,-6.11,1.35,6.84),shedY=levels(c.at,shed).mean;
  const [,g]=solid(c,shed,shedY,2.16,'#693d2e','plaster',.13);
  c.collision.insert([shed]);
  gable(c,shed,shedY,2.16,.874,'#773f31','#783f2f',0,0,.12);
  entry(c,g,2.16,.17,.995,1.84,'#543329',0,false);
  const pool=wallFrame([1649.85,1283.37],[1650.85,1283.37],c.at(1649.85,1283.37));
  const centre=h=>pool.point(0,h);
  pipe(c.b,[centre(-.078),centre(.816)],1.943,paint('#4178c2'),24,true);
  pipe(c.b,[centre(.803),centre(.855)],1.986,trim,24,true);
  pipe(c.b,[centre(.855),centre(.868)],1.889,paint('#8bcde2'),24,true);
  const edge=[];
  for(let j=0;j<12;j++){
    const x=Math.cos(j*Math.PI/6)*1.951,d=Math.sin(j*Math.PI/6)*1.951;
    beam(c.b,pool.point(x,-.077,d),pool.point(x,.877,d),.079,.074,trim);
    edge.push(point(pool,x,d));
  }
  c.collision.insert([edge]);
}

export function krasnoflotsky(c,r){
  const f=front(r,3,0),main=rectangle(f,2.42,10.1,-11.12,-4.41),Y=levels(c.at,main).mean;
  const [a,b,t,e]=solid(c,main,Y,3.36,'#507d91','plaster',.34);
  c.collision.insert([main]);
  for(const w of [a,b,t,e])boards(c,w,.34,3.36,'#53889d',.175);
  gable(c,main,Y,3.36,2.12,'#aab1ae','#746357',1,0,.29);
  c.detail(n=>{
    for(let x=.182;x<7.63;x+=.184){
      const h=3.36+Math.min(x,a.length-x)*4.24/a.length;
      plane(n,a,x,x+.019,3.36,h,.016,iron);
    }
  });
  for(const x of [2.21,5.47])light(c,a,x,1.173,.969,1.456,2,4);
  for(const x of [1.64,4.71])light(c,b,x,1.172,.956,1.443,2,0);
  light(c,a,3.83,4.142,.469,.511,1,3,'#aaacaa');
  light(c,t,3.16,1.24,1.056,1.392,2,2);
  for(const x of [.122,7.566])block(c.b,a,x-.083,x+.083,.34,3.37,.019,.126,trim);
  // The narrow, light roof along the southern edge of the older house.
  const link=rectangle(f,.52,3.66,-4.41,4.61),linkY=levels(c.at,link).mean;
  const [d,s,,w]=solid(c,link,linkY,2.51,'#8f8979','plaster',.19);
  c.collision.insert([link]);
  lean(c,link,linkY,2.51,.614,1,'#acb4b7','#918673',.215);
  for(const k of [d,s,w])boards(c,k,.19,2.51,'#898679');
  entry(c,s,3.39,.235,.978,1.991,'#446755',0,true);
  light(c,d,1.51,.97,1.74,.881,3,2);
  const side=pales(c,[1640.46,1263.2],[1639.97,1255.7],1.817,'#355e4d');
  const alley=pales(c,[1639.97,1255.7],[1645.9,1243.5],1.817,'#355e4d');
  weeds(c,side,.63,6.9,.583,1.14,.94,32);
  weeds(c,alley,.17,12.53,.71,1.14,.94,41);
  bal54(c);
}
