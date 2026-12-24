// Сады Чусового. Границы и проезды сверены с местными контурами OSM,
// направление рядов, разрывы в лесу и группы крыш прочитаны по снимкам.
// Контуры участков и размеры строений приближённые, без кадастровых номеров.
// Рябинка        https://www.google.com/maps/@58.262634,57.777212,640m/data=!3m1!1e3
// Спутник        https://www.google.com/maps/@58.272085,57.840726,519m/data=!3m1!1e3
// Планета        https://www.google.com/maps/@58.259860,57.833672,648m/data=!3m1!1e3
// Горняк         https://www.google.com/maps/@58.272499,57.876446,591m/data=!3m1!1e3
// Лесной         https://www.google.com/maps/@58.277589,57.681653,640m/data=!3m1!1e3
// Рассвет        https://www.google.com/maps/@58.275583,57.714703,810m/data=!3m1!1e3
// ЧМЗ-1          https://www.google.com/maps/@58.264430,57.832792,540m/data=!3m1!1e3
// Орбита         https://www.google.com/maps/@58.2417055,57.8175967,680m/data=!3m1!1e3
// Железнодорожник https://www.google.com/maps/@58.2392187,57.8256593,480m/data=!3m1!1e3
// Участок с домиком в «Планете» https://lotscan.ru/lot/fbe5f0df-8ada-45b8-969f-7c3e4719247e
// Для частично заросших садов на западе оставлены только видимые поляны.
// В ЧМЗ-1 у восстановленного по фото квартала есть отдельная охранная полоса.
import plan from './city_allotments_plan.json';

// Record: gate-side origin x,z, bearing of the frontage in degrees from +X,
// roofs, cultivated rectangles, fences and approach. U follows the frontage,
// V points away from the lane. All rectangles use the midpoint of the near edge.
export const allotmentRows = Object.values(plan.gardens).flat();
export const allotmentHouses = new Map();
export function lotCoordinates([x,z,angle]){
  const a=angle*Math.PI/180, c=Math.cos(a), s=Math.sin(a);
  return (u,v)=>[x+c*u-s*v,z+s*u+c*v];
}

for(const site of allotmentRows){
  const [x,z]=site;
  for(const roof of site[3]){
    if(roof[4]>=24)continue; // glass houses have no dwelling marker
    const id='allotment-'+Math.round(x*100)+'-'+Math.round(z*100)+'-'+(roof[4]<16?'h':'s');
    allotmentHouses.set(id,[site,roof]);
  }
}

const encode=points=>Buffer.from(new Float32Array(points).buffer).toString('base64');

// Only reassign the road triangles under the surveyed lanes. Keep the terrain
// cuts, shoulders and junctions. The ordinals of pre-existing tiles are stable.
function laneSurfaces(tiles){
  const segments=[];
  for(const [surface,width,p] of plan.lanes){
    // Side lanes and gravel spines have separate source materials. Do not
    // paint an isolated wedge of the through street at a junction.
    const source=surface==='chippings'?'asphalt':'yard';
    for(let j=2;j<p.length;j+=2){
      const x=p[j-2],z=p[j-1],dx=p[j]-x,dz=p[j+1]-z,L=dx*dx+dz*dz;
      if(L<.01)continue;
      const r=width/2+.08;
      segments.push({surface,source,x,z,dx,dz,L,r2:r*r,
        minX:Math.min(x,p[j])-r,maxX:Math.max(x,p[j])+r,
        minZ:Math.min(z,p[j+1])-r,maxZ:Math.max(z,p[j+1])+r});
    }
  }
  const added=[];
  for(const tile of tiles){
    if(!tile[2]||(tile[0]!=='yard'&&tile[0]!=='asphalt'))continue;
    const head=Buffer.from(tile[2].slice(0,12),'base64'), x0=head.readFloatLE(0),z0=head.readFloatLE(4);
    const nearby=segments.filter(s=>tile[0]===s.source&&x0>s.minX-360&&x0<s.maxX+360&&z0>s.minZ-360&&z0<s.maxZ+360);
    if(!nearby.length)continue;
    const bytes=Buffer.from(tile[2],'base64');
    const v=new Float32Array(bytes.buffer,bytes.byteOffset,bytes.length/4);
    const byMaterial=new Map(), keep=[];
    for(let i=0;i<v.length;i+=6){
      const x=(v[i]+v[i+2]+v[i+4])/3,z=(v[i+1]+v[i+3]+v[i+5])/3;
      let out=keep;
      for(const s of nearby){
        if(x<s.minX||x>s.maxX||z<s.minZ||z>s.maxZ)continue;
        const u=x-s.x,w=z-s.z,t=Math.max(0,Math.min(1,(u*s.dx+w*s.dz)/s.L));
        if((u-s.dx*t)**2+(w-s.dz*t)**2>s.r2)continue;
        if(!byMaterial.has(s.surface))byMaterial.set(s.surface,[]);
        out=byMaterial.get(s.surface);
        break;
      }
      out.push(v[i],v[i+1],v[i+2],v[i+3],v[i+4],v[i+5]);
    }
    if(!byMaterial.size)continue;
    if(keep.length)tile[2]=encode(keep);
    let reuse=!keep.length;
    for(const [kind,faces]of byMaterial){
      if(reuse){tile[0]=kind;tile[2]=encode(faces);reuse=false;}
      else added.push([kind,tile[1],encode(faces)]);
    }
  }
  tiles.push(...added);
}

// Registered footpaths use the same cross-section on either side of a bend.
// Split long sections so the ribbons follow the relief between the two ends.
function access(width,path,paving,surface){
  const line=[];
  for(let i=0;i<path.length;i+=2)line.push([path[i],path[i+1]]);
  const dirs=line.slice(1).map(([x,z],i)=>{
    const dx=x-line[i][0],dz=z-line[i][1],d=Math.hypot(dx,dz);
    return [dx/d,dz/d,d];
  });
  const offsets=line.map((_,i)=>{
    const [a,b]=dirs[Math.max(i-1,0)],[c,d]=dirs[Math.min(i,dirs.length-1)];
    const k=width*.5/Math.max(.65,1+a*c+b*d);
    return [-(b+d)*k,(a+c)*k];
  });
  const faces=[];
  for(let j=0;j<dirs.length;j++){
    const n=Math.ceil(dirs[j][2]/1.8);
    function point(t,side){
      return line[j].map((p,k)=>(p+offsets[j][k]*side)*(1-t)+(line[j+1][k]+offsets[j+1][k]*side)*t);
    }
    let a=point(0,-1),b=point(0,1);
    for(let i=1;i<=n;i++){
      const c=point(i/n,-1),d=point(i/n,1);
      faces.push(...a,...b,...c,...b,...d,...c);a=c;b=d;
    }
  }
  paving.push([surface??(width>1.8?'chippings':'trail'),.067,encode(faces)]);
}

export function prepareAllotments(data){
  // The minimap and collision layer get the real roofs, never an outline
  // covering a whole plot. Several patches only have crops or glass houses.
  for(const [id,[site,[u,v,w,d,style]]]of allotmentHouses){
    const xy=lotCoordinates(site),a=u-w/2,b=u+w/2;
    data.buildings.push(['house',style>=16?2.35:style>=8?4.85:3.6,[
      [...xy(a,v),...xy(b,v),...xy(b,v+d),...xy(a,v+d)].map(t=>Math.round(t*1000)/1000)
    ],id]);
  }
  laneSurfaces(data.paving);
  // Navigation needs connected axes. Paving stops at the edge of the
  // intersecting public road, including split trails crossing the asphalt.
  for(const [width,path,spans,surface,name='']of plan.paths){
    data.roads.push(['path',width,name,false,false,path]);
    for(const span of spans??[path])access(width,span,data.paving,surface);
  }
}
