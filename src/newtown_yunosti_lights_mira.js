// Overhead steam line in a folded-sheet jacket between Mira and Yunosti.
// Its alignment comes from the shadow and four piers in the orthophoto.
// Bracket thicknesses and the low sections behind trees are estimates.
import {beam,pipe} from './plant.js';
import {wallFrame,block} from './architecture.js';
import {paint,xz} from './newtown_forms.js';
import {barrier,grade,steel,iron,light} from './newtown_stops_kit.js';
import {vergePipe} from './newtown_yunosti_turn_heat.js';

const concrete=paint('#8e9087'),slate=paint('#666e71'),zinc=paint('#c0c1b9');
const panels=['#b8b9b1','#adafa9','#b2b4b1','#a9aeab','#abafad'].map(paint);
const rust=paint('#735340'),chrome=paint('#9c9f9b');

function guard(c,line){
  // Avoid the branch from Mira and the southern approach from Chaikovskogo.
  const b=c.b;
  let prev;
  for(let i=0;i<=16;i++){
    const frame=line(757+i*2.875),u=-5.217;
    const foot=grade(c,frame,0,u,-.157),cap=grade(c,frame,0,u,.79);
    beam(b,foot,cap,.102,.146,slate);
    const here=[.568,.683,.799].map((h,k)=>grade(c,frame,0,u+(k===1?.146:.109),h));
    if(i){
      const col=i%4===0 ? iron : light;
      for(let j=0;j<2;j++)b.quad(prev[j],here[j],here[j+1],prev[j+1],col);
      beam(b,prev[2],here[2],.057,.041,chrome);
    }
    prev=here;
  }
}

function span(c){
  const a=[440,2146.0],d=[508,2132.7],f=wallFrame(a,d,0),p=f.point,b=c.b,l=f.length;
  let high=-Infinity;
  for(let u=0;u<=l;u+=.25){
    for(const q of [-1,0,1])high=Math.max(high,c.at(...xz(p(u,0,q))));
  }
  // The rigid span clears the highest pavement underneath it, even over
  // the two descending lanes on the west half.
  const low=high+5.93,top=low+.982;
  for(const u of [0,22.46,44.42,l]){
    const [x,z]=xz(p(u,0)),datum=c.at(x,z);
    block(b,f,u-.645,u+.645,datum-.364,datum+.157,-1.247,1.247,concrete);
    barrier(c,f,u-.63,u+.63,-1.215,1.215);
    for(const q of [-.83,.83]){
      block(b,f,u-.225,u+.225,datum+.125,low-.105,q-.182,q+.182,steel);
      for(const k of [-1,1])block(b,f,u-.254,u+.254,datum+.176,low-.157,
        q+k*.178-.026,q+k*.178+.026,slate);
      block(b,f,u-.33,u+.33,datum+.138,datum+.249,q-.262,q+.262,iron);
      for(const r of [-1,1]){
        beam(b,p(u+r*.199,low-.212,q),p(u+r*.199,low-.123,q),.515,.621,chrome);
      }
    }
    block(b,f,u-.33,u+.33,low-.144,low,-1.164,1.164,slate);
    for(const dy of [.89,3.27,5.12]){
      beam(b,p(u,datum+dy,-.824),p(u,datum+dy,.824),.203,.178,steel);
    }
  }
  const n=Math.round(l/1.187),q=.738;
  block(b,f,-.357,l+.357,low+.043,top-.09,-q+.021,q-.021,slate);
  for(let i=0;i<n;i++){
    const x=-.357+(l+.714)*i/n,r=x+(l+.714)/n;
    const col=panels[(i*7+Math.floor(i/4))%panels.length];
    for(const side of [-1,1]){
      b.quad(p(x,low+.057,side*q),p(r-.012,low+.057,side*q),p(r-.012,top-.139,side*q),p(x,top-.139,side*q),col);
      b.quad(p(x,top-.139,side*q),p(r-.012,top-.139,side*q),p(r-.012,top,side*(q-.123)),p(x,top,side*(q-.123)),col);
    }
    b.quad(p(x,top,-q+.123),p(r,top,-q+.123),p(r,top,q-.123),p(x,top,q-.123),chrome);
  }
  for(const side of [-1,1]){
    const edge=side*(q-.11);
    block(b,f,-.23,l+.23,low-.034,low+.095,edge-.076,edge+.076,iron);
    for(let x=3;x<l;x+=9.45){
      beam(b,p(x,low+.035,side*(q+.015)),p(x,top-.058,side*(q+.015)),.049,.04,chrome);
    }
  }
  for(const u of [-.215,l+.215]){
    const [x,z]=xz(p(u,0)),base=c.at(x,z);
    block(b,f,u-.371,u+.371,base-.22,top-.079,-.748,.748,chrome);
    for(let dy=.46;dy<top-base-.18;dy+=1.23){
      block(b,f,u-.389,u+.389,base+dy,base+dy+.041,-.76,.76,dy<.65?rust:slate);
    }
  }
  pipe(b,[p(l+.184,low+.416),p(l+.858,low+.416),p(l+.858,c.at(...d)+.737)],.251,zinc,10,true);
  return xz(p(l+.858,0));
}

export function miraPipes(c,line){
  guard(c,line);
  const right=span(c);
  // The line dips underground before the pedestrian shortcut. The section
  // beyond it continues all the way to the separate boiler-house model.
  vergePipe(c,[right,[509.7,2140.6],[510.15,2146.3]],undefined,.245,false,true);
  vergePipe(c,[[512.2,2159.7],[517.9,2181.5],[524.45,2206.7],[533.04,2239.84],
    [538.86,2261.6],[548.5,2284.7]],undefined,.245,true,false);
}
