import sites from './newtown_lowrise.json';
import { block, plane, wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { paint, tone, mix, metal, zinc, shadow } from './newtown_forms.js';
import { garden } from './newtown_lowrise_garden.js';

// Spans are keyed by the full original polyline.
// Keep the remaining sections of long fences belonging to other lots.
export function prepareLowrise(data){
  const edit=new Map(sites.edit.map(([old,parts])=>[old.join(','),parts]));
  data.fences=data.fences.flatMap(item=>{
    const [type,h,k,p]=item,replacement=edit.get(p.join(','));
    return replacement?replacement.map(points=>[type,h,k,points]):[item];
  });
  data.trees.push(...sites.plant);
}

// Called after eastPlantings adds its shrubs along the street frontages.
const cut=new Map();
for(const [x,z] of sites.cut){
  if(!cut.has(x))cut.set(x,new Set());
  cut.get(x).add(z);
}
export function keepLowriseTree(x,z){
  return x< -1460||x>1830||z<1210||z>3480||!cut.get(x)?.has(z);
}

// Frontage surveys on Shlyapina and Parkovaya (dec18-newtown/frames.json)
// distinguish pickets, iron railings, wire mesh and solid metal sheets.
// Other short runs use the same local types. Each span ends at a driveway,
// pedestrian cut, tree or corner. Side returns run back into the garden.
const finishes=['#cf9045','#639cb9','#778655','#40474b','#997454','#486354',
                '#ac8e6c','#8e5142','#8caa99','#803d35',
                '#8e8579','#a7b2b5','#328c84','#287548','#305398','#812d34'].map(paint);

function fencing(c,[type,h,...runs],wicket,seed){
  const style=type[0],sheet=style==='s',wire=style==='m',iron=style==='i';
  const col=finishes[parseInt(type[1],16)],dark=tone(col,.67),shine=tone(col,1.21);
  // Brick piers on Vysotnaya and in the lanes. The third letter selects
  // red clay or pale sand-lime brick independently of the infill colour.
  const brick=type[2]==='r'?paint('#ad583c'):type[2]==='w'?paint('#d7be97'):null;
  const post=wire||iron||sheet?metal:tone(col,.78);
  const posts=new Set();
  function span([x,z,a,b],gate=false){
    const length=Math.hypot(a-x,b-z),dx=(a-x)/length,dz=(b-z)/length;
    const count=gate?1:Math.ceil(length/(brick?3.36:2.63)),step=length/count;
    c.collision?.insert?.([[[x,z,.056],[a,b,.056],[a,b,-.056],[x,z,-.056]].map(([u,v,d])=>[u+dz*d,v-dx*d])]);
    const g=Array.from({length:count+1},(_,i)=>c.at(x+dx*step*i,z+dz*step*i));
    for(let i=0;i<count;i++){
      const l=i*step;
      // Keep each post upright. Lower rails follow the foot of each bay
      // independently of the roof height or floor level of the house.
      const p=(u,y,d=0)=>[x+dx*(l+u)+dz*d,g[i]+(g[i+1]-g[i])*u/step+y,z+dz*(l+u)-dx*d];
      const strip=(batch,u,v,y,t,d,color)=>batch.quad(p(u,y,d),p(v,y,d),p(v,t,d),p(u,t,d),color);
      const diag=(batch,u,y,v,t,w,d,color)=>batch.quad(p(u-w,y,d),p(u+w,y,d),p(v+w,t,d),p(v-w,t,d),color);
      if(!gate)for(const s of i?[step]:[0,step]){
        const top=p(s,h+.063),id=top[0].toFixed(2)+','+top[2].toFixed(2);
        if(posts.has(id))continue;
        posts.add(id);
        if(brick){
          const [u,y,v]=p(s,0),f=wallFrame([u,v],[u+dx,v+dz],y);
          block(c.b,f,-.19,.19,-.16,h+.028,-.19,.19,brick);
          for(const [r,dy]of [[.251,.028],[.192,.111],[.129,.194]])
            block(c.b,f,-r,r,h+dy,h+dy+.083,-r,r,brick);
          c.detail(b=>{
            const mortar=tone(brick,1.38);
            for(let t=.082;t<h;t+=.083)for(const d of [-.193,.193])
              plane(b,f,-.19,.19,t,t+.008,d,mortar);
          });
          continue;
        }
        const w=wire||iron?.065:sheet?.084:.112;
        beam(c.b,p(s,-.152),top,w,w,post);
      }
      if(brick&&!gate){
        beam(c.b,p(0,.074),p(step,.074),.25,.37,brick);
        beam(c.b,p(0,.278),p(step,.278),.289,.055,tone(brick,.78));
      }
      const w=iron||wire?.043:.071;
      const wall=brick&&style==='b'&&!gate;
      if(!sheet&&!wall)for(const y of [gate?.14:.21,h-(wire?.067:.173)])strip(c.b,0,step,y,y+w,-.024,post);
      if(wall){
        // The brick wall along Kamsky Lane has two pale courses near its top.
        beam(c.b,p(0,h*.5),p(step,h*.5),.23,h,brick);
        for(const d of [-.119,.119]){
          strip(c.b,0,step,h-.41,h-.239,d,paint('#cbb49b'));
          c.detail(b=>{
            for(let y=.336;y<h;y+=.083)strip(b,0,step,y,y+.008,d*1.02,tone(brick,1.34));
          });
        }
      }else if(sheet){
        strip(c.b,0,step,.046,h,0,col);
        strip(c.b,0,step,h-.03,h+.01,.017,shine);
        c.detail(n=>{
          const folds=Math.round(step/.211);
          for(let k=0;k<folds;k++){
            const x=(k+.5)*step/folds;
            strip(n,x-.033,x+.033,.053,h-.036,.018,dark);
          }
        });
      }else if(style==='h'){
        const rows=Math.round(h/.181);
        for(let k=0;k<rows;k++){
          const y=.078+k*(h-.075)/rows;
          strip(c.b,0,step,y,y+(h-.075)/rows-.017,.012,(k+i)%3?col:dark);
        }
      }else if(wire){
        // Clip the diagonal mesh to each pair of uprights.
        const y=.215,t=h-.041;
        c.detail(n=>{
          for(let k=-3;k*.297<step;k++){
            const u=k*.297,v=u+.73,l=Math.max(u,.014),r=Math.min(v,step-.014);
            if(l+.017>=r)continue;
            const A=(l-u)*(t-y)/.73,B=(r-u)*(t-y)/.73;
            diag(n,l,y+A,r,y+B,.011,0,col);
            diag(n,l,t-A,r,t-B,.011,.012,col);
          }
        });
      }else{
        const pitch=iron?.159:.146+(seed%4)*.009,slats=Math.round(step/pitch);
        const s=step/slats,r=iron?.014:Math.min(.061,s*.344);
        const peak=!iron&&(type==='p0'||seed%3===0);
        for(let k=0;k<slats;k++){
          const u=(k+.5)*s;
          const fall=type==='p1'?.11*Math.sin(Math.PI*u/step):0;
          const y=h-fall-(peak?.061:0);
          const tint=iron?col:[dark,col,col,shine,col][(seed+3*k+i)%5];
          strip(c.b,u-r,u+r,.097,y,.009,tint);
          if(peak)c.b.face(p(u-r,y,.009),p(u+r,y,.009),p(u,y+.061,.009),tint);
        }
        if(iron)c.detail(n=>{
          // Alternating welded diamonds between the plain vertical rods.
          for(let k=1;k<slats-1;k+=3)for(const side of [-1,1]){
            const u=(k+.5)*s;
            diag(n,u,h*.34,u+s*side,h*.55,.019,.024,shine);
            diag(n,u+s*side,h*.55,u,h*.76,.019,.024,shine);
          }
        });
      }
      if(gate){
        c.detail(n=>{
          for(const u of [.052,step-.04])strip(n,u-.034,u+.034,.11,h-.029,-.039,post);
          diag(n,.068,.146,step-.052,h-.12,.044,-.055,post);
          beam(n,p(step-.174,.753,.094),p(step-.051,.753,.094),.026,.036,zinc);
          strip(n,step-.119,step-.042,.661,.829,.061,metal);
          if(seed%3!==1&&h>1.031){
            const enamel=seed%2?paint('#485f74'):paint('#697470');
            beam(n,p(.209,.761,.077),p(.556,.761,.077),.108,.304,enamel);
            strip(n,.246,.52,.852,.877,.139,shadow);
            strip(n,.21,.553,.899,.933,.146,zinc);
          }
        });
      }
    }
  }
  for(const line of runs)span(line);
  if(wicket)span(wicket,true);
}

function apron(c,[drive,ax,az,bx,bz,cx,cz,dx,dz],seed){
  const n=Math.ceil(Math.max(Math.hypot(dx-ax,dz-az),Math.hypot(cx-bx,cz-bz))/1.48);
  const slab=paint(seed%3?'#b4a998':'#a7a198'),shade=tone(slab,.825);
  const p=(along,across)=>{
    const [x,z]=mix(mix([ax,az],[dx,dz],along),mix([bx,bz],[cx,cz],along),across);
    return [x,c.at(x,z)+(drive?.046:.061),z];
  };
  for(let k=0;k<n;k++){
    const band=(u,v,col)=>c.paving.quad(p(k/n,u),p(k/n,v),p((k+1)/n,v),p((k+1)/n,u),col);
    if(drive){
      // Two concrete wheel tracks and a gravel strip down the middle.
      for(const [u,v] of [[0,.105],[.315,.685],[.895,1]])band(u,v,shade);
      for(const [u,v] of [[.105,.315],[.685,.895]])band(u,v,slab);
    }else band(0,1,k%2?slab:tone(slab,.942));
  }
}

export function lowriseYard(c,key){
  const site=sites.sites[key];
  if(!site)return false;
  const seed=Number(key);
  if(site.rail)fencing(c,site.rail,site.wicket,seed);
  for(const surface of site.apron||[])apron(c,surface,seed);
  for(const plot of site.garden||[])garden(c,plot,seed);
  return !!site.linked;
}
