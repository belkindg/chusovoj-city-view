import { block, plane } from './architecture.js';
import { beam } from './plant.js';
import { surface, gable, entry, shaft, drain, paint, tone, metal, trim, shadow } from './newtown_forms.js';
import { bed, bench, border, context, pane, padShape, wreath } from './skalny_center_finish.js';
import { club, hallDoor } from './skalny_center_plan.js';
import { bicycle, resident } from './peak_life_models.js';
import { badge, box, stop, heading, ivory, oak, iron, red, news, lamppost, flag } from './peak_center_detail.js';
import { auditorium } from './peak_center_hall.js';

const buff=paint('#e6d5b8'),terra=paint('#a55437'),clay=paint('#913f34'),cream=paint('#f4ebd4');
function facade(c,f,h,low=-.69) {
  const w=f.length;
  block(c.b,f,0,w,low,h,-.196,0,paint('#ead8b2'));
  surface(c.brick,f,0,w,Math.max(.477,low),h,.016,buff);
  if(low<.477)surface(c.stone,f,0,w,low,.477,.024,cream);
  const bands=[[.487,.589],[h-.448,h-.354],[h-.205,h-.121]];
  for(const [y,a] of bands)if(y>low)plane(c.b,f,0,w,y,a,.051,terra);
  c.detail(b=>{
    for(let u=.086;u<w-.126;u+=.323){
      plane(b,f,u,u+.114,h-.355,h-.205,.057,clay);
      if(low<.483&&u<w-.28)plane(b,f,u+.152,u+.254,.48,.591,.061,cream);
    }
    block(b,f,-.034,w+.034,h-.109,h-.021,-.01,.156,tone(buff,.853));
  });
}
function raisedLetters(c) {
  // Буквы на кронштейнах. Кирпич остаётся виден в просветах.
  const glyphs=[
    [[0,0,0,1],[0,.412,.705,1],[.197,.575,.73,0]],
    [[0,0,.235,1],[.204,1,.69,1],[.69,1,.69,0]],
    [[0,1,.382,.363],[.716,1,.23,.034],[.23,.034,.073,.034]],
    [[0,0,0,1],[0,1,.64,1],[0,.55,.533,.55],[.533,.55,.695,.42],[.695,.42,.695,.13],[.695,.13,.527,0],[.527,0,0,0]]
  ];
  for(const h of [4.25,4.99])box(c,29.89,35.16,24.623,24.758,h,h+.037,'#76665c');
  for(let j=0;j<glyphs.length;j++){
    const p=(x,y)=>c.xyz(30.092+j*1.308+1.178*x,24.832,4.041+1.215*y);
    for(const [x,y,u,v]of glyphs[j])beam(c.b,p(x,y),p(u,v),.171,.176,red);
  }
}
function foyer(c) {
  const p=c.xyz,b=c.b;
  const f=c.frame(28.85,26.65,22.69,26.65);
  const x=hallDoor,a=x-1.135,r=x+1.135;
  for(const [l,u]of [[22.69,a],[r,28.85]]){
    facade(c,c.frame(u,26.65,l,26.65),2.903);
    stop(c,l,u,26.44,26.65);
  }
  for(const [u,v,z]of [[28.85,24.6,26.65],[22.69,26.65,24.76]]){
    facade(c,c.frame(u,v,u,z),2.903);
    stop(c,u-.105,u+.105,Math.min(v,z),Math.max(v,z));
  }
  box(c,a,r,26.441,26.651,2.512,2.912,cream);
  box(c,22.39,29.15,24.21,27.25,2.898,3.031,oak);
  box(c,22.36,29.19,24.187,27.291,3.019,3.115,clay);
  box(c,22.39,29.157,27.222,27.282,2.89,2.962,cream);
  for(const k of [-1,1]){
    const u=x+k*1.124;
    box(c,u-.058,u+.058,26.486,26.773,.048,2.57,oak);
    const leaf=c.frame(u,26.687,u+.296*k,27.724);
    block(b,leaf,0,leaf.length,.128,2.546,-.037,.038,clay);
    for(const sign of [-1,1]){
      plane(b,leaf,.118,.954,.971,2.346,.055*sign,paint('#455b5b'));
      plane(b,leaf,.147,.932,.276,.792,.058*sign,tone(clay,.747));
      for(const h of [1.714,2.296])plane(b,leaf,.095,.981,h,h+.048,.079*sign,terra);
      block(b,leaf,.882,.918,.969,1.28,.063*sign,.118*sign,ivory);
    }
    beam(b,p(u,26.766,2.454),p(u,27.185,2.878),.055,.057,oak);
  }
  box(c,a-.076,r+.076,26.451,26.767,2.449,2.574,oak);
  box(c,a,r,26.435,27.169,-.12,.115,'#ada591');
  news(c,f,1.72,.946,.128,2.436,1.428,'АФИША');
  badge(c,f,4.578,2.703,.154,'ДОМ КУЛЬТУРЫ',1.974,.242,'#913a31','#fff2cf','Georgia');
  const g=c.frame(22.69,24.76,17.26,24.76);
  for(let i=0;i<3;i++)plane(b,g,.35+i*1.438,.69+i*1.438,1.02,2.722,-.244,paint('#6d827b'));
}
function house(c) {
  // Современный контур из двух крыльев и тамбура остаётся тем же.
  // Зрительный зал, фойе и вход имеют свои проходимые контуры.
  stop(c,.4,17.22,4.61,24.75);
  stop(c,17.2,23.962,4.61,20.496);
  stop(c,17.192,22.784,24.542,24.764);
  stop(c,23.863,36.3,4.105,4.387);
  stop(c,36.061,36.301,4.107,24.616);
  stop(c,28.77,36.289,24.389,24.61);
  const front=c.frame(22.69,24.76,.4,24.76),back=c.frame(.4,4.6,23.9,4.6),
    left=c.frame(.4,24.76,.4,4.6),right=c.frame(36.3,4.1,36.3,24.6),
    tall=c.frame(36.3,24.6,28.85,24.6),rear=c.frame(23.9,4.1,36.3,4.1);
  for(const f of [front,back,left])facade(c,f,3.84);
  for(const f of [tall,rear,right])facade(c,f,6.08);
  facade(c,c.frame(28.85,24.6,23.9,24.6),6.08,2.89);
  facade(c,c.frame(23.9,24.6,23.9,4.1),6.08,3.589);
  box(c,23.771,24.114,4.1,20.46,-.44,3.64,'#e6d5ae');
  box(c,17.129,17.258,20.393,24.681,.058,3.659,'#e3cfaa');
  box(c,22.57,23.91,24.48,24.76,2.91,3.841,buff);
  for(const [j,u] of [3.37,8.715,14.208,19.468].entries()){
    const x=22.69-u;
    pane(c,front,x,.978,2.254,1.892,3,90+j,'hall',cream,.044,.712);
    block(c.b,front,x-1.27,x+1.27,2.958,3.092,.045,.21,cream);
    for(const k of [-1,1])
      block(c.b,front,x+k*1.141-.056,x+k*1.141+.056,.895,2.986,.066,.182,cream);
  }
  for(let i=0;i<5;i++){
    pane(c,back,2.38+i*4.498,1.092,1.807,1.827,3,i+30,'hall',cream,.04,.695);
    if(i!==2)pane(c,left,2.012+i*4.018,1.019,1.773,1.835,2,i+18,'room',cream,.04,.692);
  }
  entry(c,left,10.133,.258,1.58,2.136,'#88513f');
  entry(c,rear,6.2,.346,2.196,2.477,'#6c4739');
  for(const x of [1.767,10.637])pane(c,rear,x,2.935,1.524,1.977,3,64,'hall',cream,.04);
  for(const x of [2.157,6.225,10.21,14.283,18.291]) {
    pane(c,right,x,3.216,1.708,1.811,3,Math.floor(7*x),'hall',cream,.04);
    block(c.b,right,x-1.064,x+1.064,5.146,5.263,.045,.178,cream);
  }
  for(const [f,h]of [[front,3.84],[back,3.84],[right,6.08],[tall,6.08],[rear,6.08]])
    for(const x of [.286,f.length-.284])drain(c,f,x,.17,h,paint('#787577'),.215);
  gable(c,c.rect(.4,23.9,4.6,24.76),c.Y,3.84,3.77,'#965344',buff,0,0,.278);
  gable(c,c.rect(23.9,36.3,4.1,24.6),c.Y,6.08,4.16,'#9b5342',buff,0,0,.291);
  shaft(c,front,4.12,6.616,.772,1.819,-9.584,'#ae5e47');
  raisedLetters(c);
  foyer(c);
}

function cinema(c) {
  const f=c.frame(35.11,25.748,31.27,25.748),p=f.point,b=c.b;
  for(const u of [.252,3.589]){
    block(b,f,u-.086,u+.086,-.452,2.99,-.11,.107,iron);
    block(b,f,u-.208,u+.208,-.39,.285,-.196,.205,paint('#a5977d'));
  }
  block(b,f,0,3.84,.523,3.164,-.073,.148,iron);
  block(b,f,-.119,3.949,3.159,3.239,-.189,.277,ivory);
  c.letter(f,1.92,2.908,.17,'СЕГОДНЯ В КИНО',3.51,.395,'#374d57');
  for(let i=0;i<2;i++){
    const a=.116+1.81*i;
    plane(b,f,a,a+1.732,.632,2.621,.171,i?paint('#dec076'):paint('#e8d8b3'));
    const col=i?red:paint('#244859');
    b.face(p(a+.045,1.232,.194),p(a+1.687,2.55,.194),p(a+.045,2.55,.194),col);
    if(i){
      wreath(c,f,a+.842,1.952,.205,.492,26,ivory);
      for(let j=0;j<5;j++)
        wreath(c,f,a+.842+Math.cos(j*1.257)*.318,1.952+Math.sin(j*1.257)*.318,.22,.123,10,col);
      c.letter(f,a+.866,1.394,.236,'КИНОЖУРНАЛ',1.596,.22,'#8f3429');
    } else {
      wreath(c,f,a+.774,2.049,.204,.368,24,paint('#f3bb4c'));
      for(let j=0;j<3;j++) {
        const u=a+.412+.388*j;
        b.face(p(u-.392,1.579,.224),p(u+.451,1.579,.224),p(u+.072,2.139-.129*j,.224),j===1?ivory:terra);
      }
      c.letter(f,a+.866,1.394,.236,'КИНО ДЛЯ ДЕТЕЙ',1.604,.22,'#284955');
    }
    c.letter(f,a+.866,.937,.205,i?'19.00':'15.00',1.249,.4,'#f9e6bc','#893427','Georgia');
  }
  stop(c,31.186,35.27,25.58,26.045);
}
export function culturalCenter(ctx) {
  const c=context(ctx,club,ctx.at(...club.p(26,12)));
  house(c);
  auditorium(c);
  c.pad(-.23,36.97,3.69,27.757,'#afa18c',.039,2.14);
  c.pad(1.468,37.262,25.117,41.181,'#c4b291',.065,1.35);
  padShape(c,[[19.654,40.94],[29.073,40.94],[30.76,50.367],[24.488,50.496]],'#b6a58c',.083,1.095);
  padShape(c,[[1.679,34.97],[1.683,39.206],[-11.273,37.89],[-11.187,35.08]],'#b8a587',.082,1.099);
  cinema(c);
  const blooms=['#e29130','#eb5343','#ead458','#f2ece0'];
  for(const u of [5.319,14.867,32.62]){
    bed(c,u,39.826,4.38,1.347,'#ded6bc',blooms);
    bench(c,u,38.426,2.736,true);
    stop(c,u-2.231,u+2.231,38.125,40.547);
  }
  for(const [u,v]of [[3.075,26.917],[10.856,26.926],[18.98,26.931],[29.573,27.016]]) {
    bed(c,u,v,2.787,.888,'#ded1ba',blooms);
    stop(c,u-1.393,u+1.393,v-.446,v+.446);
  }
  for(const u of [2.295,17.428,30.114,36.697])lamppost(c,u,40.096);
  for(const u of [21.12,27.262])flag(c,u,29.966,6.117,u<24?-1:1);
  for(const [u,x]of [[1.47,19.701],[29.147,37.266]])border(c,[[u,41.194],[x,41.194]],.152,.147,'#d4c7ab',.108);
  const f=c.frame(13.69,28.606,10.26,28.606);
  for(const x of [.13,3.292])block(c.b,f,x-.041,x+.041,-.302,.963,-.073,.049,iron);
  for(let j=0;j<4;j++)block(c.b,f,.091,3.314,.093+.252*j,.128+.252*j,-.041,.064,iron);
  for(const [u,id]of [[10.87,4],[12.93,11]])bicycle(c.b,c.g(u,29.393,.069),heading(c,6),id);
  stop(c,10.268,13.653,28.377,30.236);
  resident(c.b,c.g(5.292,38.411,.049),heading(c,180),'read',8);
  resident(c.b,c.g(32.845,27.515,.069),heading(c,187),'schoolboy',7);
}
