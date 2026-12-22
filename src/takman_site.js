import plan from './takman.json';
import patch from './takman_terrain.json';

// The inset has the same diagonal and boundary vertices as the 18 m city grid.
// Divide only on parent grid lines, retaining both edges on adjacent tiles.
export function mountainTiles(decode) {
  const heights=new Int16Array(decode(patch.height).buffer), paint=decode(patch.color);
  const [west,north,east,south]=patch.cells, step=patch.step, sub=18/step;
  const tiles=[];
  for(let j=north;j<south;j+=20)for(let i=west;i<east;i+=20) {
    const a=Math.min(east,i+20), b=Math.min(south,j+20);
    const w=(a-i)*sub+1,d=(b-j)*sub+1;
    const x=(i-west)*sub,z=(j-north)*sub;
    const h=new Int16Array(w*d),c=new Uint8Array(3*w*d);
    for(let k=0;k<d;k++){
      const p=(z+k)*patch.size[0]+x;
      h.set(heights.subarray(p,p+w),k*w);
      c.set(paint.subarray(3*p,3*(p+w)),k*w*3);
    }
    tiles.push({id:'takman-'+i+'-'+j,graded:true,cells:[i,j,a,b],step,size:[w,d],
      min:[patch.min[0]+x*step,patch.min[1]+z*step],heights:h,colors:c});
  }
  return tiles;
}

export function corners([x,z,angle,w,d],margin=0) {
  const t=angle*Math.PI/180,c=Math.cos(t),s=Math.sin(t);
  w=w/2+margin;d=d/2+margin;
  return [[w,d],[-w,d],[-w,-d],[w,-d]].map(([u,v])=>[x+u*c-v*s,z+u*s+v*c]);
}

// Build-time only. Continue the walkable area along the road from Chusovoy.
// Thin the forest on the water meadows, leave the ski runs and tows open.
export function prepareTakman(data,inside,distanceToEdge,pairs) {
  const outline=data.walkOutline;
  const i=outline.findIndex((x,i)=>i%2===0 && x===-1466.6 && outline[i+1]===-5440);
  if(i>=0)outline.splice(i,2,100,-5440,100,-8240,-3150,-8240,-3150,-5440);
  const rows=[];
  function strip(line,r) {
    for(let j=1;j<line.length;j++){
      const a=line[j-1], b=line[j];
      rows.push([Math.min(a[0],b[0])-r,Math.max(a[0],b[0])+r,Math.min(a[1],b[1])-r,Math.max(a[1],b[1])+r,a,b,r]);
    }
  }
  for(const p of plan.slopes)strip(p.points,p.width/2+2.5);
  for(const lift of plan.lifts)strip(lift.line,8.4);
  for(const [w,p] of plan.roads)strip(p,w/2+3.6);
  for(const road of data.roads)if(road[5].some((v,k)=>k%2&&v<-5480&&road[5][k-1]<-500))strip(pairs(road[5]),road[1]/2+3.6);
  const lots=[...plan.houses.map(h=>corners(h,5.7)),...plan.pads.map(h=>corners(h,4)),plan.pond];
  const water=pairs(data.water[0][0]);
  const region=(x,z)=>x>-2735&&x<-610&&z>-8070&&z<-5760;
  data.trees=data.trees.filter(([x,z])=>!region(x,z));
  let seed=69111;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const round=n=>Math.round(n*10)/10;
  for(let v=-8067;v<-5764;v+=7.5)for(let u=-2731;u<-614;u+=7.5) {
    const x=round(u+6.5*random()-3.25),z=round(v+6.5*random()-3.25);
    const valley=(x<-2120 && z>-6910 && z<-6090);
    const fringe=Math.min(x+2735,-610-x,z+8070,-5760-z);
    if(random()>(valley ? .14 : .95)*Math.min(1,.1+fringe/250))continue;
    // The base is a broad clearing connecting the ticket office, sledging
    // slope and the bottom stations. Only a small copse remains by the pond.
    if(z>-6978&&z<-6762&&x>-2260&&x<-1970&&
       !(x<-2090&&z>-6832)&&!(x<-2155&&z<-6945&&x>-2200))continue;
    if(x<-2020&&z>-6710&&inside(x,z,water))continue;
    if(rows.some(([l,r,t,b,a,q,d])=>x>l&&x<r&&z>t&&z<b&&distanceToEdge(x,z,a,q)[0]<d))continue;
    if(lots.some(ring=>inside(x,z,ring)))continue;
    const roll=random(),mix=Math.sin(x*.04)+Math.sin(z*.025+x*.041);
    const type=roll<.68+.10*mix?1:roll<.87?3:2;
    const height=(valley ? .68 : 1)*(10+random()*9+1.9*mix);
    data.trees.push([x,z,round(height),type,Math.floor(random()*6)]);
  }
}

export function mountainSeason() {
  const snow={value:0};
  // The city and the resort share terrain tiles and instanced trees. Blend
  // the snow only around the ridge, in world coordinates, including at LOD changes.
  function shade(material,trees=false) {
    material.customProgramCacheKey=()=>trees?'mountain-firs':'mountain-slope';
    material.onBeforeCompile=shader=>{
      shader.uniforms.snowAmount=snow;
      shader.vertexShader='uniform float snowAmount;\n'+shader.vertexShader.replace('#include <project_vertex>',`
        #if defined(USE_COLOR) || defined(USE_INSTANCING_COLOR)
          if(snowAmount>0.0){
            vec3 localPos=transformed;
            #ifdef USE_INSTANCING
              localPos=(instanceMatrix*vec4(localPos,1.)).xyz;
            #endif
            vec2 q=(modelMatrix*vec4(localPos,1.)).xz-vec2(-1770.,-7040.);
            float f=(1.0-smoothstep(900.,1800.,length(q)))*snowAmount;
            ${trees?`
              float foliage=smoothstep(-.02,.04,vColor.g-vColor.r);
              float tip=clamp(.48+position.y,0.,1.);
              vec3 needles=vec3(.026,.061,.062)+vColor.rgb*vec3(.25,.26,.45);
              vec3 tint=mix(vColor.rgb*.73,needles,foliage);
              vColor.rgb=mix(vColor.rgb,mix(tint,vec3(.63,.71,.78),tip*tip*.57*foliage),f);
            `:`
              float groom=clamp(.68+.74*vColor.r,0.,1.06);
              vColor.rgb=mix(vColor.rgb,vec3(.93,.999,1.11)*groom,f);
            `}
          }
        #endif
        #include <project_vertex>
      `);
    };
    return material;
  }
  return {snow,shade};
}
