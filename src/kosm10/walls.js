import {T,concrete,steel} from './kit.js';

// Лицевая сетка с отверстиями и едиными координатами текстуры по всему фасаду.
export function wall(model,p,w,h,mat,tag){
  const cuts=p.holes;
  if(!cuts?.length){p.panel(0,h/2,.01,w,h,mat);return}
  const levels=[...new Set([0,h,...cuts.flatMap(o=>[o.bottom,o.top])])].sort((a,b)=>a-b);
  const pos=[],uv=[],idx=[];
  function quad(x,y,a,b){
    if(a-x<.0001||b-y<.0001)return;
    const j=pos.length/3;
    for(let [u,v]of [[x,y],[a,y],[a,b],[x,b]]){
      pos.push(...p.at(u,v,.01).toArray());uv.push(u/w+.5,v/h);
    }
    idx.push(j,j+1,j+2,j,j+2,j+3);
  }
  for(let i=1;i<levels.length;i++){
    const H=levels[i],L=levels[i-1],mid=(L+H)/2;
    const row=cuts.filter(c=>mid>c.bottom&&mid<c.top).sort((a,b)=>a.left-b.left);
    let x=-w/2;
    for(const cut of row){quad(x,L,cut.left,H);x=cut.right}
    quad(x,L,w/2,H);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(idx);geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,mat);mesh.receiveShadow=true;mesh.castShadow=true;
  mesh.name=tag;model.group.add(mesh);
}
export function windowOpening(p,x,y,w,h){
  const X=w/2+.025,Y=h/2+.029;
  p.holes.push({left:x-X,right:x+X,bottom:y-Y,top:y+Y});
  const c='#b7ad9e';
  for(const d of [-1,1]){
    p.box(x+d*(X+.034),y,-.116,.068,2*Y+.048,.249,c,concrete);
    p.box(x,y+d*(Y+.036),-.116,2*X,.072,.248,d>0?'#887e71':'#b0a69a',concrete);
    p.box(x+d*(X-.011),y,-.149,.016,h+.066,.073,'#857b6f');
  }
  p.box(x,y-Y+.006,-.041,w+.049,.026,.262,'#dfddd4',steel,0,.066);
  p.box(x,y-Y-.017,.083,w+.073,.042,.019,'#c4c0b7');
}