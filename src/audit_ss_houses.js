// South of the tracks in Shibanovo. Keep the gate, driver approach and
// numbered house on the same side of each plot as on the street views.
import {block, plane} from './architecture.js';
import {beam} from './plant.js';
import {entry, levels, light, paint, solid, tone} from './newtown_forms.js';
import {lettering} from './old_materials.js';
import {roof as districtRoof} from './old_roofs.js';
import {boards, chimney, endBoards, ground, logEnds, plot, roof, topTrim} from './city_oaks_parts.js';

function plaque(c, f, x, y, text, pale=false) {
  const w=text.length>1?.36:.26;
  block(c.b,f,x-w/2,x+w/2,y-.14,y+.14,.054,.107,paint(pale?'#e5e3d6':'#406785'));
  c.detail((_,letters)=>lettering(letters,f,text,x,y,.115,.6*w,.19,pale?'#393933':'#fbf9ec'));
}

function gable(c, sides, eave, rise, fill, end, trim, style='vertical') {
  const [f,,g]=sides;
  for(const face of [f,g])endBoards(c,face,eave,rise,end,style);
  roof(c,f,g,eave,[[0,0],[.5,rise],[1,0]],fill,trim,.305,.392,.29,.32);
}

// A broken roof has two different slopes per side. Stop the cladding at
// the bend and leave the central opening wide enough for three casements.
function mansard(c, sides, eave, bend, rise, fraction, cover, timber, glazed=true) {
  const [f,,g]=sides;
  const profile=[[0,0],[fraction,bend],[.5,rise],[1-fraction,bend],[1,0]];
  for(const face of [f,g]){
    const p=(t,h)=>face.point(t*face.length,eave+h);
    c.b.quad(p(0,0),p(1,0),p(1-fraction,bend),p(fraction,bend),paint(timber));
    c.b.face(p(fraction,bend),p(1-fraction,bend),p(.5,rise),paint(timber));
    c.detail(batch=>{
      for(let u=.136;u<face.length;u+=.144){
        const t=Math.min(u/face.length,1-u/face.length);
        const h=t<fraction?bend*t/fraction:bend+(rise-bend)*(t-fraction)/(.5-fraction);
        plane(batch,face,u-.018,u,eave,eave+h,.015,tone(timber,.63));
      }
    });
  }
  roof(c,f,g,eave,profile,cover,tone(cover,.79),.237,.297,.243,.32);
  if(glazed)light(c,f,f.length*.5,eave+.91,1.82,1.15,3,4,'#e3e0d5');
}

function logs(c, sides, eave, stain, ends){
  for(const face of sides){
    boards(c,face,0,face.length,.31,eave,stain,'logs',.226);
    for(const x of [.105,face.length-.105])logEnds(c,face,x,.31,eave,.026,.226,ends,.101);
  }
}

// On No. 3 the bare timber in the foreground was a temporary stack.
// Its yellow numbered house and the adjacent mansard are separate.
function sosnovaya3(c,s){
  const f=s.frames[3],h=3.31;
  const home=solid(c,plot(f,0,f.length,0,-13.36),s.y,h,s.house,'boards',.32);
  const [face,side,,rearSide]=home;
  gable(c,home,h,2.51,s.roof,s.house,'#445139','horizontal');
  boards(c,face,0,f.length,.32,h,s.house,'vertical',.148);
  topTrim(c,face,h+.31,.257,.457,'#465845');
  const mid=f.length/2;
  block(c.b,face,mid-.253,mid+.253,h+1.022,h+1.489,.024,.11,paint('#9e7743'));
  plane(c.b,face,mid-.193,mid+.193,h+1.083,h+1.431,.117,paint('#444744'));
  for(const x of [mid-.993,mid+.993])light(c,face,x,1.081,.961,1.425,2,2,s.trim,.027,true);
  for(const x of [5.67,10.25])light(c,rearSide,x,.94,1.044,1.322,2,1,s.trim,.02,true);
  for(const x of [6.65,9.86])light(c,side,x,.97,1.05,1.334,2,2,s.trim,.02,true);
  entry(c,side,s.doorU,.252,.961,2.028,'#885532',0,false);
  chimney(c,face,mid+.79,-8.026,h+1.16,h+2.99,.29,'#675146');
  plaque(c,face,.43,2.69,'3',true);
  const ring=plot(f,-6.74,-1.47,-5.43,-12.37);
  const second=solid(c,ring,levels(c.at,ring).base,2.89,'#835b42','log',.31);
  c.collision.insert([ring]);
  mansard(c,second,2.89,2.102,3.071,.139,'#636b43','#925d42');
  boards(c,second[0],0,5.27,.31,2.89,'#835b42','logs',.203);
  topTrim(c,second[0],3.05,.165,.34,'#565c39');
  light(c,second[0],1.856,1.058,1.405,1.19,2,3,'#94694b',.065);
  entry(c,second[0],4.318,.205,.918,2.088,'#91624a',0,false);
  light(c,second[1],3.561,.946,1.268,1.196,2,1,'#9d704c');
}

// The garage projects into the yard and sits in front of the white
// wall. The two gables and door are all seen from Sosnovaya itself.
function sosnovaya8(c,s){
  const f=s.frames[3],h=3.137;
  const house=solid(c,plot(f,-5.66,.005,-2.24,-11.4),s.y,h,s.house,'plaster',.293,'#985d47');
  const [face,,back,side]=house;
  mansard(c,house,h,2.011,3.191,.187,s.roof,'#b4977e');
  for(const x of [1.52,4.023])light(c,face,x,.874,1.286,1.421,2,2,s.trim);
  for(const x of [2.424,6.661])light(c,side,x,1.024,1.081,1.365,2,3,s.trim);
  light(c,back,2.39,1.011,1.269,1.264,2,1,s.trim);
  entry(c,side,4.674,.225,1.012,2.058,'#855e48',0,false);
  const shed=solid(c,plot(f,.019,f.length,0,-11.39),s.y,2.959,'#d8bb91','brick',.239);
  const a=shed[0],u=3.17;
  gable(c,shed,2.959,1.747,s.roof,'#bf9069','#2c956a');
  const base=Math.max(...[u-2.17,u,u+2.17].map(x=>ground(c,a,x,.1)))+.029;
  block(c.b,a,u-2.266,u+2.266,base,2.919,.001,.069,paint('#714336'));
  for(const sign of [-1,1]){
    const x=u+sign*1.095;
    block(c.b,a,x-1.085,x+1.085,base+.035,2.879,.064,.098,paint(sign>0?'#ac6256':'#b3685c'));
    for(const y of [.51,2.22])block(c.b,a,x+sign*1.042-.037,x+sign*1.042+.037,y,y+.203,.085,.143,paint('#76463b'));
  }
  const mast=a.point(u,4.603,.257),tip=a.point(u,6.159,.257);
  beam(c.b,mast,tip,.046,.046,paint('#66695a'));
  beam(c.b,a.point(u-.315,6.111,.257),a.point(u+.315,6.111,.257),.041,.043,paint('#63695f'));
}

// A detached boxcar at the right boundary, seen end-on from the road.
// The steel body has a shallow barrel roof and ribbed sides.
function boxcar(c,f,garage=false){
  const ring=garage?plot(f,.94,3.94,-.035,-8.383):plot(f,-6.8,-3.8,1,-8);
  const length=garage?8.348:9,hood=garage?.76:.156;
  const [front,side,back,outer]=solid(c,ring,levels(c.at,ring).base,2.794,'#8a493d','metal',.174,'#573d30');
  c.collision.insert([ring]);
  const dark=paint('#59362c'),edge=paint('#744335');
  for(const end of [front,back]){
    plane(c.b,end,.132,2.868,.181,2.627,.035,paint(garage?'#b3544e':'#955043'));
    block(c.b,end,1.48,1.523,.174,2.53,.039,.131,dark);
    block(c.b,end,.021,2.981,2.558,2.787,.013,.144,edge);
    for(let i=0;i<12;i++){
      const arc=t=>end.point(1.5+1.5*Math.cos(t*Math.PI/12),2.791+.727*Math.sin(t*Math.PI/12));
      c.b.face(end.point(1.5,2.791),arc(i),arc(i+1),dark);
    }
  }
  const joint=i=>[1.5+1.538*Math.cos(i*Math.PI/12),2.787+.772*Math.sin(i*Math.PI/12)];
  for(let i=0;i<12;i++){
    const a=joint(i),b=joint(i+1);
    c.b.quad(front.point(...a,hood),front.point(...a,-length-.156),front.point(...b,-length-.156),front.point(...b,hood),paint(garage?'#694e47':'#894b3b'));
  }
  for(const sidewall of [side,outer]){
    block(c.b,sidewall,0,length,2.594,2.826,.02,.144,edge);
    if(garage){
      for(let i=0;i<4;i++){
        const x=.083+i*(length-.166)/3;
        block(c.b,sidewall,x-.073,x+.073,.144,2.671,.019,.145,edge);
        if(i<3)beam(c.b,sidewall.point(x,.276,.134),sidewall.point(x+(length-.166)/3,2.526,.134),.12,.112,edge);
      }
      continue;
    }
    for(let j=0;j<=7;j++){
      const x=.075+1.265*j;
      block(c.b,sidewall,x-.069,x+.069,.155,2.704,.002,.136,edge);
    }
    c.detail(b=>{
      for(let j=0;j<7;j++){
        const x=.075+1.265*j;
        for(let y=.389;y<2.512;y+=.387)block(b,sidewall,x+.067,x+1.198,y,y+.045,.01,.086,edge);
      }
      block(b,sidewall,3.525,5.493,.166,2.652,.115,.152,paint('#804136'));
      for(let y=.43;y<2.459;y+=.583)block(b,sidewall,3.59,5.43,y,y+.084,.131,.182,edge);
      for(const x of [3.549,5.437])block(b,sidewall,x-.052,x+.052,.172,2.692,.102,.192,dark);
    });
  }
}

// Both windows and the chimney of the low log home on No. 18 can be
// seen over the fence. The barrel roof belongs to a different structure.
function sosnovaya18(c,s){
  const h=2.933;
  const [a,f,b,g]=solid(c,s.ring,s.y,h,s.house,'log',.31);
  logs(c,[a,f,b,g],h,s.house,'#bba991');
  gable(c,[f,b,g,a],h,1.885,s.roof,'#865539','#573e32');
  topTrim(c,f,h+.402,.382,.659,'#a94e3e');
  for(const x of [2.07,4.121])light(c,f,x,1.035,.98,1.179,2,1,s.trim,.067,true);
  for(const x of [2.331,5.644])light(c,b,x,.984,.925,1.239,2,2,s.trim,.067,true);
  light(c,a,3.969,.971,.972,1.2,2,1,s.trim,.068,true);
  entry(c,a,s.doorU,.245,.956,1.995,'#7d5c48',.026,false);
  chimney(c,f,2.457,-5.285,h+.746,h+2.236,.396,'#937256');
  block(c.b,f,2.865,3.319,h+.674,h+1.021,.03,.079,paint('#40352d'));
  boxcar(c,f);
}

// A long outline at the corner includes a narrow return, four windows
// across the two log sections and a lower board-clad store by the wicket.
function laneCorner(c,s){
  const f=s.frames[1],h=3.402;
  const home=solid(c,plot(f,10.47,f.length,0,-10.817),s.y,h,s.house,'log',.31);
  const [face,left,back]=home;
  logs(c,home,h,s.house,'#e1ddd3');
  gable(c,home,h,2.96,s.roof,'#685345','#544437','diagonal');
  topTrim(c,face,h+.25,.227,.511,'#79604d');
  const mid=face.length*.5;
  plane(c.b,face,mid-.279,mid+.279,h+1.083,h+1.753,.057,paint('#4b4033'));
  plane(c.b,face,mid-.208,mid+.208,h+1.159,h+1.697,.088,paint('#3c4040'));
  const cornerLight=(face,x)=>{
    block(c.b,face,x-.605,x+.605,1.026,2.689,.059,.135,s.trim);
    light(c,face,x,1.137,.976,1.438,2,2,'#f5efe3',.127,true);
  };
  for(const x of [1.452,3.416,5.338])cornerLight(face,x);
  for(const x of [2.698,8.408])cornerLight(left,x);
  for(const x of [2.113,4.93])cornerLight(back,x);
  const wing=solid(c,plot(f,7.823,10.458,-.035,-10.79),s.y,2.783,s.house,'log',.31);
  logs(c,wing,2.783,s.house,'#ddd6c5');
  cornerLight(wing[0],1.304);
  const shed=solid(c,plot(f,.064,7.811,-.124,-10.78),s.y,2.251,'#975642','boards',.167);
  entry(c,shed[0],s.doorU-.064,.205,.952,1.923,'#754637',0,false);
  boards(c,shed[0],0,shed[0].length,.19,2.25,'#98513e','vertical',.198);
  for(const [sides,high,col] of [[wing,3.303,'#735846'],[shed,2.802,'#935d49']]){
    const [front,,rear]=sides;
    const y=sides===wing?2.783:2.251;
    for(const end of [front,rear]){
      const x=end===front?end.length:0;
      c.b.face(end.point(0,y),end.point(end.length,y),end.point(x,high),tone(col,.91));
    }
    roof(c,front,rear,y,[[0,0],[1,high-y]],col,'#5f4838',.092,.382,.242,.493);
  }
}

// No. 16. The dwelling is set back from the corrugated wall of the yard.
// The blue roof stops at that junction, and a pale roof continues west.
function sosnovaya16(c,s){
  const f=s.frames[1],h=3.319;
  const [wall,left,rear,right]=solid(c,plot(f,.017,8.231,0,-14.655),s.y,h,'#978473','boards',.172);
  const lower=solid(c,plot(f,8.249,17.337,-4.777,-14.647),s.y,h,s.house,'boards',.369);
  gable(c,[right,wall,left,rear],h,2.672,s.roof,'#998c7e','#594637');
  gable(c,[lower[1],lower[2],lower[3],lower[0]],h,2.639,'#bdbdb9','#afa296','#574638');
  const zinc=paint('#b4b5b2');
  plane(c.b,wall,0,wall.length,.07,h,.043,zinc);
  boards(c,wall,0,wall.length,.07,h,zinc,'vertical',.127,.047);
  block(c.b,wall,-.036,wall.length+.036,h-.199,h-.07,.038,.174,paint('#676961'));
  block(c.b,wall,.717,5.3,.067,2.568,.063,.096,paint('#a4a7a4'));
  boards(c,wall,.717,5.3,.067,2.568,zinc,'vertical',.129,.103);
  plane(c.b,wall,2.98,3.01,.067,2.57,.132,paint('#63605c'));
  entry(c,wall,s.doorU-.017,.197,1.235,2.051,'#995944',.047,false);
  light(c,wall,s.doorU-.017,2.457,1.257,.465,4,2,s.trim,.05);
  for(const x of [1.845,4.364,6.92])light(c,lower[0],x,1.032,1.137,1.326,2,3,s.trim,.01,true);
  for(const x of [2.6,6.75])light(c,lower[1],x,1.023,1.149,1.336,2,2,s.trim,.02,true);
  boards(c,right,0,right.length,.187,h,'#948776','vertical',.209);
  plane(c.b,right,7.096,7.69,h+.308,h+1.341,.04,paint('#3b3d3b'));
  chimney(c,lower[1],5.21,-7.26,h+1.279,h+3.339,.417,'#9d704e');
}

function lowWing(c,ring,y,h,delta,clad,tin,mat='boards'){
  const faces=solid(c,ring,y,h,clad,mat,.222);
  const [f,,g]=faces;
  for(const end of [f,g]){
    const u=end===f?end.length:0;
    c.b.face(end.point(0,h),end.point(end.length,h),end.point(u,h+delta),tone(clad,.95));
  }
  roof(c,f,g,h,[[0,0],[1,delta]],tin,tone(tin,.69),.187,.272,.19,.459);
  return faces;
}

function bolotnayaGarage(c,s){
  const f=s.frames[1],u=f.length*.5;
  const ring=plot(f,u-1.985,u+1.985,-.024,-8.95);
  c.collision.insert([ring]);
  const [wall]=lowWing(c,ring,s.y,2.681,.088,s.house,s.roof,'metal');
  block(c.b,wall,.024,3.943,.07,2.597,.021,.086,s.trim);
  for(const x of [1.693,2.999])plane(c.b,wall,x,x+.029,.07,2.59,.092,paint('#6a7774'));
  for(const x of [.094,2.917])for(const y of [.522,2.173])block(c.b,wall,x-.047,x+.054,y,y+.193,.087,.128,paint('#727f7b'));
  block(c.b,wall,-.097,4.113,2.543,2.721,-.036,.237,paint('#41828a'));
  block(c.b,wall,3.736,3.819,1.106,1.284,.112,.188,paint('#4d5a56'));
}

// Side views past a tree show blue casings and a yellow, steep gable.
function bolotnaya11(c,s){
  const f=s.frames[7],h=3.12;
  const home=solid(c,plot(f,2.144,f.length,-.018,-14.427),s.y,h,s.house,'boards',.283);
  const [face,side]=home;
  gable(c,home,h,3.086,s.roof,'#d29b47','#254773');
  boards(c,face,0,face.length,.282,h,s.house,'diagonal',.161);
  for(const x of [1.652,4.05]){
    block(c.b,face,x-.671,x+.671,.87,2.605,.033,.105,s.trim);
    light(c,face,x,1.001,.983,1.46,2,1,'#e8e3cd',.103,true);
  }
  light(c,face,face.length*.5,3.913,1.134,1.141,2,1,s.trim);
  entry(c,side,s.doorU-.018,.206,.972,2.101,'#357689',0,false);
  light(c,side,6.562,.986,1.039,1.394,2,1,s.trim);
  chimney(c,face,3.932,-7.191,h+1.16,h+3.177,.251,'#584238');
  const [wing]=lowWing(c,plot(f,0,2.127,-.03,-12.551),s.y,2.449,.496,'#7e593c','#625448');
  light(c,wing,1.582,1.044,.739,.912,2,1,s.trim);
  plane(c.b,wing,.119,1.043,.196,2.181,.073,s.trim);
  lowWing(c,plot(f,-3.009,2.125,-12.577,-17.521),s.y,2.246,.364,'#7f674d','#776f64');
}

// The red roof on No. 4 faces the road along its eaves. A single window
// projects through the lower slope directly below the white chimney.
function sosnovaya4(c,s){
  const [a,f,b,g]=solid(c,s.ring,s.y,3.065,s.house,'boards',.336);
  mansard(c,[a,f,b,g],3.065,2.216,3.091,.166,s.roof,'#7c533d',false);
  entry(c,b,s.doorU,.229,1.032,2.117,'#7c4b39',0,false);
  for(const x of [1.98,5.749])light(c,f,x,1.015,1.144,1.291,2,1,s.trim);
  for(const side of [a,g])light(c,side,3.172,1.074,1.251,1.341,2,3,s.trim);
  block(c.b,f,3.67,4.689,3.863,5.055,-1.452,-.448,paint('#a28669'));
  plane(c.b,f,3.777,4.562,3.951,4.983,-.438,paint('#3e3831'));
  block(c.b,f,3.661,4.721,5.054,5.147,-1.523,-.328,tone(s.roof,.79));
  chimney(c,f,4.934,-4.383,5.478,6.993,.429,'#e5ded1');
}

function kutuzova22(c,s){
  const f=s.frames[0],h=3.211;
  const home=solid(c,plot(f,2.561,9.109,-.017,-6.443),s.y,h,s.house,'plaster',.313);
  const [face,side]=home;
  gable(c,home,h,4.294,s.roof,'#c6aa89','#335b4c','horizontal');
  topTrim(c,face,h+.198,.213,.503,'#b9b7aa');
  light(c,face,3.235,h+1.063,2.071,1.476,3,0,s.trim);
  for(const u of [1.803,3.34,4.913])light(c,face,u,.846,.967,1.529,2,2,s.trim);
  light(c,side,3.798,1.036,1.228,1.486,2,1,s.trim);
  const [, , ,door]=lowWing(c,plot(f,.055,2.535,-.129,-6.399),s.y,2.543,.609,s.house,'#834d3e','plaster');
  entry(c,door,s.doorU-.08,.193,.955,2.034,'#825b45',0,false);
  lowWing(c,plot(f,10.544,9.129,-6.407,-.063),s.y,2.421,.469,s.house,'#735845');
  lowWing(c,plot(f,2.668,7.157,-6.467,-9.879),s.y,2.484,.326,'#c9b49c','#786252');
  c.detail(batch=>{
    const pos=face.point(1.321,4.358,.241),p=i=>face.point(1.321+.253*Math.cos(i*Math.PI/6),4.358+.343*Math.sin(i*Math.PI/6),.312-.099*Math.sin(i*Math.PI/6));
    beam(batch,face.point(1.321,4.24),pos,.036,.031,paint('#756359'));
    for(let i=0;i<12;i++)batch.face(pos,p(i),p(i+1),paint('#9b9e9d'));
    beam(batch,p(9),face.point(1.321,4.332,.592),.027,.026,paint('#5b6466'));
  });
}

// At Bolotnaya 2 and 12 the blue and cream trim is a broad wooden
// surround, with white sashes inside it. No. 9 on Sosnovaya has a
// triangular green lintel over each of the same three openings.
function threeWindows(c,s){
  const [side,back,other,front]=solid(c,s.ring,s.y,s.top,s.house,s.material,.308);
  const green=s.id===6265,blue=s.id===6182;
  if(blue||green){
    boards(c,front,0,front.length,.31,s.top,s.house,'logs',.231);
    for(const u of [.157,front.length-.157])
      logEnds(c,front,u,.31,s.top,.026,.231,green?'#e3e0d6':'#71594c',.108);
  }else boards(c,front,0,front.length,.31,s.top,s.house,'vertical',.157);
  for(const u of [.217,.499,.781].map(t=>front.length*t)){
    const frame=blue||green?s.trim:paint('#d4c2a3');
    block(c.b,front,u-.693,u+.693,.947,2.784,.056,.159,frame);
    light(c,front,u,1.084,1.044,1.556,2,4,'#efede5',.146,true);
    block(c.b,front,u-.749,u+.749,2.739,2.869,.064,.186,s.trim);
    if(green)c.b.face(front.point(u-.726,2.86,.156),front.point(u+.726,2.86,.156),
      front.point(u,3.039,.156),s.trim);
  }
  light(c,other,other.length*.69,1.081,.991,1.408,2,3,s.trim,.013,true);
  light(c,side,side.length*.61,.958,1.081,1.396,2,3,s.trim,.013,true);
  for(const t of [.337,.674])light(c,back,t*back.length,1.073,.987,1.333,2,3,s.trim,.016,true);
  entry(c,side,s.doorU,.246,.938,2.035,'#80543e',0,false);
  plaque(c,side,1.001,2.558,blue?'2':green?'9':'12');
  if(green){
    gable(c,[front,side,back,other],s.top,2.984,s.roof,'#714833','#483528','diagonal');
    topTrim(c,front,s.top+.38,.317,.493,'#393834');
    chimney(c,front,3.662,-8.335,s.top+1.83,s.top+3.547,.33);
    plane(c.b,front,3.563,4.097,s.top+1.146,s.top+1.591,.045,paint('#573c30'));
    const centre=front.point(.38,2.724,.348);
    const rim=i=>front.point(.38+.367*Math.cos(i*Math.PI/7),2.724+.395*Math.sin(i*Math.PI/7),.446);
    beam(c.b,front.point(.38,2.642),centre,.055,.05,paint('#655450'));
    for(let i=0;i<14;i++)c.b.face(centre,rim(i),rim(i+1),paint('#dddcd3'));
  }else districtRoof(c,s);
}

const buildings={
  6142: laneCorner,
  6169: bolotnayaGarage,
  6172: (c,s)=>boxcar(c,s.frames[1],true),
  6173: threeWindows,
  6174: bolotnaya11,
  6182: threeWindows,
  6254: sosnovaya18,
  6256: sosnovaya16,
  6265: threeWindows,
  6266: sosnovaya8,
  6273: sosnovaya4,
  6274: sosnovaya3,
  6337: kutuzova22,
};

export function southShibaHouse(c,s){
  const draw=buildings[s.id];
  if(!draw)return false;
  // The old district uses its plaster batch for the stone plinths.
  draw({...c,stone:c.plaster},s);
  return true;
}
