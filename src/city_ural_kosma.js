// Переулок З. Космодемьянской. Оба вида на серые блоки в 2013 году
// относятся к № 5. Арка и светлая штукатурка № 3 видны дальше по переулку.
import {block,plane,wallFrame} from './architecture.js';
import {beam} from './plant.js';
import {paint,tone,metal,light,steps,drain,solid,levels,frames,plaque,surface,atHeight} from './newtown_forms.js';
import {point,rel,rect,slab,face,occupy,mat,track,wallLamp,panelDoor,courses,garage,pitched,corrugated,bush} from './city_ural_site.js';

const wrought=paint('#3b3836'),postBrick='#b16b4d';

function archway(c,f,u,y,d){
  const r=.764,width=.32,spring=y+2.04,fall=d-.32;
  for(const side of [-1,1]){
    const x=u+side*(r+width/2);
    slab(c,f,x-width/2,x+width/2,y-.83,spring,fall,d,postBrick);
    surface(c.brick,f,x-width/2,x+width/2,y-.83,spring,d+.012,postBrick);
    slab(c,f,x-.195,x+.195,spring-.099,spring+.023,fall-.039,d+.039,'#a95f42');
    occupy(c,rect(f,x-.153,x+.153,fall,d));
  }
  const at=(i,R,v)=>f.point(u+R*Math.cos(i*Math.PI/16),spring+.53*R*Math.sin(i*Math.PI/16),v);
  for(let i=0;i<16;i++){
    const p=(radius,depth)=>[at(i,radius,depth),at(i+1,radius,depth)];
    const [a,b]=p(r,d),[q,h]=p(r+width,d),[a1,b1]=p(r,fall),[q1,h1]=p(r+width,fall);
    const ink=tone(postBrick,[1,.89,.96,1.08][i%4]);
    c.b.quad(a,b,h,q,ink);c.b.quad(a1,b1,h1,q1,ink);
    c.b.quad(a,b,b1,a1,tone(ink,.76));c.b.quad(q,h,h1,q1,ink);
    const [topL,topR]=p(r+width+.066,d+.068),[backL,backR]=p(r+width+.066,-.02);
    c.b.quad(topL,topR,backR,backL,paint('#8e989c'));
    beam(c.b,topL,topR,.058,.052,metal);
  }
  for(const sign of [-1,1])beam(c.b,f.point(u+sign*1.07,spring,.026),f.point(u+sign*1.07,spring,d),.069,.142,metal);
}

function ironGarden(c,f,l,r,d){
  const n=Math.ceil((r-l)/2.73),count=Math.ceil((r-l)/.218),step=(r-l)/count;
  for(let i=0;i<=n;i++){
    const u=l+(r-l)*i/n,y=rel(c,f,u,d);
    slab(c,f,u-.133,u+.133,y-.14,y+1.52,d-.134,d+.134,postBrick);
    surface(c.brick,f,u-.133,u+.133,y-.14,y+1.52,d+.145,postBrick);
    slab(c,f,u-.167,u+.167,y+1.39,y+1.45,d-.162,d+.162,'#95533b');
    const cap=f.point(u,y+1.63,d);
    const corners=[[.153,.153],[.153,-.153],[-.153,-.153],[-.153,.153]].map(([a,b])=>f.point(u+a,y+1.52,d+b));
    for(let k=0;k<4;k++)c.b.face(corners[k],corners[(k+1)%4],cap,paint('#95513e'));
    if(i===n)continue;
    const a=u+(r-l)/n,t=rel(c,f,a,d);
    slab(c,f,u,a,Math.min(t,y)-.14,Math.max(t,y)+.13,d-.083,d+.083,'#978e80');
    for(const h of [.19,1.13])beam(c.b,f.point(u,y+h,d),f.point(a,t+h,d),.032,.033,wrought);
  }
  for(let i=0;i<count;i++){
    const u=l+i*step,y=rel(c,f,u,d);
    face(c,f,u-.014,u+.014,y+.104,y+1.35,d,wrought);
    c.detail(b=>{
      const p=(u,v)=>f.point(u,v+y,d);
      const v=u+step/2;
      for(const h of [1.13,...(i%2?[]:[.34])]){
        const offset=h>1?.111:-.083;
        for(const du of [-1,1]){
          const a=p(v+du*step/2,h),q=p(v+du*step*.34,h+offset*.78),e=p(v,h+offset);
          b.quad(a,q,[q[0],q[1]+.022,q[2]],[a[0],a[1]+.022,a[2]],wrought);
          b.quad(q,e,[e[0],e[1]+.022,e[2]],[q[0],q[1]+.022,q[2]],wrought);
        }
      }
    });
  }
}

export function pinkHouse(c,r){
  const Y=levels(c.at,r).hi-.18,walls='#dfbdb1',eave=3.19;
  const fs=solid(c,r,Y,eave,walls,'plaster',.28,'#91837e'),f=fs[2],L=f.length;
  // The rear of the house steps back on the right. The pale pitched roof
  // covers the main run and a shorter, lower sheet covers the rear projection.
  const rear=wallFrame(r[4],point(f,0,-15.59),Y);
  pitched(c,f,rear,eave,[[0,eave],[L*.532,6.95],[L,eave]],'#9ca5a5',walls,
    {barge:'#656c69',back:.19,front:.46});
  const tail=[r[5],r[0],r[1],point(f,0,-15.59)];
  c.b.quad(...tail.map((p,i)=>atHeight(p,Y+(i===0||i===3?3.7:3.23))),paint('#939b9e'));
  for(const [i,j]of [[0,1],[3,2]]){
    c.b.face(atHeight(tail[i],Y+eave),atHeight(tail[i],Y+3.71),atHeight(tail[j],Y+3.235),paint(walls));
    beam(c.b,atHeight(tail[i],Y+3.71),atHeight(tail[j],Y+3.24),.107,.124,metal);
  }
  slab(c,f,3.14,3.61,4.36,6.14,-11.27,-10.76,'#956f5d');
  slab(c,f,3.09,3.67,6.04,6.16,-11.33,-10.7,'#756964');
  for(const [x,k]of [[9.16,2],[13.24,5]])light(c,f,x,1.04,1.58,1.38,2,k);
  light(c,f,10.21,3.76,2.21,1.31,3,4);
  for(const u of [3.54,10.72])light(c,fs[3],u,1.07,1.41,1.37,2,4);
  light(c,fs[4],3.06,1.07,1.48,1.34,2,1);
  light(c,fs[0],5.41,1.19,1.05,1.1,2,2);
  for(const i of [1,3])drain(c,fs[i],.32,.03,eave);
  garage(c,f,2.68,.105,3.71,2.54,'#393b47');
  mat(c,rect(f,.12,5.04,.077,3.52),'#9c9183',.074,1.32);
  const u=6.21;
  panelDoor(c,f,u,.214,1.08,2.087,.012,'#432f2b');
  steps(c,f,u,.214,1.38,0,1.57);
  archway(c,f,u,.214,1.88);
  wallLamp(c,f,u-.83,1.82);
  plaque(c,f,15.52,2.46,.091,'КОСМОДЕМЬЯНСКОЙ 3',1.59,.323,'#57403b');
  ironGarden(c,f,7.41,16.61,1.75);
  ironGarden(c,fs[3],-1.729,.025,.116);
  for(const [u,d,h]of [[8,1,1.09],[10.41,.91,.84],[11.57,.71,.61],[14.97,.8,1.62],[15.91,1.19,.98]])
    bush(c,point(f,u,d),.42,h,'#53703b');
  c.detail(b=>{
    for(let i=0;i<15;i++){
      const u=8.25+(i%7)*1.032+.16*Math.sin(i),d=1.47-(i%3)*.219,y=rel(c,f,u,d);
      const p=f.point(u,y+.42+(i%5)*.067,d);
      beam(b,f.point(u,y-.03,d),p,.024,.022,paint('#4d702d'));
      block(b,f,u-.048,u+.048,p[1]-Y,p[1]-Y+.055,d-.052,d+.052,paint(i%3?'#ae3f55':'#e5a647'));
    }
  });
}

// Solid wall segments carry the masonry around actual voids. There is no lid
// on the box, so the sky and interior partition are visible through the openings.
function unfinished(c,f,top,openings,col='#bcbfb5'){
  function wall(a,r,lo,hi){
    if(r-a<.012||hi-lo<.012)return;
    slab(c,f,a,r,lo,hi,-.312,0,col);
    surface(c.stone,f,a,r,lo,hi,.009,col,4.91,4.15);
    courses(c,f,a,r,lo,hi,.021,col,.618,.256);
    face(c,f,a,r,lo,hi,-.319,tone(col,.46));
  }
  let prev=0;
  for(const [a,r,sill,cap]of openings){
    wall(prev,a,.086,top);wall(a,r,.086,sill);wall(a,r,cap,top);
    slab(c,f,a-.143,r+.143,cap,cap+.151,-.319,.027,'#aaa69b');
    prev=r;
  }
  wall(prev,f.length,.086,top);
  slab(c,f,0,f.length,top-.058,top,-.334,.014,'#b5b9ae');
}

function brickPile(c,f){
  const u=1.13,d=12.21,y=rel(c,f,u,d);
  const at=(u,d,h)=>f.point(u,rel(c,f,u,d)+h,d);
  const outline=[[u-2.63,d-.49],[u-1.54,d-1.69],[u+1.96,d-1.31],[u+2.83,d+.81],[u+1.82,d+2.05],[u-2.04,d+1.92]];
  const cap=f.point(u,y+.91,d),cover=f.point(u+.41,y+.73,d+.94);
  for(let i=0;i<6;i++){
    const a=outline[i],b=outline[(i+1)%6];
    c.b.face(at(...a,-.08),at(...b,-.08),cap,paint(i>2?'#dfd9c8':'#a95f41'));
    if(i<2)continue;
    c.b.face(at(...a,.066),at(...b,.043),cover,paint(i%2?'#d6d3c4':'#efe8d9'));
    beam(c.b,cover,at(...a,.054),.068,.056,paint('#bdb9b0'));
  }
  occupy(c,outline.map(([a,b])=>point(f,a,b)));
  c.detail(b=>{
    for(let i=0;i<69;i++){
      const a=u+Math.sin(i*2.34)*(1.83+.114*Math.sin(i*7)),q=d-.163+.617*Math.cos(i*3.18);
      const t=y+.86-Math.abs(a-u)*.237-Math.abs(q-d)*.31;
      const brick=wallFrame(point(f,a-.12,q+.13*Math.cos(i)),point(f,a+.12,q-.13*Math.cos(i)),0);
      const h=f.point(0,t,0)[1];
      block(b,brick,0,brick.length,h,h+.114,-.065,.065,paint(['#c37552','#b95d3c','#b27159','#e08f55'][i%4]));
    }
  });
}

export function greyShell(c,r){
  const Y=levels(c.at,r).hi,fs=frames(r,Y),f=fs[2],L=f.length;
  const top=4.23;
  for(const w of fs)surface(c.stone,w,0,w.length,-1.54,.087,0,'#8b8277');
  c.polygon(c.b,[r],Y+.084,paint('#766a5c'));
  unfinished(c,f,top,[[1.49,3.37,1.136,2.84],[5.18,6.41,1.131,2.84],[8.43,9.43,.1,2.57]]);
  unfinished(c,fs[0],top,[]);unfinished(c,fs[1],top,[[1.06,2.33,1.34,2.75]]);
  unfinished(c,fs[3],top,[]);
  unfinished(c,fs[4],top,[[2.04,3.51,1.29,2.73],[6.07,7.48,1.29,2.73]]);
  // The warm red partition is visible behind the second opening.
  slab(c,f,.294,7.43,.078,3.64,-4.61,-4.32,'#a56346');
  surface(c.brick,f,.294,7.43,.081,3.64,-4.301,'#774534');
  c.brick.face(f.point(4.571,.084,-4.286),f.point(7.426,.084,-4.286),f.point(7.426,3.289,-4.286),
    paint('#b66943'),[[0,0],[1.373,0],[1.373,1.669]]);
  surface(c.brick,f,7.21,7.46,.084,3.631,-3.822,'#774534');
  slab(c,f,7.21,7.46,.081,3.64,-10.7,-3.84,'#ac7357');
  panelDoor(c,f,8.93,.15,1,2.36,.027,'#dedfd8');
  slab(c,f,8.27,L,2.56,2.72,-.06,.138,'#355695');
  steps(c,f,8.93,.15,1.36,0,.81);

  const wing=rect(fs[3],0,fs[3].length,0,5.15);
  occupy(c,wing);
  const garageWall='#998c76',g=solid(c,wing,Y,5.19,garageWall,'stone',-.04,'#81776a');
  const w=g[3];
  pitched(c,w,g[1],5.19,[[0,5.98],[w.length,5.19]],'#603f35',garageWall,
    {right:.1,back:.23,left:.42,front:.47,mat:'stone',barge:'#54352e'});
  for(const i of [0,1,3]){
    const side=g[i];
    courses(c,side,0,side.length,.03,5.18,.012,garageWall,.525,.227);
    surface(c.brick,side,0,side.length,2.97,3.093,.028,'#a36243');
  }
  // The low wall to the left continues behind the red fence.
  for(const x of [2.32,4.66,8.37])light(c,g[0],x,.98,1.16,1.33,2,2,'#8e7760');
  garage(c,w,2.53,-.186,3.36,2.45,'#573d33',true);
  light(c,w,2.46,3.64,1.43,1.39,2,1);
  slab(c,w,.716,4.31,2.312,2.72,.223,.615,'#684338');
  c.detail(b=>{
    for(let u=.78;u<4.29;u+=.204)plane(b,w,u,u+.043,2.317,2.711,.632,paint('#422923'));
    for(const u of [.82,4.16])beam(b,w.point(u,2.63,.342),w.point(u,2.66,0),.093,.117,metal);
  });
  // The red sheet fence has a double vehicle opening and a pedestrian wicket.
  const red='#923e34';
  corrugated(c,[1275.5,1907.9],[1277.63,1906.36],1.68,red);
  corrugated(c,[1282.83,1902.57],[1297.1,1892.2],1.68,red);
  corrugated(c,[1277.63,1906.36],point(f,14.49,4.17),1.64,red);
  corrugated(c,[1282.83,1902.57],point(f,8.09,6.09),1.62,red);
  const drive='#ad9c7e';
  for(const a of [11.58,13.19]){
    track(c,point(f,a,.174),point(f,a,6.71),.433,drive,.075);
    track(c,point(f,a,6.71),point(f,a+2.76,17.9),.418,drive,.077);
  }
  track(c,point(f,8.94,1.16),point(f,8.98,8.77),.82,'#b6a689',.07);
  brickPile(c,f);
  for(const p of [[-6.5,8.22],[-7.1,9.8],[-4.8,9.97]])bush(c,point(f,...p),.71,1.16,'#687a38');
}
