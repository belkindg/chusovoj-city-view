// Houses visible from the street in the local panorama archive. Keep the
// footprint order used by newtown_blocks. The unseen elevations, dimensions
// of the extensions and the colours of the backs are estimated.
import { block, plane, hippedRoof, wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { gate } from './newtown_garages.js';
import { frames, levels, solid, surface, entry, light, drain, plaque, shaft,
         paint, tone, mix, trim, zinc, metal, shadow, gable, flat } from './newtown_forms.js';

const red=paint('#984e40'),brown=paint('#685447'),sage=paint('#91a893');

function gateway(c,f,x,w,color,k){
  const [a,y,b]=f.point(x,0,.108);
  gate(c,f,x,c.at(a,b)-y+.042,w,2.324,color,false,k);
}

// Parkovy Lane 2. A sawn-board gable and three closely spaced tall windows
// (402807806-go1). The orange metal gates are visible in the 2025 shot.
function parkLane(c,r,s){
  const {base}=levels(c.at,r),all=frames(r,base);
  const a=mix(r[5],r[4],.448),west=[r[0],r[1],a,r[5]],east=[r[2],r[3],r[4],a];
  solid(c,west,base,3.283,'#b2835f','plaster',.414);
  solid(c,east,base,3.083,'#9d795c','plaster',.414);
  gable(c,west,base,3.283,2.046,'#787570','#a89982',0,0,.278);
  gable(c,east,base,3.083,1.455,'#846c5e','#a3926c',0,0,.291);
  const ash=paint('#b8bab1'),stain=paint('#755947');
  for(const [i,f] of all.entries()){
    const h=i===0||i===5?3.283:3.083,L=f.length;
    block(c.b,f,0,L,h-.204,h-.087,.019,.164,sage);
    c.detail(b=>{
      for(let x=.06;x<L;x+=.206)plane(b,f,x-.012,x+.012,.428,h-.22,.02,stain);
    });
    if(i===2){
      gateway(c,f,3.27,3.59,'#c96924',2);
      entry(c,f,9.897,.411,1.01,1.99,'#794634',.01);
      plaque(c,f,1.531,2.724,.245,'Парковый пер.  2',2.42,.277);
      light(c,f,7.065,.948,1.16,1.566,2,3,ash,.059,true);
      light(c,f,12.54,.948,1.2,1.566,2,4,ash,.059,true);
      continue;
    }
    if(i===5){
      light(c,f,L*.498,h+.62,.755,.857,2,1,ash,.047,true);
      const pt=(x,y)=>f.point(x,h+y,.041);
      c.detail(b=>{
        // Herringbone boards inside the attic triangle.
        for(let t=.19;t<1.91;t+=.186)for(const side of [-1,1]){
          const x=L*.5+side*(2.04-t)/1.037;
          b.quad(pt(L*.5,t),pt(x,t+(2.04-t)*.485),pt(x,t+(2.04-t)*.485+.023),pt(L*.5,t+.023),brown);
        }
      });
      c.b.quad(f.point(-.18,h+.344,.018),f.point(L+.18,h+.344,.018),f.point(L+.18,h+.023,.521),f.point(-.18,h+.023,.521),red);
    }
    if(i===1||i===4)continue;
    const count=i===5?3:i===3?4:5;
    for(let j=0;j<count;j++){
      const x=L*(j+.5)/count;
      light(c,f,x,.998,1.111,1.536,2,j,ash,.058,true);
      for(const d of [-1,1])plane(c.b,f,x+d*.623-.073,x+d*.623+.073,.925,2.721,.161,sage);
      block(c.b,f,x-.705,x+.705,2.619,2.736,.081,.226,ash);
    }
  }
  for(const x of [.147,.297,.531,.71,.896])light(c,all[4],all[4].length*x,.917,1.123,1.461,2,5,ash,.055,true);
  shaft(c,all[0],6.71,4.036,.513,1.846,-2.41);
}

function arch(c,f,x,y,w,h,frame){
  const p=(t,r,d)=>f.point(x+r*Math.cos(t*Math.PI/9),y+h+r*Math.sin(t*Math.PI/9),d);
  light(c,f,x,y,w,h,2,1,frame,.035);
  for(let j=0;j<9;j++){
    c.b.quad(p(j,w*.5,.105),p(j+1,w*.5,.105),p(j+1,w*.5-.077,.105),p(j,w*.5-.077,.105),frame);
    c.b.face(p(j,0,.097),p(j,w*.5-.077,.097),p(j+1,w*.5-.077,.097),paint('#485553'));
  }
}

// Tolbukhina 8. The two arched windows belong to the high gable. The
// low roofs of the attached workshops stop at the wall below the arches.
function tolbukhina(c,r,s){
  const {base}=levels(c.at,r),all=frames(r,base);
  const a=mix(r[2],r[3],.25),b=mix(r[2],r[3],.802);
  const main=[a,b,r[6],r[7]],west=[r[2],a,r[0],r[1]],east=[b,r[3],r[4],r[5]];
  const h=3.697;
  const mainFaces=solid(c,main,base,h,'#bba287','plaster',.375);
  gable(c,main,base,h,3.773,'#a3acaf','#95836d',0,0,.296);
  for(const q of [east,west]){
    solid(c,q,base,2.732,'#d7b8a0','plaster',.294);
    gable(c,q,base,2.732,.814,'#658984','#d5b29a',0,0,.181);
  }
  for(const i of [1,3])for(const t of [.386,.605])arch(c,mainFaces[i],t*mainFaces[i].length,h+.342,.848,1.198,trim);
  for(const i of [0,2])for(const t of [.199,.456,.698,.872])light(c,mainFaces[i],t*mainFaces[i].length,1.008,1.328,1.454,2,i,trim,.059);
  for(const x of [1.259,3.707])light(c,all[4],x,1.641,.497,.572,1,4,trim,.025);
  for(const x of [1.68,4.679])light(c,all[0],x,1.129,1.169,.893,2,4,trim,.016);
  gateway(c,all[3],5.885,3.232,'#666759',3);
  const f=all[5];
  light(c,f,2.884,.977,1.793,1.629,2,2,trim,.052);
  entry(c,f,6.38,.434,1.01,1.972,'#594634',.01);
  plaque(c,all[3],8.773,2.016,.117,s.number,.494,.358,'#367650');
  drain(c,f,8.571,.038,h);
}

// Alternating brick headers and a fine diagonal grille in the two sides
// visible on Permskaya 8A (232708840-go1, -go2).
function grille(c,f,x,y,w){
  const H=1.53;
  light(c,f,x,y,w,H,w>1.5?3:2,5,trim,.036,true);
  const lo=x-w*.5,hi=x+w*.5;
  for(const u of [lo-.129,hi+.034])plane(c.b,f,u,u+.091,y-.051,y+H+.067,.132,red);
  c.detail(b=>{
    for(let p=0;p<8;p++){
      const a=y+p*.195;
      for(const v of [lo-.171,hi+.08])plane(b,f,v,v+.091,a,a+.097,.142,red);
    }
    const pt=(s,t,d)=>f.point(lo+s,y+t,d);
    for(let i=-2;i*.315<w;i++){
      const a=i*.315,l=Math.max(.047,a),r=Math.min(w-.047,a+.611);
      if(l+.023>=r)continue;
      const A=(l-a)*(H-.132)/.611+.066,B=(r-a)*(H-.132)/.611+.066;
      for(const k of [0,1]){
        const p=(s,t)=>pt(s,k?H-t:t,.174+k*.012);
        b.quad(p(l-.011,A),p(r-.011,B),p(r+.011,B),p(l+.011,A),trim);
      }
    }
  });
}

function perm(c,r,s,mansard){
  const {base}=levels(c.at,r),h=6.48;
  const all=solid(c,r,base,h,'#d7d5cf','brick',.479);
  mansard(c,r,all,0,h,2.605,'#805a51','#886e58',false);
  for(const [i,f]of all.entries()){
    const w=f.length;
    for(const a of [0,w-.131]){
      plane(c.b,f,a,a+.131,.49,h,.028,red);
      c.detail(b=>{
        const x=a?w-.201:0;
        for(let t=.52;t<h-.115;t+=.198)plane(b,f,x,x+.201,t,t+.098,.044,red);
      });
    }
    block(c.b,f,0,w,h-.126,h+.024,.019,.056,brown);
    if(i===3){
      entry(c,f,4.415,.434,1.01,1.972,'#694335',.01,false);
      plaque(c,f,5.324,2.223,.148,s.number,.624,.359);
    }
    for(let j=0;j<2;j++){
      const y=1.032+3.13*j;
      const row=i===3&&!j?[[.121,1.657],[.533,1.126],[.788,2.639]]:[[.201,2.418],[.498,1.237],[.797,2.419]];
      for(const [t,width]of row)grille(c,f,t*w,y,width);
    }
    if(i%2===0)drain(c,f,.313,.123,h);
  }
}

// Faceted two-storey bay on the west end of Kamsky Lane 18A. The depth
// of the arcade is limited by the narrow verge along the lane.
function kamsky(c,r,s){
  const {base}=levels(c.at,r),h=7.41;
  const all=solid(c,r,base,h,'#a69884','plaster',1.082);
  hippedRoof(c.b,c.polygon,r,base+h,2.178,paint('#70635a'),'hip',trim);
  const f=all[4],p=(x,y,d)=>f.point(x,y,d);
  const shape=[[2.411,.017],[3.675,1.237],[6.795,1.237],[8.061,.017]];
  c.collision?.insert?.([shape.map(([u,d])=>{const [x,,z]=p(u,0,d);return [x,z];})]);
  const tip=p(5.238,h+.888,-.831);
  for(let i=0;i<3;i++){
    const [a,d]=shape[i],[b,e]=shape[i+1];
    const edge=wallFrame([p(a,0,d)[0],p(a,0,d)[2]],[p(b,0,e)[0],p(b,0,e)[2]],base);
    surface(c.stone,edge,0,edge.length,-1.16,1.089,0,'#8b8275');
    surface(c.plaster,edge,0,edge.length,1.089,h,0,'#a8967f');
    c.b.face(p(a,h,d),p(b,h,e),tip,brown);
    beam(c.b,p(a,h,d),p(b,h,e),.121,.133,trim);
    for(const y of [1.678,4.741])light(c,edge,edge.length/2,y,i===1?1.942:1.085,1.763,2,2,trim,.043);
    if(i===1)light(c,edge,edge.length/2,.426,.926,.436,1,4,trim,.051);
  }
  for(const [i,f]of all.entries()){
    const l=f.length,N=Math.round(l/3.873);
    for(let j=0;j<N;j++){
      const u=l*(j+.5)/N;
      if(i===4&&u<8.997)continue;
      for(const y of [.419,1.784,4.861]){
        if(i===0&&y<4&&Math.abs(u-19.098)<1.825)continue;
        light(c,f,u,y,y<1?.914:1.319,y<1?.433:1.594,y<1?1:2,j,trim,.061);
      }
    }
    if(i===0){
      entry(c,f,19.098,.434,1.01,1.972,'#5c4940',.01);
      plaque(c,f,20.069,2.18,.143,s.number,.671,.346);
    }
    if(i===5){
      // The road is already 75 cm from the wall in the base map.
      const end=l*.705;
      for(let j=0;j<=4;j++){
        const x=.53+(end-.53)*j/4;
        block(c.b,f,x-.179,x+.179,-.481,4.072,.118,.453,paint('#a76f5c'));
      }
      block(c.b,f,.129,end+.39,4.053,4.193,-.01,.539,brown);
      block(c.b,f,2.778,end,-.481,1.544,.128,.394,paint('#bbb19e'));
    }
  }
}

// The two roof fields in the long outline on Permskaya 4 are separate.
// The north wall is red brick in both August 2025 panoramas.
function longHouse(c,r,s){
  const {base}=levels(c.at,r);
  const a=mix(r[0],r[1],.564),b=mix(r[3],r[2],.564);
  const north=[r[0],a,b,r[3]],south=[a,r[1],r[2],b];
  const taller=solid(c,north,base,5.851,'#ac6a50','brick',.59);
  flat(c,north,base,5.851,'#737d85',metal,.168);
  const low=solid(c,south,base,3.474,'#c6b8a0','plaster',.398);
  gable(c,south,base,3.474,1.463,'#84544a','#897364',0,0,.096);
  const f=taller[0];
  entry(c,f,4.827,.434,1.01,1.972,'#4c5254',.01);
  plaque(c,f,5.774,2.28,.132,s.number,.524,.343);
  const doors=[10.058,14.247,21.49];
  for(const i of [0,2,3]){
    const face=taller[i],n=i===3?3:6,space=face.length/n;
    for(let j=0;j<n;j++){
      const x=(j+.5)*space;
      light(c,face,x,3.71,1.824,.956,3,j,zinc,.048);
      if(i===2&&j%2===0)light(c,face,x,1.307,1.834,1.332,3,j,zinc,.041);
      const u=j*space;
      const lintel=i===0&&[4.827,...doors].some(x=>Math.abs(x-u-.135)<1.923);
      block(c.b,face,u,u+.27,lintel?2.779:.45,5.824,.01,.121,paint('#9a5b48'));
    }
    drain(c,face,.392,.163,5.845);
  }
  for(const x of doors)gateway(c,f,x,3.17,'#5b625c',2);
  for(const i of [0,1,2]){
    const side=low[i],n=i===1?4:6;
    for(let j=0;j<n;j++)light(c,side,(j+.5)*side.length/n,1.19,1.426,1.337,2,j,trim,.038);
    drain(c,side,.214,.153,3.474);
  }
}

// Sevastopolskaya 29 and 33, both visible in 402807811-go2. The end
// pavilion with the curved fanlights and the pink gable stand side by side.
function sevastopol(c,r,s,key){
  const pale=key==='402807811',side=pale?3:0,h=6.673;
  const {base}=levels(c.at,r);
  const all=solid(c,r,base,h,pale?'#dfd9cd':'#cfaa96',pale?'plaster':'brick',.733);
  if(pale)hippedRoof(c.b,c.polygon,r,base+h,2.042,paint('#74483f'),'hip',trim);
  else gable(c,r,base,h,2.456,'#4f5658','#c7a08a',1,0,.296);
  const f=all[side],entrance=pale?5.652:8.587;
  if(pale)gateway(c,f,2.18,3.13,'#775149',2);
  entry(c,f,entrance,.516,1.01,2.146,'#574235',.01,false);
  plaque(c,f,entrance+.927,2.164,.135,s.number,.523,.324);
  const hood=paint(pale?'#754d45':'#57443c');
  const top=f.point(entrance,3.82,.021);
  const cap=[[entrance-2.13,.023],[entrance-2.13,1.946],[entrance+2.13,1.946],[entrance+2.13,.023]].map(([x,d])=>f.point(x,2.968,d));
  for(let j=0;j<3;j++){
    c.b.face(cap[j],cap[j+1],top,hood);
    beam(c.b,cap[j],cap[j+1],.128,.131,hood);
  }
  for(const u of [entrance-1.344,entrance+1.344]){
    const [x,y,z]=f.point(u,0,1.651);
    block(c.b,f,u-.083,u+.083,c.at(x,z)-y-.106,2.997,1.57,1.732,pale?trim:red);
  }
  for(const [i,edge]of all.entries()){
    const n=i===side&&pale?5:4;
    for(let k=0;k<n;k++){
      const x=(k+.5)*edge.length/n;
      if(i===side&&pale&&k===0)continue;
      for(const y of [1.016,4.053]){
        if(i===side&&Math.abs(x-entrance)<1.794&&y<4)continue;
        if(pale)arch(c,edge,x,y,.931,1.263,brown);
        else light(c,edge,x,y,.899,1.633,2,1,brown,.046);
      }
    }
    if(!pale)c.detail(b=>{
      for(const x of [0,edge.length-.386])for(let y=.793;y<h-.31;y+=.45){
        plane(b,edge,x,x+.386,y,y+.383,.042,red);
      }
    });
    drain(c,edge,.436,.144,h);
  }
  if(pale){
    const u=f.length*.698;
    block(c.b,f,u-1.911,u+1.911,3.701,3.867,.012,.637,metal);
    c.detail(b=>{
      for(let j=0;j<=22;j++){
        const x=u-1.876+j*.17;
        plane(b,f,x-.019,x+.019,3.863,4.736,.583,brown);
      }
      beam(b,f.point(u-1.895,4.759,.589),f.point(u+1.895,4.759,.589),.062,.059,brown);
    });
  }
}

export function localHouse(c,r,s,key,mansard){
  switch(key){
    case '402807806':parkLane(c,r,s);return true;
    case '402807827':tolbukhina(c,r,s);return true;
    case '232708840':perm(c,r,s,mansard);return true;
    case '232829767':kamsky(c,r,s);return true;
    case '232708848':longHouse(c,r,s);return true;
    case '402807811':
    case '402807816':sevastopol(c,r,s,key);return true;
    default:return false;
  }
}
