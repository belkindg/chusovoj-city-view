import { block, plane } from './architecture.js';
import { beam, shell } from './plant.js';
import { solid, gable, flat, drain, shaft, entry, metal, paint, shadow, tone, trim } from './newtown_forms.js';
import { context, pane, bed, bench, padShape, border } from './skalny_center_finish.js';
import { bush, tree } from './city_roza_site.js';
import { club } from './skalny_center_plan.js';
import { dispensary, library, rescue } from './peak_center_plan.js';
import { resident } from './peak_life_models.js';
import { building, garageDoors, badge, box, stop, iron, ivory, oak, red, cornice, news, heading, picket, lamppost } from './peak_center_detail.js';

function infirmary(ctx) {
  const c=building(ctx,dispensary),{w,d,ring}=dispensary;
  const [back,right,front,left]=solid(c,ring,c.Y,7.81,'#e7c39a','stone',.595,'#826e60');
  for(const f of [back,right,front,left]){
    const main=f===front;
    const n=f.length<15?4:10,s=f.length/n;
    cornice(c,f,7.816);
    block(c.b,f,0,f.length,3.937,4.076,-.03,.111,ivory);
    for(const u of [.193,f.length-.193]){
      block(c.b,f,u-.172,u+.172,.53,7.597,-.019,.093,ivory);
      drain(c,f,u<.32?.583:f.length-.583,.085,7.84,metal,.21);
    }
    for(let i=0;i<n;i++) {
      const u=(i+.5)*s;
      if(main&&(i===4||i===5))continue;
      if(f===back&&i===2)entry(c,f,u,.38,1.325,2.12,'#734f40');
      for(const h of [1.294,4.778]){
        if(f===back&&i===2&&h<2)continue;
        pane(c,f,u,h,1.667,1.867,3,17*i+Math.floor(h),'room',trim,0,.744);
        block(c.b,f,u-1.056,u+1.056,h+1.931,h+2.062,-.031,.166,ivory);
        for(const a of [u-.897,u+.897])plane(c.b,f,a-.049,a+.049,h-.079,h+1.923,.056,ivory);
      }
    }
  }
  gable(c,ring,c.Y,7.82,2.428,'#5c6a60','#dfd0b2',0,4.241,.397);
  for(const x of [7.41,25.657])shaft(c,front,x,9.107,.934,2.216,-4.859,'#a55b42');
  // Открытая лоджия над входом, ограждение из отдельных балясин.
  const f=front;
  entry(c,f,16.5,.508,2.183,2.336,'#6d4b34',0,false,true);
  pane(c,f,16.5,4.531,2.356,2.183,3,26,'hall');
  for(const u of [13.48,14.728,18.272,19.52]){
    const [x,,z]=f.point(u,0,1.806);
    for(const [k,v]of [[.274,3.819],[4.076,7.411]]) {
      shell(c.b,x,z,c.Y+k,c.Y+v,.199,.167,ivory,10);
      block(c.b,f,u-.254,u+.254,k-.106,k+.164,1.539,2.067,ivory);
      block(c.b,f,u-.262,u+.262,v-.113,v+.161,1.534,2.067,trim);
    }
    block(c.b,f,u-.299,u+.299,-.449,.375,1.501,2.11,paint('#897e70'));
    stop(c,33-u-.193,33-u+.193,d+1.55,d+2.068);
  }
  for(const y of [3.806,7.473]){
    block(c.b,f,12.858,20.142,y,y+.286,-.042,2.335,ivory);
    block(c.b,f,12.721,20.279,y+.213,y+.345,-.118,2.434,trim);
  }
  for(let i=0;i<26;i++){
    const u=13.228+.262*i;
    block(c.b,f,u-.052,u+.052,4.101,5.065,1.776,1.887,ivory);
  }
  block(c.b,f,13.053,19.947,4.981,5.145,1.672,1.964,ivory);
  c.b.face(f.point(12.74,7.799,2.297),f.point(20.26,7.799,2.297),f.point(16.5,9.097,2.297),paint('#d4b180'));
  for(const u of [12.645,20.355]){
    beam(c.b,f.point(u,7.771,2.355),f.point(16.5,9.113,2.355),.177,.158,ivory);
    c.b.quad(f.point(u,7.797,2.377),f.point(16.5,9.144,2.377),
      f.point(16.5,9.144,-3.582),f.point(u,7.797,-3.582),paint('#607165'));
  }
  plane(c.b,f,16.378,16.622,7.997,8.748,2.353,red);
  plane(c.b,f,16.106,16.894,8.252,8.493,2.36,red);
  badge(c,f,16.5,3.794,2.427,'ПРОФИЛАКТОРИЙ',5.581,.565,'#336266','#fff8e9');
  badge(c,f,14.679,2.071,.164,'ПРИЁМ',.759,.277,'#316368');
  c.pad(12.438,20.6,12.387,16.575,'#b9a88d',.071,1.126);
  for(const u of [5.5,26.64]){
    bed(c,u,14.541,3.965,1.107,'#d6cfb5',['#e59939','#c94738','#e9e6b3']);
    stop(c,u-2,u+2,13.98,15.112);
  }
}
function readingRoom(ctx) {
  const c=building(ctx,library),{w,d,ring}=library;
  const timber=paint('#a17a55'),cream=paint('#f5e3bb'),painted=paint('#417572');
  const [back,right,front,left]=solid(c,ring,c.Y,4.165,timber,'stone',.52,'#786453');
  for(const f of [front,back,right,left]){
    for(let h=.675;h<4;h+=.182){
      plane(c.b,f,0,f.length,h-.025,h,.022,tone(timber,.628));
      plane(c.b,f,0,f.length,h,h+.019,.024,tone(timber,1.214));
    }
    const n=f.length>16?9:4;
    cornice(c,f,4.196,painted);
    for(const x of [.11,f.length-.11])block(c.b,f,x-.116,x+.116,.433,4.16,-.056,.123,cream);
    for(let i=0;i<n;i++){
      const u=(i+.5)*f.length/n;
      if(f===front&&i===4)continue;
      if(f===back&&i===6){
        entry(c,f,u,.331,1.39,2.189,'#537368');
        continue;
      }
      pane(c,f,u,1.163,1.57,1.927,2,i+247,'room',cream,.044,.691);
      for(const l of [u-.905,u+.905])block(c.b,f,l-.091,l+.091,.941,3.311,.052,.161,painted);
      block(c.b,f,u-1.092,u+1.092,3.135,3.324,.034,.206,cream);
      block(c.b,f,u-1.11,u+1.11,3.329,3.416,.028,.227,painted);
      for(const v of [u-.856,u-.553,u,u+.553,u+.856]){
        c.b.face(f.point(v-.1,3.193,.223),f.point(v+.1,3.193,.223),f.point(v,3.293,.223),painted);
      }
    }
  }
  gable(c,ring,c.Y,4.18,2.911,'#68594e','#aa8357',0,0,.355);
  shaft(c,back,7.153,6.143,.893,1.985,-5.222,'#ae6043');
  shaft(c,back,22.966,6.145,.839,1.981,-5.221,'#a25b3c');
  entry(c,front,15,.486,1.736,2.3,'#476863',0,false,true);
  for(const u of [13.276,16.724]){
    block(c.b,front,u-.102,u+.102,-.299,3.373,1.456,1.659,painted);
    for(const a of [.036,.447,2.939,3.192])block(c.b,front,u-.169,u+.169,a,a+.147,1.391,1.721,cream);
    beam(c.b,front.point(u,2.49,1.565),front.point(u,3.328,.64),.12,.112,painted);
    stop(c,u-.123,u+.123,13.631,13.856);
  }
  block(c.b,front,12.805,17.195,3.305,3.48,-.116,2.086,painted);
  const cap=c.rect(12.754,17.246,11.905,14.236);
  gable(c,cap,c.Y,3.471,1.265,'#795849','#e1d2ac',1,0,.227);
  badge(c,front,15,3.602,2.185,'БИБЛИОТЕКА',3.694,.489,'#365b58','#fff5db','Georgia');
  badge(c,front,13.48,2.012,.177,'ЧИТАЛЬНЫЙ ЗАЛ',.995,.216,'#6b3c2d');
  c.pad(11.949,18.033,12.17,16.34,'#bba990',.047,1.076);
  const f=c.frame(9.732,15.324,5.877,15.324);
  for(const u of [.316,3.551])block(c.b,f,u-.078,u+.078,-.925,2.333,-.128,.106,painted);
  news(c,f,1.928,.609,.195,3.628,1.65,'СТЕНГАЗЕТА',1);
  block(c.b,f,-.079,3.941,2.308,2.404,-.242,.347,painted);
  stop(c,5.828,9.781,15.133,15.62);
  bench(c,23.518,15.829,2.822);
  stop(c,22.069,24.964,15.538,16.1);
  resident(c.b,c.g(23.84,15.804,.044),heading(c),'read',18);
  resident(c.b,c.g(7.314,16.827,.069),heading(c,171),'man',5);
}
function garden(ctx) {
  const c=context(ctx,club,ctx.at(...club.p(-28,27)));
  const ochre='#bdaa8b';
  // Три выхода из сквера и проход за читальню к профилакторию.
  c.pad(-30.614,-27.382,30.58,52.46,ochre,.057,1.379);
  c.pad(-48.161,-11.14,35.07,37.896,ochre,.079,1.373);
  padShape(c,[[-48.348,5.427],[-46.025,5.427],[-46.025,37.877],[-48.348,37.877]],ochre,.061,1.563);
  padShape(c,[[-48.344,5.439],[-37.847,5.439],[-37.847,3.543],[-35.12,3.543],
    [-35.12,7.88],[-48.348,7.88]],ochre,.055,1.31);
  c.pad(-40.718,-34.105,31.058,35.093,ochre,.059,1.192);
  c.pad(-23.197,-18.012,31.063,35.112,ochre,.056,1.29);
  for(const x of [-42.622,-33.526,-24.577,-16.262]) {
    const w=2.032;
    bed(c,x,34.073,w,1.225,'#dbceb4',['#af3935','#e7c74f','#f2e4b6']);
    stop(c,x-w/2,x+w/2,33.436,34.729);
  }
  for(const [l,r] of [[-45.39,-31.217],[-26.796,-13.116]]){
    picket(c,[l,44.675],[r,44.675],.777,'#f2e1bb');
    for(let x=l+.897;x<r;x+=1.937)bush(c,c.p(x,43.394),.933,1.023,'#708544');
    for(const x of [l+.676,r-.343])lamppost(c,x,45.701,3.4);
  }
  for(const [u,v,r,h]of [[-55.684,9.849,3.216,10.117],[-27.314,6.393,2.293,8.661],
    [-21.694,8.711,2.374,10.816],[-11.472,19.3,2.654,10.044],[-51.469,26.91,2.78,11.02],
    [-50.6,42.853,2.334,8.966],[-14.945,42.428,2.17,8.994]])
    tree(c,c.p(u,v),r,h,'#648142');
  for(const x of [-41.39,-19.455]){
    bench(c,x,39.382,2.73,true);
    stop(c,x-1.372,x+1.372,39.118,39.65);
  }
}
export function west(ctx) {
  infirmary(ctx);
  readingRoom(ctx);
  garden(ctx);
  rescueStation(ctx);
}

// По фотографии бывшей горноспасательной станции. Уличный торец с двумя
// окнами, дверь посреди продольного фасада и поднятые ворота боксов.
function rescueStation(ctx) {
  const c=building(ctx,rescue),b=c.b,p=c.xyz,plaster=paint('#d7d9c6');
  const front=c.frame(10.4,15.1,0,15.1),left=c.frame(0,15.1,0,0);
  for(const [l,r,v,d,h,col] of [[0,10.4,0,15.1,3.86,plaster],[10.4,24.4,1.36,16.6,4.963,'#e8dcc2']]){
    const ring=c.rect(l,r,v,d);
    const fs=solid(c,ring,c.Y,h,col,'brick',.429,'#77766d');
    flat(c,ring,c.Y,h,'#696766',paint('#5e5046'),.153);
    for(const f of fs){
      block(b,f,-.059,f.length+.059,h-.283,h-.135,-.022,.135,tone(col,.83));
      plane(b,f,.013,f.length-.013,h-.384,h-.332,.03,paint('#935344'));
    }
    for(const u of [1.873,4.982,8.413])pane(c,fs[0],u,1.419,1.211,1.442,2,47,'hall');
    if(l){
      for(const u of [1.869,4.51,7.046,9.631,12.329])pane(c,fs[1],u,2.866,1.368,1.267,2,9,'hall');
      for(const [i,u]of [2.418,7,11.582].entries()) {
        garageDoors(c,fs[2],u,3.697,3.813,'#823f34');
        badge(c,fs[2],u,4.307,.153,String(3-i),.343,.329,'#8f372e');
      }
    }
  }
  for(const x of [2.685,6.12])pane(c,front,x,1.015,1.357,1.963,2,64,'hall');
  for(const x of [2.321,5.217,10.19,13.176])pane(c,left,x,1.03,1.298,1.812,2,93,'room');
  entry(c,left,7.719,.291,1.235,2.395,'#784935',0,false);
  badge(c,front,8.384,2.162,.122,'ВГСЧ',1.895,.614,'#9a3128');
  badge(c,left,6.394,2.184,.151,'ДЕЖУРНАЯ ЧАСТЬ',1.041,.243,'#824038');
  for(const x of [.34,9.989])drain(c,front,x,.02,3.842,metal,.232);
  for(const [u,v,h]of [[7.553,11.661,10.183],[8.102,6.178,13.663],[19.554,5.487,9.216]]){
    beam(b,p(u,v,3.81),p(u,v,h),.09,.092,metal);
    for(const sign of [-1,1])beam(b,p(u+sign*1.986,v+sign,4.047),p(u,v,h-1.722),.023,.027,iron);
    beam(b,p(u-.657,v,h-.61),p(u+.654,v,h-.61),.051,.066,iron);
  }
  const pipe=paint('#9b5430');
  beam(b,p(7.754,15.34,.519),p(7.754,15.34,4.59),.142,.147,pipe);
  beam(b,p(7.754,15.34,4.59),p(7.754,12.145,4.59),.142,.147,pipe);
  c.pad(10.141,24.936,16.496,24.796,'#999184',.085,1.225);
  c.pad(-2.028,.087,6.138,22.916,'#bca88a',.064,1.179);
  padShape(c,[[-2.023,22.884],[.069,22.884],[.819,24.857],[-3.117,24.857]],'#bfaa8b',.068,1.179);
  for(const u of [10.56,15.06,19.75,24.184])border(c,[[u,16.816],[u,21.475]],.059,.024,'#dcd2b4',.102);
  for(const u of [.451,3.41,6.274,9.5]){
    beam(b,c.g(u,20.52,-.31),c.g(u,20.52,.704),.144,.144,ivory);
    beam(b,c.g(u,20.52,.576),c.g(u,20.52,.715),.145,.145,red);
  }
  border(c,[[.451,20.52],[9.5,20.52]],.064,.058,iron,.519);
  stop(c,.414,9.519,20.465,20.576);
  for(let u=.947;u<9.92;u+=1.425)bush(c,c.p(u,18.289),.778,.869,'#637d46');
  lamppost(c,9.468,22.642,3.658);
}
