import {block,plane} from './architecture.js';
import {beam} from './plant.js';
import {entry,light,pad,tone} from './newtown_forms.js';
import {apron,grade,point,strip} from './old_inner_forms.js';
import {P,white,wood,charcoal,front,frame,part,post,fan,boards,chevron,saddle,pickets,gate,sheet,stack} from './city_corner_forms.js';

const spruce='#4a7069',amber='#975d38',blue='#649094',tin='#908c83',grey='#76685d';
function carvedLight(c,f,u,y,w,trim,panes=2){
  light(c,f,u,y,w,1.46,panes,Math.floor(2*u),white,.027);
  for(const edge of [-1,1]){
    const x=u+edge*(w/2+.046);
    block(c.b,f,x-.063,x+.063,y-.19,y+1.53,.034,.149,P(trim));
  }
  block(c.b,f,u-w/2-.17,u+w/2+.17,y+1.47,y+1.61,.034,.174,P(trim));
  c.detail(b=>{
    for(let x=u-w/2-.14;x<u+w/2+.09;x+=.094)
      b.face(f.point(x,y+1.6,.171),f.point(x+.081,y+1.6,.171),f.point(x+.04,y+1.683,.171),P(trim));
    block(b,f,u-w/2-.143,u+w/2+.143,y-.141,y-.082,.023,.144,tone(trim,.78));
  });
}
function dish(c,f,u,y){
  const p=i=>f.point(u+.335*Math.cos(i*Math.PI/9),y+.374*Math.sin(i*Math.PI/9),.457+.17*Math.cos(i*Math.PI/9));
  beam(c.b,f.point(u,y-.19,.046),f.point(u,y,.34),.061,.08,charcoal);
  for(let i=0;i<18;i++)c.b.face(f.point(u,y,.321),p(i),p(i+1),white);
  beam(c.b,p(14),f.point(u-.097,y-.115,.74),.023,.034,charcoal);
  block(c.b,f,u-.154,u-.045,y-.156,y-.083,.706,.811,white);
}
// Four street windows share a single ridge. The vertical colour break in
// the boarding marks the two halves of the house, not the OSM junction.
export function molodezhnaya(c,ring){
  const f=front(c,ring,2),h=3.54,w=13.63,L=10.52;
  const [a,b,,e]=part(c,f,0,w,0,-L,h,spruce,{band:.45});
  saddle(c,b,w,h,3.48,tin,'#70635b',{pitch:.151,over:.41,rake:.36});
  for(const [x0,x1,skin]of [[0,6.8,spruce],[6.8,w,amber]]){
    plane(c.b,a,x0,x1,.44,h,.006,P(skin));
    boards(c,a,x0,x1,.45,h,skin,.166);
    block(c.b,a,x0,x1,.37,.49,-.018,.079,tone(skin,.69));
  }
  for(const [side,fill] of [[b,amber],[e,spruce]]){
    plane(c.b,side,0,L,.44,h,.008,P(fill));
    boards(c,side,0,L,.44,h,fill);
    boards(c,side,0,L/2,h,h,grey,.166,.021,h+3.44);
    boards(c,side,L/2,L,h,h+3.44,grey,.166,.021,h);
    block(c.b,side,0,L,h-.16,h-.03,-.01,.159,tone(fill,.76));
  }
  for(const x of [.12,6.8,w-.12])block(c.b,a,x-.075,x+.075,.46,h-.15,-.01,.102,P(x>7?'#825236':spruce));
  for(const u of [2.38,5.06,8.53,11.17])carvedLight(c,a,u,.975,1.36,u<6.8?'#548798':'#a9b8b1');
  block(c.b,a,-.13,w+.13,h-.26,h-.092,-.018,.246,P('#4c433b'));
  dish(c,a,1.36,2.02);
  carvedLight(c,e,L-2.45,1,1.23,blue);
  const peak=L/2;
  plane(c.b,e,peak-.83,peak+.83,4.02,4.92,.066,charcoal);
  boards(c,e,peak-.787,peak+.787,4.06,4.86,'#705441',.165,.074);
  block(c.b,e,peak-.92,peak+.92,4.91,5,.008,.39,P('#51473f'));
  stack(c,a,10.82,-4.34,5.41,7.91,.11);
  // A second entrance faces the left-hand drive under the low return.
  const [door,side]=part(c,f,w,w+3.07,-1.04,-8.91,2.68,'#865538',{pitch:[.61,3,'#716b62']});
  boards(c,door,0,3.07,.32,3.2,'#865538',.156,.02,2.62);
  light(c,door,2.21,.87,1.08,1.49,2,2,'#b7c0b1',.03,true);
  entry(c,door,.919,.22,.917,2.06,'#73503c',.04,false);
  light(c,side,2.39,.96,1.29,1.11,2,1,'#adc1bb');
  const [,g,back]=part(c,f,0,w,-L,-13.92,2.46,'#736452',{pitch:[.81,0,'#79746b']});
  for(const u of [2.6,8.77,11.14])light(c,back,u,1.12,1.26,1.07,2,2,'#c8c2ad');
  entry(c,back,5.5,.18,.97,2.01,'#57483b',0,false);
  boards(c,g,0,g.length,.32,3.15,grey,.182,.019,2.41);
  // Two approaches from Molodezhnaya split around the front garden.
  // Turn clear of the detached roadside shed, west edge u = -3.33.
  pickets(c,frame(f,[1.36,4.1],[13.98,4.1]),1.04,'#837564',.17,.109);
  pickets(c,frame(f,[13.98,4.1],[13.98,1.1]),1.04,'#776d61');
  for(const lane of [
    [[-2.67,-.7],[-2.36,4.4],[-1.86,12.2],[-1.34,18.4],[.37,28.3],[1.226,32.24]],
    [[15.66,-.7],[15.76,4.4],[15.88,11.2],[16.26,21.84],[16.58,32.42]]
  ])for(const offset of [0,1.673]){
    for(let i=1;i<lane.length;i++){
      const [x,d]=lane[i-1],[u,z]=lane[i];
      const line=[[x,d],[x+.552,d],[u+.552,z],[u,z]];
      pad(c,line.map(([s,t])=>point(f,s+offset,t)),'#b5a388',.055);
    }
  }
}
// Blue porch and weathered side sheds. Their front edge is recessed about
// 4.5 m from the four-window façade, at the common corner of the two rings.
export function molodezhnayaAnnex(c,ring){
  const f=front(c,ring,6),w=8.605;
  const [a]=part(c,f,4.72,w,0,-6.12,3.01,spruce,{pitch:[.525,1,'#716457']});
  boards(c,a,0,a.length,.32,3,spruce,.15,.019,3.48);
  entry(c,a,2.97,.38,.98,2.177,'#4b7393',.04,false);
  light(c,a,1.18,1.055,1.98,1.41,4,3,'#c7ddd9',.036,true);
  for(const y of [1.424,1.787])plane(c.b,a,.21,2.155,y,y+.05,.143,P('#cfdfdc'));
  apron(c,a,2.23,3.67,5.56,'#a7977e');
  const [shed,,,side]=part(c,f,0,4.72,-.11,-6.12,2.11,grey,{pitch:[.86,1,'#894833']});
  boards(c,shed,0,4.72,.22,2.08,grey,.208,.021,2.94);
  boards(c,side,0,side.length,.22,2.08,'#736d63',.21);
  entry(c,side,2.54,.128,.89,1.815,'#574e42',.023,false);
  const [,,wall,barn]=part(c,f,0,8.54,-6.12,-11.49,2.61,'#80694b',{band:.24});
  saddle(c,barn,8.54,2.61,1.53,'#716155','#917562',{pitch:.26});
  light(c,barn,2.75,1.33,1.16,.74,3,1,'#a8a394');
  boards(c,wall,5.43,8.54,.24,2.59,grey);
  const [,e,rear]=part(c,f,3.32,8.49,-11.49,-17.7,2.17,grey,{pitch:[.52,0,'#716e65']});
  boards(c,e,0,e.length,.35,2.62,grey,.184,.017,2.12);
  entry(c,rear,2.08,.13,1.2,1.84,'#695340',0,false);
  pickets(c,frame(f,[-4.56,6.03],[3.63,6.03]),.94,'#737466',.176,.104);
  pickets(c,frame(f,[-4.56,-10.9],[-4.56,6.03]),.94,'#737466',.18,.107);
}

// On Metrostroevskaya the two street-facing gables are separated by a
// lean-to, a plank screen and a green fence, with separate eave heights.
export function metrostroevskaya11(c,ring){
  const f=front(c,ring,5),h=3.43;
  const [a,,b]=part(c,f,3.35,10.17,-.84,-11.2,h,'#937762',{band:.39});
  saddle(c,a,10.36,h,2.61,'#878076','#775652',{split:[[0,.54,'#715249'],[.54,.71,'#73615b']]});
  boards(c,a,0,a.length,.43,h,'#856552');
  plane(c.b,a,3.22,3.58,4.76,5.18,.041,charcoal);
  for(const u of [1.78,4.06])light(c,a,u,1.07,1.12,1.36,2,3,'#d6d1bc',.01,true);
  for(const u of [1.42,3.52,5.68])light(c,b,u,1.04,1.04,1.39,2,1,'#cebfaa');
  const [garage]=part(c,f,0,3.35,0,-6.06,2.56,'#b1a28c',{band:.13});
  saddle(c,garage,6.06,2.56,.64,'#7b6655','#afa28d',{rake:.33,over:.13});
  gate(c,garage,1.72,2.39,2.14,'#9c8054',4.06);
  const [,,rear]=part(c,f,-8.91,3.35,-6.06,-11.08,2.45,'#827462',{pitch:[.44,2,'#6b6761']});
  const [porch]=part(c,f,-8.91,0,-5.04,-6.06,2.39,'#95856e',{pitch:[.19,2,'#776961']});
  boards(c,porch,0,porch.length,.25,2.33,'#918470');
  light(c,porch,1.61,1.04,1.1,.86,2,0,'#b4aa95',.01);
  entry(c,porch,6.82,.18,1.082,1.9,'#604b38',.02,false);
  gate(c,rear,6.4,2.58,2.058,'#83624b',2.9);
  const [terrace,,annex]=part(c,f,10.17,13.94,-.96,-11.21,2.49,'#776559',{pitch:[.67,3,'#6d5b51']});
  boards(c,terrace,0,terrace.length,.32,3.13,'#714e3e',.183,.016,2.43);
  entry(c,terrace,1.75,.235,.99,2.086,'#4c382c',.03,false);
  light(c,annex,1.84,.89,1.48,1.217,3,3,'#b6aea1');
  // Retain the uneven upright fence and the low beam over the vestibule.
  const fence=frame(f,[3.36,.01],[10.48,.01]);
  pickets(c,fence,1.92,'#786f65',.19,.171,false);
  for(const [u,t] of [[3.5,3.41],[6.89,7.32],[10.37,10.66]]){
    beam(c.b,f.point(u,grade(c,f,u)-.13,.125),f.point(t,2.74,.18),.125,.173,wood);
  }
  block(c.b,f,3.29,13.95,2.52,2.69,-.011,.19,P('#654832'));
  for(const u of [3.38,6.86,10.39,13.79])beam(c.b,f.point(u,2.95,-1.33),f.point(u,2.59,.34),.114,.14,wood);
  c.b.quad(f.point(3.33,2.99,-1.33),f.point(13.9,2.99,-1.33),
    f.point(13.9,2.66,.33),f.point(3.33,2.66,.33),P('#785747'));
}

function metrostroevskayaCanopy(c,f){
  const car=frame(f,[3.74,.08],[10.34,.08]);
  saddle(c,car,4.849,2.842,.724,'#938976',null,{rake:.44,over:.23,pitch:.141,edge:'#68513c'});
  for(const u of [3.87,6.984,10.23]){
    post(c,f,u,.02,u===6.984?3.495:2.81,'#8a765d',.185);
    block(c.b,f,u-.097,u+.097,2.59,2.797,-4.765,.34,P('#674a35'));
    beam(c.b,f.point(u,2.187,.023),f.point(u,2.75,-.689),.102,.125,wood);
  }
  for(const d of [-.01,-1.88,-3.22,-4.48]){
    block(c.b,f,3.76,10.32,2.56,2.741,d-.064,d+.061,P('#6a503d'));
    for(const u of [3.68,10.42])beam(c.b,f.point(u,2.776,d),f.point(7.04,3.484,d),.117,.138,wood);
  }
  apron(c,car,0,6.61,3.4,'#ac9c82',.068,-4.82);
  // Narrow firewood store on the east side has its own lower roof.
  const [rack]=part(c,f,10.43,15.65,-2.02,-4.81,2.13,'#685644',{pitch:[.419,2,'#868075']});
  for(const x of [10.54,13.079,15.49])post(c,f,x,-.21,1.945,'#65513c',.139);
  block(c.b,f,10.39,15.69,1.73,1.912,-.319,-.136,P('#695039'));
  c.b.quad(f.point(10.37,1.939,.049),f.point(15.71,1.939,.049),
    f.point(15.71,2.197,-2.18),f.point(10.37,2.197,-2.18),P('#8a7e6d'));
  for(let x=10.51;x<15.8;x+=1.27)
    beam(c.b,f.point(x,1.876,.049),f.point(x,2.122,-2.18),.143,.143,wood);
  for(let j=0;j<8;j++){
    const y=.015+j*.204;
    block(c.b,rack,.16,4.92,y,y+.195,.04,1.31+.066*(j%3),P(j%2?'#735038':'#614834'));
  }
  c.collision.insert([strip(rack,.16,4.92,1.483,0)]);
  c.detail(b=>{
    for(let j=0;j<8;j++)for(let i=0;i<20;i++){
      const x=.272+i*.227+.104*(j%2),y=.124+j*.198;
      const radius=.094+.014*Math.cos(i*4.17+j*2.48);
      const tip=k=>rack.point(x+radius*Math.cos(k*Math.PI/3),y+radius*Math.sin(k*Math.PI/3),1.476);
      const fill=P((j+3*i)%5?'#976f4d':'#b68960');
      b.quad(tip(0),tip(1),tip(2),tip(3),fill);
      b.quad(tip(3),tip(4),tip(5),tip(0),fill);
    }
  });
}
export function metrostroevskaya13(c,ring){
  const f=front(c,ring,0),h=3.83,L=9.06;
  const [a,,b]=part(c,f,.04,9.53,-4.82,-13.88,h,'#87725c');
  saddle(c,a,L,h,2.573,'#9d968c','#9c998d',{pitch:.152,edge:'#666353'});
  chevron(c,a,0,a.length,h,2.573,'#8a8879');
  fan(c,a,a.length/2,h+.94,.493,'#c8beab','#272625',false);
  block(c.b,a,-.16,a.length+.16,h-.11,h+.014,-.02,.178,P('#747c75'));
  boards(c,a,0,a.length,.35,h-.11,'#87725c');
  for(const u of [1.1,2.87])light(c,a,u,.979,1.127,1.543,2,0,'#b7c4ba',.02,true);
  gate(c,a,5.431,2.694,2.28,'#5b3a28',0);
  entry(c,a,8.368,.29,1.02,2.087,'#593927',.025,false);
  light(c,b,5.465,1.027,1.38,1.381,2,1,'#ced7c9');
  light(c,b,7.955,1.027,1.38,1.381,2,3,'#ced7c9');
  const [,,back]=part(c,f,6.71,9.53,-13.88,-22.74,2.45,'#74634f',{pitch:[.42,1,'#497d78']});
  entry(c,back,1.31,.177,.935,1.94,'#67513b',0,false);
  const [,side,south]=part(c,f,9.53,15.68,-4.82,-22.74,2.62,'#816349',{pitch:[1.36,3,'#3e897c',.249]});
  boards(c,side,0,side.length,.36,2.581,'#876e52',.214);
  for(const u of [1.187,2.61,4.02,10.73])light(c,side,u,1.142,1.072,1.09,3,Math.round(u),'#547d70',.03,true);
  entry(c,side,6.23,.27,1.088,2.075,'#4a786c',.028,false);
  light(c,south,3.113,1.05,1.389,1.073,3,0,'#597363');
  stack(c,a,7.69,-4.464,4.119,6.13,.103);
  stack(c,a,7.91,-8.182,4.157,5.629,.091);
  sheet(c,frame(f,[.052,.014],[3.736,.014]),1.958,'#356e61',2);
  metrostroevskayaCanopy(c,f);
}

