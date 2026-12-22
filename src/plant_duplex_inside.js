import {accessFor} from './plant_access.js';
import {duplex} from './plant_melt_plan.js';
import {tools,frame,shopMaterial,shopShadows} from './plant_metal_art.js';
import {convertShop} from './plant_converters.js';
import {hearthShop} from './plant_open_hearth.js';
import {castingShop} from './plant_steel_casting.js';
import {slideGates} from './plant_slide_gates.js';
import {yardDeck} from './plant_melt_halls.js';

export function duplexShop(T,scene,ground,plant){
  const root=frame(scene,'ЧМЗ · дуплекс-цех',duplex);
  const m=shopMaterial(root),K=tools(T,root,m),blocks=[];
  const paths=accessFor(scene);
  const xyz=([s,h,q])=>{const [x,z]=duplex.world(s,q);return [x,duplex.y+h,z]};
  const ctx={T,root,m,blocks,K,ground,plant,actors:[],solids:[],
    terrace:(a,b,q,y,w)=>paths.deck(xyz([a,y,q]),xyz([b,y,q]),w)};
  K.b.routes={flight:(a,b,w)=>paths.guide(xyz(a),xyz(b),w),guard:(a,b)=>paths.guard(xyz(a),xyz(b))};
  yardDeck(K,blocks,ctx);
  K.b.routes={flight:(a,b,w)=>paths.flight(xyz(a),xyz(b),w),guard:(a,b)=>paths.guard(xyz(a),xyz(b))};
  convertShop(ctx);
  hearthShop(ctx);
  castingShop(ctx);
  slideGates(ctx);
  shopShadows(m,blocks,[-57,-16,179,92],-.32,5.88);
  K.finish('Дуплекс · пролёты и оборудование');
  ctx.flare(.89);
  return {root,blocks,ctx,set(t){
    m.userData.clock.value=t;
    for(const update of ctx.actors)update(t);
  },moving(s,q,y){return ctx.solids.some(test=>test(s,q,y))}};
}
