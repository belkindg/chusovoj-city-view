// Наружная столярка жилых домов. Все размеры в метрах по реальной стене.
import {plane,block} from './architecture.js';
import {col,skin,steps,window as sash,label} from './ne_pol_houses.js';
import {beam} from './plant.js';
import {newtownPane} from './newtown_faces.js';
import {veranda} from './west_joinery.js';
import {doorClearance} from './west_houses.js';

const stain=col('#594b39'),snow=col('#e2e6da'),steel=col('#505656'),
  mortar=col('#a4a49c'),glass=col('#76898b'),lead=col('#909393'),
  dark=col('#443b31'),rubber=col('#343533');
const shade=(p,m)=>p.clone().multiplyScalar(m);
function upright(c,f,x,a,b,d,paint,w=.072){
  plane(c,f,x-w*.5,x+w*.5,a,b,d,paint);
}
function sill(c,f,a,b,y,d,paint,h=.058){
  plane(c,f,a,b,y,y+h,d,paint);
}
function cover(c,f,a,b,h,d,r,paint,edging){
  const p=f.point;
  c.slate.quad(p(a,h),p(b,h),p(b,h-r,d),p(a,h-r,d),paint,
    [[0,.5],[(b-a)/2,.5],[(b-a)/2,0],[0,0]]);
  plane(c.detail,f,a,b,h-r-.107,h-r,d,edging);
  for(const x of [a,b])c.detail.face(p(x,h),p(x,h-r,d),p(x,h-r),edging);
}

export function portal(c,b,f,u,y,h,opt,w,near,seed,number){
  const {trim,accent,doors,levels,stone}=opt;
  const room=doorClearance(f,u,w,near,b,Math.min(1.85,b.porch??1.72));
  const large=levels>1||b.kind==='block',paint=opt.green?col('#4b2e30'):shade(accent,.74);
  const half=Math.min(w*.34,large?.56:.465),l=u-half,r=u+half;
  const top=Math.min(h-.249,y+(large?2.1:1.987));
  if(top-y<1.56)return;
  plane(c.detail,f,l-.088,r+.088,y-.05,top+.09,.035,trim);
  plane(c.detail,f,l-.029,r+.029,y-.018,top+.026,.055,dark);
  if(opt.green){
    plane(c.metal,f,l,r,y,top,.065,paint);
    upright(c.fine,f,l+.12,y+.87,y+1.035,.1,lead,.045);
    const u0=f.length*.288,off=col('#5c5349');
    block(c.detail,f,u0-.202,u0+.202,y+1.095,y+1.509,.008,.132,snow);
    plane(c.fine,f,u0-.046,u0+.054,y+1.292,y+1.348,.143,rubber);
    upright(c.fine,f,u0-.081,y+1.51,h-.003,.047,off,.025);
    upright(c.fine,f,u0+.032,y+1.51,h-.003,.044,lead,.029);
  }else if(doors==='steel'||doors==='slab'){
    plane(c.detail,f,l,r,y,top,.069,paint);
    if(large){
      upright(c.fine,f,l+.313,y,top,.075,rubber,.026);
      newtownPane(c.glass,f,l+.101,r-.095,top-.51,top-.092,.082,seed,'hall');
      upright(c.fine,f,l+.313,top-.53,top-.081,.088,accent,.039);
    }
    upright(c.fine,f,r-.131,y+.766,y+1.164,.114,lead,.051);
    for(const v of [y+.21,y+1.453])plane(c.fine,f,l-.021,l+.038,v,v+.143,.088,steel);
  }else{
    skin(c.boards,f,l,r,y,top,.074,paint,2.2,2);
    for(const v of [y+.09,y+.98,top-.14])sill(c.fine,f,l+.018,r-.018,v,.089,accent,.074);
    if(doors==='glass'||doors==='veranda'){
      newtownPane(c.glass,f,l+.096,r-.096,y+1.115,top-.162,.093,seed+1,'hall');
      upright(c.fine,f,u,y+1.115,top-.162,.101,accent,.041);
    }
    upright(c.fine,f,l+.135,y+.859,y+1.062,.117,snow,.037);
  }
  if(number&&u+w*.5+.58<f.length)label(c,f,u+w*.5+.306,y+1.743,.121,number,.46,.269,
    stone?'#3d5973':'#2a5965');
  if(room<.24)return;
  const depth=large?1.02:doors==='plain'?.694:.951;
  const {landing}=steps(c,f,u,y,w,room,{landing:depth,tread:.297,
    deck:stone?'#97948b':'#7f6c57',edge:stone?'#c2c1b7':'#af9778',
    rails:y>.51&&room>1.34?'#575759':null});
  if(room<.43)return;
  const reach=Math.min(room,landing+.128),a=u-w/2-.076,t=u+w/2+.076;
  if(!large&&['frame','veranda','glass'].includes(doors)){
    if(veranda(c,f,u,y,landing,w,h,accent,trim,seed,doors!=='frame'))return;
  }
  const lip=Math.min(h-.077,top+.345);
  if(doors==='slab'){
    block(c.detail,f,a,t,lip-.173,lip,0,reach+.106,mortar);
    sill(c.fine,f,a,t,lip-.053,reach+.112,steel,.041);
    for(const x of [a+.082,t-.082])
      beam(c.detail,f.point(x,lip-.666),f.point(x,lip-.17,reach*.735),.073,.084,steel);
  }else if(doors==='frame'&&large&&reach>.647){
    const ridge=lip+.43;
    for(const s of [a,t]){
      c.slate.quad(f.point(s,lip),f.point(s,lip,reach+.144),f.point(u,ridge,reach+.144),
        f.point(u,ridge),accent,[[0,0],[0,.5],[.5,.5],[.5,0]]);
      const x=s===a?a+.165:t-.165;
      plane(c.detail,f,x-.061,x+.061,y,lip,reach-.132,trim);
      beam(c.fine,f.point(x,lip-.583,.18),f.point(x,lip-.042,reach-.12),.068,.082,accent);
    }
    c.detail.face(f.point(a,lip,reach+.14),f.point(t,lip,reach+.14),
      f.point(u,ridge,reach+.14),accent);
    sill(c.detail,f,a,t,lip-.073,reach+.147,trim,.117);
  }else{
    cover(c,f,a,t,lip+.102,reach+.083,.181,opt.green?col('#247664'):shade(accent,.85),
      opt.green?col('#255b54'):trim);
    for(const x of [a+.135,t-.135]){
      if(doors==='glass'&&reach>.60){
        const y0=y+.926,y1=lip-.166;
        c.boards.quad(f.point(x,y),f.point(x,y,reach-.087),f.point(x,y0,reach-.087),
          f.point(x,y0),accent,[[0,0],[.5,0],[.5,.5],[0,.5]]);
        c.detail.quad(f.point(x,y0),f.point(x,y0,reach-.087),f.point(x,y1,reach-.087),
          f.point(x,y1),glass);
        for(const q of [.05,.42,reach-.087])beam(c.detail,f.point(x,y0,q),f.point(x,y1,q),.06,.06,trim);
        for(const v of [y0,y1])beam(c.detail,f.point(x,v),f.point(x,v,reach-.084),.073,.079,trim);
      }else beam(c.detail,f.point(x,lip-.601),f.point(x,lip-.088,reach*.72),.063,.063,steel);
    }
  }
}

export function surround(c,f,u,y,w,h,opt,seed,shown,first,side=false){
  const {trim,accent,style,stone}=opt;
  const l=u-w/2,r=u+w/2,t=y+h;
  const divisions=opt.green?2:w>1.495?3:w<.77?1:2;
  if(opt.green)plane(c.detail,f,l-.147,r+.147,y-.144,t+.132,.012,dark);
  sash(c,f,u,y,w,h,seed,{trim,sashes:divisions});
  if(!shown||w<.687)return;
  const b=c.fine,p=f.point;
  if(stone){
    if(style==='soldier'){
      plane(b,f,l-.16,r+.16,t+.118,t+.235,.058,accent);
      for(const x of [l-.143,r+.106])upright(b,f,x,t+.112,t+.237,.066,shade(accent,.62),.022);
    }
    if(style!=='seams')sill(b,f,l,r,t-h*.256,.095,trim,.049);
    if(style==='bands')for(const x of [l-.12,r+.12])upright(b,f,x,y-.096,t+.103,.065,mortar,.077);
    return;
  }
  if(style==='smooth'){
    if(w>1.23&&seed%4===2)sill(b,f,l,r,t-.354,.096,trim,.042);
    return;
  }
  const band=style==='rail'?accent:trim;
  sill(b,f,l,r,t-h*(style==='hood'?.233:.278),.092,trim,.05);
  for(const x of [l-.089,r+.089]){
    upright(b,f,x,y-.156,t+.111,.099,band,.11);
    const outer=x<l?x-.057:x+.057;
    b.quad(p(outer,y-.132),p(outer,t+.106),p(outer,t+.106,.098),p(outer,y-.132,.098),
      shade(accent,.75));
    if(style==='carved'||style==='shutters'){
      b.face(p(x-.053,y-.146,.111),p(x+.053,y-.146,.111),p(x,y-.25,.111),trim);
    }
  }
  if(style==='rail'){
    plane(b,f,l-.159,r+.159,t+.059,t+.172,.104,accent);
    sill(b,f,l-.168,r+.168,t+.116,.118,trim,.03);
    return;
  }
  if(style==='shutters'&&side&&first){
    for(const [a,sign]of [[l-.154,-1],[r+.154,1]]){
      const edge=a+.333*sign;
      const left=Math.min(edge,a),right=Math.max(edge,a);
      skin(c.boards,f,left,right,y-.066,t+.079,.06,accent,.82,1.673);
      for(const v of [y+.109,t-.187])sill(b,f,left,right,v,.088,shade(accent,.715));
    }
  }
  plane(b,f,l-.154,r+.154,t+.066,t+.183,.129,accent);
  sill(b,f,l-.173,r+.173,t+.164,.149,trim,.05);
  b.quad(p(l-.175,t+.221),p(r+.175,t+.221),p(r+.175,t+.204,.153),
    p(l-.175,t+.204,.153),lead);
  if(style==='carved'){
    b.face(p(l-.133,t+.163,.137),p(r+.133,t+.163,.137),p(u,t+.299,.137),trim);
    for(const x of [l+.058,u,r-.058])b.quad(p(x-.071,t+.12,.142),p(x,t+.079,.142),
      p(x+.071,t+.12,.142),p(x,t+.161,.142),snow);
  }
}

export function cladding(c,f,opt,y,h,bottom,shown,wallIndex,side){
  const {finish,trim,wall,levels,accent,style,stone}=opt;
  const plain=c.detail,w=f.length;
  const body=({panel:c.plaster,brick:c.brick,boards:c.boards,log:c.log,plaster:c.plaster})[finish]??c.boards;
  const seam=y+(h-y)*.5;
  skin(c.plaster,f,0,w,bottom,y,0,opt.base??(stone?lead:stain),2.49,1.93);
  const span=(l,r,paint)=>{
    if(opt.vertical){
      const p=f.point;
      body.quad(p(l,y),p(r,y),p(r,h),p(l,h),paint,
        [[0,l/2.32],[0,r/2.32],[h/2.37,r/2.32],[h/2.37,l/2.32]]);
    }else skin(body,f,l,r,y,h,0,paint,finish==='brick'?2.28:2.39,finish==='log'?2.56:2.32);
  };
  if(opt.sections){
    const shift=(wallIndex-opt.ridge+4)%4;
    const [a,b]=opt.sections.map(col);
    if(shift%2===0){
      const t=opt.divider??opt.roofSections[0][0],x=w*(shift?1-t:t);
      span(0,x,shift?b:a);span(x,w,shift?a:b);
      upright(plain,f,x,y,h-.112,.018,accent,.093);
    }else span(0,w,shift===1?b:a);
  }else if(opt.upper&&levels===2){
    skin(body,f,0,w,y,seam,0,wall,2.28,2.32);
    skin(body,f,0,w,seam,h,0,col('#'+opt.upper),2.28,2.32);
    sill(plain,f,0,w,seam-.1,.036,shade(wall,.74),.16);
  }else span(0,w,wall);
  if(wallIndex===opt.service){
    skin(c.boards,f,w*.335,w*.66,y,h-.129,.014,col('#'+opt.serviceColour),2.22,2.39);
    for(const x of [w*.335,w*.66])upright(plain,f,x,y,h-.123,.028,accent,.071);
  }
  plane(c.b,f,0,w,h-.144,h+.021,.017,shade(wall,.42));
  if(w<1.09)return;
  if(finish==='panel'){
    const n=Math.max(2,Math.round(w/3.06));
    const m=shade(wall,.684);
    for(let j=1;j<n;j++)upright(plain,f,w*j/n,y,h-.076,.016,m,.035);
    sill(plain,f,0,w,seam-.056,.02,m,.074);
    sill(plain,f,0,w,seam-.016,.023,shade(wall,1.13),.033);
  }else if(stone){
    if(style==='bands'){
      for(const x of [.195,w-.195])upright(plain,f,x,y,h-.146,.034,shade(wall,.72),.32);
      for(const v of [y+.047,seam-.17,h-.31])sill(plain,f,0,w,v,.046,accent,.149);
    }
    if(levels>1&&style==='soldier')sill(plain,f,0,w,seam-.104,.028,shade(wall,.856),.156);
  }else{
    const width=finish==='log'?.192:.129;
    const colour=finish==='log'&&style==='hood'?shade(wall,.68):trim;
    for(const a of [0,w-width]){
      plane(plain,f,a,a+width,y,h-.084,.071,colour);
      if(shown){
        const x=a===0?width:a;
        plain.quad(f.point(x,y),f.point(x,h-.084),f.point(x,h-.084,.072),
          f.point(x,y,.072),shade(accent,.73));
      }
    }
    sill(plain,f,0,w,h-.238,.055,trim,.111);
    if(levels>1){
      sill(plain,f,0,w,seam-.132,.055,accent,.118);
      sill(plain,f,0,w,seam-.042,.083,trim,.069);
    }
    if(shown)sill(plain,f,0,w,y-.058,.069,shade(wall,.626),.113);
  }
  if(shown&&y>.261&&w>4){
    for(const x of [.16,.84])sill(c.fine,f,w*x-.109,w*x+.109,y-.202,.036,dark,.102);
  }
  if(side&&stone&&!opt.green)sill(plain,f,0,w,h-.215,.071,snow,.095);
}

export function downspout(c,f,u,y,h,dye=lead){
  const v=h-.665,low=Math.max(.345,y-.174);
  const a=f.point(u,v,.14),b=f.point(u,low,.14);
  beam(c.detail,a,b,.107,.102,dye);
  beam(c.detail,a,f.point(u,h-.058,.326),.095,.101,dye);
  beam(c.detail,b,f.point(u,low-.124,.32),.096,.103,dye);
  for(let h0=v-.57;h0>low;h0-=2.15)sill(c.fine,f,u-.078,u+.078,h0,.21,steel,.057);
}
