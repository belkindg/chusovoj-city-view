// Набережная. Привязка перехода и остановки «Поликлиника» к оси улицы.
// Площадка у дома 67А и укрытие на береговой стороне — разные объекты.
import { block, plane, wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { metal, trim, paint, tone } from './newtown_forms.js';
import { barrier, frame, ground, paving, position } from './city_culture_forms.js';

const road=wallFrame([-5430.2,242.8],[-5280.1,322],4.31);
const ink=paint('#191e21'),navy=paint('#185da3'),white=paint('#f4f2e6');
const yellow=paint('#dbda56'),red=paint('#9d4038'),post=paint('#bfbfb7');

// The access track imported with the mill crossed the existing asphalt and
// continued over the bus apron. Retain both ends and all pre-existing indices.
export function prepareEmbankment(data){
  const overlapping=data.roads.find(([k,w,,,,p,local])=>local&&k==='path'&&w===7&&p[8]===-5408.9&&p[9]===255.5);
  if(overlapping){
    const tail=overlapping[5].slice(12);
    overlapping[5]=[...overlapping[5].slice(0,6),-5347,286.7];
    const west=[...overlapping];
    west[5]=[-5465,224.46,...tail];
    data.roads.push(west);
  }
  // In the panoramas the lamp carrying the sign is on the clinic side.
  const lamp=data.streetLamps.find(([x,z])=>x===-5427.38&&z===236.86);
  if(lamp)lamp.splice(0,3,...position(road,-1.89,-4.73),1.0853);
  const shrubs=[
    [-23.41,11.35,1.97],[-21.68,11.24,1.24],[-18.93,11.22,1.88],[-16.57,10.36,2.9],[-14,9.38,1.5],
    [-26.47,-10.56,2.2],[-23.67,-10.62,2.68],[-19.71,-10.25,2.95],[-15.76,-10.32,2.27],
    [-9.82,-10.77,2.29],[-6.43,-9.97,2.55],[-4.06,-10.72,2.76],[-2.52,-10.17,1.31],
    [-4.91,9.88,1.71],[-1.55,10.06,2.15],[2.21,9.8,1.8],[5.4,9.76,2.45],
    [5.43,-10.15,2.1],[9.74,-10.29,3.2],[12.47,-9.5,2.06],[16.56,-10,3.31],[19.52,-9.9,2.78],
    [22.45,-9.86,2.29],[27.2,-9.74,2.11],[31.12,-9.68,2.25],[35.72,-10.25,3.12],[39.82,-10.64,2.64],
    [54.28,-12.12,1.16],[56.16,-12.22,2.19],[57.61,-13.11,1.32],[57.63,-18.6,2.73]
  ];
  for(const [i,[u,d,h]]of shrubs.entries())data.trees.push([...position(road,u,d),h,6,i%6]);
  for(const [u,d,h,kind]of [[-22.6,-11.94,12.82,2],[-16.66,-12.19,10.15,0],[-6.82,-12,10.69,0],
    [-2.1,-12.15,12.16,2],[11.24,-13.1,13.12,0],[31.28,-12.21,14.11,2],[54.5,-24.88,10.29,0]]){
    data.trees.push([...position(road,u,d),h,kind,3]);
  }
}

export function clinicStops(c){
  const f=road;
  // The bare concrete pad in front of 67А. The old brick shelter further west
  // seen in 2019 was gone in the August 2025 view of the same pole.
  apron(c,39.85,50.77,-7.12,-3.69);
  apron(c,-25.23,-15.09,3.69,7.694);
  shelter(c,frame(f,-18.07,7.84,-22.226,7.84));
  paving(c,f,-2.014,1.974,3.68,6.28,'#978e79',.079);
  paving(c,f,-1.614,1.744,-6.28,-3.68,'#a49b85',.082);
  for(let j=0;j<15;j++){
    const d=-3.34+j*.452;
    paving(c,f,-1.62,1.62,d,d+.376,j%2?'#e5e1d1':'#d2ac4e',.096,1.11);
  }
  for(const [l,r]of [[-32,-1.65],[1.65,25.58]])paving(c,f,l,r,-.053,.053,'#d5d0c0',.082,1.28);
  for(let u=26.8;u<79;u+=5.4)if(u<55||u>60.86)paving(c,f,u,u+2.84,-.048,.048,'#c6c4b8',.082,1.01);
  crossingSign(c,-1.89,-4.73,true);
  crossingSign(c,1.91,4.907,false);
  // The short checks on both approaches to the raised strip by the side door.
  for(const u of [57.3,60.05])for(let j=0;j<16;j++){
    const d=-3.36+j*.42,x=u+(j%2)*.264;
    paving(c,f,x,x+.257,d,d+.4,'#dcd8cb',.093);
  }
  crossingSign(c,60.14,-6.57,true,true);
}

function apron(c,l,r,a,b){
  const f=road,batch=c.b;
  paving(c,f,l,r,a,b,'#aba499',.203,1.06);
  // The lip continues down to the verge where the level changes.
  for(const [u,d,x,z]of [[l,a,r,a],[r,a,r,b],[r,b,l,b],[l,b,l,a]]){
    const n=Math.ceil(Math.hypot(u-x,d-z)/1.08);
    const p=(j,h)=>{
      const s=u+(x-u)*j/n,t=d+(z-d)*j/n;
      return f.point(s,ground(c,f,s,t)+h,t);
    };
    for(let j=0;j<n;j++){
      batch.quad(p(j,-.027),p(j+1,-.027),p(j+1,.205),p(j,.205),metal);
      beam(batch,p(j,.209),p(j+1,.209),.105,.042,post);
    }
  }
}

function shelter(c,f){
  const b=c.b,p=f.point,w=f.length,d=1.763,blue=paint('#285985'),grey=paint('#a8aca7');
  block(b,f,-.087,w+.087,-.311,0,-d-.088,.148,paint('#a3998c'));
  c.collision.flight(frame(f,0,-d,w,-d),0,w,d+.148,.24,0,0,1);
  for(const x of [0,w]){
    const side=frame(f,x,0,x,-d),out=x?1:-1;
    plane(b,side,0,d,.173,2.196,.028*out,blue);
    plane(b,side,0,d,.173,2.196,-.028*out,grey);
    for(const s of [0,-d])beam(b,p(x,0,s),p(x,2.31,s),.071,.066,post);
    barrier(c,f,x-.047,x+.047,-d,0);
    c.detail(n=>{
      for(let u=.042;u<d;u+=.118){
        plane(n,side,u,u+.028,.187,2.199,.042*out,tone(blue,.71));
        plane(n,side,u,u+.028,.187,2.199,-.042*out,tone(grey,.77));
      }
    });
  }
  block(b,f,0,w,.178,2.181,-d-.047,-d+.024,blue);
  plane(b,f,0,w,.173,2.18,-d+.046,grey);
  barrier(c,f,0,w,-d-.037,-d+.046);
  for(const q of [-d,0])beam(b,p(-.06,2.169,q),p(w+.06,2.169,q),.058,.069,post);
  const strip=j=>{
    const k=j/12;
    return [2.183+.383*4*k*(1-k),.193-(d+.386)*k];
  };
  for(let j=0;j<12;j++){
    const [h,q]=strip(j),[y,s]=strip(j+1);
    b.quad(p(-.137,h,q),p(w+.137,h,q),p(w+.137,y,s),p(-.137,y,s),j%2?tone(red,1.06):red);
    for(const x of [-.094,w+.094]){
      beam(b,p(x,h-.019,q),p(x,y-.019,s),.055,.061,tone(red,.65));
      b.face(p(x,h,q),p(x,y,s),p(x,2.184,-d/2),tone(blue,.55));
    }
  }
  // The long back bench is set inside the stop. The aisle in front is open.
  for(const x of [.233,1.442,2.744,3.867])block(b,f,x-.024,x+.024,0,.448,-1.541,-1.483,metal);
  for(let j=0;j<3;j++)block(b,f,.122,w-.12,.428,.479,-1.65+.146*j,-1.513+.146*j,paint('#615044'));
  barrier(c,f,.122,w-.12,-1.65,-1.214);
  const l=w-.422;
  block(b,f,l,l+.334,.284,.83,-.477,-.155,paint('#805440'));
  block(b,f,l+.011,l+.322,.827,.847,-.468,-.163,ink);
  for(const x of [l-.026,l+.353])beam(b,p(x,0,-.327),p(x,.814,-.327),.041,.041,metal);
  barrier(c,f,l-.035,l+.364,-.484,-.151);
  beam(b,p(0,2.174),p(0,3.476),.058,.063,post);
  busSign(c,frame(f,0,-.239,0,.761));
  c.detail(n=>{
    for(let u=.118;u<w;u+=.125)plane(n,f,u,u+.027,.179,2.171,-d+.062,tone(grey,.72));
    for(let j=0;j<12;j++){
      const [h,q]=strip(j),[y,s]=strip(j+1);
      for(let i=0;i<5;i++){
        const x=-.091+(w+.182)*i/4;
        beam(n,p(x,h-.072,q),p(x,y-.072,s),.021,.026,metal);
      }
      beam(n,p(-.144,h,q),p(w+.144,h,q),.019,.021,tone(red,.76));
    }
    for(const [u,h]of [[.672,1.69],[.863,1.724],[2.405,1.52],[2.523,1.738],[3.04,1.51]]){
      plane(n,f,u,u+.097,h,h+.148,-d+.071,trim);
    }
  });
}

function busSign(c,f){
  const b=c.b;
  block(b,f,-.267,.267,2.477,3.423,.039,.099,navy);
  plane(b,f,-.238,.238,2.758,3.3,.107,white);
  plane(b,f,-.188,.188,2.987,3.103,.115,ink);
  for(let j=0;j<6;j++)plane(b,f,-.173+j*.059,-.126+j*.059,3.044,3.088,.121,white);
  for(const x of [-.119,.121])disc(b,f,x,2.983,.035,.119,ink);
}

function disc(b,f,x,y,r,d,fill){
  const p=j=>f.point(x+r*Math.cos(j*Math.PI/5),y+r*Math.sin(j*Math.PI/5),d);
  for(let j=0;j<10;j++)b.face(p(j),p(j+1),f.point(x,y,d),fill);
}

function crossingSign(c,u,d,lamp,bump=false){
  const b=c.b,y=ground(c,road,u,d)+2.725;
  if(!lamp)beam(b,road.point(u,y-2.819,d),road.point(u,y+.147,d),.064,.064,metal);
  barrier(c,road,u-.074,u+.074,d-.075,d+.075);
  for(const sign of [1,-1]){
    const f=frame(road,u,d,u,d+sign),depth=lamp ? .151 : .067;
    const p=(x,h)=>f.point(x,y+h,depth+.019);
    if(!bump)block(b,f,-.43,.43,y-.43,y+.43,depth-.051,depth-.009,yellow);
    block(b,f,-.33,.33,y-.33,y+.33,depth-.027,depth,navy);
    b.face(p(-.289,-.24),p(.289,-.24),p(0,.275),white);
    c.detail(n=>{
      const pt=(x,h)=>f.point(x,y+h,depth+.031);
      if(bump){
        for(let j=0;j<12;j++)n.face(pt(.172*Math.cos(j*Math.PI/12),-.157+.124*Math.sin(j*Math.PI/12)),
          pt(.172*Math.cos((j+1)*Math.PI/12),-.157+.124*Math.sin((j+1)*Math.PI/12)),pt(0,-.157),ink);
        return;
      }
      disc(n,f,-.011,y+.086,.036,depth+.036,ink);
      for(const [x,h,v,s]of [[.004,.035,.026,-.068],[.017,-.067,-.078,-.171],[.024,-.055,.119,-.161],
        [.007,.021,-.061,-.036],[.013,.023,.083,-.021]])beam(n,pt(x,h),pt(v,s),.028,.029,ink);
      for(let j=-2;j<=2;j++)plane(n,f,j*.075-.029,j*.075+.027,y-.207,y-.187,depth+.034,ink);
    });
  }
}
