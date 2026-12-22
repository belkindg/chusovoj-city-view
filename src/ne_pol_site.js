// Polovinka's secondary roads, smallholdings, public yards and stream.
// Soviet Street and the former mine railway have independent profiles.
import plan from './ne_pol_plan.json';
import {block,wallFrame,plane} from './architecture.js';
import {beam,shell} from './plant.js';
import {drapePolygon} from './works.js';
import {parkedCar} from './newtown_parking_cars.js';
import {bench,bin} from './plant_square.js';
import {col,faceAt} from './ne_pol_houses.js';
import {village,outline,trace,ribbon,mix,dist} from './ne_pol_ground.js';

const gravel=col('#b1a784'),rut=col('#a39777'),shoulder=col('#afa587'),
  paving=col('#c4bca9'),asphalt=col('#777873'),straw=col('#a59a76'),grass=col('#84844c'),
  iron=col('#464e4c'),wire=col('#616760'),metal=col('#9d9e93'),rails=col('#bfb9ac');
const boards=['#98806a','#a8906a','#7e7560','#847159','#6f684f','#73785e'].map(col);

export function floor(c,points,paint,lift=.057,step=4.8) {
  const b=paint===asphalt?c.street:['#8d9b8f','#9b7461'].includes(paint)?c.rubber:c.loose;
  drapePolygon(b,c.at,outline(points),col(paint),lift,step);
}
export function hardstand(c,x,z,a,b,color,lift=.067,step=3.7){
  floor(c,[x,z,a,z,a,b,x,b],color,lift,step);
}

function localRoad(points,step,ends){
  if(!ends)return trace(points,step);
  const path=points.slice(),adjust=[];
  for(let i=0;i<2;i++){
    if(!ends[i])continue;
    const j=i?points.length-1:0;
    const a=points[j],b=points[i?j-1:1],L=dist(a,b);
    const dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L,[back,skew]=ends[i];
    path[j]=[a[0]+dx*back,a[1]+dz*back];
    adjust.push({dx,dz,skew,i,fade:Math.min(L-back,6)});
  }
  const rows=trace(path,step),length=rows.at(-1).s;
  for(const t of rows)for(const {dx,dz,skew,i,fade}of adjust){
    const da=i?length-t.s:t.s;
    if(da<fade){
      const k=(1-da/fade)*skew;t.nx+=dx*k;t.nz+=dz*k;
    }
  }
  return rows;
}

export function roads(c,layout=plan){
  let ri=0;
  for(const [,width,kind,points,ends] of layout.roads){
    const w=width/2,wide=kind==='a',street=wide||kind==='r',path=kind==='p',
      surface=wide?col('#737571'):kind==='g'?gravel:path?straw:col('#a69875');
    const rows=localRoad(points,wide?1.34:street?1.58:1.92,ends);
    // Keep adjacent edges in the turf on the steep fall toward the ford.
    if(street){
      const margin=wide ? .44:.26;
      ribbon(c.loose,c.at,rows,[-w-margin,-w+.22],.069,shoulder);
      ribbon(c.loose,c.at,rows,[w-.22,w+margin],.069,shoulder);
      ribbon(wide?c.street:c.loose,c.at,rows,[-w,-w*.5,0,w*.5,w],(wide ? .114:.102)+.00042*(ri%9),surface);
    }else if(kind==='d'){
      ribbon(c.loose,c.at,rows,[-w,0,w],.057,col('#918861'));
      const q=Math.min(.86,w*.59);
      for(const v of [-q,q])ribbon(c.loose,c.at,rows,[v-.34,v+.34],.081,col('#b2a17d'));
    }else ribbon(c.loose,c.at,rows,[-w,0,w],path ? .078:.089,surface);
    if(kind==='r')for(const sign of [-1,1]){
      const u=Math.min(w-.38,.84)*sign;
      ribbon(c.loose,c.at,rows,[u-.235,u+.235],.119,col('#ad9e7c'));
    }
    ri++;
  }
  for(const [w,p] of layout.paths)ribbon(c.loose,c.at,trace(p,1.34),[-w/2,w/2],.049,rut);
}

function fenceSection(c,k,points,seed){
  const mesh=k==='mesh',wall=k==='timber',front=mesh||wall;
  const pitch=mesh?2.28:wall?2.65:4.05,h=mesh?1.57:wall?1.23+.12*(seed%4):1.08;
  const paint=wall?boards[seed%boards.length]:mesh?iron:wire;
  const b=front?c.detail:c.fine;
  for(let j=1;j<points.length;j++){
    const a=points[j-1],d=points[j],length=dist(a,d);
    if(length<.11)continue;
    const count=Math.ceil(length/pitch);
    const P=(q,t,v=0)=>[mix(a[0],d[0],q)+(d[1]-a[1])*v/length,t,mix(a[1],d[1],q)-(d[0]-a[0])*v/length];
    const H=q=>{const [x,,z]=P(q,0);return c.at(x,z);};
    let prev=H(0);
    for(let i=0;i<=count;i++){
      const q=i/count,L=(i-1)/count,y=H(q),r=(front ? .052:.041)/length;
      // Crossed faces give the wire fence stiles a physical width from either side.
      b.quad(P(q-r,y-.17),P(q+r,y-.17),P(q+r,y+h+.084),P(q-r,y+h+.084),paint);
      b.quad(P(q,y-.17,-.048),P(q,y-.17,.048),P(q,y+h+.084,.048),P(q,y+h+.084,-.048),paint);
      if(i===0)continue;
      if(wall){
        c.fence.quad(P(L,prev-.078),P(q,y-.078),P(q,y+h-.09),P(L,prev+h-.09),paint,
          [[0,0],[0,1],[.75,1],[.75,0]]);
        const cap=.035;
        b.quad(P(L,prev+h-.09,-cap),P(q,y+h-.09,-cap),P(q,y+h-.09,cap),P(L,prev+h-.09,cap),iron);
        if(seed%3===0)for(let v=1;v<7;v++){
          const a=L+(q-L)*v/7,g=mix(prev,y,v/7);
          c.fine.quad(P(a-r*.25,g,.014),P(a+r*.25,g,.014),P(a+r*.25,g+h-.1,.014),P(a-r*.25,g+h-.1,.014),iron);
        }
      }else{
        const w=mesh ? .057:.044;
        for(const h0 of [h-.06,mesh ? .16:.41]){
          b.quad(P(L,prev+h0-w),P(q,y+h0-w),P(q,y+h0),P(L,prev+h0),paint);
        }
        if(mesh)for(let v=1;v<14;v++){
          const a=L+(q-L)*v/14,g=mix(prev,y,v/14);
          c.fine.quad(P(a-r*.22,g+.15),P(a+r*.22,g+.15),P(a+r*.22,g+h-.063),P(a-r*.22,g+h-.063),paint);
        }
      }
      prev=y;
    }
  }
}

export function gardens(cell,layout=plan){
  let mark=0;
  for(const [k,p] of layout.fences)fenceSection(cell(...p[0]),k,p,mark++);
  for(const [a,d] of layout.wickets){
    const c=cell(...a),f=wallFrame(a,d,0),b=c.detail,L=f.length;
    const q=c.at(...a),r=c.at(...d);
    const paint=col(['#55706a','#905e4c','#776f5e','#477d8a'][mark++%4]);
    const hinge=q>r?0:L;
    for(const u of [0,L]){
      const y=u===0?q:r;
      block(b,f,u-.06,u+.06,y-.18,y+1.55,-.05,.054,iron);
      block(b,f,u-.084,u+.084,y+1.54,y+1.61,-.074,.075,metal);
    }
    b.quad(f.point(0,q+.075),f.point(L,r+.075),f.point(L,r+1.32),f.point(0,q+1.32),paint);
    for(let k=0;k<=2;k++)for(const h of [.12,1.31]){
      const u=L*k*.5,y=mix(q,r,k*.5);
      block(c.fine,f,u-.028,u+.028,y+.09,y+1.33,-.033,.031,iron);
      if(k===2)continue;
      const v=u+L*.5,Y=mix(q,r,(k+1)*.5);
      beam(c.fine,f.point(u,y+h,.02),f.point(v,Y+h,.02),.045,.05,iron);
    }
    const U=hinge===0 ? .4:L-.4,y=mix(q,r,U/L);
    block(b,f,U-.174,U+.174,y+.82,y+1.18,-.099,.1,col('#3d6180'));
    for(const side of [-1,1])plane(c.fine,f,U-.12,U+.12,y+1.06,y+1.091,side*.111,iron);
  }
  for(const p of layout.plots){
    const c=cell(...p[0]),f=faceAt(p,0,0),D=dist(p[1],p[2]),n=Math.floor(f.length/.77);
    const point=(u,t,h)=>{
      const [x,,z]=f.point(u,0,-t);
      return [x,c.at(x,z)+h,z];
    };
    for(let j=0;j<n;j++){
      const u=(j+.5)*f.length/n,steps=Math.ceil(D/3.2);
      const green=col(['#637839','#5b713c','#657747','#839145'][(mark+j)%4]);
      for(let i=0;i<steps;i++){
        const t=D*i/steps,T=D*(i+1)/steps;
        c.detail.quad(point(u-.31,t,.044),point(u+.31,t,.044),point(u+.31,T,.044),point(u-.31,T,.044),col('#695644'));
        if(j%6)c.fine.quad(point(u-.19,t,.093),point(u+.19,t,.093),point(u+.19,T,.093),point(u-.19,T,.093),green);
      }
    }
  }
}

export function lines(c,line){
  const pts=[];
  for(const [x,z] of outline(line)){
    const y=c.at(x,z),h=7.45,b=c.detail;
    const post=[x,y+h,z];
    beam(b,[x,y-.28,z],post,.183,.178,col('#99968a'));
    beam(b,[x,y+1.08,z],[x,y+1.28,z],.196,.193,iron);
    beam(b,[x-.57,y+h-.24,z],[x+.57,y+h-.24,z],.079,.087,iron);
    for(const a of [-.46,.46]){
      beam(c.fine,[x+a,y+h-.24,z],[x+a,y+h-.066,z],.072,.072,rails);
    }
    if(pts.length%2===0){
      const a=[x-.76,y+h-.89,z+.18];
      beam(b,[x,y+h-1.52,z],a,.065,.065,iron);
      beam(b,a,[x-1.26,y+h-.88,z+.18],.27,.16,metal);
      beam(b,[x-.79,y+h-.97,z+.18],[x-1.2,y+h-.97,z+.18],.22,.06,col('#ece0b8'));
    }
    pts.push(post);
  }
  for(let j=1;j<pts.length;j++){
    const a=pts[j-1],d=pts[j];
    const wirePoint=(p,q,k)=>{
      const t=p/7,h=mix(a[1],d[1],t)-Math.sin(Math.PI*t)*.78-.09;
      return [mix(a[0],d[0],t)+q,h+k,mix(a[2],d[2],t)];
    };
    for(let i=1;i<=7;i++)for(const q of [-.46,.46])
      c.fine.quad(wirePoint(i-1,q,0),wirePoint(i,q,0),wirePoint(i,q,.032),wirePoint(i-1,q,.032),iron);
  }
}

export function power(cell){
  // Street-level crossarms on the two parallel runs, outside the new fences.
  for(const row of [
    [563,17,565,52,566,86,566,112,565,146,565,180,565,208,565,250,565,281,565,313,565,355,565,391,565,440],
    [567,144,531,145,498,145,461,145,428,143,396,143],
    [423,225,423,257,423,290,423,324,421,353,420,390,421,420,420,449,418,485],
    [435,203,471,207,509,208,543,208,565,208],
    [435,456,458,456,498,456,533,456,566,457,596,456,629,456],
    [739,17,738,52,738,87,737,128,738,164,737,199],
    [832,13,832,49,832,85,832,123,832,155,832,194,831,227,831,262,831,295],
    [934,7,934,41,934,76,933,110,932,144,932,178,931,206],
    [1037,24,1037,60,1038,94,1038,130,1038,167,1039,204,1039,238,1040,279],
    [751,129,788,134,822,133,856,134,898,135,934,135,966,136,1000,137,1036,138],
    [218,336,249,335,287,335,321,337,357,338,390,340,422,341],
    [406,140,377,123,348,112,314,107,281,115,253,137]
  ])lines(cell(...village(row[0],row[1])),row);
}

export function yardPlay(c,x,z,modern){
  const b=c.detail,red=col(modern?'#c73648':'#a95142'),blue=col('#44799a'),sun=col('#e5bb3e');
  const ground=c.at(x,z);
  const P=(u,h,v)=>[x+u,ground+h,z+v],foot=(u,v)=>[x+u,c.at(x+u,z+v)-.18,z+v];
  for(const u of [-.89,.89])for(const d of [-.8,.8])beam(b,foot(u,d),P(u,3.21,d),.13,.13,iron);
  for(let i=0;i<9;i++)beam(b,P(-.92,1.46,-.8+.2*i),P(.92,1.46,-.8+.2*i),.195,.115,rut);
  for(const d of [-.79,.79])beam(b,P(-.86,2.68,d),P(.86,2.68,d),.067,.07,iron);
  for(let j=0;j<6;j++)beam(b,P(-.73,1.4-j*.23,.96+j*.22),P(-.055,1.4-j*.23,.96+j*.22),.23,.11,rails);
  for(const u of [-.8,.034]){
    const low=P(u,.9,2.28);
    beam(b,P(u,2.59,.86),low,.073,.074,red);
    beam(b,foot(u,2.28),low,.079,.079,red);
  }
  for(const d of [-.74,.74]){
    b.quad(P(.12,1.53,d),P(.83,1.53,d),P(.83,2.56,d),P(.12,2.56,d),red);
    beam(b,P(.123,2.55,d),P(.83,2.55,d),.189,.16,red);
    beam(b,P(.14,1.56,d),P(.8,1.56,d),.086,.13,sun);
  }
  b.quad(P(-.85,1.53,.51),P(-.85,1.53,-.51),P(-.85,2.45,-.51),P(-.85,2.45,.51),sun);
  const end=c.at(x-4.24,z)-ground+.24;
  b.quad(P(-.88,1.53,-.44),P(-.88,1.53,.44),P(-4.24,end,.44),P(-4.24,end,-.44),metal);
  for(const d of [-.46,.46]){
    beam(b,P(-.88,1.56,d),P(-4.24,end+.056,d),.082,.18,blue);
    beam(b,foot(-4.24,d),P(-4.24,end,d),.073,.08,iron);
  }
  // Seesaw with two hand rails and a two-seat swing in the same court.
  for(const d of [4.2,4.85])beam(b,foot(-5,d),P(-5,.66,d),.21,.21,wire);
  beam(b,P(-7.06,.22,4.5),P(-3.01,1.06,4.5),.31,.138,blue);
  for(const q of [-1,1]){
    const h=.69+q*.38;
    beam(b,P(-5+q*1.87,h-.01,4.5),P(-5+q*1.45,h,4.5),.41,.135,sun);
    beam(b,P(-5+q*1.33,h,4.5),P(-5+q*1.33,h+.35,4.5),.066,.069,iron);
  }
  for(const u of [2.85,6.45])for(const d of [3.4,5.6])
    beam(b,foot(u,d),P(u,2.63,4.5),.099,.1,blue);
  beam(b,P(2.76,2.63,4.5),P(6.54,2.63,4.5),.15,.14,iron);
  for(const u of [3.87,5.38]){
    for(const q of [-.32,.32])beam(c.fine,P(u+q,.58,4.5),P(u+q,2.64,4.5),.036,.033,iron);
    beam(b,P(u-.35,.56,4.5),P(u+.35,.56,4.5),.44,.097,red);
  }
}

function yardLight(c,x,z,high=4.4){
  const at=c.at(x,z),b=c.detail;
  shell(b,x,z,at-.16,at+.4,.16,.105,iron,7);
  shell(b,x,z,at+.38,at+high,.066,.047,iron,7);
  shell(b,x,z,at+high-.25,at+high+.044,.103,.3,col('#ebe7ca'),8);
  shell(b,x,z,at+high+.044,at+high+.18,.34,.079,iron,8);
}

export function publicSpaces(c,current=c){
  // School forecourt and the narrow gravel strip on the post-office side.
  floor(c,[408,122,417,118,446,119,452,126,444,130,431,133,419,131,408,127],gravel,.071,2.7);
  hardstand(c,421,119.35,440,123.28,paving,.095,2.3);
  floor(c,[574,166,579,158,605,158.2,606,165,599,169,577,167],col('#b5aa92'),.055,2.4);
  floor(c,[579,157.6,603,158.2,603,159.8,579,159.5],paving,.087,1.8);
  for(const [x,z,a] of [
    [411,126,90],[450,126,270],[419,189,88],[450,181,272],[525,173,0],[602,170,1],[562,420,90],
    [478,237,180],[470,238,182],[506,413,180],[676,393,180]
  ])bench(c.detail,c.at,[...village(x,z),a],.054);
  for(const [x,z] of [[449,125],[582,166],[564,420],[473,237]])bin(c.detail,c.at,village(x,z),iron,.05);
  for(const [x,z] of [[444,127],[417,130],[542,157],[522,166],[485,174],[453,204],[408,201],[589,169],[597,222],[465,239],[535,337]])yardLight(c,...village(x,z));
  presentYard(current);
}

function presentYard(c){
  // New housing compound. Outdoor play, exercise frames, paved perimeter and a car park.
  hardstand(c,488,46,531,91,col('#b9b6ab'),.063,3.7);
  hardstand(c,496,55,521,83,col('#8d9b8f'),.082,3.6);
  hardstand(c,498,60,517,80,col('#9b7461'),.096,3.4);
  hardstand(c,575,20,604,49,asphalt,.056,3);
  hardstand(c,575,65,592,84,gravel,.054,2);
  // Narrow sections follow the slope at the underground parking entrance.
  const apron=col('#aaa999');
  ribbon(c.loose,c.at,trace(outline([484,17,482,110]),1.57),[-4,-2,0,2,4,6,8],.045,apron);
  hardstand(c,490,20,500,50,apron,.051,2.6);
  hardstand(c,497.72,36.65,501.32,42.35,asphalt,.094,1.65);
  ribbon(c.loose,c.at,trace(outline([486,117,555,119]),1.62),[-5,-3,-1,1,3,5],.047,col('#aaa79b'));
  ribbon(c.loose,c.at,trace(outline([555,36,556,115]),1.58),[-5,-3,-1,1,3,5],.047,col('#bdbbb0'));
  ribbon(c.loose,c.at,trace(outline([549.73,66.3,556.19,66.45]),.84),[-1.3,0,1.3],.088,paving);
  for(let x=578;x<=599.7;x+=2.66)for(const z of [24,38]){
    const path=trace([village(x,z),village(x,z+5.12)],1.5);
    ribbon(c.detail,c.at,path,[-.045,.045],.104,rails);
  }
  for(const [x,z,a,model,swatch] of [
    [579.3,26.7,0,'compact','#ddd9cf'],[584.7,26.6,180,'sedan','#47718e'],
    [590.01,26.6,0,'crossover','#79838c'],[598,26.6,180,'van','#f0eddc'],
    [582,40.41,180,'compact','#872d28'],[595.3,40.6,0,'vaz2109','#aaa9a2'],
    [582,76,90,'sedan','#4e575d'],[600.4,161.1,90,'niva','#d2cebc']
  ]){
    parkedCar({b:c.detail,collision:c.collision,detail:draw=>draw(c.fine)},
      [...village(x,z),a,model,swatch],(x,z)=>c.at(x,z)+.081);
  }
  yardPlay(c,...village(507,67),true);
  // Basketball stand and low yellow exercise bars behind the climbing frame.
  const [x,z]=village(508,54),goal=c.at(x,z),b=c.detail;
  beam(b,[x,goal-.05,z],[x,goal+3.42,z],.097,.097,metal);
  beam(b,[x-.92,goal+3.36,z+.052],[x+.92,goal+3.36,z+.052],.095,1.07,col('#e4e5d9'));
  const hoop=circle3(x,goal+3.055,z+.37,.28);
  for(let i=1;i<hoop.length;i++)beam(b,hoop[i-1],hoop[i],.038,.034,col('#b3523b'));
  for(let x=493;x<=495;x+=2)for(let z=74;z<=78;z+=2){
    const [a,b]=village(x,z),h=c.at(a,b);
    beam(c.detail,[a,h-.16,b],[a,h+2.28,b],.104,.106,iron);
    if(z<78)beam(c.detail,[a,h+2.14,b],[a,h+2.14,b+2],.065,.067,col('#d2ab45'));
  }
  for(const [x,z,a] of [
    [498,84,0],[502,84,0],[519,84,0],[522,64,270],[518,53,180],[583,271,0]
  ])bench(c.detail,c.at,[...village(x,z),a],.054);
  for(const [x,z] of [[500,84],[523,66]])bin(c.detail,c.at,village(x,z),iron,.05);
  for(const [x,z] of [[493,49],[490,71],[496,83],[522,80],[523,53],[551,31],[554,86],[556,106],[575,20],[600,46]]){
    yardLight(c,...village(x,z));
  }
}
function circle3(x,y,z,r){
  return Array.from({length:13},(_,i)=>[x+Math.cos(i*Math.PI/6)*r,y,z+Math.sin(i*Math.PI/6)*r]);
}


function reedBed(c,x,z,k) {
  const seed=k*37+51;
  for(let i=0;i<11;i++){
    const a=seed+i*2.37,d=(i%4)*.125,dx=Math.cos(a),dz=Math.sin(a);
    const baseX=x+d*dx,baseZ=z+d*dz,r=.047;
    const y=c.at(baseX,baseZ)-.085,h=.58+.087*((seed+11*i)%7);
    c.fine.face([baseX+r*dx,y,baseZ-r*dz],[baseX-r*dx,y,baseZ+r*dz],
      [baseX+.26*dz,y+h,baseZ+.27*dx],i%3?grass:straw);
  }
}
export function shore(c){
  const wet=col('#776e52'),dry=col('#978561'),stream=col('#66887b'),foam=col('#95ad9d');
  let seed=0;
  for(const reach of plan.reaches){
    const strip=trace(reach,2.62),end=strip.at(-1).s;
    let prev;
    for(const t of strip){
      const width=Math.abs(t.x-12339)<20&&t.z> -4950 ? .6:.88;
      const P=(q,level)=>[t.x+t.nx*q,level,t.z+t.nz*q];
      const shore=(q,raise)=>P(q,Math.max(t.y+.015,c.at(t.x+t.nx*q,t.z+t.nz*q)+raise));
      const points=[shore(-width-.58,.045),P(-width,t.y+.035),P(width,t.y+.035),shore(width+.58,.045)];
      if(prev){
        for(let j=0;j<3;j++){
          c.b.quad(prev[j],points[j],points[j+1],prev[j+1],j===1?stream:dry);
        }
        if(seed%12===3) {
          const a=prev[1],b=prev[2];
          c.detail.face([a[0],a[1]+.011,a[2]],P(-width*.8,t.y+.044),[b[0],b[1]+.011,b[2]],foam);
        }
      }
      if(seed%11===0&&t.s>8&&t.s<end-8){
        const [x,,z]=points[seed%2?0:3];reedBed(c,x,z,seed);
      }
      prev=points;seed++;
    }
  }
  let prev;
  for(const t of trace([...plan.pond,plan.pond[0]],1.95)){
    const ny=(q,dy)=>[t.x+t.nx*q,Math.max(plan.level+dy,c.at(t.x+t.nx*q,t.z+t.nz*q)+.046),t.z+t.nz*q];
    const w=.82+.34*Math.sin(t.s*.123);
    const pts=[ny(-.28,-.065),ny(.08,.031),ny(w,.095),ny(w+.55,.172)];
    if(prev){
      const gap=Math.hypot(t.x-12706,t.z+4947)<3.2||Math.hypot(t.x-12885,t.z+4976)<3.2;
      if(!gap)for(let j=0;j<3;j++)c.b.quad(prev[j],pts[j],pts[j+1],prev[j+1],j===0?wet:j===1?dry:straw);
      if(!gap&&(seed%13===3||seed%13===4))reedBed(c,pts[1][0],pts[1][2],seed);
    }
    prev=pts;seed++;
  }
}
