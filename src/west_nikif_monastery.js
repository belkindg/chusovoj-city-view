// Красная Горка. Вход со стороны северной поляны и монастырский двор.
// Галерея, ворота, кельи https://sobory.ru/article/?object=16186
// Симеоновская часовня https://sobory.ru/article/?object=48742
// Общий вид https://визитчусовой.рф/chusovskiegorodki
// Источник в Заболотье https://yandex.ru/maps/org/229634869613/ (деревянный настил).
import {block,plane} from './architecture.js';
import {beam,shell} from './plant.js';
import {col,chimney,skin,steps,window} from './ne_pol_houses.js';
import {arch,body,cross,door,flower,grid,ivory,logEnds,metal,oak,onion,paper,rail,
  roof,roundel,site,slate,stone,tent,timber,volume,zinc} from './west_nikif_shapes.js';

const bark=col('#6e5140'),windowFrame=col('#6a5242'),cloud=col('#98a9b5'),
  lightLog=col('#906f53'),deepLog=col('#5c4030'),archWhite=col('#f3eede'),
  veranda=col('#8f5534'),red=col('#a64f36');

function logWindow(c,f,u,y,w,h,trim=windowFrame,divisions=3){
  window(c,f,u,y,w,h,Math.round((w+h+u)*53),{sashes:divisions,trim,civic:true});
  for(const a of [1/3,2/3])
    plane(c.detail,f,u-w*.5,u+w*.5,y+h*a-.026,y+h*a+.026,.103,trim);
}
function carvedEaves(c,f,h,d,len=f.length) {
  block(c.detail,f,-.258,len+.258,h-.113,h,-.033,d,deepLog);
  const n=Math.floor(len/.175);
  for(let i=0;i<n;i++){
    const a=i*len/n,b=(i+1)*len/n;
    c.fine.face(f.point(a,h-.109,d),f.point(b,h-.109,d),f.point((a+b)/2,h-.181,d),oak);
  }
}

function simeon(c,b){
  const s=site(c,b),{w,d,p}=s,v=d*.5;
  const prayer=[w-7.82,w,0,d],wing=[0,w-7.826,.458,d-.458];
  const high=body(s,prayer,4.04,'#856653','log',.179,stone);
  const low=body(s,wing,3.183,'#816453','log',.179,stone,[1]);
  logEnds(c,high,.19,4.079,.128,bark,'#c2a184');
  logEnds(c,low,.19,3.191,.128,bark,'#bc9a7f');
  for(const i of [0,2]){
    const f=high[i],g=low[i];
    for(const a of [.296,.704])logWindow(c,f,f.length*a,1.095,1.46,1.591);
    for(const a of [.259,.733])logWindow(c,g,g.length*a,.564,1.453,1.524);
    const x=g.length*.5;
    block(c.detail,g,x-.111,x+.111,.184,3.194,.012,.217,oak);
    for(let y=.328;y<3.16;y+=.251)roundel(c.fine,g,x,y,.225,.121,'#b39476',7);
    carvedEaves(c,f,3.974,.517);
    carvedEaves(c,g,3.101,.376);
  }
  logWindow(c,high[1],v,1.084,1.321,1.61);
  door(c,low[3],v-.458,.257,1.372,2.063,deepLog,lightLog);
  steps(c,low[3],v-.458,.259,1.775,1.33,{landing:.792,edge:'#ad865e'});
  tent(s,w-3.91,v,8.924,d+1.11,4.063,5.163,cloud,.09);
  onion(s,w-3.91,v,5.14,.671,cloud,1.01);
  const [a,q]=s.q(w-3.91,v);
  for(let ring=0;ring<2;ring++){
    for(let j=0;j<9;j++){
      const alpha=2*Math.PI*(j+ring*.47)/9;
      const x=a+Math.cos(alpha)*.66,z=q+Math.sin(alpha)*.66;
      shell(c.fine,x,z,s.y+5.497+ring*.302,s.y+5.562+ring*.302,.036,.029,col('#e5b559'),5);
    }
  }
  roof(s,wing,3.17,.728,'#838a8a',{hip:1.3,over:.457,seam:.899,fascia:deepLog});
  // A low drum with a small vent and a separate zinc-clad tent.
  const center=3.186;
  const top=body(s,[1.685,4.687,v-1.525,v+1.525],4.785,bark,'log',3.322,null);
  logEnds(c,top,3.491,4.844,.122,oak,'#b29278');
  for(const f of top){
    const u=f.length/2;
    block(c.detail,f,u-.345,u+.345,4.177,4.527,.013,.056,lightLog);
    plane(c.detail,f,u-.287,u+.287,4.25,4.462,.063,metal);
    plane(c.fine,f,u-.026,u+.026,4.24,4.469,.087,timber);
    carvedEaves(c,f,4.749,.391);
  }
  tent(s,center,v,3.914,3.914,4.761,7.039,slate,.162);
  onion(s,center,v,7.037,.373,cloud,.487);
  for(const [x,y]of [[5.31,4.48],[7.89,4.139],[w-7.13,5.171]]){
    const box=[x-.184,x+.184,v-.547,v-.179];
    body(s,box,y,'#914d3d','brick',3.738,null);
    volume(s,[box[0]-.039,box[1]+.039,box[2]-.039,box[3]+.039],y-.144,y-.032,'#794338',c.detail);
    volume(s,[x-.085,x+.085,v-.433,v-.296],y-.015,y+.225,metal,c.detail);
  }
}

function timberGate(c,b){
  const s=site(c,b),{w,d}=s,m=w/2,n=d/2,mid=[m-1.644,m+1.644,.155,d-.155];
  for(const [a,r]of [[0,m-1.644],[m+1.644,w]]){
    const wing=[a,r,.134,d-.134];
    const fs=body(s,wing,2.593,'#76533e','log',.128,stone);
    logEnds(c,fs,.129,2.598,.114,deepLog,'#946847');
    for(const i of [0,2])logWindow(c,fs[i],(r-a)*.5,1.232,.642,.701);
    for(let i=1;i<3;i++)logWindow(c,fs[a===0?3:1],2.206*i,1.177,.697,.753);
    roof(s,wing,2.582,1.143,'#705847',{over:.399,gable:bark,seam:.459,fascia:deepLog});
    chimney(c,fs[0],a===0?.898:r-a-.953,3.09,-2.686,.996,'#844333');
  }
  // The lattice gate is see-through. Recessed boards and a full-height
  // passage separate the two rooms, beneath an upper log storey.
  volume(s,mid,2.524,2.661,bark);
  const front=s.fs(mid)[0];
  for(let j=0;j<=11;j++){
    const u=front.length*j/11;
    block(c.detail,front,u-.028,u+.028,.064,2.55,-.033,.043,lightLog);
  }
  for(let i=0;i<=9;i++){
    const y=.047+i*.274;
    block(c.detail,front,0,front.length,y,y+.052,-.038,.031,lightLog);
    for(let j=0;j<=11;j++){
      const u=front.length*j/11;
      c.fine.quad(front.point(u-.104,y+.026,.048),front.point(u,y-.058,.048),
        front.point(u+.104,y+.026,.048),front.point(u,y+.112,.048),bark);
    }
  }
  block(c.detail,front,m-3.559,m-3.431,.039,2.56,-.081,.073,oak);
  const room=[m-2.962,m+2.962,.497,d-.497];
  const fs=body(s,room,4.931,'#714b38','log',2.639,null);
  logEnds(c,fs,2.638,4.941,.104,deepLog,'#8e6247');
  for(const f of fs){
    for(const u of [f.length*.315,f.length*.685])logWindow(c,f,u,3.591,.668,.698);
    carvedEaves(c,f,4.891,.473);
  }
  tent(s,m,n,7.413,d+.426,4.944,6.324,'#675345',.093);
  onion(s,m,n,6.251,.644,'#584639',1.416,0);
  for(const [y,r]of [[6.631,.547],[6.804,.645],[6.944,.629],[7.089,.547],[7.224,.436]]){
    const [x,z]=s.q(m,n);
    shell(c.detail,x,z,s.y+y,s.y+y+.033,r+.042,r+.036,oak,12);
  }
}

function gallery(c,b){
  const s=site(c,b),{w,d,p}=s;
  const colour='#dfc29e';
  const rear=body(s,[0,w,0,d-2.255],6.566,colour,'plaster',.33,stone);
  const wall=rear[0],rooms=rear[2],front=s.fs(s.dims)[2];
  // Broad roof and the four projecting white flues on the outside wall.
  roof(s,s.dims,6.537,2.106,b.roof,{hip:3.691,over:.552,material:'metal',fascia:'#723d30'});
  for(const u of [3.94,12.39,23.032,32.461]){
    block(c.b,wall,u-.354,u+.354,s.bottom,7.14,.021,.471,ivory);
    block(c.b,wall,u-.414,u+.414,6.998,7.288,.015,.521,paper);
    block(c.detail,wall,u-.437,u+.437,7.286,7.337,.004,.554,tinGrey);
  }
  for(let i=0;i<11;i++){
    const u=1.176+i*3.532;
    block(c.detail,wall,u-.176,u+.176,1.76,2.22,0,.068,ivory);
    plane(c.detail,wall,u-.134,u+.134,1.809,2.163,.081,metal);
  }
  for(const f of [rear[1],rear[3]]){
    for(const u of [1.429,3.765])for(const h of [1.191,4.308])
      window(c,f,u,h,.896,1.477,h*14+u,{sashes:2,trim:ivory});
  }
  volume(s,[.01,w-.01,d-2.315,d+.068],.011,.427,'#a48a68');
  volume(s,[.01,w-.01,d-2.318,d+.04],3.397,3.574,veranda);
  volume(s,[.011,w-.011,d-2.316,d+.06],6.366,6.509,deepLog);
  // White arches below and flat wooden balusters above, facing the yard.
  const bays=10,step=w/bays;
  for(let i=0;i<bays;i++){
    const u=step*(i+.5),color=i>7?'#ab7558':archWhite;
    arch(c,front,u,step-.515,1.546,1.538,3.48,.414,color,ivory,0,.066);
    for(const y of [.471,3.617]){
      door(c,rooms,u+.717,y,.824,2.071,i%3===0?'#4f3830':'#644636','#cda982');
      window(c,rooms,u-.832,y+.891,.891,1.177,5*i+y,{sashes:2,trim:ivory});
    }
    block(c.detail,front,u-step/2,u+step/2,4.485,4.555,-.193,.052,veranda);
    for(let j=1;j<15;j++){
      const x=u-step/2+step*j/15;
      block(c.detail,front,x-.041,x+.041,3.581,4.481,-.126,-.026,veranda);
    }
    for(const j of i%2===0?[0,1]:[1]){
      const k=u+(j?-.853:.75),pt=front.point(k,4.606,.146);
      const paint=['#d84a58','#c5508c','#8251b9','#f9e5d4'][(i+j)%4];
      flower(c,pt[0],pt[2],pt[1]-.184,.268,paint,'#805442');
      for(let l=0;l<4;l++){
        const root=front.point(k-.155+l*.105,4.646,.291);
        const end=front.point(k-.214+l*.146,4.28+(l%2)*.122,.344);
        beam(c.fine,root,end,.088,.084,col('#598044'));
        shell(c.fine,end[0],end[2],end[1]-.028,end[1]+.155,.055,.089,col(paint),6);
      }
    }
  }
  for(let j=0;j<=bays;j++){
    const u=step*j;
    block(c.b,front,u-.262,u+.262,.295,3.491,-.422,.004,j>=8?col('#a27254'):archWhite);
    block(c.detail,front,u-.322,u+.322,1.402,1.519,-.472,.078,ivory);
    block(c.b,front,u-.103,u+.103,3.521,6.424,-.188,.017,deepLog);
  }
  for(const u of [1.64,3.89,7.51,11.492,15.048,23.362,25.861]){
    const pos=front.point(u,.457,-.672);
    flower(c,pos[0],pos[2],pos[1],.379,'#cf636f','#9c6548');
  }
  for(const u of [3.6,14.91,29.97])steps(c,front,u,.435,2.34,1.128,{landing:.424});
}
const tinGrey=col('#91918a');

function oldHouse(c,b){
  const s=site(c,b),{w,d}=s;
  const main=[0,w,1.837,d];
  const fs=body(s,main,5.786,'#9e623e','boards',2.48,null);
  const lower=body(s,main,2.506,'#eee7d9','brick',.243,stone);
  roof(s,main,5.767,1.993,b.roof,{hip:2.419,over:.384,fascia:oak});
  for(const i of [1,3]){
    const f=fs[i];
    for(const x of [1.054,3.058,4.996])window(c,f,x,3.18,.849,1.407,x+52,{sashes:2,trim:ivory,carved:true});
    for(const x of [1.054,3.181])window(c,f,x,.923,.832,1.01,x+19,{trim:ivory});
  }
  const f=fs[2];
  for(const x of [1.592,3.844,7.433,9.611])window(c,f,x,3.318,.901,1.529,x+14,{trim:'#e7c7a3',carved:true});
  window(c,f,2.152,.888,1.88,1.03,95,{sashes:5,trim:ivory});
  window(c,f,8.689,.921,.694,.962,38,{sashes:2,trim:ivory});
  door(c,f,5.592,2.657,1.248,2.065,oak,'#b78a62',.038,true);
  block(c.detail,f,4.28,6.917,2.568,2.673,-.099,.762,oak);
  for(const h of [2.74,3.139,3.538])block(c.detail,f,4.25,6.937,h,h+.074,.707,.772,deepLog);
  for(let j=0;j<9;j++){
    const u=4.328+j*.318;
    block(c.detail,f,u-.048,u+.048,2.643,3.601,.687,.789,oak);
    for(const y of [2.93,3.361])roundel(c.fine,f,u,y,.807,.091,veranda,6);
  }
  const wing=[.309,w-.193,0,1.872];
  const ext=body(s,wing,4.784,'#986545','boards',.245,stone,[2]);
  roof(s,wing,4.766,.78,'#87594b',{over:.316,fascia:deepLog});
  door(c,ext[1],.972,.211,.92,1.91,deepLog,timber);
  for(const u of [1.861,4.719,8.412])logWindow(c,ext[0],u,3.19,1.318,.788,ivory,4);
  chimney(c,f,2.847,6.652,-2.797,1.816,'#955138');
}

function spring(c,b) {
  // Low riverside structure at the bend of the Usolka. Roof length from
  // the aerial survey. Single-storey timber elevations are approximate.
  const s=site(c,b),{w,d,p}=s;
  const ranges=[[0,w*.397],[w*.56,w]];
  for(const [i,[a,e]]of ranges.entries()){
    const fs=body(s,[a,e,0,d],2.576,b.wall,'log',.237,stone);
    logEnds(c,fs,.238,2.58,.103,oak,'#c8b89e');
    door(c,fs[0],i?.985:e-a-1.122,.241,.956,1.874,'#6b523d',lightLog);
    steps(c,fs[0],i?.985:e-a-1.122,.238,1.362,1.29,{landing:.665});
    window(c,fs[0],i?3.556:1.497,1.438,.651,.476,i,{trim:ivory});
  }
  roof(s,s.dims,2.582,1.117,b.roof,{over:.374,fascia:oak,gable:lightLog,seam:.482});
  volume(s,[w*.375,w*.589,0,d],-.117,.168,bark,c.detail);
  for(const x of [w*.413,w*.54]){
    for(const v of [.093,d-.138])beam(c.detail,p(x,v,.153),p(x,v,2.578),.106,.122,oak);
  }
  cross(s,w*.456,d*.5,3.686,.553,metal,0);
}

// Paired log rooms on the edge of the birch grove near Zabolotye.
function kazan(c,b){
  const s=site(c,b),{w,d}=s;
  const high=b.height,large=b.custom==='font';
  const fs=body(s,s.dims,high,large?'#9c8270':'#927765','log',.154,'#635142');
  logEnds(c,fs,.16,high,.108,'#725641','#deceb6');
  for(const f of fs){
    for(let y=.347;y<high;y+=.216)plane(c.fine,f,.217,f.length-.216,y,y+.012,.019,col('#735745'));
  }
  const f=fs[b.front];
  door(c,f,f.length*.46,.179,.941,1.826,large?'#59707a':'#66513c',lightLog);
  if(!large){
    const top=fs[0],u=top.length*.45;
    block(c.detail,top,u-.559,u+.559,1.02,1.911,.018,.093,deepLog);
    plane(c.detail,top,u-.496,u+.496,1.107,1.847,.112,col('#6c3632'));
    roundel(c.detail,top,u,1.582,.124,.186,col('#cca766'),12);
    roundel(c.detail,top,u,1.534,.136,.121,col('#a77555'),10);
  }
  const peak=high+1.167;
  tent(s,w*.5,d*.5,w+.931,d+.937,high+.061,peak,cloud,.12,5,zinc);
  tent(s,w*.5,d*.5,w*.133,d*.133,peak-.016,peak+1.067,slate,.234);
  cross(s,w*.5,d*.5,peak+1.047,.554,metal,0);
}

function boardwalk(c){
  const x=-37132.54,z=13864.83;
  const s=grid(c,x,z,-30,c.at(x,z));
  const height=(u,v)=>Math.max(.09,s.level(u,v)+.097);
  const p=(u,v)=>s.p(u,v,height(u,v));
  function deck(a,b,n,t){
    const count=Math.ceil((t-n)/.146);
    for(let i=0;i<count;i++){
      const v=n+(t-n)*i/count,w=n+(t-n)*(i+1)/count-.007;
      c.detail.quad(p(a,v),p(b,v),p(b,w),p(a,w),col(['#b99b7e','#b89b82','#b49376'][i%3]));
    }
    for(const u of [a,b]){
      for(let v=n;v<t;v+=1.37){
        const end=Math.min(t,v+1.37);
        beam(c.detail,p(u,v),p(u,end),.075,.101,oak);
      }
    }
  }
  deck(2.326,5.543,-3.631,5.213);
  deck(-1.881,2.319,2.395,5.21);
  deck(-1.941,2.31,-3.628,-2.39);
  rail(c,p(2.32,-2.417),p(2.32,-3.613),.78,ivory,true,.088);
  rail(c,p(-1.891,2.418),p(-1.891,5.209),.887,ivory,true,.087);
  rail(c,p(2.335,2.451),p(2.335,5.139),.833,ivory,true,.092);
  const y=height(2.79,-1.269);
  for(const v of [-2.04,-.509]){
    beam(c.detail,s.p(2.747,v,y-.061),s.p(2.747,v,y+.469),.063,.082,metal);
  }
  volume(s,[2.535,2.959,-2.21,-.31],y+.435,y+.492,lightLog,c.detail);
}
export const monastery={simeon,timberGate,gallery,oldHouse,spring,kazan,font:kazan};
export {boardwalk};
