import { block, plane } from './architecture.js';
import { beam } from './plant.js';
import { gable, light, paint, plaque, solid, trim } from './newtown_forms.js';
import { boards, contact, cross, path, pickets, place, rake, threshold } from './city_lyamhomes_parts.js';

const weathered='#665040',dark='#46372e',pine='#986740';

// The siding changes direction at the centre of each vertical panel.
// Trim each individual plank at both horizontal edges of the window band.
function herringbone(c,f,a,b,lo,hi){
  const count=Math.round((b-a)/.812),span=(b-a)/count;
  const wood=['#805742','#815c42','#9c7352','#74543c','#a17a57'].map(paint);
  c.detail(n=>{
    for(let j=0;j<count;j++){
      const x=a+j*span,dir=j%2?1:-1;
      for(let k=-4;k<10;k++){
        const foot=lo+k*.177,rise=.635;
        const t0=Math.max(0,(lo-foot)/rise),t1=Math.min(1,(hi-foot)/rise);
        if(t0>=t1)continue;
        const p=(t,dh)=>f.point(x+span*(dir>0?t:1-t),Math.min(hi,foot+rise*t+dh),.023);
        n.quad(p(t0,0),p(t1,0),p(t1,.15),p(t0,.15),wood[(j*7+k+5)%5]);
      }
      plane(n,f,x,x+.034,lo,hi,.028,paint('#493125'));
    }
  });
}

function endPorch(c,f,north){
  const u=north?6.178:6.692;
  const a=north?3.01:4.186,b=north?10.935:9.834;
  const eave=north?3.077:2.908,run=north?3.07:2.331;
  const cover=paint('#63594e'),wood=paint('#614635');
  light(c,f,north?1.773:1.562,1.63,1.293,1.55,2,1,trim,.028,true);
  light(c,f,north?9.337:9.253,1.642,1.306,1.547,2,5,trim,.028,true);
  light(c,f,north?1.786:9.83,4.54,1.365,1.578,2,6,trim,.027);
  const white=north?trim:paint('#9d8776');
  for(const x of north?[6.31,9.78]:[1.765,5.166]){
    light(c,f,x,4.49,3.252,1.64,north?4:5,2,white,.02,!north);
    if(north)plane(c.b,f,x-1.622,x+1.622,3.626,4.455,.041,paint('#c9cac0'));
  }
  threshold(c,f,u,north?.821:.689,1.209,'#47322a',north?1.139:.625,1.818,true);
  rake(c,f,a-.145,b+.163,3.621,eave,-.024,run,cover);
  for(const x of [a,b]){
    block(c.b,f,x-.071,x+.071,-.375,eave+.1,run-.239,run-.11,wood);
    block(c.b,f,x-.063,x+.063,.28,3.59,.218,.345,wood);
    block(c.b,f,x-.044,x+.044,.42,1.467,.239,run*.532,paint(weathered));
  }
  for(const [left,right]of [[a,u-1.103],[u+1.103,b]]){
    block(c.b,f,left,right,.36,1.458,.241,run*.54,paint(weathered));
    contact(c,f,left,right,.241,run*.54);
    block(c.b,f,left+.04,right-.04,-.308,.368,.322,run*.54-.126,paint('#615548'));
    block(c.b,f,left-.055,right+.038,1.431,1.5,run*.54-.136,run*.54+.125,wood);
    boards(c,f,left,right,.368,1.448,weathered,run*.54+.017);
    if(north){
      light(c,f,(left+right)/2,1.496,right-left-.072,1.735,3,1,paint('#8f8174'),run*.54,true);
      block(c.b,f,left,right,3.114,3.311,.228,run*.54,wood);
    }
  }
  const p=(x,d)=>place(f,x,d);
  path(c,north?[p(u,1.928),p(u,4.035),p(12.108,4.428),p(18.44,4.854)]
               :[p(u,1.72),p(u,2.21),p(.264,2.31),p(-3.167,3.04)],1.128);
  light(c,f,f.length*.5,7.092,1.205,.958,3,0,paint('#8f8273'),.014,true);
}

export function matrosova(c,ring,Y){
  const top=6.714,roof='#82776a',fs=solid(c,ring,Y,top,dark,'b',.637,'#928a7b');
  gable(c,ring,Y,top,3.424,roof,weathered,1,0,.483);
  for(const f of fs){
    const L=f.length;
    for(const [lo,hi,col]of [[.639,1.627,'#53473f'],[3.138,3.693,'#725339'],[3.693,4.552,'#896747'],[6.05,6.708,'#72492d']]){
      plane(c.b,f,0,L,lo,hi,.006,paint(col));
      boards(c,f,0,L,lo,hi,col,.021,.137);
    }
    for(const y of [.636,1.612,3.142,3.665,4.541,6.07,6.619]){
      block(c.b,f,-.05,L+.055,y-.065,y+.025,-.056,.078,paint(y<1?'#817264':'#4f382d'));
    }
    for(const x of [.02,L-.02])block(c.b,f,x-.064,x+.064,.67,top,.012,.096,paint('#57402f'));
  }
  for(const i of [1,3]){
    const f=fs[i],L=f.length;
    herringbone(c,f,.04,L-.04,1.656,3.131);
    herringbone(c,f,2.808,L-2.824,4.552,6.04);
    for(const [j,v]of [.226,.379,.621,.774].entries()){
      for(const y of [1.625,4.5])light(c,f,v*L,y,1.52,1.557,2,j+(i===1?2:0),trim,.033);
    }
    for(const k of [0,1]){
      const x=k?L-1.528:1.545;
      const white=(i===1)!==Boolean(k);
      light(c,f,x,4.53,2.736,1.604,white?3:5,2,white?trim:paint('#90684a'),.033,!white);
      if(white){
        plane(c.b,f,x-1.381,x+1.381,3.739,4.48,.042,paint('#c7c8be'));
        for(const t of [x-.456,x+.456])plane(c.b,f,t-.028,t+.028,3.739,4.48,.052,trim);
      }
    }
    if(i===1){
      cross(c,f,L*.5,3.521,7.196,1.775,-.595,-4.23,roof,pine);
      block(c.b,f,L*.5-1.66,L*.5+1.66,6.718,7.229,-1.149,-.729,paint(weathered));
      light(c,f,L*.5,7.222,1.47,.806,4,1,paint('#937962'),-.711,true);
      rake(c,f,L*.5-1.75,L*.5+1.75,7.262,6.667,-.524,.489,'#79594a');
      plaque(c,f,1.04,3.402,.109,'2-й пер. Матросова 8',1.631,.25,'#286449');
    }
  }
  endPorch(c,fs[0],true);
  endPorch(c,fs[2],false);
  const f=fs[1],p=(x,d)=>place(f,x,d);
  pickets(c,[p(-.87,.38),p(-.87,3.937),p(8.7,3.88),p(19.45,3.321),p(19.491,.168)],.912,'#887d66');
  c.detail(n=>{
    for(const x of [2.739,10.548,16.589]){
      const d=x<8.7?3.891:3.88-(x-8.7)*.052;
      beam(n,f.point(x,.04,d+.354),f.point(x+.43,.935,d),.079,.091,paint('#93816b'));
    }
  });
}

