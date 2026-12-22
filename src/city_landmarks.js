import * as THREE from 'three';
import { frame } from './lyamino.js';
import { beam, disc, railing, shell } from './plant.js';
import { wallText } from './plant_halls.js';
import { renderSign, wallFrame } from './architecture.js';

const color = value => new THREE.Color(value);
const iron = color('#504f49'), timber = color('#885938');
const wood = color('#a4764f'), brass = color('#7c7966');
const xz = ([x, , z]) => [x,z];

function fascia(batch,a,b,drop,paint) {
  batch.quad([a[0],a[1]-drop,a[2]],[b[0],b[1]-drop,b[2]],b,a,paint);
}

export function cityCanopy(batch, detail, at, polygon, spec) {
  const { outline, roof, fascia:rim = roof, posts = [], height, signs = [], depth = .36, crown = 0 } = spec;
  const level = posts.length ? Math.max(...posts.map(p=>at(...p)))+height : at(...outline[0])+height;
  const cover=color(roof), skirt=color(rim), soffit=spec.soffit && color(spec.soffit);
  const [a,b,c,d]=outline;
  const dx=b[0]-a[0], dz=b[1]-a[1], spanSquared=dx*dx+dz*dz;
  const roofY=([x,z])=>{
    if (!crown) return level;
    const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/spanSquared));
    return level+4*crown*t*(1-t);
  };
  const top=p=>[p[0],roofY(p),p[1]];
  const drop=([x,y,z],amount)=>[x,y-amount,z];
  const edge=(from,to)=>{
    fascia(batch,from,to,depth,skirt);
    fascia(batch,drop(from,.018),drop(to,.018),.055,cover);
  };
  if (crown) {
    const interpolate=(from,to,t)=>top(from.map((value,i)=>value+(to[i]-value)*t));
    const band=Array.from({ length:13 },(_,i)=>[interpolate(a,b,i/12),interpolate(d,c,i/12)]);
    edge(...band[0]);
    const [lastBack,lastFront]=band.at(-1);
    edge(lastFront,lastBack);
    for (let i=1;i<band.length;i++) {
      const [back,front]=band[i-1], [nextBack,nextFront]=band[i];
      const face=[back,front,nextFront,nextBack];
      batch.quad(...face,cover);
      if (soffit) batch.quad(...face.map(p=>drop(p,depth-.013)).reverse(),soffit);
      edge(nextBack,back);
      edge(front,nextFront);
    }
  } else {
    polygon(batch,[outline],level,cover);
    const corners=outline.map(top);
    if (soffit) batch.quad(...corners.map(p=>drop(p,depth-.013)),soffit);
    corners.forEach((from,i)=>edge(from,corners[(i+1)%corners.length]));
  }
  for (const p of posts) {
    const [x,z] = p;
    beam(batch,[x,at(x,z),z],[x,roofY(p)-.10,z],spec.postWidth ?? .28,spec.postWidth ?? .28,color(spec.postPaint ?? '#d4caba'));
  }
  for (const [[x,z],[X,Z]] of spec.braces ?? []) {
    beam(batch,[x,at(x,z)+.12,z],[X,roofY([X,Z])-.17,Z],.23,.28,color(spec.postPaint ?? '#8b9090'));
  }
  for (const [edge,text,scale,fill = '#f4e9db'] of signs) {
    const a=outline[edge], b=outline[(edge+1)%outline.length], dx=b[0]-a[0], dz=b[1]-a[1];
    const lines=[].concat(text), longest=Math.max(...lines.map(line=>line.length));
    const length=Math.hypot(dx,dz), u=Math.min(scale,length*.93/(Math.max(1,longest)*6),
      depth*.86/(lines.length*8.5-1.5));
    const cx=(a[0]+b[0])*.5,cz=(a[1]+b[1])*.5;
    const topY=roofY([cx,cz]), high=topY-depth*.50-3.4*u;
    detail.add([cx,topY,cz],near => {
      lines.forEach((line,i)=>{
        const offset=((lines.length-1)/2-i)*u*8.5;
        wallText(near,(s,y)=>[cx-dx/length*s+.035*dz/length,high+y+offset,
          cz-dz/length*s-.035*dx/length],line,u,color(fill));
      });
    });
  }
}

function parkEntrance(batch, group, at, { at:centre, angle }) {
  const base=at(...centre), p=frame(centre,angle,base);
  const light=color('#b87e4b'), tile=color('#943741'), hatch=color('#b97847'), dark=color('#633920');
  const posts=[-4.18,-2.20,2.20,4.18];
  for (const s of posts) {
    const top=Math.abs(s)>4 ? 4.11 : 4.61;
    const [x,z]=xz(p(s,0,0));
    shell(batch,x,z,at(x,z)-.07,base+top,.195,.175,timber,12);
    for (const y of [.39,1.52,2.7,3.76]) {
      shell(batch,x,z,base+y-.07,base+y+.07,.23,.23,light,12);
    }
    beam(batch,p(s,-.28,.14),p(s,.28,.14),.55,.40,dark);
  }
  const roof=(centre,width,y,rise,back)=>{
    const a=centre-width/2,b=centre+width/2;
    batch.quad(p(a,-back,y),p(centre,-back,y+rise),p(centre,back,y+rise),p(a,back,y),tile);
    batch.quad(p(centre,-back,y+rise),p(b,-back,y),p(b,back,y),p(centre,back,y+rise),tile);
    for (const q of [-back,back]) {
      const r=q<0 ? -.06 : .06;
      beam(batch,p(a,q+r,y-.02),p(centre,q+r,y+rise),.15,.16,light);
      beam(batch,p(centre,q+r,y+rise),p(b,q+r,y-.02),.15,.16,light);
      for (let u=a+.19;u<b-.12;u+=.27) {
        const high=y+rise*(1-Math.abs(u-centre)/(width/2));
        beam(batch,p(u,q+r,high-.18),p(u,q+r,high-.48),.075,.081,hatch);
      }
    }
  };
  for (const s of [-3.19,3.19]) {
    roof(s,2.95,3.98,1.34,.79);
    beam(batch,p(s-.97,0,4.06),p(s+.97,0,4.06),.17,.16,dark);
    beam(batch,p(s-.94,0,3.14),p(s+.94,0,3.14),.12,.103,timber);
    for (let i=-3;i<=3;i++) {
      const u=s+i*.245;
      beam(batch,p(u,-.035,3.1),p(u,-.035,4.03),.08,.085,hatch);
      for(const y of [3.30,3.76]){
        batch.quad(p(u-.119,-.105,y),p(u,-.105,y+.16),p(u+.119,-.105,y),p(u,-.105,y-.16),light);
      }
    }
  }
  beam(batch,p(-2.43,0,4.33),p(2.43,0,4.33),.32,.20,dark);
  beam(batch,p(-2.44,0,5.28),p(2.44,0,5.28),.39,.17,timber);
  for(const side of [-1,1]){
    batch.quad(p(-2.49,0,5.85),p(2.49,0,5.85),p(2.49,side*.88,5.33),p(-2.49,side*.88,5.33),tile);
    for(let u=-2.47;u<2.51;u+=.196)beam(batch,p(u,0,5.86),p(u,side*.89,5.34),.047,.048,tile);
    for(let i=0;i<=5;i++){
      const a=i*Math.PI/10;
      beam(batch,p(side*2.16,-.2,5.2),p(side*(2.16-Math.cos(a)*.86),-.2,5.2-.79*Math.sin(a)),.11,.11,hatch);
    }
  }
  const face=wallFrame(xz(p(-3,0,0)),xz(p(3,0,0)),base);
  for(const [word,y,w,h] of [['ПАРК',6.21,2.47,1.08],['ЕРМАК',4.82,2.55,1.24]]){
    renderSign(group,face,3,y,.28,word,w,h,'rgba(0,0,0,0)','#ca3533','carved');
  }
  for (const s of [-1,1]) {
    for (const y of [.74,1.58,2.39]) beam(batch,p(s*.04,0,y),p(s*2.07,0,y),.14,.15,dark);
    for (let i=0;i<12;i++) {
      const u=s*(.115+.16*i);
      beam(batch,p(u,.025,.24+.092*(i%2)),p(u,.025,2.59),.13,.11,timber);
      beam(batch,p(u-.07,-.006,2.57),p(u+.017,-.006,2.68),.128,.09,light);
    }
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      beam(batch,p(s*1.02,-.137,1.58),p(s*1.02+.86*Math.cos(a),-.137,1.58+.79*Math.sin(a)),.086,.105,light);
    }
    for(const d of [-.76,.76]) for(const y of [.76,2.38]){
      beam(batch,p(s*(1.02+d-.185),-.19,y),p(s*(1.02+d+.185),-.19,y),.07,.13,iron);
    }
    for(const u of [0,1.02]) {
      if(!u&&s===1)continue;
      beam(batch,p(s*u,-.115,.31),p(s*u,-.115,u?2.99:3.3),.15,.18,dark);
      const y=u?2.97:3.27;
      beam(batch,p(s*u-.15,-.12,y),p(s*u+.15,-.12,y),.18,.158,timber);
      beam(batch,p(s*u,-.21,y-.11),p(s*u,-.21,y+.16),.14,.115,timber);
    }
    // The two open wicket gates lead into the park on either side.
    for(const y of [.33,1.46,2.16])beam(batch,p(s*4.17,0,y),p(s*4.17,1.56,y),.087,.105,dark);
    for(let i=0;i<=9;i++)beam(batch,p(s*4.17,.16*i,.23),p(s*4.17,.16*i,1.56),.108,.089,timber);
    for(let u=4.25;u<16;u+=.17){
      const [x,z]=xz(p(s*u,0,0)),Y=at(x,z)-base;
      beam(batch,p(s*u,.02,Y+.05),p(s*u,.02,Y+1.36),.135,.09,timber);
      if(u<5.37)beam(batch,p(s*4.25,0,1.32),p(s*u,0,1.42+Math.sqrt(1-(u-4.25)**2/1.35)),.102,.1,light);
    }
    for (let u=4.18;u<15.7;u+=2.31) {
      const y=v=>at(...xz(p(s*v,0,0)))-base;
      for(const dy of [.19,1.11,1.43])beam(batch,p(s*u,-.04,y(u)+dy),p(s*(u+2.31),-.04,y(u+2.31)+dy),.12,.122,dark);
      beam(batch,p(s*(u+2.31),0,y(u+2.31)),p(s*(u+2.31),0,y(u+2.31)+1.64),.16,.18,light);
    }
  }
}

function rampDeck(ground,spec) {
  const { points:[a,b],width,height,approach = 4 } = spec;
  const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const yA=ground.heightAt(...a)+.07,yB=ground.heightAt(...b)+.07;
  const bearing=Math.atan2(b[0]-a[0],a[1]-b[1])*180/Math.PI;
  const axis=frame(a,bearing,0);
  const y=s=>s<approach ? THREE.MathUtils.lerp(yA,height,Math.max(0,s)/approach)
    : s>length-approach ? THREE.MathUtils.lerp(yB,height,Math.max(0,length-s)/approach) : height;
  const at=(s,q=0,dy=0)=>[axis(s,q,0)[0],y(s)+dy,axis(s,q,0)[2]];
  const sAt=(x,z)=>((x-a[0])*(b[0]-a[0])+(z-a[1])*(b[1]-a[1]))/length;
  return { a,b,width,length,at, lift:0, heightAt:(x,z)=>y(sAt(x,z)) };
}

export function municipalFootbridges(ground, sites) {
  return sites.flatMap(site=>(site.footbridges ?? []).map(spec=>rampDeck(ground,spec)));
}

function parkBridge(batch, ground, spec) {
  const deck=rampDeck(ground,spec);
  const { at,length,width }=deck;
  const half=width/2, finish=color(spec.deck ?? '#ad8d6e'), railingPaint=color(spec.rail ?? '#4c4f4c');
  const n=Math.ceil(length/.31), p=(s,q,h=0)=>at(s,q,h);
  for (let i=0;i<n;i++) {
    const a=i*length/n,b=(i+1)*length/n;
    batch.quad(p(a,-half),p(b,-half),p(b,half),p(a,half),
      finish.clone().multiplyScalar(.88+(i*13%11)/50));
  }
  for (const q of [-half,half]) {
    const nodes=[];
    for (let s=0;s<length;s+=1.62) nodes.push(p(s,q));
    nodes.push(p(length,q));
    railing(batch,nodes,railingPaint);
    for (let k=1;k<nodes.length;k++) {
      const [x,y,z]=nodes[k-1], [X,Y,Z]=nodes[k];
      beam(batch,[x,y-.19,z],[X,Y-.19,Z],.13,.26,railingPaint);
      beam(batch,[x,y+1.105,z],[X,Y+1.105,Z],.131,.071,wood);
      beam(batch,[x,y+.14,z],[X,Y+.96,Z],.042,.059,railingPaint);
      beam(batch,[x,y+.96,z],[X,Y+.14,Z],.042,.059,railingPaint);
    }
  }
  for (let s=6;s<length-5;s+=6) {
    for (const q of [-half*.79,half*.79]) {
      const p0=p(s,q,-.33), bottom=[p0[0],spec.height-2.03,p0[2]];
      beam(batch,bottom,p0,.16,.16,railingPaint);
    }
  }
}

function monument(batch, detail, at, { at:centre, angle, plaque, relief }) {
  const [x,z]=centre, y=at(x,z), p=frame(centre,angle,y);
  const granite=color('#856e60'), bronze=color('#4f4d43'), edge=color('#66564b');
  const span=(w,d,top)=>{
    const mid=(d+top)/2;
    beam(batch,p(-w/2,0,mid),p(w/2,0,mid),w,top-d,d<.1 ? edge : granite);
  };
  span(2.46,.02,.19);
  span(1.44,.19,1.26);
  span(1.61,1.25,1.42);
  const Y=y+1.42;
  shell(batch,x,z,Y+.06,Y+1.41,.42,.36,bronze,12);
  shell(batch,x,z,Y+1.41,Y+1.86,.36,.268,bronze,12);
  for (const q of [-.22,.22]) {
    beam(batch,p(-.08,q,1.42),p(-.03,q,1.94),.21,.23,bronze);
    beam(batch,p(-.13,q,1.47),p(.19,q,1.47),.25,.16,bronze);
  }
  beam(batch,p(0,-.28,3.1),p(.30,-.54,2.78),.21,.22,bronze);
  beam(batch,p(0,.30,3.18),p(.31,.38,2.83),.19,.18,bronze);
  shell(batch,x,z,Y+1.78,Y+2.16,.219,.194,bronze,12);
  shell(batch,x,z,Y+2.13,Y+2.27,.236,.151,bronze,12);
  beam(batch,p(.55,-.50,1.44),p(.29,-.50,2.94),.071,.08,brass);
  detail.add([x,Y,z],near=>{
    wallText(near,(s,h)=>p(.732,s,.72+h),plaque,.026,color('#dfcbbc'));
  });
  if (relief) {
    const route=[[-1.5,-.91],[-1.22,-.62],[-.69,-.70],[-.48,-.14],[-.18,-.25],[.36,.21],[.79,.13],
      [1.00,.57],[1.32,.46],[1.59,.80]];
    const field=(s,q,h)=>p(2.65+s,q,h+q*.019);
    batch.quad(field(-1.68,-1.09,.087),field(1.68,-1.09,.087),field(1.68,1.09,.087),field(-1.68,1.09,.087),bronze);
    for (let i=1;i<route.length;i++) {
      const [a,b]=route[i-1],[c,d]=route[i];
      beam(batch,field(a,b,.106),field(c,d,.106),.051,.034,brass);
    }
  }
}

function outdoorTable(batch, at, [x,z,angle = 0]) {
  const y=at(x,z), p=frame([x,z],angle,y);
  shell(batch,x,z,y+.06,y+2.22,.035,.035,iron,10);
  shell(batch,x,z,y+2.23,y+2.70,1.48,.045,color('#a45e71'),16);
  disc(batch,x,z,y+.78,.43,timber,16);
  for (const s of [-.77,.77]) {
    beam(batch,p(s-.18,0,.46),p(s+.18,0,.46),.40,.085,wood);
    beam(batch,p(s,0,.02),p(s,0,.43),.08,.08,iron);
  }
}

function memorial(batch, detail, at, { at:centre, angle, kind }) {
  const [x,z]=centre, y=at(x,z), p=frame(centre,angle,y);
  const stone=color('#46444a'), bronze=color('#756452'), gold=color('#c5ac7b');
  const slab=(width,depth,low,top)=>beam(batch,p(-depth/2,0,(low+top)/2),p(depth/2,0,(low+top)/2),width,top-low,stone);
  if (kind === 'bust') {
    slab(1.05,.86,.01,.15);
    slab(.63,.49,.15,1.57);
    shell(batch,x,z,y+1.58,y+1.92,.25,.43,bronze,12);
    shell(batch,x,z,y+1.92,y+2.04,.43,.17,bronze,12);
    shell(batch,x,z,y+2.0,y+2.39,.13,.19,bronze,12);
    shell(batch,x,z,y+2.36,y+2.46,.20,.17,bronze,12);
    detail.add([x,y,z],near=>wallText(near,(s,h)=>p(.26,s,1.11+h),'Д. ТРЕГУБОВ',.0076,gold));
    return;
  }
  slab(1.65,.82,.01,.53);
  slab(1.40,.52,.53,2.13);
  slab(1.63,.65,2.13,2.70);
  for (const [q,h,w] of [[.44,1.42,.22],[.18,1.03,.16]]) {
    beam(batch,p(.308,q,.63),p(.308,q,h+.28),w,.12,bronze);
    beam(batch,p(.33,q,h+.37),p(.33,q,h+.60),w*.73,.12,bronze);
    beam(batch,p(.33,q,h),p(.38,q-.26,h-.11),.095,.09,bronze);
  }
  beam(batch,p(.27,-.38,.62),p(.27,-.38,1.81),.27,.17,bronze);
  beam(batch,p(.36,-.47,1.09),p(.36,-.06,1.09),.16,.16,bronze);
  detail.add([x,y,z],near=>{
    wallText(near,(s,h)=>p(.34,s,2.48+h),'ТРУЖЕНИКАМ ТЫЛА',.011,gold);
    wallText(near,(s,h)=>p(.34,s,2.25+h),'1941–1945',.014,gold);
  });
}

export function cityLandmarks(batch, detail, ground, polygon, site, group) {
  for (const structure of site.canopies ?? []) cityCanopy(batch,detail,ground.heightAt,polygon,structure);
  for (const gate of site.parkGates ?? []) parkEntrance(batch,group,ground.heightAt,gate);
  for (const deck of site.footbridges ?? []) parkBridge(batch,ground,deck);
  for (const item of site.monuments ?? []) monument(batch,detail,ground.heightAt,item);
  for (const item of site.memorials ?? []) memorial(batch,detail,ground.heightAt,item);
  for (const item of site.tables ?? []) outdoorTable(batch,ground.heightAt,item);
  for (const { points, width = .82,height = .46, paint } of [...(site.hedges ?? []), ...(site.curbs ?? [])]) {
    const at=ground.heightAt;
    for (let i=1;i<points.length;i++) {
      const a=points[i-1], b=points[i], parts=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/2.1);
      const p=j=>{const [x,z]=a.map((v,k)=>THREE.MathUtils.lerp(v,b[k],j/parts));return [x,at(x,z)+height*.47,z];};
      for(let j=0;j<parts;j++) beam(batch,p(j),p(j+1),width,height,color(paint ?? (j%3===0?'#687d48':'#617540')));
    }
  }
}
