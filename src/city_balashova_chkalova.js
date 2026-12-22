// Two different street fronts. The views from the middle of the street
// both catch No 14. The older oblique views also show the veranda of No 18.
import { block, plane } from './architecture.js';
import { beam, pipe } from './plant.js';
import { entry, gable, light, paint, tone } from './newtown_forms.js';
import { bay, rectangle, rel } from './fox_base_forms.js';
import { lean } from './old_rail_forms.js';
import { base, charcoal, clapboard, iron, patch, plot, post, scrub, shellWalls, snow, wires, yardFence } from './city_valeria_forms.js';
import { fronton, panel } from './city_balashova_forms.js';

function timber(c,f,box,ornate){
  const wood=ornate?'#665744':'#655042',roof=ornate?'#a73a32':'#96332d';
  const h=ornate?3.79:3.51,rise=ornate?2.89:2.61,width=box[1]-box[0],m=width*.5;
  const [g,,back,side]=shellWalls(c,f,box,h,wood,'plaster',.347,'#716354');
  gable(c,rectangle(f,...box),base(f),h,rise,roof,'#594d40',1,0,.31);
  for(const wall of [g,side,back])clapboard(c,wall,.36,h,wood,.205);
  fronton(c,g,h,rise,'#5c5043');
  const col=ornate?'#71927e':'#725f4c';
  for(const x of [.119,width-.119]){
    block(c.b,g,x-.119,x+.119,.284,h,-.043,.109,paint(col));
    beam(c.b,g.point(x<m?-.32:width+.32,h-.057,.321),g.point(m,h+rise,.321),.172,.185,paint(ornate?'#623c30':roof));
  }
  block(c.b,g,-.061,width+.061,h-.183,h,-.03,.177,paint(col));
  if(ornate){
    light(c,g,m,h+.762,.611,.807,1,2,'#c3c2a4',0,true);
    c.detail(n=>{
      for(let x=.243;x<width-.213;x+=.169){
        block(n,g,x-.024,x+.024,h-.244,h+.076,.182,.239,paint('#98ad93'));
        n.face(g.point(x-.053,h-.26,.217),g.point(x+.056,h-.26,.217),g.point(x,h-.352,.217),paint('#80957c'));
      }
      for(const x of [.118,width-.118])for(let y=.549;y<h-.07;y+=.296){
        const p=(dx,dy)=>g.point(x+dx,y+dy,.133);
        n.quad(p(-.081,0),p(0,.107),p(.081,0),p(0,-.107),paint('#a4b196'));
      }
    });
  }else{
    plane(c.b,g,m-.235,m+.236,h+1.219,h+1.676,.039,paint('#292522'));
  }
  for(const x of [m-(ornate?1.226:1.03),m+(ornate?1.226:1.03)]){
    const y=ornate?1.092:1.156,w=ornate ? .612 : .585;
    light(c,g,x,y,w*2,1.845,1,2,ornate?'#d7d5bf':'#d4d1c7',0,true);
    c.detail(n=>{
      // Two main sashes, three small lights in the transom.
      plane(n,g,x-.032,x+.032,y+.071,y+1.281,.105,snow);
      for(const dx of [-w/3,w/3])plane(n,g,x+dx-.025,x+dx+.025,y+1.27,y+1.775,.11,snow);
      for(const x1 of [x-w-.082,x+w+.027])plane(n,g,x1,x1+.061,y-.059,y+1.91,.046,paint(col));
    });
  }
  for(const x of [1.819,width-1.949])light(c,back,x,1.02,1.141,1.52,2,1,'#cfc5ac',0,true);
  light(c,side,3.113,.97,1.12,1.537,2,3,'#cabb98',0,true);
  return g;
}

function oldBays(c,f){
  // Separate low roofs west of the white garage, between Nos 18 and 20.
  for(let j=0;j<2;j++){
    const l=20.41+j*4.014,q=.196-j*.195,box=[l,l+4.014,-8.778+j*1.916,q];
    const [wall]=shellWalls(c,f,box,2.596-j*.073,'#999283','stone',.138);
    lean(c,rectangle(f,...box),base(f),2.596-j*.073,.231,0,'#645b50','#958778',.077);
    bay(c,wall,2,2.976,2.084,j?'#76513e':'#876354');
    block(c.b,wall,-.043,4.018,2.524-j*.073,2.881-j*.073,-.119,.261,paint('#777064'));
    c.detail(n=>{
      let s=131+j;
      const random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
      for(let i=0;i<123;i++){
        const x=.538+2.762*random(),y=.162+1.791*random();
        plane(n,wall,x,x+.046+.163*random(),y,y+.032+.176*random(),.121+i*.00009,
          tone(j?'#a87553':'#c0ac97',.46+.72*random()));
      }
      for(let x=.096;x<3.971;x+=.293)
        plane(n,wall,x,x+.139,2.659-.071*j,2.817-.071*j,.265,tone('#907c66',.63+.77*random()));
    });
    patch(c,f,[[l+.528,q],[l+3.691,q],[l+4.041,4.065],[l+1.271,4.372]],'#ac9f8c');
  }
}

export function veranda(c,r){
  const f=plot(c,r,1),red='#a03a33';
  const street=timber(c,f,[2.42,9.04,-13.44,-3.21],true);
  const porch=[9.04,11.47,-13.43,-3.198],shed=[11.47,15.96,-14.57,-3.75],garage=[15.96,20.41,-14.42,.022];
  const [glass]=shellWalls(c,f,porch,3.065,'#655446');
  lean(c,rectangle(f,...porch),base(f),3.065,.71,3,red,'#5e5144',.191);
  light(c,glass,1.209,1.072,2.055,1.709,5,3,'#d2d0bf',0,true);
  const [gate]=shellWalls(c,f,shed,2.518,'#6e4935');
  lean(c,rectangle(f,...shed),base(f),2.518,.618,3,red,'#694d39',.167);
  bay(c,gate,2.758,2.971,1.838,'#81462d');
  block(c.b,gate,.118,1.162,.061,2.071,.035,.124,paint('#965b39'));
  for(const u of [.634,2.764])light(c,gate,u,2.179,u<1 ? .954 : 2.894,.252,u<1?2:5,3,'#988263');
  const [door]=shellWalls(c,f,garage,2.502,'#e3e2d5','plaster',.19,'#9e927d');
  lean(c,rectangle(f,...garage),base(f),2.502,.541,3,'#973c37','#d6d2c0');
  bay(c,door,2.193,2.971,2.057,'#23806c');
  oldBays(c,f);
  // Service drop and the narrow white box above the first rusty pair of doors.
  const feed=f.point(22.311,5.148,.194);
  beam(c.b,f.point(22.311,2.733,.194),feed,.059,.059,iron);
  block(c.b,f,22.06,22.525,3.779,4.61,.083,.414,paint('#d5ccb8'));
  block(c.b,f,22.033,22.596,4.61,4.677,.062,.446,paint('#66594e'));
  plane(c.b,f,22.113,22.511,4.04,4.086,.421,charcoal);
  pipe(c.b,[f.point(7.046,5.086,-8.97),f.point(7.046,6.832,-8.97)],.109,iron,8,true);
  pipe(c.b,[f.point(7.046,6.744,-8.97),f.point(7.046,6.837,-8.97)],.179,charcoal,8,true);
  panel(c,f,[-2.77,1.24],[11.529,1.316],1.752,'#205548');
  panel(c,f,[11.529,1.316],[11.442,-3.219],1.747,'#245844');
  yardFence(c,f,[-2.77,1.24],[-2.723,-11.44],1.34,'#725a48',.197);
  const mast=post(c,f,-1.334,2.014);
  wires(c,mast,[street.point(.11,3.59,.248),street.point(.36,3.67,.247)],.533);
  wires(c,[mast[1]],[feed],.617);
  patch(c,f,[[11.64,-3.72],[15.96,-3.72],[15.9,-.037],[20.33,.017],[19.97,3.41],
    [18.626,4.11],[16.118,4.719],[14.212,3.91],[12.932,4.136],[11.794,2.91]],'#988a77');
  for(const u of [16.837,18.727])
    patch(c,f,[[u,3.49],[u+.71,3.568],[u+.118,6.21],[u-1.038,9.12],[u-1.59,9.12],[u-.569,6.38]],'#a69785');
  scrub(c,f,[16.914,17.963,4.61,6.258],.389,19);
  scrub(c,f,[11.486,14.681,4.092,6.143],.499,37);
  for(const u of [16.69,18.398])for(let i=0;i<3;i++){
    const d=.083+i*1.219;
    patch(c,f,[[u,d],[u+1.321,d],[u+1.121,d+1.169],[u-.12,d+1.158]],'#bbb09b',.087);
  }
  scrub(c,f,[.137,10.733,1.61,5.062],.53,118);
  scrub(c,f,[19.836,21.364,1.948,6.824],.885,59);
}

export function izba(c,r){
  const f=plot(c,r,1),red='#a63832';
  const street=timber(c,f,[2.17,8.493,-13.013,-2.443],false);
  const porch=[8.493,11.374,-13.331,-2.87],shed=[11.374,15.27,-13.841,-5.803];
  const [door]=shellWalls(c,f,porch,2.832,'#695647');
  lean(c,rectangle(f,...porch),base(f),2.832,.624,3,red,'#614d3a',.227);
  entry(c,door,.893,.405,1.019,2.051,'#49372b',0,false);
  light(c,door,2.197,1.322,.955,1.38,2,3,'#998b74',0,true);
  for(let x=1.659;x<2.76;x+=.351)plane(c.b,door,x,x+.164,.213,1.269,.03,paint('#92765a'));
  const [store]=shellWalls(c,f,shed,1.967,'#64513e');
  lean(c,rectangle(f,...shed),base(f),1.967,.913,3,red,'#8f322d');
  clapboard(c,store,.216,1.96,'#574533');
  for(const x of [.843,2.835])light(c,store,x,1.438,.49,.286,1,0,'#8d8376');
  block(c.b,street,5.275,5.677,2.626,2.942,.02,.133,paint('#cec7ad'));
  plane(c.b,street,5.407,5.536,2.741,2.86,.148,charcoal);
  panel(c,f,[-2.54,1.875],[9.32,1.704],1.721,'#116453');
  panel(c,f,[9.32,1.704],[10.586,1.689],1.212,'#196251',true);
  panel(c,f,[10.586,1.689],[17.83,1.608],1.698,'#175f51');
  const y=rel(c,f,9,1.817);
  block(c.b,f,8.72,9.061,y+.971,y+1.461,1.697,1.874,paint('#633531'));
  plane(c.b,f,8.739,9.039,y+1.343,y+1.414,1.888,charcoal);
  c.detail(n=>{
    const p=i=>f.point(9.952+.633*Math.cos(i*Math.PI/14),y+1.261+.287*Math.sin(i*Math.PI/14),1.716);
    for(let j=0;j<14;j++)beam(n,p(j),p(j+1),.023,.031,iron);
  });
  patch(c,f,[[8.817,-2.837],[10.17,-2.814],[10.419,2.793],[11.456,5.924],[11.176,8.981],
    [10.097,8.682],[10.246,5.843],[9.368,2.369]],'#ab9b87');
  scrub(c,f,[-2.26,8.752,2.059,6.034],.458,114);
  scrub(c,f,[11.849,17.59,1.908,5.759],.734,102);
  scrub(c,f,[12.089,15.08,-5.479,.741],.903,83);
}

