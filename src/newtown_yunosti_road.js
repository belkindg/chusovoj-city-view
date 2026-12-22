// From the steel spans of the Chusovaya to the entrance to New Town.
// Geometry follows the road, including its raised footways, bus pull-outs,
// the turn to Rechnoy and the separate street underneath the bridge.
import * as THREE from 'three';
import {beam} from './plant.js';
import {roadFinishes} from './newtown_streets_surface.js';
import approach from './newtown_yunosti_approach.json';
import {smooth,mix,station,width,pavement,camber,asphalt,roadHeight,planPoint,roadX,clamp} from './newtown_yunosti_grade.js';
import {approachObjects} from './newtown_yunosti_stops.js';

const paint=c=>new THREE.Color(c);
const road=paint(0x8b8983),strip=paint(0x85837f),worn=paint(0x817f7a),edge=paint(0x74726d);
const walk=paint(0xaba698),curb=paint(0xd8d5c9),shade=paint(0x8e887c),stone=paint(0xbfb3a0);
const white=paint(0xe9e4d2),yellow=paint(0xe5b43d),dark=paint(0x474744);
const zinc=paint(0xa2a199),rim=paint(0xcac8bf),grey=paint(0x747773),black=paint(0x484f4b);
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const up=([x,y,z],v)=>[x,y+v,z];
const uv=([x,,z])=>[x*.112,z*.112];
const ramp=(z,a,b)=>smooth((z-a)/(b-a));
function intervals(a,b,max,fn){
  const n=Math.ceil((b-a)/max);
  for(let i=0;i<n;i++)fn(mix(a,b,i/n),mix(a,b,(i+1)/n));
}
function stripAlong(b,P,a,c,d,e,col,step=1.75){
  const at=(s,o)=>P(s,typeof o==='function'?o(s):o);
  let l=at(a,d),r=at(a,e);
  intervals(a,c,step,(_,z)=>{
    const u=at(z,d),v=at(z,e);
    b.quad(l,u,v,r,col,[l,u,v,r].map(uv));
    l=u;r=v;
  });
}
// A frame with a cumulative distance parameter, also used for curved rails
// and paint on the branch below the bridge. The normal points to its right.
function route(points,at){
  const path=points.map(([x,z])=>[x,z,0]);
  for(let i=1;i<path.length;i++)path[i][2]=path[i-1][2]+dist(path[i],path[i-1]);
  const length=path.at(-1)[2];
  const pos=s=>{
    let i=1;
    while(i+1<path.length&&s>path[i][2])i++;
    const a=path[i-1],b=path[i],t=(s-a[2])/(b[2]-a[2]);
    return [mix(a[0],b[0],t),mix(a[1],b[1],t)];
  };
  const P=(s,d=0,h=0)=>{
    const [x,z]=pos(s),[u,v]=pos(s-.82),[m,n]=pos(s+.82),l=Math.hypot(m-u,n-v);
    const a=x-d*(n-v)/l,b=z+d*(m-u)/l;
    return [a,at(a,b)+h,b];
  };
  return {P,length};
}

function barrier(b,P,from,to,dir,fence=false){
  // W-section road beams, lower folded return and retroreflective post plates.
  const profile=fence?[[0,.29],[0,1.11]]:[[0,.44],[.063,.5],[.102,.56],[0,.637],[.102,.72],[.063,.78],[0,.817]];
  const pick=(s,i)=>P(s,dir*profile[i][0],profile[i][1]);
  intervals(from,to,2,(s,e)=>{
    if(fence){
      for(const h of [.26,1.12])beam(b,P(s,0,h),P(e,0,h),.047,.042,zinc);
      intervals(s,e,.185,(k,l)=>beam(b,P((k+l)*.5,0,.27),P((k+l)*.5,0,1.12),.022,.024,grey));
    }else for(let j=1;j<profile.length;j++){
      b.quad(pick(s,j-1),pick(e,j-1),pick(e,j),pick(s,j),[grey,zinc,rim,grey,zinc,rim][j-1]);
    }
  });
  const n=Math.ceil((to-from)/(fence?2.65:3.68));
  for(let i=0;i<=n;i++){
    const s=mix(from+.054,to-.054,i/n),d=dir*(fence?.01:.118);
    beam(b,P(s,d,-.1),P(s,d,fence?1.14:.84),fence?.061:.112,fence?.06:.129,grey);
    if(!fence&&i%3===1)beam(b,P(s,0,.825),P(s,0,.903),.092,.053,white);
  }
}

// Cut off the old square end of the embankment against the actual bridge
// edge. The edges are continuous across changes of width and material.
function section({street,stonework,b,at},a,c){
  const P=(z,q)=>asphalt(z,q);
  const traffic=(z,q)=>asphalt(z,q,.015);
  const sideEnd=(z,d)=>width(z,d)+pavement(z,d);
  for(const d of [-1,1]){
    const w=s=>d*width(s,d);
    const walkH=s=>(d>0||s>1013||s<880?.14:.064);
    const set=(s,t,h)=>asphalt(s,d*t,h);
    const outer=s=>d*sideEnd(s,d);
    const apts=[()=>0,()=>.48,()=>1.14,()=>1.8,()=>2.34,()=>2.98,
      s=>width(s,d)-.34,s=>width(s,d)];
    const cols=[road,strip,road,strip,worn,road,edge];
    for(let i=0;i<apts.length-1;i++)
      stripAlong(street,P,a,c,s=>d*apts[i](s),s=>d*apts[i+1](s),cols[i]);
    intervals(a,c,1.12,(s,e)=>{
      // Open landing on the west belongs to the curved asphalt apron.
      if(d<0&&s<1012&&e>954)return;
      const corners=(u)=>{
        const lane=width(u,d),sidewalk=pavement(u,d),top=walkH(u);
        const lift=sidewalk<.3?.045:top;
        return [set(u,lane,0),set(u,lane,lift),set(u,lane+.15,lift),
          set(u,lane+Math.max(.18,sidewalk),lift-.012)];
      };
      const h=corners(s),k=corners(e);
      for(let i=0;i<3;i++){
        const v=[h[i],k[i],k[i+1],h[i+1]];
        (i===2 ?street:stonework).quad(...v,[shade,curb,walk][i],
          i===2?v.map(uv):[[s,.5],[e,.5],[e,.92],[s,.92]]);
      }
      const toe=([x,y,z])=>[x,Math.min(y-.22,at(x,z)-.04),z];
      b.quad(h[3],k[3],toe(k[3]),toe(h[3]),shade);
    });
    for(const [m,n]of [[834,841],[885,944],[1050,1068],[1100,1265.6],[1321.296,1355]]){
      const start=Math.max(m,a),end=Math.min(n,c);
      if(end-start>0)stripAlong(street,traffic,start,end,z=>w(z)-d*.31,z=>w(z)-d*.208,white);
    }
    // Outboard rail beside the footpath and crash barrier beside the lanes.
    const fence=(x,y,outside)=>{
      const m=Math.max(x,a),n=Math.min(y,c);
      if(n-m<1)return;
      barrier(b,(s,q,h)=>asphalt(s,(outside?outer(s)-d*.073:w(s)+d*.054)+q,h+(outside?.11:0)),m,n,d,outside);
    };
    if(d>0){
      for(const [x,y] of [[835,854.8],[860.5,873.1],[892,1025.8],[1030,1035],[1106.7,1265.6],[1321.3,1361]])fence(x,y,true);
      for(const [x,y]of [[899,1022],[1109,1265.6],[1321.3,1358]])fence(x,y,false);
    }else{
      for(const [x,y] of [[835,840.5],[860.3,866.8],[1031,1259],[1321.3,1358]])fence(x,y,true);
      for(const [x,y] of [[870.2,954.7],[1011.4,1024.5],[1031.2,1265.6],[1321.3,1365]])fence(x,y,false);
    }
  }
  for(const [m,n,solid] of [[834.1,855,1],[860,902,1],[902,966,0],[969,1011,0],[1012,1025,1],
    [1031,1124,0],[1125,1253,1],[1258,1265.5,1],[1321.3,1368,1],[1369,1380,0]]){
    for(let s=Math.max(m,a);s<Math.min(c,n);s+=solid?1000:10.75){
      const end=Math.min(n,c,s+(solid?1000:3.47));
      if(end-s>.1)stripAlong(street,traffic,s,end,-.055,.055,white);
    }
  }
  if(a===833.8)for(const z of [857.7,1028.1,1255.7]){
    const r=Math.min(width(z,1),width(z,-1));
    for(let i=-Math.floor(r-.16);i<=Math.floor(r-.16);i++)
      stripAlong(street,traffic,z-1.71,z+1.71,i-.22,i+.24,white,.85);
    for(let i=-Math.floor(r);i<Math.floor(r);i++)
      stripAlong(street,traffic,z-1.71,z+1.71,i+.24,i+.78,yellow,.85);
  }
  // Expansion joint. The concrete return is visible at each parapet end.
  stripAlong(street,traffic,a,a+.084,-width(a,-1),width(a,1),dark);
}

// Slab apron on the two cheeks of the southern abutment. Follow both
// the flare of the footway and the actual mesh, so the panel joints end
// on the gravel at the toe instead of hanging above the river bank.
function abutment({b,at,loose}){
  const colours=[0xd3cfc2,0xcdc9bd,0xddd8ca,0xd4d0c6,0xded9ce].map(paint);
  for(const side of [-1,1]){
    const P=(u,v)=>{
      const s=835.84+u-.24*v;
      const q=side*(width(s,side)+pavement(s,side)+.21+v);
      const [x,z]=planPoint(s,q);
      const h=Math.max(at(x,z)+.116,roadHeight(s)-.095-v*.6);
      return [x,h,z];
    };
    let prev=null;
    for(let j=0;j<=7;j++){
      const v=j*1.46, points=[];
      for(let i=0;i<=8;i++){
        const u=i*1.35*(1+v*.042),p=P(u,v);
        points.push(p);
        if(i)beam(b,points[i-1],p,.036,.028,shade);
        if(j)beam(b,prev[i],p,.033,.029,shade);
        if(i&&j){
          const a=prev[i-1],d=prev[i],q=points[i-1];
          b.quad(a,d,p,q,colours[(i*7+j*j)%5]);
        }
      }
      const lower=([x,y,z])=>[x,Math.min(y-.09,at(x,z)-.08),z];
      const close=(a,d)=>b.quad(a,d,lower(d),lower(a),shade);
      if(j)for(const k of [0,8])close(prev[k],points[k]);
      if(j===7)for(let k=0;k<8;k++)close(points[k],points[k+1]);
      prev=points;
    }
    stripAlong(loose,(u,v)=>up(P(u,v),-.031),0,14.9,10.16,11.42,stone,.95);
  }
}

function branches(c){
  const {street,b,loose,at}=c;
  // Grade the junction apron to the through carriageway. Its two edges are
  // sampled from the same crown; no curb or guard crosses the actual turn.
  function level(x,z){
    let h=at(x,z)+.096;
    if(x>261&&z>945&&z<1022){
      const [s,q]=station(x,z),edge=-width(s,-1);
      const y=roadHeight(s)+camber(s,edge);
      h=mix(h,y,ramp(q,-19,edge-.62));
      if(q>edge-.64)h=y-.009;
    }
    return h;
  }
  const P=([x,z])=>[x,level(x,z),z];
  function triangle(t){
    const ds=[dist(t[0],t[1]),dist(t[1],t[2]),dist(t[2],t[0])];
    const m=Math.max(...ds);
    if(m>1.39){
      const k=ds.indexOf(m),a=t[k],d=t[(k+1)%3],f=t[(k+2)%3],u=[(a[0]+d[0])/2,(a[1]+d[1])/2];
      triangle([a,u,f]);triangle([u,d,f]);return;
    }
    const v=t.map(P);street.face(...v,road,v.map(uv));
  }
  const loops=approach.bend.map(r=>r.map(([x,z])=>new THREE.Vector2(x,-z)));
  const flat=approach.bend.flat();
  for(const ids of THREE.ShapeUtils.triangulateShape(loops[0],loops.slice(1)))triangle(ids.map(i=>flat[i]));
  const side=(points,w,lines)=>{
    const r=route(points,level);
    for(const [s0,s1]of lines)for(let s=s0;s<s1-.2;s+=10.3)
      stripAlong(street,(k,q)=>r.P(k,q,.023),s,Math.min(s1,s+3.4),-.052,.052,white,.74);
    return r;
  };
  const l=side(approach.loop,3.77,[[41,120]]);
  side(approach.west,3.67,[[30,62]]);
  const cr=side(approach.cross,3.75,[[1,10],[61,135]]);
  side(approach.east,3.71,[[8,131]]);
  const around=(r,start,end,d,h=3.87)=>{
    barrier(b,(s,q,k)=>r.P(s,d*h+q,k),start,end,d);
    stripAlong(loose,(s,q)=>r.P(s,q,-.009),start,end,d*(h-.19),d*(h+.6),stone,.8);
  };
  // Broken gravel margins around the lower Y. Stop before the hardstand
  // on the north side and do not run any strip through the turning apron.
  for(const [r,d,a,z]of [[l,-1,24,84],[l,1,45,98],[cr,-1,57,134],[cr,1,62,134]]){
    stripAlong(loose,(s,q)=>r.P(s,q,-.028),a,z,d*3.46,
      s=>d*(4.57+.33*Math.cos(s*.52)+.14*Math.sin(s*1.3)),stone,.58);
  }
  around(l,86,l.length-18,-1,3.85);
  around(l,99,l.length-17,1,4.07);
  // Gravel wedge between the zebra and the entrance at Chkalova, 39.
  for(const [x,z,u,v]of [[196.12,865.1,204.7,859.23],[204.7,859.23,220,860.26]]){
    const P=(s,k)=>{
      const a=mix(x,u,s),r=mix(z,v,s);
      const h=mix(r,Math.max(840,850.98-(a-202)*.712),k);
      return [a,at(a,h)+.049,h];
    };
    for(let i=0;i<10;i++)stripAlong(loose,P,0,1,i/10,(i+1)/10,stone,.08);
  }
  // Footpath into the western landing. Follow the grade down to the
  // step, including the corner that used to be spanned by one long face.
  const spur=route([[261.81,1041.88],[275.3,1036.12],[278.68,1035.5],[279.65,1034.91]],
    (x,z)=>at(x,z)+.095);
  stripAlong(street,(s,q)=>spur.P(s,q),0,spur.length,-.65,.65,walk,.28);
  // Turn channel and hatched noses, visible in both years of Street View.
  const line=(a,d,w=.106)=>{
    const r=route([a,d],level);
    stripAlong(street,(s,q)=>r.P(s,q,.024),0,r.length,-w/2,w/2,white,.6);
  };
  function nose(a,d,f){
    line(a,d);line(a,f);
    const L=dist(a,d),N=Math.floor(L/1.8);
    for(let i=2;i<=N;i++){
      const t=i/(N+.45);
      line(a.map((v,j)=>mix(v,d[j],t)),a.map((v,j)=>mix(v,f[j],t-.063)),.31);
    }
  }
  nose([255.8,994.82],[278.2,989.2],[277.4,994.03]);
  nose([276.1,995.14],[265.5,996.21],[266.1,995.2]);
  for(let d=-3;d<=3;d++){
    const t=68.77; // Gastello beyond the fork, centre (210, 841)
    stripAlong(street,(s,q)=>cr.P(s,q,.031),t-1.7,t+1.7,d-.23,d+.22,white,.48);
    if(d<3)stripAlong(street,(s,q)=>cr.P(s,q,.031),t-1.7,t+1.7,d+.22,d+.77,yellow,.48);
  }
  // A short flared transition from the earth fill to the draped intersection
  // with Kosmonavtov. Sample the visible surface at both shoulders.
  const join=(s,q)=>{
    const [x,h,z]=asphalt(s,q),t=smooth((s-1378)/3.1);
    return [x,mix(h,at(x,z)+.096,t),z];
  };
  for (let i=-6;i<6;i++)
    stripAlong(street,join,1378,1394.5,i*.677,(i+1)*.677,road,.58);
  stripAlong(street,(s,q)=>up(join(s,q),.018),1381.5,1385.4,-.054,.054,white,.6);
  return level;
}

export function yunostiApproach(terrain,scene,{Triangles,texture,collision}){
  const at=terrain.heightAt,finish=roadFinishes(texture);
  const c={street:new Triangles(),loose:new Triangles(),stonework:new Triangles(),b:new Triangles(),at};
  section(c,833.8,1265.6);section(c,1321.295,1379.8);
  abutment(c);
  const sideLevel=branches(c);
  const walks=approachObjects(c,scene,{Triangles,texture,collision,sideLevel,route,barrier,stripAlong});
  const mat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  for(const [key,material,name]of [['street',finish.street,'Полотно'],['stonework',finish.kerb,'Борт'],['b',mat,'Ограждения и опоры'],['loose',finish.loose,'Обочины']]){
    const mesh=c[key].mesh(material);
    mesh.name='Юности · '+name;
    mesh.castShadow=key==='b';
    scene.add(mesh);
  }
  // The approach is a fill, not another suspended bridge. The narrow
  // extensions close the seams where its ground mesh meets the abutments.
  const spans=[];
  for(const [a,b] of [[833.8,1265.6],[1321.295,1379.8]])intervals(a,b,12,(s,t)=>{
    spans.push([...planPoint(s,0),roadHeight(s)-.038,...planPoint(t,0),roadHeight(t)-.038,
      2*Math.min(width(s,-1)+pavement(s,-1),width(s,1)+pavement(s,1),width(t,-1)+pavement(t,-1),width(t,1)+pavement(t,1))-.03]);
  });
  return [...walks,{
    spans, lift:0,
    contains(x,z){
      if(x<260||x>318||z<832||z>1381)return false;
      const [s,q]=station(x,z),d=q<0?-1:1;
      return (s>=833.8&&s<=1265.6||s>=1321.295&&s<=1379.8)&&Math.abs(q)<=width(s,d)+pavement(s,d);
    },
    heightAt(x,z){
      const [s,q]=station(x,z),d=q<0?-1:1;
      return roadHeight(s)+camber(s,q)+(Math.abs(q)>width(s,d)?.14:0);
    }
  }];
}
