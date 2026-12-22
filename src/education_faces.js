import { Color } from 'three';
import { block, plane, concreteFinish } from './architecture.js';
import { newtownMaterial,newtownPane } from './newtown_faces.js';
import { beam } from './plant.js';

// Те же материалы, что у домов на соседних улицах. Стёкла используются
// одновременно во всех корпусах, включая пристройки с ручной раскладкой.
const metal=new Color('#686f6c'), handle=new Color('#d6d0bc'), paper=new Color('#d1ccb0');
let finishes;
export function schoolFaces(Triangles){
  finishes??={brick:concreteFinish(false,true),plaster:concreteFinish(false),stone:concreteFinish(true),glass:newtownMaterial()};
  const cells={};
  function draw(name){return cells[name]??=new Triangles();}
  return {
    surface(type,batch,a,b,c,d,fill,uv){
      if(uv||type==='sheet'){batch.quad(a,b,c,d,fill,uv);return;}
      const material=type==='concrete'?'stone':type==='brick'||type==='silicate'?'brick':'plaster';
      const w=Math.hypot(b[0]-a[0],b[2]-a[2])/2.08;
      // Высота ряда постоянна на соседних участках кладки даже на склоне.
      draw(material).quad(a,b,c,d,fill,[[0,a[1]/1.92],[w,b[1]/1.92],[w,c[1]/1.92],[0,d[1]/1.92]]);
    },
    panes(wall,u,y,w,h,type,seed,preschool){
      if(type && !['triple','grid','grill'].includes(type))return;
      const cols=type==='triple'?3:w<.93?1:2;
      for(let i=0;i<cols;i++){
        const l=u-w/2+w*i/cols,r=l+w/cols;
        newtownPane(draw('glass'),wall,l,r,y,y+h,.071,seed+i*97,
          preschool && h>1.24 && type!=='grid'?'room':'hall');
      }
    },
    door(wall,door,ground,base){
      if(door.solid||door.width<1.23||door.height<1.53)return;
      const u=wall.length*door.at,[x,,z]=wall.point(u,0,.35);
      const y=ground(x,z)-base+(door.steps?door.steps*.16:(door.threshold??.06));
      for(const d of [-1,1]){
        const a=u+d*.057,b=u+d*(door.width*.5-.135);
        newtownPane(draw('glass'),wall,Math.min(a,b),Math.max(a,b),y+door.height*.52,y+door.height-.17,.094,3,'entry');
      }
    },
    finish(group,site){
      for(const [type,cell] of Object.entries(cells)){
        const mesh=cell.mesh(finishes[type]);
        mesh.name=site.name+' · '+({glass:'переплёты',brick:'кладка',stone:'цоколь',plaster:'штукатурка'})[type];
        mesh.castShadow=type!=='glass';
        group.add(mesh);
      }
    }
  };
}

export function schoolDoorHardware(b,wall,spec,base,at){
  const u=wall.length*spec.at,[x,,z]=wall.point(u,0,.35);
  const rise=spec.steps?spec.steps*.16:(spec.threshold??.06);
  const h=at(x,z)-base+rise,wing=spec.width/2;
  if(!spec.solid){
    const depth=.138;
    for(const side of spec.width>=1.23?[-1,1]:[1]){
      const p=(y,d)=>wall.point(u+side*.098,h+y,d);
      beam(b,p(.888,depth),p(1.196,depth),.031,.031,metal);
      for(const y of [.888,1.196])beam(b,p(y,.079),p(y,depth),.026,.026,metal);
      if(spec.width>=1.23){
        const a=u+side*.076,c=u+side*(wing-.112);
        const [l,r]=[Math.min(a,c),Math.max(a,c)];
        plane(b,wall,l,r,h+.181,h+spec.height*.478,.076,handle);
        plane(b,wall,l+.045,r-.045,h+.223,h+spec.height*.453,.082,paper);
      }
    }
    block(b,wall,u-wing-.039,u+wing+.039,h+.004,h+.048,.048,.193,metal);
  }
  if(spec.canopy){
    const [width,d,c]=spec.canopy,top=h-rise+c;
    beam(b,wall.point(u-width/2,top+.258,d),wall.point(u+width/2,top+.258,d),.062,.105,metal);
    // Закрытый плафон на нижней стороне плиты.
    block(b,wall,u-.263,u+.263,top-.065,top,d*.41,d*.41+.181,handle);
    plane(b,wall,u-.19,u+.19,top-.061,top-.021,d*.41+.185,new Color('#f3ebd5'));
  }
}
