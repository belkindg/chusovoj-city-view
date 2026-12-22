// South of the casting hall, the two roofs and outside track ends are fixed.
// Doors are tied to OSM 230485722/579. Layout inside is reconstructed from
// ЧМЗ — дуплекс-цех and the operation description in §7, not a surveyed plan.
import * as THREE from 'three';
import site from './plant_site.json';
import {track} from './plant_shops.js';
import {rollingPose,carriage} from './plant_hot_route.js';
import {tools,group,iron,steel,rail,slab,ochre,signal,copper,oil,green,dark,pale,zinc,light,glass,cool,tau,rust} from './plant_metal_art.js';
import {bridge,runway} from './plant_metal_lifting.js';
import {post,lamp,sign} from './plant_bay_room.js';
import {motor,tap,cabinet,dial} from './plant_bay_parts.js';
import {smooth,mix,ramp,moveRamp} from './plant_melt_plan.js';
const west=-46.3,east=46.3,H=3.285,pine=0x537265,craneRail=10.706;
const approach=(name,f)=>site.tracks.find(e=>e.id===name).points.map(p=>f.local(...p));
const throughQ=x=>mix(11.3195,10.9995,ramp(x,west,east));
const nearQ=x=>mix(3.011,1.589,ramp(x,west,east));
// Inset floor and embedded rails interpolate the seven *actual* railhead elevations.
function base(x,q){
  const t=ramp(x,west,east);
  const pts=[[-26.51,.227,.378],[-8.1,.232,.41],[2.7,.215,.372],[11.1,.187,.327],[24.3,.212,.288],[26.51,.222,.28]];
  let i=0;while(i<pts.length-2&&q>pts[i+1][0])i++;
  const [a,b,c]=pts[i],[d,e,k]=pts[i+1];
  return mix(mix(b,c,t),mix(e,k,t),ramp(q,a,d));
}
function paving(ctx){
  const {K,stop}=ctx,{bar,box,face}=K;ctx.base=base;
  const pt=(x,q,h=0)=>[x,q,base(x,q)+h];
  for(let j=0;j<20;j++)for(let i=0;i<32;i++){
    const a=mix(west,east,i/32),b=a+92.6/32,u=-26.5+j*2.65,v=u+2.65;
    face(pt(a,u),pt(b,u),pt(b,v),pt(a,v),[0x867b69,0x796f5f,0x7b715f,0x7e7360][(i*7+j*3+i*j*3)%4]);
  }
  function line(a,b,qfn,buffer){
    const pts=[],n=Math.ceil((b-a)/2.4);
    const p=(x,v,h)=>pt(x,qfn(x)+v,h);
    for(let i=0;i<n;i++){
      const l=mix(a,b,i/n),r=mix(a,b,(i+1)/n);
      face(p(l,-1.122,.012),p(r,-1.122,.012),p(r,1.122,.012),p(l,1.122,.012),0x504b40);
      for(const k of [-1,1]){
        bar(p(l,.76*k,.007),p(r,.76*k,.007),.107,.074,rail);
        bar(p(l,.883*k,.007),p(r,.883*k,.007),.046,.043,iron);
      }
      for(let j=0;j<3;j++){
        const x=mix(l,r,(j+.5)/3);
        bar(p(x,-1.116,.003),p(x,1.116,.003),.151,.042,iron);
      }
      pts.push([l,qfn(l)]);
    }
    pts.push([b,qfn(b)]);
    if(buffer){
      const x=buffer>0?b:a,q=qfn(x),h=base(x,q);
      box(x,q,h+.816,.426,2.32,.406,rust);
      for(const k of [-1,1]){
        const v=q+k*.76;
        bar([x,v,h],[x,v,h+1.18],.173,.221,iron);
        bar([x,v,h+.915],[x-1.291*buffer,v,h],.17,.19,iron);
        K.drum([x-buffer*.167,v,h+1.02],[x-buffer*.394,v,h+1.02],.211,dark,12);
      }
      stop(x-.5*buffer,q,1.69,2.41,h,1.367);
    }
    return pts;
  }
  const paths=[
    line(west,7.92,()=>-8.097,1),
    line(-40.32,east,x=>-18.59+12.199*smooth(x,-19.25,east),-1),
    line(west,east,nearQ),
    line(west,east,throughQ),
    line(west,36.61,x=>24.322-2.436*smooth(x,west,2),1)
  ];
  ctx.tracks=paths;
  for(const s of [-1,1]){
    const q=s<0?-20.739:19.248;
    for(const k of [-1,1])for(let i=-45;i<=44;i+=2){
      const v=q+k*.888;
      bar(pt(i,v,.019),pt(i+1.397,v,.019),.094,.013,0xcba551);
    }
  }
}
function spanStructure(ctx){
  const {K,stop,deck,step}=ctx,{box,bar,truss,fence,girder}=K;
  for(let j=0;j<2;j++){
    const q=-13.25+26.5*j,h=j?14.57:15.419;
    const [u,v]=j?[.764,24.92]:[-25.225,-1.324];
    runway(K,-45.736,45.736,u,v,craneRail,7.6);
    for(let i=0;i<=12;i++){
      const x=mix(-45.39,45.39,i/12);
      // Leave the mouth of the southernmost fan track clear.
      for(const p of (j?[26.093]:[-26.081,-.286])){
        // Two jamb posts straddle the side gate. A lintel takes the runway load.
        if(p>25&&i===2){
          for(const s of [-33.143,-27.976])post(ctx,s,p,base(s,p),h,.334,green);
          box(-30.56,p,5.527,5.52,.481,.521,green);
          box(x,p,5.96,.341,.419,h-5.96,green);
        }else post(ctx,x,p,base(x,p),h,.367,p===-.286?pine:green);
        for(const d of (Math.abs(p)<2?[-1,1]:[p>0?-1:1])){
          const a=p+d*(p===-.286?1.036:p>0?1.166:.867);
          bar([x,p,7.13],[x,a,9.534],.261,.317,steel);
          box(x,(a+p)/2,9.261,.65,Math.abs(a-p)+.46,.506,pine);
          bar([x,p,11.54],[x,p+d*1.764,h-.852],.173,.217,pine);
        }
      }
      truss([x,q-12.847,h-.827],[x,q+12.847,h-.827],.715,16,0x645d50,.103);
      for(const sign of [-1,1]){
        const a=q+sign*12.914;
        bar([x,a,h-.128],[x,q,h+3.11],.193,.206,steel);
        for(let n=1;n<6;n++) {
          const b=n/6;
          bar([x,mix(a,q,b),h-.81],[x,mix(a,q,b),h-.17+3.24*b],.081,.09,iron);
        }
        if(i<12){
          const s=x+3.778;
          lamp(K,s,q+6.912*sign,h-.714,.419);
          if(i!==5&&i!==0&&i!==11){
            const y=h+2.328;
            box(s,q+1.972*sign,y,7.456,.068,1.087,i%3?0xb1c3ba:0x92a8a5);
            for(let p=-3;p<=3;p++)box(s+p*1.093,q+1.971*sign,y-.014,.069,.131,1.146,steel);
            for(const z of [y,y+1.03])box(s,q+1.971*sign,z,7.55,.188,.112,dark);
          }
        }
      }
    }
    for(let i=-4;i<=4;i++){
      const v=q+i*3.218;
      girder([-45.9,v,h-.232+3.29*(1-Math.abs(i)/4)],[45.9,v,h-.232+3.29*(1-Math.abs(i)/4)],.157,.18,steel);
    }
    for(let i=0;i<3;i++){
      const z=j?26.159:-26.164;
      K.drum([-46,z,5.72+i*.321],[46,z,5.72+i*.321],i?.073:.112,i?iron:copper,8);
      if(i===0)for(let x=-44;x<45;x+=5.706)box(x,z,5.493,.085,.64,.134,green);
    }
  }
  // Shared 3 m deck facing both the assembly line and the mould-treatment line.
  deck(H,-34.482,-6.116,32.656,-.669,0x8b8473);
  for(const q of [-6.022,-.766]){
    const a=-34.473,b=32.669;
    girder([a,q,H-.336],[b,q,H-.336],.27,.358,pine);
    for(let x=a+.358;x<b;x+=5.121){
      const y=base(x,q);
      box(x,q,y,.26,.263,H-y-.413,pine);
      bar([x,q,y+1.266],[x+.982,q,H-.288],.101,.163,steel);
      stop(x,q,.295,.306,y,H-y-.07);
    }
    for(const [a,b]of q< -4?[[-34.451,-25.52],[-17.619,-12.76],[-2.56,32.653]]:[[-34.41,32.667]]){
      fence([a,q,H],[b,q,H],ochre);box((a+b)/2,q,H,b-a,.089,.132,steel);
      stop((a+b)/2,q,b-a,.083,H,1.123);
    }
  }
  for(const [a,b] of [[-40.318,-34.44],[38.398,32.632]]){
    const q=-3.36;step([a,q,base(a,q)],[b,q,H],1.581);
    for(const [u,v]of [[-6.06,q-.833],[q+.831,-.76]]){
      fence([b,u,H],[b,v,H]);stop(b,(u+v)/2,.07,v-u,H,1.06);
    }
  }
  for(let i=0;i<8;i++){
    const x=-28+i*7.614;
    for(const q of [-4.687,-2.04])box(x,q,H+.003,7.617,.068,.014,0xe4aa4d);
    box(x,-3.42,H-.53,.269,5.253,.38,green);
    lamp(K,x,-3.517,H-.411,.156);
  }
}

// Eight-sided section with broad faces, flare toward the top and lifting lugs.
// These are loose moulds in the return circuit, not a fifth 11-car casting train.
function octagon(x,q,w,d,y){
  const a=w/2,b=d/2,k=.146*Math.min(w,d);
  return [[-a+k,-b],[a-k,-b],[a,-b+k],[a,b-k],[a-k,b],[-a+k,b],[-a,b-k],[-a,-b+k]]
    .map(([s,z])=>[x+s,q+z,y]);
}
function skin(K,A,B,c){
  for(let j=0;j<8;j++)K.face(A[j],A[(j+1)%8],B[(j+1)%8],B[j],c);
}
function mould(K,x,q,y,j=0){
  const C=[0x665f4d,0x59574c,0x695647,0x786557,0x6a6961][j%5],h=y+1.676;
  const a=octagon(x,q,.734,.761,y),b=octagon(x,q,.824,.829,h),c=octagon(x,q,.537,.538,h),d=octagon(x,q,.464,.473,y);
  skin(K,a,b,C);skin(K,b,c,0xae9c7e);skin(K,c,d,0x443a2f);
  skin(K,octagon(x,q,.822,.832,h-.186),octagon(x,q,.862,.868,h-.031),steel);
  skin(K,octagon(x,q,.803,.825,y),octagon(x,q,.755,.79,y+.137),iron);
  for(const k of [-1,1]){
    K.box(x+k*.427,q,y+.963,.166,.275,.27,C);
    K.box(x+k*.482,q,y+1.13,.119,.33,.154,steel);
    K.box(x+k*.388,q,y+.273,.089,.123,.771,C);
  }
}
function ingot(K,x,q,h,c){
  const a=octagon(x,q,.435,.443,h),b=octagon(x,q,.495,.498,h+1.649);
  skin(K,a,b,c);
  K.box(x,q,h+1.641,.329,.334,.083,0x986246);
  K.rod(x,q,h+1.714,.161,.067,0x856152,.177,8);
  for(let i=0;i<8;i++)K.face(b[i],b[(i+1)%8],[x,q,h+1.668],[x,q,h+1.668],c);
}
function topRing(K,x,q,h){
  const a=octagon(x,q,.832,.821,h),b=octagon(x,q,.889,.891,h+.349);
  skin(K,a,b,0x987959);skin(K,b,octagon(x,q,.561,.561,h+.355),pale);
  skin(K,octagon(x,q,.547,.547,h+.363),octagon(x,q,.491,.491,h),slab);
  for(const k of [-1,1])K.box(x+k*.451,q,h+.144,.126,.179,.114,steel);
}
function flat(K){
  const {box,bar,drum}=K;
  box(0,0,.727,6.784,2.522,.226,iron);box(0,0,.942,6.823,2.578,.139,slab);
  for(const k of [-1,1]){
    box(0,k*1.276,.532,6.802,.171,.464,0x8e543c);
    box(0,k*1.281,.923,6.817,.205,.087,steel);
    box(k*3.473,0,.754,.41,.218,.237,iron);
    for(let j=-3;j<=3;j++)box(j*.955,k*1.368,.58,.088,.07,.386,copper);
    const s=k*2.191;
    drum([s,-1.27,.394],[s,1.27,.394],.129,oil,10);
    for(const d of [-1,1]){
      drum([s,.635*d,.397],[s,.858*d,.397],.397,dark,15);
      drum([s,.679*d,.397],[s,.828*d,.397],.4,steel,15);
      box(s,d*1.201,.245,.396,.282,.436,oil);
      for(let i=0;i<4;i++)box(s,d*1.149,.437+.043*i,.824-i*.085,.279,.032,steel);
    }
  }
}
function shunt(ctx){
  const {T,root,m,f,actors,ground,tracks,moving}=ctx;
  const outside=approach('duplex-579',f);
  const line=track([...tracks[3].slice(0,-1),...outside],null,(_,x,q)=>
     x<outside[0][0]?base(x,q)+.044:ground.heightAt(...f.world(x,q))+.3-f.y);
  const cars=[-1,1].map((k,j)=>{
    const o=group(root,'Платформа возврата оснастки '+(j+1));
    const K=tools(T,o,m);
    flat(K);
    for(let i=-2;i<=2;i++)for(const d of [-1,1]){
      const x=i*1.231,q=d*.64;
      if(j===0&&i===0&&d===1)continue;
      if(j===1&&i>0)for(let n=0;n<3;n++)topRing(K,x,q,1.084+n*.364);
      else mould(K,x,q,1.084,i+2+j*2);
    }
    K.finish('Рама, колёсные пары и сменная оснастка');
    return o;
  });
  const loco=carriage(T,root,m,'Манёвры по пути 579',true,'tgmBlue');
  const start=line.project([57.83,10.68]).s,end=line.project([4.37,throughQ(4.37)]).s;
  const height=base(4.37,throughQ(4.37))+.044+1.084;
  const source=group(root,'Изложница с первой платформы'),A=tools(T,source,m);
  mould(A,0,0,0);A.finish();
  actors.push(t=>{
    const r=moveRamp(t,66,108)-moveRamp(t,176,216);
    const s=mix(start,end,r);
    cars.forEach((car,i)=>{rollingPose(car,line,s+i*7.37,2.191);car.updateMatrix()});
    loco.update(line,s+7.37+3.68+6.325+.442);loco.root.updateMatrix();
    const grip=smooth(t,114,117)-smooth(t,153,156);
    const lift=moveRamp(t,117,126)-moveRamp(t,144,153);
    const slide=moveRamp(t,126,143),down=moveRamp(t,108,114)-moveRamp(t,156,164);
    const a=cars[0],v=throughQ(4.37)+.64;
    const h=mix(height,base(4.37,16.722)+.219,slide)+lift*3.27;
    const q=mix(v,16.722,slide);
    if(t<=117)source.position.set(0,1.084,.64).applyMatrix4(a.matrix);
    else source.position.set(4.37,h,q);
    const y=h+1.055+(1-down)*(5-h);
    set(4.37,q,y,grip,.471);
  });
  moving.push((x,q,h)=>{
    if(loco.intersects(x,q,h))return true;
    if(h>3.32)return false;
    return cars.some(o=>{
      const e=o.matrix.elements,dx=x-o.position.x,dz=q-o.position.z;
      return Math.abs(dx*e[0]+dz*e[2])<3.872&&Math.abs(dx*e[8]+dz*e[10])<1.718;
    })||(Math.abs(x-source.position.x)<.843&&Math.abs(q-source.position.z)<.769&&h+1.74>source.position.y);
  });
  const set=pickup(ctx,'Съём изложницы · южный пролёт',.764,24.92,4.37,ochre,-1);
  ctx.returnLine={cars,loco,line,start,end,source};
}
function pickup(ctx,name,a,b,s,c,side=1,number=0){
  const {T,root,m}=ctx,y=craneRail;
  const crane=bridge(T,root,m,name,a,b,y,s,c,side);
  const wires=group(crane.trolley,'Ветви полиспаста');
  const B=tools(T,wires,m);
  for(const k of [-1,1])for(const d of [-1,1])B.box(k*.612,d*.151,0,.025,.027,1,oil);
  B.finish();
  const tackle=group(crane.trolley,'Блок и рычажные клещи');
  const U=tools(T,tackle,m);
  U.box(0,0,1.73,1.512,.463,.367,c);
  for(const k of [-1,1]){
    const s=.606*k;
    U.drum([s,-.261,1.934],[s,.259,1.934],.211,steel,12);
    U.box(s,0,1.658,.31,.574,.209,iron);
  }
  U.box(0,0,1.31,.297,.251,.438,steel);
  U.box(0,0,1.271,1.58,.265,.159,iron);U.finish();
  if(number)sign({...ctx,root:crane.o},'№ '+number+'    20 / 5 т',1.555,(a+b)/2,.886,2.94,90,'#4d382b','#ffdf92',.711);
  const arms=[];
  for(const k of [-1,1]){
    const o=group(tackle,'Захват');
    const V=tools(T,o,m);
    V.bar([0,0,-.092],[k*.129,0,.51],.141,.117,steel);
    V.bar([k*.129,0,.51],[-k*.045,0,1.36],.146,.117,c);
    V.box(-k*.081,0,-.08,.23,.211,.115,steel);
    for(const [s,y]of [[k*.129,.51],[-k*.045,1.355]])V.drum([s,-.099,y],[s,.103,y],.102,rail,9);
    V.finish('Губки');arms.push([o,k]);
  }
  return (x,q,h,grip,w=.251)=>{
    crane.o.position.x=x;crane.trolley.position.z=q;tackle.position.y=h-y;
    wires.position.y=h-y+1.922;wires.scale.y=1.862-wires.position.y;
    for(const [o,k]of arms)o.position.x=k*(w+.187+.122*(1-grip));
  };
}
function stripper(ctx,x,q,active){
  const {T,root,K,m,stop,actors}=ctx;
  const {box,rod,drum,bar}=K;
  const lo=base(x,q),seat=lo+1.874;
  box(x,q,lo,3.355,3.047,.282,slab);
  box(x,q,lo+.278,2.956,2.436,.143,iron);
  box(x,q,lo+.408,1.21,1.482,1.211,pine);
  rod(x,q,lo+.954,.512,.732,steel,.436,14);
  for(const k of [-1,1]){
    for(const d of [-1,1]){
      const a=x+k*.797,b=q+d*.747;
      box(a,b,lo+.389,.221,.225,1.386,green);
      bar([a,b,lo+1.574],[a+.618*k,b,lo+.42],.182,.187,iron);
      rod(a,b,seat,.138,.731,steel,.138,10);
      box(a-k*.147,b,seat+.675,.518,.318,.181,iron);
    }
    box(x+k*.565,q,seat-.231,.767,2.173,.231,steel);
    box(x,q+k*.625,seat-.169,.533,.548,.169,rail);
    box(x+k*1.04,q,lo+.429,.653,1.318,.513,green);
    drum([x+k*.509,q,lo+.673],[x+k*.939,q,lo+.673],.214,steel,12);
  }
  motor(K,x-1.453,q,lo+.823,.327,.838,pine);
  box(x-1.469,q,lo+.251,.956,.809,.197,slab);
  stop(x-.155,q,3.701,3.075,lo,4.121);
  for(const j of [-1,1])for(let k=0;k<6;k++)box(x+j*1.045,q+1.09,seat-.221+k*.034,.427,.051,.035,k%2?dark:signal);
  mould(K,x,q,seat,3);
  const ram=group(root,'Подъёмный шток'),R=tools(T,ram,m);
  R.rod(x,q,seat-1.349,.139,1.302,rail,.139,12);
  R.rod(x,q,seat-.083,.197,.091,iron);R.finish();
  if(!active)return;
  const piece=group(root,'Слиток на выталкивателе'),V=tools(T,piece,m);
  ingot(V,0,0,0,0xc27549);V.finish();
  const set=pickup(ctx,'Кран № 6 · выдача слитка',-25.225,-1.324,x,0xb28242,-1,6);
  // Single sample, already solidified, on a fixed stand. The mould remains
  // seated while the spindle pushes the ingot up by its foot.
  const land=x+2.94,v=-8.097;
  const p=group(root,'Приёмная платформа',land,v,base(land,v)+.044),A=tools(T,p,m);
  flat(A);A.finish();
  for(let j=-2;j<=2;j++)for(const d of [-1,1]){
    if(!j&&d===-1)continue;
    ingot(K,land+j*1.131,v+.549*d,p.position.y+1.086,0x7e5743);
  }
  stop(land,v,7.28,2.694,p.position.y,3.02);
  actors.push(t=>{
    const push=moveRamp(t,358,366)-moveRamp(t,383,394);
    const move=moveRamp(t,384,399);
    const lift=moveRamp(t,373,384)-moveRamp(t,400,411);
    const grab=smooth(t,369,373)-smooth(t,411,415);
    const down=moveRamp(t,364,369)-moveRamp(t,415,422);
    const h=mix(seat+.933*moveRamp(t,358,366),p.position.y+1.086,move)+lift*2.58;
    ram.position.y=push*.933;
    piece.position.set(mix(x,land,move),h,mix(q,v-.549,move));
    set(piece.position.x,piece.position.z,h+1.283+(1-down)*(5.753-h),grab,.25);
  });
  ctx.extract={ram,piece,seat};
}
function heaters(ctx){
  const {K,stop}=ctx,{box,rod,tube,bar,drum}=K;
  // Two independent gas-fired drying ovens flanking the trumpet assembly bench.
  for(const x of [-7.354,9.877]){
    const q=-23.309,h=base(x,q);
    box(x,q,h,6.38,4.127,.432,slab);
    box(x,q-.271,h+.42,5.992,3.526,4.012,0x935e43);
    box(x,q-.17,h+4.407,6.145,3.947,.239,iron);
    box(x,q+1.551,h+.712,4.32,.14,2.901,0x4b3024);
    for(const k of [-1,1]){
      box(x+k*2.291,q+1.57,h+.47,.231,.29,5.341,steel);
      box(x+k*2.827,q+1.633,h+.477,.171,.231,4.073,iron);
      bar([x+k*2.117,q+1.793,h+1.014],[x+k*2.117,q+1.793,h+5.746],.048,.061,dark);
      tube([[x+k*1.43,q,4.314+h],[x+k*1.43,q,h+5.444],[x+k*1.14,q-.369,h+5.913],[x+k*.149,q-.442,h+6.232]],.318,steel,12);
      for(let i=0;i<11;i++)box(x+k*2.037,q+1.794,h+.716+i*.247,.239,.278,.242,0xb5936b);
    }
    box(x,q+1.772,h+5.677,5.003,.238,.244,iron);
    const y=x<0?2.996:.689;
    box(x,q+1.817,h+y,3.927,.161,2.57,0x677567);
    for(let j=-2;j<=2;j++)box(x+j*.874,q+1.941,h+y,.114,.122,2.538,pine);
    if(x<0){
      box(x,q+1.632,h+.708,3.8,.071,2.252,0xc3592c);
      box(x,q+2.481,h+.562,3.768,1.419,.198,steel);
      for(let j=-2;j<=2;j++){
        const s=x+j*.675;
        rod(s,q+2.159,h+.749,.247,1.731,j%2?steel:copper,.224,9);
        rod(s,q+2.159,h+2.47,.217,.369,slab,.306,10,false);
      }
    }
    tube([[x,q-.44,h+6.23],[x,q-.44,h+7.45],[x,q-1.112,h+7.967],[x,-26.482,h+7.967]],.458,steel,13);
    tube([[x,-26.212,5.72],[x-2.947,-26.222,5.72],[x-3.31,-25.85,5.72],[x-3.31,q+.528,5.72],[x-3.31,q+.528,h+2.3],[x-2.902,q+.528,h+2.3]],.109,copper,10);
    stop(x,q+.42,6.861,5.37,h,6.62);
    sign(ctx,'СУШКА   '+(x<0?'1':'2'),x,q+2.003,h+y+1.139,2.011);
  }
  for(let i=0;i<2;i++){
    const q=-24.62+i*2.05,x=1.168,y=base(x,q);
    box(x,q,y,6.71,1.142,.203,iron);
    box(x,q,y+.881,6.715,1.147,.223,green);
    for(let j=-3;j<=3;j++){
      const s=x+j*.876;
      box(s,q,y+.19,.191,.826,.72,steel);
      rod(s,q,y+1.098,.223,.333,pale,.221,10,false);
      rod(s,q,y+1.426,.218,1.18,steel,.214,10,false);
      rod(s,q,y+2.588,.208,.414,slab,.378,10,false);
      rod(s,q,y+2.893,.295,.113,rail,.39,10,false);
    }
    stop(x,q,6.84,1.19,y,3.166);
  }
}

function stores(ctx){
  const {K,T,root,m,stop}=ctx,{box,bar,rod,drum}=K;
  // Transverse stacks under the longitudinal crane tracks, as on factory
  // photos 56 and 63. The flat shoe at 4.37 / 16.722 receives the moving case.
  for(let j=0;j<2;j++){
    const a=j?16.722:6.673;
    const places=j?[-37,-32.35,-27.7,-20.38,-15.73,-11.08,-6.43,1.428,4.37,7.312,14.693,19.353,24.013,33.02,37.682]:
      [-39.041,-34.83,-30.62,-22.16,-17.95,-13.74,-9.53,-1.127,3.083,7.293,11.503,20.017,24.227,28.437,36.854];
    for(const [i,x]of places.entries()){
      const y=base(x,a),length=j?3.987:2.31,width=j?2.69:3.54;
      box(x,a,y,width,length,.219,0x58554b);
      for(const k of [-1,1]){
        box(x+k*width*.439,a,y+.201,.089,length,.121,iron);
        box(x,a+k*(length*.5-.21),y+.182,width,.104,.128,rail);
      }
      stop(x,a,width,length,y,x===4.37?.273:2.192);
      const rack=(i>3&&i<7)||i===12;
      if(rack){
        for(let k=-1;k<=1;k++){
          const s=x+k*(width*.318);
          for(let n=0;n<1+(i+k+3)%4;n++){
            const h=y+.232+n*.147;
            box(s,a,h,.551,length+.404,.119,0x604e40);
            for(const v of [-1,1])box(s+.216*v,a,h+.117,.112,length+.444,.066,steel);
          }
        }
        for(const k of [-1,1])box(x+k*width*.49,a,y+.214,.102,.179,1.067,green);
      }else if(i===2||i===11||i===13){
        for(let k=-1;k<=1;k++)for(const d of [-1,1]){
          const s=x+(j?0:.997*k)+(j?.571*d:0),q=a+(j?1.13*k:.537*d);
          for(let n=0;n<(i+k+1)%4+1;n++)topRing(K,s,q,y+.219+n*.357);
        }
      }else{
        for(const k of [-1,1])for(let d=-1;d<=1;d++){
          if(x===4.37&&d===0)continue;
          const s=x+(j?k*.63:d*1.076),v=a+(j?d*1.278:k*.546);
          mould(K,s,v,y+.219,i+(k+1)+d+1);
          if((i+d+2)%5===0)topRing(K,s,v,y+1.899);
        }
      }
    }
  }
  // Handling positions beside the upper platform. No added full casting sets.
  for(const x of [-32.755,-9.61,-2.251]){
    const q=-8.097,h=base(x,q)+.044;
    const o=group(root,'Тележка у рабочей площадки',x,q,h);
    const A=tools(T,o,m);
    flat(A);
    for(let i=-2;i<=2;i++)for(const k of [-1,1]){
      mould(A,i*1.225,k*.621,1.084,i+2);
      if(i!==2)topRing(A,i*1.225,k*.621,2.761);
    }
    A.finish();stop(x,q,7.34,2.781,h,3.294);
  }
  // Empty mould stock against the north wall. Keep the furnace throat and
  // west/east rail approaches clear. Detail the storage and repair cribs.
  for(const x of [-39.97,-33.621,-27.27,20.59,26.817,33.042,39.269]){
    const q=-23.974,h=base(x,q);
    box(x,q,h,5.437,3.047,.289,slab);
    for(let k=0;k<4;k++)for(const d of [-1,1]){
      const s=x+(k-1.5)*1.254;
      mould(K,s,q+d*.704,h+.293,k);
      if(k%3===0)topRing(K,s,q+d*.704,h+1.965);
    }
    stop(x,q,5.437,3.058,h,2.55);
  }
  for(const x of [-30.42,-24.99,-13.912,19.72,25.15,30.58,36.01,41.44]){
    const q=x<0?-12.79:-16.933,h=base(x,q);
    box(x,q,h,4.654,2.678,.324,slab);
    for(let i=-1;i<=1;i++)for(const k of [-1,1]){
      const s=x+1.323*i;
      if(i!==1)for(let n=0;n<2+(i+1);n++)topRing(K,s,q+.644*k,h+.325+n*.356);
      else {
        rod(s,q+.644*k,h+.329,.297,1.6,steel,.243,10,false);
        rod(s,q+.644*k,h+1.928,.241,.3,slab,.388,10,false);
      }
    }
    stop(x,q,4.661,2.708,h,2.5);
  }
  for(const x of [-27.43,-1.2,15.413,27.66]){
    const q=-5.54;
    for(let i=0;i<3;i++)for(let j=0;j<2+(i%2);j++)topRing(K,x+i*1.008,q,H+j*.356);
    stop(x+1.013,q,3.028,.918,H,1.071);
  }
  for(const x of [-36.885,14.213,23.468]){
    const q=-25.237,h=base(x,q);
    cabinet(K,x,q,h,1.16,2.23,green);stop(x,q,1.26,.768,h,2.438);
  }
}
export function preparation(ctx){
  paving(ctx);spanStructure(ctx);heaters(ctx);stores(ctx);
  stripper(ctx,-20.723,-12.775,true);
  stripper(ctx,.938,-11.795,false);
  shunt(ctx);
  for(const [no,s,q,h]of [[5,-37.921,-19.9,4.24],[7,-6.642,-8.097,5.019],[8,11.761,-13.125,5.382],[0,-26.731,17.02,4.814],[0,34.708,7.994,4.541]]){
    const set=pickup(ctx,no?'Кран № '+no:'Кран сборки',no?-25.225:.764,no?-1.324:24.92,s,no===7?green:0x967039,no?1:-1,no);
    set(s,q,h,0,.402);
  }
  sign(ctx,'ПОДГОТОВКА СОСТАВОВ',-45.998,-13.57,7.091,8.943,90,'#463831','#ebd4a2',1.035);
  sign(ctx,'СБОРКА',45.992,13.31,7.091,5.246,-90,'#385455','#f3dcaf',.988);
  sign(ctx,'К РАЗЛИВКЕ',16.42,-26.24,3.631,2.545);
  sign(ctx,'СБОРКА ЦЕНТРОВЫХ',1.04,-26.23,4.194,4.435);
  sign(ctx,'ПЛОЩАДКА   +3,000',-.013,-.741,2.961,3.964);
}