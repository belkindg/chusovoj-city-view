import { paint } from './newtown_forms.js';
import { colours } from './old_materials.js';

// The cadastral outline can include an earlier house and a garage.
// Each wing keeps its actual street front and shares the surveyed site.
export function shibanPart(site,part,variant) {
  const {code=site.code,floors=site.floors,top=site.top,cap=site.cap,
    pitch=site.pitch,flags=site.features,wall,roof,trim,material}=variant;
  const finish=code===site.code
    ? {house:site.house,roof:site.roof,trim:site.trim,material:site.material}
    : colours(code,site.id);
  if(wall)finish.house=paint(wall);
  if(roof)finish.roof=paint(roof);
  if(trim)finish.trim=paint(trim);
  if(material)finish.material=material;
  const join=code[2]==='s'&&part.frames.find((f,i)=>part.seams>>i&1);
  if(join)finish.lean=[-join.nx,-join.nz];
  return {...part,...finish,code,floors,top,cap,pitch,windowSill:variant.windowSill,
    features:flags,has:key=>flags.includes(key),freight:false,
    extensionPaint:null,cornerPaint:variant.corners?paint(variant.corners):null};
}
