// Чусовская детская школа искусств имени семьи Балабан. Ленина, 44.
// Вид от дворца и крыльцо — карточка 24058 краевой карты доступности.
// Базовые проёмы и кровля остаются в каталоге домов Старого города.
import { Color } from 'three';
import { block,plane,renderSign } from './architecture.js';
import { beam,disc,shell } from './plant.js';
import { newtownMaterial,newtownPane } from './newtown_faces.js';

const C=v=>new Color(v),iron=C('#3e3735'),rail=C('#79443a'),plinth=C('#807e77'),tread=C('#bbb7ac');
const white=C('#f8f8ef'),roof=C('#863d32'),gold=C('#edbf47'),dark=C('#3c3332');
const ledge=.918;
// The scene uses the wall's increasing u axis, which points towards the
// viewer's left. The main steps and the centre of the doorway do not coincide.
function landing({body,trim,base,paths,collision},f,u){
  const l=u-4.17,r=u+1.106,d=1.58,drop=.132,n=5;
  block(body,f,l,r,-.18,ledge,.01,d,plinth);
  for(let i=0;i<n;i++){
    const h=ledge-i*drop,q=d+i*.339;
    block(body,f,l,r,-.14,h,q,q+.339,plinth);
    block(trim,f,l-.012,r+.012,h-.051,h+.007,q-.006,q+.356,tread);
    block(trim,f,l,r,h+.004,h+.012,q+.23,q+.266,iron);
  }
  collision.flight?.(f,l,r,d+.339,.339,ledge,drop,n);
  const start=r+1.267,end=u+10.94;
  const [x,,z]=f.point(end,0,1.24),[x0,y0,z0]=f.point(0,0);
  const finish=base(x,z)-y0+.203;
  const height=a=>ledge+(finish-ledge)*Math.min(1,Math.max(0,(a-start)/(end-start)));
  const p=(a,v,b=0)=>f.point(a,height(a)+b,v);
  const lower=.34,upper=2.081;
  for(const [a,b] of [[r,start],[start,end]]){
    body.quad(p(a,lower),p(b,lower),p(b,upper),p(a,upper),tread);
    for(const v of [lower,upper]){
      body.quad(p(a,v),p(b,v),f.point(b,-.5,v),f.point(a,-.5,v),plinth);
      const w=v===upper?-.074:.074,begin=v===upper?r:a;
      if(a===start||begin===a){
        for(const dh of [.683,.893])beam(trim,p(a,v+w,dh),p(b,v+w,dh),.046,.05,rail);
        beam(trim,p(a,v+w,.047),p(b,v+w,.047),.09,.094,plinth);
      }
    }
  }
  for(let i=0;i<=8;i++){
    const a=i?r+1.267+(end-start)*(i-1)/7:r;
    for(const v of [lower+.074,upper-.074])beam(trim,p(a,v),p(a,v,.903),.044,.045,rail);
  }
  for(const v of [lower+.074,upper-.074]){
    for(const a of [r,end]){
      let prev=p(a,v,.683);
      for(let i=1;i<=6;i++){
        const next=p(a+.105*(a===r?-1:1)*Math.sin(i*Math.PI/6),v,.788-.105*Math.cos(i*Math.PI/6));
        beam(trim,prev,next,.042,.042,rail);prev=next;
      }
    }
  }
  const along=(x,z)=>(z-z0)*f.nx-(x-x0)*f.nz;
  paths.push({lift:0,contains(x,z){
    if(x<23||x>49||z< -1462||z> -1436)return false;
    const dist=(x-x0)*f.nx+(z-z0)*f.nz;
    return dist>=lower&&dist<=upper&&along(x,z)>r&&along(x,z)<=end;
  },heightAt:(x,z)=>y0+height(along(x,z))});
  // Бетонная тумба у схода с пандуса.
  block(trim,f,r-.27,r+.03,.11,.734,2.08,2.942,plinth);
  block(trim,f,r-.197,r-.064,.534,.657,2.94,2.957,gold);
}

function canopy({body,trim,base},f,u){
  const a=5.014,D=3.045;
  const p=(x,y,d)=>f.point(u+x,y,d);
  const roofHeight=x=>4.66-1.026*(x/a)**2;
  const post=(x,v,h)=>{
    const end=p(x,h,v);
    beam(body,[end[0],base(end[0],end[2])-.082,end[2]],end,.083,.081,iron);
    beam(trim,p(x,h-.75,v),p(x-.71*Math.sign(x),h-.071,v),.045,.04,iron);
  };
  for(const sign of [-1,1]){
    const stop=sign<0?-7.76:10.95;
    for(const d of [.376,2.767])post(sign*4.396,d,3.48);
    post(stop*.964,2.018,3.097);
    for(const z of [.027,2.12])beam(body,p(4.23*sign,3.143,z),p(stop,3.143,z),.067,.097,iron);
    body.quad(p(sign*4.2,3.319,.02),p(stop,3.319,.02),p(stop,3.171,2.23),p(sign*4.2,3.171,2.23),roof);
    for(let v=4.38;v<Math.abs(stop);v+=1.54){
      beam(trim,p(sign*v,3.27,0),p(sign*v,3.108,2.16),.044,.063,iron);
      beam(trim,p(sign*v,2.672,.065),p(sign*v,3.171,1.17),.032,.032,iron);
    }
  }
  for(let i=0;i<24;i++){
    const l=-a+2*a*i/24,r=l+a/12;
    const q=(s,d,y=0)=>p(s,roofHeight(s)+y,d);
    body.quad(q(l,.025),q(r,.025),q(r,D),q(l,D),roof);
    for(const d of [.072,1.478,D-.098,D])beam(trim,q(l,d,-.047),q(r,d,-.047),.055,.074,iron);
    if(i%3===0)beam(trim,q(l,0,-.091),q(l,D,-.091),.041,.048,iron);
  }
  for(const d of [.379,2.767]){
    beam(body,p(-4.446,3.444,d),p(4.45,3.444,d),.079,.089,iron);
    for(const s of [-1,1]){
      for(const x of [.14,.44,.76])beam(trim,p(s*x,roofHeight(s*x)-.077,d),p(s*(x+.991),3.444,d),.038,.034,iron);
      beam(trim,p(s*2.79,3.441,d),p(s*3.637,roofHeight(3.637),d),.047,.053,iron);
    }
  }
}

function doorway({trim,scene},f,u){
  const p=(s,h,d=.079)=>f.point(u+s,ledge+h,d);
  const lacquer=C('#5e5350');
  block(trim,f,u-.803,u+.803,ledge,ledge+2.398,-.137,.025,iron);
  plane(trim,f,u-.712,u+.712,ledge+2.032,ledge+2.305,.041,C('#938981'));
  for(const s of [-1,1]){
    const x=u+s*.377;
    block(trim,f,x-.357,x+.357,ledge+.01,ledge+1.983,.018,.041,lacquer);
    for(const v of [-.284,.284])beam(trim,p(x-u+v,.065),p(x-u+v,1.882),.022,.016,iron);
    for(const h of [.07,1.867])beam(trim,p(x-u-.285,h),p(x-u+.285,h),.023,.021,iron);
    // Завитки в двух противоположных углах железных створок.
    for(const [a,b,r] of [[.215,.199,.111],[.122,.39,.079],[.441,.12,.069]]){
      const pt=k=>{
        const q=k/16,t=q*Math.PI*2.271,R=(.22+.78*q)*r;
        return p(s*(.692-a+Math.sin(t)*R),s>0?.061+b+Math.cos(t)*R:1.889-b-Math.cos(t)*R);
      };
      for(let i=0;i<16;i++)beam(trim,pt(i),pt(i+1),.022,.023,iron);
    }
  }
  for(const h of [.889,1.061])beam(trim,p(-.1,h),p(-.31,h,.164),.044,.04,dark);
  beam(trim,p(-.305,.889,.164),p(-.305,1.061,.164),.052,.048,dark);
  block(trim,f,u+1.001,u+1.655,ledge+1.62,ledge+2.251,.042,.094,rail);
  for(const [i,text] of ['ДЕТСКАЯ ШКОЛА','ИСКУССТВ','им. семьи Балабан'].entries())
    renderSign(scene,f,u+1.33,ledge+2.083-i*.126,.105,text,.572,.121,'#784440','#efd6ac','street');
  for(const x of [1.121,1.493]){
    block(trim,f,u+x-.091,u+x+.091,ledge+.711,ledge+.883,.047,.109,gold);
    block(trim,f,u+x-.031,u+x+.031,ledge+.755,ledge+.818,.105,.123,iron);
  }
  renderSign(scene,f,u-1.255,ledge+1.626,.091,'ВХОД',.422,.169,'#f4efe3','#923831','street');
}

// Рельефная эмблема на глухом правом простенке. Гитара, театральная
// маска, силуэт танцовщицы и палитра нанесены на один прозрачный щит.
function emblem(scene,f,u){
  if(typeof document==='undefined')return;
  const sign=renderSign(scene,f,u,8.07,.184,' ',4.403,3.04,'transparent','#201d4b');
  const map=sign.material.map,canvas=map.image;canvas.width=924;canvas.height=638;
  const ctx=canvas.getContext('2d'),blue='#1b2753',ivory='#fbf3de';
  const shape=(path,paint=blue,line=ivory)=>{
    const g=new Path2D(path);ctx.fillStyle=paint;ctx.strokeStyle=line;ctx.lineWidth=5;
    ctx.lineJoin='round';ctx.stroke(g);ctx.fill(g);
  };
  ctx.shadowColor='#763b3d';ctx.shadowBlur=6;ctx.shadowOffsetY=9;ctx.shadowOffsetX=7;
  shape('M147 219 L150 44 L140 34 L159 13 L176 34 L169 44 L173 218 C247 244 233 302 214 345 C182 405 296 464 214 566 C94 668 -52 528 39 407 Q83 351 61 303 Q47 246 147 219Z');
  shape('M76 294 Q127 320 194 278 L191 402 Q145 487 86 415Z',ivory,blue);
  shape('M83 343 Q109 336 126 363 Q100 360 83 343 M180 333 Q152 328 140 357 Q155 355 180 333 M111 392 Q146 378 165 397 Q141 388 111 392Z',blue,blue);
  shape('M287 596 L304 375 L254 319 L272 214 Q249 178 239 134 L155 34 L164 18 L281 112 L326 136 Q347 109 333 87 Q322 50 348 38 Q407 29 401 80 L426 91 L393 103 L379 141 L426 158 L494 192 L591 185 L599 202 L482 225 L401 211 L378 258 L355 334 L341 396 L322 504 L323 590Z');
  shape('M210 302 Q243 239 339 220 Q437 195 470 237 Q504 275 425 281 Q402 286 395 317 Q347 362 218 353 Q151 347 210 302Z',ivory,blue);
  for(const [x,y,col] of [[231,311,'#388898'],[287,282,'#f3bd3c'],[343,296,'#bc4049'],[404,253,'#d18e35']]){
    ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(x,y,22,18,-.34,0,Math.PI*2);ctx.fill();
  }
  ctx.font='900 92px Arial';ctx.fillStyle=blue;ctx.lineWidth=5;ctx.strokeStyle='#f4c9b0';ctx.textAlign='left';
  for(const [j,t]of ['ДЕТСКАЯ','ШКОЛА','ИСКУССТВ'].entries()){
    ctx.strokeText(t,394,390+j*89,506);ctx.fillText(t,394,390+j*89,506);
  }
  map.needsUpdate=true;
}

export function artSchool(env,f){
  const {trim,scene,Triangles,base}=env,u=f.length*.514;
  const glass=new Triangles();
  for(let i=-3;i<=3;i++){
    const a=u+i*.0807*f.length;
    for(const [j,[h,H]]of [[1.555,1.484],[4.37,1.527],[7.25,2.752]].entries()){
      if(!i&&!j)continue;
      const top=h+H,x=a-.749,r=a+.749;
      newtownPane(glass,f,x,r,h+.043,top-.047,-.073,(i+7)*57+j*110,'hall');
      for(const s of [-1,1]){
        const c=a+s*.251;
        block(trim,f,c-.021,c+.021,h+.014,j===2?h+1.201:top-.31,-.145,-.041,white);
      }
      for(const v of j===2?[h+1.204,top-.71]:[top-.32])
        block(trim,f,x,r,v-.027,v+.027,-.123,-.041,white);
      if(j===2)block(trim,f,a-.02,a+.02,h+1.18,top-.03,-.124,-.041,white);
      block(trim,f,x-.098,r+.098,h-.039,h+.015,-.117,.11,white);
    }
  }
  scene.add(glass.mesh(newtownMaterial()));
  for(let i=-3;i<3;i++){
    const a=u+(i+.5)*.0807*f.length;
    block(trim,f,a-.046,a+.046,6.639,6.893,.05,.193,plinth);
  }
  beam(trim,f.point(.2,6.913,.12),f.point(f.length-.2,6.913,.12),.019,.016,iron);
  landing(env,f,u);
  canopy(env,f,u);
  doorway(env,f,u);
  emblem(scene,f,u-12.182);
  for(const [a,d] of [[u+1.78,2.57],[u-8.42,1.022]]){
    const [x,,z]=f.point(a,0,d),y=base(x,z)+.24;
    shell(trim,x,z,y,y+.393,.186,.368,tread,12);disc(trim,x,z,y+.398,.353,C('#664131'),12);
    for(let i=0;i<9;i++){
      const s=x+.204*Math.cos(i*2.4),t=z+.213*Math.sin(i*2.4);
      shell(trim,s,t,y+.371,y+.566,.128,.083,C('#547542'),6);
      shell(trim,s,t,y+.543,y+.627+(i%3)*.054,.074,.048,i%2?gold:C('#c55d3b'),7);
    }
  }
}
