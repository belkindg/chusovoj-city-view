// Чусовская приписка ВЛ22М-815 подтверждена. Тип состава и окраска по
// фотографиям машин этой серии, положение поезда на станции постановочное.
import { Color } from 'three';
import { beam, pipe, shell } from './plant.js';
import { wallText } from './plant_halls.js';
import { train, trainLength } from './plant_shops.js';
import { route } from './ne_rail_track.js';

const sides=[-1,1], paint=x=>new Color(x);
const green=paint('#285e50'), enamel=paint('#2e705e'), trim=paint('#1e493f');
const red=paint('#c14a2f'), darkRed=paint('#92352c'), scarlet=paint('#be2e20');
const black=paint('#242a29'), iron=paint('#39413f'), steel=paint('#79807a');
const white=paint('#efe4c5'), glass=paint('#344951'), glare=paint('#63838b');
const hood=paint('#63706c'), cream=paint('#fff2c1'), coil=paint('#423d37');
const head=.30, coupler=8.221;

function loco(batch,P){
  const rod=(a,b,w,h,c)=>beam(batch,P(...a),P(...b),w,h,c);
  const box=(s,q,y,l,w,h,c)=>rod([s-l/2,q,y],[s+l/2,q,y],w,h,c);
  const disk=(a,b,r,c,n=12)=>pipe(batch,[P(...a),P(...b)],r,c,n,true);
  const panel=(a,b,c,d,t)=>batch.quad(P(...a),P(...b),P(...c),P(...d),t);

  // Рама, колёсные пары диаметром 1200 мм, полная база 12,2 м.
  box(0,0,1.465,14.78,2.55,.37,black);
  for(const d of sides){
    box(d*4.00,0,1.05,6.68,1.44,.4,iron);
    for(const q of sides){
      box(d*4.20,q*1.024,1.04,6.62,.18,.24,trim);
      box(d*4.02,q*1.025,.485,6.27,.166,.156,green);
      box(d*4.0,q*1.125,1.34,6.62,.157,.108,black);
      for(const e of [-1,1]){
        const s=d*4+e*1.05;
        for(let i=0;i<4;i++)box(s,q*1.125,.764-i*.051,.88-i*.085,.12,.044,iron);
        for(const dx of [-.35,.35]){
          box(s+dx,q*1.09,.755,.107,.21,.47,green);
          disk([s+dx,q*1.21,.64],[s+dx,q*1.25,.64],.045,steel,8);
        }
      }
      for(const dx of [-2.1,0,2.1]){
        const a=4*d+dx;
        disk([a,q*.735,.6],[a,q*.867,.6],.60,steel,20);
        disk([a,q*.87,.6],[a,q*.931,.6],.541,black,20);
        for(let j=0;j<10;j++){
          const u=j*Math.PI/5;
          rod([a,q*.933,.6],[a+Math.cos(u)*.51,q*.933,.6+Math.sin(u)*.51],.046,.054,iron);
        }
        for(const t of sides)box(a+t*.197,q*1.08,.742,.08,.14,.525,green);
        box(a,q*1.096,.634,.334,.24,.31,trim);
        disk([a,q*1.217,.631],[a,q*1.276,.631],.129,green);
        disk([a,q*1.278,.631],[a,q*1.299,.631],.055,iron,8);
      }
      disk([d*.145,q*.94,1.17],[d*1.54,q*.94,1.17],.203,iron);
      for(const a of [.31,1.36])box(d*a,q*.97,1.19,.066,.395,.43,black);
    }
    box(d*7.405,0,1.041,.44,2.61,.403,darkRed);
    box(d*7.816,0,1.039,.785,.28,.25,iron);
    box(d*8.07,.051*d,1.039,.282,.45,.31,black);
    box(d*7.439,0,.40,.175,2.77,.106,darkRed);
    for(const q of sides){
      for(const t of [.216,.685,1.218])
        rod([d*7.43,q*t,.38],[d*7.522,q*t,.958],.074,.094,darkRed);
      for(const h of [.32,.66,.99,1.32])
        box(d*7.10,q*1.433,h,.583,.221,.063,h<1.3?iron:steel);
      rod([d*6.845,q*1.42,.30],[d*6.74,q*1.369,1.64],.057,.072,green);
      rod([d*7.39,q*1.42,.30],[d*7.38,q*1.423,1.64],.057,.072,green);
      pipe(batch,[P(d*7.56,q*.51,1.16),P(d*7.706,q*.55,.59),P(d*7.855,q*.344,.45)],.046,black,7);
    }
  }

  // Лобовые стенки с закруглениями, боковые машинные окна и вентиляция.
  const edge=[[6.18,1.553],[6.349,1.529],[6.474,1.433],[6.55,1.281],[6.55,0]];
  box(0,0,2.823,12.36,3.106,2.414,green);
  box(0,0,1.616,13.38,3.122,.079,darkRed);
  for(const d of sides){
    box(d*7,0,1.58,1.054,3.077,.172,darkRed);
    box(d*6.272,0,2.824,.538,2.489,2.4,green);
    box(d*6.26,0,4.029,.53,2.461,.09,hood);
    for(const q of sides){
      for(let i=1;i<edge.length;i++){
        const [a,b]=edge[i-1],[g,k]=edge[i];
        for(const [lo,hi,c] of [[1.605,2.217,green],[2.217,2.422,red],[2.422,3.707,green],
                                 [3.707,3.85,red],[3.85,4.052,hood]]){
          panel([a*d,b*q,lo],[g*d,k*q,lo],[g*d,k*q,hi],[a*d,b*q,hi],c);
        }
        batch.face(P(d*a,q*b,4.052),P(d*g,q*k,4.052),P(d*5.99,0,4.052),hood);
      }
      for(const [h,t] of [[2.32,.205],[3.779,.143]])
        box(5.47*d,1.559*q,h,1.428,.021,t,red);
      // Верхний блик, дворники и лестница к переходной площадке.
      box(6.566*d,.983*q,3.057,.059,.667,1.054,black);
      box(6.601*d,.983*q,3.057,.016,.594,.981,glass);
      box(6.611*d,.983*q,3.442,.012,.59,.182,glare);
      rod([d*6.65,q*1.215,2.563],[d*6.669,q*.873,3.04],.034,.032,black);
      rod([d*6.669,q*.811,2.871],[d*6.669,q*.961,3.244],.024,.026,steel);
      box(5.60*d,q*1.568,3.09,.743,.033,.97,black);
      box(5.60*d,q*1.593,3.123,.681,.026,.855,glass);
      box(5.60*d,q*1.618,3.446,.676,.019,.157,glare);
      box(5.54*d,q*1.629,3.103,.04,.017,.88,iron);
      rod([d*6.617,q*1.257,3.238],[d*6.696,q*1.717,3.051],.032,.028,steel);
      box(d*6.655,q*1.717,3.07,.104,.148,.312,black);
      box(d*6.597,q*1.717,3.07,.019,.118,.255,glare);
      rod([d*7.434,q*.585,1.66],[d*7.434,q*.585,2.638],.043,.039,steel);
      rod([d*7.434,q*.585,2.638],[d*7.434,q*1.425,2.638],.041,.039,steel);
      rod([d*7.434,q*1.425,2.638],[d*7.434,q*1.425,.55],.041,.039,steel);
      rod([d*7.434,q*1.425,2.638],[d*6.816,q*1.432,2.638],.04,.039,steel);
      rod([d*6.816,q*1.432,2.638],[d*6.853,q*1.432,.56],.037,.039,steel);
      const y=1.986;
      box(7.235*d,q*.94,1.789,.139,.103,.268,black);
      disk([7.13*d,q*.94,y],[7.36*d,q*.94,y],.16,iron);
      disk([7.361*d,q*.94,y],[7.38*d,q*.94,y],.123,d>0?cream:darkRed);
      // Щит вентилятора и глухая стенка сменяются на противоположной стороне.
      box(4.00*d,q*1.56,2.789,1.215,.031,1.999,trim);
      box(4.00*d,q*1.579,2.789,1.13,.031,1.941,q===d?black:enamel);
      if(q===d){
        for(let k=0;k<13;k++)box(d*4,q*1.63,1.911+.143*k,1.16,.115,.064,hood);
        box(4*d,q*1.691,2.786,.047,.052,1.948,iron);
      }else{
        for(const h of [2.05,3.475])box(4.586*d,q*1.61,h,.141,.041,.045,steel);
        box(3.49*d,q*1.63,2.76,.059,.047,.225,iron);
      }
      for(const a of [2.11,.54]){
        box(d*a,1.564*q,3.015,.654,.042,.959,black);
        box(d*a,1.591*q,3.015,.585,.018,.886,a<1?glare:glass);
        box(d*a,1.603*q,3.38,.586,.012,.15,a<1?glass:glare);
      }
      box(d*2.985,q*1.563,2.75,.025,.017,2.13,trim);
      box(d*1.327,q*1.566,2.974,.025,.017,1.698,trim);
      box(d*6.683,q*.232,4.158,.333,.342,.279,iron);
    }
    box(d*6.566,0,2.754,.053,.731,2.216,trim);
    box(d*6.604,0,2.757,.033,.668,2.151,enamel);
    box(d*6.633,0,3.163,.045,.521,.812,black);
    box(d*6.662,0,3.163,.017,.474,.753,glass);
    box(d*6.666,d*.197,2.556,.094,.175,.045,steel);
    for(let k=0;k<3;k++)disk([6.574*d,0,2.138+k*.199],[6.737*d,0,2.138+k*.199],.077,trim,9);
    // Строчная «м» на заводской табличке над сцепкой.
    box(d*7.571,0,1.555,.081,2.075,.312,darkRed);
    wallText(batch,(u,h)=>P(d*7.618,-u*d,1.44+h),'ВЛ22  815',.033,white);
    wallText(batch,(u,h)=>P(d*7.618,-d*u,1.514+h),'М',.022,white);
    box(d*7.62,-d*.163,1.54,.012,.111,.028,white);
    box(d*6.277,0,4.15,.407,.41,.249,iron);
    disk([6.15*d,0,4.399],[6.732*d,0,4.399],.246,iron,18);
    disk([6.734*d,0,4.399],[6.751*d,0,4.399],.199,black,18);
    disk([6.752*d,0,4.399],[6.767*d,0,4.399],.169,d>0?cream:glare,16);
    disk([6.011*d,.978*d,4.25],[6.362*d,.978*d,4.25],.076,steel,8);
    disk([6.36*d,.978*d,4.25],[6.451*d,.978*d,4.25],.112,iron,10);
    box(6.61*d,0,3.929,.098,.483,.372,steel);
    const rim=j=>P(d*6.676,-d*(j%2?.082:.179)*Math.sin(j*Math.PI/5),
                        3.93+(j%2?.082:.179)*Math.cos(j*Math.PI/5));
    for(let i=0;i<10;i++)batch.face(P(d*6.7,0,3.931),rim(i),rim(i+1),i%2?scarlet:darkRed);
  }
  // Ломаный скат крыши, ходовые мостки и изоляторы.
  box(0,0,4.06,12.578,2.24,.251,hood);
  for(const q of sides){
    rod([-6.18,1.298*q,4.02],[6.18,1.298*q,4.02],.53,.109,hood);
    panel([-6.28,1.516*q,4.079],[6.28,1.516*q,4.079],[6.28,q,4.193],[-6.28,q,4.193],hood);
    for(let a=-5;a<=5;a++)box(a,q*1.283,4.184,.051,.357,.153,iron);
    for(let j=0;j<3;j++)box(0,q*(1.124+.133*j),4.25,10.56,.116,.046,steel);
    disk([-2.30,q*.735,4.393],[2.3,q*.735,4.393],.196,green,12);
    for(const u of [-1.96,-.81,.81,1.96]){
      box(u,q*.735,4.28,.076,.377,.169,iron);
      disk([u-.032,.735*q,4.393],[u+.032,.735*q,4.393],.207,iron);
    }
  }
  for(const s of [-5.38,-3.28,-1.97,-.78,.78,1.97,3.28,5.38]){
    for(const q of Math.abs(s)<2?[0]:[-.59,.59]){
      const [x,y,z]=P(s,q,4.18);
      shell(batch,x,z,y,y+.28,.069,.058,coil,8);
      for(let k=0;k<3;k++)shell(batch,x,z,y+.04+k*.074,y+.081+k*.074,.108,.083,white,8);
    }
  }
  rod([-4.36,0,4.478],[4.36,0,4.478],.044,.047,darkRed);
  for(const d of sides){
    const base=d*4.33;
    box(base,0,4.483,2.289,1.46,.073,iron);
    // Дальняя рама ДЖ-5К поднята к проводу, ближняя сложена на крыше.
    const top=d<0?5.546:4.815;
    const elbow=(top+4.538)*.5, arm=d<0?1.12:1.285;
    for(const q of sides){
      for(const f of sides){
        rod([base+.352*f,q*.609,4.568],[base+arm*f,q*.609,elbow],.075,.061,darkRed);
        rod([base+arm*f,q*.609,elbow],[base+.071*f,q*.524,top-.047],.046,.043,darkRed);
      }
      rod([base+arm*q,-.649,elbow],[base+arm*q,.649,elbow],.064,.065,iron);
      rod([base+.073*q,-.85,top],[base+.073*q,.85,top],.062,.077,black);
      rod([base,-.85*q,top],[base,-1.131*q,top-.183],.045,.051,iron);
      rod([base-.148,q*.846,top],[base+.148,q*.846,top],.053,.057,iron);
    }
  }
}


// The front faces Chusovskaya, towards the beginning of this siding.
// Use each bogie contact height to pitch the rigid body on a graded line.
function rollingFrame(line,s){
  const [x0,y0,z0]=line.point(s+4),[x1,y1,z1]=line.point(s-4);
  const len=Math.hypot(x1-x0,z1-z0), u=(x1-x0)/len, v=(z1-z0)/len;
  const x=.5*(x0+x1), y=.5*(y0+y1), z=.5*(z0+z1);
  return (a,b,h=0)=>[x+a*u-b*v,y+(y1-y0)*a/len+h,z+a*v+b*u];
}

function railHead(id){
  const t=route[id];
  return {length:t.length,point:(s,q=0,h=0)=>t.point(s,q,head+h)};
}

function blockStock(collision,axis,start,end){
  const v=(s,q)=>{
    const [x,,z]=axis.point(s,q);
    return [x,z];
  };
  for(let s=start;s<end;s+=10){
    const t=Math.min(end,s+10);
    collision.insert([[v(s,-1.49),v(t,-1.49),v(t,1.49),v(s,1.49)]]);
  }
}

function freight(batch,collision,axis,start,vehicles,cargo){
  const length=trainLength(vehicles);
  train(batch,axis,{vehicles,cargo},start+length/2);
  blockStock(collision,axis,start,start+length);
}

export function rollingStock(batchAt,collision){
  const station=railHead('467964221'), center=386;
  const batch=batchAt(14923,-7690);
  loco(batch,rollingFrame(station,center));
  blockStock(collision,station,center-coupler,center+coupler);
  freight(batch,collision,station,center+coupler+.28,
      ['gondola','gondola','tank','timber','timber','gondola','gondola','gondola','gondola'],'#373534');
  // A short cut of loaded wagons on the historical curve, clear of the
  // switches to the mine. The wood siding at Vsesvyatskaya is not electrified.
  freight(batchAt(9842,-7960),collision,railHead('skalny'),222,
      ['gondola','gondola','gondola','gondola','gondola'],'#363436');
  freight(batchAt(15367,-6630),collision,railHead('289938467'),119,
      ['timber','timber']);
}

