// CHMZ — late 2007. One frame for the built perimeter, the inside of the
// steel shop, the gas mains and the rolling stock. Heights are in metres.
export function axes(x,z,az,y=0) {
  const a=az*Math.PI/180,u=Math.sin(a),v=Math.cos(a);
  return {x,z,y,az,u,v,world:(s,q)=>[x+u*s+v*q,z-v*s+u*q],
    local:(X,Z)=>[(X-x)*u-(Z-z)*v,(X-x)*v+(Z-z)*u]};
}
export const duplex=axes(-496.9,43.6,61.8,6.6);
export const hotTrack=-4.01967, mixerS=104;
export const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x;
export const mix=(a,b,k)=>a+(b-a)*k;
export const ramp=(t,a,b)=>clamp((t-a)/(b-a));
export const smooth=(t,a,b)=>{const k=ramp(t,a,b); return k*k*(3-2*k)};
// The railheads between the western and eastern gates rise by ~0.8 m.
// Lower the floor toward the southern group of doors, where the yard slopes away.
export function railLevel(s,q) {
  const main=s<-46.53?mix(-.8,-.73,ramp(s,-53,-46.53)):mix(-.73,0,ramp(s,-46.53,35));
  const prep=mix(-.652,-.29,ramp(s,-46.05,51.364));
  return mix(main,prep,ramp(q,38,58));
}
export const floor=(s,q)=>railLevel(s,q)-.043;
export const period=484;
export const cycle=(t,length=period)=>t-length*Math.floor(t/length);
export const useconds=t=>cycle(t);
export function moveRamp(t,a,b,part=.135) {
  const k=ramp(t,a,b);
  if(k<part)return .5*k*k/(part*(1-part));
  if(k>1-part)return 1-.5*(1-k)**2/(part*(1-part));
  return (k-.5*part)/(1-part);
}
export function ladleRun(t) {return moveRamp(t,38,113)-moveRamp(t,181,256);}
export function pourRate(t) {return smooth(t,1,3)*(1-smooth(t,28,31));}
// Integrate the two smoothed ends of a tap, delayed by actual runner length.
export const RUN_SPEED=6.48;
function integral(t,a,b){
  const f=ramp(t,a,b);return (b-a)*f*f*f*(1-.5*f)+Math.max(0,t-b);
}
export const filled=(t,delay)=>clamp((integral(t-delay,1,3)-integral(t-delay,28,31))/27.5);
export const rawLevel=(t,delay=4.01)=>.025+.875*(filled(t,delay)-smooth(t,135.96,147.6));
export const taps=[-16.6,13.55];
export const converters=[63,78.8,94.4];
export const meltWalls=[];
// Clear only the shared portion of each seam. Entries use the coordinate
// along that wall, in the same frame as the outdoor gates, not wall percentages.
const cuts={
 'duplex-west-volume':{'s+':[-12.9,12.9,19.85],'q+':[-27.9,-4,18]},
 'duplex-east-volume':{'s-':[-12.9,12.9,19.85],'q+':[-4,52.9,18],'s+':[-12.75,12.9,19.2]},
 'duplex-link-bay':{'q-':[-27.9,45.45,18],'q+':[-25.1,45.45,16.9],'s-':[15.2,31.7,17.6],'s+':[13.31,30.45,17.95]},
 'duplex-joint':{'s-':[13.31,30.45,17.95],'s+':[13.31,30.45,17.95],'q-':[45.52,52.9,18],'q+':[45.52,51.1,16.9]},
 'duplex-silver-wing':{'s-':[-12.75,4.65,19.2],'s+':[-13.48,4.65,18.65],'q+':[53,92.5,18.53]},
 'duplex-brick-wing':{'s-':[-13.48,4.65,18.65],'q+':[92.5,112.08,18.53]},
 'duplex_converter':{'q-':[53,112.08,18.53],'s-':[4.65,30.45,18.96],'q+':[53,94.1,18.7]},
 'duplex-gate-652':{'q-':[53,94.1,18.7],'s-':[31.22,47.16,16.9]},
 'Z4-01':{'q-':[15.2,67.21,17.6]},
 'Z4-02':{'q-':[-25.1,51.1,16.9],'s-':[30.97,67.19,17.6],'s+':[31.22,47.16,16.9]}
};
export const duplexIds=new Set(Object.keys(cuts));
export function joinMeltWalls(hall,edge) {
  const id=hall.spec.id, plan=cuts[id];
  if(!plan)return;
  const {length:L,side,at}=edge;
  const local=u=>{const [x,,z]=at(u,0);return duplex.local(x,z)};
  const [s,q]=local(0),[e,v]=local(L),ds=(e-s)/L,dq=(v-q)/L;
  const seam=plan[side], openings=[],portals=[];
  if(id==='Z4-01'&&side==='q-')edge.annexes=[];
  if(id==='Z4-02'&&side==='q+'){
    const mid=(22.294-s)/ds;
    edge.gates.push({at:mid/L,width:2.03,height:3.18,open:.88,interior:true,reach:0,color:'#537061'});
    openings.push([mid-.893,mid+.893,2.88]);
  }
  if(seam) {
    const [a,b,h]=seam, horizontal=Math.abs(ds)>.5;
    const t=x=>clamp(horizontal?(x-s)/ds:(x-q)/dq,0,L);
    const lo=Math.min(t(a),t(b)),hi=Math.max(t(a),t(b));
    // Internal walls on the old model had decorative external doors,
    // window strips and service ladders directly in the adjoining bay.
    edge.gates=edge.gates.filter(g=>g.at*L+g.width/2<lo||g.at*L-g.width/2>hi);
    edge.ladders=[];edge.endGlazing=[];
    if(hi-lo>.1){
      edge.gates.push({at:(lo+hi)*.5/L,width:hi-lo,height:h,open:1,throughBay:true,interior:true});
      openings.push([lo,hi,h-.22]);
    }
  }
  for(const g of edge.gates){
    if(g.throughBay)continue;
    if(g.rail||id==='duplex_converter'||(id==='duplex-west-volume' && side==='q-')){
      g.interior=true;g.open=g.rail?.956:.88;g.reach=0;
      const m=g.at*L,w=g.width*g.open*.5;
      openings.push([m-w,m+w,g.height-.26]);
      const [a,b]=local(m),[X,,Z]=at(m,0,1),[c,d]=duplex.local(X,Z);
      portals.push({s:a,q:b,u:ds,v:dq,ns:c-a,nq:d-b,w,rail:!!g.rail});
    }
  }
  meltWalls.push({id,s,q,ds,dq,L,openings,portals});
}
export function shopBoundary(s,q,y,r=.31){
  for(const e of meltWalls) {
    const x=s-e.s,z=q-e.q;
    if(Math.abs(z*e.ds-x*e.dq)>r)continue;
    const t=x*e.ds+z*e.dq;
    if(t<-r||t>e.L+r)continue;
    if(!e.openings.some(([a,b,h])=>t>a+r&&t<b-r&&y+1.78<h))return true;
  }
  return false;
}
export function inDuplex(s,q){
  if(s<-54||s>120||q<-14.1||q>73.3)return false;
  return s>=-53.42&&s<=53.42&&q>=-13.42&&q<=13.41 ||
    s>=-28.66&&s<=53.38&&q>=12.5&&q<=31.91 ||
    s>=52.58&&s<=112.72&&q>=-14.02&&q<=5.08 ||
    s>=52.58&&s<=119.52&&q>=4.23&&q<=31.2 ||
    s>=51&&s<=94.62&&q>=30.52&&q<=47.87 ||
    s>=-25.8&&s<=51.85&&q>=30.7-.0052*s&&q<=72.94-.0052*s ||
    s>=-47.36+.01571*q&&s<=-24.6+.01571*q&&q>=14.49-.01571*(s+36)&&q<=67.84-.01571*(s+36);
}

export const castYards=new Map();

export function apronHeight(g,s,q,ground){
  const a=s-g.s,b=q-g.q,k=a*g.u+b*g.v,h=a*g.ns+b*g.nq;
  if(h<-.123||h>2.67||Math.abs(k)>g.w-.045)return;
  const v=g.s+g.u*k,l=g.q+g.v*k;
  const y=floor(v,l)+.012;
  const foot=ground.heightAt(...duplex.world(v+g.ns*2.67,l+g.nq*2.67))-duplex.y+.041;
  return mix(y,foot,ramp(h,.039,2.67));
}
