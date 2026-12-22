// One set of tap, trough, gate and floor coordinates from castingHouse().
// The underside, the walkable deck and the metal animations share it.
import * as THREE from 'three';
import {axes,clamp,mix,smooth,ramp,pourRate,rawLevel,RUN_SPEED,filled} from './plant_melt_plan.js';
import {group,frame,tools,shopMaterial,shopShadows,boxBlock,hits,jet,shower,bloom,xyz,col,
  tau,steel,iron,mill,rail,oil,slab,rust,copper,ochre,dark,coke,pale,light,white,fire,molten,slag,signal,zinc,glass} from './plant_metal_art.js';

function onSegment(s,q,a,b){
  const ds=b[0]-a[0],dq=b[1]-a[1];
  const u=clamp(((s-a[0])*ds+(q-a[1])*dq)/Math.max(1e-7,ds*ds+dq*dq));
  return Math.hypot(s-a[0]-u*ds,q-a[1]-u*dq);
}
function runnerLight(T,root,way,slagStream,delay){
  const b=new T(),{points,half}=way;
  // Carry stationing along the surface. The inside and outside edges use the
  // same miter as the refractory walls, including both bends on No.2.
  let length=0,prev;
  const unit=(p,q)=>{const dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy);
    return [dx/l,dy/l]};
  for(let i=0;i<points.length;i++){
    const p=points[i],a=i?unit(points[i-1],p):unit(p,points[1]);
    const d=i<points.length-1?unit(p,points[i+1]):a;
    const k=(half-.018)/(1+a[0]*d[0]+a[1]*d[1]);
    const section=[-1,1].map(t=>[p[0]-t*(a[1]+d[1])*k,p[2]+(slagStream?.108:.121),p[1]+t*(a[0]+d[0])*k]);
    if(prev){
      const next=length+Math.hypot(p[0]-points[i-1][0],p[1]-points[i-1][1]);
      b.quad(prev[0],section[0],section[1],prev[1],col(white),[[length,0],[next,0],[next,1],[length,1]]);
      length=next;
    }
    prev=section;
  }
  const u={t:{value:0},origin:{value:delay},advect:{value:RUN_SPEED},speed:{value:slagStream?.75:1.64},hue:{value:slagStream?.0:1.0}};
  const mat=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:u,
    vertexShader:`varying vec2 uvRun;
    void main(){uvRun=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 uvRun;uniform float t,origin,advect,speed,hue;
    void main(){
      float tm=t-origin-uvRun.x/advect;
      float power=smoothstep(1.,3.,tm)*(1.-smoothstep(28.,31.,tm));
      if(power<.025)discard;
      float v=uvRun.y*2.-1.;
      float s=uvRun.x-t*speed;
      float wave=.5+.22*cos(22.*s+v*3.)+.17*sin(7.*s+v*1.2)+.09*sin(s*51.+v*15.);
      float core=smoothstep(.03,.98,1.-abs(v)*.73+.51*(wave-.5));
      vec3 lum=mix(vec3(1.,.132,.011),vec3(1.,.61+.27*hue,.08+.39*hue),core);
      gl_FragColor=vec4(mix(vec3(.2,.095,.044),lum,power),1.);
    }`});
  const mesh=b.mesh(mat);mesh.receiveShadow=false;mesh.name=slagStream?'Верхний слой · шлак':'Чугун в желобе';root.add(mesh);
  const end=delay+length/RUN_SPEED;
  return {end,draw(t){mesh.visible=t>1+delay&&t<31+end;u.t.value=t}};
}
function castDecor(T,root,ctx,m) {
  const {c,blocks,ways,axis}=ctx;
  const {s0,s1,q0,q1,fs,fq,deck,eave,r,pour,slag:slagS,ironRoad,slagRoad,n}=c;
  const first=!c.openSkip,dir=Math.sign(pour-fs),tap=ways[0].points[0];
  const K=tools(T,root,m),{box,bar,rod,tube,drum,truss,face,girder,fence,disk}=K;
  const skinH=eave-deck,R=r*1.05;
  const block=(...v)=>boxBlock(blocks,...v);
  const emit=[];
  let rng=3952;const random=()=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng/4294967296};
  // Service runs, conduit drops and wall-mounted work lights. Break above doors.
  for(const sign of [-1,1]) {
    const q=sign<0?q0+.52:q1-.52;
    for(let j=0;j<4;j++) {
      const y=skinH-.85-j*.257;
      const a=sign>0?s0+2.75:s0+.52;
      const d=first&&sign<0?s1-1.27:s1-.64;
      drum([a,q,y],[d,q,y],j?.065:.146,j===1?copper:j===3?rail:steel,8);
      for(let i=0;i<n;i++){
        const x=mix(a,d,(i+.41)/n);
        drum([x,q,y],[x+.134,q,y],j?.096:.19,iron,8);
      }
    }
    for(let i=1;i<n;i++){
      const x=mix(s0,s1,i/n);
      bar([x,q+sign*.48,skinH-1.86],[x,q-sign*.24,skinH-1.86],.122,.14,iron);
      bar([x,q-sign*.24,skinH-1.86],[x,q-sign*.24,skinH-.61],.093,.12,dark);
      if(i%2===0){
        bar([x,q,skinH-1.8],[x,q-sign*.86,skinH-2.32],.151,.114,iron);
        const e=q-sign*.86,y=skinH-2.56;
        rod(x,e,y,.36,.27,oil,.14,10,false);
        disk(x,e,y-.01,.289,light,12);emit.push([x,e,y-.036,1.29]);
      }
    }
  }
  const top=skinH-.45;
  for(let j=1;j<n;j++) {
    const x=mix(s0,s1,j/n);
    if(Math.abs(x-fs)<r+5.62)continue;
    const y=top+.216;
    const mid=.5*(q0+q1);
    const peak=top+(first?2.19:4.7);
    for(const q of [q0+.4,q1-.4]){
      bar([x,q,y],[x,mid,peak],.135,.116,steel);
      for(let n=1;n<7;n++){
        const v=mix(q,mid,n/7);
        bar([x,v,top],[x,v,mix(y,peak,n/7)],.08,.071,steel);
        bar([x,mix(q,mid,(n-1)/7),top],[x,v,mix(y,peak,n/7)],.068,.063,steel);
      }
    }
  }
  // Floor surface follows the perimeter and actual deck openings. Narrow
  // steel expansion joints and pitted sand edges instead of a second floor.
  const onFloor=(x,q)=>{
    if(Math.hypot(x-fs,q-fq)<r+.69)return false;
    if(c.towerSlots.some(([a,b,u,v])=>x>a-.2&&x<b+.2&&q>u-.2&&q<v+.2))return false;
    if(Math.hypot(x-pour,q-ironRoad)<.82||Math.hypot(x-slagS,q-slagRoad)<.85)return false;
    return true
  };
  for(let i=0;i<Math.ceil((s1-s0)/2.12);i++) {
    const x=s0+.92+i*2.12;if(x>s1-.31)break;
    for(let j=0;j<Math.ceil((q1-q0)/1.58);j++) {
      const q=q0+.84+j*1.58;if(q>q1-.85||x>s1-1.09)continue;
      if(!onFloor(x-.94,q-.72)||!onFloor(x+.94,q+.72)||!onFloor(x-.94,q+.72)||!onFloor(x+.94,q-.72)||!onFloor(x,q))continue;
      
      const tone=[0x837061,0x967958,0x8e7660,0x786456,0x817367][Math.floor(5*random())];
      face([x-.916,q-.77,.013],[x+1.174,q-.77,.013],[x+1.174,q+.78,.013],[x-.916,q+.78,.013],tone);
    }
  }
  for(const w of ways){
    for(let i=1;i<w.points.length;i++){
      const [a,u,h]=w.points[i-1],[d,v,b]=w.points[i];
      const l=Math.hypot(d-a,v-u);if(l<.39)continue;
      const ds=(d-a)/l,dq=(v-u)/l;
      for(const k of [-1,1]){
        const pt=(s,q,y)=>[a+ds*s-dq*q*k,u+dq*s+ds*q*k,y];
        const reach=w.half+.32;
        for(let j=.25;j<l-.11;j+=.32+random()*.26) {
          const rad=.088+random()*.13;
          const q=reach+random()*.23;
          const [x,z]=pt(j,q,.0);
          if(!onFloor(x,z)||ways.some(ch=>ch.points.slice(1).some((b,i)=>onSegment(x,z,ch.points[i],b)<ch.half+.17)))continue;
          rod(x,z,.012,rad,.035+random()*.096,random()<.46?slab:0x685345,rad*.49,5);
        }
        for(let j=1.52;j<l-.8;j+=2.24){
          const p=pt(j,w.half+.21,.047),t=pt(j,w.half+.215,mix(h,b,j/l)+.16);
          bar(p,t,.109,.084,steel);
          bar(pt(j-.13,w.half+.38,.042),pt(j+.13,w.half+.38,.042),.32,.064,iron);
        }
      }
    }
  }
  // Armoured tap block, curved cooling manifold and drops. Leave the tap,
  // observation gap and both machine sweeps free.
  const X=(a,q,h)=>[tap[0]+dir*a,tap[1]+q,h];
  for(const k of [-1,1]){
    for(let i=0;i<4;i++){
      const angle=(i+1)*.174;
      const p=x=>[fs+dir*(r+.31+x)*Math.cos(angle),fq+k*(r+.31+x)*Math.sin(angle)];
      const [x,z]=p(0);
      if(Math.abs(x-fs)<.5)continue;
      const low=1.12+random()*.29;
      tube([[x,z,3.13],[x,z,low+.33],[...p(-.061),low],[...p(-.42),low]],.084,i%2?steel:copper,8,true);
      drum([x,z,2.15],[x,z,2.26],.149,dark,9);
    }
    const a=[];
    for(let j=0;j<10;j++){
      const angle=.1+j*.11;
      a.push([fs+dir*(r+.41)*Math.cos(angle),fq+k*(r+.41)*Math.sin(angle),3.19]);
    }
    tube(a,.149,steel,10);
    bar(X(.052,k*.56,.17),X(.052,k*.56,1.25),.136,.18,rust);
    for(const y of [.28,.79,1.15])drum(X(.013,k*.56,y),X(.18,k*.56,y),.073,zinc,6);
    bar(X(.03,k*.45,1.31),X(.14,k*.71,1.25),.117,.09,slab);
    // Feeder cabinet for one stationary machine, handrails and hydraulic lines.
    const zz=tap[1]+k*2.11,xx=tap[0]+dir*3.42;
    block(xx+dir*.14,zz-k*.13,4.55,1.65,-.1,2.11);
    block(tap[0]+dir*2.94,tap[1]+k*3.65,.76,1.03);
    for(const f of [-1,1]) {
      const q=zz+f*.42;
      bar([xx-.66,q,.285],[xx+.66,q,.285],.119,.15,dark);
      for(const u of [-.56,.56])rod(xx+u,q,.18,.064,.18,zinc,.064,6);
    }
    for(let j=0;j<3;j++){
      const z=zz+k*(.13+j*.113);
      tube([[xx,z,.61],[xx-dir*.6,z+k*.14,.28],[xx-dir*.81,z+k*.25,.12],
        [xx-dir*.81,z+k*.71,.09],[xx-dir*.58,tap[1]+k*3.42,.27]],.04,oil,6);
    }
    const x=xx+dir*.56;
    for(const j of [-1,1])drum([x,zz+j*.27,.8],[x+.18,zz+j*.27,.8],.079,rail,8);
  }
  for(let n=0;n<7;n++)bar(X(.2,-.51+n*.17,1.1),X(.35,-.49+n*.17,1.29),.14,.125,iron);
  disk(tap[0]+dir*1.41,tap[1],2.265,.201,light,12);
  emit.push([tap[0]+dir*1.41,tap[1],2.238,1.22]);
  // Water and service columns line each rail door. Clear strips in front
  // of both openings have no diagonal bracing below the deck.
  const zInner=first?s1:s0,j=first?-1:1;
  for(let u=1;u<Math.floor((s1-s0-5.1)/5.68);u++){
    const x=zInner+j*(u*5.68);
    if(Math.abs(x-fs)<r+1.1)continue;
    const h=ctx.ground(x,0)-c.deck;
    const q=(ironRoad+slagRoad)*.5;
    for(const v of [q0+.92,q,q1-1.08]){
      if(Math.hypot(x-pour,v-ironRoad)<1.8||Math.hypot(x-slagS,v-slagRoad)<1.7)continue;
      if(c.towerSlots.some(([a,b,m,n])=>x>a&&x<b&&v>m&&v<n))continue;
      const y=ctx.ground(x,v)-deck-.17;
      box(x,v,y,.41,.43,-y-.485,steel);
      box(x,v,y,.77,.76,.75,slab);
      box(x,v,-.89,.72,.72,.38,iron);
      for(const sign of [-1,1])bar([x,v,-1.76],[x+sign*.99,v,-.61],.161,.176,iron);
      for(let l=0;l<4;l++)box(x,v,y+.78+l*.236,.446,.46,.137,l%2?oil:signal);
      block(x,v,.78,.81,y,-y-.49);
    }
    const h1=h+.04;
    if(u%2===1)for(const v of [q0+1.24,q1-1.48]){
      bar([x,v,-.63],[x,v,-1.24],.062,.062,steel);
      disk(x,v,-1.34,.23,light,9);emit.push([x,v,-1.39,.94]);
    }
  }
  // Supports for the upper tray and access along the cool (outer) wall.
  const v=q1-1.21;
  girder([s0+.32,v,-.716],[s1-.32,v,-.716],.36,.52,iron);
  if(!first){
    const x=s0+16.6;
    for(const u of [x-6,x+4.5]){
      box(u,q1-1.58,0,3.3,2.49,2.12,mill);
      box(u,q1-1.58,2.12,3.52,2.64,.203,iron);
      for(let i=-1;i<=1;i++)box(u+i*.97,q1-2.858,.92,.897,.07,.888,glass);
      for(const sign of [-1,1])box(u+sign*1.71,q1-1.58,.26,.17,2.69,.24,rust);
      block(u,q1-1.58,3.61,2.73,0,2.37)
    }
    for(const k of [0,1,2]) {
      const x=s0+11+k*1.22;
      rod(x,q0+1.37,.013,.434,.81,rust,.426,12);
      for(const y of [.16,.56,.82])rod(x,q0+1.37,y,.442,.057,dark,.441,12);
      block(x,q0+1.37,.88,.88)
    }
  }else block(-.55,q0+1.59,13.73,2.75,0,3.23);
  // Hand tools and stands grouped along one side. Keep the stairs clear.
  for(const x of [zInner+j*6.35,zInner+j*15.61]){
    const q=q1-.87;
    box(x,q,.015,3.91,.71,.178,iron);
    for(const k of [-1,1]){
      box(x+1.56*k,q,.168,.162,.14,1.31,rust);
      bar([x+1.56*k,q-.27,1.06],[x+1.56*k,q+.27,1.06],.115,.113,steel);
    }
    for(let j=0;j<4;j++)drum([x-2.1,q-.21+.119*j,1.177],[x+1.93+j*.13,q-.21+.119*j,1.177],.045,j%2?zinc:steel,7);
    block(x,q,4.61,.8)
  }
  tapGear(K,ctx,emit);
  railDeckDetails(K,ctx,emit);
  K.finish('Литейный двор · настил, пульты и охлаждение');
  bloom(root,'Рабочее освещение',emit,0xffe6b4)(.82);
}


export function castFloor(T,scene,c,terrain){
  const {s0,s1,q0,q1,fs,fq,r,deck,pour,ironRoad,slag:slagS,slagRoad,h,sideGate,frontGate}=c;
  const first=!c.openSkip,dir=Math.sign(pour-fs);
  const axis=axes(h.x,h.z,h.angle??60,deck);
  const root=frame(scene,'Литейный двор '+(first?'ДП-1':'ДП-2 бис'),axis);
  const m=shopMaterial(root);
  const ways=c.channels.map(w=>({...w,points:w.points.map(([x,y,z])=>[...axis.local(x,z),y-deck])}));
  const ground=(s,q)=>terrain.heightAt(...axis.world(s,q));
  const blocks=[];
  castDecor(T,root,{c,blocks,ways,axis,ground},m);
  const shading=[...blocks,[fs-r-.58,fq-r-.58,fs+r+.58,fq+r+.58,-7,6]];
  for(const w of ways)for(let i=1;i<w.points.length;i++){
    const a=w.points[i-1],b=w.points[i],l=Math.hypot(a[0]-b[0],a[1]-b[1]),n=Math.ceil(l/.63);
    for(let k=0;k<=n;k++)boxBlock(shading,mix(a[0],b[0],k/n),mix(a[1],b[1],k/n),1.26,1.26,0,1.131);
  }
  shopShadows(m,shading,[s0-1,q0-1,s1-s0+2,q1-q0+2],c.ground-deck,0);
  const iron=[];
  for(const w of ways.slice(0,-1))iron.push(runnerLight(T,root,w,false,iron.at(-1)?.end??0));
  const forkDelay=Math.abs(ways[0].points[0][0]-slagS)/RUN_SPEED;
  const waste=runnerLight(T,root,ways.at(-1),true,forkDelay);
  const delays=[iron.at(-1).end,waste.end];
  const a=ways[0].points[0],b=ways[0].points[1];
  const tapJet=jet(root,'Выпуск из лётки',.135,white);
  const tapSpark=shower(root,'Искры у лётки',97,.96);
  const tapGlow=bloom(root,'Выпуск чугуна',[[a[0]+dir*.38,a[1],.72,3.97],
    [a[0]+dir*2.65,a[1],.63,2.2],[b[0],b[1],.56,2.04]],0xff8735);
  const branch=jet(root,'Переток шлака через порог',.174,fire);
  const spots=m.userData.spots;
  const outlets=[[pour,ironRoad,c.ironLine],[slagS,slagRoad,c.slagLine]].map(([s,q,line],i)=>{
    const [X,Y,Z]=line.point(line.project(axis.world(s,q)).s);
    const [x,v]=axis.local(X,Z),y=Y-deck+1.43;
    const end=ways.at(i-2).points.at(-1);
    const lip=[end[0],end[1],end[2]+.113];
    const corner=[s,q,.037];
    const tone=i?fire:white;
    const short=jet(root,'Слив с носка',i?.11:.135,tone);
    const fall=jet(root,i?'Шлак в чашу':'Чугун в ковш',i?.102:.123,tone);
    const spark=shower(root,i?'Шлаковая чаша':'Наполнение ковша',i?44:87,i?.53:.89);
    const glow=bloom(root,'Отсвет в подмостовом пространстве',[[x,v,y+1.7,3.6],[s,q,-.37,2.36]],i?0xff651e:0xff9b45);
    let pool;
    if(i){
      const k=tools(T,root,m);
      k.disk(0,0,0,1.26,slag,23);
      for(let j=0;j<10;j++){
        const r=.84+.085*(j%4),a=tau*j/10;
        k.rod(r*Math.cos(a),r*Math.sin(a),-.01,.165,.025,j%2?rust:0x9f3d22,.11,6);
      }
      pool=k.finish('Зеркало шлака');
    }
    return (t,volume)=>{
      const flow=pourRate(t-delays[i]);
      const H=y+(i?.55+.79*filled(t,delays[i]+.11):.115+volume*1.797);
      short(lip,corner,flow);
      fall(corner,[x,v,H],flow);
      spark(t,[x,v,H],flow);
      glow(flow*.82);
      if(pool){pool.position.set(x,H,v);pool.scale.setScalar(.76+.19*filled(t,delays[i]+.11))}
      spots[i+2].set(x,y+1.93,v,6.15*flow);
      spots[i+4].set(s,.34,q,4.26*flow);
    };
  });
  function set(t){
    const flow=pourRate(t);
    const volume=first?.045+.85*filled(t,delays[0]+.11):rawLevel(t,delays[0]+.11);
    m.userData.clock.value=t;
    for(const part of iron)part.draw(t);
    waste.draw(t);
    tapJet([a[0]+dir*.17,a[1],.577],[a[0]+dir*.94,a[1],.58],flow);
    branch([slagS,a[1]+dir*.07,.489],ways.at(-1).points[0].map((p,i)=>i===2?p+.1:p),pourRate(t-forkDelay));
    tapSpark(t,[a[0]+dir*.68,a[1],.57],flow);
    tapGlow(flow);
    spots[0].set(a[0]+dir*.84,1,a[1],7.16*flow);
    spots[1].set(b[0],.88,b[1],5.36*pourRate(t-forkDelay));
    for(const draw of outlets)draw(t,volume);
  }
  // Feet and eye are distinct. The rail level remains usable beneath the
  // hot floor. The only ways up on foot are the two existing stair flights.
  const [l,rgt]=sideGate,[u,v]=frontGate;
  const toe=axis.local(c.lower[0],c.lower[2])[0],landing=h.trussBand?s0+.11:l;
  const rise=(s,q)=>{
    if(s>=toe-.14&&s<=landing&&Math.abs(q-q1-.99)<.51)
      return mix(c.lower[1]+.12,deck,ramp(s,toe,landing));
    if(s>=landing-.02&&s<rgt-.12&&q>=q1+(s<l?.45:-.55)&&q<q1+1.46)return deck;
    if(h.trussBand){
      if(Math.abs(s-s1-.93)<.5&&q>=u-4.89&&q<u)
        return mix(ground(s1+.93,u-4.78),deck,ramp(q,u-4.78,u));
      if(s>=s1-.45&&s<s1+1.4&&q>=u&&q<v-.09)return deck;
    }
  };
  const inside=(s,q)=>s>=s0-.36&&s<=s1+.36&&q>=q0-.36&&q<=q1+.36;
  const upper=(feet)=>feet!==undefined&&feet>deck-1.21;
  function height(s,q,feet){
    const stairs=rise(s,q);
    if(stairs!==undefined&&(feet===undefined||Math.abs(feet-stairs)<.84))return stairs;
    if(inside(s,q))return upper(feet)?deck:ground(s,q)+.049;
  }
  function pass(s,q,feet){
    const stairs=rise(s,q);
    if(stairs!==undefined&&(feet===undefined||Math.abs(feet-stairs)<.84)){
      if(q>q1-.55&&q<q1+.46&&s<l+.285)return false;
      if(q>q1-.55&&q<q1+.46&&s>rgt-.286)return false;
      return true;
    }
    if(!inside(s,q)){
      if(feet!==undefined&&feet>ground(s,q)+.74&&
         (s>toe-.6&&s<rgt+.6&&Math.abs(q-q1-.92)<1.16 ||
          h.trussBand&&q>u-5.17&&q<v+.6&&Math.abs(s-s1-.92)<1.13))return false;
      return;
    }
    const up=upper(feet);
    if(feet!==undefined&&!up&&feet>ground(s,q)+.97)return false;
    if(Math.min(s-s0,s1-s,q-q0,q1-q)<.39){
      if(up)return false;
      const near=first?s>s1-.4:s<s0+.4;
      // Every third side bay is open under the casting deck. Match the
      // 0.24 m jambs left by the siding builder and allow for the column.
      const pitch=(s1-s0)/c.n,j=Math.floor((s-s0)/pitch),u=s-s0-j*pitch;
      const side=q<q0+.4&&j>=0&&j<c.n&&j%3===1&&u>.78&&u<pitch-.78;
      if(!side&&(!near||Math.min(Math.abs(q-ironRoad),Math.abs(q-slagRoad))>1.76))return false;
    }
    if(Math.abs(s-fs)<r+.87&&Math.abs(q-fq)<r+.87)return false;
    if(up&&c.towerSlots.some(([a,b,u,v])=>s>a-.26&&s<b+.26&&q>u-.26&&q<v+.26))return false;
    if(hits(blocks,s,q,up?0:ground(s,q)-deck))return false;
    if(up){
      if(s<s0+.663||s>s1-.663&&(!first||q>frontGate[1]))return false;
      if(ways.some(w=>w.points.slice(1).some((d,i)=>onSegment(s,q,w.points[i],d)<w.half+.53)))return false;
      if(Math.hypot(s-pour,q-ironRoad)<1||Math.hypot(s-slagS,q-slagRoad)<.9)return false;
      if(Math.abs(s-a[0]-dir*2.29)<2.87&&Math.abs(q-a[1])<3.44)return false;
    }else if(Math.abs(q-slagRoad)<1.98&&[slagS,...h.slagCarts].some(z=>Math.abs(z-s)<4.9))return false;
    return true;
  }
  return {root,axis,c,ways,blocks,delays,set,pass,height};
}


// Equipment on the casting platform, right up to the lip. Left and right
// are referred to the actual tap face, since the two yards face opposite ways.
function tapGear(K,ctx,emit){
  const {c,ways,blocks}=ctx;
  const {s0,s1,q0,q1,fs,fq,r,n,pour,ironRoad,slag:skim,slagRoad,deck,eave}=c;
  const dir=Math.sign(pour-fs),[tap,lane]=ways[0].points[0],big=!!c.openSkip;
  const X=(v,z,h)=>[tap+dir*v,lane+z,h];
  const {box,bar,drum,tube,rod,face,fence,stair,girder}=K;
  const block=(...x)=>boxBlock(blocks,...x);
  for(const k of [-1,1]){
    const q=2.11*k,z=k*1.55;
    // Slew bearing, retaining dogs, flexible bundles, sockets and two-way
    // supports for the hydraulic ram and the stationary drill.
    const x=tap+dir*3.42;
    rod(x,lane+q,.024,.837,.181,iron,.85,18);
    rod(x,lane+q,.181,.674,.25,steel,.623,18);
    rod(x,lane+q,.439,.575,.053,rail,.599,18);
    for(let j=0;j<12;j++){
      const v=tau*j/12;
      rod(x+Math.sin(v)*.732,lane+q+Math.cos(v)*.732,.197,.062,.108,rail,.055,6);
    }
    for(const sign of [-1,1]){
      const offset=k<0?.46:.578;
      const d=z+sign*offset;
      bar(X(2.659,q+sign*.362,.484),X(3.97,d,1.31),.134,.156,steel);
      bar(X(3.975,d,1.312),X(4.82,d,1.31),.128,.197,iron);
      drum(X(4.58,d-.128,1.37),X(4.58,d+.138,1.37),.161,iron,10);
      drum(X(4.58,d-.143,1.37),X(4.58,d+.142,1.37),.089,rail,9);
      drum(X(2.549,q+sign*.365,.644),X(3.642,d,1.665),.11,rust,10);
      drum(X(3.639,d,1.653),X(3.971,d,1.861),.073,rail,9);
      bar(X(4.47,d,1.36),X(3.96,d,1.879),.117,.132,mill);
      bar(X(3.97,d,1.861),X(3.97,z,1.861),.132,.139,iron);
    }
    const cx=2.95,cz=k*3.65;
    for(const sign of [-1,1])bar(X(cx+.33,cz+sign*.398,.15),X(cx+.33,cz+sign*.398,1.372),.052,.075,steel);
    for(const h of [.132,.921,1.392])bar(X(cx+.341,cz-.408,h),X(cx+.341,cz+.408,h),.056,.071,iron);
    for(const i of [-2,-1,0,1,2]){
      const v=cz+.143*i;
      drum(X(cx+.351,v,.726),X(cx+.373,v,.726),.052,i===-2?rust:zinc,8);
      bar(X(cx+.401,v,.721),X(cx+.401,v+.013,.749),.027,.018,dark);
      bar(X(cx+.372,v,.546),X(cx+.372,v,.241),.022,.025,dark);
    }
    // Guard rail behind the hydraulic console with a rack of drill rods.
    const wall=lane+k*4.41;
    const p=(d,z,y)=>[tap+dir*d,wall+k*z,y];
    fence(p(2.07,0,.02),p(4.839,0,.02),ochre);
    for(let j=0;j<4;j++){
      drum(p(1.82,.173,.634+j*.115),p(5.42,.173,.634+j*.115),.041,j%2?steel:rail,7);
    }
    block(tap+dir*3.58,wall,3.57,.438,0,1.013);
    // Curved and supported hose lines return to a service rack on the
    // furnace, rather than disappearing in midair next to the machine.
    for(let j=0;j<3;j++){
      const dz=.117*j;
      tube([X(3.16,q+k*(.43+dz),.654),X(3.76,q+k*(.578+dz),1.183),
        X(3.126,z+k*(.71+dz),2.098),X(2.28,z+k*(.59+dz),1.997),
        X(1.31,q+k*(.46+dz),2.339),X(.12,q+k*(.12+dz),2.57),
        X(-.49,q+k*(.13+dz),2.9)],.042,j===1?rust:oil,6);
      bar(X(1.31,q+k*.087,2.352),X(1.31,q+k*.79,2.352),.07,.052,iron);
    }
    // Lamp brackets, cast wheels and interlocking blocks at the feet.
    tube([X(1.27,q+k*.38,.13),X(1.27,q+k*.38,1.583),X(1.27,q+k*.38,2.471),
      X(1.27,q,2.682),X(1.27,q-k*.563,2.682)],.062,iron,8);
    const p0=X(1.27,q-k*.55,2.617);
    rod(p0[0],p0[1],2.424,.211,.224,steel,.091,9);
    K.disk(p0[0],p0[1],2.413,.191,light,9);
    emit.push([p0[0],p0[1],2.37,.965]);
    const u=X(1.42,k*.859,.356);
    for(let j=0;j<6;j++){
      const t=j*.362;
      box(tap+dir*(.208+t),lane+k*(.762+.126*Math.sin(t*2.13)),.035,.386,.232,.32+.127*Math.sin(1.18*j)**2,j%2?slab:rust);
    }
    for(let j=0;j<5;j++)bar(X(.184,k*.506,.293+.171*j),X(.366,k*.506,.293+.171*j),.241,.144,j%2?slab:0x6e4635);
  }
  // Lining and banks follow the sloped channel. Short irregular banks
  // bury the exposed slab lower edge without concealing the dividing sill.
  for(const [k,w] of ways.entries()){
    for(let i=1;i<w.points.length;i++){
      const [a,u,y]=w.points[i-1],[b,v,Y]=w.points[i];
      const L=Math.hypot(b-a,u-v),s=(b-a)/L,q=(v-u)/L;
      const count=Math.ceil(L/.398);
      if(L<.58)continue;
      for(const j of [-1,1]){
        const point=(t,r,h)=>[mix(a,b,t)-j*q*r,mix(u,v,t)+j*s*r,h];
        const pt=t=>{
          const variation=Math.sin(2.243*t*count+1.21*j)*.08;
          return [point(t,w.half+.145,mix(y,Y,t)+.134+variation*.436),point(t,w.half+.749+variation,.038)];
        };
        for(let m=0;m<count;m++){
          const t=m/count,p=(m+1)/count;
          const [a0,a1]=pt(t),[b0,b1]=pt(p);
          if(ways.some(o=>o!==w&&o.points.slice(1).some((v,i)=>onSegment(a1[0],a1[1],o.points[i],v)<o.half+.3)))continue;
          if(Math.hypot(a1[0]-pour,a1[1]-ironRoad)<.598||Math.hypot(a1[0]-skim,a1[1]-slagRoad)<.531)continue;
          face(a0,a1,b1,b0,[0x605342,0x665340,0x645649,0x70604b,0x645649][(m+3*i+k)%5]);
        }
      }
    }
  }
  if(big){
    // Handwheel and cheek bearings of the No.2 tipping mechanism in its
    // pouring position. The old works table lists a single tilting runner.
    const q=ironRoad+1.58;
    const u=pour+1.187;
    box(u,q,.037,1.041,.842,.351,greenBody);
    drum([pour+.517,q,.382],[u+.226,q,.382],.141,rail,12);
    drum([u-.168,q,.382],[u+.286,q,.382],.286,greenBody,16);
    drum([u+.286,q,.382],[u+.796,q,.382],.077,steel,10);
    const a=[];
    for(let i=0;i<=14;i++){
      const p=[u+.789,q+.295*Math.sin(tau*i/14),.382+.295*Math.cos(tau*i/14)];
      if(i%3===0)bar([u+.786,q,.382],p,.032,.028,rust);a.push(p);
    }
    tube(a,.033,rust,7,false);
    block(u+.19,q,1.414,.881,0,.806);
  }
}
const greenBody=0x616c58;


function railDeckDetails(K,ctx,emit){
  const {c,blocks}=ctx;
  const {s0,s1,q0,q1,fs,fq,deck,ironRoad,slagRoad,slag:slagS,pour,r,n}=c;
  const {box,bar,rod,drum,girder,fence,tube,face}=K;
  const sign=c.openSkip?1:-1,origin=sign===1?s0:s1;
  const trackMid=(ironRoad+slagRoad)/2;
  const floor=(x,q)=>ctx.ground(x,q)-deck;
  // Suspended ballast trays and a pair of water mains on the back of
  // the column row. Keep the rolling gauge of the two openings clear.
  for(const [i,v]of [trackMid,q0+1.31,q1-1.31].entries()){
    const from=origin+sign*.381,to=c.openSkip?fs-r-2.34:fs+r+2.34;
    if(i===2&&!c.openSkip)continue;
    girder([from,v,-.664],[to,v,-.664],.232,.365,iron);
    for(const u of [-1,1]){
      const q=v+.351*u;
      drum([from,q,-.984],[to,q,-.984],u===1?.117:.085,u>0?iron:steel,9);
      for(let x=origin+sign*2.9;(to-x)*sign>.4;x+=sign*5.68){
        drum([x-.059,q,-.984],[x+.059,q,-.984],.152,steel,10);
        bar([x,v-.624,-1.146],[x,v+.624,-1.146],.119,.125,iron);
        bar([x,q,-1.154],[x,q,-.467],.047,.049,dark);
        if(u===1){
          rod(x,v,-1.371,.296,.204,dark,.136,9);
          K.disk(x,v,-1.381,.283,light,12);
          emit.push([x,v,-1.392,1.27]);
        }
      }
    }
  }
  // Seams of the tapered spouts and the outer suspension arms.
  for(const [k,x,q,lip,w] of [[1,pour,ironRoad,4.06,.47],[-1,slagS,slagRoad,3.65,.39]]){
    const lo=floor(x,q)+lip;
    for(let i=0;i<3;i++){
      const t=i*.367+.16,h=mix(lo,.17,t);
      if(h>-.414)continue;
      const a=w*mix(.62,1,t)+.024;
      for(const d of [-1,1]){
        bar([x-a,q+d*a,h],[x+a,q+d*a,h],.078,.098,steel);
        bar([x+d*a,q-a,h],[x+d*a,q+a,h],.078,.098,iron);
      }
    }
    for(const j of [-1,1]){
      bar([x+j*1.359,q+k*.713,-.476],[x+j*.317,q+k*.314,lo+.28],.094,.111,steel);
      tube([[x+1.54*j,trackMid,-1.04],[x+1.532*j,q+k*.891,-.68],
        [x+j*.527,q+k*.579,-.707],[x+j*.422,q+k*.413,lo+.426]],.067,iron,7);
    }
  }
  // A darker service strip next to the rails. The side bays are left
  // open to the plant road exactly as they are in the outside model.
  for(let j=0;j<n;j++){
    const a=mix(s0,s1,j/n),b=mix(s0,s1,(j+1)/n);
    for(const [u,v] of [[q0+.102,ironRoad-1.47],[ironRoad+1.5,slagRoad-1.49],[slagRoad+1.506,q1-.116]]){
      if(Math.abs((a+b)*.5-fs)<r+3.11&&v>fq-r)continue;
      const pt=(z,l)=>[z,l,floor(z,l)+.044];
      face(pt(a,u),pt(b,u),pt(b,v),pt(a,v),j%2?0x59564e:0x5f594e);
      if(u<ironRoad-1.612||u>slagRoad){
        const q=u>slagRoad?u+.512:v-.519;
        for(const z of [.13,.61])bar(pt(mix(a,b,z),q),pt(mix(a,b,z+.289),q),.084,.018,ochre);
      }
    }
  }
  // The far side of the upper apron holds spare refractory blocks,
  // change-out runner sections, buckets and a rack of sand tools.
  const first=!c.openSkip;
  const storage=first?[[13,.24],[19,.39],[25,.27]]:[[12,.24],[19,.38],[27,.39],[34,.38]];
  for(const [i,[d,z]]of storage.entries()){
    const x=origin+sign*d,q=(first?8.3:16.83)+z;
    if(!c.openSkip&&x<-1.75)continue;
    box(x,q,.026,4.432,1.91,.136,iron);
    if(i%2===0){
      for(const y of [0,1,2])for(let j=0;j<7;j++)for(const k of [-1,1]){
        box(x+(j-3)*.604,q+k*.456,.166+y*.241,.582,.867,.221,[slab,0x826446,0x846d54,0x90754e][(j+3*y+i+k+1)%4]);
      }
      for(const k of [-1,1])box(x+1.24*k,q,.899,.096,1.826,.046,steel);
    }else{
      for(const k of [-1,1]){
        bar([x-1.932,q+k*.376,.32],[x+1.932,q+k*.376,.32],.232,.626,slab);
        bar([x-2.004,q+k*.564,.408],[x+2.004,q+k*.564,.408],.219,.616,iron);
      }
      box(x,q,.158,3.887,.848,.204,dark);
      for(const k of [-1.74,-.61,.61,1.74])box(x+k,q,.114,.114,1.604,.137,steel);
    }
    boxBlock(blocks,x,q,4.47,1.92,.015,.944);
  }
}
