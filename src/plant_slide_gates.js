// West of pouring. Section 7 describes the four ovens, north refractory
// racks, south bins, east stands, a 2 t floor-controlled crane and 3 carts.
// The bay boundary and spot of the repair stand are reconstructed.
import {tools,group,boxBlock,iron,rail,steel,green,pale,glass,signal,copper,dark,slab,light,zinc,oil,ochre,rust,mill,cool} from './plant_metal_art.js';
import {post,lamp,sign} from './plant_bay_room.js';
import {motor,cabinet,dial} from './plant_bay_parts.js';
import {floor,moveRamp,mix} from './plant_melt_plan.js';
import {pot} from './plant_metal_lifting.js';
const face=0x577e7b,way=20.397,end=-23.842,start=-32.849;
function gate(K,x,q,y){
  K.box(x,q,y,1.178,.781,.133,iron);
  K.box(x+.074,q,y+.124,.851,.476,.102,pale);
  K.box(x,q,y+.211,1.219,.671,.092,steel);
  K.rod(x,q,y+.293,.177,.015,oil,.173,12);
  for(const k of [-1,1]){
    K.box(x,q+k*.362,y+.119,1.09,.083,.19,green);
    for(let j=-2;j<=2;j++)K.rod(x+j*.229,q+k*.36,y+.296,.035,.034,zinc,.035,6);
  }
  K.drum([x-.66,q-.222,y+.166],[x-.104,q-.222,y+.166],.065,rail,10);
}
function drying(ctx,stop){
  const {K}=ctx,{box,bar,drum,tube}=K,x=-45.222,h=floor(x,18);
  for(let i=0;i<4;i++){
    const q=17.629+i*1.638;
    box(x,q,h,1.63,1.532,.241,slab);
    box(x,q,h+.227,1.584,1.466,2.134,0x8d7660);
    box(x,q,h+2.354,1.656,1.569,.147,iron);
    box(x+.799,q,h+.607,.086,1.267,1.193,slab);
    box(x+.851,q,h+.73,.047,1.067,.97,i===1?0xe27843:dark);
    if(i===1){
      for(const y of [h+.767,h+1.241]){
        box(x+.995,q,y,.396,1.075,.042,copper);
        for(const k of [-1,1])K.rod(x+1.029,q+k*.251,y+.046,.171,.263,pale,.214,9,false);
      }
    }
    const up=i===1?1.167:0;
    box(x+.947,q,h+.636+up,.114,1.311,1.151,face);
    box(x+1.028,q,h+1.177+up,.056,1.154,.081,iron);
    drum([x+1.116,q-.266,h+.813+up],[x+1.116,q+.266,h+.813+up],.039,rail,7);
    for(const k of [-1,1])box(x+.945,q+k*.681,h+.486,.144,.068,2.57,steel);
    box(x+.984,q,h+2.969,.225,1.531,.167,iron);
    tube([[x-.014,q,h+2.46],[x-.014,q,h+3.516],[x-.347,q,h+3.869]],.114,steel,8);
    sign(ctx,'Э '+(i+1),x+1.022,q,h+1.478+up,.553,90,'#353f39','#f9e7b7',.302);
    stop(x+.132,q,1.969,1.56,h,3.12);
  }
  drum([x-.344,15.109,h+3.868],[x-.344,22.592,h+3.868],.138,iron,10);
  cabinet(K,x+.31,23.527,h,1.29,2.196,face);
  stop(x+.31,23.527,1.344,.781,h,2.299);
}
function stores(ctx,stop){
  const {K}=ctx,{box,bar,rod,drum}=K;
  for(const [x,q,w,y,n]of [[-38.42,15.868,8.058,2.837,8],[-30.842,15.916,5.847,2.638,6],[-38.177,23.487,8.478,3.013,6]]){
    const h=floor(x,q),south=q>20;
    for(const k of [-1,0,1])for(const j of [-1,1])box(x+k*w*.499,q+j*.454,h,.094,.087,y+.258,green);
    for(let i=0;i<5;i++){
      if(south&&i===1)continue;
      const a=h+.213+i*y*.231;
      box(x,q,a,w,1.03,.078,slab);
      for(const k of [-1,1])box(x,q+.509*k,a,.992*w,.073,.091,steel);
      for(let j=0;j<n;j++){
        const u=x+(j-(n-1)*.5)*w/n;
        if(!south&&x< -35){
          for(let k=0;k<2+(i+j)%3;k++){
            box(u,q,a+.087+.089*k,.66,.41,.086,k%2?pale:0xbc9971);
            rod(u-.108,q,a+.171+.089*k,.073,.008,oil,.073,8);
          }
        }else if(!south||i>=2){
          for(const z of [-1,1]){
            rod(u+z*.243,q,a+.08,.147,.355,pale,.193,9,false);
            rod(u+z*.243,q,a+.434,.214,.087,0xb48c66,.211,9,false);
            rod(u+z*.243,q,a+.432,.094,.093,slab,.084,8,false);
          }
        }
      }
    }
    if(south)for(let i=0;i<4;i++){
      const s=x+(i-1.5)*w/4;
      box(s,q-.336,h+.179,2.028,1.451,.809,iron);
      box(s,q-.336,h+.979,1.951,1.321,.052,i%2?0xb59668:0xa49a8a);
      rod(s,q-.333,h+1.014,.636,.257,i%2?0xb59668:0xa49a8a,.122,8);
    }
    stop(x,q-(south?.241:0),w+.181,south?1.765:1.114,h,3.193);
  }
  // Two plate assembly tables with jaws and a hand screw press.
  for(const [i,x]of [-32.141,-29.784,-27.582].entries()){
    const q=17.994,h=floor(x,q);
    box(x,q,h,1.758,1.43,.169,slab);
    for(const k of [-1,1])box(x+k*.661,q,h+.151,.129,1.238,.83,green);
    box(x,q,h+.942,1.786,1.431,.136,steel);
    gate(K,x,q,h+1.091);
    if(i===2){
      for(const k of [-1,1])box(x+k*.721,q,h+1.073,.146,.354,1.687,green);
      box(x,q,h+2.674,1.569,.45,.196,green);
      rod(x,q,h+1.453,.072,1.727,rail,.072,10);
      for(let j=0;j<7;j++)rod(x,q,h+1.693+j*.138,.094,.039,iron,.09,10);
      rod(x,q,h+1.387,.244,.119,dark,.225,11);
      K.torus(x,q,h+3.179,.478,.049,0xa54632,16);
      for(const k of [-1,1])bar([x+k*.469,q,h+3.169],[x,q,h+3.169],.057,.037,iron);
    }else for(const k of [-1,1])box(x+k*.609,q,h+1.092,.086,.687,.289,green);
    stop(x,q,1.846,1.425,h,3.1);
  }
  sign(ctx,'СТАКАНЫ',-30.716,16.451,2.029,2.147);
  sign(ctx,'ОГНЕУПОРЫ',-38.554,16.408,2.105,2.116);
  sign(ctx,'СБОРКА ЗАТВОРОВ',-30.967,18.731,.349,2.321);
}
function crane(ctx,stop){
  const {K}=ctx,{girder,box,bar,drum,tube}=K;
  for(const q of [16.864,22.403]){
    girder([-44.291,q,5.297],[-26.749,q,5.297],.254,.349,steel);
    for(const x of [-43.144,-34.439,-27.283]){
      const v=q<20?15.611:23.708;
      const h=floor(x,v);
      box(x,v,h,.177,.194,6.068-h,green);
      bar([x,v,5.237],[x,q,5.237],.194,.237,green);
      bar([x,v,3.51],[x,q,5.237],.134,.137,steel);
      stop(x,v,.199,.196,h,6.416);
    }
  }
  const x=-36.418;
  girder([x,16.611,5.64],[x,22.634,5.64],.393,.51,ochre);
  for(const q of [16.834,22.419])box(x,q,5.487,1.593,.351,.271,iron);
  box(x,19.241,5.014,.656,.832,.443,green);
  motor(K,x-.469,19.228,5.235,.19,.494);
  for(const p of [-1,1])bar([x+p*.117,19.214,5.037],[x+p*.117,19.214,2.647],.022,.026,oil);
  drum([x,19.044,2.721],[x,19.352,2.721],.177,steel,11);
  tube([[x,19.205,2.686],[x,19.205,2.429],[x+.104,19.205,2.31],[x+.176,19.205,2.391]],.037,rail,7);
  tube([[x,22.251,5.491],[x,22.04,4.982],[x+.319,22.04,1.041]],.021,oil,6);
  box(x+.319,22.04,.613,.141,.123,.489,signal);
  sign(ctx,'2 т',x+.232,19.21,5.679,.817,90,'#5f402e','#ffdb8b',.359);
  for(let i=0;i<4;i++){
    const u=-42.393+i*4.827;
    girder([u,15.365,6.031],[u,23.532,6.031],.186,.217,steel);
    lamp(K,u,18.592,5.97,.268);
  }
}

function carts(ctx,stop){
  const {K,T,m,actors,root,solids}=ctx,{bar,box,rod,girder}=K;
  const track=(x,q=way)=>floor(x,q)+.066;
  for(const k of [-1,1]){
    const q=way+k*.434;
    bar([-43.823,q,track(-43.823)-.046],[-22.07,q,track(-22.07)-.046],.074,.098,rail);
    for(const s of [-43.87,-22.059])box(s,q,track(s),.121,.17,.317,iron);
  }
  for(let j=0;j<3;j++){
    const x=[-42.41,-39.537,start][j],h=track(x);
    const o=group(root,j===2?'Домкратная тележка':'Грузовая тележка',x,way,h);
    const C=tools(T,o,m);
    for(const k of [-1,1]){
      C.box(0,.571*k,.226,2.208,.121,.216,green);
      C.drum([.743*k,-.624,.184],[.743*k,.624,.184],.059,iron,9);
      for(const p of [-1,1])C.drum([.743*k,.37*p,.184],[.743*k,.493*p,.184],.186,steel,12);
    }
    C.box(0,0,.397,2.246,1.173,.123,slab);
    if(j!==2){
      for(const k of [-1,1])C.box(0,k*.537,.507,2.224,.068,.288,steel);
      if(!j)for(let k=-1;k<=1;k++)for(let p=0;p<3;p++){
        C.box(k*.633,0,.527+p*.172,.578,.776,.165,p%2?0xb7a37e:pale);
      }
      else for(const k of [-1,1])gate(C,k*.54,0,.534);
      C.finish();stop(x,way,2.266,1.289,h,1.277);continue;
    }
    C.box(0,0,.492,1.413,.917,.211,green);
    for(const k of [-1,1])C.rod(k*.434,0,.689,.143,.504,steel,.141,11);
    motor(C,-.83,0,.791,.216,.482,face);C.finish();
    const piston=group(o,'Плунжеры'),V=tools(T,piston,m);
    for(const k of [-1,1])V.rod(k*.434,0,0,.081,1,rail,.081,9);
    V.finish();piston.position.y=1.151;
    const shoe=group(o,'Стол домкрата'),A=tools(T,shoe,m);
    A.box(0,0,-.162,1.563,1.051,.162,ochre);
    A.finish();
    const slider=group(root,'Собранный шибер'),D=tools(T,slider,m);
    gate(D,0,0,0);D.finish();
    // Dummy empty ladle, clear of both production receivers.
    const seat=track(end)+2.551;
    pot(K,end,way,seat,2.024,3.64,'steel');
    for(const k of [-1,1]){
      const q=way+1.437*k;
      girder([end-2.101,q,seat-.237],[end+2.101,q,seat-.237],.563,.466,green);
      for(const p of [-1,1]){
        const s=end+1.794*p,h0=floor(s,q);
        box(s,q,h0,.627,.665,seat-h0-.374,steel);
        bar([s,q,seat-1.512],[end+.648*p,q,seat-.395],.15,.219,iron);
      }
    }
    stop(end,way,4.477,3.863,track(end)-.19,6.574);
    sign(ctx,'СТЕНД',end,way+1.754,seat-.259,1.414);
    actors.push(t=>{
      const move=moveRamp(t,316,330)-moveRamp(t,345,358);
      const up=moveRamp(t,330,335)-moveRamp(t,339,344);
      const x=mix(start,end,move),y=track(x);
      o.position.set(x,y,way);
      const ready=seat-.19-.305;
      shoe.position.y=mix(1.339,ready-y,up);
      piston.scale.y=shoe.position.y-1.167;
      slider.position.set(t>=335?end:x,t>=335?ready:y+shoe.position.y,way);
    });
    solids.push((s,q,y)=>Math.abs(s-o.position.x)<1.439&&Math.abs(q-way)<.945&&y<2.115);
    ctx.gateLift={o,piston,shoe,slider,seat};
  }
}
export function slideGates(ctx){
  const stop=(x,q,w,d,h,t)=>boxBlock(ctx.blocks,x,q,w,d,h,t);
  drying(ctx,stop);stores(ctx,stop);crane(ctx,stop);carts(ctx,stop);
}