// Центральный / Скальный-2. The separate former mine and rail spur are
// kilometres to the west. The village itself is reached by a gravel road.
import { concreteFinish } from './architecture.js';
import { newtownMaterial } from './newtown_faces.js';
import { clamp, mix, paint } from './newtown_forms.js';
import { drapePolygon, worksMaterial } from './works.js';
import { buildings } from './ne_central_houses.js';
import { lanes, regrowth } from './ne_central_site.js';
import { tree } from './city_roza_site.js';
import { surroundings } from './ne_central_yards.js';

export { clearings, footprints, grades, mapRoads, trees } from './ne_central_site.js';

export const places = [
  {title:'Центральный',subtitle:'Скальный-2 · два ряда домов у поперечного проезда',
    x:15424,z:-2847.2,heading:358,pitch:6,fov:66,walk:true,aliases:'посёлок Центральный Скальный 2 участок 2'},
  {title:'Центральный · колония ИК-35',era:'modern',subtitle:'«Пермь-35». В июле 1972 года сюда перевели политзаключённых',
    x:15350.8,z:-2781.3,heading:187,pitch:6,fov:56,walk:true,
    aliases:'колония колонии исправительная ИК-35 ИК35 ИК 35 Пермь-35 Пермь 35 ВС-389/35 Центральный Скальный-2 политлагерь'},
  {title:'Центральный · въезд',subtitle:'Щебёночная дорога от Всесвятской и мастерские',
    x:15497.6,z:-3122.3,heading:220,pitch:1,fov:55,walk:true,aliases:'Центральный Скальный-2 въезд'},
  {title:'Центральный · двор',subtitle:'Крыльца и дорожка между домами',
    x:15432.4,z:-2888.5,heading:254,pitch:9,fov:62,walk:true,aliases:'Центральный жилой посёлок'},
  {title:'Центральный · южная площадка',subtitle:'Вид на оба ряда домов с нижнего проезда',
    x:15454.1,z:-2789.3,heading:329,pitch:6,fov:61,walk:true,aliases:'Центральный площадка'},
  {title:'Центральный · огороды',era:'modern',subtitle:'Колея на восточной окраине, сараи и теплицы',
    x:15547.2,z:-2858.2,heading:285,pitch:1.5,fov:60,walk:true,aliases:'Центральный грядки'},
  {title:'Центральный · хозяйственный двор',subtitle:'Западная дорога к лугам и пруду',
    x:15225,z:-2940.7,heading:250,pitch:1,fov:54,walk:true,aliases:'Центральный Скальный-2 запад'}
];

// Mitered joins, separate wheel tracks and shoulders without coincident
// overlapping ribbons. At the junctions the approach road in ne_roads is
// at +0.155, slightly above the draped surfaces of the village streets.
export function road(c,{points,width,kind,id}) {
  const walk=kind==='path', trail=kind==='track', spine=id===289938474,
    lane=walk?.089:trail?.072:spine?.132:id===289938475?.119:.104;
  const half=width*.5, rut=trail?.82:.86;
  const strip=walk?
    [[-half-.13,.009],[-half,lane],[0,lane],[half,lane],[half+.13,.009]]:
    [[-half-.32,.012],[-half,lane-.016],[-rut-.256,lane],[-rut+.211,lane],
      [0,lane+.009],[rut-.211,lane],[rut+.256,lane],[half,lane-.016],[half+.32,.012]];
  const edge=walk?'#afa188':trail?'#928b6b':'#bba98a';
  const side=trail?'#a69880':'#aa9d86',wheel=trail?'#bfac8e':'#beb298',core=trail?'#929163':'#ada08c';
  const sand=id===1455539339?'#c2bab0':'#bfaf97';
  const fills=(walk?[edge,sand,sand,edge]:[edge,side,wheel,core,core,wheel,side,edge]).map(paint);
  const segments=points.slice(1).map(([x,z],i)=>{
    const a=x-points[i][0],b=z-points[i][1],len=Math.hypot(a,b);
    return {normal:[b/len,-a/len],len};
  });
  const joins=points.map((_,i)=>{
    const a=segments[Math.max(0,i-1)].normal,b=segments[Math.min(i,segments.length-1)].normal;
    const scale=1/Math.max(.97,1+a[0]*b[0]+a[1]*b[1]);
    return [(a[0]+b[0])*scale,(a[1]+b[1])*scale];
  });
  let last;
  for(const [i,{len}] of segments.entries()) {
    const n=Math.ceil(len/(len>80?3.1:walk?1.24:1.75));
    for(let j=i?1:0;j<=n;j++) {
      const t=!walk&&id&&i===0&&!j?-.51/len:!walk&&id&&i===segments.length-1&&j===n?1+.51/len:j/n;
      const [x,z]=mix(points[i],points[i+1],t), [dx,dz]=mix(joins[i],joins[i+1],clamp(t,0,1));
      const row=strip.map(([offset,h])=>{
        const a=x+dx*offset,b=z+dz*offset;
        return [a,c.at(a,b)+h,b];
      });
      if(last)for(let k=0;k<fills.length;k++){
        const quad=[last[k],last[k+1],row[k+1],row[k]];
        c.stone.quad(...quad,fills[k],quad.map(([x,,z])=>[x/3.9,z/3.9]));
      }
      last=row;
    }
  }
}

function lots(c) {
  const uv=([x,,z])=>[x/3.85,z/3.85];
  const paving={face(a,b,d,col){c.stone.face(a,b,d,col,[uv(a),uv(b),uv(d)]);}};
  const pad=(color,p,dy=.052)=>drapePolygon(paving,c.at,p,paint(color),dy,3.45);
  pad('#9d9585',[[15410,-2792],[15442,-2801],[15472,-2794],[15467,-2777],[15436,-2772],[15411,-2771]]);
  pad('#ada18b',[[15323,-2784],[15332,-2791.1],[15342,-2784.8],[15349,-2791.5],
    [15365.6,-2797],[15372,-2770],[15359.7,-2766.8],[15345.6,-2769.1],[15329,-2765],[15322.6,-2771]],.039);
  pad('#aca08c',[[15409,-2860],[15428,-2865],[15432,-2849],[15411,-2846]]);
  pad('#a69d89',[[15417,-2847],[15433,-2849],[15436,-2840],[15419,-2838]]);
  pad('#ab9e89',[[15372,-2839],[15397,-2842],[15398,-2834],[15373,-2831]]);
  pad('#998c75',[[15442,-3034],[15464,-3046],[15475,-3062],[15489,-3077],[15497,-3060],[15483,-3040],
    [15496,-2996],[15487,-2989],[15462,-3010]]);
  pad('#a69a88',[[15396,-2999],[15409,-3022],[15421,-3017],[15410,-2997]]);
  pad('#ab9f8c',[[15407.2,-3001.5],[15431.6,-3051.2],[15440.2,-3049.9],[15413.6,-3000.2]],.057);
  pad('#ada18e',[[15404.4,-2973.1],[15408.3,-2993.8],[15412.1,-2994.1],[15405.8,-2974]]);
  pad('#99896f',[[15160.8,-2927.4],[15172.1,-2928.4],[15169,-2915.4],[15162,-2919.1]],.059);
  pad('#92816d',[[15164,-2931],[15187,-2937],[15202,-2935],[15238,-2957],[15250,-2936],
    [15232,-2927],[15223,-2931],[15209,-2923],[15183,-2915],[15162,-2918]]);
  pad('#ad997e',[[15116,-2921],[15127,-2932],[15152,-2938],[15160,-2929],[15123,-2917]]);
  pad('#a8997d',[[15155,-2907],[15164,-2928],[15173,-2917],[15174,-2900],[15162,-2900]]);
}

export function build(ground,scene,{Triangles,polygon,collision,modern}) {
  const b=new Triangles(),brick=new Triangles(),stone=new Triangles(),
    glass=new Triangles(),plaster=new Triangles();
  // The farm, the entrance and the two streets can be culled independently.
  // The native export sees every cell before the first walking update.
  const cells=[[15156,-2902,326],[15447,-3043,254],[15455,-2855,295]].map(([x,z,r])=>
    ({x,z,r,batch:new Triangles()}));
  const nearby=([x,,z])=>cells[x<15320?0:z< -2966?1:2].batch;
  const near={
    quad(a,b,d,e,color,uv){nearby(a).quad(a,b,d,e,color,uv);},
    face(a,b,d,color,uv){nearby(a).face(a,b,d,color,uv);}
  };
  const context={at:(x,z)=>ground.heightAt(x,z),polygon,collision,b,brick,stone,glass,plaster,
    detail:draw=>draw(near)};
  // Separate the post-Soviet street furniture, vehicles and their obstacles
  // from the shared houses. In the original single-period viewer both render.
  const present=modern?.(scene,collision)??{scene,collision};
  const now=new Triangles(),glazing=new Triangles();
  context.today={...context,b:now,glass:glazing,collision:present.collision,detail:draw=>draw(now)};
  for(const [x,z,h,,seed] of regrowth)tree(context.today,[x,z],h*.217,h,
    ['#52753d','#75894a','#637a39','#516e3f'][seed%4]);
  lots(context);
  for(const lane of lanes)road(context,lane);
  buildings(context);
  surroundings(context);
  function send(batch,material,label,shadow=false,target=scene){
    const mesh=batch.mesh(material);
    mesh.name='Центральный · '+label;
    mesh.castShadow=shadow;
    target.add(mesh);
    return mesh;
  }
  send(now,worksMaterial,'современная обстановка',true,present.scene);
  send(glazing,newtownMaterial(),'современные двери',false,present.scene);
  send(stone,concreteFinish(true),'щебень, дорожки и бетон');
  send(b,worksMaterial,'застройка и крыши',true);
  send(brick,concreteFinish(false,true),'кирпичные стены',true);
  send(plaster,concreteFinish(false),'деревянные постройки',true);
  send(glass,newtownMaterial(),'окна и подъезды');
  const plots=cells.map(({x,z,r,batch},i)=>({
    x,z,r,mesh:send(batch,worksMaterial,['детали двора','детали мастерских','детали жилых улиц'][i])
  }));
  return (x,z,y=0)=>{
    for(const p of plots)p.mesh.visible=Math.hypot(x-p.x,z-p.z,Math.max(0,y-242))<p.r;
  };
}
