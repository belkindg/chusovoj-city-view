import {beam} from './plant.js';
import {sketch,basis,tint} from './peak_life_mesh.js';
import {resident} from './peak_life_models.js';

export const plan=(p,a,b,l,r)=>[[a,l],[b,l],[b,r],[a,r]].map(([s,q])=>{
  const [x,,z]=p(s,q);
  return [x,z];
});
const scarlet='#963c29', white='#e7debe', chalk='#c7c5ac', dark='#43392f',
  post='#594537', panel='#89705a', steel='#414346', glass='#334349';
const set=['#78583e','#826247','#73563f','#7e6148','#70523e','#745a46'];

// The local first axis points out through the principal doors. The ridge
// runs parallel to those doors and the short gables close the two ends.
function roof(m,a,b,h,rise,cover,fascia,depth=.39) {
  const {box,loft,quad,tri,rod}=m;
  const x=a+depth,q=b+.33,top=h+rise,slope=rise/a,edge=h-depth*slope;
  for(const d of [-1,1]) {
    tri([-a,d*b,h],[a,d*b,h],[0,d*b,top],panel);
    const n=Math.floor(2*a/.20);
    for(let i=0;i<n;i++) {
      const u=2*a*i/n-a,v=2*a*(i+1)/n-a,z=d*(b+.008);
      quad([u,z,h],[v-.016,z,h],[v-.016,z,top-Math.abs(v)*slope],
        [u,z,top-Math.abs(u)*slope],set[(i*5+3)%6]);
    }
    const t=d*x;
    loft([[0,top],[t,edge]].map(([s,y])=>[[s,-q,y],[s,q,y],[s,q,y+.092],[s,-q,y+.092]]),cover);
    box(t-.036,t+.036,-q,q,edge-.075,edge+.10,fascia);
    for(const k of [-1,1]) {
      const r=k*q;
      loft([[0,top],[t,edge]].map(([s,y])=>[[s,r-.039,y-.061],[s,r+.039,y-.061],
        [s,r+.039,y+.11],[s,r-.039,y+.11]]),fascia);
    }
    const count=Math.ceil(2*q/.72);
    for(let i=1;i<count;i++) {
      const z=q*(2*i/count-1);
      rod([0,z,top+.097],[t,z,edge+.097],.018,'#605e57',4);
    }
  }
  rod([0,-q-.08,top+.094],[0,q+.08,top+.094],.076,'#524c42',6);
}

function windowFrame(m,s,q,r,w,h,y,trim,paint) {
  // The same joinery can face the road, the water or a gable.
  const form=sketch(m.batch,(d,l,z)=>m.p(s+Math.cos(r)*d-Math.sin(r)*l,
    q+Math.sin(r)*d+Math.cos(r)*l,z));
  const {box}=form;
  const e=w/2,top=y+h;
  box(.006,.069,-e-.094,e+.094,y-.09,top+.1,dark);
  box(.07,.083,-e,e,y,top,glass);
  const line=y+.69*h;
  box(.083,.092,-e,e,line,top,'#506166');
  for(const x of [-e,e])box(.084,.17,x-.061,x+.061,y-.06,top+.085,trim);
  box(.087,.139,-.025,.025,y,top,trim);
  box(.09,.147,-e,e,line-.029,line+.029,trim);
  box(.103,.21,-e-.115,e+.115,y-.093,y+.018,trim);
  box(.091,.19,-e-.10,e+.10,top-.026,top+.115,trim);
  box(.082,.24,-e-.16,e+.16,top+.113,top+.166,paint);
}

function gate(m,a,q,w,h,fill,trim) {
  const {box,rod}=m,r=w*.5;
  box(a+.016,a+.083,q-r-.12,q+r+.12,-.04,h+.1,dark);
  for(const d of [-1,1]) {
    const hinge=q+d*r,inner=q+d*.013;
    const l=Math.min(hinge,inner),u=Math.max(hinge,inner);
    box(a+.08,a+.1,l,u,.018,h,fill);
    for(let k=1;k<10;k++) {
      const z=l+(u-l)*k/10;
      box(a+.099,a+.108,z-.008,z+.008,.025,h-.028,post);
    }
    box(a+.065,a+.2,hinge-.059,hinge+.059,-.05,h+.055,trim);
    for(const y of [.27,h-.27]) {
      box(a+.11,a+.157,l,u,y-.065,y+.065,trim);
      box(a+.159,a+.176,Math.min(hinge,hinge-d*.36),Math.max(hinge,hinge-d*.36),y-.022,y+.022,steel);
    }
    rod([a+.13,hinge,.31],[a+.13,inner,h-.31],.057,trim,4);
    rod([a+.217,q+d*.114,.98],[a+.217,q+d*.114,1.15],.021,steel);
  }
  box(a+.06,a+.24,q-r-.086,q+r+.086,h,h+.13,trim);
}

// Positions follow individual black building symbols. The small-scale
// symbols give no elevations. Fit each sill to the actual yard surface.
export function building(ctx,o) {
  const {x,z,a,b,h,yaw,style}=o;
  const garage=style==='garage',home=style==='cabin',shed=style==='shed';
  const base=basis([x,0,z],yaw),ring=plan(base,-a,a,-b,b);
  const samples=ring.map(q=>ctx.height(...q));
  const y=Math.max(...samples)+.06;
  const batch=ctx.tile(x,z),m=sketch(batch,[x,y,z],yaw);
  const {p,box,quad,rod}=m;
  m.batch=batch;
  const trim=home?'#bad3bc':garage?'#8a7250':shed?'#947258':'#b3ae87';
  const paint=home?'#416e6b':garage?'#696b50':shed?'#605341':'#496465';
  const cover=home?'#606460':garage?'#79594a':shed?'#645c52':'#6d6861';
  const floor=Math.min(...samples)-y-.19;
  box(-a+.062,a-.062,-b+.062,b-.062,floor,.083,home?'#776e5c':'#5b5548');
  box(-a,a,-b,b,.01,h,dark);
  const n=Math.ceil(h/.177);
  for(let i=0;i<n;i++)for(const d of [-1,1]) {
    const k=i*h/n,l=(i+1)*h/n-.013,u=d*(a+.007),v=d*(b+.007);
    const colour=set[(i*5+(d>0?1:4))%6];
    quad([u,-b,k],[u,b,k],[u,b,l],[u,-b,l],colour);
    quad([-a,v,k],[a,v,k],[a,v,l],[-a,v,l],colour);
  }
  for(const d of [-1,1])for(const side of [-1,1]) {
    const s=d*a,q=b*side;
    box(s-.081,s+.081,q-.089,q+.089,0,h+.04,home?paint:panel);
  }
  roof(m,a,b,h,shed?1.05:home?2.01:1.43,cover,home?trim:'#675141');
  if(home) {
    for(const q of [-2.92,-.8,1.12])windowFrame(m,a,q,0,1.01,1.26,.86,trim,paint);
    for(const q of [-2.41,.21,2.41])windowFrame(m,-a,q,Math.PI,1,1.25,.86,trim,paint);
    for(const side of [-1,1]) {
      for(const s of [-1.45,1.45])windowFrame(m,s,side*b,side*Math.PI/2,.97,1.25,.86,trim,paint);
      windowFrame(m,0,side*b,side*Math.PI/2,.53,.62,h+.26,trim,paint);
    }
    const q=2.88;
    box(a+.019,a+.091,q-.577,q+.577,.012,2.14,trim);
    box(a+.091,a+.124,q-.468,q+.468,.013,2.04,paint);
    box(a+.124,a+.149,q-.327,q+.327,1.26,1.92,glass);
    box(a+.149,a+.172,q-.024,q+.024,1.26,1.92,trim);
    box(a+.149,a+.172,q-.35,q+.35,1.54,1.59,trim);
    for(const d of [-1,1]) {
      box(a+.123,a+.145,q+d*.315-.022,q+d*.315+.022,.18,1.09,trim);
      rod([a+.87,q+d*.65,2.21],[a+.11,q+d*.65,1.73],.054,paint,4);
    }
    box(a+.151,a+.206,q-.417,q-.364,.91,1.1,steel);
    box(a-.02,a+1.17,q-.8,q+.8,2.19,2.275,cover);
    const [xx,,zz]=p(a+.2,q);
    const n=Math.max(1,Math.ceil((y-ctx.height(xx,zz))/.15));
    for(let i=0;i<n;i++) {
      const v=a+.17+i*.29;
      box(v,v+.3,q-.72,q+.72,floor,-i*.131,'#756450');
    }
    ctx.collision.insert([plan(p,a,a+.17+n*.29,q-.72,q+.72)]);
    const cap=h+2.51;
    box(-1.2,-.65,-1.95,-1.47,h,cap,'#965a43');
    box(-1.24,-.61,-1.99,-1.43,cap-.12,cap+.07,'#ae8462');
    box(-1.18,-.67,-1.91,-1.51,cap+.07,cap+.094,dark);
  } else {
    const openings=garage?[[-2.44,3.58,2.82],[1.55,3.50,2.82]]:shed?[[0,1.86,2.08]]:[[-.83,2.56,2.41]];
    for(const [q,w,g]of openings) {
      gate(m,a,q,w,g,paint,trim);
      const l=q-w*.5,r=q+w*.5,dx=a+(garage?4.47:2.9);
      const f=(s,q)=>{const [x,,z]=p(s,q);return ctx.floor(x,z,.047);};
      const u=p(a+.057,l),v=p(a+.057,r),c=f(dx,l),d=f(dx,r);
      const fill=tint(garage?'#8b7c65':'#81725d');
      batch.quad(u,v,d,c,fill);
      batch.quad(u,c,f(a,l),p(a,l,floor),fill);
      batch.quad(v,d,f(a,r),p(a,r,floor),fill);
    }
    if(!shed) {
      for(const d of [-1,1])for(const t of [-a*.45,a*.47])
        windowFrame(m,t,d*b,d*Math.PI/2,1.1,.73,1.65,trim,paint);
      windowFrame(m,a,b-1.05,0,.84,.88,1.34,trim,paint);
      for(const q of [-1.75,1.75])windowFrame(m,-a,q,Math.PI,1.16,.83,1.44,trim,paint);
      for(const side of [-1,1]) {
        for(let k=0;k<5;k++) {
          const j=h+.17+k*.099,t=b*side;
          box(-.46,.46,t-.026,t+.026,j,j+.055,dark);
        }
      }
      box(a+.054,a+.31,-.23,.23,h-.203,h-.153,steel);
      box(a+.15,a+.268,-.114,.114,h-.325,h-.21,white);
    }
  }
  ctx.collision.insert([ring]);
}

export function firewood(ctx,x,z,yaw,length=3) {
  const batch=ctx.tile(x,z);
  const m=sketch(batch,ctx.floor(x,z,.066),yaw),{rod,box}=m;
  for(const d of [-1,1]) {
    const q=d*(length*.5+.087);
    box(-.12,.12,q-.052,q+.052,-.26,.96,post);
  }
  const n=Math.ceil(length/.146);
  for(let j=0;j<6;j++)for(let i=0;i<n-j%2;i++) {
    const q=length*((i+.5+.5*(j%2))/n-.5),v=.066*1.77*j;
    const u=.306+.043*Math.sin(i*7.4+j);
    rod([-u,q,v],[u,q,v],.074,set[(j+i)%6],6);
    rod([u,q,v],[u+.004,q,v],.068,i%3?'#b38d60':'#c3a176',6);
  }
  box(-.422,.42,-length*.5-.19,length*.5+.19,.79,.85,dark);
  ctx.collision.insert([plan(m.p,-.37,.37,-length*.5-.1,length*.5+.1)]);
}

// The front remains open from the platform to the bench.
export function waitingRoom(ctx,x,z,yaw,y) {
  const batch=ctx.tile(x,z), at=[x,y,z];
  const m=sketch(batch,at,yaw),{p,box,rod}=m;
  const a=1.35,b=2.20,paint='#42716b',red='#a34a37',bone='#d8ca9c';
  for(const [l,r] of [[-b,-b+.13],[b-.13,b]]) {
    box(-a,a,l,r,-.048,.218,'#746c5d');
    for(let k=0;k<12;k++) {
      const h=.212+.17*k;
      if(k>4&&k<10)continue;
      box(-a,a,l+.029,r-.029,h,h+.161,k%2?bone:'#ccbb8e');
    }
    for(const s of [-a,0,a]) {
      box(s-.072,s+.072,l-.011,r+.011,-.03,2.60,paint);
      box(s-.079,s+.079,l-.018,r+.018,.01,.15,steel);
    }
    for(const s of [-a+.43,-a+.88,.43,.88])box(s-.019,s+.019,l+.035,r-.035,1.04,1.918,white);
    box(-a-.095,a+.095,l-.06,r+.06,1.041,1.107,paint);
    box(-a-.094,a+.094,l-.042,r+.042,1.889,1.95,paint);
    ctx.collision.insert([plan(p,-a-.065,a+.065,l,r)]);
  }
  box(-a,-a+.115,-b,b,-.045,.218,'#746c5d');
  for(let k=0;k<13;k++) {
    const h=.21+k*.17;
    box(-a,-a+.088,-b,b,h,h+.162,k%2?'#bcae86':'#b0a27b');
  }
  for(const q of [-b,-.07,b]) {
    box(-a-.025,-a+.142,q-.075,q+.075,.09,2.56,paint);
    if(Math.abs(q)>1)rod([a,q*.97,1.94],[a-.585,q*.97,2.48],.078,paint,4);
  }
  box(-a-.15,-a+.19,-b,b,2.4,2.56,dark);
  box(a-.094,a+.095,-b,b,2.285,2.56,paint);
  for(let k=0;k<27;k++) {
    const l=b*(2*k/27-1);
    const w=b/27;
    m.tri([a+.034,l,2.286],[a+.034,l+w,2.16],[a+.034,l+2*w,2.286],paint);
  }
  roof(m,a,b,2.55,.66,'#655b50',red,.47);
  // Timber bench, back and enamel notice board.
  for(const q of [-1.71,-.49,.49,1.71]) {
    box(-1.15,-.72,q-.054,q+.054,-.028,.408,dark);
    rod([-.77,q,.05],[-1.11,q,.39],.042,paint,4);
  }
  for(let i=0;i<3;i++) {
    const s=-1.187+i*.173;
    box(s,s+.166,-1.91,1.91,.388,.44,'#815637');
    if(i<2)box(-1.19,-1.14,-1.91,1.91,.59+i*.17,.74+i*.17,'#97643d');
  }
  ctx.collision.insert([plan(p,-a-.03,-a+.132,-b,b),plan(p,-1.18,-.665,-1.88,1.88)]);
  box(-1.248,-1.189,-1.633,-.51,1.118,1.947,post);
  ctx.plate('board',p(-1.198,-1.07,1.54),yaw+180,1.06,false);
  resident(batch,p(-.875,1.01),yaw+8,'sit',3);
}

// Two wires on a timber crossarm. Terminal braces and the last span belong
// to the same batch as the near support. All dimensions are in metres.
export function line(ctx,posts,connect) {
  let last;
  for(let i=0;i<posts.length;i++) {
    const [x,z,yaw,light]=posts[i],batch=ctx.tile(x,z);
    const end=!!connect&&i===posts.length-1;
    const {p,rod,box,form}=sketch(batch,ctx.floor(x,z),yaw);
    if(!end) {
      rod([0,0,-.28],[0,0,7.74],.149,'#78604b',7,.085);
      rod([0,0,-.14],[0,0,1.32],.152,dark,7,.14);
      box(-.07,.07,-.796,.796,7.31,7.442,post);
      for(const d of [-1,1]) {
        const q=d*.598;
        rod([0,0,6.86],[0,q,7.34],.027,steel,5);
        rod([0,q,7.44],[0,q,7.67],.021,steel,5);
        for(const h of [7.50,7.566])rod([0,q,h],[0,q,h+.048],.072,chalk);
      }
      if(light) {
        const q=light*1.22;
        rod([0,0,6.26],[0,q,6.66],.037,steel);
        rod([0,0,6.64],[0,q,6.66],.031,steel);
        rod([0,q,6.66],[0,q,6.41],.046,steel);
        form([[6.336,0,q,.218,.218],[6.424,0,q,.073,.073]],paintLamp,9);
        form([[6.177,0,q,.035,.035],[6.257,0,q,.083,.083],[6.33,0,q,.066,.066]],white,7);
      }
      if(!i||i===posts.length-1) {
        const s=i===0?-1.97:1.97;
        const [xx,,zz]=p(s,0);
        rod([s,0,ctx.height(xx,zz)-ctx.height(x,z)-.12],[0,0,5.17],.093,post);
        ctx.collision.insert([plan(p,Math.min(0,s),Math.max(0,s),-.087,.087)]);
      }
      ctx.block(x,z,.154);
    }
    const next=end?connect.map(([a,b,h])=>ctx.floor(a,b,h)):[p(0,-.598,7.565),p(0,.598,7.565)];
    if(last)for(let j=0;j<2;j++) {
      const a=last[j],b=next[j];
      const sag=Math.min(.786,Math.hypot(b[0]-a[0],b[2]-a[2])*.016);
      let prev=a;
      for(let k=1;k<=7;k++) {
        const t=k/7,v=a.map((p,n)=>p+(b[n]-p)*t);
        v[1]-=4*sag*t*(1-t);
        beam(batch,prev,v,.022,.025,tint('#4f4940'));
        prev=v;
      }
    }
    last=next;
  }
}
const paintLamp='#46655e';

export function fence(ctx,chain,high=1.08,colour=panel,pickets=false) {
  for(let i=1;i<chain.length;i++) {
    const [x,z]=chain[i-1],[u,v]=chain[i],dx=u-x,dz=v-z,len=Math.hypot(dx,dz);
    const n=Math.max(1,Math.round(len/2.7)),step=len/n;
    const yaw=Math.atan2(dx,-dz)*180/Math.PI;
    const base=basis([x,0,z],yaw),batch=ctx.tile(x,z);
    const top=(s,h)=>{const [a,,b]=base(s,0);return ctx.floor(a,b,h);};
    for(let k=i===1?0:1;k<=n;k++) {
      const s=step*k;
      beam(batch,top(s,-.138),top(s,high+.083),.143,.143,tint(post));
    }
    for(let k=0;k<n;k++) {
      const l=k*step+.03,r=l+step-.06;
      for(const h of [high*.34,high*.82])beam(batch,top(l,h),top(r,h),.074,.105,tint(colour));
      if(pickets) {
        const count=Math.max(2,Math.round((r-l)/.167));
        for(let j=0;j<count;j++) {
          const s=l+(j+.5)*(r-l)/count;
          const p=(q,h)=>{
            const [x,,z]=base(s+q,.05);
            return ctx.floor(x,z,h);
          };
          const height=high+.015*Math.cos((k*count+j)*.44);
          const c=tint((j+k+2)%3?colour:'#93795b');
          batch.quad(p(-.059,.093),p(.059,.093),p(.059,height),p(-.059,height),c);
          batch.face(p(-.059,height),p(.059,height),p(0,height+.06),c);
        }
      }
    }
    ctx.collision.insert([plan(base,0,len,-.075,.075)]);
  }
}
