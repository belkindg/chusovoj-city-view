// Antybary lies on the original city height grid, between a narrow gravel
// terrace in the west and a broad flood meadow at the eastern end. The two
// tracks down to the river and the roofs share this finished ground.
import plan from './west_ant_plan.json';

const clamp=x=>Math.min(1,Math.max(0,x));
const mix=(a,b,t)=>a+(b-a)*t;
const ease=u=>{const t=clamp(u);return t*t*(3-2*t);};
const c=.9,s=Math.sqrt(1-c*c);
const chain=(x,z)=>c*(x+6300)+s*(z+920);
const cross=(x,z)=>c*(z+920)-s*(x+6300);
const xyz=(u,v)=>[-6300+c*u-s*v,-920+s*u+c*v];

// Background grade across the flood meadow. The detailed waterline below
// follows the actual bank, including the small inlet at the willow grove.
const meadow=[[0,35],[155,53],[411,82],[600,124],[820,196],[1155,316],
  [1284,345],[1500,352],[1705,329],[1920,318],[2017,322],[2145,285],
  [2211,291],[2235,334],[2405,344]];
function bankAxis(u){
  let i=1;
  while(i<meadow.length-1&&u>meadow[i][0])i++;
  const [x,a]=meadow[i-1],[r,b]=meadow[i];
  return mix(a,b,clamp((u-x)/(r-x)));
}
function bed(x,z,y,level){
  const u=chain(x,z),v=cross(x,z);
  if(u<0||u>2340||v<50)return y;
  const d=bankAxis(u)-v;
  if(d<=4)return y;
  const fade=ease((d-4)/18)*ease((2340-u)/110)*ease((v-50)/37);
  return mix(y,Math.max(y,level+.37+Math.min(.61,d*.003)),fade);
}

// Retain the breaks between the meadows, the two strips of stubble and
// the tilled slope. Colour the existing ground before building local insets.
// No extra surface can jut out where a wheel track crosses the field.
const fieldColors={fallow:[148,116,84],straw:[163,148,95],hay:[117,144,71],
  tilled:[125,99,79],crop:[102,132,68]};
function fieldColorsAt(terrain,colors){
  const {min:[ox,oz],size:[w,h],step}=terrain;
  for(const [kind,ring] of plan.fields){
    const rgb=fieldColors[kind],zz=ring.map(p=>p[1]);
    const from=Math.max(0,Math.ceil((Math.min(...zz)-oz)/step));
    const to=Math.min(h-1,Math.floor((Math.max(...zz)-oz)/step));
    for(let j=from;j<=to;j++){
      const z=oz+j*step,hits=[];
      for(let k=0;k<ring.length;k++){
        const [x,a]=ring[k],[u,b]=ring[(k+1)%ring.length];
        if((a>z)!==(b>z))hits.push(x+(u-x)*(z-a)/(b-a));
      }
      hits.sort((a,b)=>a-b);
      for(let r=0;r<hits.length;r+=2){
        const low=Math.max(0,Math.ceil((hits[r]-ox)/step));
        const high=Math.min(w-1,Math.floor((hits[r+1]-ox)/step));
        for(let i=low;i<=high;i++){
          const x=ox+i*step,n=3*(i+w*j);
          const tint=3.4*Math.sin(chain(x,z)*.093)+1.7*Math.cos(cross(x,z)*.051);
          for(let c=0;c<3;c++)colors[n+c]=Math.round(mix(colors[n+c],rgb[c]+tint,.83));
        }
      }
    }
  }
}

export function grades(ground,data){
  if(ground.colors&&data.terrain)fieldColorsAt(data.terrain,ground.colors);
  const at=ground.heightAt,level=data.waterLevel;
  const bins=new Map(),size=30;
  // The same subdivision on adjoining 18 m cells keeps their shared edges
  // coincident. Do not refine the whole rectangle enclosing the river bend.
  function add(points,margin,item){
    const xx=points.map(a=>a[0]),zz=points.map(a=>a[1]);
    const left=Math.floor((Math.min(...xx)-margin)/size),right=Math.floor((Math.max(...xx)+margin)/size);
    const top=Math.floor((Math.min(...zz)-margin)/size),bottom=Math.floor((Math.max(...zz)+margin)/size);
    for(let j=top;j<=bottom;j++)for(let i=left;i<=right;i++){
      const k=i*2048+j;
      let bin=bins.get(k);
      if(!bin){
        bin={bounds:[i*size,j*size,(i+1)*size,(j+1)*size],spacing:3.6,items:[]};
        bins.set(k,bin);
      }
      if(item)bin.items.push(item);
    }
  }
  for(let u=0;u<2340;u+=30){
    for(let v=50;v<=bankAxis(u)+40;v+=30)add([xyz(u,v)],23);
  }
  function line(a,b,shore,radius){
    const dx=b[0]-a[0],dz=b[1]-a[1],d=dx*dx+dz*dz;
    if(d<.01)return;
    const edge={a,dx,dz,d,shore,radius};
    const n=Math.ceil(Math.sqrt(d)/30);
    const point=i=>[a[0]+i*dx/n,a[1]+i*dz/n];
    for(let i=0;i<n;i++)add([point(i),point(i+1)],radius,edge);
  }
  for(let i=1;i<plan.bank.length;i++)line(plan.bank[i-1],plan.bank[i],true,28);
  const avenue=plan.roads[0][3];
  for(let i=1;i<avenue.length;i++){
    const u=chain(...avenue[i]);
    if(u<690||u>2390)line(avenue[i-1],avenue[i],false,7.4);
  }
  for(const [style,p,entry] of plan.structures){
    if(style[0]==='P')continue;
    const heights=p.map(([x,z])=>at(x,z));
    if(Math.max(...heights)-Math.min(...heights)<(entry ? .23 : .43))continue;
    const [[x,z],[a,b],[q,r]]=p,cx=(x+q)*.5,cz=(z+r)*.5;
    const w=Math.hypot(a-x,b-z),h=Math.hypot(q-a,r-b);
    const y=at(cx,cz);
    add(p,8,{pad:true,cx,cz,ux:(a-x)/w,uz:(b-z)/w,half:w*.5,back:h*.5,y});
  }
  const sites=[];
  for(const {bounds,items} of bins.values()){
    const [x0,z0,x1,z1]=bounds;
    const local=[...new Set(items)];
    sites.push({bounds,spacing:3.6,gradeGround(x,z,y){
      if(x<x0||z<z0||x>=x1||z>=z1)return;
      let h=bed(x,z,y,level),coast=Infinity,road=Infinity,run,pad=0,total=0,strength=0;
      for(const p of local){
        if(p.pad){
          const dx=x-p.cx,dz=z-p.cz;
          const du=Math.max(0,Math.abs(dx*p.ux+dz*p.uz)-p.half);
          const dv=Math.max(0,Math.abs(dx*p.uz-dz*p.ux)-p.back);
          const d=Math.sqrt(du*du+dv*dv);
          if(d>=8)continue;
          const w=ease((8-d)/6.45),f=w/(1+d*d);
          pad+=p.y*f;total+=f;strength=Math.max(strength,w);
        }else{
          const dx=x-p.a[0],dz=z-p.a[1],t=clamp((dx*p.dx+dz*p.dz)/p.d);
          const ax=dx-p.dx*t,az=dz-p.dz*t;
          const r=Math.sqrt(ax*ax+az*az);
          if(r>p.radius)continue;
          if(p.shore){
            if(r<Math.abs(coast))coast=dx*p.dz>=dz*p.dx?r:-r;
          }else if(r<road){
            road=r;
            run=Math.max(level+.94,at(x-ax,z-az));
          }
        }
      }
      if(Number.isFinite(coast)){
        const d=coast,u=chain(x,z);
        const edge=ease((u+46)/50)*ease((2420-u)/65);
        // At the water line the bank rises slightly through the water plane.
        // Slope it gently into the channel to avoid an exposed vertical wall.
        const edgeY=level+.074+(d<0?.101*d:.028*d+.219*(1-Math.exp(-.258*d)));
        const aim=d>0?mix(edgeY,Math.max(h,edgeY),ease((d-.75)/7)):edgeY;
        h=mix(h,aim,edge*ease((28-Math.abs(d))/13));
      }
      if(run!==undefined)h=mix(h,run,ease((7.4-road)/4.9));
      if(total)h=mix(h,pad/total,strength);
      if(Math.abs(h-y)>.00001)return {distance:0,weight:1,y:h};
    }});
  }
  return sites;
}
