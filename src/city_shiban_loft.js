import { block, plane } from './architecture.js';
import { paint, surface } from './newtown_forms.js';
import { beam } from './plant.js';

const pane=paint('#455965'),shade=paint('#353c40'),frame=paint('#eeeadd');

// The brick front of the dormer at Rozy Lyuksemburg 19 continues
// the street wall through the low eaves of the adjoining porch.
export function shibanDormer(c,s,f){
  const u=.495*f.length,l=u-1.416,r=u+1.416,p=f.point;
  const eave=s.top+1.811,crest=eave+1.194,depth=-4.783,front=.364;
  surface(c.brick,f,l,r,s.top-.013,eave,front,s.house,2.18,2.11);
  c.b.quad(p(l,s.top-.013,0),p(r,s.top-.013,0),p(r,s.top-.013,front),p(l,s.top-.013,front),shade);
  c.b.face(p(l,eave,front),p(u,crest,front),p(r,eave,front),s.house);
  for(const [a,d] of [[l,-1],[r,1]]){
    c.b.quad(p(a,s.top-.013,front),p(a,eave,front),p(a,eave,depth),p(a,s.top-.013,depth),s.house);
    const x=a+.208*d;
    c.b.quad(p(u,crest+.093,.581),p(x,eave-.086,.581),p(x,eave-.086,depth),p(u,crest+.093,depth),s.roof);
    beam(c.b,p(u,crest+.063,.58),p(x,eave-.114,.58),.076,.124,shade);
  }
  plane(c.b,f,u-.469,u+.469,s.top+.467,eave+.304,front+.021,frame);
  plane(c.b,f,u-.39,u+.39,s.top+.545,eave+.226,front+.036,pane);
  plane(c.b,f,u-.414,u+.414,eave-.292,eave-.239,front+.046,frame);
}

// The paired windows under the eaves at Shibanovskaya 10 follow the rake.
// Keep the narrow lights of the rear wall on the common house model.
export function shibanLoft(c,s,f,u,peak){
  if(f!==s.frames[s.front])return false;
  const span=2*Math.min(u,f.length-u),bottom=s.top+peak*.128;
  if(s.has('closedHatch')){
    plane(c.b,f,u-.873,u+.873,bottom,bottom+.91,.052,shade);
    for(let j=0;j<6;j++){
      const y=bottom+.025+.144*j;
      plane(c.b,f,u-.829,u+.829,y,y+.139,.076,paint('#a48a6e'));
    }
    return true;
  }
  if(s.has('rakingLights')){
    const p=f.point;
    for(const dir of [-1,1]){
      const x=u+dir*.132,high=bottom+peak*.478;
      const a=x+dir*span*.073,b=x+dir*span*.193;
      const shape=(d,l,t,r,y,col)=>c.b.quad(p(l,y,d),p(r,y,d),p(a,t,d),p(l,t,d),col);
      shape(.052,x,high,b,bottom,s.trim);
      shape(.072,x+dir*.077,high-.083,b-dir*.152,bottom+.081,pane);
      c.detail(batch=>{
        const mid=high-.37;
        beam(batch,p(x,mid,.09),p(a+.04*dir,mid,.09),.059,.04,s.trim);
        for(const v of [a,(a+x)/2])beam(batch,p(v,bottom,.09),p(v,high,.09),.053,.044,s.trim);
        beam(batch,p(a,high,.09),p(b,bottom,.09),.074,.05,s.trim);
        beam(batch,p(x,bottom,.105),p(b,bottom,.105),.086,.105,s.trim);
      });
    }
    return true;
  }
  const width=Math.min(span*.397,s.has('longLight')?3.87:2.08);
  const h=Math.min(1.26,peak*.327),l=u-width*.5,r=u+width*.5,top=bottom+h;
  if(width<1.19||h<.59)return false;
  const bars=s.has('longLight')?5:3;
  plane(c.b,f,l-.033,r+.033,bottom-.042,top+.036,.039,shade);
  plane(c.b,f,l,r,bottom,top,.052,s.trim);
  plane(c.b,f,l+.071,r-.071,bottom+.075,top-.07,.068,pane);
  c.detail(b=>{
    for(let j=1;j<bars;j++){
      const x=l+j*width/bars;
      plane(b,f,x-.029,x+.029,bottom,top,.085,s.trim);
    }
    if(bars===5)plane(b,f,l,r,top-.397,top-.344,.092,s.trim);
    block(b,f,l-.074,r+.074,bottom-.065,bottom+.018,.02,.167,s.trim);
  });
  return true;
}

// Western facade of the two-storey building by Putevaya.
// The upper door is reached from the south, along the wall.
export function putevayaWall(c,s,f,i){
  if(i!==s.front)return false;
  const b=c.b,p=f.point,steel=paint('#745141'),blue=paint('#277493');
  const u=2.0,tread=.272,landing=1.64,n=18,depth=1.38;
  const end=u+tread*(n-1),start=end+landing,top=3.233;
  const [x,y,z]=p(u,0,.73);
  const drop=(top+y-c.at(x,z))/n;
  const side={point:(v,h,d)=>p(start-d,h,v)};
  c.collision.flight(side,.08,depth,landing,tread,top,drop,n);
  block(b,f,0,f.length,2.996,3.126,.007,.143,shade);
  block(b,f,end,start,top-.113,top,.051,depth,steel);
  for(let j=1;j<n;j++){
    const a=end-j*tread,h=top-drop*j;
    block(b,f,a,a+tread+.006,h-.048,h,.08,depth,steel);
  }
  const door=end+.84;
  plane(b,f,door-.608,door+.608,top,top+2.139,.044,shade);
  plane(b,f,door-.553,door+.553,top,top+2.077,.059,paint('#a6a6a3'));
  plane(b,f,4.347,5.573,top+.71,top+1.995,.042,frame);
  plane(b,f,4.41,5.51,top+.789,top+1.922,.054,pane);
  plane(b,f,4.971,5.03,top+.754,top+1.939,.066,frame);
  for(const v of [.089,depth-.012]){
    const a=p(u,drop-.045,v),r=p(end,top-.051,v);
    beam(b,a,r,.096,.143,steel);
    beam(b,p(end,top-.053,v),p(end,0,v),.061,.071,steel);
    beam(b,p(start-.046,top-.053,v),p(start-.046,0,v),.061,.071,steel);
    const rail=(w,h)=>p(w,top+Math.min(0,(w-end)*drop/tread)+h,v);
    beam(b,rail(u,.886),rail(end,.886),.052,.053,steel);
    if(v>1)beam(b,rail(end,.886),rail(start,.886),.05,.053,steel);
    c.detail(t=>{
      for(let j=0;j<n;j++){
        const w=end-j*tread;
        beam(t,rail(w,-.034),rail(w,.895),.034,.035,steel);
      }
      if(v>1)for(let j=1;j<=6;j++){
        const w=end+landing*j/6;
        beam(t,rail(w,-.026),rail(w,.895),.036,.033,steel);
      }
    });
  }
  beam(b,p(start,top+.886,.08),p(start,top+.886,depth),.046,.05,steel);
  const hood=(j,d)=>p(door+.843*Math.cos(j*Math.PI/8),top+2.236+.378*Math.sin(j*Math.PI/8)-.087*d,d);
  for(let j=0;j<8;j++){
    b.quad(hood(j,0),hood(j+1,0),hood(j+1,1.383),hood(j,1.383),blue);
    beam(b,hood(j,1.39),hood(j+1,1.39),.035,.038,shade);
  }
  c.detail(batch=>{
    const mortar=paint('#928779');
    for(let row=0;row<8;row++){
      const y=3.126+row*.39;
      plane(batch,f,0,f.length,y,y+.024,.013,mortar);
      for(let x=row%2?.346:.692;x<f.length-.035;x+=.692)
        plane(batch,f,x,x+.021,y,y+.39,.013,mortar);
    }
    for(const j of [0,8]){
      beam(batch,hood(j,0),hood(j,1.39),.041,.043,shade);
      beam(batch,p(door+(j?-.843:.843),top+1.838,0),hood(j,.847),.043,.039,shade);
    }
    for(let j=1;j<6;j++){
      const d=.08+j*(depth-.08)/6;
      beam(batch,p(start,top,d),p(start,top+.89,d),.033,.033,steel);
    }
  });
  return true;
}
