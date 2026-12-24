// Аллея Молодёжи. Метры вдоль оси от поперечной дорожки к дому 2/2
// и смещение к жилым домам. Знаки уклонов сохраняются в обоих направлениях.
export const point=(s,d)=>[-538.7+.3134*s+.9496*d,1813.9+.9496*s-.3134*d];
export const local=(x,z)=>[.3134*(x+538.7)+.9496*(z-1813.9),.9496*(x+538.7)-.3134*(z-1813.9)];
export const paths=[
  [5.94,[[-15.2,1.09],[1,2.4],[56.21,2.47],[77.58,2.74],[104.4,2.9]]],
  [8.75,[[102,4.03],[155,4.1],[185,4.12],[259.9,4.06],[316,3.86],[376,3.75],[436.8,3.28],[445.81,.3]]],
  [2.98,[[6.09,-21.25],[55.11,-21.04],[109.77,-20.44],[167.34,-19.14],[241.61,-18.43],
    [303.27,-17.87],[377.53,-16.74],[415,-16.44],[427.99,-15.18]]],
  [3.28,[[2.1,-27.47],[1,-20.14],[.92,-11.4],[.48,5.69]]],
  [4.86,[[5.47,-20.91],[22.24,-9.26],[35.71,.18]]],
  [2.32,[[8.31,3.2],[7.62,12.16],[1.28,22.11]]],
  [2.5,[[58.71,-2.77],[58.2,10.47],[57.38,22.58]]],
  [2.79,[[72.66,3.58],[92.38,19.84],[100.46,21.81]]],
  [2.5,[[111,0],[128.78,-18.65]]],
  [1.76,[[156.78,1.19],[169.34,-18.65]]],
  [1.85,[[157.91,6.37],[143.71,17.59]]],
  [1.73,[[184.19,-19.06],[184,.64],[182.24,19.81]]],
  [5.16,[[212.33,-18.45],[197.31,2.61],[186.87,17.37]]],
  [3.27,[[258.9,-34.39],[258.12,-18.35],[257.94,4.16]]],
  [2.42,[[304.42,-17.84],[318.91,2.48],[324.12,13.89],[325.48,21.9]]],
  [1.99,[[355,-.88],[353.66,-12.35],[351.38,-17.27]]],
  [2.84,[[375.61,-16.53],[364.16,-4.78],[359.72,1.44]]],
  [2.78,[[381,-16.36],[391.9,-5.49],[394.04,.63]]],
  [2.79,[[431.91,-16.65],[413.36,.52],[397.88,18.3],[398.14,22.72]]],
  [2.36,[[27.35,17.87],[58.13,18.56],[93.85,19.58],[106.44,20.1]]],
  [2.16,[[312.29,16.15],[343.76,16.93],[393.54,18.6],[414.12,18.63]]]
].map(([width,line])=>[width,line.map(([s,d])=>point(s,d))]);

export function mallGrades(ground){
  const patches=[];
  // The two raised kerbs have level seats. The play area has slight
  // crossfall and a continuous longitudinal grade.
  for(const [s0,s1,d,w,k]of [[51.2,77.8,-10.2,9,.015],[103.46,145.46,-9,9,.015],[224.1,244.71,-10.12,7.9,0],[366.1,390.59,-8.28,8.36,0]]){
    const r=(s0+s1)/2,h=(s1-s0)*.5,[x,z]=point(r,d);
    const y0=k?ground.heightAt(...point(s0,d)):ground.heightAt(x,z);
    const m=k?(ground.heightAt(...point(s1,d))-y0)/(s1-s0):0;
    const reach=Math.hypot(h,w)+8.1;
    patches.push({bounds:[x-reach,z-reach,x+reach,z+reach],spacing:1.15,
      gradeGround(a,b,y){
        const [s,off]=local(a,b);
        const distance=Math.hypot(Math.max(0,Math.abs(s-r)-h),Math.max(0,Math.abs(off-d)-w));
        if(distance>=7.6)return;
        const t=distance/7.6,weight=1-t*t*(3-2*t);
        return {distance,weight,y:y+(y0+(s-s0)*m+(off-d)*k-y)*weight};
      }});
  }
  return patches;
}

// Clip the narrow raised walk where the wider boulevard takes its place.
// Retain the transverse approaches at both sides of the strip.
export function mallLayout(data,encode,clip){
  const masks=[[-7,102.3,-1.15,4.71],[102.25,436.4,-1.31,7.58],
      [436.34,444.8,-2.45,5.27],[375.3,377.81,-15.9,1.19]]
    .map(([a,b,u,v])=>[point(a,u),point(a,v),point(b,v),point(b,u)]);
  for(const tile of data.paving){
    if(!tile[2]||(tile[0]!=='walk'&&tile[0]!=='curb'))continue;
    const start=Buffer.from(tile[2].slice(0,12),'base64');
    const x=start.readFloatLE(0),z=start.readFloatLE(4);
    if(x< -770||x> -174||z<1571||z>2465)continue;
    const raw=Buffer.from(tile[2],'base64');
    const a=new Float32Array(raw.buffer,raw.byteOffset,raw.length/4),out=[];
    let changed=false;
    for(let i=0;i<a.length;i+=6){
      const X=a[i],Z=a[i+1];
      if(X< -559||X> -376||Z<1782||Z>2257){out.push(...a.subarray(i,i+6));continue;}
      const t=[[X,Z],[a[i+2],a[i+3]],[a[i+4],a[i+5]]];
      const parts=clip(t,masks);
      if(parts.length!==1||parts[0]!==t)changed=true;
      for(const p of parts)for(let j=2;j<p.length;j++)out.push(...p[0],...p[j-1],...p[j]);
    }
    if(changed)tile[2]=encode(out);
  }
  // Turn the mapped cross-path around the seat instead of cutting through it.
  for(const [kind,,,,,axis]of data.roads){
    if(kind!=='path'||axis[0]!==-458.2||axis[1]!==2181.9)continue;
    axis.splice(2,0,...point(376,-16.64),...point(365,-5.64),...point(360,1.3));
  }
}
