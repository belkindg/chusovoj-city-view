import {BufferAttribute} from 'three';
import {worksMaterial} from './plant_finish.js';
import {bins, buildings, circle, rect, xy} from './ne_cement_site.js';
import {model} from './ne_cement_model.js';
import {works} from './ne_cement_works.js';
import {halls, paving, yard} from './ne_cement_yard.js';

export {grades, footprints, clearings, mapRoads} from './ne_cement_site.js';

function place(title,subtitle,u,v,heading,pitch,fov,fly=0) {
  const [x,z]=xy(u,v);
  return {title,subtitle,x,z,heading,pitch,fov,...(fly ? {fly} : {walk:true}),
    aliases:'Чусовской цементный завод Половинка 1 АО Карьер'};
}

export const places = [
  place('Чусовской цементный завод','Половинка · вид со стороны складов, стройка 2026 года',-4,260.5,39.7,7.6,26.8),
  place('Промплощадка завода','Печная линия, склады и силосы с высоты',-397,426,83,-20,42,187),
  place('Циклонный теплообменник','Монтаж башни и силос гомогенизации сырья',-8,33,18,30.5,70),
  place('Усреднительный склад','Купол и разгрузочная этажерка',-4,119,173,7,35),
  place('Эстакады завода','Галереи подачи и каркас у силоса',-5,73,146,8,44)
];

export function build(ground,scene,{Triangles,collision,data,bridges}) {
  const material=worksMaterial();
  function part(name,draw,shadow=true) {
    const batch=new Triangles();
    draw(model(batch,ground,collision));
    const mesh=batch.mesh(material);
    // На вершинном материале ЧМЗ раскладка задаётся в метрах в шейдере.
    if (!mesh.geometry.getAttribute('uv'))
      mesh.geometry.setAttribute('uv',new BufferAttribute(new Float32Array(batch.uv),2));
    mesh.name='Половинка · '+name;
    mesh.castShadow=shadow;
    scene.add(mesh);
    return mesh;
  }
  for(const [u,v,r] of Object.values(bins)) collision.insert([circle(u,v,r)]);
  for(const bounds of Object.values(buildings)) collision.insert([rect(...bounds)]);
  part('Планировка и проезды',s=>paving(s,data,ground,bridges),false);
  part('Цементный завод',works);
  part('Склады и управление',halls);
  const site=part('Стройплощадка',s=>yard(s,collision));
  const [u,v]=xy(-70,70);
  return (x,z)=>{site.visible=(x-u)**2+(z-v)**2<1250**2};
}

