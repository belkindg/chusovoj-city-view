// Local coordinates in metres. Positive v runs away from the street.
export function local(x,z,angle) {
  const c=Math.cos(angle),s=Math.sin(angle);
  const p=(u,v)=>[x+c*u-s*v,z+s*u+c*v];
  p.to=(X,Z)=>[(X-x)*c+(Z-z)*s,(Z-z)*c-(X-x)*s];
  p.rect=(l,t,r,b)=>[p(l,t),p(r,t),p(r,b),p(l,b)];
  return p;
}

export const centre=local(-7167.55,-377.5,.302);
export const works=local(-7103.7,150.4,-.69);
export const house=local(-6974.8,-345.8,.342);
export const hut=local(-6789.5,-127.4,.737);
export const bath=local(-6675.6,-38.8,.73);

// The older footprint at no. 61 is the blue-roofed house in July 2013.
// Yandex, August 2025 and Google's aerial show its replacement to the east.
// Changes here propagate to the collision footprints and the inset map.
export const moved={
  '290464029':centre.rect(0,0,80.4,15.7),
  '290464022':centre.rect(106.6,28.5,135.4,43.3),
  '290464024':centre.rect(105.1,61.8,138.6,76.7),
  '429915750':house.rect(0,0,11.15,12.35),
};
export const abandoned={
  '290464014':[[-6945.4,154.4],[-6955,161.3],[-6961.6,152.2],[-6956.1,148.3],[-6953.4,151.9],[-6949.3,149]],
  '290464017':[[-6998.6,77.9],[-6978.8,104.3],[-6990,112.6],[-7009.7,86.2]],
  '290464032':[[-7108.7,240.4],[-7101.6,249.2],[-7116.3,261.1],[-7123.4,252.3]],
};
export const removed=new Set(['290464020',...Object.keys(abandoned)]);

const fade=t=>t<0?0:t>1?1:t*t*(3-2*t);
const band=(u,a,b,width)=>fade((u-a)/width)*fade((b-u)/width);
function centreGrade(x,z,h){
  const [u,v]=centre.to(x,z);
  const weight=band(u,-14,155,10)*band(v,-32,91,12);
  if(weight){
    // Preserve the fall towards Zavodskaya, with a nearly level apron.
    const fore=2.53+.12*fade(u/80)+.32*fade((v-10)/18)+.64*fade((u-78)/27);
    const drive=1.24*fade((-v-5)/26);
    const store=band(u,81,105,5)*band(v,48,72,6);
    const east=band(u,118,151,6)*band(v,-2,24,6);
    return h+(fore-drive-h+(3.36-fore)*store+(3.42-fore)*east)*weight;
  }
  if(x>-7010&&x< -6954){
    const [s,t]=house.to(x,z);
    const w=band(s,-25,15,4)*band(t,-14,25,9);
    return h+(1.79+.13*fade(t/14)-h)*w;
  }
  return h;
}

function worksGrade(x,z,h){
  const [u,v]=works.to(x,z);
  const w=band(u,-73,91,12)*band(v,-16,159,13);
  if(!w)return h;
  // Keep the water horizontal across the main settling tank. The two
  // service aprons are at different levels on either side of its berm.
  const tank=band(u,-13,67,10)*band(v,-12,82,9);
  const apron=4.91+.66*fade((v-99)/15)*fade((u-35)/18);
  return h+(apron-1.10*tank-h)*w;
}

// Tile boundaries meet the same coarse DEM triangles as the rest of Lyamino.
// These two sites lie outside the fine city tiles. Patch the height grid
// before vegetation, street furniture, paving and facades read the surface.
export function gradeSites(city,heights,patches,gridHeight) {
  const {min:[ox,oz],step,size:[nx,nz]}=city.terrain, sub=8;
  for(const [x0,z0,x1,z1,shape] of [[-7216,-424,-6947,-236,centreGrade],[-7265,68,-6925,336,worksGrade]]){
    const i0=Math.floor((x0-ox)/step),j0=Math.floor((z0-oz)/step);
    const i1=Math.ceil((x1-ox)/step),j1=Math.ceil((z1-oz)/step);
    const used=new Set();
    for(const p of patches){
      const [l,t,r,b]=p.cells;
      if(l>=i1||t>=j1||r<=i0||b<=j0)continue;
      for(let j=t;j<b;j++)for(let i=l;i<r;i++)used.add(j*nx+i);
      for(let k=0;k<p.heights.length;k++){
        const x=p.min[0]+k%p.size[0]*p.step,z=p.min[1]+Math.floor(k/p.size[0])*p.step;
        p.heights[k]=shape(x,z,p.heights[k]*.01)*100;
      }
    }
    for(let j=j0;j<j1;j++)for(let i=i0;i<i1;i++){
      if(used.has(j*nx+i))continue;
      let end=i+1;
      while(end<i1&&!used.has(j*nx+end))end++;
      const width=(end-i)*sub+1,depth=sub+1,delta=step/sub;
      const min=[ox+i*step,oz+j*step],values=new Float32Array(width*depth);
      let changed=false;
      for(let r=0;r<depth;r++)for(let a=0;a<width;a++){
        const x=min[0]+a*delta,z=min[1]+r*delta;
        const h=gridHeight(heights,nx,nz,ox,oz,step,.1,x,z),v=shape(x,z,h);
        changed||=h!==v;
        values[r*width+a]=100*v;
      }
      if(changed)patches.push({id:'lyamino-west-'+(j*nx+i),cells:[i,j,end,j+1],min,sub,
        heights:values,step:delta,size:[width,depth]});
      i=end-1;
    }
  }
}

function keep([x,z]){
  if(x> -7220&&x< -6950&&z> -422&&z< -230){
    const [u,v]=centre.to(x,z);
    if(u> -13&&u<148&&v> -30&&v<92)return false;
    if(x> -6998&&z> -357&&z< -325)return false;
  }
  if(x> -7172&&x< -6910&&z>64&&z<295){
    const [u,v]=works.to(x,z);
    if(u> -77&&u<83&&v> -9&&v<148&&v<1.05*u+162)return false;
    if(u>86&&u<137&&v>7&&v<113)return false;
  }
  if(x> -6813&&x< -6769&&z> -144&&z< -99){
    const [u,v]=hut.to(x,z);
    if(u> -6&&u<16&&v> -9&&v<25)return false;
  }
  return x< -6686||x> -6666||z< -45||z> -23;
}

const replaceFence=new Set(['-7170,-410.1','-7118.6,-392.9','-7034.1,-310.3','-7049.9,-254',
  '-6774.6,-118.9','-6669.7,-33.9']);
export function fitSites(data){
  data.buildings=data.buildings.filter(r=>!removed.has(String(r[3])));
  for(const row of data.buildings){
    const ring=moved[row[3]];
    if(ring)row[2]=[ring.flat()];
  }
  data.fences=data.fences.filter(row=>{
    const p=row[3];
    if(replaceFence.has(p[0]+','+p[1]))return false;
    if(p[0]===-6864.7&&p[1]===-261.9&&p.includes(-7004.2)){
      // The gate and sloping gravel entrance to the new house are open.
      p.splice(p.indexOf(-6964.5),6,-6963,-346.4);
    }
    if(p[0]===-6974.9&&p[1]===-282.9&&p[2]===-6964.5){
      p[2]=-6963;p[3]=-346.4;
    }
    return true;
  });
  data.fences.push([1,1.59,2,[...hut(-6.8,-3.62),-6806.2,-147.3,-6839.2,-110.6]]);
  data.trees=data.trees.filter(keep);
  const row=(u,v,n,step,h,kind=2)=>{
    for(let i=0;i<n;i++)data.trees.push([...centre(u+i*step,v),h+.48*Math.sin(13.3*i+v),kind,i%5]);
  };
  // Young rowans along the striped fence, taller rows between the yards.
  row(-5,-25.6,11,3.42,5.9);
  row(49.2,-25,11,3.42,6.3);
  row(92.2,-23,9,3.64,6.8,0);
  row(-7,28,7,3.52,6.1);
  row(103.88,49.2,10,3.44,6.7,0);
  row(109.35,54,9,3.35,5.9);
  row(65,73,4,3.4,7.1);
  for(let i=0;i<6;i++)data.trees.push([...centre(75.6,35.3+3.82*i),6.2+.3*i,2,i%5]);
  // Surviving birches by the end loop, shrubs and fruit trees in the lots.
  for(const [x,z,h,k=6]of [
    [-7123,-428,2.65],[-7117,-430.2,2.3],[-7109,-430,3.25],[-7095,-422,2.11],
    [-7085,-414.1,2.94],[-7079,-410.6,4.4,2],[-7072,-405.7,9.2,0],
    [-7074,-399.9,10.4,2],[-7060,-397.5,9.9,0],[-7046,-393.8,10,2],
    [-7009.4,-334,7.3,2],[-6994,-352,2.3],[-6988,-357,1.4],[-6969.8,-352,1.37],
    [-6966.8,-349.3,1.89],[-6963.6,-344.5,2.35],[-6971.9,-348.42,1.27],
    [...hut(-1.2,-2.31),1.13],[...hut(8.31,-2.33),1.31],[...hut(12,-1.71),2.44],
    [...hut(12.91,2.95),2.2],[...hut(-2.6,18.19),5.6,2],[...hut(14.2,17.3),6.4,0],
    [-6684.1,-46.92,1.41],[-6683.54,-43.8,1.07],[-6680.88,-42.6,1.4],
  ])data.trees.push([x,z,h,k,Math.abs(Math.round(x))%5]);
  // Scrub on the sites of the dismantled tanks and demolished outbuildings.
  for(const [u,v,r]of [[81.9,49.6,6.1],[80.7,74.5,7.1],[-38,58.2,6.4],[-37.9,81.6,7.3],
    [-59,61.7,8.8],[112,101,8.4],[128.1,36.4,3.6],[-46,31,3.3]]){
    for(let i=0;i<10;i++){
      const d=r*(.34+i*.07);
      data.trees.push([...works(u+d*Math.sin(i*4),v+d*Math.cos(i*4)),.85+d*.24,6,i%5]);
    }
  }
}
