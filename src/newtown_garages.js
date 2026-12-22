// Garage rows follow the access lanes. Doors open onto the lanes. Behind the
// boxes the stepped garden walls have masonry, vents and flashing instead.
import { block, plane, wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { clamp, frames, mix, paint, shadow, metal, zinc, trim, tone, atHeight, surface } from './newtown_forms.js';

const gates=['#706f60','#50615b','#745449','#695753','#8f9088','#536975','#556769','#864c3b','#646458','#57514c','#b0afa2','#6f817a'].map(paint);
const roofs=['#585756','#706865','#60615f','#7f7d75','#797a74','#616d71','#8c8a7c'].map(paint);
const walls=['#b7afa0','#b0a999','#aea38f','#ac785c','#c1b9a5','#c5bfae','#aeab9d','#aa9b8a'].map(paint);
const index=(n,k)=>((n%k)+k)%k;

export function gate(c,f,u,y,w,h,painted,roll=false,k=0,d=0){
  // The row follows the hill in individual boxes. Each single door needs a
  // horizontal lintel and sill, and a short apron back down to the driveway.
  // Roller shutters above a window have no driveway.
  const originalTop=y+h;
  const ground=(a,t)=>{
    const [x,base,z]=f.point(a,0,t);
    return c.at(x,z)-base;
  };
  if(y-ground(u,d+.078)<.55 && h>1.72){
    let sill=y;
    for(let i=0;i<=4;i++)sill=Math.max(sill,ground(u+w*(i/4-.5),d+.078)+.041);
    y=sill;
    h=Math.max(originalTop-y,Math.min(h,2.06));
    const drop=Math.max(y-ground(u-w*.5,d+.08),y-ground(u+w*.5,d+.08));
    if(drop>.094){
      const run=Math.min(2.069,.416+drop*2.826);
      const pt=(a,t)=>f.point(a,t?ground(a,d+run)+.049:y+.009,t?d+run:d+.092);
      const fill=paint('#9d988d');
      for(let i=0;i<2;i++){
        const a=u+(i-1)*w/2,r=a+w/2;
        c.paving.quad(pt(a,0),pt(r,0),pt(r,1),pt(a,1),fill);
      }
      for(const a of [u-w*.5,u+w*.5]){
        c.paving.quad(pt(a,0),pt(a,1),f.point(a,ground(a,d+run)-.268,d+run),f.point(a,ground(a,d+.092)-.271,d+.092),fill);
      }
    }
  }
  const b=c.b,l=u-w/2,r=u+w/2,t=y+h,S=paint(painted);
  plane(b,f,l-.089,r+.089,y-.026,t+.088,d+.052,shadow);
  plane(b,f,l,r,y,t,d+.081,S);
  if(!roll)plane(b,f,u-.022,u+.022,y,t,d+.092,shadow);
  plane(b,f,l-.11,r+.11,t+.086,t+.213,d+.054,tone(S,1.26));
  c.detail(n=>{
    block(n,f,l-.16,r+.16,t+.18,t+.255,d+.01,d+.19,metal);
    for(const x of [l-.075,r+.04])block(n,f,x,x+.04,y,t+.061,d+.014,d+.126,metal);
    if(roll){
      for(let v=y+.11;v<t;v+=.153)plane(n,f,l,r,v-.017,v,d+.114,tone(S,.71));
    }else{
      for(const x of [l+.044,r-.143])for(const v of [y+.42,t-.54]){
        block(n,f,x,x+.099,v,v+.205,d+.084,d+.144,metal);
        plane(n,f,x-.02,x+.12,v+.084,v+.126,d+.15,zinc);
      }
      if(k%3===1&&w>2.41){
        const x=Math.min(r-.19,u+1.12);
        plane(n,f,u+.11,x,y+.128,y+1.96,d+.099,shadow);
        plane(n,f,u+.15,x-.04,y+.172,y+1.914,d+.118,tone(S,1.12));
      }
      block(n,f,u-.145,u+.159,y+.897,y+1.01,d+.093,d+.154,metal);
      block(n,f,u-.05,u+.051,y+.853,y+.966,d+.135,d+.192,zinc);
      if(k%4===0)plane(n,f,l+.2,l+.63,t-.326,t-.199,d+.13,trim);
    }
  });
}
function back(c,f,Y,H,k){
  const b=c.b,w=f.length;
  if(w<1.75)return;
  const u=Math.min(w*.65,.68+(k%2)*.64);
  plane(b,f,u-.24,u+.24,H-.683,H-.39,.041,metal);
  c.detail(n=>{
    for(let i=0;i<3;i++)plane(n,f,u-.21,u+.21,H-.62+i*.073,H-.588+i*.073,.066,zinc);
    if(k%3===0)block(n,f,w-.24,w-.135,.29,H-.1,.015,.119,zinc);
    if(k%4===0)surface(n,f,w*.47,w*.92,.56,1.29,.029,'#a49179');
    if(k%2===0)block(n,f,.25,.52,H-.18,H+.52,-.66,-.32,metal);
  });
}

export function row(c,ring,{front=0,twin,garageHeight=3.12,pitch=4.05,seed=1,wall,roof,doors,split=false,blind=false,metalWall=false}={}){
  const {at,b}=c,dir=frames(ring,0)[front];
  // Long edges may have different lengths. Interpolate their actual endpoints.
  const [A,B,D,E]=ring.slice(front).concat(ring.slice(0,front));
  const width=dir.length,dep=(Math.hypot(E[0]-A[0],E[1]-A[1])+Math.hypot(B[0]-D[0],B[1]-D[1]))*.5;
  const two=twin??dep>10.35;
  const count=doors??Math.max(1,Math.round(width/pitch));
  for(let i=0;i<count;i++){
    const k=seed+i*7+Math.floor(i/3)*4;
    const R=[mix(A,B,i/count),mix(A,B,(i+1)/count),mix(E,D,(i+1)/count),mix(E,D,i/count)];
    const grades=R.map(p=>at(...p)),lo=Math.min(...grades),high=Math.max(...grades);
    const Y=(grades[0]+grades[1])*.5,H=garageHeight+(.063*(k%3))+(Math.max(0,high-Y-.32));
    const all=frames(R,Y),color=paint(wall??walls[index((seed%8)+Math.floor(i/2),8)]);
    const roofColor=paint(roof??roofs[index(k+Math.floor(i/2),7)]);
    const delta=(two||split) ? .23 : .124;
    for(let j=0;j<4;j++){
      const f=all[j],w=f.length;
      if(w<.15)continue;
      // End returns between two boxes are only visible above the lower roof.
      const inside=(j===1&&i<count-1)||(j===3&&i>0);
      const open=!blind&&(j===0||j===2&&two);
      const level=(grades[j]+grades[(j+1)%4])*.5-Y;
      const top=H-(j===2&&!two&&!split?delta:0);
      if(inside){
        surface(c.plaster,f,0,w,top-1.65,top,.006,color);
        continue;
      }
      const base=level+.362;
      surface(c.stone,f,0,w,lo-Y-.57,base,.002,'#796f61');
      surface(metalWall?c.plaster:c.brick,f,0,w,base,top,.002,color);
      plane(b,f,0,Math.min(.101,w),lo-Y-.29,top,.019,tone(color,.7));
      plane(b,f,-.037,w+.037,top-.145,top+.062,.039,roofColor);
      if(open&&w>1.94){
        const gateHeight=Math.min(top-level-.358,garageHeight-.52);
        gate(c,f,w*.5,level+.017,Math.min(3.32,w-.53),gateHeight,gates[index(k+i*6,12)],false,k);
      }else{
        back(c,f,Y,top,k);
        if(w>5)plane(b,f,w*.5-.044,w*.5+.044,level+.2,top-.14,.04,tone(color,.76));
        if(j===1||j===3)c.detail(n=>{for(let h=base+.61;h<top-.12;h+=.62)plane(n,f,0,w,h,h+.02,.018,tone(color,.7));});
      }
      c.detail(n=>block(n,f,-.024,w+.024,top-.1,top+.073,-.074,.154,roofColor));
    }
    const [a,e,g,h]=R.map((p,j)=>atHeight(p,Y+H+.031-(j>=2&&!two&&!split?delta:0)));
    if(two||split){
      const l=mix(a,h,.5),r=mix(e,g,.5);l[1]+=delta;r[1]+=delta;
      b.quad(a,e,r,l,roofColor);b.quad(l,r,g,h,roofs[index(k+3,7)]);
      b.face(a,h,l,color);b.face(e,g,r,color);
      beam(b,l,r,.112,.074,metal);
    }else b.quad(a,e,g,h,roofColor);
    if(k%3===0 || count===1)c.detail(n=>{
      const x=all[0].length*.727;
      const d=-Math.min(dep*.65,2.875);
      block(n,all[0],x-.098,x+.098,H-.31,H+.7,d-.197,d,metal);
      block(n,all[0],x-.168,x+.168,H+.698,H+.77,d-.266,d+.061,zinc);
    });
  }
}

export function garages(c,r,s,key){
  const seed=Number(key)%853;
  for(const [i,p]of(s.parts||[s]).entries()){
    const k=seed+i*3;
    if(!p.chunks){
      row(c,p.ring||r,{...p,twin:!!p.twin,seed:k,garageHeight:s.garageHeight||3.07,pitch:s.pitch||4.05,metalWall:s.metalWall});
      continue;
    }
    // A turn in the row or two branches sharing one party wall. The clipped
    // sections retain the perimeter from the map. Only exposed edges have doors.
    for(const [j,[ring,side]]of p.chunks.entries()){
      const y=ring.map(t=>c.at(...t)),lo=Math.min(...y),hi=Math.max(...y);
      const H=hi+2.948+(k+j)%3*.078,roof=roofs[(k+j)%7],color=walls[(k+j)%8];
      c.polygon(c.b,[ring],H,roof);
      for(const [n,f]of frames(ring,0).entries()){
        const w=f.length;
        if(w<.03)continue;
        const G=(y[n]+y[(n+1)%y.length])*.5;
        if(!side[n]){
          surface(c.plaster,f,0,w,lo-.46,H,0,color);
          continue;
        }
        surface(c.stone,f,0,w,lo-.61,G+.29,0,'#756d61');
        surface(c.brick,f,0,w,G+.29,H,.001,color);
        plane(c.b,f,-.04,w+.04,H-.16,H+.06,.079,roof);
        if(side[n]===2 && !p.blind){
          const count=Math.max(1,Math.round(w/4.02)),length=w/count;
          for(let m=0;m<count;m++){
            const u=(m+.5)*length,[x,,z]=f.point(u,0,.14),y0=c.at(x,z);
            gate(c,f,u,y0+.036,Math.min(3.24,length-.43),Math.min(2.52,H-y0-.39),gates[(k+j+n+m)%12],false,k+m);
          }
        }else if(w>2.05){
          plane(c.b,f,.63,1.13,H-.707,H-.428,.042,metal);
          if(w>5.22)plane(c.b,f,w-.18,w-.07,G+.18,H-.18,.057,zinc);
        }
      }
    }
  }
}

