// The footprints include the canopies over the two stops. The roof follows
// the full outline, the collision contour follows the recessed wall below it.
import { block, plane } from './architecture.js';
import { beam } from './plant.js';
import { paint, tone, frames, solid, levels, flat, pad, drain, metal, zinc, trim, shadow, xz, steps } from './newtown_forms.js';
import { entry, light, board, unit, sideRamp } from './newtown_shops.js';
import { gate } from './newtown_garages.js';
import { flowerStrip } from './newtown_shops_details.js';
import { letters, marketLogo } from './newtown_shops_signs.js';

const white=paint('#efeee7'),iron=paint('#494841'),blue=paint('#2e3f81'),green=paint('#35663d');
const foot=(f,x,z)=>xz(f.point(x,0,z));
function level(c,f,x,d){
  const [a,y,b]=f.point(x,0,d);
  return c.at(a,b)-y;
}
function bench(c,f,l,r,d){
  const p=(x,z,y)=>f.point(x,level(c,f,x,d)+y,z);
  for(const x of [l+.24,r-.24]){
    beam(c.b,p(x,d+.06,-.12),p(x,d+.06,.861),.054,.05,iron);
    beam(c.b,p(x,d,.427),p(x,d+.48,.427),.057,.05,iron);
  }
  for(let i=0;i<4;i++){
    const z=d+.059+i*.121;
    beam(c.b,p(l,z,.483),p(r,z,.483),.106,.046,paint(i%2?'#79685a':'#816a52'));
  }
  for(const h of [.701,.824])beam(c.b,p(l,d+.056,h),p(r,d+.056,h),.044,.104,paint('#79604b'));
  c.collision.insert([[[l,d],[r,d],[r,d+.469],[l,d+.469]].map(([u,v])=>foot(f,u,v))]);
}

// The dark pavilion beside Лион. The corner bay opens to both streets.
// Its roof is borne by the single pillar at the edge of the footprint.
export function cornerCafe(c,r,s){
  const {b}=c,Y=levels(c.at,r).base,H=s.height;
  const walls=frames(r,Y),[side,back,end,f]=walls,w=f.length;
  const span=3.883,d=3.228,L=end.length;
  const plan=[r[0],r[1],r[2],foot(end,L-d,0),foot(f,span,-d),foot(f,span,0)];
  solid(c,plan,Y,H,s.wall,'plaster',.793,'#ada89d');
  c.collision.insert([plan]);
  flat(c,r,Y,H,'#75665a',iron,.091);
  const chestnut=paint('#794737'),dark=paint('#53382f'),wood=paint('#89412a');
  for(const v of walls){
    const u=v.length,R=v===end?u-d:u,a=v===f?span:0;
    block(b,v,-.135,u+.131,H-1.386,H+.105,-.084,.252,chestnut);
    block(b,v,-.152,u+.157,H-1.42,H-1.294,-.096,.304,dark);
    c.detail(n=>{
      for(let x=.622;x<u;x+=.807)plane(n,v,x-.018,x+.019,H-1.313,H+.063,.266,paint('#64372d'));
      for(let x=a+.738;x<R;x+=.967)plane(n,v,x-.011,x+.017,.741,H-1.411,.019,dark);
      for(let y=1.114;y<H-1.439;y+=.474)plane(n,v,a,R,y,y+.013,.016,dark);
    });
  }
  const tile=paint('#aba292');
  block(b,f,-.045,span+.108,H-1.398,H,-d-.149,.003,chestnut);
  block(b,f,.022,.454,-.147,H-1.36,-.449,-.083,tile);
  for(const x of [.095,.401])block(b,f,x-.026,x+.022,.386,H-1.398,-.148,-.063,zinc);
  c.collision.insert([[[.019,-.456],[.458,-.456],[.458,-.081],[.019,-.081]].map(([x,z])=>foot(f,x,z))]);
  plane(b,f,.017,span+.037,.195,H-1.33,-d+.038,tile);
  plane(b,end,L-d-.034,L,.167,H-1.37,-span+.069,tile);
  bench(c,f,.762,3.417,-d+.093);
  for(let i=0;i<5;i++)block(b,f,1.337,2.865,.967,1.03,-1.784+i*.145,-1.657+i*.145,wood);
  for(const x of [1.454,2.721])block(b,f,x-.073,x+.078,.13,.997,-1.546,-1.349,dark);
  c.collision.insert([[[1.331,-1.79],[2.868,-1.79],[2.868,-1.069],[1.331,-1.069]].map(([x,z])=>foot(f,x,z))]);
  pad(c,[foot(f,.016,0),foot(f,.016,-d),foot(f,span,-d),foot(f,span,0)],'#af8e70',.082);
  const door=9.591,y=.734;
  for(const x of [5.226,7.547,11.42,13.926]){
    const shutter=x<6||x>13;
    if(shutter)gate(c,f,x,1.147,1.548,1.587,'#67483b',true,0,.077);
    else{
      light(c,f,x,1.128,1.792,1.621,2,Math.floor(x),dark,.057);
      plane(b,f,x-.804,x+.804,1.242,1.479,.163,paint('#c9a861'));
    }
    block(b,f,x-.934,x+.936,2.75,2.873,.037,.232,dark);
  }
  entry(c,f,door,y,1.284,2.161,'#786a55',.067,false,true,true);
  block(b,f,door-.935,door+.94,y+2.278,y+2.376,.029,.757,dark);
  steps(c,f,door,y,3.846,.078,1.556,true);
  sideRamp(c,f,door-1.923,3.046,y,.202,1.559);
  letters(c,f,door,4.006,.303,3.167,.681,'BEER','#f7e4b3','serif');
  for(const x of [door-1.681,door+1.671]){
    block(b,f,x-.147,x+.159,3.783,4.212,.248,.31,paint('#e5ba74'));
    plane(b,f,x-.132,x+.129,4.064,4.214,.329,white);
  }
  flowerStrip(c,f,11.966,w-.562,1.185,.774,32);
  for(const x of [2.856,5.291])light(c,end,x,1.212,1.214,1.537,1,2,dark,.073);
  entry(c,side,3.472,.36,1.18,2.262,'#59473e',.086,false);
  unit(c,side,6.915,2.416);
  unit(c,back,back.length*.319,2.259);
  for(const v of [back,end])drain(c,v,.217,.174,H,zinc,.332);
  pad(c,[foot(f,.039,.015),foot(f,w,.015),foot(f,w,2.318),foot(f,.034,2.318)],'#ad9f8e',.063);
}
function grill(c,f,u,w,y,t,bronze){
  const r=w/2;
  plane(c.b,f,u-r-.065,u+r+.065,y-.042,t,.035,bronze);
  plane(c.b,f,u-r,u+r,y,t,.064,trim);
  light(c,f,u,y+.034,w-.082,t-y-.073,2,Math.round(u),trim,.028);
  const arch=(a,z,d)=>f.point(u+Math.cos(a)*(r+z),t+Math.sin(a)*(.431+z),d);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/12,b=(i+1)*Math.PI/12;
    c.b.face(f.point(u,t,.07),arch(a,0,.07),arch(b,0,.07),paint('#d5c5ab'));
    c.b.quad(arch(a,0,.092),arch(a,.087,.092),arch(b,.087,.092),arch(b,0,.092),bronze);
  }
  c.detail(n=>{
    block(n,f,u-r-.071,u+r+.071,y-.119,y-.026,.018,.21,bronze);
    for(const dir of [-1,1]){
      for(const scale of [.2,.67]){
        const x=u+dir*r*scale;
        beam(n,f.point(x,y+.05,.155),f.point(x,t-.038,.155),.023,.026,white);
      }
      // White welded lozenges in the two tall panes.
      for(const k of [0,1]){
        const x=u+dir*r*.463,m=y+.434+k*.736;
        const p=j=>f.point(x+.208*Math.cos(j*Math.PI/2),m+.364*Math.sin(j*Math.PI/2),.176);
        for(let i=0;i<4;i++)beam(n,p(i),p(i+1),.023,.023,white);
      }
    }
  });
}

// Мира, 12Б. The May 2019 panorama still shows a single pharmacy. In August
// 2025 there are two, with the waiting bay in between. Preserve the arches.
export function pharmacies(c,r,s){
  const {b}=c,Y=levels(c.at,r).base,H=s.height;
  const [f,end,back,side]=frames(r,Y),w=f.length,l=w*.394,a=w*.603,d=2.43;
  const plan=[r[0],foot(f,l,0),foot(f,l,-d),foot(f,a,-d),foot(f,a,0),...r.slice(1)];
  solid(c,plan,Y,H,'#ad775f','brick',.488,'#795d50');
  c.collision.insert([plan]);
  flat(c,r,Y,H,'#706959',zinc,.084);
  for(const v of [side,back,end]){
    block(b,v,-.086,v.length+.088,H-.276,H+.078,-.09,.142,white);
    drain(c,v,.287,.236,H,zinc,.206);
  }
  for(const u of [2.36,6.59,13.43,17.67])light(c,back,u,1.464,1.692,1.226,2,Math.round(u),trim);
  entry(c,back,w*.502,.31,1.174,2.092,'#635348',.016,false);
  unit(c,end,2.935,2.454,.018);
  unit(c,side,side.length-2.165,2.389,.04);
  for(const v of [side,end]){
    for(const u of [v.length*.393,v.length*.685])light(c,v,u,1.452,1.311,1.297,2,3);
  }
  block(b,f,-.175,w+.14,H-.275,H+.051,-.104,.363,white);
  block(b,f,-.123,w+.092,H-.338,H-.249,-.09,.356,paint('#c39a54'));
  const arch=paint('#91624d');
  for(const [start,stop,left]of [[0,l,false],[a,w,true]]){
    const u=(start+stop)/2;
    for(const x of [start+.665,start+1.932,stop-1.921,stop-.672])grill(c,f,x,1.026,.997,2.647,arch);
    for(const x of [start+.082,start+1.291,stop-1.291,stop-.084]){
      block(b,f,x-.068,x+.07,.452,3.447,-.032,.111,arch);
    }
    block(b,f,u-1.046,u+1.046,.083,2.978,-.04,.479,paint('#90604f'));
    entry(c,f,u,level(c,f,u,.85)+.149,1.171,2.174,'#56433b',.486,false,true);
    block(b,f,u-1.17,u+1.17,2.942,3.084,.034,1.172,arch);
    board(c,f,u+.868,1.898,.483,.341);
    if(left){
      const lime='#c3c449',shade='#195a45';
      letters(c,f,u+1.878,3.778,.462,3.624,.673,'АПТЕКА',lime,'sans',shade);
      marketLogo(c,f,u-.642,3.77,.481,.639,'Планета');
      letters(c,f,u-2.313,3.936,.467,2.611,.34,'ПЛАНЕТА',lime,'sans',shade);
      letters(c,f,u-2.313,3.627,.467,2.631,.343,'ЗДОРОВЬЯ',lime,'sans',shade);
    }else{
      block(b,f,-.071,l+.062,3.388,H+.084,.28,.412,blue);
      letters(c,f,u+1.976,3.729,.448,3.129,.494,'АПТЕКА','#efefee','slant');
      marketLogo(c,f,u+.055,3.727,.448,.589,'Апрель');
      letters(c,f,u-1.949,3.729,.448,3.362,.548,'АПРЕЛЬ','#f5f2ed','slant');
    }
    const v=left?end:side,x=left?.264:v.length-.266;
    block(b,v,x-.054,x+.051,2.184,2.955,.024,.268,left?green:blue);
    block(b,v,x-.389,x+.388,2.447,2.675,.033,.271,left?green:blue);
    block(b,v,x-.098,x+.09,2.177,2.963,.165,.286,trim);
    block(b,v,x-.385,x+.388,2.494,2.63,.181,.288,trim);
  }
  // Covered recess. Keep the opening clear to the pavement.
  block(b,f,l,a,3.013,H-.218,-d-.114,.246,paint('#6d6257'));
  plane(b,f,l,a,.36,3.022,-d+.021,paint('#886c5b'));
  for(const x of [l+.056,a-.056])block(b,f,x-.074,x+.073,-.126,3.074,-d,.027,arch);
  board(c,f,a-1.092,1.829,-d+.037,1.004);
  bench(c,f,l+.256,a-.289,-d+.078);
  pad(c,[foot(f,0,0),foot(f,l,0),foot(f,l,-d),foot(f,a,-d),foot(f,a,0),foot(f,w,0),
    foot(f,w,1.921),foot(f,0,1.921)],'#a3988b',.072);
}

// Сивкова, 10А. From the stop, the pharmacy is on the left. The increasing
// wall coordinate runs the other way. A single green post holds the corner.
export function troika(c,r,s){
  const Y=levels(c.at,r).base,H=s.height,{b}=c;
  const fs=frames(r,Y),f=fs[1],end=fs[0],w=f.length,l=3.165,d=2.137;
  const plan=[r[0],foot(end,end.length-d,0),foot(f,l,-d),foot(f,l,0),...r.slice(2)];
  solid(c,plan,Y,H,'#e7e7de','plaster',.857,green);
  c.collision.insert([plan]);
  flat(c,r,Y,H,'#817c73',green,.063);
  for(const [j,v] of fs.entries()){
    const width=v.length,L=j===1?l:0,R=j===0?width-d:width;
    block(b,v,-.058,width+.058,H-.093,H+.067,-.083,.117,green);
    c.detail(n=>{
      for(let x=L+.094;x<R;x+=.127){
        plane(n,v,x-.013,x+.013,.13,.832,.017,paint('#265438'));
        plane(n,v,x-.012,x+.012,.863,H-.104,.019,paint('#c6c8bd'));
      }
    });
    if(j!==1&&j!==0&&width>3.5){
      drain(c,v,.132,.163,H,zinc,.214);
      if(j===2||j===3){
        block(b,v,-.028,width+.028,2.987,3.691,-.024,.129,blue);
        letters(c,v,width/2,3.354,.174,Math.min(width-.176,4.24),.613,j===2?'АПТЕКА':'АПРЕЛЬ','#f1f1ea','slant');
      }
      if(j===4)entry(c,v,width*.481,.378,1.129,2.124,'#477354',.066,false);
    }
  }
  const split=w*.457,shop=4.183,drug=w-3.142;
  block(b,f,split,w+.085,2.974,3.702,-.012,.131,blue);
  letters(c,f,w-1.927,3.341,.156,3.346,.592,'АПТЕКА','#f1f1ec','slant');
  marketLogo(c,f,split+4.621,3.346,.151,.714,'Апрель');
  letters(c,f,split+2.125,3.346,.169,4.115,.664,'АПРЕЛЬ','#f1f1ea','slant');
  letters(c,f,split*.498,3.309,.224,split-.176,1.438,'ТРОЙКА','#b9857b','round','#784e43',5);
  entry(c,f,shop,.178,1.599,2.188,'#dfddd0',.083,false,true);
  entry(c,f,drug,.197,1.096,2.142,'#4e815e',.092,false,true);
  for(const [x,span]of [[shop,1.61],[drug,1.158]]){
    block(b,f,x-span/2-.105,x+span/2+.103,2.352,2.797,.03,.16,green);
    plane(b,f,x-span/2+.017,x+span/2-.017,2.44,2.716,.193,shadow);
    block(b,f,x-.029,x+.029,2.43,2.726,.165,.206,trim);
  }
  light(c,f,9.428,1.101,2.917,1.592,3,5,trim,.046,true);
  unit(c,end,6.353,2.205,.043);
  unit(c,end,13.196,2.205,.043);
  light(c,end,2.294,1.689,2.336,.966,3,4,trim,.051);
  block(b,f,-.075,l+.101,2.648,H-.089,-d-.118,.054,paint('#e7e7de'));
  block(b,f,.048,.166,-.136,2.732,-.193,-.076,green);
  c.collision.insert([[[.013,-.23],[.211,-.23],[.211,-.019],[.013,-.019]].map(([u,z])=>foot(f,u,z))]);
  plane(b,f,.036,l,.704,2.417,-d+.02,paint('#c6b495'));
  board(c,f,1.162,1.746,-d+.056,1.328);
  bench(c,f,.146,2.218,-d+.091);
  pad(c,[foot(f,.012,-d),foot(f,l,-d),foot(f,l,0),foot(f,w,0),
    foot(f,w,1.961),foot(f,.012,1.961)],'#ada699',.065);
}
