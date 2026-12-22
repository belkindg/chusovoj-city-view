// КамГЭС, 11. На панорамах с разных концов дома читаются оба номера:
// 11-1 у дощатого склада, 11-2 у сетчатой ограды со стороны поворота.
import {block,plane,renderSign} from './architecture.js';
import {beam} from './plant.js';
import {paint,entry,light,zinc,metal,trim,glass} from './newtown_forms.js';
import {segment,land,lane,stop,fence,gable,lean,box,white,dark} from './city_pairs_forms.js';
import {building,shift,reveal,splitGate,poles,mesh,lumber,rearDoor} from './city_frontage_yard.js';

const iron=paint('#524d48'),roof=paint('#908e85'),pink=paint('#be887d'),red=paint('#813b39');
function number(c,f,u,flat){
  block(c.b,f,u-.252,u+.249,2.428,2.763,.014,.084,white);
  if(typeof document!=='undefined')renderSign(c.signs,f,u,2.595,.091,'11-'+flat,.454,.304,'#f3ebce','#3b4039','street');
}
function dish(c,v,u,h,turn){
  const hub=v.point(u,h,.257),r=.341;
  const p=(i,s=1)=>{
    const a=i*Math.PI/8;
    return v.point(u+Math.cos(a)*r*s,h+Math.sin(a)*r*s,.361+.137*turn*Math.cos(a)-.12*Math.sin(a));
  };
  for(let i=0;i<16;i++){
    c.b.face(hub,p(i),p(i+1),zinc);
    c.b.quad(p(i),p(i+1),p(i+1,1.045),p(i,1.045),trim);
  }
  beam(c.b,v.point(u,h-.351,0),hub,.064,.068,metal);
  beam(c.b,p(11),v.point(u+.19*turn,h-.04,.668),.023,.028,metal);
  beam(c.b,v.point(u+.19*turn,h-.045,.67),v.point(u+.185*turn,h+.049,.632),.067,.074,trim);
  c.detail(n=>{
    beam(n,hub,v.point(u-.079,h-.479,.203),.014,.017,dark);
    beam(n,v.point(u-.079,h-.479,.203),v.point(u-.506,h-.377,.037),.014,.017,dark);
  });
}
function lintels(c,v){
  const openings=[[2.423,2.226,3,2],[5.439,1.163,2,3],[8.371,2.154,3,4],
    [11.657,2.118,3,1],[14.599,1.133,2,2],[17.639,2.238,3,2]];
  for(const [u,w,n,k] of openings){
    const y=1.102,h=1.431;
    reveal(c,v,u,y,w,h,n,k,paint('#ddcdbc'));
    block(c.b,v,u-w*.5-.136,u+w*.5+.114,y+h+.066,y+h+.117,.017,.128,paint('#b98671'));
    if(n===3){
      const a=u+w*.5;
      plane(c.b,v,a-.424,a-.109,y+.092,y+h-.096,.154,paint('#a39986'));
    }
  }
  number(c,v,.471,2);
  number(c,v,v.length-.459,1);
  dish(c,v,4.234,2.493,-1);
  dish(c,v,10.073,2.482,1);
}
function garageRow(c,f){
  // На дальнем торце сначала невысокие красные створки под фрамугой,
  // затем серый гараж, отнесённый от дороги немного глубже.
  const s=shift(f,land(c,f,20.937,-1.147));
  const [v]=building(c,s,18.927,22.681,-10.313,-1.143,2.538,'#845645','plaster',.118,'#745d4d');
  lean(c,v,9.171,2.541,.193,'#867864','#90705b','#706053',.178);
  splitGate(c,v,.903,3.639,.055,2.084,red);
  block(c.b,v,.031,.895,-.029,2.085,.008,.096,red);
  const p=(x,y)=>v.point(x,y,.101);
  c.b.quad(p(.134,1.076),p(.759,1.512),p(.759,1.961),p(.134,1.519),glass[4]);
  block(c.b,v,.161,.199,.812,1.037,.107,.187,metal);
  block(c.b,v,-.034,v.length+.05,2.077,2.532,.072,.242,paint('#b0987e'));
  block(c.b,v,-.038,v.length+.088,2.056,2.153,.12,.35,zinc);
  for(const x of [.075,1.886,v.length-.067])
    block(c.b,v,x-.038,x+.033,2.155,2.563,.236,.269,iron);
  const t=shift(f,land(c,f,25.346,-2.219));
  const [b]=building(c,t,22.653,27.702,-10.471,-2.212,2.567,'#b7aa96','plaster',.252,'#867569');
  lean(c,b,8.271,2.576,-.068,'#8b8374','#958575','#7c7062',.19);
  splitGate(c,b,.872,4.766,.061,2.219,'#afa399');
  c.detail(n=>{
    const rust=paint('#95674c');
    for(let i=0;i<27;i++){
      const x=1.059+3.519*Math.sin(i*4.354)**2,h=.36+1.682*Math.cos(i*5.354)**2;
      plane(n,b,x-.018,x+.028,h,h+.043+.023*(i%4),.144,rust);
    }
    for(let j=0;j<13;j++){
      const u=.113+.084*j;
      const a=b.point(u,.01,.724+.218*Math.sin(6.743*j)),q=b.point(u-.241+.26*Math.cos(j),1.421+.884*Math.sin(j*5.425)**2,.102);
      beam(n,a,q,.127,.039,paint(j%3?'#b69162':'#8b7455'));
    }
  });
  stop(c,b,.112,1.186,.21,.825);
  lane(c,f,[[18.932,-1.132],[22.626,-1.149],[23.723,-2.197],[27.722,-2.209],[27.982,2.786],[19.212,2.893]],'#ad9f86');
}
function ironGate(c,f){
  const v=segment(f,[-3.408,-.716],[.459,-.831]);
  const w=v.length;
  for(const x of [0,w]){
    const y=land(c,v,x);
    block(c.b,v,x-.061,x+.061,y-.117,y+1.711,-.078,.073,iron);
  }
  for(const h of [.2,1.385]){
    beam(c.b,v.point(0,land(c,v,0)+h),v.point(w,land(c,v,w)+h),.046,.057,iron);
    beam(c.b,v.point(0,land(c,v,0)+h,-.042),v.point(w,land(c,v,w)+h,-.042),.024,.036,metal);
  }
  for(let i=0;i<10;i++){
    const x=(i+.5)*w/10,y=land(c,v,x)+.20;
    const p=(u,h)=>v.point(x+u,y+h);
    for(let j=0;j<2;j++){
      const h=j*.59;
      for(const d of [-1,1]){
        beam(c.b,p(0,h),p(.139*d,h+.294),.018,.019,iron);
        beam(c.b,p(.139*d,h+.294),p(0,h+.594),.019,.019,iron);
      }
    }
  }
  box(c,v,2.198,land(c,v,2.198)+.844,'#415749');
  stop(c,v,0,v.length,-.089,.076);
  const swing=segment(v,[-1.273,.024],[-1.57,-1.459]);
  mesh(c,swing,0,swing.length,1.517,iron);
}
function palisade(c,f){
  ironGate(c,f);
  const v=segment(f,[.459,-.831],[18.921,-1.134]);
  mesh(c,v,0,9.894,1.235,iron,.124);
  const h=1.053;
  for(let i=0;i<6;i++){
    const a=9.893+i*(v.length-9.893)/6,b=9.893+(i+1)*(v.length-9.893)/6;
    const y=land(c,v,a),z=land(c,v,b);
    block(c.b,v,a-.031,a+.038,y-.144,y+h+.173,-.063,.011,metal);
    for(const t of [.237,.94])beam(c.b,v.point(a,y+t),v.point(b,z+t),.034,.042,metal);
    for(let k=0;k<11;k++){
      const u=a+(k+.5)*(b-a)/11,p=y+(z-y)*(k+.5)/11;
      block(c.b,v,u-.035,u+.036,p+.058,p+h+.064*Math.sin(k*.628),-.053,.023,iron);
    }
  }
  stop(c,v,9.891,v.length,-.068,.081);
  const edge=segment(f,[-4.692,-.717],[-9.473,-.752]);
  mesh(c,edge,0,edge.length,1.492,'#775944');
  const other=segment(f,[-9.473,-.752],[-9.025,-20.513]);
  fence(c,other,0,other.length,1.713,'#796954','pale',2.961);
  lane(c,f,[[-4.719,3.539],[-3.438,3.421],[-3.193,-.471],[-2.643,-6.514],
    [-1.267,-12.593],[-.747,-13.18],[-.788,-14.417],[-2.596,-14.389],[-3.605,-7.001]],'#aa9b82');
  lumber(c,f,14.436,-.569,4.289,1.186,'#9c7c60');
  for(let i=0;i<4;i++){
    const x=9.149+.527*i,d=.051+.108*i;
    beam(c.b,f.point(x,land(c,f,x,d)+.053,d),f.point(x+4.964,land(c,f,x+4.964,d+.136)+.074,d+.136),.077,.06,paint('#b2956a'));
  }
  poles(c,f,[[-7.818,1.347,7.846],[29.328,.611,7.639]],3,[[0,2.374,-4.69,3.424],[1,17.269,-4.688,3.424]]);
  for(const u of [2.374,17.269])beam(c.b,f.point(u,3.12,-5.164),f.point(u,3.139,-4.691),.047,.053,metal);
}
export function kamges(c,r,ref){
  // Пересечением лучей к торцевым табличкам и шести оконным проёмам
  // с трёх точек определена линия стены. В исходный контур вошёл палисадник.
  const f=shift(ref,-.302);
  const [v,left,rear,right]=building(c,f,-.793,18.946,-19.337,-5.164,3.545,pink,'plaster',.426,'#a78c7a');
  gable(c,right,19.748,3.538,3.883,roof,'#63574e','#6c635a',.433,.156);
  lintels(c,v);
  light(c,right,3.047,1.206,1.032,1.376,1,3,white,.037);
  entry(c,right,5.617,.378,1.034,2.043,'#645144',.025,true);
  for(const x of [3.018,6.277,11.937,16.331])reveal(c,rear,x,1.175,1.827,1.393,3,4,trim);
  rearDoor(c,rear,1.389,.398,'#805d43');
  light(c,left,10.76,1.241,1.047,1.376,1,4,white,.031);
  block(c.b,v,8.873,9.647,6.263,7.597,-6.789,-6.171,paint('#6e6457'));
  block(c.b,v,8.829,9.706,7.768,7.865,-6.861,-6.062,metal);
  for(const u of [8.899,9.581])block(c.b,v,u,u+.055,7.581,7.792,-6.333,-6.281,iron);
  garageRow(c,f);
  palisade(c,f);
}
