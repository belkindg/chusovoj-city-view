import {cleaner,twins,red,wash} from './plant_bay_plan.js';
import {makeBay} from './plant_bay_room.js';
import {dryHouse} from './plant_dry_house.js';
import {preparation} from './plant_preparation.js';
import {westTower} from './plant_west_tower.js';
import {wetHouse} from './plant_wet_house.js';

export function sideShops(T,scene,ground,plant){
  const rooms=new Map();
  const sites=[[cleaner,dryHouse,87],[twins,preparation,147],[red,westTower,71],[wash,wetHouse,92]];
  const need=(f,fill)=>{
    if(!rooms.has(f))rooms.set(f,makeBay(T,scene,ground,f,ctx=>fill(ctx,plant)));
    return rooms.get(f);
  };
  function walk(x,z,feet,test){
    for(const [f,fill]of sites){
      if(Math.abs(x-f.x)>64||Math.abs(z-f.z)>64)continue;
      const [a,q]=f.local(x,z);
      if(a< -f.l-2.5||a>(f===wash?41.4:f.l+2.5)||q< -(f===wash?21.6:f.w+2.5)||q>f.w+2.5)continue;
      const value=need(f,fill).contact(a,q,feet==null?undefined:feet-f.y,test);
      if(value!==undefined)return test?value:value+f.y;
    }
  }
  function prepare(x,z){
    let near=false;
    for(const [f,fill,d]of sites){
      const dist=(f.x-x)**2+(f.z-z)**2;
      if(dist<d*d){
        need(f,fill).root.visible=true;
        if(dist<(f===twins?91:f===wash?68:56)**2)near=true;
      }else if(rooms.has(f))rooms.get(f).root.visible=false;
    }
    return near;
  }
  function draw(t){
    for(const room of rooms.values())if(room.root.visible&&room.at!==t){
      room.set(t);room.at=t;
    }
  }
  function moving(x,z,y){
    for(const [f,room]of rooms)if(room.root.visible&&room.ctx.moving.length){
      const [a,q]=f.local(x,z);
      if(room.ctx.moving.some(fn=>fn(a,q,y-f.y)))return true;
    }
    return false;
  }
  return {rooms,walk,prepare,draw,moving};
}