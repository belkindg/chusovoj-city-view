// The present-day footprint of Центральный is the common base. This layer
// restores the eastern rows, shared courtyards and street furniture of 1972.
import { concreteFinish } from './architecture.js';
import { newtownMaterial } from './newtown_faces.js';
import { worksMaterial } from './works.js';
import { road } from './ne_central.js';
import { lanes } from './peak_central_site.js';
import { oldHouses } from './peak_central_houses.js';
import { villageSquare } from './peak_central_square.js';
import { streetLife } from './peak_central_yards.js';

export { footprints, clearings, grades, mapRoads } from './peak_central_site.js';

export const places=[
  {title:'Центральный · деревянные дома',subtitle:'Лето 1972 года. Реконструкция восточных жилых рядов',
    x:15547.5,z:-2857.4,heading:146,pitch:3,fov:64,walk:true,aliases:'Центральный Скальный-2 жилой посёлок восток барак бараки огороды'},
  {title:'Центральный · магазин',subtitle:'Поселковый магазин у дворов. Место выбрано приблизительно',
    x:15389.5,z:-2800.24,heading:177,pitch:2,fov:64,walk:true,aliases:'магазин Центральный лавка хлеб торговля'},
  {title:'Центральный · школа',subtitle:'Школьный вход со стороны жилых домов. Привязка условна',
    x:15445.7,z:-2823.3,heading:246,pitch:7,fov:56,walk:true,aliases:'школа Центральный школьный двор'},
  {title:'Центральный · детский сад',subtitle:'По описанию посёлка. Двор и веранда восстановлены по аналогии',
    x:15392.16,z:-2812.52,heading:356,pitch:2,fov:68,walk:true,aliases:'Центральный детсад садик детский сад площадка'},
  {title:'Центральный · «Пермь-35»',subtitle:'С июля 1972 года. Вид на ВС-389/35 со стороны посёлка',
    x:15350.8,z:-2781.3,heading:187,pitch:5,fov:55,walk:true,
    aliases:'колония колонии исправительная ИК-35 ИК35 ИК 35 Пермь-35 Пермь 35 ВС-389/35 Центральный Скальный-2 политлагерь'},
  {title:'Центральный · у развилки',subtitle:'На повороте от мастерских к огородам',
    x:15474.93,z:-2966.2,heading:190,pitch:3,fov:62,walk:true,aliases:'Центральный деревянный дом север'},
  {title:'Центральный · над посёлком',subtitle:'Начало 1970-х. Два двора, огороды и восточная окраина',
    x:15596,z:-2933,heading:232,pitch:-25,fov:60,fly:65,aliases:'Центральный сверху обзор панорама'}
];

export function build(ground,scene,{Triangles,polygon,collision}) {
  const b=new Triangles(),plaster=new Triangles(),glass=new Triangles(),stone=new Triangles();
  const fine=[new Triangles(),new Triangles()];
  const near=p=>fine[p[0]>15457?1:0];
  const details={
    face(a,b,d,col,uv){near(a).face(a,b,d,col,uv);},
    quad(a,b,d,e,col,uv){near(a).quad(a,b,d,e,col,uv);}
  };
  const c={b,glass,plaster,stone,at:(x,z)=>ground.heightAt(x,z),polygon,collision,detail:fn=>fn(details)};
  for(const branch of lanes)road(c,branch);
  oldHouses(c);
  villageSquare(c);
  streetLife(c);
  function send(batch,material,label,shadow=false) {
    const mesh=batch.mesh(material);
    mesh.name='Центральный, 1972 · '+label;
    mesh.castShadow=shadow;
    scene.add(mesh);
    return mesh;
  }
  send(b,worksMaterial,'деревянные дома и общественные места',true);
  send(plaster,concreteFinish(false),'стены и ограды',true);
  send(glass,newtownMaterial(),'окна');
  send(stone,concreteFinish(true),'тропинки и дворы');
  const school=send(fine[0],worksMaterial,'школьный двор и магазин');
  const east=send(fine[1],worksMaterial,'восточные ряды');
  return (x,z,y=0)=>{
    school.visible=Math.hypot(x-15388,z+2823,Math.max(y-245,0))<261;
    east.visible=Math.hypot(x-15523,z+2863,Math.max(y-245,0))<299;
  };
}
