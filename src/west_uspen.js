// Успенка, Вилижная и окружающие дворы. Основа контуров — tools/west_uspen.py.
// Сверка фасадов: https://bezbarierov.permkrai.ru/node/24210 (клуб),
// https://bezbarierov.permkrai.ru/node/26726 (ФАП),
// https://bezbarierov.permkrai.ru/node/24575 (библиотека и общий корпус).
// https://uralstalker.com/komandirovka-uralskogo-sledopyta-10/ — квартал на Центральной.
// https://uralstalker.com/pdf/2018/1810.pdf#page=47 — вид с дороги в Вилижной.
// Привязка последнего фасада к участку оценочная. Состав крыльев и цвет
// отдельных кровель обновлены по ортофото, высоты домов оценены.
import {block,plane,wallFrame} from './architecture.js';
import {beam} from './plant.js';
import {col,label,skin,steps} from './ne_pol_houses.js';
import {survey,body,gable,pane,door,visor,bench,pipe,lime,zinc,iron,glass,pine,charcoal} from './west_uspen_parts.js';
import {landscape,skit} from './west_uspen_skit.js';

const birch=col('#c4ae86'),snow=col('#efeee6'),navy=col('#254789'),rust=col('#944e3e');
const timber=col('#76523b'),lead=col('#5b5c58');

function club(c,b){
  const s=survey(c,b),h=b.height,box=[1.923,0,s.w,s.d];
  const fs=body(c,s,box,h,b.wall,'brick',.11,'#726858');
  const silver='#c0bfba',dark='#734432';
  const patches=[
    [0,12.842,16.891,.475,1,silver],[0,1.763,3.041,.113,.67,'#927969'],
    [1,1.661,2.29,.088,.337,'#ad8776'],[1,2.07,3.472,.671,.703,silver],
    [1,3.16,3.926,.267,.306,'#bf8e7c'],[1,5.257,6.813,.028,.973,dark],
    [1,8.496,8.997,.58,.957,'#976959'],[1,9.824,10.31,.006,.34,'#be9884'],
    [1,11.786,13.2,.064,.675,'#834533'],[1,14.265,15.717,.66,.99,'#d8d7cd'],
    [1,16.21,16.61,.091,.497,'#ba8762']
  ];
  gable(c,s,box,h,2.614,b.roof,'#b29b82',{patches,edge:'#543b33'});
  const annex=body(c,s,[0,.022,1.923,s.d-.018],2.68,b.wall,'brick',.114,'#797466',[1]);
  const p=s.pt;
  c.slate.quad(p(-.217,-.221,2.68),p(2,-.221,3.046),p(2,s.d+.168,3.046),p(-.217,s.d+.168,2.68),
    lead,[[0,0],[0,.7],[3.36,.7],[3.36,0]]);
  for(const i of [0,2]){
    const f=annex[i];
    c.brick.face(f.point(0,2.664),f.point(f.length,2.664),f.point(i?0:f.length,3.064),snow,[[0,0],[.62,0],[.312,.15]]);
    skin(c.brick,f,.205,1.54,.286,.549,.031,'#bc9472',3.06,2.37);
  }
  door(c,annex[3],3.923,.173,1.267,2.032,'#85796c','#cbc6bc');
  const front=fs[2],m=8.108;
  for(const u of [2.522,5.167,10.993,13.625])
    pane(c,front,u,.637,1.997,1.926,snow,{sashes:2,civic:false,kind:'hall'});
  for(const u of [1.64,5.03,8.18])pane(c,fs[1],u,.978,1.323,1.577,snow);
  for(const u of [2.041,5.525,10.927,13.838])pane(c,fs[0],u,1.014,1.33,1.545,snow);
  pipe(c,front,.587,-4.828,h+1.92,h+3.096,.35,'#c0b9ae');
  pipe(c,front,.217,-4.507,h+2.061,h+2.973,.126,'#52372b');
  pipe(c,front,14.387,-4.981,h+2.16,h+3.588,.05,lead);
  const blue=col('#4178a3');
  door(c,front,m,.221,1.596,2.24,'#e5e4dd','#d3d6d0',{double:true});
  steps(c,front,m,.214,3.235,2.15,{landing:1.285,tread:.352});
  visor(c,front,m,3.109,3.679,1.854,'#859195',.196);
  for(const sign of [1,-1]){
    const a=m+1.587*sign;
    block(c.detail,front,a-.061,a+.061,-.067,3.129,1.56,1.691,blue);
    block(c.detail,front,a-.041,a+.041,.105,1.07,.22,1.631,blue);
  }
  skin(c.boards,front,m-1.656,m+1.656,2.252,3.046,1.66,blue,2.55,2.47);
  label(c,front,m+1.201,2.655,1.68,'ДОМ КУЛЬТУРЫ',.706,.424,'#b29d78','#44382d');
  label(c,front,m-.801,2.555,1.68,'УСПЕНКА',.771,.419,'#7790a4');
  label(c,front,m-1.181,2.893,1.682,'11',.31,.206,'#e9e7d5','#27324c');
  bench(c,front,m+1.21,.649,.423,'#994d2d',false,.21);
  // The pale concrete strips in front of the entrance remain visible from above.
  const at=(u,v)=>{
    const [x,,z]=front.point(u,0,v);return [x,c.at(x,z)+.11,z];
  };
  for(const [l,r,a,t] of [[5.62,9.72,2.16,2.995],[4.901,9.214,3.156,3.947],
    [8.97,12.928,4.53,5.233],[9.427,13.663,5.544,6.25],[12.423,13.609,2.016,4.217]]){
    c.detail.quad(at(l,a),at(r,a),at(r,t),at(l,t),col('#b9b39d'));
  }
}

function clinic(c,b){
  const s=survey(c,b,3),h=b.height;
  const fs=body(c,s,s.box,h,b.wall,'plaster',.121,'#606a70');
  gable(c,s,s.box,h,1.614,b.roof,b.roof,{across:true,edge:'#345298',over:.276});
  for(const [i,f] of fs.entries()){
    const n=i%2?5:2;
    for(let k=0;k<=n;k++){
      const a=f.length*k/n;
      block(c.b,f,a-.076,a+.076,.082,h+.013,-.052,.09,navy);
    }
    block(c.b,f,0,f.length,h-.116,h+.023,.005,.113,navy);
    block(c.detail,f,0,f.length,.087,.176,-.012,.078,navy);
  }
  const shade=(f,u)=>{
    plane(c.b,f,u-.653,u+.653,1.011,2.446,.039,col('#bfc7cc'));
    plane(c.detail,f,u-.593,u+.593,1.094,2.494,.069,snow);
    block(c.detail,f,u-.681,u+.681,2.394,2.567,.017,.205,zinc);
    for(let k=0;k<19;k++)plane(c.fine,f,u-.573,u+.573,1.15+k*.064,1.166+k*.064,.082,col('#b7bfc5'));
  };
  for(const i of [1,3]){
    const f=fs[i];
    shade(f,13.53);
    pane(c,f,10.416,1.082,1.284,1.369,lime,{civic:true});
    pane(c,f,7.424,1.082,1.284,1.368,lime,{civic:true});
    block(c.detail,f,7.74,8.692,2.368,2.931,.071,.406,snow);
    plane(c.fine,f,8.039,8.571,2.426,2.842,.418,lead);
    for(let k=0;k<6;k++)plane(c.fine,f,8.05,8.56,2.464+k*.062,2.481+k*.062,.425,zinc);
  }
  const f=fs[0],m=s.w*.47;
  shade(f,1.671);shade(f,6.722);
  label(c,f,7.97,2.549,.086,'УСПЕНСКИЙ ФАП',1.719,.364,'#f1f1e8','#294990');
  label(c,f,m+.932,2.129,.104,'8А/1',.391,.36,'#294890');
  door(c,f,m,.273,1.411,2.127,'#33498b','#dcded7',{double:true});
  visor(c,f,m-.324,2.756,4.289,2.264,b.roof,.329,true);
  for(const a of [m-2.32,m+1.691]){
    pipe(c,f,a,2.078,.087,2.767,.106,navy);
    beam(c.detail,f.point(a,2.142,2.124),f.point(a,2.805,1.343),.087,.089,navy);
  }
  for(const a of [.083,s.w-.186]){
    pipe(c,f,a,.175,.103,h+.013,.121,navy);
    beam(c.detail,f.point(a,.161,.19),f.point(a,.08,.394),.12,.12,navy);
  }
  for(let k=0;k<9;k++)plane(c.detail,f,s.w/2-.334,s.w/2+.324,3.487+.049*k,3.514+.049*k,.065,zinc);
  const q=m-1.738,p=f.point,end=s.w-.147;
  block(c.detail,f,q,m+.941,.076,.27,-.05,1.984,navy);
  block(c.detail,f,q,m+.941,.264,.293,.031,1.986,col('#748fae'));
  c.collision.flight(f,q,m+.941,1.986,.31,.293,0,1);
  steps(c,f,q-.627,.29,1.251,2.17,{landing:1.846,tread:.334});
  const a=m+.941,d0=.341,d1=1.987;
  const low=Math.max(...[d0,(d1+d0)/2,d1].map(q=>{const [x,y,z]=p(end,0,q);return c.at(x,z)-y}))+.082;
  c.detail.quad(p(a,.293,d0),p(end,low,d0),p(end,low,d1),p(a,.293,d1),col('#7899bc'));
  c.detail.quad(p(a,.293,d1),p(end,low,d1),p(end,low-.081,d1),p(a,-.053,d1),navy);
  const ramp=s.wall(a,-d1,a,-d0);
  c.collision.flight(ramp,0,d1-d0,(end-a)/6,(end-a)/6,.298,(.298-low)/6,6);
  for(const v of [d0+.028,d1-.028]){
    for(let k=0;k<4;k++){
      const u=a+(end-a)*k/3,h=.293+(low-.293)*k/3;
      beam(c.fine,p(u,h-.07,v),p(u,h+.916,v),.036,.04,zinc);
    }
    for(const h of [.617,.937])beam(c.detail,p(a,.293+h,v),p(end,low+h,v),.046,.052,zinc);
    beam(c.fine,p(end,low+.614,v),p(end,low+.941,v),.04,.042,zinc);
  }
  const a0=s.wall(s.w-1.987,-7.32,s.w-1.264,-7.32);
  const [u,r,v]=a0.point(.36,0);
  const floor=c.at(u,v)-r;
  block(c.detail,a0,.315,.41,floor-.152,floor+2.47,-.033,.046,iron);
  label(c,a0,.361,floor+2.346,.03,'Р',.684,.674,'#2965ab');
}

function library(c,b,post){
  // Общая кровля у библиотеки и почты № 618221. Западный тамбур
  // библиотеки учтён и в плане столкновений.
  const outer=post?[b.p[0],post.p[1],post.p[2],b.p[3]]:b.p;
  const s=survey(c,{p:outer}),h=b.height,fs=body(c,s,s.box,h,b.wall,'boards',.266,'#635749');
  const fix=col('#68afba'),deep=col('#305680');
  gable(c,s,s.box,h,2.718,b.roof,'#695743',{edge:'#786c5c'});
  for(const [i,f] of fs.entries()){
    skin(c.boards,f,0,f.length,.176,1.038,.018,'#695a4c',3.12,2.046);
    for(let j=0;j<7;j++)plane(c.fine,f,0,f.length,.216+j*.122,.243+j*.122,.04,col('#51443a'));
    if(i%2===0){
      for(const u of [1.533,4.357,7.541,10.424,13.38,18.562]){
        if(u+1>f.length)continue;
        pane(c,f,u,1.173,1.092,1.322,i?lime:fix,{civic:!i});
      }
    }
  }
  const box=[-2.24,2.95,0,7.34],lean=body(c,s,box,2.595,'#d7ad70','boards',.119,'#8e7760',[1]),p=s.pt;
  for(const k of [0,2,3]){
    const f=lean[k];
    for(let i=1;i<17;i++)plane(c.fine,f,0,f.length,i*.145,i*.145+.019,.026,col('#ad8753'));
  }
  c.slate.quad(p(-2.567,2.668,2.595),p(.095,2.668,2.931),p(.095,7.601,2.931),p(-2.567,7.601,2.595),
    col('#98503e'),[[0,0],[0,1],[1.9,1],[1.9,0]]);
  for(const k of [0,2]){
    const f=lean[k];
    c.boards.face(f.point(0,2.563),f.point(f.length,2.563),f.point(k?0:f.length,2.915),birch,[[0,0],[1,0],[.5,.5]]);
  }
  label(c,lean[0],.739,2.024,.036,'БИБЛИОТЕКА',.824,.395,'#25487b');
  label(c,lean[0],.739,1.773,.036,'№ 16',.824,.172,'#25487b');
  const west=lean[3];
  door(c,west,2.624,.348,.947,2.022,'#b96937',fix);
  door(c,west,.695,.17,.717,1.541,'#b4956d','#e6dac8');
  visor(c,west,.695,1.89,1.189,.379,'#ba8d59',.17);
  steps(c,west,2.624,.347,2.284,1.37,{landing:.861,tread:.309,deck:'#876846',edge:'#ad8754'});
  if(post){
    const f=fs[0],u=15.818;
    door(c,f,u,.361,1.023,2.038,'#695137',deep,{glazed:true});
    label(c,f,u,2.674,.048,'ПОЧТА РОССИИ',2.368,.425,'#21549b');
    label(c,f,u-1.186,1.777,.081,'618221',.842,.303,'#21549b');
    steps(c,f,u,.355,1.784,2.041,{landing:1.11,tread:.342});
    pane(c,fs[1],2.221,1.136,1.167,1.387,fix);
  }
}

function patch(c,b){
  const s=survey(c,b),h=3.28;
  const fs=body(c,s,s.box,h,'#dcdbcf','brick',.263,'#826f62');
  const zinc0='#c8c9c3';
  const patches=[[0,.34,2.19,.674,.979,zinc0],[0,2.67,4.068,.33,.743,zinc0],
    [1,3.12,4.22,.097,.813,zinc0],[0,5.849,6.235,.54,.86,zinc0],[0,13.978,14.381,.03,.966,'#c7bdb0']];
  for(const j of [0,1]){
    patches.push([j,.663,1.184,.076,.968,zinc0],[j,10.954,11.816,.009,.991,zinc0]);
  }
  gable(c,s,s.box,h,1.409,'#884130','#c1b4a4',{patches,across:true,edge:'#856657',finish:'plaster'});
  for(const i of [1,3])for(const u of [3.014,7.496,12.016,15.219])
    pane(c,fs[i],u,1.134,.995,1.254,'#ebeadc');
  const f=fs[2];
  pane(c,f,4.191,1.084,1.252,1.216,'#d3cbbf');
  door(c,f,1.252,.178,1.16,2.105,'#635b53','#b7af99');
  steps(c,f,1.252,.176,1.61,1.346);
}

function paired(c,b){
  const s=survey(c,b),fs=s.rect(s.box),h=b.height,w=s.w,m=w*.5;
  const id=Number(b.id.slice(-2))-20,halves=b.frontPair;
  const roof=['#aebcc6','#858780','#466975','#6b4b44'][id];
  const second=['#9faab3','#244fa1','#888079','#8e8e83'][id];
  const trimA=['#e9dfca','#d4d0bc','#efdebb','#d2dad1'][id];
  const trimB=['#d3e4df','#e7ead9','#daedf2','#e8e1d4'][id];
  const base=.4;
  for(const [i,f] of fs.entries()){
    skin(c.plaster,f,0,f.length,s.bottom,base,0,'#857a6c');
    for(let j=0;j<2;j++){
      const k=i===1?1:i===3?0:i===0?j:1-j;
      const change=k===0?'log':'boards';
      const material=id===0?'boards':id===3?'log':change;
      skin(c[material],f,j*f.length/2,(j+1)*f.length/2,base,h,0,halves[k],2.64,2.185);
    }
  }
  gable(c,s,s.box,h,2.156,roof,b.gable,{patches:[
    [0,m,w+.34,0,1,second],[1,m,w+.34,0,1,second],
    [1,1.511,2.097,.32,.616,roof==='#858780'?'#bcb6ad':'#b1bbb9']
  ],edge:'#645649'});
  for(const i of [0,2]){
    const f=fs[i];
    block(c.detail,f,m-.08,m+.08,base-.042,h,.013,.101,col('#69523f'));
    for(const x of [.115,.32,.679,.877]){
      const k=i===0?x>.5:x<.5,trim=k?trimB:trimA;
      pane(c,f,w*x,1.035,1.156,1.254,trim,{carved:i===2,civic:i===2});
    }
    for(const a of [.053,w-.053]){
      block(c.detail,f,a-.072,a+.072,base-.024,h,-.016,.07,col((i===0)===(a<m)?trimA:trimB));
    }
    pipe(c,f,m+(i===0?2.397:-2.397),-s.d*.39,h+.94,h+2.497,i===0?.316:.259,'#c4b6a3');
  }
  for(const i of [1,3]){
    const f=fs[i],trim=i===1?trimB:trimA,u=f.length*(i===1?.717:.283);
    const center=f.length*.5;
    pane(c,f,f.length-u,1.043,1.09,1.281,trim);
    door(c,f,u,.442,.943,2.006,i===1?'#674431':'#785241',trim,{glazed:true});
    visor(c,f,u,2.686,1.72,1.076,i===1?second:roof);
    steps(c,f,u,.446,1.563,1.87,{landing:.786,tread:.32,edge:'#8c6844',deck:'#745137'});
    plane(c.detail,f,center-.393,center+.392,h+.308,h+.879,.052,col(trim));
    plane(c.detail,f,center-.306,center+.307,h+.371,h+.818,.068,charcoal);
    for(let k=0;k<4;k++)plane(c.fine,f,center-.306,center+.307,h+.372+k*.118,h+.407+k*.118,.078,pine);
  }
  const n=b.address.split(', ')[1];
  label(c,fs[2],w-.761,2.484,.091,n,.393,.296);
}

function vil13(c,b){
  // The 2018 photograph shows the main gable and a roof at first-floor
  // level behind it. On the later survey the latter spans the full court.
  const s=survey(c,b),w=s.w,d=s.d,h=b.height;
  const z=10.146,room=[0,z,w,d],fs=s.rect(room),paint='#8d443a',trim='#564338',upper='#d2b69a';
  for(const [i,f] of fs.entries()){
    skin(c.plaster,f,0,f.length,s.bottom,.423,0,'#89857b');
    skin(c.brick,f,0,f.length,.423,3.083,0,paint,3.29,2.15);
    skin(c.boards,f,0,f.length,3.083,h,0,upper,3.056,2.71);
    block(c.b,f,-.035,f.length+.035,3.013,3.134,-.027,.071,col('#684c3f'));
    block(c.detail,f,-.033,.126,3.063,h,-.079,.08,col(trim));
    const ratios=i===1?[.183,.494,.835]:[.244,.738];
    for(const x of ratios){
      const u=f.length*x;
      if(i!==0)pane(c,f,u,1.189,1.043,1.291,trim);
      if(!(i===1&&x>.8)&&i!==0)pane(c,f,u,3.81,1.286,1.585,trim);
    }
  }
  gable(c,s,room,h,2.916,'#364465',upper,{across:true,over:.626,edge:'#3c3040'});
  gable(c,s,[4.214,z-.021,w+.05,z+8.359],h,3.125,'#354567',upper,{skip:[0],over:.617,edge:'#3a3442'});
  const f=fs[1];
  pipe(c,f,8.317,-1.291,h+.013,h+3.844,.743,'#efebdb');
  const low=[0,0,w,z],porch=body(c,s,low,3.081,'#8f5141','brick',.364,'#77705f',[2]);
  const p=s.pt,q=p(w/2,z*.489,5.529);
  for(const [a,r] of [[[-.382,-.336],[w+.392,-.336]],[[w+.392,-.336],[w+.392,z+.031]],
    [[w+.392,z+.031],[-.382,z+.031]],[[-.382,z+.031],[-.382,-.336]]]){
    c.slate.face(p(...a,3.074),p(...r,3.074),q,col('#3e4e6b'),[[0,0],[3.65,0],[1.825,2]]);
    beam(c.detail,p(...a,3.074),q,.088,.091,lead);
  }
  for(const u of [1.902,4.98,8.104])pane(c,porch[3],u,.706,2.421,2.067,trim,{sashes:3,kind:'hall'});
  for(const u of [2.479,7.563])pane(c,porch[0],u,.912,1.689,1.807,trim);
  const flank=porch[1];
  door(c,flank,3.261,.573,1.228,2.141,'#593932','#634436',{glazed:true});
  steps(c,flank,3.261,.577,2.023,2.652,{landing:1.223,tread:.322,deck:'#765340',edge:'#9e795b'});
  visor(c,flank,3.861,2.847,6.518,2.237,'#344265',.371,true);
  label(c,flank,5.157,2.335,.047,'13А',.496,.345);
}

function hangar(c,b){
  const s=survey(c,b),h=b.height,w=s.w,d=s.d;
  const side=body(c,s,s.box,h,'#94513f','boards',.263,'#76706a');
  gable(c,s,[0,0,w+8.02,d],h,1.64,b.roof,'#794d3f',{skip:[1],edge:'#69352a'});
  const f=side[1];
  for(const u of [d*.261,d*.74]){
    const l=u-1.798,r=u+1.798;
    plane(c.b,f,l,r,.071,3.21,.07,lead);
    for(let i=0;i<10;i++)plane(c.detail,f,l+.07,r-.07,.169+.289*i,.431+.289*i,.085,zinc);
  }
  for(const z of [.132,d-.147]){
    beam(c.detail,s.pt(w,z,h-.153),s.pt(w+8.035,z,h-.153),.142,.168,iron);
    for(const x of [w+3.884,w+7.867]){
      const [x0,y,z0]=s.pt(x,z,0);
      beam(c.detail,[x0,c.at(x0,z0)-.191,z0],s.pt(x,z,h-.094),.136,.137,iron);
      beam(c.detail,s.pt(x,z,h-.913),s.pt(x-.735,z,h-.159),.081,.071,iron);
      c.collision.insert([[s.point(x-.072,z-.072),s.point(x+.072,z-.072),s.point(x+.072,z+.072),s.point(x-.072,z+.072)]]);
    }
  }
  for(const side of [0,d])beam(c.b,s.pt(w+8,side,h),s.pt(w+8,d/2,h+1.628),.13,.151,iron);
}

function woodsheds(c,b){
  const s=survey(c,b,3),f=s.rect(s.box)[0],w=s.w,d=s.d,y=b.height;
  const p=s.pt;
  c.slate.quad(p(-.087,-.174,y+.218),p(w+.093,-.174,y+.218),p(w+.093,d+.177,y),p(-.087,d+.177,y),
    col('#aa5840'),[[0,0],[7,0],[7,1.28],[0,1.28]]);
  for(const z of [0,d])beam(c.detail,p(0,z,z?y:y+.194),p(w,z,z?y:y+.194),.134,.14,timber);
  for(let i=0;i<=6;i++){
    const x=i*w/6;
    for(const z of [0,d])beam(c.detail,p(x,z,s.bottom),p(x,z,z?y:y+.223),.119,.11,timber);
    if(i%2===0)beam(c.detail,p(x,0,y+.173),p(x,d,y),.094,.097,timber);
  }
  const ends=c.cuts??c.boards;
  for(let i=0;i<3;i++){
    const x=i*w/3+.417,r=x+w/3-.875,h=1.592+.179*i;
    for(const z of [.119,d-.075]){
      ends.quad(p(x,z,-.136),p(r,z,-.136),p(r-.316,z,h),p(x+.316,z,h),
        birch,[[0,0],[1.955,0],[1.86,.535],[.085,.535]]);
    }
    c.log.quad(p(x+.316,.119,h),p(x+.316,d-.075,h),p(r-.316,d-.075,h),p(r-.316,.119,h),pine,
      [[0,0],[1,0],[1,2.39],[0,2.39]]);
  }
}

function manor(c,b){
  // Low returns frame a small court. The short open section on the
  // west lets the footpath reach the middle of the buildings.
  const s=survey(c,b);
  const front=[0,0,13,6.65],east=[9.8,6.65,19.8,25.4],west=[0,13.08,4.54,25.4],link=[4.54,22.43,9.8,25.4];
  const a=body(c,s,front,3.61,'#d4ae7f','brick',.553),t=body(c,s,east,b.height,b.wall,'plaster',.472);
  const out=body(c,s,west,3.076,'#926243','boards',.359),join=body(c,s,link,2.991,'#a66744','brick',.326,'#8e7961',[1,3]);
  const edge='#6f3a2a';
  gable(c,s,front,3.61,2.344,'#a8422b','#d1a26f',{edge});
  gable(c,s,west,3.076,1.802,'#97422e','#ac764c',{edge,across:true});
  gable(c,s,link,2.991,1.049,'#a4462f','#a97052',{edge});
  // Hipped roof of the river-facing dwelling.
  const p=s.pt;
  const L=p(14.8,10.793,9.409),R=p(14.8,21.164,9.409);
  for(const x of [9.225,20.365]){
    c.slate.quad(p(x,6.163,b.height),p(x,25.897,b.height),R,L,rust,[[0,0],[6,0],[4.63,2.1],[1.38,2.1]]);
    beam(c.detail,p(x,6.163,b.height),L,.103,.091,rust);
    beam(c.detail,p(x,25.897,b.height),R,.103,.091,rust);
  }
  for(const [z,q] of [[6.163,L],[25.897,R]])
    c.slate.face(p(9.225,z,b.height),p(20.365,z,b.height),q,col(b.roof),[[0,0],[3.52,0],[1.76,1.914]]);
  gable(c,s,[14.086,14.277,19.815,21.86],b.height,2.827,b.roof,b.wall,{edge,skip:[0]});
  for(const k of [0,1,2,3]){
    const f=t[k];
    for(const u of (k%2?[2.871,6.682,10.309,14.225,16.931]:[1.765,4.984,8.037])){
      if(k===0&&u<3.25)continue;
      for(const y of [.979,3.741])pane(c,f,u,y,1.453,1.541,'#f1ece2',{sashes:3});
    }
    block(c.detail,f,-.053,.334,.441,b.height,-.115,.137,col('#bd8b61'));
  }
  for(const u of [1.489,4.195,9.02,11.591])pane(c,a[0],u,1.087,1.507,1.731,lime,{sashes:3});
  for(const u of [1.423,4.677])pane(c,a[3],u,1.076,1.227,1.725,lime);
  for(const u of [1.714,3.972,8.491])pane(c,a[2],u,1.089,1.48,1.627,lime);
  for(const u of [1.543,4.447,7.518,10.695])pane(c,out[3],u,1.117,1.107,1.263,'#e5d1aa');
  door(c,a[0],6.455,.583,1.366,2.276,'#724530','#d2b28e',{double:true,glazed:true});
  visor(c,a[0],6.455,3.07,2.937,1.746,b.roof,.366,true);
  steps(c,a[0],6.455,.58,2.724,3.127,{landing:1.44,tread:.355});
  door(c,join[0],2.503,.349,1.533,2.231,'#79593d','#c69d64',{double:true});
  steps(c,join[0],2.503,.354,1.932,1.742);
  pipe(c,t[1],8.222,-4.349,7.906,10.279,.681,'#a46041');
}

function slab(c,b){
  const s=survey(c,b),f=s.rect(s.box)[0],w=s.w,d=s.d;
  block(c.b,f,0,w,s.bottom,.354,-d,0,col('#b9b4a9'));
  for(const [l,r,y,h] of [[0,w,.134,2.25],[0,w,4.78,2.82],[0,7.85,9.292,2.41],
    [10.66,w,9.292,2.683],[0,10.632,13.72,1.74],[10.706,w,d-.144,1.61]]){
    block(c.b,f,l,r,.345,h,-y-.136,-y+.137,col(b.wall));
  }
  for(const [x,a,t,h] of [[.147,0,d,2.684],[w-.148,0,d,1.99],[5.589,0,8.26,2.311],
    [7.695,4.78,13.77,2.49],[10.617,9.278,d,1.639],[13.504,0,9.27,2.533]]){
    block(c.b,f,x-.131,x+.131,.331,h,-t,-a,col(b.wall));
    for(const u of [a+.57,t-.564])block(c.fine,f,x-.049,x+.042,h,h+.431,-u-.021,-u+.024,lead);
  }
}

function weathered(c,b){
  const s=survey(c,b),fs=body(c,s,s.box,b.height,'#a98561','boards',.341);
  const f=fs[2],w=s.w,r=col('#8a806e');
  gable(c,s,s.box,b.height,1.827,'#504c4a','#72624b',{edge:'#423b33',patches:[
    [0,-.07,.978,0,.981,'#9a8a72'],[0,1.893,2.997,.09,.988,'#bdb7a9'],[1,2.06,2.632,.05,1,'#876e51'],
    [0,25.586,28.364,.17,.888,'#9d9d89'],[0,26.86,28.392,.309,.817,'#b6b8b2'],
    [1,8.373,17.548,.08,1,'#4f4642'],[1,18.27,26.12,.026,.21,'#846e50']
  ]});
  for(let j=0;j<9;j++){
    const x=w*(j+.5)/9;
    if(j===1||j===6){
      plane(c.b,f,x-1.552,x+1.552,.03,3.296,.032,charcoal);
      for(const k of [0,1])skin(c.boards,f,x-1.452+k*1.426,x-.019+k*1.426,.051,3.257,.046,
        k?'#674e3b':'#745a44');
      beam(c.detail,f.point(x-1.451,.181,.065),f.point(x,3.232,.065),.137,.115,r);
      beam(c.detail,f.point(x+1.451,.181,.065),f.point(x,3.232,.065),.137,.115,r);
    }else{
      plane(c.detail,f,x-.672,x+.672,1.918,2.804,.027,iron);
      plane(c.fine,f,x-.591,x+.591,1.995,2.698,.045,charcoal);
      block(c.detail,f,x-.066,x+.066,1.973,2.761,.051,.104,r);
    }
    block(c.detail,f,3.542*j,3.542*j+.165,.302,3.892,.025,.093,timber);
  }
  for(let j=0;j<13;j++)plane(c.detail,fs[0],1.41+j*2.394,2.392+j*2.394,2.023,2.892,.04,charcoal);
  for(const k of [1,3])plane(c.detail,fs[k],2.899,6.77,.044,3.536,.037,col('#50473b'));
}

function mast(c,b){
  const s=survey(c,b),h=b.height,w=s.w,top=h-1.63,n=Math.round(h/4.289);
  const red=col('#ae3d2e'),light=col('#d8d6ca');
  const corner=(k,y,extra=0)=>{
    const phase=k*Math.PI/2+.785398,side=Math.max(.613,w*.471-(w*.471-.613)*y/(top*.817));
    return s.pt(w*.5+(side+extra)*Math.cos(phase)*1.414,
      w*.5+(side+extra)*Math.sin(phase)*1.414,y);
  };
  const f=s.rect(s.box)[0];
  for(let i=0;i<4;i++){
    const a=corner(i,.454),bt=corner(i,-.212);
    beam(c.b,a,bt,.74,.74,zinc);
    for(let j=0;j<n;j++){
      const y=j*top/n,t=(j+1)*top/n,paint=(((n-j-1)>>1)&1)?light:red;
      const width=.178-.072*y/top;
      beam(c.b,corner(i,y),corner(i,t),width,width,paint);
      beam(c.b,corner(i,t),corner(i+1,t),.103,.106,paint);
      beam(c.b,corner(i,y),corner(i+1,t),.089,.082,paint);
      beam(c.detail,corner(i+1,y),corner(i,t),.077,.08,paint);
    }
  }
  for(const y of [top-8.07,top-3.46]){
    block(c.b,f,w*.5-1.117,w*.5+1.117,y,y+.157,-w*.5-1.117,-w*.5+1.117,lead);
    for(let i=0;i<4;i++){
      beam(c.detail,corner(i,y,.427),corner(i,y+1.138,.427),.08,.075,red);
      beam(c.detail,corner(i,y+1.138,.427),corner(i+1,y+1.138,.427),.062,.054,red);
      const a=corner(i,y+1.46,.454),r=corner(i,y+4.1,.454);
      beam(c.b,a,r,.271,.316,snow);
      if(y===top-3.46)beam(c.detail,corner(i,y+1.492),a,.09,.094,zinc);
    }
  }
  pipe(c,f,w*.5,-w*.5,top-2.621,h,.095,red);
  block(c.detail,f,w*.5-.103,w*.5+.103,h,h+.163,-w*.5-.095,-w*.5+.098,red);
}

// The broad side of each stack shows the cut ends. Only the upper logs
// need a separate rounded outline. Heights follow the mill yard surface.
function timberStack(c,[p,h,kind],index){
  const edge=Math.hypot(p[1][0]-p[0][0],p[1][1]-p[0][1])>
    Math.hypot(p[2][0]-p[1][0],p[2][1]-p[1][1])?0:1;
  const s=survey(c,{p},edge),w=s.w,d=s.d,logs=kind==='logs';
  const position=(u,v,y)=>{
    const [x,z]=s.point(u,v);
    return [x,c.at(x,z)+y,z];
  };
  const inset=logs?Math.min(w*.198,h*.571):.162;
  const bark=col(['#906d50','#866b4d','#866345','#aa8662'][index%4]);
  const ends=col(logs?'#e5cdae':'#c2a178');
  for(const v of [0,d]){
    const a=position(0,v,-.151),b=position(w,v,-.151),r=position(w-inset,v,h),l=position(inset,v,h);
    const batch=logs&&c.cuts?c.cuts:c.boards;
    batch.quad(a,b,r,l,ends,[[0,0],[w/3.921,0],[(w-inset)/3.921,h/3.464],[inset/3.921,h/3.464]]);
    if(!logs)for(let i=.268;i<h;i+=.329){
      const z=v?v+.031:-.031;
      c.detail.quad(position(.166,z,i),position(w-.166,z,i),position(w-.166,z,i+.047),position(.166,z,i+.047),timber);
    }
  }
  for(const u of [0,w]){
    const x=u?w-inset:inset;
    (logs?c.log:c.boards).quad(position(u,0,-.153),position(u,d,-.153),position(x,d,h),position(x,0,h),bark,
      [[0,0],[d/3,0],[d/3,h/2.57],[0,h/2.57]]);
  }
  const surface=logs?c.log:c.boards;
  surface.quad(position(inset,0,h),position(inset,d,h),position(w-inset,d,h),position(w-inset,0,h),logs?bark:ends,
    [[0,0],[d/3.16,0],[d/3.16,w/3.72],[0,w/3.72]]);
  for(let u=inset+.227;u<w-inset-.2;u+=logs?1.025:2.93){
    if(logs){
      const q=-.043+.097*Math.sin(u*5.251),end=d+q;
      const a=position(u-.162,q,h),b=position(u-.162,end,h),m=position(u,q,h+.147),n=position(u,end,h+.147);
      const l=position(u+.162,q,h),r=position(u+.162,end,h);
      c.fine.quad(a,b,n,m,bark);c.fine.quad(m,n,r,l,bark);
      c.fine.face(a,m,l,birch);c.fine.face(b,n,r,birch);
    }else{
      c.detail.quad(position(u,0,h+.033),position(u,d,h+.033),position(u+.093,d,h+.033),position(u+.093,0,h+.033),timber);
    }
  }
  c.collision.insert([p]);
}

function dock(c,ground,[[a,b],width,style]){
  const [x,z]=a,dx=b[0]-x,dz=b[1]-z,len=Math.hypot(dx,dz),u=-dz/len,v=dx/len;
  const station=(q,y)=>wallFrame([x+v*q-u*width/2,z-u*q-v*width/2],[x+v*q+u*width/2,z-u*q+v*width/2],y);
  const h=q=>ground.heightAt(x+v*q,z-u*q);
  const floating=style==='pontoon',water=-9.6,deck=water+(floating?.525:.407);
  const n=Math.ceil(len/.54),step=len/n;
  let previous;
  for(let i=0;i<n;i++){
    const q=i*step,y=Math.max(deck,h(q)+.097,h(q+step)+.097),f=station(q,y),p=f.point;
    const fill=floating?col('#bfb8a0'):i%3?col('#967d60'):col('#8d704d');
    c.b.quad(p(0,0),p(width,0),p(width,0,step),p(0,0,step),fill);
    c.detail.quad(p(0,.004),p(width,.004),p(width,.004,.025),p(0,.004,.025),timber);
    c.detail.quad(p(0,-.181),p(width,-.181),p(width,0),p(0,0),timber);
    c.collision.flight(f,0,width,step+.006,.295,0,0,1);
    const end=q+step,ff=station(end,y);
    for(const a of [.075,width-.075]){
      c.b.quad(p(a,0),p(a,0,step),p(a,-.188,step),p(a,-.188),floating?iron:timber);
      if(i%5===0||i===n-1){
        const low=Math.min(h(end)-.098,water-.187)-y;
        beam(c.detail,ff.point(a,low),ff.point(a,floating?.172:.113),.129,.122,iron);
      }
    }
    if(i===n-1)plane(c.b,ff,0,width,-.198,0,0,lead);
    if(floating&&q>len*.28){
      block(c.detail,f,.077,width-.077,-.53,-.185,.012,step,lead);
      if(i%4===0){
        const tip=p(.114,.874);
        beam(c.detail,p(.114,0),tip,.055,.057,iron);
        if(previous)beam(c.detail,previous,tip,.049,.049,iron);
        previous=tip;
      }
    }
  }
}

// 2ГИС, ул. Мира, 57.06404° в. д., 58.21348° с. ш. Форма условная.
function marker(c,b){
  const s=survey(c,b,2),f=s.rect(s.box)[0],w=s.w,d=s.d;
  block(c.b,f,0,w,s.bottom,.169,-d,0,lead);
  block(c.b,f,.09,w-.09,.169,.341,-d+.08,-.074,col('#bdb8ac'));
  block(c.b,f,.268,w-.268,.341,b.height,-d+.176,-.18,col(b.wall));
  block(c.detail,f,.245,w-.245,b.height-.046,b.height+.031,-d+.13,-.159,iron);
  plane(c.detail,f,.372,w-.372,.813,1.45,-.167,charcoal);
  for(let i=0;i<5;i++){
    const margin=.443+(i%2)*.049;
    plane(c.fine,f,margin,w-margin,1.304-.078*i,1.323-.078*i,-.153,zinc);
  }
}

const models={...skit,marker,club,clinic,mast,pair:paired,patch,vil13,hangar,woodsheds,manor,foundation:slab,weathered};
export function detail(cell,ground,context,plan){
  let landing;
  const post=plan.buildings.find(b=>b.custom==='post');
  for(const b of plan.buildings){
    if(!b.custom||b===post)continue;
    const c=cell(...b.p[0]);
    if(b.custom==='library')library(c,b,post);
    else if(b.custom==='well')landing=skit.well(c,b);
    else models[b.custom](c,b);
  }
  landscape(cell,ground,plan,landing);
  for(const [i,a] of (plan.woodpiles??[]).entries())timberStack(cell(...a[0][0]),a,i);
  for(const a of plan.docks??[])dock(cell(...a[0][0]),ground,a);
}
